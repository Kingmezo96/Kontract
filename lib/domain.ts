import { z } from 'zod';
import {makeVoucherCode,voucherDates,voucherReceipt} from './vouchers';
export const skills=['Design & creative','Software & technology','Writing & marketing','Construction & repairs','Fashion & tailoring','Photography & video','Business & consulting','Other services'];
export const termsSchema=z.object({support:z.object({categories:z.array(z.enum(['hub','ride','energy'])).max(3),location:z.string().max(150),hub:z.string().max(150),notes:z.string().max(1000),allowancePercent:z.number().int().min(5).max(10).optional(),estimates:z.object({hub:z.number().int().min(0),ride:z.number().int().min(0),energy:z.number().int().min(0)}).optional()}).optional(),title:z.string().trim().min(3).max(90),scope:z.string().trim().min(20).max(20000),deliverables:z.string().trim().min(3).max(10000),skill:z.string().min(1),budget:z.number().int().min(100).max(10000000000),start:z.iso.date(),end:z.iso.date(),revisions:z.number().int().min(0).max(20),milestones:z.array(z.object({id:z.string(),title:z.string().trim().min(1).max(100),percent:z.number().int().min(1).max(100)})).min(1).max(12)}).superRefine((v,c)=>{const supportTotal=(v.support?.categories||[]).reduce((sum,key)=>sum+(v.support?.estimates?.[key]||0),0);if(supportTotal>Math.floor(v.budget*(v.support?.allowancePercent||5)/100))c.addIssue({code:'custom',path:['support','estimates'],message:'Support estimates exceed the shared allowance. Reduce the costs or increase the allowance up to 10%.'});if(v.support?.categories.length&&!v.support.location.trim())c.addIssue({code:'custom',path:['support','location'],message:'Add a location for project support.'});if(v.support?.categories.includes('hub')&&!v.support.hub)c.addIssue({code:'custom',path:['support','hub'],message:'Choose a hub centre.'});if(v.end<=v.start)c.addIssue({code:'custom',message:'End date must follow the start date.'});if(v.milestones.reduce((s,m)=>s+m.percent,0)!==100)c.addIssue({code:'custom',message:'Milestones must total 100%.'});if(new Set(v.milestones.map(m=>m.id)).size!==v.milestones.length)c.addIssue({code:'custom',message:'Milestone IDs must be unique.'});});
export type Terms=z.infer<typeof termsSchema>;
export type Category='hub'|'ride'|'energy';
export type Milestone={id:string;title:string;percent:number;amount:number;state:'unfunded'|'funded'|'submitted'|'revision'|'released';submission?:string;deliveries?:{note:string;fileIds:string[];at:string}[];revisionCount:number};
export type Credit={id:string;category:Category;amount:number;state:'reserved'|'used'|'cancelled';repaid:number;voucher:string;issuedAt?:string;usedAt?:string};
export type Event={id:string;at:string;actor:string;text:string};
export type BoardTask={id:string;title:string;column:'todo'|'doing'|'review'|'done'};
export type Contract={businessId?:string;directInvite?: { opportunityId?: string; freelancerName: string; message: string };tasks?:BoardTask[];receipts?:{reference:string;milestoneId:string;method:string;amount:number;at:string;tracked?:boolean;financeId?:string;returned?:boolean}[];id:string;creatorId:string;providerId:string|null;clientId:string|null;recipientEmail:string;status:'draft'|'pending'|'changes_requested'|'declined'|'active'|'completed'|'disputed'|'cancelled';revision:number;version:number;terms:Terms;versions:{version:number;terms:Terms;at:string}[];approvals:{userId:string;version:number;at:string}[];milestones:Milestone[];credits:Credit[];limitPercent:number;events:Event[];ratings:{userId:string;score:number;comment:string}[];ledger:{id:string;milestoneId:string;gross:number;deduction:number;net:number;at:string}[];cancelRequestedBy?:string;previousStatus?:'active'|'completed';invite?:{hash:string;expires:string;revoked:boolean};};
export type Command={type:string;taskId?:string;taskTitle?:string;taskColumn?:'todo'|'doing'|'review'|'done';paymentMethod?:'wallet'|'card'|'paystack'|'flutterwave'|'crypto'|'pay_later';financeId?:string;fileIds?:string[];requestId?:string;version?:number;terms?:Terms;comment?:string;milestoneId?:string;category?:Category;amount?:number;percent?:number;creditId?:string;score?:number;hash?:string;expires?:string;userId?:string};
const requireThat: (ok:unknown,message:string)=>asserts ok = (ok,message)=>{if(!ok)throw new Error(message);};
export const money=(kobo:number)=>new Intl.NumberFormat('en-NG',{style:'currency',currency:'NGN',maximumFractionDigits:0}).format(kobo/100);
export const duration=(t:Terms)=>(Date.parse(t.end)-Date.parse(t.start))/86400000;
export const creditTotals=(c:Contract)=>{const valid=c.credits.filter(x=>x.state!=='cancelled');const reserved=valid.filter(x=>x.state==='reserved').reduce((s,x)=>s+x.amount,0);const used=valid.filter(x=>x.state==='used').reduce((s,x)=>s+x.amount,0);const repaid=valid.reduce((s,x)=>s+x.repaid,0);const allocated=Math.floor(c.terms.budget*c.limitPercent/100);return {allocated,reserved,used,repaid,available:allocated-reserved-used,outstanding:used-repaid};};
export const creditEligible=(c:Contract)=>c.status==='active'&&duration(c.terms)>5&&c.terms.budget>10000000&&c.milestones.some(m=>m.state!=='unfunded');
export function allocate(t:Terms):Milestone[]{let remainder=t.budget;return t.milestones.map((m,i)=>{const amount=i===t.milestones.length-1?remainder:Math.floor(t.budget*m.percent/100);remainder-=amount;return {...m,amount,state:'unfunded',revisionCount:0};});}
export function createContract(id:string,actor:string,role:'provider'|'client',recipientEmail:string,terms:Terms,now=new Date().toISOString()):Contract {termsSchema.parse(terms);z.email().parse(recipientEmail);return {id,creatorId:actor,providerId:role==='provider'?actor:null,clientId:role==='client'?actor:null,recipientEmail:recipientEmail.toLowerCase(),status:'draft',revision:0,version:1,terms,versions:[],approvals:[],milestones:allocate(terms),credits:[],limitPercent:terms.support?.allowancePercent||5,events:[{id:crypto.randomUUID(),at:now,actor,text:'Contract draft created'}],ratings:[],ledger:[]};}
export function transition(input:Contract,actor:string,cmd:Command,now=new Date().toISOString()):Contract {
 const c=structuredClone(input);const event=(text:string)=>c.events.push({id:crypto.randomUUID(),at:now,actor,text});
 requireThat(actor===c.providerId||actor===c.clientId,'You are not a party to this contract.');
 const provider=actor===c.providerId,client=actor===c.clientId;
 const milestone=()=>{const m=c.milestones.find(m=>m.id===cmd.milestoneId);requireThat(m,'Milestone not found.');return m;};
 const current=()=>requireThat(cmd.version===c.version,'This contract has changed. Refresh and review the latest version.');
 const comment=()=>{const value=(cmd.comment||'').trim();requireThat(value.length>=3&&value.length<=10000,'Please add a comment of 3–10,000 characters.');return value;};
 switch(cmd.type){
 case 'task_add':requireThat(c.status==='active','Tasks require an active project.');requireThat(cmd.taskId&&cmd.taskTitle?.trim()&&cmd.taskTitle.trim().length<=120,'Add a task title of up to 120 characters.');c.tasks=c.tasks||[];if(c.tasks.some(t=>t.id===cmd.taskId))return input;requireThat(c.tasks.length<100,'This board supports up to 100 tasks.');c.tasks.push({id:cmd.taskId!,title:cmd.taskTitle!.trim(),column:'todo'});event(`Task added: ${cmd.taskTitle!.trim()}`);break;
 case 'task_move':requireThat(c.status==='active','Tasks require an active project.');requireThat(['todo','doing','review','done'].includes(cmd.taskColumn||''),'Choose a valid column.');{const t=c.tasks?.find(t=>t.id===cmd.taskId);requireThat(t,'Task not found.');if(t.column===cmd.taskColumn)return input;t.column=cmd.taskColumn!;event(`Task moved: ${t.title} → ${cmd.taskColumn}`);}break;
 case 'edit': {
  requireThat(actor===c.creatorId,'Only the creator can edit terms.');
  requireThat(['draft','pending','changes_requested','declined','active'].includes(c.status),'This contract cannot be edited.');
  requireThat(c.milestones.every(m=>m.state==='unfunded')&&c.credits.every(x=>x.state==='cancelled'),'Funded work cannot be rewritten. Create a separate agreement for additional work.');current();
  const t=termsSchema.parse(cmd.terms);c.versions.push({version:c.version,terms:c.terms,at:now});c.terms=t;c.version++;c.approvals=[];c.status='draft';c.milestones=allocate(t);if(c.invite)c.invite.revoked=true;event('Terms updated; both parties must approve the new version');break;}
 case 'send':
  requireThat(actor===c.creatorId&&['draft','changes_requested','declined','pending'].includes(c.status),'Only the creator can send a draft.');current();requireThat(cmd.hash&&cmd.expires,'Invitation details missing.');c.invite={hash:cmd.hash,expires:cmd.expires,revoked:false};c.status='pending';c.approvals=[{userId:actor,version:c.version,at:now}];event('Contract shared for review');break;
 case 'revoke':{requireThat(actor===c.creatorId&&c.invite,'Only the creator can revoke an invitation.');c.invite.revoked=true;const first=c.milestones[0];const hold=c.receipts?.findLast(r=>r.milestoneId===first.id&&r.tracked&&!r.returned);if(c.status==='pending'&&first.state==='funded'&&hold){first.state='unfunded';hold.returned=true;event('First milestone hold returned');}event('Invitation revoked');break;}
 case 'approve':current();requireThat(c.status==='pending','This contract is not awaiting approval.');requireThat(actor!==c.creatorId,'The recipient must approve.');requireThat(c.invite&&!c.invite.revoked&&Date.parse(c.invite.expires)>Date.parse(now),'This invitation has expired or was revoked.');requireThat(c.milestones[0]?.state==='funded','The client must fund the first milestone before you can accept.');c.approvals.push({userId:actor,version:c.version,at:now});c.status='active';event('Both parties approved; project workspace opened');break;
 case 'changes':case 'decline':{current();requireThat(c.status==='pending'&&actor!==c.creatorId,'Only the recipient can respond to a pending contract.');const first=c.milestones[0];const receipt=c.receipts?.findLast(r=>r.milestoneId===first.id&&r.tracked&&!r.returned);if(first.state==='funded'&&receipt){first.state='unfunded';receipt.returned=true;event('First milestone hold returned');}c.status=cmd.type==='changes'?'changes_requested':'declined';event(`${cmd.type==='changes'?'Changes requested':'Declined'}: ${comment()}`);break;}
 case 'fund':{
  const m=milestone();
  const beforeAcceptance=c.status==='pending'&&m.id===c.milestones[0]?.id;
  requireThat(client&&(c.status==='active'||beforeAcceptance),'Only the client can fund pending or active work.');
  if(beforeAcceptance){current();requireThat(c.invite&&!c.invite.revoked&&Date.parse(c.invite.expires)>Date.parse(now),'This invitation has expired or was revoked.');}
  if(m.state!=='unfunded')return input;
  requireThat(m===c.milestones[0]||c.milestones[0]?.state!=='unfunded','Fund the first milestone before later work.');
  m.state='funded';c.receipts=c.receipts||[];
  c.receipts.push({reference:`KT-${crypto.randomUUID().replaceAll('-','').toUpperCase()}`,milestoneId:m.id,method:cmd.paymentMethod||'wallet',amount:m.amount,at:now,financeId:cmd.financeId});
  event(`Test funding added: ${m.title}`);break;
 }
 case 'submit':requireThat(provider&&c.status==='active','Only the provider can submit active work.');{
  const m=milestone(),fileIds=cmd.fileIds||[],note=(cmd.comment||'').trim();
  requireThat(['funded','revision'].includes(m.state),'Fund this milestone before submitting.');
  requireThat(note.length<=10000&&(note.length>=3||fileIds.length>0),'Attach a deliverable or add a submission note.');
  requireThat(fileIds.length<=5&&new Set(fileIds).size===fileIds.length,'Attach up to five different files.');
  m.deliveries=[...(m.deliveries||[]),{note,fileIds,at:now}];m.submission=note||'Files submitted';m.state='submitted';
  event(`Submitted ${m.title}`);break;
 }
 case 'revision':requireThat(client&&c.status==='active','Only the client can request revisions.');{const m=milestone();requireThat(m.state==='submitted','A submission is required.');requireThat(m.revisionCount<c.terms.revisions,'The agreed revision allowance has been reached.');m.revisionCount++;m.state='revision';event(`Revision requested for ${m.title}: ${comment()}`);}break;
 case 'release':requireThat(client,'Only the client can release payment.');{const m=milestone();if(m.state==='released')return input;requireThat(c.status==='active'&&m.state==='submitted','Only submitted work in an active project can be released.');let remaining=m.amount;let deduction=0;for(const cr of c.credits.filter(x=>x.state==='used')){const d=Math.min(remaining,cr.amount-cr.repaid);cr.repaid+=d;remaining-=d;deduction+=d;}m.state='released';c.ledger.push({id:crypto.randomUUID(),milestoneId:m.id,gross:m.amount,deduction,net:remaining,at:now});event(`Test payment released: ${money(m.amount)} gross · ${money(deduction)} credit repayment · ${money(remaining)} net`);if(c.milestones.every(x=>x.state==='released')){c.status='completed';c.credits.filter(x=>x.state==='reserved').forEach(x=>x.state='cancelled');event('Project completed; unused reservations cancelled');}}break;
 case 'limit':requireThat(provider&&creditEligible(c),'Credits require an active, funded project over 5 days and ₦100,000.');requireThat(Number.isInteger(cmd.percent)&&cmd.percent!>=5&&cmd.percent!<=10,'Choose a shared limit from 5% to 10%.');requireThat(creditTotals(c).reserved+creditTotals(c).used<=Math.floor(c.terms.budget*cmd.percent!/100),'Existing usage exceeds this limit.');c.limitPercent=cmd.percent!;event(`Shared credit limit set to ${cmd.percent}%`);break;
 case 'reserve':if(cmd.requestId&&c.credits.some(x=>x.id===cmd.requestId))return input;requireThat(Date.parse(now)<=voucherDates(c.terms).endsAt,'This project has ended.');requireThat(provider&&creditEligible(c),'Credits require an active, funded project over 5 days and ₦100,000.');requireThat(['hub','ride','energy'].includes(cmd.category||''),'Choose a credit category.');requireThat(Number.isSafeInteger(cmd.amount)&&cmd.amount!>0&&cmd.amount!<=creditTotals(c).available,'Amount exceeds your available shared credit.');requireThat(c.milestones.filter(x=>x.state!=='released').reduce((s,x)=>s+x.amount,0)>=creditTotals(c).outstanding+creditTotals(c).reserved+cmd.amount!,'Remaining project payments cannot cover this credit.');c.credits.push({id:cmd.requestId||crypto.randomUUID(),category:cmd.category!,amount:cmd.amount!,state:'reserved',repaid:0,voucher:''});event(`${cmd.category} test credit reserved: ${money(cmd.amount!)}`);break;
 case 'redeem':case 'cancel_credit':case 'use_voucher':{
  requireThat(provider,'Only the provider can manage these credits.');
  const cr=c.credits.find(x=>x.id===cmd.creditId);requireThat(cr,'Credit not found.');
  if(cmd.type==='redeem'&&cr.issuedAt)return input;
  if(cmd.type==='cancel_credit'&&cr.state==='cancelled')return input;
  requireThat(cr.state==='reserved','This credit is no longer reserved.');
  if(cmd.type==='cancel_credit'){cr.state='cancelled';event('Credit reservation cancelled');break;}
  requireThat(c.status==='active','Only active projects can use a voucher.');
  if(cmd.type==='redeem'){
   requireThat(Date.parse(now)<=voucherDates(c.terms).endsAt,'This project has ended and the voucher cannot be issued.');
   cr.voucher=makeVoucherCode();cr.issuedAt=now;event('Test voucher issued; awaiting desk confirmation');break;
  }
  requireThat(voucherReceipt(c,cr,Date.parse(now))?.status==='valid','This voucher is not valid for redemption.');
  cr.state='used';cr.usedAt=now;event('Test voucher used at receiving desk');break;
 }
 case 'dispute':requireThat(c.status==='active','Only active projects can be disputed.');c.previousStatus='active';c.status='disputed';c.events=c.events.filter(x=>!x.text.startsWith('Resolution proposed:'));event(`Dispute opened; releases paused: ${comment()}`);break;
 case 'resolve':requireThat(c.status==='disputed','No open dispute.');requireThat(c.events.filter(x=>x.text.startsWith('Resolution proposed:')).some(x=>x.actor!==actor),'The other party must first propose a resolution.');c.status='active';event(`Resolution accepted: ${comment()}`);break;
 case 'propose_resolution':requireThat(c.status==='disputed','No open dispute.');event(`Resolution proposed: ${comment()}`);break;
 case 'cancel_request':requireThat(['active','pending','disputed'].includes(c.status),'This contract cannot be cancelled.');c.cancelRequestedBy=actor;event(`Cancellation requested: ${comment()}`);break;
 case 'cancel_accept':requireThat(c.cancelRequestedBy&&c.cancelRequestedBy!==actor,'The other party must request cancellation.');requireThat(creditTotals(c).outstanding===0&&c.milestones.every(x=>['unfunded','released'].includes(x.state)),'Resolve outstanding credits and funded milestones before cancellation.');c.status='cancelled';c.credits.filter(x=>x.state==='reserved').forEach(x=>x.state='cancelled');event('Cancellation accepted');break;
 case 'rate':requireThat(c.status==='completed','Ratings are available after completion.');requireThat(!c.ratings.some(x=>x.userId===actor),'You have already rated this project.');requireThat(Number.isInteger(cmd.score)&&cmd.score!>=1&&cmd.score!<=5,'Choose 1–5 stars.');c.ratings.push({userId:actor,score:cmd.score!,comment:comment()});event('Project review added');break;
 default:throw new Error('Unknown action.');
 }
 c.revision++;return c;
}
