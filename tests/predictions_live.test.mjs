import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {
  biggestMovers,
  brierScore,
  fedMoveOdds,
  filterWorld,
  formatAnchor,
  formatProb,
  formatProbChange,
  formatUsdCompact,
  inferCurrentFedUpper,
  realityReading,
  translateOutcome,
  translateWorldTitle,
} from '../src/features/predictions/live/predictionLiveModel.ts';
import { DISCLAIMER, HOW_IT_WORKS, VN_FORECASTS, buildPredictionFaq, forecastsWithLiveImf } from '../src/features/predictions/live/predictionContent.ts';
import { HOUSE_MARKETS, LEGACY_MARKETS, seedHistory } from '../src/features/predictions/houseMarkets.ts';

const ROOT = path.resolve(import.meta.dirname, '..');
const CJK_RE = /[\u4e00-\u9fff]/;
const VN_RE = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
const NOW = '2026-12-19T04:00:00Z';

function php(code) {
  const file = path.join(os.tmpdir(), `pred-${process.pid}-${Math.random().toString(36).slice(2)}.php`);
  fs.writeFileSync(file, `<?php\nrequire '${path.join(ROOT, 'api/core/prediction_markets.php').replace(/\\/g, '/')}';\n${code}`);
  try {
    return JSON.parse(execFileSync('php', [file], { encoding: 'utf8' }));
  } finally {
    fs.unlinkSync(file);
  }
}

let hasPhp = true;
try {
  execFileSync('php', ['-v']);
} catch {
  hasPhp = false;
}

const fixture = (name) => path.join(ROOT, 'tests/fixtures', name).replace(/\\/g, '/');

test('Polymarket parser keeps economic events, drops conflicts, short-term and settled ones', { skip: !hasPhp }, () => {
  const out = php(`
    $ev = json_decode(file_get_contents('${fixture('polymarket_events_economy.json')}'), true);
    echo json_encode(vnePredMergePoly(['economy' => $ev], strtotime('${NOW}')));
  `);
  const slugs = out.map((e) => e.slug);
  assert.ok(slugs.includes('fed-decision-in-january-20260729233815502'));
  assert.ok(slugs.includes('bitcoin-vs-gold-vs-sp-500-in-2026'));
  // politics/geopolitics tag, invade title, daily market, ≥98.5% with < 3 weeks left
  for (const gone of ['strait-of-hormuz-traffic-returns-to-normal-by-december-31', 'will-the-us-invade-iran-before-2027', 'bitcoin-above-on-december-21-2026', 'how-many-fed-rate-cuts-in-2026', 'us-recession-by-end-of-2026']) {
    assert.ok(!slugs.includes(gone), `${gone} should be filtered`);
  }
  const fed = out.find((e) => e.slug.startsWith('fed-decision-in-january'));
  assert.equal(fed.group, 'macro');
  assert.equal(fed.kind, 'multi');
  assert.equal(fed.outcomes[0].label, '25 bps increase');
  assert.equal(fed.outcomes[0].prob, 0.825); // bid/ask midpoint
  assert.equal(fed.url, 'https://polymarket.com/event/fed-decision-in-january-20260729233815502');
  // wide spread (0.40/0.95) falls back to the last trade
  const bvg = out.find((e) => e.slug === 'bitcoin-vs-gold-vs-sp-500-in-2026');
  assert.equal(bvg.group, 'crypto');
  assert.equal(bvg.outcomes[0].label, 'Gold');
  assert.equal(bvg.outcomes[0].prob, 0.91);
  // sorted by volume
  assert.deepEqual(out.map((e) => e.volume), [...out.map((e) => e.volume)].sort((a, b) => b - a));
});

test('Kalshi Fed ladder becomes a normalised distribution and expected upper bound', { skip: !hasPhp }, () => {
  const out = php(`
    $k = json_decode(file_get_contents('${fixture('kalshi_kxfed_events.json')}'), true);
    echo json_encode(vnePredParseKalshiFed($k, strtotime('${NOW}')));
  `);
  assert.deepEqual(out.map((m) => m.date), ['2027-01-27', '2027-03-17']); // past December meeting dropped, sorted
  const jan = out[0];
  assert.equal(jan.mostLikelyUpper, 4.5);
  assert.ok(jan.mostLikelyProb > 0.78 && jan.mostLikelyProb < 0.84, String(jan.mostLikelyProb));
  assert.ok(jan.expectedUpper > 4.4 && jan.expectedUpper < 4.5, String(jan.expectedUpper));
  const total = jan.distribution.reduce((s, d) => s + d.prob, 0);
  assert.ok(total <= 1.0001);
  // a ladder that does not start at 0% cannot be summed
  const bad = php(`echo json_encode(vnePredParseKalshiFedEvent(['event_ticker' => 'X', 'markets' => [
    ['floor_strike' => 4, 'strike_type' => 'greater', 'yes_bid_dollars' => '0.9', 'yes_ask_dollars' => '0.92'],
    ['floor_strike' => 4.25, 'strike_type' => 'greater', 'yes_bid_dollars' => '0.5', 'yes_ask_dollars' => '0.52'],
    ['floor_strike' => 4.5, 'strike_type' => 'greater', 'yes_bid_dollars' => '0.1', 'yes_ask_dollars' => '0.12'],
  ]]));`);
  assert.equal(bad, null);
});

test('feed and SSR are wired to the prediction module', () => {
  const feed = fs.readFileSync(path.join(ROOT, 'api/market_feed.php'), 'utf8');
  assert.match(feed, /require_once __DIR__ \. '\/core\/prediction_markets\.php'/);
  assert.match(feed, /'predictions_live'/);
  assert.match(feed, /vneGetPredictionsLive\(true\)/);
  const ssr = fs.readFileSync(path.join(ROOT, 'api/ssr_render.php'), 'utf8');
  assert.match(ssr, /require_once __DIR__ \. '\/core\/prediction_markets\.php'/);
  assert.match(ssr, /vneGetPredictionsLive\(false\)/); // SSR never calls the network
  const page = fs.readFileSync(path.join(ROOT, 'src/features/predictions/PredictionMarketPage.tsx'), 'utf8');
  for (const c of ['WorldOddsSection', 'FedPathCard', 'VnForecastCard', 'PredictionGuide', 'RealityStrip', 'LiveTicker', "'@type': 'FAQPage'"]) {
    assert.ok(page.includes(c), c);
  }
  assert.ok(!/isEn \? (\w+\.(title|subtitle|rules)En|(o|activeOutcome)\.labelEn)/.test(page), 'market text must go through marketText/outcomeText');
});

test('Polymarket titles and outcomes are translated by pattern, unknown titles stay English', () => {
  assert.equal(translateWorldTitle('Fed Decision in January?', 'vi').text, 'Quyết định lãi suất của Fed tháng 1?');
  assert.equal(translateWorldTitle('Fed Decision in January?', 'zh').text, '美联储 1 月利率决议？');
  assert.equal(translateWorldTitle('What price will Bitcoin hit in 2026?', 'vi').text, 'Giá Bitcoin chạm mốc nào trong năm 2026?');
  assert.equal(translateWorldTitle('What will Gold (GC) hit__ by end of December?', 'vi').text, 'Giá vàng chạm mốc nào trong tháng 12?');
  assert.equal(translateWorldTitle('China Annual Inflation 2026', 'vi').text, 'Lạm phát cả năm 2026 của Trung Quốc?');
  assert.equal(translateWorldTitle('Eurozone Annual Inflation 2026', 'zh').text, '欧元区 2026 年全年通胀？');
  assert.equal(translateWorldTitle('How high will 10-year Treasury yield go before 2027?', 'vi').text, 'Lợi suất trái phiếu Mỹ 10 năm lên cao nhất bao nhiêu trước năm 2027?');
  assert.equal(translateWorldTitle('Largest Company end of December 2026?', 'vi').text, 'Công ty vốn hóa lớn nhất thế giới cuối tháng 12/2026?');
  assert.equal(translateWorldTitle('H100 average rental price in January 2027?', 'zh').text, '2027年1月 H100 GPU 平均租金？');
  const unknown = translateWorldTitle('Something brand new?', 'vi');
  assert.equal(unknown.translated, false);
  assert.equal(unknown.text, 'Something brand new?');
  assert.equal(translateWorldTitle('Fed Decision in January?', 'en').text, 'Fed Decision in January?');

  assert.equal(translateOutcome('25 bps increase', 'vi'), 'Tăng 25 điểm cơ bản');
  assert.equal(translateOutcome('50+ bps decrease', 'zh'), '降息 50+ 个基点');
  assert.equal(translateOutcome('No change', 'vi'), 'Giữ nguyên');
  assert.equal(translateOutcome('1 (25 bps)', 'vi'), '1 lần (25 điểm cơ bản)');
  assert.equal(translateOutcome('December 31', 'vi'), '31/12');
  assert.equal(translateOutcome('Gold', 'zh'), '黄金');
  assert.equal(translateOutcome('↑ 150,000', 'vi'), '↑ 150,000');
});

test('probabilities, changes and volumes format for each language', () => {
  assert.equal(formatProb(0.825), '83%');
  assert.equal(formatProb(0.004), '<1%');
  assert.equal(formatProb(0.996), '>99%');
  assert.equal(formatProb(null), '—');
  assert.equal(formatProbChange(0.08, 'vi'), '+8 điểm');
  assert.equal(formatProbChange(-0.01, 'en'), '−1 pts');
  assert.equal(formatProbChange(0.001, 'vi'), '');
  assert.equal(formatUsdCompact(21_522_402, 'vi'), '21,5 triệu USD');
  assert.equal(formatUsdCompact(21_522_402, 'en'), '$21.5M');
  assert.equal(formatUsdCompact(125_168_000, 'zh'), '1.3亿美元');
  assert.equal(formatAnchor('sjcSell', 135_500_000, 'vi'), '135,5 triệu đồng/lượng');
  assert.equal(formatAnchor('btc', 46925.61, 'en'), '$46,926');
});

const world = [
  { id: 'pm:a', source: 'Polymarket', slug: 'fed-decision-in-january-x', title: 'Fed Decision in January?', url: 'https://polymarket.com/event/fed-decision-in-january-x', group: 'macro', kind: 'multi', endDate: '2027-01-28', volume: 2e7, volume24h: 1e6, liquidity: 0, outcomeCount: 3,
    outcomes: [{ label: '25 bps increase', prob: 0.825, ch1d: 0.04, ch1w: 0.08 }, { label: 'No change', prob: 0.155, ch1d: -0.04, ch1w: -0.08 }, { label: '25 bps decrease', prob: 0.004, ch1d: null, ch1w: null }] },
  { id: 'pm:b', source: 'Polymarket', slug: 'what-price-will-bitcoin-hit-before-2027', title: 'What price will Bitcoin hit in 2026?', group: 'crypto', kind: 'multi', endDate: '2027-01-01', volume: 1.2e8, volume24h: 2e5, liquidity: 0, outcomeCount: 2,
    outcomes: [{ label: '↓ 40,000', prob: 0.3, ch1d: -0.1, ch1w: null }, { label: '↑ 60,000', prob: 0.05, ch1d: 0.01, ch1w: null }] },
];
const fedPath = [{ ticker: 'KXFED-27JAN', date: '2027-01-27', expectedUpper: 4.47, mostLikelyUpper: 4.5, mostLikelyProb: 0.81, distribution: [{ upper: 4.25, prob: 0.16 }, { upper: 4.5, prob: 0.81 }, { upper: 4.75, prob: 0.03 }], url: '' }];

test('world list filters, sorts and finds the biggest movers', () => {
  assert.deepEqual(filterWorld(world, 'all').map((e) => e.id), ['pm:b', 'pm:a']);
  assert.deepEqual(filterWorld(world, 'all', 'active').map((e) => e.id), ['pm:a', 'pm:b']);
  assert.deepEqual(filterWorld(world, 'macro').map((e) => e.id), ['pm:a']);
  const movers = biggestMovers(world);
  assert.equal(movers[0].outcome.label, '↓ 40,000');
  assert.ok(!movers.some((m) => m.outcome.label === '↑ 60,000')); // 1-point move ignored
});

test('Fed path: current range is inferred and odds split into hike / hold / cut', () => {
  const cur = inferCurrentFedUpper(fedPath, world);
  assert.equal(cur, 4.25); // Polymarket's favourite is "25 bps increase" → today's upper bound is 4.50 − 0.25
  const odds = fedMoveOdds(fedPath[0], cur);
  assert.ok(Math.abs(odds.hike - 0.84) < 1e-9);
  assert.ok(Math.abs(odds.hold - 0.16) < 1e-9);
  assert.equal(odds.cut, 0);
  assert.equal(inferCurrentFedUpper([], world), null);
});

const anchors = { btc: { value: 46925.61, ch24h: -1.2 }, eth: null, vnindex: { value: 1643.33, ch24h: 0.4 }, sjcSell: { value: 135_500_000, ch24h: null }, usdVcbSell: { value: 26_380, ch24h: null }, eua: { value: 81.45, ch24h: 0.4 }, sbvRefinancing: { value: 4.5, ch24h: null }, imfVn: { weo: 'WEO', gdp: { '2026': 8.4, '2027': 7.5 }, cpi: { '2026': 4.1, '2027': null } } };

test('reality check reads the live indicator against each house market', () => {
  const byId = Object.fromEntries(HOUSE_MARKETS.map((m) => [m.id, m]));
  const btc = realityReading(byId.pm_btc_close_q1_2027.reference, { anchors, world }, 'vi', (id) => id);
  assert.equal(btc.currentOutcomeId, 'btc_q1_40_50k');
  assert.match(btc.current, /^Giá Bitcoin: 46\.926 USD$/);
  const vni = realityReading(byId.pm_vnindex_q1_2027.reference, { anchors, world }, 'vi');
  assert.equal(vni.gap, 'cần +3,4% để vượt 1.700');
  const sjc = realityReading(byId.pm_sjc_140m_q1_2027.reference, { anchors, world }, 'en');
  assert.equal(sjc.gap, 'needs +3.3% to clear 140');
  const fed = realityReading(byId.pm_fed_hike_jan_2027.reference, { anchors, world }, 'vi');
  assert.equal(fed.worldProb, 0.825);
  assert.equal(fed.worldUrl, 'https://polymarket.com/event/fed-decision-in-january-x');
  const gdp = realityReading(byId.pm_vn_gdp_2026_final.reference, null, 'zh');
  assert.ok(CJK_RE.test(gdp.note));
  assert.deepEqual(realityReading(undefined, { anchors, world }, 'vi'), { current: null, gap: null, currentOutcomeId: null, worldProb: null, worldUrl: null, note: null });
});

test('house markets: trilingual, tied to reality, sane odds, unique ids', () => {
  const ids = new Set();
  for (const m of [...HOUSE_MARKETS, ...LEGACY_MARKETS]) {
    assert.ok(!ids.has(m.id), `duplicate id ${m.id}`);
    ids.add(m.id);
    for (const f of ['titleZh', 'subtitleZh', 'rulesZh']) assert.ok(CJK_RE.test(m[f]), `${m.id}.${f}`);
    assert.ok(VN_RE.test(m.titleVi), `${m.id}.titleVi`);
    assert.ok(!VN_RE.test(m.titleEn), `${m.id}.titleEn`);
    for (const o of m.outcomes) {
      assert.ok(CJK_RE.test(o.labelZh) || /^[\d.,%–\s≥]+$/.test(o.labelZh), `${o.id}.labelZh`);
      assert.equal(o.history.length, 12);
      assert.equal(o.history[11], o.yesPct);
    }
  }
  const active = HOUSE_MARKETS.filter((m) => m.status === 'active');
  assert.ok(active.length >= 10);
  for (const m of active) {
    assert.ok(m.endDate > '2026-12-19', `${m.id} must end after launch`);
    if (m.id !== 'pm_ai_agent_enterprise') assert.ok(m.reference, `${m.id} needs a reality reference`);
    if (m.type === 'multi') {
      const sum = m.outcomes.reduce((s, o) => s + o.yesPct, 0);
      assert.equal(sum, 100, `${m.id} outcomes sum to ${sum}`);
    }
  }
  // the retired, badly mispriced markets are gone from the default list
  for (const old of ['pm_fed_rate_q2', 'pm_btc_target_2027', 'pm_vn_gdp_growth', 'pm_carbon_tree_offset']) {
    assert.ok(!HOUSE_MARKETS.some((m) => m.id === old));
    assert.ok(LEGACY_MARKETS.some((m) => m.id === old && m.legacy));
  }
  assert.deepEqual(seedHistory(50, 60).slice(-1), [60]);
});

test('Vietnam forecasts: hand-entered rounds plus live IMF override', () => {
  const wb = VN_FORECASTS.find((f) => f.id === 'wb');
  assert.equal(wb.gdp['2026'], 9.2);
  assert.equal(VN_FORECASTS.find((f) => f.id === 'adb').cpi['2027'], 4.2);
  const live = forecastsWithLiveImf(anchors).find((f) => f.id === 'imf');
  assert.equal(live.cpi['2026'], 4.1);
  assert.equal(live.gdp['2027'], 7.5);
  assert.equal(forecastsWithLiveImf(null), VN_FORECASTS);
  for (const f of VN_FORECASTS) assert.match(f.url, /^https:\/\//);
});

test('FAQ, guide and disclaimer exist in three languages and embed live numbers', () => {
  const input = { world, fedPath, currentFedUpper: 4.25, anchors, houseCount: 10 };
  const vi = buildPredictionFaq(input, 'vi');
  const en = buildPredictionFaq(input, 'en');
  const zh = buildPredictionFaq(input, 'zh');
  assert.equal(vi.length, en.length);
  assert.equal(vi.length, zh.length);
  assert.ok(vi.length >= 6);
  const fedVi = vi.find((f) => /Fed/.test(f.q));
  assert.match(fedVi.a, /84% khả năng tăng lãi suất/);
  assert.match(fedVi.a, /4,00–4,25%/);
  assert.match(en.find((f) => /Fed/.test(f.q)).a, /4\.00–4\.25%/);
  assert.match(vi.find((f) => /VNEconomics hoạt động/.test(f.q)).a, /46\.926 USD/);
  // the most-traded world event title is translated in the FAQ
  assert.match(vi[vi.length - 1].a, /Giá Bitcoin chạm mốc nào trong năm 2026/);
  for (const f of zh) assert.ok(CJK_RE.test(f.q) && CJK_RE.test(f.a), f.q);
  for (const f of en) assert.ok(!VN_RE.test(f.q) && !VN_RE.test(f.a), f.q);
  for (const h of HOW_IT_WORKS) assert.ok(CJK_RE.test(h.body.zh) && VN_RE.test(h.body.vi));
  assert.ok(CJK_RE.test(DISCLAIMER.zh));
  // without live data the FAQ still renders (no Fed answer, no top event)
  const bare = buildPredictionFaq({ world: [], fedPath: [], currentFedUpper: null, anchors: null, houseCount: 10 }, 'vi');
  assert.ok(bare.length >= 4);
});

test('Brier score and edge maths', () => {
  assert.equal(brierScore(0.7, true), 0.09);
  assert.equal(brierScore(0.7, false), 0.49);
  assert.equal(brierScore(0.5, true), 0.25);
  assert.equal(brierScore(1.4, true), 0);
});
