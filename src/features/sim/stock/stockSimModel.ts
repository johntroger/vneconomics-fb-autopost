/**
 * Pure rules of the stock exchange simulator (/mo-phong/san-chung-khoan/), modelled on the
 * Vietnamese market: HOSE/HNX price bands, tick sizes, round and odd lots, LO/MP/ATO/ATC orders,
 * the trading-session timetable, T+2 settlement, broker fee and the 0.1% sell tax.
 * No React, no storage, no network: unit tested in tests/stock_exchange_sim.test.mjs.
 *
 * Units: 1 VNE = 1,000 VND, so a board price in thousand VND (47.05 = 47,050 đ) is also its VNE price.
 */
import { PRICE_BAND, sessionPhase, type Exchange, type SessionPhase, type StockQuote } from '../../market/stock/stockModel.ts';
import type { SimExchangePosition, SimTradeSettlement } from '../simExchangeService.ts';

export type SimLang = 'vi' | 'en' | 'zh';
export type Msg = { vi: string; en: string; zh: string };
export type StockSide = 'buy' | 'sell';
export type StockOrderType = 'LO' | 'MP' | 'ATO' | 'ATC';

export const BUY_FEE_RATE = 0.0015;
export const SELL_FEE_RATE = 0.0015;
export const SELL_TAX_RATE = 0.001;
export const ROUND_LOT = 100;
export const MAX_ORDER_QTY = 500_000;

/** One price level: [price in VNE, shares]. */
export type Level = [number, number];

/** A board quote with the three best bid and ask levels from feed=stock_quote. */
export interface DepthQuote extends StockQuote {
  /** best bid first (highest price) */
  bids: Level[];
  /** best ask first (lowest price) */
  asks: Level[];
  lastVol?: number;
  room?: number;
}

export interface StockSimOrder {
  id: string;
  symbol: string;
  ex: Exchange;
  side: StockSide;
  type: StockOrderType;
  qty: number;
  /** limit price for LO */
  priceVne?: number;
  /** VNE taken from the wallet for a pending buy (released on fill or expiry) */
  lockedVne: number;
  /** position (lot) a sell order draws on */
  positionId?: string;
  /** session date (Vietnam time, YYYY-MM-DD) the order is for: day orders expire after it */
  tradeDate: string;
  createdAt: string;
}

export function pick(m: Msg, lang: SimLang): string {
  return m[lang] || m.vi;
}

// ---------------------------------------------------------------- time and calendar (Vietnam time)

export interface VnParts {
  /** YYYY-MM-DD */
  date: string;
  /** hour * 100 + minute */
  hm: number;
  /** 1 = Monday … 7 = Sunday */
  weekday: number;
}

const WEEKDAYS: Record<string, number> = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 };

export function vnParts(date: Date = new Date()): VnParts {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Ho_Chi_Minh',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value || '';
  const hour = Number(get('hour')) % 24;
  return {
    date: `${get('year')}-${get('month')}-${get('day')}`,
    hm: hour * 100 + Number(get('minute')),
    weekday: WEEKDAYS[get('weekday')] || 1,
  };
}

export function vnPartsOfIso(iso: string | undefined): VnParts | null {
  const t = iso ? Date.parse(iso) : NaN;
  return Number.isFinite(t) ? vnParts(new Date(t)) : null;
}

function weekdayOf(dateStr: string): number {
  const d = new Date(`${dateStr}T00:00:00Z`).getUTCDay();
  return d === 0 ? 7 : d;
}

export function addDays(dateStr: string, n: number): string {
  const d = new Date(`${dateStr}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Monday to Friday. Public holidays (Tết, 30/4, 2/9…) are not known to the simulator. */
export function isTradingDay(dateStr: string): boolean {
  return weekdayOf(dateStr) <= 5;
}

export function nextTradingDate(dateStr: string): string {
  let d = addDays(dateStr, 1);
  while (!isTradingDay(d)) d = addDays(d, 1);
  return d;
}

export function addTradingDays(dateStr: string, n: number): string {
  let d = dateStr;
  for (let i = 0; i < n; i++) d = nextTradingDate(d);
  return d;
}

/** Session an order placed now belongs to: today until the ATC closes at 14:45, otherwise the next trading day. */
export function orderTradeDate(now: VnParts): string {
  if (isTradingDay(now.date) && now.hm < 1445) return now.date;
  return nextTradingDate(now.date);
}

/** Shares bought on trade date T arrive in the account on T+2 and can be sold from 13:00 that day. */
export function settleDateFor(tradeDate: string): string {
  return addTradingDays(tradeDate, 2);
}

export function isSettled(settleDate: string | undefined, now: VnParts): boolean {
  if (!settleDate) return true;
  return now.date > settleDate || (now.date === settleDate && now.hm >= 1300);
}

/** "18/12" from "2026-12-18". */
export function shortDate(dateStr: string): string {
  const [, m, d] = dateStr.split('-');
  return d && m ? `${d}/${m}` : dateStr;
}

// ---------------------------------------------------------------- sessions

/** Trading phase of an exchange. HNX and UPCoM have no opening auction: continuous trading starts at 9:00. */
export function exchangePhase(ex: Exchange, date: Date = new Date()): SessionPhase {
  const phase = sessionPhase(date);
  if (ex !== 'HOSE' && phase === 'ato') return 'continuous';
  if (ex === 'UPCOM' && phase === 'atc') return 'continuous';
  return phase;
}

export interface SessionSlot {
  from: number;
  to: number;
  phase: SessionPhase;
  label: Msg;
}

/** HOSE timetable, for the timeline in the learning section. */
export const HOSE_TIMETABLE: SessionSlot[] = [
  { from: 900, to: 915, phase: 'ato', label: { vi: 'ATO mở cửa', en: 'Opening auction', zh: '开盘集合竞价' } },
  { from: 915, to: 1130, phase: 'continuous', label: { vi: 'Khớp liên tục sáng', en: 'Morning continuous', zh: '上午连续竞价' } },
  { from: 1130, to: 1300, phase: 'lunch', label: { vi: 'Nghỉ trưa', en: 'Lunch break', zh: '午休' } },
  { from: 1300, to: 1430, phase: 'continuous', label: { vi: 'Khớp liên tục chiều', en: 'Afternoon continuous', zh: '下午连续竞价' } },
  { from: 1430, to: 1445, phase: 'atc', label: { vi: 'ATC đóng cửa', en: 'Closing auction', zh: '收盘集合竞价' } },
  { from: 1445, to: 1500, phase: 'putthrough', label: { vi: 'Thỏa thuận', en: 'Put-through', zh: '协议交易' } },
];

/** Position of a time on the 9:00–15:00 timeline, 0 to 1 (null outside it). */
export function timelinePos(hm: number): number | null {
  if (hm < 900 || hm > 1500) return null;
  const mins = (h: number) => Math.floor(h / 100) * 60 + (h % 100);
  return (mins(hm) - mins(900)) / (mins(1500) - mins(900));
}

export function orderTypesFor(ex: Exchange): StockOrderType[] {
  if (ex === 'HOSE') return ['LO', 'MP', 'ATO', 'ATC'];
  if (ex === 'HNX') return ['LO', 'MP', 'ATC'];
  return ['LO'];
}

/** Whether an order type can be entered in the current phase. */
export function typeAllowed(type: StockOrderType, ex: Exchange, phase: SessionPhase): boolean {
  if (!orderTypesFor(ex).includes(type)) return false;
  if (type === 'MP') return phase === 'continuous';
  if (type === 'ATO') return phase === 'pre' || phase === 'ato' || phase === 'putthrough' || phase === 'closed' || phase === 'weekend';
  return true;
}

// ---------------------------------------------------------------- prices, ticks and bands

/** Tick size in VNE: HOSE 10 đ under 10,000 đ, 50 đ under 50,000 đ, 100 đ above; HNX and UPCoM 100 đ. */
export function tickSize(price: number, ex: Exchange): number {
  if (ex !== 'HOSE') return 0.1;
  if (price < 10) return 0.01;
  if (price < 50) return 0.05;
  return 0.1;
}

function snap(v: number): number {
  return Math.round(v * 100) / 100;
}

export function roundToTick(price: number, ex: Exchange, mode: 'nearest' | 'down' | 'up' = 'nearest'): number {
  if (!(price > 0)) return 0;
  const tick = tickSize(price, ex);
  const n = price / tick;
  const k = mode === 'down' ? Math.floor(n + 1e-9) : mode === 'up' ? Math.ceil(n - 1e-9) : Math.round(n);
  return snap(k * tick);
}

export function isOnTick(price: number, ex: Exchange): boolean {
  if (!(price > 0)) return false;
  const tick = tickSize(price, ex);
  const n = price / tick;
  return Math.abs(n - Math.round(n)) < 1e-6;
}

/** Move a price by whole ticks (the tick size can change as the price crosses 10 or 50). */
export function stepTick(price: number, ex: Exchange, dir: 1 | -1): number {
  const base = roundToTick(price, ex);
  if (dir > 0) return snap(base + tickSize(base, ex));
  const down = snap(base - tickSize(base - 1e-9, ex));
  return down > 0 ? roundToTick(down, ex) : base;
}

export interface Band {
  ref: number;
  ceil: number;
  floor: number;
}

/** Ceiling and floor for a reference price: ceiling rounded down, floor rounded up to the tick. */
export function bandFor(ref: number, ex: Exchange): Band {
  const pct = PRICE_BAND[ex];
  return { ref, ceil: roundToTick(ref * (1 + pct), ex, 'down'), floor: roundToTick(ref * (1 - pct), ex, 'up') };
}

/**
 * Band that applies to an order's session. Same session as the board → the board's own ceiling/floor.
 * Next session → today's close becomes the new reference.
 */
export function bandForTradeDate(q: Pick<StockQuote, 'r' | 'c' | 'f' | 'p' | 'ex'>, boardDate: string | null, tradeDate: string): Band {
  if (!boardDate || boardDate === tradeDate) {
    if (q.c > 0 && q.f > 0) return { ref: q.r, ceil: q.c, floor: q.f };
    return bandFor(q.r, q.ex);
  }
  return bandFor(q.p > 0 ? q.p : q.r, q.ex);
}

// ---------------------------------------------------------------- costs

export interface OrderPreview {
  gross: number;
  fee: number;
  tax: number;
  /** buy: gross + fee; sell: gross − fee − tax */
  net: number;
  /** price per share at which a buy breaks even after both fees and the sell tax */
  breakEven: number;
}

export function previewOrder(side: StockSide, qty: number, price: number): OrderPreview {
  const q = Math.max(0, Math.floor(qty));
  const gross = q * Math.max(0, price);
  if (side === 'buy') {
    const fee = gross * BUY_FEE_RATE;
    const breakEven = price > 0 ? (price * (1 + BUY_FEE_RATE)) / (1 - SELL_FEE_RATE - SELL_TAX_RATE) : 0;
    return { gross, fee, tax: 0, net: gross + fee, breakEven };
  }
  const fee = gross * SELL_FEE_RATE;
  const tax = gross * SELL_TAX_RATE;
  return { gross, fee, tax, net: gross - fee - tax, breakEven: 0 };
}

/** VNE blocked for a buy: LO at its limit price, MP/ATO/ATC at the ceiling (as brokers do). Whole VNE, rounded up. */
export function buyLockVne(qty: number, lockPrice: number): number {
  return Math.ceil(Math.max(0, Math.floor(qty)) * Math.max(0, lockPrice) * (1 + BUY_FEE_RATE) - 1e-9);
}

/** Largest buy quantity for the cash: odd lot (1–99) below one round lot, otherwise whole round lots. */
export function maxBuyQty(cash: number, price: number): number {
  if (!(price > 0) || !(cash > 0)) return 0;
  const raw = Math.floor(cash / (price * (1 + BUY_FEE_RATE)) + 1e-9);
  let q = raw >= ROUND_LOT ? Math.floor(raw / ROUND_LOT) * ROUND_LOT : raw;
  q = Math.min(q, MAX_ORDER_QTY);
  while (q > 0 && buyLockVne(q, price) > cash) q = q >= ROUND_LOT ? q - ROUND_LOT : q - 1;
  return q;
}

export function isOddLot(qty: number): boolean {
  return qty > 0 && qty < ROUND_LOT;
}

// ---------------------------------------------------------------- validation

export interface OrderDraft {
  side: StockSide;
  type: StockOrderType;
  qty: number;
  /** LO price */
  price?: number;
  ex: Exchange;
  phase: SessionPhase;
  band: Band;
  cash: number;
  /** settled shares not already committed to a pending sell */
  sellable: number;
}

export function validateOrder(d: OrderDraft): Msg[] {
  const errs: Msg[] = [];
  const qty = d.qty;
  if (!Number.isInteger(qty) || qty < 1) {
    errs.push({ vi: 'Khối lượng phải là số nguyên từ 1 cổ phiếu.', en: 'Quantity must be a whole number of at least 1 share.', zh: '数量必须为至少 1 股的整数。' });
  } else {
    if (qty > MAX_ORDER_QTY) {
      errs.push({ vi: 'Tối đa 500.000 cổ phiếu mỗi lệnh.', en: 'At most 500,000 shares per order.', zh: '每笔订单最多 500,000 股。' });
    }
    if (qty > ROUND_LOT && qty % ROUND_LOT !== 0) {
      errs.push({
        vi: `Lô chẵn phải là bội số của 100 (ví dụ ${Math.floor(qty / 100) * 100} hoặc ${Math.ceil(qty / 100) * 100}). Lô lẻ chỉ từ 1 đến 99 cổ phiếu.`,
        en: `Round lots must be multiples of 100 (e.g. ${Math.floor(qty / 100) * 100} or ${Math.ceil(qty / 100) * 100}). Odd lots are 1 to 99 shares.`,
        zh: `整手须为 100 的倍数（如 ${Math.floor(qty / 100) * 100} 或 ${Math.ceil(qty / 100) * 100}）。零股为 1 至 99 股。`,
      });
    }
    if (isOddLot(qty) && d.type !== 'LO') {
      errs.push({ vi: 'Lô lẻ (dưới 100 cổ phiếu) chỉ được đặt lệnh LO.', en: 'Odd lots (under 100 shares) accept LO orders only.', zh: '零股（少于 100 股）只能下 LO 限价单。' });
    }
    if (isOddLot(qty) && d.type === 'LO' && d.phase !== 'continuous' && d.phase !== 'pre' && d.phase !== 'closed' && d.phase !== 'weekend' && d.phase !== 'lunch') {
      errs.push({ vi: 'Lô lẻ chỉ khớp trong phiên liên tục, không tham gia ATO/ATC.', en: 'Odd lots only trade in continuous sessions, not in ATO/ATC.', zh: '零股只在连续竞价时段成交，不参加 ATO/ATC。' });
    }
  }
  if (!typeAllowed(d.type, d.ex, d.phase)) {
    if (!orderTypesFor(d.ex).includes(d.type)) {
      errs.push({ vi: `Sàn ${d.ex} không có lệnh ${d.type}.`, en: `${d.ex} has no ${d.type} order.`, zh: `${d.ex} 没有 ${d.type} 订单。` });
    } else if (d.type === 'MP') {
      errs.push({ vi: 'Lệnh MP chỉ đặt được trong phiên khớp lệnh liên tục (9:15–11:30, 13:00–14:30).', en: 'MP orders only work in continuous trading (9:15–11:30, 13:00–14:30).', zh: 'MP 市价单仅在连续竞价时段可用（9:15–11:30，13:00–14:30）。' });
    } else if (d.type === 'ATO') {
      errs.push({ vi: 'Lệnh ATO chỉ đặt trước 9:15 cho phiên mở cửa.', en: 'ATO orders must be entered before 9:15 for the opening auction.', zh: 'ATO 订单须在 9:15 前为开盘竞价提交。' });
    }
  }
  if (d.type === 'LO') {
    const p = d.price ?? 0;
    if (!(p > 0)) {
      errs.push({ vi: 'Nhập giá đặt cho lệnh LO.', en: 'Enter a price for the LO order.', zh: '请输入 LO 订单价格。' });
    } else {
      if (!isOnTick(p, d.ex)) {
        const t = tickSize(p, d.ex);
        errs.push({
          vi: `Giá phải theo bước giá ${Math.round(t * 1000)} đ (ví dụ ${roundToTick(p, d.ex, 'down')} hoặc ${roundToTick(p, d.ex, 'up')}).`,
          en: `Price must follow the ${Math.round(t * 1000)} VND tick (e.g. ${roundToTick(p, d.ex, 'down')} or ${roundToTick(p, d.ex, 'up')}).`,
          zh: `价格须符合 ${Math.round(t * 1000)} 越南盾的最小变动单位（如 ${roundToTick(p, d.ex, 'down')} 或 ${roundToTick(p, d.ex, 'up')}）。`,
        });
      }
      if (p > d.band.ceil + 1e-9 || p < d.band.floor - 1e-9) {
        errs.push({
          vi: `Giá phải nằm trong biên độ từ giá sàn ${d.band.floor} đến giá trần ${d.band.ceil}.`,
          en: `Price must be within the band: floor ${d.band.floor} to ceiling ${d.band.ceil}.`,
          zh: `价格须在跌停价 ${d.band.floor} 与涨停价 ${d.band.ceil} 之间。`,
        });
      }
    }
  }
  if (Number.isInteger(qty) && qty >= 1) {
    if (d.side === 'buy') {
      const lockPrice = d.type === 'LO' ? d.price ?? 0 : d.band.ceil;
      const need = buyLockVne(qty, lockPrice);
      if (lockPrice > 0 && need > d.cash) {
        errs.push({
          vi: `Không đủ VNE: cần ${need} VNE (đã gồm phí 0,15%${d.type !== 'LO' ? ', tạm khóa theo giá trần' : ''}), đang có ${Math.floor(d.cash)} VNE.`,
          en: `Not enough VNE: need ${need} VNE (incl. 0.15% fee${d.type !== 'LO' ? ', blocked at the ceiling price' : ''}), you have ${Math.floor(d.cash)} VNE.`,
          zh: `VNE 不足：需要 ${need} VNE（含 0.15% 手续费${d.type !== 'LO' ? '，按涨停价冻结' : ''}），当前 ${Math.floor(d.cash)} VNE。`,
        });
      }
    } else if (qty > d.sellable) {
      errs.push({
        vi: `Chỉ có ${d.sellable} cổ phiếu khả dụng để bán (cổ phiếu mua chưa đủ T+2 hoặc đang nằm trong lệnh bán chờ không bán được).`,
        en: `Only ${d.sellable} shares are available to sell (shares not yet settled T+2 or already in a pending sell cannot be sold).`,
        zh: `可卖股票仅 ${d.sellable} 股（未满 T+2 到账或已挂卖单的股票不能卖出）。`,
      });
    }
  }
  return errs;
}

// ---------------------------------------------------------------- matching

export interface BookFill {
  avgPrice: number;
  /** shares matched against the visible book */
  fromBook: number;
  /** price levels touched */
  levels: number;
}

/**
 * Walk the visible book for a marketable order. Shares beyond the three visible levels fill at the
 * last touched level (or `fallback`). With a limit, only levels at or better than it are used.
 */
export function fillFromBook(side: StockSide, qty: number, quote: Pick<DepthQuote, 'bids' | 'asks'> | null, fallback: number, limit?: number): BookFill {
  const levels = (side === 'buy' ? quote?.asks : quote?.bids) || [];
  let left = qty;
  let cost = 0;
  let used = 0;
  let lastPrice = fallback;
  for (const [price, vol] of levels) {
    if (left <= 0) break;
    if (limit !== undefined && (side === 'buy' ? price > limit + 1e-9 : price < limit - 1e-9)) break;
    const take = Math.min(left, vol);
    cost += take * price;
    left -= take;
    used++;
    lastPrice = price;
  }
  const fromBook = qty - left;
  if (left > 0) {
    const restPrice = limit !== undefined ? limit : lastPrice;
    cost += left * restPrice;
  }
  return { avgPrice: qty > 0 ? snap4(cost / qty) : fallback, fromBook, levels: used };
}

function snap4(v: number): number {
  return Math.round(v * 10000) / 10000;
}

/** A limit order crosses the book right now (buy at or above best ask, sell at or below best bid). */
export function isMarketable(side: StockSide, price: number, quote: Pick<DepthQuote, 'bids' | 'asks' | 'p'> | null): boolean {
  if (!quote) return false;
  if (side === 'buy') {
    const ask = quote.asks?.[0]?.[0];
    return ask !== undefined ? price >= ask - 1e-9 : quote.p > 0 && price >= quote.p - 1e-9;
  }
  const bid = quote.bids?.[0]?.[0];
  return bid !== undefined ? price <= bid + 1e-9 : quote.p > 0 && price <= quote.p + 1e-9;
}

export interface EvalContext {
  now: VnParts;
  quote?: Pick<StockQuote, 'p' | 'r' | 'o' | 'h' | 'l'>;
  /** Vietnam time of the data the quote came from */
  quoteAt: VnParts | null;
  /** data loaded during this page visit and less than a few minutes old */
  live: boolean;
  phase: SessionPhase;
}

export type EvalResult = { kind: 'fill'; price: number; via: 'ato' | 'continuous' | 'atc' | 'day' } | { kind: 'expire' } | null;

function crosses(side: StockSide, limit: number, price: number): boolean {
  if (!(price > 0)) return false;
  return side === 'buy' ? price <= limit + 1e-9 : price >= limit - 1e-9;
}

function tradesThrough(side: StockSide, limit: number, price: number): boolean {
  if (!(price > 0)) return false;
  return side === 'buy' ? price < limit - 1e-9 : price > limit + 1e-9;
}

/**
 * What happens to a pending day order given the latest data:
 * - ATO (and LO placed before the open) match at the opening price once it exists.
 * - LO matches at its own price once trades print through it during continuous trading.
 * - ATC (and LO still waiting) match at the closing price after 14:45.
 * - Anything not matched by the end of its session expires (VNE released).
 * Fills need data from the order's own session, so a stale board can never fill an order.
 */
export function evaluatePendingOrder(order: StockSimOrder, ctx: EvalContext): EvalResult {
  const { now, quote, quoteAt } = ctx;
  if (now.date < order.tradeDate) return null;
  const sameDay = Boolean(quote && quoteAt && quoteAt.date === order.tradeDate);
  const after = (hm: number) => sameDay && (quoteAt as VnParts).hm >= hm;
  const ended = now.date > order.tradeDate || now.hm >= 1445;
  const created = vnPartsOfIso(order.createdAt);
  const openAt = order.ex === 'HOSE' ? 915 : 900;
  const placedBeforeOpen = !created || created.date < order.tradeDate || created.hm < openAt;
  const q = quote;

  if (order.type === 'ATO') {
    if (q && after(915) && q.o > 0) return { kind: 'fill', price: q.o, via: 'ato' };
    return ended ? { kind: 'expire' } : null;
  }
  if (order.type === 'ATC') {
    if (q && after(1445)) {
      const close = q.p > 0 ? q.p : q.r;
      return { kind: 'fill', price: close, via: 'atc' };
    }
    return now.date > order.tradeDate ? { kind: 'expire' } : null;
  }
  if (order.type === 'LO' && order.priceVne) {
    const limit = order.priceVne;
    const odd = isOddLot(order.qty);
    if (q && !odd && placedBeforeOpen && order.ex === 'HOSE' && after(915) && q.o > 0 && crosses(order.side, limit, q.o)) {
      // Joined the opening auction
      return { kind: 'fill', price: q.o, via: 'ato' };
    }
    // A resting order waits in the queue: it counts as filled once trades print through its price
    if (q && sameDay && ctx.live && ctx.phase === 'continuous' && tradesThrough(order.side, limit, q.p)) {
      return { kind: 'fill', price: limit, via: 'continuous' };
    }
    if (q && after(1445)) {
      // End of session: the day's range tells whether the price was reached while the tab was closed
      if (placedBeforeOpen) {
        const touched = order.side === 'buy' ? tradesThrough('buy', limit, q.l) : tradesThrough('sell', limit, q.h);
        if (touched) return { kind: 'fill', price: limit, via: 'day' };
      }
      if (!odd && crosses(order.side, limit, q.p)) return { kind: 'fill', price: q.p, via: 'atc' };
      return { kind: 'expire' };
    }
    // Past the session with no closing data for it (tab closed, feed down): the day order lapses
    return now.date > order.tradeDate || now.hm >= 1530 ? { kind: 'expire' } : null;
  }
  return ended ? { kind: 'expire' } : null;
}

/** Conditional take-profit / stop-loss on a lot: only on live continuous trading and once the shares have settled. */
export function conditionalTrigger(
  pos: Pick<SimExchangePosition, 'takeProfitVne' | 'stopLossVne' | 'settleDate'>,
  last: number,
  ctx: Pick<EvalContext, 'now' | 'live' | 'phase'>,
): 'take_profit' | 'stop_loss' | null {
  if (!ctx.live || ctx.phase !== 'continuous' || !(last > 0)) return null;
  if (!isSettled(pos.settleDate, ctx.now)) return null;
  if (pos.takeProfitVne && last >= pos.takeProfitVne - 1e-9) return 'take_profit';
  if (pos.stopLossVne && last <= pos.stopLossVne + 1e-9) return 'stop_loss';
  return null;
}

// ---------------------------------------------------------------- portfolio

export interface LotView {
  qty: number;
  avgPrice: number;
  /** cost incl. buy fee */
  cost: number;
  marketValue: number;
  /** after buy fee and the estimated sell fee + tax at the mark */
  pnl: number;
  pnlPct: number;
  settled: boolean;
}

export function lotView(pos: SimExchangePosition, mark: number, now: VnParts): LotView {
  const qty = pos.units;
  const avgPrice = pos.entryPriceVne;
  const cost = pos.marginVne + (pos.buyFeeVne ?? 0);
  const marketValue = qty * mark;
  const sellCosts = marketValue * (SELL_FEE_RATE + SELL_TAX_RATE);
  const pnl = marketValue - sellCosts - cost;
  return { qty, avgPrice, cost, marketValue, pnl, pnlPct: cost > 0 ? (pnl / cost) * 100 : 0, settled: isSettled(pos.settleDate, now) };
}

export interface AccountSummary {
  cash: number;
  stockValue: number;
  cost: number;
  pnl: number;
  pnlPct: number;
  lockedBuy: number;
  equity: number;
}

export function accountSummary(cash: number, positions: SimExchangePosition[], marks: Record<string, number>, orders: StockSimOrder[], now: VnParts): AccountSummary {
  let stockValue = 0;
  let cost = 0;
  let pnl = 0;
  for (const p of positions) {
    const v = lotView(p, marks[p.symbol] || p.entryPriceVne, now);
    stockValue += v.marketValue;
    cost += v.cost;
    pnl += v.pnl;
  }
  const lockedBuy = orders.filter((o) => o.side === 'buy').reduce((s, o) => s + o.lockedVne, 0);
  return { cash, stockValue, cost, pnl, pnlPct: cost > 0 ? (pnl / cost) * 100 : 0, lockedBuy, equity: cash + stockValue + lockedBuy };
}

/** Shares of a lot still free to sell: settled and not already in a pending sell order. */
export function sellableQty(pos: SimExchangePosition, orders: StockSimOrder[], now: VnParts): number {
  if (!isSettled(pos.settleDate, now)) return 0;
  const committed = orders.filter((o) => o.side === 'sell' && o.positionId === pos.id).reduce((s, o) => s + o.qty, 0);
  return Math.max(0, Math.floor(pos.units + 1e-9) - committed);
}

export interface Performance {
  trades: number;
  wins: number;
  winRate: number;
  totalPnl: number;
  costs: number;
  best: number;
  worst: number;
}

export function performance(history: SimTradeSettlement[]): Performance {
  const trades = history.length;
  let wins = 0;
  let total = 0;
  let costs = 0;
  let best = 0;
  let worst = 0;
  for (const h of history) {
    if (h.pnlVne > 0) wins++;
    total += h.pnlVne;
    costs += (h.feeVne || 0) + (h.taxVne || 0);
    best = Math.max(best, h.pnlVne);
    worst = Math.min(worst, h.pnlVne);
  }
  return { trades, wins, winRate: trades ? (wins / trades) * 100 : 0, totalPnl: total, costs, best, worst };
}

const REASONS: Record<SimTradeSettlement['reason'], Msg> = {
  manual: { vi: 'Bán', en: 'Sell', zh: '卖出' },
  take_profit: { vi: 'Chốt lời tự động', en: 'Take profit', zh: '自动止盈' },
  stop_loss: { vi: 'Cắt lỗ tự động', en: 'Stop loss', zh: '自动止损' },
  liquidated: { vi: 'Thanh lý', en: 'Liquidated', zh: '强平' },
};

export function reasonLabel(r: SimTradeSettlement['reason'], lang: SimLang): string {
  return pick(REASONS[r] || REASONS.manual, lang);
}

function csvCell(v: string | number): string {
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function historyToCsv(history: SimTradeSettlement[], lang: SimLang): string {
  const head =
    lang === 'vi'
      ? ['Thời gian', 'Mã', 'Khối lượng', 'Giá mua (VNE)', 'Giá bán (VNE)', 'Phí (VNE)', 'Thuế (VNE)', 'Lãi/lỗ (VNE)', 'Lý do']
      : lang === 'zh'
        ? ['时间', '代码', '数量', '买入价 (VNE)', '卖出价 (VNE)', '手续费 (VNE)', '税 (VNE)', '盈亏 (VNE)', '原因']
        : ['Time', 'Ticker', 'Shares', 'Buy price (VNE)', 'Sell price (VNE)', 'Fee (VNE)', 'Tax (VNE)', 'P/L (VNE)', 'Reason'];
  const rows = history.map((h) => [
    h.settledAt,
    h.symbol,
    h.qty ?? '',
    h.entryPriceVne,
    h.exitPriceVne,
    h.feeVne,
    h.taxVne ?? 0,
    h.pnlVne,
    reasonLabel(h.reason, lang),
  ]);
  return [head, ...rows].map((r) => r.map(csvCell).join(',')).join('\n');
}

// ---------------------------------------------------------------- formatting

export function fmtNum(v: number, lang: SimLang, min = 0, max = 2): string {
  if (!Number.isFinite(v)) return '—';
  return v.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US', { minimumFractionDigits: min, maximumFractionDigits: max });
}

/** Board price: 47,05 (vi) / 47.05 (en). */
export function fmtPrice(v: number, lang: SimLang): string {
  return v > 0 ? fmtNum(v, lang, 2, 2) : '—';
}

export function fmtVne(v: number, lang: SimLang, decimals = 0): string {
  return fmtNum(v, lang, decimals, decimals);
}

export function fmtQty(v: number, lang: SimLang): string {
  return fmtNum(v, lang, 0, Math.floor(v) === v ? 0 : 4);
}

export function signed(v: number, lang: SimLang, decimals = 0): string {
  if (!Number.isFinite(v)) return '—';
  const s = fmtNum(Math.abs(v), lang, decimals, decimals);
  if (Math.abs(v) < 0.5 * 10 ** -decimals) return fmtNum(0, lang, decimals, decimals);
  return `${v > 0 ? '+' : '−'}${s}`;
}
