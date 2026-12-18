import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Building2,
  ExternalLink,
  Flame,
  Fuel,
  Globe2,
  HelpCircle,
  Landmark,
  LineChart,
  RefreshCw,
  Scale,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { PriceLineChart, Sparkline, YearBarChart } from './MacroCharts.tsx';
import { DISCLAIMER, OFFICIAL_AS_OF, OFFICIAL_NEXT, OFFICIAL_VN, TRANSMISSION, formatOfficial, type MacroFaqItem } from './macroContent.ts';
import { fetchCommodityHistory } from './macroService.ts';
import {
  type CommoditiesData,
  type CommodityGroup,
  type CommodityHistory,
  type CommodityQuote,
  type FuelData,
  type HistoryRange,
  type MacroLang,
  type MacroVnData,
  type PerfKey,
  COMMODITIES,
  COUNTRIES,
  GROUPS,
  HISTORY_RANGES,
  IMF_INDICATORS,
  PERF_KEYS,
  WB_INDICATORS,
  averageBetween,
  cagr,
  formatNum,
  formatPct,
  formatVnd,
  fuelChanges,
  fuelKind,
  fuelSeries,
  groupAverage,
  heatColor,
  historyStats,
  imfSeries,
  lastActual,
  localUnitLabel,
  localVnd,
  movers,
  pick,
  quotesByGroup,
  rangePosition,
  rankCountries,
  signClass,
  specOf,
  toUsd,
  usdPerTonne,
  valueAt,
  vnDateTime,
  wbSeries,
  worldCostShare,
} from './macroModel.ts';

interface Props {
  lang: MacroLang;
  faq: MacroFaqItem[];
  commodities: CommoditiesData | null;
  fuel: FuelData | null;
  macro: MacroVnData | null;
  usdVndFallback: number;
  refreshing: boolean;
  onRefresh: () => void;
}

const ACCENT = '#7C3AED';
const card = 'rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900';
const chip = (active: boolean) =>
  `shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
    active
      ? 'bg-[#7C3AED] text-white border-[#7C3AED]'
      : 'bg-paper-100 dark:bg-ink-950 border-paper-300 dark:border-ink-700 text-ink-700 dark:text-paper-200 hover:border-[#7C3AED]'
  }`;
const HEADLINE = ['BZ=F', 'GC=F', 'HG=F', 'KC=F', 'DX-Y.NYB', '^TNX'];

function SectionTitle({ icon: Icon, id, children, sub }: { icon: React.ElementType; id: string; children: React.ReactNode; sub?: React.ReactNode }) {
  return (
    <div className="space-y-0.5">
      <h2 id={id} className="font-serif text-lg sm:text-xl font-bold text-ink-950 dark:text-paper-50 flex items-center gap-2">
        <Icon className="w-5 h-5 text-[#7C3AED]" />
        {children}
      </h2>
      {sub ? <p className="text-xs text-ink-500">{sub}</p> : null}
    </div>
  );
}

function priceText(q: CommodityQuote, lang: MacroLang): string {
  const spec = specOf(q.symbol);
  return formatNum(toUsd(q.price, q.currency), lang, spec?.decimals ?? 2);
}

export const MacroSection: React.FC<Props> = ({ lang, faq, commodities, fuel, macro, usdVndFallback, refreshing, onRefresh }) => {
  const items = commodities?.items || [];
  const usdVnd = items.find((q) => q.symbol === 'USDVND=X')?.price || usdVndFallback || 26000;
  const quote = (s: string) => items.find((q) => q.symbol === s);
  const cy = macro?.currentYear || new Date().getFullYear();
  const forecastLabel = tx({ vi: 'Dự báo IMF', en: 'IMF projection', zh: 'IMF 预测' });

  /* ---------- Commodity board ---------- */
  const [group, setGroup] = useState<CommodityGroup>('energy');
  const [selected, setSelected] = useState('BZ=F');
  const [range, setRange] = useState<HistoryRange>('1y');
  const [history, setHistory] = useState<CommodityHistory | null>(null);
  const [compareHist, setCompareHist] = useState<CommodityHistory | null>(null);
  const [histLoading, setHistLoading] = useState(false);
  const selSpec = specOf(selected) || COMMODITIES[0];
  const selQuote = quote(selected);
  const compareSym = selected === 'BZ=F' ? 'CL=F' : selected === 'CL=F' ? 'BZ=F' : null;

  useEffect(() => {
    let alive = true;
    setHistLoading(true);
    void Promise.all([fetchCommodityHistory(selected, range), compareSym ? fetchCommodityHistory(compareSym, range) : Promise.resolve(null)]).then(([h, c]) => {
      if (!alive) return;
      setHistory(h);
      setCompareHist(c);
      setHistLoading(false);
    });
    return () => {
      alive = false;
    };
  }, [selected, range, compareSym]);

  const histPoints = useMemo(() => (history?.points || []).map((p) => ({ t: p.t, v: toUsd(p.v, history?.currency || 'USD') })), [history]);
  const cmpPoints = useMemo(() => (compareHist?.points || []).map((p) => ({ t: p.t, v: toUsd(p.v, compareHist?.currency || 'USD') })), [compareHist]);
  const hStats = historyStats(histPoints);

  /* ---------- Heatmap ---------- */
  const [perf, setPerf] = useState<PerfKey>('ch1m');
  const mv = useMemo(() => movers(items, perf, 3), [items, perf]);

  /* ---------- Macro ---------- */
  const [indicator, setIndicator] = useState('NGDP_RPCH');
  const [peer, setPeer] = useState('');
  const indSpec = IMF_INDICATORS.find((i) => i.id === indicator) || IMF_INDICATORS[0];
  const vnSeries = useMemo(() => imfSeries(macro, indicator, 'VNM', 2000).filter((p) => p.year <= cy + 5), [macro, indicator, cy]);
  const peerSeries = useMemo(() => (peer ? imfSeries(macro, indicator, peer, 2000) : []), [macro, indicator, peer]);
  const actual = lastActual(vnSeries);
  const gdpS = useMemo(() => imfSeries(macro, 'NGDP_RPCH'), [macro]);
  const cpiS = useMemo(() => imfSeries(macro, 'PCPIPCH'), [macro]);
  const pcS = useMemo(() => imfSeries(macro, 'NGDPDPC'), [macro]);

  /* ---------- Peers ---------- */
  const [cmpInd, setCmpInd] = useState('NGDP_RPCH');
  const [cmpYear, setCmpYear] = useState(cy);
  const cmpSpec = IMF_INDICATORS.find((i) => i.id === cmpInd) || IMF_INDICATORS[0];
  const ranking = useMemo(() => rankCountries(macro, cmpInd, cmpYear, cmpSpec.higherIsBetter ?? true), [macro, cmpInd, cmpYear, cmpSpec]);
  const rankMax = Math.max(1, ...ranking.map((r) => Math.abs(r.value)));

  /* ---------- Fuel ---------- */
  const fuelItems = fuel?.items || [];
  const fChanges = fuel ? fuelChanges(fuel.history) : {};
  const hasFuelChanges = Object.keys(fChanges).length > 0;
  const ron95 = fuelItems.find((f) => /95-V/i.test(f.name)) || fuelItems.find((f) => fuelKind(f) === 'gasoline');
  const dieselV = fuelItems.find((f) => /0,001S/i.test(f.name)) || fuelItems.find((f) => fuelKind(f) === 'diesel');
  const rb = quote('RB=F');
  const ho = quote('HO=F');
  const [fuelPick, setFuelPick] = useState('');
  const fuelHist = fuel && fuelPick ? fuelSeries(fuel.history, fuelPick) : [];

  const updatedLabel = commodities?.updatedAt ? vnDateTime(commodities.updatedAt) : '';
  const yearsTable = [cy - 3, cy - 2, cy - 1, cy, cy + 1, cy + 2];

  return (
    <div className="space-y-6">
      {/* 1. Headline strip */}
      <section className={`${card} p-4 sm:p-5 space-y-3`} aria-labelledby="mc-headline">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="mc-headline" className="text-sm font-bold flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#7C3AED]" />
            {tx({ vi: 'Hàng hóa và thị trường toàn cầu hôm nay', en: 'Global commodities and markets today', zh: '今日全球大宗商品与市场' })}
          </h2>
          <div className="flex items-center gap-2 text-[11px] text-ink-500">
            {commodities && !commodities.live && (
              <span className="inline-flex items-center gap-1 text-amber-600">
                <AlertTriangle className="w-3.5 h-3.5" />
                {tx({ vi: 'Đang hiển thị bản lưu gần nhất', en: 'Showing the last saved prices', zh: '显示最近保存的价格' })}
              </span>
            )}
            {updatedLabel && (
              <span>
                {tx({ vi: 'Cập nhật', en: 'Updated', zh: '更新' })} {updatedLabel}
              </span>
            )}
            <button
              type="button"
              onClick={onRefresh}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-paper-300 dark:border-ink-700 hover:border-[#7C3AED]"
              aria-label={tx({ vi: 'Tải lại giá', en: 'Refresh prices', zh: '刷新价格' })}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-2.5">
          {HEADLINE.map((sym) => {
            const q = quote(sym);
            const s = specOf(sym)!;
            return (
              <button
                type="button"
                key={sym}
                onClick={() => {
                  setSelected(sym);
                  setGroup(s.group);
                  document.getElementById('mc-chart')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className="text-left p-3 rounded-xl border border-paper-200 dark:border-ink-800 bg-paper-100/60 dark:bg-ink-950 hover:border-[#7C3AED] transition-colors"
              >
                <div className="text-[11px] font-semibold text-ink-500 truncate">{pick(s.name, lang)}</div>
                <div className="text-lg font-bold tabular-nums text-ink-950 dark:text-paper-50">{q ? priceText(q, lang) : '—'}</div>
                <div className="flex items-center justify-between gap-1">
                  <span className={`text-xs font-semibold tabular-nums ${signClass(q?.ch1d)}`}>{formatPct(q?.ch1d ?? null, lang)}</span>
                  <Sparkline values={q?.spark || []} width={60} height={20} />
                </div>
                <div className="text-[10px] text-ink-500 truncate">{pick(s.unit, lang)}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Latest official Vietnam figures */}
      <section className={`${card} p-4 sm:p-5 space-y-4`} aria-labelledby="mc-official">
        <SectionTitle icon={Landmark} id="mc-official" sub={pick(OFFICIAL_AS_OF, lang)}>
          {tx({ vi: 'Kinh tế Việt Nam: số liệu mới nhất', en: 'Vietnam economy: latest official figures', zh: '越南经济：最新官方数据' })}
        </SectionTitle>
        <div className="grid grid-cols-2 xl:grid-cols-3 gap-2.5 sm:gap-3">
          {OFFICIAL_VN.map((f) => (
            <a
              key={f.id}
              href={f.source}
              target="_blank"
              rel="noopener noreferrer"
              className="group p-3 sm:p-4 rounded-xl border border-paper-200 dark:border-ink-800 bg-paper-100/50 dark:bg-ink-950 hover:border-[#7C3AED] transition-colors space-y-1"
            >
              <div className="flex items-center justify-between gap-2 text-[11px] text-ink-500">
                <span className="font-semibold">{pick(f.label, lang)}</span>
                <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100" />
              </div>
              <div className={`text-xl sm:text-2xl font-bold tabular-nums ${f.unit === '%' ? 'text-[#7C3AED]' : 'text-ink-950 dark:text-paper-50'}`}>{formatOfficial(f, lang)}</div>
              <div className="text-[11px] text-ink-600 dark:text-ink-400">{pick(f.basis, lang)}</div>
              {f.extra && <div className="hidden sm:block text-[11px] text-ink-500">{pick(f.extra, lang)}</div>}
            </a>
          ))}
          <div className="col-span-2 xl:col-span-1 p-4 rounded-xl border border-[#7C3AED]/40 bg-violet-50/60 dark:bg-violet-950/20 space-y-1">
            <div className="text-[11px] font-semibold text-violet-700 dark:text-violet-300">
              {tx({ vi: 'Dự báo IMF cho Việt Nam', en: 'IMF outlook for Vietnam', zh: 'IMF 对越南的预测' })}
            </div>
            <div className="grid grid-cols-2 gap-2 text-sm tabular-nums">
              <div>
                <div className="text-[10px] text-ink-500">GDP {cy}</div>
                <div className="text-xl font-bold">{formatNum(valueAt(gdpS, cy), lang, 1)}%</div>
              </div>
              <div>
                <div className="text-[10px] text-ink-500">GDP {cy + 1}</div>
                <div className="text-xl font-bold">{formatNum(valueAt(gdpS, cy + 1), lang, 1)}%</div>
              </div>
              <div>
                <div className="text-[10px] text-ink-500">CPI {cy}</div>
                <div className="font-bold">{formatNum(valueAt(cpiS, cy), lang, 1)}%</div>
              </div>
              <div>
                <div className="text-[10px] text-ink-500">{tx({ vi: 'GDP/người', en: 'GDP/capita', zh: '人均GDP' })} {cy}</div>
                <div className="font-bold">{formatNum(valueAt(pcS, cy), lang, 0)} USD</div>
              </div>
            </div>
            <div className="text-[10px] text-ink-500">{macro?.weo || 'IMF World Economic Outlook'}</div>
          </div>
        </div>
        <p className="text-[11px] text-ink-500">{pick(OFFICIAL_NEXT, lang)}</p>
      </section>

      {/* 3. Commodity board */}
      <section className={`${card} p-4 sm:p-5 space-y-4`} aria-labelledby="mc-board">
        <SectionTitle
          icon={BarChart3}
          id="mc-board"
          sub={tx({
            vi: 'Giá hợp đồng tương lai kỳ gần nhất, quy đổi ra tiền đồng theo tỷ giá thị trường. Bấm một dòng để xem biểu đồ.',
            en: 'Front-month futures with a dong conversion at the market rate. Tap a row to chart it.',
            zh: '近月期货价格，按市场汇率换算为越南盾。点击任一行查看走势图。',
          })}
        >
          {tx({ vi: 'Bảng giá hàng hóa thế giới', en: 'World commodity prices', zh: '国际大宗商品价格' })}
        </SectionTitle>
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-0.5" role="tablist">
          {GROUPS.map((g) => {
            const avg = groupAverage(items, g.id, 'ch1d');
            return (
              <button key={g.id} type="button" role="tab" aria-selected={group === g.id} className={chip(group === g.id)} onClick={() => setGroup(g.id)}>
                {pick(g.label, lang)}
                {g.id !== 'markets' && avg !== null && <span className={`ml-1.5 tabular-nums ${group === g.id ? 'text-white/80' : signClass(avg)}`}>{formatPct(avg, lang, 1)}</span>}
              </button>
            );
          })}
        </div>
        <div className="overflow-x-auto -mx-1">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-ink-500 border-b border-paper-200 dark:border-ink-800 text-right">
                <th className="py-2 px-1 text-left font-semibold">{tx({ vi: 'Hàng hóa', en: 'Commodity', zh: '品种' })}</th>
                <th className="py-2 px-1 font-semibold">{tx({ vi: 'Giá', en: 'Price', zh: '价格' })}</th>
                <th className="py-2 px-1 font-semibold hidden sm:table-cell">{tx({ vi: 'Quy đổi', en: 'In dong', zh: '越南盾' })}</th>
                <th className="py-2 px-1 font-semibold">1D</th>
                <th className="py-2 px-1 font-semibold hidden md:table-cell">1W</th>
                <th className="py-2 px-1 font-semibold">1M</th>
                <th className="py-2 px-1 font-semibold hidden md:table-cell">YTD</th>
                <th className="py-2 px-1 font-semibold hidden sm:table-cell">1Y</th>
                <th className="py-2 px-1 font-semibold hidden lg:table-cell text-center">{tx({ vi: 'Biên 52 tuần', en: '52-week range', zh: '52 周区间' })}</th>
                <th className="py-2 px-1 font-semibold hidden sm:table-cell text-center">30D</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-paper-200 dark:divide-ink-800 tabular-nums">
              {quotesByGroup(items, group).map(({ spec, quote: q }) => {
                const usd = toUsd(q.price, q.currency);
                const local = localVnd(spec, usd, usdVnd);
                const perT = usdPerTonne(spec, usd);
                const active = selected === spec.symbol;
                return (
                  <tr
                    key={spec.symbol}
                    onClick={() => setSelected(spec.symbol)}
                    className={`cursor-pointer transition-colors text-right ${active ? 'bg-violet-50 dark:bg-violet-950/30' : 'hover:bg-paper-100 dark:hover:bg-ink-950'}`}
                  >
                    <td className="py-2.5 px-1 text-left">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: spec.color }} />
                        <div className="min-w-0">
                          <div className="font-bold text-ink-900 dark:text-paper-100 truncate">{pick(spec.name, lang)}</div>
                          <div className="text-[10px] text-ink-500 truncate max-w-[180px] sm:max-w-[240px]" title={pick(spec.note, lang)}>
                            {pick(spec.unit, lang)}
                            {q.stale ? ` · ${tx({ vi: 'chưa có giá mới', en: 'no fresh print', zh: '暂无新价' })}` : ''}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-2.5 px-1 font-bold">{priceText(q, lang)}</td>
                    <td className="py-2.5 px-1 hidden sm:table-cell text-ink-600 dark:text-ink-300">
                      {local > 0 ? (
                        <>
                          {formatVnd(local, lang)} <span className="text-[10px] text-ink-500">{localUnitLabel(spec.local, lang)}</span>
                          {perT > 0 && <div className="text-[10px] text-ink-500">{formatNum(perT, lang, 0)} USD/{tx({ vi: 'tấn', en: 't', zh: '吨' })}</div>}
                        </>
                      ) : (
                        '—'
                      )}
                    </td>
                    {(['ch1d', 'ch1w', 'ch1m', 'chYtd', 'ch1y'] as PerfKey[]).map((k) => (
                      <td
                        key={k}
                        className={`py-2.5 px-1 font-semibold ${signClass(q[k])} ${k === 'ch1w' || k === 'chYtd' ? 'hidden md:table-cell' : k === 'ch1y' ? 'hidden sm:table-cell' : ''}`}
                      >
                        {formatPct(q[k], lang, 1)}
                      </td>
                    ))}
                    <td className="py-2.5 px-2 hidden lg:table-cell">
                      <div className="relative h-1.5 w-24 mx-auto rounded-full bg-paper-200 dark:bg-ink-800" title={`${formatNum(toUsd(q.low52, q.currency), lang, spec.decimals)} – ${formatNum(toUsd(q.high52, q.currency), lang, spec.decimals)}`}>
                        <span className="absolute top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full border-2 border-white dark:border-ink-900" style={{ left: `calc(${rangePosition(q)}% - 5px)`, backgroundColor: spec.color }} />
                      </div>
                    </td>
                    <td className="py-2.5 px-1 hidden sm:table-cell text-center">
                      <Sparkline values={q.spark} />
                    </td>
                  </tr>
                );
              })}
              {!items.length && (
                <tr>
                  <td colSpan={10} className="py-6 text-center text-ink-500">
                    {tx({ vi: 'Đang tải giá hàng hóa...', en: 'Loading commodity prices...', zh: '正在加载大宗商品价格...' })}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="text-[11px] text-ink-500 leading-relaxed">{pick(selSpec.note, lang) && `${pick(selSpec.name, lang)}: ${pick(selSpec.note, lang)}.`}</p>
      </section>

      {/* 4. Chart */}
      <section className={`${card} p-4 sm:p-5 space-y-3`} aria-labelledby="mc-chart">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <SectionTitle icon={LineChart} id="mc-chart" sub={pick(selSpec.unit, lang)}>
            {tx({ vi: 'Biểu đồ giá', en: 'Price chart', zh: '价格走势' })}: {pick(selSpec.name, lang)}
          </SectionTitle>
          <div className="flex gap-1.5">
            {HISTORY_RANGES.map((r) => (
              <button key={r.id} type="button" className={chip(range === r.id)} onClick={() => setRange(r.id)}>
                {pick(r.label, lang)}
              </button>
            ))}
          </div>
        </div>
        <select
          value={selected}
          onChange={(e) => {
            setSelected(e.target.value);
            setGroup(specOf(e.target.value)?.group || 'energy');
          }}
          className="sm:hidden w-full px-3 py-2 rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-950 text-xs"
          aria-label={tx({ vi: 'Chọn hàng hóa', en: 'Choose a commodity', zh: '选择品种' })}
        >
          {COMMODITIES.map((c) => (
            <option key={c.symbol} value={c.symbol}>
              {pick(c.name, lang)}
            </option>
          ))}
        </select>
        {hStats && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs tabular-nums">
            <div className="p-2.5 rounded-lg bg-paper-100 dark:bg-ink-950">
              <div className="text-ink-500">{tx({ vi: 'Giá hiện tại', en: 'Last', zh: '最新' })}</div>
              <div className="font-bold text-sm">{selQuote ? priceText(selQuote, lang) : formatNum(hStats.last, lang, selSpec.decimals)}</div>
            </div>
            <div className="p-2.5 rounded-lg bg-paper-100 dark:bg-ink-950">
              <div className="text-ink-500">{tx({ vi: 'Thay đổi trong kỳ', en: 'Change over period', zh: '区间涨跌' })}</div>
              <div className={`font-bold text-sm ${signClass(hStats.changePct)}`}>{formatPct(hStats.changePct, lang)}</div>
            </div>
            <div className="p-2.5 rounded-lg bg-paper-100 dark:bg-ink-950">
              <div className="text-ink-500">{tx({ vi: 'Cao nhất', en: 'High', zh: '最高' })}</div>
              <div className="font-bold text-sm">{formatNum(hStats.high, lang, selSpec.decimals)}</div>
            </div>
            <div className="p-2.5 rounded-lg bg-paper-100 dark:bg-ink-950">
              <div className="text-ink-500">{tx({ vi: 'Thấp nhất', en: 'Low', zh: '最低' })}</div>
              <div className="font-bold text-sm">{formatNum(hStats.low, lang, selSpec.decimals)}</div>
            </div>
          </div>
        )}
        <div className={`min-h-[230px] ${histLoading ? 'opacity-60' : ''}`}>
          {histPoints.length >= 2 ? (
            <PriceLineChart
              points={histPoints}
              range={range}
              lang={lang}
              color={selSpec.color}
              decimals={selSpec.decimals}
              unitLabel={pick(selSpec.unit, lang)}
              compare={compareSym && cmpPoints.length >= 2 ? { points: cmpPoints, color: '#F59E0B', label: pick(specOf(compareSym)!.name, lang) } : null}
            />
          ) : (
            <div className="h-[230px] flex items-center justify-center text-xs text-ink-500">
              {histLoading ? tx({ vi: 'Đang tải biểu đồ...', en: 'Loading chart...', zh: '正在加载图表...' }) : tx({ vi: 'Chưa có dữ liệu biểu đồ cho khoảng này.', en: 'No chart data for this range yet.', zh: '该区间暂无图表数据。' })}
            </div>
          )}
        </div>
        {compareSym && cmpPoints.length >= 2 && (
          <div className="flex items-center gap-4 text-[11px] text-ink-500">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-4 h-0.5" style={{ backgroundColor: selSpec.color }} />
              {pick(selSpec.name, lang)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-4 h-0.5 border-t border-dashed border-amber-500" />
              {pick(specOf(compareSym)!.name, lang)}
            </span>
          </div>
        )}
      </section>

      {/* 5. Heatmap and movers */}
      <section className={`${card} p-4 sm:p-5 space-y-4`} aria-labelledby="mc-heat">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <SectionTitle icon={Flame} id="mc-heat" sub={tx({ vi: 'Xanh là tăng, đỏ là giảm; màu càng đậm biến động càng mạnh.', en: 'Green is up, red is down; deeper colour means a bigger move.', zh: '绿色为涨，红色为跌；颜色越深波动越大。' })}>
            {tx({ vi: 'Bản đồ hiệu suất hàng hóa', en: 'Commodity performance map', zh: '大宗商品表现热力图' })}
          </SectionTitle>
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
            {PERF_KEYS.map((p) => (
              <button key={p.id} type="button" className={chip(perf === p.id)} onClick={() => setPerf(p.id)}>
                {pick(p.label, lang)}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-1.5">
          {COMMODITIES.filter((c) => c.group !== 'markets').map((c) => {
            const q = quote(c.symbol);
            const v = q ? q[perf] : null;
            return (
              <button
                key={c.symbol}
                type="button"
                onClick={() => {
                  setSelected(c.symbol);
                  setGroup(c.group);
                }}
                className="p-2.5 rounded-lg text-left text-ink-950 dark:text-white transition-transform hover:scale-[1.02]"
                style={{ backgroundColor: heatColor(v) }}
              >
                <div className="text-[11px] font-semibold truncate">{pick(c.name, lang)}</div>
                <div className="text-sm font-bold tabular-nums">{formatPct(v, lang, 1)}</div>
              </button>
            );
          })}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          {[
            { list: mv.up, icon: TrendingUp, title: tx({ vi: 'Tăng mạnh nhất', en: 'Top gainers', zh: '涨幅最大' }), cls: 'text-emerald-600' },
            { list: mv.down, icon: TrendingDown, title: tx({ vi: 'Giảm mạnh nhất', en: 'Top losers', zh: '跌幅最大' }), cls: 'text-rose-600' },
          ].map((b) => (
            <div key={b.title} className="p-3 rounded-xl border border-paper-200 dark:border-ink-800 space-y-1.5">
              <div className={`font-bold flex items-center gap-1.5 ${b.cls}`}>
                <b.icon className="w-4 h-4" />
                {b.title}
              </div>
              {b.list.length ? (
                b.list.map((q) => (
                  <div key={q.symbol} className="flex justify-between tabular-nums">
                    <span>{pick(specOf(q.symbol)!.name, lang)}</span>
                    <span className={`font-semibold ${signClass(q[perf])}`}>{formatPct(q[perf], lang, 1)}</span>
                  </div>
                ))
              ) : (
                <div className="text-ink-500">—</div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 6. Fuel prices */}
      <section className={`${card} p-4 sm:p-5 space-y-4`} aria-labelledby="mc-fuel">
        <SectionTitle
          icon={Fuel}
          id="mc-fuel"
          sub={
            fuel?.effectiveAt
              ? `${tx({ vi: 'Petrolimex, bảng giá cập nhật lúc', en: 'Petrolimex, price list updated at', zh: 'Petrolimex，价格表更新于' })} ${vnDateTime(fuel.effectiveAt)}${/webgia/i.test(fuel.source || '') ? ` · ${tx({ vi: 'qua webgia.com', en: 'via webgia.com', zh: '经 webgia.com' })}` : ''}${fuel.live === false ? ` · ${tx({ vi: 'bản lưu', en: 'saved copy', zh: '缓存' })}` : ''}`
              : tx({ vi: 'Giá bán lẻ Petrolimex vùng 1 và vùng 2', en: 'Petrolimex retail prices, zone 1 and zone 2', zh: 'Petrolimex 一区与二区零售价' })
          }
        >
          {tx({ vi: 'Giá xăng dầu trong nước hôm nay', en: 'Vietnam fuel prices today', zh: '今日越南成品油价格' })}
        </SectionTitle>
        {fuelItems.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="text-ink-500 border-b border-paper-200 dark:border-ink-800 text-right">
                  <th className="py-2 text-left font-semibold">{tx({ vi: 'Sản phẩm', en: 'Product', zh: '产品' })}</th>
                  <th className="py-2 font-semibold">{tx({ vi: 'Vùng 1 (đ/lít)', en: 'Zone 1 (VND/l)', zh: '一区 (越南盾/升)' })}</th>
                  <th className="py-2 font-semibold">{tx({ vi: 'Vùng 2 (đ/lít)', en: 'Zone 2 (VND/l)', zh: '二区 (越南盾/升)' })}</th>
                  {hasFuelChanges && <th className="py-2 font-semibold">{tx({ vi: 'So với kỳ trước', en: 'Vs previous', zh: '较上期' })}</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-paper-200 dark:divide-ink-800 tabular-nums">
                {fuelItems.map((f) => {
                  const d = fChanges[f.id];
                  return (
                    <tr key={f.id} className={`text-right cursor-pointer ${fuelPick === f.id ? 'bg-violet-50 dark:bg-violet-950/30' : 'hover:bg-paper-100 dark:hover:bg-ink-950'}`} onClick={() => setFuelPick(fuelPick === f.id ? '' : f.id)}>
                      <td className="py-2.5 text-left font-semibold">{lang === 'vi' ? f.name : f.nameEn}</td>
                      <td className="py-2.5 font-bold">{formatVnd(f.zone1, lang)}</td>
                      <td className="py-2.5">{f.zone2 > 0 ? formatVnd(f.zone2, lang) : '—'}</td>
                      {hasFuelChanges && <td className={`py-2.5 font-semibold ${signClass(d)}`}>{typeof d !== 'number' ? '—' : d === 0 ? '0' : `${d > 0 ? '+' : '−'}${formatVnd(Math.abs(d), lang)}`}</td>}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-xs text-ink-500">
            {fuel
              ? tx({ vi: 'Tạm thời chưa lấy được bảng giá từ Petrolimex. Xem giá chính thức tại', en: 'The Petrolimex price list is temporarily unavailable. See the official prices at', zh: '暂时无法获取 Petrolimex 价格表。官方价格见' })
              : tx({ vi: 'Đang tải bảng giá Petrolimex...', en: 'Loading the Petrolimex price list...', zh: '正在加载 Petrolimex 价格表...' })}
            {fuel && (
              <>
                {' '}
                <a href="https://www.petrolimex.com.vn/" target="_blank" rel="noopener noreferrer" className="text-violet-600 dark:text-violet-300 underline">petrolimex.com.vn</a>
              </>
            )}
          </p>
        )}
        {fuelPick && fuelHist.length >= 2 && (
          <PriceLineChart points={fuelHist} range="1y" lang={lang} color={ACCENT} decimals={0} unitLabel={tx({ vi: 'đ/lít', en: 'VND/l', zh: '越南盾/升' })} />
        )}
        {fuelPick && fuelHist.length < 2 && (
          <p className="text-[11px] text-ink-500">
            {tx({
              vi: 'VNEconomics bắt đầu lưu các lần điều chỉnh giá từ 18/12/2026; biểu đồ sẽ hiện sau kỳ điều chỉnh tiếp theo.',
              en: 'VNEconomics started recording price changes on 18/12/2026; the chart appears after the next adjustment.',
              zh: 'VNEconomics 自 2026 年 12 月 18 日起记录调价；下次调价后将显示图表。',
            })}
          </p>
        )}
        {(ron95 || dieselV) && (rb || ho) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { pump: ron95, world: rb, label: tx({ vi: 'Xăng RON 95 so với xăng thế giới (RBOB)', en: 'RON 95 vs world gasoline (RBOB)', zh: 'RON 95 与国际汽油 (RBOB)' }) },
              { pump: dieselV, world: ho, label: tx({ vi: 'Dầu DO so với diesel thế giới (ULSD)', en: 'Diesel vs world diesel (ULSD)', zh: '柴油与国际柴油 (ULSD)' }) },
            ].map((r) => {
              if (!r.pump || !r.world) return null;
              const worldVnd = (r.world.price / 3.785411784) * usdVnd;
              const share = worldCostShare(r.pump.zone1, r.world.price, usdVnd);
              return (
                <div key={r.label} className="p-3 rounded-xl border border-paper-200 dark:border-ink-800 space-y-2 text-xs">
                  <div className="font-bold">{r.label}</div>
                  <div className="flex justify-between tabular-nums">
                    <span className="text-ink-500">{tx({ vi: 'Giá bán lẻ vùng 1', en: 'Zone 1 pump price', zh: '一区零售价' })}</span>
                    <span className="font-semibold">{formatVnd(r.pump.zone1, lang)} {tx({ vi: 'đ/lít', en: 'VND/l', zh: '越南盾/升' })}</span>
                  </div>
                  <div className="flex justify-between tabular-nums">
                    <span className="text-ink-500">{tx({ vi: 'Giá thế giới quy đổi', en: 'World price in dong', zh: '国际价格换算' })}</span>
                    <span className="font-semibold">{formatVnd(worldVnd, lang)} {tx({ vi: 'đ/lít', en: 'VND/l', zh: '越南盾/升' })}</span>
                  </div>
                  <div className="h-2 rounded-full bg-paper-200 dark:bg-ink-800 overflow-hidden">
                    <div className="h-full bg-[#7C3AED]" style={{ width: `${Math.min(100, share)}%` }} />
                  </div>
                  <div className="text-[11px] text-ink-500">
                    {tx({ vi: 'Giá thế giới chiếm khoảng', en: 'World cost is about', zh: '国际成本约占' })} <strong>{formatNum(share, lang, 0)}%</strong>{' '}
                    {tx({
                      vi: 'giá bán lẻ; phần còn lại là thuế, phí, quỹ bình ổn, vận chuyển và chi phí kinh doanh (ước tính giảng dạy).',
                      en: 'of the pump price; the rest is taxes, fees, the stabilisation fund, freight and retail costs (teaching estimate).',
                      zh: '零售价；其余为税费、平准基金、运费与经营成本 (教学估算)。',
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
        <a href={fuel?.sourceUrl || 'https://www.petrolimex.com.vn/'} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[11px] text-[#7C3AED] font-semibold hover:underline">
          {tx({ vi: 'Nguồn: Petrolimex', en: 'Source: Petrolimex', zh: '来源：Petrolimex' })}
          <ExternalLink className="w-3 h-3" />
        </a>
      </section>

      {/* 7. Vietnam macro series */}
      <section className={`${card} p-4 sm:p-5 space-y-4`} aria-labelledby="mc-macro">
        <SectionTitle
          icon={Building2}
          id="mc-macro"
          sub={`${macro?.weo || 'IMF World Economic Outlook'} · ${tx({ vi: 'phần gạch chéo là dự báo', en: 'hatched bars are projections', zh: '斜线柱为预测值' })}`}
        >
          {tx({ vi: 'Vĩ mô Việt Nam 2000 đến nay và dự báo', en: 'Vietnam macro since 2000 and outlook', zh: '越南宏观经济 2000 年至今及展望' })}
        </SectionTitle>
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {IMF_INDICATORS.map((i) => (
            <button key={i.id} type="button" className={chip(indicator === i.id)} onClick={() => setIndicator(i.id)}>
              {pick(i.label, lang)}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-ink-500">
            {pick(indSpec.hint, lang)} ({pick(indSpec.unit, lang)})
          </span>
          <label className="inline-flex items-center gap-1.5">
            <span className="text-ink-500">{tx({ vi: 'So với', en: 'Compare with', zh: '对比' })}</span>
            <select value={peer} onChange={(e) => setPeer(e.target.value)} className="px-2 py-1 rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-950">
              <option value="">—</option>
              {COUNTRIES.filter((c) => c.code !== 'VNM').map((c) => (
                <option key={c.code} value={c.code}>
                  {pick(c.name, lang)}
                </option>
              ))}
            </select>
          </label>
        </div>
        {vnSeries.length >= 2 ? (
          <YearBarChart
            series={vnSeries}
            lang={lang}
            color={ACCENT}
            decimals={indSpec.decimals}
            unit={pick(indSpec.unit, lang)}
            forecastLabel={forecastLabel}
            overlay={peer && peerSeries.length >= 2 ? { series: peerSeries, color: '#F59E0B', label: pick(COUNTRIES.find((c) => c.code === peer)!.name, lang) } : null}
          />
        ) : (
          <div className="h-[230px] flex items-center justify-center text-xs text-ink-500">{tx({ vi: 'Đang tải số liệu IMF...', en: 'Loading IMF data...', zh: '正在加载 IMF 数据...' })}</div>
        )}
        {vnSeries.length >= 2 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs tabular-nums">
            <div className="p-2.5 rounded-lg bg-paper-100 dark:bg-ink-950">
              <div className="text-ink-500">
                {tx({ vi: 'Năm thực tế gần nhất', en: 'Latest actual', zh: '最新实际值' })} {actual ? `(${actual.year})` : ''}
              </div>
              <div className="font-bold text-sm">{formatNum(actual?.value ?? null, lang, indSpec.decimals)}</div>
            </div>
            <div className="p-2.5 rounded-lg bg-paper-100 dark:bg-ink-950">
              <div className="text-ink-500">
                {forecastLabel} {cy} / {cy + 1}
              </div>
              <div className="font-bold text-sm">
                {formatNum(valueAt(vnSeries, cy), lang, indSpec.decimals)} / {formatNum(valueAt(vnSeries, cy + 1), lang, indSpec.decimals)}
              </div>
            </div>
            <div className="p-2.5 rounded-lg bg-paper-100 dark:bg-ink-950">
              <div className="text-ink-500">{tx({ vi: 'Bình quân 2015–2019', en: 'Average 2015–2019', zh: '2015–2019 平均' })}</div>
              <div className="font-bold text-sm">{formatNum(averageBetween(vnSeries, 2015, 2019), lang, indSpec.decimals)}</div>
            </div>
            <div className="p-2.5 rounded-lg bg-paper-100 dark:bg-ink-950">
              {indicator === 'NGDPDPC' || indicator === 'NGDPD' || indicator === 'PPPPC' ? (
                <>
                  <div className="text-ink-500">{tx({ vi: 'Tăng bình quân/năm 2015–', en: 'CAGR 2015–', zh: '年均增长 2015–' })}{cy}</div>
                  <div className="font-bold text-sm">{formatPct(cagr(vnSeries, 2015, cy), lang, 1)}</div>
                </>
              ) : (
                <>
                  <div className="text-ink-500">{tx({ vi: 'Bình quân 2021–2025', en: 'Average 2021–2025', zh: '2021–2025 平均' })}</div>
                  <div className="font-bold text-sm">{formatNum(averageBetween(vnSeries, 2021, 2025), lang, indSpec.decimals)}</div>
                </>
              )}
            </div>
          </div>
        )}
        {macro && (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <caption className="text-left text-[11px] text-ink-500 pb-1.5">
                {tx({ vi: 'Bảng chỉ tiêu chính (IMF, năm in nghiêng là dự báo)', en: 'Key indicators (IMF, italic years are projections)', zh: '主要指标 (IMF，斜体年份为预测)' })}
              </caption>
              <thead>
                <tr className="text-ink-500 border-b border-paper-200 dark:border-ink-800 text-right">
                  <th className="py-2 text-left font-semibold">{tx({ vi: 'Chỉ tiêu', en: 'Indicator', zh: '指标' })}</th>
                  {yearsTable.map((y) => (
                    <th key={y} className={`py-2 px-1 font-semibold ${y >= cy ? 'italic text-[#7C3AED]' : ''} ${y === cy - 3 ? 'hidden sm:table-cell' : ''}`}>
                      {y}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-paper-200 dark:divide-ink-800 tabular-nums">
                {IMF_INDICATORS.map((i) => {
                  const s = imfSeries(macro, i.id);
                  return (
                    <tr key={i.id} className="text-right">
                      <td className="py-2 text-left">
                        <button type="button" className="font-semibold hover:text-[#7C3AED] text-left" onClick={() => setIndicator(i.id)}>
                          {pick(i.label, lang)}
                        </button>
                        <div className="text-[10px] text-ink-500">{pick(i.unit, lang)}</div>
                      </td>
                      {yearsTable.map((y) => (
                        <td key={y} className={`py-2 px-1 ${y >= cy ? 'italic' : ''} ${y === cy - 3 ? 'hidden sm:table-cell' : ''}`}>
                          {formatNum(valueAt(s, y), lang, i.decimals)}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* 8. Structure (World Bank) */}
      {macro && Object.keys(macro.wb || {}).length > 0 && (
        <section className={`${card} p-4 sm:p-5 space-y-3`} aria-labelledby="mc-structure">
          <SectionTitle icon={Globe2} id="mc-structure" sub={tx({ vi: 'World Bank, tỷ lệ so với GDP, năm gần nhất có số liệu', en: 'World Bank, share of GDP, latest available year', zh: '世界银行，占 GDP 比例，最新可得年份' })}>
            {tx({ vi: 'Cấu trúc nền kinh tế mở', en: 'Structure of an open economy', zh: '开放型经济结构' })}
          </SectionTitle>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {WB_INDICATORS.map((w) => {
              const s = wbSeries(macro, w.id);
              const last = s[s.length - 1];
              if (!last) return null;
              const prev10 = s.find((p) => p.year === last.year - 10);
              return (
                <div key={w.id} className="p-3 rounded-xl border border-paper-200 dark:border-ink-800 space-y-1">
                  <div className="text-[11px] font-semibold text-ink-500">{pick(w.label, lang)}</div>
                  <div className="flex items-end justify-between gap-2">
                    <div className="text-xl font-bold tabular-nums">{formatNum(last.value, lang, w.decimals)}% <span className="text-[10px] font-normal text-ink-500">GDP · {last.year}</span></div>
                    <Sparkline values={s.map((p) => p.value)} width={70} height={24} />
                  </div>
                  {prev10 && (
                    <div className="text-[10px] text-ink-500">
                      {last.year - 10}: {formatNum(prev10.value, lang, w.decimals)}%
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 9. Peers */}
      <section className={`${card} p-4 sm:p-5 space-y-4`} aria-labelledby="mc-peers">
        <SectionTitle icon={Scale} id="mc-peers" sub={tx({ vi: 'Việt Nam so với Trung Quốc, Ấn Độ và 6 nước ASEAN theo IMF', en: 'Vietnam against China, India and six ASEAN economies (IMF)', zh: '越南与中国、印度及东盟六国对比 (IMF)' })}>
          {tx({ vi: 'So sánh khu vực', en: 'Regional comparison', zh: '区域对比' })}
        </SectionTitle>
        <div className="flex flex-wrap gap-2 items-center">
          <select value={cmpInd} onChange={(e) => setCmpInd(e.target.value)} className="px-2.5 py-1.5 rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-950 text-xs" aria-label={tx({ vi: 'Chỉ tiêu', en: 'Indicator', zh: '指标' })}>
            {IMF_INDICATORS.map((i) => (
              <option key={i.id} value={i.id}>
                {pick(i.label, lang)}
              </option>
            ))}
          </select>
          {[cy - 1, cy, cy + 1].map((y) => (
            <button key={y} type="button" className={chip(cmpYear === y)} onClick={() => setCmpYear(y)}>
              {y}
              {y >= cy ? '*' : ''}
            </button>
          ))}
        </div>
        <div className="space-y-1.5">
          {ranking.map((r) => {
            const c = COUNTRIES.find((x) => x.code === r.code)!;
            const vn = r.code === 'VNM';
            return (
              <div key={r.code} className={`flex items-center gap-2 text-xs ${vn ? 'font-bold' : ''}`}>
                <span className="w-5 text-right text-ink-500 tabular-nums">{r.rank}</span>
                <span className="w-28 sm:w-32 truncate">
                  {c.flag} {pick(c.name, lang)}
                </span>
                <div className="flex-1 h-4 rounded bg-paper-100 dark:bg-ink-950 overflow-hidden">
                  <div className="h-full rounded" style={{ width: `${(Math.abs(r.value) / rankMax) * 100}%`, backgroundColor: vn ? ACCENT : r.value < 0 ? '#FDA4AF' : '#CBD5E1' }} />
                </div>
                <span className="w-20 text-right tabular-nums">{formatNum(r.value, lang, cmpSpec.decimals)}</span>
              </div>
            );
          })}
          {!ranking.length && <p className="text-xs text-ink-500">{tx({ vi: 'Đang tải số liệu IMF...', en: 'Loading IMF data...', zh: '正在加载 IMF 数据...' })}</p>}
        </div>
        <p className="text-[11px] text-ink-500">
          * {forecastLabel}. {pick(cmpSpec.unit, lang)}.
        </p>
      </section>

      {/* 10. Transmission */}
      <section className={`${card} p-4 sm:p-5 space-y-3`} aria-labelledby="mc-why">
        <SectionTitle icon={Activity} id="mc-why">
          {tx({ vi: 'Hàng hóa thế giới tác động đến Việt Nam thế nào?', en: 'How world commodities reach Vietnam', zh: '国际大宗商品如何影响越南' })}
        </SectionTitle>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {TRANSMISSION.map((c) => (
            <div key={c.id} className="p-3.5 rounded-xl border border-paper-200 dark:border-ink-800 space-y-1">
              <div className="text-sm font-bold">{pick(c.title, lang)}</div>
              <p className="text-xs text-ink-600 dark:text-ink-300 leading-relaxed">{pick(c.body, lang)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 11. FAQ */}
      <section className={`${card} p-4 sm:p-5 space-y-3`} aria-labelledby="mc-faq">
        <SectionTitle icon={HelpCircle} id="mc-faq">
          {tx({ vi: 'Câu hỏi thường gặp', en: 'Frequently asked questions', zh: '常见问题' })}
        </SectionTitle>
        <div className="divide-y divide-paper-200 dark:divide-ink-800">
          {faq.map((f, i) => (
            <details key={f.q} className="group py-2.5" open={i === 0}>
              <summary className="cursor-pointer list-none flex items-start justify-between gap-3 text-sm font-semibold text-ink-900 dark:text-paper-100">
                <h3 className="text-sm font-semibold">{f.q}</h3>
                <span className="text-[#7C3AED] group-open:rotate-45 transition-transform text-lg leading-none">+</span>
              </summary>
              <p className="mt-2 text-xs text-ink-600 dark:text-ink-300 leading-relaxed">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <p className="text-[11px] text-ink-500 leading-relaxed">
        {pick(DISCLAIMER, lang)} {tx({ vi: 'Nguồn', en: 'Sources', zh: '来源' })}: {commodities?.source || 'Yahoo Finance'} · Petrolimex · {macro?.source || 'IMF • World Bank'} ·{' '}
        {tx({ vi: 'Cục Thống kê', en: 'General Statistics Office', zh: '越南统计局' })}.
      </p>
    </div>
  );
};
