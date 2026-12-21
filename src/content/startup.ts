export const startupSources = {
  hygiene: 'https://www.gov.za/sites/default/files/gcis_document/201806/41730gon638.pdf',
  packaged: 'https://www.gov.za/sites/default/files/gcis_document/201409/29051a.pdf',
  amendment: 'https://www.gov.za/sites/default/files/gcis_document/201409/33219455.pdf',
  waterUse: 'https://ewulaas.dws.gov.za/ewulaas/docs/WaterUseAuthorisationBrochure2025.pdf',
  testing: 'https://www.sabs.co.za/food-and-water-products',
  registration: 'https://www.bizportal.gov.za/about_bizportal.aspx',
};

export const modelFacts = {
  customers: 'Target customers', operations: 'Operations', equipment: 'Equipment to consider',
  revenue: 'Revenue mechanism', costs: 'Major costs', risks: 'Risks', regulation: 'Regulatory questions',
} as const;

export const businessModels = {
  refill: {
    name: 'Water refill station', lead: 'Serve repeat customers who bring containers or refill through a point of sale.', unit: 'a litre or one defined refill',
    customers: 'Local households, workplaces and repeat walk-in customers.',
    operations: 'Assess the source, test the water, confirm treatment needs, manage clean storage and keep the dispensing area hygienic.',
    equipment: 'Source inlet, suitable treatment and monitoring, cleanable tank, dispenser and facilities for cleaning suitable containers.',
    revenue: 'Charge for a defined refill or volume. Use the same volume in your costs and sales assumptions.',
    costs: 'Premises, staffing, water and electricity, testing, consumables and maintenance.',
    risks: 'Variable incoming water, interruptions, inadequate cleaning and contamination at dispensing.',
    regulation: 'Confirm premises and hygiene requirements with Environmental Health and water-use authorisation if taking from a resource.',
    questions: ['Which source tests should guide treatment selection?', 'How will dispensing hygiene and water quality be verified?'],
  },
  bottling: {
    name: 'Bottled water production', lead: 'Build a process around a sealed, traceable product for resale.', unit: 'one bottle or one case',
    customers: 'Retailers, hospitality and other buyers of sealed packaged water.',
    operations: 'Validate the source and product category, operate a hygienic filling line, record lots and keep finished stock separate.',
    equipment: 'Treatment selected for the category and source, hygienic storage, filler and capper, label and lot marking, and packing equipment.',
    revenue: 'Sell sealed units or cases to trade or end customers, using a consistent sale unit in the plan.',
    costs: 'Equipment, installation, utilities, packaging, testing, labour, storage and distribution.',
    risks: 'Contamination, label errors, downtime, packaging waste and demand below the line’s intended output.',
    regulation: 'Check R638, R718 as amended, product category, labelling and site-specific authorisations before buying equipment.',
    questions: ['Which packaged-water category and label requirements apply?', 'What lot traceability, cleaning and testing would be needed?'],
  },
  distribution: {
    name: 'Water distribution', lead: 'Buy supplier-filled sealed stock and plan how it reaches customers in good condition.', unit: 'one case or one defined order',
    customers: 'Retailers, offices and hospitality buyers who need regular replenishment.',
    operations: 'Verify suppliers, check incoming lots, store sealed stock, rotate inventory and plan dispatch.',
    equipment: 'Cleanable storage and racking, stock records, handling equipment and suitable transport. This example does not treat water on site.',
    revenue: 'Resell purchased stock or quote a separately agreed delivery service. Cost the chosen sale unit consistently.',
    costs: 'Stock, premises, vehicle or carrier costs, labour, fuel and damaged or unsold inventory.',
    risks: 'Supplier failure, damaged packaging, stock expiry and loss of traceability.',
    regulation: 'Confirm storage and transport obligations. Check that suppliers provide appropriately labelled, traceable packaged water.',
    questions: ['How can I verify batch traceability and supplier documentation?', 'What storage and transport requirements apply to my operation?'],
  },
  custom: {
    name: 'Custom-branded bottled water', lead: 'Coordinate client artwork and packaging around a verified third-party bottler.', unit: 'one labelled bottle or one case',
    customers: 'Events, corporate clients and hospitality teams looking for branded stock.',
    operations: 'Agree artwork and mandatory label information with the bottler, receive sealed stock, group it by order and dispatch.',
    equipment: 'Sample and artwork approval, inspection bench, order-packing space and protected storage. Filling is off-site in this example.',
    revenue: 'Quote an agreed branded order or case. Treat artwork or setup costs consistently rather than assuming a standard margin.',
    costs: 'Contract production, artwork, labels, packing, storage, handling and transport.',
    risks: 'Artwork errors, missed deadlines, order-specific surplus and obscured mandatory label information.',
    regulation: 'Confirm who is responsible for packaged-water and label compliance. Custom artwork must not obscure required information.',
    questions: ['Who signs off the legal label and lot markings?', 'What checks, lead times and responsibilities will we agree with the bottler?'],
  },
} as const satisfies Record<string, Record<keyof typeof modelFacts | 'name' | 'lead' | 'unit', string> & { questions: readonly string[] }>;

export type BusinessModel = keyof typeof businessModels;
export const modelIds = Object.keys(businessModels) as BusinessModel[];
export const modelFactIds = Object.keys(modelFacts) as (keyof typeof modelFacts)[];

export const readinessItems = [
  { id: 'model', title: 'Choose a business model', action: 'Define the customer, sale unit and whether you will treat water yourself or buy sealed product.' },
  { id: 'source', title: 'Assess the water source or supplier', action: 'Confirm supply reliability and traceability. If taking water from a resource, check water-use entitlement and the approval or registration path.', link: { label: 'DWS authorisation guide', url: startupSources.waterUse } },
  { id: 'testing', title: 'Plan water quality testing', action: 'Agree which tests and sampling points apply to your operation. For sealed supplier stock, obtain the relevant documentation and lot records.', link: { label: 'SABS water testing', url: startupSources.testing } },
  { id: 'treatment', title: 'Confirm treatment requirements', action: 'Use source results and the product category to determine treatment; for the distribution model, verify the supplier process instead.', link: { label: 'Packaged-water rules and categories', url: startupSources.packaged } },
  { id: 'premises', title: 'Check premises suitability', action: 'Ask Environmental Health about the proposed site, hygiene, drainage, storage, waste and the applicable Certificate of Acceptability requirements.', link: { label: 'R638 premises and hygiene', url: startupSources.hygiene } },
  { id: 'equipment', title: 'Select and compare equipment', action: 'Request written specifications and quotes, check cleaning and maintenance needs, and confirm support and service access.' },
  { id: 'regulation', title: 'Check applicable regulatory requirements', action: 'Confirm the latest rules with the relevant authorities, including water use, food premises and packaged-water labels where applicable.', link: { label: 'R455 packaged-water amendment', url: startupSources.amendment } },
  { id: 'procedures', title: 'Write operating procedures', action: 'Plan cleaning, monitoring, records, traceability, waste and how staff will handle complaints and incidents.' },
  { id: 'distribution', title: 'Plan fulfilment and distribution', action: 'Confirm pickup or transport arrangements, delivery responsibilities, stock protection and traceable lots where applicable.', link: { label: 'R638 hygiene and food transport', url: startupSources.hygiene } },
  { id: 'finance', title: 'Review financial readiness', action: 'Use current quotes and realistic sales assumptions, check your working capital and test what happens when sales are lower.' },
] as const;
export type ReadinessId = (typeof readinessItems)[number]['id'];
