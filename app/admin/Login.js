'use client';
import { useState } from 'react';

export default function Login() {
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setBusy(true); setErr('');
    const res = await fetch('/api/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password: new FormData(e.currentTarget).get('password') }) });
    if (res.ok) return window.location.reload();
    setErr((await res.json().catch(() => ({}))).error || 'Could not sign in.');
    setBusy(false);
  }
  return (
    <div className="login">
      <h2 className="h2" style={{ fontSize: 44, marginBottom: 24 }}>YV Films admin</h2>
      <form className="form" onSubmit={submit}>
        <div><label className="lbl" htmlFor="pw">Password</label><input className="field" id="pw" name="password" type="password" autoComplete="current-password" required autoFocus /></div>
        <button className="btn btn-red" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        {err && <p className="msg err" role="alert">{err}</p>}
      </form>
    </div>
  );
}
