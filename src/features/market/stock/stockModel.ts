/**
 * Pure helpers for the /gia-chung-khoan/ page: number formatting per language, Vietnamese
 * price colours (ceiling, floor, reference), market breadth, top movers, foreign flows,
 * sector heatmap, trading session phases, history statistics and a trade P/L calculator.
 * No React, no network: unit tested in tests/stock_page.test.mjs.
 */
import { SECTOR_LABELS, type SectorId, sectorOf } from './stockSectors.ts';

export type StockLang = 'vi' | 'en' | 'zh';
export type StockRange = '1d' | '1w' | '1m' | '3m' | '6m' | '1y' | '5y';
export type Exchange = 'HOSE' | 'HNX' | 'UPCOM';

export const STOCK_RANGES: StockRange[] = ['1d', '1w', '1m', '3m', '6m', '1y', '5y'];
export const INDEX_SYMBOLS = ['VNINDEX', 'VN30', 'HNXINDEX', 'UPCOMINDEX'] as const;

export interface StockIndex {
  symbol: string;
  value: number;
  ref: number;
  change: number;
  pct: number;
  volume: number;
  /** Matched value in million VND */
  valueMn: number;
  up: number | null;
  down: number | null;
  flat: number | null;
  time: string;
  status: string;
}

/** One listed stock. Prices in thousand VND, volume in shares, values in million VND. */
export interface StockQuote {
  s: string;
  ex: Exchange;
  p: number;
  r: number;
  c: number;
  f: number;
  o: number;
  h: number;
  l: number;
  vol: number;
  val: number;
  fb: number;
  fs: number;
}

export interface StockBoard {
  indices: StockIndex[];
  stocks: StockQuote[];
  vn30: string[];
  session?: boolean;
  updatedAt: string;
  source?: string;
  stale?: boolean;
}

export interface StockBar {
  t: number;
  o: number;
  h: number;
  l: number;
  c: number;
  v: number;
}

export interface StockHistory {
  symbol: string;
  range: StockRange;
  isIndex: boolean;
  bars: StockBar[];
  updatedAt: string;
  source: string;
  stale?: boolean;
}

export const INDEX_NAMES: Record<string, string> = {
  VNINDEX: 'VN-Index',
  VN30: 'VN30',
  HNXINDEX: 'HNX-Index',
  UPCOMINDEX: 'UPCoM-Index',
};

export function indexName(symbol: string): string {
  return INDEX_NAMES[symbol] || symbol;
}

export function isIndexSymbol(symbol: string): boolean {
  return (INDEX_SYMBOLS as readonly string[]).includes(symbol);
}

function locale(lang: StockLang): string {
  return lang === 'vi' ? 'vi-VN' : 'en-US';
}

function fixed(v: number, lang: StockLang, min: number, max: number): string {
  return v.toLocaleString(locale(lang), { minimumFractionDigits: min, maximumFractionDigits: max });
}

/** Index points: 1.656,28 (vi) or 1,656.28 (en, zh). */
export function formatPoints(v: number | null | undefined, lang: StockLang): string {
  if (!v || !Number.isFinite(v)) return '—';
  return fixed(v, lang, 2, 2);
}

/** Stock price in thousand VND as on Vietnamese price boards: 47,85 (vi) or 47.85 (en). */
export function formatPrice(v: number | null | undefined, lang: StockLang): string {
  if (!v || !Number.isFinite(v)) return '—';
  return fixed(v, lang, 2, 2);
}

/** Full price in VND: 47.850 đ. */
export function formatVnd(v: number, lang: StockLang): string {
  if (!Number.isFinite(v)) return '—';
  return Math.round(v).toLocaleString(locale(lang));
}

export function formatSigned(v: number, lang: StockLang, decimals = 2): string {
  if (!Number.isFinite(v)) return '—';
  const abs = fixed(Math.abs(v), lang, decimals, decimals);
  if (Math.abs(v) < 0.5 * 10 ** -decimals) return fixed(0, lang, decimals, decimals);
  return `${v > 0 ? '+' : '−'}${abs}`;
}

export function formatPct(v: number, lang: StockLang, decimals = 2): string {
  if (!Number.isFinite(v)) return '—';
  return `${formatSigned(v, lang, decimals)}%`;
}

/** Share count: 1,75 tr (vi), 1.75M (en), 174.7万 (zh); under a million written in full. */
export function formatVolume(v: number, lang: StockLang): string {
  if (!Number.isFinite(v) || v <= 0) return '—';
  if (lang === 'zh') {
    if (v >= 1e8) return `${fixed(v / 1e8, lang, 0, 2)}亿`;
    if (v >= 1e4) return `${fixed(v / 1e4, lang, 0, 1)}万`;
    return fixed(v, lang, 0, 0);
  }
  const units = lang === 'vi' ? ['tỷ', 'tr'] : ['B', 'M'];
  const sep = lang === 'vi' ? ' ' : '';
  if (v >= 1e9) return `${fixed(v / 1e9, lang, 0, 2)}${sep}${units[0]}`;
  if (v >= 1e6) return `${fixed(v / 1e6, lang, 0, 2)}${sep}${units[1]}`;
  return fixed(Math.round(v), lang, 0, 0);
}

/** Money given in million VND: 3.684 tỷ (vi), VND 3,684B (en), 36.84亿 (zh). */
export function formatMoneyMn(mn: number, lang: StockLang, withUnit = true): string {
  if (!Number.isFinite(mn)) return '—';
  const sign = mn < 0 ? '−' : '';
  const a = Math.abs(mn);
  if (lang === 'zh') {
    const yi = a / 100;
    return `${sign}${fixed(yi, lang, 0, yi >= 100 ? 0 : 2)}${withUnit ? '亿越南盾' : '亿'}`;
  }
  const bn = a / 1000;
  const num = fixed(bn, lang, 0, bn >= 100 ? 0 : bn >= 10 ? 1 : 2);
  if (lang === 'vi') return `${sign}${num}${withUnit ? ' tỷ' : ''}`;
  return withUnit ? `${sign}VND ${num}B` : `${sign}${num}B`;
}

export type PriceTone = 'ceil' | 'floor' | 'up' | 'down' | 'ref' | 'none';

/** Colour class of a price relative to reference, ceiling and floor (Vietnamese board convention). */
export function priceTone(price: number, q: Pick<StockQuote, 'r' | 'c' | 'f'>): PriceTone {
  if (!price || price <= 0) return 'none';
  const eps = 1e-6;
  if (q.c > 0 && price >= q.c - eps) return 'ceil';
  if (q.f > 0 && price <= q.f + eps) return 'floor';
  if (price > q.r + eps) return 'up';
  if (price < q.r - eps) return 'down';
  return 'ref';
}

export const TONE_CLASS: Record<PriceTone, string> = {
  ceil: 'text-fuchsia-600 dark:text-fuchsia-400',
  floor: 'text-cyan-600 dark:text-cyan-400',
  up: 'text-emerald-600 dark:text-emerald-400',
  down: 'text-rose-600 dark:text-rose-400',
  ref: 'text-amber-600 dark:text-amber-400',
  none: 'text-ink-400',
};

/** Last price, or reference when the stock has not traded yet today. */
export function lastOrRef(q: StockQuote): number {
  return q.p > 0 ? q.p : q.r;
}

export function quoteChange(q: StockQuote): number {
  return q.p > 0 ? q.p - q.r : 0;
}

export function quotePct(q: StockQuote): number {
  return q.p > 0 && q.r > 0 ? ((q.p - q.r) / q.r) * 100 : 0;
}

export function indexTone(change: number): PriceTone {
  if (change > 0.004) return 'up';
  if (change < -0.004) return 'down';
  return 'ref';
}

export interface Breadth {
  up: number;
  down: number;
  flat: number;
  ceil: number;
  floor: number;
  total: number;
  valueMn: number;
  volume: number;
}

/** Advancers, decliners, ceiling and floor counts among traded stocks. */
export function breadth(stocks: StockQuote[], ex?: Exchange): Breadth {
  const out: Breadth = { up: 0, down: 0, flat: 0, ceil: 0, floor: 0, total: 0, valueMn: 0, volume: 0 };
  for (const q of stocks) {
    if (ex && q.ex !== ex) continue;
    if (q.p <= 0 && q.vol <= 0) continue;
    out.total++;
    out.valueMn += q.val;
    out.volume += q.vol;
    const tone = priceTone(q.p, q);
    if (tone === 'ceil') {
      out.ceil++;
      out.up++;
    } else if (tone === 'floor') {
      out.floor++;
      out.down++;
    } else if (tone === 'up') out.up++;
    else if (tone === 'down') out.down++;
    else out.flat++;
  }
  return out;
}

export type MoverKind = 'gainers' | 'losers' | 'volume' | 'value';

/**
 * Top movers. Gainers and losers skip illiquid names (matched value below minValueMn,
 * default 1 billion VND) so that a single odd trade does not top the list.
 */
export function topMovers(stocks: StockQuote[], kind: MoverKind, n = 10, ex?: Exchange, minValueMn = 1000): StockQuote[] {
  const pool = stocks.filter((q) => q.p > 0 && (!ex || q.ex === ex));
  if (kind === 'volume') return [...pool].sort((a, b) => b.vol - a.vol).slice(0, n);
  if (kind === 'value') return [...pool].sort((a, b) => b.val - a.val).slice(0, n);
  const liquid = pool.filter((q) => q.val >= minValueMn);
  const sorted = liquid.sort((a, b) => (kind === 'gainers' ? quotePct(b) - quotePct(a) : quotePct(a) - quotePct(b)));
  return sorted.filter((q) => (kind === 'gainers' ? quotePct(q) > 0 : quotePct(q) < 0)).slice(0, n);
}

export interface ForeignFlow {
  buyMn: number;
  sellMn: number;
  netMn: number;
  topBuy: { s: string; netMn: number; ex: Exchange }[];
  topSell: { s: string; netMn: number; ex: Exchange }[];
}

/** Foreign investors' matched buy/sell value and the stocks they net bought or sold most. */
export function foreignFlow(stocks: StockQuote[], n = 8, ex?: Exchange): ForeignFlow {
  let buyMn = 0;
  let sellMn = 0;
  const nets: { s: string; netMn: number; ex: Exchange }[] = [];
  for (const q of stocks) {
    if (ex && q.ex !== ex) continue;
    buyMn += q.fb;
    sellMn += q.fs;
    const net = q.fb - q.fs;
    if (Math.abs(net) >= 0.05) nets.push({ s: q.s, netMn: net, ex: q.ex });
  }
  const topBuy = nets.filter((x) => x.netMn > 0).sort((a, b) => b.netMn - a.netMn).slice(0, n);
  const topSell = nets.filter((x) => x.netMn < 0).sort((a, b) => a.netMn - b.netMn).slice(0, n);
  return { buyMn, sellMn, netMn: buyMn - sellMn, topBuy, topSell };
}

export interface HeatTile {
  s: string;
  pct: number;
  val: number;
  price: number;
}

export interface HeatGroup {
  sector: SectorId;
  valueMn: number;
  /** Value-weighted average change of the sector */
  pct: number;
  tiles: HeatTile[];
}

/** Stocks grouped by sector, biggest traded value first, for the heatmap. */
export function heatmapGroups(stocks: StockQuote[], universe: string[], perSector = 8): HeatGroup[] {
  const set = new Set(universe);
  const groups = new Map<SectorId, HeatGroup>();
  for (const q of stocks) {
    if (!set.has(q.s) || q.p <= 0) continue;
    const sector = sectorOf(q.s);
    const g = groups.get(sector) || { sector, valueMn: 0, pct: 0, tiles: [] };
    g.tiles.push({ s: q.s, pct: quotePct(q), val: q.val, price: q.p });
    g.valueMn += q.val;
    groups.set(sector, g);
  }
  const out = [...groups.values()];
  for (const g of out) {
    g.pct = g.valueMn > 0 ? g.tiles.reduce((sum, t) => sum + t.pct * t.val, 0) / g.valueMn : 0;
    g.tiles.sort((a, b) => b.val - a.val);
    g.tiles = g.tiles.slice(0, perSector);
  }
  return out.filter((g) => g.tiles.length > 0).sort((a, b) => b.valueMn - a.valueMn);
}

export function sectorLabel(sector: SectorId, lang: StockLang): string {
  return SECTOR_LABELS[sector][lang];
}

/** Background colour for a heatmap tile: deeper green/red with bigger moves (capped at ±5%). */
export function heatColor(pct: number): string {
  if (Math.abs(pct) < 0.05) return '#D4A017';
  const k = Math.min(Math.abs(pct) / 5, 1);
  const alpha = 0.35 + 0.65 * k;
  return pct > 0 ? `rgba(5, 150, 105, ${alpha.toFixed(2)})` : `rgba(225, 29, 72, ${alpha.toFixed(2)})`;
}

export type SessionPhase = 'pre' | 'ato' | 'continuous' | 'lunch' | 'atc' | 'putthrough' | 'closed' | 'weekend';

/** HOSE trading phase at a given moment (Vietnam time). Public holidays are not known here. */
export function sessionPhase(date: Date = new Date()): SessionPhase {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value || '';
  const wd = get('weekday');
  if (wd === 'Sat' || wd === 'Sun') return 'weekend';
  const hm = Number(get('hour')) * 100 + Number(get('minute'));
  if (hm < 900) return 'pre';
  if (hm < 915) return 'ato';
  if (hm < 1130) return 'continuous';
  if (hm < 1300) return 'lunch';
  if (hm < 1430) return 'continuous';
  if (hm < 1445) return 'atc';
  if (hm < 1500) return 'putthrough';
  return 'closed';
}

export function isLivePhase(phase: SessionPhase): boolean {
  return phase === 'ato' || phase === 'continuous' || phase === 'atc' || phase === 'putthrough';
}

export const PHASE_LABELS: Record<SessionPhase, { vi: string; en: string; zh: string }> = {
  pre: { vi: 'Chưa mở cửa (mở lúc 9:00)', en: 'Pre-market (opens 9:00)', zh: '未开盘（9:00 开盘）' },
  ato: { vi: 'Phiên mở cửa ATO', en: 'Opening auction (ATO)', zh: '开盘集合竞价 ATO' },
  continuous: { vi: 'Đang khớp lệnh liên tục', en: 'Continuous trading', zh: '连续竞价中' },
  lunch: { vi: 'Nghỉ trưa (13:00 giao dịch lại)', en: 'Lunch break (resumes 13:00)', zh: '午休（13:00 恢复）' },
  atc: { vi: 'Phiên đóng cửa ATC', en: 'Closing auction (ATC)', zh: '收盘集合竞价 ATC' },
  putthrough: { vi: 'Giao dịch thỏa thuận', en: 'Put-through only', zh: '大宗协议交易' },
  closed: { vi: 'Đã đóng cửa', en: 'Market closed', zh: '已收盘' },
  weekend: { vi: 'Nghỉ cuối tuần', en: 'Weekend, market closed', zh: '周末休市' },
};

export interface HistoryStats {
  first: number;
  last: number;
  change: number;
  pct: number;
  high: number;
  low: number;
  avgVolume: number;
}

export function historyStats(bars: StockBar[]): HistoryStats | null {
  if (bars.length < 2) return null;
  const first = bars[0].o > 0 ? bars[0].o : bars[0].c;
  const last = bars[bars.length - 1].c;
  let high = -Infinity;
  let low = Infinity;
  let vol = 0;
  for (const b of bars) {
    high = Math.max(high, b.h || b.c);
    low = Math.min(low, b.l || b.c);
    vol += b.v;
  }
  return { first, last, change: last - first, pct: first > 0 ? ((last - first) / first) * 100 : 0, high, low, avgVolume: vol / bars.length };
}

export function nearestBar(bars: StockBar[], t: number): StockBar | null {
  if (!bars.length) return null;
  let best = bars[0];
  for (const b of bars) {
    if (Math.abs(b.t - t) < Math.abs(best.t - t)) best = b;
  }
  return best;
}

/** About `count` round axis ticks between lo and hi. */
export function niceTicks(lo: number, hi: number, count = 5): number[] {
  if (!(hi > lo)) return [lo];
  const raw = (hi - lo) / Math.max(1, count);
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) || 10 * mag;
  const out: number[] = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) out.push(Number(v.toFixed(6)));
  return out;
}

/** Axis/tooltip time label in Vietnam time: HH:mm for intraday, dd/MM for days, MM/yyyy for years. */
export function formatBarTime(t: number, range: StockRange, full = false): string {
  const d = new Date(t * 1000);
  const opt: Intl.DateTimeFormatOptions = { timeZone: 'Asia/Ho_Chi_Minh' };
  if (range === '1d') Object.assign(opt, { hour: '2-digit', minute: '2-digit', hour12: false });
  else if (range === '1w') Object.assign(opt, full ? { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false } : { day: '2-digit', month: '2-digit' });
  else if (range === '5y' && !full) Object.assign(opt, { month: '2-digit', year: 'numeric' });
  else Object.assign(opt, full ? { day: '2-digit', month: '2-digit', year: 'numeric' } : { day: '2-digit', month: '2-digit' });
  return new Intl.DateTimeFormat('en-GB', opt).format(d);
}

/** "10:49:30 18/12/2026" (or "10:49 18/12/2026" with seconds=false) in Vietnam time. */
export function vnClock(iso: string, seconds = true): string {
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return '';
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Ho_Chi_Minh',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour12: false,
  }).formatToParts(new Date(t));
  const get = (k: string) => parts.find((p) => p.type === k)?.value || '';
  const time = seconds ? `${get('hour')}:${get('minute')}:${get('second')}` : `${get('hour')}:${get('minute')}`;
  return `${time} ${get('day')}/${get('month')}/${get('year')}`;
}

export function findQuote(stocks: StockQuote[], symbol: string): StockQuote | undefined {
  const s = symbol.toUpperCase();
  return stocks.find((q) => q.s === s);
}

/** Search by ticker prefix first, then ticker containing the query. */
export function searchQuotes(stocks: StockQuote[], query: string, limit = 50): StockQuote[] {
  const q = query.trim().toUpperCase();
  if (!q) return stocks.slice(0, limit);
  const starts = stocks.filter((x) => x.s.startsWith(q));
  const contains = stocks.filter((x) => !x.s.startsWith(q) && x.s.includes(q));
  return [...starts, ...contains].slice(0, limit);
}

export type SortKey = 's' | 'p' | 'pct' | 'vol' | 'val' | 'fnet';

export function sortQuotes(list: StockQuote[], key: SortKey, dir: 'asc' | 'desc'): StockQuote[] {
  const val = (q: StockQuote): number | string => {
    switch (key) {
      case 's':
        return q.s;
      case 'p':
        return lastOrRef(q);
      case 'pct':
        return quotePct(q);
      case 'vol':
        return q.vol;
      case 'val':
        return q.val;
      case 'fnet':
        return q.fb - q.fs;
    }
  };
  const sign = dir === 'asc' ? 1 : -1;
  return [...list].sort((a, b) => {
    const va = val(a);
    const vb = val(b);
    if (typeof va === 'string' && typeof vb === 'string') return va.localeCompare(vb) * sign;
    return ((va as number) - (vb as number)) * sign;
  });
}

/** Daily price band by exchange (fraction of reference price). */
export const PRICE_BAND: Record<Exchange, number> = { HOSE: 0.07, HNX: 0.1, UPCOM: 0.15 };

export interface TradeInput {
  /** Prices in VND per share */
  buyPrice: number;
  sellPrice: number;
  shares: number;
  /** Broker fee in percent of each order value */
  feePct: number;
  /** Personal income tax on the sell value, 0.1% in Vietnam */
  taxPct: number;
}

export interface TradeResult {
  buyValue: number;
  sellValue: number;
  buyFee: number;
  sellFee: number;
  tax: number;
  totalCost: number;
  netProceeds: number;
  profit: number;
  profitPct: number;
  /** Sell price per share that exactly covers fees and tax */
  breakEven: number;
}

export function tradeCalc(i: TradeInput): TradeResult {
  const shares = Math.max(0, Math.floor(i.shares));
  const fee = Math.max(0, i.feePct) / 100;
  const tax = Math.max(0, i.taxPct) / 100;
  const buyValue = i.buyPrice * shares;
  const sellValue = i.sellPrice * shares;
  const buyFee = buyValue * fee;
  const sellFee = sellValue * fee;
  const taxAmt = sellValue * tax;
  const totalCost = buyValue + buyFee;
  const netProceeds = sellValue - sellFee - taxAmt;
  const profit = netProceeds - totalCost;
  const breakEven = shares > 0 && 1 - fee - tax > 0 ? totalCost / shares / (1 - fee - tax) : 0;
  return {
    buyValue,
    sellValue,
    buyFee,
    sellFee,
    tax: taxAmt,
    totalCost,
    netProceeds,
    profit,
    profitPct: totalCost > 0 ? (profit / totalCost) * 100 : 0,
    breakEven,
  };
}
