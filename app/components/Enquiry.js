'use client';
import { useState } from 'react';

// Builds an email to the company address in the visitor's own mail app. No data is stored on this site.
export default function Enquiry({ email, mode }) {
  const inv = mode === 'investment';
  const [state, setState] = useState({ kind: '', text: '' });

  function submit(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const g = (k) => String(f.get(k) || '').trim();
    if (!email) return setState({ kind: 'err', text: 'The company email address has not been set up yet.' });
    const lines = inv
      ? [`Name: ${g('name')}`, `Email: ${g('email')}`, `Organisation: ${g('org') || '-'}`, `Area of interest: ${g('type')}`, '', g('msg')]
      : [`I am a: ${g('role')}`, `Name: ${g('name')}`, `Email: ${g('email')}`, '', g('msg')];
    const subject = inv ? `Investment enquiry: ${g('type')}` : `Website message from ${g('name')}`;
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
    setState({ kind: 'ok', text: `Your email app should open with the message ready to send. If it does not, write to ${email}.` });
  }

  return (
    <form className="form" onSubmit={submit}>
      {!inv && (
        <div>
          <label className="lbl" htmlFor="c-role">I am a</label>
          <select className="field" id="c-role" name="role">
            {['Viewer or fan', 'Cast or crew applicant', 'Collaborator', 'Service client', 'Media', 'Other'].map((o) => <option key={o}>{o}</option>)}
          </select>
        </div>
      )}
      <div><label className="lbl" htmlFor={`${mode}-name`}>Name</label><input className="field" id={`${mode}-name`} name="name" required maxLength={120} placeholder="Your full name" /></div>
      <div><label className="lbl" htmlFor={`${mode}-email`}>Email</label><input className="field" id={`${mode}-email`} name="email" type="email" required maxLength={160} placeholder="you@example.com" /></div>
      {inv && (
        <>
          <div><label className="lbl" htmlFor="inv-org">Organisation</label><input className="field" id="inv-org" name="org" maxLength={160} placeholder="Company or fund, if any" /></div>
          <div>
            <label className="lbl" htmlFor="inv-type">Area of interest</label>
            <select className="field" id="inv-type" name="type">{['Investment', 'Co-production', 'Project partnership'].map((o) => <option key={o}>{o}</option>)}</select>
          </div>
        </>
      )}
      <div><label className="lbl" htmlFor={`${mode}-msg`}>Message</label><textarea className="field" id={`${mode}-msg`} name="msg" rows={4} required maxLength={3000} placeholder={inv ? 'Tell us about your enquiry' : 'How can we help?'} /></div>
      <button className="btn btn-red" type="submit">{inv ? 'Send investment enquiry' : 'Send message'}</button>
      {state.text && <p className="note" role="status">{state.text}</p>}
    </form>
  );
}
