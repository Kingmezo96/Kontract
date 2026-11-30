import type { Contract,Terms } from './domain';
export type InvitationPreview={terms:Terms;version:number;expires:string;firstMilestoneFunded?:boolean;recipientRole?:'provider'|'client'};
// A bearer link exposes terms only, never identities, messages, files or ledger data.
export function invitationPreview(c:Contract,now=Date.now()):InvitationPreview{
 if(c.status!=='pending'||!c.invite||c.invite.revoked||!Number.isFinite(Date.parse(c.invite.expires))||Date.parse(c.invite.expires)<=now)throw new Error('This invitation has expired or was revoked. Ask the sender for a new link.');
 return {terms:structuredClone(c.terms),version:c.version,expires:c.invite.expires,...(c.creatorId===c.clientId?{recipientRole:'provider' as const,firstMilestoneFunded:c.milestones[0]?.state==='funded'}:{})};
}
