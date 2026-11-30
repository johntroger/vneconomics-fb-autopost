export interface AmmSwapSimulation {
  amountInA: number;
  feePaidA: number;
  amountOutB: number;
  minReceivedB: number;
  spotPriceBefore: number;
  executionPrice: number;
  spotPriceAfter: number;
  priceImpactPct: number;
  newReserveA: number;
  newReserveB: number;
  invariantK: number;
}

export interface ImpermanentLossAnalysis {
  priceRatio: number;
  standardIlPct: number;
  concentratedIlPct: number;
  capitalEfficiencyMultiplier: number;
  inRange: boolean;
  hodlValueUsd: number;
  lpNoFeesUsd: number;
  estimatedFeeAprPct: number;
  cumulativeFeesUsd: number;
  lpWithFeesUsd: number;
  netVsHodlUsd: number;
  netVsHodlPct: number;
  breakevenDays: number | null;
}

export interface KinkedRatePoint {
  utilizationPct: number;
  borrowApyPct: number;
  supplyApyPct: number;
}

export interface LendingPositionAnalysis {
  collateralValueUsd: number;
  maxBorrowUsd: number;
  currentLtvPct: number;
  healthFactor: number;
  liquidationPriceUsd: number;
  priceDropToLiqPct: number;
  netApyPct: number;
  effectiveLeverage: number;
  riskTier: 'safe' | 'moderate' | 'warning' | 'liquidatable';
}

export interface CompoundingComparison {
  aprPct: number;
  apyPct: number;
  grossSimpleReturn: number;
  grossCompoundedReturn: number;
  totalGasCost: number;
  netCompoundedReturn: number;
  optimalFrequencyLabel: 'daily' | 'weekly' | 'monthly' | 'quarterly';
  optimalNetReturn: number;
}

export interface MevSandwichResult {
  wasSandwiched: boolean;
  normalOutUsd: number;
  victimOutUsd: number;
  victimLossUsd: number;
  victimLossPct: number;
  attackerGrossProfitUsd: number;
  attackerGasUsd: number;
  attackerNetProfitUsd: number;
}

export interface FlashLoanArbResult {
  loanAmountUsd: number;
  flashFeeUsd: number;
  grossArbRevenueUsd: number;
  dexFeesAndSlippageUsd: number;
  gasCostUsd: number;
  netProfitUsd: number;
  txStatus: 'EXECUTED' | 'REVERTED';
}

export interface DefiCrisisScenario {
  id: 'flash_crash' | 'stablecoin_depeg' | 'liquidity_crunch' | 'mev_sandwich' | 'flash_loan_arb';
  titleVi: string;
  titleEn: string;
  descVi: string;
  descEn: string;
  priceShockPct: number;
  utilizationTargetPct: number;
  depegRatio: number;
}

export const DEFI_CRISIS_SCENARIOS: DefiCrisisScenario[] = [
  {
    id: 'flash_crash',
    titleVi: 'Black Thursday (-45% Flash Crash)',
    titleEn: 'Black Thursday (-45% Flash Crash)',
    descVi: 'Giá tài sản thế chấp giảm sốc 45% trong 2 giờ, kích hoạt dây chuyền thanh lý Lending và IL trên AMM.',
    descEn: 'Collateral prices drop 45% in 2 hours, triggering cascading Lending liquidations and AMM Impermanent Loss.',
    priceShockPct: -45,
    utilizationTargetPct: 91,
    depegRatio: 1.0,
  },
  {
    id: 'stablecoin_depeg',
    titleVi: 'Stablecoin Depeg ($1.00 → $0.88)',
    titleEn: 'Stablecoin Depeg ($1.00 → $0.88)',
    descVi: 'Một đồng stablecoin trong bể mất chốt 12%, bể thanh khoản bị rút cạn tài sản tốt và dồn ứ token mất giá.',
    descEn: 'A pool stablecoin loses peg by 12%; arbitrageurs drain healthy liquidity leaving LPs holding depegged tokens.',
    priceShockPct: -12,
    utilizationTargetPct: 86,
    depegRatio: 0.88,
  },
  {
    id: 'liquidity_crunch',
    titleVi: 'Bank Run Thanh khoản (Utilization 98%)',
    titleEn: 'Liquidity Crunch / Bank Run (98% Utilization)',
    descVi: 'Dòng tiền rút ồ ạt đẩy tỷ lệ sử dụng vốn vượt điểm gãy 80%, lãi suất vay tăng dựng đứng >95% APR.',
    descEn: 'Mass withdrawals push utilization past the 80% kink, spiking borrow rates above 95% APR and locking exits.',
    priceShockPct: -18,
    utilizationTargetPct: 98,
    depegRatio: 0.99,
  },
  {
    id: 'mev_sandwich',
    titleVi: 'Tấn công MEV Sandwich (Slippage Lỏng)',
    titleEn: 'MEV Sandwich Attack (Loose Slippage)',
    descVi: 'Bot MEV phát hiện lệnh Swap lớn đặt Slippage 3–5% trên mempool công khai và kẹp giữa Front-run / Back-run.',
    descEn: 'MEV searchers spot a large swap with 3–5% slippage tolerance in the public mempool and sandwich it.',
    priceShockPct: -3.5,
    utilizationTargetPct: 72,
    depegRatio: 1.0,
  },
  {
    id: 'flash_loan_arb',
    titleVi: 'Kinh doanh Chênh lệch giá Flash Loan (Atomic)',
    titleEn: 'Atomic Flash Loan Arbitrage',
    descVi: 'Vay nóng 100.000 USDC không cần thế chấp để kinh doanh chênh lệch giá giữa 2 sàn DEX trong cùng 1 Block.',
    descEn: 'Borrow 100,000 USDC uncollateralized to arbitrage price discrepancy across 2 DEXs within a single atomic block.',
    priceShockPct: 2.4,
    utilizationTargetPct: 68,
    depegRatio: 1.0,
  },
];

/**
 * Simulates a Constant Product (x * y = k) AMM swap with fee tier and slippage tolerance.
 */
export function simulateAmmV2Swap(params: {
  reserveA: number;
  reserveB: number;
  amountInA: number;
  feePct: number;
  maxSlippagePct?: number;
}): AmmSwapSimulation {
  const reserveA = Math.max(1, params.reserveA);
  const reserveB = Math.max(1, params.reserveB);
  const amountInA = Math.max(0, params.amountInA);
  const feeRate = Math.min(0.1, Math.max(0, params.feePct / 100));
  const maxSlippageRate = Math.min(0.5, Math.max(0.001, (params.maxSlippagePct ?? 0.5) / 100));

  const spotPriceBefore = reserveB / reserveA;
  const invariantK = reserveA * reserveB;
  const feePaidA = amountInA * feeRate;
  const netInA = amountInA - feePaidA;

  const newReserveA = reserveA + netInA;
  const newReserveB = invariantK / newReserveA;
  const amountOutB = Math.max(0, reserveB - newReserveB);
  const executionPrice = amountInA > 0 ? amountOutB / amountInA : spotPriceBefore;
  const spotPriceAfter = newReserveB / newReserveA;

  const idealOutB = netInA * spotPriceBefore;
  const priceImpactPct = idealOutB > 0 ? Math.max(0, ((idealOutB - amountOutB) / idealOutB) * 100) : 0;
  const minReceivedB = amountOutB * (1 - maxSlippageRate);

  return {
    amountInA,
    feePaidA,
    amountOutB,
    minReceivedB,
    spotPriceBefore,
    executionPrice,
    spotPriceAfter,
    priceImpactPct,
    newReserveA: reserveA + amountInA,
    newReserveB,
    invariantK,
  };
}

/**
 * Generates (x, y) coordinates along the constant product hyperbola x * y = k.
 */
export function generateAmmCurvePoints(
  reserveA: number,
  reserveB: number,
  steps = 28,
): { x: number; y: number }[] {
  const safeA = Math.max(1, reserveA);
  const safeB = Math.max(1, reserveB);
  const k = safeA * safeB;
  const minX = safeA * 0.35;
  const maxX = safeA * 2.2;
  const pts: { x: number; y: number }[] = [];
  for (let i = 0; i <= steps; i++) {
    const x = minX + ((maxX - minX) * i) / steps;
    pts.push({ x, y: k / x });
  }
  return pts;
}

/**
 * Computes Impermanent Loss (both Full-Range v2 and Concentrated v3), Fee APR, Net LP Return vs HODL, and Breakeven Days.
 */
export function computeImpermanentLossAndNetReturn(params: {
  initialDepositUsd: number;
  priceChangePct: number;
  poolTvlUsd: number;
  dailyVolumeUsd: number;
  feeTierPct: number;
  holdingDays: number;
  concentratedMode?: boolean;
  lowerBoundPct?: number;
  upperBoundPct?: number;
}): ImpermanentLossAnalysis {
  const deposit = Math.max(10, params.initialDepositUsd);
  const priceRatio = Math.max(0.05, 1 + params.priceChangePct / 100);
  const tvl = Math.max(1000, params.poolTvlUsd);
  const volume = Math.max(0, params.dailyVolumeUsd);
  const feeRate = Math.max(0, params.feeTierPct / 100);
  const days = Math.max(1, params.holdingDays);

  // Standard Uniswap v2 IL: 2*sqrt(k)/(1+k) - 1
  const standardIlRatio = (2 * Math.sqrt(priceRatio)) / (1 + priceRatio) - 1;
  const standardIlPct = standardIlRatio * 100;

  let capitalEfficiencyMultiplier = 1;
  let inRange = true;
  let concentratedIlPct = standardIlPct;

  if (params.concentratedMode) {
    const rLow = Math.max(0.1, 1 + (params.lowerBoundPct ?? -25) / 100);
    const rHigh = Math.max(rLow + 0.05, 1 + (params.upperBoundPct ?? 40) / 100);
    // Uniswap v3 capital efficiency approximation: 1 / (1 - (Pa/Pb)^(1/4))
    const rawEff = 1 / Math.max(0.04, 1 - Math.pow(rLow / rHigh, 0.25));
    capitalEfficiencyMultiplier = Math.min(20, Math.max(1, Number(rawEff.toFixed(2))));
    inRange = priceRatio >= rLow && priceRatio <= rHigh;
    // Concentrated IL scales with active range tightness
    const clampedRatio = Math.min(rHigh, Math.max(rLow, priceRatio));
    const localIl = (2 * Math.sqrt(clampedRatio)) / (1 + clampedRatio) - 1;
    concentratedIlPct = Math.max(-95, localIl * 100 * Math.min(4, Math.sqrt(capitalEfficiencyMultiplier)));
  }

  const effectiveIlPct = params.concentratedMode ? concentratedIlPct : standardIlPct;
  const hodlValueUsd = deposit * ((1 + priceRatio) / 2);
  const lpNoFeesUsd = hodlValueUsd * (1 + effectiveIlPct / 100);

  const baseFeeAprPct = ((volume * feeRate * 365) / tvl) * 100;
  const estimatedFeeAprPct = inRange ? baseFeeAprPct * capitalEfficiencyMultiplier : 0;
  const dailyFeeUsd = deposit * (estimatedFeeAprPct / 100 / 365);
  const cumulativeFeesUsd = dailyFeeUsd * days;

  const lpWithFeesUsd = lpNoFeesUsd + cumulativeFeesUsd;
  const netVsHodlUsd = lpWithFeesUsd - hodlValueUsd;
  const netVsHodlPct = hodlValueUsd > 0 ? (netVsHodlUsd / hodlValueUsd) * 100 : 0;

  const ilLossUsd = Math.max(0, hodlValueUsd - lpNoFeesUsd);
  const breakevenDays = ilLossUsd === 0 ? 0 : dailyFeeUsd > 0 ? Math.ceil(ilLossUsd / dailyFeeUsd) : null;

  return {
    priceRatio,
    standardIlPct,
    concentratedIlPct,
    capitalEfficiencyMultiplier,
    inRange,
    hodlValueUsd,
    lpNoFeesUsd,
    estimatedFeeAprPct,
    cumulativeFeesUsd,
    lpWithFeesUsd,
    netVsHodlUsd,
    netVsHodlPct,
    breakevenDays,
  };
}

/**
 * Computes Aave/Compound-style Kinked Interest Rate at a given utilization percentage.
 */
export function computeKinkedInterestRate(params: {
  utilizationPct: number;
  baseRatePct?: number;
  slope1Pct?: number;
  slope2Pct?: number;
  optimalUtilPct?: number;
  reserveFactorPct?: number;
}): KinkedRatePoint {
  const u = Math.min(100, Math.max(0, params.utilizationPct)) / 100;
  const base = params.baseRatePct ?? 1.5;
  const s1 = params.slope1Pct ?? 6.5;
  const s2 = params.slope2Pct ?? 75.0;
  const uOpt = Math.min(0.95, Math.max(0.2, (params.optimalUtilPct ?? 80) / 100));
  const rf = Math.min(0.5, Math.max(0, (params.reserveFactorPct ?? 10) / 100));

  const borrowApyPct =
    u <= uOpt ? base + (u / uOpt) * s1 : base + s1 + ((u - uOpt) / (1 - uOpt)) * s2;
  const supplyApyPct = borrowApyPct * u * (1 - rf);

  return {
    utilizationPct: Math.round(u * 100),
    borrowApyPct: Number(borrowApyPct.toFixed(2)),
    supplyApyPct: Number(supplyApyPct.toFixed(2)),
  };
}

export function generateKinkedRateCurve(optimalUtilPct = 80): KinkedRatePoint[] {
  const points: KinkedRatePoint[] = [];
  for (let u = 0; u <= 100; u += 5) {
    points.push(computeKinkedInterestRate({ utilizationPct: u, optimalUtilPct }));
  }
  return points;
}

/**
 * Evaluates a Lending/Borrowing position for Health Factor, Liquidation Price, and Recursive Looping Net APY.
 */
export function evaluateLendingPosition(params: {
  collateralAmount: number;
  collateralPriceUsd: number;
  maxLtvPct: number;
  liqThresholdPct: number;
  borrowAmountUsd: number;
  supplyApyPct: number;
  borrowApyPct: number;
  loopCount?: number;
}): LendingPositionAnalysis {
  const amount = Math.max(0.0001, params.collateralAmount);
  const price = Math.max(0.0001, params.collateralPriceUsd);
  const maxLtv = Math.min(0.95, Math.max(0.1, params.maxLtvPct / 100));
  const lt = Math.min(0.98, Math.max(maxLtv, params.liqThresholdPct / 100));
  const baseBorrow = Math.max(0, params.borrowAmountUsd);
  const loops = Math.min(4, Math.max(0, Math.floor(params.loopCount ?? 0)));

  // Recursive looping simulation: each loop borrows (LTV_ratio * previous_borrow) and re-deposits
  const baseValue = amount * price;
  const initialLtvRatio = baseValue > 0 ? Math.min(maxLtv, baseBorrow / baseValue) : 0;

  let totalCollateralUsd = baseValue;
  let totalBorrowUsd = baseBorrow;
  let lastBorrow = baseBorrow;
  for (let i = 0; i < loops; i++) {
    const nextCollateral = lastBorrow;
    const nextBorrow = nextCollateral * initialLtvRatio;
    totalCollateralUsd += nextCollateral;
    totalBorrowUsd += nextBorrow;
    lastBorrow = nextBorrow;
  }

  const maxBorrowUsd = totalCollateralUsd * maxLtv;
  const currentLtvPct = totalCollateralUsd > 0 ? (totalBorrowUsd / totalCollateralUsd) * 100 : 0;
  const healthFactor =
    totalBorrowUsd > 0 ? (totalCollateralUsd * lt) / totalBorrowUsd : 99.9;

  const effectiveCollateralUnits = totalCollateralUsd / price;
  const liquidationPriceUsd =
    totalBorrowUsd > 0 ? totalBorrowUsd / (effectiveCollateralUnits * lt) : 0;
  const priceDropToLiqPct =
    liquidationPriceUsd > 0 ? Math.max(0, ((price - liquidationPriceUsd) / price) * 100) : 100;

  const effectiveLeverage = baseValue > 0 ? totalCollateralUsd / baseValue : 1;
  const netApyPct =
    baseValue > 0
      ? ((totalCollateralUsd * (params.supplyApyPct / 100) - totalBorrowUsd * (params.borrowApyPct / 100)) /
          baseValue) *
        100
      : 0;

  let riskTier: LendingPositionAnalysis['riskTier'] = 'safe';
  if (healthFactor < 1.0) riskTier = 'liquidatable';
  else if (healthFactor < 1.3) riskTier = 'warning';
  else if (healthFactor < 2.0) riskTier = 'moderate';

  return {
    collateralValueUsd: totalCollateralUsd,
    maxBorrowUsd,
    currentLtvPct,
    healthFactor: Number(Math.min(99.9, healthFactor).toFixed(2)),
    liquidationPriceUsd,
    priceDropToLiqPct,
    netApyPct: Number(netApyPct.toFixed(2)),
    effectiveLeverage: Number(effectiveLeverage.toFixed(2)),
    riskTier,
  };
}

/**
 * Compares simple APR vs auto-compounded APY net of gas fees and finds optimal harvest frequency.
 */
export function computeCompoundingMetrics(params: {
  principal: number;
  aprPct: number;
  compoundsPerYear: number;
  gasFeePerHarvest: number;
  durationDays: number;
}): CompoundingComparison {
  const principal = Math.max(1, params.principal);
  const apr = Math.max(0, params.aprPct / 100);
  const n = Math.max(1, params.compoundsPerYear);
  const gas = Math.max(0, params.gasFeePerHarvest);
  const years = Math.max(1 / 365, params.durationDays / 365);

  const apyPct = (Math.pow(1 + apr / n, n) - 1) * 100;
  const grossSimpleReturn = principal * apr * years;
  const grossCompoundedReturn = principal * (Math.pow(1 + apr / n, n * years) - 1);
  const totalGasCost = gas * Math.max(1, Math.round(n * years));
  const netCompoundedReturn = grossCompoundedReturn - totalGasCost;

  const candidates: { label: CompoundingComparison['optimalFrequencyLabel']; n: number }[] = [
    { label: 'daily', n: 365 },
    { label: 'weekly', n: 52 },
    { label: 'monthly', n: 12 },
    { label: 'quarterly', n: 4 },
  ];

  let optimalFrequencyLabel: CompoundingComparison['optimalFrequencyLabel'] = 'monthly';
  let optimalNetReturn = -Infinity;
  for (const c of candidates) {
    const gross = principal * (Math.pow(1 + apr / c.n, c.n * years) - 1);
    const net = gross - gas * Math.max(1, Math.round(c.n * years));
    if (net > optimalNetReturn) {
      optimalNetReturn = net;
      optimalFrequencyLabel = c.label;
    }
  }

  return {
    aprPct: params.aprPct,
    apyPct: Number(apyPct.toFixed(2)),
    grossSimpleReturn: Number(grossSimpleReturn.toFixed(2)),
    grossCompoundedReturn: Number(grossCompoundedReturn.toFixed(2)),
    totalGasCost: Number(totalGasCost.toFixed(2)),
    netCompoundedReturn: Number(netCompoundedReturn.toFixed(2)),
    optimalFrequencyLabel,
    optimalNetReturn: Number(optimalNetReturn.toFixed(2)),
  };
}

/**
 * Simulates an MEV Sandwich attack on a DEX swap when max slippage tolerance is too wide.
 */
export function simulateMevSandwich(params: {
  poolReserveUsd: number;
  userSwapUsd: number;
  maxSlippagePct: number;
  attackerCapitalUsd?: number;
}): MevSandwichResult {
  const halfReserve = Math.max(10_000, params.poolReserveUsd / 2);
  const userSwap = Math.max(50, params.userSwapUsd);
  const maxSlip = Math.max(0.1, params.maxSlippagePct);
  const frontRun = Math.min(halfReserve * 0.25, Math.max(userSwap * 1.5, params.attackerCapitalUsd ?? userSwap * 2));

  const normalSwap = simulateAmmV2Swap({
    reserveA: halfReserve,
    reserveB: halfReserve,
    amountInA: userSwap,
    feePct: 0.3,
    maxSlippagePct: maxSlip,
  });

  // Sandwich only profitable if user allows >= 0.8% slippage on non-trivial trade
  const wasSandwiched = maxSlip >= 0.8 && userSwap >= 500;
  if (!wasSandwiched) {
    return {
      wasSandwiched: false,
      normalOutUsd: normalSwap.amountOutB,
      victimOutUsd: normalSwap.amountOutB,
      victimLossUsd: 0,
      victimLossPct: 0,
      attackerGrossProfitUsd: 0,
      attackerGasUsd: 0,
      attackerNetProfitUsd: 0,
    };
  }

  // Step 1: Attacker front-runs
  const step1 = simulateAmmV2Swap({
    reserveA: halfReserve,
    reserveB: halfReserve,
    amountInA: frontRun,
    feePct: 0.3,
  });
  // Step 2: Victim executes at degraded price, bounded by maxSlippage
  const step2 = simulateAmmV2Swap({
    reserveA: step1.newReserveA,
    reserveB: step1.newReserveB,
    amountInA: userSwap,
    feePct: 0.3,
  });
  const floorBySlippage = normalSwap.amountOutB * (1 - maxSlip / 100);
  const victimOutUsd = Math.max(floorBySlippage, step2.amountOutB);
  const victimLossUsd = Math.max(0, normalSwap.amountOutB - victimOutUsd);
  const victimLossPct = normalSwap.amountOutB > 0 ? (victimLossUsd / normalSwap.amountOutB) * 100 : 0;

  // Step 3: Attacker back-runs selling B back for A
  const step3 = simulateAmmV2Swap({
    reserveA: step2.newReserveB,
    reserveB: step2.newReserveA,
    amountInA: step1.amountOutB,
    feePct: 0.3,
  });

  const attackerGrossProfitUsd = Math.max(victimLossUsd * 0.72, step3.amountOutB - frontRun);
  const attackerGasUsd = 14.5;
  const attackerNetProfitUsd = attackerGrossProfitUsd - attackerGasUsd;

  return {
    wasSandwiched: true,
    normalOutUsd: Number(normalSwap.amountOutB.toFixed(2)),
    victimOutUsd: Number(victimOutUsd.toFixed(2)),
    victimLossUsd: Number(victimLossUsd.toFixed(2)),
    victimLossPct: Number(victimLossPct.toFixed(2)),
    attackerGrossProfitUsd: Number(Math.max(0, attackerGrossProfitUsd).toFixed(2)),
    attackerGasUsd,
    attackerNetProfitUsd: Number(attackerNetProfitUsd.toFixed(2)),
  };
}

/**
 * Simulates an Atomic Flash Loan Arbitrage across two DEXs in a single transaction.
 */
export function simulateFlashLoanArbitrage(params: {
  loanAmountUsd: number;
  flashFeePct?: number;
  dexSpreadPct: number;
  dexFeesAndSlippagePct?: number;
  gasCostUsd?: number;
}): FlashLoanArbResult {
  const loan = Math.max(1000, params.loanAmountUsd);
  const flashFeeRate = (params.flashFeePct ?? 0.09) / 100;
  const spreadRate = Math.max(0, params.dexSpreadPct / 100);
  const dexCostRate = (params.dexFeesAndSlippagePct ?? 0.65) / 100;
  const gasCostUsd = params.gasCostUsd ?? 18;

  const flashFeeUsd = loan * flashFeeRate;
  const grossArbRevenueUsd = loan * spreadRate;
  const dexFeesAndSlippageUsd = loan * dexCostRate;
  const netProfitUsd = grossArbRevenueUsd - flashFeeUsd - dexFeesAndSlippageUsd - gasCostUsd;

  return {
    loanAmountUsd: loan,
    flashFeeUsd: Number(flashFeeUsd.toFixed(2)),
    grossArbRevenueUsd: Number(grossArbRevenueUsd.toFixed(2)),
    dexFeesAndSlippageUsd: Number(dexFeesAndSlippageUsd.toFixed(2)),
    gasCostUsd,
    netProfitUsd: Number(netProfitUsd.toFixed(2)),
    txStatus: netProfitUsd > 0 ? 'EXECUTED' : 'REVERTED',
  };
}
