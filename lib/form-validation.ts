import { z } from 'zod';
import { termsSchema,type Terms } from './domain';
export type FormErrors=Record<string,string>;
export function contractErrors(terms:Terms,email:string):FormErrors{
 const errors:FormErrors={};const result=termsSchema.safeParse(terms);
 if(!result.success)for(const issue of result.error.issues){const key=issue.path.join('.')||'milestones';if(errors[key])continue;const root=String(issue.path[0]||'milestones');const messages:Record<string,string>={title:'Give your project a name between 3 and 90 characters.',scope:'Describe the work in at least 20 characters so both parties know what to expect.',deliverables:'Add the items or results you will deliver (at least 3 characters).',skill:'Choose the skill this project needs.',budget:'Enter a project budget from ₦1 to ₦100,000,000.',start:'Choose a valid start date.',end:'Choose an end date after the start date.',revisions:'Choose a whole number of revisions from 0 to 20.',milestones:'Add 1–12 milestones with a name and a whole-number share from 1% to 100%. Shares must total 100%.'};errors[key]=root==='support'?issue.message:messages[root]||'Check this field.';}
 if(terms.end<=terms.start){delete errors.milestones;if(!result.success&&result.error.issues.some(i=>i.path[0]==='milestones'))errors.milestones='Milestones must have names and shares totalling 100%.';errors.end='Choose an end date after the start date.';}
 if(!z.email().safeParse(email.trim()).success)errors.email='Enter the other person’s valid email address, such as hello@business.com.';
 return errors;
}
export function fieldStep(key:string){return ['title','scope','deliverables'].includes(key)?0:key.startsWith('milestones')?2:1;}
export function stepErrors(terms:Terms,email:string,step:number){return Object.fromEntries(Object.entries(contractErrors(terms,email)).filter(([key])=>fieldStep(key)===step));}
