import { InputError } from './validate';

// What can be edited from the admin besides films and media. Only the fields listed here are ever saved.
const str = (max, req = false) => ({ type: 'str', max, req });
const image = { type: 'image' };
const link = { type: 'link' };

export const RESOURCES = {
  people: {
    table: 'people',
    order: 'position ASC, id ASC',
    fields: {
      grp: { type: 'enum', values: ['team', 'cast', 'crew'], req: true },
      name: str(120, true),
      role: str(120),
      photo_url: image,
      position: { type: 'int' },
    },
    files: ['photo_url'],
  },
  posts: {
    table: 'posts',
    order: "COALESCE(NULLIF(post_date, ''), to_char(created_at, 'YYYY-MM-DD')) DESC, id DESC",
    fields: {
      kind: { type: 'enum', values: ['news', 'film_update', 'event'], req: true },
      title: str(200, true),
      body: str(4000),
      post_date: { type: 'date' },
      location: str(160),
      image_url: image,
      link_url: link,
    },
    files: ['image_url'],
  },
  announcements: {
    table: 'announcements',
    order: 'active DESC, id DESC',
    fields: {
      title: str(200, true),
      lead: str(500),
      credits: str(1000),
      tag: str(160),
      image_url: image,
      link_url: link,
      active: { type: 'bool' },
    },
    files: ['image_url'],
  },
};

export const SETTING_KEYS = {
  director: 160, profile: 4000, vision: 1500, focus: 1500, location: 300, credits: 2000, info: 2000,
};

const clip = (v, max) => String(v ?? '').trim().slice(0, max);

export function clean(spec, body) {
  const out = {};
  for (const [key, f] of Object.entries(spec.fields)) {
    const raw = body?.[key];
    switch (f.type) {
      case 'str': {
        const v = clip(raw, f.max);
        if (f.req && !v) throw new InputError(`${key.replace(/_/g, ' ')} is required.`);
        out[key] = v;
        break;
      }
      case 'enum':
        if (!f.values.includes(raw)) throw new InputError(`Invalid ${key}.`);
        out[key] = raw;
        break;
      case 'link':
      case 'image': {
        const v = clip(raw, 2000);
        const ok = /^https?:\/\//i.test(v) || (f.type === 'image' && /^\/[^/]/.test(v));
        if (v && !ok) throw new InputError('Links must start with http:// or https://');
        out[key] = v;
        break;
      }
      case 'date': {
        const v = clip(raw, 10);
        if (v && !/^\d{4}-\d{2}-\d{2}$/.test(v)) throw new InputError('Date must look like 2026-12-31.');
        out[key] = v;
        break;
      }
      case 'int': {
        const n = Number.parseInt(raw, 10);
        out[key] = Number.isFinite(n) ? Math.max(-9999, Math.min(9999, n)) : 0;
        break;
      }
      case 'bool':
        out[key] = raw === undefined ? true : raw === true || raw === 'true';
        break;
      default:
    }
  }
  return out;
}
