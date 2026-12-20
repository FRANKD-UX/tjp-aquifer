import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { clamp, ease, type Motion } from './motion';

gsap.registerPlugin(ScrollTrigger);

export function opening(hero: HTMLElement, motion: Motion) {
  return gsap.context(() => {
    const timeline = gsap.timeline();
    timeline.to(motion, { reveal: 1, duration: 3.1, ease: 'sine.inOut' }, 0.7);
    timeline.from('.hero-copy', { y: 8, opacity: 0.84, duration: 1.1, ease: 'power2.out' }, 2.9);
    timeline.from('.hero-folio', { opacity: 0.78, duration: 0.85 }, 4.05);
  }, hero);
}

export function choreograph(root: HTMLElement, stage: HTMLElement, motion: Motion) {
  const details = root.querySelector<HTMLElement>('#details');
  const depth = root.querySelector<HTMLElement>('#depth');
  if (!details || !depth) return () => {};

  const render = () => {
    const y = window.scrollY;
    const first = details.getBoundingClientRect().top + y;
    const second = depth.getBoundingClientRect().top + y;
    const look = clamp(y / first);
    const dive = clamp((y - first) / (second - first));
    motion.story = look + dive;
    const zoom = ease(0.2, 1, look);
    stage.style.setProperty('--zoom', String(1 + zoom * 0.95));
    stage.style.setProperty('--lift', `${zoom * 16}%`);
    stage.style.setProperty('--dive', String(ease(0.2, 1, dive)));
  };

  const trigger = ScrollTrigger.create({ trigger: root, start: 'top top', end: 'bottom top', onUpdate: render, onRefresh: render });
  render();
  return () => trigger.kill();
}
