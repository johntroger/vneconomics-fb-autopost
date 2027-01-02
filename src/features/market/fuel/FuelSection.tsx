import React, { useEffect, useMemo, useState } from 'react';
import { Calculator, CalendarClock, ExternalLink, Fuel, HelpCircle, Layers, LineChart, ListOrdered, Receipt, RefreshCw } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { PriceLineChart } from '../macro/MacroCharts.tsx';
import { fetchCommodityHistory } from '../macro/macroService.ts';
import {
  type CommoditiesData,
  type CommodityHistory,
  type FuelData,
  type MacroLang,
  formatFullDate,
  formatNum,
  formatPct,
  formatVnd,
  pick,
  vnDateTime,
} from '../macro/macroModel.ts';
import { PRICE_PARTS, type FuelFaqItem } from './fuelContent.ts';
import {
  type FuelId,
  type Zone,
  FUEL_PRODUCTS,
  TAX_AS_OF,
  TAX_RELIEF_END,
  applyTaxes,
  fuelName,
  monthlyCost,
  nextReview,
  priceAt,
  priceOf,
  productOf,
  reviewRows,
  stepSeries,
  worldPerLitre,
  yearStats,
} from './fuelModel.ts';

interface Props {
  lang: MacroLang;
  faq: FuelFaqItem[];
  fuel: FuelData | null;
  commodities: CommoditiesData | null;
  usdVndFallback: number;
  refreshing: boolean;
  onRefresh: () => void;
}

const card = 'rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900';
const chip = (active: boolean) =>
  `shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
    active
      ? 'bg-[#C2410C] text-white border-[#C2410C]'
      : 'bg-paper-100 dark:bg-ink-950 border-paper-300 dark:border-ink-700 text-ink-700 dark:text-paper-200 hover:border-[#C2410C]'
  }`;
const input = 'w-full px-3 py-2 rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 tabular-nums text-sm';
const HEADLINE: FuelId[] = ['ron95-iii', 'ron92', 'do-005s'];
const RANGES = [
  { days: 91, axis: '3mo', label: { vi: '3 tháng', en: '3 months', zh: '3 个月' } },
  { days: 182, axis: '6mo', label: { vi: '6 tháng', en: '6 months', zh: '6 个月' } },
  { days: 365, axis: '1y', label: { vi: '1 năm', en: '1 year', zh: '1 年' } },
  { days: 730, axis: '1y', label: { vi: 'Toàn bộ', en: 'All', zh: '全部' } },
] as const;
const VEHICLES = [
  { id: 'moto', label: { vi: 'Xe máy', en: 'Motorbike', zh: '摩托车' }, km: 600, l100: 2, fuel: 'ron95-iii' },
  { id: 'car', label: { vi: 'Ô tô 5 chỗ', en: 'Small car', zh: '五座轿车' }, km: 1000, l100: 7, fuel: 'ron95-iii' },
  { id: 'suv', label: { vi: 'SUV 7 chỗ', en: 'SUV', zh: '七座 SUV' }, km: 1200, l100: 9, fuel: 'ron95-iii' },
  { id: 'truck', label: { vi: 'Xe tải nhẹ máy dầu', en: 'Light diesel truck', zh: '轻型柴油货车' }, km: 3000, l100: 11, fuel: 'do-005s' },
] as const;

/** Pump prices: a rise is bad news for the reader, so rises are red and falls are green. */
const moveClass = (v: number | null | undefined) =>
  !v ? 'text-ink-500' : v > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400';

function Title({ icon: Icon, id, children, sub }: { icon: React.ElementType; id: string; children: React.ReactNode; sub?: React.ReactNode }) {
  return (
    <div className="space-y-0.5">
      <h2 id={id} className="font-serif text-lg sm:text-xl font-bold text-ink-950 dark:text-paper-50 flex items-center gap-2">
        <Icon className="w-5 h-5 shrink-0 text-[#EA580C]" />
        {children}
      </h2>
      {sub ? <p className="text-xs text-ink-500">{sub}</p> : null}
    </div>
  );
}

export const FuelSection: React.FC<Props> = ({ lang, faq, fuel, commodities, usdVndFallback, refreshing, onRefresh }) => {
  const [now] = useState(() => Date.now());
  const nowT = Math.floor(now / 1000);
  const year = new Date(now + 7 * 3600_000).getUTCFullYear();
  const history = useMemo(() => fuel?.history || [], [fuel]);
  const rows = useMemo(() => reviewRows(history), [history]);
  const [zone, setZone] = useState<Zone>(1);
  const [pickId, setPickId] = useState<FuelId>('ron95-iii');
  const [rangeIx, setRangeIx] = useState(2);
  const [showWorld, setShowWorld] = useState(true);
  const [allRows, setAllRows] = useState(false);

  const unit = tx({ vi: 'đ/lít', en: 'VND/l', zh: '越南盾/升' });
  const signed = (v: number | null | undefined) =>
    v === null || v === undefined ? '—' : v === 0 ? '0' : `${v > 0 ? '+' : '−'}${formatNum(Math.abs(v), lang, 0)}`;
  const lastReview = rows[0];
  const date = (t: number) => formatFullDate(t + 7 * 3600, lang);
  const available = FUEL_PRODUCTS.filter((p) => priceOf(fuel, p.id) > 0);
  /** Change against the previous review; null when that review did not list the product. */
  const changeOf = (id: string) => lastReview?.changes[id] ?? null;

  /* World yardstick, converted at today's USD rate */
  const quote = (s: string) => commodities?.items.find((q) => q.symbol === s);
  const usdVnd = quote('USDVND=X')?.price || usdVndFallback || 26000;
  const product = productOf(pickId);
  const range = RANGES[rangeIx];
  const [world, setWorld] = useState<CommodityHistory | null>(null);
  useEffect(() => {
    let alive = true;
    setWorld(null);
    void fetchCommodityHistory(product.world, range.days > 365 ? '5y' : '1y').then((d) => {
      if (alive) setWorld(d);
    });
    return () => {
      alive = false;
    };
  }, [product.world, range.days]);
  const points = useMemo(() => stepSeries(history, pickId, range.days, nowT), [history, pickId, range.days, nowT]);
  const worldPts = useMemo(() => (world?.points || []).map((p) => ({ t: p.t, v: worldPerLitre(p.v, usdVnd) })), [world, usdVnd]);
  const worldLabel = product.world === 'RB=F' ? tx({ vi: 'Xăng thế giới (RBOB)', en: 'World petrol (RBOB)', zh: '国际汽油 (RBOB)' }) : tx({ vi: 'Diesel thế giới (ULSD)', en: 'World diesel (ULSD)', zh: '国际柴油 (ULSD)' });
  const worldNow = worldPerLitre(quote(product.world)?.price || 0, usdVnd);
  const stats = yearStats(history, pickId, year);

  /* Monthly cost */
  const [vehicle, setVehicle] = useState<string>('moto');
  const [km, setKm] = useState(600);
  const [l100, setL100] = useState(2);
  const [costFuel, setCostFuel] = useState<FuelId>('ron95-iii');
  const costPrice = priceOf(fuel, costFuel, zone);
  const cost = monthlyCost(km, l100, costPrice);
  const costStats = yearStats(history, costFuel, year);
  const prevPrice = priceOf(fuel, costFuel) - (changeOf(costFuel) ?? 0);
  const monthAgo = priceAt(history, costFuel, nowT - 30 * 86400);

  /* Tax what-if: only valid while the relief that makes today's price tax-free is running */
  const reliefOn = now < TAX_RELIEF_END;
  const [env, setEnv] = useState(1);
  const [vat, setVat] = useState(10);
  const [excise, setExcise] = useState(false);

  if (!fuel) {
    return <p className={`${card} p-5 text-sm text-ink-500`}>{tx({ vi: 'Đang tải bảng giá xăng dầu...', en: 'Loading fuel prices...', zh: '正在加载油价...' })}</p>;
  }

  return (
    <div className="space-y-6">
      {/* 1. Headline */}
      <section className={`${card} p-4 sm:p-5 space-y-4`} aria-labelledby="fu-headline">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <Title
            icon={Fuel}
            id="fu-headline"
            sub={
              <>
                {lastReview && `${tx({ vi: 'Áp dụng từ kỳ điều chỉnh', en: 'In force since the review of', zh: '自此次调价起执行：' })} ${date(lastReview.t)}`}
                {fuel.effectiveAt && ` · ${tx({ vi: 'kiểm tra lúc', en: 'checked at', zh: '核对时间' })} ${vnDateTime(fuel.effectiveAt)}`}
                {fuel.live === false && ` · ${tx({ vi: 'bản lưu', en: 'saved copy', zh: '缓存' })}`}
              </>
            }
          >
            {tx({ vi: 'Giá bán lẻ hôm nay', en: 'Pump prices today', zh: '今日零售价' })}
          </Title>
          <div className="flex items-center gap-1.5">
            {([1, 2] as Zone[]).map((z) => (
              <button key={z} type="button" className={chip(zone === z)} aria-pressed={zone === z} onClick={() => setZone(z)}>
                {tx({ vi: `Vùng ${z}`, en: `Zone ${z}`, zh: z === 1 ? '一区' : '二区' })}
              </button>
            ))}
            <button type="button" onClick={onRefresh} disabled={refreshing} aria-label={tx({ vi: 'Làm mới', en: 'Refresh', zh: '刷新' })} className="p-2 rounded-lg border border-paper-300 dark:border-ink-700 hover:border-[#C2410C]">
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {HEADLINE.map((id) => {
            const d = changeOf(id);
            const p = priceOf(fuel, id, zone);
            return (
              <div key={id} className="p-3.5 rounded-xl border border-paper-200 dark:border-ink-800 bg-paper-100/60 dark:bg-ink-950 border-l-4" style={{ borderLeftColor: productOf(id).color }}>
                <div className="text-xs font-semibold text-ink-600 dark:text-ink-300">{fuelName(id, lang)}</div>
                <div className="mt-1 text-2xl font-bold tabular-nums">
                  {formatVnd(p, lang)} <span className="text-xs font-normal text-ink-500">{unit}</span>
                </div>
                <div className={`text-xs font-semibold tabular-nums ${moveClass(d)}`}>
                  {d === null ? '—' : `${signed(d)} (${formatPct((d / (priceOf(fuel, id) - d)) * 100, lang, 1)})`}{' '}
                  <span className="font-normal text-ink-500">{tx({ vi: 'so với kỳ trước', en: 'vs previous review', zh: '较上期' })}</span>
                </div>
              </div>
            );
          })}
        </div>
        <p className="flex items-start gap-2 text-xs text-ink-600 dark:text-ink-300">
          <CalendarClock className="w-4 h-4 shrink-0 text-[#EA580C]" />
          <span>
            {tx({ vi: 'Kỳ điều hành kế tiếp dự kiến', en: 'Next review expected', zh: '预计下次调价' })}: <strong>{vnDateTime(new Date(nextReview(now)).toISOString())}</strong>.{' '}
            {tx({ vi: 'Lịch thường lệ là thứ Năm hằng tuần, có thể dời vì ngày lễ.', en: 'Reviews normally fall on Thursdays and may move for holidays.', zh: '通常为每周四，遇节假日可能改期。' })}
          </span>
        </p>
      </section>

      {/* 2. Full table */}
      <section className={`${card} p-4 sm:p-5 space-y-3`} aria-labelledby="fu-table">
        <Title icon={Layers} id="fu-table" sub={tx({ vi: 'Đơn vị: đồng/lít. Bấm một dòng để xem biểu đồ của sản phẩm đó. Mức thay đổi tính theo vùng 1.', en: 'VND per litre. Click a row to chart that product. Changes are for zone 1.', zh: '单位：越南盾/升。点击某行查看走势图。涨跌按一区计算。' })}>
          {tx({ vi: 'Bảng giá xăng dầu Petrolimex', en: 'Petrolimex price list', zh: 'Petrolimex 油价表' })}
        </Title>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-ink-500 border-b border-paper-200 dark:border-ink-800 text-right">
                <th className="py-2 pr-2 text-left font-semibold">{tx({ vi: 'Sản phẩm', en: 'Product', zh: '产品' })}</th>
                <th className="py-2 px-1.5 font-semibold">{tx({ vi: 'Vùng 1', en: 'Zone 1', zh: '一区' })}</th>
                <th className="py-2 px-1.5 font-semibold">{tx({ vi: 'Vùng 2', en: 'Zone 2', zh: '二区' })}</th>
                <th className="py-2 px-1.5 font-semibold">{tx({ vi: 'Kỳ trước', en: 'Last review', zh: '较上期' })}</th>
                <th className="py-2 px-1.5 font-semibold">{tx({ vi: '1 tháng', en: '1 month', zh: '1 个月' })}</th>
                <th className="py-2 pl-1.5 font-semibold hidden sm:table-cell">{tx({ vi: '1 năm', en: '1 year', zh: '1 年' })}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-paper-200 dark:divide-ink-800 tabular-nums">
              {available.map((p) => {
                const cur = priceOf(fuel, p.id);
                const since = (days: number) => {
                  const b = priceAt(history, p.id, nowT - days * 86400);
                  return b === null ? null : cur - b;
                };
                const cells = [changeOf(p.id), since(30), since(365)];
                return (
                  <tr key={p.id} className={`text-right cursor-pointer ${pickId === p.id ? 'bg-orange-50 dark:bg-orange-950/30' : 'hover:bg-paper-100 dark:hover:bg-ink-950'}`} onClick={() => setPickId(p.id)}>
                    <td className="py-2.5 pr-2 text-left">
                      <button type="button" className="text-left font-semibold" aria-pressed={pickId === p.id}>{pick(p.name, lang)}</button>
                      <div className="text-[11px] text-ink-500 hidden sm:block">{pick(p.use, lang)}</div>
                    </td>
                    <td className="py-2.5 px-1.5 font-bold">{formatVnd(cur, lang)}</td>
                    <td className="py-2.5 px-1.5">{formatVnd(priceOf(fuel, p.id, 2), lang)}</td>
                    {cells.map((v, i) => (
                      <td key={i} className={`py-2.5 ${i === 2 ? 'pl-1.5 hidden sm:table-cell' : 'px-1.5'} font-semibold ${moveClass(v)}`}>{signed(v)}</td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <a href={fuel.sourceUrl || 'https://www.petrolimex.com.vn/'} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[11px] text-[#C2410C] dark:text-orange-300 font-semibold hover:underline">
          {tx({ vi: 'Nguồn', en: 'Source', zh: '来源' })}: Petrolimex{/webgia/i.test(fuel.source || '') ? ` (${tx({ vi: 'qua webgia.com', en: 'via webgia.com', zh: '经 webgia.com' })})` : ''}
          <ExternalLink className="w-3 h-3" />
        </a>
      </section>

      {/* 3. Chart */}
      <section className={`${card} p-4 sm:p-5 space-y-4`} aria-labelledby="fu-chart">
        <Title icon={LineChart} id="fu-chart" sub={`${pick(product.name, lang)} · ${tx({ vi: 'Petrolimex vùng 1', en: 'Petrolimex zone 1', zh: 'Petrolimex 一区' })}`}>
          {tx({ vi: 'Biểu đồ giá xăng dầu', en: 'Fuel price chart', zh: '油价走势图' })}
        </Title>
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {available.map((p) => (
            <button key={p.id} type="button" className={chip(pickId === p.id)} aria-pressed={pickId === p.id} onClick={() => setPickId(p.id)}>
              {pick(p.name, lang)}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-1.5">
            {RANGES.map((r, i) => (
              <button key={r.days} type="button" className={chip(rangeIx === i)} aria-pressed={rangeIx === i} onClick={() => setRangeIx(i)}>
                {pick(r.label, lang)}
              </button>
            ))}
          </div>
          <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
            <input type="checkbox" checked={showWorld} onChange={(e) => setShowWorld(e.target.checked)} />
            <span className="inline-block w-5 border-t-2 border-dashed border-[#64748B]" />
            {worldLabel}
          </label>
        </div>
        {points.length >= 2 ? (
          <PriceLineChart
            points={points}
            range={range.axis}
            lang={lang}
            color={product.color}
            decimals={0}
            unitLabel={unit}
            compare={showWorld && worldPts.length >= 2 ? { points: worldPts, color: '#64748B', label: worldLabel } : null}
          />
        ) : (
          <p className="text-xs text-ink-500">{tx({ vi: 'Chưa đủ dữ liệu cho khoảng thời gian này.', en: 'Not enough data for this period.', zh: '该时段数据不足。' })}</p>
        )}
        {stats && (
          <dl className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            {[
              { k: tx({ vi: `Số lần tăng ${year}`, en: `Rises in ${year}`, zh: `${year} 年上涨次数` }), v: String(stats.ups), s: '' },
              { k: tx({ vi: `Số lần giảm ${year}`, en: `Falls in ${year}`, zh: `${year} 年下跌次数` }), v: String(stats.downs), s: '' },
              { k: tx({ vi: `Cao nhất ${year}`, en: `${year} high`, zh: `${year} 年最高` }), v: formatVnd(stats.high.v, lang), s: date(stats.high.t) },
              { k: tx({ vi: `Thấp nhất ${year}`, en: `${year} low`, zh: `${year} 年最低` }), v: formatVnd(stats.low.v, lang), s: date(stats.low.t) },
            ].map((b) => (
              <div key={b.k} className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800">
                <dt className="text-ink-500">{b.k}</dt>
                <dd className="text-base font-bold tabular-nums">{b.v}</dd>
                {b.s && <dd className="text-[11px] text-ink-500">{b.s}</dd>}
              </div>
            ))}
          </dl>
        )}
        <p className="text-[11px] text-ink-500 leading-relaxed">
          {worldNow > 0 && reliefOn && (
            <>
              {tx({ vi: 'Giá thế giới quy đổi hiện khoảng', en: 'The world price is now about', zh: '国际价格现折合约' })} <strong>{formatVnd(worldNow, lang)} {unit}</strong>, {tx({ vi: 'bằng', en: 'or', zh: '相当于零售价的' })} <strong>{formatNum((worldNow / priceOf(fuel, pickId)) * 100, lang, 0)}%</strong> {tx({ vi: 'giá bán lẻ vùng 1.', en: 'of the zone 1 pump price.', zh: '（一区）。' })}{' '}
            </>
          )}
          {tx({
            vi: 'Đường đứt nét là hợp đồng tương lai Mỹ, quy đổi theo tỷ giá hôm nay, chưa gồm vận chuyển và thuế; chỉ để so xu hướng vì Việt Nam tính theo giá Singapore. Trước tháng 6/2026, dòng RON 95-III là xăng khoáng.',
            en: 'The dashed line is US futures at today’s exchange rate, before freight and tax. Use it for direction only: Vietnam prices off Singapore. Before June 2026 the RON 95-III line is mineral petrol.',
            zh: '虚线为美国期货价格，按今日汇率换算，不含运费与税；越南以新加坡价格为基准，因此仅供比较趋势。2026 年 6 月之前的 RON 95-III 为矿物汽油。',
          })}
        </p>
      </section>

      {/* 4. Reviews */}
      <section className={`${card} p-4 sm:p-5 space-y-3`} aria-labelledby="fu-reviews">
        <Title icon={ListOrdered} id="fu-reviews" sub={tx({ vi: `${rows.length} kỳ từ tháng 2/2025. Giá vùng 1 (đồng/lít), trong ngoặc là mức tăng giảm.`, en: `${rows.length} reviews since February 2025. Zone 1 prices in VND per litre, with the change below.`, zh: `自 2025 年 2 月以来共 ${rows.length} 期。一区价格（越南盾/升）及涨跌。` })}>
          {tx({ vi: 'Các kỳ điều chỉnh giá xăng dầu', en: 'Price reviews', zh: '历次调价' })}
        </Title>
        <div className={`overflow-auto ${allRows ? 'max-h-[560px]' : ''}`}>
          <table className="w-full text-xs">
            <thead className="sticky top-0 bg-paper-50 dark:bg-ink-900">
              <tr className="text-ink-500 border-b border-paper-200 dark:border-ink-800 text-right">
                <th className="py-2 pr-2 text-left font-semibold">{tx({ vi: 'Ngày', en: 'Date', zh: '日期' })}</th>
                {HEADLINE.map((id) => (
                  <th key={id} className="py-2 pl-2 font-semibold">{id === 'ron95-iii' ? 'RON 95-III' : id === 'ron92' ? 'E5 RON 92' : 'DO 0,05S'}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-paper-200 dark:divide-ink-800 tabular-nums">
              {(allRows ? rows : rows.slice(0, 10)).map((r) => (
                <tr key={r.t} className="text-right">
                  <td className="py-2 pr-2 text-left font-semibold whitespace-nowrap">{date(r.t)}</td>
                  {HEADLINE.map((id) => (
                    <td key={id} className="py-2 pl-2">
                      <span className="font-semibold">{r.prices[id] ? formatVnd(r.prices[id], lang) : '—'}</span>{' '}
                      <span className={`block sm:inline text-[11px] ${moveClass(r.changes[id])}`}>{r.changes[id] === undefined ? '' : `(${signed(r.changes[id])})`}</span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rows.length > 10 && (
          <button type="button" className={chip(false)} onClick={() => setAllRows(!allRows)}>
            {allRows ? tx({ vi: 'Thu gọn', en: 'Show fewer', zh: '收起' }) : tx({ vi: `Xem cả ${rows.length} kỳ`, en: `Show all ${rows.length} reviews`, zh: `查看全部 ${rows.length} 期` })}
          </button>
        )}
      </section>

      {/* 5. Monthly cost */}
      <section className={`${card} p-4 sm:p-5 space-y-4`} aria-labelledby="fu-cost">
        <Title icon={Calculator} id="fu-cost" sub={tx({ vi: 'Chọn loại xe gần nhất rồi sửa số cho đúng xe của bạn. Các mức tiêu hao có sẵn chỉ là ví dụ.', en: 'Pick the closest vehicle, then edit the numbers. The preset consumption figures are examples.', zh: '选择最接近的车型后修改数字。预设油耗仅为示例。' })}>
          {tx({ vi: 'Mỗi tháng bạn tốn bao nhiêu tiền xăng?', en: 'What does fuel cost you each month?', zh: '您每月油费多少？' })}
        </Title>
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {VEHICLES.map((v) => (
            <button
              key={v.id}
              type="button"
              className={chip(vehicle === v.id)}
              aria-pressed={vehicle === v.id}
              onClick={() => {
                setVehicle(v.id);
                setKm(v.km);
                setL100(v.l100);
                setCostFuel(v.fuel);
              }}
            >
              {pick(v.label, lang)}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <label className="space-y-1">
            <span className="font-semibold">{tx({ vi: 'Quãng đường (km/tháng)', en: 'Distance (km/month)', zh: '行驶里程（公里/月）' })}</span>
            <input type="number" min={0} step={50} value={km} onChange={(e) => setKm(Math.max(0, Number(e.target.value) || 0))} className={input} />
          </label>
          <label className="space-y-1">
            <span className="font-semibold">{tx({ vi: 'Mức tiêu hao (lít/100 km)', en: 'Consumption (l/100 km)', zh: '油耗（升/百公里）' })}</span>
            <input type="number" min={0} step={0.1} value={l100} onChange={(e) => setL100(Math.max(0, Number(e.target.value) || 0))} className={input} />
          </label>
          <label className="space-y-1">
            <span className="font-semibold">{tx({ vi: 'Loại nhiên liệu', en: 'Fuel', zh: '燃料' })}</span>
            <select value={costFuel} onChange={(e) => setCostFuel(e.target.value as FuelId)} className={input}>
              {available.map((p) => (
                <option key={p.id} value={p.id}>{pick(p.name, lang)}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-4 rounded-xl bg-orange-50 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-900">
            <div className="text-xs text-ink-600 dark:text-ink-300">{tx({ vi: `Tiền nhiên liệu mỗi tháng (vùng ${zone})`, en: `Monthly fuel cost (zone ${zone})`, zh: `每月油费（${zone === 1 ? '一区' : '二区'}）` })}</div>
            <div className="text-2xl font-bold tabular-nums text-[#C2410C] dark:text-orange-300">{formatVnd(Math.round(cost.cost), lang)} {tx({ vi: 'đ', en: 'VND', zh: '越南盾' })}</div>
            <div className="text-xs text-ink-500 tabular-nums">
              {formatNum(cost.litres, lang, 1)} {tx({ vi: 'lít', en: 'litres', zh: '升' })} · {formatVnd(Math.round((l100 / 100) * costPrice), lang)} {tx({ vi: 'đ/km', en: 'VND/km', zh: '越南盾/公里' })}
            </div>
          </div>
          <ul className="text-xs space-y-2 self-center tabular-nums">
            {[
              { k: tx({ vi: 'So với kỳ trước', en: 'Versus the previous review', zh: '较上期' }), p: prevPrice },
              { k: tx({ vi: 'So với 1 tháng trước', en: 'Versus a month ago', zh: '较一个月前' }), p: monthAgo },
              { k: tx({ vi: `So với lúc cao nhất ${year}`, en: `Versus the ${year} high`, zh: `较 ${year} 年最高价` }), p: costStats?.high.v ?? null },
            ].map((r) => {
              const d = r.p === null ? null : Math.round(cost.litres * (priceOf(fuel, costFuel) - r.p));
              return (
                <li key={r.k} className="flex justify-between gap-3">
                  <span className="text-ink-500">{r.k}</span>
                  <strong className={moveClass(d)}>{signed(d)} {d === null ? '' : tx({ vi: 'đ/tháng', en: 'VND/month', zh: '越南盾/月' })}</strong>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* 6. Tax what-if */}
      {reliefOn && (
        <section className={`${card} p-4 sm:p-5 space-y-4`} aria-labelledby="fu-tax">
          <Title icon={Receipt} id="fu-tax" sub={tx({ vi: `Chính sách kiểm tra ngày ${TAX_AS_OF}. Đây là phép tính thử, không phải dự báo giá.`, en: `Policy checked on ${TAX_AS_OF}. This is a what-if, not a price forecast.`, zh: `政策核对日期 ${TAX_AS_OF}。此为测算，并非价格预测。` })}>
            {tx({ vi: 'Nếu hết ưu đãi thuế sau 31/3/2027, giá sẽ ra sao?', en: 'What if the tax relief ends after 31 March 2027?', zh: '若 2027 年 3 月 31 日后税收优惠到期，油价会怎样？' })}
          </Title>
          <p className="text-sm leading-relaxed">
            {tx({
              vi: 'Từ 1/1/2027 giá bán lẻ đã gồm 10% VAT, còn thuế bảo vệ môi trường và tiêu thụ đặc biệt với xăng vẫn là 0 đến hết 31/3/2027 (Nghị quyết 54/2026/NQ-CP). Bật tắt từng loại thuế để xem giá hôm nay thay đổi thế nào.',
              en: 'Since 1 January 2027 pump prices include 10% VAT, while the environmental tax and petrol excise remain at zero through 31 March 2027 (Resolution 54/2026/NQ-CP). Switch each tax to see what it does to today’s prices.',
              zh: '自 2027 年 1 月 1 日起零售价已含 10% 增值税，而环保税和汽油特别消费税维持零税率至 2027 年 3 月 31 日（第 54/2026/NQ-CP 号决议）。切换各税种，查看对今日油价的影响。',
            })}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <fieldset className="space-y-1.5">
              <legend className="font-semibold mb-1">{tx({ vi: 'Thuế bảo vệ môi trường', en: 'Environmental tax', zh: '环保税' })}</legend>
              <div className="flex gap-1.5">
                {[0, 0.5, 1].map((v) => (
                  <button key={v} type="button" className={chip(env === v)} aria-pressed={env === v} onClick={() => setEnv(v)}>
                    {v === 0 ? tx({ vi: '0 đồng', en: 'Zero', zh: '零' }) : v === 1 ? tx({ vi: 'Đủ', en: 'Full', zh: '全额' }) : '50%'}
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset className="space-y-1.5">
              <legend className="font-semibold mb-1">VAT</legend>
              <div className="flex gap-1.5">
                {[0, 8, 10].map((v) => (
                  <button key={v} type="button" className={chip(vat === v)} aria-pressed={vat === v} onClick={() => setVat(v)}>{v}%</button>
                ))}
              </div>
            </fieldset>
            <fieldset className="space-y-1.5">
              <legend className="font-semibold mb-1">{tx({ vi: 'Tiêu thụ đặc biệt (xăng)', en: 'Excise (petrol)', zh: '特别消费税（汽油）' })}</legend>
              <div className="flex gap-1.5">
                <button type="button" className={chip(!excise)} aria-pressed={!excise} onClick={() => setExcise(false)}>{tx({ vi: '0% đến 31/3/2027', en: '0% to 31/3/2027', zh: '至 2027/3/31 为 0%' })}</button>
                <button type="button" className={chip(excise)} aria-pressed={excise} onClick={() => setExcise(true)}>{tx({ vi: 'Mức luật', en: 'Statutory', zh: '法定税率' })}</button>
              </div>
            </fieldset>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs tabular-nums">
              <thead>
                <tr className="text-ink-500 border-b border-paper-200 dark:border-ink-800 text-right">
                  <th className="py-2 pr-2 text-left font-semibold">{tx({ vi: 'Sản phẩm', en: 'Product', zh: '产品' })}</th>
                  <th className="py-2 px-1.5 font-semibold">{tx({ vi: 'Hôm nay', en: 'Today', zh: '今日' })}</th>
                  <th className="py-2 px-1.5 font-semibold hidden sm:table-cell">{tx({ vi: 'Thuế thêm', en: 'Added tax', zh: '新增税' })}</th>
                  <th className="py-2 px-1.5 font-semibold">{tx({ vi: 'Tính thử', en: 'What-if', zh: '测算价' })}</th>
                  <th className="py-2 pl-1.5 font-semibold">{tx({ vi: 'Chênh lệch', en: 'Difference', zh: '差额' })}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-paper-200 dark:divide-ink-800">
                {available.map((p) => {
                  const r = applyTaxes(priceOf(fuel, p.id), p.id, { env, vat, excise }, true);
                  return (
                    <tr key={p.id} className="text-right">
                      <td className="py-2.5 pr-2 text-left font-semibold">{pick(p.name, lang)}</td>
                      <td className="py-2.5 px-1.5">{formatVnd(r.base, lang)}</td>
                      <td className="py-2.5 px-1.5 text-ink-500 hidden sm:table-cell">
                        {tx({ vi: 'MT', en: 'Env', zh: '环保' })} {formatNum(r.env, lang, 0)} · VAT {formatNum(r.vat, lang, 0)}
                        {r.excise > 0 && ` · ${tx({ vi: 'TTĐB', en: 'Excise', zh: '消费税' })} ${formatNum(r.excise, lang, 0)}`}
                      </td>
                      <td className="py-2.5 px-1.5 font-bold">{formatVnd(r.total, lang)}</td>
                      <td className={`py-2.5 pl-1.5 font-semibold ${moveClass(Math.round(r.added))}`}>{signed(Math.round(r.added))}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-ink-500 leading-relaxed">
            {tx({
              vi: 'Mức đủ: xăng 4.000, diesel 2.000, dầu hỏa 1.000 đồng/lít (Nghị quyết 579/2018/UBTVQH14), không tính trên phần ethanol. Phép tính giả định giá thế giới đứng yên, bỏ qua thuế nhập khẩu, và tính tiêu thụ đặc biệt trên giá bán lẻ nên con số chỉ gần đúng. Nguồn: ',
              en: 'Full rates: petrol 4,000, diesel 2,000, kerosene 1,000 VND/litre (Resolution 579/2018/UBTVQH14), not charged on the ethanol part. World prices are held constant, import duty is ignored and excise is applied to the pump price, so figures are approximate. Sources: ',
              zh: '全额税率：汽油 4,000、柴油 2,000、煤油 1,000 越南盾/升（第 579/2018/UBTVQH14 号决议），乙醇部分不征税。测算假设国际价格不变、忽略进口税，并以零售价计算特别消费税，因此结果仅为近似值。来源：',
            })}
            <a className="underline" href="https://moit.gov.vn/tin-tuc/thong-tin-ve-viec-dieu-hanh-gia-xang-dau-ngay-10-12-2026.html" target="_blank" rel="noopener noreferrer">{tx({ vi: 'Bộ Công Thương', en: 'Ministry of Industry and Trade', zh: '越南工贸部' })}</a>,{' '}
            <a className="underline" href="https://lsvn.vn/de-xuat-tiep-tuc-giam-thue-bao-ve-moi-truong-voi-xang-dau-den-het-nam-2026-a160362.html" target="_blank" rel="noopener noreferrer">{tx({ vi: 'Luật sư Việt Nam', en: 'Vietnam Lawyer Magazine', zh: '越南律师杂志' })}</a>.
          </p>
        </section>
      )}

      {/* 7. What is in the price */}
      <section className={`${card} p-4 sm:p-5 space-y-3`} aria-labelledby="fu-parts">
        <Title icon={Layers} id="fu-parts">{tx({ vi: 'Một lít xăng được tính giá thế nào?', en: 'How is a litre of petrol priced?', zh: '一升汽油如何定价？' })}</Title>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {PRICE_PARTS.map((c) => (
            <div key={c.title.en} className="p-3.5 rounded-xl border border-paper-200 dark:border-ink-800 space-y-1">
              <h3 className="text-sm font-bold">{pick(c.title, lang)}</h3>
              <p className="text-xs text-ink-600 dark:text-ink-300 leading-relaxed">{pick(c.body, lang)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 8. FAQ */}
      <section className={`${card} p-4 sm:p-5 space-y-3`} aria-labelledby="fu-faq">
        <Title icon={HelpCircle} id="fu-faq">{tx({ vi: 'Câu hỏi thường gặp', en: 'Frequently asked questions', zh: '常见问题' })}</Title>
        <div className="divide-y divide-paper-200 dark:divide-ink-800">
          {faq.map((f, i) => (
            <details key={f.q} className="group py-2.5" open={i === 0}>
              <summary className="cursor-pointer list-none flex items-start justify-between gap-3">
                <h3 className="text-sm font-semibold">{f.q}</h3>
                <span className="text-[#EA580C] group-open:rotate-45 transition-transform text-lg leading-none">+</span>
              </summary>
              <p className="mt-2 text-xs text-ink-600 dark:text-ink-300 leading-relaxed">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
};
