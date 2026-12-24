import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { bootstrapCone, correlation, drawdown, driftT, ewmaVol, logReturns, rng, ruleTest, stdev, varianceRatio, weeklyReturns } from '../src/features/market/analysis/stats.ts';
import { analyseSeries, comparePeers, runMarketAnalysis } from '../src/features/market/analysis/engine.ts';
import { CORE, DEFAULT_PEERS, FACTS_FIRST, pageAssets, stockAsset } from '../src/features/market/analysis/assets.ts';
import { toDocx, toHtml, toXlsx } from '../src/features/sim/report/reportExport.ts';

const ROOT = path.resolve(import.meta.dirname, '..');
const DIR = path.join(ROOT, 'src/features/market/analysis');
const DAY = 86_400;
const NOW = Date.UTC(2026, 11, 24, 3);
const near = (a, b, e) => assert.ok(Math.abs(a - b) <= e, `${a} vs ${b}`);
const pts = (vals, end = NOW / 1000) => vals.map((v, i) => ({ t: end - (vals.length - 1 - i) * DAY, v }));
const gauss = (u) => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u());
/** Bước ngẫu nhiên có hạt giống cố định */
const walk = (n, sd, drift = 0, seed = 1) => {
  const u = rng(seed);
  const out = [100];
  while (out.length < n) out.push(out[out.length - 1] * Math.exp(drift + sd * gauss(u)));
  return out;
};
const series = (vals, over = {}) => ({ name: 'ABC', unit: 'đ', source: 'Test', points: pts(vals), tradable: true, vnd: true, ...over });
const input = (over = {}) => ({ lang: 'vi', pageTitle: 'Giá thử', url: 'https://vneconomics.com/x/', at: new Date(NOW), range: '1y', months: 1, amount: 1e8, costPct: 0.4, depositPct: 5, main: series(walk(366, 0.01)), peers: [], facts: null, missing: [], ...over });
const extras = { learner: { name: 'An', group: '', comment: '' }, ai: null };

test('drawdown finds the peak, the trough and the recovery', () => {
  const d = drawdown(pts([100, 120, 90, 110, 121, 115]));
  near(d.max, -0.25, 1e-12);
  assert.equal(d.recoverT, pts([1, 1, 1, 1, 1, 1])[4].t);
});

test('trend and variance statistics tell noise from structure', () => {
  // Trên bước ngẫu nhiên, kiểm định 5% chỉ được báo nhầm khoảng 5% số lần
  let t = 0;
  let z = 0;
  for (let s = 1; s <= 200; s++) {
    const r = logReturns(pts(walk(260, 0.01, 0, s)));
    if (Math.abs(driftT(r)) >= 1.96) t++;
    if (Math.abs(varianceRatio(r, 5).z) >= 1.96) z++;
  }
  assert.ok(t <= 24, `drift false alarms ${t}/200`);
  assert.ok(z <= 24, `variance ratio false alarms ${z}/200`);
  assert.ok(driftT(logReturns(pts(walk(260, 0.01, 0.004, 3)))) > 1.96);
  const flip = Array.from({ length: 200 }, (_, i) => (i % 2 ? 0.01 : -0.01) * (1 + (i % 7) / 20));
  const v = varianceRatio(flip, 5);
  assert.ok(v.vr < 1 && v.z < -1.96, `reversal: ${v.vr} ${v.z}`);
});

test('the range covers about 90% of unseen outcomes and is reproducible', () => {
  let hit = 0;
  const N = 150;
  for (let s = 1; s <= N; s++) {
    const w = walk(271, 0.012, 0, 1000 + s);
    const e = bootstrapCone(logReturns(pts(w.slice(0, 251))), 20, 500).steps.at(-1);
    const ch = w[270] / w[250] - 1;
    if (ch >= e.lo && ch <= e.hi) hit++;
  }
  assert.ok(hit / N >= 0.82 && hit / N <= 0.97, `covered ${hit}/${N}`);
  const r = logReturns(pts(walk(200, 0.01)));
  assert.deepEqual(bootstrapCone(r, 10, 300), bootstrapCone(r, 10, 300));
});

test('the moving-average rule never uses a future price and pays its costs', () => {
  const v = walk(300, 0.015, 0, 5);
  const free = ruleTest(pts(v), 20, 50, 0);
  const paid = ruleTest(pts(v), 20, 50, 2);
  assert.ok(paid.rule < free.rule);
  // Cú nhảy ở phiên cuối không thể đã được biết trước: chỉ người đang giữ mới hưởng
  const up = walk(120, 0.001, 0.003, 2);
  const crash = [...up, up.at(-1) * 0.5];
  assert.ok(ruleTest(pts(crash), 20, 50, 0).rule < -0.3);
});

test('correlation needs overlap, and volatility reacts to recent moves', () => {
  const a = walk(300, 0.01, 0, 8);
  const c = correlation(weeklyReturns(pts(a), pts(a.map((x) => x * 3))));
  near(c.r, 1, 1e-4);
  const n = correlation(weeklyReturns(pts(a), pts(walk(300, 0.01, 0, 9))));
  assert.ok(n.lo < 0 && n.hi > 0);
  const calm = [...Array(200).fill(0).map((_, i) => (i % 2 ? 0.002 : -0.002)), ...Array(20).fill(0).map((_, i) => (i % 2 ? 0.03 : -0.03))];
  assert.ok(ewmaVol(calm) > 2 * stdev(calm.slice(0, 200)));
});

test('short, flat and gappy series do not crash or invent numbers', () => {
  assert.equal(analyseSeries(pts(walk(12, 0.01)), { range: '1y', months: 1, costPct: 0, now: NOW }), null);
  const cases = [Array(100).fill(50), walk(25, 0.01), walk(45, 0.2), [...Array(60).fill(10), ...Array(60).fill(11)]];
  for (const lang of ['vi', 'en', 'zh'])
    for (const vals of cases) {
      const r = runMarketAnalysis(input({ lang, main: series(vals), months: 6 }));
      const text = JSON.stringify([r.findings, r.blocks(360), r.build(extras)]);
      assert.doesNotMatch(text, /NaN|Infinity|undefined/, `${lang} ${vals.length}`);
      assert.ok(r.findings.length > 0);
    }
  const bad = [{ t: NaN, v: 1 }, { t: NOW / 1000, v: 0 }, ...pts(walk(60, 0.01), NOW / 1000 - 5 * DAY)];
  assert.ok(analyseSeries(bad, { range: '1y', months: 1, costPct: 0, now: NOW }).n >= 59);
});

test('markets are compared over the days they share', () => {
  const long = series(walk(360, 0.01, 0, 1));
  const short = series(walk(100, 0.01, 0, 2), { name: 'S' });
  const rows = comparePeers(long, [short], '1y');
  assert.equal(rows.length, 2);
  assert.ok(Math.abs(rows[0].pts[0].t - rows[1].pts[0].t) <= 4 * DAY);
});

test('a report without a price series still carries the page figures', () => {
  const facts = { findings: [{ tone: 'info', text: 'Số liệu trang' }], blocks: [{ t: 'table', title: 'Bảng', head: ['A'], rows: [['1']] }] };
  const r = runMarketAnalysis(input({ main: null, facts }));
  assert.equal(r.stats, null);
  const html = toHtml(r.build(extras), 'x');
  assert.match(html, /Số liệu trang/);
});

test('long gaps in the source are reported, holidays are not', () => {
  const all = pts(walk(366, 0.01));
  const said = (points) => runMarketAnalysis(input({ main: series([], { points }) })).findings.some((f) => /quãng dài/.test(f.text));
  assert.ok(said(all.filter((_, i) => i < 100 || i > 135)));
  assert.ok(!said(all.filter((_, i) => i < 100 || i > 110)));
});

// Luật Chứng khoán: chỉ tổ chức có giấy phép mới được khuyến nghị mua, bán, nắm giữ
const ADVICE = /nên mua|nên bán|nên nắm giữ|khuyến nghị (mua|bán|nắm giữ) (cổ|mã)|giá mục tiêu|điểm mua|điểm bán|cắt lỗ tại|you should (buy|sell|hold)|strong buy|price target|目标价|建议买入|建议卖出/i;
const DISCLAIMER = { vi: /không phải (là )?khuyến nghị/i, en: /not .*(advice|recommendation)/i, zh: /不构成/ };
test('reports in three languages describe data without giving buy or sell advice', () => {
  for (const lang of ['vi', 'en', 'zh'])
    for (const [drift, seed] of [[0.004, 3], [-0.004, 4], [0, 5]]) {
      const r = runMarketAnalysis(input({ lang, main: series(walk(366, 0.012, drift, seed)), peers: [series(walk(366, 0.01, 0, 6), { name: 'P' })] }));
      const text = JSON.stringify(r.build(extras));
      const m = text.replace(/không phải (là )?khuyến nghị[^."]*/gi, '').match(ADVICE);
      assert.equal(m, null, `${lang}: ${m?.[0]}`);
      assert.match(text, DISCLAIMER[lang], lang);
    }
  assert.match(fs.readFileSync(path.join(DIR, 'MarketAnalysis.tsx'), 'utf8'), /Do not recommend buying, selling or holding anything/);
});

test('the raw price table is in the Excel file only', () => {
  const r = runMarketAnalysis(input());
  const doc = r.build(extras);
  const raw = doc.blocks.filter((b) => b.t === 'table' && b.only === 'xlsx');
  assert.equal(raw.length, 1);
  assert.equal(raw[0].rows.length, 366);
  assert.ok(!toHtml(doc, 'x').includes(raw[0].title));
  const utf = (b) => Buffer.from(b).toString('utf8');
  assert.ok(!utf(toDocx(doc, doc.blocks.map(() => null))).includes(raw[0].title));
  assert.ok(toXlsx(doc).length > 1000);
});

test('every market page has something to analyse', async () => {
  globalThis.fetch = async () => ({ ok: false, json: async () => ({}) });
  const pages = JSON.parse(fs.readFileSync(path.join(ROOT, 'api/core/market_pages.json'), 'utf8'));
  const types = Object.keys(DEFAULT_PEERS);
  assert.equal(types.length, 16);
  for (const t of types) assert.ok(JSON.stringify(pages).includes(`"${t}"`), t);
  for (const t of types) {
    const list = await pageAssets(t, 'vi');
    // Danh sách quỹ và nông sản lấy từ máy chủ; khi mất mạng khung phân tích dùng CORE
    if (!['funds', 'agri'].includes(t)) assert.ok(list.length > 0, `${t} has no series`);
    assert.equal(new Set(list.map((a) => a.key)).size, list.length, `${t} repeats a key`);
    const keys = new Set([...CORE, ...list].map((a) => a.key));
    for (const k of DEFAULT_PEERS[t]) assert.ok(keys.has(k), `${t}: ${k}`);
    for (const a of list) for (const l of ['vi', 'en', 'zh']) assert.ok(a.name[l] && a.unit[l] && a.group[l], `${a.key} ${l}`);
  }
  assert.deepEqual([...FACTS_FIRST].sort(), ['calendar', 'interest_rate', 'real_estate']);
});

test('an unknown ticker is not silently replaced by the index', async () => {
  globalThis.fetch = async () => ({ ok: true, json: async () => ({ ok: true, data: { symbol: 'VNINDEX', range: '1y', bars: [{ t: 1, o: 1, h: 1, l: 1, c: 1, v: 1 }, { t: 2, o: 1, h: 1, l: 1, c: 1, v: 1 }] } }) });
  assert.equal(await stockAsset('ZZZ').load('1y').catch(() => null), null);
});

test('nothing is uploaded or stored on the website', () => {
  for (const f of fs.readdirSync(DIR)) {
    const src = fs.readFileSync(path.join(DIR, f), 'utf8');
    assert.doesNotMatch(src, /method:\s*['"](POST|PUT)|sendBeacon|FormData|localStorage\.setItem/, f);
  }
  const header = fs.readFileSync(path.join(ROOT, 'src/features/market/shared/MarketHeader.tsx'), 'utf8');
  assert.doesNotMatch(header, /from '\.\.\/analysis/, 'the analysis must load on demand');
});
