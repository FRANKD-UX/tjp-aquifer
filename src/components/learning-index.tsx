'use client';

import { useRef, useState } from 'react';
import { sitePath } from '@/lib/assets';
import { Arrow } from './icons';

type Entry = { slug: string; category: string; title: string; summary: string; topics: string; minutes: number };

export function LearningIndex({ entries, categories }: { entries: Entry[]; categories: string[] }) {
  const [category, setCategory] = useState('');
  const [query, setQuery] = useState('');
  const search = useRef<HTMLInputElement>(null);
  const words = query.trim().toLocaleLowerCase('en-ZA').split(/\s+/).filter(Boolean);
  const matches = entries.filter((entry) => {
    if (category && entry.category !== category) return false;
    const content = `${entry.title} ${entry.category} ${entry.summary} ${entry.topics}`.toLocaleLowerCase('en-ZA');
    return words.every((word) => content.includes(word));
  });

  return <>
    <div className="learning-controls" aria-label="Filter articles">
      <div><label htmlFor="learning-search">Search titles and topics</label><input id="learning-search" ref={search} type="search" value={query} onChange={(event) => setQuery(event.currentTarget.value)} /></div>
      <div><label htmlFor="learning-category">Category</label><select id="learning-category" value={category} onChange={(event) => setCategory(event.currentTarget.value)}>
        <option value="">All categories</option>{categories.map((name) => <option key={name}>{name}</option>)}
      </select></div>
      {(query || category) && <button className="button button-secondary" type="button" onClick={() => { setQuery(''); setCategory(''); search.current?.focus(); }}>Clear filters</button>}
    </div>
    <p className="learning-count" role="status">{matches.length ? `${matches.length} ${matches.length === 1 ? 'article' : 'articles'}` : 'No matching articles. Try another topic or clear the filters.'}</p>
    <ul className="learning-list">{matches.map((entry) => <li key={entry.slug}>
      <p className="learning-topic">{entry.category} · {entry.minutes} min read</p>
      <h3><a href={sitePath(`/learning/${entry.slug}/`)}>{entry.title} <Arrow /></a></h3><p>{entry.summary}</p>
    </li>)}</ul>
  </>;
}
