'use client';
import { useState } from 'react';
import { Poster, meta } from './ui';

const TABS = ['All', 'Released', 'Post-production', 'Upcoming'];

export default function ShortFilms({ films }) {
  const [tab, setTab] = useState('All');
  const shown = films.filter((f) => tab === 'All' || f.status === tab);
  return (
    <>
      <div className="head-row">
        <div className="head"><p className="eyebrow">Our work</p><h2 className="h2">Short films</h2></div>
        <div role="group" aria-label="Filter films by status" style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {TABS.map((t) => (
            <button key={t} type="button" className="btn tab" aria-pressed={tab === t} onClick={() => setTab(t)}>{t}</button>
          ))}
        </div>
      </div>
      {shown.length ? (
        <div className="films">
          {shown.map((f) => (
            <article className="film" key={f.id}>
              <Poster film={f} />
              <h3>{f.title}</h3>
              {meta(f) && <p className="eyebrow-m">{meta(f)}</p>}
              {f.synopsis && <p className="s">{f.synopsis}</p>}
              {f.trailer_url && (
                <a className="more" href={f.trailer_url} target="_blank" rel="noopener noreferrer">
                  {f.status === 'Released' ? 'Watch film' : 'View teaser'} →
                </a>
              )}
            </article>
          ))}
        </div>
      ) : (
        <p className="empty">{films.length ? 'No films in this group yet.' : 'Short films will appear here soon.'}</p>
      )}
    </>
  );
}
