import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { EditorialFooter, EditorialHeader } from '@/components/editorial-header';
import { Arrow } from '@/components/icons';
import { articleJourneys, articles, learningCategories, readingTime } from '@/content/learning';
import { asset, sitePath } from '@/lib/assets';
import '../../editorial.css';

type Props = { params: Promise<{ slug: string }> };
const findArticle = (slug: string) => articles.find((article) => article.slug === slug);
export const dynamicParams = false;

export function generateStaticParams() { return articles.map(({ slug }) => ({ slug })); }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = findArticle((await params).slug);
  return article ? { title: `${article.title} — TJP Aquifer`, description: article.summary } : {};
}

export default async function LearningArticle({ params }: Props) {
  const article = findArticle((await params).slug);
  if (!article) notFound();
  const category = learningCategories[article.category];
  const journey = articleJourneys[article.slug];
  const related = articles.filter(({ category, slug }) => category === article.category && slug !== article.slug);
  for (const entry of articles) if (related.length < 2 && entry !== article && !related.includes(entry)) related.push(entry);
  return <div className="editorial-page article-page">
    <EditorialHeader />
    <main id="editorial-main" tabIndex={-1}>
      <article>
        <header className="editorial-hero article-hero">
          <Image className="editorial-hero-image" src={asset(`pillars/pillar-${category.image}.webp`)} alt="" width={1672} height={941} preload />
          <div className="shell editorial-hero-inner">
            <a className="article-back" href={sitePath('/learning/')}><span aria-hidden="true">←</span> Learning Hub</a>
            <p className="eyebrow"><i /> {category.name} / {readingTime(article)} min read</p>
            <h1>{article.title}</h1><p className="editorial-deck">{article.summary}</p>
          </div>
        </header>
        <div className="shell editorial-section article-reading">
          <div className="editorial-prose">
            {article.sections.map(({ title, text }) => <section key={title}><h2>{title}</h2><p>{text}</p></section>)}
            <div className="article-journey"><a className="text-link" href={sitePath(journey.path)}>{journey.label} <Arrow /></a><p>{journey.description}</p></div>
          </div>
          <aside aria-label="Article sources and related reading">
            <h2 id="article-sources">Sources</h2>
            <ul>{article.sources.map(({ label, href }) => <li key={href}><a href={href}>{label}</a></li>)}</ul>
            <h2>Related reading</h2>
            <ul>{related.map(({ slug, title }) => <li key={slug}><a href={sitePath(`/learning/${slug}/`)}>{title} <Arrow /></a></li>)}</ul>
          </aside>
        </div>
      </article>
    </main>
    <EditorialFooter current="/learning/" />
  </div>;
}
