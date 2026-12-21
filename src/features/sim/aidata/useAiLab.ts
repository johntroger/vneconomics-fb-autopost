/**
 * Tải dữ liệu thật cho Phòng Thí nghiệm AI & Dữ liệu: /api/market_feed.php?feed=ai_lab
 * (hồ sơ tín dụng UCI, giá ngày VN-Index và BTC, bảng giá mô hình ngôn ngữ). Trình duyệt giữ bản gần nhất 2 ngày.
 * Phần nào chưa có thì thay bằng dữ liệu tổng hợp để mọi bài vẫn chạy.
 */
import { useEffect, useMemo, useState } from 'react';
import {
  creditFromLines,
  FALLBACK_LLM_PRICES,
  pricesFromFeed,
  seriesFromFeed,
  syntheticCredit,
  syntheticSeries,
  type AiLabFeed,
  type CreditData,
  type DailySeries,
  type LlmPrice,
  type SeriesKey,
} from './aiData.ts';

const KEY = 'vne_ai_lab_feed_v1';
const MAX_AGE = 2 * 24 * 3600_000;

function readCache(): AiLabFeed | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { at: number; data: AiLabFeed };
    if (parsed?.data && Date.now() - parsed.at < MAX_AGE) return parsed.data;
  } catch {
    // bỏ qua lỗi bộ nhớ
  }
  return null;
}

export interface AiLabState {
  credit: CreditData;
  series: Record<SeriesKey, DailySeries>;
  prices: LlmPrice[];
  pricesLive: boolean;
  loading: boolean;
  updatedAt?: string;
}

let syntheticCreditCache: CreditData | null = null;
const syntheticSeriesCache: Partial<Record<SeriesKey, DailySeries>> = {};

export function useAiLab(): AiLabState {
  const [feed, setFeed] = useState<AiLabFeed | null>(() => readCache());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await fetch('/api/market_feed.php?feed=ai_lab');
        if (!res.ok) throw new Error(String(res.status));
        const json = (await res.json()) as { ok?: boolean; data?: AiLabFeed };
        if (!alive || !json?.ok || !json.data) return;
        setFeed(json.data);
        try {
          localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), data: json.data }));
        } catch {
          // bỏ qua lỗi hết dung lượng
        }
      } catch {
        // giữ bản đệm hoặc dữ liệu tổng hợp
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  return useMemo(() => {
    const credit = creditFromLines(feed?.credit?.lines) ?? (syntheticCreditCache ??= syntheticCredit());
    const s = (k: SeriesKey): DailySeries => seriesFromFeed(feed?.series?.[k]) ?? (syntheticSeriesCache[k] ??= syntheticSeries(k));
    const live = pricesFromFeed(feed?.llm?.models);
    return {
      credit,
      series: { vnindex: s('vnindex'), btc: s('btc') },
      prices: live ?? FALLBACK_LLM_PRICES,
      pricesLive: Boolean(live),
      loading,
      updatedAt: feed?.updatedAt,
    };
  }, [feed, loading]);
}
