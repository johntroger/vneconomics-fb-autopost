import type { CoinRow, CryptoHistory, CryptoMarkets, CryptoRange, HistoryPoint } from './cryptoModel.ts';

const MARKETS_KEY = 'vne_crypto_markets_v1';
const MARKETS_TTL_MS = 2 * 60_000;
const HISTORY_TTL_MS: Record<CryptoRange, number> = {
  '1d': 60_000,
  '7d': 5 * 60_000,
  '30d': 15 * 60_000,
  '90d': 30 * 60_000,
  '365d': 60 * 60_000,
};
const WATCH_KEY = 'vne_crypto_watchlist_v1';

let marketsMemo: { at: number; data: CryptoMarkets } | null = null;
const historyMemo = new Map<string, { at: number; data: CryptoHistory }>();

function usable(m: CryptoMarkets | null | undefined): m is CryptoMarkets {
  return Boolean(m && Array.isArray(m.coins) && m.coins.length > 0);
}

/** Last markets snapshot kept in the browser, whatever its age (for instant first paint). */
export function getCachedCryptoMarkets(): CryptoMarkets | null {
  if (marketsMemo) return marketsMemo.data;
  try {
    const raw = localStorage.getItem(MARKETS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { at: number; data: CryptoMarkets };
      if (usable(parsed?.data)) {
        marketsMemo = parsed;
        return parsed.data;
      }
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

function remember(data: CryptoMarkets): CryptoMarkets {
  marketsMemo = { at: Date.now(), data };
  try {
    localStorage.setItem(MARKETS_KEY, JSON.stringify(marketsMemo));
  } catch {
    // Ignore quota errors
  }
  return data;
}

/** Direct CoinGecko call, used only when the PHP API is absent (local Vite dev). */
async function fetchGeckoDirect(): Promise<CryptoMarkets | null> {
  try {
    const res = await fetch(
      'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&page=1&sparkline=true&price_change_percentage=1h%2C24h%2C7d%2C30d%2C1y',
    );
    if (!res.ok) return null;
    const rows = (await res.json()) as Array<Record<string, unknown>>;
    if (!Array.isArray(rows)) return null;
    const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
    const coins: CoinRow[] = rows.map((r) => {
      const spark = ((r.sparkline_in_7d as { price?: number[] } | undefined)?.price || []).filter((_, i, a) => i % 4 === 0 || i === a.length - 1);
      return {
        id: String(r.id),
        symbol: String(r.symbol).toUpperCase(),
        name: String(r.name),
        image: String(r.image || ''),
        rank: Number(r.market_cap_rank) || 0,
        price: Number(r.current_price) || 0,
        marketCap: Number(r.market_cap) || 0,
        fdv: Number(r.fully_diluted_valuation) || 0,
        volume24h: Number(r.total_volume) || 0,
        high24h: Number(r.high_24h) || 0,
        low24h: Number(r.low_24h) || 0,
        ch1h: num(r.price_change_percentage_1h_in_currency),
        ch24h: num(r.price_change_percentage_24h_in_currency),
        ch7d: num(r.price_change_percentage_7d_in_currency),
        ch30d: num(r.price_change_percentage_30d_in_currency),
        ch1y: num(r.price_change_percentage_1y_in_currency),
        circulating: Number(r.circulating_supply) || 0,
        totalSupply: Number(r.total_supply) || 0,
        maxSupply: num(r.max_supply),
        ath: Number(r.ath) || 0,
        athChangePct: num(r.ath_change_percentage),
        athDate: String(r.ath_date || ''),
        spark,
      };
    });
    return { coins, usdtVnd: null, updatedAt: new Date().toISOString(), source: 'CoinGecko' };
  } catch {
    return null;
  }
}

/** Top-100 table + USDT/VND from /api/market_feed.php (2-minute browser cache). */
export async function fetchCryptoMarkets(force = false): Promise<CryptoMarkets | null> {
  if (!force && marketsMemo && Date.now() - marketsMemo.at < MARKETS_TTL_MS) return marketsMemo.data;
  if (!force) {
    const cached = getCachedCryptoMarkets();
    if (cached && marketsMemo && Date.now() - marketsMemo.at < MARKETS_TTL_MS) return cached;
  }
  try {
    const res = await fetch('/api/market_feed.php?feed=crypto_markets');
    if (res.ok) {
      const json = (await res.json()) as { ok?: boolean; data?: CryptoMarkets };
      if (json?.ok && usable(json.data)) return remember(json.data);
    }
  } catch {
    // Fall through to the direct source (local dev without PHP)
  }
  const direct = await fetchGeckoDirect();
  return direct ? remember(direct) : getCachedCryptoMarkets();
}

const BINANCE_INTERVAL: Record<CryptoRange, [string, number]> = {
  '1d': ['15m', 96],
  '7d': ['1h', 168],
  '30d': ['4h', 180],
  '90d': ['12h', 180],
  '365d': ['1d', 365],
};

async function fetchBinanceDirect(symbol: string, range: CryptoRange): Promise<HistoryPoint[]> {
  const [interval, limit] = BINANCE_INTERVAL[range];
  try {
    const res = await fetch(`https://api.binance.com/api/v3/klines?symbol=${symbol}USDT&interval=${interval}&limit=${limit}`);
    if (!res.ok) return [];
    const rows = (await res.json()) as Array<Array<string | number>>;
    return Array.isArray(rows)
      ? rows.map((k) => ({ t: Math.floor(Number(k[0]) / 1000), c: Number(k[4]), h: Number(k[2]), l: Number(k[3]), v: Number(k[7]) }))
      : [];
  } catch {
    return [];
  }
}

/** Price history for one coin (Binance klines via the PHP API, CoinGecko fallback on the server). */
export async function fetchCryptoHistory(symbol: string, id: string, range: CryptoRange): Promise<CryptoHistory | null> {
  const key = `${symbol}_${id}_${range}`;
  const hit = historyMemo.get(key);
  if (hit && Date.now() - hit.at < HISTORY_TTL_MS[range]) return hit.data;

  let data: CryptoHistory | null = null;
  try {
    const qs = new URLSearchParams({ feed: 'crypto_history', symbol, id, range });
    const res = await fetch(`/api/market_feed.php?${qs.toString()}`);
    if (res.ok) {
      const json = (await res.json()) as { ok?: boolean; data?: CryptoHistory };
      if (json?.ok && json.data && json.data.points.length > 1) data = json.data;
    }
  } catch {
    // Fall through
  }
  if (!data) {
    const points = await fetchBinanceDirect(symbol, range);
    if (points.length > 1) data = { symbol, id, range, points, source: `Binance ${symbol}USDT`, updatedAt: new Date().toISOString() };
  }
  if (data) historyMemo.set(key, { at: Date.now(), data });
  return data;
}

export function loadWatchlist(): string[] {
  try {
    const raw = localStorage.getItem(WATCH_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : null;
    if (Array.isArray(parsed)) return parsed.filter((x): x is string => typeof x === 'string').slice(0, 100);
  } catch {
    // Ignore
  }
  return ['bitcoin', 'ethereum', 'cardano'];
}

export function saveWatchlist(ids: string[]): void {
  try {
    localStorage.setItem(WATCH_KEY, JSON.stringify(ids.slice(0, 100)));
  } catch {
    // Ignore
  }
}
