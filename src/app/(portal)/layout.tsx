import { cookies, headers } from 'next/headers';
import { LangProvider } from '@/components/portal/i18n';
import { LANG_COOKIE, detectLang } from '@/lib/i18n';

export default async function PortalRootLayout({ children }: { children: React.ReactNode }) {
  const [c, h] = await Promise.all([cookies(), headers()]);
  const lang = detectLang(c.get(LANG_COOKIE)?.value, h.get('accept-language'));
  return <LangProvider initialLang={lang}>{children}</LangProvider>;
}
