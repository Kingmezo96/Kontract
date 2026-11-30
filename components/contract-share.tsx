'use client';

import { useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Copy, FileText, Link2, ShieldCheck } from 'lucide-react';
import { allocate, money, type Contract, type Terms } from '@/lib/domain';
import type { InvitationPreview } from '@/lib/invitation';
import { CostSummary } from './cost-summary';
import { FormattedText } from './writing-control';

const dateFormat = new Intl.DateTimeFormat('en-NG', {day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
function dateLabel(value: string) {
  const date=new Date(value);
  return Number.isFinite(date.getTime())?dateFormat.format(date):value;
}

export function AgreementTerms({terms}:{terms:Terms}) {
  return <div className="agreement-terms">
    <section>
      <h2>Scope of work</h2>
      <p className="prose"><FormattedText text={terms.scope}/></p>
    </section>
    <section>
      <h2>Deliverables</h2>
      <p className="prose"><FormattedText text={terms.deliverables}/></p>
    </section>
    <section>
      <h2>Milestones</h2>
      <ol className="agreement-milestones">
        {allocate(terms).map((milestone,index)=><li key={milestone.id}>
          <span className="agreement-milestone-number">{index+1}</span>
          <strong>{milestone.title}</strong>
          <span className="agreement-milestone-amount"><strong>{money(milestone.amount)}</strong><small>{milestone.percent}% of project</small></span>
        </li>)}
      </ol>
    </section>
  </div>;
}

function AgreementFacts({terms}:{terms:Terms}) {
  return <dl className="agreement-facts">
    <div><dt>Project budget</dt><dd>{money(terms.budget)}</dd></div>
    <div><dt>Timeline</dt><dd>{dateLabel(terms.start)} – {dateLabel(terms.end)}</dd></div>
    <div><dt>Revisions</dt><dd>{terms.revisions} per milestone</dd></div>
  </dl>;
}

export function ContractShare({contract,link,delivery,sample}:{
  contract:Contract;link:string;delivery:string;sample:boolean;
}) {
  const linkInput=useRef<HTMLInputElement>(null);
  const [copyStatus,setCopyStatus]=useState('');
  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setCopyStatus('Invitation link copied.');
    } catch {
      linkInput.current?.focus();
      linkInput.current?.select();
      setCopyStatus('Link selected. Use your device’s Copy command.');
    }
  }
  const status=sample?'Sample invitations open on this browser.':
    delivery==='sent'?'Invitation emailed to the recipient.':
    delivery==='failed'?'Email could not be sent. Share the link directly.':
    delivery==='unconfigured'?'Email delivery is unavailable. Share the link directly.':
    'Share the link directly with your recipient.';
  return <>
    <header className="agreement-heading"><span className="agreement-heading-icon"><CheckCircle2 size={25}/></span><div><h1>Share contract</h1><p>Your agreement is ready for the recipient to review.</p></div></header>
    <div className="agreement-layout">
      <section className="agreement-block share-actions">
        <h2>Invitation link</h2>
        <p className="muted">{status}</p>
        <div className="agreement-link"><Link2 size={18} aria-hidden="true"/><input ref={linkInput} readOnly value={link} aria-label="Invitation link" onFocus={event=>event.currentTarget.select()}/><button type="button" className="button primary" onClick={copy} disabled={!link}><Copy size={16}/> Copy link</button></div>
        <p className="agreement-copy-status small muted" role="status">{copyStatus}</p>
        <dl className="agreement-facts">
          <div><dt>Recipient</dt><dd>{contract.recipientEmail}</dd></div>
          {contract.invite&&<div><dt>Link expires</dt><dd>{dateLabel(contract.invite.expires)}</dd></div>}
        </dl>
        {contract.directInvite&&<div className="agreement-message"><h3>Invitation message</h3><p>{contract.directInvite.message}</p></div>}
      </section>
      <aside className="agreement-block agreement-side">
        <span className="agreement-heading-icon"><FileText size={20}/></span>
        <h2>{contract.terms.title}</h2>
        <AgreementFacts terms={contract.terms}/>
      </aside>
    </div>
  </>;
}

export function ContractInvitationReview({preview,sample,signedIn,busy,onContinue}:{
  preview:InvitationPreview;sample:boolean;signedIn:boolean;busy:boolean;onContinue:()=>void;
}) {
  const forFreelancer=preview.recipientRole==='provider';
  return <>
    <header className="agreement-heading"><span className="agreement-heading-icon"><FileText size={24}/></span><div><h1>{preview.terms.title}</h1><p>Contract invitation · Version {preview.version}</p></div></header>
    <div className="agreement-layout review-layout">
      <AgreementTerms terms={preview.terms}/>
      <aside className="agreement-block agreement-side">
        <h2>Agreement summary</h2>
        <AgreementFacts terms={preview.terms}/>
        {Boolean(preview.terms.support?.categories.length)&&<CostSummary terms={preview.terms}/>}
        <div className="agreement-next"><ShieldCheck size={18}/><p>{forFreelancer?preview.firstMilestoneFunded?'The first milestone is funded. Continue to accept the agreement.':'The first milestone is not funded. You can review now and accept once the client funds it.':sample?'Choose a test payment method to try funding the agreement.':'Sign in to review and fund the agreement.'}</p></div>
        <button type="button" className="button primary" disabled={busy} onClick={onContinue}>{busy?'Opening…':!signedIn&&!sample?'Continue with Google':forFreelancer?(preview.firstMilestoneFunded?'Review and accept':'Open agreement'):'Continue to payment'}<ArrowRight size={16}/></button>
      </aside>
    </div>
  </>;
}
