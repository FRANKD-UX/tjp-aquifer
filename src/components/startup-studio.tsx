'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { businessModels, modelFactIds, modelFacts, modelIds, type BusinessModel, type ReadinessId } from '@/content/startup';
import { StartupFacility } from './startup-facility';
import { StartupFinance } from './startup-finance';
import type { ScenarioInputs } from '@/lib/startup-finance';
import { StartupReadiness } from './startup-readiness';
import { StartupBrief } from './startup-brief';
import { makeStartupBrief } from '@/lib/startup-brief';

const blank: ScenarioInputs = { Low: {}, Base: {}, High: {} };
const unchecked: ReadinessId[] = [];

export function StartupStudio() {
  const [revision, setRevision] = useState(0);
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => { if (revision) top.current?.focus(); }, [revision]);
  return <div ref={top} tabIndex={-1} className="startup-studio">
    <nav className="studio-index" aria-label="Startup Studio steps">
      {([['model', 'Business model'], ['facility', 'Facility'], ['finance', 'Finances'], ['readiness', 'Readiness'], ['brief', 'Startup brief']] as const)
        .map(([id, label]) => <a key={id} href={`#startup-${id}`} className="text-link">{label}</a>)}
    </nav>
    <StudioSession key={revision} reset={() => setRevision((current) => current + 1)} />
  </div>;
}

function StudioSession({ reset }: { reset: () => void }) {
  const [model, setModel] = useState<BusinessModel>('refill');
  const [finances, setFinances] = useState<Partial<Record<BusinessModel, ScenarioInputs>>>({});
  const [readiness, setReadiness] = useState<Partial<Record<BusinessModel, ReadinessId[]>>>({});
  const [saleUnits, setSaleUnits] = useState<Partial<Record<BusinessModel, string>>>({});
  const selected = businessModels[model];
  const inputs = finances[model] ?? blank;
  const checked = readiness[model] ?? unchecked;
  const unit = saleUnits[model] ?? '';
  const source = useMemo(() => makeStartupBrief(model, unit, inputs, checked), [model, unit, inputs, checked]);

  return <div className="studio-session">
    <section aria-labelledby="startup-model-title" className="studio-part" id="startup-model">
      <p className="studio-kicker">01 / THE MODEL</p>
      <h3 id="startup-model-title">Choose an operation.</h3>
      <fieldset className="studio-model-options">
        <legend>Business model</legend>
        {modelIds.map((id) => <label key={id}>
          <input type="radio" name="startup-business-model" checked={model === id} onChange={() => setModel(id)} />
          <span>{businessModels[id].name}</span>
        </label>)}
      </fieldset>
      <div className="studio-model-reading">
        <header><p className="studio-kicker">Illustrative operation</p><h4 aria-live="polite">{selected.name}</h4><p>{selected.lead}</p></header>
        <dl>{modelFactIds.map((fact) => <div key={fact}><dt>{modelFacts[fact]}</dt><dd>{selected[fact]}</dd></div>)}</dl>
      </div>
    </section>
    <StartupFacility model={model} />
    <StartupFinance unit={unit} unitExample={selected.unit} changeUnit={(value) => setSaleUnits((current) => ({ ...current, [model]: value }))}
      inputs={inputs} change={(scenario, field, value) =>
      setFinances((current) => {
        const prior = current[model] ?? blank;
        return { ...current, [model]: { ...prior, [scenario]: { ...prior[scenario], [field]: value } } };
      })} />
    <StartupReadiness checked={checked} toggle={(id) => setReadiness((current) => {
      const prior = current[model] ?? [];
      return { ...current, [model]: prior.includes(id) ? prior.filter((item) => item !== id) : [...prior, id] };
    })} />
    <StartupBrief source={source} reset={reset} />
  </div>;
}
