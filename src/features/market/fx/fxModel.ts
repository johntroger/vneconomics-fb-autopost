/**
 * Pure helpers for the /ty-gia-ngoai-te/ page: currency metadata, number formatting per
 * language, bank comparison (best buy / best sell), converter maths, history statistics
 * and cross rates. No React, no network: unit tested in tests/fx_page.test.mjs.
 */

export type FxLang = 'vi' | 'en' | 'zh';
export type FxDays = 7 | 30 | 90 | 365;
export type FxRateKind = 'buyCash' | 'buyTransfer' | 'sell';

export const FX_DAYS: FxDays[] = [7, 30, 90, 365];

export interface FxRate {
  buyCash: number;
  buyTransfer: number;
  sell: number;
  sellCash?: number | null;
}

export interface FxBank {
  id: string;
  name: string;
  updatedAt: string;
  rates: Record<string, FxRate>;
  stale?: boolean;
}

export interface FxMarketQuote {
  usdVnd: number;
  prevClose: number | null;
  high52w: number | null;
  low52w: number | null;
  time: number;
  source: string;
}

export interface FxBanksData {
  banks: FxBank[];
  names: Record<string, string>;
  market: FxMarketQuote | null;
  updatedAt: string;
  source?: string;
  stale?: boolean;
}

export interface FxHistoryPoint {
  t: number; // unix seconds (noon, Vietnam time)
  buyCash: number;
  buyTransfer: number;
  sell: number;
}

export interface FxHistory {
  code: string;
  days: number;
  points: FxHistoryPoint[];
  market: { t: number; v: number }[];
  updatedAt: string;
  source: string;
}

export interface CurrencyMeta {
  code: string;
  flag: string;
  vi: string;
  en: string;
  zh: string;
  /** Typical decimals when quoting 1 unit in VND (JPY/KRW need decimals). */
  vndDecimals: number;
}

/** Display order: the currencies Vietnamese readers look up most come first. */
export const CURRENCIES: CurrencyMeta[] = [
  { code: 'USD', flag: '🇺🇸', vi: 'Đô la Mỹ', en: 'US dollar', zh: '美元', vndDecimals: 0 },
  { code: 'EUR', flag: '🇪🇺', vi: 'Euro', en: 'Euro', zh: '欧元', vndDecimals: 0 },
  { code: 'JPY', flag: '🇯🇵', vi: 'Yên Nhật', en: 'Japanese yen', zh: '日元', vndDecimals: 2 },
  { code: 'CNY', flag: '🇨🇳', vi: 'Nhân dân tệ', en: 'Chinese yuan', zh: '人民币', vndDecimals: 0 },
  { code: 'KRW', flag: '🇰🇷', vi: 'Won Hàn Quốc', en: 'South Korean won', zh: '韩元', vndDecimals: 2 },
  { code: 'GBP', flag: '🇬🇧', vi: 'Bảng Anh', en: 'British pound', zh: '英镑', vndDecimals: 0 },
  { code: 'AUD', flag: '🇦🇺', vi: 'Đô la Úc', en: 'Australian dollar', zh: '澳元', vndDecimals: 0 },
  { code: 'SGD', flag: '🇸🇬', vi: 'Đô la Singapore', en: 'Singapore dollar', zh: '新加坡元', vndDecimals: 0 },
  { code: 'THB', flag: '🇹🇭', vi: 'Baht Thái', en: 'Thai baht', zh: '泰铢', vndDecimals: 0 },
  { code: 'CAD', flag: '🇨🇦', vi: 'Đô la Canada', en: 'Canadian dollar', zh: '加元', vndDecimals: 0 },
  { code: 'CHF', flag: '🇨🇭', vi: 'Franc Thụy Sĩ', en: 'Swiss franc', zh: '瑞士法郎', vndDecimals: 0 },
  { code: 'HKD', flag: '🇭🇰', vi: 'Đô la Hồng Kông', en: 'Hong Kong dollar', zh: '港元', vndDecimals: 0 },
  { code: 'TWD', flag: '🇹🇼', vi: 'Đô la Đài Loan', en: 'New Taiwan dollar', zh: '新台币', vndDecimals: 0 },
  { code: 'NZD', flag: '🇳🇿', vi: 'Đô la New Zealand', en: 'New Zealand dollar', zh: '新西兰元', vndDecimals: 0 },
  { code: 'MYR', flag: '🇲🇾', vi: 'Ringgit Malaysia', en: 'Malaysian ringgit', zh: '马来西亚林吉特', vndDecimals: 0 },
  { code: 'INR', flag: '🇮🇳', vi: 'Rupee Ấn Độ', en: 'Indian rupee', zh: '印度卢比', vndDecimals: 0 },
  { code: 'RUB', flag: '🇷🇺', vi: 'Rúp Nga', en: 'Russian ruble', zh: '俄罗斯卢布', vndDecimals: 0 },
  { code: 'SEK', flag: '🇸🇪', vi: 'Krona Thụy Điển', en: 'Swedish krona', zh: '瑞典克朗', vndDecimals: 0 },
  { code: 'NOK', flag: '🇳🇴', vi: 'Krone Na Uy', en: 'Norwegian krone', zh: '挪威克朗', vndDecimals: 0 },
  { code: 'DKK', flag: '🇩🇰', vi: 'Krone Đan Mạch', en: 'Danish krone', zh: '丹麦克朗', vndDecimals: 0 },
  { code: 'KWD', flag: '🇰🇼', vi: 'Dinar Kuwait', en: 'Kuwaiti dinar', zh: '科威特第纳尔', vndDecimals: 0 },
  { code: 'SAR', flag: '🇸🇦', vi: 'Riyal Ả Rập Xê Út', en: 'Saudi riyal', zh: '沙特里亚尔', vndDecimals: 0 },
  { code: 'AED', flag: '🇦🇪', vi: 'Dirham UAE', en: 'UAE dirham', zh: '阿联酋迪拉姆', vndDecimals: 0 },
  { code: 'LAK', flag: '🇱🇦', vi: 'Kíp Lào', en: 'Lao kip', zh: '老挝基普', vndDecimals: 2 },
];

const META_BY_CODE: Record<string, CurrencyMeta> = Object.fromEntries(CURRENCIES.map((c) => [c.code, c]));

export function currencyMeta(code: string): CurrencyMeta {
  return META_BY_CODE[code] || { code, flag: '🏳️', vi: code, en: code, zh: code, vndDecimals: 0 };
}

export function currencyName(code: string, lang: FxLang): string {
  const m = currencyMeta(code);
  return lang === 'zh' ? m.zh : lang === 'en' ? m.en : m.vi;
}

/** Codes sorted in display order; unknown codes go last, alphabetically. */
export function sortCodes(codes: string[]): string[] {
  const order = new Map(CURRENCIES.map((c, i) => [c.code, i]));
  return [...new Set(codes)].sort((a, b) => (order.get(a) ?? 999) - (order.get(b) ?? 999) || a.localeCompare(b));
}

const LOCALE: Record<FxLang, string> = { vi: 'vi-VN', en: 'en-US', zh: 'zh-CN' };

/** A VND rate for one unit of foreign currency: "26.270" (vi), "26,270" (en), "157,09" for yen. */
export function formatRate(v: number | null | undefined, lang: FxLang, code = 'USD'): string {
  if (!v || !Number.isFinite(v) || v <= 0) return '—';
  const d = v < 1000 ? Math.max(2, currencyMeta(code).vndDecimals) : currencyMeta(code).vndDecimals;
  return v.toLocaleString(LOCALE[lang], { minimumFractionDigits: d, maximumFractionDigits: d });
}

/** Any amount with a sensible number of decimals for its currency. */
export function formatAmount(v: number, lang: FxLang, code: string): string {
  if (!Number.isFinite(v)) return '—';
  if (code === 'VND') return Math.round(v).toLocaleString(LOCALE[lang]);
  const abs = Math.abs(v);
  const maxD = abs >= 1 || abs === 0 ? 2 : Math.min(8, Math.ceil(-Math.log10(abs)) + 3);
  return v.toLocaleString(LOCALE[lang], { minimumFractionDigits: 2, maximumFractionDigits: maxD });
}

export function formatSigned(v: number, lang: FxLang, decimals = 0): string {
  if (!Number.isFinite(v)) return '—';
  const s = Math.abs(v).toLocaleString(LOCALE[lang], { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  return `${v > 0 ? '+' : v < 0 ? '−' : ''}${s}`;
}

export function formatPct(v: number | null | undefined, lang: FxLang, decimals = 2, signed = true): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return '—';
  const s = Math.abs(v).toLocaleString(LOCALE[lang], { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  return `${signed ? (v > 0 ? '+' : v < 0 ? '−' : '') : v < 0 ? '−' : ''}${s}%`;
}

/** Bank spread: how much dearer selling is than buying by transfer, in % of the buy price. */
export function spreadPct(r: FxRate | null | undefined): number | null {
  if (!r) return null;
  const buy = r.buyTransfer || r.buyCash;
  if (!buy || !r.sell) return null;
  return ((r.sell - buy) / buy) * 100;
}

/** Mid price (between buy-by-transfer and sell), the fairest single number for conversion. */
export function midRate(r: FxRate | null | undefined): number {
  if (!r) return 0;
  const buy = r.buyTransfer || r.buyCash;
  if (buy && r.sell) return (buy + r.sell) / 2;
  return r.sell || buy || 0;
}

export interface BankQuote {
  bankId: string;
  bankName: string;
  rate: FxRate;
}

export interface BestRates {
  quotes: BankQuote[];
  /** Highest price a bank pays for your cash (best place to sell cash). */
  bestBuyCash: BankQuote | null;
  /** Highest price a bank pays by transfer. */
  bestBuyTransfer: BankQuote | null;
  /** Lowest price a bank charges you (best place to buy). */
  bestSell: BankQuote | null;
}

export function compareBanks(banks: FxBank[], code: string): BestRates {
  const quotes = banks
    .map((b) => ({ bankId: b.id, bankName: b.name, rate: b.rates?.[code] }))
    .filter((q): q is BankQuote => Boolean(q.rate && (q.rate.sell > 0 || q.rate.buyTransfer > 0 || q.rate.buyCash > 0)));
  const pick = (key: FxRateKind, best: 'max' | 'min') => {
    const valid = quotes.filter((q) => q.rate[key] > 0);
    if (valid.length < 2) return null;
    return valid.reduce((a, b) => ((best === 'max' ? b.rate[key] > a.rate[key] : b.rate[key] < a.rate[key]) ? b : a));
  };
  return {
    quotes,
    bestBuyCash: pick('buyCash', 'max'),
    bestBuyTransfer: pick('buyTransfer', 'max'),
    bestSell: pick('sell', 'min'),
  };
}

/** All currency codes quoted by any bank, in display order. */
export function allCodes(banks: FxBank[]): string[] {
  return sortCodes(banks.flatMap((b) => Object.keys(b.rates || {})));
}

/**
 * Convert between any two currencies (VND included) through a VND rate table.
 * `kind` picks the bank price: when you hand foreign money to the bank it buys
 * (buyTransfer/buyCash); when you get foreign money it sells. 'mid' uses the middle.
 */
export function convertVia(
  amount: number,
  from: string,
  to: string,
  rates: Record<string, FxRate>,
  kind: 'bank' | 'mid' = 'mid',
  cash = false,
): number | null {
  if (!Number.isFinite(amount)) return null;
  if (from === to) return amount;
  const toVnd = (code: string): number | null => {
    if (code === 'VND') return 1;
    const r = rates[code];
    if (!r) return null;
    const v = kind === 'mid' ? midRate(r) : cash ? r.buyCash || r.buyTransfer : r.buyTransfer || r.buyCash;
    return v > 0 ? v : null;
  };
  const fromVnd = (code: string): number | null => {
    if (code === 'VND') return 1;
    const r = rates[code];
    if (!r) return null;
    const v = kind === 'mid' ? midRate(r) : cash ? r.sellCash || r.sell : r.sell;
    return v > 0 ? v : null;
  };
  const a = toVnd(from);
  const b = fromVnd(to);
  if (!a || !b) return null;
  return (amount * a) / b;
}

/** Fallback conversion with world cross rates quoted per 1 USD (open.er-api format). */
export function convertCross(amount: number, from: string, to: string, crossUsd: Record<string, number>): number | null {
  if (from === to) return amount;
  const f = from === 'USD' ? 1 : crossUsd[from];
  const t = to === 'USD' ? 1 : crossUsd[to];
  if (!f || !t) return null;
  return (amount / f) * t;
}

/** Matrix value: how many `col` for one `row`, using world cross rates. */
export function crossRate(row: string, col: string, crossUsd: Record<string, number>): number | null {
  return convertCross(1, row, col, crossUsd);
}

export interface FxHistoryStats {
  first: number;
  last: number;
  change: number;
  changePct: number;
  high: number;
  low: number;
  highT: number;
  lowT: number;
}

export function historyStats(points: FxHistoryPoint[], key: FxRateKind = 'sell'): FxHistoryStats | null {
  const pts = points.filter((p) => p[key] > 0);
  if (pts.length < 2) return null;
  const first = pts[0][key];
  const last = pts[pts.length - 1][key];
  let hi = pts[0];
  let lo = pts[0];
  for (const p of pts) {
    if (p[key] > hi[key]) hi = p;
    if (p[key] < lo[key]) lo = p;
  }
  return {
    first,
    last,
    change: last - first,
    changePct: ((last - first) / first) * 100,
    high: hi[key],
    low: lo[key],
    highT: hi.t,
    lowT: lo.t,
  };
}

/** Change against the previous distinct day in a history series (for the headline cards). */
export function dayChange(points: FxHistoryPoint[] | undefined, current: number, key: FxRateKind = 'sell'): number | null {
  if (!points || points.length < 2 || !current) return null;
  const todayNoon = points[points.length - 1].t;
  for (let i = points.length - 2; i >= 0; i -= 1) {
    if (points[i].t < todayNoon && points[i][key] > 0) return current - points[i][key];
  }
  return null;
}

export function nearestFxPoint<T extends { t: number }>(points: T[], t: number): T | null {
  if (points.length === 0) return null;
  let lo = 0;
  let hi = points.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (points[mid].t <= t) lo = mid;
    else hi = mid;
  }
  return Math.abs(points[lo].t - t) <= Math.abs(points[hi].t - t) ? points[lo] : points[hi];
}

/** Round, evenly spaced axis ticks. */
export function rateTicks(min: number, max: number, count = 5): number[] {
  if (!Number.isFinite(min) || !Number.isFinite(max) || max <= min) return [min];
  const rawStep = (max - min) / Math.max(1, count - 1);
  const mag = 10 ** Math.floor(Math.log10(rawStep));
  const norm = rawStep / mag;
  const step = (norm >= 5 ? 5 : norm >= 2.5 ? 2.5 : norm >= 2 ? 2 : 1) * mag;
  const start = Math.ceil(min / step) * step;
  const ticks: number[] = [];
  for (let i = 0; i < 20; i += 1) {
    const v = start + step * i;
    if (v > max + step * 1e-9) break;
    ticks.push(Number(v.toPrecision(12)));
  }
  return ticks;
}

/** "17/12" or "12/2026" (Vietnam time) for chart axes; full date for tooltips. */
export function formatFxDate(ts: number, days: number, full = false): string {
  const d = new Date((ts + 7 * 3600) * 1000);
  const dd = String(d.getUTCDate()).padStart(2, '0');
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  if (full) return `${dd}/${mm}/${d.getUTCFullYear()}`;
  if (days >= 365) return `${mm}/${d.getUTCFullYear()}`;
  return `${dd}/${mm}`;
}

/** Strip Vietnamese diacritics and case so "yen nhat" finds "Yên Nhật". */
export function normalizeFxSearch(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

export function matchesCurrency(code: string, query: string): boolean {
  const q = normalizeFxSearch(query);
  if (!q) return true;
  const m = currencyMeta(code);
  return [m.code, m.vi, m.en, m.zh].some((s) => normalizeFxSearch(s).includes(q));
}

/** Premium of the bank's selling price over the world (interbank) rate, in %. */
export function premiumPct(bankSell: number, world: number): number | null {
  if (!bankSell || !world) return null;
  return ((bankSell - world) / world) * 100;
}
