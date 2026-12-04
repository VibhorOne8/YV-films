import { Poster, meta } from './ui';

export default function Featured({ films }) {
  if (!films.length) return <p className="empty">Featured films will appear here soon.</p>;
  return (
    <div className="feat">
      {films.map((f) => (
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
  );
}
