import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import * as M from '../src/features/sim/platform/pfModels.ts';
import { PF_FAQ, PF_MODULES, PF_QUIZZES } from '../src/features/sim/platform/pfContent.ts';
import { MARKETS, RIDE_PRESETS, TAKE_PRESETS, TWO_SIDED_PRESETS } from '../src/features/sim/platform/pfData.ts';
import { buildBlock } from '../scripts/sync-platform-lab-ssr.mjs';

const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} ≉ ${b}`);
const read = (f) => fs.readFileSync(f, 'utf8');

test('platform lab: route, menu, sitemap, llms and SSR stay in sync with pfContent', () => {
  assert.match(read('src/App.tsx'), /path="\/mo-phong\/kinh-te-nen-tang\/\*"/);
  const sitemap = read('api/sitemap.php');
  assert.equal(PF_MODULES.length, 7);
  for (const m of PF_MODULES) assert.equal(sitemap.split(`'/mo-phong/kinh-te-nen-tang/${m.slug}/'`).length, 3, m.slug);
  assert.match(read('api/llms.php'), /kinh-te-nen-tang/);
  assert.ok(read('api/ssr_render.php').includes(buildBlock()), 'chạy lại node scripts/sync-platform-lab-ssr.mjs');
});

test('platform lab: quizzes and FAQ are complete in three languages', () => {
  const full = (t) => ['vi', 'en', 'zh'].every((l) => typeof t[l] === 'string' && t[l].length > 0);
  for (const m of PF_MODULES) {
    assert.ok(full(m.title) && full(m.summary));
    assert.equal(PF_QUIZZES[m.id].length, 3);
    for (const q of PF_QUIZZES[m.id]) assert.ok(q.options[q.correct] && full(q.q) && full(q.why) && q.options.every(full));
  }
  assert.ok(PF_FAQ.every((f) => full(f.q) && full(f.a)));
});

test('network effects: equilibria satisfy fulfilled expectations and critical mass separates the paths', () => {
  const p = { standalone: 10, network: 200, price: 45 };
  const eq = M.networkEquilibria(p);
  near(M.adoptionDemand(eq.critical, p), eq.critical);
  near(M.adoptionDemand(eq.high, p), eq.high);
  assert.equal(eq.maxPrice, 60);
  near(M.adoptionPath(p, eq.critical + 0.02, 200).at(-1), eq.high, 1e-3);
  near(M.adoptionPath(p, eq.critical - 0.02, 200).at(-1), 0, 1e-3);
  assert.equal(M.networkEquilibria({ ...p, price: 61 }).high, null);
  assert.equal(M.networkEquilibria({ ...p, price: 10 }).critical, 0);
});

test('two-sided pricing: Armstrong formula holds, beats a grid search and naive pricing', () => {
  for (const { id, A, B } of TWO_SIDED_PRESETS) {
    const b = M.profitMaxPrices(A, B);
    near(b.p1, A.f - B.a * b.n2 + A.s * b.n1, 1e-6);
    near(b.p2, B.f - A.a * b.n1 + B.s * b.n2, 1e-6);
    let grid = -Infinity;
    for (let p1 = -80; p1 <= 130; p1 += 5) for (let p2 = -80; p2 <= 130; p2 += 5) grid = Math.max(grid, M.twoSidedAt(A, B, p1, p2).profit);
    assert.ok(b.profit >= grid - 1e-6 && b.profit - grid < 1, `${id} ${b.profit} vs ${grid}`);
    assert.ok(b.profit > M.naivePrices(A, B).profit);
    assert.ok(M.welfareMaxPrices(A, B).welfare >= b.welfare);
    near(M.twoSidedAt(A, B, b.p1, b.p2).profit, b.profit, 1e-4);
  }
  const mk = TWO_SIDED_PRESETS[0];
  assert.ok(M.profitMaxPrices(mk.A, mk.B).p1 < mk.A.f, 'người mua trên sàn được dùng dưới giá vốn');
});

test('cold start: a small budget works when focused and fails when spread thin; a big budget works spread', () => {
  const base = { months: 12, buyerShare: 0.5, toolShare: 0 };
  assert.equal(M.simulateLaunch({ ...base, budget: 10, zones: 12 }).tipped, 0);
  assert.ok(M.simulateLaunch({ ...base, budget: 10, zones: 3, months: 9 }).tipped >= 8);
  assert.equal(M.simulateLaunch({ ...base, budget: 40, zones: 12 }).tipped, 12);
});

test('ride-hailing: surge ends the wild goose chase in rain and only hurts trips in a normal hour', () => {
  const mk = (id) => ({ ...RIDE_PRESETS.find((x) => x.id === id).p, fare: 40, commission: 0.25, supplyElasticity: 0.4 });
  const rain = mk('rain');
  const flat = M.rideEquilibrium(rain, 1);
  const best = M.rideCurve(rain).reduce((a, b) => (b.trips > a.trips ? b : a));
  assert.ok(flat.eta > 25 && best.eta < 12 && best.mult > 1.3 && best.trips > flat.trips * 1.5);
  assert.ok(best.driverHourly > flat.driverHourly && best.riderSurplus > flat.riderSurplus);
  const normal = mk('normal');
  assert.ok(M.rideEquilibrium(normal, 2).trips < M.rideEquilibrium(normal, 1).trips);
  for (const s of [flat, best]) near(M.rideCapacity(s.drivers, s.eta), M.rideDemand(rain, s.mult, s.eta), 0.5);
});

test('platform race: tipping index above one separates coexistence from winner-take-all', () => {
  const r = { netBuyer: 3, netSeller: 3, multiBuyer: 0.1, multiSeller: 0.1, edge: 0, start: 0.55, churn: 0.12 };
  assert.ok(M.tippingIndex(r) > 1 && M.racePath(r, 200).at(-1).x > 0.8);
  const shared = { ...r, multiSeller: 0.7 };
  assert.ok(M.tippingIndex(shared) < 1);
  near(M.racePath(shared, 600).at(-1).x, 0.5, 0.01);
  const d = M.armstrongDuopoly({ t1: 60, t2: 60, a1: 40, a2: 40, f1: 20, f2: 20 });
  assert.deepEqual([d.shares, d.p1, d.profit], [true, 40, 20]);
  assert.equal(M.armstrongDuopoly({ t1: 60, t2: 60, a1: 60, a2: 60, f1: 0, f2: 0 }).shares, false);
  assert.equal(M.hhi([50, 30, 20]), 3800);
  for (const m of MARKETS) near(m.rows.reduce((s, x) => s + x.share, 0), 100, 0.01);
});

test('take rate: closed-form optimum without leakage, fee incidence, lower fee for repeat services', () => {
  const p = { demandElasticity: 6, supplyElasticity: 5, repeat: 0, protection: 20, cost: 0 };
  const kk = (5 * 5) / 11;
  near(M.bestTake(p).take, 1 / (1 + kk), 1e-3);
  const o = M.takeRateAt(p, 0.2);
  near(o.sellerNet, o.consumerPrice * 0.8);
  assert.ok(M.takeRateAt({ ...p, supplyElasticity: 1 }, 0.2).sellerBurden > o.sellerBurden);
  const best = Object.fromEntries(TAKE_PRESETS.map((x) => [x.id, M.bestTake(x.p).take]));
  assert.ok(best.service < best.goods && best.service < best.ride && best.service < 0.15);
});

test('arena: burning cash goes bankrupt, balanced beats greedy in every scenario, and play is deterministic', () => {
  for (const sc of Object.keys(M.SCENARIOS)) {
    assert.equal(M.SCENARIOS[sc].length, M.ARENA_QUARTERS);
    const [burn, greedy, bal] = ['burn', 'greedy', 'balanced'].map((x) => M.runPolicy(sc, M.POLICIES[x]));
    assert.ok(burn.bankrupt && burn.quarter <= 4);
    assert.ok(!bal.bankrupt && M.arenaScore(bal).score > M.arenaScore(greedy).score + 30);
    assert.deepEqual(bal, M.runPolicy(sc, M.POLICIES.balanced));
    assert.equal(M.arenaStep(burn, bal.log[0].decision, 'calm'), burn);
  }
});
