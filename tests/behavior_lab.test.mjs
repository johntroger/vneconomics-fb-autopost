import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import * as M from '../src/features/sim/behavior/bhModels.ts';
import * as C from '../src/features/sim/behavior/bhContent.ts';
import * as D from '../src/features/sim/behavior/bhData.ts';
import { renderBehaviorSsr } from '../scripts/sync-behavior-ssr.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const near = (a, b, eps) => assert.ok(Math.abs(a - b) <= eps, `${a} vs ${b}`);
const VN_RE = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
const CJK_RE = /[\u4e00-\u9fff]/;

test('anchoring index: 1 when guesses copy the anchor, 0 when they ignore it, exact permutation chance', () => {
  const make = (est) => D.ANCHOR_ITEMS.map((x, i) => ({ low: x.low, high: x.high, isHigh: i % 2 === 0, estimate: est(x, i) }));
  const full = M.anchorIndex(make((x, i) => (i % 2 === 0 ? x.high : x.low)));
  near(full.index, 1, 1e-9);
  near(full.chance, 1 / 70, 1e-9);
  const none = M.anchorIndex(make((x) => (x.low + x.high) / 2));
  near(none.index, 0, 1e-9);
  near(none.chance, 1, 1e-9);
  assert.equal(M.anchorPosition({ low: 10, high: 20, isHigh: true, estimate: 1e9 }), 2);
  for (const x of D.ANCHOR_ITEMS) assert.ok(x.low < x.truth && x.truth < x.high, x.id);
});

test('typed numbers accept Vietnamese and English separators', () => {
  assert.equal(M.parseNum('21.196'), 21196);
  assert.equal(M.parseNum('331,000'), 331000);
  assert.equal(M.parseNum('1 200'), 1200);
  assert.equal(M.parseNum('70,7'), 70.7);
  assert.ok([M.parseNum(''), M.parseNum('abc'), M.parseNum('-5'), M.parseNum('1.2.3')].every(Number.isNaN));
});

test('bisection finds a consistent person’s switching point, and flags the ends', () => {
  const run = (range, target) => {
    let b = { lo: range.lo, hi: range.hi, step: 0 };
    for (let i = 0; i < range.steps; i++) b = M.bisectNext(b, M.midOf(b) >= target);
    return b;
  };
  for (const t of [0.8, 1, 2.25, 4]) near(M.midOf(run(M.LOSS_RANGE, t)) / t, 1, 0.05);
  for (const t of [1.05, 1.2, 1.7]) near(M.midOf(run(M.DELAY_RANGE, t)) / t, 1, 0.01);
  assert.equal(M.censored(run(M.LOSS_RANGE, 99), M.LOSS_RANGE.lo, M.LOSS_RANGE.hi), 'high');
  assert.equal(M.censored(run(M.LOSS_RANGE, 0), M.LOSS_RANGE.lo, M.LOSS_RANGE.hi), 'low');
  assert.equal(M.censored(run(M.LOSS_RANGE, 2), M.LOSS_RANGE.lo, M.LOSS_RANGE.hi), null);
});

test('myopic loss aversion: looking less often helps; result is the exact threshold', () => {
  near(M.normCdf(1.96), 0.975, 1e-4);
  const day = M.peek(0.1, 0.2, 1 / 250);
  const year = M.peek(0.1, 0.2, 1);
  near(year.lossProb, 0.3085, 1e-3); // Φ(−0,5)
  assert.ok(day.lossProb > year.lossProb && day.ratio < year.ratio);
  const w = M.patienceNeeded(0.1, 0.2, 2);
  near(M.peek(0.1, 0.2, w).ratio, 2, 1e-6);
  assert.equal(M.patienceNeeded(0.1, 0.2, 1), 0);
  assert.equal(M.patienceNeeded(0.001, 0.5, 5), null);
});

test('prospect-theory patterns and Tversky–Kahneman weights', () => {
  const eu = { sureGain: 'risky', smallGain: 'risky', sureLoss: 'safe', smallLoss: 'safe', lotto: 'safe', insure: 'safe', save: 'safe', lose: 'safe' };
  assert.equal(M.frameCount(eu), 0);
  const kt = { sureGain: 'safe', smallGain: 'risky', sureLoss: 'risky', smallLoss: 'safe', lotto: 'risky', insure: 'safe', save: 'safe', lose: 'risky' };
  assert.equal(M.frameCount(kt), 4);
  near(M.weight(0.5, 0.61), 0.4206, 1e-3);
  assert.ok(M.weight(0.001, 0.61) > 0.001 && M.weight(0.99, 0.61) < 0.99);
  near(M.certaintyEquivalent(1e6, 1), 1e6, 1);
});

test('calibration: hits, binomial tail, trading costs', () => {
  assert.ok(M.isHit({ lo: 1, hi: 5, truth: 5 }) && !M.isHit({ lo: 1, hi: 4, truth: 5 }) && M.isHit({ lo: 1, hi: 4, truth: 5, tol: 1 }));
  near(M.binomAtMost(9, 10, 0.9), 1 - 0.9 ** 10, 1e-9);
  near(M.binomAtMost(10, 10, 0.9), 1, 1e-9);
  near(M.churn(100, 0.1, 0, 0.005, 1), 110, 1e-9);
  near(M.churn(100, 0.1, 2, 0.01, 1), 110 * 0.99 ** 2, 1e-9);
  const ids = new Set(D.ANCHOR_ITEMS.map((x) => x.id));
  assert.ok(D.INTERVAL_ITEMS.length === 10 && D.INTERVAL_ITEMS.every((x) => !ids.has(x.id)));
});

test('trading game: PGR/PLR counted by hand, no overselling, money conserved', () => {
  const m = M.makeMarket(42);
  assert.deepEqual(m, M.makeMarket(42));
  assert.deepEqual([...m.up].sort(), [...M.STOCK_UP].sort());
  assert.equal(m.prices.length, M.WARMUP + M.ROUNDS + 1);
  const px = M.priceAt(m, 0);
  const b0 = M.newBook();
  near(b0.cash + 6 * M.START_SHARES * M.START_PRICE, M.START_WEALTH, 1e-9);
  // Không bán thì không đếm
  const idle = M.playRound(m, b0, [0, 0, 0, 0, 0, 0]);
  assert.equal(idle.pgPaper + idle.plPaper, 0);
  assert.equal(M.disposition(idle).diff, null);
  const before = M.wealth(m, b0);
  const o = [-50, 0, 0, 0, 0, 0];
  const b1 = M.playRound(m, b0, o);
  near(b1.cash + b1.shares.reduce((s, q, i) => s + q * px[i], 0), before, 1e-9);
  const gains = px.filter((p) => p > 100).length;
  const losses = px.filter((p) => p < 100).length;
  assert.equal(b1.pgRealized + b1.pgPaper, gains);
  assert.equal(b1.plRealized + b1.plPaper, losses);
  assert.equal(b1.pgRealized + b1.plRealized, px[0] === 100 ? 0 : 1);
  assert.equal(M.playRound(m, b0, [-150, 0, 0, 0, 0, 0]), b0, 'cannot sell more than held');
  assert.equal(M.orderCheck(b0, px, [1000, 0, 0, 0, 0, 0]).ok, false);
});

test('automatic investors: cutting losers beats keeping them on average', () => {
  const avg = { hold: 0, takeProfit: 0, cutLoss: 0 };
  for (let s = 1; s <= 400; s++) {
    const m = M.makeMarket(s * 7919);
    for (const id of Object.keys(avg)) avg[id] += M.wealth(m, M.playStyle(id, m)) / 400;
  }
  assert.ok(avg.cutLoss > avg.hold && avg.cutLoss > avg.takeProfit + 1000, JSON.stringify(avg));
  assert.ok(M.disposition(M.playStyle('takeProfit', M.makeMarket(1))).diff > 0);
});

test('paired screens: every pair seen in both versions and kept apart', () => {
  for (let seed = 1; seed < 200; seed++) {
    const o = M.trapOrder(seed);
    assert.equal(o.length, 12);
    for (const t of M.TRAPS) {
      const at = o.map((s, i) => (s.trap === t ? i : -1)).filter((i) => i >= 0);
      assert.equal(at.length, 2);
      assert.ok(at[1] - at[0] >= 4);
      assert.notEqual(o[at[0]].nudged, o[at[1]].nudged);
    }
    const s = M.sunkOrder(seed);
    for (const p of M.SUNK_PAIRS) assert.deepEqual(s.filter((x) => x.pair === p).map((x) => x.sunk).sort(), [false, true]);
    assert.equal(s.slice(0, 4).filter((x) => x.sunk).length, 2);
  }
  assert.equal(M.trapCount({ zero: { plain: false, nudged: true }, tick: { plain: true, nudged: true }, decoy: { plain: true, nudged: false } }), 1);
  near(M.sunkEffect({ ticket: { sunk: 80, free: 40 }, course: { sunk: 30, free: 30 } }), 20, 1e-9);
});

test('beta-delta and savings plans worked by hand', () => {
  const r = M.betaDelta(1.2, 1.05);
  near(r.beta, 0.875, 1e-9);
  near(r.yearly, 1.05 ** 4 - 1, 1e-9);
  const p = { salary: 10e6, raise: 0, rate: 0.1, stepUp: 0, cap: 0.3, delay: 0, annualReturn: 0, years: 10 };
  near(M.savePath(p)[10], 120e6, 1);
  near(M.savePath({ ...p, delay: 5 })[10], 60e6, 1);
  near(M.savePath({ ...p, stepUp: 0.1 })[10], 12e6 * (1 + 2 + 3 * 8), 1); // chạm trần 30% từ năm thứ ba
});

test('class code round-trips, tolerates chat text and rejects junk; CSV cannot run formulas', () => {
  const r = { anchor: 0.42, loss: 2.1, frame: 2, over: 4, disposition: -0.1, shopping: 3, present: 0.93, sunk: -2.5 };
  const code = M.encodeResults('An | Bình\n', r);
  assert.equal(code.split('\n').length, 1);
  const { rows, bad } = M.parseClass(`An, 09:15: ${code}\n\nxin chào\nBH1|X|A99|Lfoo|O5\nBH1|Y`);
  assert.equal(rows.length, 2);
  assert.equal(bad, 2);
  assert.deepEqual(rows[0].results, r);
  assert.deepEqual(rows[1], { name: 'X', results: { over: 5 } });
  const s = M.classStats(rows, 'over');
  assert.deepEqual([s.n, s.mean, s.levels], [2, 4.5, [0, 1, 1]]);
  assert.match(M.classCsv([{ name: '=HYPERLINK("x")', results: {} }]), /"'=HYPERLINK\(""x""\)"/);
});

test('content: 9 lessons, 3 quiz items each, three languages', () => {
  assert.equal(C.BH_MODULES.length, 9);
  assert.equal(new Set(C.BH_MODULES.map((m) => m.slug)).size, 9);
  const tri = [];
  const walk = (v) => {
    if (!v || typeof v !== 'object') return;
    if (typeof v.vi === 'string') tri.push(v);
    else Object.values(v).forEach(walk);
  };
  walk({ ...C, sources: D.BH_SOURCES, a: D.ANCHOR_ITEMS, i: D.INTERVAL_ITEMS });
  assert.ok(tri.length > 100);
  for (const t of tri) {
    assert.ok(t.vi && t.en && t.zh);
    assert.ok(!CJK_RE.test(t.en) && !CJK_RE.test(t.vi), `${t.en} / ${t.vi}`);
  }
  const text = [];
  const walkText = (v) => (typeof v?.vi === 'string' ? text.push(v) : v && typeof v === 'object' && Object.values(v).forEach(walkText));
  walkText({ ...C });
  for (const t of text) assert.ok(!VN_RE.test(t.en) && !VN_RE.test(t.zh), `${t.en} / ${t.zh}`);
  for (const m of C.BH_MODULES) {
    assert.equal(C.BH_QUIZZES[m.id].length, 3);
    for (const q of C.BH_QUIZZES[m.id]) assert.ok(q.correct >= 0 && q.correct < q.options.length);
  }
  for (const s of D.BH_SOURCES) assert.match(s.url, /^https:\/\//);
});

test('interactive strings are complete in three languages', () => {
  const dir = 'src/features/sim/behavior';
  const S = "(?:'((?:\\\\.|[^'\\\\])*)'|`((?:\\\\.|[^`\\\\])*)`)";
  // Bỏ phần ${...} kể cả khi bên trong có chuỗi hoặc ngoặc lồng một lớp
  const strip = (s) => s.replace(/\$\{(?:[^{}]|\{[^{}]*\})*\}/g, '');
  for (const f of fs.readdirSync(path.join(ROOT, dir)).filter((x) => x.endsWith('.tsx'))) {
    const src = read(`${dir}/${f}`);
    const found = [...src.matchAll(new RegExp(`\\b(?:t3|T)\\(\\s*${S},\\s*${S},\\s*${S}`, 'g'))];
    const calls = [...src.matchAll(/\b(?:t3|T)\(\s*['`]/g)].length;
    assert.equal(found.length, calls, `${f}: call without three strings`);
    for (const m of found) {
      const [vi, en, zh] = [m[1] ?? m[2], m[3] ?? m[4], m[5] ?? m[6]].map(strip);
      assert.ok(!VN_RE.test(en) && !CJK_RE.test(en), `${f} EN: ${en}`);
      assert.ok(!VN_RE.test(zh), `${f} ZH: ${zh}`);
      assert.ok(!CJK_RE.test(vi), `${f} VI: ${vi}`);
    }
  }
});

test('route, sitemap, SSR, llms.txt and menu are wired; SSR file is in sync', () => {
  assert.equal(read('api/core/behavior_lab_ssr.php'), renderBehaviorSsr(), 'run npm run sync:behavior-ssr');
  const app = read('src/App.tsx');
  assert.ok(app.indexOf(`${C.BH_BASE}*`) > 0);
  assert.ok(app.indexOf(`${C.BH_BASE}*`) < app.indexOf('/mo-phong/:labSlug/*'));
  const sitemap = read('api/sitemap.php');
  assert.equal(sitemap.split(`'${C.BH_BASE}'`).length, 3);
  for (const m of C.BH_MODULES) assert.equal(sitemap.split(`'${C.BH_BASE}${m.slug}/'`).length, 3, m.slug);
  assert.match(read('api/ssr_render.php'), /core\/behavior_lab_ssr\.php/);
  assert.match(read('api/llms.php'), /\/mo-phong\/kinh-te-hoc-hanh-vi\//);
  assert.match(read('src/features/sim/simLabsService.ts'), /slugs: \[[^\]]*'kinh-te-hoc-hanh-vi'/);
});
