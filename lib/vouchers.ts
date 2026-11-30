import type {Category,Contract,Credit} from './domain';

export const voucherCategories:Record<Category,string>={hub:'Hub access',energy:'Energy credit',ride:'Ride credit'};
export const voucherGuidance:Record<Category,string>={hub:'Show the code at a participating hub’s reception desk.',energy:'Show the code at a participating fuel or energy station.',ride:'Show the code to a participating ride provider.'};
export const rideExamples=['Bolt','inDrive'];
export const isVoucherCode=(code:string)=>/^KV(?:-[A-F0-9]{8}){4}$/.test(code);
export function normalizeVoucherCode(input:string){
  const raw=input.toUpperCase().replace(/[\s-]/g,'');
  return /^KV[A-F0-9]{32}$/.test(raw)?'KV-'+raw.slice(2).match(/.{8}/g)!.join('-'):'';
}
export function makeVoucherCode(){
  const hex=Array.from(crypto.getRandomValues(new Uint8Array(16)),byte=>byte.toString(16).padStart(2,'0')).join('');
  return normalizeVoucherCode('KV'+hex);
}
export function voucherDates(terms:Contract['terms']){
  return {startsAt:Date.parse(terms.start+'T00:00:00+01:00'),endsAt:Date.parse(terms.end+'T23:59:59.999+01:00')};
}
export type VoucherStatus='valid'|'upcoming'|'expired'|'used'|'cancelled'|'unavailable';
export type VoucherReceipt={code:string;category:Category;amount:number;start:string;end:string;field?:string;status:VoucherStatus;issuedAt:string;usedAt?:string};
// The desk only receives these explicitly selected fields. Do not return the contract.
export function voucherReceipt(contract:Contract,credit:Credit,now=Date.now()):VoucherReceipt|null{
  if(!credit.issuedAt||!isVoucherCode(credit.voucher))return null;
  const {startsAt,endsAt}=voucherDates(contract.terms);
  const due=contract.milestones.filter(m=>m.state!=='released').reduce((sum,m)=>sum+m.amount,0);
  const outstanding=contract.credits.reduce((sum,c)=>sum+(c.state==='used'?c.amount-c.repaid:0),0);
  const status=credit.state==='used'?'used':credit.state==='cancelled'?'cancelled':now>endsAt?'expired':contract.status!=='active'||due<outstanding+credit.amount?'unavailable':now<startsAt?'upcoming':'valid';
  return {code:credit.voucher,category:credit.category,amount:credit.amount,start:contract.terms.start,end:contract.terms.end,
    ...(credit.category==='hub'?{field:contract.terms.skill}:{}),status,issuedAt:credit.issuedAt,usedAt:credit.usedAt};
}
