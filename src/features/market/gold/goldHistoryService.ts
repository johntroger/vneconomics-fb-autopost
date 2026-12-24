import type { GoldHistory, GoldRangeDays } from './goldModel.ts';

const memo = new Map<number, { at: number; data: GoldHistory }>();
const TTL_MS = 10 * 60_000;
const STORAGE_PREFIX = 'vne_gold_history_v3_';

function isUsable(h: GoldHistory | null | undefined): h is GoldHistory {
  return Boolean(h && (h.sjcBar?.length || h.world?.length));
}

/** Fetch SJC + world gold history from /api/market_feed.php (cached 10 minutes in memory and localStorage). */
export async function fetchGoldHistory(days: GoldRangeDays): Promise<GoldHistory | null> {
  const hit = memo.get(days);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.data;

  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + days);
    if (raw) {
      const parsed = JSON.parse(raw) as { at: number; data: GoldHistory };
      if (parsed?.at && Date.now() - parsed.at < TTL_MS && isUsable(parsed.data)) {
        memo.set(days, parsed);
        return parsed.data;
      }
    }
  } catch {
    // Ignore storage errors
  }

  try {
    const res = await fetch(`/api/market_feed.php?feed=gold_history&days=${days}`);
    if (!res.ok) return null;
    const json = (await res.json()) as { ok?: boolean; data?: GoldHistory };
    if (!json?.ok || !isUsable(json.data)) return null;
    const entry = { at: Date.now(), data: json.data };
    memo.set(days, entry);
    try {
      localStorage.setItem(STORAGE_PREFIX + days, JSON.stringify(entry));
    } catch {
      // Ignore quota errors
    }
    return json.data;
  } catch {
    return null;
  }
}
