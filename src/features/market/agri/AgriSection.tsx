import React, { useEffect, useMemo, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, CalendarRange, Coffee, Globe2, HelpCircle, LineChart, RefreshCw, Sprout, Wheat } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { PriceLineChart, Sparkline } from '../macro/MacroCharts.tsx';
import { formatPct, historyStats, signClass, vnDateTime, type HistoryRange } from '../macro/macroModel.ts';
import {
  AGRI_RANGES,
  type AgriData,
  type AgriHistory,
  type AgriItem,
  type AgriLang,
  type AgriRange,
  type AgriSeason,
  type Tri,
  agriMovers,
  averageChange,
  averagePrice,
  byGroup,
  cnyHalfKgToVndKg,
  coffeeBasis,
  formatDay,
  formatDelta,
  formatPrice,
  monthName,
  pickTri,
  rangePct,
  seasonPeaks,
  unitLabel,
  usdTonneToVndKg,
} from './agriModel.ts';
import { AGRI_DISCLAIMER, AGRI_SOURCES, type AgriFaqItem } from './agriContent.ts';
import { fetchAgriHistory } from './agriService.ts';

const ACCENT = '#4D7C0F';
const card = 'rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900';
const th = 'py-2 px-2 font-semibold text-right whitespace-nowrap';
const td = 'py-2 px-2 text-right whitespace-nowrap';
const chip = (active: boolean) =>
  `shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
    active
      ? 'bg-[#4D7C0F] text-white border-[#4D7C0F]'
      : 'bg-paper-100 dark:bg-ink-950 border-paper-300 dark:border-ink-800 text-ink-700 dark:text-paper-200 hover:border-[#4D7C0F]'
  }`;

function SectionTitle({ icon: Icon, id, children, sub }: { icon: React.ElementType; id: string; children: React.ReactNode; sub?: React.ReactNode }) {
  return (
    <div className="space-y-0.5">
      <h2 id={id} className="font-serif text-lg sm:text-xl font-bold text-ink-950 dark:text-paper-50 flex items-center gap-2">
        <Icon className="w-4 h-4 shrink-0" style={{ color: ACCENT }} />
        <span>{children}</span>
      </h2>
      {sub && <p className="text-xs text-ink-500">{sub}</p>}
    </div>
  );
}

const CHART_RANGE: Record<AgriRange, HistoryRange> = { '3mo': '3mo', '1y': '1y', '5y': '5y', max: '10y' };

type Filter = 'all' | 'durian' | 'fruit' | 'veg';
const FILTERS: { id: Filter; label: Tri }[] = [
  { id: 'all', label: { vi: 'Tất cả', en: 'All', zh: '全部' } },
  { id: 'durian', label: { vi: 'Sầu riêng', en: 'Durian', zh: '榴莲' } },
  { id: 'fruit', label: { vi: 'Trái cây khác', en: 'Other fruit', zh: '其他水果' } },
  { id: 'veg', label: { vi: 'Rau củ', en: 'Vegetables', zh: '蔬菜' } },
];
const isDurian = (i: AgriItem) => i.product.startsWith('sau-rieng');

/** Monthly price level against the year's average, 100 = average. */
const SeasonBars: React.FC<{ season: AgriSeason; lang: AgriLang }> = ({ season, lang }) => {
  const span = Math.max(5, ...season.index.map((v) => (v === null ? 0 : Math.abs(v - 100))));
  const now = new Date().getMonth();
  return (
    <div className="grid grid-cols-12 gap-1 sm:gap-2" role="list">
      {season.index.map((v, m) => {
        const h = v === null ? 0 : (Math.abs(v - 100) / span) * 44;
        const up = v !== null && v >= 100;
        return (
          <div key={m} role="listitem" className="text-center text-[10px] sm:text-[11px] tabular-nums">
            <div className="h-[116px] relative">
              <div className="absolute inset-x-0 top-1/2 border-t border-paper-300 dark:border-ink-700" />
              {v !== null && (
                <>
                  <div
                    className={`absolute inset-x-[15%] rounded-sm ${up ? 'bg-emerald-600' : 'bg-rose-500'}`}
                    style={up ? { bottom: '50%', height: Math.max(2, h) } : { top: '50%', height: Math.max(2, h) }}
                  />
                  <span className={`absolute inset-x-0 ${up ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`} style={up ? { bottom: `calc(50% + ${h + 1}px)` } : { top: `calc(50% + ${h + 1}px)` }}>
                    {Math.round(Math.abs(v - 100)) === 0 ? '' : up ? '+' : '−'}
                    {Math.round(Math.abs(v - 100))}
                  </span>
                </>
              )}
            </div>
            <div className={m === now ? 'font-bold text-[#4D7C0F] dark:text-lime-400' : 'text-ink-500'}>{monthName(m, lang)}</div>
          </div>
        );
      })}
    </div>
  );
};

/** Price rows by province for one crop (coffee, pepper). */
const ProvinceTable: React.FC<{ title: string; items: AgriItem[]; lang: AgriLang; selected: string; onSelect: (id: string) => void }> = ({ title, items, lang, selected, onSelect }) => (
  <div>
    <h3 className="text-sm font-bold mb-1">{title}</h3>
    <table className="w-full text-xs tabular-nums">
      <thead>
        <tr className="text-ink-500 border-b border-paper-200 dark:border-ink-800">
          <th className="py-2 pr-2 text-left font-semibold">{tx({ vi: 'Nơi', en: 'Place', zh: '地区' })}</th>
          <th className={th}>{tx({ vi: 'đ/kg', en: 'VND/kg', zh: '越南盾/公斤' })}</th>
          <th className={th}>{tx({ vi: 'Thay đổi', en: 'Change', zh: '涨跌' })}</th>
          <th className={th}>{tx({ vi: 'Ngày', en: 'Date', zh: '日期' })}</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-paper-200 dark:divide-ink-800">
        {[...items].sort((a, b) => b.price - a.price).map((i) => (
          <tr key={i.id} className={selected === i.id ? 'bg-lime-50 dark:bg-lime-950/30' : ''}>
            <td className="py-2 pr-2 text-left">
              <button type="button" className="font-semibold text-left hover:underline" onClick={() => onSelect(i.id)}>
                {pickTri(i.region, lang)}
              </button>
            </td>
            <td className={`${td} font-bold text-sm`}>{formatPrice(i.price, lang)}</td>
            <td className={`${td} ${signClass(i.change)}`}>{formatDelta(i.change, lang)}</td>
            <td className={`${td} text-ink-500`}>{formatDay(i.date, lang)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

interface Props {
  lang: AgriLang;
  data: AgriData | null;
  faq: AgriFaqItem[];
  usdVnd: number;
  cnyVnd: number;
  loading: boolean;
  onRefresh: () => void;
}

export const AgriSection: React.FC<Props> = ({ lang, data, faq, usdVnd, cnyVnd, loading, onRefresh }) => {
  const items = useMemo(() => data?.items || [], [data]);
  const coffee = byGroup(items, 'coffee');
  const pepper = byGroup(items, 'pepper');
  const vfa = data?.vfa;
  const dom = vfa?.domestic;
  const [selected, setSelected] = useState('cf-dak-lak');
  const [range, setRange] = useState<AgriRange>('1y');
  const [history, setHistory] = useState<AgriHistory | null>(null);
  const [world, setWorld] = useState<AgriHistory | null>(null);
  const [histState, setHistState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [filter, setFilter] = useState<Filter>('all');
  const sel = items.find((i) => i.id === selected) || items[0];
  // One exchange rate applied to old prices is only fair over a short span, so London is overlaid up to 1 year
  const canCompare = sel?.group === 'coffee' && (range === '3mo' || range === '1y') && usdVnd > 0;

  useEffect(() => {
    if (!sel) return;
    let alive = true;
    setHistState('loading');
    void fetchAgriHistory(sel.id, range).then((h) => {
      if (!alive) return;
      setHistory(h);
      setHistState(h ? 'ready' : 'error');
    });
    return () => {
      alive = false;
    };
  }, [sel?.id, range]);
  useEffect(() => {
    if (!canCompare) return;
    let alive = true;
    void fetchAgriHistory('cfw-robusta', range).then((h) => {
      if (alive) setWorld(h);
    });
    return () => {
      alive = false;
    };
  }, [canCompare, range]);

  const choose = (id: string) => {
    setSelected(id);
    document.getElementById('ag-chart')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  if (!items.length) {
    return (
      <div className={`${card} p-6 text-sm text-ink-600 dark:text-ink-300 space-y-3`}>
        <p>
          {loading
            ? tx({ vi: 'Đang tải giá nông sản...', en: 'Loading farm prices...', zh: '正在加载农产品价格...' })
            : tx({ vi: 'Chưa tải được giá nông sản.', en: 'Farm prices could not be loaded.', zh: '农产品价格加载失败。' })}
        </p>
        {!loading && (
          <button type="button" className={chip(false)} onClick={onRefresh}>
            {tx({ vi: 'Tải lại', en: 'Try again', zh: '重新加载' })}
          </button>
        )}
      </div>
    );
  }

  const fragrant = dom?.rows.find((r) => r.id === 'vf-lua-thom');
  const durian = items.find((i) => i.product === 'sau-rieng-ri6-loai-dep');
  const newest = (rows: AgriItem[]) => rows.reduce((d, i) => (i.date > d ? i.date : d), '');
  const perKg = unitLabel({ currency: 'VND', unit: 'kg' }, lang);
  const heads: { key: string; label: string; price: number; change: number | null; note: string; id?: string }[] = [
    ...(coffee.length ? [{ key: 'coffee', label: tx({ vi: 'Cà phê, bình quân', en: 'Coffee, average', zh: '咖啡均价' }), price: averagePrice(coffee), change: averageChange(coffee), note: formatDay(newest(coffee), lang), id: 'cf-dak-lak' }] : []),
    ...(pepper.length ? [{ key: 'pepper', label: tx({ vi: 'Hồ tiêu, bình quân', en: 'Pepper, average', zh: '胡椒均价' }), price: averagePrice(pepper), change: averageChange(pepper), note: formatDay(newest(pepper), lang), id: 'pp-dak-lak' }] : []),
    ...(fragrant && dom ? [{ key: 'paddy', label: tx({ vi: 'Lúa thơm tươi', en: 'Fresh fragrant paddy', zh: '香稻谷（湿）' }), price: fragrant.avg, change: fragrant.change, note: tx({ vi: `Tuần đến ${formatDay(dom.to, lang)}`, en: `Week to ${formatDay(dom.to, lang)}`, zh: `截至${formatDay(dom.to, lang)}一周` }) }] : []),
    ...(durian ? [{ key: 'durian', label: tx({ vi: 'Sầu riêng Ri6 loại đẹp', en: 'Ri6 durian, select', zh: 'Ri6 榴莲（优选）' }), price: durian.price, change: durian.change, note: `${pickTri(durian.region, lang)}, ${formatDay(durian.date, lang)}`, id: durian.id }] : []),
  ];

  const stats = history ? historyStats(history.points) : null;
  const season = history?.season || null;
  const peaks = season ? seasonPeaks(season) : null;
  const worldPoints = canCompare && world ? world.points.map((p) => ({ t: p.t, v: usdTonneToVndKg(p.v, usdVnd) })) : null;
  const basis = coffeeBasis(items, usdVnd);
  const mv = agriMovers(items);
  // Durian first, then fruit, then vegetables; the same product in several places stays together
  const rank = (i: AgriItem) => (isDurian(i) ? 0 : i.group === 'fruit' ? 1 : 2);
  const produce = [...byGroup(items, 'fruit'), ...byGroup(items, 'veg')]
    .filter((i) => filter === 'all' || filter === (['durian', 'fruit', 'veg'] as const)[rank(i)])
    .sort((x, y) => rank(x) - rank(y) || x.product.localeCompare(y.product) || y.price - x.price);
  const paddy = byGroup(items, 'paddy');
  const riceWorld = byGroup(items, 'riceExport');
  const china = byGroup(items, 'china');
  const optLabel = (i: AgriItem) => [pickTri(i.name, lang), pickTri(i.stageLabel, lang), pickTri(i.region, lang)].filter(Boolean).join(' · ');
  const optGroups: { label: string; rows: AgriItem[] }[] = [
    { label: tx({ vi: 'Cà phê', en: 'Coffee', zh: '咖啡' }), rows: [...coffee, ...byGroup(items, 'coffeeWorld')] },
    { label: tx({ vi: 'Hồ tiêu', en: 'Pepper', zh: '胡椒' }), rows: pepper },
    { label: tx({ vi: 'Lúa gạo', en: 'Rice', zh: '稻米' }), rows: [...paddy, ...riceWorld] },
    { label: tx({ vi: 'Trái cây', en: 'Fruit', zh: '水果' }), rows: byGroup(items, 'fruit') },
    { label: tx({ vi: 'Rau củ', en: 'Vegetables', zh: '蔬菜' }), rows: byGroup(items, 'veg') },
    { label: tx({ vi: 'Chợ Bắc Kinh', en: 'Beijing market', zh: '北京新发地' }), rows: china },
  ];

  return (
    <div className="space-y-6">
      {/* 1. Headline prices */}
      <section className={`${card} p-4 sm:p-5 space-y-3`} aria-labelledby="ag-head">
        <div className="flex items-start justify-between gap-3">
          <SectionTitle icon={Sprout} id="ag-head" sub={data?.updatedAt ? `${tx({ vi: 'Đọc nguồn lúc', en: 'Sources read at', zh: '数据读取时间' })} ${vnDateTime(data.updatedAt)}` : undefined}>
            {tx({ vi: 'Giá chính hôm nay', en: 'Key prices today', zh: '今日主要价格' })}
          </SectionTitle>
          <button type="button" onClick={onRefresh} disabled={loading} className={`${chip(false)} inline-flex items-center gap-1.5`}>
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            {tx({ vi: 'Làm mới', en: 'Refresh', zh: '刷新' })}
          </button>
        </div>
        {data && !data.live && (
          <p className="text-xs text-amber-700 dark:text-amber-300">
            {tx({ vi: 'Tạm thời chưa đọc được nguồn. Đây là số liệu lưu gần nhất, ngày ghi ở từng dòng.', en: 'The sources cannot be read right now. These are the last saved figures; each row shows its date.', zh: '暂时无法读取来源。以下为最近保存的数据，日期见各行。' })}
          </p>
        )}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-2.5 sm:gap-3">
          {heads.map((h) => (
            <button
              key={h.key}
              type="button"
              onClick={() => (h.id ? choose(h.id) : document.getElementById('ag-rice')?.scrollIntoView({ behavior: 'smooth' }))}
              className="text-left p-3 rounded-xl border border-paper-300 dark:border-ink-800 bg-paper-100/70 dark:bg-ink-950 hover:border-[#4D7C0F] transition-colors"
            >
              <span className="block text-xs text-ink-600 dark:text-ink-300">{h.label}</span>
              <span className="block mt-1 text-xl sm:text-2xl font-bold tabular-nums">{formatPrice(h.price, lang)}</span>
              <span className="block text-[11px] text-ink-500">{perKg}</span>
              <span className={`block mt-1 text-xs font-semibold tabular-nums ${signClass(h.change)}`}>{formatDelta(h.change, lang)}</span>
              <span className="block text-[11px] text-ink-500">{h.note}</span>
            </button>
          ))}
        </div>
      </section>

      {/* 2. Coffee and pepper by province */}
      <section className={`${card} p-4 sm:p-5 space-y-4`} aria-labelledby="ag-prov">
        <SectionTitle icon={Coffee} id="ag-prov" sub={tx({ vi: 'Bấm tên tỉnh để xem biểu đồ.', en: 'Click a province to see its chart.', zh: '点击省名查看走势图。' })}>
          {tx({ vi: 'Cà phê và hồ tiêu theo tỉnh', en: 'Coffee and pepper by province', zh: '各省咖啡与胡椒价格' })}
        </SectionTitle>
        <div className="grid md:grid-cols-2 gap-6">
          {coffee.length > 0 && <ProvinceTable title={tx({ vi: 'Cà phê nhân xô', en: 'Robusta green beans', zh: '罗布斯塔生豆' })} items={coffee} lang={lang} selected={sel.id} onSelect={choose} />}
          {pepper.length > 0 && <ProvinceTable title={tx({ vi: 'Hồ tiêu đen', en: 'Black pepper', zh: '黑胡椒' })} items={pepper} lang={lang} selected={sel.id} onSelect={choose} />}
        </div>
      </section>

      {/* 3. History chart */}
      <section className={`${card} p-4 sm:p-5 space-y-4`} aria-labelledby="ag-chart">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <SectionTitle icon={LineChart} id="ag-chart" sub={unitLabel(sel, lang)}>
            {tx({ vi: 'Biểu đồ giá', en: 'Price chart', zh: '价格走势' })}: {[pickTri(sel.name, lang), pickTri(sel.region, lang)].filter(Boolean).join(', ')}
          </SectionTitle>
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
            {AGRI_RANGES.map((r) => (
              <button key={r.id} type="button" className={chip(range === r.id)} onClick={() => setRange(r.id)}>
                {pickTri(r.label, lang)}
              </button>
            ))}
          </div>
        </div>
        <select
          value={sel.id}
          onChange={(e) => setSelected(e.target.value)}
          aria-label={tx({ vi: 'Chọn mặt hàng', en: 'Choose a product', zh: '选择品种' })}
          className="w-full px-3 py-2 rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 text-sm"
        >
          {optGroups.filter((g) => g.rows.length).map((g) => (
            <optgroup key={g.label} label={g.label}>
              {g.rows.map((i) => (
                <option key={i.id} value={i.id}>
                  {optLabel(i)}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        {histState === 'ready' && history && history.points.length >= 3 ? (
          <div className="space-y-3">
            <PriceLineChart
              points={history.points}
              range={CHART_RANGE[range]}
              lang={lang}
              color={ACCENT}
              decimals={sel.currency === 'CNY' ? 2 : 0}
              unitLabel={unitLabel(sel, lang)}
              compare={worldPoints && worldPoints.length > 1 ? { points: worldPoints, color: '#C2410C', label: tx({ vi: 'London quy đổi', en: 'London, converted', zh: '伦敦换算' }) } : null}
            />
            {worldPoints && worldPoints.length > 1 && (
              <p className="text-[11px] text-ink-500 flex flex-wrap gap-x-4 gap-y-1">
                <span className="inline-flex items-center gap-1.5"><i className="w-3 h-0.5 inline-block" style={{ background: ACCENT }} />{pickTri(sel.region, lang)}</span>
                <span className="inline-flex items-center gap-1.5"><i className="w-3 h-0.5 inline-block bg-[#C2410C]" />{tx({ vi: 'Robusta London quy ra đồng theo tỷ giá hôm nay', en: 'London Robusta in dong at today\'s exchange rate', zh: '伦敦罗布斯塔按今日汇率换算为越南盾' })}</span>
              </p>
            )}
            {stats && (
              <dl className="grid grid-cols-3 gap-2 text-xs tabular-nums">
                <div><dt className="text-ink-500">{tx({ vi: 'Cả kỳ', en: 'Period', zh: '区间涨跌' })}</dt><dd className={`font-bold ${signClass(stats.changePct)}`}>{formatPct(stats.changePct, lang, 1)}</dd></div>
                <div><dt className="text-ink-500">{tx({ vi: 'Cao nhất', en: 'High', zh: '最高' })}</dt><dd className="font-bold">{formatPrice(stats.high, lang, sel.currency)}</dd></div>
                <div><dt className="text-ink-500">{tx({ vi: 'Thấp nhất', en: 'Low', zh: '最低' })}</dt><dd className="font-bold">{formatPrice(stats.low, lang, sel.currency)}</dd></div>
              </dl>
            )}
          </div>
        ) : (
          <p className="h-40 flex items-center justify-center text-center text-xs text-ink-500 px-6">
            {histState === 'loading'
              ? tx({ vi: 'Đang tải biểu đồ...', en: 'Loading chart...', zh: '正在加载走势图...' })
              : histState === 'error'
                ? tx({ vi: 'Chưa tải được lịch sử giá. Chọn lại mặt hàng để thử lại.', en: 'Price history could not be loaded. Pick the product again to retry.', zh: '价格历史加载失败，请重新选择品种。' })
                : tx({ vi: `Nguồn không cung cấp lịch sử cho mặt hàng này. Trang tự lưu giá mỗi ngày từ ${formatDay(sel.since, lang)}, biểu đồ sẽ hiện khi đủ 3 ngày.`, en: `The source publishes no history for this product. This page has saved prices daily since ${formatDay(sel.since, lang)}; the chart appears after 3 days.`, zh: `该品种来源不提供历史数据。本页自${formatDay(sel.since, lang)}起每日保存价格，满 3 天后显示走势图。` })}
          </p>
        )}
        {histState === 'ready' && season && (
          <div className="pt-4 border-t border-paper-200 dark:border-ink-800 space-y-3">
            <div>
              <h3 className="text-sm font-bold flex items-center gap-2">
                <CalendarRange className="w-4 h-4" style={{ color: ACCENT }} />
                {tx({ vi: 'Tháng nào thường được giá?', en: 'Which months tend to pay more?', zh: '哪些月份价格通常较高？' })}
              </h3>
              <p className="text-xs text-ink-500 mt-0.5">
                {tx({ vi: `% cao hoặc thấp hơn giá bình quân cả năm, trung vị ${season.years} năm (${season.from}–${season.to}).`, en: `% above or below the year's average price, median of ${season.years} years (${season.from}–${season.to}).`, zh: `相对全年均价的百分比，${season.years} 年中位数（${season.from}–${season.to}）。` })}
              </p>
            </div>
            <SeasonBars season={season} lang={lang} />
            {peaks && (
              <p className="text-xs text-ink-600 dark:text-ink-300">
                {tx({
                  vi: `Trong dữ liệu này, tháng ${peaks.high + 1} thường cao nhất và tháng ${peaks.low + 1} thường thấp nhất. ${season.years < 5 ? 'Mới có ít năm nên chỉ xem như gợi ý.' : 'Quá khứ không bảo đảm năm nay lặp lại.'}`,
                  en: `In this data ${monthName(peaks.high, 'en')} is usually the highest month and ${monthName(peaks.low, 'en')} the lowest. ${season.years < 5 ? 'With so few years, treat it as a hint only.' : 'The past does not guarantee this year repeats it.'}`,
                  zh: `数据显示 ${peaks.high + 1} 月通常最高，${peaks.low + 1} 月通常最低。${season.years < 5 ? '年份较少，仅供参考。' : '历史规律不保证今年重现。'}`,
                })}
              </p>
            )}
          </div>
        )}
      </section>

      {/* 4. Coffee against London */}
      {basis && (
        <section className={`${card} p-4 sm:p-5 space-y-3`} aria-labelledby="ag-basis">
          <SectionTitle icon={Globe2} id="ag-basis" sub={tx({ vi: `Tỷ giá ${formatPrice(usdVnd, lang)} đ/USD`, en: `At ${formatPrice(usdVnd, lang)} VND/USD`, zh: `汇率 ${formatPrice(usdVnd, lang)} 越南盾/美元` })}>
            {tx({ vi: 'Cà phê trong nước so với London', en: 'Domestic coffee against London', zh: '国内咖啡与伦敦对比' })}
          </SectionTitle>
          <dl className="grid sm:grid-cols-3 gap-3 tabular-nums">
            <div><dt className="text-xs text-ink-500">{tx({ vi: 'Trong nước, bình quân', en: 'Domestic average', zh: '国内均价' })} ({formatDay(basis.domesticDate, lang)})</dt><dd className="text-lg font-bold">{formatPrice(basis.domestic, lang)} <span className="text-xs font-normal">{perKg}</span></dd></div>
            <div><dt className="text-xs text-ink-500">Robusta London ({formatDay(basis.worldDate, lang)})</dt><dd className="text-lg font-bold">{formatPrice(basis.worldVnd, lang)} <span className="text-xs font-normal">{perKg}</span></dd><dd className="text-xs text-ink-500">{formatPrice(basis.worldUsd, lang)} {unitLabel({ currency: 'USD', unit: 't' }, lang)}</dd></div>
            <div><dt className="text-xs text-ink-500">{tx({ vi: 'Chênh lệch', en: 'Difference', zh: '差价' })}</dt><dd className="text-lg font-bold">{formatDelta(basis.diff, lang)} <span className="text-xs font-normal">{perKg}</span></dd><dd className="text-xs text-ink-500">{formatPct(basis.diffPct, lang, 1)}</dd></div>
          </dl>
          <p className="text-xs text-ink-600 dark:text-ink-300 leading-relaxed">
            {tx({ vi: 'Giá quy đổi chưa trừ cước, thuế, chế biến và hao hụt, nên chênh lệch chỉ để xem trong nước đang đắt hay rẻ tương đối so với thế giới. Hai giá có thể khác ngày.', en: 'The converted price leaves out freight, tax, processing and losses, so the gap only shows whether domestic coffee is relatively dear or cheap. The two prices may be from different days.', zh: '换算价未计运费、税费、加工与损耗，差价仅反映国内价格相对国际的高低。两个价格可能不是同一天。' })}
          </p>
        </section>
      )}

      {/* 5. Rice */}
      <section className={`${card} p-4 sm:p-5 space-y-4`} aria-labelledby="ag-rice">
        <SectionTitle icon={Wheat} id="ag-rice">{tx({ vi: 'Lúa gạo', en: 'Paddy and rice', zh: '稻谷与大米' })}</SectionTitle>
        <div className="grid md:grid-cols-2 gap-6">
          {dom && (
            <div>
              <h3 className="text-sm font-bold">{tx({ vi: 'Trong nước theo tuần (đ/kg)', en: 'Domestic, weekly (VND/kg)', zh: '国内每周价格（越南盾/公斤）' })}</h3>
              <p className="text-[11px] text-ink-500">VFA, {formatDay(dom.from, lang)} – {formatDay(dom.to, lang)}</p>
              <table className="w-full text-xs tabular-nums mt-1">
                <thead><tr className="text-ink-500 border-b border-paper-200 dark:border-ink-800">
                  <th className="py-2 pr-2 text-left font-semibold">{tx({ vi: 'Loại', en: 'Type', zh: '类别' })}</th>
                  <th className={th}>{tx({ vi: 'Bình quân', en: 'Average', zh: '均价' })}</th>
                  <th className={th}>{tx({ vi: 'Cao nhất', en: 'High', zh: '最高' })}</th>
                  <th className={th}>{tx({ vi: '± tuần', en: '± week', zh: '周涨跌' })}</th>
                </tr></thead>
                <tbody className="divide-y divide-paper-200 dark:divide-ink-800">
                  {dom.rows.map((r) => (
                    <tr key={r.id}><td className="py-2 pr-2">{pickTri(r.name, lang)}</td><td className={`${td} font-bold`}>{formatPrice(r.avg, lang)}</td><td className={td}>{formatPrice(r.max, lang)}</td><td className={`${td} ${signClass(r.change)}`}>{formatDelta(r.change, lang)}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div className="space-y-5">
            {vfa?.export && (
              <div>
                <h3 className="text-sm font-bold">{tx({ vi: 'Gạo xuất khẩu (USD/tấn)', en: 'Export rice (USD/tonne)', zh: '出口大米（美元/吨）' })}</h3>
                <p className="text-[11px] text-ink-500">VFA, {formatDay(vfa.export.date, lang)}</p>
                <table className="w-full text-xs tabular-nums mt-1">
                  <thead><tr className="text-ink-500 border-b border-paper-200 dark:border-ink-800">
                    <th className="py-2 pr-2 text-left font-semibold">{tx({ vi: 'Nước, loại', en: 'Origin, grade', zh: '产地、等级' })}</th>
                    <th className={th}>{tx({ vi: 'Khoảng giá', en: 'Range', zh: '区间' })}</th>
                    <th className={th}>±</th>
                  </tr></thead>
                  <tbody className="divide-y divide-paper-200 dark:divide-ink-800">
                    {vfa.export.rows.map((r) => (
                      <tr key={`${r.country.en}-${r.grade.en}`} className={r.country.en === 'Vietnam' ? 'font-semibold' : ''}>
                        <td className="py-1.5 pr-2">{pickTri(r.country, lang)}, {pickTri(r.grade, lang)}</td><td className={td}>{r.low}–{r.high}</td><td className={`${td} ${signClass(r.change)}`}>{formatDelta(r.change, lang)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
        {(paddy.length > 0 || riceWorld.length > 0) && (
          <div>
            <h3 className="text-sm font-bold">{tx({ vi: 'Chuỗi giá của Bộ Nông nghiệp và Môi trường', en: 'Ministry of Agriculture price series', zh: '农业与环境部价格序列' })}</h3>
            <p className="text-[11px] text-ink-500">{tx({ vi: 'Lúa là lúa khô tại vựa. Bấm tên để xem biểu đồ.', en: 'Paddy is dried paddy at the depot. Click a name for its chart.', zh: '稻谷为粮仓干谷。点击名称查看走势图。' })}</p>
            <div className="overflow-x-auto">
              <table className="w-full text-xs tabular-nums mt-1">
                <thead><tr className="text-ink-500 border-b border-paper-200 dark:border-ink-800">
                  <th className="py-2 pr-2 text-left font-semibold">{tx({ vi: 'Mặt hàng', en: 'Product', zh: '品种' })}</th>
                  <th className={th}>{tx({ vi: 'Giá', en: 'Price', zh: '价格' })}</th>
                  <th className={th}>{tx({ vi: '1 tháng', en: '1M', zh: '1 个月' })}</th>
                  <th className={th}>{tx({ vi: '1 năm', en: '1Y', zh: '1 年' })}</th>
                  <th className={`${th} hidden sm:table-cell`}>{tx({ vi: 'Ngày', en: 'Date', zh: '日期' })}</th>
                </tr></thead>
                <tbody className="divide-y divide-paper-200 dark:divide-ink-800">
                  {[...paddy, ...riceWorld].map((i) => (
                    <tr key={i.id}>
                      <td className="py-2 pr-2"><button type="button" className="font-semibold text-left hover:underline" onClick={() => choose(i.id)}>{pickTri(i.name, lang)}</button>
                        <span className="block text-[11px] text-ink-500">{pickTri(i.region, lang)}<span className="sm:hidden">, {formatDay(i.date, lang)}</span></span></td>
                      <td className={td}><strong className="text-sm">{formatPrice(i.price, lang, i.currency)}</strong> <span className="text-ink-500 block sm:inline">{unitLabel(i, lang)}</span></td>
                      <td className={`${td} ${signClass(i.ch1m)}`}>{formatPct(i.ch1m, lang, 1)}</td>
                      <td className={`${td} ${signClass(i.ch1y)}`}>{formatPct(i.ch1y, lang, 1)}</td>
                      <td className={`${td} hidden sm:table-cell text-ink-500`}>{formatDay(i.date, lang)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      {/* 6. Fruit and vegetables */}
      <section className={`${card} p-4 sm:p-5 space-y-3`} aria-labelledby="ag-produce">
        <SectionTitle icon={Sprout} id="ag-produce" sub={tx({ vi: 'Đơn vị đ/kg. Mỗi nơi báo giá vào ngày khác nhau nên bảng ghi ngày riêng từng dòng.', en: 'VND/kg. Places report on different days, so every row carries its own date.', zh: '单位：越南盾/公斤。各地报价日期不同，每行单独标注。' })}>
          {tx({ vi: 'Sầu riêng, trái cây và rau củ', en: 'Durian, fruit and vegetables', zh: '榴莲、水果与蔬菜' })}
        </SectionTitle>
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
          {FILTERS.map((f) => (
            <button key={f.id} type="button" aria-pressed={filter === f.id} className={chip(filter === f.id)} onClick={() => setFilter(f.id)}>
              {pickTri(f.label, lang)}
            </button>
          ))}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs tabular-nums">
            <thead><tr className="text-ink-500 border-b border-paper-200 dark:border-ink-800">
              <th className="py-2 pr-2 text-left font-semibold">{tx({ vi: 'Mặt hàng', en: 'Product', zh: '品种' })}</th>
              <th className={th}>{tx({ vi: 'Giá', en: 'Price', zh: '价格' })}</th>
              <th className={th}>{tx({ vi: '1 tháng', en: '1M', zh: '1 个月' })}</th>
              <th className={th}>{tx({ vi: '1 năm', en: '1Y', zh: '1 年' })}</th>
              <th className={`${th} hidden sm:table-cell`}>{tx({ vi: 'Thấp–cao 1 năm', en: '1Y low–high', zh: '一年低–高' })}</th>
              <th className={`${th} hidden sm:table-cell`}>{tx({ vi: '3 tháng', en: '3M', zh: '3 个月' })}</th>
              <th className={`${th} hidden sm:table-cell`}>{tx({ vi: 'Ngày', en: 'Date', zh: '日期' })}</th>
            </tr></thead>
            <tbody className="divide-y divide-paper-200 dark:divide-ink-800">
              {produce.map((i) => {
                const pos = rangePct(i);
                return (
                  <tr key={i.id}>
                    <td className="py-2 pr-2 min-w-[130px]">
                      <button type="button" className="font-semibold text-left hover:underline" onClick={() => choose(i.id)}>{pickTri(i.name, lang)}</button>
                      <span className="block text-[11px] text-ink-500">{pickTri(i.stageLabel, lang)}, {pickTri(i.region, lang)}<span className="sm:hidden">, {formatDay(i.date, lang)}</span></span>
                    </td>
                    <td className={`${td} font-bold text-sm`}>{formatPrice(i.price, lang)}</td>
                    <td className={`${td} ${signClass(i.ch1m)}`}>{formatPct(i.ch1m, lang, 0)}</td>
                    <td className={`${td} ${signClass(i.ch1y)}`}>{formatPct(i.ch1y, lang, 0)}</td>
                    <td className={`${td} hidden sm:table-cell`}>
                      {pos === null ? '—' : (
                        <span className="inline-block w-24 text-[10px] text-ink-500">
                          <span className="block h-1.5 rounded-full bg-paper-300 dark:bg-ink-700 relative"><i className="absolute -top-0.5 w-2.5 h-2.5 rounded-full bg-[#4D7C0F]" style={{ left: `calc(${pos}% - 5px)` }} /></span>
                          <span className="flex justify-between mt-1"><span>{formatPrice(i.low52, lang)}</span><span>{formatPrice(i.high52, lang)}</span></span>
                        </span>
                      )}
                    </td>
                    <td className={`${td} hidden sm:table-cell`}><Sparkline values={i.spark} /></td>
                    <td className={`${td} hidden sm:table-cell text-ink-500`}>{formatDay(i.date, lang)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {china.length > 0 && cnyVnd > 0 && (
          <div className="pt-3 border-t border-paper-200 dark:border-ink-800">
            <h3 className="text-sm font-bold">{tx({ vi: 'Bán ở Bắc Kinh bao nhiêu?', en: 'What do they sell for in Beijing?', zh: '北京市场卖多少钱？' })}</h3>
            <p className="text-xs text-ink-500">{tx({ vi: 'Giá bình quân tháng tại chợ đầu mối Tân Phát Địa, hàng từ mọi nước, quy ra đồng theo tỷ giá hôm nay.', en: 'Monthly average at the Xinfadi wholesale market, all origins, converted at today\'s rate.', zh: '新发地批发市场月均价，含各产地，按今日汇率换算。' })}</p>
            <ul className="mt-2 grid sm:grid-cols-2 gap-x-6 text-xs tabular-nums">
              {china.map((i) => (
                <li key={i.id} className="flex justify-between gap-3 py-1.5 border-b border-paper-200 dark:border-ink-800">
                  <button type="button" className="font-semibold hover:underline" onClick={() => choose(i.id)}>{pickTri(i.name, lang)}</button>
                  <span><strong>{formatPrice(cnyHalfKgToVndKg(i.price, cnyVnd), lang)}</strong> {perKg} <span className="text-ink-500">({formatDay(i.date, lang, true)})</span></span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* 7. Movers */}
      {(mv.up.length > 0 || mv.down.length > 0) && (
        <section className={`${card} p-4 sm:p-5 space-y-3`} aria-labelledby="ag-movers">
          <SectionTitle icon={ArrowUpRight} id="ag-movers" sub={tx({ vi: 'So với khoảng 30 ngày trước, mỗi mặt hàng lấy nơi có chuỗi giá dài nhất.', en: 'Against about 30 days earlier, using the place with the longest record for each product.', zh: '与约 30 天前相比，每个品种取记录最长的地区。' })}>
            {tx({ vi: 'Tăng giảm mạnh trong tháng', en: 'Biggest moves this month', zh: '本月涨跌最大' })}
          </SectionTitle>
          <div className="grid sm:grid-cols-2 gap-6 text-xs">
            {([['up', mv.up, ArrowUpRight, tx({ vi: 'Tăng', en: 'Up', zh: '上涨' })], ['down', mv.down, ArrowDownRight, tx({ vi: 'Giảm', en: 'Down', zh: '下跌' })]] as const).map(([k, rows, Icon, label]) => (
              <div key={k}>
                <h3 className={`font-bold flex items-center gap-1 ${k === 'up' ? 'text-emerald-600' : 'text-rose-600'}`}><Icon className="w-3.5 h-3.5" />{label}</h3>
                <ul className="divide-y divide-paper-200 dark:divide-ink-800">
                  {rows.map((i) => (
                    <li key={i.id} className="flex justify-between gap-3 py-2">
                      <button type="button" className="text-left hover:underline" onClick={() => choose(i.id)}>{pickTri(i.name, lang)}, {pickTri(i.region, lang)}</button>
                      <strong className={`tabular-nums ${signClass(i.ch1m)}`}>{formatPct(i.ch1m, lang, 0)}</strong>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 8. FAQ */}
      <section className={`${card} p-4 sm:p-5 space-y-3`} aria-labelledby="ag-faq">
        <SectionTitle icon={HelpCircle} id="ag-faq">{tx({ vi: 'Câu hỏi thường gặp', en: 'Frequently asked questions', zh: '常见问题' })}</SectionTitle>
        <div className="divide-y divide-paper-200 dark:divide-ink-800">
          {faq.map((f, i) => (
            <details key={f.q} className="group py-2.5" open={i === 0}>
              <summary className="cursor-pointer list-none flex items-start justify-between gap-3 text-ink-900 dark:text-paper-100">
                <h3 className="text-sm font-semibold">{f.q}</h3>
                <span className="text-[#4D7C0F] group-open:rotate-45 transition-transform text-lg leading-none">+</span>
              </summary>
              <p className="mt-2 text-xs text-ink-600 dark:text-ink-300 leading-relaxed">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* 9. Sources */}
      <footer className="text-[11px] text-ink-500 leading-relaxed space-y-2">
        <ul className="space-y-1">
          {AGRI_SOURCES.map((s) => {
            const st = data?.sources[s.key];
            return (
              <li key={s.key}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="font-semibold underline">{pickTri(s.name, lang)}</a>: {pickTri(s.note, lang)}
                {st?.at ? ` (${tx({ vi: 'đọc lúc', en: 'read at', zh: '读取于' })} ${vnDateTime(st.at)})` : ''}
              </li>
            );
          })}
        </ul>
        <p>{pickTri(AGRI_DISCLAIMER, lang)}</p>
      </footer>
    </div>
  );
};
