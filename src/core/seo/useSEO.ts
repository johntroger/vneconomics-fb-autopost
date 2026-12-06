import { useEffect } from 'react';
import {
  getLanguage,
  stripLocalePrefix,
  withEnPrefix,
  withLocalePrefix,
  withZhPrefix,
} from '../i18n/i18nService.ts';

interface SEOOptions {
  title: string;
  description: string;
  canonicalPath?: string;
  jsonLd?: Record<string, unknown> | Array<Record<string, unknown>>;
  /** false = bỏ qua (dùng khi component con đã tự đặt SEO, tránh effect của cha ghi đè title con). */
  enabled?: boolean;
}

const SITE_ORIGIN = 'https://vneconomics.com';

function upsertHreflang(hreflang: string, href: string): void {
  const selector = `link[rel="alternate"][hreflang="${hreflang}"]`;
  let el = document.querySelector<HTMLLinkElement>(selector);
  if (!el) {
    el = document.createElement('link');
    el.rel = 'alternate';
    el.hreflang = hreflang;
    document.head.appendChild(el);
  }
  el.href = href;
}

export function useSEO({ title, description, canonicalPath, jsonLd, enabled = true }: SEOOptions) {
  useEffect(() => {
    if (!enabled) return;
    const activeLang = getLanguage();
    document.title = title;

    let metaDesc = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      document.head.appendChild(metaDesc);
    }
    metaDesc.content = description;

    if (canonicalPath) {
      const baseRoute = stripLocalePrefix(canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`);
      const localizedPath = withLocalePrefix(baseRoute, activeLang);

      let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
      if (!canonical) {
        canonical = document.createElement('link');
        canonical.rel = 'canonical';
        document.head.appendChild(canonical);
      }
      canonical.href = `${SITE_ORIGIN}${localizedPath}`;

      upsertHreflang('vi', `${SITE_ORIGIN}${baseRoute}`);
      upsertHreflang('en', `${SITE_ORIGIN}${withEnPrefix(baseRoute)}`);
      upsertHreflang('zh-Hans', `${SITE_ORIGIN}${withZhPrefix(baseRoute)}`);
      upsertHreflang('x-default', `${SITE_ORIGIN}${baseRoute}`);
    }

    const existingLd = document.getElementById('vne-dynamic-jsonld');
    if (existingLd) existingLd.remove();

    if (jsonLd) {
      const script = document.createElement('script');
      script.id = 'vne-dynamic-jsonld';
      script.type = 'application/ld+json';
      script.text = JSON.stringify(jsonLd);
      document.head.appendChild(script);
    }
  }, [title, description, canonicalPath, jsonLd, enabled]);
}
