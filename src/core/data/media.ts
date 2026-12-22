export const VNECONOMICS_LOGO_FALLBACK = '/logo-vneconomics.png';

export function resolveMediaUrl(urlOrPath?: string | null): string | undefined {
  if (!urlOrPath) return undefined;
  if (urlOrPath.startsWith('http://') || urlOrPath.startsWith('https://')) {
    return urlOrPath;
  }
  const normalized = urlOrPath.startsWith('/') ? urlOrPath : `/${urlOrPath}`;
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1') {
      return `https://vneconomics.com${normalized}`;
    }
  }
  return normalized;
}

export function resolveCoverOrLogo(coverImage?: string | null): {
  src: string;
  isFallbackLogo: boolean;
} {
  const resolved = resolveMediaUrl(coverImage);
  if (resolved) {
    return { src: resolved, isFallbackLogo: false };
  }
  return { src: VNECONOMICS_LOGO_FALLBACK, isFallbackLogo: true };
}

export function handleCoverImageError(e: { currentTarget: HTMLImageElement }) {
  if (e.currentTarget.dataset.fallbackApplied === '1') return;
  e.currentTarget.dataset.fallbackApplied = '1';
  e.currentTarget.removeAttribute('srcset'); // còn srcset thì trình duyệt bỏ qua src
  e.currentTarget.src = VNECONOMICS_LOGO_FALLBACK;
  e.currentTarget.className = 'w-full h-full object-contain p-5';
}

const COVER_WIDTHS = [400, 800, 1200];

/**
 * Thuộc tính ảnh nhiều kích cỡ cho thẻ <img>, trình duyệt tự chọn bản vừa với `sizes`.
 * Ảnh ngoài kho của trang (Wikimedia, YouTube...) và ảnh nhỏ sẵn của WordPress giữ nguyên.
 * `priority` dành cho đúng một ảnh lớn đầu trang.
 */
export function coverImageProps(src: string | undefined, sizes: string, priority = false) {
  const loading = priority ? ({ fetchpriority: 'high' } as object) : ({ loading: 'lazy' } as const);
  const m = src?.match(/^(https:\/\/vneconomics\.com)?(\/(?:wp-content\/uploads|book-covers)\/.+\.(?:webp|jpe?g|png))$/i);
  if (!src || !m || /-\d+x\d+\.\w+$/.test(m[2])) return { src, ...loading };
  const path = m[2].replace(/ /g, '%20').replace(/,/g, '%2C');
  const srcSet = COVER_WIDTHS.map((w) => `${m[1] ?? ''}/img/w${w}${path} ${w}w`).join(', ');
  return { sizes, srcSet, src, ...loading };
}
