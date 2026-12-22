import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import * as m from '../src/features/sim/monetary/mpModels.ts';
import { DEFAULT_PARAMS as P, HISTORY, IMF_B2, SCENARIOS, SNAPSHOT, scenarioParams } from '../src/features/sim/monetary/mpData.ts';
import { MP_FAQ, MP_MODULES, MP_QUIZZES } from '../src/features/sim/monetary/mpContent.ts';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const near = (a, b, eps) => assert.ok(Math.abs(a - b) <= eps, `${a} vs ${b}`);
const VN_RE = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
const CJK_RE = /[\u4e00-\u9fff]/;

/** Duyệt mọi chuỗi {vi,en,zh} trong một đối tượng. */
const eachTri = (o, fn, where = '') => {
  if (!o || typeof o !== 'object') return;
  if (typeof o.vi === 'string') return void fn(o, where);
  for (const [k, v] of Object.entries(o)) eachTri(v, fn, `${where}/${k}`);
};

test('the economy stays at rest when nothing happens', () => {
  for (const x of m.impulse(P, {})) near(Math.abs(x.gap) + Math.abs(x.cpi) + Math.abs(x.fx), 0, 1e-9);
});

test('a rate rise cuts output first, then inflation, and strengthens the dong', () => {
  const r = m.impulse(P, { rateChange: 1, hold: 4 });
  const trough = (k) => r.reduce((b, x, i) => (x[k] < r[b][k] ? i : b), 0);
  assert.ok(r[trough('gap')].gap < -0.2 && r[trough('gap')].gap > -0.6);
  assert.ok(trough('cpi') > trough('gap'), 'inflation reacts later');
  assert.ok(Math.min(...r.map((x) => x.fx)) < 0);
  const imf = m.impulse({ ...P, b2: IMF_B2 }, { rateChange: 1, hold: 4 });
  assert.ok(Math.min(...imf.map((x) => x.gap)) > r[trough('gap')].gap, 'IMF estimate is weaker than the lab default');
});

test('credibility makes disinflation cheaper', () => {
  const lost = [0.15, 0.5, 0.9].map((c) => m.disinflation(P, c, 9).lost);
  assert.ok(lost[0] > lost[1] && lost[1] > lost[2]);
});

test('money creation adds up to the multiplier', () => {
  near(m.moneyMultiplier(0, 0.1, 0), 10, 1e-9);
  assert.ok(m.moneyMultiplier(0.1, 0.03, 0.02) < m.moneyMultiplier(0.05, 0.03, 0.02));
});

test('a peg fails sooner when domestic rates are lower', () => {
  const o = { foreign: 4.13, premium: 1, openness: 1.5, reserves: 90, floor: 66 };
  const low = m.pegRun({ ...o, domestic: 3 });
  const parity = m.pegRun({ ...o, domestic: 5.13 });
  assert.ok(low.broke);
  assert.ok(!parity.broke);
});

test('history covers 2011-2025 and the 2011 inflation peak', () => {
  assert.deepEqual(HISTORY.map((h) => h.y), Array.from({ length: 15 }, (_, i) => 2011 + i));
  assert.equal(Math.max(...HISTORY.map((h) => h.cpi)), HISTORY[0].cpi);
  for (const r of SNAPSHOT) assert.ok(JSON.stringify(r).length > 20);
});

test('every scenario lasts 12 quarters and rewards acting over standing still or easing', () => {
  assert.equal(SCENARIOS.length, 5);
  for (const s of SCENARIOS) {
    assert.equal(s.quarters.length, 12, s.id);
    const p = scenarioParams(s);
    const run = (pol) => m.scorePath(m.runPath(m.initState(s.start, p), p, s.quarters, pol), p).total;
    const rule = run((x) => m.autopilot(x, p));
    const idle = run((x) => m.hold(x, p.creditNeutral));
    const easy = run((x) => ({ rate: Math.max(1, x.rate - 0.5), crawl: 0, sell: 0, credit: 20 }));
    assert.ok(rule > idle && idle > easy, `${s.id}: ${rule} ${idle} ${easy}`);
    for (const v of [rule, idle, easy]) assert.ok(v >= 0 && v <= 100);
  }
});

test('extreme decisions never produce NaN or infinity', () => {
  for (const s of SCENARIOS) {
    const p = scenarioParams(s);
    for (const d of [{ rate: 0, crawl: 0, sell: 20, credit: 40 }, { rate: 25, crawl: 5, sell: -20, credit: 0 }]) {
      for (const x of m.runPath(m.initState(s.start, p), p, s.quarters, () => d)) {
        for (const [k, v] of Object.entries(x)) if (typeof v === 'number') assert.ok(Number.isFinite(v), `${s.id}.${k}`);
      }
    }
  }
});

test('all lab text is trilingual', () => {
  let n = 0;
  eachTri({ MP_MODULES, MP_FAQ, MP_QUIZZES, SCENARIOS, SNAPSHOT }, (t, w) => {
    n++;
    for (const l of ['vi', 'en', 'zh']) assert.ok(t[l]?.trim(), `${w}.${l}`);
    assert.ok(!VN_RE.test(t.en) && !CJK_RE.test(t.en), `${w} EN: ${t.en}`);
    assert.ok(!VN_RE.test(t.zh), `${w} ZH: ${t.zh}`);
    assert.ok(!CJK_RE.test(t.vi), `${w} VI: ${t.vi}`);
  });
  assert.ok(n > 100);
  const dir = 'src/features/sim/monetary';
  for (const f of [...fs.readdirSync(path.join(ROOT, dir)).map((x) => `${dir}/${x}`), 'src/features/sim/MonetaryPolicyPage.tsx']) {
    const src = read(f);
    const count = (k) => [...src.matchAll(new RegExp(`\\b${k}:\\s*['"\`]`, 'g'))].length;
    assert.equal(count('vi'), count('en'), `${f} is missing an English string`);
    assert.equal(count('vi'), count('zh'), `${f} is missing a Chinese string`);
  }
});

test('route, menu, sitemap, llms.txt and server HTML know every lesson', () => {
  assert.equal(MP_MODULES.length, 7);
  assert.equal(new Set(MP_MODULES.map((x) => x.slug)).size, 7);
  const app = read('src/App.tsx');
  assert.ok(app.indexOf('/mo-phong/chinh-sach-tien-te/*') > 0 && app.indexOf('/mo-phong/chinh-sach-tien-te/*') < app.indexOf('/mo-phong/:labSlug'));
  assert.match(read('api/llms.php'), /\/mo-phong\/chinh-sach-tien-te\//);
  assert.match(read('src/features/sim/simLabsService.ts'), /slugs: \[[^\]]*'chinh-sach-tien-te'/);
  const sitemap = read('api/sitemap.php');
  const ssr = read('api/ssr_render.php');
  const esc = (s) => s.replace(/'/g, "\\'");
  for (const s of ['', ...MP_MODULES.map((x) => `${x.slug}/`)]) assert.equal(sitemap.split(`'/mo-phong/chinh-sach-tien-te/${s}'`).length - 1, 2, s);
  for (const x of MP_MODULES) for (const l of ['vi', 'en', 'zh']) for (const t of [x.title[l], x.summary[l]]) assert.ok(ssr.includes(esc(t)), `${x.slug}/${l}`);
  for (const f of MP_FAQ) for (const l of ['vi', 'en', 'zh']) assert.ok(ssr.includes(esc(f.a[l])), f.q.vi);
  execFileSync('php', ['-l', path.join(ROOT, 'api/ssr_render.php')]);
});
