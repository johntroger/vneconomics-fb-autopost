import React from 'react';
import { Search, Star } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import {
  COMMODITY_CONTRACTS,
  GROUPS,
  contractCode,
  filterContracts,
  formatUsd,
  pick,
  usdToVne,
  type CommodityGroup,
  type CommodityLang,
  type CommodityQuote,
} from './commoditySimModel.ts';
import { formatVne } from '../crypto/cryptoTerminalModel.ts';

interface Props {
  lang: CommodityLang;
  quotes: Record<string, CommodityQuote>;
  usdVnd: number;
  openMap: Record<string, boolean>;
  selected: string;
  onSelect: (symbol: string) => void;
  favs: string[];
  onToggleFav: (symbol: string) => void;
  group: CommodityGroup | 'all' | 'fav';
  onGroup: (g: CommodityGroup | 'all' | 'fav') => void;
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

export const CommodityBoard: React.FC<Props> = ({ lang, quotes, usdVnd, openMap, selected, onSelect, favs, onToggleFav, group, onGroup, query, onQuery }) => {
  const list = filterContracts(COMMODITY_CONTRACTS, group, favs, query);
  const num = (v: number) => v.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US', { maximumFractionDigits: 0 });
  const tabs: Array<{ id: CommodityGroup | 'all' | 'fav'; label: string }> = [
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
                group === t.id ? 'bg-amber-600 text-white border-amber-600' : 'border-paper-300 dark:border-ink-700 hover:border-amber-500'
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
            placeholder={tx({ vi: 'Tìm: vàng, cà phê, ZC…', en: 'Search: gold, coffee, ZC…', zh: '搜索：黄金、咖啡、ZC…' })}
            className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 text-xs"
          />
        </label>
      </div>

      <div className="max-h-[420px] overflow-auto rounded-xl border border-paper-200 dark:border-ink-800">
        <table className="w-full text-xs tabular-nums">
          <thead className="sticky top-0 z-10 bg-paper-100 dark:bg-ink-950 text-[10px] uppercase tracking-wide text-ink-500">
            <tr>
              <th className="py-2 pl-2 pr-1 text-left font-semibold">{tx({ vi: 'Hàng hóa', en: 'Contract', zh: '合约' })}</th>
              <th className="py-2 px-1 text-right font-semibold">{tx({ vi: 'Giá USD', en: 'USD price', zh: '美元价格' })}</th>
              <th className="py-2 px-1 text-right font-semibold hidden sm:table-cell">{tx({ vi: 'Giá VNE', en: 'VNE price', zh: 'VNE 价格' })}</th>
              <th className="py-2 px-1 text-right font-semibold">±%</th>
              <th className="py-2 px-1 text-right font-semibold hidden lg:table-cell">{tx({ vi: 'Thấp – Cao', en: 'Low – High', zh: '最低 – 最高' })}</th>
              <th className="py-2 px-1 text-right font-semibold hidden md:table-cell">{tx({ vi: 'KL (HĐ)', en: 'Vol (lots)', zh: '成交量（手）' })}</th>
              <th className="py-2 px-1 text-center font-semibold hidden md:table-cell">{tx({ vi: 'Phiên', en: 'Session', zh: '交易时段' })}</th>
              <th className="py-2 px-2 text-right font-semibold hidden xl:table-cell">{tx({ vi: 'Hôm nay', en: 'Today', zh: '今日' })}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-paper-200 dark:divide-ink-800">
            {list.length === 0 && (
              <tr>
                <td colSpan={8} className="py-6 text-center text-ink-500">
                  {tx({ vi: 'Không có hợp đồng nào khớp.', en: 'No matching contracts.', zh: '没有匹配的合约。' })}
                </td>
              </tr>
            )}
            {list.map((c) => {
              const q = quotes[c.symbol];
              const active = c.symbol === selected;
              const fav = favs.includes(c.symbol);
              const open = openMap[c.symbol];
              const chg = q?.changePct ?? 0;
              const chgCls = chg > 0 ? 'text-emerald-600' : chg < 0 ? 'text-rose-600' : 'text-ink-500';
              return (
                <tr
                  key={c.symbol}
                  onClick={() => onSelect(c.symbol)}
                  className={`cursor-pointer ${active ? 'bg-amber-500/10' : 'hover:bg-paper-100 dark:hover:bg-ink-800/60'}`}
                >
                  <td className="py-1.5 pl-2 pr-1">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleFav(c.symbol);
                        }}
                        aria-label={fav ? tx({ vi: 'Bỏ theo dõi', en: 'Unpin', zh: '取消自选' }) : tx({ vi: 'Theo dõi', en: 'Pin', zh: '加入自选' })}
                        className="p-0.5 shrink-0"
                      >
                        <Star className={`w-3.5 h-3.5 ${fav ? 'fill-amber-400 text-amber-400' : 'text-ink-300 dark:text-ink-600'}`} />
                      </button>
                      <span className="w-1.5 h-6 rounded-full shrink-0" style={{ background: c.color }} aria-hidden />
                      <div className="min-w-0">
                        <div className={`font-bold truncate ${active ? 'text-amber-700 dark:text-amber-300' : ''}`}>{pick(c.name, lang)}</div>
                        <div className="text-[10px] text-ink-500 truncate">
                          {contractCode(c.root, q?.contract ?? null)} · {c.exchange}
                          <span className={`md:hidden ml-1 inline-block w-1.5 h-1.5 rounded-full align-middle ${open ? 'bg-emerald-500' : 'bg-ink-300 dark:bg-ink-600'}`} />
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-1.5 px-1 text-right">
                    <div className="font-semibold">{q ? formatUsd(q.priceUsd, c.decimals, lang) : '—'}</div>
                    <div className="text-[10px] text-ink-500">{pick(c.unit, lang)}</div>
                  </td>
                  <td className="py-1.5 px-1 text-right font-semibold hidden sm:table-cell">{q ? formatVne(usdToVne(q.priceUsd, usdVnd), lang) : '—'}</td>
                  <td className={`py-1.5 px-1 text-right font-bold ${chgCls}`}>
                    {q ? `${chg > 0 ? '+' : ''}${chg.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%` : '—'}
                  </td>
                  <td className="py-1.5 px-1 text-right text-[11px] text-ink-600 dark:text-ink-300 hidden lg:table-cell whitespace-nowrap">
                    {q ? `${formatUsd(q.lowUsd, c.decimals, lang)} – ${formatUsd(q.highUsd, c.decimals, lang)}` : '—'}
                  </td>
                  <td className="py-1.5 px-1 text-right text-ink-600 dark:text-ink-300 hidden md:table-cell">{q && q.volume > 0 ? num(q.volume) : '—'}</td>
                  <td className="py-1.5 px-1 text-center hidden md:table-cell">
                    <span
                      className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                        open ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' : 'bg-paper-200 dark:bg-ink-800 text-ink-500'
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${open ? 'bg-emerald-500' : 'bg-ink-400'}`} />
                      {open ? tx({ vi: 'Mở', en: 'Open', zh: '开市' }) : tx({ vi: 'Đóng', en: 'Closed', zh: '休市' })}
                    </span>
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
