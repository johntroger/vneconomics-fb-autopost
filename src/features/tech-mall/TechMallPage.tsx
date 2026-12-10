import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  Atom,
  Award,
  Blocks,
  Bookmark,
  Bot,
  Box,
  Car,
  Check,
  CheckCircle2,
  ChevronDown,
  Cloud,
  Code2,
  Cpu,
  Database,
  ExternalLink,
  FileText,
  Filter,
  GraduationCap,
  GitCompareArrows,
  HeartPulse,
  HelpCircle,
  House,
  Info,
  KeyRound,
  Landmark,
  Layers,
  LayoutGrid,
  Leaf,
  List,
  Plane,
  Radio,
  Search,
  Server,
  SlidersHorizontal,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Sprout,
  Users,
  Gamepad2,
  Star,
  Store,
  Trash2,
  Workflow,
  X,
  Zap,
} from 'lucide-react';
import { useTranslation } from '../../core/i18n/index.ts';
import { useSEO } from '../../core/seo/useSEO.ts';
import {
  getTechCategoryBySlug,
  TECH_CATEGORIES,
  TECH_COST_LABELS,
  TECH_MALL_FAQS,
  TECH_MATURITY_LABELS,
  TECH_PRODUCTS,
  type TechCostModel,
  type TechDivision,
  type TechMaturity,
  type TechProductItem,
} from './techCatalogData.ts';
import { tx } from '../../core/i18n/i18nService.ts';
import {
  activeFilterCount,
  buildItemMeta,
  COUNTRY_LABELS,
  EMPTY_FILTERS,
  facetCounts,
  INDUSTRY_GROUPS,
  matchesFilters,
  MIN_SCORE_OPTIONS,
  parseFilters,
  PRICE_LABELS,
  serializeFilters,
  sortItems,
  STRENGTH_LABELS,
  toggleValue,
  YEAR_LABELS,
  type Label3,
  type PriceKind,
  type StrengthKey,
  type TechFilterState,
  type TechItemMeta,
  type TechSortMode,
  type YearBucket,
} from './techFilters.ts';
import {
  applyZhTechCategoriesOverlay,
  applyZhTechOverlay,
  useZhTechData,
} from '../../core/data/zhCatalogExtras.ts';

type PdpTab = 'overview' | 'specs' | 'economy' | 'pros_cons';

const SAVED_STORAGE_KEY = 'vne_tech_mall_saved_v1';
const COMPARE_STORAGE_KEY = 'vne_tech_mall_compare_v1';
const PAGE_SIZE = 20;

function readStoredSlugs(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function writeStoredSlugs(key: string, slugs: string[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(slugs));
  } catch {
    // Ignore storage quota errors
  }
}

function renderCategoryIcon(iconKey: string, className = 'w-4 h-4'): React.ReactNode {
  switch (iconKey) {
    case 'plane':
      return <Plane className={className} />;
    case 'bot':
      return <Bot className={className} />;
    case 'key':
      return <KeyRound className={className} />;
    case 'box':
      return <Box className={className} />;
    case 'cpu':
      return <Cpu className={className} />;
    case 'blocks':
      return <Blocks className={className} />;
    case 'atom':
      return <Atom className={className} />;
    case 'cloud':
      return <Cloud className={className} />;
    case 'shield':
      return <ShieldCheck className={className} />;
    case 'database':
      return <Database className={className} />;
    case 'zap':
      return <Zap className={className} />;
    case 'radio':
      return <Radio className={className} />;
    case 'heart':
      return <HeartPulse className={className} />;
    case 'server':
      return <Server className={className} />;
    case 'sparkles':
      return <Sparkles className={className} />;
    case 'workflow':
      return <Workflow className={className} />;
    case 'landmark':
      return <Landmark className={className} />;
    case 'leaf':
      return <Leaf className={className} />;
    case 'code':
      return <Code2 className={className} />;
    case 'store':
      return <Store className={className} />;
    case 'graduation':
      return <GraduationCap className={className} />;
    case 'car':
      return <Car className={className} />;
    case 'home':
      return <House className={className} />;
    case 'sprout':
      return <Sprout className={className} />;
    case 'users':
      return <Users className={className} />;
    case 'gamepad':
      return <Gamepad2 className={className} />;
    default:
      return <Layers className={className} />;
  }
}

/** Tên ngắn cho ảnh bìa thẻ: bỏ phần mô tả trong ngoặc để không lặp lại tên đầy đủ ngay bên dưới. */
function shortTitle(title: string): string {
  const short = title.replace(/\s*[（(].*$/, '').trim();
  return short.length >= 3 ? short : title;
}

/** Dãy số trang gọn: 1 … 4 5 6 … 20 (0 là dấu ba chấm). */
function pageWindow(current: number, total: number): number[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set([1, total, current - 1, current, current + 1]);
  if (current <= 3) [2, 3, 4].forEach((p) => pages.add(p));
  if (current >= total - 2) [total - 3, total - 2, total - 1].forEach((p) => pages.add(p));
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((x, y) => x - y);
  const out: number[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push(0);
    out.push(p);
  });
  return out;
}

function getAverageScore(item: TechProductItem): string {
  const s = item.scores;
  const avg = (s.maturity + s.deployEase + s.costEfficiency + s.security + s.economicImpact) / 5;
  return avg.toFixed(1);
}

function buildProductFaqs(item: TechProductItem, isEn: boolean, isZh = false): Array<{ q: string; a: string }> {
  const title = isEn ? item.titleEn : item.titleVi;
  const tldr = isEn ? item.tldrEn : item.tldrVi;
  const price = isEn ? item.priceNoteEn : item.priceNoteVi;
  const cons = (isEn ? item.considerationsEn : item.considerationsVi).join('; ');
  if (isZh) {
    return [
      { q: `${title} 是什么以及用于什么场景？`, a: tldr },
      { q: `${title} 的参考成本或商业许可模式是什么？`, a: price },
      {
        q: `在部署或投资 ${title} 之前需要注意什么？`,
        a: cons || '建议在实际部署前核对供应商的官方技术文档与合规要求。',
      },
    ];
  }
  if (isEn) {
    return [
      { q: `What is ${title} used for?`, a: tldr },
      { q: `What is the reference cost or licensing model for ${title}?`, a: price },
      {
        q: `What should organizations consider before adopting ${title}?`,
        a: cons || 'Review official vendor documentation and compliance requirements prior to deployment.',
      },
    ];
  }
  return [
    { q: `${title} là gì và dùng để làm gì?`, a: tldr },
    { q: `Chi phí tham khảo hoặc mô hình thương mại của ${title} là gì?`, a: price },
    {
      q: `Cần lưu ý gì trước khi đầu tư hoặc triển khai ${title}?`,
      a: cons || 'Cần đối chiếu tài liệu kỹ thuật chính thức từ nhà cung cấp trước khi triển khai thực tế.',
    },
  ];
}

const TechVisualCover: React.FC<{
  item: TechProductItem;
  isEn: boolean;
  isZh?: boolean;
  compact?: boolean;
  maturityLabels?: Partial<Record<TechMaturity, string>>;
  categories?: typeof TECH_CATEGORIES;
}> = ({ item, isEn, isZh = false, compact = true, maturityLabels, categories }) => {
  const cat = (categories || TECH_CATEGORIES).find((c) => c.slug === item.categorySlug) || getTechCategoryBySlug(item.categorySlug);
  const isHardware = item.division === 'hardware';
  const maturityLabel = compact
    ? isZh
      ? item.maturity === 'mass'
        ? '商业普及'
        : item.maturity === 'enterprise'
          ? '企业级'
          : '前沿探索'
      : isEn
        ? item.maturity === 'mass'
          ? 'Commercial'
          : item.maturity === 'enterprise'
            ? 'Enterprise'
            : 'Frontier'
        : item.maturity === 'mass'
          ? 'Phổ thông'
          : item.maturity === 'enterprise'
            ? 'Doanh nghiệp'
            : 'Tiên phong'
    : maturityLabels?.[item.maturity] || TECH_MATURITY_LABELS[isEn ? 'en' : 'vi'][item.maturity];

  if (item.coverImage) {
    return (
      <div className="relative aspect-[4/3] bg-paper-100 dark:bg-ink-950 overflow-hidden flex items-center justify-center">
        <img
          src={item.coverImage}
          alt={isEn ? item.titleEn : item.titleVi}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-2 inset-x-2 flex items-center justify-between gap-1 pointer-events-none">
          <span
            className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase shadow-sm text-white whitespace-nowrap shrink-0 ${
              isHardware ? 'bg-[#146EBE]' : 'bg-[#0F766E]'
            }`}
          >
            {isHardware ? (tx({ vi: "Phần cứng", en: "Hardware", zh: "硬件" })) : tx({ vi: "Giải pháp", en: "Solution", zh: "解决方案" })}
          </span>
          <span className="px-1.5 py-0.5 rounded text-[9px] font-semibold bg-ink-950/80 text-white backdrop-blur-xs whitespace-nowrap shrink-0">
            {maturityLabel}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative aspect-[4/3] overflow-hidden select-none flex flex-col justify-between ${
        compact ? 'p-2.5' : 'p-4'
      } ${
        isHardware
          ? 'bg-gradient-to-br from-[#0B1F3A] via-[#14437A] to-[#146EBE]'
          : 'bg-gradient-to-br from-[#062C29] via-[#0B524C] to-[#0F766E]'
      }`}
    >
      {/* Technical Grid Background */}
      <div
        className="absolute inset-0 opacity-15"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.22) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      />

      {/* Top Badges */}
      <div className="relative z-10 flex items-center justify-between gap-1">
        <span
          className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase border border-white/20 text-white whitespace-nowrap shrink-0 ${
            isHardware ? 'bg-sky-500/30' : 'bg-emerald-500/30'
          }`}
        >
          {renderCategoryIcon(cat?.iconKey || 'layers', 'w-2.5 h-2.5 text-amber-300 shrink-0')}
          {isHardware ? (tx({ vi: "Phần cứng", en: "Hardware", zh: "硬件" })) : tx({ vi: "Giải pháp", en: "Solution", zh: "解决方案" })}
        </span>
        <span className="px-1.5 py-0.5 rounded bg-black/40 text-[9px] font-semibold text-white/90 border border-white/15 whitespace-nowrap shrink-0">
          {maturityLabel}
        </span>
      </div>

      {/* Center Emblem & Title */}
      <div className={`relative z-10 my-auto flex items-center ${compact ? 'gap-2 py-1' : 'gap-3 py-2'}`}>
        <div
          className={`rounded-xl bg-white/12 border border-white/20 flex items-center justify-center shrink-0 backdrop-blur-xs shadow-inner ${
            compact ? 'w-9 h-9' : 'w-12 h-12'
          }`}
        >
          {renderCategoryIcon(cat?.iconKey || 'layers', compact ? 'w-5 h-5 text-amber-300' : 'w-6 h-6 text-amber-300')}
        </div>
        <div className="min-w-0">
          <div className="text-[9px] font-bold uppercase tracking-wider text-sky-200/90 truncate">
            {item.vendor} • {item.releaseYear}
          </div>
          <div
            className={`font-bold text-white leading-snug drop-shadow-xs ${
              compact ? 'text-[12px] line-clamp-2' : 'text-base sm:text-xl'
            }`}
          >
            {compact ? shortTitle(isEn ? item.titleEn : item.titleVi) : isEn ? item.titleEn : item.titleVi}
          </div>
        </div>
      </div>

      {/* Bottom Reference Domain */}
      <div className="relative z-10 flex items-center justify-between gap-2 text-[9px] text-white/80 border-t border-white/15 pt-1.5">
        <span className="truncate font-medium min-w-0">
          {cat ? (isEn ? cat.nameEn : cat.nameVi) : item.categorySlug}
        </span>
        <span className="font-mono text-amber-200 truncate max-w-[52%] text-right">{item.referenceDomain}</span>
      </div>
    </div>
  );
};

const FilterSection: React.FC<{
  title: string;
  activeCount?: number;
  defaultOpen?: boolean;
  children: React.ReactNode;
}> = ({ title, activeCount = 0, defaultOpen = true, children }) => (
  <details open={defaultOpen || activeCount > 0} className="group pt-3 border-t border-paper-200 dark:border-ink-800 first:border-t-0 first:pt-0">
    <summary className="flex items-center justify-between cursor-pointer list-none select-none text-xs font-bold uppercase tracking-wider text-ink-500 hover:text-[#146EBE]">
      <span className="flex items-center gap-1.5">
        {title}
        {activeCount > 0 && (
          <span className="px-1.5 py-0.5 rounded-full bg-[#146EBE] text-white text-[9px] leading-none normal-case tracking-normal">{activeCount}</span>
        )}
      </span>
      <ChevronDown className="w-3.5 h-3.5 transition-transform group-open:rotate-180" />
    </summary>
    <div className="mt-2 space-y-0.5">{children}</div>
  </details>
);

const CheckRow: React.FC<{
  label: string;
  count?: number;
  checked: boolean;
  onToggle: () => void;
  radio?: boolean;
}> = ({ label, count, checked, onToggle, radio = false }) => {
  const disabled = !checked && count === 0;
  return (
    <button
      type="button"
      role={radio ? 'radio' : 'checkbox'}
      aria-checked={checked}
      disabled={disabled}
      onClick={onToggle}
      className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs text-left transition-colors ${
        checked
          ? 'bg-[#146EBE]/10 text-[#146EBE] dark:bg-sky-500/15 dark:text-sky-300 font-bold'
          : disabled
            ? 'text-ink-400 dark:text-ink-600 cursor-not-allowed'
            : 'text-ink-700 dark:text-ink-300 hover:bg-paper-100 dark:hover:bg-ink-800'
      }`}
    >
      <span
        className={`w-3.5 h-3.5 shrink-0 border flex items-center justify-center ${radio ? 'rounded-full' : 'rounded'} ${
          checked ? 'bg-[#146EBE] border-[#146EBE] text-white' : 'border-paper-400 dark:border-ink-600'
        }`}
      >
        {checked && <Check className="w-2.5 h-2.5" />}
      </span>
      <span className="flex-1 min-w-0 truncate">{label}</span>
      {count !== undefined && <span className="tabular-nums text-[10px] opacity-70 shrink-0">{count}</span>}
    </button>
  );
};

export const TechMallPage: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>();
  const { lang, isEn } = useTranslation();
  const isZh = lang === 'zh';
  const zhTech = useZhTechData(isZh);
  const [searchParams, setSearchParams] = useSearchParams();

  const [dynamicItems, setDynamicItems] = useState<TechProductItem[]>([]);
  useEffect(() => {
    let cancelled = false;
    fetch('/api/tech_products.php')
      .then((r) => (r.ok ? r.json() : null))
      .then((json: { ok?: boolean; data?: TechProductItem[] } | null) => {
        if (!cancelled && json?.ok && Array.isArray(json.data) && json.data.length > 0) {
          setDynamicItems(json.data);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const baseList = useMemo(() => {
    return (
      dynamicItems.length === 0
        ? TECH_PRODUCTS
        : (() => {
            const bySlug = new Map(dynamicItems.filter((p) => p.slug).map((p) => [p.slug, p]));
            const merged = TECH_PRODUCTS.map((base) => {
              const ov = bySlug.get(base.slug);
              return ov ? { ...base, ...ov } : base;
            });
            const seen = new Set(TECH_PRODUCTS.map((p) => p.slug));
            const extras = dynamicItems.filter((p) => p.slug && !seen.has(p.slug));
            return extras.length > 0 ? [...extras, ...merged] : merged;
          })()
    );
  }, [dynamicItems]);

  const products = useMemo(() => applyZhTechOverlay(baseList, zhTech), [baseList, zhTech]);

  const techCategories = useMemo(
    () => applyZhTechCategoriesOverlay(TECH_CATEGORIES, zhTech),
    [zhTech],
  );

  const maturityLabels = useMemo(
    () => ({ ...TECH_MATURITY_LABELS[isEn ? 'en' : 'vi'], ...(zhTech?.maturityLabels || {}) }),
    [isEn, zhTech],
  );

  const costLabels = useMemo(
    () => ({ ...TECH_COST_LABELS[isEn ? 'en' : 'vi'], ...(zhTech?.costLabels || {}) }),
    [isEn, zhTech],
  );

  const techFaqs = useMemo(
    () =>
      isZh && zhTech?.faqs?.length
        ? zhTech.faqs
        : TECH_MALL_FAQS.map((f) => ({ q: isEn ? f.qEn : f.qVi, a: isEn ? f.aEn : f.aVi })),
    [isZh, isEn, zhTech],
  );

  const activeProduct = useMemo(
    () => (slug ? products.find((p) => p.slug === slug) : undefined),
    [slug, products],
  );

  const validCategorySlugs = useMemo(() => TECH_CATEGORIES.map((c) => c.slug), []);
  const filters = useMemo(() => parseFilters(searchParams, validCategorySlugs), [searchParams, validCategorySlugs]);
  const { division, categories: selectedCategories, sort: sortBy, q: query } = filters;

  /** Ghi bộ lọc lên URL (link chia sẻ được), giữ lại tham số lạ như utm_*. */
  const FILTER_PARAM_KEYS = ['q', 'phan-khu', 'nganh', 'muc-do', 'chi-phi', 'quoc-gia', 'linh-vuc', 'nam', 'gia', 'diem', 'the-manh', 'kiem-chung', 'sap-xep', 'xuat-xu'];
  const updateFilters = (patch: Partial<TechFilterState>) => {
    const next = serializeFilters({ ...filters, ...patch });
    searchParams.forEach((v, k) => {
      if (!FILTER_PARAM_KEYS.includes(k)) next.set(k, v);
    });
    setSearchParams(next, { replace: true });
  };
  const resetFilters = () => updateFilters({ ...EMPTY_FILTERS, q: filters.q, sort: filters.sort });

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [queryDraft, setQueryDraft] = useState(query);
  const [currentPage, setCurrentPage] = useState(1);
  const [pdpTab, setPdpTab] = useState<PdpTab>('overview');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [showAllCountries, setShowAllCountries] = useState(false);

  const [savedSlugs, setSavedSlugs] = useState<string[]>(() => readStoredSlugs(SAVED_STORAGE_KEY));
  const [compareSlugs, setCompareSlugs] = useState<string[]>(() => readStoredSlugs(COMPARE_STORAGE_KEY));
  const [compareOpen, setCompareOpen] = useState(false);
  const [savedOpen, setSavedOpen] = useState(false);

  // Ô tìm kiếm gõ mượt, ghi lên URL sau 250 ms; đồng bộ ngược khi URL đổi (nút Back, link chia sẻ).
  const pushedQuery = useRef(query);
  useEffect(() => {
    if (query !== pushedQuery.current) {
      pushedQuery.current = query;
      setQueryDraft(query);
    }
  }, [query]);
  useEffect(() => {
    if (queryDraft === query) return;
    const t = setTimeout(() => {
      pushedQuery.current = queryDraft;
      updateFilters({ q: queryDraft });
    }, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryDraft]);

  const toggleSaved = (itemSlug: string) => {
    setSavedSlugs((prev) => {
      const next = prev.includes(itemSlug) ? prev.filter((s) => s !== itemSlug) : [...prev, itemSlug];
      writeStoredSlugs(SAVED_STORAGE_KEY, next);
      return next;
    });
  };

  const toggleCompare = (itemSlug: string) => {
    setCompareSlugs((prev) => {
      let next: string[];
      if (prev.includes(itemSlug)) {
        next = prev.filter((s) => s !== itemSlug);
      } else {
        if (prev.length >= 3) {
          next = [...prev.slice(1), itemSlug];
        } else {
          next = [...prev, itemSlug];
        }
      }
      writeStoredSlugs(COMPARE_STORAGE_KEY, next);
      return next;
    });
  };

  const visibleCategories = useMemo(() => {
    if (division === 'all') return techCategories;
    return techCategories.filter((c) => c.division === division);
  }, [division, techCategories]);

  const metas = useMemo(() => {
    const catName = new Map(techCategories.map((c) => [c.slug, `${c.nameVi} ${c.nameEn}`]));
    const baseCatName = new Map(TECH_CATEGORIES.map((c) => [c.slug, `${c.nameVi} ${c.nameEn}`]));
    const shown = new Map(products.map((p) => [p.slug, p]));
    const map = new Map<string, TechItemMeta>();
    for (const base of baseList) {
      const disp = shown.get(base.slug);
      map.set(
        base.slug,
        buildItemMeta(base, [
          catName.get(base.categorySlug) || '',
          baseCatName.get(base.categorySlug) || '',
          disp && disp !== base ? `${disp.titleVi} ${disp.shortDescVi} ${disp.highlightsVi.join(' ')} ${disp.industriesVi.join(' ')} ${disp.originCountryVi}` : '',
        ]),
      );
    }
    return map;
  }, [baseList, products, techCategories]);

  const counts = useMemo(
    () => ({
      categories: facetCounts(products, metas, filters, 'categories'),
      maturity: facetCounts(products, metas, filters, 'maturity'),
      cost: facetCounts(products, metas, filters, 'cost'),
      countries: facetCounts(products, metas, filters, 'countries'),
      industries: facetCounts(products, metas, filters, 'industries'),
      years: facetCounts(products, metas, filters, 'years'),
      price: facetCounts(products, metas, filters, 'price'),
      strengths: facetCounts(products, metas, filters, 'strengths'),
    }),
    [products, metas, filters],
  );

  const divisionCounts = useMemo(() => {
    const m = new Map<string, number>();
    for (const p of products) {
      const meta = metas.get(p.slug);
      if (!meta || !matchesFilters(p, meta, filters, 'division')) continue;
      m.set(p.division, (m.get(p.division) || 0) + 1);
      m.set('all', (m.get('all') || 0) + 1);
    }
    return m;
  }, [products, metas, filters]);

  const filtered = useMemo(() => {
    const list = products.filter((p) => {
      const meta = metas.get(p.slug);
      return meta ? matchesFilters(p, meta, filters) : false;
    });
    return sortItems(list, metas, sortBy, (p) => (isEn ? p.titleEn : p.titleVi), tx({ vi: 'vi', en: 'en', zh: 'zh' }));
  }, [products, metas, filters, sortBy, isEn]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchParams]);

  const resultsTopRef = useRef<HTMLDivElement>(null);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const goToPage = (page: number) => {
    setCurrentPage(Math.min(totalPages, Math.max(1, page)));
    resultsTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const paginatedItems = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, safePage]);

  const compareItems = useMemo(
    () => compareSlugs.map((s) => products.find((p) => p.slug === s)).filter((x): x is TechProductItem => Boolean(x)),
    [compareSlugs, products],
  );

  const savedItems = useMemo(
    () => savedSlugs.map((s) => products.find((p) => p.slug === s)).filter((x): x is TechProductItem => Boolean(x)),
    [savedSlugs, products],
  );

  const seoJsonLd = useMemo(() => {
    const siteUrl = 'https://vneconomics.com';
    if (activeProduct) {
      const pFaqs = buildProductFaqs(activeProduct, isEn, isZh);
      return [
        {
          '@context': 'https://schema.org',
          '@type': 'TechArticle',
          headline: isEn ? activeProduct.titleEn : activeProduct.titleVi,
          description: isEn ? activeProduct.shortDescEn : activeProduct.shortDescVi,
          url: `${siteUrl}/san-cong-nghe/${activeProduct.slug}/`,
          author: { '@type': 'Organization', name: 'VNEconomics Tech Research Desk', url: siteUrl },
          publisher: { '@type': 'Organization', name: 'VNEconomics', url: siteUrl },
        },
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: pFaqs.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a },
          })),
        },
      ];
    }
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: tx({ vi: "Sàn Công nghệ VNEconomics", en: "VNEconomics Tech Mall", zh: "VNEconomics 科技商城" }),
        url: `${siteUrl}/san-cong-nghe/`,
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: products.length,
          itemListElement: products.slice(0, 30).map((p, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: isEn ? p.titleEn : p.titleVi,
            url: `${siteUrl}/san-cong-nghe/${p.slug}/`,
          })),
        },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: techFaqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    ];
  }, [activeProduct, products, isEn, isZh, techFaqs]);

  useSEO({
    title: activeProduct
      ? isZh
        ? `${activeProduct.titleEn} | VNE 科技商城`
        : isEn
          ? `${activeProduct.titleEn} | VNE Tech Mall`
          : `${activeProduct.titleVi} | Sàn Công nghệ VNEconomics`
      : slug
        ? `${slug.replace(/-/g, ' ')} | ${tx({ vi: "Sàn Công nghệ VNEconomics", en: "VNE Tech Mall", zh: "VNE 科技商城" })}`
        : isZh
          ? `科技商城 — 商业硬件与企业级科技解决方案 (${products.length} 项技术) | VNEconomics`
          : isEn
            ? `Tech Mall — Commercial Hardware & Enterprise Solutions (${products.length} Items) | VNEconomics`
            : `Sàn Công nghệ — Phần cứng Thương mại & Giải pháp Công nghệ (${products.length} Công nghệ) | VNEconomics`,
    description: activeProduct
      ? isEn
        ? activeProduct.shortDescEn
        : activeProduct.shortDescVi
      : tx({ vi: "Sàn công nghệ tra cứu theo trải nghiệm TMĐT: Phần cứng thương mại hóa (Flycam, Robot, Ví cứng, Máy in 3D) và Công nghệ giải pháp (Sổ cái phân tán, Lượng tử, Đám mây, Zero Trust) kèm link tham khảo chính thức.", en: "E-commerce-style Tech Discovery Mall showcasing commercialized hardware (Drones, Robotics, Hardware Wallets, 3D Printers) and enterprise solutions (DLT, Quantum, Cloud, Zero Trust) with direct official reference links.", zh: "电商风格的科技发现商城，展示商业化硬件（无人机、机器人、硬件钱包、3D 打印机）及企业级解决方案（分布式账本、量子、云、零信任），并附带官方参考直达链接。" }),
    canonicalPath: activeProduct ? `/san-cong-nghe/${activeProduct.slug}/` : '/san-cong-nghe/',
    jsonLd: seoJsonLd,
  });

  // ============================================================================
  // PRODUCT DETAIL PAGE (PDP) — /san-cong-nghe/:slug/
  // ============================================================================
  if (slug && activeProduct) {
    const cat = techCategories.find((c) => c.slug === activeProduct.categorySlug) || getTechCategoryBySlug(activeProduct.categorySlug);
    const avgScore = getAverageScore(activeProduct);
    const isSaved = savedSlugs.includes(activeProduct.slug);
    const isComparing = compareSlugs.includes(activeProduct.slug);
    const relatedItems = products
      .filter((p) => p.categorySlug === activeProduct.categorySlug && p.slug !== activeProduct.slug)
      .slice(0, 4);

    const scoreRows = [
      { label: tx({ vi: "Độ chín thương mại", en: "Commercial Maturity", zh: "商业成熟度" }), val: activeProduct.scores.maturity },
      { label: tx({ vi: "Dễ triển khai", en: "Ease of Deployment", zh: "易于部署" }), val: activeProduct.scores.deployEase },
      { label: tx({ vi: "Hiệu quả chi phí", en: "Cost Efficiency", zh: "成本效益" }), val: activeProduct.scores.costEfficiency },
      { label: tx({ vi: "Bảo mật & Tin cậy", en: "Security & Reliability", zh: "安全与可靠" }), val: activeProduct.scores.security },
      { label: tx({ vi: "Tác động Kinh tế số", en: "Digital Economy Impact", zh: "数字经济影响" }), val: activeProduct.scores.economicImpact },
    ];

    return (
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-8">
        {/* Breadcrumb & Quick Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <nav className="flex items-center gap-2 text-xs text-ink-500 flex-wrap">
            <Link to="/" className="hover:text-[#146EBE]">
              {tx({ vi: "Trang chủ", en: "Home", zh: "首页" })}
            </Link>
            <span>/</span>
            <Link to="/san-cong-nghe/" className="hover:text-[#146EBE]">
              {tx({ vi: "Sàn Công nghệ", en: "Tech Mall", zh: "科技商城" })}
            </Link>
            {cat && (
              <>
                <span>/</span>
                <span className="text-ink-600 dark:text-ink-300">{isEn ? cat.nameEn : cat.nameVi}</span>
              </>
            )}
            <span>/</span>
            <span className="text-ink-900 dark:text-paper-100 font-semibold line-clamp-1">
              {isEn ? activeProduct.titleEn : activeProduct.titleVi}
            </span>
          </nav>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => toggleSaved(activeProduct.slug)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors ${
                isSaved
                  ? 'border-amber-500 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                  : 'border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-900 hover:border-[#146EBE]'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-amber-500 text-amber-500' : 'text-[#146EBE]'}`} />
              {isSaved ? (tx({ vi: "Đã lưu", en: "Saved", zh: "已保存" })) : tx({ vi: "Quan tâm", en: "Save", zh: "关注" })}
            </button>

            <button
              type="button"
              onClick={() => {
                toggleCompare(activeProduct.slug);
                setCompareOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-900 text-xs font-semibold hover:border-[#146EBE]"
            >
              <GitCompareArrows className="w-4 h-4 text-[#146EBE]" />
              {isComparing
                ? isEn
                  ? `Comparing (${compareSlugs.length}/3)`
                  : `Đang so sánh (${compareSlugs.length}/3)`
                : tx({ vi: "+ So sánh", en: "+ Compare", zh: "+ 对比" })}
            </button>
          </div>
        </div>

        {/* Main 12-Col Product Detail Box */}
        <div className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: Visual Box & Verification Badges */}
          <div className="order-2 lg:order-1 lg:col-span-5 space-y-4">
            <div className="rounded-xl overflow-hidden border border-paper-300 dark:border-ink-800 shadow-sm">
              <TechVisualCover item={activeProduct} isEn={isEn} isZh={isZh} compact={false} maturityLabels={maturityLabels} categories={techCategories} />
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-[11px]">
              <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{tx({ vi: "Thông tin Tham khảo Kiểm chứng", en: "Curated Tech Reference", zh: "精选技术参考" })}</span>
              </div>
              <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800 flex items-center gap-2">
                <Award className="w-4 h-4 text-[#146EBE] shrink-0" />
                <span>
                  {activeProduct.division === 'hardware'
                    ? tx({ vi: "Phần cứng Thương mại", en: "Commercial Hardware", zh: "商业硬件" })
                    : tx({ vi: "Công nghệ Giải pháp", en: "Enterprise Solution", zh: "企业级解决方案" })}
                </span>
              </div>
            </div>

            {/* 5-Axis Editorial Evaluation Card */}
            <div className="p-4 rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-ink-600 dark:text-ink-300">
                  {tx({ vi: "Đánh giá Biên tập VNEconomics", en: "VNE Editorial Benchmark", zh: "VNE 编辑基准" })}
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-400/20 text-amber-700 dark:text-amber-300 text-xs font-extrabold tabular-nums">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  {avgScore} / 10
                </span>
              </div>
              <div className="space-y-2">
                {scoreRows.map((row) => (
                  <div key={row.label} className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-ink-600 dark:text-ink-400">{row.label}</span>
                      <span className="font-mono font-bold tabular-nums">{row.val.toFixed(1)}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-paper-300 dark:bg-ink-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#146EBE] to-[#0F766E]"
                        style={{ width: `${Math.min(100, row.val * 10)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-[10px] text-ink-500 dark:text-ink-400 leading-relaxed pt-1 border-t border-paper-200 dark:border-ink-800">
                {tx({ vi: "Phương pháp đánh giá: Ban biên tập VNEconomics Tech Research Desk tổng hợp từ tài liệu kỹ thuật chính hãng, chuẩn công nghiệp và mức độ phổ cập thị trường. Kiểm chứng: T12/2026.", en: "Editorial methodology: Synthesized by VNEconomics Tech Research Desk from official vendor specs, industry benchmarks, and commercial adoption. Last verified: Dec 2026.", zh: "评估方法：VNEconomics 技术研究部综合官方供应商规格、行业基准与商业应用整理。最后验证：2026年12月。" })}
              </p>
            </div>
          </div>

          {/* Right: Specifications, Commercial Positioning & Reference Links */}
          <div className="order-1 lg:order-2 lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`text-xs font-bold uppercase px-2.5 py-1 rounded ${
                  activeProduct.division === 'hardware'
                    ? 'bg-[#146EBE]/10 text-[#146EBE] dark:bg-sky-500/15 dark:text-sky-300'
                    : 'bg-[#0F766E]/10 text-[#0F766E] dark:bg-emerald-500/15 dark:text-emerald-300'
                }`}
              >
                {activeProduct.vendor} • {isEn ? activeProduct.originCountryEn : activeProduct.originCountryVi}
              </span>
              <span className="text-xs font-semibold px-2.5 py-1 rounded bg-paper-200 dark:bg-ink-800 text-ink-700 dark:text-ink-300">
                {maturityLabels[activeProduct.maturity]}
              </span>
              <span className="text-xs font-semibold px-2.5 py-1 rounded bg-paper-200 dark:bg-ink-800 text-ink-700 dark:text-ink-300">
                {tx({ vi: `Thương mại: ${activeProduct.releaseYear}`, en: `Released: ${activeProduct.releaseYear}`, zh: `发布年份: ${activeProduct.releaseYear}` })}
              </span>
            </div>

            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ink-950 dark:text-paper-50 leading-snug">
              {isEn ? activeProduct.titleEn : activeProduct.titleVi}
            </h1>

            <p className="text-sm text-ink-700 dark:text-ink-300 leading-relaxed">
              {isEn ? activeProduct.shortDescEn : activeProduct.shortDescVi}
            </p>

            {/* Highlights Chips */}
            <div className="flex flex-wrap gap-2">
              {(isEn ? activeProduct.highlightsEn : activeProduct.highlightsVi).map((hl) => (
                <span
                  key={hl}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-paper-100 dark:bg-ink-950 border border-paper-300 dark:border-ink-800 text-xs font-semibold text-ink-800 dark:text-paper-200"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  {hl}
                </span>
              ))}
            </div>

            {/* Price / Commercial Model & Reference Action Box */}
            <div className="p-5 rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-300 dark:border-ink-800 space-y-4">
              <div className="space-y-1">
                <div className="text-[11px] font-bold uppercase tracking-wider text-ink-500">
                  {activeProduct.division === 'hardware'
                    ? tx({ vi: "Giá tham khảo trên thị trường", en: "Reference Market Price", zh: "参考市场价" })
                    : tx({ vi: "Mô hình Thương mại & Cấp phép", en: "Commercial & Licensing Model", zh: "商业与许可模型" })}
                </div>
                <div
                  className={`${
                    (isEn ? activeProduct.priceNoteEn : activeProduct.priceNoteVi).length > 60 ? 'text-base sm:text-lg' : 'text-lg sm:text-xl'
                  } font-extrabold text-[#146EBE] dark:text-sky-400 leading-snug`}
                >
                  {isEn ? activeProduct.priceNoteEn : activeProduct.priceNoteVi}
                </div>
                {(activeProduct.verifiedAt || activeProduct.priceSourceUrl) && (
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-ink-500 dark:text-ink-400">
                    {activeProduct.verifiedAt && (
                      <span>
                        {tx({
                          vi: `Kiểm chứng: ${activeProduct.verifiedAt}`,
                          en: `Verified: ${activeProduct.verifiedAt}`,
                          zh: `验证时间: ${activeProduct.verifiedAt}`,
                        })}
                      </span>
                    )}
                    {activeProduct.priceSourceUrl && (
                      <a
                        href={activeProduct.priceSourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline hover:text-[#146EBE] dark:hover:text-sky-400"
                      >
                        {tx({ vi: 'Nguồn tham khảo giá', en: 'Price source', zh: '价格来源' })}
                      </a>
                    )}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={activeProduct.referenceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-3 rounded-xl bg-[#146EBE] hover:bg-[#0f5ba0] text-white text-sm font-bold inline-flex items-center gap-2 shadow-sm transition-colors"
                >
                  <span>
                    {isEn
                      ? `Visit Official Reference (${activeProduct.referenceDomain})`
                      : `Xem thêm tại Trang chính thức (${activeProduct.referenceDomain})`}
                  </span>
                  <ExternalLink className="w-4 h-4 shrink-0" />
                </a>

                {activeProduct.docsUrl && (
                  <a
                    href={activeProduct.docsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-3 rounded-xl border-2 border-[#146EBE] text-[#146EBE] dark:text-sky-300 dark:border-sky-400 text-sm font-bold inline-flex items-center gap-2 hover:bg-[#146EBE]/5 transition-colors"
                  >
                    <FileText className="w-4 h-4 shrink-0" />
                    <span>{tx({ vi: "Tài liệu Kỹ thuật", en: "Technical Docs / Specs", zh: "技术文档与规格" })}</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  </a>
                )}
              </div>

              <div className="flex items-start gap-2 text-[11px] text-ink-500 dark:text-ink-400 pt-1 border-t border-paper-200 dark:border-ink-800">
                <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#146EBE]" />
                <span>
                  {tx({ vi: "VNEconomics giới thiệu công nghệ phục vụ tra cứu & nghiên cứu Kinh tế số, không trực tiếp bán hàng. Mức giá phần cứng (nếu có) chỉ mang tính tham khảo tại thời điểm đăng bài.", en: "VNEconomics curates this technology catalog for Digital Economy research and discovery—no direct checkout or intermediary fees. Hardware prices (if shown) reflect reference estimates at publication.", zh: "VNEconomics 精选此技术目录用于数字经济研究与探索，不涉及直接结账或中介费用。硬件价格（若显示）仅反映发布时的参考估计值。" })}
                </span>
              </div>
            </div>

            {/* Cross-link to VNE Ecosystem if available */}
            {activeProduct.relatedVnePath && (
              <Link
                to={activeProduct.relatedVnePath}
                className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/15 transition-colors text-xs font-bold text-emerald-800 dark:text-emerald-300"
              >
                <span className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  {isEn ? activeProduct.relatedVneLabelEn : activeProduct.relatedVneLabelVi}
                </span>
                <span>→</span>
              </Link>
            )}

            {/* 4 Detailed Content Tabs */}
            <div className="pt-2 space-y-4">
              <div className="flex flex-wrap gap-4 border-b border-paper-300 dark:border-ink-800">
                {[
                  { id: 'overview', label: tx({ vi: "Tổng quan & Nguyên lý", en: "Overview & TL;DR", zh: "概述与摘要" }) },
                  { id: 'specs', label: tx({ vi: "Thông số Kỹ thuật", en: "Specifications", zh: "技术规格" }) },
                  { id: 'economy', label: tx({ vi: "Ứng dụng Kinh tế", en: "Economic Impact", zh: "经济影响" }) },
                  { id: 'pros_cons', label: tx({ vi: "Ưu điểm & Lưu ý", en: "Pros & Considerations", zh: "优势与注意事项" }) },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setPdpTab(t.id as PdpTab)}
                    className={`pb-2.5 text-xs sm:text-sm font-bold border-b-2 transition-colors ${
                      pdpTab === t.id
                        ? 'border-[#146EBE] text-[#146EBE] dark:text-sky-400'
                        : 'border-transparent text-ink-500 hover:text-ink-800'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {pdpTab === 'overview' && (
                <div className="space-y-4 text-sm text-ink-700 dark:text-ink-300 leading-relaxed">
                  <div className="p-4 rounded-xl bg-sky-50/70 dark:bg-sky-950/25 border border-[#146EBE]/25">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#146EBE] dark:text-sky-400 mb-1">
                      TL;DR (AEO Quick Summary)
                    </div>
                    <p className="font-medium text-ink-900 dark:text-paper-100">
                      {isEn ? activeProduct.tldrEn : activeProduct.tldrVi}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <span className="text-xs font-semibold text-ink-500">
                      {tx({ vi: "Ngành ứng dụng chính:", en: "Target Industries:", zh: "目标行业：" })}
                    </span>
                    {(isEn ? activeProduct.industriesEn : activeProduct.industriesVi).map((ind) => (
                      <span
                        key={ind}
                        className="px-2.5 py-0.5 rounded-full bg-paper-200 dark:bg-ink-800 text-xs font-medium"
                      >
                        {ind}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {pdpTab === 'specs' && (
                <div className="rounded-xl border border-paper-300 dark:border-ink-800 overflow-hidden">
                  <table className="w-full text-xs sm:text-sm">
                    <tbody className="divide-y divide-paper-200 dark:divide-ink-800">
                      {activeProduct.specs.map((row) => (
                        <tr key={row.labelEn} className="bg-paper-50 dark:bg-ink-900 odd:bg-paper-100/60 dark:odd:bg-ink-950/50">
                          <th className="text-left font-semibold text-ink-600 dark:text-ink-400 px-4 py-3 w-2/5">
                            {isEn ? row.labelEn : row.labelVi}
                          </th>
                          <td className="px-4 py-3 font-medium text-ink-950 dark:text-paper-100">
                            {isEn ? row.valueEn : row.valueVi}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {pdpTab === 'economy' && (
                <div className="p-4 rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800 text-sm text-ink-800 dark:text-paper-200 leading-relaxed">
                  {isEn ? activeProduct.economicImpactEn : activeProduct.economicImpactVi}
                </div>
              )}

              {pdpTab === 'pros_cons' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
                  <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-50/50 dark:bg-emerald-950/20 space-y-2">
                    <div className="font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      {tx({ vi: "Ưu điểm Nổi bật", en: "Key Strengths", zh: "核心优势" })}
                    </div>
                    <ul className="space-y-1.5 text-ink-700 dark:text-ink-300">
                      {(isEn ? activeProduct.prosEn : activeProduct.prosVi).map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-1" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-4 rounded-xl border border-amber-500/30 bg-amber-50/50 dark:bg-amber-950/20 space-y-2">
                    <div className="font-bold text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                      <ShieldAlert className="w-4 h-4" />
                      {tx({ vi: "Rào cản & Lưu ý", en: "Deployment Considerations", zh: "部署注意事项" })}
                    </div>
                    <ul className="space-y-1.5 text-ink-700 dark:text-ink-300">
                      {(isEn ? activeProduct.considerationsEn : activeProduct.considerationsVi).map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <span className="text-amber-600 font-bold">•</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Related Technologies Shelf */}
        {relatedItems.length > 0 && (
          <section className="space-y-4">
            <h2 className="font-serif text-xl font-bold">
              {tx({ vi: "Công nghệ cùng Ngành hàng", en: "Related Technologies in This Category", zh: "同类相关技术" })}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {relatedItems.map((rel) => (
                <Link
                  key={rel.slug}
                  to={`/san-cong-nghe/${rel.slug}/`}
                  className="group rounded-xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 overflow-hidden hover:shadow-md hover:border-[#146EBE] transition-all flex flex-col justify-between"
                >
                  <TechVisualCover item={rel} isEn={isEn} isZh={isZh} maturityLabels={maturityLabels} categories={techCategories} />
                  <div className="p-3.5 space-y-1.5">
                    <div className="text-xs font-bold text-ink-950 dark:text-paper-50 group-hover:text-[#146EBE] line-clamp-2">
                      {isEn ? rel.titleEn : rel.titleVi}
                    </div>
                    <div className="text-[11px] font-semibold text-[#146EBE] truncate">
                      {rel.referenceDomain} ↗
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Product AEO FAQ Section */}
        <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-6 space-y-4">
          <h2 className="font-serif text-lg font-bold flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-[#146EBE]" />
            {tx({ vi: "Câu hỏi thường gặp (AEO)", en: "Frequently Asked Questions (AEO)", zh: "常见问题 (AEO)" })}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {buildProductFaqs(activeProduct, isEn, isZh).map((faq) => (
              <div
                key={faq.q}
                className="p-4 rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800 space-y-1.5"
              >
                <h3 className="text-xs font-bold text-ink-950 dark:text-paper-50">{faq.q}</h3>
                <p className="text-xs text-ink-600 dark:text-ink-400 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  // ============================================================================
  // MAIN TECH MALL MARKETPLACE LISTING VIEW (/san-cong-nghe/)
  // ============================================================================
  const singleCategory = selectedCategories.length === 1 ? selectedCategories[0] : undefined;
  const activeCategoryMeta = singleCategory ? techCategories.find((c) => c.slug === singleCategory) || getTechCategoryBySlug(singleCategory) : undefined;
  const filterCount = activeFilterCount(filters);
  const L = (l: Label3) => tx(l);
  const maturityKeys: TechMaturity[] = ['mass', 'enterprise', 'frontier'];
  const costKeys: TechCostModel[] = ['consumer_hardware', 'open_source', 'cloud_payg', 'enterprise_saas'];
  const countryOrder = Object.keys(COUNTRY_LABELS)
    .filter((k) => (counts.countries.get(k) || 0) > 0 || filters.countries.includes(k))
    .sort((a, b) => (a === 'vn' ? -1 : b === 'vn' ? 1 : (counts.countries.get(b) || 0) - (counts.countries.get(a) || 0)));
  const visibleCountries = showAllCountries ? countryOrder : countryOrder.slice(0, 10);
  const sortOptions: Array<{ id: TechSortMode; label: string }> = [
    { id: 'featured', label: tx({ vi: 'Nổi bật', en: 'Featured', zh: '精选' }) },
    { id: 'score_desc', label: tx({ vi: 'Điểm tổng cao nhất', en: 'Top rated overall', zh: '综合评分最高' }) },
    { id: 'newest', label: tx({ vi: 'Mới ra mắt nhất', en: 'Newest launch', zh: '最新发布' }) },
    { id: 'priced_first', label: tx({ vi: 'Có giá công khai trước', en: 'Public price first', zh: '公开价格优先' }) },
    { id: 'deploy_desc', label: tx({ vi: 'Dễ triển khai nhất', en: 'Easiest to deploy', zh: '最易部署' }) },
    { id: 'cost_desc', label: tx({ vi: 'Hiệu quả chi phí nhất', en: 'Best cost efficiency', zh: '成本效益最佳' }) },
    { id: 'security_desc', label: tx({ vi: 'Bảo mật cao nhất', en: 'Strongest security', zh: '安全性最高' }) },
    { id: 'impact_desc', label: tx({ vi: 'Tác động kinh tế lớn nhất', en: 'Biggest economic impact', zh: '经济影响最大' }) },
    { id: 'title_az', label: tx({ vi: 'Tên A–Z', en: 'Name A–Z', zh: '名称 A–Z' }) },
  ];

  // Thẻ bộ lọc đang chọn (bấm X để bỏ từng điều kiện)
  const activeChips: Array<{ key: string; label: string; remove: () => void }> = [];
  if (division !== 'all')
    activeChips.push({
      key: 'div',
      label: division === 'hardware' ? tx({ vi: 'Phần cứng', en: 'Hardware', zh: '硬件' }) : tx({ vi: 'Giải pháp', en: 'Solutions', zh: '解决方案' }),
      remove: () => updateFilters({ division: 'all' }),
    });
  for (const c of selectedCategories) {
    const meta = techCategories.find((x) => x.slug === c);
    activeChips.push({ key: `cat-${c}`, label: meta ? (isEn ? meta.nameEn : meta.nameVi) : c, remove: () => updateFilters({ categories: selectedCategories.filter((x) => x !== c) }) });
  }
  for (const m of filters.maturity) activeChips.push({ key: `mat-${m}`, label: maturityLabels[m], remove: () => updateFilters({ maturity: toggleValue(filters.maturity, m) }) });
  for (const c of filters.cost) activeChips.push({ key: `cost-${c}`, label: costLabels[c], remove: () => updateFilters({ cost: toggleValue(filters.cost, c) }) });
  for (const c of filters.countries) activeChips.push({ key: `cty-${c}`, label: L(COUNTRY_LABELS[c]), remove: () => updateFilters({ countries: toggleValue(filters.countries, c) }) });
  for (const i of filters.industries) {
    const g = INDUSTRY_GROUPS.find((x) => x.key === i);
    if (g) activeChips.push({ key: `ind-${i}`, label: L(g.label), remove: () => updateFilters({ industries: toggleValue(filters.industries, i) }) });
  }
  for (const y of filters.years) activeChips.push({ key: `yr-${y}`, label: L(YEAR_LABELS[y]), remove: () => updateFilters({ years: toggleValue(filters.years, y) }) });
  for (const pk of filters.price) activeChips.push({ key: `pr-${pk}`, label: L(PRICE_LABELS[pk]), remove: () => updateFilters({ price: toggleValue(filters.price, pk) }) });
  if (filters.minScore > 0)
    activeChips.push({ key: 'score', label: tx({ vi: `Điểm từ ${filters.minScore}`, en: `Score ${filters.minScore}+`, zh: `评分 ${filters.minScore}+` }), remove: () => updateFilters({ minScore: 0 }) });
  for (const k of filters.strengths) activeChips.push({ key: `st-${k}`, label: L(STRENGTH_LABELS[k]), remove: () => updateFilters({ strengths: toggleValue(filters.strengths, k) }) });
  if (filters.verified) activeChips.push({ key: 'ver', label: tx({ vi: 'Có ngày kiểm chứng', en: 'Verified date', zh: '已注明核实日期' }), remove: () => updateFilters({ verified: false }) });

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Top Marketplace Hero Banner + Search + Saved & Compare Buttons */}
      <div className="rounded-2xl bg-gradient-to-r from-[#0B1F3A] via-[#146EBE] to-[#0F766E] text-white p-5 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-5 shadow-sm">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider bg-white/15 px-3 py-1 rounded-full">
            <Cpu className="w-3.5 h-3.5 text-amber-300" />
            {tx({ vi: "VNE Tech Mall • Tra cứu Công nghệ 0đ", en: "VNE Tech Mall • Discovery & Reference", zh: "VNE Tech Mall • 发现与参考" })}
          </div>
          <h1 className="font-serif text-xl sm:text-3xl font-bold leading-snug">
            {tx({
              vi: `Sàn Công nghệ: Phần cứng Thương mại & Giải pháp Hạ tầng (${products.length})`,
              en: `Technology Marketplace: Commercial Hardware & Enterprise Solutions (${products.length})`,
              zh: `科技商城：商业硬件与企业解决方案（${products.length}）`,
            })}
          </h1>
          <p className="hidden sm:block text-xs sm:text-sm text-white/85 max-w-2xl leading-relaxed">
            {tx({ vi: "Khám phá các thiết bị phần cứng đã thương mại hóa (Flycam, Robot, Ví cứng Blockchain, Máy in 3D...) và công nghệ giải pháp (Sổ cái phân tán, Lượng tử, Đám mây, Zero Trust...) theo trải nghiệm sàn TMĐT — bấm \"Xem thêm\" để truy cập nguồn tham khảo chính thức.", en: "Browse commercialized hardware (Drones, Robotics, Hardware Wallets, 3D Printers) and core digital solutions (DLT, Quantum, Cloud, Zero Trust) in an e-commerce catalog — click \"Explore Reference\" to visit official vendor documentation.", zh: "在电商目录中浏览商业化硬件（无人机、机器人、硬件钱包、3D打印机）和核心数字解决方案（分布式账本、量子计算、云、零信任）——点击“探索参考”访问官方供应商文档。" })}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
          <div className="relative basis-full sm:basis-auto sm:flex-1 lg:w-80">
            <Search className="w-4 h-4 text-ink-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={queryDraft}
              onChange={(e) => setQueryDraft(e.target.value)}
              aria-label={tx({ vi: "Tìm trong Sàn Công nghệ", en: "Search the Tech Mall", zh: "搜索科技商城" })}
              placeholder={tx({ vi: "Tìm tên, hãng, ngành, thông số (gõ không dấu cũng được)", en: "Search name, vendor, industry, specs...", zh: "搜索名称、厂商、行业、参数..." })}
              className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-white text-ink-900 text-xs sm:text-sm focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => setSavedOpen(true)}
            className="px-3.5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2 shrink-0"
          >
            <Bookmark className="w-4 h-4 text-amber-300" />
            <span>{isEn ? `Saved (${savedSlugs.length})` : `Quan tâm (${savedSlugs.length})`}</span>
          </button>

          <button
            type="button"
            onClick={() => setCompareOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-amber-400 text-ink-950 font-bold text-xs sm:text-sm inline-flex items-center gap-2 hover:bg-amber-300 shrink-0 shadow-sm"
          >
            <GitCompareArrows className="w-4 h-4" />
            <span>{isEn ? `Compare (${compareSlugs.length}/3)` : `So sánh (${compareSlugs.length}/3)`}</span>
          </button>
        </div>
      </div>

      {/* Quick Category Icon Strip (Shopee/Amazon-style) */}
      <div className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-3 sm:p-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => updateFilters({ division: 'all', categories: [] })}
            className={`shrink-0 px-3.5 py-2 rounded-xl border text-xs font-bold transition-all inline-flex items-center gap-2 ${
              selectedCategories.length === 0 && division === 'all'
                ? 'border-[#146EBE] bg-[#146EBE] text-white shadow-xs'
                : 'border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 text-ink-800 dark:text-paper-200 hover:border-[#146EBE]'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>{tx({ vi: "Tất cả", en: "All Tech", zh: "全部技术" })}</span>
          </button>

          {techCategories.map((cat) => {
            const active = singleCategory === cat.slug;
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => updateFilters({ division: 'all', categories: active ? [] : [cat.slug] })}
                className={`shrink-0 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-all inline-flex items-center gap-2 ${
                  active
                    ? 'border-[#146EBE] bg-[#146EBE]/10 text-[#146EBE] dark:bg-sky-500/20 dark:text-sky-300 font-bold'
                    : 'border-paper-300 dark:border-ink-700 bg-paper-100/70 dark:bg-ink-950 text-ink-700 dark:text-ink-300 hover:border-[#146EBE]'
                }`}
              >
                <span style={{ color: cat.accentColor }}>{renderCategoryIcon(cat.iconKey, 'w-4 h-4')}</span>
                <span className="whitespace-nowrap">{isEn ? cat.nameEn : cat.nameVi}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main 12-Col E-Commerce Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Sticky Sidebar Filter (3 cols); trên điện thoại mở bằng nút "Bộ lọc" */}
        {mobileFiltersOpen && (
          <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={() => setMobileFiltersOpen(false)} aria-hidden="true" />
        )}
        <aside
          className={`${
            mobileFiltersOpen ? 'fixed inset-y-0 left-0 z-50 w-[86%] max-w-sm overflow-y-auto shadow-xl' : 'hidden'
          } lg:block lg:static lg:w-auto lg:max-w-none lg:shadow-none lg:col-span-3 rounded-none lg:rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-5 space-y-3 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto`}
          aria-label={tx({ vi: "Bộ lọc Sàn Công nghệ", en: "Tech Mall Filters", zh: "科技商城筛选器" })}
        >
          <div className="flex items-center justify-between border-b border-paper-200 dark:border-ink-800 pb-3">
            <span className="font-bold text-sm flex items-center gap-2">
              <Filter className="w-4 h-4 text-[#146EBE]" />
              {tx({ vi: "Bộ lọc Sàn Công nghệ", en: "Tech Mall Filters", zh: "科技商城筛选器" })}
            </span>
            <div className="flex items-center gap-3">
              {filterCount > 0 && (
                <button type="button" onClick={resetFilters} className="text-[11px] font-bold text-[#146EBE] hover:underline">
                  {tx({ vi: "Đặt lại", en: "Reset", zh: "重置" })} ({filterCount})
                </button>
              )}
              <button type="button" onClick={() => setMobileFiltersOpen(false)} className="lg:hidden p-1 text-ink-500" aria-label="Close">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <FilterSection title={tx({ vi: "Phân khu", en: "Division", zh: "分区" })} activeCount={division !== 'all' ? 1 : 0}>
            {(
              [
                { id: 'all', label: tx({ vi: "Tất cả phân khu", en: "All divisions", zh: "所有分区" }) },
                { id: 'hardware', label: tx({ vi: "Phần cứng thương mại hóa", en: "Commercial hardware", zh: "商业硬件" }) },
                { id: 'solution', label: tx({ vi: "Giải pháp & hạ tầng", en: "Solutions & infrastructure", zh: "解决方案与基础设施" }) },
              ] as Array<{ id: 'all' | TechDivision; label: string }>
            ).map((opt) => (
              <CheckRow
                key={opt.id}
                radio
                label={opt.label}
                count={divisionCounts.get(opt.id) || 0}
                checked={division === opt.id}
                onToggle={() =>
                  updateFilters({
                    division: opt.id,
                    categories: opt.id === 'all' ? selectedCategories : selectedCategories.filter((c) => getTechCategoryBySlug(c)?.division === opt.id),
                  })
                }
              />
            ))}
          </FilterSection>

          <FilterSection title={tx({ vi: "Ngành hàng công nghệ", en: "Categories", zh: "技术品类" })} activeCount={selectedCategories.length}>
            {visibleCategories.map((cat) => (
              <CheckRow
                key={cat.slug}
                label={isEn ? cat.nameEn : cat.nameVi}
                count={counts.categories.get(cat.slug) || 0}
                checked={selectedCategories.includes(cat.slug)}
                onToggle={() => updateFilters({ categories: toggleValue(selectedCategories, cat.slug) })}
              />
            ))}
          </FilterSection>

          <FilterSection title={tx({ vi: "Quốc gia, xuất xứ", en: "Country of origin", zh: "来源国家" })} activeCount={filters.countries.length}>
            {visibleCountries.map((k) => (
              <CheckRow
                key={k}
                label={L(COUNTRY_LABELS[k])}
                count={counts.countries.get(k) || 0}
                checked={filters.countries.includes(k)}
                onToggle={() => updateFilters({ countries: toggleValue(filters.countries, k) })}
              />
            ))}
            {countryOrder.length > 10 && (
              <button type="button" onClick={() => setShowAllCountries((v) => !v)} className="px-2 py-1 text-[11px] font-bold text-[#146EBE] hover:underline">
                {showAllCountries
                  ? tx({ vi: "Thu gọn", en: "Show less", zh: "收起" })
                  : tx({ vi: `Xem thêm ${countryOrder.length - 10} nước`, en: `Show ${countryOrder.length - 10} more`, zh: `再显示 ${countryOrder.length - 10} 个` })}
              </button>
            )}
          </FilterSection>

          <FilterSection title={tx({ vi: "Lĩnh vực ứng dụng", en: "Industry", zh: "应用行业" })} activeCount={filters.industries.length} defaultOpen={false}>
            {INDUSTRY_GROUPS.map((g) => (
              <CheckRow
                key={g.key}
                label={L(g.label)}
                count={counts.industries.get(g.key) || 0}
                checked={filters.industries.includes(g.key)}
                onToggle={() => updateFilters({ industries: toggleValue(filters.industries, g.key) })}
              />
            ))}
          </FilterSection>

          <FilterSection title={tx({ vi: "Giá", en: "Price", zh: "价格" })} activeCount={filters.price.length}>
            {(Object.keys(PRICE_LABELS) as PriceKind[]).map((k) => (
              <CheckRow
                key={k}
                label={L(PRICE_LABELS[k])}
                count={counts.price.get(k) || 0}
                checked={filters.price.includes(k)}
                onToggle={() => updateFilters({ price: toggleValue(filters.price, k) })}
              />
            ))}
          </FilterSection>

          <FilterSection title={tx({ vi: "Mô hình chi phí", en: "Commercial model", zh: "商业模式" })} activeCount={filters.cost.length} defaultOpen={false}>
            {costKeys.map((c) => (
              <CheckRow
                key={c}
                label={costLabels[c]}
                count={counts.cost.get(c) || 0}
                checked={filters.cost.includes(c)}
                onToggle={() => updateFilters({ cost: toggleValue(filters.cost, c) })}
              />
            ))}
          </FilterSection>

          <FilterSection title={tx({ vi: "Mức độ phổ cập", en: "Commercial readiness", zh: "商业就绪度" })} activeCount={filters.maturity.length} defaultOpen={false}>
            {maturityKeys.map((m) => (
              <CheckRow
                key={m}
                label={maturityLabels[m]}
                count={counts.maturity.get(m) || 0}
                checked={filters.maturity.includes(m)}
                onToggle={() => updateFilters({ maturity: toggleValue(filters.maturity, m) })}
              />
            ))}
          </FilterSection>

          <FilterSection title={tx({ vi: "Năm ra mắt", en: "Launch year", zh: "发布年份" })} activeCount={filters.years.length} defaultOpen={false}>
            {(Object.keys(YEAR_LABELS) as YearBucket[]).map((y) => (
              <CheckRow
                key={y}
                label={L(YEAR_LABELS[y])}
                count={counts.years.get(y) || 0}
                checked={filters.years.includes(y)}
                onToggle={() => updateFilters({ years: toggleValue(filters.years, y) })}
              />
            ))}
          </FilterSection>

          <FilterSection title={tx({ vi: "Điểm đánh giá tổng", en: "Overall score", zh: "综合评分" })} activeCount={filters.minScore > 0 ? 1 : 0} defaultOpen={false}>
            <CheckRow radio label={tx({ vi: "Tất cả", en: "Any", zh: "全部" })} checked={filters.minScore === 0} onToggle={() => updateFilters({ minScore: 0 })} />
            {MIN_SCORE_OPTIONS.map((v) => (
              <CheckRow
                key={v}
                radio
                label={tx({ vi: `Từ ${v} điểm trở lên`, en: `${v} and above`, zh: `${v} 分及以上` })}
                checked={filters.minScore === v}
                onToggle={() => updateFilters({ minScore: v })}
              />
            ))}
          </FilterSection>

          <FilterSection title={tx({ vi: "Thế mạnh nổi bật (≥ 8,5)", en: "Standout strengths (8.5+)", zh: "突出优势（≥8.5）" })} activeCount={filters.strengths.length} defaultOpen={false}>
            {(Object.keys(STRENGTH_LABELS) as StrengthKey[]).map((k) => (
              <CheckRow
                key={k}
                label={L(STRENGTH_LABELS[k])}
                count={counts.strengths.get(k) || 0}
                checked={filters.strengths.includes(k)}
                onToggle={() => updateFilters({ strengths: toggleValue(filters.strengths, k) })}
              />
            ))}
          </FilterSection>

          <FilterSection title={tx({ vi: "Độ tin cậy dữ liệu", en: "Data reliability", zh: "数据可靠性" })} activeCount={filters.verified ? 1 : 0} defaultOpen={false}>
            <CheckRow
              label={tx({ vi: "Chỉ mục có ngày kiểm chứng", en: "Only items with a verified date", zh: "仅显示已注明核实日期的条目" })}
              checked={filters.verified}
              onToggle={() => updateFilters({ verified: !filters.verified })}
            />
          </FilterSection>

          <button
            type="button"
            onClick={() => setMobileFiltersOpen(false)}
            className="lg:hidden w-full mt-2 py-2.5 rounded-xl bg-[#146EBE] text-white text-sm font-bold"
          >
            {tx({ vi: `Xem ${filtered.length} kết quả`, en: `Show ${filtered.length} results`, zh: `查看 ${filtered.length} 个结果` })}
          </button>
        </aside>

        {/* Right Product Shelf (9 cols) */}
        <div className="lg:col-span-9 space-y-4">
          {/* Category Concept Intro Banner (when filtering a specific category) */}
          {activeCategoryMeta && (
            <div className="rounded-xl border border-[#146EBE]/30 bg-sky-50/70 dark:bg-sky-950/25 p-4 flex items-start gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-white"
                style={{ backgroundColor: activeCategoryMeta.accentColor }}
              >
                {renderCategoryIcon(activeCategoryMeta.iconKey, 'w-5 h-5')}
              </div>
              <div className="space-y-1">
                <h2 className="text-sm font-bold text-ink-950 dark:text-paper-50">
                  {isEn ? activeCategoryMeta.nameEn : activeCategoryMeta.nameVi}
                </h2>
                <p className="text-xs text-ink-700 dark:text-ink-300 leading-relaxed">
                  {isEn ? activeCategoryMeta.conceptSummaryEn : activeCategoryMeta.conceptSummaryVi}
                </p>
              </div>
            </div>
          )}

          {/* Sort & View Mode Toolbar */}
          <div ref={resultsTopRef} className="scroll-mt-24 rounded-xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="lg:hidden shrink-0 whitespace-nowrap px-3 py-1.5 rounded-lg border border-[#146EBE] text-[#146EBE] font-bold inline-flex items-center gap-1.5"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                {tx({ vi: "Bộ lọc", en: "Filters", zh: "筛选" })}
                {filterCount > 0 && <span className="px-1.5 rounded-full bg-[#146EBE] text-white text-[10px]">{filterCount}</span>}
              </button>
              <div className="font-semibold text-ink-700 dark:text-ink-300 tabular-nums">
                {tx({
                  vi: <>Hiển thị <strong>{filtered.length}</strong> / {products.length} sản phẩm &amp; giải pháp</>,
                  en: <>Showing <strong>{filtered.length}</strong> of {products.length} technologies</>,
                  zh: <>显示 <strong>{filtered.length}</strong> / {products.length} 项技术</>,
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label className="flex items-center gap-1.5">
                <span className="text-ink-500">{tx({ vi: "Sắp xếp:", en: "Sort:", zh: "排序：" })}</span>
                <select
                  value={sortBy}
                  onChange={(e) => updateFilters({ sort: e.target.value as TechSortMode })}
                  className="px-2.5 py-1.5 rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 text-ink-800 dark:text-paper-100 font-semibold focus:outline-none focus:border-[#146EBE]"
                >
                  {sortOptions.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </label>

              <div className="flex items-center border border-paper-300 dark:border-ink-700 rounded-lg overflow-hidden">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  aria-label="Grid view"
                  className={`p-1.5 ${viewMode === 'grid' ? 'bg-[#146EBE] text-white' : 'text-ink-500'}`}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  aria-label="List view"
                  className={`p-1.5 ${viewMode === 'list' ? 'bg-[#146EBE] text-white' : 'text-ink-500'}`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Thẻ bộ lọc đang chọn */}
          {(activeChips.length > 0 || query) && (
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              {query && (
                <button
                  type="button"
                  onClick={() => updateFilters({ q: '' })}
                  className="px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-500/15 text-amber-900 dark:text-amber-200 font-semibold inline-flex items-center gap-1 hover:bg-amber-200"
                >
                  “{query}” <X className="w-3 h-3" />
                </button>
              )}
              {activeChips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={chip.remove}
                  className="px-2.5 py-1 rounded-full bg-[#146EBE]/10 text-[#146EBE] dark:bg-sky-500/15 dark:text-sky-300 font-semibold inline-flex items-center gap-1 hover:bg-[#146EBE]/20"
                >
                  {chip.label} <X className="w-3 h-3" />
                </button>
              ))}
              <button type="button" onClick={() => updateFilters({ ...EMPTY_FILTERS, sort: sortBy })} className="px-2 py-1 font-bold text-ink-500 hover:text-[#146EBE] hover:underline">
                {tx({ vi: "Xóa tất cả", en: "Clear all", zh: "全部清除" })}
              </button>
            </div>
          )}

          {/* Product Shelf Grid / List */}
          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-12 text-center space-y-2">
              <Search className="w-10 h-10 mx-auto text-ink-400" />
              <div className="text-sm font-bold text-ink-800 dark:text-paper-100">
                {tx({ vi: "Không tìm thấy công nghệ phù hợp", en: "No matching technology found", zh: "未找到匹配的技术" })}
              </div>
              <p className="text-xs text-ink-500">
                {tx({ vi: "Hãy thử bỏ bộ lọc hoặc tìm bằng từ khóa khác.", en: "Try clearing filters or using another keyword.", zh: "请尝试清除筛选条件或使用其他关键词。" })}
              </p>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-3">
              {paginatedItems.map((item) => {
                const isComparing = compareSlugs.includes(item.slug);
                const isSaved = savedSlugs.includes(item.slug);
                const avgScore = getAverageScore(item);
                const highlights = isEn ? item.highlightsEn : item.highlightsVi;

                return (
                  <div
                    key={item.slug}
                    className="group rounded-xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 overflow-hidden hover:shadow-lg hover:border-[#146EBE] transition-all flex flex-col"
                  >
                    <Link to={`/san-cong-nghe/${item.slug}/`} className="block shrink-0">
                      <TechVisualCover item={item} isEn={isEn} isZh={isZh} maturityLabels={maturityLabels} categories={techCategories} />
                    </Link>

                    <div className="p-2.5 flex-1 flex flex-col gap-1.5">
                      <div className="flex items-center justify-between gap-1.5 text-[10px]">
                        <span className="font-bold uppercase tracking-wide text-[#0F766E] dark:text-emerald-400 truncate">
                          {item.vendor}
                        </span>
                        <span className="inline-flex items-center gap-0.5 font-bold text-amber-500 shrink-0 tabular-nums">
                          <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                          {avgScore}
                        </span>
                      </div>

                      <Link to={`/san-cong-nghe/${item.slug}/`} className="block">
                        <h2 className="text-xs font-bold text-ink-950 dark:text-paper-50 group-hover:text-[#146EBE] line-clamp-2 min-h-[2rem] leading-snug">
                          {isEn ? item.titleEn : item.titleVi}
                        </h2>
                      </Link>

                      <p className="text-[11px] text-ink-600 dark:text-ink-400 line-clamp-2 min-h-[2rem] leading-snug">
                        {isEn ? item.shortDescEn : item.shortDescVi}
                      </p>

                      {/* 2 Key Highlights locked to 1 horizontal row */}
                      <div className="grid grid-cols-2 gap-1 pt-0.5">
                        {highlights.slice(0, 2).map((hl) => (
                          <span
                            key={hl}
                            title={hl}
                            className="px-1.5 py-0.5 rounded bg-paper-100 dark:bg-ink-800 text-[9px] font-semibold text-ink-700 dark:text-ink-300 border border-paper-200 dark:border-ink-700 truncate text-center"
                          >
                            {hl}
                          </span>
                        ))}
                      </div>

                      {/* Price / Commercial Positioning pinned to bottom of body */}
                      <div
                        className="mt-auto pt-1 text-[10px] font-bold text-[#146EBE] dark:text-sky-400 line-clamp-2 leading-snug"
                        title={isEn ? item.priceNoteEn : item.priceNoteVi}
                      >
                        {isEn ? item.priceNoteEn : item.priceNoteVi}
                      </div>
                    </div>

                    {/* Footer Action Bar (Compare + Save + Chi tiết + Xem thêm) */}
                    <div className="px-2 py-2 border-t border-paper-200 dark:border-ink-800 bg-paper-100/50 dark:bg-ink-950/40 flex items-center justify-between gap-1 shrink-0">
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => toggleCompare(item.slug)}
                          title={tx({ vi: "So sánh tối đa 3", en: "Compare up to 3", zh: "最多对比 3 项" })}
                          aria-label={tx({ vi: "So sánh", en: "Compare", zh: "对比" })}
                          className={`p-1 rounded-md inline-flex items-center border transition-colors ${
                            isComparing
                              ? 'border-[#146EBE] bg-[#146EBE]/10 text-[#146EBE]'
                              : 'border-paper-300 dark:border-ink-700 text-ink-600 dark:text-ink-300 hover:border-[#146EBE]'
                          }`}
                        >
                          <GitCompareArrows className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleSaved(item.slug)}
                          title={tx({ vi: "Lưu quan tâm", en: "Save", zh: "收藏" })}
                          aria-label={tx({ vi: "Lưu quan tâm", en: "Save", zh: "收藏" })}
                          className={`p-1 rounded-md border transition-colors ${
                            isSaved
                              ? 'border-amber-500 bg-amber-500/10 text-amber-600'
                              : 'border-paper-300 dark:border-ink-700 text-ink-500 hover:border-[#146EBE]'
                          }`}
                        >
                          <Bookmark className={`w-3 h-3 ${isSaved ? 'fill-amber-500' : ''}`} />
                        </button>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <Link
                          to={`/san-cong-nghe/${item.slug}/`}
                          className="hidden sm:inline-block px-1.5 py-1 rounded-md border border-[#146EBE]/40 text-[#146EBE] dark:text-sky-300 text-[10px] font-bold hover:bg-[#146EBE]/5 whitespace-nowrap"
                        >
                          {tx({ vi: "Chi tiết", en: "Info", zh: "详情" })}
                        </Link>
                        <a
                          href={item.referenceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2 py-1 rounded-md bg-[#146EBE] hover:bg-[#0f5ba0] text-white text-[10px] font-bold inline-flex items-center gap-0.5 shadow-xs transition-colors whitespace-nowrap"
                        >
                          <span>{tx({ vi: "Xem thêm", en: "Visit", zh: "访问" })}</span>
                          <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* List View */
            <div className="space-y-3">
              {paginatedItems.map((item) => (
                <div
                  key={item.slug}
                  className="rounded-xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-[#146EBE] transition-colors"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span
                        className={`px-2 py-0.5 rounded font-bold text-white ${
                          item.division === 'hardware' ? 'bg-[#146EBE]' : 'bg-[#0F766E]'
                        }`}
                      >
                        {item.division === 'hardware'
                          ? tx({ vi: "Phần cứng", en: "Hardware", zh: "硬件" })
                          : tx({ vi: "Giải pháp", en: "Solution", zh: "解决方案" })}
                      </span>
                      <span className="font-bold text-ink-500">{item.vendor}</span>
                      <span className="text-amber-500 font-bold inline-flex items-center gap-0.5">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" /> {getAverageScore(item)}
                      </span>
                    </div>
                    <Link
                      to={`/san-cong-nghe/${item.slug}/`}
                      className="block text-sm sm:text-base font-bold text-ink-950 dark:text-paper-50 hover:text-[#146EBE]"
                    >
                      {isEn ? item.titleEn : item.titleVi}
                    </Link>
                    <p className="text-xs text-ink-600 dark:text-ink-400 line-clamp-1">
                      {isEn ? item.shortDescEn : item.shortDescVi}
                    </p>
                    <div className="text-xs font-bold text-[#146EBE] dark:text-sky-400">
                      {isEn ? item.priceNoteEn : item.priceNoteVi}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Link
                      to={`/san-cong-nghe/${item.slug}/`}
                      className="px-3.5 py-2 rounded-xl border border-paper-300 dark:border-ink-700 text-xs font-bold hover:border-[#146EBE]"
                    >
                      {tx({ vi: "Chi tiết", en: "Details", zh: "详情" })}
                    </Link>
                    <a
                      href={item.referenceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 rounded-xl bg-[#146EBE] hover:bg-[#0f5ba0] text-white text-xs font-bold inline-flex items-center gap-1.5"
                    >
                      <span>{tx({ vi: "Xem thêm", en: "Explore Reference", zh: "查看参考" })}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="pt-2 flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="text-ink-500 tabular-nums">
                {tx({
                  vi: `Trang ${safePage} / ${totalPages} (${filtered.length} mục)`,
                  en: `Page ${safePage} of ${totalPages} (${filtered.length} items)`,
                  zh: `第 ${safePage} / ${totalPages} 页（${filtered.length} 项）`,
                })}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => goToPage(safePage - 1)}
                  className="px-3 py-1.5 rounded-lg border border-paper-300 dark:border-ink-700 font-semibold disabled:opacity-40 hover:border-[#146EBE]"
                >
                  {tx({ vi: "← Trước", en: "← Prev", zh: "← 上一页" })}
                </button>
                {pageWindow(safePage, totalPages).map((pageNum, idx) =>
                  pageNum === 0 ? (
                    <span key={`gap-${idx}`} className="w-6 text-center text-ink-400">
                      …
                    </span>
                  ) : (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => goToPage(pageNum)}
                      aria-current={pageNum === safePage ? 'page' : undefined}
                      className={`w-8 h-8 rounded-lg font-bold tabular-nums transition-colors ${
                        pageNum === safePage
                          ? 'bg-[#146EBE] text-white'
                          : 'border border-paper-300 dark:border-ink-700 hover:border-[#146EBE]'
                      }`}
                    >
                      {pageNum}
                    </button>
                  ),
                )}
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => goToPage(safePage + 1)}
                  className="px-3 py-1.5 rounded-lg border border-paper-300 dark:border-ink-700 font-semibold disabled:opacity-40 hover:border-[#146EBE]"
                >
                  {tx({ vi: "Sau →", en: "Next →", zh: "下一页 →" })}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Marketplace AEO FAQ & E-E-A-T Verification Footer */}
      <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-serif text-lg font-bold flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-[#146EBE]" />
            {tx({ vi: "Câu hỏi thường gặp về Sàn Công nghệ", en: "Frequently Asked Questions — VNE Tech Mall", zh: "常见问题 — VNE 科技商城" })}
          </h2>
          <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
            {tx({ vi: "Biên tập: VNEconomics Tech Research Desk • Kiểm chứng: T12/2026", en: "Curated by VNEconomics Tech Research Desk • T12/2026", zh: "由 VNEconomics 技术研究部编辑 • 2026年12月审核" })}
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {techFaqs.map((faq) => (
            <div
              key={faq.q}
              className="p-4 rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800 space-y-1.5"
            >
              <h3 className="text-xs font-bold text-ink-950 dark:text-paper-50">{faq.q}</h3>
              <p className="text-xs text-ink-600 dark:text-ink-400 leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Compare Drawer (Up to 3 items) */}
      {compareOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs">
          <div className="w-full max-w-3xl bg-paper-50 dark:bg-ink-900 h-full shadow-2xl border-l border-paper-300 dark:border-ink-800 flex flex-col">
            <div className="p-5 border-b border-paper-200 dark:border-ink-800 flex items-center justify-between">
              <div className="font-serif text-lg font-bold flex items-center gap-2">
                <GitCompareArrows className="w-5 h-5 text-[#146EBE]" />
                {isEn ? `Technology Comparison (${compareItems.length}/3)` : `So sánh Công nghệ (${compareItems.length}/3)`}
              </div>
              <button
                type="button"
                onClick={() => setCompareOpen(false)}
                className="p-1.5 rounded-lg hover:bg-paper-200 dark:hover:bg-ink-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {compareItems.length === 0 ? (
                <div className="text-center py-16 text-xs text-ink-500 space-y-2">
                  <GitCompareArrows className="w-10 h-10 mx-auto text-ink-400" />
                  <p>
                    {tx({ vi: "Hãy bấm \"So sánh\" trên thẻ sản phẩm hoặc giải pháp để đối chiếu tối đa 3 công nghệ cạnh nhau.", en: "Click \"+ Compare\" on any hardware or solution card to compare up to 3 technologies side by side.", zh: "点击任意硬件或解决方案卡片上的“+ 对比”，即可并排对比最多 3 项技术。" })}
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-paper-300 dark:border-ink-800">
                        <th className="text-left p-3 w-36 text-ink-500 font-bold uppercase">
                          {tx({ vi: "Tiêu chí", en: "Criteria", zh: "评估标准" })}
                        </th>
                        {compareItems.map((item) => (
                          <th key={item.slug} className="text-left p-3 align-top min-w-[180px]">
                            <div className="flex items-start justify-between gap-2">
                              <Link
                                to={`/san-cong-nghe/${item.slug}/`}
                                className="font-bold text-sm text-ink-950 dark:text-paper-50 hover:text-[#146EBE]"
                              >
                                {isEn ? item.titleEn : item.titleVi}
                              </Link>
                              <button
                                type="button"
                                onClick={() => toggleCompare(item.slug)}
                                className="text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950 p-1 rounded"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-paper-200 dark:divide-ink-800">
                      <tr>
                        <td className="p-3 font-semibold text-ink-500">{tx({ vi: "Hãng / Tổ chức", en: "Vendor", zh: "供应商 / 机构" })}</td>
                        {compareItems.map((item) => (
                          <td key={item.slug} className="p-3 font-bold">
                            {item.vendor}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="p-3 font-semibold text-ink-500">{tx({ vi: "Mức độ phổ cập", en: "Readiness", zh: "普及程度" })}</td>
                        {compareItems.map((item) => (
                          <td key={item.slug} className="p-3">
                            {maturityLabels[item.maturity]}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="p-3 font-semibold text-ink-500">{tx({ vi: "Điểm VNE", en: "VNE Score", zh: "VNE 评分" })}</td>
                        {compareItems.map((item) => (
                          <td key={item.slug} className="p-3 font-bold text-amber-600 tabular-nums">
                            {getAverageScore(item)} / 10
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="p-3 font-semibold text-ink-500">{tx({ vi: "Giá / Mô hình", en: "Price / Model", zh: "价格 / 模型" })}</td>
                        {compareItems.map((item) => (
                          <td key={item.slug} className="p-3 font-semibold text-[#146EBE]">
                            {isEn ? item.priceNoteEn : item.priceNoteVi}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="p-3 font-semibold text-ink-500">{tx({ vi: "Thông số nổi bật", en: "Key Specs", zh: "核心参数" })}</td>
                        {compareItems.map((item) => (
                          <td key={item.slug} className="p-3">
                            <ul className="space-y-1">
                              {item.specs.slice(0, 3).map((sp) => (
                                <li key={sp.labelEn}>
                                  <span className="text-ink-500">{isEn ? sp.labelEn : sp.labelVi}: </span>
                                  <span className="font-medium">{isEn ? sp.valueEn : sp.valueVi}</span>
                                </li>
                              ))}
                            </ul>
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="p-3 font-semibold text-ink-500">{tx({ vi: "Nguồn tham khảo", en: "Reference", zh: "参考来源" })}</td>
                        {compareItems.map((item) => (
                          <td key={item.slug} className="p-3">
                            <a
                              href={item.referenceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#146EBE] text-white font-bold"
                            >
                              {tx({ vi: "Xem thêm", en: "Explore", zh: "探索" })} <ExternalLink className="w-3 h-3" />
                            </a>
                          </td>
                        ))}
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Saved / Watchlist Drawer */}
      {savedOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs">
          <div className="w-full max-w-md bg-paper-50 dark:bg-ink-900 h-full shadow-2xl border-l border-paper-300 dark:border-ink-800 flex flex-col">
            <div className="p-5 border-b border-paper-200 dark:border-ink-800 flex items-center justify-between">
              <div className="font-serif text-lg font-bold flex items-center gap-2">
                <Bookmark className="w-5 h-5 text-amber-500" />
                {isEn ? `Saved Technologies (${savedItems.length})` : `Danh sách Quan tâm (${savedItems.length})`}
              </div>
              <button
                type="button"
                onClick={() => setSavedOpen(false)}
                className="p-1.5 rounded-lg hover:bg-paper-200 dark:hover:bg-ink-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {savedItems.length === 0 ? (
                <div className="text-center py-12 text-xs text-ink-500 space-y-2">
                  <Bookmark className="w-10 h-10 mx-auto text-ink-400" />
                  <p>
                    {tx({ vi: "Danh sách quan tâm đang trống. Hãy lưu lại các công nghệ bạn muốn nghiên cứu sau.", en: "Your saved list is empty. Bookmark any hardware or solution to revisit later.", zh: "您的收藏夹为空。请收藏任意硬件或解决方案以便稍后查看。" })}
                  </p>
                </div>
              ) : (
                savedItems.map((item) => (
                  <div
                    key={item.slug}
                    className="p-3.5 rounded-xl border border-paper-300 dark:border-ink-800 bg-paper-100 dark:bg-ink-950 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-1">
                      <Link
                        to={`/san-cong-nghe/${item.slug}/`}
                        onClick={() => setSavedOpen(false)}
                        className="text-xs font-bold block line-clamp-1 hover:text-[#146EBE]"
                      >
                        {isEn ? item.titleEn : item.titleVi}
                      </Link>
                      <a
                        href={item.referenceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] font-semibold text-[#146EBE] inline-flex items-center gap-1"
                      >
                        {item.referenceDomain} <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleSaved(item.slug)}
                      className="p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950 rounded-lg shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
