import { businessModels, readinessItems, type BusinessModel, type ReadinessId } from '@/content/startup';
import { facilityLayout, facilityZones } from '@/content/startup-facility';
import { calculateFinance, decimal, financeDisplay, financeFields, financeIds, financeMetrics, readAssumption, scenarios, zar, type ScenarioInputs } from './startup-finance';

export function makeStartupBrief(model: BusinessModel, unit: string, inputs: ScenarioInputs, checked: ReadinessId[]) {
  const plan = businessModels[model];
  const outstanding = readinessItems.filter(({ id }) => !checked.includes(id));
  const finances = scenarios.map((scenario) => {
    const values = inputs[scenario];
    const result = calculateFinance(values);
    if (result.status === 'empty') return `${scenario}: No assumptions entered.`;
    const assumptions = financeIds.map((id) => {
      const value = readAssumption(values[id], id);
      const display = value === null ? `Invalid entry (${values[id]})` : id === 'volume' ? decimal(value) : zar(value);
      return `- ${financeFields[id]}: ${display}${!values[id]?.trim() ? ' (blank input)' : ''}`;
    });
    const displays = financeDisplay(result);
    const calculation = result.status === 'invalid' ? ['No calculations until invalid inputs are corrected.']
      : financeMetrics.map((metric, index) => `- ${metric}: ${displays[index]}`);
    return [`${scenario} scenario`, 'Assumptions:', ...assumptions, 'Calculations:', ...calculation].join('\n');
  });
  return [
    'Water Business Startup Brief',
    'Educational planning draft. This is not a TJP Aquifer package, an approval or a forecast.',
    '', `BUSINESS MODEL: ${plan.name}`, plan.lead, `Customers: ${plan.customers}`, `Operations: ${plan.operations}`,
    '', 'FACILITY REQUIREMENTS — CONCEPT ONLY', ...facilityLayout(model).map(({ id }) => `- ${facilityZones[id].name}: ${facilityZones[id].description}`),
    '', 'EQUIPMENT CONSIDERATIONS', plan.equipment,
    '', 'FINANCIAL ASSUMPTIONS AND CALCULATIONS — ZAR', unit.trim() ? `Sale unit: ${unit.trim()}` : `Sale unit: Not specified. Example: ${plan.unit}.`,
    'Blank inputs count as zero in a configured scenario. No taxes, financing, depreciation or unentered costs are included. Simple recovery assumes positive, constant monthly surplus.',
    '', finances.join('\n\n'), '', 'OUTSTANDING READINESS ITEMS',
    ...(outstanding.length ? outstanding.map(({ title, action }) => `- ${title}: ${action}`) : ['No items currently marked outstanding. This is not approval or certification.']),
    '', 'QUESTIONS FOR A CONSULTANT OR SUPPLIER', ...plan.questions.map((question) => `- ${question}`),
  ].join('\n');
}
