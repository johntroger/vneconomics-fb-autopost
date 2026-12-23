import { useCallback, useEffect, useState } from 'react';
import { getFeed, readStored } from './feedCache.ts';

interface FeedOptions {
  /** bản mới tải trong khoảng này thì dùng lại, không gọi máy chủ */
  ttlMs?: number;
  /** làm mới khi tab đang mở, 0 = không tự làm mới */
  pollMs?: number;
}

export interface FeedState<T> {
  data: T | null;
  loading: boolean;
  failed: boolean;
  refresh: () => void;
}

const WEEK = 7 * 24 * 3600_000;
const hasRows = (d: unknown): boolean => {
  const x = d as { items?: unknown[]; points?: unknown[] } | null;
  return Boolean(x?.items?.length || x?.points?.length);
};

/** Đọc một feed: hiện ngay bản đã lưu, tải bản mới phía sau. query null = chưa cần tải. */
export function useFeed<T>(query: string | null, { ttlMs = 5 * 60_000, pollMs = 0 }: FeedOptions = {}): FeedState<T> {
  const read = (q: string | null) => (q ? readStored<T>(`vne_feed_${q}`, WEEK, hasRows) : null);
  const [state, setState] = useState<{ query: string | null; data: T | null; loading: boolean; failed: boolean }>(() => ({ query, data: read(query), loading: Boolean(query), failed: false }));

  const load = useCallback(async (q: string, force: boolean, alive: () => boolean) => {
    const d = await getFeed<T>(q, `vne_feed_${q}`, ttlMs, hasRows, force);
    if (alive()) setState((prev) => ({ query: q, data: d ?? (prev.query === q ? prev.data : null), loading: false, failed: !d }));
  }, [ttlMs]);

  useEffect(() => {
    if (!query) return;
    let on = true;
    const alive = () => on;
    setState({ query, data: read(query), loading: true, failed: false });
    void load(query, false, alive);
    const id = pollMs ? window.setInterval(() => document.visibilityState === 'visible' && void load(query, false, alive), pollMs) : 0;
    return () => {
      on = false;
      window.clearInterval(id);
    };
  }, [query, pollMs, load]);

  const refresh = useCallback(() => {
    if (!query) return;
    setState((prev) => ({ ...prev, loading: true }));
    void load(query, true, () => true);
  }, [query, load]);

  // Vừa đổi query: không trả dữ liệu của query cũ trong lần vẽ đầu
  return state.query === query ? { data: state.data, loading: state.loading, failed: state.failed, refresh } : { data: read(query), loading: Boolean(query), failed: false, refresh };
}
