import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export const GA_MEASUREMENT_ID = 'G-F65VC9GEPW';

/** Thời gian tối đa chờ trang lazy-load cập nhật <title> trước khi gửi page_view. */
const TITLE_SETTLE_MAX_MS = 800;
/** Khoảng lặng sau lần đổi title cuối (useSEO có thể đặt title nhiều lần khi tải dữ liệu). */
const TITLE_SETTLE_QUIET_MS = 120;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

function sendPageView(): void {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  window.gtag('event', 'page_view', {
    page_title: document.title,
    page_location: window.location.href,
    page_path: window.location.pathname + window.location.search,
  });
}

/**
 * Gửi page_view SAU KHI <title> của trang mới đã được cập nhật.
 * Trang được lazy-load nên tại thời điểm route đổi, document.title vẫn là của trang cũ;
 * gửi ngay sẽ khiến Google Analytics ghi sai tiêu đề.
 * (index.html cấu hình send_page_view:false để component này là nơi duy nhất gửi page_view.)
 */
export const GoogleAnalytics: React.FC = () => {
  const location = useLocation();

  useEffect(() => {
    if (typeof document === 'undefined') return;

    const titleEl = document.querySelector('title');
    const titleAtRouteChange = document.title;
    let sent = false;
    let quietTimer: ReturnType<typeof setTimeout> | undefined;
    let observer: MutationObserver | undefined;

    const flush = () => {
      if (sent) return;
      sent = true;
      observer?.disconnect();
      if (quietTimer) clearTimeout(quietTimer);
      clearTimeout(maxTimer);
      sendPageView();
    };

    const maxTimer = setTimeout(flush, TITLE_SETTLE_MAX_MS);

    if (titleEl && typeof MutationObserver !== 'undefined') {
      observer = new MutationObserver(() => {
        if (document.title === titleAtRouteChange) return;
        if (quietTimer) clearTimeout(quietTimer);
        quietTimer = setTimeout(flush, TITLE_SETTLE_QUIET_MS);
      });
      observer.observe(titleEl, { childList: true, characterData: true, subtree: true });
    }

    return () => {
      sent = true;
      observer?.disconnect();
      if (quietTimer) clearTimeout(quietTimer);
      clearTimeout(maxTimer);
    };
  }, [location.pathname, location.search]);

  return null;
};
