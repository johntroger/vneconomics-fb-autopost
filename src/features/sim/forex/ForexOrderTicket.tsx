import React, { useEffect, useState } from 'react';
import { AlertTriangle, Info } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { FOREX_FEE_RATE, MAKER_REBATE_RATE, type OrderSide, type OrderType } from '../simExchangeService.ts';
import { formatQty, formatVne, previewOrder, validateTpSl } from '../crypto/cryptoTerminalModel.ts';
import { tpSlIssueText } from '../crypto/CryptoOrderForm.tsx';
import {
  formatRate,
  fxEquivalent,
  leverageChoices,
  marketFill,
  pairLabelOf,
  priceAtPips,
  roundTo,
  tickOf,
  toPips,
  type FxBook,
  type FxLang,
  type FxLeverage,
  type FxPair,
} from './forexSimModel.ts';

export interface FxOrderSubmit {
  side: OrderSide;
  orderType: OrderType;
  leverage: FxLeverage;
  marginVne: number;
  fillPrice: number;
  limitPrice?: number;
  tp?: number;
  sl?: number;
}

interface Props {
  lang: FxLang;
  x: FxPair;
  book: FxBook;
  balanceVne: number;
  vnd: Record<string, number>;
  /** price picked from the book; nonce makes repeated clicks on the same price work */
  picked: { price: number; nonce: number } | null;
  /** when set, market orders are disabled and this reason is shown (limit orders still queue) */
  marketBlockedReason?: string;
  onSubmit: (o: FxOrderSubmit) => void;
}

const MIN_MARGIN = 10;
const TP_PIPS = [10, 25, 50];
const SL_PIPS = [10, 20, 40];

/** Order ticket that speaks FX: rates, pips, lots and pip value, on top of the shared VNE margin ledger. */
export const ForexOrderTicket: React.FC<Props> = ({ lang, x, book, balanceVne, vnd, picked, marketBlockedReason, onSubmit }) => {
  const [side, setSide] = useState<OrderSide>('long');
  const [orderType, setOrderType] = useState<OrderType>('market');
  const [leverage, setLeverage] = useState<FxLeverage>(10);
  const [marginText, setMarginText] = useState('50');
  const [limitText, setLimitText] = useState('');
  const [tpText, setTpText] = useState('');
  const [slText, setSlText] = useState('');

  const choices = leverageChoices(x);
  useEffect(() => {
    if (!choices.includes(leverage)) setLeverage(choices[choices.length - 1]);
    setLimitText('');
    setTpText('');
    setSlText('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [x.symbol]);

  useEffect(() => {
    if (!picked) return;
    setOrderType('limit');
    setLimitText(String(picked.price));
  }, [picked]);

  const loc = lang === 'vi' ? 'vi-VN' : 'en-US';
  const rate = (v: number) => formatRate(v, x.decimals, lang);
  const mid = (book.bid + book.ask) / 2;
  const marginVne = Math.max(0, Math.floor(Number(marginText) || 0));
  const limit = Number(limitText) > 0 ? Number(limitText) : 0;
  const tp = Number(tpText) > 0 ? Number(tpText) : undefined;
  const sl = Number(slText) > 0 ? Number(slText) : undefined;
  const entry = orderType === 'limit' ? limit || mid : marketFill(book, side);

  const preview = previewOrder({ side, marginVne, leverage, entryVne: entry, feeRate: orderType === 'limit' ? -MAKER_REBATE_RATE : FOREX_FEE_RATE, tpVne: tp, slVne: sl });
  const liq = leverage > 1 ? roundTo(entry * (side === 'long' ? 1 - 0.9 / leverage : 1 + 0.9 / leverage), tickOf(x)) : undefined;
  const issues = validateTpSl({ side, entryVne: entry, tpVne: tp, slVne: sl, liqVne: liq });
  const eq = fxEquivalent(x, preview.notionalVne, vnd);
  const spreadCostVne = orderType === 'market' && mid > 0 ? preview.notionalVne * ((book.ask - book.bid) / mid) : 0;
  const marginError =
    marginVne < MIN_MARGIN
      ? tx({ vi: 'Ký quỹ tối thiểu 10 VNE.', en: 'Minimum margin is 10 VNE.', zh: '最低保证金为 10 VNE。' })
      : marginVne > balanceVne
        ? tx({ vi: 'Số dư VNE không đủ cho mức ký quỹ này.', en: 'Not enough VNE for this margin.', zh: 'VNE 余额不足以支付该保证金。' })
        : '';
  const limitFillsNow = orderType === 'limit' && limit > 0 && ((side === 'long' && limit >= book.ask) || (side === 'short' && limit <= book.bid));
  const marketBlocked = orderType === 'market' && Boolean(marketBlockedReason);
  const pipsTo = (v?: number) => (v ? Math.abs(toPips(x, v - entry)) : undefined);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (marginError || issues.length > 0 || marketBlocked) return;
    onSubmit({ side, orderType, leverage, marginVne, fillPrice: marketFill(book, side), limitPrice: orderType === 'limit' ? limit || mid : undefined, tp, sl });
  };

  const inputCls =
    'w-full px-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-600/40';
  const chipCls = 'flex-1 py-1 rounded-md bg-paper-200 dark:bg-ink-800 hover:bg-teal-500/15 font-bold text-[10px]';
  const signed = (v?: number) => (v === undefined ? '—' : `${v >= 0 ? '+' : ''}${formatVne(v, lang, 2)} VNE`);
  const pnlCls = (v?: number) => (v === undefined ? '' : v >= 0 ? 'text-emerald-600' : 'text-rose-600');

  return (
    <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-3 sm:p-4">
      <form onSubmit={submit} className="space-y-3 text-xs">
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => setSide('short')}
            className={`py-2 rounded-xl font-bold border transition-colors ${side === 'short' ? 'bg-rose-600 text-white border-rose-600' : 'border-paper-300 dark:border-ink-700 text-rose-600'}`}
          >
            <div className="text-[10px] opacity-80">{tx({ vi: 'BÁN', en: 'SELL', zh: '卖出' })}</div>
            <div className="text-sm tabular-nums">{rate(book.bid)}</div>
          </button>
          <button
            type="button"
            onClick={() => setSide('long')}
            className={`py-2 rounded-xl font-bold border transition-colors ${side === 'long' ? 'bg-emerald-600 text-white border-emerald-600' : 'border-paper-300 dark:border-ink-700 text-emerald-600'}`}
          >
            <div className="text-[10px] opacity-80">{tx({ vi: 'MUA', en: 'BUY', zh: '买入' })}</div>
            <div className="text-sm tabular-nums">{rate(book.ask)}</div>
          </button>
        </div>
        <p className="text-center text-[10px] text-ink-500 -mt-1">
          Spread {book.spreadPips.toLocaleString(loc, { maximumFractionDigits: 1 })} pip
        </p>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-1">
            {(['market', 'limit'] as OrderType[]).map((ot) => (
              <button
                key={ot}
                type="button"
                onClick={() => setOrderType(ot)}
                className={`px-2 py-1 rounded-lg font-bold border whitespace-nowrap ${orderType === ot ? 'bg-teal-700 text-white border-teal-700' : 'border-paper-300 dark:border-ink-700'}`}
              >
                {ot === 'market' ? tx({ vi: 'Thị trường', en: 'Market', zh: '市价' }) : tx({ vi: 'Giới hạn', en: 'Limit', zh: '限价' })}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1" role="group" aria-label={tx({ vi: 'Đòn bẩy', en: 'Leverage', zh: '杠杆' })}>
            {choices.map((lev) => (
              <button
                key={lev}
                type="button"
                onClick={() => setLeverage(lev)}
                className={`px-1.5 py-1 rounded-lg font-bold border text-[11px] ${leverage === lev ? 'bg-amber-500 text-white border-amber-500' : 'border-paper-300 dark:border-ink-700'}`}
              >
                {lev}x
              </button>
            ))}
          </div>
        </div>

        {orderType === 'limit' && (
          <div>
            <label htmlFor="fx-limit" className="font-semibold block mb-1">
              {tx({ vi: `Tỷ giá đặt (${x.quote})`, en: `Limit rate (${x.quote})`, zh: `限价汇率（${x.quote}）` })}
            </label>
            <input id="fx-limit" type="number" step={tickOf(x)} inputMode="decimal" value={limitText} onChange={(e) => setLimitText(e.target.value)} placeholder={rate(mid)} className={inputCls} />
            {limitFillsNow && (
              <p className="mt-1 text-[10px] text-amber-600">
                {tx({ vi: 'Tỷ giá đặt đã tốt hơn giá thị trường nên lệnh sẽ khớp ở lần cập nhật giá tới.', en: 'This rate is already through the market, so it fills on the next update.', zh: '该汇率已优于市价，将在下一次更新时成交。' })}
              </p>
            )}
          </div>
        )}

        <div>
          <div className="flex justify-between mb-1">
            <label htmlFor="fx-margin" className="font-semibold">{tx({ vi: 'Ký quỹ (VNE)', en: 'Margin (VNE)', zh: '保证金 (VNE)' })}</label>
            <span className="text-ink-500 tabular-nums">{tx({ vi: 'Khả dụng:', en: 'Available:', zh: '可用：' })} {formatVne(balanceVne, lang, 0)} VNE</span>
          </div>
          <input id="fx-margin" type="number" min={MIN_MARGIN} inputMode="numeric" value={marginText} onChange={(e) => setMarginText(e.target.value)} className={`${inputCls} font-bold`} />
          <div className="flex gap-1 mt-1.5">
            {[10, 25, 50, 100].map((pct) => (
              <button key={pct} type="button" onClick={() => setMarginText(String(Math.max(MIN_MARGIN, Math.floor((balanceVne * pct) / 100))))} className={chipCls}>
                {pct}%
              </button>
            ))}
          </div>
          {marginError && marginText !== '' && <p className="mt-1 text-[10px] text-rose-600">{marginError}</p>}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="fx-tp" className="font-semibold block mb-1 text-[11px] text-emerald-700 dark:text-emerald-400">
              {tx({ vi: 'Chốt lời (TP)', en: 'Take profit', zh: '止盈' })}
            </label>
            <input id="fx-tp" type="number" step={tickOf(x)} inputMode="decimal" value={tpText} onChange={(e) => setTpText(e.target.value)} placeholder={tx({ vi: 'Tùy chọn', en: 'Optional', zh: '可选' })} className={`${inputCls} py-1.5`} />
            <div className="flex gap-1 mt-1">
              {TP_PIPS.map((pp) => (
                <button key={pp} type="button" onClick={() => setTpText(String(priceAtPips(x, side, entry, pp, 'tp')))} className={chipCls}>
                  +{pp}p
                </button>
              ))}
            </div>
          </div>
          <div>
            <label htmlFor="fx-sl" className="font-semibold block mb-1 text-[11px] text-rose-700 dark:text-rose-400">
              {tx({ vi: 'Cắt lỗ (SL)', en: 'Stop loss', zh: '止损' })}
            </label>
            <input id="fx-sl" type="number" step={tickOf(x)} inputMode="decimal" value={slText} onChange={(e) => setSlText(e.target.value)} placeholder={tx({ vi: 'Tùy chọn', en: 'Optional', zh: '可选' })} className={`${inputCls} py-1.5`} />
            <div className="flex gap-1 mt-1">
              {SL_PIPS.map((pp) => (
                <button key={pp} type="button" onClick={() => setSlText(String(priceAtPips(x, side, entry, pp, 'sl')))} className={chipCls}>
                  −{pp}p
                </button>
              ))}
            </div>
          </div>
        </div>

        {issues.length > 0 && (
          <div className="p-2 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-[10px] text-rose-700 dark:text-rose-300 space-y-1">
            {issues.map((i) => (
              <p key={i} className="flex gap-1">
                <AlertTriangle className="w-3 h-3 shrink-0 mt-px" /> {tpSlIssueText(i)}
              </p>
            ))}
          </div>
        )}

        <dl className="p-2.5 rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800 space-y-1 text-[11px] tabular-nums">
          <div className="flex justify-between gap-2">
            <dt className="text-ink-500">{tx({ vi: 'Giá trị vị thế', en: 'Position value', zh: '仓位价值' })}</dt>
            <dd className="font-bold text-right">
              {formatVne(preview.notionalVne, lang, 0)} VNE ≈ {formatQty(eq.baseUnits, lang)} {x.base}
            </dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-ink-500">{tx({ vi: 'Bằng lot chuẩn', en: 'Standard lots', zh: '标准手' })}</dt>
            <dd className="font-bold">{eq.lots.toLocaleString(loc, { maximumSignificantDigits: 2 })} lot</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-ink-500">{orderType === 'limit' ? tx({ vi: 'Tỷ giá vào (giới hạn)', en: 'Entry (limit)', zh: '开仓汇率（限价）' }) : tx({ vi: 'Tỷ giá khớp', en: 'Fill rate', zh: '成交汇率' })}</dt>
            <dd className="font-bold">{rate(entry)}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-ink-500">{tx({ vi: 'Lời/lỗ mỗi pip', en: 'Value per pip', zh: '每点价值' })}</dt>
            <dd className="font-bold">{formatVne(eq.pipValueVne, lang, eq.pipValueVne < 0.01 ? 4 : 3)} VNE</dd>
          </div>
          {orderType === 'market' && (
            <div className="flex justify-between gap-2">
              <dt className="text-ink-500">{tx({ vi: 'Chi phí spread', en: 'Spread cost', zh: '点差成本' })}</dt>
              <dd className="font-bold">−{formatVne(spreadCostVne, lang, 3)} VNE</dd>
            </div>
          )}
          <div className="flex justify-between gap-2">
            <dt className="text-ink-500">{orderType === 'limit' ? tx({ vi: 'Hoàn phí maker', en: 'Maker rebate', zh: '挂单返佣' }) : tx({ vi: 'Phí 0,05% ký quỹ', en: 'Fee 0.05% of margin', zh: '手续费（保证金 0.05%）' })}</dt>
            <dd className="font-bold">
              {orderType === 'limit' ? '+' : '−'}
              {formatVne(Math.abs(preview.feeVne), lang, 3)} VNE
            </dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-ink-500">{tx({ vi: 'Giá thanh lý', en: 'Liquidation', zh: '强平价' })}</dt>
            <dd className="font-bold text-amber-600">
              {liq ? `${rate(liq)} (${Math.abs(toPips(x, liq - entry)).toLocaleString(loc, { maximumFractionDigits: 0 })} pip)` : tx({ vi: 'Không có (1x)', en: 'None (1x)', zh: '无 (1x)' })}
            </dd>
          </div>
          {(tp || sl) && (
            <>
              <div className="flex justify-between gap-2 pt-1 border-t border-paper-200 dark:border-ink-800">
                <dt className="text-ink-500">
                  {tx({ vi: 'Lời nếu chạm TP', en: 'Profit at TP', zh: '止盈收益' })}
                  {pipsTo(tp) !== undefined && ` (${pipsTo(tp)} pip)`}
                </dt>
                <dd className={`font-bold ${pnlCls(preview.pnlAtTpVne)}`}>{signed(preview.pnlAtTpVne)}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-ink-500">
                  {tx({ vi: 'Lỗ nếu chạm SL', en: 'Loss at SL', zh: '止损亏损' })}
                  {pipsTo(sl) !== undefined && ` (${pipsTo(sl)} pip)`}
                </dt>
                <dd className={`font-bold ${pnlCls(preview.pnlAtSlVne)}`}>{signed(preview.pnlAtSlVne)}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-ink-500">{tx({ vi: 'Tỷ lệ lời/rủi ro', en: 'Reward/risk', zh: '盈亏比' })}</dt>
                <dd className={`font-bold ${preview.riskReward !== undefined && preview.riskReward < 1 ? 'text-amber-600' : ''}`}>
                  {preview.riskReward !== undefined ? `1 : ${preview.riskReward.toLocaleString(loc)}` : '—'}
                </dd>
              </div>
            </>
          )}
        </dl>

        {marketBlocked && (
          <p className="flex gap-1 p-2 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-[10px] text-amber-800 dark:text-amber-300">
            <Info className="w-3 h-3 shrink-0 mt-px" />
            {marketBlockedReason}
          </p>
        )}

        {leverage >= 20 && (
          <p className="flex gap-1 text-[10px] text-amber-700 dark:text-amber-400">
            <Info className="w-3 h-3 shrink-0 mt-px" />
            {tx({
              vi: `Ở ${leverage}x, tỷ giá đi ngược ${((0.9 / leverage) * 100).toLocaleString(loc, { maximumFractionDigits: 1 })}% là mất 90% ký quỹ. Hãy đặt cắt lỗ.`,
              en: `At ${leverage}x a ${((0.9 / leverage) * 100).toLocaleString(loc, { maximumFractionDigits: 1 })}% adverse move costs 90% of margin. Set a stop loss.`,
              zh: `${leverage} 倍杠杆下，反向波动 ${((0.9 / leverage) * 100).toLocaleString(loc, { maximumFractionDigits: 1 })}% 即损失 90% 保证金。请设置止损。`,
            })}
          </p>
        )}

        <button
          type="submit"
          disabled={Boolean(marginError) || issues.length > 0 || marketBlocked}
          className={`w-full py-2.5 rounded-xl text-white font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
            side === 'long' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'
          }`}
        >
          {side === 'long' ? tx({ vi: 'Mua', en: 'Buy', zh: '买入' }) : tx({ vi: 'Bán', en: 'Sell', zh: '卖出' })} {pairLabelOf(x)}
          {orderType === 'limit' ? ` @ ${rate(limit || mid)}` : ` @ ${rate(entry)}`}
        </button>
      </form>
    </section>
  );
};
