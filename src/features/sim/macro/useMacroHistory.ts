/**
 * Tải chuỗi giá cuối tháng cho Phòng Định lượng & Danh mục Vĩ mô:
 * /api/market_feed.php?feed=macro_lab (máy chủ đệm 12 giờ). Trình duyệt giữ bản gần nhất 3 ngày.
 * Chưa có dữ liệu thì dùng bảng giá cuối năm (levelsFromFallback) để mọi mô hình vẫn chạy.
 */
import { useEffect, useMemo, useState } from 'react';
import { levelsFromFallback, levelsFromFeed, type AssetLevels, type MacroLabFeed } from './macroData.ts';

const KEY = 'vne_macro_lab_feed_v2';
const MAX_AGE = 3 * 24 * 3600_000;

function readCache(): MacroLabFeed | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { at: number; data: MacroLabFeed };
    if (parsed?.data && Date.now() - parsed.at < MAX_AGE) return parsed.data;
  } catch {
    // bỏ qua lỗi bộ nhớ
  }
  return null;
}

export interface MacroHistory {
  levels: AssetLevels;
  feed: MacroLabFeed | null;
  loading: boolean;
  /** true khi đang dùng dữ liệu tháng thật từ máy chủ. */
  live: boolean;
}

export function useMacroHistory(liveDepositRate?: number): MacroHistory {
  const [feed, setFeed] = useState<MacroLabFeed | null>(() => readCache());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await fetch('/api/market_feed.php?feed=macro_lab');
        if (!res.ok) throw new Error(String(res.status));
        const json = (await res.json()) as { ok?: boolean; data?: MacroLabFeed };
        if (!alive) return;
        if (json?.ok && json.data && levelsFromFeed(json.data)) {
          setFeed(json.data);
          try {
            localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), data: json.data }));
          } catch {
            // bỏ qua lỗi hết dung lượng
          }
        }
      } catch {
        // giữ bản đệm hoặc dữ liệu năm
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  return useMemo(() => {
    const monthly = levelsFromFeed(feed, liveDepositRate);
    return { levels: monthly ?? levelsFromFallback(), feed, loading, live: Boolean(monthly) };
  }, [feed, loading, liveDepositRate]);
}
