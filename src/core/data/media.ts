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
  e.currentTarget.src = VNECONOMICS_LOGO_FALLBACK;
  e.currentTarget.className = 'w-full h-full object-contain p-5';
}
