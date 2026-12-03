'use client';
import { useState } from 'react';
import { money } from '@/lib/domain';
import type { BusinessFunds } from '@/lib/business-funding';
import {channels,demoAccount,type DemoDeposit} from '@/lib/demo-deposit';

export function BusinessFundingPanel({funds,required,busy,onAdd,onCredit,sample,enabled}:{
  funds:BusinessFunds;required?:number;busy:boolean;enabled:boolean;sample?:{id:string;name:string;history:DemoDeposit[]};onAdd:(amount:number,channel:DemoDeposit['channel'])=>void;onCredit:()=>void;
}){
  const [amount,setAmount]=useState(''),[channel,setChannel]=useState<DemoDeposit['channel']>('Bank transfer'),[adding,setAdding]=useState(false),[copy,setCopy]=useState('');
  const value=Math.round(Number(amount)*100),valid=Number.isSafeInteger(value)&&value>=100&&value<=10_000_000_000;
  const shortfall=Math.max(0,(required||0)-Math.max(funds.wallet,funds.credit));
  return <section className="panel stack" aria-label="Business wallet">
    <div><h2>Business wallet</h2><p className="muted">Manage project funds for {sample?.name||'your business'}. All balances below are simulated.</p></div>
    <div className="terms-grid"><div><small>Available test wallet</small><strong>{money(funds.wallet)}</strong></div><div><small>Approved test credit</small><strong>{money(funds.credit)}</strong></div></div>
    {required!==undefined&&<p role="status">Required {money(required)} · {shortfall?money(shortfall)+' short':'Covered'}</p>}
    {enabled?<div className="row wrap"><button type="button" className="button primary" aria-expanded={adding} onClick={()=>setAdding(!adding)}>{adding?'Close top-up':'Add money'}</button><button type="button" className="button secondary" disabled={busy} onClick={onCredit}>Explore test credit</button></div>:<p>Top-ups are disabled in this workspace.</p>}
    {enabled&&adding&&<form className="stack" onSubmit={e=>{e.preventDefault();if(!valid||busy)return;onAdd(value,channel);if(sample)setAmount('');}}>
      {sample&&<label className="field"><span>Demo funding method</span><select value={channel} onChange={e=>setChannel(e.target.value as DemoDeposit['channel'])}>{channels.map(c=><option key={c}>{c}</option>)}</select></label>}
      {sample&&channel==='Bank transfer'&&<div className="panel"><h3>Demo transfer account</h3><p>{sample.name} · Kontract simulator</p><strong>{demoAccount(sample.id)}</strong> <button type="button" className="text-button" onClick={async()=>{try{await navigator.clipboard.writeText(demoAccount(sample.id));setCopy('Copied');}catch{setCopy('Select the number to copy it.');}}}>Copy number</button><small role="status">{copy}</small></div>}
      <p className="small muted">Simulation only. Do not send money or enter real bank or card details.</p>
      <label className="field"><span>Amount (₦)</span><input type="number" min="1" max="100000000" step="0.01" value={amount} onChange={e=>setAmount(e.target.value)} required/></label>
      <div><button className="button primary" disabled={busy||!valid}>Simulate top-up</button></div>
    </form>}
    {sample&&<div><h3>Recent top-ups</h3>{sample.history.length?sample.history.slice(0,10).map(r=><div className="credit-row" key={r.reference}><div className="grow"><strong>{r.channel}</strong><p className="small muted">{new Date(r.at).toLocaleString('en-GB')} · Ref {r.reference.slice(0,8)}</p></div><strong>+{money(r.amount)}</strong></div>):<p className="muted">Your simulated deposits will appear here.</p>}</div>}
  </section>;
}
