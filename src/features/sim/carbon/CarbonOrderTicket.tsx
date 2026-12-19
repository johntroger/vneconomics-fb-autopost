import React, { useEffect, useState } from 'react';
import { Layers, ShoppingCart, TriangleAlert } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { CARBON_FEE_RATE, VNE_PEG_VND, type OrderSide, type OrderType } from '../simExchangeService.ts';
import {
  leverageChoices,
  locOf,
  marginForTons,
  marketFill,
  supportsLimit,
  type CarbonBook,
  type CarbonInstrument,
  type CarbonLang,
} from './carbonSimModel.ts';

export interface CarbonOrderSubmit {
  side: OrderSide;
  orderType: OrderType;
  leverage: 1 | 2 | 5;
  marginVne: number;
  fillPrice: number;
  limitPrice?: number;
  tp?: number;
  sl?: number;
}

interface Props {
  lang: CarbonLang;
  c: CarbonInstrument;
  book: CarbonBook;
  balanceVne: number;
  picked: { price: number; nonce: number } | null;
  marketBlockedReason?: string;
  onSubmit: (o: CarbonOrderSubmit) => void;
}

const fmt = (v: number, lang: CarbonLang, d = 2) => v.toLocaleString(locOf(lang), { maximumFractionDigits: d });

export const CarbonOrderTicket: React.FC<Props> = ({ lang, c, book, balanceVne, picked, marketBlockedReason, onSubmit }) => {
  const [side, setSide] = useState<OrderSide>('long');
  const [orderType, setOrderType] = useState<OrderType>('market');
  const [leverage, setLeverage] = useState<1 | 2 | 5>(1);
  const [tons, setTons] = useState('1');
  const [limitPrice, setLimitPrice] = useState('');
  const [tp, setTp] = useState('');
  const [sl, setSl] = useState('');

  // Reset what the new instrument does not allow
  useEffect(() => {
    if (!c.canShort) setSide('long');
    if (!supportsLimit(c)) setOrderType('market');
    if (leverage > c.maxLeverage) setLeverage(1);
    setLimitPrice('');
    setTp('');
    setSl('');
    setTons(c.group === 'compliance' && c.currency !== 'VND' ? '0.1' : '1');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [c.symbol]);

  useEffect(() => {
    if (!picked || !supportsLimit(c)) return;
    setOrderType('limit');
    setLimitPrice(String(picked.price));
  }, [picked, c]);

  const t = Math.max(0, Number(tons) || 0);
  const fill = orderType === 'limit' ? Number(limitPrice) || 0 : marketFill(book, side);
  const margin = marginForTons(t, fill, leverage);
  const fee = margin * CARBON_FEE_RATE;
  const tooSmall = margin > 0 && margin < 10;
  const tooBig = margin > balanceVne;
  const blocked = orderType === 'market' && Boolean(marketBlockedReason);
  const quick = c.group === 'compliance' && c.currency !== 'VND' ? [0.05, 0.1, 0.5, 1] : [0.5, 1, 5, 10];

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!(margin >= 10) || tooBig || !(fill > 0)) return;
    onSubmit({
      side,
      orderType,
      leverage,
      marginVne: margin,
      fillPrice: marketFill(book, side),
      limitPrice: orderType === 'limit' ? fill : undefined,
      tp: Number(tp) > 0 ? Number(tp) : undefined,
      sl: Number(sl) > 0 ? Number(sl) : undefined,
    });
  };

  const input = 'w-full px-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 tabular-nums';

  return (
    <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-3 sm:p-4">
      <form onSubmit={submit} className="space-y-3 text-xs">
        <h2 className="font-bold text-sm flex items-center gap-1.5">
          <ShoppingCart className="w-4 h-4 text-emerald-600" />
          {tx({ vi: 'Đặt lệnh', en: 'Order', zh: '下单' })} {c.code}
        </h2>
        <div className={`grid ${c.canShort ? 'grid-cols-2' : 'grid-cols-1'} gap-1.5 p-1 rounded-xl bg-paper-200 dark:bg-ink-950`}>
          <button type="button" onClick={() => setSide('long')} className={`py-2 rounded-lg font-bold ${side === 'long' ? 'bg-emerald-600 text-white' : 'text-ink-600 dark:text-ink-300'}`}>
            {tx({ vi: 'Mua', en: 'Buy', zh: '买入' })} · {fmt(book.ask, lang)}
          </button>
          {c.canShort && (
            <button type="button" onClick={() => setSide('short')} className={`py-2 rounded-lg font-bold ${side === 'short' ? 'bg-rose-600 text-white' : 'text-ink-600 dark:text-ink-300'}`}>
              {tx({ vi: 'Bán khống', en: 'Sell short', zh: '做空' })} · {fmt(book.bid, lang)}
            </button>
          )}
        </div>
        {!c.canShort && (
          <p className="text-[11px] text-ink-500">
            {tx({ vi: 'Tín chỉ và hạn ngạch giao ngay chỉ mua được bằng tiền đủ (không bán khống, không đòn bẩy), giống sàn thật.', en: 'Spot credits and allowances are bought outright (no short selling, no leverage), as on real venues.', zh: '现货信用和配额只能全额买入（不可做空、不加杠杆），与真实平台一致。' })}
          </p>
        )}

        {(supportsLimit(c) || c.maxLeverage > 1) && (
          <div className="flex flex-wrap items-center justify-between gap-2">
            {supportsLimit(c) && (
              <div className="flex gap-1.5">
                {(['market', 'limit'] as OrderType[]).map((ot) => (
                  <button key={ot} type="button" onClick={() => setOrderType(ot)} className={`px-3 py-1 rounded-lg font-bold border ${orderType === ot ? 'bg-emerald-700 text-white border-emerald-700' : 'border-paper-300 dark:border-ink-700'}`}>
                    {ot === 'market' ? tx({ vi: 'Thị trường', en: 'Market', zh: '市价' }) : tx({ vi: 'Giới hạn', en: 'Limit', zh: '限价' })}
                  </button>
                ))}
              </div>
            )}
            {c.maxLeverage > 1 && (
              <div className="flex gap-1" role="group" aria-label={tx({ vi: 'Đòn bẩy', en: 'Leverage', zh: '杠杆' })}>
                {leverageChoices(c).map((lev) => (
                  <button key={lev} type="button" onClick={() => setLeverage(lev)} className={`px-2 py-1 rounded-lg font-bold border ${leverage === lev ? 'bg-amber-500 text-white border-amber-500' : 'border-paper-300 dark:border-ink-700'}`}>
                    {lev}x
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {orderType === 'limit' && (
          <label className="block">
            <span className="font-semibold block mb-1">{tx({ vi: 'Giá giới hạn (VNE/tấn)', en: 'Limit price (VNE/t)', zh: '限价（VNE/吨）' })}</span>
            <input type="number" step="any" min="0" value={limitPrice} onChange={(e) => setLimitPrice(e.target.value)} placeholder={String(side === 'long' ? book.bid : book.ask)} className={input} />
          </label>
        )}

        <label className="block">
          <span className="font-semibold block mb-1">{tx({ vi: 'Khối lượng (tấn CO2e)', en: 'Quantity (tCO2e)', zh: '数量（吨二氧化碳当量）' })}</span>
          <input type="number" step="0.01" min="0" value={tons} onChange={(e) => setTons(e.target.value)} className={input} />
        </label>
        <div className="flex gap-1.5">
          {quick.map((v) => (
            <button key={v} type="button" onClick={() => setTons(String(v))} className="flex-1 py-1 rounded-lg border border-paper-300 dark:border-ink-700 font-semibold hover:border-emerald-600">
              {fmt(v, lang)} t
            </button>
          ))}
        </div>

        {c.kind !== 'reference' && (
          <div className="grid grid-cols-2 gap-2">
            <label className="block">
              <span className="font-semibold block mb-1 text-emerald-700 dark:text-emerald-400">{tx({ vi: 'Chốt lời (VNE)', en: 'Take profit (VNE)', zh: '止盈（VNE）' })}</span>
              <input type="number" step="any" value={tp} onChange={(e) => setTp(e.target.value)} className={input} />
            </label>
            <label className="block">
              <span className="font-semibold block mb-1 text-rose-700 dark:text-rose-400">{tx({ vi: 'Cắt lỗ (VNE)', en: 'Stop loss (VNE)', zh: '止损（VNE）' })}</span>
              <input type="number" step="any" value={sl} onChange={(e) => setSl(e.target.value)} className={input} />
            </label>
          </div>
        )}

        <div className="p-2.5 rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800 space-y-1 tabular-nums">
          {[
            [tx({ vi: 'Giá khớp dự kiến', en: 'Expected fill', zh: '预计成交价' }), fill > 0 ? `${fmt(fill, lang)} VNE/t ≈ ${Math.round(fill * VNE_PEG_VND).toLocaleString(locOf(lang))} ₫` : '—'],
            [tx({ vi: 'Giá trị lệnh', en: 'Notional', zh: '名义价值' }), `${fmt(t * fill, lang)} VNE`],
            [tx({ vi: 'Ký quỹ / thanh toán', en: 'Margin / payment', zh: '保证金 / 支付' }), `${fmt(margin, lang, 0)} VNE`],
            [tx({ vi: 'Phí 0,05%', en: 'Fee 0.05%', zh: '手续费 0.05%' }), `${fmt(fee, lang)} VNE`],
            [tx({ vi: 'Số dư khả dụng', en: 'Available', zh: '可用余额' }), `${fmt(balanceVne, lang, 0)} VNE`],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-2">
              <span className="text-ink-500">{k}</span>
              <span className="font-semibold">{v}</span>
            </div>
          ))}
        </div>

        {(tooSmall || tooBig || blocked) && (
          <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-amber-800 dark:text-amber-200 text-[11px] flex gap-1.5">
            <TriangleAlert className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            <span>
              {blocked
                ? marketBlockedReason
                : tooSmall
                  ? tx({ vi: 'Lệnh tối thiểu 10 VNE: tăng khối lượng.', en: 'Minimum order is 10 VNE: increase the quantity.', zh: '最低订单 10 VNE：请增加数量。' })
                  : tx({ vi: 'Không đủ VNE cho lệnh này.', en: 'Not enough VNE for this order.', zh: 'VNE 不足。' })}
            </span>
          </div>
        )}

        <button
          type="submit"
          disabled={!(margin >= 10) || tooBig || !(fill > 0) || blocked}
          className={`w-full py-2.5 rounded-xl font-bold text-white disabled:opacity-50 ${side === 'long' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'}`}
        >
          {side === 'long' ? tx({ vi: 'Mua', en: 'Buy', zh: '买入' }) : tx({ vi: 'Bán khống', en: 'Sell short', zh: '做空' })} {fmt(t, lang)} t {c.code}
        </button>
      </form>
    </section>
  );
};

interface BookProps {
  lang: CarbonLang;
  c: CarbonInstrument;
  book: CarbonBook;
  onPick: (price: number) => void;
}

/** Illustrative dealer book in VNE/tCO2e. */
export const CarbonBookPanel: React.FC<BookProps> = ({ lang, c, book, onPick }) => {
  const max = Math.max(...book.asks.map((a) => a.tons), ...book.bids.map((b) => b.tons), 1);
  const row = (price: number, size: number, kind: 'ask' | 'bid', i: number) => (
    <button
      key={`${kind}-${i}`}
      type="button"
      onClick={() => onPick(price)}
      disabled={c.kind === 'reference'}
      className={`relative w-full flex justify-between py-1 px-1.5 rounded text-xs tabular-nums font-semibold ${kind === 'ask' ? 'text-rose-600 hover:bg-rose-500/10' : 'text-emerald-600 hover:bg-emerald-500/10'} disabled:hover:bg-transparent disabled:cursor-default`}
    >
      <span className={`absolute inset-y-0 right-0 rounded ${kind === 'ask' ? 'bg-rose-500/10' : 'bg-emerald-500/10'}`} style={{ width: `${(size / max) * 100}%` }} />
      <span className="relative">{fmt(price, lang)}</span>
      <span className="relative text-ink-600 dark:text-ink-300">{size.toLocaleString(locOf(lang))} t</span>
    </button>
  );
  return (
    <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-3 sm:p-4 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-bold text-xs uppercase tracking-wider text-ink-500 flex items-center gap-1.5">
          <Layers className="w-4 h-4 text-emerald-600" />
          {tx({ vi: 'Sổ lệnh minh họa', en: 'Illustrative book', zh: '示意订单簿' })}
        </h2>
        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 tabular-nums">
          {tx({ vi: 'Chênh lệch', en: 'Spread', zh: '价差' })} {book.spreadPct.toLocaleString(locOf(lang))}%
        </span>
      </div>
      <div className="flex justify-between text-[10px] text-ink-400 px-1.5">
        <span>{tx({ vi: 'Giá (VNE/tấn)', en: 'Price (VNE/t)', zh: '价格（VNE/吨）' })}</span>
        <span>{tx({ vi: 'Khối lượng', en: 'Size', zh: '数量' })}</span>
      </div>
      <div className="space-y-0.5">{[...book.asks].reverse().map((a, i) => row(a.price, a.tons, 'ask', i))}</div>
      <div className="py-1.5 text-center font-extrabold text-sm bg-paper-100 dark:bg-ink-950 rounded-lg border border-paper-200 dark:border-ink-800 tabular-nums">
        {fmt((book.bid + book.ask) / 2, lang)} VNE
      </div>
      <div className="space-y-0.5">{book.bids.map((b, i) => row(b.price, b.tons, 'bid', i))}</div>
      <p className="text-[10px] text-ink-500">
        {c.group === 'voluntary'
          ? tx({ vi: 'Tín chỉ tự nguyện giao dịch chủ yếu qua môi giới, ít minh bạch, nên chênh lệch mua–bán rộng (6–15%).', en: 'Voluntary credits trade mostly through brokers with little transparency, so bid–ask spreads are wide (6–15%).', zh: '自愿信用主要通过经纪商交易，透明度低，因此买卖价差较大（6–15%）。' })
          : c.symbol === 'CO2:VN25'
            ? tx({ vi: 'Sàn HNX mới có hai giao dịch nên chênh lệch được đặt rộng (6%) để phản ánh thanh khoản rất thấp.', en: 'HNX has seen only two trades, so the spread is set wide (6%) to reflect very thin liquidity.', zh: 'HNX 仅有两笔成交，因此价差设得较宽（6%）以反映极低的流动性。' })
            : tx({ vi: 'Khối lượng các mức giá là minh họa, không phải sổ lệnh thật của sàn.', en: 'Level sizes are illustrative, not the exchange’s real book.', zh: '各档数量仅为示意，并非交易所真实订单簿。' })}
      </p>
    </section>
  );
};
