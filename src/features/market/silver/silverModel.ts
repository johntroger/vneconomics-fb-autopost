import { TAEL_GRAMS, TAEL_TO_OZ } from '../gold/goldModel.ts';
import { formatNum, type CommodityQuote, type HistoryRange } from '../macro/macroModel.ts';
import type { MarketLang, Tri } from '../shared/text.ts';

export interface SilverItem {
  id: string;
  name: Tri;
  unit: 'tael' | 'kg';
  buy: number;
  sell: number | null;
}

/** ?feed=silver_vn (api/core/silver_prices.php) */
export interface SilverBoard {
  items: SilverItem[];
  priceAt: string | null;
  live: boolean;
  updatedAt: string;
  ch1d: number | null;
  ch1w: number | null;
  ch1m: number | null;
  ch1y: number | null;
  high52: number | null;
  low52: number | null;
  world: { silver: CommodityQuote | null; goldUsd: number | null; usdVnd: number | null; vndPerTael: number | null };
}

export interface SilverHistory {
  days: number;
  points: Array<{ t: number; buy: number; sell: number }>;
}

export type SilverDays = 7 | 30 | 90 | 365;
/** Khoảng xem: số ngày của Phú Quý và khoảng tương ứng của Yahoo. */
export const SILVER_RANGES: Array<{ id: SilverDays; world: HistoryRange; label: Tri }> = [
  { id: 7, world: '1mo', label: { vi: '7 ngày', en: '7 days', zh: '7 天' } },
  { id: 30, world: '1mo', label: { vi: '30 ngày', en: '30 days', zh: '30 天' } },
  { id: 90, world: '3mo', label: { vi: '3 tháng', en: '3 months', zh: '3 个月' } },
  { id: 365, world: '1y', label: { vi: '1 năm', en: '1 year', zh: '1 年' } },
];

export const TAELS_PER_KG = 1000 / TAEL_GRAMS;

export const usdOzToVndTael = (usdOz: number, usdVnd: number): number => (usdOz > 0 && usdVnd > 0 ? usdOz * TAEL_TO_OZ * usdVnd : 0);

export interface SilverFacts {
  bar: SilverItem | null;
  buy: number;
  sell: number;
  spread: number;
  /** mua xong bán lại ngay thì mất bao nhiêu % */
  spreadPct: number;
  worldVnd: number;
  premium: number;
  premiumPct: number;
  /** một ounce vàng đổi được bao nhiêu ounce bạc */
  ratio: number;
  /** thỏi 1 kg rẻ hơn bạc miếng bao nhiêu % tính trên mỗi lượng */
  kiloSaving: number | null;
}

export function silverFacts(b: SilverBoard | null): SilverFacts {
  const bar = b?.items.find((i) => i.id === 'bar1') ?? null;
  const kilo = b?.items.find((i) => i.id === 'kilo');
  const buy = bar?.buy ?? 0;
  const sell = bar?.sell ?? 0;
  const worldVnd = b?.world.vndPerTael ?? 0;
  const usd = b?.world.silver?.price ?? 0;
  return {
    bar,
    buy,
    sell,
    spread: sell - buy,
    spreadPct: sell > 0 ? ((sell - buy) / sell) * 100 : 0,
    worldVnd,
    premium: sell > 0 && worldVnd > 0 ? sell - worldVnd : 0,
    premiumPct: sell > 0 && worldVnd > 0 ? (sell / worldVnd - 1) * 100 : 0,
    ratio: usd > 0 && b?.world.goldUsd ? b.world.goldUsd / usd : 0,
    kiloSaving: kilo?.sell && sell > 0 ? (1 - kilo.sell / TAELS_PER_KG / sell) * 100 : null,
  };
}

export interface HoldingResult {
  cost: number;
  value: number;
  profit: number;
  profitPct: number;
  /** giá mua vào của cửa hàng cần đạt để hòa vốn */
  breakEvenBuy: number;
  /** từ giá mua vào hôm nay phải tăng thêm bao nhiêu % */
  needPct: number;
}

/** Lãi lỗ khi bán lại hôm nay: khách bán theo giá cửa hàng mua vào. */
export function holding(taels: number, paidPerTael: number, buyNow: number): HoldingResult | null {
  if (!(taels > 0) || !(paidPerTael > 0) || !(buyNow > 0)) return null;
  const cost = taels * paidPerTael;
  const value = taels * buyNow;
  return { cost, value, profit: value - cost, profitPct: (value / cost - 1) * 100, breakEvenBuy: paidPerTael, needPct: Math.max(0, (paidPerTael / buyNow - 1) * 100) };
}

/** Lịch sử bạc thế giới (USD/ounce) đổi ra đồng/lượng theo tỷ giá hôm nay, cắt cho khớp khoảng của giá trong nước. */
export function worldLine(points: Array<{ t: number; v: number }>, usdVnd: number, from: number): Array<{ t: number; v: number }> {
  return usdVnd > 0 ? points.filter((p) => p.t >= from).map((p) => ({ t: p.t, v: usdOzToVndTael(p.v, usdVnd) })) : [];
}

export const vndTael = (v: number, lang: MarketLang): string => (v > 0 ? formatNum(v, lang, 0) : '—');
