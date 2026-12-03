import {describe,it,expect,vi,afterEach} from 'vitest';
import {reference,verified,sandboxKey,flutterwave} from '../lib/flutterwave';
afterEach(()=>{vi.unstubAllEnvs();vi.unstubAllGlobals()});
describe('Flutterwave sandbox',()=>{
 it('binds references to the payer, agreement, version, milestone and amount',()=>{
  const fields=['payer','contract',1,'first',15005];
  const ref=reference('test',fields);
  expect(reference('test',fields)).toBe(ref);
  for(let i=0;i<fields.length;i++)expect(reference('test',fields.map((v,j)=>i===j?'other':v))).not.toBe(ref);
 });
 it('requires the exact verified reference, currency, amount and successful status',()=>{
  const p={tx_ref:'ref',amount:150.05,currency:'NGN',status:'successful'};
  expect(verified(p,'ref',15005)).toBe(true);
  for(const patch of [{status:'pending'},{currency:'USD'},{amount:150.04},{amount:150.06},{tx_ref:'other'}])expect(verified({...p,...patch},'ref',15005)).toBe(false);
 });
 it('rejects production and non-test credentials',()=>{
  vi.stubEnv('VERCEL_ENV','preview');vi.stubEnv('FLUTTERWAVE_TEST_SECRET_KEY','live-key');expect(()=>sandboxKey()).toThrow();
  vi.stubEnv('FLUTTERWAVE_TEST_SECRET_KEY','FLWSECK_TEST-fixture');expect(sandboxKey()).toBe('FLWSECK_TEST-fixture');
  vi.stubEnv('VERCEL_ENV','production');expect(()=>sandboxKey()).toThrow();
 });
 it('fails closed on provider errors',async()=>{
  vi.stubGlobal('fetch',vi.fn().mockResolvedValue(new Response('{}',{status:503})));
  await expect(flutterwave('payments','fixture',{})).rejects.toThrow();
 });
});
