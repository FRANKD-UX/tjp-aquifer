'use client';

import { useState, type FormEvent } from 'react';
import { useEnquiryReady, useLocalEnquiryCopy } from './local-enquiry';

const interests = ['Water treatment equipment', 'Installation', 'Maintenance', 'Commercial water treatment', 'Starting a water business'];
const sources = ['Municipal supply', 'Borehole or well', 'Surface water', 'Other or not yet known'];

export function PurificationEnquiry() {
  const [summary, setSummary] = useState('');
  const ready = useEnquiryReady();
  const { field, copy, copyStatus, clearCopyStatus } = useLocalEnquiryCopy(summary);

  function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const read = (name: string) => String(form.get(name) ?? '').trim();
    const interest = read('interest');
    const location = read('location');
    const source = read('source');
    const notes = read('notes');
    const details = [`Interest: ${interest}`, location && `Location: ${location}`, source && `Water source: ${source}`].filter(Boolean);
    setSummary(['Water treatment enquiry', ...details, '', 'What I need:', notes].join('\n'));
    clearCopyStatus();
  }

  return <div className="ro-enquiry">
    <form onSubmit={prepare} onChange={() => { if (summary) { setSummary(''); clearCopyStatus(); } }}>
      <fieldset disabled={!ready}>
        <div className="ro-enquiry-fields">
          <label>What are you interested in?
            <select name="interest" required defaultValue=""><option value="" disabled>Select an enquiry topic</option>
              {interests.map((interest) => <option key={interest}>{interest}</option>)}
            </select>
          </label>
          <label>Town or region (optional)<input name="location" maxLength={100} autoComplete="address-level2" /></label>
          <label>Water source (optional)
            <select name="source" defaultValue=""><option value="">Select a source</option>
              {sources.map((source) => <option key={source}>{source}</option>)}
            </select>
          </label>
        </div>
        <label>What do you need the water system to do?
          <textarea name="notes" rows={4} required maxLength={800} placeholder="For example: treat municipal water for a refill business."
            onChange={(event) => event.currentTarget.setCustomValidity(event.currentTarget.value && !event.currentTarget.value.trim() ? 'Enter a short description of what you need.' : '')} />
        </label>
        <button className="button button-primary" type="submit">Prepare enquiry summary</button>
      </fieldset>
    </form>
    {summary && <div className="ro-enquiry-summary">
      <label>Enquiry summary<textarea ref={field} rows={7} readOnly value={summary} /></label>
      <button className="button button-secondary" type="button" onClick={copy}>Copy summary</button>
    </div>}
    <p className="ro-enquiry-status" role="status">{copyStatus || (summary ? 'Summary ready to copy. Nothing has been sent.' : '')}</p>
  </div>;
}
