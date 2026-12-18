import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {
  accountSummary,
  addTradingDays,
  bandFor,
  bandForTradeDate,
  buyLockVne,
  conditionalTrigger,
  evaluatePendingOrder,
  exchangePhase,
  fillFromBook,
  historyToCsv,
  isMarketable,
  isOnTick,
  isSettled,
  lotView,
  maxBuyQty,
  nextTradingDate,
  orderTradeDate,
  performance,
  previewOrder,
  roundToTick,
  sellableQty,
  settleDateFor,
  stepTick,
  tickSize,
  typeAllowed,
  validateOrder,
  vnParts,
} from '../src/features/sim/stock/stockSimModel.ts';
import { FAQ, GLOSSARY, RULES, companyName } from '../src/features/sim/stock/stockSimContent.ts';

const ROOT = path.resolve(import.meta.dirname, '..');
const VN_RE = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
const CJK_RE = /[\u4e00-\u9fff]/;

/** Vietnam time → Date. */
const vn = (iso) => new Date(`${iso}+07:00`);
const at = (iso) => vnParts(vn(iso));

const FPT = { s: 'FPT', ex: 'HOSE', p: 47.05, r: 47.75, c: 51, f: 44.45, o: 48, h: 48.35, l: 47.05, vol: 8062600, val: 1, fb: 0, fs: 0, bids: [[47.05, 42300], [47, 263200], [46.95, 9700]], asks: [[47.1, 8500], [47.15, 56200], [47.2, 31400]] };

test('Vietnam clock, trading days and T+2 settlement', () => {
  assert.deepEqual(at('2026-12-18T10:05:00'), { date: '2026-12-18', hm: 1005, weekday: 5 });
  assert.equal(nextTradingDate('2026-12-18'), '2026-12-21'); // Friday → Monday
  assert.equal(addTradingDays('2026-12-17', 2), '2026-12-21');
  assert.equal(settleDateFor('2026-12-18'), '2026-12-22');
  assert.equal(orderTradeDate(at('2026-12-18T14:40:00')), '2026-12-18');
  assert.equal(orderTradeDate(at('2026-12-18T14:50:00')), '2026-12-21');
  assert.equal(orderTradeDate(at('2026-12-19T10:00:00')), '2026-12-21');
  assert.equal(isSettled('2026-12-22', at('2026-12-22T12:59:00')), false);
  assert.equal(isSettled('2026-12-22', at('2026-12-22T13:00:00')), true);
  assert.equal(isSettled(undefined, at('2026-12-22T09:00:00')), true);
});

test('session phases per exchange and allowed order types', () => {
  assert.equal(exchangePhase('HOSE', vn('2026-12-18T09:05:00')), 'ato');
  assert.equal(exchangePhase('HNX', vn('2026-12-18T09:05:00')), 'continuous');
  assert.equal(exchangePhase('HOSE', vn('2026-12-18T14:35:00')), 'atc');
  assert.equal(exchangePhase('HOSE', vn('2026-12-19T10:00:00')), 'weekend');
  assert.equal(typeAllowed('MP', 'HOSE', 'continuous'), true);
  assert.equal(typeAllowed('MP', 'HOSE', 'lunch'), false);
  assert.equal(typeAllowed('ATO', 'HOSE', 'continuous'), false);
  assert.equal(typeAllowed('ATO', 'HOSE', 'closed'), true);
  assert.equal(typeAllowed('ATO', 'HNX', 'pre'), false);
});

test('HOSE and HNX tick sizes, rounding and price bands', () => {
  assert.equal(tickSize(9.5, 'HOSE'), 0.01);
  assert.equal(tickSize(27.2, 'HOSE'), 0.05);
  assert.equal(tickSize(92.4, 'HOSE'), 0.1);
  assert.equal(tickSize(11.8, 'HNX'), 0.1);
  assert.equal(isOnTick(47.05, 'HOSE'), true);
  assert.equal(isOnTick(47.03, 'HOSE'), false);
  assert.equal(isOnTick(11.85, 'HNX'), false);
  assert.equal(roundToTick(47.03, 'HOSE', 'down'), 47);
  assert.equal(roundToTick(47.03, 'HOSE', 'up'), 47.05);
  assert.equal(stepTick(49.95, 'HOSE', 1), 50);
  assert.equal(stepTick(50, 'HOSE', -1), 49.95);
  assert.equal(stepTick(50, 'HOSE', 1), 50.1);
  // FPT ref 47.75: ceiling 51.09 → 51.0 rounded down, floor 44.41 → 44.45 rounded up (matches the VPS board)
  assert.deepEqual(bandFor(47.75, 'HOSE'), { ref: 47.75, ceil: 51, floor: 44.45 });
  assert.deepEqual(bandFor(12, 'HNX'), { ref: 12, ceil: 13.2, floor: 10.8 });
  // Next session: today's close is the new reference
  assert.deepEqual(bandForTradeDate(FPT, '2026-12-18', '2026-12-18'), { ref: 47.75, ceil: 51, floor: 44.45 });
  assert.equal(bandForTradeDate(FPT, '2026-12-18', '2026-12-21').ref, 47.05);
});

test('fees, tax, break-even, blocked VNE and max quantity', () => {
  const b = previewOrder('buy', 100, 47.1);
  assert.equal(b.gross, 4710);
  assert.ok(Math.abs(b.fee - 7.065) < 1e-9);
  assert.ok(Math.abs(b.breakEven - (47.1 * 1.0015) / 0.9975) < 1e-9);
  const s = previewOrder('sell', 100, 50);
  assert.ok(Math.abs(s.fee - 7.5) < 1e-9 && Math.abs(s.tax - 5) < 1e-9 && Math.abs(s.net - 4987.5) < 1e-9);
  assert.equal(buyLockVne(10, 47.1), 472); // 471.7065 rounded up
  assert.equal(maxBuyQty(500, 47.1), 10);
  assert.equal(maxBuyQty(9000, 47.1), 100);
  assert.equal(maxBuyQty(30, 47.1), 0);
});

test('order validation follows lot, tick, band, session, cash and T+2 rules', () => {
  const base = { side: 'buy', type: 'LO', qty: 10, price: 47.1, ex: 'HOSE', phase: 'continuous', band: { ref: 47.75, ceil: 51, floor: 44.45 }, cash: 1000, sellable: 0 };
  assert.deepEqual(validateOrder(base), []);
  assert.match(validateOrder({ ...base, qty: 150 })[0].vi, /bội số của 100/);
  assert.match(validateOrder({ ...base, type: 'MP' })[0].vi, /Lô lẻ/);
  assert.match(validateOrder({ ...base, price: 47.12 })[0].vi, /bước giá/);
  assert.match(validateOrder({ ...base, price: 52 })[0].vi, /biên độ/);
  assert.match(validateOrder({ ...base, cash: 100 })[0].vi, /Không đủ VNE/);
  assert.match(validateOrder({ ...base, qty: 100, type: 'MP', phase: 'lunch', cash: 99999 })[0].vi, /phiên khớp lệnh liên tục/);
  assert.match(validateOrder({ ...base, side: 'sell', sellable: 0 })[0].vi, /T\+2/);
  assert.deepEqual(validateOrder({ ...base, side: 'sell', sellable: 10 }), []);
  for (const e of validateOrder({ ...base, qty: 150, price: 52, cash: 1 })) {
    assert.ok(!VN_RE.test(e.zh) && CJK_RE.test(e.zh), `zh message: ${e.zh}`);
    assert.ok(!VN_RE.test(e.en), `en message: ${e.en}`);
  }
});

test('marketable orders walk the real 3-level book', () => {
  assert.equal(isMarketable('buy', 47.1, FPT), true);
  assert.equal(isMarketable('buy', 47.05, FPT), false);
  assert.equal(isMarketable('sell', 47.05, FPT), true);
  const small = fillFromBook('buy', 100, FPT, 47.05);
  assert.equal(small.avgPrice, 47.1);
  const big = fillFromBook('buy', 10000, FPT, 47.05);
  assert.equal(big.levels, 2);
  assert.equal(big.avgPrice, Math.round(((8500 * 47.1 + 1500 * 47.15) / 10000) * 10000) / 10000);
  // Beyond the visible book the rest fills at the limit
  const capped = fillFromBook('buy', 100000, FPT, 47.05, 47.15);
  assert.ok(capped.avgPrice <= 47.15 && capped.avgPrice > 47.1);
  assert.equal(fillFromBook('sell', 100, FPT, 47.05).avgPrice, 47.05);
});

test('pending day orders: ATO, continuous LO, ATC, end-of-day range and expiry', () => {
  const order = (o) => ({ id: 'x', symbol: 'FPT', ex: 'HOSE', side: 'buy', type: 'LO', qty: 100, priceVne: 47, lockedVne: 4708, tradeDate: '2026-12-18', createdAt: vn('2026-12-18T10:00:00').toISOString(), ...o });
  const ctx = (nowIso, quoteIso, extra = {}) => ({ now: at(nowIso), quote: FPT, quoteAt: at(quoteIso), live: true, phase: exchangePhase('HOSE', vn(nowIso)), ...extra });

  // Future session: nothing yet
  assert.equal(evaluatePendingOrder(order({ tradeDate: '2026-12-21' }), ctx('2026-12-18T10:00:00', '2026-12-18T10:00:00')), null);
  // ATO fills at the opening price once it exists
  assert.deepEqual(evaluatePendingOrder(order({ type: 'ATO', priceVne: undefined, createdAt: vn('2026-12-18T08:30:00').toISOString() }), ctx('2026-12-18T09:20:00', '2026-12-18T09:20:00')), { kind: 'fill', price: 48, via: 'ato' });
  // LO placed before the open joins the ATO if the open crosses it
  assert.deepEqual(evaluatePendingOrder(order({ priceVne: 48.5, createdAt: vn('2026-12-18T08:30:00').toISOString() }), ctx('2026-12-18T09:20:00', '2026-12-18T09:20:00')), { kind: 'fill', price: 48, via: 'ato' });
  // Resting LO at 47.1 fills at its own price once trades print below it (47.05)
  assert.deepEqual(evaluatePendingOrder(order({ priceVne: 47.1 }), ctx('2026-12-18T10:30:00', '2026-12-18T10:30:00')), { kind: 'fill', price: 47.1, via: 'continuous' });
  // A bid sitting exactly at the last price waits in the queue
  assert.equal(evaluatePendingOrder(order({ priceVne: 47.05 }), ctx('2026-12-18T10:30:00', '2026-12-18T10:30:00')), null);
  // Not while data is stale or in the lunch break
  assert.equal(evaluatePendingOrder(order({ priceVne: 47.1 }), ctx('2026-12-18T10:30:00', '2026-12-18T10:30:00', { live: false })), null);
  assert.equal(evaluatePendingOrder(order({ priceVne: 47.1 }), ctx('2026-12-18T12:00:00', '2026-12-18T12:00:00')), null);
  // A board from the previous day can never fill
  assert.equal(evaluatePendingOrder(order({ priceVne: 47.1 }), ctx('2026-12-18T10:30:00', '2026-12-17T15:00:00')), null);
  // ATC fills at the close after 14:45
  assert.deepEqual(evaluatePendingOrder(order({ type: 'ATC', priceVne: undefined }), ctx('2026-12-18T14:50:00', '2026-12-18T14:50:00')), { kind: 'fill', price: 47.05, via: 'atc' });
  // LO below the day's low expires at the end of the session
  assert.deepEqual(evaluatePendingOrder(order({ priceVne: 46 }), ctx('2026-12-18T15:10:00', '2026-12-18T15:10:00')), { kind: 'expire' });
  // Pre-open LO touched by the day's range (tab closed all day) fills at its price
  assert.deepEqual(evaluatePendingOrder(order({ side: 'sell', priceVne: 48.3, createdAt: vn('2026-12-18T08:00:00').toISOString() }), ctx('2026-12-18T16:00:00', '2026-12-18T16:00:00')), { kind: 'fill', price: 48.3, via: 'day' });
  // Day passed without data: lapses
  assert.deepEqual(evaluatePendingOrder(order({ priceVne: 46 }), ctx('2026-12-21T09:00:00', '2026-12-17T15:00:00')), { kind: 'expire' });
  // Odd lots skip the auctions
  assert.equal(evaluatePendingOrder(order({ qty: 10, priceVne: 48.5, createdAt: vn('2026-12-18T08:30:00').toISOString() }), ctx('2026-12-18T09:20:00', '2026-12-18T09:20:00', { phase: 'ato' })), null);
});

test('conditional take-profit / stop-loss waits for settlement and live continuous trading', () => {
  const pos = { takeProfitVne: 47, stopLossVne: 44, settleDate: '2026-12-22' };
  const live = (iso) => ({ now: at(iso), live: true, phase: exchangePhase('HOSE', vn(iso)) });
  assert.equal(conditionalTrigger(pos, 47.05, live('2026-12-18T10:00:00')), null); // not settled
  assert.equal(conditionalTrigger(pos, 47.05, live('2026-12-22T13:30:00')), 'take_profit');
  assert.equal(conditionalTrigger(pos, 43.9, live('2026-12-22T13:30:00')), 'stop_loss');
  assert.equal(conditionalTrigger(pos, 47.05, live('2026-12-22T11:45:00')), null); // lunch
  assert.equal(conditionalTrigger(pos, 47.05, { ...live('2026-12-22T13:30:00'), live: false }), null);
});

test('lots, account summary, sellable shares, performance and CSV', () => {
  const now = at('2026-12-23T10:00:00');
  const pos = { id: 'p1', marketKind: 'stock', symbol: 'FPT', pairLabel: 'FPT/VNE', side: 'long', leverage: 1, marginVne: 4710, units: 100, entryPriceVne: 47.1, buyFeeVne: 7.065, settleDate: '2026-12-22', openedAt: '' };
  const v = lotView(pos, 50, now);
  assert.ok(Math.abs(v.pnl - (5000 - 12.5 - 4717.065)) < 1e-6);
  assert.equal(v.settled, true);
  const orders = [{ id: 'o', symbol: 'FPT', ex: 'HOSE', side: 'sell', type: 'LO', qty: 40, priceVne: 51, lockedVne: 0, positionId: 'p1', tradeDate: '2026-12-23', createdAt: '' }];
  assert.equal(sellableQty(pos, orders, now), 60);
  assert.equal(sellableQty({ ...pos, settleDate: '2026-12-24' }, [], now), 0);
  const acc = accountSummary(1000, [pos], { FPT: 50 }, [{ ...orders[0], side: 'buy', lockedVne: 300 }], now);
  assert.equal(acc.stockValue, 5000);
  assert.equal(acc.equity, 6300);

  const hist = [
    { id: 'a', marketKind: 'stock', symbol: 'FPT', pairLabel: 'FPT/VNE', side: 'long', leverage: 1, marginVne: 4710, entryPriceVne: 47.1, exitPriceVne: 50, pnlVne: 270, feeVne: 7.5, taxVne: 5, qty: 100, reason: 'manual', settledAt: '2026-12-23T03:00:00Z' },
    { id: 'b', marketKind: 'stock', symbol: 'HPG', pairLabel: 'HPG/VNE', side: 'long', leverage: 1, marginVne: 199, entryPriceVne: 19.9, exitPriceVne: 19, pnlVne: -10, feeVne: 0.3, taxVne: 0.2, qty: 10, reason: 'stop_loss', settledAt: '2026-12-23T04:00:00Z' },
  ];
  const perf = performance(hist);
  assert.equal(perf.trades, 2);
  assert.equal(perf.winRate, 50);
  assert.equal(perf.totalPnl, 260);
  assert.equal(perf.best, 270);
  assert.equal(perf.worst, -10);
  const csv = historyToCsv(hist, 'vi');
  assert.match(csv.split('\n')[0], /Thuế/);
  assert.match(csv, /Cắt lỗ tự động/);
  assert.equal(csv.split('\n').length, 3);
});

test('learning content is complete in three languages', () => {
  for (const list of [RULES.map((r) => [r.title, r.body]).flat(), FAQ.map((f) => [f.q, f.a]).flat(), GLOSSARY.map((g) => [g.term, g.def]).flat()]) {
    for (const m of list) {
      assert.ok(m.vi && m.en && m.zh);
      assert.ok(!VN_RE.test(m.en), `en: ${m.en}`);
      assert.ok(!VN_RE.test(m.zh) && CJK_RE.test(m.zh), `zh: ${m.zh}`);
    }
  }
  assert.ok(FAQ.length >= 5);
  assert.equal(companyName('HPG', 'zh'), 'Hoa Phat');
  assert.equal(companyName('HPG', 'vi'), 'Hòa Phát');
});

test('stock_quote feed is wired and the PHP parser reads VPS levels (×10 shares, ATO price skipped)', (t) => {
  const feed = fs.readFileSync(path.join(ROOT, 'api/market_feed.php'), 'utf8');
  assert.match(feed, /'stock_quote'/);
  assert.match(feed, /vneGetStockQuotes\(/);
  const ssr = fs.readFileSync(path.join(ROOT, 'api/ssr_render.php'), 'utf8');
  assert.match(ssr, /san-chung-khoan/);
  try {
    execFileSync('php', ['-v']);
  } catch {
    t.skip('php not installed');
    return;
  }
  const file = path.join(os.tmpdir(), `stock-sim-${process.pid}.php`);
  fs.writeFileSync(
    file,
    `<?php\ndefine('VNE_APP', 1);\nrequire '${path.join(ROOT, 'api/core/stock_prices.php').replace(/\\/g, '/')}';\n$rows = json_decode(file_get_contents('${path.join(ROOT, 'tests/fixtures/vps_stock_depth.json').replace(/\\/g, '/')}'), true);\necho json_encode(array_map('vneStockParseDepth', $rows));`,
  );
  try {
    const out = JSON.parse(execFileSync('php', [file], { encoding: 'utf8' }));
    assert.equal(out[0].s, 'FPT');
    assert.deepEqual(out[0].bids[0], [47.05, 42300]);
    assert.deepEqual(out[0].asks[2], [47.2, 31400]);
    assert.equal(out[0].ex, 'HOSE');
    assert.equal(out[1].ex, 'HNX');
    assert.equal(out[1].bids.length, 2); // "ATO|…" level dropped
  } finally {
    fs.rmSync(file, { force: true });
  }
});
