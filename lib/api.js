import { NextResponse } from 'next/server';
import { del } from '@vercel/blob';
import { isAdmin } from './auth';
import { InputError } from './validate';

export const json = (data, status = 200) => NextResponse.json(data, { status });

// Returns an error response when the visitor is not signed in as admin, otherwise null.
export async function guard() {
  if (await isAdmin()) return null;
  return json({ error: 'Please sign in.' }, 401);
}

export function fail(error) {
  if (error instanceof InputError) return json({ error: error.message }, 400);
  if (error instanceof SyntaxError) return json({ error: 'Invalid request.' }, 400);
  console.error(error);
  return json({ error: 'Something went wrong on the server.' }, 500);
}

export function parseId(raw) {
  const id = Number.parseInt(raw, 10);
  return Number.isInteger(id) && id > 0 ? id : null;
}

// Deletes files that live in our Blob store. Links to other sites (YouTube etc.) are skipped.
export async function removeBlobs(urls) {
  const mine = urls.filter((u) => u && /\.blob\.vercel-storage\.com\//i.test(u));
  if (!mine.length || !process.env.BLOB_READ_WRITE_TOKEN) return;
  try {
    await del(mine);
  } catch (error) {
    console.error('Could not delete blob', error);
  }
}
