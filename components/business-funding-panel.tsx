'use client';
import { useState } from 'react';
import { money } from '@/lib/domain';
import type { BusinessFunds } from '@/lib/business-funding';

export function BusinessFundingPanel({funds,required,busy,onAdd,onCredit}:{
  funds:BusinessFunds;required?:number;busy:boolean;onAdd:(amount:number)=>void;onCredit:()=>void;
}){
  const [amount,setAmount]=useState('');
  const shortfall=Math.max(0,(required||0)-Math.max(funds.wallet,funds.credit));
  return <section className="panel business-funding-panel" aria-label="Business funding">
    <div className="section-heading"><div><h2>Business funding</h2><p className="muted small">Test balances in NGN. Publishing and sharing do not debit your account.</p></div></div>
    <div className="terms-grid"><div><small>Available test wallet</small><strong>{money(funds.wallet)}</strong></div><div><small>Available approved credit</small><strong>{money(funds.credit)}</strong></div></div>
    {required!==undefined&&<p className="small" role="status">Required {money(required)}{shortfall>0?` · ${money(shortfall)} short`:' · Covered'}</p>}
    <form className="test-top-up" onSubmit={event=>{event.preventDefault();const value=Math.round(Number(amount)*100);if(Number.isSafeInteger(value)&&value>=100&&value<=10_000_000_000)onAdd(value);}}>
      <label className="field"><span>Test top-up (₦)</span><input type="number" min="1" max="100000000" step="0.01" value={amount} onChange={event=>setAmount(event.target.value)} required/></label>
      <button className="button primary" disabled={busy}>Add test funds</button>
      <button type="button" className="button secondary" disabled={busy} onClick={onCredit}>Access credit facility</button>
    </form>
  </section>;
}
