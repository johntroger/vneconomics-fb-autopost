import { en } from './locales/en.ts';
import { vi, type LocaleDictionary } from './locales/vi.ts';
import { zh } from './locales/zh.ts';

export type SupportedLanguage = 'vi' | 'en' | 'zh';

export const LANGUAGE_STORAGE_KEY = 'vne_language_preference';
export const DEFAULT_LANGUAGE: SupportedLanguage = 'vi';

const dictionaries: Record<SupportedLanguage, LocaleDictionary> = {
  vi,
  en,
  zh,
};

let currentLanguage: SupportedLanguage = DEFAULT_LANGUAGE;
const listeners = new Set<(lang: SupportedLanguage) => void>();

export function isZhPathname(pathname?: string): boolean {
  const path =
    pathname ?? (typeof window !== 'undefined' ? window.location.pathname || '/' : '/');
  return /^\/zh(\/|$)/i.test(path);
}

export function stripZhPrefix(pathname: string): string {
  const cleaned = pathname.replace(/^\/zh(?=\/|$)/i, '');
  return cleaned === '' ? '/' : cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
}

export function withZhPrefix(pathname: string): string {
  const normalized = pathname.startsWith('/') ? pathname : `/${pathname}`;
  if (isZhPathname(normalized)) return normalized;
  return normalized === '/' ? '/zh/' : `/zh${normalized}`;
}

export function getLanguage(): SupportedLanguage {
  if (typeof window !== 'undefined') {
    if (isZhPathname(window.location.pathname)) {
      return 'zh';
    }
    try {
      const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
      if (saved === 'vi' || saved === 'en') {
        return saved;
      }
    } catch {
      // Ignore storage access restriction
    }
  }
  return currentLanguage === 'zh' ? DEFAULT_LANGUAGE : currentLanguage;
}

export function setLanguage(lang: SupportedLanguage): SupportedLanguage {
  const target: SupportedLanguage = lang === 'en' ? 'en' : lang === 'zh' ? 'zh' : 'vi';
  currentLanguage = target;

  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, target);
    } catch {
      // Ignore
    }
    if (document.documentElement) {
      document.documentElement.lang = target === 'zh' ? 'zh-CN' : target;
    }

    const onZhRoute = isZhPathname(window.location.pathname);
    if (target === 'zh' && !onZhRoute) {
      const nextUrl = `${withZhPrefix(window.location.pathname)}${window.location.search}${window.location.hash}`;
      window.location.assign(nextUrl);
      return target;
    }
    if (target !== 'zh' && onZhRoute) {
      const nextUrl = `${stripZhPrefix(window.location.pathname)}${window.location.search}${window.location.hash}`;
      window.location.assign(nextUrl);
      return target;
    }
  }

  listeners.forEach((fn) => {
    try {
      fn(target);
    } catch {
      // Ignore subscriber errors
    }
  });
  return target;
}

export function toggleLanguage(): SupportedLanguage {
  const cur = getLanguage();
  const next: SupportedLanguage = cur === 'vi' ? 'en' : cur === 'en' ? 'zh' : 'vi';
  return setLanguage(next);
}

export function subscribeLanguage(listener: (lang: SupportedLanguage) => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function resolvePath(obj: unknown, path: string): unknown {
  if (!obj || !path) return undefined;
  let cur: unknown = obj;
  for (const part of path.split('.')) {
    if (cur && typeof cur === 'object' && part in (cur as Record<string, unknown>)) {
      cur = (cur as Record<string, unknown>)[part];
    } else {
      return undefined;
    }
  }
  return cur;
}

export function t(
  key: string,
  params?: Record<string, string | number>,
  fallback?: string,
): string {
  const active = getLanguage();
  let raw = resolvePath(dictionaries[active], key);
  if (raw === undefined && active !== DEFAULT_LANGUAGE) {
    raw = resolvePath(dictionaries[DEFAULT_LANGUAGE], key);
  }
  let text = typeof raw === 'string' ? raw : fallback || key;

  if (params) {
    text = text.replace(/\{(\w+)\}/g, (match, k) => (k in params ? String(params[k]) : match));
  }
  return text;
}

/**
 * Trilingual inline helper for UI components.
 * Uses active language with clean fallback (zh -> en -> vi).
 */
export function tx<T>(variants: { vi: T; en: T; zh?: T }): T {
  const active = getLanguage();
  if (active === 'zh') return variants.zh ?? variants.en ?? variants.vi;
  if (active === 'en') return variants.en ?? variants.vi;
  return variants.vi;
}
