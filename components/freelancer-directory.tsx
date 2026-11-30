'use client';

import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, BriefcaseBusiness, Compass, FileText, Heart, History, Mail, MapPin, Search, SlidersHorizontal, Star, X } from 'lucide-react';
import { money } from '@/lib/domain';
import type { Freelancer } from '@/lib/freelancers';
import { industries } from '@/lib/industries';
import s from './talent-bench.module.css';

const sections = {
  discover: { label:'Discover', title:'Discover talent', caption:'Find a freelancer for your next project.', icon:Compass },
  search: { label:'Search talent', title:'Search freelancers', caption:'Compare skills, rates, and experience.', icon:Search },
  hires: { label:'Your hires', title:'Your hires', caption:'Directory profiles of people your business has worked with.', icon:BriefcaseBusiness },
  recent: { label:'Recently viewed', title:'Recently viewed', caption:'Pick up where you left off.', icon:History },
  saved: { label:'Saved talent', title:'Saved talent', caption:'The people you’ve shortlisted for future work.', icon:Heart }
} as const;
type Section = keyof typeof sections;
function readIds(key:string):string[] {
  try { const ids:unknown=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(ids)?ids.filter(id=>typeof id==='string'):[]; } catch { return []; }
}
function storeIds(key:string,ids:string[]) { try { localStorage.setItem(key,JSON.stringify(ids)); } catch { /* Still usable in this session. */ } }
const initialFilters={industry:'',location:'',minimum:'',maximum:'',rating:''};
type Props={freelancers:Freelancer[];sample:boolean;loading?:boolean;businessId:string;businessIndustry:string;hiredIds:string[];onContracts:()=>void;onInvite:(p:Freelancer)=>void;onEmailInvite:(email:string)=>void};

export function FreelancerDirectory({freelancers,sample,loading,businessId,businessIndustry,hiredIds,onContracts,onInvite,onEmailInvite}:Props) {
  const [section,setSection]=useState<Section>('discover');
  const [profile,setProfile]=useState<Freelancer|null>(null);
  const [query,setQuery]=useState('');
  const [filters,setFilters]=useState(initialFilters);
  const [filtersOpen,setFiltersOpen]=useState(false);
  const [sort,setSort]=useState('top');
  const [target,setTarget]=useState('');
  const [limit,setLimit]=useState(9);
  const [inviteOpen,setInviteOpen]=useState(false);
  const [email,setEmail]=useState('');
  const savedKey='kontract-favorites:'+businessId, recentKey='kontract-recent:'+businessId;
  const [saved,setSaved]=useState(()=>readIds(savedKey));
  const [recent,setRecent]=useState(()=>readIds(recentKey));
  const heading=useRef<HTMLHeadingElement>(null);
  const origin=useRef<HTMLButtonElement|null>(null);
  const recentPeople=recent.flatMap(id=>freelancers.find(p=>p.id===id)||[]);
  const count=Object.values(filters).filter(Boolean).length;
  const invalid=filters.minimum!==''&&filters.maximum!==''&&Number(filters.minimum)>Number(filters.maximum);
  const keyword=query.trim().toLowerCase();
  const match=(p:Freelancer)=>Boolean(businessIndustry&&p.industries?.some(i=>i.toLowerCase()===businessIndustry.toLowerCase()));
  const ranked=[...freelancers].sort((a,b)=>Number(match(b))-Number(match(a))||(b.rating??0)-(a.rating??0)||b.reviews-a.reviews||a.name.localeCompare(b.name));
  const portfolios=ranked.flatMap(p=>p.portfolio?.[0]?[{person:p,work:p.portfolio[0]}]:[]).slice(0,3);
  const source=section==='recent'?recentPeople:section==='saved'?ranked.filter(p=>saved.includes(p.id)):section==='hires'?ranked.filter(p=>hiredIds.includes(p.id)):ranked;
  const people=section!=='search'?source:source.filter(p=>
    (!keyword||[p.name,p.skill,p.location,p.bio,...(p.industries||[])].join(' ').toLowerCase().includes(keyword))&&
    (!filters.industry||p.industries?.includes(filters.industry))&&(!filters.location||p.location===filters.location)&&
    (!filters.rating||(p.rating??0)>=Number(filters.rating))&&(!filters.minimum||p.hourlyRate>=Number(filters.minimum))&&(!filters.maximum||p.hourlyRate<=Number(filters.maximum))
  ).sort((a,b)=>sort==='low'?a.hourlyRate-b.hourlyRate:sort==='high'?b.hourlyRate-a.hourlyRate:sort==='closest'&&target?Math.abs(a.hourlyRate-Number(target))-Math.abs(b.hourlyRate-Number(target)):0);
  function select(next:Section){if(next==='discover'){reset();setFiltersOpen(false);}setSection(next);setProfile(null);setInviteOpen(false);setLimit(9);}
  function toggleSave(id:string){const next=saved.includes(id)?saved.filter(i=>i!==id):[id,...saved];setSaved(next);storeIds(savedKey,next);}
  function inspect(person:Freelancer,button:HTMLButtonElement){origin.current=button;setProfile(person);setInviteOpen(false);const next=[person.id,...recent.filter(id=>id!==person.id)].slice(0,50);setRecent(next);storeIds(recentKey,next);requestAnimationFrame(()=>heading.current?.focus());}
  function goBack(){setProfile(null);requestAnimationFrame(()=>{const id=origin.current?.dataset.profile;const node=Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-profile]')).find(b=>b.dataset.profile===id);(node||heading.current)?.focus();});}
  function filter(key:keyof typeof filters,value:string){setFilters(f=>({...f,[key]:value}));setLimit(9);}
  function reset(){setQuery('');setFilters(initialFilters);setTarget('');setSort('top');setLimit(9);}
  const saveButton=(p:Freelancer)=><button type="button" className={s.save} aria-label={saved.includes(p.id)?'Unsave '+p.name:'Save '+p.name} aria-pressed={saved.includes(p.id)} onClick={()=>toggleSave(p.id)}><Heart size={17} fill={saved.includes(p.id)?'currentColor':'none'}/></button>;
  const openProfile=(p:Freelancer)=><button type="button" className={s.link} data-profile={p.id} onClick={e=>inspect(p,e.currentTarget)}>View profile <ArrowRight size={15}/></button>;
  function cards(items:Freelancer[],list=false){return <ul className={list?s.rows:s.cards}>{items.map(p=><li key={p.id}><article className={s.card}>
    <div className={s.cardTop}><Avatar person={p}/>{saveButton(p)}</div><div className={s.identity}><h3>{p.name}</h3><p>{p.skill}</p>{p.location&&<small><MapPin size={13}/>{p.location}</small>}</div>
    <Stats person={p}/>{p.bio&&<p className={s.bio}>{p.bio}</p>}
    {list&&<Tags person={p}/>}<footer>{openProfile(p)}<button type="button" className={s.invite} aria-label={'Invite '+p.name} onClick={()=>onInvite(p)}>Invite</button></footer>
  </article></li>)}</ul>;}
  const navItem=(key:Section)=>{const {label,icon:Icon}=sections[key];return <button type="button" key={key} aria-current={section===key?'page':undefined} onClick={()=>select(key)}><Icon size={17}/>{label}{key==='saved'&&<small>{freelancers.filter(p=>saved.includes(p.id)).length}</small>}</button>;};
  return <div className={s.bench}>
    <nav className={s.nav} aria-label="Talent navigation">{(['discover','search','hires','recent'] as const).map(navItem)}
      <div className={s.navBreak}/>{navItem('saved')}<button type="button" onClick={onContracts}><FileText size={17}/>Business contracts</button>
      <label className={s.mobileNav}>Freelancers<select aria-label="Talent view" value={section} onChange={e=>e.target.value==='contracts'?onContracts():select(e.target.value as Section)}>{(Object.keys(sections) as Section[]).map(key=><option key={key} value={key}>{sections[key].label}</option>)}<option value="contracts">Business contracts</option></select></label>
    </nav>
    <div className={s.main}>
      {profile?<><button className={s.link} onClick={goBack}><ArrowLeft size={16}/>Back to {sections[section].label.toLowerCase()}</button>
        <article className={s.profile}><div className={s.profileHead}><Avatar person={profile}/>{saveButton(profile)}</div>
        <h1 ref={heading} tabIndex={-1}>{profile.name}</h1><p>{[profile.skill,profile.location].filter(Boolean).join(' · ')}</p><Stats person={profile}/><button className={s.primary} onClick={()=>onInvite(profile)}>Invite to contract <ArrowRight size={15}/></button>
        <section><h2>About</h2><p>{profile.bio||'This freelancer hasn’t added an introduction.'}</p><Tags person={profile}/></section>
        <section><h2>Portfolio</h2>{profile.portfolio?.map(item=><div className={s.work} key={item.title}><h3>{item.title}</h3><p>{item.description}</p></div>)}{profile.portfolioUrl?<a className={s.link} href={profile.portfolioUrl} target="_blank" rel="noopener noreferrer">Open portfolio website <ArrowUpRight size={15}/></a>:!profile.portfolio?.length&&<p>No portfolio samples listed.</p>}</section></article></>:
      <><header className={s.heading}><div><h1 tabIndex={-1} ref={heading}>{sections[section].title}</h1><p>{sections[section].caption}</p></div><button className={s.outline} type="button" aria-expanded={inviteOpen} onClick={()=>setInviteOpen(!inviteOpen)}><Mail size={16}/>Invite by email</button></header>
      {inviteOpen&&<form className={s.email} onSubmit={e=>{e.preventDefault();onEmailInvite(email.trim());}}><label>Freelancer’s email<input type="email" required placeholder="name@example.com" autoFocus value={email} onChange={e=>setEmail(e.target.value)}/></label><button className={s.primary}>Create contract</button></form>}
      {(section==='discover'||section==='search')&&<form className={s.searchBar} role="search" onSubmit={e=>{e.preventDefault();select('search');}}>
        <label><Search size={19}/><input type="search" aria-label="Search freelancers" placeholder="Name or skill" value={query} onChange={e=>{setQuery(e.target.value);setSection('search');setLimit(9);}}/></label>
        <button type="button" className={s.outline} aria-expanded={filtersOpen&&section==='search'} aria-controls="bench-filters" onClick={()=>{setFiltersOpen(section==='discover'||!filtersOpen);select('search');}}><SlidersHorizontal size={16}/>Filters{count?' ('+count+')':''}</button></form>}
      {section==='search'&&filtersOpen&&<div className={s.filters} id="bench-filters">
        <label>Industry<select value={filters.industry} onChange={e=>filter('industry',e.target.value)}><option value="">All industries</option>{Array.from(new Set([...industries,...freelancers.flatMap(p=>p.industries||[])])).sort().map(x=><option key={x}>{x}</option>)}</select></label>
        <label>Location<select value={filters.location} onChange={e=>filter('location',e.target.value)}><option value="">All locations</option>{Array.from(new Set(freelancers.map(p=>p.location).filter(Boolean))).sort().map(x=><option key={x}>{x}</option>)}</select></label>
        <label>Minimum rating<select value={filters.rating} onChange={e=>filter('rating',e.target.value)}><option value="">Any rating</option>{['4','4.5','4.9'].map(v=><option value={v} key={v}>{v}+ stars</option>)}</select></label>
        <label>Minimum rate (₦/hr)<input type="number" min="0" placeholder="No minimum" value={filters.minimum} onChange={e=>filter('minimum',e.target.value)}/></label>
        <label>Maximum rate (₦/hr)<input type="number" min="0" placeholder="No maximum" value={filters.maximum} onChange={e=>filter('maximum',e.target.value)}/></label>
        {count>0&&<button className={s.link} onClick={()=>setFilters(initialFilters)}><X size={14}/>Clear filters</button>}{invalid&&<p role="alert">Maximum rate must be at least the minimum.</p>}</div>}
      {section==='discover'&&recentPeople.length>0&&<section className={s.recent}><div className={s.bar}><h2>Recently viewed</h2><button className={s.link} onClick={()=>select('recent')}>View all <ArrowRight size={15}/></button></div><div className={s.recents}>{recentPeople.slice(0,3).map(p=><button key={p.id} data-profile={p.id} onClick={e=>inspect(p,e.currentTarget)}><Avatar person={p}/><span><strong>{p.name}</strong><small>{p.skill}</small></span></button>)}</div></section>}
      <div className={s.bar}><h2 aria-live="polite">{loading?'Loading profiles…':section==='discover'?'Recommended for you':people.length+' '+(people.length===1?'freelancer':'freelancers')}</h2>
        {section==='search'?<label className={s.sort}>Sort by<select value={sort} onChange={e=>setSort(e.target.value)}><option value="top">Top matches</option><option value="low">Lowest rate</option><option value="high">Highest rate</option><option value="closest">Closest to budget</option></select></label>:sample&&<span className={s.sample}>Sample profiles</span>}</div>
      {section==='search'&&sort==='closest'&&<label className={s.target}>Target hourly rate (₦)<input type="number" min="1" value={target} placeholder="Enter a rate" onChange={e=>setTarget(e.target.value)}/></label>}
      {cards(people.slice(0,limit),section==='search')}{people.length>limit&&<button className={s.outline} onClick={()=>setLimit(limit+9)}>Show more freelancers</button>}
      {section==='discover'&&portfolios.length>0&&<section className={s.showcase}><h2>Explore portfolios</h2><div>{portfolios.map(({person,work},i)=><button type="button" key={person.id} data-profile={person.id} onClick={e=>inspect(person,e.currentTarget)}><span className={s.cover} data-tone={i%3}><span>{work.title}</span></span><span className={s.credit}><span>{person.name}<small>{person.skill}</small></span><ArrowUpRight size={16}/></span></button>)}</div></section>}
      {!people.length&&!loading&&<div className={s.empty}>{section==='saved'?<Heart/>:section==='recent'?<History/>:section==='hires'?<BriefcaseBusiness/>:<Search/>}
        <h2>{section==='saved'?'Your shortlist starts here':section==='recent'?'No profiles viewed yet':section==='hires'?'No hires in the directory yet':section==='search'?'No matching profiles':'No profiles available yet'}</h2>
        <p>{section==='saved'?'Save a profile with the heart button to find it here.':section==='recent'?'Open a freelancer’s profile and it will appear here.':section==='hires'?'Directory profiles appear here once their contract starts.':section==='search'?'Try another skill or widen your filters.':'Already know someone? Invite them by email.'}</p>
        <button className={s.outline} onClick={()=>{if(section==='discover')setInviteOpen(true);else{reset();select('discover');}}}>{section==='discover'?'Invite by email':'Browse freelancers'}</button></div>}</>}
    </div></div>;
}
function Avatar({person:p}:{person:Freelancer}) { const tone=Array.from(p.id).reduce((n,c)=>n+c.charCodeAt(0),0)%4;return <span className={s.avatar} data-tone={tone} aria-hidden="true">{p.name.trim().split(/\s+/).slice(0,2).map(x=>x[0]).join('')}</span>; }
function Stats({person:p}:{person:Freelancer}) { return <div className={s.stats}><strong>{money(p.hourlyRate*100)}<small>/hr</small></strong><span><Star size={14}/>{p.rating==null?'Not yet rated':<>{p.rating.toFixed(1)} <small>({p.reviews})</small></>}</span></div>; }
function Tags({person:p}:{person:Freelancer}) { return p.industries?.length?<ul className={s.tags} aria-label="Industries">{p.industries.map(i=><li key={i}>{i}</li>)}</ul>:null; }
