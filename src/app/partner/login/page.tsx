'use client';

import { useState, type FormEvent } from 'react';
import { createBrowserClient } from '@supabase/ssr';

export default function PartnerLogin() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  const send = async (e: FormEvent) => {
    e.preventDefault();
    setState('sending');
    const supabase = createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback?next=/partner`, shouldCreateUser: false },
    });
    setState(error ? 'error' : 'sent');
  };

  return (
    <main className="partner">
      <h1>Partner inbox</h1>
      <p className="mut">For staff of partner organizations. We email you a sign-in link.</p>
      {state === 'sent' ? (
        <div className="card ok">Check your email for the sign-in link.</div>
      ) : (
        <form onSubmit={send} className="partner-form">
          <label className="label" htmlFor="email">Work email</label>
          <input id="email" className="inp" type="email" required autoComplete="email" value={email}
            onChange={(e) => setEmail(e.target.value)} />
          <button className="btn pri" disabled={state === 'sending'}>
            {state === 'sending' ? 'Sending…' : 'Email me a sign-in link'}
          </button>
          {state === 'error' && <div className="card red">That did not work. Is this email registered as a partner?</div>}
        </form>
      )}
    </main>
  );
}
