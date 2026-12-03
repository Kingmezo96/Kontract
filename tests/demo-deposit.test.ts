import {expect,it} from 'vitest';
import {demoAccount,recordDemoDeposit} from '../lib/demo-deposit';
import {freshStore,DEMO_CLIENT} from '../lib/demo';
it('credits the owner wallet once and keeps a receipt',()=>{
  const s=freshStore(),id=s.businesses[0].id;
  const r={reference:'test',at:'2026-12-03',channel:'Bank transfer' as const,amount:10000};
  const next=recordDemoDeposit(s,id,DEMO_CLIENT,r);
  expect(next.businessWallets?.[id]).toBe(10000);
  expect(next.businessDeposits?.[id]).toEqual([r]);
  expect(recordDemoDeposit(next,id,DEMO_CLIENT,r)).toBe(next);
  expect(recordDemoDeposit(s,id,'other',r)).toBe(s);
  expect(recordDemoDeposit(s,id,DEMO_CLIENT,{...r,amount:-100})).toBe(s);
  expect(demoAccount(id)).toMatch(/^DEMO-\d{10}$/);
});
