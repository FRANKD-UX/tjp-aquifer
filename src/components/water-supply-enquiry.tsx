'use client';

import { useState, type FormEvent } from 'react';
import { useEnquiryReady, useLocalEnquiryCopy } from './local-enquiry';

const categories = ['Personal consumption', 'Retail and wholesale', 'Corporate supply', 'Events', 'Hospitality', 'Distribution', 'Custom requirements'];

export function WaterSupplyEnquiry() {
  const ready = useEnquiryReady();
  const [summary, setSummary] = useState<string | null>(null);
  const [stale, setStale] = useState(false);
  const { field, copy, copyStatus, clearCopyStatus } = useLocalEnquiryCopy(summary);

  function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const read = (name: string) => String(form.get(name) ?? '').trim();
    const format = (label: string, name: string) => `${label}: ${read(name) || 'Not specified'}`;
    setSummary([
      'TJP Aquifer — Water supply enquiry',
      format('Enquiry category', 'category'), format('Intended use', 'use'),
      format('Preferred size or packaging', 'configuration'), format('Estimated quantity', 'quantity'),
      format('Supply frequency', 'frequency'), format('Delivery town or region', 'location'),
      format('Requested date', 'date'), format('Additional requirements', 'notes'),
    ].join('\n'));
    setStale(false);
    clearCopyStatus();
  }

  return <div className="supply-studio">
    <form onSubmit={prepare} onChange={() => { if (summary !== null) setStale(true); }}>
      <fieldset disabled={!ready}>
        <legend>Supply details</legend>
        <div className="supply-fields">
          <label>Enquiry category (required)
            <select name="category" required defaultValue=""><option value="" disabled>Choose a category</option>
              {categories.map((value) => <option key={value}>{value}</option>)}
            </select>
          </label>
          <label>Intended use <input name="use" maxLength={150} placeholder="e.g. Guest welcome bottles" /></label>
          <label>Preferred bottle size or packaging <input name="configuration" maxLength={120} placeholder="Leave open if undecided" /></label>
          <label>Estimated quantity <input name="quantity" maxLength={80} placeholder="Include units if known" /></label>
          <label>Supply frequency
            <select name="frequency" defaultValue="">
              <option value="">Not decided</option><option>Once-off</option><option>Recurring</option>
            </select>
          </label>
          <label>Delivery town or region <input name="location" maxLength={100} autoComplete="address-level2" /></label>
          <label>Requested date <input name="date" type="date" /></label>
          <label className="supply-notes">Additional requirements <textarea name="notes" rows={4} maxLength={750} placeholder="e.g. Label idea, timing or estimated recurring needs" /></label>
        </div>
        <button className="button button-primary" type="submit">{summary === null ? 'Prepare supply summary' : 'Rebuild summary from details'}</button>
      </fieldset>
    </form>
    <section className="supply-brief" aria-labelledby="supply-brief-title">
      <h3 id="supply-brief-title">Your enquiry brief</h3>
      <p>{summary === null ? 'Choose a category and fill in what you know. Your editable draft will appear here.' : 'Review and edit the text. Rebuilding replaces your edits with the current form details.'}</p>
      {stale && <p>Form details changed. Rebuild to include those changes, or keep editing this draft.</p>}
      <p className="supply-status" role="status">{copyStatus || (summary !== null ? 'Draft ready. Nothing has been sent.' : '')}</p>
      {summary !== null && <label>Supply enquiry summary
        <textarea ref={field} value={summary} rows={11} maxLength={2600} onChange={(event) => { setSummary(event.currentTarget.value); clearCopyStatus(); }} />
      </label>}
      {summary !== null && <button className="button button-secondary" type="button" disabled={!summary.trim()} onClick={copy}>Copy summary</button>}
      <p className="supply-channel">This draft stays on this page until you copy it. No verified email or WhatsApp channel is available for sending it here.</p>
    </section>
  </div>;
}
