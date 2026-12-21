import { components, type ComponentId } from '@/content/purification';

export function ComponentFacts({ id }: { id: ComponentId }) {
  const { position, purpose, importance, limits } = components[id];
  return <dl className="ro-facts">
    <div><dt>Where it fits</dt><dd>{position}</dd></div>
    <div><dt>What it does</dt><dd>{purpose}</dd></div>
    <div><dt>Why it matters</dt><dd>{importance}</dd></div>
    <div><dt>What to know</dt><dd>{limits}</dd></div>
  </dl>;
}
