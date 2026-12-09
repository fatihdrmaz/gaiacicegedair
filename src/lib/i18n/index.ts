import { interpolate, type Lang } from './define';
import { common } from './common';
import { auth } from './auth';
import { dashboard } from './dashboard';
import { orders } from './orders';

export * from './define';

const tr = { ...common.tr, ...auth.tr, ...dashboard.tr, ...orders.tr };
const en: Record<keyof typeof tr, string> = { ...common.en, ...auth.en, ...dashboard.en, ...orders.en };
const dict: Record<Lang, Record<string, string>> = { tr, en };

export type MsgKey = keyof typeof tr;
export type Vars = Record<string, string | number>;

export function translate(lang: Lang, key: MsgKey, vars?: Vars): string {
  return interpolate(dict[lang][key] ?? dict.tr[key] ?? key, vars);
}

// Dinamik anahtarlar (ör. `status.${s}`) için: tanımlı değilse yedek metni döndürür.
export function translateMaybe(lang: Lang, key: string, fallback: string, vars?: Vars): string {
  const s = dict[lang][key] ?? dict.tr[key];
  return s === undefined ? fallback : interpolate(s, vars);
}
