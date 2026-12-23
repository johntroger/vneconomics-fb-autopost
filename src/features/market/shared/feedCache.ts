/** Gọi /api/market_feed.php có đệm trong bộ nhớ và localStorage, dùng chung cho các trang thị trường. */
const memo = new Map<string, { at: number; data: unknown }>();

/** Bản đã lưu còn trong hạn và dùng được, không gọi mạng. */
export function readStored<T>(key: string, ttl: number, usable: (d: T) => boolean): T | null {
  const hit = memo.get(key);
  if (hit && Date.now() - hit.at < ttl && usable(hit.data as T)) return hit.data as T;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { at: number; data: T };
    if (parsed?.at && Date.now() - parsed.at < ttl && usable(parsed.data)) {
      memo.set(key, parsed);
      return parsed.data;
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

function store(key: string, data: unknown): void {
  const entry = { at: Date.now(), data };
  memo.set(key, entry);
  try {
    localStorage.setItem(key, JSON.stringify(entry));
  } catch {
    // Ignore quota errors
  }
}

/** query là phần sau dấu ?, ví dụ 'feed=silver_vn'. Trả null khi máy chủ lỗi hoặc dữ liệu không dùng được. */
export async function getFeed<T>(query: string, key: string, ttl: number, usable: (d: T) => boolean, force = false): Promise<T | null> {
  if (!force) {
    const hit = readStored<T>(key, ttl, usable);
    if (hit) return hit;
  }
  try {
    const res = await fetch(`/api/market_feed.php?${query}`);
    if (!res.ok) return null;
    const json = (await res.json()) as { ok?: boolean; data?: T };
    if (!json?.ok || !json.data || !usable(json.data)) return null;
    store(key, json.data);
    return json.data;
  } catch {
    return null;
  }
}
