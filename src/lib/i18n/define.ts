// Kurumsal portal dil desteği — sözlük tanımı. Her ad alanı dosyası defineMessages ile tanımlanır;
// İngilizce tarafta eksik ya da fazla anahtar derleme hatası verir.
export type Lang = 'tr' | 'en';
export const LANGS: Lang[] = ['tr', 'en'];
export const LANG_COOKIE = 'gaia_lang';

export function defineMessages<const T extends Record<string, string>>(m: { tr: T; en: Record<keyof T, string> }) {
  return m;
}

export function normalizeLang(v?: string | null): Lang | null {
  return v === 'tr' || v === 'en' ? v : null;
}

// Çerez yoksa: tarayıcı dil listesinde Türkçe hiç yoksa İngilizce, varsa Türkçe.
export function detectLang(cookie?: string | null, acceptLanguage?: string | null): Lang {
  const fromCookie = normalizeLang(cookie);
  if (fromCookie) return fromCookie;
  if (!acceptLanguage) return 'tr';
  return /(^|,)\s*tr\b/i.test(acceptLanguage) ? 'tr' : 'en';
}

export function interpolate(s: string, vars?: Record<string, string | number>) {
  if (!vars) return s;
  return s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}

export const LOCALE: Record<Lang, string> = { tr: 'tr-TR', en: 'en-GB' };
