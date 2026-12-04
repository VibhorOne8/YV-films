'use client';
import { useState } from 'react';
import { isFile, ytThumb } from '@/lib/media';

const TABS = ['All', 'Stills', 'Behind the scenes', 'Videos'];

function Play() {
  return (
    <svg className="play" width="52" height="52" viewBox="0 0 52 52" aria-hidden="true">
      <circle cx="26" cy="26" r="25" fill="rgba(13,13,18,.55)" stroke="#F4F4F6" strokeWidth="1.5" />
      <polygon points="22,17 36,26 22,35" fill="#F4F4F6" />
    </svg>
  );
}

function Thumb({ m }) {
  if (!m.url) return <div className="thumb"><span className="eyebrow-m">{m.type === 'video' ? 'Video' : 'Image'}</span></div>;
  if (m.type === 'photo') {
    return (
      <div className="thumb">
        <a className="cover" href={m.url} target="_blank" rel="noopener noreferrer" aria-label={`Open photo ${m.caption || m.project}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={m.url} alt={m.caption || m.project || 'Photo'} loading="lazy" />
        </a>
      </div>
    );
  }
  if (isFile(m.url)) {
    return (
      <div className="thumb">
        <video controls preload="metadata" playsInline poster={m.thumb_url || undefined} src={m.thumb_url ? m.url : `${m.url}#t=0.1`} />
      </div>
    );
  }
  const img = m.thumb_url || ytThumb(m.url);
  return (
    <div className="thumb">
      <a className="cover" href={m.url} target="_blank" rel="noopener noreferrer" aria-label={`Watch video ${m.caption || m.project}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {img && <img src={img} alt="" loading="lazy" />}
        <Play />
      </a>
    </div>
  );
}

export default function Gallery({ items }) {
  const [tab, setTab] = useState('All');
  const shown = items.filter((m) => tab === 'All' || m.category === tab);
  return (
    <>
      <div className="head-row">
        <div className="head"><p className="eyebrow">Photos and videos</p><h2 className="h2">Gallery</h2></div>
        <div role="group" aria-label="Filter gallery by type" style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {TABS.map((t) => (
            <button key={t} type="button" className="btn tab" aria-pressed={tab === t} onClick={() => setTab(t)}>{t}</button>
          ))}
        </div>
      </div>
      {shown.length ? (
        <div className="media">
          {shown.map((m) => (
            <figure key={m.id}>
              <Thumb m={m} />
              <figcaption>
                <span>{m.caption || m.project || ' '}</span>
                <span>{m.category}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      ) : (
        <p className="empty">{items.length ? 'Nothing in this group yet.' : 'Photos and videos will appear here soon.'}</p>
      )}
    </>
  );
}
