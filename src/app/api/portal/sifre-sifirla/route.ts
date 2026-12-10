import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendMail } from "@/lib/resend";
import { SifreSifirlamaEmail } from "@/emails/sifre-sifirlama";
import { requestLang } from "@/lib/i18n/server";

const schema = z.object({ email: z.string().trim().email() });

// Şifre sıfırlama bağlantısını Resend ile gönderir. Hesabın var olup olmadığını dışarıya söylemez.
export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  const lang = await requestLang();
  if (!parsed.success) {
    return NextResponse.json({ error: lang === "en" ? "Please enter a valid email address." : "Geçerli bir e-posta adresi girin." }, { status: 422 });
  }
  const email = parsed.data.email.toLowerCase();
  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.generateLink({ type: "recovery", email });
  const tokenHash = data?.properties?.hashed_token;
  if (error || !tokenHash) {
    // Kayıtlı olmayan e-posta: aynı yanıt döner
    if (error && !/not.*found|no user/i.test(error.message)) console.error("[sifre-sifirla] link hatası:", error.message);
    return NextResponse.json({ ok: true });
  }
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.gaiacicegedair.com").replace(/\/$/, "");
  const resetUrl = `${siteUrl}/portal/sifre-yenile?token_hash=${encodeURIComponent(tokenHash)}`;
  try {
    await sendMail({
      to: email,
      subject: lang === "en" ? "Reset your password — GAIA Çiçeğe Dair" : "Şifre sıfırlama — GAIA Çiçeğe Dair",
      react: SifreSifirlamaEmail({ resetUrl, lang }),
    });
  } catch (err) {
    console.error("[sifre-sifirla] e-posta hatası:", err);
  }
  return NextResponse.json({ ok: true });
}
