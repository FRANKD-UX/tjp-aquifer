import type { Metadata } from 'next';
import Image from 'next/image';
import { Arrow, Mark } from '@/components/icons';
import { PurificationExplorer } from '@/components/purification-explorer';
import { ComponentFacts } from '@/components/purification-component';
import { PurificationEnquiry } from '@/components/purification-enquiry';
import { componentIds, components, faqs, stages } from '@/content/purification';
import { asset, sitePath } from '@/lib/assets';
import './purification.css';

export const metadata: Metadata = {
  title: 'Purification Explorer — TJP Aquifer',
  description: 'Follow water through a representative commercial reverse-osmosis system, from pretreatment to two separate outlets.',
};

export default function PurificationPage() {
  return <div className="purification-page">
    <a className="skip-link" href="#purification-main">Skip to content</a>
    <header className="site-header">
      <div className="shell header-inner">
        <a className="wordmark" href={sitePath('/')} aria-label="TJP Aquifer home"><Mark /><span><strong>TJP</strong> AQUIFER</span></a>
        <a className="purification-return" href={sitePath('/')}>The Fluid Experience <Arrow /></a>
      </div>
    </header>
    <main id="purification-main" tabIndex={-1}>
      <section className="purification-hero" aria-labelledby="purification-title">
        <Image className="purification-hero-image" src={asset('pillars/pillar-systems.webp')} alt="" width={1672} height={941} priority />
        <div className="shell purification-hero-copy">
          <p className="eyebrow"><i /> The Fluid Experience / Purification</p>
          <h1 id="purification-title">The Science of<br /><em>Better Water.</em></h1>
          <p className="chapter-copy">Follow water through a representative commercial reverse-osmosis system. See what each part does and why the water leaves in two streams.</p>
          <a className="button button-primary" href="#explorer">Enter the explorer <Arrow down /></a>
        </div>
        <p className="purification-image-credit folio-label">Industrial concept illustration</p>
      </section>

      <section className="shell purification-section" id="explorer" aria-labelledby="explorer-title">
        <div className="chapter-rule"><span>01 / THE SYSTEM</span><span>COMMERCIAL REVERSE OSMOSIS</span></div>
        <h2 id="explorer-title">Inside the system.</h2>
        <p className="purification-lead">An educational model based on the Watts LC-40 two-vessel layout. It does not represent equipment verified to be made, supplied or installed by TJP Aquifer.</p>
        <PurificationExplorer />
      </section>

      <section className="shell purification-section" id="treatment" aria-labelledby="treatment-title">
        <div className="chapter-rule"><span>02 / THE PROCESS</span><span>FROM FEED TO SEPARATION</span></div>
        <h2 id="treatment-title">Follow the water.</h2>
        <ol className="purification-stages">{stages.map((stage) => <li key={stage.name}><h3>{stage.name}</h3><p>{stage.description}</p></li>)}</ol>
        <a className="text-link" href={sitePath('/learning/reverse-osmosis-two-streams/')}>Read why reverse osmosis makes two streams <Arrow /></a>
      </section>

      <section className="shell purification-section" id="equipment" aria-labelledby="equipment-title">
        <div className="chapter-rule"><span>03 / THE EQUIPMENT</span><span>COMPONENT DIRECTORY</span></div>
        <h2 id="equipment-title">Every part has a role.</h2>
        <div className="purification-directory">{componentIds.map((id) => <details key={id}><summary>{components[id].name}</summary><ComponentFacts id={id} /></details>)}</div>
      </section>

      <section className="shell purification-section" id="consultation" aria-labelledby="consultation-title">
        <div className="chapter-rule"><span>04 / NEXT STEPS</span><span>WATER TREATMENT CONSULTATION</span></div>
        <h2 id="consultation-title">Start with your water.</h2>
        <p className="purification-lead">Prepare a short brief for a water treatment consultation. No business contact channel has been confirmed, so this page prepares a copyable summary in your browser only.</p>
        <PurificationEnquiry />
        <a className="text-link purification-supply-link" href={sitePath('/water/#supply-enquiry')}>Planning bottled-water supply? <Arrow /></a>
      </section>

      <section className="shell purification-section" id="questions" aria-labelledby="questions-title">
        <div className="chapter-rule"><span>05 / THE QUESTIONS</span><span>FREQUENTLY ASKED</span></div>
        <h2 id="questions-title">Good to know.</h2>
        <div className="purification-directory">{faqs.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div>
      </section>
    </main>
    <footer className="shell purification-footer"><a className="text-link" href={sitePath('/')}>Back to The Fluid Experience <Arrow /></a></footer>
  </div>;
}
