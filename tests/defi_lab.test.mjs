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
  simulateAmmV2Swap,
  simulateFlashLoanArbitrage,
  simulateMevSandwich,
} from '../src/features/sim/defiModelsService.ts';

const ROOT = process.cwd();

test('AMM v2 swap preserves constant product invariant and computes positive price impact', () => {
  const res = simulateAmmV2Swap({
    reserveA: 1_000_000,
    reserveB: 1_000_000,
    amountInA: 50_000,
    feePct: 0.3,
    maxSlippagePct: 0.5,
  });
  assert.ok(res.amountOutB > 0);
  assert.ok(res.amountOutB < 50_000);
  assert.ok(res.priceImpactPct > 0);
  assert.ok(res.minReceivedB < res.amountOutB);
  assert.equal(Math.round(res.invariantK), 1_000_000_000_000);
});

test('Impermanent Loss handles negative price shocks and Concentrated Liquidity v3 range', () => {
  const neg = computeImpermanentLossAndNetReturn({
    initialDepositUsd: 10_000,
    priceChangePct: -50,
    poolTvlUsd: 2_000_000,
    dailyVolumeUsd: 600_000,
    feeTierPct: 0.3,
    holdingDays: 30,
  });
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
  assert.equal(outRange.estimatedFeeAprPct, 0);
  assert.ok(outRange.capitalEfficiencyMultiplier > 1);
});

test('Kinked Interest Rate jumps sharply above 80% optimal utilization', () => {
  const below = computeKinkedInterestRate({ utilizationPct: 75 });
  const atKink = computeKinkedInterestRate({ utilizationPct: 80 });
  const above = computeKinkedInterestRate({ utilizationPct: 95 });
  assert.ok(atKink.borrowApyPct > below.borrowApyPct);
  assert.ok(above.borrowApyPct - atKink.borrowApyPct > 40);
  assert.ok(above.supplyApyPct < above.borrowApyPct);
});

test('Lending Health Factor detects liquidatable position when HF < 1.0 and scales with loops', () => {
  const safe = evaluateLendingPosition({
    collateralAmount: 10,
    collateralPriceUsd: 3000,
    maxLtvPct: 80,
    liqThresholdPct: 85,
    borrowAmountUsd: 10_000,
    supplyApyPct: 4,
    borrowApyPct: 6,
    loopCount: 0,
  });
  assert.equal(safe.riskTier, 'safe');
  assert.ok(safe.healthFactor > 2);

  const liq = evaluateLendingPosition({
    collateralAmount: 10,
    collateralPriceUsd: 1100,
    maxLtvPct: 80,
    liqThresholdPct: 85,
    borrowAmountUsd: 10_000,
    supplyApyPct: 4,
    borrowApyPct: 6,
    loopCount: 0,
  });
  assert.equal(liq.riskTier, 'liquidatable');
  assert.ok(liq.healthFactor < 1.0);
});

test('Compounding, MEV Sandwich, Flash Loan, and Crisis Scenarios behave as expected', () => {
  const comp = computeCompoundingMetrics({
    principal: 10_000,
    aprPct: 12,
    compoundsPerYear: 52,
    gasFeePerHarvest: 5,
    durationDays: 365,
  });
  assert.ok(comp.apyPct > comp.aprPct);
  assert.ok(['daily', 'weekly', 'monthly', 'quarterly'].includes(comp.optimalFrequencyLabel));

  const mev = simulateMevSandwich({
    poolReserveUsd: 1_000_000,
    userSwapUsd: 20_000,
    maxSlippagePct: 3.5,
  });
  assert.equal(mev.wasSandwiched, true);
  assert.ok(mev.victimLossUsd > 0);

  const flashExec = simulateFlashLoanArbitrage({ loanAmountUsd: 100_000, dexSpreadPct: 1.2 });
  assert.equal(flashExec.txStatus, 'EXECUTED');
  assert.ok(flashExec.netProfitUsd > 0);

  const flashRevert = simulateFlashLoanArbitrage({ loanAmountUsd: 100_000, dexSpreadPct: 0.2 });
  assert.equal(flashRevert.txStatus, 'REVERTED');
  assert.ok(flashRevert.netProfitUsd <= 0);

  assert.equal(DEFI_CRISIS_SCENARIOS.length, 5);
});

test('DefiLabPage is wired into App.tsx, SimSidebarLayout, and Dual-Mode staking', () => {
  const app = fs.readFileSync(path.join(ROOT, 'src/App.tsx'), 'utf8');
  assert.match(app, /DefiLabPage/);
  assert.match(app, /path="\/mo-phong\/defi-lab\/\*"/);

  const page = fs.readFileSync(path.join(ROOT, 'src/features/sim/DefiLabPage.tsx'), 'utf8');
  assert.match(page, /SimSidebarLayout/);
  assert.match(page, /useWalletSession/);
  assert.match(page, /stakeSandboxDefiPool/);
  assert.match(page, /callUserAI/);
});
