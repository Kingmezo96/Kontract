import {expect,it} from 'vitest';
import {createContract,creditTotals,transition} from '../lib/domain';
import {normalizeVoucherCode,voucherReceipt} from '../lib/vouchers';

function issued(category:'hub'|'ride'|'energy'='hub'){
 const contract=createContract('agreement','freelancer','provider','private@example.com',{
  title:'Private work title',scope:'Private details that the desk should never see.',deliverables:'Confidential deliverables',
  skill:'Design & creative',budget:20000000,start:'2026-12-01',end:'2026-12-10',revisions:1,
  milestones:[{id:'m1',title:'Delivery',percent:100}]
 });
 contract.status='active';contract.clientId='client';contract.milestones[0].state='funded';
 const reserved=transition(contract,'freelancer',{type:'reserve',category,amount:200000},'2026-12-01T00:00:00Z');
 return transition(reserved,'freelancer',{type:'redeem',creditId:reserved.credits[0].id},'2026-12-01T00:00:00Z');
}

it('generates a unique shareable code and exposes only the hub field and dates',()=>{
 const a=issued(),b=issued(),code=a.credits[0].voucher;
 expect(code).toMatch(/^KV(?:-[A-F0-9]{8}){4}$/);
 expect(code).not.toEqual(b.credits[0].voucher);
 expect(normalizeVoucherCode(code.toLowerCase().replaceAll('-',' '))).toBe(code);
 const preview=voucherReceipt(a,a.credits[0],Date.parse('2026-12-03T00:00:00Z'))!;
 expect(preview).toEqual({code,category:'hub',amount:200000,start:'2026-12-01',end:'2026-12-10',field:'Design & creative',status:'valid',issuedAt:'2026-12-01T00:00:00Z',usedAt:undefined});
 expect(voucherReceipt(b,b.credits[0])?.issuedAt).toBeTruthy();
 const energy=issued('energy');
 expect(voucherReceipt(energy,energy.credits[0])).not.toHaveProperty('field');
});

it('expires at the end of the project day in Nigeria, and charges only a one-time desk confirmation',()=>{
 const c=issued('ride'),credit=c.credits[0],id=credit.id;
 expect(creditTotals(c)).toMatchObject({reserved:200000,used:0});
 expect(voucherReceipt(c,credit,Date.parse('2026-11-30T22:59:59Z'))?.status).toBe('upcoming');
 expect(voucherReceipt(c,credit,Date.parse('2026-12-10T22:59:59.999Z'))?.status).toBe('valid');
 expect(voucherReceipt(c,credit,Date.parse('2026-12-10T23:00:00Z'))?.status).toBe('expired');
 expect(()=>transition(c,'freelancer',{type:'use_voucher',creditId:id},'2026-12-10T23:00:00Z')).toThrow(/not valid/);
 const used=transition(c,'freelancer',{type:'use_voucher',creditId:id},'2026-12-10T22:59:59Z');
 expect(voucherReceipt(used,used.credits[0],Date.parse('2026-12-12'))?.status).toBe('used');
 expect(creditTotals(used)).toMatchObject({reserved:0,used:200000});
 expect(()=>transition(used,'freelancer',{type:'use_voucher',creditId:id},'2026-12-10T22:59:59Z')).toThrow(/no longer reserved/);
});
