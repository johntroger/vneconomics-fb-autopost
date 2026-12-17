import React, { useEffect, useMemo, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Calculator, Coins, Info, LineChart, Scale } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import type { GoldItemGroup, MarketBundle } from '../marketFeedService.ts';
import { GOLD_CHART_COLORS, GoldHistoryChart } from './GoldHistoryChart.tsx';
import { buildGoldFaq, type GoldFaqItem } from './goldContent.ts';
import { fetchGoldHistory } from './goldHistoryService.ts';
import {
  computeRangeStats,
  findBoardItem,
  formatMillions,
  formatSignedThousands,
  formatThousands,
  type GoldHistory,
  type GoldLang,
  type GoldRangeDays,
  type GoldUnit,
  groupLabel,
  localizeGoldName,
  pct,
  perUnit,
  previousDayPoint,
  worldVndPerTael,
} from './goldModel.ts';

interface Props {
  bundle: MarketBundle;
  lang: GoldLang;
  faq: GoldFaqItem[];
}

const ROW_PREVIEW = 6;
const card = 'rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900';

function Delta({ value, lang, suffix }: { value: number; lang: GoldLang; suffix?: string }) {
  if (!Number.isFinite(value) || Math.round(value / 1000) === 0) {
    return <span className="text-ink-400">{tx({ vi: 'Không đổi so với hôm qua', en: 'Unchanged vs yesterday', zh: '较昨日持平' })}</span>;
  }
  const up = value > 0;
  const Icon = up ? ArrowUpRight : ArrowDownRight;
  return (
    <span className={`inline-flex items-center gap-0.5 font-semibold ${up ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
      <Icon className="w-3.5 h-3.5" />
      {formatSignedThousands(value, lang)}
      {suffix ? <span className="font-normal text-ink-500 ml-1">{suffix}</span> : null}
    </span>
  );
}

export const GoldPriceSection: React.FC<Props> = ({ bundle, lang, faq }) => {
  const gold = bundle.gold;
  const brands = useMemo(() => (gold.brands || []).filter((b) => b.items.length > 0), [gold.brands]);
  const [brandId, setBrandId] = useState<string>('sjc');
  const [group, setGroup] = useState<'all' | GoldItemGroup>('all');
  const [expanded, setExpanded] = useState(false);
  const [unit, setUnit] = useState<GoldUnit>('luong');
  const [days, setDays] = useState<GoldRangeDays>(30);
  const [showBuy, setShowBuy] = useState(false);
  const [showRing, setShowRing] = useState(false);
  const [history, setHistory] = useState<GoldHistory | null>(null);
  const [historyState, setHistoryState] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [week, setWeek] = useState<GoldHistory | null>(null);

  useEffect(() => {
    let alive = true;
    setHistoryState('loading');
    void fetchGoldHistory(days).then((h) => {
      if (!alive) return;
      setHistory(h);
      setHistoryState(h ? 'ready' : 'failed');
    });
    return () => {
      alive = false;
    };
  }, [days]);

  // 7-day history powers the day-over-day change on the headline cards
  useEffect(() => {
    let alive = true;
    void fetchGoldHistory(7).then((h) => {
      if (alive) setWeek(h);
    });
    return () => {
      alive = false;
    };
  }, []);

  const activeBrand = brands.find((b) => b.id === brandId) || brands[0];
  const sjcBar = findBoardItem(brands, 'sjc', 'bar');
  const sjcRing = findBoardItem(brands, 'sjc', 'ring') || findBoardItem(brands, 'pnj', 'ring');

  const live = Boolean(gold.domesticLive && sjcBar);
  const barSell = sjcBar?.sellVnd || gold.sjcReferenceSellVnd;
  const barBuy = sjcBar?.buyVnd || gold.sjcReferenceBuyVnd || 0;
  const ringSell = sjcRing?.sellVnd || gold.ringSellVnd || 0;
  const ringBuy = sjcRing?.buyVnd || gold.ringBuyVnd || 0;
  const worldVnd = worldVndPerTael(gold.xauUsd, gold.usdVnd || bundle.forex.usdVnd) || gold.globalVndPerTael;
  const premium = barSell - worldVnd;
  const premiumPct = pct(premium, worldVnd);
  const ringPremium = ringSell > 0 ? ringSell - worldVnd : 0;

  const nowTs = Math.floor(Date.now() / 1000);
  const prevBar = week ? previousDayPoint(week.sjcBar, nowTs) : null;
  const prevRing = week ? previousDayPoint(week.sjcRing, nowTs) : null;
  const barChange = prevBar ? barSell - prevBar.sell : sjcBar?.sellChangeVnd || 0;
  const ringChange = prevRing && ringSell ? ringSell - prevRing.sell : sjcRing?.sellChangeVnd || 0;

  const rows = useMemo(() => {
    const items = activeBrand?.items || [];
    return group === 'all' ? items : items.filter((it) => it.group === group);
  }, [activeBrand, group]);
  const groupsAvailable = useMemo(() => {
    const set = new Set((activeBrand?.items || []).map((it) => it.group));
    return (['bar', 'ring', 'jewelry'] as GoldItemGroup[]).filter((g) => set.has(g));
  }, [activeBrand]);

  const stats = useMemo(() => (history ? computeRangeStats(history.sjcBar, history.world) : null), [history]);

  // World-gold converter
  const [convUsd, setConvUsd] = useState<number | ''>('');
  const [convFx, setConvFx] = useState<number | ''>('');
  const convXau = convUsd === '' ? gold.xauUsd : convUsd;
  const convRate = convFx === '' ? gold.usdVnd || bundle.forex.usdVnd : convFx;
  const convTael = worldVndPerTael(Number(convXau), Number(convRate));

  const unitLabel = unit === 'luong'
    ? tx({ vi: 'nghìn đồng/lượng', en: 'thousand VND per tael', zh: '千越南盾/两' })
    : tx({ vi: 'nghìn đồng/chỉ', en: 'thousand VND per chi', zh: '千越南盾/钱' });
  const perTaelShort = tx({ vi: '/lượng', en: '/tael', zh: '/两' });
  const updatedLabel = activeBrand?.updatedAt || '';

  const rangeLabel = (d: GoldRangeDays) =>
    d === 7
      ? tx({ vi: '7 ngày', en: '7D', zh: '7天' })
      : d === 30
        ? tx({ vi: '1 tháng', en: '1M', zh: '1个月' })
        : d === 90
          ? tx({ vi: '3 tháng', en: '3M', zh: '3个月' })
          : tx({ vi: '1 năm', en: '1Y', zh: '1年' });

  return (
    <div className="space-y-6">
      {/* 1. Headline cards */}
      <div className="grid grid-cols-2 2xl:grid-cols-4 gap-3 sm:gap-4">
        <div className="col-span-2 sm:col-span-1 p-4 sm:p-5 rounded-2xl border border-amber-300/70 dark:border-amber-800 bg-gradient-to-br from-amber-50 to-paper-50 dark:from-amber-950/30 dark:to-ink-900 space-y-1.5">
          <div className="text-xs font-semibold text-amber-800 dark:text-amber-300">
            {tx({ vi: 'Vàng miếng SJC', en: 'SJC gold bar', zh: 'SJC 金条' })}
            {!live && (
              <span className="ml-1.5 px-1.5 py-0.5 rounded bg-paper-200 dark:bg-ink-800 text-[10px] text-ink-600 dark:text-ink-300">
                {tx({ vi: 'ước tính', en: 'estimate', zh: '估算' })}
              </span>
            )}
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="whitespace-nowrap text-2xl sm:text-[1.7rem] font-bold tabular-nums text-ink-950 dark:text-paper-50">{formatMillions(barSell, lang)}</span>
            <span className="text-[11px] text-ink-500">{perTaelShort}</span>
          </div>
          <div className="text-xs text-ink-600 dark:text-ink-300 tabular-nums">
            {tx({ vi: 'Mua vào', en: 'Buy', zh: '买入' })} <strong>{barBuy ? formatMillions(barBuy, lang) : '—'}</strong>
          </div>
          <div className="text-[11px] tabular-nums"><Delta value={barChange} lang={lang} suffix={tx({ vi: 'nghìn đ', en: 'k VND', zh: '千' })} /></div>
        </div>

        <div className={`${card} p-4 sm:p-5 space-y-1.5`}>
          <div className="text-xs font-semibold text-ink-600 dark:text-ink-300">{tx({ vi: 'Nhẫn trơn 9999', en: '9999 plain ring', zh: '9999 素金戒指' })}</div>
          <div className="flex items-baseline gap-1">
            <span className="whitespace-nowrap text-xl sm:text-2xl font-bold tabular-nums">{ringSell ? formatMillions(ringSell, lang) : '—'}</span>
          </div>
          <div className="text-xs text-ink-500 tabular-nums">
            {tx({ vi: 'Mua', en: 'Buy', zh: '买入' })} {ringBuy ? formatMillions(ringBuy, lang) : '—'}
          </div>
          <div className="text-[11px] tabular-nums"><Delta value={ringChange} lang={lang} /></div>
        </div>

        <div className={`${card} p-4 sm:p-5 space-y-1.5`}>
          <div className="text-xs font-semibold text-ink-600 dark:text-ink-300">{tx({ vi: 'Thế giới XAU/USD', en: 'World XAU/USD', zh: '国际 XAU/USD' })}</div>
          <div className="text-xl sm:text-2xl font-bold tabular-nums">${gold.xauUsd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
          <div className="text-xs text-ink-500 tabular-nums">≈ {formatMillions(worldVnd, lang)}{perTaelShort}</div>
          <div className={`text-[11px] font-semibold tabular-nums ${gold.xauChange24h >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
            {gold.xauChange24h >= 0 ? '+' : ''}{gold.xauChange24h.toFixed(2)}% · 24h
          </div>
        </div>

        <div className={`${card} col-span-2 sm:col-span-1 p-4 sm:p-5 space-y-1.5`}>
          <div className="text-xs font-semibold text-ink-600 dark:text-ink-300">{tx({ vi: 'SJC cao hơn thế giới', en: 'SJC premium over world', zh: 'SJC 高于国际' })}</div>
          <div className="text-xl sm:text-2xl font-bold tabular-nums text-rose-600 dark:text-rose-400">{premium >= 0 ? '+' : ''}{formatMillions(premium, lang)}</div>
          <div className="text-xs text-ink-500 tabular-nums">
            {premiumPct.toFixed(1)}% · {tx({ vi: 'nhẫn', en: 'ring', zh: '戒指' })} {ringPremium ? `${ringPremium >= 0 ? '+' : ''}${formatMillions(ringPremium, lang)}` : '—'}
          </div>
          <div className="h-1.5 rounded-full bg-paper-200 dark:bg-ink-800 overflow-hidden">
            <div className="h-full bg-rose-500/80" style={{ width: `${Math.min(100, Math.max(2, premiumPct * 4))}%` }} />
          </div>
        </div>
      </div>

      {/* 2. Brand price board */}
      <section className={`${card} p-4 sm:p-5 space-y-4`} aria-labelledby="gold-board-title">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="gold-board-title" className="flex items-center gap-2 font-bold text-base text-ink-950 dark:text-paper-50">
            <Coins className="w-4 h-4 text-amber-500" />
            {tx({ vi: 'Bảng giá vàng trong nước', en: 'Domestic gold price board', zh: '国内金价表' })}
          </h2>
          <div className="inline-flex rounded-lg border border-paper-300 dark:border-ink-700 p-0.5 text-xs font-semibold">
            {(['luong', 'chi'] as GoldUnit[]).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => setUnit(u)}
                aria-pressed={unit === u}
                className={`px-3 py-1 rounded-md transition-colors ${unit === u ? 'bg-ink-950 text-white dark:bg-paper-100 dark:text-ink-950' : 'text-ink-600 dark:text-ink-300'}`}
              >
                {u === 'luong' ? tx({ vi: 'Lượng', en: 'Tael', zh: '两' }) : tx({ vi: 'Chỉ', en: 'Chi', zh: '钱' })}
              </button>
            ))}
          </div>
        </div>

        {brands.length > 0 ? (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <div role="tablist" aria-label={tx({ vi: 'Thương hiệu', en: 'Brand', zh: '品牌' })} className="inline-flex gap-1.5">
                {brands.map((b) => (
                  <button
                    key={b.id}
                    role="tab"
                    type="button"
                    aria-selected={activeBrand?.id === b.id}
                    onClick={() => {
                      setBrandId(b.id);
                      setGroup('all');
                    }}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                      activeBrand?.id === b.id
                        ? 'bg-amber-600 border-amber-600 text-white'
                        : 'border-paper-300 dark:border-ink-700 text-ink-700 dark:text-paper-200 hover:border-amber-500'
                    }`}
                  >
                    {b.name}
                  </button>
                ))}
              </div>
              <span className="hidden sm:inline text-paper-300 dark:text-ink-700">|</span>
              <div className="flex gap-1 overflow-x-auto no-scrollbar">
                {(['all', ...groupsAvailable] as Array<'all' | GoldItemGroup>).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => {
                      setGroup(g);
                      setExpanded(false);
                    }}
                    aria-pressed={group === g}
                    className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors ${
                      group === g ? 'bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-200' : 'text-ink-500 hover:text-ink-800 dark:hover:text-paper-100'
                    }`}
                  >
                    {g === 'all' ? tx({ vi: 'Tất cả', en: 'All', zh: '全部' }) : groupLabel(g, lang)}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto -mx-1">
              <table className="w-full text-sm text-left">
                <caption className="sr-only">
                  {activeBrand?.name} — {unitLabel}
                </caption>
                <thead>
                  <tr className="border-b border-paper-200 dark:border-ink-800 text-[11px] uppercase tracking-wide text-ink-500">
                    <th scope="col" className="py-2 px-1 font-semibold">{tx({ vi: 'Loại vàng', en: 'Product', zh: '品种' })}</th>
                    <th scope="col" className="py-2 px-1 font-semibold text-right">{tx({ vi: 'Mua vào', en: 'Buy', zh: '买入' })}</th>
                    <th scope="col" className="py-2 px-1 font-semibold text-right">{tx({ vi: 'Bán ra', en: 'Sell', zh: '卖出' })}</th>
                    <th scope="col" className="py-2 px-1 font-semibold text-right hidden sm:table-cell">{tx({ vi: 'Chênh mua–bán', en: 'Buy–sell gap', zh: '买卖差' })}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-paper-200 dark:divide-ink-800 tabular-nums">
                  {(expanded ? rows : rows.slice(0, ROW_PREVIEW)).map((it) => {
                    const gap = it.sellVnd - it.buyVnd;
                    return (
                      <tr key={it.id} className="hover:bg-amber-50/40 dark:hover:bg-amber-950/10">
                        <th scope="row" className="py-2.5 px-1 font-medium text-ink-900 dark:text-paper-100 align-top">
                          <div className="leading-snug">{localizeGoldName(it.name, lang)}</div>
                          <div className="text-[10.5px] font-normal text-ink-400">
                            {groupLabel(it.group, lang)} · {it.karat}
                            <span className="sm:hidden"> · {tx({ vi: 'chênh', en: 'gap', zh: '差' })} {formatThousands(perUnit(gap, unit), lang)}</span>
                          </div>
                        </th>
                        <td className="py-2.5 px-1 text-right align-top">
                          {formatThousands(perUnit(it.buyVnd, unit), lang)}
                          {it.buyChangeVnd ? <div className={`text-[10px] ${it.buyChangeVnd > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>{formatSignedThousands(perUnit(it.buyChangeVnd, unit), lang)}</div> : null}
                        </td>
                        <td className="py-2.5 px-1 text-right align-top font-bold text-ink-950 dark:text-paper-50">
                          {formatThousands(perUnit(it.sellVnd, unit), lang)}
                          {it.sellChangeVnd ? <div className={`text-[10px] font-normal ${it.sellChangeVnd > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>{formatSignedThousands(perUnit(it.sellChangeVnd, unit), lang)}</div> : null}
                        </td>
                        <td className="py-2.5 px-1 text-right align-top text-ink-500 hidden sm:table-cell">
                          {formatThousands(perUnit(gap, unit), lang)}
                          <span className="ml-1 text-[10px]">({pct(gap, it.sellVnd).toFixed(1)}%)</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {rows.length > ROW_PREVIEW && (
              <button
                type="button"
                onClick={() => setExpanded((v) => !v)}
                aria-expanded={expanded}
                className="w-full py-2 rounded-lg border border-dashed border-paper-300 dark:border-ink-700 text-xs font-semibold text-amber-700 dark:text-amber-300 hover:bg-amber-50/60 dark:hover:bg-amber-950/20"
              >
                {expanded
                  ? tx({ vi: 'Thu gọn bảng giá', en: 'Show fewer rows', zh: '收起' })
                  : `${tx({ vi: 'Xem đủ bảng giá', en: 'Show full board', zh: '查看完整报价' })} (${rows.length})`}
              </button>
            )}
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-500">
              <span>
                {tx({ vi: 'Đơn vị', en: 'Unit', zh: '单位' })}: {unitLabel}
                {activeBrand?.region ? ` · ${tx({ vi: 'Khu vực TP.HCM', en: 'Ho Chi Minh City', zh: '胡志明市' })}` : ''}
                {updatedLabel ? ` · ${tx({ vi: 'Cập nhật', en: 'Updated', zh: '更新' })} ${updatedLabel}` : ''}
                {activeBrand?.stale ? ` · ${tx({ vi: 'đang dùng bản gần nhất', en: 'showing last known board', zh: '显示最近一次报价' })}` : ''}
              </span>
              {activeBrand?.sourceUrl && (
                <a href={activeBrand.sourceUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#146EBE] hover:underline">
                  {tx({ vi: 'Nguồn', en: 'Source', zh: '来源' })}: {activeBrand.name} ↗
                </a>
              )}
            </div>
          </>
        ) : (
          <p className="text-xs text-ink-500 flex items-start gap-2">
            <Info className="w-4 h-4 shrink-0 text-amber-500" />
            {tx({
              vi: 'Bảng giá SJC/PNJ đang tạm gián đoạn. Bạn có thể xem bảng giá đối chiếu nhiều thương hiệu ở cuối trang.',
              en: 'The SJC/PNJ boards are temporarily unavailable. See the multi-brand reference board at the bottom of the page.',
              zh: 'SJC/PNJ 报价暂时中断，可在页面底部查看多品牌参考报价。',
            })}
          </p>
        )}
      </section>

      {/* 3. History chart */}
      <section className={`${card} p-4 sm:p-5 space-y-3`} aria-labelledby="gold-chart-title">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="gold-chart-title" className="flex items-center gap-2 font-bold text-base text-ink-950 dark:text-paper-50">
            <LineChart className="w-4 h-4 text-amber-500" />
            {tx({ vi: 'Biểu đồ giá vàng SJC và thế giới', en: 'SJC vs world gold chart', zh: 'SJC 与国际金价走势' })}
          </h2>
          <div className="inline-flex rounded-lg border border-paper-300 dark:border-ink-700 p-0.5 text-xs font-semibold">
            {([7, 30, 90, 365] as GoldRangeDays[]).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDays(d)}
                aria-pressed={days === d}
                className={`px-2.5 py-1 rounded-md transition-colors ${days === d ? 'bg-amber-600 text-white' : 'text-ink-600 dark:text-ink-300 hover:text-amber-700'}`}
              >
                {rangeLabel(d)}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-ink-600 dark:text-ink-300">
          <span className="inline-flex items-center gap-1.5"><span className="w-4 h-0.5 rounded" style={{ background: GOLD_CHART_COLORS.sell }} />{tx({ vi: 'SJC bán ra', en: 'SJC sell', zh: 'SJC 卖出' })}</span>
          <span className="inline-flex items-center gap-1.5"><span className="w-4 h-0.5 rounded" style={{ background: GOLD_CHART_COLORS.world }} />{tx({ vi: 'Thế giới quy đổi', en: 'World, converted', zh: '国际换算' })}</span>
          <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm" style={{ background: GOLD_CHART_COLORS.sell, opacity: 0.18 }} />{tx({ vi: 'Phần chênh lệch', en: 'Premium', zh: '溢价区间' })}</span>
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={showBuy} onChange={(e) => setShowBuy(e.target.checked)} className="accent-amber-500" />
            {tx({ vi: 'SJC mua vào', en: 'SJC buy', zh: 'SJC 买入' })}
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={showRing} onChange={(e) => setShowRing(e.target.checked)} className="accent-violet-600" />
            {tx({ vi: 'Nhẫn SJC', en: 'SJC ring', zh: 'SJC 戒指' })}
          </label>
        </div>

        {historyState === 'ready' && history ? (
          <GoldHistoryChart history={history} lang={lang} showBuy={showBuy} showRing={showRing} />
        ) : historyState === 'loading' ? (
          <div className="h-[240px] sm:h-[300px] rounded-xl bg-paper-100 dark:bg-ink-950 animate-pulse" />
        ) : (
          <iframe
            title={tx({ vi: 'Biểu đồ giá vàng SJC (giavangvietnam.com)', en: 'SJC gold price chart (giavangvietnam.com)', zh: 'SJC 金价走势图 (giavangvietnam.com)' })}
            src={`https://data.giavangvietnam.com/api/sjc/view/${days === 90 ? 180 : days}`}
            className="w-full h-[360px] rounded-xl border border-paper-200 dark:border-ink-800 bg-white"
            loading="lazy"
          />
        )}

        {stats && (
          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
            <div className="rounded-xl bg-paper-100/80 dark:bg-ink-950 px-3 py-2">
              <dt className="text-[10.5px] text-ink-500">{tx({ vi: 'Thay đổi trong kỳ', en: 'Change in period', zh: '区间涨跌' })}</dt>
              <dd className={`text-sm font-bold tabular-nums ${stats.change >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                {formatSignedThousands(stats.change, lang)} <span className="text-[11px] font-semibold">({stats.changePct >= 0 ? '+' : ''}{stats.changePct.toFixed(1)}%)</span>
              </dd>
            </div>
            <div className="rounded-xl bg-paper-100/80 dark:bg-ink-950 px-3 py-2">
              <dt className="text-[10.5px] text-ink-500">{tx({ vi: 'Cao nhất / thấp nhất', en: 'High / low', zh: '最高 / 最低' })}</dt>
              <dd className="text-sm font-bold tabular-nums">{formatThousands(stats.high, lang)} <span className="text-ink-400 font-normal">/</span> {formatThousands(stats.low, lang)}</dd>
            </div>
            <div className="rounded-xl bg-paper-100/80 dark:bg-ink-950 px-3 py-2">
              <dt className="text-[10.5px] text-ink-500">{tx({ vi: 'Chênh với thế giới (TB)', en: 'Avg premium over world', zh: '平均国际溢价' })}</dt>
              <dd className="text-sm font-bold tabular-nums text-rose-600">{formatMillions(stats.avgPremium, lang)} <span className="text-[11px] font-semibold">({stats.avgPremiumPct.toFixed(1)}%)</span></dd>
            </div>
            <div className="rounded-xl bg-paper-100/80 dark:bg-ink-950 px-3 py-2">
              <dt className="text-[10.5px] text-ink-500">{tx({ vi: 'Chênh mua–bán (TB)', en: 'Avg buy–sell gap', zh: '平均买卖差' })}</dt>
              <dd className="text-sm font-bold tabular-nums">{formatMillions(stats.avgDealerGap, lang)}</dd>
            </div>
          </dl>
        )}
        <p className="text-[10.5px] text-ink-400">
          {tx({
            vi: 'Đơn vị: nghìn đồng/lượng. Vàng thế giới quy đổi theo giá PAXG/USDT (Binance) và tỷ giá USD/VND hiện tại, chưa gồm thuế phí. Giá SJC: chi nhánh TP.HCM.',
            en: 'Unit: thousand VND per tael. World gold is converted from PAXG/USDT (Binance) at the current USD/VND rate, before taxes and fees. SJC prices: Ho Chi Minh City branch.',
            zh: '单位：千越南盾/两。国际金价按 PAXG/USDT（币安）与当前美元兑越南盾汇率换算，未含税费。SJC 价格：胡志明市分行。',
          })}
        </p>
      </section>

      {/* 4. Converter + unit cheat sheet */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <section className={`${card} md:col-span-3 p-4 sm:p-5 space-y-3`} aria-labelledby="gold-conv-title">
          <h2 id="gold-conv-title" className="flex items-center gap-2 font-bold text-sm text-ink-950 dark:text-paper-50">
            <Calculator className="w-4 h-4 text-amber-500" />
            {tx({ vi: 'Quy đổi vàng thế giới ra đồng', en: 'Convert world gold to VND', zh: '国际金价换算越南盾' })}
          </h2>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <label className="space-y-1">
              <span className="font-semibold text-ink-600 dark:text-ink-300">XAU/USD (oz)</span>
              <input
                type="number"
                inputMode="decimal"
                min={0}
                value={convUsd}
                placeholder={gold.xauUsd.toFixed(2)}
                onChange={(e) => setConvUsd(e.target.value === '' ? '' : Number(e.target.value))}
                className="w-full rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 px-2.5 py-2 tabular-nums"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-ink-600 dark:text-ink-300">USD/VND</span>
              <input
                type="number"
                inputMode="decimal"
                min={0}
                value={convFx}
                placeholder={String(Math.round(gold.usdVnd || bundle.forex.usdVnd))}
                onChange={(e) => setConvFx(e.target.value === '' ? '' : Number(e.target.value))}
                className="w-full rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 px-2.5 py-2 tabular-nums"
              />
            </label>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            {[
              { label: tx({ vi: '1 lượng', en: '1 tael', zh: '1两' }), v: convTael },
              { label: tx({ vi: '1 chỉ', en: '1 chi', zh: '1钱' }), v: convTael / 10 },
              { label: '1 gram', v: convTael / 37.5 },
            ].map((c) => (
              <div key={c.label} className="rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-900/50 py-2">
                <div className="text-[10.5px] text-ink-500">{c.label}</div>
                <div className="text-sm font-bold tabular-nums">{formatMillions(c.v, lang)}</div>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-ink-500">
            {tx({ vi: 'So với vàng miếng SJC bán ra:', en: 'Versus SJC bar sell price:', zh: '与 SJC 金条卖出价相比：' })}{' '}
            <strong className="text-rose-600 tabular-nums">{convTael > 0 ? `${barSell - convTael >= 0 ? '+' : ''}${formatMillions(barSell - convTael, lang)} (${pct(barSell - convTael, convTael).toFixed(1)}%)` : '—'}</strong>
          </p>
        </section>

        <section className={`${card} md:col-span-2 p-4 sm:p-5 space-y-2`} aria-labelledby="gold-units-title">
          <h2 id="gold-units-title" className="flex items-center gap-2 font-bold text-sm text-ink-950 dark:text-paper-50">
            <Scale className="w-4 h-4 text-amber-500" />
            {tx({ vi: 'Đơn vị đo vàng', en: 'Gold weight units', zh: '黄金计量单位' })}
          </h2>
          <ul className="text-xs space-y-1.5 tabular-nums text-ink-700 dark:text-paper-200">
            <li className="flex justify-between"><span>{tx({ vi: '1 lượng (cây)', en: '1 tael (luong)', zh: '1两 (luong)' })}</span><strong>{tx({ vi: '10 chỉ', en: '10 chi', zh: '10钱' })}</strong></li>
            <li className="flex justify-between"><span>{tx({ vi: '1 lượng', en: '1 tael', zh: '1两' })}</span><strong>37,5 g</strong></li>
            <li className="flex justify-between"><span>{tx({ vi: '1 chỉ', en: '1 chi', zh: '1钱' })}</span><strong>3,75 g</strong></li>
            <li className="flex justify-between"><span>{tx({ vi: '1 lượng', en: '1 tael', zh: '1两' })}</span><strong>1,2057 oz</strong></li>
            <li className="flex justify-between"><span>1 troy ounce</span><strong>31,1035 g</strong></li>
            <li className="flex justify-between"><span>{tx({ vi: 'Vàng 9999 / 24K', en: '9999 / 24K gold', zh: '9999 / 24K 金' })}</span><strong>99,99%</strong></li>
            <li className="flex justify-between"><span>{tx({ vi: 'Vàng 18K (750)', en: '18K gold (750)', zh: '18K 金 (750)' })}</span><strong>75%</strong></li>
          </ul>
        </section>
      </div>

      {/* 5. Multi-brand reference widget (Phu Quy, Mi Hong, DOJI...) */}
      <details className={`${card} p-4 sm:p-5 group`}>
        <summary className="flex items-center justify-between gap-2 cursor-pointer list-none font-bold text-sm text-ink-950 dark:text-paper-50">
          <span className="flex items-center gap-2">
            <Coins className="w-4 h-4 text-amber-500" />
            {tx({ vi: 'Đối chiếu thêm: Phú Quý, Mi Hồng, DOJI, BTMC', en: 'More brands: Phu Quy, Mi Hong, DOJI, BTMC', zh: '更多品牌：Phu Quy、Mi Hong、DOJI、BTMC' })}
          </span>
          <span className="text-xs font-semibold text-[#146EBE] group-open:hidden">{tx({ vi: 'Mở', en: 'Show', zh: '展开' })}</span>
          <span className="text-xs font-semibold text-[#146EBE] hidden group-open:inline">{tx({ vi: 'Thu gọn', en: 'Hide', zh: '收起' })}</span>
        </summary>
        <div className="mt-3 rounded-xl bg-white p-3 border border-paper-200 dark:border-ink-800 overflow-x-auto">
          <div
            id="gia-vang-viet-nam"
            data-show-chart="false"
            show-chart="false"
            show-prices="sjc,pnj,doji,phuquy,btmc,mihong"
            show-xauusd="true"
            show-exchange="true"
          />
        </div>
        <p className="mt-2 text-[10.5px] text-ink-400">
          {tx({ vi: 'Tiện ích của giavangvietnam.com, số liệu do bên thứ ba tổng hợp.', en: 'Widget by giavangvietnam.com; figures compiled by a third party.', zh: '由 giavangvietnam.com 提供的第三方汇总数据。' })}
        </p>
      </details>

      {/* 6. Explainer + FAQ */}
      <section className={`${card} p-4 sm:p-6 space-y-4`} aria-labelledby="gold-faq-title">
        <h2 id="gold-faq-title" className="font-serif text-xl font-bold text-ink-950 dark:text-paper-50">
          {tx({ vi: 'Hỏi đáp về giá vàng', en: 'Gold price FAQ', zh: '金价常见问题' })}
        </h2>
        <div className="divide-y divide-paper-200 dark:divide-ink-800">
          {faq.map((item, idx) => (
            <details key={item.q} className="py-3 group" open={idx === 0}>
              <summary className="cursor-pointer list-none flex items-start justify-between gap-3 font-semibold text-sm text-ink-900 dark:text-paper-100">
                <h3 className="text-sm font-semibold">{item.q}</h3>
                <span className="text-amber-600 text-lg leading-none group-open:rotate-45 transition-transform">+</span>
              </summary>
              <p className="mt-2 text-sm leading-relaxed text-ink-600 dark:text-ink-300">{item.a}</p>
            </details>
          ))}
        </div>
        <p className="text-[11px] text-ink-400 border-t border-paper-200 dark:border-ink-800 pt-3">
          {tx({
            vi: 'Giá vàng mang tính tham khảo, có thể khác giá giao dịch thực tế tại cửa hàng. Nội dung phục vụ học tập và nghiên cứu, không phải lời khuyên đầu tư.',
            en: 'Prices are for reference and may differ from actual in-store prices. Content is for learning and research, not investment advice.',
            zh: '金价仅供参考，可能与门店实际成交价不同。内容用于学习与研究，不构成投资建议。',
          })}
        </p>
      </section>
    </div>
  );
};

export { buildGoldFaq };
