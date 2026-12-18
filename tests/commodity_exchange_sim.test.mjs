import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {
  COMMODITY_CONTRACTS,
  LEGACY_SYMBOLS,
  contractCode,
  contractOf,
  filterContracts,
  futuresEquivalent,
  illustrativeBook,
  isLegacySymbol,
  isOpenLocal,
  isTradable,
  localVnd,
  marketFillVne,
  normalizeQuote,
  parseContractMonth,
  quotesBySymbol,
  rangePosition,
  roundToTick,
  SCHEDULES,
  sessionHoursVn,
  sessionStatus,
  tickValueUsd,
  usdToVne,
  zonedParts,
} from '../src/features/sim/commodity/commoditySimModel.ts';
import { FAQ, LEARN, RULES } from '../src/features/sim/commodity/commoditySimContent.ts';

const ROOT = path.resolve(import.meta.dirname, '..');
const VN_RE = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
const CJK_RE = /[\u4e00-\u9fff]/;
/** Vietnam time → Date. */
const vn = (iso) => new Date(`${iso}+07:00`);

test('contract list: 23 unique Yahoo futures with sane specs, all served by the PHP feed', () => {
  assert.equal(COMMODITY_CONTRACTS.length, 23);
  assert.equal(new Set(COMMODITY_CONTRACTS.map((c) => c.symbol)).size, 23);
  const php = fs.readFileSync(path.join(ROOT, 'api/core/commodity_sim.php'), 'utf8');
  for (const c of COMMODITY_CONTRACTS) {
    assert.match(c.symbol, /^[A-Z]+=F$/);
    assert.ok(php.includes(`'${c.symbol}'`), `${c.symbol} missing from VNE_SIM_COMMODITY_SYMBOLS`);
    assert.ok(c.contractSize > 0 && c.tickUsd > 0, c.symbol);
    assert.ok(SCHEDULES[c.schedule], c.symbol);
    for (const t of [c.name, c.unit, c.sizeUnit, c.note]) {
      assert.ok(t.vi && t.en && t.zh, `${c.symbol} needs vi/en/zh`);
      assert.ok(CJK_RE.test(t.zh), `${c.symbol} zh text`);
    }
  }
  // Exchange tick values everyone quotes
  assert.equal(tickValueUsd(contractOf('GC=F')), 10);
  assert.equal(tickValueUsd(contractOf('CL=F')), 10);
  assert.equal(tickValueUsd(contractOf('ZC=F')), 12.5);
  assert.equal(tickValueUsd(contractOf('KC=F')), 18.75);
  assert.equal(tickValueUsd(contractOf('SI=F')), 25);
  assert.equal(tickValueUsd(contractOf('HG=F')), 12.5);
  // MXV codes only where MXV lists the same underlying
  assert.equal(contractOf('ZC=F').mxv, 'ZCE');
  assert.equal(contractOf('ZW=F').mxv, 'ZWA');
  assert.equal(contractOf('GC=F').mxv, null);
});

test('sessions follow CME/ICE hours and match MXV Vietnam-time tables (winter 2026)', () => {
  const now = vn('2026-12-18T21:00:00');
  assert.deepEqual(sessionHoursVn('globex', now), [{ start: '06:00', end: '05:00', nextDay: true }]);
  assert.deepEqual(sessionHoursVn('grains', now), [
    { start: '08:00', end: '20:45', nextDay: false },
    { start: '21:30', end: '02:20', nextDay: true },
  ]);
  assert.deepEqual(sessionHoursVn('coffee', now), [{ start: '16:15', end: '01:30', nextDay: true }]);
  assert.deepEqual(sessionHoursVn('sugar', now), [{ start: '15:30', end: '01:00', nextDay: true }]);
  // Summer (US daylight saving): one hour earlier in Vietnam
  assert.deepEqual(sessionHoursVn('globex', vn('2026-07-15T12:00:00')), [{ start: '05:00', end: '04:00', nextDay: true }]);

  assert.equal(zonedParts(vn('2026-12-18T21:00:00'), 'America/Chicago').offset, -360);
  // Friday 18/12/2026, Vietnam time
  assert.equal(sessionStatus('globex', vn('2026-12-18T05:30:00')).open, false); // daily break 16:00–17:00 CT
  assert.equal(sessionStatus('globex', vn('2026-12-18T21:00:00')).open, true);
  assert.equal(sessionStatus('grains', vn('2026-12-18T21:00:00')).open, false); // 08:00–08:30 CT pause
  assert.equal(sessionStatus('grains', vn('2026-12-18T21:30:00')).open, true);
  assert.equal(sessionStatus('livestock', vn('2026-12-18T21:00:00')).open, false);
  assert.equal(sessionStatus('coffee', vn('2026-12-18T21:00:00')).open, true);
  // Weekend: closed until Monday morning in Vietnam
  const sat = sessionStatus('globex', vn('2026-12-19T12:00:00'));
  assert.equal(sat.open, false);
  assert.equal(new Date(sat.nextChange).toISOString(), vn('2026-12-21T06:00:00').toISOString());
  const satGrain = sessionStatus('grains', vn('2026-12-19T12:00:00'));
  assert.equal(new Date(satGrain.nextChange).toISOString(), vn('2026-12-21T08:00:00').toISOString());
  // Open session reports when it closes
  const coffee = sessionStatus('coffee', vn('2026-12-18T21:00:00'));
  assert.equal(new Date(coffee.nextChange).toISOString(), vn('2026-12-19T01:30:00').toISOString());
  // Overnight windows continue past local midnight
  assert.equal(isOpenLocal(SCHEDULES.cotton, 1, 60), true); // Mon 01:00 ET (opened Sun 21:00)
  assert.equal(isOpenLocal(SCHEDULES.cotton, 6, 60), false); // Sat 01:00 ET: Friday 21:00 opens no window
});

test('contract months from Yahoo names, including names cut at 31 characters', () => {
  const now = Date.parse('2026-12-18T14:00:00Z');
  assert.deepEqual(parseContractMonth('Coffee Dec 26', now), { month: 12, year: 2026 });
  assert.deepEqual(parseContractMonth('Corn Futures,Mar-2027', now), { month: 3, year: 2027 });
  assert.deepEqual(parseContractMonth('Chicago SRW Wheat Futures,Mar-2', now), { month: 3, year: 2027 });
  assert.deepEqual(parseContractMonth('Sugar #11 Mar 27', now), { month: 3, year: 2027 });
  assert.equal(parseContractMonth('Brent Crude Oil Last Day Financ', now), null);
  assert.equal(contractCode('KC', { month: 12, year: 2026 }), 'KCZ26');
  assert.equal(contractCode('ZCE', { month: 3, year: 2027 }), 'ZCEH27');
  assert.equal(contractCode('BZ', null), 'BZ');
});

test('quotes: US cents become dollars, VNE and local VND conversions', () => {
  const kc = normalizeQuote({ symbol: 'KC=F', contract: 'Coffee Dec 26', currency: 'USX', price: 287.25, prevClose: 279.1, high: 289.1, low: 281.45, volume: 6331, time: 1797600370, spark: [273, 287.25] });
  assert.equal(kc.priceUsd, 2.8725);
  assert.equal(kc.prevUsd, 2.791);
  assert.equal(kc.changePct, 2.92);
  assert.deepEqual(kc.spark, [2.73, 2.8725]);
  assert.equal(normalizeQuote({ symbol: 'X', price: 0 }), null);

  const map = quotesBySymbol({ items: [{ symbol: 'GC=F', currency: 'USD', price: 3654.5, prevClose: 3734.6 }, { symbol: 'HRC=F', price: 1452 }], live: true, updatedAt: '', source: '' });
  assert.deepEqual(Object.keys(map), ['GC=F']); // unknown symbols dropped

  assert.equal(usdToVne(3654.5, 26300), 96113.35);
  assert.equal(usdToVne(2.8725, 26300), 75.547);
  // Gold per tael (lượng = 37.5 g): 3654.5 USD/oz × 1.2057 oz × 26,300
  const tael = localVnd(contractOf('GC=F'), 3654.5, 26300);
  assert.ok(Math.abs(tael - 115_885_000) < 200_000, String(tael));
  // Coffee per kg
  assert.ok(Math.abs(localVnd(contractOf('KC=F'), 2.8725, 26300) - 166_550) < 500);
  assert.equal(localVnd(contractOf('NG=F'), 3.5, 26300), 0);
  assert.equal(rangePosition(5, 0, 10), 50);
});

test('tradable only when the market is open and the print is recent', () => {
  const q = { symbol: 'GC=F', priceUsd: 3654, time: 1_797_600_000, stale: false };
  const nowMs = 1_797_600_000_000 + 10 * 60_000;
  assert.equal(isTradable(q, true, nowMs), true);
  assert.equal(isTradable(q, false, nowMs), false);
  assert.equal(isTradable(q, true, nowMs + 40 * 60_000), false);
  assert.equal(isTradable({ ...q, stale: true }, true, nowMs), false);
  assert.equal(isTradable(undefined, true, nowMs), false);
});

test('illustrative ladder: one tick spread around the real price; market fills cross it', () => {
  const gc = contractOf('GC=F');
  const b = illustrativeBook(gc, 3654.55, 26300, 'GC=F-1');
  assert.equal(b.bids[0].priceUsd, 3654.5);
  assert.equal(b.asks[0].priceUsd, 3654.6);
  assert.equal(b.bids[1].priceUsd, 3654.4);
  assert.equal(b.asks.length, 6);
  // Exactly on a tick: bid one tick lower, ask = last + tick
  const on = illustrativeBook(gc, 3654.5, 26300, 'x');
  assert.equal(on.bids[0].priceUsd, 3654.4);
  assert.equal(on.asks[0].priceUsd, 3654.5);
  assert.ok(b.bids.every((l) => l.contracts >= 1));
  // Same seed → same sizes
  assert.deepEqual(illustrativeBook(gc, 3654.55, 26300, 'GC=F-1'), b);
  assert.equal(marketFillVne(b, 'long'), b.bestAskVne);
  assert.equal(marketFillVne(b, 'short'), b.bestBidVne);
  assert.equal(roundToTick(5.43749, 0.0005, 'floor'), 5.437);
  assert.equal(roundToTick(442.37, 0.25), 442.25);
});

test('futures equivalent of a VNE position', () => {
  const gc = contractOf('GC=F');
  const eq = futuresEquivalent(gc, 961.1335, 3654.5, 26300); // 0.01 oz
  assert.ok(Math.abs(eq.units - 0.01) < 1e-9);
  assert.ok(Math.abs(eq.contractShare - 0.0001) < 1e-9);
  assert.ok(Math.abs(eq.tickPnlVne - 0.0263) < 1e-6); // 0.01 oz × $0.10 × 26,300 / 1,000
  assert.equal(eq.contractNotionalVnd, 3654.5 * 100 * 26300);
});

test('board filter: groups, favourites and accent-insensitive search', () => {
  assert.equal(filterContracts(COMMODITY_CONTRACTS, 'energy', [], '').length, 5);
  assert.deepEqual(filterContracts(COMMODITY_CONTRACTS, 'fav', ['GC=F'], '').map((c) => c.symbol), ['GC=F']);
  assert.deepEqual(filterContracts(COMMODITY_CONTRACTS, 'all', [], 'ca phe').map((c) => c.symbol), ['KC=F']);
  assert.deepEqual(filterContracts(COMMODITY_CONTRACTS, 'all', [], 'zce').map((c) => c.symbol), ['ZC=F']);
});

test('old random-walk symbols are treated as legacy', () => {
  for (const s of LEGACY_SYMBOLS) assert.equal(isLegacySymbol(s), true);
  assert.equal(isLegacySymbol('GC=F'), false);
});

test('content is trilingual', () => {
  assert.ok(FAQ.length >= 6 && LEARN.length >= 6 && RULES.length >= 5);
  for (const t of [...FAQ.flatMap((f) => [f.q, f.a]), ...LEARN.flatMap((l) => [l.title, l.body]), ...RULES]) {
    assert.ok(VN_RE.test(t.vi), t.vi);
    assert.ok(CJK_RE.test(t.zh), t.zh);
    assert.ok(t.en && !VN_RE.test(t.en.replace(/Bộ|Công|Thương/g, '')), t.en);
  }
});

test('page wiring: real feed, no random prices, SSR block and feeds registered', () => {
  const page = fs.readFileSync(path.join(ROOT, 'src/features/sim/CommodityExchangePage.tsx'), 'utf8');
  assert.doesNotMatch(page, /Math\.random/);
  assert.match(page, /useCommodityFeed/);
  assert.match(page, /isTradable/);
  assert.match(page, /canonicalPath: '\/mo-phong\/san-hang-hoa\/'/);
  const hook = fs.readFileSync(path.join(ROOT, 'src/features/sim/commodity/useCommodityFeed.ts'), 'utf8');
  assert.match(hook, /feed=commodity_quotes/);
  assert.match(hook, /feed=commodity_candles/);
  const feed = fs.readFileSync(path.join(ROOT, 'api/market_feed.php'), 'utf8');
  assert.match(feed, /require_once __DIR__ \. '\/core\/commodity_sim\.php'/);
  assert.match(feed, /'commodity_quotes', 'commodity_candles'/);
  const ssr = fs.readFileSync(path.join(ROOT, 'api/ssr_render.php'), 'utf8');
  assert.match(ssr, /require_once __DIR__ \. '\/core\/commodity_sim\.php'/);
  assert.match(ssr, /\$segments\[1\] === 'san-hang-hoa'/);
  assert.match(ssr, /vneGetCommodityQuotes\(false\)/);
});

function php(code) {
  const file = path.join(os.tmpdir(), `commodity-${process.pid}-${Math.random().toString(36).slice(2)}.php`);
  const inc = (f) => path.join(ROOT, f).replace(/\\/g, '/');
  fs.writeFileSync(file, `<?php\nrequire '${inc('api/core/macro_commodities.php')}';\nrequire '${inc('api/core/commodity_sim.php')}';\n${code}`);
  try {
    return JSON.parse(execFileSync('php', [file], { encoding: 'utf8' }));
  } finally {
    fs.rmSync(file, { force: true });
  }
}

let hasPhp = true;
try {
  execFileSync('php', ['-v']);
} catch {
  hasPhp = false;
}

test('PHP parser reads a real Yahoo chart payload', { skip: !hasPhp && 'php not installed' }, () => {
  const fixture = path.join(ROOT, 'tests/fixtures/yahoo_kc_1d.json').replace(/\\/g, '/');
  const r = php(`
    $raw = file_get_contents('${fixture}');
    [$bars] = vneParseYahooCandles($raw);
    echo json_encode([
      'q' => vneParseYahooQuote('KC=F', $raw, 1797601000),
      'bars' => $bars,
      'none' => vneParseYahooQuote('KC=F', null, 1797601000),
      'stale' => vneParseYahooQuote('KC=F', $raw, 1797601000 + 5 * 86400)['stale'],
      'spark' => vneSimSpark(range(1, 100), 5),
    ]);
  `);
  assert.equal(r.q.contract, 'Coffee Dec 26');
  assert.equal(r.q.currency, 'USX');
  assert.equal(r.q.price, 287.25);
  assert.equal(r.q.prevClose, 279.1);
  assert.equal(r.q.high, 289.1);
  assert.equal(r.q.low, 272.1); // intraday bars reach below the meta day low
  assert.equal(r.q.volume, 6331);
  assert.equal(r.q.stale, false);
  assert.equal(r.bars.length, 5); // the bar with a null close is dropped
  assert.deepEqual(r.bars[0], [1797585300, 272.1, 274.45, 272.1, 273, 62]);
  assert.equal(r.none, null);
  assert.equal(r.stale, true);
  assert.deepEqual(r.spark, [1, 25, 50, 75, 100]);
});
