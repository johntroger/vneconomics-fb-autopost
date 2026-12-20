import { useEffect, useState } from 'react';
import { fetchMarketBundle, getCachedMarketBundle } from '../../market/marketFeedService.ts';
import type { CommodityQuotesData, CommodityRange } from './commoditySimModel.ts';

export interface CandleData {
  symbol: string;
  range: CommodityRange;
  interval: string;
  currency: string;
  prevClose: number | null;
  /** [t, o, h, l, c, v] in the native quote currency */
  bars: Array<[number, number, number, number, number, number]>;
  updatedAt: string;
  stale?: boolean;
}

const K_QUOTES = 'vne_sim_commodity_quotes_v1';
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

function readCachedQuotes(): CommodityQuotesData | null {
  try {
    const raw = JSON.parse(localStorage.getItem(K_QUOTES) || 'null') as CommodityQuotesData | null;
    return raw && Array.isArray(raw.items) && raw.items.length > 0 ? raw : null;
  } catch {
    return null;
  }
}

export interface CommodityFeed {
  data: CommodityQuotesData | null;
  usdVnd: number;
  /** quotes and the exchange rate both came from the server during this visit */
  fresh: boolean;
  loading: boolean;
  fetchedAt: number;
}

/** Board quotes every 60 s while the tab is visible, plus USD/VND from the market bundle. */
export function useCommodityFeed(): CommodityFeed {
  const [data, setData] = useState<CommodityQuotesData | null>(readCachedQuotes);
  const [usdVnd, setUsdVnd] = useState(() => getCachedMarketBundle().forex.usdVnd || 25450);
  const [quotesFresh, setQuotesFresh] = useState(false);
  const [rateFresh, setRateFresh] = useState(false);
  const [loading, setLoading] = useState(true);
  const [fetchedAt, setFetchedAt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    void fetchMarketBundle(false).then((b) => {
      if (cancelled) return;
      if (b.forex.usdVnd > 0) setUsdVnd(b.forex.usdVnd);
      setRateFresh(true);
    });

    const load = async () => {
      const next = await getFeed<CommodityQuotesData>('feed=commodity_quotes');
      if (cancelled) return;
      setLoading(false);
      if (next && Array.isArray(next.items) && next.items.length > 0) {
        setData(next);
        setQuotesFresh(Boolean(next.live));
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

  return { data, usdVnd, fresh: quotesFresh && rateFresh, loading, fetchedAt };
}

/** Candles for one contract; the intraday ranges refresh every minute. */
export function useCommodityCandles(symbol: string, range: CommodityRange): { candles: CandleData | null; loading: boolean } {
  const [candles, setCandles] = useState<CandleData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setCandles(null);
    const load = async () => {
      const next = await getFeed<CandleData>(`feed=commodity_candles&symbol=${encodeURIComponent(symbol)}&range=${range}`);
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
