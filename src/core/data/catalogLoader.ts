import { getLanguage, type SupportedLanguage } from '../i18n/i18nService.ts';
import type { CatalogBundle } from './catalogTypes.ts';

// Bản EN/ZH chỉ tải khi người đọc chọn ngôn ngữ đó. Tệp này nằm trong gói tải chung
// nên KHÔNG được import tĩnh bất kỳ phần nào của catalog.json.
export const CATALOG_EN_LOADED_EVENT = 'vne:catalog-en-loaded';
export const CATALOG_ZH_LOADED_EVENT = 'vne:catalog-zh-loaded';
let cachedCatalogEn: CatalogBundle | null = null;
let loadingCatalogEnPromise: Promise<void> | null = null;
let cachedCatalogZh: CatalogBundle | null = null;
let loadingCatalogZhPromise: Promise<void> | null = null;

export function ensureEnglishCatalogLoaded(): Promise<void> {
  if (cachedCatalogEn) return Promise.resolve();
  if (!loadingCatalogEnPromise) {
    loadingCatalogEnPromise = import('../../data/catalog.en.json')
      .then((mod) => {
        cachedCatalogEn = (mod.default || mod) as unknown as CatalogBundle;
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent(CATALOG_EN_LOADED_EVENT));
        }
      })
      .catch(() => {
        loadingCatalogEnPromise = null;
      });
  }
  return loadingCatalogEnPromise;
}

export function ensureChineseCatalogLoaded(): Promise<void> {
  if (cachedCatalogZh) return Promise.resolve();
  if (!loadingCatalogZhPromise) {
    loadingCatalogZhPromise = import('../../data/catalog.zh.json')
      .then((mod) => {
        cachedCatalogZh = (mod.default || mod) as unknown as CatalogBundle;
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent(CATALOG_ZH_LOADED_EVENT));
        }
      })
      .catch(() => {
        loadingCatalogZhPromise = null;
      });
  }
  return loadingCatalogZhPromise;
}

/** Phần danh mục theo ngôn ngữ đang xem; trong lúc EN/ZH chưa tải xong thì dùng tạm bản tiếng Việt. */
export function localizedSection<K extends keyof CatalogBundle>(
  key: K,
  vietnamese: CatalogBundle[K],
  lang?: SupportedLanguage,
): CatalogBundle[K] {
  const active = lang || getLanguage();
  if (active === 'zh') {
    if (cachedCatalogZh) return cachedCatalogZh[key];
    void ensureChineseCatalogLoaded();
    if (cachedCatalogEn) return cachedCatalogEn[key];
  }
  if (active === 'en') {
    if (cachedCatalogEn) return cachedCatalogEn[key];
    void ensureEnglishCatalogLoaded();
  }
  return vietnamese;
}
