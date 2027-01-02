/**
 * Pure helpers for /gia-xang-dau/: products, price-review history, chart series, cost
 * calculators and the "what if the tax relief ends" estimate. No React, no network.
 */
import { fuelSeries, pick, type FuelData, type MacroLang } from '../macro/macroModel.ts';

type Tri = { vi: string; en: string; zh: string };
export type FuelId = 'ron95-v' | 'ron95-iii' | 'ron92' | 'do-0001s' | 'do-005s' | 'kerosene';

export interface FuelProduct {
  id: FuelId;
  name: Tri;
  use: Tri;
  color: string;
  /** World futures used as a yardstick (RBOB petrol or ULSD diesel). */
  world: 'RB=F' | 'HO=F';
  /** Share of ethanol, which carries no environmental tax. */
  ethanol: number;
  /** Environmental tax from 1/1/2027 under Resolution 579/2018/UBTVQH14, VND per litre. */
  envTax: number;
  /** Statutory excise rate, % (Law 66/2025/QH15). */
  excise: number;
}

export const FUEL_PRODUCTS: FuelProduct[] = [
  {
    id: 'ron95-iii', color: '#EA580C', world: 'RB=F', ethanol: 0.1, envTax: 4000, excise: 7,
    name: { vi: 'Xăng E10 RON 95-III', en: 'E10 RON 95-III petrol', zh: 'E10 RON 95-III 汽油' },
    use: { vi: 'Loại xăng phổ biến cho xe máy, ô tô', en: 'The common grade for motorbikes and cars', zh: '摩托车与汽车常用油品' },
  },
  {
    id: 'ron92', color: '#0D9488', world: 'RB=F', ethanol: 0.05, envTax: 4000, excise: 8,
    name: { vi: 'Xăng E5 RON 92-II', en: 'E5 RON 92-II petrol', zh: 'E5 RON 92-II 汽油' },
    use: { vi: 'Xe máy và ô tô đời cũ, tỷ số nén thấp', en: 'Older, low-compression engines', zh: '压缩比较低的老款车' },
  },
  {
    id: 'ron95-v', color: '#DB2777', world: 'RB=F', ethanol: 0.1, envTax: 4000, excise: 7,
    name: { vi: 'Xăng E10 RON 95-V', en: 'E10 RON 95-V petrol', zh: 'E10 RON 95-V 汽油' },
    use: { vi: 'Chuẩn khí thải mức 5, ít lưu huỳnh hơn', en: 'Level 5 emission grade, less sulphur', zh: '五级排放标准，含硫更低' },
  },
  {
    id: 'do-005s', color: '#2563EB', world: 'HO=F', ethanol: 0, envTax: 2000, excise: 0,
    name: { vi: 'Dầu diesel DO 0,05S-II', en: 'Diesel 0.05S-II', zh: '柴油 DO 0,05S-II' },
    use: { vi: 'Xe tải, xe khách, máy nông nghiệp, tàu cá', en: 'Trucks, coaches, farm machines, fishing boats', zh: '货车、客车、农机与渔船' },
  },
  {
    id: 'do-0001s', color: '#7C3AED', world: 'HO=F', ethanol: 0, envTax: 2000, excise: 0,
    name: { vi: 'Dầu diesel DO 0,001S-V', en: 'Diesel 0.001S-V', zh: '柴油 DO 0,001S-V' },
    use: { vi: 'Ô tô máy dầu đời mới, chuẩn mức 5', en: 'Modern diesel cars, level 5', zh: '新款柴油车，五级标准' },
  },
  {
    id: 'kerosene', color: '#64748B', world: 'HO=F', ethanol: 0, envTax: 1000, excise: 0,
    name: { vi: 'Dầu hỏa 2-K', en: 'Kerosene 2-K', zh: '煤油 2-K' },
    use: { vi: 'Đun nấu, thắp sáng, sản xuất nhỏ', en: 'Cooking, lighting, small workshops', zh: '炊事、照明与小型生产' },
  },
];

export const productOf = (id: string): FuelProduct => FUEL_PRODUCTS.find((p) => p.id === id) || FUEL_PRODUCTS[0];
export const fuelName = (id: string, lang: MacroLang): string => pick(productOf(id).name, lang);

export type Zone = 1 | 2;

/** Current price of a product (0 when the list does not carry it). */
export function priceOf(fuel: FuelData | null, id: string, zone: Zone = 1): number {
  const it = fuel?.items.find((f) => f.id === id);
  return it ? (zone === 2 ? it.zone2 : it.zone1) : 0;
}

type History = FuelData['history'];

export interface ReviewRow {
  t: number;
  prices: Record<string, number>;
  changes: Record<string, number>;
}

/** Every review, newest first. A change is measured against the last review that listed the product. */
export function reviewRows(history: History): ReviewRow[] {
  const last: Record<string, number> = {};
  const rows: ReviewRow[] = [];
  for (const h of history) {
    const t = Math.floor(Date.parse(h.at) / 1000);
    if (!Number.isFinite(t)) continue;
    const changes: Record<string, number> = {};
    for (const [id, v] of Object.entries(h.prices)) {
      if (last[id] !== undefined) changes[id] = v - last[id];
      last[id] = v;
    }
    rows.push({ t, prices: h.prices, changes });
  }
  return rows.reverse();
}

/** Price in force at time t (null before the first record). */
export function priceAt(history: History, id: string, t: number): number | null {
  let out: number | null = null;
  for (const p of fuelSeries(history, id)) {
    if (p.t > t) break;
    out = p.v;
  }
  return out;
}

export interface YearStats {
  year: number;
  ups: number;
  downs: number;
  high: { t: number; v: number };
  low: { t: number; v: number };
  first: number;
  last: number;
}

const vnYear = (t: number) => new Date((t + 7 * 3600) * 1000).getUTCFullYear();

/** Rises, falls, high and low of one product inside a calendar year (Vietnam time). */
export function yearStats(history: History, id: string, year: number): YearStats | null {
  const all = fuelSeries(history, id);
  const pts = all.filter((p) => vnYear(p.t) === year);
  if (!pts.length) return null;
  const before = all.filter((p) => vnYear(p.t) < year);
  const carried = before.length ? before[before.length - 1].v : pts[0].v;
  let prev = carried;
  let ups = 0;
  let downs = 0;
  let high = pts[0];
  let low = pts[0];
  for (const p of pts) {
    if (p.v > prev) ups += 1;
    if (p.v < prev) downs += 1;
    if (p.v > high.v) high = p;
    if (p.v < low.v) low = p;
    prev = p.v;
  }
  return { year, ups, downs, high, low, first: carried, last: pts[pts.length - 1].v };
}

/**
 * Chart series for the last `days` days. Pump prices hold still between reviews, so each
 * change is drawn as a step, starting from the price already in force and ending now.
 */
export function stepSeries(history: History, id: string, days: number, nowT: number): { t: number; v: number }[] {
  const from = nowT - days * 86400;
  const pts = fuelSeries(history, id).filter((p) => p.t <= nowT);
  const start = priceAt(history, id, from);
  const out: { t: number; v: number }[] = start !== null ? [{ t: from, v: start }] : [];
  for (const p of pts) {
    if (p.t <= from) continue;
    const prev = out[out.length - 1];
    if (prev && prev.v !== p.v) out.push({ t: p.t - 1, v: prev.v });
    out.push(p);
  }
  if (out.length && out[out.length - 1].t < nowT) out.push({ t: nowT, v: out[out.length - 1].v });
  return out;
}

const L_PER_GAL = 3.785411784;
/** World futures (USD per US gallon) in VND per litre. */
export function worldPerLitre(usdPerGallon: number, usdVnd: number): number {
  return usdPerGallon > 0 && usdVnd > 0 ? (usdPerGallon / L_PER_GAL) * usdVnd : 0;
}

/** Next expected review: Thursday 15:00 Vietnam time. */
export function nextReview(nowMs: number): number {
  const vn = new Date(nowMs + 7 * 3600_000);
  const days = (4 - vn.getUTCDay() + 7) % 7;
  let at = Date.UTC(vn.getUTCFullYear(), vn.getUTCMonth(), vn.getUTCDate() + days, 15) - 7 * 3600_000;
  if (at <= nowMs) at += 7 * 86400_000;
  return at;
}

export function monthlyCost(kmPerMonth: number, litresPer100: number, price: number): { litres: number; cost: number } {
  const litres = Math.max(0, kmPerMonth) * Math.max(0, litresPer100) / 100;
  return { litres, cost: litres * Math.max(0, price) };
}

/* -------------------------------- Taxes -------------------------------- */

/** Fuel tax relief (0 VND environmental tax, no VAT collected) runs to the end of this day. */
export const TAX_RELIEF_END = Date.UTC(2027, 2, 31, 17); // 00:00 1/4/2027 in Vietnam (Resolution 54/2026/NQ-CP)
export const TAX_AS_OF = '02/01/2027';

export interface TaxScenario {
  /** Share of the statutory environmental tax collected: 0, 0.5 or 1. */
  env: number;
  /** VAT rate, % (default 10% since 1/1/2027). */
  vat: number;
  /** Whether the statutory excise on petrol is collected again. */
  excise: boolean;
}

export interface TaxResult {
  base: number;
  excise: number;
  env: number;
  vat: number;
  total: number;
  added: number;
}

/**
 * Add taxes on top of a pump price. When `vatIncluded` is true (from 1/1/2027 onwards,
 * pump prices already include 10% VAT while environmental tax and petrol excise remain 0
 * until 31/3/2027), strip 10% VAT first to obtain the pre-VAT price before re-applying scenario taxes.
 * Simplification: excise is charged on the pre-VAT pump price instead of the wholesale price.
 */
export function applyTaxes(price: number, id: string, s: TaxScenario, vatIncluded = false): TaxResult {
  const p = productOf(id);
  const pump = Math.max(0, price);
  const preVat = vatIncluded ? pump / 1.1 : pump;
  const excise = s.excise ? preVat * (p.excise / 100) : 0;
  const env = p.envTax * (1 - p.ethanol) * s.env;
  const vat = (preVat + excise + env) * (s.vat / 100);
  const total = preVat + excise + env + vat;
  return { base: pump, excise, env, vat, total, added: total - pump };
}
