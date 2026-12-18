import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  CAP_SHORT_TERM,
  TERMS,
  bankKey,
  compareDeposit,
  countAtCap,
  depositInterest,
  effectiveAnnualYield,
  filterBanks,
  floatingLoanRate,
  formatHistoryDate,
  formatPoints,
  formatRatePct,
  formatVnd,
  formatVndShort,
  hasOnline,
  heatLevel,
  historySeries,
  onlineBonus,
  rankBanks,
  rateOf,
  realRate,
  rolloverBalance,
  seriesChange,
  sortBanks,
  termLabel,
  termStats,
  yieldCurve,
} from '../src/features/market/rates/ratesModel.ts';
import { buildRatesFaq } from '../src/features/market/rates/ratesContent.ts';

const ROOT = path.resolve(import.meta.dirname, '..');
const VN_RE = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
const CJK_RE = /[\u4e00-\u9fff]/;

// Shape of /api/market_feed.php?feed=rates on 18/12/2026 (subset)
const BANKS = [
  { bank: 'Techcombank', key: 'techcombank', group: 'TMCP', m1: 4.15, m3: 4.45, m6: 5.65, m12: 5.85, m18: 4.95, m24: 4.95, m36: 4.95, online: { m1: 4.5, m3: 4.75, m6: 6.7, m12: 6.9, m18: 6, m24: 6, m36: 6 } },
  { bank: 'VPBank', key: 'vpbank', group: 'TMCP', m1: 4.75, m3: 4.75, m6: 6.2, m12: 6.2, m18: 6, m24: 6, m36: 6, online: { m1: 4.75, m3: 4.75, m6: 6.2, m12: 6.2, m18: 6, m24: 6, m36: 4.2 } },
  { bank: 'Vietcombank', key: 'vietcombank', group: 'Big4', m1: 2.1, m3: 2.4, m6: 3.5, m12: 5.9, m18: 5.9, m24: 6, m36: 5.3, online: null },
  { bank: 'BIDV', key: 'bidv', group: 'Big4', m1: 2.1, m3: 2.4, m6: 3.5, m12: 5.9, m18: 5.9, m24: 6, m36: 6, online: null },
  { bank: 'BacABank', key: 'bacabank', group: 'TMCP', m1: 4.75, m3: 4.75, m6: 7.05, m12: 7.1, m18: 6.95, m24: 6.95, m36: 6.95, online: null },
  { bank: 'VCB Neo (CBBank)', group: 'TMCP', m1: 4.75, m3: 4.75, m6: 6.5, m12: 6.9, m18: 6.9, m24: 6.9, m36: 0, online: null },
];

test('rates fall back from online to counter and skip missing terms', () => {
  assert.equal(rateOf(BANKS[0], 'm12', 'online'), 6.9);
  assert.equal(rateOf(BANKS[0], 'm12', 'counter'), 5.85);
  assert.equal(rateOf(BANKS[2], 'm12', 'online'), 5.9, 'no online table → counter rate');
  assert.equal(rateOf(BANKS[5], 'm36', 'counter'), 0);
  assert.equal(hasOnline(BANKS[0]), true);
  assert.equal(hasOnline(BANKS[2]), false);
  assert.equal(onlineBonus(BANKS[0], 'm12'), 1.05);
  assert.equal(onlineBonus(BANKS[2], 'm12'), 0);
  assert.equal(bankKey(BANKS[5]), 'cbbank');
  assert.equal(bankKey({ bank: 'MB' }), 'mbbank');
});

test('ranking is highest first with shared ranks and groups filter', () => {
  const r = rankBanks(BANKS, 'm12', 'counter');
  assert.equal(r[0].bank.bank, 'BacABank');
  assert.equal(r[0].rank, 1);
  const tie = r.filter((x) => x.rate === 5.9);
  assert.equal(tie.length, 2);
  assert.equal(tie[0].rank, tie[1].rank);
  assert.equal(filterBanks(BANKS, 'big4').length, 2);
  assert.equal(filterBanks(BANKS, 'private').length, 4);
  assert.equal(filterBanks(BANKS, 'all', 'vcb neo').length, 1);
  assert.equal(rankBanks(BANKS, 'm36', 'counter').length, 5, 'banks without the term are dropped');
});

test('term statistics, yield curve and the SBV short-term ceiling', () => {
  const s = termStats(BANKS, 'm12', 'counter');
  assert.equal(s.max, 7.1);
  assert.deepEqual(s.best.map((b) => b.bank), ['BacABank']);
  assert.equal(s.big4Avg, 5.9);
  assert.ok(Math.abs(s.avg - (5.85 + 6.2 + 5.9 + 5.9 + 7.1 + 6.9) / 6) < 1e-9);
  assert.equal(s.median, (5.9 + 6.2) / 2);
  const curve = yieldCurve(BANKS, 'counter');
  assert.deepEqual(curve.map((c) => c.term), TERMS);
  assert.ok(curve[3].avg > curve[0].avg, 'longer terms pay more on average');
  assert.equal(CAP_SHORT_TERM, 4.75);
  assert.equal(countAtCap(BANKS, 'm3', 'counter'), 3);
  assert.equal(countAtCap(BANKS, 'm6', 'counter'), 0, 'no ceiling from 6 months');
});

test('deposit maths: simple interest, rollover, real rate', () => {
  assert.equal(depositInterest(100_000_000, 6, 12), 6_000_000);
  assert.equal(depositInterest(100_000_000, 4.75, 3), 1_187_500);
  assert.equal(depositInterest(0, 6, 12), 0);
  assert.equal(rolloverBalance(100_000_000, 6, 12, 2), 112_360_000);
  assert.equal(rolloverBalance(100_000_000, 6, 6, 1), 106_090_000);
  assert.ok(Math.abs(effectiveAnnualYield(6, 6) - 6.09) < 1e-9);
  assert.ok(Math.abs(realRate(6, 3) - 2.9126) < 1e-3);
  assert.equal(floatingLoanRate(5.9), 9.4);
  const rows = compareDeposit(BANKS, 100_000_000, 'm12', 'counter');
  assert.equal(rows[0].bank.bank, 'BacABank');
  assert.equal(rows[0].interest, 7_100_000);
  assert.equal(rows[0].extraVsBig4, 1_200_000);
});

test('sorting keeps banks without a term at the bottom', () => {
  const asc = sortBanks(BANKS, 'm36', 'asc', 'counter');
  assert.equal(asc[asc.length - 1].bank, 'VCB Neo (CBBank)');
  const desc = sortBanks(BANKS, 'm36', 'desc', 'counter');
  assert.equal(desc[desc.length - 1].bank, 'VCB Neo (CBBank)');
  assert.equal(desc[0].bank, 'BacABank');
  assert.equal(sortBanks(BANKS, 'bank', 'asc', 'counter')[0].bank, 'BacABank');
});

test('history series and change', () => {
  const pts = [
    { date: '2026-12-17', c: { avg: { m12: 6.0 }, big4: { m12: 5.9 }, max: { m12: 7.0 } } },
    { date: '2026-12-18', c: { avg: { m12: 6.15 }, big4: { m12: 5.9 }, max: { m12: 7.1 } }, ibOn: 3.43 },
  ];
  const s = historySeries(pts, 'counter', 'm12', 'avg');
  assert.deepEqual(s.map((p) => p.v), [6.0, 6.15]);
  assert.equal(seriesChange(s), 0.15);
  assert.equal(seriesChange([s[0]]), null);
  assert.equal(historySeries(pts, 'online', 'm12', 'avg').length, 0);
});

test('formatting follows each language', () => {
  assert.equal(formatRatePct(5.85, 'vi'), '5,85%');
  assert.equal(formatRatePct(5.85, 'en'), '5.85%');
  assert.equal(formatRatePct(0, 'vi'), '—');
  assert.equal(formatPoints(0.35, 'vi'), '+0,35 điểm %');
  assert.equal(formatPoints(-0.2, 'en'), '−0.20 pp');
  assert.equal(formatVnd(6_000_000, 'vi'), '6.000.000 đ');
  assert.equal(formatVnd(6_000_000, 'en'), '6,000,000 VND');
  assert.equal(formatVndShort(1_500_000_000, 'vi'), '1,5 tỷ');
  assert.equal(formatVndShort(350_000_000, 'vi'), '350 triệu');
  assert.equal(formatVndShort(350_000_000, 'zh'), '3.5亿越南盾');
  assert.equal(termLabel('m12', 'vi', true), '12T');
  assert.equal(termLabel('m1', 'en'), '1 month');
  assert.equal(formatHistoryDate('2026-12-18', 'vi'), '18/12');
  assert.equal(formatHistoryDate('2026-12-18', 'en'), 'Dec 18');
  assert.equal(heatLevel(6, 4, 8), 0.5);
  assert.equal(heatLevel(0, 4, 8), 0);
});

const FAQ_INPUT = {
  updatedLabel: '18/12/2026',
  bankCount: 34,
  best12Bank: 'BacABank',
  best12Rate: 7.1,
  best12OnlineBank: 'Techcombank',
  best12OnlineRate: 6.9,
  avg12: 6.03,
  big4Avg12: 5.9,
  best6Bank: 'BacABank',
  best6Rate: 7.05,
  avgOnlineBonus12: 0.3,
  capCount: 14,
  interbankOn: 3.43,
  interbankDate: '16/12/2026',
  refinancing: 4.5,
  cpi: 3.3,
};

test('FAQ embeds live figures in all three languages', () => {
  for (const lang of ['vi', 'en', 'zh']) {
    const faq = buildRatesFaq(lang, FAQ_INPUT);
    assert.ok(faq.length >= 8, `${lang} FAQ should have at least 8 questions`);
    const text = faq.map((f) => f.q + f.a).join(' ');
    assert.ok(text.includes('BacABank'));
    assert.ok(text.includes(lang === 'vi' ? '7,10%' : '7.10%'));
    assert.ok(/350|3\.5 亿/.test(text), 'deposit insurance limit');
    assert.ok(text.includes('109/2025'), 'PIT law reference');
    if (lang === 'vi') assert.match(text, VN_RE);
    if (lang === 'zh') assert.match(text, CJK_RE);
    if (lang === 'en') assert.doesNotMatch(text, CJK_RE);
  }
  const vi = buildRatesFaq('vi', FAQ_INPUT);
  assert.ok(vi.some((f) => f.a.includes('7.100.000 đ')), '100 million × 7.1% example');
});

test('server: rates module, SBV feed, daily history and SSR wiring', () => {
  const feed = fs.readFileSync(path.join(ROOT, 'api/market_feed.php'), 'utf8');
  assert.match(feed, /require_once __DIR__ \. '\/core\/interest_rates\.php'/);
  for (const f of ["'rates_sbv'", "'rates_history'"]) assert.ok(feed.includes(f), `feed allows ${f}`);
  assert.ok(!feed.includes('function vneFetchTechcombankRates'), 'parser lives in the core module');
  const core = fs.readFileSync(path.join(ROOT, 'api/core/interest_rates.php'), 'utf8');
  for (const s of ['techcombank.com/thong-tin/blog/lai-suat-tiet-kiem', 'sbv.gov.vn', 'function vneGetSbvRates', 'function vneRatesRecordHistory', 'function vneGetRatesHistory', 'bool $allowNetwork']) {
    assert.ok(core.includes(s), `interest_rates.php should contain ${s}`);
  }
  const ssr = fs.readFileSync(path.join(ROOT, 'api/ssr_render.php'), 'utf8');
  assert.match(ssr, /require_once __DIR__ \. '\/core\/interest_rates\.php'/);
  assert.ok(ssr.includes("vneGetBankRatesFeed(false)"), 'SSR reads cache only');
  assert.ok(ssr.includes('Lãi suất ngân hàng hôm nay'));
});

test('page wiring: section, FAQ JSON-LD and dated title', () => {
  const page = fs.readFileSync(path.join(ROOT, 'src/features/market/MarketHubPage.tsx'), 'utf8');
  assert.ok(page.includes('<RatesSection'));
  assert.ok(page.includes('ratesFaq.map'));
  assert.ok(page.includes("activeType === 'interest_rate' || activeType === 'forex' ? `${baseTitle} ${todayLabel}`"), 'dated H1/title');
  const section = fs.readFileSync(path.join(ROOT, 'src/features/market/rates/RatesSection.tsx'), 'utf8');
  for (const id of ['rates-rank-title', 'rates-calc-title', 'rates-table-title', 'rates-curve-title', 'rates-history-title', 'rates-sbv-title', 'rates-faq-title']) {
    assert.ok(section.includes(id), `section has ${id}`);
  }
  assert.ok(section.includes('LoanDecisionSimulator'), 'loan simulator stays on the page');
});
