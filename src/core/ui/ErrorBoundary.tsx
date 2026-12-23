import { Component, type ErrorInfo, type ReactNode } from 'react';
import { getLanguage, tx, withLocalePrefix } from '../i18n/i18nService.ts';
import { reportError } from '../utils/errorReporter.ts';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

const RELOAD_STORAGE_KEY = 'vne_chunk_reload_at';
const RELOAD_COOLDOWN_MS = 15_000;

function isChunkLoadError(error: Error): boolean {
  const msg = `${error.name} ${error.message}`.toLowerCase();
  return (
    msg.includes('chunkloaderror') ||
    msg.includes('loading chunk') ||
    msg.includes('failed to fetch dynamically imported module') ||
    msg.includes('importing a module script failed') ||
    msg.includes('unable to preload css')
  );
}

export function triggerSafeReloadOnce(): boolean {
  try {
    const now = Date.now();
    const last = Number(sessionStorage.getItem(RELOAD_STORAGE_KEY) || '0');
    if (now - last < RELOAD_COOLDOWN_MS) {
      return false;
    }
    sessionStorage.setItem(RELOAD_STORAGE_KEY, String(now));
    window.location.reload();
    return true;
  } catch {
    return false;
  }
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'Unknown rendering error',
    };
  }

  public componentDidCatch(error: Error, _info: ErrorInfo): void {
    if (isChunkLoadError(error)) {
      triggerSafeReloadOnce();
      return;
    }
    reportError(error);
  }

  private handleReload = (): void => {
    try {
      sessionStorage.removeItem(RELOAD_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
    window.location.reload();
  };

  public render(): ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const homeHref = withLocalePrefix('/', getLanguage());

    return (
      <div className="mx-auto my-12 max-w-xl rounded-2xl border border-ink-200 bg-paper-50 p-8 text-center shadow-sm dark:border-ink-800 dark:bg-ink-900">
        <p className="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
          {tx({
            vi: 'VNEconomics · Phục hồi hiển thị',
            en: 'VNEconomics · Display Recovery',
            zh: 'VNEconomics · 页面显示恢复',
          })}
        </p>
        <h1 className="mt-2 text-xl font-bold text-ink-900 dark:text-paper-100">
          {tx({
            vi: 'Trang vừa được cập nhật phiên bản mới',
            en: 'A new version of the platform is available',
            zh: '平台已发布最新版本更新',
          })}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-600 dark:text-ink-300">
          {tx({
            vi: 'Trình duyệt chưa tải kịp tài nguyên mới nhất hoặc kết nối vừa bị gián đoạn. Nhấn nút bên dưới để tải lại phiên bản ổn định.',
            en: 'Your browser has not loaded the latest assets yet or the connection was briefly interrupted. Click below to reload cleanly.',
            zh: '您的浏览器尚未加载最新静态资源或网络连接短暂中断。请点击下方按钮重新加载稳定版本。',
          })}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={this.handleReload}
            className="rounded-lg bg-ink-900 px-5 py-2.5 text-sm font-semibold text-paper-100 transition hover:bg-ink-800 dark:bg-paper-100 dark:text-ink-950 dark:hover:bg-paper-200"
          >
            {tx({ vi: 'Tải lại trang', en: 'Reload Page', zh: '重新加载页面' })}
          </button>
          <a
            href={homeHref}
            className="rounded-lg border border-ink-300 px-5 py-2.5 text-sm font-medium text-ink-800 transition hover:bg-paper-200 dark:border-ink-700 dark:text-paper-200 dark:hover:bg-ink-800"
          >
            {tx({ vi: 'Về trang chủ', en: 'Back to Home', zh: '返回首页' })}
          </a>
        </div>
      </div>
    );
  }
}
