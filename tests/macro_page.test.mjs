import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  COMMODITIES,
  COUNTRIES,
  IMF_INDICATORS,
  averageBetween,
  cagr,
  formatPct,
  fuelChanges,
  fuelKind,
  fuelSeries,
  groupAverage,
  heatColor,
  historyStats,
  imfSeries,
  lastActual,
  localVnd,
  movers,
  niceTicks,
  quotesByGroup,
  rangePosition,
  rankCountries,
  specOf,
  toUsd,
  usdPerTonne,
  valueAt,
  vnDateTime,
  worldCostShare,
} from '../src/features/market/macro/macroModel.ts';
import { OFFICIAL_VN, buildMacroFaq, formatOfficial } from '../src/features/market/macro/macroContent.ts';

const ROOT = path.resolve(import.meta.dirname, '..');
const VN_RE = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
const CJK_RE = /[\u4e00-\u9fff]/;

const q = (symbol, price, extra = {}) => ({
  symbol, name: symbol, currency: 'USD', price, prevClose: price, ch1d: 0, ch1w: 0, ch1m: 0, ch3m: 0, chYtd: 0, ch1y: 0,
  high52: price * 1.2, low52: price * 0.8, spark: [price, price], time: 1797578859, ...extra,
});

test('every commodity spec is unique, trilingual and pure per language', () => {
  const syms = new Set(COMMODITIES.map((c) => c.symbol));
  assert.equal(syms.size, COMMODITIES.length);
  assert.ok(COMMODITIES.length >= 20);
  for (const c of COMMODITIES) {
    for (const t of [c.name, c.unit, c.note]) {
      assert.doesNotMatch(t.en, VN_RE, `${c.symbol} en`);
      assert.doesNotMatch(t.en, CJK_RE, `${c.symbol} en`);
      assert.doesNotMatch(t.zh, VN_RE, `${c.symbol} zh`);
      assert.doesNotMatch(t.vi, CJK_RE, `${c.symbol} vi`);
    }
  }
  // Server whitelist matches the client specs
  const php = fs.readFileSync(path.join(ROOT, 'api/core/macro_commodities.php'), 'utf8');
  for (const c of COMMODITIES) assert.ok(php.includes(`'${c.symbol}'`), `server fetches ${c.symbol}`);
});

test('unit conversions: cents, litres, taels and tonnes', () => {
  assert.equal(toUsd(282.6, 'USX'), 2.826);
  assert.equal(toUsd(80, 'USD'), 80);
  const brent = specOf('BZ=F');
  // 80 USD/bbl at 26,000 VND/USD ≈ 13,083 VND per litre of crude
  assert.ok(Math.abs(localVnd(brent, 80, 26000) - 13083) < 2);
  const gold = specOf('GC=F');
  // 1 tael = 37.5 g = 1.2057 oz
  assert.ok(Math.abs(localVnd(gold, 3700, 26000) / (3700 * 26000) - 1.20565) < 0.0001);
  const coffee = specOf('KC=F');
  // 2.826 USD/lb ≈ 6,230 USD/t ≈ 162,000 VND/kg
  assert.ok(Math.abs(usdPerTonne(coffee, 2.826) - 6230.3) < 1);
  assert.ok(Math.abs(localVnd(coffee, 2.826, 26000) - 161988) < 50);
  const rice = specOf('ZR=F');
  assert.ok(Math.abs(usdPerTonne(rice, 19.195) - 423.2) < 0.5, 'cwt to tonne');
  assert.equal(localVnd(specOf('DX-Y.NYB'), 106, 26000), 0);
  assert.equal(localVnd(brent, 0, 26000), 0);
});

test('formatting, heat colours and 52-week position', () => {
  assert.equal(formatPct(1.234, 'vi'), '+1,23%');
  assert.equal(formatPct(-0.5, 'en', 1), '−0.5%');
  assert.equal(formatPct(null, 'en'), '—');
  assert.equal(rangePosition({ price: 90, low52: 80, high52: 100 }), 50);
  assert.equal(rangePosition({ price: 120, low52: 80, high52: 100 }), 100);
  assert.match(heatColor(4), /^rgba\(5,150,105/);
  assert.match(heatColor(-4), /^rgba\(225,29,72/);
  assert.deepEqual(niceTicks(0, 10, 6), [0, 2, 4, 6, 8, 10]);
  assert.equal(vnDateTime('2026-12-17T08:00:00Z'), '15:00 17/12/2026');
});

test('groups, movers and averages skip stale and market rows', () => {
  const items = [
    q('BZ=F', 87, { ch1m: 5 }),
    q('CL=F', 80, { ch1m: -2 }),
    q('KC=F', 282, { currency: 'USX', ch1m: 9 }),
    q('HG=F', 5.4, { ch1m: -6, stale: true }),
    q('DX-Y.NYB', 106, { ch1m: 20 }),
  ];
  assert.deepEqual(quotesByGroup(items, 'energy').map((r) => r.spec.symbol), ['BZ=F', 'CL=F']);
  const mv = movers(items, 'ch1m');
  assert.deepEqual(mv.up.map((x) => x.symbol), ['KC=F', 'BZ=F']);
  assert.deepEqual(mv.down.map((x) => x.symbol), ['CL=F']);
  assert.equal(groupAverage(items, 'energy', 'ch1m'), 1.5);
  assert.equal(groupAverage(items, 'agri', 'ch1d'), 0);
  assert.equal(historyStats([{ t: 1, v: 100 }, { t: 2, v: 90 }, { t: 3, v: 110 }]).changePct, 10);
});

test('fuel helpers: kinds, changes between price lists, world cost share', () => {
  assert.equal(fuelKind({ name: 'Xăng E10 RON 95-V', nameEn: 'E10 RON 95-V' }), 'gasoline');
  assert.equal(fuelKind({ name: 'DO 0,001S-V', nameEn: 'DO 0,001S-V' }), 'diesel');
  assert.equal(fuelKind({ name: 'Dầu hỏa 2-K', nameEn: '2-K Kerosene' }), 'kerosene');
  const hist = [
    { at: '2026-12-10T08:00:00Z', prices: { x95: 20800, do: 24500 } },
    { at: '2026-12-17T08:00:00Z', prices: { x95: 20340, do: 24280, ko: 21690 } },
  ];
  assert.deepEqual(fuelChanges(hist), { x95: -460, do: -220 });
  assert.deepEqual(fuelChanges(hist.slice(0, 1)), {});
  assert.equal(fuelSeries(hist, 'x95').length, 2);
  // 2.4569 USD/gal at 26,062 ≈ 16,915 VND/l against a 20,340 pump price ≈ 83%
  const share = worldCostShare(20340, 2.4569, 26062);
  assert.ok(share > 82 && share < 84, String(share));
});

const MACRO = {
  currentYear: 2026,
  weo: 'World Economic Outlook (October 2026)',
  imf: {
    NGDP_RPCH: { unit: '%', countries: { VNM: { 2015: 7, 2019: 7.4, 2024: 7, 2025: 8, 2026: 8.4, 2027: 7.5 }, THA: { 2026: 2.1 }, CHN: { 2026: 4.4 } } },
    PCPIPCH: { unit: '%', countries: { VNM: { 2025: 3.3, 2026: 4.7 }, THA: { 2026: 0.9 } } },
    NGDPDPC: { unit: 'USD', countries: { VNM: { 2015: 2582.38, 2026: 5259.446 } } },
  },
  wb: {},
  live: true,
  updatedAt: '',
  source: '',
};

test('IMF series: projections, averages, CAGR and regional ranking', () => {
  const gdp = imfSeries(MACRO, 'NGDP_RPCH');
  assert.deepEqual(gdp.filter((p) => p.forecast).map((p) => p.year), [2026, 2027]);
  assert.equal(lastActual(gdp).year, 2025);
  assert.equal(valueAt(gdp, 2026), 8.4);
  assert.equal(averageBetween(gdp, 2015, 2019), 7.2);
  const pc = imfSeries(MACRO, 'NGDPDPC');
  assert.ok(Math.abs(cagr(pc, 2015, 2026) - 6.68) < 0.05);
  const rank = rankCountries(MACRO, 'NGDP_RPCH', 2026, true);
  assert.deepEqual(rank.map((r) => r.code), ['VNM', 'CHN', 'THA']);
  const cpiRank = rankCountries(MACRO, 'PCPIPCH', 2026, false);
  assert.equal(cpiRank[0].code, 'THA', 'lower inflation ranks first');
  assert.equal(COUNTRIES[0].code, 'VNM');
  assert.ok(IMF_INDICATORS.every((i) => i.label.zh && !VN_RE.test(i.label.zh)));
});

test('official GSO figures carry sources and format per language', () => {
  for (const f of OFFICIAL_VN) assert.match(f.source, /^https:\/\//);
  const exp = OFFICIAL_VN.find((f) => f.id === 'exports');
  assert.equal(formatOfficial(exp, 'vi'), '564,68 tỷ USD');
  assert.equal(formatOfficial(exp, 'en'), '$564.68 bn');
  assert.equal(formatOfficial(exp, 'zh'), '5,646.8 亿美元');
  assert.equal(formatOfficial(OFFICIAL_VN.find((f) => f.id === 'gdp_q3'), 'vi'), '+9,95%');
});

const FAQ_INPUT = {
  brentUsd: 87.46, brentCh1d: -1.2, wtiUsd: 80.67, goldUsd: 3690.5, usdVnd: 26062,
  ron95: 20340, e5: 17340, diesel: 24280, fuelEffective: '15:00 17/12/2026',
  gdpThisYear: 8.4, gdpNextYear: 7.5, cpiThisYear: 4.7, gdpPerCapita: 5259.4,
  thisYear: 2026, weo: 'World Economic Outlook (October 2026)', updatedLabel: '14:30 18/12/2026',
};

test('FAQ embeds live figures in all three languages', () => {
  for (const lang of ['vi', 'en', 'zh']) {
    const faq = buildMacroFaq(lang, FAQ_INPUT);
    assert.ok(faq.length >= 7);
    const text = faq.map((f) => f.q + f.a).join(' ');
    assert.ok(text.includes(lang === 'vi' ? '87,46' : '87.46'), 'Brent price');
    assert.ok(text.includes(lang === 'vi' ? '20.340' : '20,340'), 'RON 95 price');
    assert.ok(text.includes(lang === 'vi' ? '8,4%' : '8.4%'), 'IMF GDP forecast');
    if (lang === 'vi') assert.match(text, VN_RE);
    if (lang === 'zh') {
      assert.match(text, CJK_RE);
      assert.doesNotMatch(text, VN_RE);
    }
    if (lang === 'en') {
      assert.doesNotMatch(text, CJK_RE);
      assert.doesNotMatch(text, VN_RE);
    }
  }
  const empty = buildMacroFaq('vi', { ...FAQ_INPUT, brentUsd: 0, ron95: 0 });
  assert.ok(empty[0].a.includes('USD/thùng'), 'fallback answer without live prices');
  // In 2027+, GSO Q3/Nov figures keep their actual year (2026) instead of borrowing thisYear (2027)
  const y2027 = buildMacroFaq('vi', { ...FAQ_INPUT, thisYear: 2027 });
  const joined2027 = y2027.map((f) => f.a).join(' ');
  assert.ok(joined2027.includes('quý III/2026') && joined2027.includes('tháng 11/2026'));
  assert.ok(!joined2027.includes('quý III/2027') && !joined2027.includes('tháng 11/2027'));
});

test('server: feeds wired, parsers work, SSR reads cache only', () => {
  const feed = fs.readFileSync(path.join(ROOT, 'api/market_feed.php'), 'utf8');
  assert.match(feed, /require_once __DIR__ \. '\/core\/macro_commodities\.php'/);
  for (const f of ["'commodities'", "'commodity_history'", "'fuel_vn'", "'macro_vn'"]) assert.ok(feed.includes(f), `feed allows ${f}`);
  const ssr = fs.readFileSync(path.join(ROOT, 'api/ssr_render.php'), 'utf8');
  assert.match(ssr, /require_once __DIR__ \. '\/core\/macro_commodities\.php'/);
  for (const s of ['vneGetCommodities(false)', 'vneGetFuelPrices(false)', 'vneGetMacroVn(false)', 'Giá hàng hóa & vĩ mô Việt Nam hôm nay']) assert.ok(ssr.includes(s), s);

  let php = '';
  try {
    php = execFileSync('php', ['-v'], { encoding: 'utf8' });
  } catch {
    return; // PHP not installed: static checks above are enough
  }
  assert.ok(php.includes('PHP'));
  const script = `
    require '${path.join(ROOT, 'api/core/macro_commodities.php').replace(/\\/g, '/')}';
    $now = 1797578859; $ts = []; $cl = [];
    for ($i = 400; $i >= 0; $i--) { $t = $now - $i * 86400; if ((int)gmdate('N', $t) >= 6) continue; $ts[] = $t; $cl[] = 100 + ($i % 7); }
    $raw = json_encode(['chart' => ['result' => [['meta' => ['regularMarketPrice' => 110, 'regularMarketTime' => $now, 'currency' => 'USD'], 'timestamp' => $ts, 'indicators' => ['quote' => [['close' => $cl]]]]]]]);
    [$p, $m] = vneYahooCloses($raw);
    $s = vneSummariseCommodity('BZ=F', $p, $m, $now);
    $f = vneParsePetrolimex(json_encode(['Objects' => [
      ['Title' => 'Xăng E10 RON 95-V', 'EnglishTitle' => 'E10 RON 95-V', 'Zone1Price' => 20340, 'Zone2Price' => 20740, 'LastModified' => '2026-12-17T07:50:08Z', 'DIsplayOrder' => 3, 'Alias' => 'x95'],
      ['Title' => 'DO 0,001S-V', 'EnglishTitle' => 'DO 0,001S-V', 'Zone1Price' => 24280, 'Zone2Price' => 24760, 'LastModified' => '2026-12-17T07:51:14Z', 'DIsplayOrder' => 6, 'Alias' => 'do'],
      ['Title' => 'Dầu hỏa 2-K', 'EnglishTitle' => '2-K Kerosene', 'Zone1Price' => 21690, 'Zone2Price' => 22120, 'LastModified' => '2026-12-17T07:52:21Z', 'DIsplayOrder' => 8, 'Alias' => 'ko'],
    ]]));
    $imf = vneParseImfIndicator(json_encode(['values' => ['NGDP_RPCH' => ['VNM' => ['1999' => 4.8, '2026' => 8.4], 'USA' => ['2026' => 2]]]]), 'NGDP_RPCH', ['VNM', 'THA'], 2000);
    $w = vneParseWebgiaFuel('<p>Bảng giá bán lẻ xăng dầu Petrolimex được cập nhật mới nhất vào lúc 15:00:37 18/12/2026</p><table class="table">
<thead><tr><th>Sản phẩm</th><th class="text-right">Vùng 1</th><th class="text-right">Vùng 2</th></tr></thead>
<tbody><tr><th><a href="https://webgia.com/gia-xang-dau/petrolimex/" title="x">Xăng E10 RON 95 mức 5</a></th><td class="text-right">20.340</td><td class="text-right">20.740</td></tr><tr><th><a href="https://webgia.com/gia-xang-dau/petrolimex/" title="x">Xăng E10 RON 95 mức 3</a></th><td class="text-right">18.040</td><td class="text-right">18.400</td></tr><tr><th><a href="https://webgia.com/gia-xang-dau/petrolimex/" title="x">Xăng E5 RON 92 mức 2</a></th><td class="text-right">17.340</td><td class="text-right">17.680</td></tr><tr><th><a href="https://webgia.com/gia-xang-dau/petrolimex/" title="x">Dầu DO 0,001S mức 5</a></th><td class="text-right">24.280</td><td class="text-right">24.760</td></tr><tr><th><a href="https://webgia.com/gia-xang-dau/petrolimex/" title="x">Dầu DO 0,05S mức 2</a></th><td class="text-right">22.180</td><td class="text-right">22.620</td></tr><tr><th><a href="https://webgia.com/gia-xang-dau/petrolimex/" title="x">Dầu hỏa 2-K</a></th><td class="text-right">21.690</td><td class="text-right">22.120</td></tr></tbody></table>');
    echo json_encode(['s' => $s, 'f' => $f, 'w' => $w, 'imf' => $imf, 'url' => vnePetrolimexUrl()]);
  `;
  const out = JSON.parse(execFileSync('php', ['-r', script], { encoding: 'utf8' }));
  assert.equal(out.s.price, 110);
  assert.ok(out.s.ch1d !== null && out.s.ch1y !== null && out.s.chYtd !== null);
  assert.equal(out.s.spark.length, 30);
  assert.equal(out.s.stale, false);
  assert.deepEqual(out.f.items.map((i) => i.id), ['ron95-v', 'do-0001s', 'kerosene']);
  assert.deepEqual(out.w.items.map((i) => i.id), ['ron95-v', 'ron95-iii', 'ron92', 'do-0001s', 'do-005s', 'kerosene']);
  assert.equal(out.w.items[0].zone1, 20340);
  assert.equal(out.w.items[5].zone2, 22120);
  assert.equal(out.w.effectiveAt, '2026-12-18T15:00:37+07:00');
  for (const it of out.w.items) assert.ok(!/[^\x00-\x7F]/.test(it.nameEn), it.nameEn);
  assert.equal(out.f.effectiveAt, '2026-12-17T07:52:21Z');
  assert.deepEqual(out.imf, { VNM: { 2026: 8.4 } });
  assert.match(out.url, /^https:\/\/portals\.petrolimex\.com\.vn\/~apis\/portals\/cms\.item\/search\?x-request=eyJ/);
});

test('page wiring: section, FAQ JSON-LD, dated title and menu copy', () => {
  const page = fs.readFileSync(path.join(ROOT, 'src/features/market/MarketHubPage.tsx'), 'utf8');
  assert.ok(page.includes('<MacroSection'));
  assert.ok(page.includes('return macroFaq;'));
  assert.ok(page.includes('const specTitle = `${baseTitle} ${todayLabel}`'), 'dated H1/title');
  assert.ok(!page.includes('TVC%3AUKOIL'), 'old TradingView iframe removed');
  const section = fs.readFileSync(path.join(ROOT, 'src/features/market/macro/MacroSection.tsx'), 'utf8');
  for (const id of ['mc-headline', 'mc-official', 'mc-board', 'mc-chart', 'mc-heat', 'mc-fuel', 'mc-macro', 'mc-peers', 'mc-why', 'mc-faq']) {
    assert.ok(section.includes(`id="${id}"`), `section has ${id}`);
  }
  const svc = fs.readFileSync(path.join(ROOT, 'api/core/market_pages.json'), 'utf8');
  assert.ok(svc.includes('Giá hàng hóa & vĩ mô Việt Nam hôm nay'));
});
