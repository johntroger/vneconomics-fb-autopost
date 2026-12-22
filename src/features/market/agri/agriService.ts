import type { AgriData, AgriHistory, AgriRange } from './agriModel.ts';

const KEY = 'vne_agri_prices_v1';
const FRESH = 10 * 60_000;
const WEEK = 7 * 24 * 3600_000;
const history = new Map<string, AgriHistory>();

const usable = (d: AgriData | undefined): d is AgriData => Array.isArray(d?.items) && d.items.length > 0;

function readStored(ttl: number): AgriData | null {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) || 'null') as { at: number; data: AgriData } | null;
    return parsed && Date.now() - parsed.at < ttl && usable(parsed.data) ? parsed.data : null;
  } catch {
    return null;
  }
}

async function getFeed<T>(query: string): Promise<T | null> {
  try {
    const res = await fetch(`/api/market_feed.php?${query}`);
    if (!res.ok) return null;
    const json = (await res.json()) as { ok?: boolean; data?: T };
    return json?.ok && json.data ? json.data : null;
  } catch {
    return null;
  }
}

/** Last stored copy (up to a week old), so a repeat visit paints at once. */
export const getCachedAgri = (): AgriData | null => readStored(WEEK);

export async function fetchAgri(force = false): Promise<AgriData | null> {
  const hit = force ? null : readStored(FRESH);
  if (hit) return hit;
  const data = await getFeed<AgriData>('feed=agri_prices');
  if (!data || !usable(data)) return null;
  try {
    localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), data }));
  } catch {
    // Ignore quota errors
  }
  return data;
}

export async function fetchAgriHistory(series: string, range: AgriRange): Promise<AgriHistory | null> {
  const key = `${series}|${range}`;
  const hit = history.get(key);
  if (hit) return hit;
  const data = await getFeed<AgriHistory>(`feed=agri_history&series=${encodeURIComponent(series)}&range=${range}`);
  if (!data || !Array.isArray(data.points)) return null;
  history.set(key, data);
  return data;
}
