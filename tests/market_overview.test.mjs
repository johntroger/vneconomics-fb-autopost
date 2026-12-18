import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  EMPTY_SNAPSHOT,
  buildBrief,
  buildPerfRows,
  depositReturn,
  formatBnVndFromMn,
  formatMillionVnd,
  formatPct,
  formatRate,
  formatUsdCompact,
  overviewSeoDescription,
  perfScale,
  rankPerf,
  realRate,
  seriesChange,
  startOfYearVn,
} from '../src/features/market/overview/overviewModel.ts';
import { buildOverviewFaq } from '../src/features/market/overview/overviewContent.ts';

const ROOT = path.resolve(import.meta.dirname, '..');
const VN_RE = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
const CJK_RE = /[\u4e00-\u9fff]/;
const DAY = 86400;
// 18/12/2026 10:00 Vietnam time
const NOW = Date.UTC(2026, 11, 18, 3, 0, 0) / 1000;

const SNAP = {
  ...EMPTY_SNAPSHOT,
  vnIndex: 1656.28, vnIndexChange: 12.4, vnIndexPct: 0.75, vn30: 1820.5, hnx: 230.1, up: 210, down: 95, flat: 60,
  hoseValueMn: 21_450_000, foreignNetMn: -350_000,
  sjcBuy: 150_500_000, sjcSell: 152_500_000, ringSell: 149_000_000, goldWorldUsd: 4320, goldWorldVnd: 136_900_000,
  goldPremium: 15_600_000, goldPremiumPct: 11.4, goldLive: true,
  btcUsd: 104_250, btcCh24h: -1.8, fearGreed: 38,
  usdSell: 26_380, usdBuy: 26_150, usdMarket: 26_310, bestUsdSellBank: 'BIDV',
  best12: 6.2, best12Bank: 'Cake', avg12: 5.1, big4Avg12: 4.7, bankCount: 34, cpi: 3.4, thisYear: 2026,
  brentUsd: 63.42, brentCh1d: 0.9, ron95: 20_350,
  defiTvl: 118.5e9, defiCh1d: -0.6, stableTotal: 305e9,
};

test('numbers follow each language', () => {
  assert.equal(formatPct(1.234, 'vi'), '+1,23%');
  assert.equal(formatPct(-0.4, 'en'), '−0.40%');
  assert.equal(formatPct(0.001, 'en'), '0.00%');
  assert.equal(formatPct(null, 'vi'), '—');
  assert.equal(formatRate(6.2, 'vi'), '6,20%');
  assert.equal(formatMillionVnd(152_500_000, 'vi'), '152,5 triệu');
  assert.equal(formatMillionVnd(152_500_000, 'en'), '152.5M');
  assert.equal(formatBnVndFromMn(21_450_000, 'vi'), '21.450 tỷ đồng');
  assert.equal(formatBnVndFromMn(350_000, 'en'), '350 bn VND');
  assert.equal(formatUsdCompact(118.5e9, 'en'), '$118.5B');
  assert.equal(formatUsdCompact(118.5e9, 'vi'), '118,5 tỷ USD');
  assert.equal(formatUsdCompact(3.42e12, 'zh'), '3.42 万亿美元');
  assert.equal(formatUsdCompact(118.5e9, 'zh'), '1,185 亿美元');
});

test('real rate uses the Fisher formula', () => {
  assert.ok(Math.abs(realRate(6.2, 3.4) - 2.708) < 0.01);
  assert.ok(realRate(3, 4) < 0);
  assert.equal(realRate(0, 3), null);
});

test('series change looks back to the right point and refuses short series', () => {
  const series = Array.from({ length: 400 }, (_, i) => ({ t: NOW - (399 - i) * DAY, v: 100 + i }));
  // 30 days back: value 469 vs 499
  assert.ok(Math.abs(seriesChange(series, '1m', NOW) - ((499 - 469) / 469) * 100) < 1e-9);
  assert.ok(seriesChange(series, '1y', NOW) > 0);
  const short = series.slice(-10);
  assert.equal(seriesChange(short, '1m', NOW), null);
  assert.equal(seriesChange([{ t: NOW, v: 1 }], '1d', NOW), null);
  // Year start is 1 January in Vietnam time
  assert.equal(new Date((startOfYearVn(NOW) + 7 * 3600) * 1000).toISOString().slice(0, 10), '2026-01-01');
});

test('deposit return is simple interest for the period', () => {
  assert.ok(Math.abs(depositReturn(6.2, '1y', NOW) - 6.2) < 1e-9);
  assert.ok(Math.abs(depositReturn(6.2, '1m', NOW) - (6.2 * 30) / 365) < 1e-9);
  assert.ok(depositReturn(6.2, 'ytd', NOW) > 5.5);
  assert.equal(depositReturn(0, '1y', NOW), null);
});

test('performance rows combine every source and rank best first', () => {
  const vni = Array.from({ length: 300 }, (_, i) => ({ t: NOW - (299 - i) * DAY, v: 1300 + i }));
  const rows = buildPerfRows({
    nowSec: NOW,
    vnIndex: vni,
    vnIndexPct1d: 0.75,
    sjcBar: vni.map((p) => ({ t: p.t, v: p.v * 100_000 })),
    commodities: [
      { symbol: 'GC=F', ch1d: 0.4, ch1w: 1, ch1m: 3, chYtd: 40, ch1y: 45 },
      { symbol: 'BZ=F', ch1d: -1, ch1w: -2, ch1m: -5, chYtd: -12, ch1y: -15 },
    ],
    coins: [{ id: 'bitcoin', ch24h: -1.8, ch7d: 2, ch30d: -8, ch1y: 5 }],
    defiHistory: vni.map((p) => [p.t, p.v * 1e8]),
    defiCh: { ch1d: -0.6 },
    deposit12: 6.2,
  });
  const keys = rows.map((r) => r.key);
  for (const k of ['vnindex', 'sjc', 'deposit', 'gold_world', 'brent', 'btc', 'defi']) assert.ok(keys.includes(k), k);
  assert.ok(!keys.includes('eth'), 'rows without data are dropped');
  assert.equal(rows.find((r) => r.key === 'vnindex').values['1d'], 0.75);
  assert.equal(rows.find((r) => r.key === 'btc').values.ytd, null);
  const ranked = rankPerf(rows, '1y');
  assert.equal(ranked[0].key, 'gold_world');
  assert.equal(ranked[ranked.length - 1].key, 'brent');
  assert.ok(ranked.every((r, i) => i === 0 || ranked[i - 1].value >= r.value));
  assert.equal(perfScale([3.2, -12.5]), 20);
  assert.equal(perfScale([]), 1);
});

test('brief is written in each language from live figures only', () => {
  const vi = buildBrief(SNAP, 'vi');
  assert.equal(vi.length, 7);
  assert.match(vi[0].text, /VN-Index tăng 12,40 điểm \(\+0,75%\) lên 1\.656,28 điểm, 210 mã tăng và 95 mã giảm; khối ngoại bán ròng 350 tỷ đồng\./);
  assert.match(vi.find((b) => b.key === 'rates').text, /lãi thực 2,71%/);
  for (const b of vi) assert.equal(CJK_RE.test(b.text), false, b.text);
  for (const b of buildBrief(SNAP, 'en')) assert.equal(VN_RE.test(b.text) || CJK_RE.test(b.text), false, b.text);
  for (const b of buildBrief(SNAP, 'zh')) assert.equal(VN_RE.test(b.text), false, b.text);
  // Nothing loaded: nothing guessed
  assert.deepEqual(buildBrief(EMPTY_SNAPSHOT, 'vi'), []);
  // A falling market reads "còn", not "lên"
  const down = buildBrief({ ...SNAP, vnIndexChange: -8, vnIndexPct: -0.5 }, 'vi')[0].text;
  assert.match(down, /giảm 8,00 điểm \(−0,50%\) còn/);
});

test('FAQ and SEO description carry today\'s numbers in pure languages', () => {
  for (const lang of ['vi', 'en', 'zh']) {
    const faq = buildOverviewFaq(lang, SNAP, '18/12/2026');
    assert.equal(faq.length, 5);
    const text = faq.map((f) => f.q + f.a).join(' ');
    if (lang === 'en') assert.equal(VN_RE.test(text) || CJK_RE.test(text), false);
    if (lang === 'zh') assert.equal(VN_RE.test(text), false);
    if (lang === 'vi') assert.equal(CJK_RE.test(text), false);
  }
  assert.match(overviewSeoDescription(SNAP, 'vi', '18/12/2026', 'x'), /^Thị trường hôm nay 18\/12\/2026: VN-Index 1\.656,28 \(\+0,75%\), vàng SJC 152,5 triệu đồng\/lượng/);
  assert.equal(overviewSeoDescription(EMPTY_SNAPSHOT, 'en', '18/12/2026', 'fallback'), 'fallback');
});

test('overview is wired into the hub, SSR reads caches, old Simplize showcase is gone', () => {
  const hub = fs.readFileSync(path.join(ROOT, 'src/features/market/MarketHubPage.tsx'), 'utf8');
  assert.match(hub, /<MarketOverviewSection/);
  assert.match(hub, /overviewSeoDescription\(/);
  assert.ok(!fs.existsSync(path.join(ROOT, 'src/features/market/MarketOverviewShowcase.tsx')));
  const sec = fs.readFileSync(path.join(ROOT, 'src/features/market/overview/MarketOverviewSection.tsx'), 'utf8');
  assert.ok(!sec.includes('Simplize'));
  for (const m of sec.matchAll(/\bzh:\s*(['"`])((?:\\.|(?!\1).)*)\1/g)) assert.equal(VN_RE.test(m[2]), false, m[2]);
  const ssr = fs.readFileSync(path.join(ROOT, 'api/ssr_render.php'), 'utf8');
  const block = ssr.slice(ssr.indexOf("if ($baseCleanPath === '/thi-truong/') {"), ssr.indexOf("} elseif ($baseCleanPath === '/gia-vang/')"));
  for (const fn of ['vneGetStockBoard(false)', 'vneGetDomesticGoldBrands(false)', 'vneGetCryptoMarkets(false)', 'vneGetFxBanks(false)', 'vneGetBankRatesFeed(false)', 'vneGetCommodities(false)', 'vneGetDefiOverview(false)']) {
    assert.ok(block.includes(fn), `SSR overview must read ${fn}`);
  }
  assert.match(block, /Thị trường hôm nay /);
});

test('brief states falling prices without a double minus', () => {
  const btc = buildBrief(SNAP, 'vi').find((b) => b.key === 'crypto').text;
  assert.match(btc, /^Bitcoin giảm 1,8% trong 24 giờ/);
  assert.match(buildBrief(SNAP, 'en').find((b) => b.key === 'crypto').text, /^Bitcoin fell 1\.8% in 24 hours/);
});
