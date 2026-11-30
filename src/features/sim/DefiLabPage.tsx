import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  ArrowLeftRight,
  Bot,
  Coins,
  ExternalLink,
  Flame,
  Landmark,
  Layers,
  Loader2,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Wallet,
  Zap,
} from 'lucide-react';
import { useTranslation } from '../../core/i18n/index.ts';
import { useSEO } from '../../core/seo/useSEO.ts';
import { callUserAI } from '../ai/userAIService.ts';
import { getPointsState, POINTS_UPDATED_EVENT } from '../game/vneGameService.ts';
import {
  fetchMarketBundle,
  getCachedMarketBundle,
  subscribeBinanceRealtime,
  type MarketBundle,
} from '../market/marketFeedService.ts';
import {
  connectCardanoWallet,
  connectEvmTestnetWallet,
  detectCardanoWallets,
  executeCardanoTestnetOnChainAction,
  executeEvmTestnetOnChainAction,
  formatWalletError,
  switchToBaseSepolia,
} from '../web3/multiChainWalletService.ts';
import { useWalletSession } from '../web3/useWalletSession.ts';
import {
  computeCompoundingMetrics,
  computeImpermanentLossAndNetReturn,
  computeKinkedInterestRate,
  DEFI_CRISIS_SCENARIOS,
  evaluateLendingPosition,
  generateAmmCurvePoints,
  generateKinkedRateCurve,
  simulateAmmV2Swap,
  simulateFlashLoanArbitrage,
  simulateMevSandwich,
  type DefiCrisisScenario,
} from './defiModelsService.ts';
import {
  computeSandboxAccruedRewardVne,
  DEFI_HARVEST_BONUS_VNE,
  DEFI_POOL_CATALOG,
  DEFI_STAKE_BONUS_VNE,
  getDefiStakes,
  harvestOnChainDefiStake,
  harvestSandboxDefiStake,
  recordOnChainDefiStake,
  SIM_MENU_ITEMS,
  stakeSandboxDefiPool,
  VNE_EVM_TREASURY_ADDRESS,
} from './simLabsService.ts';
import { SimSidebarLayout } from './SimSidebarLayout.tsx';

type DefiTabId = 'amm' | 'lending' | 'staking' | 'stress';

export const DefiLabPage: React.FC = () => {
  const { isEn } = useTranslation();
  const meta = SIM_MENU_ITEMS.find((m) => m.slug === 'defi-lab') || SIM_MENU_ITEMS[8];

  useSEO({
    title: isEn
      ? 'DeFi Protocol & Quantitative Lab (AMM, Lending, Staking, MEV) | VNEconomics'
      : 'Phòng Thí nghiệm DeFi Định lượng & On-chain Testnet | VNEconomics',
    description: isEn ? meta.descEn : meta.descVi,
    canonicalPath: '/mo-phong/defi-lab/',
  });

  const [activeTab, setActiveTab] = useState<DefiTabId>('amm');
  const [points, setPoints] = useState(() => getPointsState().totalPoints);
  const [notice, setNotice] = useState<{ ok: boolean; msg: string } | null>(null);

  // Live Market Data (Binance WS + DeFiLlama)
  const [bundle, setBundle] = useState<MarketBundle>(() => getCachedMarketBundle());
  const [wsLive, setWsLive] = useState(false);

  // Shared Persistent Web3 Wallet Session
  const { evm, cardano, setEvm, setCardano } = useWalletSession();
  const [cardanoWallets] = useState<string[]>(() => detectCardanoWallets());
  const [activeChainMode, setActiveChainMode] = useState<'evm' | 'cardano'>('evm');
  const [onChainBusy, setOnChainBusy] = useState(false);

  // Module 1: AMM DEX & Concentrated Liquidity
  const [ammPair, setAmmPair] = useState<'ETH/USDC' | 'ADA/USDC' | 'BTC/USDC'>('ADA/USDC');
  const [poolTvlUsd, setPoolTvlUsd] = useState(2_000_000);
  const [dailyVolumeUsd, setDailyVolumeUsd] = useState(650_000);
  const [swapInputUsd, setSwapInputUsd] = useState(25_000);
  const [feeTierPct, setFeeTierPct] = useState<0.05 | 0.3 | 1.0>(0.3);
  const [maxSlippagePct, setMaxSlippagePct] = useState(0.5);
  const [ilPriceChangePct, setIlPriceChangePct] = useState(50);
  const [lpDepositUsd, setLpDepositUsd] = useState(10_000);
  const [lpHoldingDays, setLpHoldingDays] = useState(30);
  const [concentratedMode, setConcentratedMode] = useState(false);
  const [v3LowerPct, setV3LowerPct] = useState(-25);
  const [v3UpperPct, setV3UpperPct] = useState(40);

  // Module 2: Lending, Borrowing & Liquidation
  const [utilizationPct, setUtilizationPct] = useState(72);
  const [collateralAsset, setCollateralAsset] = useState<'ETH' | 'BTC' | 'ADA'>('ETH');
  const [collateralAmount, setCollateralAmount] = useState(5);
  const [borrowAmountUsd, setBorrowAmountUsd] = useState(6_500);
  const [loopCount, setLoopCount] = useState(0);

  // Module 3: Dual-Mode Staking & Auto-Vaults
  const [stakeMode, setStakeMode] = useState<'sandbox' | 'onchain'>('sandbox');
  const [sandboxAmountVne, setSandboxAmountVne] = useState(50);
  const [stakes, setStakes] = useState(() => getDefiStakes());
  const [nowTick, setNowTick] = useState(() => Date.now());
  const [compPrincipal, setCompPrincipal] = useState(10_000);
  const [compAprPct, setCompAprPct] = useState(14);
  const [compFreq, setCompFreq] = useState<365 | 52 | 12 | 4>(52);
  const [compGasUsd, setCompGasUsd] = useState(3.5);

  // Module 4: Crisis Stress-Test, MEV & Flash Loan
  const [selectedCrisisId, setSelectedCrisisId] = useState<DefiCrisisScenario['id']>('flash_crash');
  const [mevSwapUsd, setMevSwapUsd] = useState(15_000);
  const [mevSlippagePct, setMevSlippagePct] = useState(3.0);
  const [flashLoanUsd, setFlashLoanUsd] = useState(100_000);
  const [flashSpreadPct, setFlashSpreadPct] = useState(1.1);
  const [flashResultVisible, setFlashResultVisible] = useState(false);

  // Module 5: AI DeFi Risk Advisor (BYOK)
  const [aiAdvice, setAiAdvice] = useState('');
  const [aiBusy, setAiBusy] = useState(false);

  useEffect(() => {
    const syncPts = () => setPoints(getPointsState().totalPoints);
    window.addEventListener(POINTS_UPDATED_EVENT, syncPts);
    return () => window.removeEventListener(POINTS_UPDATED_EVENT, syncPts);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setNowTick(Date.now()), 5000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    void fetchMarketBundle(false).then((next) => setBundle(next));
    const unsub = subscribeBinanceRealtime(['BTCUSDT', 'ETHUSDT', 'ADAUSDT'], (sym, price, pct) => {
      setWsLive(true);
      setBundle((prev) => ({
        ...prev,
        crypto: {
          ...prev.crypto,
          tickers: {
            ...prev.crypto.tickers,
            [sym]: {
              ...(prev.crypto.tickers[sym] || { symbol: sym, high24h: price, low24h: price, quoteVolume: 0 }),
              symbol: sym,
              price,
              changePercent24h: pct,
            },
          },
        },
      }));
    });
    return () => unsub();
  }, []);

  const livePrices = useMemo(() => {
    const btc = bundle.crypto.tickers.BTCUSDT?.price || 88500;
    const eth = bundle.crypto.tickers.ETHUSDT?.price || 3150;
    const ada = bundle.crypto.tickers.ADAUSDT?.price || 0.78;
    return { BTC: btc, ETH: eth, ADA: ada };
  }, [bundle.crypto.tickers]);

  const activeTokenPrice =
    ammPair === 'BTC/USDC' ? livePrices.BTC : ammPair === 'ETH/USDC' ? livePrices.ETH : livePrices.ADA;

  // Derived Calculations
  const ammSwap = useMemo(() => {
    const reserveUsdSide = poolTvlUsd / 2;
    const reserveTokenSide = reserveUsdSide / Math.max(0.01, activeTokenPrice);
    return simulateAmmV2Swap({
      reserveA: reserveUsdSide,
      reserveB: reserveTokenSide,
      amountInA: swapInputUsd,
      feePct: feeTierPct,
      maxSlippagePct,
    });
  }, [poolTvlUsd, activeTokenPrice, swapInputUsd, feeTierPct, maxSlippagePct]);

  const ammCurvePts = useMemo(() => {
    const reserveUsdSide = poolTvlUsd / 2;
    const reserveTokenSide = reserveUsdSide / Math.max(0.01, activeTokenPrice);
    return generateAmmCurvePoints(reserveUsdSide, reserveTokenSide, 26);
  }, [poolTvlUsd, activeTokenPrice]);

  const ilAnalysis = useMemo(
    () =>
      computeImpermanentLossAndNetReturn({
        initialDepositUsd: lpDepositUsd,
        priceChangePct: ilPriceChangePct,
        poolTvlUsd,
        dailyVolumeUsd,
        feeTierPct,
        holdingDays: lpHoldingDays,
        concentratedMode,
        lowerBoundPct: v3LowerPct,
        upperBoundPct: v3UpperPct,
      }),
    [
      lpDepositUsd,
      ilPriceChangePct,
      poolTvlUsd,
      dailyVolumeUsd,
      feeTierPct,
      lpHoldingDays,
      concentratedMode,
      v3LowerPct,
      v3UpperPct,
    ],
  );

  const kinkedPoint = useMemo(() => computeKinkedInterestRate({ utilizationPct }), [utilizationPct]);
  const kinkedCurve = useMemo(() => generateKinkedRateCurve(80), []);

  const lendingEval = useMemo(() => {
    const colPrice = livePrices[collateralAsset];
    const maxLtv = collateralAsset === 'ADA' ? 70 : 80;
    const liqThresh = collateralAsset === 'ADA' ? 76 : 85;
    return evaluateLendingPosition({
      collateralAmount,
      collateralPriceUsd: colPrice,
      maxLtvPct: maxLtv,
      liqThresholdPct: liqThresh,
      borrowAmountUsd,
      supplyApyPct: kinkedPoint.supplyApyPct,
      borrowApyPct: kinkedPoint.borrowApyPct,
      loopCount,
    });
  }, [livePrices, collateralAsset, collateralAmount, borrowAmountUsd, kinkedPoint, loopCount]);

  const compounding = useMemo(
    () =>
      computeCompoundingMetrics({
        principal: compPrincipal,
        aprPct: compAprPct,
        compoundsPerYear: compFreq,
        gasFeePerHarvest: compGasUsd,
        durationDays: 365,
      }),
    [compPrincipal, compAprPct, compFreq, compGasUsd],
  );

  const activeCrisis = useMemo(
    () => DEFI_CRISIS_SCENARIOS.find((s) => s.id === selectedCrisisId) || DEFI_CRISIS_SCENARIOS[0],
    [selectedCrisisId],
  );

  const crisisImpact = useMemo(() => {
    const shockedPrice = livePrices[collateralAsset] * (1 + activeCrisis.priceShockPct / 100);
    const stressedLending = evaluateLendingPosition({
      collateralAmount,
      collateralPriceUsd: Math.max(0.01, shockedPrice),
      maxLtvPct: collateralAsset === 'ADA' ? 70 : 80,
      liqThresholdPct: collateralAsset === 'ADA' ? 76 : 85,
      borrowAmountUsd,
      supplyApyPct: computeKinkedInterestRate({ utilizationPct: activeCrisis.utilizationTargetPct }).supplyApyPct,
      borrowApyPct: computeKinkedInterestRate({ utilizationPct: activeCrisis.utilizationTargetPct }).borrowApyPct,
      loopCount,
    });
    const stressedIl = computeImpermanentLossAndNetReturn({
      initialDepositUsd: lpDepositUsd,
      priceChangePct: activeCrisis.priceShockPct,
      poolTvlUsd,
      dailyVolumeUsd,
      feeTierPct,
      holdingDays: lpHoldingDays,
      concentratedMode,
      lowerBoundPct: v3LowerPct,
      upperBoundPct: v3UpperPct,
    });
    return { stressedLending, stressedIl };
  }, [
    livePrices,
    collateralAsset,
    activeCrisis,
    collateralAmount,
    borrowAmountUsd,
    loopCount,
    lpDepositUsd,
    poolTvlUsd,
    dailyVolumeUsd,
    feeTierPct,
    lpHoldingDays,
    concentratedMode,
    v3LowerPct,
    v3UpperPct,
  ]);

  const mevResult = useMemo(
    () =>
      simulateMevSandwich({
        poolReserveUsd: poolTvlUsd,
        userSwapUsd: mevSwapUsd,
        maxSlippagePct: mevSlippagePct,
      }),
    [poolTvlUsd, mevSwapUsd, mevSlippagePct],
  );

  const flashResult = useMemo(
    () =>
      simulateFlashLoanArbitrage({
        loanAmountUsd: flashLoanUsd,
        dexSpreadPct: flashSpreadPct,
      }),
    [flashLoanUsd, flashSpreadPct],
  );

  const refreshPoints = (ok: boolean, msg: string) => {
    setPoints(getPointsState().totalPoints);
    setNotice({ ok, msg });
  };

  // Wallet Handlers
  const handleConnectEvm = async () => {
    try {
      const state = await connectEvmTestnetWallet();
      setEvm(state);
      setActiveChainMode('evm');
      setNotice({
        ok: !state.isMainnetDanger,
        msg: state.isMainnetDanger
          ? isEn
            ? 'Mainnet detected! Switch to Base Sepolia Testnet before executing on-chain DeFi.'
            : 'Phát hiện mạng Mainnet! Hãy chuyển sang Base Sepolia Testnet trước khi thực hiện DeFi.'
          : isEn
            ? `Connected ${state.walletName} (${state.networkName}).`
            : `Đã kết nối ${state.walletName} (${state.networkName}).`,
      });
    } catch (err) {
      setNotice({ ok: false, msg: formatWalletError(err, 'EVM connection failed.') });
    }
  };

  const handleConnectCardano = async (walletId: string) => {
    try {
      const state = await connectCardanoWallet(walletId);
      setCardano(state);
      setActiveChainMode('cardano');
      setNotice({
        ok: state.isTestnet,
        msg: state.isMainnetDanger
          ? isEn
            ? 'Cardano wallet is on Mainnet. Please switch to Preprod Testnet.'
            : 'Ví Cardano đang ở Mainnet. Vui lòng chuyển sang Preprod Testnet.'
          : isEn
            ? `Connected Cardano ${walletId.toUpperCase()} (Preprod Testnet).`
            : `Đã kết nối ví Cardano ${walletId.toUpperCase()} (Preprod Testnet).`,
      });
    } catch (err) {
      setNotice({ ok: false, msg: formatWalletError(err, 'Cardano connection failed.') });
    }
  };

  const runOnChainTestnetTx = async (actionTag: string, valueWeiHex?: string) => {
    if (activeChainMode === 'evm') {
      if (!evm) throw new Error(isEn ? 'Connect EVM Testnet wallet first.' : 'Vui lòng kết nối ví EVM Testnet trước.');
      return executeEvmTestnetOnChainAction({
        evm,
        toAddress: VNE_EVM_TREASURY_ADDRESS,
        actionTag,
        valueWeiHex,
      });
    }
    if (!cardano) {
      throw new Error(
        isEn ? 'Connect Cardano Preprod Testnet wallet first.' : 'Vui lòng kết nối ví Cardano Preprod Testnet trước.',
      );
    }
    return executeCardanoTestnetOnChainAction({ cardano, actionTag });
  };

  const handleAskAiAdvisor = async () => {
    setAiBusy(true);
    setAiAdvice('');
    try {
      const prompt = isEn
        ? `Act as a senior DeFi Risk Strategist. Evaluate this user's DeFi lab setup:
1) AMM LP: Pair ${ammPair}, Price Change ${ilPriceChangePct}%, Standard IL ${ilAnalysis.standardIlPct.toFixed(2)}%, Net vs HODL ${ilAnalysis.netVsHodlPct.toFixed(2)}% over ${lpHoldingDays}d (Concentrated v3: ${concentratedMode ? `Yes [${v3LowerPct}%, +${v3UpperPct}%]` : 'No'}).
2) Lending: Collateral ${collateralAmount} ${collateralAsset} ($${Math.round(lendingEval.collateralValueUsd)}), Borrow $${borrowAmountUsd}, Loops ${loopCount}, Health Factor ${lendingEval.healthFactor}, Borrow APY ${kinkedPoint.borrowApyPct}% at ${utilizationPct}% Utilization.
3) Stress Scenario "${activeCrisis.titleEn}": Stressed HF becomes ${crisisImpact.stressedLending.healthFactor}.
Give 3 concise, actionable risk-management recommendations.`
        : `Đóng vai Chuyên gia Quản trị Rủi ro DeFi. Đánh giá cấu hình phòng lab hiện tại:
1) AMM LP: Cặp ${ammPair}, Biến động giá ${ilPriceChangePct}%, IL chuẩn ${ilAnalysis.standardIlPct.toFixed(2)}%, Lãi/Lỗ ròng so với HODL ${ilAnalysis.netVsHodlPct.toFixed(2)}% sau ${lpHoldingDays} ngày (Thanh khoản tập trung v3: ${concentratedMode ? `Có [${v3LowerPct}%, +${v3UpperPct}%]` : 'Không'}).
2) Lending: Thế chấp ${collateralAmount} ${collateralAsset} ($${Math.round(lendingEval.collateralValueUsd)}), Vay $${borrowAmountUsd}, Looping ${loopCount} vòng, Health Factor ${lendingEval.healthFactor}, Lãi vay ${kinkedPoint.borrowApyPct}% tại Utilization ${utilizationPct}%.
3) Kịch bản Stress-Test "${activeCrisis.titleVi}": Health Factor sau sốc là ${crisisImpact.stressedLending.healthFactor}.
Đề xuất 3 hành động phòng ngừa rủi ro ngắn gọn, thực tế.`;
      const reply = await callUserAI({ prompt });
      setAiAdvice(reply);
    } catch (err) {
      refreshPoints(
        false,
        err instanceof Error
          ? err.message
          : isEn
            ? 'Configure your personal AI Key in AI Lab to use DeFi Risk Advisor.'
            : 'Hãy kết nối API Key AI cá nhân tại Trợ lý AI để dùng Cố vấn Rủi ro DeFi.',
      );
    } finally {
      setAiBusy(false);
    }
  };

  // AMM SVG Coordinate Projection
  const ammSvg = useMemo(() => {
    const w = 360;
    const h = 180;
    const pad = 22;
    const xs = ammCurvePts.map((p) => p.x);
    const ys = ammCurvePts.map((p) => p.y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);

    const toSvg = (x: number, y: number) => ({
      cx: pad + ((x - minX) / Math.max(1e-6, maxX - minX)) * (w - pad * 2),
      cy: h - pad - ((y - minY) / Math.max(1e-6, maxY - minY)) * (h - pad * 2),
    });

    const pathD = ammCurvePts
      .map((p, idx) => {
        const pt = toSvg(p.x, p.y);
        return `${idx === 0 ? 'M' : 'L'}${pt.cx.toFixed(1)},${pt.cy.toFixed(1)}`;
      })
      .join(' ');

    const reserveUsdSide = poolTvlUsd / 2;
    const reserveTokenSide = reserveUsdSide / Math.max(0.01, activeTokenPrice);
    const beforePt = toSvg(reserveUsdSide, reserveTokenSide);
    const afterPt = toSvg(
      Math.min(maxX, Math.max(minX, ammSwap.newReserveA)),
      Math.min(maxY, Math.max(minY, ammSwap.newReserveB)),
    );

    return { w, h, pathD, beforePt, afterPt };
  }, [ammCurvePts, poolTvlUsd, activeTokenPrice, ammSwap]);

  const tabs: { id: DefiTabId; vi: string; en: string; icon: React.ReactNode }[] = [
    { id: 'amm', vi: '1. AMM DEX & Thanh khoản (v2/v3)', en: '1. AMM DEX & Liquidity (v2/v3)', icon: <ArrowLeftRight className="w-4 h-4" /> },
    { id: 'lending', vi: '2. Lending & Thanh lý (HF)', en: '2. Lending & Liquidation (HF)', icon: <Landmark className="w-4 h-4" /> },
    { id: 'staking', vi: '3. Staking Kép & Auto-Vault', en: '3. Dual-Mode Staking & Vaults', icon: <Layers className="w-4 h-4" /> },
    { id: 'stress', vi: '4. Stress-Test, MEV & Flash Loan', en: '4. Stress-Test, MEV & Flash Loan', icon: <Zap className="w-4 h-4" /> },
  ];

  const topProtocols = bundle.defi.topProtocols.slice(0, 6);

  return (
    <SimSidebarLayout activeSlug="defi-lab">
      <div className="space-y-5">
        {/* Header Banner */}
        <section className="rounded-2xl bg-gradient-to-r from-[#0F172A] via-[#31105E] to-[#146EBE] text-white p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to="/learn-and-earn/"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[11px] font-bold"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> {isEn ? 'Sim Hub' : 'Trung tâm Mô phỏng'}
              </Link>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-300/30 text-[10px] font-bold text-emerald-200">
                <ShieldCheck className="w-3 h-3" /> {isEn ? 'Dual-Mode: Sandbox + $0 Testnet' : 'Chế độ Kép: Sandbox + Testnet 0đ'}
              </span>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold">
              {isEn ? 'DeFi Protocol & Quantitative Lab' : 'Phòng Thí nghiệm Giao thức & Định lượng DeFi'}
            </h1>
            <p className="text-xs sm:text-sm text-sky-100/90">
              {isEn
                ? 'Simulate Uniswap v2/v3 AMM curves, Aave Kinked Rates & Health Factor, Dual-Mode Staking Vaults, MEV Sandwich & Atomic Flash Loans with live Binance + DeFiLlama data.'
                : 'Mô phỏng đường cong AMM (v2/v3), Lãi suất Đường gấp khúc & Thanh lý Lending, Staking Kép (Sandbox + Testnet), tấn công MEV & Flash Loan trên dữ liệu thực.'}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="px-4 py-3 rounded-xl bg-white/10 border border-white/15">
              <div className="text-[11px] text-sky-100/80">{isEn ? 'Wallet Balance' : 'Số dư Ví VNE'}</div>
              <div className="text-2xl font-extrabold tabular-nums text-amber-300 inline-flex items-center gap-1.5">
                <Coins className="w-5 h-5" /> {points} VNE
              </div>
            </div>
            <Link
              to="/mo-phong/testnet-swap/"
              className="px-4 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-ink-950 text-xs font-bold"
            >
              {isEn ? 'Swap Testnet → VNE' : 'Đổi Testnet → VNE'}
            </Link>
          </div>
        </section>

        {/* Live DeFi Telemetry Strip */}
        <div className="rounded-xl border border-paper-300 dark:border-ink-800 bg-ink-950 text-paper-50 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs tabular-nums">
          <div className="flex items-center gap-2 font-bold">
            <span className={`w-2 h-2 rounded-full ${wsLive ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
            <span>{isEn ? 'LIVE DEFI TELEMETRY' : 'DỮ LIỆU DEFI REALTIME'}</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <span>BTC: <strong>${Math.round(livePrices.BTC).toLocaleString('en-US')}</strong></span>
            <span>ETH: <strong>${Math.round(livePrices.ETH).toLocaleString('en-US')}</strong></span>
            <span>ADA: <strong>${livePrices.ADA.toFixed(4)}</strong></span>
            <span>
              {isEn ? 'Global DeFi TVL:' : 'Tổng TVL DeFi:'}{' '}
              <strong className="text-emerald-300">${(bundle.defi.totalDefiTvlUsd / 1e9).toFixed(2)}B</strong>
            </span>
          </div>
          <Link to="/thi-truong/defi-onchain/" className="text-sky-300 hover:underline font-semibold">
            {isEn ? 'DeFiLlama Tracker →' : 'Bảng TVL DeFiLlama →'}
          </Link>
        </div>

        {notice && (
          <div
            className={`p-3.5 rounded-xl border text-xs font-semibold flex flex-wrap items-center justify-between gap-2 ${
              notice.ok
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300'
            }`}
          >
            <span>{notice.msg}</span>
            {!notice.ok && (
              <Link to="/mo-phong/testnet-swap/" className="underline font-bold text-[#146EBE]">
                {isEn ? 'Get VNE via Testnet Swap →' : 'Nạp VNE bằng Token Testnet →'}
              </Link>
            )}
          </div>
        )}

        {/* Module Navigation Tabs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5">
          {tabs.map((t) => {
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`px-4 py-3 rounded-xl border text-left text-xs font-bold flex items-center gap-2 transition-all ${
                  active
                    ? 'bg-[#146EBE] text-white border-[#146EBE] shadow-sm'
                    : 'bg-paper-50 dark:bg-ink-900 border-paper-300 dark:border-ink-800 text-ink-700 dark:text-ink-300 hover:border-[#146EBE]'
                }`}
              >
                {t.icon}
                <span className="truncate">{isEn ? t.en : t.vi}</span>
              </button>
            );
          })}
        </div>

        {/* ================================================================ */}
        {/* MODULE 1: AMM DEX, SLIPPAGE & CONCENTRATED LIQUIDITY (v2 / v3)   */}
        {/* ================================================================ */}
        {activeTab === 'amm' && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            {/* Left: Constant Product x*y=k Swap & Curve */}
            <section className="xl:col-span-6 p-5 sm:p-6 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-serif text-lg font-bold flex items-center gap-2">
                  <ArrowLeftRight className="w-5 h-5 text-[#146EBE]" />
                  {isEn ? 'Constant Product AMM (x · y = k)' : 'Sàn AMM Hằng số Tích (x · y = k)'}
                </h2>
                <div className="flex gap-1.5 text-xs">
                  {(['ADA/USDC', 'ETH/USDC', 'BTC/USDC'] as const).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setAmmPair(p)}
                      className={`px-2.5 py-1 rounded-lg font-bold border ${
                        ammPair === p
                          ? 'bg-[#146EBE] text-white border-[#146EBE]'
                          : 'border-paper-300 dark:border-ink-700'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              {/* SVG Hyperbola Curve */}
              <div className="p-3 rounded-xl bg-ink-950 text-paper-100 border border-ink-800">
                <div className="flex items-center justify-between text-[11px] text-sky-300 mb-1">
                  <span>{isEn ? 'AMM Bonding Curve Shift' : 'Dịch chuyển Điểm cân bằng trên Đường cong'}</span>
                  <span className="font-mono">k = {(ammSwap.invariantK / 1e9).toFixed(2)}B</span>
                </div>
                <svg viewBox={`0 0 ${ammSvg.w} ${ammSvg.h}`} className="w-full h-44 overflow-visible">
                  <path d={ammSvg.pathD} fill="none" stroke="#38BDF8" strokeWidth="2.5" />
                  <line
                    x1={ammSvg.beforePt.cx}
                    y1={ammSvg.beforePt.cy}
                    x2={ammSvg.afterPt.cx}
                    y2={ammSvg.afterPt.cy}
                    stroke="#F59E0B"
                    strokeWidth="1.5"
                    strokeDasharray="4 3"
                  />
                  <circle cx={ammSvg.beforePt.cx} cy={ammSvg.beforePt.cy} r="5" fill="#10B981" />
                  <circle cx={ammSvg.afterPt.cx} cy={ammSvg.afterPt.cy} r="5" fill="#F59E0B" />
                  <text x={ammSvg.beforePt.cx + 7} y={ammSvg.beforePt.cy - 6} fill="#10B981" fontSize="10" fontWeight="bold">
                    Before
                  </text>
                  <text x={ammSvg.afterPt.cx + 7} y={ammSvg.afterPt.cy + 12} fill="#F59E0B" fontSize="10" fontWeight="bold">
                    After Swap
                  </text>
                </svg>
              </div>

              {/* Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950 space-y-1.5">
                  <div className="flex justify-between font-bold">
                    <span>{isEn ? 'Pool TVL:' : 'Thanh khoản bể (TVL):'}</span>
                    <span>${(poolTvlUsd / 1_000_000).toFixed(2)}M</span>
                  </div>
                  <input
                    type="range"
                    min={200_000}
                    max={20_000_000}
                    step={200_000}
                    value={poolTvlUsd}
                    onChange={(e) => setPoolTvlUsd(Number(e.target.value))}
                    className="w-full"
                  />
                </div>
                <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950 space-y-1.5">
                  <div className="flex justify-between font-bold">
                    <span>{isEn ? 'Swap Size (USDC):' : 'Lệnh Swap (USDC):'}</span>
                    <span>${swapInputUsd.toLocaleString('en-US')}</span>
                  </div>
                  <input
                    type="range"
                    min={500}
                    max={500_000}
                    step={500}
                    value={swapInputUsd}
                    onChange={(e) => setSwapInputUsd(Number(e.target.value))}
                    className="w-full"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-ink-500">{isEn ? 'Fee Tier:' : 'Phí bể:'}</span>
                  {([0.05, 0.3, 1.0] as const).map((tier) => (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => setFeeTierPct(tier)}
                      className={`px-2 py-1 rounded-lg font-bold border ${
                        feeTierPct === tier ? 'bg-[#146EBE] text-white border-[#146EBE]' : 'border-paper-300 dark:border-ink-700'
                      }`}
                    >
                      {tier}%
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-ink-500">{isEn ? 'Max Slippage:' : 'Trượt giá tối đa:'}</span>
                  {[0.1, 0.5, 1.0, 3.0].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setMaxSlippagePct(s)}
                      className={`px-2 py-1 rounded-lg font-bold border ${
                        maxSlippagePct === s ? 'bg-amber-500 text-ink-950 border-amber-500' : 'border-paper-300 dark:border-ink-700'
                      }`}
                    >
                      {s}%
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs tabular-nums">
                <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950">
                  <div className="text-ink-500 text-[11px]">{isEn ? 'Output Received' : 'Nhận về'}</div>
                  <div className="font-extrabold text-sm text-emerald-600">
                    {ammSwap.amountOutB.toFixed(2)} {ammPair.split('/')[0]}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950">
                  <div className="text-ink-500 text-[11px]">{isEn ? 'Price Impact' : 'Tác động giá'}</div>
                  <div className={`font-extrabold text-sm ${ammSwap.priceImpactPct > 2 ? 'text-rose-600' : 'text-ink-900 dark:text-paper-100'}`}>
                    {ammSwap.priceImpactPct.toFixed(2)}%
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950">
                  <div className="text-ink-500 text-[11px]">{isEn ? 'LP Fee Paid' : 'Phí trả LP'}</div>
                  <div className="font-extrabold text-sm">${ammSwap.feePaidA.toFixed(2)}</div>
                </div>
                <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950">
                  <div className="text-ink-500 text-[11px]">{isEn ? 'Min Received' : 'Tối thiểu nhận'}</div>
                  <div className="font-extrabold text-sm">{ammSwap.minReceivedB.toFixed(2)}</div>
                </div>
              </div>
            </section>

            {/* Right: Concentrated Liquidity v3 & IL vs Fee Breakeven */}
            <section className="xl:col-span-6 p-5 sm:p-6 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-serif text-lg font-bold">
                  {isEn ? 'LP Economics: Impermanent Loss vs. Fee Income' : 'Kinh tế học LP: Tổn thất Tạm thời vs. Thu nhập Phí'}
                </h2>
                <button
                  type="button"
                  onClick={() => setConcentratedMode((v) => !v)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                    concentratedMode
                      ? 'bg-violet-600 text-white border-violet-600'
                      : 'border-paper-300 dark:border-ink-700'
                  }`}
                >
                  {concentratedMode ? 'Uniswap v3 (Concentrated)' : 'Uniswap v2 (Full Range)'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950 space-y-1.5">
                  <div className="flex justify-between font-bold">
                    <span>{isEn ? 'Price Change:' : 'Biến động giá:'}</span>
                    <span className={ilPriceChangePct >= 0 ? 'text-emerald-600' : 'text-rose-600'}>
                      {ilPriceChangePct >= 0 ? `+${ilPriceChangePct}%` : `${ilPriceChangePct}%`}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-80}
                    max={300}
                    value={ilPriceChangePct}
                    onChange={(e) => setIlPriceChangePct(Number(e.target.value))}
                    className="w-full"
                  />
                </div>
                <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950 space-y-1.5">
                  <div className="flex justify-between font-bold">
                    <span>{isEn ? '24h Pool Volume:' : 'Volume bể 24h:'}</span>
                    <span>${(dailyVolumeUsd / 1000).toFixed(0)}K</span>
                  </div>
                  <input
                    type="range"
                    min={50_000}
                    max={5_000_000}
                    step={50_000}
                    value={dailyVolumeUsd}
                    onChange={(e) => setDailyVolumeUsd(Number(e.target.value))}
                    className="w-full"
                  />
                </div>
                <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950 space-y-1.5">
                  <div className="flex justify-between font-bold">
                    <span>{isEn ? 'LP Capital:' : 'Vốn nạp LP:'}</span>
                    <span>${lpDepositUsd.toLocaleString('en-US')}</span>
                  </div>
                  <input
                    type="range"
                    min={1000}
                    max={100_000}
                    step={1000}
                    value={lpDepositUsd}
                    onChange={(e) => setLpDepositUsd(Number(e.target.value))}
                    className="w-full"
                  />
                </div>
                <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950 space-y-1.5">
                  <div className="flex justify-between font-bold">
                    <span>{isEn ? 'Holding Horizon:' : 'Thời gian giữ LP:'}</span>
                    <span>{lpHoldingDays} {isEn ? 'days' : 'ngày'}</span>
                  </div>
                  <input
                    type="range"
                    min={7}
                    max={365}
                    value={lpHoldingDays}
                    onChange={(e) => setLpHoldingDays(Number(e.target.value))}
                    className="w-full"
                  />
                </div>
              </div>

              {concentratedMode && (
                <div className="p-3.5 rounded-xl bg-violet-50 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-800 space-y-2 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 font-bold text-violet-800 dark:text-violet-200">
                    <span>{isEn ? 'v3 Price Range [Pa, Pb]:' : 'Khoảng giá tập trung v3 [Pa, Pb]:'}</span>
                    <span>
                      {ilAnalysis.capitalEfficiencyMultiplier}x {isEn ? 'Capital Efficiency' : 'Hiệu quả vốn'} •{' '}
                      <span className={ilAnalysis.inRange ? 'text-emerald-600' : 'text-rose-600'}>
                        {ilAnalysis.inRange ? 'IN RANGE' : 'OUT OF RANGE (0% Fee)'}
                      </span>
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <div className="flex justify-between mb-1">
                        <span>Lower (Pa):</span>
                        <span>{v3LowerPct}%</span>
                      </div>
                      <input type="range" min={-75} max={-5} value={v3LowerPct} onChange={(e) => setV3LowerPct(Number(e.target.value))} className="w-full" />
                    </div>
                    <div>
                      <div className="flex justify-between mb-1">
                        <span>Upper (Pb):</span>
                        <span>+{v3UpperPct}%</span>
                      </div>
                      <input type="range" min={10} max={250} value={v3UpperPct} onChange={(e) => setV3UpperPct(Number(e.target.value))} className="w-full" />
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs tabular-nums">
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800">
                  <div className="text-ink-500 text-[11px]">{isEn ? 'Impermanent Loss' : 'Tổn thất Tạm thời'}</div>
                  <div className="font-extrabold text-base text-rose-600">
                    {(concentratedMode ? ilAnalysis.concentratedIlPct : ilAnalysis.standardIlPct).toFixed(2)}%
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
                  <div className="text-ink-500 text-[11px]">{isEn ? 'Est. Fee APR' : 'Phí LP (APR)'}</div>
                  <div className="font-extrabold text-base text-emerald-600">
                    +{ilAnalysis.estimatedFeeAprPct.toFixed(1)}%
                  </div>
                  <div className="text-[10px] text-ink-500">+${ilAnalysis.cumulativeFeesUsd.toFixed(0)} ({lpHoldingDays}d)</div>
                </div>
                <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800 col-span-2 sm:col-span-1">
                  <div className="text-ink-500 text-[11px]">{isEn ? 'Net LP vs. HODL' : 'LP + Phí so với HODL'}</div>
                  <div className={`font-extrabold text-base ${ilAnalysis.netVsHodlUsd >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {ilAnalysis.netVsHodlUsd >= 0 ? '+' : ''}${ilAnalysis.netVsHodlUsd.toFixed(0)} ({ilAnalysis.netVsHodlPct.toFixed(2)}%)
                  </div>
                  <div className="text-[10px] text-ink-500">
                    {ilAnalysis.breakevenDays === null
                      ? isEn ? 'No fee breakeven' : 'Chưa hòa vốn phí'
                      : isEn ? `Breakeven: ~${ilAnalysis.breakevenDays}d` : `Hòa vốn IL: ~${ilAnalysis.breakevenDays} ngày`}
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* ================================================================ */}
        {/* MODULE 2: LENDING, BORROWING & HEALTH FACTOR SIMULATOR           */}
        {/* ================================================================ */}
        {activeTab === 'lending' && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            {/* Left: Kinked Interest Rate Model */}
            <section className="xl:col-span-5 p-5 sm:p-6 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-4">
              <h2 className="font-serif text-lg font-bold flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-[#146EBE]" />
                {isEn ? 'Kinked Interest Rate Model (Aave / Liqwid)' : 'Đường cong Lãi suất Gấp khúc (Kinked Rate)'}
              </h2>
              <p className="text-xs text-ink-600 dark:text-ink-400">
                {isEn
                  ? 'When pool Utilization crosses the 80% kink, borrow rates jump sharply to incentivize repayments and protect depositor liquidity.'
                  : 'Khi Tỷ lệ Sử dụng vốn (Utilization) vượt điểm gãy 80%, lãi vay tăng dốc đứng để thu hút tiền gửi và ngăn cạn bể.'}
              </p>

              {/* Kinked SVG Chart */}
              <div className="p-3 rounded-xl bg-ink-950 border border-ink-800 text-paper-100">
                <svg viewBox="0 0 320 150" className="w-full h-40">
                  <line x1="25" y1="125" x2="300" y2="125" stroke="#334155" strokeWidth="1" />
                  <line x1="245" y1="15" x2="245" y2="125" stroke="#F59E0B" strokeDasharray="3 3" strokeWidth="1" />
                  <path
                    d={kinkedCurve
                      .map((pt, i) => {
                        const x = 25 + (pt.utilizationPct / 100) * 275;
                        const y = 125 - Math.min(105, (pt.borrowApyPct / 85) * 105);
                        return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
                      })
                      .join(' ')}
                    fill="none"
                    stroke="#F43F5E"
                    strokeWidth="2.5"
                  />
                  <path
                    d={kinkedCurve
                      .map((pt, i) => {
                        const x = 25 + (pt.utilizationPct / 100) * 275;
                        const y = 125 - Math.min(105, (pt.supplyApyPct / 85) * 105);
                        return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
                      })
                      .join(' ')}
                    fill="none"
                    stroke="#10B981"
                    strokeWidth="2"
                  />
                  <circle
                    cx={25 + (utilizationPct / 100) * 275}
                    cy={125 - Math.min(105, (kinkedPoint.borrowApyPct / 85) * 105)}
                    r="5"
                    fill="#F43F5E"
                  />
                  <text x="235" y="12" fill="#F59E0B" fontSize="9" fontWeight="bold">Kink 80%</text>
                </svg>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between font-bold">
                  <span>{isEn ? 'Pool Utilization Rate (U):' : 'Tỷ lệ Sử dụng vốn (U):'}</span>
                  <span className={utilizationPct > 80 ? 'text-rose-600' : 'text-emerald-600'}>{utilizationPct}%</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={99}
                  value={utilizationPct}
                  onChange={(e) => setUtilizationPct(Number(e.target.value))}
                  className="w-full"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs tabular-nums">
                <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
                  <div className="text-ink-500 text-[11px]">{isEn ? 'Supply APY' : 'Lãi suất Gửi'}</div>
                  <div className="text-lg font-extrabold text-emerald-600">{kinkedPoint.supplyApyPct}%</div>
                </div>
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800">
                  <div className="text-ink-500 text-[11px]">{isEn ? 'Borrow APY' : 'Lãi suất Vay'}</div>
                  <div className="text-lg font-extrabold text-rose-600">{kinkedPoint.borrowApyPct}%</div>
                </div>
              </div>
            </section>

            {/* Right: Collateral, Health Factor & Recursive Looping */}
            <section className="xl:col-span-7 p-5 sm:p-6 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-serif text-lg font-bold flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-amber-500" />
                  {isEn ? 'Collateral, Health Factor & Recursive Looping' : 'Thế chấp, Health Factor & Đòn bẩy Vòng lặp'}
                </h2>
                <div className="flex gap-1.5 text-xs">
                  {(['ETH', 'BTC', 'ADA'] as const).map((sym) => (
                    <button
                      key={sym}
                      type="button"
                      onClick={() => setCollateralAsset(sym)}
                      className={`px-2.5 py-1 rounded-lg font-bold border ${
                        collateralAsset === sym
                          ? 'bg-[#146EBE] text-white border-[#146EBE]'
                          : 'border-paper-300 dark:border-ink-700'
                      }`}
                    >
                      {sym} (${sym === 'ADA' ? livePrices.ADA.toFixed(3) : Math.round(livePrices[sym]).toLocaleString('en-US')})
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950 space-y-1.5">
                  <div className="flex justify-between font-bold">
                    <span>{isEn ? 'Collateral:' : 'Tài sản thế chấp:'}</span>
                    <span>{collateralAmount} {collateralAsset}</span>
                  </div>
                  <input
                    type="range"
                    min={collateralAsset === 'BTC' ? 0.1 : collateralAsset === 'ETH' ? 1 : 1000}
                    max={collateralAsset === 'BTC' ? 3 : collateralAsset === 'ETH' ? 30 : 50000}
                    step={collateralAsset === 'BTC' ? 0.1 : collateralAsset === 'ETH' ? 1 : 500}
                    value={collateralAmount}
                    onChange={(e) => setCollateralAmount(Number(e.target.value))}
                    className="w-full"
                  />
                </div>
                <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950 space-y-1.5">
                  <div className="flex justify-between font-bold">
                    <span>{isEn ? 'Borrow USDC:' : 'Số tiền Vay:'}</span>
                    <span>${borrowAmountUsd.toLocaleString('en-US')}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={Math.max(1000, Math.round(collateralAmount * livePrices[collateralAsset] * 0.85))}
                    step={250}
                    value={borrowAmountUsd}
                    onChange={(e) => setBorrowAmountUsd(Number(e.target.value))}
                    className="w-full"
                  />
                </div>
                <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950 space-y-1.5">
                  <div className="flex justify-between font-bold">
                    <span>{isEn ? 'Recursive Loops:' : 'Vòng lặp Đòn bẩy:'}</span>
                    <span>{loopCount}x</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={4}
                    step={1}
                    value={loopCount}
                    onChange={(e) => setLoopCount(Number(e.target.value))}
                    className="w-full"
                  />
                </div>
              </div>

              {/* Health Factor Meter */}
              <div
                className={`p-4 rounded-xl border space-y-2 ${
                  lendingEval.riskTier === 'safe'
                    ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800'
                    : lendingEval.riskTier === 'moderate'
                      ? 'bg-sky-50 dark:bg-sky-950/30 border-sky-300 dark:border-sky-800'
                      : lendingEval.riskTier === 'warning'
                        ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-300 dark:border-amber-800'
                        : 'bg-rose-50 dark:bg-rose-950/30 border-rose-300 dark:border-rose-800'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-bold uppercase tracking-wider">
                    {isEn ? 'Position Health Factor (HF)' : 'Hệ số An toàn (Health Factor)'}
                  </div>
                  <div className="text-2xl font-extrabold tabular-nums">
                    {lendingEval.healthFactor >= 50 ? '∞' : lendingEval.healthFactor}
                  </div>
                </div>
                <div className="h-2.5 rounded-full bg-paper-300 dark:bg-ink-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      lendingEval.healthFactor < 1.0
                        ? 'bg-rose-600'
                        : lendingEval.healthFactor < 1.3
                          ? 'bg-amber-500'
                          : 'bg-emerald-500'
                    }`}
                    style={{ width: `${Math.min(100, (lendingEval.healthFactor / 3) * 100)}%` }}
                  />
                </div>
                <div className="text-[11px] text-ink-600 dark:text-ink-300">
                  {lendingEval.healthFactor < 1.0
                    ? isEn
                      ? 'LIQUIDATION TRIGGERED: Collateral is being auctioned with liquidation penalty!'
                      : 'CẢNH BÁO THANH LÝ (HF < 1.0): Tài sản đang bị thanh lý bắt buộc!'
                    : isEn
                      ? `Buffer: ${collateralAsset} can drop ${lendingEval.priceDropToLiqPct.toFixed(1)}% before liquidation.`
                      : `Biên an toàn: ${collateralAsset} có thể giảm ${lendingEval.priceDropToLiqPct.toFixed(1)}% trước khi bị thanh lý.`}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs tabular-nums">
                <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950">
                  <div className="text-ink-500 text-[11px]">{isEn ? 'Total Collateral' : 'Tổng Thế chấp'}</div>
                  <div className="font-extrabold">${Math.round(lendingEval.collateralValueUsd).toLocaleString('en-US')}</div>
                </div>
                <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950">
                  <div className="text-ink-500 text-[11px]">{isEn ? 'Current LTV' : 'Tỷ lệ Vay (LTV)'}</div>
                  <div className="font-extrabold">{lendingEval.currentLtvPct.toFixed(1)}%</div>
                </div>
                <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950">
                  <div className="text-ink-500 text-[11px]">{isEn ? 'Liq. Price' : 'Giá Thanh lý'}</div>
                  <div className="font-extrabold text-rose-600">
                    ${lendingEval.liquidationPriceUsd > 10 ? Math.round(lendingEval.liquidationPriceUsd).toLocaleString('en-US') : lendingEval.liquidationPriceUsd.toFixed(3)}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950">
                  <div className="text-ink-500 text-[11px]">{isEn ? 'Net Loop APY' : 'Lãi ròng Looping'}</div>
                  <div className={`font-extrabold ${lendingEval.netApyPct >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {lendingEval.netApyPct >= 0 ? '+' : ''}{lendingEval.netApyPct}% ({lendingEval.effectiveLeverage}x)
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* ================================================================ */}
        {/* MODULE 3: DUAL-MODE STAKING, AUTO-VAULTS & DEFILLAMA BENCHMARK   */}
        {/* ================================================================ */}
        {activeTab === 'staking' && (
          <div className="space-y-6">
            {/* Mode Switcher + Wallet Bar */}
            <div className="p-5 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-serif text-lg font-bold">
                    {isEn ? 'Dual-Mode Execution: VNE Sandbox vs. On-Chain Testnet' : 'Chế độ Kép: VNE Sandbox vs. On-chain Testnet'}
                  </h2>
                  <p className="text-xs text-ink-500">
                    {isEn
                      ? 'Use VNE Points immediately in Sandbox mode (1 min = 1 simulated epoch), or connect EVM/Cardano Testnet wallet for verifiable on-chain proofs + Bonus VNE.'
                      : 'Dùng ngay VNE Points ở chế độ Sandbox (1 phút = 1 Epoch mô phỏng), hoặc kết nối ví Testnet để ký giao dịch thật 0đ + nhận Bonus VNE.'}
                  </p>
                </div>
                <div className="flex gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setStakeMode('sandbox')}
                    className={`px-3.5 py-2 rounded-xl font-bold border ${
                      stakeMode === 'sandbox'
                        ? 'bg-[#146EBE] text-white border-[#146EBE]'
                        : 'border-paper-300 dark:border-ink-700'
                    }`}
                  >
                    {isEn ? 'VNE Sandbox (Instant)' : 'VNE Sandbox (Không cần ví)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setStakeMode('onchain')}
                    className={`px-3.5 py-2 rounded-xl font-bold border ${
                      stakeMode === 'onchain'
                        ? 'bg-violet-600 text-white border-violet-600'
                        : 'border-paper-300 dark:border-ink-700'
                    }`}
                  >
                    {isEn ? 'On-Chain Testnet ($0)' : 'On-chain Testnet (0đ)'}
                  </button>
                </div>
              </div>

              {stakeMode === 'sandbox' ? (
                <div className="flex flex-wrap items-center gap-3 text-xs pt-1">
                  <span className="font-bold">{isEn ? 'Stake Amount (VNE):' : 'Mức Stake (VNE):'}</span>
                  {[25, 50, 100, 200].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setSandboxAmountVne(amt)}
                      className={`px-3 py-1.5 rounded-lg font-bold border ${
                        sandboxAmountVne === amt
                          ? 'bg-amber-400 text-ink-950 border-amber-400'
                          : 'border-paper-300 dark:border-ink-700'
                      }`}
                    >
                      {amt} VNE
                    </button>
                  ))}
                </div>
              ) : (
                <div className="p-4 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50/70 dark:bg-rose-950/30 space-y-3 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-rose-800 dark:text-rose-200 inline-flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4" />
                      {isEn ? 'Testnet Wallet Required (Base Sepolia / Cardano Preprod)' : 'Kết nối ví Testnet (Base Sepolia / Cardano Preprod)'}
                    </span>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => setActiveChainMode('evm')}
                        className={`px-2.5 py-1 rounded-lg font-bold border ${activeChainMode === 'evm' ? 'bg-[#146EBE] text-white border-[#146EBE]' : 'bg-white dark:bg-ink-900'}`}
                      >
                        EVM Testnet
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveChainMode('cardano')}
                        className={`px-2.5 py-1 rounded-lg font-bold border ${activeChainMode === 'cardano' ? 'bg-[#146EBE] text-white border-[#146EBE]' : 'bg-white dark:bg-ink-900'}`}
                      >
                        Cardano Preprod
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleConnectEvm}
                      className="px-3.5 py-2 rounded-xl bg-ink-900 dark:bg-paper-100 text-white dark:text-ink-950 font-bold inline-flex items-center gap-1.5"
                    >
                      <Wallet className="w-3.5 h-3.5" />
                      {evm?.connected ? `${evm.walletName}: ${evm.address.slice(0, 6)}...${evm.address.slice(-4)}` : isEn ? 'Connect EVM Testnet' : 'Kết nối EVM Testnet'}
                    </button>
                    {evm?.isMainnetDanger && (
                      <button
                        type="button"
                        onClick={async () => {
                          await switchToBaseSepolia();
                          await handleConnectEvm();
                        }}
                        className="px-3.5 py-2 rounded-xl bg-rose-600 text-white font-bold"
                      >
                        {isEn ? 'Switch to Base Sepolia' : 'Chuyển Base Sepolia'}
                      </button>
                    )}
                    {cardanoWallets.map((wId) => (
                      <button
                        key={wId}
                        type="button"
                        onClick={() => handleConnectCardano(wId)}
                        className="px-3.5 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-900 font-bold"
                      >
                        {cardano?.walletId === wId ? `✓ ${wId.toUpperCase()} (Preprod)` : `Cardano: ${wId.toUpperCase()}`}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* 4-Pool Catalog */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3.5">
                {DEFI_POOL_CATALOG.map((pool) => (
                  <div key={pool.id} className="p-4 rounded-xl border border-paper-200 dark:border-ink-800 bg-paper-100 dark:bg-ink-950 flex flex-col justify-between space-y-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-1 text-[10px] font-bold uppercase">
                        <span className="px-2 py-0.5 rounded-full bg-[#146EBE]/15 text-[#146EBE]">{pool.protocol}</span>
                        <span className={pool.slashingRisk ? 'text-amber-600' : 'text-emerald-600'}>
                          {pool.lockDays > 0 ? `${pool.lockDays}d Lock` : 'Liquid'}
                        </span>
                      </div>
                      <div className="font-bold text-sm">{pool.name}</div>
                      <div className="flex items-baseline gap-2">
                        <span className="text-xl font-extrabold text-emerald-600">{pool.apyPct}% APY</span>
                        <span className="text-[11px] text-ink-500">({pool.aprPct}% APR)</span>
                      </div>
                      <p className="text-[11px] text-ink-600 dark:text-ink-400 leading-relaxed">
                        {isEn ? pool.descEn : pool.descVi}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={onChainBusy}
                      onClick={async () => {
                        if (stakeMode === 'sandbox') {
                          const res = stakeSandboxDefiPool({
                            poolName: pool.name,
                            apyPct: pool.apyPct,
                            amountVne: sandboxAmountVne,
                            autoCompound: true,
                          });
                          setStakes(res.stakes);
                          refreshPoints(res.ok, res.message);
                          return;
                        }
                        setOnChainBusy(true);
                        try {
                          const proof = await runOnChainTestnetTx(`DEFI_STAKE:${pool.name}`, pool.weiHex);
                          const res = recordOnChainDefiStake({
                            poolName: pool.name,
                            apyPct: pool.apyPct,
                            stakedLabel: pool.onChainLabel,
                            chainFamily: proof.chainFamily,
                            network: proof.network,
                            txHash: proof.txHash,
                            explorerUrl: proof.explorerUrl,
                          });
                          setStakes(res.stakes);
                          refreshPoints(res.ok, res.message);
                        } catch (err) {
                          refreshPoints(false, formatWalletError(err, 'On-chain stake cancelled.'));
                        } finally {
                          setOnChainBusy(false);
                        }
                      }}
                      className="w-full py-2 rounded-lg bg-[#146EBE] hover:bg-[#0f5ba0] disabled:opacity-60 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
                    >
                      {onChainBusy && stakeMode === 'onchain' && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      {stakeMode === 'sandbox'
                        ? isEn
                          ? `Stake ${sandboxAmountVne} VNE`
                          : `Nạp ${sandboxAmountVne} VNE`
                        : isEn
                          ? `Stake On-chain (+${DEFI_STAKE_BONUS_VNE} VNE)`
                          : `Stake On-chain (+${DEFI_STAKE_BONUS_VNE} VNE)`}
                    </button>
                  </div>
                ))}
              </div>

              {/* Active Stakes */}
              {stakes.length > 0 && (
                <div className="space-y-2 pt-2">
                  <div className="text-xs font-bold">{isEn ? 'Active Staking Positions' : 'Vị thế Đang Staking'}</div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {stakes.map((s) => {
                      const accrued = s.mode === 'sandbox' ? computeSandboxAccruedRewardVne(s, nowTick) : 0;
                      return (
                        <div key={s.id} className="p-3.5 rounded-xl border border-paper-200 dark:border-ink-800 bg-paper-100 dark:bg-ink-950 flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div className="space-y-0.5">
                            <div className="font-bold">
                              {s.poolName} • <span className="text-emerald-600">{s.apyPct}% APY</span>
                            </div>
                            <div className="text-[11px] text-ink-500">
                              {s.mode === 'sandbox'
                                ? isEn
                                  ? `Sandbox: ${s.principalVne} VNE • Accrued: +${accrued.toFixed(2)} VNE`
                                  : `Sandbox: ${s.principalVne} VNE • Lãi tích lũy: +${accrued.toFixed(2)} VNE`
                                : `${s.network}`}
                            </div>
                            {s.mode === 'onchain' && s.txHash && (
                              <a
                                href={s.explorerUrl || '#'}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[11px] font-mono text-[#146EBE] hover:underline"
                              >
                                {s.txHash.slice(0, 14)}... <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                          <button
                            type="button"
                            disabled={onChainBusy}
                            onClick={async () => {
                              if (s.mode === 'sandbox') {
                                const res = harvestSandboxDefiStake(s.id);
                                setStakes(res.stakes);
                                refreshPoints(res.ok, res.message);
                                return;
                              }
                              setOnChainBusy(true);
                              try {
                                const proof = await runOnChainTestnetTx(`DEFI_HARVEST:${s.poolName}`, '0x0');
                                const res = harvestOnChainDefiStake({ stakeId: s.id, txHash: proof.txHash });
                                setStakes(res.stakes);
                                refreshPoints(res.ok, res.message);
                              } catch (err) {
                                refreshPoints(false, formatWalletError(err, 'On-chain harvest cancelled.'));
                              } finally {
                                setOnChainBusy(false);
                              }
                            }}
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                          >
                            {s.mode === 'sandbox'
                              ? isEn
                                ? 'Harvest Principal + Yield'
                                : 'Tất toán Gốc + Lãi'
                              : isEn
                                ? `Harvest On-chain (+${DEFI_HARVEST_BONUS_VNE} VNE)`
                                : `Thu hoạch On-chain (+${DEFI_HARVEST_BONUS_VNE} VNE)`}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Bottom 2-Col: Auto-Compounding Gas Optimizer + Live DeFiLlama Benchmark */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
              <section className="xl:col-span-5 p-5 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-4 text-xs">
                <h3 className="font-serif text-base font-bold">
                  {isEn ? 'APR vs. APY & Optimal Gas Compounding' : 'Tối ưu Gộp lãi (APR vs. APY) & Phí Gas'}
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-2.5 rounded-xl bg-paper-100 dark:bg-ink-950 space-y-1">
                    <div className="flex justify-between font-bold">
                      <span>Principal:</span>
                      <span>${compPrincipal.toLocaleString('en-US')}</span>
                    </div>
                    <input type="range" min={1000} max={100_000} step={1000} value={compPrincipal} onChange={(e) => setCompPrincipal(Number(e.target.value))} className="w-full" />
                  </div>
                  <div className="p-2.5 rounded-xl bg-paper-100 dark:bg-ink-950 space-y-1">
                    <div className="flex justify-between font-bold">
                      <span>Base APR:</span>
                      <span>{compAprPct}%</span>
                    </div>
                    <input type="range" min={2} max={45} value={compAprPct} onChange={(e) => setCompAprPct(Number(e.target.value))} className="w-full" />
                  </div>
                  <div className="p-2.5 rounded-xl bg-paper-100 dark:bg-ink-950 space-y-1">
                    <div className="flex justify-between font-bold">
                      <span>Gas / Harvest:</span>
                      <span>${compGasUsd}</span>
                    </div>
                    <input type="range" min={0} max={25} step={0.5} value={compGasUsd} onChange={(e) => setCompGasUsd(Number(e.target.value))} className="w-full" />
                  </div>
                  <div className="p-2.5 rounded-xl bg-paper-100 dark:bg-ink-950 space-y-1">
                    <div className="font-bold mb-1">{isEn ? 'Frequency:' : 'Tần suất:'}</div>
                    <select
                      value={compFreq}
                      onChange={(e) => setCompFreq(Number(e.target.value) as 365 | 52 | 12 | 4)}
                      className="w-full px-2 py-1 rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-900 font-bold"
                    >
                      <option value={365}>Daily (365/yr)</option>
                      <option value={52}>Weekly (52/yr)</option>
                      <option value={12}>Monthly (12/yr)</option>
                      <option value={4}>Quarterly (4/yr)</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 tabular-nums">
                  <div className="p-2.5 rounded-xl bg-paper-100 dark:bg-ink-950">
                    <div className="text-ink-500 text-[10px]">Effective APY</div>
                    <div className="font-extrabold text-sm text-emerald-600">{compounding.apyPct}%</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-paper-100 dark:bg-ink-950">
                    <div className="text-ink-500 text-[10px]">Net Return (1Y)</div>
                    <div className="font-extrabold text-sm">${compounding.netCompoundedReturn.toLocaleString('en-US')}</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
                    <div className="text-ink-500 text-[10px]">Optimal</div>
                    <div className="font-extrabold text-sm uppercase text-emerald-600">{compounding.optimalFrequencyLabel}</div>
                  </div>
                </div>
              </section>

              <section className="xl:col-span-7 p-5 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-base font-bold flex items-center gap-2">
                    <Activity className="w-4 h-4 text-[#146EBE]" />
                    {isEn ? 'Live DeFiLlama Protocol Benchmarks' : 'Đối chiếu Giao thức DeFi Thực tế (DeFiLlama)'}
                  </h3>
                  <Link to="/thi-truong/defi-onchain/" className="text-[#146EBE] font-bold hover:underline">
                    {isEn ? 'View All →' : 'Xem toàn bộ →'}
                  </Link>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse tabular-nums">
                    <thead>
                      <tr className="border-b border-paper-200 dark:border-ink-800 text-ink-500 text-[11px]">
                        <th className="py-2 pr-3">Protocol</th>
                        <th className="py-2 pr-3">Category</th>
                        <th className="py-2 pr-3">Chain</th>
                        <th className="py-2 pr-3 text-right">TVL (USD)</th>
                        <th className="py-2 text-right">7d Change</th>
                      </tr>
                    </thead>
                    <tbody>
                      {topProtocols.map((p) => (
                        <tr key={p.name} className="border-b border-paper-200/60 dark:border-ink-800/60">
                          <td className="py-2 pr-3 font-bold">{p.name}</td>
                          <td className="py-2 pr-3 text-ink-500">{p.category}</td>
                          <td className="py-2 pr-3">{p.chain}</td>
                          <td className="py-2 pr-3 text-right font-semibold">${(p.tvl / 1e9).toFixed(2)}B</td>
                          <td className={`py-2 text-right font-bold ${p.change7d >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                            {p.change7d >= 0 ? `+${p.change7d.toFixed(1)}%` : `${p.change7d.toFixed(1)}%`}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          </div>
        )}

        {/* ================================================================ */}
        {/* MODULE 4: DEFI CRISIS STRESS-TEST, MEV SANDWICH & FLASH LOAN     */}
        {/* ================================================================ */}
        {activeTab === 'stress' && (
          <div className="space-y-6">
            {/* Crisis Stress Tester */}
            <section className="p-5 sm:p-6 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-4">
              <h2 className="font-serif text-lg font-bold flex items-center gap-2">
                <Flame className="w-5 h-5 text-rose-500" />
                {isEn ? 'DeFi Crisis Stress-Test (5 Real-World Shock Scenarios)' : 'Kiểm tra Sức chịu đựng DeFi (5 Kịch bản Khủng hoảng)'}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 text-xs">
                {DEFI_CRISIS_SCENARIOS.map((sc) => (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => setSelectedCrisisId(sc.id)}
                    className={`p-3 rounded-xl border text-left space-y-1 transition-all ${
                      selectedCrisisId === sc.id
                        ? 'bg-rose-600 text-white border-rose-600'
                        : 'bg-paper-100 dark:bg-ink-950 border-paper-200 dark:border-ink-800 hover:border-rose-400'
                    }`}
                  >
                    <div className="font-bold leading-snug">{isEn ? sc.titleEn : sc.titleVi}</div>
                    <div className={`text-[11px] ${selectedCrisisId === sc.id ? 'text-rose-100' : 'text-ink-500'}`}>
                      Shock: {sc.priceShockPct}% • Util: {sc.utilizationTargetPct}%
                    </div>
                  </button>
                ))}
              </div>

              <div className="p-4 rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs tabular-nums">
                <div>
                  <div className="text-ink-500 text-[11px]">{isEn ? 'Scenario Summary' : 'Diễn biến Kịch bản'}</div>
                  <p className="font-medium mt-1 text-ink-800 dark:text-paper-200">{isEn ? activeCrisis.descEn : activeCrisis.descVi}</p>
                </div>
                <div className="p-3 rounded-xl bg-paper-50 dark:bg-ink-900 border border-paper-200 dark:border-ink-800">
                  <div className="text-ink-500 text-[11px]">{isEn ? 'Stressed Lending Health Factor' : 'Health Factor sau Sốc'}</div>
                  <div className={`text-2xl font-extrabold mt-0.5 ${crisisImpact.stressedLending.healthFactor < 1 ? 'text-rose-600' : 'text-emerald-600'}`}>
                    {crisisImpact.stressedLending.healthFactor >= 50 ? '∞' : crisisImpact.stressedLending.healthFactor}
                  </div>
                  <div className="text-[11px] text-ink-500">
                    {crisisImpact.stressedLending.healthFactor < 1
                      ? isEn ? 'LIQUIDATED!' : 'BỊ THANH LÝ!'
                      : isEn ? 'Survived Shock' : 'Trụ vững qua cú sốc'}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-paper-50 dark:bg-ink-900 border border-paper-200 dark:border-ink-800">
                  <div className="text-ink-500 text-[11px]">{isEn ? 'Stressed AMM LP Net vs HODL' : 'LP sau Sốc vs. HODL'}</div>
                  <div className={`text-2xl font-extrabold mt-0.5 ${crisisImpact.stressedIl.netVsHodlUsd >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {crisisImpact.stressedIl.netVsHodlPct.toFixed(2)}%
                  </div>
                  <div className="text-[11px] text-ink-500">
                    IL: {crisisImpact.stressedIl.standardIlPct.toFixed(2)}%
                  </div>
                </div>
              </div>
            </section>

            {/* MEV Sandwich + Atomic Flash Loan */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              {/* MEV Sandwich Visualizer */}
              <section className="p-5 sm:p-6 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-4 text-xs">
                <h3 className="font-serif text-base font-bold">
                  {isEn ? 'MEV Sandwich Attack Simulator' : 'Mô phỏng Tấn công MEV Sandwich (Mempool)'}
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950 space-y-1">
                    <div className="flex justify-between font-bold">
                      <span>{isEn ? 'Swap Size:' : 'Lệnh Swap:'}</span>
                      <span>${mevSwapUsd.toLocaleString('en-US')}</span>
                    </div>
                    <input type="range" min={200} max={50_000} step={200} value={mevSwapUsd} onChange={(e) => setMevSwapUsd(Number(e.target.value))} className="w-full" />
                  </div>
                  <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950 space-y-1">
                    <div className="flex justify-between font-bold">
                      <span>{isEn ? 'Slippage Tolerance:' : 'Ngưỡng Slippage:'}</span>
                      <span className={mevSlippagePct >= 1 ? 'text-rose-600' : 'text-emerald-600'}>{mevSlippagePct}%</span>
                    </div>
                    <input type="range" min={0.1} max={5.0} step={0.1} value={mevSlippagePct} onChange={(e) => setMevSlippagePct(Number(e.target.value))} className="w-full" />
                  </div>
                </div>

                <div className="space-y-2 tabular-nums">
                  <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 flex justify-between">
                    <span>1. Front-run Bot Buy (Higher Gas)</span>
                    <strong>{mevResult.wasSandwiched ? 'ACTIVE' : 'SKIPPED'}</strong>
                  </div>
                  <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 flex justify-between">
                    <span>2. Victim User Swap (Loss vs Normal)</span>
                    <strong className="text-rose-600">-${mevResult.victimLossUsd.toFixed(2)} (-{mevResult.victimLossPct.toFixed(2)}%)</strong>
                  </div>
                  <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex justify-between">
                    <span>3. Back-run Bot Sell (Net MEV Profit)</span>
                    <strong>${mevResult.attackerNetProfitUsd.toFixed(2)}</strong>
                  </div>
                </div>
              </section>

              {/* Atomic Flash Loan Arbitrage */}
              <section className="p-5 sm:p-6 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-4 text-xs">
                <h3 className="font-serif text-base font-bold">
                  {isEn ? 'Atomic Flash Loan Arbitrage (0 Collateral)' : 'Kinh doanh Chênh lệch giá Flash Loan (0 Thế chấp)'}
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950 space-y-1">
                    <div className="flex justify-between font-bold">
                      <span>{isEn ? 'Flash Loan:' : 'Vay Flash Loan:'}</span>
                      <span>${flashLoanUsd.toLocaleString('en-US')}</span>
                    </div>
                    <input type="range" min={10_000} max={500_000} step={10_000} value={flashLoanUsd} onChange={(e) => setFlashLoanUsd(Number(e.target.value))} className="w-full" />
                  </div>
                  <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950 space-y-1">
                    <div className="flex justify-between font-bold">
                      <span>{isEn ? 'DEX A/B Spread:' : 'Chênh lệch 2 DEX:'}</span>
                      <span>{flashSpreadPct}%</span>
                    </div>
                    <input type="range" min={0.1} max={3.0} step={0.1} value={flashSpreadPct} onChange={(e) => setFlashSpreadPct(Number(e.target.value))} className="w-full" />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setFlashResultVisible(true)}
                  className="w-full py-2.5 rounded-xl bg-[#146EBE] hover:bg-[#0f5ba0] text-white font-bold"
                >
                  {isEn ? 'Execute Atomic Flash Loan Transaction' : 'Chạy Giao dịch Flash Loan Nguyên tử (1 Block)'}
                </button>

                {flashResultVisible && (
                  <div
                    className={`p-3.5 rounded-xl border space-y-1.5 tabular-nums ${
                      flashResult.txStatus === 'EXECUTED'
                        ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800'
                        : 'bg-rose-50 dark:bg-rose-950/30 border-rose-300 dark:border-rose-800'
                    }`}
                  >
                    <div className="flex justify-between font-extrabold">
                      <span>Status: {flashResult.txStatus}</span>
                      <span>
                        {flashResult.txStatus === 'EXECUTED'
                          ? `Net Profit: +$${flashResult.netProfitUsd.toLocaleString('en-US')}`
                          : `REVERTED (Only lost $${flashResult.gasCostUsd} gas)`}
                      </span>
                    </div>
                    <div className="text-[11px] text-ink-600 dark:text-ink-300">
                      Gross Spread: +${flashResult.grossArbRevenueUsd} • Flash Fee (0.09%): -${flashResult.flashFeeUsd} • DEX Slippage/Fee: -${flashResult.dexFeesAndSlippageUsd}
                    </div>
                  </div>
                )}
              </section>
            </div>
          </div>
        )}

        {/* ================================================================ */}
        {/* MODULE 5: AI DEFI RISK STRATEGIST (BYOK)                         */}
        {/* ================================================================ */}
        <section className="p-5 sm:p-6 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <h2 className="font-serif text-base font-bold flex items-center gap-2">
                <Bot className="w-5 h-5 text-violet-600" />
                {isEn ? 'AI DeFi Risk Strategist (BYOK)' : 'Cố vấn Chiến lược & Rủi ro DeFi AI (BYOK)'}
              </h2>
              <p className="text-xs text-ink-500">
                {isEn
                  ? 'Analyze your current AMM LP range, Lending Health Factor, and Stress-Test resilience with your personal AI key.'
                  : 'Phân tích đồng thời vị thế AMM LP, Health Factor Lending và độ bền Stress-Test bằng khóa AI cá nhân.'}
              </p>
            </div>
            <button
              type="button"
              disabled={aiBusy}
              onClick={handleAskAiAdvisor}
              className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              {aiBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              {isEn ? 'Audit My DeFi Positions' : 'Thẩm định Vị thế DeFi'}
            </button>
          </div>
          {aiAdvice && (
            <div className="p-4 rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800 text-xs leading-relaxed whitespace-pre-wrap">
              {aiAdvice}
            </div>
          )}
        </section>
      </div>
    </SimSidebarLayout>
  );
};
