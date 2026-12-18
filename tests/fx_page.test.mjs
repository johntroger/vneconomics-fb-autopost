import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  CURRENCIES,
  allCodes,
  compareBanks,
  convertCross,
  convertVia,
  crossRate,
  currencyName,
  dayChange,
  formatAmount,
  formatFxDate,
  formatPct,
  formatRate,
  formatSigned,
  historyStats,
  matchesCurrency,
  midRate,
  nearestFxPoint,
  premiumPct,
  rateTicks,
  sortCodes,
  spreadPct,
} from '../src/features/market/fx/fxModel.ts';
import { buildFxFaq } from '../src/features/market/fx/fxContent.ts';

const ROOT = path.resolve(import.meta.dirname, '..');
const VN_RE = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
const CJK_RE = /[\u4e00-\u9fff]/;

const BANKS = [
  {
    id: 'vcb', name: 'Vietcombank', updatedAt: '09:43 18/12/2026',
    rates: {
      USD: { buyCash: 25900, buyTransfer: 25930, sell: 26270 },
      EUR: { buyCash: 30000, buyTransfer: 30300, sell: 31500 },
      JPY: { buyCash: 160.5, buyTransfer: 162.12, sell: 170.4 },
    },
  },
  { id: 'bidv', name: 'BIDV', updatedAt: '09:35 18/12/2026', rates: { USD: { buyCash: 25863, buyTransfer: 25863, sell: 26243 }, EUR: { buyCash: 30050, buyTransfer: 30200, sell: 31450 } } },
  { id: 'tcb', name: 'Techcombank', updatedAt: '', rates: { USD: { buyCash: 25854, buyTransfer: 25868, sell: 26238, sellCash: 26254 }, CNY: { buyCash: 0, buyTransfer: 3841, sell: 3937 } } },
  { id: 'exim', name: 'Eximbank', updatedAt: '', rates: { USD: { buyCash: 25840, buyTransfer: 25870, sell: 26240 } } },
];

test('VND rates follow each language and keep decimals for yen and won', () => {
  assert.equal(formatRate(26270, 'vi'), '26.270');
  assert.equal(formatRate(26270, 'en'), '26,270');
  assert.equal(formatRate(162.12, 'vi', 'JPY'), '162,12');
  assert.equal(formatRate(17.9, 'en', 'KRW'), '17.90');
  assert.equal(formatRate(3937, 'en', 'CNY'), '3,937');
  assert.equal(formatRate(0, 'vi'), '—');
  assert.equal(formatAmount(26270000, 'vi', 'VND'), '26.270.000');
  assert.equal(formatAmount(38.07, 'en', 'USD'), '38.07');
  assert.equal(formatAmount(0.0000381, 'en', 'USD'), '0.0000381');
  assert.equal(formatSigned(-25, 'vi'), '−25');
  assert.equal(formatSigned(1.5, 'en', 2), '+1.50');
  assert.equal(formatPct(1.234, 'vi'), '+1,23%');
  assert.equal(formatPct(1.234, 'en', 2, false), '1.23%');
});

test('bank comparison finds who pays most and who sells cheapest', () => {
  const usd = compareBanks(BANKS, 'USD');
  assert.equal(usd.quotes.length, 4);
  assert.equal(usd.bestBuyCash.bankId, 'vcb');
  assert.equal(usd.bestBuyTransfer.bankId, 'vcb');
  assert.equal(usd.bestSell.bankId, 'tcb');
  // Only one bank quotes CNY: no "best" badge for a single quote
  const cny = compareBanks(BANKS, 'CNY');
  assert.equal(cny.quotes.length, 1);
  assert.equal(cny.bestSell, null);
  assert.deepEqual(allCodes(BANKS), ['USD', 'EUR', 'JPY', 'CNY']);
});

test('spread, mid price and premium over the world rate', () => {
  const r = BANKS[0].rates.USD;
  assert.equal(Number(spreadPct(r).toFixed(3)), Number((((26270 - 25930) / 25930) * 100).toFixed(3)));
  assert.equal(midRate(r), 26100);
  assert.equal(midRate({ buyCash: 0, buyTransfer: 0, sell: 3937 }), 3937);
  assert.equal(Number(premiumPct(26270, 26062).toFixed(2)), 0.8);
  assert.equal(premiumPct(0, 26062), null);
});

test('converter uses buy price into VND, sell price out of VND, and goes through VND between currencies', () => {
  const rates = BANKS[0].rates;
  assert.equal(convertVia(1000, 'USD', 'VND', rates, 'bank'), 25_930_000);
  assert.equal(convertVia(1000, 'USD', 'VND', rates, 'bank', true), 25_900_000);
  assert.equal(convertVia(26_270_000, 'VND', 'USD', rates, 'bank'), 1000);
  assert.equal(convertVia(1000, 'USD', 'VND', rates, 'mid'), 26_100_000);
  assert.equal(Number(convertVia(100, 'EUR', 'USD', rates, 'bank').toFixed(4)), Number(((100 * 30300) / 26270).toFixed(4)));
  assert.equal(convertVia(5, 'USD', 'USD', rates), 5);
  assert.equal(convertVia(5, 'THB', 'VND', rates), null);
  const cross = { USD: 1, VND: 26062, EUR: 0.85, JPY: 155 };
  assert.equal(convertCross(1, 'USD', 'VND', cross), 26062);
  assert.equal(Number(crossRate('EUR', 'JPY', cross).toFixed(4)), Number((155 / 0.85).toFixed(4)));
  assert.equal(convertCross(1, 'XYZ', 'VND', cross), null);
});

test('history statistics and day-over-day change', () => {
  const day = 86400;
  const pts = [
    { t: 1000 * day, buyCash: 25800, buyTransfer: 25830, sell: 26180 },
    { t: 1001 * day, buyCash: 25900, buyTransfer: 25930, sell: 26300 },
    { t: 1002 * day, buyCash: 25850, buyTransfer: 25880, sell: 26150 },
    { t: 1003 * day, buyCash: 25900, buyTransfer: 25930, sell: 26270 },
  ];
  const s = historyStats(pts);
  assert.equal(s.first, 26180);
  assert.equal(s.last, 26270);
  assert.equal(s.change, 90);
  assert.equal(s.high, 26300);
  assert.equal(s.low, 26150);
  assert.equal(s.lowT, 1002 * day);
  assert.equal(historyStats(pts.slice(0, 1)), null);
  assert.equal(dayChange(pts, 26270), 120);
  assert.equal(dayChange(undefined, 26270), null);
  assert.equal(nearestFxPoint(pts, 1001.4 * day).sell, 26300);
});

test('axis ticks and dates', () => {
  assert.deepEqual(rateTicks(26110, 26320, 5), [26150, 26200, 26250, 26300]);
  const ts = Date.UTC(2026, 11, 18, 5) / 1000; // 12:00 Vietnam time
  assert.equal(formatFxDate(ts, 30), '18/12');
  assert.equal(formatFxDate(ts, 365), '12/2026');
  assert.equal(formatFxDate(ts, 30, true), '18/12/2026');
});

test('search ignores Vietnamese diacritics and finds names in all three languages', () => {
  assert.equal(matchesCurrency('JPY', 'yen nhat'), true);
  assert.equal(matchesCurrency('KRW', 'Won'), true);
  assert.equal(matchesCurrency('CNY', '人民币'), true);
  assert.equal(matchesCurrency('USD', 'euro'), false);
  assert.equal(currencyName('EUR', 'zh'), '欧元');
  assert.deepEqual(sortCodes(['THB', 'ZZZ', 'EUR', 'USD', 'EUR']), ['USD', 'EUR', 'THB', 'ZZZ']);
  assert.equal(new Set(CURRENCIES.map((c) => c.code)).size, CURRENCIES.length);
});

const FAQ_INPUT = {
  usdSell: 26270, usdBuyTransfer: 25930, usdBuyCash: 25900, eurSell: 31500, jpySell: 170.4,
  updatedLabel: '09:43 18/12/2026', bestSellBank: 'Techcombank', bestSellRate: 26238,
  bestBuyBank: 'Vietcombank', bestBuyRate: 25930, bankCount: 4, worldUsd: 26062,
};

test('FAQ embeds live numbers in each language', () => {
  const vi = buildFxFaq('vi', FAQ_INPUT);
  const en = buildFxFaq('en', FAQ_INPUT);
  const zh = buildFxFaq('zh', FAQ_INPUT);
  assert.equal(vi.length, 7);
  assert.equal(en.length, vi.length);
  assert.equal(zh.length, vi.length);
  assert.match(vi[0].a, /26\.270/);
  assert.match(vi[0].a, /Techcombank bán USD rẻ nhất \(26\.238\)/);
  assert.match(en[0].a, /26,270/);
  assert.match(vi[6].a, /26\.270\.000/);
  assert.match(en[2].a, /0\.80%/);
  for (const item of vi) assert.match(item.q + item.a, VN_RE);
  for (const item of zh) assert.match(item.q, CJK_RE);
  for (const item of en) assert.doesNotMatch(item.q + item.a, CJK_RE);
  // Without a second bank the comparison sentence is left out
  const single = buildFxFaq('vi', { ...FAQ_INPUT, bankCount: 1 });
  assert.doesNotMatch(single[0].a, /rẻ nhất/);
});

test('server exposes fx_banks and fx_history and renders a real table for bots', () => {
  const feed = fs.readFileSync(path.join(ROOT, 'api/market_feed.php'), 'utf8');
  assert.match(feed, /'fx_banks', 'fx_history'/);
  assert.match(feed, /require_once __DIR__ \. '\/core\/fx_rates\.php'/);
  const core = fs.readFileSync(path.join(ROOT, 'api/core/fx_rates.php'), 'utf8');
  for (const host of ['vietcombank.com.vn', 'bidv.com.vn', 'techcombank.com', 'eximbank.com.vn']) {
    assert.ok(core.includes(host), `fx_rates.php should read ${host}`);
  }
  assert.match(core, /function vneGetFxBanks\(bool \$allowNetwork = true\)/);
  const ssr = fs.readFileSync(path.join(ROOT, 'api/ssr_render.php'), 'utf8');
  assert.match(ssr, /\$baseCleanPath === '\/ty-gia-ngoai-te\/'/);
  assert.match(ssr, /vneGetFxBanks\(false\)/);
});

test('page wires the new section, FAQ schema and dated title', () => {
  const hub = fs.readFileSync(path.join(ROOT, 'src/features/market/MarketHubPage.tsx'), 'utf8');
  assert.match(hub, /<FxRateSection /);
  assert.match(hub, /mainEntity: fxFaq\.map/);
  assert.match(hub, /activeType === 'forex' \? `\$\{baseTitle\} \$\{todayLabel\}`/);
});
