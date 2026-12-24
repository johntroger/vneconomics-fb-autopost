/**
 * Storage side of the stock exchange simulator: pending day orders, fills into T+2 lots, partial
 * sales with fee + tax, conditional take-profit/stop-loss. Lots and sales share the storage of the
 * other simulated exchanges (simExchangeService.ts) so the daily profit cap and server sync apply.
 */
import { tx } from '../../../core/i18n/i18nService.ts';
import { claimPracticePoints, getPointsState, hasRegisteredAccount, spendVnePoints } from '../../game/vneGameService.ts';
import type { Exchange, SessionPhase } from '../../market/stock/stockModel.ts';
import {
  DAILY_EXCHANGE_PROFIT_CAP_VNE,
  KEY_OPEN_POS,
  KEY_TRADE_HISTORY,
  getExchangePositions,
  getTodayExchangeProfitVne,
  readJson,
  syncSettlementToServer,
  writeJson,
  type SimExchangePosition,
  type SimTradeSettlement,
} from '../simExchangeService.ts';
import {
  BUY_FEE_RATE,
  SELL_FEE_RATE,
  SELL_TAX_RATE,
  bandForTradeDate,
  buyLockVne,
  conditionalTrigger,
  evaluatePendingOrder,
  fillFromBook,
  isMarketable,
  orderTradeDate,
  sellableQty,
  settleDateFor,
  shortDate,
  validateOrder,
  type DepthQuote,
  type EvalContext,
  type Msg,
  type StockOrderType,
  type StockSide,
  type StockSimOrder,
  type VnParts,
} from './stockSimModel.ts';

const KEY_STOCK_ORDERS = 'vne_sim_stock_orders_v2';

export interface Result {
  ok: boolean;
  message: string;
}

function m(msg: Msg): string {
  return tx(msg);
}

function newId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export function getStockOrders(): StockSimOrder[] {
  const list = readJson<StockSimOrder[]>(KEY_STOCK_ORDERS, []);
  return Array.isArray(list) ? list : [];
}

function saveStockOrders(list: StockSimOrder[]): void {
  writeJson(KEY_STOCK_ORDERS, list);
}

function allPositions(): SimExchangePosition[] {
  return readJson<SimExchangePosition[]>(KEY_OPEN_POS, []);
}

function pairLabel(symbol: string): string {
  return `${symbol}/VNE`;
}

function refund(vne: number, reason: string): void {
  const v = Math.floor(vne + 1e-9);
  if (v > 0) claimPracticePoints(v, reason);
}

/** Create a T+2 lot from a buy fill and give back what was blocked above the real cost. */
function openLot(symbol: string, qty: number, price: number, tradeDate: string, lockedVne: number): SimExchangePosition {
  const gross = qty * price;
  const fee = Number((gross * BUY_FEE_RATE).toFixed(4));
  const pos: SimExchangePosition = {
    id: newId('pos'),
    marketKind: 'stock',
    symbol,
    pairLabel: pairLabel(symbol),
    side: 'long',
    leverage: 1,
    marginVne: Number(gross.toFixed(4)),
    units: qty,
    entryPriceVne: price,
    buyFeeVne: fee,
    settleDate: settleDateFor(tradeDate),
    openedAt: new Date().toISOString(),
  };
  const list = allPositions();
  // Same ticker bought for the same session settles on the same day: keep one lot at the average price
  const same = list.findIndex((p) => p.marketKind === 'stock' && p.symbol === symbol && p.settleDate === pos.settleDate);
  if (same >= 0) {
    const cur = list[same];
    const units = cur.units + qty;
    const margin = cur.marginVne + pos.marginVne;
    list[same] = {
      ...cur,
      units,
      marginVne: Number(margin.toFixed(4)),
      entryPriceVne: Number((margin / units).toFixed(4)),
      buyFeeVne: Number(((cur.buyFeeVne ?? 0) + fee).toFixed(4)),
    };
    writeJson(KEY_OPEN_POS, list);
  } else {
    writeJson(KEY_OPEN_POS, [pos, ...list]);
  }
  const actual = Math.ceil(gross + fee - 1e-9);
  if (lockedVne > actual) {
    refund(lockedVne - actual, tx({ vi: `Hoàn phần VNE tạm khóa thừa ${symbol}`, en: `Release unused blocked VNE ${symbol}`, zh: `退还多冻结的 VNE ${symbol}` }));
  }
  return pos;
}

/**
 * Sell shares from one lot at a price. Fee 0.15% and tax 0.1% of the sale value; profit counts
 * towards the daily cap shared by all simulated exchanges.
 */
export function sellFromLot(positionId: string, qty: number, price: number, reason: SimTradeSettlement['reason'] = 'manual'): Result {
  const list = allPositions();
  const idx = list.findIndex((p) => p.id === positionId && p.marketKind === 'stock');
  if (idx < 0) return { ok: false, message: m({ vi: 'Không tìm thấy cổ phiếu trong danh mục.', en: 'Holding not found.', zh: '未找到持仓。' }) };
  const pos = list[idx];
  const whole = Math.abs(qty - pos.units) < 1e-9 || qty >= pos.units;
  const sellQty = whole ? pos.units : qty;
  const share = pos.units > 0 ? sellQty / pos.units : 1;
  const costPart = (pos.marginVne + (pos.buyFeeVne ?? 0)) * share;
  const gross = sellQty * price;
  const fee = gross * SELL_FEE_RATE;
  const tax = gross * SELL_TAX_RATE;
  const pnl = gross - fee - tax - costPart;

  const today = getTodayExchangeProfitVne();
  let capped = pnl;
  if (pnl > 0 && today + pnl > DAILY_EXCHANGE_PROFIT_CAP_VNE) capped = Math.max(0, DAILY_EXCHANGE_PROFIT_CAP_VNE - today);
  const returnVne = Math.max(0, Math.round(costPart + capped));

  if (whole) list.splice(idx, 1);
  else {
    list[idx] = {
      ...pos,
      units: Number((pos.units - sellQty).toFixed(6)),
      marginVne: Number((pos.marginVne * (1 - share)).toFixed(4)),
      buyFeeVne: pos.buyFeeVne !== undefined ? Number((pos.buyFeeVne * (1 - share)).toFixed(4)) : undefined,
    };
  }
  writeJson(KEY_OPEN_POS, list);
  // Drop pending sells that no longer fit the lot
  if (whole) saveStockOrders(getStockOrders().filter((o) => o.positionId !== positionId));

  if (returnVne > 0 && hasRegisteredAccount()) {
    claimPracticePoints(
      returnVne,
      tx({
        vi: `Bán ${pos.symbol} (${capped >= 0 ? '+' : ''}${Math.round(capped)} VNE)`,
        en: `Sell ${pos.symbol} (${capped >= 0 ? '+' : ''}${Math.round(capped)} VNE)`,
        zh: `卖出 ${pos.symbol}（${capped >= 0 ? '+' : ''}${Math.round(capped)} VNE）`,
      }),
    );
  }
  const st: SimTradeSettlement = {
    id: newId('settle'),
    marketKind: 'stock',
    symbol: pos.symbol,
    pairLabel: pos.pairLabel,
    side: 'long',
    leverage: 1,
    marginVne: Number((pos.marginVne * share).toFixed(2)),
    entryPriceVne: pos.entryPriceVne,
    exitPriceVne: price,
    pnlVne: Math.round(capped),
    feeVne: Number(fee.toFixed(2)),
    taxVne: Number(tax.toFixed(2)),
    qty: sellQty,
    reason,
    settledAt: new Date().toISOString(),
    openedAt: pos.openedAt,
  };
  const hist = readJson<SimTradeSettlement[]>(KEY_TRADE_HISTORY, []);
  writeJson(KEY_TRADE_HISTORY, [st, ...hist].slice(0, 120));
  syncSettlementToServer(st);

  const capNote = capped < pnl - 0.5
    ? tx({ vi: ' (đã chạm trần lãi trong ngày)', en: ' (daily profit cap reached)', zh: '（已达每日盈利上限）' })
    : '';
  return {
    ok: true,
    message: tx({
      vi: `Đã bán ${sellQty} ${pos.symbol} giá ${price} • nhận ${returnVne} VNE sau phí và thuế, lãi/lỗ ${capped >= 0 ? '+' : ''}${Math.round(capped)} VNE${capNote}.`,
      en: `Sold ${sellQty} ${pos.symbol} at ${price} • received ${returnVne} VNE after fee and tax, P/L ${capped >= 0 ? '+' : ''}${Math.round(capped)} VNE${capNote}.`,
      zh: `已卖出 ${sellQty} 股 ${pos.symbol}，价格 ${price} • 扣除手续费和税后收到 ${returnVne} VNE，盈亏 ${capped >= 0 ? '+' : ''}${Math.round(capped)} VNE${capNote}。`,
    }),
  };
}

export interface PlaceInput {
  symbol: string;
  ex: Exchange;
  side: StockSide;
  type: StockOrderType;
  qty: number;
  price?: number;
  /** freshest quote with the visible book */
  quote: DepthQuote;
  /** Vietnam date of the quote's data */
  boardDate: string | null;
  phase: SessionPhase;
  /** data fresh enough to match against */
  live: boolean;
  /** lot to sell from */
  positionId?: string;
  now: VnParts;
}

export function placeStockOrder(i: PlaceInput): Result {
  if (!hasRegisteredAccount()) {
    return { ok: false, message: m({ vi: 'Hãy đăng nhập hoặc đăng ký miễn phí để giao dịch bằng VNE Points.', en: 'Sign in or register for free to trade with VNE Points.', zh: '请登录或免费注册以使用 VNE 积分交易。' }) };
  }
  const tradeDate = orderTradeDate(i.now);
  const band = bandForTradeDate(i.quote, i.boardDate, tradeDate);
  const orders = getStockOrders();
  const pos = i.positionId ? allPositions().find((p) => p.id === i.positionId) : undefined;
  if (i.side === 'sell' && !pos) {
    return { ok: false, message: m({ vi: 'Chọn lô cổ phiếu muốn bán trong danh mục.', en: 'Choose the holding to sell.', zh: '请选择要卖出的持仓。' }) };
  }
  const cash = getPointsState().totalPoints;
  const errs = validateOrder({
    side: i.side,
    type: i.type,
    qty: i.qty,
    price: i.price,
    ex: i.ex,
    phase: i.phase,
    band,
    cash,
    sellable: pos ? sellableQty(pos, orders, i.now) : 0,
  });
  if (errs.length) return { ok: false, message: m(errs[0]) };

  const sameSession = tradeDate === i.now.date && i.boardDate === i.now.date;
  const canMatchNow = i.live && i.phase === 'continuous' && sameSession;
  const immediate = canMatchNow && (i.type === 'MP' || (i.type === 'LO' && isMarketable(i.side, i.price ?? 0, i.quote)));
  const last = i.quote.p > 0 ? i.quote.p : i.quote.r;

  if (i.side === 'buy') {
    if (immediate) {
      const limit = i.type === 'LO' ? i.price : band.ceil;
      const fill = fillFromBook('buy', i.qty, i.quote, last, limit);
      const lock = buyLockVne(i.qty, limit ?? fill.avgPrice);
      const spend = spendVnePoints(lock, tx({ vi: `Mua ${i.qty} ${i.symbol}`, en: `Buy ${i.qty} ${i.symbol}`, zh: `买入 ${i.qty} 股 ${i.symbol}` }));
      if (!spend.ok) return { ok: false, message: spend.message };
      const price = Number(fill.avgPrice.toFixed(4));
      const lot = openLot(i.symbol, i.qty, price, tradeDate, lock);
      return {
        ok: true,
        message: tx({
          vi: `Khớp mua ${i.qty} ${i.symbol} giá ${price} (${fill.levels || 1} bước giá). Cổ phiếu về tài khoản ngày ${shortDate(lot.settleDate as string)} (T+2).`,
          en: `Bought ${i.qty} ${i.symbol} at ${price} (${fill.levels || 1} price level${fill.levels > 1 ? 's' : ''}). Shares arrive on ${lot.settleDate} (T+2).`,
          zh: `已买入 ${i.qty} 股 ${i.symbol}，成交价 ${price}（${fill.levels || 1} 档）。股票将于 ${lot.settleDate}（T+2）到账。`,
        }),
      };
    }
    const lockPrice = i.type === 'LO' ? (i.price as number) : band.ceil;
    const lock = buyLockVne(i.qty, lockPrice);
    const spend = spendVnePoints(lock, tx({ vi: `Khóa VNE lệnh mua ${i.symbol}`, en: `Block VNE for buy ${i.symbol}`, zh: `冻结 VNE 买入 ${i.symbol}` }));
    if (!spend.ok) return { ok: false, message: spend.message };
    const order: StockSimOrder = {
      id: newId('so'),
      symbol: i.symbol,
      ex: i.ex,
      side: 'buy',
      type: i.type,
      qty: i.qty,
      priceVne: i.type === 'LO' ? i.price : undefined,
      lockedVne: lock,
      tradeDate,
      createdAt: new Date().toISOString(),
    };
    saveStockOrders([order, ...orders]);
    return { ok: true, message: pendingMessage(order) };
  }

  // Sell
  if (immediate && pos) {
    const limit = i.type === 'LO' ? i.price : band.floor;
    const fill = fillFromBook('sell', i.qty, i.quote, last, limit);
    return sellFromLot(pos.id, i.qty, Number(fill.avgPrice.toFixed(4)));
  }
  const order: StockSimOrder = {
    id: newId('so'),
    symbol: i.symbol,
    ex: i.ex,
    side: 'sell',
    type: i.type,
    qty: i.qty,
    priceVne: i.type === 'LO' ? i.price : undefined,
    lockedVne: 0,
    positionId: pos?.id,
    tradeDate,
    createdAt: new Date().toISOString(),
  };
  saveStockOrders([order, ...orders]);
  return { ok: true, message: pendingMessage(order) };
}

function pendingMessage(o: StockSimOrder): string {
  const when = o.type === 'ATO'
    ? tx({ vi: 'khớp tại giá mở cửa', en: 'matches at the opening price', zh: '以开盘价成交' })
    : o.type === 'ATC'
      ? tx({ vi: 'khớp tại giá đóng cửa', en: 'matches at the closing price', zh: '以收盘价成交' })
      : tx({ vi: `chờ khớp ở giá ${o.priceVne}`, en: `waits to match at ${o.priceVne}`, zh: `等待以 ${o.priceVne} 成交` });
  const side = o.side === 'buy' ? tx({ vi: 'mua', en: 'buy', zh: '买入' }) : tx({ vi: 'bán', en: 'sell', zh: '卖出' });
  return tx({
    vi: `Đã đặt lệnh ${o.type} ${side} ${o.qty} ${o.symbol} cho phiên ${shortDate(o.tradeDate)}: ${when}${o.side === 'buy' ? `, tạm khóa ${o.lockedVne} VNE` : ''}. Lệnh trong ngày, hết phiên chưa khớp sẽ tự hủy.`,
    en: `${o.type} ${side} order for ${o.qty} ${o.symbol} placed for the ${o.tradeDate} session: ${when}${o.side === 'buy' ? `, ${o.lockedVne} VNE blocked` : ''}. Day order: it lapses if unmatched at the close.`,
    zh: `已为 ${o.tradeDate} 交易时段提交 ${o.type} ${side}单 ${o.qty} 股 ${o.symbol}：${when}${o.side === 'buy' ? `，冻结 ${o.lockedVne} VNE` : ''}。当日有效，收盘未成交将自动撤销。`,
  });
}

export function cancelStockOrder(id: string): Result {
  const orders = getStockOrders();
  const o = orders.find((x) => x.id === id);
  if (!o) return { ok: false, message: m({ vi: 'Không tìm thấy lệnh.', en: 'Order not found.', zh: '未找到订单。' }) };
  saveStockOrders(orders.filter((x) => x.id !== id));
  if (o.side === 'buy') refund(o.lockedVne, tx({ vi: `Hoàn VNE hủy lệnh mua ${o.symbol}`, en: `Refund cancelled buy ${o.symbol}`, zh: `退还已撤买单 ${o.symbol}` }));
  return {
    ok: true,
    message: tx({
      vi: `Đã hủy lệnh ${o.type} ${o.symbol}${o.side === 'buy' ? `, hoàn ${o.lockedVne} VNE` : ''}.`,
      en: `Cancelled ${o.type} ${o.symbol}${o.side === 'buy' ? `, ${o.lockedVne} VNE released` : ''}.`,
      zh: `已撤销 ${o.type} ${o.symbol}${o.side === 'buy' ? `，退还 ${o.lockedVne} VNE` : ''}。`,
    }),
  };
}

export interface ProcessContext {
  now: VnParts;
  quotes: Record<string, DepthQuote>;
  quoteAt: VnParts | null;
  live: boolean;
  phaseOf: (ex: Exchange) => SessionPhase;
}

/** Run pending orders and conditional TP/SL against the latest data. Returns messages for what happened. */
export function processStockOrders(ctx: ProcessContext): string[] {
  const notes: string[] = [];
  const orders = getStockOrders();
  if (orders.length) {
    const keep: StockSimOrder[] = [];
    const fills: { o: StockSimOrder; price: number }[] = [];
    const expired: StockSimOrder[] = [];
    for (const o of orders) {
      const ectx: EvalContext = { now: ctx.now, quote: ctx.quotes[o.symbol], quoteAt: ctx.quoteAt, live: ctx.live, phase: ctx.phaseOf(o.ex) };
      const r = evaluatePendingOrder(o, ectx);
      if (r?.kind === 'fill') fills.push({ o, price: r.price });
      else if (r?.kind === 'expire') expired.push(o);
      else keep.push(o);
    }
    if (fills.length || expired.length) {
      saveStockOrders(keep);
      for (const { o, price } of fills) {
        if (o.side === 'buy') {
          const lot = openLot(o.symbol, o.qty, price, o.tradeDate, o.lockedVne);
          notes.push(tx({
            vi: `Lệnh ${o.type} mua ${o.qty} ${o.symbol} đã khớp giá ${price}. Cổ phiếu về ngày ${shortDate(lot.settleDate as string)} (T+2).`,
            en: `${o.type} buy of ${o.qty} ${o.symbol} filled at ${price}. Shares arrive on ${lot.settleDate}.`,
            zh: `${o.type} 买单 ${o.qty} 股 ${o.symbol} 已以 ${price} 成交，股票于 ${lot.settleDate} 到账。`,
          }));
        } else if (o.positionId) {
          notes.push(sellFromLot(o.positionId, o.qty, price).message);
        }
      }
      for (const o of expired) {
        if (o.side === 'buy') refund(o.lockedVne, tx({ vi: `Hoàn VNE lệnh hết hiệu lực ${o.symbol}`, en: `Refund lapsed order ${o.symbol}`, zh: `退还失效订单 ${o.symbol}` }));
        notes.push(tx({
          vi: `Lệnh ${o.type} ${o.side === 'buy' ? 'mua' : 'bán'} ${o.qty} ${o.symbol} không khớp trong phiên ${o.tradeDate} và đã hết hiệu lực${o.side === 'buy' ? `, hoàn ${o.lockedVne} VNE` : ''}.`,
          en: `${o.type} ${o.side} of ${o.qty} ${o.symbol} did not match in the ${o.tradeDate} session and lapsed${o.side === 'buy' ? `; ${o.lockedVne} VNE released` : ''}.`,
          zh: `${o.type} ${o.side === 'buy' ? '买' : '卖'}单 ${o.qty} 股 ${o.symbol} 未在 ${o.tradeDate} 交易时段成交，已失效${o.side === 'buy' ? `，退还 ${o.lockedVne} VNE` : ''}。`,
        }));
      }
    }
  }

  // Conditional take-profit / stop-loss
  for (const pos of getExchangePositions('stock')) {
    const q = ctx.quotes[pos.symbol];
    if (!q || !(pos.takeProfitVne || pos.stopLossVne)) continue;
    const trigger = conditionalTrigger(pos, q.p, { now: ctx.now, live: ctx.live && ctx.quoteAt?.date === ctx.now.date, phase: ctx.phaseOf(q.ex) });
    if (!trigger) continue;
    const qty = pos.units;
    // A conditional order also cancels pending sells on the same lot
    saveStockOrders(getStockOrders().filter((o) => o.positionId !== pos.id));
    const fill = fillFromBook('sell', qty, q, q.p);
    notes.push(sellFromLot(pos.id, qty, Number(fill.avgPrice.toFixed(4)), trigger).message);
  }
  return notes;
}

/** Retire lots of tickers that no longer have a price (old NASDAQ demo tickers): sell back at cost. */
export function sellBackAtCost(positionId: string): Result {
  const pos = allPositions().find((p) => p.id === positionId);
  if (!pos) return { ok: false, message: m({ vi: 'Không tìm thấy vị thế.', en: 'Position not found.', zh: '未找到持仓。' }) };
  return sellFromLot(pos.id, pos.units, pos.entryPriceVne);
}
