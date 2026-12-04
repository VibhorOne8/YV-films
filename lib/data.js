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
