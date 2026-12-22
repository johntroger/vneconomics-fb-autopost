import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { MARKET_MENU_ITEMS, MARKET_MENU_GROUPS } from '../src/features/market/marketFeedService.ts';
import { agriMovers, averageChange, averagePrice, byGroup, cnyHalfKgToVndKg, coffeeBasis, formatDay, formatDelta, harvestResult, rangePct, seasonPeaks } from '../src/features/market/agri/agriModel.ts';
import { AGRI_DISCLAIMER, AGRI_SOURCES, agriSeoDescription, buildAgriFaq } from '../src/features/market/agri/agriContent.ts';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const VI = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
const CJK = /[\u4e00-\u9fff]/;

let hasPhp = true;
try { execFileSync('php', ['-v']); } catch { hasPhp = false; }

/** Runs PHP against the real module; the cache lives in memory and the network is a stub. */
function php(code, setup = '') {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'agri-')), 't.php');
  fs.writeFileSync(file, `<?php
$GLOBALS['c'] = []; $GLOBALS['net'] = []; $GLOBALS['calls'] = 0;
function vneCacheGet($k, $t = 0, $s = '') { return $GLOBALS['c']["$s/$k"] ?? null; }
function vneCacheSet($k, $v, $s = '', $t = 0) { $GLOBALS['c']["$s/$k"] = $v; return true; }
function vneCachePath($k, $s = '') { return sys_get_temp_dir() . "/agri-test-$k"; }
function vneFxFetchMany($urls, $t) { $GLOBALS['calls']++; $o = []; foreach ($urls as $k => $u) $o[$k] = $GLOBALS['net'][$k] ?? null; return $o; }
require ${JSON.stringify(path.join(ROOT, 'api/core/agri_prices.php'))};
$F = ${JSON.stringify(path.join(ROOT, 'tests/fixtures/'))};
${setup}
echo json_encode(${code}, JSON_UNESCAPED_UNICODE);`);
  return JSON.parse(execFileSync('php', [file], { encoding: 'utf8', maxBuffer: 5e7 }));
}
const opt = { skip: !hasPhp && 'PHP not installed' };

test('page is wired: menu, route, feed, SSR, sitemap, reserved handle', () => {
  const item = MARKET_MENU_ITEMS.find((m) => m.type === 'agri');
  assert.equal(item.path, '/gia-nong-san/');
  assert.ok(MARKET_MENU_GROUPS.find((g) => g.id === 'commodity').types.includes('agri'));
  assert.ok(!VI.test(item.titleEn + item.descEn + item.titleZh + item.descZh) && !CJK.test(item.titleVi + item.descVi));
  assert.match(read('src/App.tsx'), /path="\/gia-nong-san\/\*"/);
  for (const f of ['agri_prices', 'agri_history']) assert.ok(read('api/market_feed.php').includes(`'${f}'`));
  assert.match(read('api/ssr_render.php'), /core\/agri_prices\.php/);
  assert.equal(read('api/sitemap.php').split("'/gia-nong-san/'").length, 3);
  assert.ok(read('api/profiles.php').includes("'gia-nong-san'"));
});

test('PHP: coffee, pepper and VFA parsers read the source markup', opt, () => {
  assert.deepEqual(php("vneParseAgriCoffeePage(file_get_contents($F . 'agri_coffee.html'))").slice(-2), [['2026-12-21', 72600], ['2026-12-22', 73500]]);
  const p = php("vneParseAgriPepper(file_get_contents($F . 'agri_pepper.html'))");
  assert.equal(p.date, '2026-12-22');
  assert.deepEqual(p.rows['pp-dak-lak'], { region: 'Đắk Lắk', price: 132500, change: 500 });
  const v = php("vneParseAgriVfa(file_get_contents($F . 'agri_vfa.html'))");
  assert.equal(v.export.rows.length, 10);
  assert.deepEqual(v.export.rows[1], { country: 'Việt Nam', grade: 'Jasmine', low: 592, high: 596, change: 16 });
  assert.deepEqual(v.export.rows[4], { country: 'Thái Lan', grade: '100% tấm', low: 438, high: 442, change: -2 });
  assert.deepEqual([v.domestic.from, v.domestic.to, v.domestic.rows.length], ['2026-12-03', '2026-12-10', 8]);
  assert.deepEqual(v.domestic.rows[0], { id: 'vf-lua-thom', name: 'Lúa thơm', max: 7550, avg: 7400, change: -43 });
  assert.deepEqual(php("[vneParseAgriCoffeePage('<html>One moment, please</html>'), vneParseAgriPepper('<p>x</p>'), vneParseAgriVfa(null)]"), [[], null, null]);
});

test('PHP: Ministry tables become series; nulls and one-off typos are dropped', opt, () => {
  const j = { tables: [
    { id: 'gia-rau-qua-viet-nam', periods: ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04'], rows: [{ n: 'Cà chua – Bán lẻ – Cà Mau', v: [20000, 54000, null, 21000] }] },
    { id: 'gia-rau-qua-tai-trung-quoc-xinfadi', periods: ['2026-11', '2026-12'], rows: [{ n: 'Sầu riêng', v: [17, 19.75] }, { n: 'Tỏi', v: [4, 4] }] },
  ] };
  const s = php(`vneParseAgriMinistry([${JSON.stringify(JSON.stringify(j)).replace(/\$/g, '\\$')}])`);
  assert.deepEqual(Object.keys(s), ['fr-ca-chua-ban-le-ca-mau', 'cn-sau-rieng']);
  assert.deepEqual(s['fr-ca-chua-ban-le-ca-mau'].p, [['2026-12-01', 20000], ['2026-12-04', 21000]]);
  assert.equal(s['fr-ca-chua-ban-le-ca-mau'].group, 'veg');
});

test('PHP: stale quotes are dropped and changes compare by date', opt, () => {
  const mk = "['group'=>'fruit','name'=>'Nhãn','currency'=>'VND','unit'=>'kg','freq'=>'D','p'=>[['2025-12-10',10000],['2026-11-17',18000],['2026-12-10',20000],['2026-12-17',22000]]]";
  const at = (d) => `vneAgriSummarise('x', ${mk}, strtotime('${d}'))`;
  const r = php(at('2026-12-22 03:00 UTC'));
  assert.deepEqual([r.price, r.change, r.ch1w, r.ch1m, r.ch1y, r.ageDays], [22000, 2000, 10, 22.22, 120, 5]);
  assert.equal(php(at('2027-04-01')), null);
});

test('PHP: refresh merges sources, survives a failed one, does not refetch while fresh', opt, () => {
  const r = php('$out', `
    $GLOBALS['net'] = ['coffee|dak-lak' => str_replace(['22/12/2026', '73.500'], [date('d/m/Y'), '74.100'], file_get_contents($F . 'agri_coffee.html'))];
    $a = vneGetAgriPrices(true); unset($GLOBALS['c']['market/market_agri_v1']); vneGetAgriPrices(true);
    $by = array_column($a['items'], null, 'id');
    $h = vneGetAgriHistory('cf-dak-lak', '3mo');
    $out = ['today' => date('Y-m-d'), 'cf' => [$by['cf-dak-lak']['price'], $by['cf-dak-lak']['date']], 'src' => array_column($a['sources'], 'ok'), 'live' => $a['live'], 'calls' => $GLOBALS['calls'], 'last' => end($h['points'])['v'], 'season' => count($h['season']['index']), 'bad' => vneGetAgriHistory('nope', '1y')];`);
  assert.deepEqual(r.cf, [74100, r.today]);
  assert.deepEqual(r.src, [false, true, false, false]);
  assert.deepEqual([r.live, r.calls, r.last, r.season, r.bad], [true, 1, 74100, 12, null]);
});

// The bundled seed is dated 22/12/2026, so the clock-dependent parts are read through the series, not "today"
const seedFeed = () => php('$out', `
  $now = strtotime('2026-12-22 05:00 UTC'); $items = [];
  foreach (vneAgriAllSeries() as $id => $s) { $row = vneAgriSummarise($id, $s, $now); if ($row) $items[] = $row; }
  $out = ['items' => $items, 'vfa' => vneAgriVfaLabelled(vneAgriSeed()['vfa']), 'sources' => [], 'live' => false, 'updatedAt' => ''];`);

test('every product, place and stage has a clean VI/EN/ZH name', opt, () => {
  const d = seedFeed();
  assert.ok(d.items.length >= 45);
  assert.ok(!d.items.some((i) => i.id === 'fr-nhan-tieu-da-bo-thu-mua-vinh-long'), 'series that ended in 2025 is hidden');
  const labels = d.items.flatMap((i) => [i.name, i.region, i.stageLabel]).concat(d.vfa.export.rows.flatMap((r) => [r.country, r.grade]), d.vfa.domestic.rows.map((r) => r.name));
  for (const l of labels) {
    assert.ok(!VI.test(l.en + l.zh), JSON.stringify(l));
    assert.ok(!CJK.test(l.vi + l.en), JSON.stringify(l));
    if (l.vi && !/^(Pakistan)$/.test(l.vi)) assert.ok(CJK.test(l.zh), JSON.stringify(l));
  }
});

test('FAQ and SEO text use the live figures in one language only', opt, () => {
  const d = seedFeed();
  for (const lang of ['vi', 'en', 'zh']) {
    const faq = buildAgriFaq(lang, d, 26000);
    assert.equal(faq.length, 6);
    const text = faq.map((f) => f.q + f.a).join(' ') + agriSeoDescription(lang, d, '22/12/2026', '') + AGRI_DISCLAIMER[lang] + AGRI_SOURCES.map((s) => s.name[lang] + s.note[lang]).join(' ');
    if (lang !== 'vi') assert.ok(!VI.test(text));
    if (lang !== 'zh') assert.ok(!CJK.test(text));
    assert.ok(text.includes(lang === 'vi' ? '73.400' : '73,400'));
    assert.ok(!/NaN|undefined|null/.test(text));
  }
  assert.equal(buildAgriFaq('vi', null, 26000).length, 1);
  assert.equal(agriSeoDescription('vi', null, 'x', 'fallback'), 'fallback');
  const coffee = byGroup(d.items, 'coffee');
  assert.equal(averagePrice(coffee), 73400);
  assert.equal(averageChange(coffee), 875);
  const b = coffeeBasis(d.items, 26000);
  assert.equal(Math.round(b.worldVnd), 71578);
  assert.equal(Math.round(b.diff), 1822);
  const mv = agriMovers(d.items);
  const products = [...mv.up, ...mv.down].map((i) => i.product);
  assert.equal(new Set(products).size, products.length);
  assert.equal(rangePct(d.items.find((i) => i.id === 'pp-dak-lak')), null, 'no range until there is history');
});

test('calculator, units and season helpers', () => {
  assert.deepEqual(harvestResult({ areaHa: 2, yieldTonneHa: 3, price: 70000, costPerHa: 90e6 }), { outputKg: 6000, revenue: 420e6, cost: 180e6, profit: 240e6, marginPct: (240 / 420) * 100, breakEven: 30000 });
  assert.equal(harvestResult({ areaHa: 0, yieldTonneHa: 3, price: 1, costPerHa: 1 }).breakEven, 0);
  assert.equal(cnyHalfKgToVndKg(19.75, 3600), 142200);
  assert.equal(formatDay('2026-12-01', 'vi', true), '12/2026');
  assert.equal(formatDelta(-43, 'vi'), '−43');
  assert.equal(formatDelta(0, 'vi'), '0');
  assert.deepEqual(seasonPeaks({ index: [107, 123, 129, 127, 81, 73, 75, 72, 77, 98, 116, 115], years: 3, from: 2024, to: 2026 }), { high: 2, low: 7 });
});

test('PHP: SSR page carries prices in each language', opt, () => {
  for (const [li, title, price] of [[0, 'Giá nông sản hôm nay 22/12/2026', '69.000'], [1, 'Vietnam Farm Prices Today 22/12/2026', '69,000'], [2, '今日越南农产品价格 22/12/2026', '69,000']]) {
    const r = php('$out', `$GLOBALS['c']['market/market_agri_v1'] = ${'$d'} = (function () { $items = []; foreach (vneAgriAllSeries() as $id => $s) { $row = vneAgriSummarise($id, $s, strtotime('2026-12-22 05:00 UTC')); if ($row) $items[] = $row; } return ['items' => $items]; })(); $out = vneAgriSsr(${li}, '22/12/2026', 'https://x/thi-truong/');`);
    assert.equal(r.h1, title);
    assert.ok(r.html.includes(price) && r.html.includes('<table>'));
    if (li) assert.ok(!VI.test(r.html + r.title + r.desc));
  }
});
