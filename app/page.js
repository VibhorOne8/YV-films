import { SITE } from '@/lib/site';
import Image from 'next/image';
import { NEWS, ABOUT, TEAM, SERVICES, ANNOUNCEMENT } from '@/lib/content';
import { getFilms, getMedia } from '@/lib/data';
import { initials } from '@/lib/media';
import { Header, Footer, Icon, Socials } from './components/ui';
import Featured from './components/Featured';
import ShortFilms from './components/ShortFilms';
import Gallery from './components/Gallery';
import Enquiry from './components/Enquiry';

export const revalidate = 60;

const col = { display: 'flex', flexDirection: 'column', gap: 44 };

export default async function Home() {
  const [{ films }, { media }] = await Promise.all([getFilms(), getMedia()]);
  const featured = films.filter((f) => f.kind === 'featured');
  const shorts = films.filter((f) => f.kind === 'short');

  return (
    <>
      <Header />
      <main>
        <section id="updates" className="band">
          <div className="wrap" style={{ paddingBlock: 88, display: 'flex', flexDirection: 'column', gap: 40 }}>
            <div className="head"><p className="eyebrow">News</p><h2 className="h2">Latest updates</h2></div>
            {ANNOUNCEMENT && (
              <article className="ann">
                <Image src={ANNOUNCEMENT.image} alt={ANNOUNCEMENT.alt} width={1080} height={1350} sizes="(max-width: 760px) 90vw, 360px" />
                <div className="ann-t">
                  <p className="eyebrow">Announcement</p>
                  <h3>{ANNOUNCEMENT.title}</h3>
                  <p className="l">{ANNOUNCEMENT.lead}</p>
                  <p className="m">{ANNOUNCEMENT.credits.map((c, i) => <span key={i}>{c}<br /></span>)}</p>
                  <p className="g">{ANNOUNCEMENT.tag}</p>
                </div>
              </article>
            )}
            <div className="news">
              {NEWS.map((n, i) => (
                <article key={i}>
                  <p className="eyebrow-m">{n.tag}</p>
                  <h3>{n.title}</h3>
                  <p className="t">{n.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="featured">
          <div className="wrap pad" style={col}>
            <div className="head"><p className="eyebrow">Spotlight</p><h2 className="h2">Featured films</h2></div>
            <Featured films={featured} />
          </div>
        </section>

        <section id="films" style={{ borderTop: '1px solid var(--line)' }}>
          <div className="wrap pad" style={col}><ShortFilms films={shorts} /></div>
        </section>

        <section id="gallery" className="band">
          <div className="wrap pad" style={col}><Gallery items={media} /></div>
        </section>

        <section id="about">
          <div className="wrap pad about">
            <div className="about-main">
              <div className="head"><p className="eyebrow">Company profile</p><h2 className="h2">Who we are</h2></div>
              <p className="lede" style={{ color: 'var(--fg)' }}>{ABOUT.profile}</p>
              <div className="pillars">
                <div><p className="eyebrow-m">Creative vision</p><p className="b">{ABOUT.vision}</p></div>
                <div><p className="eyebrow-m">Production focus</p><p className="b">{ABOUT.focus}</p></div>
              </div>
            </div>
            <aside className="details" aria-label="Production details">
              <p className="eyebrow">Production details</p>
              <dl>
                <div><dt className="eyebrow-m">Production company</dt><dd className="co">YV Films</dd></div>
                <div><dt className="eyebrow-m">Director</dt><dd>{ABOUT.director}</dd></div>
                <div><dt className="eyebrow-m">Official location</dt><dd>{ABOUT.location}</dd></div>
                <div><dt className="eyebrow-m">Production credits</dt><dd>{ABOUT.credits}</dd></div>
                <div><dt className="eyebrow-m">Official information</dt><dd>{ABOUT.info}</dd></div>
              </dl>
            </aside>
          </div>
        </section>

        <section id="crew" className="band">
          <div className="wrap pad" style={col}>
            <div className="head"><p className="eyebrow">Cast and crew</p><h2 className="h2">The people behind the films</h2></div>
            <div className="crew">
              <section>
                <h3>YV Films team</h3>
                <div className="tg">
                  {TEAM.map((n) => (
                    <div className="person" key={n}><div className="avatar">{initials(n)}</div><div><p>{n}</p></div></div>
                  ))}
                </div>
              </section>
            </div>
          </div>
        </section>

        <section id="services">
          <div className="wrap pad" style={col}>
            <div className="head"><p className="eyebrow">Filmmaking services</p><h2 className="h2">What we do</h2></div>
            <div className="svc">{SERVICES.map((s) => <p key={s}>{s}</p>)}</div>
          </div>
        </section>

        <section id="investment" className="band">
          <div className="wrap pad two">
            <div className="two-text">
              <div className="head"><p className="eyebrow">Investment opportunities</p><h2 className="h2">Partner with us</h2></div>
              <p className="lede">If you would like to discuss investment, co-production or a project partnership, send us an enquiry and the team at YV Films will reply by email.</p>
              <ol className="steps">
                <li><span>1</span>Fill in the enquiry form with your name, email and area of interest.</li>
                <li><span>2</span>Tell us briefly about your organisation and what you have in mind.</li>
                <li><span>3</span>We respond to your email to take the conversation forward.</li>
              </ol>
              <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, color: 'var(--mute)' }}>This website receives enquiries only. It does not take payments or make investment offers.</p>
            </div>
            <Enquiry email={SITE.email} mode="investment" />
          </div>
        </section>

        <section id="contact">
          <div className="wrap pad two">
            <div className="two-text" style={{ gap: 32 }}>
              <div className="head"><p className="eyebrow">Contact and inquiries</p><h2 className="h2">Get in touch</h2></div>
              <p className="lede">For audiences, cast and crew applicants, collaborators, service clients, media and anyone with a question.</p>
              <div className="col" style={{ gap: 20 }}>
                <div className="crow"><div className="ci"><Icon name="pin" /></div><div><p className="eyebrow-m">Contact person</p><p>{ABOUT.director}</p></div></div>
                {SITE.email && <div className="crow"><div className="ci"><Icon name="mail" /></div><div><p className="eyebrow-m">Email</p><p>{SITE.email}</p></div></div>}
                {SITE.phone && <div className="crow"><div className="ci"><Icon name="wa" /></div><div><p className="eyebrow-m">Phone / WhatsApp</p><p>{SITE.phone}</p></div></div>}
                {SITE.address && <div className="crow"><div className="ci"><Icon name="pin" /></div><div><p className="eyebrow-m">Address</p><p>{SITE.address}</p></div></div>}
              </div>
              <div className="col" style={{ gap: 12 }}>
                <p className="eyebrow-m">Message us or follow us</p>
                <div className="icons"><Socials /></div>
              </div>
            </div>
            <Enquiry email={SITE.email} mode="contact" />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
