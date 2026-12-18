import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  bookFromQuote,
  bookImbalancePct,
  bookToQuote,
  buildBookFromDepth,
  computeAccountSummary,
  computePerformance,
  cumulativePnlSeries,
  filterPairs,
  formatCompact,
  formatVne,
  historyToCsv,
  parseAggTrade,
  parseMiniTicker,
  previewOrder,
  priceAtPct,
  usdToVne,
  validateTpSl,
} from '../src/features/sim/crypto/cryptoTerminalModel.ts';
import { FAQ, GLOSSARY, LEARN_STEPS } from '../src/features/sim/crypto/cryptoExchangeContent.ts';
import {
  CRYPTO_EXCHANGE_PAIRS,
  computeMarketMakerQuote,
  estimateOrderBookExecution,
} from '../src/features/sim/simExchangeService.ts';

const ROOT = path.resolve(import.meta.dirname, '..');
const VN_RE = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
const CJK_RE = /[\u4e00-\u9fff]/;

const DEPTH = {
  bids: [
    ['0.12650000', '50000'],
    ['0.12640000', '100000'],
    ['0.12630000', '200000'],
  ],
  asks: [
    ['0.12660000', '40000'],
    ['0.12670000', '80000'],
    ['0.12680000', '160000'],
  ],
};

test('pairs: 14 unique Binance USDT pairs, PAXG charts its own Binance symbol', () => {
  assert.equal(CRYPTO_EXCHANGE_PAIRS.length, 14);
  assert.equal(new Set(CRYPTO_EXCHANGE_PAIRS.map((p) => p.symbol)).size, 14);
  for (const p of CRYPTO_EXCHANGE_PAIRS) {
    assert.ok(p.symbol.endsWith('USDT'), p.symbol);
    assert.equal(p.pairLabel, `${p.base}/VNE`);
    assert.equal(p.tvSymbol, `BINANCE:${p.symbol}`);
    assert.ok(p.defaultUsd > 0);
  }
});

test('usdToVne converts at USD/VND ÷ 1,000 with magnitude-aware rounding', () => {
  assert.equal(usdToVne(1, 26200), 26.2);
  assert.equal(usdToVne(44500, 26200), 1165900);
  assert.equal(usdToVne(0.0459, 26200), 1.2026);
  assert.equal(usdToVne(0, 26200), 0);
});

test('buildBookFromDepth builds a VNE ladder: asks high→low, bids high→low, cumulative totals', () => {
  const book = buildBookFromDepth(DEPTH, 26200);
  assert.ok(book);
  assert.equal(book.source, 'binance');
  assert.equal(book.asks.length, 3);
  assert.equal(book.bids.length, 3);
  assert.ok(book.asks[0].priceVne > book.asks[2].priceVne, 'asks descending');
  assert.ok(book.bids[0].priceVne > book.bids[2].priceVne, 'bids descending');
  assert.equal(book.bestAskVne, book.asks[2].priceVne);
  assert.equal(book.bestBidVne, book.bids[0].priceVne);
  assert.ok(book.bestAskVne > book.bestBidVne);
  // cumulative grows away from the mid
  assert.ok(book.bids[2].cumVne > book.bids[0].cumVne);
  assert.ok(book.asks[0].cumVne > book.asks[2].cumVne);
  assert.ok(book.spreadPct > 0 && book.spreadPct < 0.2);
  assert.equal(buildBookFromDepth({ bids: [], asks: [] }, 26200), null);
  assert.equal(buildBookFromDepth(null, 26200), null);
  const imb = bookImbalancePct(book);
  assert.ok(imb > 50, 'this sample book has more bid notional');
});

test('real book plugs into estimateOrderBookExecution: buys fill at the ask, sells at the bid', () => {
  const book = buildBookFromDepth(DEPTH, 26200);
  const quote = bookToQuote(book);
  const buy = estimateOrderBookExecution({ side: 'long', notionalVne: 100, quote });
  const sell = estimateOrderBookExecution({ side: 'short', notionalVne: 100, quote });
  assert.equal(buy.execPriceVne, book.bestAskVne);
  assert.equal(sell.execPriceVne, book.bestBidVne);
  const huge = estimateOrderBookExecution({ side: 'long', notionalVne: 500_000, quote });
  assert.ok(huge.execPriceVne > buy.execPriceVne, 'large order sweeps deeper levels');
  assert.ok(huge.levelsSwept >= 2);
});

test('synthetic fallback book keeps the same orientation', () => {
  const quote = computeMarketMakerQuote({ symbol: 'ADAUSDT', midPriceVne: 3.3, volatilityPct: 2, marketKind: 'crypto' });
  const book = bookFromQuote(quote);
  assert.equal(book.source, 'synthetic');
  assert.equal(book.bestAskVne, book.asks[book.asks.length - 1].priceVne);
  assert.equal(book.bestBidVne, book.bids[0].priceVne);
});

test('stream parsers read Binance aggTrade and miniTicker frames', () => {
  const t = parseAggTrade({ a: 1, p: '0.1265', q: '866.6', T: 1797596144526, m: true }, 26200);
  assert.deepEqual(t, { id: '1', priceVne: 3.3143, qty: 866.6, time: 1797596144526, isSell: true });
  assert.equal(parseAggTrade({}, 26200), null);
  const m = parseMiniTicker({ s: 'BTCUSDT', c: '44000', o: '40000', h: '45000', l: '39000', v: '100', q: '4400000' });
  assert.equal(m.symbol, 'BTCUSDT');
  assert.equal(m.changePct24h, 10);
  assert.equal(m.volumeQuoteUsd, 4400000);
  assert.equal(parseMiniTicker({ s: 'X' }), null);
});

test('validateTpSl catches wrong-side TP/SL and stops beyond liquidation', () => {
  assert.deepEqual(validateTpSl({ side: 'long', entryVne: 100, tpVne: 110, slVne: 95 }), []);
  assert.deepEqual(validateTpSl({ side: 'long', entryVne: 100, tpVne: 90 }), ['tp_wrong_side']);
  assert.deepEqual(validateTpSl({ side: 'short', entryVne: 100, slVne: 95 }), ['sl_wrong_side']);
  assert.deepEqual(validateTpSl({ side: 'long', entryVne: 100, slVne: 80, liqVne: 82 }), ['sl_beyond_liq']);
  assert.deepEqual(validateTpSl({ side: 'short', entryVne: 100, tpVne: 90, slVne: 105, liqVne: 118 }), []);
});

test('priceAtPct and previewOrder compute TP/SL, liquidation and reward/risk', () => {
  assert.equal(priceAtPct('long', 100, 5, 'tp'), 105);
  assert.equal(priceAtPct('long', 100, 3, 'sl'), 97);
  assert.equal(priceAtPct('short', 100, 5, 'tp'), 95);
  assert.equal(priceAtPct('short', 100, 3, 'sl'), 103);

  const p = previewOrder({ side: 'long', marginVne: 100, leverage: 5, entryVne: 100, feeRate: 0.001, tpVne: 104, slVne: 98 });
  assert.equal(p.notionalVne, 500);
  assert.equal(p.qty, 5);
  assert.equal(p.feeVne, 0.1);
  assert.equal(p.liqVne, 82);
  assert.equal(p.liqDistancePct, 18);
  assert.equal(p.pnlAtTpVne, 20);
  assert.equal(p.pnlAtSlVne, -10);
  assert.equal(p.riskReward, 2);
  const spot = previewOrder({ side: 'long', marginVne: 50, leverage: 1, entryVne: 10, feeRate: 0.001 });
  assert.equal(spot.liqVne, undefined);
});

const H = (over) => ({
  id: Math.random().toString(36),
  marketKind: 'crypto',
  symbol: 'BTCUSDT',
  pairLabel: 'BTC/VNE',
  side: 'long',
  leverage: 1,
  marginVne: 100,
  entryPriceVne: 100,
  exitPriceVne: 110,
  pnlVne: 10,
  feeVne: 0.1,
  reason: 'manual',
  settledAt: '2026-12-18T10:00:00.000Z',
  ...over,
});

test('computePerformance: win rate, profit factor, reasons', () => {
  const hist = [
    H({ pnlVne: 30, reason: 'take_profit', settledAt: '2026-12-18T10:00:00Z' }),
    H({ pnlVne: -10, reason: 'stop_loss', settledAt: '2026-12-18T11:00:00Z' }),
    H({ pnlVne: -20, reason: 'liquidated', settledAt: '2026-12-18T12:00:00Z' }),
    H({ pnlVne: 20, settledAt: '2026-12-18T13:00:00Z' }),
  ];
  const perf = computePerformance(hist);
  assert.equal(perf.trades, 4);
  assert.equal(perf.winRatePct, 50);
  assert.equal(perf.totalPnlVne, 20);
  assert.equal(perf.profitFactor, 1.67);
  assert.equal(perf.avgWinVne, 25);
  assert.equal(perf.avgLossVne, -15);
  assert.equal(perf.bestVne, 30);
  assert.equal(perf.worstVne, -20);
  assert.equal(perf.tpHits, 1);
  assert.equal(perf.slHits, 1);
  assert.equal(perf.liquidations, 1);
  assert.equal(computePerformance([]).trades, 0);
  assert.equal(computePerformance([H({ pnlVne: 5 })]).profitFactor, Infinity);
  // newest-first input is re-ordered oldest-first
  assert.deepEqual(cumulativePnlSeries([...hist].reverse()), [30, 20, 0, 20]);
});

test('historyToCsv escapes cells and keeps one row per trade', () => {
  const csv = historyToCsv([H({ pairLabel: 'A,B' })]);
  const lines = csv.split('\n');
  assert.equal(lines.length, 2);
  assert.ok(lines[0].startsWith('settled_at,pair,side'));
  assert.ok(lines[1].includes('"A,B"'));
});

test('computeAccountSummary: equity = balance + locked margin + open orders + unrealised (loss capped at margin)', () => {
  const pos = [
    { id: '1', marketKind: 'crypto', symbol: 'BTCUSDT', pairLabel: 'BTC/VNE', side: 'long', leverage: 2, marginVne: 100, units: 2, entryPriceVne: 100, openedAt: '' },
    { id: '2', marketKind: 'crypto', symbol: 'ETHUSDT', pairLabel: 'ETH/VNE', side: 'short', leverage: 5, marginVne: 50, units: 1, entryPriceVne: 100, openedAt: '' },
  ];
  const s = computeAccountSummary(1000, pos, 25, { BTCUSDT: 110, ETHUSDT: 150 });
  assert.equal(s.lockedMarginVne, 150);
  assert.equal(s.unrealizedVne, 20 - 50); // ETH short loss capped at its 50 margin
  assert.equal(s.equityVne, 1000 + 150 + 25 - 30);
});

test('filterPairs searches name/ticker without diacritics and honours favourites', () => {
  assert.deepEqual(filterPairs(CRYPTO_EXCHANGE_PAIRS, 'sol', [], false).map((p) => p.base), ['SOL']);
  assert.deepEqual(filterPairs(CRYPTO_EXCHANGE_PAIRS, 'vang so', [], false).map((p) => p.base), ['PAXG']);
  assert.deepEqual(filterPairs(CRYPTO_EXCHANGE_PAIRS, '', ['ETHUSDT'], true).map((p) => p.base), ['ETH']);
});

test('formatters follow the page language', () => {
  assert.equal(formatVne(1165900, 'vi'), '1.165.900,0');
  assert.equal(formatVne(3.3143, 'en'), '3.3143');
  assert.equal(formatCompact(2.5e9, 'vi'), '2,5 tỷ');
  assert.equal(formatCompact(2.5e9, 'en'), '2.5B');
  assert.equal(formatCompact(2.5e9, 'zh'), '25亿');
});

test('teaching copy is complete and language-pure in vi / en / zh', () => {
  const all = [...LEARN_STEPS.flatMap((s) => [s.title, s.body]), ...GLOSSARY.flatMap((g) => [g.term, g.def]), ...FAQ.flatMap((f) => [f.q, f.a])];
  assert.ok(FAQ.length >= 5 && GLOSSARY.length >= 8 && LEARN_STEPS.length === 3);
  for (const t of all) {
    assert.ok(t.vi && t.en && t.zh);
    assert.ok(!CJK_RE.test(t.vi), t.vi);
    assert.ok(!VN_RE.test(t.en) && !CJK_RE.test(t.en), t.en);
    assert.ok(!VN_RE.test(t.zh) && CJK_RE.test(t.zh), t.zh);
  }
  assert.ok(FAQ.some((f) => f.a.vi.includes('05/2025/NQ-CP')), 'legal FAQ cites the pilot resolution');
});

test('page wiring: real feed, FAQ JSON-LD, SSR and sim hub description', () => {
  const page = fs.readFileSync(path.join(ROOT, 'src/features/sim/CryptoExchangePage.tsx'), 'utf8');
  const feed = fs.readFileSync(path.join(ROOT, 'src/features/sim/crypto/useCryptoTerminalFeed.ts'), 'utf8');
  const ssr = fs.readFileSync(path.join(ROOT, 'api/ssr_render.php'), 'utf8');
  assert.ok(page.includes('useCryptoTerminalFeed') && page.includes("'@type': 'FAQPage'"));
  assert.ok(feed.includes('/depth?symbol=') && feed.includes('@aggTrade') && feed.includes('@miniTicker'));
  assert.ok(feed.includes('/^\\/zh(\\/|$)/i'), 'zh pages must not open Binance sockets');
  assert.ok(ssr.includes("$segments[1] === 'san-crypto'"), 'SSR block for /mo-phong/san-crypto/');
});
