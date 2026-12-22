import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Database,
  ExternalLink,
  FileCheck2,
  LayoutDashboard,
  Loader2,
  Lock,
  Menu,
  Scale,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Unlock,
  X,
  XCircle,
} from 'lucide-react';
import { getCatalogStats } from '../../core/data/catalogStats.ts';
import { getPosts } from '../../core/data/posts.ts';
import { useTranslation } from '../../core/i18n/index.ts';
import { useSEO } from '../../core/seo/useSEO.ts';
import {
  getFirebaseIdToken,
  isFirebaseConfigured,
  loginWithGoogleAccount,
  signOutAccount,
  subscribeAccountAuth,
} from '../account/accountService.ts';
import { AiPredictionReviewCard } from '../predictions/AiPredictionReviewCard.tsx';
import {
  approveCategoryProposal,
  approvePendingMarket,
  getCustomCategoryProposals,
  getPredictionMarkets,
  PREDICTIONS_UPDATED_EVENT,
  rejectCategoryProposal,
  rejectPendingMarket,
  resolveMarketOutcome,
  saveMarketAiModeration,
  saveMarketAiOracleScan,
  syncPredictionCategoriesFromServer,
  type PredictionCategoryProposal,
  type PredictionMarket,
  type PredictionSide,
} from '../predictions/predictionMarketService.ts';
import {
  runAiMarketModeration,
  runAiOracleResolutionScan,
} from '../predictions/predictionOracleService.ts';
import { AdminLibraryManager } from './AdminLibraryManager.tsx';
import { AdminTechMallManager } from './AdminTechMallManager.tsx';
import { tx } from '../../core/i18n/i18nService.ts';

type AdminSectionId = 'dashboard' | 'library' | 'tech-mall' | 'oracle' | 'seo' | 'settings';

export const AdminPage: React.FC = () => {
  const { lang, isEn } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();

  useSEO({
    title: tx({ vi: "Admin CMS & AI Oracle Sàn Dự báo | VNEconomics", en: "Admin CMS & AI Oracle | VNEconomics", zh: "管理员 CMS 与 AI 预言机 | VNEconomics" }),
    description: tx({ vi: "Bảng điều khiển CMS chuẩn WordPress, chỉnh sửa Thư viện Sách, kiểm toán SEO/GEO/AEO và AI Oracle Sàn Dự báo.", en: "WordPress-style CMS dashboard, Library editor, SEO/GEO/AEO audit, and AI Oracle Prediction Market moderation.", zh: "WordPress 风格 CMS 仪表盘、书库编辑器、SEO/GEO/AEO 审计及 AI 预言机预测市场审核。" }),
    canonicalPath: '/admin/',
  });

  const initialTab = (searchParams.get('tab') as AdminSectionId) || 'dashboard';
  const [activeSection, setActiveSection] = useState<AdminSectionId>(
    ['dashboard', 'library', 'tech-mall', 'oracle', 'seo', 'settings'].includes(initialTab)
      ? initialTab
      : 'dashboard',
  );
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const selectSection = (id: AdminSectionId) => {
    setActiveSection(id);
    setMobileSidebarOpen(false);
    if (id === 'dashboard') {
      setSearchParams({}, { replace: true });
    } else {
      setSearchParams({ tab: id }, { replace: true });
    }
  };

  const stats = getCatalogStats(lang);
  const posts = getPosts(undefined, lang);
  const missingTldr = posts.filter((p) => !p.tldr_summary || p.tldr_summary.length < 30).length;

  const isLocalhost =
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

  const [adminToken, setAdminToken] = useState(() => {
    try {
      return localStorage.getItem('vne_admin_token') || '';
    } catch {
      return '';
    }
  });
  const [isUnlocked, setIsUnlocked] = useState(() => isLocalhost);
  const [authMethod, setAuthMethod] = useState<'localhost' | 'token' | 'firebase' | null>(() =>
    isLocalhost ? 'localhost' : null,
  );
  const [adminAuthBusy, setAdminAuthBusy] = useState(false);
  const [adminAuthError, setAdminAuthError] = useState<string | null>(null);
  const [adminIdentity, setAdminIdentity] = useState<string | null>(null);

  const firebaseReady = isFirebaseConfigured();

  // Auto-authenticate on mount if already signed in with Google Admin or saved X-Admin-Token
  useEffect(() => {
    let cancelled = false;
    const trySavedToken = async () => {
      if (!adminToken.trim()) return;
      try {
        const res = await fetch('/api/admin_auth.php', {
          headers: { 'X-Admin-Token': adminToken.trim() },
        });
        const json = await res.json().catch(() => null);
        if (!cancelled && res.ok && json?.ok) {
          setIsUnlocked(true);
          setAuthMethod('token');
          setAdminIdentity('X-Admin-Token');
        }
      } catch {
        // Ignore network error during background check
      }
    };
    void trySavedToken();

    const unsub = subscribeAccountAuth((profile) => {
      if (!profile) return;
      void (async () => {
        const idToken = await getFirebaseIdToken();
        if (!idToken || cancelled) return;
        try {
          const res = await fetch('/api/admin_auth.php', {
            headers: { Authorization: `Bearer ${idToken}` },
          });
          const json = await res.json().catch(() => null);
          if (!cancelled && res.ok && json?.ok) {
            setIsUnlocked(true);
            setAuthMethod('firebase');
            setAdminIdentity(profile.email || profile.uid);
            setAdminAuthError(null);
          }
        } catch {
          // Ignore if not an admin UID
        }
      })();
    });

    return () => {
      cancelled = true;
      unsub();
    };
  }, []);

  const handleUnlockWithToken = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const token = adminToken.trim();
    if (token.length < 6) {
      setAdminAuthError(
        tx({ vi: "Vui lòng nhập Admin Token hợp lệ.", en: "Please enter a valid Admin Token.", zh: "请输入有效的管理员令牌。" }),
      );
      return;
    }
    setAdminAuthBusy(true);
    setAdminAuthError(null);
    try {
      const res = await fetch('/api/admin_auth.php', {
        headers: { 'X-Admin-Token': token },
      });
      const json = await res.json();
      if (!res.ok || !json?.ok) {
        throw new Error(json?.error || `HTTP ${res.status}`);
      }
      setIsUnlocked(true);
      setAuthMethod('token');
      setAdminIdentity('X-Admin-Token');
      try {
        localStorage.setItem('vne_admin_token', token);
      } catch {
        // Ignore storage error
      }
    } catch (err) {
      setAdminAuthError(
        err instanceof Error
          ? err.message
          : tx({ vi: "Admin Token không đúng hoặc chưa được cấu hình.", en: "Invalid Admin Token.", zh: "管理员令牌无效或未配置。" }),
      );
    } finally {
      setAdminAuthBusy(false);
    }
  };

  const handleAdminGoogleLogin = async () => {
    setAdminAuthBusy(true);
    setAdminAuthError(null);
    try {
      const profile = await loginWithGoogleAccount();
      const idToken = await getFirebaseIdToken();
      if (!idToken) {
        throw new Error(
          tx({ vi: "Không lấy được Firebase ID Token từ Google.", en: "Unable to retrieve Firebase ID Token.", zh: "无法获取 Firebase ID 令牌。" }),
        );
      }
      const res = await fetch('/api/admin_auth.php', {
        headers: { Authorization: `Bearer ${idToken}` },
      });
      const json = await res.json();
      if (!res.ok || !json?.ok) {
        throw new Error(json?.error || `HTTP ${res.status}`);
      }
      setIsUnlocked(true);
      setAuthMethod('firebase');
      setAdminIdentity(profile.email || profile.uid);
    } catch (err) {
      setAdminAuthError(
        err instanceof Error
          ? err.message
          : tx({ vi: "Đăng nhập Admin bằng Google thất bại.", en: "Google Admin authentication failed.", zh: "Google 管理员身份验证失败。" }),
      );
    } finally {
      setAdminAuthBusy(false);
    }
  };

  const handleAdminLogout = async () => {
    if (authMethod === 'firebase') {
      await signOutAccount();
    }
    try {
      localStorage.removeItem('vne_admin_token');
    } catch {
      // Ignore storage error
    }
    setIsUnlocked(false);
    setAuthMethod(null);
    setAdminToken('');
    setAdminIdentity(null);
    setAdminAuthError(null);
  };

  // Prediction Market Admin & AI Oracle States
  const [markets, setMarkets] = useState<PredictionMarket[]>(() =>
    getPredictionMarkets({ includePending: true }),
  );
  const [categoryProposals, setCategoryProposals] = useState<PredictionCategoryProposal[]>(() =>
    getCustomCategoryProposals(),
  );
  const [catEditVi, setCatEditVi] = useState<Record<string, string>>({});
  const [catEditEn, setCatEditEn] = useState<Record<string, string>>({});
  const [oracleTab, setOracleTab] = useState<'resolve' | 'pending' | 'categories'>('resolve');
  const [busyMarketId, setBusyMarketId] = useState<string | null>(null);
  const [batchBusy, setBatchBusy] = useState(false);
  const [extraEvidenceByMarket, setExtraEvidenceByMarket] = useState<Record<string, string>>({});
  const [selectedWinOutcomeByMarket, setSelectedWinOutcomeByMarket] = useState<Record<string, string>>({});
  const [adminNotice, setAdminNotice] = useState<string | null>(null);

  const getAdminAuthHeaders = async (): Promise<Record<string, string>> => {
    if (adminToken.trim()) {
      return { 'X-Admin-Token': adminToken.trim() };
    }
    const idToken = await getFirebaseIdToken();
    if (idToken) {
      return { Authorization: `Bearer ${idToken}` };
    }
    return {};
  };

  useEffect(() => {
    const sync = () => {
      setMarkets(getPredictionMarkets({ includePending: true }));
      setCategoryProposals(getCustomCategoryProposals());
    };
    window.addEventListener(PREDICTIONS_UPDATED_EVENT, sync);
    return () => window.removeEventListener(PREDICTIONS_UPDATED_EVENT, sync);
  }, []);

  useEffect(() => {
    if (!isUnlocked) return;
    void (async () => {
      const headers = await getAdminAuthHeaders();
      await syncPredictionCategoriesFromServer({
        includePending: Object.keys(headers).length > 0,
        adminHeaders: headers,
      });
    })();
  }, [isUnlocked, authMethod]);

  const pendingMarkets = useMemo(
    () => markets.filter((m) => m.status === 'pending_review'),
    [markets],
  );
  const activeMarkets = useMemo(
    () => markets.filter((m) => m.status === 'active'),
    [markets],
  );
  const pendingCategories = useMemo(
    () => categoryProposals.filter((c) => c.status === 'pending_review'),
    [categoryProposals],
  );
  const approvedCustomCategories = useMemo(
    () => categoryProposals.filter((c) => c.status === 'approved'),
    [categoryProposals],
  );

  const handleScanOneMarket = async (market: PredictionMarket) => {
    setBusyMarketId(market.id);
    setAdminNotice(null);
    try {
      const scan = await runAiOracleResolutionScan(market, extraEvidenceByMarket[market.id]);
      saveMarketAiOracleScan(market.id, scan);
      if (scan.suggested_outcome_id) {
        setSelectedWinOutcomeByMarket((prev) => ({
          ...prev,
          [market.id]: scan.suggested_outcome_id!,
        }));
      }
      setAdminNotice(
        isEn
          ? `AI Oracle scanned "${market.titleEn}" (${scan.suggested_verdict} • ${scan.confidence_score}%).`
          : `AI Oracle đã quét xong kèo "${market.titleVi}" (${scan.suggested_verdict} • ${scan.confidence_score}%).`,
      );
    } finally {
      setBusyMarketId(null);
    }
  };

  const handleAuditPendingMarket = async (market: PredictionMarket) => {
    setBusyMarketId(market.id);
    try {
      const ev = await runAiMarketModeration(market);
      saveMarketAiModeration(market.id, ev);
    } finally {
      setBusyMarketId(null);
    }
  };

  const handleBatchScan = async () => {
    setBatchBusy(true);
    try {
      if (oracleTab === 'pending') {
        for (const m of pendingMarkets) {
          const ev = await runAiMarketModeration(m);
          saveMarketAiModeration(m.id, ev);
        }
      } else {
        for (const m of activeMarkets) {
          const scan = await runAiOracleResolutionScan(m, extraEvidenceByMarket[m.id]);
          saveMarketAiOracleScan(m.id, scan);
        }
      }
      setAdminNotice(
        tx({ vi: "Đã hoàn tất Quét AI hàng loạt.", en: "Completed Batch AI Scan.", zh: "已完成批量 AI 扫描。" }),
      );
    } finally {
      setBatchBusy(false);
    }
  };

  const handleResolveBinary = (market: PredictionMarket, side: PredictionSide) => {
    const primaryOutcomeId = market.outcomes[0]?.id;
    if (!primaryOutcomeId) return;
    resolveMarketOutcome({
      marketId: market.id,
      outcomeResults: { [primaryOutcomeId]: side },
      primaryOutcomeId,
      primarySide: side,
      evidenceUrl: market.aiOracleScan?.source_urls?.[0] || market.resolutionSourceUrl,
      note: extraEvidenceByMarket[market.id] || market.aiOracleScan?.evidence_summary,
    });
    setAdminNotice(
      isEn
        ? `Resolved "${market.titleEn}" as ${side}.`
        : `Đã chốt kết quả kèo "${market.titleVi}" là ${side}.`,
    );
  };

  const handleResolveMulti = (market: PredictionMarket) => {
    const winId =
      selectedWinOutcomeByMarket[market.id] ||
      market.aiOracleScan?.suggested_outcome_id ||
      market.outcomes[0]?.id;
    if (!winId) return;
    const outcomeResults: Record<string, PredictionSide> = {};
    for (const o of market.outcomes) {
      outcomeResults[o.id] = o.id === winId ? 'YES' : 'NO';
    }
    resolveMarketOutcome({
      marketId: market.id,
      outcomeResults,
      primaryOutcomeId: winId,
      primarySide: 'YES',
      evidenceUrl: market.aiOracleScan?.source_urls?.[0] || market.resolutionSourceUrl,
      note: extraEvidenceByMarket[market.id] || market.aiOracleScan?.evidence_summary,
    });
    setAdminNotice(
      isEn
        ? `Resolved multi-outcome market "${market.titleEn}".`
        : `Đã chốt kết quả kèo đa kịch bản "${market.titleVi}".`,
    );
  };

  // Extensible WordPress-style CMS Sidebar Menu
  const cmsMenuItems: Array<{
    id: AdminSectionId;
    label: string;
    icon: React.FC<{ className?: string }>;
    badge?: number;
  }> = [
    {
      id: 'dashboard',
      label: tx({ vi: "Bảng tin (Dashboard)", en: "Dashboard", zh: "仪表盘" }),
      icon: LayoutDashboard,
    },
    {
      id: 'library',
      label: tx({ vi: "Thư viện Sách", en: "Books & Library", zh: "书籍与图书馆" }),
      icon: BookOpen,
      badge: stats.products + 2,
    },
    {
      id: 'tech-mall',
      label: tx({ vi: "Sàn Công nghệ", en: "Tech Mall", zh: "科技商城" }),
      icon: Cpu,
    },
    {
      id: 'oracle',
      label: tx({ vi: "Sàn Dự báo & AI Oracle", en: "AI Oracle & Markets", zh: "预测市场与 AI 预言机" }),
      icon: Scale,
      badge: pendingMarkets.length + pendingCategories.length || undefined,
    },
    {
      id: 'seo',
      label: tx({ vi: "Kiểm toán SEO / AEO", en: "SEO • GEO • AEO", zh: "SEO • GEO • AEO" }),
      icon: FileCheck2,
    },
    {
      id: 'settings',
      label: tx({ vi: "Cài đặt & Bảo mật", en: "Settings & Auth", zh: "设置与身份验证" }),
      icon: Settings,
    },
  ];

  const renderAuthGateCard = () => (
    <section className="rounded-xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 sm:p-6">
      {!isUnlocked ? (
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-serif text-lg font-bold flex items-center gap-2 text-ink-950 dark:text-paper-50">
                <Lock className="w-5 h-5 text-[#146EBE]" />
                {tx({ vi: "Đăng nhập Quản trị viên (Admin)", en: "Admin Authentication", zh: "管理员身份验证" })}
              </h2>
              <p className="text-xs text-ink-600 dark:text-ink-400 mt-1">
                {tx({ vi: "Đăng nhập bằng tài khoản Google Admin (đã cấp UID trong api/config.php) hoặc nhập X-Admin-Token.", en: "Sign in with an authorized Google Admin account (Firebase UID) or enter your server X-Admin-Token.", zh: "使用经授权的 Google 管理员账号登录（Firebase UID）或输入服务器 X-Admin-Token。" })}
              </p>
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
            {firebaseReady && (
              <button
                type="button"
                disabled={adminAuthBusy}
                onClick={() => void handleAdminGoogleLogin()}
                className="px-4 py-2.5 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 hover:border-[#146EBE] text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {adminAuthBusy ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <ShieldCheck className="w-4 h-4 text-[#146EBE]" />
                )}
                {tx({ vi: "Đăng nhập Admin bằng Google", en: "Sign in with Google (Admin)", zh: "使用 Google 登录 (管理员)" })}
              </button>
            )}

            <form onSubmit={(e) => void handleUnlockWithToken(e)} className="flex-1 flex flex-wrap items-center gap-2">
              <input
                type="password"
                value={adminToken}
                onChange={(e) => setAdminToken(e.target.value)}
                placeholder={tx({ vi: "Nhập X-Admin-Token từ api/config.php...", en: "Enter X-Admin-Token...", zh: "输入 X-Admin-Token..." })}
                className="flex-1 min-w-[220px] px-3.5 py-2.5 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 text-xs"
              />
              <button
                type="submit"
                disabled={adminAuthBusy}
                className="px-4 py-2.5 rounded-xl bg-[#146EBE] hover:bg-[#0f5ba0] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {adminAuthBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Unlock className="w-3.5 h-3.5" />}
                <span>{tx({ vi: "Mở khóa bằng Token", en: "Unlock with Token", zh: "使用令牌解锁" })}</span>
              </button>
            </form>
          </div>

          {adminAuthError && (
            <div className="p-3 rounded-xl border border-rose-500/30 bg-rose-500/10 text-xs text-rose-700 dark:text-rose-300 flex items-center gap-2">
              <XCircle className="w-4 h-4 shrink-0" />
              <span>{adminAuthError}</span>
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold">
              <Unlock className="w-3.5 h-3.5" />
              {authMethod === 'firebase'
                ? `Admin Google: ${adminIdentity}`
                : authMethod === 'token'
                  ? tx({ vi: "Đã xác thực bằng X-Admin-Token", en: "Authenticated via X-Admin-Token", zh: "通过 X-Admin-Token 验证" })
                  : tx({ vi: "Chế độ Admin Localhost", en: "Local Admin Mode", zh: "本地管理员模式" })}
            </span>
          </div>
          <button
            type="button"
            onClick={() => void handleAdminLogout()}
            className="px-3 py-1.5 rounded-lg border border-paper-300 dark:border-ink-700 hover:bg-paper-100 dark:hover:bg-ink-800 text-xs font-semibold cursor-pointer"
          >
            {tx({ vi: "Khóa / Đăng xuất Admin", en: "Lock / Sign Out", zh: "锁定 / 登出" })}
          </button>
        </div>
      )}
    </section>
  );

  const renderOracleSection = () => (
    <section className="rounded-xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 sm:p-6 space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-paper-200 dark:border-ink-800 pb-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#146EBE]">
            <ShieldCheck className="w-4 h-4" />
            <span>
              {tx({ vi: "Hệ thống AI Quét dữ liệu & Duyệt Kèo Dự báo", en: "Prediction Market Moderation & AI Oracle (Research Vocabulary Architecture)", zh: "预测市场审核与 AI 预言机（研究词汇架构）" })}
            </span>
          </div>
          <h2 className="font-serif text-xl font-bold text-ink-950 dark:text-paper-50">
            {tx({ vi: "AI Quét thực tế → Thẻ gợi ý → Admin Duyệt chốt", en: "AI Scan → Suggestion Card → Admin Approve", zh: "AI 扫描 → 建议卡片 → 管理员批准" })}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isUnlocked && (
            <button
              type="button"
              disabled={batchBusy}
              onClick={() => void handleBatchScan()}
              className="px-3.5 py-2 rounded-xl bg-[#146EBE] hover:bg-[#0f5ba0] text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-50"
            >
              {batchBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              <span>{tx({ vi: "AI Quét hàng loạt", en: "Batch AI Scan", zh: "批量 AI 扫描" })}</span>
            </button>
          )}
        </div>
      </div>

      {adminNotice && (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs font-semibold text-emerald-800 dark:text-emerald-200">
          {adminNotice}
        </div>
      )}

      {!isUnlocked ? (
        <div className="p-8 text-center text-xs text-ink-500 space-y-2">
          <Lock className="w-6 h-6 mx-auto text-ink-400" />
          <p>
            {tx({ vi: "Vui lòng nhập Admin Token để kích hoạt AI Oracle và duyệt chốt kèo.", en: "Enter your Admin Token to run AI Oracle scans and approve market resolutions.", zh: "输入您的管理员令牌以运行 AI 预言机扫描并批准市场结果。" })}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2 border-b border-paper-200 dark:border-ink-800 pb-3 text-xs font-bold">
            <button
              type="button"
              onClick={() => setOracleTab('resolve')}
              className={`px-3.5 py-2 rounded-xl transition-colors ${
                oracleTab === 'resolve'
                  ? 'bg-[#146EBE] text-white'
                  : 'bg-paper-100 dark:bg-ink-800 text-ink-700 dark:text-paper-200'
              }`}
            >
              {isEn
                ? `AI Oracle Resolution (${activeMarkets.length})`
                : `AI Quét & Chốt kèo (${activeMarkets.length})`}
            </button>
            <button
              type="button"
              onClick={() => setOracleTab('pending')}
              className={`px-3.5 py-2 rounded-xl transition-colors ${
                oracleTab === 'pending'
                  ? 'bg-[#146EBE] text-white'
                  : 'bg-paper-100 dark:bg-ink-800 text-ink-700 dark:text-paper-200'
              }`}
            >
              {isEn
                ? `Pending New Markets (${pendingMarkets.length})`
                : `Duyệt kèo cộng đồng mới (${pendingMarkets.length})`}
            </button>
            <button
              type="button"
              onClick={() => setOracleTab('categories')}
              className={`px-3.5 py-2 rounded-xl transition-colors ${
                oracleTab === 'categories'
                  ? 'bg-[#146EBE] text-white'
                  : 'bg-paper-100 dark:bg-ink-800 text-ink-700 dark:text-paper-200'
              }`}
            >
              {isEn
                ? `Topic Proposals (${pendingCategories.length})`
                : `Duyệt chủ đề đề xuất (${pendingCategories.length})`}
            </button>
          </div>

          {oracleTab === 'categories' && (
            <div className="space-y-4">
              {pendingCategories.length === 0 ? (
                <p className="text-xs text-ink-500 py-4">
                  {tx({ vi: "Hiện chưa có đề xuất chủ đề mới nào từ người dùng.", en: "No pending topic proposals from users.", zh: "暂无用户提交的待处理主题提案。" })}
                </p>
              ) : (
                pendingCategories.map((cat) => {
                  const editedVi = catEditVi[cat.id] ?? cat.labelVi;
                  const editedEn = catEditEn[cat.id] ?? cat.labelEn;
                  return (
                    <div
                      key={cat.id}
                      className="rounded-xl border border-paper-300 dark:border-ink-800 bg-paper-100/50 dark:bg-ink-950/50 p-4 space-y-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1 flex-1 min-w-[220px]">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-ink-950 dark:text-paper-50">
                              {cat.labelVi}
                            </span>
                            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-paper-200 dark:bg-ink-800 text-ink-600 dark:text-paper-300">
                              {cat.id}
                            </span>
                          </div>
                          {cat.reason && (
                            <p className="text-xs text-ink-600 dark:text-paper-300">
                              {tx({ vi: "Lý do / Gợi ý: ", en: "Reason / Suggestion: ", zh: "原因 / 建议：" })}
                              {cat.reason}
                            </p>
                          )}
                          <div className="text-[11px] text-ink-500">
                            {cat.proposerName ? `${tx({ vi: "Người đề xuất", en: "Proposed by", zh: "提案人" })}: ${cat.proposerName} • ` : ''}
                            {new Date(cat.createdAt).toLocaleString()}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                          <button
                            type="button"
                            onClick={() =>
                              void (async () => {
                                const headers = await getAdminAuthHeaders();
                                await approveCategoryProposal(cat.id, {
                                  labelVi: editedVi,
                                  labelEn: editedEn,
                                  adminHeaders: headers,
                                });
                                setAdminNotice(
                                  isEn
                                    ? `Approved topic "${editedEn || editedVi}".`
                                    : `Đã duyệt chủ đề "${editedVi}" lên bộ lọc Sàn Dự báo.`,
                                );
                              })()
                            }
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white inline-flex items-center gap-1"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>{tx({ vi: "Duyệt thêm vào mục", en: "Approve", zh: "批准" })}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void (async () => {
                                const headers = await getAdminAuthHeaders();
                                await rejectCategoryProposal(cat.id, {
                                  reason: 'Rejected by Admin',
                                  adminHeaders: headers,
                                });
                                setAdminNotice(
                                  isEn
                                    ? `Rejected topic "${cat.labelVi}".`
                                    : `Đã từ chối đề xuất chủ đề "${cat.labelVi}".`,
                                );
                              })()
                            }
                            className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white inline-flex items-center gap-1"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>{tx({ vi: "Từ chối", en: "Reject", zh: "拒绝" })}</span>
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-2 border-t border-paper-200 dark:border-ink-800 text-xs">
                        <label className="space-y-1">
                          <span className="text-[11px] font-semibold text-ink-500">
                            {tx({ vi: "Tên hiển thị Tiếng Việt (có thể sửa)", en: "Vietnamese Label (editable)", zh: "越南语标签（可编辑）" })}
                          </span>
                          <input
                            type="text"
                            value={editedVi}
                            onChange={(e) =>
                              setCatEditVi((prev) => ({ ...prev, [cat.id]: e.target.value }))
                            }
                            className="w-full px-2.5 py-1.5 rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-900"
                          />
                        </label>
                        <label className="space-y-1">
                          <span className="text-[11px] font-semibold text-ink-500">
                            {tx({ vi: "Tên Tiếng Anh (tùy chọn)", en: "English Label (editable)", zh: "英语标签（可选）" })}
                          </span>
                          <input
                            type="text"
                            value={editedEn}
                            onChange={(e) =>
                              setCatEditEn((prev) => ({ ...prev, [cat.id]: e.target.value }))
                            }
                            className="w-full px-2.5 py-1.5 rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-900"
                          />
                        </label>
                      </div>
                    </div>
                  );
                })
              )}

              {approvedCustomCategories.length > 0 && (
                <div className="pt-3 border-t border-paper-200 dark:border-ink-800 space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-ink-500">
                    {isEn
                      ? `Approved Community Topics (${approvedCustomCategories.length})`
                      : `Chủ đề cộng đồng đã duyệt (${approvedCustomCategories.length})`}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {approvedCustomCategories.map((c) => (
                      <span
                        key={c.id}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/50 text-xs font-medium text-emerald-800 dark:text-emerald-300"
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        <span>{isEn ? c.labelEn : c.labelVi}</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {oracleTab === 'pending' && (
            <div className="space-y-4">
              {pendingMarkets.length === 0 ? (
                <p className="text-xs text-ink-500 py-4">
                  {tx({ vi: "Hiện chưa có kèo cộng đồng mới nào đang chờ duyệt.", en: "No pending community markets waiting for review.", zh: "暂无等待审核的社区市场。" })}
                </p>
              ) : (
                pendingMarkets.map((m) => (
                  <div
                    key={m.id}
                    className="rounded-xl border border-paper-300 dark:border-ink-800 bg-paper-100/50 dark:bg-ink-950/50 p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="text-sm font-bold text-ink-950 dark:text-paper-50">
                          {isEn ? m.titleEn : m.titleVi}
                        </div>
                        <div className="text-[11px] text-ink-500">
                          {m.category} • {m.type} • {tx({ vi: "Chốt", en: "Close", zh: "关闭" })}: {m.endDate} •{' '}
                          {m.resolutionSourceLabel}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                        <button
                          type="button"
                          disabled={busyMarketId === m.id}
                          onClick={() => void handleAuditPendingMarket(m)}
                          className="px-3 py-1.5 rounded-lg bg-[#146EBE]/10 text-[#146EBE] hover:bg-[#146EBE] hover:text-white inline-flex items-center gap-1 transition-colors"
                        >
                          {busyMarketId === m.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Sparkles className="w-3.5 h-3.5" />
                          )}
                          <span>{tx({ vi: "AI Thẩm định", en: "AI Audit", zh: "AI 审计" })}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => approvePendingMarket(m.id)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white inline-flex items-center gap-1"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{tx({ vi: "Duyệt lên sàn", en: "Approve", zh: "批准上架" })}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => rejectPendingMarket(m.id, 'Rejected by Admin')}
                          className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white inline-flex items-center gap-1"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>{tx({ vi: "Từ chối", en: "Reject", zh: "拒绝" })}</span>
                        </button>
                      </div>
                    </div>

                    {m.aiModeration && (
                      <AiPredictionReviewCard mode="moderation" evaluation={m.aiModeration} isEn={isEn} />
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {oracleTab === 'resolve' && (
            <div className="space-y-4">
              {activeMarkets.map((m) => (
                <div
                  key={m.id}
                  className="rounded-xl border border-paper-300 dark:border-ink-800 bg-paper-100/50 dark:bg-ink-950/50 p-4 space-y-3"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="text-sm font-bold text-ink-950 dark:text-paper-50">
                        {isEn ? m.titleEn : m.titleVi}
                      </div>
                      <div className="text-[11px] text-ink-500">
                        {m.category} • {tx({ vi: "Chốt sổ", en: "Close", zh: "结算" })}: {m.endDate} •{' '}
                        <a
                          href={m.resolutionSourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#146EBE] hover:underline"
                        >
                          {m.resolutionSourceLabel}
                        </a>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs font-bold shrink-0">
                      <button
                        type="button"
                        disabled={busyMarketId === m.id}
                        onClick={() => void handleScanOneMarket(m)}
                        className="px-3 py-1.5 rounded-lg bg-[#146EBE] hover:bg-[#0f5ba0] text-white inline-flex items-center gap-1.5"
                      >
                        {busyMarketId === m.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Sparkles className="w-3.5 h-3.5" />
                        )}
                        <span>{tx({ vi: "AI Quét dữ liệu thực tế", en: "AI Scan Real Data", zh: "AI 扫描真实数据" })}</span>
                      </button>

                      {m.type === 'binary' ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handleResolveBinary(m, 'YES')}
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white"
                          >
                            {tx({ vi: "Chốt YES", en: "Resolve YES", zh: "判定 YES" })}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleResolveBinary(m, 'NO')}
                            className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white"
                          >
                            {tx({ vi: "Chốt NO", en: "Resolve NO", zh: "判定 NO" })}
                          </button>
                        </>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <select
                            value={
                              selectedWinOutcomeByMarket[m.id] ||
                              m.aiOracleScan?.suggested_outcome_id ||
                              m.outcomes[0]?.id
                            }
                            onChange={(e) =>
                              setSelectedWinOutcomeByMarket((prev) => ({
                                ...prev,
                                [m.id]: e.target.value,
                              }))
                            }
                            className="px-2.5 py-1.5 rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-900 text-xs"
                          >
                            {m.outcomes.map((o) => (
                              <option key={o.id} value={o.id}>
                                {isEn ? o.labelEn : o.labelVi}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() => handleResolveMulti(m)}
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white"
                          >
                            {tx({ vi: "Chốt kịch bản thắng", en: "Resolve Winner", zh: "判定获胜结果" })}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <input
                    type="text"
                    value={extraEvidenceByMarket[m.id] || ''}
                    onChange={(e) =>
                      setExtraEvidenceByMarket((prev) => ({
                        ...prev,
                        [m.id]: e.target.value,
                      }))
                    }
                    placeholder={
                      tx({ vi: "Tùy chọn: dán tin tức/link thông cáo mới nhất để AI Oracle đối chiếu thêm...", en: "Optional: paste latest press release / link for AI Oracle to verify...", zh: "可选：粘贴最新新闻稿 / 链接供 AI 预言机验证..." })
                    }
                    className="w-full px-3 py-1.5 rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-900 text-[11px]"
                  />

                  {m.aiOracleScan && (
                    <AiPredictionReviewCard mode="oracle" evaluation={m.aiOracleScan} isEn={isEn} />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );

  const renderSeoSection = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      <div className="p-6 rounded-xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-3">
        <h2 className="font-serif text-lg font-bold flex items-center gap-2">
          <FileCheck2 className="w-5 h-5 text-editorial-teal" />
          {tx({ vi: "Kiểm toán SEO • GEO • AEO", en: "SEO • GEO • AEO Audit", zh: "SEO • GEO • AEO 审计" })}
        </h2>
        <ul className="text-xs space-y-2 text-ink-700 dark:text-ink-300">
          <li>
            • {tx({ vi: "Bài viết có TL;DR / Excerpt: ", en: "Articles with TL;DR / Excerpt: ", zh: "带有 TL;DR / 摘要的文章：" })}
            <strong>{stats.posts - missingTldr}/{stats.posts}</strong>
          </li>
          <li>
            • {tx({ vi: "Quy tắc 301 Redirect đã tạo tự động: ", en: "Auto-generated 301 Redirect rules: ", zh: "自动生成的 301 重定向规则：" })}
            <strong>{stats.redirects}</strong>
          </li>
          <li>
            • {tx({ vi: "Ngân hàng Đề thi đã xuất cho ", en: "Exported Exam Banks for staging-store.vneconomics.com: ", zh: "已为 staging-store.vneconomics.com 导出的考试题库：" })}
            {!isEn && <code>staging-store.vneconomics.com</code>}
            {!isEn && ': '}
            <strong>{stats.exam_banks}</strong>
          </li>
          <li>
            • {tx({ vi: "Batch AI sinh FAQ 3–5 câu & chuyển ngữ EN cho 216 bài: Sẵn sàng qua scripts/translate-catalog-en.mjs.", en: "Bilingual VI/EN & FAQ AI Batch pipeline: Ready via scripts/translate-catalog-en.mjs.", zh: "双语 VI/EN 与 FAQ AI 批量流水线：通过 scripts/translate-catalog-en.mjs 准备就绪。" })}
          </li>
        </ul>
      </div>

      <div className="p-6 rounded-xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-3">
        <h2 className="font-serif text-lg font-bold flex items-center gap-2">
          <Database className="w-5 h-5 text-editorial-navy dark:text-sky-400" />
          {tx({ vi: "Liên kết Nhanh & An ninh", en: "Quick Links & Security", zh: "快速链接与安全" })}
        </h2>
        <div className="text-xs space-y-2 text-ink-700 dark:text-ink-300">
          <p className="flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 text-amber-500" />
            {tx({ vi: "Mọi thao tác ghi DB qua API đều yêu cầu Firebase ID Token (RS256) và Rate Limit.", en: "Every database write operation via API requires a Firebase ID Token (RS256) and Rate Limiting.", zh: "通过 API 进行的所有数据库写入操作都需要 Firebase ID Token (RS256) 和速率限制。" })}
          </p>
          <div className="flex flex-wrap gap-2 pt-2">
            <Link to="/du-bao/" className="px-3 py-1.5 rounded-lg border border-paper-300 dark:border-ink-700 font-semibold">
              {tx({ vi: "Mở Sàn Dự báo", en: "Inspect Prediction Markets", zh: "检查预测市场" })}
            </Link>
            <Link to="/thu-vien-sach/" className="px-3 py-1.5 rounded-lg border border-paper-300 dark:border-ink-700 font-semibold">
              {tx({ vi: "Kiểm tra Thư viện Sách", en: "Inspect Ebook Library", zh: "检查电子书库" })}
            </Link>
            <Link to="/tu-dien/" className="px-3 py-1.5 rounded-lg border border-paper-300 dark:border-ink-700 font-semibold">
              {tx({ vi: "Mở Từ điển", en: "Open the glossary", zh: "打开词典" })}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col bg-paper-100/70 dark:bg-ink-950">
      {/* WordPress-style Top Admin Bar */}
      <header className="h-11 bg-[#1d2327] text-paper-100 border-b border-ink-800 px-3 sm:px-4 flex items-center justify-between gap-3 sticky top-0 z-30">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setMobileSidebarOpen((v) => !v)}
            className="lg:hidden p-1.5 rounded hover:bg-white/10 text-paper-200 cursor-pointer"
            aria-label="Toggle Admin Menu"
          >
            {mobileSidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
          <div className="flex items-center gap-2 font-bold text-xs tracking-wide truncate">
            <span className="w-2 h-2 rounded-full bg-[#2271b1]" />
            <span>VNEconomics CMS</span>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-[11px] text-paper-300 border-l border-white/15 pl-3">
            <Link to="/" className="hover:text-white inline-flex items-center gap-1">
              <span>{tx({ vi: "Xem trang chủ", en: "Visit Site", zh: "访问网站" })}</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
            <span className="text-white/25">•</span>
            <Link to="/thu-vien-sach/" className="hover:text-white inline-flex items-center gap-1">
              <span>{tx({ vi: "Thư viện sách", en: "Library", zh: "图书馆" })}</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-2 text-[11px]">
          {isUnlocked ? (
            <>
              <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-semibold">
                <Unlock className="w-3 h-3" />
                {adminIdentity || (authMethod === 'localhost' ? 'Localhost' : 'Admin')}
              </span>
              <button
                type="button"
                onClick={() => void handleAdminLogout()}
                className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-paper-100 font-semibold cursor-pointer"
              >
                {tx({ vi: "Đăng xuất", en: "Sign Out", zh: "登出" })}
              </button>
            </>
          ) : (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-semibold">
              <Lock className="w-3 h-3" />
              {tx({ vi: "Chưa đăng nhập", en: "Locked", zh: "已锁定" })}
            </span>
          )}
        </div>
      </header>

      <div className="flex-1 flex relative">
        {/* Mobile Backdrop */}
        {mobileSidebarOpen && (
          <div
            onClick={() => setMobileSidebarOpen(false)}
            className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          />
        )}

        {/* WordPress-style Left Sidebar Menu */}
        <aside
          className={`fixed lg:sticky top-11 left-0 z-40 h-[calc(100vh-2.75rem)] bg-[#1d2327] text-paper-200 border-r border-ink-800 flex flex-col justify-between transition-all duration-200 ${
            mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          } ${sidebarCollapsed ? 'w-16' : 'w-60'}`}
        >
          <nav className="p-2 space-y-1 overflow-y-auto">
            {!sidebarCollapsed && (
              <div className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-paper-400">
                {tx({ vi: "Chức năng Quản trị", en: "CMS Modules", zh: "CMS 模块" })}
              </div>
            )}
            {cmsMenuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectSection(item.id)}
                  title={sidebarCollapsed ? item.label : undefined}
                  className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#2271b1] text-white'
                      : 'text-paper-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon className="w-4 h-4 shrink-0" />
                    {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                  </span>
                  {!sidebarCollapsed && item.badge !== undefined && (
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold tabular-nums ${
                        isActive ? 'bg-white/20 text-white' : 'bg-white/10 text-paper-300'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="p-2 border-t border-white/10 hidden lg:block">
            <button
              type="button"
              onClick={() => setSidebarCollapsed((v) => !v)}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs text-paper-400 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              {sidebarCollapsed ? (
                <ChevronRight className="w-4 h-4" />
              ) : (
                <>
                  <ChevronLeft className="w-4 h-4" />
                  <span>{tx({ vi: "Thu gọn menu", en: "Collapse menu", zh: "折叠菜单" })}</span>
                </>
              )}
            </button>
          </div>
        </aside>

        {/* Main CMS Workspace */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 space-y-6">
          {!isUnlocked && activeSection !== 'settings' && renderAuthGateCard()}

          {activeSection === 'dashboard' && (
            <div className="space-y-6">
              <div className="rounded-xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-xs font-semibold uppercase tracking-wider text-editorial-teal">
                    {tx({ vi: "Bảng điều khiển VNEconomics CMS", en: "VNEconomics CMS Workspace", zh: "VNEconomics CMS 工作区" })}
                  </div>
                  <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ink-950 dark:text-paper-50">
                    {tx({ vi: "Quản trị Nội dung & Sàn Dự báo", en: "Content Administration & AI Oracle", zh: "内容管理与 AI 预言机" })}
                  </h1>
                </div>
                <button
                  type="button"
                  onClick={() => selectSection('library')}
                  className="px-4 py-2.5 rounded-xl bg-[#146EBE] hover:bg-[#0f5ba0] text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer shrink-0"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>{tx({ vi: "Chỉnh sửa Thư viện Sách", en: "Edit Books & Covers", zh: "编辑图书与封面" })}</span>
                </button>
              </div>

              {/* KPI Row */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: tx({ vi: "Bài viết đã di cư", en: "Migrated Articles", zh: "已迁移文章" }), val: stats.posts },
                  { label: tx({ vi: "Sách & AI Skills", en: "Books & AI Skills", zh: "图书与 AI 技能市场" }), val: stats.products + 2 },
                  { label: tx({ vi: "Kèo Dự báo đang mở", en: "Active Prediction Markets", zh: "进行中的预测市场" }), val: activeMarkets.length },
                  { label: tx({ vi: "Kèo mới chờ duyệt", en: "Pending Review Markets", zh: "待审核市场" }), val: pendingMarkets.length },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="p-5 rounded-xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900"
                  >
                    <div className="text-xs text-ink-500">{kpi.label}</div>
                    <div className="text-2xl font-bold tabular-nums mt-1">{kpi.val}</div>
                  </div>
                ))}
              </div>

              {renderOracleSection()}
              {renderSeoSection()}
            </div>
          )}

          {activeSection === 'library' && (
            <AdminLibraryManager
              isUnlocked={isUnlocked}
              isEn={isEn}
              lang={lang}
              getAdminAuthHeaders={getAdminAuthHeaders}
            />
          )}

          {activeSection === 'tech-mall' && (
            <AdminTechMallManager
              adminToken={adminToken}
              getAuthHeaders={getAdminAuthHeaders}
            />
          )}

          {activeSection === 'oracle' && renderOracleSection()}

          {activeSection === 'seo' && renderSeoSection()}

          {activeSection === 'settings' && (
            <div className="space-y-6">
              {renderAuthGateCard()}
              <div className="rounded-xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-6 space-y-2">
                <h2 className="font-serif text-lg font-bold text-ink-950 dark:text-paper-50">
                  {tx({ vi: "Kiến trúc Sidebar CMS mở rộng", en: "Modular CMS Sidebar Architecture", zh: "模块化 CMS 侧边栏架构" })}
                </h2>
                <p className="text-xs text-ink-600 dark:text-ink-400">
                  {tx({ vi: "Các phân hệ quản trị mới trong tương lai (Bài viết, Khóa học, Autopost Facebook/Telegram, Thành viên) có thể bổ sung trực tiếp vào danh sách cmsMenuItems trong AdminPage.tsx.", en: "New admin modules (Posts, Courses, Autopost, Users) can be added directly into cmsMenuItems in AdminPage.tsx.", zh: "可在 AdminPage.tsx 的 cmsMenuItems 中直接添加新的管理模块（文章、课程、自动发布、用户）。" })}
                </p>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
