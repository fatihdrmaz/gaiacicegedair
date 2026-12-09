import { cookies, headers } from 'next/headers';
import type { SupabaseClient } from '@supabase/supabase-js';
import { LANG_COOKIE, detectLang, normalizeLang, type Lang } from './define';

// İsteğin dili: portaldaki TR/EN seçimi (çerez), yoksa tarayıcı dili.
export async function requestLang(): Promise<Lang> {
  const [c, h] = await Promise.all([cookies(), headers()]);
  return detectLang(c.get(LANG_COOKIE)?.value, h.get('accept-language'));
}

// Firma kullanıcısının e-posta dili (portaldaki son seçimi, auth user_metadata.lang).
export async function userLang(admin: SupabaseClient, userId: string | null | undefined): Promise<Lang> {
  if (!userId) return 'tr';
  const { data } = await admin.auth.admin.getUserById(userId);
  return normalizeLang(data.user?.user_metadata?.lang as string | undefined) ?? 'tr';
}

// Firma tarafı API uçlarının Türkçe hata mesajlarının İngilizce karşılıkları.
const API_ERRORS_EN: Record<string, string> = {
  'Giriş gerekli': 'Please sign in.',
  'Geçersiz istek': 'Invalid request.',
  'Form hatalı': 'Please check the form.',
  'Firma kaydı bulunamadı': 'Company account not found.',
  'id gerekli': 'ID is required.',
  'Ad soyad gerekli': 'Full name is required.',
  'Geçerli e-posta gerekli': 'A valid email address is required.',
  'Telefon gerekli': 'Phone number is required.',
  'Firma ünvanı gerekli': 'Company name is required.',
  'Yetkili adı gerekli': "Contact person's name is required.",
  'Şifre en az 8 karakter olmalı': 'Password must be at least 8 characters.',
  'Bu e-posta ile zaten bir hesap var.': 'An account with this email already exists.',
  'Hesap oluşturulamadı.': 'The account could not be created.',
  'Firma kaydı oluşturulamadı.': 'The company account could not be created.',
  'Çalışan eklenemedi': 'The employee could not be added.',
  'Çalışan silinemedi': 'The employee could not be removed.',
  'Etiket gerekli': 'Label is required.',
  'Adres gerekli': 'Address is required.',
  'Adres eklenemedi': 'The address could not be added.',
  'Adres silinemedi': 'The address could not be removed.',
  'Ürün seçilmedi': 'Please select a product.',
  'Alıcı gerekli': 'Recipient is required.',
  'Teslim tarihi gerekli': 'Delivery date is required.',
  'Sipariş eksik veya hatalı': 'The order is incomplete or invalid.',
  'Bu ürün firmanıza tanımlı değil.': 'This product is not available for your company.',
  'Sipariş oluşturulamadı': 'The order could not be created.',
  'Sipariş bulunamadı': 'Order not found.',
  'Ödeme sağlayıcısına ulaşılamadı': 'Could not reach the payment provider. Please try again.',
  'Ödeme başlatılamadı': 'The payment could not be started.',
  'Kart ödemesi şu an kullanılamıyor': 'Card payment is currently unavailable.',
  'Bu siparişin ödemesi zaten alınmış.': 'This order has already been paid.',
  'Sipariş tutarı geçersiz; GAIA ile iletişime geçin.': 'The order amount is invalid; please contact GAIA.',
};

export async function errorTranslator() {
  const lang = await requestLang();
  return (message?: string | null) => {
    const m = message || '';
    return lang === 'en' ? API_ERRORS_EN[m] ?? m : m;
  };
}
