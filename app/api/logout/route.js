import { COOKIE } from '@/lib/auth';
import { json } from '@/lib/api';

export const dynamic = 'force-dynamic';

export async function POST() {
  const response = json({ ok: true });
  response.cookies.set(COOKIE, '', { path: '/', maxAge: 0 });
  return response;
}
