import type { CatalogProduct } from '../../core/data/catalogTypes.ts';
import { getProducts } from '../../core/data/products.ts';
import { getLanguage, type SupportedLanguage } from '../../core/i18n/i18nService.ts';
import { getFirebaseIdToken, getSavedProfile } from '../account/accountService.ts';
import {
  getAllPublicProfiles,
  getCurrentUserOriginalHandle,
  getCurrentUserPublicHandle,
  getPublicProfile,
  normalizeHandle,
} from '../account/publicProfileService.ts';
import { claimPracticePoints, isItemUnlocked } from '../game/vneGameService.ts';
import { getAllBookNfts } from '../library/bookNftRegistryService.ts';
import { tx } from '../../core/i18n/i18nService.ts';

function pushBookshelfAction(payload: Record<string, unknown>): void {
  void getFirebaseIdToken().then((token) => {
    if (!token) return;
    return fetch('/api/bookshelf.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    });
  }).catch(() => {});
}

export async function syncBookshelfFromServer(): Promise<void> {
  try {
    const token = await getFirebaseIdToken();
    if (!token) return;
    const res = await fetch('/api/bookshelf.php', {
      headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return;
    const json = await res.json();
    const data = json?.data;
    if (!data) return;
    if (Array.isArray(data.books) && data.books.length > 0) {
      const localMap = new Map(getBookshelfBooks().map((b) => [b.id, b]));
      for (const sb of data.books as BookshelfBook[]) {
        const existing = localMap.get(sb.id);
        if (!existing || sb.readingExp >= existing.readingExp) {
          localMap.set(sb.id, sb);
        }
      }
      safeWrite(KEY_SHELF_BOOKS, Array.from(localMap.values()));
    }
    if (Array.isArray(data.notes) && data.notes.length > 0) {
      const localNotes = new Map(getBookshelfNotes().map((n) => [n.id, n]));
      for (const sn of data.notes as BookshelfNoteEntry[]) {
        localNotes.set(sn.id, sn);
      }
      safeWrite(KEY_SHELF_NOTES, Array.from(localNotes.values()));
    }
    const myHandle = getCurrentUserPublicHandle() || getCurrentUserOriginalHandle();
    if (myHandle) {
      mergeRemoteSocialData(myHandle, data.discussionsByNote, data.likesByNote);
    }
  } catch {
    // Offline/localhost fallback
  }
}

export const BOOKSHELF_UPDATED_EVENT = 'vne:bookshelf-updated';

const KEY_SHELF_BOOKS = 'vne_my_bookshelf_v1';
const KEY_SHELF_NOTES = 'vne_bookshelf_notes_v1';
const KEY_SHELF_QUESTS = 'vne_bookshelf_daily_quests_v1';
const KEY_SHELF_DISCUSSIONS = 'vne_bookshelf_discussions_v1';
const KEY_SHELF_LIKES = 'vne_bookshelf_likes_v1';

export type BookReadingStatus = 'want_to_read' | 'reading' | 'completed';
export type BookNoteTag = 'quote' | 'insight' | 'summary' | 'question';

export interface BookshelfBook {
  id: string;
  bookSlug?: string;
  title: string;
  authorOrCategory: string;
  coverImage: string | null;
  status: BookReadingStatus;
  progressPct: number;
  readingExp: number;
  addedAt: string;
  lastReadAt?: string;
  personalGoal?: string;
}

export interface BookshelfNoteEntry {
  id: string;
  bookId: string;
  bookTitle: string;
  tag: BookNoteTag;
  rating?: number;
  note: string;
  pageOrChapter?: string;
  createdAt: string;
}

export interface BookshelfDiscussionItem {
  id: string;
  noteId: string;
  ownerHandle: string;
  authorHandle: string;
  authorName: string;
  authorAvatar?: string;
  body: string;
  createdAt: string;
}

export interface NoteLikesState {
  count: number;
  likedHandles: string[];
}

export interface DailyReadingQuestsState {
  date: string;
  checkinDone: boolean;
  readSessions: number;
  notesWritten: number;
  bonusClaimed: boolean;
}

function getLocalDateKey(): string {
  try {
    return new Date().toLocaleDateString('en-CA');
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function safeWrite(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(BOOKSHELF_UPDATED_EVENT));
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function calculateReaderRank(totalExp: number, _isEn: boolean): {
  level: number;
  title: string;
  nextThreshold: number;
} {
  if (totalExp >= 600) {
    return {
      level: 4,
      title: tx({ vi: "Học giả Kinh tế số", en: "Grand Digital Scholar", zh: "数字经济学者" }),
      nextThreshold: 1000,
    };
  }
  if (totalExp >= 300) {
    return {
      level: 3,
      title: tx({ vi: "Độc giả Nghiên cứu Chuyên sâu", en: "Deep Research Reader", zh: "深度研究读者" }),
      nextThreshold: 600,
    };
  }
  if (totalExp >= 100) {
    return {
      level: 2,
      title: tx({ vi: "Người Sưu tầm Tri thức", en: "Dedicated Book Collector", zh: "专属藏书家" }),
      nextThreshold: 300,
    };
  }
  return {
    level: 1,
    title: tx({ vi: "Độc giả Khởi đầu", en: "Starter Reader", zh: "入门读者" }),
    nextThreshold: 100,
  };
}

export function getBookshelfBooks(): BookshelfBook[] {
  return safeRead<BookshelfBook[]>(KEY_SHELF_BOOKS, []);
}

export function isBookInShelf(bookSlug: string): boolean {
  return getBookshelfBooks().some((b) => b.bookSlug === bookSlug);
}

/**
 * Tự động đồng bộ các đầu sách đã mở khóa bằng VNE Points hoặc đã đúc NFT 1/1
 * vào Tủ sách cá nhân (tương tự cơ chế đồng bộ chậu cây trong Vườn của tôi).
 */
export function syncBookshelfWithOwnedResources(lang?: SupportedLanguage): BookshelfBook[] {
  const activeLang = lang || getLanguage();
  const catalog = getProducts(activeLang);
  const current = getBookshelfBooks();
  const existingSlugs = new Set(current.map((b) => b.bookSlug).filter(Boolean));
  const nftSlugs = new Set(getAllBookNfts().map((n) => n.book_slug));

  let changed = false;
  const next = [...current];

  for (const prod of catalog) {
    const owned = isItemUnlocked(`product:${prod.slug}`) || nftSlugs.has(prod.slug);
    if (owned && !existingSlugs.has(prod.slug)) {
      next.unshift({
        id: `shelf_${prod.slug}`,
        bookSlug: prod.slug,
        title: prod.title,
        authorOrCategory: prod.category_name,
        coverImage: prod.cover_image,
        status: 'reading',
        progressPct: 10,
        readingExp: 20,
        addedAt: new Date().toISOString(),
        lastReadAt: new Date().toISOString(),
      });
      existingSlugs.add(prod.slug);
      changed = true;
    }
  }

  if (changed) {
    safeWrite(KEY_SHELF_BOOKS, next);
  }
  return next;
}

export function addCatalogBookToShelf(
  product: CatalogProduct,
  status: BookReadingStatus = 'want_to_read',
  personalGoal?: string,
): BookshelfBook {
  const list = getBookshelfBooks();
  const existing = list.find((b) => b.bookSlug === product.slug);
  if (existing) return existing;

  const entry: BookshelfBook = {
    id: `shelf_${product.slug}`,
    bookSlug: product.slug,
    title: product.title,
    authorOrCategory: product.category_name,
    coverImage: product.cover_image,
    status,
    progressPct: status === 'completed' ? 100 : status === 'reading' ? 10 : 0,
    readingExp: 10,
    addedAt: new Date().toISOString(),
    personalGoal: personalGoal?.trim() || undefined,
  };
  safeWrite(KEY_SHELF_BOOKS, [entry, ...list]);
  pushBookshelfAction({ action: 'sync_book', book: entry });
  return entry;
}

export function addCustomBookToShelf(params: {
  title: string;
  authorOrCategory: string;
  status: BookReadingStatus;
  personalGoal?: string;
}): BookshelfBook {
  const list = getBookshelfBooks();
  const entry: BookshelfBook = {
    id: `custom_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    title: params.title.trim(),
    authorOrCategory: params.authorOrCategory.trim() || 'VNEconomics Reader',
    coverImage: null,
    status: params.status,
    progressPct: params.status === 'completed' ? 100 : params.status === 'reading' ? 10 : 0,
    readingExp: 10,
    addedAt: new Date().toISOString(),
    personalGoal: params.personalGoal?.trim() || undefined,
  };
  safeWrite(KEY_SHELF_BOOKS, [entry, ...list]);
  pushBookshelfAction({ action: 'sync_book', book: entry });
  return entry;
}

export function removeBookFromShelf(bookId: string): BookshelfBook[] {
  const next = getBookshelfBooks().filter((b) => b.id !== bookId);
  safeWrite(KEY_SHELF_BOOKS, next);
  pushBookshelfAction({ action: 'delete_book', book_id: bookId });
  return next;
}

export function updateBookStatus(bookId: string, status: BookReadingStatus): BookshelfBook[] {
  const next = getBookshelfBooks().map((b) => {
    if (b.id !== bookId) return b;
    return {
      ...b,
      status,
      progressPct: status === 'completed' ? 100 : status === 'want_to_read' ? 0 : Math.max(10, b.progressPct),
      lastReadAt: new Date().toISOString(),
    };
  });
  safeWrite(KEY_SHELF_BOOKS, next);
  return next;
}

export function logReadingSession(bookId: string, deltaPct = 15): {
  books: BookshelfBook[];
  quests: DailyReadingQuestsState;
  gainedExp: number;
} {
  let gainedExp = 15;
  const nowIso = new Date().toISOString();
  const next = getBookshelfBooks().map((b) => {
    if (b.id !== bookId) return b;
    const nextPct = Math.min(100, b.progressPct + deltaPct);
    const justCompleted = nextPct === 100 && b.progressPct < 100;
    if (justCompleted) gainedExp = 35;
    return {
      ...b,
      progressPct: nextPct,
      status: nextPct >= 100 ? ('completed' as const) : ('reading' as const),
      readingExp: b.readingExp + gainedExp,
      lastReadAt: nowIso,
    };
  });
  safeWrite(KEY_SHELF_BOOKS, next);

  const quests = getDailyReadingQuests();
  const nextQuests: DailyReadingQuestsState = {
    ...quests,
    readSessions: quests.readSessions + 1,
  };
  safeWrite(KEY_SHELF_QUESTS, nextQuests);

  return { books: next, quests: nextQuests, gainedExp };
}

export function getBookshelfNotes(): BookshelfNoteEntry[] {
  return safeRead<BookshelfNoteEntry[]>(KEY_SHELF_NOTES, []);
}

export function addBookshelfNote(params: {
  bookId: string;
  bookTitle: string;
  tag: BookNoteTag;
  rating?: number;
  note: string;
  pageOrChapter?: string;
}): { notes: BookshelfNoteEntry[]; quests: DailyReadingQuestsState } {
  const cleanRating =
    params.rating && params.rating >= 1 && params.rating <= 5 ? Math.round(params.rating) : undefined;
  const entry: BookshelfNoteEntry = {
    id: `note_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    bookId: params.bookId,
    bookTitle: params.bookTitle,
    tag: params.tag,
    rating: cleanRating,
    note: params.note.trim(),
    pageOrChapter: params.pageOrChapter?.trim() || undefined,
    createdAt: new Date().toISOString(),
  };
  const nextNotes = [entry, ...getBookshelfNotes()];
  safeWrite(KEY_SHELF_NOTES, nextNotes);
  pushBookshelfAction({ action: 'add_note', note: entry });

  // Add +20 Reading EXP to the associated book
  const books = getBookshelfBooks().map((b) =>
    b.id === params.bookId ? { ...b, readingExp: b.readingExp + 20, lastReadAt: new Date().toISOString() } : b,
  );
  safeWrite(KEY_SHELF_BOOKS, books);

  const quests = getDailyReadingQuests();
  const nextQuests: DailyReadingQuestsState = {
    ...quests,
    notesWritten: quests.notesWritten + 1,
  };
  safeWrite(KEY_SHELF_QUESTS, nextQuests);

  return { notes: nextNotes, quests: nextQuests };
}

export function deleteBookshelfNote(noteId: string): BookshelfNoteEntry[] {
  const next = getBookshelfNotes().filter((n) => n.id !== noteId);
  safeWrite(KEY_SHELF_NOTES, next);
  pushBookshelfAction({ action: 'delete_note', note_id: noteId });
  return next;
}

export function getDailyReadingQuests(): DailyReadingQuestsState {
  const today = getLocalDateKey();
  const saved = safeRead<DailyReadingQuestsState | null>(KEY_SHELF_QUESTS, null);
  if (!saved || saved.date !== today) {
    const fresh: DailyReadingQuestsState = {
      date: today,
      checkinDone: false,
      readSessions: 0,
      notesWritten: 0,
      bonusClaimed: false,
    };
    safeWrite(KEY_SHELF_QUESTS, fresh);
    return fresh;
  }
  return saved;
}

export function claimDailyReadingCheckin(): DailyReadingQuestsState {
  const quests = getDailyReadingQuests();
  if (quests.checkinDone) return quests;
  const next: DailyReadingQuestsState = { ...quests, checkinDone: true };
  safeWrite(KEY_SHELF_QUESTS, next);
  return next;
}

export function claimDailyReadingBonus(): {
  ok: boolean;
  requiresAccount: boolean;
  message: string;
  quests: DailyReadingQuestsState;
} {
  const quests = getDailyReadingQuests();
  const allDone = quests.checkinDone && quests.readSessions >= 1 && quests.notesWritten >= 1;
  if (!allDone) {
    return {
      ok: false,
      requiresAccount: false,
      message: tx({ vi: "Hãy hoàn thành đủ 3 thói quen đọc sách hôm nay trước khi nhận thưởng +25 VNE Points.", en: "Complete all 3 daily reading habits first to claim the +25 VNE Points reward.", zh: "请先完成全部 3 项每日阅读习惯，以领取 +25 VNE 积分奖励。" }),
      quests,
    };
  }
  if (quests.bonusClaimed) {
    return {
      ok: false,
      requiresAccount: false,
      message: tx({ vi: "Bạn đã nhận thưởng đọc sách hôm nay rồi.", en: "Daily reading bonus already claimed today.", zh: "今日阅读奖励已领取。" }),
      quests,
    };
  }

  const rewardRes = claimPracticePoints(
    25,
    tx({ vi: "Hoàn thành 3/3 Nhiệm vụ Đọc sách Tủ sách của tôi", en: "My Bookshelf Daily Reading Quests (3/3)", zh: "我的书架每日阅读任务 (3/3)" }),
  );
  if (!rewardRes.ok) {
    return {
      ok: false,
      requiresAccount: rewardRes.requiresAccount,
      message: rewardRes.message,
      quests,
    };
  }

  const nextQuests: DailyReadingQuestsState = { ...quests, bonusClaimed: true };
  safeWrite(KEY_SHELF_QUESTS, nextQuests);
  return {
    ok: true,
    requiresAccount: false,
    message: tx({ vi: "+25 VNE Points đã cộng vào ví của bạn nhờ hoàn thành 3/3 Nhiệm vụ Đọc sách!", en: "+25 VNE Points credited to your wallet for completing Daily Reading Quests!", zh: "完成每日阅读任务，+25 VNE 积分已存入您的钱包！" }),
    quests: nextQuests,
  };
}

export interface PublicBookshelfOwner {
  handle: string;
  originalHandle: string;
  displayName: string;
  bio: string;
  location: string;
  specialtyTag: string;
  avatarUrl: string;
}

export interface PublicBookshelfPayload {
  found: boolean;
  isMe: boolean;
  owner: PublicBookshelfOwner;
  books: BookshelfBook[];
  notes: BookshelfNoteEntry[];
  discussionsByNote: Record<string, BookshelfDiscussionItem[]>;
  likesByNote: Record<string, NoteLikesState>;
}

export interface CommunityBookshelfSummary {
  handle: string;
  displayName: string;
  specialtyTag: string;
  location: string;
  avatarUrl?: string;
}

function makeNoteSocialKey(ownerHandle: string, noteId: string): string {
  return `${normalizeHandle(ownerHandle)}::${noteId}`;
}

function getAllLocalDiscussions(): Record<string, BookshelfDiscussionItem[]> {
  return safeRead<Record<string, BookshelfDiscussionItem[]>>(KEY_SHELF_DISCUSSIONS, {});
}

function getAllLocalLikes(): Record<string, NoteLikesState> {
  return safeRead<Record<string, NoteLikesState>>(KEY_SHELF_LIKES, {});
}

function mergeRemoteSocialData(
  ownerHandle: string,
  remoteDiscussions?: Record<string, BookshelfDiscussionItem[]>,
  remoteLikes?: Record<string, NoteLikesState>,
): void {
  const cleanOwner = normalizeHandle(ownerHandle);
  if (!cleanOwner) return;

  if (remoteDiscussions && typeof remoteDiscussions === 'object') {
    const discMap = getAllLocalDiscussions();
    for (const [noteId, list] of Object.entries(remoteDiscussions)) {
      if (!Array.isArray(list)) continue;
      const key = makeNoteSocialKey(cleanOwner, noteId);
      const existing = discMap[key] || [];
      const byId = new Map<string, BookshelfDiscussionItem>();
      for (const item of existing) byId.set(item.id, item);
      for (const item of list) byId.set(item.id, item);
      discMap[key] = Array.from(byId.values()).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    }
    safeWrite(KEY_SHELF_DISCUSSIONS, discMap);
  }

  if (remoteLikes && typeof remoteLikes === 'object') {
    const likesMap = getAllLocalLikes();
    for (const [noteId, state] of Object.entries(remoteLikes)) {
      if (state && typeof state.count === 'number') {
        likesMap[makeNoteSocialKey(cleanOwner, noteId)] = {
          count: state.count,
          likedHandles: Array.isArray(state.likedHandles) ? state.likedHandles : [],
        };
      }
    }
    safeWrite(KEY_SHELF_LIKES, likesMap);
  }
}

export function getNoteDiscussions(ownerHandle: string, noteId: string): BookshelfDiscussionItem[] {
  const cleanOwner = normalizeHandle(ownerHandle);
  if (!cleanOwner || !noteId) return [];
  const all = getAllLocalDiscussions();
  return all[makeNoteSocialKey(cleanOwner, noteId)] || [];
}

export function getNoteLikeSummary(ownerHandle: string, noteId: string): {
  count: number;
  likedByMe: boolean;
} {
  const cleanOwner = normalizeHandle(ownerHandle);
  const myHandle = normalizeHandle(getCurrentUserPublicHandle() || getCurrentUserOriginalHandle());
  const state = getAllLocalLikes()[makeNoteSocialKey(cleanOwner, noteId)];
  if (!state) return { count: 0, likedByMe: false };
  return {
    count: state.count,
    likedByMe: Boolean(myHandle && state.likedHandles.includes(myHandle)),
  };
}

export async function addNoteDiscussion(params: {
  ownerHandle: string;
  noteId: string;
  body: string;
}): Promise<BookshelfDiscussionItem> {
  const savedUser = getSavedProfile();
  const myHandle = normalizeHandle(getCurrentUserPublicHandle() || getCurrentUserOriginalHandle());
  if (!savedUser || !myHandle) {
    throw new Error(
      tx({ vi: "Vui lòng đăng nhập tài khoản VNEconomics để tham gia trao đổi.", en: "Please sign in to your VNEconomics account to join the discussion.", zh: "请登录您的 VNEconomics 账户以参与讨论。" }),
    );
  }

  const cleanBody = params.body.trim();
  if (cleanBody.length < 2) {
    throw new Error(
      tx({ vi: "Nội dung trao đổi cần tối thiểu 2 ký tự.", en: "Comment must be at least 2 characters.", zh: "评论必须至少包含 2 个字符。" }),
    );
  }

  const cleanOwner = normalizeHandle(params.ownerHandle);
  const myPubCfg = getPublicProfile(myHandle);
  const optimistic: BookshelfDiscussionItem = {
    id: `disc_local_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    noteId: params.noteId,
    ownerHandle: cleanOwner,
    authorHandle: myHandle,
    authorName: myPubCfg.display_name || savedUser.displayName || `@${myHandle}`,
    authorAvatar: myPubCfg.avatar_url || undefined,
    body: cleanBody,
    createdAt: new Date().toISOString(),
  };

  try {
    const token = await getFirebaseIdToken();
    if (token) {
      const res = await fetch('/api/bookshelf.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          action: 'add_discussion',
          owner_handle: cleanOwner,
          note_id: params.noteId,
          body: cleanBody,
        }),
      });
      if (res.ok) {
        const json = await res.json();
        const serverDisc = json?.data?.discussion as BookshelfDiscussionItem | undefined;
        if (serverDisc && serverDisc.id) {
          const all = getAllLocalDiscussions();
          const key = makeNoteSocialKey(cleanOwner, params.noteId);
          all[key] = [...(all[key] || []), serverDisc];
          safeWrite(KEY_SHELF_DISCUSSIONS, all);
          return serverDisc;
        }
      }
    }
  } catch {
    // Offline / local fallback
  }

  const all = getAllLocalDiscussions();
  const key = makeNoteSocialKey(cleanOwner, params.noteId);
  all[key] = [...(all[key] || []), optimistic];
  safeWrite(KEY_SHELF_DISCUSSIONS, all);
  return optimistic;
}

export async function deleteNoteDiscussion(params: {
  ownerHandle: string;
  noteId: string;
  discussionId: string;
}): Promise<void> {
  const cleanOwner = normalizeHandle(params.ownerHandle);
  const all = getAllLocalDiscussions();
  const key = makeNoteSocialKey(cleanOwner, params.noteId);
  all[key] = (all[key] || []).filter((d) => d.id !== params.discussionId);
  safeWrite(KEY_SHELF_DISCUSSIONS, all);

  pushBookshelfAction({
    action: 'delete_discussion',
    discussion_id: params.discussionId,
  });
}

export async function toggleNoteLike(params: {
  ownerHandle: string;
  noteId: string;
}): Promise<{ count: number; likedByMe: boolean }> {
  const savedUser = getSavedProfile();
  const myHandle = normalizeHandle(getCurrentUserPublicHandle() || getCurrentUserOriginalHandle());
  if (!savedUser || !myHandle) {
    throw new Error(
      tx({ vi: "Vui lòng đăng nhập tài khoản VNEconomics để thả cảm xúc.", en: "Please sign in to react to this reflection.", zh: "请登录以对该感想进行互动。" }),
    );
  }

  const cleanOwner = normalizeHandle(params.ownerHandle);
  const key = makeNoteSocialKey(cleanOwner, params.noteId);
  const allLikes = getAllLocalLikes();
  const current = allLikes[key] || { count: 0, likedHandles: [] };
  const already = current.likedHandles.includes(myHandle);
  const nextHandles = already
    ? current.likedHandles.filter((h) => h !== myHandle)
    : [...current.likedHandles, myHandle];
  const nextCount = Math.max(0, already ? current.count - 1 : current.count + 1);

  allLikes[key] = { count: nextCount, likedHandles: nextHandles };
  safeWrite(KEY_SHELF_LIKES, allLikes);

  try {
    const token = await getFirebaseIdToken();
    if (token) {
      const res = await fetch('/api/bookshelf.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          action: 'toggle_note_like',
          owner_handle: cleanOwner,
          note_id: params.noteId,
        }),
      });
      if (res.ok) {
        const json = await res.json();
        if (typeof json?.data?.count === 'number') {
          const liked = Boolean(json.data.liked);
          allLikes[key] = {
            count: json.data.count,
            likedHandles: liked
              ? Array.from(new Set([...nextHandles, myHandle]))
              : nextHandles.filter((h) => h !== myHandle),
          };
          safeWrite(KEY_SHELF_LIKES, allLikes);
          return { count: json.data.count, likedByMe: liked };
        }
      }
    }
  } catch {
    // Offline fallback
  }

  return { count: nextCount, likedByMe: !already };
}

export function getPublicBookshelfPath(handle: string): string {
  const clean = normalizeHandle(handle);
  return clean ? `/tu-sach-cua-toi/${clean}` : '/tu-sach-cua-toi/';
}

export function getPublicBookshelfUrl(handle: string): string {
  const clean = normalizeHandle(handle);
  return clean ? `https://vneconomics.com/tu-sach-cua-toi/${clean}` : 'https://vneconomics.com/tu-sach-cua-toi/';
}

export async function fetchPublicBookshelf(handle: string): Promise<PublicBookshelfPayload> {
  const clean = normalizeHandle(handle);
  const myOrig = getCurrentUserOriginalHandle();
  const myPublic = getCurrentUserPublicHandle();
  const isMe = Boolean(clean && (clean === myOrig || clean === myPublic));

  const localProfile = getPublicProfile(clean);
  const fallbackOwner: PublicBookshelfOwner = {
    handle: localProfile.custom_handle || clean,
    originalHandle: localProfile.original_handle || clean,
    displayName: localProfile.display_name || `@${clean}`,
    bio: localProfile.bio || '',
    location: localProfile.location || 'Việt Nam',
    specialtyTag: localProfile.specialty_tag || 'VNEconomics Reader',
    avatarUrl: localProfile.avatar_url || '',
  };

  try {
    const headers: Record<string, string> = { Accept: 'application/json' };
    const token = isMe ? await getFirebaseIdToken() : null;
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(`/api/bookshelf.php?handle=${encodeURIComponent(clean)}`, { headers });
    if (res.ok) {
      const json = await res.json();
      const data = json?.data;
      if (data && data.owner) {
        const serverBooks = Array.isArray(data.books) ? (data.books as BookshelfBook[]) : [];
        const serverNotes = Array.isArray(data.notes) ? (data.notes as BookshelfNoteEntry[]) : [];
        const effHandle = data.owner.handle || fallbackOwner.handle;
        mergeRemoteSocialData(effHandle, data.discussionsByNote, data.likesByNote);
        return {
          found: Boolean(data.found) || isMe,
          isMe,
          owner: {
            handle: effHandle,
            originalHandle: data.owner.originalHandle || fallbackOwner.originalHandle,
            displayName: data.owner.displayName || fallbackOwner.displayName,
            bio: data.owner.bio || fallbackOwner.bio,
            location: data.owner.location || fallbackOwner.location,
            specialtyTag: data.owner.specialtyTag || fallbackOwner.specialtyTag,
            avatarUrl: data.owner.avatarUrl || fallbackOwner.avatarUrl,
          },
          books: isMe && serverBooks.length === 0 ? getBookshelfBooks() : serverBooks,
          notes: isMe && serverNotes.length === 0 ? getBookshelfNotes() : serverNotes,
          discussionsByNote: data.discussionsByNote || {},
          likesByNote: data.likesByNote || {},
        };
      }
    }
  } catch {
    // Fallback to local state when offline / localhost without PHP
  }

  return {
    found: isMe || Boolean(localProfile.display_name),
    isMe,
    owner: fallbackOwner,
    books: isMe ? getBookshelfBooks() : [],
    notes: isMe ? getBookshelfNotes() : [],
    discussionsByNote: {},
    likesByNote: {},
  };
}

export async function fetchCommunityBookshelfProfiles(): Promise<CommunityBookshelfSummary[]> {
  const localMap = getAllPublicProfiles();
  const merged = new Map<string, CommunityBookshelfSummary>();

  const addEntry = (raw: {
    custom_handle?: string;
    original_handle?: string;
    display_name?: string;
    specialty_tag?: string;
    location?: string;
    avatar_url?: string;
  }) => {
    const handle = normalizeHandle(raw.custom_handle || raw.original_handle);
    if (!handle) return;
    merged.set(handle, {
      handle,
      displayName: raw.display_name || `@${handle}`,
      specialtyTag: raw.specialty_tag || 'VNEconomics Reader',
      location: raw.location || 'Việt Nam',
      avatarUrl: raw.avatar_url || undefined,
    });
  };

  Object.values(localMap).forEach(addEntry);

  try {
    const res = await fetch('/api/profiles.php', { headers: { Accept: 'application/json' } });
    if (res.ok) {
      const json = await res.json();
      const profilesObj = json?.data?.profiles || json?.profiles;
      if (profilesObj && typeof profilesObj === 'object') {
        Object.values(profilesObj as Record<string, Record<string, string>>).forEach(addEntry);
      }
    }
  } catch {
    // Ignore when PHP backend is unavailable
  }

  return Array.from(merged.values()).slice(0, 12);
}
