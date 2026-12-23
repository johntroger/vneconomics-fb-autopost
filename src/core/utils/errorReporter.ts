/**
 * Gửi lỗi trình duyệt về /api/client_error.php để biết trang nào hỏng với khách.
 * Chỉ gửi thông điệp lỗi, vị trí trong mã và đường dẫn trang; không gửi dữ liệu người dùng.
 */

const MAX_PER_PAGE_LOAD = 5;
// Mất mạng, người dùng đóng hộp đăng nhập, hoặc tiện ích trình duyệt: không phải lỗi của trang
const IGNORED =
  /script error|resizeobserver|failed to fetch|load failed|networkerror|network error|aborterror|aborted|timeouterror|auth\/|user rejected|extension:\/\/|dynamically imported module|importing a module script|unable to preload css/i;

const isProd = Boolean((import.meta as unknown as { env?: { PROD?: boolean } }).env?.PROD);
const sent = new Set<string>();

export function describeError(error: unknown, origin: string): { message: string; where: string } | null {
  if (!(error instanceof Error)) return null;
  const message = `${error.name}: ${error.message}`;
  const frame = (error.stack || '').split('\n').find((line) => line.includes(`${origin}/`));
  // Không có khung nào thuộc trang này thì lỗi đến từ mã chèn bên ngoài
  if (!frame || IGNORED.test(message) || /extension:\/\//.test(error.stack || '')) return null;
  const where = frame.slice(frame.indexOf(`${origin}/`) + origin.length).replace(/[)\s].*$/, '');
  return { message: message.slice(0, 300), where: where.slice(0, 200) };
}

export function reportError(error: unknown): void {
  try {
    if (!isProd) return;
    const info = describeError(error, window.location.origin);
    if (!info) return;
    const key = info.message + info.where;
    if (sent.has(key) || sent.size >= MAX_PER_PAGE_LOAD) return;
    sent.add(key);
    void fetch('/api/client_error.php', {
      method: 'POST',
      keepalive: true,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...info, path: window.location.pathname }),
    }).catch(() => undefined);
  } catch {
    // Báo lỗi không được phép làm hỏng thêm trang
  }
}

export function installErrorReporter(): void {
  window.addEventListener('error', (event) => reportError(event.error));
  window.addEventListener('unhandledrejection', (event) => reportError(event.reason));
}
