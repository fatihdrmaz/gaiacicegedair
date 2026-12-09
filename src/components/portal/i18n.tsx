'use client';

import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { LANG_COOKIE, LOCALE, translate, translateMaybe, type Lang, type MsgKey, type Vars } from '@/lib/i18n';

type Ctx = { lang: Lang; setLang: (l: Lang) => void; fixed: boolean };
const LangContext = createContext<Ctx>({ lang: 'tr', setLang: () => {}, fixed: true });

// fixed: admin paneli gibi her zaman tek dilde kalacak alanlar için (dil düğmesi gizlenir).
export function LangProvider({ initialLang, fixed = false, children }: { initialLang: Lang; fixed?: boolean; children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    document.cookie = `${LANG_COOKIE}=${l}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
    document.documentElement.lang = l;
    // Giriş yapmış firma için e-postalar da bu dilde gitsin
    createClient().auth.updateUser({ data: { lang: l } }).catch(() => {});
  }, []);

  const value = useMemo(() => ({ lang: fixed ? 'tr' as Lang : lang, setLang, fixed }), [lang, setLang, fixed]);
  // lang özniteliği büyük harf dönüşümünü de belirler: tr altında "Deliveries" → "DELİVERİES" olur.
  return (
    <LangContext.Provider value={value}>
      <div lang={value.lang} style={{ display: 'contents' }}>{children}</div>
    </LangContext.Provider>
  );
}

export function useT() {
  const { lang, setLang, fixed } = useContext(LangContext);
  return useMemo(() => {
    const locale = LOCALE[lang];
    const t = (key: MsgKey, vars?: Vars) => translate(lang, key, vars);
    const tMaybe = (key: string, fallback: string, vars?: Vars) => translateMaybe(lang, key, fallback, vars);
    return {
      lang,
      setLang,
      canSwitch: !fixed,
      locale,
      t,
      tMaybe,
      fmtTL: (n: number) => n.toLocaleString(locale) + ' ₺',
      fmtDate: (iso: string) => (iso ? new Date(iso).toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' }) : '—'),
      fmtDay: (iso: string) => (iso ? new Date(iso).toLocaleDateString(locale, { day: 'numeric', month: 'short' }) : '—'),
      fmtLongDate: (iso: string) => (iso ? new Date(iso).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' }) : '—'),
      monthName: (monthIndex: number, style: 'long' | 'short' = 'long') =>
        new Date(2026, monthIndex, 1).toLocaleDateString(locale, { month: style }),
      weekdayName: (dayIndexMondayFirst: number, style: 'long' | 'short' = 'short') =>
        new Date(2026, 0, 5 + dayIndexMondayFirst).toLocaleDateString(locale, { weekday: style }),
      relTime: (iso: string) => {
        const diff = Math.floor((new Date(iso).getTime() - Date.now()) / 86400000);
        if (diff === 0) return t('time.today');
        if (diff === 1) return t('time.tomorrow');
        if (diff === -1) return t('time.yesterday');
        return diff > 0 ? t('time.inDays', { n: diff }) : t('time.daysAgo', { n: Math.abs(diff) });
      },
      statusLabel: (status: string) => tMaybe(`status.${status}`, status),
    };
  }, [lang, setLang, fixed]);
}

export function LangSwitch({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  const { lang, setLang, canSwitch, t } = useT();
  if (!canSwitch) return null;
  const fg = tone === 'dark' ? '#fff' : 'var(--ink)';
  const line = tone === 'dark' ? 'rgba(255,255,255,0.3)' : 'var(--line)';
  return (
    <div role="group" aria-label={t('lang.label')} style={{ display: 'inline-flex', border: `1px solid ${line}`, borderRadius: 999, overflow: 'hidden' }}>
      {(['tr', 'en'] as Lang[]).map(l => (
        <button key={l} type="button" onClick={() => setLang(l)} aria-pressed={lang === l} title={t(`lang.${l}`)}
          style={{
            padding: '5px 11px', fontSize: 11, letterSpacing: '0.12em', fontWeight: 500, cursor: 'pointer', border: 'none',
            background: lang === l ? (tone === 'dark' ? 'rgba(255,255,255,0.18)' : 'var(--accent)') : 'transparent',
            color: lang === l ? '#fff' : fg, opacity: lang === l ? 1 : 0.75,
          }}>
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

// Giriş / kayıt / onay bekleme sayfaları portal menüsünü kullanmadığından dil düğmesi sağ üstte durur.
export function FloatingLangSwitch() {
  return (
    <div style={{ position: 'fixed', top: 18, right: 22, zIndex: 60, background: 'var(--paper)', borderRadius: 999 }}>
      <LangSwitch />
    </div>
  );
}
