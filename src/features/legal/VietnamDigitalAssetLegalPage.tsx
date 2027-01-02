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
import { tx, type SupportedLanguage } from '../../core/i18n/i18nService.ts';
import { useTranslation } from '../../core/i18n/index.ts';
import {
  estimateDigitalAssetTax,
  LEGAL_LAST_UPDATED,
  type LegalDocLevel,
  type LegalTopicTag,
} from './digitalAssetLegalData.ts';
import {
  getComplianceProfiles,
  getLegalAnalysisThemes,
  getLegalDocuments,
  getLegalFaqs,
  getLegalLevelMeta,
  getLegalTimeline,
  getLegalTopicMeta,
} from './i18n/legalDataI18n.ts';
import { getLegalKeyNumbers, getVbplFiles } from './i18n/legalQuantI18n.ts';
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
import { resolvePrimaryVbpl } from './vbplRegistry.ts';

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

function formatVnd(amount: number, lang: SupportedLanguage): string {
  const formatted = Math.round(amount).toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US');
  if (lang === 'en') return `${formatted} VND`;
  if (lang === 'zh') return `${formatted} 越南盾`;
  return `${formatted} đ`;
}

export const VietnamDigitalAssetLegalPage: React.FC = () => {
  const { lang } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const activeSection = resolveSectionFromPath(location.pathname);
  const currentMeta = LEGAL_SECTIONS.find((s) => s.key === activeSection) ?? LEGAL_SECTIONS[0];

  const legalDocuments = useMemo(() => getLegalDocuments(lang), [lang]);
  const legalAnalysisThemes = useMemo(() => getLegalAnalysisThemes(lang), [lang]);
  const legalTimeline = useMemo(() => getLegalTimeline(lang), [lang]);
  const complianceProfiles = useMemo(() => getComplianceProfiles(lang), [lang]);
  const legalFaqs = useMemo(() => getLegalFaqs(lang), [lang]);
  const legalLevelMeta = useMemo(() => getLegalLevelMeta(lang), [lang]);
  const legalTopicMeta = useMemo(() => getLegalTopicMeta(lang), [lang]);
  const legalKeyNumbers = useMemo(() => getLegalKeyNumbers(lang), [lang]);
  const vbplFiles = useMemo(() => getVbplFiles(lang), [lang]);
  const vbplById = useMemo(() => new Map(vbplFiles.map((f) => [f.id, f])), [vbplFiles]);

  // Bộ lọc kho văn bản
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLevel, setSelectedLevel] = useState<LegalDocLevel | 'all'>('all');
  const [selectedTopic, setSelectedTopic] = useState<LegalTopicTag | 'all'>('all');
  const [selectedAudience, setSelectedAudience] = useState<'all' | 'individual' | 'organization'>('all');
  const [expandedDocId, setExpandedDocId] = useState<string>(legalDocuments[0]?.id ?? '');

  // Tab phòng mô phỏng định lượng (/con-so-mo-phong/)
  const [activeSimTab, setActiveSimTab] = useState<'atlas' | 'vasp' | 'tax' | 'sanctions' | 'all'>('atlas');

  // Tự động cuộn lên đầu trang khi chuyển phân khu
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [location.pathname]);

  const countdown = useMemo(() => computeTransitionCountdown(new Date()), []);

  // Chuyên đề phân tích đang chọn
  const [activeThemeId, setActiveThemeId] = useState<string>(legalAnalysisThemes[0]?.id ?? '');

  // Đối tượng tuân thủ đang chọn
  const [activeProfileId, setActiveProfileId] = useState<string>(complianceProfiles[0]?.id ?? '');

  // FAQ đang mở
  const [openFaqId, setOpenFaqId] = useState<string>(legalFaqs[0]?.id ?? '');

  // Công cụ ước tính thuế (Thông tư 32/2026/TT-BTC)
  const [investorType, setInvestorType] = useState<'retail_vn' | 'enterprise_vn' | 'foreign_org'>('retail_vn');
  const [sellValueM, setSellValueM] = useState<number>(500); // triệu VNĐ
  const [buyCostM, setBuyCostM] = useState<number>(400); // triệu VNĐ
  const [feeM, setFeeM] = useState<number>(2); // triệu VNĐ
  const [tradesCount, setTradesCount] = useState<number>(5);

  const filteredDocuments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return legalDocuments.filter((doc) => {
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
  }, [legalDocuments, searchQuery, selectedLevel, selectedTopic, selectedAudience]);

  const taxResult = useMemo(
    () =>
      estimateDigitalAssetTax({
        investorType,
        sellValueVnd: sellValueM * 1_000_000,
        buyCostVnd: buyCostM * 1_000_000,
        feeVnd: feeM * 1_000_000,
        tradesCount,
      }),
    [investorType, sellValueM, buyCostM, feeM, tradesCount, lang],
  );

  const activeTheme =
    legalAnalysisThemes.find((t) => t.id === activeThemeId) ?? legalAnalysisThemes[0];
  const activeProfile =
    complianceProfiles.find((p) => p.id === activeProfileId) ?? complianceProfiles[0];

  const currentSectionTitle = tx({
    vi: currentMeta.titleVi,
    en: currentMeta.titleEn,
    zh: currentMeta.titleZh,
  });

  const jsonLd = useMemo(
    () => [
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: tx({
          vi: 'Pháp lý Tài sản số Việt Nam — Luật, Nghị định, Thông tư & Phân tích Chuyên sâu',
          en: 'Vietnam Digital Asset Legal Framework — Laws, Decrees, Circulars & In-Depth Analysis',
          zh: '越南数字资产法律框架 — 法律、法令、通告与深度解析',
        }),
        description: tx({
          vi: 'Chuyên mục tập hợp hệ thống văn bản pháp lý và phân tích chuyên sâu về tài sản số, tài sản mã hóa tại Việt Nam: Luật 71/2025/QH15, Nghị quyết 05/2025/NQ-CP, Thông tư 15 & 32/2026/TT-BTC, Nghị định 284/2026/NĐ-CP.',
          en: 'Comprehensive legal repository and deep analysis of digital and crypto-asset regulations in Vietnam: Law 71/2025/QH15, Resolution 05/2025/NQ-CP, Circulars 15 & 32/2026/TT-BTC, and Decree 284/2026/NĐ-CP.',
          zh: '系统汇集越南数字资产与加密资产法律法规及深度解析：第71/2025/QH15号法、第05/2025/NQ-CP号决议、第15与32/2026/TT-BTC号通告及第284/2026/NĐ-CP号议定。',
        }),
        url: `https://vneconomics.com${currentMeta.path}`,
        inLanguage: lang === 'zh' ? 'zh-CN' : lang,
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: legalFaqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      },
    ],
    [currentMeta.path, lang, legalFaqs],
  );

  useSEO({
    title: tx({
      vi: `${currentSectionTitle} | Pháp lý Tài sản số VN — VNEconomics`,
      en: `${currentSectionTitle} | Vietnam Digital Asset Law — VNEconomics`,
      zh: `${currentSectionTitle} | 越南数字资产法律 — VNEconomics`,
    }),
    description: tx({
      vi: 'Chuyên mục tổng hợp đầy đủ Luật Công nghiệp công nghệ số 71/2025/QH15, Nghị quyết 05/2025/NQ-CP, Thông tư thuế 32/2026/TT-BTC, Thông tư kế toán 15/2026/TT-BTC, Nghị định xử phạt 284/2026/NĐ-CP và phân tích pháp lý chuyên sâu tại Việt Nam.',
      en: 'Complete hub for Vietnam’s Law on Digital Technology Industry 71/2025/QH15, Pilot Resolution 05/2025/NQ-CP, Tax Circular 32/2026/TT-BTC, Accounting Circular 15/2026/TT-BTC, Sanctions Decree 284/2026/NĐ-CP, and in-depth legal analysis.',
      zh: '全面汇总越南《数字技术产业法》71/2025/QH15、试点决议05/2025/NQ-CP、税务通告32/2026/TT-BTC、会计通告15/2026/TT-BTC、处罚议定284/2026/NĐ-CP及深度法律解析。',
    }),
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
        ? legalKeyNumbers.length
        : sec.key === 'documents'
          ? legalDocuments.length
          : sec.key === 'analysis'
            ? legalAnalysisThemes.length
            : sec.key === 'timeline'
              ? legalTimeline.length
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
            {
              label: tx({ vi: 'Văn bản gốc tải về', en: 'Official texts', zh: '原文法规下载' }),
              value: `${vbplFiles.length}`,
              sub: tx({ vi: '+ 6 Bộ biểu mẫu', en: '+ 6 Form Packs', zh: '+ 6 套官方表格' }),
            },
            {
              label: tx({ vi: 'Thuế TNCN / bán', en: 'PIT / Sale', zh: '个人卖出个税' }),
              value: tx({ vi: '0,1%', en: '0.1%', zh: '0.1%' }),
              sub: tx({ vi: 'Miễn GTGT (TT 32)', en: 'VAT-exempt (Circ. 32)', zh: '免增值税（通告32）' }),
            },
            {
              label: tx({ vi: 'Vốn sàn thí điểm', en: 'Pilot VASP Capital', zh: '试点交易所资本' }),
              value: tx({ vi: '10.000 tỷ', en: '10,000B VND', zh: '10万亿盾' }),
              sub: tx({ vi: 'Tối đa 05 VASP', en: 'Max 05 VASPs', zh: '最多 05 家 VASP' }),
            },
            {
              label: tx({ vi: 'Phạt ngoài sàn', en: 'Off-Exchange Fine', zh: '场外交易罚款' }),
              value: tx({ vi: '30–100tr', en: '30–100M VND', zh: '3,000万–1亿' }),
              sub: tx({ vi: 'NĐ 284/2026/NĐ-CP', en: 'Decree 284/2026', zh: '第284/2026号议定' }),
            },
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
              {tx({ vi: 'Pháp lý Tài sản số VN', en: 'VN Digital Asset Law', zh: '越南数字资产法律' })}
            </Link>
            {activeSection !== 'overview' && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-ink-400" />
                <span className="font-bold text-ink-950 dark:text-paper-50">
                  {currentSectionTitle}
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-[11px] text-ink-500 font-medium mr-1">
              {tx({ vi: 'Chuyển nhanh đối tượng:', en: 'Quick audience switch:', zh: '快速切换受众：' })}
            </span>
            {[
              {
                key: 'personal' as const,
                path: '/phap-ly-tai-san-so/ca-nhan/',
                label: tx({ vi: 'Cá nhân', en: 'Individuals', zh: '个人投资者' }),
                icon: User,
              },
              {
                key: 'transition' as const,
                path: '/phap-ly-tai-san-so/lo-trinh-chuyen-doi-ca-nhan/',
                label: tx({
                  vi: `Mốc 24/06/2027 (${countdown.remainingDays} ngày)`,
                  en: `Jun 24, 2027 (${countdown.remainingDays}d left)`,
                  zh: `2027/06/24 节点（剩 ${countdown.remainingDays} 天）`,
                }),
                icon: CalendarClock,
              },
              {
                key: 'organization' as const,
                path: '/phap-ly-tai-san-so/to-chuc/',
                label: tx({ vi: 'Tổ chức & VASP', en: 'Organizations & VASPs', zh: '机构与 VASP' }),
                icon: Building2,
              },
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
                    {tx({ vi: 'Chuyên mục 01 • Cá nhân', en: 'Track 01 • Individuals', zh: '专栏 01 • 个人投资者' })}
                  </span>
                  <h2 className="font-serif font-bold text-xl text-ink-950 dark:text-paper-50 group-hover:text-[#146EBE] transition-colors">
                    {tx({
                      vi: 'Tôi là Nhà đầu tư Cá nhân',
                      en: 'I am an Individual Investor',
                      zh: '我是个人投资者',
                    })}
                  </h2>
                  <p className="text-xs sm:text-sm text-ink-700 dark:text-ink-300 leading-relaxed">
                    {tx({
                      vi: 'Quyền sở hữu dân sự (Luật 71), lộ trình chuyển tiếp 06 tháng, thuế TNCN 0,1%/lần bán (TT 32 & 41), 15 dấu hiệu tránh khóa tài khoản (Điều 33a Luật 23/2026), khung phạt cá nhân 30–100 triệu đồng (NĐ 284) và quy định Cá nhân nước ngoài.',
                      en: 'Civil ownership rights (Law 71), the 6-month transition roadmap, 0.1% PIT per sale (Circulars 32 & 41), 15 AML flags to avoid account freezes (Article 33a, Law 23/2026), 30–100M VND individual penalties (Decree 284), and rules for foreign individuals.',
                      zh: '民事所有权（第71号法）、6个月过渡期路线图、单次卖出0.1%个税（通告32与41）、避免封户的15项反洗钱特征（第23/2026号法第33a条）、个人3,000万–1亿盾罚款（第284号议定）及外籍个人规定。',
                    })}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#146EBE] dark:text-sky-400">
                  {tx({ vi: 'Mở Chuyên mục Cá nhân', en: 'Open Individual Hub', zh: '进入个人专栏' })}{' '}
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </Link>

              <Link
                to="/phap-ly-tai-san-so/to-chuc/"
                className="group rounded-2xl border-2 border-teal-300/90 dark:border-teal-800 bg-gradient-to-br from-teal-50 via-white to-paper-50 dark:from-teal-950/35 dark:via-ink-900 dark:to-ink-900 p-5 sm:p-6 flex flex-col justify-between gap-4 hover:border-teal-700 transition-all shadow-xs"
              >
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-teal-700/15 text-teal-800 dark:text-teal-300">
                    <Building2 className="w-3.5 h-3.5" />
                    {tx({
                      vi: 'Chuyên mục 02 • Tổ chức & Doanh nghiệp',
                      en: 'Track 02 • Organizations & Enterprises',
                      zh: '专栏 02 • 机构与企业',
                    })}
                  </span>
                  <h2 className="font-serif font-bold text-xl text-ink-950 dark:text-paper-50 group-hover:text-teal-700 dark:group-hover:text-teal-300 transition-colors">
                    {tx({
                      vi: 'Tôi là Tổ chức, Doanh nghiệp, VASP hoặc Quỹ',
                      en: 'I am an Enterprise, VASP, or Fund',
                      zh: '我是机构、企业、VASP 或基金',
                    })}
                  </h2>
                  <p className="text-xs sm:text-sm text-ink-700 dark:text-ink-300 leading-relaxed">
                    {tx({
                      vi: 'Thủ tục cấp phép sàn 10.000 tỷ (tối đa 05 VASP, QĐ 96/QĐ-BTC), phát hành RWA (Mẫu 01 Bản cáo bạch), TNDN 20% vs 0,1%, khấu trừ thuế hàng tháng (Mẫu 01/TSMH), kế toán ngoại bảng (TT 15), lưu máy chủ VN 10 năm và chế tài 200 triệu đồng.',
                      en: '10,000B VND VASP licensing (max 05 exchanges, Decision 96/QĐ-BTC), RWA token issuance (Prospectus Form 01), 20% vs. 0.1% CIT, monthly tax withholding (Form 01/TSMH), off-balance-sheet custody accounting (Circular 15), 10-year VN server retention, and 200M VND sanctions.',
                      zh: '10万亿盾交易所牌照审批（最多05家VASP，决定96/QĐ-BTC）、RWA发行（表格01招股书）、20%与0.1%企业税、按月代扣税（表格01/TSMH）、表外托管会计（通告15）、越南境内服务器留存10年及2亿盾处罚。',
                    })}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 dark:text-teal-400">
                  {tx({ vi: 'Mở Chuyên mục Tổ chức', en: 'Open Organization Hub', zh: '进入机构专栏' })}{' '}
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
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
                  {tx({
                    vi: 'Đếm ngược 06 tháng chuyển tiếp kể từ ngày cấp phép SCEX (24/12/2026)',
                    en: '6-month transition countdown from SCEX licensing date (Dec 24, 2026)',
                    zh: '自 SCEX 获牌日（2026年12月24日）起的 06 个月过渡期倒计时',
                  })}
                </div>
                <h3 className="font-serif font-bold text-base sm:text-lg text-ink-950 dark:text-paper-50 group-hover:text-[#146EBE] transition-colors">
                  {tx({
                    vi: (
                      <>
                        Sau ngày <span className="font-mono text-red-700 dark:text-red-400">24/06/2027</span>: Hành vi nào trên sàn quốc tế bị phạt 30–100 triệu đồng?
                      </>
                    ),
                    en: (
                      <>
                        After <span className="font-mono text-red-700 dark:text-red-400">June 24, 2027</span>: Which offshore exchange activities face 30–100M VND fines?
                      </>
                    ),
                    zh: (
                      <>
                        <span className="font-mono text-red-700 dark:text-red-400">2027年6月24日</span>之后：哪些境外交易所行为将面临 3,000万–1亿越南盾罚款？
                      </>
                    ),
                  })}
                </h3>
                <p className="text-xs text-ink-700 dark:text-ink-300">
                  {tx({
                    vi: 'Đối chiếu 12 thói quen giao dịch (Spot, Futures, P2P, Ví lạnh, DeFi, Link Ref/KOL) và công cụ tự rà soát rủi ro cá nhân.',
                    en: 'Compare 12 trading habits (Spot, Futures, P2P, Cold Wallets, DeFi, Ref Links/KOL) plus an interactive personal risk self-check.',
                    zh: '对照 12 种常见交易习惯（现货、合约、P2P、冷钱包、DeFi、返佣链接/KOL）并附带个人合规风险自查工具。',
                  })}
                </p>
              </div>
              <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1 shrink-0 border-t sm:border-t-0 pt-2.5 sm:pt-0 border-amber-200/70 dark:border-amber-800/50">
                <span className="font-serif font-bold text-2xl text-red-700 dark:text-red-400 tabular-nums">
                  {tx({
                    vi: `Còn ${countdown.remainingDays} ngày`,
                    en: `${countdown.remainingDays} days left`,
                    zh: `剩余 ${countdown.remainingDays} 天`,
                  })}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-900 dark:text-amber-300">
                  {tx({ vi: 'Tự rà soát ngay', en: 'Run self-check now', zh: '立即自查' })}{' '}
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>

            {/* 4 Trụ cột kiến trúc pháp lý Việt Nam 2026-2027 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                {
                  icon: Landmark,
                  color: '#1D4ED8',
                  tag: tx({
                    vi: 'Trụ cột 1 • Định danh Dân sự',
                    en: 'Pillar 1 • Civil Recognition',
                    zh: '支柱 1 • 民事财产权定性',
                  }),
                  title: tx({
                    vi: 'Luật Công nghiệp Công nghệ số 71/2025/QH15',
                    en: 'Law on Digital Technology Industry 71/2025/QH15',
                    zh: '《数字技术产业法》71/2025/QH15',
                  }),
                  desc: tx({
                    vi: 'Có hiệu lực từ 01/01/2026. Điều 46–47 lần đầu luật hóa Tài sản số (gồm Tài sản ảo, Tài sản mã hóa, Tài sản số khác) là tài sản theo Bộ luật Dân sự, tách bạch với chứng khoán và tiền pháp định.',
                    en: 'Effective Jan 1, 2026. Articles 46–47 codify Digital Assets (Virtual Assets, Crypto-Assets, and Other Digital Assets) as property under the Civil Code, clearly separated from securities and fiat currency.',
                    zh: '自2026年1月1日起施行。第46–47条首次将数字资产（虚拟资产、加密资产及其他数字资产）纳入《民法典》财产范畴，并与证券及法定货币明确区分。',
                  }),
                  cta: tx({ vi: 'Xem kho văn bản', en: 'Browse legal corpus', zh: '浏览法规原文库' }),
                  to: '/phap-ly-tai-san-so/he-thong-van-ban/',
                },
                {
                  icon: Building2,
                  color: '#0F766E',
                  tag: tx({
                    vi: 'Trụ cột 2 • Thí điểm Thị trường',
                    en: 'Pillar 2 • Market Pilot',
                    zh: '支柱 2 • 交易所试点机制',
                  }),
                  title: tx({
                    vi: 'Nghị quyết 05/2025/NQ-CP & Cấp phép SCEX',
                    en: 'Resolution 05/2025/NQ-CP & SCEX Licensing',
                    zh: '第05/2025/NQ-CP号决议与 SCEX 获牌',
                  }),
                  desc: tx({
                    vi: 'Thí điểm thị trường tài sản mã hóa 5 năm (2025–2030) với vốn sàn tối thiểu 10.000 tỷ đồng, lưu ký tách biệt ví lạnh đa chữ ký. Cuối 12/2026 cấp phép sàn đầu tiên SCEX, bước vào vận hành thực tế từ 2027.',
                    en: '5-year crypto-asset market pilot (2025–2030) requiring VND 10,000B minimum charter capital and segregated multi-sig cold wallet custody. First exchange SCEX licensed late Dec 2026, entering live operation in 2027.',
                    zh: '为期5年（2025–2030）的加密资产市场试点，要求交易所最低实缴资本10万亿越南盾并实行多签冷钱包隔离托管。2026年12月底批准首家交易所 SCEX，2027年正式投入运营。',
                  }),
                  cta: tx({ vi: 'Đọc phân tích sâu', en: 'Read deep-dive analyses', zh: '阅读深度解析' }),
                  to: '/phap-ly-tai-san-so/phan-tich-chuyen-sau/',
                },
                {
                  icon: Calculator,
                  color: '#7C3AED',
                  tag: tx({
                    vi: 'Trụ cột 3 • Thuế & Kế toán',
                    en: 'Pillar 3 • Tax & Accounting',
                    zh: '支柱 3 • 税务与会计规范',
                  }),
                  title: tx({
                    vi: 'Thông tư 32/2026, 41/2026 & 15/2026/TT-BTC',
                    en: 'Circulars 32/2026, 41/2026 & 15/2026/TT-BTC',
                    zh: '第32/2026、41/2026与15/2026/TT-BTC号通告',
                  }),
                  desc: tx({
                    vi: 'Miễn thuế GTGT khi chuyển nhượng; thuế TNCN 0,1%/lần chuyển nhượng cho cá nhân (sàn khấu trừ tại nguồn); TNDN 0,1% tổ chức nước ngoài và 20% lợi nhuận ròng cho doanh nghiệp Việt Nam.',
                    en: 'VAT-exempt crypto transfers; 0.1% PIT per sale for individuals (withheld at source by licensed exchanges); 0.1% CIT on revenue for foreign organizations and 20% CIT on net profit for Vietnamese enterprises.',
                    zh: '加密资产转让免征增值税；个人每次卖出由交易所代扣0.1%个税；境外机构按交易额缴纳0.1%企业税，越南境内企业按净利润缴纳20%企业税。',
                  }),
                  cta: tx({ vi: 'Mở công cụ tính thuế', en: 'Open tax estimator', zh: '打开税额测算工具' }),
                  to: '/phap-ly-tai-san-so/thue-ke-toan/',
                },
                {
                  icon: Gavel,
                  color: '#DC2626',
                  tag: tx({
                    vi: 'Trụ cột 4 • Chế tài & AML/KYC',
                    en: 'Pillar 4 • Sanctions & AML/KYC',
                    zh: '支柱 4 • 行政处罚与反洗钱',
                  }),
                  title: tx({
                    vi: 'Nghị định 284/2026/NĐ-CP & Quy chế 3 Bộ',
                    en: 'Decree 284/2026/NĐ-CP & 3-Ministry Coordination',
                    zh: '第284/2026/NĐ-CP号议定与三部委联动',
                  }),
                  desc: tx({
                    vi: 'Phạt 30–50 triệu đồng khi giao dịch ngoài sàn cấp phép; 70–100 triệu khi mua sản phẩm chỉ dành cho NĐT nước ngoài; tới 200 triệu với tổ chức. Giám sát liên ngành BTC – BCA – NHNN từ 30/12/2026.',
                    en: 'VND 30–50M fine for off-exchange trading; VND 70–100M for buying foreign-only offerings; up to VND 200M for organizations. Joint MOF–MPS–SBV supervision effective Dec 30, 2026.',
                    zh: '场外非持牌交易罚款3,000万–5,000万盾；违规购买仅限外资产品罚款7,000万–1亿盾；机构最高罚2亿盾。财政部—公安部—国家银行自2026年12月30日起跨部门联合监管。',
                  }),
                  cta: tx({ vi: 'Xem ma trận tuân thủ', en: 'View compliance matrix', zh: '查看合规矩阵' }),
                  to: '/phap-ly-tai-san-so/che-tai-tuan-thu/',
                },
              ].map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <article
                    key={pillar.to}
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
                  {tx({
                    vi: 'Phân biệt nhanh 4 khái niệm dễ nhầm lẫn trong Luật Việt Nam',
                    en: 'Quick Distinction: 4 Commonly Confused Concepts in Vietnamese Law',
                    zh: '快速辨析越南法律中 4 个易混淆概念',
                  })}
                </h2>
                <p className="text-xs text-ink-600 dark:text-ink-400 mt-1">
                  {tx({
                    vi: 'Căn cứ Luật 71/2025/QH15, Nghị định 52/2024/NĐ-CP và Luật Chứng khoán.',
                    en: 'Based on Law 71/2025/QH15, Decree 52/2024/NĐ-CP, and the Law on Securities.',
                    zh: '依据第71/2025/QH15号法、第52/2024/NĐ-CP号议定及《证券法》。',
                  })}
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-[13px]">
                  <thead>
                    <tr className="border-b border-paper-300 dark:border-ink-700 text-ink-600 dark:text-ink-400">
                      <th className="py-2.5 pr-4 font-bold">
                        {tx({ vi: 'Loại tài sản / Công cụ', en: 'Asset / Instrument Type', zh: '资产 / 工具类别' })}
                      </th>
                      <th className="py-2.5 pr-4 font-bold">
                        {tx({ vi: 'Căn cứ pháp lý', en: 'Legal Basis', zh: '法律依据' })}
                      </th>
                      <th className="py-2.5 pr-4 font-bold">
                        {tx({ vi: 'Được dùng thanh toán?', en: 'Legal Means of Payment?', zh: '可否用于支付？' })}
                      </th>
                      <th className="py-2.5 font-bold">
                        {tx({ vi: 'Cơ quan quản lý chính', en: 'Primary Regulator', zh: '主要监管机构' })}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-paper-200 dark:divide-ink-800 text-ink-800 dark:text-paper-200">
                    <tr>
                      <td className="py-3 pr-4 font-semibold">
                        {tx({
                          vi: 'Tài sản mã hóa (Crypto / Token blockchain)',
                          en: 'Crypto-Assets (Crypto / Blockchain Tokens)',
                          zh: '加密资产（加密货币 / 区块链代币）',
                        })}
                      </td>
                      <td className="py-3 pr-4 space-x-1 space-y-1">
                        <CitationBadge
                          text={tx({
                            vi: 'Điều 47 Luật 71/2025/QH15',
                            en: 'Art. 47 Law 71/2025/QH15',
                            zh: '第71/2025/QH15号法第47条',
                          })}
                        />
                        <CitationBadge
                          text={tx({
                            vi: 'Nghị quyết 05/2025/NQ-CP',
                            en: 'Resolution 05/2025/NQ-CP',
                            zh: '第05/2025/NQ-CP号决议',
                          })}
                        />
                      </td>
                      <td className="py-3 pr-4">
                        <span className="inline-flex px-2 py-0.5 rounded bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300 font-bold">
                          {tx({ vi: 'KHÔNG (Bị cấm)', en: 'NO (Prohibited)', zh: '否（严禁）' })}
                        </span>
                      </td>
                      <td className="py-3">
                        {tx({
                          vi: 'Bộ Tài chính (UBCKNN) phối hợp BCA & NHNN',
                          en: 'Ministry of Finance (SSC) with MPS & SBV',
                          zh: '财政部（国家证委会）协同公安部与国家银行',
                        })}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold">
                        {tx({
                          vi: 'Tài sản ảo (vật phẩm số, điểm thưởng trao đổi)',
                          en: 'Virtual Assets (digital items, exchangeable points)',
                          zh: '虚拟资产（游戏道具、可兑换积分）',
                        })}
                      </td>
                      <td className="py-3 pr-4">
                        <CitationBadge
                          text={tx({
                            vi: 'Điều 47 Luật 71/2025/QH15',
                            en: 'Art. 47 Law 71/2025/QH15',
                            zh: '第71/2025/QH15号法第47条',
                          })}
                        />
                      </td>
                      <td className="py-3 pr-4">
                        <span className="inline-flex px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 font-bold">
                          {tx({ vi: 'Không phải tiền tệ', en: 'Not currency', zh: '非法定货币' })}
                        </span>
                      </td>
                      <td className="py-3">
                        {tx({
                          vi: 'Bộ KH&CN & Bộ chuyên ngành',
                          en: 'Ministry of Science & Technology & line ministries',
                          zh: '科技部及相关主管部门',
                        })}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold">
                        {tx({
                          vi: 'Tiền điện tử (E-money: Ví điện tử, thẻ trả trước VNĐ)',
                          en: 'E-Money (E-wallets, VND prepaid cards)',
                          zh: '电子货币（电子钱包、越南盾预付卡）',
                        })}
                      </td>
                      <td className="py-3 pr-4">
                        <CitationBadge
                          text={tx({
                            vi: 'Nghị định 52/2024/NĐ-CP',
                            en: 'Decree 52/2024/NĐ-CP',
                            zh: '第52/2024/NĐ-CP号议定',
                          })}
                        />
                      </td>
                      <td className="py-3 pr-4">
                        <span className="inline-flex px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-bold">
                          {tx({ vi: 'CÓ (Hợp pháp 1:1 VNĐ)', en: 'YES (Lawful 1:1 VND)', zh: '是（合法 1:1 锚定越南盾）' })}
                        </span>
                      </td>
                      <td className="py-3">
                        {tx({
                          vi: 'Ngân hàng Nhà nước Việt Nam (NHNN)',
                          en: 'State Bank of Vietnam (SBV)',
                          zh: '越南国家银行（SBV）',
                        })}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold">
                        {tx({
                          vi: 'Chứng khoán & Công cụ tài chính truyền thống',
                          en: 'Securities & Traditional Financial Instruments',
                          zh: '证券与传统金融工具',
                        })}
                      </td>
                      <td className="py-3 pr-4">
                        <CitationBadge
                          text={tx({
                            vi: 'Điều 47 Luật 71/2025/QH15',
                            en: 'Art. 47 Law 71/2025/QH15',
                            zh: '第71/2025/QH15号法第47条',
                          })}
                        />
                      </td>
                      <td className="py-3 pr-4">
                        <span className="inline-flex px-2 py-0.5 rounded bg-paper-200 dark:bg-ink-800 text-ink-700 dark:text-paper-300 font-bold">
                          {tx({ vi: 'Không (Tài sản tài chính)', en: 'No (Financial asset)', zh: '否（金融资产）' })}
                        </span>
                      </td>
                      <td className="py-3">
                        {tx({
                          vi: 'Bộ Tài chính / Ủy ban Chứng khoán Nhà nước',
                          en: 'Ministry of Finance / State Securities Commission',
                          zh: '财政部 / 国家证券委员会',
                        })}
                      </td>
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
                    {tx({
                      vi: '6 Con số Pháp định Trọng yếu & 3 Phòng Mô phỏng Định lượng',
                      en: '6 Key Statutory Figures & 3 Quantitative Simulators',
                      zh: '6 大核心法定数字与 3 个定量模拟器',
                    })}
                  </h2>
                  <p className="text-xs text-ink-600 dark:text-ink-400 mt-0.5">
                    {tx({
                      vi: `Trích từ bộ ${legalKeyNumbers.length} chỉ số định lượng gốc — bấm sang phòng mô phỏng để kéo thử tham số vốn, thuế và mức phạt.`,
                      en: `Excerpted from the full ${legalKeyNumbers.length}-figure statutory atlas — open the simulators to model capital, tax, and penalty scenarios.`,
                      zh: `节选自完整 ${legalKeyNumbers.length} 项法定指标库 — 点击进入模拟实验室调整资本、税负与处罚参数。`,
                    })}
                  </p>
                </div>
                <Link
                  to="/phap-ly-tai-san-so/con-so-mo-phong/"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#146EBE] text-white text-xs font-bold hover:bg-[#0F5A9E] transition-colors"
                >
                  <span>
                    {tx({
                      vi: `Mở đủ ${legalKeyNumbers.length} Con số & 3 Bộ Mô phỏng`,
                      en: `Open All ${legalKeyNumbers.length} Figures & 3 Simulators`,
                      zh: `查看全部 ${legalKeyNumbers.length} 项数字与 3 套模拟器`,
                    })}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {legalKeyNumbers.slice(0, 6).map((item) => (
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
                  {tx({
                    vi: '6 Chuyên đề Phân tích Pháp lý Chuyên sâu',
                    en: '6 Deep-Dive Legal Analyses',
                    zh: '六大深度法律解析专题',
                  })}
                </h2>
                <Link
                  to="/phap-ly-tai-san-so/phan-tich-chuyen-sau/"
                  className="text-xs font-bold text-[#146EBE] dark:text-sky-400 hover:underline inline-flex items-center gap-1"
                >
                  {tx({ vi: 'Đọc toàn bộ chuyên đề', en: 'Read all analyses', zh: '阅读全部专题' })}{' '}
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {legalAnalysisThemes.map((theme) => (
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
                  {
                    id: 'atlas' as const,
                    icon: Hash,
                    label: tx({
                      vi: `1. Từ điển ${legalKeyNumbers.length} Con số`,
                      en: `1. ${legalKeyNumbers.length}-Figure Atlas`,
                      zh: `1. ${legalKeyNumbers.length} 项法定数字词典`,
                    }),
                  },
                  {
                    id: 'vasp' as const,
                    icon: Building2,
                    label: tx({
                      vi: '2. Thẩm định Sàn 10.000 tỷ',
                      en: '2. 10,000B VASP License Check',
                      zh: '2. 10万亿盾交易所牌照审查',
                    }),
                  },
                  {
                    id: 'tax' as const,
                    icon: Calculator,
                    label: tx({
                      vi: '3. So sánh Thuế 0,1% vs 20%',
                      en: '3. Tax 0.1% vs. 20% Crossover',
                      zh: '3. 0.1% 与 20% 税负对比',
                    }),
                  },
                  {
                    id: 'sanctions' as const,
                    icon: Gavel,
                    label: tx({
                      vi: '4. Chẩn đoán Chế tài & AML',
                      en: '4. Sanctions & AML Diagnostics',
                      zh: '4. 处罚与反洗钱诊断',
                    }),
                  },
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
                <span>
                  {activeSimTab === 'all'
                    ? tx({ vi: 'Chế độ từng Tab gọn', en: 'Compact Tab Mode', zh: '精简标签模式' })
                    : tx({ vi: 'Mở tất cả cùng lúc', en: 'Expand All Tools', zh: '同时展开全部工具' })}
                </span>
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
                    placeholder={tx({
                      vi: 'Tìm theo số hiệu (71/2025, 05/2025, 32/2026, 284/2026...), nội dung hoặc cơ quan ban hành...',
                      en: 'Search by code (71/2025, 05/2025, 32/2026, 284/2026...), content, or issuing authority...',
                      zh: '按文号（71/2025、05/2025、32/2026、284/2026…）、内容或颁布机构检索…',
                    })}
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 text-xs sm:text-sm text-ink-900 dark:text-paper-100 focus:outline-none focus:ring-2 focus:ring-[#146EBE]/30"
                  />
                </div>
                <select
                  aria-label={tx({ vi: 'Lọc theo cấp văn bản', en: 'Filter by document level', zh: '按法规层级筛选' })}
                  value={selectedLevel}
                  onChange={(e) => setSelectedLevel(e.target.value as LegalDocLevel | 'all')}
                  className="px-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 text-xs font-medium text-ink-800 dark:text-paper-200"
                >
                  <option value="all">
                    {tx({
                      vi: `Tất cả cấp văn bản (${legalDocuments.length})`,
                      en: `All document levels (${legalDocuments.length})`,
                      zh: `全部法规层级 (${legalDocuments.length})`,
                    })}
                  </option>
                  {(Object.keys(legalLevelMeta) as LegalDocLevel[]).map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {legalLevelMeta[lvl].label}
                    </option>
                  ))}
                </select>
                <select
                  aria-label={tx({ vi: 'Lọc theo đối tượng áp dụng', en: 'Filter by target audience', zh: '按适用对象筛选' })}
                  value={selectedAudience}
                  onChange={(e) => setSelectedAudience(e.target.value as 'all' | 'individual' | 'organization')}
                  className="px-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 text-xs font-medium text-ink-800 dark:text-paper-200"
                >
                  <option value="all">
                    {tx({
                      vi: 'Mọi đối tượng (Cá nhân & Tổ chức)',
                      en: 'All audiences (Individuals & Orgs)',
                      zh: '全部适用对象（个人与机构）',
                    })}
                  </option>
                  <option value="individual">
                    {tx({
                      vi: 'Liên quan Nhà đầu tư Cá nhân',
                      en: 'Relevant to Individual Investors',
                      zh: '个人投资者相关',
                    })}
                  </option>
                  <option value="organization">
                    {tx({
                      vi: 'Trọng tâm Tổ chức & VASP',
                      en: 'Focused on Organizations & VASPs',
                      zh: '机构与 VASP 重点适用',
                    })}
                  </option>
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
                  {tx({ vi: 'Tất cả chủ đề', en: 'All topics', zh: '全部主题' })}
                </button>
                {(Object.keys(legalTopicMeta) as LegalTopicTag[]).map((tag) => (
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
                    {legalTopicMeta[tag].label}
                  </button>
                ))}
              </div>
            </div>

            <div className="text-xs text-ink-600 dark:text-ink-400">
              {tx({
                vi: (
                  <>
                    Hiển thị <strong>{filteredDocuments.length}</strong> / {legalDocuments.length} văn bản pháp lý cốt lõi.
                  </>
                ),
                en: (
                  <>
                    Showing <strong>{filteredDocuments.length}</strong> of {legalDocuments.length} core legal instruments.
                  </>
                ),
                zh: (
                  <>
                    显示 <strong>{filteredDocuments.length}</strong> / {legalDocuments.length} 份核心法规文件。
                  </>
                ),
              })}
            </div>

            <div className="space-y-3.5">
              {filteredDocuments.map((doc) => {
                const isExpanded = expandedDocId === doc.id;
                const levelMeta = legalLevelMeta[doc.level];
                const rawVbpl = resolvePrimaryVbpl(doc.code);
                const headerVbpl = rawVbpl ? vbplById.get(rawVbpl.id) ?? rawVbpl : undefined;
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
                            {tx({
                              vi: `Hiệu lực: ${doc.effectiveDate}`,
                              en: `Effective: ${doc.effectiveDate}`,
                              zh: `生效日：${doc.effectiveDate}`,
                            })}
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
                            title={tx({
                              vi: `Tải ngay văn bản gốc: ${doc.code}`,
                              en: `Download official text (VN): ${doc.code}`,
                              zh: `立即下载法规原文（越文版）：${doc.code}`,
                            })}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#146EBE]/10 hover:bg-[#146EBE] text-[#146EBE] hover:text-white dark:bg-sky-500/15 dark:text-sky-300 dark:hover:bg-sky-600 dark:hover:text-white text-[11px] font-bold transition-colors"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">
                              {tx({ vi: 'Tải gốc', en: 'Original', zh: '下载原文' })}
                            </span>
                          </a>
                        )}
                        <button
                          type="button"
                          aria-label={
                            isExpanded
                              ? tx({ vi: 'Thu gọn chi tiết văn bản', en: 'Collapse document details', zh: '收起法规详情' })
                              : tx({ vi: 'Mở rộng chi tiết văn bản', en: 'Expand document details', zh: '展开法规详情' })
                          }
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
                            <span className="text-ink-500 dark:text-ink-400 block">
                              {tx({ vi: 'Tên đầy đủ', en: 'Full Official Title', zh: '完整名称' })}
                            </span>
                            <strong className="text-ink-900 dark:text-paper-100">{doc.fullTitle}</strong>
                          </div>
                          <div>
                            <span className="text-ink-500 dark:text-ink-400 block">
                              {tx({ vi: 'Ngày ban hành / Hiệu lực', en: 'Issued / Effective Date', zh: '颁布 / 生效日期' })}
                            </span>
                            <strong className="text-ink-900 dark:text-paper-100">
                              {doc.issuedDate} → {doc.effectiveDate}
                            </strong>
                          </div>
                          <div>
                            <span className="text-ink-500 dark:text-ink-400 block">
                              {tx({ vi: 'Trạng thái áp dụng', en: 'Implementation Status', zh: '实施状态' })}
                            </span>
                            <strong className="text-emerald-700 dark:text-emerald-400">{doc.statusNote}</strong>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <h4 className="font-bold text-ink-950 dark:text-paper-50 flex items-center gap-1.5">
                            <FileText className="w-4 h-4 text-[#146EBE]" />
                            {tx({
                              vi: 'Điều khoản & Nội dung trọng tâm',
                              en: 'Key Articles & Core Provisions',
                              zh: '核心条款与主要内容',
                            })}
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
                            {tx({
                              vi: 'Phân tích Pháp lý & Kinh tế Chuyên sâu',
                              en: 'In-Depth Legal & Economic Analysis',
                              zh: '深度法律与经济解析',
                            })}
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
                              {tx({ vi: 'Đối tượng chịu tác động', en: 'Affected Entities', zh: '受影响主体' })}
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
                              {tx({
                                vi: 'Checklist Tuân thủ Khuyến nghị',
                                en: 'Recommended Compliance Checklist',
                                zh: '建议合规自查清单',
                              })}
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
                                #{legalTopicMeta[t].label}
                              </span>
                            ))}
                          </div>
                          {(() => {
                            if (headerVbpl) return <VbplDownloadLink doc={headerVbpl} />;
                            if (doc.downloadUrl) {
                              return (
                                <a
                                  href={doc.downloadUrl}
                                  download
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#146EBE] hover:bg-[#0F5A9E] text-white text-[11px] font-bold transition-colors"
                                >
                                  <Download className="w-3.5 h-3.5" />
                                  {tx({ vi: 'Tải toàn văn gốc', en: 'Download full original text', zh: '下载法规全文' })}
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
                                {tx({ vi: 'Tra cứu Cổng văn bản', en: 'View Official Portal', zh: '查阅官方门户' })}{' '}
                                <ExternalLink className="w-3.5 h-3.5" />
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
                  {tx({
                    vi: 'Không tìm thấy văn bản nào khớp với bộ lọc hiện tại. Hãy thử xóa từ khóa hoặc chọn "Tất cả chủ đề".',
                    en: 'No legal documents match the current filters. Try clearing your search query or selecting "All topics".',
                    zh: '未找到符合当前筛选条件的法规文件。请尝试清空关键词或选择“全部主题”。',
                  })}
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
              {legalAnalysisThemes.map((theme) => {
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
                  {tx({
                    vi: 'Nhận định Điều hành (Executive Summary)',
                    en: 'Executive Summary',
                    zh: '核心研判摘要 (Executive Summary)',
                  })}
                </strong>
                {activeTheme.executiveSummary}
              </div>

              <div className="space-y-3.5">
                <h3 className="font-serif font-bold text-lg text-ink-950 dark:text-paper-50">
                  {tx({
                    vi: 'Luận điểm Phân tích & Căn cứ Trực tiếp',
                    en: 'Key Findings & Direct Statutory Basis',
                    zh: '核心论点与直接法律依据',
                  })}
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
                    {tx({
                      vi: 'Khoảng trống & Rủi ro Thực tiễn',
                      en: 'Regulatory Gaps & Practical Risks',
                      zh: '监管空白与实务风险',
                    })}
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
                    {tx({
                      vi: 'Khuyến nghị Hành động & Tuân thủ',
                      en: 'Actionable Compliance Recommendations',
                      zh: '行动建议与合规指引',
                    })}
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
                  {tx({
                    vi: 'Biểu thuế Tài sản mã hóa theo Thông tư 32/2026/TT-BTC',
                    en: 'Crypto-Asset Tax Schedule under Circular 32/2026/TT-BTC',
                    zh: '第32/2026/TT-BTC号通告加密资产税率表',
                  })}
                </h2>
                <p className="text-xs text-ink-600 dark:text-ink-400 mt-1">
                  {tx({
                    vi: 'Hiệu lực từ 27/03/2026, phối hợp cơ chế khấu trừ tại nguồn theo Thông tư 41/2026/TT-BTC và kế toán theo Thông tư 15/2026/TT-BTC.',
                    en: 'Effective March 27, 2026, operating alongside withholding rules under Circular 41/2026/TT-BTC and accounting standards under Circular 15/2026/TT-BTC.',
                    zh: '自2026年3月27日起施行，与第41/2026/TT-BTC号通告源泉扣缴机制及第15/2026/TT-BTC号通告会计规范协同适用。',
                  })}
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-[13px]">
                  <thead>
                    <tr className="border-b border-paper-300 dark:border-ink-700 text-ink-600 dark:text-ink-400">
                      <th className="py-2.5 pr-4 font-bold">
                        {tx({ vi: 'Đối tượng nộp thuế', en: 'Taxpayer Category', zh: '纳税主体' })}
                      </th>
                      <th className="py-2.5 pr-4 font-bold">
                        {tx({ vi: 'Thuế GTGT', en: 'VAT', zh: '增值税 (VAT)' })}
                      </th>
                      <th className="py-2.5 pr-4 font-bold">
                        {tx({ vi: 'Thuế Thu nhập (TNCN / TNDN)', en: 'Income Tax (PIT / CIT)', zh: '所得税（个税 / 企税）' })}
                      </th>
                      <th className="py-2.5 font-bold">
                        {tx({ vi: 'Phương thức khấu trừ & Kê khai', en: 'Withholding & Filing Mechanism', zh: '扣缴与申报方式' })}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-paper-200 dark:divide-ink-800 text-ink-800 dark:text-paper-200">
                    <tr>
                      <td className="py-3 pr-4 font-semibold">
                        {tx({
                          vi: 'Cá nhân (Cư trú & Không cư trú)',
                          en: 'Individuals (Resident & Non-Resident)',
                          zh: '个人投资者（居民与非居民）',
                        })}
                      </td>
                      <td className="py-3 pr-4 text-emerald-700 dark:text-emerald-400 font-bold">
                        {tx({ vi: 'Không chịu thuế', en: 'VAT Exempt', zh: '免征增值税' })}
                      </td>
                      <td className="py-3 pr-4">
                        {tx({
                          vi: (
                            <>
                              <strong>TNCN 0,1%</strong> trên giá trị chuyển nhượng từng lần
                            </>
                          ),
                          en: (
                            <>
                              <strong>0.1% PIT</strong> on gross transfer value per sale
                            </>
                          ),
                          zh: (
                            <>
                              按每次转让金额缴纳 <strong>0.1% 个人所得税</strong>
                            </>
                          ),
                        })}
                      </td>
                      <td className="py-3">
                        {tx({
                          vi: 'Sàn cấp phép khấu trừ, kê khai & nộp thay (TT 41/2026)',
                          en: 'Withheld, declared & remitted by licensed VASP (Circ. 41/2026)',
                          zh: '由持牌交易所代扣代缴并申报（通告 41/2026）',
                        })}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold">
                        {tx({ vi: 'Tổ chức nước ngoài', en: 'Foreign Organizations', zh: '境外机构' })}
                      </td>
                      <td className="py-3 pr-4 text-emerald-700 dark:text-emerald-400 font-bold">
                        {tx({ vi: 'Không chịu thuế', en: 'VAT Exempt', zh: '免征增值税' })}
                      </td>
                      <td className="py-3 pr-4">
                        {tx({
                          vi: (
                            <>
                              <strong>TNDN 0,1%</strong> trên doanh thu chuyển nhượng từng lần
                            </>
                          ),
                          en: (
                            <>
                              <strong>0.1% CIT</strong> on transfer revenue per sale
                            </>
                          ),
                          zh: (
                            <>
                              按每次转让收入缴纳 <strong>0.1% 企业所得税</strong>
                            </>
                          ),
                        })}
                      </td>
                      <td className="py-3">
                        {tx({
                          vi: 'Sàn cấp phép tại VN khấu trừ & nộp thay theo từng giao dịch',
                          en: 'Withheld & remitted per trade by VN licensed VASP',
                          zh: '由越南持牌交易所按笔代扣代缴',
                        })}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold">
                        {tx({
                          vi: 'Doanh nghiệp thành lập tại Việt Nam',
                          en: 'Vietnam-Incorporated Enterprises',
                          zh: '在越南设立的境内企业',
                        })}
                      </td>
                      <td className="py-3 pr-4 text-emerald-700 dark:text-emerald-400 font-bold">
                        {tx({ vi: 'Không chịu thuế*', en: 'VAT Exempt*', zh: '免征增值税*' })}
                      </td>
                      <td className="py-3 pr-4">
                        {tx({
                          vi: (
                            <>
                              <strong>TNDN 20%</strong> trên thu nhập chịu thuế (Giá bán − Giá mua − Chi phí hợp lệ)
                            </>
                          ),
                          en: (
                            <>
                              <strong>20% CIT</strong> on taxable net income (Proceeds − Cost Basis − Legitimate Fees)
                            </>
                          ),
                          zh: (
                            <>
                              按应税净所得缴纳 <strong>20% 企业所得税</strong>（卖价 − 购入成本 − 合规费用）
                            </>
                          ),
                        })}
                      </td>
                      <td className="py-3">
                        {tx({
                          vi: 'Hạch toán theo TT 15/2026 & TT 99/2025; tự kê khai quyết toán TNDN',
                          en: 'Account under Circulars 15/2026 & 99/2025; self-declare & finalize CIT',
                          zh: '依通告15/2026与99/2025入账；自行申报与汇算清缴企税',
                        })}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="text-[11px] text-ink-500 dark:text-ink-400">
                {tx({
                  vi: '* Lưu ý: Chỉ hoạt động chuyển nhượng/kinh doanh tài sản mã hóa không chịu thuế GTGT; các dịch vụ phụ trợ thu phí (phí giao dịch, phí lưu ký...) của sàn vẫn chịu thuế GTGT theo quy định chung.',
                  en: '* Note: Only the transfer/trading of crypto-assets is VAT-exempt; fee-based ancillary services (trading fees, custody fees, etc.) charged by exchanges remain subject to standard VAT.',
                  zh: '* 注：仅加密资产转让与买卖本身免征增值税；交易所收取的交易手续费、托管费等配套服务费仍按现行规定缴纳增值税。',
                })}
              </p>
            </section>

            {/* Công cụ ước tính thuế tương tác */}
            <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 sm:p-6 space-y-5">
              <div className="flex items-center gap-2">
                <Calculator className="w-5 h-5 text-violet-600 dark:text-violet-400" />
                <h2 className="font-serif font-bold text-xl text-ink-950 dark:text-paper-50">
                  {tx({
                    vi: 'Công cụ Ước tính Nghĩa vụ Thuế Tài sản mã hóa (TT 32/2026/TT-BTC)',
                    en: 'Crypto-Asset Tax Liability Estimator (Circular 32/2026/TT-BTC)',
                    zh: '加密资产税额测算工具（第32/2026/TT-BTC号通告）',
                  })}
                </h2>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-ink-700 dark:text-paper-300 block">
                      {tx({
                        vi: '1. Chọn nhóm đối tượng nộp thuế',
                        en: '1. Select taxpayer category',
                        zh: '1. 选择纳税主体类别',
                      })}
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        {
                          id: 'retail_vn' as const,
                          label: tx({ vi: 'Cá nhân (0,1%)', en: 'Individual (0.1%)', zh: '个人 (0.1%)' }),
                        },
                        {
                          id: 'enterprise_vn' as const,
                          label: tx({ vi: 'DN Việt Nam (20%)', en: 'VN Enterprise (20%)', zh: '越南企业 (20%)' }),
                        },
                        {
                          id: 'foreign_org' as const,
                          label: tx({ vi: 'Tổ chức NN (0,1%)', en: 'Foreign Org (0.1%)', zh: '境外机构 (0.1%)' }),
                        },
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
                        {tx({
                          vi: 'Tổng giá trị bán / chuyển nhượng (Triệu VNĐ)',
                          en: 'Total sell / transfer proceeds (Million VND)',
                          zh: '卖出 / 转让总金额（百万越南盾）',
                        })}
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
                        {tx({
                          vi: 'Tổng giá vốn mua vào (Triệu VNĐ)',
                          en: 'Total purchase cost basis (Million VND)',
                          zh: '购入总成本（百万越南盾）',
                        })}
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
                        {tx({
                          vi: 'Phí giao dịch & lưu ký hợp lệ (Triệu VNĐ)',
                          en: 'Legitimate trading & custody fees (Million VND)',
                          zh: '合规交易与托管费用（百万越南盾）',
                        })}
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
                        {tx({
                          vi: 'Số lệnh bán thực hiện',
                          en: 'Number of sell orders executed',
                          zh: '执行卖出笔数',
                        })}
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
                    {tx({
                      vi: `Kết quả Ước tính • ${taxResult.legalBasis}`,
                      en: `Estimated Tax Output • ${taxResult.legalBasis}`,
                      zh: `测算结果 • ${taxResult.legalBasis}`,
                    })}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl bg-paper-100 dark:bg-ink-900 p-3">
                      <div className="text-[11px] text-ink-500 dark:text-ink-400">
                        {tx({ vi: 'Thuế phải nộp ước tính', en: 'Estimated Income Tax', zh: '预计应缴所得税' })}
                      </div>
                      <div className="font-serif font-bold text-lg sm:text-xl text-violet-700 dark:text-violet-300 tabular-nums mt-0.5">
                        {formatVnd(taxResult.incomeTaxVnd, lang)}
                      </div>
                      <div className="text-[10px] text-ink-500 mt-0.5">{taxResult.taxRateLabel}</div>
                    </div>
                    <div className="rounded-xl bg-paper-100 dark:bg-ink-900 p-3">
                      <div className="text-[11px] text-ink-500 dark:text-ink-400">
                        {tx({ vi: 'Thuế GTGT chuyển nhượng', en: 'Transfer VAT', zh: '转让增值税' })}
                      </div>
                      <div className="font-serif font-bold text-lg sm:text-xl text-emerald-700 dark:text-emerald-400 tabular-nums mt-0.5">
                        {formatVnd(0, lang)}
                      </div>
                      <div className="text-[10px] text-ink-500 mt-0.5">
                        {tx({ vi: 'Không chịu thuế GTGT', en: 'Exempt from VAT', zh: '免征增值税' })}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-xs border-t border-paper-200 dark:border-ink-800 pt-3">
                    <div className="flex justify-between">
                      <span className="text-ink-600 dark:text-ink-400">
                        {tx({ vi: 'Lãi / Lỗ trước thuế:', en: 'Pre-tax Profit / Loss:', zh: '税前盈亏：' })}
                      </span>
                      <strong
                        className={`font-mono ${
                          taxResult.netProfitBeforeTaxVnd >= 0
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-red-600 dark:text-red-400'
                        }`}
                      >
                        {formatVnd(taxResult.netProfitBeforeTaxVnd, lang)}
                      </strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-ink-600 dark:text-ink-400">
                        {tx({ vi: 'Lãi / Lỗ ròng sau thuế:', en: 'After-tax Net Profit / Loss:', zh: '税后净盈亏：' })}
                      </span>
                      <strong className="font-mono text-ink-950 dark:text-paper-50">
                        {formatVnd(taxResult.netProfitAfterTaxVnd, lang)}
                      </strong>
                    </div>
                    {taxResult.effectiveRateOnProfitPct !== null && (
                      <div className="flex justify-between">
                        <span className="text-ink-600 dark:text-ink-400">
                          {tx({
                            vi: 'Thuế suất hiệu dụng trên lãi ròng:',
                            en: 'Effective Tax Rate on Net Profit:',
                            zh: '净利润实际有效税率：',
                          })}
                        </span>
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
                  {tx({
                    vi: 'Ma trận Hạch toán Kế toán theo Thông tư 15/2026/TT-BTC & Thông tư 99/2025/TT-BTC',
                    en: 'Accounting Matrix under Circular 15/2026/TT-BTC & Circular 99/2025/TT-BTC',
                    zh: '第15/2026/TT-BTC与第99/2025/TT-BTC号通告会计核算矩阵',
                  })}
                </h2>
                <p className="text-xs text-ink-600 dark:text-ink-400 mt-1">
                  {tx({
                    vi: 'Ban hành ngày 04/03/2026 — Lưu ý: Nguyên tắc kế toán độc lập với cách xác định nghĩa vụ thuế theo Thông tư 32/2026/TT-BTC.',
                    en: 'Issued March 4, 2026 — Note: Accounting recognition principles operate independently from tax liability rules under Circular 32/2026/TT-BTC.',
                    zh: '2026年3月4日颁布 — 注意：会计确认原则独立于第32/2026/TT-BTC号通告规定的纳税义务计算方法。',
                  })}
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs sm:text-[13px]">
                {[
                  {
                    role: tx({
                      vi: '1. VASP — Quản lý Tài sản Lưu ký của Khách hàng',
                      en: '1. VASP — Client Custodied Assets',
                      zh: '1. VASP — 客户托管加密资产',
                    }),
                    rule: tx({
                      vi: 'Bắt buộc quản lý tách biệt hoàn toàn ngoài Bảng cân đối kế toán (KHÔNG ghi nhận là tài sản của VASP). Mở sổ chi tiết theo từng khách hàng, từng mã tài sản mã hóa và thuyết minh rõ trên BCTC.',
                      en: 'Must be strictly segregated off-balance-sheet (NOT recognized as VASP assets). Maintain detailed sub-ledgers by client and token symbol with full financial statement disclosures.',
                      zh: '必须完全表外隔离管理（不得确认为 VASP 自有资产）。须按客户及币种设立明细账，并在财务报表附注中充分披露。',
                    }),
                  },
                  {
                    role: tx({
                      vi: '2. VASP — Hoạt động Tự doanh & Dịch vụ Môi giới/Lưu ký',
                      en: '2. VASP — Proprietary Trading & Brokerage/Custody Services',
                      zh: '2. VASP — 自营业务与经纪/托管服务',
                    }),
                    rule: tx({
                      vi: 'Doanh thu phí dịch vụ ghi nhận vào TK Doanh thu bán hàng và cung cấp dịch vụ. Hoạt động tự doanh hạch toán doanh thu, chi phí và trích lập dự phòng rủi ro tương tự kinh doanh chứng khoán / đầu tư tài chính.',
                      en: 'Service fee revenue is booked under Sales & Service Revenue. Proprietary trading records revenues, expenses, and impairment provisions analogously to securities trading / financial investments.',
                      zh: '手续费收入计入销售与提供劳务收入科目；自营业务收入、成本及减值准备参照证券自营或金融投资准则进行核算。',
                    }),
                  },
                  {
                    role: tx({
                      vi: '3. Tổ chức Phát hành Tài sản mã hóa (gắn Tài sản thực)',
                      en: '3. Crypto-Asset Issuers (Real-Asset Backed / RWA)',
                      zh: '3. 加密资产发行机构（锚定现实资产 RWA）',
                    }),
                    rule: tx({
                      vi: 'Hạch toán theo bản chất kinh tế của nghĩa vụ phát sinh đối với người nắm giữ token: nếu mang bản chất huy động vốn phải hoàn trả/cam kết nghĩa vụ thì ghi nhận tương tự khoản vay hoặc nợ phải trả.',
                      en: 'Accounted based on the economic substance of obligations owed to token holders: if structured as capital raising with repayment/redemption duties, recognize analogously to borrowings or liabilities.',
                      zh: '按对代币持有人的经济义务实质入账：若实质属于需偿还或履约的融资安排，应参照借款或负债科目确认。',
                    }),
                  },
                  {
                    role: tx({
                      vi: '4. Doanh nghiệp Việt Nam Đầu tư Tài sản mã hóa',
                      en: '4. Vietnamese Enterprises Investing in Crypto-Assets',
                      zh: '4. 投资加密资产的越南境内企业',
                    }),
                    rule: tx({
                      vi: 'Ghi nhận tương tự khoản đầu tư tài chính ngắn hạn hoặc dài hạn tùy mục đích nắm giữ; theo dõi đầy đủ giá gốc chứng từ trên sàn cấp phép để xác định thu nhập chịu thuế TNDN 20%.',
                      en: 'Recognize analogously to short-term or long-term financial investments depending on holding intent; retain full historical cost vouchers from licensed exchanges to substantiate 20% CIT taxable income.',
                      zh: '根据持有目的参照短期或长期金融投资入账；完整保存持牌交易所的历史成本凭证，以准确核算 20% 企业所得税应税所得。',
                    }),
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
              {complianceProfiles.map((prof) => {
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
                    {tx({
                      vi: 'Hành vi Được phép & Bảo vệ',
                      en: 'Permitted & Protected Activities',
                      zh: '允许与受法律保护的行为',
                    })}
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
                    {tx({
                      vi: 'Hành vi Bị cấm / Hạn chế Nghiêm ngặt',
                      en: 'Prohibited / Strictly Restricted Activities',
                      zh: '严禁或严格受限的行为',
                    })}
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
                    {tx({ vi: 'Nghĩa vụ Thuế & Kế toán', en: 'Tax & Accounting Obligations', zh: '税务与会计义务' })}
                  </div>
                  <p className="text-ink-800 dark:text-paper-200 leading-relaxed">{activeProfile.taxObligation}</p>
                </div>
                <div className="rounded-xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950/60 p-4 space-y-1">
                  <div className="font-bold text-red-700 dark:text-red-300 uppercase text-[11px] tracking-wider">
                    {tx({ vi: 'Khung Chế tài Chính', en: 'Primary Penalty Exposure', zh: '主要处罚框架' })}
                  </div>
                  <p className="text-ink-800 dark:text-paper-200 leading-relaxed">{activeProfile.keyPenalties}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-paper-200 dark:border-ink-800">
                <span className="text-xs font-semibold text-ink-500 dark:text-ink-400 mr-1">
                  {tx({ vi: 'Căn cứ & tải văn bản gốc:', en: 'Legal basis & original texts:', zh: '法律依据与原文下载：' })}
                </span>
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
                  {tx({
                    vi: 'Biểu Khung Chế tài Định lượng: Nghị định 284/2026/NĐ-CP & Bộ luật Hình sự',
                    en: 'Quantitative Sanctions Schedule: Decree 284/2026/NĐ-CP & Penal Code',
                    zh: '定量处罚阶梯表：第284/2026/NĐ-CP号议定与《刑法典》',
                  })}
                </h2>
                <p className="text-xs text-ink-600 dark:text-ink-400 mt-1">
                  {tx({
                    vi: 'Theo Khoản 1 Điều 4 NĐ 284/2026/NĐ-CP: Mức phạt tiền đối với Cá nhân bằng 1/2 mức phạt Tổ chức (tối đa 100 triệu đồng cá nhân / 200 triệu đồng tổ chức).',
                    en: 'Under Clause 1, Article 4 of Decree 284/2026/NĐ-CP: Fines for Individuals equal 1/2 of Organization fines (statutory cap: VND 100M for individuals / VND 200M for organizations).',
                    zh: '根据第284/2026/NĐ-CP号议定第4条第1款：个人罚款金额为机构罚款的 1/2（法定上限：个人 1 亿越南盾 / 机构 2 亿越南盾）。',
                  })}
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-[13px]">
                  <thead>
                    <tr className="border-b border-paper-300 dark:border-ink-700 text-ink-600 dark:text-ink-400">
                      <th className="py-2.5 pr-4 font-bold">
                        {tx({ vi: 'Nhóm hành vi vi phạm', en: 'Violation Category', zh: '违法行为类别' })}
                      </th>
                      <th className="py-2.5 pr-4 font-bold">
                        {tx({ vi: 'Khung phạt Cá nhân', en: 'Individual Fine', zh: '个人罚款幅度' })}
                      </th>
                      <th className="py-2.5 pr-4 font-bold">
                        {tx({ vi: 'Khung phạt Tổ chức', en: 'Organization Fine', zh: '机构罚款幅度' })}
                      </th>
                      <th className="py-2.5 font-bold">
                        {tx({ vi: 'Chế tài bổ sung / Hình sự', en: 'Additional / Criminal Sanctions', zh: '附加措施 / 刑事责任' })}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-paper-200 dark:divide-ink-800 text-ink-800 dark:text-paper-200">
                    <tr>
                      <td className="py-3 pr-4 font-semibold">
                        {tx({
                          vi: 'Giao dịch không qua VASP được Bộ Tài chính cấp phép',
                          en: 'Trading outside a MOF-licensed VASP',
                          zh: '未通过财政部持牌 VASP 进行交易',
                        })}
                      </td>
                      <td className="py-3 pr-4 font-mono font-bold text-amber-700 dark:text-amber-400">
                        {tx({ vi: '30 – 50 triệu đ', en: '30 – 50M VND', zh: '3,000万 – 5,000万盾' })}
                      </td>
                      <td className="py-3 pr-4 font-mono">
                        {tx({ vi: '60 – 100 triệu đ', en: '60 – 100M VND', zh: '6,000万 – 1亿盾' })}
                      </td>
                      <td className="py-3">
                        {tx({
                          vi: 'Buộc chấm dứt vi phạm, nộp lại số lợi bất hợp pháp',
                          en: 'Mandatory cessation & disgorgement of illegal gains',
                          zh: '责令停止违法行为，没收违法所得',
                        })}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold">
                        {tx({
                          vi: 'VASP mở tài khoản không thực hiện xác minh KYC',
                          en: 'VASP opening accounts without proper KYC verification',
                          zh: 'VASP 未履行 KYC 身份核验即开户',
                        })}
                      </td>
                      <td className="py-3 pr-4 font-mono">
                        {tx({ vi: '25 – 35 triệu đ', en: '25 – 35M VND', zh: '2,500万 – 3,500万盾' })}
                      </td>
                      <td className="py-3 pr-4 font-mono font-bold text-amber-700 dark:text-amber-400">
                        {tx({ vi: '50 – 70 triệu đ', en: '50 – 70M VND', zh: '5,000万 – 7,000万盾' })}
                      </td>
                      <td className="py-3">
                        {tx({
                          vi: 'Buộc khắc phục KYC/CDD; chế tài Luật PCRT',
                          en: 'Mandatory KYC/CDD remediation; AML Law sanctions',
                          zh: '责令补全 KYC/CDD 核验；叠加《反洗钱法》处罚',
                        })}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold">
                        {tx({
                          vi: 'Giao dịch token chưa được phép / chỉ dành cho NĐT nước ngoài',
                          en: 'Trading unauthorized tokens / foreign-only offerings',
                          zh: '交易未获准代币或仅限外资认购的产品',
                        })}
                      </td>
                      <td className="py-3 pr-4 font-mono font-bold text-red-700 dark:text-red-400">
                        {tx({ vi: '70 – 100 triệu đ', en: '70 – 100M VND', zh: '7,000万 – 1亿盾' })}
                      </td>
                      <td className="py-3 pr-4 font-mono">
                        {tx({ vi: '140 – 200 triệu đ', en: '140 – 200M VND', zh: '1.4亿 – 2亿盾' })}
                      </td>
                      <td className="py-3">
                        {tx({
                          vi: 'Đình chỉ giao dịch 01–03 tháng; nộp lại số lợi bất chính',
                          en: '1–3 month trading suspension; disgorgement of illicit profits',
                          zh: '暂停交易 01–03 个月；没收非法收益',
                        })}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold">
                        {tx({
                          vi: 'Cung cấp thông tin sai lệch / không công bố Bản cáo bạch đúng hạn',
                          en: 'False disclosures / failing to publish Prospectus on time',
                          zh: '提供虚假信息 / 未按期披露招股说明书',
                        })}
                      </td>
                      <td className="py-3 pr-4 font-mono">
                        {tx({ vi: '50 – 75 triệu đ', en: '50 – 75M VND', zh: '5,000万 – 7,500万盾' })}
                      </td>
                      <td className="py-3 pr-4 font-mono font-bold text-red-700 dark:text-red-400">
                        {tx({ vi: '100 – 150 triệu đ', en: '100 – 150M VND', zh: '1亿 – 1.5亿盾' })}
                      </td>
                      <td className="py-3">
                        {tx({
                          vi: 'Buộc cải chính thông tin, đình chỉ đợt chào bán',
                          en: 'Mandatory correction & offering suspension',
                          zh: '责令更正信息并暂停发行募集',
                        })}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold">
                        {tx({
                          vi: 'Mở sàn không phép; phát hành trái phép; mua bán dữ liệu tài khoản',
                          en: 'Unlicensed exchange; illegal token issuance; trading account data',
                          zh: '无牌开设交易所；非法发行代币；买卖账户数据',
                        })}
                      </td>
                      <td className="py-3 pr-4 font-mono">
                        {tx({ vi: '75 – 100 triệu đ', en: '75 – 100M VND', zh: '7,500万 – 1亿盾' })}
                      </td>
                      <td className="py-3 pr-4 font-mono font-bold text-red-700 dark:text-red-400">
                        {tx({ vi: '150 – 200 triệu đ', en: '150 – 200M VND', zh: '1.5亿 – 2亿盾' })}
                      </td>
                      <td className="py-3">
                        {tx({
                          vi: 'Buộc hủy đợt phát hành & hoàn tiền; tiêu hủy dữ liệu',
                          en: 'Mandatory issuance cancellation & investor refund; data destruction',
                          zh: '责令取消发行并退还资金；销毁非法数据',
                        })}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold">
                        {tx({
                          vi: 'Dùng crypto làm phương tiện thanh toán gây thiệt hại ≥ 100 triệu đ',
                          en: 'Using crypto as payment causing damage ≥ 100M VND',
                          zh: '使用加密资产作为支付手段造成损失 ≥ 1 亿盾',
                        })}
                      </td>
                      <td className="py-3 pr-4 font-mono text-red-700 dark:text-red-400 font-bold" colSpan={2}>
                        {tx({
                          vi: 'Điều 206 BLHS: 06 tháng – 20 năm tù (mốc 100tr / 300tr / 1 tỷ / 3 tỷ)',
                          en: 'Art. 206 Penal Code: 6 months – 20 years prison (100M / 300M / 1B / 3B thresholds)',
                          zh: '《刑法典》第206条：06个月–20年徒刑（1亿 / 3亿 / 10亿 / 30亿起刑点）',
                        })}
                      </td>
                      <td className="py-3">
                        {tx({
                          vi: 'Dưới ngưỡng hình sự phạt hành chính theo NĐ 88/2019 & 143/2021',
                          en: 'Below criminal threshold: administrative fines under Decrees 88/2019 & 143/2021',
                          zh: '未达刑事标准者按第88/2019与143/2021号议定处行政罚款',
                        })}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold">
                        {tx({
                          vi: 'Chiếm đoạt qua mạng (rug-pull, hack ví) / Rửa tiền qua crypto',
                          en: 'Cyber misappropriation (rug-pull, wallet hack) / Crypto money laundering',
                          zh: '网络侵占（跑路/盗币）或利用加密资产洗钱',
                        })}
                      </td>
                      <td className="py-3 pr-4 font-mono text-red-700 dark:text-red-400 font-bold" colSpan={2}>
                        {tx({
                          vi: 'Điều 290 BLHS (tới 20 năm tù ở mốc ≥ 500tr) • Điều 324 BLHS (tới 15 năm tù)',
                          en: 'Art. 290 Penal Code (up to 20 yrs at ≥ 500M) • Art. 324 (up to 15 yrs)',
                          zh: '《刑法典》第290条（≥5亿最高判20年）• 第324条（最高判15年）',
                        })}
                      </td>
                      <td className="py-3">
                        {tx({
                          vi: 'Phong tỏa liên ngành BTC – BCA – NHNN, tịch thu tài sản',
                          en: 'Joint MOF–MPS–SBV asset freeze & confiscation',
                          zh: '财政部—公安部—国家银行跨部门冻结并没收资产',
                        })}
                      </td>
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
                  {tx({
                    vi: 'Dòng thời gian Lập pháp Tài sản số Việt Nam (2015 – 2027)',
                    en: 'Vietnam Digital Asset Legislative Timeline (2015 – 2027)',
                    zh: '越南数字资产立法演进时间线（2015 – 2027）',
                  })}
                </h2>
                <p className="text-xs text-ink-600 dark:text-ink-400 mt-1">
                  {tx({
                    vi: 'Hành trình chuyển dịch từ "vùng xám pháp lý" đến luật hóa, thí điểm có kiểm soát và vận hành thực tế.',
                    en: 'The transition from a legal gray zone to full statutory codification, controlled market pilot, and live enforcement.',
                    zh: '从“法律灰色地带”走向立法确权、受控市场试点与全面落地监管的完整历程。',
                  })}
                </p>
              </div>

              <ol className="relative border-l-2 border-paper-300 dark:border-ink-700 ml-3 space-y-5">
                {legalTimeline.map((m) => (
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
                {tx({
                  vi: 'Hỏi đáp Pháp lý Thực tiễn (FAQ)',
                  en: 'Practical Legal Q&A (FAQ)',
                  zh: '实务法律常见问答 (FAQ)',
                })}
              </h2>
              <div className="space-y-2.5">
                {legalFaqs.map((faq) => {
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
          {tx({
            vi: (
              <>
                <strong className="text-ink-800 dark:text-paper-200">Lưu ý học thuật & miễn trừ trách nhiệm:</strong>{' '}
                Nội dung tại chuyên mục <em>Pháp lý Tài sản số Việt Nam</em> được biên soạn cho mục đích nghiên cứu, tổng hợp chính sách và giáo dục phổ cập dựa trên các văn bản quy phạm pháp luật đã ban hành tính đến {LEGAL_LAST_UPDATED}. Nội dung này không thay thế ý kiến tư vấn pháp lý hoặc tư vấn thuế chính thức cho từng giao dịch cụ thể; doanh nghiệp và nhà đầu tư cần đối chiếu văn bản gốc tại Cổng Thông tin điện tử Chính phủ, Bộ Tài chính hoặc tham vấn luật sư hành nghề.
              </>
            ),
            en: (
              <>
                <strong className="text-ink-800 dark:text-paper-200">Academic Note & Legal Disclaimer:</strong>{' '}
                Content in the <em>Vietnam Digital Asset Legal Framework</em> hub is compiled for research, policy synthesis, and public education based on statutory instruments issued through {LEGAL_LAST_UPDATED}. It does not constitute formal legal or tax advice for any specific transaction; enterprises and investors should verify official texts via the Government Portal and Ministry of Finance or consult licensed legal counsel.
              </>
            ),
            zh: (
              <>
                <strong className="text-ink-800 dark:text-paper-200">学术声明与免责条款：</strong>{' '}
                <em>越南数字资产法律框架</em>专栏内容基于截至 {LEGAL_LAST_UPDATED} 已颁布的法律法规整理编写，仅供政策研究、综合参考与公众普法教育之用，不构成针对任何具体交易的正式法律或税务意见；企业与投资者应以越南政府门户网站及财政部发布的原文为准，或咨询执业律师。
              </>
            ),
          })}
        </footer>
      </div>
    </LeftSidebarShell>
  );
};
