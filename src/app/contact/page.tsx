import type { Metadata } from 'next';
import { EditorialFooter, EditorialHeader } from '@/components/editorial-header';
import { FounderProfileLink } from '@/components/founder-profile-link';
import { Arrow } from '@/components/icons';
import { sitePath } from '@/lib/assets';
import '../editorial.css';

export const metadata: Metadata = { title: 'Contact & Enquiries — TJP Aquifer', description: 'Prepare a local water supply, treatment or startup enquiry brief.' };

const enquiryPaths = [
  { path: '/water/#supply-enquiry', name: 'Water supply', details: 'Personal orders, events, hospitality, bulk supply, wholesale and distribution requirements.', action: 'Prepare a water supply brief' },
  { path: '/purification/#consultation', name: 'Water treatment', details: 'Equipment, installation, maintenance or help clarifying a treatment requirement.', action: 'Prepare a treatment brief' },
  { path: '/startup/#startup-brief', name: 'Starting a water business', details: 'A structured planning brief for a conversation with a consultant or supplier.', action: 'Prepare a startup brief' },
] as const;

export default function ContactPage() {
  return <div className="editorial-page contact-page">
    <EditorialHeader />
    <main id="editorial-main" tabIndex={-1}>
      <section className="editorial-hero contact-hero" aria-labelledby="contact-title">
        <div className="shell editorial-hero-inner">
          <p className="eyebrow"><i /> The Fluid Experience / Enquiries</p>
          <h1 id="contact-title">Start with<br /><em>the details.</em></h1>
          <p className="editorial-deck">Choose an enquiry topic and prepare a brief to keep. A direct TJP Aquifer business email, phone or WhatsApp has not been verified. The tools do not send messages.</p>
        </div>
      </section>
      <section className="shell editorial-section" aria-labelledby="contact-topics-title">
        <h2 id="contact-topics-title">What are you planning?</h2>
        <ul className="learning-list">{enquiryPaths.map(({ path, name, details, action }) => <li key={path}>
          <h3>{name}</h3><p>{details}</p><a className="text-link" href={sitePath(path)}>{action} <Arrow /></a>
        </li>)}</ul>
      </section>
      <section className="shell editorial-section editorial-prose" aria-labelledby="contact-social-title">
        <h2 id="contact-social-title">Follow the founder.</h2>
        <p>The public profile uses the display name Prosper and identifies its owner as the founder of TJP Aquifer. It is a founder profile, not a verified company contact or ordering channel.</p>
        <FounderProfileLink />
      </section>
    </main>
    <EditorialFooter current="/contact/" />
  </div>;
}
