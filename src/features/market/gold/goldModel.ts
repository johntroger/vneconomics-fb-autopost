/**
 * Pure helpers for the /gia-vang/ page: unit conversion, product-name localisation,
 * history statistics and series alignment. No React, no network — unit tested in
 * tests/gold_page.test.mjs.
 */
import type { GoldBoardItem, GoldBrandBoard, GoldItemGroup } from '../marketFeedService.ts';

export type GoldLang = 'vi' | 'en' | 'zh';
export type GoldUnit = 'luong' | 'chi';
export type GoldRangeDays = 7 | 30 | 90 | 365;

/** 1 lượng (tael) = 10 chỉ = 37.5 g = 1.20565303 troy oz. */
export const TAEL_GRAMS = 37.5;
export const TAEL_TO_OZ = 1.20565303;
export const CHI_PER_TAEL = 10;

export interface SjcHistoryPoint {
  t: number; // unix seconds
  buy: number; // VND per tael
  sell: number;
}

export interface WorldHistoryPoint {
  t: number;
  usd: number; // USD per troy ounce
  vnd: number; // VND per tael at the current USD/VND rate
}

export interface GoldHistory {
  days: number;
  sjcBar: SjcHistoryPoint[];
  sjcRing: SjcHistoryPoint[];
  world: WorldHistoryPoint[];
  usdVnd: number;
  updatedAt: string;
  source: string;
}

export function worldVndPerTael(xauUsd: number, usdVnd: number): number {
  if (!Number.isFinite(xauUsd) || !Number.isFinite(usdVnd) || xauUsd <= 0 || usdVnd <= 0) return 0;
  return Math.round(xauUsd * TAEL_TO_OZ * usdVnd);
}

/** Price per selected unit (tael or chỉ) from a per-tael price. */
export function perUnit(vndPerTael: number, unit: GoldUnit): number {
  return unit === 'chi' ? vndPerTael / CHI_PER_TAEL : vndPerTael;
}

/** Vietnamese board convention: thousands of VND, e.g. 135,500 (nghìn đồng/lượng). */
export function formatThousands(vnd: number, lang: GoldLang): string {
  if (!Number.isFinite(vnd) || vnd <= 0) return '—';
  const locale = lang === 'vi' ? 'vi-VN' : lang === 'zh' ? 'zh-CN' : 'en-US';
  return Math.round(vnd / 1000).toLocaleString(locale);
}

/** Compact headline figure: 135.5 million → "135,5 tr" / "135.5M" / "1.355亿". */
export function formatMillions(vnd: number, lang: GoldLang): string {
  if (!Number.isFinite(vnd)) return '—';
  const sign = vnd < 0 ? '-' : '';
  const abs = Math.abs(vnd);
  if (lang === 'zh') {
    if (abs >= 1e8) return `${sign}${(abs / 1e8).toFixed(3)}亿`;
    return `${sign}${(abs / 1e4).toLocaleString('zh-CN', { maximumFractionDigits: 0 })}万`;
  }
  const millions = abs / 1e6;
  const digits = millions >= 100 ? 1 : 2;
  if (lang === 'vi') {
    return `${sign}${millions.toLocaleString('vi-VN', { minimumFractionDigits: digits, maximumFractionDigits: digits })} tr`;
  }
  return `${sign}${millions.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits })}M`;
}

export function formatSignedThousands(vnd: number, lang: GoldLang): string {
  if (!Number.isFinite(vnd) || vnd === 0) return '0';
  const locale = lang === 'vi' ? 'vi-VN' : lang === 'zh' ? 'zh-CN' : 'en-US';
  const k = Math.round(vnd / 1000);
  return `${k > 0 ? '+' : ''}${k.toLocaleString(locale)}`;
}

export function pct(part: number, whole: number): number {
  if (!Number.isFinite(part) || !Number.isFinite(whole) || whole === 0) return 0;
  return (part / whole) * 100;
}

function stripVietnamese(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D');
}

const NAME_RULES: Record<'en' | 'zh', Array<[RegExp, string]>> = {
  en: [
    [/^Vàng SJC\b/i, 'SJC gold bar'],
    [/Vàng tây trang sức/gi, 'Karat jewelry gold'],
    [/Vàng trang sức|Vàng nữ trang|Nữ trang|trang sức/gi, 'Jewelry gold'],
    [/Nhẫn tròn trơn/gi, 'Plain round ring'],
    [/Vàng nhẫn/gi, 'Gold ring'],
    [/Nhẫn Trơn/gi, 'Plain ring'],
    [/Nhẫn/gi, 'Ring'],
    [/Vàng miếng/gi, 'Gold bar'],
    [/Phúc Lộc Tài/gi, 'Phuc Loc Tai'],
    [/Kim Bảo/gi, 'Kim Bao'],
    [/Phượng Hoàng/gi, 'Phoenix'],
    [/nguyên liệu mua ngoài/gi, 'raw material buyback'],
    [/(\d+(?:[.,]\d+)?)\s*chỉ/gi, '$1 chi'],
    [/(\d+)L\b/g, '$1 tael'],
    [/^Vàng\s+/i, 'Gold '],
    [/\bVàng\b/gi, 'gold'],
    [/(\d),(\d)/g, '$1.$2'],
  ],
  zh: [
    [/^Vàng SJC\b/i, 'SJC 金条'],
    [/Vàng tây trang sức/gi, 'K金首饰'],
    [/Vàng trang sức|Vàng nữ trang|Nữ trang|trang sức/gi, '首饰金'],
    [/Nhẫn tròn trơn/gi, '素圆戒指'],
    [/Vàng nhẫn/gi, '金戒指'],
    [/Nhẫn Trơn/gi, '素金戒指'],
    [/Nhẫn/gi, '戒指'],
    [/Vàng miếng/gi, '金条'],
    [/Phúc Lộc Tài/gi, '福禄财'],
    [/Kim Bảo/gi, '金宝'],
    [/Phượng Hoàng/gi, '凤凰'],
    [/nguyên liệu mua ngoài/gi, '外购原料'],
    [/(\d+(?:[.,]\d+)?)\s*chỉ/gi, '$1钱'],
    [/(\d+)L\b/g, '$1两'],
    [/1KG/gi, '1公斤'],
    [/^Vàng\s+/i, '黄金 '],
    [/\bVàng\b/gi, '黄金'],
    [/(\d),(\d)/g, '$1.$2'],
    [/,\s*/g, '、'],
  ],
};

/** Localise an official Vietnamese gold product label (SJC/PNJ board) to EN or ZH. */
export function localizeGoldName(name: string, lang: GoldLang): string {
  if (lang === 'vi') return name;
  let out = name;
  for (const [re, rep] of NAME_RULES[lang]) out = out.replace(re, rep);
  return stripVietnamese(out).replace(/\s{2,}/g, ' ').trim();
}

export function groupLabel(group: GoldItemGroup, lang: GoldLang): string {
  const labels: Record<GoldItemGroup, Record<GoldLang, string>> = {
    bar: { vi: 'Vàng miếng', en: 'Bars', zh: '金条' },
    ring: { vi: 'Nhẫn trơn', en: 'Plain rings', zh: '素金戒指' },
    jewelry: { vi: 'Nữ trang', en: 'Jewelry', zh: '首饰金' },
  };
  return labels[group][lang];
}

export function findBoardItem(brands: GoldBrandBoard[] | undefined, brandId: string, group: GoldItemGroup): GoldBoardItem | null {
  const brand = (brands || []).find((b) => b.id === brandId);
  return brand?.items.find((it) => it.group === group) ?? null;
}

/** Last point strictly before the Vietnam calendar day of `refTs` (for day-over-day change). */
export function previousDayPoint<T extends { t: number }>(points: T[], refTs: number): T | null {
  const vnDay = (ts: number) => Math.floor((ts + 7 * 3600) / 86400);
  const today = vnDay(refTs);
  for (let i = points.length - 1; i >= 0; i -= 1) {
    if (vnDay(points[i].t) < today) return points[i];
  }
  return null;
}

/** Value of a step series at time t (last known point at or before t). */
export function valueAt<T extends { t: number }>(points: T[], t: number): T | null {
  let found: T | null = null;
  for (const p of points) {
    if (p.t <= t) found = p;
    else break;
  }
  return found ?? points[0] ?? null;
}

export interface GoldRangeStats {
  first: number;
  last: number;
  change: number;
  changePct: number;
  high: number;
  low: number;
  /** Average SJC sell premium over world gold (VND/tael) across the period. */
  avgPremium: number;
  avgPremiumPct: number;
  /** Average dealer buy/sell gap. */
  avgDealerGap: number;
}

export function computeRangeStats(sjc: SjcHistoryPoint[], world: WorldHistoryPoint[]): GoldRangeStats | null {
  if (sjc.length === 0) return null;
  const sells = sjc.map((p) => p.sell);
  const first = sjc[0].sell;
  const last = sjc[sjc.length - 1].sell;
  let premiumSum = 0;
  let premiumPctSum = 0;
  let premiumN = 0;
  let gapSum = 0;
  for (const p of sjc) {
    gapSum += p.sell - p.buy;
    if (world.length > 0) {
      const w = valueAt(world, p.t);
      if (w && w.vnd > 0) {
        premiumSum += p.sell - w.vnd;
        premiumPctSum += pct(p.sell - w.vnd, w.vnd);
        premiumN += 1;
      }
    }
  }
  return {
    first,
    last,
    change: last - first,
    changePct: pct(last - first, first),
    high: Math.max(...sells),
    low: Math.min(...sells),
    avgPremium: premiumN ? premiumSum / premiumN : 0,
    avgPremiumPct: premiumN ? premiumPctSum / premiumN : 0,
    avgDealerGap: gapSum / sjc.length,
  };
}

/** "Nice" axis ticks for a VND range, in whole millions. */
export function axisTicks(min: number, max: number, count = 5): number[] {
  if (!Number.isFinite(min) || !Number.isFinite(max) || max <= min) return [min];
  const rawStep = (max - min) / Math.max(1, count - 1);
  const mag = 10 ** Math.floor(Math.log10(rawStep));
  const norm = rawStep / mag;
  const step = (norm >= 5 ? 5 : norm >= 2.5 ? 2.5 : norm >= 2 ? 2 : 1) * mag;
  const start = Math.ceil(min / step) * step;
  const ticks: number[] = [];
  for (let v = start; v <= max + step * 1e-9; v += step) ticks.push(Math.round(v));
  return ticks;
}

/** dd/mm in Vietnam time (or with hour for short ranges). */
export function formatAxisDate(ts: number, withHour: boolean): string {
  const d = new Date((ts + 7 * 3600) * 1000);
  const dd = String(d.getUTCDate()).padStart(2, '0');
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  if (!withHour) return `${dd}/${mm}`;
  const hh = String(d.getUTCHours()).padStart(2, '0');
  return `${dd}/${mm} ${hh}h`;
}

/** Today's date in Vietnam as dd/mm/yyyy, for the page title. */
export function vnTodayLabel(now = Date.now()): string {
  const d = new Date(now + 7 * 3600 * 1000);
  return `${String(d.getUTCDate()).padStart(2, '0')}/${String(d.getUTCMonth() + 1).padStart(2, '0')}/${d.getUTCFullYear()}`;
}
