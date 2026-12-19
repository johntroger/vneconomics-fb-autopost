import React from 'react';
import { Search, Star } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import {
  FX_PAIRS,
  GROUPS,
  dealerBook,
  filterPairs,
  formatRate,
  pairLabelOf,
  pick,
  toPips,
  type FxGroup,
  type FxLang,
  type FxQuote,
} from './forexSimModel.ts';

interface Props {
  lang: FxLang;
  quotes: Record<string, FxQuote>;
  tradable: Record<string, boolean>;
  thin: boolean;
  minuteKey: number;
  selected: string;
  onSelect: (symbol: string) => void;
  favs: string[];
  onToggleFav: (symbol: string) => void;
  group: FxGroup | 'all' | 'fav';
  onGroup: (g: FxGroup | 'all' | 'fav') => void;
  query: string;
  onQuery: (q: string) => void;
}

const Spark: React.FC<{ values: number[]; up: boolean }> = ({ values, up }) => {
  if (values.length < 2) return <span className="text-ink-400">—</span>;
  const W = 72;
  const H = 22;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const d = values.map((v, i) => `${i ? 'L' : 'M'}${((i / (values.length - 1)) * W).toFixed(1)} ${(H - ((v - min) / span) * H).toFixed(1)}`).join(' ');
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-[72px] h-[22px]" aria-hidden>
      <path d={d} fill="none" stroke={up ? '#059669' : '#E11D48'} strokeWidth={1.5} />
    </svg>
  );
};

/** Two currency codes stacked like a dealer screen. */
export const PairMark: React.FC<{ base: string; quote: string; color: string }> = ({ base, quote, color }) => (
  <span className="relative inline-flex w-8 h-8 shrink-0" aria-hidden>
    <span className="absolute left-0 top-0 w-5 h-5 rounded-full grid place-items-center text-[8px] font-extrabold text-white" style={{ background: color }}>
      {base.slice(0, 2)}
    </span>
    <span className="absolute right-0 bottom-0 w-5 h-5 rounded-full grid place-items-center text-[8px] font-extrabold bg-ink-800 text-white dark:bg-paper-200 dark:text-ink-900 ring-2 ring-paper-50 dark:ring-ink-900">
      {quote.slice(0, 2)}
    </span>
  </span>
);

export const ForexBoard: React.FC<Props> = ({ lang, quotes, tradable, thin, minuteKey, selected, onSelect, favs, onToggleFav, group, onGroup, query, onQuery }) => {
  const list = filterPairs(FX_PAIRS, group, favs, query);
  const loc = lang === 'vi' ? 'vi-VN' : 'en-US';
  const tabs: Array<{ id: FxGroup | 'all' | 'fav'; label: string }> = [
    { id: 'all', label: tx({ vi: 'Tất cả', en: 'All', zh: '全部' }) },
    ...GROUPS.map((g) => ({ id: g.id, label: pick(g.label, lang) })),
    { id: 'fav', label: `★ ${favs.length}` },
  ];

  return (
    <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-2.5 sm:p-3 space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex gap-1 overflow-x-auto">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onGroup(t.id)}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap border ${
                group === t.id ? 'bg-teal-700 text-white border-teal-700' : 'border-paper-300 dark:border-ink-700 hover:border-teal-600'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <label className="relative flex-1 min-w-[150px] max-w-xs ml-auto">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            placeholder={tx({ vi: 'Tìm: EURUSD, yên, đồng…', en: 'Search: EURUSD, yen, dong…', zh: '搜索：EURUSD、日元、越南盾…' })}
            className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 text-xs"
          />
        </label>
      </div>

      <div className="max-h-[420px] overflow-auto rounded-xl border border-paper-200 dark:border-ink-800">
        <table className="w-full text-xs tabular-nums">
          <thead className="sticky top-0 z-10 bg-paper-100 dark:bg-ink-950 text-[10px] uppercase tracking-wide text-ink-500">
            <tr>
              <th className="py-2 pl-2 pr-1 text-left font-semibold">{tx({ vi: 'Cặp tiền', en: 'Pair', zh: '货币对' })}</th>
              <th className="py-2 px-1 text-right font-semibold">{tx({ vi: 'Bid (bạn bán)', en: 'Bid (you sell)', zh: '买价（您卖出）' })}</th>
              <th className="py-2 px-1 text-right font-semibold">{tx({ vi: 'Ask (bạn mua)', en: 'Ask (you buy)', zh: '卖价（您买入）' })}</th>
              <th className="py-2 px-1 text-right font-semibold hidden sm:table-cell">Spread</th>
              <th className="py-2 px-1 text-right font-semibold">±%</th>
              <th className="py-2 px-1 text-right font-semibold hidden md:table-cell">±pip</th>
              <th className="py-2 px-1 text-right font-semibold hidden lg:table-cell">{tx({ vi: 'Thấp – Cao', en: 'Low – High', zh: '最低 – 最高' })}</th>
              <th className="py-2 px-2 text-right font-semibold hidden xl:table-cell">{tx({ vi: 'Hôm nay', en: 'Today', zh: '今日' })}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-paper-200 dark:divide-ink-800">
            {list.length === 0 && (
              <tr>
                <td colSpan={8} className="py-6 text-center text-ink-500">
                  {tx({ vi: 'Không có cặp tiền nào khớp.', en: 'No matching pairs.', zh: '没有匹配的货币对。' })}
                </td>
              </tr>
            )}
            {list.map((x) => {
              const q = quotes[x.symbol];
              const active = x.symbol === selected;
              const fav = favs.includes(x.symbol);
              const book = q ? dealerBook(x, q.price, `${x.symbol}-${minuteKey}`, { thin, levels: 1 }) : null;
              const chg = q?.changePct ?? 0;
              const chgCls = chg > 0 ? 'text-emerald-600' : chg < 0 ? 'text-rose-600' : 'text-ink-500';
              const pips = q ? toPips(x, q.price - q.prev) : 0;
              return (
                <tr
                  key={x.symbol}
                  onClick={() => onSelect(x.symbol)}
                  className={`cursor-pointer ${active ? 'bg-teal-500/10' : 'hover:bg-paper-100 dark:hover:bg-ink-800/60'}`}
                >
                  <td className="py-1.5 pl-2 pr-1">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleFav(x.symbol);
                        }}
                        aria-label={fav ? tx({ vi: 'Bỏ theo dõi', en: 'Unpin', zh: '取消自选' }) : tx({ vi: 'Theo dõi', en: 'Pin', zh: '加入自选' })}
                        className="p-0.5 shrink-0"
                      >
                        <Star className={`w-3.5 h-3.5 ${fav ? 'fill-amber-400 text-amber-400' : 'text-ink-300 dark:text-ink-600'}`} />
                      </button>
                      <PairMark base={x.base} quote={x.quote} color={x.color} />
                      <div className="min-w-0">
                        <div className={`font-bold truncate ${active ? 'text-teal-700 dark:text-teal-300' : ''}`}>
                          {pairLabelOf(x)}
                          <span
                            className={`ml-1 inline-block w-1.5 h-1.5 rounded-full align-middle ${tradable[x.symbol] ? 'bg-emerald-500' : 'bg-ink-300 dark:bg-ink-600'}`}
                            title={tradable[x.symbol] ? tx({ vi: 'Đang giao dịch', en: 'Trading', zh: '交易中' }) : tx({ vi: 'Tạm dừng', en: 'Paused', zh: '暂停' })}
                          />
                        </div>
                        <div className="text-[10px] text-ink-500 truncate max-w-[150px] sm:max-w-none">{pick(x.name, lang)}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-1.5 px-1 text-right font-semibold text-rose-600">{book ? formatRate(book.bid, x.decimals, lang) : '—'}</td>
                  <td className="py-1.5 px-1 text-right font-semibold text-emerald-600">{book ? formatRate(book.ask, x.decimals, lang) : '—'}</td>
                  <td className="py-1.5 px-1 text-right text-ink-500 hidden sm:table-cell">{book ? book.spreadPips.toLocaleString(loc, { maximumFractionDigits: 1 }) : '—'}</td>
                  <td className={`py-1.5 px-1 text-right font-bold ${chgCls}`}>
                    {q ? `${chg > 0 ? '+' : ''}${chg.toLocaleString(loc, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%` : '—'}
                  </td>
                  <td className={`py-1.5 px-1 text-right hidden md:table-cell ${chgCls}`}>{q ? `${pips > 0 ? '+' : ''}${pips.toLocaleString(loc, { maximumFractionDigits: 1 })}` : '—'}</td>
                  <td className="py-1.5 px-1 text-right text-[11px] text-ink-600 dark:text-ink-300 hidden lg:table-cell whitespace-nowrap">
                    {q ? `${formatRate(q.low, x.decimals, lang)} – ${formatRate(q.high, x.decimals, lang)}` : '—'}
                  </td>
                  <td className="py-1.5 px-2 text-right hidden xl:table-cell">
                    <Spark values={q?.spark ?? []} up={chg >= 0} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
};
