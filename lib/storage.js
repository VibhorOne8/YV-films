import { createClient } from '@supabase/supabase-js';

// Reads a setting by name, also when the integration added it with a prefix (for example STORAGE_SUPABASE_URL).
const env = (name) => {
  if (process.env[name]) return process.env[name];
  const k = Object.keys(process.env).find((key) => key.endsWith(`_${name}`) && process.env[key]);
  return k ? process.env[k] : '';
};

// File storage on Supabase. These values are added by the Supabase integration on Vercel
// (or copy them from Supabase > Project Settings > API).
export const SUPABASE_URL = (env('SUPABASE_URL') || env('NEXT_PUBLIC_SUPABASE_URL') || '').replace(/\/+$/, '');
const SERVICE_KEY = env('SUPABASE_SERVICE_ROLE_KEY');
export const ANON_KEY = env('NEXT_PUBLIC_SUPABASE_ANON_KEY') || env('SUPABASE_ANON_KEY');
export const BUCKET = process.env.SUPABASE_BUCKET || 'yv-media';
// Supabase's free plan accepts files up to 50 MB. Raise this if you upgrade the plan.
export const MAX_MB = Number(process.env.SUPABASE_MAX_UPLOAD_MB) || 50;

export const storageConfigured = Boolean(SUPABASE_URL && SERVICE_KEY && ANON_KEY);

const g = globalThis;

function admin() {
  if (!g.__yvSb) g.__yvSb = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
  return g.__yvSb;
}

async function ensureBucket() {
  if (g.__yvBucket) return;
  const { error } = await admin().storage.createBucket(BUCKET, { public: true });
  if (error && !/already exists|duplicate/i.test(error.message || '')) throw new Error(`Could not prepare storage: ${error.message}`);
  g.__yvBucket = true;
}

const publicPrefix = () => `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/`;

// Gives the browser a one-time permission to upload one file straight to Supabase.
export async function signUpload(path) {
  await ensureBucket();
  const { data, error } = await admin().storage.from(BUCKET).createSignedUploadUrl(path);
  if (error) throw new Error(error.message);
  return {
    path: data.path,
    token: data.token,
    publicUrl: admin().storage.from(BUCKET).getPublicUrl(data.path).data.publicUrl,
  };
}

// Deletes files that live in our bucket. Links to other sites (YouTube etc.) are skipped.
export async function removeFiles(urls) {
  if (!storageConfigured) return;
  const prefix = publicPrefix();
  const paths = urls.filter((u) => u && u.startsWith(prefix)).map((u) => decodeURIComponent(u.slice(prefix.length).split('?')[0]));
  if (!paths.length) return;
  try {
    const { error } = await admin().storage.from(BUCKET).remove(paths);
    if (error) console.error('Could not delete files', error.message);
  } catch (e) {
    console.error('Could not delete files', e);
  }
}
