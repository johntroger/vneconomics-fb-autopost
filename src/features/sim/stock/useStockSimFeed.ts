import { useEffect, useMemo, useRef, useState } from 'react';
import { fetchStockBoard, getCachedStockBoard } from '../../market/stock/stockService.ts';
import { sessionPhase, isLivePhase, type StockBoard } from '../../market/stock/stockModel.ts';
import { vnPartsOfIso, type DepthQuote, type VnParts } from './stockSimModel.ts';

export interface StockSimFeed {
  board: StockBoard | null;
  /** board quotes overlaid with the fresher per-symbol quotes (with the 3-level book) */
  quotes: Record<string, DepthQuote>;
  /** Vietnam time of the newest data */
  dataAt: VnParts | null;
  updatedAt: string;
  /** some data was fetched during this visit and is less than 3 minutes old during the session */
  live: boolean;
  loading: boolean;
  error: boolean;
}

const BOARD_LIVE_MS = 15_000;
const BOARD_IDLE_MS = 180_000;
const QUOTE_LIVE_MS = 4_000;
const QUOTE_IDLE_MS = 90_000;
const FRESH_MS = 180_000;

async function fetchQuotes(symbols: string[]): Promise<{ quotes: DepthQuote[]; updatedAt: string } | null> {
  if (!symbols.length) return null;
  try {
    const res = await fetch(`/api/market_feed.php?feed=stock_quote&symbols=${encodeURIComponent(symbols.slice(0, 20).join(','))}`, { cache: 'no-store' });
    if (!res.ok) return null;
    const json = (await res.json()) as { ok?: boolean; data?: { quotes?: DepthQuote[]; updatedAt?: string } };
    if (!json?.ok || !Array.isArray(json.data?.quotes)) return null;
    return { quotes: json.data.quotes, updatedAt: json.data.updatedAt || new Date().toISOString() };
  } catch {
    return null;
  }
}

function visible(): boolean {
  return typeof document === 'undefined' || document.visibilityState !== 'hidden';
}

/**
 * Board for every HOSE/HNX ticker (feed=stock_board, server cache 30 s) plus price and 3-level book
 * for the selected ticker and the user's holdings (feed=stock_quote, server cache 5 s).
 * Polls fast only during trading hours and while the tab is visible.
 */
export function useStockSimFeed(focusSymbols: string[]): StockSimFeed {
  const [board, setBoard] = useState<StockBoard | null>(() => getCachedStockBoard());
  const [depth, setDepth] = useState<Record<string, DepthQuote>>({});
  const [depthAt, setDepthAt] = useState('');
  const [fetchedAt, setFetchedAt] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [tick, setTick] = useState(0);
  const key = focusSymbols.slice(0, 20).join(',');
  const keyRef = useRef(key);
  keyRef.current = key;

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let first = true;
    const run = async () => {
      if (visible() || first) {
        const b = await fetchStockBoard(!first);
        if (cancelled) return;
        if (b) {
          setBoard(b);
          setFetchedAt(Date.now());
          setError(false);
        } else if (first) setError(true);
        setLoading(false);
      }
      first = false;
      timer = setTimeout(run, isLivePhase(sessionPhase()) ? BOARD_LIVE_MS : BOARD_IDLE_MS);
    };
    run();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const run = async () => {
      const syms = keyRef.current ? keyRef.current.split(',') : [];
      if (syms.length && visible()) {
        const r = await fetchQuotes(syms);
        if (cancelled) return;
        if (r) {
          setDepth((prev) => {
            const next = { ...prev };
            for (const q of r.quotes) next[q.s] = q;
            return next;
          });
          setDepthAt(r.updatedAt);
          setFetchedAt(Date.now());
        }
      }
      timer = setTimeout(run, isLivePhase(sessionPhase()) ? QUOTE_LIVE_MS : QUOTE_IDLE_MS);
    };
    run();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [key]);

  // Re-evaluate freshness and the session clock every 20 s even without new data
  useEffect(() => {
    const t = setInterval(() => setTick((x) => x + 1), 20_000);
    return () => clearInterval(t);
  }, []);

  const quotes = useMemo(() => {
    const out: Record<string, DepthQuote> = {};
    for (const s of board?.stocks || []) out[s.s] = { ...s, bids: [], asks: [] };
    for (const [s, q] of Object.entries(depth)) out[s] = q;
    return out;
  }, [board, depth]);

  const updatedAt = [board?.updatedAt || '', depthAt].sort().pop() || '';
  const dataAt = vnPartsOfIso(updatedAt);
  const live = fetchedAt > 0 && Date.now() - fetchedAt < FRESH_MS && Boolean(updatedAt) && Date.now() - Date.parse(updatedAt) < FRESH_MS;
  void tick;

  return { board, quotes, dataAt, updatedAt, live, loading, error };
}
