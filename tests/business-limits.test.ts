import {PGlite} from '@electric-sql/pglite';
import {readFileSync} from 'node:fs';
import {beforeAll,afterAll,expect,it} from 'vitest';
import {projectCapacity} from '../lib/business-limits';
import type {Contract} from '../lib/domain';

let db:PGlite;
const owner=crypto.randomUUID(),other=crypto.randomUUID(),a=crypto.randomUUID(),b=crypto.randomUUID();
const sql=(name:string)=>readFileSync('supabase/migrations/'+name,'utf8');
const business=(id:string,actor=owner)=>db.query('insert into businesses(id,owner_id,name,industry) values ($1,$2,\'Studio\',\'Design\')',[id,actor]);
const post=(company:string)=>db.query<{id:string}>("insert into opportunities(business_id,owner_id,title,scope,skill,budget) values ($1,$2,'Design','Visual identity','Design',10000) returning id",[company,owner]);
function agreement(company:string,source?:string,changes={}) {
  return {businessId:company,status:'draft',milestones:[{state:'unfunded'}],directInvite:{opportunityId:source},terms:{title:'Design',scope:'Visual identity',budget:10000},...changes};
}
const invite=(data:ReturnType<typeof agreement>)=>db.query<{id:string}>("insert into contracts(id,creator_id,client_id,recipient_email,data) values(gen_random_uuid(),$1,$1,'p@example.org',$2) returning id",[owner,data]);
beforeAll(async()=>{
  db=new PGlite();
  await db.exec('create role anon;create role authenticated;create role service_role;create schema auth;create table auth.users(id uuid primary key);create function auth.uid() returns uuid language sql as $$select null::uuid$$;create schema storage;create table storage.buckets(id text,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);');
  await db.exec(sql('001_kontract.sql').replace('alter publication supabase_realtime add table public.messages;',''));
  await db.exec(sql('20261130145117_business_creation_limits.sql'));
  await db.query('insert into auth.users values($1),($2)',[owner,other]);
  await business(a);await business(b);
},30000);
afterAll(async()=>{await db.close();});
it('allows three profiles per owner and keeps another owner independent',async()=>{
  await business(crypto.randomUUID());await expect(business(crypto.randomUUID())).rejects.toThrow(/up to 3/);
  await business(crypto.randomUUID(),other);
});
it('shares slots between direct projects and posts, but allows hiring against an existing post',async()=>{
  const id=(await post(a)).rows[0].id;await post(a);
  const direct=(await invite(agreement(a))).rows[0].id;
  await expect(post(a)).rejects.toThrow(/3 or more/);
  await expect(invite(agreement(a))).rejects.toThrow(/3 or more/);
  await invite(agreement(a,id));
  await expect(invite(agreement(b,id))).rejects.toThrow(/must match/);
  await post(b);
  const state=(status:string,state:string)=>db.query('update contracts set data=$1 where id=$2',[agreement(a,undefined,{status,milestones:[{state}]}),direct]);
  await state('active','unfunded');await expect(post(a)).rejects.toThrow(/3 or more/);
  await state('active','funded');await post(a);await invite(agreement(a));
  await state('completed','released');await expect(post(a)).rejects.toThrow(/3 or more/);
});
it('uses the same scope and active milestone rule in the workspace',()=>{
  const posts=[{business_id:a},{business_id:a},{business_id:b}];
  const agreements=[agreement(a),agreement(a,'existing'),agreement(b,undefined,{status:'active',milestones:[{state:'funded'}]})] as unknown as Contract[];
  expect(projectCapacity(a,posts,agreements)).toEqual({count:3,active:false,blocked:true});
  expect(projectCapacity(b,posts,agreements)).toEqual({count:2,active:true,blocked:false});
});
