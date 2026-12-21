'use client';

import { lazy, Suspense, useCallback, useRef, useState, useSyncExternalStore, type CSSProperties } from 'react';
import Image from 'next/image';
import { bottleDetails, type BottleDetail } from '@/content/water';
import { asset } from '@/lib/assets';
import { ModelBoundary, supportsWebGL } from './optional-webgl';

const details = Object.keys(bottleDetails) as BottleDetail[];
const Scene = lazy(() => import('@/experience/models/product-scene'));
const reducedQuery = '(prefers-reduced-motion: reduce)';
function subscribe(update: () => void) {
  const query = matchMedia(reducedQuery);
  query.addEventListener('change', update);
  return () => query.removeEventListener('change', update);
}

export function WaterBottleStudy() {
  const [detail, setDetail] = useState<BottleDetail>('silhouette');
  const [graphics, setGraphics] = useState<'photo' | 'loading' | 'webgl' | 'fallback'>('photo');
  const [angle, setAngle] = useState(0);
  const [zoomOffset, setZoomOffset] = useState(0);
  const drag = useRef<{ pointerId: number; x: number } | null>(null);
  const reduced = useSyncExternalStore(subscribe, () => matchMedia(reducedQuery).matches, () => true);
  const ready = useCallback(() => setGraphics((state) => state === 'loading' ? 'webgl' : state), []);
  const fail = useCallback(() => setGraphics('fallback'), []);
  const view = bottleDetails[detail];
  const zoom = Math.max(.85, Math.min(2.6, view.zoom + zoomOffset));
  const visual = { '--photo-zoom': zoom, '--photo-crop': `${view.crop}%` } as CSSProperties;
  const live = graphics === 'webgl';
  const labels = { photo: 'Load 3D viewer', loading: 'Loading 3D viewer…', webgl: 'Show photograph', fallback: 'Photograph active' };

  function reset() {
    setDetail('silhouette');
    setAngle(0);
    setZoomOffset(0);
  }

  return <div className="bottle-study" data-detail={detail} data-renderer={graphics} style={visual}>
    <div className="bottle-study-viewport" aria-hidden="true" onPointerDown={(event) => {
      if (!live || !event.isPrimary || event.button !== 0) return;
      drag.current = { pointerId: event.pointerId, x: event.clientX };
      event.currentTarget.setPointerCapture(event.pointerId);
    }} onPointerMove={(event) => {
      if (drag.current?.pointerId !== event.pointerId) return;
      const delta = event.clientX - drag.current.x;
      drag.current.x = event.clientX;
      setAngle((current) => current + delta * .012);
    }} onLostPointerCapture={() => { drag.current = null; }}>
      <Image className="bottle-study-photo" src={asset('hero/hero-bottle.webp')} width={800} height={1200} alt="" />
      {(graphics === 'loading' || live) && <div className="bottle-study-canvas">
        <ModelBoundary fail={fail}><Suspense fallback={null}>
          <Scene angle={angle} aim={view.aim} zoom={zoom} reduced={reduced} ready={ready} fail={fail} />
        </Suspense></ModelBoundary>
      </div>}
    </div>
    <div className="bottle-study-panel">
      <div className="water-switches" role="group" aria-label="Bottle details">
        {details.map((id) => <button key={id} type="button" aria-pressed={id === detail} onClick={() => { setDetail(id); setZoomOffset(0); }}>{bottleDetails[id].name}</button>)}
      </div>
      <div aria-live="polite"><h3>{view.name}</h3><p>{view.description}</p></div>
      <div className="bottle-study-tools">
        <button className={`button ${graphics === 'photo' ? 'button-primary' : 'button-secondary'}`} type="button"
          aria-disabled={graphics === 'loading' || graphics === 'fallback'} onClick={() => {
            if (live) setGraphics('photo');
            else if (graphics === 'photo') setGraphics(supportsWebGL() ? 'loading' : 'fallback');
          }}>{labels[graphics]}</button>
        <div className="water-switches" role="group" aria-label="Viewer controls">
          {live && <>
            <button type="button" onClick={() => setAngle((value) => value - Math.PI / 4)}>Rotate left</button>
            <button type="button" onClick={() => setAngle((value) => value + Math.PI / 4)}>Rotate right</button>
          </>}
          <button type="button" disabled={zoom >= 2.6} onClick={() => setZoomOffset(Math.min(2.6, zoom + .25) - view.zoom)}>Zoom in</button>
          <button type="button" disabled={zoom <= .85} onClick={() => setZoomOffset(Math.max(.85, zoom - .25) - view.zoom)}>Zoom out</button>
          <button type="button" onClick={reset}>Reset view</button>
        </div>
        <p role="status">{graphics === 'fallback' ? '3D is unavailable. Photo details and zoom are still available.' : live ? 'Drag sideways or use the rotation buttons. Scroll normally to leave the viewer.' : ''}</p>
      </div>
      <a href="#supply-enquiry" className="text-link">Prepare a supply enquiry</a>
    </div>
  </div>;
}
