import { useEffect, useState, type FormEvent } from 'react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { supabase } from '@/integrations/supabase/client';
export const Route = createFileRoute('/reset-password')({
  head: () => ({ meta: [
    { title: 'Choose a new password — WinterBreak Buddy' },
    { name: 'description', content: 'Securely reset your WinterBreak Buddy password.' },
    { property: 'og:title', content: 'Reset your WinterBreak Buddy password' },
    { property: 'og:description', content: 'Choose a new password and return to your winter community.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' },
  ] }), component: ResetPassword,
});
function ResetPassword() {
  const [valid, setValid] = useState(false);
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const recovery = new URLSearchParams(window.location.hash.slice(1)).get('type') === 'recovery';
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY' || (recovery && session)) setValid(true);
    });
    if (recovery) void supabase.auth.getSession().then(({ data }) => { if (data.session) setValid(true); });
    return () => subscription.unsubscribe();
  }, []);
  async function submit(e: FormEvent) {
    e.preventDefault(); if (!valid) return; setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false); setMessage(error ? 'Your password couldn’t be changed. Request a fresh reset link and try again.' : 'Your password has been updated. You can return to your community.');
  }
  return <main className="reset-page"><form className="modal" onSubmit={submit}><div className="eyebrow">WINTERBREAK BUDDY</div><h1>Choose a new password</h1>{valid ? <><label>New password<input type="password" required minLength={8} autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)}/></label><button type="submit" className="primary submit" disabled={busy}>{busy ? 'Saving…' : 'Update password'}</button></> : <p>Open the password reset link from your email to continue.</p>}{message && <p role="status">{message}</p>}<Link to="/">Back to the community</Link></form></main>;
}
