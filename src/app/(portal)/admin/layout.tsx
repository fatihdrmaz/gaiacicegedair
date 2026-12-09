import { LangProvider } from '@/components/portal/i18n';

// Admin paneli her zaman Türkçe; paylaşılan portal bileşenleri de burada Türkçe çalışır.
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <LangProvider initialLang="tr" fixed>{children}</LangProvider>;
}
