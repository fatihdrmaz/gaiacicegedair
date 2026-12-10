'use client';
// Portal shell — sidebar + top bar + main content

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Icons } from '@/components/shared/icons';
import { Logo as GaiaLogo } from '@/components/shared/logo';
import { Avatar, PortalButton } from '@/components/portal/ui';
import { createClient } from '@/lib/supabase/client';
import { LangSwitch, useT } from '@/components/portal/i18n';
import { ChangePasswordModal } from '@/components/portal/password';
import type { MsgKey } from '@/lib/i18n';

type NavItem = { id: string; label: string; icon: string; badge?: number; href: string; labelKey?: MsgKey };

const companyNav: NavItem[] = [
  { id: 'dashboard', label: 'Panel', labelKey: 'nav.dashboard',      icon: 'Bouquet',  href: '/portal/dashboard' },
  { id: 'calendar',  label: 'Takvim', labelKey: 'nav.calendar',     icon: 'Calendar', href: '/portal/takvim' },
  { id: 'orders',    label: 'Siparişler', labelKey: 'nav.orders', icon: 'Package',  href: '/portal/siparisler' },
  { id: 'addresses', label: 'Adresler', labelKey: 'nav.addresses',   icon: 'MapPin',   href: '/portal/adresler' },
  { id: 'employees', label: 'Çalışanlar', labelKey: 'nav.employees', icon: 'User',     href: '/portal/calisanlar' },
  { id: 'billing',   label: 'Faturalama', labelKey: 'nav.billing', icon: 'Gift',     href: '/portal/faturalama' },
  { id: 'reports',   label: 'Raporlar', labelKey: 'nav.reports',   icon: 'Star',     href: '/portal/raporlar' },
];

const adminNav: NavItem[] = [
  { id: 'admin',          label: 'Admin Panel',  icon: 'Settings', href: '/admin' },
  { id: 'admin-pending',  label: 'Onaylar',      icon: 'Check',    href: '/admin/bekleyen-firmalar' },
  { id: 'admin-quotes',   label: 'Teklifler',    icon: 'Mail',     href: '/admin/teklifler' },
  { id: 'admin-messages', label: 'Mesajlar',     icon: 'Mail',     href: '/admin/mesajlar' },
  { id: 'admin-companies',label: 'Firmalar',     icon: 'User',     href: '/admin/firmalar' },
  { id: 'admin-products', label: 'Ürünler',      icon: 'Bouquet',  href: '/admin/urunler' },
  { id: 'admin-orders',   label: 'Siparişler',   icon: 'Package',  href: '/admin/siparisler' },
  { id: 'admin-kanban',   label: 'Kanban',       icon: 'Hall',     href: '/admin/kanban' },
  { id: 'admin-calendar', label: 'Takvim',       icon: 'Calendar', href: '/admin/takvim' },
  { id: 'admin-b2c',      label: 'Özel Günler',  icon: 'Gift',     href: '/admin/ozel-gunler' },
  { id: 'admin-packages', label: 'Özel Gün Paketleri', icon: 'Bouquet', href: '/admin/paketler' },
  { id: 'admin-capacity', label: 'Atölye',       icon: 'Hall',     href: '/admin/atolye' },
  { id: 'admin-gallery',  label: 'Galeri',       icon: 'Sparkle',  href: '/admin/galeri' },
  { id: 'admin-blog',     label: 'Blog',         icon: 'Star',     href: '/admin/blog' },
]

const companyTitleKeys: Record<string, MsgKey> = {
};

const titleMap: Record<string, string> = {
  '/admin':                 'Admin Panel',
  '/admin/bekleyen-firmalar':'Bekleyen Firma Onayları',
  '/admin/teklifler':       'Gelen Teklif Talepleri',
  '/admin/mesajlar':        'İletişim Mesajları',
  '/admin/firmalar':        'Firmalar',
  '/admin/urunler':         'Ürün Kataloğu',
  '/admin/siparisler':      'Tüm Siparişler',
  '/admin/kanban':          'Sipariş Kanban',
  '/admin/takvim':          'Takvim — Tüm Talepler',
  '/admin/ozel-gunler':     'B2C Özel Gün Siparişleri',
  '/admin/paketler':        'Özel Gün Paketleri',
  '/admin/atolye':          'Atölye Kapasite',
  '/admin/galeri':          'Galeri Yönetimi',
  '/admin/blog':            'Blog Yönetimi',
};

export function PortalShell({ children, auth, isAdmin, badges }: {
  children: React.ReactNode;
  auth?: { name?: string; company?: string; type?: string } | null;
  isAdmin?: boolean;
  badges?: Record<string, number>;
}) {
  const pathname = usePathname() || '/';
  const router = useRouter();
  const { t } = useT();
  const [pwOpen, setPwOpen] = React.useState(false);
  const isAuth = pathname.startsWith('/portal/giris') || pathname.startsWith('/portal/kayit') || pathname.startsWith('/portal/onay-bekliyor');

  const nav = (isAdmin ? adminNav : companyNav).map((item) => ({
    ...item,
    label: item.labelKey ? t(item.labelKey) : item.label,
    badge: badges?.[item.id] || undefined,
  }));

  const onLogout = async () => {
    try {
      await createClient().auth.signOut();
    } catch {
      // yoksay — yine de giriş sayfasına yönlendir
    }
    router.push('/portal/giris');
    router.refresh();
  };

  if (isAuth) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--paper-warm)' }}>
        <PortalTopBar minimal />
        <div style={{ paddingTop: 60 }}>{children}</div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f5f3ee', display: 'grid', gridTemplateColumns: '240px 1fr' }} className="portal-shell">
      <aside style={{
        background: 'var(--accent-deep)', color: '#fff', position: 'sticky', top: 0, height: '100vh',
        display: 'flex', flexDirection: 'column', borderRight: '1px solid rgba(255,255,255,0.08)',
      }}>
        {/* Logo */}
        <div style={{ padding: '22px 24px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
          <Link href="/" style={{ cursor: 'pointer', color: '#fff', display: 'inline-block' }}>
            <GaiaLogo size={22} stacked={false} tagline color="#fff" />
          </Link>
          <div style={{ fontSize: 10, letterSpacing: '0.28em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.55)', marginTop: 8 }}>
            {isAdmin ? t('shell.adminPortal') : t('shell.corporatePortal')}
          </div>
        </div>

        {/* Nav */}
        <nav style={{ padding: 16, flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
          {nav.map(it => {
            const I = (Icons as any)[it.icon] || (Icons as any).Flower;
            const active = pathname === it.href || (it.id === 'orders' && pathname.startsWith('/portal/siparisler'));
            return (
              <Link key={it.id} href={it.href} style={{
                cursor: 'pointer',
                padding: '11px 14px', borderRadius: 6,
                display: 'flex', alignItems: 'center', gap: 12,
                fontSize: 13.5,
                color: active ? '#fff' : 'rgba(255,255,255,0.7)',
                background: active ? 'rgba(255,255,255,0.10)' : 'transparent',
                transition: 'all 0.15s', textDecoration: 'none',
              }}>
                <I size={16} />
                <span style={{ flex: 1 }}>{it.label}</span>
                {it.badge && (
                  <span style={{
                    background: 'var(--accent)', color: '#fff',
                    fontSize: 10, padding: '2px 7px', borderRadius: 999, fontWeight: 500,
                  }}>{it.badge}</span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* User card */}
        <div style={{ padding: 16, borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 10, borderRadius: 8, background: 'rgba(255,255,255,0.06)' }}>
            <Avatar name={auth?.name || 'GAIA'} size={36} bg="var(--accent)" />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {auth?.name || 'GAIA Admin'}
              </div>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.6)' }}>{auth?.company || (isAdmin ? t('shell.admin') : '')}</div>
            </div>
            <button onClick={onLogout} title={t('shell.logout')} style={{
              color: 'rgba(255,255,255,0.85)', padding: '6px 10px',
              fontSize: 11, letterSpacing: '0.16em', textTransform: 'uppercase',
              border: '1px solid rgba(255,255,255,0.2)', borderRadius: 4,
              cursor: 'pointer', background: 'transparent',
            }}>{t('shell.logout')}</button>
          </div>
          <button onClick={() => setPwOpen(true)} style={{ display: 'block', width: '100%', marginTop: 12, fontSize: 11, color: 'rgba(255,255,255,0.7)', cursor: 'pointer', letterSpacing: '0.16em', textTransform: 'uppercase', background: 'transparent', border: 'none' }}>
            {t('auth.pw.change.title')}
          </button>
          <Link href="/" style={{ display: 'block', textAlign: 'center', marginTop: 10, fontSize: 11, color: 'rgba(255,255,255,0.5)', cursor: 'pointer', letterSpacing: '0.16em', textTransform: 'uppercase', textDecoration: 'none' }}>
            {t('shell.backToSite')}
          </Link>
        </div>
      </aside>

      {pwOpen && <ChangePasswordModal onClose={() => setPwOpen(false)} />}
      <main style={{ minHeight: '100vh', overflow: 'hidden' }}>
        <PortalTopBar auth={auth} pathname={pathname} />
        <div style={{ padding: '24px 36px 60px' }}>
          {children}
        </div>
      </main>

      <style>{`
        @media (max-width: 860px) {
          .portal-shell { grid-template-columns: 1fr !important; }
          .portal-shell aside { position: fixed; left: -240px; transition: left 0.3s; z-index: 100; }
          .portal-shell aside.open { left: 0; }
        }
      `}</style>
    </div>
  );
}

export function PortalTopBar({ auth, pathname, minimal }: { auth?: any; pathname?: string; minimal?: boolean }) {
  const router = useRouter();
  const { t } = useT();
  if (minimal) {
    return (
      <header style={{
        position: 'fixed', top: 0, left: 0, right: 0, height: 60, zIndex: 50,
        background: 'var(--paper)', borderBottom: '1px solid var(--line)',
        display: 'flex', alignItems: 'center', padding: '0 32px',
      }}>
        <Link href="/" style={{ cursor: 'pointer' }}><GaiaLogo size={22} stacked={false} tagline /></Link>
        <div style={{ flex: 1 }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <LangSwitch />
          <Link href="/" style={{ fontSize: 11, letterSpacing: '0.22em', textTransform: 'uppercase', color: 'var(--ink-60)', cursor: 'pointer', textDecoration: 'none' }}>{t('shell.backToSite')}</Link>
        </div>
      </header>
    );
  }

  const path = pathname || '';
  const titleKey = companyTitleKeys[path];
  const title = titleKey ? t(titleKey) : titleMap[path] || (path.startsWith('/portal/siparisler/') ? t('title.orderDetail') : '');

  return (
    <header style={{
      position: 'sticky', top: 0, zIndex: 40,
      background: 'rgba(245, 243, 238, 0.92)', backdropFilter: 'saturate(140%) blur(10px)',
      borderBottom: '1px solid var(--line)',
      padding: '14px 36px', display: 'flex', alignItems: 'center', gap: 20,
    }}>
      <h1 className="serif" style={{ fontSize: 24, fontWeight: 500 }}>{title}</h1>
      <div style={{ flex: 1 }} />
      <LangSwitch />
      {!auth?.type?.includes('admin') && (
        <PortalButton variant="primary" size="md" icon={<Icons.Plus size={14} />} onClick={() => router.push('/portal/siparisler/yeni')}>
          {t('shell.newRequest')}
        </PortalButton>
      )}
      <button style={{ position: 'relative', padding: 8 }}>
        <Icons.Calendar size={18} />
        <span style={{ position: 'absolute', top: 2, right: 2, width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)' }} />
      </button>
    </header>
  );
}
