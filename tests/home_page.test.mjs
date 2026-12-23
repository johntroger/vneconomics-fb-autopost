import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { CHANNELS, nextEvent, shortLabTitle, yearOutcomes } from '../src/features/home/homeModel.ts';
import { getSimMenuGroups } from '../src/features/sim/simLabsService.ts';
import { getMarketMenuGroups, MARKET_MENU_ITEMS } from '../src/features/market/marketPages.ts';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const VI = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
const CJK = /[\u4e00-\u9fff]/;
const NOW = 1_798_000_000;
const DAY = 86_400;

test('100 million a year ago: each channel uses the price a buyer really pays and gets', () => {
  const rows = yearOutcomes({
    nowSec: NOW,
    stockCh1y: -5.65,
    usdCh1y: -0.76,
    gold: [{ t: NOW - 365 * DAY, buy: 157e6, sell: 159e6 }, { t: NOW - 900, buy: 130.5e6, sell: 134.5e6 }],
    btc: [{ t: NOW - 365 * DAY, c: 87669 }, { t: NOW - 900, c: 47040 }],
    depositRate: 7.2,
  });
  const v = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  assert.deepEqual(rows.map((r) => r.key), ['deposit', 'usd', 'stock', 'gold', 'btc']);
  assert.ok(Math.abs(v.gold - (100 * 130.5) / 159) < 1e-9, 'gold: buy at sell price, sell at buy price');
  assert.ok(Math.abs(v.btc - (99.24 * 47040) / 87669) < 1e-9, 'bitcoin is converted to dong');
  assert.ok(Math.abs(v.deposit - 107.2) < 1e-9);
});

test('a channel without a full, fresh year of data is left out, never guessed', () => {
  assert.deepEqual(yearOutcomes({ nowSec: NOW }), []);
  const short = [{ t: NOW - 200 * DAY, buy: 1, sell: 1 }, { t: NOW, buy: 1, sell: 1 }];
  const stale = [{ t: NOW - 365 * DAY, buy: 1, sell: 1 }, { t: NOW - 30 * DAY, buy: 1, sell: 1 }];
  assert.deepEqual(yearOutcomes({ nowSec: NOW, gold: short }), []);
  assert.deepEqual(yearOutcomes({ nowSec: NOW, gold: stale }), []);
  const btc = [{ t: NOW - 365 * DAY, c: 2 }, { t: NOW, c: 1 }];
  assert.deepEqual(yearOutcomes({ nowSec: NOW, btc }), [], 'no USD/VND, no dong figure for bitcoin');
  assert.deepEqual(yearOutcomes({ nowSec: NOW, stockCh1y: NaN, depositRate: 0 }), []);
});

test('next event is the nearest high-impact one still ahead', () => {
  const items = [{ t: NOW + 9, impact: 3 }, { t: NOW + 5, impact: 3 }, { t: NOW + 1, impact: 2 }, { t: NOW - 1, impact: 3 }];
  assert.equal(nextEvent(items, NOW), items[1]);
  assert.equal(nextEvent(undefined, NOW), null);
});

test('short lab names stay unique, non-empty and in one language', () => {
  const items = getSimMenuGroups().flatMap((g) => g.items);
  for (const [k, bad] of [['titleVi', CJK], ['titleEn', VI], ['titleEn', CJK], ['titleZh', VI]]) {
    const names = items.map((m) => shortLabTitle(m[k]));
    for (const n of names) {
      assert.ok(n.length > 1);
      assert.doesNotMatch(n, bad);
    }
    assert.equal(new Set(names).size, names.length);
  }
  for (const c of CHANNELS) {
    assert.doesNotMatch(c.name.en + c.name.zh, VI);
    assert.doesNotMatch(c.name.vi + c.name.en, CJK);
  }
});

test('the homepage lists every lab and market page from the shared registries', () => {
  assert.match(read('src/features/home/HomeLabs.tsx'), /getSimMenuGroups\(\)/);
  const markets = read('src/features/home/HomeMarkets.tsx');
  const listed = getMarketMenuGroups().flatMap((g) => g.items);
  assert.equal(listed.length, MARKET_MENU_ITEMS.length - 1);
  for (const m of listed) assert.match(markets, new RegExp(`^    ${m.type}: `, 'm'), `${m.type} has no row on the homepage`);
  const ssr = read('api/ssr_render.php');
  assert.match(ssr.slice(ssr.indexOf('$homeLinks'), ssr.indexOf('$homeLinks as')), /vneMarketPages\(\)/);
});
