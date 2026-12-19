import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Coins, Copy, ExternalLink, Globe, ShieldCheck, Swords, UserCheck, UserPlus } from 'lucide-react';
import { useTranslation } from '../../core/i18n/index.ts';
import { useSEO } from '../../core/seo/useSEO.ts';
import { getPointsState, POINTS_UPDATED_EVENT } from '../game/vneGameService.ts';
import { ACCOUNT_UPDATED_EVENT, getSavedProfile, type UserAccountProfile } from './accountService.ts';
import { AuthModal } from './AuthModal.tsx';
import { getCurrentUserPublicHandle, getPublicProfilePath, getPublicProfileUrl } from './publicProfileService.ts';
import { tx } from '../../core/i18n/i18nService.ts';

export const AccountPage: React.FC = () => {
  const { isEn } = useTranslation();
  const [profile, setProfile] = useState<UserAccountProfile | null>(() => getSavedProfile());
  const [pointsState, setPointsState] = useState(() => getPointsState());
  const [authOpen, setAuthOpen] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  const personalHandle = profile ? getCurrentUserPublicHandle() : '';
  const personalUrl = personalHandle ? getPublicProfileUrl(personalHandle) : '';

  useSEO({
    title: tx({ vi: "Tài khoản & Ví VNE Points | VNEconomics", en: "Account & VNE Points Wallet | VNEconomics", zh: "账户与 VNE 积分钱包 | VNEconomics" }),
    description: tx({ vi: "Đăng ký tài khoản miễn phí để tham gia luyện tập và kiếm thêm VNE Points vào ví VNEconomics.", en: "Register your free VNEconomics account to earn VNE Points from practice into your wallet.", zh: "注册免费的 VNEconomics 账户，将实战练习的 VNE 积分存入您的钱包。" }),
    canonicalPath: '/tai-khoan/',
  });

  useEffect(() => {
    const syncAccount = () => setProfile(getSavedProfile());
    const syncPoints = () => setPointsState(getPointsState());
    window.addEventListener(ACCOUNT_UPDATED_EVENT, syncAccount);
    window.addEventListener(POINTS_UPDATED_EVENT, syncPoints);
    return () => {
      window.removeEventListener(ACCOUNT_UPDATED_EVENT, syncAccount);
      window.removeEventListener(POINTS_UPDATED_EVENT, syncPoints);
    };
  }, []);

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#146EBE]/10 text-[#146EBE] dark:text-sky-400 text-[11px] font-bold uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5" />
              {tx({ vi: "Tài khoản & Ví VNEconomics", en: "VNEconomics Account & Wallet", zh: "VNEconomics 账户与钱包" })}
            </span>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ink-950 dark:text-paper-50">
              {profile
                ? isEn
                  ? `Welcome, ${profile.displayName}`
                  : `Xin chào, ${profile.displayName}`
                : tx({ vi: "Đăng ký Tài khoản Miễn phí để Kiếm VNE Points", en: "Register Free Account to Earn VNE Points", zh: "注册免费账户以赚取 VNE 积分" })}
            </h1>
          </div>

          <div className="px-4 py-3 rounded-xl bg-amber-400/15 border border-amber-400/40 text-right">
            <div className="text-[11px] font-semibold text-ink-600 dark:text-ink-300">
              {tx({ vi: "Số dư Ví hiện tại", en: "Current Wallet Balance", zh: "当前钱包余额" })}
            </div>
            <div className="text-xl font-extrabold text-[#146EBE] dark:text-amber-300 tabular-nums inline-flex items-center gap-1.5">
              <Coins className="w-5 h-5 text-amber-500" />
              {pointsState.totalPoints} VNE
            </div>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-ink-600 dark:text-ink-300 leading-relaxed">
          {tx({ vi: "Mỗi người dùng mặc định được tặng 10 VNE Points và tự động reset lại 100 VNE Points mỗi ngày. Hãy đăng ký tài khoản và tham gia luyện tập tại Đấu trường Tri thức để kiếm thêm VNE Points vào ví, mở khóa sách, khóa học và sàn AI Skills.", en: "Every visitor starts with 10 VNE Points and receives an automatic daily reset to 100 VNE Points. Register an account and complete practice challenges in the Arena to earn extra VNE Points into your wallet and unlock all books, courses, and AI Skills.", zh: "每位访问者初始拥有 10 VNE 积分，每日自动重置为 100 VNE 积分。注册账户并在实战竞技场中完成练习挑战，即可将更多 VNE 积分赚入钱包并解锁所有书籍、课程与 AI 技能。" })}
        </p>

        {profile ? (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1 text-xs sm:text-sm">
                <div className="font-bold text-emerald-800 dark:text-emerald-300 inline-flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4" />
                  {tx({ vi: "Tài khoản đã kích hoạt — Đã mở thưởng VNE từ luyện tập", en: "Account Active — Practice Rewards Enabled", zh: "账户已激活 — 开启实战积分奖励" })}
                </div>
                <div className="text-ink-600 dark:text-ink-400">
                  {profile.email} • {profile.role}
                </div>
              </div>
              <Link
                to="/luyen-tap/"
                className="shrink-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#146EBE] hover:bg-[#0f5ba0] text-white text-xs sm:text-sm font-bold"
              >
                <Swords className="w-4 h-4" />
                {tx({ vi: "Luyện tập kiếm VNE ngay", en: "Practice Now to Earn VNE", zh: "立即练习赚取 VNE" })}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {personalHandle && (
              <div className="p-4 rounded-xl bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="space-y-1 min-w-0">
                  <div className="font-bold text-[#146EBE] dark:text-sky-400 inline-flex items-center gap-1.5">
                    <Globe className="w-4 h-4" />
                    {tx({ vi: "Đường dẫn Hồ sơ Công khai riêng của bạn", en: "Your Personal Public Profile URL", zh: "您的个人公开主页链接" })}
                  </div>
                  <div className="font-mono text-ink-800 dark:text-paper-100 truncate">{personalUrl}</div>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(personalUrl);
                      setCopiedUrl(true);
                      setTimeout(() => setCopiedUrl(false), 2000);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-900 font-bold"
                  >
                    {copiedUrl ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedUrl ? (tx({ vi: "Đã sao chép", en: "Copied", zh: "已复制" })) : tx({ vi: "Sao chép URL", en: "Copy URL", zh: "复制链接" })}
                  </button>
                  <Link
                    to={getPublicProfilePath(personalHandle)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#146EBE] hover:bg-[#0f5ba0] text-white font-bold"
                  >
                    {tx({ vi: "Mở Trang cá nhân", en: "Open Public Profile", zh: "打开公开主页" })}
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setAuthOpen(true)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#146EBE] hover:bg-[#0f5ba0] text-white text-sm font-bold shadow-sm"
            >
              <UserPlus className="w-4 h-4" />
              {tx({ vi: "Đăng ký / Đăng nhập Miễn phí (0đ)", en: "Register / Sign In Free ($0)", zh: "免费注册 / 登录（¥0）" })}
            </button>
            <Link
              to="/user/"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-[#146EBE]/40 bg-[#146EBE]/5 text-[#146EBE] dark:text-sky-300 text-sm font-semibold hover:border-[#146EBE]"
            >
              {tx({ vi: "Mở Trang Cá Nhân (/user)", en: "Open Personal Hub (/user)", zh: "打开个人主页 (/user)" })}
            </Link>
            <Link
              to="/luyen-tap/"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 text-sm font-semibold hover:border-[#146EBE]"
            >
              {tx({ vi: "Xem Đấu trường Luyện tập", en: "Explore Practice Arena", zh: "探索实战竞技场" })}
            </Link>
          </div>
        )}
      </div>

      <AuthModal
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        onSuccess={(saved) => {
          setProfile(saved);
          setAuthOpen(false);
        }}
      />
    </div>
  );
};
