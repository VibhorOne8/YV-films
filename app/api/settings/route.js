import { revalidatePath } from 'next/cache';
import { query, ensure } from '@/lib/db';
import { SETTING_KEYS } from '@/lib/resources';
import { json, guard, fail } from '@/lib/api';

export const dynamic = 'force-dynamic';

export async function GET() {
  const denied = await guard();
  if (denied) return denied;
  try {
    await ensure();
    const rows = await query('SELECT key, value FROM settings');
    return json(Object.fromEntries(rows.filter((r) => r.key in SETTING_KEYS).map((r) => [r.key, r.value])));
  } catch (error) {
    return fail(error);
  }
}

// Saves the company profile text. Only the known keys are accepted.
export async function PUT(request) {
  const denied = await guard();
  if (denied) return denied;
  try {
    await ensure();
    const body = await request.json();
    for (const [key, max] of Object.entries(SETTING_KEYS)) {
      if (typeof body?.[key] !== 'string') continue;
      await query(
        'INSERT INTO settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value',
        [key, body[key].trim().slice(0, max)],
      );
    }
    revalidatePath('/');
    return json({ ok: true });
  } catch (error) {
    return fail(error);
  }
}
