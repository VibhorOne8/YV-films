import { revalidatePath } from 'next/cache';
import { query, ensure } from '@/lib/db';
import { cleanFilm } from '@/lib/validate';
import { json, guard, fail, parseId, removeBlobs } from '@/lib/api';

export const dynamic = 'force-dynamic';

export async function PATCH(request, { params }) {
  const denied = await guard();
  if (denied) return denied;
  try {
    const id = parseId((await params).id);
    if (!id) return json({ error: 'Invalid id.' }, 400);
    await ensure();
    const before = (await query('SELECT * FROM films WHERE id = $1', [id]))[0];
    if (!before) return json({ error: 'Film not found.' }, 404);
    const f = cleanFilm(await request.json());
    const rows = await query(
      `UPDATE films SET kind = $1, title = $2, status = $3, year = $4, language = $5, duration = $6,
         synopsis = $7, director = $8, producer = $9, poster_url = $10, trailer_url = $11
       WHERE id = $12 RETURNING *`,
      [f.kind, f.title, f.status, f.year, f.language, f.duration, f.synopsis, f.director, f.producer, f.poster_url, f.trailer_url, id],
    );
    // Remove files that were replaced.
    await removeBlobs([
      before.poster_url !== f.poster_url ? before.poster_url : '',
      before.trailer_url !== f.trailer_url ? before.trailer_url : '',
    ]);
    revalidatePath('/');
    return json(rows[0]);
  } catch (error) {
    return fail(error);
  }
}

export async function DELETE(_request, { params }) {
  const denied = await guard();
  if (denied) return denied;
  try {
    const id = parseId((await params).id);
    if (!id) return json({ error: 'Invalid id.' }, 400);
    await ensure();
    const rows = await query('DELETE FROM films WHERE id = $1 RETURNING *', [id]);
    if (!rows[0]) return json({ error: 'Film not found.' }, 404);
    await removeBlobs([rows[0].poster_url, rows[0].trailer_url]);
    revalidatePath('/');
    return json({ ok: true });
  } catch (error) {
    return fail(error);
  }
}
