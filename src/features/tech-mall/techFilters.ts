// Bộ lọc Sàn Công nghệ: logic thuần (không phụ thuộc React) để TechMallPage dùng và test kiểm tra được.
// Mỗi nhóm lọc cho chọn nhiều giá trị (OR trong nhóm, AND giữa các nhóm); trạng thái lưu trên URL để chia sẻ link.
import type { TechCategorySlug, TechCostModel, TechDivision, TechMaturity, TechProductItem } from './techTypes.ts';

export type Lang3 = 'vi' | 'en' | 'zh';
export interface Label3 { vi: string; en: string; zh: string }

export type TechSortMode =
  | 'featured'
  | 'score_desc'
  | 'newest'
  | 'title_az'
  | 'deploy_desc'
  | 'cost_desc'
  | 'security_desc'
  | 'impact_desc'
  | 'priced_first';

export type YearBucket = 'y2025' | 'y2023' | 'y2019' | 'before2019';
export type PriceKind = 'public' | 'reference' | 'free' | 'contact';
export type StrengthKey = 'maturity' | 'deployEase' | 'costEfficiency' | 'security' | 'economicImpact';

export interface TechFilterState {
  q: string;
  division: 'all' | TechDivision;
  categories: TechCategorySlug[];
  maturity: TechMaturity[];
  cost: TechCostModel[];
  countries: string[];
  industries: string[];
  years: YearBucket[];
  price: PriceKind[];
  minScore: number;
  strengths: StrengthKey[];
  verified: boolean;
  sort: TechSortMode;
}

export type FacetKey = 'division' | 'categories' | 'maturity' | 'cost' | 'countries' | 'industries' | 'years' | 'price' | 'minScore' | 'strengths' | 'verified';

export const EMPTY_FILTERS: TechFilterState = {
  q: '',
  division: 'all',
  categories: [],
  maturity: [],
  cost: [],
  countries: [],
  industries: [],
  years: [],
  price: [],
  minScore: 0,
  strengths: [],
  verified: false,
  sort: 'featured',
};

export const STRENGTH_THRESHOLD = 8.5;
export const MIN_SCORE_OPTIONS = [7, 8, 8.5] as const;

// ------------------------------------------------------------------ text
/** Chuẩn hóa để tìm không dấu: bỏ dấu tiếng Việt, đ -> d, chữ thường, gộp khoảng trắng. */
export function normalizeText(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

// ------------------------------------------------------------------ countries
export const COUNTRY_LABELS: Record<string, Label3> = {
  vn: { vi: 'Việt Nam', en: 'Vietnam', zh: '越南' },
  us: { vi: 'Mỹ', en: 'USA', zh: '美国' },
  cn: { vi: 'Trung Quốc', en: 'China', zh: '中国' },
  de: { vi: 'Đức', en: 'Germany', zh: '德国' },
  fr: { vi: 'Pháp', en: 'France', zh: '法国' },
  ch: { vi: 'Thụy Sĩ', en: 'Switzerland', zh: '瑞士' },
  gb: { vi: 'Anh', en: 'UK', zh: '英国' },
  ca: { vi: 'Canada', en: 'Canada', zh: '加拿大' },
  tw: { vi: 'Đài Loan', en: 'Taiwan', zh: '中国台湾' },
  nl: { vi: 'Hà Lan', en: 'Netherlands', zh: '荷兰' },
  se: { vi: 'Thụy Điển', en: 'Sweden', zh: '瑞典' },
  dk: { vi: 'Đan Mạch', en: 'Denmark', zh: '丹麦' },
  no: { vi: 'Na Uy', en: 'Norway', zh: '挪威' },
  fi: { vi: 'Phần Lan', en: 'Finland', zh: '芬兰' },
  cz: { vi: 'Séc', en: 'Czechia', zh: '捷克' },
  il: { vi: 'Israel', en: 'Israel', zh: '以色列' },
  sg: { vi: 'Singapore', en: 'Singapore', zh: '新加坡' },
  jp: { vi: 'Nhật Bản', en: 'Japan', zh: '日本' },
  kr: { vi: 'Hàn Quốc', en: 'South Korea', zh: '韩国' },
  in: { vi: 'Ấn Độ', en: 'India', zh: '印度' },
  au: { vi: 'Úc', en: 'Australia', zh: '澳大利亚' },
  hk: { vi: 'Hồng Kông', en: 'Hong Kong', zh: '中国香港' },
  ee: { vi: 'Estonia', en: 'Estonia', zh: '爱沙尼亚' },
  lt: { vi: 'Litva', en: 'Lithuania', zh: '立陶宛' },
  ie: { vi: 'Ireland', en: 'Ireland', zh: '爱尔兰' },
  ro: { vi: 'Romania', en: 'Romania', zh: '罗马尼亚' },
  be: { vi: 'Bỉ', en: 'Belgium', zh: '比利时' },
  es: { vi: 'Tây Ban Nha', en: 'Spain', zh: '西班牙' },
  it: { vi: 'Ý', en: 'Italy', zh: '意大利' },
  ua: { vi: 'Ukraine', en: 'Ukraine', zh: '乌克兰' },
  hu: { vi: 'Hungary', en: 'Hungary', zh: '匈牙利' },
  pl: { vi: 'Ba Lan', en: 'Poland', zh: '波兰' },
  bg: { vi: 'Bulgaria', en: 'Bulgaria', zh: '保加利亚' },
  intl: { vi: 'Quốc tế, cộng đồng mã nguồn mở', en: 'International & open-source community', zh: '国际与开源社区' },
  other: { vi: 'Khác', en: 'Other', zh: '其他' },
};

const COUNTRY_ALIASES: Record<string, string> = {
  usa: 'us', us: 'us', 'united states': 'us', vietnam: 'vn', 'viet nam': 'vn', china: 'cn', germany: 'de', france: 'fr',
  switzerland: 'ch', uk: 'gb', 'united kingdom': 'gb', canada: 'ca', taiwan: 'tw', netherlands: 'nl', sweden: 'se',
  denmark: 'dk', norway: 'no', finland: 'fi', 'czech republic': 'cz', czechia: 'cz', israel: 'il', singapore: 'sg',
  japan: 'jp', 'south korea': 'kr', korea: 'kr', india: 'in', australia: 'au', 'hong kong': 'hk', estonia: 'ee',
  lithuania: 'lt', ireland: 'ie', romania: 'ro', belgium: 'be', spain: 'es', italy: 'it', ukraine: 'ua', hungary: 'hu',
  poland: 'pl', bulgaria: 'bg',
};

/** Tách originCountryEn ("USA / Vietnam", "Switzerland, Sweden", "Global (Switzerland / US)") thành mã quốc gia. */
export function countryKeys(originCountryEn: string): string[] {
  const cleaned = originCountryEn.replace(/\([^)]*\)/g, ' ');
  const out = new Set<string>();
  for (const raw of cleaned.split(/[\/,]/)) {
    const t = normalizeText(raw);
    if (!t) continue;
    if (/^(international|global|open[- ]source|worldwide)/.test(t)) {
      out.add('intl');
      continue;
    }
    out.add(COUNTRY_ALIASES[t] || 'other');
  }
  if (out.size === 0) out.add('other');
  return [...out];
}

// ------------------------------------------------------------------ industries
export interface IndustryGroup { key: string; label: Label3; re: RegExp }

export const INDUSTRY_GROUPS: IndustryGroup[] = [
  { key: 'education', label: { vi: 'Giáo dục, đào tạo', en: 'Education & training', zh: '教育与培训' }, re: /educat|school|universit|k-12|stem|learn|training|student|teach|exam/ },
  { key: 'manufacturing', label: { vi: 'Sản xuất, công nghiệp', en: 'Manufacturing & industry', zh: '制造与工业' }, re: /manufactur|factor|industr|electronic|plastic|machin|semiconductor|assembly|mining/ },
  { key: 'retail', label: { vi: 'Bán lẻ, thương mại điện tử', en: 'Retail & e-commerce', zh: '零售与电商' }, re: /retail|commerce|shop|consumer|merchant|brand/ },
  { key: 'hospitality', label: { vi: 'Du lịch, khách sạn, F&B', en: 'Travel, hospitality & F&B', zh: '旅游、酒店与餐饮' }, re: /restaurant|hotel|hospitality|touris|travel|food|beverage|f&b/ },
  { key: 'finance', label: { vi: 'Tài chính, ngân hàng, Web3', en: 'Finance, banking & Web3', zh: '金融、银行与 Web3' }, re: /bank|financ|fintech|insur|invest|payment|trading|quant|accounting|web3|crypto|defi|blockchain/ },
  { key: 'logistics', label: { vi: 'Kho vận, chuỗi cung ứng', en: 'Logistics & supply chain', zh: '物流与供应链' }, re: /logistic|supply chain|warehous|delivery|shipping|freight|last-mile|postal/ },
  { key: 'healthcare', label: { vi: 'Y tế, chăm sóc sức khỏe', en: 'Healthcare', zh: '医疗健康' }, re: /health|hospital|medic|clinic|pharma|surgery|biotech|care|wellness|fitness/ },
  { key: 'agriculture', label: { vi: 'Nông nghiệp, truy xuất', en: 'Agriculture & traceability', zh: '农业与溯源' }, re: /agri|farm|cooperative|aquacult|fisher|forestry|crop|livestock/ },
  { key: 'energy', label: { vi: 'Năng lượng, điện, dầu khí', en: 'Energy, power & oil/gas', zh: '能源、电力与油气' }, re: /energy|utilit|power|oil|gas|solar|grid|renewable|carbon|esg/ },
  { key: 'telecom', label: { vi: 'Viễn thông, hạ tầng số', en: 'Telecom & digital infrastructure', zh: '电信与数字基础设施' }, re: /telecom|network|isp|5g|data cent|satellite|connectivity/ },
  { key: 'public', label: { vi: 'Chính phủ, an ninh, đô thị', en: 'Government, safety & cities', zh: '政府、安全与城市' }, re: /government|public|smart cit|defen|police|military|safety|security|emergency|rescue/ },
  { key: 'tech', label: { vi: 'Phần mềm, CNTT, nghiên cứu', en: 'Software, IT & research', zh: '软件、IT 与科研' }, re: /software|saas|developer|devops|\bit\b|ai |cloud|research|lab|scien|engineer|data/ },
  { key: 'media', label: { vi: 'Truyền thông, game, sáng tạo', en: 'Media, gaming & creative', zh: '媒体、游戏与创意' }, re: /media|gaming|game|entertain|creat|film|marketing|advertis|content|esport|music|design/ },
  { key: 'construction', label: { vi: 'Xây dựng, bất động sản', en: 'Construction & real estate', zh: '建筑与房地产' }, re: /construct|real estate|architect|survey|urban|infrastructure|building|facilit|property/ },
  { key: 'mobility', label: { vi: 'Ô tô, giao thông, hàng không', en: 'Automotive, mobility & aviation', zh: '汽车、交通与航空' }, re: /automotive|mobility|transport|\bev\b|aviation|aerospace|fleet|vehicle|traffic/ },
  { key: 'sme', label: { vi: 'Doanh nghiệp nhỏ, cá nhân', en: 'SMEs & individuals', zh: '中小企业与个人' }, re: /\bsmes?\b|small|household|individual|personal|startup|freelanc|home|family|consumer/ },
];

export function industryKeys(industriesEn: string[]): string[] {
  const text = ` ${industriesEn.join(' | ').toLowerCase()} `;
  return INDUSTRY_GROUPS.filter((g) => g.re.test(text)).map((g) => g.key);
}

// ------------------------------------------------------------------ year, price, score
export const YEAR_LABELS: Record<YearBucket, Label3> = {
  y2025: { vi: 'Mới ra mắt (2025–2026)', en: 'New (2025-2026)', zh: '新品（2025-2026）' },
  y2023: { vi: '2023–2024', en: '2023-2024', zh: '2023-2024' },
  y2019: { vi: '2019–2022', en: '2019-2022', zh: '2019-2022' },
  before2019: { vi: 'Trước 2019 (lâu đời)', en: 'Before 2019 (established)', zh: '2019 年前（成熟）' },
};

export function firstYear(releaseYear: string): number {
  const m = releaseYear.match(/(19|20)\d{2}/);
  return m ? Number(m[0]) : 0;
}

export function yearBucket(releaseYear: string): YearBucket {
  const y = firstYear(releaseYear);
  if (y >= 2025) return 'y2025';
  if (y >= 2023) return 'y2023';
  if (y >= 2019) return 'y2019';
  return 'before2019';
}

export const PRICE_LABELS: Record<PriceKind, Label3> = {
  public: { vi: 'Có giá công khai, có nguồn', en: 'Public price with source', zh: '有公开价格及来源' },
  reference: { vi: 'Có giá tham khảo', en: 'Reference price', zh: '有参考价格' },
  free: { vi: 'Miễn phí, mã nguồn mở', en: 'Free / open source', zh: '免费/开源' },
  contact: { vi: 'Báo giá theo dự án, mức dùng', en: 'Quote or usage-based', zh: '按项目报价或按用量' },
};

const PRICE_FIGURE_RE = /[₫$€£¥]|\busd\b|\bvnd\b|\beur\b|\d{1,3}[.,]\d{3}/i;

/** Mỗi mục thuộc ít nhất một loại giá: có nguồn, tham khảo, miễn phí, hoặc báo giá theo dự án. */
export function priceKinds(p: TechProductItem): PriceKind[] {
  const out: PriceKind[] = [];
  const free = p.costModel === 'open_source' || /^\s*(miễn phí|free)/i.test(p.priceNoteVi) || /^\s*free/i.test(p.priceNoteEn);
  if (p.priceSourceUrl) out.push('public');
  else if (!free && PRICE_FIGURE_RE.test(p.priceNoteVi)) out.push('reference');
  if (free) out.push('free');
  if (out.length === 0) out.push('contact');
  return out;
}

export const STRENGTH_LABELS: Record<StrengthKey, Label3> = {
  maturity: { vi: 'Độ chín công nghệ', en: 'Technology maturity', zh: '技术成熟度' },
  deployEase: { vi: 'Dễ triển khai', en: 'Easy to deploy', zh: '易于部署' },
  costEfficiency: { vi: 'Hiệu quả chi phí', en: 'Cost efficiency', zh: '成本效益' },
  security: { vi: 'Bảo mật, tuân thủ', en: 'Security & compliance', zh: '安全与合规' },
  economicImpact: { vi: 'Tác động kinh tế', en: 'Economic impact', zh: '经济影响' },
};

export function averageScore(p: TechProductItem): number {
  const s = p.scores;
  return (s.maturity + s.deployEase + s.costEfficiency + s.security + s.economicImpact) / 5;
}

// ------------------------------------------------------------------ meta per product
export interface TechItemMeta {
  countries: string[];
  industries: string[];
  year: YearBucket;
  firstYear: number;
  price: PriceKind[];
  avg: number;
  search: string;
}

/**
 * Tạo dữ liệu phụ cho từng mục. `base` là bản gốc (trước lớp tiếng Trung) để khóa quốc gia, ngành luôn ổn định;
 * `extraText` thêm chữ hiển thị (tên chuyên mục, bản tiếng Trung) để ô tìm kiếm khớp mọi ngôn ngữ.
 */
export function buildItemMeta(base: TechProductItem, extraText: string[] = []): TechItemMeta {
  const parts = [
    base.titleVi, base.titleEn, base.vendor, base.originCountryVi, base.originCountryEn,
    base.shortDescVi, base.shortDescEn, base.tldrVi, base.tldrEn,
    ...base.highlightsVi, ...base.highlightsEn, ...base.industriesVi, ...base.industriesEn,
    ...base.specs.flatMap((s) => [s.valueVi, s.valueEn]),
    base.referenceDomain, base.slug.replace(/-/g, ' '),
    ...extraText,
  ];
  return {
    countries: countryKeys(base.originCountryEn),
    industries: industryKeys(base.industriesEn),
    year: yearBucket(base.releaseYear),
    firstYear: firstYear(base.releaseYear),
    price: priceKinds(base),
    avg: averageScore(base),
    search: normalizeText(parts.join(' • ')),
  };
}

// ------------------------------------------------------------------ matching
function hasAny<T>(selected: T[], values: T[]): boolean {
  return selected.length === 0 || values.some((v) => selected.includes(v));
}

export function matchesFilters(p: TechProductItem, meta: TechItemMeta, f: TechFilterState, except?: FacetKey): boolean {
  if (except !== 'division' && f.division !== 'all' && p.division !== f.division) return false;
  if (except !== 'categories' && f.categories.length && !f.categories.includes(p.categorySlug)) return false;
  if (except !== 'maturity' && f.maturity.length && !f.maturity.includes(p.maturity)) return false;
  if (except !== 'cost' && f.cost.length && !f.cost.includes(p.costModel)) return false;
  if (except !== 'countries' && !hasAny(f.countries, meta.countries)) return false;
  if (except !== 'industries' && !hasAny(f.industries, meta.industries)) return false;
  if (except !== 'years' && f.years.length && !f.years.includes(meta.year)) return false;
  if (except !== 'price' && !hasAny(f.price, meta.price)) return false;
  if (except !== 'minScore' && f.minScore > 0 && meta.avg + 1e-9 < f.minScore) return false;
  if (except !== 'strengths' && f.strengths.some((k) => p.scores[k] < STRENGTH_THRESHOLD)) return false;
  if (except !== 'verified' && f.verified && !p.verifiedAt) return false;
  const q = normalizeText(f.q);
  if (q) {
    for (const token of q.split(' ')) {
      if (token && !meta.search.includes(token)) return false;
    }
  }
  return true;
}

/** Đếm số mục cho từng giá trị của một nhóm, giữ nguyên các nhóm lọc khác (kiểu sàn TMĐT). */
export function facetCounts(
  items: TechProductItem[],
  metas: Map<string, TechItemMeta>,
  f: TechFilterState,
  facet: Exclude<FacetKey, 'minScore' | 'verified' | 'division'>,
): Map<string, number> {
  const out = new Map<string, number>();
  for (const p of items) {
    const meta = metas.get(p.slug);
    if (!meta || !matchesFilters(p, meta, f, facet)) continue;
    let values: string[];
    switch (facet) {
      case 'categories': values = [p.categorySlug]; break;
      case 'maturity': values = [p.maturity]; break;
      case 'cost': values = [p.costModel]; break;
      case 'countries': values = meta.countries; break;
      case 'industries': values = meta.industries; break;
      case 'years': values = [meta.year]; break;
      case 'price': values = meta.price; break;
      case 'strengths':
        values = (Object.keys(STRENGTH_LABELS) as StrengthKey[]).filter((k) => p.scores[k] >= STRENGTH_THRESHOLD);
        break;
    }
    for (const v of values) out.set(v, (out.get(v) || 0) + 1);
  }
  return out;
}

export function sortItems(
  items: TechProductItem[],
  metas: Map<string, TechItemMeta>,
  sort: TechSortMode,
  titleOf: (p: TechProductItem) => string,
  locale: string,
): TechProductItem[] {
  if (sort === 'featured') return items;
  const by = (fn: (p: TechProductItem) => number) => (a: TechProductItem, b: TechProductItem) => fn(b) - fn(a);
  const avg = (p: TechProductItem) => metas.get(p.slug)?.avg ?? averageScore(p);
  const list = [...items];
  switch (sort) {
    case 'score_desc': return list.sort(by(avg));
    case 'newest': return list.sort((a, b) => (metas.get(b.slug)?.firstYear ?? 0) - (metas.get(a.slug)?.firstYear ?? 0) || avg(b) - avg(a));
    case 'title_az': return list.sort((a, b) => titleOf(a).localeCompare(titleOf(b), locale));
    case 'deploy_desc': return list.sort(by((p) => p.scores.deployEase));
    case 'cost_desc': return list.sort(by((p) => p.scores.costEfficiency));
    case 'security_desc': return list.sort(by((p) => p.scores.security));
    case 'impact_desc': return list.sort(by((p) => p.scores.economicImpact));
    case 'priced_first':
      return list.sort((a, b) => Number(Boolean(b.priceSourceUrl)) - Number(Boolean(a.priceSourceUrl)) || avg(b) - avg(a));
  }
  return list;
}

// ------------------------------------------------------------------ URL
const SORTS: TechSortMode[] = ['featured', 'score_desc', 'newest', 'title_az', 'deploy_desc', 'cost_desc', 'security_desc', 'impact_desc', 'priced_first'];
const MATURITIES: TechMaturity[] = ['mass', 'enterprise', 'frontier'];
const COSTS: TechCostModel[] = ['consumer_hardware', 'open_source', 'cloud_payg', 'enterprise_saas'];
const YEARS: YearBucket[] = ['y2025', 'y2023', 'y2019', 'before2019'];
const PRICES: PriceKind[] = ['public', 'reference', 'free', 'contact'];
const STRENGTHS: StrengthKey[] = ['maturity', 'deployEase', 'costEfficiency', 'security', 'economicImpact'];

function list(params: URLSearchParams, key: string): string[] {
  const v = params.get(key);
  return v ? v.split(',').map((x) => x.trim()).filter(Boolean) : [];
}
function pick<T extends string>(values: string[], allowed: readonly T[]): T[] {
  return [...new Set(values)].filter((v): v is T => (allowed as readonly string[]).includes(v));
}

export function parseFilters(params: URLSearchParams, validCategories: readonly string[]): TechFilterState {
  const div = params.get('phan-khu');
  const countries = pick(list(params, 'quoc-gia'), Object.keys(COUNTRY_LABELS));
  if (params.get('xuat-xu') === 'viet-nam' && !countries.includes('vn')) countries.push('vn');
  const score = Number(params.get('diem'));
  const sort = params.get('sap-xep') as TechSortMode | null;
  return {
    q: params.get('q') || '',
    division: div === 'phan-cung' || div === 'hardware' ? 'hardware' : div === 'giai-phap' || div === 'solution' ? 'solution' : 'all',
    categories: pick(list(params, 'nganh'), validCategories) as TechCategorySlug[],
    maturity: pick(list(params, 'muc-do'), MATURITIES),
    cost: pick(list(params, 'chi-phi'), COSTS),
    countries,
    industries: pick(list(params, 'linh-vuc'), INDUSTRY_GROUPS.map((g) => g.key)),
    years: pick(list(params, 'nam'), YEARS),
    price: pick(list(params, 'gia'), PRICES),
    minScore: (MIN_SCORE_OPTIONS as readonly number[]).includes(score) ? score : 0,
    strengths: pick(list(params, 'the-manh'), STRENGTHS),
    verified: params.get('kiem-chung') === '1',
    sort: sort && SORTS.includes(sort) ? sort : 'featured',
  };
}

export function serializeFilters(f: TechFilterState): URLSearchParams {
  const p = new URLSearchParams();
  if (f.q.trim()) p.set('q', f.q);
  if (f.division !== 'all') p.set('phan-khu', f.division === 'hardware' ? 'phan-cung' : 'giai-phap');
  if (f.categories.length) p.set('nganh', f.categories.join(','));
  if (f.maturity.length) p.set('muc-do', f.maturity.join(','));
  if (f.cost.length) p.set('chi-phi', f.cost.join(','));
  if (f.countries.length) p.set('quoc-gia', f.countries.join(','));
  if (f.industries.length) p.set('linh-vuc', f.industries.join(','));
  if (f.years.length) p.set('nam', f.years.join(','));
  if (f.price.length) p.set('gia', f.price.join(','));
  if (f.minScore > 0) p.set('diem', String(f.minScore));
  if (f.strengths.length) p.set('the-manh', f.strengths.join(','));
  if (f.verified) p.set('kiem-chung', '1');
  if (f.sort !== 'featured') p.set('sap-xep', f.sort);
  return p;
}

/** Số nhóm lọc đang bật (không tính ô tìm kiếm và sắp xếp), dùng cho nút "Bộ lọc (n)". */
export function activeFilterCount(f: TechFilterState): number {
  return (
    (f.division !== 'all' ? 1 : 0) + f.categories.length + f.maturity.length + f.cost.length + f.countries.length +
    f.industries.length + f.years.length + f.price.length + (f.minScore > 0 ? 1 : 0) + f.strengths.length + (f.verified ? 1 : 0)
  );
}

export function toggleValue<T>(values: T[], v: T): T[] {
  return values.includes(v) ? values.filter((x) => x !== v) : [...values, v];
}
