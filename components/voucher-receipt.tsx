'use client';
import {useState} from 'react';
import {Copy,Download,ExternalLink,Ticket} from 'lucide-react';
import {money} from '@/lib/domain';
import {rideExamples,voucherCategories,voucherGuidance,type VoucherReceipt as Receipt} from '@/lib/vouchers';

const date=(value:string)=>new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(value.slice(0,10)+'T12:00:00Z'));
const labels:Record<Receipt['status'],string>={valid:'Ready to use',upcoming:'Not yet valid',expired:'Expired',used:'Used',cancelled:'Cancelled',unavailable:'Unavailable'};

async function download(receipt:Receipt){
 const canvas=document.createElement('canvas');canvas.width=900;canvas.height=610;
 const ctx=canvas.getContext('2d');if(!ctx)throw new Error('Receipt download is unavailable in this browser.');
 const write=(content:string,x:number,y:number,font:string,colour='#1c3729')=>{ctx.font=font;ctx.fillStyle=colour;ctx.fillText(content,x,y,790);};
 ctx.fillStyle='#f6faf5';ctx.fillRect(0,0,900,610);ctx.fillStyle='#17633b';ctx.fillRect(0,0,900,108);
 write('kontract  /  by Chaise',44,65,'bold 32px system-ui','#fff');
 write(voucherCategories[receipt.category]+' voucher',44,160,'bold 36px system-ui');
 write(money(receipt.amount)+'  ·  '+labels[receipt.status],44,216,'bold 29px system-ui');
 ctx.fillStyle='#e0eee0';ctx.fillRect(44,246,812,70);
 write(receipt.code,63,290,'bold 28px monospace');
 write('Valid '+date(receipt.start)+' – '+date(receipt.end)+' (WAT)',44,362,'24px system-ui');
 write(receipt.field?'Project field: '+receipt.field:receipt.category==='ride'?'Examples: Bolt, inDrive – not connected':'For a participating fuel or energy station',44,408,'23px system-ui');
 write('Issued '+date(receipt.issuedAt)+(receipt.usedAt?'  ·  Used '+date(receipt.usedAt):''),44,452,'22px system-ui');
 write('Test voucher only. No real value. Ask the desk to verify the code.',44,510,'22px system-ui');
 write(new URL('/vouchers',location.origin).href,44,552,'20px system-ui');
 const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,'image/png'));
 if(!blob)throw new Error('Could not generate the receipt.');
 const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='Kontract-'+receipt.code+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}

export function VoucherReceipt({receipt,owner=false,sample=false}:{receipt:Receipt;owner?:boolean;sample?:boolean}){
 const [message,setMessage]=useState('');
 return <div className="voucher-receipt">
   <div className="voucher-header"><span className="business-profile-icon"><Ticket size={21}/></span><div><h2 id={owner?'modal-title':undefined}>{voucherCategories[receipt.category]} voucher</h2><p className="muted">Test voucher · no real spending value</p></div></div>
   <div className="voucher-amount"><div><small>Voucher value</small><strong>{money(receipt.amount)}</strong></div><span className={`badge ${receipt.status==='valid'?'green':'yellow'}`}>{labels[receipt.status]}</span></div>
   <div className="voucher-code"><small>Voucher code</small><code aria-label={receipt.code}>{receipt.code.split('-').map((part,i)=><span key={i}>{i?'-':''}{part}</span>)}</code></div>
   <dl className="voucher-details"><div><dt>Project window</dt><dd>{date(receipt.start)} – {date(receipt.end)} <small>WAT · ends at 11:59 pm</small></dd></div>{receipt.field&&<div><dt>Project field</dt><dd>{receipt.field}</dd></div>}<div><dt>Issued</dt><dd>{date(receipt.issuedAt)}</dd></div>{receipt.usedAt&&<div><dt>Used</dt><dd>{date(receipt.usedAt)}</dd></div>}</dl>
   <p className="muted">{voucherGuidance[receipt.category]} {sample?'Sample codes can only be verified in this browser.':'The receiving desk should verify the code before providing service.'}</p>
   {receipt.category==='ride'&&<div className="voucher-providers"><small>Ride provider examples · not connected</small><div>{rideExamples.map(name=><span className="badge gray" key={name}>{name}</span>)}</div></div>}
   <div className="voucher-actions"><button type="button" className="button primary" onClick={()=>void download(receipt).catch(e=>setMessage(e.message))}><Download size={16}/>Download receipt</button><button type="button" className="button secondary" onClick={()=>void navigator.clipboard.writeText(receipt.code).then(()=>setMessage('Code copied.')).catch(()=>setMessage('Could not copy automatically. You can select the code above.'))}><Copy size={16}/>Copy code</button>{owner&&<a className="text-button" href={'/vouchers#'+encodeURIComponent(receipt.code)} target="_blank" rel="noreferrer">Open voucher lookup <ExternalLink size={15}/></a>}</div>
   {message&&<p className="small" role="status">{message}</p>}
 </div>;
}
