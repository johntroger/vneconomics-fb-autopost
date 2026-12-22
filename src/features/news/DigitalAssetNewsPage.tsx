import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BarChart3, Calendar, ChevronRight, Clock, Coins, Search, TrendingDown, TrendingUp } from 'lucide-react';
import type { CatalogPost } from '../../core/data/catalogTypes.ts';
import { coverImageProps, resolveMediaUrl } from '../../core/data/media.ts';
import { getPosts } from '../../core/data/posts.ts';
import { useTranslation } from '../../core/i18n/index.ts';
import { tx } from '../../core/i18n/i18nService.ts';
import { useSEO } from '../../core/seo/useSEO.ts';
import type { DigitalAssetFocusTag, NewsCadence } from '../../core/types/index.ts';
import { LeftSidebarShell, type SidebarNavGroup } from '../../core/ui/LeftSidebarShell.tsx';

const CADENCE_META: Record<
  NewsCadence,
  { path: string; badgeClass: string; vi: string; en: string; zh: string; shortVi: string; shortEn: string; shortZh: string }
> = {
  daily: {
    path: '/tin-tai-san-so/theo-ngay/',
    badgeClass: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30',
    vi: 'Theo Ngày',
    en: 'Daily Briefs',
    zh: '每日简报',
    shortVi: 'NGÀY',
    shortEn: 'DAILY',
    shortZh: '日度',
  },
  weekly: {
    path: '/tin-tai-san-so/theo-tuan/',
    badgeClass: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
    vi: 'Theo Tuần',
    en: 'Weekly Digests',
    zh: '每周综述',
    shortVi: 'TUẦN',
    shortEn: 'WEEKLY',
    shortZh: '周度',
  },
  monthly: {
    path: '/tin-tai-san-so/theo-thang/',
    badgeClass: 'bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/30',
    vi: 'Theo Tháng',
    en: 'Monthly Reports',
    zh: '月度报告',
    shortVi: 'THÁNG',
    shortEn: 'MONTHLY',
    shortZh: '月度',
  },
  yearly: {
    path: '/tin-tai-san-so/theo-nam/',
    badgeClass: 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30',
    vi: 'Theo Năm',
    en: 'Annual Yearbooks',
    zh: '年度全景',
    shortVi: 'NĂM',
    shortEn: 'ANNUAL',
    shortZh: '年度',
  },
};

const FOCUS_TAG_LABELS: Record<DigitalAssetFocusTag, { color: string; vi: string; en: string; zh: string }> = {
  'thi-truong-btc-eth': { color: '#F59E0B', vi: 'BTC, ETH & Vốn hóa', en: 'BTC, ETH & Market Cap', zh: 'BTC、ETH 与市值' },
  'onchain-defi-layer1': { color: '#0F766E', vi: 'On-chain, DeFi & L1/L2', en: 'On-chain, DeFi & L1/L2', zh: '链上数据、DeFi 与公链' },
  'etf-dong-tien-to-chuc': { color: '#146EBE', vi: 'ETF & Dòng tiền Tổ chức', en: 'ETFs & Institutional Flows', zh: 'ETF 与机构资金流' },
  'stablecoin-thanh-khoan': { color: '#0284C7', vi: 'Stablecoin & Thanh khoản', en: 'Stablecoins & Liquidity', zh: '稳定币与市场流动性' },
  'phap-ly-tai-san-so': { color: '#DC2626', vi: 'Pháp lý & Chính sách', en: 'Regulation & Policy', zh: '数字资产监管与政策' },
  'rwa-tokenization': { color: '#7C3AED', vi: 'RWA & Token hóa', en: 'RWA & Tokenization', zh: 'RWA 与资产代币化' },
  'cardano-he-sinh-thai': { color: '#2563EB', vi: 'Cardano & Hệ sinh thái', en: 'Cardano & Web3 Ecosystem', zh: 'Cardano 与 Web3 生态' },
};

function getCadenceLabel(cadence: NewsCadence, short = false): string {
  const m = CADENCE_META[cadence];
  return short ? tx({ vi: m.shortVi, en: m.shortEn, zh: m.shortZh }) : tx({ vi: m.vi, en: m.en, zh: m.zh });
}

export const DigitalAssetNewsPage: React.FC<{ cadenceFilter?: NewsCadence }> = ({ cadenceFilter }) => {
  const { lang } = useTranslation();
  const [query, setQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<DigitalAssetFocusTag | 'all'>('all');
  const [selectedYear, setSelectedYear] = useState<string>('all');

  const allNewsPosts = useMemo(() => {
    const posts = getPosts('tin-tai-san-so', lang);
    return [...posts].sort((a, b) => b.published_at.localeCompare(a.published_at));
  }, [lang]);

  const latestByCadence = useMemo(() => {
    const map: Partial<Record<NewsCadence, CatalogPost>> = {};
    for (const p of allNewsPosts) {
      const c = p.news_meta?.cadence;
      if (c && !map[c]) map[c] = p;
    }
    return map;
  }, [allNewsPosts]);

  const availableYears = useMemo(() => {
    const set = new Set<string>();
    for (const p of allNewsPosts) {
      const y = p.news_meta?.period_key?.slice(0, 4) || p.published_at.slice(0, 4);
      if (y) set.add(y);
    }
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [allNewsPosts]);

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allNewsPosts.filter((p) => {
      if (cadenceFilter && p.news_meta?.cadence !== cadenceFilter) return false;
      if (selectedTag !== 'all' && !(p.news_meta?.focus_tags || []).includes(selectedTag)) return false;
      if (selectedYear !== 'all') {
        const y = p.news_meta?.period_key?.slice(0, 4) || p.published_at.slice(0, 4);
        if (y !== selectedYear) return false;
      }
      if (q) {
        const hay = `${p.title} ${p.tldr_summary} ${p.news_meta?.period_key || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allNewsPosts, cadenceFilter, selectedTag, selectedYear, query]);

  const pageTitle = cadenceFilter
    ? `${getCadenceLabel(cadenceFilter)} — ${tx({ vi: 'Bản tin Tài sản số', en: 'Digital Asset News', zh: '数字资产快讯' })}`
    : tx({
        vi: 'Bản tin Tài sản số — Tổng hợp Ngày, Tuần, Tháng, Năm',
        en: 'Digital Asset News — Daily, Weekly, Monthly & Annual Synthesis',
        zh: '数字资产快讯 — 按日、周、月、年汇总分析',
      });

  const canonicalPath = cadenceFilter ? CADENCE_META[cadenceFilter].path : '/tin-tai-san-so/';

  useSEO({
    title: `${pageTitle} | VNEconomics`,
    description: tx({
      vi: 'Tổng hợp và phân tích thị trường tài sản số theo Ngày, Tuần, Tháng, Năm: Bitcoin, Ethereum, dòng tiền ETF, DeFi TVL, Stablecoin, RWA và khung pháp lý kèm biểu đồ tương tác.',
      en: 'Structured synthesis of digital asset markets across daily, weekly, monthly, and annual cadences: BTC, ETH, ETF flows, DeFi TVL, stablecoins, RWA, and regulation with interactive charts.',
      zh: '按日、周、月、年系统汇总与深度解析数字资产市场：BTC、ETH、ETF 资金流、DeFi TVL、稳定币、RWA 与监管政策，配备交互式图表。',
    }),
    canonicalPath,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: pageTitle,
      url: `https://vneconomics.com${canonicalPath}`,
      publisher: { '@type': 'Organization', name: 'VNEconomics' },
    },
  });

  const heroLead = latestByCadence.daily || allNewsPosts[0];
  const pinnedCadences: NewsCadence[] = ['weekly', 'monthly', 'yearly'];

  const cadenceCounts = useMemo(() => {
    const counts: Record<NewsCadence, number> = { daily: 0, weekly: 0, monthly: 0, yearly: 0 };
    for (const p of allNewsPosts) {
      const c = p.news_meta?.cadence;
      if (c && c in counts) counts[c] += 1;
    }
    return counts;
  }, [allNewsPosts]);

  const tagCounts = useMemo(() => {
    const counts: Partial<Record<DigitalAssetFocusTag, number>> = {};
    for (const p of allNewsPosts) {
      if (cadenceFilter && p.news_meta?.cadence !== cadenceFilter) continue;
      for (const t of p.news_meta?.focus_tags || []) {
        if (t in FOCUS_TAG_LABELS) {
          const dt = t as DigitalAssetFocusTag;
          counts[dt] = (counts[dt] || 0) + 1;
        }
      }
    }
    return counts;
  }, [allNewsPosts, cadenceFilter]);

  const sidebarGroups: SidebarNavGroup[] = [
    {
      label: tx({ vi: 'Chu kỳ tổng hợp', en: 'Reporting Cadence', zh: '报告周期' }),
      items: [
        {
          id: 'all-cadences',
          to: '/tin-tai-san-so/',
          title: tx({ vi: 'Tất cả chu kỳ', en: 'All Cadences', zh: '全部周期' }),
          accentColor: '#0284C7',
          active: !cadenceFilter,
          count: allNewsPosts.length,
        },
        {
          id: 'daily',
          to: CADENCE_META.daily.path,
          title: getCadenceLabel('daily'),
          accentColor: '#0284C7',
          active: cadenceFilter === 'daily',
          count: cadenceCounts.daily,
        },
        {
          id: 'weekly',
          to: CADENCE_META.weekly.path,
          title: getCadenceLabel('weekly'),
          accentColor: '#0F766E',
          active: cadenceFilter === 'weekly',
          count: cadenceCounts.weekly,
        },
        {
          id: 'monthly',
          to: CADENCE_META.monthly.path,
          title: getCadenceLabel('monthly'),
          accentColor: '#7C3AED',
          active: cadenceFilter === 'monthly',
          count: cadenceCounts.monthly,
        },
        {
          id: 'yearly',
          to: CADENCE_META.yearly.path,
          title: getCadenceLabel('yearly'),
          accentColor: '#D97706',
          active: cadenceFilter === 'yearly',
          count: cadenceCounts.yearly,
        },
      ],
    },
    {
      label: tx({ vi: 'Chủ đề Tài sản số', en: 'Digital Asset Topics', zh: '数字资产主题' }),
      items: [
        {
          id: 'tag-all',
          onClick: () => setSelectedTag('all'),
          title: tx({ vi: 'Mọi chủ đề tài sản số', en: 'All Digital Asset Topics', zh: '全部数字资产主题' }),
          accentColor: '#64748B',
          active: selectedTag === 'all',
        },
        ...(Object.keys(FOCUS_TAG_LABELS) as DigitalAssetFocusTag[]).map((tag) => ({
          id: `tag-${tag}`,
          onClick: () => setSelectedTag(tag),
          title: tx(FOCUS_TAG_LABELS[tag]),
          accentColor: FOCUS_TAG_LABELS[tag].color,
          active: selectedTag === tag,
          count: tagCounts[tag] || 0,
        })),
      ],
    },
  ];

  const heroBanner = (
    <section className="rounded-2xl bg-gradient-to-r from-[#0f172a] via-[#1e3a8a] to-[#0284c7] text-white p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-sm">
      <div className="space-y-2.5 max-w-3xl">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-200">
          <Link to="/" className="hover:underline">
            {tx({ vi: 'Trang chủ', en: 'Home', zh: '首页' })}
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link to="/tin-tai-san-so/" className="hover:underline">
            {tx({ vi: 'Bản tin Tài sản số', en: 'Digital Asset News', zh: '数字资产快讯' })}
          </Link>
          {cadenceFilter && (
            <>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="font-semibold text-white">{getCadenceLabel(cadenceFilter)}</span>
            </>
          )}
        </nav>

        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-[11px] font-bold uppercase tracking-wider">
          <Coins className="w-3.5 h-3.5 text-amber-300" />
          {tx({
            vi: 'On-chain • ETF Flows • 4 Chu kỳ chuẩn hóa',
            en: 'On-chain • ETF Flows • 4 Standardized Cadences',
            zh: '链上数据 • ETF 资金流 • 四维标准化周期',
          })}
        </div>

        <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight leading-snug">
          {pageTitle}
        </h1>

        <p className="text-xs sm:text-sm text-slate-200 leading-relaxed max-w-2xl">
          {tx({
            vi: 'Hệ thống bản tin tổng hợp thị trường tài sản số theo cấu trúc Ngày – Tuần – Tháng – Năm, đối chiếu dữ liệu từ CoinGecko, DefiLlama, Farside ETF Flows, Glassnode và chính sách pháp lý toàn cầu.',
            en: 'Structured synthesis of digital asset markets across Daily, Weekly, Monthly, and Annual cadences, benchmarked against CoinGecko, DefiLlama, ETF flow trackers, on-chain analytics, and global regulatory updates.',
            zh: '按日、周、月、年四维结构系统汇总数字资产市场动态，对标 CoinGecko、DefiLlama、ETF 资金流、链上分析及全球监管政策。',
          })}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
        <Link
          to="/gia-crypto/"
          className="px-4 py-2.5 rounded-xl bg-white text-[#0f172a] hover:bg-sky-50 text-xs font-bold inline-flex items-center gap-1.5 transition-colors shadow-xs"
        >
          {tx({ vi: 'Giá Crypto Realtime', en: 'Live Crypto Prices', zh: '实时加密行情' })}
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
        <Link
          to="/thi-truong/defi-onchain/"
          className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
        >
          {tx({ vi: 'Dữ liệu DeFi & On-chain', en: 'DeFi & On-chain Data', zh: 'DeFi 与链上数据' })}
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </section>
  );

  return (
    <LeftSidebarShell
      sidebarTitle={tx({ vi: 'Bản tin Tài sản số', en: 'Digital Asset News', zh: '数字资产快讯' })}
      groups={sidebarGroups}
      topBanner={heroBanner}
    >
      {/* Tier 1: Multi-Cadence Spotlight Bento */}
      {!cadenceFilter && allNewsPosts.length > 0 && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {heroLead && (
            <Link
              to={`/${heroLead.slug}/`}
              className="lg:col-span-8 group rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 sm:p-6 flex flex-col justify-between gap-4 hover:border-[#0284C7] transition-colors"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  {heroLead.news_meta?.cadence && (
                    <span className={`px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${CADENCE_META[heroLead.news_meta.cadence].badgeClass}`}>
                      {getCadenceLabel(heroLead.news_meta.cadence, true)} • {heroLead.news_meta.period_key}
                    </span>
                  )}
                  <span className="text-ink-500 tabular-nums">{heroLead.published_at.slice(0, 10)}</span>
                </div>
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-ink-950 dark:text-paper-50 group-hover:text-[#0284C7] transition-colors">
                  {heroLead.title}
                </h2>
                <p className="text-xs sm:text-sm text-ink-600 dark:text-ink-400 leading-relaxed line-clamp-3">
                  {heroLead.tldr_summary || heroLead.excerpt}
                </p>
              </div>

              {heroLead.news_meta?.kpi_strip && heroLead.news_meta.kpi_strip.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-3 border-t border-paper-200 dark:border-ink-800">
                  {heroLead.news_meta.kpi_strip.slice(0, 4).map((kpi) => (
                    <div key={kpi.label} className="p-2.5 rounded-xl bg-paper-100 dark:bg-ink-950/60">
                      <div className="text-[10px] text-ink-500 truncate">{kpi.label}</div>
                      <div className="font-mono text-sm font-bold text-ink-950 dark:text-paper-50 tabular-nums">{kpi.value}</div>
                      {kpi.change && (
                        <div className={`text-[10px] font-semibold inline-flex items-center gap-0.5 ${kpi.trend === 'down' ? 'text-rose-600' : kpi.trend === 'up' ? 'text-emerald-600' : 'text-ink-500'}`}>
                          {kpi.trend === 'up' && <TrendingUp className="w-3 h-3" />}
                          {kpi.trend === 'down' && <TrendingDown className="w-3 h-3" />}
                          {kpi.change}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </Link>
          )}

          <div className="lg:col-span-4 flex flex-col gap-3">
            {pinnedCadences.map((cad) => {
              const item = latestByCadence[cad];
              const meta = CADENCE_META[cad];
              return item ? (
                <Link
                  key={cad}
                  to={`/${item.slug}/`}
                  className="flex-1 rounded-xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-4 hover:border-[#0284C7] transition-colors flex flex-col justify-between gap-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${meta.badgeClass}`}>
                      {getCadenceLabel(cad, true)} • {item.news_meta?.period_key}
                    </span>
                    <span className="text-[11px] text-ink-500 tabular-nums">{item.published_at.slice(0, 10)}</span>
                  </div>
                  <h3 className="font-serif text-sm font-bold text-ink-950 dark:text-paper-50 line-clamp-2 leading-snug">
                    {item.title}
                  </h3>
                </Link>
              ) : (
                <Link
                  key={cad}
                  to={meta.path}
                  className="flex-1 rounded-xl border border-dashed border-paper-300 dark:border-ink-800 bg-paper-100/50 dark:bg-ink-900/40 p-4 flex flex-col justify-center gap-1 hover:border-[#0284C7] transition-colors"
                >
                  <span className={`self-start px-2 py-0.5 rounded-full border text-[10px] font-bold ${meta.badgeClass}`}>
                    {getCadenceLabel(cad)}
                  </span>
                  <span className="text-xs text-ink-500">
                    {tx({ vi: 'Sẵn sàng đón bản tin định kỳ đầu tiên', en: 'Ready for first scheduled edition', zh: '等待首期定期报告发布' })}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Tier 2: Compact Search & Year Filter Bar */}
      <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-ink-600 dark:text-ink-400">
          <span className="font-semibold text-ink-950 dark:text-paper-50">
            {cadenceFilter ? getCadenceLabel(cadenceFilter) : tx({ vi: 'Tất cả chu kỳ', en: 'All Cadences', zh: '全部周期' })}
          </span>
          {selectedTag !== 'all' && (
            <>
              <span>•</span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#0284C7]/10 text-[#0284C7] dark:text-sky-300 font-semibold inline-flex items-center gap-1.5">
                {tx(FOCUS_TAG_LABELS[selectedTag])}
                <button
                  type="button"
                  onClick={() => setSelectedTag('all')}
                  aria-label={tx({ vi: 'Bỏ lọc chủ đề', en: 'Clear topic filter', zh: '清除主题筛选' })}
                  className="hover:text-rose-500 font-bold"
                >
                  ×
                </button>
              </span>
            </>
          )}
          <span>•</span>
          <span className="font-mono tabular-nums">
            {filteredPosts.length} {tx({ vi: 'bản tin', en: 'briefings', zh: '篇简报' })}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          {availableYears.length > 0 && (
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              aria-label={tx({ vi: 'Lọc theo năm', en: 'Filter by year', zh: '按年份筛选' })}
              className="px-3 py-1.5 rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 text-xs font-medium"
            >
              <option value="all">{tx({ vi: 'Mọi năm', en: 'All years', zh: '全部年份' })}</option>
              {availableYears.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          )}

          <div className="relative flex-1 sm:w-64">
            <Search className="w-3.5 h-3.5 text-ink-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={tx({ vi: 'Tìm theo kỳ hoặc từ khóa...', en: 'Search period or keyword...', zh: '搜索期号或关键词...' })}
              className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 text-xs"
            />
          </div>
        </div>
      </section>

      {/* Tier 3: Articles Grid */}
      {filteredPosts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-10 text-center space-y-3">
          <Calendar className="w-8 h-8 text-[#0284C7] mx-auto opacity-80" />
          <h2 className="font-serif text-lg font-bold text-ink-950 dark:text-paper-50">
            {tx({
              vi: 'Chưa có bản tin phù hợp trong bộ lọc hiện tại',
              en: 'No matching digital asset briefings found',
              zh: '当前筛选条件下暂无数字资产简报',
            })}
          </h2>
          <p className="text-xs text-ink-500 max-w-md mx-auto">
            {tx({
              vi: 'Khung chuyên mục Bản tin Tài sản số đã sẵn sàng. Các bản tin tổng hợp Ngày, Tuần, Tháng, Năm có kèm biểu đồ sẽ xuất hiện tại đây ngay sau khi xuất bản.',
              en: 'The Digital Asset News framework is active. Daily, Weekly, Monthly, and Annual synthesis reports with interactive charts will appear here once published.',
              zh: '数字资产快讯栏目框架已就绪。包含交互式图表的每日、每周、每月及年度综述报告发布后将显示于此。',
            })}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredPosts.map((post, index) => {
            const img = resolveMediaUrl(post.featured_image);
            const nm = post.news_meta;
            const cadMeta = nm?.cadence ? CADENCE_META[nm.cadence] : undefined;
            return (
              <Link
                key={post.slug}
                to={`/${post.slug}/`}
                className="group rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 overflow-hidden hover:border-[#0284C7] flex flex-col transition-colors"
              >
                {img && (
                  <div className="h-44 bg-paper-200 dark:bg-ink-800 overflow-hidden">
                    <img {...coverImageProps(img, '(min-width: 1024px) 380px, (min-width: 768px) 46vw, 92vw', index === 0)} alt={post.title} className="w-full h-full object-cover" />
                  </div>
                )}
                <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-500 tabular-nums">
                      <div className="flex items-center gap-1.5">
                        {cadMeta && nm && (
                          <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${cadMeta.badgeClass}`}>
                            {getCadenceLabel(nm.cadence, true)} • {nm.period_key}
                          </span>
                        )}
                      </div>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {post.reading_minutes} {tx({ vi: 'phút', en: 'min', zh: '分钟' })}
                      </span>
                    </div>

                    <h2 className="font-serif text-lg font-bold text-ink-950 dark:text-paper-50 group-hover:text-[#0284C7] line-clamp-2 leading-snug">
                      {post.title}
                    </h2>

                    <p className="text-xs text-ink-600 dark:text-ink-400 line-clamp-3">
                      {post.tldr_summary || post.excerpt}
                    </p>

                    {nm?.kpi_strip && nm.kpi_strip.length > 0 && (
                      <div className="grid grid-cols-2 gap-2 pt-2">
                        {nm.kpi_strip.slice(0, 2).map((k) => (
                          <div key={k.label} className="px-2.5 py-1.5 rounded-lg bg-paper-100 dark:bg-ink-950/60 border border-paper-200 dark:border-ink-800">
                            <div className="text-[10px] text-ink-500 truncate">{k.label}</div>
                            <div className="font-mono text-xs font-bold text-ink-950 dark:text-paper-50 tabular-nums">{k.value}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="pt-2 border-t border-paper-200 dark:border-ink-800 flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#0284C7] inline-flex items-center gap-1">
                      {tx({ vi: 'Đọc phân tích', en: 'Read briefing', zh: '阅读报告' })} <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                    {typeof nm?.chart_count === 'number' && nm.chart_count > 0 && (
                      <span className="text-[11px] font-medium text-ink-500 inline-flex items-center gap-1">
                        <BarChart3 className="w-3.5 h-3.5 text-editorial-teal" />
                        {nm.chart_count} {tx({ vi: 'biểu đồ', en: 'charts', zh: '图表' })}
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </LeftSidebarShell>
  );
};
