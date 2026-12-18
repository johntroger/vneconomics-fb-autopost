import React from 'react';
import { Layers } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { TONE_CLASS, formatMoneyMn, formatVolume, priceTone } from '../../market/stock/stockModel.ts';
import { fmtPrice, type DepthQuote, type Level, type SimLang } from './stockSimModel.ts';

interface Props {
  lang: SimLang;
  quote: DepthQuote;
  onPickPrice: (price: number) => void;
}

/** Three best bids and offers coloured like a Vietnamese price board, plus the day's key figures. */
export const StockSimOrderBook: React.FC<Props> = ({ lang, quote, onPickPrice }) => {
  const asks = [...quote.asks].slice(0, 3).reverse();
  const bids = quote.bids.slice(0, 3);
  const maxVol = Math.max(1, ...quote.asks.map((l) => l[1]), ...quote.bids.map((l) => l[1]));
  const bidSum = quote.bids.reduce((s, l) => s + l[1], 0);
  const askSum = quote.asks.reduce((s, l) => s + l[1], 0);
  const bidPct = bidSum + askSum > 0 ? (bidSum / (bidSum + askSum)) * 100 : 50;
  const last = quote.p > 0 ? quote.p : quote.r;
  const hasBook = asks.length + bids.length > 0;
  const fNet = quote.fb - quote.fs;
  const lang2 = lang;

  const row = (l: Level, side: 'ask' | 'bid', key: string) => {
    const tone = priceTone(l[0], quote);
    return (
      <button
        key={key}
        type="button"
        onClick={() => onPickPrice(l[0])}
        title={tx({ vi: 'Bấm để dùng giá này cho lệnh LO', en: 'Click to use this price for an LO order', zh: '点击将此价格用于 LO 订单' })}
        className="relative w-full grid grid-cols-2 gap-2 py-1 px-2 text-xs tabular-nums rounded hover:bg-paper-200/70 dark:hover:bg-ink-800/70"
      >
        <span aria-hidden className={`absolute inset-y-0 right-0 rounded ${side === 'ask' ? 'bg-rose-500/10' : 'bg-emerald-500/10'}`} style={{ width: `${Math.min(100, (l[1] / maxVol) * 100)}%` }} />
        <span className={`relative text-left font-bold ${TONE_CLASS[tone]}`}>{fmtPrice(l[0], lang2)}</span>
        <span className="relative text-right text-ink-700 dark:text-ink-200">{formatVolume(l[1], lang2)}</span>
      </button>
    );
  };

  const stat = (label: string, value: React.ReactNode, cls = '') => (
    <div className="flex justify-between gap-2">
      <span className="text-ink-500">{label}</span>
      <span className={`font-semibold tabular-nums ${cls}`}>{value}</span>
    </div>
  );

  return (
    <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-3 space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-bold uppercase tracking-wider text-ink-600 dark:text-ink-300 inline-flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5" /> {tx({ vi: 'Sổ lệnh 3 bước giá', en: 'Order book (3 levels)', zh: '三档盘口' })}
        </h2>
        <span className="text-[10px] text-ink-500">{tx({ vi: 'Giá / KL', en: 'Price / Vol', zh: '价格 / 量' })}</span>
      </div>
      {hasBook ? (
        <div className="space-y-0.5">
          <div className="text-[10px] font-semibold text-rose-600 px-2">{tx({ vi: 'Dư bán', en: 'Offers', zh: '卖盘' })}</div>
          {asks.map((l, i) => row(l, 'ask', `a${i}`))}
          <div className={`my-1 px-2 py-1.5 rounded-lg bg-paper-100 dark:bg-ink-950 flex items-center justify-between text-sm font-extrabold tabular-nums ${TONE_CLASS[priceTone(last, quote)]}`}>
            <span>{fmtPrice(last, lang)}</span>
            <span className="text-[10px] font-semibold text-ink-500">
              {tx({ vi: 'Khớp gần nhất', en: 'Last match', zh: '最新成交' })}
              {quote.lastVol ? ` · ${formatVolume(quote.lastVol, lang)}` : ''}
            </span>
          </div>
          {bids.map((l, i) => row(l, 'bid', `b${i}`))}
          <div className="text-[10px] font-semibold text-emerald-600 px-2">{tx({ vi: 'Dư mua', en: 'Bids', zh: '买盘' })}</div>
          <div className="pt-1.5">
            <div className="h-1.5 rounded-full bg-rose-500/70 overflow-hidden">
              <div className="h-full bg-emerald-500" style={{ width: `${bidPct}%` }} />
            </div>
            <div className="mt-1 flex justify-between text-[10px] text-ink-500 tabular-nums">
              <span>{tx({ vi: 'Bên mua', en: 'Bids', zh: '买方' })} {Math.round(bidPct)}%</span>
              <span>{Math.round(100 - bidPct)}% {tx({ vi: 'Bên bán', en: 'Offers', zh: '卖方' })}</span>
            </div>
          </div>
        </div>
      ) : (
        <p className="text-xs text-ink-500 py-3 text-center">
          {tx({ vi: 'Sổ lệnh đang tải hoặc chưa có lệnh chờ (ngoài giờ giao dịch).', en: 'Order book loading, or no resting orders (outside trading hours).', zh: '盘口加载中，或暂无挂单（非交易时间）。' })}
        </p>
      )}
      <div className="border-t border-paper-200 dark:border-ink-800 pt-2 grid grid-cols-1 gap-1 text-[11px]">
        {stat(tx({ vi: 'Mở cửa', en: 'Open', zh: '开盘' }), fmtPrice(quote.o, lang), TONE_CLASS[priceTone(quote.o, quote)])}
        {stat(tx({ vi: 'Cao / Thấp', en: 'High / Low', zh: '最高 / 最低' }), (
          <>
            <span className={TONE_CLASS[priceTone(quote.h, quote)]}>{fmtPrice(quote.h, lang)}</span> / <span className={TONE_CLASS[priceTone(quote.l, quote)]}>{fmtPrice(quote.l, lang)}</span>
          </>
        ))}
        {stat(tx({ vi: 'Tổng KL', en: 'Volume', zh: '成交量' }), formatVolume(quote.vol, lang))}
        {stat(tx({ vi: 'Giá trị', en: 'Value', zh: '成交额' }), formatMoneyMn(quote.val, lang))}
        {stat(tx({ vi: 'NN mua − bán', en: 'Foreign net', zh: '外资净买' }), `${fNet >= 0 ? '+' : '−'}${formatMoneyMn(Math.abs(fNet), lang)}`, fNet >= 0 ? 'text-emerald-600' : 'text-rose-600')}
        {quote.room ? stat(tx({ vi: 'Room NN còn', en: 'Foreign room', zh: '外资剩余额度' }), formatVolume(quote.room, lang)) : null}
      </div>
    </section>
  );
};
