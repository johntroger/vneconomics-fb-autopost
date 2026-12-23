import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
const opts = { skip: spawnSync('php', ['-v']).status !== 0 && 'php not installed' };
const registry = JSON.parse(fs.readFileSync(path.join(ROOT, 'api/core/market_pages.json'), 'utf8'));

/** Chạy PHP với mọi module của các trang mới, bộ đệm giả trong bộ nhớ, không mạng. */
function php(code, cache = {}) {
  const src = `<?php error_reporting(E_ALL); define('VNE_APP', true);
$GLOBALS['c'] = json_decode(${JSON.stringify(JSON.stringify(cache)).replace(/\$/g, '\\$')}, true);
function vneCacheGet($k, $t = 0, $n = '') { return $GLOBALS['c'][$k] ?? null; }
function vneCacheSet($k, $v, $n = '', $t = 0) { $GLOBALS['c'][$k] = $v; return true; }
function vneHistoryGet($k) { return null; }
function vneFxFetchMany($u, $t = 0) { return array_map(fn($x) => null, $u); }
function vneGetStockHistory($s, $r) { return ['bars' => []]; }
foreach (['macro_commodities','commodity_sim','carbon_sim','market_pages','silver_prices','world_indices','econ_calendar','real_estate','carbon_page','agri_prices'] as $m) require_once '${ROOT}/api/core/' . $m . '.php';
$fx = fn($f) => file_get_contents('${ROOT}/tests/fixtures/' . $f);
$out = (function () use ($fx) { ${code} })();
echo json_encode($out, JSON_UNESCAPED_UNICODE);`;
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'vne-pages-')), 't.php');
  fs.writeFileSync(file, src);
  const r = spawnSync('php', ['-d', 'display_errors=1', file], { encoding: 'utf8' });
  fs.rmSync(path.dirname(file), { recursive: true });
  assert.doesNotMatch(r.stdout + r.stderr, /Fatal|Warning|Notice|Deprecated/, (r.stdout + r.stderr).slice(0, 600));
  return JSON.parse(r.stdout);
}

test('Phú Quý silver board parses names, units and prices', opts, () => {
  const items = php("return vneParseSilverBoard($fx('silver_phuquy.html'));");
  assert.deepEqual(items.map((i) => [i.id, i.unit, i.buy, i.sell]), [
    ['bar1', 'tael', 1509000, 1556000], ['bar5', 'tael', 1509000, 1556000], ['coin', 'tael', 1509000, 1775000],
    ['kilo', 'kg', 40239899, 41493230], ['other', 'tael', 1246570, null],
  ]);
  assert.equal(php("return vneParseSilverBoard('<html>bảo trì</html>');"), null);
  assert.equal(php(`return vneParseSilverTime('{"success":true,"lastTime":"10:07","lastDate":"23/12/2026"}');`), '2026-12-23T10:07:00+07:00');
  assert.equal(php("return vneParseSilverTime('');"), null);
});

test('Silver history keeps one closing price per day and measures changes from it', opts, () => {
  const raw = JSON.stringify({ Dates: ['2026-12-20T08:00:00', '2026-12-20T17:00:00', '2026-12-21T09:00:00', '2026-12-22T09:00:00'], LastBuyPrices: [1400000, 1450000, 1500000, 5], LastSellPrices: [1450000, 1500000, 1550000, 6] });
  const pts = php(`return vneParseSilverHistory('${raw}');`);
  assert.deepEqual(pts.map((p) => p.sell), [1500000, 1550000]);
  const ch = php("$n = time(); $p = []; for ($i = 400; $i >= 1; $i--) $p[] = ['t' => $n - $i * 86400, 'buy' => 1, 'sell' => 1000000]; return vneSilverChanges($p, 1100000);");
  assert.equal(ch.ch1w, 10);
  assert.equal(ch.ch1y, 10);
  assert.equal(ch.high52, 1100000);
});

test('Weekly correlation is 1 for identical markets, −1 for opposite, null when short', opts, () => {
  const r = php(`$n = 1790000000; $a = $b = $s = []; $x = $y = 100;
    for ($i = 400; $i >= 0; $i--) { $m = sin($i) / 50; $x *= 1 + $m; $y *= 1 - $m; $a[] = [$n - $i * 86400, $x]; $b[] = [$n - $i * 86400, $y]; if ($i < 60) $s[] = [$n - $i * 86400, $x]; }
    $w = fn($p) => vneWeeklyReturns($p, $n);
    return [vneCorrelation($w($a), $w($a)), vneCorrelation($w($a), $w($b)), vneCorrelation($w($a), $w($s))];`);
  assert.equal(r[0], 1);
  assert.ok(r[1] < -0.95);
  assert.equal(r[2], null);
  assert.equal(php("return vneGetWorldHistory('AAPL', '1y');"), null, 'only listed symbols are fetched');
  assert.equal(php("return vneGetWorldHistory('^GSPC', '10y');"), null);
});

test('This week’s calendar drops low-impact rows and sorts by time', opts, () => {
  const items = php("return vneParseCalendarWeek($fx('ff_calendar.json'));");
  assert.deepEqual(items.map((i) => [i.title, i.impact]), [['Prelim GDP q/q', 3], ['Core Durable Goods Orders m/m', 2], ['Bank Holiday', 0]]);
  assert.equal(items[0].t, Date.parse('2026-12-22T13:30:00Z') / 1000);
  assert.equal(php("return vneParseCalendarWeek('<html>');"), null);
});

test('Hand-written events are listed in Vietnam time', opts, () => {
  const ev = php("return array_map(fn($e) => [$e['kind']['id'], $e['date'], $e['time'], $e['end']], vneUpcomingEvents(strtotime('2027-01-26 12:00 +07:00'), 5));");
  assert.deepEqual(ev.find((e) => e[0] === 'fomc'), ['fomc', '2027-01-28', '02:00', '2027-01-28'], '14:00 New York is 02:00 the next day in Vietnam');
  const tet = php("return array_map(fn($e) => $e['kind']['id'], vneUpcomingEvents(strtotime('2027-02-09 12:00 +07:00'), 1));");
  assert.deepEqual(tet, ['vn_closed'], 'a holiday stays listed until its last day');
});

test('Every page with its own SSR renders in three languages, with and without prices', opts, () => {
  const quote = (symbol, price) => ({ symbol, id: symbol, price, prevClose: price, ch1d: 1.2, ch1m: -2, chYtd: 3, ch1y: 4, corrVn: 0.4 });
  const cache = {
    silver_vn_v1: { items: [{ id: 'bar1', name: { vi: 'Bạc miếng', en: 'Bar', zh: '银片' }, unit: 'tael', buy: 1509000, sell: 1556000 }] },
    market_commodities_v1: { items: [quote('SI=F', 41.5), quote('USDVND=X', 26045)] },
    world_indices_v1: { items: ['^DJI', '^GSPC', 'VNINDEX'].map((s) => quote(s, 1234.5)) },
    sim_carbon_quotes_v1: { items: [quote('EUA', 81.2), quote('EURVND', 27771)] },
  };
  for (const page of registry.pages.filter((p) => p.ssr)) {
    for (const [li, c] of [[0, cache], [1, cache], [2, cache], [0, {}]]) {
      const r = php(`return ${page.ssr.fn}(${li}, '23/12/2026', 'https://vneconomics.com/thi-truong/');`, c);
      const all = r.h1 + r.title + r.desc + r.html;
      assert.ok(r.h1.length > 8 && r.desc.length > 40 && r.title.endsWith('| VNEconomics'), page.path);
      assert.equal((r.html.match(/<h1>/g) ?? []).length, 1);
      if (li === 0) assert.doesNotMatch(all, /[\u4e00-\u9fff]/, page.path);
      if (li > 0 && page.type !== 'agri') assert.doesNotMatch(all, /[ăđơưạảấầậắằặếềệọỏốồộớờợụủứừựỳỹỷịỉẹẻ]/i, `${page.path} ${li}`);
    }
  }
  assert.match(php("return vneSilverSsr(0, '23/12/2026', '/');", cache).desc, /bán ra 1\.556\.000 đồng/);
});
