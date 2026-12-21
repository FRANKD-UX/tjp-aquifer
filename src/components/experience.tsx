'use client';

import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { PhotographicStage, WaterPassage } from './photographic-stage';
import type { Motion } from '@/experience/animation/motion';
import { asset } from '@/lib/assets';
import type { CSSProperties } from 'react';

const Scene = lazy(() => import('@/experience/scenes/scene'));

class GraphicsBoundary extends Component<{ children: ReactNode; onFailure: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFailure(); }
  render() { return this.state.failed ? null : this.props.children; }
}

function canRender() {
  try {
    const probe = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true });
    if (!probe) return false;
    const floatingPoint = !!probe.getExtension('EXT_color_buffer_float') || !!probe.getExtension('EXT_color_buffer_half_float');
    probe.getExtension('WEBGL_lose_context')?.loseContext();
    return floatingPoint;
  } catch { return false; }
}

export function Experience({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const motion = useRef<Motion>({ story: 0, reveal: 0 });
  const introPlayed = useRef(false);
  const [reduced, setReduced] = useState<boolean | null>(null);
  const [paused, setPaused] = useState(false);
  const [active, setActive] = useState(true);
  const [compact, setCompact] = useState(false);
  const [graphics, setGraphics] = useState<'initial' | 'loading' | 'webgl' | 'fallback'>('initial');
  const moving = reduced === false && !paused;

  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const media = matchMedia('(max-width: 1024px)');
    const sync = () => {
      setReduced(preference.matches);
      setCompact(media.matches);
      if (preference.matches) setGraphics((state) => state === 'webgl' ? 'loading' : state);
    };
    sync();
    preference.addEventListener('change', sync);
    media.addEventListener('change', sync);
    const journey = root.current;
    let inView = true;
    const check = () => setActive(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; check(); });
    if (journey) observer.observe(journey);
    document.addEventListener('visibilitychange', check);
    return () => {
      preference.removeEventListener('change', sync);
      media.removeEventListener('change', sync);
      observer.disconnect();
      document.removeEventListener('visibilitychange', check);
    };
  }, []);

  useEffect(() => {
    if (!moving || !active || graphics !== 'initial') return;
    const start = () => {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
      setGraphics(!memory || memory > 2 ? (canRender() ? 'loading' : 'fallback') : 'fallback');
    };
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(start, { timeout: 1400 });
      return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(start, 220);
    return () => window.clearTimeout(id);
  }, [active, moving, graphics]);

  useEffect(() => {
    const journey = root.current;
    const layer = stage.current;
    const hero = journey?.querySelector<HTMLElement>('#home');
    if (!journey || !layer || !hero || !moving) return;
    let cancelled = false;
    let dispose: (() => void) | undefined;
    void import('@/experience/animation/timeline').then(({ choreograph, opening }) => {
      if (cancelled) return;
      const clearScroll = choreograph(journey, layer, motion.current);
      const intro = !introPlayed.current && scrollY < 10 ? opening(hero, motion.current) : null;
      if (!intro) motion.current.reveal = 1;
      introPlayed.current = true;
      dispose = () => { clearScroll(); intro?.revert(); motion.current.reveal = 1; };
    }).catch(() => { motion.current.reveal = 1; });
    return () => { cancelled = true; dispose?.(); };
  }, [moving]);

  const onReady = useCallback(() => setGraphics((state) => state === 'loading' ? 'webgl' : state), []);
  const onFailure = useCallback(() => setGraphics('fallback'), []);
  const showCanvas = reduced === false && (graphics === 'loading' || graphics === 'webgl');

  return <div className="journey" ref={root} data-moving={reduced === null ? undefined : moving} style={{
    '--static-depth': `url('${asset('hero/water-surface.webp')}')`,
    '--static-depth-small': `url('${asset('hero/water-surface-small.webp')}')`,
    '--static-detail': `url('${asset('hero/hero-bottle.webp')}')`,
  } as CSSProperties}>
    <div className="stage" ref={stage} aria-hidden="true" data-moving={moving && active} data-reduced={reduced || undefined} data-renderer={reduced ? 'fallback' : graphics}>
      <PhotographicStage />
      {showCanvas && <div className="gpu-stage">
        <GraphicsBoundary onFailure={onFailure}><Suspense fallback={null}>
          <Scene compact={compact} moving={moving && active} motion={motion} stage={stage} onReady={onReady} onFailure={onFailure} />
        </Suspense></GraphicsBoundary>
      </div>}
      <WaterPassage />
    </div>
    {children}
    <button className="motion-control" type="button" disabled={reduced !== false} onClick={() => setPaused(!paused)}>
      <span aria-hidden="true">{paused || reduced ? '▷' : 'Ⅱ'}</span> {reduced ? 'Motion reduced' : paused ? 'Resume motion' : 'Pause motion'}
    </button>
  </div>;
}
