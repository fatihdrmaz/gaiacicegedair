'use client';
// Auth screens — Login, Register, Pending approval

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Icons } from '@/components/shared/icons';
import { PortalCard, PortalButton, PortalInput, PortalSelect } from '@/components/portal/ui';
import { PHOTOS } from '@/components/site/images';
import { createClient } from '@/lib/supabase/client';
import { useT } from '@/components/portal/i18n';
import type { MsgKey } from '@/lib/i18n';

// Çeviri metnindeki {token} yerine bir React öğesi yerleştirir (kelime sırası dile göre değişir).
function withNode(template: string, token: string, node: React.ReactNode) {
  const [before, after = ''] = template.split(`{${token}}`);
  return <>{before}{node}{after}</>;
}

// Select seçeneklerinde value API'ye kaydedilen Türkçe değerdir; yalnızca görünen etiket çevrilir.
const SELECT_PLACEHOLDER = 'Seçiniz...';
const SECTOR_OPTIONS: { value: string; labelKey: MsgKey }[] = [
  { value: SELECT_PLACEHOLDER, labelKey: 'auth.register.selectPlaceholder' },
  { value: 'Bankacılık & Finans', labelKey: 'auth.register.sector.finance' },
  { value: 'Konaklama', labelKey: 'auth.register.sector.hospitality' },
  { value: 'Sağlık', labelKey: 'auth.register.sector.health' },
  { value: 'Pazarlama / Ajans', labelKey: 'auth.register.sector.agency' },
  { value: 'Hukuk', labelKey: 'auth.register.sector.legal' },
  { value: 'Teknoloji', labelKey: 'auth.register.sector.tech' },
  { value: 'Üretim', labelKey: 'auth.register.sector.manufacturing' },
  { value: 'Perakende', labelKey: 'auth.register.sector.retail' },
  { value: 'Diğer', labelKey: 'auth.register.other' },
];
const CITY_OPTIONS: { value: string; labelKey: MsgKey }[] = [
  { value: 'İstanbul', labelKey: 'auth.register.city.istanbul' },
  { value: 'Ankara', labelKey: 'auth.register.city.ankara' },
  { value: 'İzmir', labelKey: 'auth.register.city.izmir' },
  { value: 'Antalya', labelKey: 'auth.register.city.antalya' },
  { value: 'Bursa', labelKey: 'auth.register.city.bursa' },
  { value: 'Diğer', labelKey: 'auth.register.other' },
];
const KVKK_PARAGRAPHS: MsgKey[] = ['auth.kvkk.p1', 'auth.kvkk.p2', 'auth.kvkk.p3', 'auth.kvkk.p4', 'auth.kvkk.p5'];
const TERMS_PARAGRAPHS: MsgKey[] = ['auth.terms.p1', 'auth.terms.p2', 'auth.terms.p3', 'auth.terms.p4', 'auth.terms.p5'];
const PENDING_LINKS: { labelKey: MsgKey; href: string }[] = [
  { labelKey: 'auth.pending.linkServices', href: '/' },
  { labelKey: 'auth.pending.linkBlog', href: '/blog' },
  { labelKey: 'auth.pending.linkContact', href: '/iletisim' },
];

export function PortalLogin() {
  const router = useRouter();
  const { t } = useT();
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const supabase = createClient();
      const { data, error: signErr } = await supabase.auth.signInWithPassword({
        email,
        password: pass,
      });
      if (signErr || !data.user) {
        setError(t('auth.login.errorInvalid'));
        return;
      }
      const uid = data.user.id;
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', uid)
        .single();
      if (profile?.role === 'admin') {
        router.push('/admin');
        return;
      }
      const { data: company } = await supabase
        .from('companies')
        .select('status')
        .eq('user_id', uid)
        .maybeSingle();
      if (company && company.status !== 'approved') {
        router.push('/portal/onay-bekliyor');
        return;
      }
      router.push('/portal/dashboard');
    } catch {
      setError(t('auth.login.errorGeneric'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: '1fr 1fr', background: 'var(--paper)' }} className="auth-grid">
      <div style={{ padding: '80px 60px', display: 'flex', flexDirection: 'column', justifyContent: 'center', maxWidth: 540, margin: '0 auto', width: '100%' }}>
        <div className="overline" style={{ color: 'var(--accent)', marginBottom: 16 }}>{t('auth.login.overline')}</div>
        <h1 className="serif" style={{ fontSize: 'clamp(36px, 4vw, 52px)', fontWeight: 400, lineHeight: 1.05, letterSpacing: '-0.01em' }}>
          {t('auth.login.title')}
        </h1>
        <p style={{ marginTop: 14, color: 'var(--ink-60)', fontSize: 16, lineHeight: 1.6 }}>
          {t('auth.login.intro')}
        </p>

        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 18, marginTop: 36 }}>
          <PortalInput label={t('auth.login.email')} type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder={t('auth.login.emailPlaceholder')} required />
          <PortalInput label={t('auth.login.password')} type="password" value={pass} onChange={e => setPass(e.target.value)} placeholder="••••••••" required />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
              <input type="checkbox" /> <span>{t('auth.login.remember')}</span>
            </label>
            <Link href="/portal/sifremi-unuttum" style={{ color: 'var(--accent)', cursor: 'pointer' }}>{t('auth.login.forgot')}</Link>
          </div>
          {error && (
            <div style={{ padding: '10px 14px', background: '#fdeaea', color: '#9b2c2c', borderRadius: 6, fontSize: 13 }}>{error}</div>
          )}
          <PortalButton type="submit" variant="primary" size="lg" disabled={loading} style={{ justifyContent: 'center', width: '100%' }}>
            {loading ? t('auth.login.submitting') : t('auth.login.submit')}
          </PortalButton>
        </form>

        <div style={{ marginTop: 30, padding: 18, background: 'var(--accent-soft)', borderRadius: 8, fontSize: 14, color: 'var(--accent-deep)' }}>
          {t('auth.login.noAccount')} <Link href="/portal/kayit" style={{ fontWeight: 500, cursor: 'pointer', borderBottom: '1px solid currentColor', color: 'inherit', textDecoration: 'none' }}>{t('auth.login.registerLink')}</Link>
        </div>

      </div>

      <div style={{ position: 'relative', overflow: 'hidden' }} className="auth-hero">
        <img src={(PHOTOS as any).cWelcome} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0.2), rgba(42,67,53,0.6))' }} />
        <div style={{ position: 'absolute', bottom: 60, left: 60, right: 60, color: '#fff' }}>
          <h2 className="serif" style={{ fontSize: 'clamp(28px, 3vw, 42px)', fontWeight: 400, lineHeight: 1.15, letterSpacing: '-0.01em' }}>
            {t('auth.login.quote')}
          </h2>
          <p style={{ marginTop: 16, fontSize: 14, opacity: 0.85, maxWidth: 380 }}>
            {t('auth.login.heroText')}
          </p>
        </div>
      </div>

      <style>{`@media (max-width: 860px){ .auth-grid { grid-template-columns: 1fr !important; } .auth-hero { display: none; } }`}</style>
    </div>
  );
}

export function PortalRegister() {
  const router = useRouter();
  const { t } = useT();
  const [step, setStep] = useState(0);
  const [data, setData] = useState<any>({
    company: '', taxNo: '', taxOffice: '', sector: '', size: '',
    contact: '', role: '', email: '', phone: '', password: '',
    address: '', city: 'İstanbul', // kayıtlı değer Türkçe kalır
    kvkk: false, terms: false,
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [modal, setModal] = useState<'kvkk' | 'terms' | null>(null);
  const update = (k: string, v: any) => setData((d: any) => ({ ...d, [k]: v }));

  const submitApplication = async () => {
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/portal/kayit', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          company: data.company, taxNo: data.taxNo, taxOffice: data.taxOffice,
          sector: data.sector, size: data.size, contact: data.contact,
          role: data.role, email: data.email, phone: data.phone,
          password: data.password, address: data.address, city: data.city,
          kvkk: data.kvkk,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || t('auth.register.errorSubmit'));
        return;
      }
      router.push('/portal/onay-bekliyor');
    } catch {
      setError(t('common.connectionError'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 40, background: 'var(--paper)' }}>
      <div style={{ width: '100%', maxWidth: 720 }}>
        <div style={{ marginBottom: 30 }}>
          <Link href="/portal/giris" style={{ fontSize: 12, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--ink-60)', cursor: 'pointer', textDecoration: 'none' }}>{t('auth.register.backToLogin')}</Link>
          <div className="overline" style={{ color: 'var(--accent)', marginTop: 24 }}>{t('auth.register.overline')}</div>
          <h1 className="serif" style={{ fontSize: 'clamp(32px, 4vw, 46px)', fontWeight: 400, lineHeight: 1.05, marginTop: 10 }}>
            {t('auth.register.title')}
          </h1>
          <p style={{ marginTop: 12, color: 'var(--ink-60)', fontSize: 16 }}>
            {t('auth.register.intro')}
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, marginBottom: 30 }}>
          {[0, 1, 2].map(s => (
            <div key={s} style={{
              flex: 1, height: 3, borderRadius: 999,
              background: step >= s ? 'var(--accent)' : 'var(--line)',
              transition: 'all 0.3s',
            }} />
          ))}
        </div>

        <PortalCard padding={36}>
          {step === 0 && (
            <>
              <h2 className="serif" style={{ fontSize: 24, fontWeight: 500, marginBottom: 24 }}>{t('auth.register.companyStep')}</h2>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }} className="form2">
                <div style={{ gridColumn: 'span 2' }}><PortalInput label={t('auth.register.companyName')} required value={data.company} onChange={e => update('company', e.target.value)} placeholder={t('auth.register.companyNamePlaceholder')} /></div>
                <PortalInput label={t('auth.register.taxNo')} required value={data.taxNo} onChange={e => update('taxNo', e.target.value)} placeholder={t('auth.register.taxNoPlaceholder')} />
                <PortalInput label={t('auth.register.taxOffice')} value={data.taxOffice} onChange={e => update('taxOffice', e.target.value)} placeholder={t('auth.register.taxOfficePlaceholder')} />
                <PortalSelect label={t('auth.register.sector')} value={data.sector} onChange={e => update('sector', e.target.value)} options={SECTOR_OPTIONS.map(o => ({ value: o.value, label: t(o.labelKey) }))} />
                <PortalSelect label={t('auth.register.size')} value={data.size} onChange={e => update('size', e.target.value)} options={[{ value: SELECT_PLACEHOLDER, label: t('auth.register.selectPlaceholder') }, '1–10', '11–50', '51–200', '201–500', '500+']} />
              </div>
            </>
          )}
          {step === 1 && (
            <>
              <h2 className="serif" style={{ fontSize: 24, fontWeight: 500, marginBottom: 24 }}>{t('auth.register.contactStep')}</h2>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }} className="form2">
                <PortalInput label={t('auth.register.contactName')} required value={data.contact} onChange={e => update('contact', e.target.value)} />
                <PortalInput label={t('auth.register.role')} value={data.role} onChange={e => update('role', e.target.value)} placeholder={t('auth.register.rolePlaceholder')} />
                <PortalInput label={t('auth.register.email')} type="email" required value={data.email} onChange={e => update('email', e.target.value)} />
                <PortalInput label={t('auth.register.phone')} required value={data.phone} onChange={e => update('phone', e.target.value)} placeholder="+90" />
                <div style={{ gridColumn: 'span 2' }}><PortalInput label={t('auth.register.password')} type="password" required value={data.password} onChange={e => update('password', e.target.value)} placeholder={t('auth.register.passwordPlaceholder')} /></div>
                <div style={{ gridColumn: 'span 2' }}><PortalInput label={t('auth.register.address')} required value={data.address} onChange={e => update('address', e.target.value)} placeholder={t('auth.register.addressPlaceholder')} /></div>
                <PortalSelect label={t('auth.register.city')} value={data.city} onChange={e => update('city', e.target.value)} options={CITY_OPTIONS.map(o => ({ value: o.value, label: t(o.labelKey) }))} />
              </div>
            </>
          )}
          {step === 2 && (
            <>
              <h2 className="serif" style={{ fontSize: 24, fontWeight: 500, marginBottom: 24 }}>{t('auth.register.consentStep')}</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <label style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: 16, border: '1px solid var(--line)', borderRadius: 6, cursor: 'pointer' }}>
                  <input type="checkbox" checked={data.kvkk} onChange={e => update('kvkk', e.target.checked)} style={{ marginTop: 4 }} />
                  <span style={{ fontSize: 14, lineHeight: 1.5, color: 'var(--ink-60)' }}>
                    {withNode(t('auth.register.kvkkConsent'), 'link', (
                      <button type="button" onClick={e => { e.preventDefault(); setModal('kvkk'); }}
                        style={{ color: 'var(--accent)', fontWeight: 600, background: 'none', border: 'none', padding: 0, cursor: 'pointer', textDecoration: 'underline' }}>
                        {t('auth.register.kvkkLink')}
                      </button>
                    ))}
                  </span>
                </label>
                <label style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: 16, border: '1px solid var(--line)', borderRadius: 6, cursor: 'pointer' }}>
                  <input type="checkbox" checked={data.terms} onChange={e => update('terms', e.target.checked)} style={{ marginTop: 4 }} />
                  <span style={{ fontSize: 14, lineHeight: 1.5, color: 'var(--ink-60)' }}>
                    {withNode(t('auth.register.termsConsent'), 'link', (
                      <button type="button" onClick={e => { e.preventDefault(); setModal('terms'); }}
                        style={{ color: 'var(--accent)', fontWeight: 600, background: 'none', border: 'none', padding: 0, cursor: 'pointer', textDecoration: 'underline' }}>
                        {t('auth.register.termsLink')}
                      </button>
                    ))}
                  </span>
                </label>
                <label style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: 16, cursor: 'pointer' }}>
                  <input type="checkbox" defaultChecked style={{ marginTop: 4 }} />
                  <span style={{ fontSize: 14, lineHeight: 1.5, color: 'var(--ink-60)' }}>
                    {t('auth.register.marketing')}
                  </span>
                </label>
              </div>
            </>
          )}

          {error && (
            <div style={{ marginTop: 20, padding: '10px 14px', background: '#fdeaea', color: '#9b2c2c', borderRadius: 6, fontSize: 13 }}>{error}</div>
          )}
          <div style={{ marginTop: 36, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
            {step > 0 ? (
              <PortalButton variant="ghost" onClick={() => setStep(step - 1)} icon={<Icons.ArrowLeft size={14} />}>{t('common.back')}</PortalButton>
            ) : <span />}
            {step < 2 ? (
              <PortalButton variant="primary" onClick={() => setStep(step + 1)} iconRight={<Icons.Arrow size={14} />}>{t('common.continue')}</PortalButton>
            ) : (
              <PortalButton variant="primary" size="lg" onClick={submitApplication} disabled={!data.kvkk || !data.terms || submitting}>
                {submitting ? t('auth.register.submitting') : t('auth.register.submit')}
              </PortalButton>
            )}
          </div>
        </PortalCard>

        <style>{`@media (max-width: 640px){ .form2 { grid-template-columns: 1fr !important; } .form2 > div[style*="span 2"] { grid-column: span 1 !important; } }`}</style>
      </div>

      {modal && (
        <div onClick={() => setModal(null)} style={{ position: 'fixed', inset: 0, zIndex: 200, background: 'rgba(31,35,32,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
          <div onClick={e => e.stopPropagation()} style={{ background: '#fff', maxWidth: 640, width: '100%', maxHeight: '85vh', overflowY: 'auto', borderRadius: 8, padding: '30px 34px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
              <h3 className="serif" style={{ fontSize: 24, fontWeight: 500 }}>
                {modal === 'kvkk' ? t('auth.register.kvkkLink') : t('auth.register.termsLink')}
              </h3>
              <button type="button" onClick={() => setModal(null)} aria-label={t('common.close')}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--ink-60)', padding: 4 }}>
                <Icons.Close size={20} />
              </button>
            </div>
            <div style={{ fontSize: 14, lineHeight: 1.7, color: 'var(--ink-60)', display: 'flex', flexDirection: 'column', gap: 10 }}>
              {(modal === 'kvkk' ? KVKK_PARAGRAPHS : TERMS_PARAGRAPHS).map((k, i) => <p key={i} style={{ margin: 0 }}>{t(k)}</p>)}
            </div>
            <PortalButton variant="primary" onClick={() => setModal(null)} style={{ marginTop: 24 }}>
              {t('auth.register.modalClose')}
            </PortalButton>
          </div>
        </div>
      )}
    </div>
  );
}

export function PortalPending() {
  const { t } = useT();
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 40, background: 'var(--paper)' }}>
      <div style={{ textAlign: 'center', maxWidth: 540 }}>
        <div style={{ width: 84, height: 84, borderRadius: '50%', background: 'var(--accent-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto', color: 'var(--accent)' }}>
          <Icons.Clock size={36} />
        </div>
        <h1 className="serif" style={{ fontSize: 'clamp(32px, 4vw, 46px)', fontWeight: 400, lineHeight: 1.05, marginTop: 30 }}>
          {t('auth.pending.title')}
        </h1>
        <p style={{ marginTop: 20, color: 'var(--ink-60)', fontSize: 17, lineHeight: 1.6 }}>
          {withNode(t('auth.pending.text'), 'within', <strong>{t('auth.pending.textStrong')}</strong>)}
        </p>

        <div style={{ marginTop: 50, padding: 30, background: 'var(--paper-warm)', borderRadius: 12, textAlign: 'left' }}>
          <div className="overline" style={{ color: 'var(--accent)', marginBottom: 14 }}>{t('auth.pending.meanwhile')}</div>
          <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
            {PENDING_LINKS.map(({ labelKey, href: p }) => (
              <li key={p} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Icons.Arrow size={14} />
                <Link href={p} style={{ color: 'var(--accent-deep)', fontSize: 15, borderBottom: '1px solid var(--accent)', textDecoration: 'none' }}>{t(labelKey)}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div style={{ marginTop: 40, fontSize: 13, color: 'var(--ink-40)' }}>
          {t('auth.pending.demoNote')}
        </div>
        <Link href="/portal/giris">
          <PortalButton variant="secondary" style={{ marginTop: 14 }}>
            {t('auth.pending.demoButton')}
          </PortalButton>
        </Link>
      </div>
    </div>
  );
}
