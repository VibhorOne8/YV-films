import { revalidatePath } from 'next/cache';
import { query, ensure } from '@/lib/db';
import { RESOURCES, clean } from '@/lib/resources';
import { json, guard, fail } from '@/lib/api';

export const dynamic = 'force-dynamic';

export async function GET(request, { params }) {
  const denied = await guard();
  if (denied) return denied;
  try {
    const spec = RESOURCES[(await params).resource];
    if (!spec) return json({ error: 'Unknown list.' }, 404);
    await ensure();
    // Optional filters such as ?grp=cast,crew or ?kind=event, only on enum fields.
    const url = new URL(request.url);
    const where = [];
    const values = [];
    for (const [key, f] of Object.entries(spec.fields)) {
      const wanted = f.type === 'enum' ? url.searchParams.get(key) : null;
      if (wanted) {
        values.push(wanted.split(',').filter((v) => f.values.includes(v)));
        where.push(`${key} = ANY($${values.length}::text[])`);
      }
    }
    const rows = await query(`SELECT * FROM ${spec.table} ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY ${spec.order}`, values);
    return json(rows);
  } catch (error) {
    return fail(error);
  }
}

export async function POST(request, { params }) {
  const denied = await guard();
  if (denied) return denied;
  try {
    const spec = RESOURCES[(await params).resource];
    if (!spec) return json({ error: 'Unknown list.' }, 404);
    await ensure();
    const data = clean(spec, await request.json());
    const keys = Object.keys(data);
    const rows = await query(
      `INSERT INTO ${spec.table} (${keys.join(', ')}) VALUES (${keys.map((_, i) => `$${i + 1}`).join(', ')}) RETURNING *`,
      keys.map((k) => data[k]),
    );
    revalidatePath('/');
    return json(rows[0], 201);
  } catch (error) {
    return fail(error);
  }
}
