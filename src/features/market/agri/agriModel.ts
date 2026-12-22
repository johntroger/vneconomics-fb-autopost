/** Pure model for the Vietnamese farm-price page (/gia-nong-san/). Data comes from api/core/agri_prices.php. */
export type AgriLang = 'vi' | 'en' | 'zh';
export type Tri = { vi: string; en: string; zh: string };
export type AgriGroup = 'coffee' | 'pepper' | 'paddy' | 'riceExport' | 'fruit' | 'veg' | 'coffeeWorld' | 'china';
export type AgriRange = '3mo' | '1y' | '5y' | 'max';

export interface AgriItem {
  id: string;
  group: AgriGroup;
  product: string;
  name: Tri;
  stage: string;
  stageLabel: Tri;
  region: Tri;
  currency: 'VND' | 'USD' | 'CNY';
  unit: 'kg' | 't' | 'half-kg';
  freq: 'D' | 'W' | 'M';
  src: 'mae' | 'chocaphe' | 'giatieu';
  price: number;
  date: string;
  ageDays: number;
  change: number | null;
  prevDate: string | null;
  ch1w: number | null;
  ch1m: number | null;
  ch1y: number | null;
  high52: number;
  low52: number;
  points: number;
  since: string;
  spark: number[];
}

export interface AgriVfa {
  export: { date: string; rows: { country: Tri; grade: Tri; low: number; high: number; change: number }[] } | null;
  domestic: { from: string; to: string; rows: { id: string; name: Tri; max: number; avg: number; change: number }[] } | null;
}

export interface AgriData {
  items: AgriItem[];
  vfa: AgriVfa | null;
  sources: Record<string, { ok: boolean; at: string }>;
  live: boolean;
  updatedAt: string;
}

export interface AgriSeason {
  /** Median monthly price as % of that year's average, January first. */
  index: (number | null)[];
  years: number;
  from: number;
  to: number;
}

export interface AgriHistory {
  id: string;
  range: AgriRange;
  points: { t: number; v: number }[];
  season: AgriSeason | null;
}

export const AGRI_RANGES: { id: AgriRange; label: Tri }[] = [
  { id: '3mo', label: { vi: '3 tháng', en: '3M', zh: '3 个月' } },
  { id: '1y', label: { vi: '1 năm', en: '1Y', zh: '1 年' } },
  { id: '5y', label: { vi: '5 năm', en: '5Y', zh: '5 年' } },
  { id: 'max', label: { vi: 'Tất cả', en: 'All', zh: '全部' } },
];

export const pickTri = (t: Tri, lang: AgriLang): string => t[lang];

export const byGroup = (items: AgriItem[], g: AgriGroup): AgriItem[] => items.filter((i) => i.group === g);

export function averagePrice(items: AgriItem[]): number {
  return items.length ? items.reduce((a, i) => a + i.price, 0) / items.length : 0;
}

/** Average change against the previous quote, over rows that share the newest date. */
export function averageChange(items: AgriItem[]): number | null {
  const newest = items.reduce((d, i) => (i.date > d ? i.date : d), '');
  const rows = items.filter((i) => i.date === newest && i.change !== null);
  return rows.length ? rows.reduce((a, i) => a + (i.change as number), 0) / rows.length : null;
}

const locale = (lang: AgriLang) => (lang === 'vi' ? 'vi-VN' : lang === 'zh' ? 'zh-CN' : 'en-US');

export function formatPrice(v: number, lang: AgriLang, currency: AgriItem['currency'] = 'VND'): string {
  if (!Number.isFinite(v) || v <= 0) return '—';
  const d = currency === 'CNY' ? 2 : 0;
  return v.toLocaleString(locale(lang), { minimumFractionDigits: d, maximumFractionDigits: d });
}

export function formatDelta(v: number | null, lang: AgriLang, currency: AgriItem['currency'] = 'VND'): string {
  if (v === null || !Number.isFinite(v)) return '—';
  const d = currency === 'CNY' ? 2 : 0;
  const s = Math.abs(v).toLocaleString(locale(lang), { minimumFractionDigits: d, maximumFractionDigits: d });
  return Number(Math.abs(v).toFixed(d)) === 0 ? '0' : `${v > 0 ? '+' : '−'}${s}`;
}

export function unitLabel(i: Pick<AgriItem, 'currency' | 'unit'>, lang: AgriLang): string {
  if (i.currency === 'USD') return { vi: 'USD/tấn', en: 'USD/tonne', zh: '美元/吨' }[lang];
  if (i.currency === 'CNY') return { vi: 'tệ/0,5 kg', en: 'CNY/0.5 kg', zh: '元/斤' }[lang];
  return { vi: 'đ/kg', en: 'VND/kg', zh: '越南盾/公斤' }[lang];
}

/** "2026-12-18" → 18/12/2026 (vi), 2026-12-18 (en), 2026年12月18日 (zh). Monthly series show the month only. */
export function formatDay(iso: string, lang: AgriLang, monthly = false): string {
  const [y, m, d] = iso.split('-');
  if (!d) return iso;
  if (monthly) return lang === 'vi' ? `${m}/${y}` : lang === 'zh' ? `${y}年${Number(m)}月` : `${y}-${m}`;
  if (lang === 'vi') return `${d}/${m}/${y}`;
  return lang === 'zh' ? `${y}年${Number(m)}月${Number(d)}日` : iso;
}

/** USD per tonne → VND per kg. */
export const usdTonneToVndKg = (usd: number, usdVnd: number): number => (usd * usdVnd) / 1000;
/** CNY per 0.5 kg → VND per kg. */
export const cnyHalfKgToVndKg = (cny: number, cnyVnd: number): number => cny * 2 * cnyVnd;

export interface CoffeeBasis {
  domestic: number;
  worldUsd: number;
  worldVnd: number;
  diff: number;
  diffPct: number;
  domesticDate: string;
  worldDate: string;
}

/**
 * Domestic coffee against London Robusta converted at today's rate. Both legs use the same day when the domestic
 * series has it, otherwise the newest quote of each.
 */
export function coffeeBasis(items: AgriItem[], usdVnd: number): CoffeeBasis | null {
  const local = byGroup(items, 'coffee');
  const world = items.find((i) => i.id === 'cfw-robusta');
  if (!local.length || !world || !(usdVnd > 0)) return null;
  const domestic = averagePrice(local);
  const worldVnd = usdTonneToVndKg(world.price, usdVnd);
  return {
    domestic,
    worldUsd: world.price,
    worldVnd,
    diff: domestic - worldVnd,
    diffPct: ((domestic - worldVnd) / worldVnd) * 100,
    domesticDate: local.reduce((d, i) => (i.date > d ? i.date : d), ''),
    worldDate: world.date,
  };
}

/** Largest one-month moves among domestic products, one row per product so a fruit is not listed once per province. */
export function agriMovers(items: AgriItem[], n = 4): { up: AgriItem[]; down: AgriItem[] } {
  const pool = items.filter((i) => i.currency === 'VND' && i.ch1m !== null && i.ageDays <= 21);
  const best = new Map<string, AgriItem>();
  for (const i of pool) {
    const cur = best.get(i.product);
    // The longest series of a product is its most dependable one
    if (!cur || i.points > cur.points) best.set(i.product, i);
  }
  const rows = [...best.values()].sort((a, b) => (b.ch1m as number) - (a.ch1m as number));
  return {
    up: rows.filter((i) => (i.ch1m as number) > 0).slice(0, n),
    down: rows.filter((i) => (i.ch1m as number) < 0).reverse().slice(0, n),
  };
}

/** Where the price sits in its 52-week range (0..100); null until there is enough history. */
export function rangePct(i: AgriItem): number | null {
  if (i.points < 40 || !(i.high52 > i.low52)) return null;
  return Math.max(0, Math.min(100, ((i.price - i.low52) / (i.high52 - i.low52)) * 100));
}

export interface HarvestInput {
  areaHa: number;
  yieldTonneHa: number;
  price: number;
  costPerHa: number;
}

/** Revenue, profit and break-even price of one harvest. Costs are what the user types; nothing is assumed. */
export function harvestResult(i: HarvestInput): { outputKg: number; revenue: number; cost: number; profit: number; marginPct: number; breakEven: number } {
  const outputKg = Math.max(0, i.areaHa) * Math.max(0, i.yieldTonneHa) * 1000;
  const revenue = outputKg * Math.max(0, i.price);
  const cost = Math.max(0, i.areaHa) * Math.max(0, i.costPerHa);
  const profit = revenue - cost;
  return { outputKg, revenue, cost, profit, marginPct: revenue > 0 ? (profit / revenue) * 100 : 0, breakEven: outputKg > 0 ? cost / outputKg : 0 };
}

/** Highest and lowest month (0-based) of a seasonal index. */
export function seasonPeaks(s: AgriSeason): { high: number; low: number } | null {
  const rows = s.index.map((v, m) => ({ v, m })).filter((r): r is { v: number; m: number } => r.v !== null);
  if (rows.length < 10) return null;
  return {
    high: rows.reduce((a, r) => (r.v > a.v ? r : a)).m,
    low: rows.reduce((a, r) => (r.v < a.v ? r : a)).m,
  };
}

export function monthName(m: number, lang: AgriLang): string {
  if (lang === 'zh') return `${m + 1}月`;
  if (lang === 'en') return ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m];
  return `T${m + 1}`;
}
