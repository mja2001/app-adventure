import { useState, type FormEvent } from 'react';
import { Snowflake } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
export function AuthDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (value: boolean) => void }) {
  const [mode, setMode] = useState<'signin' | 'signup' | 'reset'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true); setMessage('');
    try {
      if (mode === 'reset') {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
        if (error) throw error;
        setMessage('Check your email for a link to choose a new password.');
      } else if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin } });
        if (error) throw error;
        if (data.session) onOpenChange(false); else setMessage('Check your email to verify your account, then return here to sign in.');
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        onOpenChange(false);
      }
    } catch (e) { setMessage(e instanceof Error ? e.message : 'We couldn’t sign you in. Please try again.'); }
    finally { setBusy(false); }
  }
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="winter-dialog"><form className="modal" onSubmit={submit}>
    <div className="eyebrow"><Snowflake size={14}/> YOUR WINTER COMMUNITY</div>
    <DialogTitle asChild><h2>{mode === 'signup' ? 'Join the community' : mode === 'reset' ? 'Reset your password' : 'Welcome back'}</h2></DialogTitle>
    <DialogDescription className="modal-intro">Sign in to save your profile and keep your connections across visits.</DialogDescription>
    <label>Email address<input required type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} /></label>
    {mode !== 'reset' && <label>Password<input required type="password" minLength={8} autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} value={password} onChange={e => setPassword(e.target.value)}/></label>}
    {message && <p className="form-message" role="status">{message}</p>}
    <button className="primary submit" disabled={busy} type="submit">{busy ? 'Please wait…' : mode === 'signin' ? 'Sign in' : mode === 'signup' ? 'Create account' : 'Send reset link'}</button>
    <div className="auth-links"><button type="button" onClick={() => { setMode(mode === 'signup' ? 'signin' : 'signup'); setMessage(''); }}>{mode === 'signup' ? 'Already have an account? Sign in' : 'New here? Create an account'}</button><button type="button" onClick={() => { setMode('reset'); setMessage(''); }}>Forgot password?</button></div>
    <small className="privacy">Existing members: use your original email address. Existing data will appear after it has been imported.</small>
  </form></DialogContent></Dialog>;
}
