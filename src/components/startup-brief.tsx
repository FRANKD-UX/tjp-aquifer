'use client';

import { useState } from 'react';
import { useLocalEnquiryCopy } from './local-enquiry';

export function StartupBrief({ source, reset }: { source: string; reset: () => void }) {
  const [draft, setDraft] = useState<string | null>(null);
  const [lastSource, setLastSource] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const { field, copy, copyStatus, clearCopyStatus } = useLocalEnquiryCopy(draft);
  const usable = Boolean(draft?.trim());

  function download() {
    if (!draft?.trim()) return;
    const url = URL.createObjectURL(new Blob([draft], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'water-business-startup-brief.txt';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return <section id="startup-brief" className="studio-part" aria-labelledby="startup-brief-title">
    <p className="studio-kicker">05 / THE BRIEF</p>
    <h3 id="startup-brief-title">Take a plan with you.</h3>
    <p className="startup-lead">Prepare an editable brief for a future conversation with a consultant or supplier. Nothing is sent, and the studio does not save your data after you leave or reload. Download a copy to keep it.</p>
    <div className="studio-brief-box">
      <button type="button" className="button button-primary" onClick={() => {
        setDraft(source); setLastSource(source); clearCopyStatus();
      }}>{draft === null ? 'Generate startup brief' : 'Rebuild brief from studio'}</button>
      <p className="studio-brief-state" role="status">{draft !== null && source !== lastSource ? 'Studio choices changed. Rebuild to include them; rebuilding replaces edits.' : draft === null ? '' : 'Draft ready. Edit it before sharing.'}</p>
      {draft !== null && <>
        <label htmlFor="startup-brief-draft">Editable startup brief</label>
        <textarea id="startup-brief-draft" ref={field} rows={14} value={draft} onChange={(event) => {
          setDraft(event.currentTarget.value); clearCopyStatus();
        }} />
        <div className="studio-brief-actions">
          <button className="button button-secondary" type="button" onClick={copy} disabled={!usable}>Copy brief</button>
          <button className="button button-secondary" type="button" onClick={() => window.print()} disabled={!usable}>Print brief</button>
          <button className="button button-secondary" type="button" onClick={download} disabled={!usable}>Download brief</button>
        </div>
      </>}
      <p className="studio-brief-state" role="status">{copyStatus}</p>
      <p className="studio-brief-note">No verified TJP Aquifer email or WhatsApp handoff is enabled here.</p>
      {confirmReset ? <div className="studio-brief-actions" role="group" aria-label="Confirm studio reset">
        <p>Clear all model selections, scenario inputs, checklist marks and brief edits?</p>
        <button className="button button-secondary" type="button" onClick={reset}>Clear studio data</button>
        <button className="button button-secondary" type="button" onClick={() => setConfirmReset(false)}>Keep working</button>
      </div> : <button className="button button-secondary" type="button" onClick={() => setConfirmReset(true)}>Reset studio</button>}
    </div>
    <pre className="studio-print">{draft}</pre>
  </section>;
}
