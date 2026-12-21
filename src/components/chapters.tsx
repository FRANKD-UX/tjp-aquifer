import Image from 'next/image';
import { asset, sitePath } from '@/lib/assets';
import { Arrow } from './icons';

export function DepthChapters() {
  return <>
    <section id="details" className="stage-chapter detail" aria-labelledby="detail-title" tabIndex={-1}>
      <div className="shell chapter-shell">
        <p className="eyebrow"><i /> 02 / THE DETAILS</p>
        <h2 id="detail-title">Every drop.<br /><em>A possibility.</em></h2>
        <p className="chapter-copy">Look a little closer. In the smallest details, there’s a bigger story about how we use, treat and think about water.</p>
        <a className="text-link" href="#depth">Beneath the surface <Arrow down /></a>
      </div>
    </section>
    <section id="depth" className="stage-chapter depth" aria-labelledby="depth-title" tabIndex={-1}>
      <div className="shell chapter-shell">
        <p className="eyebrow"><i /> 03 / BENEATH THE SURFACE</p>
        <h2 id="depth-title">Purity begins<br /><em>beneath the surface.</em></h2>
        <p className="chapter-copy">What happens before water reaches us? Go beneath the surface to explore the ideas and systems behind purification.</p>
        <a className="text-link" href="#purification">Into the science <Arrow down /></a>
      </div>
    </section>
  </>;
}

export function Science() {
  return <section id="purification" className="science" aria-labelledby="science-title" tabIndex={-1}>
    <div className="shell">
      <div className="chapter-rule"><span>04 / THE SCIENCE</span><span>TECHNOLOGY & TREATMENT</span></div>
      <div className="science-layout">
        <div>
          <p className="eyebrow"><i /> WATER TECHNOLOGY</p>
          <h2 id="science-title">The science of<br /><em>better water.</em></h2>
          <p className="chapter-copy">There’s a system behind every step. Explore how equipment, processes and day-to-day needs shape a water treatment plan.</p>
          <a className="text-link" href="#systems">Explore purification systems <Arrow /></a>
          <a className="text-link" href={sitePath('/purification/')}>Open the interactive purification explorer <Arrow /></a>
        </div>
        <figure>
          <div className="editorial-image">
            <Image src={asset('pillars/pillar-systems.webp')} alt="Concept illustration of purification vessels, gauges and steel piping" width={1672} height={941} />
          </div>
          <figcaption className="folio-label">FIG. 01 <span /> PURIFICATION SYSTEM / CONCEPT IMAGE</figcaption>
        </figure>
      </div>
    </div>
  </section>;
}
