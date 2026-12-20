/**
 * Dữ liệu Bitcoin thật cho trang Mô phỏng Blockchain, lấy qua máy chủ
 * VNEconomics (/api/market_feed.php?feed=btc_live, nguồn mempool.space, đệm 90 giây).
 */
import { useEffect, useState } from 'react';
import { HALVING_INTERVAL } from './blockchainSimService.ts';

export interface BtcLiveBlock {
  height: number;
  hash: string;
  prev: string;
  merkleRoot: string;
  time: number;
  txCount: number;
  size: number;
  weight: number;
  nonce: number;
  difficulty: number;
  pool: string;
  reward: number | null;
  fees: number | null;
  medianFee: number | null;
}

export interface BtcNetwork {
  fastest: number | null;
  halfHour: number | null;
  hour: number | null;
  economy: number | null;
  height: number | null;
  mempoolTx: number | null;
  mempoolVsize: number | null;
  hashrate: number | null;
  difficulty: number | null;
  retargetPct: number | null;
  retargetProgress: number | null;
  retargetBlocks: number | null;
  retargetAt: number | null;
  avgBlockSec: number | null;
}

export interface BtcLive {
  blocks: BtcLiveBlock[];
  btc: BtcNetwork | null;
  updatedAt: string;
  live: boolean;
}

const KEY = 'vne_btc_live_v1';
const REFRESH_MS = 60_000;

function readCache(): BtcLive | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { at: number; data: BtcLive };
    if (parsed?.data && Date.now() - parsed.at < 6 * 3600_000) return parsed.data;
  } catch {
    // bỏ qua lỗi bộ nhớ
  }
  return null;
}

function usable(d: BtcLive | null | undefined): d is BtcLive {
  return Boolean(d && (Array.isArray(d.blocks) && d.blocks.length > 0 || d.btc));
}

export function useBitcoinLive(): { data: BtcLive | null; loading: boolean; error: boolean } {
  const [data, setData] = useState<BtcLive | null>(() => readCache());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const res = await fetch('/api/market_feed.php?feed=btc_live');
        if (!res.ok) throw new Error(String(res.status));
        const json = (await res.json()) as { ok?: boolean; data?: BtcLive };
        if (!alive) return;
        if (json?.ok && usable(json.data)) {
          setData(json.data);
          setError(false);
          try {
            localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), data: json.data }));
          } catch {
            // bỏ qua lỗi hết dung lượng
          }
        } else {
          setError(true);
        }
      } catch {
        if (alive) setError(true);
      } finally {
        if (alive) setLoading(false);
      }
    };
    load();
    const t = window.setInterval(() => {
      if (document.visibilityState === 'visible') load();
    }, REFRESH_MS);
    return () => {
      alive = false;
      window.clearInterval(t);
    };
  }, []);

  return { data, loading, error };
}

/**
 * Độ cao khối hiện tại: lấy từ dữ liệu thật, nếu chưa có thì ước tính từ
 * ngày halving 20/4/2024 (khối 840.000) với nhịp 10 phút mỗi khối.
 */
export function currentHeight(data: BtcLive | null, now = Date.now()): { height: number; estimated: boolean } {
  const real = data?.blocks?.[0]?.height ?? data?.btc?.height ?? null;
  if (real && real > 0) return { height: real, estimated: false };
  const halving4 = Date.UTC(2024, 3, 20, 0, 9, 0);
  return { height: 4 * HALVING_INTERVAL + Math.floor((now - halving4) / 600_000), estimated: true };
}
