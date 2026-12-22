import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

const ROOT = path.resolve(import.meta.dirname, '..');

function php(code) {
  const file = path.join(os.tmpdir(), `funds-${process.pid}-${Math.random().toString(36).slice(2)}.php`);
  fs.writeFileSync(file, `<?php\ndefine('VNE_APP', 1);\nrequire '${path.join(ROOT, 'api/core/cache.php').replace(/\\/g, '/')}';\nrequire '${path.join(ROOT, 'api/core/funds_bonds.php').replace(/\\/g, '/')}';\n${code}`);
  try {
    return JSON.parse(execFileSync('php', [file], { encoding: 'utf8' }));
  } finally {
    fs.rmSync(file, { force: true });
  }
}
let hasPhp = true;
try {
  execFileSync('php', ['-v'], { stdio: 'ignore' });
} catch {
  hasPhp = false;
}
const opt = { skip: hasPhp ? false : 'php not installed' };
const tr = (cells) => `<tr>\r\n${cells.map((c) => `<td class="x">\r\n  ${c}\r\n</td>`).join('\n')}</tr>`;

test('HNX yield curve: par yield from 1Y, annual spot below 1Y, empty on days off', opt, () => {
  const rows = [
    ['3 th&#225;ng', '3,7408602577', '', '3,81171115171772'],
    ['6 th&#225;ng', '3,7760133051', '', '3,84821054663746'],
    ['9 th&#225;ng', '3,8091432071', '', '3,88262105681656'],
    ['1 năm', '3,8403976154', '3,91509402974988', '3,91509402974988'],
    ['2 năm', '3,94925', '4,02603', '4,02826'], ['3 năm', '4,03739', '4,11476', '4,12000'],
    ['5 năm', '4,17156', '4,24737', '4,25979'], ['7 năm', '4,27069', '4,34279', '4,36320'],
    ['10 năm', '4,38375', '4,44782', '4,48125'], ['15 năm', '4,52329', '4,56951', '4,62715'], ['20 năm', '4,62719', '4,65256', '4,73592'],
  ];
  const html = `<table id="_tableDatas"><thead><tr><th>Kỳ hạn</th></tr></thead><tbody>${rows.map(tr).join('')}</tbody></table>`;
  const r = php(`echo json_encode([vneFbParseCurve(${JSON.stringify(html).replace(/\$/g, '\\$')}), vneFbParseCurve('<table id="_tableDatas"><tbody></tbody></table>'), vneFbParseCurve(null)]);`);
  assert.equal(Object.keys(r[0]).length, 11);
  assert.equal(r[0].m3, 3.812);
  assert.equal(r[0].y10, 4.448);
  assert.deepEqual(r[1], []);
  assert.deepEqual(r[2], []);
});

test('HNX auctions: failed round keeps won = 0 and no yield', opt, () => {
  const row = (n, round, code, years, bid, won, yld) => tr([
    n, `<a href="javascript:;">${round}</a>`, code, '<span>Kho bạc Nhà nước</span>', 'VND', `<span>${years} Năm</span>`, '<span>16/12/2026</span>', '17/12/2026', 'Ðơn giá',
    '500.000.000.000', bid, won, '0', '0', '0', '0', '0', '4,4', yld, '', '',
  ]);
  const html = `<table id="_tableDatas" class="a"><tbody>${row('1', 'PH.216.2026', 'TD2636025', 10, '2.357.000.000.000', '500.000.000.000', '4,33')}${row('2', 'PH.218.2026', 'TD2656067', 30, '0', '0', '0')}</tbody></table>`;
  const r = php(`echo json_encode(vneFbParseAuctions(${JSON.stringify(html)}));`);
  assert.equal(r.length, 2);
  assert.deepEqual(
    [r[0].round, r[0].years, r[0].date, r[0].offered, r[0].bid, r[0].won, r[0].yield],
    ['PH.216.2026', 10, '2026-12-16', 500, 2357, 500, 4.33],
  );
  assert.equal(r[1].won, 0);
  assert.equal(r[1].yield, null);
});

test('CBIS corporate bonds: releases and coupon ranges merged by term', opt, () => {
  const rel = tr(['1', '21/12/2026 16:32', 'VHM - CTCP VINHOMES', 'VHML12621', 'VN&#x110;', '24 Th&#xE1;ng', '16/12/2026', '16/12/2028', '725 ngày', '90,000', '100,000,000', 'Coupon', 'K&#x1EBF;t h&#x1EE3;p', 'x', 'Mua lại', '', '11.5', 'Hiệu lực', '']);
  const rate = (t, v, range) => tr([t, 'VN&#x110;', v, '', '100.00 %', '', range, '']);
  const rates = [rate('12 th&#xE1;ng', '30,900,000,000,000', '9.0 - 12.5'), rate('1 n&#x103;m', '4,388,900,000,000', '8.5 - 10.7'), rate('10 năm', '28,295,500,000,000', '')].join('');
  const r = php(`echo json_encode([vneFbParseReleases(${JSON.stringify(`<table id="tbReleaseResult"><tbody>${rel}</tbody></table>`)}), vneFbParseCorpRates(${JSON.stringify(`<table id="tbReleaseResult"><tbody>${rates}</tbody></table>`)})]);`);
  assert.equal(r[0][0].issuer, 'CTCP VINHOMES');
  assert.equal(r[0][0].valueBn, 9000);
  assert.equal(r[0][0].coupon, 11.5);
  assert.equal(r[0][0].rateType, 'Kết hợp');
  assert.deepEqual(r[1][0], { months: 12, valueBn: 35288.9, lo: 8.5, hi: 12.5 });
  assert.equal(r[1][1].lo, null);
});

test('Fmarket funds: slim rows, 1970 start dates dropped, NAV history thinned to weekly beyond a year', opt, () => {
  const fund = { id: 28, shortName: 'DCDS', name: 'QUỸ  DC', nav: 86297, managementFee: 1.95, firstIssueAt: 0, dataFundAssetType: { code: 'STOCK' }, owner: { shortName: 'DCVFM' }, extra: { lastNAVDate: 1797786000000 }, productNavChange: { navTo12Months: -14.66, navTo36Months: null } };
  const raw = JSON.stringify({ data: { rows: [fund, { ...fund, id: 1, nav: 0 }] } });
  const hist = JSON.stringify({ data: [
    { navDate: '2024-01-01', nav: 10 }, { navDate: '2024-01-03', nav: 11 }, { navDate: '2024-01-10', nav: 12 },
    { navDate: '2026-12-17', nav: 20 }, { navDate: '2026-12-18', nav: 21 },
  ] });
  const r = php(`echo json_encode([vneFbParseFunds('${raw}'), vneFbParseNavHistory('${hist}', strtotime('2026-12-22'))]);`);
  assert.equal(r[0].length, 1);
  assert.equal(r[0][0].name, 'QUỸ DC');
  assert.equal(r[0][0].navDate, '2026-12-21');
  assert.equal(r[0][0].since, null);
  assert.equal(r[0][0].y1, -14.66);
  assert.equal(r[0][0].y3, null);
  assert.deepEqual(r[1].map((p) => p[0]), ['2024-01-03', '2024-01-10', '2026-12-17', '2026-12-18']);
});

test('curve payload: comparison points and history skip holidays', opt, () => {
  const r = php(`
    $c = static fn($v) => ['y2' => $v, 'y5' => $v, 'y10' => $v, 'y20' => $v];
    $store = ['2026-12-22' => $c(4.5), '2026-12-21' => $c(4.4), '2026-12-15' => [], '2026-12-14' => $c(4.3), '2026-11-18' => $c(4.2), '2025-12-17' => $c(3.8)];
    $d = vneFbCurveDates(new DateTimeImmutable('2026-12-22'));
    echo json_encode([vneFbCurvePayload($store, 0, false), $d, vneFbCurvePayload([], 0, true)]);`);
  assert.equal(r[0].date, '2026-12-22');
  assert.equal(r[0].compare.d1.date, '2026-12-21');
  assert.equal(r[0].compare.w1.date, '2026-12-14');
  assert.equal(r[0].compare.m1.date, '2026-11-18');
  assert.equal(r[0].compare.y1.date, '2025-12-17');
  assert.equal(r[0].history.length, 5);
  assert.equal(r[0].history[0][0], '2025-12-17');
  assert.equal(r[1][0], '2026-12-22');
  assert.ok(r[1].length > 100 && r[1].length < 120);
  assert.ok(r[1].every((d) => { const w = new Date(d).getUTCDay(); return w >= 1 && w <= 5; }));
  assert.equal(r[2].stale, true);
});

/* ------------------------------------------------------------- page model, content, wiring */

const M = await import('../src/features/market/funds/fundsModel.ts');
const { buildFundsFaq } = await import('../src/features/market/funds/fundsContent.ts');
const readSrc = (p) => fs.readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const F = (code, type, y1, extra = {}) => ({ id: code.length, code, name: `QUỸ ${code}`, type, manager: 'DCVFM', nav: 10000, navDate: '2026-12-21', fee: 1, since: 2020, d1: 0, m1: 0, m3: 0, m6: 0, ytd: 0, y1, y3: null, y5: null, cagr3: null, all: 0, ...extra });

test('fund table: accent-free search, missing figures last in both directions, medians per type', () => {
  const list = [F('AAA', 'STOCK', -10), F('BBB', 'STOCK', null), F('CCC', 'BOND', 8), F('DDD', 'STOCK', 4), F('EEE', 'BOND', 6)];
  assert.deepEqual(M.sortFunds(list, 'y1', 'desc').map((f) => f.code), ['CCC', 'EEE', 'DDD', 'AAA', 'BBB']);
  assert.deepEqual(M.sortFunds(list, 'y1', 'asc').map((f) => f.code), ['AAA', 'DDD', 'EEE', 'CCC', 'BBB']);
  assert.deepEqual(M.filterFunds(list, 'BOND', '', 'quy c').map((f) => f.code), ['CCC']);
  assert.equal(M.filterFunds(list, 'ALL', '', 'dragon').length, 5);
  const s = M.typeStats(list, 'STOCK', 'y1');
  assert.deepEqual([s.count, s.median, s.positive, s.best.code, s.worst.code], [2, -3, 1, 'DDD', 'AAA']);
  assert.equal(M.median([]), null);
});

test('comparison puts funds, indices and a compounded deposit on one scale', () => {
  const etf = { etfs: [], benchmarks: { VNINDEX: { y3: 30 }, VN30: { y3: null } } };
  const rows = M.compareRows([F('A', 'BOND', 8, { y3: 24 })], etf, 6, 'y3');
  assert.deepEqual(rows.map((r) => r.id), ['vnindex', 'fund_bond', 'deposit']);
  assert.ok(Math.abs(rows[2].value - 19.1016) < 1e-6);
});

test('NAV series: range start, alignment without look-ahead, drawdown, monthly buying', () => {
  assert.equal(M.rangeStart('2026-08-31', '6m'), '2026-02-28');
  const pts = [['2026-01-05', 100], ['2026-02-02', 120], ['2026-02-20', 90], ['2026-03-02', 110]];
  assert.deepEqual(M.alignTo(['2026-01-04', '2026-02-10', '2026-03-05'], pts), [null, 120, 110]);
  const dd = M.maxDrawdown(pts);
  assert.deepEqual([Math.round(dd.pct), dd.peak, dd.trough], [-25, '2026-02-02', '2026-02-20']);
  const dca = M.dcaBacktest(pts, 1_000_000);
  assert.equal(dca.months, 3);
  assert.equal(Math.round(dca.value), Math.round(110 * 1e6 * (1 / 100 + 1 / 120 + 1 / 110)));
  assert.equal(Math.round(dca.lumpValue), 3_300_000);
  assert.equal(M.coversRange(pts, '1y'), false);
  assert.equal(M.sliceRange(pts, 'all').length, 4);
});

test('net result: fee tiers, 0.1% sale tax, open-end exemption from 24 months only', () => {
  const tiers = [{ from: 0, to: 12, fee: 2, unit: 'MONTH' }, { from: 12, to: 24, fee: 1, unit: 'MONTH' }, { from: 24, to: null, fee: 0, unit: 'MONTH' }];
  assert.deepEqual([0, 11, 12, 23, 24, 60].map((m) => M.tierFee(tiers, m)), [2, 2, 1, 1, 0, 0]);
  const base = { product: 'open', amount: 100_000_000, growthPct: 10, buyFeePct: 0, sellFeePct: 1 };
  const early = M.investCalc({ ...base, months: 23 });
  assert.deepEqual([early.sellFee, early.tax, early.net].map(Math.round), [1_100_000, 110_000, 108_790_000]);
  assert.equal(M.investCalc({ ...base, months: 24 }).tax, 0);
  assert.ok(M.investCalc({ ...base, product: 'etf', months: 60 }).tax > 0, 'ETFs keep the tax');
  assert.equal(M.investCalc({ ...base, product: 'deposit', sellFeePct: 0, months: 12 }).tax, 0);
  const be = M.investCalc({ ...base, months: 6, growthPct: early.breakevenPct });
  assert.ok(Math.abs(be.profit) < 1, 'break-even growth returns the money');
});

test('labels and numbers in three languages', () => {
  assert.equal(M.formatGrowth(-14.66, 'vi'), '−14,7%');
  assert.equal(M.formatGrowth(8.36, 'en', 2), '+8.36%');
  assert.equal(M.formatGrowth(null, 'vi'), '—');
  assert.equal(M.formatBn(9000, 'vi'), '9.000 tỷ');
  assert.equal(M.formatBn(9000, 'zh'), '90,000亿');
  assert.equal(M.formatTurnover(82.9, 'vi'), '83 triệu');
  assert.equal(M.tenorLabel('y10', 'vi'), '10 năm');
  assert.deepEqual(['60 Tháng', '5 Năm', '725 ngày'].map(M.parseTermMonths), [60, 60, null]);
  assert.equal(M.rateTypeLabel('Kết hợp', 'en'), 'Fixed then floating');
  assert.equal(M.industryLabel('Ngân hàng', 'zh'), '银行');
  assert.equal(M.auctionIssuer('Kho bạc Nhà nước', 'en'), 'State Treasury');
  assert.equal(M.auctionIssuer('Ngân hàng Chính sách Xã hội', 'vi'), 'NH Chính sách Xã hội');
});

const VI_RE = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
test('FAQ: eight answers per language, live numbers inside, no Vietnamese in EN and ZH', () => {
  const d = { dateLabel: '22/12/2026', fundCount: 73, stockMedianY1: -12.2, stockCountY1: 33, stockPositiveY1: 0, bondMedianY1: 6.4, bestBondCode: 'VFF', bestBondY1: 8.4, vnindexY1: 1, etfCount: 21, topEtf: 'FUEVFVND', gov10: 4.48, govTenor: 'y10', deposit12: 6, corpLo: 5, corpHi: 13.5 };
  for (const lang of ['vi', 'en', 'zh']) {
    const faq = buildFundsFaq(lang, d);
    assert.equal(faq.length, 8);
    const text = JSON.stringify(faq);
    assert.ok(text.includes('VFF') && text.includes('FUEVFVND'));
    assert.equal(/undefined|NaN/.test(text), false);
    if (lang !== 'vi') assert.equal(VI_RE.test(text), false);
    assert.equal(buildFundsFaq(lang, { ...d, stockMedianY1: null, bondMedianY1: null, gov10: null, corpLo: null, deposit12: 0 }).length, 8);
  }
  for (const f of ['FundsSection', 'FundsSidebarCard']) {
    const src = readSrc(`src/features/market/funds/${f}.tsx`);
    for (const m of src.matchAll(/\ben: (`[^`]*`|'(?:\\.|[^'\\])*')/g)) assert.equal(VI_RE.test(m[1]), false, m[1]);
  }
});

test('page wiring: menu, route, sitemap, SSR, reserved handle, FAQ JSON-LD', () => {
  for (const [f, s] of [
    ['src/App.tsx', '/quy-mo-etf-trai-phieu/*'],
    ['api/sitemap.php', "'/quy-mo-etf-trai-phieu/'"],
    ['api/profiles.php', "'quy-mo-etf-trai-phieu'"],
    ['src/features/account/publicProfileService.ts', "'quy-mo-etf-trai-phieu'"],
    ['api/ssr_render.php', 'vneGetOpenFunds(false)'],
    ['src/features/market/MarketHubPage.tsx', 'fundsFaq.map'],
  ]) assert.ok(readSrc(f).includes(s), `${f} has ${s}`);
});

test('SSR tables and missing-certificate helper', opt, () => {
  const r = php(`
    $open = ['funds' => [['code' => 'VFF', 'type' => 'BOND', 'nav' => 27494.66, 'm1' => 0.75, 'y1' => 8.36, 'y3' => 23.7, 'fee' => 0.95], ['code' => 'NEW', 'type' => 'STOCK', 'nav' => 10000, 'm1' => null, 'y1' => null, 'y3' => null, 'fee' => null], ['code' => 'DCDS', 'type' => 'STOCK', 'nav' => 86297, 'm1' => -3.6, 'y1' => -14.66, 'y3' => 35, 'fee' => 1.95]]];
    $curve = ['date' => '2026-12-22', 'curve' => ['y10' => 4.481]];
    echo json_encode([vneFundsSsr('vi', '22/12/2026', $open, ['etfs' => []], $curve, ['corpRates' => []]), vneFundsSsr('en', '22/12/2026', ['funds' => []], ['etfs' => []], ['curve' => (object)[]], []),
      vneFbAiaUrl(['extensions' => ['authorityInfoAccess' => "OCSP - URI:http://ocsp.x\\nCA Issuers - URI:http://secure.globalsign.com/cacert/a.crt"]]),
      vneFbAiaUrl(['extensions' => ['authorityInfoAccess' => 'CA Issuers - URI:http://169.254.169.254/a.crt']]),
      vneFbTrustedIntermediate('junk', [])]);`);
  assert.ok(r[0].desc.startsWith('Quỹ trái phiếu 1 năm +8,4%, quỹ cổ phiếu −14,7% (trung vị), trái phiếu Chính phủ 10 năm 4,48%.'));
  assert.ok(r[0].tables.indexOf('VFF') < r[0].tables.indexOf('DCDS') && r[0].tables.indexOf('DCDS') < r[0].tables.indexOf('NEW'));
  assert.equal(r[1].tables, '');
  assert.equal(r[2], 'http://secure.globalsign.com/cacert/a.crt');
  assert.equal(r[3], null);
  assert.equal(r[4], null);
});

test('ADB fallback: 2/5/10-year yields with changes turned into comparison curves', opt, () => {
  const row = (n, v, a, b, c) => `<tr><td>${n} Year\n</td><td>${v}</td><td><span>${a}</span></td><td>${b}</td><td>${c}</td></tr>`;
  const html = `<th>Close of<br>December 21, 2026</th>${row(2, '3.642', '◆ 0.0', '◆ 0.0', '▲ 67.1')}${row(5, '4.227', '▼ 0.1', '▲ 0.2', '▲ 97.3')}${row(10, '4.370', '▼ 1.5', '▼ 0.8', '▲ 33.0')}`;
  const r = php(`echo json_encode([vneFbParseAdb(${JSON.stringify(html)}), vneFbParseAdb('<p>moved</p>')]);`);
  assert.equal(r[0].date, '2026-12-21');
  assert.deepEqual(r[0].curve, { y2: 3.642, y5: 4.227, y10: 4.37 });
  assert.equal(r[0].change.d1.y10, -0.015);
  assert.deepEqual(r[1], []);
});

test('rarely traded ETF: no return from stale prices, idle sessions count as zero turnover', opt, () => {
  const r = php(`$now = strtotime('2026-12-22 15:00:00 +0700'); $d = 86400;
    $bar = static fn($ago, $c, $v) => ['t' => $now - $ago * $d, 'o' => $c, 'h' => $c, 'l' => $c, 'c' => $c, 'v' => $v];
    require_once '${ROOT}/api/core/stock_prices.php';
    echo json_encode([vneFbSummariseBars([$bar(900, 12.51, 100), $bar(10, 12.6, 100000)], $now, 20), vneFbSummariseBars([$bar(400, 10, 100), $bar(200, 11, 100)], $now, 20)]);`);
  assert.deepEqual([r[0].m1, r[0].y1, r[0].y3], [null, null, null]);
  assert.equal(r[0].avgValMn, 63);
  assert.equal(r[1].m6, null);
  assert.equal(r[1].avgValMn, 0);
});
