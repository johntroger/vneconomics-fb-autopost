import { getCourses, getProductBySlug } from '../../core/data/catalogService.ts';
import { tx, type SupportedLanguage } from '../../core/i18n/i18nService.ts';
import { getBookshelfBooks } from '../bookshelf/bookshelfService.ts';
import { getPointsState, getUnlockedItemKeys } from '../game/vneGameService.ts';
import type { BookNftRecord } from '../library/bookNftRegistryService.ts';
import { getMistakeVault, getPracticeHistory, getSrsMap } from '../practice/practiceEngine.ts';
import { getMasteredSlugs } from './accountService.ts';
import {
  normalizeHandle,
  type ProfileCoverTheme,
  type ProfilePublicStats,
} from './publicProfileService.ts';

export interface CoverThemeOption {
  id: ProfileCoverTheme;
  label: string;
  gradientClass: string;
  swatchClass: string;
  accentTextClass: string;
}

export function getProfileCoverThemes(): CoverThemeOption[] {
  return [
    {
      id: 'navy',
      label: tx({ vi: 'Xanh Tài chính', en: 'Financial Navy', zh: '金融深蓝' }),
      gradientClass: 'from-[#0B1220] via-[#1E3A8A] to-[#146EBE]',
      swatchClass: 'bg-gradient-to-br from-[#0B1220] via-[#1E3A8A] to-[#146EBE]',
      accentTextClass: 'text-amber-300',
    },
    {
      id: 'emerald',
      label: tx({ vi: 'Xanh Kinh tế Xanh', en: 'Editorial Emerald', zh: '生态墨绿' }),
      gradientClass: 'from-[#062C28] via-[#0F766E] to-[#059669]',
      swatchClass: 'bg-gradient-to-br from-[#062C28] via-[#0F766E] to-[#059669]',
      accentTextClass: 'text-amber-200',
    },
    {
      id: 'amber',
      label: tx({ vi: 'Hổ phách Học thuật', en: 'Scholar Amber', zh: '学术琥珀' }),
      gradientClass: 'from-[#1F160B] via-[#78350F] to-[#B45309]',
      swatchClass: 'bg-gradient-to-br from-[#1F160B] via-[#78350F] to-[#B45309]',
      accentTextClass: 'text-amber-200',
    },
    {
      id: 'violet',
      label: tx({ vi: 'Tím AI & Web3', en: 'AI & Web3 Violet', zh: 'AI 与 Web3 紫' }),
      gradientClass: 'from-[#130E2E] via-[#3730A3] to-[#6D28D9]',
      swatchClass: 'bg-gradient-to-br from-[#130E2E] via-[#3730A3] to-[#6D28D9]',
      accentTextClass: 'text-sky-200',
    },
  ];
}

export function getCoverThemeConfig(theme?: ProfileCoverTheme | string): CoverThemeOption {
  const list = getProfileCoverThemes();
  return list.find((t) => t.id === theme) || list[0];
}

export type ResolvedResourceCategory = 'book' | 'course' | 'skill' | 'other';

export interface ResolvedUnlockedResource {
  key: string;
  category: ResolvedResourceCategory;
  slug: string;
  title: string;
  subtitle: string;
  href: string;
  coverImage?: string | null;
}

function humanizeSlug(slug: string): string {
  return slug
    .replace(/[-_]+/g, ' ')
    .trim()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export function resolveUnlockedResource(
  key: string,
  lang: SupportedLanguage = 'vi',
): ResolvedUnlockedResource {
  const cleanKey = (key || '').trim();

  if (cleanKey.startsWith('product:')) {
    const slug = cleanKey.slice('product:'.length);
    const prod = getProductBySlug(slug, lang);
    return {
      key: cleanKey,
      category: 'book',
      slug,
      title: prod?.title || humanizeSlug(slug),
      subtitle:
        prod?.category_name ||
        tx({ vi: 'Sách & Ebook', en: 'Book & Ebook', zh: '图书与电子书' }),
      href: `/product/${slug}/`,
      coverImage: prod?.cover_image || null,
    };
  }

  if (cleanKey.startsWith('course:')) {
    const slug = cleanKey.slice('course:'.length);
    const course = getCourses(lang).find((c) => c.slug === slug);
    return {
      key: cleanKey,
      category: 'course',
      slug,
      title: course?.title || humanizeSlug(slug),
      subtitle: tx({ vi: 'Khóa học Học viện', en: 'Academy Course', zh: '学院课程' }),
      href: `/course/${slug}/`,
      coverImage: course?.cover_image || null,
    };
  }

  if (cleanKey.startsWith('skill_') || cleanKey.startsWith('skill:')) {
    const slug = cleanKey.slice(6);
    return {
      key: cleanKey,
      category: 'skill',
      slug,
      title: humanizeSlug(slug),
      subtitle: tx({ vi: 'Sàn AI Skills', en: 'AI Skills Marketplace', zh: 'AI 技能市场' }),
      href: `/ai-skills/${slug}/`,
      coverImage: null,
    };
  }

  return {
    key: cleanKey,
    category: 'other',
    slug: cleanKey,
    title: humanizeSlug(cleanKey),
    subtitle: tx({ vi: 'Tài nguyên đã mở khóa', en: 'Unlocked Resource', zh: '已解锁资源' }),
    href: '/thu-vien-sach/',
    coverImage: null,
  };
}

export function filterOwnerBookNfts(
  allNfts: BookNftRecord[],
  opts: { handles: string[]; displayName?: string; walletAddresses?: string[] },
): BookNftRecord[] {
  const handleSet = new Set(
    opts.handles.map((h) => normalizeHandle(h)).filter((h) => h.length > 0),
  );
  const nameLower = (opts.displayName || '').trim().toLowerCase();
  const walletSet = new Set(
    (opts.walletAddresses || []).map((w) => w.trim().toLowerCase()).filter((w) => w.length > 6),
  );

  return allNfts.filter((nft) => {
    const nftOwnerName = (nft.owner_name || '').trim().toLowerCase();
    const nftOwnerHandle = normalizeHandle(nft.owner_name);
    const nftWallet = (nft.owner_address || '').trim().toLowerCase();
    if (nftOwnerHandle && handleSet.has(nftOwnerHandle)) return true;
    if (nameLower && nftOwnerName === nameLower) return true;
    if (nftWallet && walletSet.has(nftWallet)) return true;
    return false;
  });
}

export interface TierProgress {
  currentTier: number;
  nextTierPoints: number | null;
  progressPct: number;
  pointsToNext: number;
}

export function computeTierProgress(points: number): TierProgress {
  const safePts = Math.max(0, Math.floor(points || 0));
  if (safePts >= 400) {
    return { currentTier: 4, nextTierPoints: null, progressPct: 100, pointsToNext: 0 };
  }
  if (safePts >= 200) {
    return {
      currentTier: 3,
      nextTierPoints: 400,
      progressPct: Math.min(100, Math.round(((safePts - 200) / 200) * 100)),
      pointsToNext: 400 - safePts,
    };
  }
  if (safePts >= 90) {
    return {
      currentTier: 2,
      nextTierPoints: 200,
      progressPct: Math.min(100, Math.round(((safePts - 90) / 110) * 100)),
      pointsToNext: 200 - safePts,
    };
  }
  return {
    currentTier: 1,
    nextTierPoints: 90,
    progressPct: Math.min(100, Math.round((safePts / 90) * 100)),
    pointsToNext: 90 - safePts,
  };
}

export interface ProfileBadge {
  id: string;
  label: string;
  description: string;
  unlocked: boolean;
  tone: 'sky' | 'emerald' | 'amber' | 'violet';
}

export function computeProfileBadges(
  stats: ProfilePublicStats & { hasVerifiedUrl: boolean; masteredTerms: number },
): ProfileBadge[] {
  return [
    {
      id: 'verified-url',
      label: tx({ vi: 'Định danh /user', en: 'Verified /user URL', zh: '已认证 /user 链接' }),
      description: tx({
        vi: 'Đã khóa URL cá nhân duy nhất 1/1.',
        en: 'Locked a unique 1/1 personal profile URL.',
        zh: '已锁定唯一的 1/1 个人主页链接。',
      }),
      unlocked: stats.hasVerifiedUrl,
      tone: 'sky',
    },
    {
      id: 'streak-7',
      label: tx({ vi: 'Bền bỉ 3+ ngày', en: '3-Day Streak', zh: '连续学习 3 天' }),
      description: tx({
        vi: 'Duy trì chuỗi học tập liên tiếp từ 3 ngày.',
        en: 'Maintained a 3+ day study streak.',
        zh: '连续学习打卡达到 3 天以上。',
      }),
      unlocked: stats.dailyStreak >= 3,
      tone: 'amber',
    },
    {
      id: 'collector',
      label: tx({ vi: 'Nhà Sưu tầm Tri thức', en: 'Knowledge Collector', zh: '知识收藏家' }),
      description: tx({
        vi: 'Mở khóa từ 5 sách, khóa học hoặc AI Skills.',
        en: 'Unlocked 5+ books, courses, or AI Skills.',
        zh: '已解锁 5 项及以上图书、课程或 AI 技能。',
      }),
      unlocked: stats.unlockedCount >= 5,
      tone: 'emerald',
    },
    {
      id: 'nft-pioneer',
      label: tx({ vi: 'Tiên phong NFT 1/1', en: 'Book NFT Pioneer', zh: '1/1 NFT 先锋' }),
      description: tx({
        vi: 'Sở hữu ít nhất 1 chứng nhận NFT Sách độc bản.',
        en: 'Owns at least one 1-of-1 Book NFT.',
        zh: '至少拥有 1 枚独家 1/1 图书 NFT。',
      }),
      unlocked: stats.nftCount >= 1,
      tone: 'amber',
    },
    {
      id: 'lexicon-scholar',
      label: tx({ vi: 'Học giả Từ điển', en: 'Lexicon Scholar', zh: '词典学者' }),
      description: tx({
        vi: 'Ôn tập hoặc làm chủ từ 10 thuật ngữ SM-2.',
        en: 'Reviewed or mastered 10+ SM-2 terms.',
        zh: '已复习或掌握 10 个以上 SM-2 术语。',
      }),
      unlocked: stats.srsReviewed + stats.masteredTerms >= 10,
      tone: 'violet',
    },
    {
      id: 'macro-architect',
      label: tx({ vi: 'Kiến trúc sư Kinh tế số', en: 'Digital Architect', zh: '数字经济架构师' }),
      description: tx({
        vi: 'Đạt cấp độ 4 với 400+ VNE Points.',
        en: 'Reached Tier 4 with 400+ VNE Points.',
        zh: '达到 4 级并拥有 400+ VNE 积分。',
      }),
      unlocked: stats.vnePoints >= 400,
      tone: 'sky',
    },
  ];
}

export function collectLocalProfileStats(opts: { ownedNftCount: number }): ProfilePublicStats {
  const pointsState = getPointsState();
  const srsMap = getSrsMap();
  const history = getPracticeHistory();
  const unlockedKeys = getUnlockedItemKeys();
  const masteredSlugs = getMasteredSlugs();
  const shelfBooks = getBookshelfBooks();
  const avgAccuracy =
    history.length > 0
      ? Math.round(
          (history.reduce((acc, h) => acc + h.score / Math.max(1, h.total), 0) / history.length) *
            100,
        )
      : 0;

  return {
    vnePoints: pointsState.totalPoints,
    tierLevel: pointsState.tierLevel,
    tierTitle: pointsState.tierTitle,
    dailyStreak: pointsState.dailyStreak,
    avgAccuracy,
    srsReviewed: Object.keys(srsMap).length + masteredSlugs.length,
    booksCount: shelfBooks.length,
    nftCount: opts.ownedNftCount,
    unlockedCount: unlockedKeys.length,
  };
}

export function getUnresolvedMistakeCount(): number {
  return getMistakeVault().filter((m) => !m.resolved).length;
}

/**
 * Loại bỏ phần "(email@...)" dài do một số cấu hình OAuth tự gắn vào tên hiển thị.
 */
export function cleanDisplayName(rawName?: string | null, fallback = 'VNEconomics Member'): string {
  const raw = (rawName || '').trim();
  if (!raw) return fallback;
  const stripped = raw.replace(/\s*\([^)]*[-@.][^)]*\)\s*$/, '').trim();
  return stripped || raw;
}
