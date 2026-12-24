import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {
  axisTicks,
  computeRangeStats,
  findBoardItem,
  formatMillions,
  formatThousands,
  localizeGoldName,
  perUnit,
  previousDayPoint,
  valueAt,
  worldVndPerTael,
} from '../src/features/market/gold/goldModel.ts';
import { buildGoldFaq } from '../src/features/market/gold/goldContent.ts';

const ROOT = path.resolve(import.meta.dirname, '..');
const VN_RE = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđÀÁẠẢÃÂẦẤẬẨẪĂẰẮẶẲẴÈÉẸẺẼÊỀẾỆỂỄÌÍỊỈĨÒÓỌỎÕÔỒỐỘỔỖƠỜỚỢỞỠÙÚỤỦŨƯỪỨỰỬỮỲÝỴỶỸĐ]/;
const CJK_RE = /[\u4e00-\u9fff]/;

const SJC_NAMES = [
  'Vàng SJC 1L, 10L, 1KG',
  'Vàng SJC 0.5 chỉ, 1 chỉ, 2 chỉ',
  'Vàng nhẫn SJC 99,99% 1 chỉ, 2 chỉ, 5 chỉ',
  'Nữ trang 99,99%',
  'Nữ trang 75%',
  'Nhẫn Trơn PNJ 999.9',
  'Vàng Kim Bảo 999.9',
  'Vàng Phúc Lộc Tài 999.9',
  'Vàng PNJ - Phượng Hoàng',
  'Vàng 750 (18K)',
  'Nhẫn tròn trơn 9999',
  'Vàng tây trang sức 18K',
];

test('world gold converts to VND per tael (1 tael = 1.20565303 oz)', () => {
  assert.equal(worldVndPerTael(3666.04, 26320), Math.round(3666.04 * 1.20565303 * 26320));
  assert.equal(worldVndPerTael(0, 26320), 0);
  assert.equal(perUnit(135_500_000, 'chi'), 13_550_000);
  assert.equal(perUnit(135_500_000, 'luong'), 135_500_000);
});

test('board numbers follow the thousand-VND convention in each language', () => {
  assert.equal(formatThousands(135_500_000, 'vi'), '135.500');
  assert.equal(formatThousands(135_500_000, 'en'), '135,500');
  assert.equal(formatMillions(135_500_000, 'vi'), '135,5 tr');
  assert.equal(formatMillions(135_500_000, 'en'), '135.5M');
  assert.equal(formatMillions(135_500_000, 'zh'), '1.355亿');
  assert.equal(formatThousands(0, 'vi'), '—');
});

test('official SJC/PNJ product names localise to pure English and pure Chinese', () => {
  for (const name of SJC_NAMES) {
    const en = localizeGoldName(name, 'en');
    const zh = localizeGoldName(name, 'zh');
    assert.equal(VN_RE.test(en), false, `EN keeps Vietnamese: ${en}`);
    assert.equal(CJK_RE.test(en), false, `EN has CJK: ${en}`);
    assert.equal(VN_RE.test(zh), false, `ZH keeps Vietnamese: ${zh}`);
    assert.equal(localizeGoldName(name, 'vi'), name);
  }
  assert.equal(localizeGoldName('Vàng SJC 1L, 10L, 1KG', 'en'), 'SJC gold bar 1 tael, 10 tael, 1KG');
  assert.equal(localizeGoldName('Vàng SJC 0.5 chỉ, 1 chỉ, 2 chỉ', 'zh'), 'SJC 金条 0.5钱、1钱、2钱');
});

test('range statistics measure change, extremes and the premium over world gold', () => {
  const day = 86400;
  const sjc = [
    { t: 1 * day, buy: 130_000_000, sell: 134_000_000 },
    { t: 2 * day, buy: 132_000_000, sell: 136_000_000 },
    { t: 3 * day, buy: 131_500_000, sell: 135_500_000 },
  ];
  const world = [
    { t: 1 * day, usd: 3600, vnd: 114_000_000 },
    { t: 2 * day, usd: 3650, vnd: 116_000_000 },
    { t: 3 * day, usd: 3666, vnd: 116_500_000 },
  ];
  const s = computeRangeStats(sjc, world);
  assert.equal(s.change, 1_500_000);
  assert.equal(s.high, 136_000_000);
  assert.equal(s.low, 134_000_000);
  assert.equal(Math.round(s.avgPremium), Math.round((20_000_000 + 20_000_000 + 19_000_000) / 3));
  assert.equal(s.avgDealerGap, 4_000_000);
  assert.equal(computeRangeStats([], world), null);
  assert.equal(valueAt(world, 2.5 * day).vnd, 116_000_000);
});

test('previous-day point uses the Vietnam calendar day', () => {
  // 17/12 08:00 VN = 01:00 UTC; 16/12 23:00 VN = 16:00 UTC
  const ref = Date.UTC(2026, 11, 17, 1) / 1000;
  const pts = [
    { t: Date.UTC(2026, 11, 16, 3) / 1000, sell: 1 },
    { t: Date.UTC(2026, 11, 16, 16) / 1000, sell: 2 },
    { t: Date.UTC(2026, 11, 17, 0, 30) / 1000, sell: 3 },
  ];
  assert.equal(previousDayPoint(pts, ref).sell, 2);
});

test('axis ticks are evenly spaced round numbers inside the range', () => {
  const ticks = axisTicks(112_300_000, 137_800_000, 5);
  assert.ok(ticks.length >= 3);
  const step = ticks[1] - ticks[0];
  assert.ok(ticks.every((v, i) => i === 0 || v - ticks[i - 1] === step));
  assert.ok(ticks[0] >= 112_300_000 && ticks.at(-1) <= 137_800_000);
});

test('FAQ answers embed live numbers and stay language-pure', () => {
  const input = {
    sjcBuy: 131_500_000,
    sjcSell: 135_500_000,
    ringSell: 135_300_000,
    xauUsd: 3666.04,
    usdVnd: 26320,
    worldVnd: 116_333_669,
    premium: 19_166_331,
    premiumPct: 16.5,
    updatedLabel: '08:31 17/12/2026',
    domesticLive: true,
  };
  const vi = buildGoldFaq('vi', input);
  const en = buildGoldFaq('en', input);
  const zh = buildGoldFaq('zh', input);
  assert.equal(vi.length, en.length);
  assert.equal(vi.length, zh.length);
  assert.ok(vi[0].a.includes('135.500'));
  assert.ok(en[0].a.includes('135,500'));
  for (const f of en) assert.equal(VN_RE.test(f.q + f.a) || CJK_RE.test(f.q + f.a), false, f.q);
  for (const f of zh) assert.equal(VN_RE.test(f.q + f.a), false, f.q);
  for (const f of vi) assert.equal(CJK_RE.test(f.q + f.a), false, f.q);
});

test('findBoardItem picks the first item of a brand group', () => {
  const brands = [
    { id: 'sjc', name: 'SJC', items: [
      { id: 'a', name: 'Vàng SJC 1L', karat: '999.9', group: 'bar', buyVnd: 1, sellVnd: 2 },
      { id: 'b', name: 'Vàng nhẫn SJC', karat: '999.9', group: 'ring', buyVnd: 3, sellVnd: 4 },
    ] },
  ];
  assert.equal(findBoardItem(brands, 'sjc', 'ring').id, 'b');
  assert.equal(findBoardItem(brands, 'pnj', 'ring'), null);
});

test('market feed exposes official SJC/PNJ boards and gold history; SSR renders the gold table', () => {
  const feed = fs.readFileSync(path.join(ROOT, 'api', 'market_feed.php'), 'utf8');
  const gold = fs.readFileSync(path.join(ROOT, 'api', 'core', 'gold_prices.php'), 'utf8');
  const ssr = fs.readFileSync(path.join(ROOT, 'api', 'ssr_render.php'), 'utf8');
  assert.ok(feed.includes("'gold_history'"), 'feed=gold_history must be allowed');
  assert.ok(feed.includes('vneGetDomesticGoldBrands'), 'gold feed must use the official boards');
  assert.ok(gold.includes('GetCurrentGoldPrices') && gold.includes('GetGoldPriceHistory'), 'SJC endpoints');
  assert.ok(gold.includes('edge-api.pnj.io'), 'PNJ endpoint');
  assert.ok(gold.includes("'+85 days'"), 'SJC history must be chunked under the 90-day limit');
  assert.ok(ssr.includes("$baseCleanPath === '/gia-vang/'") && ssr.includes('vneGetDomesticGoldBrands(false)'), 'SSR gold table must read cache only');
});

test('SJC history has no holes even though the source cuts long answers', () => {
  const file = path.join(os.tmpdir(), `gold-${process.pid}.php`);
  fs.writeFileSync(file, `<?php
define('VNE_APP', 1);
require '${path.join(ROOT, 'api/core/gold_prices.php').replace(/\\/g, '/')}';
$calls = 0;
// Nguồn giả: 2 dòng mỗi ngày, nghỉ 9 ngày giữa kỳ, mỗi lần trả tối đa 100 dòng đầu
$fetch = function (array $p) use (&$calls) {
    $calls++;
    $tz = new DateTimeZone('Asia/Ho_Chi_Minh');
    $a = DateTimeImmutable::createFromFormat('!d/m/Y', $p['fromDate'], $tz);
    $b = DateTimeImmutable::createFromFormat('!d/m/Y', $p['toDate'], $tz);
    if ($a->diff($b)->days >= 90) return ['success' => false];
    $holiday = (new DateTimeImmutable('now', $tz))->modify('-200 days')->setTime(0, 0)->getTimestamp();
    $rows = [];
    for ($d = $a; $d <= $b; $d = $d->modify('+1 day')) foreach ([9, 15] as $h) {
        $t = $d->setTime($h, 0)->getTimestamp();
        if ($t > time() || ($t > $holiday && $t < $holiday + 9 * 86400)) continue;
        $rows[] = ['GroupDate' => '/Date(' . $t . '000)/', 'BuyValue' => $h, 'SellValue' => 100 + $h];
    }
    return ['success' => true, 'data' => array_slice($rows, 0, 100)];
};
$p = vneGoldDailyClose(vneFetchSjcHistory(1, 365, $fetch));
$gap = 0; $partial = 0;
foreach ($p as $i => $x) { if ($i) $gap = max($gap, $x['t'] - $p[$i - 1]['t']); if ($i < count($p) - 1 && $x['sell'] !== 115) $partial++; }
$n = $calls; $calls = 0;
$none = vneFetchSjcHistory(1, 365, function () use (&$calls) { $calls++; return null; });
echo json_encode(['days' => count($p), 'gap' => $gap / 86400, 'partial' => $partial, 'calls' => $n, 'none' => count($none), 'noneCalls' => $calls]);
`);
  try {
    const r = JSON.parse(execFileSync('php', [file], { encoding: 'utf8' }));
    assert.ok(r.days >= 354, `days ${r.days}`);
    assert.ok(r.gap <= 10.1, `gap ${r.gap}`);
    assert.equal(r.partial, 0);
    assert.ok(r.calls <= 12, `calls ${r.calls}`);
    assert.equal(r.none, 0);
    assert.ok(r.noneCalls <= 6);
  } finally {
    fs.unlinkSync(file);
  }
});
