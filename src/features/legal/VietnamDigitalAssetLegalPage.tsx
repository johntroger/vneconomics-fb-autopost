import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Building2,
  Calculator,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  Download,
  ExternalLink,
  FileText,
  Gavel,
  Hash,
  Landmark,
  Layers,
  Scale,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';
import { LeftSidebarShell, type SidebarNavGroup } from '../../core/ui/LeftSidebarShell.tsx';
import { useSEO } from '../../core/seo/useSEO.ts';
import { tx } from '../../core/i18n/i18nService.ts';
import {
  COMPLIANCE_PROFILES,
  estimateDigitalAssetTax,
  LEGAL_ANALYSIS_THEMES,
  LEGAL_DOCUMENTS,
  LEGAL_FAQS,
  LEGAL_LAST_UPDATED,
  LEGAL_LEVEL_META,
  LEGAL_TIMELINE,
  LEGAL_TOPIC_META,
  type LegalDocLevel,
  type LegalTopicTag,
} from './digitalAssetLegalData.ts';
import { LEGAL_KEY_NUMBERS } from './digitalAssetLegalQuantitative.ts';
import {
  LegalKeyNumbersAtlas,
  LegalRiskAndAmlSimulator,
  TaxStrategyCrossoverSimulator,
  VaspLicenseSimulator,
} from './LegalInteractiveSimulators.tsx';
import { CitationBadge, VbplDownloadLink } from './LegalCitationLinks.tsx';
import { PersonalLegalView } from './PersonalLegalView.tsx';
import { OrganizationLegalView } from './OrganizationLegalView.tsx';
import {
  computeTransitionCountdown,
  PersonalTransitionGuideView,
} from './PersonalTransitionGuideView.tsx';
import { resolvePrimaryVbpl, VBPL_FILES } from './vbplRegistry.ts';

type LegalSectionKey =
  | 'overview'
  | 'personal'
  | 'transition'
  | 'organization'
  | 'numbers'
  | 'documents'
  | 'analysis'
  | 'tax'
  | 'compliance'
  | 'timeline';

interface SectionMeta {
  key: LegalSectionKey;
  slug: string;
  path: string;
  group: 'persona' | 'tools' | 'corpus';
  titleVi: string;
  titleEn: string;
  titleZh: string;
  accentColor: string;
}

const LEGAL_SECTIONS: SectionMeta[] = [
  {
    key: 'overview',
    slug: '',
    path: '/phap-ly-tai-san-so/',
    group: 'persona',
    titleVi: 'Tổng quan Khung Pháp lý',
    titleEn: 'Legal Framework Overview',
    titleZh: '法律框架总览',
    accentColor: '#B91C1C',
  },
  {
    key: 'personal',
    slug: 'ca-nhan',
    path: '/phap-ly-tai-san-so/ca-nhan/',
    group: 'persona',
    titleVi: 'Dành cho Cá nhân',
    titleEn: 'For Individuals',
    titleZh: '个人投资者专栏',
    accentColor: '#0284C7',
  },
  {
    key: 'transition',
    slug: 'lo-trinh-chuyen-doi-ca-nhan',
    path: '/phap-ly-tai-san-so/lo-trinh-chuyen-doi-ca-nhan/',
    group: 'persona',
    titleVi: 'Cá nhân: Trước & Sau 24/06/2027',
    titleEn: 'Individuals: Before & After Jun 24, 2027',
    titleZh: '个人过渡期：2027年6月24日前后对比',
    accentColor: '#D97706',
  },
  {
    key: 'organization',
    slug: 'to-chuc',
    path: '/phap-ly-tai-san-so/to-chuc/',
    group: 'persona',
    titleVi: 'Dành cho Tổ chức & Doanh nghiệp',
    titleEn: 'For Organizations & VASPs',
    titleZh: '机构与企业专栏',
    accentColor: '#0F766E',
  },
  {
    key: 'numbers',
    slug: 'con-so-mo-phong',
    path: '/phap-ly-tai-san-so/con-so-mo-phong/',
    group: 'tools',
    titleVi: 'Con số Pháp lý & Mô phỏng Định lượng',
    titleEn: 'Key Numbers & Quantitative Simulators',
    titleZh: '核心法定数字与定量模拟器',
    accentColor: '#1D4ED8',
  },
  {
    key: 'tax',
    slug: 'thue-ke-toan',
    path: '/phap-ly-tai-san-so/thue-ke-toan/',
    group: 'tools',
    titleVi: 'Thuế, Kế toán & Công cụ Ước tính',
    titleEn: 'Tax, Accounting & Estimator',
    titleZh: '税务、会计与税额测算',
    accentColor: '#7C3AED',
  },
  {
    key: 'compliance',
    slug: 'che-tai-tuan-thu',
    path: '/phap-ly-tai-san-so/che-tai-tuan-thu/',
    group: 'tools',
    titleVi: 'Chế tài & Ma trận Tuân thủ',
    titleEn: 'Sanctions & Compliance Matrix',
    titleZh: '处罚与合规矩阵',
    accentColor: '#DC2626',
  },
  {
    key: 'documents',
    slug: 'he-thong-van-ban',
    path: '/phap-ly-tai-san-so/he-thong-van-ban/',
    group: 'corpus',
    titleVi: 'Hệ thống Luật, Nghị định & Thông tư',
    titleEn: 'Laws, Decrees & Circulars',
    titleZh: '法律、法令与通告库',
    accentColor: '#1D4ED8',
  },
  {
    key: 'analysis',
    slug: 'phan-tich-chuyen-sau',
    path: '/phap-ly-tai-san-so/phan-tich-chuyen-sau/',
    group: 'corpus',
    titleVi: '6 Chuyên đề Phân tích Chuyên sâu',
    titleEn: '6 Deep-Dive Legal Analyses',
    titleZh: '六大深度法律解析',
    accentColor: '#0F766E',
  },
  {
    key: 'timeline',
    slug: 'lo-trinh-phap-ly',
    path: '/phap-ly-tai-san-so/lo-trinh-phap-ly/',
    group: 'corpus',
    titleVi: 'Lộ trình Lập pháp & Hỏi đáp (FAQ)',
    titleEn: 'Legislative Timeline & FAQ',
    titleZh: '立法时间线与常见问答',
    accentColor: '#D97706',
  },
];

function resolveSectionFromPath(pathname: string): LegalSectionKey {
  const clean = pathname.replace(/^\/(en|zh)(?=\/|$)/, '').replace(/\/+$/, '');
  const parts = clean.split('/').filter(Boolean);
  const sub = parts[1] || '';
  const match = LEGAL_SECTIONS.find((s) => s.slug === sub);
  return match ? match.key : 'overview';
}

function formatVnd(amount: number): string {
  return `${Math.round(amount).toLocaleString('vi-VN')} đ`;
}

export const VietnamDigitalAssetLegalPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const activeSection = resolveSectionFromPath(location.pathname);
  const currentMeta = LEGAL_SECTIONS.find((s) => s.key === activeSection) ?? LEGAL_SECTIONS[0];

  // Bộ lọc kho văn bản
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLevel, setSelectedLevel] = useState<LegalDocLevel | 'all'>('all');
  const [selectedTopic, setSelectedTopic] = useState<LegalTopicTag | 'all'>('all');
  const [selectedAudience, setSelectedAudience] = useState<'all' | 'individual' | 'organization'>('all');
  const [expandedDocId, setExpandedDocId] = useState<string>(LEGAL_DOCUMENTS[0].id);

  // Tab phòng mô phỏng định lượng (/con-so-mo-phong/)
  const [activeSimTab, setActiveSimTab] = useState<'atlas' | 'vasp' | 'tax' | 'sanctions' | 'all'>('atlas');

  // Tự động cuộn lên đầu trang khi chuyển phân khu
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [location.pathname]);

  const countdown = useMemo(() => computeTransitionCountdown(new Date()), []);

  // Chuyên đề phân tích đang chọn
  const [activeThemeId, setActiveThemeId] = useState<string>(LEGAL_ANALYSIS_THEMES[0].id);

  // Đối tượng tuân thủ đang chọn
  const [activeProfileId, setActiveProfileId] = useState<string>(COMPLIANCE_PROFILES[0].id);

  // FAQ đang mở
  const [openFaqId, setOpenFaqId] = useState<string>(LEGAL_FAQS[0].id);

  // Công cụ ước tính thuế (Thông tư 32/2026/TT-BTC)
  const [investorType, setInvestorType] = useState<'retail_vn' | 'enterprise_vn' | 'foreign_org'>('retail_vn');
  const [sellValueM, setSellValueM] = useState<number>(500); // triệu VNĐ
  const [buyCostM, setBuyCostM] = useState<number>(400); // triệu VNĐ
  const [feeM, setFeeM] = useState<number>(2); // triệu VNĐ
  const [tradesCount, setTradesCount] = useState<number>(5);

  const filteredDocuments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return LEGAL_DOCUMENTS.filter((doc) => {
      if (selectedLevel !== 'all' && doc.level !== selectedLevel) return false;
      if (selectedTopic !== 'all' && !doc.topics.includes(selectedTopic)) return false;
      if (selectedAudience !== 'all') {
        const vbpl = resolvePrimaryVbpl(doc.code);
        const aud = vbpl?.audience ?? 'both';
        if (selectedAudience === 'individual' && aud === 'organization') return false;
        if (selectedAudience === 'organization' && aud === 'individual') return false;
      }
      if (!q) return true;
      const haystack = [
        doc.code,
        doc.shortTitle,
        doc.fullTitle,
        doc.issuer,
        doc.summary,
        ...doc.keyArticles,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [searchQuery, selectedLevel, selectedTopic, selectedAudience]);

  const taxResult = useMemo(
    () =>
      estimateDigitalAssetTax({
        investorType,
        sellValueVnd: sellValueM * 1_000_000,
        buyCostVnd: buyCostM * 1_000_000,
        feeVnd: feeM * 1_000_000,
        tradesCount,
      }),
    [investorType, sellValueM, buyCostM, feeM, tradesCount],
  );

  const activeTheme =
    LEGAL_ANALYSIS_THEMES.find((t) => t.id === activeThemeId) ?? LEGAL_ANALYSIS_THEMES[0];
  const activeProfile =
    COMPLIANCE_PROFILES.find((p) => p.id === activeProfileId) ?? COMPLIANCE_PROFILES[0];

  const jsonLd = useMemo(
    () => [
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: 'Pháp lý Tài sản số Việt Nam — Luật, Nghị định, Thông tư & Phân tích Chuyên sâu',
        description:
          'Chuyên mục tập hợp hệ thống văn bản pháp lý và phân tích chuyên sâu về tài sản số, tài sản mã hóa tại Việt Nam: Luật 71/2025/QH15, Nghị quyết 05/2025/NQ-CP, Thông tư 15 & 32/2026/TT-BTC, Nghị định 284/2026/NĐ-CP.',
        url: `https://vneconomics.com${currentMeta.path}`,
        inLanguage: 'vi',
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: LEGAL_FAQS.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      },
    ],
    [currentMeta.path],
  );

  useSEO({
    title: `${currentMeta.titleVi} | Pháp lý Tài sản số VN — VNEconomics`,
    description:
      'Chuyên mục tổng hợp đầy đủ Luật Công nghiệp công nghệ số 71/2025/QH15, Nghị quyết 05/2025/NQ-CP, Thông tư thuế 32/2026/TT-BTC, Thông tư kế toán 15/2026/TT-BTC, Nghị định xử phạt 284/2026/NĐ-CP và phân tích pháp lý chuyên sâu tại Việt Nam.',
    canonicalPath: currentMeta.path,
    jsonLd,
  });

  const mapSidebarItem = (sec: SectionMeta) => ({
    id: sec.key,
    to: sec.path,
    title: tx({ vi: sec.titleVi, en: sec.titleEn, zh: sec.titleZh }),
    accentColor: sec.accentColor,
    active: sec.key === activeSection,
    count:
      sec.key === 'numbers'
        ? LEGAL_KEY_NUMBERS.length
        : sec.key === 'documents'
          ? LEGAL_DOCUMENTS.length
          : sec.key === 'analysis'
            ? LEGAL_ANALYSIS_THEMES.length
            : sec.key === 'timeline'
              ? LEGAL_TIMELINE.length
              : undefined,
  });

  const sidebarGroups: SidebarNavGroup[] = [
    {
      label: tx({ vi: '1. Theo Đối tượng', en: '1. By Audience', zh: '1. 按受众划分' }),
      items: LEGAL_SECTIONS.filter((s) => s.group === 'persona').map(mapSidebarItem),
    },
    {
      label: tx({ vi: '2. Số liệu & Mô phỏng', en: '2. Numbers & Simulators', zh: '2. 数据与模拟器' }),
      items: LEGAL_SECTIONS.filter((s) => s.group === 'tools').map(mapSidebarItem),
    },
    {
      label: tx({ vi: '3. Văn bản Gốc & Phân tích', en: '3. Corpus & Analysis', zh: '3. 法规库与深度分析' }),
      items: LEGAL_SECTIONS.filter((s) => s.group === 'corpus').map(mapSidebarItem),
    },
    {
      label: tx({ vi: 'Liên kết Hệ sinh thái', en: 'Ecosystem Links', zh: '生态关联' }),
      items: [
        {
          id: 'link-news-crypto',
          to: '/tin-tai-san-so/',
          title: tx({ vi: 'Bản tin Tài sản số', en: 'Digital Asset News', zh: '数字资产快讯' }),
          accentColor: '#0284C7',
        },
        {
          id: 'link-pillar-blockchain',
          to: '/blockchain-tai-san-so/',
          title: tx({ vi: 'Blockchain & Tài sản số', en: 'Blockchain & Digital Assets', zh: '区块链与数字资产' }),
          accentColor: '#1D4ED8',
        },
        {
          id: 'link-market-crypto',
          to: '/gia-crypto/',
          title: tx({ vi: 'Dữ liệu Thị trường Crypto', en: 'Crypto Market Data', zh: '加密市场数据' }),
          accentColor: '#0F766E',
        },
        {
          id: 'link-web3-hub',
          to: '/web3-hub/',
          title: tx({ vi: 'Web3 Hub & Thực hành', en: 'Web3 Hub & Practice', zh: 'Web3 实践中心' }),
          accentColor: '#7C3AED',
        },
      ],
    },
  ];

  const topBanner = (
    <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-gradient-to-br from-paper-50 via-paper-100/70 to-red-50/40 dark:from-ink-900 dark:via-ink-900 dark:to-red-950/20 p-5 sm:p-7 shadow-xs">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div className="space-y-2.5 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-red-700/10 text-red-800 dark:bg-red-500/20 dark:text-red-300 border border-red-700/20">
              <Scale className="w-3.5 h-3.5" />
              {tx({
                vi: 'Chuyên mục Pháp lý Chuyên sâu • Việt Nam',
                en: 'Vietnam Legal Intelligence Hub',
                zh: '越南深度法律专栏',
              })}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-paper-200/80 dark:bg-ink-800 text-ink-700 dark:text-paper-300">
              <Clock className="w-3 h-3" />
              {tx({
                vi: `Cập nhật văn bản đến ${LEGAL_LAST_UPDATED}`,
                en: `Legal corpus updated ${LEGAL_LAST_UPDATED}`,
                zh: `法规更新至 ${LEGAL_LAST_UPDATED}`,
              })}
            </span>
          </div>

          <h1 className="font-serif font-bold text-2xl sm:text-3xl lg:text-4xl text-ink-950 dark:text-paper-50 tracking-tight leading-tight">
            {tx({
              vi: 'Pháp lý Tài sản số Việt Nam',
              en: 'Vietnam Digital Asset Legal Framework',
              zh: '越南数字资产法律与监管框架',
            })}
          </h1>

          <p className="text-sm sm:text-[15px] text-ink-700 dark:text-ink-300 leading-relaxed">
            {tx({
              vi: 'Hệ thống hóa toàn diện Luật Công nghiệp công nghệ số 71/2025/QH15, Nghị quyết thí điểm 05/2025/NQ-CP, Thông tư Thuế 32/2026 & Kế toán 15/2026/TT-BTC, Nghị định xử phạt 284/2026/NĐ-CP và phân tích chuyên sâu cơ chế tuân thủ tại Việt Nam.',
              en: 'Comprehensive repository and in-depth legal analysis of Vietnam’s digital asset laws, government pilot resolutions, Ministry of Finance tax & accounting circulars, AML rules, and administrative sanctions.',
              zh: '全面梳理越南《数字技术产业法》、加密资产试点决议、财政部税务与会计通告、反洗钱规范与行政处罚法令，提供深度法律分析。',
            })}
          </p>
        </div>

        {/* 4 chỉ số khung pháp lý */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4 gap-2.5 shrink-0">
          {[
            { label: 'Văn bản gốc tải về', value: `${VBPL_FILES.length}`, sub: '+ 6 Bộ biểu mẫu' },
            { label: 'Thuế TNCN / bán', value: '0,1%', sub: 'Miễn GTGT (TT 32)' },
            { label: 'Vốn sàn thí điểm', value: '10.000 tỷ', sub: 'Tối đa 05 VASP' },
            { label: 'Phạt ngoài sàn', value: '30–100tr', sub: 'NĐ 284/2026/NĐ-CP' },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-paper-300/90 dark:border-ink-700 bg-white/85 dark:bg-ink-950/70 px-3 py-2.5 min-w-[118px]"
            >
              <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-500 dark:text-ink-400">
                {stat.label}
              </div>
              <div className="font-serif font-bold text-lg text-ink-950 dark:text-paper-50 leading-tight mt-0.5 tabular-nums">
                {stat.value}
              </div>
              <div className="text-[10px] text-ink-600 dark:text-ink-400 mt-0.5">{stat.sub}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );

  return (
    <LeftSidebarShell
      sidebarTitle={tx({ vi: 'Pháp lý Tài sản số VN', en: 'VN Digital Asset Law', zh: '越南数字资产法律' })}
      groups={sidebarGroups}
      topBanner={topBanner}
    >
      <div className="flex-1 min-w-0 space-y-6">
        {/* Mobile/Tablet: Thanh cuộn ngang 1 dòng gọn gàng (không tràn 3 dòng) */}
        <div className="lg:hidden flex items-center gap-1.5 overflow-x-auto pb-2.5 border-b border-paper-300 dark:border-ink-800">
          {LEGAL_SECTIONS.map((sec) => {
            const isActive = sec.key === activeSection;
            return (
              <button
                key={sec.key}
                type="button"
                onClick={() => navigate(sec.path)}
                className={`whitespace-nowrap shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  isActive
                    ? 'bg-[#146EBE] text-white shadow-xs'
                    : 'bg-paper-100 dark:bg-ink-900 text-ink-700 dark:text-paper-300'
                }`}
              >
                {tx({ vi: sec.titleVi, en: sec.titleEn, zh: sec.titleZh })}
              </button>
            );
          })}
        </div>

        {/* Desktop: Thanh Breadcrumb ngữ cảnh + Chuyển nhanh Đối tượng (không lặp lại 10 nút sidebar) */}
        <div className="hidden lg:flex items-center justify-between gap-4 border-b border-paper-300 dark:border-ink-800 pb-3">
          <div className="flex items-center gap-1.5 text-xs text-ink-600 dark:text-ink-400">
            <Link to="/phap-ly-tai-san-so/" className="hover:text-[#146EBE] font-semibold">
              Pháp lý Tài sản số VN
            </Link>
            {activeSection !== 'overview' && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-ink-400" />
                <span className="font-bold text-ink-950 dark:text-paper-50">
                  {tx({ vi: currentMeta.titleVi, en: currentMeta.titleEn, zh: currentMeta.titleZh })}
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-[11px] text-ink-500 font-medium mr-1">Chuyển nhanh đối tượng:</span>
            {[
              { key: 'personal' as const, path: '/phap-ly-tai-san-so/ca-nhan/', label: 'Cá nhân', icon: User },
              {
                key: 'transition' as const,
                path: '/phap-ly-tai-san-so/lo-trinh-chuyen-doi-ca-nhan/',
                label: `Mốc 24/06/2027 (${countdown.remainingDays} ngày)`,
                icon: CalendarClock,
              },
              { key: 'organization' as const, path: '/phap-ly-tai-san-so/to-chuc/', label: 'Tổ chức & VASP', icon: Building2 },
            ].map((q) => {
              const Icon = q.icon;
              const isAct = activeSection === q.key;
              return (
                <Link
                  key={q.key}
                  to={q.path}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors ${
                    isAct
                      ? 'bg-[#146EBE] text-white border-[#146EBE]'
                      : 'bg-paper-50 dark:bg-ink-900 text-ink-700 dark:text-paper-300 border-paper-300 dark:border-ink-700 hover:border-[#146EBE]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{q.label}</span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* ============================================================
            SECTION 1: TỔNG QUAN KHUNG PHÁP LÝ
            ============================================================ */}
        {activeSection === 'overview' && (
          <div className="space-y-6">
            {/* Cổng tách 2 đối tượng: Cá nhân vs Tổ chức */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Link
                to="/phap-ly-tai-san-so/ca-nhan/"
                className="group rounded-2xl border-2 border-sky-300/90 dark:border-sky-800 bg-gradient-to-br from-sky-50 via-white to-paper-50 dark:from-sky-950/35 dark:via-ink-900 dark:to-ink-900 p-5 sm:p-6 flex flex-col justify-between gap-4 hover:border-[#146EBE] transition-all shadow-xs"
              >
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-sky-600/15 text-sky-800 dark:text-sky-300">
                    <User className="w-3.5 h-3.5" />
                    Chuyên mục 01 • Cá nhân
                  </span>
                  <h2 className="font-serif font-bold text-xl text-ink-950 dark:text-paper-50 group-hover:text-[#146EBE] transition-colors">
                    Tôi là Nhà đầu tư Cá nhân
                  </h2>
                  <p className="text-xs sm:text-sm text-ink-700 dark:text-ink-300 leading-relaxed">
                    Quyền sở hữu dân sự (Luật 71), lộ trình chuyển tiếp 06 tháng, thuế TNCN 0,1%/lần bán (TT 32 & 41), 15 dấu hiệu tránh khóa tài khoản (Điều 33a Luật 23/2026), khung phạt cá nhân 30–100 triệu đồng (NĐ 284) và quy định Cá nhân nước ngoài.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#146EBE] dark:text-sky-400">
                  Mở Chuyên mục Cá nhân <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </Link>

              <Link
                to="/phap-ly-tai-san-so/to-chuc/"
                className="group rounded-2xl border-2 border-teal-300/90 dark:border-teal-800 bg-gradient-to-br from-teal-50 via-white to-paper-50 dark:from-teal-950/35 dark:via-ink-900 dark:to-ink-900 p-5 sm:p-6 flex flex-col justify-between gap-4 hover:border-teal-700 transition-all shadow-xs"
              >
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-teal-700/15 text-teal-800 dark:text-teal-300">
                    <Building2 className="w-3.5 h-3.5" />
                    Chuyên mục 02 • Tổ chức & Doanh nghiệp
                  </span>
                  <h2 className="font-serif font-bold text-xl text-ink-950 dark:text-paper-50 group-hover:text-teal-700 dark:group-hover:text-teal-300 transition-colors">
                    Tôi là Tổ chức, Doanh nghiệp, VASP hoặc Quỹ
                  </h2>
                  <p className="text-xs sm:text-sm text-ink-700 dark:text-ink-300 leading-relaxed">
                    Thủ tục cấp phép sàn 10.000 tỷ (tối đa 05 VASP, QĐ 96/QĐ-BTC), phát hành RWA (Mẫu 01 Bản cáo bạch), TNDN 20% vs 0,1%, khấu trừ thuế hàng tháng (Mẫu 01/TSMH), kế toán ngoại bảng (TT 15), lưu máy chủ VN 10 năm và chế tài 200 triệu đồng.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 dark:text-teal-400">
                  Mở Chuyên mục Tổ chức <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </Link>
            </div>

            {/* Thanh Spotlight Đếm ngược Mốc Chuyển tiếp 24/12/2026 -> 24/06/2027 */}
            <Link
              to="/phap-ly-tai-san-so/lo-trinh-chuyen-doi-ca-nhan/"
              className="group rounded-2xl border border-amber-400/90 dark:border-amber-700 bg-gradient-to-r from-amber-50/90 via-paper-50 to-red-50/50 dark:from-amber-950/35 dark:via-ink-900 dark:to-red-950/20 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-amber-600 transition-all"
            >
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-900 dark:text-amber-300">
                  <CalendarClock className="w-3.5 h-3.5" />
                  Đếm ngược 06 tháng chuyển tiếp kể từ ngày cấp phép SCEX (24/12/2026)
                </div>
                <h3 className="font-serif font-bold text-base sm:text-lg text-ink-950 dark:text-paper-50 group-hover:text-[#146EBE] transition-colors">
                  Sau ngày <span className="font-mono text-red-700 dark:text-red-400">24/06/2027</span>: Hành vi nào trên sàn quốc tế bị phạt 30–100 triệu đồng?
                </h3>
                <p className="text-xs text-ink-700 dark:text-ink-300">
                  Đối chiếu 12 thói quen giao dịch (Spot, Futures, P2P, Ví lạnh, DeFi, Link Ref/KOL) và công cụ tự rà soát rủi ro cá nhân.
                </p>
              </div>
              <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1 shrink-0 border-t sm:border-t-0 pt-2.5 sm:pt-0 border-amber-200/70 dark:border-amber-800/50">
                <span className="font-serif font-bold text-2xl text-red-700 dark:text-red-400 tabular-nums">
                  Còn {countdown.remainingDays} ngày
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-900 dark:text-amber-300">
                  Tự rà soát ngay <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>

            {/* 4 Trụ cột kiến trúc pháp lý Việt Nam 2026-2027 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                {
                  icon: Landmark,
                  color: '#1D4ED8',
                  tag: 'Trụ cột 1 • Định danh Dân sự',
                  title: 'Luật Công nghiệp Công nghệ số 71/2025/QH15',
                  desc: 'Có hiệu lực từ 01/01/2026. Điều 46–47 lần đầu luật hóa Tài sản số (gồm Tài sản ảo, Tài sản mã hóa, Tài sản số khác) là tài sản theo Bộ luật Dân sự, tách bạch với chứng khoán và tiền pháp định.',
                  cta: 'Xem kho văn bản',
                  to: '/phap-ly-tai-san-so/he-thong-van-ban/',
                },
                {
                  icon: Building2,
                  color: '#0F766E',
                  tag: 'Trụ cột 2 • Thí điểm Thị trường',
                  title: 'Nghị quyết 05/2025/NQ-CP & Cấp phép SCEX',
                  desc: 'Thí điểm thị trường tài sản mã hóa 5 năm (2025–2030) với vốn sàn tối thiểu 10.000 tỷ đồng, lưu ký tách biệt ví lạnh đa chữ ký. Cuối 12/2026 cấp phép sàn đầu tiên SCEX, bước vào vận hành thực tế từ 2027.',
                  cta: 'Đọc phân tích sâu',
                  to: '/phap-ly-tai-san-so/phan-tich-chuyen-sau/',
                },
                {
                  icon: Calculator,
                  color: '#7C3AED',
                  tag: 'Trụ cột 3 • Thuế & Kế toán',
                  title: 'Thông tư 32/2026, 41/2026 & 15/2026/TT-BTC',
                  desc: 'Miễn thuế GTGT khi chuyển nhượng; thuế TNCN 0,1%/lần chuyển nhượng cho cá nhân (sàn khấu trừ tại nguồn); TNDN 0,1% tổ chức nước ngoài và 20% lợi nhuận ròng cho doanh nghiệp Việt Nam.',
                  cta: 'Mở công cụ tính thuế',
                  to: '/phap-ly-tai-san-so/thue-ke-toan/',
                },
                {
                  icon: Gavel,
                  color: '#DC2626',
                  tag: 'Trụ cột 4 • Chế tài & AML/KYC',
                  title: 'Nghị định 284/2026/NĐ-CP & Quy chế 3 Bộ',
                  desc: 'Phạt 30–50 triệu đồng khi giao dịch ngoài sàn cấp phép; 70–100 triệu khi mua sản phẩm chỉ dành cho NĐT nước ngoài; tới 200 triệu với tổ chức. Giám sát liên ngành BTC – BCA – NHNN từ 30/12/2026.',
                  cta: 'Xem ma trận tuân thủ',
                  to: '/phap-ly-tai-san-so/che-tai-tuan-thu/',
                },
              ].map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <article
                    key={pillar.title}
                    className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 flex flex-col justify-between gap-4 hover:border-[#146EBE]/50 transition-colors"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full"
                          style={{ backgroundColor: `${pillar.color}18`, color: pillar.color }}
                        >
                          {pillar.tag}
                        </span>
                        <Icon className="w-5 h-5 shrink-0" style={{ color: pillar.color }} />
                      </div>
                      <h2 className="font-serif font-bold text-lg text-ink-950 dark:text-paper-50 leading-snug">
                        {pillar.title}
                      </h2>
                      <p className="text-xs sm:text-sm text-ink-700 dark:text-ink-300 leading-relaxed">
                        {pillar.desc}
                      </p>
                    </div>
                    <Link
                      to={pillar.to}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#146EBE] dark:text-sky-400 hover:underline"
                    >
                      <span>{pillar.cta}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </article>
                );
              })}
            </div>

            {/* Bảng phân biệt bản chất 4 khái niệm cốt lõi */}
            <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 space-y-4">
              <div>
                <h2 className="font-serif font-bold text-xl text-ink-950 dark:text-paper-50">
                  Phân biệt nhanh 4 khái niệm dễ nhầm lẫn trong Luật Việt Nam
                </h2>
                <p className="text-xs text-ink-600 dark:text-ink-400 mt-1">
                  Căn cứ Luật 71/2025/QH15, Nghị định 52/2024/NĐ-CP và Luật Chứng khoán.
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-[13px]">
                  <thead>
                    <tr className="border-b border-paper-300 dark:border-ink-700 text-ink-600 dark:text-ink-400">
                      <th className="py-2.5 pr-4 font-bold">Loại tài sản / Công cụ</th>
                      <th className="py-2.5 pr-4 font-bold">Căn cứ pháp lý</th>
                      <th className="py-2.5 pr-4 font-bold">Được dùng thanh toán?</th>
                      <th className="py-2.5 font-bold">Cơ quan quản lý chính</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-paper-200 dark:divide-ink-800 text-ink-800 dark:text-paper-200">
                    <tr>
                      <td className="py-3 pr-4 font-semibold">Tài sản mã hóa (Crypto / Token blockchain)</td>
                      <td className="py-3 pr-4 space-x-1 space-y-1">
                        <CitationBadge text="Điều 47 Luật 71/2025/QH15" />
                        <CitationBadge text="Nghị quyết 05/2025/NQ-CP" />
                      </td>
                      <td className="py-3 pr-4">
                        <span className="inline-flex px-2 py-0.5 rounded bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300 font-bold">
                          KHÔNG (Bị cấm)
                        </span>
                      </td>
                      <td className="py-3">Bộ Tài chính (UBCKNN) phối hợp BCA & NHNN</td>
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold">Tài sản ảo (vật phẩm số, điểm thưởng trao đổi)</td>
                      <td className="py-3 pr-4">
                        <CitationBadge text="Điều 47 Luật 71/2025/QH15" />
                      </td>
                      <td className="py-3 pr-4">
                        <span className="inline-flex px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 font-bold">
                          Không phải tiền tệ
                        </span>
                      </td>
                      <td className="py-3">Bộ KH&CN & Bộ chuyên ngành</td>
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold">Tiền điện tử (E-money: Ví điện tử, thẻ trả trước VNĐ)</td>
                      <td className="py-3 pr-4">
                        <CitationBadge text="Nghị định 52/2024/NĐ-CP" />
                      </td>
                      <td className="py-3 pr-4">
                        <span className="inline-flex px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-bold">
                          CÓ (Hợp pháp 1:1 VNĐ)
                        </span>
                      </td>
                      <td className="py-3">Ngân hàng Nhà nước Việt Nam (NHNN)</td>
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold">Chứng khoán & Công cụ tài chính truyền thống</td>
                      <td className="py-3 pr-4">
                        <CitationBadge text="Điều 47 Luật 71/2025/QH15" />
                      </td>
                      <td className="py-3 pr-4">
                        <span className="inline-flex px-2 py-0.5 rounded bg-paper-200 dark:bg-ink-800 text-ink-700 dark:text-paper-300 font-bold">
                          Không (Tài sản tài chính)
                        </span>
                      </td>
                      <td className="py-3">Bộ Tài chính / Ủy ban Chứng khoán Nhà nước</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            {/* Tóm tắt 6 Con số Định lượng Trọng yếu (gọn gàng, tránh quá tải trang Tổng quan) */}
            <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-serif font-bold text-xl text-ink-950 dark:text-paper-50 flex items-center gap-2">
                    <Hash className="w-5 h-5 text-[#146EBE]" />
                    6 Con số Pháp định Trọng yếu & 3 Phòng Mô phỏng Định lượng
                  </h2>
                  <p className="text-xs text-ink-600 dark:text-ink-400 mt-0.5">
                    Trích từ bộ 18 chỉ số định lượng gốc — bấm sang phòng mô phỏng để kéo thử tham số vốn, thuế và mức phạt.
                  </p>
                </div>
                <Link
                  to="/phap-ly-tai-san-so/con-so-mo-phong/"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#146EBE] text-white text-xs font-bold hover:bg-[#0F5A9E] transition-colors"
                >
                  <span>Mở đủ 18 Con số & 3 Bộ Mô phỏng</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {LEGAL_KEY_NUMBERS.slice(0, 6).map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950/60 p-3.5 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <strong className="font-serif font-bold text-xl text-ink-950 dark:text-paper-50 tabular-nums">
                        {item.figure}
                      </strong>
                      <CitationBadge text={item.citation} />
                    </div>
                    <div className="text-xs font-semibold text-ink-800 dark:text-paper-200 leading-snug">
                      {item.title}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-serif font-bold text-xl text-ink-950 dark:text-paper-50">
                  6 Chuyên đề Phân tích Pháp lý Chuyên sâu
                </h2>
                <Link
                  to="/phap-ly-tai-san-so/phan-tich-chuyen-sau/"
                  className="text-xs font-bold text-[#146EBE] dark:text-sky-400 hover:underline inline-flex items-center gap-1"
                >
                  Đọc toàn bộ chuyên đề <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {LEGAL_ANALYSIS_THEMES.map((theme) => (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => {
                      setActiveThemeId(theme.id);
                      navigate('/phap-ly-tai-san-so/phan-tich-chuyen-sau/');
                    }}
                    className="text-left rounded-xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950/60 p-4 hover:border-[#146EBE] transition-colors space-y-2"
                  >
                    <span
                      className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded"
                      style={{ backgroundColor: `${theme.accentColor}18`, color: theme.accentColor }}
                    >
                      {theme.badge}
                    </span>
                    <h3 className="font-serif font-bold text-sm text-ink-950 dark:text-paper-50 leading-snug">
                      {theme.title}
                    </h3>
                    <p className="text-xs text-ink-600 dark:text-ink-400 line-clamp-3 leading-relaxed">
                      {theme.executiveSummary}
                    </p>
                  </button>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* ============================================================
            SECTION 1A: CHUYÊN MỤC DÀNH CHO CÁ NHÂN, CHUYỂN ĐỔI 24/06/2027 & TỔ CHỨC
            ============================================================ */}
        {activeSection === 'personal' && <PersonalLegalView />}
        {activeSection === 'transition' && <PersonalTransitionGuideView />}
        {activeSection === 'organization' && <OrganizationLegalView />}

        {/* ============================================================
            SECTION 1B: CON SỐ PHÁP LÝ & PHÒNG MÔ PHỎNG ĐỊNH LƯỢNG (TABBED WORKBENCH)
            ============================================================ */}
        {activeSection === 'numbers' && (
          <div className="space-y-5">
            <div className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'atlas' as const, icon: Hash, label: `1. Từ điển ${LEGAL_KEY_NUMBERS.length} Con số` },
                  { id: 'vasp' as const, icon: Building2, label: '2. Thẩm định Sàn 10.000 tỷ' },
                  { id: 'tax' as const, icon: Calculator, label: '3. So sánh Thuế 0,1% vs 20%' },
                  { id: 'sanctions' as const, icon: Gavel, label: '4. Chẩn đoán Chế tài & AML' },
                ].map((t) => {
                  const Icon = t.icon;
                  const sel = activeSimTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setActiveSimTab(t.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-colors ${
                        sel
                          ? 'bg-[#146EBE] text-white border-[#146EBE] shadow-xs'
                          : 'bg-white dark:bg-ink-950 text-ink-800 dark:text-paper-200 border-paper-300 dark:border-ink-700 hover:border-[#146EBE]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{t.label}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setActiveSimTab(activeSimTab === 'all' ? 'atlas' : 'all')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold text-ink-600 dark:text-ink-300 hover:bg-paper-200 dark:hover:bg-ink-800"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>{activeSimTab === 'all' ? 'Chế độ từng Tab gọn' : 'Mở tất cả cùng lúc'}</span>
              </button>
            </div>

            {(activeSimTab === 'atlas' || activeSimTab === 'all') && (
              <LegalKeyNumbersAtlas
                onJumpSimulator={(sim) => {
                  setActiveSimTab(sim);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            )}
            {(activeSimTab === 'vasp' || activeSimTab === 'all') && <VaspLicenseSimulator />}
            {(activeSimTab === 'tax' || activeSimTab === 'all') && <TaxStrategyCrossoverSimulator />}
            {(activeSimTab === 'sanctions' || activeSimTab === 'all') && <LegalRiskAndAmlSimulator />}
          </div>
        )}

        {/* ============================================================
            SECTION 2: KHO VĂN BẢN QUY PHẠM PHÁP LUẬT
            ============================================================ */}
        {activeSection === 'documents' && (
          <div className="space-y-5">
            <div className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-4 sm:p-5 space-y-4">
              <div className="flex flex-col md:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-ink-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Tìm theo số hiệu (71/2025, 05/2025, 32/2026, 284/2026...), nội dung hoặc cơ quan ban hành..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 text-xs sm:text-sm text-ink-900 dark:text-paper-100 focus:outline-none focus:ring-2 focus:ring-[#146EBE]/30"
                  />
                </div>
                <select
                  aria-label="Lọc theo cấp văn bản"
                  value={selectedLevel}
                  onChange={(e) => setSelectedLevel(e.target.value as LegalDocLevel | 'all')}
                  className="px-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 text-xs font-medium text-ink-800 dark:text-paper-200"
                >
                  <option value="all">Tất cả cấp văn bản ({LEGAL_DOCUMENTS.length})</option>
                  {(Object.keys(LEGAL_LEVEL_META) as LegalDocLevel[]).map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {LEGAL_LEVEL_META[lvl].label}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Lọc theo đối tượng áp dụng"
                  value={selectedAudience}
                  onChange={(e) => setSelectedAudience(e.target.value as 'all' | 'individual' | 'organization')}
                  className="px-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 text-xs font-medium text-ink-800 dark:text-paper-200"
                >
                  <option value="all">Mọi đối tượng (Cá nhân & Tổ chức)</option>
                  <option value="individual">Liên quan Nhà đầu tư Cá nhân</option>
                  <option value="organization">Trọng tâm Tổ chức & VASP</option>
                </select>
              </div>

              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedTopic('all')}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors ${
                    selectedTopic === 'all'
                      ? 'bg-ink-900 text-white dark:bg-paper-100 dark:text-ink-950'
                      : 'bg-paper-200/80 dark:bg-ink-800 text-ink-700 dark:text-paper-300 hover:bg-paper-300/70'
                  }`}
                >
                  Tất cả chủ đề
                </button>
                {(Object.keys(LEGAL_TOPIC_META) as LegalTopicTag[]).map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setSelectedTopic(tag)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors ${
                      selectedTopic === tag
                        ? 'bg-[#146EBE] text-white'
                        : 'bg-paper-200/80 dark:bg-ink-800 text-ink-700 dark:text-paper-300 hover:bg-paper-300/70'
                    }`}
                  >
                    {LEGAL_TOPIC_META[tag].label}
                  </button>
                ))}
              </div>
            </div>

            <div className="text-xs text-ink-600 dark:text-ink-400">
              Hiển thị <strong>{filteredDocuments.length}</strong> / {LEGAL_DOCUMENTS.length} văn bản pháp lý cốt lõi.
            </div>

            <div className="space-y-3.5">
              {filteredDocuments.map((doc) => {
                const isExpanded = expandedDocId === doc.id;
                const levelMeta = LEGAL_LEVEL_META[doc.level];
                const headerVbpl = resolvePrimaryVbpl(doc.code);
                const directDownloadHref = headerVbpl?.downloadUrl || doc.downloadUrl;
                return (
                  <article
                    key={doc.id}
                    className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 overflow-hidden shadow-xs"
                  >
                    <div className="p-4 sm:p-5 flex items-start justify-between gap-3 hover:bg-paper-100/70 dark:hover:bg-ink-800/50 transition-colors">
                      <button
                        type="button"
                        onClick={() => setExpandedDocId(isExpanded ? '' : doc.id)}
                        className="flex-1 text-left space-y-2 min-w-0"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className="px-2 py-0.5 rounded text-[11px] font-bold"
                            style={{ backgroundColor: `${levelMeta.color}18`, color: levelMeta.color }}
                          >
                            {doc.code}
                          </span>
                          <span className="text-[11px] font-semibold text-ink-600 dark:text-ink-400">
                            {doc.issuer}
                          </span>
                          <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-semibold">
                            Hiệu lực: {doc.effectiveDate}
                          </span>
                        </div>
                        <h3 className="font-serif font-bold text-base sm:text-lg text-ink-950 dark:text-paper-50 leading-snug">
                          {doc.shortTitle}
                        </h3>
                        <p className="text-xs sm:text-sm text-ink-700 dark:text-ink-300 leading-relaxed">
                          {doc.summary}
                        </p>
                      </button>

                      <div className="flex items-center gap-1.5 shrink-0 mt-0.5">
                        {directDownloadHref && (
                          <a
                            href={directDownloadHref}
                            download={headerVbpl?.fileName}
                            title={`Tải ngay văn bản gốc: ${doc.code}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#146EBE]/10 hover:bg-[#146EBE] text-[#146EBE] hover:text-white dark:bg-sky-500/15 dark:text-sky-300 dark:hover:bg-sky-600 dark:hover:text-white text-[11px] font-bold transition-colors"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Tải gốc</span>
                          </a>
                        )}
                        <button
                          type="button"
                          aria-label={isExpanded ? 'Thu gọn chi tiết văn bản' : 'Mở rộng chi tiết văn bản'}
                          onClick={() => setExpandedDocId(isExpanded ? '' : doc.id)}
                          className="p-1.5 rounded-lg border border-paper-300 dark:border-ink-700 text-ink-600 dark:text-ink-300 hover:bg-paper-200 dark:hover:bg-ink-800"
                        >
                          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="border-t border-paper-200 dark:border-ink-800 bg-white/75 dark:bg-ink-950/50 p-4 sm:p-6 space-y-5 text-xs sm:text-sm">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl bg-paper-100/80 dark:bg-ink-900 p-3.5 text-xs">
                          <div>
                            <span className="text-ink-500 dark:text-ink-400 block">Tên đầy đủ</span>
                            <strong className="text-ink-900 dark:text-paper-100">{doc.fullTitle}</strong>
                          </div>
                          <div>
                            <span className="text-ink-500 dark:text-ink-400 block">Ngày ban hành / Hiệu lực</span>
                            <strong className="text-ink-900 dark:text-paper-100">
                              {doc.issuedDate} → {doc.effectiveDate}
                            </strong>
                          </div>
                          <div>
                            <span className="text-ink-500 dark:text-ink-400 block">Trạng thái áp dụng</span>
                            <strong className="text-emerald-700 dark:text-emerald-400">{doc.statusNote}</strong>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <h4 className="font-bold text-ink-950 dark:text-paper-50 flex items-center gap-1.5">
                            <FileText className="w-4 h-4 text-[#146EBE]" />
                            Điều khoản & Nội dung trọng tâm
                          </h4>
                          <ul className="space-y-1.5 pl-4 list-disc text-ink-800 dark:text-paper-200 leading-relaxed">
                            {doc.keyArticles.map((art) => (
                              <li key={art}>{art}</li>
                            ))}
                          </ul>
                        </div>

                        <div className="space-y-2">
                          <h4 className="font-bold text-ink-950 dark:text-paper-50 flex items-center gap-1.5">
                            <BookOpen className="w-4 h-4 text-editorial-teal" />
                            Phân tích Pháp lý & Kinh tế Chuyên sâu
                          </h4>
                          <div className="space-y-2 text-ink-800 dark:text-paper-200 leading-relaxed">
                            {doc.deepAnalysis.map((para) => (
                              <p key={para}>{para}</p>
                            ))}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                          <div className="rounded-xl border border-paper-300 dark:border-ink-800 p-3.5 space-y-2">
                            <h5 className="font-bold text-xs uppercase tracking-wide text-ink-600 dark:text-ink-400">
                              Đối tượng chịu tác động
                            </h5>
                            <ul className="space-y-1 text-xs text-ink-800 dark:text-paper-200">
                              {doc.affectedEntities.map((ent) => (
                                <li key={ent} className="flex items-start gap-1.5">
                                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#146EBE] shrink-0" />
                                  <span>{ent}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/40 dark:bg-emerald-950/20 p-3.5 space-y-2">
                            <h5 className="font-bold text-xs uppercase tracking-wide text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                              <ShieldCheck className="w-3.5 h-3.5" />
                              Checklist Tuân thủ Khuyến nghị
                            </h5>
                            <ul className="space-y-1 text-xs text-ink-800 dark:text-paper-200">
                              {doc.complianceChecklist.map((item) => (
                                <li key={item} className="flex items-start gap-1.5">
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-paper-200 dark:border-ink-800">
                          <div className="flex flex-wrap gap-1.5">
                            {doc.topics.map((t) => (
                              <span
                                key={t}
                                className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-paper-200 dark:bg-ink-800 text-ink-700 dark:text-paper-300"
                              >
                                #{LEGAL_TOPIC_META[t].label}
                              </span>
                            ))}
                          </div>
                          {(() => {
                            const vbpl = resolvePrimaryVbpl(doc.code);
                            if (vbpl) return <VbplDownloadLink doc={vbpl} />;
                            if (doc.downloadUrl) {
                              return (
                                <a
                                  href={doc.downloadUrl}
                                  download
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#146EBE] hover:bg-[#0F5A9E] text-white text-[11px] font-bold transition-colors"
                                >
                                  <Download className="w-3.5 h-3.5" />
                                  Tải toàn văn gốc
                                </a>
                              );
                            }
                            return (
                              <a
                                href={doc.referenceUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs font-bold text-[#146EBE] dark:text-sky-400 hover:underline shrink-0"
                              >
                                Tra cứu Cổng văn bản <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            );
                          })()}
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}

              {filteredDocuments.length === 0 && (
                <div className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-8 text-center text-sm text-ink-600 dark:text-ink-400">
                  Không tìm thấy văn bản nào khớp với bộ lọc hiện tại. Hãy thử xóa từ khóa hoặc chọn "Tất cả chủ đề".
                </div>
              )}
            </div>
          </div>
        )}

        {/* ============================================================
            SECTION 3: 6 CHUYÊN ĐỀ PHÂN TÍCH CHUYÊN SÂU
            ============================================================ */}
        {activeSection === 'analysis' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {LEGAL_ANALYSIS_THEMES.map((theme) => {
                const selected = theme.id === activeTheme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => setActiveThemeId(theme.id)}
                    className={`text-left p-3.5 rounded-xl border transition-all ${
                      selected
                        ? 'border-[#146EBE] bg-[#146EBE]/8 dark:bg-sky-500/12 shadow-xs'
                        : 'border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 hover:border-ink-400'
                    }`}
                  >
                    <div
                      className="text-[10px] font-bold uppercase tracking-wider"
                      style={{ color: theme.accentColor }}
                    >
                      {theme.badge}
                    </div>
                    <div className="font-serif font-bold text-xs sm:text-sm text-ink-950 dark:text-paper-50 mt-1 line-clamp-2">
                      {theme.title}
                    </div>
                  </button>
                );
              })}
            </div>

            <article className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 sm:p-7 space-y-6">
              <div className="space-y-2.5 border-b border-paper-200 dark:border-ink-800 pb-5">
                <span
                  className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider"
                  style={{ backgroundColor: `${activeTheme.accentColor}18`, color: activeTheme.accentColor }}
                >
                  {activeTheme.badge}
                </span>
                <h2 className="font-serif font-bold text-xl sm:text-2xl text-ink-950 dark:text-paper-50 leading-snug">
                  {activeTheme.title}
                </h2>
                <p className="text-sm text-ink-600 dark:text-ink-400">{activeTheme.subtitle}</p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {activeTheme.legalBasis.map((basis) => (
                    <CitationBadge key={basis} text={basis} />
                  ))}
                </div>
              </div>

              <div className="rounded-xl bg-[#146EBE]/8 dark:bg-sky-950/30 border border-[#146EBE]/20 p-4 text-sm text-ink-900 dark:text-paper-100 leading-relaxed">
                <strong className="text-[#146EBE] dark:text-sky-300 block text-xs uppercase tracking-wider mb-1">
                  Nhận định Điều hành (Executive Summary)
                </strong>
                {activeTheme.executiveSummary}
              </div>

              <div className="space-y-3.5">
                <h3 className="font-serif font-bold text-lg text-ink-950 dark:text-paper-50">
                  Luận điểm Phân tích & Căn cứ Trực tiếp
                </h3>
                <div className="grid grid-cols-1 gap-3.5">
                  {activeTheme.keyFindings.map((finding, idx) => (
                    <div
                      key={finding.heading}
                      className="rounded-xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950/60 p-4 space-y-1.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="font-bold text-sm sm:text-[15px] text-ink-950 dark:text-paper-50">
                          {idx + 1}. {finding.heading}
                        </h4>
                        <CitationBadge text={finding.citation} />
                      </div>
                      <p className="text-xs sm:text-sm text-ink-700 dark:text-ink-300 leading-relaxed">
                        {finding.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-xl border border-amber-300/80 dark:border-amber-800/60 bg-amber-50/50 dark:bg-amber-950/20 p-4 space-y-2">
                  <h4 className="font-bold text-sm text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4" />
                    Khoảng trống & Rủi ro Thực tiễn
                  </h4>
                  <ul className="space-y-1.5 text-xs sm:text-sm text-ink-800 dark:text-paper-200 list-disc pl-4 leading-relaxed">
                    {activeTheme.gapsAndRisks.map((gap) => (
                      <li key={gap}>{gap}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-emerald-300/80 dark:border-emerald-800/60 bg-emerald-50/50 dark:bg-emerald-950/20 p-4 space-y-2">
                  <h4 className="font-bold text-sm text-emerald-900 dark:text-emerald-300 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" />
                    Khuyến nghị Hành động & Tuân thủ
                  </h4>
                  <ul className="space-y-1.5 text-xs sm:text-sm text-ink-800 dark:text-paper-200 list-disc pl-4 leading-relaxed">
                    {activeTheme.recommendations.map((rec) => (
                      <li key={rec}>{rec}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          </div>
        )}

        {/* ============================================================
            SECTION 4: THUẾ, KẾ TOÁN & CÔNG CỤ ƯỚC TÍNH
            ============================================================ */}
        {activeSection === 'tax' && (
          <div className="space-y-6">
            {/* Bảng so sánh 3 nhóm đối tượng nộp thuế */}
            <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 space-y-4">
              <div>
                <h2 className="font-serif font-bold text-xl text-ink-950 dark:text-paper-50">
                  Biểu thuế Tài sản mã hóa theo Thông tư 32/2026/TT-BTC
                </h2>
                <p className="text-xs text-ink-600 dark:text-ink-400 mt-1">
                  Hiệu lực từ 27/03/2026, phối hợp cơ chế khấu trừ tại nguồn theo Thông tư 41/2026/TT-BTC và kế toán theo Thông tư 15/2026/TT-BTC.
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-[13px]">
                  <thead>
                    <tr className="border-b border-paper-300 dark:border-ink-700 text-ink-600 dark:text-ink-400">
                      <th className="py-2.5 pr-4 font-bold">Đối tượng nộp thuế</th>
                      <th className="py-2.5 pr-4 font-bold">Thuế GTGT</th>
                      <th className="py-2.5 pr-4 font-bold">Thuế Thu nhập (TNCN / TNDN)</th>
                      <th className="py-2.5 font-bold">Phương thức khấu trừ & Kê khai</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-paper-200 dark:divide-ink-800 text-ink-800 dark:text-paper-200">
                    <tr>
                      <td className="py-3 pr-4 font-semibold">Cá nhân (Cư trú & Không cư trú)</td>
                      <td className="py-3 pr-4 text-emerald-700 dark:text-emerald-400 font-bold">Không chịu thuế</td>
                      <td className="py-3 pr-4">
                        <strong>TNCN 0,1%</strong> trên giá trị chuyển nhượng từng lần
                      </td>
                      <td className="py-3">Sàn cấp phép khấu trừ, kê khai & nộp thay (TT 41/2026)</td>
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold">Tổ chức nước ngoài</td>
                      <td className="py-3 pr-4 text-emerald-700 dark:text-emerald-400 font-bold">Không chịu thuế</td>
                      <td className="py-3 pr-4">
                        <strong>TNDN 0,1%</strong> trên doanh thu chuyển nhượng từng lần
                      </td>
                      <td className="py-3">Sàn cấp phép tại VN khấu trừ & nộp thay theo từng giao dịch</td>
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold">Doanh nghiệp thành lập tại Việt Nam</td>
                      <td className="py-3 pr-4 text-emerald-700 dark:text-emerald-400 font-bold">Không chịu thuế*</td>
                      <td className="py-3 pr-4">
                        <strong>TNDN 20%</strong> trên thu nhập chịu thuế (Giá bán − Giá mua − Chi phí hợp lệ)
                      </td>
                      <td className="py-3">Hạch toán theo TT 15/2026 & TT 99/2025; tự kê khai quyết toán TNDN</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="text-[11px] text-ink-500 dark:text-ink-400">
                * Lưu ý: Chỉ hoạt động chuyển nhượng/kinh doanh tài sản mã hóa không chịu thuế GTGT; các dịch vụ phụ trợ thu phí (phí giao dịch, phí lưu ký...) của sàn vẫn chịu thuế GTGT theo quy định chung.
              </p>
            </section>

            {/* Công cụ ước tính thuế tương tác */}
            <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 sm:p-6 space-y-5">
              <div className="flex items-center gap-2">
                <Calculator className="w-5 h-5 text-violet-600 dark:text-violet-400" />
                <h2 className="font-serif font-bold text-xl text-ink-950 dark:text-paper-50">
                  Công cụ Ước tính Nghĩa vụ Thuế Tài sản mã hóa (TT 32/2026/TT-BTC)
                </h2>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-ink-700 dark:text-paper-300 block">
                      1. Chọn nhóm đối tượng nộp thuế
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: 'retail_vn' as const, label: 'Cá nhân (0,1%)' },
                        { id: 'enterprise_vn' as const, label: 'DN Việt Nam (20%)' },
                        { id: 'foreign_org' as const, label: 'Tổ chức NN (0,1%)' },
                      ].map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setInvestorType(opt.id)}
                          className={`px-2.5 py-2 rounded-xl text-xs font-bold border transition-colors ${
                            investorType === opt.id
                              ? 'bg-violet-600 text-white border-violet-600'
                              : 'bg-white dark:bg-ink-950 text-ink-700 dark:text-paper-300 border-paper-300 dark:border-ink-700'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <label className="space-y-1 block">
                      <span className="text-xs font-semibold text-ink-700 dark:text-paper-300">
                        Tổng giá trị bán / chuyển nhượng (Triệu VNĐ)
                      </span>
                      <input
                        type="number"
                        min={0}
                        step={10}
                        value={sellValueM}
                        onChange={(e) => setSellValueM(Math.max(0, Number(e.target.value) || 0))}
                        className="w-full px-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 text-sm font-mono text-ink-950 dark:text-paper-50"
                      />
                    </label>
                    <label className="space-y-1 block">
                      <span className="text-xs font-semibold text-ink-700 dark:text-paper-300">
                        Tổng giá vốn mua vào (Triệu VNĐ)
                      </span>
                      <input
                        type="number"
                        min={0}
                        step={10}
                        value={buyCostM}
                        onChange={(e) => setBuyCostM(Math.max(0, Number(e.target.value) || 0))}
                        className="w-full px-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 text-sm font-mono text-ink-950 dark:text-paper-50"
                      />
                    </label>
                    <label className="space-y-1 block">
                      <span className="text-xs font-semibold text-ink-700 dark:text-paper-300">
                        Phí giao dịch & lưu ký hợp lệ (Triệu VNĐ)
                      </span>
                      <input
                        type="number"
                        min={0}
                        step={0.5}
                        value={feeM}
                        onChange={(e) => setFeeM(Math.max(0, Number(e.target.value) || 0))}
                        className="w-full px-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 text-sm font-mono text-ink-950 dark:text-paper-50"
                      />
                    </label>
                    <label className="space-y-1 block">
                      <span className="text-xs font-semibold text-ink-700 dark:text-paper-300">
                        Số lệnh bán thực hiện
                      </span>
                      <input
                        type="number"
                        min={1}
                        step={1}
                        value={tradesCount}
                        onChange={(e) => setTradesCount(Math.max(1, Math.round(Number(e.target.value) || 1)))}
                        className="w-full px-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 text-sm font-mono text-ink-950 dark:text-paper-50"
                      />
                    </label>
                  </div>
                </div>

                {/* Kết quả ước tính */}
                <div className="rounded-2xl border border-violet-200 dark:border-violet-900/60 bg-white dark:bg-ink-950/70 p-4 sm:p-5 space-y-3.5">
                  <div className="text-xs font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
                    Kết quả Ước tính • {taxResult.legalBasis}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl bg-paper-100 dark:bg-ink-900 p-3">
                      <div className="text-[11px] text-ink-500 dark:text-ink-400">Thuế phải nộp ước tính</div>
                      <div className="font-serif font-bold text-lg sm:text-xl text-violet-700 dark:text-violet-300 tabular-nums mt-0.5">
                        {formatVnd(taxResult.incomeTaxVnd)}
                      </div>
                      <div className="text-[10px] text-ink-500 mt-0.5">{taxResult.taxRateLabel}</div>
                    </div>
                    <div className="rounded-xl bg-paper-100 dark:bg-ink-900 p-3">
                      <div className="text-[11px] text-ink-500 dark:text-ink-400">Thuế GTGT chuyển nhượng</div>
                      <div className="font-serif font-bold text-lg sm:text-xl text-emerald-700 dark:text-emerald-400 tabular-nums mt-0.5">
                        0 đ
                      </div>
                      <div className="text-[10px] text-ink-500 mt-0.5">Không chịu thuế GTGT</div>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-xs border-t border-paper-200 dark:border-ink-800 pt-3">
                    <div className="flex justify-between">
                      <span className="text-ink-600 dark:text-ink-400">Lãi / Lỗ trước thuế:</span>
                      <strong
                        className={`font-mono ${
                          taxResult.netProfitBeforeTaxVnd >= 0
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-red-600 dark:text-red-400'
                        }`}
                      >
                        {formatVnd(taxResult.netProfitBeforeTaxVnd)}
                      </strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-ink-600 dark:text-ink-400">Lãi / Lỗ ròng sau thuế:</span>
                      <strong className="font-mono text-ink-950 dark:text-paper-50">
                        {formatVnd(taxResult.netProfitAfterTaxVnd)}
                      </strong>
                    </div>
                    {taxResult.effectiveRateOnProfitPct !== null && (
                      <div className="flex justify-between">
                        <span className="text-ink-600 dark:text-ink-400">Thuế suất hiệu dụng trên lãi ròng:</span>
                        <strong className="font-mono text-ink-950 dark:text-paper-50">
                          {taxResult.effectiveRateOnProfitPct.toFixed(2)}%
                        </strong>
                      </div>
                    )}
                  </div>

                  <p className="text-xs text-ink-700 dark:text-ink-300 bg-paper-100/90 dark:bg-ink-900 rounded-xl p-3 leading-relaxed">
                    {taxResult.withholdingNote}
                  </p>
                </div>
              </div>
            </section>

            {/* Mô phỏng vòng quay vốn & điểm giao cắt 0,5% */}
            <TaxStrategyCrossoverSimulator />

            {/* Bảng chuẩn mực hạch toán kế toán theo Thông tư 15/2026/TT-BTC */}
            <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 space-y-3.5">
              <div>
                <h2 className="font-serif font-bold text-xl text-ink-950 dark:text-paper-50">
                  Ma trận Hạch toán Kế toán theo Thông tư 15/2026/TT-BTC & Thông tư 99/2025/TT-BTC
                </h2>
                <p className="text-xs text-ink-600 dark:text-ink-400 mt-1">
                  Ban hành ngày 04/03/2026 — Lưu ý: Nguyên tắc kế toán độc lập với cách xác định nghĩa vụ thuế theo Thông tư 32/2026/TT-BTC.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs sm:text-[13px]">
                {[
                  {
                    role: '1. VASP — Quản lý Tài sản Lưu ký của Khách hàng',
                    rule: 'Bắt buộc quản lý tách biệt hoàn toàn ngoài Bảng cân đối kế toán (KHÔNG ghi nhận là tài sản của VASP). Mở sổ chi tiết theo từng khách hàng, từng mã tài sản mã hóa và thuyết minh rõ trên BCTC.',
                  },
                  {
                    role: '2. VASP — Hoạt động Tự doanh & Dịch vụ Môi giới/Lưu ký',
                    rule: 'Doanh thu phí dịch vụ ghi nhận vào TK Doanh thu bán hàng và cung cấp dịch vụ. Hoạt động tự doanh hạch toán doanh thu, chi phí và trích lập dự phòng rủi ro tương tự kinh doanh chứng khoán / đầu tư tài chính.',
                  },
                  {
                    role: '3. Tổ chức Phát hành Tài sản mã hóa (gắn Tài sản thực)',
                    rule: 'Hạch toán theo bản chất kinh tế của nghĩa vụ phát sinh đối với người nắm giữ token: nếu mang bản chất huy động vốn phải hoàn trả/cam kết nghĩa vụ thì ghi nhận tương tự khoản vay hoặc nợ phải trả.',
                  },
                  {
                    role: '4. Doanh nghiệp Việt Nam Đầu tư Tài sản mã hóa',
                    rule: 'Ghi nhận tương tự khoản đầu tư tài chính ngắn hạn hoặc dài hạn tùy mục đích nắm giữ; theo dõi đầy đủ giá gốc chứng từ trên sàn cấp phép để xác định thu nhập chịu thuế TNDN 20%.',
                  },
                ].map((acc) => (
                  <div
                    key={acc.role}
                    className="rounded-xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950/60 p-4 space-y-1.5"
                  >
                    <h3 className="font-bold text-ink-950 dark:text-paper-50">{acc.role}</h3>
                    <p className="text-ink-700 dark:text-ink-300 leading-relaxed">{acc.rule}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* ============================================================
            SECTION 5: CHẾ TÀI & MA TRẬN TUÂN THỦ
            ============================================================ */}
        {activeSection === 'compliance' && (
          <div className="space-y-6">
            <div className="flex flex-wrap gap-2">
              {COMPLIANCE_PROFILES.map((prof) => {
                const isSelected = prof.id === activeProfile.id;
                return (
                  <button
                    key={prof.id}
                    type="button"
                    onClick={() => setActiveProfileId(prof.id)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors ${
                      isSelected
                        ? 'text-white border-transparent shadow-xs'
                        : 'bg-paper-50 dark:bg-ink-900 text-ink-800 dark:text-paper-200 border-paper-300 dark:border-ink-700'
                    }`}
                    style={isSelected ? { backgroundColor: prof.accentColor } : undefined}
                  >
                    {prof.label}
                  </button>
                );
              })}
            </div>

            <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 sm:p-6 space-y-5">
              <div>
                <h2 className="font-serif font-bold text-xl text-ink-950 dark:text-paper-50">
                  {activeProfile.label}
                </h2>
                <p className="text-xs sm:text-sm text-ink-600 dark:text-ink-400 mt-1">
                  {activeProfile.subtitle}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/40 dark:bg-emerald-950/20 p-4 space-y-2.5">
                  <h3 className="font-bold text-sm text-emerald-900 dark:text-emerald-300 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4" />
                    Hành vi Được phép & Bảo vệ
                  </h3>
                  <ul className="space-y-2 text-xs sm:text-sm text-ink-800 dark:text-paper-200 leading-relaxed">
                    {activeProfile.allowed.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50/40 dark:bg-red-950/20 p-4 space-y-2.5">
                  <h3 className="font-bold text-sm text-red-900 dark:text-red-300 flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4" />
                    Hành vi Bị cấm / Hạn chế Nghiêm ngặt
                  </h3>
                  <ul className="space-y-2 text-xs sm:text-sm text-ink-800 dark:text-paper-200 leading-relaxed">
                    {activeProfile.prohibitedOrRestricted.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
                <div className="rounded-xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950/60 p-4 space-y-1">
                  <div className="font-bold text-violet-700 dark:text-violet-300 uppercase text-[11px] tracking-wider">
                    Nghĩa vụ Thuế & Kế toán
                  </div>
                  <p className="text-ink-800 dark:text-paper-200 leading-relaxed">{activeProfile.taxObligation}</p>
                </div>
                <div className="rounded-xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950/60 p-4 space-y-1">
                  <div className="font-bold text-red-700 dark:text-red-300 uppercase text-[11px] tracking-wider">
                    Khung Chế tài Chính
                  </div>
                  <p className="text-ink-800 dark:text-paper-200 leading-relaxed">{activeProfile.keyPenalties}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-paper-200 dark:border-ink-800">
                <span className="text-xs font-semibold text-ink-500 dark:text-ink-400 mr-1">Căn cứ & tải văn bản gốc:</span>
                {activeProfile.legalRefs.map((ref) => (
                  <CitationBadge key={ref} text={ref} />
                ))}
              </div>
            </section>

            {/* Máy chẩn đoán chế tài & Radar AML */}
            <LegalRiskAndAmlSimulator />

            {/* Bảng bậc thang phạt tiền Nghị định 284/2026/NĐ-CP & BLHS */}
            <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 space-y-4">
              <div>
                <h2 className="font-serif font-bold text-xl text-ink-950 dark:text-paper-50">
                  Biểu Khung Chế tài Định lượng: Nghị định 284/2026/NĐ-CP & Bộ luật Hình sự
                </h2>
                <p className="text-xs text-ink-600 dark:text-ink-400 mt-1">
                  Theo Khoản 1 Điều 4 NĐ 284/2026/NĐ-CP: Mức phạt tiền đối với Cá nhân bằng 1/2 mức phạt Tổ chức (tối đa 100 triệu đồng cá nhân / 200 triệu đồng tổ chức).
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-[13px]">
                  <thead>
                    <tr className="border-b border-paper-300 dark:border-ink-700 text-ink-600 dark:text-ink-400">
                      <th className="py-2.5 pr-4 font-bold">Nhóm hành vi vi phạm</th>
                      <th className="py-2.5 pr-4 font-bold">Khung phạt Cá nhân</th>
                      <th className="py-2.5 pr-4 font-bold">Khung phạt Tổ chức</th>
                      <th className="py-2.5 font-bold">Chế tài bổ sung / Hình sự</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-paper-200 dark:divide-ink-800 text-ink-800 dark:text-paper-200">
                    <tr>
                      <td className="py-3 pr-4 font-semibold">Giao dịch không qua VASP được Bộ Tài chính cấp phép</td>
                      <td className="py-3 pr-4 font-mono font-bold text-amber-700 dark:text-amber-400">30 – 50 triệu đ</td>
                      <td className="py-3 pr-4 font-mono">60 – 100 triệu đ</td>
                      <td className="py-3">Buộc chấm dứt vi phạm, nộp lại số lợi bất hợp pháp</td>
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold">VASP mở tài khoản không thực hiện xác minh KYC</td>
                      <td className="py-3 pr-4 font-mono">25 – 35 triệu đ</td>
                      <td className="py-3 pr-4 font-mono font-bold text-amber-700 dark:text-amber-400">50 – 70 triệu đ</td>
                      <td className="py-3">Buộc khắc phục KYC/CDD; chế tài Luật PCRT</td>
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold">Giao dịch token chưa được phép / chỉ dành cho NĐT nước ngoài</td>
                      <td className="py-3 pr-4 font-mono font-bold text-red-700 dark:text-red-400">70 – 100 triệu đ</td>
                      <td className="py-3 pr-4 font-mono">140 – 200 triệu đ</td>
                      <td className="py-3">Đình chỉ giao dịch 01–03 tháng; nộp lại số lợi bất chính</td>
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold">Cung cấp thông tin sai lệch / không công bố Bản cáo bạch đúng hạn</td>
                      <td className="py-3 pr-4 font-mono">50 – 75 triệu đ</td>
                      <td className="py-3 pr-4 font-mono font-bold text-red-700 dark:text-red-400">100 – 150 triệu đ</td>
                      <td className="py-3">Buộc cải chính thông tin, đình chỉ đợt chào bán</td>
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold">Mở sàn không phép; phát hành trái phép; mua bán dữ liệu tài khoản</td>
                      <td className="py-3 pr-4 font-mono">75 – 100 triệu đ</td>
                      <td className="py-3 pr-4 font-mono font-bold text-red-700 dark:text-red-400">150 – 200 triệu đ</td>
                      <td className="py-3">Buộc hủy đợt phát hành & hoàn tiền; tiêu hủy dữ liệu</td>
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold">Dùng crypto làm phương tiện thanh toán gây thiệt hại ≥ 100 triệu đ</td>
                      <td className="py-3 pr-4 font-mono text-red-700 dark:text-red-400 font-bold" colSpan={2}>
                        Điều 206 BLHS: 06 tháng – 20 năm tù (mốc 100tr / 300tr / 1 tỷ / 3 tỷ)
                      </td>
                      <td className="py-3">Dưới ngưỡng hình sự phạt hành chính theo NĐ 88/2019 & 143/2021</td>
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold">Chiếm đoạt qua mạng (rug-pull, hack ví) / Rửa tiền qua crypto</td>
                      <td className="py-3 pr-4 font-mono text-red-700 dark:text-red-400 font-bold" colSpan={2}>
                        Điều 290 BLHS (tới 20 năm tù ở mốc ≥ 500tr) • Điều 324 BLHS (tới 15 năm tù)
                      </td>
                      <td className="py-3">Phong tỏa liên ngành BTC – BCA – NHNN, tịch thu tài sản</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {/* ============================================================
            SECTION 6: LỘ TRÌNH LẬP PHÁP & HỎI ĐÁP (FAQ)
            ============================================================ */}
        {activeSection === 'timeline' && (
          <div className="space-y-6">
            <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 sm:p-6 space-y-5">
              <div>
                <h2 className="font-serif font-bold text-xl text-ink-950 dark:text-paper-50">
                  Dòng thời gian Lập pháp Tài sản số Việt Nam (2015 – 2027)
                </h2>
                <p className="text-xs text-ink-600 dark:text-ink-400 mt-1">
                  Hành trình chuyển dịch từ "vùng xám pháp lý" đến luật hóa, thí điểm có kiểm soát và vận hành thực tế.
                </p>
              </div>

              <ol className="relative border-l-2 border-paper-300 dark:border-ink-700 ml-3 space-y-5">
                {LEGAL_TIMELINE.map((m) => (
                  <li key={`${m.period}-${m.title}`} className="pl-6 relative">
                    <span className="w-3.5 h-3.5 rounded-full bg-[#146EBE] ring-4 ring-paper-50 dark:ring-ink-900 absolute -left-[8px] top-1" />
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-mono font-bold text-[#146EBE] dark:text-sky-400">
                        {m.date}
                      </span>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-paper-200 dark:bg-ink-800 text-ink-700 dark:text-paper-300">
                        {m.docCode}
                      </span>
                    </div>
                    <h3 className="font-serif font-bold text-base text-ink-950 dark:text-paper-50 mt-1">
                      {m.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-ink-700 dark:text-ink-300 mt-1 leading-relaxed">
                      {m.significance}
                    </p>
                  </li>
                ))}
              </ol>
            </section>

            {/* FAQ */}
            <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 sm:p-6 space-y-4">
              <h2 className="font-serif font-bold text-xl text-ink-950 dark:text-paper-50">
                Hỏi đáp Pháp lý Thực tiễn (FAQ)
              </h2>
              <div className="space-y-2.5">
                {LEGAL_FAQS.map((faq) => {
                  const isOpen = openFaqId === faq.id;
                  return (
                    <div
                      key={faq.id}
                      className="rounded-xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950/60 overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
                        className="w-full text-left px-4 py-3.5 flex items-center justify-between gap-3 font-semibold text-xs sm:text-sm text-ink-950 dark:text-paper-50"
                      >
                        <span>{faq.question}</span>
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4 shrink-0 text-ink-500" />
                        ) : (
                          <ChevronDown className="w-4 h-4 shrink-0 text-ink-500" />
                        )}
                      </button>
                      {isOpen && (
                        <div className="px-4 pb-4 space-y-2.5 text-xs sm:text-sm text-ink-700 dark:text-ink-300 leading-relaxed border-t border-paper-200 dark:border-ink-800 pt-3">
                          <p>{faq.answer}</p>
                          <div className="flex flex-wrap gap-1.5">
                            {faq.citations.map((cit) => (
                              <CitationBadge key={cit} text={cit} />
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* Ghi chú miễn trừ trách nhiệm học thuật */}
        <footer className="rounded-xl border border-paper-300 dark:border-ink-800 bg-paper-100/70 dark:bg-ink-900/60 p-4 text-[11px] sm:text-xs text-ink-600 dark:text-ink-400 leading-relaxed">
          <strong className="text-ink-800 dark:text-paper-200">Lưu ý học thuật & miễn trừ trách nhiệm:</strong>{' '}
          Nội dung tại chuyên mục <em>Pháp lý Tài sản số Việt Nam</em> được biên soạn cho mục đích nghiên cứu, tổng hợp chính sách và giáo dục phổ cập dựa trên các văn bản quy phạm pháp luật đã ban hành tính đến {LEGAL_LAST_UPDATED}. Nội dung này không thay thế ý kiến tư vấn pháp lý hoặc tư vấn thuế chính thức cho từng giao dịch cụ thể; doanh nghiệp và nhà đầu tư cần đối chiếu văn bản gốc tại Cổng Thông tin điện tử Chính phủ, Bộ Tài chính hoặc tham vấn luật sư hành nghề.
        </footer>
      </div>
    </LeftSidebarShell>
  );
};
