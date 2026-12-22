import { getPostBySlug } from '../../core/data/catalogService.ts';
import { getLanguage, tx } from '../../core/i18n/i18nService.ts';
import {
  getFirebaseIdToken,
  getSavedProfile,
  saveLocalProfile,
  type LearnerRole,
  type UserAccountProfile,
} from './accountService.ts';

export const PUBLIC_PROFILE_UPDATED_EVENT = 'vne:public-profile-updated';
const PROFILE_STORAGE_KEY = 'vne_public_profiles_v1';
const ASSIGNED_HANDLE_KEY = 'vne_assigned_handles_v1';

export type ProfileCoverTheme = 'navy' | 'emerald' | 'amber' | 'violet';

export interface ProfileSocialLinks {
  website?: string;
  linkedin?: string;
  github?: string;
  orcid?: string;
  scholar?: string;
  x?: string;
}

export interface ProfilePublicStats {
  vnePoints: number;
  tierLevel: number;
  tierTitle: string;
  dailyStreak: number;
  avgAccuracy: number;
  srsReviewed: number;
  booksCount: number;
  nftCount: number;
  unlockedCount: number;
}

export interface UserPublicProfileConfig {
  original_handle: string;
  custom_handle: string;
  display_name: string;
  bio: string;
  location: string;
  specialty_tag: string;
  role_label?: string;
  target_goal?: string;
  organization?: string;
  avatar_url?: string;
  cover_theme?: ProfileCoverTheme;
  social_links?: ProfileSocialLinks;
  stats?: ProfilePublicStats;
  is_public?: boolean;
  has_edited_once: boolean;
  edited_at?: string;
  created_at?: string;
}

export const RESERVED_VNE_ROUTES = [
  'kinh-te-so',
  'blockchain-tai-san-so',
  'ai-cong-nghe',
  'digital-marketing',
  'nghien-cuu-khoa-hoc',
  'thu-vien-sach',
  'nguon-hoc-lieu-mo',
  'tu-sach-cong-cong',
  'tu-sach-cua-toi',
  'product',
  'hoc-vien',
  'course',
  'tu-dien',
  'ai-skills',
  'san-cong-nghe',
  'tin-kinh-te-viet-nam',
  'tin-tai-san-so',
  'tin-tri-tue-nhan-tao',
  'tin-quoc-te',
  'thi-truong',
  'du-bao',
  'gia-vang',
  'gia-crypto',
  'ty-gia-ngoai-te',
  'lai-suat-ngan-hang',
  'lai-suat-vay-ngan-hang',
  'gia-chung-khoan', 'quy-mo-etf-trai-phieu', 'gia-xang-dau',
  'learn-and-earn',
  'mo-phong',
  'luyen-tap',
  'tai-khoan',
  'cardano-hub',
  'web3-hub',
  'verify',
  'ai-lab',
  'admin',
  'founder',
  'user',
  'u',
  'api',
  'login',
  'register',
  'settings',
  'profile',
  've-chung-toi',
  'contact',
  'hop-tac-dang-bai',
  'bao-gia-quang-cao',
  'terms-of-use',
  'privacy-and-cookie-policy',
  'shop',
  'blog',
];

const VALID_SOCIAL_KEYS: Array<keyof ProfileSocialLinks> = [
  'website',
  'linkedin',
  'github',
  'orcid',
  'scholar',
  'x',
];

function notifyPublicProfileUpdated(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(PUBLIC_PROFILE_UPDATED_EVENT));
  }
}

export function sanitizeSocialLinks(links?: ProfileSocialLinks | null): ProfileSocialLinks {
  const out: ProfileSocialLinks = {};
  if (!links || typeof links !== 'object') return out;
  for (const key of VALID_SOCIAL_KEYS) {
    const raw = links[key];
    if (typeof raw !== 'string') continue;
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const normalized = /^https:\/\//i.test(trimmed)
      ? trimmed
      : /^[a-z0-9][a-z0-9.-]*\.[a-z]{2,}/i.test(trimmed)
        ? `https://${trimmed}`
        : '';
    if (normalized && normalized.length <= 256) {
      out[key] = normalized;
    }
  }
  return out;
}

/**
 * Rút gọn & chuẩn hóa username từ email để ẩn email bảo mật.
 * VD: tranthanhtung37@gmail.com -> tranthanhtung37
 */
export function getUsernameFromEmail(email?: string | null): string {
  if (!email || !email.includes('@')) return '';
  return email.split('@')[0].toLowerCase().replace(/[^a-z0-9_-]/g, '');
}

/**
 * Suy ra handle hợp lệ (3-32 ký tự) từ email để tạo URL /user/<handle> tự động.
 */
export function deriveHandleFromEmail(
  email?: string | null,
  fallbackName?: string | null,
  fallbackUid?: string | null,
): string {
  const prefix = getUsernameFromEmail(email);
  if (prefix.length >= 3) return prefix.slice(0, 32);
  if (prefix.length > 0) return `u-${prefix}`.slice(0, 32);

  const fromName = normalizeHandle(fallbackName);
  if (fromName.length >= 3) return fromName.slice(0, 32);

  const fromUid = normalizeHandle(fallbackUid);
  if (fromUid.length >= 3) return `member-${fromUid.slice(0, 8)}`.slice(0, 32);
  return 'vne-member';
}

export function normalizeHandle(raw?: string | null): string {
  return (raw || '')
    .replace(/^@/, '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '');
}

export function getAllPublicProfiles(): Record<string, UserPublicProfileConfig> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, UserPublicProfileConfig>) : {};
  } catch {
    return {};
  }
}

function saveProfilesMap(map: Record<string, UserPublicProfileConfig>): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

export function hasPublicProfile(handleOrUsername: string): boolean {
  const clean = normalizeHandle(handleOrUsername);
  if (!clean) return false;
  const map = getAllPublicProfiles();
  if (map[clean]) return true;
  return Object.values(map).some(
    (cfg) =>
      cfg.original_handle?.toLowerCase() === clean ||
      cfg.custom_handle?.toLowerCase() === clean,
  );
}

/**
 * Handle gốc máy chủ cấp cho từng email. Khác handle suy từ email khi phần trước @ đã có người khác dùng.
 */
function getAssignedHandles(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(ASSIGNED_HANDLE_KEY) || '{}') as Record<string, string>;
  } catch {
    return {};
  }
}

function rememberAssignedHandle(email: string, handle: string): void {
  try {
    localStorage.setItem(
      ASSIGNED_HANDLE_KEY,
      JSON.stringify({ ...getAssignedHandles(), [email.trim().toLowerCase()]: handle }),
    );
  } catch {
    // Ignore storage quota errors
  }
}

function resolveAccountHandle(account: UserAccountProfile): string {
  const assigned = getAssignedHandles()[(account.email || '').trim().toLowerCase()];
  return assigned || deriveHandleFromEmail(account.email, account.displayName, account.uid);
}

export function getCurrentUserOriginalHandle(): string {
  const profile = getSavedProfile();
  return profile ? resolveAccountHandle(profile) : '';
}

export function getCurrentUserPublicHandle(): string {
  const raw = getCurrentUserOriginalHandle();
  if (!raw) return '';
  const cfg = getPublicProfile(raw);
  return cfg.custom_handle || raw;
}

export function getPublicProfilePath(handle: string): string {
  const clean = normalizeHandle(handle);
  if (!clean) return '/user/';
  return `/user/${clean}`;
}

export function getPublicProfileUrl(handle: string): string {
  const clean = normalizeHandle(handle);
  if (!clean) return 'https://vneconomics.com/user/';
  return `https://vneconomics.com/user/${clean}`;
}

function getDefaultBio(): string {
  return tx({
    vi: 'Chào mừng bạn đến với hồ sơ tri thức trên VNEconomics! Khám phá hành trình học tập Kinh tế số, Blockchain, AI và bộ sưu tập NFT Sách Độc bản 1/1 của tôi.',
    en: 'Welcome to my VNEconomics knowledge profile! Explore my learning journey across Digital Economy, Blockchain, AI, and my 1-of-1 Exclusive Book NFT collection.',
    zh: '欢迎来到我的 VNEconomics 知识档案！探索我在数字经济、区块链、AI 领域的学习旅程与 1/1 独家图书 NFT 收藏。',
  });
}

export function getPublicProfile(handleOrUsername: string): UserPublicProfileConfig {
  const clean = normalizeHandle(handleOrUsername);
  const map = getAllPublicProfiles();

  const found =
    map[clean] ||
    Object.values(map).find(
      (cfg) =>
        cfg.original_handle?.toLowerCase() === clean ||
        cfg.custom_handle?.toLowerCase() === clean,
    );
  if (found) {
    return {
      ...found,
      bio: found.bio || getDefaultBio(),
      location: found.location || tx({ vi: 'Việt Nam', en: 'Vietnam', zh: '越南' }),
      specialty_tag:
        found.specialty_tag ||
        tx({ vi: 'Độc giả & Nhà Sưu tầm Tri thức VNE', en: 'Verified VNEconomics Reader', zh: '已验证的 VNEconomics 读者' }),
      cover_theme: found.cover_theme || 'navy',
      is_public: found.is_public !== false,
      social_links: found.social_links || {},
    };
  }

  const saved = getSavedProfile();
  const isMe = Boolean(
    saved &&
      (getCurrentUserOriginalHandle() === clean || normalizeHandle(saved.uid) === clean),
  );

  return {
    original_handle: clean || 'vne-member',
    custom_handle: clean || 'vne-member',
    display_name: isMe && saved?.displayName ? saved.displayName : clean || 'VNEconomics Member',
    bio: getDefaultBio(),
    location: tx({ vi: 'Việt Nam', en: 'Vietnam', zh: '越南' }),
    specialty_tag: tx({
      vi: 'Độc giả & Nhà Sưu tầm Tri thức VNE',
      en: 'Verified VNEconomics Reader',
      zh: '已验证的 VNEconomics 读者',
    }),
    role_label: isMe && saved?.role ? saved.role : undefined,
    target_goal: isMe && saved?.targetGoal ? saved.targetGoal : undefined,
    cover_theme: 'navy',
    social_links: {},
    is_public: true,
    has_edited_once: false,
  };
}

function mergeRemoteProfileIntoCache(remote: UserPublicProfileConfig): UserPublicProfileConfig {
  const map = getAllPublicProfiles();
  const key = (remote.original_handle || remote.custom_handle || '').toLowerCase();
  const existing = map[key];
  const merged: UserPublicProfileConfig = {
    ...(existing || {}),
    ...remote,
    original_handle: key,
    custom_handle: normalizeHandle(remote.custom_handle || remote.original_handle || key),
    social_links: remote.social_links || existing?.social_links || {},
    stats: remote.stats || existing?.stats,
    cover_theme: remote.cover_theme || existing?.cover_theme || 'navy',
    is_public: remote.is_public !== false,
    has_edited_once: Boolean(remote.has_edited_once || existing?.has_edited_once),
  };
  if (key) {
    map[key] = merged;
    saveProfilesMap(map);
  }
  return merged;
}

export async function syncPublicProfilesFromCloud(): Promise<void> {
  try {
    const res = await fetch('/api/profiles.php', { headers: { Accept: 'application/json' } });
    if (!res.ok) return;
    const json = await res.json();
    const profilesObj = json?.data?.profiles || json?.profiles;
    if (profilesObj && typeof profilesObj === 'object') {
      const map = getAllPublicProfiles();
      Object.entries(profilesObj as Record<string, UserPublicProfileConfig>).forEach(([k, val]) => {
        if (val && typeof val === 'object') {
          const normKey = (val.original_handle || k).toLowerCase();
          map[normKey] = {
            ...(map[normKey] || {}),
            ...val,
            original_handle: normKey,
            custom_handle: normalizeHandle(val.custom_handle || val.original_handle || normKey),
          };
        }
      });
      saveProfilesMap(map);
      notifyPublicProfileUpdated();
    }
  } catch {
    // Fallback to localStorage offline
  }
}

export async function fetchPublicProfileByHandle(
  handle: string,
): Promise<{ found: boolean; profile: UserPublicProfileConfig | null }> {
  const clean = normalizeHandle(handle);
  if (!clean) return { found: false, profile: null };
  try {
    const headers: Record<string, string> = { Accept: 'application/json' };
    const token = await getFirebaseIdToken();
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await fetch(`/api/profiles.php?handle=${encodeURIComponent(clean)}`, {
      headers,
      cache: 'no-store',
    });
    if (!res.ok) {
      return { found: hasPublicProfile(clean), profile: hasPublicProfile(clean) ? getPublicProfile(clean) : null };
    }
    const json = await res.json();
    const remote = (json?.data?.profile ?? json?.profile) as UserPublicProfileConfig | null | undefined;
    if (remote && typeof remote === 'object' && remote.original_handle) {
      const merged = mergeRemoteProfileIntoCache(remote);
      notifyPublicProfileUpdated();
      return { found: true, profile: merged };
    }
    return { found: hasPublicProfile(clean), profile: hasPublicProfile(clean) ? getPublicProfile(clean) : null };
  } catch {
    return { found: hasPublicProfile(clean), profile: hasPublicProfile(clean) ? getPublicProfile(clean) : null };
  }
}

/**
 * Tự động khởi tạo & đồng bộ hồ sơ /user/<email-prefix> khi đăng ký hoặc đăng nhập.
 * Không tiêu tốn 1/1 lượt đổi URL riêng của người dùng.
 */
export async function ensureUserProfileRegistered(
  account: UserAccountProfile,
  stats?: ProfilePublicStats,
): Promise<UserPublicProfileConfig | null> {
  const origHandle = resolveAccountHandle(account);
  if (!origHandle) return null;

  const map = getAllPublicProfiles();
  const existing = map[origHandle];
  const localProfile: UserPublicProfileConfig = existing
    ? {
        ...existing,
        display_name: existing.display_name || account.displayName || origHandle,
        role_label: existing.role_label || account.role,
        target_goal: existing.target_goal || account.targetGoal,
        stats: stats || existing.stats,
      }
    : {
        original_handle: origHandle,
        custom_handle: origHandle,
        display_name: account.displayName || origHandle,
        bio: '',
        location: tx({ vi: 'Việt Nam', en: 'Vietnam', zh: '越南' }),
        specialty_tag: tx({
          vi: 'Độc giả & Nhà Sưu tầm Tri thức VNE',
          en: 'Verified VNEconomics Reader',
          zh: '已验证的 VNEconomics 读者',
        }),
        role_label: account.role,
        target_goal: account.targetGoal,
        cover_theme: 'navy',
        social_links: {},
        stats,
        is_public: true,
        has_edited_once: false,
        created_at: new Date().toISOString().slice(0, 10),
      };

  map[origHandle] = localProfile;
  saveProfilesMap(map);
  notifyPublicProfileUpdated();

  try {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    const token = await getFirebaseIdToken();
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await fetch('/api/profiles.php', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        action: 'ensure',
        original_handle: origHandle,
        // Thông tin của chính tài khoản, không lấy từ hồ sơ trùng handle trong bộ nhớ trình duyệt
        display_name: account.displayName || origHandle,
        role_label: account.role,
        target_goal: account.targetGoal,
        stats,
      }),
    });
    if (res.ok) {
      const json = await res.json();
      const remote = (json?.data?.profile ?? json?.profile) as UserPublicProfileConfig | undefined;
      if (remote && remote.original_handle) {
        if (account.email) rememberAssignedHandle(account.email, remote.original_handle);
        if (remote.original_handle !== origHandle) {
          // Handle suy từ email là của người khác: bỏ bản tạm vừa ghi, lần đồng bộ sau sẽ nạp lại
          const cached = getAllPublicProfiles();
          delete cached[origHandle];
          saveProfilesMap(cached);
        }
        const merged = mergeRemoteProfileIntoCache(remote);
        notifyPublicProfileUpdated();
        return merged;
      }
    }
  } catch {
    // Local dev / offline fallback
  }

  return localProfile;
}

/**
 * Cập nhật không giới hạn thông tin hồ sơ (tên hiển thị, giới thiệu, ảnh bìa, ảnh đại diện,
 * đơn vị công tác, liên kết mạng xã hội / học thuật, quyền riêng tư) mà KHÔNG đổi URL /user/<handle>.
 */
export async function updatePublicProfileInfo(
  handleOrUsername: string,
  updates: {
    display_name?: string;
    bio?: string;
    location?: string;
    specialty_tag?: string;
    role_label?: string;
    target_goal?: string;
    organization?: string;
    cover_theme?: ProfileCoverTheme;
    avatar_url?: string;
    clear_avatar?: boolean;
    social_links?: ProfileSocialLinks;
    stats?: ProfilePublicStats;
    is_public?: boolean;
  },
): Promise<{ success: boolean; error?: string; profile?: UserPublicProfileConfig }> {
  const current = getPublicProfile(handleOrUsername);
  const nextName = (updates.display_name !== undefined ? updates.display_name : current.display_name).trim();
  if (nextName.length < 2) {
    return {
      success: false,
      error: tx({
        vi: 'Tên hiển thị phải có ít nhất 2 ký tự.',
        en: 'Display name must be at least 2 characters.',
        zh: '显示名称至少需要 2 个字符。',
      }),
    };
  }

  const nextSocial =
    updates.social_links !== undefined
      ? sanitizeSocialLinks(updates.social_links)
      : current.social_links || {};

  const nextAvatar = updates.clear_avatar
    ? ''
    : updates.avatar_url !== undefined
      ? updates.avatar_url.trim()
      : current.avatar_url || '';

  const updated: UserPublicProfileConfig = {
    ...current,
    display_name: nextName,
    bio: updates.bio !== undefined ? updates.bio.trim() : current.bio,
    location:
      updates.location !== undefined
        ? updates.location.trim() || tx({ vi: 'Việt Nam', en: 'Vietnam', zh: '越南' })
        : current.location,
    specialty_tag:
      updates.specialty_tag !== undefined
        ? updates.specialty_tag.trim() || current.specialty_tag
        : current.specialty_tag,
    role_label: updates.role_label !== undefined ? updates.role_label.trim() : current.role_label,
    target_goal: updates.target_goal !== undefined ? updates.target_goal.trim() : current.target_goal,
    organization: updates.organization !== undefined ? updates.organization.trim() : current.organization,
    cover_theme: updates.cover_theme || current.cover_theme || 'navy',
    avatar_url: nextAvatar,
    social_links: nextSocial,
    stats: updates.stats || current.stats,
    is_public: updates.is_public !== undefined ? updates.is_public : current.is_public !== false,
  };

  const map = getAllPublicProfiles();
  map[updated.original_handle.toLowerCase()] = updated;
  saveProfilesMap(map);

  const saved = getSavedProfile();
  if (saved && getCurrentUserOriginalHandle() === updated.original_handle) {
    const validRoles: LearnerRole[] = [
      'Sinh viên',
      'Nghiên cứu sinh',
      'Giảng viên',
      'Nhà phát triển / Đầu tư',
    ];
    const nextRole = validRoles.includes(updated.role_label as LearnerRole)
      ? (updated.role_label as LearnerRole)
      : saved.role;
    saveLocalProfile({
      displayName: updated.display_name,
      role: nextRole,
      targetGoal: updated.target_goal || saved.targetGoal,
    });
  }
  notifyPublicProfileUpdated();

  try {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    const token = await getFirebaseIdToken();
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await fetch('/api/profiles.php', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        action: 'update_info',
        original_handle: updated.original_handle,
        display_name: updated.display_name,
        bio: updated.bio,
        location: updated.location,
        specialty_tag: updated.specialty_tag,
        role_label: updated.role_label,
        target_goal: updated.target_goal,
        organization: updated.organization,
        cover_theme: updated.cover_theme,
        avatar_url: updates.clear_avatar ? '' : updated.avatar_url,
        clear_avatar: Boolean(updates.clear_avatar),
        social_links: updated.social_links,
        stats: updated.stats,
        is_public: updated.is_public,
      }),
    });
    if (res.ok) {
      const json = await res.json();
      const remote = (json?.data?.profile ?? json?.profile) as UserPublicProfileConfig | undefined;
      if (remote && remote.original_handle) {
        const merged = mergeRemoteProfileIntoCache(remote);
        notifyPublicProfileUpdated();
        return { success: true, profile: merged };
      }
    }
  } catch {
    // Offline fallback: local update already persisted
  }

  return { success: true, profile: updated };
}

/**
 * Lưu chỉnh sửa URL & Hồ sơ cá nhân (Mỗi tài khoản chỉ được đổi URL /user/<handle> duy nhất 1 lần).
 */
export function saveOneTimeProfileEdit(
  handleOrUsername: string,
  updates: {
    custom_handle: string;
    display_name: string;
    bio: string;
    location: string;
    specialty_tag: string;
    avatar_url?: string;
    role_label?: string;
    target_goal?: string;
    organization?: string;
    cover_theme?: ProfileCoverTheme;
    social_links?: ProfileSocialLinks;
    stats?: ProfilePublicStats;
    is_public?: boolean;
  },
): {
  success: boolean;
  error?: string;
  profile?: UserPublicProfileConfig;
} {
  const current = getPublicProfile(handleOrUsername);

  if (current.has_edited_once) {
    return {
      success: false,
      error: tx({
        vi: 'Bạn đã sử dụng 1/1 lượt chỉnh sửa URL /user duy nhất! Đường dẫn hiện đã được khóa vĩnh viễn.',
        en: 'You have already used your 1/1 one-time /user URL edit. Your identity handle is now permanently locked.',
        zh: '您已使用 1/1 次单次 /user URL 修改机会。您的身份链接现已被永久锁定。',
      }),
    };
  }

  const cleanCustomHandle = normalizeHandle(updates.custom_handle);
  if (cleanCustomHandle.length < 3 || cleanCustomHandle.length > 32) {
    return {
      success: false,
      error: tx({
        vi: 'Mã định danh URL phải từ 3 đến 32 ký tự (chữ thường, số, gạch ngang hoặc gạch dưới).',
        en: 'Handle (@username) must be 3 to 32 characters (lowercase letters, numbers, hyphens, or underscores).',
        zh: '链接 (@username) 必须为 3 到 32 个字符（小写字母、数字、连字符或下划线）。',
      }),
    };
  }

  if (RESERVED_VNE_ROUTES.includes(cleanCustomHandle) || Boolean(getPostBySlug(cleanCustomHandle))) {
    return {
      success: false,
      error: tx({
        vi: 'Đường dẫn này trùng với route hệ thống hoặc bài viết có sẵn. Vui lòng chọn tên khác!',
        en: 'This URL handle conflicts with an existing system route or article. Please choose another handle.',
        zh: '此 URL 链接与现有的系统路由或文章冲突。请选择其他链接。',
      }),
    };
  }

  const map = getAllPublicProfiles();
  const conflict = Object.values(map).find(
    (cfg) =>
      cfg.original_handle !== current.original_handle &&
      (cfg.custom_handle?.toLowerCase() === cleanCustomHandle ||
        cfg.original_handle?.toLowerCase() === cleanCustomHandle),
  );
  if (conflict) {
    const lang = getLanguage();
    return {
      success: false,
      error:
        lang === 'en'
          ? `Handle @${cleanCustomHandle} is already claimed by another member.`
          : lang === 'zh'
            ? `链接 @${cleanCustomHandle} 已被其他成员占用。`
            : `Đường dẫn @${cleanCustomHandle} đã thuộc về thành viên khác!`,
    };
  }

  const cleanDisplayName = updates.display_name.trim();
  if (cleanDisplayName.length < 2) {
    return {
      success: false,
      error: tx({
        vi: 'Tên hiển thị phải có ít nhất 2 ký tự.',
        en: 'Display name must be at least 2 characters.',
        zh: '显示名称至少需要 2 个字符。',
      }),
    };
  }

  const updatedProfile: UserPublicProfileConfig = {
    original_handle: current.original_handle,
    custom_handle: cleanCustomHandle,
    display_name: cleanDisplayName,
    bio: updates.bio.trim() || current.bio,
    location: updates.location.trim() || tx({ vi: 'Việt Nam', en: 'Vietnam', zh: '越南' }),
    specialty_tag: updates.specialty_tag.trim() || current.specialty_tag,
    role_label: updates.role_label !== undefined ? updates.role_label.trim() : current.role_label,
    target_goal: updates.target_goal !== undefined ? updates.target_goal.trim() : current.target_goal,
    organization: updates.organization !== undefined ? updates.organization.trim() : current.organization,
    cover_theme: updates.cover_theme || current.cover_theme || 'navy',
    avatar_url: updates.avatar_url?.trim() || current.avatar_url,
    social_links: updates.social_links
      ? sanitizeSocialLinks(updates.social_links)
      : current.social_links || {},
    stats: updates.stats || current.stats,
    is_public: updates.is_public !== undefined ? updates.is_public : current.is_public !== false,
    has_edited_once: true,
    edited_at: new Date().toISOString().slice(0, 10),
    created_at: current.created_at || new Date().toISOString().slice(0, 10),
  };

  map[current.original_handle.toLowerCase()] = updatedProfile;
  saveProfilesMap(map);
  if (getSavedProfile()) {
    saveLocalProfile({ displayName: cleanDisplayName });
  }
  notifyPublicProfileUpdated();

  // Non-blocking authenticated sync to Plesk PHP API
  void getFirebaseIdToken()
    .then((token) => {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) headers.Authorization = `Bearer ${token}`;
      return fetch('/api/profiles.php', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          action: 'claim_handle',
          ...updatedProfile,
        }),
      });
    })
    .catch(() => {});

  return { success: true, profile: updatedProfile };
}
