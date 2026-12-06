import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Activity,
  ArrowLeft,
  ArrowRightLeft,
  Coins,
  Globe2,
  Landmark,
  Layers,
  RefreshCw,
  Sparkles,
  TrendingDown,
  TrendingUp,
  DollarSign,
} from 'lucide-react';
import { useSEO } from '../../core/seo/useSEO.ts';
import { useTranslation } from '../../core/i18n/index.ts';
import { callUserAI } from '../ai/userAIService.ts';
import type { MarketType } from '../../core/types/index.ts';
import {
  FALLBACK_MARKET_BUNDLE,
  MARKET_MENU_ITEMS,
  fetchMarketBundle,
  getCachedMarketBundle,
  localizeGoldProductName,
  subscribeBinanceRealtime,
  type MarketBundle,
} from './marketFeedService.ts';
import { LoanDecisionSimulator } from './LoanDecisionSimulator.tsx';
import { MarketOverviewShowcase } from './MarketOverviewShowcase.tsx';
import { MarketSidebarWidgets } from './MarketSidebarWidgets.tsx';
import { SimplizeChartWidget, type SimplizeTicker } from './SimplizeChartWidget.tsx';
import { tx } from '../../core/i18n/i18nService.ts';

const SIMPLIZE_VN_INDICES: SimplizeTicker[] = [
  { ticker: 'VNINDEX', type: 'index' },
  { ticker: 'VN30', type: 'index' },
  { ticker: 'HNXINDEX', type: 'index' },
];

const SIMPLIZE_VN30_STOCKS: SimplizeTicker[] = [
  { ticker: 'FPT', type: 'stock' },
  { ticker: 'VCB', type: 'stock' },
  { ticker: 'HPG', type: 'stock' },
  { ticker: 'SSI', type: 'stock' },
  { ticker: 'MWG', type: 'stock' },
];

function formatUsd(val: number, decimals = 2): string {
  if (!Number.isFinite(val)) return '$0.00';
  return `$${val.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`;
}

function formatCompactUsd(val: number): string {
  if (!Number.isFinite(val) || val <= 0) return '$0';
  if (val >= 1e12) return `$${(val / 1e12).toFixed(2)}T`;
  if (val >= 1e9) return `$${(val / 1e9).toFixed(2)}B`;
  if (val >= 1e6) return `$${(val / 1e6).toFixed(1)}M`;
  return `$${val.toLocaleString('en-US')}`;
}

function formatVnd(val: number, _isEn: boolean): string {
  return `${Math.round(val).toLocaleString(tx({ vi: "vi-VN", en: "en-US", zh: "zh-CN" }))} ${tx({ vi: "₫", en: "VND", zh: "CNY" })}`;
}

export const MarketHubPage: React.FC<{ marketType?: MarketType }> = ({ marketType }) => {
  const { isEn } = useTranslation();
  const location = useLocation();

  const activeType: MarketType = useMemo(() => {
    if (marketType) return marketType;
    if (location.pathname.includes('vi-mo-hang-hoa')) return 'macro';
    if (location.pathname.includes('defi-onchain') || location.pathname.includes('defi-cardano')) return 'defi';
    if (location.pathname.includes('gia-vang')) return 'gold';
    if (location.pathname.includes('gia-crypto')) return 'crypto';
    if (location.pathname.includes('ty-gia')) return 'forex';
    if (location.pathname.includes('lai-suat')) return 'interest_rate';
    if (location.pathname.includes('chung-khoan')) return 'stock';
    return 'overview';
  }, [marketType, location.pathname]);

  const activeSpec = MARKET_MENU_ITEMS.find((m) => m.type === activeType) || MARKET_MENU_ITEMS[0];
  const specTitle = isEn ? activeSpec.titleEn : activeSpec.titleVi;
  const specDesc = isEn ? activeSpec.descEn : activeSpec.descVi;

  const [bundle, setBundle] = useState<MarketBundle>(() => getCachedMarketBundle());
  const [refreshing, setRefreshing] = useState(false);
  const [wsLive, setWsLive] = useState(false);
  const [selectedCryptoSymbol, setSelectedCryptoSymbol] = useState('BTCUSDT');
  const [sjcChartDays, setSjcChartDays] = useState<7 | 30 | 180 | 365>(7);
  const [defiChainFilter, setDefiChainFilter] = useState<string>('All');

  // FX Converter state
  const [fxAmount, setFxAmount] = useState(100);
  const [fxFrom, setFxFrom] = useState('USD');
  const [fxTo, setFxTo] = useState('VND');

  // Compound Interest Calculator & Loan Decision Simulator state
  const [rateChannel, setRateChannel] = useState<'counter' | 'online'>('counter');
  const [selectedLoanBank, setSelectedLoanBank] = useState<string>('Vietcombank');
  const [bankGroupFilter, setBankGroupFilter] = useState<'All' | 'Big4' | 'TMCP'>('All');
  const [principal, setPrincipal] = useState(100000000);
  const [annualRate, setAnnualRate] = useState(5.2);
  const [years, setYears] = useState(5);

  // AI BYOK analysis
  const [aiAnalysis, setAiAnalysis] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  const seoJsonLd = useMemo(() => {
    const datasetSchema = {
      '@context': 'https://schema.org',
      '@type': 'Dataset',
      name: specTitle,
      description: specDesc,
      creator: { '@type': 'Organization', name: 'VNEconomics' },
      url: `https://vneconomics.com${activeSpec.path}`,
    };
    if (activeType !== 'overview') {
      return datasetSchema;
    }
    const subItems = MARKET_MENU_ITEMS.filter((m) => m.type !== 'overview').map((m, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: isEn ? m.titleEn : m.titleVi,
      url: `https://vneconomics.com${m.path}`,
    }));
    return [
      datasetSchema,
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: specTitle,
        description: specDesc,
        url: 'https://vneconomics.com/thi-truong/',
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: subItems.length,
          itemListElement: subItems,
        },
      },
    ];
  }, [activeType, activeSpec.path, isEn, specDesc, specTitle]);

  useSEO({
    title: isEn ? `${specTitle} | VNEconomics Market Data` : `${specTitle} | Dữ liệu Thị trường VNEconomics`,
    description: specDesc,
    canonicalPath: location.pathname,
    jsonLd: seoJsonLd,
  });

  const loadMarketData = async (force = false) => {
    setRefreshing(true);
    try {
      const next = await fetchMarketBundle(force);
      setBundle(next);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    void loadMarketData(false);
  }, []);

  // Load official giavangvietnam.com widget script when viewing /gia-vang/
  useEffect(() => {
    if (activeType !== 'gold') return;
    const container = document.getElementById('gia-vang-viet-nam');
    if (!container) return;
    container.replaceChildren();
    const script = document.createElement('script');
    script.src = `https://cls.giavangvietnam.com/js/widget.js?t=${Date.now()}`;
    script.async = true;
    document.body.appendChild(script);
    return () => {
      try {
        script.remove();
      } catch {
        // Ignore cleanup errors
      }
    };
  }, [activeType]);

  // Subscribe to Binance real-time WebSocket ticks
  useEffect(() => {
    const symbols = ['BTCUSDT', 'ETHUSDT', 'ADAUSDT', 'SOLUSDT', 'BNBUSDT', 'XRPUSDT', 'PAXGUSDT'];
    const unsub = subscribeBinanceRealtime(symbols, (symbol, price, changePercent24h) => {
      setWsLive(true);
      setBundle((prev) => {
        const existing = prev.crypto.tickers[symbol] || FALLBACK_MARKET_BUNDLE.crypto.tickers[symbol];
        const nextTickers = {
          ...prev.crypto.tickers,
          [symbol]: {
            ...existing,
            symbol,
            price,
            changePercent24h,
          },
        };
        let nextGold = prev.gold;
        if (symbol === 'PAXGUSDT') {
          const usdVnd = prev.forex.usdVnd || 25450;
          const globalVndPerTael = Math.round(price * 1.20565303 * usdVnd);
          const sjcSell = prev.gold.vnGoldItems.length > 0 ? prev.gold.sjcReferenceSellVnd : Math.round(globalVndPerTael * 1.042);
          nextGold = {
            ...prev.gold,
            xauUsd: price,
            xauChange24h: changePercent24h,
            globalVndPerTael,
            sjcReferenceSellVnd: sjcSell,
            spreadVnd: sjcSell - globalVndPerTael,
          };
        }
        return {
          ...prev,
          crypto: { ...prev.crypto, tickers: nextTickers },
          gold: nextGold,
        };
      });
    });
    return () => unsub();
  }, []);

  const handleAnalyzeMarket = async () => {
    setAiLoading(true);
    setAiError('');
    setAiAnalysis('');
    try {
      const btc = bundle.crypto.tickers.BTCUSDT?.price ?? 0;
      const ada = bundle.crypto.tickers.ADAUSDT?.price ?? 0;
      const xau = bundle.gold.xauUsd ?? 0;
      const usdVnd = bundle.forex.usdVnd ?? 25450;
      const contextStr = `BTC=${formatUsd(btc)}, ADA=${formatUsd(ada, 4)}, XAU=${formatUsd(xau)}, USD/VND=${usdVnd}`;
      const reply = await callUserAI({
        prompt: isEn
          ? `Provide a concise analytical framework in English for "${activeSpec.titleEn}" (${activeSpec.descEn}). Live snapshot: ${contextStr}. Include 3 key macroeconomic indicators investors should watch and 2 practical risk management scenarios.`
          : `Hãy đưa ra khung phân tích nhanh cho chuyên mục "${activeSpec.titleVi}" (${activeSpec.descVi}). Số liệu hiện tại: ${contextStr}. Trình bày 3 chỉ báo vĩ mô nhà đầu tư Việt Nam cần theo dõi hiện nay và 2 kịch bản quản trị rủi ro ngắn gọn.`,
      });
      setAiAnalysis(reply);
    } catch (err) {
      setAiError(
        err instanceof Error
          ? err.message
          : tx({ vi: "Chưa kết nối API Key AI cá nhân.", en: "Personal AI Key is not configured yet.", zh: "个人 AI 密钥尚未配置。" }),
      );
    } finally {
      setAiLoading(false);
    }
  };

  // Live FX Converter calculation
  const fxConverted = useMemo(() => {
    const rates = bundle.forex.crossUsd || { USD: 1, VND: bundle.forex.usdVnd };
    const fromRate = fxFrom === 'USD' ? 1 : rates[fxFrom] || (fxFrom === 'VND' ? bundle.forex.usdVnd : 1);
    const toRate = fxTo === 'USD' ? 1 : rates[fxTo] || (fxTo === 'VND' ? bundle.forex.usdVnd : 1);
    if (!fromRate || !toRate) return 0;
    return (fxAmount / fromRate) * toRate;
  }, [bundle.forex, fxAmount, fxFrom, fxTo]);

  const cryptoList = useMemo(() => {
    const order = ['BTCUSDT', 'ETHUSDT', 'ADAUSDT', 'SOLUSDT', 'BNBUSDT', 'XRPUSDT'];
    return order
      .map((sym) => bundle.crypto.tickers[sym])
      .filter((t): t is NonNullable<typeof t> => Boolean(t));
  }, [bundle.crypto.tickers]);

  const fngLatest = bundle.crypto.fearAndGreed?.[0];

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Live Market Ticker Strip */}
      <div className="rounded-xl border border-paper-300 dark:border-ink-800 bg-ink-950 text-paper-50 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 font-semibold">
          <span className={`w-2 h-2 rounded-full ${wsLive ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
          <span>{wsLive ? (tx({ vi: "TRỰC TIẾP REALTIME", en: "LIVE WEBSOCKET", zh: "实时 WEBSOCKET" })) : tx({ vi: "DỮ LIỆU ĐỒNG BỘ", en: "CACHED SNAPSHOT", zh: "缓存快照" })}</span>
        </div>
        <div className="flex flex-wrap items-center gap-4 tabular-nums">
          <span>
            BTC: <strong>{formatUsd(bundle.crypto.tickers.BTCUSDT?.price || 0, 0)}</strong>
          </span>
          <span>
            ADA: <strong>{formatUsd(bundle.crypto.tickers.ADAUSDT?.price || 0, 4)}</strong>
          </span>
          <span>
            XAU: <strong>{formatUsd(bundle.gold.xauUsd || 0, 2)}</strong>
          </span>
          <span>
            USD/VND: <strong>{Math.round(bundle.forex.usdVnd || 25450).toLocaleString('en-US')}</strong>
          </span>
          {fngLatest && (
            <span>
              {tx({ vi: "Tâm lý:", en: "Fear & Greed:", zh: "恐慌与贪婪：" })}{' '}
              <strong className="text-amber-300">{fngLatest.value}/100 ({fngLatest.classification})</strong>
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => void loadMarketData(true)}
          disabled={refreshing}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-semibold transition-colors"
        >
          <RefreshCw className={`w-3 h-3 ${refreshing ? 'animate-spin' : ''}`} />
          {tx({ vi: "Làm mới", en: "Refresh", zh: "刷新" })}
        </button>
      </div>

      {/* Header + 8 Market Tabs */}
      <div className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 sm:p-8 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              {activeType !== 'overview' && (
                <Link
                  to="/thi-truong/"
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-paper-200/80 dark:bg-ink-800 text-[11px] font-bold text-ink-700 dark:text-paper-200 hover:text-[#146EBE] transition-colors"
                >
                  <ArrowLeft className="w-3 h-3" />
                  {tx({ vi: "Tổng quan Thị trường", en: "Market Hub", zh: "市场中心" })}
                </Link>
              )}
              <span className="text-xs font-semibold uppercase tracking-wider text-editorial-teal">
                Dataset Schema • {activeSpec.sourceLabel}
              </span>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ink-950 dark:text-paper-50">
              {specTitle}
            </h1>
            <p className="text-sm text-ink-600 dark:text-ink-400 max-w-3xl">{specDesc}</p>
          </div>
          <button
            type="button"
            onClick={handleAnalyzeMarket}
            disabled={aiLoading}
            className="shrink-0 px-4 py-2.5 rounded-xl bg-[#146EBE] hover:bg-[#0f5ba0] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-all active:scale-[0.98]"
          >
            <Sparkles className="w-4 h-4" />
            {aiLoading
              ? tx({ vi: "Đang phân tích...", en: "Analyzing...", zh: "分析中..." })
              : tx({ vi: "Phân tích bằng Trợ lý AI", en: "Analyze with Personal AI", zh: "使用个人 AI 分析" })}
          </button>
        </div>

        {/* 8-Tab Sub-Navigation across Overview + 7 Specialized Market Pages */}
        <nav
          aria-label={tx({ vi: "Chuyên mục dữ liệu thị trường", en: "Market data categories", zh: "市场数据分类" })}
          className="pt-4 border-t border-paper-200 dark:border-ink-800 flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5"
        >
          {MARKET_MENU_ITEMS.map((item) => {
            const isTabActive = activeType === item.type;
            const shortLabels: Record<MarketType, { vi: string; en: string }> = {
              overview: { vi: 'Tổng quan', en: 'Overview' },
              gold: { vi: 'Giá Vàng & SJC', en: 'Gold & SJC' },
              crypto: { vi: 'Giá Crypto', en: 'Crypto' },
              forex: { vi: 'Tỷ giá FX', en: 'FX Rates' },
              stock: { vi: 'Chứng khoán', en: 'Equities' },
              interest_rate: { vi: 'Lãi suất & Vay', en: 'Bank Rates & Loan' },
              macro: { vi: 'Vĩ mô & Hàng hóa', en: 'Macro & Oil' },
              defi: { vi: 'DeFi On-chain', en: 'On-chain DeFi' },
            };
            const tabLabel = isEn ? shortLabels[item.type].en : shortLabels[item.type].vi;
            return (
              <Link
                key={item.type}
                to={item.path}
                aria-current={isTabActive ? 'page' : undefined}
                className={`shrink-0 inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all duration-150 ${
                  isTabActive
                    ? 'bg-[#146EBE] text-white border-[#146EBE] shadow-xs'
                    : 'bg-paper-100/80 dark:bg-ink-950 border-paper-300 dark:border-ink-800 text-ink-700 dark:text-paper-200 hover:border-[#146EBE]'
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: isTabActive ? '#FFFFFF' : item.accentColor }}
                />
                <span>{tabLabel}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {aiError && (
        <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300 flex items-center justify-between">
          <span>{aiError}</span>
          <Link to="/ai-lab/" className="font-bold underline">{tx({ vi: "Cài đặt AI Key →", en: "Configure AI Key →", zh: "配置 AI 密钥 →" })}</Link>
        </div>
      )}

      {aiAnalysis && (
        <div className="p-6 rounded-2xl border border-editorial-teal/40 bg-paper-50 dark:bg-ink-900 space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-editorial-teal">
            {isEn ? `Personal AI Analysis for ${specTitle}` : `Nhận định Trợ lý AI cho ${specTitle}`}
          </div>
          <div className="text-sm whitespace-pre-wrap leading-relaxed">{aiAnalysis}</div>
        </div>
      )}

      {/* 1. OVERVIEW HUB (Full-width Asymmetric Bento Showcase of All 7 Subpages + CTAs) */}
      {activeType === 'overview' ? (
        <MarketOverviewShowcase bundle={bundle} wsLive={wsLive} isEn={isEn} />
      ) : (
        /* Main Content Grid for Dedicated Subpages */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-8 space-y-6">
            {/* 2. GOLD PRICES & SPREAD */}
            {activeType === 'gold' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-5 rounded-2xl border border-amber-300/60 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-950/20 space-y-1">
                  <div className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                    {tx({ vi: "Vàng Thế giới (XAU/USD)", en: "Global Spot Gold (XAU/USD)", zh: "全球现货黄金 (XAU/USD)" })}
                  </div>
                  <div className="text-2xl font-bold tabular-nums">{formatUsd(bundle.gold.xauUsd, 2)} / oz</div>
                  <div className="text-xs text-ink-600 dark:text-ink-300 tabular-nums">
                    ≈ {formatVnd(bundle.gold.globalVndPerTael, isEn)} / {tx({ vi: "lượng", en: "tael", zh: "两" })}
                  </div>
                </div>

                <div className="p-5 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-1">
                  <div className="text-xs font-semibold text-ink-500">
                    {tx({ vi: "Tham chiếu Vàng VN (SJC/9999)", en: "VN Reference Gold (SJC/9999)", zh: "越南参考金价 (SJC/9999)" })}
                  </div>
                  <div className="text-2xl font-bold tabular-nums">{formatVnd(bundle.gold.sjcReferenceSellVnd, isEn)}</div>
                  <div className="text-xs text-ink-500">USD/VND = {Math.round(bundle.gold.usdVnd).toLocaleString('en-US')}</div>
                </div>

                <div className="p-5 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-1">
                  <div className="text-xs font-semibold text-ink-500">
                    {tx({ vi: "Chênh lệch Nội địa – Thế giới", en: "Domestic vs Global Spread", zh: "境内外价差" })}
                  </div>
                  <div className={`text-2xl font-bold tabular-nums ${bundle.gold.spreadVnd >= 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                    {bundle.gold.spreadVnd >= 0 ? '+' : ''}{formatVnd(bundle.gold.spreadVnd, isEn)}
                  </div>
                  <div className="text-xs text-ink-500">{tx({ vi: "Tự động tính trên 1 lượng (37.5g)", en: "Auto-calculated per tael (37.5g)", zh: "按每两 (37.5g) 自动计算" })}</div>
                </div>
              </div>

              {bundle.gold.vnGoldItems.length > 0 && (
                <div className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 space-y-3">
                  <h2 className="font-bold text-sm">{tx({ vi: "Bảng giá Vàng Trong nước (BTMC / SJC)", en: "Domestic Gold Price Board", zh: "国内金价看板" })}</h2>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead>
                        <tr className="border-b border-paper-200 dark:border-ink-800 text-ink-500">
                          <th className="py-2">{tx({ vi: "Loại vàng", en: "Product", zh: "产品" })}</th>
                          <th className="py-2">{tx({ vi: "Hàm lượng", en: "Purity", zh: "成色" })}</th>
                          <th className="py-2 text-right">{tx({ vi: "Mua vào", en: "Buy", zh: "买入" })}</th>
                          <th className="py-2 text-right">{tx({ vi: "Bán ra", en: "Sell", zh: "卖出" })}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-paper-200 dark:divide-ink-800 tabular-nums">
                        {bundle.gold.vnGoldItems.map((g) => (
                          <tr key={g.name}>
                            <td className="py-2 font-semibold">{localizeGoldProductName(g.name, isEn)}</td>
                            <td className="py-2 text-ink-500">{g.karat}</td>
                            <td className="py-2 text-right">{formatVnd(g.buyVnd, isEn)}</td>
                            <td className="py-2 text-right font-bold">{formatVnd(g.sellVnd, isEn)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              <div className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-bold text-sm">
                    <TrendingUp className="w-4 h-4 text-amber-500" />
                    {isEn
                      ? `SJC Gold Price Chart (${sjcChartDays} Days — giavangvietnam.com)`
                      : `Biểu đồ Giá Vàng SJC ${sjcChartDays === 7 ? 'Tuần qua' : `${sjcChartDays} ngày`} (giavangvietnam.com)`}
                  </div>
                  <div className="flex items-center gap-1.5 text-xs">
                    {([7, 30, 180, 365] as const).map((days) => (
                      <button
                        key={days}
                        type="button"
                        onClick={() => setSjcChartDays(days)}
                        className={`px-2.5 py-1 rounded-lg font-semibold border transition-colors ${
                          sjcChartDays === days
                            ? 'bg-amber-600 text-white border-amber-600'
                            : 'border-paper-300 dark:border-ink-700 text-ink-600 dark:text-ink-300 hover:border-amber-500'
                        }`}
                      >
                        {days === 7
                          ? tx({ vi: "7 ngày", en: "7D", zh: "7天" })
                          : days === 30
                            ? tx({ vi: "30 ngày", en: "30D", zh: "30天" })
                            : days === 180
                              ? tx({ vi: "6 tháng", en: "6M", zh: "6个月" })
                              : tx({ vi: "1 năm", en: "1Y", zh: "1年" })}
                      </button>
                    ))}
                  </div>
                </div>
                <iframe
                  title={tx({ vi: "Biểu đồ giá vàng SJC tuần qua (giavangvietnam.com)", en: "SJC Gold Price Chart (giavangvietnam.com)", zh: "SJC 金价走势图 (giavangvietnam.com)" })}
                  src={`https://data.giavangvietnam.com/api/sjc/view/${sjcChartDays}`}
                  className="w-full h-[420px] rounded-xl border border-paper-200 dark:border-ink-800 bg-white"
                  loading="lazy"
                />
              </div>

              <div className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2 font-bold text-sm">
                    <Coins className="w-4 h-4 text-amber-500" />
                    {tx({ vi: "Bảng Giá Vàng Trực tuyến: SJC, PNJ, DOJI, Phú Quý, BTMC, Mi Hồng", en: "Vietnam Gold Live Board: SJC, PNJ, DOJI, Phu Quy, BTMC, Mi Hong", zh: "越南实时金价看板：SJC, PNJ, DOJI, Phu Quy, BTMC, Mi Hong" })}
                  </div>
                  <a
                    href="https://giavangvietnam.com/bieu-do-gia-vang-sjc-tuan-qua/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] font-semibold text-[#146EBE] hover:underline"
                  >
                    giavangvietnam.com ↗
                  </a>
                </div>
                <div className="rounded-xl bg-white p-3 border border-paper-200 dark:border-ink-800 overflow-x-auto">
                  <div
                    id="gia-vang-viet-nam"
                    data-show-chart="true"
                    show-chart="true"
                    show-prices="sjc,pnj,doji,phuquy,btmc,mihong"
                    show-xauusd="true"
                    show-exchange="true"
                  />
                </div>
              </div>
            </div>
          )}

          {/* 3. CRYPTO & DIGITAL ASSETS */}
          {activeType === 'crypto' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-5 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-1">
                  <div className="text-xs font-semibold text-ink-500">{tx({ vi: "Tổng vốn hóa Thị trường", en: "Global Market Cap", zh: "全球总市值" })}</div>
                  <div className="text-2xl font-bold tabular-nums">
                    {formatCompactUsd(bundle.crypto.global?.totalMarketCapUsd || 3240000000000)}
                  </div>
                  <div className="text-xs text-ink-500">
                    BTC.D: <strong>{(bundle.crypto.global?.btcDominance || 57.4).toFixed(1)}%</strong> • ETH.D:{' '}
                    <strong>{(bundle.crypto.global?.ethDominance || 12.6).toFixed(1)}%</strong>
                  </div>
                </div>

                <div className="p-5 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-1">
                  <div className="text-xs font-semibold text-ink-500">{tx({ vi: "Khối lượng GD 24h", en: "24h Global Volume", zh: "24小时全球交易量" })}</div>
                  <div className="text-2xl font-bold tabular-nums">
                    {formatCompactUsd(bundle.crypto.global?.totalVolume24hUsd || 145000000000)}
                  </div>
                  <div className="text-xs text-ink-500">CoinGecko Global Feed</div>
                </div>

                <div className="p-5 rounded-2xl border border-amber-300/60 dark:border-amber-800 bg-amber-50/40 dark:bg-amber-950/20 space-y-1">
                  <div className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                    {tx({ vi: "Chỉ số Tham lam & Sợ hãi", en: "Crypto Fear & Greed Index", zh: "加密货币恐慌与贪婪指数" })}
                  </div>
                  <div className="text-2xl font-bold tabular-nums">
                    {fngLatest?.value ?? 72} / 100
                  </div>
                  <div className="text-xs font-semibold text-amber-700 dark:text-amber-300">
                    {fngLatest?.classification ?? 'Greed'} (Alternative.me)
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <h2 className="font-bold text-sm flex items-center gap-2">
                    <Coins className="w-4 h-4 text-amber-500" />
                    {tx({ vi: "Bảng giá Spot Realtime (Bấm vào mã để đổi biểu đồ)", en: "Real-time Spot Prices (Click row to switch chart)", zh: "实时现货价格（点击行切换图表）" })}
                  </h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead>
                      <tr className="border-b border-paper-200 dark:border-ink-800 text-ink-500">
                        <th className="py-2">{tx({ vi: "Cặp tiền", en: "Pair", zh: "交易对" })}</th>
                        <th className="py-2 text-right">{tx({ vi: "Giá khớp", en: "Last Price", zh: "最新价" })}</th>
                        <th className="py-2 text-right">{tx({ vi: "Quy đổi VNĐ", en: "VND Equiv.", zh: "越南盾等值" })}</th>
                        <th className="py-2 text-right">24h %</th>
                        <th className="py-2 text-right">24h Vol</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-paper-200 dark:divide-ink-800 tabular-nums">
                      {cryptoList.map((t) => {
                        const pos = t.changePercent24h >= 0;
                        const active = selectedCryptoSymbol === t.symbol;
                        return (
                          <tr
                            key={t.symbol}
                            onClick={() => setSelectedCryptoSymbol(t.symbol)}
                            className={`cursor-pointer transition-colors ${active ? 'bg-[#146EBE]/10' : 'hover:bg-paper-100 dark:hover:bg-ink-800/50'}`}
                          >
                            <td className="py-2.5 font-bold">{t.symbol.replace('USDT', '')}/USDT</td>
                            <td className="py-2.5 text-right font-semibold">{formatUsd(t.price, t.price < 5 ? 4 : 2)}</td>
                            <td className="py-2.5 text-right text-ink-600 dark:text-ink-300">{formatVnd(t.price * bundle.forex.usdVnd, isEn)}</td>
                            <td className={`py-2.5 text-right font-bold ${pos ? 'text-emerald-600' : 'text-rose-600'}`}>
                              <span className="inline-flex items-center gap-0.5">
                                {pos ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                                {pos ? '+' : ''}{t.changePercent24h.toFixed(2)}%
                              </span>
                            </td>
                            <td className="py-2.5 text-right text-ink-500">{formatCompactUsd(t.quoteVolume)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 space-y-3">
                <div className="font-bold text-sm">
                  TradingView: BINANCE:{selectedCryptoSymbol}
                </div>
                <iframe
                  title="TradingView Crypto Chart"
                  src={`https://s.tradingview.com/widgetembed/?symbol=BINANCE%3A${selectedCryptoSymbol}&interval=D&theme=light&style=1&locale=${tx({ vi: "vi_VN", en: "en", zh: "zh" })}`}
                  className="w-full h-[460px] rounded-xl border border-paper-200 dark:border-ink-800"
                  loading="lazy"
                />
              </div>
            </div>
          )}

          {/* 4. FOREX & CONVERTER */}
          {activeType === 'forex' && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 space-y-4">
                <h2 className="font-bold text-sm flex items-center gap-2">
                  <ArrowRightLeft className="w-4 h-4 text-editorial-teal" />
                  {tx({ vi: "Máy tính Quy đổi Ngoại tệ Tức thì (Tỷ giá thực tế)", en: "Instant Multi-Currency Converter (Live Rates)", zh: "即时多币种换算器（实时汇率）" })}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end text-xs">
                  <div>
                    <label className="font-semibold block mb-1">{tx({ vi: "Số tiền", en: "Amount", zh: "金额" })}</label>
                    <input
                      type="number"
                      min={0}
                      value={fxAmount}
                      onChange={(e) => setFxAmount(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full px-3 py-2.5 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 tabular-nums font-semibold"
                    />
                  </div>
                  <div>
                    <label className="font-semibold block mb-1">{tx({ vi: "Từ đồng tiền", en: "From Currency", zh: "原币种" })}</label>
                    <select
                      value={fxFrom}
                      onChange={(e) => setFxFrom(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 font-semibold"
                    >
                      {['USD', 'VND', 'EUR', 'GBP', 'JPY', 'SGD', 'AUD', 'CNY', 'KRW'].map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="font-semibold block mb-1">{tx({ vi: "Sang đồng tiền", en: "To Currency", zh: "目标币种" })}</label>
                    <select
                      value={fxTo}
                      onChange={(e) => setFxTo(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 font-semibold"
                    >
                      {['VND', 'USD', 'EUR', 'GBP', 'JPY', 'SGD', 'AUD', 'CNY', 'KRW'].map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-editorial-teal/10 border border-editorial-teal/30 flex items-center justify-between flex-wrap gap-2">
                  <span className="text-xs text-ink-600 dark:text-ink-300">
                    {fxAmount.toLocaleString('en-US')} {fxFrom} =
                  </span>
                  <span className="text-2xl font-bold text-editorial-teal dark:text-emerald-300 tabular-nums">
                    {fxConverted.toLocaleString(tx({ vi: "vi-VN", en: "en-US", zh: "zh-CN" }), { maximumFractionDigits: fxTo === 'VND' ? 0 : 4 })} {fxTo}
                  </span>
                </div>
              </div>

              <div className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <h2 className="font-bold text-sm flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-editorial-teal" />
                    {tx({ vi: "Bảng Tỷ giá Niêm yết Chính thức Vietcombank", en: "Vietcombank Official Exchange Rates", zh: "Vietcombank 官方挂牌汇率" })}
                  </h2>
                  <span className="text-[11px] text-ink-500">{bundle.forex.vcbDate}</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead>
                      <tr className="border-b border-paper-200 dark:border-ink-800 text-ink-500">
                        <th className="py-2">{tx({ vi: "Mã NT", en: "Code", zh: "代码" })}</th>
                        <th className="py-2">{tx({ vi: "Tên ngoại tệ", en: "Currency", zh: "货币" })}</th>
                        <th className="py-2 text-right">{tx({ vi: "Mua tiền mặt", en: "Buy Cash", zh: "现钞买入" })}</th>
                        <th className="py-2 text-right">{tx({ vi: "Mua CK", en: "Buy Transfer", zh: "现汇买入" })}</th>
                        <th className="py-2 text-right">{tx({ vi: "Bán ra", en: "Sell", zh: "卖出" })}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-paper-200 dark:divide-ink-800 tabular-nums">
                      {bundle.forex.vcbRates.slice(0, 14).map((r) => (
                        <tr key={r.code}>
                          <td className="py-2 font-bold text-[#146EBE]">{r.code}</td>
                          <td className="py-2 text-ink-600 dark:text-ink-300">{r.name}</td>
                          <td className="py-2 text-right">{r.buyCash > 0 ? r.buyCash.toLocaleString('en-US') : '—'}</td>
                          <td className="py-2 text-right">{r.buyTransfer > 0 ? r.buyTransfer.toLocaleString('en-US') : '—'}</td>
                          <td className="py-2 text-right font-semibold">{r.sell > 0 ? r.sell.toLocaleString('en-US') : '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 5. INTEREST RATES */}
          {activeType === 'interest_rate' && (() => {
            const getBankM12 = (b: MarketBundle['rates']['banks'][number]) =>
              rateChannel === 'online' && b.online?.m12 ? b.online.m12 : b.m12;
            const topDepositBank = [...bundle.rates.banks].sort((a, b) => getBankM12(b) - getBankM12(a))[0];
            const big4Banks = bundle.rates.banks.filter((b) => b.group === 'Big4');
            const big4Avg12m =
              big4Banks.length > 0
                ? big4Banks.reduce((sum, b) => sum + getBankM12(b), 0) / big4Banks.length
                : 4.7;
            const avgMarket12m =
              bundle.rates.banks.length > 0
                ? bundle.rates.banks.reduce((sum, b) => sum + getBankM12(b), 0) / bundle.rates.banks.length
                : 5.2;
            const filteredBanks =
              bankGroupFilter === 'All'
                ? bundle.rates.banks
                : bundle.rates.banks.filter((b) => b.group === bankGroupFilter);

            return (
              <div className="space-y-6">
                {/* Market Rate Pulse Summary */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 rounded-2xl border border-emerald-300/60 dark:border-emerald-800 bg-emerald-50/40 dark:bg-emerald-950/20 space-y-1">
                    <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      {tx({ vi: "Lãi tiết kiệm 12T cao nhất", en: "Highest 12M Deposit Rate", zh: "最高 12M 存款利率" })}
                    </div>
                    <div className="text-xl font-bold tabular-nums">
                      {topDepositBank ? `${getBankM12(topDepositBank).toFixed(2)}% • ${topDepositBank.bank}` : '—'}
                    </div>
                    <div className="text-[11px] text-ink-500">
                      {rateChannel === 'online'
                        ? tx({ vi: "Kênh gửi Online", en: "Online channel", zh: "线上渠道" })
                        : tx({ vi: "Kênh gửi Tại quầy", en: "Counter channel", zh: "柜台渠道" })}
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-1">
                    <div className="text-xs font-semibold text-ink-500">
                      {tx({ vi: "Trung bình 12T nhóm Big4", en: "Big4 Average 12M Base", zh: "Big4 12M 基准均值" })}
                    </div>
                    <div className="text-xl font-bold tabular-nums text-[#146EBE] dark:text-sky-400">
                      {big4Avg12m.toFixed(2)}%/yr
                    </div>
                    <div className="text-[11px] text-ink-500">
                      {tx({ vi: "Mốc cơ sở vay mua nhà lãi thấp", en: "Low-cost mortgage benchmark", zh: "低成本房贷基准" })}
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-1">
                    <div className="text-xs font-semibold text-ink-500">
                      {tx({ vi: "Lãi vay thả nổi dự kiến (+3.5%)", en: "Est. Floating Loan Rate (+3.5%)", zh: "预计浮动贷款利率 (+3.5%)" })}
                    </div>
                    <div className="text-xl font-bold tabular-nums text-amber-600 dark:text-amber-400">
                      {(big4Avg12m + 3.5).toFixed(2)}% – {(avgMarket12m + 3.5).toFixed(2)}%
                    </div>
                    <div className="text-[11px] text-ink-500">
                      {tx({ vi: "Biên tham chiếu Big4 → TMCP", en: "Big4 vs Commercial Bank range", zh: "Big4 与商业银行区间" })}
                    </div>
                  </div>
                </div>

                {/* Interactive Loan Decision & Stress-Test Simulator */}
                <LoanDecisionSimulator
                  banks={bundle.rates.banks}
                  rateChannel={rateChannel}
                  selectedBankName={selectedLoanBank}
                  onSelectBankName={setSelectedLoanBank}
                  isEn={isEn}
                />

                {/* Full 30+ Bank Deposit & Reference Loan Table */}
                <div className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 space-y-4">
                  <div className="flex items-center justify-between flex-wrap gap-3">
                    <div className="space-y-1">
                      <h2 className="font-bold text-sm flex items-center gap-2">
                        <Landmark className="w-4 h-4 text-emerald-600" />
                        {isEn
                          ? `Vietnam Commercial Bank Deposit Rates (%/year) — ${bundle.rates.banks.length} Banks`
                          : `Bảng Lãi suất Tiết kiệm ${bundle.rates.banks.length} Ngân hàng Việt Nam (%/năm)`}
                      </h2>
                      <div className="text-[11px] text-ink-500">
                        {bundle.rates.source}
                        {bundle.rates.sourceDate ? ` • ${tx({ vi: "Cập nhật", en: "Updated", zh: "已更新" })} ${bundle.rates.sourceDate}` : ''}
                        {' • '}
                        {tx({ vi: "Bấm vào ngân hàng bất kỳ để nạp vào Bộ Mô phỏng Vay & Máy tính Lãi kép", en: "Click any bank row to sync with Loan Simulator & Compound Calculator", zh: "点击任意银行行同步至贷款模拟器与复利计算器" })}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <div className="inline-flex rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-800 p-0.5 text-xs font-semibold">
                        {(['All', 'Big4', 'TMCP'] as const).map((grp) => (
                          <button
                            key={grp}
                            type="button"
                            onClick={() => setBankGroupFilter(grp)}
                            className={`px-2.5 py-1.5 rounded-lg transition-colors ${
                              bankGroupFilter === grp
                                ? 'bg-[#146EBE] text-white shadow-sm'
                                : 'text-ink-600 dark:text-ink-300 hover:text-ink-900 dark:hover:text-white'
                            }`}
                          >
                            {grp === 'All' ? (tx({ vi: "Tất cả", en: "All", zh: "全部" })) : grp}
                          </button>
                        ))}
                      </div>

                      <div className="inline-flex rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-800 p-0.5 text-xs font-semibold">
                        <button
                          type="button"
                          onClick={() => setRateChannel('counter')}
                          className={`px-3 py-1.5 rounded-lg transition-colors ${
                            rateChannel === 'counter'
                              ? 'bg-emerald-600 text-white shadow-sm'
                              : 'text-ink-600 dark:text-ink-300 hover:text-ink-900 dark:hover:text-white'
                          }`}
                        >
                          {tx({ vi: "Tại quầy", en: "At Counter", zh: "柜台" })}
                        </button>
                        <button
                          type="button"
                          onClick={() => setRateChannel('online')}
                          className={`px-3 py-1.5 rounded-lg transition-colors ${
                            rateChannel === 'online'
                              ? 'bg-emerald-600 text-white shadow-sm'
                              : 'text-ink-600 dark:text-ink-300 hover:text-ink-900 dark:hover:text-white'
                          }`}
                        >
                          {tx({ vi: "Gửi Online", en: "Online", zh: "线上" })}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead>
                        <tr className="border-b border-paper-200 dark:border-ink-800 text-ink-500">
                          <th className="py-2 pr-3">{tx({ vi: "Ngân hàng", en: "Bank", zh: "银行" })}</th>
                          <th className="py-2 pr-2">{tx({ vi: "Nhóm", en: "Group", zh: "组别" })}</th>
                          <th className="py-2 text-right">1M</th>
                          <th className="py-2 text-right">3M</th>
                          <th className="py-2 text-right">6M</th>
                          <th className="py-2 text-right">12M</th>
                          <th className="py-2 text-right">18M</th>
                          <th className="py-2 text-right">24M</th>
                          <th className="py-2 text-right">36M</th>
                          <th className="py-2 pl-3 text-right">{tx({ vi: "Vay TB", en: "Avg Loan", zh: "平均贷款" })}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-paper-200 dark:divide-ink-800 tabular-nums">
                        {filteredBanks.map((b) => {
                          const rowRates = rateChannel === 'online' && b.online ? b.online : b;
                          const fmtRate = (v?: number) => (typeof v === 'number' && v > 0 ? `${v.toFixed(2)}%` : '—');
                          const isSelected = b.bank === selectedLoanBank;
                          return (
                            <tr
                              key={b.bank}
                              onClick={() => {
                                setAnnualRate(rowRates.m12 || b.m12);
                                setSelectedLoanBank(b.bank);
                              }}
                              className={`cursor-pointer transition-colors ${
                                isSelected
                                  ? 'bg-emerald-50/80 dark:bg-emerald-950/30'
                                  : 'hover:bg-paper-100 dark:hover:bg-ink-800/50'
                              }`}
                            >
                              <td className="py-2.5 pr-3 font-bold whitespace-nowrap">
                                {b.bank}
                                {isSelected && (
                                  <span className="ml-1.5 text-[10px] px-1.5 py-0.5 rounded bg-emerald-600 text-white font-semibold">
                                    {tx({ vi: "Đang chọn", en: "Active", zh: "当前选中" })}
                                  </span>
                                )}
                              </td>
                              <td className="py-2.5 pr-2 text-ink-500">{b.group}</td>
                              <td className="py-2.5 text-right">{fmtRate(rowRates.m1)}</td>
                              <td className="py-2.5 text-right">{fmtRate(rowRates.m3)}</td>
                              <td className="py-2.5 text-right">{fmtRate(rowRates.m6)}</td>
                              <td className="py-2.5 text-right font-bold text-emerald-600">{fmtRate(rowRates.m12)}</td>
                              <td className="py-2.5 text-right">{fmtRate(rowRates.m18)}</td>
                              <td className="py-2.5 text-right">{fmtRate(rowRates.m24)}</td>
                              <td className="py-2.5 text-right">{fmtRate(rowRates.m36)}</td>
                              <td className="py-2.5 pl-3 text-right text-amber-600 font-semibold">
                                {typeof b.loanAvg === 'number' ? `${b.loanAvg.toFixed(2)}%` : '—'}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* 6. STOCK MARKET */}
          {activeType === 'stock' && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-bold text-sm">
                    <TrendingUp className="w-4 h-4 text-editorial-teal" />
                    {tx({ vi: "Biểu đồ Chỉ số Chứng khoán Việt Nam (VN-Index • VN30 • HNX)", en: "Vietnam Stock Market Indices (VN-Index • VN30 • HNX)", zh: "越南股市指数 (VN-Index • VN30 • HNX)" })}
                  </div>
                  <span className="text-[11px] font-medium text-ink-500">Simplize Live</span>
                </div>
                <SimplizeChartWidget
                  title="Simplize Vietnam Stock Indices Chart"
                  tickers={SIMPLIZE_VN_INDICES}
                  chartType="line"
                  chartHeight={270}
                  showFi={false}
                  className="w-full h-[450px] rounded-xl border border-paper-200 dark:border-ink-800"
                />
              </div>

              <div className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-bold text-sm">
                    <Activity className="w-4 h-4 text-editorial-teal" />
                    {tx({ vi: "Cổ phiếu Tiêu biểu & Chỉ số Tài chính (FPT, VCB, HPG, SSI, MWG)", en: "Top Vietnam Blue-chip Stocks & Fundamentals (FPT, VCB, HPG, SSI, MWG)", zh: "越南蓝筹股与基本面 (FPT, VCB, HPG, SSI, MWG)" })}
                  </div>
                  <span className="text-[11px] font-medium text-ink-500">Simplize Live</span>
                </div>
                <SimplizeChartWidget
                  title="Simplize Vietnam Blue-chip Stocks Chart"
                  tickers={SIMPLIZE_VN30_STOCKS}
                  chartType="candle"
                  chartHeight={240}
                  showFi={true}
                  className="w-full h-[530px] rounded-xl border border-paper-200 dark:border-ink-800"
                />
              </div>

              <div className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 space-y-3">
                <div className="flex items-center gap-2 font-bold text-sm">
                  <Globe2 className="w-4 h-4 text-[#146EBE]" />
                  {tx({ vi: "Chỉ số Chứng khoán Mỹ (S&P 500)", en: "US Equities Benchmark (S&P 500)", zh: "美股基准 (S&P 500)" })}
                </div>
                <iframe
                  title="TradingView SPX Chart"
                  src={`https://s.tradingview.com/widgetembed/?symbol=FOREXCOM%3ASPXUSD&interval=D&theme=light&style=1&locale=${tx({ vi: "vi_VN", en: "en", zh: "zh" })}`}
                  className="w-full h-[380px] rounded-xl border border-paper-200 dark:border-ink-800"
                  loading="lazy"
                />
              </div>
            </div>
          )}

          {/* 7. COMMODITIES & VIETNAM MACRO (WORLD BANK) */}
          {activeType === 'macro' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {[
                  { key: 'gdpGrowth', labelVi: 'Tăng trưởng GDP Việt Nam', labelEn: 'Vietnam GDP Growth' },
                  { key: 'cpiInflation', labelVi: 'Lạm phát CPI', labelEn: 'CPI Inflation' },
                  { key: 'gdpPerCapita', labelVi: 'GDP Bình quân đầu người', labelEn: 'GDP Per Capita' },
                  { key: 'fdiInflowPctGdp', labelVi: 'Dòng vốn FDI ròng (% GDP)', labelEn: 'Net FDI Inflow (% GDP)' },
                  { key: 'exportsPctGdp', labelVi: 'Xuất khẩu (% GDP)', labelEn: 'Exports (% of GDP)' },
                ].map((item) => {
                  const ind = bundle.macro.indicators[item.key];
                  return (
                    <div key={item.key} className="p-5 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-1.5">
                      <div className="text-xs font-semibold text-ink-500">{isEn ? item.labelEn : item.labelVi}</div>
                      <div className="text-2xl font-bold tabular-nums text-[#146EBE] dark:text-sky-400">
                        {ind?.latest ? `${ind.latest.value.toLocaleString('en-US')} ${ind.unit}` : '—'}
                      </div>
                      <div className="text-[11px] text-ink-500">
                        {ind?.latest ? `${tx({ vi: "Năm", en: "Year", zh: "年份" })} ${ind.latest.year} • World Bank` : 'World Bank API'}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 space-y-3">
                <div className="flex items-center gap-2 font-bold text-sm">
                  <Globe2 className="w-4 h-4 text-purple-600" />
                  {tx({ vi: "Biểu đồ Giá Dầu thô Brent Quốc tế (UKOIL)", en: "Global Crude Oil Benchmark (Brent / UKOIL)", zh: "全球原油基准 (Brent / UKOIL)" })}
                </div>
                <iframe
                  title="TradingView Brent Crude Chart"
                  src={`https://s.tradingview.com/widgetembed/?symbol=TVC%3AUKOIL&interval=D&theme=light&style=1&locale=${tx({ vi: "vi_VN", en: "en", zh: "zh" })}`}
                  className="w-full h-[420px] rounded-xl border border-paper-200 dark:border-ink-800"
                  loading="lazy"
                />
              </div>
            </div>
          )}

          {/* 8. GLOBAL ON-CHAIN DEFI (CROSS-CHAIN TVL & PROTOCOLS) */}
          {activeType === 'defi' && (() => {
            const protocols =
              Array.isArray(bundle.defi.topProtocols) && bundle.defi.topProtocols.length > 0
                ? bundle.defi.topProtocols
                : FALLBACK_MARKET_BUNDLE.defi.topProtocols;
            const filteredProtocols =
              defiChainFilter === 'All'
                ? protocols
                : protocols.filter(
                    (p) => p.chain === defiChainFilter || (p.chains || []).includes(defiChainFilter),
                  );
            return (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-5 rounded-2xl border border-sky-300/60 dark:border-sky-800 bg-sky-50/40 dark:bg-sky-950/20 space-y-1">
                    <div className="text-xs font-semibold text-sky-700 dark:text-sky-400">
                      {tx({ vi: "Tổng giá trị khóa DeFi Toàn cầu (Đa chuỗi)", en: "Global DeFi Total Value Locked (All Chains)", zh: "全球 DeFi 总锁仓量 (全链)" })}
                    </div>
                    <div className="text-2xl font-bold tabular-nums">{formatCompactUsd(bundle.defi.totalDefiTvlUsd || 0)}</div>
                    <div className="text-xs text-ink-500">DeFiLlama Real-time Multi-Chain Feed</div>
                  </div>
                  <div className="p-5 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-1">
                    <div className="text-xs font-semibold text-ink-500">
                      {tx({ vi: "Hệ sinh thái DeFi dẫn đầu", en: "Leading DeFi Chain", zh: "领先 DeFi 链" })}
                    </div>
                    <div className="text-2xl font-bold tabular-nums">
                      {bundle.defi.topChains[0]?.name || 'Ethereum'} • {formatCompactUsd(bundle.defi.topChains[0]?.tvl || 0)}
                    </div>
                    <div className="text-xs text-ink-500">Liquid Staking • Lending • DEX • Restaking</div>
                  </div>
                </div>

                <div className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 space-y-3">
                  <h2 className="font-bold text-sm">{tx({ vi: "Xếp hạng Blockchain theo Tổng TVL", en: "Top Blockchains by DeFi TVL", zh: "按 DeFi TVL 排名区块链" })}</h2>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    {bundle.defi.topChains.slice(0, 8).map((c) => (
                      <div key={c.name} className="p-3 rounded-xl border border-paper-200 dark:border-ink-800 bg-paper-100/60 dark:bg-ink-950">
                        <div className="font-bold">{c.name}</div>
                        <div className="text-editorial-teal font-semibold tabular-nums">{formatCompactUsd(c.tvl)}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-bold text-sm flex items-center gap-2">
                      <Layers className="w-4 h-4 text-sky-600" />
                      {tx({ vi: "Top Giao thức DeFi Toàn cầu (TVL)", en: "Top Global DeFi Protocols (Live TVL)", zh: "全球顶尖 DeFi 协议 (实时 TVL)" })}
                    </h2>
                    <div className="flex flex-wrap gap-1.5 text-[11px]">
                      {['All', 'Ethereum', 'Solana', 'Base', 'Arbitrum', 'Cardano'].map((chain) => (
                        <button
                          key={chain}
                          type="button"
                          onClick={() => setDefiChainFilter(chain)}
                          className={`px-2.5 py-1 rounded-lg font-bold border transition-colors ${
                            defiChainFilter === chain
                              ? 'bg-[#146EBE] text-white border-[#146EBE]'
                              : 'border-paper-300 dark:border-ink-700 text-ink-600 dark:text-ink-300 hover:border-[#146EBE]'
                          }`}
                        >
                          {chain === 'All' ? (tx({ vi: "Tất cả", en: "All Chains", zh: "全部链" })) : chain}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead>
                        <tr className="border-b border-paper-200 dark:border-ink-800 text-ink-500">
                          <th className="py-2">{tx({ vi: "Giao thức", en: "Protocol", zh: "协议" })}</th>
                          <th className="py-2">{tx({ vi: "Mạng chính", en: "Chain", zh: "链" })}</th>
                          <th className="py-2">{tx({ vi: "Phân loại", en: "Category", zh: "分类" })}</th>
                          <th className="py-2 text-right">TVL (USD)</th>
                          <th className="py-2 text-right">1D %</th>
                          <th className="py-2 text-right">7D %</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-paper-200 dark:divide-ink-800 tabular-nums">
                        {filteredProtocols.map((p) => (
                          <tr key={p.name}>
                            <td className="py-2.5 font-bold">{p.name}</td>
                            <td className="py-2.5 text-[#146EBE] font-semibold">{p.chain}</td>
                            <td className="py-2.5 text-ink-500">{p.category}</td>
                            <td className="py-2.5 text-right font-semibold">{formatCompactUsd(p.tvl)}</td>
                            <td className={`py-2.5 text-right font-semibold ${p.change1d >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                              {p.change1d >= 0 ? '+' : ''}{p.change1d.toFixed(2)}%
                            </td>
                            <td className={`py-2.5 text-right font-semibold ${p.change7d >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                              {p.change7d >= 0 ? '+' : ''}{p.change7d.toFixed(2)}%
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            );
          })()}
          </section>

          <MarketSidebarWidgets
            activeType={activeType}
            bundle={bundle}
            selectedCryptoSymbol={selectedCryptoSymbol}
            selectedLoanBank={selectedLoanBank}
            rateChannel={rateChannel}
            principal={principal}
            setPrincipal={setPrincipal}
            annualRate={annualRate}
            years={years}
            setYears={setYears}
            isEn={isEn}
          />
        </div>
      )}
    </div>
  );
};
