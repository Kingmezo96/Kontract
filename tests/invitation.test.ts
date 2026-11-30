import {describe,it,expect} from 'vitest';
import {invitationPreview} from '../lib/invitation';
import {demoContracts} from '../lib/demo';
describe('guest invitations',()=>{
 it('returns only terms, version and expiry',()=>{const c=demoContracts()[2];const p=invitationPreview(c);expect(Object.keys(p).sort()).toEqual(['expires','terms','version']);expect(JSON.stringify(p)).not.toContain(c.recipientEmail);p.terms.title='Changed';expect(c.terms.title).not.toBe('Changed');});
 it('rejects expired, revoked and non-pending links',()=>{for(const state of ['expired','revoked','active']){const c=demoContracts()[2];if(state==='expired')c.invite!.expires='2000-01-01';if(state==='revoked')c.invite!.revoked=true;if(state==='active')c.status='active';expect(()=>invitationPreview(c)).toThrow();}});
});
