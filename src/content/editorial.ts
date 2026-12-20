export const navigation = [
  ['Home', 'home'], ['Water', 'water'], ['Purification', 'purification'],
  ['Business Startup', 'startup'], ['Learning', 'learning'], ['About', 'about'], ['Contact', 'contact'],
] as const;

export const company: { contactHref?: string } = {};

export const pillars = [
  { id: 'water', folio: '01', title: 'Water supply', asset: 'water', alt: 'Illustration of clear unlabelled bottles on wet basalt', body: 'Start with the everyday essential. Explore water supply for the places we live and work.' },
  { id: 'systems', folio: '02', title: 'Purification systems', asset: 'systems', alt: 'Concept illustration of a purification system with blue vessels and steel piping', body: 'Get to know the equipment and decisions that go into planning a water treatment system.' },
  { id: 'startup', folio: '03', title: 'Business startup', asset: 'startup', alt: 'Illustration of a planning notebook beside a glass of water', body: 'Consider the equipment, operations and questions involved in starting a water business.' },
  { id: 'learning', folio: '04', title: 'Education & learning', asset: 'learning', alt: 'Illustration of a blue notebook and a glass of water', body: 'Build your water literacy, from everyday questions to the ideas behind treatment and supply.' },
] as const;
