'use client';
import { useEffect, useState } from 'react';
import { api, Notice } from './shared';

const FIELDS = [
  { key: 'profile', label: 'Company profile', type: 'textarea', rows: 6, hint: 'Who YV Films is and what the company does.' },
  { key: 'vision', label: 'Creative vision', type: 'textarea', rows: 3 },
  { key: 'focus', label: 'Production focus', type: 'textarea', rows: 3, hint: 'The kinds of films and genres you make.' },
  { key: 'director', label: 'Director' },
  { key: 'location', label: 'Official location', hint: 'City, state, country.' },
  { key: 'credits', label: 'Production credits', type: 'textarea', rows: 3 },
  { key: 'info', label: 'Official information', type: 'textarea', rows: 3, hint: 'Registration and other details you want to show.' },
];

export default function Profile() {
  const [v, setV] = useState({});
  const [note, setNote] = useState(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { api('/api/settings').then(setV).catch((e) => setNote({ kind: 'err', text: e.message })); }, []);
  const set = (k) => (e) => setV((s) => ({ ...s, [k]: e.target.value }));

  async function save(e) {
    e.preventDefault();
    setBusy(true); setNote(null);
    try { await api('/api/settings', 'PUT', v); setNote({ kind: 'ok', text: 'Saved. The website updates within a minute.' }); }
    catch (err) { setNote({ kind: 'err', text: err.message }); }
    setBusy(false);
  }

  return (
    <form className="form" onSubmit={save} style={{ maxWidth: 720 }}>
      <h2>Company profile</h2>
      <p className="hint">Anything you leave empty is simply not shown on the website.</p>
      {FIELDS.map((x) => (
        <div key={x.key}>
          <label className="lbl" htmlFor={`p-${x.key}`}>{x.label}</label>
          {x.type === 'textarea'
            ? <textarea id={`p-${x.key}`} className="field" rows={x.rows} value={v[x.key] || ''} onChange={set(x.key)} />
            : <input id={`p-${x.key}`} className="field" value={v[x.key] || ''} onChange={set(x.key)} />}
          {x.hint && <p className="hint" style={{ marginTop: 6 }}>{x.hint}</p>}
        </div>
      ))}
      <button className="btn btn-red" disabled={busy}>{busy ? 'Saving…' : 'Save company profile'}</button>
      <Notice n={note} />
    </form>
  );
}
