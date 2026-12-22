import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import * as M from '../src/features/sim/gametheory/gtModels.ts';
import * as C from '../src/features/sim/gametheory/gtContent.ts';
import * as D from '../src/features/sim/gametheory/gtData.ts';
import { renderGameTheorySsr } from '../scripts/sync-game-theory-ssr.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const near = (a, b, eps) => assert.ok(Math.abs(a - b) <= eps, `${a} vs ${b}`);
const VN_RE = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
const CJK_RE = /[\u4e00-\u9fff]/;
const preset = (id) => D.PRESETS.find((p) => p.id === id).m;

test('2x2 games: known equilibria of the six presets', () => {
  const pd = M.analyseMatrix(preset('pd'));
  assert.deepEqual(pd.pure, [[1, 1]]);
  assert.deepEqual(pd.dominant, [1, 1]);
  assert.ok(!pd.efficient.some(([r, c]) => r === 1 && c === 1), 'the dilemma: equilibrium is not efficient');
  assert.deepEqual(M.analyseMatrix(preset('stag')).pure, [[0, 0], [1, 1]]);
  assert.deepEqual(M.analyseMatrix(preset('chicken')).pure, [[0, 1], [1, 0]]);
  const std = M.analyseMatrix(preset('standard'));
  // Người hàng trộn để người cột bàng quan: 2p = 4(1 − p); người cột: 4q = 2(1 − q)
  near(std.mixed[0], 2 / 3, 1e-9);
  near(std.mixed[1], 1 / 3, 1e-9);
  const pen = M.analyseMatrix(preset('pennies'));
  assert.deepEqual(pen.pure, []);
  assert.deepEqual(pen.mixed, [0.5, 0.5]);
});

test('repeated dilemma: strategies behave as described, noise topples the grudger', () => {
  near(M.criticalDelta(3, 5, 1), 0.5, 1e-12);
  const m = M.playMatch('tft', 'allD', 10, 0, 1);
  assert.equal(m.ma.join(''), 'CDDDDDDDDD');
  near(m.a, 9 / 10, 1e-9);
  near(m.b, 14 / 10, 1e-9);
  near(M.playMatch('grim', 'tft', 50, 0, 1).a, 3, 1e-9);
  assert.equal(M.nextMove('tf2t', ['C'], ['D'], () => 0), 'C');
  assert.equal(M.nextMove('tf2t', ['C', 'C'], ['D', 'D'], () => 0), 'D');
  // Chiến lược tự thiết kế có thể tái tạo ăn miếng trả miếng
  const tft = { first: 'C', CC: 'C', CD: 'D', DC: 'C', DD: 'D' };
  assert.deepEqual(M.playMatch(tft, 'random', 30, 0, 5), M.playMatch('tft', 'random', 30, 0, 5));
  const share = (noise) => {
    const e = M.evolve(M.tournament(M.STRATEGY_IDS, 100, noise, 12, 1).table, 60);
    for (const s of e) near(s.reduce((a, b) => a + b, 0), 1, 1e-9);
    return Object.fromEntries(M.STRATEGY_IDS.map((id, i) => [id, e.at(-1)[i]]));
  };
  assert.ok(share(0).allD < 0.02);
  assert.ok(share(0).grim > 0.15 && share(0.05).grim < 0.05);
  const lens = Array.from({ length: 4000 }, (_, i) => M.randomLength(0.9, i * 7 + 1));
  near(M.mean(lens), 10 * (1 - 0.9 ** 40), 0.6);
});

test('price war: equilibrium is a mutual best reply, joint price beats it, undercutting tempts', () => {
  const m = M.DEFAULT_MARKET;
  const b = M.priceBenchmarks(m);
  near(b.nash, 28, 1e-9);
  near(b.joint, 47.5, 1e-9);
  near(M.bestPrice(m, b.nash), b.nash, 1e-9);
  assert.ok(b.deviateProfit > b.jointProfit && b.jointProfit > b.nashProfit && b.nashProfit > b.suckerProfit);
  for (const dp of [-1, 1]) assert.ok(M.priceProfit(m, b.nash + dp, b.nash) < b.nashProfit);
  assert.equal(M.rivalPrice('undercut', m, [40]), 37);
  assert.equal(M.rivalPrice('match', m, [40]), 40);
  assert.equal(M.rivalPrice('grim', m, [30, 48]), 28);
});

test('guessing game: target, ties, crowd learns downward, pasted lists', () => {
  const r = M.guessResult([30, 60, 0], 2 / 3);
  near(r.target, 20, 1e-9);
  assert.deepEqual(r.winners, [0]);
  assert.deepEqual(M.guessResult([10, 10], 1).winners, [0, 1]);
  const mean = (anchor) => M.mean(M.crowdGuesses(400, 1.3, 2 / 3, anchor, 3).map((x) => x.guess));
  assert.ok(mean(50) > 22 && mean(50) < 40 && mean(30) < mean(50));
  const p = M.parseEntries('An, 33\n22\nBình\t17,5\nx\n140', 0, 100);
  assert.deepEqual(p.entries, [{ name: 'An', value: 33 }, { name: '#2', value: 22 }, { name: 'Bình', value: 17.5 }]);
  assert.deepEqual(p.bad, ['x', '140']);
  // Phiếu đấu giá: "12,45" là số thứ tự 12 ghi 45
  assert.deepEqual(M.parseEntries('12,45\n3 60', 0, 1000, true).entries, [{ name: '12', value: 45 }, { name: '3', value: 60 }]);
  assert.equal(M.parseEntries('45', 0, 1000, true).entries.length, 0);
});

test('bargaining: acceptance curve matches the meta-analysis, backward induction by hand', () => {
  near(1 - M.acceptProbability(0.4), 0.16, 1e-9);
  const b = M.bestOffer();
  assert.ok(b.share > 0.35 && b.share < 0.5);
  assert.deepEqual(M.backwardInduction(1, 0.7), [1]);
  near(M.backwardInduction(3, 0.5)[0], 1 - 0.5 * (1 - 0.5), 1e-9);
  near(M.backwardInduction(80, 0.7)[0], M.rubinstein(0.7), 1e-6);
});

test('sealed bids: formulas, truthful second price, revenue equivalence, reserve', () => {
  near(M.firstPriceBid(80, 4), 60, 1e-9);
  assert.deepEqual(M.sealedOutcome([10, 50, 30], 'first'), { winner: 1, price: 50 });
  assert.deepEqual(M.sealedOutcome([10, 50, 30], 'second'), { winner: 1, price: 30 });
  assert.deepEqual(M.sealedOutcome([10, 50, 30], 'second', 40), { winner: 1, price: 40 });
  assert.equal(M.sealedOutcome([10, 20], 'first', 40).winner, -1);
  for (const n of [2, 4, 7]) {
    for (const [f, best] of [['first', M.firstPriceBid(70, n)], ['second', 70]]) {
      const top = M.expectedBidProfit(70, best, n, f);
      for (const d of [-8, -2, 2, 8]) assert.ok(M.expectedBidProfit(70, best + d, n, f) < top, `${f} n=${n} ${d}`);
    }
    near(M.expectedBidProfit(70, M.firstPriceBid(70, n), n, 'first'), M.expectedBidProfit(70, 70, n, 'second'), 1e-9);
  }
  near(M.theoryRevenue(4, 0), 60, 1e-9);
  for (const res of [0, 50]) {
    const s = M.simulateRevenue(4, res, 20000, 3);
    for (const f of ['first', 'second']) near(s[f].revenue, M.theoryRevenue(4, res), 4 * s[f].se);
  }
  assert.ok(M.theoryRevenue(2, 50) > M.theoryRevenue(2, 0));
});

test('class codes: same code and number give the same secret, case-insensitively', () => {
  assert.equal(M.classValue('kts01 ', 7), M.classValue('KTS01', 7));
  const v = Array.from({ length: 300 }, (_, i) => M.classValue('KTS01', i + 1));
  assert.ok(Math.min(...v) >= 10 && Math.max(...v) <= 100 && new Set(v).size > 60);
  assert.notDeepEqual(v, v.map((_, i) => M.classValue('KTS02', i + 1)));
  const lot = M.classLot('KTS01', 1, 100);
  for (let i = 1; i <= 100; i++) assert.ok(Math.abs(lot.signal(i) - lot.value) <= 101);
});

test('winner’s curse: size matches the formula, shaving it off breaks even', () => {
  near(M.curseSize(3, 100), 50, 1e-9);
  near(M.curseSize(9, 100), 80, 1e-9);
  near(M.simulateCurse(6, 100, 0, 20000, 1).profit, -M.curseSize(6, 100), 1.5);
  near(M.simulateCurse(6, 100, M.curseSize(6, 100), 20000, 1).profit, 0, 1.5);
});

test('deposit as an option: break-even bid earns zero, bigger deposits discipline bids', () => {
  const top = (d) => M.maxSpeculativeBid(d, 60, 15);
  for (const d of [1, 5, 20]) near(M.speculatorProfit(top(d), d, 60, 15), 0, 1e-6);
  assert.ok(top(1) > top(5) && top(5) > top(20) && top(20) > 60);
  assert.ok(M.walkProbability(top(1), 1, 60, 15) > M.walkProbability(top(20), 20, 60, 15));
  // Đối chiếu công thức với mô phỏng
  const r = M.rng(9);
  let s = 0;
  const N = 100000;
  for (let i = 0; i < N; i++) {
    const z = Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
    s += Math.max(60 + 15 * z - 70, -4);
  }
  near(s / N, M.speculatorProfit(70, 4, 60, 15), 0.15);
});

test('content: 8 lessons, 3 quiz items each, three languages', () => {
  assert.equal(C.GT_MODULES.length, 8);
  assert.equal(new Set(C.GT_MODULES.map((m) => m.slug)).size, 8);
  const tri = [];
  const walk = (v) => {
    if (!v || typeof v !== 'object') return;
    if (typeof v.vi === 'string') tri.push(v);
    else Object.values(v).forEach(walk);
  };
  walk({ ...C, presets: D.PRESETS, studies: D.GUESS_STUDIES, sources: D.GT_SOURCES });
  assert.ok(tri.length > 150);
  for (const t of tri) {
    assert.ok(t.vi && t.en && t.zh);
    assert.ok(!CJK_RE.test(t.en) && !CJK_RE.test(t.vi), t.en);
    assert.ok(!VN_RE.test(t.en.replace(/Domènech|Expansión/g, '')) && !VN_RE.test(t.zh.replace(/Domènech|Expansión/g, '')), t.en);
  }
  for (const m of C.GT_MODULES) {
    assert.equal(C.GT_QUIZZES[m.id].length, 3);
    for (const q of C.GT_QUIZZES[m.id]) assert.ok(q.correct >= 0 && q.correct < q.options.length);
  }
  for (const s of D.GT_SOURCES) assert.match(s.url, /^https:\/\//);
});

test('interactive strings are complete in three languages', () => {
  const dir = 'src/features/sim/gametheory';
  const S = "(?:'((?:\\\\.|[^'\\\\])*)'|`((?:\\\\.|[^`\\\\])*)`)";
  const strip = (s) => s.replace(/\$\{(?:[^{}]|\{[^{}]*\})*\}/g, '').replace(/Domènech/g, '');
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
  assert.equal(read('api/core/game_theory_ssr.php'), renderGameTheorySsr(), 'run npm run sync:game-theory-ssr');
  const app = read('src/App.tsx');
  assert.ok(app.indexOf(`${C.GT_BASE}*`) > 0);
  assert.ok(app.indexOf(`${C.GT_BASE}*`) < app.indexOf('/mo-phong/:labSlug/*'));
  const sitemap = read('api/sitemap.php');
  assert.equal(sitemap.split(`'${C.GT_BASE}'`).length, 3);
  for (const m of C.GT_MODULES) assert.equal(sitemap.split(`'${C.GT_BASE}${m.slug}/'`).length, 3, m.slug);
  assert.match(read('api/ssr_render.php'), /core\/game_theory_ssr\.php/);
  assert.match(read('api/llms.php'), /\/mo-phong\/ly-thuyet-tro-choi-dau-gia\//);
  assert.match(read('src/features/sim/simLabsService.ts'), /slugs: \[[^\]]*'ly-thuyet-tro-choi-dau-gia'/);
  const page = read('src/features/sim/GameTheoryPage.tsx');
  for (const [, s] of page.matchAll(/min: \d+, slug: '([^']+)'/g)) assert.ok(C.moduleBySlug(s), s);
});
