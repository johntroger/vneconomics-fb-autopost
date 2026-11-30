import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  computeAbTestStatistics,
  computeHillResponse,
  computeMarginalRoas,
  computeMultiTouchAttribution,
  computeUnitEconomicsCohort,
  INDUSTRY_PRESETS,
  MARKETING_CHANNELS,
  MARKETING_CRISIS_SCENARIOS,
  optimizeBudgetMarginalRoas,
  runFourWeekCampaignSprint,
  simulateMmmPortfolio,
} from '../src/features/sim/marketingModelsService.ts';

const ROOT = process.cwd();

test('Hill saturation curve exhibits diminishing marginal returns', () => {
  const rLow = computeHillResponse(10, 300, 30, 1.4);
  const rHigh = computeHillResponse(100, 300, 30, 1.4);
  assert.ok(rHigh > rLow);
  assert.ok(rHigh < 300);

  const mLow = computeMarginalRoas(15, 300, 30, 1.4);
  const mHigh = computeMarginalRoas(120, 300, 30, 1.4);
  assert.ok(mLow > mHigh, 'Marginal ROAS must decline past half-saturation point');
});

test('MMM simulation & Marginal ROAS optimizer outperform naive equal split', () => {
  const industry = INDUSTRY_PRESETS[0];
  const crisis = MARKETING_CRISIS_SCENARIOS[0];
  const opt = optimizeBudgetMarginalRoas({
    totalBudgetM: 120,
    industry,
    crisis,
    cogsPct: industry.cogsPct,
    voucherPct: 10,
  });
  assert.ok(opt.optimizedRoas >= opt.baselineRoas);

  const sim = simulateMmmPortfolio({
    totalBudgetM: 120,
    weights: opt.optimalWeights,
    industry,
    crisis,
    cogsPct: industry.cogsPct,
    voucherPct: 10,
  });
  assert.equal(sim.channels.length, MARKETING_CHANNELS.length);
  assert.ok(sim.totalRevenueM > 0);
  assert.ok(sim.totalOrders > 0);
});

test('Unit economics detects POAS profit trap when heavy voucher compresses margin', () => {
  const healthy = computeUnitEconomicsCohort({
    aovVnd: 500_000,
    cogsPct: 35,
    voucherPct: 5,
    monthlyRetentionPct: 35,
    cacVnd: 120_000,
    blendedRoas: 3.5,
    blendedPoas: 1.8,
  });
  assert.equal(healthy.healthTier, 'healthy');
  assert.ok(healthy.ltvCacRatio >= 3);
  assert.equal(healthy.cashflowSeries.length, 13);

  const trap = computeUnitEconomicsCohort({
    aovVnd: 500_000,
    cogsPct: 45,
    voucherPct: 40,
    monthlyRetentionPct: 15,
    cacVnd: 180_000,
    blendedRoas: 3.8,
    blendedPoas: 0.72,
  });
  assert.equal(trap.healthTier, 'danger');
});

test('Statistical A/B test, Shapley MTA, and 4-week Campaign Sprint run accurately', () => {
  const sig = computeAbTestStatistics({
    visitorsA: 10_000,
    visitorsB: 10_000,
    baseCvrPct: 2.5,
    liftRelativePct: 25,
  });
  assert.equal(sig.isSignificant, true);
  assert.ok(sig.pValue < 0.05);
  assert.ok(sig.bayesianWinProbPct > 95);

  const industry = INDUSTRY_PRESETS[0];
  const crisis = MARKETING_CRISIS_SCENARIOS[0];
  const sim = simulateMmmPortfolio({
    totalBudgetM: 120,
    weights: industry.recommendedWeights,
    industry,
    crisis,
    cogsPct: industry.cogsPct,
    voucherPct: 10,
  });
  const mta = computeMultiTouchAttribution(sim);
  const shapleySum = mta.reduce((s, r) => s + r.shapleyPct, 0);
  assert.ok(Math.abs(shapleySum - 100) < 0.5);

  const sprint = runFourWeekCampaignSprint({
    weeklyBudgetM: 30,
    weights: industry.recommendedWeights,
    industry,
    crisis,
    cogsPct: industry.cogsPct,
    voucherPct: 10,
    monthlyRetentionPct: industry.defaultRetentionPct,
  });
  assert.equal(sprint.weeks.length, 4);
  assert.ok(sprint.totalRevenueM > 0);
  assert.equal(MARKETING_CRISIS_SCENARIOS.length, 7);
});

test('MarketingSimPage is wired into App.tsx, sitemap.php, and ssr_render.php', () => {
  const app = fs.readFileSync(path.join(ROOT, 'src/App.tsx'), 'utf8');
  assert.match(app, /MarketingSimPage/);
  assert.match(app, /path="\/mo-phong\/marketing-sim\/\*"/);

  const sitemap = fs.readFileSync(path.join(ROOT, 'api/sitemap.php'), 'utf8');
  assert.match(sitemap, /\/mo-phong\/marketing-sim\//);

  const ssr = fs.readFileSync(path.join(ROOT, 'api/ssr_render.php'), 'utf8');
  assert.match(ssr, /marketing-sim/);
});
