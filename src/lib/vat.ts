// Kurumsal satış: fiyatlar KDV hariç; ödeme anında KDV eklenir (kuruş hassasiyetinde).
export const DEFAULT_VAT_RATE = 20;

const round2 = (n: number) => Math.round(n * 100) / 100;

export function withVat(net: number, rate: number = DEFAULT_VAT_RATE) {
  const safeRate = Number.isFinite(rate) && rate >= 0 ? rate : DEFAULT_VAT_RATE;
  const netAmount = round2(net);
  const vatAmount = round2((netAmount * safeRate) / 100);
  return { netAmount, vatRate: safeRate, vatAmount, total: round2(netAmount + vatAmount) };
}
