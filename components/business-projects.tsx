'use client';

import {useState} from 'react';
import {ArrowRight,BriefcaseBusiness,FileText,Plus,Search,UsersRound} from 'lucide-react';
import {PROJECT_LIMIT,projectLimitMessage} from '@/lib/business-limits';
import {money} from '@/lib/domain';
import type {Application,Opportunity} from '@/lib/demo';
import {FormattedText} from './writing-control';

export function BusinessProjects({capacity,jobs,applications,busy,onPost,onInvite,onAward,onOpenContract}:{
  capacity:{count:number;active:boolean;blocked:boolean};jobs:Opportunity[];applications:Application[];busy:boolean;
  onPost:()=>void;onInvite:(job:Opportunity)=>void;onAward:(job:Opportunity,application:Application)=>void;onOpenContract:(id:string)=>void;
}){
  const [filter,setFilter]=useState('all');
  const [query,setQuery]=useState('');
  const visible=jobs.filter(job=>(filter==='all'||job.status===filter)&&`${job.title} ${job.skill}`.toLowerCase().includes(query.trim().toLowerCase()));
  return <section aria-labelledby="business-projects-title">
    <header className="business-page-heading"><div><h1 id="business-projects-title">Projects</h1><p>Review applications and manage your posted projects.</p></div><button type="button" className="button primary" disabled={capacity.blocked} onClick={onPost}><Plus size={18}/> Post a project</button></header>
    {!capacity.active&&<p className="business-capacity" role="status">{capacity.blocked?projectLimitMessage:`${capacity.count} of ${PROJECT_LIMIT} projects created. Start a funded project to post more than three.`}</p>}
    <div className="business-project-toolbar">
      <div className="business-segments" role="group" aria-label="Filter projects by status">
        {[['all','All'],['open','Open'],['awarded','Awarded']].map(([value,label])=><button type="button" key={value} onClick={()=>setFilter(value)} aria-pressed={filter===value}>{label} <span>{value==='all'?jobs.length:jobs.filter(j=>j.status===value).length}</span></button>)}
      </div>
      <label className="search-input"><Search size={16}/><input type="search" aria-label="Search posted projects" placeholder="Search posted projects" value={query} onChange={event=>setQuery(event.target.value)}/></label>
    </div>
    <div className="business-job-list">
      {visible.map(job=>{
        const entries=applications.filter(a=>a.opportunity_id===job.id);
        return <article key={job.id} className="panel business-job">
          <div className="business-job-main">
            <span className="business-profile-icon"><BriefcaseBusiness size={19}/></span>
            <div><h2>{job.title}</h2><span className="small muted">{job.skill}</span><p className="prose"><FormattedText text={job.scope}/></p></div>
            <div className="business-job-amount"><span className={`badge ${job.status==='open'?'green':'gray'}`}>{job.status}</span><strong>{money(job.budget)}</strong></div>
          </div>
          <div className="business-job-footer">
            <details><summary><UsersRound size={16}/> {entries.length} {entries.length===1?'application':'applications'}</summary>
              {entries.length?<ul>{entries.map(a=><li key={a.id}><strong>{a.email}</strong><p className="prose"><FormattedText text={a.proposal}/></p>{job.status==='open'&&<button type="button" disabled={busy} className="button small secondary" onClick={()=>onAward(job,a)}>Select & create agreement</button>}</li>)}</ul>:<p className="small muted">Applications will appear here when freelancers apply.</p>}
            </details>
            {job.status==='open'&&<button type="button" className="button secondary" onClick={()=>onInvite(job)}>Invite a freelancer <ArrowRight size={16}/></button>}
            {job.contract_id&&<button type="button" className="button secondary" onClick={()=>onOpenContract(job.contract_id!)}>Open agreement <ArrowRight size={16}/></button>}
          </div>
        </article>;
      })}
      {!visible.length&&<div className="panel business-empty"><FileText size={22}/><div><h3>{jobs.length?'No matching projects':'No project posts yet'}</h3><p className="muted">{jobs.length?'Try a different project name or status.':'Post your first project to receive applications, or invite a freelancer directly.'}</p></div>{jobs.length>0&&<button type="button" className="button secondary" onClick={()=>{setFilter('all');setQuery('');}}>Clear filters</button>}</div>}
    </div>
  </section>;
}
