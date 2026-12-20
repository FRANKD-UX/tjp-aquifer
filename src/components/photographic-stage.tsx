'use client';

import { asset } from '@/lib/assets';

type Layer = readonly [name: string, width: number, height: number, smaller?: number];
const layers: Layer[] = [
  ['hero-background', 1672, 941, 900], ['hero-reflection', 1200, 400, 570], ['hero-rock', 1200, 600, 570],
  ['hero-splash', 1200, 600], ['hero-bottle', 800, 1200], ['hero-droplets', 1200, 675],
];

const heroAsset = (name: string) => asset(`hero/${name}.webp`);

/* These are purely decorative layers. A failed asset must not show a broken icon. */
/* eslint-disable @next/next/no-img-element -- copy-exact compositing layers in a static export */
export function PhotographicStage() {
  return <div className="photographic-stage" aria-hidden="true">
    {layers.map(([name, width, height, smaller]) => <div className="layer" key={name}>
      {name === 'hero-bottle' && <span className="stage-word">DROP</span>}
      <img className={`plate ${name}`}
      src={heroAsset(name === 'hero-splash' || name === 'hero-droplets' ? `${name}-small` : name)}
      srcSet={smaller ? `${heroAsset(`${name}-small`)} ${smaller}w, ${heroAsset(name)} ${width}w` : undefined}
      sizes={smaller ? `(max-width: 700px) ${Math.floor(smaller / 2)}px, ${width}px` : undefined}
      width={width} height={height} alt=""
      loading={name === 'hero-splash' || name === 'hero-droplets' ? 'lazy' : 'eager'}
      fetchPriority={name === 'hero-bottle' ? 'high' : undefined} decoding="async"
      onError={(event) => { event.currentTarget.hidden = true; }} /></div>)}
    <img className="plate dive-plate" src={heroAsset('water-surface')} width={1774} height={887}
      srcSet={`${heroAsset('water-surface-small')} 830w, ${heroAsset('water-surface')} 1774w`}
      sizes="(max-width: 700px) 275px, 1774px"
      alt="" loading="lazy" decoding="async" onError={(event) => { event.currentTarget.hidden = true; }} />
    <div className="depth-light" />
    <div className="stage-vignette" />
  </div>;
}
