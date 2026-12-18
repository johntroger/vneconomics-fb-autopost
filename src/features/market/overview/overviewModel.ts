/**
 * Pure helpers for the /thi-truong/ market overview: the cross-market snapshot,
 * the "which asset won" performance table, the auto-written market brief and
 * number formatting. No React, no network — unit tested in tests/market_overview.test.mjs.
 */

export type OvLang = 'vi' | 'en' | 'zh';
export interface Tri {
  vi: string;
  en: string;
  zh: string;
}

export const pick = (t: Tri, lang: OvLang): string => (lang === 'zh' ? t.zh : lang === 'en' ? t.en : t.vi);

const LOCALE: Record<OvLang, string> = { vi: 'vi-VN', en: 'en-US', zh: 'zh-CN' };

/* ------------------------------------------------------------------ */
/* Number formatting                                                    */
/* ------------------------------------------------------------------ */

export function formatNum(v: number | null | undefined, lang: OvLang, digits = 0): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return '—';
  return v.toLocaleString(LOCALE[lang], { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

/** Signed percentage with a real minus sign: +1,25% / −0.40%. */
export function formatPct(v: number | null | undefined, lang: OvLang, digits = 2): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return '—';
  const r = Math.abs(v) < 0.5 * 10 ** -digits ? 0 : v;
  const sign = r > 0 ? '+' : r < 0 ? '−' : '';
  return `${sign}${formatNum(Math.abs(r), lang, digits)}%`;
}

/** Plain (unsigned) rate: 6,20%. */
export function formatRate(v: number | null | undefined, lang: OvLang, digits = 2): string {
  if (v === null || v === undefined || !Number.isFinite(v) || v === 0) return '—';
  return `${v < 0 ? '−' : ''}${formatNum(Math.abs(v), lang, digits)}%`;
}

/** Compact USD: $3.42T (en), 3,42 nghìn tỷ USD (vi), 3.42 万亿美元 (zh). */
export function formatUsdCompact(v: number | null | undefined, lang: OvLang): string {
  if (v === null || v === undefined || !Number.isFinite(v) || v <= 0) return '—';
  const d = (x: number) => (x >= 1000 ? 0 : x >= 10 ? 1 : 2);
  if (lang === 'zh') {
    if (v >= 1e12) return `${formatNum(v / 1e12, lang, 2)} 万亿美元`;
    if (v >= 1e8) return `${formatNum(v / 1e8, lang, v >= 1e10 ? 0 : 1)} 亿美元`;
    return `${formatNum(v / 1e4, lang, 0)} 万美元`;
  }
  const units: Array<[number, string, string]> = [
    [1e12, 'T', ' nghìn tỷ USD'],
    [1e9, 'B', ' tỷ USD'],
    [1e6, 'M', ' triệu USD'],
  ];
  for (const [div, en, vi] of units) {
    if (v >= div) return lang === 'en' ? `$${formatNum(v / div, lang, d(v / div))}${en}` : `${formatNum(v / div, lang, d(v / div))}${vi}`;
  }
  return lang === 'en' ? `$${formatNum(v, lang, 0)}` : `${formatNum(v, lang, 0)} USD`;
}

/** USD price with sensible decimals: $104,250 / $3,890.5 / $0.4521. */
export function formatUsd(v: number | null | undefined, lang: OvLang): string {
  if (v === null || v === undefined || !Number.isFinite(v) || v <= 0) return '—';
  const d = v >= 1000 ? 0 : v >= 10 ? 2 : 4;
  return `$${formatNum(v, lang, d)}`;
}

/** VND per tael shown in millions: 152,5 triệu. */
export function formatMillionVnd(v: number | null | undefined, lang: OvLang, digits = 1): string {
  if (v === null || v === undefined || !Number.isFinite(v) || v === 0) return '—';
  const unit = pick({ vi: ' triệu', en: 'M', zh: ' 百万' }, lang);
  return `${v < 0 ? '−' : ''}${formatNum(Math.abs(v) / 1e6, lang, digits)}${unit}`;
}

/** Money given in million VND shown in billions: 21.450 tỷ. */
export function formatBnVndFromMn(mn: number | null | undefined, lang: OvLang): string {
  if (mn === null || mn === undefined || !Number.isFinite(mn) || mn === 0) return '—';
  const bn = Math.abs(mn) / 1000;
  const unit = pick({ vi: ' tỷ đồng', en: ' bn VND', zh: ' 十亿越南盾' }, lang);
  return `${mn < 0 ? '−' : ''}${formatNum(bn, lang, bn >= 100 ? 0 : 1)}${unit}`;
}

export type Tone = 'up' | 'down' | 'flat';
export function toneOf(v: number | null | undefined, eps = 0.005): Tone {
  if (v === null || v === undefined || !Number.isFinite(v) || Math.abs(v) < eps) return 'flat';
  return v > 0 ? 'up' : 'down';
}

export const TONE_TEXT: Record<Tone, string> = {
  up: 'text-emerald-600 dark:text-emerald-400',
  down: 'text-rose-600 dark:text-rose-400',
  flat: 'text-amber-600 dark:text-amber-400',
};

/* ------------------------------------------------------------------ */
/* Real interest rate                                                   */
/* ------------------------------------------------------------------ */

/** Fisher real rate in %: (1 + nominal) / (1 + inflation) − 1. */
export function realRate(nominalPct: number, inflationPct: number): number | null {
  if (!Number.isFinite(nominalPct) || !Number.isFinite(inflationPct) || nominalPct <= 0) return null;
  return ((1 + nominalPct / 100) / (1 + inflationPct / 100) - 1) * 100;
}

/* ------------------------------------------------------------------ */
/* Cross-asset performance                                              */
/* ------------------------------------------------------------------ */

export type PerfPeriod = '1d' | '1w' | '1m' | 'ytd' | '1y';
export const PERF_PERIODS: { id: PerfPeriod; label: Tri; days: number }[] = [
  { id: '1d', label: { vi: '1 ngày', en: '1 day', zh: '1 天' }, days: 1 },
  { id: '1w', label: { vi: '1 tuần', en: '1 week', zh: '1 周' }, days: 7 },
  { id: '1m', label: { vi: '1 tháng', en: '1 month', zh: '1 个月' }, days: 30 },
  { id: 'ytd', label: { vi: 'Từ đầu năm', en: 'Year to date', zh: '年初至今' }, days: 0 },
  { id: '1y', label: { vi: '1 năm', en: '1 year', zh: '1 年' }, days: 365 },
];

/** Point of a price series: t in unix seconds. */
export interface SeriesPt {
  t: number;
  v: number;
}

const DAY = 86_400;

/** Unix seconds of 00:00 on 1 January (Vietnam time) of the year that contains `nowSec`. */
export function startOfYearVn(nowSec: number): number {
  const vn = new Date((nowSec + 7 * 3600) * 1000);
  return Date.UTC(vn.getUTCFullYear(), 0, 1) / 1000 - 7 * 3600;
}

/** Target time a period looks back to. */
export function periodStart(period: PerfPeriod, nowSec: number): number {
  if (period === 'ytd') return startOfYearVn(nowSec);
  const p = PERF_PERIODS.find((x) => x.id === period);
  return nowSec - (p ? p.days : 1) * DAY;
}

/**
 * % change of a series over a period: last value against the last point at or
 * before the period start. Returns null when the series does not reach back far
 * enough (more than `toleranceDays` short) or has no usable values.
 */
export function seriesChange(series: SeriesPt[], period: PerfPeriod, nowSec: number, toleranceDays = 4): number | null {
  const pts = series.filter((p) => Number.isFinite(p.t) && Number.isFinite(p.v) && p.v > 0).sort((a, b) => a.t - b.t);
  if (pts.length < 2) return null;
  const last = pts[pts.length - 1];
  const target = periodStart(period, nowSec);
  if (pts[0].t > target + toleranceDays * DAY) return null;
  let base: SeriesPt | null = null;
  for (const p of pts) {
    if (p.t <= target) base = p;
    else break;
  }
  if (!base) base = pts[0];
  if (base === last || base.v <= 0) return null;
  return ((last.v - base.v) / base.v) * 100;
}

/** Simple-interest return of a deposit over the period (what a saver earns pro rata). */
export function depositReturn(ratePct: number, period: PerfPeriod, nowSec: number): number | null {
  if (!Number.isFinite(ratePct) || ratePct <= 0) return null;
  const days = period === 'ytd' ? Math.max(1, (nowSec - startOfYearVn(nowSec)) / DAY) : PERF_PERIODS.find((p) => p.id === period)?.days || 1;
  return (ratePct * days) / 365;
}

export type PerfGroup = 'vn' | 'world' | 'crypto' | 'income';
export interface PerfRow {
  key: string;
  label: Tri;
  group: PerfGroup;
  path: string;
  color: string;
  values: Record<PerfPeriod, number | null>;
}

export interface PerfInput {
  nowSec: number;
  /** VN-Index daily closes (1 year). */
  vnIndex?: SeriesPt[];
  /** Today's VN-Index change in % from the live board (beats the daily series for 1 day). */
  vnIndexPct1d?: number | null;
  /** SJC bar sell price history (1 year). */
  sjcBar?: SeriesPt[];
  /** Commodity quotes with ready-made period changes (Yahoo). */
  commodities?: { symbol: string; ch1d: number | null; ch1w: number | null; ch1m: number | null; chYtd: number | null; ch1y: number | null }[];
  /** Coins with CoinGecko period changes. */
  coins?: { id: string; ch24h: number | null; ch7d: number | null; ch30d: number | null; ch1y: number | null; spark?: number[] }[];
  /** DeFi TVL history [t, v] and ready-made changes. */
  defiHistory?: [number, number][];
  defiCh?: { ch1d?: number | null; ch7d?: number | null; ch30d?: number | null; ch1y?: number | null };
  /** Best 12-month deposit rate, %. */
  deposit12?: number;
}

const COMMODITY_ROWS: { symbol: string; key: string; label: Tri; color: string; path: string }[] = [
  { symbol: 'GC=F', key: 'gold_world', label: { vi: 'Vàng thế giới', en: 'World gold', zh: '国际黄金' }, color: '#CA8A04', path: '/gia-vang/' },
  { symbol: 'USDVND=X', key: 'usdvnd', label: { vi: 'Đô la Mỹ (USD/VND)', en: 'US dollar (USD/VND)', zh: '美元（兑越南盾）' }, color: '#0D9488', path: '/ty-gia-ngoai-te/' },
  { symbol: 'BZ=F', key: 'brent', label: { vi: 'Dầu Brent', en: 'Brent oil', zh: '布伦特原油' }, color: '#7C3AED', path: '/thi-truong/vi-mo-hang-hoa/' },
  { symbol: 'SI=F', key: 'silver', label: { vi: 'Bạc', en: 'Silver', zh: '白银' }, color: '#64748B', path: '/thi-truong/vi-mo-hang-hoa/' },
  { symbol: 'KC=F', key: 'coffee', label: { vi: 'Cà phê Arabica', en: 'Arabica coffee', zh: '阿拉比卡咖啡' }, color: '#78350F', path: '/thi-truong/vi-mo-hang-hoa/' },
];

const COIN_ROWS: { id: string; key: string; label: Tri; color: string }[] = [
  { id: 'bitcoin', key: 'btc', label: { vi: 'Bitcoin', en: 'Bitcoin', zh: '比特币' }, color: '#F59E0B' },
  { id: 'ethereum', key: 'eth', label: { vi: 'Ethereum', en: 'Ethereum', zh: '以太坊' }, color: '#6366F1' },
];

const emptyValues = (): Record<PerfPeriod, number | null> => ({ '1d': null, '1w': null, '1m': null, ytd: null, '1y': null });
const fin = (v: number | null | undefined): number | null => (v === null || v === undefined || !Number.isFinite(v) ? null : v);

/** One row per asset class; rows with no value in any period are dropped. */
export function buildPerfRows(input: PerfInput): PerfRow[] {
  const { nowSec } = input;
  const rows: PerfRow[] = [];
  const periods: PerfPeriod[] = PERF_PERIODS.map((p) => p.id);

  // Vietnamese assets
  const vni = emptyValues();
  for (const p of periods) vni[p] = input.vnIndex?.length ? seriesChange(input.vnIndex, p, nowSec) : null;
  if (fin(input.vnIndexPct1d) !== null) vni['1d'] = fin(input.vnIndexPct1d);
  rows.push({ key: 'vnindex', label: { vi: 'Cổ phiếu (VN-Index)', en: 'Stocks (VN-Index)', zh: '股票（VN-Index）' }, group: 'vn', path: '/gia-chung-khoan/', color: '#2563EB', values: vni });

  const sjc = emptyValues();
  for (const p of periods) sjc[p] = input.sjcBar?.length ? seriesChange(input.sjcBar, p, nowSec) : null;
  rows.push({ key: 'sjc', label: { vi: 'Vàng miếng SJC', en: 'SJC gold bars', zh: 'SJC 金条' }, group: 'vn', path: '/gia-vang/', color: '#D97706', values: sjc });

  const dep = emptyValues();
  for (const p of periods) dep[p] = input.deposit12 ? depositReturn(input.deposit12, p, nowSec) : null;
  rows.push({ key: 'deposit', label: { vi: 'Gửi tiết kiệm 12 tháng', en: '12-month bank deposit', zh: '12 个月定期存款' }, group: 'income', path: '/lai-suat-ngan-hang/', color: '#059669', values: dep });

  // World assets with ready-made changes
  for (const spec of COMMODITY_ROWS) {
    const q = input.commodities?.find((c) => c.symbol === spec.symbol);
    const v = emptyValues();
    if (q) {
      v['1d'] = fin(q.ch1d);
      v['1w'] = fin(q.ch1w);
      v['1m'] = fin(q.ch1m);
      v.ytd = fin(q.chYtd);
      v['1y'] = fin(q.ch1y);
    }
    rows.push({ key: spec.key, label: spec.label, group: spec.key === 'usdvnd' ? 'vn' : 'world', path: spec.path, color: spec.color, values: v });
  }

  for (const spec of COIN_ROWS) {
    const c = input.coins?.find((x) => x.id === spec.id);
    const v = emptyValues();
    if (c) {
      v['1d'] = fin(c.ch24h);
      v['1w'] = fin(c.ch7d);
      v['1m'] = fin(c.ch30d);
      v['1y'] = fin(c.ch1y);
    }
    rows.push({ key: spec.key, label: spec.label, group: 'crypto', path: '/gia-crypto/', color: spec.color, values: v });
  }

  const defi = emptyValues();
  const hist = (input.defiHistory || []).map(([t, val]) => ({ t: t > 1e12 ? t / 1000 : t, v: val }));
  for (const p of periods) defi[p] = hist.length ? seriesChange(hist, p, nowSec) : null;
  if (input.defiCh) {
    if (fin(input.defiCh.ch1d) !== null) defi['1d'] = fin(input.defiCh.ch1d);
    if (fin(input.defiCh.ch7d) !== null) defi['1w'] = fin(input.defiCh.ch7d);
    if (fin(input.defiCh.ch30d) !== null) defi['1m'] = fin(input.defiCh.ch30d);
    if (fin(input.defiCh.ch1y) !== null) defi['1y'] = fin(input.defiCh.ch1y);
  }
  rows.push({ key: 'defi', label: { vi: 'Tổng giá trị khóa DeFi', en: 'DeFi total value locked', zh: 'DeFi 总锁仓量' }, group: 'crypto', path: '/thi-truong/defi-onchain/', color: '#0284C7', values: defi });

  return rows.filter((r) => periods.some((p) => r.values[p] !== null));
}

/** Rows that have a value for the period, best first. */
export function rankPerf(rows: PerfRow[], period: PerfPeriod): (PerfRow & { value: number })[] {
  return rows
    .filter((r) => r.values[period] !== null)
    .map((r) => ({ ...r, value: r.values[period] as number }))
    .sort((a, b) => b.value - a.value);
}

/** Scale for a diverging bar chart: the largest absolute value, rounded up to a tidy step. */
export function perfScale(values: number[]): number {
  const m = Math.max(0, ...values.map((v) => Math.abs(v)).filter(Number.isFinite));
  if (m === 0) return 1;
  const steps = [0.5, 1, 2, 5, 10, 20, 25, 50, 100, 200, 500, 1000];
  return steps.find((s) => s >= m) || Math.ceil(m / 1000) * 1000;
}

/* ------------------------------------------------------------------ */
/* Snapshot and auto-written brief                                      */
/* ------------------------------------------------------------------ */

/** Every figure the overview shows in its headline cards; 0 or null = not loaded yet. */
export interface OverviewSnapshot {
  vnIndex: number;
  vnIndexChange: number;
  vnIndexPct: number;
  vn30: number;
  hnx: number;
  up: number;
  down: number;
  flat: number;
  hoseValueMn: number;
  foreignNetMn: number;
  stockLive: boolean;
  sjcBuy: number;
  sjcSell: number;
  ringSell: number;
  goldWorldUsd: number;
  goldWorldVnd: number;
  goldPremium: number;
  goldPremiumPct: number;
  goldLive: boolean;
  btcUsd: number;
  btcCh24h: number;
  ethUsd: number;
  ethCh24h: number;
  cryptoCap: number;
  fearGreed: number;
  usdtSell: number;
  usdSell: number;
  usdBuy: number;
  usdMarket: number;
  usdMarketPrev: number;
  bestUsdSellBank: string;
  best12: number;
  best12Bank: string;
  avg12: number;
  big4Avg12: number;
  bankCount: number;
  interbankOn: number;
  refinancing: number;
  cpi: number | null;
  brentUsd: number;
  brentCh1d: number | null;
  ron95: number;
  e5: number;
  fuelEffective: string;
  gdpThisYear: number | null;
  thisYear: number;
  defiTvl: number;
  defiCh1d: number | null;
  stableTotal: number;
  dexVol24h: number;
  stableApy: number | null;
}

export const EMPTY_SNAPSHOT: OverviewSnapshot = {
  vnIndex: 0, vnIndexChange: 0, vnIndexPct: 0, vn30: 0, hnx: 0, up: 0, down: 0, flat: 0, hoseValueMn: 0, foreignNetMn: 0, stockLive: false,
  sjcBuy: 0, sjcSell: 0, ringSell: 0, goldWorldUsd: 0, goldWorldVnd: 0, goldPremium: 0, goldPremiumPct: 0, goldLive: false,
  btcUsd: 0, btcCh24h: 0, ethUsd: 0, ethCh24h: 0, cryptoCap: 0, fearGreed: 0, usdtSell: 0,
  usdSell: 0, usdBuy: 0, usdMarket: 0, usdMarketPrev: 0, bestUsdSellBank: '',
  best12: 0, best12Bank: '', avg12: 0, big4Avg12: 0, bankCount: 0, interbankOn: 0, refinancing: 0, cpi: null,
  brentUsd: 0, brentCh1d: null, ron95: 0, e5: 0, fuelEffective: '', gdpThisYear: null, thisYear: new Date().getFullYear(),
  defiTvl: 0, defiCh1d: null, stableTotal: 0, dexVol24h: 0, stableApy: null,
};

export interface BriefItem {
  key: string;
  tone: Tone | 'info';
  text: string;
  path: string;
}

function moveWord(v: number, lang: OvLang): string {
  const t = toneOf(v, 0.05);
  if (t === 'up') return pick({ vi: 'tăng', en: 'rose', zh: '上涨' }, lang);
  if (t === 'down') return pick({ vi: 'giảm', en: 'fell', zh: '下跌' }, lang);
  return pick({ vi: 'đi ngang', en: 'was flat', zh: '持平' }, lang);
}

/**
 * Plain-language bullet points written from the live figures, one per market.
 * A market whose figures have not loaded is left out rather than guessed.
 */
export function buildBrief(s: OverviewSnapshot, lang: OvLang): BriefItem[] {
  const out: BriefItem[] = [];
  const n = (v: number, d = 0) => formatNum(v, lang, d);

  if (s.vnIndex > 0) {
    const pts = n(Math.abs(s.vnIndexChange), 2);
    const word = moveWord(s.vnIndexPct, lang);
    const flatMove = toneOf(s.vnIndexPct, 0.05) === 'flat';
    const breadth = s.up + s.down > 0;
    const foreign = s.foreignNetMn !== 0 ? formatBnVndFromMn(Math.abs(s.foreignNetMn), lang) : '';
    const buys = s.foreignNetMn > 0;
    let text: string;
    if (lang === 'en') {
      text = `VN-Index ${word}${flatMove ? '' : ` ${pts} points (${formatPct(s.vnIndexPct, lang)})`} to ${n(s.vnIndex, 2)}`
        + (breadth ? `, with ${s.up} gainers against ${s.down} losers` : '')
        + (foreign ? `; foreign investors were net ${buys ? 'buyers' : 'sellers'} of ${foreign}` : '') + '.';
    } else if (lang === 'zh') {
      text = `VN-Index ${word}${flatMove ? '' : ` ${pts} 点（${formatPct(s.vnIndexPct, lang)}）`}，报 ${n(s.vnIndex, 2)} 点`
        + (breadth ? `，${s.up} 只上涨、${s.down} 只下跌` : '')
        + (foreign ? `；外资净${buys ? '买入' : '卖出'} ${foreign}` : '') + '。';
    } else {
      text = `VN-Index ${word}${flatMove ? '' : ` ${pts} điểm (${formatPct(s.vnIndexPct, lang)})`} lên ${n(s.vnIndex, 2)} điểm`
        + (breadth ? `, ${s.up} mã tăng và ${s.down} mã giảm` : '')
        + (foreign ? `; khối ngoại ${buys ? 'mua ròng' : 'bán ròng'} ${foreign}` : '') + '.';
      if (toneOf(s.vnIndexPct, 0.05) === 'down') text = text.replace(' lên ', ' còn ');
      if (flatMove) text = text.replace(' lên ', ' quanh ');
    }
    out.push({ key: 'stock', tone: toneOf(s.vnIndexPct, 0.05), text, path: '/gia-chung-khoan/' });
  }

  if (s.sjcSell > 0) {
    const sell = formatMillionVnd(s.sjcSell, lang, 1);
    const prem = s.goldPremium > 0 && s.goldWorldVnd > 0 ? formatMillionVnd(s.goldPremium, lang, 1) : '';
    const text = lang === 'en'
      ? `SJC gold bars sell at ${sell} VND per tael${prem ? `, ${prem} (${formatPct(s.goldPremiumPct, lang, 1)}) above world gold converted at the bank rate` : ''}.`
      : lang === 'zh'
        ? `SJC 金条卖出价 ${sell} 越南盾/两${prem ? `，比按银行汇率换算的国际金价高 ${prem}（${formatPct(s.goldPremiumPct, lang, 1)}）` : ''}。`
        : `Vàng miếng SJC bán ra ${sell} đồng/lượng${prem ? `, cao hơn vàng thế giới quy đổi ${prem} (${formatPct(s.goldPremiumPct, lang, 1)})` : ''}.`;
    out.push({ key: 'gold', tone: 'info', text, path: '/gia-vang/' });
  }

  if (s.btcUsd > 0) {
    const btcMove = toneOf(s.btcCh24h, 0.05) === 'flat' ? '' : ` ${formatNum(Math.abs(s.btcCh24h), lang, 1)}%`;
    const fg = s.fearGreed > 0 ? s.fearGreed : 0;
    const text = lang === 'en'
      ? `Bitcoin ${moveWord(s.btcCh24h, lang)}${btcMove} in 24 hours to ${formatUsd(s.btcUsd, lang)}${fg ? `; the Fear & Greed Index reads ${fg}/100` : ''}.`
      : lang === 'zh'
        ? `比特币 24 小时${moveWord(s.btcCh24h, lang)}${btcMove}，报 ${formatUsd(s.btcUsd, lang)}${fg ? `；恐慌与贪婪指数为 ${fg}/100` : ''}。`
        : `Bitcoin ${moveWord(s.btcCh24h, lang)}${btcMove} trong 24 giờ, ở mức ${formatUsd(s.btcUsd, lang)}${fg ? `; chỉ số Sợ hãi & Tham lam ${fg}/100` : ''}.`;
    out.push({ key: 'crypto', tone: toneOf(s.btcCh24h, 0.05), text, path: '/gia-crypto/' });
  }

  if (s.usdSell > 0) {
    const gap = s.usdMarket > 0 ? s.usdSell - s.usdMarket : 0;
    const text = lang === 'en'
      ? `Vietcombank sells US dollars at ${n(s.usdSell)} VND${s.usdMarket > 0 ? ` against ${n(s.usdMarket)} on the world market` : ''}${s.bestUsdSellBank ? `; the cheapest bank to buy from is ${s.bestUsdSellBank}` : ''}.`
      : lang === 'zh'
        ? `Vietcombank 美元卖出价 ${n(s.usdSell)} 越南盾${s.usdMarket > 0 ? `，国际市场 ${n(s.usdMarket)}` : ''}${s.bestUsdSellBank ? `；买美元最便宜的银行是 ${s.bestUsdSellBank}` : ''}。`
        : `Vietcombank bán USD ${n(s.usdSell)} đồng${s.usdMarket > 0 ? `, ${gap >= 0 ? 'cao hơn' : 'thấp hơn'} giá thế giới ${n(Math.abs(gap))} đồng` : ''}${s.bestUsdSellBank ? `; mua USD rẻ nhất tại ${s.bestUsdSellBank}` : ''}.`;
    out.push({ key: 'fx', tone: 'info', text, path: '/ty-gia-ngoai-te/' });
  }

  if (s.best12 > 0) {
    const real = s.cpi !== null ? realRate(s.best12, s.cpi) : null;
    const text = lang === 'en'
      ? `The best 12-month deposit pays ${formatRate(s.best12, lang)}${s.best12Bank ? ` (${s.best12Bank})` : ''}, against an average of ${formatRate(s.avg12, lang)}${real !== null ? `; after ${formatRate(s.cpi, lang, 1)} inflation that is a real ${formatRate(real, lang)}` : ''}.`
      : lang === 'zh'
        ? `12 个月存款最高 ${formatRate(s.best12, lang)}${s.best12Bank ? `（${s.best12Bank}）` : ''}，平均 ${formatRate(s.avg12, lang)}${real !== null ? `；扣除 ${formatRate(s.cpi, lang, 1)} 通胀后实际利率 ${formatRate(real, lang)}` : ''}。`
        : `Lãi tiết kiệm 12 tháng cao nhất ${formatRate(s.best12, lang)}${s.best12Bank ? ` (${s.best12Bank})` : ''}, bình quân ${formatRate(s.avg12, lang)}${real !== null ? `; trừ lạm phát ${formatRate(s.cpi, lang, 1)} còn lãi thực ${formatRate(real, lang)}` : ''}.`;
    out.push({ key: 'rates', tone: real !== null && real < 0 ? 'down' : 'info', text, path: '/lai-suat-ngan-hang/' });
  }

  if (s.brentUsd > 0) {
    const ch = s.brentCh1d !== null ? ` (${formatPct(s.brentCh1d, lang, 1)})` : '';
    const text = lang === 'en'
      ? `Brent crude trades at $${n(s.brentUsd, 2)} a barrel${ch}${s.ron95 ? `; RON 95 petrol costs ${n(s.ron95)} VND a litre in Vietnam` : ''}.`
      : lang === 'zh'
        ? `布伦特原油每桶 ${n(s.brentUsd, 2)} 美元${ch}${s.ron95 ? `；越南 RON 95 汽油每升 ${n(s.ron95)} 越南盾` : ''}。`
        : `Dầu Brent ${n(s.brentUsd, 2)} USD/thùng${ch}${s.ron95 ? `; xăng RON 95 trong nước ${n(s.ron95)} đồng/lít` : ''}.`;
    out.push({ key: 'macro', tone: s.brentCh1d === null ? 'info' : toneOf(s.brentCh1d, 0.05), text, path: '/thi-truong/vi-mo-hang-hoa/' });
  }

  if (s.defiTvl > 0) {
    const ch = s.defiCh1d !== null ? ` (${formatPct(s.defiCh1d, lang, 1)} ${pick({ vi: 'trong 24 giờ', en: 'in 24 hours', zh: '24 小时' }, lang)})` : '';
    const text = lang === 'en'
      ? `DeFi protocols hold ${formatUsdCompact(s.defiTvl, lang)}${ch}${s.stableTotal ? `; stablecoin supply stands at ${formatUsdCompact(s.stableTotal, lang)}` : ''}.`
      : lang === 'zh'
        ? `DeFi 总锁仓量 ${formatUsdCompact(s.defiTvl, lang)}${ch}${s.stableTotal ? `；稳定币供应 ${formatUsdCompact(s.stableTotal, lang)}` : ''}。`
        : `Tổng giá trị khóa trong DeFi ${formatUsdCompact(s.defiTvl, lang)}${ch}${s.stableTotal ? `; cung stablecoin ${formatUsdCompact(s.stableTotal, lang)}` : ''}.`;
    out.push({ key: 'defi', tone: s.defiCh1d === null ? 'info' : toneOf(s.defiCh1d, 0.05), text, path: '/thi-truong/defi-onchain/' });
  }

  return out;
}

/** SEO description with today's figures (falls back to the static text when nothing is loaded). */
export function overviewSeoDescription(s: OverviewSnapshot, lang: OvLang, today: string, fallback: string): string {
  const parts: string[] = [];
  if (lang === 'en') {
    if (s.vnIndex) parts.push(`VN-Index ${formatNum(s.vnIndex, lang, 2)} (${formatPct(s.vnIndexPct, lang)})`);
    if (s.sjcSell) parts.push(`SJC gold ${formatMillionVnd(s.sjcSell, lang, 1)} VND/tael`);
    if (s.btcUsd) parts.push(`Bitcoin ${formatUsd(s.btcUsd, lang)}`);
    if (s.usdSell) parts.push(`USD ${formatNum(s.usdSell, lang)} VND`);
    if (s.best12) parts.push(`best 12-month deposit ${formatRate(s.best12, lang)}`);
    if (!parts.length) return fallback;
    return `Markets today ${today}: ${parts.join(', ')}. Stocks, gold, crypto, exchange rates, deposit rates, commodities and DeFi on one page, with a cross-asset performance table.`;
  }
  if (lang === 'zh') {
    if (s.vnIndex) parts.push(`VN-Index ${formatNum(s.vnIndex, lang, 2)}（${formatPct(s.vnIndexPct, lang)}）`);
    if (s.sjcSell) parts.push(`SJC 金价 ${formatMillionVnd(s.sjcSell, lang, 1)} 越南盾/两`);
    if (s.btcUsd) parts.push(`比特币 ${formatUsd(s.btcUsd, lang)}`);
    if (s.usdSell) parts.push(`美元 ${formatNum(s.usdSell, lang)} 越南盾`);
    if (s.best12) parts.push(`12 个月存款最高 ${formatRate(s.best12, lang)}`);
    if (!parts.length) return fallback;
    return `${today} 市场概况：${parts.join('，')}。股票、黄金、加密货币、汇率、存款利率、大宗商品与 DeFi 一页看全，并附各类资产收益对比。`;
  }
  if (s.vnIndex) parts.push(`VN-Index ${formatNum(s.vnIndex, lang, 2)} (${formatPct(s.vnIndexPct, lang)})`);
  if (s.sjcSell) parts.push(`vàng SJC ${formatMillionVnd(s.sjcSell, lang, 1)} đồng/lượng`);
  if (s.btcUsd) parts.push(`Bitcoin ${formatUsd(s.btcUsd, lang)}`);
  if (s.usdSell) parts.push(`USD ${formatNum(s.usdSell, lang)} đồng`);
  if (s.best12) parts.push(`lãi 12 tháng cao nhất ${formatRate(s.best12, lang)}`);
  if (!parts.length) return fallback;
  return `Thị trường hôm nay ${today}: ${parts.join(', ')}. Chứng khoán, vàng, crypto, tỷ giá, lãi suất, hàng hóa và DeFi trên một trang, kèm bảng so sánh hiệu suất các kênh đầu tư.`;
}
