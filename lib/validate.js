export class InputError extends Error {}

const STATUSES = ['Released', 'Post-production', 'Upcoming'];
const PHOTO_CATEGORIES = ['Stills', 'Behind the scenes'];

const text = (value, max) => String(value ?? '').trim().slice(0, max);

function link(value) {
  const v = text(value, 2000);
  if (!v) return '';
  if (!/^https?:\/\//i.test(v)) throw new InputError('Links must start with http:// or https://');
  return v;
}

export function cleanFilm(body) {
  const kind = ['featured', 'short'].includes(body?.kind) ? body.kind : null;
  if (!kind) throw new InputError('Film type must be featured or short.');
  const title = text(body.title, 200);
  if (!title) throw new InputError('Title is required.');
  return {
    kind,
    title,
    status: STATUSES.includes(body.status) ? body.status : 'Released',
    year: text(body.year, 20),
    language: text(body.language, 60),
    duration: text(body.duration, 40),
    synopsis: text(body.synopsis, 2000),
    director: text(body.director, 120),
    producer: text(body.producer, 120),
    poster_url: link(body.poster_url),
    trailer_url: link(body.trailer_url),
  };
}

export function cleanMedia(body) {
  const type = ['photo', 'video'].includes(body?.type) ? body.type : null;
  if (!type) throw new InputError('Type must be photo or video.');
  const url = link(body.url);
  if (!url) throw new InputError('A file or link is required.');
  return {
    type,
    category: type === 'video' ? 'Videos' : PHOTO_CATEGORIES.includes(body.category) ? body.category : 'Stills',
    project: text(body.project, 200),
    caption: text(body.caption, 300),
    url,
    thumb_url: link(body.thumb_url),
  };
}

export function cleanMediaEdit(body) {
  return {
    category: PHOTO_CATEGORIES.includes(body?.category) ? body.category : null,
    project: text(body?.project, 200),
    caption: text(body?.caption, 300),
  };
}
