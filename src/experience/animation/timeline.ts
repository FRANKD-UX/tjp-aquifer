import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { clamp, framing, type Motion } from './motion';

gsap.registerPlugin(ScrollTrigger);

export function opening(hero: HTMLElement, motion: Motion) {
  return gsap.context(() => {
    const timeline = gsap.timeline();
    timeline.to(motion, { reveal: 1, duration: 3.1, ease: 'sine.inOut' }, 0.7);
    timeline.from('.hero-copy', { y: 6, opacity: 0.94, duration: 1.1, ease: 'power2.out' }, 2.9);
    timeline.from('.hero-folio', { opacity: 0.88, duration: 0.85 }, 4.05);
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
    const shot = framing(motion.story, stage.clientWidth <= 700);
    stage.style.setProperty('--zoom', String(shot.zoom));
    stage.style.setProperty('--look', String(shot.close));
    stage.style.setProperty('--dive', String(shot.dive));
    stage.style.setProperty('--seat-shift', `${shot.seatShift * stage.clientHeight}px`);
    stage.style.setProperty('--waterline', `${shot.waterline * 100}%`);
  };

  const trigger = ScrollTrigger.create({ trigger: root, start: 'top top', end: 'bottom top', onUpdate: render, onRefresh: render });
  render();
  return () => trigger.kill();
}
