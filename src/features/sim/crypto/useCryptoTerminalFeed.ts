import { useEffect, useRef, useState } from 'react';
import { fetchMarketBundle, getCachedMarketBundle } from '../../market/marketFeedService.ts';
import { fetchCryptoMarkets } from '../../market/crypto/cryptoMarketsService.ts';
import { CRYPTO_EXCHANGE_PAIRS } from '../simExchangeService.ts';
import {
  buildBookFromDepth,
  parseAggTrade,
  parseMiniTicker,
  parseRestTicker,
  type TerminalBook,
  type TerminalTicker,
  type TerminalTrade,
} from './cryptoTerminalModel.ts';

export type FeedStatus = 'connecting' | 'live' | 'snapshot';

export interface CryptoTerminalFeed {
  tickers: Record<string, TerminalTicker>;
  usdVnd: number;
  /** Real Binance book for the selected pair; null -> caller falls back to the synthetic book */
  book: TerminalBook | null;
  trades: TerminalTrade[];
  status: FeedStatus;
  updatedAt: number;
  /**
   * True once prices came from a live source in this visit (Binance REST/WS or the server snapshot).
   * Seeded prices may be days old (local cache or built-in defaults), so order triggers must wait for this.
   */
  fresh: boolean;
}

const BINANCE_REST = 'https://api.binance.com/api/v3';
const BINANCE_WS = 'wss://stream.binance.com:9443/stream';
const MAX_TRADES = 40;
const FLUSH_MS = 500;
/** depth?limit=100 costs 5 request weight; polling every 2 s stays far below Binance's 6,000/min per-IP budget */
const DEPTH_POLL_MS = 2000;
const DEPTH_LEVELS = 100;

/** Binance is not reachable from mainland China: /zh/ pages stay on server snapshots (same rule as marketFeedService). */
function binanceAllowed(): boolean {
  if (typeof window === 'undefined' || typeof WebSocket === 'undefined') return false;
  return !/^\/zh(\/|$)/i.test(window.location.pathname || '');
}

function seedTickers(): Record<string, TerminalTicker> {
  const bundle = getCachedMarketBundle();
  const out: Record<string, TerminalTicker> = {};
  for (const p of CRYPTO_EXCHANGE_PAIRS) {
    const t = bundle.crypto.tickers[p.symbol];
    const price = t?.price || p.defaultUsd;
    out[p.symbol] = {
      symbol: p.symbol,
      priceUsd: price,
      changePct24h: t?.changePercent24h ?? 0,
      highUsd: t?.high24h || price,
      lowUsd: t?.low24h || price,
      volumeBase: t?.quoteVolume && price ? t.quoteVolume / price : 0,
      volumeQuoteUsd: t?.quoteVolume ?? 0,
    };
  }
  return out;
}

export function useCryptoTerminalFeed(selectedSymbol: string): CryptoTerminalFeed {
  const [tickers, setTickers] = useState<Record<string, TerminalTicker>>(seedTickers);
  const [usdVnd, setUsdVnd] = useState(() => getCachedMarketBundle().forex.usdVnd || 25450);
  const [book, setBook] = useState<TerminalBook | null>(null);
  const [trades, setTrades] = useState<TerminalTrade[]>([]);
  const [status, setStatus] = useState<FeedStatus>('connecting');
  const [updatedAt, setUpdatedAt] = useState(() => Date.now());
  const [fresh, setFresh] = useState(false);
  const [rateFresh, setRateFresh] = useState(false);

  const usdVndRef = useRef(usdVnd);
  usdVndRef.current = usdVnd;

  // 1. Exchange rate + 24h snapshot for every pair (Binance REST, else server snapshot)
  useEffect(() => {
    let cancelled = false;
    void fetchMarketBundle(false).then((b) => {
      if (cancelled) return;
      if (b.forex.usdVnd > 10000) setUsdVnd(b.forex.usdVnd);
      setRateFresh(true);
    });

    const applyServerSnapshot = async () => {
      const markets = await fetchCryptoMarkets(false).catch(() => null);
      if (cancelled || !markets?.coins?.length) return;
      setTickers((prev) => {
        const next = { ...prev };
        for (const p of CRYPTO_EXCHANGE_PAIRS) {
          const c = markets.coins.find((x) => x.symbol.toUpperCase() === p.base);
          if (!c || !(c.price > 0)) continue;
          next[p.symbol] = {
            symbol: p.symbol,
            priceUsd: c.price,
            changePct24h: c.ch24h ?? 0,
            highUsd: c.high24h || c.price,
            lowUsd: c.low24h || c.price,
            volumeBase: c.volume24h && c.price ? c.volume24h / c.price : 0,
            volumeQuoteUsd: c.volume24h || 0,
          };
        }
        return next;
      });
      setUpdatedAt(Date.now());
        setFresh(true);
    };

    const loadRest = async () => {
      if (!binanceAllowed()) {
        setStatus('snapshot');
        await applyServerSnapshot();
        return;
      }
      try {
        const symbols = encodeURIComponent(JSON.stringify(CRYPTO_EXCHANGE_PAIRS.map((p) => p.symbol)));
        const res = await fetch(`${BINANCE_REST}/ticker/24hr?symbols=${symbols}`);
        if (!res.ok) throw new Error(String(res.status));
        const rows = (await res.json()) as unknown[];
        if (cancelled || !Array.isArray(rows)) return;
        setTickers((prev) => {
          const next = { ...prev };
          for (const r of rows) {
            const t = parseRestTicker(r);
            if (t) next[t.symbol] = t;
          }
          return next;
        });
        setUpdatedAt(Date.now());
        setFresh(true);
      } catch {
        setStatus('snapshot');
        await applyServerSnapshot();
      }
    };
    void loadRest();
    return () => {
      cancelled = true;
    };
  }, []);

  // 2. Live data: mini tickers for all pairs + trades (WebSocket) and a polled 100-level book for the selected pair
  useEffect(() => {
    setBook(null);
    setTrades([]);
    if (!binanceAllowed()) return undefined;

    let closed = false;
    let ws: WebSocket | null = null;
    let retry: ReturnType<typeof setTimeout> | null = null;
    const pendingTickers = new Map<string, TerminalTicker>();
    let pendingTrades: TerminalTrade[] = [];
    const sel = selectedSymbol.toLowerCase();

    // Order book: REST snapshot of 100 levels (richer than the 20-level stream, enough for the depth chart and slippage)
    const loadDepth = async () => {
      if (closed || (typeof document !== 'undefined' && document.hidden)) return;
      try {
        const r = await fetch(`${BINANCE_REST}/depth?symbol=${selectedSymbol}&limit=${DEPTH_LEVELS}`);
        if (!r.ok) return;
        const d = await r.json();
        if (closed) return;
        const b = buildBookFromDepth(d, usdVndRef.current, DEPTH_LEVELS);
        if (b) setBook(b);
      } catch {
        // keep the last book; caller falls back to the synthetic one if none ever arrived
      }
    };
    void loadDepth();
    const depthTimer = setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      void loadDepth();
    }, DEPTH_POLL_MS);

    // Recent trades warm-up so the tape is never empty while the socket connects
    void fetch(`${BINANCE_REST}/aggTrades?symbol=${selectedSymbol}&limit=${MAX_TRADES}`)
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null)
      .then((t) => {
      if (closed) return;
      if (Array.isArray(t)) {
        const list = (t as unknown[])
          .map((x) => parseAggTrade(x, usdVndRef.current))
          .filter((x): x is TerminalTrade => Boolean(x))
          .reverse();
        setTrades(list.slice(0, MAX_TRADES));
      }
    });

    const flush = () => {
      if (closed || (typeof document !== 'undefined' && document.hidden)) return;
      if (pendingTickers.size > 0) {
        const batch = new Map(pendingTickers);
        pendingTickers.clear();
        setTickers((prev) => {
          const next = { ...prev };
          batch.forEach((v, k) => {
            next[k] = v;
          });
          return next;
        });
        setUpdatedAt(Date.now());
        setFresh(true);
      }
      if (pendingTrades.length > 0) {
        const fresh = pendingTrades;
        pendingTrades = [];
        setTrades((prev) => [...fresh.reverse(), ...prev].slice(0, MAX_TRADES));
      }
    };
    const timer = setInterval(flush, FLUSH_MS);

    const connect = () => {
      if (closed) return;
      const streams = [
        ...CRYPTO_EXCHANGE_PAIRS.map((p) => `${p.symbol.toLowerCase()}@miniTicker`),
        `${sel}@aggTrade`,
      ].join('/');
      try {
        ws = new WebSocket(`${BINANCE_WS}?streams=${streams}`);
      } catch {
        setStatus('snapshot');
        return;
      }
      ws.onopen = () => setStatus('live');
      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(String(event.data)) as { stream?: string; data?: unknown };
          const stream = msg.stream || '';
          if (stream.endsWith('@miniTicker')) {
            const t = parseMiniTicker(msg.data);
            if (t) pendingTickers.set(t.symbol, t);
          } else if (stream.endsWith('@aggTrade')) {
            const tr = parseAggTrade(msg.data, usdVndRef.current);
            if (tr) pendingTrades.push(tr);
            if (pendingTrades.length > MAX_TRADES) pendingTrades = pendingTrades.slice(-MAX_TRADES);
          }
        } catch {
          // ignore malformed frames
        }
      };
      ws.onerror = () => setStatus('snapshot');
      ws.onclose = () => {
        if (closed) return;
        setStatus('snapshot');
        retry = setTimeout(connect, 5000);
      };
    };
    connect();

    return () => {
      closed = true;
      clearInterval(timer);
      clearInterval(depthTimer);
      if (retry) clearTimeout(retry);
      try {
        ws?.close();
      } catch {
        // ignore
      }
    };
  }, [selectedSymbol]);

  return { tickers, usdVnd, book, trades, status, updatedAt, fresh: fresh && rateFresh };
}
