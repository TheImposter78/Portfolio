'use client';

import { useState } from 'react';
import { addDoc, collection } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import s from './site.module.css';

export default function ContactForm() {
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error
  const [form, setForm] = useState({ name: '', email: '', message: '', website: '' });

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function onSubmit(e) {
    e.preventDefault();
    if (form.website) return; // honeypot: bots fill this hidden field
    setStatus('sending');
    try {
      await addDoc(collection(db, 'messages'), {
        name: form.name.trim().slice(0, 100),
        email: form.email.trim().slice(0, 200),
        message: form.message.trim().slice(0, 3000),
        createdAt: Date.now(),
        read: false,
      });
      setStatus('sent');
      setForm({ name: '', email: '', message: '', website: '' });
    } catch {
      setStatus('error');
    }
  }

  if (status === 'sent') {
    return <div className={`${s.notice} ${s.noticeOk}`}>Thanks, your message was sent. I will reply as soon as I can.</div>;
  }

  return (
    <form className={s.form} onSubmit={onSubmit}>
      <div className={s.field}>
        <label htmlFor="name">Your name</label>
        <input id="name" className={s.input} required maxLength={100} value={form.name} onChange={set('name')} />
      </div>
      <div className={s.field}>
        <label htmlFor="email">Your email</label>
        <input id="email" type="email" className={s.input} required maxLength={200} value={form.email} onChange={set('email')} />
      </div>
      <div className={s.field}>
        <label htmlFor="message">Tell me about your project</label>
        <textarea id="message" className={s.textarea} required maxLength={3000} value={form.message} onChange={set('message')} />
      </div>
      <div className={s.hidden} aria-hidden="true">
        <label htmlFor="website">Leave this empty</label>
        <input id="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} />
      </div>
      {status === 'error' && <div className={`${s.notice} ${s.noticeError}`}>Something went wrong. Please try again or email me directly.</div>}
      <div>
        <button type="submit" className={s.button} disabled={status === 'sending'}>
          {status === 'sending' ? 'Sending...' : 'Send message'}
        </button>
      </div>
    </form>
  );
}
