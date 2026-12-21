'use client';

import { useState } from 'react';
import { calculateFinance, financeDisplay, financeFields, financeGroups, financeMetrics, readAssumption, scenarios,
  type FinanceField, type Scenario, type ScenarioInputs } from '@/lib/startup-finance';

type Props = { unit: string; unitExample: string; changeUnit: (value: string) => void;
  inputs: ScenarioInputs; change: (scenario: Scenario, field: FinanceField, value: string) => void };

export function StartupFinance({ unit, unitExample, changeUnit, inputs, change }: Props) {
  const [active, setActive] = useState<Scenario>('Base');
  const projected = scenarios.map((scenario) => financeDisplay(calculateFinance(inputs[scenario])));
  return <section id="startup-finance" className="studio-part" aria-labelledby="startup-finance-title">
    <p className="studio-kicker">03 / THE NUMBERS</p>
    <h3 id="startup-finance-title">Test the numbers.</h3>
    <p className="startup-lead">Enter your own ZAR estimates. Define one unit first—for example, {unitExample}—and use it for price, variable cost and volume in all three scenarios.</p>
    <div className="studio-finance">
      <div className="studio-sale-unit"><label htmlFor="startup-sale-unit">Sale unit (optional)</label>
        <input id="startup-sale-unit" maxLength={70} value={unit} onChange={(event) => changeUnit(event.currentTarget.value)} /></div>
      <fieldset className="studio-model-options studio-scenarios">
        <legend>Scenario to edit</legend>
        {scenarios.map((scenario) => <label key={scenario}>
          <input type="radio" name="startup-scenario" checked={scenario === active} onChange={() => setActive(scenario)} /><span>{scenario}</span>
        </label>)}
      </fieldset>
      <p className="studio-finance-note">No preset prices. Blank fields count as zero only after you enter a figure in that scenario. Use up to R 9 999 999.99 per money field or 999 999 whole units.</p>
      <div className="studio-finance-fields">
        {financeGroups.map(({ name, fields }) => <fieldset key={name}>
          <legend>{name}</legend>
          {fields.map((id) => {
            const value = inputs[active][id] ?? '';
            const invalid = readAssumption(value, id) === null;
            return <div key={id}>
              <label htmlFor={`startup-input-${id}`}>{financeFields[id]} <span>{id === 'volume' ? 'units' : 'ZAR'}</span></label>
              <input id={`startup-input-${id}`} inputMode={id === 'volume' ? 'numeric' : 'decimal'} maxLength={14} value={value}
                aria-invalid={invalid || undefined} aria-describedby={invalid ? `startup-error-${id}` : undefined}
                onChange={(event) => change(active, id, event.currentTarget.value)} />
              {invalid && <p id={`startup-error-${id}`} className="studio-error">{id === 'volume' ? 'Enter 0 to 999 999 as a whole number, without separators.' : 'Enter a non-negative ZAR amount with up to two decimals, without grouping separators.'}</p>}
            </div>;
          })}
        </fieldset>)}
      </div>
      <p className="studio-finance-note">Use fixed packaging overhead for monthly costs only. Put per-unit packaging in variable cost without counting it twice.</p>
      <table className="studio-results">
        <caption>Compare scenarios <span>Educational estimates</span></caption>
        <thead><tr><th scope="col">Result</th>{scenarios.map((scenario) => <th key={scenario} scope="col">{scenario}</th>)}</tr></thead>
        <tbody>{financeMetrics.map((metric, row) => <tr key={metric}><th scope="row">{metric}</th>
          {projected.map((values, index) => <td key={scenarios[index]}>{values[row]}</td>)}
        </tr>)}</tbody>
      </table>
      <details className="studio-formulas">
        <summary>Formulas and exclusions</summary>
        <ul>
          <li><strong>Initial capital:</strong> equipment + installation + premises/setup + initial working capital.</li>
          <li><strong>Revenue:</strong> selling price × monthly units. <strong>Operating costs:</strong> monthly overhead + variable cost per unit × monthly units.</li>
          <li><strong>Contribution:</strong> price minus variable cost per unit, multiplied by units for the monthly figure; margin is monthly contribution ÷ revenue when revenue is positive.</li>
          <li><strong>Monthly surplus or deficit:</strong> revenue minus operating costs.</li>
          <li><strong>Break-even:</strong> overhead ÷ contribution per unit, rounded up. A nonpositive contribution cannot cover positive overhead; zero contribution with zero overhead never generates a surplus.</li>
          <li><strong>Capital recovery:</strong> initial capital ÷ positive monthly surplus, assuming that surplus stays constant. No recovery estimate without capital and a surplus.</li>
        </ul>
        <p>Educational estimates exclude taxes, financing, depreciation and any costs not explicitly entered. These are assumptions, not guaranteed returns.</p>
      </details>
    </div>
  </section>;
}
