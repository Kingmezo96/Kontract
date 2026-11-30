'use client';
import {useEffect,useState,type FormEvent} from 'react';
import {Search,ShieldCheck} from 'lucide-react';
import {VoucherReceipt} from './voucher-receipt';
import {transition} from '@/lib/domain';
import type {Store} from '@/lib/demo';
import {configured} from '@/lib/supabase';
import {normalizeVoucherCode,voucherReceipt,type VoucherReceipt as Receipt} from '@/lib/vouchers';

type Lookup={receipt:Receipt;canConfirm:boolean;sample:boolean};
const sampleKey='kontract-sample-v1';

function sampleLookup(code:string,confirm:boolean):Lookup{
 const raw=localStorage.getItem(sampleKey);
 const store:Store|null=raw?JSON.parse(raw):null;
 const contract=store?.contracts.find(c=>c.credits.some(cr=>cr.voucher===code));
 const credit=contract?.credits.find(cr=>cr.voucher===code);
 let receipt=contract&&credit?voucherReceipt(contract,credit):null;
 if(!store||!contract||!credit||!receipt)throw new Error('Sample voucher not found. Use the browser where it was issued.');
 if(confirm&&receipt.status==='valid'&&contract.providerId){
  const updated=transition(contract,contract.providerId,{type:'use_voucher',creditId:credit.id});
  store.contracts=store.contracts.map(c=>c.id===updated.id?updated:c);
  localStorage.setItem(sampleKey,JSON.stringify(store));
  receipt=voucherReceipt(updated,updated.credits.find(cr=>cr.id===credit.id)!)!;
 }
 return {receipt,canConfirm:receipt.status==='valid',sample:true};
}

export function VoucherLookup(){
 const [input,setInput]=useState('');
 const [result,setResult]=useState<Lookup|null>(null);
 const [error,setError]=useState('');
 const [busy,setBusy]=useState(false);
 useEffect(()=>{
  const code=normalizeVoucherCode(location.hash.slice(1));
  if(code){setInput(code);history.replaceState(null,'',location.pathname);}
 },[]);
 const lookup=async(confirm=false)=>{
  const code=normalizeVoucherCode(confirm?result?.receipt.code||'':input);
  if(!code){setResult(null);setError('Enter the full code printed on the voucher.');return;}
  setBusy(true);setError('');
  try{
   if(!configured()){
    const next=confirm&&navigator.locks?await navigator.locks.request('kontract-test-voucher',()=>sampleLookup(code,true)):sampleLookup(code,confirm);
    setResult(next);return;
   }
   const response=await fetch('/api/voucher-check',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code,confirm})});
   const data=await response.json();
   if(data.receipt)setResult({...data,sample:false});
   if(!response.ok)throw new Error(data.error||'Unable to check this voucher.');
  }catch(e){setError((e as Error).message);if(!confirm)setResult(null);}
  finally{setBusy(false);}
 };
 const submit=(event:FormEvent<HTMLFormElement>)=>{event.preventDefault();void lookup();};
 return <>
   <header className="flow-heading"><h1>Voucher lookup</h1><p>Check a Kontract voucher for hub access, energy, or a ride. Checking a code does not mark it as used.</p></header>
   <form className="panel voucher-lookup-form" onSubmit={submit}>
     <label className="field"><span>Kontract voucher code</span><input required maxLength={80} value={input} onChange={e=>{setInput(e.target.value);setResult(null);setError('');}} autoCapitalize="characters" autoComplete="off" spellCheck={false} placeholder="KV-…"/></label>
     <button className="button primary" disabled={busy}><Search size={17}/>Check voucher</button>
   </form>
   {error&&<p className="form-error" role="alert">{error}</p>}
   {result&&<section className="panel voucher-lookup-result" aria-label="Voucher details">
      <VoucherReceipt key={result.receipt.code} receipt={result.receipt} sample={result.sample}/>
      {result.canConfirm&&result.receipt.status==='valid'&&<div className="voucher-desk">
        <p className="muted">Confirm only after the service is provided. The code can be used once.</p>
        <button type="button" className="button secondary" disabled={busy} onClick={()=>void lookup(true)}><ShieldCheck size={17}/>{result.sample?'Simulate desk redemption':'Confirm test redemption'}</button>
      </div>}
      {!result.sample&&!result.canConfirm&&result.receipt.status==='valid'&&<p className="muted">Only an authorized test desk can confirm redemption. <a className="text-button" href="/workspace?login=1" target="_blank" rel="noreferrer">Desk sign-in</a></p>}
   </section>}
 </>;
}
