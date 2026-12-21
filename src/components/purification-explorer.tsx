'use client';

import { Component, lazy, Suspense, useCallback, useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import { componentIds, components, stages, streams, type ComponentId } from '@/content/purification';
import type { CameraCommand, ViewMode } from '@/experience/purification/view';
import { ComponentFacts } from './purification-component';

const Scene = lazy(() => import('@/experience/purification/scene'));
const modes = [['explore', 'Explore'], ['flow', 'Follow the Water'], ['exploded', 'Exploded View']] as const;
const reducedQuery = '(prefers-reduced-motion: reduce)';
function subscribeMotion(update: () => void) {
  const media = matchMedia(reducedQuery);
  media.addEventListener('change', update);
  return () => media.removeEventListener('change', update);
}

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
        style={{ borderColor: index < 2 ? streams.feed.color : streams.treated.color }}>
        {name}{component === 'carbon' && <small>When needed</small>}
      </li>)}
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
  const [mode, setMode] = useState<ViewMode>('explore');
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [separated, setSeparated] = useState(false);
  const [gestures, setGestures] = useState(false);
  const [command, setCommand] = useState<CameraCommand>({ action: 'reset', revision: 0 });
  const reduced = useSyncExternalStore(subscribeMotion, () => matchMedia(reducedQuery).matches, () => false);
  const ready = useCallback(() => setGraphics((state) => state === 'loading' ? 'webgl' : state), []);
  const fail = useCallback(() => setGraphics('fallback'), []);

  const seek = useCallback((index: number) => {
    const next = Math.max(0, Math.min(stages.length - 1, index));
    setStep(next);
    select(stages[next].component);
  }, []);
  useEffect(() => {
    if (!playing || reduced || mode !== 'flow') return;
    const timer = window.setTimeout(() => {
      if (step === stages.length - 1) setPlaying(false);
      else seek(step + 1);
    }, 4200);
    return () => window.clearTimeout(timer);
  }, [mode, playing, reduced, seek, step]);

  function changeMode(next: ViewMode) {
    if (next === mode) return;
    setMode(next);
    setPlaying(false);
    setSeparated(next === 'exploded');
    if (next === 'flow') seek(step);
  }

  function toggleModel() {
    if (graphics === 'fallback' || graphics === 'loading') return;
    if (graphics === 'webgl') {
      setGraphics('diagram');
      setGestures(false);
      return;
    }
    try {
      const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true });
      if (!gl) { fail(); return; }
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      setGraphics('loading');
    } catch { fail(); }
  }
  const rendering = graphics === 'loading' || graphics === 'webgl';
  const camera = (action: CameraCommand['action']) => setCommand((last) => ({ action, revision: last.revision + 1 }));
  const touring = playing && !reduced;
  const labels = { diagram: 'Load 3D model', loading: 'Loading 3D model…', webgl: 'Show diagram', fallback: 'Diagram active' };

  return <div className="ro-explorer" data-renderer={graphics} data-mode={mode} data-separated={separated} data-playing={touring}>
    <div className="ro-modes" role="group" aria-label="Explorer mode">
      {modes.map(([id, name]) => <button type="button" key={id} aria-pressed={mode === id} onClick={() => changeMode(id)}>{name}</button>)}
    </div>
    <div className="ro-viewer">
      <div className="ro-viewport">
        {graphics !== 'webgl' && <Diagram selected={selected} />}
        {rendering && <div className="ro-canvas" aria-hidden="true" data-ready={graphics === 'webgl'} data-gestures={gestures}>
          <ModelBoundary fail={fail}><Suspense fallback={null}>
            <Scene selected={selected} select={select} ready={ready} fail={fail}
              view={{ mode, step, playing: touring, separated, reduced, gestures, command }} />
          </Suspense></ModelBoundary>
        </div>}
      </div>
      <div className="ro-viewer-controls">
        <button className={`button ${graphics === 'diagram' ? 'button-primary' : 'button-secondary'}`} type="button"
          aria-disabled={graphics === 'fallback' || graphics === 'loading'} onClick={toggleModel}>{labels[graphics]}</button>
        {graphics === 'webgl' && <>
          <button className="button button-secondary" type="button" aria-pressed={gestures} onClick={() => setGestures(!gestures)}>{gestures ? 'Lock camera gestures' : 'Enable rotate & pan'}</button>
          <button className="button button-secondary" type="button" onClick={() => camera('closer')}>Zoom in</button>
          <button className="button button-secondary" type="button" onClick={() => camera('farther')}>Zoom out</button>
          <button className="button button-secondary" type="button" onClick={() => { camera('reset'); setGestures(false); }}>Reset camera</button>
        </>}
        <span role="status">{graphics === 'fallback' ? '3D is unavailable. Explore the diagram and components below.' : ''}</span>
      </div>
      {graphics === 'webgl' && gestures && <p className="ro-control-tip">Drag to rotate. Right-drag or use two fingers to pan. Lock gestures to scroll over the model.</p>}
      {mode === 'flow' && <ul className="ro-legend" aria-label="Water flow legend">
        {Object.values(streams).map(({ name, color }) => <li key={name}><i style={{ background: color }} />{name}</li>)}
      </ul>}
    </div>
    <aside className="ro-panel" aria-label="Component information">
      {mode === 'flow' && <div className="ro-mode-panel">
        <p className="folio-label">Stage {step + 1} of {stages.length}</p>
        <div aria-live="polite"><h3>{stages[step].name}</h3><p>{stages[step].description}</p></div>
        <div className="ro-step-controls">
          <button className="button button-secondary" type="button" disabled={step === 0} onClick={() => seek(step - 1)}>Previous</button>
          <button className="button button-secondary" type="button" disabled={step === stages.length - 1} onClick={() => seek(step + 1)}>Next</button>
          {!reduced && <button className="button button-primary" type="button" onClick={() => {
            if (!touring && step === stages.length - 1) seek(0);
            setPlaying(!touring);
          }}>{touring ? 'Pause' : 'Play'}</button>}
        </div>
        <p>{reduced ? 'Motion reduced. Use Previous and Next to trace the flow.' : 'Flow markers show direction only.'}</p>
      </div>}
      {mode === 'exploded' && <div className="ro-mode-panel">
        <h3>How the groups fit.</h3>
        <p>The frame supports the vessels and controller. The pump and instruments move forward so their connections are easier to see. This view is for orientation, not maintenance.</p>
        <button className="button button-secondary" type="button" disabled={graphics !== 'webgl'} onClick={() => setSeparated(!separated)}>
          {separated ? 'Restore assembled system' : 'Separate component groups'}
        </button>
      </div>}
      <label htmlFor="ro-component">Select a component</label>
      <select id="ro-component" value={selected} onChange={(event) => select(event.target.value as ComponentId)}>
        {componentIds.map((id) => <option key={id} value={id}>{components[id].name}</option>)}
      </select>
      <h3 aria-live="polite">{components[selected].name}</h3>
      <ComponentFacts id={selected} />
    </aside>
  </div>;
}
