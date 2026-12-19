import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {
  CENTRES,
  FX_PAIRS,
  MAX_QUOTE_AGE_SEC,
  MAX_VND_QUOTE_AGE_SEC,
  POLICY_RATES_AS_OF,
  carryPct,
  centreSessions,
  currencyStrength,
  currencyVnd,
  dealerBook,
  filterPairs,
  fmtHm,
  fxEquivalent,
  fxMarketStatus,
  isLegacySymbol,
  isThinLiquidity,
  isTradable,
  leverageChoices,
  londonNyOverlap,
  marketFill,
  normalizeQuote,
  pairLabelOf,
  pairOf,
  policyRate,
  positionSizeLots,
  priceAtPips,
  quotesById,
  tickOf,
  toPips,
} from '../src/features/sim/forex/forexSimModel.ts';
import { FAQ, LEARN, RULES } from '../src/features/sim/forex/forexSimContent.ts';
import { calculateUnrealizedPnlVne, computeLiquidationPrice } from '../src/features/sim/simExchangeService.ts';

const ROOT = path.resolve(import.meta.dirname, '..');
const VN_RE = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
const CJK_RE = /[\u4e00-\u9fff]/;
const vn = (iso) => new Date(`${iso}+07:00`);

test('pair list: 21 unique pairs with sane specs, all served by the PHP feed', () => {
  assert.equal(FX_PAIRS.length, 21);
  assert.equal(new Set(FX_PAIRS.map((x) => x.symbol)).size, 21);
  const php = fs.readFileSync(path.join(ROOT, 'api/core/forex_sim.php'), 'utf8');
  for (const x of FX_PAIRS) {
    assert.equal(x.symbol, `FX:${x.base}${x.quote}`);
    assert.ok(php.includes(`'${x.symbol}' => '${x.yahoo}'`), `${x.symbol} missing from VNE_SIM_FOREX_PAIRS`);
    assert.ok(x.pip > 0 && x.spreadPips > 0 && x.decimals >= 0);
    assert.ok(tickOf(x) <= x.pip, x.symbol);
    for (const t of [x.name, x.note]) {
      assert.ok(t.vi && t.en && t.zh, `${x.symbol} needs vi/en/zh`);
      assert.ok(CJK_RE.test(t.zh), `${x.symbol} zh text`);
    }
  }
  assert.equal(pairOf('FX:USDJPY').yahoo, 'JPY=X');
  assert.equal(pairOf('FX:USDJPY').pip, 0.01);
  assert.equal(pairOf('FX:USDVND').yahoo, 'USDVND=X');
  assert.equal(pairLabelOf(pairOf('FX:EURUSD')), 'EUR/USD');
  // ESMA-style leverage caps
  assert.deepEqual(leverageChoices(pairOf('FX:EURUSD')), [1, 2, 5, 10, 20, 30]);
  assert.deepEqual(leverageChoices(pairOf('FX:GBPJPY')), [1, 2, 5, 10, 20]);
  assert.deepEqual(leverageChoices(pairOf('FX:USDKRW')), [1, 2, 5, 10]);
  assert.deepEqual(leverageChoices(pairOf('FX:USDVND')), [1, 2, 5]);
});

test('FX week: Monday 05:00 to Saturday 05:00 Vietnam time in winter, 04:00 in summer', () => {
  assert.equal(fxMarketStatus(vn('2026-12-18T21:00:00')).open, true); // Friday evening
  const fri = fxMarketStatus(vn('2026-12-19T04:59:00'));
  assert.equal(fri.open, true);
  assert.equal(new Date(fri.nextChange).toISOString(), '2026-12-18T22:00:00.000Z'); // Sat 05:00 VN
  const sat = fxMarketStatus(vn('2026-12-19T12:00:00'));
  assert.equal(sat.open, false);
  assert.equal(new Date(sat.nextChange).toISOString(), '2026-12-20T22:00:00.000Z'); // Mon 05:00 VN
  assert.equal(fxMarketStatus(vn('2026-12-21T04:59:00')).open, false);
  assert.equal(fxMarketStatus(vn('2026-12-21T05:00:00')).open, true);
  // US daylight saving: opens 04:00 Monday
  assert.equal(fxMarketStatus(vn('2026-07-13T04:00:00')).open, true);
  assert.equal(fxMarketStatus(vn('2026-07-13T03:59:00')).open, false);
});

test('trading centres in Vietnam time follow each city’s daylight saving', () => {
  assert.equal(CENTRES.length, 4);
  const winter = Object.fromEntries(centreSessions(vn('2026-12-16T21:00:00')).map((s) => [s.centre.id, [fmtHm(s.startVn), fmtHm(s.endVn), s.open]]));
  assert.deepEqual(winter.sydney, ['03:00', '12:00', false]); // AEDT UTC+11
  assert.deepEqual(winter.tokyo, ['07:00', '16:00', false]);
  assert.deepEqual(winter.london, ['15:00', '00:00', true]);
  assert.deepEqual(winter.newyork, ['20:00', '05:00', true]);
  const summer = Object.fromEntries(centreSessions(vn('2026-07-15T10:00:00')).map((s) => [s.centre.id, [fmtHm(s.startVn), fmtHm(s.endVn)]]));
  assert.deepEqual(summer.sydney, ['04:00', '13:00']); // AEST UTC+10
  assert.deepEqual(summer.london, ['14:00', '23:00']);
  assert.deepEqual(summer.newyork, ['19:00', '04:00']);
  assert.deepEqual(londonNyOverlap(vn('2026-12-16T21:00:00')), { start: 20 * 60, end: 0 });
  // Weekend: nothing is open
  assert.ok(centreSessions(vn('2026-12-19T16:00:00')).every((s) => !s.open));
  // Only Sydney between the New York close and the Tokyo open
  assert.equal(isThinLiquidity(vn('2026-12-17T06:00:00')), true);
  assert.equal(isThinLiquidity(vn('2026-12-17T21:00:00')), false);
  assert.equal(isThinLiquidity(vn('2026-12-19T06:00:00')), false); // closed, not thin
});

test('quotes normalise and only trade while the market is open and the print is recent', () => {
  const data = {
    items: [
      { id: 'FX:EURUSD', price: 1.04237, prevClose: 1.04021, high: 1.0431, low: 1.03988, time: 1797600300, spark: [1.04, 0, 1.042] },
      { id: 'DXY', price: 106.2, prevClose: 106.5, time: 1797600300 },
      { id: 'BOGUS', price: 1 },
      { id: 'FX:USDJPY', price: 0 },
    ],
    live: true,
  };
  const q = quotesById(data);
  assert.deepEqual(Object.keys(q).sort(), ['DXY', 'FX:EURUSD']);
  assert.equal(q['FX:EURUSD'].changePct, 0.208);
  assert.deepEqual(q['FX:EURUSD'].spark, [1.04, 1.042]);
  assert.equal(normalizeQuote({ id: 'FX:EURUSD', price: 1.1 }).prev, 1.1);

  const eur = pairOf('FX:EURUSD');
  const vnd = pairOf('FX:USDVND');
  const t = 1797600300;
  assert.equal(isTradable(eur, q['FX:EURUSD'], true, (t + 60) * 1000), true);
  assert.equal(isTradable(eur, q['FX:EURUSD'], false, (t + 60) * 1000), false);
  assert.equal(isTradable(eur, q['FX:EURUSD'], true, (t + MAX_QUOTE_AGE_SEC + 1) * 1000), false);
  const vq = normalizeQuote({ id: 'FX:USDVND', price: 26350, time: t });
  assert.equal(isTradable(vnd, vq, true, (t + 3 * 3600) * 1000), true);
  assert.equal(isTradable(vnd, vq, true, (t + MAX_VND_QUOTE_AGE_SEC + 1) * 1000), false);
  assert.equal(isTradable(eur, { ...q['FX:EURUSD'], stale: true }, true, t * 1000), false);
});

test('pips, pipettes and dealer book around the real mid', () => {
  const eur = pairOf('FX:EURUSD');
  assert.equal(toPips(eur, 1.04437 - 1.04237), 20);
  assert.equal(priceAtPips(eur, 'long', 1.04237, 20, 'tp'), 1.04437);
  assert.equal(priceAtPips(eur, 'long', 1.04237, 20, 'sl'), 1.04037);
  assert.equal(priceAtPips(eur, 'short', 1.04237, 20, 'tp'), 1.04037);
  assert.equal(priceAtPips(pairOf('FX:USDJPY'), 'long', 155.123, 15, 'tp'), 155.273);

  const b = dealerBook(eur, 1.04237, 'seed');
  assert.equal(b.spreadPips, 0.6);
  assert.ok(b.bid < 1.04237 && b.ask > 1.04237);
  assert.equal(marketFill(b, 'long'), b.ask);
  assert.equal(marketFill(b, 'short'), b.bid);
  assert.equal(b.asks.length, 6);
  for (let i = 1; i < 6; i++) {
    assert.ok(b.asks[i].price > b.asks[i - 1].price);
    assert.ok(b.bids[i].price < b.bids[i - 1].price);
  }
  assert.deepEqual(dealerBook(eur, 1.04237, 'seed'), b); // deterministic
  assert.equal(dealerBook(eur, 1.04237, 'seed', { thin: true }).spreadPips, 1.2);
  const v = dealerBook(pairOf('FX:USDVND'), 26350.4, 's');
  assert.equal(v.ask - v.bid, 10);
  assert.ok(Number.isInteger(v.bid));
});

test('currency values, lots and pip value', () => {
  const q = quotesById({
    items: [
      { id: 'FX:EURUSD', price: 1.05, prevClose: 1.04, time: 1 },
      { id: 'FX:USDJPY', price: 150, prevClose: 151, time: 1 },
      { id: 'FX:USDVND', price: 26300, time: 1 },
    ],
  });
  const vnd = currencyVnd(q, 25000);
  assert.equal(vnd.USD, 26300);
  assert.equal(vnd.EUR, 27615);
  assert.ok(Math.abs(vnd.JPY - 175.333) < 0.001);
  // 3,000 VNE = 3,000,000 VND of euros
  const eq = fxEquivalent(pairOf('FX:EURUSD'), 3000, vnd);
  assert.ok(Math.abs(eq.baseUnits - 108.637) < 0.001);
  assert.equal(eq.pipValueLotQuote, 10);
  assert.ok(Math.abs(eq.pipValueVne - (eq.baseUnits * 0.0001 * 26300) / 1000) < 1e-9);
  assert.equal(eq.lotNotionalVnd, 2_761_500_000);
  assert.equal(fxEquivalent(pairOf('FX:USDJPY'), 3000, vnd).pipValueLotQuote, 1000);
  // Position sizing: 10,000 USD, 1% risk, 25-pip stop on EUR/USD (10 USD/pip/lot) = 0.4 lot
  assert.equal(positionSizeLots(10000, 1, 25, 10), 0.4);
  assert.equal(positionSizeLots(10000, 1, 0, 10), 0);
});

test('PnL in VNE follows the rate’s percentage move; liquidation keeps FX precision', () => {
  const pos = { id: 'p', marketKind: 'forex', symbol: 'FX:EURUSD', pairLabel: 'EUR/USD', side: 'long', leverage: 30, marginVne: 100, units: 0, entryPriceVne: 1.04, openedAt: '' };
  const { pnlVne } = calculateUnrealizedPnlVne(pos, 1.0452);
  assert.equal(pnlVne, 15); // +0.5% × 30 × 100
  assert.equal(calculateUnrealizedPnlVne({ ...pos, side: 'short' }, 1.0452).pnlVne, -15);
  assert.equal(computeLiquidationPrice(1.04237, 'long', 30), 1.0110989);
  assert.equal(computeLiquidationPrice(26350, 'short', 5), 31093);
});

test('currency strength re-centres daily moves on the average', () => {
  const q = quotesById({
    items: [
      { id: 'FX:EURUSD', price: 1.05, prevClose: 1.04, time: 1 },
      { id: 'FX:USDJPY', price: 150, prevClose: 151, time: 1 },
      { id: 'FX:GBPUSD', price: 1.27, prevClose: 1.27, time: 1 },
    ],
  });
  const s = currencyStrength(q);
  assert.equal(s[0].ccy, 'EUR');
  assert.ok(Math.abs(s.reduce((a, r) => a + r.pct, 0)) < 0.01);
  assert.deepEqual(currencyStrength({}), []);
});

test('policy rates and carry', () => {
  assert.equal(POLICY_RATES_AS_OF, '2026-12-19');
  assert.equal(policyRate('EUR', new Date('2026-12-20T00:00:00Z')).rate, 2.5);
  assert.equal(policyRate('EUR', new Date('2026-12-23T00:00:00Z')).rate, 2.75);
  assert.equal(policyRate('VND', new Date()), null);
  const now = new Date('2026-12-24T00:00:00Z');
  assert.equal(carryPct(pairOf('FX:AUDJPY'), now), 3.35);
  assert.equal(carryPct(pairOf('FX:EURUSD'), now), -1.5);
  assert.equal(carryPct(pairOf('FX:USDVND'), now), null);
});

test('board filter, legacy symbols and content', () => {
  assert.equal(filterPairs(FX_PAIRS, 'vnd', [], '').length, 4);
  assert.equal(filterPairs(FX_PAIRS, 'major', [], '').length, 7);
  assert.deepEqual(filterPairs(FX_PAIRS, 'all', [], 'eur/usd').map((x) => x.symbol), ['FX:EURUSD']);
  assert.ok(filterPairs(FX_PAIRS, 'all', [], 'yen').some((x) => x.symbol === 'FX:USDJPY'));
  assert.ok(filterPairs(FX_PAIRS, 'all', [], 'đồng').length >= 4);
  assert.deepEqual(filterPairs(FX_PAIRS, 'fav', ['FX:USDVND'], '').map((x) => x.symbol), ['FX:USDVND']);
  assert.equal(isLegacySymbol('USDVND'), true);
  assert.equal(isLegacySymbol('FX:USDVND'), false);
  for (const t of [...FAQ.flatMap((f) => [f.q, f.a]), ...RULES, ...LEARN.flatMap((c) => [c.title, c.body])]) {
    assert.ok(VN_RE.test(t.vi), t.vi);
    assert.ok(CJK_RE.test(t.zh), t.zh);
    assert.ok(t.en && !CJK_RE.test(t.en));
  }
});

test('page wiring: real feed, no random prices, SSR block and feeds registered', () => {
  const page = fs.readFileSync(path.join(ROOT, 'src/features/sim/ForexExchangePage.tsx'), 'utf8');
  assert.doesNotMatch(page, /Math\.random/);
  assert.match(page, /useForexFeed/);
  assert.match(page, /isTradable/);
  assert.match(page, /canonicalPath: '\/mo-phong\/san-ngoai-hoi\/'/);
  const hook = fs.readFileSync(path.join(ROOT, 'src/features/sim/forex/useForexFeed.ts'), 'utf8');
  assert.match(hook, /feed=forex_quotes/);
  assert.match(hook, /feed=forex_candles/);
  const feed = fs.readFileSync(path.join(ROOT, 'api/market_feed.php'), 'utf8');
  assert.match(feed, /require_once __DIR__ \. '\/core\/forex_sim\.php'/);
  assert.match(feed, /'forex_quotes', 'forex_candles'/);
  const ssr = fs.readFileSync(path.join(ROOT, 'api/ssr_render.php'), 'utf8');
  assert.match(ssr, /require_once __DIR__ \. '\/core\/forex_sim\.php'/);
  assert.match(ssr, /\$segments\[1\] === 'san-ngoai-hoi'/);
  assert.match(ssr, /vneGetForexQuotes\(false\)/);
});

function php(code) {
  const file = path.join(os.tmpdir(), `forex-${process.pid}-${Math.random().toString(36).slice(2)}.php`);
  const inc = (f) => path.join(ROOT, f).replace(/\\/g, '/');
  fs.writeFileSync(file, `<?php\nrequire '${inc('api/core/macro_commodities.php')}';\nrequire '${inc('api/core/commodity_sim.php')}';\nrequire '${inc('api/core/forex_sim.php')}';\n${code}`);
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

test('PHP: parses a Yahoo FX payload at FX precision and builds missing VND crosses', { skip: !hasPhp && 'php not installed' }, () => {
  const fixture = path.join(ROOT, 'tests/fixtures/yahoo_eurusd_1d.json').replace(/\\/g, '/');
  const r = php(`
    $eur = file_get_contents('${fixture}');
    $usdvnd = str_replace(['EURUSD=X', '1.04237', '1.04021', '1.0431', '1.03988'], ['USDVND=X', '26350', '26340', '26360', '26330'], $eur);
    $jpy = str_replace(['EURUSD=X', '1.04237', '1.04021'], ['JPY=X', '155.2', '155.6'], $eur);
    $items = vneForexBuildItems(['FX:EURUSD' => $eur, 'FX:USDVND' => $usdvnd, 'FX:USDJPY' => $jpy], 1797600400);
    $by = [];
    foreach ($items as $it) $by[$it['id']] = $it;
    echo json_encode(['ids' => array_column($items, 'id'), 'eur' => $by['FX:EURUSD'], 'eurvnd' => $by['FX:EURVND'], 'jpyvnd' => $by['FX:JPYVND']]);
  `);
  assert.deepEqual(r.ids, ['FX:EURUSD', 'FX:USDJPY', 'FX:USDVND', 'FX:EURVND', 'FX:JPYVND']);
  assert.equal(r.eur.price, 1.04237);
  assert.equal(r.eur.prevClose, 1.04021);
  assert.equal(r.eur.low, 1.03982); // intraday bar below the meta day low, kept at 5+ decimals
  assert.equal(r.eur.synthetic, false);
  assert.equal(r.eurvnd.synthetic, true);
  assert.equal(r.eurvnd.price, Math.round(1.04237 * 26350 * 10000) / 10000);
  assert.equal(r.eurvnd.prevClose, Math.round(1.04021 * 26340 * 10000) / 10000);
  assert.equal(r.jpyvnd.price, Math.round((26350 / 155.2) * 10000) / 10000);
});
