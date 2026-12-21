import { readinessItems, type ReadinessId } from '@/content/startup';

export function StartupReadiness({ checked, toggle }: { checked: ReadinessId[]; toggle: (id: ReadinessId) => void }) {
  return <section id="startup-readiness" className="studio-part" aria-labelledby="startup-readiness-title">
    <p className="studio-kicker">04 / THE CHECKS</p>
    <h3 id="startup-readiness-title">Make the next step clear.</h3>
    <p className="startup-lead">Mark the planning tasks you have addressed for this business model. This checklist is not approval, certification or a substitute for advice from the relevant authority.</p>
    <div className="studio-checklist">
      <p className="studio-check-count" role="status">{checked.length} of {readinessItems.length} planning tasks addressed</p>
      <ul>{readinessItems.map((item) => <li key={item.id}>
        <label><input type="checkbox" checked={checked.includes(item.id)} onChange={() => toggle(item.id)} />{item.title}</label>
        <p>{item.action}</p>
        {'link' in item && <a href={item.link.url}>{item.link.label}</a>}
      </li>)}</ul>
    </div>
  </section>;
}
