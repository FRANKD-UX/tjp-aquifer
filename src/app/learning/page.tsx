import type { Metadata } from 'next';
import Image from 'next/image';
import { EditorialFooter, EditorialHeader } from '@/components/editorial-header';
import { LearningIndex } from '@/components/learning-index';
import { articles, learningCategories, readingTime } from '@/content/learning';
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
        <LearningIndex categories={Object.values(learningCategories).map(({ name }) => name)}
          entries={articles.map((article) => ({ slug: article.slug, title: article.title, summary: article.summary, topics: article.topics,
            category: learningCategories[article.category].name, minutes: readingTime(article) }))} />
      </section>
    </main>
    <EditorialFooter current="/learning/" />
  </div>;
}
