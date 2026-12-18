import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  binancePair,
  coinCategories,
  convertCoin,
  fearGreedZone,
  filterCoins,
  formatCompactUsd,
  formatCompactVnd,
  formatUsdPrice,
  formatVndPrice,
  heatLevel,
  historyStats,
  isStable,
  isWrapped,
  marketBreadth,
  nearestPoint,
  normalizeSearch,
  priceDecimals,
  priceTicks,
  sortCoins,
  sparkPath,
  topMovers,
  usdtPremiumPct,
  vnTimeLabel,
} from '../src/features/market/crypto/cryptoModel.ts';
import { buildCryptoFaq } from '../src/features/market/crypto/cryptoContent.ts';

const ROOT = path.resolve(import.meta.dirname, '..');
const VN_RE = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđÀÁẠẢÃÂẦẤẬẨẪĂẰẮẶẲẴÈÉẸẺẼÊỀẾỆỂỄÌÍỊỈĨÒÓỌỎÕÔỒỐỘỔỖƠỜỚỢỞỠÙÚỤỦŨƯỪỨỰỬỮỲÝỴỶỸĐ]/;
const CJK_RE = /[\u4e00-\u9fff]/;

const coin = (over) => ({
  id: 'x', symbol: 'X', name: 'X', image: '', rank: 1, price: 1, marketCap: 1, fdv: 0, volume24h: 1, high24h: 1, low24h: 1,
  ch1h: 0, ch24h: 0, ch7d: 0, ch30d: null, ch1y: null, circulating: 0, totalSupply: 0, maxSupply: null, ath: 0,
  athChangePct: null, athDate: '', spark: [], ...over,
});

const COINS = [
  coin({ id: 'bitcoin', symbol: 'BTC', name: 'Bitcoin', rank: 1, price: 94250, marketCap: 1.86e12, volume24h: 3.1e10, ch24h: 1.8, ch7d: 4.2 }),
  coin({ id: 'ethereum', symbol: 'ETH', name: 'Ethereum', rank: 2, price: 3380, marketCap: 4.1e11, volume24h: 1.6e10, ch24h: -0.6, ch7d: 2.1 }),
  coin({ id: 'tether', symbol: 'USDT', name: 'Tether', rank: 3, price: 1, marketCap: 1.9e11, volume24h: 6e10, ch24h: 0.01 }),
  coin({ id: 'solana', symbol: 'SOL', name: 'Solana', rank: 5, price: 235, marketCap: 1.1e11, volume24h: 4e9, ch24h: 6.4 }),
  coin({ id: 'wrapped-bitcoin', symbol: 'WBTC', name: 'Wrapped Bitcoin', rank: 14, price: 94180, marketCap: 1.2e10, ch24h: 1.7 }),
  coin({ id: 'staked-ether', symbol: 'STETH', name: 'Lido Staked Ether', rank: 9, price: 3378, marketCap: 3e10, ch24h: -0.5 }),
  coin({ id: 'dogecoin', symbol: 'DOGE', name: 'Dogecoin', rank: 8, price: 0.3812, marketCap: 5.6e10, ch24h: -7.9, ch7d: null }),
  coin({ id: 'pepe', symbol: 'PEPE', name: 'Pepe', rank: 30, price: 0.00001234, marketCap: 5.2e9, ch24h: 12.3 }),
  coin({ id: 'bittensor', symbol: 'TAO', name: 'Bittensor', rank: 35, price: 512.3, marketCap: 4.4e9, ch24h: -2.2 }),
];

test('USD prices keep about four significant digits, even for meme coins', () => {
  assert.equal(formatUsdPrice(94250.123), '$94,250.12');
  assert.equal(formatUsdPrice(3.8123), '$3.812');
  assert.equal(formatUsdPrice(0.3812), '$0.3812');
  assert.equal(formatUsdPrice(0.00001234), '$0.00001234');
  assert.equal(formatUsdPrice(0), '—');
  assert.equal(priceDecimals(0.00001234), 8);
});

test('VND amounts follow each language convention', () => {
  assert.equal(formatVndPrice(2_480_500_000, 'vi'), '2.480.500.000 ₫');
  assert.equal(formatVndPrice(2_480_500_000, 'en'), '2,480,500,000 VND');
  assert.equal(formatCompactVnd(2_480_500_000, 'vi'), '2,48 tỷ ₫');
  assert.equal(formatCompactVnd(2_480_500_000, 'en'), '2.48B VND');
  assert.equal(formatCompactVnd(2_480_500_000, 'zh'), '24.81亿越南盾');
  assert.equal(formatCompactUsd(3.24e12, 'en'), '$3.24T');
  assert.equal(formatCompactUsd(3.24e12, 'vi'), '$3,24 nghìn tỷ');
  assert.equal(formatCompactUsd(3.24e12, 'zh'), '$3.24万亿');
  assert.equal(formatCompactUsd(1.45e11, 'zh'), '$1,450.00亿');
});

test('stablecoins and wrapped or staked copies are recognised', () => {
  const byId = Object.fromEntries(COINS.map((c) => [c.id, c]));
  assert.equal(isStable(byId.tether), true);
  assert.equal(isStable(byId.bitcoin), false);
  assert.equal(isWrapped(byId['wrapped-bitcoin']), true);
  assert.equal(isWrapped(byId['staked-ether']), true);
  assert.equal(isWrapped(byId.solana), false);
  assert.deepEqual(coinCategories(byId.dogecoin), ['meme']);
  assert.ok(coinCategories(byId.bittensor).includes('ai'));
  assert.equal(binancePair(byId.solana), 'SOLUSDT');
  assert.equal(binancePair(byId.tether), '');
  assert.equal(binancePair(byId['wrapped-bitcoin']), '');
});

test('filters: accent-free search, tabs, hide wrapped, watchlist', () => {
  assert.equal(normalizeSearch('Đồng Bít'), 'dong bit');
  assert.deepEqual(filterCoins(COINS, { query: 'sol' }).map((c) => c.id), ['solana']);
  assert.deepEqual(filterCoins(COINS, { query: 'BITCOIN' }).map((c) => c.id), ['bitcoin', 'wrapped-bitcoin']);
  const hidden = filterCoins(COINS, { hideWrapped: true }).map((c) => c.id);
  assert.ok(!hidden.includes('tether') && !hidden.includes('wrapped-bitcoin') && !hidden.includes('staked-ether'));
  assert.deepEqual(filterCoins(COINS, { tab: 'stable', hideWrapped: true }).map((c) => c.id), ['tether']);
  assert.deepEqual(filterCoins(COINS, { tab: 'gainers' }).map((c) => c.id), ['pepe', 'solana', 'bitcoin']);
  assert.deepEqual(filterCoins(COINS, { tab: 'losers' }).map((c) => c.id), ['dogecoin', 'bittensor', 'ethereum']);
  assert.deepEqual(filterCoins(COINS, { tab: 'meme' }).map((c) => c.id), ['dogecoin', 'pepe']);
  assert.deepEqual(filterCoins(COINS, { tab: 'watch', watchlist: ['pepe', 'bitcoin'] }).map((c) => c.id), ['bitcoin', 'pepe']);
});

test('sorting keeps missing values at the bottom in both directions', () => {
  const desc = sortCoins(COINS, 'ch7d', 'desc').map((c) => c.id);
  const asc = sortCoins(COINS, 'ch7d', 'asc').map((c) => c.id);
  assert.equal(desc[0], 'bitcoin');
  assert.equal(desc.at(-1), 'dogecoin');
  assert.equal(asc.at(-1), 'dogecoin');
  assert.deepEqual(sortCoins(COINS, 'rank', 'asc').slice(0, 3).map((c) => c.id), ['bitcoin', 'ethereum', 'tether']);
  assert.equal(sortCoins(COINS, 'price', 'desc')[0].id, 'bitcoin');
});

test('movers and breadth ignore stablecoins and wrapped tokens', () => {
  const m = topMovers(COINS, 2);
  assert.deepEqual(m.gainers.map((c) => c.id), ['pepe', 'solana']);
  assert.deepEqual(m.losers.map((c) => c.id), ['dogecoin', 'bittensor']);
  const b = marketBreadth(COINS);
  assert.equal(b.up, 3);
  assert.equal(b.down, 3);
});

test('heatmap levels, Fear & Greed zones and USDT premium', () => {
  assert.equal(heatLevel(0.1), 0);
  assert.equal(heatLevel(1.2), 1);
  assert.equal(heatLevel(-4), -2);
  assert.equal(heatLevel(12), 3);
  assert.equal(heatLevel(null), 0);
  assert.equal(fearGreedZone(10, 'vi').label, 'Sợ hãi tột độ');
  assert.equal(fearGreedZone(50, 'en').label, 'Neutral');
  assert.equal(fearGreedZone(80, 'zh').label, '极度贪婪');
  assert.equal(usdtPremiumPct(26_880, 26_320).toFixed(2), '2.13');
  assert.equal(usdtPremiumPct(0, 26_320), 0);
});

test('converter goes coin to VND and back at the same rate', () => {
  const vnd = convertCoin(0.5, 94_000, 26_000, 'vnd', 'coin');
  assert.equal(vnd, 0.5 * 94_000 * 26_000);
  assert.equal(convertCoin(vnd, 94_000, 26_000, 'coin', 'vnd'), 0.5);
  assert.equal(convertCoin(100, 94_000, 26_000, 'usd', 'coin'), 9_400_000);
  assert.equal(convertCoin(-1, 94_000, 26_000, 'vnd', 'coin'), 0);
});

test('chart helpers: stats, nearest point, ticks, sparkline', () => {
  const pts = [
    { t: 100, c: 10, h: 11, l: 9, v: 5 },
    { t: 200, c: 12, h: 13, l: 10, v: 7 },
    { t: 300, c: 11, h: 12.5, l: 8.5, v: 6 },
  ];
  const s = historyStats(pts);
  assert.equal(s.change, 1);
  assert.equal(s.changePct, 10);
  assert.equal(s.high, 13);
  assert.equal(s.low, 8.5);
  assert.equal(historyStats(pts.slice(0, 1)), null);
  assert.equal(nearestPoint(pts, 240).t, 200);
  assert.equal(nearestPoint(pts, 260).t, 300);
  const ticks = priceTicks(0.0000112, 0.0000131, 5);
  assert.ok(ticks.length >= 3 && ticks.every((v) => v >= 0.0000112 && v <= 0.0000131));
  const big = priceTicks(91_234, 96_870, 5);
  assert.ok(big.every((v, i) => i === 0 || Math.abs(v - big[i - 1] - (big[1] - big[0])) < 1e-6));
  assert.match(sparkPath([1, 3, 2], 90, 30), /^M1\.0,29\.0L45\.0,1\.0L89\.0,15\.0$/);
  assert.equal(sparkPath([1], 90, 30), '');
});

test('time labels are Vietnam time', () => {
  assert.equal(vnTimeLabel('2026-12-18T01:31:00Z'), '08:31 18/12/2026');
  assert.equal(vnTimeLabel('nope'), '');
});

test('FAQ answers embed live numbers and stay language-pure', () => {
  const input = {
    btcUsd: 94250.12, btcCh24h: 1.84, ethUsd: 3380.5, usdVnd: 26320, totalMarketCapUsd: 3.24e12,
    btcDominance: 57.4, fearGreed: 72, usdtBuy: 26880, usdtSell: 26790, updatedLabel: '08:31 18/12/2026',
  };
  const vi = buildCryptoFaq('vi', input);
  const en = buildCryptoFaq('en', input);
  const zh = buildCryptoFaq('zh', input);
  assert.equal(vi.length, en.length);
  assert.equal(vi.length, zh.length);
  assert.ok(vi[0].a.includes('$94,250.12') && vi[0].a.includes('26.320'));
  assert.ok(vi[1].a.includes('26.880'));
  assert.ok(en[1].a.includes('26,880'));
  assert.ok(vi.some((f) => f.a.includes('05/2025/NQ-CP')));
  for (const f of en) assert.equal(VN_RE.test(f.q + f.a) || CJK_RE.test(f.q + f.a), false, f.q);
  for (const f of zh) assert.equal(VN_RE.test(f.q + f.a), false, f.q);
  for (const f of vi) assert.equal(CJK_RE.test(f.q + f.a), false, f.q);
  // Without P2P data the USDT answer falls back to the bank rate
  assert.ok(!buildCryptoFaq('vi', { ...input, usdtBuy: 0, usdtSell: 0 })[1].a.includes('Binance P2P'));
});

test('market feed exposes the top-100 table and coin history; SSR renders the crypto table from cache', () => {
  const feed = fs.readFileSync(path.join(ROOT, 'api', 'market_feed.php'), 'utf8');
  const lib = fs.readFileSync(path.join(ROOT, 'api', 'core', 'crypto_prices.php'), 'utf8');
  const ssr = fs.readFileSync(path.join(ROOT, 'api', 'ssr_render.php'), 'utf8');
  assert.ok(feed.includes("'crypto_markets'") && feed.includes("'crypto_history'"), 'new feeds must be allowed');
  assert.ok(feed.includes("vneCacheGet('crypto_global_v1', 300"), 'CoinGecko global must be cached 5 minutes (keyless limit)');
  assert.ok(lib.includes('api.coingecko.com/api/v3/coins/markets') && lib.includes('sparkline=true'), 'CoinGecko markets endpoint');
  assert.ok(lib.includes('api/v3/klines'), 'Binance klines for coin charts');
  assert.ok(lib.includes("'crypto_markets_last'"), 'last good table kept when CoinGecko fails');
  assert.ok(ssr.includes("$baseCleanPath === '/gia-crypto/'") && ssr.includes('vneGetCryptoMarkets(false)'), 'SSR crypto table must read cache only');
  const section = fs.readFileSync(path.join(ROOT, 'src', 'features', 'market', 'crypto', 'CryptoPriceSection.tsx'), 'utf8');
  assert.ok(section.includes('https://www.coingecko.com/'), 'CoinGecko attribution link is required for keyless use');
});
