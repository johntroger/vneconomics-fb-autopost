import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {
  BORROW_CAP_PCT,
  CARBON_INSTRUMENTS,
  CBAM_PRICES,
  DEFAULT_FX_VND,
  FREE_ALLOCATION_PCT,
  MAX_LIVE_AGE_SEC,
  OFFSET_CAP_PCT,
  SECTORS,
  allQuotes,
  canRetire,
  cbamCoveragePct,
  computeCbam,
  computeCompliance,
  dealerBook,
  feedById,
  formatVndShort,
  fxVnd,
  instrumentOf,
  isLegacySymbol,
  isTradable,
  leverageChoices,
  marginForTons,
  marketFill,
  quoteFor,
  retireBonusVne,
  retirementSerial,
  sessionOf,
  supportsLimit,
  treesForTons,
} from '../src/features/sim/carbon/carbonSimModel.ts';
import { FAQ, GLOSSARY, RULES, SOURCES, TIMELINE } from '../src/features/sim/carbon/carbonSimContent.ts';
import { calculateUnrealizedPnlVne } from '../src/features/sim/simExchangeService.ts';

const ROOT = path.resolve(import.meta.dirname, '..');

const feed = (items) => feedById({ items, live: true, updatedAt: '2026-12-18T12:00:00Z' });

test('instruments: unique CO2: symbols, trilingual text, honest kinds and sources', () => {
  const syms = new Set();
  for (const c of CARBON_INSTRUMENTS) {
    assert.ok(c.symbol.startsWith('CO2:'), c.symbol);
    assert.ok(!syms.has(c.symbol), `duplicate ${c.symbol}`);
    syms.add(c.symbol);
    for (const t of [c.name, c.market, c.source, c.note]) {
      assert.ok(t.vi && t.en && t.zh, `${c.symbol} missing a language`);
    }
    assert.match(c.refAsOf, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(c.refPrice > 0 && c.spreadPct > 0);
    assert.match(c.sourceUrl, /^https:\/\//);
    if (c.kind !== 'reference') assert.ok(c.feedId && c.schedule, `${c.symbol} needs a feed and a schedule`);
    if (c.kind === 'proxy') assert.ok(c.proxyAnchor > 0);
    // Only exchange-traded derivatives can be shorted or leveraged
    if (c.kind === 'reference') {
      assert.equal(c.maxLeverage, 1);
      assert.equal(c.canShort, false);
    }
  }
  assert.equal(instrumentOf('CO2:VN25').refPrice, 130000);
  assert.equal(instrumentOf('CO2:VN25').refAsOf, '2026-06-29');
  assert.equal(instrumentOf('CO2:EUA').kind, 'live');
  assert.equal(instrumentOf('CO2:CCA').kind, 'proxy');
  assert.ok(isLegacySymbol('VNETREE') && isLegacySymbol('EUETS') && !isLegacySymbol('CO2:EUA'));
});

test('quotes: live EUA in EUR → VND/VNE, Milan used when fresher, FX from the feed', () => {
  const f = feed([
    { id: 'EUA', price: 81.45, prevClose: 81.11, time: 1797580967, spark: [81, 81.4] },
    { id: 'EUA_MI', price: 81.49, prevClose: 80.96, time: 1797597574 },
    { id: 'EURVND', price: 27771, time: 1797627344 },
  ]);
  assert.equal(f.EUA.price, 81.49, 'Milan print is newer');
  assert.equal(f.EUA_MI, undefined);
  const fx = fxVnd(f);
  assert.equal(fx.EUR, 27771);
  assert.equal(fx.USD, DEFAULT_FX_VND.USD, 'missing legs fall back');
  const q = quoteFor(instrumentOf('CO2:EUA'), f, fx);
  assert.equal(q.fromFeed, true);
  assert.equal(q.native, 81.49);
  assert.equal(q.vnd, Math.round(81.49 * 27771));
  assert.equal(q.vne, Number(((81.49 * 27771) / 1000).toFixed(3)));
  assert.equal(q.changePct, Number((((81.49 - 80.96) / 80.96) * 100).toFixed(2)));
});

test('quotes: CCA proxy scales KCCA by the auction anchor; reference prices never move', () => {
  const f = feed([{ id: 'KCCA', price: 17.45, prevClose: 17.49, time: 1797627600, spark: [17.344] }]);
  const fx = fxVnd(f);
  const cca = quoteFor(instrumentOf('CO2:CCA'), f, fx);
  const k = 32.88 / 17.344;
  assert.equal(cca.native, Number((17.45 * k).toFixed(4)));
  assert.equal(cca.spark[0], 32.88);
  // Without the ETF, CCA falls back to the auction price and is not live
  const off = quoteFor(instrumentOf('CO2:CCA'), {}, fx);
  assert.equal(off.native, 32.88);
  assert.equal(off.fromFeed, false);
  const all = allQuotes(f, fx);
  assert.equal(all['CO2:VN25'].vnd, 130000);
  assert.equal(all['CO2:VN25'].vne, 130);
  assert.equal(all['CO2:VN25'].changePct, 0);
  assert.equal(all['CO2:UKA'].vnd, Math.round(63.52 * DEFAULT_FX_VND.GBP));
});

test('trading rules: reference always tradable; EUA only in LSE hours on a recent print', () => {
  const eua = instrumentOf('CO2:EUA');
  const vn = instrumentOf('CO2:VN25');
  const fx = DEFAULT_FX_VND;
  // Thu 17 Dec 2026 11:00 London = 18:00 Vietnam
  const open = new Date('2026-12-17T11:00:00Z');
  const fresh = quoteFor(eua, feed([{ id: 'EUA', price: 81, time: open.getTime() / 1000 - 3600 }]), fx);
  assert.equal(sessionOf(eua, open).open, true);
  assert.equal(isTradable(eua, fresh, open, true), true);
  assert.equal(isTradable(eua, fresh, open, false), false, 'cached feed only');
  const old = quoteFor(eua, feed([{ id: 'EUA', price: 81, time: open.getTime() / 1000 - MAX_LIVE_AGE_SEC - 60 }]), fx);
  assert.equal(isTradable(eua, old, open, true), false);
  // Saturday: closed
  const sat = new Date('2026-12-19T11:00:00Z');
  assert.equal(sessionOf(eua, sat).open, false);
  assert.equal(isTradable(eua, fresh, sat, true), false);
  assert.equal(isTradable(vn, quoteFor(vn, {}, fx), sat, false), true);
  assert.equal(supportsLimit(vn), false);
  assert.equal(supportsLimit(eua), true);
  assert.deepEqual(leverageChoices(eua), [1, 2, 5]);
  assert.deepEqual(leverageChoices(vn), [1]);
  // CCA follows NYSE hours: 15:00 New York on Friday 18 Dec 2026
  assert.equal(sessionOf(instrumentOf('CO2:CCA'), new Date('2026-12-18T20:00:00Z')).open, true);
  assert.equal(sessionOf(instrumentOf('CO2:CCA'), new Date('2026-12-18T22:00:00Z')).open, false);
});

test('dealer book: bid < ask around mid, spread ≈ instrument spread, buy at ask / sell at bid', () => {
  for (const c of CARBON_INSTRUMENTS) {
    const q = quoteFor(c, {}, DEFAULT_FX_VND);
    const b = dealerBook(c, q.vne, 'seed');
    assert.ok(b.bid < q.vne && q.vne < b.ask, c.symbol);
    assert.ok(Math.abs(b.spreadPct - c.spreadPct) <= Math.max(0.5, c.spreadPct * 0.25), `${c.symbol} spread ${b.spreadPct}`);
    assert.equal(b.asks.length, 5);
    assert.ok(b.asks.every((l, i) => i === 0 || l.price > b.asks[i - 1].price));
    assert.ok(b.bids.every((l, i) => i === 0 || l.price < b.bids[i - 1].price));
    assert.equal(marketFill(b, 'long'), b.ask);
    assert.equal(marketFill(b, 'short'), b.bid);
    assert.deepEqual(dealerBook(c, q.vne, 'seed'), b, 'deterministic for a seed');
  }
});

test('order sizing and PnL: 0.1 t of EUA at 2,262 VNE with 5x needs 46 VNE margin', () => {
  assert.equal(marginForTons(0.1, 2262, 5), Math.ceil(226.2 / 5));
  assert.equal(marginForTons(1, 130, 1), 130);
  assert.equal(marginForTons(0, 130, 1), 0);
  const pos = { side: 'long', leverage: 5, marginVne: 46, entryPriceVne: 2262, units: 0.1 };
  // EUA +2% → 5x leverage → +10% on margin
  assert.equal(calculateUnrealizedPnlVne(pos, 2262 * 1.02).pnlVne, 4.6);
});

test('retirement: only fully paid longs; bonus never exceeds the cost; serial format', () => {
  assert.equal(canRetire({ marketKind: 'carbon', side: 'long', leverage: 1 }), true);
  assert.equal(canRetire({ marketKind: 'carbon', side: 'short', leverage: 1 }), false);
  assert.equal(canRetire({ marketKind: 'carbon', side: 'long', leverage: 2 }), false);
  assert.equal(canRetire({ marketKind: 'crypto', side: 'long', leverage: 1 }), false);
  assert.equal(retireBonusVne(10, 0), 0, '10 VNE credit earns no bonus');
  assert.equal(retireBonusVne(130, 0), 6);
  assert.equal(retireBonusVne(5000, 0), 15);
  assert.equal(retireBonusVne(5000, 3), 0);
  for (const m of [10, 50, 100, 300, 1000]) assert.ok(retireBonusVne(m, 0) < m);
  assert.equal(treesForTons(1), 45);
  assert.equal(treesForTons(0), 0);
  assert.match(retirementSerial('VNE-TREE', '2026-12-19T03:00:00Z', 'pos_1'), /^VNE-VNETREE-20261219-[0-9A-Z]{4}$/);
});

test('compliance: quota vs emissions, offsets capped at 30% and borrowing at 15% of quota', () => {
  assert.equal(OFFSET_CAP_PCT, 30);
  assert.equal(BORROW_CAP_PCT, 15);
  const steel = SECTORS.find((s) => s.id === 'bfbof');
  const r = computeCompliance({ output: 2_000_000, intensity: 2.05, benchmark: steel.benchmark, allowanceVnd: 130000, offsetVnd: 300000, offsetPct: 50, borrowPct: 0, euaVnd: 2_250_000 });
  assert.equal(r.quota, 3_900_000);
  assert.equal(r.emissions, 4_100_000);
  assert.equal(r.gap, 200_000);
  // offsetPct is clamped to 30% of quota (1.17 Mt) but cannot exceed the gap
  assert.equal(r.offsetUsed, 200_000);
  assert.equal(r.bought, 0);
  assert.equal(r.costVnd, 200_000 * 300000);
  assert.equal(r.savingVnd, 200_000 * 130000 - 200_000 * 300000, 'expensive offsets cost more than allowances');
  assert.equal(r.euCostVnd, 200_000 * 2_250_000);

  const big = computeCompliance({ output: 1_000_000, intensity: 2, benchmark: 1, allowanceVnd: 100, offsetVnd: 50, offsetPct: 30, borrowPct: 15, euaVnd: 0 });
  assert.equal(big.gap, 1_000_000);
  assert.equal(big.offsetUsed, 300_000);
  assert.equal(big.borrowed, 150_000);
  assert.equal(big.bought, 550_000);

  const surplus = computeCompliance({ output: 800_000, intensity: 0.42, benchmark: 0.45, allowanceVnd: 130000, offsetVnd: 0, offsetPct: 0, borrowPct: 0, euaVnd: 0 });
  assert.equal(surplus.gap, -24_000);
  assert.equal(surplus.surplus, 24_000);
  assert.equal(surplus.surplusValueVnd, 24_000 * 130000);
  assert.equal(surplus.costVnd, 0);
});

test('CBAM: coverage follows the EU free-allocation phase-out; Vietnam price deducted; de minimis', () => {
  assert.equal(cbamCoveragePct(2026), 2.5);
  assert.equal(cbamCoveragePct(2030), 48.5);
  assert.equal(cbamCoveragePct(2034), 100);
  assert.equal(cbamCoveragePct(2040), 100);
  assert.deepEqual(Object.keys(FREE_ALLOCATION_PCT).map(Number), [2026, 2027, 2028, 2029, 2030, 2031, 2032, 2033, 2034]);
  assert.deepEqual(CBAM_PRICES.map((p) => p.eur), [75.36, 75.28, 82.32]);
  const r = computeCbam({ tonnes: 50000, intensity: 2.1, year: 2030, cbamEur: 80, eurVnd: 27771, paidVnd: 0 });
  assert.equal(r.embedded, 105000);
  assert.equal(r.certificates, Math.round(105000 * 0.485));
  assert.equal(r.netEur, Math.round(105000 * 0.485 * 80));
  const paid = computeCbam({ tonnes: 50000, intensity: 2.1, year: 2030, cbamEur: 80, eurVnd: 27771, paidVnd: 130000 });
  assert.equal(paid.deductionEur, Math.round(105000 * 0.485 * (130000 / 27771)));
  assert.ok(paid.netEur < r.netEur);
  const huge = computeCbam({ tonnes: 100, intensity: 1, year: 2034, cbamEur: 80, eurVnd: 27771, paidVnd: 10_000_000 });
  assert.equal(huge.netEur, 0, 'deduction never exceeds the gross cost');
  assert.equal(computeCbam({ tonnes: 40, intensity: 2, year: 2034, cbamEur: 80, eurVnd: 27771, paidVnd: 0 }).exempt, true);
});

test('formatting: VND amounts in words per language', () => {
  assert.equal(formatVndShort(1_500_000_000, 'vi'), '1,5 tỷ đồng');
  assert.equal(formatVndShort(26_000_000, 'en'), 'VND 26 m');
  assert.equal(formatVndShort(250_000_000, 'zh'), '2.5 亿越南盾');
});

test('content: trilingual timeline, rules, glossary and FAQ; https sources', () => {
  for (const list of [TIMELINE.map((t) => [t.date, t.title, t.body]), RULES.map((r) => [r.title, r.body]), GLOSSARY.map((g) => [g.term, g.body]), FAQ.map((f) => [f.q, f.a])]) {
    for (const row of list) for (const t of row) assert.ok(t.vi && t.en && t.zh);
  }
  assert.ok(TIMELINE.some((t) => t.title.vi.includes('HNX')));
  assert.ok(FAQ.length >= 4);
  for (const s of SOURCES) assert.match(s.url, /^https:\/\//);
});

test('wiring: page route, menu slug, feeds and SSR block', () => {
  const app = fs.readFileSync(path.join(ROOT, 'src/App.tsx'), 'utf8');
  assert.match(app, /\/mo-phong\/san-tin-chi-carbon\//);
  const hook = fs.readFileSync(path.join(ROOT, 'src/features/sim/carbon/useCarbonFeed.ts'), 'utf8');
  assert.match(hook, /feed=carbon_quotes/);
  assert.match(hook, /feed=carbon_candles/);
  const page = fs.readFileSync(path.join(ROOT, 'src/features/sim/CarbonExchangePage.tsx'), 'utf8');
  assert.ok(!page.includes('Math.random'), 'no random-walk prices on the page');
  const mkt = fs.readFileSync(path.join(ROOT, 'api/market_feed.php'), 'utf8');
  assert.match(mkt, /require_once __DIR__ \. '\/core\/carbon_sim\.php'/);
  assert.match(mkt, /'carbon_quotes', 'carbon_candles'/);
  const ssr = fs.readFileSync(path.join(ROOT, 'api/ssr_render.php'), 'utf8');
  assert.match(ssr, /require_once __DIR__ \. '\/core\/carbon_sim\.php'/);
  assert.match(ssr, /\$segments\[1\] === 'san-tin-chi-carbon'/);
  assert.match(ssr, /vneGetCarbonQuotes\(false\)/);
});

function php(code) {
  const file = path.join(os.tmpdir(), `carbon-${process.pid}-${Math.random().toString(36).slice(2)}.php`);
  const inc = (f) => path.join(ROOT, f).replace(/\\/g, '/');
  fs.writeFileSync(file, `<?php\nrequire '${inc('api/core/macro_commodities.php')}';\nrequire '${inc('api/core/commodity_sim.php')}';\nrequire '${inc('api/core/carbon_sim.php')}';\n${code}`);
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

test('PHP: parses the EUA ETC payload and needs a carbon price to be usable', { skip: !hasPhp && 'php not installed' }, () => {
  const fixture = path.join(ROOT, 'tests/fixtures/yahoo_co2_1d.json').replace(/\\/g, '/');
  const r = php(`
    $co2 = file_get_contents('${fixture}');
    $eurvnd = str_replace(['CO2.L', '81.45', '81.11'], ['EURVND=X', '27771', '27750'], $co2);
    $items = vneCarbonBuildItems(['EUA' => $co2, 'EURVND' => $eurvnd, 'KRBN' => null], 1797600000);
    $fxOnly = vneCarbonBuildItems(['EURVND' => $eurvnd], 1797600000);
    echo json_encode(['ids' => array_column($items, 'id'), 'eua' => $items[0], 'usable' => vneCarbonUsable($items), 'fxOnly' => vneCarbonUsable($fxOnly)]);
  `);
  assert.deepEqual(r.ids, ['EUA', 'EURVND']);
  assert.equal(r.eua.price, 81.45);
  assert.equal(r.eua.prevClose, 81.11);
  assert.equal(r.eua.currency, 'EUR');
  assert.equal(r.usable, true);
  assert.equal(r.fxOnly, false);
});
