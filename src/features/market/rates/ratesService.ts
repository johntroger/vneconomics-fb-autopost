import type { RatesHistory, SbvRates } from './ratesModel.ts';

const SBV_TTL_MS = 30 * 60_000;
const HISTORY_TTL_MS = 60 * 60_000;
const SBV_KEY = 'vne_rates_sbv_v1';
const HISTORY_PREFIX = 'vne_rates_history_v1_';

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

const sbvUsable = (d: SbvRates | null | undefined): d is SbvRates => Boolean(d && Array.isArray(d.policy) && d.policy.length > 0);
const historyUsable = (d: RatesHistory | null | undefined): d is RatesHistory => Boolean(d && Array.isArray(d.points));

export function getCachedSbvRates(): SbvRates | null {
  return readStored<SbvRates>(SBV_KEY, 7 * 24 * 3600_000, sbvUsable);
}

export async function fetchSbvRates(): Promise<SbvRates | null> {
  const hit = readStored<SbvRates>(SBV_KEY, SBV_TTL_MS, sbvUsable);
  if (hit) return hit;
  try {
    const res = await fetch('/api/market_feed.php?feed=rates_sbv');
    if (!res.ok) return null;
    const json = (await res.json()) as { ok?: boolean; data?: SbvRates };
    if (!json?.ok || !sbvUsable(json.data)) return null;
    store(SBV_KEY, json.data);
    return json.data;
  } catch {
    return null;
  }
}

export async function fetchRatesHistory(days: number, bank = ''): Promise<RatesHistory | null> {
  const key = `${HISTORY_PREFIX}${days}_${bank}`;
  const hit = readStored<RatesHistory>(key, HISTORY_TTL_MS, historyUsable);
  if (hit) return hit;
  try {
    const qs = `feed=rates_history&days=${days}${bank ? `&bank=${encodeURIComponent(bank)}` : ''}`;
    const res = await fetch(`/api/market_feed.php?${qs}`);
    if (!res.ok) return null;
    const json = (await res.json()) as { ok?: boolean; data?: RatesHistory };
    if (!json?.ok || !historyUsable(json.data)) return null;
    store(key, json.data);
    return json.data;
  } catch {
    return null;
  }
}
