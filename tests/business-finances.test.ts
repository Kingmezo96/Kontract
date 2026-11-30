import {expect,it} from 'vitest';
import {createContract} from '../lib/domain';
import {businessTransactions,filterTransactions,financeCsv} from '../lib/business-finances';
import {readBusinessSection} from '../lib/business-navigation';

const filters={days:0,kind:'',method:''};
function fixture(){
  const c=createContract('test','client','client','work@example.com',{title:'=1+1',scope:'Provide campaign copy for a product launch.',deliverables:'Approved launch copy',budget:400000,skill:'Writing',start:'2026-11-01',end:'2026-12-31',revisions:1,milestones:[{id:'m1',title:'Launch copy',percent:100}]});
  c.receipts=[
    {reference:'first',milestoneId:'m1',method:'wallet',amount:400000,at:'2026-11-29T23:02:00Z',returned:true},
    {reference:'second',milestoneId:'m1',method:'pay_later',amount:400000,at:'2026-11-30T07:00:00Z'},
  ];
  c.ledger=[{id:'release',milestoneId:'m1',gross:400000,deduction:10000,net:390000,at:'2026-11-30T08:00:00Z'}];
  return c;
}
it('keeps payments, returned holds, and gross releases distinct and company scoped',()=>{
  const rows=businessTransactions([fixture()],'client');
  expect(businessTransactions([fixture()],'someone-else')).toEqual([]);
  expect(filterTransactions(rows,'payments',filters).map(r=>r.kind)).toEqual(['funded','returned']);
  expect(filterTransactions(rows,'charges',filters)).toMatchObject([{amount:400000,kind:'released',method:'pay_later'}]);
  expect(filterTransactions(rows,'payments',{...filters,days:1,method:'wallet'},Date.parse('2026-11-30T08:00:00Z'))).toMatchObject([{reference:'first'}]);
});
it('safely exports compact test records and keeps old funding links working',()=>{
  const csv=financeCsv(businessTransactions([fixture()],'client'));
  expect(csv).toContain('"\'=1+1"');
  expect(csv).toContain('"4000.00","Test"');
  expect(readBusinessSection('funding')).toBe('Finances');
});
