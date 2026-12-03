import type {Store} from './demo';

export const channels = ['Bank transfer','Card','Mobile money','USSD'] as const;
export type DemoDeposit = {reference:string;at:string;amount:number;channel:typeof channels[number]};

export function demoAccount(id:string){
  let hash=2166136261;
  for(const char of id) hash=Math.imul(hash^char.charCodeAt(0),16777619);
  return 'DEMO-'+String(hash>>>0).padStart(10,'0');
}

export function recordDemoDeposit(store:Store,id:string,actor:string,entry:DemoDeposit):Store{
  if(!store.businesses.some(b=>b.id===id&&b.owner_id===actor)) return store;
  const history=store.businessDeposits?.[id]||[];
  if(history.some(r=>r.reference===entry.reference)||!Number.isSafeInteger(entry.amount)||entry.amount<100||entry.amount>10_000_000_000||!channels.includes(entry.channel)) return store;
  return {...store,businessWallets:{...store.businessWallets,[id]:(store.businessWallets?.[id]||0)+entry.amount},businessDeposits:{...store.businessDeposits,[id]:[entry,...history]}};
}
