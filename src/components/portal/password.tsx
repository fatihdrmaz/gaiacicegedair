'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { PortalButton, PortalCard, PortalInput } from '@/components/portal/ui';
import { useT } from '@/components/portal/i18n';

const MIN_LENGTH = 8;

function Frame({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '80px 20px', background: 'var(--paper-warm)' }}>
      <PortalCard padding={36} style={{ width: '100%', maxWidth: 440 }}>
        <h1 className="serif" style={{ fontSize: 28, fontWeight: 400, marginBottom: 14 }}>{title}</h1>
        {children}
      </PortalCard>
    </div>
  );
}

const note = (ok: boolean) => ({
  padding: '12px 14px', borderRadius: 6, fontSize: 13.5, lineHeight: 1.5,
  background: ok ? 'var(--accent-soft)' : '#fdeaea', color: ok ? 'var(--accent-deep)' : '#9b2c2c',
});

function useNewPassword() {
  const { t } = useT();
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const validate = () => {
    if (pw.length < MIN_LENGTH) return t('auth.pw.minLength');
    if (pw !== pw2) return t('auth.pw.mismatch');
    return '';
  };
  const fields = (
    <>
      <PortalInput label={t('auth.pw.new')} type="password" autoComplete="new-password" value={pw} onChange={e => setPw(e.target.value)} required />
      <PortalInput label={t('auth.pw.repeat')} type="password" autoComplete="new-password" value={pw2} onChange={e => setPw2(e.target.value)} required />
    </>
  );
  return { pw, validate, fields };
}

export function PortalForgotPassword() {
  const { t } = useT();
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      const res = await fetch('/api/portal/sifre-sifirla', {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) { setError(json.error || t('common.connectionError')); return; }
      setSent(true);
    } catch { setError(t('common.connectionError')); } finally { setBusy(false); }
  };

  return (
    <Frame title={t('auth.pw.forgot.title')}>
      {sent ? (
        <div style={note(true)}>{t('auth.pw.forgot.sent')}</div>
      ) : (
        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <p style={{ fontSize: 14, color: 'var(--ink-60)', lineHeight: 1.6 }}>{t('auth.pw.forgot.intro')}</p>
          <PortalInput label={t('auth.login.email')} type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} required />
          {error && <div style={note(false)}>{error}</div>}
          <PortalButton type="submit" variant="primary" disabled={busy}>{busy ? t('auth.pw.forgot.sending') : t('auth.pw.forgot.submit')}</PortalButton>
        </form>
      )}
      <Link href="/portal/giris" style={{ display: 'inline-block', marginTop: 20, fontSize: 13, color: 'var(--accent)' }}>{t('auth.pw.backToLogin')}</Link>
    </Frame>
  );
}

export function PortalResetPassword() {
  const { t } = useT();
  const [stage, setStage] = useState<'verifying' | 'invalid' | 'form' | 'done'>('verifying');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const np = useNewPassword();

  useEffect(() => {
    const tokenHash = new URLSearchParams(window.location.search).get('token_hash');
    if (!tokenHash) { setStage('invalid'); return; }
    createClient().auth.verifyOtp({ token_hash: tokenHash, type: 'recovery' })
      .then(({ error: err }) => setStage(err ? 'invalid' : 'form'))
      .catch(() => setStage('invalid'));
    window.history.replaceState({}, '', window.location.pathname);
  }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const v = np.validate();
    if (v) { setError(v); return; }
    setBusy(true); setError('');
    try {
      const supabase = createClient();
      const { error: err } = await supabase.auth.updateUser({ password: np.pw });
      if (err) { setError(t('auth.pw.failed')); return; }
      await supabase.auth.signOut();
      setStage('done');
    } catch { setError(t('common.connectionError')); } finally { setBusy(false); }
  };

  return (
    <Frame title={t('auth.pw.reset.title')}>
      {stage === 'verifying' && <p style={{ fontSize: 14, color: 'var(--ink-60)' }}>{t('auth.pw.reset.verifying')}</p>}
      {stage === 'invalid' && (
        <>
          <div style={note(false)}>{t('auth.pw.reset.invalid')}</div>
          <Link href="/portal/sifremi-unuttum" style={{ display: 'inline-block', marginTop: 16, fontSize: 13.5, color: 'var(--accent)' }}>{t('auth.pw.reset.requestNew')}</Link>
        </>
      )}
      {stage === 'form' && (
        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {np.fields}
          {error && <div style={note(false)}>{error}</div>}
          <PortalButton type="submit" variant="primary" disabled={busy}>{busy ? t('common.saving') : t('auth.pw.submit')}</PortalButton>
        </form>
      )}
      {stage === 'done' && (
        <>
          <div style={note(true)}>{t('auth.pw.reset.done')}</div>
          <Link href="/portal/giris" style={{ display: 'inline-block', marginTop: 16, fontSize: 13.5, color: 'var(--accent)' }}>{t('auth.pw.reset.goLogin')}</Link>
        </>
      )}
    </Frame>
  );
}

// Panel içinden şifre değiştirme — önce mevcut şifre doğrulanır.
export function ChangePasswordModal({ onClose }: { onClose: () => void }) {
  const { t } = useT();
  const [current, setCurrent] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const np = useNewPassword();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const v = np.validate();
    if (v) { setError(v); return; }
    setBusy(true); setError('');
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user?.email) { setError(t('auth.pw.failed')); return; }
      const { error: authErr } = await supabase.auth.signInWithPassword({ email: user.email, password: current });
      if (authErr) { setError(t('auth.pw.wrongCurrent')); return; }
      const { error: err } = await supabase.auth.updateUser({ password: np.pw });
      if (err) { setError(t('auth.pw.failed')); return; }
      setDone(true);
    } catch { setError(t('common.connectionError')); } finally { setBusy(false); }
  };

  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div onClick={e => e.stopPropagation()} style={{ background: 'var(--paper)', color: 'var(--ink)', borderRadius: 8, padding: 28, width: '100%', maxWidth: 420 }}>
        <h2 className="serif" style={{ fontSize: 22, fontWeight: 500, marginBottom: 18 }}>{t('auth.pw.change.title')}</h2>
        {done ? (
          <>
            <div style={note(true)}>{t('auth.pw.change.done')}</div>
            <div style={{ marginTop: 18, display: 'flex', justifyContent: 'flex-end' }}>
              <PortalButton variant="primary" onClick={onClose}>{t('common.close')}</PortalButton>
            </div>
          </>
        ) : (
          <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <PortalInput label={t('auth.pw.current')} type="password" autoComplete="current-password" value={current} onChange={e => setCurrent(e.target.value)} required />
            {np.fields}
            {error && <div style={note(false)}>{error}</div>}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 4 }}>
              <PortalButton type="button" variant="ghost" onClick={onClose}>{t('common.cancel')}</PortalButton>
              <PortalButton type="submit" variant="primary" disabled={busy}>{busy ? t('common.saving') : t('auth.pw.submit')}</PortalButton>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
