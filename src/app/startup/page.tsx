import type { Metadata } from 'next';
import Image from 'next/image';
import { Arrow, Mark } from '@/components/icons';
import { StartupStudio } from '@/components/startup-studio';
import { startupSources } from '@/content/startup';
import { waterSource } from '@/content/water';
import { asset, sitePath } from '@/lib/assets';
import './startup.css';

export const metadata: Metadata = {
  title: 'Water Business Startup Studio — TJP Aquifer',
  description: 'An educational planning studio for water businesses in South Africa. Explore operating models, facilities, costs and practical next steps.',
};

export default function StartupPage() {
  return <div className="startup-page">
    <a className="skip-link" href="#startup-main">Skip to content</a>
    <header className="site-header">
      <div className="shell header-inner">
        <a className="wordmark" href={sitePath('/')} aria-label="TJP Aquifer home"><Mark /><span><strong>TJP</strong> AQUIFER</span></a>
        <a className="startup-return" href={sitePath('/')}>The Fluid Experience <Arrow /></a>
      </div>
    </header>
    <main id="startup-main" tabIndex={-1}>
      <section className="startup-hero" aria-labelledby="startup-title">
        <Image className="startup-hero-image" src={asset('pillars/pillar-startup.webp')} alt="" width={1672} height={941} preload />
        <div className="shell startup-hero-copy">
          <p className="eyebrow"><i /> The Fluid Experience / Startup Studio</p>
          <h1 id="startup-title">From a Drop<br /><em>to a Business.</em></h1>
          <p className="chapter-copy">Follow the decisions behind a water business: who you serve, what the operation needs, and what the numbers would have to support.</p>
          <div className="hero-actions">
            <a className="button button-primary" href="#studio">Enter the Startup Studio <Arrow down /></a>
            <a className="button button-secondary" href="#startup-sources">Read the South African guidance <Arrow /></a>
          </div>
        </div>
        <p className="startup-hero-caption folio-label">Field notes / Business planning</p>
      </section>

      <section className="shell startup-section startup-intro" aria-labelledby="startup-intro-title">
        <div><p className="eyebrow"><i /> THE STARTING POINT</p><h2 id="startup-intro-title">A business is more than a bottle.</h2></div>
        <div><p className="startup-lead"><a href={waterSource}>Public reporting from Hammanskraal</a> describes TJP Aquifer’s refill, bottled-water and custom-branded water activities, along with the practical costs of equipment, power and testing.</p>
          <p className="startup-lead">Use this studio to build your own plan. The examples are educational, not TJP Aquifer packages, franchise offers or promises of funding.</p></div>
      </section>

      <section id="studio" className="shell startup-section" aria-labelledby="studio-title">
        <div className="chapter-rule"><span>01 / THE STUDIO</span><span>MODEL · FACILITY · FINANCES · READINESS</span></div>
        <h2 id="studio-title">Plan the operation.</h2>
        <p className="startup-lead">Start with a business model. Each example shows a different way to serve customers, with its own operating needs and trade-offs.</p>
        <StartupStudio />
      </section>

      <section id="startup-sources" className="shell startup-section" aria-labelledby="startup-sources-title">
        <div className="chapter-rule"><span>02 / THE REFERENCES</span><span>SOUTH AFRICA</span></div>
        <h2 id="startup-sources-title">Know what to verify.</h2>
        <div className="startup-references">
          <article><h3>Food premises and transport</h3><p>Ask your local Environmental Health office how hygiene and Certificate of Acceptability requirements apply to your premises and activities.</p><a className="text-link" href={startupSources.hygiene}>Government Gazette: R638 <Arrow /></a></article>
          <article><h3>Packaged water and labels</h3><p>Confirm the packaged-water category and its applicable treatment and label rules before choosing a process or printing labels.</p><a className="text-link" href={startupSources.packaged}>Government Gazette: R718 <Arrow /></a><a className="text-link" href={startupSources.amendment}>R455 amendment <Arrow /></a></article>
          <article><h3>Source rights and testing</h3><p>Confirm whether taking water or discharging waste needs authorisation. Ask a laboratory which tests and sampling plan suit your source and product.</p><a className="text-link" href={startupSources.waterUse}>DWS: Water-use authorisations <Arrow /></a><a className="text-link" href={startupSources.testing}>SABS: Water testing <Arrow /></a></article>
          <article><h3>Business registration</h3><p>Review the registration path for your business structure. Company registration does not replace water-use or food-premises requirements.</p><a className="text-link" href={startupSources.registration}>CIPC: BizPortal <Arrow /></a></article>
        </div>
      </section>
    </main>
    <footer className="shell startup-footer">
      <div className="chapter-rule"><span>TJP AQUIFER</span><span>CONTINUE THE EXPERIENCE</span></div>
      <nav aria-label="Related experiences">
        <a className="text-link" href={sitePath('/purification/')}>Purification &amp; equipment <Arrow /></a>
        <a className="text-link" href={sitePath('/purification/#consultation')}>Prepare a treatment enquiry <Arrow /></a>
        <a className="text-link" href={sitePath('/water/#supply-enquiry')}>Prepare a water supply enquiry <Arrow /></a>
        <a className="text-link" href={sitePath('/learning/water-business-break-even/')}>Read the break-even guide <Arrow /></a>
        <a className="text-link" href={sitePath('/')}>Back to The Fluid Experience <Arrow /></a>
      </nav>
    </footer>
  </div>;
}
