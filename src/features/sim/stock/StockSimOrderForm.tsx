import React, { useEffect, useMemo, useState } from 'react';
import { Minus, Plus, TriangleAlert } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import type { SessionPhase } from '../../market/stock/stockModel.ts';
import type { SimExchangePosition } from '../simExchangeService.ts';
import {
  ROUND_LOT,
  fillFromBook,
  fmtPrice,
  fmtVne,
  isMarketable,
  isSettled,
  maxBuyQty,
  orderTypesFor,
  pick,
  previewOrder,
  roundToTick,
  sellableQty,
  settleDateFor,
  shortDate,
  stepTick,
  typeAllowed,
  validateOrder,
  type Band,
  type DepthQuote,
  type SimLang,
  type StockOrderType,
  type StockSide,
  type StockSimOrder,
  type VnParts,
} from './stockSimModel.ts';

export interface StockOrderSubmit {
  side: StockSide;
  type: StockOrderType;
  qty: number;
  price?: number;
  positionId?: string;
}

interface Props {
  lang: SimLang;
  quote: DepthQuote;
  band: Band;
  phase: SessionPhase;
  tradeDate: string;
  now: VnParts;
  live: boolean;
  cash: number;
  lots: SimExchangePosition[];
  orders: StockSimOrder[];
  signedIn: boolean;
  picked: { price: number; nonce: number } | null;
  presetSell: { positionId: string; nonce: number } | null;
  onSubmit: (o: StockOrderSubmit) => void;
}

const TYPE_LABEL: Record<StockOrderType, { vi: string; en: string; zh: string }> = {
  LO: { vi: 'LO · Giới hạn', en: 'LO · Limit', zh: 'LO · 限价' },
  MP: { vi: 'MP · Thị trường', en: 'MP · Market', zh: 'MP · 市价' },
  ATO: { vi: 'ATO · Mở cửa', en: 'ATO · Open', zh: 'ATO · 开盘' },
  ATC: { vi: 'ATC · Đóng cửa', en: 'ATC · Close', zh: 'ATC · 收盘' },
};

export const StockSimOrderForm: React.FC<Props> = ({ lang, quote, band, phase, tradeDate, now, live, cash, lots, orders, signedIn, picked, presetSell, onSubmit }) => {
  const ex = quote.ex;
  const last = quote.p > 0 ? quote.p : quote.r;
  const [side, setSide] = useState<StockSide>('buy');
  const [type, setType] = useState<StockOrderType>('LO');
  const [priceStr, setPriceStr] = useState(() => String(roundToTick(last, ex)));
  const [qtyStr, setQtyStr] = useState('10');
  const [lotId, setLotId] = useState<string>('');

  // New ticker: start from its last price, and follow the price until the user edits it
  const [priceTouched, setPriceTouched] = useState(false);
  useEffect(() => {
    setPriceTouched(false);
    setLotId('');
  }, [quote.s]);
  useEffect(() => {
    if (!priceTouched) setPriceStr(String(roundToTick(last, ex)));
  }, [last, ex, priceTouched, quote.s]);

  useEffect(() => {
    if (!picked) return;
    setType('LO');
    setPriceTouched(true);
    setPriceStr(String(picked.price));
  }, [picked]);

  useEffect(() => {
    if (!presetSell) return;
    setSide('sell');
    setLotId(presetSell.positionId);
    const lot = lots.find((l) => l.id === presetSell.positionId);
    if (lot) setQtyStr(String(Math.max(1, sellableQty(lot, orders, now) || Math.floor(lot.units))));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [presetSell]);

  // Keep the order type valid for the exchange and the session
  useEffect(() => {
    if (!orderTypesFor(ex).includes(type)) setType('LO');
  }, [ex, type]);

  const sellLots = lots.filter((l) => Number.isInteger(l.units) || l.settleDate);
  const activeLot = sellLots.find((l) => l.id === lotId) || [...sellLots].sort((a, b) => sellableQty(b, orders, now) - sellableQty(a, orders, now))[0];
  const sellable = activeLot ? sellableQty(activeLot, orders, now) : 0;
  const qty = Number(qtyStr);
  const price = Number(priceStr);
  const effPrice = type === 'LO' ? price : type === 'MP' ? (side === 'buy' ? quote.asks[0]?.[0] ?? last : quote.bids[0]?.[0] ?? last) : last;

  const errs = useMemo(
    () => validateOrder({ side, type, qty, price: type === 'LO' ? price : undefined, ex, phase, band, cash, sellable }),
    [side, type, qty, price, ex, phase, band, cash, sellable],
  );
  const immediate = live && phase === 'continuous' && tradeDate === now.date && (type === 'MP' || (type === 'LO' && isMarketable(side, price, quote)));
  const est = immediate ? fillFromBook(side, Number.isInteger(qty) && qty > 0 ? qty : 0, quote, last, type === 'LO' ? price : side === 'buy' ? band.ceil : band.floor) : null;
  const pv = previewOrder(side, Number.isInteger(qty) ? qty : 0, est ? est.avgPrice : effPrice);
  const maxQty = maxBuyQty(cash, type === 'LO' && price > 0 ? price : band.ceil);
  const lotCost = previewOrder('buy', ROUND_LOT, last).net;

  const setQty = (v: number) => setQtyStr(String(Math.max(0, Math.floor(v))));
  const step = (dir: 1 | -1) => {
    setPriceTouched(true);
    setPriceStr(String(stepTick(price > 0 ? price : last, ex, dir)));
  };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ side, type, qty, price: type === 'LO' ? price : undefined, positionId: side === 'sell' ? activeLot?.id : undefined });
  };

  const sideBtn = (s: StockSide) => (
    <button
      key={s}
      type="button"
      onClick={() => setSide(s)}
      className={`flex-1 py-2 rounded-lg text-sm font-extrabold transition-colors ${
        side === s ? (s === 'buy' ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white') : 'text-ink-600 dark:text-ink-300 hover:bg-paper-200 dark:hover:bg-ink-800'
      }`}
    >
      {s === 'buy' ? tx({ vi: 'Mua', en: 'Buy', zh: '买入' }) : tx({ vi: 'Bán', en: 'Sell', zh: '卖出' })}
    </button>
  );

  return (
    <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-3 space-y-3">
      <div className="flex gap-1 p-1 rounded-xl bg-paper-100 dark:bg-ink-950">{(['buy', 'sell'] as StockSide[]).map(sideBtn)}</div>

      <form onSubmit={submit} className="space-y-3 text-xs">
        <div className="grid grid-cols-2 gap-1.5">
          {orderTypesFor(ex).map((t) => {
            const allowed = typeAllowed(t, ex, phase);
            return (
              <button
                key={t}
                type="button"
                onClick={() => setType(t)}
                title={allowed ? '' : tx({ vi: 'Không dùng được ở phiên hiện tại', en: 'Not available in the current session', zh: '当前时段不可用' })}
                className={`py-1.5 rounded-lg font-bold border text-[11px] ${
                  type === t ? 'bg-[#146EBE] text-white border-[#146EBE]' : 'border-paper-300 dark:border-ink-700'
                } ${allowed ? '' : 'opacity-50'}`}
              >
                {pick(TYPE_LABEL[t], lang)}
              </button>
            );
          })}
        </div>

        {side === 'sell' && sellLots.length > 1 && (
          <label className="block">
            <span className="font-semibold block mb-1">{tx({ vi: 'Lô cổ phiếu', en: 'Holding lot', zh: '持仓批次' })}</span>
            <select value={activeLot?.id || ''} onChange={(e) => setLotId(e.target.value)} className="w-full px-2.5 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950">
              {sellLots.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.units} @ {fmtPrice(l.entryPriceVne, lang)}
                  {isSettled(l.settleDate, now) ? '' : ` · ${tx({ vi: 'về', en: 'arrives', zh: '到账' })} ${shortDate(l.settleDate as string)}`}
                </option>
              ))}
            </select>
          </label>
        )}

        {type === 'LO' && (
          <div>
            <div className="flex justify-between mb-1">
              <label htmlFor="sim-stock-price" className="font-semibold">{tx({ vi: 'Giá đặt (VNE = nghìn đồng)', en: 'Price (VNE = thousand VND)', zh: '价格（VNE = 千越南盾）' })}</label>
              <span className="text-ink-500 tabular-nums">{tx({ vi: 'Bước', en: 'Tick', zh: '最小变动' })} {Math.round((price >= 50 || ex !== 'HOSE' ? 0.1 : price >= 10 ? 0.05 : 0.01) * 1000)} {tx({ vi: 'đ', en: 'VND', zh: '越南盾' })}</span>
            </div>
            <div className="flex items-stretch gap-1">
              <button type="button" onClick={() => step(-1)} aria-label="-" className="px-2.5 rounded-lg border border-paper-300 dark:border-ink-700"><Minus className="w-3.5 h-3.5" /></button>
              <input
                id="sim-stock-price"
                type="number"
                step="any"
                inputMode="decimal"
                value={priceStr}
                onChange={(e) => {
                  setPriceTouched(true);
                  setPriceStr(e.target.value);
                }}
                className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 tabular-nums font-bold text-center"
              />
              <button type="button" onClick={() => step(1)} aria-label="+" className="px-2.5 rounded-lg border border-paper-300 dark:border-ink-700"><Plus className="w-3.5 h-3.5" /></button>
            </div>
            <div className="grid grid-cols-3 gap-1 mt-1.5 text-[10px] font-bold tabular-nums">
              <button type="button" onClick={() => {
                setPriceTouched(true);
                setPriceStr(String(band.ceil));
              }} className="py-1 rounded bg-fuchsia-500/10 text-fuchsia-700 dark:text-fuchsia-300">{tx({ vi: 'Trần', en: 'Ceil', zh: '涨停' })} {fmtPrice(band.ceil, lang)}</button>
              <button type="button" onClick={() => {
                setPriceTouched(true);
                setPriceStr(String(band.ref));
              }} className="py-1 rounded bg-amber-500/10 text-amber-700 dark:text-amber-300">TC {fmtPrice(band.ref, lang)}</button>
              <button type="button" onClick={() => {
                setPriceTouched(true);
                setPriceStr(String(band.floor));
              }} className="py-1 rounded bg-cyan-500/10 text-cyan-700 dark:text-cyan-300">{tx({ vi: 'Sàn', en: 'Floor', zh: '跌停' })} {fmtPrice(band.floor, lang)}</button>
            </div>
          </div>
        )}

        <div>
          <div className="flex justify-between mb-1">
            <label htmlFor="sim-stock-qty" className="font-semibold">{tx({ vi: 'Khối lượng (cổ phiếu)', en: 'Quantity (shares)', zh: '数量（股）' })}</label>
            <span className="text-ink-500 tabular-nums">
              {side === 'buy'
                ? `${tx({ vi: 'Mua tối đa', en: 'Max', zh: '最多' })} ${fmtVne(maxQty, lang)}`
                : `${tx({ vi: 'Khả dụng', en: 'Available', zh: '可卖' })} ${fmtVne(sellable, lang)}`}
            </span>
          </div>
          <input
            id="sim-stock-qty"
            type="number"
            min={1}
            step={1}
            inputMode="numeric"
            value={qtyStr}
            onChange={(e) => setQtyStr(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 tabular-nums font-bold"
          />
          <div className="grid grid-cols-4 gap-1 mt-1.5">
            {(side === 'buy' ? [1, 10, 100] : [Math.min(10, sellable), Math.min(100, sellable)]).map((v, i) => (
              <button key={`${v}-${i}`} type="button" onClick={() => setQty(v)} className="py-1 rounded bg-paper-200 dark:bg-ink-800 font-bold tabular-nums">{v}</button>
            ))}
            <button type="button" onClick={() => setQty(side === 'buy' ? maxQty : sellable)} className="py-1 rounded bg-paper-200 dark:bg-ink-800 font-bold">
              {tx({ vi: 'Tối đa', en: 'Max', zh: '最大' })}
            </button>
            {side === 'sell' && <span />}
          </div>
          {side === 'buy' && (
            <p className="mt-1 text-[10px] text-ink-500">
              {tx({ vi: `1 lô chẵn 100 cp ≈ ${fmtVne(lotCost, lang)} VNE. Dưới 100 cp là lô lẻ (chỉ lệnh LO).`, en: `One round lot of 100 shares ≈ ${fmtVne(lotCost, lang)} VNE. Under 100 shares is an odd lot (LO only).`, zh: `一手 100 股 ≈ ${fmtVne(lotCost, lang)} VNE。少于 100 股为零股（仅限 LO）。` })}
            </p>
          )}
        </div>

        <div className="p-2.5 rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800 space-y-1 text-[11px] tabular-nums">
          <div className="flex justify-between">
            <span className="text-ink-500">{est ? tx({ vi: 'Giá khớp ước tính', en: 'Est. fill price', zh: '预估成交价' }) : tx({ vi: 'Giá tính', en: 'Price used', zh: '计价' })}</span>
            <strong>
              {est ? fmtPrice(est.avgPrice, lang) : type === 'ATO' ? tx({ vi: 'Giá mở cửa', en: 'Opening price', zh: '开盘价' }) : type === 'ATC' ? tx({ vi: 'Giá đóng cửa', en: 'Closing price', zh: '收盘价' }) : fmtPrice(effPrice, lang)}
            </strong>
          </div>
          <div className="flex justify-between"><span className="text-ink-500">{tx({ vi: 'Giá trị lệnh', en: 'Order value', zh: '订单金额' })}</span><strong>{fmtVne(pv.gross, lang, 1)} VNE</strong></div>
          <div className="flex justify-between"><span className="text-ink-500">{tx({ vi: 'Phí 0,15%', en: 'Fee 0.15%', zh: '手续费 0.15%' })}</span><span>{fmtVne(pv.fee, lang, 2)}</span></div>
          {side === 'sell' && <div className="flex justify-between"><span className="text-ink-500">{tx({ vi: 'Thuế TNCN 0,1%', en: 'Income tax 0.1%', zh: '个人所得税 0.1%' })}</span><span>{fmtVne(pv.tax, lang, 2)}</span></div>}
          <div className="flex justify-between border-t border-paper-200 dark:border-ink-800 pt-1">
            <span className="font-semibold">{side === 'buy' ? tx({ vi: 'Tổng tiền cần', en: 'Total cost', zh: '所需总额' }) : tx({ vi: 'Tiền nhận về', en: 'Net proceeds', zh: '净收入' })}</span>
            <strong className={side === 'buy' ? 'text-ink-900 dark:text-white' : 'text-emerald-600'}>{fmtVne(pv.net, lang, 1)} VNE</strong>
          </div>
          {side === 'buy' && pv.breakEven > 0 && (
            <div className="flex justify-between"><span className="text-ink-500">{tx({ vi: 'Giá hòa vốn', en: 'Break-even price', zh: '保本价' })}</span><span>{fmtPrice(pv.breakEven, lang)}</span></div>
          )}
          {side === 'buy' && (
            <div className="flex justify-between"><span className="text-ink-500">{tx({ vi: 'Cổ phiếu về (T+2)', en: 'Shares arrive (T+2)', zh: '股票到账（T+2）' })}</span><span>{shortDate(settleDateFor(tradeDate))} 13:00</span></div>
          )}
          {!immediate && (
            <div className="text-[10px] text-ink-500 pt-0.5">
              {tx({ vi: `Lệnh sẽ chờ khớp trong phiên ${shortDate(tradeDate)}.`, en: `The order will wait to match in the ${shortDate(tradeDate)} session.`, zh: `订单将在 ${shortDate(tradeDate)} 交易时段等待成交。` })}
            </div>
          )}
        </div>

        {errs.length > 0 && qtyStr !== '' && (
          <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200 text-[11px] flex gap-1.5">
            <TriangleAlert className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            <span>{pick(errs[0], lang)}</span>
          </div>
        )}

        {signedIn ? (
          <button
            type="submit"
            disabled={errs.length > 0}
            className={`w-full py-2.5 rounded-xl text-white font-extrabold transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${side === 'buy' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'}`}
          >
            {side === 'buy'
              ? tx({ vi: `Đặt mua ${qtyStr || 0} ${quote.s}`, en: `Buy ${qtyStr || 0} ${quote.s}`, zh: `买入 ${qtyStr || 0} 股 ${quote.s}` })
              : tx({ vi: `Đặt bán ${qtyStr || 0} ${quote.s}`, en: `Sell ${qtyStr || 0} ${quote.s}`, zh: `卖出 ${qtyStr || 0} 股 ${quote.s}` })}
          </button>
        ) : (
          <div className="text-center w-full py-2.5 rounded-xl bg-paper-200 dark:bg-ink-800 text-ink-600 dark:text-ink-300 font-bold text-[11px]">
            {tx({ vi: 'Đăng nhập (nút tài khoản trên menu) để đặt lệnh', en: 'Sign in (account button in the menu) to trade', zh: '请登录（菜单中的账户按钮）后下单' })}
          </div>
        )}
      </form>
    </section>
  );
};
