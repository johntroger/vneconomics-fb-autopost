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
