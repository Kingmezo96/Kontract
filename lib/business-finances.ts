import type {Contract} from './domain';

export type FinanceView='payments'|'charges'|'wallet';
export type Transaction={reference:string;contract:string;milestone:string;method:string;at:string;amount:number;kind:'funded'|'returned'|'released'};

export function businessTransactions(contracts:Contract[],actor:string):Transaction[]{
  return contracts.filter(c=>c.clientId===actor).flatMap(c=>{
    const receipts=c.receipts||[];
    const title=(id:string)=>c.milestones.find(m=>m.id===id)?.title||'Milestone';
    return [
      ...receipts.map((r):Transaction=>({reference:r.reference,contract:c.terms.title,milestone:title(r.milestoneId),method:r.method,at:r.at,amount:r.amount,kind:r.returned?'returned':'funded'})),
      ...c.ledger.map((r):Transaction=>({reference:r.id,contract:c.terms.title,milestone:title(r.milestoneId),method:receipts.findLast(x=>x.milestoneId===r.milestoneId&&!x.returned)?.method||'unknown',at:r.at,amount:r.gross,kind:'released'})),
    ];
  }).sort((a,b)=>Date.parse(b.at)-Date.parse(a.at));
}

const dateFormat=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'Africa/Lagos'});
export const financeDate=(at:string)=>dateFormat.format(new Date(at));
export const transactionName=(kind:Transaction['kind'])=>kind==='funded'?'Milestone funded':kind==='returned'?'Funding returned':'Milestone released';
const methodNames:Record<string,string>={wallet:'Test wallet',pay_later:'Pay later',card:'Test card',paystack:'Paystack (test)',flutterwave:'Flutterwave (test)',crypto:'Crypto (test)'};
export const transactionMethod=(method:string)=>Object.hasOwn(methodNames,method)?methodNames[method]:'Not recorded';

export function filterTransactions(rows:Transaction[],view:FinanceView,{days,kind,method}:{days:number;kind:string;method:string},now=Date.now()){
  const offset=3_600_000;
  const today=Math.floor((now+offset)/86_400_000);
  const since=days?(today-days+1)*86_400_000-offset:-Infinity;
  return rows.filter(row=>(view==='payments'?row.kind!=='released':view==='charges'&&row.kind==='released')&&
    (!kind||row.kind===kind)&&(!method||row.method===method)&&Date.parse(row.at)>=since);
}

// Spreadsheet formula guards apply to every text cell, including user-supplied contract titles.
const csvCell=(value:string)=>'"'+(/^[\u0000-\u0020]*[=+\-@]|^[\t\r\n]/.test(value)?"'"+value:value).replaceAll('"','""')+'"';
export function financeCsv(rows:Transaction[]){
  return [
    ['Recorded date (WAT)','Reference','Contract','Milestone','Activity','Payment method','Amount (NGN)','Environment'],
    ...rows.map(r=>[financeDate(r.at),r.reference,r.contract,r.milestone,transactionName(r.kind),transactionMethod(r.method),(r.amount/100).toFixed(2),'Test']),
  ].map(row=>row.map(csvCell).join(',')).join('\r\n');
}
