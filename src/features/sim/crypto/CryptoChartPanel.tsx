import React, { useMemo, useState } from 'react';
import { AreaChart, CandlestickChart } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { formatVne, type TerminalBook, type TerminalLang } from './cryptoTerminalModel.ts';

interface Props {
  lang: TerminalLang;
  pairLabel: string;
  tvSymbol: string;
  isDark: boolean;
  book: TerminalBook;
}

const INTERVALS: Array<{ id: string; label: string }> = [
  { id: '15', label: '15m' },
  { id: '60', label: '1H' },
  { id: '240', label: '4H' },
  { id: 'D', label: '1D' },
  { id: 'W', label: '1W' },
];

/** Cumulative depth chart drawn from the visible order book (bids left, asks right). */
const DepthChart: React.FC<{ book: TerminalBook; lang: TerminalLang }> = ({ book, lang }) => {
  const W = 600;
  const H = 300;
  const PAD = 28;
  const shape = useMemo(() => {
    const bids = [...book.bids].reverse(); // lowest price first, cumulative descending toward mid
    const asks = [...book.asks].reverse(); // best ask first
    if (bids.length === 0 || asks.length === 0) return null;
    const minP = bids[0].priceVne;
    const maxP = asks[asks.length - 1].priceVne;
    const maxCum = Math.max(bids[0].cumVne, asks[asks.length - 1].cumVne, 1);
    const x = (p: number) => PAD + ((p - minP) / Math.max(maxP - minP, 1e-9)) * (W - PAD * 2);
    const y = (c: number) => H - PAD - (c / maxCum) * (H - PAD * 2);
    let bidPath = `M ${x(minP)} ${H - PAD}`;
    for (const r of bids) bidPath += ` L ${x(r.priceVne)} ${y(r.cumVne)}`;
    bidPath += ` L ${x(book.bestBidVne)} ${H - PAD} Z`;
    let askPath = `M ${x(book.bestAskVne)} ${H - PAD}`;
    for (const r of asks) askPath += ` L ${x(r.priceVne)} ${y(r.cumVne)}`;
    askPath += ` L ${x(maxP)} ${H - PAD} Z`;
    return { bidPath, askPath, minP, maxP, maxCum, midX: x(book.midVne) };
  }, [book]);

  if (!shape) return null;
  return (
    <div className="w-full h-[430px] rounded-xl border border-paper-200 dark:border-ink-800 p-2 flex flex-col">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full flex-1" role="img" aria-label={tx({ vi: "Biểu đồ độ sâu thị trường", en: "Market depth chart", zh: "市场深度图" })}>
        <line x1={PAD} y1={H - PAD} x2={W - PAD} y2={H - PAD} stroke="currentColor" strokeOpacity={0.2} />
        <path d={shape.bidPath} fill="rgb(16 185 129 / 0.25)" stroke="rgb(5 150 105)" strokeWidth={1.5} />
        <path d={shape.askPath} fill="rgb(244 63 94 / 0.22)" stroke="rgb(225 29 72)" strokeWidth={1.5} />
        <line x1={shape.midX} y1={PAD / 2} x2={shape.midX} y2={H - PAD} stroke="currentColor" strokeOpacity={0.35} strokeDasharray="4 4" />
        <text x={PAD} y={H - 8} fontSize={11} fill="currentColor" opacity={0.6}>{formatVne(shape.minP, lang)}</text>
        <text x={shape.midX} y={H - 8} fontSize={11} textAnchor="middle" fill="currentColor" fontWeight={700}>{formatVne(book.midVne, lang)}</text>
        <text x={W - PAD} y={H - 8} fontSize={11} textAnchor="end" fill="currentColor" opacity={0.6}>{formatVne(shape.maxP, lang)}</text>
        <text x={PAD} y={PAD / 2 + 4} fontSize={11} fill="currentColor" opacity={0.6}>
          {formatVne(shape.maxCum, lang, 0)} VNE
        </text>
      </svg>
      <p className="text-[11px] text-ink-500 px-1">
        {tx({ vi: "Vùng xanh: tổng lệnh mua cộng dồn khi giá giảm; vùng đỏ: tổng lệnh bán cộng dồn khi giá tăng. Bên nào dày hơn là bên đang có “tường” thanh khoản.", en: "Green: cumulative bids as price falls; red: cumulative asks as price rises. The thicker side holds the liquidity “wall”.", zh: "绿色：价格下跌方向的累计买单；红色：价格上涨方向的累计卖单。更厚的一侧即流动性“墙”。" })}
      </p>
    </div>
  );
};

export const CryptoChartPanel: React.FC<Props> = ({ lang, pairLabel, tvSymbol, isDark, book }) => {
  const [view, setView] = useState<'chart' | 'depth'>('chart');
  const [tvInterval, setTvInterval] = useState('60');
  const locale = lang === 'vi' ? 'vi_VN' : lang === 'zh' ? 'zh_CN' : 'en';
  const src = `https://s.tradingview.com/widgetembed/?symbol=${encodeURIComponent(tvSymbol)}&interval=${tvInterval}&theme=${isDark ? 'dark' : 'light'}&style=1&locale=${locale}&hide_side_toolbar=0&withdateranges=1&studies=${encodeURIComponent('Volume@tv-basicstudies')}`;

  return (
    <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-3 sm:p-4 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold">
        <div className="flex gap-1 p-0.5 rounded-lg bg-paper-200 dark:bg-ink-950">
          <button
            type="button"
            onClick={() => setView('chart')}
            className={`px-2.5 py-1 rounded-md inline-flex items-center gap-1 ${view === 'chart' ? 'bg-white dark:bg-ink-800 shadow-sm text-[#146EBE]' : 'text-ink-500'}`}
          >
            <CandlestickChart className="w-3.5 h-3.5" /> {tx({ vi: "Biểu đồ nến", en: "Candles", zh: "K 线图" })}
          </button>
          <button
            type="button"
            onClick={() => setView('depth')}
            className={`px-2.5 py-1 rounded-md inline-flex items-center gap-1 ${view === 'depth' ? 'bg-white dark:bg-ink-800 shadow-sm text-[#146EBE]' : 'text-ink-500'}`}
          >
            <AreaChart className="w-3.5 h-3.5" /> {tx({ vi: "Độ sâu", en: "Depth", zh: "深度" })}
          </button>
        </div>
        {view === 'chart' && (
          <div className="flex gap-1">
            {INTERVALS.map((iv) => (
              <button
                key={iv.id}
                type="button"
                onClick={() => setTvInterval(iv.id)}
                className={`px-2 py-1 rounded-md border ${tvInterval === iv.id ? 'bg-[#146EBE] text-white border-[#146EBE]' : 'border-paper-300 dark:border-ink-700 text-ink-600 dark:text-ink-300'}`}
              >
                {iv.label}
              </button>
            ))}
          </div>
        )}
      </div>
      {view === 'chart' ? (
        <iframe
          key={`${tvSymbol}-${tvInterval}-${isDark}`}
          title={`TradingView ${pairLabel}`}
          src={src}
          className="w-full h-[360px] sm:h-[430px] rounded-xl border border-paper-200 dark:border-ink-800 bg-white dark:bg-ink-950"
          loading="lazy"
        />
      ) : (
        <DepthChart book={book} lang={lang} />
      )}
      <p className="text-[10px] text-ink-500">
        {tx({ vi: "Biểu đồ nến hiển thị theo USDT (TradingView); giá trên sàn mô phỏng quy đổi sang VNE.", en: "Candles are quoted in USDT (TradingView); simulator prices are converted to VNE.", zh: "K 线以 USDT 计价（TradingView）；模拟交易所价格已换算为 VNE。" })}
      </p>
    </section>
  );
};
