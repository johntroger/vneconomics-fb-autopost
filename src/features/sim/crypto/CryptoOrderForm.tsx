import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Info } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import {
  CRYPTO_FEE_RATE,
  MAKER_REBATE_RATE,
  estimateOrderBookExecution,
  type OrderSide,
  type OrderType,
} from '../simExchangeService.ts';
import {
  bookToQuote,
  formatQty,
  formatVne,
  previewOrder,
  priceAtPct,
  validateTpSl,
  type TerminalBook,
  type TerminalLang,
  type TpSlIssue,
} from './cryptoTerminalModel.ts';

export interface OrderSubmit {
  side: OrderSide;
  orderType: OrderType;
  leverage: 1 | 2 | 5;
  marginVne: number;
  execPriceVne: number;
  limitPriceVne?: number;
  tpVne?: number;
  slVne?: number;
}

interface Props {
  lang: TerminalLang;
  base: string;
  pairLabel: string;
  markVne: number;
  book: TerminalBook;
  balanceVne: number;
  /** price picked from the book; nonce makes repeated clicks on the same price work */
  picked: { priceVne: number; nonce: number } | null;
  onSubmit: (order: OrderSubmit) => void;
  /** taker fee for market orders (default: crypto 0.1%) */
  feeRate?: number;
  /** unit shown after the position quantity (default: the base coin) */
  qtyLabel?: string;
  /** when set, market orders are disabled and this reason is shown (limit orders still queue) */
  marketBlockedReason?: string;
  /** extra rows rendered at the end of the order preview */
  extraPreview?: (p: { notionalVne: number; qty: number; entryVne: number }) => React.ReactNode;
}

const MIN_MARGIN = 10;

export function tpSlIssueText(issue: TpSlIssue): string {
  if (issue === 'tp_wrong_side') return tx({ vi: "Chốt lời phải nằm phía có lời: cao hơn giá vào với lệnh Mua, thấp hơn với lệnh Bán.", en: "Take profit must be on the winning side: above entry for a Long, below for a Short.", zh: "止盈必须在盈利方向：做多时高于开仓价，做空时低于开仓价。" });
  if (issue === 'sl_wrong_side') return tx({ vi: "Cắt lỗ phải nằm phía lỗ: thấp hơn giá vào với lệnh Mua, cao hơn với lệnh Bán.", en: "Stop loss must be on the losing side: below entry for a Long, above for a Short.", zh: "止损必须在亏损方向：做多时低于开仓价，做空时高于开仓价。" });
  return tx({ vi: "Cắt lỗ nằm sau giá thanh lý nên sẽ không kịp chạy: hãy kéo SL gần giá vào hơn hoặc giảm đòn bẩy.", en: "The stop sits beyond the liquidation price and would never fire: move it closer or lower the leverage.", zh: "止损位于强平价之外，永远不会触发：请调近止损或降低杠杆。" });
}

export const CryptoOrderForm: React.FC<Props> = ({ lang, base, pairLabel, markVne, book, balanceVne, picked, onSubmit, feeRate = CRYPTO_FEE_RATE, qtyLabel, marketBlockedReason, extraPreview }) => {
  const [side, setSide] = useState<OrderSide>('long');
  const [orderType, setOrderType] = useState<OrderType>('market');
  const [leverage, setLeverage] = useState<1 | 2 | 5>(1);
  const [marginText, setMarginText] = useState('25');
  const [limitText, setLimitText] = useState('');
  const [tpText, setTpText] = useState('');
  const [slText, setSlText] = useState('');

  useEffect(() => {
    if (!picked) return;
    setOrderType('limit');
    setLimitText(String(picked.priceVne));
  }, [picked]);

  // Clear price fields when the pair changes: a BTC price makes no sense on ADA
  useEffect(() => {
    setLimitText('');
    setTpText('');
    setSlText('');
  }, [pairLabel]);

  const marginVne = Math.max(0, Math.floor(Number(marginText) || 0));
  const limitVne = Number(limitText) > 0 ? Number(limitText) : 0;
  const tpVne = Number(tpText) > 0 ? Number(tpText) : undefined;
  const slVne = Number(slText) > 0 ? Number(slText) : undefined;

  const exec = useMemo(
    () => estimateOrderBookExecution({ side, notionalVne: Math.max(1, marginVne * leverage), quote: bookToQuote(book) }),
    [side, marginVne, leverage, book],
  );
  const entryVne = orderType === 'limit' ? limitVne || markVne : exec.execPriceVne;
  const preview = previewOrder({
    side,
    marginVne,
    leverage,
    entryVne,
    feeRate: orderType === 'limit' ? -MAKER_REBATE_RATE : feeRate,
    tpVne,
    slVne,
  });
  const issues = validateTpSl({ side, entryVne, tpVne, slVne, liqVne: preview.liqVne });
  const marginError =
    marginVne < MIN_MARGIN
      ? tx({ vi: "Ký quỹ tối thiểu 10 VNE.", en: "Minimum margin is 10 VNE.", zh: "最低保证金为 10 VNE。" })
      : marginVne > balanceVne
        ? tx({ vi: "Số dư VNE không đủ cho mức ký quỹ này.", en: "Not enough VNE for this margin.", zh: "VNE 余额不足以支付该保证金。" })
        : '';
  const limitWillFillNow =
    orderType === 'limit' && limitVne > 0 && ((side === 'long' && limitVne >= markVne) || (side === 'short' && limitVne <= markVne));

  const marketBlocked = orderType === 'market' && Boolean(marketBlockedReason);
  const feePctText = `${(feeRate * 100).toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US', { maximumFractionDigits: 3 })}%`;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (marginError || issues.length > 0 || marketBlocked) return;
    onSubmit({
      side,
      orderType,
      leverage,
      marginVne,
      execPriceVne: exec.execPriceVne,
      limitPriceVne: orderType === 'limit' ? limitVne || markVne : undefined,
      tpVne,
      slVne,
    });
  };

  const setPct = (kind: 'tp' | 'sl', pct: number) => {
    const v = priceAtPct(side, entryVne, pct, kind);
    if (kind === 'tp') setTpText(String(v));
    else setSlText(String(v));
  };

  const inputCls =
    'w-full px-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 tabular-nums focus:outline-none focus:ring-2 focus:ring-[#146EBE]/40';
  const chipCls = 'flex-1 py-1 rounded-md bg-paper-200 dark:bg-ink-800 hover:bg-[#146EBE]/15 font-bold text-[10px]';
  const pnlCls = (v?: number) => (v === undefined ? '' : v >= 0 ? 'text-emerald-600' : 'text-rose-600');
  const signed = (v?: number) => (v === undefined ? '—' : `${v >= 0 ? '+' : ''}${formatVne(v, lang, 2)} VNE`);

  return (
    <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-3 sm:p-4">
      <form onSubmit={submit} className="space-y-3 text-xs">
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-paper-200 dark:bg-ink-950">
          <button
            type="button"
            onClick={() => setSide('long')}
            className={`py-2 rounded-lg font-bold transition-colors ${side === 'long' ? 'bg-emerald-600 text-white' : 'text-ink-600 dark:text-ink-300'}`}
          >
            {tx({ vi: "Mua / Long", en: "Buy / Long", zh: "买入 / 做多" })}
          </button>
          <button
            type="button"
            onClick={() => setSide('short')}
            className={`py-2 rounded-lg font-bold transition-colors ${side === 'short' ? 'bg-rose-600 text-white' : 'text-ink-600 dark:text-ink-300'}`}
          >
            {tx({ vi: "Bán / Short", en: "Sell / Short", zh: "卖出 / 做空" })}
          </button>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex gap-1">
            {(['market', 'limit'] as OrderType[]).map((ot) => (
              <button
                key={ot}
                type="button"
                onClick={() => setOrderType(ot)}
                className={`px-2 py-1 rounded-lg font-bold border whitespace-nowrap ${orderType === ot ? 'bg-[#146EBE] text-white border-[#146EBE]' : 'border-paper-300 dark:border-ink-700'}`}
              >
                {ot === 'market' ? tx({ vi: "Thị trường", en: "Market", zh: "市价" }) : tx({ vi: "Giới hạn", en: "Limit", zh: "限价" })}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1">
            <span className="hidden 2xl:inline text-[10px] text-ink-500">{tx({ vi: "Đòn bẩy", en: "Leverage", zh: "杠杆" })}</span>
            {([1, 2, 5] as const).map((lev) => (
              <button
                key={lev}
                type="button"
                onClick={() => setLeverage(lev)}
                className={`px-2 py-1 rounded-lg font-bold border ${leverage === lev ? 'bg-amber-500 text-white border-amber-500' : 'border-paper-300 dark:border-ink-700'}`}
              >
                {lev}x
              </button>
            ))}
          </div>
        </div>

        {orderType === 'limit' && (
          <div>
            <label htmlFor="cx-limit" className="font-semibold block mb-1">
              {tx({ vi: "Giá đặt (VNE)", en: "Limit price (VNE)", zh: "限价 (VNE)" })}
            </label>
            <input id="cx-limit" type="number" step="any" inputMode="decimal" value={limitText} onChange={(e) => setLimitText(e.target.value)} placeholder={String(markVne)} className={inputCls} />
            {limitWillFillNow && (
              <p className="mt-1 text-[10px] text-amber-600">
                {tx({ vi: "Giá đặt đã tốt hơn giá thị trường nên lệnh sẽ khớp ngay ở lần cập nhật giá tới.", en: "This price is already through the market, so it fills on the next tick.", zh: "该价格已优于市价，将在下一次报价时立即成交。" })}
              </p>
            )}
          </div>
        )}

        <div>
          <div className="flex justify-between mb-1">
            <label htmlFor="cx-margin" className="font-semibold">{tx({ vi: "Ký quỹ (VNE)", en: "Margin (VNE)", zh: "保证金 (VNE)" })}</label>
            <span className="text-ink-500 tabular-nums">{tx({ vi: "Khả dụng:", en: "Available:", zh: "可用：" })} {formatVne(balanceVne, lang, 0)} VNE</span>
          </div>
          <input id="cx-margin" type="number" min={MIN_MARGIN} inputMode="numeric" value={marginText} onChange={(e) => setMarginText(e.target.value)} className={`${inputCls} font-bold`} />
          <div className="flex gap-1 mt-1.5">
            {[25, 50, 75, 100].map((pct) => (
              <button key={pct} type="button" onClick={() => setMarginText(String(Math.max(MIN_MARGIN, Math.floor((balanceVne * pct) / 100))))} className={chipCls}>
                {pct}%
              </button>
            ))}
          </div>
          {marginError && marginText !== '' && <p className="mt-1 text-[10px] text-rose-600">{marginError}</p>}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="cx-tp" className="font-semibold block mb-1 text-[11px] text-emerald-700 dark:text-emerald-400">
              {tx({ vi: "Chốt lời (TP)", en: "Take profit (TP)", zh: "止盈 (TP)" })}
            </label>
            <input id="cx-tp" type="number" step="any" inputMode="decimal" value={tpText} onChange={(e) => setTpText(e.target.value)} placeholder={tx({ vi: "Tùy chọn", en: "Optional", zh: "可选" })} className={`${inputCls} py-1.5`} />
            <div className="flex gap-1 mt-1">
              {[2, 5, 10].map((p) => (
                <button key={p} type="button" onClick={() => setPct('tp', p)} className={chipCls}>
                  +{p}%
                </button>
              ))}
            </div>
          </div>
          <div>
            <label htmlFor="cx-sl" className="font-semibold block mb-1 text-[11px] text-rose-700 dark:text-rose-400">
              {tx({ vi: "Cắt lỗ (SL)", en: "Stop loss (SL)", zh: "止损 (SL)" })}
            </label>
            <input id="cx-sl" type="number" step="any" inputMode="decimal" value={slText} onChange={(e) => setSlText(e.target.value)} placeholder={tx({ vi: "Tùy chọn", en: "Optional", zh: "可选" })} className={`${inputCls} py-1.5`} />
            <div className="flex gap-1 mt-1">
              {[1, 3, 5].map((p) => (
                <button key={p} type="button" onClick={() => setPct('sl', p)} className={chipCls}>
                  −{p}%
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
            <dt className="text-ink-500">{tx({ vi: "Giá trị vị thế", en: "Position value", zh: "仓位价值" })}</dt>
            <dd className="font-bold">{formatVne(preview.notionalVne, lang, 0)} VNE ≈ {formatQty(preview.qty, lang)} {qtyLabel ?? base}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-ink-500">{orderType === 'limit' ? tx({ vi: "Giá vào (giới hạn)", en: "Entry (limit)", zh: "开仓价（限价）" }) : tx({ vi: "Giá khớp dự kiến", en: "Est. fill price", zh: "预估成交价" })}</dt>
            <dd className="font-bold">{formatVne(entryVne, lang)} VNE</dd>
          </div>
          {orderType === 'market' && (
            <div className="flex justify-between gap-2">
              <dt className="text-ink-500">{tx({ vi: "Trượt giá", en: "Slippage", zh: "滑点" })}</dt>
              <dd className={exec.slippagePct > 0.15 ? 'text-amber-600 font-bold' : 'text-emerald-600 font-bold'}>
                {exec.slippagePct.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US', { maximumFractionDigits: 3 })}%
              </dd>
            </div>
          )}
          <div className="flex justify-between gap-2">
            <dt className="text-ink-500">{orderType === 'limit' ? tx({ vi: "Hoàn phí maker", en: "Maker rebate", zh: "挂单返佣" }) : tx({ vi: `Phí taker ${feePctText}`, en: `Taker fee ${feePctText}`, zh: `吃单费 ${feePctText}` })}</dt>
            <dd className="font-bold">{orderType === 'limit' ? '+' : '−'}{formatVne(Math.abs(preview.feeVne), lang, 3)} VNE</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-ink-500">{tx({ vi: "Giá thanh lý", en: "Liquidation price", zh: "强平价" })}</dt>
            <dd className="font-bold text-amber-600">
              {preview.liqVne ? `${formatVne(preview.liqVne, lang)} (${side === 'long' ? '−' : '+'}${preview.liqDistancePct}%)` : tx({ vi: "Không có (1x)", en: "None (1x)", zh: "无 (1x)" })}
            </dd>
          </div>
          {(tpVne || slVne) && (
            <>
              <div className="flex justify-between gap-2 pt-1 border-t border-paper-200 dark:border-ink-800">
                <dt className="text-ink-500">{tx({ vi: "Lời nếu chạm TP", en: "Profit at TP", zh: "触及止盈收益" })}</dt>
                <dd className={`font-bold ${pnlCls(preview.pnlAtTpVne)}`}>{signed(preview.pnlAtTpVne)}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-ink-500">{tx({ vi: "Lỗ nếu chạm SL", en: "Loss at SL", zh: "触及止损亏损" })}</dt>
                <dd className={`font-bold ${pnlCls(preview.pnlAtSlVne)}`}>{signed(preview.pnlAtSlVne)}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-ink-500">{tx({ vi: "Tỷ lệ lời/rủi ro", en: "Reward/risk", zh: "盈亏比" })}</dt>
                <dd className={`font-bold ${preview.riskReward !== undefined && preview.riskReward < 1 ? 'text-amber-600' : ''}`}>
                  {preview.riskReward !== undefined ? `1 : ${preview.riskReward.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US')}` : '—'}
                </dd>
              </div>
            </>
          )}
          {extraPreview?.({ notionalVne: preview.notionalVne, qty: preview.qty, entryVne })}
        </dl>

        {marketBlocked && (
          <p className="flex gap-1 p-2 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-[10px] text-amber-800 dark:text-amber-300">
            <Info className="w-3 h-3 shrink-0 mt-px" />
            {marketBlockedReason}
          </p>
        )}

        {leverage === 5 && (
          <p className="flex gap-1 text-[10px] text-amber-700 dark:text-amber-400">
            <Info className="w-3 h-3 shrink-0 mt-px" />
            {tx({ vi: "Với 5x, giá chỉ cần đi ngược 18% là mất 90% ký quỹ. Nên luôn đặt cắt lỗ.", en: "At 5x an 18% adverse move costs 90% of margin. Always set a stop loss.", zh: "5 倍杠杆下，反向波动 18% 即损失 90% 保证金。请务必设置止损。" })}
          </p>
        )}

        <button
          type="submit"
          disabled={Boolean(marginError) || issues.length > 0 || marketBlocked}
          className={`w-full py-2.5 rounded-xl text-white font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
            side === 'long' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'
          }`}
        >
          {side === 'long' ? tx({ vi: "Mua / Long", en: "Buy / Long", zh: "买入 / 做多" }) : tx({ vi: "Bán / Short", en: "Sell / Short", zh: "卖出 / 做空" })} {base}
          {orderType === 'limit' ? ` @ ${formatVne(limitVne || markVne, lang)}` : ''}
        </button>
      </form>
    </section>
  );
};
