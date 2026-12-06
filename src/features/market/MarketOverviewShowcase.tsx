import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  ArrowRightLeft,
  BarChart3,
  Coins,
  Compass,
  DollarSign,
  Flame,
  Globe2,
  Landmark,
  Layers,
  PieChart,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import {
  FALLBACK_MARKET_BUNDLE,
  MARKET_MENU_ITEMS,
  localizeGoldProductName,
  type BankRateItem,
  type MarketBundle,
} from './marketFeedService.ts';
import { simulateLoanSchedule } from './loanDecisionEngine.ts';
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

const CHAIN_BAR_COLORS = [
  '#146EBE',
  '#0D9488',
  '#D97706',
  '#7C3AED',
  '#0284C7',
  '#059669',
  '#6B7280',
];

function formatUsd(val: number, decimals = 2): string {
  if (!Number.isFinite(val)) return '$0.00';
  return `$${val.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

function formatCompactUsd(val: number): string {
  if (!Number.isFinite(val) || val <= 0) return '$0';
  if (val >= 1e12) return `$${(val / 1e12).toFixed(2)}T`;
  if (val >= 1e9) return `$${(val / 1e9).toFixed(2)}B`;
  if (val >= 1e6) return `$${(val / 1e6).toFixed(1)}M`;
  return `$${Math.round(val).toLocaleString('en-US')}`;
}

function formatVnd(val: number, _isEn: boolean): string {
  if (!Number.isFinite(val)) return tx({ vi: "0 ₫", en: "0 VND", zh: "0 越南盾" });
  return `${Math.round(val).toLocaleString(tx({ vi: "vi-VN", en: "en-US", zh: "zh-CN" }))} ${tx({ vi: "₫", en: "VND", zh: "CNY" })}`;
}

function formatCompactVnd(val: number, isEn: boolean): string {
  if (!Number.isFinite(val) || val === 0) return tx({ vi: "0 ₫", en: "0 VND", zh: "0 越南盾" });
  const sign = val < 0 ? '-' : '';
  const abs = Math.abs(val);
  if (abs >= 1_000_000_000) {
    return `${sign}${(abs / 1_000_000_000).toFixed(2)} ${tx({ vi: "tỷ ₫", en: "B VND", zh: "十亿越南盾" })}`;
  }
  if (abs >= 1_000_000) {
    return `${sign}${(abs / 1_000_000).toFixed(2)} ${tx({ vi: "tr ₫", en: "M VND", zh: "百万越南盾" })}`;
  }
  return `${sign}${formatVnd(abs, isEn)}`;
}

interface MarketOverviewShowcaseProps {
  bundle: MarketBundle;
  wsLive: boolean;
  isEn: boolean;
}

export const MarketOverviewShowcase: React.FC<MarketOverviewShowcaseProps> = ({
  bundle,
  wsLive,
  isEn,
}) => {
  // 1. Gold quick quantity preview (in taels / luong)
  const [goldTaels, setGoldTaels] = useState<number>(1);

  // 2. Stock Simplize mode switcher
  const [stockTab, setStockTab] = useState<'indices' | 'bluechips'>('indices');

  // 3. Cross-asset portfolio allocator
  const [allocCapital, setAllocCapital] = useState<number>(100_000_000);
  const [riskProfile, setRiskProfile] = useState<'safe' | 'balanced' | 'growth'>('balanced');

  // 4. Bank rates & quick mortgage preview
  const [rateChannel, setRateChannel] = useState<'counter' | 'online'>('online');
  const [selectedBankName, setSelectedBankName] = useState<string>('Vietcombank');
  const [quickLoanVnd, setQuickLoanVnd] = useState<number>(1_500_000_000);

  // 5. Instant FX converter
  const [fxAmount, setFxAmount] = useState<number>(1000);
  const [fxFrom, setFxFrom] = useState<string>('USD');
  const [fxTo, setFxTo] = useState<string>('VND');

  // Derived: Crypto list & sentiment
  const cryptoList = useMemo(() => {
    const order = ['BTCUSDT', 'ETHUSDT', 'ADAUSDT', 'SOLUSDT', 'BNBUSDT', 'XRPUSDT'];
    return order
      .map((sym) => bundle.crypto.tickers[sym] || FALLBACK_MARKET_BUNDLE.crypto.tickers[sym])
      .filter((t): t is NonNullable<typeof t> => Boolean(t));
  }, [bundle.crypto.tickers]);

  const fngSeries = useMemo(() => {
    const raw = bundle.crypto.fearAndGreed;
    return Array.isArray(raw) && raw.length > 0 ? raw.slice(0, 7) : FALLBACK_MARKET_BUNDLE.crypto.fearAndGreed;
  }, [bundle.crypto.fearAndGreed]);
  const fngLatest = fngSeries[0];

  // Derived: Gold spread & domestic items
  const goldSummary = useMemo(() => {
    const items =
      Array.isArray(bundle.gold.vnGoldItems) && bundle.gold.vnGoldItems.length > 0
        ? bundle.gold.vnGoldItems
        : FALLBACK_MARKET_BUNDLE.gold.vnGoldItems;
    const worldTael = bundle.gold.globalVndPerTael || 81_470_000;
    const sjcSell = bundle.gold.sjcReferenceSellVnd || items[0]?.sellVnd || 85_200_000;
    const sjcBuy = items[0]?.buyVnd || Math.round(sjcSell * 0.9765);
    const spreadVnd = sjcSell - worldTael;
    const spreadPct = worldTael > 0 ? (spreadVnd / worldTael) * 100 : 0;
    const buySellGapPerTael = Math.max(0, sjcSell - sjcBuy);
    return {
      items: items.slice(0, 3),
      worldTael,
      sjcSell,
      sjcBuy,
      spreadVnd,
      spreadPct,
      purchaseCost: sjcSell * goldTaels,
      breakevenGap: buySellGapPerTael * goldTaels,
      breakevenPct: sjcBuy > 0 ? (buySellGapPerTael / sjcBuy) * 100 : 0,
    };
  }, [bundle.gold, goldTaels]);

  // Derived: Banking rates & quick loan calculation
  const bankShowcase = useMemo(() => {
    const banks =
      Array.isArray(bundle.rates.banks) && bundle.rates.banks.length > 0
        ? bundle.rates.banks
        : FALLBACK_MARKET_BUNDLE.rates.banks;

    const getM12 = (b: BankRateItem) =>
      rateChannel === 'online' && b.online?.m12 && b.online.m12 > 0 ? b.online.m12 : b.m12;
    const getM6 = (b: BankRateItem) =>
      rateChannel === 'online' && b.online?.m6 && b.online.m6 > 0 ? b.online.m6 : b.m6;
    const getM24 = (b: BankRateItem) =>
      rateChannel === 'online' && b.online?.m24 && b.online.m24 > 0 ? b.online.m24 : b.m24;

    const sortedByM12 = [...banks].sort((a, b) => getM12(b) - getM12(a));
    const topDepositBank = sortedByM12[0];
    const big4 = banks.filter((b) => b.group === 'Big4');
    const big4Avg12m =
      big4.length > 0 ? big4.reduce((s, b) => s + getM12(b), 0) / big4.length : 4.7;

    // Pick 2 representative Big4 + top 4 TMCP by 12M yield
    const featuredBig4 = big4.slice(0, 2);
    const featuredTmcp = sortedByM12.filter((b) => b.group !== 'Big4').slice(0, 4);
    const curatedBanks = [...featuredBig4, ...featuredTmcp];

    const activeBank =
      banks.find((b) => b.bank === selectedBankName) || featuredBig4[0] || banks[0];
    const base12m = activeBank ? getM12(activeBank) : 4.7;
    const floatingRate = Number((base12m + 3.5).toFixed(2));
    const promoRate = activeBank?.group === 'Big4' ? 6.5 : 7.2;

    const sim = simulateLoanSchedule({
      principal: quickLoanVnd,
      termMonths: 240, // 20 years standard mortgage horizon
      promoMonths: 12,
      promoRateAnnual: promoRate,
      floatingRateAnnual: floatingRate,
      method: 'declining',
    });

    const cpiVal = bundle.macro.indicators.cpiInflation?.latest?.value ?? 3.63;
    const topRealYield = (topDepositBank ? getM12(topDepositBank) : 5.5) - cpiVal;
    const safeIncomeNeeded = Math.round(sim.firstFloatingPayment / 0.4);

    return {
      totalCount: banks.length,
      topDepositBank,
      topM12: topDepositBank ? getM12(topDepositBank) : 5.5,
      big4Avg12m,
      topRealYield,
      curatedBanks,
      activeBank,
      promoRate,
      floatingRate,
      sim,
      safeIncomeNeeded,
      getM6,
      getM12,
      getM24,
    };
  }, [bundle.rates.banks, bundle.macro.indicators, rateChannel, selectedBankName, quickLoanVnd]);

  // Derived: FX Converter & VCB top currencies
  const fxConverted = useMemo(() => {
    const rates = bundle.forex.crossUsd || { USD: 1, VND: bundle.forex.usdVnd || 25450 };
    const vndFallback = bundle.forex.usdVnd || 25450;
    const fromRate = fxFrom === 'USD' ? 1 : rates[fxFrom] || (fxFrom === 'VND' ? vndFallback : 1);
    const toRate = fxTo === 'USD' ? 1 : rates[fxTo] || (fxTo === 'VND' ? vndFallback : 1);
    if (!fromRate || !toRate) return 0;
    return (fxAmount / fromRate) * toRate;
  }, [bundle.forex, fxAmount, fxFrom, fxTo]);

  const topVcbRates = useMemo(() => {
    const list =
      Array.isArray(bundle.forex.vcbRates) && bundle.forex.vcbRates.length > 0
        ? bundle.forex.vcbRates
        : FALLBACK_MARKET_BUNDLE.forex.vcbRates;
    const priority = ['USD', 'EUR', 'GBP', 'JPY', 'SGD', 'AUD'];
    const map = new Map(list.map((r) => [r.code, r]));
    const picked = priority.map((c) => map.get(c)).filter((r): r is NonNullable<typeof r> => Boolean(r));
    return picked.length > 0 ? picked : list.slice(0, 6);
  }, [bundle.forex.vcbRates]);

  // Derived: DeFi chain dominance & top protocols
  const defiShowcase = useMemo(() => {
    const totalTvl = bundle.defi.totalDefiTvlUsd || FALLBACK_MARKET_BUNDLE.defi.totalDefiTvlUsd;
    const chains =
      Array.isArray(bundle.defi.topChains) && bundle.defi.topChains.length > 0
        ? bundle.defi.topChains
        : FALLBACK_MARKET_BUNDLE.defi.topChains;
    const protocols =
      Array.isArray(bundle.defi.topProtocols) && bundle.defi.topProtocols.length > 0
        ? bundle.defi.topProtocols
        : FALLBACK_MARKET_BUNDLE.defi.topProtocols;

    const top6 = chains.slice(0, 6);
    const top6Sum = top6.reduce((s, c) => s + (c.tvl || 0), 0);
    const othersTvl = Math.max(0, totalTvl - top6Sum);
    const segments = [
      ...top6.map((c, idx) => ({
        name: c.name,
        tvl: c.tvl,
        pct: totalTvl > 0 ? (c.tvl / totalTvl) * 100 : 0,
        color: CHAIN_BAR_COLORS[idx % CHAIN_BAR_COLORS.length],
      })),
      ...(othersTvl > 0
        ? [
            {
              name: tx({ vi: "Chuỗi khác", en: "Other Chains", zh: "其他链" }),
              tvl: othersTvl,
              pct: totalTvl > 0 ? (othersTvl / totalTvl) * 100 : 0,
              color: CHAIN_BAR_COLORS[6],
            },
          ]
        : []),
    ];

    const cardanoChain = chains.find((c) => c.name.toLowerCase() === 'cardano');
    return {
      totalTvl,
      segments,
      topProtocols: protocols.slice(0, 5),
      cardanoTvl: cardanoChain?.tvl || 485_000_000,
    };
  }, [bundle.defi, isEn]);

  // Derived: Macro World Bank items + 5-year purchasing power
  const macroShowcase = useMemo(() => {
    const specs = [
      { key: 'gdpGrowth', vi: 'Tăng trưởng GDP', en: 'Vietnam GDP Growth', accent: 'text-[#146EBE] dark:text-sky-400' },
      { key: 'cpiInflation', vi: 'Lạm phát CPI', en: 'CPI Inflation', accent: 'text-amber-600 dark:text-amber-400' },
      { key: 'gdpPerCapita', vi: 'GDP Bình quân/người', en: 'GDP Per Capita', accent: 'text-emerald-600 dark:text-emerald-400' },
      { key: 'fdiInflowPctGdp', vi: 'FDI ròng (% GDP)', en: 'Net FDI (% GDP)', accent: 'text-purple-600 dark:text-purple-400' },
      { key: 'exportsPctGdp', vi: 'Xuất khẩu (% GDP)', en: 'Exports (% GDP)', accent: 'text-editorial-teal dark:text-teal-300' },
    ];
    const items = specs.map((sp) => {
      const ind = bundle.macro.indicators[sp.key] || FALLBACK_MARKET_BUNDLE.macro.indicators[sp.key];
      const chronological = [...(ind?.series || [])].slice(0, 4).reverse();
      const maxAbs = Math.max(1, ...chronological.map((pt) => Math.abs(pt.value)));
      return {
        ...sp,
        unit: ind?.unit || '%',
        latest: ind?.latest || null,
        series: chronological,
        maxAbs,
      };
    });

    const cpi = bundle.macro.indicators.cpiInflation?.latest?.value ?? 3.63;
    const sampleCash = 100_000_000;
    const real5Y = Math.round(sampleCash / Math.pow(1 + cpi / 100, 5));
    const eroded5Y = sampleCash - real5Y;

    return { items, cpi, sampleCash, real5Y, eroded5Y };
  }, [bundle.macro.indicators]);

  // Derived: Cross-Asset Allocation breakdown with live unit conversions
  const allocationRows = useMemo(() => {
    const btcVnd = (bundle.crypto.tickers.BTCUSDT?.price || 94200) * (bundle.forex.usdVnd || 25450);
    const goldChiVnd = (goldSummary.sjcSell || 85200000) / 10;
    const best12m = bankShowcase.topM12 || 5.5;

    const weights =
      riskProfile === 'safe'
        ? { deposit: 50, gold: 25, stock: 15, crypto: 10 }
        : riskProfile === 'balanced'
          ? { deposit: 30, gold: 20, stock: 35, crypto: 15 }
          : { deposit: 10, gold: 15, stock: 45, crypto: 30 };

    const depAmt = (allocCapital * weights.deposit) / 100;
    const goldAmt = (allocCapital * weights.gold) / 100;
    const stockAmt = (allocCapital * weights.stock) / 100;
    const cryptoAmt = (allocCapital * weights.crypto) / 100;

    return [
      {
        id: 'deposit',
        to: '/lai-suat-ngan-hang/',
        pct: weights.deposit,
        barColor: '#059669',
        textColor: 'text-emerald-600 dark:text-emerald-400',
        labelVi: 'Tiết kiệm Ngân hàng (12T)',
        labelEn: 'Bank Term Deposit (12M)',
        amount: depAmt,
        hintVi: `Lãi ước tính ~${formatCompactVnd((depAmt * best12m) / 100, false)}/năm (${best12m.toFixed(2)}%)`,
        hintEn: `Est. yield ~${formatCompactVnd((depAmt * best12m) / 100, true)}/yr (${best12m.toFixed(2)}%)`,
      },
      {
        id: 'stock',
        to: '/gia-chung-khoan/',
        pct: weights.stock,
        barColor: '#146EBE',
        textColor: 'text-[#146EBE] dark:text-sky-400',
        labelVi: 'Cổ phiếu VN30 / Chứng chỉ ETF',
        labelEn: 'VN30 Equities / Index ETFs',
        amount: stockAmt,
        hintVi: `≈ ${Math.round(stockAmt / 25400).toLocaleString('vi-VN')} CCQ ETF tham chiếu`,
        hintEn: `≈ ${Math.round(stockAmt / 25400).toLocaleString('en-US')} ref. ETF units`,
      },
      {
        id: 'gold',
        to: '/gia-vang/',
        pct: weights.gold,
        barColor: '#D97706',
        textColor: 'text-amber-600 dark:text-amber-400',
        labelVi: 'Vàng vật chất (SJC / Nhẫn 9999)',
        labelEn: 'Physical Gold (SJC / 9999 Ring)',
        amount: goldAmt,
        hintVi: `≈ ${(goldAmt / goldChiVnd).toFixed(1)} chỉ vàng 9999`,
        hintEn: `≈ ${(goldAmt / goldChiVnd).toFixed(1)} mace (0.1 tael) gold`,
      },
      {
        id: 'crypto',
        to: '/gia-crypto/',
        pct: weights.crypto,
        barColor: '#7C3AED',
        textColor: 'text-purple-600 dark:text-purple-400',
        labelVi: 'Tài sản số (BTC / ETH / ADA)',
        labelEn: 'Digital Assets (BTC / ETH / ADA)',
        amount: cryptoAmt,
        hintVi: `≈ ${formatUsd(cryptoAmt / (bundle.forex.usdVnd || 25450), 0)} (${(cryptoAmt / btcVnd).toFixed(4)} BTC)`,
        hintEn: `≈ ${formatUsd(cryptoAmt / (bundle.forex.usdVnd || 25450), 0)} (${(cryptoAmt / btcVnd).toFixed(4)} BTC)`,
      },
    ];
  }, [allocCapital, riskProfile, bundle.crypto.tickers, bundle.forex.usdVnd, goldSummary.sjcSell, bankShowcase.topM12]);

  // Directory cards for all 7 child subpages + Prediction Market
  const subpageDirectory = useMemo(() => {
    const highlightMap: Record<string, { badgeVi: string; badgeEn: string; toolVi: string; toolEn: string; ctaVi: string; ctaEn: string }> = {
      gold: {
        badgeVi: 'Kim loại quý',
        badgeEn: 'Precious Metals',
        toolVi: 'Biểu đồ SJC 7–365 ngày, bảng giá 6 thương hiệu & tính hòa vốn mua vàng',
        toolEn: '7D–365D SJC chart, 6 domestic gold boards & buy-sell breakeven calculator',
        ctaVi: 'Vào trang Giá Vàng',
        ctaEn: 'Explore Gold Hub',
      },
      crypto: {
        badgeVi: 'WebSocket 24/7',
        badgeEn: '24/7 WebSocket',
        toolVi: 'Biểu đồ nến TradingView, vốn hóa toàn cầu, Fear & Greed & tính R:R cắt lỗ',
        toolEn: 'TradingView candles, global cap, Fear & Greed & position R:R sizer',
        ctaVi: 'Vào trang Giá Crypto',
        ctaEn: 'Explore Crypto Hub',
      },
      forex: {
        badgeVi: 'Ngoại hối & VCB',
        badgeEn: 'FX & VCB Board',
        toolVi: 'Bảng tỷ giá Vietcombank 14+ ngoại tệ, quy đổi tức thì & tính phí thẻ quốc tế',
        toolEn: '14+ Vietcombank FX rates, live converter & cross-border card fee estimator',
        ctaVi: 'Vào trang Tỷ giá FX',
        ctaEn: 'Explore FX Rates',
      },
      stock: {
        badgeVi: 'Cổ phiếu & Chỉ số',
        badgeEn: 'Equities & Indices',
        toolVi: 'Biểu đồ VN-Index, cổ phiếu VN30 kèm P/E, P/B, EPS, S&P 500 & tính tích sản DCA',
        toolEn: 'VN-Index, VN30 fundamentals (P/E, P/B, EPS), S&P 500 & monthly DCA planner',
        ctaVi: 'Vào trang Chứng khoán',
        ctaEn: 'Explore Equities',
      },
      interest_rate: {
        badgeVi: '30+ Ngân hàng',
        badgeEn: '30+ VN Banks',
        toolVi: 'Bảng lãi suất Online/Tại quầy 30+ ngân hàng, chấm điểm DTI & Stress-Test vay mua nhà',
        toolEn: '30+ bank Online/Counter deposit rates, DTI health & mortgage rate-shock simulator',
        ctaVi: 'Vào trang Lãi suất & Vay',
        ctaEn: 'Explore Bank Rates',
      },
      macro: {
        badgeVi: 'World Bank & Dầu',
        badgeEn: 'World Bank & Oil',
        toolVi: 'Chuỗi GDP, CPI, FDI, Xuất khẩu Việt Nam chuẩn World Bank, biểu đồ Dầu Brent & lạm phát',
        toolEn: 'World Bank Vietnam GDP, CPI, FDI datasets, Brent Crude chart & inflation erosion',
        ctaVi: 'Vào trang Vĩ mô & Hàng hóa',
        ctaEn: 'Explore Macro & Oil',
      },
      defi: {
        badgeVi: 'DeFiLlama Live',
        badgeEn: 'DeFiLlama Live',
        toolVi: 'Xếp hạng TVL đa chuỗi (Ethereum, Solana, Base, Cardano) & tính Impermanent Loss',
        toolEn: 'Multi-chain TVL rankings (Ethereum, Solana, Base, Cardano) & Impermanent Loss tool',
        ctaVi: 'Vào trang DeFi On-chain',
        ctaEn: 'Explore On-chain DeFi',
      },
    };

    return MARKET_MENU_ITEMS.filter((m) => m.type !== 'overview').map((item) => {
      const meta = highlightMap[item.type] || highlightMap.crypto;
      return {
        ...item,
        badge: isEn ? meta.badgeEn : meta.badgeVi,
        toolSummary: isEn ? meta.toolEn : meta.toolVi,
        ctaLabel: isEn ? meta.ctaEn : meta.ctaVi,
      };
    });
  }, [isEn]);

  const btcTicker = bundle.crypto.tickers.BTCUSDT || FALLBACK_MARKET_BUNDLE.crypto.tickers.BTCUSDT;
  const btcPos = (btcTicker?.changePercent24h || 0) >= 0;

  return (
    <div className="space-y-8">
      {/* EXECUTIVE 6-BENCHMARK PULSE STRIP (Direct Jump to Subpages) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3.5">
        <Link
          to="/gia-crypto/"
          className="group p-4 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 hover:border-amber-500 dark:hover:border-amber-500 transition-all duration-200 active:scale-[0.99] flex flex-col justify-between gap-2 shadow-xs"
        >
          <div className="flex items-center justify-between text-[11px] font-semibold text-ink-500 dark:text-ink-400">
            <span className="inline-flex items-center gap-1.5">
              <Coins className="w-3.5 h-3.5 text-amber-500" />
              Bitcoin (BTC)
            </span>
            <ArrowRight className="w-3.5 h-3.5 opacity-50 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all text-amber-600" />
          </div>
          <div className="text-lg font-bold tabular-nums text-ink-950 dark:text-paper-50">
            {formatUsd(btcTicker?.price || 0, 0)}
          </div>
          <div className="flex items-center justify-between text-[11px] tabular-nums">
            <span className={`font-bold ${btcPos ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
              {btcPos ? '+' : ''}{(btcTicker?.changePercent24h || 0).toFixed(2)}%
            </span>
            <span className="text-ink-500">F&G: {fngLatest?.value ?? 72}/100</span>
          </div>
        </Link>

        <Link
          to="/gia-vang/"
          className="group p-4 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 hover:border-amber-600 dark:hover:border-amber-500 transition-all duration-200 active:scale-[0.99] flex flex-col justify-between gap-2 shadow-xs"
        >
          <div className="flex items-center justify-between text-[11px] font-semibold text-ink-500 dark:text-ink-400">
            <span className="inline-flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-amber-600" />
              {tx({ vi: "Vàng SJC & XAU", en: "Gold & SJC", zh: "黄金与 SJC 金条" })}
            </span>
            <ArrowRight className="w-3.5 h-3.5 opacity-50 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all text-amber-600" />
          </div>
          <div className="text-lg font-bold tabular-nums text-ink-950 dark:text-paper-50">
            {formatCompactVnd(goldSummary.sjcSell, isEn)}
          </div>
          <div className="flex items-center justify-between text-[11px] tabular-nums">
            <span className="text-ink-500">{formatUsd(bundle.gold.xauUsd, 0)}/oz</span>
            <span className="font-semibold text-rose-600 dark:text-rose-400">
              {goldSummary.spreadVnd >= 0 ? '+' : ''}{formatCompactVnd(goldSummary.spreadVnd, isEn)}
            </span>
          </div>
        </Link>

        <Link
          to="/ty-gia-ngoai-te/"
          className="group p-4 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 hover:border-editorial-teal dark:hover:border-teal-400 transition-all duration-200 active:scale-[0.99] flex flex-col justify-between gap-2 shadow-xs"
        >
          <div className="flex items-center justify-between text-[11px] font-semibold text-ink-500 dark:text-ink-400">
            <span className="inline-flex items-center gap-1.5">
              <DollarSign className="w-3.5 h-3.5 text-editorial-teal" />
              USD / VND
            </span>
            <ArrowRight className="w-3.5 h-3.5 opacity-50 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all text-editorial-teal" />
          </div>
          <div className="text-lg font-bold tabular-nums text-ink-950 dark:text-paper-50">
            {Math.round(bundle.forex.usdVnd || 25450).toLocaleString('en-US')}
          </div>
          <div className="flex items-center justify-between text-[11px] text-ink-500">
            <span>Vietcombank</span>
            <span className="font-semibold text-editorial-teal dark:text-teal-300">
              {tx({ vi: "Quy đổi →", en: "Converter →", zh: "换算 →" })}
            </span>
          </div>
        </Link>

        <Link
          to="/gia-chung-khoan/"
          className="group p-4 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 hover:border-[#146EBE] dark:hover:border-sky-400 transition-all duration-200 active:scale-[0.99] flex flex-col justify-between gap-2 shadow-xs"
        >
          <div className="flex items-center justify-between text-[11px] font-semibold text-ink-500 dark:text-ink-400">
            <span className="inline-flex items-center gap-1.5">
              <BarChart3 className="w-3.5 h-3.5 text-[#146EBE]" />
              {tx({ vi: "Chứng khoán VN", en: "VN Equities", zh: "越南股市" })}
            </span>
            <ArrowRight className="w-3.5 h-3.5 opacity-50 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all text-[#146EBE]" />
          </div>
          <div className="text-lg font-bold text-ink-950 dark:text-paper-50">
            VN-Index • VN30
          </div>
          <div className="flex items-center justify-between text-[11px] text-ink-500">
            <span>Simplize Live</span>
            <span className="font-semibold text-[#146EBE] dark:text-sky-400">P/E • P/B</span>
          </div>
        </Link>

        <Link
          to="/lai-suat-ngan-hang/"
          className="group p-4 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 hover:border-emerald-600 dark:hover:border-emerald-400 transition-all duration-200 active:scale-[0.99] flex flex-col justify-between gap-2 shadow-xs"
        >
          <div className="flex items-center justify-between text-[11px] font-semibold text-ink-500 dark:text-ink-400">
            <span className="inline-flex items-center gap-1.5">
              <Landmark className="w-3.5 h-3.5 text-emerald-600" />
              {tx({ vi: "Lãi 12T Đỉnh", en: "Top 12M Rate", zh: "12M 最高利率" })}
            </span>
            <ArrowRight className="w-3.5 h-3.5 opacity-50 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all text-emerald-600" />
          </div>
          <div className="text-lg font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
            {bankShowcase.topM12.toFixed(2)}%/{tx({ vi: "năm", en: "yr", zh: "年" })}
          </div>
          <div className="flex items-center justify-between text-[11px] tabular-nums text-ink-500">
            <span className="truncate max-w-[90px]">{bankShowcase.topDepositBank?.bank || 'HDBank'}</span>
            <span>Big4: {bankShowcase.big4Avg12m.toFixed(1)}%</span>
          </div>
        </Link>

        <Link
          to="/thi-truong/defi-onchain/"
          className="group p-4 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 hover:border-sky-500 dark:hover:border-sky-400 transition-all duration-200 active:scale-[0.99] flex flex-col justify-between gap-2 shadow-xs"
        >
          <div className="flex items-center justify-between text-[11px] font-semibold text-ink-500 dark:text-ink-400">
            <span className="inline-flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-sky-600" />
              {tx({ vi: "DeFi & Vĩ mô", en: "DeFi & Macro", zh: "DeFi 与宏观" })}
            </span>
            <ArrowRight className="w-3.5 h-3.5 opacity-50 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all text-sky-600" />
          </div>
          <div className="text-lg font-bold tabular-nums text-ink-950 dark:text-paper-50">
            {formatCompactUsd(defiShowcase.totalTvl)}
          </div>
          <div className="flex items-center justify-between text-[11px] tabular-nums text-ink-500">
            <span>DeFi TVL</span>
            <span className="font-semibold text-sky-600 dark:text-sky-400">
              GDP {bundle.macro.indicators.gdpGrowth?.latest?.value ?? 7.09}%
            </span>
          </div>
        </Link>
      </div>

      {/* ROW 1: CRYPTO REALTIME MATRIX (7 COLS) + GOLD & SJC SPREAD (5 COLS) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* SUBPAGE REPRESENTATIVE 1: /gia-crypto/ */}
        <article className="lg:col-span-7 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                  <span className={`w-2 h-2 rounded-full ${wsLive ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
                  {tx({ vi: "Tiêu điểm Tài sản số & Crypto", en: "Crypto & Digital Assets Highlight", zh: "数字资产与加密货币焦点" })}
                </div>
                <h2 className="font-serif text-xl font-bold text-ink-950 dark:text-paper-50">
                  {tx({ vi: "Bảng giá Tài sản số Realtime & Tâm lý Thị trường", en: "Real-time Spot Tickers & Market Sentiment", zh: "实时现货行情与市场情绪" })}
                </h2>
              </div>
              <Link
                to="/gia-crypto/"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-800 dark:text-amber-300 text-xs font-bold transition-colors shrink-0"
              >
                {tx({ vi: "Chi tiết Giá Crypto", en: "Full Crypto Page", zh: "完整加密货币页面" })}
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Global Cap + Volume + 7D Fear & Greed Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800 space-y-1">
                <div className="text-[11px] text-ink-500">{tx({ vi: "Tổng vốn hóa Crypto", en: "Global Market Cap", zh: "全球总市值" })}</div>
                <div className="text-base font-bold tabular-nums">
                  {formatCompactUsd(bundle.crypto.global?.totalMarketCapUsd || 3_240_000_000_000)}
                </div>
                <div className="text-[11px] text-ink-500 tabular-nums">
                  BTC.D <strong>{(bundle.crypto.global?.btcDominance || 57.4).toFixed(1)}%</strong> • ETH.D{' '}
                  <strong>{(bundle.crypto.global?.ethDominance || 12.6).toFixed(1)}%</strong>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800 space-y-1">
                <div className="text-[11px] text-ink-500">{tx({ vi: "Khối lượng GD 24h", en: "24h Trading Volume", zh: "24h 交易额" })}</div>
                <div className="text-base font-bold tabular-nums">
                  {formatCompactUsd(bundle.crypto.global?.totalVolume24hUsd || 145_000_000_000)}
                </div>
                <div className="text-[11px] text-ink-500">Binance • CoinGecko Feed</div>
              </div>

              <div className="p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/25 border border-amber-300/60 dark:border-amber-800/70 space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-amber-800 dark:text-amber-300">
                    {tx({ vi: "Tham lam & Sợ hãi", en: "Fear & Greed", zh: "恐慌与贪婪" })}
                  </span>
                  <strong className="tabular-nums text-amber-700 dark:text-amber-300">
                    {fngLatest?.value ?? 72}/100 ({fngLatest?.classification ?? 'Greed'})
                  </strong>
                </div>
                <div className="h-2 w-full rounded-full bg-paper-200 dark:bg-ink-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-rose-500 via-amber-400 to-emerald-500"
                    style={{ width: `${Math.min(100, Math.max(5, fngLatest?.value ?? 72))}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[10px] text-ink-500 tabular-nums">
                  <span>{tx({ vi: "Xu hướng 7 ngày:", en: "7D Trend:", zh: "7D 趋势：" })}</span>
                  <span>
                    {fngSeries
                      .slice(0, 5)
                      .reverse()
                      .map((d) => d.value)
                      .join(' → ')}
                  </span>
                </div>
              </div>
            </div>

            {/* Live Crypto Spot Table with 24h Low-High Range */}
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-paper-200 dark:border-ink-800 text-ink-500">
                    <th className="py-2 pr-3">{tx({ vi: "Cặp tài sản", en: "Pair", zh: "交易对" })}</th>
                    <th className="py-2 px-2 text-right">{tx({ vi: "Giá (USD)", en: "Price (USD)", zh: "价格 (USD)" })}</th>
                    <th className="py-2 px-2 text-right hidden sm:table-cell">{tx({ vi: "Quy đổi VNĐ", en: "VND Equiv.", zh: "越南盾等值" })}</th>
                    <th className="py-2 px-2 hidden md:table-cell">{tx({ vi: "Biên độ 24h (Thấp – Cao)", en: "24h Range (Low – High)", zh: "24h 区间 (低 – 高)" })}</th>
                    <th className="py-2 pl-2 text-right">24h %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-paper-200 dark:divide-ink-800 tabular-nums">
                  {cryptoList.map((t) => {
                    const pos = t.changePercent24h >= 0;
                    const span = t.high24h > t.low24h ? t.high24h - t.low24h : 1;
                    const pctPos =
                      t.high24h > t.low24h
                        ? Math.min(100, Math.max(4, ((t.price - t.low24h) / span) * 100))
                        : 50;
                    return (
                      <tr key={t.symbol} className="hover:bg-paper-100/80 dark:hover:bg-ink-800/40 transition-colors">
                        <td className="py-2.5 pr-3 font-bold text-ink-950 dark:text-paper-50">
                          {t.symbol.replace('USDT', '')}
                          <span className="text-ink-400 font-normal">/USDT</span>
                        </td>
                        <td className="py-2.5 px-2 text-right font-semibold">
                          {formatUsd(t.price, t.price < 5 ? 4 : 2)}
                        </td>
                        <td className="py-2.5 px-2 text-right text-ink-600 dark:text-ink-300 hidden sm:table-cell">
                          {formatVnd(t.price * (bundle.forex.usdVnd || 25450), isEn)}
                        </td>
                        <td className="py-2.5 px-2 hidden md:table-cell w-40">
                          <div className="space-y-1">
                            <div className="h-1.5 rounded-full bg-paper-200 dark:bg-ink-800 overflow-hidden">
                              <div
                                className={`h-full rounded-full ${pos ? 'bg-emerald-500' : 'bg-rose-500'}`}
                                style={{ width: `${pctPos}%` }}
                              />
                            </div>
                            <div className="flex justify-between text-[10px] text-ink-400">
                              <span>{formatUsd(t.low24h, t.price < 5 ? 3 : 0)}</span>
                              <span>{formatUsd(t.high24h, t.price < 5 ? 3 : 0)}</span>
                            </div>
                          </div>
                        </td>
                        <td className={`py-2.5 pl-2 text-right font-bold ${pos ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                          <span className="inline-flex items-center justify-end gap-0.5">
                            {pos ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                            {pos ? '+' : ''}{t.changePercent24h.toFixed(2)}%
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="pt-3 border-t border-paper-200 dark:border-ink-800 flex flex-wrap items-center justify-between gap-2">
            <Link
              to="/gia-crypto/"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#146EBE] hover:bg-[#0f5ba0] text-white text-xs font-semibold transition-all active:scale-[0.98]"
            >
              {tx({ vi: "Mở Biểu đồ TradingView & Bộ tính Vị thế Cắt lỗ →", en: "Open TradingView Charts & Position Calculator →", zh: "打开 TradingView 图表与仓位计算器 →" })}
            </Link>
            <Link
              to="/mo-phong/san-crypto/"
              className="text-xs font-semibold text-ink-600 dark:text-ink-300 hover:text-[#146EBE] dark:hover:text-sky-300 transition-colors"
            >
              {tx({ vi: "Thực hành Sàn Crypto 0đ →", en: "Practice Crypto Trading ($0) →", zh: "零成本（¥0）模拟加密交易 →" })}
            </Link>
          </div>
        </article>

        {/* SUBPAGE REPRESENTATIVE 2: /gia-vang/ */}
        <article className="lg:col-span-5 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                  {tx({ vi: "Tiêu điểm Giá Vàng & Độ vênh SJC", en: "Gold Bullion & Spread Highlight", zh: "金条与价差焦点" })}
                </div>
                <h2 className="font-serif text-xl font-bold text-ink-950 dark:text-paper-50">
                  {tx({ vi: "Chênh lệch Vàng SJC Nội địa & Thế giới", en: "Domestic SJC vs. Global XAU Spread", zh: "越南 SJC 国内金与全球 XAU 价差" })}
                </h2>
              </div>
              <Link
                to="/gia-vang/"
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-amber-400/60 dark:border-amber-700 text-amber-800 dark:text-amber-300 hover:bg-amber-500/10 text-xs font-bold transition-colors shrink-0"
              >
                {tx({ vi: "Chi tiết", en: "Details", zh: "详情" })}
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Spread Comparison Box */}
            <div className="p-4 rounded-xl bg-amber-50/70 dark:bg-amber-950/25 border border-amber-300/60 dark:border-amber-800/70 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-ink-600 dark:text-ink-300">
                  {tx({ vi: "Vàng Thế giới quy đổi (1 lượng)", en: "Global XAU Converted (1 Tael)", zh: "全球 XAU 折算 (1 两)" })}
                </span>
                <strong className="tabular-nums text-ink-900 dark:text-paper-100">
                  {formatVnd(goldSummary.worldTael, isEn)}
                </strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-ink-600 dark:text-ink-300">
                  {tx({ vi: "Tham chiếu Vàng SJC Bán ra", en: "VN SJC Reference Sell", zh: "越南 SJC 参考卖出价" })}
                </span>
                <strong className="tabular-nums text-amber-800 dark:text-amber-300 text-sm">
                  {formatVnd(goldSummary.sjcSell, isEn)}
                </strong>
              </div>
              <div className="pt-2 border-t border-amber-200/80 dark:border-amber-800/70 flex items-center justify-between">
                <span className="font-semibold text-ink-700 dark:text-paper-200">
                  {tx({ vi: "Độ vênh Nội địa – Thế giới", en: "Domestic Premium / Tael", zh: "国内溢价 / 两" })}
                </span>
                <span className={`font-bold tabular-nums ${goldSummary.spreadVnd >= 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600'}`}>
                  {goldSummary.spreadVnd >= 0 ? '+' : ''}
                  {formatCompactVnd(goldSummary.spreadVnd, isEn)} ({goldSummary.spreadPct >= 0 ? '+' : ''}
                  {goldSummary.spreadPct.toFixed(1)}%)
                </span>
              </div>
            </div>

            {/* Reference Gold Board */}
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-paper-200 dark:border-ink-800 text-ink-500">
                    <th className="py-1.5">{tx({ vi: "Loại vàng tham chiếu", en: "Gold Type", zh: "黄金参考类型" })}</th>
                    <th className="py-1.5 text-right">{tx({ vi: "Mua vào", en: "Buy", zh: "买入" })}</th>
                    <th className="py-1.5 text-right">{tx({ vi: "Bán ra", en: "Sell", zh: "卖出" })}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-paper-200 dark:divide-ink-800 tabular-nums">
                  {goldSummary.items.map((g) => (
                    <tr key={g.name}>
                      <td className="py-2 font-semibold pr-2">{localizeGoldProductName(g.name, isEn)}</td>
                      <td className="py-2 text-right text-ink-600 dark:text-ink-300">{formatCompactVnd(g.buyVnd, isEn)}</td>
                      <td className="py-2 text-right font-bold text-amber-700 dark:text-amber-300">{formatCompactVnd(g.sellVnd, isEn)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Quick Gold Purchase & Breakeven Estimator */}
            <div className="p-3.5 rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800 space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="font-semibold text-ink-700 dark:text-paper-200">
                  {tx({ vi: "Tính nhanh Mua Vàng & Hòa vốn:", en: "Quick Gold Cost & Breakeven:", zh: "快速黄金成本与盈亏平衡：" })}
                </span>
                <div className="inline-flex gap-1">
                  {[
                    { val: 0.1, vi: '1 chỉ', en: '0.1 Tael' },
                    { val: 0.5, vi: '5 chỉ', en: '0.5 Tael' },
                    { val: 1, vi: '1 lượng', en: '1 Tael' },
                    { val: 2, vi: '2 lượng', en: '2 Taels' },
                  ].map((opt) => (
                    <button
                      key={opt.val}
                      type="button"
                      onClick={() => setGoldTaels(opt.val)}
                      className={`px-2 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
                        goldTaels === opt.val
                          ? 'bg-amber-600 text-white border-amber-600'
                          : 'border-paper-300 dark:border-ink-700 text-ink-600 dark:text-ink-300 hover:border-amber-500'
                      }`}
                    >
                      {isEn ? opt.en : opt.vi}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-between tabular-nums">
                <span className="text-ink-500">{tx({ vi: "Tổng tiền cần chi:", en: "Estimated Payment:", zh: "预计支付总额：" })}</span>
                <strong className="text-sm text-ink-950 dark:text-paper-50">{formatVnd(goldSummary.purchaseCost, isEn)}</strong>
              </div>
              <div className="flex items-center justify-between tabular-nums text-[11px]">
                <span className="text-ink-500">{tx({ vi: "Chênh lệch Mua–Bán (Hòa vốn):", en: "Buy-Sell Breakeven Gap:", zh: "买卖盈亏平衡点：" })}</span>
                <strong className="text-rose-600 dark:text-rose-400">
                  -{formatCompactVnd(goldSummary.breakevenGap, isEn)} (+{goldSummary.breakevenPct.toFixed(2)}%)
                </strong>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-paper-200 dark:border-ink-800">
            <Link
              to="/gia-vang/"
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold transition-all active:scale-[0.98]"
            >
              {tx({ vi: "Xem Biểu đồ SJC 365 ngày & Bảng giá 6 Thương hiệu →", en: "View 365D SJC Chart & 6 Gold Brands Live →", zh: "查看 365 天 SJC 图表与 6 大金牌实时价 →" })}
            </Link>
          </div>
        </article>
      </div>

      {/* ROW 2: VIETNAM STOCKS SIMPLIZE (7 COLS) + CROSS-ASSET PORTFOLIO ALLOCATOR (5 COLS) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* SUBPAGE REPRESENTATIVE 3: /gia-chung-khoan/ */}
        <article className="lg:col-span-7 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="space-y-3.5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#146EBE] dark:text-sky-400">
                  {tx({ vi: "Tiêu điểm Chứng khoán Việt Nam & Quốc tế", en: "Vietnam & Global Equities Highlight", zh: "越南及全球股票亮点" })}
                </div>
                <h2 className="font-serif text-xl font-bold text-ink-950 dark:text-paper-50">
                  {tx({ vi: "Chỉ số VN-Index • VN30 & Cổ phiếu Đầu ngành", en: "VN-Index Benchmarks & Blue-Chip Fundamentals", zh: "VN-Index 基准与蓝筹基本面" })}
                </h2>
              </div>

              <div className="inline-flex rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-800 p-0.5 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setStockTab('indices')}
                  className={`px-3 py-1.5 rounded-lg transition-colors ${
                    stockTab === 'indices'
                      ? 'bg-[#146EBE] text-white shadow-xs'
                      : 'text-ink-600 dark:text-ink-300 hover:text-ink-950 dark:hover:text-white'
                  }`}
                >
                  {tx({ vi: "Chỉ số VN-Index", en: "VN Indices", zh: "越南指数" })}
                </button>
                <button
                  type="button"
                  onClick={() => setStockTab('bluechips')}
                  className={`px-3 py-1.5 rounded-lg transition-colors ${
                    stockTab === 'bluechips'
                      ? 'bg-[#146EBE] text-white shadow-xs'
                      : 'text-ink-600 dark:text-ink-300 hover:text-ink-950 dark:hover:text-white'
                  }`}
                >
                  {tx({ vi: "Cổ phiếu VN30", en: "VN30 Blue-chips", zh: "VN30 蓝筹股" })}
                </button>
              </div>
            </div>

            <SimplizeChartWidget
              title={
                stockTab === 'indices'
                  ? 'Simplize Vietnam Market Overview Chart'
                  : 'Simplize Vietnam Blue-chip Stocks Chart'
              }
              tickers={stockTab === 'indices' ? SIMPLIZE_VN_INDICES : SIMPLIZE_VN30_STOCKS}
              chartType={stockTab === 'indices' ? 'line' : 'candle'}
              chartHeight={235}
              showFi={stockTab === 'bluechips'}
              className={`w-full ${stockTab === 'bluechips' ? 'h-[490px]' : 'h-[415px]'} rounded-xl border border-paper-200 dark:border-ink-800`}
            />
          </div>

          <div className="pt-3 border-t border-paper-200 dark:border-ink-800 flex flex-wrap items-center justify-between gap-2">
            <Link
              to="/gia-chung-khoan/"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#146EBE] hover:bg-[#0f5ba0] text-white text-xs font-semibold transition-all active:scale-[0.98]"
            >
              {tx({ vi: "Xem Phân tích P/E, P/B, S&P 500 & Kế hoạch Tích sản DCA →", en: "Analyze VN30 Fundamentals, S&P 500 & Monthly DCA →", zh: "分析 VN30 基本面、标普 500 与每月定投（DCA）→" })}
            </Link>
            <Link
              to="/mo-phong/san-chung-khoan/"
              className="text-xs font-semibold text-ink-600 dark:text-ink-300 hover:text-[#146EBE] dark:hover:text-sky-300 transition-colors"
            >
              {tx({ vi: "Bảng điện 5 màu 0đ →", en: "Open 5-Color Stock Board ($0) →", zh: "打开 5 色股票看板（¥0）→" })}
            </Link>
          </div>
        </article>

        {/* CROSS-ASSET QUICK ALLOCATOR & ECOSYSTEM BRIDGE */}
        <article className="lg:col-span-5 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-editorial-teal dark:text-teal-300">
                <PieChart className="w-3.5 h-3.5" />
                {tx({ vi: "Công cụ Phân bổ Vốn Đa Tài sản", en: "Cross-Asset Strategy Simulator", zh: "跨资产策略模拟器" })}
              </div>
              <h2 className="font-serif text-xl font-bold text-ink-950 dark:text-paper-50">
                {tx({ vi: "Gợi ý Phân bổ Danh mục theo Giá Thực tế", en: "Live Multi-Asset Capital Allocator", zh: "实时多资产资本配置器" })}
              </h2>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <label className="font-semibold text-ink-700 dark:text-paper-200">
                  {tx({ vi: "Tổng vốn dự kiến (VNĐ):", en: "Total Capital (VND):", zh: "总资本（VND）：" })}
                </label>
                <div className="inline-flex gap-1">
                  {[
                    { v: 50_000_000, vi: '50 tr', en: '50M' },
                    { v: 100_000_000, vi: '100 tr', en: '100M' },
                    { v: 500_000_000, vi: '500 tr', en: '500M' },
                    { v: 1_000_000_000, vi: '1 tỷ', en: '1B' },
                  ].map((preset) => (
                    <button
                      key={preset.v}
                      type="button"
                      onClick={() => setAllocCapital(preset.v)}
                      className={`px-2 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
                        allocCapital === preset.v
                          ? 'bg-editorial-teal text-white border-editorial-teal'
                          : 'border-paper-300 dark:border-ink-700 text-ink-600 dark:text-ink-300 hover:border-editorial-teal'
                      }`}
                    >
                      {isEn ? preset.en : preset.vi}
                    </button>
                  ))}
                </div>
              </div>

              <input
                type="number"
                step={10_000_000}
                min={0}
                value={allocCapital}
                onChange={(e) => setAllocCapital(Math.max(0, Number(e.target.value) || 0))}
                aria-label={tx({ vi: "Tổng vốn phân bổ bằng VNĐ", en: "Portfolio capital in VND", zh: "以 VND 计价的投资组合资本" })}
                className="w-full px-3.5 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 tabular-nums font-bold text-sm"
              />

              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'safe', vi: 'An toàn', en: 'Defensive' },
                    { id: 'balanced', vi: 'Cân bằng', en: 'Balanced' },
                    { id: 'growth', vi: 'Tăng trưởng', en: 'Growth' },
                  ] as const
                ).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setRiskProfile(p.id)}
                    className={`py-1.5 rounded-xl font-bold border transition-colors ${
                      riskProfile === p.id
                        ? 'bg-[#146EBE] text-white border-[#146EBE]'
                        : 'border-paper-300 dark:border-ink-700 text-ink-600 dark:text-ink-300 hover:border-[#146EBE]'
                    }`}
                  >
                    {isEn ? p.en : p.vi}
                  </button>
                ))}
              </div>

              {/* Stacked Visual Bar */}
              <div className="h-2.5 w-full rounded-full overflow-hidden flex bg-paper-200 dark:bg-ink-800">
                {allocationRows.map((row) => (
                  <div
                    key={row.id}
                    style={{ width: `${row.pct}%`, backgroundColor: row.barColor }}
                    title={`${isEn ? row.labelEn : row.labelVi}: ${row.pct}%`}
                  />
                ))}
              </div>

              <div className="space-y-2 pt-1">
                {allocationRows.map((row) => (
                  <Link
                    key={row.id}
                    to={row.to}
                    className="group block p-2.5 rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800 hover:border-[#146EBE] transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-ink-900 dark:text-paper-100 inline-flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: row.barColor }} />
                        {isEn ? row.labelEn : row.labelVi} ({row.pct}%)
                      </span>
                      <span className={`font-bold tabular-nums ${row.textColor}`}>
                        {formatCompactVnd(row.amount, isEn)}
                      </span>
                    </div>
                    <div className="mt-0.5 flex items-center justify-between text-[11px] text-ink-500">
                      <span>{isEn ? row.hintEn : row.hintVi}</span>
                      <span className="font-semibold text-[#146EBE] dark:text-sky-400 opacity-75 group-hover:opacity-100">
                        {tx({ vi: "Xem →", en: "View →", zh: "查看 →" })}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-paper-200 dark:border-ink-800 flex flex-wrap gap-2">
            <Link
              to="/learn-and-earn/"
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-editorial-teal hover:opacity-95 text-white text-xs font-semibold transition-all active:scale-[0.98]"
            >
              <ShieldCheck className="w-4 h-4 shrink-0" />
              {tx({ vi: "Thực hành Đầu tư 100tr Ảo →", en: "Paper Trade 100M Sim ($0) →", zh: "1亿虚拟资金实盘交易（¥0）→" })}
            </Link>
            <Link
              to="/du-bao/"
              className="inline-flex items-center justify-center gap-1 px-3.5 py-2.5 rounded-xl border border-paper-300 dark:border-ink-700 hover:border-[#146EBE] text-xs font-semibold transition-colors"
            >
              {tx({ vi: "Sàn Dự báo", en: "Predictions", zh: "预测市场" })}
            </Link>
          </div>
        </article>
      </div>

      {/* ROW 3: BANKING RATES & SMART LOAN PREVIEW (7 COLS) + FX CONVERTER & VCB BOARD (5 COLS) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* SUBPAGE REPRESENTATIVE 4: /lai-suat-ngan-hang/ */}
        <article className="lg:col-span-7 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  {isEn
                    ? `Banking & Credit Highlight (${bankShowcase.totalCount}+ Banks)`
                    : `Tiêu điểm Lãi suất & Tín dụng (${bankShowcase.totalCount}+ Ngân hàng)`}
                </div>
                <h2 className="font-serif text-xl font-bold text-ink-950 dark:text-paper-50">
                  {tx({ vi: "Lãi suất Tiết kiệm Đỉnh & Ước tính Nhanh Vay mua nhà", en: "Top Deposit Yields & Quick Mortgage Stress Check", zh: "最高存款收益与快速按揭压力测试" })}
                </h2>
              </div>

              <div className="inline-flex rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-800 p-0.5 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setRateChannel('online')}
                  className={`px-3 py-1.5 rounded-lg transition-colors ${
                    rateChannel === 'online'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-ink-600 dark:text-ink-300 hover:text-ink-950 dark:hover:text-white'
                  }`}
                >
                  {tx({ vi: "Gửi Online", en: "Online", zh: "线上" })}
                </button>
                <button
                  type="button"
                  onClick={() => setRateChannel('counter')}
                  className={`px-3 py-1.5 rounded-lg transition-colors ${
                    rateChannel === 'counter'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-ink-600 dark:text-ink-300 hover:text-ink-950 dark:hover:text-white'
                  }`}
                >
                  {tx({ vi: "Tại quầy", en: "At Counter", zh: "柜台" })}
                </button>
              </div>
            </div>

            {/* 3 Rate Pulse Chips */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-300/60 dark:border-emerald-800/70 space-y-0.5">
                <div className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
                  {tx({ vi: "Lãi gửi 12T cao nhất", en: "Highest 12M Deposit", zh: "最高 12 个月存款利率" })}
                </div>
                <div className="text-base font-bold tabular-nums text-emerald-700 dark:text-emerald-300">
                  {bankShowcase.topM12.toFixed(2)}% • {bankShowcase.topDepositBank?.bank || 'HDBank'}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800 space-y-0.5">
                <div className="text-[11px] text-ink-500">{tx({ vi: "Trung bình 12T nhóm Big4", en: "Big4 Average 12M", zh: "四大行 12 个月平均" })}</div>
                <div className="text-base font-bold tabular-nums text-[#146EBE] dark:text-sky-400">
                  {bankShowcase.big4Avg12m.toFixed(2)}%/{tx({ vi: "năm", en: "yr", zh: "年" })}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800 space-y-0.5">
                <div className="text-[11px] text-ink-500">{tx({ vi: "Lãi thực dương (trừ CPI)", en: "Peak Real Yield (after CPI)", zh: "峰值实际收益率（扣除 CPI）" })}</div>
                <div className={`text-base font-bold tabular-nums ${bankShowcase.topRealYield >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {bankShowcase.topRealYield >= 0 ? '+' : ''}{bankShowcase.topRealYield.toFixed(2)}%/{tx({ vi: "năm", en: "yr", zh: "年" })}
                </div>
              </div>
            </div>

            {/* Curated 6-Bank Table (Click row to sync Quick Loan Preview) */}
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-paper-200 dark:border-ink-800 text-ink-500">
                    <th className="py-2 pr-2">{tx({ vi: "Ngân hàng (Bấm để tính vay)", en: "Bank (Click to test loan)", zh: "银行（点击测试贷款）" })}</th>
                    <th className="py-2 pr-2">{tx({ vi: "Nhóm", en: "Group", zh: "组别" })}</th>
                    <th className="py-2 text-right">6M</th>
                    <th className="py-2 text-right">12M</th>
                    <th className="py-2 text-right">24M</th>
                    <th className="py-2 pl-2 text-right">{tx({ vi: "Vay TB", en: "Ref. Loan", zh: "参考贷款" })}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-paper-200 dark:divide-ink-800 tabular-nums">
                  {bankShowcase.curatedBanks.map((b) => {
                    const active = bankShowcase.activeBank?.bank === b.bank;
                    return (
                      <tr
                        key={b.bank}
                        onClick={() => setSelectedBankName(b.bank)}
                        className={`cursor-pointer transition-colors ${
                          active
                            ? 'bg-emerald-50/90 dark:bg-emerald-950/35'
                            : 'hover:bg-paper-100 dark:hover:bg-ink-800/40'
                        }`}
                      >
                        <td className="py-2 pr-2 font-bold text-ink-950 dark:text-paper-50 whitespace-nowrap">
                          {b.bank}
                          {active && (
                            <span className="ml-1.5 text-[10px] px-1.5 py-0.5 rounded bg-emerald-600 text-white font-semibold">
                              {tx({ vi: "Đang tính", en: "Selected", zh: "已选" })}
                            </span>
                          )}
                        </td>
                        <td className="py-2 pr-2 text-ink-500">{b.group}</td>
                        <td className="py-2 text-right">{bankShowcase.getM6(b).toFixed(2)}%</td>
                        <td className="py-2 text-right font-bold text-emerald-600 dark:text-emerald-400">
                          {bankShowcase.getM12(b).toFixed(2)}%
                        </td>
                        <td className="py-2 text-right">{bankShowcase.getM24(b).toFixed(2)}%</td>
                        <td className="py-2 pl-2 text-right font-semibold text-amber-600 dark:text-amber-400">
                          {typeof b.loanAvg === 'number' ? `${b.loanAvg.toFixed(1)}%` : '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mini Interactive Mortgage / Loan Preview */}
            <div className="p-4 rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800 space-y-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-ink-900 dark:text-paper-100">
                  {isEn
                    ? `20-Year Mortgage Preview • ${bankShowcase.activeBank?.bank || 'Vietcombank'}`
                    : `Ước tính Vay 20 năm • ${bankShowcase.activeBank?.bank || 'Vietcombank'}`}
                </span>
                <div className="inline-flex gap-1">
                  {[
                    { v: 1_000_000_000, vi: '1 tỷ', en: '1B' },
                    { v: 1_500_000_000, vi: '1.5 tỷ', en: '1.5B' },
                    { v: 2_000_000_000, vi: '2 tỷ', en: '2B' },
                    { v: 3_000_000_000, vi: '3 tỷ', en: '3B' },
                  ].map((opt) => (
                    <button
                      key={opt.v}
                      type="button"
                      onClick={() => setQuickLoanVnd(opt.v)}
                      className={`px-2 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
                        quickLoanVnd === opt.v
                          ? 'bg-[#146EBE] text-white border-[#146EBE]'
                          : 'border-paper-300 dark:border-ink-700 text-ink-600 dark:text-ink-300 hover:border-[#146EBE]'
                      }`}
                    >
                      {isEn ? opt.en : opt.vi}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 tabular-nums">
                <div className="p-2.5 rounded-lg bg-paper-50 dark:bg-ink-900 border border-paper-200 dark:border-ink-800">
                  <div className="text-[10px] text-ink-500">
                    {isEn ? `Promo M1 (${bankShowcase.promoRate}%)` : `Tháng đầu ưu đãi (${bankShowcase.promoRate}%)`}
                  </div>
                  <div className="text-sm font-bold text-emerald-700 dark:text-emerald-400">
                    {formatCompactVnd(bankShowcase.sim.firstPromoPayment, isEn)}
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-paper-50 dark:bg-ink-900 border border-paper-200 dark:border-ink-800">
                  <div className="text-[10px] text-ink-500">
                    {isEn ? `Floating M13 (${bankShowcase.floatingRate}%)` : `Khi thả nổi T13 (${bankShowcase.floatingRate}%)`}
                  </div>
                  <div className="text-sm font-bold text-amber-600 dark:text-amber-400">
                    {formatCompactVnd(bankShowcase.sim.firstFloatingPayment, isEn)}
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-paper-50 dark:bg-ink-900 border border-paper-200 dark:border-ink-800">
                  <div className="text-[10px] text-ink-500">
                    {tx({ vi: "Thu nhập an toàn (DTI ≤ 40%)", en: "Safe Income (DTI ≤ 40%)", zh: "安全收入（DTI ≤ 40%）" })}
                  </div>
                  <div className="text-sm font-bold text-[#146EBE] dark:text-sky-400">
                    ≥ {formatCompactVnd(bankShowcase.safeIncomeNeeded, isEn)}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-paper-200 dark:border-ink-800 flex flex-wrap items-center justify-between gap-2">
            <Link
              to="/lai-suat-ngan-hang/"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-all active:scale-[0.98]"
            >
              {isEn
                ? `Compare All ${bankShowcase.totalCount}+ Banks & Full Loan Stress-Test →`
                : `So sánh đủ ${bankShowcase.totalCount}+ Ngân hàng & Stress-Test Lịch trả nợ →`}
            </Link>
            <Link
              to="/lai-suat-vay-ngan-hang/"
              className="text-xs font-semibold text-ink-600 dark:text-ink-300 hover:text-emerald-600 transition-colors"
            >
              {tx({ vi: "Tính trả nợ trước hạn →", en: "Prepayment Calculator →", zh: "提前还款计算器 →" })}
            </Link>
          </div>
        </article>

        {/* SUBPAGE REPRESENTATIVE 5: /ty-gia-ngoai-te/ */}
        <article className="lg:col-span-5 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="text-[11px] font-bold uppercase tracking-wider text-editorial-teal dark:text-teal-300">
                  {tx({ vi: "Tiêu điểm Tỷ giá & Quy đổi Ngoại tệ", en: "Foreign Exchange Highlight", zh: "外汇亮点" })}
                </div>
                <h2 className="font-serif text-xl font-bold text-ink-950 dark:text-paper-50">
                  {tx({ vi: "Quy đổi Ngoại tệ Tức thì & Tỷ giá VCB", en: "Instant FX Converter & Vietcombank Rates", zh: "即时外汇换算与越南外贸银行（VCB）汇率" })}
                </h2>
              </div>
              <Link
                to="/ty-gia-ngoai-te/"
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-editorial-teal/50 text-editorial-teal dark:text-teal-300 hover:bg-editorial-teal/10 text-xs font-bold transition-colors shrink-0"
              >
                {tx({ vi: "Chi tiết", en: "Details", zh: "详情" })}
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Interactive Mini FX Converter */}
            <div className="p-4 rounded-xl bg-editorial-teal/10 dark:bg-teal-950/25 border border-editorial-teal/30 space-y-3 text-xs">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="font-semibold text-ink-700 dark:text-paper-200">
                  {tx({ vi: "Nhập số tiền quy đổi:", en: "Quick Convert:", zh: "快速换算：" })}
                </span>
                <div className="inline-flex gap-1">
                  {[100, 1000, 5000, 100000].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setFxAmount(val)}
                      className={`px-2 py-0.5 rounded-md text-[11px] font-bold border transition-colors ${
                        fxAmount === val
                          ? 'bg-editorial-teal text-white border-editorial-teal'
                          : 'border-paper-300 dark:border-ink-700 text-ink-600 dark:text-ink-300'
                      }`}
                    >
                      {val.toLocaleString('en-US')}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-[1fr_auto_auto_auto] gap-2 items-center">
                <input
                  type="number"
                  min={0}
                  value={fxAmount}
                  onChange={(e) => setFxAmount(Math.max(0, Number(e.target.value) || 0))}
                  aria-label={tx({ vi: "Số tiền cần quy đổi", en: "Amount to convert", zh: "需换算金额" })}
                  className="w-full min-w-0 px-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-950 tabular-nums font-bold"
                />
                <select
                  value={fxFrom}
                  onChange={(e) => setFxFrom(e.target.value)}
                  aria-label={tx({ vi: "Từ ngoại tệ", en: "Source currency", zh: "源货币" })}
                  className="px-2.5 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-950 font-bold"
                >
                  {['USD', 'EUR', 'GBP', 'JPY', 'SGD', 'AUD', 'CNY', 'KRW', 'VND'].map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => {
                    setFxFrom(fxTo);
                    setFxTo(fxFrom);
                  }}
                  title={tx({ vi: "Đảo chiều ngoại tệ", en: "Swap currencies", zh: "交换货币" })}
                  className="p-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-950 hover:border-editorial-teal transition-colors"
                >
                  <ArrowRightLeft className="w-3.5 h-3.5 text-editorial-teal" />
                </button>
                <select
                  value={fxTo}
                  onChange={(e) => setFxTo(e.target.value)}
                  aria-label={tx({ vi: "Sang ngoại tệ", en: "Target currency", zh: "目标货币" })}
                  className="px-2.5 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-950 font-bold"
                >
                  {['VND', 'USD', 'EUR', 'GBP', 'JPY', 'SGD', 'AUD', 'CNY', 'KRW'].map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="pt-1 flex items-baseline justify-between gap-2 flex-wrap">
                <span className="text-ink-600 dark:text-ink-300 tabular-nums">
                  {fxAmount.toLocaleString('en-US')} {fxFrom} =
                </span>
                <strong className="text-lg font-bold text-editorial-teal dark:text-emerald-300 tabular-nums">
                  {fxConverted.toLocaleString(tx({ vi: "vi-VN", en: "en-US", zh: "zh-CN" }), {
                    maximumFractionDigits: fxTo === 'VND' ? 0 : 4,
                  })}{' '}
                  {fxTo}
                </strong>
              </div>
            </div>

            {/* Top 6 Vietcombank Currencies */}
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-paper-200 dark:border-ink-800 text-ink-500">
                    <th className="py-1.5">{tx({ vi: "Mã NT", en: "Currency", zh: "货币" })}</th>
                    <th className="py-1.5 text-right">{tx({ vi: "Mua CK", en: "Buy Transfer", zh: "现汇买入" })}</th>
                    <th className="py-1.5 text-right">{tx({ vi: "Bán ra", en: "Sell", zh: "卖出" })}</th>
                    <th className="py-1.5 text-right">{tx({ vi: "Chênh lệch", en: "Spread", zh: "点差" })}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-paper-200 dark:divide-ink-800 tabular-nums">
                  {topVcbRates.map((r) => {
                    const spread = r.sell > 0 && r.buyTransfer > 0 ? r.sell - r.buyTransfer : 0;
                    return (
                      <tr key={r.code}>
                        <td className="py-2 font-bold text-[#146EBE] dark:text-sky-400">
                          {r.code}{' '}
                          <span className="text-[10px] font-normal text-ink-400 hidden sm:inline">
                            • {r.name}
                          </span>
                        </td>
                        <td className="py-2 text-right text-ink-600 dark:text-ink-300">
                          {r.buyTransfer > 0 ? r.buyTransfer.toLocaleString('en-US') : '—'}
                        </td>
                        <td className="py-2 text-right font-bold">
                          {r.sell > 0 ? r.sell.toLocaleString('en-US') : '—'}
                        </td>
                        <td className="py-2 text-right text-ink-500">
                          {spread > 0 ? `+${spread.toLocaleString('en-US', { maximumFractionDigits: 1 })}` : '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="pt-3 border-t border-paper-200 dark:border-ink-800">
            <Link
              to="/ty-gia-ngoai-te/"
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-editorial-teal hover:opacity-95 text-white text-xs font-semibold transition-all active:scale-[0.98]"
            >
              {tx({ vi: "Xem đủ 14+ Ngoại tệ VCB & Tính phí Thẻ Quốc tế →", en: "View Full 14+ VCB Rates & Card FX Fee Calculator →", zh: "查看全部 14+ VCB 汇率及外卡手续费计算器 →" })}
            </Link>
          </div>
        </article>
      </div>

      {/* ROW 4: VIETNAM MACRO & COMMODITIES (6 COLS) + GLOBAL ON-CHAIN DEFI (6 COLS) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* SUBPAGE REPRESENTATIVE 6: /thi-truong/vi-mo-hang-hoa/ */}
        <article className="lg:col-span-6 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="text-[11px] font-bold uppercase tracking-wider text-purple-700 dark:text-purple-400">
                  {tx({ vi: "Tiêu điểm Vĩ mô Việt Nam & Hàng hóa", en: "Vietnam Macro & Commodities Highlight", zh: "越南宏观与大宗商品亮点" })}
                </div>
                <h2 className="font-serif text-xl font-bold text-ink-950 dark:text-paper-50">
                  {tx({ vi: "Chỉ báo Vĩ mô Việt Nam (World Bank) & Sức mua Thực", en: "World Bank Vietnam Indicators & Inflation Pulse", zh: "世界银行越南指标与通胀脉搏" })}
                </h2>
              </div>
              <Link
                to="/thi-truong/vi-mo-hang-hoa/"
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-purple-400/50 dark:border-purple-700 text-purple-700 dark:text-purple-300 hover:bg-purple-500/10 text-xs font-bold transition-colors shrink-0"
              >
                {tx({ vi: "Chi tiết", en: "Details", zh: "详情" })}
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* 5 Macro Indicator Cards with Multi-Year Trend Micro-Bars */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {macroShowcase.items.map((item, idx) => (
                <div
                  key={item.key}
                  className={`p-3.5 rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800 flex items-end justify-between gap-3 ${
                    idx === 0 ? 'sm:col-span-2' : ''
                  }`}
                >
                  <div className="space-y-1">
                    <div className="text-[11px] font-semibold text-ink-500">
                      {isEn ? item.en : item.vi}
                    </div>
                    <div className={`text-xl font-bold tabular-nums ${item.accent}`}>
                      {item.latest ? `${item.latest.value.toLocaleString('en-US')} ${item.unit}` : '—'}
                    </div>
                    <div className="text-[10px] text-ink-400">
                      {item.latest ? `${tx({ vi: "Cập nhật:", en: "Latest:", zh: "最新：" })} ${item.latest.year} • World Bank` : 'World Bank API'}
                    </div>
                  </div>

                  {item.series.length > 1 && (
                    <div className="flex items-end gap-1.5 h-12 shrink-0">
                      {item.series.map((pt) => {
                        const hPct = Math.max(20, Math.round((Math.abs(pt.value) / item.maxAbs) * 100));
                        return (
                          <div key={pt.year} className="flex flex-col items-center gap-1">
                            <div className="h-8 w-3.5 rounded-xs bg-paper-200 dark:bg-ink-800 flex items-end overflow-hidden">
                              <div
                                className="w-full bg-[#146EBE]/80 dark:bg-sky-400/80 rounded-t-xs"
                                style={{ height: `${hPct}%` }}
                                title={`${pt.year}: ${pt.value} ${item.unit}`}
                              />
                            </div>
                            <span className="text-[9px] text-ink-400 tabular-nums">{pt.year.slice(-2)}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Real Purchasing Power Callout */}
            <div className="p-3.5 rounded-xl bg-purple-50/70 dark:bg-purple-950/25 border border-purple-300/60 dark:border-purple-800/70 flex items-center justify-between gap-3 flex-wrap text-xs">
              <div className="flex items-center gap-2">
                <Flame className="w-4 h-4 text-purple-600 shrink-0" />
                <span className="text-ink-700 dark:text-paper-200">
                  {isEn
                    ? `At ${macroShowcase.cpi}% CPI, 100M VND idle cash keeps real value after 5Y:`
                    : `Với CPI ${macroShowcase.cpi}%/năm, sức mua thực của 100 triệu ₫ sau 5 năm còn:`}
                </span>
              </div>
              <span className="font-bold tabular-nums text-purple-800 dark:text-purple-300">
                {formatCompactVnd(macroShowcase.real5Y, isEn)}{' '}
                <span className="text-rose-600 dark:text-rose-400">
                  (-{formatCompactVnd(macroShowcase.eroded5Y, isEn)})
                </span>
              </span>
            </div>
          </div>

          <div className="pt-3 border-t border-paper-200 dark:border-ink-800 flex flex-wrap items-center justify-between gap-2">
            <Link
              to="/thi-truong/vi-mo-hang-hoa/"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-xs font-semibold transition-all active:scale-[0.98]"
            >
              <Globe2 className="w-3.5 h-3.5" />
              {tx({ vi: "Xem Biểu đồ Dầu thô Brent & Bộ tính Bào mòn Lạm phát →", en: "Explore Brent Crude Oil Chart & Inflation Calculator →", zh: "探索布伦特原油图表与通胀计算器 →" })}
            </Link>
            <Link
              to="/mo-phong/san-tin-chi-carbon/"
              className="text-xs font-semibold text-ink-600 dark:text-ink-300 hover:text-purple-700 dark:hover:text-purple-300 transition-colors"
            >
              {tx({ vi: "Sàn Tín chỉ Carbon →", en: "Carbon Credit Sim →", zh: "碳信用模拟 →" })}
            </Link>
          </div>
        </article>

        {/* SUBPAGE REPRESENTATIVE 7: /thi-truong/defi-onchain/ */}
        <article className="lg:col-span-6 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="text-[11px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400">
                  {tx({ vi: "Tiêu điểm Thanh khoản On-chain DeFi", en: "Global On-chain DeFi Highlight", zh: "全球链上 DeFi 亮点" })}
                </div>
                <h2 className="font-serif text-xl font-bold text-ink-950 dark:text-paper-50">
                  {tx({ vi: "Thị phần TVL Đa chuỗi & Top Giao thức Dẫn đầu", en: "Multi-Chain TVL Share & Leading Protocols", zh: "多链 TVL 份额与领先协议" })}
                </h2>
              </div>
              <Link
                to="/thi-truong/defi-onchain/"
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-sky-400/60 dark:border-sky-700 text-sky-700 dark:text-sky-300 hover:bg-sky-500/10 text-xs font-bold transition-colors shrink-0"
              >
                {tx({ vi: "Chi tiết", en: "Details", zh: "详情" })}
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Global TVL + Cardano TVL + Dominance Stacked Bar */}
            <div className="p-4 rounded-xl bg-sky-50/60 dark:bg-sky-950/25 border border-sky-300/60 dark:border-sky-800/70 space-y-3 text-xs">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <span className="text-ink-500 block text-[11px]">
                    {tx({ vi: "Tổng TVL DeFi Toàn cầu", en: "Global Multi-Chain TVL", zh: "全球多链 TVL" })}
                  </span>
                  <strong className="text-xl font-bold tabular-nums text-ink-950 dark:text-paper-50">
                    {formatCompactUsd(defiShowcase.totalTvl)}
                  </strong>
                </div>
                <div className="text-right">
                  <span className="text-ink-500 block text-[11px]">
                    {tx({ vi: "TVL Hệ sinh thái Cardano", en: "Cardano Ecosystem TVL", zh: "卡尔达诺生态 TVL" })}
                  </span>
                  <strong className="text-sm font-bold tabular-nums text-[#146EBE] dark:text-sky-300">
                    {formatCompactUsd(defiShowcase.cardanoTvl)}
                  </strong>
                </div>
              </div>

              <div className="h-2.5 w-full rounded-full overflow-hidden flex bg-paper-200 dark:bg-ink-800">
                {defiShowcase.segments.map((seg) => (
                  <div
                    key={seg.name}
                    style={{ width: `${Math.max(1.5, seg.pct)}%`, backgroundColor: seg.color }}
                    title={`${seg.name}: ${formatCompactUsd(seg.tvl)} (${seg.pct.toFixed(1)}%)`}
                  />
                ))}
              </div>

              <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] tabular-nums">
                {defiShowcase.segments.slice(0, 5).map((seg) => (
                  <span key={seg.name} className="inline-flex items-center gap-1 text-ink-600 dark:text-ink-300">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: seg.color }} />
                    <strong>{seg.name}</strong> {seg.pct.toFixed(1)}%
                  </span>
                ))}
              </div>
            </div>

            {/* Top 5 DeFi Protocols */}
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-paper-200 dark:border-ink-800 text-ink-500">
                    <th className="py-1.5">{tx({ vi: "Giao thức", en: "Protocol", zh: "协议" })}</th>
                    <th className="py-1.5">{tx({ vi: "Mạng chính", en: "Chain", zh: "链" })}</th>
                    <th className="py-1.5 hidden sm:table-cell">{tx({ vi: "Nhóm", en: "Category", zh: "类别" })}</th>
                    <th className="py-1.5 text-right">TVL</th>
                    <th className="py-1.5 text-right">7D %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-paper-200 dark:divide-ink-800 tabular-nums">
                  {defiShowcase.topProtocols.map((p) => {
                    const pos = p.change7d >= 0;
                    return (
                      <tr key={p.name}>
                        <td className="py-2 font-bold text-ink-950 dark:text-paper-50">{p.name}</td>
                        <td className="py-2 font-semibold text-[#146EBE] dark:text-sky-400">{p.chain}</td>
                        <td className="py-2 text-ink-500 hidden sm:table-cell">{p.category}</td>
                        <td className="py-2 text-right font-semibold">{formatCompactUsd(p.tvl)}</td>
                        <td className={`py-2 text-right font-bold ${pos ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                          {pos ? '+' : ''}{p.change7d.toFixed(1)}%
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="pt-3 border-t border-paper-200 dark:border-ink-800 flex flex-wrap items-center justify-between gap-2">
            <Link
              to="/thi-truong/defi-onchain/"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold transition-all active:scale-[0.98]"
            >
              {tx({ vi: "Lọc theo Blockchain & Tính Tổn thất Tạm thời (IL) →", en: "Filter Chains & Calculate Impermanent Loss →", zh: "过滤链并计算无常损失 →" })}
            </Link>
            <Link
              to="/mo-phong/defi-lab/"
              className="text-xs font-semibold text-ink-600 dark:text-ink-300 hover:text-sky-600 transition-colors"
            >
              {tx({ vi: "Mở DeFi Lab 0đ →", en: "Open DeFi Lab →", zh: "打开 DeFi 实验室（¥0）→" })}
            </Link>
          </div>
        </article>
      </div>

      {/* ROW 5: COMPLETE 7-SUBPAGE DEEP-DIVE DIRECTORY + PREDICTION MARKET */}
      <section
        aria-label={tx({ vi: "Danh mục 7 Chuyên trang Con Dữ liệu Thị trường", en: "Specialized Market Subpages Directory", zh: "专业市场子页面目录" })}
        className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-6 sm:p-8 space-y-6"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#146EBE] dark:text-sky-400">
              <Compass className="w-4 h-4" />
              {tx({ vi: "Hệ thống Chuyên trang Con & Công cụ Định lượng", en: "Deep-Dive Subpages & Tools", zh: "深度子页面与工具" })}
            </div>
            <h2 className="font-serif text-2xl font-bold text-ink-950 dark:text-paper-50">
              {tx({ vi: "Truy cập Chuyên sâu Từng Phân khúc Thị trường", en: "Explore Specialized Market Terminals", zh: "探索专业市场终端" })}
            </h2>
          </div>
          <p className="text-xs text-ink-600 dark:text-ink-400 max-w-md">
            {tx({ vi: "Mỗi chuyên trang con tích hợp biểu đồ lịch sử đầy đủ, bảng dữ liệu mở rộng và máy tính tài chính chuyên biệt.", en: "Each dedicated page provides full historical charts, extended live boards, and specialized financial calculators.", zh: "每个专用页面均提供完整的历史图表、扩展的实时看板和专业的金融计算器。" })}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {subpageDirectory.map((sub) => (
            <div
              key={sub.type}
              className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-100/70 dark:bg-ink-950 p-5 flex flex-col justify-between gap-4 hover:border-[#146EBE] transition-colors"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md text-white"
                    style={{ backgroundColor: sub.accentColor }}
                  >
                    {sub.badge}
                  </span>
                  <Activity className="w-3.5 h-3.5 text-ink-400" />
                </div>
                <h3 className="font-serif text-base font-bold text-ink-950 dark:text-paper-50">
                  {isEn ? sub.titleEn : sub.titleVi}
                </h3>
                <p className="text-xs text-ink-600 dark:text-ink-400 leading-relaxed">
                  {sub.toolSummary}
                </p>
              </div>

              <Link
                to={sub.path}
                className="mt-auto inline-flex items-center justify-between px-3.5 py-2 rounded-xl bg-paper-50 dark:bg-ink-900 border border-paper-300 dark:border-ink-700 hover:border-[#146EBE] hover:text-[#146EBE] dark:hover:text-sky-300 text-xs font-bold transition-all active:scale-[0.98]"
              >
                <span>{sub.ctaLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}

          {/* 8th Companion Card: Macro & Market Prediction Arena (/du-bao/) */}
          <div className="rounded-2xl border border-[#146EBE]/40 bg-[#146EBE]/5 dark:bg-sky-950/20 p-5 flex flex-col justify-between gap-4 hover:border-[#146EBE] transition-colors">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-[#146EBE] text-white">
                  {tx({ vi: "Dự báo & Oracle", en: "Crowd & AI Oracle", zh: "预测与 AI 预言机" })}
                </span>
                <TrendingUp className="w-3.5 h-3.5 text-[#146EBE]" />
              </div>
              <h3 className="font-serif text-base font-bold text-ink-950 dark:text-paper-50">
                {tx({ vi: "Sàn Dự báo Vĩ mô & Thị trường", en: "Market Prediction Arena", zh: "预测市场" })}
              </h3>
              <p className="text-xs text-ink-600 dark:text-ink-400 leading-relaxed">
                {tx({ vi: "Kiểm chứng nhận định giá BTC, Vàng SJC, Tỷ giá & Lãi suất Fed bằng VNE Points (0đ rủi ro) đối chiếu Oracle.", en: "Test your thesis on BTC, Gold, USD/VND & Fed rates with VNE Points ($0 risk) and AI Oracle verification.", zh: "使用 VNE 积分（零风险）并在 AI 预言机验证下，测试您对 BTC、黄金、USD/VND 和美联储利率的观点。" })}
              </p>
            </div>

            <Link
              to="/du-bao/"
              className="mt-auto inline-flex items-center justify-between px-3.5 py-2 rounded-xl bg-[#146EBE] hover:bg-[#0f5ba0] text-white text-xs font-bold transition-all active:scale-[0.98]"
            >
              <span>{tx({ vi: "Vào Sàn Dự báo", en: "Enter Prediction Arena", zh: "进入预测市场" })}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
