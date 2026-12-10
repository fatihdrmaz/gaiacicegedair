import { NextResponse } from "next/server";
import { errorTranslator, userLang } from "@/lib/i18n/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendMail, GAIA_NOTIFY_EMAIL } from "@/lib/resend";
import { YeniSiparisEmail } from "@/emails/yeni-siparis";
import { SiparisDurumuEmail } from "@/emails/siparis-durumu";
import { TEMPLATE_LABELS } from "@/lib/portal-map";
import { iyzicoConfigured } from "@/lib/iyzico";
import { startCorporateCheckout } from "@/lib/corporate-checkout";
import { withVat } from "@/lib/vat";

const createSchema = z.object({
  productId: z.string().uuid("Ürün seçilmedi"),
  recipient: z.string().min(1, "Alıcı gerekli"),
  addrId: z.string().optional().default(""),
  addr: z.string().optional().default(""),
  city: z.string().optional().default("İstanbul"),
  date: z.string().min(1, "Teslim tarihi gerekli"),
  time: z.string().optional().default("10:00"),
  palette: z.string().optional().default(""),
  concept: z.string().optional().default(""),
  note: z.string().optional().default(""),
  recipientPhone: z.string().optional().default(""),
});

const patchSchema = z.object({
  id: z.string().uuid(),
  status: z.enum([
    "pending",
    "reviewing",
    "approved",
    "workshop",
    "shipping",
    "delivered",
    "rejected",
  ]),
});

export async function POST(req: Request) {
  const L = await errorTranslator();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: L("Giriş gerekli") }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: L("Geçersiz istek") }, { status: 400 });
  }

  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: L("Sipariş eksik veya hatalı"), issues: parsed.error.issues },
      { status: 422 },
    );
  }
  const d = parsed.data;

  const { data: company } = await supabase
    .from("companies")
    .select("id, name, email, phone, contact_name")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!company) {
    return NextResponse.json(
      { error: L("Firma kaydı bulunamadı") },
      { status: 403 },
    );
  }

  const admin = createAdminClient();

  // Ürün firmaya tanımlı mı? Fiyat sunucuda belirlenir.
  const { data: cp } = await admin
    .from("company_products")
    .select("price, products(*)")
    .eq("company_id", company.id)
    .eq("product_id", d.productId)
    .maybeSingle();

  if (!cp) {
    return NextResponse.json(
      { error: L("Bu ürün firmanıza tanımlı değil.") },
      { status: 403 },
    );
  }
  const product = cp.products as unknown as { name?: string; vat_rate?: number | string } | null;
  // Firma fiyatı KDV hariçtir; iyzico'dan KDV dahil toplam çekilir.
  const vat = withVat(Number(cp.price) || 0, product?.vat_rate === undefined ? undefined : Number(product.vat_rate));
  const price = vat.total;
  const productName = product?.name || "Ürün";

  const baseRow = {
    company_id: company.id,
    created_by: user.id,
    product_id: d.productId,
    template: productName,
    recipient_name: d.recipient,
    recipient_phone: d.recipientPhone || null,
    address_id: d.addrId || null,
    address_text: d.addr || null,
    city: d.city || null,
    delivery_date: d.date,
    delivery_time: d.time || "10:00",
    concept: d.concept || null,
    palette: d.palette || null,
    note: d.note || null,
    budget: price,
    requires_approval: false,
    // Kartla ödenen siparişler ödeme gelene kadar listelere/Kanban'a girmez
    status: iyzicoConfigured ? "awaiting_payment" : "pending",
  };
  const vatColumns = { net_amount: vat.netAmount, vat_rate: vat.vatRate, vat_amount: vat.vatAmount };
  let { data: order, error } = await admin
    .from("corporate_orders")
    .insert({ ...baseRow, ...vatColumns })
    .select("id, template, address_text, city, budget")
    .single();
  // migration 022 öncesi: KDV kırılımı sütunları yoksa toplamla kaydet
  if (error && /net_amount|vat_rate|vat_amount/.test(error.message)) {
    ({ data: order, error } = await admin
      .from("corporate_orders")
      .insert(baseRow)
      .select("id, template, address_text, city, budget")
      .single());
  }

  if (error || !order) {
    console.error("[portal/siparis] insert hatası:", error);
    return NextResponse.json({ error: L("Sipariş oluşturulamadı") }, { status: 500 });
  }

  await admin.from("order_events").insert({
    order_id: order.id,
    order_type: "corporate",
    event_type: "status_change",
    new_status: iyzicoConfigured ? "awaiting_payment" : "pending",
    note: iyzicoConfigured ? "Sipariş oluşturuldu, ödeme bekleniyor" : "Sipariş oluşturuldu",
    created_by: user.id,
  });

  // Kartla ödemede GAIA bildirimi ödeme alınınca (odeme/callback) gönderilir.
  if (!iyzicoConfigured) {
    try {
      await sendMail({
        to: GAIA_NOTIFY_EMAIL,
        subject: `Yeni kurumsal sipariş: ${company.name}`,
        react: YeniSiparisEmail({
          data: {
            company: company.name || "—",
            type: productName,
            recipient: d.recipient,
            address: `${d.addr}, ${d.city}`,
            deliveryDate: d.date,
            budget: price,
            requiresApproval: false,
            note: d.note,
          },
        }),
      });
    } catch (err) {
      console.error("[portal/siparis] e-posta hatası:", err);
    }
    // iyzico anahtarı yok — geliştirme modu, sipariş oluşturuldu kabul edilir
    return NextResponse.json({ ok: true, id: order.id, devMode: true });
  }
  try {
    const r = await startCorporateCheckout(req, order, company);
    if ("error" in r) return NextResponse.json({ error: L(r.error), id: order.id }, { status: 502 });
    return NextResponse.json({ ok: true, id: order.id, paymentPageUrl: r.paymentPageUrl });
  } catch (err) {
    console.error("[portal/siparis] iyzico hatası:", err);
    return NextResponse.json({ error: L("Ödeme sağlayıcısına ulaşılamadı"), id: order.id }, { status: 502 });
  }
}

// Kanban / admin durum güncellemesi
export async function PATCH(req: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Giriş gerekli" }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();
  if (profile?.role !== "admin") {
    return NextResponse.json({ error: "Yetki yok" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Geçersiz istek" }, { status: 400 });
  }

  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Geçersiz veri" }, { status: 422 });
  }
  const { id, status } = parsed.data;

  const admin = createAdminClient();
  const { data: existing } = await admin
    .from("corporate_orders")
    .select("status, template, recipient_name, companies(name, email, user_id)")
    .eq("id", id)
    .single();

  const { error } = await admin
    .from("corporate_orders")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", id);

  if (error) {
    console.error("[portal/siparis] güncelleme hatası:", error);
    return NextResponse.json({ error: "Güncellenemedi" }, { status: 500 });
  }

  await admin.from("order_events").insert({
    order_id: id,
    order_type: "corporate",
    event_type: "status_change",
    old_status: existing?.status || null,
    new_status: status,
    created_by: user.id,
  });

  // Firmaya durum bildirimi gönder (onaylandı / teslim edildi)
  if (status === "approved" || status === "delivered") {
    const company = existing?.companies as
      | { name?: string; email?: string; user_id?: string }
      | undefined;
    if (company?.email) {
      try {
        const lang = await userLang(admin, company.user_id);
        const subjects = {
          tr: { approved: "Siparişiniz onaylandı — GAIA Çiçeğe Dair", delivered: "Siparişiniz teslim edildi — GAIA Çiçeğe Dair" },
          en: { approved: "Your order has been approved — GAIA Çiçeğe Dair", delivered: "Your order has been delivered — GAIA Çiçeğe Dair" },
        };
        await sendMail({
          to: company.email,
          subject: subjects[lang][status],
          react: SiparisDurumuEmail({
            lang,
            recipientName: company.name || (lang === "en" ? "Customer" : "Firmamız"),
            orderType:
              TEMPLATE_LABELS[existing?.template || "custom"] ||
              existing?.template ||
              "Sipariş",
            status,
          }),
        });
      } catch (err) {
        console.error("[portal/siparis] durum e-postası hatası:", err);
      }
    }
  }

  return NextResponse.json({ ok: true });
}
