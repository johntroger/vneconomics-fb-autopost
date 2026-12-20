import { useEffect, useState } from 'react';
import type { CarbonFeedData, CarbonRange } from './carbonSimModel.ts';

export interface CarbonCandleData {
  symbol: string;
  range: CarbonRange;
  interval: string;
  currency: string;
  prevClose: number | null;
  /** [t, o, h, l, c, v] */
  bars: Array<[number, number, number, number, number, number]>;
  updatedAt: string;
  stale?: boolean;
}

const K_QUOTES = 'vne_sim_carbon_quotes_v1';
const QUOTE_POLL_MS = 60_000;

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

function readCached(): CarbonFeedData | null {
  try {
    const raw = JSON.parse(localStorage.getItem(K_QUOTES) || 'null') as CarbonFeedData | null;
    return raw && Array.isArray(raw.items) && raw.items.length > 0 ? raw : null;
  } catch {
    return null;
  }
}

export interface CarbonFeed {
  data: CarbonFeedData | null;
  /** quotes came from the server during this visit and the server fetched them live */
  fresh: boolean;
  loading: boolean;
}

/** Live carbon prices and FX legs every 60 s while the tab is visible. */
export function useCarbonFeed(): CarbonFeed {
  const [data, setData] = useState<CarbonFeedData | null>(readCached);
  const [fresh, setFresh] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const next = await getFeed<CarbonFeedData>('feed=carbon_quotes');
      if (cancelled) return;
      setLoading(false);
      if (next && Array.isArray(next.items) && next.items.length > 0) {
        setData(next);
        setFresh(Boolean(next.live));
        try {
          localStorage.setItem(K_QUOTES, JSON.stringify(next));
        } catch {
          // ignore quota errors
        }
      }
    };
    void load();
    const timer = setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      void load();
    }, QUOTE_POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, []);

  return { data, fresh, loading };
}

/** Candles for EUA, KCCA or KRBN; intraday ranges refresh every minute. */
export function useCarbonCandles(feedId: string | null, range: CarbonRange): { candles: CarbonCandleData | null; loading: boolean } {
  const [candles, setCandles] = useState<CarbonCandleData | null>(null);
  const [loading, setLoading] = useState(Boolean(feedId));

  useEffect(() => {
    if (!feedId) {
      setCandles(null);
      setLoading(false);
      return undefined;
    }
    let cancelled = false;
    setLoading(true);
    setCandles(null);
    const load = async () => {
      const next = await getFeed<CarbonCandleData>(`feed=carbon_candles&symbol=${encodeURIComponent(feedId)}&range=${range}`);
      if (cancelled) return;
      setLoading(false);
      if (next && Array.isArray(next.bars)) setCandles(next);
    };
    void load();
    const timer =
      range === '1d' || range === '5d'
        ? setInterval(() => {
            if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
            void load();
          }, 60_000)
        : null;
    return () => {
      cancelled = true;
      if (timer) clearInterval(timer);
    };
  }, [feedId, range]);

  return { candles, loading };
}
