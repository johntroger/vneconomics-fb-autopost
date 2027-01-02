/**
 * Luồng dữ liệu thị trường thật cho Phòng Thí nghiệm Tokenomics (/mo-phong/tokenomics/):
 * Đọc /api/market_feed.php?feed=crypto_markets (giá, vốn hóa, FDV, khối lượng 24h, cung lưu hành thật của ARB, HYPE, UNI, APT, ETH, BTC).
 */
import { useEffect, useState } from 'react';

export type TrackedTokenSymbol = 'ARB' | 'HYPE' | 'UNI' | 'APT' | 'ETH' | 'BTC';

export interface LiveTokenMarket {
  symbol: TrackedTokenSymbol;
  name: string;
  price: number;
  ch24h: number | null;
  marketCap: number;
  fdv: number;
  volume24h: number;
  circulating: number;
  maxSupply: number | null;
}

export type TokenomicsLiveMap = Partial<Record<TrackedTokenSymbol, LiveTokenMarket>>;

export interface TokenomicsLiveState {
  live: boolean;
  tokens: TokenomicsLiveMap;
  updatedAt: string | null;
}

const TRACKED = new Set<string>(['ARB', 'HYPE', 'UNI', 'APT', 'ETH', 'BTC']);
const CACHE_KEY = 'vne_tokenomics_live_v1';
const REFRESH_MS = 2 * 60_000;

interface RawCoin {
  symbol?: string;
  name?: string;
  price?: number;
  ch24h?: number | null;
  marketCap?: number;
  fdv?: number;
  volume24h?: number;
  circulating?: number;
  totalSupply?: number | null;
  maxSupply?: number | null;
}

function parseCoins(coins: unknown): TokenomicsLiveMap {
  if (!Array.isArray(coins)) return {};
  const out: TokenomicsLiveMap = {};
  for (const raw of coins as RawCoin[]) {
    const sym = String(raw?.symbol || '').toUpperCase();
    if (!TRACKED.has(sym)) continue;
    const price = Number(raw?.price);
    if (!Number.isFinite(price) || price <= 0) continue;
    const maxS = Number(raw?.maxSupply || raw?.totalSupply || 0);
    const circ = Number(raw?.circulating || 0);
    const mcap = Number(raw?.marketCap || 0);
    const fdv = Number(raw?.fdv || (maxS > 0 ? maxS * price : 0));
    out[sym as TrackedTokenSymbol] = {
      symbol: sym as TrackedTokenSymbol,
      name: String(raw?.name || sym),
      price,
      ch24h: typeof raw?.ch24h === 'number' && Number.isFinite(raw.ch24h) ? raw.ch24h : null,
      marketCap: mcap > 0 ? mcap : circ * price,
      fdv: fdv > 0 ? fdv : mcap,
      volume24h: Number(raw?.volume24h || 0),
      circulating: circ,
      maxSupply: maxS > 0 ? maxS : null,
    };
  }
  return out;
}

export function useTokenomicsLive(): TokenomicsLiveState {
  const [state, setState] = useState<TokenomicsLiveState>(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null') as { at: number; data: TokenomicsLiveState } | null;
      if (raw?.data && Date.now() - raw.at < 6 * 3600_000) return raw.data;
    } catch {
      // ignore storage errors
    }
    return { live: false, tokens: {}, updatedAt: null };
  });

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const res = await fetch('/api/market_feed.php?feed=crypto_markets');
        if (!res.ok) return;
        const json = (await res.json()) as { ok?: boolean; data?: { coins?: unknown; updatedAt?: string } };
        if (!alive || !json?.ok || !json.data) return;
        const tokens = parseCoins(json.data.coins);
        if (Object.keys(tokens).length === 0) return;
        const next: TokenomicsLiveState = {
          live: true,
          tokens,
          updatedAt: json.data.updatedAt || new Date().toISOString(),
        };
        setState(next);
        try {
          localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), data: next }));
        } catch {
          // ignore storage errors
        }
      } catch {
        // keep cached state
      }
    };
    void load();
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') void load();
    }, REFRESH_MS);
    return () => {
      alive = false;
      window.clearInterval(timer);
    };
  }, []);

  return state;
}
