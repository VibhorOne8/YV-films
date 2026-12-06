'use client';
import { useCallback, useEffect, useState } from 'react';
import { api, sendFile, Progress, Notice } from './shared';

const initials = (n = '') => n.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
const niceDate = (d) => (d ? new Date(`${d}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '');

// One entry per admin tab. A tab is a list plus a form, described here instead of written out each time.
export const CONFIGS = {
  team: {
    resource: 'people', filter: { grp: 'team' }, defaults: { grp: 'team' }, add: 'Add team member', edit: 'Edit team member', imageKey: 'photo_url', folder: 'people',
    fields: [
      { key: 'name', label: 'Name', required: true },
      { key: 'role', label: 'Role (optional)', hint: 'For example: Cinematographer. Leave empty to show the name only.' },
      { key: 'photo_url', label: 'Photo (optional)', type: 'image' },
      { key: 'position', label: 'Order on the website', type: 'number', hint: 'Smaller numbers come first.' },
    ],
    title: (i) => i.name, sub: (i) => i.role || 'Team member',
  },
  crew: {
    resource: 'people', filter: { grp: 'cast,crew' }, defaults: { grp: 'cast' }, add: 'Add cast or crew member', edit: 'Edit cast or crew member', imageKey: 'photo_url', folder: 'people',
    fields: [
      { key: 'grp', label: 'Group', type: 'select', options: [['cast', 'Cast'], ['crew', 'Crew']] },
      { key: 'name', label: 'Name', required: true },
      { key: 'role', label: 'Role', hint: 'Character for cast, department or job for crew.' },
      { key: 'photo_url', label: 'Photo (optional)', type: 'image' },
      { key: 'position', label: 'Order on the website', type: 'number', hint: 'Smaller numbers come first.' },
    ],
    title: (i) => i.name, sub: (i) => [i.grp === 'cast' ? 'Cast' : 'Crew', i.role].filter(Boolean).join(' · '),
  },
  news: {
    resource: 'posts', filter: { kind: 'news' }, defaults: { kind: 'news' }, add: 'Add news', edit: 'Edit news', imageKey: 'image_url', folder: 'updates',
    fields: [
      { key: 'title', label: 'Headline', required: true },
      { key: 'post_date', label: 'Date', type: 'date' },
      { key: 'body', label: 'Text', type: 'textarea' },
      { key: 'image_url', label: 'Picture (optional)', type: 'image' },
      { key: 'link_url', label: 'Link for "Read more" (optional)', placeholder: 'https://...' },
    ],
    title: (i) => i.title, sub: (i) => niceDate(i.post_date) || 'News',
  },
  film_update: {
    resource: 'posts', filter: { kind: 'film_update' }, defaults: { kind: 'film_update' }, add: 'Add film update', edit: 'Edit film update', imageKey: 'image_url', folder: 'updates',
    fields: [
      { key: 'title', label: 'Headline', required: true, hint: 'For example: Shooting begins for Production No. 1' },
      { key: 'post_date', label: 'Date', type: 'date' },
      { key: 'body', label: 'Text', type: 'textarea' },
      { key: 'image_url', label: 'Picture (optional)', type: 'image' },
      { key: 'link_url', label: 'Link for "Read more" (optional)', placeholder: 'https://...' },
    ],
    title: (i) => i.title, sub: (i) => niceDate(i.post_date) || 'Film update',
  },
  event: {
    resource: 'posts', filter: { kind: 'event' }, defaults: { kind: 'event' }, add: 'Add event', edit: 'Edit event', imageKey: 'image_url', folder: 'updates',
    fields: [
      { key: 'title', label: 'Event name', required: true },
      { key: 'post_date', label: 'Event date', type: 'date' },
      { key: 'location', label: 'Place' },
      { key: 'body', label: 'Details', type: 'textarea' },
      { key: 'image_url', label: 'Picture (optional)', type: 'image' },
      { key: 'link_url', label: 'Link (optional)', placeholder: 'https://...' },
    ],
    title: (i) => i.title, sub: (i) => [niceDate(i.post_date), i.location].filter(Boolean).join(' · ') || 'Event',
  },
  announcement: {
    resource: 'announcements', filter: {}, defaults: { active: true }, add: 'Add announcement', edit: 'Edit announcement', imageKey: 'image_url', folder: 'updates',
    fields: [
      { key: 'title', label: 'Title', required: true, hint: 'For example: Production No. 1' },
      { key: 'lead', label: 'Main line' },
      { key: 'credits', label: 'Credits or details', type: 'textarea', hint: 'One line per row.' },
      { key: 'tag', label: 'Small highlight line', hint: 'For example: On the mark to the shoot' },
      { key: 'image_url', label: 'Banner image (optional)', type: 'image' },
      { key: 'link_url', label: 'Link (optional)', placeholder: 'https://...' },
      { key: 'active', label: 'Show on the website', type: 'check' },
    ],
    title: (i) => i.title, sub: (i) => (i.active ? 'Shown on the website' : 'Hidden'),
  },
};

export default function Crud({ cfg }) {
  const blank = () => Object.fromEntries(cfg.fields.map((f) => [f.key, f.type === 'check' ? true : f.type === 'number' ? '0' : '']).map(([k, v]) => [k, cfg.defaults?.[k] ?? v]));
  const [list, setList] = useState([]);
  const [f, setF] = useState(blank);
  const [editing, setEditing] = useState(null);
  const [note, setNote] = useState(null);
  const [pct, setPct] = useState(null);
  const [busy, setBusy] = useState(false);
  const qs = new URLSearchParams(cfg.filter).toString();

  const load = useCallback(() => api(`/api/items/${cfg.resource}${qs ? `?${qs}` : ''}`).then(setList).catch((e) => setNote({ kind: 'err', text: e.message })), [cfg.resource, qs]);
  useEffect(() => { load(); }, [load]);

  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  async function pick(key, file) {
    if (!file) return;
    setBusy(true); setNote(null); setPct(0);
    try { const url = await sendFile(file, cfg.folder, setPct); setF((s) => ({ ...s, [key]: url })); }
    catch (e) { setNote({ kind: 'err', text: e.message }); }
    setPct(null); setBusy(false);
  }

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setNote(null);
    try {
      const body = { ...cfg.defaults, ...f };
      await api(editing ? `/api/items/${cfg.resource}/${editing}` : `/api/items/${cfg.resource}`, editing ? 'PATCH' : 'POST', body);
      setNote({ kind: 'ok', text: editing ? 'Saved.' : 'Added. It shows on the website within a minute.' });
      setF(blank()); setEditing(null); load();
    } catch (err) { setNote({ kind: 'err', text: err.message }); }
    setBusy(false);
  }

  async function remove(item) {
    if (!window.confirm(`Delete "${cfg.title(item)}"? This cannot be undone.`)) return;
    try { await api(`/api/items/${cfg.resource}/${item.id}`, 'DELETE'); load(); } catch (e) { setNote({ kind: 'err', text: e.message }); }
  }

  function field(x) {
    const id = `f-${x.key}`;
    const v = f[x.key] ?? '';
    return (
      <div key={x.key}>
        {x.type === 'check' ? (
          <label className="lbl" style={{ display: 'flex', gap: 10, alignItems: 'center' }}><input type="checkbox" checked={Boolean(v)} onChange={set(x.key)} /> {x.label}</label>
        ) : (
          <label className="lbl" htmlFor={id}>{x.label}</label>
        )}
        {x.type === 'textarea' && <textarea id={id} className="field" rows={4} value={v} onChange={set(x.key)} />}
        {x.type === 'select' && <select id={id} className="field" value={v} onChange={set(x.key)}>{x.options.map(([val, l]) => <option key={val} value={val}>{l}</option>)}</select>}
        {x.type === 'date' && <input id={id} className="field" type="date" value={v} onChange={set(x.key)} />}
        {x.type === 'number' && <input id={id} className="field" type="number" value={v} onChange={set(x.key)} />}
        {x.type === 'image' && (
          <>
            <input id={id} className="field" type="file" accept="image/*" onChange={(e) => pick(x.key, e.target.files[0])} />
            {v && <p className="hint" style={{ marginTop: 6 }}>Image set. <button type="button" className="btn btn-line sm" onClick={() => setF((s) => ({ ...s, [x.key]: '' }))}>Remove</button></p>}
          </>
        )}
        {!x.type && <input id={id} className="field" required={x.required} placeholder={x.placeholder} value={v} onChange={set(x.key)} />}
        {x.hint && <p className="hint" style={{ marginTop: 6 }}>{x.hint}</p>}
      </div>
    );
  }

  return (
    <div className="adm-grid">
      <form className="form" onSubmit={submit}>
        <h2>{editing ? cfg.edit : cfg.add}</h2>
        {cfg.fields.map(field)}
        <Progress value={pct} />
        <button className="btn btn-red" disabled={busy}>{busy ? 'Working…' : editing ? 'Save changes' : 'Add'}</button>
        {editing && <button type="button" className="btn btn-line" onClick={() => { setEditing(null); setF(blank()); }}>Cancel edit</button>}
        <Notice n={note} />
      </form>
      <div className="adm-list">
        {!list.length && <p className="empty">Nothing here yet.</p>}
        {list.map((it) => (
          <div className="adm-item" key={it.id}>
            <div className="pic">{it[cfg.imageKey] ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={it[cfg.imageKey]} alt="" /> : initials(cfg.title(it))}</div>
            <div className="txt"><b>{cfg.title(it)}</b><span>{cfg.sub(it)}</span></div>
            <div className="acts">
              <button className="btn btn-line sm" onClick={() => { setEditing(it.id); setF({ ...blank(), ...Object.fromEntries(cfg.fields.map((x) => [x.key, x.type === 'number' ? String(it[x.key] ?? 0) : it[x.key] ?? ''])) }); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Edit</button>
              <button className="btn btn-line sm" onClick={() => remove(it)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
