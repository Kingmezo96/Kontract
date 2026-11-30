'use client';
import {useState} from 'react';
import {ArrowDownLeft,ArrowUpRight,Wallet} from 'lucide-react';
import {money,type Contract} from '@/lib/domain';

export function PersonalWalletFunds({funds,busy,compact,onTopUp,onCredit}:{funds:{wallet:number;credit:number;creditEnabled:boolean};busy:boolean;compact?:boolean;onTopUp:(amount:number)=>void;onCredit?:()=>void}){
 const [topUp,setTopUp]=useState(compact||false);
 const [amount,setAmount]=useState('');
 return <section className={`panel wallet-funding ${compact?'compact':''}`} aria-label="Test wallet">
   <div className="row between wrap"><div><h2>Test wallet</h2><p className="muted">Use this balance to fund milestone payments.</p></div><Wallet size={25}/></div>
   <div className="wallet-balances"><div><small>Available balance</small><strong>{money(funds.wallet)}</strong></div><div><small>Available Pay later credit</small><strong>{money(funds.credit)}</strong></div></div>
   <div className="row wrap">{!topUp&&<button type="button" className="button secondary" onClick={()=>setTopUp(true)}>Add test funds</button>}{onCredit&&!funds.creditEnabled&&<button type="button" className="button secondary" disabled={busy} onClick={onCredit}>Set up test Pay later</button>}</div>
   {topUp&&<form className="test-top-up" onSubmit={e=>{e.preventDefault();const value=Math.round(Number(amount)*100);if(Number.isSafeInteger(value)&&value>=100&&value<=10_000_000_000){onTopUp(value);setAmount('');}}}>
    <label className="field"><span>Test top-up (₦)</span><input required type="number" min="1" max="100000000" step="0.01" inputMode="decimal" value={amount} onChange={e=>setAmount(e.target.value)}/></label><button className="button primary" disabled={busy}>Add test funds</button>
   </form>}
 </section>;
}

export function PaymentActivity({contracts,actor}:{contracts:Contract[];actor:string}){
 const entries=contracts.flatMap(c=>[
  ...(c.clientId===actor?(c.receipts||[]).map(r=>({id:r.reference,title:c.terms.title,amount:r.amount,at:r.at,incoming:false,detail:r.returned?'Hold returned':r.method==='pay_later'?'Funded with Pay later':'Milestone funded',returned:r.returned})):[]),
  ...(c.providerId===actor?c.ledger.map(r=>({id:r.id,title:c.terms.title,amount:r.net,at:r.at,incoming:true,detail:'Milestone payout',returned:false})):[])
 ]).sort((a,b)=>Date.parse(b.at)-Date.parse(a.at));
 return <section className="panel wallet-activity"><header><h2>Payment activity</h2><p className="muted">Milestone funding and released payouts.</p></header>{!entries.length?<p className="muted">No milestone payments yet.</p>:<ul>{entries.map(entry=><li key={entry.id}><span className="business-profile-icon">{entry.incoming?<ArrowDownLeft size={18}/>:<ArrowUpRight size={18}/>}</span><div><strong>{entry.title}</strong><small>{entry.detail}</small></div><div><strong>{entry.returned?'':entry.incoming?'+':'−'}{money(entry.amount)}</strong><time dateTime={entry.at}>{new Date(entry.at).toLocaleDateString('en-GB')}</time></div></li>)}</ul>}</section>;
}
