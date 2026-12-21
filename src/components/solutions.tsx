import Image from 'next/image';
import { company, pillars } from '@/content/editorial';
import { asset, sitePath } from '@/lib/assets';
import { Arrow } from './icons';
import { Wordmark } from './navigation';

export function Solutions() {
  return <section id="solutions" className="solutions" aria-labelledby="solutions-title" tabIndex={-1}>
    <div className="shell">
      <div className="chapter-rule"><span>05 / THE POSSIBILITIES</span><span>FOUR WAYS IN</span></div>
      <div className="solutions-intro">
        <h2 id="solutions-title">Water opens<br /><em>possibilities.</em></h2>
        <p className="chapter-copy">Four ways to explore water: as an everyday essential, a technology, a business and a subject worth learning about.</p>
      </div>
      <nav className="pillar-nav" aria-label="Solutions">
        {pillars.map((item) => <a key={item.id} href={`#${item.id}`}>{item.title} <Arrow down /></a>)}
      </nav>
      {pillars.map((item) => <article className="pillar" id={item.id} key={item.id} tabIndex={-1}>
        <div className="editorial-image">
          <Image src={asset(`pillars/pillar-${item.asset}.webp`)} alt={item.alt} width={1672} height={941} />
        </div>
        <div className="pillar-caption">
          <p className="eyebrow"><i /> FIELD NOTES / {item.folio}</p>
          <h3>{item.title}</h3>
          <p>{item.body}</p>
          {item.id === 'water' && <a href={sitePath('/water/')} className="text-link">Explore water products and supply <Arrow /></a>}
          {item.id === 'startup' && <a href={sitePath('/startup/')} className="text-link">Open the Water Business Startup Studio <Arrow /></a>}
          {item.id === 'learning' && <a href={sitePath('/learning/')} className="text-link">Open the Learning Hub <Arrow /></a>}
        </div>
      </article>)}
    </div>
  </section>;
}

export function Footer() {
  return <footer className="site-footer">
    <div className="shell">
      <div className="chapter-rule"><span>TJP AQUIFER</span><span>THE FLUID EXPERIENCE</span></div>
      <div className="footer-layout">
        <div id="about" tabIndex={-1}><h2>About the experience</h2><p>A cinematic introduction to TJP Aquifer and the possibilities of water. Product and system imagery is illustrative.</p>
          <a className="text-link" href={sitePath('/about/')}>Meet the people behind the water <Arrow /></a></div>
        <div id="contact" tabIndex={-1}><h2>Contact</h2>{company.contactHref
          ? <a className="text-link" href={company.contactHref}>Contact TJP Aquifer <Arrow /></a>
          : <p>No direct business contact has been verified. You can still prepare a brief to copy and keep.</p>}
          <a className="text-link" href={sitePath('/contact/')}>Contact and local enquiries <Arrow /></a></div>
      </div>
      <div className="footer-end"><Wordmark /><span className="folio-label">FRANKD-UX / WEBSITE 007</span></div>
    </div>
  </footer>;
}
