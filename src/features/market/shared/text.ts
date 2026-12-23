import type { MarketLang } from '../marketPages.ts';

export type { MarketLang };
export type Tri = Record<MarketLang, string>;

export const pickTri = (t: Tri, lang: MarketLang): string => t[lang];

/** Bỏ dấu tiếng Việt cho tên riêng hiện ở trang tiếng Anh và tiếng Trung. */
export const plainLatin = (s: string): string => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
