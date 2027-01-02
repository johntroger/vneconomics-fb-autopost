import React, { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Wallet, Sun, Moon, Sparkles, Coins, Search, User, ChevronDown, Menu, ExternalLink } from 'lucide-react';
import { MobileMenuDrawer } from './MobileMenuDrawer.tsx';
import { useTheme } from '../context/ThemeContext.tsx';
import { useTranslation } from '../i18n/index.ts';
import { FEATURED_KNOWLEDGE_LINKS, getLocalizedPillar, NEWS_MENU_LINKS, TOPIC_MENU_COLUMN_TITLES, TOPIC_PILLARS } from '../config/pillars.ts';
import { getPointsState, POINTS_UPDATED_EVENT, syncPointsAndUnlocksFromServer } from '../../features/game/vneGameService.ts';
import { getUserAIConfig, AI_UPDATED_EVENT } from '../../features/ai/userAIService.ts';
import {
  ACCOUNT_UPDATED_EVENT,
  getSavedProfile,
  subscribeAccountAuth,
  type UserAccountProfile,
} from '../../features/account/accountService.ts';
import {
  ensureUserProfileRegistered,
  getCurrentUserPublicHandle,
  getPublicProfile,
  getPublicProfilePath,
  PUBLIC_PROFILE_UPDATED_EVENT,
} from '../../features/account/publicProfileService.ts';
import { cleanDisplayName } from '../../features/account/displayName.ts';
const CommandPalette = lazy(() =>
  import('./CommandPalette.tsx').then((m) => ({ default: m.CommandPalette })),
);
import { SIM_MENU_ITEMS, getSimMenuColumns } from '../../features/sim/simLabsService.ts';
import { MARKET_MENU_ITEMS, getMarketMenuGroups } from '../../features/market/marketPages.ts';
import { useWalletSession } from '../../features/web3/useWalletSession.ts';
import { tx } from '../i18n/i18nService.ts';

const KOFI_URL = 'https://ko-fi.com/N0X82CP8UB';

const SOCIAL_LINKS = [
  {
    name: 'Facebook',
    href: 'https://www.facebook.com/vneconomics/',
    bg: '#3B5998',
    path: 'M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z',
  },
  {
    name: 'TikTok',
    href: 'https://www.tiktok.com/@vneconomics',
    bg: '#000000',
    path: 'M16.6 5.82s.51.5 0 0A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48z',
  },
  {
    name: 'Twitter / X',
    href: 'https://twitter.com/vneconomics_com',
    bg: '#1DA1F2',
    path: 'M22.46 6c-.77.35-1.6.58-2.46.69.88-.53 1.56-1.37 1.88-2.38-.83.5-1.75.85-2.72 1.05C18.37 4.5 17.26 4 16 4c-2.35 0-4.27 1.92-4.27 4.29 0 .34.04.67.11.98C8.28 9.09 5.11 7.38 3 4.79c-.37.63-.58 1.37-.58 2.15 0 1.49.75 2.81 1.91 3.56-.71 0-1.37-.2-1.95-.5v.03c0 2.08 1.48 3.82 3.44 4.21a4.22 4.22 0 0 1-1.93.07 4.28 4.28 0 0 0 4 2.98 8.521 8.521 0 0 1-5.33 1.84c-.34 0-.68-.02-1.02-.06C3.44 20.29 5.7 21 8.12 21 16 21 20.33 14.46 20.33 8.79c0-.19 0-.37-.01-.56.84-.6 1.56-1.36 2.14-2.23z',
  },
  {
    name: 'LinkedIn',
    href: 'https://www.linkedin.com/company/vneconomics/',
    bg: '#0077B5',
    path: 'M6.94 5a2 2 0 1 1-4-.002 2 2 0 0 1 4 .002zM7 8.48H3V21h4V8.48zm6.32 0H9.34V21h3.94v-6.57c0-3.66 4.77-4 4.77 0V21H22v-7.93c0-6.17-7.06-5.94-8.72-2.91l.04-1.68z',
  },
  {
    name: 'YouTube',
    href: 'https://www.youtube.com/@vn-economics',
    bg: '#CD201F',
    path: 'M21.58 7.19a2.75 2.75 0 0 0-1.94-1.94C17.93 4.8 12 4.8 12 4.8s-5.93 0-7.64.45a2.75 2.75 0 0 0-1.94 1.94A28.7 28.7 0 0 0 2 12a28.7 28.7 0 0 0 .42 4.81 2.75 2.75 0 0 0 1.94 1.94c1.71.45 7.64.45 7.64.45s5.93 0 7.64-.45a2.75 2.75 0 0 0 1.94-1.94A28.7 28.7 0 0 0 22 12a28.7 28.7 0 0 0-.42-4.81zM10 15.1V8.9l5.2 3.1-5.2 3.1z',
  },
  {
    name: 'Telegram',
    href: 'https://t.me/VNEconomic',
    bg: '#2CA5E0',
    path: 'M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0h-.056zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z',
  },
];

/** Menu nhiều cột rộng hơn nút gốc: dịch ngang để luôn nằm trọn trong màn hình. */
function useFitPanelInViewport(open: boolean, panelRef: React.RefObject<HTMLDivElement>) {
  useLayoutEffect(() => {
    if (!open) return;
    const fit = () => {
      const el = panelRef.current;
      if (!el) return;
      el.style.transform = '';
      const rect = el.getBoundingClientRect();
      const margin = 16;
      const vw = document.documentElement.clientWidth;
      let shift = 0;
      if (rect.left < margin) shift = margin - rect.left;
      else if (rect.right > vw - margin) shift = vw - margin - rect.right;
      el.style.transform = shift ? `translateX(${shift}px)` : '';
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [open, panelRef]);
}

export const Header: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const { lang, isEn, setLanguage, t } = useTranslation();
  const location = useLocation();
  const [points, setPoints] = useState(() => getPointsState().totalPoints);
  const [hasAiKey, setHasAiKey] = useState(() => Boolean(getUserAIConfig().apiKey));
  const { evm, cardano } = useWalletSession();
  const walletConnected = Boolean(evm?.connected || cardano?.connected);
  const walletMainnetDanger = Boolean(evm?.isMainnetDanger || cardano?.isMainnetDanger);
  const walletShortLabel = evm?.connected
    ? `${evm.address.slice(0, 6)}...${evm.address.slice(-4)}`
    : cardano?.connected
      ? `ADA • ${cardano.walletId.toUpperCase()}`
      : t('nav.testnetWallet');
  const walletTooltip = evm?.connected
    ? isEn
      ? `Connected: ${evm.walletName} (${evm.networkName}) — ${evm.address}`
      : `Đã kết nối: ${evm.walletName} (${evm.networkName}) — ${evm.address}`
    : cardano?.connected
      ? isEn
        ? `Connected: Cardano ${cardano.walletId.toUpperCase()} (${cardano.isTestnet ? 'Preprod Testnet' : 'MAINNET BLOCKED'})`
        : `Đã kết nối: Cardano ${cardano.walletId.toUpperCase()} (${cardano.isTestnet ? 'Preprod Testnet' : 'CHẶN MAINNET'})`
      : tx({ vi: "Kết nối Ví Blockchain Testnet 0đ (EVM & Cardano)", en: "Connect 0-Cost Testnet Wallet (EVM & Cardano)", zh: "连接零成本测试网钱包（EVM 与 Cardano）" });
  const [topicsOpen, setTopicsOpen] = useState(false);
  const [marketsOpen, setMarketsOpen] = useState(false);
  const [techOpen, setTechOpen] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [academyOpen, setAcademyOpen] = useState(false);
  const [simOpen, setSimOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [profile, setProfile] = useState<UserAccountProfile | null>(() => getSavedProfile());
  const [profileTick, setProfileTick] = useState(0);
  const topicsRef = useRef<HTMLDivElement>(null);
  const marketsRef = useRef<HTMLDivElement>(null);
  const techRef = useRef<HTMLDivElement>(null);
  const libraryRef = useRef<HTMLDivElement>(null);
  const academyRef = useRef<HTMLDivElement>(null);
  const simRef = useRef<HTMLDivElement>(null);
  const simPanelRef = useRef<HTMLDivElement>(null);
  const marketsPanelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onGlobalKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onGlobalKey);
    return () => window.removeEventListener('keydown', onGlobalKey);
  }, []);

  useEffect(() => {
    setTopicsOpen(false);
    setMarketsOpen(false);
    setTechOpen(false);
    setLibraryOpen(false);
    setAcademyOpen(false);
    setSimOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const syncPoints = () => setPoints(getPointsState().totalPoints);
    const syncAi = () => setHasAiKey(Boolean(getUserAIConfig().apiKey));
    const syncAccount = () => {
      setProfile(getSavedProfile());
      setProfileTick((v) => v + 1);
    };
    const syncPublicProfile = () => setProfileTick((v) => v + 1);
    const unsubAuth = subscribeAccountAuth((p) => {
      setProfile(p);
      setProfileTick((v) => v + 1);
      if (p) {
        void ensureUserProfileRegistered(p);
      }
      if (p?.provider === 'firebase') {
        void syncPointsAndUnlocksFromServer();
      }
    });
    window.addEventListener(POINTS_UPDATED_EVENT, syncPoints);
    window.addEventListener(AI_UPDATED_EVENT, syncAi);
    window.addEventListener(ACCOUNT_UPDATED_EVENT, syncAccount);
    window.addEventListener(PUBLIC_PROFILE_UPDATED_EVENT, syncPublicProfile);
    window.addEventListener('storage', syncPoints);
    return () => {
      unsubAuth();
      window.removeEventListener(POINTS_UPDATED_EVENT, syncPoints);
      window.removeEventListener(AI_UPDATED_EVENT, syncAi);
      window.removeEventListener(ACCOUNT_UPDATED_EVENT, syncAccount);
      window.removeEventListener(PUBLIC_PROFILE_UPDATED_EVENT, syncPublicProfile);
      window.removeEventListener('storage', syncPoints);
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (topicsRef.current && !topicsRef.current.contains(e.target as Node)) {
        setTopicsOpen(false);
      }
      if (marketsRef.current && !marketsRef.current.contains(e.target as Node)) {
        setMarketsOpen(false);
      }
      if (techRef.current && !techRef.current.contains(e.target as Node)) {
        setTechOpen(false);
      }
      if (libraryRef.current && !libraryRef.current.contains(e.target as Node)) {
        setLibraryOpen(false);
      }
      if (academyRef.current && !academyRef.current.contains(e.target as Node)) {
        setAcademyOpen(false);
      }
      if (simRef.current && !simRef.current.contains(e.target as Node)) {
        setSimOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isTopicActive =
    TOPIC_PILLARS.some((p) => location.pathname.startsWith(`/${p.slug}`)) ||
    location.pathname.startsWith('/phap-ly-tai-san-so') ||
    location.pathname.startsWith('/tin-kinh-te-viet-nam') ||
    location.pathname.startsWith('/tin-tai-san-so') ||
    location.pathname.startsWith('/tin-tri-tue-nhan-tao') ||
    location.pathname.startsWith('/tin-quoc-te');
  const isMarketActive = MARKET_MENU_ITEMS.some((m) => location.pathname.startsWith(m.path));
  const isTechActive = location.pathname.startsWith('/san-cong-nghe');
  const isLibraryActive =
    location.pathname.startsWith('/thu-vien-sach') ||
    location.pathname.startsWith('/nguon-hoc-lieu-mo') ||
    location.pathname.startsWith('/tu-sach-cong-cong') ||
    location.pathname.startsWith('/tu-sach-cua-toi');
  const isAcademyActive =
    location.pathname.startsWith('/hoc-vien') ||
    location.pathname.startsWith('/danh-gia-nang-luc-so') ||
    location.pathname.startsWith('/luyen-tap') ||
    location.pathname.startsWith('/tu-dien');
  const isSimActive =
    location.pathname.startsWith('/learn-and-earn') ||
    location.pathname.startsWith('/mo-phong') ||
    location.pathname.startsWith('/du-bao') ||
    location.pathname.startsWith('/web3-hub') ||
    SIM_MENU_ITEMS.some((m) => location.pathname.startsWith(m.to));
  const simColumns = getSimMenuColumns();
  const marketOverview = MARKET_MENU_ITEMS.find((m) => m.type === 'overview');
  const pickLang = (o: { vi: string; en: string; zh: string }) => (lang === 'zh' ? o.zh : isEn ? o.en : o.vi);

  useFitPanelInViewport(marketsOpen, marketsPanelRef);
  useFitPanelInViewport(simOpen, simPanelRef);

  return (
    <>
      {/* Signature Blue Top Bar */}
      <div className="w-full bg-[#146EBE] text-white relative z-50">
        <div className="w-full px-3 sm:px-6 lg:px-8 py-2 sm:py-1.5 grid grid-cols-1 lg:grid-cols-[auto_1fr_auto] items-center gap-2 sm:gap-3">
          {/* Social Icons */}
          <div className="hidden lg:flex items-center justify-start gap-1.5 shrink-0">
            {SOCIAL_LINKS.map((soc) => (
              <a
                key={soc.name}
                href={soc.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={soc.name}
                title={soc.name}
                style={{ backgroundColor: soc.bg }}
                className="w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center text-white hover:scale-110 transition-transform shadow-sm"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" className="w-3 h-3 sm:w-3.5 sm:h-3.5" aria-hidden="true">
                  <path d={soc.path} />
                </svg>
              </a>
            ))}
          </div>

          {/* Centered Official Tagline */}
          <div className="hidden sm:block text-center text-xs sm:text-sm font-bold tracking-tight truncate px-2">
            {t('topBar.tagline')}
          </div>

          {/* Right: VI | EN | 中文 Switcher + Quick Search Trigger (Ctrl+K) */}
          <div className="flex items-center justify-end gap-1.5 sm:gap-2 w-full lg:w-auto min-w-0">
            {/* Ko-fi: Mời tôi cà phê (nhãn đổi theo VI / EN / 中文) */}
            <a
              href={KOFI_URL}
              target="_blank"
              rel="noopener noreferrer"
              title={tx({ vi: 'Mời tôi cà phê trên Ko-fi', en: 'Buy me a coffee on Ko-fi', zh: '在 Ko-fi 上请我喝杯咖啡' })}
              aria-label={tx({ vi: 'Mời tôi cà phê trên Ko-fi', en: 'Buy me a coffee on Ko-fi', zh: '在 Ko-fi 上请我喝杯咖啡' })}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#FF5E5B] hover:bg-[#ff4744] text-white border border-white/30 pl-1 pr-2.5 sm:pr-3 py-1 text-[11px] font-bold shadow-sm whitespace-nowrap shrink-0 transition-colors"
            >
              <span className="w-5 h-5 rounded-full bg-white flex items-center justify-center shrink-0">
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" aria-hidden="true">
                  <path fill="#29ABE0" d="M3 6h13.5a.5.5 0 0 1 .5.5V8h1.2A3.3 3.3 0 0 1 21.5 11.3a3.3 3.3 0 0 1-3.3 3.3H17A6 6 0 0 1 11 19H9a6 6 0 0 1-6-6V6.5A.5.5 0 0 1 3 6Zm14 3.8v3h1.2a1.5 1.5 0 0 0 0-3Z" />
                  <path fill="#FF5E5B" d="M10 16.2 7.4 13.6a1.7 1.7 0 0 1 2.4-2.4l.2.2.2-.2a1.7 1.7 0 0 1 2.4 2.4Z" />
                </svg>
              </span>
              <span>{tx({ vi: 'Mời tôi cà phê', en: 'Buy me a coffee', zh: '请我喝杯咖啡' })}</span>
            </a>

            <div
              role="group"
              aria-label={tx({
                vi: 'Chuyển đổi ngôn ngữ Việt / Anh / Trung',
                en: 'Switch language: Vietnamese / English / Chinese',
                zh: '切换语言：越南语 / 英语 / 简体中文',
              })}
              className="flex items-center rounded-full bg-white/15 border border-white/25 p-0.5 text-[11px] font-bold shrink-0"
            >
              <button
                type="button"
                onClick={() => setLanguage('vi')}
                className={`px-1.5 sm:px-2 py-1 rounded-full transition-colors ${
                  lang === 'vi' ? 'bg-white text-[#146EBE] shadow-xs' : 'text-white/85 hover:text-white'
                }`}
              >
                <span className="hidden sm:inline">🇻🇳 </span>VI
              </button>
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`px-1.5 sm:px-2 py-1 rounded-full transition-colors ${
                  lang === 'en' ? 'bg-white text-[#146EBE] shadow-xs' : 'text-white/85 hover:text-white'
                }`}
              >
                <span className="hidden sm:inline">🌐 </span>EN
              </button>
              <button
                type="button"
                onClick={() => setLanguage('zh')}
                className={`px-1.5 sm:px-2 py-1 rounded-full transition-colors ${
                  lang === 'zh' ? 'bg-white text-[#146EBE] shadow-xs' : 'text-white/85 hover:text-white'
                }`}
              >
                <span className="sm:hidden">中</span>
                <span className="hidden sm:inline">🇨🇳 中文</span>
              </button>
            </div>

              <button
                type="button"
                onClick={() => setCommandPaletteOpen(true)}
                aria-label={tx({ vi: 'Tìm kiếm nhanh (Ctrl+K)', en: 'Quick Search (Ctrl+K)', zh: '快速搜索 (Ctrl+K)' })}
                className="inline-flex items-center justify-between gap-2 rounded-full bg-white/95 hover:bg-white text-ink-700 border border-ink-950/15 px-3 py-1.5 text-xs shadow-sm flex-1 min-w-0 sm:flex-none sm:w-56 transition-colors"
              >
                <span className="inline-flex items-center gap-1.5 truncate text-ink-500 min-w-0">
                  <Search className="hidden sm:block w-3.5 h-3.5 text-[#146EBE] shrink-0" />
                  <span className="truncate sm:hidden">{tx({ vi: 'Tìm kiếm', en: 'Search', zh: '搜索' })}</span>
                  <span className="truncate hidden sm:inline">{t('common.searchPlaceholder')}</span>
                </span>
                <Search className="sm:hidden w-4 h-4 text-ink-600 shrink-0" />
                <kbd className="hidden md:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono rounded bg-paper-200 text-ink-600 shrink-0">
                  Ctrl+K
                </kbd>
              </button>
          </div>
        </div>
      </div>

      {/* Main Sticky Navigation */}
      <header className="sticky top-0 z-40 border-b border-paper-300/90 dark:border-ink-800 bg-paper-50/95 dark:bg-ink-950/95 backdrop-blur">
        <div className="w-full px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
          <Link to="/" className="flex items-center gap-2 sm:gap-2.5 mr-auto xl:mr-0 shrink-0">
            <img
              src="/logo-vneconomics.png"
              alt="Logo VNEconomics"
              className="h-10 w-10 object-contain rounded-xl bg-white p-0.5 border border-paper-300 dark:border-ink-700 shadow-xs shrink-0"
            />
            <div className="leading-tight shrink-0">
              <span className="font-serif font-bold text-[17px] sm:text-lg tracking-tight text-ink-950 dark:text-paper-50 block whitespace-nowrap">
                VNEconomics
              </span>
              <span className="text-[10px] uppercase tracking-[0.04em] text-ink-500 dark:text-ink-400 hidden min-[1680px]:block whitespace-nowrap">
                {tx({ vi: "Kinh tế số • AI • Blockchain", en: "Digital Economy • AI • Blockchain", zh: "数字经济 • AI • 区块链" })}
              </span>
            </div>
          </Link>

          {/* Dưới 1280px dùng menu trượt; nhãn các nút bên phải chỉ hiện từ 1536px để menu không đè logo. */}
          <nav aria-label={tx({ vi: "Điều hướng chính", en: "Main navigation", zh: "主导航" })} className="hidden xl:flex flex-1 items-center justify-center gap-1 2xl:gap-1.5 min-w-0 px-1">
            {/* Dropdown Chuyên mục (5 Trụ cột Tri thức) */}
            <div ref={topicsRef} className="relative">
              <button
                type="button"
                onClick={() => setTopicsOpen((v) => !v)}
                aria-expanded={topicsOpen}
                aria-haspopup="menu"
                className={`whitespace-nowrap text-xs font-medium px-2 py-1.5 rounded-lg transition-colors inline-flex items-center gap-1 ${
                  isTopicActive
                    ? 'bg-[#146EBE]/10 text-[#146EBE] dark:bg-sky-500/15 dark:text-sky-300 font-semibold'
                    : 'text-ink-700 hover:text-ink-950 dark:text-ink-400 dark:hover:text-paper-100'
                }`}
              >
                <span>{t('nav.topics')}</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${topicsOpen ? 'rotate-180' : ''}`} />
              </button>

              {topicsOpen && (
                <div
                  role="menu"
                  className="absolute left-0 mt-2 w-[min(calc(100vw-2rem),36rem)] rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-900 shadow-xl p-3 z-50"
                >
                  <div className="grid grid-cols-2 gap-x-3">
                    {([
                      {
                        id: 'knowledge',
                        title: TOPIC_MENU_COLUMN_TITLES.knowledge,
                        links: [
                          ...TOPIC_PILLARS.map((p) => ({ to: `/${p.slug}/`, color: p.accentColor, label: getLocalizedPillar(p, lang).name })),
                          ...FEATURED_KNOWLEDGE_LINKS.map((k) => ({ to: k.to, color: k.color, label: pickLang(k) })),
                        ],
                      },
                      {
                        id: 'news',
                        title: TOPIC_MENU_COLUMN_TITLES.news,
                        links: NEWS_MENU_LINKS.map((n) => ({ to: n.to, color: n.color, label: pickLang(n) })),
                      },
                    ]).map((col) => (
                      <div key={col.id} role="group" aria-labelledby={`topics-col-${col.id}`} className="min-w-0">
                        <p
                          id={`topics-col-${col.id}`}
                          className="px-2.5 pb-1.5 mb-1 border-b border-paper-200 dark:border-ink-800 text-[10.5px] font-bold uppercase tracking-wide text-ink-500 dark:text-ink-400"
                        >
                          {pickLang(col.title)}
                        </p>
                        {col.links.map((link) => (
                          <NavLink
                            key={link.to}
                            to={link.to}
                            role="menuitem"
                            onClick={() => setTopicsOpen(false)}
                            className={({ isActive }) =>
                              `flex items-start gap-2 px-2.5 py-1.5 text-xs leading-snug rounded-lg transition-colors ${
                                isActive
                                  ? 'bg-[#146EBE]/10 text-[#146EBE] dark:text-sky-300 font-bold'
                                  : 'text-ink-800 dark:text-paper-200 hover:bg-paper-100 dark:hover:bg-ink-800'
                              }`
                            }
                          >
                            <span className="mt-[5px] w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: link.color }} />
                            <span className="font-semibold">{link.label}</span>
                          </NavLink>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Dropdown Thị trường: hàng Tổng quan + các cột theo MARKET_MENU_GROUPS */}
            <div ref={marketsRef} className="relative">
              <button
                type="button"
                onClick={() => setMarketsOpen((v) => !v)}
                aria-expanded={marketsOpen}
                aria-haspopup="menu"
                className={`whitespace-nowrap text-xs font-medium px-2 py-1.5 rounded-lg transition-colors inline-flex items-center gap-1 ${
                  isMarketActive
                    ? 'bg-[#146EBE]/10 text-[#146EBE] dark:bg-sky-500/15 dark:text-sky-300 font-semibold'
                    : 'text-ink-700 hover:text-ink-950 dark:text-ink-400 dark:hover:text-paper-100'
                }`}
              >
                <span>{t('nav.market')}</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${marketsOpen ? 'rotate-180' : ''}`} />
              </button>

              {marketsOpen && (
                <div
                  ref={marketsPanelRef}
                  role="menu"
                  className="absolute left-0 mt-2 w-[min(calc(100vw-2rem),60rem)] max-h-[calc(100vh-6rem)] overflow-y-auto rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-900 shadow-xl p-3 z-50"
                >
                  {marketOverview && (
                    <NavLink
                      to={marketOverview.path}
                      end
                      role="menuitem"
                      onClick={() => setMarketsOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-2 px-2.5 py-2 mb-3 text-xs rounded-lg transition-colors ${
                          isActive
                            ? 'bg-[#146EBE]/10 text-[#146EBE] dark:text-sky-300 font-bold'
                            : 'bg-paper-100 dark:bg-ink-800/60 text-ink-800 dark:text-paper-200 hover:bg-paper-200 dark:hover:bg-ink-800'
                        }`
                      }
                    >
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: marketOverview.accentColor }} />
                      <span className="font-semibold">
                        {lang === 'zh' ? marketOverview.titleZh : isEn ? marketOverview.titleEn : marketOverview.titleVi}
                      </span>
                    </NavLink>
                  )}
                  <div className="grid grid-cols-4 gap-x-3">
                    {getMarketMenuGroups().map((group) => (
                      <div key={group.id} role="group" aria-labelledby={`market-group-${group.id}`} className="min-w-0">
                        <p
                          id={`market-group-${group.id}`}
                          className="px-2.5 pb-1.5 mb-1 border-b border-paper-200 dark:border-ink-800 text-[10.5px] font-bold uppercase tracking-wide text-ink-500 dark:text-ink-400"
                        >
                          {lang === 'zh' ? group.titleZh : isEn ? group.titleEn : group.titleVi}
                        </p>
                        {group.items.map((item) => (
                          <NavLink
                            key={item.type}
                            to={item.path}
                            role="menuitem"
                            onClick={() => setMarketsOpen(false)}
                            className={({ isActive }) =>
                              `flex items-start gap-2 px-2.5 py-1.5 text-xs leading-snug rounded-lg transition-colors ${
                                isActive
                                  ? 'bg-[#146EBE]/10 text-[#146EBE] dark:text-sky-300 font-bold'
                                  : 'text-ink-800 dark:text-paper-200 hover:bg-paper-100 dark:hover:bg-ink-800'
                              }`
                            }
                          >
                            <span className="mt-[5px] w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: item.accentColor }} />
                            <span className="font-semibold">
                              {lang === 'zh' ? item.titleZh : isEn ? item.titleEn : item.titleVi}
                            </span>
                          </NavLink>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Dropdown Sàn công nghệ */}
            <div ref={techRef} className="relative">
              <button
                type="button"
                onClick={() => setTechOpen((v) => !v)}
                aria-expanded={techOpen}
                aria-haspopup="menu"
                className={`whitespace-nowrap text-xs font-medium px-2 py-1.5 rounded-lg transition-colors inline-flex items-center gap-1 ${
                  isTechActive
                    ? 'bg-[#146EBE]/10 text-[#146EBE] dark:bg-sky-500/15 dark:text-sky-300 font-semibold'
                    : 'text-ink-700 hover:text-ink-950 dark:text-ink-400 dark:hover:text-paper-100'
                }`}
              >
                <span>{t('nav.techMall')}</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${techOpen ? 'rotate-180' : ''}`} />
              </button>

              {techOpen && (
                <div
                  role="menu"
                  className="absolute left-0 mt-2 w-72 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-900 shadow-xl py-1.5 z-50"
                >
                  {[
                    {
                      to: '/san-cong-nghe/',
                      label: tx({ vi: "Toàn cảnh Sàn Công nghệ", en: "All Tech Mall Showcase", zh: "全景科技商城" }),
                      color: '#146EBE',
                      end: true,
                    },
                    {
                      to: '/san-cong-nghe/?phan-khu=phan-cung',
                      label: tx({ vi: "Phần cứng Thương mại (Flycam, Robot, 3D...)", en: "Commercial Hardware (Drone, Robot, 3D...)", zh: "商业硬件（无人机、机器人、3D打印...）" }),
                      color: '#0284C7',
                      end: false,
                    },
                    {
                      to: '/san-cong-nghe/?phan-khu=giai-phap',
                      label: tx({ vi: "Công nghệ Giải pháp (DLT, Lượng tử, Zero Trust)", en: "Enterprise Solutions (DLT, Quantum, Zero Trust)", zh: "企业解决方案（DLT、量子计算、零信任）" }),
                      color: '#0F766E',
                      end: false,
                    },
                  ].map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      className="flex items-center gap-2.5 px-3.5 py-2 text-xs text-ink-800 dark:text-paper-200 hover:bg-paper-100 dark:hover:bg-ink-800 transition-colors"
                    >
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                      <span className="font-semibold">{item.label}</span>
                    </NavLink>
                  ))}
                </div>
              )}
            </div>

            {/* Top-level Link: Sàn AI Skills */}
            <NavLink
              to="/ai-skills/"
              className={({ isActive }) =>
                `whitespace-nowrap text-xs font-medium px-2 py-1.5 rounded-lg transition-colors inline-flex items-center gap-1 ${
                  isActive
                    ? 'bg-[#146EBE]/10 text-[#146EBE] dark:bg-sky-500/15 dark:text-sky-300 font-semibold'
                    : 'text-ink-700 hover:text-ink-950 dark:text-ink-400 dark:hover:text-paper-100'
                }`
              }
            >
              <span>{t('nav.aiSkills')}</span>
            </NavLink>

            {/* Dropdown Thư viện & Tài nguyên */}
            <div ref={libraryRef} className="relative">
              <button
                type="button"
                onClick={() => setLibraryOpen((v) => !v)}
                aria-expanded={libraryOpen}
                aria-haspopup="menu"
                className={`whitespace-nowrap text-xs font-medium px-2 py-1.5 rounded-lg transition-colors inline-flex items-center gap-1 ${
                  isLibraryActive
                    ? 'bg-[#146EBE]/10 text-[#146EBE] dark:bg-sky-500/15 dark:text-sky-300 font-semibold'
                    : 'text-ink-700 hover:text-ink-950 dark:text-ink-400 dark:hover:text-paper-100'
                }`}
              >
                <span>{t('nav.library')}</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${libraryOpen ? 'rotate-180' : ''}`} />
              </button>

              {libraryOpen && (
                <div
                  role="menu"
                  className="absolute left-0 mt-2 w-64 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-900 shadow-xl py-1.5 z-50"
                >
                  {[
                    { to: '/thu-vien-sach/', label: tx({ vi: "Thư viện Sách & Tài liệu", en: "Digital Book Library", zh: "数字图书库" }), color: '#146EBE', external: false },
                    { to: '/nguon-hoc-lieu-mo/', label: tx({ vi: "Nguồn Học liệu Mở", en: "Open Educational Resources", zh: "开放教育资源" }), color: '#0EA5E9', external: false },
                    { to: 'https://vnresearch-dictionary.vercel.app/data', label: tx({ vi: "Kho dữ liệu mở", en: "Open Data Repository", zh: "开放数据仓库" }), color: '#6366F1', external: true },
                    { to: 'https://vnresearch-dictionary.vercel.app/', label: tx({ vi: "Nghiên cứu khoa học", en: "Scientific Research", zh: "科学研究" }), color: '#8B5CF6', external: true },
                    { to: 'https://staging-store.vneconomics.com/lms', label: tx({ vi: "Khóa học mở", en: "Open Courses", zh: "开放课程" }), color: '#EC4899', external: true },
                    { to: '/tu-sach-cong-cong/', label: tx({ vi: "Tủ sách Công cộng (NFT)", en: "Public NFT Bookshelf", zh: "公共 NFT 书架" }), color: '#F59E0B', external: false },
                    { to: '/tu-sach-cua-toi/', label: tx({ vi: "Tủ sách Cá nhân", en: "Personal Bookshelf", zh: "个人书架" }), color: '#10B981', external: false },
                  ].map((item) =>
                    item.external ? (
                      <a
                        key={item.to}
                        href={item.to}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setLibraryOpen(false)}
                        className="flex items-center gap-2.5 px-3.5 py-2 text-xs transition-colors text-ink-800 dark:text-paper-200 hover:bg-paper-100 dark:hover:bg-ink-800"
                      >
                        <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                        <span className="font-semibold flex-1">{item.label}</span>
                        <ExternalLink className="w-3 h-3 text-ink-400 shrink-0" aria-hidden="true" />
                      </a>
                    ) : (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        className={({ isActive }) =>
                          `flex items-center gap-2.5 px-3.5 py-2 text-xs transition-colors ${
                            isActive
                              ? 'bg-[#146EBE]/10 text-[#146EBE] dark:text-sky-300 font-bold'
                              : 'text-ink-800 dark:text-paper-200 hover:bg-paper-100 dark:hover:bg-ink-800'
                          }`
                        }
                      >
                        <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                        <span className="font-semibold">{item.label}</span>
                      </NavLink>
                    ),
                  )}
                </div>
              )}
            </div>

            {/* Dropdown Học viện & Luyện tập */}
            <div ref={academyRef} className="relative">
              <button
                type="button"
                onClick={() => setAcademyOpen((v) => !v)}
                aria-expanded={academyOpen}
                aria-haspopup="menu"
                className={`whitespace-nowrap text-xs font-medium px-2 py-1.5 rounded-lg transition-colors inline-flex items-center gap-1 ${
                  isAcademyActive
                    ? 'bg-[#146EBE]/10 text-[#146EBE] dark:bg-sky-500/15 dark:text-sky-300 font-semibold'
                    : 'text-ink-700 hover:text-ink-950 dark:text-ink-400 dark:hover:text-paper-100'
                }`}
              >
                <span>{t('nav.academy')}</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${academyOpen ? 'rotate-180' : ''}`} />
              </button>

              {academyOpen && (
                <div
                  role="menu"
                  className="absolute left-0 mt-2 w-72 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-900 shadow-xl py-1.5 z-50"
                >
                  {[
                    { to: '/hoc-vien/', label: tx({ vi: "Khóa học Kinh tế số", en: "Digital Economy Courses", zh: "数字经济课程" }), color: '#0EA5E9' },
                    { to: '/danh-gia-nang-luc-so/', label: tx({ vi: "Đánh giá Năng lực số (TT 02/2025)", en: "Digital Competence Assessment", zh: "数字能力自评（02/2025通告）" }), color: '#7C3AED' },
                    { to: '/luyen-tap/', label: t('nav.practice'), color: '#F59E0B' },
                    { to: '/tu-dien/', label: t('nav.glossary'), color: '#0D9488' },
                  ].map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 px-3.5 py-2 text-xs transition-colors ${
                          isActive
                            ? 'bg-[#146EBE]/10 text-[#146EBE] dark:text-sky-300 font-bold'
                            : 'text-ink-800 dark:text-paper-200 hover:bg-paper-100 dark:hover:bg-ink-800'
                        }`
                      }
                    >
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                      <span className="font-semibold">{item.label}</span>
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
            {/* Dropdown Mô phỏng & NFT (giống menu Chuyên mục) */}
            <div ref={simRef} className="relative">
              <button
                type="button"
                onClick={() => setSimOpen((v) => !v)}
                aria-expanded={simOpen}
                aria-haspopup="menu"
                className={`whitespace-nowrap text-xs font-medium px-2 py-1.5 rounded-lg transition-colors inline-flex items-center gap-1 ${
                  isSimActive
                    ? 'bg-[#146EBE]/10 text-[#146EBE] dark:bg-sky-500/15 dark:text-sky-300 font-semibold'
                    : 'text-ink-700 hover:text-ink-950 dark:text-ink-400 dark:hover:text-paper-100'
                }`}
              >
                <span>{t('nav.simNft')}</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${simOpen ? 'rotate-180' : ''}`} />
              </button>

              {simOpen && (
                <div
                  ref={simPanelRef}
                  role="menu"
                  className="absolute right-0 mt-2 w-[min(calc(100vw-2rem),38rem)] xl:w-[min(calc(100vw-2rem),60rem)] max-h-[calc(100vh-6rem)] overflow-y-auto rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-900 shadow-xl p-3 z-50"
                >
                  <div className="grid grid-cols-2 xl:grid-cols-4 gap-x-3 gap-y-4">
                    {simColumns.map((column) => (
                      <div key={column[0].id} className="min-w-0 space-y-4">
                        {column.map((group) => (
                          <div key={group.id} role="group" aria-labelledby={`sim-group-${group.id}`} className="min-w-0">
                            <p
                              id={`sim-group-${group.id}`}
                              className="px-2.5 pb-1.5 mb-1 border-b border-paper-200 dark:border-ink-800 text-[10.5px] font-bold uppercase tracking-wide text-ink-500 dark:text-ink-400"
                            >
                              {lang === 'zh' ? group.titleZh : isEn ? group.titleEn : group.titleVi}
                            </p>
                            {group.items.map((item) => (
                              <NavLink
                                key={item.slug}
                                to={item.to}
                                role="menuitem"
                                onClick={() => setSimOpen(false)}
                                className={({ isActive }) =>
                                  `flex items-start gap-2 px-2.5 py-1.5 text-xs leading-snug rounded-lg transition-colors ${
                                    isActive
                                      ? 'bg-[#146EBE]/10 text-[#146EBE] dark:text-sky-300 font-bold'
                                      : 'text-ink-800 dark:text-paper-200 hover:bg-paper-100 dark:hover:bg-ink-800'
                                  }`
                                }
                              >
                                <span
                                  className="mt-[5px] w-2 h-2 rounded-full shrink-0"
                                  style={{ backgroundColor: item.accentColor }}
                                />
                                <span className="font-semibold">
                                  {lang === 'zh' ? item.titleZh : isEn ? item.titleEn : item.titleVi}
                                </span>
                              </NavLink>
                            ))}
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </nav>

          <div className="flex items-center gap-1.5 shrink-0 xl:pl-3 xl:border-l xl:border-paper-200 dark:xl:border-ink-800">
            <Link
              to="/ai-lab/"
              title={
                hasAiKey
                  ? tx({ vi: "Đã kết nối Trợ lý AI cá nhân", en: "Personal AI Assistant connected", zh: "已连接个人 AI 助手" })
                  : tx({ vi: "Kết nối Trợ lý AI cá nhân miễn phí (Gemini / OpenAI)", en: "Connect your free personal AI Assistant (Gemini / OpenAI)", zh: "连接免费个人 AI 助手 (Gemini / OpenAI)" })
              }
              className={`hidden sm:inline-flex items-center gap-1.5 p-1.5 sm:px-2 sm:py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap ${
                hasAiKey
                  ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 hover:border-emerald-500'
                  : 'border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-900 text-ink-800 dark:text-paper-200 hover:border-editorial-teal'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-editorial-teal dark:text-emerald-400" />
              <span className="hidden 2xl:inline">{t('nav.aiKey')}</span>
              <span
                className={`hidden sm:inline-block w-2 h-2 rounded-full ${
                  hasAiKey ? 'bg-emerald-500 ring-2 ring-emerald-500/25' : 'bg-ink-400/50'
                }`}
                title={hasAiKey ? (tx({ vi: "Đã kết nối Key cá nhân", en: "Personal Key connected", zh: "已连接个人密钥" })) : tx({ vi: "Chưa nhập Key", en: "No Key set", zh: "未设置密钥" })}
              />
            </Link>

            <Link
              to="/web3-hub/"
              title={walletTooltip}
              className={`hidden sm:inline-flex items-center gap-1.5 p-1.5 sm:px-2 sm:py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap ${
                walletMainnetDanger
                  ? 'border-red-500/60 bg-red-500/10 text-red-700 dark:text-red-300 hover:border-red-500'
                  : walletConnected
                    ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 hover:border-emerald-500'
                    : 'border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-900 text-ink-800 dark:text-paper-200 hover:border-editorial-navy'
              }`}
            >
              <Wallet
                className={`w-3.5 h-3.5 ${
                  walletMainnetDanger
                    ? 'text-red-600 dark:text-red-400'
                    : walletConnected
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-editorial-navy dark:text-sky-400'
                }`}
              />
              <span className={`hidden 2xl:inline ${walletConnected ? 'font-mono text-[11px] font-semibold' : ''}`}>
                {walletMainnetDanger ? 'Mainnet!' : walletShortLabel}
              </span>
              <span
                className={`hidden sm:inline-block w-2 h-2 rounded-full ${
                  walletMainnetDanger
                    ? 'bg-red-500 ring-2 ring-red-500/25'
                    : walletConnected
                      ? 'bg-emerald-500 ring-2 ring-emerald-500/25'
                      : 'bg-ink-400/50'
                }`}
              />
            </Link>

            <Link
              to="/learn-and-earn/"
              title={tx({ vi: "VNE Points & VNE Mô phỏng", en: "VNE Points & VNE Economy Sim", zh: "VNE 积分与 VNE 模拟交易中心" })}
              className="inline-flex items-center gap-1 h-8 sm:h-auto px-2 sm:px-2.5 sm:py-1.5 rounded-lg bg-[#146EBE] hover:bg-[#0f5ba0] text-white text-xs font-bold sm:font-semibold transition-colors shadow-sm sm:shadow-xs whitespace-nowrap"
            >
              <Coins className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span className="tabular-nums">{points} VNE</span>
            </Link>

            {(() => {
              const handle = profile ? getCurrentUserPublicHandle() : '';
              const publicCfg = handle ? getPublicProfile(handle) : null;
              const profilePath = profile ? getPublicProfilePath(handle) : '/user/';
              const isProfileActive = location.pathname.startsWith('/user');
              const shortName = profile
                ? cleanDisplayName(publicCfg?.display_name || profile.displayName).split(' ').slice(-1)[0]
                : t('nav.account');
              return (
                <Link
                  to={profilePath}
                  data-profile-tick={profileTick}
                  title={profile ? `${cleanDisplayName(publicCfg?.display_name || profile.displayName)} (/user/${handle})` : t('nav.account')}
                  className={`inline-flex items-center justify-center gap-1.5 w-8 h-8 sm:w-auto sm:h-auto sm:p-1.5 2xl:px-2.5 rounded-lg border text-xs font-medium transition-colors shrink-0 ${
                    isProfileActive
                      ? 'border-[#146EBE] bg-[#146EBE]/10 text-[#146EBE] dark:text-sky-300 font-bold'
                      : 'border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-900 text-ink-800 dark:text-paper-200 hover:border-[#146EBE]'
                  }`}
                >
                  {publicCfg?.avatar_url ? (
                    <img
                      src={publicCfg.avatar_url}
                      alt={shortName}
                      className="w-6 h-6 sm:w-4 sm:h-4 rounded-full object-cover shrink-0"
                    />
                  ) : (
                    <User className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-[#146EBE] shrink-0" />
                  )}
                  <span className="hidden 2xl:inline max-w-[90px] truncate">{shortName}</span>
                </Link>
              );
            })()}

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={tx({ vi: "Chuyển giao diện Sáng / Tối", en: "Toggle Light / Dark theme", zh: "切换浅色 / 深色主题" })}
              className="hidden sm:inline-flex p-2 rounded-lg border border-paper-300 dark:border-ink-700 text-ink-700 dark:text-paper-200 hover:bg-paper-200 dark:hover:bg-ink-800 transition-colors"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>

            {/* Mobile: nút menu nằm cuối hàng, bên phải ảnh đại diện */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label={tx({ vi: "Mở menu", en: "Open menu", zh: "打开菜单" })}
              aria-expanded={mobileMenuOpen}
              className="xl:hidden inline-flex items-center justify-center w-8 h-8 rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-900 text-ink-800 dark:text-paper-200 shadow-xs shrink-0"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>
        </div>

      </header>

      <MobileMenuDrawer
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        socialLinks={SOCIAL_LINKS}
        points={points}
        hasAiKey={hasAiKey}
        walletConnected={walletConnected}
        walletMainnetDanger={walletMainnetDanger}
        walletLabel={walletShortLabel}
        profilePath={profile ? getPublicProfilePath(getCurrentUserPublicHandle()) : '/user/'}
      />

      {commandPaletteOpen && (
        <Suspense fallback={null}>
          <CommandPalette
            open={commandPaletteOpen}
            onClose={() => setCommandPaletteOpen(false)}
          />
        </Suspense>
      )}
    </>
  );
};
