import type { Metadata } from 'next';
import Image from 'next/image';
import { EditorialFooter, EditorialHeader } from '@/components/editorial-header';
import { FounderProfileLink } from '@/components/founder-profile-link';
import { Arrow } from '@/components/icons';
import { waterSource } from '@/content/water';
import { asset, sitePath } from '@/lib/assets';
import '../editorial.css';

export const metadata: Metadata = { title: 'The People Behind the Water — TJP Aquifer', description: 'The publicly documented story of founder Phomello Maluleke and TJP Aquifer in Hammanskraal.' };

export default function AboutPage() {
  return <div className="editorial-page about-page">
    <EditorialHeader />
    <main id="editorial-main" tabIndex={-1}>
      <section className="editorial-hero about-hero" aria-labelledby="about-title">
        <div className="shell editorial-hero-inner">
          <p className="eyebrow"><i /> The Fluid Experience / About</p>
          <h1 id="about-title">The people<br />behind <em>the water.</em></h1>
          <p className="editorial-deck">Phomello Maluleke started TJP Aquifer in Hammanskraal. Her story begins with a practical question: how could a local business make drinking water easier to access?</p>
          <a className="text-link" href="#founder-story">Read the founder story <Arrow down /></a>
        </div>
      </section>
      <section id="founder-story" className="shell editorial-section founder-story" aria-labelledby="founder-title">
        <div><p className="eyebrow"><i /> The founder</p><h2 id="founder-title">Phomello Maluleke.</h2></div>
        <div className="editorial-prose">
          <p>In a <a href={waterSource}>2026 interview with Vutivi</a>, Maluleke describes starting TJP Aquifer in September 2024 in response to water scarcity in her community. The report describes the business in Hammanskraal, north of Pretoria, serving households, businesses and events.</p>
          <p>Getting started took more than finding customers. Maluleke describes securing equipment, tanks and pumps, paying for electricity and water testing, and earning customers’ trust. These are the practical questions the <a href={sitePath('/startup/')}>Business Startup Studio</a> helps aspiring operators explore.</p>
          <p>Maluleke told Vutivi she wants to reach more people and create steady work for young people in her community. Those are ambitions she shared in the interview, not milestones the site claims have already been reached.</p>
        </div>
      </section>
      <section className="shell editorial-section founder-story" aria-labelledby="activities-title">
        <figure className="editorial-figure"><Image src={asset('pillars/pillar-water.webp')} width={1672} height={941} alt="Clear unlabelled bottles on wet basalt" /><figcaption>Concept illustration from The Fluid Experience. No product sizes or labels are shown.</figcaption></figure>
        <div className="editorial-prose"><h2 id="activities-title">The work behind each bottle.</h2>
          <p>Vutivi reports bottled drinking water, refills and custom-branded bottles for functions. The <a href={sitePath('/water/')}>Water experience</a> separates these reported activities from unconfirmed pack sizes, supply terms and delivery coverage.</p>
          <p>Explore how a <a href={sitePath('/purification/')}>representative treatment system</a> works. The explorer is educational and does not depict an installation verified to be used or supplied by TJP Aquifer.</p>
        </div>
      </section>
      <section className="shell editorial-section editorial-prose" aria-labelledby="media-title">
        <h2 id="media-title">In the press.</h2>
        <a className="text-link" href={waterSource}>Vutivi: Water entrepreneur restoring dignity through local innovation <Arrow /></a>
        <p>Reported by Mpho Maduana, 10 September 2026.</p>
        <FounderProfileLink />
      </section>
    </main>
    <EditorialFooter current="/about/" />
  </div>;
}
