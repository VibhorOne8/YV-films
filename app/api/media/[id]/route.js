import { revalidatePath } from 'next/cache';
import { query, ensure } from '@/lib/db';
import { cleanMediaEdit } from '@/lib/validate';
import { json, guard, fail, parseId, removeFiles } from '@/lib/api';

export const dynamic = 'force-dynamic';

export async function PATCH(request, { params }) {
  const denied = await guard();
  if (denied) return denied;
  try {
    const id = parseId((await params).id);
    if (!id) return json({ error: 'Invalid id.' }, 400);
    await ensure();
    const edit = cleanMediaEdit(await request.json());
    const rows = await query(
      `UPDATE media
       SET category = CASE WHEN type = 'photo' THEN COALESCE($1::text, category) ELSE category END,
           project = $2, caption = $3
       WHERE id = $4 RETURNING *`,
      [edit.category, edit.project, edit.caption, id],
    );
    if (!rows[0]) return json({ error: 'Item not found.' }, 404);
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
    const rows = await query('DELETE FROM media WHERE id = $1 RETURNING *', [id]);
    if (!rows[0]) return json({ error: 'Item not found.' }, 404);
    await removeFiles([rows[0].url, rows[0].thumb_url]);
    revalidatePath('/');
    return json({ ok: true });
  } catch (error) {
    return fail(error);
  }
}
