'use client';

import { useEffect, useRef } from 'react';
import { asset } from '@/lib/assets';

type Layer = readonly [name: string, width: number, height: number, smaller?: number];
const layers: Layer[] = [
  ['hero-background', 1672, 941, 900], ['hero-reflection', 570, 190], ['hero-rock', 1200, 600, 570],
  ['hero-splash', 1200, 600], ['hero-bottle', 800, 1200], ['hero-droplets', 1200, 675],
];

const heroAsset = (name: string) => asset(`hero/${name}.webp`);
const optimizedPlates = new Set(['hero-reflection', 'hero-splash', 'hero-droplets']);

/* These are purely decorative layers. A failed asset must not show a broken icon. */
/* eslint-disable @next/next/no-img-element -- copy-exact compositing layers in a static export */
export function PhotographicStage() {
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    stage.current?.querySelectorAll('img').forEach((image) => {
      if (image.complete && !image.naturalWidth) image.hidden = true;
    });
  }, []);

  const plate = ([name, width, height, smaller]: Layer) => <img key={name} className={`plate ${name}`}
      src={heroAsset(optimizedPlates.has(name) ? `${name}-small` : name)}
      srcSet={smaller ? `${heroAsset(`${name}-small`)} ${smaller}w, ${heroAsset(name)} ${width}w` : undefined}
      sizes={smaller ? `(max-width: 700px) ${Math.floor(smaller / 2)}px, ${width}px` : undefined}
      width={width} height={height} alt=""
      loading={name === 'hero-splash' || name === 'hero-droplets' ? 'lazy' : 'eager'}
      fetchPriority={name === 'hero-bottle' ? 'high' : undefined} decoding="async"
      onLoad={(event) => { event.currentTarget.hidden = false; }}
      onError={(event) => { event.currentTarget.hidden = true; }} />;

  return <div ref={stage} className="photographic-stage" aria-hidden="true">
    {plate(layers[0])}
    <span className="stage-word">DROP</span>
    <div className="stage-framing" />
    <div className="product-set">
      {layers.slice(1, 4).map(plate)}
      <div className="rock-light" />
      <div className="bottle-contact" />
      {layers.slice(4).map(plate)}
    </div>
    <div className="stage-vignette" />
  </div>;
}

export function WaterPassage() {
  return <div className="water-passage">
    <div className="water-volume">
      <img className="plate dive-plate" src={heroAsset('water-surface')} width={1774} height={887}
        srcSet={`${heroAsset('water-surface-small')} 830w, ${heroAsset('water-surface')} 1774w`}
        sizes="(max-width: 700px) 275px, 1774px" alt="" loading="lazy" decoding="async"
        onError={(event) => { event.currentTarget.hidden = true; }} />
      <div className="depth-light" />
      <div className="depth-motes" />
    </div>
  </div>;
}
