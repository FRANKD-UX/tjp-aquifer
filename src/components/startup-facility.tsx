'use client';

import { lazy, Suspense, useCallback, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { facilityLayout, facilityZones, type ZoneId } from '@/content/startup-facility';
import { businessModels, type BusinessModel } from '@/content/startup';
import type { FacilityCamera } from '@/experience/startup/facility-scene';
import { ModelBoundary, supportsWebGL } from './optional-webgl';

const Scene = lazy(() => import('@/experience/startup/facility-scene'));
const motion = '(prefers-reduced-motion: reduce)';
function subscribe(callback: () => void) {
  const query = matchMedia(motion);
  query.addEventListener('change', callback);
  return () => query.removeEventListener('change', callback);
}

function FloorPlan({ layout, active, flow }: { layout: ReturnType<typeof facilityLayout>; active: ZoneId; flow: boolean }) {
  const arrow = useId();
  const points = layout.map(({ x, z, id }) => ({ x: 305 + x * 49, y: 165 + z * 51, id }));
  return <svg className="studio-floor-plan" viewBox="0 0 610 330" role="img" aria-label="Conceptual floor plan; select or read zones in the ordered facility controls below">
    <defs><marker id={arrow} markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto"><path d="M0 0L6 3.5L0 7z" fill="#84e3f5" /></marker></defs>
    <rect x="28" y="32" width="554" height="246" rx="5" fill="#0b1e30" stroke="#678ca6" strokeWidth="2" />
    {[68, 113, 165, 217, 269].map((y) => <path key={y} d={`M29 ${y}H581`} stroke="#16394e" />)}
    <text x="45" y="56" fill="#a4c4dc" fontSize="11" fontWeight="700" letterSpacing="2">CONCEPTUAL FLOOR PLAN</text>
    {points.slice(1).map(({ x, y, id }, i) => {
      const from = points[i];
      const distance = Math.hypot(x - from.x, y - from.y);
      const horizontal = y === from.y;
      const pad = horizontal ? 54 : 34;
      const dx = (x - from.x) * pad / distance;
      const dy = (y - from.y) * pad / distance;
      return <line key={id} x1={from.x + dx} y1={from.y + dy} x2={x - dx * 1.1} y2={y - dy * 1.16}
        stroke={flow ? '#84e3f5' : '#497e9b'} strokeWidth={flow ? 3 : 2} markerEnd={`url(#${arrow})`} />;
    })}
    {points.map(({ x, y, id }, i) => <g key={id} transform={`translate(${x} ${y})`}>
      <rect x="-53" y="-32" width="106" height="64" rx="2" fill={id === active ? '#215876' : '#102c42'} stroke={id === active ? '#79e0f5' : '#48758f'} strokeWidth={id === active ? 2 : 1} />
      <text textAnchor="middle" y="-3" fill="#7de2ff" fontSize="13" fontWeight="800">{i + 1}</text>
      <text textAnchor="middle" y="16" fill="#e3f6ff" fontSize="11" fontWeight="750">{facilityZones[id].short}</text>
    </g>)}
    <text x="305" y="304" textAnchor="middle" fill="#a4c4dc" fontSize="11" letterSpacing="1.5">NOT TO SCALE / ARROWS SHOW SEQUENCE ONLY</text>
  </svg>;
}

export function StartupFacility({ model }: { model: BusinessModel }) {
  const layout = useMemo(() => facilityLayout(model), [model]);
  const [choice, select] = useState<ZoneId>('source');
  const [graphics, setGraphics] = useState<'plan' | 'loading' | 'webgl' | 'fallback'>('plan');
  const [gestures, setGestures] = useState(false);
  const [flow, setFlow] = useState(false);
  const [visible, setVisible] = useState(false);
  const viewport = useRef<HTMLDivElement>(null);
  const [cameraAction, setCameraAction] = useState<FacilityCamera>({ action: 'reset', count: 0 });
  const reduced = useSyncExternalStore(subscribe, () => matchMedia(motion).matches, () => true);
  const selected = layout.some(({ id }) => id === choice) ? choice : layout[0].id;
  const live = graphics === 'webgl';
  useEffect(() => {
    if (!live || !viewport.current) return;
    let inView = false;
    const update = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; update(); });
    observer.observe(viewport.current);
    document.addEventListener('visibilitychange', update);
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', update); };
  }, [live]);
  const ready = useCallback(() => setGraphics((state) => state === 'loading' ? 'webgl' : state), []);
  const fail = useCallback(() => { setGestures(false); setGraphics('fallback'); }, []);
  const camera = (action: FacilityCamera['action']) => setCameraAction((last) => ({ action, count: last.count + 1 }));
  const labels = { plan: 'Load 3D facility', loading: 'Loading 3D facility…', webgl: 'Show floor plan', fallback: 'Floor plan active' };

  return <section aria-labelledby="startup-facility-title" className="studio-part" id="startup-facility" data-renderer={graphics}>
    <p className="studio-kicker">02 / THE FACILITY</p>
    <h3 id="startup-facility-title">Follow the operation.</h3>
    <p className="startup-lead">A conceptual {businessModels[model].name.toLowerCase()} layout. The arrangement and flow are illustrative, with no construction dimensions or compliance approval.</p>
    <div className="studio-explorer">
      <div>
        <div className="studio-viewport" ref={viewport}>
          {!live && <FloorPlan layout={layout} active={selected} flow={flow} />}
          {(graphics === 'loading' || live) && <div className="studio-canvas" data-live={live} data-gestures={gestures} aria-hidden="true">
            <ModelBoundary fail={fail}><Suspense fallback={null}>
              <Scene layout={layout} selected={selected} select={select} flow={flow} reduced={reduced || !visible} gestures={gestures}
                cameraAction={cameraAction} ready={ready} fail={fail} />
            </Suspense></ModelBoundary>
          </div>}
        </div>
        <div className="studio-controls">
          <button className={graphics === 'plan' ? 'button button-primary' : 'button button-secondary'} type="button"
            aria-disabled={graphics === 'loading' || graphics === 'fallback'} onClick={() => {
              if (live) { setGestures(false); camera('reset'); setGraphics('plan'); }
              else if (graphics === 'plan') setGraphics(supportsWebGL() ? 'loading' : 'fallback');
            }}>{labels[graphics]}</button>
          <button type="button" className="button button-secondary" aria-pressed={flow} onClick={() => setFlow(!flow)}>{flow ? 'Hide process trace' : 'Trace the process'}</button>
          {live && <>
            <button type="button" className="button button-secondary" aria-pressed={gestures} onClick={() => setGestures(!gestures)}>{gestures ? 'Lock orbit gestures' : 'Enable orbit gestures'}</button>
            {([['left', 'Orbit left'], ['right', 'Orbit right'], ['nearer', 'Zoom in'], ['wider', 'Zoom out'], ['reset', 'Reset camera']] as const)
              .map(([action, label]) => <button type="button" className="button button-secondary" key={action} onClick={() => camera(action)}>{label}</button>)}
          </>}
        </div>
        <p className="studio-help" role="status">{graphics === 'fallback' ? '3D is unavailable. The floor plan and all zone explanations remain available.' : gestures ? 'Drag to orbit. Lock orbit gestures to scroll across the model.' : flow ? 'Arrows trace the order of work, not flow rates or equipment capacity.' : ''}</p>
      </div>
      <aside className="studio-zone-panel" aria-label="Facility zones">
        <p className="studio-kicker">Select a zone</p>
        <ol>{layout.map(({ id }, index) => <li key={id}>
          <button type="button" aria-pressed={selected === id} onClick={() => select(id)}><span aria-hidden="true">{index + 1}</span>{facilityZones[id].name}</button>
        </li>)}</ol>
        <h4 aria-live="polite">{facilityZones[selected].name}</h4>
        <p>{facilityZones[selected].description}</p>
      </aside>
    </div>
  </section>;
}
