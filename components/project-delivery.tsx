'use client';
import {useState} from 'react';
import {Download,FileText,Upload,X} from 'lucide-react';
import type {Contract,Milestone} from '@/lib/domain';
import type {Attachment} from '@/lib/demo';
import {FormattedText} from './writing-control';

export function DeliverWork({milestone,busy,sample,onSubmit}:{milestone:Milestone;busy:boolean;sample:boolean;onSubmit:(note:string,files:File[])=>void}){
 const [note,setNote]=useState('');
 const [files,setFiles]=useState<File[]>([]);
 const [error,setError]=useState('');
 return <form className="delivery-form" onSubmit={e=>{e.preventDefault();onSubmit(note.trim(),files);}}>
   <header className="flow-heading"><h1>Submit work</h1><p>Send deliverables for {milestone.title}. Your client can review, request changes, or release the milestone payment.</p></header>
   <label className="field"><span>Delivery note</span><textarea rows={5} maxLength={10000} value={note} onChange={e=>setNote(e.target.value)} placeholder="Tell your client what you completed and include any relevant links."/></label>
   <label className="delivery-picker"><Upload size={22}/><span><strong>Attach deliverables</strong><small>Up to five files · {sample?'1.5 MB sample limit':'4 MB per file'} · PDF, DOCX, PNG, JPG or TXT</small></span>
    <input type="file" multiple accept=".pdf,.docx,.png,.jpg,.jpeg,.txt" disabled={busy} onChange={e=>{
      const next=[...files,...Array.from(e.target.files||[])];e.target.value='';setError('');
      if(next.length>5||next.some(f=>f.size>(sample?1500000:4000000))){setError('Choose up to five files within the size limit.');return;}
      setFiles(next);
    }}/>
   </label>
   {error&&<p className="form-error" role="alert">{error}</p>}
   <ul className="delivery-files">{files.map((file,i)=><li key={i}><FileText size={17}/><span>{file.name}</span><button type="button" className="icon-button" aria-label={`Remove ${file.name}`} disabled={busy} onClick={()=>setFiles(items=>items.filter((_,index)=>index!==i))}><X size={17}/></button></li>)}</ul>
   <button className="button primary" disabled={busy||!files.length&&note.trim().length<3}>{busy?'Submitting…':'Submit for review'}</button>
 </form>;
}

export function DeliveryHistory({contract,files,onDownload}:{contract:Contract;files:Attachment[];onDownload:(file:Attachment)=>void}){
 return <section className="panel delivery-history"><header className="section-heading"><div><h2>Submissions</h2><p className="muted">Milestone handoffs and files, separate from your conversation.</p></div></header>
 {contract.milestones.every(m=>!m.deliveries?.length&&!m.submission)&&<p className="muted">No work has been submitted yet.</p>}
 {contract.milestones.filter(m=>m.deliveries?.length||m.submission).map(m=><article key={m.id}><h3>{m.title}</h3>
   {m.deliveries?.length?m.deliveries.map((delivery,i)=><div className="delivery-entry" key={i}><div className="row between wrap"><strong>Submission {i+1}</strong><time dateTime={delivery.at}>{new Date(delivery.at).toLocaleDateString('en-GB')}</time></div>{delivery.note&&<p className="prose"><FormattedText text={delivery.note}/></p>}
    <ul className="delivery-files">{delivery.fileIds.map(id=>{const file=files.find(f=>f.id===id);return <li key={id}><FileText size={17}/><span>{file?.name||'Attachment unavailable'}</span>{file&&<button type="button" className="icon-button" aria-label={`Download ${file.name}`} onClick={()=>onDownload(file)}><Download size={17}/></button>}</li>;})}</ul>
   </div>):<p className="prose"><FormattedText text={m.submission||''}/></p>}
 </article>)}</section>;
}
