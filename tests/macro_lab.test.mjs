import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {
  ASSET_KEYS,
  cleanFeedSeries,
  FALLBACK_YEARS,
  levelsFromFallback,
  levelsFromFeed,
  normalizeWeights,
  returnsMatrix,
  sliceLevels,
  vecToWeights,
  weightsToVec,
} from '../src/features/sim/macro/macroData.ts';
import {
  backtestPortfolio,
  backtestVar,
  correlationMatrix,
  covarianceMatrix,
  cumulative,
  efficientFrontier,
  equalRiskContributionWeights,
  inverseVolWeights,
  kellyFraction,
  kupiecTest,
  maxDrawdown,
  maxSharpePoint,
  minVarianceWeights,
  monteCarloWealth,
  normCdf,
  normInv,
  portfolioReturns,
  portfolioStats,
  projectSimplex,
  riskContributions,
  valueAtRisk,
} from '../src/features/sim/macro/macroModels.ts';
import { analyse, conservativeMu, windowOptions } from '../src/features/sim/macro/macroAnalysis.ts';
import { FACTOR_BETAS, HISTORICAL_EPISODES, HYPO_SCENARIOS, MACRO_FAQ, MACRO_MODULES, MACRO_QUIZZES } from '../src/features/sim/macro/macroContent.ts';

const ROOT = process.cwd();
const close = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) <= eps, `${a} ≉ ${b}`);

/** Chuỗi giá tháng tổng hợp, có tương quan, dùng thay cho dữ liệu mạng. */
function syntheticFeed(months = 120, missingBtcMonths = 8) {
  const out = { months: [], series: { vn: [], us: [], goldUsd: [], btcUsd: [], usdVnd: [] } };
  let vn = 600, us = 2000, gold = 1200, btc = 400, fx = 21000;
  let seed = 42;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296 - 0.5;
  };
  for (let i = 0; i < months; i++) {
    const y = 2014 + Math.floor(i / 12);
    const m = String((i % 12) + 1).padStart(2, '0');
    out.months.push(`${y}-${m}`);
    const common = rnd();
    vn *= 1 + 0.008 + 0.06 * (0.6 * common + 0.4 * rnd());
    us *= 1 + 0.008 + 0.04 * (0.5 * common + 0.5 * rnd());
    gold *= 1 + 0.005 + 0.04 * rnd();
    btc *= 1 + 0.04 + 0.25 * (0.4 * common + 0.6 * rnd());
    fx *= 1 + 0.002 + 0.006 * rnd();
    out.series.vn.push(vn);
    out.series.us.push(us);
    out.series.goldUsd.push(gold);
    out.series.btcUsd.push(i < missingBtcMonths ? null : btc);
    out.series.usdVnd.push(fx);
  }
  return out;
}

test('fallback year table: monotone years, VND conversion, deposit index accrues', () => {
  for (let i = 1; i < FALLBACK_YEARS.length; i++) assert.equal(FALLBACK_YEARS[i].year, FALLBACK_YEARS[i - 1].year + 1);
  const l = levelsFromFallback();
  assert.equal(l.ppy, 1);
  assert.equal(l.labels.length, FALLBACK_YEARS.length);
  const r = FALLBACK_YEARS.find((y) => y.year === 2025);
  const i = l.labels.indexOf('2025');
  close(l.levels.gold[i], r.goldUsd * r.usdVnd, 1e-3);
  // 2022: VN-Index −32,8%, USD/VND +3,8% (Vietcombank).
  const R = returnsMatrix(l);
  const row = R[l.labels.indexOf('2022') - 1];
  close(row[ASSET_KEYS.indexOf('vn')], 1007.09 / 1498.28 - 1, 1e-9);
  close(row[ASSET_KEYS.indexOf('dep')], 0.072, 1e-9);
});

test('feed cleaning: drops implausible USD/VND points and fills short gaps', () => {
  assert.deepEqual(cleanFeedSeries([null, 25000, 3210, 2.27, null, 25100, null, null, null], [15000, 45000]), [null, 25000, 25000, 25000, null, 25100, 25100, 25100, null]);
  const feed = syntheticFeed(60, 0);
  feed.series.usdVnd[30] = 3210;
  feed.series.goldUsd[59] = null;
  const l = levelsFromFeed(feed);
  assert.equal(l.labels.length, 60); // không bị cắt đôi, tháng cuối vẫn giữ
  assert.equal(l.levels.usd[30], feed.series.usdVnd[29]);
  assert.ok(Math.max(...returnsMatrix(l).map((r) => Math.abs(r[ASSET_KEYS.indexOf('usd')]))) < 0.2);
});

test('monthly feed: keeps the longest complete run, converts to VND, slices windows', () => {
  const feed = syntheticFeed(120, 8);
  const l = levelsFromFeed(feed);
  assert.ok(l);
  assert.equal(l.ppy, 12);
  assert.equal(l.labels[0], '2014-09'); // 8 tháng đầu thiếu BTC bị bỏ
  assert.equal(l.labels.length, 112);
  close(l.levels.btc[0], feed.series.btcUsd[8] * feed.series.usdVnd[8], 1e-6);
  assert.equal(levelsFromFeed({ months: ['2024-01'], series: { vn: [1], us: [1], goldUsd: [1], btcUsd: [1], usdVnd: [1] } }), null);
  const s = sliceLevels(l, 5);
  assert.equal(s.labels.length, 61);
  assert.deepEqual(windowOptions(l), [3, 5, 0]);
  assert.deepEqual(windowOptions(levelsFromFallback()), [5, 10, 0]);
});

test('weights helpers round to exactly 100', () => {
  const w = vecToWeights([0.333, 0.333, 0.334, 0, 0, 0]);
  assert.equal(ASSET_KEYS.reduce((s, k) => s + w[k], 0), 100);
  const n = normalizeWeights({ vn: 30, us: 30, gold: 0, btc: 0, usd: 0, dep: 0 });
  close(n.vn, 50);
  close(weightsToVec({ vn: 0, us: 0, gold: 0, btc: 0, usd: 0, dep: 0 }).reduce((a, b) => a + b, 0), 1);
});

test('covariance, correlation and portfolio variance match hand calculation', () => {
  const R = [
    [0.1, 0.02],
    [-0.05, 0.01],
    [0.03, -0.01],
    [0.08, 0.03],
  ];
  const C = covarianceMatrix(R);
  const mx = (0.1 - 0.05 + 0.03 + 0.08) / 4;
  const varx = [0.1, -0.05, 0.03, 0.08].reduce((s, x) => s + (x - mx) ** 2, 0) / 3;
  close(C[0][0], varx, 1e-12);
  close(C[0][1], C[1][0], 1e-15);
  const corr = correlationMatrix(C);
  close(corr[0][0], 1);
  assert.ok(Math.abs(corr[0][1]) <= 1);
  const w = [0.6, 0.4];
  const st = portfolioStats(w, [0.01, 0.005], C, 12, 0.05);
  close(st.vol, Math.sqrt((0.36 * C[0][0] + 0.16 * C[1][1] + 2 * 0.24 * C[0][1]) * 12), 1e-12);
  assert.ok(st.vol <= st.volNoDiversification + 1e-12);
});

test('simplex projection and long-only optimiser stay feasible', () => {
  const p = projectSimplex([0.5, 1.2, -0.3]);
  close(p.reduce((a, b) => a + b, 0), 1, 1e-12);
  assert.ok(p.every((x) => x >= 0));
  const l = levelsFromFeed(syntheticFeed());
  const a = analyse(l, 0);
  const mv = minVarianceWeights(a.cov);
  close(mv.reduce((s, x) => s + x, 0), 1, 1e-9);
  const mvVol = portfolioStats(mv, a.mu, a.cov, a.ppy, a.rfAnn).vol;
  // Không danh mục ngẫu nhiên nào có rủi ro thấp hơn danh mục rủi ro thấp nhất.
  for (let t = 0; t < 200; t++) {
    const raw = ASSET_KEYS.map(() => Math.random());
    const s = raw.reduce((x, y) => x + y, 0);
    assert.ok(portfolioStats(raw.map((x) => x / s), a.mu, a.cov, a.ppy, a.rfAnn).vol >= mvVol - 1e-6);
  }
});

test('efficient frontier rises with risk; max-Sharpe beats every frontier point', () => {
  const a = analyse(levelsFromFeed(syntheticFeed()), 0);
  const f = efficientFrontier(a.mu, a.cov, a.ppy, a.rfAnn);
  assert.ok(f.length >= 5);
  for (let i = 1; i < f.length; i++) {
    assert.ok(f[i].vol > f[i - 1].vol);
    assert.ok(f[i].ret >= f[i - 1].ret - 1e-6);
  }
  const ms = maxSharpePoint(f);
  for (const p of f) assert.ok(ms.sharpe >= p.sharpe - 1e-12);
  // Mặt nạ bỏ Bitcoin thì tỷ trọng BTC bằng 0.
  const mask = ASSET_KEYS.map((k) => k !== 'btc');
  for (const p of efficientFrontier(a.mu, a.cov, a.ppy, a.rfAnn, mask)) assert.ok(p.w[ASSET_KEYS.indexOf('btc')] < 1e-9);
  // Kỳ vọng thận trọng không vượt trần 15%/năm.
  for (const m of conservativeMu(a)) assert.ok(m * a.ppy <= 0.15 + 1e-12);
});

test('risk contributions sum to 100% and ERC equalises them', () => {
  const C = [
    [0.04, 0.006, 0.002],
    [0.006, 0.09, -0.003],
    [0.002, -0.003, 0.01],
  ];
  const rc = riskContributions([0.5, 0.3, 0.2], C);
  close(rc.reduce((a, b) => a + b, 0), 100, 1e-9);
  const erc = equalRiskContributionWeights(C);
  const r = riskContributions(erc, C);
  for (const x of r) close(x, 100 / 3, 1e-4);
  const iv = inverseVolWeights(C);
  close(iv[0] / iv[2], 0.1 / 0.2, 1e-12);
});

test('Kelly: f* = (μ − r)/σ² and growth peaks there', () => {
  const k = kellyFraction(0.12, 0.2, 0.05);
  close(k.full, 0.07 / 0.04);
  close(k.half, k.full / 2);
  assert.ok(k.growthAt(k.full) > k.growthAt(k.full * 0.8));
  assert.ok(k.growthAt(k.full) > k.growthAt(k.full * 1.2));
  close(k.growthAt(k.half) - 0.05, 0.75 * (k.growthAt(k.full) - 0.05), 1e-12);
  assert.equal(kellyFraction(0.03, 0.2, 0.05).full, 0);
});

test('normal quantile, VaR formulas and Kupiec match textbook values', () => {
  close(normInv(0.05), -1.6448536, 1e-6);
  close(normInv(0.01), -2.3263479, 1e-6);
  close(normCdf(1.96), 0.9750021, 1e-6);
  const rets = Array.from({ length: 2000 }, (_, i) => normInv((i + 0.5) / 2000) * 0.05 + 0.01);
  const v = valueAtRisk(rets, 0.95);
  close(v.varParam, 1.6448536 * 0.05 - 0.01, 2e-4);
  close(v.varHist, v.varParam, 2e-3);
  close(v.varCornishFisher, v.varParam, 2e-3);
  assert.ok(v.cvarParam > v.varParam && v.cvarHist > v.varHist);
  // Kupiec: 12 lần vượt trong 120 kỳ ở p = 5% → LR ≈ 4.957, p ≈ 0.026.
  const k = kupiecTest(120, 12, 0.05);
  close(k.lr, 4.957, 1e-3);
  assert.equal(k.pass, false);
  assert.equal(kupiecTest(120, 6, 0.05).pass, true);
  const bt = backtestVar(rets.slice(0, 200), 0.95, 50, 'hist');
  assert.equal(bt.T, 150);
});

test('Monte Carlo: reproducible per seed, ordered percentiles, deterministic when σ≈0', () => {
  const rets = Array.from({ length: 120 }, (_, i) => 0.008 + 0.03 * Math.sin(i));
  const base = { periodRets: rets, ppy: 12, capital: 1e8, monthly: 1e6, years: 10, paths: 500, seed: 3, method: 'bootstrap', inflation: 0, goal: 5e8 };
  const a = monteCarloWealth(base);
  const b = monteCarloWealth(base);
  assert.deepEqual(a.bands, b.bands);
  for (const band of a.bands) assert.ok(band.p5 <= band.p25 && band.p25 <= band.p50 && band.p50 <= band.p75 && band.p75 <= band.p95);
  assert.equal(a.bands.length, 11);
  const flat = monteCarloWealth({ ...base, periodRets: new Array(120).fill(0.01), monthly: 0, method: 'normal' });
  close(flat.bands[10].p50, 1e8 * Math.pow(1.01, 120), 1);
  const real = monteCarloWealth({ ...base, periodRets: new Array(120).fill(0.01), monthly: 0, method: 'normal', inflation: 0.035 });
  close(real.bands[10].p50, (1e8 * Math.pow(1.01, 120)) / Math.pow(1.035, 10), 10);
});

test('backtest: monthly rebalancing without cost equals compounding the fixed-weight returns', () => {
  const a = analyse(levelsFromFeed(syntheticFeed()), 0);
  const w = weightsToVec({ vn: 30, us: 20, gold: 20, btc: 10, usd: 10, dep: 10 });
  const bt = backtestPortfolio(a.R, w, 12, 'monthly', a.rfAnn, { costPct: 0 });
  const path = cumulative(portfolioReturns(a.R, w));
  close(bt.equity[bt.equity.length - 1], path[path.length - 1], 1e-9);
  close(bt.maxDd, maxDrawdown(path).mdd, 1e-9);
  // Mua rồi để yên = trung bình có trọng số của từng tài sản.
  const hold = backtestPortfolio(a.R, w, 12, 'none', a.rfAnn);
  const direct = w.reduce((s, wi, j) => s + wi * cumulative(a.R.map((r) => r[j]))[a.R.length], 0);
  close(hold.equity[hold.equity.length - 1], direct, 1e-9);
  assert.equal(hold.rebalances, 0);
  const costly = backtestPortfolio(a.R, w, 12, 'monthly', a.rfAnn, { costPct: 0.01 });
  assert.ok(costly.equity[costly.equity.length - 1] < bt.equity[bt.equity.length - 1]);
});

test('content: 7 lessons, 3 trilingual quiz questions each, episodes and scenarios complete', () => {
  assert.equal(MACRO_MODULES.length, 7);
  assert.equal(new Set(MACRO_MODULES.map((m) => m.slug)).size, 7);
  const tri = (t) => ['vi', 'en', 'zh'].every((k) => typeof t[k] === 'string' && t[k].trim().length > 0);
  for (const m of MACRO_MODULES) {
    assert.ok(tri(m.title) && tri(m.summary), m.id);
    const qs = MACRO_QUIZZES[m.id];
    assert.equal(qs.length, 3, m.id);
    for (const q of qs) {
      assert.ok(tri(q.q) && tri(q.why) && q.options.every(tri));
      assert.ok(q.correct >= 0 && q.correct < q.options.length);
    }
  }
  for (const f of MACRO_FAQ) assert.ok(tri(f.q) && tri(f.a));
  for (const ep of HISTORICAL_EPISODES) for (const k of ASSET_KEYS) assert.equal(typeof ep.fallback[k], 'number');
  for (const sc of HYPO_SCENARIOS) for (const k of ASSET_KEYS) assert.equal(typeof sc.impacts[k], 'number');
  for (const k of ASSET_KEYS) assert.ok(FACTOR_BETAS[k]);
});

test('Macro Lab lesson slugs match SSR and sitemap; feed is registered; old panel removed', () => {
  const ssr = fs.readFileSync(path.join(ROOT, 'api/ssr_render.php'), 'utf8');
  const sitemap = fs.readFileSync(path.join(ROOT, 'api/sitemap.php'), 'utf8');
  const block = ssr.slice(ssr.indexOf("$segments[1] === 'san-vi-mo'"), ssr.indexOf('// 4e.'));
  for (const m of MACRO_MODULES) {
    assert.ok(block.includes(`'${m.slug}' => [`), `SSR ${m.slug}`);
    assert.ok(sitemap.includes(`'/mo-phong/san-vi-mo/${m.slug}/'`), `sitemap ${m.slug}`);
  }
  const feed = fs.readFileSync(path.join(ROOT, 'api/market_feed.php'), 'utf8');
  assert.match(feed, /\$allowedFeeds = \[.*'macro_lab'/);
  assert.match(feed, /require_once __DIR__ \. '\/core\/macro_lab\.php'/);
  const app = fs.readFileSync(path.join(ROOT, 'src/App.tsx'), 'utf8');
  assert.ok(app.indexOf('/mo-phong/san-vi-mo/*') < app.indexOf('/mo-phong/:labSlug/*'));
  assert.equal(fs.existsSync(path.join(ROOT, 'src/features/sim/MacroLabPanel.tsx')), false);
});

function php(code) {
  const file = path.join(os.tmpdir(), `macro-lab-${process.pid}-${Math.random().toString(36).slice(2)}.php`);
  fs.writeFileSync(file, `<?php\nrequire '${path.join(ROOT, 'api/core/macro_lab.php').replace(/\\/g, '/')}';\n${code}`);
  try {
    return JSON.parse(execFileSync('php', [file], { encoding: 'utf8' }));
  } finally {
    fs.unlinkSync(file);
  }
}

test('PHP: Yahoo monthly bars, VPS daily → month-end, alignment drops the running month', () => {
  try {
    execFileSync('php', ['-v']);
  } catch {
    return;
  }
  const r = php(`
// USDVND=X: nến tháng bắt đầu 23:00 UTC ngày cuối tháng trước (giờ London mùa hè).
$yahoo = json_encode(['chart' => ['result' => [[
  'timestamp' => [gmmktime(23,0,0,5,31,2024), gmmktime(0,0,0,7,1,2024), gmmktime(23,0,0,7,31,2024)],
  'indicators' => ['quote' => [['close' => [25450.5, null, 25300]]]],
]]]]);
$m = vneMacroLabYahooMonthly($yahoo);
$bars = [
  ['t' => gmmktime(2,0,0,1,30,2024), 'c' => 1160], ['t' => gmmktime(2,0,0,1,31,2024), 'c' => 1164.3],
  ['t' => gmmktime(2,0,0,2,29,2024), 'c' => 1252.7], ['t' => gmmktime(2,0,0,3,29,2024), 'c' => 1284.1],
];
$d = vneMacroLabDailyToMonthly($bars);
$al = vneMacroLabAlign(['vn' => $d, 'us' => ['2024-01' => 4845.65, '2024-04' => 5035.69], 'goldUsd' => [], 'btcUsd' => [], 'usdVnd' => $m], '2024-04', '2023-11');
echo json_encode(['m' => $m, 'd' => $d, 'al' => $al, 'complete' => vneMacroLabCompleteMonths($al), 'bad' => vneMacroLabYahooMonthly('not json'), 'clean' => vneMacroLabClean([null, 25000, 3210.0, 2.27, null, 25100, null, null, null], [15000, 45000])]);
`);
  assert.deepEqual(r.m, { '2024-06': 25450.5, '2024-08': 25300 });
  assert.deepEqual(r.d, { '2024-01': 1164.3, '2024-02': 1252.7, '2024-03': 1284.1 });
  assert.deepEqual(r.al.months, ['2024-01', '2024-02', '2024-03']); // bỏ 2023-11/12 trống và tháng 04 đang chạy
  assert.deepEqual(r.al.series.vn, [1164.3, 1252.7, 1284.1]);
  assert.deepEqual(r.al.series.us, [4845.65, 4845.65, 4845.65]); // lấp ≤ 2 tháng trống
  assert.deepEqual(r.clean, [null, 25000, 25000, 25000, null, 25100, 25100, 25100, null]);
  assert.equal(r.complete, 0);
  assert.deepEqual(r.bad, []);
});
