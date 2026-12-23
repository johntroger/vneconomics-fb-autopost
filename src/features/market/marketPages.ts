/**
 * Danh sách trang thị trường cho menu, thẻ chuyển trang và SEO.
 * Dữ liệu nằm ở api/core/market_pages.json, máy chủ (SSR, sitemap, hồ sơ) đọc cùng tệp đó.
 * Header nạp tệp này ở mọi trang nên không được kéo thêm gì khác vào đây.
 */
import registry from '../../../api/core/market_pages.json' with { type: 'json' };
import type { MarketType } from '../../core/types/index.ts';

export type MarketLang = 'vi' | 'en' | 'zh';

export interface MarketMenuItem {
  type: MarketType;
  path: string;
  aliases?: string[];
  titleVi: string;
  titleEn: string;
  titleZh: string;
  shortVi: string;
  shortEn: string;
  shortZh: string;
  descVi: string;
  descEn: string;
  descZh: string;
  sourceLabel: string;
  accentColor: string;
}

export interface MarketMenuGroup {
  id: string;
  titleVi: string;
  titleEn: string;
  titleZh: string;
  types: MarketType[];
}

export const MARKET_MENU_ITEMS = registry.pages as MarketMenuItem[];

/** Các cột của menu Thị trường ('overview' nằm riêng ở hàng đầu menu). */
export const MARKET_MENU_GROUPS = registry.groups as MarketMenuGroup[];

/** Phần đầu của đường dẫn mọi trang thị trường, không dùng được làm tên hồ sơ. */
export const MARKET_ROOT_SLUGS = [
  ...new Set(MARKET_MENU_ITEMS.flatMap((m) => [m.path, ...(m.aliases || [])]).map((p) => p.split('/')[1])),
];

export function getMarketMenuGroups(): Array<MarketMenuGroup & { items: MarketMenuItem[] }> {
  return MARKET_MENU_GROUPS.map((g) => ({
    ...g,
    items: g.types
      .map((type) => MARKET_MENU_ITEMS.find((m) => m.type === type))
      .filter((m): m is MarketMenuItem => Boolean(m)),
  }));
}

export const marketPage = (type: MarketType): MarketMenuItem => MARKET_MENU_ITEMS.find((m) => m.type === type) || MARKET_MENU_ITEMS[0];

/** Tiêu đề, tên ngắn hoặc mô tả của một trang theo ngôn ngữ đang xem. */
export function marketText(item: MarketMenuItem, field: 'title' | 'short' | 'desc', lang: MarketLang): string {
  return item[`${field}${lang === 'zh' ? 'Zh' : lang === 'en' ? 'En' : 'Vi'}` as const];
}
