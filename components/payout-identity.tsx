'use client';

import { useEffect, useState } from 'react';

export function PayoutIdentity({ sample }: { sample: boolean }) {
  const [status,setStatus]=useState('loading');
  const [enabled,setEnabled]=useState(false);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  useEffect(()=>{
    if(sample)return;
    const controller=new AbortController();
    fetch('/api/payout-identity',{signal:controller.signal,cache:'no-store'}).then(async response=>{
      const result=await response.json();
      if(!response.ok)throw new Error(result.error);
      setStatus(result.status);setEnabled(result.enabled);
    }).catch(e=>{if(!controller.signal.aborted){setStatus('unavailable');setError(e.message);}});
    return ()=>controller.abort();
  },[sample]);

  return <>
    <h2 id="modal-title">Payout identity verification</h2>
    {sample?<p className="muted">The sample workspace has test payouts only. Use a live account to submit an identity document.</p>:
      status==='loading'?<p role="status">Checking your status…</p>:
      status==='pending'?<p role="status">Document submitted. Withdrawals require verification first.</p>:
      status==='verified'?<p role="status">Your payout identity is verified.</p>:
      status==='rejected'?<p role="status">Your document could not be verified. Contact Kontract support for help.</p>:
      !enabled?<p className="muted">Identity submissions are currently unavailable.</p>:
      <form onSubmit={async event=>{
        event.preventDefault();
        const form=event.currentTarget;
        setBusy(true);setError('');
        try {
          const response=await fetch('/api/payout-identity',{method:'POST',body:new FormData(form)});
          const result=await response.json();
          if(!response.ok)throw new Error(result.error);
          form.reset();setStatus(result.status);
        } catch(e) {setError((e as Error).message);}
        finally {setBusy(false);}
      }}>
        <p className="muted">Choose one document. Your number and file are collected for payout identity review and kept outside the project workspace.</p>
        <label className="field"><span>Document type</span><select name="kind"><option value="nin">NIN</option><option value="passport">Passport</option><option value="licence">Driver’s licence</option></select></label>
        <label className="field"><span>Document number</span><input name="number" autoComplete="off" required maxLength={32}/></label>
        <label className="field"><span>Proof of identity (PDF, JPEG or PNG, up to 2 MB)</span><input name="document" type="file" accept=".pdf,.jpg,.jpeg,.png" required/></label>
        <button className="button primary full" disabled={busy}>{busy?'Submitting…':'Submit for verification'}</button>
      </form>}
    {error&&<p className="form-error" role="alert">{error}</p>}
  </>;
}
