/**
 * Pure model for /thi-truong/vi-mo-hang-hoa/: commodity specs and unit conversions,
 * formatting, performance helpers, Petrolimex fuel helpers and IMF/World Bank series helpers.
 * No React, no network: everything here is unit-tested in tests/macro_page.test.mjs.
 */

export type MacroLang = 'vi' | 'en' | 'zh';
export type CommodityGroup = 'energy' | 'metals' | 'agri' | 'markets';
export type PerfKey = 'ch1d' | 'ch1w' | 'ch1m' | 'ch3m' | 'chYtd' | 'ch1y';
export type HistoryRange = '1mo' | '3mo' | '6mo' | '1y' | '5y' | '10y';
type Tri = { vi: string; en: string; zh: string };

/** How to turn one native quote into a local reference price. */
export type LocalUnit = 'litre' | 'kg' | 'tael' | 'none';

export interface CommoditySpec {
  symbol: string;
  key: string;
  group: CommodityGroup;
  name: Tri;
  /** Native quote unit after cents are turned into dollars. */
  unit: Tri;
  /** Native units per metric tonne (or per litre / tael for local conversions). */
  perLocal: number;
  local: LocalUnit;
  /** Why it matters for Vietnam, one short line. */
  note: Tri;
  color: string;
  decimals: number;
}

const LB_PER_T = 2204.62262;
const L_PER_BBL = 158.987295;
const L_PER_GAL = 3.785411784;
const OZ_PER_TAEL = 37.5 / 31.1034768;

export const COMMODITIES: CommoditySpec[] = [
  {
    symbol: 'BZ=F', key: 'brent', group: 'energy', color: '#7C3AED', decimals: 2,
    name: { vi: 'Dầu Brent', en: 'Brent crude', zh: '布伦特原油' },
    unit: { vi: 'USD/thùng', en: 'USD/bbl', zh: '美元/桶' },
    perLocal: 1 / L_PER_BBL, local: 'litre',
    note: { vi: 'Giá tham chiếu cho dầu thô xuất khẩu và giá xăng trong nước', en: 'Benchmark for Vietnam crude exports and pump prices', zh: '越南原油出口与国内油价的基准' },
  },
  {
    symbol: 'CL=F', key: 'wti', group: 'energy', color: '#6D28D9', decimals: 2,
    name: { vi: 'Dầu WTI', en: 'WTI crude', zh: 'WTI 原油' },
    unit: { vi: 'USD/thùng', en: 'USD/bbl', zh: '美元/桶' },
    perLocal: 1 / L_PER_BBL, local: 'litre',
    note: { vi: 'Dầu thô Mỹ, thường rẻ hơn Brent vài USD', en: 'US crude, usually a few dollars below Brent', zh: '美国原油，通常比布伦特低几美元' },
  },
  {
    symbol: 'NG=F', key: 'natgas', group: 'energy', color: '#0EA5E9', decimals: 3,
    name: { vi: 'Khí thiên nhiên', en: 'Natural gas', zh: '天然气' },
    unit: { vi: 'USD/MMBtu', en: 'USD/MMBtu', zh: '美元/百万英热' },
    perLocal: 0, local: 'none',
    note: { vi: 'Ảnh hưởng giá LNG nhập khẩu cho điện khí', en: 'Drives imported LNG costs for gas power', zh: '影响燃气发电进口液化天然气成本' },
  },
  {
    symbol: 'RB=F', key: 'gasoline', group: 'energy', color: '#DB2777', decimals: 3,
    name: { vi: 'Xăng RBOB', en: 'RBOB gasoline', zh: 'RBOB 汽油' },
    unit: { vi: 'USD/gallon', en: 'USD/gal', zh: '美元/加仑' },
    perLocal: 1 / L_PER_GAL, local: 'litre',
    note: { vi: 'Giá xăng thành phẩm thế giới, gần với giá nhập của xăng RON 95', en: 'World finished gasoline, close to Vietnam import cost', zh: '国际成品汽油价格，接近越南进口成本' },
  },
  {
    symbol: 'HO=F', key: 'diesel', group: 'energy', color: '#BE185D', decimals: 3,
    name: { vi: 'Dầu diesel (ULSD)', en: 'Diesel (ULSD)', zh: '柴油 (ULSD)' },
    unit: { vi: 'USD/gallon', en: 'USD/gal', zh: '美元/加仑' },
    perLocal: 1 / L_PER_GAL, local: 'litre',
    note: { vi: 'Tham chiếu cho giá dầu DO, chi phí vận tải', en: 'Reference for diesel pump prices and freight', zh: '柴油零售价与运输成本参考' },
  },
  {
    symbol: 'GC=F', key: 'gold', group: 'metals', color: '#CA8A04', decimals: 1,
    name: { vi: 'Vàng', en: 'Gold', zh: '黄金' },
    unit: { vi: 'USD/ounce', en: 'USD/oz', zh: '美元/盎司' },
    perLocal: OZ_PER_TAEL, local: 'tael',
    note: { vi: 'Quy đổi ra lượng để so với giá vàng SJC', en: 'Converted per tael to compare with SJC bars', zh: '按两换算以对比 SJC 金条' },
  },
  {
    symbol: 'SI=F', key: 'silver', group: 'metals', color: '#64748B', decimals: 2,
    name: { vi: 'Bạc', en: 'Silver', zh: '白银' },
    unit: { vi: 'USD/ounce', en: 'USD/oz', zh: '美元/盎司' },
    perLocal: OZ_PER_TAEL, local: 'tael',
    note: { vi: 'Kim loại quý và nguyên liệu pin mặt trời', en: 'Precious metal and solar panel input', zh: '贵金属及光伏原料' },
  },
  {
    symbol: 'PL=F', key: 'platinum', group: 'metals', color: '#94A3B8', decimals: 1,
    name: { vi: 'Bạch kim', en: 'Platinum', zh: '铂金' },
    unit: { vi: 'USD/ounce', en: 'USD/oz', zh: '美元/盎司' },
    perLocal: OZ_PER_TAEL, local: 'tael',
    note: { vi: 'Dùng trong bộ xúc tác ô tô và trang sức', en: 'Used in car catalysts and jewellery', zh: '用于汽车催化剂与珠宝' },
  },
  {
    symbol: 'HG=F', key: 'copper', group: 'metals', color: '#C2410C', decimals: 3,
    name: { vi: 'Đồng', en: 'Copper', zh: '铜' },
    unit: { vi: 'USD/pound', en: 'USD/lb', zh: '美元/磅' },
    perLocal: LB_PER_T, local: 'kg',
    note: { vi: 'Chỉ báo sức khỏe công nghiệp, đầu vào ngành điện tử, dây cáp', en: 'Industrial bellwether, input for electronics and cables', zh: '工业景气指标，电子与电缆原料' },
  },
  {
    symbol: 'ALI=F', key: 'aluminium', group: 'metals', color: '#475569', decimals: 0,
    name: { vi: 'Nhôm', en: 'Aluminium', zh: '铝' },
    unit: { vi: 'USD/tấn', en: 'USD/t', zh: '美元/吨' },
    perLocal: 1, local: 'kg',
    note: { vi: 'Nguyên liệu xây dựng, ô tô, bao bì', en: 'Input for construction, autos and packaging', zh: '建筑、汽车与包装原料' },
  },
  {
    symbol: 'HRC=F', key: 'steel', group: 'metals', color: '#334155', decimals: 0,
    name: { vi: 'Thép cán nóng (HRC Mỹ)', en: 'Hot-rolled steel (US HRC)', zh: '热轧钢 (美国 HRC)' },
    unit: { vi: 'USD/tấn ngắn', en: 'USD/short ton', zh: '美元/短吨' },
    perLocal: 1.10231131, local: 'kg',
    note: { vi: 'Tham chiếu cho ngành thép (HPG, HSG, NKG)', en: 'Reference for Vietnam steelmakers (HPG, HSG, NKG)', zh: '越南钢企参考 (HPG、HSG、NKG)' },
  },
  {
    symbol: 'KC=F', key: 'coffee', group: 'agri', color: '#78350F', decimals: 2,
    name: { vi: 'Cà phê Arabica', en: 'Arabica coffee', zh: '阿拉比卡咖啡' },
    unit: { vi: 'USD/pound', en: 'USD/lb', zh: '美元/磅' },
    perLocal: LB_PER_T, local: 'kg',
    note: { vi: 'Kéo theo giá Robusta, mặt hàng Việt Nam xuất khẩu số 1 thế giới', en: 'Leads Robusta, where Vietnam is the top exporter', zh: '带动罗布斯塔价格，越南为最大出口国' },
  },
  {
    symbol: 'ZR=F', key: 'rice', group: 'agri', color: '#65A30D', decimals: 2,
    name: { vi: 'Gạo thô (Chicago)', en: 'Rough rice (Chicago)', zh: '糙米 (芝加哥)' },
    unit: { vi: 'USD/cwt', en: 'USD/cwt', zh: '美元/英担' },
    perLocal: 22.0462262, local: 'kg',
    note: { vi: 'Tham chiếu thế giới cho gạo, Việt Nam xuất khẩu top 3', en: 'World reference for rice, Vietnam is a top-3 exporter', zh: '国际大米参考，越南为前三大出口国' },
  },
  {
    symbol: 'SB=F', key: 'sugar', group: 'agri', color: '#F472B6', decimals: 2,
    name: { vi: 'Đường thô', en: 'Raw sugar', zh: '原糖' },
    unit: { vi: 'USD/pound', en: 'USD/lb', zh: '美元/磅' },
    perLocal: LB_PER_T, local: 'kg',
    note: { vi: 'Ảnh hưởng giá đường, bánh kẹo, ethanol', en: 'Moves sugar, confectionery and ethanol costs', zh: '影响食糖、糖果与乙醇成本' },
  },
  {
    symbol: 'CT=F', key: 'cotton', group: 'agri', color: '#A3A3A3', decimals: 3,
    name: { vi: 'Bông', en: 'Cotton', zh: '棉花' },
    unit: { vi: 'USD/pound', en: 'USD/lb', zh: '美元/磅' },
    perLocal: LB_PER_T, local: 'kg',
    note: { vi: 'Nguyên liệu nhập khẩu chính của ngành dệt may', en: 'Key import for the textile and garment industry', zh: '纺织服装业主要进口原料' },
  },
  {
    symbol: 'CC=F', key: 'cocoa', group: 'agri', color: '#92400E', decimals: 0,
    name: { vi: 'Ca cao', en: 'Cocoa', zh: '可可' },
    unit: { vi: 'USD/tấn', en: 'USD/t', zh: '美元/吨' },
    perLocal: 1, local: 'kg',
    note: { vi: 'Biến động mạnh, ảnh hưởng ngành sô-cô-la', en: 'Highly volatile, drives chocolate costs', zh: '波动大，影响巧克力成本' },
  },
  {
    symbol: 'ZW=F', key: 'wheat', group: 'agri', color: '#D97706', decimals: 2,
    name: { vi: 'Lúa mì', en: 'Wheat', zh: '小麦' },
    unit: { vi: 'USD/giạ', en: 'USD/bu', zh: '美元/蒲式耳' },
    perLocal: 36.7437, local: 'kg',
    note: { vi: 'Việt Nam nhập khẩu để làm mì, bánh, thức ăn chăn nuôi', en: 'Imported for noodles, bread and animal feed', zh: '越南进口用于面条、面包与饲料' },
  },
  {
    symbol: 'ZC=F', key: 'corn', group: 'agri', color: '#EAB308', decimals: 2,
    name: { vi: 'Ngô', en: 'Corn', zh: '玉米' },
    unit: { vi: 'USD/giạ', en: 'USD/bu', zh: '美元/蒲式耳' },
    perLocal: 39.3680, local: 'kg',
    note: { vi: 'Đầu vào thức ăn chăn nuôi, Việt Nam nhập khẩu lớn', en: 'Animal feed input, a large Vietnam import', zh: '饲料原料，越南大量进口' },
  },
  {
    symbol: 'ZS=F', key: 'soybean', group: 'agri', color: '#84CC16', decimals: 2,
    name: { vi: 'Đậu tương', en: 'Soybeans', zh: '大豆' },
    unit: { vi: 'USD/giạ', en: 'USD/bu', zh: '美元/蒲式耳' },
    perLocal: 36.7437, local: 'kg',
    note: { vi: 'Khô đậu cho chăn nuôi, dầu ăn', en: 'Soymeal for livestock and cooking oil', zh: '豆粕饲料与食用油' },
  },
  {
    symbol: 'HE=F', key: 'hogs', group: 'agri', color: '#FB7185', decimals: 2,
    name: { vi: 'Heo nạc (Mỹ)', en: 'Lean hogs (US)', zh: '瘦肉猪 (美国)' },
    unit: { vi: 'USD/pound', en: 'USD/lb', zh: '美元/磅' },
    perLocal: LB_PER_T, local: 'kg',
    note: { vi: 'Tham khảo xu hướng giá thịt heo thế giới', en: 'Reference for the world pork price cycle', zh: '国际猪肉价格周期参考' },
  },
  {
    symbol: 'DX-Y.NYB', key: 'dxy', group: 'markets', color: '#146EBE', decimals: 2,
    name: { vi: 'Chỉ số đô la Mỹ (DXY)', en: 'US Dollar Index (DXY)', zh: '美元指数 (DXY)' },
    unit: { vi: 'điểm', en: 'points', zh: '点' },
    perLocal: 0, local: 'none',
    note: { vi: 'USD mạnh thường gây áp lực lên tỷ giá USD/VND', en: 'A strong dollar usually pressures USD/VND', zh: '美元走强通常给越南盾汇率带来压力' },
  },
  {
    symbol: '^TNX', key: 'ust10y', group: 'markets', color: '#0F766E', decimals: 3,
    name: { vi: 'Lợi suất TPCP Mỹ 10 năm', en: 'US 10-year Treasury yield', zh: '美国 10 年期国债收益率' },
    unit: { vi: '%/năm', en: '% p.a.', zh: '年利率 %' },
    perLocal: 0, local: 'none',
    note: { vi: 'Chi phí vốn toàn cầu, tác động dòng tiền vào thị trường mới nổi', en: 'Global cost of capital, moves flows into emerging markets', zh: '全球资金成本，影响新兴市场资金流' },
  },
  {
    symbol: 'USDVND=X', key: 'usdvnd', group: 'markets', color: '#059669', decimals: 0,
    name: { vi: 'Tỷ giá USD/VND', en: 'USD/VND', zh: '美元/越南盾' },
    unit: { vi: 'VND', en: 'VND', zh: '越南盾' },
    perLocal: 0, local: 'none',
    note: { vi: 'Dùng để quy đổi mọi giá hàng hóa ra tiền đồng', en: 'Used to convert every price into dong', zh: '用于将所有价格换算为越南盾' },
  },
];

export const GROUPS: { id: CommodityGroup; label: Tri }[] = [
  { id: 'energy', label: { vi: 'Năng lượng', en: 'Energy', zh: '能源' } },
  { id: 'metals', label: { vi: 'Kim loại', en: 'Metals', zh: '金属' } },
  { id: 'agri', label: { vi: 'Nông sản', en: 'Agriculture', zh: '农产品' } },
  { id: 'markets', label: { vi: 'Đô la & lãi suất', en: 'Dollar & yields', zh: '美元与利率' } },
];

export const PERF_KEYS: { id: PerfKey; label: Tri }[] = [
  { id: 'ch1d', label: { vi: '1 ngày', en: '1D', zh: '1日' } },
  { id: 'ch1w', label: { vi: '1 tuần', en: '1W', zh: '1周' } },
  { id: 'ch1m', label: { vi: '1 tháng', en: '1M', zh: '1月' } },
  { id: 'ch3m', label: { vi: '3 tháng', en: '3M', zh: '3月' } },
  { id: 'chYtd', label: { vi: 'Từ đầu năm', en: 'YTD', zh: '年初至今' } },
  { id: 'ch1y', label: { vi: '1 năm', en: '1Y', zh: '1年' } },
];

export const HISTORY_RANGES: { id: HistoryRange; label: Tri }[] = [
  { id: '1mo', label: { vi: '1T', en: '1M', zh: '1月' } },
  { id: '3mo', label: { vi: '3T', en: '3M', zh: '3月' } },
  { id: '6mo', label: { vi: '6T', en: '6M', zh: '6月' } },
  { id: '1y', label: { vi: '1N', en: '1Y', zh: '1年' } },
  { id: '5y', label: { vi: '5N', en: '5Y', zh: '5年' } },
  { id: '10y', label: { vi: '10N', en: '10Y', zh: '10年' } },
];

export interface CommodityQuote {
  symbol: string;
  name: string;
  currency: string;
  exchange?: string;
  price: number;
  prevClose: number;
  ch1d: number | null;
  ch1w: number | null;
  ch1m: number | null;
  ch3m: number | null;
  chYtd: number | null;
  ch1y: number | null;
  high52: number;
  low52: number;
  spark: number[];
  time: number;
  stale?: boolean;
}

export interface CommoditiesData {
  items: CommodityQuote[];
  live: boolean;
  updatedAt: string;
  source: string;
}

export interface CommodityHistory {
  symbol: string;
  range: HistoryRange;
  currency: string;
  points: { t: number; v: number }[];
}

export interface FuelItem {
  id: string;
  name: string;
  nameEn: string;
  zone1: number;
  zone2: number;
  order: number;
  modifiedAt: string;
}

export interface FuelData {
  items: FuelItem[];
  effectiveAt: string;
  history: { at: string; prices: Record<string, number> }[];
  live: boolean;
  updatedAt: string;
  source: string;
  sourceUrl?: string;
}

export interface ImfIndicator {
  unit: string;
  countries: Record<string, Record<string, number>>;
}

export interface MacroVnData {
  imf: Record<string, ImfIndicator>;
  wb: Record<string, { unit: string; code: string; series: Record<string, number> }>;
  weo: string;
  currentYear: number;
  live: boolean;
  updatedAt: string;
  source: string;
}

export function pick(t: Tri, lang: MacroLang): string {
  return lang === 'zh' ? t.zh : lang === 'en' ? t.en : t.vi;
}

export function specOf(symbol: string): CommoditySpec | undefined {
  return COMMODITIES.find((c) => c.symbol === symbol);
}

/** Yahoo quotes grains, softs and hogs in US cents ("USX"); return dollars. */
export function toUsd(price: number, currency: string): number {
  return currency === 'USX' ? price / 100 : price;
}

/**
 * Local reference price in VND: per litre for oil products, per tael (lượng) for precious
 * metals, per kg for everything sold by weight. 0 when there is no sensible conversion.
 */
export function localVnd(spec: CommoditySpec, priceUsd: number, usdVnd: number): number {
  if (!(priceUsd > 0) || !(usdVnd > 0) || spec.local === 'none' || !(spec.perLocal > 0)) return 0;
  if (spec.local === 'litre' || spec.local === 'tael') return priceUsd * spec.perLocal * usdVnd;
  // kg: perLocal is native units per tonne
  return (priceUsd * spec.perLocal * usdVnd) / 1000;
}

export function localUnitLabel(local: LocalUnit, lang: MacroLang): string {
  if (local === 'litre') return pick({ vi: 'đ/lít', en: 'VND/litre', zh: '越南盾/升' }, lang);
  if (local === 'tael') return pick({ vi: 'đ/lượng', en: 'VND/tael', zh: '越南盾/两' }, lang);
  if (local === 'kg') return pick({ vi: 'đ/kg', en: 'VND/kg', zh: '越南盾/公斤' }, lang);
  return '';
}

/** USD price per metric tonne for weight-based commodities, 0 otherwise. */
export function usdPerTonne(spec: CommoditySpec, priceUsd: number): number {
  return spec.local === 'kg' && priceUsd > 0 ? priceUsd * spec.perLocal : 0;
}

const locale = (lang: MacroLang) => (lang === 'vi' ? 'vi-VN' : lang === 'zh' ? 'zh-CN' : 'en-US');

export function formatNum(v: number | null | undefined, lang: MacroLang, decimals = 2): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return '—';
  return v.toLocaleString(locale(lang), { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

export function formatPct(v: number | null | undefined, lang: MacroLang, decimals = 2): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return '—';
  const s = Math.abs(v).toLocaleString(locale(lang), { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  return `${v > 0 ? '+' : v < 0 ? '−' : ''}${s}%`;
}

export function formatVnd(v: number, lang: MacroLang): string {
  if (!(v > 0)) return '—';
  const dec = v < 100 ? 1 : 0;
  return v.toLocaleString(locale(lang), { minimumFractionDigits: dec, maximumFractionDigits: dec });
}

/** "4,54 nghìn USD", "459 tỷ USD", "7,1 trăm triệu" style compaction for big macro numbers. */
export function formatCompact(v: number, lang: MacroLang, unit: 'USD' | 'people' = 'USD'): string {
  if (!Number.isFinite(v)) return '—';
  const abs = Math.abs(v);
  const n = (x: number, d = 1) => x.toLocaleString(locale(lang), { maximumFractionDigits: d });
  if (unit === 'people') {
    if (lang === 'zh') return `${n(v / 1e8, 2)} 亿人`;
    if (lang === 'en') return `${n(v / 1e6, 1)} million`;
    return `${n(v / 1e6, 1)} triệu người`;
  }
  if (abs >= 1e9) {
    if (lang === 'zh') return `${n(v / 1e8, 0)} 亿美元`;
    if (lang === 'en') return `$${n(v / 1e9, 1)} bn`;
    return `${n(v / 1e9, 1)} tỷ USD`;
  }
  return lang === 'en' ? `$${n(v, 0)}` : `${n(v, 0)} USD`;
}

export function signClass(v: number | null | undefined): string {
  if (v === null || v === undefined || !Number.isFinite(v) || v === 0) return 'text-ink-500';
  return v > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400';
}

/** Background for a performance heat cell, scaled so ±8% is full strength. */
export function heatColor(v: number | null | undefined): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return 'rgba(148,163,184,0.15)';
  const a = Math.min(1, Math.abs(v) / 8) * 0.75 + 0.08;
  return v >= 0 ? `rgba(5,150,105,${a.toFixed(2)})` : `rgba(225,29,72,${a.toFixed(2)})`;
}

/** Position of the price inside its 52-week range, 0..100. */
export function rangePosition(q: Pick<CommodityQuote, 'price' | 'high52' | 'low52'>): number {
  const span = q.high52 - q.low52;
  if (!(span > 0)) return 50;
  return Math.max(0, Math.min(100, ((q.price - q.low52) / span) * 100));
}

export function quotesByGroup(items: CommodityQuote[], group: CommodityGroup): { spec: CommoditySpec; quote: CommodityQuote }[] {
  return COMMODITIES.filter((s) => s.group === group)
    .map((spec) => ({ spec, quote: items.find((q) => q.symbol === spec.symbol) as CommodityQuote }))
    .filter((r) => r.quote && r.quote.price > 0);
}

/** Best and worst commodities (markets group excluded) over a period. */
export function movers(items: CommodityQuote[], key: PerfKey, n = 3): { up: CommodityQuote[]; down: CommodityQuote[] } {
  const tradable = items.filter((q) => {
    const s = specOf(q.symbol);
    return s && s.group !== 'markets' && !q.stale && typeof q[key] === 'number';
  });
  const sorted = [...tradable].sort((a, b) => (b[key] as number) - (a[key] as number));
  return {
    up: sorted.filter((q) => (q[key] as number) > 0).slice(0, n),
    down: sorted.filter((q) => (q[key] as number) < 0).reverse().slice(0, n),
  };
}

/** Average change of a group, the "sector" reading shown in the summary. */
export function groupAverage(items: CommodityQuote[], group: CommodityGroup, key: PerfKey): number | null {
  const vals = quotesByGroup(items, group)
    .map((r) => r.quote[key])
    .filter((v): v is number => typeof v === 'number' && Number.isFinite(v));
  if (!vals.length) return null;
  return vals.reduce((a, v) => a + v, 0) / vals.length;
}

export function historyStats(points: { t: number; v: number }[]): { first: number; last: number; change: number; changePct: number; high: number; low: number } | null {
  if (points.length < 2) return null;
  const first = points[0].v;
  const last = points[points.length - 1].v;
  const vals = points.map((p) => p.v);
  return {
    first,
    last,
    change: last - first,
    changePct: first > 0 ? ((last - first) / first) * 100 : 0,
    high: Math.max(...vals),
    low: Math.min(...vals),
  };
}

export function nearestPoint<T extends { t: number }>(points: T[], t: number): T | null {
  if (!points.length) return null;
  let best = points[0];
  for (const p of points) if (Math.abs(p.t - t) < Math.abs(best.t - t)) best = p;
  return best;
}

/** Nice axis ticks between lo and hi. */
export function niceTicks(lo: number, hi: number, count = 5): number[] {
  if (!(hi > lo)) return [lo];
  const raw = (hi - lo) / Math.max(1, count - 1);
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) || raw;
  const start = Math.ceil(lo / step) * step;
  const out: number[] = [];
  for (let v = start; v <= hi + step * 1e-9; v += step) out.push(Number(v.toFixed(10)));
  return out;
}

export function formatAxisDate(t: number, range: HistoryRange, lang: MacroLang): string {
  const d = new Date(t * 1000);
  const day = d.getUTCDate();
  const mon = d.getUTCMonth() + 1;
  const yr = d.getUTCFullYear();
  if (range === '5y' || range === '10y') return lang === 'zh' ? `${yr}年` : String(yr);
  if (range === '1y' || range === '6mo') return lang === 'zh' ? `${yr % 100}年${mon}月` : `${String(mon).padStart(2, '0')}/${String(yr % 100).padStart(2, '0')}`;
  return lang === 'zh' ? `${mon}月${day}日` : `${String(day).padStart(2, '0')}/${String(mon).padStart(2, '0')}`;
}

export function formatFullDate(t: number, lang: MacroLang): string {
  const d = new Date(t * 1000);
  const day = String(d.getUTCDate()).padStart(2, '0');
  const mon = String(d.getUTCMonth() + 1).padStart(2, '0');
  const yr = d.getUTCFullYear();
  if (lang === 'zh') return `${yr}年${d.getUTCMonth() + 1}月${d.getUTCDate()}日`;
  if (lang === 'en') return `${yr}-${mon}-${day}`;
  return `${day}/${mon}/${yr}`;
}

/** "15:00 17/12/2026" in Vietnam time from an ISO timestamp. */
export function vnDateTime(iso: string): string {
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return '';
  const d = new Date(ms + 7 * 3600_000);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getUTCHours())}:${p(d.getUTCMinutes())} ${p(d.getUTCDate())}/${p(d.getUTCMonth() + 1)}/${d.getUTCFullYear()}`;
}

/* ---------------------------- Fuel (Petrolimex) ---------------------------- */

export function fuelKind(item: Pick<FuelItem, 'name' | 'nameEn'>): 'gasoline' | 'diesel' | 'kerosene' | 'fueloil' {
  const s = `${item.name} ${item.nameEn}`.toLowerCase();
  if (s.includes('ron') || s.includes('xăng') || s.includes('e5') || s.includes('e10')) return 'gasoline';
  if (s.includes('do ') || s.includes('diesel') || /\bdo\b/.test(s)) return 'diesel';
  if (s.includes('hỏa') || s.includes('kerosene')) return 'kerosene';
  return 'fueloil';
}

/** Change of each product between the last two recorded price lists, in VND. */
export function fuelChanges(history: FuelData['history']): Record<string, number> {
  if (history.length < 2) return {};
  const cur = history[history.length - 1].prices;
  const prev = history[history.length - 2].prices;
  const out: Record<string, number> = {};
  for (const id of Object.keys(cur)) if (typeof prev[id] === 'number') out[id] = cur[id] - prev[id];
  return out;
}

/** Series for one product from the recorded history (zone 1). */
export function fuelSeries(history: FuelData['history'], id: string): { t: number; v: number }[] {
  return history
    .map((h) => ({ t: Math.floor(Date.parse(h.at) / 1000), v: h.prices[id] }))
    .filter((p) => Number.isFinite(p.t) && typeof p.v === 'number' && p.v > 0);
}

/**
 * Share of the pump price explained by the world product cost (before taxes, fees, the
 * price stabilisation fund and margins). A teaching approximation, not an official formula.
 */
export function worldCostShare(pumpVndPerLitre: number, worldUsdPerGallon: number, usdVnd: number): number {
  if (!(pumpVndPerLitre > 0) || !(worldUsdPerGallon > 0) || !(usdVnd > 0)) return 0;
  return ((worldUsdPerGallon / L_PER_GAL) * usdVnd) / pumpVndPerLitre * 100;
}

/* ------------------------------ Macro (IMF / WB) ------------------------------ */

export const COUNTRIES: { code: string; name: Tri; flag: string }[] = [
  { code: 'VNM', name: { vi: 'Việt Nam', en: 'Vietnam', zh: '越南' }, flag: '🇻🇳' },
  { code: 'CHN', name: { vi: 'Trung Quốc', en: 'China', zh: '中国' }, flag: '🇨🇳' },
  { code: 'IND', name: { vi: 'Ấn Độ', en: 'India', zh: '印度' }, flag: '🇮🇳' },
  { code: 'IDN', name: { vi: 'Indonesia', en: 'Indonesia', zh: '印度尼西亚' }, flag: '🇮🇩' },
  { code: 'THA', name: { vi: 'Thái Lan', en: 'Thailand', zh: '泰国' }, flag: '🇹🇭' },
  { code: 'MYS', name: { vi: 'Malaysia', en: 'Malaysia', zh: '马来西亚' }, flag: '🇲🇾' },
  { code: 'PHL', name: { vi: 'Philippines', en: 'Philippines', zh: '菲律宾' }, flag: '🇵🇭' },
  { code: 'SGP', name: { vi: 'Singapore', en: 'Singapore', zh: '新加坡' }, flag: '🇸🇬' },
  { code: 'KHM', name: { vi: 'Campuchia', en: 'Cambodia', zh: '柬埔寨' }, flag: '🇰🇭' },
];

export interface MacroIndicatorSpec {
  id: string;
  label: Tri;
  unit: Tri;
  decimals: number;
  /** true when a higher value is the better reading (for colouring and ranking). */
  higherIsBetter: boolean | null;
  hint: Tri;
}

export const IMF_INDICATORS: MacroIndicatorSpec[] = [
  {
    id: 'NGDP_RPCH', decimals: 1, higherIsBetter: true,
    label: { vi: 'Tăng trưởng GDP thực', en: 'Real GDP growth', zh: '实际 GDP 增长' },
    unit: { vi: '%/năm', en: '% y/y', zh: '同比 %' },
    hint: { vi: 'Tốc độ tăng của giá trị sản xuất sau khi loại trừ lạm phát', en: 'Growth in output after removing inflation', zh: '剔除通胀后的产出增长' },
  },
  {
    id: 'PCPIPCH', decimals: 1, higherIsBetter: false,
    label: { vi: 'Lạm phát CPI bình quân', en: 'CPI inflation (average)', zh: 'CPI 通胀 (年均)' },
    unit: { vi: '%/năm', en: '% y/y', zh: '同比 %' },
    hint: { vi: 'Mức tăng giá tiêu dùng bình quân cả năm', en: 'Average rise in consumer prices over the year', zh: '全年消费价格平均涨幅' },
  },
  {
    id: 'NGDPDPC', decimals: 0, higherIsBetter: true,
    label: { vi: 'GDP bình quân đầu người', en: 'GDP per capita', zh: '人均 GDP' },
    unit: { vi: 'USD', en: 'USD', zh: '美元' },
    hint: { vi: 'Theo giá hiện hành, quy USD theo tỷ giá thị trường', en: 'Current prices at market exchange rates', zh: '按现价与市场汇率计算' },
  },
  {
    id: 'PPPPC', decimals: 0, higherIsBetter: true,
    label: { vi: 'GDP đầu người theo sức mua (PPP)', en: 'GDP per capita (PPP)', zh: '人均 GDP (购买力平价)' },
    unit: { vi: 'USD PPP', en: 'Intl. $', zh: '国际元' },
    hint: { vi: 'Đã điều chỉnh theo mặt bằng giá từng nước, so sánh mức sống tốt hơn', en: 'Adjusted for local price levels, better for living standards', zh: '按各国物价调整，更适合比较生活水平' },
  },
  {
    id: 'NGDPD', decimals: 1, higherIsBetter: true,
    label: { vi: 'Quy mô GDP', en: 'GDP size', zh: 'GDP 规模' },
    unit: { vi: 'tỷ USD', en: 'USD bn', zh: '十亿美元' },
    hint: { vi: 'Tổng sản phẩm trong nước theo giá hiện hành', en: 'Gross domestic product at current prices', zh: '现价国内生产总值' },
  },
  {
    id: 'LUR', decimals: 1, higherIsBetter: false,
    label: { vi: 'Tỷ lệ thất nghiệp', en: 'Unemployment rate', zh: '失业率' },
    unit: { vi: '% lực lượng lao động', en: '% of labour force', zh: '占劳动力 %' },
    hint: { vi: 'Người trong độ tuổi lao động đang tìm việc', en: 'Share of the labour force looking for work', zh: '正在找工作的劳动力占比' },
  },
  {
    id: 'BCA_NGDPD', decimals: 1, higherIsBetter: null,
    label: { vi: 'Cán cân vãng lai', en: 'Current account balance', zh: '经常账户余额' },
    unit: { vi: '% GDP', en: '% of GDP', zh: '占 GDP %' },
    hint: { vi: 'Dương là thặng dư: thu ngoại tệ từ thương mại, dịch vụ, kiều hối lớn hơn chi', en: 'Positive means a surplus of foreign earnings', zh: '正值表示外汇收入大于支出' },
  },
  {
    id: 'GGXWDG_NGDP', decimals: 1, higherIsBetter: false,
    label: { vi: 'Nợ công (chính phủ)', en: 'Government debt', zh: '政府债务' },
    unit: { vi: '% GDP', en: '% of GDP', zh: '占 GDP %' },
    hint: { vi: 'Tổng nợ gộp của khu vực chính phủ theo chuẩn IMF', en: 'General government gross debt (IMF definition)', zh: '广义政府总债务 (IMF 口径)' },
  },
  {
    id: 'GGXCNL_NGDP', decimals: 1, higherIsBetter: true,
    label: { vi: 'Cân đối ngân sách', en: 'Fiscal balance', zh: '财政余额' },
    unit: { vi: '% GDP', en: '% of GDP', zh: '占 GDP %' },
    hint: { vi: 'Âm là bội chi ngân sách', en: 'Negative means a budget deficit', zh: '负值表示财政赤字' },
  },
];

export const WB_INDICATORS: { id: string; label: Tri; decimals: number }[] = [
  { id: 'exportsPctGdp', label: { vi: 'Xuất khẩu hàng hóa & dịch vụ', en: 'Exports of goods & services', zh: '商品与服务出口' }, decimals: 1 },
  { id: 'importsPctGdp', label: { vi: 'Nhập khẩu hàng hóa & dịch vụ', en: 'Imports of goods & services', zh: '商品与服务进口' }, decimals: 1 },
  { id: 'fdiPctGdp', label: { vi: 'FDI ròng vào', en: 'Net FDI inflows', zh: '外国直接投资净流入' }, decimals: 1 },
  { id: 'remittancesPctGdp', label: { vi: 'Kiều hối', en: 'Remittances', zh: '侨汇' }, decimals: 1 },
  { id: 'manufacturingPctGdp', label: { vi: 'Công nghiệp chế biến, chế tạo', en: 'Manufacturing value added', zh: '制造业增加值' }, decimals: 1 },
];

export interface YearPoint {
  year: number;
  value: number;
  forecast: boolean;
}

/** Year series for one IMF indicator and country; years from `currentYear` on are projections. */
export function imfSeries(data: MacroVnData | null, id: string, country = 'VNM', fromYear = 2000): YearPoint[] {
  const s = data?.imf?.[id]?.countries?.[country];
  if (!s) return [];
  const cy = data?.currentYear || new Date().getFullYear();
  return Object.entries(s)
    .map(([y, v]) => ({ year: Number(y), value: v, forecast: Number(y) >= cy }))
    .filter((p) => p.year >= fromYear && Number.isFinite(p.value))
    .sort((a, b) => a.year - b.year);
}

export function valueAt(series: YearPoint[], year: number): number | null {
  const p = series.find((s) => s.year === year);
  return p ? p.value : null;
}

/** Latest year that is not a projection. */
export function lastActual(series: YearPoint[]): YearPoint | null {
  const a = series.filter((p) => !p.forecast);
  return a.length ? a[a.length - 1] : null;
}

/** Average over an inclusive year window, ignoring missing years. */
export function averageBetween(series: YearPoint[], from: number, to: number): number | null {
  const vals = series.filter((p) => p.year >= from && p.year <= to).map((p) => p.value);
  return vals.length ? vals.reduce((a, v) => a + v, 0) / vals.length : null;
}

/** Compound annual growth between two years of a level series (e.g. GDP per capita). */
export function cagr(series: YearPoint[], from: number, to: number): number | null {
  const a = valueAt(series, from);
  const b = valueAt(series, to);
  if (a === null || b === null || !(a > 0) || to <= from) return null;
  return (Math.pow(b / a, 1 / (to - from)) - 1) * 100;
}

/** Countries ranked for one indicator and year; ties keep the COUNTRIES order. */
export function rankCountries(data: MacroVnData | null, id: string, year: number, higherIsBetter: boolean | null = true): { code: string; value: number; rank: number }[] {
  const rows = COUNTRIES.map((c) => ({ code: c.code, value: valueAt(imfSeries(data, id, c.code), year) }))
    .filter((r): r is { code: string; value: number } => r.value !== null);
  const dir = higherIsBetter === false ? 1 : -1;
  rows.sort((a, b) => dir * (a.value - b.value));
  return rows.map((r, i) => ({ ...r, rank: i + 1 }));
}

export function wbSeries(data: MacroVnData | null, id: string): YearPoint[] {
  const s = data?.wb?.[id]?.series;
  if (!s) return [];
  return Object.entries(s)
    .map(([y, v]) => ({ year: Number(y), value: v, forecast: false }))
    .sort((a, b) => a.year - b.year);
}
