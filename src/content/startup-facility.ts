import type { BusinessModel } from './startup';

export const facilityZones = {
  source: { name: 'Incoming water', short: 'Source', description: 'Identify the source and intake. Agree supply reliability, source testing and any applicable water-use conditions before sizing equipment.' },
  treatment: { name: 'Water treatment', short: 'Treatment', description: 'Reserve space for the treatment train and monitoring selected for source quality and product category. The illustrated skid is not a treatment prescription.' },
  tanks: { name: 'Treated water storage', short: 'Treated storage', description: 'Plan cleanable, protected holding capacity between treatment and dispensing or filling. Ask how it will be cleaned and monitored.' },
  dispense: { name: 'Refill dispensing', short: 'Dispense', description: 'Separate dirty containers from the clean dispensing area. Agree container handling, cleaning, water quality checks and customer access.' },
  fill: { name: 'Filling and sealing', short: 'Fill & seal', description: 'Keep filling and sealing protected from incoming stock and dispatch. Confirm hygiene, lot records and monitoring for the selected product.' },
  receive: { name: 'Receive sealed stock', short: 'Receive stock', description: 'Buy supplier-filled sealed product. Check incoming lot records, labels and packaging condition; this model does not treat or fill water on site.' },
  pack: { name: 'Labelling and packing', short: 'Label & pack', description: 'Confirm label content and lot information, then check and group sealed bottles for orders. In the private-label example, the bottler approves and applies the product label off-site.' },
  storage: { name: 'Finished product storage', short: 'Finished stock', description: 'Protect finished packs from damage and contamination. Keep lots identifiable and plan stock rotation and inspection.' },
  dispatch: { name: 'Dispatch', short: 'Dispatch', description: 'Check orders and the condition of stock before dispatch. Confirm traceability and suitable transport with the relevant authority.' },
} as const;

export type ZoneId = keyof typeof facilityZones;
const flows = {
  refill: ['source', 'treatment', 'tanks', 'dispense'],
  bottling: ['source', 'treatment', 'tanks', 'fill', 'pack', 'storage', 'dispatch'],
  distribution: ['receive', 'storage', 'dispatch'],
  custom: ['receive', 'pack', 'storage', 'dispatch'],
} as const satisfies Record<BusinessModel, readonly ZoneId[]>;

export function facilityLayout(model: BusinessModel) {
  const flow = flows[model];
  return flow.map((id, index) => {
    const twoRows = flow.length > 4;
    const column = index < 4 ? index : 7 - index;
    const x = twoRows ? -3.9 + column * 2.6 : (index - (flow.length - 1) / 2) * 2.6;
    return { id, x, z: twoRows ? (index < 4 ? -1.38 : 1.38) : 0 };
  });
}
