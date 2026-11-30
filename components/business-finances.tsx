'use client';
import {useState,type ReactNode} from 'react';
import {Download,Info,ReceiptText} from 'lucide-react';
import type {Contract} from '@/lib/domain';
import {money} from '@/lib/domain';
import {businessTransactions,filterTransactions,financeCsv,financeDate,transactionMethod,transactionName,type FinanceView} from '@/lib/business-finances';

export function BusinessFinances({contracts,actor,wallet,credit,content,hasBusiness=true}:{contracts:Contract[];actor:string;wallet:number;credit:number;content:ReactNode;hasBusiness?:boolean}){
  const [view,setView]=useState<FinanceView>(hasBusiness?'payments':'wallet');
  const [days,setDays]=useState(0),[kind,setKind]=useState(''),[method,setMethod]=useState('');
  const transactions=businessTransactions(contracts,actor);
  const allForView=filterTransactions(transactions,view,{days:0,kind:'',method:''});
  const rows=filterTransactions(transactions,view,{days,kind,method});
  const methods=Array.from(new Set(['wallet','pay_later',...allForView.map(r=>r.method)]));
  const changeView=(next:FinanceView)=>{setView(next);setKind('');setMethod('');};
  const exportCsv=()=>{
    const url=URL.createObjectURL(new Blob(['\uFEFF',financeCsv(rows)],{type:'text/csv;charset=utf-8'}));
    const link=document.createElement('a');link.href=url;link.download='kontract-test-'+view+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  return <section className="finance-workspace" aria-labelledby="finance-title">
    <header className="business-page-heading"><div><h1 id="finance-title">Finances</h1><p>Manage your business wallet and review milestone transactions.</p></div><span className="finance-test-label">Test environment</span></header>
    {hasBusiness&&<div className="finance-balances"><div><span>Available wallet balance</span><strong>{money(wallet)}</strong></div><div><span>Available Pay later credit</span><strong>{money(credit)}</strong></div><button className="button secondary" type="button" onClick={()=>changeView('wallet')}>Manage funding</button></div>}
    <div className="finance-tabs" role="group" aria-label="Finance views">{([['payments','Payments'],['charges','Charges'],['wallet','Wallet & credit']] as const).map(([key,label])=><button type="button" key={key} aria-pressed={view===key} onClick={()=>changeView(key)}>{label}</button>)}</div>
    {view==='wallet'?content:<>
      <div className="finance-note"><Info size={18}/><p>{view==='payments'?'Review milestone funding and returned holds. All entries are simulated.':'Charges show the gross value of released milestones. They are not a second deduction from your wallet.'}</p></div>
      <div className="finance-filters">
        <label className="field"><span>Date range</span><select value={days} onChange={event=>setDays(Number(event.target.value))}><option value={0}>All time</option><option value={30}>Last 30 days</option><option value={90}>Last 90 days</option></select></label>
        {view==='payments'&&<label className="field"><span>Activity</span><select value={kind} onChange={event=>setKind(event.target.value)}><option value="">All activity</option><option value="funded">Milestones funded</option><option value="returned">Funding returned</option></select></label>}
        <label className="field"><span>Payment method</span><select value={method} onChange={event=>setMethod(event.target.value)}><option value="">All methods</option>{methods.map(key=><option value={key} key={key}>{transactionMethod(key)}</option>)}</select></label>
        <button className="button secondary finance-export" type="button" disabled={!rows.length} onClick={exportCsv}><Download size={16}/> Download CSV</button>
      </div>
      {rows.length?<div className="finance-table-wrap" tabIndex={0} role="region" aria-label="Transaction results"><table className="finance-table"><thead><tr><th scope="col">Recorded date</th><th scope="col">Contract / milestone</th><th scope="col">Activity</th><th scope="col">Method</th><th scope="col">Amount</th></tr></thead><tbody>{rows.map(row=><tr key={row.reference}><td data-label="Recorded date"><time dateTime={row.at}>{financeDate(row.at)}</time></td><td data-label="Contract / milestone"><strong>{row.contract}</strong><small>{row.milestone}</small></td><td data-label="Activity">{transactionName(row.kind)}</td><td data-label="Method">{transactionMethod(row.method)}</td><td data-label="Amount"><strong>{money(row.amount)}</strong></td></tr>)}</tbody></table></div>:<div className="finance-empty"><span><ReceiptText size={24}/></span><h2>{allForView.length?'No transactions match these filters':view==='payments'?'No payments yet':'No charges yet'}</h2><p>{allForView.length?'Try a different date range or payment method.':view==='payments'?'Milestone funding and returned holds will appear here.':'Released milestones will appear here.'}</p>{!!allForView.length&&<button className="button secondary" type="button" onClick={()=>{setDays(0);setMethod('');setKind('');}}>Clear filters</button>}</div>}
    </>}
  </section>;
}
