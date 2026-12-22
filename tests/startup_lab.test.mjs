import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import * as M from '../src/features/sim/startup/suModels.ts';
import * as C from '../src/features/sim/startup/suContent.ts';
import * as D from '../src/features/sim/startup/suData.ts';
import { renderStartupSsr } from '../scripts/sync-startup-ssr.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const near = (a, b, eps) => assert.ok(Math.abs(a - b) <= eps, `${a} vs ${b}`);
const VN_RE = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
const CJK_RE = /[\u4e00-\u9fff]/;

test('cash flow: runway by hand, late payment hurts cash but not profit', () => {
  const p = { cash: 1200, revenue: 0, growth: 0, decay: 0, margin: 60, fixed: 100, collectDays: 0 };
  const r = M.cashflow(p);
  assert.equal(r.outMonth, 13, 'cash is exactly zero after 12 months');
  near(r.gap, 2400, 1e-9);
  const q = { ...p, revenue: 100, growth: 10, margin: 70, fixed: 120 };
  const fast = M.cashflow(q);
  const slow = M.cashflow({ ...q, collectDays: 60 });
  assert.equal(fast.profitMonth, slow.profitMonth);
  assert.ok(slow.low.cash < fast.low.cash);
  // Tiền tháng 1 khi trả sau 30 ngày đúng bằng doanh thu tháng 0
  near(M.cashflow({ ...q, collectDays: 30 }).rows[1].collected, 100, 1e-9);
  near(M.cashflow({ ...q, collectDays: 45 }).rows[2].collected, (110 + 100) / 2, 1e-9);
  assert.equal(M.cashflow({ ...q, cash: 1e6 }).outMonth, null);
});

test('founder split and vesting', () => {
  assert.deepEqual(M.founderSplit([{ name: 'a', scores: [1] }, { name: 'b', scores: [3] }], [2]), [25, 75]);
  assert.deepEqual(M.founderSplit([{ name: 'a', scores: [0] }, { name: 'b', scores: [0] }], [2]), [50, 50]);
  assert.equal(M.vested(11, 48, 12), 0);
  assert.equal(M.vested(12, 48, 12), 0.25);
  assert.equal(M.vested(99, 48, 12), 1);
  const s = M.afterLeave([50, 50], 1, 0.25);
  near(s[0], 80, 1e-9);
  near(s[1], 20, 1e-9);
});

test('valuation: VC method, scenarios and DCF agree with hand calculations', () => {
  const v = M.vcMethod({ exitRevenue: 100, multiple: 3, years: 5, irr: 50, invest: 5, futureDilution: 0 });
  near(v.moic, 7.59375, 1e-9);
  near(v.post, 300 / 7.59375, 1e-9);
  near(v.pre + 5, v.post, 1e-9);
  // Kiểm ngược: phần của quỹ lúc bán đúng bằng bội số đòi hỏi, kể cả khi bị pha loãng
  const w = M.vcMethod({ exitRevenue: 100, multiple: 3, years: 5, irr: 50, invest: 5, futureDilution: 40 });
  near((w.share / 100) * 0.6 * w.exit, 5 * w.moic, 1e-9);
  near(M.scenarioValue([{ prob: 50, exit: 100 }, { prob: 50, exit: 0 }], 1, 25), 40, 1e-9);
  // Dòng tiền đều tăng g: DCF phải bằng công thức Gordon
  const d = M.dcf({ revenue: 100, growth: 5, marginStart: 10, marginEnd: 10, rate: 15, terminalGrowth: 5, years: 7 });
  near(d.value, 10.5 / 0.1, 1e-6);
  assert.ok(Number.isNaN(M.dcf({ revenue: 100, growth: 5, marginStart: 10, marginEnd: 10, rate: 4, terminalGrowth: 5, years: 7 }).value));
});

test('convertibles: post-money SAFE gives amount / cap, investors are priced on the full pre-money', () => {
  const safe = { kind: 'safePost', amount: 1, cap: 20, discount: 0, interest: 0, months: 0 };
  const r = M.convertRound(9e6, 1e6, [safe], { pre: 40, invest: 10, poolPost: 0 });
  near(r.pct.investor, 20, 1e-6);
  near(r.pct.converts[0], 5 * 0.8, 1e-6);
  assert.equal(r.by[0], 'cap');
  const low = M.convertRound(9e6, 1e6, [{ ...safe, discount: 20 }], { pre: 10, invest: 2, poolPost: 0 });
  assert.equal(low.by[0], 'discount');
  near(low.convertPrice[0], low.price * 0.8, 1e-9);
  const pre = M.convertRound(9e6, 1e6, [{ ...safe, kind: 'safePre' }], { pre: 40, invest: 10, poolPost: 0 });
  assert.ok(pre.pct.founders > r.pct.founders);
  const note = M.convertRound(9e6, 1e6, [{ ...safe, kind: 'note', interest: 12, months: 12 }], { pre: 40, invest: 10, poolPost: 0 });
  near(note.holders.converts[0] / pre.holders.converts[0], 1.12, 1e-6);
  const pool = M.convertRound(9e6, 1e6, [safe], { pre: 40, invest: 10, poolPost: 15 });
  near(pool.pct.pool, 15, 1e-6);
  near(pool.pct.investor, 20, 1e-6);
  near(pool.pct.founders + pool.pct.pool + pool.pct.converts[0] + pool.pct.investor, 100, 1e-6);
  assert.equal(M.convertRound(9e6, 1e6, [{ ...safe, amount: 25 }], { pre: 40, invest: 10, poolPost: 0 }), null);
});

test('cap table: dilution multiplies, pool top-up comes from existing holders, down rounds compensate investors', () => {
  const rounds = [{ name: 'S', pre: 24, invest: 6, poolPost: 0 }, { name: 'A', pre: 120, invest: 30, poolPost: 0 }];
  const t = M.capTable(rounds, 10, 'none');
  near(t[1].founders, 72, 1e-6);
  near(t[2].founders, 57.6, 1e-6);
  near(t[2].investors[1], 20, 1e-6);
  const p = M.capTable([{ ...rounds[0], poolPost: 15 }], 10, 'none')[1];
  near(p.pool, 15, 1e-6);
  near(p.investors[0], 20, 1e-6);
  near(p.founders, 65, 1e-6);
  const down = [...rounds, { name: 'B', pre: 60, invest: 20, poolPost: 0 }];
  const [n, a, r] = ['none', 'average', 'ratchet'].map((k) => M.capTable(down, 10, k)[3]);
  assert.ok(n.down && !t[2].down);
  assert.ok(n.founders > a.founders && a.founders > r.founders);
  for (const x of [n, a, r]) {
    near(x.founders + x.pool + x.investors.reduce((s, v) => s + v, 0), 100, 1e-6);
    near(x.investors[2], 25, 1e-6);
  }
  // Điều chỉnh toàn phần: vòng A có số cổ phần như thể mua ở giá mới
  near((r.investors[1] / 100) * 80, 30, 1e-6);
  // Giá tăng thì điều khoản không có tác dụng
  assert.deepEqual(M.capTable(rounds, 10, 'ratchet')[2].founders, t[2].founders);
});

test('exit waterfall: money adds up, investors choose the better option, order matters', () => {
  const p = (o = {}) => [{ name: 'A', invested: 20, pct: 20, multiple: 1, type: 'non', capX: 3, ...o }];
  near(M.exitWaterfall(50, p()).preferred[0], 20, 1e-6);
  near(M.exitWaterfall(50, p()).common, 30, 1e-6);
  near(M.exitWaterfall(200, p()).preferred[0], 40, 1e-6);
  assert.equal(M.exitWaterfall(200, p()).converted[0], true);
  near(M.exitWaterfall(100, p({ type: 'full' })).preferred[0], 20 + 16, 1e-6);
  near(M.exitWaterfall(280, p({ type: 'capped' })).preferred[0], 60, 1e-6);
  near(M.exitWaterfall(1000, p({ type: 'capped' })).preferred[0], 200, 1e-6);
  const two = (type) => [{ name: 'S', invested: 10, pct: 10, multiple: 1, type, capX: 3 }, { name: 'A', invested: 30, pct: 20, multiple: 1, type, capX: 3 }];
  assert.deepEqual(M.exitWaterfall(30, two('non')).preferred, [0, 30]);
  near(M.exitWaterfall(20, two('non'), 'equal').preferred[0], 5, 1e-6);
  for (const type of ['non', 'full', 'capped']) {
    for (const order of ['stacked', 'equal']) {
      let prev = -1;
      for (let x = 0; x <= 600; x += 7) {
        const r = M.exitWaterfall(x, two(type), order);
        near(r.common + r.preferred[0] + r.preferred[1], x, 1e-3);
        assert.ok(r.common >= prev - 1e-6, 'common never falls as the price rises');
        prev = r.common;
      }
    }
  }
});

test('fund simulation: deterministic, matches the published 65/25/6/4 split, spreading cuts losses', () => {
  const r = M.rng(3);
  const n = 60000;
  const c = [0, 0, 0, 0];
  for (let i = 0; i < n; i++) {
    const v = M.drawMultiple(r);
    c[v < 1 ? 0 : v < 5 ? 1 : v < 10 ? 2 : 3] += 100 / n;
  }
  [65, 25, 6, 4].forEach((w, i) => near(c[i], w, 0.8));
  const f = { feePct: 2, feeYears: 10, carryPct: 20, seed: 5 };
  const small = M.simulateFund({ ...f, companies: 5 });
  const big = M.simulateFund({ ...f, companies: 60 });
  assert.deepEqual(small, M.simulateFund({ ...f, companies: 5 }));
  assert.ok(big.lossPct < small.lossPct && big.topShare < small.topShare);
  near(M.exitNeeded(6, 20, 50, 10), 600, 1e-9);
});

test('CEO game: fair decks, spending early fails, building first wins, nothing explodes', () => {
  for (const sc of Object.keys(M.GAME_DECKS)) {
    assert.equal(M.GAME_DECKS[sc].length, M.GAME_QUARTERS);
    const [burn, frugal, build] = ['burner', 'frugal', 'builder'].map((b) => M.playBot(sc, M.BOTS[b]));
    assert.ok(burn.dead, `${sc}: burner`);
    assert.ok(!build.dead && M.gameScore(build).score > 60, `${sc}: builder`);
    assert.ok(M.gameScore(build).score > M.gameScore(frugal).score);
    assert.equal(M.gameScore(burn).score, 0);
  }
  const r = M.rng(9);
  for (let k = 0; k < 1500; k++) {
    let s = M.gameStart();
    for (const e of M.GAME_DECKS.race) {
      const before = s;
      s = M.gameStep(s, { hire: r() * 30 - 12, marketing: r() * 12, price: [1, 1.5, 2.5][Math.floor(r() * 3)], sell: r() * 50 }, e);
      if (before.dead) assert.equal(s, before);
    }
    const g = M.gameScore(s);
    assert.ok([s.cash, s.customers, s.value, g.score].every(Number.isFinite) && g.score >= 0 && g.score <= 100);
    assert.ok(s.founder > 0 && s.founder <= 90 && s.product >= 0 && s.product <= 100);
  }
});

test('content: 8 lessons, 3 quiz items each, three languages', () => {
  assert.equal(C.SU_MODULES.length, 8);
  assert.equal(new Set(C.SU_MODULES.map((m) => m.slug)).size, 8);
  const tri = [];
  const walk = (v) => {
    if (!v || typeof v !== 'object') return;
    if (typeof v.vi === 'string') tri.push(v);
    else Object.values(v).forEach(walk);
  };
  walk({ ...C });
  walk({ ...D });
  assert.ok(tri.length > 100);
  for (const t of tri) {
    assert.ok(t.vi && t.en && t.zh);
    assert.ok(!VN_RE.test(t.en) && !CJK_RE.test(t.en), `EN: ${t.en}`);
    assert.ok(!VN_RE.test(t.zh), `ZH: ${t.zh}`);
    assert.ok(!CJK_RE.test(t.vi), `VI: ${t.vi}`);
  }
  for (const m of C.SU_MODULES) {
    assert.equal(C.SU_QUIZZES[m.id].length, 3);
    for (const q of C.SU_QUIZZES[m.id]) assert.ok(q.correct >= 0 && q.correct < q.options.length);
  }
  for (const s of D.SU_SOURCES) assert.match(s.url, /^https:\/\//);
});

test('interactive strings are complete in three languages', () => {
  const dir = 'src/features/sim/startup';
  const files = [...fs.readdirSync(path.join(ROOT, dir)).filter((f) => f.endsWith('.tsx')).map((f) => `${dir}/${f}`), 'src/features/sim/StartupLabPage.tsx'];
  const S = "(?:'((?:\\\\.|[^'\\\\])*)'|`((?:\\\\.|[^`\\\\])*)`)";
  const strip = (s) => s.replace(/\$\{[^}]*\}/g, '');
  for (const f of files) {
    const src = read(f);
    for (const [re, start] of [[`\\bt3\\(\\s*${S},\\s*${S},\\s*${S}`, /\bt3\(\s*['`]/g], [`\\bT\\(\\s*${S},\\s*${S},\\s*${S}`, /\bT\(\s*['`]/g]]) {
      const found = [...src.matchAll(new RegExp(re, 'g'))];
      assert.equal(found.length, [...src.matchAll(start)].length, `${f}: call without three strings`);
      for (const m of found) {
        const [vi, en, zh] = [m[1] ?? m[2], m[3] ?? m[4], m[5] ?? m[6]].map(strip);
        assert.ok(!VN_RE.test(en) && !CJK_RE.test(en), `${f} EN: ${en}`);
        assert.ok(!VN_RE.test(zh), `${f} ZH: ${zh}`);
        assert.ok(!CJK_RE.test(vi), `${f} VI: ${vi}`);
      }
    }
  }
});

test('route, sitemap, SSR, llms.txt and menu are wired; SSR file is in sync', () => {
  assert.equal(read('api/core/startup_lab_ssr.php'), renderStartupSsr(), 'run npm run sync:startup-ssr');
  const app = read('src/App.tsx');
  assert.ok(app.indexOf('/mo-phong/khoi-nghiep-goi-von/*') > 0);
  assert.ok(app.indexOf('/mo-phong/khoi-nghiep-goi-von/*') < app.indexOf('/mo-phong/:labSlug/*'));
  const sitemap = read('api/sitemap.php');
  for (const m of C.SU_MODULES) assert.equal(sitemap.split(`'${C.SU_BASE}${m.slug}/'`).length, 3, m.slug);
  assert.match(read('api/ssr_render.php'), /core\/startup_lab_ssr\.php/);
  assert.match(read('api/llms.php'), /\/mo-phong\/khoi-nghiep-goi-von\//);
  assert.match(read('src/features/sim/simLabsService.ts'), /slugs: \[[^\]]*'khoi-nghiep-goi-von'/);
});
