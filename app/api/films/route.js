import { revalidatePath } from 'next/cache';
import { query, ensure } from '@/lib/db';
import { cleanFilm } from '@/lib/validate';
import { json, guard, fail } from '@/lib/api';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const denied = await guard();
  if (denied) return denied;
  try {
    await ensure();
    const kind = new URL(request.url).searchParams.get('kind');
    const rows = kind
      ? await query('SELECT * FROM films WHERE kind = $1 ORDER BY position ASC, created_at DESC', [kind])
      : await query('SELECT * FROM films ORDER BY position ASC, created_at DESC');
    return json(rows);
  } catch (error) {
    return fail(error);
  }
}

export async function POST(request) {
  const denied = await guard();
  if (denied) return denied;
  try {
    await ensure();
    const f = cleanFilm(await request.json());
    const rows = await query(
      `INSERT INTO films (kind, title, status, year, language, duration, synopsis, director, producer, poster_url, trailer_url)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING *`,
      [f.kind, f.title, f.status, f.year, f.language, f.duration, f.synopsis, f.director, f.producer, f.poster_url, f.trailer_url],
    );
    revalidatePath('/');
    return json(rows[0], 201);
  } catch (error) {
    return fail(error);
  }
}
