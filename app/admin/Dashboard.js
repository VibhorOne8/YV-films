'use client';
import { useCallback, useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { isFile, ytThumb } from '@/lib/media';

const STATUSES = ['Released', 'Post-production', 'Upcoming'];
const TABS = [
  { id: 'featured', label: 'Featured films' },
  { id: 'short', label: 'Short films' },
  { id: 'photo', label: 'Photos' },
  { id: 'video', label: 'Videos' },
];

async function api(url, method = 'GET', body) {
  const res = await fetch(url, { method, headers: body ? { 'content-type': 'application/json' } : undefined, body: body ? JSON.stringify(body) : undefined });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) { window.location.reload(); throw new Error('Please sign in again.'); }
  if (!res.ok) throw new Error(data.error || 'Something went wrong.');
  return data;
}

async function sendFile(file, folder, onProgress) {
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

function Progress({ value }) {
  return value == null ? null : <div className="bar" aria-hidden="true"><i style={{ width: `${value}%` }} /></div>;
}

function Notice({ n }) {
  return n ? <p className={`msg ${n.kind}`} role={n.kind === 'err' ? 'alert' : 'status'}>{n.text}</p> : null;
}

/* ---------- films ---------- */
const EMPTY_FILM = { title: '', status: 'Released', year: '', language: '', duration: '', synopsis: '', director: '', producer: '', poster_url: '', trailer_url: '' };

function Films({ kind }) {
  const [list, setList] = useState([]);
  const [f, setF] = useState(EMPTY_FILM);
  const [editing, setEditing] = useState(null);
  const [note, setNote] = useState(null);
  const [pct, setPct] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));

  const load = useCallback(() => api(`/api/films?kind=${kind}`).then(setList).catch((e) => setNote({ kind: 'err', text: e.message })), [kind]);
  useEffect(() => { load(); }, [load]);

  async function pick(field, file, folder) {
    if (!file) return;
    setBusy(true); setNote(null); setPct(0);
    try { const url = await sendFile(file, folder, setPct); setF((s) => ({ ...s, [field]: url })); }
    catch (e) { setNote({ kind: 'err', text: e.message }); }
    setPct(null); setBusy(false);
  }

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setNote(null);
    try {
      await api(editing ? `/api/films/${editing}` : '/api/films', editing ? 'PATCH' : 'POST', { ...f, kind });
      setNote({ kind: 'ok', text: editing ? 'Saved.' : 'Film added. It shows on the website within a minute.' });
      setF(EMPTY_FILM); setEditing(null); load();
    } catch (err) { setNote({ kind: 'err', text: err.message }); }
    setBusy(false);
  }

  async function remove(item) {
    if (!window.confirm(`Delete "${item.title}"? This cannot be undone.`)) return;
    try { await api(`/api/films/${item.id}`, 'DELETE'); load(); } catch (e) { setNote({ kind: 'err', text: e.message }); }
  }

  return (
    <div className="adm-grid">
      <form className="form" onSubmit={submit}>
        <h2>{editing ? 'Edit film' : kind === 'featured' ? 'Add featured film' : 'Add short film'}</h2>
        <div><label className="lbl" htmlFor="t">Title</label><input id="t" className="field" required value={f.title} onChange={set('title')} /></div>
        <div className="row2">
          <div><label className="lbl" htmlFor="s">Status</label><select id="s" className="field" value={f.status} onChange={set('status')}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></div>
          <div><label className="lbl" htmlFor="y">Year</label><input id="y" className="field" value={f.year} onChange={set('year')} /></div>
        </div>
        <div className="row2">
          <div><label className="lbl" htmlFor="l">Language</label><input id="l" className="field" value={f.language} onChange={set('language')} /></div>
          <div><label className="lbl" htmlFor="d">Duration</label><input id="d" className="field" placeholder="e.g. 12 min" value={f.duration} onChange={set('duration')} /></div>
        </div>
        <div><label className="lbl" htmlFor="sy">Synopsis</label><textarea id="sy" className="field" rows={4} value={f.synopsis} onChange={set('synopsis')} /></div>
        <div className="row2">
          <div><label className="lbl" htmlFor="di">Directed by</label><input id="di" className="field" value={f.director} onChange={set('director')} /></div>
          <div><label className="lbl" htmlFor="pr">Produced by</label><input id="pr" className="field" value={f.producer} onChange={set('producer')} /></div>
        </div>
        <div>
          <label className="lbl" htmlFor="po">Poster image</label>
          <input id="po" className="field" type="file" accept="image/*" onChange={(e) => pick('poster_url', e.target.files[0], 'posters')} />
          {f.poster_url && <p className="hint" style={{ marginTop: 6 }}>Poster set. <button type="button" className="btn btn-line sm" onClick={() => setF((s) => ({ ...s, poster_url: '' }))}>Remove</button></p>}
        </div>
        <div>
          <label className="lbl" htmlFor="tr">Trailer or film link</label>
          <input id="tr" className="field" placeholder="https://youtube.com/..." value={f.trailer_url} onChange={set('trailer_url')} />
          <p className="hint" style={{ marginTop: 6 }}>Paste a YouTube or Vimeo link, or upload a video file:</p>
          <input className="field" type="file" accept="video/*" onChange={(e) => pick('trailer_url', e.target.files[0], 'films')} />
        </div>
        <Progress value={pct} />
        <button className="btn btn-red" disabled={busy}>{busy ? 'Working…' : editing ? 'Save changes' : 'Add film'}</button>
        {editing && <button type="button" className="btn btn-line" onClick={() => { setEditing(null); setF(EMPTY_FILM); }}>Cancel edit</button>}
        <Notice n={note} />
      </form>
      <div className="adm-list">
        {!list.length && <p className="empty">Nothing here yet.</p>}
        {list.map((it) => (
          <div className="adm-item" key={it.id}>
            <div className="pic">{it.poster_url ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={it.poster_url} alt="" /> : 'No poster'}</div>
            <div className="txt"><b>{it.title}</b><span>{[it.status, it.year, it.language].filter(Boolean).join(' · ')}</span></div>
            <div className="acts">
              <button className="btn btn-line sm" onClick={() => { setEditing(it.id); setF({ ...EMPTY_FILM, ...it }); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Edit</button>
              <button className="btn btn-line sm" onClick={() => remove(it)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- photos and videos ---------- */
function Media({ type }) {
  const video = type === 'video';
  const [list, setList] = useState([]);
  const [files, setFiles] = useState([]);
  const [link, setLink] = useState('');
  const [thumb, setThumb] = useState(null);
  const [f, setF] = useState({ category: 'Stills', project: '', caption: '' });
  const [editing, setEditing] = useState(null);
  const [note, setNote] = useState(null);
  const [pct, setPct] = useState(null);
  const [busy, setBusy] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));

  const load = useCallback(() => api(`/api/media?type=${type}`).then(setList).catch((e) => setNote({ kind: 'err', text: e.message })), [type]);
  useEffect(() => { load(); }, [load]);

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setNote(null);
    try {
      if (editing) {
        await api(`/api/media/${editing}`, 'PATCH', f);
        setNote({ kind: 'ok', text: 'Saved.' });
      } else {
        const jobs = files.length ? files : link.trim() ? [null] : [];
        if (!jobs.length) throw new Error(video ? 'Choose a video file or paste a link.' : 'Choose one or more photos.');
        let done = 0;
        for (const file of jobs) {
          setPct(0);
          const url = file ? await sendFile(file, video ? 'videos' : 'photos', setPct) : link.trim();
          const thumb_url = video && thumb ? await sendFile(thumb, 'thumbs') : '';
          await api('/api/media', 'POST', { type, category: video ? 'Videos' : f.category, project: f.project, caption: f.caption, url, thumb_url });
          done += 1;
        }
        setNote({ kind: 'ok', text: `${done} added. They show on the website within a minute.` });
      }
      setFiles([]); setLink(''); setThumb(null); setEditing(null); setFormKey((k) => k + 1); load();
    } catch (err) { setNote({ kind: 'err', text: err.message }); }
    setPct(null); setBusy(false);
  }

  async function remove(item) {
    if (!window.confirm('Delete this item? This cannot be undone.')) return;
    try { await api(`/api/media/${item.id}`, 'DELETE'); load(); } catch (e) { setNote({ kind: 'err', text: e.message }); }
  }

  return (
    <div className="adm-grid">
      <form className="form" onSubmit={submit} key={formKey}>
        <h2>{editing ? 'Edit details' : video ? 'Add video' : 'Add photos'}</h2>
        {!editing && !video && (
          <div><label className="lbl" htmlFor="pf">Photos (you can pick many)</label><input id="pf" className="field" type="file" accept="image/*" multiple onChange={(e) => setFiles([...e.target.files])} /></div>
        )}
        {!editing && video && (
          <>
            <div><label className="lbl" htmlFor="vf">Video file</label><input id="vf" className="field" type="file" accept="video/*" onChange={(e) => setFiles([...e.target.files])} /></div>
            <div><label className="lbl" htmlFor="vl">Or a YouTube / Vimeo link</label><input id="vl" className="field" placeholder="https://youtube.com/..." value={link} onChange={(e) => setLink(e.target.value)} /></div>
            <div><label className="lbl" htmlFor="vt">Cover image (optional)</label><input id="vt" className="field" type="file" accept="image/*" onChange={(e) => setThumb(e.target.files[0] || null)} /></div>
          </>
        )}
        {!video && (
          <div><label className="lbl" htmlFor="cat">Type</label><select id="cat" className="field" value={f.category} onChange={set('category')}><option>Stills</option><option>Behind the scenes</option></select></div>
        )}
        <div><label className="lbl" htmlFor="pj">Film or event name</label><input id="pj" className="field" value={f.project} onChange={set('project')} /></div>
        <div><label className="lbl" htmlFor="cp">Caption (optional)</label><input id="cp" className="field" value={f.caption} onChange={set('caption')} /></div>
        <Progress value={pct} />
        <button className="btn btn-red" disabled={busy}>{busy ? 'Working…' : editing ? 'Save changes' : 'Upload'}</button>
        {editing && <button type="button" className="btn btn-line" onClick={() => { setEditing(null); setFormKey((k) => k + 1); }}>Cancel edit</button>}
        <Notice n={note} />
      </form>
      <div className="adm-list">
        {!list.length && <p className="empty">Nothing here yet.</p>}
        {list.map((it) => {
          const img = it.type === 'photo' ? it.url : it.thumb_url || ytThumb(it.url);
          return (
            <div className="adm-item" key={it.id}>
              <div className="pic">
                {img ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={img} alt="" /> : isFile(it.url) ? <video src={`${it.url}#t=0.1`} preload="metadata" muted /> : 'Video'}
              </div>
              <div className="txt"><b>{it.caption || it.project || 'Untitled'}</b><span>{[it.category, it.project].filter(Boolean).join(' · ')}</span></div>
              <div className="acts">
                <button className="btn btn-line sm" onClick={() => { setEditing(it.id); setF({ category: it.category, project: it.project || '', caption: it.caption || '' }); setFormKey((k) => k + 1); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Edit</button>
                <button className="btn btn-line sm" onClick={() => remove(it)}>Delete</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function Dashboard({ dbReady, hasStorage }) {
  const [tab, setTab] = useState('featured');
  async function logout() { await fetch('/api/logout', { method: 'POST' }); window.location.reload(); }
  return (
    <div className="adm">
      <div className="adm-top">
        <div className="wrap">
          <a className="logo" href="/"><img src="/logo.png" alt="" /><span>Admin</span></a>
          <div style={{ display: 'flex', gap: 8 }}>
            <a className="btn btn-line sm" href="/" target="_blank" rel="noopener noreferrer">View website</a>
            <button className="btn btn-line sm" onClick={logout}>Sign out</button>
          </div>
        </div>
      </div>
      <div className="wrap adm-body">
        {!dbReady && <p className="msg err">No database is connected, so nothing can be saved yet. Connect a Postgres database in your hosting settings (see the README).</p>}
        {dbReady && !hasStorage && <p className="msg err">File storage (Supabase) is not connected, so file uploads will not work yet. You can still paste links. See the README.</p>}
        <div className="adm-tabs" role="tablist">
          {TABS.map((t) => <button key={t.id} role="tab" aria-selected={tab === t.id} aria-pressed={tab === t.id} className="btn tab" onClick={() => setTab(t.id)}>{t.label}</button>)}
        </div>
        {tab === 'featured' && <Films key="f" kind="featured" />}
        {tab === 'short' && <Films key="s" kind="short" />}
        {tab === 'photo' && <Media key="p" type="photo" />}
        {tab === 'video' && <Media key="v" type="video" />}
      </div>
    </div>
  );
}
