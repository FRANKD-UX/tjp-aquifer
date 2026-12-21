import type { Metadata } from 'next';
import Image from 'next/image';
import { EditorialHeader } from '@/components/editorial-header';
import { articles, learningCategories } from '@/content/learning';
import { asset } from '@/lib/assets';
import '../editorial.css';

export const metadata: Metadata = { title: 'Learning Hub — TJP Aquifer', description: 'Explore sourced guides to water quality, treatment, business planning and responsible water management.' };

export default function LearningPage() {
  return <div className="editorial-page learning-page">
    <EditorialHeader />
    <main id="editorial-main" tabIndex={-1}>
      <section className="editorial-hero learning-hero" aria-labelledby="learning-title">
        <Image className="editorial-hero-image" src={asset('pillars/pillar-learning.webp')} width={1672} height={941} alt="" preload />
        <div className="shell editorial-hero-inner">
          <p className="eyebrow"><i /> The Fluid Experience / Learning</p>
          <h1 id="learning-title">Understand<br /><em>the water.</em></h1>
          <p className="editorial-deck">Practical reading on where water comes from, how treatment works, and the decisions behind using or selling it responsibly.</p>
        </div>
      </section>
      <section className="shell editorial-section" aria-labelledby="library-title">
        <h2 id="library-title">The reference shelf.</h2>
        <p className="editorial-deck">Short, sourced guides from The Fluid Experience. The hub is an editorial resource, not a training programme or an operating manual.</p>
        <ul className="learning-list">{articles.map((article) => <li key={article.slug}>
          <p className="learning-topic">{learningCategories[article.category].name}</p><h3>{article.title}</h3><p>{article.summary}</p>
        </li>)}</ul>
      </section>
    </main>
  </div>;
}
