/**
 * Pure helpers for the crypto exchange simulator (/mo-phong/san-crypto/).
 * No DOM / storage access here so everything can be unit-tested with node --test.
 */
import type {
  MarketMakerQuote,
  OrderSide,
  SimExchangePosition,
  SimTradeSettlement,
} from '../simExchangeService.ts';

export type TerminalLang = 'vi' | 'en' | 'zh';

export interface TerminalTicker {
  symbol: string;
  priceUsd: number;
  changePct24h: number;
  highUsd: number;
  lowUsd: number;
  /** 24h volume in the base coin */
  volumeBase: number;
  /** 24h volume in USDT */
  volumeQuoteUsd: number;
}

export interface BookRow {
  priceVne: number;
  /** quantity in the base coin */
  qty: number;
  /** notional of this level in VNE */
  totalVne: number;
  /** cumulative notional from the best price outward, in VNE */
  cumVne: number;
}

export interface TerminalBook {
  /** sorted highest -> lowest (best ask is the LAST row), matching classic exchange ladders */
  asks: BookRow[];
  /** sorted highest -> lowest (best bid is the FIRST row) */
  bids: BookRow[];
  bestAskVne: number;
  bestBidVne: number;
  midVne: number;
  spreadPct: number;
  source: 'binance' | 'synthetic';
}

export interface TerminalTrade {
  id: string;
  priceVne: number;
  qty: number;
  time: number;
  /** true when the aggressor sold (buyer was maker) */
  isSell: boolean;
}

/** Decimal places for a VNE price, by magnitude. */
export function vneDecimals(v: number): number {
  const a = Math.abs(v);
  if (a === 0) return 2;
  if (a < 1) return 5;
  if (a < 10) return 4;
  if (a < 100) return 3;
  if (a < 10000) return 2;
  return 1;
}

export function formatVne(v: number, lang: TerminalLang, decimals?: number): string {
  if (!Number.isFinite(v)) return '—';
  const d = decimals ?? vneDecimals(v);
  return v.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
}

export function formatQty(v: number, lang: TerminalLang): string {
  if (!Number.isFinite(v)) return '—';
  const a = Math.abs(v);
  const d = a >= 1000 ? 0 : a >= 1 ? 2 : a >= 0.01 ? 4 : 6;
  return v.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US', { maximumFractionDigits: d });
}

/** Compact amounts: 1,2 tỷ / 1.2B / 12亿 */
export function formatCompact(v: number, lang: TerminalLang): string {
  if (!Number.isFinite(v)) return '—';
  const a = Math.abs(v);
  const fmt = (n: number) => n.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US', { maximumFractionDigits: n >= 100 ? 0 : 1 });
  if (lang === 'zh') {
    if (a >= 1e8) return `${fmt(v / 1e8)}亿`;
    if (a >= 1e4) return `${fmt(v / 1e4)}万`;
    return fmt(v);
  }
  if (lang === 'vi') {
    if (a >= 1e9) return `${fmt(v / 1e9)} tỷ`;
    if (a >= 1e6) return `${fmt(v / 1e6)} triệu`;
    if (a >= 1e3) return `${fmt(v / 1e3)} nghìn`;
    return fmt(v);
  }
  if (a >= 1e9) return `${fmt(v / 1e9)}B`;
  if (a >= 1e6) return `${fmt(v / 1e6)}M`;
  if (a >= 1e3) return `${fmt(v / 1e3)}K`;
  return fmt(v);
}

export function usdToVne(usd: number, usdVnd: number, pegVnd = 1000): number {
  if (!Number.isFinite(usd) || usd <= 0) return 0;
  const raw = (usd * usdVnd) / pegVnd;
  return Number(raw.toFixed(vneDecimals(raw)));
}

function withCumulative(rows: Array<{ priceVne: number; qty: number }>): BookRow[] {
  let cum = 0;
  return rows.map((r) => {
    const totalVne = r.priceVne * r.qty;
    cum += totalVne;
    return { priceVne: r.priceVne, qty: r.qty, totalVne, cumVne: cum };
  });
}

/**
 * Convert a Binance depth snapshot (USDT prices) into a VNE ladder.
 * Levels whose VNE price collides after rounding are merged.
 */
export function buildBookFromDepth(
  depth: { bids?: Array<[string, string]>; asks?: Array<[string, string]> } | null | undefined,
  usdVnd: number,
  levels = 12,
): TerminalBook | null {
  if (!depth || !Array.isArray(depth.bids) || !Array.isArray(depth.asks)) return null;
  const conv = (side: Array<[string, string]>) => {
    const out: Array<{ priceVne: number; qty: number }> = [];
    for (const [p, q] of side) {
      const priceVne = usdToVne(Number(p), usdVnd);
      const qty = Number(q);
      if (!(priceVne > 0) || !(qty > 0)) continue;
      const last = out[out.length - 1];
      if (last && last.priceVne === priceVne) last.qty += qty;
      else out.push({ priceVne, qty });
      if (out.length >= levels) break;
    }
    return out;
  };
  const bidsNear = conv(depth.bids); // best (highest) first
  const asksNear = conv(depth.asks); // best (lowest) first
  if (bidsNear.length === 0 || asksNear.length === 0) return null;
  const bids = withCumulative(bidsNear);
  const asks = withCumulative(asksNear).reverse();
  const bestBidVne = bids[0].priceVne;
  const bestAskVne = asks[asks.length - 1].priceVne;
  const midVne = (bestBidVne + bestAskVne) / 2;
  const spreadPct = midVne > 0 ? Number((((bestAskVne - bestBidVne) / midVne) * 100).toFixed(4)) : 0;
  return { asks, bids, bestAskVne, bestBidVne, midVne, spreadPct, source: 'binance' };
}

/** Wrap the synthetic market-maker quote (fallback when Binance is unreachable). */
export function bookFromQuote(quote: MarketMakerQuote): TerminalBook {
  const toRows = (levels: MarketMakerQuote['asks']) =>
    levels.map((l) => ({ priceVne: l.priceVne, qty: l.priceVne > 0 ? l.sizeVne / l.priceVne : 0 }));
  const bids = withCumulative(toRows(quote.bids));
  const asks = withCumulative(toRows([...quote.asks].reverse())).reverse();
  return {
    asks,
    bids,
    bestAskVne: quote.bestAskVne,
    bestBidVne: quote.bestBidVne,
    midVne: quote.midPriceVne,
    spreadPct: quote.spreadPct,
    source: 'synthetic',
  };
}

/** Shape a TerminalBook like MarketMakerQuote so estimateOrderBookExecution() can walk the real book. */
export function bookToQuote(book: TerminalBook): MarketMakerQuote {
  return {
    midPriceVne: book.midVne,
    bestBidVne: book.bestBidVne,
    bestAskVne: book.bestAskVne,
    spreadPct: book.spreadPct,
    skewBps: 0,
    netInventoryVne: 0,
    asks: book.asks.map((r) => ({ priceVne: r.priceVne, sizeVne: r.totalVne })),
    bids: book.bids.map((r) => ({ priceVne: r.priceVne, sizeVne: r.totalVne })),
  };
}

/** Buy pressure in the visible book: share of bid notional, 0..100. */
export function bookImbalancePct(book: TerminalBook): number {
  const bid = book.bids.reduce((s, r) => s + r.totalVne, 0);
  const ask = book.asks.reduce((s, r) => s + r.totalVne, 0);
  if (bid + ask <= 0) return 50;
  return Math.round((bid / (bid + ask)) * 100);
}

export function parseAggTrade(raw: unknown, usdVnd: number): TerminalTrade | null {
  const t = raw as { a?: number; p?: string; q?: string; T?: number; m?: boolean };
  if (!t || t.p === undefined || t.q === undefined) return null;
  const priceVne = usdToVne(Number(t.p), usdVnd);
  const qty = Number(t.q);
  if (!(priceVne > 0) || !(qty > 0)) return null;
  return { id: String(t.a ?? `${t.T}-${t.p}`), priceVne, qty, time: Number(t.T) || Date.now(), isSell: Boolean(t.m) };
}

export function parseMiniTicker(raw: unknown): TerminalTicker | null {
  const d = raw as { s?: string; c?: string; o?: string; h?: string; l?: string; v?: string; q?: string };
  if (!d?.s || d.c === undefined) return null;
  const c = Number(d.c);
  const o = Number(d.o);
  if (!(c > 0)) return null;
  return {
    symbol: d.s,
    priceUsd: c,
    changePct24h: o > 0 ? Number((((c - o) / o) * 100).toFixed(3)) : 0,
    highUsd: Number(d.h) || c,
    lowUsd: Number(d.l) || c,
    volumeBase: Number(d.v) || 0,
    volumeQuoteUsd: Number(d.q) || 0,
  };
}

export function parseRestTicker(raw: unknown): TerminalTicker | null {
  const r = raw as {
    symbol?: string;
    lastPrice?: string;
    priceChangePercent?: string;
    highPrice?: string;
    lowPrice?: string;
    volume?: string;
    quoteVolume?: string;
  };
  if (!r?.symbol || !(Number(r.lastPrice) > 0)) return null;
  const c = Number(r.lastPrice);
  return {
    symbol: r.symbol,
    priceUsd: c,
    changePct24h: Number(r.priceChangePercent) || 0,
    highUsd: Number(r.highPrice) || c,
    lowUsd: Number(r.lowPrice) || c,
    volumeBase: Number(r.volume) || 0,
    volumeQuoteUsd: Number(r.quoteVolume) || 0,
  };
}

/* ---------------- Order ticket ---------------- */

export type TpSlIssue = 'tp_wrong_side' | 'sl_wrong_side' | 'sl_beyond_liq';

/**
 * Check TP/SL make sense for the side: for a Long, TP above entry and SL below entry
 * (and SL above the liquidation price, otherwise liquidation hits first).
 */
export function validateTpSl(params: {
  side: OrderSide;
  entryVne: number;
  tpVne?: number;
  slVne?: number;
  liqVne?: number;
}): TpSlIssue[] {
  const issues: TpSlIssue[] = [];
  const { side, entryVne, tpVne, slVne, liqVne } = params;
  if (!(entryVne > 0)) return issues;
  if (tpVne && tpVne > 0) {
    if ((side === 'long' && tpVne <= entryVne) || (side === 'short' && tpVne >= entryVne)) issues.push('tp_wrong_side');
  }
  if (slVne && slVne > 0) {
    if ((side === 'long' && slVne >= entryVne) || (side === 'short' && slVne <= entryVne)) issues.push('sl_wrong_side');
    else if (liqVne && ((side === 'long' && slVne <= liqVne) || (side === 'short' && slVne >= liqVne))) issues.push('sl_beyond_liq');
  }
  return issues;
}

/** Price that is `pct` percent in the favourable (TP) or adverse (SL) direction. */
export function priceAtPct(side: OrderSide, entryVne: number, pct: number, kind: 'tp' | 'sl'): number {
  const favourable = kind === 'tp';
  const up = (side === 'long') === favourable;
  const raw = entryVne * (1 + (up ? 1 : -1) * (pct / 100));
  return Number(raw.toFixed(vneDecimals(raw)));
}

export interface OrderPreview {
  notionalVne: number;
  qty: number;
  feeVne: number;
  liqVne?: number;
  /** % adverse move that triggers liquidation */
  liqDistancePct?: number;
  pnlAtTpVne?: number;
  pnlAtSlVne?: number;
  riskReward?: number;
}

export function previewOrder(params: {
  side: OrderSide;
  marginVne: number;
  leverage: number;
  entryVne: number;
  feeRate: number;
  tpVne?: number;
  slVne?: number;
}): OrderPreview {
  const { side, marginVne, leverage, entryVne, feeRate, tpVne, slVne } = params;
  const notionalVne = marginVne * leverage;
  const qty = entryVne > 0 ? notionalVne / entryVne : 0;
  const feeVne = Number((marginVne * feeRate).toFixed(3));
  let liqVne: number | undefined;
  let liqDistancePct: number | undefined;
  if (leverage > 1 && entryVne > 0) {
    const threshold = 0.9 / leverage; // same rule as computeLiquidationPrice()
    liqVne = side === 'long' ? entryVne * (1 - threshold) : entryVne * (1 + threshold);
    liqVne = Number(liqVne.toFixed(vneDecimals(liqVne)));
    liqDistancePct = Number((threshold * 100).toFixed(2));
  }
  const pnlAt = (exit?: number) => {
    if (!exit || !(exit > 0) || !(entryVne > 0)) return undefined;
    const move = side === 'long' ? (exit - entryVne) / entryVne : (entryVne - exit) / entryVne;
    return Number((marginVne * move * leverage).toFixed(2));
  };
  const pnlAtTpVne = pnlAt(tpVne);
  const pnlAtSlVne = pnlAt(slVne);
  const riskReward =
    pnlAtTpVne !== undefined && pnlAtSlVne !== undefined && pnlAtSlVne < 0 && pnlAtTpVne > 0
      ? Number((pnlAtTpVne / Math.abs(pnlAtSlVne)).toFixed(2))
      : undefined;
  return { notionalVne, qty, feeVne, liqVne, liqDistancePct, pnlAtTpVne, pnlAtSlVne, riskReward };
}

/* ---------------- Portfolio ---------------- */

export interface AccountSummary {
  lockedMarginVne: number;
  unrealizedVne: number;
  equityVne: number;
  openCount: number;
}

export function computeAccountSummary(
  balanceVne: number,
  positions: SimExchangePosition[],
  limitLockedVne: number,
  markVne: Record<string, number>,
): AccountSummary {
  let locked = 0;
  let unreal = 0;
  for (const p of positions) {
    locked += p.marginVne;
    const mark = markVne[p.symbol];
    if (mark > 0 && p.entryPriceVne > 0) {
      const move = p.side === 'long' ? (mark - p.entryPriceVne) / p.entryPriceVne : (p.entryPriceVne - mark) / p.entryPriceVne;
      unreal += Math.max(-p.marginVne, p.marginVne * move * p.leverage);
    }
  }
  return {
    lockedMarginVne: Number(locked.toFixed(2)),
    unrealizedVne: Number(unreal.toFixed(2)),
    equityVne: Number((balanceVne + locked + limitLockedVne + unreal).toFixed(2)),
    openCount: positions.length,
  };
}

export interface TradePerformance {
  trades: number;
  wins: number;
  losses: number;
  winRatePct: number;
  totalPnlVne: number;
  totalFeesVne: number;
  avgWinVne: number;
  avgLossVne: number;
  bestVne: number;
  worstVne: number;
  /** gross profit / gross loss; Infinity when no losses */
  profitFactor: number;
  liquidations: number;
  tpHits: number;
  slHits: number;
}

export function computePerformance(history: SimTradeSettlement[]): TradePerformance {
  const wins = history.filter((h) => h.pnlVne > 0);
  const losses = history.filter((h) => h.pnlVne < 0);
  const grossWin = wins.reduce((s, h) => s + h.pnlVne, 0);
  const grossLoss = Math.abs(losses.reduce((s, h) => s + h.pnlVne, 0));
  const pnls = history.map((h) => h.pnlVne);
  return {
    trades: history.length,
    wins: wins.length,
    losses: losses.length,
    winRatePct: history.length ? Number(((wins.length / history.length) * 100).toFixed(1)) : 0,
    totalPnlVne: Number((grossWin - grossLoss).toFixed(2)),
    totalFeesVne: Number(history.reduce((s, h) => s + (h.feeVne || 0), 0).toFixed(2)),
    avgWinVne: wins.length ? Number((grossWin / wins.length).toFixed(2)) : 0,
    avgLossVne: losses.length ? Number((-grossLoss / losses.length).toFixed(2)) : 0,
    bestVne: pnls.length ? Math.max(...pnls) : 0,
    worstVne: pnls.length ? Math.min(...pnls) : 0,
    profitFactor: grossLoss > 0 ? Number((grossWin / grossLoss).toFixed(2)) : grossWin > 0 ? Infinity : 0,
    liquidations: history.filter((h) => h.reason === 'liquidated').length,
    tpHits: history.filter((h) => h.reason === 'take_profit').length,
    slHits: history.filter((h) => h.reason === 'stop_loss').length,
  };
}

/** Running cumulative PnL (oldest first) for the equity sparkline. */
export function cumulativePnlSeries(history: SimTradeSettlement[]): number[] {
  const ordered = [...history].sort((a, b) => a.settledAt.localeCompare(b.settledAt));
  let cum = 0;
  return ordered.map((h) => {
    cum += h.pnlVne;
    return Number(cum.toFixed(2));
  });
}

function csvCell(v: string | number): string {
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function historyToCsv(history: SimTradeSettlement[]): string {
  const header = ['settled_at', 'pair', 'side', 'leverage', 'margin_vne', 'entry_vne', 'exit_vne', 'pnl_vne', 'fee_vne', 'reason'];
  const rows = history.map((h) =>
    [h.settledAt, h.pairLabel, h.side, h.leverage, h.marginVne, h.entryPriceVne, h.exitPriceVne, h.pnlVne, h.feeVne, h.reason]
      .map(csvCell)
      .join(','),
  );
  return [header.join(','), ...rows].join('\n');
}

/* ---------------- Market list ---------------- */

export function normalizeQuery(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .trim();
}

export function filterPairs<T extends { base: string; nameVi: string; nameEn: string; symbol: string }>(
  pairs: T[],
  query: string,
  favourites: string[],
  onlyFavourites: boolean,
): T[] {
  const q = normalizeQuery(query);
  return pairs.filter((p) => {
    if (onlyFavourites && !favourites.includes(p.symbol)) return false;
    if (!q) return true;
    return [p.base, p.nameVi, p.nameEn].some((v) => normalizeQuery(v).includes(q));
  });
}
