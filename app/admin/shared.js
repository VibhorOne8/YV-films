import { createClient } from '@supabase/supabase-js';

export async function api(url, method = 'GET', body) {
  const res = await fetch(url, { method, headers: body ? { 'content-type': 'application/json' } : undefined, body: body ? JSON.stringify(body) : undefined });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) { window.location.reload(); throw new Error('Please sign in again.'); }
  if (!res.ok) throw new Error(data.error || 'Something went wrong.');
  return data;
}

export async function sendFile(file, folder, onProgress) {
  try {
    onProgress && onProgress(35);
    const s = await api('/api/upload', 'POST', { filename: file.name, contentType: file.type, size: file.size, folder });
    const sb = createClient(s.url, s.anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const { error } = await sb.storage.from(s.bucket).uploadToSignedUrl(s.path, s.token, file, { contentType: file.type });
    if (error) throw new Error(error.message);
    onProgress && onProgress(100);
    return s.publicUrl;
  } catch (e) {
    throw new Error(`Upload failed: ${e.message}`);
  }
}

export function Progress({ value }) {
  return value == null ? null : <div className="bar" aria-hidden="true"><i style={{ width: `${value}%` }} /></div>;
}

export function Notice({ n }) {
  return n ? <p className={`msg ${n.kind}`} role={n.kind === 'err' ? 'alert' : 'status'}>{n.text}</p> : null;
}

