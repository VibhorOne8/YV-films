'use client';
import { useState } from 'react';
import { Poster, meta } from './ui';

const TABS = ['All', 'Released', 'Post-production', 'Upcoming'];

export default function Featured({ films }) {
  const [tab, setTab] = useState('All');
  const shown = films.filter((f) => tab === 'All' || f.status === tab);
  return (
    <>
      <div className="head-row">
        <div className="head"><p className="eyebrow">Spotlight</p><h2 className="h2">Featured films</h2></div>
        <div role="group" aria-label="Filter featured films by status" style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {TABS.map((t) => (
            <button key={t} type="button" className="btn tab" aria-pressed={tab === t} onClick={() => setTab(t)}>{t}</button>
          ))}
        </div>
      </div>
      {shown.length ? (
        <div className="feat">
          {shown.map((f) => (
            <article className="fcard" key={f.id}>
              <Poster film={f} />
              <div className="fbody">
                <p className="eyebrow">Featured film</p>
                <h3>{f.title}</h3>
                {meta(f) && <p className="eyebrow-m">{meta(f)}</p>}
                {f.synopsis && <p className="s">{f.synopsis}</p>}
                {(f.director || f.producer) && (
                  <p className="eyebrow-m">
                    {[f.director && `Directed by ${f.director}`, f.producer && `Produced by ${f.producer}`].filter(Boolean).join(' · ')}
                  </p>
                )}
                <div className="fbtns">
                  {f.trailer_url && (
                    <a className="btn btn-red" href={f.trailer_url} target="_blank" rel="noopener noreferrer">
                      {f.status === 'Released' ? 'Watch film' : 'Watch trailer'}
                    </a>
                  )}
                  <a className="btn btn-line" href="#crew">Cast &amp; crew</a>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="empty">{films.length ? 'No films in this group yet.' : 'Featured films will appear here soon.'}</p>
      )}
    </>
  );
}
