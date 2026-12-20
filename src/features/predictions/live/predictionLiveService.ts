import { useEffect, useState } from 'react';
import type { PredictionsLive } from './predictionLiveModel.ts';

const KEY = 'vne_predictions_live_v1';
const TTL = 5 * 60_000;
const usable = (d: PredictionsLive | null | undefined): d is PredictionsLive =>
  !!d && Array.isArray(d.world) && Array.isArray(d.fedPath) && typeof d.anchors === 'object';

function readCache(maxAge: number): PredictionsLive | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { at: number; data: PredictionsLive };
    if (parsed?.at && Date.now() - parsed.at < maxAge && usable(parsed.data)) return parsed.data;
  } catch {
    // Ignore storage errors
  }
  return null;
}

export async function fetchPredictionsLive(force = false): Promise<PredictionsLive | null> {
  if (!force) {
    const hit = readCache(TTL);
    if (hit) return hit;
  }
  try {
    const res = await fetch('/api/market_feed.php?feed=predictions_live');
    if (!res.ok) return readCache(7 * 24 * 3600_000);
    const json = (await res.json()) as { ok?: boolean; data?: PredictionsLive };
    if (!json?.ok || !usable(json.data)) return readCache(7 * 24 * 3600_000);
    try {
      localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), data: json.data }));
    } catch {
      // Ignore quota errors
    }
    return json.data;
  } catch {
    return readCache(7 * 24 * 3600_000);
  }
}

/** Live world odds + real indicators, refreshed every 5 minutes while the page is open. */
export function usePredictionsLive(): { data: PredictionsLive | null; loading: boolean } {
  const [data, setData] = useState<PredictionsLive | null>(() => readCache(7 * 24 * 3600_000));
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let alive = true;
    const load = (force: boolean) =>
      fetchPredictionsLive(force).then((d) => {
        if (!alive) return;
        if (d) setData(d);
        setLoading(false);
      });
    void load(false);
    const id = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      void load(true);
    }, TTL);
    return () => {
      alive = false;
      window.clearInterval(id);
    };
  }, []);
  return { data, loading };
}
