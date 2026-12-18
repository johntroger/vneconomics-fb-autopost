/**
 * Pure helpers for the /gia-crypto/ page: number formatting per language, coin
 * categories, filtering and sorting of the top-100 table, heatmap colours, sparkline
 * paths and chart statistics. No React, no network: unit tested in tests/crypto_page.test.mjs.
 */

export type CryptoLang = 'vi' | 'en' | 'zh';
export type CryptoRange = '1d' | '7d' | '30d' | '90d' | '365d';
export type CryptoCurrency = 'usd' | 'vnd';
export type CoinCategory = 'layer1' | 'layer2' | 'defi' | 'ai' | 'meme' | 'stable' | 'exchange' | 'wrapped' | 'other';
export type CoinTab = 'all' | 'watch' | 'gainers' | 'losers' | 'layer1' | 'defi' | 'ai' | 'meme' | 'stable';
export type CoinSortKey = 'rank' | 'name' | 'price' | 'ch1h' | 'ch24h' | 'ch7d' | 'marketCap' | 'volume24h';

export const CRYPTO_RANGES: CryptoRange[] = ['1d', '7d', '30d', '90d', '365d'];

export interface CoinRow {
  id: string;
  symbol: string;
  name: string;
  image: string;
  rank: number;
  price: number;
  marketCap: number;
  fdv: number;
  volume24h: number;
  high24h: number;
  low24h: number;
  ch1h: number | null;
  ch24h: number | null;
  ch7d: number | null;
  ch30d: number | null;
  ch1y: number | null;
  circulating: number;
  totalSupply: number;
  maxSupply: number | null;
  ath: number;
  athChangePct: number | null;
  athDate: string;
  spark: number[];
}

export interface UsdtVnd {
  buy: number;
  sell: number;
  updatedAt: string;
  source: string;
  stale?: boolean;
}

export interface CryptoMarkets {
  coins: CoinRow[];
  usdtVnd: UsdtVnd | null;
  updatedAt: string;
  source: string;
  stale?: boolean;
  partial?: boolean;
}

export interface HistoryPoint {
  t: number; // unix seconds
  c: number; // close, USD
  h: number;
  l: number;
  v: number; // quote volume, USD
}

export interface CryptoHistory {
  symbol: string;
  id: string;
  range: CryptoRange;
  points: HistoryPoint[];
  source: string;
  updatedAt: string;
}

const LOCALE: Record<CryptoLang, string> = { vi: 'vi-VN', en: 'en-US', zh: 'zh-CN' };

/* ------------------------------------------------------------------ */
/* Number formatting                                                    */
/* ------------------------------------------------------------------ */

/** Decimals that keep about 4 significant digits for tiny prices (PEPE 0.00001234). */
export function priceDecimals(price: number): number {
  const abs = Math.abs(price);
  if (!Number.isFinite(abs) || abs === 0) return 2;
  if (abs >= 1000) return 2;
  if (abs >= 1) return abs >= 100 ? 2 : 3;
  const lead = Math.floor(-Math.log10(abs)); // zeros after the decimal point
  return Math.min(10, lead + 4);
}

/** "$94,250.12" in every language: USD prices are read the same way everywhere. */
export function formatUsdPrice(price: number): string {
  if (!Number.isFinite(price) || price <= 0) return '—';
  const d = priceDecimals(price);
  return `$${price.toLocaleString('en-US', { minimumFractionDigits: Math.min(d, 2), maximumFractionDigits: d })}`;
}

/** Full VND price with the local thousands separator: "2.480.000.000 ₫". */
export function formatVndPrice(vnd: number, lang: CryptoLang): string {
  if (!Number.isFinite(vnd) || vnd <= 0) return '—';
  const digits = vnd >= 100 ? 0 : vnd >= 1 ? 2 : priceDecimals(vnd);
  const num = vnd.toLocaleString(LOCALE[lang], { maximumFractionDigits: digits });
  return lang === 'vi' ? `${num} ₫` : `${num} VND`;
}

/** Compact USD: $3.24T / "$3,24 nghìn tỷ" / "$3.24万亿". */
export function formatCompactUsd(v: number, lang: CryptoLang): string {
  if (!Number.isFinite(v) || v <= 0) return '—';
  const n = (x: number, d = 2) => x.toLocaleString(LOCALE[lang], { minimumFractionDigits: d, maximumFractionDigits: d });
  if (lang === 'zh') {
    if (v >= 1e12) return `$${n(v / 1e12)}万亿`;
    if (v >= 1e8) return `$${n(v / 1e8)}亿`;
    if (v >= 1e4) return `$${n(v / 1e4, 1)}万`;
    return `$${n(v, 0)}`;
  }
  if (lang === 'vi') {
    if (v >= 1e12) return `$${n(v / 1e12)} nghìn tỷ`;
    if (v >= 1e9) return `$${n(v / 1e9)} tỷ`;
    if (v >= 1e6) return `$${n(v / 1e6, 1)} triệu`;
    return `$${n(v, 0)}`;
  }
  if (v >= 1e12) return `$${n(v / 1e12)}T`;
  if (v >= 1e9) return `$${n(v / 1e9)}B`;
  if (v >= 1e6) return `$${n(v / 1e6, 1)}M`;
  if (v >= 1e3) return `$${n(v / 1e3, 1)}K`;
  return `$${n(v, 0)}`;
}

/** Compact VND: "2,48 tỷ ₫" / "2.48B VND" / "24.8亿越南盾". */
export function formatCompactVnd(vnd: number, lang: CryptoLang): string {
  if (!Number.isFinite(vnd) || vnd <= 0) return '—';
  const n = (x: number, d = 2) => x.toLocaleString(LOCALE[lang], { maximumFractionDigits: d });
  if (lang === 'zh') {
    if (vnd >= 1e8) return `${n(vnd / 1e8)}亿越南盾`;
    if (vnd >= 1e4) return `${n(vnd / 1e4, 1)}万越南盾`;
    return `${n(vnd, 0)}越南盾`;
  }
  if (lang === 'vi') {
    if (vnd >= 1e12) return `${n(vnd / 1e12)} nghìn tỷ ₫`;
    if (vnd >= 1e9) return `${n(vnd / 1e9)} tỷ ₫`;
    if (vnd >= 1e6) return `${n(vnd / 1e6)} tr ₫`;
    return formatVndPrice(vnd, lang);
  }
  if (vnd >= 1e12) return `${n(vnd / 1e12)}T VND`;
  if (vnd >= 1e9) return `${n(vnd / 1e9)}B VND`;
  if (vnd >= 1e6) return `${n(vnd / 1e6)}M VND`;
  return formatVndPrice(vnd, lang);
}

export function formatPct(v: number | null | undefined, digits = 2): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return '—';
  return `${v > 0 ? '+' : ''}${v.toFixed(digits)}%`;
}

/** Supply such as 19,795,000 BTC → "19.8M" / "1.980万" / "19,8 triệu". */
export function formatSupply(v: number, lang: CryptoLang): string {
  if (!Number.isFinite(v) || v <= 0) return '—';
  const n = (x: number, d = 2) => x.toLocaleString(LOCALE[lang], { maximumFractionDigits: d });
  if (lang === 'zh') {
    if (v >= 1e8) return `${n(v / 1e8)}亿`;
    if (v >= 1e4) return `${n(v / 1e4)}万`;
    return n(v, 0);
  }
  if (lang === 'vi') {
    if (v >= 1e9) return `${n(v / 1e9)} tỷ`;
    if (v >= 1e6) return `${n(v / 1e6)} triệu`;
    return n(v, 0);
  }
  if (v >= 1e9) return `${n(v / 1e9)}B`;
  if (v >= 1e6) return `${n(v / 1e6)}M`;
  return n(v, 0);
}

/* ------------------------------------------------------------------ */
/* Categories                                                           */
/* ------------------------------------------------------------------ */

const CATEGORY_IDS: Record<Exclude<CoinCategory, 'wrapped' | 'other'>, string[]> = {
  layer1: [
    'bitcoin', 'ethereum', 'solana', 'cardano', 'avalanche-2', 'tron', 'sui', 'polkadot', 'near', 'aptos',
    'the-open-network', 'toncoin', 'litecoin', 'stellar', 'hedera-hashgraph', 'internet-computer', 'cosmos',
    'bitcoin-cash', 'ethereum-classic', 'algorand', 'kaspa', 'monero', 'sei-network', 'tezos', 'eos', 'vechain',
    'injective-protocol', 'hyperliquid', 'celestia', 'berachain-bera', 'flow', 'multiversx', 'iota', 'zcash', 'xdce-crowd-sale',
    'ripple', 'dash', 'neo', 'theta-token', 'ronin', 'story-2', 'pi-network',
  ],
  layer2: ['arbitrum', 'optimism', 'matic-network', 'polygon-ecosystem-token', 'mantle', 'starknet', 'immutable-x', 'stacks', 'zksync', 'blast', 'okb'],
  defi: [
    'uniswap', 'aave', 'chainlink', 'maker', 'sky', 'lido-dao', 'jupiter-exchange-solana', 'ethena', 'pendle', 'curve-dao-token',
    'ondo-finance', 'raydium', 'jito-governance-token', 'compound-governance-token', 'pancakeswap-token', 'thorchain',
    'the-graph', '1inch', 'synthetix-network-token', 'gmx', 'dydx-chain', 'ethereum-name-service', 'morpho', 'ether-fi', 'aerodrome-finance', 'hyperliquid',
  ],
  ai: [
    'bittensor', 'render-token', 'fetch-ai', 'artificial-superintelligence-alliance', 'virtual-protocol', 'akash-network',
    'ocean-protocol', 'singularitynet', 'arkham', 'worldcoin-wld', 'grass', 'io', 'ai16z', 'aixbt', 'near', 'internet-computer', 'the-graph',
  ],
  meme: [
    'dogecoin', 'shiba-inu', 'pepe', 'bonk', 'dogwifcoin', 'floki', 'official-trump', 'brett', 'popcat', 'mog-coin',
    'pudgy-penguins', 'fartcoin', 'book-of-meme', 'turbo', 'memecoin-2', 'spx6900', 'cat-in-a-dogs-world', 'peanut-the-squirrel',
  ],
  stable: [
    'tether', 'usd-coin', 'dai', 'ethena-usde', 'first-digital-usd', 'usds', 'paypal-usd', 'true-usd', 'usdd', 'frax',
    'binance-usd', 'ripple-usd', 'usd1-wlfi', 'global-dollar', 'falcon-finance', 'tether-gold', 'pax-gold', 'euro-coin', 'stasis-eurs',
  ],
  exchange: ['binancecoin', 'okb', 'leo-token', 'crypto-com-chain', 'kucoin-shares', 'bitget-token', 'gatechain-token', 'whitebit', 'mantra-dao', 'cronos'],
};

const WRAPPED_SYMBOLS = new Set([
  'WBTC', 'WETH', 'STETH', 'WSTETH', 'WEETH', 'CBBTC', 'RETH', 'METH', 'JITOSOL', 'MSOL', 'BSOL', 'EZETH', 'RSETH', 'CBETH',
  'WBETH', 'LBTC', 'SOLVBTC', 'BTCB', 'TBTC', 'SUSDE', 'SUSDS', 'WBNB', 'CLBTC', 'OSETH', 'SAVAX', 'JUPSOL', 'WTRX', 'BNSOL', 'USDTB', 'BUIDL', 'USYC',
]);

const STABLE_SYMBOLS = new Set(['USDT', 'USDC', 'DAI', 'USDE', 'FDUSD', 'USDS', 'PYUSD', 'TUSD', 'USDD', 'FRAX', 'RLUSD', 'USD1', 'USDG', 'USDF', 'EURC', 'BUSD', 'GHO', 'USDX', 'USDY', 'USD0', 'XAUT', 'PAXG']);

/** True for staked, wrapped or bridged copies of another coin (WBTC, stETH, weETH...). */
export function isWrapped(coin: Pick<CoinRow, 'id' | 'symbol' | 'name'>): boolean {
  if (WRAPPED_SYMBOLS.has(coin.symbol.toUpperCase())) return true;
  return /\b(wrapped|staked|bridged|restaked|liquid staked)\b/i.test(coin.name) || /^(wrapped|staked)-/.test(coin.id);
}

export function isStable(coin: Pick<CoinRow, 'id' | 'symbol' | 'name'>): boolean {
  if (CATEGORY_IDS.stable.includes(coin.id)) return true;
  if (STABLE_SYMBOLS.has(coin.symbol.toUpperCase())) return true;
  return /\bstablecoin\b|\busd\b/i.test(coin.name) && /usd|eur/i.test(coin.symbol);
}

/** Every category a coin belongs to (a coin can be both Layer 1 and AI, like NEAR). */
export function coinCategories(coin: Pick<CoinRow, 'id' | 'symbol' | 'name'>): CoinCategory[] {
  const out: CoinCategory[] = [];
  if (isStable(coin)) out.push('stable');
  if (isWrapped(coin)) out.push('wrapped');
  for (const key of ['layer1', 'layer2', 'defi', 'ai', 'meme', 'exchange'] as const) {
    if (CATEGORY_IDS[key].includes(coin.id)) out.push(key);
  }
  return out.length ? out : ['other'];
}

export function categoryLabel(cat: CoinCategory, lang: CryptoLang): string {
  const labels: Record<CoinCategory, [string, string, string]> = {
    layer1: ['Layer 1', 'Layer 1', '公链 L1'],
    layer2: ['Layer 2', 'Layer 2', '二层网络 L2'],
    defi: ['DeFi', 'DeFi', 'DeFi'],
    ai: ['AI', 'AI', '人工智能'],
    meme: ['Meme', 'Meme', 'Meme 币'],
    stable: ['Stablecoin', 'Stablecoin', '稳定币'],
    exchange: ['Sàn giao dịch', 'Exchange token', '交易所币'],
    wrapped: ['Token bọc/stake', 'Wrapped/staked', '包装/质押代币'],
    other: ['Khác', 'Other', '其他'],
  };
  const [vi, en, zh] = labels[cat];
  return lang === 'zh' ? zh : lang === 'en' ? en : vi;
}

/* ------------------------------------------------------------------ */
/* Filtering & sorting                                                  */
/* ------------------------------------------------------------------ */

/** Lowercase and strip Vietnamese accents so "dong" finds "Đồng" and "BIT" finds "Bitcoin". */
export function normalizeSearch(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .trim();
}

export interface CoinFilter {
  query?: string;
  tab?: CoinTab;
  hideWrapped?: boolean;
  watchlist?: string[];
}

export function filterCoins(coins: CoinRow[], f: CoinFilter): CoinRow[] {
  const q = normalizeSearch(f.query || '');
  const tab = f.tab || 'all';
  const watch = new Set(f.watchlist || []);
  let rows = coins.filter((c) => {
    if (q && !normalizeSearch(`${c.name} ${c.symbol} ${c.id}`).includes(q)) return false;
    if (f.hideWrapped && tab !== 'stable' && (isWrapped(c) || (tab !== 'watch' && isStable(c)))) return false;
    if (tab === 'watch') return watch.has(c.id);
    if (tab === 'gainers') return (c.ch24h ?? 0) > 0 && !isStable(c) && !isWrapped(c);
    if (tab === 'losers') return (c.ch24h ?? 0) < 0 && !isStable(c) && !isWrapped(c);
    if (tab === 'stable') return isStable(c);
    if (tab === 'layer1' || tab === 'defi' || tab === 'ai' || tab === 'meme') return coinCategories(c).includes(tab);
    return true;
  });
  if (tab === 'gainers') rows = sortCoins(rows, 'ch24h', 'desc');
  if (tab === 'losers') rows = sortCoins(rows, 'ch24h', 'asc');
  return rows;
}

export function sortCoins(coins: CoinRow[], key: CoinSortKey, dir: 'asc' | 'desc'): CoinRow[] {
  const sign = dir === 'asc' ? 1 : -1;
  const val = (c: CoinRow): number | string => {
    if (key === 'name') return c.name.toLowerCase();
    if (key === 'rank') return c.rank > 0 ? c.rank : 1e9;
    const v = c[key];
    return typeof v === 'number' && Number.isFinite(v) ? v : Number.NEGATIVE_INFINITY;
  };
  return [...coins].sort((a, b) => {
    const va = val(a);
    const vb = val(b);
    // Missing numbers always sink to the bottom, whichever direction
    if (va === Number.NEGATIVE_INFINITY && vb !== Number.NEGATIVE_INFINITY) return 1;
    if (vb === Number.NEGATIVE_INFINITY && va !== Number.NEGATIVE_INFINITY) return -1;
    if (va < vb) return -1 * sign;
    if (va > vb) return 1 * sign;
    return (a.rank || 1e9) - (b.rank || 1e9);
  });
}

/** Top movers among real coins (no stablecoins, no wrapped copies). */
export function topMovers(coins: CoinRow[], n = 5): { gainers: CoinRow[]; losers: CoinRow[] } {
  const pool = coins.filter((c) => c.ch24h !== null && Number.isFinite(c.ch24h) && !isStable(c) && !isWrapped(c));
  const sorted = sortCoins(pool, 'ch24h', 'desc');
  return {
    gainers: sorted.filter((c) => (c.ch24h ?? 0) > 0).slice(0, n),
    losers: [...sorted].reverse().filter((c) => (c.ch24h ?? 0) < 0).slice(0, n),
  };
}

/** Share of the advancing coins among the top 100 (market breadth). */
export function marketBreadth(coins: CoinRow[]): { up: number; down: number; flat: number; upPct: number } {
  let up = 0;
  let down = 0;
  let flat = 0;
  for (const c of coins) {
    if (isStable(c) || isWrapped(c) || c.ch24h === null) continue;
    if (c.ch24h > 0.05) up += 1;
    else if (c.ch24h < -0.05) down += 1;
    else flat += 1;
  }
  const total = up + down + flat;
  return { up, down, flat, upPct: total ? (up / total) * 100 : 0 };
}

/* ------------------------------------------------------------------ */
/* Heatmap                                                              */
/* ------------------------------------------------------------------ */

/** Seven colour steps from deep red (≤ -7%) to deep green (≥ +7%). */
export function heatLevel(pct: number | null | undefined): -3 | -2 | -1 | 0 | 1 | 2 | 3 {
  if (pct === null || pct === undefined || !Number.isFinite(pct)) return 0;
  const a = Math.abs(pct);
  const step = a < 0.3 ? 0 : a < 2.5 ? 1 : a < 7 ? 2 : 3;
  return (pct < 0 ? -step : step) as -3 | -2 | -1 | 0 | 1 | 2 | 3;
}

export const HEAT_COLORS: Record<string, string> = {
  '-3': '#B91C1C',
  '-2': '#DC2626',
  '-1': '#F87171',
  '0': '#64748B',
  '1': '#34D399',
  '2': '#059669',
  '3': '#047857',
};

/** Tile size on a 6-column grid: BTC 3×2, ETH 2×2, ranks 3-6 2×1, the rest 1×1. */
export function heatTileSpan(index: number): { col: number; row: number } {
  if (index === 0) return { col: 3, row: 2 };
  if (index === 1) return { col: 2, row: 2 };
  if (index <= 5) return { col: 2, row: 1 };
  return { col: 1, row: 1 };
}

/* ------------------------------------------------------------------ */
/* Charts                                                               */
/* ------------------------------------------------------------------ */

/** SVG path for a sparkline that fills a w×h box. */
export function sparkPath(values: number[], w: number, h: number, pad = 1): string {
  const pts = values.filter((v) => Number.isFinite(v));
  if (pts.length < 2) return '';
  const lo = Math.min(...pts);
  const hi = Math.max(...pts);
  const span = hi - lo || hi * 0.01 || 1;
  const stepX = (w - pad * 2) / (pts.length - 1);
  return pts
    .map((v, i) => `${i === 0 ? 'M' : 'L'}${(pad + i * stepX).toFixed(1)},${(pad + (1 - (v - lo) / span) * (h - pad * 2)).toFixed(1)}`)
    .join('');
}

export interface HistoryStats {
  first: number;
  last: number;
  change: number;
  changePct: number;
  high: number;
  low: number;
  avgVolume: number;
}

export function historyStats(points: HistoryPoint[]): HistoryStats | null {
  if (points.length < 2) return null;
  const first = points[0].c;
  const last = points[points.length - 1].c;
  let high = Number.NEGATIVE_INFINITY;
  let low = Number.POSITIVE_INFINITY;
  let vol = 0;
  for (const p of points) {
    high = Math.max(high, p.h || p.c);
    low = Math.min(low, p.l || p.c);
    vol += p.v || 0;
  }
  return {
    first,
    last,
    change: last - first,
    changePct: first > 0 ? ((last - first) / first) * 100 : 0,
    high,
    low,
    avgVolume: vol / points.length,
  };
}

/** Nearest point to a timestamp (for chart hover). */
export function nearestPoint(points: HistoryPoint[], t: number): HistoryPoint | null {
  if (points.length === 0) return null;
  let lo = 0;
  let hi = points.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (points[mid].t <= t) lo = mid;
    else hi = mid;
  }
  return Math.abs(points[lo].t - t) <= Math.abs(points[hi].t - t) ? points[lo] : points[hi];
}

/** Round, evenly spaced price ticks (works for $0.00001 and $100,000 alike). */
export function priceTicks(min: number, max: number, count = 5): number[] {
  if (!Number.isFinite(min) || !Number.isFinite(max) || max <= min) return [min];
  const rawStep = (max - min) / Math.max(1, count - 1);
  const mag = 10 ** Math.floor(Math.log10(rawStep));
  const norm = rawStep / mag;
  const step = (norm >= 5 ? 5 : norm >= 2.5 ? 2.5 : norm >= 2 ? 2 : 1) * mag;
  const start = Math.ceil(min / step) * step;
  const ticks: number[] = [];
  for (let i = 0; i < 20; i += 1) {
    const v = start + step * i;
    if (v > max + step * 1e-9) break;
    ticks.push(Number(v.toPrecision(12)));
  }
  return ticks;
}

/** Axis label for a timestamp in Vietnam time: "14:30" for 24h, "17/12" otherwise, "12/2026" for a year. */
export function formatChartTime(ts: number, range: CryptoRange, withTime = false): string {
  const d = new Date((ts + 7 * 3600) * 1000);
  const dd = String(d.getUTCDate()).padStart(2, '0');
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  const hh = String(d.getUTCHours()).padStart(2, '0');
  const mi = String(d.getUTCMinutes()).padStart(2, '0');
  if (range === '1d') return withTime ? `${dd}/${mm} ${hh}:${mi}` : `${hh}:${mi}`;
  if (range === '7d') return withTime ? `${dd}/${mm} ${hh}:00` : `${dd}/${mm}`;
  if (range === '365d' && !withTime) return `${mm}/${d.getUTCFullYear()}`;
  return `${dd}/${mm}/${d.getUTCFullYear()}`;
}

/* ------------------------------------------------------------------ */
/* Sentiment & conversion                                               */
/* ------------------------------------------------------------------ */

/** Fear & Greed zone (Alternative.me bands) with a localised label. */
export function fearGreedZone(value: number, lang: CryptoLang): { key: string; label: string; color: string } {
  const zones: Array<[number, string, [string, string, string], string]> = [
    [25, 'extreme_fear', ['Sợ hãi tột độ', 'Extreme fear', '极度恐慌'], '#DC2626'],
    [46, 'fear', ['Sợ hãi', 'Fear', '恐慌'], '#F97316'],
    [55, 'neutral', ['Trung lập', 'Neutral', '中性'], '#EAB308'],
    [76, 'greed', ['Tham lam', 'Greed', '贪婪'], '#22C55E'],
    [101, 'extreme_greed', ['Tham lam tột độ', 'Extreme greed', '极度贪婪'], '#15803D'],
  ];
  const v = Math.max(0, Math.min(100, Number.isFinite(value) ? value : 50));
  const z = zones.find(([max]) => v < max) || zones[zones.length - 1];
  return { key: z[1], label: lang === 'zh' ? z[2][2] : lang === 'en' ? z[2][1] : z[2][0], color: z[3] };
}

/** How far the P2P USDT price sits above (positive) or below the bank USD rate, in %. */
export function usdtPremiumPct(usdtVnd: number, bankUsdVnd: number): number {
  if (!(usdtVnd > 0) || !(bankUsdVnd > 0)) return 0;
  return ((usdtVnd - bankUsdVnd) / bankUsdVnd) * 100;
}

/** Convert an amount between a coin and USD or VND. */
export function convertCoin(amount: number, coinUsd: number, usdVnd: number, to: 'usd' | 'vnd' | 'coin', from: 'usd' | 'vnd' | 'coin'): number {
  if (!Number.isFinite(amount) || amount < 0 || !(coinUsd > 0) || !(usdVnd > 0)) return 0;
  const usd = from === 'coin' ? amount * coinUsd : from === 'vnd' ? amount / usdVnd : amount;
  if (to === 'coin') return usd / coinUsd;
  if (to === 'vnd') return usd * usdVnd;
  return usd;
}

/** Binance spot pair for a coin, or '' for coins that have no USDT pair (stablecoins, wrapped). */
export function binancePair(coin: Pick<CoinRow, 'id' | 'symbol' | 'name'>): string {
  const s = coin.symbol.toUpperCase();
  if (!/^[A-Z0-9]{2,12}$/.test(s) || isStable(coin) || isWrapped(coin)) return '';
  return `${s}USDT`;
}

/** Today's date in Vietnam as dd/mm/yyyy. */
export function vnDateLabel(now = Date.now()): string {
  const d = new Date(now + 7 * 3600 * 1000);
  return `${String(d.getUTCDate()).padStart(2, '0')}/${String(d.getUTCMonth() + 1).padStart(2, '0')}/${d.getUTCFullYear()}`;
}

/** "08:31 18/12/2026" in Vietnam time from an ISO timestamp. */
export function vnTimeLabel(iso: string): string {
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return '';
  const d = new Date(ms + 7 * 3600 * 1000);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getUTCHours())}:${p(d.getUTCMinutes())} ${p(d.getUTCDate())}/${p(d.getUTCMonth() + 1)}/${d.getUTCFullYear()}`;
}
