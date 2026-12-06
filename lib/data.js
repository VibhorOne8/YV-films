import { query, ensure, dbConfigured } from '@/lib/db';

// Placeholders shown only while no database is connected, so the design can still be previewed.
const SAMPLE_FILMS = [
  { id: 's1', kind: 'featured', title: '[Featured film title 1]', status: 'Released', year: '[Year]', language: '[Language]', duration: '[Duration]', synopsis: '[Synopsis in three or four lines.]', director: '[Name]', producer: '[Name]', poster_url: '', trailer_url: '' },
  { id: 's2', kind: 'featured', title: '[Featured film title 2]', status: 'Upcoming', year: '[Year]', language: '[Language]', duration: '[Duration]', synopsis: '[Synopsis in three or four lines.]', director: '[Name]', producer: '[Name]', poster_url: '', trailer_url: '' },
  ...['Released', 'Released', 'Released', 'Post-production', 'Upcoming', 'Upcoming'].map((status, i) => ({
    id: `s${i + 3}`, kind: 'short', title: `[Short film title ${i + 1}]`, status, year: '[Year]', language: '[Language]', duration: '[Duration]', synopsis: '[Short synopsis in two lines.]', director: '', producer: '', poster_url: '', trailer_url: '',
  })),
];
const SAMPLE_MEDIA = [
  ['[Film title 1]', 'photo', 'Stills'], ['[Film title 1]', 'video', 'Videos'], ['[Film title 2]', 'photo', 'Behind the scenes'], ['[Film title 2]', 'photo', 'Stills'],
  ['[Film title 3]', 'video', 'Videos'], ['[Film title 3]', 'photo', 'Behind the scenes'],
].map(([project, type, category], i) => ({ id: `m${i}`, type, category, project, caption: '', url: '', thumb_url: '' }));

export async function getFilms() {
  if (!dbConfigured) return { films: SAMPLE_FILMS, sample: true };
  try {
    await ensure();
    return { films: await query('SELECT * FROM films ORDER BY position, created_at DESC, id DESC'), sample: false };
  } catch (e) {
    console.error('getFilms failed', e);
    return { films: [], sample: false };
  }
}

export async function getMedia() {
  if (!dbConfigured) return { media: SAMPLE_MEDIA, sample: true };
  try {
    await ensure();
    return { media: await query('SELECT * FROM media ORDER BY created_at DESC, id DESC'), sample: false };
  } catch (e) {
    console.error('getMedia failed', e);
    return { media: [], sample: false };
  }
}

const KIND_LABEL = { news: 'News', film_update: 'Film update', event: 'Event' };

function prettyDate(text, created) {
  const d = text ? new Date(`${text}T00:00:00`) : created ? new Date(created) : null;
  return d && !Number.isNaN(d.getTime()) ? d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
}

// Everything the home page shows that is not a film or a gallery item.
export async function getContent() {
  const { NEWS, ABOUT, TEAM, ANNOUNCEMENT } = await import('@/lib/content');
  if (!dbConfigured) {
    return {
      sample: true,
      announcements: ANNOUNCEMENT ? [{ id: 'a0', ...ANNOUNCEMENT, credits: ANNOUNCEMENT.credits.join('\n') }] : [],
      posts: NEWS.map((n, i) => ({ id: `n${i}`, kind: 'news', label: n.tag, title: n.title, body: n.text, location: '', image_url: '', link_url: '' })),
      people: TEAM.map((name, i) => ({ id: `t${i}`, grp: 'team', name, role: '', photo_url: '' })),
      about: { ...ABOUT },
    };
  }
  try {
    await ensure();
    const [people, posts, announcements, settings] = await Promise.all([
      query('SELECT * FROM people ORDER BY position ASC, id ASC'),
      query("SELECT * FROM posts ORDER BY COALESCE(NULLIF(post_date, ''), to_char(created_at, 'YYYY-MM-DD')) DESC, id DESC LIMIT 30"),
      query('SELECT * FROM announcements WHERE active ORDER BY id DESC'),
      query('SELECT key, value FROM settings'),
    ]);
    const about = Object.fromEntries(settings.map((r) => [r.key, r.value]));
    return {
      sample: false,
      announcements: announcements.map((a) => ({ ...a, created_at: undefined })),
      posts: posts.map((p) => ({
        id: p.id, kind: p.kind, title: p.title, body: p.body, location: p.location, image_url: p.image_url, link_url: p.link_url,
        label: [prettyDate(p.post_date, p.created_at), KIND_LABEL[p.kind]].filter(Boolean).join(' · '),
      })),
      people: people.map((p) => ({ id: p.id, grp: p.grp, name: p.name, role: p.role, photo_url: p.photo_url })),
      about,
    };
  } catch (e) {
    console.error('getContent failed', e);
    return { sample: false, announcements: [], posts: [], people: [], about: {} };
  }
}
