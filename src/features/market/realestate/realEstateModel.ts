import data from '../../../../api/core/real_estate.json' with { type: 'json' };
import type { MarketLang, Tri } from '../shared/text.ts';

export type CityId = 'hn' | 'hcm' | 'dn';
export type ByCity = Record<CityId, number>;

export interface Quarter {
  q: string;
  /** giá chung cư bình quân, triệu đồng/m2; null = không tìm được số công bố */
  price: ByCity | null;
  /** % so với quý 1/2019 */
  vs2019: ByCity | null;
  deals?: { total: number; homes: number; land: number };
  supply?: number;
  /** % căn mở bán đã có người mua */
  absorption?: number;
  src?: string[];
}

export const RE = data as unknown as {
  latest: string;
  cities: Array<Tri & { id: CityId; color: string }>;
  quarters: Quarter[];
  primary: { q: string; rows: Array<Tri & { price: number }> };
  inventory: { q: string; rows: Array<Tri & { id: string; units: number; qoq: number }> };
  credit: { asOf: string; total: number; ytd: number; share: number; business: number; businessYtd: number; home: number; homeYtd: number; npl: number };
  loan: { prefLow: number; prefHigh: number; floatLow: number; floatHigh: number };
  sources: Record<string, { label: string; url: string }>;
};

export function quarterLabel(q: string, lang: MarketLang): string {
  const [y, n] = q.split('Q');
  return lang === 'zh' ? `${y} 年第 ${n} 季度` : lang === 'en' ? `Q${n} ${y}` : `quý ${n}/${y}`;
}
export const quarterShort = (q: string): string => `Q${q.slice(5)}/${q.slice(2, 4)}`;

export const pricedQuarters = (qs: Quarter[] = RE.quarters): Array<Quarter & { price: ByCity; vs2019: ByCity }> => qs.filter((q): q is Quarter & { price: ByCity; vs2019: ByCity } => Boolean(q.price && q.vs2019));
export const latestPriced = () => pricedQuarters()[pricedQuarters().length - 1];

/** % thay đổi giữa hai quý có số, null khi thiếu một trong hai. */
export function priceChange(city: CityId, from: string, to: string, qs: Quarter[] = RE.quarters): number | null {
  const a = qs.find((x) => x.q === from)?.price?.[city];
  const b = qs.find((x) => x.q === to)?.price?.[city];
  return a && b ? (b / a - 1) * 100 : null;
}

export interface HomeInput {
  /** triệu đồng/m2 */
  pricePerM2: number;
  area: number;
  /** thu nhập cả nhà mỗi tháng, triệu đồng */
  income: number;
  downPct: number;
  years: number;
  /** %/năm sau ưu đãi */
  rate: number;
}

export interface HomeResult {
  price: number;
  /** để dành toàn bộ thu nhập thì bao nhiêu năm đủ tiền */
  yearsOfIncome: number;
  down: number;
  loan: number;
  /** trả đều gốc và lãi mỗi tháng, triệu đồng */
  monthly: number;
  /** tỷ lệ tiền trả nợ trên thu nhập, % */
  debtShare: number;
  /** thu nhập cần có để tiền trả nợ không quá 40% */
  incomeNeeded: number;
}

export const SAFE_DEBT_SHARE = 40;

export function buyHome(i: HomeInput): HomeResult | null {
  if (!(i.pricePerM2 > 0 && i.area > 0 && i.income > 0 && i.years > 0) || i.downPct < 0 || i.downPct > 100 || i.rate < 0) return null;
  const price = i.pricePerM2 * i.area;
  const down = (price * i.downPct) / 100;
  const loan = price - down;
  const r = i.rate / 1200;
  const n = Math.round(i.years * 12);
  const monthly = r > 0 ? (loan * r) / (1 - (1 + r) ** -n) : loan / n;
  return { price, yearsOfIncome: price / (i.income * 12), down, loan, monthly, debtShare: (monthly / i.income) * 100, incomeNeeded: monthly / (SAFE_DEBT_SHARE / 100) };
}
