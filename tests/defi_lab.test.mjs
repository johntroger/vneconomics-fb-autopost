import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  computeCompoundingMetrics,
  computeImpermanentLossAndNetReturn,
  computeKinkedInterestRate,
  DEFI_CRISIS_SCENARIOS,
  evaluateLendingPosition,
  lpValueCurve,
  replayCrisis,
  simulateAmmV2Swap,
  simulateFlashLoanArbitrage,
  simulateLiquidation,
  simulateMevSandwich,
  simulateStableSwap,
  stableSwapD,
  standardImpermanentLoss,
  timeInRangeFraction,
  v3CapitalEfficiency,
  v3LiquidityForDeposit,
  v3PositionAt,
} from '../src/features/sim/defiModelsService.ts';
import { DEFI_FAQ, DEFI_MODULES, DEFI_QUIZZES } from '../src/features/sim/defi/defiLabContent.ts';

const ROOT = process.cwd();
const close = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) <= eps, `${a} ≉ ${b}`);

test('AMM v2 swap matches the Uniswap v2 output formula and keeps k growing only by fees', () => {
  const res = simulateAmmV2Swap({ reserveA: 1_000_000, reserveB: 1_000_000, amountInA: 50_000, feePct: 0.3, maxSlippagePct: 0.5 });
  const net = 50_000 * 0.997;
  close(res.amountOutB, (net * 1_000_000) / (1_000_000 + net));
  assert.ok(res.priceImpactPct > 4.5 && res.priceImpactPct < 5, String(res.priceImpactPct));
  assert.ok(res.minReceivedB < res.amountOutB);
  assert.equal(Math.round(res.invariantK), 1_000_000_000_000);
  assert.ok(res.newReserveA * res.newReserveB >= res.invariantK);
});

test('StableSwap: balanced pool has D = x + y and beats x·y=k for stablecoin swaps', () => {
  close(stableSwapD(1_000_000, 1_000_000, 100), 2_000_000, 1e-3);
  const ss = simulateStableSwap({ reserveX: 1e7, reserveY: 1e7, amountIn: 1e6, amp: 200, feePct: 0.04 });
  const cp = simulateAmmV2Swap({ reserveA: 1e7, reserveB: 1e7, amountInA: 1e6, feePct: 0.04 });
  assert.ok(ss.amountOut > cp.amountOutB + 50_000, `${ss.amountOut} vs ${cp.amountOutB}`);
  assert.ok(ss.priceImpactPct < 0.1);
  // A → 1 behaves much more like a constant-product curve.
  const low = simulateStableSwap({ reserveX: 1e7, reserveY: 1e7, amountIn: 1e6, amp: 1, feePct: 0.04 });
  assert.ok(low.amountOut < ss.amountOut);
});

test('Impermanent loss: v2 closed form and exact Uniswap v3 position math', () => {
  close(standardImpermanentLoss(4), -0.2);
  close(standardImpermanentLoss(1), 0);
  // Symmetric range: L3/L2 = 1 / (1 − (Pa/Pb)^(1/4)).
  close(v3CapitalEfficiency(1, 0.8, 1.25), 1 / (1 - Math.pow(0.8 / 1.25, 0.25)), 1e-9);
  // Deposit value is reproduced at the entry price.
  const L = v3LiquidityForDeposit(10_000, 1, 0.8, 1.25);
  close(v3PositionAt(L, 1, 0.8, 1.25).valueUsd, 10_000, 1e-6);
  // Above Pb the position is all USDC; below Pa all token.
  assert.equal(v3PositionAt(L, 2, 0.8, 1.25).tokenUnits, 0);
  assert.equal(v3PositionAt(L, 0.5, 0.8, 1.25).usdc, 0);

  const neg = computeImpermanentLossAndNetReturn({ initialDepositUsd: 10_000, priceChangePct: -50, poolTvlUsd: 2_000_000, dailyVolumeUsd: 600_000, feeTierPct: 0.3, holdingDays: 30 });
  assert.ok(neg.standardIlPct < 0);
  assert.ok(neg.cumulativeFeesUsd > 0);

  const outRange = computeImpermanentLossAndNetReturn({
    initialDepositUsd: 10_000,
    priceChangePct: 120,
    poolTvlUsd: 2_000_000,
    dailyVolumeUsd: 600_000,
    feeTierPct: 0.3,
    holdingDays: 30,
    concentratedMode: true,
    lowerBoundPct: -20,
    upperBoundPct: 40,
  });
  assert.equal(outRange.inRange, false);
  assert.ok(outRange.timeInRangePct > 0 && outRange.timeInRangePct < 100);
  assert.ok(outRange.capitalEfficiencyMultiplier > 1);
  assert.equal(outRange.endTokenUnits, 0);
  // Concentrated liquidity amplifies IL versus v2 for the same move.
  assert.ok(outRange.concentratedIlPct < outRange.standardIlPct);

  close(timeInRangeFraction(1, 0.9, 1.1), 1);
  close(timeInRangeFraction(Math.E ** 2, 1 / Math.E, Math.E), 0.5, 1e-9);

  const curve = lpValueCurve({ depositUsd: 1000, lowerBoundPct: -20, upperBoundPct: 25 });
  for (const c of curve) assert.ok(c.v2 <= c.hodl + 1e-9);
});

test('Kinked rate jumps above the optimal utilization and supply < borrow', () => {
  const below = computeKinkedInterestRate({ utilizationPct: 75 });
  const atKink = computeKinkedInterestRate({ utilizationPct: 80 });
  const above = computeKinkedInterestRate({ utilizationPct: 95 });
  assert.ok(atKink.borrowApyPct > below.borrowApyPct);
  assert.ok(above.borrowApyPct - atKink.borrowApyPct > 40);
  assert.ok(above.supplyApyPct < above.borrowApyPct);
  const custom = computeKinkedInterestRate({ utilizationPct: 90, optimalUtilPct: 90, baseRatePct: 0, slope1Pct: 6, slope2Pct: 40 });
  assert.equal(custom.borrowApyPct, 6);
});

test('Health Factor, liquidation price and Aave-style liquidation', () => {
  const safe = evaluateLendingPosition({ collateralAmount: 10, collateralPriceUsd: 3000, maxLtvPct: 80, liqThresholdPct: 85, borrowAmountUsd: 10_000, supplyApyPct: 4, borrowApyPct: 6, loopCount: 0 });
  assert.equal(safe.riskTier, 'safe');
  assert.ok(safe.healthFactor > 2);
  close(safe.liquidationPriceUsd, 10_000 / (10 * 0.85), 1e-6);

  const liq = evaluateLendingPosition({ collateralAmount: 10, collateralPriceUsd: 1100, maxLtvPct: 80, liqThresholdPct: 85, borrowAmountUsd: 10_000, supplyApyPct: 4, borrowApyPct: 6, loopCount: 0 });
  assert.equal(liq.riskTier, 'liquidatable');
  assert.ok(liq.healthFactor < 1.0);

  const looped = evaluateLendingPosition({ collateralAmount: 10, collateralPriceUsd: 3000, maxLtvPct: 80, liqThresholdPct: 85, borrowAmountUsd: 15_000, supplyApyPct: 4, borrowApyPct: 6, loopCount: 3 });
  const unlooped = evaluateLendingPosition({ collateralAmount: 10, collateralPriceUsd: 3000, maxLtvPct: 80, liqThresholdPct: 85, borrowAmountUsd: 15_000, supplyApyPct: 4, borrowApyPct: 6, loopCount: 0 });
  assert.ok(looped.liquidationPriceUsd > unlooped.liquidationPriceUsd);

  // HF 0.958 ≥ 0.95 → close factor 50%, bonus 5%.
  const l = simulateLiquidation({ collateralUnits: 5, priceUsd: 1500, debtUsd: 6500, liqThresholdPct: 83, liquidationBonusPct: 5 });
  assert.equal(l.steps.length, 1);
  close(l.steps[0].repaidUsd, 3250);
  close(l.totalPenaltyUsd, 162.5);
  assert.ok(l.hfAfter >= 1);
  // Deep under water: collateral runs out and bad debt remains.
  const bad = simulateLiquidation({ collateralUnits: 1, priceUsd: 1000, debtUsd: 5000, liqThresholdPct: 83 });
  assert.equal(bad.collateralUnitsAfter, 0);
  assert.ok(bad.badDebtUsd > 0);
});

test('Compounding: APY above APR, gas changes the optimal frequency', () => {
  const comp = computeCompoundingMetrics({ principal: 10_000, aprPct: 12, compoundsPerYear: 12, gasFeePerHarvest: 0, durationDays: 365 });
  close(comp.apyPct, 12.68, 0.01);
  assert.equal(comp.optimalFrequencyLabel, 'daily');
  const pricey = computeCompoundingMetrics({ principal: 2_000, aprPct: 12, compoundsPerYear: 365, gasFeePerHarvest: 5, durationDays: 365 });
  assert.notEqual(pricey.optimalFrequencyLabel, 'daily');
  assert.ok(pricey.netCompoundedReturn < 0);
});

test('MEV sandwich: wide slippage is exploited, private RPC and unprofitable cases are safe', () => {
  const mev = simulateMevSandwich({ poolReserveUsd: 2_000_000, userSwapUsd: 20_000, maxSlippagePct: 3, attackerGasUsd: 12 });
  assert.equal(mev.wasSandwiched, true);
  assert.ok(mev.victimLossUsd > 0);
  // The bot pushes the victim to (about) the minimum output.
  close(mev.victimLossPct, 3, 0.05);
  assert.ok(mev.attackerNetProfitUsd > 0);

  const priv = simulateMevSandwich({ poolReserveUsd: 2_000_000, userSwapUsd: 20_000, maxSlippagePct: 3, privateRpc: true });
  assert.equal(priv.wasSandwiched, false);
  assert.equal(priv.safeReason, 'private');

  const tiny = simulateMevSandwich({ poolReserveUsd: 2_000_000, userSwapUsd: 500, maxSlippagePct: 0.3, attackerGasUsd: 20 });
  assert.equal(tiny.wasSandwiched, false);
});

test('Flash loan arbitrage executes on a wide spread, reverts on a thin one, and has an interior optimum', () => {
  const ok = simulateFlashLoanArbitrage({ loanAmountUsd: 100_000, dexSpreadPct: 1.2 });
  assert.equal(ok.txStatus, 'EXECUTED');
  assert.ok(ok.netProfitUsd > 0);
  close(ok.flashFeeUsd, 50);
  assert.ok(ok.optimalLoanUsd > 0 && ok.optimalProfitUsd >= ok.netProfitUsd);

  const rev = simulateFlashLoanArbitrage({ loanAmountUsd: 100_000, dexSpreadPct: 0.2 });
  assert.equal(rev.txStatus, 'REVERTED');
  assert.ok(rev.netProfitUsd <= 0);
});

test('Five real crisis scenarios replay with liquidations when leverage is high', () => {
  assert.equal(DEFI_CRISIS_SCENARIOS.length, 5);
  const ids = DEFI_CRISIS_SCENARIOS.map((s) => s.id);
  assert.deepEqual(ids, ['black_thursday', 'terra_ust', 'steth_celsius', 'ftx', 'usdc_svb']);
  const usdc = DEFI_CRISIS_SCENARIOS.find((s) => s.id === 'usdc_svb');
  close(Math.min(...usdc.stablePath), 0.87);
  const ust = DEFI_CRISIS_SCENARIOS.find((s) => s.id === 'terra_ust');
  close(Math.min(...ust.stablePath), 0.044);
  for (const s of DEFI_CRISIS_SCENARIOS) {
    assert.equal(s.pricePath[0], 1);
    assert.equal(s.pricePath.length, s.stablePath.length);
    assert.ok(s.titleZh && s.descZh);
  }
  const base = { ethUnits: 5, ethPriceUsd: 3000, liqThresholdPct: 83, liquidationBonusPct: 5, lpDepositUsd: 10_000, lpLowerPct: -25, lpUpperPct: 40, stableHoldingUsd: 5_000 };
  const safe = replayCrisis(DEFI_CRISIS_SCENARIOS[0], { ...base, debtUsd: 3_000 });
  assert.equal(safe.liquidations, 0);
  const risky = replayCrisis(DEFI_CRISIS_SCENARIOS[0], { ...base, debtUsd: 11_000 });
  assert.ok(risky.liquidations > 0);
  assert.ok(risky.penaltyUsd > 0);
  const terra = replayCrisis(ust, { ...base, debtUsd: 0 });
  assert.ok(terra.changePct < -20);
});

test('DeFi Lab content: 6 lessons, trilingual text and quizzes', () => {
  assert.equal(DEFI_MODULES.length, 6);
  const tri = (t) => t && t.vi && t.en && t.zh;
  for (const m of DEFI_MODULES) {
    assert.ok(/^[a-z0-9-]+$/.test(m.slug));
    assert.ok(tri(m.title) && tri(m.summary));
    const quiz = DEFI_QUIZZES[m.id];
    assert.ok(quiz.length >= 3, m.id);
    for (const q of quiz) {
      assert.ok(tri(q.q) && tri(q.why));
      assert.ok(q.correct >= 0 && q.correct < q.options.length);
      for (const o of q.options) assert.ok(tri(o));
    }
  }
  for (const f of DEFI_FAQ) assert.ok(tri(f.q) && tri(f.a));
});

test('DeFi Lab lesson slugs match SSR and sitemap', () => {
  const ssr = fs.readFileSync(path.join(ROOT, 'api/ssr_render.php'), 'utf8');
  const sitemap = fs.readFileSync(path.join(ROOT, 'api/sitemap.php'), 'utf8');
  const block4d = ssr.slice(ssr.indexOf('// 4d. Phòng Thí nghiệm DeFi'), ssr.indexOf('// 4e.'));
  const block = block4d.slice(block4d.indexOf('$dfModules = ['), block4d.indexOf('$dfFaq = ['));
  const ssrSlugs = [...block.matchAll(/^\s+'([a-z0-9-]+)' => \['/gm)].map((m) => m[1]);
  assert.deepEqual(ssrSlugs, DEFI_MODULES.map((m) => m.slug));
  for (const m of DEFI_MODULES) assert.ok(sitemap.includes(`'/mo-phong/defi-lab/${m.slug}/'`), m.slug);
});

test('DefiLabPage is wired into App.tsx with lessons, staking, live data and AI advisor', () => {
  const app = fs.readFileSync(path.join(ROOT, 'src/App.tsx'), 'utf8');
  assert.match(app, /DefiLabPage/);
  assert.match(app, /path="\/mo-phong\/defi-lab\/\*"/);

  const page = fs.readFileSync(path.join(ROOT, 'src/features/sim/DefiLabPage.tsx'), 'utf8');
  assert.match(page, /callUserAI/);
  assert.match(page, /useDefiLive/);
  assert.match(page, /moduleBySlug/);
  const staking = fs.readFileSync(path.join(ROOT, 'src/features/sim/defi/moduleStaking.tsx'), 'utf8');
  assert.match(staking, /useWalletSession/);
  assert.match(staking, /stakeSandboxDefiPool/);
  // No bare Vietnamese/English ternaries: every string goes through tx() for VI/EN/ZH.
  for (const f of ['DefiLabPage.tsx', 'defi/modulesAmm.tsx', 'defi/moduleLending.tsx', 'defi/moduleStaking.tsx', 'defi/modulesRisk.tsx']) {
    const src = fs.readFileSync(path.join(ROOT, 'src/features/sim', f), 'utf8');
    assert.doesNotMatch(src, /isEn \?/, f);
  }
});
