import type { Metadata } from 'next';
import Image from 'next/image';
import { Arrow, Mark } from '@/components/icons';
import { WaterBottleStudy } from '@/components/water-bottle-study';
import { WaterSupplyEnquiry } from '@/components/water-supply-enquiry';
import { waterSource } from '@/content/water';
import { asset, sitePath } from '@/lib/assets';
import './water.css';

export const metadata: Metadata = {
  title: 'Water Products & Supply — TJP Aquifer',
  description: 'Inspect the illustrative Aquifer bottle, explore reported water offerings and prepare a personal or bulk supply enquiry.',
};

export default function WaterPage() {
  return <div className="water-page">
    <a className="skip-link" href="#water-main">Skip to content</a>
    <header className="site-header">
      <div className="shell header-inner">
        <a className="wordmark" href={sitePath('/')} aria-label="TJP Aquifer home"><Mark /><span><strong>TJP</strong> AQUIFER</span></a>
        <a className="water-return" href={sitePath('/')}>The Fluid Experience <Arrow /></a>
      </div>
    </header>
    <main id="water-main" tabIndex={-1}>
      <section className="water-hero" aria-labelledby="water-title">
        <div className="water-hero-set" aria-hidden="true">
          <Image className="water-hero-backdrop" src={asset('hero/hero-background.webp')} alt="" width={1672} height={941} priority />
          <div className="water-hero-glint" />
          <Image className="water-hero-rock" src={asset('hero/hero-rock.webp')} alt="" width={1200} height={600} />
          <div className="water-hero-contact" />
          <Image className="water-hero-bottle" src={asset('hero/hero-bottle.webp')} alt="" width={800} height={1200} priority />
        </div>
        <div className="shell water-hero-inner">
          <div className="water-hero-copy">
            <p className="eyebrow"><i /> The Fluid Experience / Water products</p>
            <h1 id="water-title">Water for<br /><em>every occasion.</em></h1>
            <p className="chapter-copy">A closer look at bottled water, from a single bottle to planning supply for a business or event.</p>
            <div className="hero-actions">
              <a className="button button-primary" href="#bottle-study">Inspect the bottle <Arrow down /></a>
              <a className="button button-secondary" href="#supply-enquiry">Prepare an enquiry <Arrow /></a>
            </div>
          </div>
          <p className="folio-label water-hero-caption">Illustrative bottle / No capacity specified</p>
        </div>
      </section>

      <section className="shell water-section" id="bottle-study" aria-labelledby="bottle-study-title">
        <div className="chapter-rule"><span>01 / THE BOTTLE</span><span>FORM &amp; DETAIL</span></div>
        <h2 id="bottle-study-title">Made visible.</h2>
        <p className="water-lead">Inspect the unbranded bottle from The Fluid Experience. Its shape and finish are illustrative; there is no verified size or packaging catalogue to select from here.</p>
        <WaterBottleStudy />
      </section>

      <section className="shell water-section" id="supply" aria-labelledby="supply-title">
        <div className="chapter-rule"><span>02 / THE OFFERING</span><span>WATER &amp; SUPPLY</span></div>
        <div className="water-editorial">
          <div><h2 id="supply-title">Know what to ask.</h2>
            <p className="water-lead"><a href={waterSource}>Public reporting on TJP Aquifer</a> describes bottled drinking water in various sizes, refills, and custom-branded bottles for functions.</p></div>
          <div className="water-notes">
            <details open><summary>Bottled water and refills</summary><p>Exact sizes, pack counts and current availability have not been confirmed. You can specify a preference or leave it open.</p></details>
            <details><summary>Custom branding</summary><p>Custom-branded water has been reported for corporate and social functions. Use the brief to describe your idea; artwork, formats and lead times are not listed here.</p></details>
            <details><summary>Wholesale and distribution</summary><p>These are enquiry topics. Bulk programmes, delivery coverage and distribution terms have not been confirmed.</p></details>
          </div>
        </div>
      </section>

      <section className="shell water-section" id="supply-enquiry" aria-labelledby="supply-enquiry-title">
        <div className="chapter-rule"><span>03 / THE BRIEF</span><span>PERSONAL &amp; BULK ENQUIRIES</span></div>
        <h2 id="supply-enquiry-title">Plan your supply.</h2>
        <p className="water-lead">Prepare an enquiry for personal use, an event or a recurring supply need. Only the category is required; leave specifications open if you are still deciding.</p>
        <WaterSupplyEnquiry />
      </section>
    </main>
    <footer className="shell water-footer">
      <div className="chapter-rule"><span>TJP AQUIFER</span><span>CONTINUE THE EXPERIENCE</span></div>
      <nav aria-label="Related experiences">
        <a className="text-link" href={sitePath('/purification/')}>Purification Explorer <Arrow /></a>
        <a className="text-link" href={sitePath('/purification/#consultation')}>Water treatment consultation <Arrow /></a>
        <a className="text-link" href={sitePath('/#startup')}>Business Startup chapter <Arrow /></a>
        <a className="text-link" href={sitePath('/startup/')}>Water Business Startup Studio <Arrow /></a>
        <a className="text-link" href={sitePath('/learning/packaging-and-recovery/')}>Read about packaging and recovery <Arrow /></a>
        <a className="text-link" href={sitePath('/')}>Back to The Fluid Experience <Arrow /></a>
      </nav>
    </footer>
  </div>;
}
