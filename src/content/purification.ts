export const components = {
  inlet: ['Feed-water inlet', 'Receives water from the source and provides an isolation point.'],
  carbon: ['Activated carbon', 'Reduces free chlorine and some organic compounds before they reach the skid.'],
  sediment: ['Sediment cartridge', 'Traps fine suspended particles, including fines shed by upstream media.'],
  pump: ['High-pressure pump', 'Raises the pressure of pretreated water before it enters the membrane vessels.'],
  membrane: ['RO membrane vessels', 'Houses two membrane elements in series. Each produces permeate; the first vessel’s concentrate feeds the second.'],
  product: ['Product-water outlet', 'Collects permeate from both vessels in one header.'],
  concentrate: ['Concentrate outlet', 'Carries the remaining water and retained dissolved substances away from the last vessel.'],
  gauges: ['Pressure gauges', 'Show pressure at monitoring points before and after the cartridge and at the membrane feed.'],
  meters: ['Flow meters', 'Indicate how much water moves through the separate product and concentrate lines.'],
  pipes: ['Pipework & fittings', 'Connect the treatment stages and keep the product and concentrate streams separate.'],
  frame: ['Structural frame', 'Supports the membrane vessels, instruments, pump and enclosure.'],
  control: ['Control enclosure', 'Houses the controller that manages the skid and responds to interlocks.'],
} as const;

export type ComponentId = keyof typeof components;
export const componentIds = Object.keys(components) as ComponentId[];

export const stages = [
  { name: 'Incoming feed', component: 'inlet', description: 'Water enters from the supply. Testing the source determines what pretreatment the system needs.' },
  { name: 'Carbon pretreatment', component: 'carbon', description: 'In this example, activated carbon protects chlorine-sensitive membranes. The carbon stage is selected for the feed water; it is not universal.' },
  { name: 'Final sediment filtration', component: 'sediment', description: 'A cartridge catches finer solids and stray carbon particles before the pump and membranes.' },
  { name: 'Pressurisation', component: 'pump', description: 'The pump provides the pressure difference that drives water through the membrane.' },
  { name: 'Membrane separation', component: 'membrane', description: 'Some water passes through each membrane. The first vessel’s remaining stream enters the second vessel for further separation.' },
  { name: 'Two separate outlets', component: 'product', description: 'Permeate from both vessels joins the product header. Final concentrate leaves through a separate line for appropriate handling.' },
] as const satisfies readonly { name: string; component: ComponentId; description: string }[];

export const streams = {
  feed: { name: 'Incoming feed', color: '#82aaff' },
  treated: { name: 'Pretreated water', color: '#50e2ef' },
  product: { name: 'Membrane permeate', color: '#d7ffe9' },
  reject: { name: 'Concentrate', color: '#ffbf79' },
} as const;

export const faqs = [
  ['Does every installation need carbon?', 'No. Pretreatment depends on the feed water and membrane. Carbon is shown for a chlorine-containing example feed. Testing may point to other pretreatment or combinations.'],
  ['Does reverse osmosis make any water safe to drink?', 'No. Suitability depends on the source, the treatment train and verification of finished water quality. An installation may also need disinfection, conditioning or other post-treatment.'],
  ['What happens to the concentrate?', 'It is a separate stream carrying retained dissolved substances. Its handling depends on the feed, intended reuse and local discharge requirements.'],
  ['Is this a TJP Aquifer installation or a service guide?', 'No. The model is a representative commercial RO example for learning. It does not document a TJP installation or specify operating settings, maintenance steps or equipment to buy.'],
] as const;
