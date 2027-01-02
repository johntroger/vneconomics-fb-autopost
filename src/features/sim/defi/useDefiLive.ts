/**
 * Dữ liệu thật cho Phòng Thí nghiệm DeFi:
 * - Giá BTC, ETH, ADA: Binance (WebSocket, dự phòng gói thị trường).
 * - Lợi suất bể thật và bể LP: DefiLlama Yields (?feed=defi_yields).
 * - Phí gas Ethereum: nút RPC công khai (?feed=onchain_network).
 * - Tổng TVL và giao thức lớn: gói thị trường (DefiLlama).
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { fetchMarketBundle, getCachedMarketBundle, subscribeBinanceRealtime, type MarketBundle } from '../../market/marketFeedService.ts';
import { fetchDefiYields, fetchOnchainNetwork, getCachedDefiYields, getCachedOnchainNetwork } from '../../market/defi/defiService.ts';
import type { DefiYields, OnchainNetwork, YieldPool } from '../../market/defi/defiModel.ts';

/** Giá dự phòng khi chưa tải được dữ liệu (để mô phỏng vẫn chạy; đồng bộ mặt bằng 01/2027). */
export const FALLBACK_PRICES = { BTC: 47_160, ETH: 1_528, ADA: 0.118 } as const;
export const FALLBACK_GWEI = 0.5;

export interface DefiLive {
  prices: { BTC: number; ETH: number; ADA: number };
  changes: { BTC: number | null; ETH: number | null; ADA: number | null };
  pricesLive: boolean;
  wsLive: boolean;
  totalTvlUsd: number;
  topProtocols: MarketBundle['defi']['topProtocols'];
  yields: DefiYields | null;
  network: OnchainNetwork | null;
  /** Gwei tiêu chuẩn hiện tại (hoặc mặc định). */
  gwei: number;
  gasLive: boolean;
  refreshNetwork: () => void;
}

export function useDefiLive(): DefiLive {
  const [bundle, setBundle] = useState<MarketBundle>(() => getCachedMarketBundle());
  const [wsLive, setWsLive] = useState(false);
  const [yields, setYields] = useState<DefiYields | null>(() => getCachedDefiYields());
  const [network, setNetwork] = useState<OnchainNetwork | null>(() => getCachedOnchainNetwork());

  useEffect(() => {
    let alive = true;
    void fetchMarketBundle(false).then((next) => alive && setBundle(next));
    void fetchDefiYields().then((y) => alive && y && setYields(y));
    void fetchOnchainNetwork().then((n) => alive && n && setNetwork(n));
    const unsub = subscribeBinanceRealtime(['BTCUSDT', 'ETHUSDT', 'ADAUSDT'], (sym, price, pct) => {
      if (!alive) return;
      setWsLive(true);
      setBundle((prev) => ({
        ...prev,
        crypto: {
          ...prev.crypto,
          tickers: {
            ...prev.crypto.tickers,
            [sym]: {
              ...(prev.crypto.tickers[sym] || { symbol: sym, high24h: price, low24h: price, quoteVolume: 0 }),
              symbol: sym,
              price,
              changePercent24h: pct,
            },
          },
        },
      }));
    });
    return () => {
      alive = false;
      unsub();
    };
  }, []);

  const refreshNetwork = useCallback(() => {
    void fetchOnchainNetwork().then((n) => n && setNetwork(n));
  }, []);

  return useMemo(() => {
    const t = bundle.crypto.tickers;
    const px = (s: string, fb: number) => (t[s]?.price && t[s].price > 0 ? t[s].price : fb);
    const ch = (s: string) => (Number.isFinite(t[s]?.changePercent24h) ? t[s].changePercent24h : null);
    const eth = network?.eth;
    const gwei = eth?.standardGwei && eth.standardGwei > 0 ? eth.standardGwei : FALLBACK_GWEI;
    return {
      prices: { BTC: px('BTCUSDT', FALLBACK_PRICES.BTC), ETH: px('ETHUSDT', FALLBACK_PRICES.ETH), ADA: px('ADAUSDT', FALLBACK_PRICES.ADA) },
      changes: { BTC: ch('BTCUSDT'), ETH: ch('ETHUSDT'), ADA: ch('ADAUSDT') },
      pricesLive: Boolean(t.ETHUSDT?.price),
      wsLive,
      totalTvlUsd: bundle.defi.totalDefiTvlUsd || 0,
      topProtocols: bundle.defi.topProtocols || [],
      yields,
      network,
      gwei,
      gasLive: Boolean(eth?.standardGwei),
      refreshNetwork,
    };
  }, [bundle, wsLive, yields, network, refreshNetwork]);
}

/* ───────────── Chọn bể thật từ DefiLlama ───────────── */

const norm = (s: string) => s.toUpperCase().replace(/^W/, '');

/** Bể LP ETH/USDC hoặc BTC/USDC thật có khối lượng 24h (để nạp số liệu thật vào bài LP). */
export function pickLpPools(y: DefiYields | null, asset: 'ETH' | 'BTC'): YieldPool[] {
  if (!y?.lp?.length) return [];
  return y.lp.filter((p) => {
    const parts = p.symbol.toUpperCase().split('-').map(norm);
    const hit = asset === 'ETH' ? parts.includes('ETH') : parts.some((x) => x === 'BTC' || x === 'CBBTC');
    return hit && (p.apyBase ?? 0) > 0;
  });
}

/** Bể cho vay stablecoin của Aave/Compound/Spark/Morpho (lợi suất gửi thật). */
export function pickLendingPools(y: DefiYields | null, limit = 6): YieldPool[] {
  if (!y?.stable?.length) return [];
  const lenders = /aave|compound|spark|morpho|fluid|euler|kamino/i;
  return y.stable.filter((p) => lenders.test(p.project) && /^(USDC|USDT|DAI|USDS|PYUSD|USDE)$/i.test(p.symbol)).slice(0, limit);
}

/** Bể staking/tài sản đơn lẻ lớn (Lido, Rocket Pool, Aave WETH…). */
export function pickSinglePools(y: DefiYields | null, limit = 6): YieldPool[] {
  return (y?.single ?? []).slice(0, limit);
}

/** Phí bậc (fee tier) từ poolMeta của DefiLlama, ví dụ "0.05%" → 0.05. */
export function feeTierFromMeta(meta: string): number | null {
  const m = /(\d+(?:\.\d+)?)\s*%/.exec(meta || '');
  if (!m) return null;
  const v = Number(m[1]);
  return v > 0 && v <= 1 ? v : null;
}

export function projectLabel(project: string): string {
  return project
    .split('-')
    .map((w) => (w.length <= 3 && /^v\d$/i.test(w) ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(' ');
}
