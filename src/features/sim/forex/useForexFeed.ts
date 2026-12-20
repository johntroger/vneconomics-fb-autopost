import { useEffect, useState } from 'react';
import { fetchMarketBundle, getCachedMarketBundle } from '../../market/marketFeedService.ts';
import { fetchFxBanks, getCachedFxBanks } from '../../market/fx/fxService.ts';
import type { FxBanksData } from '../../market/fx/fxModel.ts';
import type { FxQuotesData, FxRange } from './forexSimModel.ts';

export interface FxCandleData {
  symbol: string;
  range: FxRange;
  interval: string;
  currency: string;
  prevClose: number | null;
  /** [t, o, h, l, c, v] exchange rates */
  bars: Array<[number, number, number, number, number, number]>;
  updatedAt: string;
  stale?: boolean;
}

const K_QUOTES = 'vne_sim_forex_quotes_v1';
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

function readCachedQuotes(): FxQuotesData | null {
  try {
    const raw = JSON.parse(localStorage.getItem(K_QUOTES) || 'null') as FxQuotesData | null;
    return raw && Array.isArray(raw.items) && raw.items.length > 0 ? raw : null;
  } catch {
    return null;
  }
}

export interface ForexFeed {
  data: FxQuotesData | null;
  /** fallback USD/VND from the market bundle (used until the USD/VND quote arrives) */
  usdVnd: number;
  /** Vietnamese bank buy/sell tables (Vietcombank, BIDV, Techcombank, Eximbank) */
  banks: FxBanksData | null;
  /** quotes came from the server during this visit and the server fetched them live */
  fresh: boolean;
  loading: boolean;
  fetchedAt: number;
}

/** Board quotes every 60 s while the tab is visible; bank tables once. */
export function useForexFeed(): ForexFeed {
  const [data, setData] = useState<FxQuotesData | null>(readCachedQuotes);
  const [usdVnd, setUsdVnd] = useState(() => getCachedMarketBundle().forex.usdVnd || 26300);
  const [banks, setBanks] = useState<FxBanksData | null>(() => getCachedFxBanks());
  const [fresh, setFresh] = useState(false);
  const [loading, setLoading] = useState(true);
  const [fetchedAt, setFetchedAt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    void fetchMarketBundle(false).then((b) => {
      if (!cancelled && b.forex.usdVnd > 0) setUsdVnd(b.forex.usdVnd);
    });
    void fetchFxBanks(false).then((b) => {
      if (!cancelled && b) setBanks(b);
    });

    const load = async () => {
      const next = await getFeed<FxQuotesData>('feed=forex_quotes');
      if (cancelled) return;
      setLoading(false);
      if (next && Array.isArray(next.items) && next.items.length > 0) {
        setData(next);
        setFresh(Boolean(next.live));
        setFetchedAt(Date.now());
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

  return { data, usdVnd, banks, fresh, loading, fetchedAt };
}

/** Candles for one pair; the intraday ranges refresh every minute. */
export function useForexCandles(symbol: string, range: FxRange): { candles: FxCandleData | null; loading: boolean } {
  const [candles, setCandles] = useState<FxCandleData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setCandles(null);
    const load = async () => {
      const next = await getFeed<FxCandleData>(`feed=forex_candles&symbol=${encodeURIComponent(symbol)}&range=${range}`);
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
  }, [symbol, range]);

  return { candles, loading };
}
