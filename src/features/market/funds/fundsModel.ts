/**
 * Pure model for /quy-mo-etf-trai-phieu/ (open-end funds, ETFs, bonds). No DOM, no network: tested in tests/funds_page.test.mjs.
 * Payload shapes come from api/core/funds_bonds.php.
 */
export type FundsLang = 'vi' | 'en' | 'zh';
export type FundType = 'STOCK' | 'BALANCED' | 'BOND';
export type FundPeriod = 'm1' | 'm3' | 'm6' | 'ytd' | 'y1' | 'y3' | 'y5';
export type ChartRange = '6m' | '1y' | '3y' | '5y' | 'all';
export type Tenor = 'm3' | 'm6' | 'm9' | 'y1' | 'y2' | 'y3' | 'y5' | 'y7' | 'y10' | 'y15' | 'y20';

export const FUND_TYPES: FundType[] = ['STOCK', 'BALANCED', 'BOND'];
export const FUND_PERIODS: FundPeriod[] = ['m1', 'm3', 'm6', 'ytd', 'y1', 'y3', 'y5'];
export const CHART_RANGES: ChartRange[] = ['6m', '1y', '3y', '5y', 'all'];
export const TENORS: Tenor[] = ['m3', 'm6', 'm9', 'y1', 'y2', 'y3', 'y5', 'y7', 'y10', 'y15', 'y20'];

/** Personal income tax on selling fund certificates or shares, share of proceeds. */
export const SELL_TAX = 0.001;
/** Open-end certificates held this long are exempt from the 0.1% tax (from 01/07/2026). */
export const TAX_FREE_MONTHS = 24;
/** Average daily turnover (million VND) that splits ETF liquidity into high / medium / low. */
export const LIQUID_HIGH_MN = 10_000;
export const LIQUID_MID_MN = 500;

export interface OpenFund {
  id: number;
  code: string;
  name: string;
  type: FundType;
  manager: string;
  nav: number;
  navDate: string;
  fee: number | null;
  since: number | null;
  d1: number | null;
  m1: number | null;
  m3: number | null;
  m6: number | null;
  ytd: number | null;
  y1: number | null;
  y3: number | null;
  y5: number | null;
  cagr3: number | null;
  all: number | null;
}
export interface OpenFundsData {
  funds: OpenFund[];
  updatedAt: string;
  source: string;
  stale?: boolean;
}
export type NavPoint = [string, number];
export interface FundHistory {
  id: number;
  code: string;
  points: NavPoint[];
}
export interface FeeTier {
  from: number;
  to: number | null;
  fee: number;
  unit: string;
}
export interface FundDetail {
  id: number;
  code: string;
  website: string;
  buyMin: number | null;
  holdingsAsOf: string;
  holdings: { code: string; industry: string; pct: number; bond: boolean }[];
  industries: { name: string; pct: number }[];
  fees: { buy: FeeTier[]; sell: FeeTier[] };
}
export interface EtfRow {
  s: string;
  index: string;
  manager: string;
  price: number;
  ref: number;
  traded: boolean;
  pct: number | null;
  vol: number;
  valMn: number;
  foreignNetMn: number;
  m1: number | null;
  m3: number | null;
  m6: number | null;
  ytd: number | null;
  y1: number | null;
  y3: number | null;
  avgValMn: number | null;
  spark: number[];
}
export interface PerfRow {
  m1: number | null;
  m3: number | null;
  m6: number | null;
  ytd: number | null;
  y1: number | null;
  y3: number | null;
  spark?: number[];
}
export interface EtfBoard {
  etfs: EtfRow[];
  benchmarks: Record<string, PerfRow>;
  session: boolean;
  updatedAt: string;
  source: string;
  stale?: boolean;
}
export type Curve = Partial<Record<Tenor, number>>;
export interface BondCurve {
  date: string;
  curve: Curve;
  compare: Partial<Record<'d1' | 'w1' | 'm1' | 'ytd' | 'y1', { date: string; curve: Curve }>>;
  /** [date, 2Y, 5Y, 10Y, 20Y] oldest first */
  history: [string, number | null, number | null, number | null, number | null][];
  pending: number;
  updatedAt: string;
  source: string;
  stale?: boolean;
}
export interface BondAuction {
  round: string;
  code: string;
  issuer: string;
  years: number | null;
  date: string;
  offered: number;
  bid: number;
  won: number;
  coupon: number | null;
  yield: number | null;
}
export interface CorpRelease {
  code: string;
  issuer: string;
  term: string;
  issued: string;
  matures: string;
  valueBn: number | null;
  rateType: string;
  coupon: number | null;
}
export interface CorpRate {
  months: number;
  valueBn: number;
  lo: number | null;
  hi: number | null;
}
export interface BondMarket {
  auctions: BondAuction[];
  releases: CorpRelease[];
  corpRates: CorpRate[];
  corpYear: number;
  updatedAt: string;
  source: string;
  stale?: boolean;
}

/* ------------------------------------------------------------- names */

const MANAGERS: Record<string, string> = {
  VINACAPITAL: 'VinaCapital',
  DCVFM: 'Dragon Capital',
  ABF: 'An Binh Fund',
  LPA: 'LP Asset',
  'IPA PARTNER': 'IPA Partner',
  'AMBER CAPITAL': 'Amber Capital',
  'VIETCOMBANK FUND': 'Vietcombank Fund',
  VCAM: 'Vietcap AM',
  BAOVIETFUND: 'Bao Viet Fund',
  'PVCB CAPITAL': 'PVCB Capital',
  'MIRAE ASSET': 'Mirae Asset',
  MBCAPITAL: 'MB Capital',
  'LIGHTHOUSE CAPITAL': 'Lighthouse Capital',
  SSIAM: 'SSIAM',
  'UOBAM VIETNAM': 'UOBAM Vietnam',
  DFVN: 'Dai-ichi Life Fund',
  HDCAPITAL: 'HD Capital',
  SGIC: 'SGI Capital',
  'MANULIFE INVESTMENTS': 'Manulife Investments',
  'EASTSPRING VIET NAM': 'Eastspring Vietnam',
  KIM: 'KIM Vietnam',
  'NTP AM': 'NTP AM',
  VDAM: 'Rong Viet AM',
  'VIETINBANK CAPITAL': 'VietinBank Capital',
};
export function managerName(raw: string): string {
  return MANAGERS[raw] || raw;
}

const LABELS: Record<FundType, Record<FundsLang, string>> = {
  STOCK: { vi: 'Cổ phiếu', en: 'Equity', zh: '股票型' },
  BALANCED: { vi: 'Cân bằng', en: 'Balanced', zh: '平衡型' },
  BOND: { vi: 'Trái phiếu', en: 'Bond', zh: '债券型' },
};
export function fundTypeLabel(t: FundType, lang: FundsLang): string {
  return LABELS[t][lang];
}

const PERIOD_LABELS: Record<FundPeriod, Record<FundsLang, string>> = {
  m1: { vi: '1 tháng', en: '1M', zh: '1个月' },
  m3: { vi: '3 tháng', en: '3M', zh: '3个月' },
  m6: { vi: '6 tháng', en: '6M', zh: '6个月' },
  ytd: { vi: 'Từ đầu năm', en: 'YTD', zh: '今年以来' },
  y1: { vi: '1 năm', en: '1Y', zh: '1年' },
  y3: { vi: '3 năm', en: '3Y', zh: '3年' },
  y5: { vi: '5 năm', en: '5Y', zh: '5年' },
};
export function periodLabel(p: FundPeriod, lang: FundsLang): string {
  return PERIOD_LABELS[p][lang];
}
export function rangeLabel(r: ChartRange, lang: FundsLang): string {
  if (r === 'all') return lang === 'vi' ? 'Từ khi lập' : lang === 'zh' ? '成立以来' : 'Since launch';
  if (r === '6m') return PERIOD_LABELS.m6[lang];
  return PERIOD_LABELS[`y${r[0]}` as FundPeriod][lang];
}

/** Tenor label: 10 năm / 10Y / 10年. */
export function tenorLabel(t: Tenor, lang: FundsLang, short = false): string {
  const n = Number(t.slice(1));
  const year = t[0] === 'y';
  if (lang === 'en') return `${n}${year ? 'Y' : 'M'}`;
  if (lang === 'zh') return `${n}${year ? '年' : '个月'}`;
  return short ? `${n}${year ? 'N' : 'T'}` : `${n} ${year ? 'năm' : 'tháng'}`;
}

/** Bond maturity in months: 18 tháng, 5 năm / 18M, 5Y / 18个月, 5年. */
export function monthsLabel(m: number, lang: FundsLang): string {
  const y = m % 12 === 0;
  const n = y ? m / 12 : m;
  if (lang === 'en') return `${n}${y ? 'Y' : 'M'}`;
  if (lang === 'zh') return `${n}${y ? '年' : '个月'}`;
  return `${n} ${y ? 'năm' : 'tháng'}`;
}
/** "60 Tháng" / "5 Năm" from the HNX tables → months. */
export function parseTermMonths(s: string): number | null {
  const m = /^(\d+)\s*(tháng|năm|ngày)/i.exec(s.trim().normalize('NFC'));
  if (!m) return null;
  const n = Number(m[1]);
  const u = m[2].toLowerCase();
  return u === 'năm' ? n * 12 : u === 'ngày' ? null : n;
}

const INDUSTRIES: Record<string, [string, string]> = {
  'Bất động sản': ['Real estate', '房地产'],
  'Nông - Lâm - Ngư': ['Agriculture, forestry, fishery', '农林渔业'],
  'Thực phẩm - Đồ uống': ['Food and beverage', '食品饮料'],
  'Ngân hàng': ['Banking', '银行'],
  'Chứng khoán': ['Securities', '证券'],
  'Xây dựng': ['Construction', '建筑'],
  'Sản xuất Hàng gia dụng': ['Household goods', '家居用品'],
  'Vận tải - Kho bãi': ['Transport and warehousing', '运输仓储'],
  'Vật liệu xây dựng': ['Building materials', '建筑材料'],
  'Sản xuất Nhựa - Hóa chất': ['Plastics and chemicals', '塑料化工'],
  'Bán lẻ': ['Retail', '零售'],
  'Sản xuất Phụ trợ': ['Supporting manufacturing', '配套制造'],
  'Chế biến thủy sản': ['Seafood processing', '水产加工'],
  'Tiện ích': ['Utilities', '公用事业'],
  'Sản phẩm cao su': ['Rubber products', '橡胶制品'],
  'Dịch vụ tư vấn, hỗ trợ': ['Consulting and support services', '咨询服务'],
  'Công nghệ và thông tin': ['Technology and information', '科技信息'],
  'Khai khoáng': ['Mining', '采矿'],
  'Sản xuất Thiết bị, máy móc': ['Machinery and equipment', '机械设备'],
  'Thiết bị điện': ['Electrical equipment', '电气设备'],
  'Bảo hiểm': ['Insurance', '保险'],
  'Bán buôn': ['Wholesale', '批发'],
  'Sản xuất': ['Manufacturing', '制造业'],
  'Chăm sóc sức khỏe': ['Health care', '医疗保健'],
  'Dịch vụ viễn thông': ['Telecom services', '电信服务'],
  'Dịch vụ lưu trú, ăn uống, giải trí': ['Hospitality and leisure', '住宿餐饮娱乐'],
  'Tài chính khác': ['Other financials', '其他金融'],
  'Khác': ['Other', '其他'],
};
/** Vietnamese without diacritics, for names that have no translation. */
export function plainLatin(s: string): string {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
}
export function industryLabel(name: string, lang: FundsLang): string {
  if (lang === 'vi') return name;
  const hit = INDUSTRIES[name];
  return hit ? hit[lang === 'zh' ? 1 : 0] : plainLatin(name);
}
export function rateTypeLabel(s: string, lang: FundsLang): string {
  if (lang === 'vi') return s;
  const k = plainLatin(s).toLowerCase();
  const i = lang === 'zh' ? 1 : 0;
  if (k.includes('co dinh')) return ['Fixed', '固定'][i];
  if (k.includes('tha noi')) return ['Floating', '浮动'][i];
  if (k.includes('ket hop')) return ['Fixed then floating', '先固定后浮动'][i];
  return plainLatin(s);
}
/** Short issuer name for the auction table. */
export function auctionIssuer(s: string, lang: FundsLang): string {
  if (/kho bạc/i.test(s)) return { vi: 'Kho bạc', en: 'State Treasury', zh: '国库' }[lang];
  if (/chính sách xã hội/i.test(s)) return { vi: 'NH Chính sách Xã hội', en: 'Social Policy Bank', zh: '社会政策银行' }[lang];
  if (/phát triển/i.test(s)) return { vi: 'NH Phát triển', en: 'Development Bank', zh: '开发银行' }[lang];
  return issuerLabel(s, lang);
}
export function issuerLabel(s: string, lang: FundsLang): string {
  return lang === 'vi' ? s : plainLatin(s);
}

/* ------------------------------------------------------------- funds */

/** A fund that has not traded yet (NAV 10,000, no 1-month figure) is listed but never ranked. */
export function isNewFund(f: OpenFund): boolean {
  return f.y1 === null;
}

export function filterFunds(funds: OpenFund[], type: FundType | 'ALL', manager = '', query = ''): OpenFund[] {
  const q = plainLatin(query).toLowerCase().trim();
  return funds.filter(
    (f) =>
      (type === 'ALL' || f.type === type) &&
      (!manager || f.manager === manager) &&
      (!q || plainLatin(`${f.code} ${f.name} ${managerName(f.manager)}`).toLowerCase().includes(q)),
  );
}

export type FundSortKey = FundPeriod | 'code' | 'fee' | 'nav';
/** Missing figures always sink to the bottom, whatever the direction. */
export function sortFunds(funds: OpenFund[], key: FundSortKey, dir: 'asc' | 'desc'): OpenFund[] {
  const s = dir === 'asc' ? 1 : -1;
  return [...funds].sort((a, b) => {
    if (key === 'code') return s * a.code.localeCompare(b.code);
    const x = a[key];
    const y = b[key];
    if (x === null || y === null) return x === y ? a.code.localeCompare(b.code) : x === null ? 1 : -1;
    return s * (x - y) || a.code.localeCompare(b.code);
  });
}

export function median(values: (number | null | undefined)[]): number | null {
  const v = values.filter((x): x is number => typeof x === 'number' && Number.isFinite(x)).sort((a, b) => a - b);
  if (!v.length) return null;
  const mid = v.length >> 1;
  return v.length % 2 ? v[mid] : (v[mid - 1] + v[mid]) / 2;
}

export interface TypeStats {
  count: number;
  median: number | null;
  positive: number;
  best: OpenFund | null;
  worst: OpenFund | null;
}
export function typeStats(funds: OpenFund[], type: FundType, period: FundPeriod): TypeStats {
  const list = sortFunds(funds.filter((f) => f.type === type && f[period] !== null), period, 'desc');
  return {
    count: list.length,
    median: median(list.map((f) => f[period])),
    positive: list.filter((f) => (f[period] as number) > 0).length,
    best: list[0] || null,
    worst: list[list.length - 1] || null,
  };
}

/** Compounded growth (%) of a deposit renewed at the same yearly rate. */
export function depositGrowth(ratePct: number, years: number): number {
  return ((1 + ratePct / 100) ** years - 1) * 100;
}
export function annualise(totalPct: number | null, years: number): number | null {
  if (totalPct === null || totalPct <= -100) return null;
  return ((1 + totalPct / 100) ** (1 / years) - 1) * 100;
}

export interface CompareRow {
  id: 'fund_stock' | 'fund_balanced' | 'fund_bond' | 'vnindex' | 'vn30' | 'deposit';
  value: number;
  count?: number;
}
/** Same yardstick for one period: median fund of each type, the indices, and a bank deposit. */
export function compareRows(funds: OpenFund[], etf: EtfBoard | null, depositRate: number, period: 'm6' | 'y1' | 'y3'): CompareRow[] {
  const years = { m6: 0.5, y1: 1, y3: 3 }[period];
  const rows: CompareRow[] = [];
  const add = (id: CompareRow['id'], value: number | null | undefined, count?: number) => {
    if (typeof value === 'number') rows.push({ id, value, count });
  };
  for (const [id, t] of [['fund_bond', 'BOND'], ['fund_balanced', 'BALANCED'], ['fund_stock', 'STOCK']] as const) {
    const s = typeStats(funds, t, period);
    add(id, s.median, s.count);
  }
  add('vnindex', etf?.benchmarks.VNINDEX?.[period]);
  add('vn30', etf?.benchmarks.VN30?.[period]);
  if (depositRate > 0) add('deposit', depositGrowth(depositRate, years));
  return rows.sort((a, b) => b.value - a.value);
}

/* ------------------------------------------------------------- series */

export function rangeStart(lastIso: string, range: ChartRange): string {
  if (range === 'all') return '0000-00-00';
  const d = new Date(`${lastIso}T00:00:00Z`);
  const day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() - { '6m': 6, '1y': 12, '3y': 36, '5y': 60 }[range]);
  d.setUTCDate(Math.min(day, new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate()));
  return d.toISOString().slice(0, 10);
}
/** Points inside the range, starting from the last value on or before the start date. */
export function sliceRange(points: NavPoint[], range: ChartRange): NavPoint[] {
  if (points.length < 2) return points;
  const start = rangeStart(points[points.length - 1][0], range);
  let i = points.findIndex((p) => p[0] > start);
  if (i < 0) i = 0;
  return points.slice(Math.max(0, i - 1));
}
/** True when the fund is old enough to fill the range (20-day slack). */
export function coversRange(points: NavPoint[], range: ChartRange): boolean {
  if (range === 'all') return true;
  if (points.length < 2) return false;
  const start = Date.parse(rangeStart(points[points.length - 1][0], range));
  return Date.parse(points[0][0]) <= start + 20 * 86_400_000;
}
export function toGrowth(points: NavPoint[]): NavPoint[] {
  const base = points[0]?.[1];
  return base ? points.map(([d, v]) => [d, (v / base - 1) * 100]) : [];
}
/** Values of another series on the given dates (last known value; null before it starts). */
export function alignTo(dates: string[], series: NavPoint[]): (number | null)[] {
  let i = -1;
  return dates.map((d) => {
    while (i + 1 < series.length && series[i + 1][0] <= d) i++;
    return i < 0 ? null : series[i][1];
  });
}

/** Deepest fall from a previous peak, in % (negative). */
export function maxDrawdown(points: NavPoint[]): { pct: number; peak: string; trough: string } | null {
  if (points.length < 2) return null;
  let top = points[0];
  let out = { pct: 0, peak: points[0][0], trough: points[0][0] };
  for (const p of points) {
    if (p[1] > top[1]) top = p;
    const dd = (p[1] / top[1] - 1) * 100;
    if (dd < out.pct) out = { pct: dd, peak: top[0], trough: p[0] };
  }
  return out;
}

export interface DcaResult {
  months: number;
  invested: number;
  value: number;
  gainPct: number;
  /** All of the same money put in on the first day instead. */
  lumpValue: number;
}
/** Buy the same amount at the first NAV of every month in the series (fees ignored). */
export function dcaBacktest(points: NavPoint[], monthly: number): DcaResult | null {
  if (points.length < 2 || monthly <= 0) return null;
  let units = 0;
  let months = 0;
  let seen = '';
  for (const [d, nav] of points) {
    const m = d.slice(0, 7);
    if (m === seen || nav <= 0) continue;
    seen = m;
    units += monthly / nav;
    months++;
  }
  const last = points[points.length - 1][1];
  const invested = months * monthly;
  if (!invested) return null;
  const value = units * last;
  return { months, invested, value, gainPct: (value / invested - 1) * 100, lumpValue: (invested / points[0][1]) * last };
}

/* ------------------------------------------------------------- fees and tax */

/** Fee (%) of the tier that holds the amount or month; tiers are [from, to). */
export function tierFee(tiers: FeeTier[] | undefined, at: number): number {
  const t = (tiers || []).find((x) => at >= x.from && (x.to === null || at < x.to));
  return t ? t.fee : 0;
}

export type CalcProduct = 'open' | 'etf' | 'deposit';
export interface CalcInput {
  product: CalcProduct;
  amount: number;
  months: number;
  /** Assumed price growth over the whole holding period, % */
  growthPct: number;
  /** % of the amount; for ETFs this is the broker fee, charged on both sides */
  buyFeePct: number;
  sellFeePct: number;
}
export interface CalcResult {
  buyFee: number;
  gross: number;
  sellFee: number;
  tax: number;
  net: number;
  profit: number;
  profitPct: number;
  /** Price growth needed just to get the money back, % */
  breakevenPct: number;
}
export function investCalc(i: CalcInput): CalcResult {
  const buyFee = (i.amount * i.buyFeePct) / 100;
  const gross = (i.amount - buyFee) * (1 + i.growthPct / 100);
  const taxRate = i.product === 'deposit' || (i.product === 'open' && i.months >= TAX_FREE_MONTHS) ? 0 : SELL_TAX;
  const sellFee = (gross * i.sellFeePct) / 100;
  const tax = gross * taxRate;
  const net = gross - sellFee - tax;
  const keep = (1 - i.buyFeePct / 100) * (1 - i.sellFeePct / 100 - taxRate);
  return {
    buyFee,
    gross,
    sellFee,
    tax,
    net,
    profit: net - i.amount,
    profitPct: i.amount > 0 ? (net / i.amount - 1) * 100 : 0,
    breakevenPct: keep > 0 ? (1 / keep - 1) * 100 : 0,
  };
}

/* ------------------------------------------------------------- ETFs and bonds */

export type Liquidity = 'high' | 'mid' | 'low';
export function liquidity(avgValMn: number | null): Liquidity {
  if (avgValMn === null) return 'low';
  return avgValMn >= LIQUID_HIGH_MN ? 'high' : avgValMn >= LIQUID_MID_MN ? 'mid' : 'low';
}
export type EtfSortKey = 's' | 'pct' | 'm1' | 'm6' | 'ytd' | 'y1' | 'y3' | 'avgValMn';
export function sortEtfs(etfs: EtfRow[], key: EtfSortKey, dir: 'asc' | 'desc'): EtfRow[] {
  const s = dir === 'asc' ? 1 : -1;
  return [...etfs].sort((a, b) => {
    if (key === 's') return s * a.s.localeCompare(b.s);
    const x = a[key];
    const y = b[key];
    if (x === null || y === null) return x === y ? a.s.localeCompare(b.s) : x === null ? 1 : -1;
    return s * (x - y) || a.s.localeCompare(b.s);
  });
}

export function curveTenors(c: Curve): Tenor[] {
  return TENORS.filter((t) => typeof c[t] === 'number');
}
/** Change in percentage points between two curves at a tenor. */
export function tenorChange(now: Curve, before: Curve | undefined, t: Tenor): number | null {
  const a = now[t];
  const b = before?.[t];
  return typeof a === 'number' && typeof b === 'number' ? a - b : null;
}

/** Corporate coupon bands worth charting: a real range and at least 1,000 billion VND issued. */
export function mainCorpRates(rows: CorpRate[], minBn = 1000): CorpRate[] {
  return rows.filter((r) => r.lo !== null && r.hi !== null && r.valueBn >= minBn);
}

/* ------------------------------------------------------------- formatting */

const LOCALE: Record<FundsLang, string> = { vi: 'vi-VN', en: 'en-US', zh: 'en-US' };
export function formatNum(v: number | null | undefined, lang: FundsLang, digits = 2): string {
  if (typeof v !== 'number' || !Number.isFinite(v)) return '—';
  return v.toLocaleString(LOCALE[lang], { minimumFractionDigits: digits, maximumFractionDigits: digits });
}
/** Signed: +8,36% / −14.66%; "—" when the source has no figure. */
export function formatGrowth(v: number | null | undefined, lang: FundsLang, digits = 1): string {
  if (typeof v !== 'number' || !Number.isFinite(v)) return '—';
  if (Math.abs(v) < 0.5 * 10 ** -digits) return `${formatNum(0, lang, digits)}%`;
  return `${v > 0 ? '+' : '−'}${formatNum(Math.abs(v), lang, digits)}%`;
}
export function growthTone(v: number | null | undefined): string {
  if (typeof v !== 'number' || Math.abs(v) < 0.05) return 'text-ink-500 dark:text-ink-400';
  return v > 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400';
}
/** 2026-12-22 → 22/12/2026 (vi, en) or 2026-12-22 (zh). */
export function formatDay(iso: string, lang: FundsLang, withYear = true): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!m) return iso;
  if (lang === 'zh') return withYear ? `${m[1]}-${m[2]}-${m[3]}` : `${m[2]}-${m[3]}`;
  if (lang === 'en') {
    const mon = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][Number(m[2]) - 1];
    return withYear ? `${Number(m[3])} ${mon} ${m[1]}` : `${Number(m[3])} ${mon}`;
  }
  return withYear ? `${m[3]}/${m[2]}/${m[1]}` : `${m[3]}/${m[2]}`;
}
/** Billion VND: 9.000 tỷ / VND 9,000B / 90,000亿 … zh uses 亿 (100 million). */
export function formatBn(bn: number | null, lang: FundsLang): string {
  if (bn === null || !Number.isFinite(bn)) return '—';
  if (lang === 'zh') return `${(bn * 10).toLocaleString('en-US', { maximumFractionDigits: 0 })}亿`;
  const n = bn.toLocaleString(LOCALE[lang], { maximumFractionDigits: bn < 10 ? 1 : 0 });
  return lang === 'vi' ? `${n} tỷ` : `${n}B`;
}
/** Average turnover in million VND → tỷ/triệu a day. */
export function formatTurnover(mn: number | null, lang: FundsLang): string {
  if (mn === null || !Number.isFinite(mn)) return '—';
  if (mn >= 1000) return formatBn(mn / 1000, lang);
  if (lang === 'zh') return `${(mn * 100).toLocaleString('en-US', { maximumFractionDigits: 0 })}万`;
  const n = mn.toLocaleString(LOCALE[lang], { maximumFractionDigits: mn < 10 ? 1 : 0 });
  return lang === 'vi' ? `${n} triệu` : `${n}M`;
}
export function vnClockOf(iso: string): string {
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return '';
  return new Date(t + 7 * 3600_000).toISOString().slice(11, 16);
}
