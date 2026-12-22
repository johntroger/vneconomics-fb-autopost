import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import * as M from '../src/features/sim/safety/saModels.ts';
import * as C from '../src/features/sim/safety/saContent.ts';
import * as D from '../src/features/sim/safety/saData.ts';
import { renderSafetySsr } from '../scripts/sync-safety-ssr.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const near = (a, b, eps) => assert.ok(Math.abs(a - b) <= eps, `${a} vs ${b}`);
const VN_RE = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
const CJK_RE = /[\u4e00-\u9fff]/;

test('links: the real owner is found and every drill item is judged correctly', () => {
  const o = (u) => M.analyzeUrl(u).owner;
  assert.equal(o('https://a.b.com.vn/x'), 'b.com.vn');
  assert.equal(o('https://dichvucong.gov.vn'), 'dichvucong.gov.vn');
  assert.equal(o('https://real.example@evil.test/a@b'), 'evil.test');
  assert.equal(o('https://real.example\\@evil.test'), 'real.example');
  assert.equal(o('HTTPS://WWW.Real.Example:8443/x'), 'real.example');
  assert.ok(M.analyzeUrl('javascript:alert(1)').flags.includes('badScheme'));
  for (const bad of ['', 'hello', 'a b.com', 'https://', 'https://<x>.com']) assert.equal(M.analyzeUrl(bad).ok, false, bad);
  assert.deepEqual(M.analyzeUrl('https://real.example/x', 'real.example').flags, []);
  for (const d of D.LINK_DRILL) {
    const r = M.analyzeUrl(d.url, d.official);
    assert.equal(r.sameOwner, d.real, d.url);
    assert.equal(r.flags.some((f) => M.FLAG_LEVEL[f] === 'bad'), !d.real, `${d.url} ${r.flags}`);
  }
});

test('every sample address uses a reserved ending, so nobody can own it', () => {
  const files = ['saData.ts', 'saContent.ts', 'lessonsSpot.tsx'].map((f) => read(`src/features/sim/safety/${f}`)).join('\n').replace(/export const SA_SOURCES[\s\S]*?\n\];/, '');
  for (const m of files.matchAll(/https?:\/\/(?=[a-z0-9])([^\s'"`/<，]+)/g)) assert.match(m[1].split('@').pop(), /\.(example|test)$/, m[0]);
});

test('no lesson has a password or one-time-code field, and nothing is fetched', () => {
  for (const f of fs.readdirSync(path.join(ROOT, 'src/features/sim/safety'))) {
    const s = read(`src/features/sim/safety/${f}`);
    assert.doesNotMatch(s, /type="password"|one-time-code|\bfetch\(|XMLHttpRequest|sendBeacon/, f);
  }
  // Link người học dán không được đi vào bản tóm tắt gửi AI
  const spot = read('src/features/sim/safety/lessonsSpot.tsx');
  const summary = spot.slice(spot.indexOf('onSummary(`Link-reading'), spot.indexOf('}, [answers, score'));
  assert.doesNotMatch(summary, /\$\{(url|official|r\.)/);
});

test('signal detection: guessing is zero, inverse normal and Bayes are right', () => {
  near(M.normInv(0.975), 1.95996, 1e-4);
  near(M.normInv(0.01), -2.32635, 1e-4);
  near(M.detection(5, 10, 5, 10).dPrime, 0, 1e-9);
  assert.ok(Number.isFinite(M.detection(7, 7, 0, 5).dPrime) && M.detection(7, 7, 0, 5).dPrime > 2);
  assert.ok(M.detection(7, 7, 5, 5).criterion < 0 && M.detection(0, 7, 0, 5).criterion > 0);
  near(M.alarmPrecision(0.05, 0.9, 0.1), 0.045 / 0.14, 1e-9);
  assert.equal(D.MESSAGES.filter((m) => m.scam).length, 7);
  assert.equal(D.MESSAGES.length, 12);
});

test('ponzi: money is conserved, payouts never beat deposits, slower promises last longer', () => {
  const base = { ticket: 20e6, rate: 0.1, seed: 50, recruit: 0.3, pool: 50_000, cashOut: 0.5, skim: 0.2 };
  for (const x of [{}, { rate: 0.01 }, { rate: 0.3, cashOut: 1 }, { recruit: 1, pool: 1000 }, { skim: 0 }, { recruit: 0.05, skim: 0.6 }]) {
    const r = M.ponzi({ ...base, ...x });
    near((r.paidOut + r.skimmed + r.left) / r.paidIn, 1, 1e-6);
    assert.ok(r.members <= (x.pool ?? base.pool) + 1e-6 && r.winners <= r.members);
    for (const m of r.months) assert.ok(Object.values(m).every(Number.isFinite) && m.cash >= 0 && m.joined >= 0);
  }
  const fast = M.ponzi(base);
  const slow = M.ponzi({ ...base, rate: 0.04 });
  assert.ok(fast.collapse && slow.collapse > fast.collapse);
  assert.ok(slow.members - slow.winners > fast.members - fast.winners);
  near(M.annualize(0.1), 2.138, 0.001);
  const p = M.pyramidLevels(6, 100e6);
  assert.ok(p.at(-1).total >= 100e6 && p.at(-2).total < 100e6);
});

test('fake platform: the ledger is right on every possible path', () => {
  const actions = ['try', 'leave', 'test', 'all', 'hold', 'big', 'small', 'withdraw', 'more', 'pay', 'refuse', 'report'];
  let ends = 0;
  const walk = (s, depth) => {
    assert.ok(depth < 10 && s.sent >= 0 && s.back <= 6.2e6);
    if (s.stage === 'end') return void ends++;
    const next = actions.map((a) => M.fakeStep(s, a)).filter((n) => n !== s);
    assert.ok(next.length >= 2, s.stage);
    next.forEach((n) => walk(n, depth + 1));
  };
  walk(M.FAKE_START, 0);
  assert.ok(ends > 20);
  const run = (...a) => a.reduce(M.fakeStep, M.FAKE_START);
  assert.equal(M.fakeLoss(run('leave')), 0);
  assert.equal(M.fakeLoss(run('try', 'test', 'leave')), 4e6);
  near(M.fakeLoss(run('try', 'hold', 'small', 'withdraw', 'refuse', 'report')), 55e6, 1);
});

test('passwords: crack time by hand, breach spreads through reuse and email only', () => {
  near(M.crackSeconds(10, 6, 1000), 500, 1e-6);
  near(M.entropyBits(7776, 4), 51.7, 0.01);
  const a = [{ id: 'email', pw: 'A', mfa: false }, { id: 'forum', pw: 'A', mfa: false, resetVia: 'email' }, { id: 'school', pw: 'C', mfa: false, resetVia: 'email' }, { id: 'bank', pw: 'A', mfa: true }];
  assert.deepEqual(M.breach(a, 'forum'), { forum: 'leak', email: 'reuse', school: 'reset' });
  assert.deepEqual(M.breach(a.map((x) => (x.id === 'email' ? { ...x, mfa: true } : x)), 'forum'), { forum: 'leak' });
  for (const m of D.METHODS) assert.equal(m.cover.length, D.ATTACK_TYPES.length);
});

test('first hour: calling the bank early wins, wiping evidence and recovery fees lose', () => {
  near(M.stillInside(20, 20), Math.exp(-1) * 2.5, 1e-9);
  assert.ok(M.stillInside(60, 20) < M.stillInside(20, 20));
  const f = (...p) => M.firstHour(p, 50e6, 20, 15);
  const best = f('bank', 'lock', 'evidence', 'police', 'passwords', 'warn');
  assert.ok(best.score >= 95);
  assert.ok(f('evidence', 'police', 'bank', 'lock', 'passwords', 'warn').expectedBack < best.expectedBack);
  assert.equal(f('wipe', 'evidence').evidence, false);
  assert.equal(f('evidence', 'wipe').evidence, true);
  assert.equal(f('recover').extraLoss, 15e6);
  assert.equal(f('police').bankAt, null);
});

test('family game: deterministic, coasting fails, planning passes, spending is capped', () => {
  for (const id of Object.keys(M.ATTACKS)) {
    const s = Object.fromEntries(['none', 'even', 'planner'].map((b) => [b, M.gameScore(M.playBot(b, id))]));
    assert.equal(s.none, 0);
    assert.ok(s.even < M.PASS_SCORE && s.planner >= M.PASS_SCORE, JSON.stringify(s));
    assert.deepEqual(M.playBot('planner', id), M.playBot('planner', id));
    const even = { callback: 1, word: 1, mfa: 1, limit: 1, phone: 1, receipt: 1, invest: 1 };
    near(M.playWeek(M.newGame(id), Object.fromEntries(M.MEASURES.map((m) => [m, 10])), 'verify').loss, M.playWeek(M.newGame(id), Object.fromEntries(Object.keys(even).map((m) => [m, 6 / 7])), 'verify').loss, 1);
    assert.equal(M.ATTACKS[id].length, 8);
    for (const a of M.ATTACKS[id]) assert.ok(D.ATTACK_TEXT[a.id] && D.MEMBER_NAMES[a.who], a.id);
  }
  for (const c of M.CALLS) {
    assert.ok(D.CALL_TEXT[c.id]);
    assert.equal(M.callCost(c.week, 'verify'), 0);
    assert.equal(M.callCost(c.week, c.genuine ? 'refuse' : 'pay'), c.amount);
  }
});

test('content: 8 lessons, 3 quiz items each, three languages', () => {
  assert.equal(C.SA_MODULES.length, 8);
  assert.equal(new Set(C.SA_MODULES.map((m) => m.slug)).size, 8);
  const tri = [];
  const walk = (v) => (typeof v?.vi === 'string' ? tri.push(v) : v && typeof v === 'object' && Object.values(v).forEach(walk));
  walk({ ...C });
  walk({ ...D });
  assert.ok(tri.length > 200);
  for (const t of tri) {
    assert.ok(t.vi && t.en && t.zh);
    assert.ok(!CJK_RE.test(t.en) && !CJK_RE.test(t.vi) && !VN_RE.test(t.en) && !VN_RE.test(t.zh), `${t.en} / ${t.zh}`);
  }
  for (const m of C.SA_MODULES) {
    assert.equal(C.SA_QUIZZES[m.id].length, 3);
    for (const q of C.SA_QUIZZES[m.id]) assert.ok(q.correct >= 0 && q.correct < q.options.length);
  }
  for (const s of D.SA_SOURCES) assert.match(s.url, /^https:\/\//);
});

test('interactive strings are complete in three languages', () => {
  const dir = 'src/features/sim/safety';
  const S = "(?:'((?:\\\\.|[^'\\\\])*)'|`((?:\\\\.|[^`\\\\])*)`)";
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
  assert.equal(read('api/core/safety_ssr.php'), renderSafetySsr(), 'run npm run sync:safety-ssr');
  const app = read('src/App.tsx');
  assert.ok(app.indexOf(`${C.SA_BASE}*`) > 0);
  assert.ok(app.indexOf(`${C.SA_BASE}*`) < app.indexOf('/mo-phong/:labSlug/*'));
  const sitemap = read('api/sitemap.php');
  assert.equal(sitemap.split(`'${C.SA_BASE}'`).length, 3);
  for (const m of C.SA_MODULES) assert.equal(sitemap.split(`'${C.SA_BASE}${m.slug}/'`).length, 3, m.slug);
  assert.match(read('api/ssr_render.php'), /core\/safety_ssr\.php/);
  assert.match(read('api/llms.php'), /\/mo-phong\/an-toan-so\//);
  assert.match(read('src/features/sim/simLabsService.ts'), /slugs: \[[^\]]*'an-toan-so'/);
});
