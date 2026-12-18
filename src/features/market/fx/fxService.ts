import type { FxBanksData, FxDays, FxHistory } from './fxModel.ts';

const BANKS_TTL_MS = 5 * 60_000;
const HISTORY_TTL_MS = 30 * 60_000;
const BANKS_KEY = 'vne_fx_banks_v1';
const HISTORY_PREFIX = 'vne_fx_history_v1_';

const memo = new Map<string, { at: number; data: unknown }>();

function readStored<T>(key: string, ttl: number, usable: (d: T) => boolean): T | null {
  const hit = memo.get(key);
  if (hit && Date.now() - hit.at < ttl) return hit.data as T;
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

function store(key: string, data: unknown): void {
  const entry = { at: Date.now(), data };
  memo.set(key, entry);
  try {
    localStorage.setItem(key, JSON.stringify(entry));
  } catch {
    // Ignore quota errors
  }
}

const banksUsable = (d: FxBanksData | null | undefined): d is FxBanksData => Boolean(d && Array.isArray(d.banks) && d.banks.length > 0);
const historyUsable = (d: FxHistory | null | undefined): d is FxHistory => Boolean(d && Array.isArray(d.points) && d.points.length >= 2);

/** Last stored bank table (any age), so the page paints instantly on a repeat visit. */
export function getCachedFxBanks(): FxBanksData | null {
  return readStored<FxBanksData>(BANKS_KEY, 7 * 24 * 3600_000, banksUsable);
}

export async function fetchFxBanks(force = false): Promise<FxBanksData | null> {
  if (!force) {
    const hit = readStored<FxBanksData>(BANKS_KEY, BANKS_TTL_MS, banksUsable);
    if (hit) return hit;
  }
  try {
    const res = await fetch('/api/market_feed.php?feed=fx_banks');
    if (!res.ok) return null;
    const json = (await res.json()) as { ok?: boolean; data?: FxBanksData };
    if (!json?.ok || !banksUsable(json.data)) return null;
    store(BANKS_KEY, json.data);
    return json.data;
  } catch {
    return null;
  }
}

export async function fetchFxHistory(code: string, days: FxDays): Promise<FxHistory | null> {
  const key = `${HISTORY_PREFIX}${code}_${days}`;
  const hit = readStored<FxHistory>(key, HISTORY_TTL_MS, historyUsable);
  if (hit) return hit;
  try {
    const res = await fetch(`/api/market_feed.php?feed=fx_history&code=${encodeURIComponent(code)}&days=${days}`);
    if (!res.ok) return null;
    const json = (await res.json()) as { ok?: boolean; data?: FxHistory };
    if (!json?.ok || !historyUsable(json.data)) return null;
    store(key, json.data);
    return json.data;
  } catch {
    return null;
  }
}
