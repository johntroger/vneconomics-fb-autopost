import React, { useState } from 'react';
import { ArrowDown, ArrowUp, Layers, ListOrdered } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import {
  bookImbalancePct,
  formatQty,
  formatVne,
  type BookRow,
  type TerminalBook,
  type TerminalLang,
  type TerminalTrade,
} from './cryptoTerminalModel.ts';

interface Props {
  lang: TerminalLang;
  base: string;
  book: TerminalBook;
  trades: TerminalTrade[];
  lastPriceVne: number;
  lastDirection: 'up' | 'down' | 'flat';
  onPickPrice: (priceVne: number) => void;
}

const VISIBLE_LEVELS = 10;

export const CryptoOrderBook: React.FC<Props> = ({ lang, base, book, trades, lastPriceVne, lastDirection, onPickPrice }) => {
  const [tab, setTab] = useState<'book' | 'trades'>('book');
  const asks = book.asks.slice(-VISIBLE_LEVELS);
  const bids = book.bids.slice(0, VISIBLE_LEVELS);
  const maxCum = Math.max(asks[0]?.cumVne ?? 0, bids[bids.length - 1]?.cumVne ?? 0, 1);
  const imbalance = bookImbalancePct(book);
  const timeFmt = new Intl.DateTimeFormat(lang === 'vi' ? 'vi-VN' : lang === 'zh' ? 'zh-CN' : 'en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const row = (r: BookRow, side: 'ask' | 'bid', key: string) => (
    <button
      key={key}
      type="button"
      onClick={() => onPickPrice(r.priceVne)}
      title={tx({ vi: "Bấm để dùng giá này cho lệnh giới hạn", en: "Click to use this price for a limit order", zh: "点击以将此价格用于限价单" })}
      className="relative w-full grid grid-cols-3 gap-1 py-[3px] px-1.5 text-[11px] tabular-nums rounded hover:bg-paper-200/70 dark:hover:bg-ink-800/70"
    >
      <span
        aria-hidden
        className={`absolute inset-y-0 right-0 rounded ${side === 'ask' ? 'bg-rose-500/10' : 'bg-emerald-500/10'}`}
        style={{ width: `${Math.min(100, (r.cumVne / maxCum) * 100)}%` }}
      />
      <span className={`relative text-left font-semibold ${side === 'ask' ? 'text-rose-600' : 'text-emerald-600'}`}>
        {formatVne(r.priceVne, lang)}
      </span>
      <span className="relative text-right text-ink-700 dark:text-ink-200">{formatQty(r.qty, lang)}</span>
      <span className="relative text-right text-ink-500">{formatVne(r.cumVne, lang, 0)}</span>
    </button>
  );

  return (
    <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-3 sm:p-4 space-y-2.5 h-full">
      <div className="flex items-center justify-between gap-2">
        <div className="flex gap-1 p-0.5 rounded-lg bg-paper-200 dark:bg-ink-950 text-[11px] font-bold">
          <button
            type="button"
            onClick={() => setTab('book')}
            className={`px-2.5 py-1 rounded-md inline-flex items-center gap-1 ${tab === 'book' ? 'bg-white dark:bg-ink-800 shadow-sm text-[#146EBE]' : 'text-ink-500'}`}
          >
            <Layers className="w-3.5 h-3.5" /> {tx({ vi: "Sổ lệnh", en: "Order book", zh: "订单簿" })}
          </button>
          <button
            type="button"
            onClick={() => setTab('trades')}
            className={`px-2.5 py-1 rounded-md inline-flex items-center gap-1 ${tab === 'trades' ? 'bg-white dark:bg-ink-800 shadow-sm text-[#146EBE]' : 'text-ink-500'}`}
          >
            <ListOrdered className="w-3.5 h-3.5" /> {tx({ vi: "Khớp gần đây", en: "Recent trades", zh: "最新成交" })}
          </button>
        </div>
        <span
          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${book.source === 'binance' ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'}`}
          title={
            book.source === 'binance'
              ? tx({ vi: "Sổ lệnh thật của Binance, quy đổi sang VNE", en: "Real Binance order book converted to VNE", zh: "Binance 真实订单簿，已换算为 VNE" })
              : tx({ vi: "Không kết nối được Binance: đang dùng sổ lệnh tạo lập thị trường mô phỏng", en: "Binance unreachable: showing the simulated market-maker book", zh: "无法连接 Binance：显示模拟做市商订单簿" })
          }
        >
          {book.source === 'binance' ? 'Binance' : tx({ vi: "Mô phỏng", en: "Simulated", zh: "模拟" })}
        </span>
      </div>

      {tab === 'book' ? (
        <div className="space-y-0.5">
          <div className="grid grid-cols-3 gap-1 px-1.5 pb-1 text-[10px] text-ink-400 border-b border-paper-200 dark:border-ink-800">
            <span>{tx({ vi: "Giá (VNE)", en: "Price (VNE)", zh: "价格 (VNE)" })}</span>
            <span className="text-right">{tx({ vi: "Khối lượng", en: "Amount", zh: "数量" })} ({base})</span>
            <span className="text-right">{tx({ vi: "Cộng dồn", en: "Total", zh: "累计" })}</span>
          </div>
          {asks.map((r, i) => row(r, 'ask', `a${i}`))}
          <div className="flex items-center justify-between px-1.5 py-1.5 my-1 rounded-lg bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800">
            <span
              className={`text-base font-extrabold tabular-nums inline-flex items-center gap-1 ${
                lastDirection === 'up' ? 'text-emerald-600' : lastDirection === 'down' ? 'text-rose-600' : ''
              }`}
            >
              {formatVne(lastPriceVne, lang)}
              {lastDirection === 'up' && <ArrowUp className="w-4 h-4" />}
              {lastDirection === 'down' && <ArrowDown className="w-4 h-4" />}
            </span>
            <span className="text-[10px] text-ink-500 tabular-nums">
              Spread {book.spreadPct.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US', { maximumFractionDigits: 3 })}%
            </span>
          </div>
          {bids.map((r, i) => row(r, 'bid', `b${i}`))}
          <div className="pt-2 space-y-1">
            <div className="flex h-1.5 rounded-full overflow-hidden bg-rose-500/70">
              <div className="bg-emerald-500" style={{ width: `${imbalance}%` }} />
            </div>
            <div className="flex justify-between text-[10px] font-semibold tabular-nums">
              <span className="text-emerald-600">{tx({ vi: "Mua", en: "Bids", zh: "买" })} {imbalance}%</span>
              <span className="text-rose-600">{100 - imbalance}% {tx({ vi: "Bán", en: "Asks", zh: "卖" })}</span>
            </div>
          </div>
        </div>
      ) : trades.length === 0 ? (
        <p className="text-xs text-ink-500 py-8 text-center">
          {tx({ vi: "Đang chờ dữ liệu khớp lệnh từ Binance…", en: "Waiting for trades from Binance…", zh: "正在等待 Binance 成交数据…" })}
        </p>
      ) : (
        <div className="space-y-0.5 max-h-[520px] overflow-y-auto">
          <div className="grid grid-cols-3 gap-1 px-1.5 pb-1 text-[10px] text-ink-400 border-b border-paper-200 dark:border-ink-800">
            <span>{tx({ vi: "Giá (VNE)", en: "Price (VNE)", zh: "价格 (VNE)" })}</span>
            <span className="text-right">{tx({ vi: "Khối lượng", en: "Amount", zh: "数量" })} ({base})</span>
            <span className="text-right">{tx({ vi: "Giờ", en: "Time", zh: "时间" })}</span>
          </div>
          {trades.map((t) => (
            <div key={t.id} className="grid grid-cols-3 gap-1 py-[3px] px-1.5 text-[11px] tabular-nums">
              <span className={`font-semibold ${t.isSell ? 'text-rose-600' : 'text-emerald-600'}`}>{formatVne(t.priceVne, lang)}</span>
              <span className="text-right text-ink-700 dark:text-ink-200">{formatQty(t.qty, lang)}</span>
              <span className="text-right text-ink-500">{timeFmt.format(new Date(t.time))}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
