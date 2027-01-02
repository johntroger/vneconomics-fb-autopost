import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, Coins, ExternalLink, Moon, Sparkles, Sun, User, Wallet, X } from 'lucide-react';
import { useTheme } from '../context/ThemeContext.tsx';
import { FEATURED_KNOWLEDGE_LINKS, getLocalizedPillar, NEWS_MENU_LINKS, TOPIC_MENU_COLUMN_TITLES, TOPIC_PILLARS } from '../config/pillars.ts';
import { useTranslation } from '../i18n/index.ts';
import { MARKET_MENU_ITEMS, getMarketMenuGroups, type MarketMenuItem } from '../../features/market/marketPages.ts';
import { getSimMenuGroups } from '../../features/sim/simLabsService.ts';
import { tx } from '../i18n/i18nService.ts';

interface SocialLink {
  name: string;
  href: string;
  bg: string;
  path: string;
}

interface MobileMenuDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  socialLinks: SocialLink[];
  points: number;
  hasAiKey?: boolean;
  walletConnected?: boolean;
  walletMainnetDanger?: boolean;
  walletLabel?: string;
  profilePath?: string;
}

interface DrawerLink {
  to: string;
  label: string;
  color: string;
  end?: boolean;
  section?: string;
  external?: boolean;
}

interface DrawerGroup {
  id: string;
  label: string;
  links: DrawerLink[];
}

export const MobileMenuDrawer: React.FC<MobileMenuDrawerProps> = ({
  isOpen,
  onClose,
  socialLinks,
  points,
  hasAiKey = false,
  walletConnected = false,
  walletMainnetDanger = false,
  walletLabel,
  profilePath = '/user/',
}) => {
  const { lang, isEn, t } = useTranslation();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const [openGroup, setOpenGroup] = useState<string | null>(null);

  useEffect(() => {
    onClose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const pickLang = (o: { vi: string; en: string; zh: string }) => (lang === 'zh' ? o.zh : isEn ? o.en : o.vi);

  const marketLink = (item: MarketMenuItem, section?: string): DrawerLink => ({
    to: item.path,
    label: lang === 'zh' ? item.titleZh : isEn ? item.titleEn : item.titleVi,
    color: item.accentColor,
    end: item.type === 'overview',
    section,
  });

  const groups: DrawerGroup[] = [
    {
      id: 'topics',
      label: t('nav.topics'),
      links: [
        ...TOPIC_PILLARS.map((p) => ({
          to: `/${p.slug}/`,
          label: getLocalizedPillar(p, lang).name,
          color: p.accentColor,
          section: pickLang(TOPIC_MENU_COLUMN_TITLES.knowledge),
        })),
        ...FEATURED_KNOWLEDGE_LINKS.map((k) => ({
          to: k.to,
          label: pickLang(k),
          color: k.color,
          section: pickLang(TOPIC_MENU_COLUMN_TITLES.knowledge),
        })),
        ...NEWS_MENU_LINKS.map((n) => ({
          to: n.to,
          label: pickLang(n),
          color: n.color,
          section: pickLang(TOPIC_MENU_COLUMN_TITLES.news),
        })),
      ],
    },
    {
      id: 'market',
      label: t('nav.market'),
      links: [
        ...MARKET_MENU_ITEMS.filter((item) => item.type === 'overview').map((item) => marketLink(item)),
        ...getMarketMenuGroups().flatMap((g) =>
          g.items.map((item) => marketLink(item, lang === 'zh' ? g.titleZh : isEn ? g.titleEn : g.titleVi)),
        ),
      ],
    },
    {
      id: 'techMall',
      label: t('nav.techMall'),
      links: [
        { to: '/san-cong-nghe/', label: tx({ vi: "Toàn cảnh Sàn Công nghệ", en: "All Tech Mall Showcase", zh: "全景科技商城" }), color: '#146EBE', end: true },
        { to: '/san-cong-nghe/?phan-khu=phan-cung', label: tx({ vi: "Phần cứng Thương mại", en: "Commercial Hardware", zh: "商业硬件" }), color: '#0284C7' },
        { to: '/san-cong-nghe/?phan-khu=giai-phap', label: tx({ vi: "Công nghệ Giải pháp", en: "Tech Solutions & Infra", zh: "科技解决方案与基础设施" }), color: '#0F766E' },
      ],
    },
    {
      id: 'library',
      label: t('nav.library'),
      links: [
        { to: '/thu-vien-sach/', label: tx({ vi: "Thư viện Sách & Tài liệu", en: "Digital Book Library", zh: "数字图书库" }), color: '#146EBE' },
        { to: '/nguon-hoc-lieu-mo/', label: tx({ vi: "Nguồn Học liệu Mở", en: "Open Educational Resources", zh: "开放教育资源" }), color: '#0EA5E9' },
        { to: 'https://vnresearch-dictionary.vercel.app/data', label: tx({ vi: "Kho dữ liệu mở", en: "Open Data Repository", zh: "开放数据仓库" }), color: '#6366F1', external: true },
        { to: 'https://vnresearch-dictionary.vercel.app/', label: tx({ vi: "Nghiên cứu khoa học", en: "Scientific Research", zh: "科学研究" }), color: '#8B5CF6', external: true },
        { to: 'https://staging-store.vneconomics.com/lms', label: tx({ vi: "Khóa học mở", en: "Open Courses", zh: "开放课程" }), color: '#EC4899', external: true },
        { to: '/tu-sach-cong-cong/', label: tx({ vi: "Tủ sách Công cộng (NFT)", en: "Public NFT Bookshelf", zh: "公共 NFT 书架" }), color: '#F59E0B' },
        { to: '/tu-sach-cua-toi/', label: tx({ vi: "Tủ sách Cá nhân", en: "Personal Bookshelf", zh: "个人书架" }), color: '#10B981' },
      ],
    },
    {
      id: 'academy',
      label: t('nav.academy'),
      links: [
        { to: '/hoc-vien/', label: tx({ vi: "Khóa học Kinh tế số", en: "Digital Economy Courses", zh: "数字经济课程" }), color: '#0EA5E9' },
        { to: '/danh-gia-nang-luc-so/', label: tx({ vi: "Đánh giá Năng lực số (TT 02/2025)", en: "Digital Competence Assessment", zh: "数字能力自评（02/2025通告）" }), color: '#7C3AED' },
        { to: '/luyen-tap/', label: t('nav.practice'), color: '#F59E0B' },
        { to: '/tu-dien/', label: t('nav.glossary'), color: '#0D9488' },
      ],
    },
    {
      id: 'sim',
      label: t('nav.simNft'),
      links: getSimMenuGroups().flatMap((g) =>
        g.items.map((item) => ({
          to: item.to,
          label: lang === 'zh' ? item.titleZh : isEn ? item.titleEn : item.titleVi,
          color: item.accentColor,
          section: lang === 'zh' ? g.titleZh : isEn ? g.titleEn : g.titleVi,
        })),
      ),
    },
  ];

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 pl-4 pr-3 py-2.5 text-[13px] rounded-lg transition-colors ${
      isActive
        ? 'bg-[#146EBE]/10 text-[#146EBE] dark:text-sky-300 font-bold'
        : 'text-ink-800 dark:text-paper-200 active:bg-paper-100 dark:active:bg-ink-800'
    }`;

  return (
    <div className="xl:hidden fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label={tx({ vi: "Menu trang", en: "Site menu", zh: "网站菜单" })}>
      <button
        type="button"
        aria-label={tx({ vi: "Đóng menu", en: "Close menu", zh: "关闭菜单" })}
        onClick={onClose}
        className="absolute inset-0 bg-ink-950/55 backdrop-blur-[2px]"
      />

      <aside className="absolute inset-y-0 right-0 w-[86%] max-w-sm bg-paper-50 dark:bg-ink-950 shadow-2xl flex flex-col">
        <div className="flex items-center justify-between px-4 h-14 border-b border-paper-300 dark:border-ink-800 shrink-0">
          <Link to="/" className="flex items-center gap-2 min-w-0">
            <img
              src="/logo-vneconomics.png"
              alt="Logo VNEconomics"
              className="h-8 w-8 object-contain rounded-lg bg-white p-0.5 border border-paper-300 dark:border-ink-700"
            />
            <span className="font-serif font-bold text-base text-ink-950 dark:text-paper-50 truncate">VNEconomics</span>
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label={tx({ vi: "Đóng menu", en: "Close menu", zh: "关闭菜单" })}
            className="p-2 rounded-lg border border-paper-300 dark:border-ink-700 text-ink-700 dark:text-paper-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-3 py-3 space-y-1">
          <div className="grid grid-cols-2 gap-2 pb-3">
            <Link
              to="/learn-and-earn/"
              className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#146EBE] text-white text-xs font-bold"
            >
              <Coins className="w-4 h-4 text-amber-300" />
              <span className="tabular-nums">{points} VNE</span>
            </Link>
            <Link
              to="/du-bao/"
              className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl border border-[#146EBE]/40 text-[#146EBE] dark:text-sky-300 text-xs font-bold"
            >
              {t('nav.predictions')}
            </Link>
            <Link
              to="/ai-skills/"
              className="col-span-2 flex items-center justify-center gap-1.5 py-2.5 rounded-xl border border-violet-500/40 bg-violet-500/10 text-violet-700 dark:text-violet-300 text-xs font-bold"
            >
              <Sparkles className="w-4 h-4" />
              <span>{t('nav.aiSkills')}</span>
            </Link>
            <Link
              to="/ai-lab/"
              className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl border text-xs font-semibold ${
                hasAiKey
                  ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
                  : 'border-paper-300 dark:border-ink-700 text-ink-800 dark:text-paper-200'
              }`}
            >
              <Sparkles className="w-4 h-4 text-editorial-teal" />
              <span>{t('nav.aiKey')}</span>
              <span className={`w-2 h-2 rounded-full ${hasAiKey ? 'bg-emerald-500' : 'bg-ink-400/50'}`} />
            </Link>
            <Link
              to="/web3-hub/"
              className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl border text-xs font-semibold ${
                walletMainnetDanger
                  ? 'border-red-500/60 bg-red-500/10 text-red-700 dark:text-red-300'
                  : walletConnected
                    ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
                    : 'border-paper-300 dark:border-ink-700 text-ink-800 dark:text-paper-200'
              }`}
            >
              <Wallet className={`w-4 h-4 shrink-0 ${walletConnected ? 'text-emerald-600 dark:text-emerald-400' : 'text-editorial-navy dark:text-sky-400'}`} />
              <span className="truncate">{walletMainnetDanger ? 'Mainnet!' : walletLabel || t('nav.testnetWallet')}</span>
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  walletMainnetDanger ? 'bg-red-500' : walletConnected ? 'bg-emerald-500' : 'bg-ink-400/50'
                }`}
              />
            </Link>
            <Link
              to={profilePath}
              className="flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl border border-[#146EBE]/40 bg-[#146EBE]/5 text-[#146EBE] dark:text-sky-300 text-xs font-bold"
            >
              <User className="w-4 h-4 shrink-0" />
              <span className="truncate">{tx({ vi: 'Trang cá nhân', en: 'My profile', zh: '个人主页' })}</span>
            </Link>
            <button
              type="button"
              onClick={toggleTheme}
              className="flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl border border-paper-300 dark:border-ink-700 text-ink-800 dark:text-paper-200 text-xs font-semibold"
            >
              {theme === 'light' ? <Moon className="w-4 h-4 shrink-0" /> : <Sun className="w-4 h-4 shrink-0" />}
              <span className="truncate">
                {theme === 'light'
                  ? tx({ vi: 'Giao diện tối', en: 'Dark mode', zh: '深色模式' })
                  : tx({ vi: 'Giao diện sáng', en: 'Light mode', zh: '浅色模式' })}
              </span>
            </button>
          </div>

          {groups.map((group) => {
            const expanded = openGroup === group.id;
            return (
              <div key={group.id} className="rounded-xl border border-paper-200 dark:border-ink-800 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenGroup(expanded ? null : group.id)}
                  aria-expanded={expanded}
                  className="w-full flex items-center justify-between px-4 py-3 text-sm font-semibold text-ink-900 dark:text-paper-100 bg-paper-100/60 dark:bg-ink-900/60"
                >
                  <span>{group.label}</span>
                  <ChevronDown className={`w-4 h-4 text-ink-500 transition-transform ${expanded ? 'rotate-180' : ''}`} />
                </button>
                {expanded && (
                  <div className="p-1.5 space-y-0.5">
                    {group.links.map((item, idx) => (
                      <React.Fragment key={item.to}>
                        {item.section && item.section !== group.links[idx - 1]?.section && (
                          <p className={`px-4 pb-1 text-[10.5px] font-bold uppercase tracking-wide text-ink-500 dark:text-ink-400 ${idx === 0 ? 'pt-1.5' : 'pt-3'}`}>
                            {item.section}
                          </p>
                        )}
                        {item.external ? (
                          <a
                            href={item.to}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={onClose}
                            className="flex items-center gap-3 pl-4 pr-3 py-2.5 text-[13px] rounded-lg transition-colors text-ink-800 dark:text-paper-200 active:bg-paper-100 dark:active:bg-ink-800"
                          >
                            <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                            <span className="font-medium flex-1">{item.label}</span>
                            <ExternalLink className="w-3.5 h-3.5 text-ink-400 shrink-0" aria-hidden="true" />
                          </a>
                        ) : (
                          <NavLink to={item.to} end={item.end} className={linkClass}>
                            <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                            <span className="font-medium">{item.label}</span>
                          </NavLink>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="shrink-0 border-t border-paper-300 dark:border-ink-800 px-4 py-3 flex items-center justify-center gap-2">
          {socialLinks.map((soc) => (
            <a
              key={soc.name}
              href={soc.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={soc.name}
              style={{ backgroundColor: soc.bg }}
              className="w-8 h-8 rounded-full flex items-center justify-center text-white"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4" aria-hidden="true">
                <path d={soc.path} />
              </svg>
            </a>
          ))}
        </div>
      </aside>
    </div>
  );
};
