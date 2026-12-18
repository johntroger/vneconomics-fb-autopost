import type { StockBoard, StockHistory, StockRange } from './stockModel.ts';

const BOARD_TTL_MS = 25_000;
const BOARD_KEY = 'vne_stock_board_v1';
const HISTORY_PREFIX = 'vne_stock_history_v1_';

const memo = new Map<string, { at: number; data: unknown }>();

function readStored<T>(key: string, ttl: number, usable: (d: T) => boolean, persist = true): T | null {
  const hit = memo.get(key);
  if (hit && Date.now() - hit.at < ttl) return hit.data as T;
  if (!persist) return null;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { at: number; data: T };
    if (parsed?.at && Date.now() - parsed.at < ttl && usable(parsed.data)) {
      memo.set(key, parsed);
      return parsed.data;
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

function store(key: string, data: unknown, persist = true): void {
  const entry = { at: Date.now(), data };
  memo.set(key, entry);
  if (!persist) return;
  try {
    localStorage.setItem(key, JSON.stringify(entry));
  } catch {
    // Ignore quota errors (the full board is ~80 KB)
  }
}

const boardUsable = (d: StockBoard | null | undefined): d is StockBoard =>
  Boolean(d && Array.isArray(d.indices) && d.indices.length > 0 && Array.isArray(d.stocks));
const historyUsable = (d: StockHistory | null | undefined): d is StockHistory => Boolean(d && Array.isArray(d.bars) && d.bars.length >= 2);

/** Last stored board (any age up to a week), so the page paints instantly on a repeat visit. */
export function getCachedStockBoard(): StockBoard | null {
  return readStored<StockBoard>(BOARD_KEY, 7 * 24 * 3600_000, boardUsable);
}

export async function fetchStockBoard(force = false): Promise<StockBoard | null> {
  if (!force) {
    const hit = readStored<StockBoard>(BOARD_KEY, BOARD_TTL_MS, boardUsable);
    if (hit) return hit;
  }
  try {
    const res = await fetch('/api/market_feed.php?feed=stock_board', { cache: force ? 'no-store' : 'default' });
    if (!res.ok) return null;
    const json = (await res.json()) as { ok?: boolean; data?: StockBoard };
    if (!json?.ok || !boardUsable(json.data)) return null;
    store(BOARD_KEY, json.data);
    return json.data;
  } catch {
    return null;
  }
}

export async function fetchStockHistory(symbol: string, range: StockRange): Promise<StockHistory | null> {
  const key = `${HISTORY_PREFIX}${symbol}_${range}`;
  const ttl = range === '1d' || range === '1w' ? 60_000 : 10 * 60_000;
  // Intraday series stay in memory only; daily series are small enough to persist
  const persist = !(range === '1d' || range === '1w');
  const hit = readStored<StockHistory>(key, ttl, historyUsable, persist);
  if (hit) return hit;
  try {
    const res = await fetch(`/api/market_feed.php?feed=stock_history&symbol=${encodeURIComponent(symbol)}&range=${range}`);
    if (!res.ok) return null;
    const json = (await res.json()) as { ok?: boolean; data?: StockHistory };
    if (!json?.ok || !historyUsable(json.data)) return null;
    store(key, json.data, persist);
    return json.data;
  } catch {
    return null;
  }
}
