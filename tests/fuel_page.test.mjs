import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  FUEL_PRODUCTS, TAX_RELIEF_END, applyTaxes, monthlyCost, nextReview, priceAt, priceOf, reviewRows, stepSeries, worldPerLitre, yearStats,
} from '../src/features/market/fuel/fuelModel.ts';
import { buildFuelFaq } from '../src/features/market/fuel/fuelContent.ts';

const root = path.resolve(import.meta.dirname, '..');
const php = (code) => JSON.parse(execFileSync('php', ['-r', `require '${root}/api/core/fuel_history.php'; echo json_encode(${code});`], { encoding: 'utf8' }));
const hasPhp = (() => { try { execFileSync('php', ['-v']); return true; } catch { return false; } })();
const T = (d) => Date.parse(`${d}T15:00:00+07:00`) / 1000;
const hist = [
  { at: '2025-12-25T15:00:00+07:00', prices: { 'ron95-iii': 19000, kerosene: 17000 } },
  { at: '2026-01-08T15:00:00+07:00', prices: { 'ron95-iii': 18500 } },
  { at: '2026-01-15T15:00:00+07:00', prices: { 'ron95-iii': 18700, kerosene: 17500 } },
];

test('reviews: newest first, changes skip reviews that did not list a product', () => {
  const rows = reviewRows(hist);
  assert.equal(rows[0].changes['ron95-iii'], 200);
  assert.equal(rows[0].changes.kerosene, 500);
  assert.equal(rows[1].changes.kerosene, undefined);
  assert.deepEqual(rows[2].changes, {});
});

test('priceAt, yearStats and stepSeries follow the price in force', () => {
  assert.equal(priceAt(hist, 'ron95-iii', T('2026-01-10')), 18500);
  assert.equal(priceAt(hist, 'ron95-iii', T('2025-01-01')), null);
  const s = yearStats(hist, 'ron95-iii', 2026);
  assert.deepEqual([s.ups, s.downs, s.high.v, s.low.v, s.first], [1, 1, 18700, 18500, 19000]);
  assert.equal(yearStats(hist, 'ron95-iii', 2030), null);
  const now = T('2026-01-20');
  const pts = stepSeries(hist, 'ron95-iii', 14, now);
  assert.deepEqual(pts.map((p) => p.v), [19000, 19000, 18500, 18500, 18700, 18700]);
  assert.equal(pts.at(-1).t, now);
  for (let i = 1; i < pts.length; i += 1) assert.ok(pts[i].t > pts[i - 1].t);
});

test('next review is Thursday 15:00 Vietnam time', () => {
  const iso = (s) => new Date(nextReview(Date.parse(s))).toISOString();
  assert.equal(iso('2026-12-22T13:00:00+07:00'), '2026-12-24T08:00:00.000Z');
  assert.equal(iso('2026-12-24T14:59:00+07:00'), '2026-12-24T08:00:00.000Z');
  assert.equal(iso('2026-12-24T15:00:00+07:00'), '2026-12-31T08:00:00.000Z');
});

test('tax what-if: environmental tax skips ethanol, VAT applies on top', () => {
  assert.equal(new Date(TAX_RELIEF_END).toISOString(), '2027-03-31T17:00:00.000Z');
  const e5 = applyTaxes(17340, 'ron92', { env: 1, vat: 10, excise: false });
  assert.equal(e5.env, 3800);
  assert.equal(Math.round(e5.total), 23254);
  const d = applyTaxes(22180, 'do-005s', { env: 1, vat: 10, excise: true });
  assert.equal(d.excise, 0);
  assert.equal(Math.round(d.added), 4418);
  assert.equal(applyTaxes(18040, 'ron95-iii', { env: 0, vat: 0, excise: false }).added, 0);
  // From 1/1/2027 pump prices already include 10% VAT: keeping env=0, vat=10, excise=false leaves added=0
  assert.equal(Math.round(applyTaxes(20790, 'ron95-iii', { env: 0, vat: 10, excise: false }, true).added), 0);
  assert.equal(Math.round(applyTaxes(20790, 'ron95-iii', { env: 1, vat: 10, excise: false }, true).added), 3960);
});

test('calculators', () => {
  assert.deepEqual(monthlyCost(600, 2, 18040), { litres: 12, cost: 216480 });
  assert.ok(Math.abs(worldPerLitre(3.785411784, 26000) - 26000) < 1e-6);
  const fuel = { items: [{ id: 'ron92', zone1: 17340, zone2: 17680 }] };
  assert.equal(priceOf(fuel, 'ron92', 2), 17680);
  assert.equal(priceOf(null, 'ron92'), 0);
});

test('FAQ is complete in three languages, with no Vietnamese left in EN', () => {
  const d = { todayLabel: '22/12/2026', reviewLabel: '17/12/2026', ron95: 18040, ron95Change: -690, e5: 17340, diesel: 22180, dieselChange: -1620, ron95Zone2: 18400, year: 2026, ups: 20, downs: 30, high: 33840, highLabel: '24/03/2026', low: 18040, lowLabel: '17/12/2026' };
  const [vi, en, zh] = ['vi', 'en', 'zh'].map((l) => buildFuelFaq(l, d));
  assert.equal(vi.length, en.length);
  assert.equal(vi.length, zh.length);
  assert.match(vi[0].a, /18\.040 đồng\/lít \(giảm 690 đồng\)/);
  for (const f of en) assert.doesNotMatch(f.q + f.a, /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệịỉĩọỏốồổỗộớờởỡợụủũứừửữựỳỵỷỹ]/i);
  for (const p of FUEL_PRODUCTS) assert.ok(p.name.vi && p.name.en && p.name.zh);
});

test('PHP seed history is ordered, plausible and merges only real changes', { skip: !hasPhp }, () => {
  const seed = php('vneFuelSeedHistory()');
  assert.ok(seed.length >= 109);
  for (let i = 0; i < seed.length; i += 1) {
    if (i) assert.ok(seed[i].at > seed[i - 1].at);
    for (const id of ['ron95-iii', 'ron92', 'do-005s']) assert.ok(seed[i].prices[id] > 15000 && seed[i].prices[id] < 50000, `${seed[i].at} ${id}`);
  }
  assert.deepEqual(seed.at(-1).prices, { 'ron95-v': 23090, 'ron95-iii': 20790, 'ron92': 19950, 'do-0001s': 25760, 'do-005s': 23660, kerosene: 23030 });
  const same = `['at'=>'2027-01-02T02:00:11+07:00','prices'=>['ron95-iii'=>20790,'ron92'=>19950]]`;
  const next = `['at'=>'2027-01-08T15:00:00+07:00','prices'=>['ron95-iii'=>20500,'ron92'=>19950]]`;
  assert.equal(php(`vneMergeFuelHistory([${same}])`).length, seed.length);
  const merged = php(`vneMergeFuelHistory([${same},${next}])`);
  assert.equal(merged.length, seed.length + 1);
  assert.equal(merged.at(-1).prices['ron95-iii'], 18500);
});

test('page is wired into router, sitemap, SSR and the macro page', () => {
  const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
  assert.match(read('src/App.tsx'), /path="\/gia-xang-dau\/\*"/);
  assert.match(read('api/ssr_render.php'), /\$baseCleanPath === '\/gia-xang-dau\/'/);
  assert.match(read('src/features/market/macro/MacroSection.tsx'), /to="\/gia-xang-dau\/"/);
});
