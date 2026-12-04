import { revalidatePath } from 'next/cache';
import { query, ensure } from '@/lib/db';
import { cleanMedia } from '@/lib/validate';
import { json, guard, fail } from '@/lib/api';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const denied = await guard();
  if (denied) return denied;
  try {
    await ensure();
    const type = new URL(request.url).searchParams.get('type');
    const rows = type
      ? await query('SELECT * FROM media WHERE type = $1 ORDER BY created_at DESC', [type])
      : await query('SELECT * FROM media ORDER BY created_at DESC');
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
    const m = cleanMedia(await request.json());
    const rows = await query(
      `INSERT INTO media (type, category, project, caption, url, thumb_url)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [m.type, m.category, m.project, m.caption, m.url, m.thumb_url],
    );
    revalidatePath('/');
    return json(rows[0], 201);
  } catch (error) {
    return fail(error);
  }
}
