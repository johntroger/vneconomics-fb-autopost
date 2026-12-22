import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import * as M from '../src/features/sim/tokenomics/tkModels.ts';
import * as C from '../src/features/sim/tokenomics/tkContent.ts';
import * as D from '../src/features/sim/tokenomics/tkData.ts';
import { renderTokenomicsSsr } from '../scripts/sync-tokenomics-ssr.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const near = (a, b, eps) => assert.ok(Math.abs(a - b) <= eps, `${a} vs ${b}`);
const sum = (p) => Object.values(p).reduce((s, x) => s + x, 0);
const VN_RE = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
const CJK_RE = /[\u4e00-\u9fff]/;
const d = M.DEFAULT_DESIGN;

test('allocation: shares always add up to 100 and rounds price correctly', () => {
  near(sum(d.pct), 100, 1e-9);
  near(sum(M.ARB_DESIGN.pct), 100, 1e-9);
  let p = d.pct;
  for (const [g, v] of [['team', 80], ['seed', 0], ['public', 100], ['team', 30], ['treasury', 12.5]]) {
    p = M.setShare(p, g, v);
    near(sum(p), 100, 1e-6);
    assert.equal(p[g], v);
    assert.ok(Object.values(p).every((x) => x >= -1e-9));
  }
  for (const t of D.REAL_TOKENS) near(t.team + t.investors + t.community + t.treasury, 100, 0.01);
  const [seed] = M.rounds(d);
  near(seed.multiple, 10, 1e-9);
  near(seed.breakEvenDrop, 0.9, 1e-9);
  near(seed.raised, 80e6 * 0.01, 1);
});

test('unlocks: reproduce the real ARB cliff and stay monotonic', () => {
  const arb = M.unlockTable(M.ARB_DESIGN, 48);
  near(arb[11].circ, D.ARB_CLIFF.circBefore, 1e6);
  near(arb[12].newTokens, D.ARB_CLIFF.tokens, 5e6);
  near(arb[12].newPct * 100, D.ARB_CLIFF.pct, 0.5);
  near(arb[13].newTokens, D.ARB_CLIFF.monthly, 0.1e6);
  assert.equal(M.biggestUnlock(arb).t, 12);
  for (const vesting of Object.values(M.VESTING_PRESETS)) {
    const rows = M.unlockTable({ ...d, vesting }, 72);
    rows.slice(1).forEach((r, i) => assert.ok(r.circ >= rows[i].circ - 1e-6));
    near(rows[72].circ, d.supply, 1);
  }
  const big = (id) => M.biggestUnlock(M.unlockTable({ ...d, vesting: M.VESTING_PRESETS[id] }, 60)).newPct;
  assert.ok(big('strict') < big('balanced') && big('balanced') < big('cliff'));
});

test('float and FDV: price needs market cap growth to hold', () => {
  const rows = M.unlockTable(d, 60);
  const g = M.holdGrowth(rows, 24);
  near(M.floatPath(rows, d.price, g)[24].grow, d.price, 1e-9);
  const flat = M.floatPath(rows, d.price, 0)[24];
  near(flat.flat * rows[24].circ, rows[0].circ * d.price, 1e-3);
});

test('emission: real yield, dilution and conservation', () => {
  near(M.realYield(12, 9), 2.752, 0.01);
  const x = { kind: 'percent', rate: 20, decay: 0, burn: 0, staked: 60, years: 10 };
  const r = M.emissionPath(x);
  assert.equal(r.length, 11);
  near(r[0].apr, 33.33, 0.01);
  // Người stake và người không stake cộng lại vẫn đúng 100% mạng
  near(0.6 * r[10].stakerShare + 0.4 * r[10].holderShare, 1, 1e-9);
  // Mọi người cùng stake thì không ai được thêm phần nào
  near(M.emissionPath({ ...x, staked: 100 })[10].stakerShare, 1, 1e-9);
  near(M.emissionPath({ ...x, kind: 'apr', rate: 5, staked: 70 })[0].netPct, 3.5, 1e-9);
  assert.ok(M.emissionPath({ ...x, rate: 0, burn: 2 })[10].holderShare > 1);
  near(M.hypeApr(400), 2.37, 1e-9);
  near(M.hypeApr(100), 4.74, 1e-9);
});

test('sell pressure: spreading softens the low, not the permanent part', () => {
  const x = { value: 20e6, sellPct: 40, volume: 4e6, sigma: 6 };
  const dump = M.sellPressure({ ...x, start: 0, days: 1 });
  const spread = M.sellPressure({ ...x, start: 0, days: 30 });
  const hedge = M.sellPressure({ ...x, start: -30, days: 30 });
  assert.ok(dump.drop > spread.drop * 2 && dump.slippage > spread.slippage);
  assert.ok(hedge.low.day < 0);
  near(dump.end, spread.end, 0.002);
  near(dump.daysOfVolume, 2, 1e-9);
  const none = M.sellPressure({ ...x, sellPct: 0, start: 0, days: 1 });
  assert.equal(none.drop, 0);
  assert.equal(none.slippage, 0);
});

test('value capture: coverage and break-even fees agree', () => {
  const x = { price: 0.1, circ: 400e6, fees: 1e6, sharePct: 50, newTokens: 20e6, sellPct: 50 };
  const r = M.valueCapture(x);
  near(r.coverage, 0.5, 1e-9);
  near(M.valueCapture({ ...x, fees: r.feesNeeded }).coverage, 1, 1e-9);
  near(r.yieldPct, 15, 1e-9);
  const p = M.supplyPath(x, 12);
  assert.ok(p[12].burn < p[12].none);
});

test('faucet and sink: default booms then collapses, earlier cuts help', () => {
  const r = M.faucetSink(M.FAUCET_DEFAULT);
  const top = Math.max(...r.map((x) => x.users));
  assert.ok(top > 1e6 && r[24].users < top * 0.2 && r[24].price < 0.005);
  const early = M.faucetSink({ ...M.FAUCET_DEFAULT, cutMonth: 6 });
  const late = M.faucetSink({ ...M.FAUCET_DEFAULT, cutMonth: 14 });
  assert.ok(early[24].price > late[24].price && late[24].price > r[24].price);
  for (const mint of [0, 200]) for (const sink of [0, 150]) for (const entry of [0, 12000]) for (const fun of [0, 100]) {
    for (const x of M.faucetSink({ ...M.FAUCET_DEFAULT, mint, sink, entry, fun })) assert.ok([x.users, x.price, x.supply].every((v) => Number.isFinite(v) && v >= 0));
  }
});

test('game: deterministic, finite, product builders win, all-in buybacks go broke', () => {
  for (const id of Object.keys(M.SCENARIOS)) {
    assert.equal(M.SCENARIOS[id].length, M.GAME_QUARTERS);
    const r = Object.fromEntries(Object.keys(M.BOTS).map((b) => [b, M.playGame(b, d, id)]));
    assert.deepEqual(r.builder, M.playGame('builder', d, id));
    assert.ok(r.miser.broke);
    const s = (b) => M.gameScore(r[b]).score;
    assert.ok(s('builder') > s('printer') && s('printer') > s('miser'), id);
  }
  // Mọi cực trị của thanh kéo và phân bổ đều phải cho số hữu hạn, không vượt tổng cung
  const designs = [d, ...Object.values(M.VESTING_PRESETS).map((vesting) => ({ ...d, vesting })), ...M.GROUP_IDS.map((g) => ({ ...d, pct: M.setShare(d.pct, g, 100) }))];
  for (const x of designs) for (const rewards of [0, 4]) for (const build of [0, 4]) for (const buyback of [0, 100]) for (const raise of [0, 3]) for (const relock of [false, true]) {
    let s = M.gameStart(x);
    while (!s.broke && s.q < M.GAME_QUARTERS) s = M.gameStep(s, { rewards, build, buyback, raise, relock }, x, 'winter');
    const g = M.gameScore(s);
    assert.ok([s.price, s.users, s.cash, s.circ, g.score, g.insider].every(Number.isFinite));
    assert.ok(g.score >= 0 && g.score <= 100 && s.circ + s.burned <= 1031 && s.rewardsLeft >= -1e-6 && s.treasuryLeft >= -1e-6, `${s.circ + s.burned}`);
  }
});

test('content: 8 lessons, 3 quiz items each, three languages', () => {
  assert.equal(C.TK_MODULES.length, 8);
  assert.equal(new Set(C.TK_MODULES.map((m) => m.slug)).size, 8);
  const tri = [];
  const walk = (v) => {
    if (!v || typeof v !== 'object') return;
    if (typeof v.vi === 'string') tri.push(v);
    else Object.values(v).forEach(walk);
  };
  walk({ ...C, sources: D.TK_SOURCES });
  assert.ok(tri.length > 100);
  for (const t of tri) {
    assert.ok(t.vi && t.en && t.zh);
    assert.ok(!CJK_RE.test(t.en) && !CJK_RE.test(t.vi), `${t.en} / ${t.vi}`);
    assert.ok(!VN_RE.test(t.en) && !VN_RE.test(t.zh), `${t.en} / ${t.zh}`);
  }
  for (const m of C.TK_MODULES) {
    assert.equal(C.TK_QUIZZES[m.id].length, 3);
    for (const q of C.TK_QUIZZES[m.id]) assert.ok(q.correct >= 0 && q.correct < q.options.length);
  }
  for (const s of D.TK_SOURCES) assert.match(s.url, /^https:\/\//);
});

test('interactive strings are complete in three languages', () => {
  const dir = 'src/features/sim/tokenomics';
  const S = "(?:'((?:\\\\.|[^'\\\\])*)'|`((?:\\\\.|[^`\\\\])*)`)";
  const strip = (s) => s.replace(/\$\{(?:[^{}]|\{[^{}]*\})*\}/g, '');
  for (const f of fs.readdirSync(path.join(ROOT, dir)).filter((x) => x.startsWith('lesson'))) {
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
  assert.equal(read('api/core/tokenomics_ssr.php'), renderTokenomicsSsr(), 'run npm run sync:tokenomics-ssr');
  const app = read('src/App.tsx');
  assert.ok(app.indexOf(`${C.TK_BASE}*`) > 0);
  assert.ok(app.indexOf(`${C.TK_BASE}*`) < app.indexOf('/mo-phong/:labSlug/*'));
  const sitemap = read('api/sitemap.php');
  assert.equal(sitemap.split(`'${C.TK_BASE}'`).length, 3);
  for (const m of C.TK_MODULES) assert.equal(sitemap.split(`'${C.TK_BASE}${m.slug}/'`).length, 3, m.slug);
  assert.match(read('api/ssr_render.php'), /core\/tokenomics_ssr\.php/);
  assert.match(read('api/llms.php'), /\/mo-phong\/tokenomics\//);
  assert.match(read('src/features/sim/simLabsService.ts'), /slugs: \[[^\]]*'tokenomics'/);
});
