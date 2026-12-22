import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  Award,
  Bookmark,
  BookMarked,
  BookOpen,
  CalendarCheck,
  Check,
  Copy,
  Edit3,
  ExternalLink,
  Flame,
  FolderKanban,
  Globe,
  GraduationCap,
  LayoutDashboard,
  Lock,
  LogOut,
  MapPin,
  Search,
  Settings,
  Share2,
  ShieldCheck,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import { handleCoverImageError, resolveCoverOrLogo } from '../../core/data/media.ts';
import { getProductBySlug } from '../../core/data/products.ts';
import { useTranslation } from '../../core/i18n/index.ts';
import { tx } from '../../core/i18n/i18nService.ts';
import { useSEO } from '../../core/seo/useSEO.ts';
import {
  calculateReaderRank,
  fetchPublicBookshelf,
  getBookshelfBooks,
  type BookshelfBook,
} from '../bookshelf/bookshelfService.ts';
import {
  claimDailyCheckin,
  getPointEvents,
  getUnlockedItemKeys,
  POINTS_UPDATED_EVENT,
} from '../game/vneGameService.ts';
import { getLexiconEntries } from '../glossary/glossaryEnrichment.ts';
import { canonicalTermSlug } from '../glossary/glossaryMeta.ts';
import {
  BOOK_NFTS_UPDATED_EVENT,
  formatShortWallet,
  getAllBookNfts,
  syncBookNftsFromServer,
  type BookNftRecord,
} from '../library/bookNftRegistryService.ts';
import {
  getDailyQuests,
  getLocalizedPracticeQuestions,
  getMistakeVault,
  getPracticeHistory,
  getSrsMap,
} from '../practice/practiceEngine.ts';
import { useWalletSession } from '../web3/useWalletSession.ts';
import {
  ACCOUNT_UPDATED_EVENT,
  getMasteredSlugs,
  getSavedProfile,
  signOutAccount,
  type LearnerRole,
  type UserAccountProfile,
} from './accountService.ts';
import { AuthModal } from './AuthModal.tsx';
import {
  cleanDisplayName,
  collectLocalProfileStats,
  computeProfileBadges,
  computeTierProgress,
  filterOwnerBookNfts,
  getCoverThemeConfig,
  resolveUnlockedResource,
  type ResolvedResourceCategory,
} from './profileHelpers.ts';
import { ProfileSettingsTab } from './ProfileSettingsTab.tsx';
import {
  ensureUserProfileRegistered,
  fetchPublicProfileByHandle,
  getAllPublicProfiles,
  getCurrentUserOriginalHandle,
  getCurrentUserPublicHandle,
  getPublicProfile,
  getPublicProfilePath,
  getPublicProfileUrl,
  normalizeHandle,
  PUBLIC_PROFILE_UPDATED_EVENT,
  syncPublicProfilesFromCloud,
  type ProfilePublicStats,
  type UserPublicProfileConfig,
} from './publicProfileService.ts';

interface PublicProfilePageProps {
  forcedHandle?: string;
}

type ProfileTab = 'overview' | 'bookshelf' | 'mistakes' | 'bookmarks' | 'unlocked' | 'settings';

const ROLE_LABELS: Record<LearnerRole, { vi: string; en: string; zh: string }> = {
  'Sinh viên': { vi: 'Sinh viên', en: 'Student', zh: '学生' },
  'Nghiên cứu sinh': { vi: 'Nghiên cứu sinh', en: 'PhD / Researcher', zh: '博士 / 研究生' },
  'Giảng viên': { vi: 'Giảng viên', en: 'Lecturer / Professor', zh: '讲师 / 教授' },
  'Nhà phát triển / Đầu tư': {
    vi: 'Nhà phát triển / Đầu tư',
    en: 'Developer / Investor',
    zh: '开发者 / 投资者',
  },
};

const SOCIAL_LABELS: Record<string, string> = {
  website: 'Website',
  orcid: 'ORCID',
  scholar: 'Scholar',
  linkedin: 'LinkedIn',
  github: 'GitHub',
  x: 'X',
};

const BADGE_TONE_CLASSES = {
  sky: 'bg-[#146EBE]/10 border-[#146EBE]/30 text-[#146EBE] dark:text-sky-300',
  emerald: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300',
  amber: 'bg-amber-500/10 border-amber-500/30 text-amber-800 dark:text-amber-300',
  violet: 'bg-violet-500/10 border-violet-500/30 text-violet-700 dark:text-violet-300',
};

export const PublicProfilePage: React.FC<PublicProfilePageProps> = ({ forcedHandle }) => {
  const { username } = useParams<{ username?: string }>();
  const navigate = useNavigate();
  const { lang, isEn } = useTranslation();
  const { evm, cardano } = useWalletSession();

  const rawParam = forcedHandle || username || '';
  const cleanHandle = normalizeHandle(rawParam);
  const isHubRoute = !cleanHandle;

  const [currentUser, setCurrentUser] = useState<UserAccountProfile | null>(() => getSavedProfile());
  const myOriginalHandle = currentUser ? getCurrentUserOriginalHandle() : '';
  const myPublicHandle = currentUser ? getCurrentUserPublicHandle() : '';

  const [profileConfig, setProfileConfig] = useState<UserPublicProfileConfig>(() =>
    getPublicProfile(cleanHandle || myPublicHandle || 'guest'),
  );
  const [bookNfts, setBookNfts] = useState<BookNftRecord[]>(() => getAllBookNfts());
  const [remoteBooks, setRemoteBooks] = useState<BookshelfBook[]>([]);
  const [pointsTick, setPointsTick] = useState(0);
  const [activeTab, setActiveTab] = useState<ProfileTab>('overview');
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [statusBanner, setStatusBanner] = useState<{ msg: string; tone: 'ok' | 'error' } | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [bookmarkSearch, setBookmarkSearch] = useState('');
  const [mistakeDomain, setMistakeDomain] = useState<'all' | 'kinh-te-so' | 'blockchain' | 'ai'>('all');
  const [resourceFilter, setResourceFilter] = useState<'all' | ResolvedResourceCategory>('all');
  const [communityProfiles, setCommunityProfiles] = useState<UserPublicProfileConfig[]>([]);

  // Redirect signed-in user from /user or /user/ directly to their own /user/<handle>
  useEffect(() => {
    if (isHubRoute && currentUser && myPublicHandle) {
      navigate(getPublicProfilePath(myPublicHandle), { replace: true });
    }
  }, [isHubRoute, currentUser, myPublicHandle, navigate]);

  const isMe = Boolean(
    currentUser &&
      myOriginalHandle &&
      (isHubRoute ||
        cleanHandle === myOriginalHandle ||
        cleanHandle === myPublicHandle ||
        profileConfig.original_handle === myOriginalHandle ||
        profileConfig.custom_handle === myOriginalHandle),
  );

  const isOwnerWorkspace = isMe || (isHubRoute && !currentUser);

  // Sync profile, NFTs, and community list
  useEffect(() => {
    const refresh = () => {
      const saved = getSavedProfile();
      setCurrentUser(saved);
      const target = cleanHandle || (saved ? getCurrentUserPublicHandle() : 'guest');
      setProfileConfig(getPublicProfile(target));
      setBookNfts(getAllBookNfts());
      setCommunityProfiles(Object.values(getAllPublicProfiles()).filter((p) => p.is_public !== false));
    };
    const refreshPoints = () => setPointsTick((t) => t + 1);

    refresh();
    void syncBookNftsFromServer().then(setBookNfts);

    if (cleanHandle) {
      void fetchPublicProfileByHandle(cleanHandle).then((res) => {
        if (res.profile) setProfileConfig(res.profile);
      });
    } else {
      void syncPublicProfilesFromCloud().then(refresh);
    }

    window.addEventListener(PUBLIC_PROFILE_UPDATED_EVENT, refresh);
    window.addEventListener(ACCOUNT_UPDATED_EVENT, refresh);
    window.addEventListener(BOOK_NFTS_UPDATED_EVENT, refresh);
    window.addEventListener(POINTS_UPDATED_EVENT, refreshPoints);
    return () => {
      window.removeEventListener(PUBLIC_PROFILE_UPDATED_EVENT, refresh);
      window.removeEventListener(ACCOUNT_UPDATED_EVENT, refresh);
      window.removeEventListener(BOOK_NFTS_UPDATED_EVENT, refresh);
      window.removeEventListener(POINTS_UPDATED_EVENT, refreshPoints);
    };
  }, [cleanHandle]);

  // Reset private-only tabs when viewing another user's public profile
  useEffect(() => {
    if (!isOwnerWorkspace && ['mistakes', 'bookmarks', 'unlocked', 'settings'].includes(activeTab)) {
      setActiveTab('overview');
    }
  }, [isOwnerWorkspace, activeTab]);

  // Load remote bookshelf for public visitor view
  useEffect(() => {
    if (isOwnerWorkspace || !cleanHandle) return;
    let cancelled = false;
    void fetchPublicBookshelf(cleanHandle).then((res) => {
      if (!cancelled) setRemoteBooks(res.books || []);
    });
    return () => {
      cancelled = true;
    };
  }, [isOwnerWorkspace, cleanHandle]);

  const effectiveHandle = profileConfig.custom_handle || cleanHandle || myPublicHandle || 'guest';
  const displayName = useMemo(() => {
    if (isHubRoute && !currentUser) {
      return tx({ vi: 'Khách học tập', en: 'Guest Learner', zh: '访客学员' });
    }
    return cleanDisplayName(profileConfig.display_name || currentUser?.displayName, effectiveHandle);
  }, [isHubRoute, currentUser, profileConfig.display_name, effectiveHandle]);

  const publicUrl = getPublicProfileUrl(isHubRoute && !currentUser ? '' : effectiveHandle);
  const coverTheme = useMemo(() => getCoverThemeConfig(profileConfig.cover_theme), [profileConfig.cover_theme, lang]);

  // Owner live learning metrics
  const pointEvents = useMemo(() => (isOwnerWorkspace ? getPointEvents().slice(0, 8) : []), [pointsTick, isOwnerWorkspace]);
  const srsMap = useMemo(() => (isOwnerWorkspace ? getSrsMap() : {}), [pointsTick, isOwnerWorkspace]);
  const mistakes = useMemo(() => (isOwnerWorkspace ? getMistakeVault() : []), [pointsTick, isOwnerWorkspace]);
  const history = useMemo(() => (isOwnerWorkspace ? getPracticeHistory() : []), [pointsTick, isOwnerWorkspace]);
  const quests = useMemo(() => (isOwnerWorkspace ? getDailyQuests(lang) : null), [pointsTick, isOwnerWorkspace, lang]);
  const localizedQuestions = useMemo(() => getLocalizedPracticeQuestions(lang), [lang]);
  const unlockedKeys = useMemo(() => (isOwnerWorkspace ? getUnlockedItemKeys() : []), [pointsTick, isOwnerWorkspace]);
  const masteredSlugs = useMemo(() => (isOwnerWorkspace ? getMasteredSlugs() : []), [pointsTick, isOwnerWorkspace]);
  const localShelfBooks = useMemo(() => (isOwnerWorkspace ? getBookshelfBooks() : []), [pointsTick, isOwnerWorkspace]);

  const bookmarkedTerms = useMemo(() => {
    if (!isOwnerWorkspace) return [];
    try {
      const raw = localStorage.getItem('vne_lexicon_bookmarks');
      const slugs = raw ? (JSON.parse(raw) as string[]) : [];
      return getLexiconEntries(lang).filter((e) => slugs.some((s) => canonicalTermSlug(s) === e.slug));
    } catch {
      return [];
    }
  }, [isOwnerWorkspace, lang, pointsTick]);

  // Filtered NFTs belonging strictly to this profile owner
  const walletAddresses = useMemo(() => {
    if (!isMe) return [];
    const list: string[] = [];
    if (evm?.connected && evm.address) list.push(evm.address);
    if (cardano?.connected && cardano.addressHex) list.push(cardano.addressHex);
    return list;
  }, [isMe, evm, cardano]);

  const ownerNfts = useMemo(
    () =>
      filterOwnerBookNfts(bookNfts, {
        handles: [profileConfig.original_handle, profileConfig.custom_handle, cleanHandle],
        displayName: profileConfig.display_name,
        walletAddresses,
      }),
    [bookNfts, profileConfig.original_handle, profileConfig.custom_handle, profileConfig.display_name, cleanHandle, walletAddresses],
  );

  const activeShelfBooks = isOwnerWorkspace ? localShelfBooks : remoteBooks;
  const totalReadingExp = useMemo(
    () => activeShelfBooks.reduce((sum, b) => sum + (b.readingExp || 0), 0),
    [activeShelfBooks],
  );
  const rank = useMemo(() => calculateReaderRank(totalReadingExp, isEn), [totalReadingExp, isEn]);

  const liveStats: ProfilePublicStats = useMemo(() => {
    if (isOwnerWorkspace) {
      return collectLocalProfileStats({ ownedNftCount: ownerNfts.length });
    }
    return {
      vnePoints: profileConfig.stats?.vnePoints ?? 0,
      tierLevel: profileConfig.stats?.tierLevel ?? 1,
      tierTitle: profileConfig.stats?.tierTitle ?? tx({ vi: 'Tân binh Kinh tế số', en: 'Digital Economy Learner', zh: '数字经济新手' }),
      dailyStreak: profileConfig.stats?.dailyStreak ?? 0,
      avgAccuracy: profileConfig.stats?.avgAccuracy ?? 0,
      srsReviewed: profileConfig.stats?.srsReviewed ?? 0,
      booksCount: activeShelfBooks.length || (profileConfig.stats?.booksCount ?? 0),
      nftCount: ownerNfts.length || (profileConfig.stats?.nftCount ?? 0),
      unlockedCount: profileConfig.stats?.unlockedCount ?? 0,
    };
  }, [isOwnerWorkspace, ownerNfts.length, profileConfig.stats, activeShelfBooks.length, pointsTick, lang]);

  // Silently sync own profile & snapshot stats to cloud when logged in
  useEffect(() => {
    if (!isMe || !currentUser || isHubRoute) return;
    void ensureUserProfileRegistered(currentUser, liveStats);
    // Sync on mount / handle change / NFT change (avoid loop on every render)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMe, currentUser?.uid, cleanHandle, ownerNfts.length]);

  const tierProgress = useMemo(() => computeTierProgress(liveStats.vnePoints), [liveStats.vnePoints]);
  const badges = useMemo(
    () =>
      computeProfileBadges({
        ...liveStats,
        hasVerifiedUrl: Boolean(profileConfig.has_edited_once),
        masteredTerms: masteredSlugs.length,
      }),
    [liveStats, profileConfig.has_edited_once, masteredSlugs.length, lang],
  );

  const unresolvedMistakes = useMemo(
    () => mistakes.filter((m) => !m.resolved),
    [mistakes],
  );
  const filteredMistakes = useMemo(
    () =>
      mistakeDomain === 'all'
        ? unresolvedMistakes
        : unresolvedMistakes.filter((m) => m.question.domain === mistakeDomain),
    [unresolvedMistakes, mistakeDomain],
  );

  const domainBreakdown = useMemo(
    () =>
      (['kinh-te-so', 'blockchain', 'ai'] as const).map((dom) => {
        const totalQ = localizedQuestions.filter((q) => q.domain === dom).length;
        const missedQ = unresolvedMistakes.filter((m) => m.question.domain === dom).length;
        const label =
          dom === 'kinh-te-so'
            ? tx({ vi: 'Kinh tế số', en: 'Digital Economy', zh: '数字经济' })
            : dom === 'blockchain'
              ? 'Blockchain'
              : 'AI & Agents';
        const pct = totalQ > 0 ? Math.max(0, Math.round(((totalQ - missedQ) / totalQ) * 100)) : 100;
        return { dom, label, pct, missedQ };
      }),
    [localizedQuestions, unresolvedMistakes, lang],
  );

  const filteredBookmarks = useMemo(() => {
    const q = bookmarkSearch.trim().toLowerCase();
    if (!q) return bookmarkedTerms;
    return bookmarkedTerms.filter(
      (t) =>
        t.term.toLowerCase().includes(q) ||
        t.vietnamese.toLowerCase().includes(q) ||
        t.coreDefinitionEn.toLowerCase().includes(q),
    );
  }, [bookmarkedTerms, bookmarkSearch]);

  const resolvedResources = useMemo(
    () => unlockedKeys.map((k) => resolveUnlockedResource(k, lang)),
    [unlockedKeys, lang],
  );
  const filteredResources = useMemo(
    () =>
      resourceFilter === 'all'
        ? resolvedResources
        : resolvedResources.filter((r) => r.category === resourceFilter),
    [resolvedResources, resourceFilter],
  );

  useSEO({
    title:
      isHubRoute && !currentUser
        ? tx({
            vi: 'Trang Cá Nhân & Hồ Sơ Học Tập | VNEconomics',
            en: 'Personal Profile & Learning Hub | VNEconomics',
            zh: '个人中心与学习档案 | VNEconomics',
          })
        : isEn
          ? `${displayName} (@${effectiveHandle}) | VNEconomics Profile`
          : lang === 'zh'
            ? `${displayName} (@${effectiveHandle}) | VNEconomics 个人主页`
            : `Hồ sơ ${displayName} (@${effectiveHandle}) | VNEconomics`,
    description: profileConfig.bio,
    canonicalPath: isHubRoute && !currentUser ? '/user/' : `/user/${effectiveHandle}`,
  });

  const handleCopyUrl = () => {
    navigator.clipboard?.writeText(publicUrl);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: displayName, url: publicUrl });
        return;
      } catch {
        // Fallback to copy
      }
    }
    handleCopyUrl();
  };

  const handleDailyCheckin = () => {
    const res = claimDailyCheckin();
    setPointsTick((t) => t + 1);
    setStatusBanner({ msg: res.message, tone: res.ok ? 'ok' : 'error' });
  };

  const handleSignOut = async () => {
    await signOutAccount();
    setCurrentUser(null);
    navigate('/user/', { replace: true });
  };

  const handleAuthSuccess = (saved: UserAccountProfile) => {
    setCurrentUser(saved);
    // Chờ máy chủ cấp handle: phần trước @ của email có thể đã thuộc về người khác
    void ensureUserProfileRegistered(saved, collectLocalProfileStats({ ownedNftCount: ownerNfts.length })).then(
      (registered) =>
        navigate(getPublicProfilePath(registered?.custom_handle || getCurrentUserOriginalHandle()), { replace: true }),
    );
  };

  // Respect private profile visibility when viewed by another visitor
  if (!isMe && !isHubRoute && profileConfig.is_public === false) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-paper-200 dark:bg-ink-800 flex items-center justify-center">
          <Lock className="w-8 h-8 text-ink-500" />
        </div>
        <h1 className="font-serif text-2xl font-bold text-ink-950 dark:text-paper-50">
          {tx({
            vi: 'Hồ sơ này đang ở chế độ riêng tư',
            en: 'This profile is set to private',
            zh: '此档案已设为私密',
          })}
        </h1>
        <p className="text-sm text-ink-600 dark:text-ink-400">
          {tx({
            vi: `Thành viên @${effectiveHandle} hiện không công khai thông tin hồ sơ.`,
            en: `Member @${effectiveHandle} currently keeps their profile private.`,
            zh: `成员 @${effectiveHandle} 当前未公开其个人档案。`,
          })}
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#146EBE] text-white text-xs font-bold"
        >
          {tx({ vi: 'Quay về Trang chủ', en: 'Back to Home', zh: '返回首页' })}
        </Link>
      </div>
    );
  }

  const roleText = (() => {
    const r = (profileConfig.role_label || currentUser?.role || 'Sinh viên') as LearnerRole;
    const mapped = ROLE_LABELS[r];
    if (!mapped) return profileConfig.role_label || r;
    return lang === 'zh' ? mapped.zh : lang === 'en' ? mapped.en : mapped.vi;
  })();

  const navItems: Array<{
    id: ProfileTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
    ownerOnly?: boolean;
  }> = [
    {
      id: 'overview',
      label: tx({ vi: 'Tổng quan & Năng lực', en: 'Overview & Mastery', zh: '概览与能力' }),
      icon: LayoutDashboard,
    },
    {
      id: 'bookshelf',
      label: tx({ vi: 'Tủ sách & NFT 1/1', en: 'Bookshelf & 1/1 NFTs', zh: '书架与 1/1 NFT' }),
      icon: BookMarked,
      badge: activeShelfBooks.length + ownerNfts.length,
    },
    {
      id: 'mistakes',
      label: tx({ vi: 'Kho Lỗi sai (Vault)', en: 'Mistake Vault', zh: '错题库' }),
      icon: AlertTriangle,
      badge: unresolvedMistakes.length,
      ownerOnly: true,
    },
    {
      id: 'bookmarks',
      label: tx({ vi: 'Thuật ngữ đã lưu', en: 'Saved Terms', zh: '已保存术语' }),
      icon: Bookmark,
      badge: bookmarkedTerms.length,
      ownerOnly: true,
    },
    {
      id: 'unlocked',
      label: tx({ vi: 'Tài nguyên đã mở khóa', en: 'Unlocked Resources', zh: '已解锁资源' }),
      icon: FolderKanban,
      badge: unlockedKeys.length,
      ownerOnly: true,
    },
    {
      id: 'settings',
      label: tx({ vi: 'Cài đặt, URL & Sao lưu', en: 'Settings, URL & Backup', zh: '设置、链接与备份' }),
      icon: Settings,
      ownerOnly: true,
    },
  ];

  const visibleNavItems = navItems.filter((item) => {
    if (!item.ownerOnly) return true;
    if (isHubRoute && !currentUser) return item.id !== 'settings';
    return isMe;
  });

  const socialEntries = Object.entries(profileConfig.social_links || {}).filter(
    ([, url]) => typeof url === 'string' && url.startsWith('https://'),
  );

  const avgAccuracy =
    isOwnerWorkspace && history.length > 0
      ? Math.round(
          (history.reduce((acc, h) => acc + h.score / Math.max(1, h.total), 0) / history.length) *
            100,
        )
      : liveStats.avgAccuracy;

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* HERO BANNER */}
      <section
        className={`rounded-2xl sm:rounded-3xl bg-gradient-to-r ${coverTheme.gradientClass} text-white p-5 sm:p-8 shadow-md space-y-5`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4 sm:gap-5 min-w-0">
            {profileConfig.avatar_url && !(isHubRoute && !currentUser) ? (
              <img
                src={profileConfig.avatar_url}
                alt={displayName}
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover border-2 border-white/30 bg-white shrink-0 shadow-sm"
              />
            ) : (
              <div
                className={`w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-white/15 border-2 border-white/25 flex items-center justify-center font-serif text-3xl sm:text-4xl font-extrabold shrink-0 ${coverTheme.accentTextClass}`}
              >
                {displayName.slice(0, 2).toUpperCase()}
              </div>
            )}

            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-300/30 text-[11px] font-bold text-emerald-100">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {isHubRoute && !currentUser
                    ? tx({
                        vi: 'Hồ sơ Khách cục bộ',
                        en: 'Local Guest Profile',
                        zh: '本地访客档案',
                      })
                    : profileConfig.specialty_tag}
                </span>
                {!(isHubRoute && !currentUser) && (
                  <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-[11px] font-semibold text-sky-100">
                    {roleText}
                  </span>
                )}
                {profileConfig.has_edited_once && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/40 text-[10px] font-bold text-amber-200">
                    <Lock className="w-3 h-3" />
                    {tx({ vi: 'URL đã xác thực', en: 'Verified URL', zh: '已认证链接' })}
                  </span>
                )}
              </div>

              <h1 className="font-serif text-2xl sm:text-3xl font-bold leading-tight break-words">
                {displayName}
              </h1>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-sky-100/90">
                {!(isHubRoute && !currentUser) && (
                  <span className={`font-mono font-bold ${coverTheme.accentTextClass}`}>
                    @{effectiveHandle}
                  </span>
                )}
                {profileConfig.organization && (
                  <span>• {profileConfig.organization}</span>
                )}
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {profileConfig.location || tx({ vi: 'Việt Nam', en: 'Vietnam', zh: '越南' })}
                </span>
                <span>
                  • Lv.{liveStats.tierLevel} {liveStats.tierTitle}
                </span>
              </div>

              {socialEntries.length > 0 && !(isHubRoute && !currentUser) && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  {socialEntries.map(([key, url]) => (
                    <a
                      key={key}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-[11px] font-semibold text-white transition-colors"
                    >
                      {SOCIAL_LABELS[key] || key}
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT ACTION & /user URL BAR */}
          <div className="flex flex-col lg:items-end gap-2.5 shrink-0">
            {isHubRoute && !currentUser ? (
              <div className="space-y-2 lg:text-right">
                <p className="text-xs text-sky-100/90 max-w-sm">
                  {tx({
                    vi: 'Đăng ký miễn phí để nhận ngay đường dẫn cá nhân vneconomics.com/user/<ten-email> và đồng bộ toàn bộ tiến độ học tập.',
                    en: 'Register free to claim your personal vneconomics.com/user/<email-prefix> URL and sync all learning progress.',
                    zh: '免费注册即可领取专属 vneconomics.com/user/<邮箱前缀> 链接并同步全部学习进度。',
                  })}
                </p>
                <button
                  type="button"
                  onClick={() => setAuthOpen(true)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-ink-950 text-xs sm:text-sm font-bold shadow-sm"
                >
                  <UserPlus className="w-4 h-4" />
                  {tx({
                    vi: 'Đăng ký / Đăng nhập nhận URL /user',
                    en: 'Sign In / Claim /user URL',
                    zh: '登录 / 领取 /user 链接',
                  })}
                </button>
              </div>
            ) : (
              <>
                <div className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-black/25 border border-white/15 text-xs max-w-full">
                  <Globe className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                  <span className="font-mono text-sky-50 truncate max-w-[240px] sm:max-w-[300px]">
                    {publicUrl}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyUrl}
                    className="px-2 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-white font-bold inline-flex items-center gap-1 shrink-0"
                  >
                    {copiedUrl ? (
                      <Check className="w-3.5 h-3.5 text-emerald-300" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    {copiedUrl
                      ? tx({ vi: 'Đã chép', en: 'Copied', zh: '已复制' })
                      : tx({ vi: 'Sao chép', en: 'Copy', zh: '复制' })}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleShare()}
                    aria-label={tx({ vi: 'Chia sẻ', en: 'Share', zh: '分享' })}
                    className="p-1 rounded-lg bg-white/15 hover:bg-white/25 text-white shrink-0"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    to={`/tu-sach-cua-toi/${effectiveHandle}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500/25 hover:bg-emerald-500/35 border border-emerald-300/30 text-white text-xs font-bold"
                  >
                    <BookMarked className="w-3.5 h-3.5 text-amber-300" />
                    {tx({ vi: 'Tủ sách công khai', en: 'Public Bookshelf', zh: '公开书架' })}
                  </Link>
                  {isMe && (
                    <>
                      <button
                        type="button"
                        onClick={() => setActiveTab('settings')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-ink-950 text-xs font-bold"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        {tx({ vi: 'Chỉnh sửa hồ sơ', en: 'Edit Profile', zh: '编辑档案' })}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleSignOut()}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-rose-500/30 border border-white/15 text-xs font-semibold text-white"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        {tx({ vi: 'Đăng xuất', en: 'Sign Out', zh: '登出' })}
                      </button>
                    </>
                  )}
                </div>
              </>
            )}
          </div>
        </div>

        <p className="text-xs sm:text-sm text-sky-50/90 leading-relaxed max-w-3xl border-t border-white/15 pt-4">
          {profileConfig.bio}
        </p>
      </section>

      {statusBanner && (
        <div
          className={`p-3.5 rounded-xl border text-xs font-semibold flex items-center justify-between gap-2 ${
            statusBanner.tone === 'ok'
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
              : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300'
          }`}
        >
          <span>{statusBanner.msg}</span>
          <button type="button" onClick={() => setStatusBanner(null)} className="underline shrink-0">
            {tx({ vi: 'Ẩn', en: 'Dismiss', zh: '关闭' })}
          </button>
        </div>
      )}

      {/* KPI RIBBON */}
      <section className={`grid grid-cols-2 ${isOwnerWorkspace ? 'lg:grid-cols-5' : 'lg:grid-cols-4'} gap-3 sm:gap-4`}>
        <div className="p-4 rounded-2xl bg-paper-50 dark:bg-ink-900 border border-paper-300 dark:border-ink-800 space-y-2">
          <div className="text-xs text-ink-500 dark:text-ink-400 flex items-center gap-1.5">
            <Award className="w-4 h-4 text-[#146EBE]" /> VNE Points
          </div>
          <div className="text-2xl font-black text-ink-950 dark:text-paper-50 tabular-nums">
            {liveStats.vnePoints}
          </div>
          <div className="space-y-1">
            <div className="h-1.5 rounded-full bg-paper-200 dark:bg-ink-800 overflow-hidden">
              <div className="h-full bg-[#146EBE] rounded-full" style={{ width: `${tierProgress.progressPct}%` }} />
            </div>
            <div className="text-[10px] text-ink-500">
              {tierProgress.nextTierPoints
                ? tx({
                    vi: `Còn ${tierProgress.pointsToNext} VNE lên Lv.${tierProgress.currentTier + 1}`,
                    en: `${tierProgress.pointsToNext} VNE to Lv.${tierProgress.currentTier + 1}`,
                    zh: `距 Lv.${tierProgress.currentTier + 1} 还差 ${tierProgress.pointsToNext} VNE`,
                  })
                : tx({ vi: 'Đã đạt cấp tối đa', en: 'Max tier reached', zh: '已达最高等级' })}
            </div>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-paper-50 dark:bg-ink-900 border border-paper-300 dark:border-ink-800 space-y-2">
          <div className="text-xs text-ink-500 dark:text-ink-400 flex items-center gap-1.5">
            <Flame className="w-4 h-4 text-amber-500" />
            {tx({ vi: 'Chuỗi học tập', en: 'Study Streak', zh: '学习连续天数' })}
          </div>
          <div className="text-2xl font-black text-ink-950 dark:text-paper-50 tabular-nums">
            {liveStats.dailyStreak} {tx({ vi: 'ngày', en: 'days', zh: '天' })}
          </div>
          {isOwnerWorkspace && (
            <button
              type="button"
              onClick={handleDailyCheckin}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-[#146EBE] dark:text-sky-400 hover:underline"
            >
              <CalendarCheck className="w-3.5 h-3.5" />
              {tx({ vi: 'Điểm danh +20 VNE', en: 'Check in +20 VNE', zh: '签到 +20 VNE' })}
            </button>
          )}
        </div>

        <div className="p-4 rounded-2xl bg-paper-50 dark:bg-ink-900 border border-paper-300 dark:border-ink-800 space-y-1">
          <div className="text-xs text-ink-500 dark:text-ink-400 flex items-center gap-1.5">
            <GraduationCap className="w-4 h-4 text-emerald-600" />
            {tx({ vi: 'Thẻ SM-2 đã ôn', en: 'SM-2 Reviewed', zh: '已复习 SM-2' })}
          </div>
          <div className="text-2xl font-black text-ink-950 dark:text-paper-50 tabular-nums">
            {isOwnerWorkspace ? Object.keys(srsMap).length + masteredSlugs.length : liveStats.srsReviewed}
          </div>
          <div className="text-[11px] text-ink-500">
            {tx({ vi: 'Độ chính xác TB:', en: 'Avg accuracy:', zh: '平均准确率：' })} {avgAccuracy}%
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-paper-50 dark:bg-ink-900 border border-paper-300 dark:border-ink-800 space-y-1">
          <div className="text-xs text-ink-500 dark:text-ink-400 flex items-center gap-1.5">
            <BookOpen className="w-4 h-4 text-amber-600" />
            {tx({ vi: 'Tủ sách & NFT 1/1', en: 'Books & 1/1 NFTs', zh: '藏书与 1/1 NFT' })}
          </div>
          <div className="text-2xl font-black text-ink-950 dark:text-paper-50 tabular-nums">
            {activeShelfBooks.length} / {ownerNfts.length}
          </div>
          <div className="text-[11px] text-ink-500">
            Lv.{rank.level} • {totalReadingExp} EXP
          </div>
        </div>

        {isOwnerWorkspace && (
          <div className="p-4 rounded-2xl bg-paper-50 dark:bg-ink-900 border border-paper-300 dark:border-ink-800 space-y-1 col-span-2 lg:col-span-1">
            <div className="text-xs text-ink-500 dark:text-ink-400 flex items-center gap-1.5">
              <FolderKanban className="w-4 h-4 text-violet-600" />
              {tx({ vi: 'Đã mở khóa', en: 'Unlocked', zh: '已解锁资源' })}
            </div>
            <div className="text-2xl font-black text-ink-950 dark:text-paper-50 tabular-nums">
              {unlockedKeys.length}
            </div>
            <div className="text-[11px] text-ink-500">
              {tx({ vi: 'Sách, khóa học & AI Skills', en: 'Books, courses & AI Skills', zh: '图书、课程与 AI 技能' })}
            </div>
          </div>
        )}
      </section>

      {/* RESPONSIVE 2-COLUMN WORKSPACE */}
      <div className="grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)] gap-6 items-start">
        {/* Sidebar Navigation (sticky on desktop, horizontal scroll tabs on mobile) */}
        <aside className="lg:sticky lg:top-24 rounded-2xl bg-[#1c244b] text-white p-3 sm:p-4 space-y-3 shadow-sm">
          <nav className="flex lg:flex-col gap-1.5 overflow-x-auto no-scrollbar pb-1 lg:pb-0">
            {visibleNavItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`shrink-0 lg:w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                    active ? 'bg-[#146EBE] text-white shadow-sm' : 'text-sky-100/80 hover:bg-white/10'
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-white/15 text-[10px] font-bold tabular-nums">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="hidden lg:block pt-3 border-t border-white/15 space-y-2">
            <Link
              to="/luyen-tap/"
              className="w-full py-2.5 px-3 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/30 text-emerald-100 text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {tx({ vi: 'Đấu trường Luyện tập →', en: 'Practice Arena →', zh: '实战竞技场 →' })}
            </Link>
            <Link
              to={`/tu-sach-cua-toi/${isHubRoute && !currentUser ? '' : effectiveHandle}`}
              className="w-full py-2 px-3 rounded-xl bg-white/10 hover:bg-white/15 text-sky-100 text-xs font-semibold flex items-center justify-center gap-1.5"
            >
              <BookMarked className="w-3.5 h-3.5 text-amber-300" />
              {tx({ vi: 'Mở Tủ sách Cá nhân', en: 'Open Personal Bookshelf', zh: '打开个人书架' })}
            </Link>
          </div>
        </aside>

        {/* Main Tab Content */}
        <main className="space-y-6 min-w-0">
          {activeTab === 'overview' && (
            <>
              {/* Learning Goal Card */}
              {(profileConfig.target_goal || currentUser?.targetGoal) && (
                <div className="p-5 rounded-2xl bg-paper-50 dark:bg-ink-900 border border-paper-300 dark:border-ink-800 space-y-1">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#146EBE] dark:text-sky-400">
                    {tx({ vi: 'Mục tiêu Học tập', en: 'Learning Goal', zh: '学习目标' })}
                  </div>
                  <p className="text-sm font-semibold text-ink-950 dark:text-paper-50">
                    {profileConfig.target_goal || currentUser?.targetGoal}
                  </p>
                </div>
              )}

              {/* 3-Pillar Mastery Bars */}
              {isOwnerWorkspace && (
                <section className="p-5 sm:p-6 rounded-2xl bg-paper-50 dark:bg-ink-900 border border-paper-300 dark:border-ink-800 space-y-4">
                  <h2 className="font-serif text-base sm:text-lg font-bold text-ink-950 dark:text-paper-50">
                    {tx({
                      vi: 'Độ vững kiến thức theo 3 Trụ cột (Kinh tế số • Blockchain • AI)',
                      en: 'Domain Mastery across 3 Pillars (Digital Economy • Blockchain • AI)',
                      zh: '三大支柱领域掌握度 (数字经济 • 区块链 • AI)',
                    })}
                  </h2>
                  <div className="space-y-3.5">
                    {domainBreakdown.map((d) => (
                      <div key={d.dom} className="space-y-1.5">
                        <div className="flex justify-between text-xs font-semibold">
                          <span className="text-ink-900 dark:text-paper-100">{d.label}</span>
                          <span className="tabular-nums text-[#146EBE] dark:text-sky-400">
                            {d.pct}% (
                            {isEn
                              ? `${d.missedQ} to review`
                              : lang === 'zh'
                                ? `${d.missedQ} 题待复习`
                                : `${d.missedQ} lỗi cần vá`}
                            )
                          </span>
                        </div>
                        <div className="h-2.5 rounded-full bg-paper-200 dark:bg-ink-800 overflow-hidden">
                          <div
                            className="h-full bg-[#146EBE] rounded-full transition-all"
                            style={{ width: `${d.pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Dynamic Achievement Badges */}
              <section className="p-5 sm:p-6 rounded-2xl bg-paper-50 dark:bg-ink-900 border border-paper-300 dark:border-ink-800 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-serif text-base sm:text-lg font-bold text-ink-950 dark:text-paper-50 flex items-center gap-2">
                    <Award className="w-5 h-5 text-amber-500" />
                    {tx({ vi: 'Huy hiệu Thành tựu', en: 'Achievement Badges', zh: '成就徽章' })}
                  </h2>
                  <span className="text-xs font-bold text-ink-500 tabular-nums">
                    {badges.filter((b) => b.unlocked).length}/{badges.length}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {badges.map((b) => (
                    <div
                      key={b.id}
                      className={`p-3.5 rounded-xl border space-y-1 transition-opacity ${
                        b.unlocked
                          ? BADGE_TONE_CLASSES[b.tone]
                          : 'border-paper-200 dark:border-ink-800 bg-paper-100/60 dark:bg-ink-950/60 text-ink-400 opacity-70'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs font-bold">
                        <span>{b.label}</span>
                        {b.unlocked ? <Check className="w-3.5 h-3.5 shrink-0" /> : <Lock className="w-3 h-3 shrink-0" />}
                      </div>
                      <p className="text-[11px] leading-snug opacity-85">{b.description}</p>
                    </div>
                  ))}
                </div>
              </section>

              {/* Today's Practice Quests */}
              {isOwnerWorkspace && quests && (
                <section className="p-5 sm:p-6 rounded-2xl bg-paper-50 dark:bg-ink-900 border border-paper-300 dark:border-ink-800 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-serif text-base sm:text-lg font-bold text-ink-950 dark:text-paper-50">
                      {tx({
                        vi: 'Nhiệm vụ Luyện tập Hôm nay',
                        en: "Today's Practice Quests",
                        zh: '今日练习任务',
                      })}
                    </h2>
                    <Link
                      to="/luyen-tap/"
                      className="text-xs font-bold text-[#146EBE] dark:text-sky-400 hover:underline"
                    >
                      {tx({ vi: 'Vào luyện tập →', en: 'Start practice →', zh: '开始练习 →' })}
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {quests.quests.map((q) => {
                      const pct = Math.min(100, Math.round((q.current / Math.max(1, q.target)) * 100));
                      return (
                        <div
                          key={q.id}
                          className="p-4 rounded-xl border border-paper-200 dark:border-ink-800 bg-paper-100/70 dark:bg-ink-950 space-y-2"
                        >
                          <div className="text-xs font-bold text-ink-950 dark:text-paper-100">
                            {q.title}
                          </div>
                          <div className="h-1.5 rounded-full bg-paper-200 dark:bg-ink-800 overflow-hidden">
                            <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${pct}%` }} />
                          </div>
                          <div className="text-[11px] text-ink-500 tabular-nums">
                            {q.current}/{q.target} • +{q.rewardVne} VNE
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Recent VNE Points Ledger */}
              {isOwnerWorkspace && pointEvents.length > 0 && (
                <section className="p-5 sm:p-6 rounded-2xl bg-paper-50 dark:bg-ink-900 border border-paper-300 dark:border-ink-800 space-y-3">
                  <h2 className="font-serif text-base sm:text-lg font-bold text-ink-950 dark:text-paper-50">
                    {tx({
                      vi: 'Nhật ký Biến động VNE Points gần đây',
                      en: 'Recent VNE Points Activity',
                      zh: '近期 VNE 积分变动记录',
                    })}
                  </h2>
                  <div className="divide-y divide-paper-200 dark:divide-ink-800">
                    {pointEvents.map((ev) => (
                      <div key={ev.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                        <span className="text-ink-800 dark:text-paper-200 truncate">{ev.reason}</span>
                        <span
                          className={`font-mono font-bold tabular-nums shrink-0 ${
                            ev.delta >= 0
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {ev.delta >= 0 ? `+${ev.delta}` : ev.delta} VNE
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </>
          )}

          {activeTab === 'bookshelf' && (
            <div className="space-y-6">
              {/* 1-of-1 Book NFTs owned by this profile */}
              <section className="p-5 sm:p-6 rounded-2xl bg-paper-50 dark:bg-ink-900 border border-paper-300 dark:border-ink-800 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-serif text-base sm:text-lg font-bold text-ink-950 dark:text-paper-50 flex items-center gap-2">
                    <Award className="w-5 h-5 text-amber-500" />
                    {tx({
                      vi: `Bộ sưu tập NFT Sách Độc bản 1/1 (${ownerNfts.length})`,
                      en: `1-of-1 Book NFT Collection (${ownerNfts.length})`,
                      zh: `1/1 独家图书 NFT 收藏 (${ownerNfts.length})`,
                    })}
                  </h2>
                  <Link
                    to="/thu-vien-sach/"
                    className="text-xs font-bold text-[#146EBE] dark:text-sky-400 hover:underline"
                  >
                    {tx({ vi: 'Khám phá Thư viện →', en: 'Explore Library →', zh: '探索图书馆 →' })}
                  </Link>
                </div>

                {ownerNfts.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-paper-300 dark:border-ink-700 p-8 text-center space-y-2">
                    <Sparkles className="w-7 h-7 text-amber-500 mx-auto" />
                    <p className="text-xs sm:text-sm text-ink-600 dark:text-ink-400">
                      {tx({
                        vi: 'Hồ sơ này chưa trưng bày NFT Sách Độc bản (1/1) nào.',
                        en: 'No 1-of-1 Book NFTs have been minted on this profile yet.',
                        zh: '此档案暂未铸造任何 1/1 独家图书 NFT。',
                      })}
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {ownerNfts.map((nft) => {
                      const localized = getProductBySlug(nft.book_slug, lang);
                      const { src: coverSrc, isFallbackLogo } = resolveCoverOrLogo(
                        localized?.cover_image ?? nft.cover_image,
                      );
                      return (
                        <div
                          key={nft.verify_code}
                          className="rounded-xl border border-paper-300 dark:border-ink-800 bg-paper-100/60 dark:bg-ink-950 p-4 space-y-3"
                        >
                          <div className="flex items-start gap-3">
                            <div className="w-16 h-20 rounded-lg bg-white dark:bg-ink-900 border border-paper-200 dark:border-ink-800 flex items-center justify-center overflow-hidden p-1 shrink-0">
                              <img
                                src={coverSrc}
                                alt={localized?.title || nft.book_title}
                                onError={handleCoverImageError}
                                className={
                                  isFallbackLogo
                                    ? 'w-full h-full object-contain p-1'
                                    : 'w-full h-full object-contain'
                                }
                              />
                            </div>
                            <div className="min-w-0 space-y-1">
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-800 dark:text-amber-300 text-[10px] font-bold">
                                Token #{nft.token_id} • 1-of-1
                              </span>
                              <h3 className="font-serif text-sm font-bold text-ink-950 dark:text-paper-50 line-clamp-2">
                                {localized?.title || nft.book_title}
                              </h3>
                              <div className="text-[11px] font-mono text-ink-500">
                                {formatShortWallet(nft.owner_address)}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center justify-between pt-2 border-t border-paper-200 dark:border-ink-800 text-xs">
                            <span className="text-[11px] text-ink-500 truncate">{nft.network}</span>
                            <Link
                              to={`/verify/${nft.verify_code}`}
                              className="inline-flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-400 hover:underline shrink-0"
                            >
                              {tx({ vi: 'Xác thực 1/1', en: 'Verify 1/1', zh: '验证 1/1' })}
                              <ExternalLink className="w-3.5 h-3.5" />
                            </Link>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* Personal Bookshelf Summary */}
              <section className="p-5 sm:p-6 rounded-2xl bg-paper-50 dark:bg-ink-900 border border-paper-300 dark:border-ink-800 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-serif text-base sm:text-lg font-bold text-ink-950 dark:text-paper-50 flex items-center gap-2">
                    <BookMarked className="w-5 h-5 text-emerald-600" />
                    {tx({
                      vi: `Tủ sách Cá nhân (${activeShelfBooks.length})`,
                      en: `Personal Bookshelf (${activeShelfBooks.length})`,
                      zh: `个人书架 (${activeShelfBooks.length})`,
                    })}
                  </h2>
                  <Link
                    to={`/tu-sach-cua-toi/${isHubRoute && !currentUser ? '' : effectiveHandle}`}
                    className="text-xs font-bold text-[#146EBE] dark:text-sky-400 hover:underline"
                  >
                    {tx({ vi: 'Xem đầy đủ Tủ sách →', en: 'Open Full Bookshelf →', zh: '打开完整书架 →' })}
                  </Link>
                </div>

                {activeShelfBooks.length === 0 ? (
                  <p className="text-xs text-ink-500">
                    {tx({
                      vi: 'Chưa có sách nào trong tủ sách cá nhân.',
                      en: 'No books added to this bookshelf yet.',
                      zh: '书架上暂无图书。',
                    })}
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {activeShelfBooks.slice(0, 8).map((book) => {
                      const { src: coverSrc } = resolveCoverOrLogo(book.coverImage);
                      return (
                        <div
                          key={book.id}
                          className="p-3 rounded-xl border border-paper-200 dark:border-ink-800 bg-paper-100/60 dark:bg-ink-950 flex gap-3 items-center"
                        >
                          <img
                            src={coverSrc}
                            alt={book.title}
                            onError={handleCoverImageError}
                            className="w-12 h-16 object-contain rounded-md bg-white dark:bg-ink-900 border border-paper-200 dark:border-ink-800 shrink-0"
                          />
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="text-xs font-bold text-ink-950 dark:text-paper-50 line-clamp-1">
                              {book.title}
                            </div>
                            <div className="h-1.5 rounded-full bg-paper-200 dark:bg-ink-800 overflow-hidden">
                              <div
                                className="h-full bg-emerald-500 rounded-full"
                                style={{ width: `${Math.min(100, book.progressPct || 0)}%` }}
                              />
                            </div>
                            <div className="text-[10px] text-ink-500 tabular-nums">
                              {book.progressPct || 0}% • {book.readingExp || 0} EXP
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            </div>
          )}

          {activeTab === 'mistakes' && isOwnerWorkspace && (
            <section className="p-5 sm:p-6 rounded-2xl bg-paper-50 dark:bg-ink-900 border border-paper-300 dark:border-ink-800 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-serif text-base sm:text-lg font-bold text-ink-950 dark:text-paper-50">
                  {tx({ vi: 'Kho Lỗi sai (Mistake Vault)', en: 'Mistake Vault', zh: '错题库' })}
                </h2>
                <div className="flex flex-wrap gap-1.5 text-[11px] font-bold">
                  {(
                    [
                      ['all', tx({ vi: 'Tất cả', en: 'All', zh: '全部' })],
                      ['kinh-te-so', tx({ vi: 'Kinh tế số', en: 'Digital Econ', zh: '数字经济' })],
                      ['blockchain', 'Blockchain'],
                      ['ai', 'AI'],
                    ] as const
                  ).map(([val, lbl]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setMistakeDomain(val)}
                      className={`px-3 py-1 rounded-full border transition-colors ${
                        mistakeDomain === val
                          ? 'bg-[#146EBE] border-[#146EBE] text-white'
                          : 'border-paper-300 dark:border-ink-700 text-ink-600 dark:text-ink-300'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>

              {filteredMistakes.length === 0 ? (
                <div className="p-8 rounded-xl border border-dashed border-paper-300 dark:border-ink-700 text-center space-y-3">
                  <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                    {tx({
                      vi: 'Tuyệt vời! Không còn lỗi sai nào cần ôn trong mục này.',
                      en: 'Great job! Zero pending mistakes in this domain.',
                      zh: '太棒了！该领域暂无待复习错题。',
                    })}
                  </p>
                  <Link
                    to="/luyen-tap/"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#146EBE] text-white text-xs font-bold"
                  >
                    {tx({
                      vi: 'Thử thách Đấu trường Tri thức',
                      en: 'Challenge Knowledge Arena',
                      zh: '挑战知识竞技场',
                    })}
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredMistakes.map((m) => (
                    <div
                      key={m.id}
                      className="p-4 rounded-xl bg-white dark:bg-ink-950 border border-amber-200 dark:border-amber-900/50 space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-[#146EBE] dark:text-sky-400">
                          {m.question.domainLabel}
                        </span>
                        <span className="text-amber-700 dark:text-amber-400 font-semibold">
                          {isEn
                            ? `Missed ${m.mistakeCount}x`
                            : lang === 'zh'
                              ? `错误 ${m.mistakeCount} 次`
                              : `Sai ${m.mistakeCount} lần`}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm font-bold text-ink-950 dark:text-paper-50">
                        {m.question.prompt}
                      </p>
                      <p className="text-xs text-emerald-700 dark:text-emerald-400">
                        {tx({ vi: 'Đáp án đúng: ', en: 'Correct answer: ', zh: '正确答案：' })}
                        {m.question.options[m.question.correctIndex]}
                      </p>
                      {m.question.explanation && (
                        <p className="text-[11px] text-ink-600 dark:text-ink-400 leading-relaxed">
                          {m.question.explanation}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {activeTab === 'bookmarks' && isOwnerWorkspace && (
            <section className="p-5 sm:p-6 rounded-2xl bg-paper-50 dark:bg-ink-900 border border-paper-300 dark:border-ink-800 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-serif text-base sm:text-lg font-bold text-ink-950 dark:text-paper-50">
                  {tx({ vi: 'Thuật ngữ đã lưu', en: 'Saved Terms', zh: '已保存术语' })}
                </h2>
                <div className="relative w-full sm:w-64">
                  <Search className="w-3.5 h-3.5 text-ink-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={bookmarkSearch}
                    onChange={(e) => setBookmarkSearch(e.target.value)}
                    placeholder={tx({ vi: 'Lọc thuật ngữ...', en: 'Filter terms...', zh: '筛选术语...' })}
                    className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 text-xs"
                  />
                </div>
              </div>

              {filteredBookmarks.length === 0 ? (
                <p className="text-xs text-ink-500">
                  {tx({
                    vi: 'Chưa có thuật ngữ phù hợp. Mở Từ điển và bấm “Lưu lại” để thêm vào đây.',
                    en: 'No matching saved terms. Open the Lexicon and click Save to add terms here.',
                    zh: '暂无匹配的已保存术语。请打开词典并点击“保存”。',
                  })}
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {filteredBookmarks.map((t) => (
                    <Link
                      key={t.slug}
                      to={`/tu-dien/${t.slug}/`}
                      className="p-4 rounded-xl bg-white dark:bg-ink-950 border border-paper-200 dark:border-ink-800 hover:border-[#146EBE] transition-colors space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="text-xs font-bold text-ink-950 dark:text-paper-50">{t.term}</div>
                        {masteredSlugs.includes(t.slug) && (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">
                            {tx({ vi: 'Đã nắm vững', en: 'Mastered', zh: '已掌握' })}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-[#146EBE] dark:text-sky-400 line-clamp-2">
                        {isEn ? t.coreDefinitionEn : t.vietnamese}
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          )}

          {activeTab === 'unlocked' && isOwnerWorkspace && (
            <section className="p-5 sm:p-6 rounded-2xl bg-paper-50 dark:bg-ink-900 border border-paper-300 dark:border-ink-800 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-serif text-base sm:text-lg font-bold text-ink-950 dark:text-paper-50">
                  {tx({
                    vi: `Tài nguyên đã mở khóa (${unlockedKeys.length})`,
                    en: `Unlocked Resources (${unlockedKeys.length})`,
                    zh: `已解锁资源 (${unlockedKeys.length})`,
                  })}
                </h2>
                <div className="flex flex-wrap gap-1.5 text-[11px] font-bold">
                  {(
                    [
                      ['all', tx({ vi: 'Tất cả', en: 'All', zh: '全部' })],
                      ['book', tx({ vi: 'Sách & Ebook', en: 'Books', zh: '图书' })],
                      ['course', tx({ vi: 'Khóa học', en: 'Courses', zh: '课程' })],
                      ['skill', 'AI Skills'],
                    ] as const
                  ).map(([cat, lbl]) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setResourceFilter(cat)}
                      className={`px-3 py-1 rounded-full border transition-colors ${
                        resourceFilter === cat
                          ? 'bg-[#146EBE] border-[#146EBE] text-white'
                          : 'border-paper-300 dark:border-ink-700 text-ink-600 dark:text-ink-300'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>

              {filteredResources.length === 0 ? (
                <p className="text-xs text-ink-500">
                  {tx({
                    vi: 'Chưa có tài nguyên nào trong nhóm này được mở khóa bằng VNE Points.',
                    en: 'No resources unlocked with VNE Points in this category yet.',
                    zh: '此分类下暂未使用 VNE 积分解锁任何资源。',
                  })}
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {filteredResources.map((res) => {
                    const { src: coverSrc } = resolveCoverOrLogo(res.coverImage);
                    return (
                      <Link
                        key={res.key}
                        to={res.href}
                        className="p-3.5 rounded-xl bg-white dark:bg-ink-950 border border-paper-200 dark:border-ink-800 hover:border-[#146EBE] transition-colors flex items-center gap-3"
                      >
                        {res.coverImage ? (
                          <img
                            src={coverSrc}
                            alt={res.title}
                            onError={handleCoverImageError}
                            className="w-12 h-14 object-contain rounded-lg bg-paper-100 dark:bg-ink-900 border border-paper-200 dark:border-ink-800 shrink-0"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-xl bg-[#146EBE]/10 text-[#146EBE] dark:text-sky-300 flex items-center justify-center shrink-0">
                            {res.category === 'skill' ? (
                              <Sparkles className="w-5 h-5" />
                            ) : res.category === 'course' ? (
                              <GraduationCap className="w-5 h-5" />
                            ) : (
                              <BookOpen className="w-5 h-5" />
                            )}
                          </div>
                        )}
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="text-[10px] font-bold uppercase tracking-wide text-[#146EBE] dark:text-sky-400">
                            {res.subtitle}
                          </div>
                          <div className="text-xs font-bold text-ink-950 dark:text-paper-50 line-clamp-2">
                            {res.title}
                          </div>
                        </div>
                        <ExternalLink className="w-3.5 h-3.5 text-ink-400 shrink-0" />
                      </Link>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {activeTab === 'settings' && isMe && (
            <ProfileSettingsTab
              profileConfig={profileConfig}
              currentUser={currentUser}
              liveStats={liveStats}
              onProfileUpdated={(next) => setProfileConfig(next)}
              onHandleChanged={(newHandle) => navigate(getPublicProfilePath(newHandle), { replace: true })}
              onStatusMessage={(msg, tone) => setStatusBanner({ msg, tone })}
            />
          )}
        </main>
      </div>

      {/* Community Members Strip on Guest /user/ Hub */}
      {isHubRoute && !currentUser && communityProfiles.length > 0 && (
        <section className="space-y-4 pt-4">
          <h2 className="font-serif text-xl font-bold text-ink-950 dark:text-paper-50">
            {tx({
              vi: 'Thành viên nổi bật trong cộng đồng VNEconomics',
              en: 'Featured VNEconomics Community Members',
              zh: 'VNEconomics 社区精选成员',
            })}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {communityProfiles.slice(0, 8).map((member) => {
              const h = member.custom_handle || member.original_handle;
              return (
                <Link
                  key={h}
                  to={getPublicProfilePath(h)}
                  className="p-4 rounded-2xl bg-paper-50 dark:bg-ink-900 border border-paper-300 dark:border-ink-800 hover:border-[#146EBE] transition-colors flex items-center gap-3"
                >
                  {member.avatar_url ? (
                    <img
                      src={member.avatar_url}
                      alt={member.display_name}
                      className="w-11 h-11 rounded-xl object-cover shrink-0"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-xl bg-[#146EBE]/10 text-[#146EBE] font-bold flex items-center justify-center shrink-0">
                      {(member.display_name || h).charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-ink-950 dark:text-paper-50 truncate">
                      {cleanDisplayName(member.display_name, h)}
                    </div>
                    <div className="text-[11px] font-mono text-[#146EBE] dark:text-sky-400 truncate">
                      /user/{h}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <AuthModal
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        onSuccess={handleAuthSuccess}
      />
    </div>
  );
};
