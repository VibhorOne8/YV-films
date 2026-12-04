import Image from 'next/image';
import { SITE, SOCIALS } from '@/lib/site';

const P = {
  wa: [<path key="a" d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9l-5.05.9" />, <path key="b" d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />],
  ig: [<rect key="a" x="3" y="3" width="18" height="18" rx="5" />, <circle key="b" cx="12" cy="12" r="4" />, <path key="c" d="M17.5 6.5h.01" />],
  fb: [<path key="a" d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />],
  mail: [<rect key="a" x="3" y="5" width="18" height="14" rx="2" />, <path key="b" d="M3.5 7l8.5 6 8.5-6" />],
  pin: [<path key="a" d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" />, <circle key="b" cx="12" cy="10" r="2.5" />],
};

export function Icon({ name }) {
  return (
    <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
      {P[name]}
    </svg>
  );
}

export function Socials({ bare = false }) {
  return SOCIALS.filter((s) => s.url).map((s) => (
    <a key={s.key} className={`ic${bare ? ' bare' : ''}`} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.label}>
      <Icon name={s.key} />
    </a>
  ));
}

export function Logo() {
  return (
    <a className="logo" href="#top">
      <Image src="/logo.png" alt="YV Films logo" width={56} height={56} priority />
      <span>YV Films</span>
    </a>
  );
}

export function Header() {
  return (
    <header id="top">
      <div className="topbar">
        <div className="wrap">
          <div className="l">
            {SITE.email && (
              <a className="tl" href={`mailto:${SITE.email}`}>
                <Icon name="mail" />
                {SITE.email}
              </a>
            )}
            {SITE.phone && (
              <a className="tl" href={SITE.whatsappUrl || `tel:${SITE.phone.replace(/\s/g, '')}`} target="_blank" rel="noopener noreferrer">
                <Icon name="wa" />
                {SITE.phone}
              </a>
            )}
          </div>
          <div className="r">
            <Socials bare />
          </div>
        </div>
      </div>
      <div className="wrap main">
        <nav aria-label="Primary">
          <Logo />
          <div className="links">
            <a className="nl" href="#updates">News</a>
            <a className="nl" href="#featured">Featured</a>
            <a className="nl" href="#films">Short Films</a>
            <a className="nl" href="#gallery">Gallery</a>
            <a className="nl" href="#about">About</a>
            <a className="nl" href="#crew">Cast &amp; Crew</a>
            <a className="nl" href="#services">Services</a>
            <a className="nl" href="#investment">Investment</a>
            <a className="btn btn-red" href="#contact">Contact</a>
          </div>
        </nav>
        <div className="hero">
          <div className="hero-copy">
            <p className="eyebrow">Film production company</p>
            <h1>YV Films</h1>
            <p className="lede" style={{ color: 'var(--fg)', maxWidth: '50ch' }}>
              Discover our filmography, production news, exclusive behind the scenes media, talent roster, and partnership opportunities in one centralized hub.
            </p>
            <div className="hero-btns">
              <a className="btn btn-red" href="#featured">Explore films</a>
              <a className="btn btn-line" href="#gallery">View gallery</a>
            </div>
          </div>
          <div className="hero-logo">
            <Image src="/logo.png" alt="YV Films logo: a film camera above the YV mark" width={760} height={760} priority sizes="380px" />
          </div>
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer>
      <div className="wrap">
        <Logo />
        <div className="icons"><Socials /></div>
        <p>© {new Date().getFullYear()} YV Films</p>
      </div>
    </footer>
  );
}

export function Poster({ film }) {
  return (
    <div className="poster">
      {film.poster_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={film.poster_url} alt={`${film.title} poster`} loading="lazy" />
      ) : (
        <span className="eyebrow-m">Poster</span>
      )}
      <span className={`chip${film.status === 'Released' ? ' rel' : ''}`}>{film.status}</span>
    </div>
  );
}

export const meta = (f) => [f.year, f.language, f.duration].filter(Boolean).join(' · ');
