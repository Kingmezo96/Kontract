'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowRight, Check, Sparkles } from 'lucide-react';
import { AudioGuide } from './audio-guide';
import { FormattedText, WritingControl } from './writing-control';
import { money, skills } from '@/lib/domain';
import { writingTemplates } from '@/lib/writing-templates';
import type { Business, Opportunity } from '@/lib/demo';

export type JobPost = { businessId: string; title: string; scope: string; skill: string; budget: number };
export type JobDraft = { title:string;scope:string;skill:string;budget:string;step:number };
type SuggestedDraft = { title: string; scope: string };

export function JobPostFlow({ businesses, initialBusinessId, previous, busy, onDraft, onPublish, draft, onChange, funding }: {
  businesses: Business[];
  initialBusinessId?: string;
  previous: Opportunity[];
  busy: boolean;
  onDraft: (scope: string) => Promise<SuggestedDraft>;
  onPublish: (job: JobPost) => void;
  draft?: JobDraft;
  onChange: (draft:JobDraft)=>void;
  funding?: (amount:number)=>React.ReactNode;
}) {
  const [step,setStep] = useState(draft?.step||1);
  const [businessId,setBusinessId] = useState(initialBusinessId || businesses[0]?.id || '');
  const [title,setTitle] = useState(draft?.title||'');
  const [scope,setScope] = useState(draft?.scope||'');
  const [skill,setSkill] = useState<string>(draft?.skill||skills[0]);
  const [budget,setBudget] = useState(draft?.budget||'');
  const [error,setError] = useState('');
  const [drafting,setDrafting] = useState(false);
  const [suggestion,setSuggestion] = useState<SuggestedDraft | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const business = businesses.find(item=>item.id===businessId);
  useEffect(()=>{heading.current?.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});},[step]);
  useEffect(()=>{onChange({title,scope,skill,budget,step});},[title,scope,skill,budget,step,onChange]);

  function useTemplate(value: string) {
    const template=writingTemplates.find(t=>t.id===value)||previous.find(job=>'job:'+job.id===value);
    if(!template)return;
    setTitle(template.title);setScope(template.scope);setSkill(template.skill);setSuggestion(null);setError('');
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const amount=Math.round(Number(budget)*100);
    if(!business||title.trim().length<3||scope.trim().length<20||!Number.isSafeInteger(amount)||amount<100||amount>10_000_000_000){
      setError('Choose a business, add a clear title and brief, and enter a budget between ₦1 and ₦100,000,000.');
      return;
    }
    if(step===1){setError('');setStep(2);return;}
    onPublish({businessId,title:title.trim(),scope:scope.trim(),skill,budget:amount});
  }

  return <><form className="job-post-form" onSubmit={submit}>
    <div className="job-flow-progress" aria-label="Job posting progress">
      <span aria-current={step===1?'step':undefined}><i>{step===2?<Check size={14}/>:1}</i> Job details</span>
      <span aria-current={step===2?'step':undefined}><i>2</i> Review & publish</span>
    </div>
    <div className="job-flow-layout">
      <header className="job-flow-intro">
        <h1 tabIndex={-1} ref={heading}>{step===1?'Post a project':'Review your post'}</h1>
        <p>{step===1?'Tell freelancers what you need and what you can spend.':'Check what freelancers will see before you publish.'}</p>
        {step===1&&<AudioGuide text="Give your project a title, then describe what you need and what the freelancer should deliver. You can choose a template or use the microphone to dictate. Pick the skill and enter your total budget in naira. On the next screen, review your post before publishing."/>}
      </header>
      {step===1?<div className="job-flow-fields">
        <label className="field"><span>Start from a template <small>Optional</small></span><select defaultValue="" onChange={e=>useTemplate(e.target.value)}>
          <option value="">Choose a template</option>
          <optgroup label="Starter templates">{writingTemplates.map(t=><option key={t.id} value={t.id}>{t.title}</option>)}</optgroup>
          {previous.length>0&&<optgroup label="Previous jobs">{previous.map(job=><option key={job.id} value={'job:'+job.id}>{job.title}</option>)}</optgroup>}
        </select></label>
        <div className="field"><label htmlFor="post-title">Project title</label><WritingControl input={<input id="post-title" required minLength={3} maxLength={90} value={title} onChange={e=>setTitle(e.target.value)} placeholder="e.g. Design a storefront for my fashion brand"/>}/></div>
        <div className="field"><label htmlFor="post-brief">What do you need done?</label><WritingControl input={<textarea id="post-brief" required minLength={20} maxLength={10000} rows={5} value={scope} onChange={e=>setScope(e.target.value)} placeholder="Describe the work, what to deliver, and any timing that matters."/>} actions={
          <button type="button" aria-label="AI draft" title="AI draft" disabled={drafting || scope.trim().length<20} onClick={async()=>{
            setDrafting(true);setError('');
            try{setSuggestion(await onDraft(scope));}catch(e){setError((e as Error).message);}finally{setDrafting(false);}
          }}><Sparkles size={18}/></button>
        }/></div>
        {suggestion&&<div className="ai-review"><h3>Suggested brief</h3><p>{suggestion.scope}</p><div className="row"><button type="button" className="button secondary" onClick={()=>{setTitle(suggestion.title);setScope(suggestion.scope);setSuggestion(null);}}>Use this draft</button><button type="button" className="text-button" onClick={()=>setSuggestion(null)}>Discard</button></div></div>}
        <div className="form-grid">
          <label className="field"><span>Skill category</span><select value={skill} onChange={e=>setSkill(e.target.value)}>{skills.map(item=><option key={item}>{item}</option>)}</select></label>
          <label className="field"><span>Total budget (₦)</span><input type="number" min="1" max="100000000" step="0.01" inputMode="decimal" required value={budget} onChange={e=>setBudget(e.target.value)} placeholder="e.g. 150000"/></label>
        </div>
        {businesses.length>1?<label className="field"><span>Posting as</span><select value={businessId} onChange={e=>setBusinessId(e.target.value)}>{businesses.map(item=><option value={item.id} key={item.id}>{item.name}</option>)}</select></label>:<p className="muted small">Posting as {business?.name}</p>}
      </div>:<div className="job-flow-review">
        <h2>{title}</h2>
        <p className="prose"><FormattedText text={scope}/></p>
        <dl><div><dt>Business</dt><dd>{business?.name}</dd></div><div><dt>Skill</dt><dd>{skill}</dd></div><div><dt>Total budget</dt><dd>{money(Math.round(Number(budget)*100))}</dd></div></dl>
      </div>}
    </div>
    {error&&<p className="form-error" role="alert">{error}</p>}
    <footer className="job-flow-footer">
      {step===2&&<button type="button" className="button secondary" disabled={busy} onClick={()=>setStep(1)}>Back to details</button>}
      <button className="button primary" disabled={busy||drafting}>{busy?'Publishing…':step===1?'Review post':'Publish project'}<ArrowRight size={16}/></button>
    </footer>
  </form>{step===2&&funding?.(Math.round(Number(budget)*100))}</>;
}
