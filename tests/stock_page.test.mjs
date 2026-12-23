import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  breadth,
  findQuote,
  foreignFlow,
  formatBarTime,
  formatMoneyMn,
  formatPct,
  formatPoints,
  formatPrice,
  formatSigned,
  formatVolume,
  heatColor,
  heatmapGroups,
  historyStats,
  indexName,
  isIndexSymbol,
  isLivePhase,
  niceTicks,
  priceTone,
  quotePct,
  searchQuotes,
  sessionPhase,
  sortQuotes,
  topMovers,
  tradeCalc,
  vnClock,
} from '../src/features/market/stock/stockModel.ts';
import { buildStockFaq } from '../src/features/market/stock/stockContent.ts';
import { sectorOf } from '../src/features/market/stock/stockSectors.ts';

const ROOT = path.resolve(import.meta.dirname, '..');
const VN_RE = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
const CJK_RE = /[\u4e00-\u9fff]/;

// Shapes as returned by feed=stock_board (sampled from VPS on 18/12/2026)
const q = (s, ex, p, r, vol, val, fb = 0, fs = 0) => ({
  s, ex, p, r, c: +(r * (ex === 'HNX' ? 1.1 : 1.07)).toFixed(2), f: +(r * (ex === 'HNX' ? 0.9 : 0.93)).toFixed(2), o: r, h: Math.max(p, r), l: Math.min(p || r, r), vol, val, fb, fs,
});
const STOCKS = [
  q('FPT', 'HOSE', 47.85, 47.75, 1747300, 83730.6, 25881.1, 9404.2),
  q('VCB', 'HOSE', 47.15, 46.85, 2073200, 98062.4, 42835.4, 23267.6),
  q('HPG', 'HOSE', 19.9, 19.9, 2148100, 42940.5, 15493, 3003.5),
  q('SSI', 'HOSE', 30.0, 31.5, 900000, 27500, 1000, 30000),
  q('DIG', 'HOSE', 21.4, 20.0, 5000000, 107000, 0, 0),
  q('ABC', 'HOSE', 10.5, 10.0, 1000, 10.5),
  q('SHS', 'HNX', 12.1, 12.0, 807400, 9769.5, 0, 13.3),
  q('XYZ', 'HNX', 0, 8.0, 0, 0),
];

test('numbers follow each language', () => {
  assert.equal(formatPoints(1656.28, 'vi'), '1.656,28');
  assert.equal(formatPoints(1656.28, 'en'), '1,656.28');
  assert.equal(formatPrice(47.85, 'vi'), '47,85');
  assert.equal(formatPrice(0, 'vi'), '—');
  assert.equal(formatSigned(7.65, 'vi'), '+7,65');
  assert.equal(formatSigned(-1.5, 'en'), '−1.50');
  assert.equal(formatSigned(0, 'en'), '0.00');
  assert.equal(formatPct(0.46, 'vi'), '+0,46%');
  assert.equal(formatVolume(1747300, 'vi'), '1,75 tr');
  assert.equal(formatVolume(1747300, 'en'), '1.75M');
  assert.equal(formatVolume(1747300, 'zh'), '174.7万');
  assert.equal(formatMoneyMn(3684010, 'vi'), '3.684 tỷ');
  assert.equal(formatMoneyMn(3684010, 'en'), 'VND 3,684B');
  assert.equal(formatMoneyMn(83730.6, 'vi', false), '83,7');
  assert.equal(formatMoneyMn(-25000, 'vi'), '−25 tỷ');
  assert.equal(formatMoneyMn(3684010, 'zh'), '36,840亿越南盾');
});

test('price colours follow the Vietnamese board convention', () => {
  const ref = { r: 20, c: 21.4, f: 18.6 };
  assert.equal(priceTone(21.4, ref), 'ceil');
  assert.equal(priceTone(18.6, ref), 'floor');
  assert.equal(priceTone(20.5, ref), 'up');
  assert.equal(priceTone(19.5, ref), 'down');
  assert.equal(priceTone(20, ref), 'ref');
  assert.equal(priceTone(0, ref), 'none');
  assert.ok(Math.abs(quotePct(findQuote(STOCKS, 'dig')) - 7) < 1e-9);
});

test('breadth counts advancers, decliners, ceiling and floor per exchange', () => {
  const b = breadth(STOCKS, 'HOSE');
  assert.equal(b.total, 6);
  assert.equal(b.up, 4); // FPT, VCB, DIG (ceiling), ABC
  assert.equal(b.ceil, 1);
  assert.equal(b.down, 1);
  assert.equal(b.flat, 1);
  const hnx = breadth(STOCKS, 'HNX');
  assert.equal(hnx.total, 1, 'untraded stocks are skipped');
});

test('top movers skip illiquid names and rank by value or volume', () => {
  const gainers = topMovers(STOCKS, 'gainers', 3, 'HOSE');
  assert.deepEqual(gainers.map((x) => x.s), ['DIG', 'VCB', 'FPT'], 'ABC traded under 1 billion is left out');
  assert.deepEqual(topMovers(STOCKS, 'losers', 3).map((x) => x.s), ['SSI']);
  assert.equal(topMovers(STOCKS, 'value', 1)[0].s, 'DIG');
  assert.equal(topMovers(STOCKS, 'volume', 1, 'HNX')[0].s, 'SHS');
});

test('foreign flow totals and the most bought and sold stocks', () => {
  const f = foreignFlow(STOCKS, 2);
  assert.ok(Math.abs(f.buyMn - 85209.5) < 0.01);
  assert.ok(Math.abs(f.netMn - (85209.5 - 65688.6)) < 0.01);
  assert.deepEqual(f.topBuy.map((x) => x.s), ['VCB', 'FPT']);
  assert.deepEqual(f.topSell.map((x) => x.s), ['SSI', 'SHS']);
});

test('heatmap groups by sector, biggest value first', () => {
  assert.equal(sectorOf('VCB'), 'bank');
  assert.equal(sectorOf('vhc'), 'agri');
  assert.equal(sectorOf('ZZZ'), 'other');
  const groups = heatmapGroups(STOCKS, ['FPT', 'VCB', 'HPG', 'SSI', 'DIG']);
  assert.equal(groups[0].sector, 'realestate');
  const bank = groups.find((g) => g.sector === 'bank');
  assert.ok(bank && Math.abs(bank.pct - quotePct(findQuote(STOCKS, 'VCB'))) < 1e-9);
  assert.equal(heatColor(0), '#D4A017');
  assert.match(heatColor(3), /^rgba\(5, 150, 105/);
  assert.match(heatColor(-9), /^rgba\(225, 29, 72, 1\.00\)/);
});

test('trading phases in Vietnam time', () => {
  // 18/12/2026 is a Friday; Vietnam is UTC+7
  const at = (hhmm) => new Date(`2026-12-18T${hhmm}:00+07:00`);
  assert.equal(sessionPhase(at('08:30')), 'pre');
  assert.equal(sessionPhase(at('09:05')), 'ato');
  assert.equal(sessionPhase(at('10:49')), 'continuous');
  assert.equal(sessionPhase(at('12:00')), 'lunch');
  assert.equal(sessionPhase(at('14:40')), 'atc');
  assert.equal(sessionPhase(at('14:50')), 'putthrough');
  assert.equal(sessionPhase(at('16:00')), 'closed');
  assert.equal(sessionPhase(new Date('2026-12-19T10:00:00+07:00')), 'weekend');
  assert.ok(isLivePhase('continuous') && !isLivePhase('lunch'));
});

test('history stats, ticks and time labels', () => {
  const bars = [
    { t: 1797379200, o: 100, h: 105, l: 99, c: 104, v: 10 },
    { t: 1797465600, o: 104, h: 110, l: 101, c: 108, v: 20 },
    { t: 1797552000, o: 108, h: 109, l: 95, c: 96, v: 30 },
  ];
  const s = historyStats(bars);
  assert.equal(s.first, 100);
  assert.equal(s.last, 96);
  assert.equal(s.high, 110);
  assert.equal(s.low, 95);
  assert.equal(s.avgVolume, 20);
  assert.ok(Math.abs(s.pct + 4) < 1e-9);
  assert.equal(historyStats(bars.slice(0, 1)), null);
  assert.deepEqual(niceTicks(1640, 1710, 4), [1640, 1660, 1680, 1700]);
  assert.equal(formatBarTime(1797552000, '3m'), '18/12');
  assert.equal(formatBarTime(1797552000 + 3 * 3600, '1d'), '10:00');
  assert.equal(formatBarTime(1797552000, '5y'), '12/2026');
  assert.equal(vnClock('2026-12-18T03:49:30Z'), '10:49:30 18/12/2026');
  assert.equal(vnClock('2026-12-18T03:49:30Z', false), '10:49 18/12/2026');
  assert.equal(indexName('HNXINDEX'), 'HNX-Index');
  assert.ok(isIndexSymbol('VN30') && !isIndexSymbol('FPT'));
});

test('search and sorting of the board', () => {
  assert.deepEqual(searchQuotes(STOCKS, 'sh').map((x) => x.s), ['SHS']);
  assert.deepEqual(searchQuotes(STOCKS, 'p').map((x) => x.s), ['FPT', 'HPG']);
  assert.equal(sortQuotes(STOCKS, 'pct', 'desc')[0].s, 'DIG');
  assert.equal(sortQuotes(STOCKS, 's', 'asc')[0].s, 'ABC');
  assert.equal(sortQuotes(STOCKS, 'fnet', 'asc')[0].s, 'SSI');
});

test('profit calculator includes fees on both sides and 0.1% sell tax', () => {
  const r = tradeCalc({ buyPrice: 25000, sellPrice: 27500, shares: 1000, feePct: 0.15, taxPct: 0.1 });
  assert.equal(r.totalCost, 25037500);
  assert.equal(Math.round(r.sellFee + r.tax), 68750);
  assert.equal(Math.round(r.profit), 25000 * 1000 * 0 + 2393750);
  assert.ok(Math.abs(r.breakEven - 25037500 / 1000 / (1 - 0.0025)) < 1e-6);
  const back = tradeCalc({ buyPrice: 25000, sellPrice: r.breakEven, shares: 1000, feePct: 0.15, taxPct: 0.1 });
  assert.ok(Math.abs(back.profit) < 1e-6, 'selling at break-even gives zero profit');
});

test('FAQ embeds live numbers in each language', () => {
  const input = {
    vnIndex: 1656.28, vnIndexChange: 7.65, vnIndexPct: 0.46, vn30: 1752.3, hnx: 240.13, upcom: 120.93,
    hoseValueMn: 3684010, up: 139, down: 137, flat: 61, foreignNetMn: 19520.9, updatedLabel: '10:49 18/12/2026',
  };
  const vi = buildStockFaq('vi', input);
  const en = buildStockFaq('en', input);
  const zh = buildStockFaq('zh', input);
  assert.equal(vi.length, en.length);
  assert.equal(vi.length, zh.length);
  assert.match(vi[0].a, /1\.656,28 điểm/);
  assert.match(vi[0].a, /3\.684 tỷ đồng/);
  assert.match(vi[4].a, /mua ròng khoảng 19,5 tỷ đồng/);
  assert.match(en[0].a, /1,656\.28 points/);
  assert.match(zh[0].a, /1,656\.28 点/);
  for (const f of vi) assert.ok(VN_RE.test(f.q), `Vietnamese question: ${f.q}`);
  for (const f of en) assert.ok(!VN_RE.test(f.q) && !CJK_RE.test(f.a));
  for (const f of zh) assert.ok(CJK_RE.test(f.q));
  const empty = buildStockFaq('vi', { ...input, vnIndex: 0 });
  assert.ok(!empty[0].a.includes('—'));
});

test('server exposes stock_board and stock_history and renders a real table for bots', () => {
  const feed = fs.readFileSync(path.join(ROOT, 'api/market_feed.php'), 'utf8');
  assert.match(feed, /'stock_board', 'stock_history'/);
  assert.match(feed, /require_once __DIR__ \. '\/core\/stock_prices\.php'/);
  const core = fs.readFileSync(path.join(ROOT, 'api/core/stock_prices.php'), 'utf8');
  for (const host of ['bgapidatafeed.vps.com.vn', 'histdatafeed.vps.com.vn', 'services.entrade.com.vn']) {
    assert.ok(core.includes(host), `stock_prices.php should read ${host}`);
  }
  assert.match(core, /function vneGetStockBoard\(bool \$allowNetwork = true\)/);
  const ssr = fs.readFileSync(path.join(ROOT, 'api/ssr_render.php'), 'utf8');
  assert.match(ssr, /\$baseCleanPath === '\/gia-chung-khoan\/'/);
  assert.match(ssr, /vneGetStockBoard\(false\)/);
});

test('page wires the new section, FAQ schema and dated title, without the broken Simplize widget', () => {
  const hub = fs.readFileSync(path.join(ROOT, 'src/features/market/MarketHubPage.tsx'), 'utf8');
  assert.match(hub, /<StockMarketSection/);
  assert.match(hub, /case 'stock': return stockFaq;/);
  assert.match(hub, /activeType === 'stock'/);
  assert.ok(!hub.includes('SimplizeChartWidget'), 'the paused Simplize embed is gone from the stock page');
});
