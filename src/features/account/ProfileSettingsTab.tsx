import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  Copy,
  Download,
  Eye,
  EyeOff,
  Globe,
  Link2,
  Lock,
  Palette,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
  User,
  Wallet,
} from 'lucide-react';
import { useTranslation } from '../../core/i18n/index.ts';
import { tx } from '../../core/i18n/i18nService.ts';
import { useWalletSession } from '../web3/useWalletSession.ts';
import {
  exportFullLearnerBackup,
  importLearnerBackup,
  type LearnerRole,
  type UserAccountProfile,
} from './accountService.ts';
import { getPostBySlug } from '../../core/data/posts.ts';
import { getProfileCoverThemes } from './profileHelpers.ts';
import {
  getPublicProfileUrl,
  normalizeHandle,
  saveOneTimeProfileEdit,
  updatePublicProfileInfo,
  type ProfileCoverTheme,
  type ProfilePublicStats,
  type ProfileSocialLinks,
  type UserPublicProfileConfig,
} from './publicProfileService.ts';

interface ProfileSettingsTabProps {
  profileConfig: UserPublicProfileConfig;
  currentUser: UserAccountProfile | null;
  liveStats: ProfilePublicStats;
  onProfileUpdated: (next: UserPublicProfileConfig) => void;
  onHandleChanged: (newHandle: string) => void;
  onStatusMessage: (msg: string, tone: 'ok' | 'error') => void;
}

const ROLE_OPTIONS: Array<{ value: LearnerRole; labelEn: string; labelZh: string }> = [
  { value: 'Sinh viên', labelEn: 'Student', labelZh: '学生' },
  { value: 'Nghiên cứu sinh', labelEn: 'PhD / Researcher', labelZh: '博士 / 研究生' },
  { value: 'Giảng viên', labelEn: 'Lecturer / Professor', labelZh: '讲师 / 教授' },
  { value: 'Nhà phát triển / Đầu tư', labelEn: 'Developer / Investor', labelZh: '开发者 / 投资者' },
];

export const ProfileSettingsTab: React.FC<ProfileSettingsTabProps> = ({
  profileConfig,
  currentUser,
  liveStats,
  onProfileUpdated,
  onHandleChanged,
  onStatusMessage,
}) => {
  const { lang } = useTranslation();
  const { evm, cardano } = useWalletSession();
  const coverThemes = getProfileCoverThemes();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Card 1: One-time /user/<handle> customization
  const [customHandle, setCustomHandle] = useState(
    profileConfig.custom_handle || profileConfig.original_handle,
  );
  const [confirmedOneTime, setConfirmedOneTime] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [handleError, setHandleError] = useState<string | null>(null);

  // Card 2: Unlimited profile info edits
  const [displayName, setDisplayName] = useState(profileConfig.display_name || '');
  const [roleLabel, setRoleLabel] = useState(
    profileConfig.role_label || currentUser?.role || 'Sinh viên',
  );
  const [specialtyTag, setSpecialtyTag] = useState(profileConfig.specialty_tag || '');
  const [organization, setOrganization] = useState(profileConfig.organization || '');
  const [location, setLocation] = useState(
    profileConfig.location || tx({ vi: 'Việt Nam', en: 'Vietnam', zh: '越南' }),
  );
  const [targetGoal, setTargetGoal] = useState(
    profileConfig.target_goal ||
      currentUser?.targetGoal ||
      tx({
        vi: 'Làm chủ Kinh tế số, Blockchain & AI',
        en: 'Master Digital Economy, Blockchain & AI',
        zh: '精通数字经济、区块链与 AI',
      }),
  );
  const [bio, setBio] = useState(profileConfig.bio || '');
  const [coverTheme, setCoverTheme] = useState<ProfileCoverTheme>(
    profileConfig.cover_theme || 'navy',
  );
  const [avatarUrl, setAvatarUrl] = useState(profileConfig.avatar_url || '');
  const [clearAvatar, setClearAvatar] = useState(false);
  const [isPublic, setIsPublic] = useState(profileConfig.is_public !== false);
  const [socialLinks, setSocialLinks] = useState<ProfileSocialLinks>({
    website: profileConfig.social_links?.website || '',
    orcid: profileConfig.social_links?.orcid || '',
    scholar: profileConfig.social_links?.scholar || '',
    linkedin: profileConfig.social_links?.linkedin || '',
    github: profileConfig.social_links?.github || '',
    x: profileConfig.social_links?.x || '',
  });
  const [savingInfo, setSavingInfo] = useState(false);

  const effectiveHandle = profileConfig.custom_handle || profileConfig.original_handle;
  const previewHandle = normalizeHandle(customHandle) || effectiveHandle;
  const liveUrl = getPublicProfileUrl(effectiveHandle);

  const handleCopyUrl = () => {
    navigator.clipboard?.writeText(liveUrl);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      onStatusMessage(
        tx({
          vi: 'Ảnh đại diện tối đa 2MB.',
          en: 'Avatar image must be under 2MB.',
          zh: '头像图片大小须小于 2MB。',
        }),
        'error',
      );
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (ev.target?.result) {
        setAvatarUrl(String(ev.target.result));
        setClearAvatar(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleClaimHandle = (e: React.FormEvent) => {
    e.preventDefault();
    setHandleError(null);
    if (!confirmedOneTime) {
      setHandleError(
        tx({
          vi: 'Vui lòng tích ô xác nhận quy tắc chỉ đổi URL /user duy nhất 1 lần!',
          en: 'Please confirm that you understand your /user URL can only be changed ONCE.',
          zh: '请确认您已理解 /user URL 仅可修改一次的规则。',
        }),
      );
      return;
    }
    const res = saveOneTimeProfileEdit(profileConfig.original_handle, {
      custom_handle: customHandle,
      display_name: displayName || profileConfig.display_name,
      bio,
      location,
      specialty_tag: specialtyTag,
      role_label: roleLabel,
      target_goal: targetGoal,
      organization,
      cover_theme: coverTheme,
      avatar_url: clearAvatar ? '' : avatarUrl,
      social_links: socialLinks,
      stats: liveStats,
      is_public: isPublic,
    }, (slug) => Boolean(getPostBySlug(slug)));
    if (!res.success || !res.profile) {
      setHandleError(
        res.error ||
          tx({
            vi: 'Không thể cập nhật URL cá nhân.',
            en: 'Could not update personal URL.',
            zh: '无法更新个人链接。',
          }),
      );
      return;
    }
    onProfileUpdated(res.profile);
    onStatusMessage(
      tx({
        vi: `Đã khóa vĩnh viễn đường dẫn ${getPublicProfileUrl(res.profile.custom_handle)} (1/1).`,
        en: `Personal URL permanently locked to ${getPublicProfileUrl(res.profile.custom_handle)} (1/1).`,
        zh: `个人链接已永久锁定为 ${getPublicProfileUrl(res.profile.custom_handle)} (1/1)。`,
      }),
      'ok',
    );
    if (res.profile.custom_handle !== effectiveHandle) {
      onHandleChanged(res.profile.custom_handle);
    }
  };

  const handleSaveInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingInfo(true);
    try {
      const res = await updatePublicProfileInfo(profileConfig.original_handle, {
        display_name: displayName,
        bio,
        location,
        specialty_tag: specialtyTag,
        role_label: roleLabel,
        target_goal: targetGoal,
        organization,
        cover_theme: coverTheme,
        avatar_url: avatarUrl,
        clear_avatar: clearAvatar,
        social_links: socialLinks,
        stats: liveStats,
        is_public: isPublic,
      });
      if (!res.success || !res.profile) {
        onStatusMessage(
          res.error ||
            tx({
              vi: 'Không thể lưu thay đổi hồ sơ.',
              en: 'Could not save profile changes.',
              zh: '无法保存档案更改。',
            }),
          'error',
        );
        return;
      }
      setClearAvatar(false);
      onProfileUpdated(res.profile);
      onStatusMessage(
        tx({
          vi: 'Đã lưu và đồng bộ thông tin hồ sơ cá nhân!',
          en: 'Personal profile details saved and synced!',
          zh: '个人档案信息已保存并同步！',
        }),
        'ok',
      );
    } finally {
      setSavingInfo(false);
    }
  };

  const handleExport = () => {
    const json = exportFullLearnerBackup();
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vneconomics-profile-${effectiveHandle}-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = importLearnerBackup(String(reader.result || ''));
      onStatusMessage(res.message, res.ok ? 'ok' : 'error');
    };
    reader.readAsText(file);
  };

  const maskedEmail = (() => {
    const email = currentUser?.email || '';
    if (!email.includes('@')) return '';
    const [local, domain] = email.split('@');
    if (local.length <= 2) return `${local[0] || '*'}*@${domain}`;
    return `${local.slice(0, 2)}***@${domain}`;
  })();

  return (
    <div className="space-y-6">
      {/* Card 1: Personal /user URL */}
      <section className="p-5 sm:p-6 rounded-2xl bg-paper-50 dark:bg-ink-900 border border-paper-300 dark:border-ink-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-serif font-bold text-base text-ink-950 dark:text-paper-50 flex items-center gap-2">
              <Globe className="w-4 h-4 text-[#146EBE]" />
              {tx({
                vi: 'Đường dẫn cá nhân (/user)',
                en: 'Personal URL (/user)',
                zh: '个人专属链接 (/user)',
              })}
            </h3>
            <p className="text-xs text-ink-500 dark:text-ink-400 mt-0.5">
              {tx({
                vi: 'Được tạo tự động từ tiền tố email đăng ký và cho phép đổi tùy chỉnh duy nhất 1 lần.',
                en: 'Auto-generated from your registered email prefix with a one-time custom URL change.',
                zh: '根据您的注册邮箱前缀自动生成，并提供唯一一次自定义修改机会。',
              })}
            </p>
          </div>
          {profileConfig.has_edited_once ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold">
              <Lock className="w-3.5 h-3.5" />
              {tx({
                vi: 'Đã khóa (1/1)',
                en: 'Locked (1/1)',
                zh: '已锁定 (1/1)',
              })}
              {profileConfig.edited_at ? ` • ${profileConfig.edited_at}` : ''}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-[11px] font-bold">
              {tx({
                vi: 'Còn 1 lượt đổi URL',
                en: '1 URL change available',
                zh: '剩余 1 次修改机会',
              })}
            </span>
          )}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2 p-3 rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-300 dark:border-ink-800">
          <span className="font-mono text-xs text-[#146EBE] dark:text-sky-300 truncate flex-1">
            {liveUrl}
          </span>
          <button
            type="button"
            onClick={handleCopyUrl}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#146EBE] hover:bg-[#0f5ba0] text-white text-xs font-bold shrink-0"
          >
            {copiedUrl ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedUrl
              ? tx({ vi: 'Đã sao chép', en: 'Copied', zh: '已复制' })
              : tx({ vi: 'Sao chép URL', en: 'Copy URL', zh: '复制链接' })}
          </button>
        </div>

        {!profileConfig.has_edited_once && (
          <form onSubmit={handleClaimHandle} className="space-y-3 pt-2 border-t border-paper-200 dark:border-ink-800 text-xs">
            <div className="space-y-1">
              <label className="font-bold text-ink-800 dark:text-paper-100 block">
                {tx({
                  vi: 'Đổi sang URL tùy chỉnh (3–32 ký tự: chữ thường, số, gạch ngang, gạch dưới)',
                  en: 'Switch to custom URL (3–32 chars: lowercase letters, numbers, hyphens, underscores)',
                  zh: '修改为自定义 URL（3–32 位：小写字母、数字、连字符或下划线）',
                })}
              </label>
              <div className="flex items-center rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-950 overflow-hidden">
                <span className="px-3 py-2.5 bg-paper-200/70 dark:bg-ink-800 text-ink-500 font-mono shrink-0">
                  vneconomics.com/user/
                </span>
                <input
                  type="text"
                  required
                  value={customHandle}
                  onChange={(e) => setCustomHandle(e.target.value)}
                  placeholder="your-handle"
                  className="flex-1 px-3 py-2.5 bg-transparent font-mono focus:outline-none text-ink-950 dark:text-paper-50"
                />
              </div>
              <p className="text-[11px] text-ink-500">
                {tx({ vi: 'Xem trước:', en: 'Preview:', zh: '预览：' })}{' '}
                <span className="font-mono font-semibold text-[#146EBE] dark:text-sky-400">
                  {getPublicProfileUrl(previewHandle)}
                </span>
              </p>
            </div>

            <label className="flex items-start gap-2 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-800 cursor-pointer">
              <input
                type="checkbox"
                checked={confirmedOneTime}
                onChange={(e) => setConfirmedOneTime(e.target.checked)}
                className="mt-0.5"
              />
              <span className="text-amber-900 dark:text-amber-200 leading-relaxed">
                {tx({
                  vi: 'Tôi xác nhận hiểu rằng mỗi tài khoản chỉ được đổi đường dẫn /user duy nhất 1 LẦN và sẽ khóa cố định sau khi lưu. (Các thông tin hồ sơ khác vẫn có thể cập nhật bất cứ lúc nào.)',
                  en: 'I understand my /user URL handle can only be changed ONCE and will be permanently locked afterward. (Other profile details remain editable anytime.)',
                  zh: '我确认理解每个账户仅可修改一次 /user URL 链接，保存后将被永久锁定。（其他档案信息仍可随时编辑。）',
                })}
              </span>
            </label>

            {handleError && (
              <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 font-semibold">
                {handleError}
              </div>
            )}

            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-ink-950 font-bold"
            >
              <Lock className="w-3.5 h-3.5" />
              {tx({
                vi: 'Lưu & Khóa URL (1/1)',
                en: 'Save & Lock URL (1/1)',
                zh: '保存并锁定 URL (1/1)',
              })}
            </button>
          </form>
        )}
      </section>

      {/* Card 2: Personal & Academic Identity (Editable anytime) */}
      <form
        onSubmit={handleSaveInfo}
        className="p-5 sm:p-6 rounded-2xl bg-paper-50 dark:bg-ink-900 border border-paper-300 dark:border-ink-800 space-y-5 text-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-serif font-bold text-base text-ink-950 dark:text-paper-50 flex items-center gap-2">
              <User className="w-4 h-4 text-[#146EBE]" />
              {tx({
                vi: 'Thông tin Cá nhân & Học thuật',
                en: 'Personal & Academic Identity',
                zh: '个人与学术信息',
              })}
            </h3>
            <p className="text-xs text-ink-500 dark:text-ink-400 mt-0.5">
              {tx({
                vi: 'Bạn có thể chỉnh sửa không giới hạn số lần — không ảnh hưởng lượt khóa URL.',
                en: 'Editable anytime with no limit — does not affect your URL lock.',
                zh: '可随时无限次修改，不影响 URL 锁定状态。',
              })}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsPublic((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border font-bold transition-colors ${
              isPublic
                ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                : 'border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 text-ink-600 dark:text-ink-400'
            }`}
          >
            {isPublic ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            {isPublic
              ? tx({ vi: 'Hồ sơ Công khai', en: 'Public Profile', zh: '公开档案' })
              : tx({ vi: 'Hồ sơ Riêng tư', en: 'Private Profile', zh: '私密档案' })}
          </button>
        </div>

        {/* Avatar & Cover Theme */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 p-4 rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800">
          <div className="flex items-center gap-4">
            {avatarUrl && !clearAvatar ? (
              <img
                src={avatarUrl}
                alt={displayName}
                className="w-16 h-16 rounded-2xl object-cover border border-paper-300 dark:border-ink-700 bg-white shrink-0"
              />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-[#146EBE] text-white flex items-center justify-center font-serif text-2xl font-bold shrink-0">
                {(displayName || effectiveHandle).charAt(0).toUpperCase()}
              </div>
            )}
            <div className="space-y-2">
              <div className="font-bold text-ink-900 dark:text-paper-100">
                {tx({ vi: 'Ảnh đại diện (< 2MB)', en: 'Avatar Image (< 2MB)', zh: '头像图片 (< 2MB)' })}
              </div>
              <div className="flex flex-wrap gap-2">
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-ink-900 border border-paper-300 dark:border-ink-700 cursor-pointer hover:border-[#146EBE] font-semibold">
                  <Upload className="w-3.5 h-3.5 text-[#146EBE]" />
                  <span>{tx({ vi: 'Tải ảnh lên', en: 'Upload', zh: '上传' })}</span>
                  <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleAvatarUpload} className="hidden" />
                </label>
                {avatarUrl && !clearAvatar && (
                  <button
                    type="button"
                    onClick={() => {
                      setClearAvatar(true);
                      setAvatarUrl('');
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 font-semibold"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    {tx({ vi: 'Gỡ ảnh', en: 'Remove', zh: '移除' })}
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="font-bold text-ink-900 dark:text-paper-100 flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5 text-[#146EBE]" />
              {tx({ vi: 'Màu nền banner hồ sơ', en: 'Profile Cover Theme', zh: '主页横幅主题色' })}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {coverThemes.map((t) => {
                const active = coverTheme === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setCoverTheme(t.id)}
                    className={`p-1.5 rounded-xl border text-left transition-all ${
                      active
                        ? 'border-[#146EBE] ring-2 ring-[#146EBE]/30 bg-white dark:bg-ink-900'
                        : 'border-paper-300 dark:border-ink-800 hover:border-ink-400'
                    }`}
                  >
                    <div className={`h-7 rounded-lg ${t.swatchClass} mb-1`} />
                    <div className="text-[10px] font-semibold truncate">{t.label}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Basic Identity Fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="font-bold block">
              {tx({ vi: 'Tên hiển thị', en: 'Display Name', zh: '显示名称' })}
            </label>
            <input
              type="text"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950"
            />
          </div>
          <div className="space-y-1">
            <label className="font-bold block">
              {tx({ vi: 'Vai trò học tập', en: 'Learning Role', zh: '学习角色' })}
            </label>
            <select
              value={roleLabel}
              onChange={(e) => setRoleLabel(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950"
            >
              {ROLE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {lang === 'zh' ? opt.labelZh : lang === 'en' ? opt.labelEn : opt.value}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="font-bold block">
              {tx({ vi: 'Danh hiệu chuyên môn', en: 'Specialty Badge', zh: '专业标签' })}
            </label>
            <input
              type="text"
              value={specialtyTag}
              onChange={(e) => setSpecialtyTag(e.target.value)}
              placeholder={tx({
                vi: 'VD: Nghiên cứu Kinh tế số & Blockchain',
                en: 'e.g., Digital Economy & Blockchain Researcher',
                zh: '例如：数字经济与区块链研究者',
              })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950"
            />
          </div>
          <div className="space-y-1">
            <label className="font-bold block">
              {tx({ vi: 'Trường / Đơn vị công tác', en: 'University / Organization', zh: '学校 / 机构' })}
            </label>
            <input
              type="text"
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              placeholder={tx({
                vi: 'VD: ĐH Nguyễn Tất Thành',
                en: 'e.g., Nguyen Tat Thanh University',
                zh: '例如：阮必成大学',
              })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950"
            />
          </div>
          <div className="space-y-1">
            <label className="font-bold block">
              {tx({ vi: 'Khu vực', en: 'Location', zh: '所在地区' })}
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950"
            />
          </div>
          <div className="space-y-1">
            <label className="font-bold block">
              {tx({ vi: 'Mục tiêu học tập', en: 'Learning Goal', zh: '学习目标' })}
            </label>
            <input
              type="text"
              value={targetGoal}
              onChange={(e) => setTargetGoal(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="font-bold block">
            {tx({ vi: 'Giới thiệu bản thân', en: 'Bio', zh: '个人简介' })}
          </label>
          <textarea
            rows={3}
            maxLength={600}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950"
          />
        </div>

        {/* Social & Academic Links */}
        <div className="space-y-3 pt-2 border-t border-paper-200 dark:border-ink-800">
          <div className="font-bold text-ink-900 dark:text-paper-100 flex items-center gap-1.5">
            <Link2 className="w-4 h-4 text-[#146EBE]" />
            {tx({
              vi: 'Liên kết Học thuật & Mạng xã hội (https://)',
              en: 'Academic & Social Links (https://)',
              zh: '学术与社交链接 (https://)',
            })}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {(
              [
                ['website', 'Website', 'https://yoursite.com'],
                ['orcid', 'ORCID', 'https://orcid.org/0000-...'],
                ['scholar', 'Google Scholar', 'https://scholar.google.com/...'],
                ['linkedin', 'LinkedIn', 'https://linkedin.com/in/...'],
                ['github', 'GitHub', 'https://github.com/...'],
                ['x', 'X / Twitter', 'https://x.com/...'],
              ] as const
            ).map(([key, label, ph]) => (
              <div key={key} className="space-y-1">
                <label className="font-semibold text-ink-600 dark:text-ink-400 block">{label}</label>
                <input
                  type="url"
                  value={socialLinks[key] || ''}
                  onChange={(e) =>
                    setSocialLinks((prev) => ({ ...prev, [key]: e.target.value }))
                  }
                  placeholder={ph}
                  className="w-full px-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 font-mono text-[11px]"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={savingInfo}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#146EBE] hover:bg-[#0f5ba0] text-white font-bold disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            {savingInfo
              ? tx({ vi: 'Đang lưu...', en: 'Saving...', zh: '保存中...' })
              : tx({ vi: 'Lưu thay đổi hồ sơ', en: 'Save Profile Changes', zh: '保存档案更改' })}
          </button>
        </div>
      </form>

      {/* Card 3: Account Security & Testnet Wallets */}
      <section className="p-5 sm:p-6 rounded-2xl bg-paper-50 dark:bg-ink-900 border border-paper-300 dark:border-ink-800 space-y-4 text-xs">
        <h3 className="font-serif font-bold text-base text-ink-950 dark:text-paper-50 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          {tx({
            vi: 'Tài khoản & Ví Web3 Testnet',
            en: 'Account & Web3 Testnet Wallets',
            zh: '账户与 Web3 测试网钱包',
          })}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800 space-y-1.5">
            <div className="text-ink-500">{tx({ vi: 'Email (đã ẩn bảo mật)', en: 'Email (privacy-masked)', zh: '电子邮箱（隐私脱敏）' })}</div>
            <div className="font-mono font-bold text-ink-950 dark:text-paper-50">
              {maskedEmail || tx({ vi: 'Chưa gắn email', en: 'No email linked', zh: '未绑定邮箱' })}
            </div>
            <div className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold">
              {tx({ vi: 'Phương thức:', en: 'Provider:', zh: '认证方式：' })}{' '}
              {currentUser?.provider === 'firebase' ? 'Firebase Auth' : 'Local Profile'}
            </div>
          </div>
          <div className="p-4 rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-ink-500 inline-flex items-center gap-1.5">
                <Wallet className="w-3.5 h-3.5 text-[#146EBE]" />
                {tx({ vi: 'Ví Testnet đã kết nối', en: 'Connected Testnet Wallets', zh: '已连接的测试网钱包' })}
              </span>
              <Link to="/web3-hub/" className="font-bold text-[#146EBE] hover:underline">
                {tx({ vi: 'Quản lý ví →', en: 'Manage →', zh: '管理 →' })}
              </Link>
            </div>
            <div className="space-y-1 font-mono text-[11px]">
              <div>
                EVM:{' '}
                <span className={evm?.connected ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-ink-500'}>
                  {evm?.connected
                    ? `${evm.address.slice(0, 6)}...${evm.address.slice(-4)} (${evm.networkName})`
                    : tx({ vi: 'Chưa kết nối', en: 'Not connected', zh: '未连接' })}
                </span>
              </div>
              <div>
                Cardano:{' '}
                <span className={cardano?.connected ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-ink-500'}>
                  {cardano?.connected
                    ? `${cardano.walletId.toUpperCase()} (${cardano.isTestnet ? 'Preprod' : 'MAINNET'})`
                    : tx({ vi: 'Chưa kết nối', en: 'Not connected', zh: '未连接' })}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Card 4: JSON Backup & Restore */}
      <section className="p-5 sm:p-6 rounded-2xl bg-paper-50 dark:bg-ink-900 border border-paper-300 dark:border-ink-800 space-y-3 text-xs">
        <h3 className="font-serif font-bold text-base text-ink-950 dark:text-paper-50">
          {tx({
            vi: 'Sao lưu & Khôi phục Dữ liệu Học tập (.JSON)',
            en: 'Backup & Restore Learning Data (.JSON)',
            zh: '备份与恢复学习数据 (.JSON)',
          })}
        </h3>
        <p className="text-ink-500 dark:text-ink-400">
          {tx({
            vi: 'Xuất toàn bộ hồ sơ /user, điểm VNE, lịch sử luyện tập, thẻ SM-2, Mistake Vault, Tủ sách và tài nguyên đã mở khóa sang thiết bị khác.',
            en: 'Export your /user profile, VNE Points, practice history, SM-2 cards, Mistake Vault, bookshelf, and unlocked resources to another device.',
            zh: '将您的 /user 档案、VNE 积分、练习历史、SM-2 卡片、错题库、书架和已解锁资源导出到其他设备。',
          })}
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#146EBE] hover:bg-[#0f5ba0] text-white font-bold"
          >
            <Download className="w-4 h-4" />
            {tx({ vi: 'Xuất file Backup JSON', en: 'Export JSON Backup', zh: '导出 JSON 备份' })}
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 font-semibold hover:border-[#146EBE]"
          >
            <Upload className="w-4 h-4" />
            {tx({ vi: 'Nhập file Backup JSON', en: 'Import JSON Backup', zh: '导入 JSON 备份' })}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImport}
            className="hidden"
          />
        </div>
      </section>
    </div>
  );
};
