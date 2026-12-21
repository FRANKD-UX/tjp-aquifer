'use client';

import { useState } from 'react';
import Image from 'next/image';
import { bottleDetails, type BottleDetail } from '@/content/water';
import { asset } from '@/lib/assets';

const details = Object.keys(bottleDetails) as BottleDetail[];

export function WaterBottleStudy() {
  const [detail, setDetail] = useState<BottleDetail>('silhouette');
  return <div className="bottle-study" data-detail={detail}>
    <div className="bottle-study-viewport" aria-hidden="true">
      <Image className="bottle-study-photo" src={asset('hero/hero-bottle.webp')} width={800} height={1200} alt="" />
    </div>
    <div className="bottle-study-panel">
      <div className="water-switches" role="group" aria-label="Bottle details">
        {details.map((id) => <button key={id} type="button" aria-pressed={id === detail} onClick={() => setDetail(id)}>{bottleDetails[id].name}</button>)}
      </div>
      <div aria-live="polite"><h3>{bottleDetails[detail].name}</h3><p>{bottleDetails[detail].description}</p></div>
      <a href="#supply-enquiry" className="text-link">Prepare a supply enquiry</a>
    </div>
  </div>;
}
