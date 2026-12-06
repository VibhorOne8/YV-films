import { guard, json } from '@/lib/api';
import { SUPABASE_URL, ANON_KEY, BUCKET, MAX_MB, storageConfigured, signUpload } from '@/lib/storage';

export const dynamic = 'force-dynamic';

const ALLOWED = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif', 'video/mp4', 'video/webm', 'video/quicktime'];
const FOLDERS = ['posters', 'photos', 'videos', 'thumbs', 'films', 'people', 'updates'];

// Step 1 of an upload: the admin asks for permission, the file then goes from the browser straight to
// Supabase Storage, so big files never pass through this server.
export async function POST(request) {
  const denied = await guard();
  if (denied) return denied;
  if (!storageConfigured) return json({ error: 'File storage is not connected yet. See the README.' }, 503);
  try {
    const { filename, contentType, size, folder } = await request.json();
    if (!ALLOWED.includes(contentType)) return json({ error: 'Only JPG, PNG, WebP, GIF, AVIF images and MP4, WebM, MOV videos can be uploaded.' }, 400);
    if (Number(size) > MAX_MB * 1024 * 1024) {
      return json({ error: `This file is larger than ${MAX_MB} MB, the limit on the free storage plan. For long videos, upload to YouTube and paste the link instead.` }, 400);
    }
    const safe = String(filename || 'file').toLowerCase().replace(/[^a-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '').slice(-80) || 'file';
    const dir = FOLDERS.includes(folder) ? folder : 'files';
    const path = `${dir}/${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}-${safe}`;
    const signed = await signUpload(path);
    return json({ ...signed, url: SUPABASE_URL, anonKey: ANON_KEY, bucket: BUCKET });
  } catch (error) {
    console.error(error);
    return json({ error: error.message || 'Could not start the upload.' }, 500);
  }
}
