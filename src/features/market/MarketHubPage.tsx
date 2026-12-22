import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { PageSkeleton } from '../../core/ui/Skeleton.tsx';
import { useSEO } from '../../core/seo/useSEO.ts';
import { useTranslation } from '../../core/i18n/index.ts';
import { callUserAI } from '../ai/userAIService.ts';
import type { MarketType } from '../../core/types/index.ts';
import {
  FALLBACK_MARKET_BUNDLE,
  MARKET_MENU_ITEMS,
  fetchMarketBundle,
  getCachedMarketBundle,
  subscribeBinanceRealtime,
  type MarketBundle,
} from './marketFeedService.ts';
import { buildOverviewFaq } from './overview/overviewContent.ts';
import { EMPTY_SNAPSHOT, overviewSeoDescription, type OverviewSnapshot } from './overview/overviewModel.ts';
import { MarketSidebarWidgets } from './MarketSidebarWidgets.tsx';
import { getLanguage, tx } from '../../core/i18n/i18nService.ts';
import { buildGoldFaq } from './gold/goldContent.ts';
import { findBoardItem, formatThousands, pct, vnTodayLabel, worldVndPerTael } from './gold/goldModel.ts';
import { buildCryptoFaq } from './crypto/cryptoContent.ts';
import { fetchCryptoMarkets, getCachedCryptoMarkets } from './crypto/cryptoMarketsService.ts';
import { formatUsdPrice as formatCoinUsd, vnTimeLabel, type CryptoMarkets } from './crypto/cryptoModel.ts';
import { vcbBankFromBundle } from './fx/fxBundle.ts';
import { buildFxFaq } from './fx/fxContent.ts';
import { fetchFxBanks, getCachedFxBanks } from './fx/fxService.ts';
import { compareBanks, formatRate, type FxBanksData } from './fx/fxModel.ts';
import { FundsSidebarCard } from './funds/FundsSidebarCard.tsx';
import { buildFundsFaq } from './funds/fundsContent.ts';
import { fetchBondCurve, fetchBondMarket, fetchEtfBoard, fetchOpenFunds, getCachedBondCurve, getCachedBondMarket, getCachedEtfBoard, getCachedOpenFunds } from './funds/fundsService.ts';
import { formatGrowth, formatNum as formatFundNum, mainCorpRates, sortEtfs, tenorLabel, typeStats, type BondCurve, type BondMarket, type EtfBoard, type OpenFundsData, type Tenor } from './funds/fundsModel.ts';
import { buildRatesFaq } from './rates/ratesContent.ts';
import { fetchSbvRates, getCachedSbvRates } from './rates/ratesService.ts';
import { countAtCap, formatRatePct, onlineBonus, termStats, type SbvRates } from './rates/ratesModel.ts';
import { buildStockFaq } from './stock/stockContent.ts';
import { buildFuelFaq } from './fuel/fuelContent.ts';
import { priceOf as fuelPriceOf, reviewRows, yearStats as fuelYearStats } from './fuel/fuelModel.ts';
import { buildMacroFaq } from './macro/macroContent.ts';
import { fetchCommodities, fetchFuel, fetchMacroVn, getCachedCommodities, getCachedFuel, getCachedMacroVn } from './macro/macroService.ts';
import { formatNum as formatMacroNum, formatFullDate as formatMacroDate, formatPct as formatMacroPct, imfSeries, toUsd, valueAt, vnDateTime, type CommoditiesData, type FuelData, type MacroVnData } from './macro/macroModel.ts';
import { fetchStockBoard, getCachedStockBoard } from './stock/stockService.ts';
import { buildDefiFaq } from './defi/defiContent.ts';
import {
  fetchDefiActivity,
  fetchDefiOverview,
  fetchDefiStablecoins,
  fetchDefiYields,
  fetchOnchainNetwork,
  getCachedDefiActivity,
  getCachedDefiOverview,
  getCachedDefiStablecoins,
  getCachedDefiYields,
  getCachedOnchainNetwork,
} from './defi/defiService.ts';
import { useAgriPrices } from './agri/useAgriPrices.ts';
import {
  GAS_UNITS,
  btcCostUsd,
  ethCostUsd,
  formatPct as formatDefiPct,
  formatUsdCompact as formatDefiUsd,
  peakInfo,
  vnDateTime as defiDateTime,
  type DefiActivity,
  type DefiOverview,
  type DefiStablecoins,
  type DefiYields,
  type OnchainNetwork,
} from './defi/defiModel.ts';
import { breadth as stockBreadth, foreignFlow as stockForeignFlow, formatMoneyMn, formatPct as formatStockPct, formatPoints, formatSigned as formatStockSigned, isLivePhase, sessionPhase, vnClock, type StockBoard } from './stock/stockModel.ts';

// Mỗi trang con là một gói riêng: mở Giá vàng thì không tải Cổ phiếu, DeFi, Quỹ...
const MarketOverviewSection = lazy(() => import('./overview/MarketOverviewSection.tsx').then((m) => ({ default: m.MarketOverviewSection })));
const GoldPriceSection = lazy(() => import('./gold/GoldPriceSection.tsx').then((m) => ({ default: m.GoldPriceSection })));
const CryptoPriceSection = lazy(() => import('./crypto/CryptoPriceSection.tsx').then((m) => ({ default: m.CryptoPriceSection })));
const FxRateSection = lazy(() => import('./fx/FxRateSection.tsx').then((m) => ({ default: m.FxRateSection })));
const FundsSection = lazy(() => import('./funds/FundsSection.tsx').then((m) => ({ default: m.FundsSection })));
const StockMarketSection = lazy(() => import('./stock/StockMarketSection.tsx').then((m) => ({ default: m.StockMarketSection })));
const RatesSection = lazy(() => import('./rates/RatesSection.tsx').then((m) => ({ default: m.RatesSection })));
const FuelSection = lazy(() => import('./fuel/FuelSection.tsx').then((m) => ({ default: m.FuelSection })));
const MacroSection = lazy(() => import('./macro/MacroSection.tsx').then((m) => ({ default: m.MacroSection })));
const DefiSection = lazy(() => import('./defi/DefiSection.tsx').then((m) => ({ default: m.DefiSection })));
const AgriSection = lazy(() => import('./agri/AgriSection.tsx').then((m) => ({ default: m.AgriSection })));

function formatUsd(val: number, decimals = 2): string {
  if (!Number.isFinite(val)) return '$0.00';
  return `$${val.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`;
}

export const MarketHubPage: React.FC<{ marketType?: MarketType }> = ({ marketType }) => {
  const { isEn } = useTranslation();
  const location = useLocation();

  const activeType: MarketType = useMemo(() => {
    if (marketType) return marketType;
    if (location.pathname.includes('vi-mo-hang-hoa')) return 'macro';
    if (location.pathname.includes('defi-onchain') || location.pathname.includes('defi-cardano')) return 'defi';
    if (location.pathname.includes('gia-nong-san')) return 'agri';
    if (location.pathname.includes('gia-vang')) return 'gold';
    if (location.pathname.includes('gia-crypto')) return 'crypto';
    if (location.pathname.includes('ty-gia')) return 'forex';
    if (location.pathname.includes('lai-suat')) return 'interest_rate';
    if (location.pathname.includes('quy-mo-etf')) return 'funds';
    if (location.pathname.includes('gia-xang-dau')) return 'fuel';
    if (location.pathname.includes('chung-khoan')) return 'stock';
    return 'overview';
  }, [marketType, location.pathname]);

  const lang = getLanguage();
  const activeSpec = MARKET_MENU_ITEMS.find((m) => m.type === activeType) || MARKET_MENU_ITEMS[0];
  const [bundle, setBundle] = useState<MarketBundle>(() => getCachedMarketBundle());
  const todayLabel = vnTodayLabel();
  const baseTitle = activeType === 'overview'
    ? tx({ vi: 'Thị trường hôm nay', en: 'Markets Today', zh: '今日市场' })
    : lang === 'zh' ? activeSpec.titleZh : isEn ? activeSpec.titleEn : activeSpec.titleVi;
  const specTitle = activeType === 'agri' || activeType === 'overview' || activeType === 'defi' || activeType === 'fuel' || activeType === 'macro' || activeType === 'gold' || activeType === 'crypto' || activeType === 'stock' || activeType === 'funds' || activeType === 'interest_rate' || activeType === 'forex' ? `${baseTitle} ${todayLabel}` : baseTitle;
  const specDesc = lang === 'zh' ? activeSpec.descZh : isEn ? activeSpec.descEn : activeSpec.descVi;

  // Live gold figures shared by the FAQ (visible + JSON-LD) and the SEO description
  const goldFaqInput = useMemo(() => {
    const g = bundle.gold;
    const brands = g.brands || [];
    const bar = findBoardItem(brands, 'sjc', 'bar');
    const ring = findBoardItem(brands, 'sjc', 'ring') || findBoardItem(brands, 'pnj', 'ring');
    const usdVnd = g.usdVnd || bundle.forex.usdVnd;
    const worldVnd = worldVndPerTael(g.xauUsd, usdVnd) || g.globalVndPerTael;
    const sjcSell = bar?.sellVnd || g.sjcReferenceSellVnd;
    const sjcBoard = brands.find((b) => b.id === 'sjc');
    return {
      sjcBuy: bar?.buyVnd || g.sjcReferenceBuyVnd || 0,
      sjcSell,
      ringSell: ring?.sellVnd || g.ringSellVnd || 0,
      xauUsd: g.xauUsd,
      usdVnd,
      worldVnd,
      premium: sjcSell - worldVnd,
      premiumPct: pct(sjcSell - worldVnd, worldVnd),
      updatedLabel: sjcBoard?.updatedAt || todayLabel,
      domesticLive: Boolean(g.domesticLive && bar),
    };
  }, [bundle.gold, bundle.forex.usdVnd, todayLabel]);
  const goldFaq = useMemo(() => buildGoldFaq(lang, goldFaqInput), [lang, goldFaqInput]);
  // Live crypto figures shared by the FAQ (visible + JSON-LD) and the SEO description
  const [cryptoMarkets, setCryptoMarkets] = useState<CryptoMarkets | null>(() => getCachedCryptoMarkets());
  const cryptoFaqInput = useMemo(() => {
    const coins = cryptoMarkets?.coins || [];
    const btcCoin = coins.find((c) => c.id === 'bitcoin');
    const ethCoin = coins.find((c) => c.id === 'ethereum');
    const btcT = bundle.crypto.tickers.BTCUSDT;
    const ethT = bundle.crypto.tickers.ETHUSDT;
    return {
      btcUsd: btcT?.price || btcCoin?.price || 0,
      btcCh24h: btcT?.changePercent24h ?? btcCoin?.ch24h ?? 0,
      ethUsd: ethT?.price || ethCoin?.price || 0,
      usdVnd: bundle.forex.usdVnd > 10000 ? bundle.forex.usdVnd : 25450,
      totalMarketCapUsd: bundle.crypto.global?.totalMarketCapUsd || 0,
      btcDominance: bundle.crypto.global?.btcDominance || 0,
      fearGreed: bundle.crypto.fearAndGreed?.[0]?.value ?? 50,
      usdtBuy: cryptoMarkets?.usdtVnd?.buy || 0,
      usdtSell: cryptoMarkets?.usdtVnd?.sell || 0,
      updatedLabel: vnTimeLabel(bundle.crypto.updatedAt) || todayLabel,
    };
    // Prices tick every second; the FAQ only needs a fresh snapshot per minute
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cryptoMarkets, bundle.crypto.updatedAt, bundle.crypto.global, bundle.forex.usdVnd, todayLabel, Math.floor(Date.now() / 60000)]);
  const cryptoFaq = useMemo(() => buildCryptoFaq(lang, cryptoFaqInput), [lang, cryptoFaqInput]);
  // Live FX figures shared by the FAQ (visible + JSON-LD) and the SEO description
  const [fxBanks, setFxBanks] = useState<FxBanksData | null>(() => getCachedFxBanks());
  useEffect(() => {
    if (activeType !== 'forex' && activeType !== 'overview') return;
    let alive = true;
    void fetchFxBanks().then((d) => {
      if (alive && d) setFxBanks(d);
    });
    return () => {
      alive = false;
    };
  }, [activeType]);
  const fxFaqInput = useMemo(() => {
    const banks = fxBanks?.banks?.length ? fxBanks.banks : [];
    const vcb = banks.find((b) => b.id === 'vcb') || vcbBankFromBundle(bundle);
    const all = vcb && !banks.some((b) => b.id === 'vcb') ? [vcb, ...banks] : banks;
    const best = compareBanks(all, 'USD');
    const cross = bundle.forex.crossUsd || {};
    return {
      usdSell: vcb?.rates.USD?.sell || bundle.forex.usdVnd || 0,
      usdBuyTransfer: vcb?.rates.USD?.buyTransfer || 0,
      usdBuyCash: vcb?.rates.USD?.buyCash || 0,
      eurSell: vcb?.rates.EUR?.sell || 0,
      jpySell: vcb?.rates.JPY?.sell || 0,
      updatedLabel: vcb?.updatedAt || todayLabel,
      bestSellBank: best.bestSell?.bankName || '',
      bestSellRate: best.bestSell?.rate.sell || 0,
      bestBuyBank: best.bestBuyTransfer?.bankName || '',
      bestBuyRate: best.bestBuyTransfer?.rate.buyTransfer || 0,
      bankCount: best.quotes.length,
      worldUsd: fxBanks?.market?.usdVnd || cross.VND || 0,
    };
  }, [fxBanks, bundle, todayLabel]);
  const fxFaq = useMemo(() => buildFxFaq(lang, fxFaqInput), [lang, fxFaqInput]);
  // Live stock board shared by the page body, the FAQ (visible + JSON-LD) and the SEO description
  const [stockBoard, setStockBoard] = useState<StockBoard | null>(() => getCachedStockBoard());
  const [stockRefreshing, setStockRefreshing] = useState(false);
  const loadStockBoard = async (force = false) => {
    setStockRefreshing(true);
    try {
      const d = await fetchStockBoard(force);
      if (d) setStockBoard(d);
    } finally {
      setStockRefreshing(false);
    }
  };
  useEffect(() => {
    if (activeType !== 'stock' && activeType !== 'overview') return;
    void loadStockBoard(false);
    // Poll every 30 seconds while the exchange is trading
    const id = window.setInterval(() => {
      if (isLivePhase(sessionPhase()) && document.visibilityState === 'visible') void loadStockBoard(true);
    }, 30_000);
    return () => window.clearInterval(id);
  }, [activeType]);
  const stockFaqInput = useMemo(() => {
    const idx = (sym: string) => stockBoard?.indices.find((i) => i.symbol === sym);
    const stocks = stockBoard?.stocks || [];
    const hose = stockBreadth(stocks, 'HOSE');
    const vni = idx('VNINDEX');
    return {
      vnIndex: vni?.value || 0,
      vnIndexChange: vni?.change || 0,
      vnIndexPct: vni?.pct || 0,
      vn30: idx('VN30')?.value || 0,
      hnx: idx('HNXINDEX')?.value || 0,
      upcom: idx('UPCOMINDEX')?.value || 0,
      hoseValueMn: vni?.valueMn || hose.valueMn,
      up: vni?.up ?? hose.up,
      down: vni?.down ?? hose.down,
      flat: vni?.flat ?? hose.flat,
      foreignNetMn: stockForeignFlow(stocks).netMn,
      updatedLabel: (stockBoard?.updatedAt ? vnClock(stockBoard.updatedAt, false) : '') || todayLabel,
    };
  }, [stockBoard, todayLabel]);
  const stockFaq = useMemo(() => buildStockFaq(lang, stockFaqInput), [lang, stockFaqInput]);
  // Interest rates: SBV policy/interbank feed + live FAQ figures (visible + JSON-LD) and SEO description
  const [sbvRates, setSbvRates] = useState<SbvRates | null>(() => getCachedSbvRates());
  useEffect(() => {
    if (activeType !== 'interest_rate' && activeType !== 'overview') return;
    let alive = true;
    void fetchSbvRates().then((d) => {
      if (alive && d) setSbvRates(d);
    });
    return () => {
      alive = false;
    };
  }, [activeType]);
  const ratesFaqInput = useMemo(() => {
    const banks = bundle.rates.banks || [];
    const c12 = termStats(banks, 'm12', 'counter');
    const o12 = termStats(banks, 'm12', 'online');
    const c6 = termStats(banks, 'm6', 'counter');
    const bonuses = banks.map((b) => onlineBonus(b, 'm12')).filter((v) => v > 0);
    const cpiLatest = bundle.macro?.indicators?.cpiInflation?.latest?.value;
    return {
      updatedLabel: bundle.rates.sourceDate || todayLabel,
      bankCount: banks.length,
      best12Bank: c12.best.map((b) => b.bank).join(', '),
      best12Rate: c12.max,
      best12OnlineBank: o12.best.map((b) => b.bank).join(', '),
      best12OnlineRate: o12.max > c12.max || bonuses.length ? o12.max : 0,
      avg12: c12.avg,
      big4Avg12: c12.big4Avg,
      best6Bank: c6.best.map((b) => b.bank).join(', '),
      best6Rate: c6.max,
      avgOnlineBonus12: bonuses.length ? bonuses.reduce((a, v) => a + v, 0) / banks.length : 0,
      capCount: countAtCap(banks, 'm3', 'counter'),
      interbankOn: sbvRates?.interbank.find((r) => r.term === 'on')?.rate || 0,
      interbankDate: sbvRates?.interbankDate || '',
      refinancing: sbvRates?.policy.find((p) => p.id === 'refinancing')?.rate || 4.5,
      cpi: typeof cpiLatest === 'number' && cpiLatest > 0 ? cpiLatest : 3.3,
    };
  }, [bundle.rates, bundle.macro, sbvRates, todayLabel]);
  const ratesFaq = useMemo(() => buildRatesFaq(lang, ratesFaqInput), [lang, ratesFaqInput]);
  // Macro & commodities: world futures, Petrolimex pump prices, IMF/World Bank series
  const [commodities, setCommodities] = useState<CommoditiesData | null>(() => getCachedCommodities());
  const [fuel, setFuel] = useState<FuelData | null>(() => getCachedFuel());
  const [macroVn, setMacroVn] = useState<MacroVnData | null>(() => getCachedMacroVn());
  const [commRefreshing, setCommRefreshing] = useState(false);
  const loadCommodities = async (force = false) => {
    setCommRefreshing(true);
    try {
      const d = await fetchCommodities(force);
      if (d) setCommodities(d);
    } finally {
      setCommRefreshing(false);
    }
  };
  useEffect(() => {
    if (activeType !== 'macro' && activeType !== 'fuel' && activeType !== 'overview') return;
    let alive = true;
    void loadCommodities(false);
    void fetchFuel().then((d) => {
      if (alive && d) setFuel(d);
    });
    void fetchMacroVn().then((d) => {
      if (alive && d) setMacroVn(d);
    });
    // Futures move all day: refresh every 5 minutes while the tab is visible
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') void loadCommodities(false);
    }, 5 * 60_000);
    return () => {
      alive = false;
      window.clearInterval(id);
    };
  }, [activeType]);
  const macroFaqInput = useMemo(() => {
    const q = (s: string) => commodities?.items.find((i) => i.symbol === s);
    const brent = q('BZ=F');
    const cy = macroVn?.currentYear || new Date().getFullYear();
    const gdp = imfSeries(macroVn, 'NGDP_RPCH');
    return {
      brentUsd: brent ? toUsd(brent.price, brent.currency) : 0,
      brentCh1d: brent?.ch1d ?? null,
      wtiUsd: q('CL=F')?.price || 0,
      goldUsd: q('GC=F')?.price || 0,
      usdVnd: q('USDVND=X')?.price || bundle.forex.usdVnd || 26000,
      ron95: fuelPriceOf(fuel, 'ron95-v'),
      e5: fuelPriceOf(fuel, 'ron92'),
      diesel: fuelPriceOf(fuel, 'do-0001s'),
      fuelEffective: fuel?.effectiveAt ? vnDateTime(fuel.effectiveAt) : '',
      gdpThisYear: valueAt(gdp, cy),
      gdpNextYear: valueAt(gdp, cy + 1),
      cpiThisYear: valueAt(imfSeries(macroVn, 'PCPIPCH'), cy),
      gdpPerCapita: valueAt(imfSeries(macroVn, 'NGDPDPC'), cy),
      thisYear: cy,
      weo: macroVn?.weo || '',
      updatedLabel: (commodities?.updatedAt ? vnDateTime(commodities.updatedAt) : '') || todayLabel,
    };
  }, [commodities, fuel, macroVn, bundle.forex.usdVnd, todayLabel]);
  const macroFaq = useMemo(() => buildMacroFaq(lang, macroFaqInput), [lang, macroFaqInput]);
  // Fuel page: Petrolimex list + every price review since 02/2025
  const [fuelRefreshing, setFuelRefreshing] = useState(false);
  const refreshFuel = async () => {
    setFuelRefreshing(true);
    try {
      const d = await fetchFuel(true);
      if (d) setFuel(d);
    } finally {
      setFuelRefreshing(false);
    }
  };
  const fuelFaqInput = useMemo(() => {
    const history = fuel?.history || [];
    const last = reviewRows(history)[0];
    const year = new Date(Date.now() + 7 * 3600_000).getUTCFullYear();
    const st = fuelYearStats(history, 'ron95-iii', year);
    const day = (t?: number) => (t ? formatMacroDate(t + 7 * 3600, lang) : '');
    return {
      todayLabel,
      reviewLabel: day(last?.t),
      ron95: fuelPriceOf(fuel, 'ron95-iii'),
      ron95Change: last?.changes['ron95-iii'] ?? null,
      e5: fuelPriceOf(fuel, 'ron92'),
      diesel: fuelPriceOf(fuel, 'do-005s'),
      dieselChange: last?.changes['do-005s'] ?? null,
      ron95Zone2: fuelPriceOf(fuel, 'ron95-iii', 2),
      year,
      ups: st?.ups || 0,
      downs: st?.downs || 0,
      high: st?.high.v || 0,
      highLabel: day(st?.high.t),
      low: st?.low.v || 0,
      lowLabel: day(st?.low.t),
    };
  }, [fuel, lang, todayLabel]);
  const fuelFaq = useMemo(() => buildFuelFaq(lang, fuelFaqInput), [lang, fuelFaqInput]);
  // Vietnamese farm prices (/gia-nong-san/)
  const agriUsdVnd = fxFaqInput.worldUsd || bundle.forex.usdVnd || 0;
  const agriCnyVnd = bundle.forex.crossUsd?.CNY > 0 ? agriUsdVnd / bundle.forex.crossUsd.CNY : 0;
  const agri = useAgriPrices(activeType === 'agri', lang, agriUsdVnd, todayLabel, specDesc);
  // DeFi & on-chain: DefiLlama TVL/DEX/fees/stablecoins/yields + Bitcoin/Ethereum network fees
  const [defiOverview, setDefiOverview] = useState<DefiOverview | null>(() => getCachedDefiOverview());
  const [defiActivity, setDefiActivity] = useState<DefiActivity | null>(() => getCachedDefiActivity());
  const [defiStable, setDefiStable] = useState<DefiStablecoins | null>(() => getCachedDefiStablecoins());
  const [defiYields, setDefiYields] = useState<DefiYields | null>(() => getCachedDefiYields());
  const [onchainNet, setOnchainNet] = useState<OnchainNetwork | null>(() => getCachedOnchainNetwork());
  const [defiRefreshing, setDefiRefreshing] = useState(false);
  const loadDefi = async (force = false) => {
    setDefiRefreshing(true);
    try {
      const [o, a, st, y, n] = await Promise.all([
        fetchDefiOverview(force),
        fetchDefiActivity(force),
        fetchDefiStablecoins(force),
        fetchDefiYields(force),
        fetchOnchainNetwork(force),
      ]);
      if (o) setDefiOverview(o);
      if (a) setDefiActivity(a);
      if (st) setDefiStable(st);
      if (y) setDefiYields(y);
      if (n) setOnchainNet(n);
    } finally {
      setDefiRefreshing(false);
    }
  };
  useEffect(() => {
    if (activeType !== 'defi' && activeType !== 'overview') return;
    void loadDefi(false);
    // Gas and Bitcoin fees move fast; DefiLlama figures are cached for 10–45 minutes
    const id = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      void fetchOnchainNetwork(true).then((n) => n && setOnchainNet(n));
    }, 90_000);
    const id2 = window.setInterval(() => {
      if (document.visibilityState === 'visible') void loadDefi(false);
    }, 10 * 60_000);
    return () => {
      window.clearInterval(id);
      window.clearInterval(id2);
    };
  }, [activeType]);
  const defiEthUsd = bundle.crypto.tickers.ETHUSDT?.price || 0;
  const defiBtcUsd = bundle.crypto.tickers.BTCUSDT?.price || 0;
  const defiUsdVnd = bundle.forex.usdVnd > 10000 ? bundle.forex.usdVnd : 26000;
  const defiBankRate12 = useMemo(() => termStats(bundle.rates.banks || [], 'm12', 'counter').avg || 0, [bundle.rates.banks]);
  const defiFaqInput = useMemo(() => {
    const o = defiOverview;
    const peak = peakInfo(o?.history || []);
    const top = o?.protocols?.[0];
    const eth = onchainNet?.eth;
    const btc = onchainNet?.btc;
    return {
      updatedLabel: defiDateTime(o?.updatedAt) || todayLabel,
      totalTvl: o?.totalTvl || 0,
      ch1d: o?.ch1d ?? null,
      ch30d: o?.ch30d ?? null,
      peakTvl: peak.peak,
      peakT: peak.peakT,
      drawdown: peak.drawdown,
      topChains: (o?.chains || []).slice(0, 4).map((c) => ({ name: c.name, share: c.share })),
      topProtocol: top ? { name: top.name, tvl: top.tvl, category: top.category } : null,
      protocolCount: o?.protocolCount || 0,
      stableTotal: defiStable?.total || 0,
      stableCh30d: defiStable?.ch30d ?? null,
      usdtShare: defiStable?.top.find((s) => s.symbol === 'USDT')?.share || 0,
      dexVol24h: defiActivity?.dexs?.totals.total24h || 0,
      fees24h: defiActivity?.fees?.totals.total24h || 0,
      stableAvgApy: defiYields?.stableAvgApy ?? null,
      bankRate12: defiBankRate12,
      ethGwei: eth?.standardGwei || 0,
      ethTransferUsd: eth ? ethCostUsd(eth.standardGwei, defiEthUsd, GAS_UNITS.transfer) : 0,
      btcSatVb: btc?.halfHour || 0,
      btcTxUsd: btc?.halfHour ? btcCostUsd(btc.halfHour, defiBtcUsd) : 0,
      usdVnd: defiUsdVnd,
    };
    // Prices tick every second; the FAQ only needs a fresh snapshot per minute
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defiOverview, defiStable, defiActivity, defiYields, onchainNet, defiBankRate12, defiUsdVnd, todayLabel, Math.floor(Date.now() / 60000)]);
  const defiFaq = useMemo(() => buildDefiFaq(lang, defiFaqInput), [lang, defiFaqInput]);
  // Open-end funds, ETFs and bonds (/quy-mo-etf-trai-phieu/)
  const [openFunds, setOpenFunds] = useState<OpenFundsData | null>(() => getCachedOpenFunds());
  const [etfBoard, setEtfBoard] = useState<EtfBoard | null>(() => getCachedEtfBoard());
  const [bondCurve, setBondCurve] = useState<BondCurve | null>(() => getCachedBondCurve());
  const [bondMarket, setBondMarket] = useState<BondMarket | null>(() => getCachedBondMarket());
  useEffect(() => {
    if (activeType !== 'funds') return;
    let alive = true;
    void fetchOpenFunds().then((d) => alive && d && setOpenFunds(d));
    void fetchEtfBoard().then((d) => alive && d && setEtfBoard(d));
    void fetchBondCurve().then((d) => alive && d && setBondCurve(d));
    void fetchBondMarket().then((d) => alive && d && setBondMarket(d));
    // ETF prices move only while the exchange trades
    const id = window.setInterval(() => {
      if (isLivePhase(sessionPhase()) && document.visibilityState === 'visible') void fetchEtfBoard(true).then((d) => alive && d && setEtfBoard(d));
    }, 60_000);
    return () => {
      alive = false;
      window.clearInterval(id);
    };
  }, [activeType]);
  const fundsFaqInput = useMemo(() => {
    const list = openFunds?.funds || [];
    const stock = typeStats(list, 'STOCK', 'y1');
    const bond = typeStats(list, 'BOND', 'y1');
    const corp = mainCorpRates(bondMarket?.corpRates || []);
    const govTenor: Tenor = 'y10';
    return {
      dateLabel: todayLabel,
      fundCount: list.length,
      stockMedianY1: stock.median,
      stockCountY1: stock.count,
      stockPositiveY1: stock.positive,
      bondMedianY1: bond.median,
      bestBondCode: bond.best?.code || '',
      bestBondY1: bond.best?.y1 ?? null,
      vnindexY1: etfBoard?.benchmarks.VNINDEX?.y1 ?? null,
      etfCount: etfBoard?.etfs.length || 21,
      topEtf: sortEtfs(etfBoard?.etfs || [], 'avgValMn', 'desc')[0]?.s || '',
      gov10: bondCurve?.curve[govTenor] ?? null,
      govTenor,
      deposit12: defiBankRate12,
      corpLo: corp.length ? Math.min(...corp.map((r) => r.lo as number)) : null,
      corpHi: corp.length ? Math.max(...corp.map((r) => r.hi as number)) : null,
    };
  }, [openFunds, etfBoard, bondCurve, bondMarket, defiBankRate12, todayLabel]);
  const fundsFaq = useMemo(() => buildFundsFaq(lang, fundsFaqInput), [lang, fundsFaqInput]);
  // Overview (/thi-truong/): the crypto top-100 feed is normally loaded by CryptoPriceSection
  useEffect(() => {
    if (activeType !== 'overview') return;
    let alive = true;
    void fetchCryptoMarkets().then((d) => {
      if (alive && d) setCryptoMarkets(d);
    });
    return () => {
      alive = false;
    };
  }, [activeType]);
  // One snapshot of every market for the overview board, brief, FAQ and SEO description
  const overviewSnapshot = useMemo<OverviewSnapshot>(() => {
    const g = goldFaqInput;
    const c = cryptoFaqInput;
    const f = fxFaqInput;
    const st = stockFaqInput;
    const r = ratesFaqInput;
    const m = macroFaqInput;
    const d = defiFaqInput;
    const ethCoin = cryptoMarkets?.coins.find((x) => x.id === 'ethereum');
    const goldWorldUsd = m.goldUsd || g.xauUsd || 0;
    const cpi = m.cpiThisYear !== null && m.cpiThisYear !== undefined ? m.cpiThisYear : r.cpi || null;
    return {
      ...EMPTY_SNAPSHOT,
      vnIndex: st.vnIndex,
      vnIndexChange: st.vnIndexChange,
      vnIndexPct: st.vnIndexPct,
      vn30: st.vn30,
      hnx: st.hnx,
      up: st.up || 0,
      down: st.down || 0,
      flat: st.flat || 0,
      hoseValueMn: st.hoseValueMn,
      foreignNetMn: st.foreignNetMn,
      stockLive: Boolean(stockBoard && !stockBoard.stale),
      sjcBuy: g.domesticLive ? g.sjcBuy : 0,
      sjcSell: g.domesticLive ? g.sjcSell : 0,
      ringSell: g.domesticLive ? g.ringSell : 0,
      goldWorldUsd,
      goldWorldVnd: g.worldVnd || 0,
      goldPremium: g.domesticLive ? g.premium : 0,
      goldPremiumPct: g.domesticLive ? g.premiumPct : 0,
      goldLive: g.domesticLive,
      btcUsd: c.btcUsd,
      btcCh24h: c.btcCh24h,
      ethUsd: c.ethUsd,
      ethCh24h: bundle.crypto.tickers.ETHUSDT?.changePercent24h ?? ethCoin?.ch24h ?? 0,
      cryptoCap: c.totalMarketCapUsd,
      fearGreed: bundle.crypto.fearAndGreed?.[0]?.value ?? 0,
      usdtSell: c.usdtSell,
      usdSell: f.usdSell,
      usdBuy: f.usdBuyTransfer,
      usdMarket: f.worldUsd,
      usdMarketPrev: fxBanks?.market?.prevClose || 0,
      bestUsdSellBank: f.bankCount > 1 ? f.bestSellBank : '',
      best12: Math.max(r.best12Rate, r.best12OnlineRate || 0),
      best12Bank: r.best12OnlineRate > r.best12Rate ? r.best12OnlineBank : r.best12Bank,
      avg12: r.avg12,
      big4Avg12: r.big4Avg12,
      bankCount: r.bankCount,
      interbankOn: r.interbankOn,
      refinancing: r.refinancing,
      cpi: typeof cpi === 'number' && cpi > 0 ? cpi : null,
      brentUsd: m.brentUsd,
      brentCh1d: m.brentCh1d,
      ron95: m.ron95,
      e5: m.e5,
      fuelEffective: m.fuelEffective,
      gdpThisYear: m.gdpThisYear,
      thisYear: m.thisYear,
      defiTvl: d.totalTvl,
      defiCh1d: d.ch1d,
      stableTotal: d.stableTotal,
      dexVol24h: d.dexVol24h,
      stableApy: defiYields?.stableMedianApy ?? d.stableAvgApy,
    };
  }, [goldFaqInput, cryptoFaqInput, fxFaqInput, stockFaqInput, ratesFaqInput, macroFaqInput, defiFaqInput, cryptoMarkets, bundle.crypto, stockBoard, fxBanks, defiYields]);
  const overviewFaq = useMemo(() => buildOverviewFaq(lang, overviewSnapshot, todayLabel), [lang, overviewSnapshot, todayLabel]);
  const [cryptoExtraTicker, setCryptoExtraTicker] = useState<{ symbol: string; price: number; ch: number } | null>(null);

  const [refreshing, setRefreshing] = useState(false);
  const [wsLive, setWsLive] = useState(false);
  const [selectedCryptoSymbol, setSelectedCryptoSymbol] = useState('BTCUSDT');


  // Compound Interest Calculator & Loan Decision Simulator state
  const [rateChannel, setRateChannel] = useState<'counter' | 'online'>('counter');
  const [selectedLoanBank, setSelectedLoanBank] = useState<string>('Vietcombank');
  const [principal, setPrincipal] = useState(100000000);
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
    if (activeType === 'gold') {
      return [
        datasetSchema,
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: goldFaq.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a },
          })),
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'VNEconomics', item: 'https://vneconomics.com/' },
            { '@type': 'ListItem', position: 2, name: tx({ vi: 'Thị trường', en: 'Markets', zh: '市场' }), item: 'https://vneconomics.com/thi-truong/' },
            { '@type': 'ListItem', position: 3, name: baseTitle, item: 'https://vneconomics.com/gia-vang/' },
          ],
        },
      ];
    }
    if (activeType === 'crypto') {
      return [
        datasetSchema,
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: cryptoFaq.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a },
          })),
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'VNEconomics', item: 'https://vneconomics.com/' },
            { '@type': 'ListItem', position: 2, name: tx({ vi: 'Thị trường', en: 'Markets', zh: '市场' }), item: 'https://vneconomics.com/thi-truong/' },
            { '@type': 'ListItem', position: 3, name: baseTitle, item: 'https://vneconomics.com/gia-crypto/' },
          ],
        },
      ];
    }
    if (activeType === 'forex') {
      return [
        datasetSchema,
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: fxFaq.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a },
          })),
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'VNEconomics', item: 'https://vneconomics.com/' },
            { '@type': 'ListItem', position: 2, name: tx({ vi: 'Thị trường', en: 'Markets', zh: '市场' }), item: 'https://vneconomics.com/thi-truong/' },
            { '@type': 'ListItem', position: 3, name: baseTitle, item: 'https://vneconomics.com/ty-gia-ngoai-te/' },
          ],
        },
      ];
    }
    if (activeType === 'interest_rate') {
      return [
        { ...datasetSchema, isAccessibleForFree: true, temporalCoverage: todayLabel, url: 'https://vneconomics.com/lai-suat-ngan-hang/' },
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: ratesFaq.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a },
          })),
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'VNEconomics', item: 'https://vneconomics.com/' },
            { '@type': 'ListItem', position: 2, name: tx({ vi: 'Thị trường', en: 'Markets', zh: '市场' }), item: 'https://vneconomics.com/thi-truong/' },
            { '@type': 'ListItem', position: 3, name: baseTitle, item: 'https://vneconomics.com/lai-suat-ngan-hang/' },
          ],
        },
      ];
    }
    if (activeType === 'funds') {
      return [
        { ...datasetSchema, isAccessibleForFree: true, temporalCoverage: todayLabel, url: 'https://vneconomics.com/quy-mo-etf-trai-phieu/' },
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: fundsFaq.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a },
          })),
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'VNEconomics', item: 'https://vneconomics.com/' },
            { '@type': 'ListItem', position: 2, name: tx({ vi: 'Thị trường', en: 'Markets', zh: '市场' }), item: 'https://vneconomics.com/thi-truong/' },
            { '@type': 'ListItem', position: 3, name: baseTitle, item: 'https://vneconomics.com/quy-mo-etf-trai-phieu/' },
          ],
        },
      ];
    }
    if (activeType === 'macro') {
      return [
        { ...datasetSchema, isAccessibleForFree: true, temporalCoverage: todayLabel },
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: macroFaq.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a },
          })),
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'VNEconomics', item: 'https://vneconomics.com/' },
            { '@type': 'ListItem', position: 2, name: tx({ vi: 'Thị trường', en: 'Markets', zh: '市场' }), item: 'https://vneconomics.com/thi-truong/' },
            { '@type': 'ListItem', position: 3, name: baseTitle, item: 'https://vneconomics.com/thi-truong/vi-mo-hang-hoa/' },
          ],
        },
      ];
    }
    if (activeType === 'fuel') {
      return [
        { ...datasetSchema, isAccessibleForFree: true, temporalCoverage: todayLabel },
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: fuelFaq.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a },
          })),
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'VNEconomics', item: 'https://vneconomics.com/' },
            { '@type': 'ListItem', position: 2, name: tx({ vi: 'Thị trường', en: 'Markets', zh: '市场' }), item: 'https://vneconomics.com/thi-truong/' },
            { '@type': 'ListItem', position: 3, name: baseTitle, item: 'https://vneconomics.com/gia-xang-dau/' },
          ],
        },
      ];
    }
    if (activeType === 'agri') {
      return [
        { ...datasetSchema, isAccessibleForFree: true, temporalCoverage: todayLabel },
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: agri.faq.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a },
          })),
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'VNEconomics', item: 'https://vneconomics.com/' },
            { '@type': 'ListItem', position: 2, name: tx({ vi: 'Thị trường', en: 'Markets', zh: '市场' }), item: 'https://vneconomics.com/thi-truong/' },
            { '@type': 'ListItem', position: 3, name: baseTitle, item: 'https://vneconomics.com/gia-nong-san/' },
          ],
        },
      ];
    }
    if (activeType === 'defi') {
      return [
        { ...datasetSchema, isAccessibleForFree: true, temporalCoverage: todayLabel, license: 'https://defillama.com/docs/api' },
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: defiFaq.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a },
          })),
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'VNEconomics', item: 'https://vneconomics.com/' },
            { '@type': 'ListItem', position: 2, name: tx({ vi: 'Thị trường', en: 'Markets', zh: '市场' }), item: 'https://vneconomics.com/thi-truong/' },
            { '@type': 'ListItem', position: 3, name: baseTitle, item: 'https://vneconomics.com/thi-truong/defi-onchain/' },
          ],
        },
      ];
    }
    if (activeType === 'stock') {
      return [
        datasetSchema,
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: stockFaq.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a },
          })),
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'VNEconomics', item: 'https://vneconomics.com/' },
            { '@type': 'ListItem', position: 2, name: tx({ vi: 'Thị trường', en: 'Markets', zh: '市场' }), item: 'https://vneconomics.com/thi-truong/' },
            { '@type': 'ListItem', position: 3, name: baseTitle, item: 'https://vneconomics.com/gia-chung-khoan/' },
          ],
        },
      ];
    }
    if (activeType !== 'overview') {
      return datasetSchema;
    }
    const subItems = MARKET_MENU_ITEMS.filter((m) => m.type !== 'overview').map((m, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: lang === 'zh' ? m.titleZh : isEn ? m.titleEn : m.titleVi,
      url: `https://vneconomics.com${m.path}`,
    }));
    return [
      { ...datasetSchema, isAccessibleForFree: true, temporalCoverage: todayLabel },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: overviewFaq.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'VNEconomics', item: 'https://vneconomics.com/' },
          { '@type': 'ListItem', position: 2, name: tx({ vi: 'Thị trường', en: 'Markets', zh: '市场' }), item: 'https://vneconomics.com/thi-truong/' },
        ],
      },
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
  }, [activeType, activeSpec.path, isEn, lang, specDesc, specTitle, goldFaq, cryptoFaq, fxFaq, stockFaq, ratesFaq, macroFaq, fuelFaq, agri.faq, defiFaq, fundsFaq, overviewFaq, todayLabel, baseTitle]);

  const goldSeoDesc = (() => {
    if (activeType === 'agri') return agri.seoDesc;
    if (activeType === 'overview') return overviewSeoDescription(overviewSnapshot, lang, todayLabel, specDesc);
    if (activeType === 'crypto') {
      const d = cryptoFaqInput;
      if (!d.btcUsd) return specDesc;
      const btcTxt = formatCoinUsd(d.btcUsd);
      const ethTxt = formatCoinUsd(d.ethUsd);
      const chTxt = `${d.btcCh24h >= 0 ? '+' : ''}${d.btcCh24h.toFixed(1)}%`;
      if (lang === 'zh') return `${todayLabel} 比特币价格 ${btcTxt}（24 小时 ${chTxt}），以太坊 ${ethTxt}。前 100 大币种实时行情、越南盾换算、USDT P2P 价格、走势图、热力图与恐慌贪婪指数。`;
      if (isEn) return `Bitcoin price ${todayLabel}: ${btcTxt} (${chTxt} in 24h), Ethereum ${ethTxt}. Live top-100 coin prices in USD and VND, USDT P2P rate, charts, heatmap and the Fear & Greed Index.`;
      return `Giá Bitcoin hôm nay ${todayLabel}: ${btcTxt} (${chTxt} trong 24 giờ), Ethereum ${ethTxt}. Bảng giá 100 đồng lớn nhất theo USD và tiền đồng, giá USDT P2P, biểu đồ, bản đồ nhiệt, chỉ số Sợ hãi & Tham lam.`;
    }
    if (activeType === 'forex') {
      const d = fxFaqInput;
      if (!d.usdSell) return specDesc;
      const usd = formatRate(d.usdSell, lang);
      const buy = formatRate(d.usdBuyTransfer, lang);
      const eur = formatRate(d.eurSell, lang, 'EUR');
      if (lang === 'zh') return `${todayLabel} 美元兑越南盾汇率：Vietcombank 买入 ${buy}、卖出 ${usd}，欧元 ${eur}。比较 Vietcombank、BIDV、Techcombank、Eximbank 牌价，查看 7 天至 1 年走势并换算 20 多种外币。`;
      if (isEn) return `USD to VND today ${todayLabel}: Vietcombank buys at ${buy} and sells at ${usd}, EUR ${eur}. Compare Vietcombank, BIDV, Techcombank and Eximbank, see 7-day to 1-year charts and convert 20+ currencies.`;
      return `Tỷ giá USD hôm nay ${todayLabel}: Vietcombank mua ${buy}, bán ${usd}; Euro ${eur}. So sánh tỷ giá Vietcombank, BIDV, Techcombank, Eximbank, biểu đồ 7 ngày đến 1 năm, quy đổi hơn 20 ngoại tệ.`;
    }
    if (activeType === 'interest_rate') {
      const d = ratesFaqInput;
      if (!d.best12Rate) return specDesc;
      const best = formatRatePct(d.best12Rate, lang);
      const avg = formatRatePct(d.avg12, lang);
      const big4 = formatRatePct(d.big4Avg12, lang);
      const firstBest = d.best12Bank.split(', ')[0];
      if (lang === 'zh') return `${todayLabel} 越南银行存款利率：12 个月最高 ${best}（${firstBest}），市场平均 ${avg}，Big4 ${big4}。比较 ${d.bankCount} 家银行 1–36 个月柜台与线上利率，利息计算器、收益率曲线、国家银行利率与房贷模拟。`;
      if (isEn) return `Vietnam bank deposit rates ${todayLabel}: best 12-month ${best} (${firstBest}), market average ${avg}, Big4 ${big4}. Compare ${d.bankCount} banks from 1 to 36 months at the counter and online, with a savings calculator, yield curve, SBV rates and a mortgage simulator.`;
      return `Lãi suất ngân hàng hôm nay ${todayLabel}: cao nhất 12 tháng ${best} (${firstBest}), bình quân ${avg}, Big4 ${big4}. So sánh lãi suất tiết kiệm ${d.bankCount} ngân hàng kỳ hạn 1 đến 36 tháng tại quầy và online, máy tính tiền lãi, lãi suất NHNN, mô phỏng vay mua nhà.`;
    }
    if (activeType === 'funds') {
      const d = fundsFaqInput;
      if (d.stockMedianY1 === null || d.bondMedianY1 === null) return specDesc;
      const eq = formatGrowth(d.stockMedianY1, lang);
      const bd = formatGrowth(d.bondMedianY1, lang);
      const gov = d.gov10 === null ? '' : `${formatFundNum(d.gov10, lang)}%`;
      const ten = tenorLabel(d.govTenor, lang);
      if (lang === 'zh') return `${todayLabel} 越南基金：债券型 1 年中位数 ${bd}，股票型 ${eq}${gov ? `，${ten} 期政府债收益率 ${gov}` : ''}。比较 ${d.fundCount} 只开放式基金与 ${d.etfCount} 只 ETF 的收益、费用、流动性，并计算费税后收益。`;
      if (isEn) return `Vietnam funds ${todayLabel}: median bond fund ${bd} and equity fund ${eq} over 1 year${gov ? `, ${ten} government bond ${gov}` : ''}. Compare ${d.fundCount} open-end funds and ${d.etfCount} ETFs by return, fees and liquidity, with an after-tax calculator.`;
      return `Quỹ mở, ETF, trái phiếu ${todayLabel}: quỹ trái phiếu 1 năm ${bd}, quỹ cổ phiếu ${eq} (trung vị)${gov ? `, trái phiếu Chính phủ ${ten} ${gov}` : ''}. So sánh ${d.fundCount} quỹ mở và ${d.etfCount} ETF theo lãi lỗ, phí, thanh khoản, tính tiền nhận về sau thuế.`;
    }
    if (activeType === 'stock') {
      const d = stockFaqInput;
      if (!d.vnIndex) return specDesc;
      const vni = formatPoints(d.vnIndex, lang);
      const ch = `${formatStockSigned(d.vnIndexChange, lang)} (${formatStockPct(d.vnIndexPct, lang)})`;
      const val = d.hoseValueMn > 0 ? formatMoneyMn(d.hoseValueMn, lang) : '';
      if (lang === 'zh') return `${todayLabel} VN-Index ${vni} 点 ${ch}，VN30 ${formatPoints(d.vn30, lang)}，HNX ${formatPoints(d.hnx, lang)}${val ? `，HOSE 成交额 ${val}` : ''}。HOSE、HNX 全部股票实时行情、涨跌榜、外资买卖、行业热力图与 1 日至 5 年走势图。`;
      if (isEn) return `VN-Index today ${todayLabel}: ${vni} points ${ch}, VN30 ${formatPoints(d.vn30, lang)}, HNX ${formatPoints(d.hnx, lang)}${val ? `, HOSE turnover ${val}` : ''}. Live prices for every HOSE and HNX stock, top movers, foreign flows, sector heatmap and 1-day to 5-year charts.`;
      return `VN-Index hôm nay ${todayLabel}: ${vni} điểm ${ch}, VN30 ${formatPoints(d.vn30, lang)}, HNX ${formatPoints(d.hnx, lang)}${val ? `, thanh khoản HOSE ${val} đồng` : ''}. Bảng giá toàn bộ cổ phiếu HOSE, HNX, top tăng giảm, khối ngoại, bản đồ nhiệt ngành, biểu đồ 1 ngày đến 5 năm.`;
    }
    if (activeType === 'fuel') {
      const d = fuelFaqInput;
      if (!d.ron95) return specDesc;
      const [r, e, o] = [d.ron95, d.e5, d.diesel].map((v) => formatMacroNum(v, lang, 0));
      if (lang === 'zh') return `${todayLabel} 越南油价：E10 RON 95-III 每升 ${r} 越南盾，E5 RON 92 ${e}，柴油 ${o}。历次调价涨跌、近两年走势图、每月油费计算器与 2027 年税收测算。`;
      if (isEn) return `Vietnam fuel prices ${todayLabel}: E10 RON 95-III ${r} VND/litre, E5 RON 92 ${e}, diesel ${o}. Every price review, a chart of nearly two years, a monthly cost calculator and a 2027 tax what-if.`;
      return `Giá xăng dầu hôm nay ${todayLabel}: xăng E10 RON 95-III ${r} đồng/lít, E5 RON 92 ${e}, dầu diesel ${o}. Mức tăng giảm từng kỳ, biểu đồ gần 2 năm, máy tính tiền xăng và tính thử thuế từ 1/1/2027.`;
    }
    if (activeType === 'macro') {
      const d = macroFaqInput;
      if (!d.brentUsd) return specDesc;
      const brent = formatMacroNum(d.brentUsd, lang, 2);
      const ch = d.brentCh1d === null ? '' : ` (${formatMacroPct(d.brentCh1d, lang, 1)})`;
      const gold = formatMacroNum(d.goldUsd, lang, 0);
      const ron = d.ron95 ? formatMacroNum(d.ron95, lang, 0) : '';
      const gdp = d.gdpThisYear === null ? '' : formatMacroNum(d.gdpThisYear, lang, 1);
      if (lang === 'zh') return `${todayLabel} 布伦特原油 ${brent} 美元/桶${ch}，黄金 ${gold} 美元/盎司${ron ? `，越南 RON 95 汽油 ${ron} 越南盾/升` : ''}${gdp ? `，IMF 预测越南 ${d.thisYear} 年 GDP 增长 ${gdp}%` : ''}。20 种大宗商品行情、越南盾换算、走势图、越南宏观数据与东盟对比。`;
      if (isEn) return `Commodities ${todayLabel}: Brent $${brent}/bbl${ch}, gold $${gold}/oz${ron ? `, Vietnam RON 95 petrol ${ron} VND/litre` : ''}${gdp ? `, IMF sees Vietnam GDP growth of ${gdp}% in ${d.thisYear}` : ''}. 20 commodity prices in USD and dong, charts, Vietnam macro data and an ASEAN comparison.`;
      return `Giá hàng hóa hôm nay ${todayLabel}: dầu Brent ${brent} USD/thùng${ch}, vàng ${gold} USD/ounce${ron ? `, xăng RON 95 ${ron} đ/lít` : ''}${gdp ? `, IMF dự báo GDP Việt Nam ${d.thisYear} tăng ${gdp}%` : ''}. Bảng giá 20 hàng hóa quy đổi tiền đồng, biểu đồ, số liệu vĩ mô Việt Nam và so sánh ASEAN.`;
    }
    if (activeType === 'defi') {
      const d = defiFaqInput;
      if (!d.totalTvl) return specDesc;
      const tvl = formatDefiUsd(d.totalTvl, lang);
      const ch = d.ch1d === null ? '' : ` (${formatDefiPct(d.ch1d, lang, 1)})`;
      const st = d.stableTotal ? formatDefiUsd(d.stableTotal, lang) : '';
      const dex = d.dexVol24h ? formatDefiUsd(d.dexVol24h, lang) : '';
      if (lang === 'zh') return `${todayLabel} DeFi 总锁仓量 ${tvl}${ch}${st ? `，稳定币供应 ${st}` : ''}${dex ? `，DEX 24 小时成交 ${dex}` : ''}。60 条区块链与 150 个协议排名、TVL 走势、协议费用、DeFi 收益对比越南存款利率、以太坊 gas 与比特币手续费。`;
      if (isEn) return `DeFi TVL today ${todayLabel}: ${tvl}${ch}${st ? `, stablecoin supply ${st}` : ''}${dex ? `, DEX volume ${dex} in 24h` : ''}. Rankings of 60 chains and 150 protocols, TVL charts, fees, DeFi yields vs Vietnamese deposit rates, Ethereum gas and Bitcoin fees.`;
      return `TVL DeFi hôm nay ${todayLabel}: ${tvl}${ch}${st ? `, cung stablecoin ${st}` : ''}${dex ? `, khối lượng DEX 24h ${dex}` : ''}. Xếp hạng 60 blockchain, 150 giao thức, biểu đồ TVL, phí giao thức, lợi suất DeFi so với lãi tiết kiệm, phí gas Ethereum và phí Bitcoin.`;
    }
    if (activeType !== 'gold') return specDesc;
    const sell = formatThousands(goldFaqInput.sjcSell, lang);
    const buy = formatThousands(goldFaqInput.sjcBuy, lang);
    if (lang === 'zh') return `${todayLabel} 越南金价：SJC 金条买入 ${buy}、卖出 ${sell}（千越南盾/两），9999 金戒指、PNJ 报价，国际金价换算与国内溢价走势图。`;
    if (isEn) return `Vietnam gold price ${todayLabel}: SJC bars buy ${buy}, sell ${sell} (thousand VND/tael), 9999 rings, PNJ board, world gold converted to VND and the domestic premium chart.`;
    return `Giá vàng hôm nay ${todayLabel}: SJC mua ${buy}, bán ${sell} (nghìn đồng/lượng), nhẫn 9999, bảng giá PNJ, vàng thế giới quy đổi và biểu đồ chênh lệch trong nước.`;
  })();

  useSEO({
    title: activeType === 'gold'
      ? `${specTitle}: ${tx({ vi: 'SJC, nhẫn 9999, PNJ, thế giới', en: 'SJC, 9999 rings, PNJ, world gold', zh: 'SJC、9999 金戒指、PNJ、国际金价' })} | VNEconomics`
      : activeType === 'crypto'
        ? `${specTitle}: ${tx({ vi: 'BTC, ETH, USDT/VND, top 100', en: 'BTC, ETH, USDT/VND, top 100', zh: 'BTC、ETH、USDT/越南盾、前100' })} | VNEconomics`
        : activeType === 'forex'
          ? `${specTitle}: ${tx({ vi: 'USD, Euro, Yên, so sánh ngân hàng', en: 'USD, EUR, JPY, bank comparison', zh: '美元、欧元、日元、银行比较' })} | VNEconomics`
        : activeType === 'stock'
          ? `${specTitle}: ${tx({ vi: 'VN-Index, VN30, bảng giá cổ phiếu', en: 'VN-Index, VN30, live price board', zh: 'VN-Index、VN30、股票行情表' })} | VNEconomics`
        : activeType === 'funds'
          ? `${specTitle}: ${tx({ vi: 'so sánh lãi lỗ, phí, lợi suất', en: 'returns, fees and yields compared', zh: '收益、费用与收益率对比' })} | VNEconomics`
        : activeType === 'macro'
          ? `${specTitle}: ${tx({ vi: 'dầu Brent, vàng, cà phê, xăng, GDP, CPI', en: 'Brent, gold, coffee, fuel, GDP, CPI', zh: '布伦特原油、黄金、咖啡、油价、GDP、CPI' })} | VNEconomics`
        : activeType === 'fuel'
          ? `${specTitle}: ${tx({ vi: 'E10 RON 95, E5 RON 92, dầu diesel', en: 'E10 RON 95, E5 RON 92, diesel', zh: 'E10 RON 95、E5 RON 92、柴油' })} | VNEconomics`
        : activeType === 'agri'
          ? `${specTitle}: ${tx({ vi: 'cà phê, hồ tiêu, lúa gạo, sầu riêng', en: 'coffee, pepper, rice, durian', zh: '咖啡、胡椒、大米、榴莲' })} | VNEconomics`
        : activeType === 'defi'
          ? `${specTitle}: ${tx({ vi: 'TVL, stablecoin, DEX, lợi suất, phí gas', en: 'TVL, stablecoins, DEX, yields, gas', zh: 'TVL、稳定币、DEX、收益率、Gas' })} | VNEconomics`
        : activeType === 'interest_rate'
          ? `${specTitle}: ${tx({ vi: `tiết kiệm 1–36 tháng, so sánh ${bundle.rates.banks.length} ngân hàng`, en: `1–36 month deposits, ${bundle.rates.banks.length} banks compared`, zh: `1–36 个月存款，${bundle.rates.banks.length} 家银行比较` })} | VNEconomics`
        : activeType === 'overview'
          ? `${specTitle}: ${tx({ vi: 'VN-Index, giá vàng, Bitcoin, tỷ giá, lãi suất', en: 'VN-Index, gold, Bitcoin, FX, deposit rates', zh: 'VN-Index、金价、比特币、汇率、利率' })} | VNEconomics`
        : isEn ? `${specTitle} | VNEconomics Market Data` : `${specTitle} | Dữ liệu Thị trường VNEconomics`,
    description: goldSeoDesc,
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


  const fngLatest = bundle.crypto.fearAndGreed?.[0];

  // Coins outside the 7 streamed tickers still feed the sidebar position calculator
  const sidebarBundle = useMemo(() => {
    if (!cryptoExtraTicker || bundle.crypto.tickers[cryptoExtraTicker.symbol]) return bundle;
    const { symbol, price, ch } = cryptoExtraTicker;
    return {
      ...bundle,
      crypto: {
        ...bundle.crypto,
        tickers: {
          ...bundle.crypto.tickers,
          [symbol]: { symbol, price, changePercent24h: ch, high24h: price, low24h: price, quoteVolume: 0 },
        },
      },
    };
  }, [bundle, cryptoExtraTicker]);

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
            ETH: <strong>{formatUsd(bundle.crypto.tickers.ETHUSDT?.price || 0, 0)}</strong>
          </span>
          {stockFaqInput.vnIndex > 0 && (
            <span>
              VN-Index: <strong>{stockFaqInput.vnIndex.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>{' '}
              <span className={stockFaqInput.vnIndexPct >= 0 ? 'text-emerald-300' : 'text-rose-300'}>
                {stockFaqInput.vnIndexPct >= 0 ? '+' : ''}{stockFaqInput.vnIndexPct.toFixed(2)}%
              </span>
            </span>
          )}
          <span>
            XAU: <strong>{formatUsd(bundle.gold.xauUsd || 0, 2)}</strong>
          </span>
          {goldFaqInput.domesticLive && goldFaqInput.sjcSell > 0 && (
            <span>
              SJC: <strong>{(goldFaqInput.sjcSell / 1e6).toLocaleString('en-US', { maximumFractionDigits: 1 })}M</strong>
            </span>
          )}
          <span>
            USD/VND: <strong>{Math.round(fxFaqInput.usdSell || bundle.forex.usdVnd || 25450).toLocaleString('en-US')}</strong>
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
                {tx({ vi: "Nguồn", en: "Sources", zh: "来源" })}: {activeSpec.sourceLabel}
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

        {/* Sub-navigation across the overview and every market page */}
        <nav
          aria-label={tx({ vi: "Chuyên mục dữ liệu thị trường", en: "Market data categories", zh: "市场数据分类" })}
          className="pt-4 border-t border-paper-200 dark:border-ink-800 flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5"
        >
          {MARKET_MENU_ITEMS.map((item) => {
            const isTabActive = activeType === item.type;
            const shortLabels: Record<MarketType, { vi: string; en: string; zh: string }> = {
              overview: { vi: 'Tổng quan', en: 'Overview', zh: '总览' },
              gold: { vi: 'Giá vàng', en: 'Gold', zh: '金价' },
              crypto: { vi: 'Giá Crypto', en: 'Crypto', zh: '加密货币' },
              forex: { vi: 'Tỷ giá FX', en: 'FX Rates', zh: '汇率' },
              stock: { vi: 'Chứng khoán', en: 'Equities', zh: '股票' },
              funds: { vi: 'Quỹ, ETF & Trái phiếu', en: 'Funds & Bonds', zh: '基金与债券' },
              interest_rate: { vi: 'Lãi suất & Vay', en: 'Bank Rates & Loan', zh: '利率与贷款' },
              agri: { vi: 'Nông sản', en: 'Farm Prices', zh: '农产品' },
              macro: { vi: 'Vĩ mô & Hàng hóa', en: 'Macro & Oil', zh: '宏观与大宗商品' },
              fuel: { vi: 'Xăng dầu', en: 'Fuel', zh: '油价' },
              defi: { vi: 'DeFi On-chain', en: 'On-chain DeFi', zh: '链上 DeFi' },
            };
            const tabLabel = lang === 'zh' ? shortLabels[item.type].zh : isEn ? shortLabels[item.type].en : shortLabels[item.type].vi;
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
        <Suspense fallback={<PageSkeleton />}>
        <MarketOverviewSection
          lang={lang}
          todayLabel={todayLabel}
          snapshot={overviewSnapshot}
          faq={overviewFaq}
          bundle={bundle}
          wsLive={wsLive}
          stockBoard={stockBoard}
          cryptoMarkets={cryptoMarkets}
          fxBanks={fxBanks}
          sbvRates={sbvRates}
          commodities={commodities}
          fuel={fuel}
          macroVn={macroVn}
          defiOverview={defiOverview}
          defiStable={defiStable}
          defiActivity={defiActivity}
          onchainNet={onchainNet}
        />
        </Suspense>
      ) : (
        /* Main Content Grid for Dedicated Subpages */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-8 space-y-6">
            <Suspense fallback={<PageSkeleton />}>
            {/* 2. GOLD PRICES: official SJC/PNJ boards, history chart, converter, FAQ */}
            {activeType === 'gold' && <GoldPriceSection bundle={bundle} lang={lang} faq={goldFaq} />}

          {/* 3. CRYPTO & DIGITAL ASSETS: top 100, per-coin chart, heatmap, converter, FAQ */}
          {activeType === 'crypto' && (
            <CryptoPriceSection
              bundle={bundle}
              lang={lang}
              faq={cryptoFaq}
              onMarkets={setCryptoMarkets}
              onSelectCoin={(pair, price, ch) => {
                setSelectedCryptoSymbol(pair);
                setCryptoExtraTicker({ symbol: pair, price, ch });
              }}
            />
          )}

          {/* 4. FOREX: bank comparison, Vietcombank history chart, converter, full table, FAQ */}
          {activeType === 'forex' && <FxRateSection bundle={bundle} banksData={fxBanks} lang={lang} faq={fxFaq} />}

          {/* 5. INTEREST RATES: headline, ranking by term, calculator, full table, yield curve, history, SBV, loan simulator, FAQ */}
          {activeType === 'interest_rate' && (
            <RatesSection
              bundle={bundle}
              lang={lang}
              faq={ratesFaq}
              sbv={sbvRates}
              channel={rateChannel}
              onChannel={setRateChannel}
              selectedBank={selectedLoanBank}
              onSelectBank={setSelectedLoanBank}
            />
          )}

          {/* OPEN-END FUNDS, ETFS, BONDS: comparison, fund table and detail, ETFs, yields, corporate bonds, calculator, FAQ */}
          {activeType === 'funds' && <FundsSection lang={lang} faq={fundsFaq} funds={openFunds} etf={etfBoard} curve={bondCurve} bonds={bondMarket} deposit12={defiBankRate12} />}

          {/* 6. STOCK MARKET: indices, chart, breadth, heatmap, movers, foreign flows, price board, calculator, FAQ */}
          {activeType === 'stock' && (
            <StockMarketSection
              board={stockBoard}
              lang={lang}
              faq={stockFaq}
              refreshing={stockRefreshing}
              onRefresh={() => void loadStockBoard(true)}
            />
          )}

          {/* 7. COMMODITIES & VIETNAM MACRO: world futures, Petrolimex fuel, GSO + IMF/World Bank, ASEAN, FAQ */}
          {activeType === 'macro' && (
            <MacroSection
              lang={lang}
              faq={macroFaq}
              commodities={commodities}
              fuel={fuel}
              macro={macroVn}
              usdVndFallback={bundle.forex.usdVnd}
              refreshing={commRefreshing}
              onRefresh={() => void loadCommodities(true)}
            />
          )}

          {/* 7b. FUEL: Petrolimex prices, reviews, chart, cost calculator, tax what-if, FAQ */}
          {activeType === 'fuel' && (
            <FuelSection
              lang={lang}
              faq={fuelFaq}
              fuel={fuel}
              commodities={commodities}
              usdVndFallback={bundle.forex.usdVnd}
              refreshing={fuelRefreshing}
              onRefresh={() => void refreshFuel()}
            />
          )}

          {/* FARM PRICES: coffee, pepper, rice, durian, fruit, history and seasonality, FAQ */}
          {activeType === 'agri' && (
            <AgriSection
              lang={lang}
              data={agri.data}
              faq={agri.faq}
              usdVnd={agriUsdVnd}
              cnyVnd={agriCnyVnd}
              loading={agri.loading}
              onRefresh={agri.refresh}
            />
          )}

          {/* 8. DEFI & ON-CHAIN: TVL history, chains, protocols, DEX, fees, stablecoins, yields, network fees, FAQ */}
          {activeType === 'defi' && (
            <DefiSection
              lang={lang}
              faq={defiFaq}
              overview={defiOverview}
              activity={defiActivity}
              stable={defiStable}
              yields={defiYields}
              network={onchainNet}
              ethUsd={defiEthUsd}
              btcUsd={defiBtcUsd}
              usdVnd={defiUsdVnd}
              bankRate12={defiBankRate12}
              refreshing={defiRefreshing}
              onRefresh={() => void loadDefi(true)}
            />
          )}
            </Suspense>
          </section>

          <MarketSidebarWidgets
            activeType={activeType}
            agriItems={agri.data?.items}
            bundle={sidebarBundle}
            selectedCryptoSymbol={selectedCryptoSymbol}
            selectedLoanBank={selectedLoanBank}
            rateChannel={rateChannel}
            principal={principal}
            setPrincipal={setPrincipal}
            years={years}
            setYears={setYears}
            isEn={isEn}
            fundsCard={activeType === 'funds' ? <FundsSidebarCard funds={openFunds} etf={etfBoard} curve={bondCurve} deposit12={defiBankRate12} lang={lang} /> : null}
          />
        </div>
      )}
    </div>
  );
};
