import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {
  allocateBudget,
  bestResponseBid,
  cohortMatrix,
  fitMmm,
  fitSbg,
  ltvSbg,
  markovAttribution,
  parseOrdersCsv,
  peekingSimulation,
  poasAt,
  qiniCurve,
  rfm,
  ruleAttribution,
  runAuction,
  sampleSizePerArm,
  shapleyAttribution,
  shareError,
  simulateCohorts,
  simulateJourneys,
  simulateMmmData,
  steadyResponse,
  srmTest,
  toShares,
  trueIncremental,
  twoPropTest,
  unitEconomics,
} from '../src/features/sim/marketing/mkModels.ts';
import { DEFAULT_JOURNEY_CHANNELS, hillFromFeed, MMM_TRUTH, PLATFORM_PRESETS, syntheticHillstrom } from '../src/features/sim/marketing/mkData.ts';
import { MK_FAQ, MK_MODULES, MK_QUIZZES } from '../src/features/sim/marketing/mkContent.ts';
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

const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

test('Marketing Lab is wired into App.tsx, feed, sitemap, SSR and llms.txt with matching lesson slugs', () => {
  const app = read('src/App.tsx');
  assert.match(app, /MarketingSimPage/);
  assert.match(app, /path="\/mo-phong\/marketing-sim\/\*"/);
  const feed = read('api/market_feed.php');
  assert.match(feed, /'marketing_lab'/);
  assert.match(feed, /core\/marketing_lab\.php/);
  const sitemap = read('api/sitemap.php');
  const ssr = read('api/ssr_render.php');
  assert.match(sitemap, /\/mo-phong\/marketing-sim\//);
  for (const m of MK_MODULES) {
    assert.ok(sitemap.includes(`'/mo-phong/marketing-sim/${m.slug}/'`), `sitemap missing ${m.slug}`);
    assert.ok(ssr.includes(`'${m.slug}' => [`), `ssr missing ${m.slug}`);
  }
  assert.match(read('api/llms.php'), /\/mo-phong\/marketing-sim\//);
});

test('Content: 8 lessons with unique slugs, 3 quiz items each, FAQ in three languages', () => {
  assert.equal(MK_MODULES.length, 8);
  assert.equal(new Set(MK_MODULES.map((m) => m.slug)).size, 8);
  MK_MODULES.forEach((m) => {
    assert.equal(MK_QUIZZES[m.id].length, 3);
    MK_QUIZZES[m.id].forEach((q) => {
      assert.ok(q.correct >= 0 && q.correct < q.options.length);
      for (const l of ['vi', 'en', 'zh']) assert.ok(q.q[l] && q.why[l]);
    });
  });
  MK_FAQ.forEach((f) => ['vi', 'en', 'zh'].forEach((l) => assert.ok(f.q[l] && f.a[l])));
});

test('Unit economics: fees, break-even ROAS and POAS on a marketplace order', () => {
  const shopee = PLATFORM_PRESETS.find((p) => p.id === 'shopee');
  const u = unitEconomics({
    priceVnd: 300_000,
    discountPct: 0,
    cogsVnd: 120_000,
    packagingVnd: 5_000,
    returnRatePct: 0,
    fees: { fixedPct: shopee.fixedPct, transactionPct: shopee.transactionPct, serviceXtraPct: 0, affiliatePct: 0, perOrderVnd: shopee.perOrderVnd },
  });
  assert.equal(u.feeVnd, 300_000 * 0.16 + 3000);
  assert.equal(u.contributionVnd, 300_000 - 120_000 - 51_000 - 5_000);
  assert.ok(Math.abs(u.breakEvenRoas - 300_000 / 124_000) < 1e-9);
  assert.ok(Math.abs(poasAt(u.breakEvenRoas, u) - 1) < 1e-9);
  const withReturns = unitEconomics({ priceVnd: 300_000, discountPct: 0, cogsVnd: 120_000, packagingVnd: 5_000, returnRatePct: 15, fees: { fixedPct: 10, transactionPct: 6, serviceXtraPct: 0, affiliatePct: 0, perOrderVnd: 3000 } });
  assert.ok(withReturns.breakEvenRoas > u.breakEvenRoas);
  PLATFORM_PRESETS.forEach((p) => assert.ok(p.fixedPct >= p.fixedRange[0] && p.fixedPct <= p.fixedRange[1]));
});

test('GSP auction: price never exceeds the bid, VCG ≤ GSP, truthful bidding is not a best response', () => {
  const bidders = [
    { id: 'me', bid: 9000, quality: 7, value: 9000 },
    { id: 'a', bid: 8000, quality: 8, value: 8000 },
    { id: 'b', bid: 6000, quality: 6, value: 6000 },
    { id: 'c', bid: 4000, quality: 9, value: 4000 },
  ];
  const ctr = [0.08, 0.05, 0.03];
  const res = runAuction(bidders, ctr, 10_000, 500, 100);
  res.rows.filter((r) => r.slot >= 0).forEach((r) => {
    const b = bidders.find((x) => x.id === r.id);
    assert.ok(r.gspCpc <= b.bid + 1e-9);
    assert.ok(r.vcgCpc <= r.gspCpc + 1e-6);
  });
  assert.ok(res.revenueVcg <= res.revenueGsp + 1e-6);
  const br = bestResponseBid(bidders, 'me', ctr, 10_000, 500, 100);
  assert.ok(br.bid < 9000, 'best response should shade below value');
});

test('A/B statistics: z-test, SRM, sample size and the cost of peeking', () => {
  const t = twoPropTest({ n: 10_000, x: 250 }, { n: 10_000, x: 320 });
  assert.ok(t.pValue < 0.01);
  const flat = twoPropTest({ n: 10_000, x: 250 }, { n: 10_000, x: 252 });
  assert.ok(flat.pValue > 0.5);
  assert.ok(srmTest(50_000, 50_000).pValue > 0.9);
  assert.ok(srmTest(50_800, 49_200).pValue < 0.001);
  const n = sampleSizePerArm(0.03, 0.1);
  assert.ok(n > 45_000 && n < 60_000, `n=${n}`);
  const peek = peekingSimulation({ pA: 0.05, pB: 0.05, perDay: 500, days: 20, zCrit: 1.96, runs: 300, seed: 7 });
  assert.ok(peek.anyPeek > 0.12, 'peeking every day inflates false positives well above 5%');
  assert.ok(peek.endOnly < 0.1);
});

test('Uplift: Hillstrom-shaped cells aggregate, and the honest Qini is computed on the held-out fold', () => {
  const data = syntheticHillstrom();
  assert.ok(data.cells.length > 100);
  const q = qiniCurve(data.cells, 2, ['history', 'newbie'], 'visit', 'uplift');
  assert.ok(q.curve.length > 2);
  assert.equal(q.curve[0][0], 0);
  assert.ok(Math.abs(q.curve[q.curve.length - 1][0] - 100) < 1e-6);
  assert.equal(hillFromFeed([[0, 0, 0, 0, 0, 0, 0, 0, 10, 1, 0, 0, 0]]), null, 'too few rows must fall back to simulated data');
});

test('MMM: adstock + Hill fit recovers contributions; the allocator beats an equal split on S-shaped curves', () => {
  const data = simulateMmmData({ weeks: 156, noisePct: 3, collinear: 0, eventLift: 0.25, seed: 11, truth: MMM_TRUTH });
  const fit = fitMmm(data, { includeEvent: true, lambda: 0.5 });
  assert.ok(fit.r2 > 0.8, `r2=${fit.r2}`);
  for (const c of fit.channels) {
    const est = c.contrib.reduce((s, v) => s + v, 0);
    const truth = data.trueContrib[c.id].reduce((s, v) => s + v, 0);
    assert.ok(est / truth > 0.5 && est / truth < 1.8, `${c.id} ratio ${est / truth}`);
  }
  for (const budget of [100, 200, 400, 800]) {
    const alloc = allocateBudget(MMM_TRUTH, budget);
    const total = Object.values(alloc.alloc).reduce((s, v) => s + v, 0);
    assert.ok(Math.abs(total - budget) < 1e-6);
    const equal = MMM_TRUTH.reduce((s, c) => s + steadyResponse(budget / MMM_TRUTH.length, c.decay, c.half, c.beta), 0);
    assert.ok(alloc.sales >= equal - 1e-9, `budget ${budget}: ${alloc.sales} < equal split ${equal}`);
  }
});

test('Attribution: shares sum to 100%, last-click is further from the truth than Shapley', () => {
  const ch = DEFAULT_JOURNEY_CHANNELS;
  const ids = ch.map((c) => c.id);
  const journeys = simulateJourneys(ch, 40_000, 0.01, 5);
  const truth = toShares(trueIncremental(ch, journeys, 0.01));
  const last = toShares(ruleAttribution(journeys, ids, 'last'));
  const shap = toShares(shapleyAttribution(journeys, ids));
  const mk = toShares(markovAttribution(journeys, ids).credit);
  for (const s of [truth, last, shap, mk]) assert.ok(Math.abs(Object.values(s).reduce((a, b) => a + b, 0) - 1) < 1e-6 || Math.abs(Object.values(s).reduce((a, b) => a + b, 0) - 100) < 1e-6);
  assert.ok(shareError(shap, truth) < shareError(last, truth));
});

test('Cohorts: sBG fit recovers churn heterogeneity; CSV parser builds cohort matrix and RFM', () => {
  const cohorts = simulateCohorts({ a: 0.7, b: 2.5, sizes: Array(12).fill(2000), months: 12, seed: 3 });
  const f = fitSbg(cohorts);
  assert.ok(f.a > 0.35 && f.a < 1.4, `a=${f.a}`);
  assert.ok(f.b > 1.2 && f.b < 5, `b=${f.b}`);
  assert.ok(ltvSbg(100_000, f.a, f.b) > 100_000);
  const csv = ['customer_id,order_date,amount', 'A,2026-01-05,200000', 'A,2026-02-10,150000', 'B,2026-01-20,90000', 'C,2026-02-03,300000', 'C,2026-03-03,120000', 'bad,row'].join('\n');
  const parsed = parseOrdersCsv(csv);
  assert.equal(parsed.rows.length, 5);
  assert.equal(parsed.skipped, 1);
  const cm = cohortMatrix(parsed.rows);
  assert.deepEqual(cm.labels, ['01/2026', '02/2026', '03/2026']);
  assert.deepEqual(cm.sizes, [2, 1, 0]);
  assert.deepEqual(cm.matrix[0], [2, 1, 0]);
  const r = rfm(parsed.rows);
  assert.equal(r.customers, 3);
});

function php(code) {
  const file = path.join(os.tmpdir(), `mk-lab-${process.pid}-${Math.random().toString(36).slice(2)}.php`);
  fs.writeFileSync(file, `<?php\nrequire '${path.join(ROOT, 'api/core/marketing_lab.php').replace(/\\/g, '/')}';\n${code}`);
  try {
    return JSON.parse(execFileSync('php', [file], { encoding: 'utf8' }));
  } finally {
    fs.unlinkSync(file);
  }
}

test('PHP: Hillstrom CSV parser buckets rows into compact cells and rejects short files', () => {
  try {
    execFileSync('php', ['-v']);
  } catch {
    return;
  }
  const r = php(`
$lines = ['recency,history_segment,history,mens,womens,zip_code,newbie,channel,segment,visit,conversion,spend'];
$segs = ['Mens E-Mail', 'Womens E-Mail', 'No E-Mail'];
for ($i = 0; $i < 64000; $i++) {
  $lines[] = implode(',', [($i % 12) + 1, '"2) $100 - $200"', 150.5, $i % 2, 1 - $i % 2, ['Urban', 'Surburban', 'Rural'][$i % 3], $i % 2, ['Phone', 'Web', 'Multichannel'][$i % 3], $segs[$i % 3], $i % 7 === 0 ? 1 : 0, $i % 70 === 0 ? 1 : 0, $i % 70 === 0 ? 99.5 : 0]);
}
$parsed = vneMkParseHillstrom(implode("\\n", $lines));
$cells = $parsed['cells'];
$n = 0; $conv = 0;
foreach ($cells as $c) { $n += $c[8]; $conv += $c[10]; }
echo json_encode(['cells' => count($cells), 'n' => $n, 'conv' => $conv, 'width' => count($cells[0]), 'rows' => $parsed['rows'], 'short' => vneMkParseHillstrom("recency,history\\n1,2")]);
`);
  assert.equal(r.n, 64000);
  assert.equal(r.rows, 64000);
  assert.equal(r.width, 13);
  assert.ok(r.cells > 10);
  assert.equal(r.conv, Math.ceil(64000 / 70));
  assert.equal(r.short, null);
});
