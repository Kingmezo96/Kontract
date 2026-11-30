import { PGlite } from '@electric-sql/pglite';
import { readFileSync,readdirSync } from 'node:fs';
import { expect,it } from 'vitest';
import { createContract,transition,type Contract } from '../lib/domain';
import { requireBusinessFunds } from '../lib/business-funding';

it('a wallet and credit line must each cover the applicable threshold',()=>{
  const balances={wallet:5000,credit:6000,creditId:'credit'};
  expect(()=>requireBusinessFunds(balances,6000)).not.toThrow();
  expect(()=>requireBusinessFunds(balances,7000)).toThrow(/short/i);
});

it('isolates business funding, binds claims to their reviewed version, and debits a milestone once',async()=>{
  const db=new PGlite();
  const owner='10000000-0000-4000-8000-000000000001',provider='10000000-0000-4000-8000-000000000002';
  const id='20000000-0000-4000-8000-000000000003';
  try{
    await db.exec(`create role anon;create role authenticated;create role service_role bypassrls;create schema auth;
      create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz);
      create function auth.uid() returns uuid language sql stable as $$select null::uuid$$;
      create schema storage;create table storage.buckets(id text,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
      insert into auth.users(id) values('${owner}'),('${provider}');`);
    for(const name of readdirSync('supabase/migrations').sort()){
      await db.exec(readFileSync('supabase/migrations/'+name,'utf8').replace('alter publication supabase_realtime add table public.messages;',''));
    }
    await db.exec('grant usage on schema public to service_role;grant select,insert,update on all tables in schema public to service_role;set role service_role;');
    const profile=async(name:string)=>(await db.query<{id:string}>("select (public.create_business_profile($1,$2,'Design','https://example.com','Just me')).id",[owner,name])).rows[0].id;
    const business=await profile('Business one'),other=await profile('Business two');
    const balance=async(actor:string,company:string)=>(await db.query<{balance:{wallet:number;credit:number}}>('select public.business_test_balance($1,$2) as balance',[actor,company])).rows[0].balance;
    const add=(amount:number)=>db.query('select public.add_business_test_funds($1,$2,$3)',[owner,business,amount]);
    await add(5000);
    expect(await balance(owner,other)).toMatchObject({wallet:0,credit:0});
    await expect(balance(provider,business)).rejects.toThrow(/own/);
    let c=createContract(id,owner,'client','recipient@example.com',{title:'Sample contract',scope:'Design a new digital product for the client.',deliverables:'Design files and design system',skill:'Design',budget:10000,start:'2026-11-29',end:'2026-12-10',revisions:1,milestones:[{id:'first',title:'Discovery',percent:60},{id:'later',title:'Delivery',percent:40}]});
    c.businessId=business;
    c=transition(c,owner,{type:'send',version:1,hash:'version-bound',expires:'2099-01-01T00:00:00Z'});
    await db.query('insert into public.contracts(id,creator_id,client_id,recipient_email,revision,data) values($1,$2,$2,$3,$4,$5)',[id,owner,c.recipientEmail,c.revision,c]);
    const claim=(version:number)=>db.query('select public.claim_reviewed_invite($1,$2,$3,$4)',['version-bound',provider,c.recipientEmail,version]);
    await expect(claim(2)).rejects.toThrow(/changed/);
    await claim(1);
    c=(await db.query<{data:Contract}>('select data from public.contracts where id=$1',[id])).rows[0].data;
    expect(()=>transition(c,provider,{type:'approve',version:1})).toThrow(/must fund/);
    expect(await balance(owner,business)).toMatchObject({wallet:5000});
    const funded=transition(c,owner,{type:'fund',milestoneId:'first',paymentMethod:'wallet',version:1});
    const debit=()=>db.query<{ok:boolean}>("select public.fund_test_milestone($1,$2,$3,'first','wallet',null,$4) as ok",[owner,id,c.revision,funded]);
    await expect(debit()).rejects.toThrow(/insufficient/i);
    await add(1000);
    const results=await Promise.all([debit(),debit()]);
    expect(results.map(result=>result.rows[0].ok).sort()).toEqual([false,true]);
    expect(await balance(owner,business)).toMatchObject({wallet:0});
    const credit='30000000-0000-4000-8000-000000000001';
    await db.query("insert into public.financing(id,business_id,owner_id,amount,status,data) values($1,$2,$3,5000000,'approved','{}')",[credit,business,owner]);
    const accepted=transition(funded,provider,{type:'approve',version:1});
    await db.query('select public.save_contract($1,$2,$3,$4)',[id,provider,funded.revision,accepted]);
    const next=transition(accepted,owner,{type:'fund',milestoneId:'later',paymentMethod:'pay_later'});
    await db.query("select public.fund_test_milestone($1,$2,$3,'later','pay_later',$4,$5)",[owner,id,accepted.revision,credit,next]);
    expect(await balance(owner,business)).toMatchObject({wallet:0,credit:4996000});
    const personal=async(action:string,amount=0)=>(await db.query<{result:{wallet:number;credit:number;creditEnabled:boolean}}>(
      'select public.update_personal_test_funding($1,$2,$3) as result',[owner,action,amount])).rows[0].result;
    const personalId='20000000-0000-4000-8000-000000000004';
    let individual=createContract(personalId,owner,'client','recipient@example.com',c.terms);
    individual.providerId=provider;
    individual=transition(individual,owner,{type:'send',version:1,hash:'personal-test',expires:'2099-01-01T00:00:00Z'});
    await db.query('insert into public.contracts(id,creator_id,client_id,provider_id,recipient_email,revision,data) values($1,$2,$2,$3,$4,$5,$6)',[personalId,owner,provider,individual.recipientEmail,individual.revision,individual]);
    const hold=transition(individual,owner,{type:'fund',version:1,milestoneId:'first',paymentMethod:'pay_later'});
    hold.receipts!.at(-1)!.tracked=true;
    const move=(actor:string,before:Contract,after:Contract,refund:boolean)=>db.query(
      "select public.apply_test_funding($1,$2,$3,'first','pay_later',null,$4,$5)",[actor,personalId,before.revision,after,refund]);
    await expect(move(owner,individual,hold,false)).rejects.toThrow(/Not enough/);
    expect(await personal('activate_credit')).toMatchObject({credit:50000000});
    await move(owner,individual,hold,false);
    expect(await personal('activate_credit')).toMatchObject({credit:49994000});
    const declined=transition(hold,provider,{type:'decline',version:1,comment:'Not a suitable project'});
    expect(declined.receipts?.at(-1)?.returned).toBe(true);
    await move(provider,hold,declined,true);
    expect(await personal('read')).toMatchObject({credit:50000000});
    expect(await personal('top_up',1200)).toMatchObject({wallet:1200});
  }finally{await db.close();}
},30000);
