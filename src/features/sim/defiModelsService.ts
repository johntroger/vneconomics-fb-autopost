/**
 * Lõi tính toán thuần (không React) của Phòng Thí nghiệm DeFi (/mo-phong/defi-lab/).
 *
 * Công thức bám theo tài liệu gốc của giao thức, có ghi nguồn ở từng hàm:
 * - AMM tích hằng số x·y = k (Uniswap v2 whitepaper, 2020).
 * - Thanh khoản tập trung (Uniswap v3 whitepaper, 2021): L, √P, khoảng [Pa, Pb].
 * - StableSwap (Curve whitepaper, Egorov 2019): bất biến với hệ số khuếch đại A.
 * - Lãi suất gấp khúc và Health Factor, thanh lý (tài liệu Aave v3).
 * - MEV sandwich: kẻ tấn công chọn lệnh front-run lớn nhất mà lệnh nạn nhân vẫn khớp.
 * - Flash loan: phí khởi tạo 0,05% của Aave v3 (quản trị có thể đổi).
 *
 * Mọi số đều là mô phỏng giáo dục; không phải lời khuyên đầu tư.
 */

/* ────────────────────────────── Kiểu dữ liệu ────────────────────────────── */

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
  /** Tỷ lệ thời gian giá nằm trong khoảng (đường giá giả định đi đều từ P0 tới P1). */
  timeInRangePct: number;
  hodlValueUsd: number;
  lpNoFeesUsd: number;
  estimatedFeeAprPct: number;
  cumulativeFeesUsd: number;
  lpWithFeesUsd: number;
  netVsHodlUsd: number;
  netVsHodlPct: number;
  breakevenDays: number | null;
  /** Thành phần vị thế lúc rút: số token và số USDC. */
  endTokenUnits: number;
  endUsdc: number;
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
  totalBorrowUsd: number;
  riskTier: 'safe' | 'moderate' | 'warning' | 'liquidatable';
}

export interface CompoundingComparison {
  aprPct: number;
  apyPct: number;
  grossSimpleReturn: number;
  grossCompoundedReturn: number;
  totalGasCost: number;
  netCompoundedReturn: number;
  optimalFrequencyLabel: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly';
  optimalNetReturn: number;
  byFrequency: { label: CompoundingComparison['optimalFrequencyLabel']; n: number; net: number }[];
}

export interface MevSandwichResult {
  wasSandwiched: boolean;
  /** Lý do không bị kẹp: dùng kênh riêng, trượt giá chặt hoặc không đủ lãi để trả gas. */
  safeReason: 'private' | 'tight' | 'unprofitable' | null;
  normalOutUsd: number;
  victimOutUsd: number;
  victimLossUsd: number;
  victimLossPct: number;
  frontRunUsd: number;
  attackerGrossProfitUsd: number;
  attackerGasUsd: number;
  attackerNetProfitUsd: number;
  /** Giá (USDC/token) qua 4 thời điểm: trước, sau front-run, sau lệnh nạn nhân, sau back-run. */
  priceSteps: number[];
}

export interface FlashLoanArbResult {
  loanAmountUsd: number;
  flashFeeUsd: number;
  grossArbRevenueUsd: number;
  dexFeesAndSlippageUsd: number;
  gasCostUsd: number;
  netProfitUsd: number;
  txStatus: 'EXECUTED' | 'REVERTED';
  tokensBought: number;
  usdcBack: number;
  optimalLoanUsd: number;
  optimalProfitUsd: number;
}

/* ────────────────────────────── Tiện ích ────────────────────────────── */

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const round = (v: number, d = 2) => {
  const m = 10 ** d;
  return Math.round(v * m) / m;
};

/* ────────────────────────── 1. AMM x·y = k ────────────────────────── */

/**
 * Hoán đổi trên bể tích hằng số (Uniswap v2). Phí giữ lại trong bể nên k tăng nhẹ sau mỗi lệnh.
 * amountOut = (Δx·(1−f)·y) / (x + Δx·(1−f)).
 */
export function simulateAmmV2Swap(params: {
  reserveA: number;
  reserveB: number;
  amountInA: number;
  feePct: number;
  maxSlippagePct?: number;
}): AmmSwapSimulation {
  const reserveA = Math.max(1e-9, params.reserveA);
  const reserveB = Math.max(1e-9, params.reserveB);
  const amountInA = Math.max(0, params.amountInA);
  const feeRate = clamp(params.feePct / 100, 0, 0.1);
  const maxSlippageRate = clamp((params.maxSlippagePct ?? 0.5) / 100, 0, 0.5);

  const spotPriceBefore = reserveB / reserveA;
  const invariantK = reserveA * reserveB;
  const feePaidA = amountInA * feeRate;
  const netInA = amountInA - feePaidA;

  const amountOutB = (netInA * reserveB) / (reserveA + netInA);
  const newReserveA = reserveA + amountInA;
  const newReserveB = reserveB - amountOutB;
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
    newReserveA,
    newReserveB,
    invariantK,
  };
}

/** Các điểm (x, y) trên đường hyperbol x·y = k để vẽ. */
export function generateAmmCurvePoints(reserveA: number, reserveB: number, steps = 28): { x: number; y: number }[] {
  const safeA = Math.max(1e-9, reserveA);
  const safeB = Math.max(1e-9, reserveB);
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

/* ───────────────────────── 1b. StableSwap (Curve) ───────────────────────── */

/**
 * Bất biến D của bể StableSwap 2 đồng (Curve): A·n^n·Σx + D = A·D·n^n + D^(n+1)/(n^n·Πx).
 * Giải bằng Newton như hàm get_D trong hợp đồng Curve.
 */
export function stableSwapD(x: number, y: number, amp: number): number {
  const n = 2;
  const S = x + y;
  if (S <= 0) return 0;
  const Ann = amp * n ** n;
  let D = S;
  for (let i = 0; i < 255; i++) {
    let Dp = D;
    Dp = (Dp * D) / (x * n);
    Dp = (Dp * D) / (y * n);
    const prev = D;
    D = ((Ann * S + Dp * n) * D) / ((Ann - 1) * D + (n + 1) * Dp);
    if (Math.abs(D - prev) <= 1e-9 * Math.max(1, D)) break;
  }
  return D;
}

/** Số dư y mới khi x đổi thành xNew mà D giữ nguyên (get_y của Curve). */
export function stableSwapY(xNew: number, D: number, amp: number): number {
  const n = 2;
  const Ann = amp * n ** n;
  let c = D;
  c = (c * D) / (xNew * n);
  c = (c * D) / (Ann * n);
  const b = xNew + D / Ann;
  let y = D;
  for (let i = 0; i < 255; i++) {
    const prev = y;
    y = (y * y + c) / (2 * y + b - D);
    if (Math.abs(y - prev) <= 1e-9 * Math.max(1, y)) break;
  }
  return y;
}

export interface StableSwapResult {
  amountOut: number;
  feePaid: number;
  priceImpactPct: number;
  spotPriceAfter: number;
}

/** Đổi dx đồng X lấy đồng Y trên bể StableSwap; phí trừ vào đầu ra như Curve. */
export function simulateStableSwap(params: { reserveX: number; reserveY: number; amountIn: number; amp: number; feePct?: number }): StableSwapResult {
  const x = Math.max(1, params.reserveX);
  const y = Math.max(1, params.reserveY);
  const dx = Math.max(0, params.amountIn);
  const amp = clamp(params.amp, 1, 5000);
  const fee = clamp((params.feePct ?? 0.04) / 100, 0, 0.05);
  const D = stableSwapD(x, y, amp);
  const yNew = stableSwapY(x + dx, D, amp);
  const raw = Math.max(0, y - yNew);
  const feePaid = raw * fee;
  const amountOut = raw - feePaid;
  // Giá biên sau lệnh: đo bằng một lệnh rất nhỏ.
  const eps = Math.max(1e-6, (x + dx) * 1e-7);
  const y2 = stableSwapY(x + dx + eps, D, amp);
  const spotPriceAfter = (yNew - y2) / eps;
  const priceImpactPct = dx > 0 ? Math.max(0, (1 - raw / dx) * 100) : 0;
  return { amountOut, feePaid, priceImpactPct, spotPriceAfter };
}

/** Đường cong (x, y) của bể StableSwap với D cố định, để so với x·y = k. */
export function generateStableSwapCurve(reserve: number, amp: number, steps = 40): { x: number; y: number }[] {
  const D = stableSwapD(reserve, reserve, amp);
  const pts: { x: number; y: number }[] = [];
  for (let i = 0; i <= steps; i++) {
    const x = reserve * (0.08 + (1.92 * i) / steps);
    pts.push({ x, y: stableSwapY(x, D, amp) });
  }
  return pts;
}

/* ─────────────────── 2. Thanh khoản v2 / v3 và tổn thất tạm thời ─────────────────── */

/** IL chuẩn của bể 50/50 (Uniswap v2) khi giá đổi theo tỷ lệ r: 2√r/(1+r) − 1. */
export function standardImpermanentLoss(priceRatio: number): number {
  const r = Math.max(1e-9, priceRatio);
  return (2 * Math.sqrt(r)) / (1 + r) - 1;
}

export interface V3PositionValue {
  valueUsd: number;
  tokenUnits: number;
  usdc: number;
}

/**
 * Giá trị một vị thế Uniswap v3 với thanh khoản L trong khoảng [Pa, Pb] tại giá P (USDC/token).
 * Trong khoảng: x = L(1/√P − 1/√Pb), y = L(√P − √Pa). Dưới Pa: toàn token. Trên Pb: toàn USDC.
 */
export function v3PositionAt(L: number, price: number, pa: number, pb: number): V3PositionValue {
  const sa = Math.sqrt(pa);
  const sb = Math.sqrt(pb);
  const sp = Math.sqrt(Math.max(1e-12, price));
  let tokenUnits: number;
  let usdc: number;
  if (sp <= sa) {
    tokenUnits = L * (1 / sa - 1 / sb);
    usdc = 0;
  } else if (sp >= sb) {
    tokenUnits = 0;
    usdc = L * (sb - sa);
  } else {
    tokenUnits = L * (1 / sp - 1 / sb);
    usdc = L * (sp - sa);
  }
  return { valueUsd: tokenUnits * price + usdc, tokenUnits, usdc };
}

/** Thanh khoản L mua được bằng `depositUsd` khi giá hiện tại P0 nằm trong [Pa, Pb]. */
export function v3LiquidityForDeposit(depositUsd: number, p0: number, pa: number, pb: number): number {
  const unit = v3PositionAt(1, p0, pa, pb).valueUsd;
  return unit > 0 ? depositUsd / unit : 0;
}

/**
 * Hệ số hiệu quả vốn của v3 so với v2 cùng số vốn: L_v3 / L_v2 = 2√P0 / (2√P0 − √Pa − P0/√Pb).
 * Khi khoảng đối xứng (Pa·Pb = P0²) công thức rút gọn thành 1 / (1 − (Pa/Pb)^(1/4)).
 */
export function v3CapitalEfficiency(p0: number, pa: number, pb: number): number {
  const s0 = Math.sqrt(p0);
  const denom = 2 * s0 - Math.sqrt(pa) - p0 / Math.sqrt(pb);
  return denom > 0 ? (2 * s0) / denom : 1;
}

/** Tỷ lệ thời gian giá nằm trong [rLow, rHigh] khi giá đi đều theo log từ 1 tới r. */
export function timeInRangeFraction(r: number, rLow: number, rHigh: number): number {
  const a = 0;
  const b = Math.log(Math.max(1e-9, r));
  if (Math.abs(b - a) < 1e-12) return r >= rLow && r <= rHigh ? 1 : 0;
  const lo = Math.log(rLow);
  const hi = Math.log(rHigh);
  const from = Math.min(a, b);
  const to = Math.max(a, b);
  const overlap = Math.max(0, Math.min(to, hi) - Math.max(from, lo));
  return clamp(overlap / (to - from), 0, 1);
}

/**
 * Lãi/lỗ của nhà cung cấp thanh khoản so với giữ nguyên (HODL), có phí.
 * - v2: IL chuẩn, phí = vol·fee/TVL theo năm.
 * - v3: giá trị chính xác theo L và [Pa, Pb]; phí nhân hệ số hiệu quả vốn, chỉ tính lúc giá trong khoảng.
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
  const deposit = Math.max(1, params.initialDepositUsd);
  const r = Math.max(0.01, 1 + params.priceChangePct / 100);
  const tvl = Math.max(1000, params.poolTvlUsd);
  const volume = Math.max(0, params.dailyVolumeUsd);
  const feeRate = Math.max(0, params.feeTierPct / 100);
  const days = Math.max(1, params.holdingDays);

  const standardIlPct = standardImpermanentLoss(r) * 100;
  // Chuẩn hóa P0 = 1, đơn vị token = 1 USD lúc nạp.
  const hodlValueUsd = deposit * ((1 + r) / 2);
  let lpNoFeesUsd = deposit * Math.sqrt(r);
  let endTokenUnits = deposit / 2 / Math.sqrt(r);
  let endUsdc = (deposit / 2) * Math.sqrt(r);
  let capitalEfficiencyMultiplier = 1;
  let inRange = true;
  let timeInRange = 1;
  let concentratedIlPct = standardIlPct;
  let v3Hodl = hodlValueUsd;

  if (params.concentratedMode) {
    const rLow = clamp(1 + (params.lowerBoundPct ?? -25) / 100, 0.01, 0.999);
    const rHigh = Math.max(1.001, 1 + (params.upperBoundPct ?? 40) / 100);
    const L = v3LiquidityForDeposit(deposit, 1, rLow, rHigh);
    const start = v3PositionAt(L, 1, rLow, rHigh);
    const end = v3PositionAt(L, r, rLow, rHigh);
    // HODL của v3 là giữ đúng lượng token/USDC đã nạp (không còn 50/50 nếu khoảng lệch).
    v3Hodl = start.tokenUnits * r + start.usdc;
    lpNoFeesUsd = end.valueUsd;
    endTokenUnits = end.tokenUnits;
    endUsdc = end.usdc;
    capitalEfficiencyMultiplier = round(v3CapitalEfficiency(1, rLow, rHigh), 2);
    inRange = r >= rLow && r <= rHigh;
    timeInRange = timeInRangeFraction(r, rLow, rHigh);
    concentratedIlPct = v3Hodl > 0 ? (lpNoFeesUsd / v3Hodl - 1) * 100 : 0;
  }

  const hodl = params.concentratedMode ? v3Hodl : hodlValueUsd;
  const baseFeeAprPct = ((volume * feeRate * 365) / tvl) * 100;
  const activeAprPct = baseFeeAprPct * capitalEfficiencyMultiplier;
  const estimatedFeeAprPct = activeAprPct * timeInRange;
  const dailyFeeUsd = deposit * (estimatedFeeAprPct / 100 / 365);
  const cumulativeFeesUsd = dailyFeeUsd * days;

  const lpWithFeesUsd = lpNoFeesUsd + cumulativeFeesUsd;
  const netVsHodlUsd = lpWithFeesUsd - hodl;
  const netVsHodlPct = hodl > 0 ? (netVsHodlUsd / hodl) * 100 : 0;

  const ilLossUsd = Math.max(0, hodl - lpNoFeesUsd);
  const breakevenDays = ilLossUsd === 0 ? 0 : dailyFeeUsd > 0 ? Math.ceil(ilLossUsd / dailyFeeUsd) : null;

  return {
    priceRatio: r,
    standardIlPct,
    concentratedIlPct,
    capitalEfficiencyMultiplier,
    inRange,
    timeInRangePct: round(timeInRange * 100, 1),
    hodlValueUsd: hodl,
    lpNoFeesUsd,
    estimatedFeeAprPct,
    cumulativeFeesUsd,
    lpWithFeesUsd,
    netVsHodlUsd,
    netVsHodlPct,
    breakevenDays,
    endTokenUnits,
    endUsdc,
  };
}

/** Giá trị HODL / v2 / v3 (chưa tính phí) theo tỷ lệ giá, để vẽ biểu đồ so sánh. */
export function lpValueCurve(params: { depositUsd: number; lowerBoundPct: number; upperBoundPct: number; minRatio?: number; maxRatio?: number; steps?: number }): { r: number; hodl: number; v2: number; v3: number; v3Hodl: number }[] {
  const deposit = Math.max(1, params.depositUsd);
  const rLow = clamp(1 + params.lowerBoundPct / 100, 0.01, 0.999);
  const rHigh = Math.max(1.001, 1 + params.upperBoundPct / 100);
  const L = v3LiquidityForDeposit(deposit, 1, rLow, rHigh);
  const start = v3PositionAt(L, 1, rLow, rHigh);
  const minR = params.minRatio ?? 0.25;
  const maxR = params.maxRatio ?? 3;
  const steps = params.steps ?? 60;
  const out: { r: number; hodl: number; v2: number; v3: number; v3Hodl: number }[] = [];
  for (let i = 0; i <= steps; i++) {
    const r = minR * Math.pow(maxR / minR, i / steps);
    out.push({
      r,
      hodl: deposit * ((1 + r) / 2),
      v2: deposit * Math.sqrt(r),
      v3: v3PositionAt(L, r, rLow, rHigh).valueUsd,
      v3Hodl: start.tokenUnits * r + start.usdc,
    });
  }
  return out;
}

/* ─────────────────── 3. Cho vay: lãi suất gấp khúc, HF, thanh lý ─────────────────── */

/**
 * Mô hình lãi suất hai đoạn kiểu Aave/Compound:
 * U ≤ U* : vay = base + slope1·U/U*;  U > U* : vay = base + slope1 + slope2·(U − U*)/(1 − U*).
 * Lãi gửi = lãi vay × U × (1 − reserve factor).
 */
export function computeKinkedInterestRate(params: {
  utilizationPct: number;
  baseRatePct?: number;
  slope1Pct?: number;
  slope2Pct?: number;
  optimalUtilPct?: number;
  reserveFactorPct?: number;
}): KinkedRatePoint {
  const u = clamp(params.utilizationPct, 0, 100) / 100;
  const base = params.baseRatePct ?? 0;
  const s1 = params.slope1Pct ?? 6;
  const s2 = params.slope2Pct ?? 60;
  const uOpt = clamp((params.optimalUtilPct ?? 80) / 100, 0.2, 0.99);
  const rf = clamp((params.reserveFactorPct ?? 10) / 100, 0, 0.5);

  const borrowApyPct = u <= uOpt ? base + (u / uOpt) * s1 : base + s1 + ((u - uOpt) / (1 - uOpt)) * s2;
  const supplyApyPct = borrowApyPct * u * (1 - rf);

  return {
    utilizationPct: round(u * 100, 1),
    borrowApyPct: round(borrowApyPct, 2),
    supplyApyPct: round(supplyApyPct, 2),
  };
}

export function generateKinkedRateCurve(
  optimalUtilPct = 80,
  model: { baseRatePct?: number; slope1Pct?: number; slope2Pct?: number; reserveFactorPct?: number } = {},
): KinkedRatePoint[] {
  const points: KinkedRatePoint[] = [];
  for (let u = 0; u <= 100; u += 2) points.push(computeKinkedInterestRate({ utilizationPct: u, optimalUtilPct, ...model }));
  return points;
}

/**
 * Đánh giá vị thế vay thế chấp: HF = Σ(thế chấp × ngưỡng thanh lý) / nợ.
 * Vòng lặp đòn bẩy: mỗi vòng mua thêm tài sản thế chấp bằng số vừa vay, gửi lại rồi vay tiếp ở 95% LTV tối đa.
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
  const amount = Math.max(0, params.collateralAmount);
  const price = Math.max(1e-9, params.collateralPriceUsd);
  const maxLtv = clamp(params.maxLtvPct / 100, 0.05, 0.97);
  const lt = clamp(params.liqThresholdPct / 100, maxLtv, 0.98);
  const baseBorrow = Math.max(0, params.borrowAmountUsd);
  const loops = clamp(Math.floor(params.loopCount ?? 0), 0, 6);

  const baseValue = amount * price;
  const initialLtvRatio = baseValue > 0 ? Math.min(maxLtv, baseBorrow / baseValue) : 0;

  let totalCollateralUsd = baseValue;
  let totalBorrowUsd = baseBorrow;
  let lastBorrow = baseBorrow;
  // Mỗi vòng lặp: số USDC vừa vay được mua thêm tài sản và gửi lại, rồi vay tiếp 95% LTV tối đa của phần mới
  // (cách "vay vòng" phổ biến), nên LTV tổng tăng dần về LTV tối đa và giá thanh lý tiến sát giá hiện tại.
  const loopLtv = Math.max(initialLtvRatio, maxLtv * 0.95);
  for (let i = 0; i < loops; i++) {
    const nextCollateral = lastBorrow;
    const nextBorrow = nextCollateral * loopLtv;
    totalCollateralUsd += nextCollateral;
    totalBorrowUsd += nextBorrow;
    lastBorrow = nextBorrow;
  }

  const maxBorrowUsd = totalCollateralUsd * maxLtv;
  const currentLtvPct = totalCollateralUsd > 0 ? (totalBorrowUsd / totalCollateralUsd) * 100 : 0;
  const healthFactor = totalBorrowUsd > 0 ? (totalCollateralUsd * lt) / totalBorrowUsd : 99.9;

  const units = totalCollateralUsd / price;
  const liquidationPriceUsd = totalBorrowUsd > 0 && units > 0 ? totalBorrowUsd / (units * lt) : 0;
  const priceDropToLiqPct = liquidationPriceUsd > 0 ? Math.max(0, ((price - liquidationPriceUsd) / price) * 100) : 100;

  const effectiveLeverage = baseValue > 0 ? totalCollateralUsd / baseValue : 1;
  const netApyPct =
    baseValue > 0
      ? ((totalCollateralUsd * (params.supplyApyPct / 100) - totalBorrowUsd * (params.borrowApyPct / 100)) / baseValue) * 100
      : 0;

  let riskTier: LendingPositionAnalysis['riskTier'] = 'safe';
  if (healthFactor < 1.0) riskTier = 'liquidatable';
  else if (healthFactor < 1.3) riskTier = 'warning';
  else if (healthFactor < 2.0) riskTier = 'moderate';

  return {
    collateralValueUsd: totalCollateralUsd,
    maxBorrowUsd,
    currentLtvPct,
    healthFactor: round(Math.min(99.9, healthFactor), 2),
    liquidationPriceUsd,
    priceDropToLiqPct,
    netApyPct: round(netApyPct, 2),
    effectiveLeverage: round(effectiveLeverage, 2),
    totalBorrowUsd,
    riskTier,
  };
}

export interface LiquidationStep {
  repaidUsd: number;
  seizedUnits: number;
  seizedUsd: number;
  bonusUsd: number;
  hfBefore: number;
  hfAfter: number;
  collateralUnitsAfter: number;
  debtAfterUsd: number;
}

export interface LiquidationResult {
  steps: LiquidationStep[];
  totalRepaidUsd: number;
  totalSeizedUsd: number;
  totalPenaltyUsd: number;
  collateralUnitsAfter: number;
  debtAfterUsd: number;
  hfAfter: number;
  badDebtUsd: number;
}

/**
 * Thanh lý kiểu Aave v3 tại một mức giá: khi HF < 1, người thanh lý trả tối đa `closeFactor` nợ
 * (100% nếu HF < 0,95) và nhận tài sản thế chấp trị giá phần trả × (1 + thưởng thanh lý).
 * Lặp lại cho tới khi HF ≥ 1 hoặc hết thế chấp (khi đó phần nợ còn lại là nợ xấu).
 */
export function simulateLiquidation(params: {
  collateralUnits: number;
  priceUsd: number;
  debtUsd: number;
  liqThresholdPct: number;
  liquidationBonusPct?: number;
  closeFactorPct?: number;
  maxRounds?: number;
}): LiquidationResult {
  let units = Math.max(0, params.collateralUnits);
  let debt = Math.max(0, params.debtUsd);
  const price = Math.max(1e-9, params.priceUsd);
  const lt = clamp(params.liqThresholdPct / 100, 0.05, 0.98);
  const bonus = clamp((params.liquidationBonusPct ?? 5) / 100, 0, 0.2);
  const cf = clamp((params.closeFactorPct ?? 50) / 100, 0.05, 1);
  const hf = () => (debt > 0 ? (units * price * lt) / debt : 99.9);
  const steps: LiquidationStep[] = [];
  const rounds = params.maxRounds ?? 8;
  for (let i = 0; i < rounds && debt > 1e-9 && hf() < 1 && units > 1e-12; i++) {
    const hfBefore = hf();
    const factor = hfBefore < 0.95 ? 1 : cf;
    let repaid = debt * factor;
    let seizedUnits = (repaid * (1 + bonus)) / price;
    if (seizedUnits > units) {
      seizedUnits = units;
      repaid = (units * price) / (1 + bonus);
    }
    units -= seizedUnits;
    debt -= repaid;
    steps.push({
      repaidUsd: repaid,
      seizedUnits,
      seizedUsd: seizedUnits * price,
      bonusUsd: seizedUnits * price - repaid,
      hfBefore: round(hfBefore, 3),
      hfAfter: round(Math.min(99.9, hf()), 3),
      collateralUnitsAfter: units,
      debtAfterUsd: debt,
    });
  }
  const totalRepaidUsd = steps.reduce((s, x) => s + x.repaidUsd, 0);
  const totalSeizedUsd = steps.reduce((s, x) => s + x.seizedUsd, 0);
  const badDebtUsd = units <= 1e-12 && debt > 1e-9 ? debt : 0;
  return {
    steps,
    totalRepaidUsd,
    totalSeizedUsd,
    totalPenaltyUsd: totalSeizedUsd - totalRepaidUsd,
    collateralUnitsAfter: units,
    debtAfterUsd: debt,
    hfAfter: round(Math.min(99.9, hf()), 3),
    badDebtUsd,
  };
}

/** HF theo giá tài sản thế chấp, để vẽ đường HF và vạch HF = 1. */
export function healthFactorCurve(collateralUnits: number, debtUsd: number, liqThresholdPct: number, prices: number[]): { price: number; hf: number }[] {
  const lt = clamp(liqThresholdPct / 100, 0.05, 0.98);
  return prices.map((p) => ({ price: p, hf: debtUsd > 0 ? Math.min(10, (collateralUnits * p * lt) / debtUsd) : 10 }));
}

/* ─────────────────── 4. APR, APY và phí gas khi gộp lãi ─────────────────── */

/** So sánh lãi đơn và lãi kép trừ phí gas mỗi lần thu hoạch, tìm tần suất tối ưu. */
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
    { label: 'yearly', n: 1 },
  ];

  let optimalFrequencyLabel: CompoundingComparison['optimalFrequencyLabel'] = 'monthly';
  let optimalNetReturn = -Infinity;
  const byFrequency: CompoundingComparison['byFrequency'] = [];
  for (const c of candidates) {
    const gross = principal * (Math.pow(1 + apr / c.n, c.n * years) - 1);
    const net = gross - gas * Math.max(1, Math.round(c.n * years));
    byFrequency.push({ label: c.label, n: c.n, net: round(net, 2) });
    if (net > optimalNetReturn) {
      optimalNetReturn = net;
      optimalFrequencyLabel = c.label;
    }
  }

  return {
    aprPct: params.aprPct,
    apyPct: round(apyPct, 2),
    grossSimpleReturn: round(grossSimpleReturn, 2),
    grossCompoundedReturn: round(grossCompoundedReturn, 2),
    totalGasCost: round(totalGasCost, 2),
    netCompoundedReturn: round(netCompoundedReturn, 2),
    optimalFrequencyLabel,
    optimalNetReturn: round(optimalNetReturn, 2),
    byFrequency,
  };
}

/** Phí gas (USD) của một giao dịch: gasUnits × gwei × giá ETH. */
export function gasCostUsd(gasUnits: number, gwei: number, ethPriceUsd: number): number {
  return Math.max(0, gasUnits) * Math.max(0, gwei) * 1e-9 * Math.max(0, ethPriceUsd);
}

/* ─────────────────────────── 5. MEV sandwich ─────────────────────────── */

/**
 * Tấn công kẹp (sandwich) trên bể x·y = k (token định giá 1 USD lúc đầu, mỗi bên TVL/2):
 * 1) Bot thấy lệnh mua `userSwapUsd` với trượt giá tối đa s trong mempool công khai.
 * 2) Bot chọn lệnh mua trước (front-run) lớn nhất sao cho lệnh nạn nhân vẫn nhận ≥ mức tối thiểu
 *    (tìm nhị phân, giới hạn bởi vốn của bot).
 * 3) Nạn nhân khớp ở giá xấu hơn; bot bán lại ngay sau (back-run).
 * Bot chỉ tấn công khi lãi > phí gas của 2 giao dịch. Gửi qua kênh riêng (private RPC) thì bot không thấy lệnh.
 */
export function simulateMevSandwich(params: {
  poolReserveUsd: number;
  userSwapUsd: number;
  maxSlippagePct: number;
  attackerCapitalUsd?: number;
  attackerGasUsd?: number;
  feePct?: number;
  privateRpc?: boolean;
}): MevSandwichResult {
  const half = Math.max(1000, params.poolReserveUsd / 2);
  const userSwap = Math.max(1, params.userSwapUsd);
  const slip = clamp(params.maxSlippagePct, 0, 50) / 100;
  const fee = params.feePct ?? 0.3;
  const gas = Math.max(0, params.attackerGasUsd ?? 12);
  const capital = Math.max(0, params.attackerCapitalUsd ?? half * 0.5);

  const normal = simulateAmmV2Swap({ reserveA: half, reserveB: half, amountInA: userSwap, feePct: fee });
  const minOut = normal.amountOutB * (1 - slip);
  const p0 = half / half;
  const noAttack = (reason: MevSandwichResult['safeReason']): MevSandwichResult => ({
    wasSandwiched: false,
    safeReason: reason,
    normalOutUsd: round(normal.amountOutB),
    victimOutUsd: round(normal.amountOutB),
    victimLossUsd: 0,
    victimLossPct: 0,
    frontRunUsd: 0,
    attackerGrossProfitUsd: 0,
    attackerGasUsd: 0,
    attackerNetProfitUsd: 0,
    priceSteps: [p0, p0, normal.newReserveA / normal.newReserveB, normal.newReserveA / normal.newReserveB],
  });
  if (params.privateRpc) return noAttack('private');

  const victimOutAfter = (front: number) => {
    const s1 = simulateAmmV2Swap({ reserveA: half, reserveB: half, amountInA: front, feePct: fee });
    return simulateAmmV2Swap({ reserveA: s1.newReserveA, reserveB: s1.newReserveB, amountInA: userSwap, feePct: fee }).amountOutB;
  };
  let lo = 0;
  let hi = capital;
  if (victimOutAfter(hi) >= minOut) lo = hi;
  else {
    for (let i = 0; i < 80; i++) {
      const mid = (lo + hi) / 2;
      if (victimOutAfter(mid) >= minOut) lo = mid;
      else hi = mid;
    }
  }
  const front = lo;
  if (front < 1) return noAttack('tight');

  const s1 = simulateAmmV2Swap({ reserveA: half, reserveB: half, amountInA: front, feePct: fee });
  const s2 = simulateAmmV2Swap({ reserveA: s1.newReserveA, reserveB: s1.newReserveB, amountInA: userSwap, feePct: fee });
  // Back-run: bán token (B) lấy USDC (A).
  const s3 = simulateAmmV2Swap({ reserveA: s2.newReserveB, reserveB: s2.newReserveA, amountInA: s1.amountOutB, feePct: fee });
  const gross = s3.amountOutB - front;
  const net = gross - gas;
  if (net <= 0) return noAttack('unprofitable');

  const victimLoss = Math.max(0, normal.amountOutB - s2.amountOutB);
  return {
    wasSandwiched: true,
    safeReason: null,
    normalOutUsd: round(normal.amountOutB),
    victimOutUsd: round(s2.amountOutB),
    victimLossUsd: round(victimLoss),
    victimLossPct: round(normal.amountOutB > 0 ? (victimLoss / normal.amountOutB) * 100 : 0),
    frontRunUsd: round(front),
    attackerGrossProfitUsd: round(gross),
    attackerGasUsd: round(gas),
    attackerNetProfitUsd: round(net),
    priceSteps: [
      p0,
      s1.newReserveA / s1.newReserveB,
      s2.newReserveA / s2.newReserveB,
      s3.newReserveB / s3.newReserveA,
    ],
  };
}

/* ─────────────────────────── 6. Flash loan ─────────────────────────── */

/**
 * Kinh doanh chênh lệch giá bằng flash loan giữa hai bể x·y = k (DEX A rẻ, DEX B đắt hơn `dexSpreadPct`).
 * Vay → mua token ở A → bán ở B → trả gốc + phí trong cùng một giao dịch. Nếu không đủ trả, cả giao dịch
 * bị hoàn tác (REVERTED): không mất gốc, nhưng vẫn mất phí gas.
 * Phí flash loan mặc định 0,05% (giá trị khởi tạo của Aave v3).
 */
export function simulateFlashLoanArbitrage(params: {
  loanAmountUsd: number;
  dexSpreadPct: number;
  flashFeePct?: number;
  dexFeePct?: number;
  poolTvlUsd?: number;
  gasCostUsd?: number;
}): FlashLoanArbResult {
  const loan = Math.max(0, params.loanAmountUsd);
  const flashFeeRate = clamp((params.flashFeePct ?? 0.05) / 100, 0, 0.05);
  const spread = clamp(params.dexSpreadPct / 100, 0, 0.5);
  const dexFee = params.dexFeePct ?? 0.05;
  const tvl = Math.max(10_000, params.poolTvlUsd ?? 50_000_000);
  const gas = Math.max(0, params.gasCostUsd ?? 15);

  // Bể A: giá 1 USDC/token. Bể B: giá 1 + spread. Mỗi bể có TVL/2 USDC ở mỗi bên.
  const aUsdc = tvl / 2;
  const aTok = tvl / 2;
  const bUsdc = tvl / 2;
  const bTok = tvl / 2 / (1 + spread);

  const run = (d: number) => {
    const buy = simulateAmmV2Swap({ reserveA: aUsdc, reserveB: aTok, amountInA: d, feePct: dexFee });
    const sell = simulateAmmV2Swap({ reserveA: bTok, reserveB: bUsdc, amountInA: buy.amountOutB, feePct: dexFee });
    const fee = d * flashFeeRate;
    return { tokens: buy.amountOutB, back: sell.amountOutB, fee, profit: sell.amountOutB - d - fee - gas };
  };

  // Lợi nhuận lõm theo quy mô vay: tìm cực đại bằng tìm kiếm tam phân.
  let lo = 0;
  let hi = tvl / 2;
  for (let i = 0; i < 120; i++) {
    const m1 = lo + (hi - lo) / 3;
    const m2 = hi - (hi - lo) / 3;
    if (run(m1).profit < run(m2).profit) lo = m1;
    else hi = m2;
  }
  const optimalLoanUsd = (lo + hi) / 2;
  const opt = run(optimalLoanUsd);

  const res = run(loan);
  const grossArbRevenueUsd = loan * spread;
  const dexFeesAndSlippageUsd = Math.max(0, grossArbRevenueUsd - (res.back - loan));
  const executed = res.profit > 0;

  return {
    loanAmountUsd: loan,
    flashFeeUsd: round(res.fee),
    grossArbRevenueUsd: round(grossArbRevenueUsd),
    dexFeesAndSlippageUsd: round(dexFeesAndSlippageUsd),
    gasCostUsd: round(gas),
    netProfitUsd: round(executed ? res.profit : -gas),
    txStatus: executed ? 'EXECUTED' : 'REVERTED',
    tokensBought: res.tokens,
    usdcBack: res.back,
    optimalLoanUsd: opt.profit > 0 ? round(optimalLoanUsd, 0) : 0,
    optimalProfitUsd: opt.profit > 0 ? round(opt.profit) : 0,
  };
}

/* ─────────────────── 7. Kiểm tra sức chịu đựng: khủng hoảng có thật ─────────────────── */

export interface DefiCrisisScenario {
  id: 'black_thursday' | 'terra_ust' | 'steth_celsius' | 'ftx' | 'usdc_svb';
  date: string;
  titleVi: string;
  titleEn: string;
  titleZh: string;
  descVi: string;
  descEn: string;
  descZh: string;
  /** Hệ số giá tài sản rủi ro (ETH) qua các mốc, bắt đầu từ 1. Đường giá được làm gọn để minh họa. */
  pricePath: number[];
  /** Giá đồng stablecoin bị ảnh hưởng qua các mốc (1 = giữ chốt). */
  stablePath: number[];
  stableName: string;
  utilizationPeakPct: number;
  gasMultiplier: number;
  /** Mức sốc giá thấp nhất (%), suy ra từ pricePath. */
  priceShockPct: number;
  utilizationTargetPct: number;
  depegRatio: number;
}

const scenario = (s: Omit<DefiCrisisScenario, 'priceShockPct' | 'utilizationTargetPct' | 'depegRatio'>): DefiCrisisScenario => ({
  ...s,
  priceShockPct: round((Math.min(...s.pricePath) - 1) * 100, 1),
  utilizationTargetPct: s.utilizationPeakPct,
  depegRatio: Math.min(...s.stablePath),
});

/**
 * Năm cú sốc có thật. Mức giá là xấp xỉ theo các nguồn công khai, đường giá được làm gọn để minh họa:
 * - Black Thursday 12/3/2020: ETH giảm khoảng 43% trong ngày; DAI bị đẩy lên khoảng 1,11 USD; nhiều phiên đấu giá
 *   thanh lý của MakerDAO bị thắng với giá 0 DAI vì mạng Ethereum tắc nghẽn.
 * - Terra 5/2022: UST mất chốt, xuống khoảng 0,04 USD; LUNA gần như về 0.
 * - Tháng 6/2022 (Celsius, Three Arrows): stETH chiết khấu khoảng 5–7% so với ETH, ETH giảm khoảng một nửa trong tháng.
 * - FTX 11/2022: ETH giảm khoảng 30% trong vài ngày.
 * - SVB 3/2023: Circle kẹt 3,3 tỷ USD dự trữ ở SVB, USDC xuống khoảng 0,87 USD rồi về lại chốt.
 */
export const DEFI_CRISIS_SCENARIOS: DefiCrisisScenario[] = [
  scenario({
    id: 'black_thursday',
    date: '12/03/2020',
    titleVi: 'Black Thursday',
    titleEn: 'Black Thursday',
    titleZh: '黑色星期四',
    descVi: 'Đại dịch làm thị trường hoảng loạn: ETH giảm khoảng 43% trong một ngày. Phí gas tăng vọt, bot thanh lý của MakerDAO kẹt giao dịch nên nhiều phiên đấu giá bị thắng với giá 0 DAI. DAI khan hiếm, có lúc lên khoảng 1,11 USD.',
    descEn: 'Pandemic panic: ETH fell about 43% in one day. Gas fees spiked and MakerDAO keepers got stuck, so many liquidation auctions were won with 0 DAI bids. DAI became scarce and traded near $1.11.',
    descZh: '疫情引发恐慌：ETH 单日下跌约 43%。Gas 费飙升，MakerDAO 清算机器人交易受阻，许多清算拍卖以 0 DAI 成交。DAI 稀缺，一度涨到约 1.11 美元。',
    pricePath: [1, 0.93, 0.82, 0.7, 0.62, 0.57, 0.6, 0.64],
    stablePath: [1, 1.01, 1.04, 1.07, 1.11, 1.09, 1.05, 1.03],
    stableName: 'DAI',
    utilizationPeakPct: 92,
    gasMultiplier: 8,
  }),
  scenario({
    id: 'terra_ust',
    date: '07–13/05/2022',
    titleVi: 'Sụp đổ Terra (UST)',
    titleEn: 'Terra (UST) collapse',
    titleZh: 'Terra (UST) 崩盘',
    descVi: 'Stablecoin thuật toán UST mất chốt khi dòng tiền rút khỏi Anchor. Cơ chế đúc LUNA để cứu UST tạo vòng xoáy chết: UST xuống khoảng 0,04 USD, LUNA gần như về 0, ETH giảm khoảng 35% trong tuần.',
    descEn: 'The algorithmic stablecoin UST lost its peg as money left Anchor. Minting LUNA to defend it caused a death spiral: UST fell to about $0.04, LUNA went to almost zero and ETH dropped about 35% that week.',
    descZh: '算法稳定币 UST 在资金撤离 Anchor 后脱锚。增发 LUNA 救市引发死亡螺旋：UST 跌至约 0.04 美元，LUNA 几乎归零，ETH 当周下跌约 35%。',
    pricePath: [1, 0.95, 0.88, 0.8, 0.7, 0.65, 0.68, 0.7],
    stablePath: [1, 0.98, 0.7, 0.35, 0.18, 0.08, 0.044, 0.06],
    stableName: 'UST',
    utilizationPeakPct: 95,
    gasMultiplier: 4,
  }),
  scenario({
    id: 'steth_celsius',
    date: '06/2022',
    titleVi: 'Celsius, 3AC và stETH chiết khấu',
    titleEn: 'Celsius, 3AC and the stETH discount',
    titleZh: 'Celsius、三箭资本与 stETH 折价',
    descVi: 'Celsius và quỹ Three Arrows Capital phải bán tháo stETH để có thanh khoản. stETH chiết khấu khoảng 5–7% so với ETH trên Curve, ETH giảm khoảng một nửa trong tháng. Ai vay vòng lặp stETH/ETH bị thanh lý hàng loạt.',
    descEn: 'Celsius and Three Arrows Capital dumped stETH for liquidity. stETH traded at a 5–7% discount to ETH on Curve and ETH roughly halved during the month. Looped stETH/ETH borrowers were liquidated in waves.',
    descZh: 'Celsius 与三箭资本抛售 stETH 换取流动性。stETH 在 Curve 上较 ETH 折价约 5–7%，ETH 当月几乎腰斩。循环借贷 stETH/ETH 的用户被成批清算。',
    pricePath: [1, 0.9, 0.78, 0.66, 0.55, 0.5, 0.53, 0.56],
    stablePath: [1, 0.99, 0.97, 0.95, 0.935, 0.94, 0.95, 0.96],
    stableName: 'stETH/ETH',
    utilizationPeakPct: 90,
    gasMultiplier: 3,
  }),
  scenario({
    id: 'ftx',
    date: '06–10/11/2022',
    titleVi: 'Sàn FTX sụp đổ',
    titleEn: 'FTX collapse',
    titleZh: 'FTX 交易所倒闭',
    descVi: 'Lộ bảng cân đối của Alameda, người dùng rút tiền ồ ạt khỏi FTX, sàn ngừng rút và phá sản. Niềm tin sụp đổ kéo ETH giảm khoảng 30% trong vài ngày. Bài học: rủi ro đối tác tập trung lan sang cả DeFi.',
    descEn: 'Alameda\'s balance sheet leaked, users rushed to withdraw from FTX, the exchange froze withdrawals and went bankrupt. ETH fell about 30% in a few days. Lesson: centralised counterparty risk spills over into DeFi.',
    descZh: 'Alameda 资产负债表曝光，用户挤兑 FTX，交易所暂停提款并破产。信心崩塌令 ETH 数日内下跌约 30%。教训：中心化对手方风险会蔓延到 DeFi。',
    pricePath: [1, 0.97, 0.9, 0.8, 0.72, 0.7, 0.74, 0.76],
    stablePath: [1, 1, 1, 0.999, 0.998, 0.999, 1, 1],
    stableName: 'USDC',
    utilizationPeakPct: 88,
    gasMultiplier: 2.5,
  }),
  scenario({
    id: 'usdc_svb',
    date: '10–13/03/2023',
    titleVi: 'USDC mất chốt vì ngân hàng SVB',
    titleEn: 'USDC depeg after SVB failed',
    titleZh: '硅谷银行倒闭致 USDC 脱锚',
    descVi: 'Ngân hàng Silicon Valley Bank sụp đổ, Circle không rút được 3,3 tỷ USD dự trữ (khoảng 8% tổng dự trữ). USDC xuống khoảng 0,87 USD vào cuối tuần, DAI mất chốt theo vì thế chấp bằng USDC. Khi FDIC bảo đảm tiền gửi, USDC về lại 1 USD.',
    descEn: 'Silicon Valley Bank failed and Circle could not withdraw $3.3 billion of reserves (about 8% of the total). USDC fell to about $0.87 over the weekend and DAI followed because it was backed by USDC. Once depositors were guaranteed, USDC returned to $1.',
    descZh: '硅谷银行倒闭，Circle 有 33 亿美元储备（约占 8%）无法提取。USDC 周末跌至约 0.87 美元，以 USDC 为抵押的 DAI 随之脱锚。存款获得担保后，USDC 回到 1 美元。',
    pricePath: [1, 0.97, 0.93, 0.92, 0.95, 1.02, 1.06, 1.08],
    stablePath: [1, 0.99, 0.94, 0.89, 0.87, 0.93, 0.98, 0.995],
    stableName: 'USDC',
    utilizationPeakPct: 86,
    gasMultiplier: 3,
  }),
];

export interface PortfolioInput {
  ethUnits: number;
  ethPriceUsd: number;
  debtUsd: number;
  liqThresholdPct: number;
  liquidationBonusPct: number;
  lpDepositUsd: number;
  lpLowerPct: number;
  lpUpperPct: number;
  stableHoldingUsd: number;
}

export interface CrisisStep {
  step: number;
  priceUsd: number;
  stablePrice: number;
  hf: number;
  liquidated: boolean;
  collateralUnits: number;
  debtUsd: number;
  lpValueUsd: number;
  stableValueUsd: number;
  netWorthUsd: number;
}

export interface CrisisReplay {
  steps: CrisisStep[];
  liquidations: number;
  penaltyUsd: number;
  minHf: number;
  startNetWorthUsd: number;
  endNetWorthUsd: number;
  changePct: number;
}

/**
 * Phát lại một cú sốc lên danh mục: vị thế vay (ETH thế chấp, nợ USDC), vị thế LP v3 ETH/USDC
 * và một khoản stablecoin. Ở mỗi mốc giá, nếu HF < 1 thì thanh lý kiểu Aave v3.
 * Nợ tính bằng đồng stablecoin bị ảnh hưởng (ví dụ DAI lên 1,11 làm nợ đắt hơn).
 */
export function replayCrisis(s: DefiCrisisScenario, p: PortfolioInput): CrisisReplay {
  let units = Math.max(0, p.ethUnits);
  let debt = Math.max(0, p.debtUsd);
  const debtInStable = s.id === 'black_thursday';
  const lt = p.liqThresholdPct;
  const rLow = clamp(1 + p.lpLowerPct / 100, 0.01, 0.999);
  const rHigh = Math.max(1.001, 1 + p.lpUpperPct / 100);
  const L = v3LiquidityForDeposit(Math.max(0, p.lpDepositUsd), 1, rLow, rHigh);
  const stableAffected = s.id !== 'steth_celsius';
  const steps: CrisisStep[] = [];
  let liquidations = 0;
  let penalty = 0;
  let minHf = 99.9;
  const startNet = units * p.ethPriceUsd - debt + p.lpDepositUsd + p.stableHoldingUsd;

  s.pricePath.forEach((m, i) => {
    const price = p.ethPriceUsd * m;
    const stablePrice = s.stablePath[i] ?? 1;
    // stETH/ETH: chiết khấu áp lên tài sản thế chấp (giả định thế chấp là stETH).
    const collateralPrice = s.id === 'steth_celsius' ? price * stablePrice : price;
    const debtValue = debtInStable ? debt * stablePrice : debt;
    let hf = debtValue > 0 ? (units * collateralPrice * (lt / 100)) / debtValue : 99.9;
    let liquidated = false;
    if (hf < 1 && debtValue > 0) {
      const liq = simulateLiquidation({
        collateralUnits: units,
        priceUsd: collateralPrice,
        debtUsd: debtValue,
        liqThresholdPct: lt,
        liquidationBonusPct: p.liquidationBonusPct,
      });
      if (liq.steps.length) {
        liquidated = true;
        liquidations += liq.steps.length;
        penalty += liq.totalPenaltyUsd;
        units = liq.collateralUnitsAfter;
        debt = debtInStable ? liq.debtAfterUsd / stablePrice : liq.debtAfterUsd;
        hf = liq.hfAfter;
      }
    }
    minHf = Math.min(minHf, hf);
    const lpValueUsd = v3PositionAt(L, m, rLow, rHigh).valueUsd;
    const stableValueUsd = p.stableHoldingUsd * (stableAffected ? stablePrice : 1);
    const debtNow = debtInStable ? debt * stablePrice : debt;
    steps.push({
      step: i,
      priceUsd: price,
      stablePrice,
      hf: round(Math.min(99.9, hf), 2),
      liquidated,
      collateralUnits: units,
      debtUsd: debtNow,
      lpValueUsd,
      stableValueUsd,
      netWorthUsd: units * collateralPrice - debtNow + lpValueUsd + stableValueUsd,
    });
  });
  const last = steps[steps.length - 1];
  return {
    steps,
    liquidations,
    penaltyUsd: round(penalty),
    minHf: round(minHf, 2),
    startNetWorthUsd: startNet,
    endNetWorthUsd: last ? last.netWorthUsd : startNet,
    changePct: startNet > 0 && last ? round(((last.netWorthUsd - startNet) / startNet) * 100, 1) : 0,
  };
}
