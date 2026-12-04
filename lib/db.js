import pg from 'pg';

const url = process.env.DATABASE_URL || process.env.POSTGRES_URL || '';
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
    g.__yvPool = new pg.Pool({ connectionString: url, max: 5, idleTimeoutMillis: 10000 });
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

// Creates the tables on first use. Safe to call on every request.
export function ensure() {
  if (!g.__yvReady) {
    g.__yvReady = (async () => {
      await query(FILMS);
      await query(MEDIA);
    })().catch((e) => {
      g.__yvReady = null;
      throw e;
    });
  }
  return g.__yvReady;
}
