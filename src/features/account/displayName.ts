/**
 * Loại bỏ phần "(email@...)" dài do một số cấu hình OAuth tự gắn vào tên hiển thị.
 */
export function cleanDisplayName(rawName?: string | null, fallback = 'VNEconomics Member'): string {
  const raw = (rawName || '').trim();
  if (!raw) return fallback;
  const stripped = raw.replace(/\s*\([^)]*[-@.][^)]*\)\s*$/, '').trim();
  return stripped || raw;
}
