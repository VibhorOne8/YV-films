import { revalidatePath } from 'next/cache';
import { query, ensure } from '@/lib/db';
import { RESOURCES, clean } from '@/lib/resources';
import { json, guard, fail, parseId, removeFiles } from '@/lib/api';

export const dynamic = 'force-dynamic';

async function load(params) {
  const { resource, id } = await params;
  const spec = RESOURCES[resource];
  const num = parseId(id);
  if (!spec || !num) return { error: json({ error: 'Not found.' }, 404) };
  await ensure();
  const before = (await query(`SELECT * FROM ${spec.table} WHERE id = $1`, [num]))[0];
  if (!before) return { error: json({ error: 'Not found.' }, 404) };
  return { spec, id: num, before };
}

export async function PATCH(request, { params }) {
  const denied = await guard();
  if (denied) return denied;
  try {
    const { error, spec, id, before } = await load(params);
    if (error) return error;
    const data = clean(spec, await request.json());
    const keys = Object.keys(data);
    const rows = await query(
      `UPDATE ${spec.table} SET ${keys.map((k, i) => `${k} = $${i + 1}`).join(', ')} WHERE id = $${keys.length + 1} RETURNING *`,
      [...keys.map((k) => data[k]), id],
    );
    await removeFiles(spec.files.filter((f) => before[f] !== data[f]).map((f) => before[f]));
    revalidatePath('/');
    return json(rows[0]);
  } catch (e) {
    return fail(e);
  }
}

export async function DELETE(_request, { params }) {
  const denied = await guard();
  if (denied) return denied;
  try {
    const { error, spec, id, before } = await load(params);
    if (error) return error;
    await query(`DELETE FROM ${spec.table} WHERE id = $1`, [id]);
    await removeFiles(spec.files.map((f) => before[f]));
    revalidatePath('/');
    return json({ ok: true });
  } catch (e) {
    return fail(e);
  }
}
