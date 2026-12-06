import pg from 'pg';

// Works with a plain DATABASE_URL, or the POSTGRES_URL that the Supabase/Neon integrations add
// (with or without a custom prefix such as STORAGE_POSTGRES_URL).
const found = Object.keys(process.env).find((k) => /(^|_)POSTGRES_URL$/.test(k) && process.env[k]);
const raw = process.env.DATABASE_URL || process.env.POSTGRES_URL || (found ? process.env[found] : '') || '';
// Hosted databases such as Supabase use certificates that Node does not trust by default, so drop the
// sslmode flag from the address and ask for an encrypted connection explicitly.
const url = raw.replace(/([?&])sslmode=[^&]*&?/, '$1').replace(/[?&]$/, '');
const needsSsl = Boolean(raw) && !/localhost|127\.0\.0\.1/.test(raw);
const local = process.env.LOCAL_DB === '1';

export const dbConfigured = Boolean(url) || local;

const g = globalThis;

async function connection() {
  if (local) {
    if (!g.__yvLocal) {
      const { PGlite } = await import('@electric-sql/pglite');
      g.__yvLocal = new PGlite(process.env.LOCAL_DB_DIR || '.local-db');
      await g.__yvLocal.waitReady;
    }
    return g.__yvLocal;
  }
  if (!g.__yvPool) {
    g.__yvPool = new pg.Pool({ connectionString: url, max: 5, idleTimeoutMillis: 10000, ssl: needsSsl ? { rejectUnauthorized: false } : undefined });
  }
  return g.__yvPool;
}

export async function query(text, params = []) {
  const conn = await connection();
  const result = await conn.query(text, params);
  return result.rows;
}

const FILMS = `
CREATE TABLE IF NOT EXISTS films (
  id SERIAL PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('featured', 'short')),
  title TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Released',
  year TEXT NOT NULL DEFAULT '',
  language TEXT NOT NULL DEFAULT '',
  duration TEXT NOT NULL DEFAULT '',
  synopsis TEXT NOT NULL DEFAULT '',
  director TEXT NOT NULL DEFAULT '',
  producer TEXT NOT NULL DEFAULT '',
  poster_url TEXT NOT NULL DEFAULT '',
  trailer_url TEXT NOT NULL DEFAULT '',
  position INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
)`;

const MEDIA = `
CREATE TABLE IF NOT EXISTS media (
  id SERIAL PRIMARY KEY,
  type TEXT NOT NULL CHECK (type IN ('photo', 'video')),
  category TEXT NOT NULL,
  project TEXT NOT NULL DEFAULT '',
  caption TEXT NOT NULL DEFAULT '',
  url TEXT NOT NULL,
  thumb_url TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
)`;

const PEOPLE = `
CREATE TABLE IF NOT EXISTS people (
  id SERIAL PRIMARY KEY,
  grp TEXT NOT NULL CHECK (grp IN ('team', 'cast', 'crew')),
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT '',
  photo_url TEXT NOT NULL DEFAULT '',
  position INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
)`;

const POSTS = `
CREATE TABLE IF NOT EXISTS posts (
  id SERIAL PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('news', 'film_update', 'event')),
  title TEXT NOT NULL,
  body TEXT NOT NULL DEFAULT '',
  post_date TEXT NOT NULL DEFAULT '',
  location TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL DEFAULT '',
  link_url TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
)`;

const ANNOUNCEMENTS = `
CREATE TABLE IF NOT EXISTS announcements (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  lead TEXT NOT NULL DEFAULT '',
  credits TEXT NOT NULL DEFAULT '',
  tag TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL DEFAULT '',
  link_url TEXT NOT NULL DEFAULT '',
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
)`;

const SETTINGS = `CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL DEFAULT '')`;

// Fills in what the site already showed before this admin existed, once only. After that the admin owns it.
async function seed() {
  const first = await query(`INSERT INTO settings (key, value) VALUES ('seeded_v1', '1') ON CONFLICT (key) DO NOTHING RETURNING key`);
  if (!first.length) return;
  await query(
    `INSERT INTO announcements (title, lead, credits, tag, image_url) VALUES ($1, $2, $3, $4, $5)`,
    ['Production No. 1', 'We are coming up with our first ever feature film.', 'Written and directed by Yodhan Vijay\nProduced by YV Films & Association', 'On the mark to the shoot', '/production-no-1.jpg'],
  );
  const team = ['Prasan Raj', 'Rohith N S', 'Kiran Nagaraj', 'Parameshwar H C', 'Oliver Jayanth'];
  for (let i = 0; i < team.length; i += 1) await query(`INSERT INTO people (grp, name, position) VALUES ('team', $1, $2)`, [team[i], i + 1]);
  await query(`INSERT INTO settings (key, value) VALUES ('director', 'Yodhan Vijay') ON CONFLICT (key) DO NOTHING`);
}

// Creates the tables on first use. Safe to call on every request.
export function ensure() {
  if (!g.__yvReady) {
    g.__yvReady = (async () => {
      await query(FILMS);
      await query(MEDIA);
      await query(PEOPLE);
      await query(POSTS);
      await query(ANNOUNCEMENTS);
      await query(SETTINGS);
      await seed();
    })().catch((e) => {
      g.__yvReady = null;
      throw e;
    });
  }
  return g.__yvReady;
}
