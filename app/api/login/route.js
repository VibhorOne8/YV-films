import { adminConfigured, checkPassword, makeToken, COOKIE, cookieOptions } from '@/lib/auth';
import { json } from '@/lib/api';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  if (!adminConfigured()) {
    return json({ error: 'ADMIN_PASSWORD is not set on the server yet.' }, 503);
  }
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'Invalid request.' }, 400);
  }
  if (!checkPassword(body?.password)) {
    await new Promise((resolve) => setTimeout(resolve, 600));
    return json({ error: 'Incorrect password.' }, 401);
  }
  const response = json({ ok: true });
  response.cookies.set(COOKIE, makeToken(), cookieOptions);
  return response;
}
