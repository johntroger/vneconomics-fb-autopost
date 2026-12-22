import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Award,
  Bookmark,
  Download,
  Flame,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Settings,
  Sparkles,
  Upload,
  User,
  X,
} from 'lucide-react';
import { getPointsState, getUnlockedItemKeys } from '../game/vneGameService.ts';
import { getLexiconEntries } from '../glossary/glossaryEnrichment.ts';
import { canonicalTermSlug } from '../glossary/glossaryMeta.ts';
import { useTranslation } from '../../core/i18n/index.ts';
import {
  getDailyQuests,
  getLocalizedPracticeQuestions,
  getMistakeVault,
  getPracticeHistory,
  getSrsMap,
} from '../practice/practiceEngine.ts';
import {
  exportFullLearnerBackup,
  getMasteredSlugs,
  importLearnerBackup,
  saveLocalProfile,
  signOutAccount,
  type LearnerRole,
  type UserAccountProfile,
} from './accountService.ts';
import { tx } from '../../core/i18n/i18nService.ts';
import {
  getCurrentUserPublicHandle,
  getPublicProfilePath,
  getPublicProfileUrl,
} from './publicProfileService.ts';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserAccountProfile | null;
  onOpenAuth: () => void;
  onProfileChange: (p: UserAccountProfile | null) => void;
}

type ProfileTab = 'overview' | 'mistakes' | 'bookmarks' | 'unlocked' | 'settings';

const ROLE_LABELS_EN: Record<LearnerRole, string> = {
  'Sinh viên': 'Student',
  'Nghiên cứu sinh': 'PhD / Researcher',
  'Giảng viên': 'Lecturer / Professor',
  'Nhà phát triển / Đầu tư': 'Developer / Investor',
};

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  onClose,
  profile,
  onOpenAuth,
  onProfileChange,
}) => {
  const { lang, isEn } = useTranslation();
  const [activeTab, setActiveTab] = useState<ProfileTab>('overview');
  const [editName, setEditName] = useState(profile?.displayName || '');
  const [editRole, setEditRole] = useState<LearnerRole>(profile?.role || 'Sinh viên');
  const [editGoal, setEditGoal] = useState(
    profile?.targetGoal || (tx({ vi: "Làm chủ Kinh tế số, Blockchain & AI", en: "Master Digital Economy, Blockchain & AI", zh: "精通数字经济、区块链与 AI" })),
  );
  const [statusMsg, setStatusMsg] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const personalHandle = profile ? getCurrentUserPublicHandle() : '';
  const personalPath = personalHandle ? getPublicProfilePath(personalHandle) : '/user/';
  const personalUrl = personalHandle ? getPublicProfileUrl(personalHandle) : 'https://vneconomics.com/user/';

  const pointsState = useMemo(() => getPointsState(), [isOpen]);
  const srsMap = useMemo(() => getSrsMap(), [isOpen]);
  const mistakes = useMemo(() => getMistakeVault(), [isOpen]);
  const history = useMemo(() => getPracticeHistory(), [isOpen]);
  const quests = useMemo(() => getDailyQuests(lang), [isOpen, lang]);
  const localizedQuestions = useMemo(() => getLocalizedPracticeQuestions(lang), [lang]);
  const unlockedKeys = useMemo(() => getUnlockedItemKeys(), [isOpen]);
  const masteredSlugs = useMemo(() => getMasteredSlugs(), [isOpen]);

  const bookmarkedTerms = useMemo(() => {
    try {
      const raw = localStorage.getItem('vne_lexicon_bookmarks');
      const slugs = raw ? (JSON.parse(raw) as string[]) : [];
      const entries = getLexiconEntries(lang);
      return entries.filter((e) => slugs.some((s) => canonicalTermSlug(s) === e.slug));
    } catch {
      return [];
    }
  }, [isOpen, lang]);

  if (!isOpen) return null;

  const unresolvedMistakes = mistakes.filter((m) => !m.resolved);
  const srsCount = Object.keys(srsMap).length;
  const avgAccuracy =
    history.length > 0
      ? Math.round((history.reduce((acc, h) => acc + h.score / Math.max(1, h.total), 0) / history.length) * 100)
      : 0;

  const domainBreakdown = (['kinh-te-so', 'blockchain', 'ai'] as const).map((dom) => {
    const totalQ = localizedQuestions.filter((q) => q.domain === dom).length;
    const missedQ = unresolvedMistakes.filter((m) => m.question.domain === dom).length;
    const label =
      dom === 'kinh-te-so'
        ? tx({ vi: "Kinh tế số", en: "Digital Economy", zh: "数字经济" })
        : dom === 'blockchain'
          ? 'Blockchain'
          : 'AI & Agents';
    const pct = totalQ > 0 ? Math.max(0, Math.round(((totalQ - missedQ) / totalQ) * 100)) : 100;
    return { dom, label, pct, missedQ };
  });

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const updated = saveLocalProfile({
      displayName: editName.trim() || profile?.displayName || (tx({ vi: "Học viên VNEconomics", en: "VNEconomics Learner", zh: "VNEconomics 学员" })),
      role: editRole,
      targetGoal: editGoal.trim() || (tx({ vi: "Làm chủ Kinh tế số, Blockchain & AI", en: "Master Digital Economy, Blockchain & AI", zh: "精通数字经济、区块链与 AI" })),
    });
    onProfileChange(updated);
    setStatusMsg(tx({ vi: "Đã cập nhật hồ sơ cá nhân.", en: "Personal profile updated.", zh: "个人档案已更新。" }));
  };

  const handleExport = () => {
    const json = exportFullLearnerBackup();
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vneconomics-profile-${new Date().toISOString().slice(0, 10)}.json`;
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
      setStatusMsg(res.message);
    };
    reader.readAsText(file);
  };

  const handleLogout = async () => {
    await signOutAccount();
    onProfileChange(null);
    onClose();
  };

  const navItems: { id: ProfileTab; label: string; icon: React.ComponentType<{ className?: string }>; badge?: number }[] = [
    { id: 'overview', label: tx({ vi: "Tổng quan & Năng lực", en: "Overview & Mastery", zh: "概览与精通" }), icon: LayoutDashboard },
    { id: 'mistakes', label: tx({ vi: "Kho Lỗi sai (Vault)", en: "Mistake Vault", zh: "错题库" }), icon: AlertTriangle, badge: unresolvedMistakes.length },
    { id: 'bookmarks', label: tx({ vi: "Thuật ngữ đã lưu", en: "Saved Terms", zh: "已保存术语" }), icon: Bookmark, badge: bookmarkedTerms.length },
    { id: 'unlocked', label: tx({ vi: "Tài nguyên đã mở khóa", en: "Unlocked Resources", zh: "已解锁资源" }), icon: FolderKanban, badge: unlockedKeys.length },
    { id: 'settings', label: tx({ vi: "Cài đặt & Sao lưu JSON", en: "Settings & JSON Backup", zh: "设置与 JSON 备份" }), icon: Settings },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/75 backdrop-blur-sm overflow-hidden">
      <div className="bg-white dark:bg-ink-900 rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200 dark:border-ink-800 w-full max-w-6xl h-[90dvh] flex flex-col md:flex-row overflow-hidden">
        {/* LEFT SIDEBAR (modeled after IELTS Web UserProfileModal) */}
        <aside className="w-full md:w-72 bg-[#1c244b] text-white flex flex-col justify-between shrink-0 p-4 sm:p-5">
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[#146EBE] flex items-center justify-center font-black text-sm shrink-0">
                  {(profile?.displayName || 'VN').slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="font-bold text-sm truncate">
                    {profile?.displayName || (tx({ vi: "Khách học tập", en: "Guest Learner", zh: "访客学员" }))}
                  </div>
                  <div className="text-[11px] text-sky-200 truncate">
                    {profile
                      ? `${isEn ? ROLE_LABELS_EN[profile.role] || profile.role : profile.role} • ${profile.provider}`
                      : tx({ vi: "Chưa đăng nhập tài khoản", en: "Not signed in", zh: "未登录" })}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="md:hidden p-1.5 rounded-lg bg-white/10 text-white"
                aria-label={tx({ vi: "Đóng", en: "Close", zh: "关闭" })}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {!profile && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAuth();
                }}
                className="w-full py-2 rounded-xl bg-[#146EBE] hover:bg-[#0f5ba0] text-white text-xs font-bold transition-colors"
              >
                {tx({ vi: "Đăng nhập / Tạo Hồ sơ ngay", en: "Sign In / Create Profile", zh: "登录 / 创建档案" })}
              </button>
            )}

            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                      active ? 'bg-[#146EBE] text-white shadow-sm' : 'text-sky-100/80 hover:bg-white/10'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2 truncate">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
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
          </div>

          <div className="pt-4 border-t border-white/15 space-y-2">
            <Link
              to={personalPath}
              onClick={onClose}
              className="w-full py-2.5 rounded-xl bg-[#146EBE] hover:bg-[#0f5ba0] text-white text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <User className="w-3.5 h-3.5" />
              {tx({
                vi: 'Mở Trang Cá Nhân Đầy Đủ →',
                en: 'Open Full Profile Page →',
                zh: '打开完整个人主页 →',
              })}
            </Link>
            {profile && (
              <div className="px-2.5 py-1.5 rounded-lg bg-black/25 text-[10px] font-mono text-sky-200 truncate text-center">
                {personalUrl}
              </div>
            )}
            <Link
              to="/luyen-tap/"
              onClick={onClose}
              className="w-full py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/30 text-emerald-200 text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" /> {tx({ vi: "Mở Đấu trường Luyện tập →", en: "Open Practice Arena →", zh: "打开实战竞技场 →" })}
            </Link>
            {profile && (
              <button
                type="button"
                onClick={handleLogout}
                className="w-full py-2 rounded-xl text-xs font-semibold text-rose-200 hover:bg-rose-500/20 flex items-center justify-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" /> {tx({ vi: "Đăng xuất", en: "Sign Out", zh: "登出" })}
              </button>
            )}
          </div>
        </aside>

        {/* RIGHT WORKSPACE */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-6 bg-slate-50 dark:bg-ink-950">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-ink-800 pb-4">
            <div>
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-ink-950 dark:text-paper-50">
                {navItems.find((n) => n.id === activeTab)?.label}
              </h2>
              <p className="text-xs text-ink-500 dark:text-ink-400 mt-0.5">
                {isEn
                  ? `Tier ${pointsState.tierLevel} • Goal: ${profile?.targetGoal || 'Digital Economy, Blockchain & AI'}`
                  : `Cấp ${pointsState.tierLevel}: ${pointsState.tierTitle} • Mục tiêu: ${profile?.targetGoal || 'Kinh tế số, Blockchain & AI'}`}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="hidden md:inline-flex p-2 rounded-xl border border-slate-200 dark:border-ink-700 bg-white dark:bg-ink-900 text-ink-600 hover:text-ink-950"
              aria-label={tx({ vi: "Đóng", en: "Close", zh: "关闭" })}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 rounded-2xl bg-white dark:bg-ink-900 border border-slate-200 dark:border-ink-800">
                  <div className="text-xs text-ink-500 flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-[#146EBE]" /> VNE Points
                  </div>
                  <div className="text-2xl font-black text-ink-950 dark:text-paper-50 mt-1 tabular-nums">
                    {pointsState.totalPoints}
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-white dark:bg-ink-900 border border-slate-200 dark:border-ink-800">
                  <div className="text-xs text-ink-500 flex items-center gap-1.5">
                    <Flame className="w-4 h-4 text-amber-500" /> {tx({ vi: "Chuỗi học tập", en: "Study Streak", zh: "学习连续打卡" })}
                  </div>
                  <div className="text-2xl font-black text-ink-950 dark:text-paper-50 mt-1 tabular-nums">
                    {pointsState.dailyStreak} {tx({ vi: "ngày", en: "days", zh: "天" })}
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-white dark:bg-ink-900 border border-slate-200 dark:border-ink-800">
                  <div className="text-xs text-ink-500 flex items-center gap-1.5">
                    <GraduationCap className="w-4 h-4 text-emerald-600" /> {tx({ vi: "Thẻ SM-2 đã ôn", en: "SM-2 Reviewed", zh: "已复习 SM-2 卡片" })}
                  </div>
                  <div className="text-2xl font-black text-ink-950 dark:text-paper-50 mt-1 tabular-nums">
                    {srsCount + masteredSlugs.length}
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-white dark:bg-ink-900 border border-slate-200 dark:border-ink-800">
                  <div className="text-xs text-ink-500 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-purple-600" /> {tx({ vi: "Độ chính xác TB", en: "Avg Accuracy", zh: "平均准确率" })}
                  </div>
                  <div className="text-2xl font-black text-ink-950 dark:text-paper-50 mt-1 tabular-nums">
                    {avgAccuracy}%
                  </div>
                </div>
              </div>

              {/* 3 Domain Mastery Bars */}
              <div className="p-5 rounded-2xl bg-white dark:bg-ink-900 border border-slate-200 dark:border-ink-800 space-y-4">
                <h3 className="font-bold text-sm text-ink-950 dark:text-paper-50">
                  {tx({ vi: "Độ vững kiến thức theo 3 Trụ cột (Kinh tế số • Blockchain • AI)", en: "Domain Mastery across 3 Pillars (Digital Economy • Blockchain • AI)", zh: "三大支柱领域的知识掌握度 (数字经济 • 区块链 • AI)" })}
                </h3>
                <div className="space-y-3">
                  {domainBreakdown.map((d) => (
                    <div key={d.dom} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold">
                        <span>{d.label}</span>
                        <span className="tabular-nums text-[#146EBE]">
                          {d.pct}% ({isEn ? `${d.missedQ} to review` : `${d.missedQ} lỗi cần vá`})
                        </span>
                      </div>
                      <div className="h-2.5 rounded-full bg-slate-100 dark:bg-ink-800 overflow-hidden">
                        <div className="h-full bg-[#146EBE] rounded-full" style={{ width: `${d.pct}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Daily Quests Snapshot */}
              <div className="p-5 rounded-2xl bg-white dark:bg-ink-900 border border-slate-200 dark:border-ink-800 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-ink-950 dark:text-paper-50">
                    {tx({ vi: "Nhiệm vụ Luyện tập Hôm nay", en: "Today's Practice Quests", zh: "今日练习任务" })}
                  </h3>
                  <Link
                    to="/luyen-tap/"
                    onClick={onClose}
                    className="text-xs font-bold text-[#146EBE] hover:underline"
                  >
                    {tx({ vi: "Vào luyện tập →", en: "Start practice →", zh: "开始练习 →" })}
                  </Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {quests.quests.map((q) => (
                    <div
                      key={q.id}
                      className="p-3.5 rounded-xl border border-slate-200 dark:border-ink-800 bg-slate-50 dark:bg-ink-950 space-y-1.5"
                    >
                      <div className="text-xs font-bold text-ink-900 dark:text-paper-100">{q.title}</div>
                      <div className="text-[11px] text-ink-500">
                        {tx({ vi: "Tiến độ: ", en: "Progress: ", zh: "进度：" })}
                        {q.current}/{q.target} • +{q.rewardVne} VNE
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'mistakes' && (
            <div className="space-y-3">
              {unresolvedMistakes.length === 0 ? (
                <div className="p-8 rounded-2xl bg-white dark:bg-ink-900 border border-slate-200 dark:border-ink-800 text-center space-y-2">
                  <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                    {tx({ vi: "Tuyệt vời! Bạn chưa có lỗi sai nào tồn đọng trong Mistake Vault.", en: "Great job! You have zero pending items in your Mistake Vault.", zh: "太棒了！您的错题库中没有待处理的项目。" })}
                  </p>
                  <Link
                    to="/luyen-tap/"
                    onClick={onClose}
                    className="inline-block px-4 py-2 rounded-xl bg-[#146EBE] text-white text-xs font-bold"
                  >
                    {tx({ vi: "Thử thách Đấu trường Tri thức", en: "Challenge Knowledge Arena", zh: "挑战知识竞技场" })}
                  </Link>
                </div>
              ) : (
                unresolvedMistakes.map((m) => (
                  <div
                    key={m.id}
                    className="p-4 rounded-xl bg-white dark:bg-ink-900 border border-amber-200 dark:border-amber-900/50 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-[#146EBE]">{m.question.domainLabel}</span>
                      <span className="text-amber-700 dark:text-amber-400 font-semibold">
                        {isEn ? `Missed ${m.mistakeCount}x` : `Sai ${m.mistakeCount} lần`}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-ink-900 dark:text-paper-100">{m.question.prompt}</p>
                    <p className="text-xs text-emerald-700 dark:text-emerald-400">
                      {tx({ vi: "Đáp án đúng: ", en: "Correct answer: ", zh: "正确答案：" })}
                      {m.question.options[m.question.correctIndex]}
                    </p>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'bookmarks' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {bookmarkedTerms.length === 0 ? (
                <p className="text-xs text-ink-500 col-span-2">
                  {tx({ vi: "Chưa có thuật ngữ nào được lưu. Hãy mở Từ điển và bấm nút “Lưu lại”.", en: "No saved terms yet. Open the Lexicon and click \"Save\".", zh: "暂无保存的术语。请打开词典并点击“保存”。" })}
                </p>
              ) : (
                bookmarkedTerms.map((t) => (
                  <Link
                    key={t.slug}
                    to={`/tu-dien/${t.slug}/`}
                    onClick={onClose}
                    className="p-4 rounded-xl bg-white dark:bg-ink-900 border border-slate-200 dark:border-ink-800 hover:border-[#146EBE] space-y-1"
                  >
                    <div className="text-xs font-bold text-ink-950 dark:text-paper-50">{t.term}</div>
                    <div className="text-[11px] text-[#146EBE]">
                      {isEn ? t.coreDefinitionEn : t.vietnamese}
                    </div>
                  </Link>
                ))
              )}
            </div>
          )}

          {activeTab === 'unlocked' && (
            <div className="space-y-2">
              {unlockedKeys.length === 0 ? (
                <p className="text-xs text-ink-500">
                  {tx({ vi: "Chưa mở khóa sách hoặc AI Skill nào bằng VNE Points.", en: "No books or AI Skills unlocked with VNE Points yet.", zh: "暂未使用 VNE 积分解锁任何图书或 AI 技能。" })}
                </p>
              ) : (
                unlockedKeys.map((k) => (
                  <div
                    key={k}
                    className="p-3 rounded-xl bg-white dark:bg-ink-900 border border-slate-200 dark:border-ink-800 text-xs font-mono"
                  >
                    {k}
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="space-y-6">
              <form
                onSubmit={handleSaveProfile}
                className="p-5 rounded-2xl bg-white dark:bg-ink-900 border border-slate-200 dark:border-ink-800 space-y-4"
              >
                <h3 className="font-bold text-sm flex items-center gap-2">
                  <User className="w-4 h-4 text-[#146EBE]" />{' '}
                  {tx({ vi: "Thông tin Hồ sơ Cá nhân", en: "Personal Profile Details", zh: "个人档案详情" })}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      {tx({ vi: "Tên hiển thị", en: "Display Name", zh: "显示名称" })}
                    </label>
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      placeholder={tx({ vi: "Học viên VNEconomics", en: "VNEconomics Learner", zh: "VNEconomics 学员" })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-ink-700 bg-slate-50 dark:bg-ink-950 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">{tx({ vi: "Vai trò", en: "Role", zh: "角色" })}</label>
                    <select
                      value={editRole}
                      onChange={(e) => setEditRole(e.target.value as LearnerRole)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-ink-700 bg-slate-50 dark:bg-ink-950 text-xs"
                    >
                      <option value="Sinh viên">{tx({ vi: "Sinh viên", en: "Student", zh: "学生" })}</option>
                      <option value="Nghiên cứu sinh">{tx({ vi: "Nghiên cứu sinh", en: "PhD / Researcher", zh: "博士 / 研究生" })}</option>
                      <option value="Giảng viên">{tx({ vi: "Giảng viên", en: "Lecturer / Professor", zh: "讲师 / 教授" })}</option>
                      <option value="Nhà phát triển / Đầu tư">{tx({ vi: "Nhà phát triển / Đầu tư", en: "Developer / Investor", zh: "开发者 / 投资者" })}</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    {tx({ vi: "Mục tiêu học tập", en: "Learning Goal", zh: "学习目标" })}
                  </label>
                  <input
                    type="text"
                    value={editGoal}
                    onChange={(e) => setEditGoal(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-ink-700 bg-slate-50 dark:bg-ink-950 text-xs"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#146EBE] hover:bg-[#0f5ba0] text-white text-xs font-bold"
                >
                  {tx({ vi: "Lưu thay đổi", en: "Save Changes", zh: "保存更改" })}
                </button>
              </form>

              <div className="p-5 rounded-2xl bg-white dark:bg-ink-900 border border-slate-200 dark:border-ink-800 space-y-3">
                <h3 className="font-bold text-sm">
                  {tx({ vi: "Sao lưu & Khôi phục Dữ liệu Học tập (.JSON)", en: "Backup & Restore Learning Data (.JSON)", zh: "备份与恢复学习数据 (.JSON)" })}
                </h3>
                <p className="text-xs text-ink-500">
                  {tx({ vi: "Xuất toàn bộ điểm VNE, lịch sử luyện tập, thẻ SM-2, Mistake Vault và tài nguyên đã mở khóa sang thiết bị khác.", en: "Export all VNE Points, practice history, SM-2 cards, Mistake Vault, and unlocked resources to another device.", zh: "将所有 VNE 积分、练习历史、SM-2 卡片、错题本和已解锁资源导出到其他设备。" })}
                </p>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleExport}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#146EBE] text-white text-xs font-bold"
                  >
                    <Download className="w-4 h-4" /> {tx({ vi: "Xuất file Backup JSON", en: "Export JSON Backup", zh: "导出备份 JSON" })}
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-ink-700 text-xs font-semibold"
                  >
                    <Upload className="w-4 h-4" /> {tx({ vi: "Nhập file Backup JSON", en: "Import JSON Backup", zh: "导入备份 JSON" })}
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/json"
                    onChange={handleImport}
                    className="hidden"
                  />
                </div>
              </div>

              {statusMsg && (
                <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  {statusMsg}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
