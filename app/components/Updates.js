'use client';
import { useState } from 'react';

const TABS = [['all', 'All'], ['news', 'News'], ['film_update', 'Film updates'], ['event', 'Events']];

export default function Updates({ posts }) {
  const [tab, setTab] = useState('all');
  if (!posts.length) return null;
  const shown = posts.filter((p) => tab === 'all' || p.kind === tab);
  const present = TABS.filter(([k]) => k === 'all' || posts.some((p) => p.kind === k));
  return (
    <>
      {present.length > 2 && (
        <div role="group" aria-label="Filter updates" style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {present.map(([k, label]) => (
            <button key={k} type="button" className="btn tab" aria-pressed={tab === k} onClick={() => setTab(k)}>{label}</button>
          ))}
        </div>
      )}
      <div className="news">
        {shown.map((p) => (
          <article key={p.id}>
            {p.image_url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.image_url} alt="" loading="lazy" />
            )}
            <p className="eyebrow-m">{p.label}</p>
            <h3>{p.title}</h3>
            {p.location && <p className="eyebrow-m">{p.location}</p>}
            {p.body && <p className="t">{p.body}</p>}
            {p.link_url && (
              <a className="more" href={p.link_url} target="_blank" rel="noopener noreferrer">Read more →</a>
            )}
          </article>
        ))}
      </div>
    </>
  );
}
