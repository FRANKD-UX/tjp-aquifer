import { startupSources } from './startup';

export const learningCategories = {
  water: { name: 'Understanding Water', image: 'water', description: 'Sources, quality and what a test can tell you.' },
  treatment: { name: 'Water Treatment', image: 'systems', description: 'How treatment steps fit together and what they can do.' },
  business: { name: 'Water Business', image: 'startup', description: 'The operating decisions and numbers behind a water business.' },
  responsible: { name: 'Responsible Water Management', image: 'learning', description: 'Water use, wastewater and the life of a package.' },
} as const;

export type LearningCategory = keyof typeof learningCategories;
type Reference = { label: string; href: `https://${string}` | string };
type Article = {
  slug: string; category: LearningCategory; title: string; summary: string; topics: string;
  sections: readonly { title: string; text: string }[]; sources: readonly Reference[];
};

const sabs = { label: 'SABS laboratory: Food and Water Products', href: startupSources.testing };
const cdc = { label: 'CDC: About Home Water Treatment Systems', href: 'https://www.cdc.gov/drinking-water/about/about-home-water-treatment-systems.html' };
const filters = { label: 'CDC: About Choosing Home Water Filters', href: 'https://www.cdc.gov/drinking-water/prevention/about-choosing-home-water-filters.html' };
const watts = { label: 'Watts LC-40 Installation, Operation and Maintenance Manual', href: 'https://www.watts.com/dfsmedia/0533dbba17714b1ab581ab07a4cbb521/665503-source/639107578820000000/iom-wq-lc-40-2535.pdf' };
const epa = { label: 'US EPA WaterSense: Point-of-Use Reverse Osmosis Systems', href: 'https://www.epa.gov/watersense/point-use-reverse-osmosis-systems' };
const dws = { label: 'DWS: Water Use Authorisation Process', href: 'https://ewulaas.dws.gov.za/ewulaas/WUA.aspx' };

export const articles = [
  {
    slug: 'water-sources-and-quality', category: 'water', title: 'Start with the source',
    summary: 'Where water comes from shapes what to test and what treatment, if any, makes sense.',
    topics: 'groundwater borehole surface water municipal drinking water contaminants microbes testing',
    sections: [
      { title: 'Know what reaches the tap', text: 'Surface water comes from places such as rivers and reservoirs; groundwater enters a borehole from below the surface. A municipal supply may use either source and then treat and distribute it. A private borehole needs its own assessment. Water can pick up contaminants at the source, in storage or along the way to the point of use.' },
      { title: 'Clear water is not a test result', text: 'Turbidity describes cloudiness. It does not identify a germ or chemical. Water can look clear and still contain microbial hazards or dissolved substances such as nitrates. A change in smell, colour or taste is a reason to investigate, but unchanged water is not proof of safety.' },
      { title: 'Ask for a sampling plan', text: 'Tell the supplier or laboratory where the water comes from and how you intend to use it. Ask what to sample, where to sample and how to interpret results. SABS describes laboratory testing against drinking-water and packaged-water standards. Follow local supplier or public-health advice for any active drinking-water notice rather than assuming a household filter is a substitute.' },
    ],
    sources: [sabs, { label: 'CDC: Guidelines for Testing Well Water (general principles)', href: 'https://www.cdc.gov/drinking-water/safety/guidelines-for-testing-well-water.html' }],
  },
  {
    slug: 'filtration-and-pretreatment', category: 'treatment', title: 'What filters do—and what they miss',
    summary: 'Sediment filtration, activated carbon and maintenance play different roles in a treatment train.',
    topics: 'sediment activated carbon chlorine filter cartridge pretreatment maintenance',
    sections: [
      { title: 'Match the filter to the problem', text: 'A sediment cartridge can catch suspended particles that fit its rating. It is not a general barrier to dissolved salts. Activated carbon works differently: it can adsorb some substances and is often used for taste, odour or selected treatment needs. The product label and supporting performance information matter more than the word “filter”.' },
      { title: 'Protect the next step', text: 'In the commercial reference used in the Purification Explorer, upstream carbon can protect chlorine-sensitive RO membranes where the feed calls for it. The skid’s downstream sediment cartridge helps intercept small solids and fines. Other source-water conditions may call for different pretreatment. Start with source results and the requirements of the equipment that follows.' },
      { title: 'Make maintenance visible', text: 'Use the manufacturer’s inspection and replacement guidance. In commercial systems, a change in pressure across a cartridge can be a useful maintenance signal, but it cannot verify drinking-water quality. Record interventions and have a suitable sampling plan for the treated water.' },
    ], sources: [filters, watts],
  },
  {
    slug: 'reverse-osmosis-two-streams', category: 'treatment', title: 'Reverse osmosis makes two streams',
    summary: 'Follow pressurised feed water to permeate and concentrate, and learn why both matter.',
    topics: 'RO membranes pump permeate concentrate reject recovery',
    sections: [
      { title: 'Why pressure matters', text: 'Reverse osmosis uses pressure to move water through a semipermeable membrane. The stream that passes through is called permeate. The remaining stream, called concentrate, carries a higher concentration of substances the membrane retained. The two outlets are part of the same process.' },
      { title: 'Follow the flows, not a percentage', text: 'In the two-vessel reference, the first vessel’s remaining stream feeds the second, and permeate from both vessels joins a product header. Final concentrate leaves separately. The animation shows direction, not an actual flow rate or a guarantee of contaminant removal. Performance depends on the feed, membrane and operation.' },
      { title: 'Ask what the process leaves behind', text: 'Ask how feed quality will be tested, which pretreatment is needed, and where concentrate will go. RO is not necessary for every treatment problem. Where the treated water will be used for drinking, confirm what testing and any additional treatment are needed instead of assuming the membrane alone makes the product suitable.' },
    ], sources: [epa, cdc, watts],
  },
  {
    slug: 'choosing-a-water-business', category: 'business', title: 'Choose how the business will operate',
    summary: 'Compare refill, production and distribution by tracing the work each one creates.',
    topics: 'refill bottle bottling distribution private label premises equipment operational planning',
    sections: [
      { title: 'Start with the customer and sale unit', text: 'A refill station might serve regular walk-in customers. A bottling operation must handle sealed and traceable product, while a distributor can buy sealed stock. In a private-label arrangement, decide who will fill, approve labels and track each batch. Write down the unit you sell—a litre, a bottle, a case or an order—before comparing assumptions.' },
      { title: 'Map the work before buying equipment', text: 'Walk through how water or stock arrives, where it sits, who handles it and how it leaves. For treatment, use source results before requesting equipment specifications. For distribution, consider suppliers, protected storage, lot records and transport. For filling and packaging, consider hygiene, cleaning and production records.' },
      { title: 'Confirm the requirements for your site', text: 'Ask Environmental Health about premises, hygiene and the applicable Certificate of Acceptability process. If you package water, check category, treatment and label rules with the relevant authority. If you take water from a resource or discharge waste, check applicable water-use conditions. These checks are separate from deciding how to register a business.' },
    ], sources: [{ label: 'Government Gazette: R638 food hygiene', href: startupSources.hygiene }, { label: 'Government Gazette: packaged water rules, R718', href: startupSources.packaged }, { label: 'Government Gazette: R455 amendment', href: startupSources.amendment }, dws, { label: 'CIPC: BizPortal', href: startupSources.registration }],
  },
  {
    slug: 'water-business-break-even', category: 'business', title: 'Know your break-even volume',
    summary: 'Separate startup costs, monthly overhead and unit costs before you compare scenarios.',
    topics: 'finance capital startup costs pricing margin sales expenses contribution calculator',
    sections: [
      { title: 'Use the same unit on both sides', text: 'If you sell a case, enter price and variable cost per case, then use cases for monthly volume. Monthly overhead includes costs you have even when you sell nothing. Count packaging once: as variable cost when it follows units sold, or as fixed overhead when it is genuinely fixed.' },
      { title: 'Calculate what each sale contributes', text: 'Subtract variable unit cost from unit price. That contribution helps pay overhead. If contribution is positive, divide monthly overhead by it and round up to a whole sale unit. If contribution is zero or negative, selling more cannot cover positive overhead. Break-even describes operations for the inputs used; it does not include startup capital or predict demand.' },
      { title: 'Test what changes the decision', text: 'Compare a quiet month with a base case and a higher-volume case. Try a higher unit cost or unexpected overhead too. Separate affordable startup capital from monthly operating results, and consider cash timing. The Studio excludes taxes, financing and costs not entered. Simple capital recovery assumes a positive, constant surplus and is not a return guarantee.' },
    ], sources: [{ label: 'US Small Business Administration: Break-even point (formula and cost concepts)', href: 'https://www.sba.gov/business-guide/plan-your-business/calculate-your-startup-costs/break-even-point' }],
  },
  {
    slug: 'conservation-and-wastewater', category: 'responsible', title: 'Account for the water you use',
    summary: 'Track incoming water, product, cleaning and concentrate before planning conservation or reuse.',
    topics: 'conservation water use efficiency leaks wastewater reuse discharge concentrate',
    sections: [
      { title: 'Start with a simple water balance', text: 'Compare incoming water with the streams that leave or are stored. Record product water, process losses, cleaning and any concentrate separately. Look for unexpected changes over comparable periods. Repairing leaks and correcting avoidable use are more useful first steps than guessing at a single recovery number.' },
      { title: 'Do not assume a waste stream is usable', text: 'Concentrate and cleaning water have different characteristics. Assess what is in each stream, where it will go and whether the receiving sewer or authority accepts it. Under South Africa’s National Water Act some discharges and controlled activities involve water-use authorisation. Check the route and conditions with the relevant authority before planning reuse or disposal.' },
      { title: 'Keep conservation and hygiene together', text: 'Water savings do not replace cleaning or water quality verification. Compare treatment options against the actual need, monitor water use with production, and maintain equipment. An efficiency figure from a US household RO scheme is not a commercial design value or a South African requirement.' },
    ], sources: [epa, dws, { label: 'South African Government: National Water Act', href: 'https://www.gov.za/documents/national-water-act' }],
  },
  {
    slug: 'packaging-and-recovery', category: 'responsible', title: 'Plan for a bottle after use',
    summary: 'Consider product protection, refill or return options, and how the packaging will be collected.',
    topics: 'packaging bottles labels recycling reuse recovery circular economy producer responsibility',
    sections: [
      { title: 'Look beyond the bottle body', text: 'A bottle is a system of material, closure and label. South Africa’s design-for-recyclability guideline considers how packaging behaves in collection, sorting and processing. Ask a supplier how the complete pack fits available recovery routes, rather than judging it from a material name or symbol alone.' },
      { title: 'Design a return or refill loop deliberately', text: 'Reusable systems need suitable containers, return or customer-refill arrangements, inspection and a plan for hygienic handling. Before choosing one, map how containers return and who bears each cost. Where water is sold in sealed packs, consult the applicable packaged-water and labelling rules.' },
      { title: 'Check who is responsible', text: 'Discuss applicable packaging producer obligations with DFFE or a qualified adviser before placing a product on the market. Ask who is responsible for each pack in a contract bottling arrangement. The illustrative bottle on this site does not claim a particular resin, recyclability outcome, certification or return programme.' },
    ], sources: [{ label: 'DFFE: Recyclability by Design for Packaging and Paper', href: 'https://www.dffe.gov.za/sites/default/files/legislation/2023-09/nemwa_packagingrecyclabilityguideline_g48845gon3604.pdf' }, { label: 'DFFE: Extended producer responsibility registration', href: 'https://www.dffe.gov.za/registration-terms-regulations-regarding-extended-producer-responsibility-2020' }, { label: 'Government Gazette: R455 packaged-water amendment', href: startupSources.amendment }],
  },
] as const satisfies readonly Article[];

export function readingTime(article: Article) {
  return Math.max(1, Math.ceil([article.summary, ...article.sections.map(({ text }) => text)].join(' ').trim().split(/\s+/).length / 180));
}

export const articleJourneys: Record<(typeof articles)[number]['slug'], { path: `/${string}`; label: string; description: string }> = {
  'water-sources-and-quality': { path: '/startup/#startup-readiness', label: 'Check source and testing readiness', description: 'Turn those sampling and source questions into a planning checklist.' },
  'filtration-and-pretreatment': { path: '/purification/#explorer', label: 'Find the pretreatment components', description: 'Locate activated carbon and the sediment cartridge in the two-vessel example.' },
  'reverse-osmosis-two-streams': { path: '/purification/#explorer', label: 'Follow the two streams in the explorer', description: 'Choose Follow the Water and compare the product and concentrate paths.' },
  'choosing-a-water-business': { path: '/startup/#startup-model', label: 'Compare operating models in the Startup Studio', description: 'Change the business model and watch its facility and process change with it.' },
  'water-business-break-even': { path: '/startup/#startup-finance', label: 'Try the ZAR financial calculator', description: 'Enter your own sale unit, costs and volumes, then compare low, base and high scenarios.' },
  'conservation-and-wastewater': { path: '/purification/#treatment', label: 'Trace where the water leaves the skid', description: 'Use the treatment stages to distinguish the final product from concentrate.' },
  'packaging-and-recovery': { path: '/water/#bottle-study', label: 'Inspect the exhibition bottle', description: 'Look at the body and cap as separate parts. The illustration does not specify a material or pack size.' },
};
