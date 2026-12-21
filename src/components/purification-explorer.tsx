'use client';

import { Component, lazy, Suspense, useCallback, useState, type ReactNode } from 'react';
import { componentIds, components, stages, streams, type ComponentId } from '@/content/purification';

const Scene = lazy(() => import('@/experience/purification/scene'));

class ModelBoundary extends Component<{ children: ReactNode; fail: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.fail(); }
  render() { return this.state.failed ? null : this.props.children; }
}

function Diagram({ selected }: { selected: ComponentId }) {
  return <figure className="ro-diagram">
    <figcaption>Representative flow path</figcaption>
    <ol className="ro-diagram-line">
      {stages.slice(0, -1).map(({ component, name }, index) => <li key={component} data-selected={selected === component}
        style={{ borderColor: index < 2 ? streams.feed.color : streams.treated.color }}>{name}</li>)}
    </ol>
    <ul className="ro-diagram-outlets">
      <li data-selected={selected === 'product'} style={{ borderColor: streams.product.color }}>Permeate from both vessels → product outlet</li>
      <li data-selected={selected === 'concentrate'} style={{ borderColor: streams.reject.color }}>Concentrate from second vessel → separate outlet</li>
    </ul>
  </figure>;
}

export function PurificationExplorer() {
  const [selected, select] = useState<ComponentId>('membrane');
  const [graphics, setGraphics] = useState<'diagram' | 'loading' | 'webgl' | 'fallback'>('diagram');
  const ready = useCallback(() => setGraphics((state) => state === 'loading' ? 'webgl' : state), []);
  const fail = useCallback(() => setGraphics('fallback'), []);
  function load() {
    try {
      const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true });
      if (!gl) { fail(); return; }
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      setGraphics('loading');
    } catch { fail(); }
  }
  const rendering = graphics === 'loading' || graphics === 'webgl';

  return <div className="ro-explorer" data-renderer={graphics}>
    <div className="ro-viewer">
      <div className="ro-viewport">
        {graphics !== 'webgl' && <Diagram selected={selected} />}
        {rendering && <div className="ro-canvas" aria-hidden="true" data-ready={graphics === 'webgl'}>
          <ModelBoundary fail={fail}><Suspense fallback={null}><Scene selected={selected} select={select} ready={ready} fail={fail} /></Suspense></ModelBoundary>
        </div>}
      </div>
      <div className="ro-viewer-controls">
        {!rendering && graphics !== 'fallback' && <button className="button button-primary" type="button" onClick={load}>Load 3D model</button>}
        {graphics === 'webgl' && <button className="button button-secondary" type="button" onClick={() => setGraphics('diagram')}>Show diagram</button>}
        <span role="status">{graphics === 'loading' ? 'Preparing the 3D model…' : graphics === 'fallback' ? '3D is unavailable. Explore the diagram and components below.' : ''}</span>
      </div>
    </div>
    <aside className="ro-panel" aria-label="Component information">
      <label htmlFor="ro-component">Select a component</label>
      <select id="ro-component" value={selected} onChange={(event) => select(event.target.value as ComponentId)}>
        {componentIds.map((id) => <option key={id} value={id}>{components[id][0]}</option>)}
      </select>
      <div aria-live="polite"><h3>{components[selected][0]}</h3><p>{components[selected][1]}</p></div>
    </aside>
  </div>;
}
