import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BookOpen,
  Coins,
  ExternalLink,
  Flag,
  Fuel,
  HelpCircle,
  Landmark,
  Layers,
  LineChart,
  Network,
  PieChart,
  Percent,
  RefreshCw,
  Repeat,
  Search,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { ShareBar, UsdAreaChart, UsdBarChart } from './DefiCharts.tsx';
import { DISCLAIMER, GLOSSARY, VIETNAM_CONTEXT, type DefiFaqItem } from './defiContent.ts';
import { fetchChainHistory } from './defiService.ts';
import {
  type DefiActivity,
  type DefiLang,
  type DefiOverview,
  type DefiStablecoins,
  type DefiYields,
  type OnchainNetwork,
  type ProtocolSort,
  type SeriesPoint,
  type TvlRange,
  GAS_UNITS,
  TVL_RANGES,
  btcCostUsd,
  categoryFilterOptions,
  categoryLabel,
  chainFilterOptions,
  defillamaChainUrl,
  defillamaPoolUrl,
  defillamaProtocolUrl,
  ethCostUsd,
  filterProtocols,
  formatDate,
  formatNum,
  formatPct,
  formatUsdCompact,
  formatVndCompact,
  mcapToTvl,
  mechanismLabel,
  movingAverage,
  peakInfo,
  pegStatus,
  pick,
  protocolMovers,
  signClass,
  sliceSeries,
  toExahash,
  vnDateTime,
  withOthers,
  yieldProjection,
} from './defiModel.ts';

interface Props {
  lang: DefiLang;
  faq: DefiFaqItem[];
  overview: DefiOverview | null;
  activity: DefiActivity | null;
  stable: DefiStablecoins | null;
  yields: DefiYields | null;
  network: OnchainNetwork | null;
  ethUsd: number;
  btcUsd: number;
  usdVnd: number;
  bankRate12: number;
  refreshing: boolean;
  onRefresh: () => void;
}

const ACCENT = '#0284C7';
const card = 'rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900';
const inner = 'rounded-xl border border-paper-200 dark:border-ink-800 bg-paper-100/60 dark:bg-ink-950';
const chip = (active: boolean) =>
  `shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
    active ? 'bg-[#0284C7] text-white border-[#0284C7]' : 'border-paper-300 dark:border-ink-700 text-ink-600 dark:text-ink-300 hover:border-[#0284C7]'
  }`;
const th = 'py-2 px-2 font-semibold text-ink-500 whitespace-nowrap';
const td = 'py-2 px-2 whitespace-nowrap';

function SectionTitle({ icon: Icon, id, children, sub }: { icon: React.ElementType; id: string; children: React.ReactNode; sub?: React.ReactNode }) {
  return (
    <div className="space-y-0.5">
      <h2 id={id} className="font-serif text-lg sm:text-xl font-bold text-ink-950 dark:text-paper-50 flex items-center gap-2 scroll-mt-24">
        <Icon className="w-5 h-5 text-[#0284C7]" />
        {children}
      </h2>
      {sub ? <p className="text-xs text-ink-500">{sub}</p> : null}
    </div>
  );
}

function Logo({ src, name }: { src: string; name: string }) {
  const [ok, setOk] = useState(Boolean(src));
  if (!ok || !src) {
    return (
      <span className="w-6 h-6 rounded-full bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300 text-[10px] font-bold inline-flex items-center justify-center shrink-0">
        {name.slice(0, 2).toUpperCase()}
      </span>
    );
  }
  return <img src={src} alt="" loading="lazy" width={24} height={24} className="w-6 h-6 rounded-full shrink-0 bg-white" onError={() => setOk(false)} />;
}

function Pct({ v, lang, dec = 2 }: { v: number | null | undefined; lang: DefiLang; dec?: number }) {
  return <span className={`tabular-nums font-semibold ${signClass(v)}`}>{formatPct(v ?? null, lang, dec)}</span>;
}

function Kpi({ label, value, sub, children }: { label: string; value: string; sub?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className={`${inner} p-3 space-y-0.5 min-w-0`}>
      <div className="text-[11px] font-semibold text-ink-500 truncate">{label}</div>
      <div className="text-lg sm:text-xl font-bold tabular-nums text-ink-950 dark:text-paper-50 truncate">{value}</div>
      {sub ? <div className="text-[11px] text-ink-500 truncate">{sub}</div> : null}
      {children}
    </div>
  );
}

const usdCost = (v: number, lang: DefiLang) => (v > 0 ? (v < 0.01 ? (lang === 'vi' ? '< $0,01' : '< $0.01') : `$${formatNum(v, lang, v < 1 ? 3 : 2)}`) : '—');

export const DefiSection: React.FC<Props> = ({ lang, faq, overview, activity, stable, yields, network, ethUsd, btcUsd, usdVnd, bankRate12, refreshing, onRefresh }) => {
  const chains = overview?.chains || [];
  const protocols = overview?.protocols || [];
  const history = overview?.history || [];
  const total = overview?.totalTvl || 0;
  const updatedLabel = vnDateTime(overview?.updatedAt);
  const othersLabel = tx({ vi: 'Còn lại', en: 'Others', zh: '其他' });
  const loading = tx({ vi: 'Đang tải dữ liệu…', en: 'Loading data…', zh: '数据加载中…' });

  /* ---------- TVL chart ---------- */
  const [chartChain, setChartChain] = useState('All');
  const [range, setRange] = useState<TvlRange>('1y');
  const [chainHist, setChainHist] = useState<SeriesPoint[]>([]);
  const [chainLoading, setChainLoading] = useState(false);
  useEffect(() => {
    if (chartChain === 'All') return;
    let alive = true;
    setChainLoading(true);
    void fetchChainHistory(chartChain).then((h) => {
      if (!alive) return;
      setChainHist(h?.history || []);
      setChainLoading(false);
    });
    return () => {
      alive = false;
    };
  }, [chartChain]);
  const fullSeries = chartChain === 'All' ? history : chainHist;
  const shownSeries = useMemo(() => sliceSeries(fullSeries, range), [fullSeries, range]);
  const peak = useMemo(() => peakInfo(fullSeries), [fullSeries]);
  const rangeChange = shownSeries.length >= 2 && shownSeries[0][1] > 0 ? ((shownSeries[shownSeries.length - 1][1] - shownSeries[0][1]) / shownSeries[0][1]) * 100 : null;
  const chartChains = chainFilterOptions(chains, 8);

  /* ---------- Protocol table ---------- */
  const [pChain, setPChain] = useState('All');
  const [pCat, setPCat] = useState('All');
  const [pQuery, setPQuery] = useState('');
  const [pSort, setPSort] = useState<ProtocolSort>('tvl');
  const [pLimit, setPLimit] = useState(25);
  const filtered = useMemo(() => filterProtocols(protocols, { chain: pChain, category: pCat, query: pQuery }, pSort), [protocols, pChain, pCat, pQuery, pSort]);
  const movers = useMemo(() => protocolMovers(protocols), [protocols]);
  const chainShare = useMemo(() => withOthers(chains, (c) => c.tvl, total, 8), [chains, total]);
  const catTotal = (overview?.categories || []).reduce((s, c) => s + c.tvl, 0);

  /* ---------- DEX ---------- */
  const [dexRange, setDexRange] = useState<30 | 90 | 365>(90);
  const dexChart = useMemo(() => (activity?.dexs?.chart || []).slice(-dexRange), [activity, dexRange]);
  const dexAvg = useMemo(() => movingAverage(activity?.dexs?.chart || [], 7), [activity]);

  /* ---------- Stablecoins ---------- */
  const [stRange, setStRange] = useState<TvlRange>('1y');
  const stSeries = useMemo(() => sliceSeries(stable?.history || [], stRange), [stable, stRange]);
  const stTotal = stable?.total || 0;
  const mechShare = useMemo(() => withOthers(stable?.mechanisms || [], (m) => m.supply, stTotal, 4).map((r) => ({ ...r, name: r.name === 'others' ? r.name : mechanismLabel(r.name, lang) })), [stable, stTotal, lang]);
  const usdt = stable?.top.find((s) => s.symbol === 'USDT');

  /* ---------- Yields ---------- */
  const [principal, setPrincipal] = useState(100_000_000);
  const [months, setMonths] = useState(12);
  const defiApy = yields?.stableAvgApy ?? null;
  const bankEnd = yieldProjection(principal, bankRate12, months, false);
  const defiEnd = defiApy !== null ? yieldProjection(principal, defiApy, months, true) : null;

  /* ---------- Network ---------- */
  const eth = network?.eth || null;
  const btc = network?.btc || null;

  const nav: { id: string; label: string }[] = [
    { id: 'df-tvl', label: tx({ vi: 'Biểu đồ TVL', en: 'TVL chart', zh: 'TVL 走势' }) },
    { id: 'df-chains', label: tx({ vi: 'Blockchain', en: 'Chains', zh: '区块链' }) },
    { id: 'df-protocols', label: tx({ vi: 'Giao thức', en: 'Protocols', zh: '协议' }) },
    { id: 'df-dex', label: tx({ vi: 'DEX & phí', en: 'DEX & fees', zh: 'DEX 与费用' }) },
    { id: 'df-stable', label: 'Stablecoin' },
    { id: 'df-yields', label: tx({ vi: 'Lợi suất', en: 'Yields', zh: '收益率' }) },
    { id: 'df-network', label: tx({ vi: 'Phí mạng', en: 'Network fees', zh: '网络费用' }) },
    { id: 'df-faq', label: tx({ vi: 'Hỏi đáp', en: 'FAQ', zh: '问答' }) },
  ];

  return (
    <div className="space-y-6">
      {/* 1. Headline KPIs */}
      <section className={`${card} p-4 sm:p-5 space-y-3`} aria-labelledby="df-headline">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="df-headline" className="text-sm font-bold flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#0284C7]" />
            {tx({ vi: 'Toàn cảnh DeFi và on-chain hôm nay', en: 'DeFi and on-chain at a glance', zh: '今日 DeFi 与链上概览' })}
          </h2>
          <div className="flex items-center gap-2 text-[11px] text-ink-500">
            {overview && overview.live === false && (
              <span className="inline-flex items-center gap-1 text-amber-600">
                <AlertTriangle className="w-3.5 h-3.5" />
                {tx({ vi: 'Đang hiển thị bản lưu gần nhất', en: 'Showing the last saved data', zh: '显示最近保存的数据' })}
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
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-paper-300 dark:border-ink-700 hover:border-[#0284C7]"
              aria-label={tx({ vi: 'Tải lại dữ liệu', en: 'Refresh data', zh: '刷新数据' })}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5">
          <Kpi
            label={tx({ vi: 'Tổng TVL DeFi', en: 'Total DeFi TVL', zh: 'DeFi 总锁仓' })}
            value={total ? formatUsdCompact(total, lang) : '—'}
            sub={
              <>
                24h <Pct v={overview?.ch1d} lang={lang} /> · 30d <Pct v={overview?.ch30d} lang={lang} dec={1} />
              </>
            }
          />
          <Kpi
            label={tx({ vi: 'Cung stablecoin', en: 'Stablecoin supply', zh: '稳定币供应' })}
            value={stTotal ? formatUsdCompact(stTotal, lang) : '—'}
            sub={
              <>
                30d <Pct v={stable?.ch30d} lang={lang} dec={1} />
              </>
            }
          />
          <Kpi
            label={tx({ vi: 'Khối lượng DEX 24h', en: 'DEX volume 24h', zh: 'DEX 24小时成交' })}
            value={activity?.dexs ? formatUsdCompact(activity.dexs.totals.total24h, lang) : '—'}
            sub={
              <>
                7d <Pct v={activity?.dexs?.totals.ch7d} lang={lang} dec={1} />
              </>
            }
          />
          <Kpi
            label={tx({ vi: 'Phí người dùng trả 24h', en: 'Fees paid 24h', zh: '24小时用户费用' })}
            value={activity?.fees ? formatUsdCompact(activity.fees.totals.total24h, lang) : '—'}
            sub={
              <>
                30d {activity?.fees ? formatUsdCompact(activity.fees.totals.total30d, lang, 1) : '—'}
              </>
            }
          />
          <Kpi
            label={tx({ vi: 'Gas Ethereum', en: 'Ethereum gas', zh: '以太坊 Gas' })}
            value={eth ? `${formatNum(eth.standardGwei, lang, eth.standardGwei < 1 ? 3 : 1)} gwei` : '—'}
            sub={eth ? `${tx({ vi: 'Chuyển ETH', en: 'ETH transfer', zh: '转账 ETH' })} ${usdCost(ethCostUsd(eth.standardGwei, ethUsd, GAS_UNITS.transfer), lang)}` : undefined}
          />
          <Kpi
            label={tx({ vi: 'Phí Bitcoin', en: 'Bitcoin fee', zh: '比特币手续费' })}
            value={btc?.halfHour ? `${formatNum(btc.halfHour, lang, btc.halfHour < 10 ? 1 : 0)} sat/vB` : '—'}
            sub={btc?.halfHour ? `${tx({ vi: '1 giao dịch', en: 'One payment', zh: '一笔交易' })} ${usdCost(btcCostUsd(btc.halfHour, btcUsd), lang)}` : undefined}
          />
        </div>
        <nav aria-label={tx({ vi: 'Mục trên trang', en: 'On this page', zh: '本页目录' })} className="flex gap-1.5 overflow-x-auto no-scrollbar pt-1">
          {nav.map((n) => (
            <a key={n.id} href={`#${n.id}`} className={chip(false)}>
              {n.label}
            </a>
          ))}
        </nav>
      </section>

      {/* 2. TVL history */}
      <section className={`${card} p-4 sm:p-5 space-y-4`} aria-labelledby="df-tvl">
        <SectionTitle
          icon={LineChart}
          id="df-tvl"
          sub={tx({
            vi: 'Tổng giá trị tài sản đang khóa trong các hợp đồng DeFi, không tính dự trữ sàn tập trung. Chọn chuỗi để xem riêng.',
            en: 'Value of assets locked in DeFi contracts, excluding centralised-exchange reserves. Pick a chain to see it alone.',
            zh: '锁定在 DeFi 合约中的资产价值，不含中心化交易所储备。可选择单条链查看。',
          })}
        >
          {chartChain === 'All'
            ? tx({ vi: 'Lịch sử TVL DeFi toàn cầu', en: 'Global DeFi TVL history', zh: '全球 DeFi TVL 历史' })
            : `${tx({ vi: 'Lịch sử TVL', en: 'TVL history', zh: 'TVL 历史' })} · ${chartChain}`}
        </SectionTitle>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
            {chartChains.map((c) => (
              <button key={c} type="button" className={chip(chartChain === c)} onClick={() => setChartChain(c)}>
                {c === 'All' ? tx({ vi: 'Toàn thị trường', en: 'All chains', zh: '全部链' }) : c}
              </button>
            ))}
          </div>
          <div className="flex gap-1.5">
            {TVL_RANGES.map((r) => (
              <button key={r.id} type="button" className={chip(range === r.id)} onClick={() => setRange(r.id)}>
                {pick(r.label, lang)}
              </button>
            ))}
          </div>
        </div>
        <div className={chainLoading ? 'opacity-50 transition-opacity' : ''}>
          <UsdAreaChart points={shownSeries} lang={lang} color={ACCENT} label={tx({ vi: 'Biểu đồ TVL', en: 'TVL chart', zh: 'TVL 图表' })} />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
          <div className={`${inner} p-2.5`}>
            <div className="text-ink-500">{tx({ vi: 'Hiện tại', en: 'Now', zh: '当前' })}</div>
            <div className="font-bold tabular-nums">{fullSeries.length ? formatUsdCompact(fullSeries[fullSeries.length - 1][1], lang) : '—'}</div>
          </div>
          <div className={`${inner} p-2.5`}>
            <div className="text-ink-500">{tx({ vi: 'Thay đổi trong kỳ', en: 'Change in range', zh: '区间变化' })}</div>
            <Pct v={rangeChange} lang={lang} dec={1} />
          </div>
          <div className={`${inner} p-2.5`}>
            <div className="text-ink-500">{tx({ vi: 'Đỉnh lịch sử', en: 'All-time high', zh: '历史最高' })}</div>
            <div className="font-bold tabular-nums">{peak.peak ? formatUsdCompact(peak.peak, lang) : '—'}</div>
            <div className="text-[10px] text-ink-500">{peak.peakT ? formatDate(peak.peakT, lang) : ''}</div>
          </div>
          <div className={`${inner} p-2.5`}>
            <div className="text-ink-500">{tx({ vi: 'Cách đỉnh', en: 'From the peak', zh: '距峰值' })}</div>
            <Pct v={peak.drawdown} lang={lang} dec={1} />
          </div>
        </div>
        {total > 0 && usdVnd > 0 && chartChain === 'All' && (
          <p className="text-xs text-ink-600 dark:text-ink-300">
            {tx({ vi: 'Quy đổi', en: 'In dong', zh: '折合越南盾' })}: <strong>{formatVndCompact(total, usdVnd, lang)}</strong>{' '}
            {tx({ vi: `theo tỷ giá ${formatNum(usdVnd, lang, 0)} đ/USD.`, en: `at ${formatNum(usdVnd, lang, 0)} VND per USD.`, zh: `（汇率 ${formatNum(usdVnd, lang, 0)} 越南盾/美元）。` })}
          </p>
        )}
      </section>

      {/* 3. Chains */}
      <section className={`${card} p-4 sm:p-5 space-y-4`} aria-labelledby="df-chains">
        <SectionTitle
          icon={Network}
          id="df-chains"
          sub={tx({
            vi: `${formatNum(overview?.chainCount || chains.length, lang, 0)} blockchain có TVL trên 1 triệu USD. Bấm tên chuỗi để xem biểu đồ.`,
            en: `${formatNum(overview?.chainCount || chains.length, lang, 0)} blockchains with more than $1M locked. Click a chain to chart it.`,
            zh: `共 ${formatNum(overview?.chainCount || chains.length, lang, 0)} 条区块链锁仓超过 100 万美元。点击链名查看图表。`,
          })}
        >
          {tx({ vi: 'Xếp hạng blockchain theo TVL', en: 'Blockchains ranked by TVL', zh: '区块链 TVL 排名' })}
        </SectionTitle>
        {chainShare.length > 0 ? <ShareBar rows={chainShare} lang={lang} othersLabel={othersLabel} /> : <p className="text-xs text-ink-500">{loading}</p>}
        <div className="overflow-x-auto -mx-1">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-paper-200 dark:border-ink-800">
                <th className={th}>#</th>
                <th className={th}>{tx({ vi: 'Blockchain', en: 'Chain', zh: '区块链' })}</th>
                <th className={`${th} text-right`}>TVL</th>
                <th className={`${th} text-right`}>{tx({ vi: 'Thị phần', en: 'Share', zh: '份额' })}</th>
                <th className={`${th} text-right hidden sm:table-cell`}>{tx({ vi: 'Quy ra đồng', en: 'In VND', zh: '越南盾' })}</th>
                <th className={`${th} hidden md:table-cell`}>Token</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-paper-200 dark:divide-ink-800 tabular-nums">
              {chains.slice(0, 20).map((c, i) => (
                <tr key={c.name} className="hover:bg-paper-100 dark:hover:bg-ink-950">
                  <td className={`${td} text-ink-500`}>{i + 1}</td>
                  <td className={td}>
                    <button
                      type="button"
                      className="font-bold text-[#0284C7] hover:underline"
                      onClick={() => {
                        setChartChain(c.name);
                        document.getElementById('df-tvl')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }}
                    >
                      {c.name}
                    </button>
                  </td>
                  <td className={`${td} text-right font-semibold`}>{formatUsdCompact(c.tvl, lang)}</td>
                  <td className={`${td} text-right`}>
                    <span className="inline-flex items-center gap-1.5 justify-end">
                      <span className="hidden sm:inline-block h-1.5 rounded-full bg-[#0284C7]/70" style={{ width: `${Math.max(2, Math.min(60, c.share * 0.9))}px` }} />
                      {formatNum(c.share, lang, 2)}%
                    </span>
                  </td>
                  <td className={`${td} text-right hidden sm:table-cell text-ink-500`}>{formatVndCompact(c.tvl, usdVnd, lang)}</td>
                  <td className={`${td} hidden md:table-cell text-ink-500`}>{c.symbol || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 4. Protocols */}
      <section className={`${card} p-4 sm:p-5 space-y-4`} aria-labelledby="df-protocols">
        <SectionTitle
          icon={Layers}
          id="df-protocols"
          sub={tx({
            vi: `Top ${protocols.length} trong ${formatNum(overview?.protocolCount || 0, lang, 0)} giao thức có TVL, đã loại ví dự trữ của sàn tập trung (Binance, OKX…). Lọc theo chuỗi sẽ hiện TVL trên chuỗi đó.`,
            en: `Top ${protocols.length} of ${formatNum(overview?.protocolCount || 0, lang, 0)} protocols with TVL, centralised-exchange reserves (Binance, OKX…) excluded. Filtering by chain shows the TVL on that chain.`,
            zh: `在 ${formatNum(overview?.protocolCount || 0, lang, 0)} 个有锁仓的协议中取前 ${protocols.length} 名，已剔除中心化交易所 (Binance、OKX…) 储备。按链筛选时显示该链上的 TVL。`,
          })}
        >
          {tx({ vi: 'Xếp hạng giao thức DeFi', en: 'DeFi protocol ranking', zh: 'DeFi 协议排名' })}
        </SectionTitle>

        {(movers.up.length > 0 || movers.down.length > 0) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {[
              { rows: movers.up, icon: TrendingUp, title: tx({ vi: 'Tăng mạnh 24h (TVL ≥ 100 triệu USD)', en: 'Top 24h gainers (TVL ≥ $100M)', zh: '24小时涨幅榜（TVL ≥ 1亿美元）' }), cls: 'text-emerald-600' },
              { rows: movers.down, icon: TrendingDown, title: tx({ vi: 'Giảm mạnh 24h (TVL ≥ 100 triệu USD)', en: 'Top 24h losers (TVL ≥ $100M)', zh: '24小时跌幅榜（TVL ≥ 1亿美元）' }), cls: 'text-rose-600' },
            ].map((b) => (
              <div key={b.title} className={`${inner} p-3 space-y-1.5`}>
                <div className={`text-[11px] font-bold flex items-center gap-1.5 ${b.cls}`}>
                  <b.icon className="w-3.5 h-3.5" />
                  {b.title}
                </div>
                {b.rows.map((p) => (
                  <div key={p.slug || p.name} className="flex items-center justify-between gap-2 text-xs">
                    <span className="flex items-center gap-1.5 min-w-0">
                      <Logo src={p.logo} name={p.name} />
                      <span className="truncate font-semibold">{p.name}</span>
                    </span>
                    <span className="tabular-nums shrink-0">
                      <span className="text-ink-500 mr-2">{formatUsdCompact(p.tvl, lang, 1)}</span>
                      <Pct v={p.ch1d} lang={lang} dec={1} />
                    </span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}

        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <label className="relative flex-1 min-w-[180px]">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-400" />
              <input
                type="search"
                value={pQuery}
                onChange={(e) => {
                  setPQuery(e.target.value);
                  setPLimit(25);
                }}
                placeholder={tx({ vi: 'Tìm giao thức, token…', en: 'Search protocol, token…', zh: '搜索协议、代币…' })}
                className="w-full pl-8 pr-3 py-1.5 rounded-lg text-xs border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950"
              />
            </label>
            <select
              value={pCat}
              onChange={(e) => {
                setPCat(e.target.value);
                setPLimit(25);
              }}
              className="px-2 py-1.5 rounded-lg text-xs border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950"
              aria-label={tx({ vi: 'Nhóm', en: 'Category', zh: '类别' })}
            >
              {categoryFilterOptions(overview?.categories || [], 14).map((c) => (
                <option key={c} value={c}>
                  {c === 'All' ? tx({ vi: 'Mọi nhóm', en: 'All categories', zh: '全部类别' }) : categoryLabel(c, lang)}
                </option>
              ))}
            </select>
            <select
              value={pSort}
              onChange={(e) => setPSort(e.target.value as ProtocolSort)}
              className="px-2 py-1.5 rounded-lg text-xs border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950"
              aria-label={tx({ vi: 'Sắp xếp', en: 'Sort', zh: '排序' })}
            >
              <option value="tvl">{tx({ vi: 'Theo TVL', en: 'By TVL', zh: '按 TVL' })}</option>
              <option value="ch1d">{tx({ vi: 'Tăng 24h', en: '24h change', zh: '24小时涨幅' })}</option>
              <option value="ch7d">{tx({ vi: 'Tăng 7 ngày', en: '7-day change', zh: '7天涨幅' })}</option>
              <option value="mcapTvl">{tx({ vi: 'Vốn hóa/TVL thấp', en: 'Lowest mcap/TVL', zh: '市值/TVL 最低' })}</option>
            </select>
          </div>
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
            {chainFilterOptions(chains, 10).map((c) => (
              <button
                key={c}
                type="button"
                className={chip(pChain === c)}
                onClick={() => {
                  setPChain(c);
                  setPLimit(25);
                }}
              >
                {c === 'All' ? tx({ vi: 'Tất cả chuỗi', en: 'All chains', zh: '全部链' }) : c}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto -mx-1">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-paper-200 dark:border-ink-800">
                <th className={th}>#</th>
                <th className={th}>{tx({ vi: 'Giao thức', en: 'Protocol', zh: '协议' })}</th>
                <th className={`${th} hidden sm:table-cell`}>{tx({ vi: 'Nhóm', en: 'Category', zh: '类别' })}</th>
                <th className={`${th} hidden md:table-cell`}>{tx({ vi: 'Chuỗi', en: 'Chains', zh: '链' })}</th>
                <th className={`${th} text-right`}>{pChain === 'All' ? 'TVL' : `TVL ${pChain}`}</th>
                <th className={`${th} text-right`}>24h</th>
                <th className={`${th} text-right hidden sm:table-cell`}>7d</th>
                <th className={`${th} text-right hidden lg:table-cell`} title={tx({ vi: 'Vốn hóa token chia TVL', en: 'Token market cap divided by TVL', zh: '代币市值除以 TVL' })}>
                  Mcap/TVL
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-paper-200 dark:divide-ink-800 tabular-nums">
              {filtered.slice(0, pLimit).map((p, i) => {
                const ratio = mcapToTvl(p);
                return (
                  <tr key={p.slug || p.name} className="hover:bg-paper-100 dark:hover:bg-ink-950">
                    <td className={`${td} text-ink-500`}>{i + 1}</td>
                    <td className={td}>
                      <a href={defillamaProtocolUrl(p.slug)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 group">
                        <Logo src={p.logo} name={p.name} />
                        <span className="min-w-0">
                          <span className="font-bold group-hover:text-[#0284C7] block truncate max-w-[150px] sm:max-w-[220px]">{p.name}</span>
                          <span className="text-[10px] text-ink-500 sm:hidden">{categoryLabel(p.category, lang)}</span>
                        </span>
                      </a>
                    </td>
                    <td className={`${td} hidden sm:table-cell text-ink-600 dark:text-ink-300`}>{categoryLabel(p.category, lang)}</td>
                    <td className={`${td} hidden md:table-cell text-ink-500`}>
                      {p.chainCount > 1 ? `${p.chains.slice(0, 2).join(', ')}${p.chainCount > 2 ? ` +${p.chainCount - 2}` : ''}` : p.chain}
                    </td>
                    <td className={`${td} text-right font-semibold`}>{formatUsdCompact(p.shownTvl, lang)}</td>
                    <td className={`${td} text-right`}>
                      <Pct v={p.ch1d} lang={lang} />
                    </td>
                    <td className={`${td} text-right hidden sm:table-cell`}>
                      <Pct v={p.ch7d} lang={lang} />
                    </td>
                    <td className={`${td} text-right hidden lg:table-cell text-ink-600 dark:text-ink-300`}>{ratio === null ? '—' : ratio < 0.01 ? (lang === 'vi' ? '< 0,01' : '< 0.01') : formatNum(ratio, lang, 2)}</td>
                  </tr>
                );
              })}
              {!filtered.length && (
                <tr>
                  <td colSpan={8} className="py-6 text-center text-ink-500">
                    {protocols.length ? tx({ vi: 'Không có giao thức phù hợp bộ lọc.', en: 'No protocol matches the filters.', zh: '没有符合筛选条件的协议。' }) : loading}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {filtered.length > pLimit && (
          <button type="button" onClick={() => setPLimit((n) => n + 25)} className="w-full py-2 rounded-xl text-xs font-bold border border-paper-300 dark:border-ink-700 hover:border-[#0284C7]">
            {tx({ vi: `Xem thêm (${filtered.length - pLimit} giao thức)`, en: `Show more (${filtered.length - pLimit} protocols)`, zh: `显示更多（${filtered.length - pLimit} 个协议）` })}
          </button>
        )}
      </section>

      {/* 5. Categories */}
      {(overview?.categories?.length || 0) > 0 && (
        <section className={`${card} p-4 sm:p-5 space-y-3`} aria-labelledby="df-categories">
          <SectionTitle
            icon={PieChart}
            id="df-categories"
            sub={tx({ vi: 'Bấm một nhóm để lọc bảng giao thức.', en: 'Click a category to filter the protocol table.', zh: '点击类别可筛选协议表。' })}
          >
            {tx({ vi: 'Tiền DeFi đang nằm ở đâu: TVL theo nhóm', en: 'Where DeFi money sits: TVL by category', zh: 'DeFi 资金分布：按类别 TVL' })}
          </SectionTitle>
          <div className="space-y-1.5">
            {(overview?.categories || []).slice(0, 12).map((c) => {
              const share = catTotal > 0 ? (c.tvl / catTotal) * 100 : 0;
              return (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => {
                    setPCat(c.name);
                    setPLimit(25);
                    document.getElementById('df-protocols')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                  className="w-full grid grid-cols-[minmax(0,9rem)_1fr_auto] sm:grid-cols-[13rem_1fr_9rem] items-center gap-2 text-xs text-left hover:opacity-80"
                >
                  <span className="font-semibold truncate">{categoryLabel(c.name, lang)}</span>
                  <span className="h-3 rounded-full bg-paper-200 dark:bg-ink-800 overflow-hidden">
                    <span className="block h-full rounded-full bg-[#0284C7]" style={{ width: `${Math.max(1, share)}%` }} />
                  </span>
                  <span className="tabular-nums text-right">
                    <strong>{formatUsdCompact(c.tvl, lang, 1)}</strong> <span className="text-ink-500">· {formatNum(share, lang, 1)}%</span>
                  </span>
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-ink-500">
            {tx({
              vi: 'Tổng theo nhóm có thể lớn hơn tổng TVL vì DefiLlama tính cả tiền gửi qua nhiều lớp (ví dụ staking rồi gửi tiếp vào cho vay).',
              en: 'Category totals can exceed total TVL because DefiLlama counts deposits that pass through several layers (e.g. staked, then lent).',
              zh: '类别合计可能高于总 TVL，因为 DefiLlama 会计入经过多层的存款（例如先质押再借出）。',
            })}
          </p>
        </section>
      )}

      {/* 6. DEX volume + fees */}
      <section className={`${card} p-4 sm:p-5 space-y-4`} aria-labelledby="df-dex">
        <SectionTitle
          icon={Repeat}
          id="df-dex"
          sub={tx({
            vi: 'Khối lượng hoán đổi giao ngay trên các sàn phi tập trung (không tính phái sinh), cột là từng ngày, đường là bình quân 7 ngày.',
            en: 'Spot swap volume on decentralised exchanges (derivatives excluded); bars are daily, the line is the 7-day average.',
            zh: '去中心化交易所现货兑换量（不含衍生品）；柱为每日数据，线为 7 日均值。',
          })}
        >
          {tx({ vi: 'Khối lượng giao dịch DEX', en: 'DEX trading volume', zh: 'DEX 交易量' })}
        </SectionTitle>
        {activity?.dexs ? (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <Kpi label="24h" value={formatUsdCompact(activity.dexs.totals.total24h, lang)} sub={<Pct v={activity.dexs.totals.ch1d} lang={lang} dec={1} />} />
              <Kpi label={tx({ vi: '7 ngày', en: '7 days', zh: '7天' })} value={formatUsdCompact(activity.dexs.totals.total7d, lang)} sub={<Pct v={activity.dexs.totals.ch7d} lang={lang} dec={1} />} />
              <Kpi label={tx({ vi: '30 ngày', en: '30 days', zh: '30天' })} value={formatUsdCompact(activity.dexs.totals.total30d, lang)} sub={<Pct v={activity.dexs.totals.ch1m} lang={lang} dec={1} />} />
              <Kpi label={tx({ vi: '12 tháng', en: '12 months', zh: '12个月' })} value={formatUsdCompact(activity.dexs.totals.total1y, lang)} sub={`${formatNum(activity.dexs.count, lang, 0)} DEX`} />
            </div>
            <div className="flex justify-end gap-1.5">
              {([30, 90, 365] as const).map((d) => (
                <button key={d} type="button" className={chip(dexRange === d)} onClick={() => setDexRange(d)}>
                  {d === 365 ? tx({ vi: '1 năm', en: '1Y', zh: '1年' }) : tx({ vi: `${d} ngày`, en: `${d}D`, zh: `${d}天` })}
                </button>
              ))}
            </div>
            <UsdBarChart points={dexChart} average={dexAvg} lang={lang} color={ACCENT} label={tx({ vi: 'Khối lượng DEX theo ngày', en: 'Daily DEX volume', zh: '每日 DEX 成交量' })} averageLabel={tx({ vi: 'TB 7 ngày', en: '7-day avg', zh: '7日均值' })} />
            <div className="overflow-x-auto -mx-1">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-paper-200 dark:border-ink-800">
                    <th className={th}>#</th>
                    <th className={th}>DEX</th>
                    <th className={`${th} text-right`}>24h</th>
                    <th className={`${th} text-right`}>{tx({ vi: 'Thị phần', en: 'Share', zh: '份额' })}</th>
                    <th className={`${th} text-right hidden sm:table-cell`}>{tx({ vi: '7 ngày', en: '7 days', zh: '7天' })}</th>
                    <th className={`${th} text-right hidden sm:table-cell`}>{tx({ vi: 'So 7 ngày trước', en: 'vs 7 days ago', zh: '较7天前' })}</th>
                    <th className={`${th} hidden md:table-cell`}>{tx({ vi: 'Chuỗi', en: 'Chains', zh: '链' })}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-paper-200 dark:divide-ink-800 tabular-nums">
                  {activity.dexs.top.slice(0, 15).map((d, i) => (
                    <tr key={d.slug || d.name}>
                      <td className={`${td} text-ink-500`}>{i + 1}</td>
                      <td className={td}>
                        <span className="flex items-center gap-2">
                          <Logo src={d.logo} name={d.name} />
                          <span className="font-bold truncate max-w-[160px]">{d.name}</span>
                        </span>
                      </td>
                      <td className={`${td} text-right font-semibold`}>{formatUsdCompact(d.total24h, lang)}</td>
                      <td className={`${td} text-right`}>{activity.dexs!.totals.total24h > 0 ? `${formatNum((d.total24h / activity.dexs!.totals.total24h) * 100, lang, 1)}%` : '—'}</td>
                      <td className={`${td} text-right hidden sm:table-cell`}>{formatUsdCompact(d.total7d, lang)}</td>
                      <td className={`${td} text-right hidden sm:table-cell`}>
                        <Pct v={d.ch7d} lang={lang} dec={1} />
                      </td>
                      <td className={`${td} hidden md:table-cell text-ink-500`}>
                        {d.chains.slice(0, 2).join(', ')}
                        {d.chainCount > 2 ? ` +${d.chainCount - 2}` : ''}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <p className="text-xs text-ink-500">{loading}</p>
        )}

        {activity?.fees && (
          <div className="space-y-2 pt-2 border-t border-paper-200 dark:border-ink-800">
            <h3 className="text-sm font-bold flex items-center gap-2 pt-2">
              <Coins className="w-4 h-4 text-[#0284C7]" />
              {tx({ vi: 'Ai thu phí nhiều nhất? Top phí người dùng trả 24 giờ', en: 'Who earns the most? Top fees paid in 24 hours', zh: '谁赚得最多？24 小时用户费用排行' })}
            </h3>
            <p className="text-[11px] text-ink-500">
              {tx({
                vi: 'Phí là tiền người dùng trả khi dùng giao thức (phí giao dịch, lãi vay, lợi tức trái phiếu của bên phát hành stablecoin…). Đây là thước đo nhu cầu thật, khó bị thổi phồng hơn TVL.',
                en: 'Fees are what users pay to use a protocol (trading fees, borrow interest, Treasury yield kept by stablecoin issuers…). They measure real demand and are harder to inflate than TVL.',
                zh: '费用是用户使用协议时支付的金额（交易费、借款利息、稳定币发行方保留的国债收益等），比 TVL 更能反映真实需求。',
              })}
            </p>
            <div className="overflow-x-auto -mx-1">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-paper-200 dark:border-ink-800">
                    <th className={th}>#</th>
                    <th className={th}>{tx({ vi: 'Giao thức', en: 'Protocol', zh: '协议' })}</th>
                    <th className={`${th} hidden sm:table-cell`}>{tx({ vi: 'Nhóm', en: 'Category', zh: '类别' })}</th>
                    <th className={`${th} text-right`}>24h</th>
                    <th className={`${th} text-right`}>{tx({ vi: '30 ngày', en: '30 days', zh: '30天' })}</th>
                    <th className={`${th} text-right hidden md:table-cell`}>{tx({ vi: 'Quy ra đồng/ngày', en: 'VND per day', zh: '每日越南盾' })}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-paper-200 dark:divide-ink-800 tabular-nums">
                  {activity.fees.top.slice(0, 15).map((f, i) => (
                    <tr key={f.slug || f.name}>
                      <td className={`${td} text-ink-500`}>{i + 1}</td>
                      <td className={td}>
                        <span className="flex items-center gap-2">
                          <Logo src={f.logo} name={f.name} />
                          <span className="font-bold truncate max-w-[160px]">{f.name}</span>
                        </span>
                      </td>
                      <td className={`${td} hidden sm:table-cell text-ink-600 dark:text-ink-300`}>{categoryLabel(f.category, lang)}</td>
                      <td className={`${td} text-right font-semibold`}>{formatUsdCompact(f.total24h, lang, 1)}</td>
                      <td className={`${td} text-right`}>{formatUsdCompact(f.total30d, lang, 1)}</td>
                      <td className={`${td} text-right hidden md:table-cell text-ink-500`}>{formatVndCompact(f.total24h, usdVnd, lang)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      {/* 7. Stablecoins */}
      <section className={`${card} p-4 sm:p-5 space-y-4`} aria-labelledby="df-stable">
        <SectionTitle
          icon={Wallet}
          id="df-stable"
          sub={tx({
            vi: 'Đồng tiền mã hóa neo 1 USD: thước đo "tiền mặt" sẵn sàng trong thị trường crypto. Giá lệch xa 1 USD là dấu hiệu mất neo.',
            en: 'Tokens pegged to $1: the "cash" ready to deploy in crypto. A price far from $1 signals a de-peg.',
            zh: '锚定 1 美元的代币：加密市场中随时可用的"现金"。价格明显偏离 1 美元即为脱锚信号。',
          })}
        >
          {tx({ vi: 'Stablecoin: tổng cung và mức neo giá', en: 'Stablecoins: supply and peg health', zh: '稳定币：供应量与锚定状态' })}
        </SectionTitle>
        {stable && stTotal > 0 ? (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <Kpi label={tx({ vi: 'Tổng cung (USD)', en: 'Total supply (USD)', zh: '总供应（美元）' })} value={formatUsdCompact(stTotal, lang)} sub={formatVndCompact(stTotal, usdVnd, lang)} />
              <Kpi label={tx({ vi: '7 ngày', en: '7 days', zh: '7天' })} value={formatPct(stable.ch7d ?? null, lang, 2)} sub={tx({ vi: 'thay đổi nguồn cung', en: 'supply change', zh: '供应变化' })} />
              <Kpi label={tx({ vi: '30 ngày', en: '30 days', zh: '30天' })} value={formatPct(stable.ch30d ?? null, lang, 2)} sub={tx({ vi: 'thay đổi nguồn cung', en: 'supply change', zh: '供应变化' })} />
              <Kpi label={tx({ vi: 'Thị phần USDT', en: 'USDT share', zh: 'USDT 份额' })} value={usdt ? `${formatNum(usdt.share, lang, 1)}%` : '—'} sub={usdt ? formatUsdCompact(usdt.supply, lang) : undefined} />
            </div>
            <div className="flex justify-end gap-1.5">
              {TVL_RANGES.map((r) => (
                <button key={r.id} type="button" className={chip(stRange === r.id)} onClick={() => setStRange(r.id)}>
                  {pick(r.label, lang)}
                </button>
              ))}
            </div>
            <UsdAreaChart points={stSeries} lang={lang} color="#059669" label={tx({ vi: 'Tổng cung stablecoin', en: 'Stablecoin supply', zh: '稳定币供应' })} />
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold text-ink-500">{tx({ vi: 'Theo cơ chế bảo chứng', en: 'By backing mechanism', zh: '按支撑机制' })}</div>
              <ShareBar rows={mechShare} lang={lang} othersLabel={othersLabel} />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="lg:col-span-2 overflow-x-auto -mx-1">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-paper-200 dark:border-ink-800">
                      <th className={th}>Stablecoin</th>
                      <th className={`${th} text-right`}>{tx({ vi: 'Lưu hành', en: 'Supply', zh: '流通量' })}</th>
                      <th className={`${th} text-right`}>{tx({ vi: 'Thị phần', en: 'Share', zh: '份额' })}</th>
                      <th className={`${th} text-right hidden sm:table-cell`}>30d</th>
                      <th className={`${th} text-right`}>{tx({ vi: 'Giá', en: 'Price', zh: '价格' })}</th>
                      <th className={`${th} hidden md:table-cell`}>{tx({ vi: 'Bảo chứng', en: 'Backing', zh: '支撑' })}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-paper-200 dark:divide-ink-800 tabular-nums">
                    {stable.top.slice(0, 15).map((s) => {
                      const st = pegStatus(s.price);
                      return (
                        <tr key={s.symbol + s.name}>
                          <td className={td}>
                            <span className="font-bold">{s.symbol}</span> <span className="text-ink-500 hidden sm:inline">{s.name}</span>
                          </td>
                          <td className={`${td} text-right font-semibold`}>{formatUsdCompact(s.supply, lang)}</td>
                          <td className={`${td} text-right`}>{formatNum(s.share, lang, 2)}%</td>
                          <td className={`${td} text-right hidden sm:table-cell`}>
                            <Pct v={s.ch30d} lang={lang} dec={1} />
                          </td>
                          <td className={`${td} text-right`}>
                            <span
                              className={`inline-block px-1.5 py-0.5 rounded-md font-semibold ${
                                st === 'ok'
                                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                                  : st === 'watch'
                                    ? 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                                    : st === 'depeg'
                                      ? 'bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                                      : 'text-ink-500'
                              }`}
                              title={
                                st === 'depeg'
                                  ? tx({ vi: 'Lệch neo hơn 2%', en: 'More than 2% off the peg', zh: '偏离锚定超过 2%' })
                                  : st === 'watch'
                                    ? tx({ vi: 'Lệch neo 0,5–2%', en: '0.5–2% off the peg', zh: '偏离锚定 0.5–2%' })
                                    : undefined
                              }
                            >
                              {s.price !== null ? `$${formatNum(s.price, lang, 4)}` : '—'}
                            </span>
                          </td>
                          <td className={`${td} hidden md:table-cell text-ink-500`}>{mechanismLabel(s.mechanism, lang)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="space-y-1.5">
                <div className="text-[11px] font-bold text-ink-500">{tx({ vi: 'Stablecoin theo blockchain', en: 'Stablecoins by chain', zh: '各链稳定币' })}</div>
                {stable.byChain.slice(0, 10).map((c) => {
                  const share = stTotal > 0 ? (c.supply / stTotal) * 100 : 0;
                  return (
                    <div key={c.name} className="text-xs space-y-0.5">
                      <div className="flex justify-between gap-2">
                        <span className="font-semibold">{c.name}</span>
                        <span className="tabular-nums text-ink-500">
                          {formatUsdCompact(c.supply, lang, 1)} · {formatNum(share, lang, 1)}%
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-paper-200 dark:bg-ink-800 overflow-hidden">
                        <div className="h-full bg-emerald-600" style={{ width: `${Math.max(1, share)}%` }} />
                      </div>
                    </div>
                  );
                })}
                <p className="text-[11px] text-ink-500 pt-1">
                  {tx({
                    vi: 'Người dùng Việt Nam chuyển USDT chủ yếu qua Tron (TRC20) và BNB Chain (BEP20) vì phí thấp.',
                    en: 'Vietnamese users mostly move USDT over Tron (TRC20) and BNB Chain (BEP20) because fees are low.',
                    zh: '越南用户主要通过 Tron (TRC20) 和 BNB Chain (BEP20) 转账 USDT，因为费用低。',
                  })}
                </p>
              </div>
            </div>
          </>
        ) : (
          <p className="text-xs text-ink-500">{loading}</p>
        )}
      </section>

      {/* 8. Yields vs bank deposits */}
      <section className={`${card} p-4 sm:p-5 space-y-4`} aria-labelledby="df-yields">
        <SectionTitle
          icon={Percent}
          id="df-yields"
          sub={tx({
            vi: 'Lợi suất thực tế của các bể stablecoin trên 5 triệu USD, đặt cạnh lãi tiết kiệm 12 tháng bình quân của ngân hàng Việt Nam.',
            en: 'Live yields of stablecoin pools above $5M, next to the average 12-month deposit rate at Vietnamese banks.',
            zh: '锁仓超过 500 万美元的稳定币池实际收益，并与越南银行 12 个月平均存款利率对比。',
          })}
        >
          {tx({ vi: 'Lợi suất DeFi so với gửi tiết kiệm', en: 'DeFi yields vs bank deposits', zh: 'DeFi 收益与银行存款对比' })}
        </SectionTitle>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className={`${inner} p-4 space-y-3`}>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="text-[11px] font-semibold text-ink-500">{tx({ vi: 'Stablecoin DeFi (bình quân theo TVL)', en: 'DeFi stablecoins (TVL-weighted)', zh: 'DeFi 稳定币（TVL 加权）' })}</div>
                <div className="text-2xl font-bold tabular-nums text-[#0284C7]">{defiApy !== null ? `${formatNum(defiApy, lang, 2)}%` : '—'}</div>
                <div className="text-[10px] text-ink-500">
                  {tx({ vi: 'Trung vị', en: 'Median', zh: '中位数' })} {yields?.stableMedianApy != null ? `${formatNum(yields.stableMedianApy, lang, 2)}%` : '—'} · USD
                </div>
              </div>
              <div>
                <div className="text-[11px] font-semibold text-ink-500">{tx({ vi: 'Tiết kiệm 12 tháng (bình quân)', en: '12-month deposit (average)', zh: '12个月存款（平均）' })}</div>
                <div className="text-2xl font-bold tabular-nums">{bankRate12 > 0 ? `${formatNum(bankRate12, lang, 2)}%` : '—'}</div>
                <div className="text-[10px] text-ink-500">
                  VND ·{' '}
                  <a href="/lai-suat-ngan-hang/" className="underline hover:text-[#0284C7]">
                    {tx({ vi: 'xem bảng lãi suất', en: 'see bank rates', zh: '查看利率表' })}
                  </a>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <label className="space-y-1">
                <span className="text-ink-500">{tx({ vi: 'Số tiền (đồng)', en: 'Amount (VND)', zh: '金额（越南盾）' })}</span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={formatNum(principal, lang, 0)}
                  onChange={(e) => setPrincipal(Math.min(1e13, Number(e.target.value.replace(/\D/g, '')) || 0))}
                  className="w-full px-2 py-1.5 rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 tabular-nums"
                />
              </label>
              <label className="space-y-1">
                <span className="text-ink-500">{tx({ vi: 'Kỳ hạn (tháng)', en: 'Term (months)', zh: '期限（月）' })}</span>
                <select value={months} onChange={(e) => setMonths(Number(e.target.value))} className="w-full px-2 py-1.5 rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950">
                  {[3, 6, 12, 24, 36].map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs tabular-nums">
              <div>
                <div className="text-ink-500">{tx({ vi: 'Nếu theo lãi DeFi', en: 'At the DeFi rate', zh: '按 DeFi 收益' })}</div>
                <div className="font-bold text-[#0284C7]">{defiEnd !== null ? `${formatNum(defiEnd, lang, 0)} đ` : '—'}</div>
                <div className="text-ink-500">+{defiEnd !== null ? formatNum(defiEnd - principal, lang, 0) : '—'}</div>
              </div>
              <div>
                <div className="text-ink-500">{tx({ vi: 'Gửi ngân hàng', en: 'Bank deposit', zh: '银行存款' })}</div>
                <div className="font-bold">{formatNum(bankEnd, lang, 0)} đ</div>
                <div className="text-ink-500">+{formatNum(bankEnd - principal, lang, 0)}</div>
              </div>
            </div>
            <p className="text-[11px] text-amber-700 dark:text-amber-400 flex gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              {tx({
                vi: 'Phép tính DeFi giả định tỷ giá USD/VND và lợi suất không đổi, chưa trừ phí gas, chênh lệch mua bán USDT và thuế. Tiền gửi ngân hàng được bảo hiểm; tiền trong DeFi thì không.',
                en: 'The DeFi figure assumes a fixed USD/VND rate and yield, before gas, USDT spreads and tax. Bank deposits are insured; DeFi deposits are not.',
                zh: 'DeFi 计算假设汇率与收益率不变，未扣除 gas、USDT 买卖价差与税费。银行存款受保险保护，DeFi 存款则没有。',
              })}
            </p>
          </div>
          <div className="space-y-2 text-xs">
            <div className="font-bold">{tx({ vi: 'Vì sao DeFi trả lãi?', en: 'Where does DeFi yield come from?', zh: 'DeFi 收益从何而来？' })}</div>
            <ul className="space-y-1.5 text-ink-600 dark:text-ink-300 list-disc pl-4">
              <li>{tx({ vi: 'Người vay trả lãi khi thế chấp crypto để vay stablecoin (Aave, Morpho, Spark).', en: 'Borrowers pay interest to borrow stablecoins against crypto collateral (Aave, Morpho, Spark).', zh: '借款人以加密资产抵押借入稳定币并支付利息（Aave、Morpho、Spark）。' })}</li>
              <li>{tx({ vi: 'Lãi trái phiếu chính phủ Mỹ được chia lại qua các token như sUSDS, USDY.', en: 'US Treasury interest passed through tokens such as sUSDS and USDY.', zh: '通过 sUSDS、USDY 等代币转付的美国国债利息。' })}</li>
              <li>{tx({ vi: 'Phí giao dịch trả cho người cung cấp thanh khoản trên DEX.', en: 'Trading fees paid to liquidity providers on DEXs.', zh: 'DEX 上支付给流动性提供者的交易费。' })}</li>
              <li>{tx({ vi: 'Chênh lệch phí funding phái sinh (sUSDe): lãi cao nhưng biến động theo thị trường.', en: 'Derivatives funding spreads (sUSDe): higher but swings with the market.', zh: '衍生品资金费率价差（sUSDe）：收益较高但随市场波动。' })}</li>
              <li>{tx({ vi: 'Thưởng token (reward): thường giảm nhanh, nên nhìn cột lợi suất gốc (base).', en: 'Token rewards: usually fade fast, so look at the base yield column.', zh: '代币奖励：通常迅速下降，应关注基础收益列。' })}</li>
            </ul>
          </div>
        </div>

        {yields && yields.stable.length > 0 ? (
          <div className="overflow-x-auto -mx-1">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-paper-200 dark:border-ink-800">
                  <th className={th}>{tx({ vi: 'Bể', en: 'Pool', zh: '池' })}</th>
                  <th className={`${th} hidden sm:table-cell`}>{tx({ vi: 'Chuỗi', en: 'Chain', zh: '链' })}</th>
                  <th className={`${th} text-right`}>TVL</th>
                  <th className={`${th} text-right`}>APY</th>
                  <th className={`${th} text-right hidden sm:table-cell`}>{tx({ vi: 'Gốc', en: 'Base', zh: '基础' })}</th>
                  <th className={`${th} text-right hidden sm:table-cell`}>{tx({ vi: 'Thưởng', en: 'Reward', zh: '奖励' })}</th>
                  <th className={`${th} text-right hidden md:table-cell`}>{tx({ vi: 'TB 30 ngày', en: '30d mean', zh: '30日均值' })}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-paper-200 dark:divide-ink-800 tabular-nums">
                {yields.stable.slice(0, 20).map((p) => (
                  <tr key={p.pool || `${p.project}-${p.symbol}-${p.chain}`}>
                    <td className={td}>
                      <a href={defillamaPoolUrl(p.pool)} target="_blank" rel="noopener noreferrer" className="hover:text-[#0284C7]">
                        <span className="font-bold">{p.symbol}</span> <span className="text-ink-500">· {p.project}</span>
                        {p.meta ? <span className="text-ink-400"> ({p.meta})</span> : null}
                      </a>
                      <div className="text-[10px] text-ink-500 sm:hidden">{p.chain}</div>
                    </td>
                    <td className={`${td} hidden sm:table-cell text-ink-500`}>{p.chain}</td>
                    <td className={`${td} text-right`}>{formatUsdCompact(p.tvl, lang, 1)}</td>
                    <td className={`${td} text-right font-bold text-[#0284C7]`}>{p.apy !== null ? `${formatNum(p.apy, lang, 2)}%` : '—'}</td>
                    <td className={`${td} text-right hidden sm:table-cell`}>{p.apyBase !== null ? `${formatNum(p.apyBase, lang, 2)}%` : '—'}</td>
                    <td className={`${td} text-right hidden sm:table-cell text-ink-500`}>{p.apyReward ? `${formatNum(p.apyReward, lang, 2)}%` : '—'}</td>
                    <td className={`${td} text-right hidden md:table-cell`}>{p.apyMean30d !== null ? `${formatNum(p.apyMean30d, lang, 2)}%` : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-xs text-ink-500">{loading}</p>
        )}

        {yields && yields.single.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-sm font-bold">{tx({ vi: 'Staking và cho vay một tài sản (ETH, BTC, SOL…)', en: 'Single-asset staking and lending (ETH, BTC, SOL…)', zh: '单一资产质押与借贷（ETH、BTC、SOL…）' })}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {yields.single.slice(0, 10).map((p) => (
                <a
                  key={p.pool || `${p.project}-${p.symbol}`}
                  href={defillamaPoolUrl(p.pool)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${inner} px-3 py-2 flex items-center justify-between gap-2 text-xs hover:border-[#0284C7]`}
                >
                  <span className="min-w-0">
                    <span className="font-bold">{p.symbol}</span> <span className="text-ink-500 truncate">· {p.project} · {p.chain}</span>
                  </span>
                  <span className="tabular-nums shrink-0">
                    <span className="text-ink-500 mr-2">{formatUsdCompact(p.tvl, lang, 1)}</span>
                    <strong className="text-[#0284C7]">{p.apy !== null ? `${formatNum(p.apy, lang, 2)}%` : '—'}</strong>
                  </span>
                </a>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 9. Network fees */}
      <section className={`${card} p-4 sm:p-5 space-y-4`} aria-labelledby="df-network">
        <SectionTitle
          icon={Fuel}
          id="df-network"
          sub={tx({
            vi: 'Phí trả cho mạng để giao dịch được xác nhận, cập nhật khoảng mỗi 90 giây. Chi phí quy theo giá ETH, BTC trực tiếp trên trang.',
            en: 'What the network charges to confirm a transaction, refreshed about every 90 seconds and priced with live ETH and BTC.',
            zh: '网络确认交易所收取的费用，约每 90 秒更新，并按实时 ETH、BTC 价格换算。',
          })}
        >
          {tx({ vi: 'Phí mạng Ethereum và Bitcoin', en: 'Ethereum and Bitcoin network fees', zh: '以太坊与比特币网络费用' })}
        </SectionTitle>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className={`${inner} p-4 space-y-3`}>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold">Ethereum</h3>
              <span className="text-[11px] text-ink-500">{eth?.block ? `${tx({ vi: 'Khối', en: 'Block', zh: '区块' })} #${formatNum(eth.block, lang, 0)}` : ''}</span>
            </div>
            {eth ? (
              <>
                <div className="grid grid-cols-3 gap-2 text-center">
                  {[
                    { k: tx({ vi: 'Chậm', en: 'Slow', zh: '慢' }), v: eth.slowGwei },
                    { k: tx({ vi: 'Thường', en: 'Standard', zh: '标准' }), v: eth.standardGwei },
                    { k: tx({ vi: 'Nhanh', en: 'Fast', zh: '快' }), v: eth.fastGwei },
                  ].map((g) => (
                    <div key={g.k} className="rounded-lg bg-white dark:bg-ink-900 border border-paper-200 dark:border-ink-800 p-2">
                      <div className="text-[10px] text-ink-500">{g.k}</div>
                      <div className="font-bold tabular-nums">{formatNum(g.v, lang, g.v < 1 ? 3 : 1)}</div>
                      <div className="text-[10px] text-ink-500">gwei</div>
                    </div>
                  ))}
                </div>
                <table className="w-full text-xs tabular-nums">
                  <tbody className="divide-y divide-paper-200 dark:divide-ink-800">
                    {[
                      { k: tx({ vi: 'Chuyển ETH', en: 'Send ETH', zh: '转账 ETH' }), gas: GAS_UNITS.transfer },
                      { k: tx({ vi: 'Chuyển token (USDT…)', en: 'Send a token (USDT…)', zh: '转账代币（USDT…）' }), gas: GAS_UNITS.erc20 },
                      { k: tx({ vi: 'Hoán đổi trên DEX', en: 'DEX swap', zh: 'DEX 兑换' }), gas: GAS_UNITS.swap },
                    ].map((r) => {
                      const c = ethCostUsd(eth.standardGwei, ethUsd, r.gas);
                      return (
                        <tr key={r.k}>
                          <td className="py-1.5">{r.k}</td>
                          <td className="py-1.5 text-right text-ink-500">{formatNum(r.gas, lang, 0)} gas</td>
                          <td className="py-1.5 text-right font-semibold">{usdCost(c, lang)}</td>
                          <td className="py-1.5 text-right text-ink-500">{c > 0 ? `${formatNum(c * usdVnd, lang, 0)} đ` : '—'}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                <div className="text-[11px] text-ink-500">
                  {tx({ vi: 'Phí nền', en: 'Base fee', zh: '基础费' })} {formatNum(eth.baseGwei, lang, eth.baseGwei < 1 ? 3 : 1)} gwei
                  {eth.utilization !== null ? ` · ${tx({ vi: 'độ đầy khối', en: 'block usage', zh: '区块使用率' })} ${formatNum(eth.utilization, lang, 0)}%` : ''}
                  {ethUsd > 0 ? ` · ETH $${formatNum(ethUsd, lang, 0)}` : ''}
                </div>
              </>
            ) : (
              <p className="text-xs text-ink-500">{loading}</p>
            )}
          </div>
          <div className={`${inner} p-4 space-y-3`}>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold">Bitcoin</h3>
              <span className="text-[11px] text-ink-500">{btc?.height ? `${tx({ vi: 'Khối', en: 'Block', zh: '区块' })} #${formatNum(btc.height, lang, 0)}` : ''}</span>
            </div>
            {btc ? (
              <>
                <div className="grid grid-cols-4 gap-2 text-center">
                  {[
                    { k: tx({ vi: '~10 phút', en: '~10 min', zh: '约10分钟' }), v: btc.fastest },
                    { k: tx({ vi: '~30 phút', en: '~30 min', zh: '约30分钟' }), v: btc.halfHour },
                    { k: tx({ vi: '~1 giờ', en: '~1 hour', zh: '约1小时' }), v: btc.hour },
                    { k: tx({ vi: 'Tiết kiệm', en: 'Economy', zh: '经济' }), v: btc.economy },
                  ].map((g) => (
                    <div key={g.k} className="rounded-lg bg-white dark:bg-ink-900 border border-paper-200 dark:border-ink-800 p-2">
                      <div className="text-[10px] text-ink-500">{g.k}</div>
                      <div className="font-bold tabular-nums">{g.v !== null ? formatNum(g.v, lang, g.v < 10 ? 1 : 0) : '—'}</div>
                      <div className="text-[10px] text-ink-500">{g.v !== null ? usdCost(btcCostUsd(g.v, btcUsd), lang) : 'sat/vB'}</div>
                    </div>
                  ))}
                </div>
                <dl className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs tabular-nums">
                  <dt className="text-ink-500">Hashrate</dt>
                  <dd className="text-right font-semibold">{toExahash(btc.hashrate) !== null ? `${formatNum(toExahash(btc.hashrate)!, lang, 0)} EH/s` : '—'}</dd>
                  <dt className="text-ink-500">{tx({ vi: 'Giao dịch chờ (mempool)', en: 'Pending transactions', zh: '待确认交易' })}</dt>
                  <dd className="text-right font-semibold">{btc.mempoolTx !== null ? formatNum(btc.mempoolTx, lang, 0) : '—'}</dd>
                  <dt className="text-ink-500">{tx({ vi: 'Điều chỉnh độ khó kế tiếp', en: 'Next difficulty change', zh: '下次难度调整' })}</dt>
                  <dd className="text-right font-semibold">
                    <Pct v={btc.retargetPct} lang={lang} />
                    {btc.retargetAt ? <span className="text-ink-500 font-normal"> · {formatDate(btc.retargetAt, lang)}</span> : null}
                  </dd>
                  <dt className="text-ink-500">{tx({ vi: 'Tiến độ chu kỳ 2.016 khối', en: '2,016-block epoch progress', zh: '2016 区块周期进度' })}</dt>
                  <dd className="text-right font-semibold">{btc.retargetProgress !== null ? `${formatNum(btc.retargetProgress, lang, 1)}%` : '—'}</dd>
                  <dt className="text-ink-500">{tx({ vi: 'Thời gian khối bình quân', en: 'Average block time', zh: '平均出块时间' })}</dt>
                  <dd className="text-right font-semibold">{btc.avgBlockSec ? `${formatNum(btc.avgBlockSec / 60, lang, 1)} ${tx({ vi: 'phút', en: 'min', zh: '分钟' })}` : '—'}</dd>
                </dl>
                <div className="text-[11px] text-ink-500">
                  {tx({ vi: 'Chi phí tính cho giao dịch SegWit 1 đầu vào, 2 đầu ra (~141 vB)', en: 'Costs assume a 1-input, 2-output SegWit payment (~141 vB)', zh: '费用按 1 输入 2 输出的 SegWit 交易（约 141 vB）计算' })}
                  {btcUsd > 0 ? ` · BTC $${formatNum(btcUsd, lang, 0)}` : ''}
                </div>
              </>
            ) : (
              <p className="text-xs text-ink-500">{loading}</p>
            )}
          </div>
        </div>
      </section>

      {/* 10. Vietnam context */}
      <section className={`${card} p-4 sm:p-5 space-y-3`} aria-labelledby="df-vietnam">
        <SectionTitle icon={Flag} id="df-vietnam">
          {tx({ vi: 'DeFi và nhà đầu tư Việt Nam', en: 'DeFi and Vietnamese investors', zh: 'DeFi 与越南投资者' })}
        </SectionTitle>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {VIETNAM_CONTEXT.map((c) => (
            <div key={c.id} className="p-3.5 rounded-xl border border-paper-200 dark:border-ink-800 space-y-1">
              <div className="text-sm font-bold">{pick(c.title, lang)}</div>
              <p className="text-xs text-ink-600 dark:text-ink-300 leading-relaxed">{pick(c.body, lang)}</p>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <a href="/mo-phong/defi-lab/" className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0284C7] text-white font-semibold hover:bg-sky-700">
            <Landmark className="w-3.5 h-3.5" />
            {tx({ vi: 'Thực hành DeFi trên testnet', en: 'Practise DeFi on a testnet', zh: '在测试网练习 DeFi' })}
          </a>
          <a href="/mo-phong/blockchain/" className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-paper-300 dark:border-ink-700 font-semibold hover:border-[#0284C7]">
            {tx({ vi: 'Mô phỏng blockchain', en: 'Blockchain simulator', zh: '区块链模拟' })}
          </a>
          <a href="/gia-crypto/" className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-paper-300 dark:border-ink-700 font-semibold hover:border-[#0284C7]">
            {tx({ vi: 'Giá crypto hôm nay', en: 'Crypto prices today', zh: '今日加密货币价格' })}
          </a>
        </div>
      </section>

      {/* 11. Glossary */}
      <section className={`${card} p-4 sm:p-5 space-y-3`} aria-labelledby="df-glossary">
        <SectionTitle icon={BookOpen} id="df-glossary">
          {tx({ vi: 'Thuật ngữ cần biết', en: 'Key terms', zh: '关键术语' })}
        </SectionTitle>
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {GLOSSARY.map((g) => (
            <div key={g.term} className="p-3 rounded-xl border border-paper-200 dark:border-ink-800">
              <dt className="text-sm font-bold text-[#0284C7]">{g.term}</dt>
              <dd className="text-xs text-ink-600 dark:text-ink-300 leading-relaxed mt-0.5">{pick(g.body, lang)}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* 12. FAQ */}
      <section className={`${card} p-4 sm:p-5 space-y-3`} aria-labelledby="df-faq">
        <SectionTitle icon={HelpCircle} id="df-faq">
          {tx({ vi: 'Câu hỏi thường gặp', en: 'Frequently asked questions', zh: '常见问题' })}
        </SectionTitle>
        <div className="divide-y divide-paper-200 dark:divide-ink-800">
          {faq.map((f, i) => (
            <details key={f.q} className="group py-2.5" open={i === 0}>
              <summary className="cursor-pointer list-none flex items-start justify-between gap-3 text-sm font-semibold text-ink-900 dark:text-paper-100">
                <h3 className="text-sm font-semibold">{f.q}</h3>
                <span className="text-[#0284C7] group-open:rotate-45 transition-transform text-lg leading-none">+</span>
              </summary>
              <p className="mt-2 text-xs text-ink-600 dark:text-ink-300 leading-relaxed">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <p className="text-[11px] text-ink-500 leading-relaxed">
        {pick(DISCLAIMER, lang)} {tx({ vi: 'Nguồn', en: 'Sources', zh: '来源' })}:{' '}
        <a href="https://defillama.com/" target="_blank" rel="noopener noreferrer" className="underline inline-flex items-center gap-0.5">
          DefiLlama <ExternalLink className="w-3 h-3" />
        </a>{' '}
        (TVL, DEX, {tx({ vi: 'phí', en: 'fees', zh: '费用' })}, stablecoin, {tx({ vi: 'lợi suất', en: 'yields', zh: '收益' })}) ·{' '}
        <a href="https://mempool.space/" target="_blank" rel="noopener noreferrer" className="underline">
          mempool.space
        </a>{' '}
        · Ethereum RPC (publicnode) · {tx({ vi: 'giá ETH, BTC từ Binance', en: 'ETH and BTC prices from Binance', zh: 'ETH、BTC 价格来自 Binance' })} ·{' '}
        <a href={defillamaChainUrl('Ethereum')} target="_blank" rel="noopener noreferrer" className="underline">
          {tx({ vi: 'chi tiết từng chuỗi', en: 'per-chain detail', zh: '各链详情' })}
        </a>
        .
      </p>
    </div>
  );
};
