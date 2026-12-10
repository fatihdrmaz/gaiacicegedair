'use client';
// Portal — Orders: list, new wizard, detail/timeline

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Icons } from '@/components/shared/icons';
import {
  PortalCard, PortalButton, PortalInput, PortalTextarea, PortalSelect, StatusBadge,
} from '@/components/portal/ui';
import { type PortalState, type PortalOrder, UNPAID_ORDER_STATUSES } from '@/lib/portal-data';
import { PHOTOS } from '@/components/site/images';
import { useT } from '@/components/portal/i18n';

// Çeviri metnindeki {ad} yer tutucularını React düğümleriyle değiştirir (bağlantı, kalın metin vb.).
function fillNodes(s: string, nodes: Record<string, React.ReactNode>) {
  return s.split(/(\{\w+\})/).map((part, i) => {
    const m = /^\{(\w+)\}$/.exec(part);
    return <React.Fragment key={i}>{m && m[1] in nodes ? nodes[m[1]] : part}</React.Fragment>;
  });
}

// Şablon / palet etiketleri: ham değer varsa arayüz dilinde, yoksa kayıtlı etiket.
function useOrderLabels() {
  const { tMaybe } = useT();
  return {
    templateLabel: (o: PortalOrder, fallback: string) => (o.templateKey ? tMaybe(`template.${o.templateKey}`, fallback) : fallback),
    paletteLabel: (o: PortalOrder) => (o.paletteId ? tMaybe(`palette.${o.paletteId}`, o.palette || '') : o.palette || ''),
  };
}

export function PortalOrders({ state }: { state: PortalState }) {
  const router = useRouter();
  const { t, fmtTL, fmtDate } = useT();
  const { templateLabel } = useOrderLabels();
  const [filter, setFilter] = useState('all');
  const [q, setQ] = useState('');
  const orders = state.orders || [];
  const ql = q.toLowerCase();
  const filtered = orders.filter(o =>
    (filter === 'all' || o.status === filter) &&
    (q === '' || o.id.toLowerCase().includes(ql) || o.type.toLowerCase().includes(ql) || templateLabel(o, o.type).toLowerCase().includes(ql) || o.recipient.toLowerCase().includes(ql))
  );

  const tabs = [
    { id: 'all',        label: t('common.all'),         n: orders.length },
    { id: 'pending',    label: t('status.pending'),     n: orders.filter(o => o.status === 'pending').length },
    { id: 'approved',   label: t('status.approved'),    n: orders.filter(o => o.status === 'approved').length },
    { id: 'production', label: t('status.production'),  n: orders.filter(o => o.status === 'production').length },
    { id: 'shipping',   label: t('status.shipping'),    n: orders.filter(o => o.status === 'shipping').length },
    { id: 'delivered',  label: t('orders.tab.delivered'), n: orders.filter(o => o.status === 'delivered').length },
  ];

  const unpaid = state.unpaidOrders || [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {unpaid.length > 0 && (
        <PortalCard padding={18} style={{ background: '#FFF4E5', border: 'none' }}>
          <div style={{ fontSize: 13.5, fontWeight: 500, color: '#995200', marginBottom: 10 }}>
            {t(unpaid.length === 1 ? 'orders.unpaid.notice.one' : 'orders.unpaid.notice.other', { n: unpaid.length })}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {unpaid.map(u => (
              <Link key={u.id} href={'/portal/siparisler/' + u.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: '10px 14px', background: 'rgba(255,255,255,0.7)', borderRadius: 6, color: 'var(--ink)', textDecoration: 'none', fontSize: 13.5 }}>
                <span>{templateLabel(u, u.type)} · {u.recipient} · {fmtDate(u.date)}</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <strong>{fmtTL(u.amount)}</strong>
                  <StatusBadge status={u.status} size="sm" />
                  <span style={{ color: 'var(--accent)', fontWeight: 500 }}>{t('orders.unpaid.pay')}</span>
                </span>
              </Link>
            ))}
          </div>
        </PortalCard>
      )}

      <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
          {tabs.map(tab => (
            <button key={tab.id} onClick={() => setFilter(tab.id)} style={{
              padding: '8px 14px', fontSize: 13, fontWeight: 500,
              background: filter === tab.id ? 'var(--accent)' : 'transparent',
              color: filter === tab.id ? '#fff' : 'var(--ink-60)',
              border: '1px solid ' + (filter === tab.id ? 'var(--accent)' : 'var(--line)'),
              borderRadius: 999, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8,
            }}>
              {tab.label}
              <span style={{
                fontSize: 11, padding: '1px 7px', borderRadius: 999,
                background: filter === tab.id ? 'rgba(255,255,255,0.2)' : 'var(--line)',
                color: filter === tab.id ? '#fff' : 'var(--ink-60)',
              }}>{tab.n}</span>
            </button>
          ))}
        </div>
        <div style={{ flex: 1 }} />
        <div style={{ position: 'relative' }}>
          <input value={q} onChange={e => setQ(e.target.value)} placeholder={t('orders.search.placeholder')}
            style={{ padding: '9px 14px 9px 36px', fontSize: 13, border: '1px solid var(--line)', borderRadius: 6, width: 220, background: 'var(--paper)', outline: 'none' }} />
          <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--ink-40)' }}>
            <Icons.Search size={13} />
          </span>
        </div>
      </div>

      <PortalCard padding={0}>
        <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr 1fr 100px 130px 40px', padding: '14px 24px', borderBottom: '1px solid var(--line)', fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--ink-60)', fontWeight: 500, gap: 16 }}>
          <div>{t('orders.list.col.order')}</div>
          <div>{t('orders.list.col.typeRecipient')}</div>
          <div>{t('orders.list.col.dateTemplate')}</div>
          <div style={{ textAlign: 'right' }}>{t('orders.list.col.amount')}</div>
          <div>{t('orders.list.col.status')}</div>
          <div />
        </div>
        {filtered.length === 0 ? (
          <div style={{ padding: 80, textAlign: 'center', color: 'var(--ink-60)' }}>{t('orders.list.empty')}</div>
        ) : filtered.map((o, i) => (
          <div key={o.id} onClick={() => router.push('/portal/siparisler/' + o.id)}
            style={{
              display: 'grid', gridTemplateColumns: '120px 1fr 1fr 100px 130px 40px',
              padding: '16px 24px', borderBottom: i < filtered.length - 1 ? '1px solid var(--line)' : 'none',
              cursor: 'pointer', gap: 16, alignItems: 'center', transition: 'background 0.15s',
            }}
            onMouseEnter={e => (e.currentTarget as HTMLDivElement).style.background = 'var(--paper-warm)'}
            onMouseLeave={e => (e.currentTarget as HTMLDivElement).style.background = 'transparent'}
          >
            <div style={{ fontFamily: 'monospace', fontSize: 12, color: 'var(--ink-60)' }}>{o.id}</div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 500 }}>{templateLabel(o, o.type)}</div>
              <div style={{ fontSize: 12, color: 'var(--ink-60)', marginTop: 2 }}>{o.recipient}</div>
            </div>
            <div>
              <div style={{ fontSize: 13.5 }}>{fmtDate(o.date)}</div>
              <div style={{ fontSize: 12, color: 'var(--ink-60)', marginTop: 2 }}>{templateLabel(o, o.template)}</div>
            </div>
            <div style={{ textAlign: 'right', fontSize: 14, fontWeight: 500 }}>{fmtTL(o.amount)}</div>
            <div><StatusBadge status={o.status} size="sm" /></div>
            <Icons.Arrow size={14} />
          </div>
        ))}
      </PortalCard>
    </div>
  );
}

// ============ New Order Wizard ============
export function PortalOrderNew({ state }: { state: PortalState }) {
  const router = useRouter();
  const { t, fmtTL, fmtDate } = useT();
  const [step, setStep] = useState(0);
  const [data, setData] = useState<any>({
    productId: '',
    type: '',
    recipient: '', phone: '', addrId: '', addr: '', city: 'İstanbul',
    date: '', time: '10:00',
    palette: 'cream', concept: '',
    note: '', brandedCard: true,
    amount: 0,
  });
  const [done, setDone] = useState(false);
  const [newId, setNewId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [products, setProducts] = useState<{ id: string; name: string; description: string; price: number; imageUrl: string | null; vatRate: number; vatAmount: number; total: number }[] | null>(null);
  const [agreed, setAgreed] = useState(false);
  const update = (k: string, v: any) => setData((d: any) => ({ ...d, [k]: v }));

  useEffect(() => {
    fetch('/api/portal/urunler')
      .then(r => r.json())
      .then(d => setProducts(d.products || []))
      .catch(() => setProducts([]));
  }, []);

  const submitOrder = async () => {
    if (!agreed) {
      setError(t('orders.wizard.error.agreement'));
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/portal/siparis', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          productId: data.productId,
          recipient: data.recipient,
          addrId: data.addrId,
          addr: data.addr,
          city: data.city,
          date: data.date,
          time: data.time,
          palette: data.palette,
          concept: data.concept,
          note: data.note,
          recipientPhone: data.phone,
          amount: Number(data.amount) || 0,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.id
          ? t('orders.wizard.error.orderSaved', { error: json.error || t('orders.wizard.error.paymentStart') })
          : (json.error || t('orders.wizard.error.create')));
        return;
      }
      if (json.paymentPageUrl) {
        window.location.href = json.paymentPageUrl;
        return;
      }
      setNewId(json.id || '');
      setDone(true);
    } catch {
      setError(t('common.connectionError'));
    } finally {
      setSubmitting(false);
    }
  };

  const palettes = [
    { id: 'cream',  label: t('palette.cream'),               colors: ['#f5e8d8', '#fff', '#e0d6c0'] },
    { id: 'pastel', label: t('palette.pastel'),              colors: ['#f8d3da', '#fce0e8', '#e8a4b0'] },
    { id: 'sage',   label: t('palette.sage'),                colors: ['#a8b89e', '#fff', '#5c6e54'] },
    { id: 'autumn', label: t('palette.autumn'),              colors: ['#b87333', '#7a2828', '#d9a878'] },
    { id: 'brand',  label: t('orders.wizard.palette.brand'), colors: ['#1a4d8c', '#fff', '#e30d27'] },
  ];

  if (done) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24, padding: '60px 20px', textAlign: 'center' }}>
        <div style={{ width: 84, height: 84, borderRadius: '50%', background: 'var(--accent)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icons.Check size={42} />
        </div>
        <h2 className="serif" style={{ fontSize: 36, fontWeight: 500 }}>{t('orders.wizard.done.title')}</h2>
        <p style={{ color: 'var(--ink-60)', fontSize: 16, maxWidth: 520, lineHeight: 1.6 }}>
          {t('orders.wizard.done.body')}
        </p>
        <div style={{ display: 'flex', gap: 12 }}>
          {newId && <PortalButton variant="primary" onClick={() => router.push('/portal/siparisler/' + newId)}>{t('orders.wizard.done.viewOrder')}</PortalButton>}
          <PortalButton variant="ghost" onClick={() => router.push('/portal/dashboard')}>{t('orders.wizard.backToDashboard')}</PortalButton>
        </div>
      </div>
    );
  }

  if (products === null) {
    return <div style={{ padding: 60, textAlign: 'center', color: 'var(--ink-60)' }}>{t('common.loading')}</div>;
  }
  if (products.length === 0) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, padding: '70px 20px', textAlign: 'center', maxWidth: 560, margin: '0 auto' }}>
        <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'var(--accent-soft)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icons.Bouquet size={32} />
        </div>
        <h2 className="serif" style={{ fontSize: 28, fontWeight: 500 }}>{t('orders.wizard.noProducts.title')}</h2>
        <p style={{ color: 'var(--ink-60)', fontSize: 15, lineHeight: 1.6 }}>
          {t('orders.wizard.noProducts.body')}{' '}
          {fillNodes(t('orders.wizard.noProducts.contact'), { rep: <strong>{t('orders.wizard.noProducts.contactRep')}</strong> })}
        </p>
        <PortalButton variant="ghost" onClick={() => router.push('/portal/dashboard')}>{t('orders.wizard.backToDashboard')}</PortalButton>
      </div>
    );
  }

  const steps = [t('orders.wizard.step.product'), t('orders.wizard.step.recipient'), t('orders.wizard.step.design'), t('orders.wizard.step.review')];
  const cities = [
    { value: 'İstanbul', label: t('orders.wizard.city.istanbul') },
    { value: 'Ankara',   label: t('orders.wizard.city.ankara') },
    { value: 'İzmir',    label: t('orders.wizard.city.izmir') },
    { value: 'Antalya',  label: t('orders.wizard.city.antalya') },
    { value: 'Bursa',    label: t('orders.wizard.city.bursa') },
  ];
  const cityLabel = (c: string) => cities.find(x => x.value === c)?.label || c;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 980, margin: '0 auto', width: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
        {steps.map((s, i) => (
          <React.Fragment key={i}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{
                width: 32, height: 32, borderRadius: '50%', fontSize: 13, fontWeight: 500,
                background: step >= i ? 'var(--accent)' : 'var(--line)',
                color: step >= i ? '#fff' : 'var(--ink-60)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>{step > i ? <Icons.Check size={14} /> : i + 1}</div>
              <span style={{ fontSize: 13, fontWeight: step === i ? 500 : 400, color: step >= i ? 'var(--ink)' : 'var(--ink-40)' }}>{s}</span>
            </div>
            {i < steps.length - 1 && <div style={{ flex: 1, height: 2, background: step > i ? 'var(--accent)' : 'var(--line)' }} />}
          </React.Fragment>
        ))}
      </div>

      <PortalCard padding={32}>
        {step === 0 && (
          <>
            <h2 className="serif" style={{ fontSize: 24, fontWeight: 500, marginBottom: 8 }}>{t('orders.wizard.product.title')}</h2>
            <p style={{ color: 'var(--ink-60)', fontSize: 14, marginBottom: 28 }}>{t('orders.wizard.product.subtitle')}</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 14 }}>
              {products.map(p => {
                const sel = data.productId === p.id;
                return (
                  <button key={p.id} onClick={() => { update('productId', p.id); update('type', p.name); update('amount', p.total); update('netAmount', p.price); update('vatRate', p.vatRate); update('vatAmount', p.vatAmount); }}
                    style={{
                      padding: 18, textAlign: 'left', background: sel ? 'var(--accent-soft)' : 'var(--paper-warm)',
                      border: '1px solid ' + (sel ? 'var(--accent)' : 'var(--line)'),
                      borderRadius: 8, cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: 10, position: 'relative',
                    }}>
                    {p.imageUrl ? (
                      <img src={p.imageUrl} alt={p.name} style={{ width: '100%', aspectRatio: '4/3', objectFit: 'cover', borderRadius: 6, display: 'block' }} />
                    ) : (
                      <div style={{ width: 40, height: 40, borderRadius: 8, background: 'var(--accent)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Icons.Bouquet size={18} />
                      </div>
                    )}
                    {sel && <span style={{ position: 'absolute', top: 12, right: 12, width: 26, height: 26, borderRadius: '50%', background: 'var(--accent)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icons.Check size={14} /></span>}
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 500 }}>{p.name}</div>
                      {p.description && <div style={{ fontSize: 12, color: 'var(--ink-60)', marginTop: 3 }}>{p.description}</div>}
                    </div>
                    <div>
                      <div style={{ fontSize: 13, color: 'var(--accent)', fontWeight: 500 }}>{fmtTL(p.price)} <span style={{ fontWeight: 400 }}>{t('orders.price.plusVat')}</span></div>
                      <div style={{ fontSize: 11.5, color: 'var(--ink-60)', marginTop: 2 }}>{t('orders.price.inclVat', { amount: fmtTL(p.total) })}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {step === 1 && (
          <>
            <h2 className="serif" style={{ fontSize: 24, fontWeight: 500, marginBottom: 24 }}>{t('orders.wizard.recipient.title')}</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }} className="form2">
              <PortalInput label={t('orders.field.recipient')} required placeholder={t('orders.wizard.recipient.placeholder')} value={data.recipient} onChange={e => update('recipient', e.target.value)} />
              <PortalSelect label={t('orders.wizard.addressBook')} value={data.addrId} onChange={e => update('addrId', e.target.value)}
                options={[{ value: '', label: t('orders.wizard.addressBook.new') }, ...state.addresses.map(a => ({ value: a.id, label: `${a.label} — ${a.city}` }))]} />
              <div style={{ gridColumn: 'span 2' }}><PortalInput label={t('orders.field.address')} required placeholder={t('orders.wizard.address.placeholder')} value={data.addr} onChange={e => update('addr', e.target.value)} /></div>
              <PortalSelect label={t('orders.wizard.city')} value={data.city} onChange={e => update('city', e.target.value)} options={cities} />
              <PortalInput label={t('orders.wizard.deliveryDate')} type="date" required min={new Date().toISOString().slice(0, 10)} value={data.date} onChange={e => update('date', e.target.value)} />
              <PortalInput label={t('orders.wizard.deliveryTime')} type="time" value={data.time} onChange={e => update('time', e.target.value)} />
              <PortalInput label={t('orders.field.contactPhone')} placeholder="+90 5xx xxx xx xx" value={data.phone} onChange={e => update('phone', e.target.value)} />
            </div>

            <label style={{ marginTop: 24, display: 'flex', alignItems: 'center', gap: 12, padding: 16, background: 'var(--paper-warm)', borderRadius: 8, cursor: 'pointer' }}>
              <input type="checkbox" checked={data.multiAddr} onChange={e => update('multiAddr', e.target.checked)} />
              <span style={{ flex: 1 }}>
                <div style={{ fontSize: 13.5, fontWeight: 500 }}>{t('orders.wizard.multiAddr.title')}</div>
                <div style={{ fontSize: 12, color: 'var(--ink-60)', marginTop: 2 }}>{t('orders.wizard.multiAddr.desc')}</div>
              </span>
              {data.multiAddr && <PortalButton size="sm" variant="ghost" icon={<Icons.Upload size={12} />}>{t('orders.wizard.multiAddr.upload')}</PortalButton>}
            </label>
          </>
        )}

        {step === 2 && (
          <>
            <h2 className="serif" style={{ fontSize: 24, fontWeight: 500, marginBottom: 24 }}>{t('orders.wizard.design.title')}</h2>

            <div style={{ marginBottom: 24 }}>
              <div style={{ fontSize: 12, fontWeight: 500, marginBottom: 10 }}>{t('orders.field.palette')}</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 10 }}>
                {palettes.map(p => {
                  const sel = data.palette === p.id;
                  return (
                    <button key={p.id} onClick={() => update('palette', p.id)} style={{
                      padding: 14, textAlign: 'left',
                      background: sel ? 'var(--accent-soft)' : 'var(--paper-warm)',
                      border: '1px solid ' + (sel ? 'var(--accent)' : 'var(--line)'),
                      borderRadius: 8, cursor: 'pointer',
                    }}>
                      <div style={{ display: 'flex', gap: 4, marginBottom: 8 }}>
                        {p.colors.map((c, i) => <span key={i} style={{ width: 22, height: 22, borderRadius: '50%', background: c, border: '1px solid rgba(0,0,0,0.06)' }} />)}
                      </div>
                      <div style={{ fontSize: 13, fontWeight: 500 }}>{p.label}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }} className="form2">
              <div style={{ gridColumn: 'span 2' }}><PortalTextarea label={t('orders.field.concept')} placeholder={t('orders.wizard.concept.placeholder')} value={data.concept} onChange={e => update('concept', e.target.value)} /></div>
              <div style={{ gridColumn: 'span 2' }}><PortalTextarea label={t('orders.field.cardNote')} placeholder={t('orders.wizard.cardNote.placeholder')} rows={2} value={data.note} onChange={e => update('note', e.target.value)} /></div>
            </div>

            <label style={{ marginTop: 18, display: 'flex', alignItems: 'center', gap: 12, padding: 14, background: 'var(--paper-warm)', borderRadius: 8 }}>
              <input type="checkbox" checked={data.brandedCard} onChange={e => update('brandedCard', e.target.checked)} />
              <span style={{ fontSize: 13.5 }}>{t('orders.wizard.brandedCard')}</span>
            </label>
          </>
        )}

        {step === 3 && (
          <>
            <h2 className="serif" style={{ fontSize: 24, fontWeight: 500, marginBottom: 8 }}>{t('orders.wizard.review.title')}</h2>
            <p style={{ color: 'var(--ink-60)', fontSize: 14, marginBottom: 28 }}>{t('orders.wizard.review.subtitle')}</p>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 30 }} className="review-grid">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <ReviewRow label={t('orders.wizard.review.product')} value={data.type || '—'} />
                <ReviewRow label={t('orders.field.recipient')} value={data.recipient || '—'} />
                {data.phone && <ReviewRow label={t('orders.wizard.review.phone')} value={data.phone} />}
                <ReviewRow label={t('orders.field.address')} value={`${data.addr || '—'}, ${cityLabel(data.city)}`} />
                <ReviewRow label={t('orders.wizard.review.date')} value={`${fmtDate(data.date)} · ${data.time}`} />
                <ReviewRow label={t('orders.wizard.review.palette')} value={palettes.find(p => p.id === data.palette)?.label || '—'} />
                {data.concept && <ReviewRow label={t('orders.wizard.review.concept')} value={data.concept} />}
                {data.note && <ReviewRow label={t('orders.field.cardNote')} value={`"${data.note}"`} />}
              </div>

              <div>
                <PortalCard padding={20} style={{ background: 'var(--accent)', color: '#fff', height: 'fit-content' }}>
                  <div className="overline" style={{ color: 'rgba(255,255,255,0.8)' }}>{t('orders.field.amount')}</div>
                  <div className="serif" style={{ fontSize: 42, marginTop: 8, lineHeight: 1 }}>{fmtTL(Number(data.amount) || 0)}</div>
                  <div style={{ fontSize: 12, opacity: 0.8, marginTop: 6 }}>{t('orders.wizard.review.paymentNote')}</div>
                  {data.netAmount !== undefined && (
                    <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid rgba(255,255,255,0.25)', display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12.5 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>{t('orders.price.subtotal')}</span><span>{fmtTL(Number(data.netAmount) || 0)}</span></div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>{t('orders.price.vat', { rate: Number(data.vatRate) || 0 })}</span><span>{fmtTL(Number(data.vatAmount) || 0)}</span></div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600 }}><span>{t('orders.price.total')}</span><span>{fmtTL(Number(data.amount) || 0)}</span></div>
                    </div>
                  )}
                </PortalCard>
                <label style={{ marginTop: 16, display: 'flex', gap: 10, fontSize: 12.5, lineHeight: 1.55, color: 'var(--ink-60)', cursor: 'pointer', alignItems: 'flex-start' }}>
                  <input
                    type="checkbox"
                    checked={agreed}
                    onChange={e => setAgreed(e.target.checked)}
                    style={{ marginTop: 2, accentColor: 'var(--accent)', flexShrink: 0, cursor: 'pointer' }}
                  />
                  <span>
                    {fillNodes(t('orders.wizard.agreement.text'), {
                      agreement: <a href="/mesafeli-satis-sozlesmesi" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)', textDecoration: 'underline' }}>{t('orders.wizard.agreement.salesAgreement')}</a>,
                      terms: <a href="/teslimat-iade" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)', textDecoration: 'underline' }}>{t('orders.wizard.agreement.deliveryTerms')}</a>,
                    })}
                  </span>
                </label>
              </div>
            </div>
          </>
        )}

        <div style={{ marginTop: 36, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--line)', paddingTop: 24 }}>
          {step > 0 ? <PortalButton variant="ghost" onClick={() => setStep(step - 1)} icon={<Icons.ArrowLeft size={14} />}>{t('common.back')}</PortalButton> : <PortalButton variant="ghost" onClick={() => router.push('/portal/dashboard')}>{t('common.cancel')}</PortalButton>}
          {step < 3
            ? <PortalButton variant="primary" onClick={() => setStep(step + 1)} iconRight={<Icons.Arrow size={14} />} disabled={step === 0 && !data.productId}>{t('common.continue')}</PortalButton>
            : <PortalButton variant="primary" size="lg" onClick={submitOrder} iconRight={<Icons.Arrow size={14} />} disabled={submitting || !agreed} style={{ opacity: agreed ? 1 : 0.6 }}>{submitting ? t('orders.wizard.processing') : t('orders.wizard.proceedToPayment')}</PortalButton>}
        </div>
        {error && (
          <div style={{ marginTop: 16, padding: '10px 14px', background: '#fdeaea', color: '#9b2c2c', borderRadius: 6, fontSize: 13 }}>{error}</div>
        )}

        <style>{`@media (max-width: 720px){ .form2 { grid-template-columns: 1fr !important; } .form2 > div[style*="span 2"] { grid-column: span 1 !important; } .review-grid { grid-template-columns: 1fr !important; } }`}</style>
      </PortalCard>
    </div>
  );
}

export function ReviewRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '140px 1fr', gap: 14, padding: '10px 0', borderBottom: '1px dashed var(--line)' }}>
      <div style={{ fontSize: 12, letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--ink-40)' }}>{label}</div>
      <div style={{ fontSize: 14 }}>{value}</div>
    </div>
  );
}

// ============ Order Detail / Timeline ============
type OrderEvent = {
  id: string;
  event_type: string | null;
  old_status: string | null;
  new_status: string | null;
  note: string | null;
  photo_url: string | null;
  created_at: string;
};

function fmtDateTime(iso: string, locale: string) {
  try {
    return new Date(iso).toLocaleString(locale, {
      day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export function PortalOrderDetail({ orderId, state }: { orderId: string; state: PortalState }) {
  const router = useRouter();
  const { t, tMaybe, locale, fmtTL, fmtDate, statusLabel } = useT();
  const { templateLabel, paletteLabel } = useOrderLabels();
  const o = [...(state.orders || []), ...(state.unpaidOrders || [])].find(x => x.id === orderId);
  const [events, setEvents] = useState<OrderEvent[] | null>(null);
  const [payResult, setPayResult] = useState<'basarili' | 'basarisiz' | null>(null);
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState('');

  useEffect(() => {
    const odeme = new URLSearchParams(window.location.search).get('odeme');
    if (odeme === 'basarili' || odeme === 'basarisiz') {
      setPayResult(odeme);
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  const retryPayment = async () => {
    setPaying(true);
    setPayError('');
    try {
      const res = await fetch('/api/portal/siparis/odeme', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ id: orderId }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.paymentPageUrl) { window.location.href = json.paymentPageUrl; return; }
      setPayError(json.error || t('orders.wizard.error.paymentStart'));
    } catch {
      setPayError(t('common.connectionError'));
    }
    setPaying(false);
  };

  useEffect(() => {
    let active = true;
    fetch('/api/portal/siparis/' + encodeURIComponent(orderId))
      .then(r => (r.ok ? r.json() : { events: [] }))
      .then(d => { if (active) setEvents(d.events || []); })
      .catch(() => { if (active) setEvents([]); });
    return () => { active = false; };
  }, [orderId]);

  if (!o) return <div style={{ padding: 60, textAlign: 'center' }}>{t('orders.detail.notFound')} <PortalButton variant="ghost" onClick={() => router.push('/portal/siparisler')}>{t('orders.detail.back')}</PortalButton></div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Link href="/portal/siparisler" style={{ fontSize: 12, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--ink-60)', cursor: 'pointer', textDecoration: 'none' }}>{t('orders.detail.backToOrders')}</Link>
      </div>

      {payResult === 'basarili' && !UNPAID_ORDER_STATUSES.includes(o.status) && (
        <div style={{ padding: '14px 18px', borderRadius: 6, background: 'var(--accent-soft)', color: 'var(--accent-deep)', fontSize: 14, display: 'flex', alignItems: 'center', gap: 10 }}>
          <Icons.Check size={16} /> {t('orders.detail.paymentSuccess')}
        </div>
      )}

      {UNPAID_ORDER_STATUSES.includes(o.status) && (
        <PortalCard padding={20} style={{ background: o.status === 'payment_failed' || payResult === 'basarisiz' ? '#FBE5E5' : '#FFF4E5', border: 'none' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
            <div style={{ fontSize: 14, color: o.status === 'payment_failed' || payResult === 'basarisiz' ? '#8B2424' : '#995200', lineHeight: 1.5 }}>
              {o.status === 'payment_failed' || payResult === 'basarisiz'
                ? t('orders.detail.paymentFailed')
                : t('orders.detail.paymentPending')}
              {payError && <div style={{ marginTop: 6, fontWeight: 500 }}>{payError}</div>}
            </div>
            <PortalButton variant="primary" onClick={retryPayment} disabled={paying} iconRight={<Icons.Arrow size={14} />}>
              {paying ? t('orders.detail.redirecting') : t('orders.detail.completePayment', { amount: fmtTL(o.amount) })}
            </PortalButton>
          </div>
        </PortalCard>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 14 }}>
        <div>
          <div style={{ fontSize: 12, fontFamily: 'monospace', color: 'var(--ink-60)' }}>{o.id}</div>
          <h2 className="serif" style={{ fontSize: 32, fontWeight: 500, marginTop: 4 }}>{templateLabel(o, o.type)}</h2>
          <div style={{ marginTop: 8 }}><StatusBadge status={o.status} /></div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24 }} className="dash-grid">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <PortalCard padding={28}>
            <h3 className="serif" style={{ fontSize: 20, fontWeight: 500, marginBottom: 22 }}>{t('orders.detail.timeline')}</h3>
            {events === null ? (
              <div style={{ fontSize: 13, color: 'var(--ink-60)' }}>{t('common.loading')}</div>
            ) : events.length === 0 ? (
              <div style={{ fontSize: 13, color: 'var(--ink-60)' }}>{t('orders.detail.noEvents')}</div>
            ) : (
              <div style={{ position: 'relative', paddingLeft: 28 }}>
                <div style={{ position: 'absolute', left: 11, top: 8, bottom: 8, width: 2, background: 'var(--line)' }} />
                {events.map((ev) => {
                  const label = ev.new_status
                    ? tMaybe(`orders.event.status.${ev.new_status}`, statusLabel(ev.new_status))
                    : (ev.event_type === 'photo_added' ? t('orders.event.photoAdded') : t('orders.event.update'));
                  return (
                    <div key={ev.id} style={{ position: 'relative', marginBottom: 22 }}>
                      <div style={{
                        position: 'absolute', left: -24, top: 2,
                        width: 22, height: 22, borderRadius: '50%',
                        background: 'var(--accent)', border: '2px solid var(--accent)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff',
                      }}>
                        <Icons.Check size={11} />
                      </div>
                      <div style={{ fontSize: 14, fontWeight: 500 }}>{label}</div>
                      <div style={{ fontSize: 12, color: 'var(--ink-40)', marginTop: 3 }}>{fmtDateTime(ev.created_at, locale)}</div>
                      {ev.note && (
                        <div style={{ fontSize: 12.5, color: 'var(--ink-60)', marginTop: 6, lineHeight: 1.5 }}>{ev.note}</div>
                      )}
                      {ev.photo_url && (
                        <img src={ev.photo_url} alt="" style={{ marginTop: 10, width: 120, height: 120, objectFit: 'cover', borderRadius: 6 }} />
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </PortalCard>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {o.photos && o.photos[0] && (PHOTOS as any)[o.photos[0]] && (
            <PortalCard padding={0}>
              <img src={(PHOTOS as any)[o.photos[0]]} alt="" style={{ width: '100%', aspectRatio: '4/3', objectFit: 'cover' }} />
            </PortalCard>
          )}

          <PortalCard padding={24}>
            <h4 style={{ fontSize: 13, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--ink-60)', marginBottom: 16 }}>{t('orders.detail.details')}</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <DetailLine label={t('orders.detail.template')} value={templateLabel(o, o.template)} />
              <DetailLine label={t('orders.field.recipient')} value={o.recipient} />
              {o.phone && <DetailLine label={t('orders.field.contactPhone')} value={o.phone} />}
              <DetailLine label={t('orders.field.address')} value={[o.addr, o.city].filter(Boolean).join(', ') || '—'} />
              <DetailLine label={t('orders.detail.delivery')} value={`${fmtDate(o.date)}`} />
              {o.netAmount !== undefined ? (
                <>
                  <DetailLine label={t('orders.price.subtotal')} value={fmtTL(o.netAmount)} />
                  <DetailLine label={t('orders.price.vat', { rate: o.vatRate || 0 })} value={fmtTL(o.vatAmount || 0)} />
                  <DetailLine label={t('orders.price.total')} value={fmtTL(o.amount)} />
                </>
              ) : (
                <DetailLine label={t('orders.field.amount')} value={fmtTL(o.amount)} />
              )}
              {o.palette && <DetailLine label={t('orders.field.palette')} value={paletteLabel(o)} />}
              {o.concept && <DetailLine label={t('orders.field.concept')} value={o.concept} />}
              {o.note && <DetailLine label={t('orders.field.cardNote')} value={`"${o.note}"`} />}
            </div>
          </PortalCard>
        </div>
      </div>
    </div>
  );
}

export function DetailLine({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <div style={{ fontSize: 11, letterSpacing: '0.16em', color: 'var(--ink-40)', textTransform: 'uppercase' }}>{label}</div>
      <div style={{ fontSize: 13.5, marginTop: 3 }}>{value}</div>
    </div>
  );
}

export function ChatBubble({ side, name, text, time }: { side: 'left' | 'right'; name: string; text: string; time: string }) {
  const isMine = side === 'right';
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: isMine ? 'flex-end' : 'flex-start' }}>
      <div style={{ fontSize: 11, color: 'var(--ink-40)', marginBottom: 4 }}>{name} · {time}</div>
      <div style={{
        maxWidth: '76%',
        padding: '10px 14px', borderRadius: 12,
        borderBottomRightRadius: isMine ? 2 : 12,
        borderBottomLeftRadius: isMine ? 12 : 2,
        background: isMine ? 'var(--accent)' : 'var(--paper-warm)',
        color: isMine ? '#fff' : 'var(--ink)',
        fontSize: 14, lineHeight: 1.5,
      }}>
        {text}
      </div>
    </div>
  );
}
