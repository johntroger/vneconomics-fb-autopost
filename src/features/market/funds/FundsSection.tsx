import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, ArrowDown, ArrowUp, Building2, Calculator, Info, Landmark, Layers, LineChart, Scale, Search, ShieldAlert, Table2 } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { StockHistoryChart } from '../stock/StockHistoryChart.tsx';
import { fetchStockHistory } from '../stock/stockService.ts';
import type { StockHistory, StockRange } from '../stock/stockModel.ts';
import { RatesLineChart } from '../rates/RatesCharts.tsx';
import { formatVnd, formatVndShort } from '../rates/ratesModel.ts';
import { DivergingBars, FundsTimeChart, RangeBands, Sparkline } from './FundsCharts.tsx';
import type { FundsFaqItem } from './fundsContent.ts';
import { fetchFundDetail, fetchFundHistory, fetchIndexSeries } from './fundsService.ts';
import {
  type BondCurve,
  type BondMarket,
  type CalcProduct,
  type ChartRange,
  type CompareRow,
  type EtfBoard,
  type EtfSortKey,
  type FundDetail,
  type FundHistory,
  type FundPeriod,
  type FundSortKey,
  type FundType,
  type FundsLang,
  type NavPoint,
  type OpenFundsData,
  type Tenor,
  CHART_RANGES,
  FUND_PERIODS,
  FUND_TYPES,
  TAX_FREE_MONTHS,
  TENORS,
  alignTo,
  annualise,
  compareRows,
  coversRange,
  curveTenors,
  dcaBacktest,
  depositGrowth,
  filterFunds,
  formatBn,
  formatDay,
  formatGrowth,
  formatNum,
  formatTurnover,
  fundTypeLabel,
  growthTone,
  industryLabel,
  investCalc,
  auctionIssuer,
  issuerLabel,
  liquidity,
  mainCorpRates,
  managerName,
  maxDrawdown,
  monthsLabel,
  parseTermMonths,
  periodLabel,
  rangeLabel,
  rateTypeLabel,
  sliceRange,
  sortEtfs,
  sortFunds,
  tenorChange,
  tenorLabel,
  tierFee,
  toGrowth,
  typeStats,
  vnClockOf,
} from './fundsModel.ts';

interface Props {
  lang: FundsLang;
  faq: FundsFaqItem[];
  funds: OpenFundsData | null;
  etf: EtfBoard | null;
  curve: BondCurve | null;
  bonds: BondMarket | null;
  /** Average 12-month counter deposit rate, % a year (0 when unknown) */
  deposit12: number;
}

const card = 'rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900';
const chip = (active: boolean) =>
  `shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
    active
      ? 'bg-[#146EBE] text-white border-[#146EBE]'
      : 'bg-paper-100 dark:bg-ink-950 border-paper-300 dark:border-ink-700 text-ink-700 dark:text-paper-200 hover:border-[#146EBE]'
  }`;
const th = 'py-2 px-2 font-semibold text-ink-500 dark:text-ink-400 whitespace-nowrap';
const field = 'w-full px-3 py-2 rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 text-sm tabular-nums';
const COLORS = { main: '#146EBE', second: '#D97706', third: '#059669' };
const PREVIEW = 12;
const PRESETS = [10_000_000, 50_000_000, 100_000_000, 500_000_000];
const ETF_RANGES: StockRange[] = ['1m', '3m', '6m', '1y', '5y'];

function Title({ icon: Icon, id, children, sub }: { icon: React.ElementType; id: string; children: React.ReactNode; sub?: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <h2 id={id} className="font-serif text-lg sm:text-xl font-bold text-ink-950 dark:text-paper-50 flex items-center gap-2 scroll-mt-24">
        <Icon className="w-5 h-5 shrink-0 text-[#146EBE]" />
        {children}
      </h2>
      {sub ? <p className="text-xs text-ink-500 dark:text-ink-400 leading-relaxed">{sub}</p> : null}
    </div>
  );
}

function Tile({ label, value, tone, sub }: { label: string; value: string; tone?: string; sub: React.ReactNode }) {
  return (
    <div className={`${card} p-4 space-y-1 min-w-0`}>
      <div className="text-[11px] font-semibold text-ink-500 dark:text-ink-400">{label}</div>
      <div className={`text-2xl font-bold tabular-nums ${tone || 'text-ink-950 dark:text-paper-50'}`}>{value}</div>
      <div className="text-[11px] text-ink-700 dark:text-paper-300 leading-snug">{sub}</div>
    </div>
  );
}

function SortHead<K extends string>({ k, sort, onSort, children, className = '' }: { k: K; sort: { key: K; dir: 'asc' | 'desc' }; onSort: (k: K) => void; children: React.ReactNode; className?: string }) {
  const on = sort.key === k;
  return (
    <th scope="col" className={`${th} ${className}`} aria-sort={on ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined}>
      <button type="button" onClick={() => onSort(k)} className={`inline-flex items-center gap-0.5 hover:text-[#146EBE] ${on ? 'text-[#146EBE] dark:text-sky-400' : ''}`}>
        {children}
        {on ? sort.dir === 'asc' ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" /> : null}
      </button>
    </th>
  );
}

function compareLabel(id: CompareRow['id']): string {
  switch (id) {
    case 'fund_stock':
      return tx({ vi: 'Quỹ cổ phiếu', en: 'Equity funds', zh: '股票型基金' });
    case 'fund_balanced':
      return tx({ vi: 'Quỹ cân bằng', en: 'Balanced funds', zh: '平衡型基金' });
    case 'fund_bond':
      return tx({ vi: 'Quỹ trái phiếu', en: 'Bond funds', zh: '债券型基金' });
    case 'vnindex':
      return 'VN-Index';
    case 'vn30':
      return 'VN30';
    default:
      return tx({ vi: 'Gửi tiết kiệm 12 tháng', en: '12-month deposit', zh: '12 个月定期存款' });
  }
}

export const FundsSection: React.FC<Props> = ({ lang, faq, funds, etf, curve, bonds, deposit12 }) => {
  const list = useMemo(() => funds?.funds || [], [funds]);

  // 1. Same yardstick
  const [cmpPeriod, setCmpPeriod] = useState<'m6' | 'y1' | 'y3'>('y1');
  const cmp = useMemo(() => compareRows(list, etf, deposit12, cmpPeriod), [list, etf, deposit12, cmpPeriod]);

  // 2. Fund table
  const [type, setType] = useState<FundType | 'ALL'>('ALL');
  const [manager, setManager] = useState('');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<{ key: FundSortKey; dir: 'asc' | 'desc' }>({ key: 'y1', dir: 'desc' });
  const [showAll, setShowAll] = useState(false);
  const [mobilePeriod, setMobilePeriod] = useState<FundPeriod>('y1');
  const managers = useMemo(() => [...new Set(list.map((f) => f.manager))].sort((a, b) => managerName(a).localeCompare(managerName(b))), [list]);
  const rows = useMemo(() => sortFunds(filterFunds(list, type, manager, query), sort.key, sort.dir), [list, type, manager, query, sort]);
  const onSort = (k: FundSortKey) => setSort((s) => (s.key === k ? { key: k, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key: k, dir: k === 'code' || k === 'fee' ? 'asc' : 'desc' }));

  // 3. Selected fund
  const [fundId, setFundId] = useState(0);
  const fund = list.find((f) => f.id === fundId) || sortFunds(list.filter((f) => f.type === 'STOCK' && f.y5 !== null), 'y5', 'desc')[0] || list[0] || null;
  const activeId = fund?.id || 0;
  const [history, setHistory] = useState<FundHistory | null>(null);
  const [detail, setDetail] = useState<FundDetail | null>(null);
  const [loadingFund, setLoadingFund] = useState(false);
  useEffect(() => {
    if (!activeId) return;
    let alive = true;
    setHistory(null);
    setDetail(null);
    setLoadingFund(true);
    void fetchFundHistory(activeId).then((h) => {
      if (!alive) return;
      setHistory(h);
      setLoadingFund(false);
    });
    void fetchFundDetail(activeId).then((d) => {
      if (alive) setDetail(d);
    });
    return () => {
      alive = false;
    };
  }, [activeId]);
  const [range, setRange] = useState<ChartRange>('1y');
  const points = useMemo<NavPoint[]>(() => history?.points || [], [history]);
  const activeRange: ChartRange = coversRange(points, range) ? range : 'all';
  const [indexSeries, setIndexSeries] = useState<NavPoint[]>([]);
  const sliced = useMemo(() => sliceRange(points, activeRange), [points, activeRange]);
  const spanYears = sliced.length > 1 ? (Date.parse(sliced[sliced.length - 1][0]) - Date.parse(sliced[0][0])) / (365.25 * 86_400_000) : 0;
  const idxRange = spanYears <= 0 ? null : spanYears <= 0.52 ? '6m' : spanYears <= 1.02 ? '1y' : spanYears <= 5.02 ? '5y' : null;
  useEffect(() => {
    if (!idxRange) {
      setIndexSeries([]);
      return;
    }
    let alive = true;
    void fetchIndexSeries(idxRange).then((s) => {
      if (alive) setIndexSeries(s);
    });
    return () => {
      alive = false;
    };
  }, [idxRange]);
  const chart = useMemo(() => {
    const dates = sliced.map((p) => p[0]);
    const growth = toGrowth(sliced).map((p) => p[1]);
    const idx = idxRange ? alignTo(dates, indexSeries) : [];
    // The index line needs a value near the first NAV date, otherwise the two lines would start from different days
    const firstIdx = idx.findIndex((v) => v !== null);
    const idxOk = firstIdx >= 0 && Date.parse(dates[firstIdx]) - Date.parse(dates[0]) < 12 * 86_400_000;
    const base = idxOk ? (idx[firstIdx] as number) : 0;
    const t0 = dates.length ? Date.parse(dates[0]) : 0;
    return {
      dates,
      growth,
      index: base ? idx.map((v) => (v === null ? null : (v / base - 1) * 100)) : null,
      deposit: deposit12 > 0 && spanYears <= 1.02 ? dates.map((d) => depositGrowth(deposit12, (Date.parse(d) - t0) / (365.25 * 86_400_000))) : null,
    };
  }, [sliced, idxRange, indexSeries, deposit12, spanYears]);
  const drawdown = useMemo(() => maxDrawdown(sliced), [sliced]);
  const [monthly, setMonthly] = useState(2_000_000);
  const dca = useMemo(() => dcaBacktest(sliced, monthly), [sliced, monthly]);
  const pickFund = (id: number) => {
    setFundId(id);
    document.getElementById('funds-detail-title')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // 4. ETFs
  const [etfSort, setEtfSort] = useState<{ key: EtfSortKey; dir: 'asc' | 'desc' }>({ key: 'avgValMn', dir: 'desc' });
  const [etfIndex, setEtfIndex] = useState('');
  const etfRows = useMemo(() => sortEtfs((etf?.etfs || []).filter((e) => !etfIndex || e.index === etfIndex), etfSort.key, etfSort.dir), [etf, etfIndex, etfSort]);
  const etfIndices = useMemo(() => {
    const n = new Map<string, number>();
    for (const e of etf?.etfs || []) n.set(e.index, (n.get(e.index) || 0) + 1);
    return [...n.entries()].filter(([, c]) => c > 1).map(([k]) => k);
  }, [etf]);
  const onEtfSort = (k: EtfSortKey) => setEtfSort((s) => (s.key === k ? { key: k, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key: k, dir: k === 's' ? 'asc' : 'desc' }));
  const [etfSym, setEtfSym] = useState('');
  const activeEtf = etf?.etfs.find((e) => e.s === etfSym) || sortEtfs(etf?.etfs || [], 'avgValMn', 'desc')[0] || null;
  const activeSym = activeEtf?.s || '';
  const [etfRange, setEtfRange] = useState<StockRange>('1y');
  const [etfHist, setEtfHist] = useState<StockHistory | null>(null);
  useEffect(() => {
    if (!activeSym) return;
    let alive = true;
    setEtfHist(null);
    void fetchStockHistory(activeSym, etfRange).then((h) => {
      if (alive) setEtfHist(h);
    });
    return () => {
      alive = false;
    };
  }, [activeSym, etfRange]);

  // 5. Government bonds
  const now = curve?.curve || {};
  const tenors = curveTenors(now);
  const cmpMonth = curve?.compare.m1 || curve?.compare.w1;
  const cmpYear = curve?.compare.y1 || curve?.compare.ytd;
  const curveChange = (t: Tenor) => tenorChange(now, cmpYear?.curve, t);
  const history10 = (curve?.history || []).filter((h) => h[2] !== null || h[3] !== null);
  const auctions = (bonds?.auctions || []).slice(0, 10);
  const mainTenor: Tenor | undefined = now.y10 ? 'y10' : tenors[tenors.length - 1];

  // 6. Corporate bonds
  const corp = useMemo(() => mainCorpRates(bonds?.corpRates || []), [bonds]);
  const releases = (bonds?.releases || []).slice(0, 10);

  // 7. Calculator
  const [product, setProduct] = useState<CalcProduct>('open');
  const [amount, setAmount] = useState(50_000_000);
  const [months, setMonths] = useState(12);
  const [growth, setGrowth] = useState(8);
  const [broker, setBroker] = useState(0.15);
  const sellTier = tierFee(detail?.fees.sell, months);
  const buyTier = tierFee(detail?.fees.buy, amount);
  const years = months / 12;
  const totalGrowth = depositGrowth(growth, years);
  const calc = investCalc({
    product,
    amount,
    months,
    growthPct: product === 'deposit' ? depositGrowth(deposit12, years) : totalGrowth,
    buyFeePct: product === 'open' ? buyTier : product === 'etf' ? broker : 0,
    sellFeePct: product === 'open' ? sellTier : product === 'etf' ? broker : 0,
  });

  const stock1 = typeStats(list, 'STOCK', 'y1');
  const bond1 = typeStats(list, 'BOND', 'y1');
  const vni = etf?.benchmarks.VNINDEX?.y1 ?? null;
  const updated = funds?.updatedAt ? `${vnClockOf(funds.updatedAt)} ${formatDay(new Date(Date.parse(funds.updatedAt) + 7 * 3600_000).toISOString(), lang)}` : '';
  const nav = [
    ['funds-compare-title', tx({ vi: 'So sánh', en: 'Compare', zh: '对比' })],
    ['funds-table-title', tx({ vi: 'Quỹ mở', en: 'Open-end funds', zh: '开放式基金' })],
    ['funds-etf-title', 'ETF'],
    ['funds-gov-title', tx({ vi: 'Trái phiếu Chính phủ', en: 'Government bonds', zh: '政府债券' })],
    ['funds-corp-title', tx({ vi: 'Trái phiếu doanh nghiệp', en: 'Corporate bonds', zh: '企业债' })],
    ['funds-calc-title', tx({ vi: 'Tính phí, thuế', en: 'Fees and tax', zh: '费用与税' })],
  ];
  const liqLabel = { high: tx({ vi: 'Cao', en: 'High', zh: '高' }), mid: tx({ vi: 'Vừa', en: 'Medium', zh: '中' }), low: tx({ vi: 'Thấp', en: 'Low', zh: '低' }) };

  return (
    <div className="space-y-6">
      {/* 0. Freshness and jump links */}
      <div className={`${card} p-3 sm:p-4 space-y-3`}>
        <nav className="flex gap-1.5 overflow-x-auto no-scrollbar" aria-label={tx({ vi: 'Các phần trong trang', en: 'On this page', zh: '本页内容' })}>
          {nav.map(([id, label]) => (
            <a key={id} href={`#${id}`} className={chip(false)}>
              {label}
            </a>
          ))}
        </nav>
        <p className="text-[11px] text-ink-500 dark:text-ink-400 leading-relaxed">
          {list.length > 0 && (
            <strong className="text-ink-700 dark:text-paper-200">
              {tx({
                vi: `${list.length} quỹ mở, ${etf?.etfs.length || 0} ETF`,
                en: `${list.length} open-end funds, ${etf?.etfs.length || 0} ETFs`,
                zh: `${list.length} 只开放式基金、${etf?.etfs.length || 0} 只 ETF`,
              })}
            </strong>
          )}
          {updated ? ` · ${tx({ vi: 'cập nhật', en: 'updated', zh: '更新于' })} ${updated}` : ''}
          {' · '}
          {tx({
            vi: 'NAV quỹ mở công bố theo ngày, thường chậm 1 đến 2 ngày làm việc; giá ETF trực tiếp trong phiên.',
            en: 'Fund NAV is published daily, usually 1 to 2 working days late; ETF prices are live during trading hours.',
            zh: '开放式基金净值按日公布，通常滞后 1 至 2 个工作日；ETF 价格在交易时段实时更新。',
          })}
        </p>
      </div>
      {funds?.stale && (
        <div className="flex items-start gap-2 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 p-3 text-xs text-amber-800 dark:text-amber-300">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          {tx({ vi: 'Nguồn quỹ mở tạm thời không phản hồi, đây là số liệu gần nhất đã lưu.', en: 'The fund source is not responding; showing the last saved figures.', zh: '基金数据来源暂时无响应，显示最近保存的数据。' })}
        </div>
      )}

      {/* 1. Headline figures */}
      <section className="grid grid-cols-2 xl:grid-cols-4 gap-3" aria-label={tx({ vi: 'Số liệu chính', en: 'Key figures', zh: '主要数据' })}>
        <Tile
          label={tx({ vi: 'Quỹ trái phiếu, 1 năm', en: 'Bond funds, 1 year', zh: '债券型基金，1 年' })}
          value={formatGrowth(bond1.median, lang)}
          tone={growthTone(bond1.median)}
          sub={bond1.best ? tx({ vi: `Trung vị ${bond1.count} quỹ. Cao nhất ${bond1.best.code} ${formatGrowth(bond1.best.y1, lang)}`, en: `Median of ${bond1.count} funds. Best: ${bond1.best.code} ${formatGrowth(bond1.best.y1, lang)}`, zh: `${bond1.count} 只中位数。最高 ${bond1.best.code} ${formatGrowth(bond1.best.y1, lang)}` }) : '—'}
        />
        <Tile
          label={tx({ vi: 'Quỹ cổ phiếu, 1 năm', en: 'Equity funds, 1 year', zh: '股票型基金，1 年' })}
          value={formatGrowth(stock1.median, lang)}
          tone={growthTone(stock1.median)}
          sub={tx({ vi: `Trung vị. ${stock1.positive} trên ${stock1.count} quỹ có lãi`, en: `Median. ${stock1.positive} of ${stock1.count} funds made money`, zh: `中位数。${stock1.count} 只中 ${stock1.positive} 只盈利` })}
        />
        <Tile
          label={tx({ vi: 'VN-Index, 1 năm', en: 'VN-Index, 1 year', zh: 'VN-Index，1 年' })}
          value={formatGrowth(vni, lang)}
          tone={growthTone(vni)}
          sub={`VN30 ${formatGrowth(etf?.benchmarks.VN30?.y1, lang)}`}
        />
        <Tile
          label={
            mainTenor
              ? tx({ vi: `Trái phiếu Chính phủ ${tenorLabel(mainTenor, 'vi')}`, en: `${tenorLabel(mainTenor, 'en')} government bond`, zh: `${tenorLabel(mainTenor, 'zh')}期政府债` })
              : tx({ vi: 'Gửi tiết kiệm 12 tháng', en: '12-month deposit', zh: '12 个月存款' })
          }
          value={mainTenor ? `${formatNum(now[mainTenor], lang)}%` : `${formatNum(deposit12 || null, lang)}%`}
          sub={
            mainTenor
              ? tx({ vi: `Lợi suất mỗi năm, ngày ${formatDay(curve?.date || '', 'vi')}`, en: `Yield per year, ${formatDay(curve?.date || '', 'en')}`, zh: `年收益率，${formatDay(curve?.date || '', 'zh')}` })
              : tx({ vi: 'Bình quân các ngân hàng', en: 'Bank average', zh: '银行平均' })
          }
        />
      </section>

      {/* 2. Same yardstick */}
      <section className={`${card} p-4 sm:p-6 space-y-4`} aria-labelledby="funds-compare-title">
        <Title
          icon={Scale}
          id="funds-compare-title"
          sub={tx({
            vi: 'Mức tăng giảm của quỹ đứng giữa mỗi nhóm, đặt cạnh hai chỉ số và một khoản tiết kiệm. Số đã trừ phí quản lý, chưa trừ phí mua bán và thuế.',
            en: 'The middle fund of each group next to two indices and a bank deposit. Figures are after management fees, before trading fees and tax.',
            zh: '各类基金的中位数与两大指数及定期存款对比。数据已扣管理费，未扣申赎费与税。',
          })}
        >
          {tx({ vi: 'Để tiền ở đâu thì được hơn?', en: 'Where would the money have done better?', zh: '资金放在哪里更划算？' })}
        </Title>
        <div className="flex gap-1.5">
          {(['m6', 'y1', 'y3'] as const).map((p) => (
            <button key={p} type="button" aria-pressed={cmpPeriod === p} className={chip(cmpPeriod === p)} onClick={() => setCmpPeriod(p)}>
              {periodLabel(p, lang)}
            </button>
          ))}
        </div>
        <DivergingBars
          lang={lang}
          rows={cmp.map((r) => ({
            id: r.id,
            label: compareLabel(r.id),
            note: r.count ? tx({ vi: `trung vị ${r.count} quỹ`, en: `median of ${r.count}`, zh: `${r.count} 只中位数` }) : r.id === 'deposit' ? tx({ vi: `lãi suất nay ${formatNum(deposit12, lang)}%`, en: `today's rate ${formatNum(deposit12, lang)}%`, zh: `当前利率 ${formatNum(deposit12, lang)}%` }) : undefined,
            value: r.value,
          }))}
        />
        <p className="text-[11px] text-ink-500 dark:text-ink-400 flex items-start gap-1.5">
          <Info className="w-3.5 h-3.5 shrink-0 mt-px" />
          {tx({
            vi: 'Tiền gửi tính theo lãi suất bình quân hôm nay, giả sử gửi lại với cùng mức lãi. Chỉ số chưa cộng cổ tức. Khung 3 năm chỉ có những quỹ còn hoạt động từ 3 năm trước.',
            en: "The deposit uses today's average rate and assumes renewal at the same rate. Indices exclude dividends. The 3-year view only includes funds that existed 3 years ago.",
            zh: '存款按今日平均利率计算，并假设以相同利率续存。指数不含股息。3 年视图仅包含 3 年前已存在的基金。',
          })}
        </p>
      </section>

      {/* 3. Open-end fund table */}
      <section className={`${card} p-4 sm:p-6 space-y-4`} aria-labelledby="funds-table-title">
        <Title
          icon={Table2}
          id="funds-table-title"
          sub={tx({ vi: 'Bấm tên cột để sắp xếp, bấm một quỹ để xem biểu đồ, danh mục và phí.', en: 'Click a column to sort, click a fund for its chart, holdings and fees.', zh: '点击列名排序，点击基金查看走势、持仓与费用。' })}
        >
          {tx({ vi: 'Bảng quỹ mở', en: 'Open-end fund table', zh: '开放式基金一览' })}
        </Title>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar max-w-full">
            {(['ALL', ...FUND_TYPES] as const).map((t) => (
              <button key={t} type="button" aria-pressed={type === t} className={chip(type === t)} onClick={() => setType(t)}>
                {t === 'ALL' ? tx({ vi: 'Tất cả', en: 'All', zh: '全部' }) : fundTypeLabel(t, lang)}
                <span className="ml-1 font-normal opacity-75">{t === 'ALL' ? list.length : list.filter((f) => f.type === t).length}</span>
              </button>
            ))}
          </div>
          <select value={manager} onChange={(e) => setManager(e.target.value)} className="text-xs rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 px-2 py-2 max-w-[11rem]" aria-label={tx({ vi: 'Công ty quản lý quỹ', en: 'Fund company', zh: '基金公司' })}>
            <option value="">{tx({ vi: 'Mọi công ty quỹ', en: 'All fund companies', zh: '所有基金公司' })}</option>
            {managers.map((m) => (
              <option key={m} value={m}>
                {managerName(m)}
              </option>
            ))}
          </select>
          <label className="relative flex-1 min-w-[9rem]">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-ink-400" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={tx({ vi: 'Tìm mã hoặc tên quỹ', en: 'Search code or company', zh: '搜索代码或公司' })} className="w-full pl-8 pr-3 py-2 rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 text-xs" />
          </label>
        </div>
        <label className="sm:hidden flex items-center gap-2 text-xs text-ink-700 dark:text-paper-300">
          {tx({ vi: 'Xem mức tăng giảm', en: 'Show return over', zh: '显示收益期间' })}
          <select
            value={mobilePeriod}
            onChange={(e) => {
              const p = e.target.value as FundPeriod;
              setMobilePeriod(p);
              setSort({ key: p, dir: 'desc' });
            }}
            className="rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 px-2 py-1.5"
          >
            {FUND_PERIODS.map((p) => (
              <option key={p} value={p}>
                {periodLabel(p, lang)}
              </option>
            ))}
          </select>
        </label>
        <div className="overflow-x-auto -mx-4 sm:mx-0">
          <table className="w-full text-xs tabular-nums">
            <thead>
              <tr className="border-b border-paper-300 dark:border-ink-700 text-right">
                <SortHead k="code" sort={sort} onSort={onSort} className="text-left pl-4 sm:pl-2">{tx({ vi: 'Quỹ', en: 'Fund', zh: '基金' })}</SortHead>
                <SortHead k="nav" sort={sort} onSort={onSort}>{tx({ vi: 'NAV (đ)', en: 'NAV (VND)', zh: '净值（盾）' })}</SortHead>
                {FUND_PERIODS.map((p) => (
                  <SortHead key={p} k={p} sort={sort} onSort={onSort} className={p === mobilePeriod ? 'pr-4 sm:pr-2' : 'hidden sm:table-cell'}>
                    {periodLabel(p, lang)}
                  </SortHead>
                ))}
                <SortHead k="fee" sort={sort} onSort={onSort} className="hidden md:table-cell">{tx({ vi: 'Phí/năm', en: 'Fee/yr', zh: '年费' })}</SortHead>
              </tr>
            </thead>
            <tbody className="divide-y divide-paper-200 dark:divide-ink-800">
              {(showAll ? rows : rows.slice(0, PREVIEW)).map((f) => (
                <tr key={f.id} onClick={() => pickFund(f.id)} className={`cursor-pointer text-right ${f.id === activeId ? 'bg-sky-50 dark:bg-sky-950/30' : 'hover:bg-paper-100 dark:hover:bg-ink-800/60'}`}>
                  <th scope="row" className="py-2 pl-4 sm:pl-2 pr-2 text-left font-normal min-w-[8.5rem]">
                    <button type="button" className="font-bold text-ink-900 dark:text-paper-100 hover:text-[#146EBE]" aria-label={tx({ vi: `Xem quỹ ${f.code}`, en: `Open fund ${f.code}`, zh: `查看基金 ${f.code}` })}>
                      {f.code}
                    </button>
                    <span className="block text-[10px] text-ink-500 dark:text-ink-400">
                      {fundTypeLabel(f.type, lang)} · {managerName(f.manager)}
                    </span>
                  </th>
                  <td className="py-2 px-2">
                    {formatNum(f.nav, lang, 0)}
                    <span className="block text-[10px] text-ink-500 dark:text-ink-400">{formatDay(f.navDate, lang, false)}</span>
                  </td>
                  {FUND_PERIODS.map((p) => (
                    <td key={p} className={`py-2 px-2 ${p === sort.key ? 'font-bold' : ''} ${growthTone(f[p])} ${p === mobilePeriod ? 'pr-4 sm:pr-2' : 'hidden sm:table-cell'}`}>
                      {formatGrowth(f[p], lang)}
                    </td>
                  ))}
                  <td className="py-2 px-2 hidden md:table-cell text-ink-700 dark:text-paper-300">{f.fee === null ? '—' : `${formatNum(f.fee, lang, 2)}%`}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {list.length > 0 && !rows.length && <p className="p-4 text-sm text-ink-500">{tx({ vi: 'Không có quỹ nào khớp bộ lọc.', en: 'No fund matches the filter.', zh: '没有符合条件的基金。' })}</p>}
          {!list.length && <p className="p-4 text-sm text-ink-500">{tx({ vi: 'Đang tải bảng quỹ…', en: 'Loading funds…', zh: '正在加载基金…' })}</p>}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          {rows.length > PREVIEW && (
            <button type="button" onClick={() => setShowAll((v) => !v)} className="text-xs font-semibold text-[#146EBE] dark:text-sky-400 hover:underline">
              {showAll ? tx({ vi: 'Thu gọn', en: 'Show less', zh: '收起' }) : tx({ vi: `Xem đủ ${rows.length} quỹ`, en: `Show all ${rows.length} funds`, zh: `查看全部 ${rows.length} 只` })}
            </button>
          )}
          <p className="text-[11px] text-ink-500 dark:text-ink-400">
            {tx({ vi: 'Mức 3 năm và 5 năm là cộng dồn cả kỳ. Dấu “—”: quỹ chưa đủ tuổi.', en: '3-year and 5-year figures are cumulative. “—” means the fund is too young.', zh: '3 年和 5 年为累计收益。“—”表示基金成立时间不足。' })}
          </p>
        </div>
      </section>

      {/* 4. Selected fund */}
      {fund && (
        <section className={`${card} p-4 sm:p-6 space-y-5`} aria-labelledby="funds-detail-title">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <Title icon={LineChart} id="funds-detail-title" sub={`${lang === 'vi' ? `${fund.name} · ` : ''}${fundTypeLabel(fund.type, lang)} · ${managerName(fund.manager)}${fund.since ? ` · ${tx({ vi: 'từ', en: 'since', zh: '始于' })} ${fund.since}` : ''}`}>
              {tx({ vi: `Quỹ ${fund.code}`, en: `${fund.code} fund`, zh: `${fund.code} 基金` })}
            </Title>
            <select value={activeId} onChange={(e) => setFundId(Number(e.target.value))} className="text-xs rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 px-2 py-2" aria-label={tx({ vi: 'Chọn quỹ', en: 'Choose a fund', zh: '选择基金' })}>
              {FUND_TYPES.map((t) => (
                <optgroup key={t} label={fundTypeLabel(t, lang)}>
                  {sortFunds(list.filter((f) => f.type === t), 'code', 'asc').map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.code}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
            {CHART_RANGES.map((r) => (
              <button key={r} type="button" disabled={points.length > 0 && !coversRange(points, r)} aria-pressed={activeRange === r} className={`${chip(activeRange === r)} disabled:opacity-40`} onClick={() => setRange(r)}>
                {rangeLabel(r, lang)}
              </button>
            ))}
          </div>
          {chart.dates.length > 1 ? (
            <FundsTimeChart
              lang={lang}
              mode="growth"
              dates={chart.dates}
              ariaLabel={tx({ vi: `Mức tăng giảm của ${fund.code} so với VN-Index`, en: `Growth of ${fund.code} against the VN-Index`, zh: `${fund.code} 与 VN-Index 涨跌对比` })}
              series={[
                { name: fund.code, color: COLORS.main, values: chart.growth },
                ...(chart.index ? [{ name: 'VN-Index', color: COLORS.second, values: chart.index }] : []),
                ...(chart.deposit ? [{ name: tx({ vi: 'Gửi tiết kiệm', en: 'Bank deposit', zh: '定期存款' }), color: COLORS.third, values: chart.deposit, dashed: true }] : []),
              ]}
            />
          ) : (
            <p className="h-[230px] grid place-items-center text-sm text-ink-500">{loadingFund ? tx({ vi: 'Đang tải lịch sử NAV…', en: 'Loading NAV history…', zh: '正在加载净值历史…' }) : tx({ vi: 'Quỹ này chưa có đủ lịch sử NAV.', en: 'Not enough NAV history yet.', zh: '净值历史不足。' })}</p>
          )}
          <dl className="grid grid-cols-2 lg:grid-cols-4 gap-2 text-center text-[11px]">
            {[
              [tx({ vi: `NAV ngày ${formatDay(fund.navDate, 'vi', false)}`, en: `NAV on ${formatDay(fund.navDate, 'en', false)}`, zh: `${formatDay(fund.navDate, 'zh', false)} 净值` }), formatVnd(fund.nav, lang), ''],
              [
                fund.y3 !== null ? tx({ vi: 'Bình quân năm, 3 năm qua', en: 'Yearly average, 3 years', zh: '近 3 年年化' }) : tx({ vi: 'Từ khi lập quỹ', en: 'Since launch', zh: '成立以来' }),
                formatGrowth(fund.y3 !== null ? annualise(fund.y3, 3) : fund.all, lang),
                growthTone(fund.y3 !== null ? fund.y3 : fund.all),
              ],
              [
                tx({ vi: `Lần giảm sâu nhất (${rangeLabel(activeRange, 'vi').toLowerCase()})`, en: `Deepest fall (${rangeLabel(activeRange, 'en')})`, zh: `最大回撤（${rangeLabel(activeRange, 'zh')}）` }),
                drawdown ? formatGrowth(drawdown.pct, lang) : '—',
                growthTone(drawdown?.pct),
              ],
              [tx({ vi: 'Mua tối thiểu', en: 'Minimum order', zh: '最低申购' }), detail?.buyMin ? formatVnd(detail.buyMin, lang) : '—', ''],
            ].map(([k, v, tone]) => (
              <div key={k} className="rounded-lg bg-paper-100 dark:bg-ink-950 py-2.5 px-2">
                <dt className="text-ink-500 dark:text-ink-400">{k}</dt>
                <dd className={`mt-0.5 text-sm font-bold tabular-nums ${tone}`}>{v}</dd>
              </div>
            ))}
          </dl>
          {dca && dca.months >= 3 && (
            <div className="rounded-xl border border-paper-300 dark:border-ink-700 p-3 sm:p-4 text-sm leading-relaxed text-ink-700 dark:text-paper-300 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <strong className="text-ink-900 dark:text-paper-100">{tx({ vi: 'Nếu mua đều mỗi tháng', en: 'If you had bought every month', zh: '如果每月定投' })}</strong>
                <select value={monthly} onChange={(e) => setMonthly(Number(e.target.value))} className="text-xs rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 px-2 py-1.5" aria-label={tx({ vi: 'Số tiền mỗi tháng', en: 'Amount per month', zh: '每月金额' })}>
                  {[1_000_000, 2_000_000, 5_000_000, 10_000_000].map((v) => (
                    <option key={v} value={v}>
                      {formatVndShort(v, lang)}
                    </option>
                  ))}
                </select>
              </div>
              <p>
                {tx({
                  vi: `${dca.months} lần mua, tổng ${formatVndShort(dca.invested, 'vi')} nay còn ${formatVndShort(dca.value, 'vi')} (${formatGrowth(dca.gainPct, 'vi')}). Bỏ cả số tiền đó vào từ ngày đầu thì được ${formatVndShort(dca.lumpValue, 'vi')}.`,
                  en: `${dca.months} purchases totalling ${formatVndShort(dca.invested, 'en')} would now be worth ${formatVndShort(dca.value, 'en')} (${formatGrowth(dca.gainPct, 'en')}). Putting it all in on the first day would give ${formatVndShort(dca.lumpValue, 'en')}.`,
                  zh: `买入 ${dca.months} 次共 ${formatVndShort(dca.invested, 'zh')}，现值 ${formatVndShort(dca.value, 'zh')}（${formatGrowth(dca.gainPct, 'zh')}）。若首日一次性投入，则为 ${formatVndShort(dca.lumpValue, 'zh')}。`,
                })}
              </p>
              <p className="text-[11px] text-ink-500 dark:text-ink-400">{tx({ vi: 'Tính trên NAV thật của kỳ đang xem, chưa trừ phí mua bán và thuế.', en: 'Based on real NAV over the selected range, before trading fees and tax.', zh: '按所选期间实际净值计算，未扣申赎费与税。' })}</p>
            </div>
          )}
          {detail && (
            <div className="grid sm:grid-cols-2 gap-5">
              {detail.holdings.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-sm font-bold text-ink-900 dark:text-paper-100">
                    {tx({ vi: 'Khoản nắm giữ lớn nhất', en: 'Largest holdings', zh: '最大持仓' })}
                    {detail.holdingsAsOf ? <span className="ml-1 font-normal text-xs text-ink-500">({detail.holdingsAsOf})</span> : null}
                  </h3>
                  <ul className="space-y-1.5">
                    {detail.holdings.map((h, i) => (
                      <li key={`${h.code}-${i}`} className="grid grid-cols-[5.5rem_1fr_3rem] items-center gap-2 text-xs">
                        <span className="font-semibold truncate" title={h.code}>{h.code}</span>
                        <span className="relative h-2.5 rounded bg-paper-100 dark:bg-ink-950">
                          <span className="absolute inset-y-0 left-0 rounded bg-[#146EBE]" style={{ width: `${(h.pct / detail.holdings[0].pct) * 100}%` }} />
                        </span>
                        <span className="text-right tabular-nums">{formatNum(h.pct, lang, 1)}%</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="space-y-4">
                {detail.industries.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-sm font-bold text-ink-900 dark:text-paper-100">{tx({ vi: 'Theo ngành', en: 'By industry', zh: '按行业' })}</h3>
                    <ul className="text-xs divide-y divide-paper-200 dark:divide-ink-800">
                      {detail.industries.slice(0, 6).map((x) => (
                        <li key={x.name} className="flex justify-between gap-3 py-1.5">
                          <span>{industryLabel(x.name, lang)}</span>
                          <span className="tabular-nums font-semibold">{formatNum(x.pct, lang, 1)}%</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {detail.fees.sell.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-sm font-bold text-ink-900 dark:text-paper-100">{tx({ vi: 'Phí bán theo thời gian giữ', en: 'Selling fee by holding time', zh: '赎回费（按持有时间）' })}</h3>
                    <ul className="text-xs divide-y divide-paper-200 dark:divide-ink-800">
                      {detail.fees.sell.map((t) => (
                        <li key={t.from} className="flex justify-between gap-3 py-1.5">
                          <span>
                            {t.to === null
                              ? tx({ vi: `Từ ${t.from} tháng trở lên`, en: `${t.from} months or more`, zh: `${t.from} 个月及以上` })
                              : t.from === 0
                                ? tx({ vi: `Dưới ${t.to} tháng`, en: `Under ${t.to} months`, zh: `${t.to} 个月以下` })
                                : tx({ vi: `${t.from} đến dưới ${t.to} tháng`, en: `${t.from} to under ${t.to} months`, zh: `${t.from} 至 ${t.to} 个月以下` })}
                          </span>
                          <span className="tabular-nums font-semibold">{t.fee ? `${formatNum(t.fee, lang, 2)}%` : tx({ vi: 'Miễn phí', en: 'Free', zh: '免费' })}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}
        </section>
      )}

      {/* 5. ETFs */}
      <section className={`${card} p-4 sm:p-6 space-y-4`} aria-labelledby="funds-etf-title">
        <Title
          icon={Layers}
          id="funds-etf-title"
          sub={tx({
            vi: 'Mua bán trên sàn HOSE như cổ phiếu. Cột thanh khoản là giá trị giao dịch bình quân mỗi ngày gần đây: quỹ ít giao dịch dễ phải bán dưới giá trị thật.',
            en: 'Traded on HOSE like shares. Turnover is the recent average value traded per day: thinly traded funds often have to be sold below their real value.',
            zh: '在 HOSE 像股票一样交易。流动性为近期日均成交额：成交稀少的基金往往只能折价卖出。',
          })}
        >
          {tx({ vi: 'ETF trên sàn chứng khoán', en: 'Exchange-traded funds', zh: '交易所 ETF' })}
        </Title>
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
          <button type="button" aria-pressed={!etfIndex} className={chip(!etfIndex)} onClick={() => setEtfIndex('')}>{tx({ vi: 'Mọi chỉ số', en: 'All indices', zh: '全部指数' })}</button>
          {etfIndices.map((i) => (
            <button key={i} type="button" aria-pressed={etfIndex === i} className={chip(etfIndex === i)} onClick={() => setEtfIndex(i)}>
              {i}
            </button>
          ))}
        </div>
        <div className="overflow-x-auto -mx-4 sm:mx-0">
          <table className="w-full text-xs tabular-nums">
            <thead>
              <tr className="border-b border-paper-300 dark:border-ink-700 text-right">
                <SortHead k="s" sort={etfSort} onSort={onEtfSort} className="text-left pl-4 sm:pl-2">ETF</SortHead>
                <th scope="col" className={th}>{tx({ vi: 'Giá (đ)', en: 'Price (VND)', zh: '价格（盾）' })}</th>
                <SortHead k="pct" sort={etfSort} onSort={onEtfSort} className="hidden sm:table-cell">{tx({ vi: 'Hôm nay', en: 'Today', zh: '今日' })}</SortHead>
                <SortHead k="m6" sort={etfSort} onSort={onEtfSort} className="hidden sm:table-cell">{periodLabel('m6', lang)}</SortHead>
                <SortHead k="y1" sort={etfSort} onSort={onEtfSort}>{periodLabel('y1', lang)}</SortHead>
                <SortHead k="y3" sort={etfSort} onSort={onEtfSort} className="hidden sm:table-cell">{periodLabel('y3', lang)}</SortHead>
                <th scope="col" className={`${th} hidden md:table-cell`}>{tx({ vi: '12 tháng', en: '12 months', zh: '12 个月' })}</th>
                <SortHead k="avgValMn" sort={etfSort} onSort={onEtfSort} className="pr-4 sm:pr-2">{tx({ vi: 'Thanh khoản', en: 'Turnover', zh: '流动性' })}</SortHead>
              </tr>
            </thead>
            <tbody className="divide-y divide-paper-200 dark:divide-ink-800">
              {etfRows.map((e) => {
                const l = liquidity(e.avgValMn);
                return (
                  <tr key={e.s} onClick={() => setEtfSym(e.s)} className={`cursor-pointer text-right ${e.s === activeSym ? 'bg-sky-50 dark:bg-sky-950/30' : 'hover:bg-paper-100 dark:hover:bg-ink-800/60'}`}>
                    <th scope="row" className="py-2 pl-4 sm:pl-2 pr-2 text-left font-normal">
                      <button type="button" className="font-bold text-ink-900 dark:text-paper-100 hover:text-[#146EBE]">{e.s}</button>
                      <span className="block text-[10px] text-ink-500 dark:text-ink-400">
                        {e.index} · {e.manager}
                      </span>
                    </th>
                    <td className="py-2 px-2">
                      {formatNum(e.price * 1000, lang, 0)}
                      <span className={`block sm:hidden text-[10px] ${growthTone(e.pct)}`}>{formatGrowth(e.pct, lang)}</span>
                    </td>
                    <td className={`py-2 px-2 hidden sm:table-cell ${growthTone(e.pct)}`}>{formatGrowth(e.pct, lang)}</td>
                    <td className={`py-2 px-2 hidden sm:table-cell ${growthTone(e.m6)}`}>{formatGrowth(e.m6, lang)}</td>
                    <td className={`py-2 px-2 ${growthTone(e.y1)}`}>{formatGrowth(e.y1, lang)}</td>
                    <td className={`py-2 px-2 hidden sm:table-cell ${growthTone(e.y3)}`}>{formatGrowth(e.y3, lang)}</td>
                    <td className="py-1 px-2 hidden md:table-cell"><Sparkline values={e.spark} /></td>
                    <td className="py-2 pl-2 pr-4 sm:pr-2 whitespace-nowrap">
                      {formatTurnover(e.avgValMn, lang)}
                      <span className={`block text-[10px] font-semibold ${l === 'high' ? 'text-emerald-700 dark:text-emerald-400' : l === 'mid' ? 'text-amber-700 dark:text-amber-400' : 'text-rose-600 dark:text-rose-400'}`}>{liqLabel[l]}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!etf && <p className="p-4 text-sm text-ink-500">{tx({ vi: 'Đang tải bảng ETF…', en: 'Loading ETFs…', zh: '正在加载 ETF…' })}</p>}
        </div>
        {activeEtf && (
          <div className="space-y-3 border-t border-paper-200 dark:border-ink-800 pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-ink-900 dark:text-paper-100">
                {tx({ vi: `Giá ${activeSym} (nghìn đồng)`, en: `${activeSym} price (thousand VND)`, zh: `${activeSym} 价格（千盾）` })}
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {ETF_RANGES.map((r) => (
                  <button key={r} type="button" aria-pressed={etfRange === r} className={chip(etfRange === r)} onClick={() => setEtfRange(r)}>
                    {r === '5y' ? periodLabel('y5', lang) : periodLabel(({ '1m': 'm1', '3m': 'm3', '6m': 'm6', '1y': 'y1' } as Record<string, FundPeriod>)[r], lang)}
                  </button>
                ))}
              </div>
            </div>
            {etfHist ? <StockHistoryChart history={etfHist} lang={lang} /> : <p className="h-[200px] grid place-items-center text-sm text-ink-500">{tx({ vi: 'Đang tải biểu đồ…', en: 'Loading chart…', zh: '正在加载走势图…' })}</p>}
          </div>
        )}
      </section>

      {/* 6. Government bonds */}
      {tenors.length > 0 && curve && (
        <section className={`${card} p-4 sm:p-6 space-y-4`} aria-labelledby="funds-gov-title">
          <Title
            icon={Landmark}
            id="funds-gov-title"
            sub={tx({
              vi: `Lãi mỗi năm nếu mua hôm nay và giữ đến hạn, ngày ${formatDay(curve.date, 'vi')}. Đây là mốc lãi suất gần như không rủi ro của tiền đồng.`,
              en: `Return per year if bought today and held to maturity, ${formatDay(curve.date, 'en')}. This is the near risk-free benchmark for the dong.`,
              zh: `今日买入并持有到期的年收益率，${formatDay(curve.date, 'zh')}。这是越南盾近似无风险的基准利率。`,
            })}
          >
            {tx({ vi: 'Lợi suất trái phiếu Chính phủ', en: 'Government bond yields', zh: '政府债券收益率' })}
          </Title>
          {tenors.length > 3 && (
            <>
              <RatesLineChart
                lang={lang}
                labels={tenors.map((t) => tenorLabel(t, lang, true))}
                ariaLabel={tx({ vi: 'Đường cong lợi suất trái phiếu Chính phủ', en: 'Government bond yield curve', zh: '政府债券收益率曲线' })}
                series={[
                  { name: formatDay(curve.date, lang), color: COLORS.main, values: tenors.map((t) => now[t] ?? null), dots: true },
                  ...(cmpMonth ? [{ name: formatDay(cmpMonth.date, lang), color: COLORS.second, values: tenors.map((t) => cmpMonth.curve[t] ?? null) }] : []),
                  ...(cmpYear ? [{ name: formatDay(cmpYear.date, lang), color: COLORS.third, values: tenors.map((t) => cmpYear.curve[t] ?? null), dashed: true }] : []),
                ]}
              />
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-ink-700 dark:text-paper-300">
                {[
                  { d: curve.date, c: COLORS.main, dash: false },
                  ...(cmpMonth ? [{ d: cmpMonth.date, c: COLORS.second, dash: false }] : []),
                  ...(cmpYear ? [{ d: cmpYear.date, c: COLORS.third, dash: true }] : []),
                ].map((l) => (
                  <span key={l.d} className="inline-flex items-center gap-1.5">
                    <svg width="18" height="6" aria-hidden="true">
                      <line x1="0" x2="18" y1="3" y2="3" stroke={l.c} strokeWidth="2.5" strokeDasharray={l.dash ? '5 3' : undefined} />
                    </svg>
                    {formatDay(l.d, lang)}
                  </span>
                ))}
              </div>
            </>
          )}
          <div className="overflow-x-auto">
            <table className="w-full text-xs tabular-nums text-right">
              <thead>
                <tr className="border-b border-paper-300 dark:border-ink-700">
                  <th scope="col" className={`${th} max-sm:px-1.5 max-sm:whitespace-normal text-left`}>{tx({ vi: 'Kỳ hạn', en: 'Maturity', zh: '期限' })}</th>
                  <th scope="col" className={`${th} max-sm:px-1.5 max-sm:whitespace-normal`}>{tx({ vi: 'Lợi suất', en: 'Yield', zh: '收益率' })}</th>
                  {cmpMonth && <th scope="col" className={`${th} max-sm:px-1.5 max-sm:whitespace-normal`}>{tx({ vi: 'So với', en: 'vs', zh: '较' })} {formatDay(cmpMonth.date, lang)}</th>}
                  {cmpYear && <th scope="col" className={`${th} max-sm:px-1.5 max-sm:whitespace-normal`}>{tx({ vi: 'So với', en: 'vs', zh: '较' })} {formatDay(cmpYear.date, lang)}</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-paper-200 dark:divide-ink-800">
                {TENORS.filter((t) => now[t] !== undefined && (tenors.length <= 4 || ['y1', 'y2', 'y3', 'y5', 'y7', 'y10', 'y15', 'y20'].includes(t))).map((t) => {
                  const a = tenorChange(now, cmpMonth?.curve, t);
                  const b = curveChange(t);
                  const cell = (v: number | null) => (v === null ? '—' : `${v > 0 ? '+' : v < 0 ? '−' : ''}${formatNum(Math.abs(v), lang, 2)}`);
                  return (
                    <tr key={t}>
                      <th scope="row" className="py-1.5 px-1.5 sm:px-2 text-left font-semibold whitespace-nowrap">{tenorLabel(t, lang)}</th>
                      <td className="py-1.5 px-1.5 sm:px-2 font-bold">{formatNum(now[t], lang, 2)}%</td>
                      {cmpMonth && <td className="py-1.5 px-1.5 sm:px-2 text-ink-700 dark:text-paper-300">{cell(a)}</td>}
                      {cmpYear && <td className="py-1.5 px-1.5 sm:px-2 text-ink-700 dark:text-paper-300">{cell(b)}</td>}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-ink-500 dark:text-ink-400">
            {tx({
              vi: `Thay đổi tính bằng điểm phần trăm. Lợi suất tăng thì giá trái phiếu đang nắm giữ giảm, và ngược lại. Nguồn: ${curve.source}.`,
              en: `Changes are in percentage points. When yields rise, the price of bonds already held falls, and vice versa. Source: ${curve.source}.`,
              zh: `变动单位为百分点。收益率上升时，已持有债券的价格下跌，反之亦然。来源：${curve.source}。`,
            })}
          </p>
          {history10.length > 12 && (
            <div className="space-y-2 border-t border-paper-200 dark:border-ink-800 pt-4">
              <h3 className="text-sm font-bold text-ink-900 dark:text-paper-100">{tx({ vi: 'Lợi suất qua các năm', en: 'Yields over time', zh: '历年收益率' })}</h3>
              <FundsTimeChart
                lang={lang}
                mode="yield"
                height={240}
                dates={history10.map((h) => h[0])}
                ariaLabel={tx({ vi: 'Lịch sử lợi suất trái phiếu Chính phủ', en: 'Government bond yield history', zh: '政府债券收益率历史' })}
                series={[
                  { name: tenorLabel('y10', lang), color: COLORS.main, values: history10.map((h) => h[3]) },
                  { name: tenorLabel('y5', lang), color: COLORS.second, values: history10.map((h) => h[2]) },
                  { name: tenorLabel('y2', lang), color: COLORS.third, values: history10.map((h) => h[1]), dashed: true },
                ]}
              />
            </div>
          )}
          {auctions.length > 0 && (
            <div className="space-y-2 border-t border-paper-200 dark:border-ink-800 pt-4">
              <h3 className="text-sm font-bold text-ink-900 dark:text-paper-100">{tx({ vi: 'Đấu thầu gần nhất', en: 'Latest auctions', zh: '最近拍卖' })}</h3>
              <p className="text-[11px] text-ink-500 dark:text-ink-400">{tx({ vi: 'Gồm trái phiếu Kho bạc và trái phiếu ngân hàng chính sách được Chính phủ bảo lãnh.', en: 'Includes State Treasury bonds and policy bank bonds guaranteed by the Government.', zh: '包括国库债券和由政府担保的政策性银行债券。' })}</p>
              <div className="overflow-x-auto">
                <table className="w-full text-xs tabular-nums text-right">
                  <thead>
                    <tr className="border-b border-paper-300 dark:border-ink-700">
                      <th scope="col" className={`${th} max-sm:px-1.5 max-sm:whitespace-normal text-left`}>{tx({ vi: 'Ngày', en: 'Date', zh: '日期' })}</th>
                      <th scope="col" className={`${th} max-sm:px-1.5 max-sm:whitespace-normal text-left`}>{tx({ vi: 'Kỳ hạn', en: 'Maturity', zh: '期限' })}</th>
                      <th scope="col" className={`${th} max-sm:px-1.5 max-sm:whitespace-normal`}>{tx({ vi: 'Gọi thầu', en: 'Offered', zh: '招标' })}</th>
                      <th scope="col" className={`${th} max-sm:px-1.5 max-sm:whitespace-normal`}>{tx({ vi: 'Trúng thầu', en: 'Sold', zh: '中标' })}</th>
                      <th scope="col" className={`${th} max-sm:px-1.5 max-sm:whitespace-normal`}>{tx({ vi: 'Lãi suất', en: 'Yield', zh: '利率' })}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-paper-200 dark:divide-ink-800">
                    {auctions.map((a) => (
                      <tr key={a.round + a.code}>
                        <td className="py-1.5 px-1.5 sm:px-2 text-left whitespace-nowrap">{formatDay(a.date, lang, false)}</td>
                        <td className="py-1.5 px-1.5 sm:px-2 text-left font-semibold">
                          {a.years ? monthsLabel(a.years * 12, lang) : '—'}
                          <span className="block text-[10px] font-normal text-ink-500 dark:text-ink-400">{auctionIssuer(a.issuer, lang)} · {a.code}</span>
                        </td>
                        <td className="py-1.5 px-1.5 sm:px-2">{formatBn(a.offered, lang)}</td>
                        <td className="py-1.5 px-1.5 sm:px-2">{a.won > 0 ? formatBn(a.won, lang) : tx({ vi: 'Không bán được', en: 'Unsold', zh: '流标' })}</td>
                        <td className="py-1.5 px-1.5 sm:px-2 font-bold">{a.yield ? `${formatNum(a.yield, lang, 2)}%` : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      )}

      {/* 7. Corporate bonds */}
      {(corp.length > 0 || releases.length > 0) && (
        <section className={`${card} p-4 sm:p-6 space-y-4`} aria-labelledby="funds-corp-title">
          <Title
            icon={Building2}
            id="funds-corp-title"
            sub={tx({
              vi: `Khoảng lãi suất danh nghĩa theo kỳ hạn của các đợt phát hành riêng lẻ năm ${bonds?.corpYear || ''}, theo Sở Giao dịch Chứng khoán Hà Nội (HNX).`,
              en: `Coupon range by maturity for private placements in ${bonds?.corpYear || ''}, from the Hanoi Stock Exchange (HNX).`,
              zh: `${bonds?.corpYear || ''} 年私募发行按期限的票面利率区间，来源：河内证券交易所 (HNX)。`,
            })}
          >
            {tx({ vi: 'Trái phiếu doanh nghiệp', en: 'Corporate bonds', zh: '企业债' })}
          </Title>
          <div className="flex items-start gap-2 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 p-3 text-xs leading-relaxed text-amber-900 dark:text-amber-200">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <p>
              {tx({
                vi: 'Trái phiếu riêng lẻ chỉ dành cho nhà đầu tư chuyên nghiệp. Từ 05/06/2026, cá nhân cần danh mục chứng khoán bình quân từ 2 tỷ đồng trong 180 ngày liên tục. Doanh nghiệp tự chịu trách nhiệm trả nợ, Nhà nước không bảo đảm. ',
                en: 'Private placements are for professional investors only. From 5 June 2026, individuals need a securities portfolio averaging at least 2 billion VND over 180 consecutive days. The issuer alone is responsible for repayment; the State gives no guarantee. ',
                zh: '私募债仅限专业投资者。自 2026 年 6 月 5 日起，个人证券组合须在连续 180 天内平均不低于 20 亿越南盾。偿付责任由发行企业自行承担，国家不提供担保。',
              })}
              <a className="underline" target="_blank" rel="noopener noreferrer nofollow" href="https://luatvietnam.vn/tin-van-ban-moi/tu-05-6-2026-ca-nhan-phai-co-danh-muc-chung-khoan-tu-2-ty-dong-de-mua-trai-phieu-rieng-le-186-109506-article.html">
                {tx({ vi: 'Xem quy định', en: 'Read the rule', zh: '查看规定' })}
              </a>
            </p>
          </div>
          {corp.length > 0 && (
            <RangeBands
              lang={lang}
              rows={corp.map((r) => ({ id: String(r.months), label: monthsLabel(r.months, lang), note: formatBn(r.valueBn, lang), lo: r.lo as number, hi: r.hi as number }))}
              refLine={deposit12 > 0 ? { value: deposit12, label: tx({ vi: `Lãi tiết kiệm 12 tháng bình quân: ${formatNum(deposit12, 'vi')}%`, en: `Average 12-month deposit rate: ${formatNum(deposit12, 'en')}%`, zh: `12 个月存款平均利率：${formatNum(deposit12, 'zh')}%` }) } : undefined}
            />
          )}
          {releases.length > 0 && (
            <div className="space-y-2 border-t border-paper-200 dark:border-ink-800 pt-4">
              <h3 className="text-sm font-bold text-ink-900 dark:text-paper-100">{tx({ vi: 'Đợt phát hành mới công bố', en: 'Newly reported issues', zh: '最新公布的发行' })}</h3>
              <ul className="divide-y divide-paper-200 dark:divide-ink-800">
                {releases.map((r) => {
                  const mo = parseTermMonths(r.term);
                  return (
                    <li key={r.code} className="py-2 flex items-start justify-between gap-3 text-xs">
                      <span className="min-w-0">
                        <span className="block font-semibold text-ink-900 dark:text-paper-100 leading-snug">{issuerLabel(r.issuer, lang)}</span>
                        <span className="block text-[11px] text-ink-500 dark:text-ink-400">
                          {r.code} · {mo ? monthsLabel(mo, lang) : '—'} · {formatBn(r.valueBn, lang)} · {formatDay(r.issued, lang)}
                        </span>
                      </span>
                      <span className="text-right shrink-0">
                        <strong className="text-sm tabular-nums">{r.coupon ? `${formatNum(r.coupon, lang, r.coupon % 1 ? 2 : 0)}%` : '—'}</strong>
                        <span className="block text-[10px] text-ink-500 dark:text-ink-400">{rateTypeLabel(r.rateType, lang)}</span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
          <p className="text-[11px] text-ink-500 dark:text-ink-400">
            {tx({ vi: 'Tra cứu từng mã tại', en: 'Look up any bond at', zh: '逐只查询：' })}{' '}
            <a href="https://cbonds.hnx.vn/" target="_blank" rel="noopener noreferrer nofollow" className="underline decoration-dotted hover:text-[#146EBE]">cbonds.hnx.vn</a>
          </p>
        </section>
      )}

      {/* 8. Calculator */}
      <section className={`${card} p-4 sm:p-6 space-y-4`} aria-labelledby="funds-calc-title">
        <Title
          icon={Calculator}
          id="funds-calc-title"
          sub={tx({ vi: 'Tiền thật nhận về sau phí mua, phí bán và thuế. Mức tăng mỗi năm là giả định của bạn, không phải dự báo.', en: 'What you really get back after buying fees, selling fees and tax. The yearly growth is your assumption, not a forecast.', zh: '扣除申购费、赎回费和税后的实际到手金额。年增长率为您的假设，并非预测。' })}
        >
          {tx({ vi: 'Tính tiền nhận về sau phí và thuế', en: 'Net result after fees and tax', zh: '费税后到手计算' })}
        </Title>
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
          {(['open', 'etf', 'deposit'] as const).map((p) => (
            <button key={p} type="button" aria-pressed={product === p} className={chip(product === p)} onClick={() => setProduct(p)} disabled={p === 'deposit' && !deposit12}>
              {p === 'open' ? `${tx({ vi: 'Quỹ mở', en: 'Open-end fund', zh: '开放式基金' })}${fund ? ` ${fund.code}` : ''}` : p === 'etf' ? 'ETF' : tx({ vi: 'Gửi tiết kiệm', en: 'Bank deposit', zh: '定期存款' })}
            </button>
          ))}
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-3">
            <label className="block space-y-1 text-xs font-semibold text-ink-700 dark:text-paper-300">
              {tx({ vi: 'Số tiền (đồng)', en: 'Amount (VND)', zh: '金额（越南盾）' })}
              <input inputMode="numeric" className={field} value={amount ? amount.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US') : ''} onChange={(e) => setAmount(Math.min(1e12, Number(e.target.value.replace(/\D/g, '')) || 0))} />
            </label>
            <div className="flex flex-wrap gap-1.5">
              {PRESETS.map((v) => (
                <button key={v} type="button" className={chip(amount === v)} onClick={() => setAmount(v)}>
                  {formatVndShort(v, lang)}
                </button>
              ))}
            </div>
            <label className="block space-y-1 text-xs font-semibold text-ink-700 dark:text-paper-300">
              {tx({ vi: `Thời gian giữ: ${months} tháng`, en: `Holding time: ${months} months`, zh: `持有时间：${months} 个月` })}
              <input type="range" min={1} max={60} value={months} onChange={(e) => setMonths(Number(e.target.value))} className="w-full accent-[#146EBE]" />
            </label>
            {product !== 'deposit' && (
              <label className="block space-y-1 text-xs font-semibold text-ink-700 dark:text-paper-300">
                {tx({ vi: `Giả sử giá thay đổi ${formatGrowth(growth, 'vi')} mỗi năm`, en: `Assume the price changes ${formatGrowth(growth, 'en')} a year`, zh: `假设价格每年变动 ${formatGrowth(growth, 'zh')}` })}
                <input type="range" min={-30} max={30} step={0.5} value={growth} onChange={(e) => setGrowth(Number(e.target.value))} className="w-full accent-[#146EBE]" />
              </label>
            )}
            {product === 'etf' && (
              <label className="block space-y-1 text-xs font-semibold text-ink-700 dark:text-paper-300">
                {tx({ vi: `Phí môi giới mỗi chiều: ${formatNum(broker, 'vi')}%`, en: `Broker fee each way: ${formatNum(broker, 'en')}%`, zh: `单边佣金：${formatNum(broker, 'zh')}%` })}
                <input type="range" min={0} max={0.5} step={0.01} value={broker} onChange={(e) => setBroker(Number(e.target.value))} className="w-full accent-[#146EBE]" />
              </label>
            )}
          </div>
          <div className="rounded-xl bg-paper-100 dark:bg-ink-950 p-4 space-y-3">
            <div>
              <div className="text-[11px] text-ink-500 dark:text-ink-400">{tx({ vi: 'Nhận về', en: 'You receive', zh: '到手金额' })}</div>
              <div className="text-2xl font-bold tabular-nums text-ink-950 dark:text-paper-50" data-testid="funds-net">{formatVnd(calc.net, lang)}</div>
              <div className={`text-sm font-semibold tabular-nums ${growthTone(calc.profitPct)}`}>
                {calc.profit >= 0 ? tx({ vi: 'Lãi', en: 'Gain', zh: '盈利' }) : tx({ vi: 'Lỗ', en: 'Loss', zh: '亏损' })} {formatVnd(Math.abs(calc.profit), lang)} ({formatGrowth(calc.profitPct, lang)})
              </div>
            </div>
            <dl className="text-xs divide-y divide-paper-300 dark:divide-ink-800">
              {(
                [
                  [tx({ vi: 'Phí mua', en: 'Buying fee', zh: '申购费' }), calc.buyFee, product === 'open' ? buyTier : product === 'etf' ? broker : 0],
                  [tx({ vi: 'Phí bán', en: 'Selling fee', zh: '赎回费' }), calc.sellFee, product === 'open' ? sellTier : product === 'etf' ? broker : 0],
                  [tx({ vi: 'Thuế thu nhập cá nhân', en: 'Personal income tax', zh: '个人所得税' }), calc.tax, calc.tax ? 0.1 : 0],
                ] as [string, number, number][]
              ).map(([k, v, pc]) => (
                <div key={k} className="flex justify-between gap-3 py-1.5">
                  <dt className="text-ink-700 dark:text-paper-300">
                    {k} {pc ? `(${formatNum(pc, lang, pc % 1 ? 2 : 0)}%)` : ''}
                  </dt>
                  <dd className="tabular-nums font-semibold">{v ? formatVnd(v, lang) : tx({ vi: 'Không', en: 'None', zh: '无' })}</dd>
                </div>
              ))}
              {product !== 'deposit' && (
                <div className="flex justify-between gap-3 py-1.5">
                  <dt className="text-ink-700 dark:text-paper-300">{tx({ vi: 'Giá phải tăng để hòa vốn', en: 'Price rise needed to break even', zh: '保本所需涨幅' })}</dt>
                  <dd className="tabular-nums font-semibold">{formatGrowth(calc.breakevenPct, lang, 2)}</dd>
                </div>
              )}
            </dl>
            <p className="text-[11px] text-ink-500 dark:text-ink-400 leading-relaxed">
              {product === 'open'
                ? months >= TAX_FREE_MONTHS
                  ? tx({ vi: 'Giữ từ 2 năm: chứng chỉ quỹ mở được miễn thuế 0,1% từ 01/07/2026.', en: 'Held 2 years or more: open-end certificates are exempt from the 0.1% tax from 1 July 2026.', zh: '持有满 2 年：自 2026 年 7 月 1 日起开放式基金免征 0.1% 税。' })
                  : tx({ vi: 'Bán trước 2 năm chịu thuế 0,1% trên số tiền bán, dù lãi hay lỗ.', en: 'Selling before 2 years is taxed 0.1% of the sale value, win or lose.', zh: '不满 2 年卖出，按卖出金额征收 0.1%，无论盈亏。' })
                : product === 'etf'
                  ? tx({ vi: 'ETF chịu thuế 0,1% khi bán. Chưa rõ quy định miễn thuế 2 năm có áp dụng cho ETF niêm yết hay không.', en: 'ETFs are taxed 0.1% on sale. It is unclear whether the 2-year exemption covers listed ETFs.', zh: 'ETF 卖出征税 0.1%。2 年免税规定是否适用于上市 ETF 尚不明确。' })
                  : tx({ vi: `Lãi suất bình quân 12 tháng hôm nay (${formatNum(deposit12, 'vi')}%), lãi tiền gửi không chịu thuế.`, en: `Today's average 12-month rate (${formatNum(deposit12, 'en')}%); deposit interest is tax-free.`, zh: `按今日 12 个月平均利率（${formatNum(deposit12, 'zh')}%），存款利息免税。` })}
            </p>
          </div>
        </div>
      </section>

      {/* 9. Guide */}
      <section className={`${card} p-4 sm:p-6 space-y-4`} aria-labelledby="funds-guide-title">
        <Title icon={Scale} id="funds-guide-title">{tx({ vi: 'Loại nào hợp với mình?', en: 'Which one suits you?', zh: '哪种更适合您？' })}</Title>
        <div className="grid sm:grid-cols-2 gap-3">
          {guide().map((g) => (
            <div key={g.name} className="rounded-xl border border-paper-300 dark:border-ink-700 p-4 space-y-2 text-xs leading-relaxed">
              <h3 className="text-sm font-bold text-ink-900 dark:text-paper-100">{g.name}</h3>
              <p><strong>{tx({ vi: 'Hợp khi: ', en: 'Good when: ', zh: '适合：' })}</strong>{g.fit}</p>
              <p><strong>{tx({ vi: 'Rủi ro: ', en: 'Risk: ', zh: '风险：' })}</strong>{g.risk}</p>
              <p><strong>{tx({ vi: 'Cách mua: ', en: 'How to buy: ', zh: '购买方式：' })}</strong>{g.how}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 10. FAQ */}
      <section className={`${card} p-4 sm:p-6 space-y-4`} aria-labelledby="funds-faq-title">
        <h2 id="funds-faq-title" className="font-serif text-xl font-bold text-ink-950 dark:text-paper-50">
          {tx({ vi: 'Hỏi đáp về quỹ mở, ETF và trái phiếu', en: 'Fund, ETF and bond FAQ', zh: '基金、ETF 与债券常见问题' })}
        </h2>
        <div className="divide-y divide-paper-200 dark:divide-ink-800">
          {faq.map((item, idx) => (
            <details key={item.q} className="py-3 group" open={idx === 0}>
              <summary className="cursor-pointer list-none flex items-start justify-between gap-3 text-ink-900 dark:text-paper-100">
                <h3 className="text-sm font-semibold">{item.q}</h3>
                <span className="text-[#146EBE] text-lg leading-none group-open:rotate-45 transition-transform">+</span>
              </summary>
              <p className="mt-2 text-sm leading-relaxed text-ink-700 dark:text-paper-300">{item.a}</p>
            </details>
          ))}
        </div>
        <p className="text-[11px] text-ink-500 dark:text-ink-400 border-t border-paper-200 dark:border-ink-800 pt-3 leading-relaxed">
          {tx({
            vi: 'Nguồn: Fmarket (NAV, danh mục và phí quỹ mở), VPS (giá ETF, chỉ số), HNX và ADB AsianBondsOnline (trái phiếu), Techcombank (lãi suất tiết kiệm). Thuế: ',
            en: 'Sources: Fmarket (fund NAV, holdings and fees), VPS (ETF prices, indices), HNX and ADB AsianBondsOnline (bonds), Techcombank (deposit rates). Tax: ',
            zh: '来源：Fmarket（基金净值、持仓与费用）、VPS（ETF 价格、指数）、HNX 与亚行 AsianBondsOnline（债券）、Techcombank（存款利率）。税务：',
          })}
          <a className="underline" target="_blank" rel="noopener noreferrer nofollow" href="https://vtv.vn/mien-thue-chuyen-nhuong-chung-chi-quy-nam-giu-tren-2-nam-100260707051519773.htm">VTV</a>
          {tx({
            vi: '. Nội dung phục vụ học tập và nghiên cứu, không phải lời khuyên đầu tư. Kết quả quá khứ không bảo đảm cho tương lai.',
            en: '. For learning and research, not investment advice. Past results do not predict future ones.',
            zh: '。内容用于学习与研究，不构成投资建议。过往业绩不代表未来表现。',
          })}
        </p>
      </section>
    </div>
  );
};

function guide(): { name: string; fit: string; risk: string; how: string }[] {
  return tx({
    vi: [
      { name: 'Quỹ trái phiếu', fit: 'cần tiền trong 6 tháng đến 3 năm, muốn lãi hơn tiết kiệm một chút và chịu được dao động nhỏ.', risk: 'doanh nghiệp phát hành chậm trả, lãi suất tăng làm giá giảm. Không có bảo hiểm tiền gửi.', how: 'mở tài khoản tại công ty quỹ hoặc nền tảng phân phối, mua theo NAV.' },
      { name: 'Quỹ cổ phiếu', fit: 'để tiền được từ 3 đến 5 năm và không cần theo dõi từng mã.', risk: 'có thể lỗ hai chữ số trong một năm. Kết quả tùy người quản lý, phí mỗi năm thường 1,5% đến 2%.', how: 'mua đều hằng tháng giúp giảm rủi ro chọn sai thời điểm.' },
      { name: 'ETF', fit: 'muốn đi theo chỉ số với phí thấp và đã có tài khoản chứng khoán.', risk: 'giảm cùng thị trường; quỹ ít giao dịch khó bán đúng giá.', how: 'đặt lệnh trên sàn như cổ phiếu, lô 100 chứng chỉ. Ưu tiên quỹ thanh khoản cao.' },
      { name: 'Trái phiếu doanh nghiệp', fit: 'nhà đầu tư chuyên nghiệp đọc được báo cáo tài chính và giữ đến hạn.', risk: 'mất vốn nếu doanh nghiệp vỡ nợ, khó bán lại trước hạn.', how: 'qua công ty chứng khoán. Cần xem tài sản bảo đảm, xếp hạng tín nhiệm và mục đích vay.' },
    ],
    en: [
      { name: 'Bond funds', fit: 'you need the money in 6 months to 3 years, want slightly more than a deposit and can live with small swings.', risk: 'issuers paying late, and rising rates pushing prices down. No deposit insurance.', how: 'open an account with the fund company or a distribution platform and buy at NAV.' },
      { name: 'Equity funds', fit: 'you can leave the money for 3 to 5 years and do not want to follow single shares.', risk: 'double-digit losses in a year are possible. Results depend on the manager, and yearly fees are often 1.5% to 2%.', how: 'buying a fixed amount every month lowers the risk of picking a bad moment.' },
      { name: 'ETFs', fit: 'you want to follow an index at low cost and already have a securities account.', risk: 'they fall with the market, and thinly traded funds are hard to sell at a fair price.', how: 'place orders on the exchange like shares, in lots of 100. Prefer high turnover.' },
      { name: 'Corporate bonds', fit: 'professional investors who can read financial statements and hold to maturity.', risk: 'loss of capital if the issuer defaults, and few buyers before maturity.', how: 'through a securities company. Check collateral, credit rating and the use of proceeds.' },
    ],
    zh: [
      { name: '债券型基金', fit: '资金在 6 个月至 3 年内需要使用，希望收益略高于存款，并能承受小幅波动。', risk: '发行人延迟兑付，利率上升导致价格下跌。没有存款保险。', how: '在基金公司或分销平台开户，按净值申购。' },
      { name: '股票型基金', fit: '资金可放 3 至 5 年，且不想跟踪个股。', risk: '一年内可能出现两位数亏损。业绩取决于基金经理，年费通常为 1.5% 至 2%。', how: '每月定额买入可降低择时错误的风险。' },
      { name: 'ETF', fit: '希望低成本跟踪指数，并已有证券账户。', risk: '随市场下跌；成交稀少的基金难以按合理价格卖出。', how: '像股票一样在交易所下单，每手 100 份。优先选择流动性高的基金。' },
      { name: '企业债', fit: '能读懂财务报表并持有到期的专业投资者。', risk: '发行人违约时可能损失本金，到期前难以转让。', how: '通过证券公司购买。需查看抵押物、信用评级和资金用途。' },
    ],
  });
}
