/**
 * Tải dữ liệu thật cho Phòng Thí nghiệm Marketing: /api/market_feed.php?feed=marketing_lab (thí nghiệm email Hillstrom
 * gộp theo ô). Trình duyệt giữ bản gần nhất 7 ngày. Khi chưa tải được, dùng bộ 64.000 khách mô phỏng có gắn nhãn.
 */
import { useEffect, useMemo, useState } from 'react';
import { hillFromFeed, syntheticHillstrom, type HillData, type MarketingLabFeed } from './mkData.ts';

const KEY = 'vne_marketing_lab_feed_v1';
const MAX_AGE = 7 * 24 * 3600_000;

function readCache(): MarketingLabFeed | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { at: number; data: MarketingLabFeed };
    if (parsed?.data && Date.now() - parsed.at < MAX_AGE) return parsed.data;
  } catch {
    // bỏ qua lỗi bộ nhớ
  }
  return null;
}

export interface MarketingLabState {
  hill: HillData;
  loading: boolean;
  updatedAt?: string;
}

let syntheticCache: HillData | null = null;

export function useMarketingLab(): MarketingLabState {
  const [feed, setFeed] = useState<MarketingLabFeed | null>(() => readCache());
  const [loading, setLoading] = useState(() => !feed);

  useEffect(() => {
    if (feed?.hillstrom?.cells?.length) {
      setLoading(false);
      return;
    }
    let alive = true;
    (async () => {
      try {
        const res = await fetch('/api/market_feed.php?feed=marketing_lab');
        if (!res.ok) throw new Error(String(res.status));
        const json = (await res.json()) as { ok?: boolean; data?: MarketingLabFeed };
        if (!alive || !json?.ok || !json.data) return;
        setFeed(json.data);
        if (json.data.hillstrom?.cells?.length) {
          try {
            localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), data: json.data }));
          } catch {
            // bỏ qua lỗi hết dung lượng
          }
        }
      } catch {
        // giữ bản đệm hoặc dữ liệu mô phỏng
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return useMemo(() => {
    const hill = hillFromFeed(feed?.hillstrom?.cells) ?? (syntheticCache ??= syntheticHillstrom());
    return { hill, loading, updatedAt: feed?.updatedAt };
  }, [feed, loading]);
}
