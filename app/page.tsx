import Image from 'next/image';
import {redirect} from 'next/navigation';
import {ArrowDown,ArrowRight,ArrowUpRight,Building2,Check,CircleDollarSign,FileCheck2,FolderKanban,Zap} from 'lucide-react';
import {Brand} from '@/components/brand';
import './corporate-landing.css';

const create='/workspace?create=1';
const join='/workspace?review=1';
const business='/workspace/business';
const steps=[
  {number:'01',title:'Set the terms',detail:'Write the scope, agree on a timeline, and break the budget into milestones.',link:create,label:'Create a contract'},
  {number:'02',title:'Share and fund the work',detail:'Send one link. The client reviews the agreement and funds the first milestone before work starts.',link:join,label:'Review a contract'},
  {number:'03',title:'Deliver and review',detail:'Submit the work in the project workspace. The client can review it, request a revision, or release the milestone payment.'},
];

export default async function Page({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
  const params=await searchParams;
  if(typeof params.join==='string')redirect(`/workspace?join=${encodeURIComponent(params.join)}`);
  if(params.authError)redirect('/workspace?authError=Sign-in%20could%20not%20be%20completed');
  return <div className="corporate-landing">
    <a className="corporate-skip" href="#kontract-main">Skip to content</a>
    <header className="corporate-header corporate-frame">
      <a className="corporate-brand" href="/" aria-label="Kontract home"><Brand/></a>
      <nav className="corporate-nav" aria-label="Main navigation">
        <a href="#how">How it works</a><a href="#support">Project support</a><a href={business}>For businesses</a>
      </nav>
      <div className="corporate-account"><a href="/workspace?login=1">Sign in</a><a className="corporate-button corporate-button-dark" href={create}>Create a contract <ArrowUpRight size={15}/></a></div>
    </header>

    <main id="kontract-main">
      <section className="corporate-hero corporate-frame" aria-labelledby="corporate-title">
        <Image className="corporate-hero-image" src="/landing-coworking.webp" alt="" fill sizes="(max-width: 700px) 100vw, 96vw" preload/>
        <div className="corporate-hero-shade"/>
        <div className="corporate-hero-content">
          <span className="corporate-kicker corporate-hero-kicker"><i/> For freelancers and their clients</span>
          <h1 id="corporate-title">Your craft.<br/>A clear agreement.</h1>
          <p>Set the terms, agree on milestones, and manage the work together. One link gets your client started.</p>
          <div className="corporate-actions"><a className="corporate-button corporate-button-lime" href={create}>Create a contract <ArrowUpRight size={18}/></a><a className="corporate-light-link" href={join}>Join a contract <ArrowRight size={17}/></a></div>
        </div>
        <a className="corporate-scroll" href="#about" aria-label="Learn about Kontract"><ArrowDown size={19}/></a>
      </section>

      <ul className="corporate-capabilities corporate-container" aria-label="What Kontract brings together">
        <li><FileCheck2 size={21}/> Contract agreements</li><li><CircleDollarSign size={21}/> Milestone payments</li><li><FolderKanban size={21}/> Project workspace</li>
      </ul>

      <section className="corporate-about corporate-container" id="about">
        <div className="corporate-section-copy">
          <span className="corporate-kicker"><i/> The workspace</span>
          <h2>Agree on the work.<br/><em>Then get to work.</em></h2>
          <p>Bring a client you already work with, or start with someone new. Keep the agreement, project messages, and final files together so both sides know what happens next.</p>
          <a className="corporate-text-link" href="#how">See how Kontract works <ArrowRight size={17}/></a>
        </div>
        <div className="corporate-photo-wrap">
          <div className="corporate-feature-photo"><Image src="/landing-collaboration.webp" alt="A freelancer and client reviewing design proofs together in a Lagos studio" fill sizes="(max-width: 740px) 90vw, (max-width: 1300px) 45vw, 560px"/></div>
          <div className="corporate-photo-note"><span className="corporate-note-icon"><Check size={18}/></span><div><strong>One project workspace</strong><small>Terms, messages, and submissions</small></div></div>
        </div>
      </section>

      <section className="corporate-process corporate-container" id="how" aria-labelledby="corporate-process-title">
        <div className="corporate-section-copy"><span className="corporate-kicker"><i/> How it works</span><h2 id="corporate-process-title">From brief to handover.</h2></div>
        <ol>{steps.map(step=><li key={step.number}><span aria-hidden="true" className="corporate-step-number">{step.number}</span><div><h3>{step.title}</h3><p>{step.detail}</p></div>{step.link&&<a className="corporate-step-link" href={step.link} aria-label={step.label}><ArrowUpRight size={22}/></a>}</li>)}</ol>
      </section>

      <section className="corporate-support corporate-container" id="support" aria-labelledby="corporate-support-title">
        <div className="corporate-section-copy"><span className="corporate-kicker"><i/> Project support</span><h2 id="corporate-support-title">A place to work.<br/>A way to get there.</h2><p>Plan workspace, transport, and energy needs alongside your project terms.</p></div>
        <div className="corporate-support-cards">
          <article><Building2 size={23}/><div><h3>Hub access</h3><p>Include a workspace request in your project.</p></div></article>
          <article><Zap size={23}/><div><h3>Ride and energy credits</h3><p>Plan trips to work sites or cover fuel and power needs.</p></div></article>
        </div>
      </section>

      <section className="corporate-final corporate-frame" aria-labelledby="corporate-final-title">
        <div><span className="corporate-kicker"><i/> Start your next project</span><h2 id="corporate-final-title">Make it official.</h2><p>Write an agreement or open the one your client or freelancer shared.</p></div>
        <div className="corporate-actions"><a className="corporate-button corporate-button-lime" href={create}>Create a contract <ArrowUpRight size={17}/></a><a className="corporate-light-link" href={join}>Join a contract <ArrowRight size={17}/></a></div>
      </section>
    </main>

    <footer className="corporate-footer corporate-frame">
      <a href="/" aria-label="Kontract home"><Brand/></a>
      <nav aria-label="Footer navigation"><a href={business}>For businesses</a><a href="/vouchers">Check a voucher</a><a href="/workspace?login=1">Sign in</a></nav>
      <p>Staging · Payments and credit are simulated.</p>
    </footer>
  </div>;
}
