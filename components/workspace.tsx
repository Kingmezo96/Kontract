'use client';
import { useState,useEffect,useRef,useCallback,useId,cloneElement,isValidElement,type ReactElement,type FormEvent,type ReactNode } from 'react';
import { ArrowUpRight,ArrowRight,Plus,Link2,LayoutDashboard,FileText,FolderKanban,MessageCircle,Wallet,UserRound,BriefcaseBusiness,Search,Bell,ChevronRight,X,Check,ShieldCheck,Sparkles,Mic,Upload,Building2,Car,Zap,Clock,MoreHorizontal,ArrowDownLeft,LogOut,Menu,PanelLeftClose,PanelLeftOpen,LoaderCircle,Send,Paperclip,Star,Leaf,SlidersHorizontal,CalendarDays,Download,AlertCircle,CheckCircle2 } from 'lucide-react';
import {Brand} from './brand';
import {DashboardHome} from './dashboard-home';
import {BUSINESS_LIMIT, businessLimitMessage, projectLimitMessage, projectCapacity} from '@/lib/business-limits';
import {FreelancerDirectory} from './freelancer-directory';
import {BusinessProjects} from './business-projects';
import {BusinessFinances} from './business-finances';
import {businessSections,businessSectionUrl,isBusinessSection,readBusinessSection,type BusinessSection} from '@/lib/business-navigation';
import {WritingControl,FormattedText} from './writing-control';
import {PayoutIdentity} from './payout-identity';
import {AudioGuide} from './audio-guide';
import {JobPostFlow,type JobPost,type JobDraft} from './job-post-flow';
import {BusinessFundingPanel} from './business-funding-panel';
import {emptyBusinessFunds,requireBusinessFunds,type BusinessFunds} from '@/lib/business-funding';
import {AgreementTerms,ContractInvitationReview,ContractShare} from './contract-share';
import {writingTemplates} from '@/lib/writing-templates';
import {inviteMessage,sampleFreelancers,type Freelancer} from '@/lib/freelancers';
import {industries,industryOptionsId} from '@/lib/industries';
import {ProjectBoard} from './project-board';
import {CostSummary} from './cost-summary';
import { ProjectSupport } from './project-support';
import { Checkout,FinanceForm,type PaymentMethod } from './checkout';
import {DeliverWork,DeliveryHistory} from './project-delivery';
import {PersonalWalletFunds,PaymentActivity} from './wallet-overview';
import {recordDemoDeposit} from '@/lib/demo-deposit';
import {VoucherReceipt} from './voucher-receipt';
import {voucherReceipt,voucherCategories,voucherDates} from '@/lib/vouchers';
import { invitationPreview,type InvitationPreview } from '@/lib/invitation';
import { contractErrors,stepErrors,fieldStep } from '@/lib/form-validation';
import { browserDb,configured } from '@/lib/supabase';
import { allocate,createContract,creditEligible,creditTotals,money,skills,termsSchema,transition,type Contract,type Command,type Terms,type Category } from '@/lib/domain';
import { freshStore,initialTerms,DEMO_PROVIDER,DEMO_CLIENT,type Store,type Opportunity,type Application,type Business,type Message,type Attachment } from '@/lib/demo';
const builderSteps=[
 {name:'Scope',description:'Describe the work and list what will be delivered.'},
 {name:'Details',description:'Set the recipient, budget, dates and any project support.'},
 {name:'Milestones',description:'Choose one payment or split the budget across project milestones.'},
 {name:'Review',description:'Check your terms before saving the agreement and sharing it.'},
];
function readInvite(input:string){
 const value=input.trim();
 if(!value)throw new Error('Enter the invitation link or payment reference.');
 if(!/[/?#]/.test(value))return value;
 const token=new URL(value,window.location.origin).searchParams.get('join')?.trim();
 if(!token)throw new Error('This link is missing an invitation code. Paste the full link from the sender.');
 return token;
}
const icons={Home:LayoutDashboard,Contracts:FileText,Projects:FolderKanban,Messages:MessageCircle,'Wallet & Credits':Wallet,Profile:UserRound,Business:BriefcaseBusiness,Freelancers:Search,'Business Projects':FolderKanban,Finances:Wallet};
type Page=keyof typeof icons|'Opportunities';
const emptyStore:Store={contracts:[],profile:{name:'',bio:'',skill:'Design & creative',location:'Lagos, Nigeria'},businesses:[],opportunities:[],applications:[],financing:[],messages:[],files:[]};
const toastTime=5000;
function Logo(){return <Brand/>;}
function Badge({children,tone='green'}:{children:ReactNode;tone?:string}){return <span className={`badge ${tone}`}><span/>{children}</span>;}
function Field({label,children,error,hint}:{label:string;children:ReactNode;error?:string;hint?:string}){
 const id=useId();
 const element=isValidElement(children)?children as ReactElement<Record<string,unknown>>:null;
 if(!element)return <div className="field">{children}</div>;
 const control=cloneElement(element,{id,'aria-invalid':Boolean(error),'aria-describedby':error||hint?id+'-hint':undefined});
 const writable=!element.props.readOnly&&!element.props.disabled&&(element.type==='textarea'||(element.type==='input'&&(!element.props.type||element.props.type==='text')));
 return <div className={`field ${error?'has-error':''}`}>
   <label htmlFor={id}>{label}</label>
   {writable?<WritingControl input={control}/>:control}
   {(error||hint)&&<small id={id+'-hint'} className={error?'field-error':'field-hint'}>{error||hint}</small>}
 </div>;
}
function Empty({title,text,action}:{title:string;text:string;action?:ReactNode}){return <div className="empty"><Leaf size={32}/><h3>{title}</h3><p>{text}</p>{action}</div>;}
function PeopleArt(){return <svg className="people-art" viewBox="0 0 330 240" aria-hidden="true"><circle cx="165" cy="122" r="105" fill="#d0e3ad"/><path d="M30 234C26 165 73 132 113 143c47 13 49 68 49 91" fill="#fbce59"/><path d="M166 234c0-73 22-100 66-95 50 6 70 43 69 95" fill="#647c47"/><path d="M79 146l-3-36h48l-4 44" fill="#9a542f"/><ellipse cx="100" cy="95" rx="33" ry="41" fill="#b67348"/><path d="M66 94c-15-64 72-70 71-9l-18-4-12-20-18 22z" fill="#233528"/><path d="M215 148l-1-35h34l8 38" fill="#663b28"/><ellipse cx="232" cy="99" rx="30" ry="39" fill="#885136"/><path d="M201 91c-13-22 0-49 26-46 38-7 52 26 35 51l-13-20-24 3-15 18z" fill="#233528"/><circle cx="229" cy="40" r="22" fill="#233528"/><path d="M92 113q10 8 20-1M222 115q10 7 17-3" fill="none" stroke="#512f24" strokeWidth="3" strokeLinecap="round"/><path d="M51 196l72 20 83-8M267 191l-57 20" fill="none" stroke="#9a542f" strokeWidth="16" strokeLinecap="round"/><rect x="119" y="158" width="98" height="65" rx="7" fill="#f8f9e7" transform="rotate(-5 119 158)"/><path d="M151 181l10 10 19-24" fill="none" stroke="#557a3e" strokeWidth="6" strokeLinecap="round"/><path d="M21 234h291" stroke="#355639" strokeWidth="8" strokeLinecap="round"/><path d="M47 55l-8-14m17 9 7-12m215 86 16-6" stroke="#f0ca5b" strokeWidth="4" strokeLinecap="round"/></svg>;}
export default function Workspace({businessWorkspace=false,accountsOnly=false,flutterwaveTest=false}:{businessWorkspace?:boolean;accountsOnly?:boolean;flutterwaveTest?:boolean}){
 const businessMode=businessWorkspace;
 const [store,setStore]=useState<Store>(emptyStore),[demo,setDemo]=useState(true),[actor,setActor]=useState(DEMO_PROVIDER),[email,setEmail]=useState(''),[ready,setReady]=useState(false);
 const [page,setPage]=useState<Page>(businessMode?'Business':'Home'),[selected,setSelected]=useState<string|null>(null),[tab,setTab]=useState('Overview'),[modal,setModal]=useState<string|null>(null),[mobile,setMobile]=useState(false);
 const [expanded,setExpanded]=useState(false);
 const navToggleRef=useRef<HTMLButtonElement>(null);
 const navCloseRef=useRef<HTMLButtonElement>(null);
 useEffect(()=>{
   if(!mobile)return;
   navCloseRef.current?.focus();
   const desktop=window.matchMedia('(min-width: 981px)');
   const resize=()=>{if(desktop.matches)setMobile(false);};
   desktop.addEventListener('change',resize);
   return ()=>desktop.removeEventListener('change',resize);
 },[mobile]);
 const [freelancers,setFreelancers]=useState<Freelancer[]>([]);
 const [directoryError,setDirectoryError]=useState('');
 const [directInvite,setDirectInvite]=useState<{person?:Freelancer;email?:string;businessId:string;businessName:string;opportunity?:Opportunity}|null>(null);
 const [jobDraft,setJobDraft]=useState<JobDraft>();
 const [inviteJob,setInviteJob]=useState<Opportunity|null>(null);
 const deferredInvite=useRef<{person?:Freelancer;email?:string}|null>(null);
 const [directoryLoading,setDirectoryLoading]=useState(true);
 const [loadedFunds,setLoadedFunds]=useState<{businessId:string;amounts:BusinessFunds}|null>(null);
 const [selectedVoucher,setSelectedVoucher]=useState<{contractId:string;creditId:string}|null>(null);
 const [personalLiveFunds,setPersonalLiveFunds]=useState({wallet:0,credit:0,creditEnabled:false});
 const storedUploadIds=useRef(new WeakMap<File,string>());
 const financeReturn=useRef<{mode:string|null;amount:number}|null>(null);
 const [returnToFinance,setReturnToFinance]=useState(false);
 const [returnToJob,setReturnToJob]=useState(false);
 const [receiptProject,setReceiptProject]=useState<Contract|null>(null);
 const [preview,setPreview]=useState<InvitationPreview|null>(null),[financeId,setFinanceId]=useState<string|null>(null),[paymentMilestone,setPaymentMilestone]=useState<string|null>(null);
 const [validatedSteps,setValidatedSteps]=useState<number[]>([]);
 const [notice,setNotice]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false),[query,setQuery]=useState(''),[filter,setFilter]=useState('All'),[joinToken,setJoinToken]=useState(''),[shareLink,setShareLink]=useState('');
 const [terms,setTerms]=useState<Terms>(initialTerms),[recipient,setRecipient]=useState(''),[role,setRole]=useState<'provider'|'client'>('provider'),[step,setStep]=useState(0),[editId,setEditId]=useState<string|null>(null),[draftLoaded,setDraftLoaded]=useState(false),[draftStatus,setDraftStatus]=useState('');
 const [comment,setComment]=useState(''),[pending,setPending]=useState<Command|null>(null),[creditCategory,setCreditCategory]=useState<Category>('hub'),[creditAmount,setCreditAmount]=useState(5000),[limit,setLimit]=useState(5),[score,setScore]=useState(5),[loginEmail,setLoginEmail]=useState(''),[otp,setOtp]=useState(''),[otpSent,setOtpSent]=useState(false),[aiSuggestion,setAiSuggestion]=useState<{title:string;scope:string;deliverables:string}|null>(null);
 const fileRef=useRef<HTMLInputElement>(null),extractRef=useRef<HTMLInputElement>(null);
 const notify=(s:string)=>{setNotice(s);setTimeout(()=>setNotice(''),toastTime);};
 const api=useCallback(async(path:string,body?:unknown)=>{const res=await fetch(`/api/${path}`,body===undefined?{cache:'no-store'}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});const data=await res.json();if(!res.ok)throw new Error(data.error||'Please try again.');return data;},[]);
 const refresh=useCallback(async()=>{const data=await api('bootstrap');setStore(s=>({...s,...data,profile:data.profile||emptyStore.profile}));setActor(data.user.id);setEmail(data.user.email||'');setDemo(false);if(data.draft){setTerms(data.draft.terms||initialTerms);setRecipient(data.draft.email||'');setRole(data.draft.role||'provider');}return data;},[api]);
 useEffect(()=>{
  let cancelled=false;
  async function boot(){
   try{
    setExpanded(localStorage.getItem('kontract-rail-expanded')==='true');
    const saved=accountsOnly?null:localStorage.getItem('kontract-sample-v1');
    const sampleStore:Store=accountsOnly?emptyStore:saved?JSON.parse(saved):freshStore();
    setStore(sampleStore);
    const draft=accountsOnly?null:localStorage.getItem('kontract-draft-v1');
    if(draft&&!businessMode){const d=JSON.parse(draft);setTerms(d.terms);setRecipient(d.email);setRole(d.role);}
    const params=new URLSearchParams(location.search);
    const sampleActor=accountsOnly?'':sessionStorage.getItem('kontract-test-actor')||DEMO_PROVIDER;
    setActor(sampleActor);
    let account:Awaited<ReturnType<typeof refresh>>|undefined;
    if(configured()){const {data:{user}}=await browserDb().auth.getUser();if(user&&!cancelled)account=await refresh();}
    if(cancelled)return;
    if(accountsOnly&&!account)return;
    if(!businessMode&&account&&params.get('registerBusiness')==='1'){
     if(account.businesses.some((b:{owner_id:string})=>b.owner_id===account.user.id)){location.replace('/workspace/business');return;}
     setPage('Profile');setModal('business');return;
    }
    if(account&&params.has('flw_contract')){
     if(params.get('status')==='cancelled'){setError('Checkout was cancelled.');return;}
     await api('flutterwave-verify',{contract:params.get('flw_contract'),milestone:params.get('flw_milestone'),version:Number(params.get('flw_version')),tx_ref:params.get('tx_ref')});
     await refresh();setSelected(params.get('flw_contract'));setPage('Contracts');setTab('Milestones');
     history.replaceState(null,'',location.pathname);setNotice('Flutterwave test payment verified. No real money moved.');return;
    }
    if(businessMode){
     setPage(readBusinessSection(params.get('section')));
     setBusinessId(localStorage.getItem('kontract-business:'+String(account?.user.id||sampleActor))||'');
     const agreement=(account?.contracts||sampleStore.contracts).find((c:Contract)=>c.id===params.get('agreement')&&Boolean(c.businessId)&&c.clientId===(account?.user.id||sampleActor));
     if(agreement){setBusinessId(agreement.businessId);setSelected(agreement.id);setPage('Contracts');}
    }
    const token=!businessMode&&(params.get('join')||(!params.has('profile')&&localStorage.getItem('kontract-pending-invite')));
    if(token){
     localStorage.setItem('kontract-pending-invite',token);setJoinToken(token);setModal('join');
     const sample=token.startsWith('sample-')&&sampleStore.contracts.find(c=>c.id===token.slice(7));
     const agreement:InvitationPreview=sample?invitationPreview(sample):(await api('preview',{token})).preview;
     if(cancelled)return;
     setPreview(agreement);setModal('preview');
     const resume=sessionStorage.getItem('kontract-google-invite');
     if(account&&resume===JSON.stringify([token,agreement.version])){
      sessionStorage.removeItem('kontract-google-invite');
      const {contract}=await api('join',{token,version:agreement.version});
      setStore(s=>({...s,contracts:[contract,...s.contracts.filter(c=>c.id!==contract.id)]}));
      setSelected(contract.id);setPage('Projects');
      if(agreement.recipientRole==='provider'){
       setPreview(null);setModal(null);localStorage.removeItem('kontract-pending-invite');history.replaceState(null,'','/workspace');
      }else{setPaymentMilestone(contract.milestones[0].id);setModal('checkout');}
     }
    }else if(!businessMode&&params.has('create')){setModal('create');setRole('provider');}
    else if(!businessMode&&params.has('review'))setModal('join');
    else if(!businessMode&&params.has('profile'))setPage('Profile');
    else if(params.has('login'))setModal('login');
    const authError=params.get('authError');if(authError)setError(authError);
   }catch(e){if(!cancelled)setError((e as Error).message);}
   finally{if(!cancelled){setReady(true);setDraftLoaded(true);}}
  }
  void boot();return()=>{cancelled=true;};
 },[refresh,api,businessMode,accountsOnly]);
 useEffect(()=>{if(!accountsOnly&&ready&&demo){try{localStorage.setItem('kontract-sample-v1',JSON.stringify(store));}catch{setError('Device storage is full. Recent sample changes could not be saved.');}}},[store,demo,ready]);
 useEffect(()=>{if(accountsOnly||!demo||!ready)return;const sync=(event:StorageEvent)=>{if(event.key==='kontract-sample-v1'&&event.newValue){try{setStore(JSON.parse(event.newValue));}catch{}}};window.addEventListener('storage',sync);return()=>window.removeEventListener('storage',sync);},[demo,ready]);
 useEffect(()=>{if(!draftLoaded||modal!=='create'||editId||directInvite)return;setDraftStatus('Saving draft…');const timer=setTimeout(()=>{const draft={terms,email:recipient,role};if(demo){localStorage.setItem('kontract-draft-v1',JSON.stringify(draft));setDraftStatus('Draft saved on this device');}else api('draft',draft).then(()=>setDraftStatus('Draft saved')).catch(()=>setDraftStatus('Could not save. Keep this window open.'));},700);return()=>clearTimeout(timer);},[terms,recipient,role,demo,draftLoaded,modal,editId,directInvite,api]);
 const ownedBusinesses=store.businesses.filter(b=>b.owner_id===actor);
 const [businessId,setBusinessId]=useState('');
 const chosenBusiness=ownedBusinesses.find(b=>b.id===businessId)||ownedBusinesses[0];
 useEffect(()=>{
   if(ready&&businessMode&&chosenBusiness){
     try{localStorage.setItem('kontract-business:'+actor,chosenBusiness.id);}catch{}
   }
 },[actor,businessMode,chosenBusiness?.id,ready]);
 const inScope=(c:Contract)=>businessMode
   ?Boolean(c.businessId)&&c.clientId===actor&&c.businessId===chosenBusiness?.id
   :c.providerId===actor||c.clientId===actor&&!c.businessId;
 const current=store.contracts.find(c=>c.id===selected&&inScope(c));
 useEffect(()=>{
  if(!businessMode)return;
  const onPop=()=>{
   if(location.pathname!=='/workspace/business')return;
   const params=new URLSearchParams(location.search);
   const agreement=store.contracts.find(c=>c.id===params.get('agreement')&&c.businessId&&c.clientId===actor);
   setPage(agreement?'Contracts':readBusinessSection(params.get('section')));
   if(agreement)setBusinessId(agreement.businessId!);
   setSelected(agreement?.id||null);setTab('Overview');setModal(null);setMobile(false);setError('');setInviteJob(null);setFilter('All');setQuery('');
  };
  window.addEventListener('popstate',onPop);
  return ()=>window.removeEventListener('popstate',onPop);
 },[businessMode,store.contracts,actor]);
 useEffect(()=>{
   if(page!=='Freelancers'||demo)return;
   let ignore=false;
   setDirectoryError('');
   setDirectoryLoading(true);
   api('freelancers').then(result=>{if(!ignore)setFreelancers(result.freelancers);}).catch(e=>{if(!ignore)setDirectoryError(e.message);}).finally(()=>{if(!ignore)setDirectoryLoading(false);});
   return ()=>{ignore=true;};
 },[page,demo,api]);
 const loadWorkspace=useCallback(async(id:string)=>{if(demo)return;const d=await api(`workspace/${id}`);setStore(s=>({...s,messages:[...s.messages.filter(m=>m.contract_id!==id),...d.messages],files:[...s.files.filter(f=>f.contract_id!==id),...d.files],contracts:s.contracts.map(c=>c.id===id?d.contract:c)}));},[demo,api]);
 useEffect(()=>{if(!selected||demo)return;let stopped=false;const reload=()=>loadWorkspace(selected).catch(e=>{if(!stopped)setError(e.message);});reload();const channel=browserDb().channel(`messages-${selected}`).on('postgres_changes',{event:'INSERT',schema:'public',table:'messages',filter:`contract_id=eq.${selected}`},reload).subscribe((status:string)=>{if(status==='SUBSCRIBED')reload();});const timer=setInterval(reload,15000);return()=>{stopped=true;clearInterval(timer);browserDb().removeChannel(channel);};},[selected,demo,loadWorkspace]);
 const run=async(fn:()=>Promise<void>|void)=>{setBusy(true);setError('');try{await fn();}catch(e){setError((e as Error).message||'Something went wrong.');}finally{setBusy(false);}};
 const close=()=>{const next=modal==='finance'?financeReturn.current?.mode:null;if(modal==='finance')financeReturn.current=null;setModal(next||null);setError('');setPending(null);setAiSuggestion(null);};
 const fullscreen=['create','join','preview','receipt','checkout','business','opportunity','share','finance','submission'].includes(modal||'');
 const leaveFlow=()=>{
   if(['share','finance','submission'].includes(modal||'')){close();return;}
   setReturnToJob(false);
   if(modal==='business'){deferredInvite.current=null;setReturnToFinance(false);}
   if(modal==='preview'||modal==='receipt'){open('join');return;}
   if(modal==='checkout'&&preview){open('preview');return;}
   localStorage.removeItem('kontract-pending-invite');
   const url=new URL(window.location.href);
   for(const param of ['create','review','join'])url.searchParams.delete(param);
   history.replaceState(null,'',url.pathname+url.search+url.hash);
   close();
 };
 useEffect(()=>{
   if(!ready||!fullscreen)return;
   window.scrollTo({top:0,behavior:'instant'});
   document.querySelector<HTMLElement>('.workspace-flow')?.focus({preventScroll:true});
 },[ready,fullscreen,modal,step]);
 const open=(name:string)=>{if(name==='business'&&ownedBusinesses.length>=BUSINESS_LIMIT){setError(businessLimitMessage);return;}setError('');setComment('');setMobile(false);setModal(name);};
 const setBusinessLocation=(section:BusinessSection,agreement?:string,replace=false)=>{
   const url=businessSectionUrl(section,agreement);
   if(url!==location.pathname+location.search)history[replace?'replaceState':'pushState'](null,'',url);
 };
 const navigate=(p:Page)=>{
   if(businessMode?!isBusinessSection(p):['Business','Freelancers','Business Projects','Finances'].includes(p))return;
   if(businessMode&&isBusinessSection(p)){setBusinessLocation(p);if(p!=='Freelancers')setInviteJob(null);deferredInvite.current=null;setReturnToJob(false);setReturnToFinance(false);}
   financeReturn.current=null;close();setPage(p);setSelected(null);setMobile(false);setQuery('');setFilter('All');window.scrollTo({top:0});
 };
 const view=(c:Contract)=>{setSelected(c.id);setPage(businessMode?'Contracts':'Projects');if(businessMode)setBusinessLocation('Contracts',c.id);setTab('Overview');};
 const updateContract=(c:Contract)=>setStore(s=>({...s,contracts:[c,...s.contracts.filter(x=>x.id!==c.id)]}));
 const act=async(cmd:Command,c=current)=>{
   if(cmd.type==='reserve')cmd={...cmd,requestId:cmd.requestId||crypto.randomUUID()};
   if(!c)throw new Error('Choose a contract first.');
   if(demo){
    if(cmd.type==='send'&&c.businessId)requireBusinessFunds(sampleBusinessFunds(c.businessId,c.id),c.milestones[0].amount);
    if(['task_add','task_move','submit'].includes(cmd.type)&&!started(c))throw new Error('Fund the first milestone before starting work.');
    const updated=transition(c,actor,cmd.type==='send'?{...cmd,hash:'sample',expires:new Date(Date.now()+7*86400000).toISOString()}:cmd);
    const first=c.milestones[0];
    const refunded=['decline','changes','revoke'].includes(cmd.type)&&first.state==='funded'&&updated.milestones[0].state==='unfunded';
    const receipt=refunded?updated.receipts?.findLast(r=>r.milestoneId===first.id&&r.returned):undefined;
    if(receipt&&c.clientId){
     const company=c.businessId, payer=c.clientId;
     setStore(s=>{
      const personal=s.personalFunds?.[payer]||{wallet:0,credit:0,creditEnabled:false};
      return {...s,contracts:[updated,...s.contracts.filter(x=>x.id!==c.id)],
       personalFunds:company?s.personalFunds:{...s.personalFunds,[payer]:receipt.method==='wallet'?{...personal,wallet:personal.wallet+receipt.amount}:{...personal,credit:personal.credit+receipt.amount}},
       businessWallets:company&&receipt.method==='wallet'?{...s.businessWallets,[company]:(s.businessWallets?.[company]||0)+receipt.amount}:s.businessWallets,
       financing:company&&receipt.method==='pay_later'?s.financing.map(f=>f.id===receipt.financeId?{...f,used_kobo:(f.used_kobo||0)-receipt.amount}:f):s.financing};
     });
    }else updateContract(updated);
    if(cmd.type==='send'){setShareLink(`${location.origin}/?join=sample-${c.id}`);setModal('share');}
   }else{
    const result=await api(`command/${c.id}`,cmd);
    updateContract(result.contract);
    if(result.link){setShareLink(result.link);setModal('share');}
   }
 };
 const requestAction=(type:string,milestoneId?:string)=>{setPending({type,milestoneId,version:current?.version});setComment('');open(type==='submit'?'submission':'action');};
 const startCreate=()=>{if(businessMode){showTalent();return;}setDirectInvite(null);setValidatedSteps([]);setEditId(null);setRole('provider');setStep(0);open('create');};
 const startEdit=()=>{setDirectInvite(null);if(!current)return;setValidatedSteps([]);setTerms(structuredClone(current.terms));setRecipient(current.recipientEmail);setRole(current.creatorId===current.providerId?'provider':'client');setEditId(current.id);setStep(0);open('create');};
 const validationRecipient=directInvite?(directInvite.email||'directory-invite@example.com'):recipient;
 const visibleErrors=Object.fromEntries(Object.entries(contractErrors(terms,validationRecipient)).filter(([key])=>validatedSteps.includes(fieldStep(key))));
 const moveStep=(target:number)=>{setError('');if(target<=step){setStep(target);return;}for(let index=0;index<target;index++){const problems=stepErrors(terms,validationRecipient,index);setValidatedSteps(v=>Array.from(new Set([...v,index])));if(Object.keys(problems).length){setStep(index);setTimeout(()=>document.querySelector<HTMLElement>('.workspace-flow [aria-invalid="true"]')?.focus(),0);return;}}setStep(target);};
 const saveContract=()=>run(async()=>{const problems=contractErrors(terms,validationRecipient);setValidatedSteps([0,1,2]);if(Object.keys(problems).length){setStep(fieldStep(Object.keys(problems)[0]));setTimeout(()=>document.querySelector<HTMLElement>('.workspace-flow [aria-invalid="true"]')?.focus(),0);return;}let c:Contract;if(editId){c=store.contracts.find(x=>x.id===editId)!;await act({type:'edit',terms,version:c.version},c);c=demo?transition(c,actor,{type:'edit',terms,version:c.version}):c;}else if(directInvite){
   const {person,email:inviteEmail,businessId,businessName,opportunity}=directInvite;
   const opportunityId=opportunity&&opportunity.business_id===businessId&&opportunity.title===terms.title&&opportunity.scope===terms.scope&&opportunity.budget===terms.budget?opportunity.id:undefined;
   if(!opportunityId&&projectCapacity(businessId,store.opportunities,store.contracts).blocked)throw new Error(projectLimitMessage);
   if(demo){
    c=createContract(crypto.randomUUID(),actor,'client',inviteEmail||`${person?.id}@example.com`,terms);
    c.businessId=businessId;
    c.directInvite={opportunityId,freelancerName:person?.name||'Invited freelancer',message:inviteMessage(person?.name||'',businessName,terms.title)};
   }else{
    c=(await api('contracts',{role:'client',email:inviteEmail,terms,direct:{freelancerId:person?.id,businessId,opportunityId}})).contract;
   }
   updateContract(c);setDirectInvite(null);close();view(c);
   await act({type:'send',version:c.version},c);
   return;
  }else if(demo){c=createContract(crypto.randomUUID(),actor,role,recipient,terms);if(role==='provider')c.clientId=actor===DEMO_PROVIDER?DEMO_CLIENT:DEMO_PROVIDER;else c.providerId=actor===DEMO_PROVIDER?DEMO_CLIENT:DEMO_PROVIDER;updateContract(c);}else{c=(await api('contracts',{role,email:recipient,terms})).contract;updateContract(c);}close();setSelected(c.id);setPage('Contracts');setTab('Overview');notify('Contract saved. Review it, then create your invitation link.');});
 const previewJoin=()=>run(async()=>{const reference=joinToken.trim().toUpperCase();if(reference.startsWith('KT-')){if(!demo)throw new Error('Sign in to view a live project. Reference-only guest access is not configured.');const found=store.contracts.find(c=>c.receipts?.some(r=>r.reference===reference));if(!found)throw new Error('Reference not found. Sample references only work on the original device.');setReceiptProject(found);open('receipt');return;}const token=readInvite(joinToken);if(token.startsWith('sample-')){const c=store.contracts.find(c=>c.id===token.slice(7));if(!c)throw new Error('Sample invitations only work on the device where they were created.');setPreview(invitationPreview(c));}else setPreview((await api('preview',{token})).preview);localStorage.setItem('kontract-pending-invite',token);setJoinToken(token);open('preview');});
 const resumeInvitation=async(token:string,agreement:InvitationPreview)=>{
   if(token.startsWith('sample-')){
    const existing=store.contracts.find(c=>c.id===token.slice(7));
    if(!existing)throw new Error('Sample contract unavailable.');
    invitationPreview(existing);
    if(existing.version!==agreement.version)throw new Error('The terms changed. Review the latest invitation.');
    const recipientActor=agreement.recipientRole==='provider'
      ?existing.providerId||sampleFreelancers.find(person=>existing.recipientEmail===person.id+'@example.com')?.id||(existing.creatorId===DEMO_PROVIDER?DEMO_CLIENT:DEMO_PROVIDER)
      :existing.clientId||DEMO_CLIENT;
    setActor(recipientActor);sessionStorage.setItem('kontract-test-actor',recipientActor);
    const contract={...existing,...(agreement.recipientRole==='provider'?{providerId:recipientActor}:{clientId:recipientActor})};
    updateContract(contract);view(contract);
    if(agreement.recipientRole==='provider'){setPreview(null);close();localStorage.removeItem('kontract-pending-invite');history.replaceState(null,'','/workspace');}
    else{setPaymentMilestone(contract.milestones[0].id);open('checkout');}
    return;
   }
   const {contract}=await api('join',{token,version:agreement.version});
   updateContract(contract);view(contract);
   if(agreement.recipientRole==='provider'){setPreview(null);close();localStorage.removeItem('kontract-pending-invite');history.replaceState(null,'','/workspace');}
   else{setPaymentMilestone(contract.milestones[0].id);open('checkout');}
 };
 const checkoutPreview=()=>run(async()=>{
   if(!preview)throw new Error('Open the invitation again.');
   if(demo&&!joinToken.startsWith('sample-')){await googleSignIn(true);return;}
   await resumeInvitation(joinToken,preview);
 });
 const pay=async(method:PaymentMethod)=>{
   if(!current||!paymentMilestone)throw new Error('Choose a milestone first.');
   const milestone=current.milestones.find(m=>m.id===paymentMilestone);
   if(!milestone)throw new Error('Milestone not found.');
   if(milestone.id!==current.milestones[0].id&&!started(current))throw new Error('Fund the first milestone before funding later work.');
   if(demo){
    if(milestone.state!=='unfunded')throw new Error('This milestone is already funded.');
    const source=current.businessId?sampleBusinessFunds(current.businessId,current.id):personalFunds;
    const sourceId='creditId' in source?source.creditId as string|undefined:undefined;
    if((method==='wallet'?source.wallet:source.credit)<milestone.amount)throw new Error('Not enough test funds. Top up or use Pay later.');
    let funded=transition(current,actor,{type:'fund',version:current.version,milestoneId:milestone.id,paymentMethod:method,financeId:sourceId||undefined});
    funded.receipts!.at(-1)!.tracked=true;
    if(current.status==='pending'&&current.creatorId!==actor)funded=transition(funded,actor,{type:'approve',version:current.version});
    if(current.businessId&&milestone.state==='unfunded'){
     const company=current.businessId;
     const funds=sampleBusinessFunds(company,current.id);
     if(method==='wallet'&&funds.wallet<milestone.amount)throw new Error('Insufficient business test wallet balance.');
     if(method==='pay_later'&&funds.credit<milestone.amount)throw new Error('Insufficient approved credit for this business.');
     setStore(s=>({...s,contracts:[funded,...s.contracts.filter(c=>c.id!==funded.id)],
      businessWallets:method==='wallet'?{...s.businessWallets,[company]:funds.wallet-milestone.amount}:s.businessWallets,
      financing:method==='pay_later'?s.financing.map(f=>f.id===funds.creditId?{...f,used_kobo:(f.used_kobo||0)+milestone.amount}:f):s.financing}));
    }else setStore(s=>({...s,contracts:[funded,...s.contracts.filter(c=>c.id!==funded.id)],personalFunds:{...s.personalFunds,[actor]:method==='wallet'?{...personalFunds,wallet:personalFunds.wallet-milestone.amount}:{...personalFunds,credit:personalFunds.credit-milestone.amount}}}));
   }else{
    await act({type:'fund',version:preview?.version||current.version,milestoneId:milestone.id,paymentMethod:method,financeId:financeId||undefined});
    if(current.businessId)await reloadBusinessFunds(current.businessId).catch(()=>undefined);
    else setPersonalLiveFunds(await api('personal-funds').catch(()=>personalFunds));
   }
   const fromInvite=Boolean(preview)&&current.clientId===actor&&current.creatorId!==actor;
   setPreview(null);setPaymentMilestone(null);close();setTab('Milestones');
   localStorage.removeItem('kontract-pending-invite');
   if(businessMode)setBusinessLocation('Contracts',current.id,true);else history.replaceState(null,'','/workspace');
   if(fromInvite)open('profile-next');
   notify('Test payment complete. The milestone is funded.');
 };
 const sendMessage=(e:FormEvent<HTMLFormElement>)=>{e.preventDefault();const form=e.currentTarget;const body=String(new FormData(form).get('message')||'').trim();if(!body||!current)return;run(async()=>{const message=demo?{id:crypto.randomUUID(),contract_id:current.id,sender_id:actor,body,created_at:new Date().toISOString()}:(await api('message',{contractId:current.id,text:body})).message;setStore(s=>({...s,messages:[...s.messages,message]}));form.reset();});};
 const upload=async(file:File,extract=false)=>run(async()=>{if(file.size>10485760)throw new Error('Please choose a file smaller than 10 MB.');if(demo){if(extract)throw new Error('Document extraction needs a signed-in account. You can type or paste the draft in the sample workspace.');if(!current)return;const reader=new FileReader();const url=await new Promise<string>((resolve,reject)=>{reader.onload=()=>resolve(String(reader.result));reader.onerror=reject;reader.readAsDataURL(file);});if(file.size>1500000)throw new Error('Sample files must be under 1.5 MB; live accounts support 10 MB.');setStore(s=>({...s,files:[...s.files,{id:crypto.randomUUID(),contract_id:current.id,name:file.name,demoUrl:url}]}));notify('Sample file saved on this device.');return;}const form=new FormData();form.set('file',file);if(current)form.set('contractId',current.id);const res=await fetch(`/api/${extract?'extract':'upload'}`,{method:'POST',body:form});const d=await res.json();if(!res.ok)throw new Error(d.error);if(extract){setTerms(t=>({...t,scope:d.text}));notify('Draft imported. Review the text before continuing.');}else if(current){await loadWorkspace(current.id);notify('File uploaded privately.');}});
 const login=()=>run(async()=>{if(!configured())throw new Error('Live sign-in needs Supabase configuration. The sample workspace is available now.');const {error}=await browserDb().auth.signInWithOtp({email:loginEmail,options:{shouldCreateUser:true}});if(error)throw error;setOtpSent(true);notify('Check your email for the one-time code.');});
 const verify=()=>run(async()=>{const {error}=await browserDb().auth.verifyOtp({email:loginEmail,token:otp,type:'email'});if(error)throw error;await refresh();if(preview?.recipientRole==='provider'&&joinToken){
   const {contract}=await api('join',{token:joinToken,version:preview.version});
   if(contract.version!==preview.version)throw new Error('The contract changed. Open the invitation again to review the latest terms.');
   updateContract(contract);view(contract);close();localStorage.removeItem('kontract-pending-invite');
   history.replaceState(null,'','/workspace');
  }else if(preview&&joinToken){setModal('preview');}else if(localStorage.getItem('kontract-pending-invite'))setModal('join');else close();notify('Welcome to Kontract.');});
 const googleSignIn=async(forInvite=false)=>{
  if(!configured())throw new Error('Google sign-in is not connected on this deployment.');
  if(forInvite&&preview)sessionStorage.setItem('kontract-google-invite',JSON.stringify([joinToken,preview.version]));
  const {error}=await browserDb().auth.signInWithOAuth({provider:'google',options:{redirectTo:new URL(businessMode?'/auth/callback?business=1':'/auth/callback',location.origin).href}});
  if(error){sessionStorage.removeItem('kontract-google-invite');throw error;}
 };
 const google=()=>run(()=>googleSignIn());
 function sampleBusinessFunds(company:string,contractId?:string):BusinessFunds{
   const credit=store.financing.filter(f=>f.business_id===company&&f.owner_id===actor&&f.status==='approved'&&(!('contractId' in f.data)||f.data.contractId===contractId))
     .sort((a,b)=>(b.amount-(b.used_kobo||0))-(a.amount-(a.used_kobo||0)))[0];
   return {wallet:store.businessWallets?.[company]||0,credit:credit?credit.amount-(credit.used_kobo||0):0,creditId:credit?.id||null};
 }
 const reloadBusinessFunds=useCallback(async(company:string)=>{
   const amounts=await api(`business-funds/${company}`);
   setLoadedFunds({businessId:company,amounts});
 },[api]);
 useEffect(()=>{
   if(!demo&&businessMode&&chosenBusiness?.id)void reloadBusinessFunds(chosenBusiness.id).catch(e=>setError(e.message));
 },[demo,businessMode,chosenBusiness?.id,reloadBusinessFunds]);
 const funds=chosenBusiness?(demo?sampleBusinessFunds(chosenBusiness.id):loadedFunds?.businessId===chosenBusiness.id?loadedFunds.amounts:emptyBusinessFunds):emptyBusinessFunds;
 const personalFunds=demo?store.personalFunds?.[actor]||{wallet:0,credit:0,creditEnabled:false}:personalLiveFunds;
 useEffect(()=>{if(!demo&&!businessMode)void api('personal-funds').then(setPersonalLiveFunds).catch(e=>setError(e.message));},[api,demo,businessMode,actor]);
 const changePersonalFunds=(action:'top_up'|'activate_credit',amount=0)=>run(async()=>{
  if(demo){
   setStore(s=>{const old=s.personalFunds?.[actor]||{wallet:0,credit:0,creditEnabled:false};return {...s,personalFunds:{...s.personalFunds,[actor]:action==='top_up'?{...old,wallet:old.wallet+amount}:old.creditEnabled?old:{...old,credit:50_000_000,creditEnabled:true}}};});
  }else setPersonalLiveFunds(await api('personal-funds',{action,amount}));
  notify(action==='top_up'?'Test wallet topped up.':'Test Pay later is ready. No loan was taken out.');
 });
 const checkoutMilestone=current?.milestones.find(m=>m.id===paymentMilestone);
 const submitMilestone=current?.milestones.find(m=>m.id===pending?.milestoneId);
 const eligibleDelivery=current?.status==='active'&&current.providerId===actor?current.milestones.find(m=>['funded','revision'].includes(m.state)):undefined;
 const downloadFile=(file:Store['files'][number])=>run(async()=>{
  const url=file.demoUrl||(await api('file/'+file.id)).url;
  const a=document.createElement('a');a.href=url;a.download=file.name;if(!file.demoUrl){a.target='_blank';a.rel='noopener noreferrer';}a.click();
 });
 const deliver=(note:string,files:File[])=>run(async()=>{
  if(!current||!submitMilestone)throw new Error('Choose a milestone.');
  const ids:string[]=[];
  for(const file of files){
   let id=storedUploadIds.current.get(file);
   if(!id){
    if(demo){
     id=crypto.randomUUID();const fileId=id;
     const demoUrl=await new Promise<string>((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result));reader.onerror=reject;reader.readAsDataURL(file);});
     setStore(s=>({...s,files:[...s.files,{id:fileId,name:file.name,contract_id:current.id,demoUrl}]}));
    }else{
     const form=new FormData();form.set('file',file);form.set('contractId',current.id);
     const result=await fetch('/api/upload',{method:'POST',body:form});const data=await result.json();
     if(!result.ok)throw new Error(data.error||'Could not attach the file.');id=String(data.id);
    }
    storedUploadIds.current.set(file,id);
   }
   ids.push(id);
  }
  await act({type:'submit',milestoneId:submitMilestone.id,comment:note,fileIds:ids});
  if(!demo){const data=await api('workspace/'+current.id);setStore(s=>({...s,files:[...s.files.filter(f=>f.contract_id!==current.id),...data.files]}));}
  close();setTab('Submissions');notify('Work submitted for client review.');
 });
 const fundingPanel=(required?:number)=>chosenBusiness&&<BusinessFundingPanel key={chosenBusiness.id} funds={funds} required={required} busy={busy} enabled={!accountsOnly} sample={demo?{id:chosenBusiness.id,name:chosenBusiness.name,history:store.businessDeposits?.[chosenBusiness.id]||[]}:undefined} onAdd={(amount,channel)=>void run(async()=>{
   if(accountsOnly)return;
   if(demo){const entry={reference:crypto.randomUUID(),at:new Date().toISOString(),amount,channel};setStore(s=>recordDemoDeposit(s,chosenBusiness.id,actor,entry));}
   else setLoadedFunds({businessId:chosenBusiness.id,amounts:await api('business-top-up',{businessId:chosenBusiness.id,amount})});
   notify('Test top-up complete. No real money moved.');
 })} onCredit={()=>{financeReturn.current={mode:modal,amount:Math.max(5_000_000,required||15_000_000)};open('finance');}}/>;
 const visibleContracts=store.contracts.filter(inScope);
 const filtered=visibleContracts.filter(c=>(!query||`${c.terms.title} ${c.terms.skill}`.toLowerCase().includes(query.toLowerCase()))&&(filter==='All'||c.status===filter.toLowerCase()));
 const active=visibleContracts.filter(c=>c.status==='active'&&c.milestones[0]?.state!=='unfunded'),pendingContracts=visibleContracts.filter(c=>['pending','changes_requested','draft'].includes(c.status));
 const totalEarned=visibleContracts.filter(c=>c.providerId===actor).reduce((sum,c)=>sum+c.ledger.reduce((s,l)=>s+l.net,0),0),totalValue=active.reduce((s,c)=>s+c.terms.budget,0);
 const credits=visibleContracts.filter(c=>c.providerId===actor).reduce((acc,c)=>{const t=creditTotals(c);return {available:acc.available+(creditEligible(c)?t.available:0),used:acc.used+t.used,repaid:acc.repaid+t.repaid};},{available:0,used:0,repaid:0});
 const firstName=(store.profile.name||email.split('@')[0]||'friend').split(' ')[0];
 const capacity=projectCapacity(chosenBusiness?.id||'',store.opportunities,store.contracts);
 const startJobPost=()=>{
   if(capacity.blocked){setError(projectLimitMessage);return;}
   if(ownedBusinesses.length){open('opportunity');return;}
   setReturnToFinance(false);setReturnToJob(true);open('business');
 };
 const publishJob=(body:JobPost)=>run(async()=>{
   if(projectCapacity(body.businessId,store.opportunities,store.contracts).blocked)throw new Error(projectLimitMessage);
   if(demo)requireBusinessFunds(sampleBusinessFunds(body.businessId),body.budget);
   const opportunity=demo
     ? {id:crypto.randomUUID(),business_id:body.businessId,owner_id:actor,title:body.title,scope:body.scope,skill:body.skill,budget:body.budget,status:'open'}
     : (await api('opportunity',body)).opportunity;
   setStore(s=>({...s,opportunities:[opportunity,...s.opportunities]}));
   setJobDraft(undefined);navigate('Business Projects');
   notify('Project published. Freelancers can now apply.');
 });
 const startDirectoryInvite=(person?:Freelancer,inviteEmail?:string,company=chosenBusiness)=>{
   if(company&&!inviteJob&&projectCapacity(company.id,store.opportunities,store.contracts).blocked){setError(projectLimitMessage);return;}
   if(!company){
    deferredInvite.current={person,email:inviteEmail};setReturnToJob(false);setReturnToFinance(false);open('business');return;
   }
   const now=new Date();
   const date=(value:Date)=>new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Lagos',year:'numeric',month:'2-digit',day:'2-digit'}).format(value);
   setTerms({...initialTerms,start:date(now),end:date(new Date(now.getTime()+14*86400000)),
     skill:inviteJob?.skill||(person&&skills.includes(person.skill)?person.skill:initialTerms.skill),
     ...(inviteJob?{title:inviteJob.title,scope:inviteJob.scope,budget:inviteJob.budget,
       milestones:[{id:crypto.randomUUID(),title:'Project delivery',percent:100}]}:{})});setInviteJob(null);
   setDirectInvite({person,email:inviteEmail,businessId:company.id,businessName:company.name,opportunity:inviteJob||undefined});
   setRecipient('');setValidatedSteps([]);setEditId(null);setRole('client');setStep(0);
   open('create');
 };
 const showTalent=()=>{setInviteJob(null);navigate('Freelancers');};
 const awardJob=(job:Opportunity,application:Application)=>run(async()=>{
   if(demo){
    const now=new Date(),end=new Date(now.getTime()+14*86400000);
    const date=(d:Date)=>new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Lagos',year:'numeric',month:'2-digit',day:'2-digit'}).format(d);
    const c=createContract(crypto.randomUUID(),actor,'client',application.email,{...initialTerms,title:job.title,scope:job.scope,deliverables:job.scope,budget:job.budget,skill:job.skill,start:date(now),end:date(end)});
    c.businessId=job.business_id;c.providerId=application.applicant_id;
    requireBusinessFunds(sampleBusinessFunds(job.business_id),c.milestones[0].amount);
    setStore(s=>({...s,contracts:[c,...s.contracts],opportunities:s.opportunities.map(x=>x.id===job.id?{...x,status:'awarded',contract_id:c.id}:x)}));
    view(c);
   }else{const response=await api('award',{opportunityId:job.id,applicationId:application.id});await refresh();view(response.contract);}
 });
 const openPostedAgreement=(id:string)=>{
   const contract=visibleContracts.find(c=>c.id===id);
   if(contract)view(contract);else setError('This agreement is not available in the selected business.');
 };
 const logout=()=>run(async()=>{
   if(configured()){
    const {error}=await browserDb().auth.signOut({scope:'local'});
    if(error)throw error;
   }
   localStorage.removeItem('kontract-pending-invite');
   sessionStorage.removeItem('kontract-test-actor');sessionStorage.removeItem('kontract-google-invite');
   window.location.assign('/');
 });
 const started=(c:Contract)=>c.milestones[0]?.state!=='unfunded';
 const contractStatus=(c:Contract)=>c.status==='pending'&&c.invite?.revoked?'invite revoked':c.status==='active'&&!started(c)?'awaiting funding':c.status.replaceAll('_',' ');
 const voucherContract=selectedVoucher?store.contracts.find(c=>c.id===selectedVoucher.contractId&&c.providerId===actor):undefined;
 const voucherCredit=voucherContract?.credits.find(cr=>cr.id===selectedVoucher?.creditId);
 const openReceipt=voucherContract&&voucherCredit?voucherReceipt(voucherContract,voucherCredit):null;
 const showVoucher=(contract:Contract,creditId:string)=>{setSelectedVoucher({contractId:contract.id,creditId});open('voucher');};
 const canChat=(c:Contract)=>['active','completed','disputed'].includes(c.status)||Boolean(c.directInvite&&['pending','changes_requested'].includes(c.status)&&c.invite&&!c.invite.revoked&&Date.parse(c.invite.expires)>Date.now());
 function contractCard(c:Contract,i:number){const pct=Math.round(c.milestones.filter(m=>m.state==='released').reduce((s,m)=>s+m.percent,0));return <button className="project-card" key={c.id} onClick={()=>view(c)}><div className="row between"><span className={`project-icon icon-${i%3}`}>{i%3===0?<Sparkles size={21}/>:i%3===1?<Building2 size={21}/>:<Leaf size={21}/>}</span><Badge tone={c.status==='active'?'green':c.status==='completed'?'gray':'yellow'}>{contractStatus(c)}</Badge></div><h3>{c.terms.title}</h3><span className="small muted">{c.terms.skill}</span><p className="muted">{c.providerId===actor?'For':'With'} {demo&&c.id.startsWith('sample-')?['Àjọ Studio','The Yaba Store','Bloom Organics'][Number(c.id.slice(7))]:c.recipientEmail}</p><div className="project-progress"><span style={{width:`${pct||5}%`}}/></div><div className="row between"><span className="small muted">{c.milestones.filter(m=>m.state==='released').length} of {c.milestones.length} milestones</span><strong>{money(c.terms.budget)}</strong></div><div className="project-footer"><span><CalendarDays size={13}/>{new Date(c.terms.end+'T00:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short'})}</span><span className="mini-avatar">{demo?'A':c.recipientEmail[0].toUpperCase()}</span></div></button>;}
 const workspaceItems:Page[]=businessMode?(Object.keys(businessSections) as BusinessSection[]):['Home','Contracts','Projects','Wallet & Credits','Messages','Opportunities','Profile'];
 const personalProfile='/workspace?profile=1';
 const businessJobs=store.opportunities.filter(o=>o.owner_id===actor&&o.business_id===chosenBusiness?.id);
 const pageLabel=(target:Page)=>target==='Home'?'Summary':target==='Business'?'Overview':target==='Wallet & Credits'?'Wallet':target==='Opportunities'?'Explore':target==='Business Projects'?'Projects':target;
 const activeNav=businessMode&&current?'Contracts':page;
 const closeNavigation=()=>{setMobile(false);requestAnimationFrame(()=>navToggleRef.current?.focus());};
 const toggleRail=()=>{setExpanded(!expanded);localStorage.setItem('kontract-rail-expanded',String(!expanded));};
 const renderNavItem=(p:Page)=>{
   const Icon=p==='Opportunities'?Search:icons[p];
   return <button key={p} type="button" className="rail-item" aria-current={activeNav===p?'page':undefined} aria-label={pageLabel(p)} title={pageLabel(p)} onClick={()=>{navigate(p);if(mobile)requestAnimationFrame(()=>document.getElementById('workspace-content')?.focus());}}><span className="rail-item-icon"><Icon size={20} strokeWidth={1.8}/></span><span>{pageLabel(p)}</span></button>;
 };
 if(accountsOnly&&(!ready||demo))return <main className="voucher-lookup"><Logo/><h1>{!ready?'Opening workspace…':'Sign in to Kontract'}</h1>{ready&&(configured()?<form className="stack" onSubmit={e=>{e.preventDefault();if(!otpSent){void login();return;}void run(async()=>{const result=await browserDb().auth.verifyOtp({email:loginEmail,token:otp,type:'email'});if(result.error)throw result.error;location.reload();});}}><label>Email<input required type="email" value={loginEmail} disabled={otpSent} onChange={e=>setLoginEmail(e.target.value)}/></label>{otpSent&&<label>Email code<input required autoComplete="one-time-code" value={otp} onChange={e=>setOtp(e.target.value)}/></label>}<button className="button primary" disabled={busy}>{otpSent?'Verify and continue':'Email me a sign-in code'}</button></form>:<p>Account sign-in is not available yet.</p>)}{error&&<p role="alert">{error}</p>}<a href="/">Back to Kontract</a></main>;
 return <div className={`app-shell kontract-workspace ${businessMode?'business-workspace ':''}${expanded?'rail-expanded ':''}${mobile?'workspace-drawer-open ':''}${!fullscreen?'with-bottom-nav':''}`} onKeyDown={event=>{
   if(!mobile)return;
   if(event.key==='Escape'){event.preventDefault();closeNavigation();}
   if(event.key==='Tab'){
     const nodes=Array.from(document.querySelectorAll<HTMLElement>('.workspace-rail a[href],.workspace-rail button:not(:disabled)')).filter(node=>node.getClientRects().length>0);
     const first=nodes[0],last=nodes.at(-1);
     if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus();}
     if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}
   }
 }}>
 <a href="#workspace-content" className="workspace-skip">Skip to content</a>
 <aside id="workspace-navigation" className="workspace-rail" aria-label="Workspace sidebar" role={mobile?'dialog':undefined} aria-modal={mobile||undefined}>
   <div className="rail-brand-row">
     <a className="rail-brand" href={businessMode?'/workspace/business':'/workspace'} aria-label={businessMode?'Kontract business overview':'Kontract summary'}><span className="rail-brand-mark" aria-hidden="true">k.</span><span className="rail-wordmark"><Logo/></span></a>
     <button type="button" className="rail-control rail-desktop-toggle" onClick={toggleRail} aria-controls="workspace-navigation" aria-expanded={expanded} aria-label={expanded?'Collapse sidebar':'Expand sidebar'} title={expanded?'Collapse sidebar':'Expand sidebar'}>{expanded?<PanelLeftClose size={19}/>:<PanelLeftOpen size={19}/>}</button>
     <button ref={navCloseRef} type="button" className="rail-control rail-mobile-close" onClick={closeNavigation} aria-label="Close navigation"><X size={22}/></button>
   </div>
   <nav className="rail-navigation" aria-label="Main navigation">{workspaceItems.filter(p=>p!=='Profile').map(renderNavItem)}</nav>
   <div className="rail-account">
     {businessMode?<a className="rail-item" href={personalProfile} aria-label="Personal profile" title="Personal profile"><span className="rail-item-icon"><UserRound size={20} strokeWidth={1.8}/></span><span>Personal profile</span></a>:renderNavItem('Profile')}
     <button type="button" className="rail-item" onClick={logout} disabled={busy} aria-label={demo?'Exit sample workspace':'Sign out'} title={demo?'Exit sample workspace':'Sign out'}><span className="rail-item-icon"><LogOut size={19} strokeWidth={1.8}/></span><span>{demo?'Exit sample':'Sign out'}</span></button>
   </div>
 </aside>
 {mobile&&<div className="rail-scrim" aria-hidden="true" onClick={closeNavigation}/>}
 <div className="main-shell" inert={mobile}><header className="workspace-topbar">
   <div className="workspace-topbar-leading">
     <button ref={navToggleRef} type="button" className="rail-control rail-mobile-trigger" aria-label="Open navigation" aria-expanded={mobile} aria-controls="workspace-navigation" onClick={()=>setMobile(true)}><Menu size={22}/></button>
     <a className="workspace-mobile-brand" href={businessMode?'/workspace/business':'/workspace'} aria-label="Kontract workspace"><Logo/></a>
     <div className="workspace-location"><span>{businessMode?'Business workspace':'Workspace'}</span><ChevronRight size={14} aria-hidden="true"/><strong>{current?'Project details':pageLabel(page)}</strong></div>
   </div>
   <div className="workspace-topbar-actions">
     <span className="workspace-environment" title={demo?'Sample workspace · saved on this device':accountsOnly?'Payments disabled':'Test payments'}><i/>{demo?'Sample workspace':accountsOnly?'Payments disabled':'Test payments'}</span>
     <button type="button" className="rail-control" aria-label="View notifications" title="Notifications" onClick={()=>open('notifications')}><Bell size={19}/></button>
     {demo&&<button type="button" className="button secondary workspace-login" onClick={()=>open('login')}>Sign in</button>}
   </div>
 </header>

 <main id="workspace-content" tabIndex={-1}>
 {ready&&businessMode&&!fullscreen&&!current&&chosenBusiness&&<div className="business-context"><BriefcaseBusiness size={17}/>{ownedBusinesses.length>1?<label>Working as <select aria-label="Current business" value={chosenBusiness.id} onChange={event=>{setBusinessId(event.target.value);setJobDraft(undefined);setInviteJob(null);setQuery('');setFilter('All');}}>{ownedBusinesses.map(company=><option key={company.id} value={company.id}>{company.name}</option>)}</select></label>:<span>Working as <strong>{chosenBusiness.name}</strong></span>}</div>}
 {!ready?<div className="loading"><LoaderCircle className="spin"/>Getting your workspace ready…</div>:fullscreen?<section className={'workspace-flow flow-'+modal} tabIndex={-1} aria-label="Contract workflow">
   <button className="text-button flow-back" onClick={leaveFlow}>← {modal==='preview'||modal==='receipt'?'Back to join':modal==='checkout'&&preview?'Back to agreement':['share','finance','submission'].includes(modal||'')?'Back':'Back to workspace'}</button>
   <div className="flow-panel panel">
 {modal==='share'&&current&&<ContractShare key={shareLink} contract={current} link={shareLink} delivery={''} sample={demo}/>}
 {modal==='business'&&<form onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);run(async()=>{if(ownedBusinesses.length>=BUSINESS_LIMIT)throw new Error(businessLimitMessage);const body={name:String(f.get('name')||'').trim(),industry:String(f.get('industry')||'').trim(),website:String(f.get('website')||'').trim()||undefined,teamSize:String(f.get('teamSize')||'')||undefined};if(body.name.length<2||body.industry.length<2)throw new Error('Enter a business name and industry with at least two characters.');if(body.website&&!/^https?:\/\//i.test(body.website))throw new Error('Enter a website beginning with https:// or http://.');const business=demo?{...body,team_size:body.teamSize,id:crypto.randomUUID(),owner_id:actor}:(await api('business',body)).business;setStore(s=>({...s,businesses:[...s.businesses,business]}));setBusinessId(business.id);setJobDraft(undefined);if(deferredInvite.current){const request=deferredInvite.current;deferredInvite.current=null;startDirectoryInvite(request.person,request.email,business);}else if(returnToJob){setReturnToJob(false);open('opportunity');}else if(returnToFinance){setReturnToFinance(false);open('finance');}else if(businessMode)close();else {if(demo)localStorage.setItem('kontract-sample-v1',JSON.stringify({...store,businesses:[...store.businesses,business]}));window.location.assign('/workspace/business');}if(!returnToJob)notify('Business created.');});}}><header className="flow-heading"><h1>Create a business profile</h1><p>{returnToJob?'Add your business name and industry, then continue to your post.':'Add your business name and industry to get started.'}</p></header><AudioGuide text="Enter the name people know your business by. Then choose an industry or type your own. You can tap the microphone inside a field to dictate."/><Field label="Business name"><input name="name" required minLength={2} maxLength={100} placeholder="e.g. Àjọ Studio"/></Field><Field label="Industry" hint="Choose a popular industry or enter your own."><input name="industry" list={industryOptionsId} required minLength={2} maxLength={100} placeholder="Start typing an industry"/></Field><datalist id={industryOptionsId}>{industries.map(industry=><option key={industry} value={industry}/>)}</datalist><div className="form-grid"><Field label="Website (optional)"><input type="url" name="website" maxLength={240} placeholder="https://yourbusiness.com"/></Field><Field label="Team size (optional)"><select name="teamSize"><option value="">Select team size</option>{['Just me','2–10','11–50','51–200','201+'].map(size=><option key={size}>{size}</option>)}</select></Field></div><button className="button primary full" disabled={busy}>{busy?'Saving…':returnToJob?'Save and continue to post':'Create profile'}</button></form>}
 {modal==='opportunity'&&<JobPostFlow businesses={chosenBusiness?[chosenBusiness]:[]} draft={jobDraft} onChange={setJobDraft} funding={fundingPanel} initialBusinessId={chosenBusiness?.id} previous={businessJobs} busy={busy} onPublish={publishJob} onDraft={async scope=>{if(demo)throw new Error('AI drafting requires a configured account.');return (await api('ai',{brief:scope})).draft;}}/>}
 {modal==='create'&&<><header className="flow-heading"><h1>{editId?'Edit contract':'Create a contract'}</h1><p>{builderSteps[step].description}</p></header><nav className="builder-steps" aria-label="Contract creation steps">{builderSteps.map(({name},i)=><button key={name} type="button" onClick={()=>moveStep(i)} className={i===step?'active':''} aria-current={i===step?'step':undefined}><span>{i<step?<Check size={14}/>:i+1}</span>{name}</button>)}</nav>
 {step===0&&<>
   {!editId&&<Field label="Contract template"><select defaultValue="" onChange={event=>{
     const value=event.target.value;
     const preset=writingTemplates.find(template=>template.id===value);
     const previous=visibleContracts.find(contract=>'contract:'+contract.id===value&&contract.creatorId===actor);
     const content=preset||previous?.terms;
     if(content)setTerms(t=>({...t,title:content.title,scope:content.scope,deliverables:content.deliverables,skill:content.skill,...(previous?{milestones:previous.terms.milestones.map(m=>({...m,id:crypto.randomUUID()}))}:{})}));
   }}><option value="">Choose a template or write your own</option><optgroup label="Starter templates">{writingTemplates.map(template=><option key={template.id} value={template.id}>{template.title}</option>)}</optgroup>{visibleContracts.some(c=>c.creatorId===actor)&&<optgroup label="My previous contracts">{visibleContracts.filter(c=>c.creatorId===actor).map(c=><option key={c.id} value={'contract:'+c.id}>{c.terms.title}</option>)}</optgroup>}</select></Field>}
   <Field label="Project name" error={visibleErrors.title}><input maxLength={90} placeholder="e.g. A fresh identity for Àjọ Studio" value={terms.title} onChange={e=>setTerms(t=>({...t,title:e.target.value}))}/></Field>
   <div className={`field scope-field ${visibleErrors.scope?'has-error':''}`}>
     <label htmlFor="scope">Scope of work</label>
     <WritingControl input={<textarea id="scope" rows={5} maxLength={20000} placeholder="Describe the work and what success looks like…" value={terms.scope} onChange={e=>setTerms(t=>({...t,scope:e.target.value}))} aria-invalid={Boolean(visibleErrors.scope)} aria-describedby={visibleErrors.scope?'scope-error':undefined}/>} actions={<>
       <button type="button" disabled={busy} aria-label="AI draft" title="AI draft" onClick={()=>run(async()=>{
         if(demo)throw new Error('AI drafting requires a configured account.');
         const response=await api('ai',{brief:terms.scope});
         setAiSuggestion(response.draft);
       })}><Sparkles size={19}/></button>
       <button type="button" aria-label="Upload draft" title="Upload draft" onClick={()=>extractRef.current?.click()}><Upload size={19}/></button>
       <input hidden ref={extractRef} type="file" accept=".pdf,.docx" onChange={e=>{
         const file=e.target.files?.[0];
         if(file)void upload(file,true);
         e.target.value='';
       }}/>
     </>}/>
     {visibleErrors.scope&&<small id="scope-error" className="field-error">{visibleErrors.scope}</small>}
   </div>
   <Field label="Deliverables" error={visibleErrors.deliverables}><textarea rows={3} placeholder="List the tangible things you’ll hand over." value={terms.deliverables} onChange={e=>setTerms(t=>({...t,deliverables:e.target.value}))}/></Field>{aiSuggestion&&<div className="ai-review"><h3>Review your AI draft</h3><strong>{aiSuggestion.title}</strong><p>{aiSuggestion.scope}</p><p>{aiSuggestion.deliverables}</p><button className="button primary" onClick={()=>{setTerms(t=>({...t,...aiSuggestion}));setAiSuggestion(null);}}>Use this draft</button><button className="text-button" onClick={()=>setAiSuggestion(null)}>Discard</button></div>}</>}
 {step===1&&<><div className="creator-role"><strong>Creating as {role==='provider'?'a freelancer':'a client'}</strong>{!editId&&!directInvite&&<button className="text-button" onClick={()=>setRole(role==='provider'?'client':'provider')}>Switch to {role==='provider'?'client':'freelancer'}</button>}</div><div className="form-grid">{directInvite?<Field label="Invited freelancer"><input readOnly value={directInvite.person?.name||directInvite.email||''}/></Field>:<Field label="The other person’s email" error={visibleErrors.email}><input type="email" disabled={Boolean(editId)} placeholder="hello@business.com" value={recipient} onChange={e=>setRecipient(e.target.value)}/></Field>}<Field label="Skill category" error={visibleErrors.skill}><select value={terms.skill} onChange={e=>setTerms(t=>({...t,skill:e.target.value}))}>{skills.map(s=><option key={s}>{s}</option>)}</select></Field><Field label="Total project budget (₦)" error={visibleErrors.budget}><input type="number" min="1" value={terms.budget/100} onChange={e=>setTerms(t=>({...t,budget:Math.round(Number(e.target.value)*100)}))}/></Field><Field label="Start date" error={visibleErrors.start}><input type="date" value={terms.start} onChange={e=>setTerms(t=>({...t,start:e.target.value}))}/></Field><Field label="End date" error={visibleErrors.end}><input type="date" value={terms.end} onChange={e=>setTerms(t=>({...t,end:e.target.value}))}/></Field><Field label="Revisions per milestone" error={visibleErrors.revisions}><input type="number" min="0" max="20" value={terms.revisions} onChange={e=>setTerms(t=>({...t,revisions:Number(e.target.value)}))}/></Field></div><ProjectSupport terms={terms} onChange={setTerms}/>{Object.entries(visibleErrors).filter(([key])=>key.startsWith('support')).map(([key,value])=><p className="field-error" role="alert" key={key}>{value}</p>)}<div className="info-note"><ShieldCheck size={18}/><p>Anyone with the invitation link can preview the terms. Sign-in is required to accept and pay.</p></div></>}
 {step===2&&<>{visibleErrors.milestones&&<p className="field-error" role="alert">{visibleErrors.milestones}</p>}<div className="row between"><div><h3>Payment milestones</h3><p className="muted small">Each milestone gets its own funding, review and release.</p></div><button className="text-button" onClick={()=>setTerms(t=>({...t,milestones:[{id:crypto.randomUUID(),title:'Project delivery',percent:100}]}))}>Use one fixed payment</button></div>{terms.milestones.map((m,i)=><div className="milestone-editor" key={m.id}><span>{i+1}</span><Field label="Milestone" error={visibleErrors[`milestones.${i}.title`]}><input value={m.title} onChange={e=>setTerms(t=>({...t,milestones:t.milestones.map(x=>x.id===m.id?{...x,title:e.target.value}:x)}))}/></Field><Field label="Share (%)" error={visibleErrors[`milestones.${i}.percent`]}><input type="number" min="1" max="100" value={m.percent} onChange={e=>setTerms(t=>({...t,milestones:t.milestones.map(x=>x.id===m.id?{...x,percent:Number(e.target.value)}:x)}))}/></Field><strong>{money(Math.floor(terms.budget*m.percent/100))}</strong><button className="icon-button" aria-label={`Remove milestone ${i+1}`} onClick={()=>setTerms(t=>({...t,milestones:t.milestones.filter(x=>x.id!==m.id)}))}><X size={16}/></button></div>)}<div className="row between"><button className="text-button" onClick={()=>setTerms(t=>({...t,milestones:[...t.milestones,{id:crypto.randomUUID(),title:'',percent:0}]}))}><Plus size={16}/>Add milestone</button><Badge tone={terms.milestones.reduce((s,m)=>s+m.percent,0)===100?'green':'yellow'}>{terms.milestones.reduce((s,m)=>s+m.percent,0)}% of 100%</Badge></div></>}
 {step===3&&<div className="review-summary draft-agreement-review"><h3>{terms.title||'Your project title'}</h3><div className="terms-grid"><div><small>Project value</small><strong>{money(terms.budget)}</strong></div><div><small>Recipient</small><strong>{directInvite?.person?.name||directInvite?.email||recipient||'Add an email address'}</strong></div><div><small>Timeline</small><strong>{terms.start} → {terms.end}</strong></div></div><AgreementTerms terms={terms}/>{Boolean(terms.support?.categories.length)&&<CostSummary terms={terms}/>} {directInvite&&<div className="directory-invitation"><h4>Invitation message</h4><p>{inviteMessage(directInvite.person?.name||'',directInvite.businessName,terms.title)}</p></div>}<p className="small muted" hidden={Boolean(directInvite)}>Save your agreement, then create a shareable invitation link. Payments and project credits in this release are test services.</p></div>}
 {step===3&&directInvite&&fundingPanel(allocate(terms)[0]?.amount)}
 <div className="modal-footer"><span className="small muted">{draftStatus}</span><div className="row">{step>0&&<button className="button secondary" onClick={()=>setStep(step-1)}>Back</button>}<button className="button primary" disabled={busy} onClick={()=>step<3?moveStep(step+1):saveContract()}>{step===3?(directInvite?'Send contract invitation':'Save agreement'):'Continue'}</button></div></div></>}
 {modal==='join'&&<>
   <header className="flow-heading"><h1>Join a contract</h1><p>Review an agreement from an invitation, or look up project progress with a payment reference.</p></header>
   <div className="join-layout">
     <form onSubmit={e=>{e.preventDefault();void previewJoin();}}>
       <Field label="Invitation link or payment reference" hint="Use the link the sender shared or the KT- reference on your payment receipt."><input required value={joinToken} onChange={e=>{setJoinToken(e.target.value);setError('');}} placeholder="Paste an invitation link or KT- reference" autoComplete="off" spellCheck={false}/></Field>
       <div className="flow-actions">
         <button className="button primary" disabled={busy||!joinToken.trim()}>Review contract <ArrowRight size={16}/></button>
       </div>
     </form>
     <aside className="join-guide"><ShieldCheck size={22}/><h2>What you can review</h2><p>Check the scope, deliverables, price and milestones before accepting or paying.</p><p>A sample payment reference opens project progress on the device where the payment was made.</p></aside>
   </div>
 </>}
 {modal==='receipt'&&receiptProject&&<><h1>{receiptProject.terms.title}</h1><span className="badge yellow">Sample progress · this device only</span><p className="small muted">Payment reference verified in this browser. This is a read-only progress view.</p><CostSummary terms={receiptProject.terms}/>{receiptProject.milestones.map(m=><div className="credit-row" key={m.id}><span className="grow"><strong>{m.title}</strong><p className="small muted">{m.submission||'No submission yet'}</p></span><Badge>{m.state}</Badge></div>)}</>}
 {modal==='preview'&&preview&&<ContractInvitationReview preview={preview} sample={demo&&joinToken.startsWith('sample-')} signedIn={!demo} busy={busy} onContinue={checkoutPreview}/>}
 {modal==='checkout'&&accountsOnly&&<p>Payments are not available yet. No money has been collected.</p>}
 {modal==='checkout'&&flutterwaveTest&&!demo&&current&&checkoutMilestone&&<button className="button primary full" disabled={busy} onClick={()=>run(async()=>{const {link}=await api('flutterwave-start',{contract:current.id,milestone:checkoutMilestone.id,version:current.version});location.assign(link);})}>Test checkout with Flutterwave · {money(checkoutMilestone.amount)}</button>}
 {modal==='checkout'&&!accountsOnly&&current&&checkoutMilestone&&<><Checkout key={checkoutMilestone.id} funds={current.businessId?funds:personalFunds} business={Boolean(current.businessId)} accepts={current.status==='pending'&&current.creatorId!==actor} amount={checkoutMilestone.amount} title={checkoutMilestone.title} busy={busy} onFinance={()=>{if(!current.businessId){void changePersonalFunds('activate_credit');return;}financeReturn.current={mode:'checkout',amount:Math.max(5_000_000,checkoutMilestone.amount)};open('finance');}} onPay={method=>run(()=>pay(method))}/>{current.businessId?fundingPanel(checkoutMilestone.amount):<PersonalWalletFunds funds={personalFunds} busy={busy} compact onTopUp={amount=>void changePersonalFunds('top_up',amount)}/>}</>}
 {modal==='submission'&&submitMilestone&&<DeliverWork key={submitMilestone.id} milestone={submitMilestone} sample={demo} busy={busy} onSubmit={deliver}/>}
 {modal==='finance'&&<FinanceForm businesses={chosenBusiness?[chosenBusiness]:[]} amount={financeReturn.current?.amount||15000000} busy={busy} sample={demo} onCreate={()=>{setReturnToFinance(true);open('business');}} onUpload={async(file,businessId)=>{
  if(file.size>(demo?1000000:4000000)||!['application/pdf','image/png','image/jpeg'].includes(file.type))throw new Error('Use a PDF, PNG or JPG within the size limit.');
  if(demo)return 'sample-document-'+crypto.randomUUID();
  const form=new FormData();form.set('file',file);form.set('businessId',businessId);
  const res=await fetch('/api/finance-document',{method:'POST',body:form});const data=await res.json();if(!res.ok)throw new Error(data.error);return data.path;
 }} onSubmit={body=>run(async()=>{
  if(demo)setStore(s=>({...s,financing:[...s.financing,{id:crypto.randomUUID(),business_id:body.businessId,owner_id:actor,amount:body.amount,status:body.outcome,data:{bank:'Demo business account •• 0000',schedule:[1,2,3].map(n=>({due:new Date(Date.now()+30*n*86400000).toISOString().slice(0,10),amount:n===3?body.amount-2*Math.floor(body.amount/3):Math.floor(body.amount/3)}))}}]}));
  else{await api('finance',body);await refresh();await reloadBusinessFunds(body.businessId);}
  close();notify(body.outcome==='approved'?'Test financing approved.':'Test financing declined.');
 })}/>}
 {error&&<div className="form-error" role="alert"><AlertCircle size={17}/>{error}</div>}{busy&&<span className="working" role="status"><LoaderCircle size={14} className="spin"/>Working on it…</span>}
   </div>
 </section>:selected&&current?<>
 <div className="page-heading"><div><button className="text-button back" onClick={()=>businessMode?navigate('Contracts'):setSelected(null)}>← {businessMode?'Back to contracts':'Back to projects'}</button><div className="row"><h1>{current.terms.title}</h1></div><p>{current.terms.skill} <span className="dot-sep">·</span> Contract v{current.version} <span className="dot-sep">·</span> <Badge tone={current.status==='active'&&started(current)?'green':'yellow'}>{contractStatus(current)}</Badge></p></div><div className="row wrap">{eligibleDelivery&&<button className="button primary" onClick={()=>requestAction('submit',eligibleDelivery.id)}><Upload size={16}/>Submit work</button>}{current.creatorId===actor&&['draft','pending','changes_requested','declined'].includes(current.status)&&<>{!started(current)&&<button className="button secondary" onClick={startEdit}>Edit terms</button>}<button className="button primary" disabled={busy} onClick={()=>run(()=>act({type:'send',version:current.version}))}><Link2 size={16}/>Create invite link</button></>}{current.creatorId===actor&&current.status==='active'&&current.milestones.every(m=>m.state==='unfunded')&&<button className="button secondary" onClick={startEdit}>Amend agreement</button>}</div></div>
 {current.status==='pending'&&current.creatorId!==actor&&<div className="review-banner"><div><ShieldCheck/><strong>Review this agreement</strong><p>{current.providerId===actor&&!started(current)?'Waiting for the client to fund the first milestone. You can review the agreement or request changes in the meantime.':'Review the scope, budget and milestones below before accepting.'}</p></div><div className="row"><button className="button secondary" onClick={()=>requestAction('decline')}>Decline</button><button className="button secondary" onClick={()=>requestAction('changes')}>Request changes</button><button className="button primary" disabled={busy||current.providerId===actor&&!started(current)} onClick={()=>{if(current.clientId===actor){setPaymentMilestone(current.milestones[0].id);open('checkout');return;}void run(async()=>{await act({type:'approve',version:current.version});notify('Agreement accepted. Your first milestone is funded.');});}}>{current.clientId===actor?'Continue to payment':'Accept agreement'}</button></div></div>}
 {demo&&current.businessId&&actor===current.providerId&&<button className="text-button" onClick={()=>{sessionStorage.setItem('kontract-test-actor',current.creatorId);location.assign('/workspace/business?agreement='+encodeURIComponent(current.id));}}>Return to sample business view</button>}
 {actor===current.clientId&&(current.status==='active'||current.status==='pending'&&current.creatorId===actor&&current.invite&&!current.invite.revoked)&&current.milestones.every(m=>m.state==='unfunded')&&<div className="info-note"><p>Fund the first milestone so the freelancer can accept and start work.</p><button className="button primary" onClick={()=>{setPaymentMilestone(current.milestones[0].id);open('checkout');}}>Fund first milestone</button></div>}
 {current.status==='pending'&&current.clientId===actor&&current.creatorId===actor&&started(current)&&<div className="info-note"><ShieldCheck size={18}/><p>First milestone funded. Waiting for the freelancer to accept.</p></div>}
 {businessMode&&current.businessId&&['draft','changes_requested','declined'].includes(current.status)&&fundingPanel(current.milestones[0].amount)}
 {current.status==='disputed'&&<div className="warning-banner">Payments are paused while this dispute is open.<button className="text-button" onClick={()=>requestAction('propose_resolution')}>Propose resolution</button><button className="text-button" onClick={()=>requestAction('resolve')}>Accept other party’s resolution</button></div>}
 <div className="tabs">{(started(current)&&['active','completed','disputed','cancelled'].includes(current.status)?['Overview','Board','Milestones','Submissions','Files','Messages']:canChat(current)?['Overview','Milestones','Messages']:['Overview','Milestones']).map(t=><button className={tab===t?'active':''} onClick={()=>setTab(t)} key={t}>{t}{t==='Messages'&&<span>{store.messages.filter(m=>m.contract_id===current.id).length}</span>}</button>)}</div>
 {tab==='Submissions'&&started(current)&&<><DeliveryHistory contract={current} files={store.files} onDownload={downloadFile}/>{eligibleDelivery&&<button className="button primary delivery-cta" onClick={()=>requestAction('submit',eligibleDelivery.id)}><Upload size={16}/>Submit work</button>}{current.clientId===actor&&current.milestones.some(m=>m.state==='submitted')&&<button className="button primary delivery-cta" onClick={()=>setTab('Milestones')}>Review milestone <ArrowRight size={16}/></button>}</>}
 {tab==='Overview'&&<div className="detail-grid"><div className="stack"><section className="panel"><div className="section-heading"><h2>The agreement</h2><ShieldCheck size={19}/></div><h4>Scope of work</h4><p className="prose"><FormattedText text={current.terms.scope}/></p><h4>What you’ll deliver</h4><p className="prose"><FormattedText text={current.terms.deliverables}/></p><div className="terms-grid"><div><small>Project value</small><strong>{money(current.terms.budget)}</strong></div><div><small>Timeline</small><strong>{current.terms.start} → {current.terms.end}</strong></div><div><small>Revisions included</small><strong>{current.terms.revisions} per milestone</strong></div><div><small>Your role</small><strong>{current.providerId===actor?'Service provider':'Client'}</strong></div></div><div className="row wrap">{current.invite&&current.creatorId===actor&&!current.invite.revoked&&current.status==='pending'&&<button className="text-button" onClick={()=>run(()=>act({type:'revoke'}))}>{started(current)?'Revoke invite and return hold':'Revoke invitation'}</button>}{current.status==='active'&&<><button className="text-button" onClick={()=>requestAction('dispute')}>Raise a dispute</button><button className="text-button" onClick={()=>requestAction('cancel_request')}>Request cancellation</button></>}{current.cancelRequestedBy&&current.cancelRequestedBy!==actor&&<button className="text-button" onClick={()=>run(()=>act({type:'cancel_accept'}))}>Accept cancellation</button>}{current.status==='completed'&&!current.ratings.some(r=>r.userId===actor)&&<button className="button primary" onClick={()=>open('rating')}><Star size={16}/>Leave a review</button>}</div></section><section className="panel">{current.terms.support?.categories.length? <div className="saved-support"><h3>Support follow-up</h3><p>{current.terms.support.categories.join(' · ')} · {current.terms.support.location||'Location not specified'}</p><p>{current.terms.support.hub} {current.terms.support.notes}</p><button className="text-button" onClick={()=>{const payload={project:current.terms.title,dates:{start:current.terms.start,end:current.terms.end},budget:current.terms.budget,recipient:current.recipientEmail,support:current.terms.support,status:'Requested — awaiting follow-up'};const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='kontract-support-request.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}}>Download request <Download size={14}/></button><p className="small muted">{demo?'Saved on this device. No request has been sent.':'Saved with this contract. Staff dispatch is not configured.'}</p></div>:null}{current.receipts?.length? <div className="receipt-list"><h3>Payment references</h3>{current.receipts.map(r=><div key={r.reference}><code>{r.reference}</code><small>{money(r.amount)} · {r.method==='pay_later'?'Pay later':r.method} · {r.returned?'hold returned':'test payment'}</small></div>)}<p className="small muted">Keep this reference for support. Live project access still requires account verification.</p></div>:null}<h2>Project activity</h2><div className="timeline">{[...current.events].reverse().map(e=><div key={e.id}><span className="timeline-dot"/><p>{e.text}<small>{new Date(e.at).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})} · {e.actor===actor?'You':'Other party'}</small></p></div>)}</div></section>{current.versions.length>0&&<section className="panel"><h2>Version history</h2>{current.versions.map(v=><details key={v.version}><summary>Version {v.version} · {money(v.terms.budget)}</summary><p className="prose">{v.terms.scope}</p></details>)}</section>}</div><div className="stack"><section className="panel project-funding-card"><div className="row between"><h2>Funding & approvals</h2><ShieldCheck size={20}/></div><strong>{started(current)?'First milestone funded':'First milestone not funded'}</strong><p className="muted">{current.approvals.length} of 2 approvals recorded. Payments are simulated.</p>{Boolean(current.terms.support?.categories.length)&&<CostSummary terms={current.terms}/>}</section>{!businessMode&&current.providerId===actor&&<section className="panel"><div className="row between"><h2>Project support</h2><Leaf size={19}/></div><p className="muted">Available project credits</p><strong className="big-number">{money(creditEligible(current)?creditTotals(current).available:0)}</strong><p className="small muted">Available · {current.limitPercent}% shared allowance</p><button className="button secondary full" onClick={()=>{setPage('Wallet & Credits');setSelected(null);}}>Explore project credits </button></section>}</div></div>}
 {started(current)&&tab==='Board'&&<ProjectBoard contract={current} busy={busy} onCommand={cmd=>run(()=>act(cmd))}/>}
 {tab==='Milestones'&&<section className="panel"><div className="section-heading"><div><h2>Milestones</h2><p className="muted">Funding and releases below are test transactions.</p></div><Badge tone="yellow">Test payments</Badge></div>{current.milestones.map((m,i)=><div className="milestone-row" key={m.id}><span className={`milestone-number ${m.state==='released'?'complete':''}`}>{m.state==='released'?<Check size={18}/>:i+1}</span><div className="milestone-content"><div className="row between"><h3>{m.title}</h3><strong>{money(m.amount)}</strong></div><p className="small muted">{m.percent}% of project · {m.revisionCount}/{current.terms.revisions} revisions used</p>{m.submission&&<p className="submission">{m.submission}</p>}<div className="row wrap"><Badge tone={m.state==='unfunded'?'yellow':'green'}>{m.state.replaceAll('_',' ')}</Badge>{current.status==='active'&&<>{current.clientId===actor&&m.state==='unfunded'&&<button className="button small primary" disabled={busy} onClick={()=>{setPaymentMilestone(m.id);setFinanceId(null);open('checkout');}}>Fund milestone</button>}{current.providerId===actor&&['funded','revision'].includes(m.state)&&<button className="button small primary" onClick={()=>requestAction('submit',m.id)}>Submit work </button>}{current.clientId===actor&&m.state==='submitted'&&<><button className="button small secondary" onClick={()=>setTab('Submissions')}>View submission</button><button className="button small secondary" onClick={()=>requestAction('revision',m.id)}>Request revision</button><button className="button small primary" onClick={()=>{setPending({type:'release',milestoneId:m.id});open('release');}}>Approve & release</button></>}</>}{m.state==='released'&&<span className="small muted">Net payout: {money(current.ledger.find(l=>l.milestoneId===m.id)?.net||0)}</span>}</div></div></div>)}</section>}
 {started(current)&&tab==='Files'&&<section className="panel"><div className="section-heading"><div><h2>Files</h2><p className="muted">Private to the people on this contract. Up to 10 MB per file.</p></div><button className="button primary" onClick={()=>fileRef.current?.click()}><Upload size={16}/>Upload file</button></div><input ref={fileRef} hidden type="file" accept=".pdf,.docx,.png,.jpg,.jpeg,.txt" onChange={e=>{if(e.target.files?.[0])upload(e.target.files[0]);e.target.value='';}}/>{store.files.filter(f=>f.contract_id===current.id).length===0?<Empty title="No files yet" text="Upload your references, drafts and final deliverables here."/>:store.files.filter(f=>f.contract_id===current.id).map(f=><div className="file-row" key={f.id}><FileText/><strong>{f.name}</strong><button className="icon-button" aria-label={`Download ${f.name}`} onClick={()=>run(async()=>{const url=demo?f.demoUrl:(await api(`file/${f.id}`)).url;const a=document.createElement('a');a.href=url;a.download=f.name;a.rel='noopener';a.target='_blank';a.click();})}><Download size={18}/></button></div>)}</section>}
 {tab==='Messages'&&<section className="panel chat"><div className="chat-heading"><span className="avatar">{current.recipientEmail[0].toUpperCase()}</span><div><h3>Project conversation</h3><p className="small muted"></p></div><Badge>{demo?'Sample chat':'Connected'}</Badge></div><div className="chat-body">{current.directInvite&&<div className={`message ${actor===current.creatorId?'mine':''}`}><small>Contract invitation</small><p>{current.directInvite.message}</p></div>}{store.messages.filter(m=>m.contract_id===current.id).map(m=><div className={`message ${m.sender_id===actor?'mine':''}`} key={m.id}><small>{m.sender_id===actor?'You':'Other party'}</small><p>{m.body}</p><span>{new Date(m.created_at).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})}</span></div>)}</div><form className="chat-input" onSubmit={sendMessage}><WritingControl input={<input name="message" placeholder="Write a message…" required maxLength={10000} aria-label="Message"/>}/><button className="button primary" disabled={busy}><Send size={17}/><span>Send</span></button></form></section>}
 </>:<>
 {page==='Home'&&<DashboardHome
   name={firstName}
   projects={visibleContracts}
   activeCount={active.length}
   activeValue={totalValue}
   pendingCount={visibleContracts.filter(c=>c.status==='pending').length}
   onCreate={startCreate}
   onJoin={()=>open('join')}
   onProjects={()=>navigate('Projects')}
   onActive={()=>{navigate('Projects');setFilter('Active');}}
   onPending={()=>{navigate('Contracts');setFilter('Pending');}}
   onProject={view}
 />}
 {(page==='Contracts'||page==='Projects')&&<><div className="page-heading"><div><h1>{page==='Contracts'?'Contracts':'Projects'}</h1><p>{businessMode?'Review agreements, track approvals, and manage active work.':'Find your agreements and ongoing work.'}</p></div><button className="button primary" onClick={startCreate}><Plus size={17}/>{businessMode?'Invite a freelancer':'Create a contract'}</button></div><div className="list-toolbar"><div className="tabs compact">{['All','Draft','Pending','Active','Completed'].map(f=><button key={f} className={filter===f?'active':''} onClick={()=>setFilter(f)}>{f}</button>)}</div><label className="search-input"><Search size={16}/><input aria-label={businessMode?"Search contracts":"Search projects"} placeholder={businessMode?"Search contracts…":"Find a project…"} value={query} onChange={e=>setQuery(e.target.value)}/></label></div><div className="projects-grid">{filtered.map(contractCard)}</div>{!filtered.length&&<Empty title="No matching agreements" text="Try another status or search term, or start a new agreement."/>}</>}
 {page==='Wallet & Credits'&&<><div className="page-heading"><div><h1>Wallet & credits</h1><p>View balances, project credits, and payout history.</p></div><Badge tone="yellow">Test services only</Badge></div><div className="wallet-overview"><PersonalWalletFunds funds={personalFunds} busy={busy} onTopUp={amount=>void changePersonalFunds('top_up',amount)} onCredit={()=>void changePersonalFunds('activate_credit')}/><section className="panel wallet-payout"><h2>Freelancer payouts</h2><strong>{money(totalEarned)}</strong><p className="muted">Released after project credit repayments. Separate from your test funding wallet.</p><button type="button" className="button secondary" onClick={()=>open('payout-identity')}>Payout verification</button></section></div><PaymentActivity contracts={visibleContracts} actor={actor}/><div className="section-heading"><div><h2>Project support</h2><p className="muted">{money(credits.available)} available · {money(credits.used)} used · {money(credits.repaid)} repaid</p></div></div><div className="credit-categories project-credit-options">{([{key:'ride',name:'Ride credit',Icon:Car,text:'Transport for site visits and project errands.'},{key:'energy',name:'Energy credit',Icon:Zap,text:'Fuel, gas or electricity for the job.'},{key:'hub',name:'Hub access',Icon:Building2,text:'A shared workspace for project work.'}] as const).map(({key,name,Icon,text})=><section className={`credit-card ${key}`} key={key}><span className="credit-icon"><Icon size={25}/></span><h2>{name}</h2><p>{text}</p>{accountsOnly?<small>Not available for live redemption</small>:<button className="text-button" onClick={()=>{setCreditCategory(key);setSelected(null);open('credit');}}>Plan {name.toLowerCase()}</button>}</section>)}</div><div className="info-note"><ShieldCheck size={18}/><p><strong>Shared credit limit.</strong> Start at 5%, adjustable up to 10% combined. Eligible projects must be accepted, funded, longer than 5 days and worth more than ₦100,000. Repayment does not reset your allowance.</p></div><section className="panel"><div className="section-heading voucher-list-heading"><h2>Credit activity</h2><a href="/vouchers" className="text-button">Check a voucher code <ArrowRight size={16}/></a></div>{visibleContracts.filter(c=>c.providerId===actor).flatMap(c=>c.credits.map(cr=><div className="credit-row" key={cr.id}><span className="stat-icon">{cr.category==='hub'?<Building2 size={18}/>:cr.category==='ride'?<Car size={18}/>:<Zap size={18}/>}</span><div className="grow"><h4>{voucherCategories[cr.category]} · {c.terms.title}</h4><p className="small muted">{cr.issuedAt&&cr.state==='reserved'?'Issued · awaiting desk confirmation':cr.state==='reserved'?'Reserved for this project':cr.state==='used'?'Repaid '+money(cr.repaid):'Reservation cancelled'}</p></div><strong>{money(cr.amount)}</strong><Badge tone={cr.state==='reserved'?'yellow':'gray'}>{cr.issuedAt&&cr.state==='reserved'?voucherReceipt(c,cr)?.status==='expired'?'expired':'issued':cr.state}</Badge>{cr.issuedAt&&<button type="button" className="button small secondary" onClick={()=>showVoucher(c,cr.id)}>View voucher</button>}{cr.state==='reserved'&&c.providerId===actor&&c.status==='active'&&<><button className="button small secondary" onClick={()=>run(()=>act({type:'cancel_credit',creditId:cr.id},c))}>Cancel</button>{!cr.issuedAt&&<button type="button" className="button small primary" disabled={busy||Date.now()>voucherDates(c.terms).endsAt} onClick={()=>run(async()=>{await act({type:'redeem',creditId:cr.id},c);showVoucher(c,cr.id);})}>Redeem voucher</button>}</>}</div>))}{!store.contracts.some(c=>c.credits.length)&&<Empty title="No credit activity" text="Reserve category-specific credits on an eligible project."/>}</section><section className="panel ledger-panel"><h2>Payout history</h2>{visibleContracts.filter(c=>c.providerId===actor).flatMap(c=>c.ledger.map(l=><div className="credit-row" key={l.id}><div className="grow"><h4>{c.terms.title}</h4><p className="small muted">Gross {money(l.gross)} − credit repayment {money(l.deduction)}</p></div><strong>{money(l.net)}</strong><Badge>Test payout</Badge></div>))}{!totalEarned&&<p className="muted">Your released milestone payments will appear here.</p>}</section></>}
 {page==='Messages'&&<><div className="page-heading"><div><h1>Messages</h1><p>Read and reply to your project conversations.</p></div></div><section className="panel">{visibleContracts.filter(canChat).map(c=>{const latest=store.messages.filter(m=>m.contract_id===c.id).at(-1);return <button className="conversation-row" key={c.id} onClick={()=>{view(c);setTab('Messages');}}><span className="avatar">{c.terms.title[0]}</span><span className="grow"><strong>{c.terms.title}</strong><p>{latest?.body||c.directInvite?.message||'Open conversation'}</p></span></button>;})}{!visibleContracts.some(canChat)&&<Empty title="No conversations yet" text="Project conversations appear here after you receive an invitation or approve an agreement."/>}</section></>}
 {!businessMode&&page==='Profile'&&<><div className="page-heading"><div><h1>Profile</h1><p>Manage your details and public freelancer profile.</p></div></div><section className="panel profile-business-entry" aria-labelledby="profile-business-title"><span className="business-profile-icon" aria-hidden="true"><BriefcaseBusiness size={20}/></span><div><h2 id="profile-business-title">Kontract for businesses</h2><p className="muted">Use a separate workspace to hire freelancers, post projects and manage company contracts.</p></div><a className="button secondary" href={!demo&&ownedBusinesses.length?'/workspace/business':'/business'}>{!demo&&ownedBusinesses.length?'Open business workspace':'Explore Business'} <ArrowRight size={16}/></a></section><div className="detail-grid"><form className="panel profile-form" onSubmit={e=>{e.preventDefault();run(async()=>{if(!demo)await api('profile',store.profile);notify('Profile saved.');});}}><div className="row"><span className="avatar big">{firstName[0]}</span><div><h2>{store.profile.name||'Your profile'}</h2><p className="muted">{demo?'Sample account':email}</p></div></div><Field label="Your name"><input required minLength={2} value={store.profile.name} onChange={e=>setStore(s=>({...s,profile:{...s.profile,name:e.target.value}}))}/></Field><Field label="A little about you"><textarea rows={4} maxLength={1000} value={store.profile.bio} onChange={e=>setStore(s=>({...s,profile:{...s.profile,bio:e.target.value}}))}/></Field><div className="form-grid"><Field label="Your craft"><select value={store.profile.skill} onChange={e=>setStore(s=>({...s,profile:{...s.profile,skill:e.target.value}}))}>{skills.map(s=><option key={s}>{s}</option>)}</select></Field><Field label="Location"><input value={store.profile.location} onChange={e=>setStore(s=>({...s,profile:{...s.profile,location:e.target.value}}))}/></Field></div><fieldset className="directory-settings"><legend>Freelancer directory</legend><label><input type="checkbox" checked={store.profile.directory_listed||false} onChange={event=>setStore(s=>({...s,profile:{...s.profile,directory_listed:event.target.checked}}))}/> List my profile for business invitations</label><Field label="Hourly rate (₦)"><input type="number" min="1" max="1000000" required={store.profile.directory_listed} value={store.profile.hourly_rate||''} onChange={event=>setStore(s=>({...s,profile:{...s.profile,hourly_rate:Number(event.target.value)}}))}/></Field><fieldset className="directory-industry-settings"><legend>Industries you work with (up to five)</legend>{industries.map(industry=>{const chosen=store.profile.industries||[];return <label key={industry}><input type="checkbox" checked={chosen.includes(industry)} disabled={!chosen.includes(industry)&&chosen.length>=5} onChange={event=>setStore(s=>({...s,profile:{...s.profile,industries:event.target.checked?[...chosen,industry]:chosen.filter(value=>value!==industry)}}))}/>{industry}</label>;})}</fieldset><Field label="Portfolio link"><input type="url" required={store.profile.directory_listed} value={store.profile.portfolio_url||''} onChange={event=>setStore(s=>({...s,profile:{...s.profile,portfolio_url:event.target.value}}))}/></Field></fieldset><button disabled={busy} className="button primary">Save profile <Check size={16}/></button></form><section className="panel"><h2>Reviews</h2><p className="muted">Reviews from people you’ve worked with.</p>{visibleContracts.flatMap(c=>c.ratings.filter(r=>r.userId!==actor).map(r=><div className="review" key={c.id}><div className="stars">{'★'.repeat(r.score)}{'☆'.repeat(5-r.score)}</div><p>{r.comment}</p><small>{c.terms.title}</small></div>))}{!visibleContracts.some(c=>c.ratings.some(r=>r.userId!==actor))&&<Empty title="Your reputation grows with you" text="Finish a project to exchange your first reviews."/>}</section></div></>}
 {businessMode&&page==='Business'&&<section aria-labelledby="business-overview-title">
   <div className="page-heading business-hero"><div><h1 id="business-overview-title">{chosenBusiness?.name||'Business workspace'}</h1><p>Hire freelancers, review applications, and manage contracts.</p></div><div className="business-hero-actions"><button type="button" className="button primary" onClick={showTalent}><Search size={18}/> Find freelancers</button><button type="button" className="button secondary" onClick={startJobPost}><Plus size={18}/> Post a project</button></div></div>
   <div className="business-shortcuts">
     <button type="button" className="panel business-shortcut" onClick={()=>navigate('Business Projects')}><span className="business-profile-icon"><FolderKanban size={20}/></span><span><strong>Projects</strong><small>{businessJobs.filter(o=>o.status==='open').length} open posts · Manage applications</small></span><ChevronRight size={16}/></button>
     <button type="button" className="panel business-shortcut" onClick={()=>navigate('Contracts')}><span className="business-profile-icon"><FileText size={20}/></span><span><strong>Contracts</strong><small>{pendingContracts.length} agreements awaiting action</small></span><ChevronRight size={16}/></button>
     <button type="button" className="panel business-shortcut" onClick={()=>navigate('Finances')}><span className="business-profile-icon"><Wallet size={20}/></span><span><strong>Finances</strong><small>{chosenBusiness?money(funds.wallet)+' in the test wallet':'Wallet and Pay later'}</small></span><ChevronRight size={16}/></button>
   </div>
   <section className="panel business-profiles" aria-labelledby="business-profiles-title">
     <header><h2 id="business-profiles-title">Business profiles <small>({ownedBusinesses.length}/{BUSINESS_LIMIT})</small></h2><button disabled={ownedBusinesses.length>=BUSINESS_LIMIT} type="button" className="button secondary" onClick={()=>{deferredInvite.current=null;setReturnToFinance(false);setReturnToJob(false);open('business');}}>{ownedBusinesses.length>=BUSINESS_LIMIT?'Business limit reached':ownedBusinesses.length?'Add a business':'Create a business'}</button></header>
     {ownedBusinesses.length?<ul>{ownedBusinesses.map(b=><li key={b.id}><span className="business-profile-icon"><BriefcaseBusiness size={20}/></span><div><strong>{b.name}</strong><span>{[b.industry,b.team_size].filter(Boolean).join(' · ')}</span>{b.website&&/^https?:\/\//i.test(b.website)&&<a href={b.website} target="_blank" rel="noreferrer">Website</a>}</div></li>)}</ul>:<p className="muted">You can browse freelancers now. Add a business profile when you’re ready to invite or post.</p>}
   </section>
 </section>}
 {businessMode&&page==='Freelancers'&&<section aria-label="Freelancers">
   {inviteJob&&<div className="business-invite-context"><FileText size={18}/><span>Inviting for <strong>{inviteJob.title}</strong></span><button type="button" className="text-button" onClick={()=>setInviteJob(null)}>Clear project</button></div>}
   {directoryError&&<p role="alert" className="form-error">{directoryError}</p>}
   <FreelancerDirectory key={chosenBusiness?.id||actor} businessId={chosenBusiness?.id||'setup:'+actor} businessIndustry={chosenBusiness?.industry||''} hiredIds={visibleContracts.filter(c=>c.providerId&&['active','completed','disputed'].includes(c.status)).map(c=>c.providerId!)} onContracts={()=>navigate('Contracts')} onEmailInvite={email=>startDirectoryInvite(undefined,email)} sample={demo} loading={!demo&&directoryLoading} freelancers={(demo?sampleFreelancers:freelancers).filter(person=>person.id!==actor)} onInvite={person=>startDirectoryInvite(person)}/>
 </section>}
 {businessMode&&page==='Business Projects'&&<BusinessProjects capacity={capacity} key={chosenBusiness?.id||'no-business'} jobs={businessJobs} applications={store.applications} busy={busy} onPost={startJobPost} onInvite={job=>{setInviteJob(job);navigate('Freelancers');}} onAward={awardJob} onOpenContract={openPostedAgreement}/>}
 {businessMode&&page==='Finances'&&<section aria-label="Business finances">
   {<BusinessFinances key={chosenBusiness?.id||'setup'} hasBusiness={Boolean(chosenBusiness)} contracts={visibleContracts} actor={actor} wallet={funds.wallet} credit={funds.credit} content={chosenBusiness?<>{fundingPanel()}
     {store.financing.filter(f=>f.owner_id===actor&&f.business_id===chosenBusiness.id).map(f=><section className="panel finance-result" key={f.id}><div className="row between wrap"><h2>Test financing · {money(f.amount)}</h2><Badge tone={f.status==='approved'?'green':'yellow'}>{f.status}</Badge></div><p className="muted">{f.data.bank} · No bank is connected and no money is borrowed.</p>{f.status==='approved'&&<div className="terms-grid">{f.data.schedule.map((s,i)=><div key={s.due}><small>Repayment {i+1} · {s.due}</small><strong>{money(s.amount)}</strong></div>)}</div>}</section>)}
   </>:<Empty title="Set up business funding" text="Create a business profile before adding funds or applying for test credit." action={<button type="button" className="button secondary" onClick={()=>{deferredInvite.current=null;setReturnToFinance(false);setReturnToJob(false);open('business');}}>Create a business</button>}/>}/>}
 </section>}
 {!businessMode&&page==='Opportunities'&&<>
   <div className="page-heading"><div><h1>Opportunities</h1><p>Find open projects and send a proposal.</p></div></div>
   <div className="projects-grid">{store.opportunities.filter(o=>o.status==='open'&&o.owner_id!==actor).map(o=>{
     const applied=store.applications.some(a=>a.opportunity_id===o.id&&a.applicant_id===actor);
     return <section className="opportunity-card panel" key={o.id}><Badge tone="yellow">{o.status}</Badge><h2>{o.title}</h2><span className="small muted">{o.skill}</span><p className="muted"><FormattedText text={o.scope}/></p><strong>{money(o.budget)}</strong><small className="muted">{store.businesses.find(b=>b.id===o.business_id)?.name}</small><button className="button primary" disabled={applied} onClick={()=>{setComment('');setJoinToken(o.id);open('apply');}}>{applied?'Application sent':'Apply for this project'}</button></section>;
   })}</div>
   {!store.opportunities.some(o=>o.status==='open'&&o.owner_id!==actor)&&<Empty title="No open projects yet" text="Check back when businesses publish new opportunities."/>}
 </>}
 </>}

 </main></div>
 {ready&&!fullscreen&&<nav className="workspace-bottom-nav" aria-label="Quick navigation" inert={mobile}>
   {(businessMode?[{target:'Business',label:'Overview',Icon:BriefcaseBusiness},{target:'Freelancers',label:'Freelancers',Icon:Search},{target:'Business Projects',label:'Projects',Icon:FolderKanban},{target:'Contracts',label:'Contracts',Icon:FileText},{target:'Messages',label:'Messages',Icon:icons.Messages},{target:'Finances',label:'Finances',Icon:Wallet}] as const:[{target:'Home',label:'Home',Icon:LayoutDashboard},{target:'Projects',label:'Projects',Icon:FolderKanban},{target:null,label:'Create',Icon:Plus},{target:'Wallet & Credits',label:'Wallet',Icon:Wallet},{target:'Profile',label:'Profile',Icon:UserRound}] as const).map(({target,label,Icon})=>(
     <button key={label} type="button" className={target?'':'bottom-nav-create'} aria-current={target===activeNav?'page':undefined} onClick={()=>target?navigate(target):businessMode?startJobPost():startCreate()}>
       <span><Icon size={21} aria-hidden="true"/></span>{label}
     </button>
   ))}
 </nav>}
 {notice&&<div className="toast" role="status"><CheckCircle2 size={18}/>{notice}</div>}{error&&!modal&&<div className="toast error" role="alert"><AlertCircle size={18}/>{error}<button aria-label="Dismiss error" onClick={()=>setError('')}><X size={16}/></button></div>}
 {modal&&!fullscreen&&<div className="workspace-dialog-overlay" onClick={e=>{if(e.target===e.currentTarget)close();}}><section className="workspace-dialog kontract-dialog" role="dialog" aria-modal="true" aria-labelledby="modal-title" onKeyDown={e=>{if(e.key==='Escape')close();if(e.key==='Tab'){const nodes=Array.from(e.currentTarget.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled), textarea, select, a[href]')).filter(el=>el.offsetParent!==null);const first=nodes[0],last=nodes.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}}}}><button autoFocus className="modal-close icon-button" aria-label="Close dialog" onClick={close}><X size={21}/></button>
 {modal==='login'&&<><Logo/><h2 id="modal-title">Sign in</h2><p className="muted">Sign in or create an account. One space for every side of your work.</p><button className="button secondary full" disabled={busy} onClick={()=>google()}>Continue with Google </button><div className="divider">or use your email</div><Field label="Email address"><input type="email" value={loginEmail} onChange={e=>setLoginEmail(e.target.value)} placeholder="you@example.com"/></Field>{otpSent&&<Field label="One-time code"><input inputMode="numeric" autoComplete="one-time-code" value={otp} onChange={e=>setOtp(e.target.value)} placeholder="Code from your email"/></Field>}<button className="button primary full" disabled={busy} onClick={otpSent?verify:login}>{otpSent?'Verify & sign in':'Send me a sign-in code'}</button>{!configured()&&<div className="setup-note"><p className="small muted">Live sign-in is awaiting configuration.</p><button type="button" className="button secondary full" onClick={()=>{close();history.replaceState(null,'',businessMode&&isBusinessSection(page)?businessSectionUrl(page):'/workspace');}}>Continue to sample workspace</button></div>}</>}
 {modal==='payout-identity'&&<PayoutIdentity sample={demo}/>}
 {modal==='voucher'&&openReceipt&&<VoucherReceipt key={openReceipt.code} receipt={openReceipt} owner sample={demo}/>}
 {modal==='profile-next'&&<><h2 id="modal-title">Set up your profile?</h2><p className="muted">Your payment is complete. Set up your profile now or come back to it later.</p><div className="row"><button className="button primary" onClick={()=>navigate('Profile')}>Set up profile</button><button className="button secondary" onClick={close}>Later</button></div></>}
 {modal==='action'&&<><h2 id="modal-title">{{submit:'Submit work',revision:'Request revision',changes:'Request changes',decline:'Decline agreement',dispute:'Open dispute',cancel_request:'Request cancellation',propose_resolution:'Propose resolution',resolve:'Accept resolution'}[pending?.type||'']||'Add a project update'}</h2><p className="muted">Your note becomes part of the project history, visible to both parties.</p><Field label={pending?.type==='submit'?'What are you submitting? Include any relevant links.':'Your comment'}><textarea rows={5} value={comment} onChange={e=>setComment(e.target.value)} placeholder="Add a comment…"/></Field><button className="button primary full" disabled={busy} onClick={()=>run(async()=>{await act({...pending!,comment});close();notify('Project updated.');})}>{pending?.type==='decline'?'Decline with feedback':'Save & share update'}</button>{pending?.type==='decline'&&<button className="button secondary full" onClick={()=>setPending(p=>({...p!,type:'changes'}))}>Request renegotiation instead</button>}</>}
 {modal==='release'&&current&&(()=>{const m=current.milestones.find(x=>x.id===pending?.milestoneId);if(!m)return null;const deduction=Math.min(m.amount,creditTotals(current).outstanding);return <><Badge tone="yellow">Test payment</Badge><h2 id="modal-title">Release payment</h2><p className="muted">Approve “{m.title}” and release its simulated payment.</p><div className="payment-summary"><div><span>Milestone amount</span><strong>{money(m.amount)}</strong></div><div><span>Used credit repayment</span><strong>− {money(deduction)}</strong></div><div className="total"><span>Net test payout</span><strong>{money(m.amount-deduction)}</strong></div></div><p className="small muted">No real funds are transferred. Hub usage is included only once in credit repayment.</p><button className="button primary full" disabled={busy} onClick={()=>run(async()=>{await act(pending!);close();notify('Milestone approved. Test payment recorded.');})}>Approve & release test payment <Check size={17}/></button></>;})()}
 {modal==='credit'&&<CreditForm contracts={store.contracts.filter(c=>c.providerId===actor)} category={creditCategory} setCategory={setCreditCategory} busy={busy} onSave={(c,amount,pct)=>run(async()=>{let updated=c;if(pct!==c.limitPercent){if(demo){updated=transition(c,actor,{type:'limit',percent:pct});updateContract(updated);}else{const d=await api(`command/${c.id}`,{type:'limit',percent:pct});updated=d.contract;updateContract(updated);}}await act({type:'reserve',category:creditCategory,amount},updated);close();notify('Test credit reserved. Redeem it from credit activity.');})}/>} 
 {modal==='rating'&&<><h2 id="modal-title">Rate this project</h2><p className="muted">Share your experience with the other person.</p><div className="rating-buttons">{[1,2,3,4,5].map(n=><button key={n} aria-label={`${n} stars`} onClick={()=>setScore(n)}><Star fill={n<=score?'#efc953':'none'} color="#b89932" size={35}/></button>)}</div><Field label="Your review"><textarea rows={4} value={comment} onChange={e=>setComment(e.target.value)}/></Field><button className="button primary full" onClick={()=>run(async()=>{await act({type:'rate',score,comment});close();notify('Thanks for sharing your experience.');})}>Publish review</button></>}
 {modal==='notifications'&&<><h2 id="modal-title">Notifications</h2><p className="muted"></p>{pendingContracts.filter(c=>c.creatorId===actor||c.providerId===actor||c.clientId===actor).map(c=><button className="conversation-row" key={c.id} onClick={()=>{view(c);close();}}><FileText size={22}/><span><strong>{c.terms.title}</strong><p>{contractStatus(c)} · View agreement</p></span></button>)}{!pendingContracts.length&&<Empty title="All caught up" text="A good moment to focus on the work."/>}</>}
 {modal==='apply'&&<><h2 id="modal-title">Apply to project</h2><p className="muted">Share your approach, relevant experience and availability.</p><Field label="Your proposal"><textarea rows={6} value={comment} onChange={e=>setComment(e.target.value)}/></Field><button className="button primary full" disabled={busy} onClick={()=>run(async()=>{if(comment.trim().length<20)throw new Error('Write at least 20 characters about your approach.');if(demo)setStore(s=>({...s,applications:[...s.applications,{id:crypto.randomUUID(),opportunity_id:joinToken,applicant_id:actor,email:actor===DEMO_PROVIDER?'freelancer@example.com':'client@example.com',proposal:comment}]}));else{await api('apply',{opportunityId:joinToken,proposal:comment});await refresh();}close();notify('Your application is on its way.');})}>Send application </button></>}
 {error&&<div className="form-error" role="alert"><AlertCircle size={17}/>{error}</div>}{busy&&<span className="working" role="status"><LoaderCircle size={14} className="spin"/>Working on it…</span>}
 </section></div>}
 </div>;
}
function CreditForm({contracts,category,setCategory,busy,onSave}:{contracts:Contract[];category:Category;setCategory:(x:Category)=>void;busy:boolean;onSave:(c:Contract,amount:number,pct:number)=>void}){const eligible=contracts.filter(c=>creditEligible(c)&&Date.now()<=voucherDates(c.terms).endsAt);const [id,setId]=useState(eligible[0]?.id||''),[pct,setPct]=useState(eligible[0]?.limitPercent||5),[amount,setAmount]=useState(0);const c=eligible.find(x=>x.id===id);const totals=c?creditTotals(c):null;const available=c&&totals?Math.max(0,Math.min(Math.floor(c.terms.budget*pct/100)-totals.used-totals.reserved,c.milestones.filter(m=>m.state!=='released').reduce((s,m)=>s+m.amount,0)-totals.outstanding-totals.reserved)):0;const kobo=Math.round(amount*100);const valid=Number.isSafeInteger(kobo)&&kobo>=100&&kobo<=available&&Math.abs(amount*100-kobo)<1e-7;return <><Badge tone="yellow">Test project support</Badge><h2 id="modal-title">{{ride:'Plan ride credit',energy:'Plan energy credit',hub:'Plan hub access'}[category]}</h2><p className="muted">Reserve only what you need. Used credits are repaid from your milestone payouts.</p>{!c?<Empty title="No eligible projects just yet" text="You need an accepted, funded project longer than 5 days and worth more than ₦100,000."/>:<><Field label="Project"><select value={id} onChange={e=>{setId(e.target.value);setPct(eligible.find(x=>x.id===e.target.value)!.limitPercent);}}>{eligible.map(c=><option value={c.id} key={c.id}>{c.terms.title}</option>)}</select></Field><div className="form-grid"><Field label="Support category"><select value={category} onChange={e=>setCategory(e.target.value as Category)}><option value="hub">Hub access</option><optgroup label="Ride &amp; energy credits"><option value="ride">Ride credits</option><option value="energy">Energy credits</option></optgroup></select></Field><Field label="Amount (₦)"><input type="number" min="1" max={available/100} step="0.01" inputMode="decimal" placeholder="Enter amount" value={amount||''} onChange={e=>setAmount(Number(e.target.value))}/></Field></div><div className="row wrap" aria-label="Suggested amounts">{[1000,2500,5000].filter(n=>n*100<=available).map(n=><button key={n} type="button" className="button small secondary" aria-pressed={amount===n} onClick={()=>setAmount(n)}>{money(n*100)}</button>)}</div><Field label={`Shared allowance: ${pct}% of project value`}><input type="range" min="5" max="10" step="1" value={pct} onChange={e=>setPct(Number(e.target.value))}/></Field><div className="payment-summary"><div><span>Total allocation</span><strong>{money(Math.floor(c.terms.budget*pct/100))}</strong></div><div><span>Reserved / used</span><strong>{money(totals!.reserved)} / {money(totals!.used)}</strong></div><div><span>Repaid so far</span><strong>{money(totals!.repaid)}</strong></div><div className="total"><span>Available at {pct}%</span><strong>{money(available)}</strong></div></div>{amount>0&&!valid&&<p role="status">Enter an amount within the available balance, to the nearest kobo.</p>}<button className="button primary full" disabled={busy||!valid} onClick={()=>onSave(c,kobo,pct)}>Reserve test {category} credit </button></>}</>;}
