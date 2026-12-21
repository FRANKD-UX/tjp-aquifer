export const financeFields = {
  equipment: 'Equipment expenditure', installation: 'Installation expenditure', premises: 'Premises and setup costs',
  capital: 'Initial working capital', rent: 'Monthly rent', utilities: 'Electricity and water', staffing: 'Staffing',
  maintenance: 'Maintenance', packaging: 'Fixed packaging overhead', other: 'Other operating expenses',
  price: 'Selling price per unit', variable: 'Variable cost per unit', volume: 'Expected monthly sales volume',
} as const;

export type FinanceField = keyof typeof financeFields;
export type Assumptions = Partial<Record<FinanceField, string>>;
export const scenarios = ['Low', 'Base', 'High'] as const;
export type Scenario = (typeof scenarios)[number];
export type ScenarioInputs = Record<Scenario, Assumptions>;
export const financeGroups = [
  { name: 'Initial capital', fields: ['equipment', 'installation', 'premises', 'capital'] },
  { name: 'Monthly overhead', fields: ['rent', 'utilities', 'staffing', 'maintenance', 'packaging', 'other'] },
  { name: 'Sales per defined unit', fields: ['price', 'variable', 'volume'] },
] as const satisfies readonly { name: string; fields: readonly FinanceField[] }[];

export const financeIds = Object.keys(financeFields) as FinanceField[];
const formatZar = new Intl.NumberFormat('en-ZA', { style: 'currency', currency: 'ZAR' });
const formatNumber = new Intl.NumberFormat('en-ZA', { maximumFractionDigits: 2 });
export const zar = (cents: number) => formatZar.format(cents / 100);
export const decimal = (value: number) => formatNumber.format(value);

export function readAssumption(raw: string | undefined, field: FinanceField) {
  const text = raw?.trim().replace(',', '.') ?? '';
  if (!text) return 0;
  if (field === 'volume') return /^\d{1,6}$/.test(text) ? Number(text) : null;
  if (!/^(?:\d{1,7}(?:\.\d{0,2})?|\.\d{1,2})$/.test(text)) return null;
  const [whole, fraction = ''] = text.split('.');
  return Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
}

export function calculateFinance(input: Assumptions) {
  if (!financeIds.some((field) => input[field]?.trim())) return { status: 'empty' } as const;
  const entries = financeIds.map((field) => [field, readAssumption(input[field], field)] as const);
  const invalid = entries.filter(([, value]) => value === null).map(([field]) => field);
  if (invalid.length) return { status: 'invalid', invalid } as const;
  const values = Object.fromEntries(entries) as Record<FinanceField, number>;
  const sum = (fields: readonly FinanceField[]) => fields.reduce((total, field) => total + values[field], 0);
  const initial = sum(financeGroups[0].fields);
  const overhead = sum(financeGroups[1].fields);
  const revenue = values.price * values.volume;
  const unitContribution = values.price - values.variable;
  const contribution = unitContribution * values.volume;
  const operating = overhead + values.variable * values.volume;
  const surplus = revenue - operating;
  const breakEven = unitContribution > 0 ? Math.ceil(overhead / unitContribution) : unitContribution === 0 && overhead === 0 ? 0 : null;
  const recovery = initial > 0 && surplus > 0 ? initial / surplus : null;
  return { status: 'ready', initial, overhead, revenue, unitContribution, contribution, operating, surplus, breakEven, recovery,
    marginPercent: revenue > 0 ? contribution / revenue * 100 : null } as const;
}

export const financeMetrics = [
  'Initial capital', 'Monthly revenue', 'Monthly operating costs', 'Contribution per unit', 'Monthly contribution',
  'Contribution margin', 'Monthly operating surplus or deficit', 'Break-even units per month', 'Capital recovery',
] as const;

export function financeDisplay(result: ReturnType<typeof calculateFinance>) {
  if (result.status !== 'ready') return financeMetrics.map(() => result.status === 'invalid' ? 'Check inputs' : 'Not entered');
  const breakEven = result.breakEven === null ? 'Not achievable at this margin'
    : result.breakEven === 0 && result.unitContribution === 0 ? '0 (no surplus at any volume)' : decimal(result.breakEven);
  const recovery = result.recovery !== null ? `${decimal(result.recovery)} months`
    : result.initial === 0 ? 'No capital entered' : 'No positive monthly surplus';
  return [zar(result.initial), zar(result.revenue), zar(result.operating), zar(result.unitContribution), zar(result.contribution),
    result.marginPercent === null ? 'No revenue' : `${decimal(result.marginPercent)}%`, zar(result.surplus), breakEven, recovery];
}
