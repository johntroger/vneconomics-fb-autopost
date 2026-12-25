import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Award,
  BookMarked,
  BookOpen,
  Calendar,
  Check,
  Coins,
  Copy,
  ExternalLink,
  Globe,
  Heart,
  Loader2,
  Lock,
  MapPin,
  MessageSquare,
  NotebookPen,
  Plus,
  Search,
  Send,
  Share2,
  Star,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import type { CatalogProduct } from '../../core/data/catalogTypes.ts';
import { handleCoverImageError, resolveCoverOrLogo } from '../../core/data/media.ts';
import { getProductBySlug, getProducts } from '../../core/data/products.ts';
import { useTranslation } from '../../core/i18n/index.ts';
import { useSEO } from '../../core/seo/useSEO.ts';
import { useDebouncedValue } from '../../core/utils/storageSchema.ts';
import { getSavedProfile } from '../account/accountService.ts';
import {
  getCurrentUserOriginalHandle,
  getCurrentUserPublicHandle,
  getPublicProfile,
  getPublicProfilePath,
  normalizeHandle,
} from '../account/publicProfileService.ts';
import { getPointsState, POINTS_UPDATED_EVENT } from '../game/vneGameService.ts';
import { BookNftMintModal } from '../library/BookNftMintModal.tsx';
import {
  BOOK_NFTS_UPDATED_EVENT,
  getAllBookNfts,
  type BookNftRecord,
} from '../library/bookNftRegistryService.ts';
import { BookshelfNftGalleryTab } from './BookshelfNftGalleryTab.tsx';
import { DailyReadingQuestsHud } from './DailyReadingQuestsHud.tsx';
import {
  addBookshelfNote,
  addCatalogBookToShelf,
  addCustomBookToShelf,
  addNoteDiscussion,
  BOOKSHELF_UPDATED_EVENT,
  calculateReaderRank,
  claimDailyReadingBonus,
  claimDailyReadingCheckin,
  deleteBookshelfNote,
  deleteNoteDiscussion,
  fetchCommunityBookshelfProfiles,
  fetchPublicBookshelf,
  getBookshelfNotes,
  getDailyReadingQuests,
  getNoteDiscussions,
  getNoteLikeSummary,
  getPublicBookshelfPath,
  getPublicBookshelfUrl,
  logReadingSession,
  removeBookFromShelf,
  syncBookshelfFromServer,
  syncBookshelfWithOwnedResources,
  toggleNoteLike,
  updateBookStatus,
  type BookNoteTag,
  type BookReadingStatus,
  type BookshelfBook,
  type BookshelfNoteEntry,
  type CommunityBookshelfSummary,
  type PublicBookshelfPayload,
} from './bookshelfService.ts';
import { tx } from '../../core/i18n/i18nService.ts';

type ShelfFilter = 'all' | BookReadingStatus;
type PersonalWallView = 'reflections_wall' | 'nft_gallery';

const NOTE_TAG_LABELS: Record<'vi' | 'en', Record<BookNoteTag, string>> = {
  vi: {
    insight: 'Cảm nhận sau khi đọc',
    quote: 'Trích dẫn tâm đắc',
    summary: 'Đúc kết cốt lõi',
    question: 'Câu hỏi mở cùng bàn luận',
  },
  en: {
    insight: 'Reading Reflection',
    quote: 'Favorite Quote',
    summary: 'Key Takeaway',
    question: 'Open Discussion Question',
  },
};

const STATUS_LABELS: Record<'vi' | 'en', Record<BookReadingStatus, string>> = {
  vi: {
    want_to_read: 'Muốn đọc',
    reading: 'Đang đọc',
    completed: 'Đã đọc xong',
  },
  en: {
    want_to_read: 'Want to Read',
    reading: 'Reading',
    completed: 'Completed',
  },
};

export const MyBookshelfPage: React.FC = () => {
  const { lang, isEn } = useTranslation();
  const routeParams = useParams();
  const rawSubPath = (routeParams['*'] || '').replace(/^\/+|\/+$/g, '');
  const publicHandle = normalizeHandle(rawSubPath.split('/')[0] || '');
  const isPublicView = Boolean(publicHandle);

  const catalogProducts = useMemo(() => getProducts(lang), [lang]);
  const savedAccount = getSavedProfile();
  const myPublicHandle = getCurrentUserPublicHandle();
  const myOrigHandle = getCurrentUserOriginalHandle();
  const isSignedIn = Boolean(savedAccount && (myPublicHandle || myOrigHandle));

  const [books, setBooks] = useState<BookshelfBook[]>(() => syncBookshelfWithOwnedResources(lang));
  const [notes, setNotes] = useState<BookshelfNoteEntry[]>(() => getBookshelfNotes());
  const [quests, setQuests] = useState(() => getDailyReadingQuests());
  const [bookNfts, setBookNfts] = useState<BookNftRecord[]>(() => getAllBookNfts());
  const [points, setPoints] = useState(() => getPointsState().totalPoints);
  const [socialTick, setSocialTick] = useState(0);

  // Personal Wall State
  const [wallView, setWallView] = useState<PersonalWallView>('reflections_wall');
  const [statusFilter, setStatusFilter] = useState<ShelfFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBookFilterId, setSelectedBookFilterId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ ok: boolean; msg: string; showAccountCta?: boolean } | null>(null);

  // Public Profile & Community State
  const [copiedShareUrl, setCopiedShareUrl] = useState(false);
  const [publicPayload, setPublicPayload] = useState<PublicBookshelfPayload | null>(null);
  const [publicLoading, setPublicLoading] = useState(false);
  const [communityShelves, setCommunityShelves] = useState<CommunityBookshelfSummary[]>([]);

  // Discussion Drafts per Note ID
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [commentBusyNoteId, setCommentBusyNoteId] = useState<string | null>(null);

  // Add Book Modal
  const [isAddBookOpen, setIsAddBookOpen] = useState(false);
  const [addMode, setAddMode] = useState<'catalog' | 'custom'>('catalog');
  const [selectedCatalogSlug, setSelectedCatalogSlug] = useState('');
  const [customTitle, setCustomTitle] = useState('');
  const [customAuthor, setCustomAuthor] = useState('');
  const [newStatus, setNewStatus] = useState<BookReadingStatus>('reading');
  const [newGoal, setNewGoal] = useState('');

  // Add Reflection / Note Modal
  const [isAddNoteOpen, setIsAddNoteOpen] = useState(false);
  const [noteBookId, setNoteBookId] = useState('');
  const [noteTag, setNoteTag] = useState<BookNoteTag>('insight');
  const [noteRating, setNoteRating] = useState<number>(5);
  const [noteChapter, setNoteChapter] = useState('');
  const [noteBody, setNoteBody] = useState('');

  // Mint Book NFT Modal
  const [nftModalBook, setNftModalBook] = useState<CatalogProduct | null>(null);

  const effectiveOwnerHandle = isPublicView
    ? publicPayload?.owner.handle || publicHandle
    : myPublicHandle || myOrigHandle || 'me';

  const myLocalProfile = useMemo(
    () => (myPublicHandle ? getPublicProfile(myPublicHandle) : null),
    [myPublicHandle],
  );

  const ownerDisplay = useMemo(() => {
    if (isPublicView && publicPayload?.owner) {
      return publicPayload.owner;
    }
    const handle = myPublicHandle || myOrigHandle || '';
    return {
      handle,
      originalHandle: myOrigHandle || handle,
      displayName:
        myLocalProfile?.display_name ||
        savedAccount?.displayName ||
        (tx({ vi: "Tủ Sách Cá Nhân Của Tôi", en: "My Personal Bookshelf", zh: "我的个人书架" })),
      bio:
        myLocalProfile?.bio ||
        (tx({ vi: "Không gian đọc sách cá nhân: lưu giữ cảm nhận sau mỗi cuốn sách trong tủ và trao đổi góc nhìn cùng cộng đồng độc giả VNEconomics.", en: "Personal reading space: storing reflections, favorite quotes, and side-by-side book discussions with fellow VNEconomics readers.", zh: "个人阅读空间：存储心得感悟、喜爱引言，并与 VNEconomics 读者伙伴并肩探讨书籍。" })),
      location: myLocalProfile?.location || 'Việt Nam',
      specialtyTag: myLocalProfile?.specialty_tag || 'VNEconomics Reader',
      avatarUrl: myLocalProfile?.avatar_url || '',
    };
  }, [isPublicView, publicPayload, myPublicHandle, myOrigHandle, myLocalProfile, savedAccount, isEn]);

  useSEO({
    title: isPublicView
      ? tx({ vi: `Tủ Sách Cá Nhân của ${ownerDisplay.displayName} | VNEconomics`, en: `${ownerDisplay.displayName}'s Personal Bookshelf | VNEconomics`, zh: `${ownerDisplay.displayName} 的个人书架 | VNEconomics` })
      : tx({ vi: "Tủ Sách Cá Nhân & Cảm Nhận Đọc Sách | VNEconomics", en: "Personal Bookshelf & Reading Reflections | VNEconomics", zh: "个人书架与阅读感悟 | VNEconomics" }),
    description: ownerDisplay.bio,
    canonicalPath: isPublicView ? `/tu-sach-cua-toi/${publicHandle}` : '/tu-sach-cua-toi/',
  });

  useEffect(() => {
    void fetchCommunityBookshelfProfiles().then(setCommunityShelves);
  }, []);

  useEffect(() => {
    if (!isPublicView) {
      setPublicPayload(null);
      setPublicLoading(false);
      return;
    }
    let cancelled = false;
    setPublicLoading(true);
    setSelectedBookFilterId(null);
    void fetchPublicBookshelf(publicHandle).then((res) => {
      if (!cancelled) {
        setPublicPayload(res);
        setPublicLoading(false);
        setSocialTick((t) => t + 1);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [isPublicView, publicHandle]);

  useEffect(() => {
    const syncAll = () => {
      if (!isPublicView) {
        setBooks(syncBookshelfWithOwnedResources(lang));
        setNotes(getBookshelfNotes());
        setQuests(getDailyReadingQuests());
      }
      setSocialTick((t) => t + 1);
    };
    const syncPoints = () => setPoints(getPointsState().totalPoints);
    const syncNfts = () => setBookNfts(getAllBookNfts());

    if (!isPublicView) {
      setBooks(syncBookshelfWithOwnedResources(lang));
      void syncBookshelfFromServer();
    }

    window.addEventListener(BOOKSHELF_UPDATED_EVENT, syncAll);
    window.addEventListener(POINTS_UPDATED_EVENT, syncPoints);
    window.addEventListener(BOOK_NFTS_UPDATED_EVENT, syncNfts);
    return () => {
      window.removeEventListener(BOOKSHELF_UPDATED_EVENT, syncAll);
      window.removeEventListener(POINTS_UPDATED_EVENT, syncPoints);
      window.removeEventListener(BOOK_NFTS_UPDATED_EVENT, syncNfts);
    };
  }, [lang, isPublicView]);

  const activeBooks = useMemo(
    () =>
      // Tên sách và chuyên mục đi theo ngôn ngữ đang xem, không theo ngôn ngữ lúc lưu vào tủ.
      (isPublicView ? publicPayload?.books ?? [] : books).map((b) => {
        const product = b.bookSlug ? getProductBySlug(b.bookSlug, lang) : undefined;
        return product ? { ...b, title: product.title, authorOrCategory: product.category_name } : b;
      }),
    [isPublicView, publicPayload, books, lang],
  );
  const activeNotes = useMemo(
    () => (isPublicView ? publicPayload?.notes ?? [] : notes),
    [isPublicView, publicPayload, notes],
  );

  const canManageShelf = !isPublicView || Boolean(publicPayload?.isMe);

  const bookNftMap = useMemo(() => {
    const map = new Map<string, BookNftRecord>();
    for (const r of bookNfts) map.set(r.book_slug, r);
    return map;
  }, [bookNfts]);

  const ownerMintedNfts = useMemo(() => {
    const targetHandle = normalizeHandle(ownerDisplay.handle);
    const targetName = (ownerDisplay.displayName || '').trim().toLowerCase();
    return bookNfts.filter((nft) => {
      const nOwner = (nft.owner_name || '').replace(/^@/, '').trim().toLowerCase();
      return (targetHandle && nOwner === targetHandle) || (targetName && nOwner === targetName);
    });
  }, [bookNfts, ownerDisplay]);

  const totalReadingExp = useMemo(
    () => activeBooks.reduce((sum, b) => sum + (b.readingExp || 0), 0),
    [activeBooks],
  );
  const completedCount = useMemo(
    () => activeBooks.filter((b) => b.status === 'completed').length,
    [activeBooks],
  );
  const rank = useMemo(() => calculateReaderRank(totalReadingExp, isEn), [totalReadingExp, isEn]);

  const debouncedSearch = useDebouncedValue(searchQuery, 150);
  const filteredBooks = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return activeBooks.filter((b) => {
      if (statusFilter !== 'all' && b.status !== statusFilter) return false;
      if (!q) return true;
      const localized = b.bookSlug ? getProductBySlug(b.bookSlug, lang) : undefined;
      const displayTitle = localized?.title || b.title;
      return (
        displayTitle.toLowerCase().includes(q) ||
        b.authorOrCategory.toLowerCase().includes(q)
      );
    });
  }, [activeBooks, statusFilter, debouncedSearch, lang]);

  const filteredNotes = useMemo(() => {
    if (!selectedBookFilterId) return activeNotes;
    return activeNotes.filter((n) => n.bookId === selectedBookFilterId);
  }, [activeNotes, selectedBookFilterId]);

  const bookByIdMap = useMemo(() => {
    const map = new Map<string, BookshelfBook>();
    for (const b of activeBooks) map.set(b.id, b);
    return map;
  }, [activeBooks]);

  const currentViewHandle = isPublicView ? publicHandle : myPublicHandle || myOrigHandle;
  const currentShareUrl = currentViewHandle ? getPublicBookshelfUrl(currentViewHandle) : '';

  const handleCopyBookshelfUrl = (urlToCopy: string) => {
    if (!urlToCopy) return;
    navigator.clipboard?.writeText(urlToCopy).catch(() => {});
    setCopiedShareUrl(true);
    setTimeout(() => setCopiedShareUrl(false), 2000);
  };

  const handleShareBookshelfUrl = async (urlToShare: string, titleText: string) => {
    if (!urlToShare) return;
    if (navigator.share) {
      try {
        await navigator.share({ title: titleText, url: urlToShare });
        return;
      } catch {
        // Fallback to copy
      }
    }
    handleCopyBookshelfUrl(urlToShare);
  };

  // Daily Reading Quests handlers
  const handleCheckin = () => {
    const next = claimDailyReadingCheckin();
    setQuests(next);
    setToast({
      ok: true,
      msg: tx({ vi: "Đã điểm danh đọc sách hôm nay (1/3)!", en: "Daily reading check-in completed (1/3)!", zh: "今日阅读签到已完成 (1/3)！" }),
    });
  };

  const handleClaimQuestBonus = () => {
    const res = claimDailyReadingBonus();
    setQuests(res.quests);
    setPoints(getPointsState().totalPoints);
    setToast({ ok: res.ok, msg: res.message, showAccountCta: res.requiresAccount });
  };

  const handleLogRead = (bookId: string) => {
    const res = logReadingSession(bookId, 15);
    setBooks(res.books);
    setQuests(res.quests);
    setToast({
      ok: true,
      msg: tx({ vi: `Đã cập nhật +15% tiến độ đọc (+${res.gainedExp} Reading EXP)!`, en: `+15% reading progress recorded (+${res.gainedExp} Reading EXP)!`, zh: `已记录 +15% 阅读进度（+${res.gainedExp} 阅读 EXP）！` }),
    });
  };

  const handleOpenNoteModal = (preselectedBookId?: string) => {
    const fallbackBookId = preselectedBookId || selectedBookFilterId || activeBooks[0]?.id || '';
    setNoteBookId(fallbackBookId);
    setNoteTag('insight');
    setNoteRating(5);
    setNoteChapter('');
    setNoteBody('');
    setIsAddNoteOpen(true);
  };

  const handleAddBookSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (addMode === 'catalog') {
      const target = catalogProducts.find((p) => p.slug === selectedCatalogSlug);
      if (!target) return;
      addCatalogBookToShelf(target, newStatus, newGoal);
      setBooks(syncBookshelfWithOwnedResources(lang));
      setToast({
        ok: true,
        msg: tx({ vi: `Đã thêm "${target.title}" vào Tủ sách cá nhân!`, en: `Added "${target.title}" to your shelf!`, zh: `已将《${target.title}》加入个人书架！` }),
      });
    } else {
      if (!customTitle.trim()) return;
      addCustomBookToShelf({
        title: customTitle,
        authorOrCategory: customAuthor || (tx({ vi: "Sách cá nhân", en: "Personal Book", zh: "个人书籍" })),
        status: newStatus,
        personalGoal: newGoal,
      });
      setBooks(syncBookshelfWithOwnedResources(lang));
      setToast({
        ok: true,
        msg: tx({ vi: `Đã thêm "${customTitle}" vào Tủ sách cá nhân!`, en: `Added "${customTitle}" to your shelf!`, zh: `已将《${customTitle}》加入个人书架！` }),
      });
    }
    setCustomTitle('');
    setCustomAuthor('');
    setNewGoal('');
    setIsAddBookOpen(false);
  };

  const handleAddNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteBody.trim()) return;
    const targetBook = activeBooks.find((b) => b.id === noteBookId);
    const res = addBookshelfNote({
      bookId: targetBook?.id || 'general',
      bookTitle: targetBook?.title || (tx({ vi: "Cảm nhận đọc sách chung", en: "General Reading Reflection", zh: "通用阅读感悟" })),
      tag: noteTag,
      rating: noteRating,
      note: noteBody,
      pageOrChapter: noteChapter,
    });
    setNotes(res.notes);
    setQuests(res.quests);
    setBooks(syncBookshelfWithOwnedResources(lang));
    setIsAddNoteOpen(false);
    setToast({
      ok: true,
      msg: tx({ vi: "Đã đăng cảm nhận sách lên Tủ sách cá nhân (+20 Reading EXP)!", en: "Published your book reflection (+20 Reading EXP)!", zh: "您的书籍感悟已发布至个人书架（+20 阅读经验值）！" }),
    });
  };

  const handleSubmitDiscussion = async (noteId: string) => {
    const draft = (commentDrafts[noteId] || '').trim();
    if (!draft) return;
    setCommentBusyNoteId(noteId);
    try {
      await addNoteDiscussion({
        ownerHandle: effectiveOwnerHandle,
        noteId,
        body: draft,
      });
      setCommentDrafts((prev) => ({ ...prev, [noteId]: '' }));
      setSocialTick((t) => t + 1);
    } catch (err) {
      setToast({
        ok: false,
        msg: err instanceof Error ? err.message : tx({ vi: "Không thể gửi bình luận.", en: "Unable to post comment.", zh: "无法发送评论。" }),
        showAccountCta: !isSignedIn,
      });
    } finally {
      setCommentBusyNoteId(null);
    }
  };

  const handleToggleLike = async (noteId: string) => {
    try {
      await toggleNoteLike({ ownerHandle: effectiveOwnerHandle, noteId });
      setSocialTick((t) => t + 1);
    } catch (err) {
      setToast({
        ok: false,
        msg: err instanceof Error ? err.message : tx({ vi: "Vui lòng đăng nhập.", en: "Sign in required.", zh: "需要登录。" }),
        showAccountCta: true,
      });
    }
  };

  const biLang: 'vi' | 'en' = lang === 'vi' ? 'vi' : 'en';
  const noteTags = NOTE_TAG_LABELS[biLang];
  const statusLabels = STATUS_LABELS[biLang];
  const selectedBookObj = selectedBookFilterId ? bookByIdMap.get(selectedBookFilterId) : null;

  // Keep reference to socialTick so memoized lookups stay fresh
  void socialTick;

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6 pb-14">
      {/* PERSONAL PROFILE HERO BANNER */}
      <section className="rounded-2xl bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#146EBE] text-white p-6 sm:p-8 space-y-5 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-start gap-4 max-w-3xl">
            {ownerDisplay.avatarUrl ? (
              <img
                src={ownerDisplay.avatarUrl}
                alt={ownerDisplay.displayName}
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-white/25 shrink-0"
              />
            ) : (
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/15 border-2 border-white/25 flex items-center justify-center font-serif text-2xl sm:text-3xl font-extrabold text-amber-300 shrink-0">
                {(ownerDisplay.displayName || 'V').charAt(0).toUpperCase()}
              </div>
            )}

            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 border border-white/20 text-[10px] font-bold uppercase tracking-wider">
                  <BookMarked className="w-3.5 h-3.5 text-amber-300" />
                  {tx({ vi: "Tủ Sách Cá Nhân", en: "Personal Reader Page", zh: "个人书架" })}
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/30 text-[10px] font-bold text-amber-200">
                  Lv.{rank.level} • {rank.title}
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/10 text-[10px] font-semibold text-sky-100">
                  <MapPin className="w-3 h-3" /> {ownerDisplay.location}
                </span>
              </div>

              <h1 className="font-serif text-2xl sm:text-3xl font-bold leading-tight">
                {ownerDisplay.displayName}
              </h1>
              {ownerDisplay.handle && (
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    to={getPublicProfilePath(ownerDisplay.handle)}
                    className="text-xs font-mono font-bold text-amber-300 hover:underline"
                  >
                    @{ownerDisplay.handle} • /user/{ownerDisplay.handle}
                  </Link>
                </div>
              )}
              <p className="text-xs sm:text-sm text-sky-100/90 leading-relaxed pt-0.5">
                {ownerDisplay.bio}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {canManageShelf && (
              <>
                <button
                  type="button"
                  onClick={() => handleOpenNoteModal()}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-ink-950 text-xs sm:text-sm font-bold shadow-sm transition-colors"
                >
                  <NotebookPen className="w-4 h-4" />
                  {tx({ vi: "Viết cảm nhận sách", en: "Write Book Reflection", zh: "撰写书评" })}
                </button>
                <button
                  type="button"
                  onClick={() => setIsAddBookOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs sm:text-sm font-bold transition-colors"
                >
                  <Plus className="w-4 h-4 text-amber-300" />
                  {tx({ vi: "Thêm sách vào Tủ", en: "Add Book", zh: "添加图书" })}
                </button>
              </>
            )}
            <Link
              to="/tu-sach-cong-cong/"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-500/25 hover:bg-emerald-500/35 border border-emerald-300/30 text-white text-xs sm:text-sm font-bold transition-colors"
            >
              <Globe className="w-4 h-4 text-emerald-300" />
              {tx({ vi: "Tủ sách Công cộng (NFT) →", en: "Public NFT Bookshelf →", zh: "公共 NFT 书架 →" })}
            </Link>
          </div>
        </div>

        {/* Shareable Personal URL Bar */}
        <div className="rounded-xl bg-black/25 border border-white/15 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          {currentShareUrl ? (
            <>
              <div className="flex items-center gap-2 min-w-0 text-xs">
                <Share2 className="w-4 h-4 text-emerald-300 shrink-0" />
                <span className="text-sky-100/80 font-semibold shrink-0">
                  {tx({ vi: "URL Tủ sách cá nhân:", en: "Personal Shelf URL:", zh: "个人书架链接：" })}
                </span>
                <span className="font-mono text-amber-300 truncate">{currentShareUrl}</span>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => handleCopyBookshelfUrl(currentShareUrl)}
                  className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white inline-flex items-center gap-1 transition-colors"
                >
                  {copiedShareUrl ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedShareUrl ? (tx({ vi: "Đã sao chép!", en: "Copied!", zh: "已复制！" })) : tx({ vi: "Sao chép link", en: "Copy Link", zh: "复制链接" })}
                </button>
                <button
                  type="button"
                  onClick={() => void handleShareBookshelfUrl(currentShareUrl, ownerDisplay.displayName)}
                  className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white inline-flex items-center gap-1 transition-colors"
                >
                  <Share2 className="w-3.5 h-3.5 text-sky-300" />
                  {tx({ vi: "Chia sẻ", en: "Share", zh: "分享" })}
                </button>
                {!isPublicView ? (
                  <Link
                    to={getPublicBookshelfPath(currentViewHandle)}
                    className="px-3 py-1.5 rounded-lg bg-emerald-500/25 hover:bg-emerald-500/35 border border-emerald-300/30 text-emerald-100 inline-flex items-center gap-1"
                  >
                    {tx({ vi: "Xem URL công khai", en: "Preview Public URL", zh: "预览公开链接" })} <ExternalLink className="w-3 h-3" />
                  </Link>
                ) : (
                  isSignedIn && (
                    <Link
                      to="/tu-sach-cua-toi/"
                      className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white inline-flex items-center gap-1"
                    >
                      {tx({ vi: "Về Tủ sách của tôi →", en: "My Own Shelf →", zh: "我的书架 →" })}
                    </Link>
                  )
                )}
              </div>
            </>
          ) : (
            <div className="w-full flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-sky-100/90">
                {tx({ vi: "Đăng nhập tài khoản để nhận URL Tủ sách cá nhân riêng và trao đổi cảm nhận cùng các độc giả khác.", en: "Sign in to claim your personal Bookshelf URL and exchange reflections with other readers.", zh: "登录以领取您的个人书架链接并与其他读者交流心得。" })}
              </span>
              <Link
                to="/tai-khoan/"
                className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-ink-950 font-bold"
              >
                {tx({ vi: "Đăng nhập nhận URL →", en: "Sign In →", zh: "登录获取链接 →" })}
              </Link>
            </div>
          )}
        </div>

        {/* Metrics Strip */}
        <div className={`grid grid-cols-2 ${!isPublicView ? 'sm:grid-cols-5' : 'sm:grid-cols-4'} gap-3`}>
          <div className="p-3 rounded-xl bg-white/10 border border-white/15">
            <div className="text-[11px] text-sky-100/80">{tx({ vi: "Sách trong Tủ", en: "Books in Shelf", zh: "书架藏书" })}</div>
            <div className="text-xl font-extrabold tabular-nums">{activeBooks.length}</div>
          </div>
          <div className="p-3 rounded-xl bg-white/10 border border-white/15">
            <div className="text-[11px] text-sky-100/80">{tx({ vi: "Bài cảm nhận", en: "Reflections", zh: "读后感" })}</div>
            <div className="text-xl font-extrabold tabular-nums text-amber-300">{activeNotes.length}</div>
          </div>
          <div className="p-3 rounded-xl bg-white/10 border border-white/15">
            <div className="text-[11px] text-sky-100/80">{tx({ vi: "Đã đọc xong", en: "Completed", zh: "已读完" })}</div>
            <div className="text-xl font-extrabold tabular-nums text-emerald-300">{completedCount}</div>
          </div>
          <div className="p-3 rounded-xl bg-white/10 border border-white/15">
            <div className="text-[11px] text-sky-100/80">{tx({ vi: "Điểm Đọc (EXP)", en: "Reading EXP", zh: "阅读经验值 (EXP)" })}</div>
            <div className="text-xl font-extrabold tabular-nums text-sky-200">{totalReadingExp}</div>
          </div>
          {!isPublicView && (
            <div className="p-3 rounded-xl bg-white/10 border border-white/15 col-span-2 sm:col-span-1">
              <div className="text-[11px] text-sky-100/80">{tx({ vi: "Số dư Ví VNE", en: "Wallet Balance", zh: "VNE 钱包余额" })}</div>
              <div className="text-xl font-extrabold tabular-nums inline-flex items-center gap-1 text-amber-300">
                <Coins className="w-4 h-4" /> {points} VNE
              </div>
            </div>
          )}
        </div>
      </section>

      {toast && (
        <div
          className={`p-3.5 rounded-xl border text-xs font-semibold flex flex-wrap items-center justify-between gap-2 ${
            toast.ok
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
              : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300'
          }`}
        >
          <div className="flex flex-wrap items-center gap-2">
            <span>{toast.msg}</span>
            {toast.showAccountCta && (
              <Link to="/tai-khoan/" className="underline font-bold text-[#146EBE]">
                {tx({ vi: "Đăng nhập tài khoản →", en: "Sign In / Register →", zh: "登录 / 注册 →" })}
              </Link>
            )}
          </div>
          <button type="button" onClick={() => setToast(null)} className="underline">
            {tx({ vi: "Ẩn", en: "Dismiss", zh: "忽略" })}
          </button>
        </div>
      )}

      {isPublicView && publicLoading && (
        <div className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-8 text-center flex items-center justify-center gap-2 text-xs font-semibold text-ink-500">
          <Loader2 className="w-4 h-4 animate-spin text-[#146EBE]" />
          <span>{tx({ vi: "Đang tải Tủ sách cá nhân...", en: "Loading personal bookshelf...", zh: "正在加载个人书架..." })}</span>
        </div>
      )}

      {/* Daily Reading Quests HUD (Owner personal habit tracker) */}
      {!isPublicView && (
        <DailyReadingQuestsHud
          isEn={isEn}
          quests={quests}
          onCheckin={handleCheckin}
          onOpenNoteModal={() => handleOpenNoteModal()}
          onClaimBonus={handleClaimQuestBonus}
        />
      )}

      {/* Mode Switcher: Reflections & Discussions Wall vs Owner's 1/1 NFTs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-paper-300 dark:border-ink-800 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setWallView('reflections_wall')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors ${
              wallView === 'reflections_wall'
                ? 'bg-[#146EBE] text-white shadow-xs'
                : 'bg-paper-100 dark:bg-ink-900 text-ink-700 dark:text-ink-300 border border-paper-300 dark:border-ink-800'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            {tx({ vi: `Tủ sách & Cảm nhận Độc giả (${activeNotes.length})`, en: `Shelf & Reading Reflections (${activeNotes.length})`, zh: `书架与阅读感悟（${activeNotes.length}）` })}
          </button>
          <button
            type="button"
            onClick={() => setWallView('nft_gallery')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors ${
              wallView === 'nft_gallery'
                ? 'bg-[#146EBE] text-white shadow-xs'
                : 'bg-paper-100 dark:bg-ink-900 text-ink-700 dark:text-ink-300 border border-paper-300 dark:border-ink-800'
            }`}
          >
            <Award className="w-4 h-4" />
            {tx({ vi: `NFT Sách Độc bản sở hữu (${ownerMintedNfts.length})`, en: `Collected 1/1 NFTs (${ownerMintedNfts.length})`, zh: `已收藏的 1/1 图书 NFT（${ownerMintedNfts.length}）` })}
          </button>
        </div>

        <Link
          to="/tu-sach-cong-cong/"
          className="text-xs font-bold text-[#146EBE] dark:text-sky-400 hover:underline inline-flex items-center gap-1"
        >
          <Globe className="w-3.5 h-3.5" />
          {tx({ vi: "Xem tất cả Sách NFT tại Tủ sách Công cộng →", en: "Browse All Community NFT Books →", zh: "浏览所有社区 NFT 图书 →" })}
        </Link>
      </div>

      {wallView === 'nft_gallery' ? (
        <BookshelfNftGalleryTab lang={lang} isEn={isEn} bookNfts={ownerMintedNfts} />
      ) : (
        /* PERSONAL PAGE MAIN LAYOUT: LEFT SHELF SIDEBAR + RIGHT SPLIT-CARD REFLECTIONS & DISCUSSIONS */
        <div className="flex flex-col lg:flex-row items-start gap-6">
          {/* LEFT COLUMN: PERSONAL BOOKSHELF LIST */}
          <aside className="w-full lg:w-80 xl:w-96 shrink-0 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-4 space-y-4 lg:sticky lg:top-20">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-serif text-base font-bold text-ink-950 dark:text-paper-50 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#146EBE]" />
                {tx({ vi: `Kệ sách cá nhân (${activeBooks.length})`, en: `Books in Shelf (${activeBooks.length})`, zh: `个人书架藏书（${activeBooks.length}）` })}
              </h2>
              {canManageShelf && (
                <button
                  type="button"
                  onClick={() => setIsAddBookOpen(true)}
                  className="px-2.5 py-1 rounded-lg bg-[#146EBE]/10 text-[#146EBE] dark:text-sky-300 text-xs font-bold hover:bg-[#146EBE]/20 inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> {tx({ vi: "Thêm", en: "Add", zh: "添加" })}
                </button>
              )}
            </div>

            {/* Search & Status Filter */}
            <div className="space-y-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-ink-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={tx({ vi: "Tìm sách trong tủ...", en: "Filter shelf books...", zh: "筛选书架图书..." })}
                  className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 text-xs"
                />
              </div>
              <div className="flex flex-wrap gap-1">
                {(
                  [
                    { id: 'all', label: tx({ vi: "Tất cả", en: "All", zh: "全部" }) },
                    { id: 'reading', label: tx({ vi: "Đang đọc", en: "Reading", zh: "阅读中" }) },
                    { id: 'completed', label: tx({ vi: "Đã xong", en: "Done", zh: "已完成" }) },
                    { id: 'want_to_read', label: tx({ vi: "Muốn đọc", en: "Wishlist", zh: "想读" }) },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setStatusFilter(f.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                      statusFilter === f.id
                        ? 'bg-[#146EBE] text-white'
                        : 'bg-paper-100 dark:bg-ink-950 text-ink-600 dark:text-ink-300 border border-paper-200 dark:border-ink-800'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Books List */}
            {filteredBooks.length === 0 ? (
              <div className="p-6 text-center rounded-xl border border-dashed border-paper-300 dark:border-ink-700 text-xs text-ink-500 space-y-2">
                <p>{tx({ vi: "Chưa có cuốn sách nào trong mục này.", en: "No books in this view yet.", zh: "此视图中暂无图书。" })}</p>
                {canManageShelf && (
                  <button
                    type="button"
                    onClick={() => setIsAddBookOpen(true)}
                    className="px-3 py-1.5 rounded-lg bg-[#146EBE] text-white font-bold"
                  >
                    {tx({ vi: "+ Thêm sách đầu tiên", en: "+ Add First Book", zh: "+ 添加第一本书" })}
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[600px] overflow-y-auto pr-1">
                {filteredBooks.map((book) => {
                  const catalogMatch = book.bookSlug ? getProductBySlug(book.bookSlug, lang) : undefined;
                  const displayTitle = catalogMatch?.title || book.title;
                  const { src: coverSrc } = resolveCoverOrLogo(catalogMatch?.cover_image ?? book.coverImage);
                  const claimedNft = book.bookSlug ? bookNftMap.get(book.bookSlug) : undefined;
                  const isSelected = selectedBookFilterId === book.id;
                  const noteCountForBook = activeNotes.filter((n) => n.bookId === book.id).length;

                  return (
                    <div
                      key={book.id}
                      className={`p-3 rounded-xl border transition-all space-y-2.5 ${
                        isSelected
                          ? 'border-[#146EBE] bg-[#146EBE]/5 dark:bg-sky-500/10'
                          : 'border-paper-200 dark:border-ink-800 bg-white dark:bg-ink-950/70 hover:border-paper-300'
                      }`}
                    >
                      <div className="flex gap-3">
                        <button
                          type="button"
                          onClick={() => setSelectedBookFilterId(isSelected ? null : book.id)}
                          className="w-12 h-16 rounded-lg overflow-hidden bg-paper-200 dark:bg-ink-800 shrink-0 border border-paper-300 dark:border-ink-700"
                          title={tx({ vi: "Lọc cảm nhận theo cuốn sách này", en: "Filter reflections by this book", zh: "按本书筛选书评" })}
                        >
                          <img
                            src={coverSrc}
                            alt={displayTitle}
                            onError={handleCoverImageError}
                            className="w-full h-full object-cover"
                            loading="lazy"
                          />
                        </button>

                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="flex items-start justify-between gap-1">
                            <button
                              type="button"
                              onClick={() => setSelectedBookFilterId(isSelected ? null : book.id)}
                              className="text-left font-serif font-bold text-xs text-ink-950 dark:text-paper-50 line-clamp-2 hover:text-[#146EBE]"
                            >
                              {displayTitle}
                            </button>
                            {canManageShelf && (
                              <button
                                type="button"
                                onClick={() => setBooks(removeBookFromShelf(book.id))}
                                className="p-0.5 text-ink-400 hover:text-rose-600 shrink-0"
                                title={tx({ vi: "Xóa khỏi tủ", en: "Remove from shelf", zh: "从书架移除" })}
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                            {canManageShelf ? (
                              <select
                                value={book.status}
                                onChange={(e) =>
                                  setBooks(updateBookStatus(book.id, e.target.value as BookReadingStatus))
                                }
                                className="px-1.5 py-0.5 rounded border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-900 font-semibold"
                              >
                                <option value="want_to_read">{statusLabels.want_to_read}</option>
                                <option value="reading">{statusLabels.reading}</option>
                                <option value="completed">{statusLabels.completed}</option>
                              </select>
                            ) : (
                              <span className="px-1.5 py-0.5 rounded bg-paper-100 dark:bg-ink-900 font-semibold text-ink-600 dark:text-paper-300">
                                {statusLabels[book.status]}
                              </span>
                            )}

                            <span className="px-1.5 py-0.5 rounded bg-[#146EBE]/10 text-[#146EBE] dark:text-sky-300 font-semibold">
                              {noteCountForBook} {tx({ vi: "cảm nhận", en: "notes", zh: "条笔记" })}
                            </span>

                            {claimedNft && (
                              <Link
                                to={`/verify/${claimedNft.verify_code}`}
                                className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold"
                              >
                                NFT 1/1
                              </Link>
                            )}
                          </div>

                          {/* Compact Progress Bar */}
                          <div className="flex items-center gap-2 pt-0.5">
                            <div className="flex-1 h-1.5 rounded-full bg-paper-200 dark:bg-ink-800 overflow-hidden">
                              <div
                                className={`h-full rounded-full ${
                                  book.progressPct >= 100 ? 'bg-emerald-500' : 'bg-[#146EBE]'
                                }`}
                                style={{ width: `${book.progressPct}%` }}
                              />
                            </div>
                            <span className="text-[10px] font-bold tabular-nums text-ink-600 dark:text-paper-300">
                              {book.progressPct}%
                            </span>
                          </div>
                        </div>
                      </div>

                      {canManageShelf && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-paper-200/70 dark:border-ink-800/80">
                          <button
                            type="button"
                            disabled={book.progressPct >= 100}
                            onClick={() => handleLogRead(book.id)}
                            className="px-2 py-1 rounded-md bg-[#146EBE] hover:bg-[#0f5ba0] disabled:opacity-50 text-white text-[10px] font-bold"
                          >
                            {book.progressPct >= 100 ? (tx({ vi: "Đã xong ✓", en: "Done ✓", zh: "已完成 ✓" })) : '+15%'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenNoteModal(book.id)}
                            className="px-2 py-1 rounded-md border border-paper-300 dark:border-ink-700 text-[10px] font-semibold hover:border-[#146EBE]"
                          >
                            {tx({ vi: "+ Viết cảm nhận", en: "+ Write Reflection", zh: "+ 撰写书评" })}
                          </button>
                          {catalogMatch && !claimedNft && (
                            <button
                              type="button"
                              onClick={() => setNftModalBook(catalogMatch)}
                              className="px-2 py-1 rounded-md bg-amber-400/20 text-amber-800 dark:text-amber-300 text-[10px] font-bold"
                            >
                              {tx({ vi: "Đúc NFT", en: "Mint NFT", zh: "铸造 NFT" })}
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </aside>

          {/* RIGHT MAIN WALL: READING REFLECTIONS & SIDE-BY-SIDE READER DISCUSSIONS */}
          <div className="flex-1 min-w-0 w-full space-y-5">
            {/* Wall Header & Active Book Filter Banner */}
            <div className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5">
                <h2 className="font-serif text-lg font-bold text-ink-950 dark:text-paper-50 flex items-center gap-2">
                  <NotebookPen className="w-5 h-5 text-[#146EBE]" />
                  {tx({ vi: "Cảm Nhận Đọc Sách & Trao Đổi Cùng Độc Giả", en: "Reading Reflections & Reader Discussions", zh: "阅读心得与读者讨论" })}
                </h2>
                <p className="text-xs text-ink-500">
                  {selectedBookObj
                    ? tx({ vi: `Đang lọc cảm nhận của cuốn "${selectedBookObj.title}"`, en: `Showing reflections for "${selectedBookObj.title}"`, zh: `正在显示《${selectedBookObj.title}》的阅读感悟` })
                    : tx({ vi: "Bên trái lưu giữ cảm nhận cá nhân sau khi đọc sách — bên cạnh là không gian trao đổi trực tiếp với các độc giả khác.", en: "Personal book thoughts on the left — live exchanges with fellow readers right beside each post.", zh: "左侧为个人阅读感悟 — 右侧与书友实时交流。" })}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {selectedBookFilterId && (
                  <button
                    type="button"
                    onClick={() => setSelectedBookFilterId(null)}
                    className="px-3 py-1.5 rounded-xl border border-paper-300 dark:border-ink-700 text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <X className="w-3.5 h-3.5" />
                    {tx({ vi: "Xem tất cả sách", en: "Show All Books", zh: "显示所有图书" })}
                  </button>
                )}
                {canManageShelf && (
                  <button
                    type="button"
                    onClick={() => handleOpenNoteModal()}
                    className="px-4 py-2 rounded-xl bg-[#146EBE] hover:bg-[#0f5ba0] text-white text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    {tx({ vi: "Đăng cảm nhận mới", en: "Post Reflection", zh: "发布书评" })}
                  </button>
                )}
              </div>
            </div>

            {/* Split-Card Feed */}
            {filteredNotes.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-900 p-12 text-center space-y-3">
                <NotebookPen className="w-10 h-10 text-ink-400 mx-auto" />
                <h3 className="font-serif text-base font-bold text-ink-900 dark:text-paper-50">
                  {canManageShelf
                    ? tx({ vi: "Hãy viết bài cảm nhận sách đầu tiên trên Tủ sách của bạn", en: "Share Your First Reading Reflection", zh: "分享您的第一篇阅读感悟" })
                    : tx({ vi: "Độc giả này chưa đăng bài cảm nhận sách nào", en: "No Reading Reflections Published Yet", zh: "暂未发布阅读书评" })}
                </h3>
                <p className="text-xs text-ink-500 max-w-md mx-auto">
                  {canManageShelf
                    ? tx({ vi: "Lưu lại góc nhìn tâm đắc sau khi đọc một cuốn sách để lưu giữ kỷ niệm đọc và mở không gian bàn luận cùng độc giả khác.", en: "Record what moved you after reading a book, save memorable quotes, and invite other readers to discuss right beside your reflection.", zh: "记录读完书后的触动，保存难忘的金句，并邀请其他读者在您的书评旁直接讨论。" })
                    : tx({ vi: "Hãy quay lại sau hoặc khám phá tủ sách cá nhân của các độc giả khác ở bên dưới.", en: "Check back later or explore other readers’ personal bookshelves below.", zh: "请稍后再试，或在下方探索其他读者的个人书架。" })}
                </p>
                {canManageShelf && (
                  <button
                    type="button"
                    onClick={() => handleOpenNoteModal()}
                    className="px-4 py-2 rounded-xl bg-[#146EBE] text-white text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <NotebookPen className="w-4 h-4" />
                    {tx({ vi: "Viết cảm nhận ngay (+20 EXP)", en: "Write Reflection (+20 EXP)", zh: "撰写书评 (+20 EXP)" })}
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-5">
                {filteredNotes.map((entry) => {
                  const linkedBook = bookByIdMap.get(entry.bookId);
                  const catalogBook = linkedBook?.bookSlug
                    ? getProductBySlug(linkedBook.bookSlug, lang)
                    : undefined;
                  const { src: coverSrc } = resolveCoverOrLogo(
                    catalogBook?.cover_image ?? linkedBook?.coverImage,
                  );
                  const discussions = getNoteDiscussions(effectiveOwnerHandle, entry.id);
                  const likeInfo = getNoteLikeSummary(effectiveOwnerHandle, entry.id);
                  const draftText = commentDrafts[entry.id] || '';
                  const stars = entry.rating && entry.rating >= 1 && entry.rating <= 5 ? entry.rating : 5;

                  return (
                    <article
                      key={entry.id}
                      className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 overflow-hidden shadow-xs grid grid-cols-1 xl:grid-cols-12"
                    >
                      {/* LEFT SIDE (xl:col-span-7): OWNER'S BOOK REFLECTION */}
                      <div className="xl:col-span-7 p-5 sm:p-6 flex flex-col justify-between space-y-4">
                        <div className="space-y-3.5">
                          {/* Book & Tag Header */}
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                              <img
                                src={coverSrc}
                                alt={entry.bookTitle}
                                onError={handleCoverImageError}
                                className="w-11 h-14 rounded-lg object-cover border border-paper-300 dark:border-ink-700 shrink-0"
                                loading="lazy"
                              />
                              <div className="min-w-0 space-y-1">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="px-2 py-0.5 rounded-full bg-[#146EBE]/10 text-[#146EBE] dark:text-sky-300 font-bold text-[10px]">
                                    {noteTags[entry.tag]}
                                  </span>
                                  <span className="inline-flex items-center gap-0.5 text-amber-500">
                                    {Array.from({ length: 5 }).map((_, idx) => (
                                      <Star
                                        key={idx}
                                        className={`w-3 h-3 ${
                                          idx < stars ? 'fill-amber-400 text-amber-400' : 'text-paper-300 dark:text-ink-700'
                                        }`}
                                      />
                                    ))}
                                  </span>
                                </div>
                                <h3 className="font-serif font-bold text-sm sm:text-base text-ink-950 dark:text-paper-50 line-clamp-1">
                                  {linkedBook?.bookSlug ? (
                                    <Link
                                      to={`/product/${linkedBook.bookSlug}/`}
                                      className="hover:text-[#146EBE]"
                                    >
                                      {catalogBook?.title || entry.bookTitle}
                                    </Link>
                                  ) : (
                                    entry.bookTitle
                                  )}
                                </h3>
                                <div className="flex flex-wrap items-center gap-2 text-[11px] text-ink-500">
                                  {entry.pageOrChapter && <span>{entry.pageOrChapter} •</span>}
                                  <span className="inline-flex items-center gap-1 tabular-nums">
                                    <Calendar className="w-3 h-3" /> {entry.createdAt.slice(0, 10)}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {canManageShelf && (
                              <button
                                type="button"
                                onClick={() => setNotes(deleteBookshelfNote(entry.id))}
                                className="p-1.5 rounded-lg text-ink-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                                title={tx({ vi: "Xóa bài cảm nhận", en: "Delete reflection", zh: "删除书评" })}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>

                          {/* Reflection Content */}
                          <div className="text-sm text-ink-800 dark:text-paper-200 leading-relaxed whitespace-pre-wrap pt-1">
                            {entry.note}
                          </div>
                        </div>

                        {/* Reflection Footer: Empathy / Like + Count */}
                        <div className="pt-3 border-t border-paper-200 dark:border-ink-800 flex items-center justify-between gap-2 text-xs">
                          <button
                            type="button"
                            onClick={() => void handleToggleLike(entry.id)}
                            className={`px-3 py-1.5 rounded-xl font-bold inline-flex items-center gap-1.5 transition-colors ${
                              likeInfo.likedByMe
                                ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-300/50'
                                : 'bg-paper-100 dark:bg-ink-950 text-ink-700 dark:text-paper-300 border border-paper-200 dark:border-ink-800 hover:border-rose-400'
                            }`}
                          >
                            <Heart className={`w-3.5 h-3.5 ${likeInfo.likedByMe ? 'fill-rose-500 text-rose-500' : ''}`} />
                            <span>
                              {tx({ vi: "Đồng cảm", en: "Resonate", zh: "共鸣" })} ({likeInfo.count})
                            </span>
                          </button>

                          <span className="text-[11px] font-semibold text-ink-500 inline-flex items-center gap-1">
                            <MessageSquare className="w-3.5 h-3.5 text-[#146EBE]" />
                            {discussions.length}{' '}
                            {tx({ vi: "phản hồi trao đổi", en: "reader exchanges", zh: "读者交流" })}
                          </span>
                        </div>
                      </div>

                      {/* RIGHT SIDE BESIDE IT (xl:col-span-5): READER DISCUSSIONS PANEL */}
                      <div className="xl:col-span-5 bg-paper-100/75 dark:bg-ink-950/70 border-t xl:border-t-0 xl:border-l border-paper-200 dark:border-ink-800 p-4 sm:p-5 flex flex-col justify-between space-y-3">
                        <div className="space-y-3">
                          <div className="flex items-center justify-between text-xs font-bold text-ink-800 dark:text-paper-200">
                            <span className="inline-flex items-center gap-1.5">
                              <MessageSquare className="w-3.5 h-3.5 text-[#146EBE]" />
                              {tx({ vi: "Trao đổi từ Độc giả khác", en: "Reader Exchanges", zh: "读者交流" })}
                            </span>
                            <span className="text-[11px] font-semibold text-ink-500">
                              {discussions.length}
                            </span>
                          </div>

                          {discussions.length === 0 ? (
                            <div className="py-6 px-3 text-center rounded-xl border border-dashed border-paper-300 dark:border-ink-800 text-[11px] text-ink-500">
                              {tx({ vi: "Chưa có trao đổi nào. Hãy là độc giả đầu tiên chia sẻ góc nhìn cùng chủ tủ sách!", en: "No reader replies yet. Start a conversation about this book reflection!", zh: "暂无读者回复。快来发起关于这篇书评的讨论吧！" })}
                            </div>
                          ) : (
                            <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                              {discussions.map((disc) => {
                                const canDeleteDisc =
                                  canManageShelf ||
                                  (myPublicHandle && disc.authorHandle === myPublicHandle) ||
                                  (myOrigHandle && disc.authorHandle === myOrigHandle);

                                return (
                                  <div
                                    key={disc.id}
                                    className="p-2.5 rounded-xl bg-white dark:bg-ink-900 border border-paper-200 dark:border-ink-800 space-y-1 text-xs"
                                  >
                                    <div className="flex items-center justify-between gap-2">
                                      <Link
                                        to={getPublicBookshelfPath(disc.authorHandle)}
                                        className="flex items-center gap-1.5 min-w-0 hover:text-[#146EBE]"
                                      >
                                        {disc.authorAvatar ? (
                                          <img
                                            src={disc.authorAvatar}
                                            alt={disc.authorName}
                                            className="w-5 h-5 rounded-full object-cover shrink-0"
                                          />
                                        ) : (
                                          <span className="w-5 h-5 rounded-full bg-[#146EBE]/15 text-[#146EBE] dark:text-sky-300 flex items-center justify-center text-[10px] font-bold shrink-0">
                                            {disc.authorName.charAt(0).toUpperCase()}
                                          </span>
                                        )}
                                        <strong className="truncate text-[11px]">{disc.authorName}</strong>
                                        <span className="text-[10px] font-mono text-ink-400 truncate">
                                          @{disc.authorHandle}
                                        </span>
                                      </Link>

                                      <div className="flex items-center gap-1.5 shrink-0">
                                        <span className="text-[10px] text-ink-400 tabular-nums">
                                          {disc.createdAt.slice(0, 10)}
                                        </span>
                                        {canDeleteDisc && (
                                          <button
                                            type="button"
                                            onClick={() =>
                                              void deleteNoteDiscussion({
                                                ownerHandle: effectiveOwnerHandle,
                                                noteId: entry.id,
                                                discussionId: disc.id,
                                              })
                                            }
                                            className="text-ink-400 hover:text-rose-600"
                                            title={tx({ vi: "Xóa trao đổi", en: "Remove comment", zh: "删除评论" })}
                                          >
                                            <X className="w-3 h-3" />
                                          </button>
                                        )}
                                      </div>
                                    </div>
                                    <p className="text-xs text-ink-700 dark:text-paper-200 leading-snug whitespace-pre-wrap">
                                      {disc.body}
                                    </p>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>

                        {/* Comment Composer (Authenticated VNEconomics Accounts Only) */}
                        {isSignedIn ? (
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              void handleSubmitDiscussion(entry.id);
                            }}
                            className="flex items-center gap-2 pt-2 border-t border-paper-200 dark:border-ink-800"
                          >
                            <input
                              type="text"
                              maxLength={600}
                              value={draftText}
                              onChange={(e) =>
                                setCommentDrafts((prev) => ({ ...prev, [entry.id]: e.target.value }))
                              }
                              placeholder={
                                tx({ vi: `Trao đổi dưới tên @${myPublicHandle || myOrigHandle}...`, en: `Reply as @${myPublicHandle || myOrigHandle}...`, zh: `以 @${myPublicHandle || myOrigHandle} 的身份回复...` })
                              }
                              className="flex-1 px-3 py-1.5 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-900 text-xs focus:outline-none focus:border-[#146EBE]"
                            />
                            <button
                              type="submit"
                              disabled={commentBusyNoteId === entry.id || draftText.trim().length < 2}
                              className="p-2 rounded-xl bg-[#146EBE] hover:bg-[#0f5ba0] disabled:opacity-50 text-white shrink-0"
                              title={tx({ vi: "Gửi trao đổi", en: "Send reply", zh: "发送回复" })}
                            >
                              {commentBusyNoteId === entry.id ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Send className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </form>
                        ) : (
                          <div className="pt-2 border-t border-paper-200 dark:border-ink-800 flex items-center justify-between gap-2 text-[11px]">
                            <span className="text-ink-500 inline-flex items-center gap-1">
                              <Lock className="w-3 h-3" />
                              {tx({ vi: "Đăng nhập để tham gia trao đổi", en: "Sign in to join discussion", zh: "登录参与讨论" })}
                            </span>
                            <Link
                              to="/tai-khoan/"
                              className="px-2.5 py-1 rounded-lg bg-[#146EBE] text-white font-bold shrink-0"
                            >
                              {tx({ vi: "Đăng nhập", en: "Sign In", zh: "登录" })}
                            </Link>
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* COMMUNITY READER BOOKSHELVES DISCOVERY */}
      {communityShelves.length > 0 && (
        <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-serif text-lg font-bold text-ink-950 dark:text-paper-50 flex items-center gap-2">
              <Users className="w-5 h-5 text-[#146EBE]" />
              {tx({ vi: "Ghé thăm Tủ sách Cá nhân của Độc giả khác", en: "Explore Other Personal Bookshelves", zh: "探索其他个人书架" })}
            </h2>
            <Link
              to="/tu-sach-cong-cong/"
              className="text-xs font-bold text-[#146EBE] dark:text-sky-400 hover:underline"
            >
              {tx({ vi: "Tủ sách Công cộng (NFT) →", en: "Public NFT Bookshelf →", zh: "公共 NFT 书架 →" })}
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {communityShelves.map((reader) => (
              <Link
                key={reader.handle}
                to={getPublicBookshelfPath(reader.handle)}
                className={`p-3.5 rounded-xl border transition-all flex items-center gap-3 ${
                  isPublicView && publicHandle === reader.handle
                    ? 'border-[#146EBE] bg-[#146EBE]/5 dark:bg-sky-500/10'
                    : 'border-paper-200 dark:border-ink-800 bg-paper-100/60 dark:bg-ink-950/60 hover:border-[#146EBE]'
                }`}
              >
                {reader.avatarUrl ? (
                  <img
                    src={reader.avatarUrl}
                    alt={reader.displayName}
                    className="w-10 h-10 rounded-xl object-cover shrink-0"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-xl bg-[#146EBE]/15 text-[#146EBE] dark:text-sky-300 flex items-center justify-center font-serif font-bold text-base shrink-0">
                    {reader.displayName.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="text-xs font-bold text-ink-950 dark:text-paper-50 truncate">
                    {reader.displayName}
                  </div>
                  <div className="text-[11px] font-mono text-[#146EBE] dark:text-sky-400 truncate">
                    @{reader.handle}
                  </div>
                  <div className="text-[10px] text-ink-500 truncate">{reader.specialtyTag}</div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ADD BOOK MODAL */}
      {isAddBookOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-ink-900 rounded-2xl w-full max-w-lg border border-paper-300 dark:border-ink-800 shadow-2xl overflow-hidden">
            <div className="p-5 border-b border-paper-200 dark:border-ink-800 flex items-center justify-between">
              <h3 className="font-serif text-lg font-bold">
                {tx({ vi: "Thêm sách vào Tủ sách cá nhân", en: "Add Book to Personal Shelf", zh: "添加图书到个人书架" })}
              </h3>
              <button
                type="button"
                onClick={() => setIsAddBookOpen(false)}
                className="p-1 rounded-lg hover:bg-paper-200 dark:hover:bg-ink-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddBookSubmit} className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setAddMode('catalog')}
                  className={`py-2 rounded-xl font-bold border ${
                    addMode === 'catalog'
                      ? 'bg-[#146EBE] text-white border-[#146EBE]'
                      : 'border-paper-300 dark:border-ink-700'
                  }`}
                >
                  {tx({ vi: "Từ Thư viện VNEconomics", en: "From VNEconomics Library", zh: "来自 VNEconomics 图书馆" })}
                </button>
                <button
                  type="button"
                  onClick={() => setAddMode('custom')}
                  className={`py-2 rounded-xl font-bold border ${
                    addMode === 'custom'
                      ? 'bg-[#146EBE] text-white border-[#146EBE]'
                      : 'border-paper-300 dark:border-ink-700'
                  }`}
                >
                  {tx({ vi: "Sách ngoài đang đọc", en: "External Personal Book", zh: "外部个人图书" })}
                </button>
              </div>

              {addMode === 'catalog' ? (
                <div className="space-y-1">
                  <label className="font-bold">{tx({ vi: "Chọn đầu sách", en: "Select Book", zh: "选择图书" })}</label>
                  <select
                    required
                    value={selectedCatalogSlug}
                    onChange={(e) => setSelectedCatalogSlug(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-950"
                  >
                    <option value="">{tx({ vi: "-- Chọn một cuốn sách --", en: "-- Choose a book --", zh: "-- 请选择一本书 --" })}</option>
                    {catalogProducts.map((p) => (
                      <option key={p.slug} value={p.slug}>
                        {p.title}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <>
                  <div className="space-y-1">
                    <label className="font-bold">{tx({ vi: "Tên cuốn sách *", en: "Book Title *", zh: "书名 *" })}</label>
                    <input
                      type="text"
                      required
                      value={customTitle}
                      onChange={(e) => setCustomTitle(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-950"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold">{tx({ vi: "Tác giả / Chủ đề", en: "Author / Topic", zh: "作者 / 主题" })}</label>
                    <input
                      type="text"
                      value={customAuthor}
                      onChange={(e) => setCustomAuthor(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-950"
                    />
                  </div>
                </>
              )}

              <div className="space-y-1">
                <label className="font-bold">{tx({ vi: "Trạng thái đọc", en: "Reading Status", zh: "阅读状态" })}</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as BookReadingStatus)}
                  className="w-full px-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-950"
                >
                  <option value="reading">{statusLabels.reading}</option>
                  <option value="want_to_read">{statusLabels.want_to_read}</option>
                  <option value="completed">{statusLabels.completed}</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold">{tx({ vi: "Mục tiêu đọc cá nhân (tùy chọn)", en: "Personal Reading Goal (optional)", zh: "个人阅读目标（可选）" })}</label>
                <input
                  type="text"
                  value={newGoal}
                  onChange={(e) => setNewGoal(e.target.value)}
                  placeholder={tx({ vi: "VD: Đọc 1 chương mỗi tối và viết cảm nhận", en: "e.g. Finish 1 chapter every evening", zh: "例如：每晚读1章并写下心得" })}
                  className="w-full px-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-950"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddBookOpen(false)}
                  className="px-4 py-2 rounded-xl border border-paper-300 dark:border-ink-700 font-semibold"
                >
                  {tx({ vi: "Hủy", en: "Cancel", zh: "取消" })}
                </button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-[#146EBE] text-white font-bold">
                  {tx({ vi: "Thêm vào Tủ sách", en: "Add to Shelf", zh: "添加到书架" })}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* WRITE READING REFLECTION MODAL */}
      {isAddNoteOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-ink-900 rounded-2xl w-full max-w-lg border border-paper-300 dark:border-ink-800 shadow-2xl overflow-hidden">
            <div className="p-5 border-b border-paper-200 dark:border-ink-800 flex items-center justify-between">
              <h3 className="font-serif text-lg font-bold">
                {tx({ vi: "Viết cảm nhận sau khi đọc sách", en: "Write Book Reflection", zh: "撰写读书心得" })}
              </h3>
              <button
                type="button"
                onClick={() => setIsAddNoteOpen(false)}
                className="p-1 rounded-lg hover:bg-paper-200 dark:hover:bg-ink-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddNoteSubmit} className="p-5 space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold">{tx({ vi: "Chọn sách trong Tủ của bạn", en: "Book in Your Shelf", zh: "选择你的书架中的书" })}</label>
                <select
                  value={noteBookId}
                  onChange={(e) => setNoteBookId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-950"
                >
                  <option value="">{tx({ vi: "Cảm nhận đọc sách chung", en: "General Reading Reflection", zh: "通用阅读感悟" })}</option>
                  {activeBooks.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold">{tx({ vi: "Loại bài chia sẻ", en: "Reflection Type", zh: "心得类型" })}</label>
                  <select
                    value={noteTag}
                    onChange={(e) => setNoteTag(e.target.value as BookNoteTag)}
                    className="w-full px-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-950"
                  >
                    <option value="insight">{noteTags.insight}</option>
                    <option value="quote">{noteTags.quote}</option>
                    <option value="summary">{noteTags.summary}</option>
                    <option value="question">{noteTags.question}</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold">{tx({ vi: "Đánh giá cảm nhận", en: "Your Rating", zh: "你的评分" })}</label>
                  <div className="flex items-center gap-1 py-1.5">
                    {[1, 2, 3, 4, 5].map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setNoteRating(val)}
                        className="p-1"
                      >
                        <Star
                          className={`w-5 h-5 ${
                            val <= noteRating ? 'fill-amber-400 text-amber-400' : 'text-paper-300 dark:text-ink-700'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold">{tx({ vi: "Chương / Trang sách (tùy chọn)", en: "Chapter / Page (optional)", zh: "章节 / 页码（可选）" })}</label>
                <input
                  type="text"
                  value={noteChapter}
                  onChange={(e) => setNoteChapter(e.target.value)}
                  placeholder={tx({ vi: "VD: Chương 4 — Trang 112", en: "e.g. Chapter 4, p. 112", zh: "例如：第4章 — 第112页" })}
                  className="w-full px-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-950"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold">{tx({ vi: "Nội dung cảm nhận / suy ngẫm *", en: "Your Reflection / Quote *", zh: "你的心得 / 感悟 *" })}</label>
                <textarea
                  required
                  rows={5}
                  value={noteBody}
                  onChange={(e) => setNoteBody(e.target.value)}
                  placeholder={
                    tx({ vi: "Chia sẻ cảm nhận của bạn sau khi đọc, trích dẫn tâm đắc hoặc câu hỏi để các độc giả khác cùng bàn luận bên cạnh...", en: "Share your thoughts, takeaways, or a question for other readers to discuss...", zh: "分享你的阅读感悟、精彩摘录或提出问题与书友探讨..." })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-950"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddNoteOpen(false)}
                  className="px-4 py-2 rounded-xl border border-paper-300 dark:border-ink-700 font-semibold"
                >
                  {tx({ vi: "Hủy", en: "Cancel", zh: "取消" })}
                </button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-[#146EBE] text-white font-bold">
                  {tx({ vi: "Đăng cảm nhận (+20 EXP)", en: "Publish (+20 EXP)", zh: "发布心得（+20 EXP）" })}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 1-of-1 BOOK NFT MINT MODAL */}
      <BookNftMintModal
        book={nftModalBook}
        isOpen={Boolean(nftModalBook)}
        onClose={() => setNftModalBook(null)}
        onClaimed={() => setBookNfts(getAllBookNfts())}
      />
    </div>
  );
};
