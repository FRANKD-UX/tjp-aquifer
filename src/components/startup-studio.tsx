'use client';

import { useState } from 'react';
import { businessModels, modelFactIds, modelFacts, modelIds, type BusinessModel, type ReadinessId } from '@/content/startup';
import { StartupFacility } from './startup-facility';
import { StartupFinance } from './startup-finance';
import type { ScenarioInputs } from '@/lib/startup-finance';
import { StartupReadiness } from './startup-readiness';

const blank: ScenarioInputs = { Low: {}, Base: {}, High: {} };

export function StartupStudio() {
  const [model, setModel] = useState<BusinessModel>('refill');
  const [finances, setFinances] = useState<Partial<Record<BusinessModel, ScenarioInputs>>>({});
  const [readiness, setReadiness] = useState<Partial<Record<BusinessModel, ReadinessId[]>>>({});
  const selected = businessModels[model];
  const inputs = finances[model] ?? blank;
  const checked = readiness[model] ?? [];

  return <div className="startup-studio">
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
    <StartupFinance unit={selected.unit} inputs={inputs} change={(scenario, field, value) =>
      setFinances((current) => {
        const prior = current[model] ?? blank;
        return { ...current, [model]: { ...prior, [scenario]: { ...prior[scenario], [field]: value } } };
      })} />
    <StartupReadiness checked={checked} toggle={(id) => setReadiness((current) => {
      const prior = current[model] ?? [];
      return { ...current, [model]: prior.includes(id) ? prior.filter((item) => item !== id) : [...prior, id] };
    })} />
  </div>;
}
