// Bộ lọc Sàn AI Skills: logic thuần (không phụ thuộc React) để SkillsMarketplacePage dùng và test kiểm tra được.
// Mỗi nhóm lọc cho chọn nhiều giá trị (OR trong nhóm, AND giữa các nhóm); trạng thái lưu trên URL để chia sẻ link.
// Khóa phân loại (agent, ngôn ngữ, giấy phép, yêu cầu) luôn tính trên bản gốc tiếng Việt để ổn định ở cả 3 ngôn ngữ.
import type { AISkillItem, SkillCategorySlug, SkillCostType, SkillDifficulty } from './aiSkillsData.ts';

export interface Label3 { vi: string; en: string; zh: string }

export type SkillSortMode = 'recommended' | 'stars_desc' | 'newest' | 'az' | 'easy_first';
export type AgentKey =
  | 'claude-code' | 'claude-app' | 'codex' | 'chatgpt' | 'cursor' | 'antigravity' | 'gemini'
  | 'copilot' | 'opencode' | 'windsurf' | 'skillmd' | 'other';
export type LangKey = 'vi' | 'en' | 'zh' | 'ja' | 'ko' | 'multi' | 'other';
export type LicenseKey = 'permissive' | 'attribution' | 'copyleft' | 'noncommercial' | 'vne' | 'none';
export type StarBucket = 's50k' | 's10k' | 's1k' | 's100' | 'lt100' | 'nostar';
export type NeedKey = 'apikey' | 'paid' | 'none';
export type BadgeKey = 'recommended' | 'academic' | 'vne';

export type DifficultyKey = SkillDifficulty;
type CategoryKey = Exclude<SkillCategorySlug, 'all'>;

export interface SkillFilterState {
  q: string;
  categories: CategoryKey[];
  agents: AgentKey[];
  langs: LangKey[];
  licenses: LicenseKey[];
  stars: StarBucket[];
  difficulty: DifficultyKey[];
  origin: SkillCostType[];
  needs: NeedKey[];
  badges: BadgeKey[];
  sort: SkillSortMode;
}

export type FacetKey = 'categories' | 'agents' | 'langs' | 'licenses' | 'stars' | 'difficulty' | 'origin' | 'needs' | 'badges';

export const EMPTY_FILTERS: SkillFilterState = {
  q: '',
  categories: [],
  agents: [],
  langs: [],
  licenses: [],
  stars: [],
  difficulty: [],
  origin: [],
  needs: [],
  badges: [],
  sort: 'recommended',
};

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

// ------------------------------------------------------------------ agents
export const AGENT_LABELS: Record<AgentKey, Label3> = {
  'claude-code': { vi: 'Claude Code', en: 'Claude Code', zh: 'Claude Code' },
  'claude-app': { vi: 'Claude (web, Desktop, Cowork)', en: 'Claude (web, Desktop, Cowork)', zh: 'Claude（网页、桌面、Cowork）' },
  codex: { vi: 'OpenAI Codex', en: 'OpenAI Codex', zh: 'OpenAI Codex' },
  chatgpt: { vi: 'ChatGPT', en: 'ChatGPT', zh: 'ChatGPT' },
  cursor: { vi: 'Cursor', en: 'Cursor', zh: 'Cursor' },
  antigravity: { vi: 'Google Antigravity', en: 'Google Antigravity', zh: 'Google Antigravity' },
  gemini: { vi: 'Gemini (CLI, Gem)', en: 'Gemini (CLI, Gems)', zh: 'Gemini（CLI、Gem）' },
  copilot: { vi: 'GitHub Copilot', en: 'GitHub Copilot', zh: 'GitHub Copilot' },
  opencode: { vi: 'OpenCode', en: 'OpenCode', zh: 'OpenCode' },
  windsurf: { vi: 'Windsurf', en: 'Windsurf', zh: 'Windsurf' },
  skillmd: { vi: 'Mọi agent đọc SKILL.md', en: 'Any SKILL.md agent', zh: '任何支持 SKILL.md 的智能体' },
  other: { vi: 'Agent khác', en: 'Other agents', zh: '其他智能体' },
};
export const AGENT_ORDER: AgentKey[] = ['claude-code', 'claude-app', 'codex', 'chatgpt', 'cursor', 'antigravity', 'gemini', 'copilot', 'opencode', 'windsurf', 'skillmd', 'other'];

export function agentKey(name: string): AgentKey {
  const t = normalizeText(name);
  if (t === 'claude code') return 'claude-code';
  if (t.startsWith('claude')) return 'claude-app';
  if (t.startsWith('codex')) return 'codex';
  if (t.startsWith('chatgpt')) return 'chatgpt';
  if (t.startsWith('cursor')) return 'cursor';
  if (t.startsWith('antigravity')) return 'antigravity';
  if (t.startsWith('gemini')) return 'gemini';
  if (t.includes('copilot')) return 'copilot';
  if (t.startsWith('opencode')) return 'opencode';
  if (t.startsWith('windsurf')) return 'windsurf';
  if (t.includes('skill.md') || t === 'agent skills') return 'skillmd';
  return 'other';
}

export function agentKeys(agents: string[]): AgentKey[] {
  const out = new Set<AgentKey>(agents.map(agentKey));
  if (out.size === 0) out.add('other');
  return AGENT_ORDER.filter((k) => out.has(k));
}

// ------------------------------------------------------------------ languages
export const LANG_LABELS: Record<LangKey, Label3> = {
  vi: { vi: 'Có tiếng Việt', en: 'Vietnamese', zh: '越南语' },
  en: { vi: 'Tiếng Anh', en: 'English', zh: '英语' },
  zh: { vi: 'Tiếng Trung', en: 'Chinese', zh: '中文' },
  ja: { vi: 'Tiếng Nhật', en: 'Japanese', zh: '日语' },
  ko: { vi: 'Tiếng Hàn', en: 'Korean', zh: '韩语' },
  multi: { vi: 'Đa ngôn ngữ', en: 'Multilingual', zh: '多语言' },
  other: { vi: 'Ngôn ngữ khác', en: 'Other languages', zh: '其他语言' },
};
export const LANG_ORDER: LangKey[] = ['vi', 'en', 'zh', 'ja', 'ko', 'multi', 'other'];

/** Đọc languageLabel bản tiếng Việt ("English / Tiếng Trung", "Song ngữ Anh – Việt"...) thành mã ngôn ngữ. */
export function langKeys(languageLabel: string): LangKey[] {
  const t = normalizeText(languageLabel);
  const out = new Set<LangKey>();
  if (/viet|vietnamese/.test(t)) out.add('vi');
  if (/english|\banh\b/.test(t)) out.add('en');
  if (/trung|chinese|中文/.test(t)) out.add('zh');
  if (/nhat|japanese|日本語/.test(t)) out.add('ja');
  if (/\bhan\b|korean|한국어/.test(t)) out.add('ko');
  if (/bo dao nha|portug|\bduc\b|german|deutsch/.test(t)) out.add('other');
  // "Đa ngôn ngữ": tác giả ghi multilingual, hoặc skill có từ 3 ngôn ngữ trở lên (song ngữ không tính).
  if (/multilingual|da ngon ngu/.test(t) || out.size >= 3) out.add('multi');
  if (out.size === 0) out.add('other');
  return LANG_ORDER.filter((k) => out.has(k));
}

// ------------------------------------------------------------------ licenses
export const LICENSE_LABELS: Record<LicenseKey, Label3> = {
  permissive: { vi: 'Tự do (MIT, Apache, BSD, CC0)', en: 'Permissive (MIT, Apache, BSD, CC0)', zh: '宽松（MIT、Apache、BSD、CC0）' },
  attribution: { vi: 'Ghi công (CC BY, CC BY-SA)', en: 'Attribution (CC BY, CC BY-SA)', zh: '署名（CC BY、CC BY-SA）' },
  copyleft: { vi: 'Copyleft (GPL, AGPL)', en: 'Copyleft (GPL, AGPL)', zh: 'Copyleft（GPL、AGPL）' },
  noncommercial: { vi: 'Phi thương mại (CC BY-NC)', en: 'Non-commercial (CC BY-NC)', zh: '非商业（CC BY-NC）' },
  vne: { vi: 'Bản quyền VNEconomics', en: 'VNEconomics license', zh: 'VNEconomics 授权' },
  none: { vi: 'Chưa có giấy phép', en: 'No license', zh: '无许可证' },
};
export const LICENSE_ORDER: LicenseKey[] = ['permissive', 'attribution', 'copyleft', 'noncommercial', 'vne', 'none'];

export function licenseKey(license: string): LicenseKey {
  const t = license.trim();
  if (/^no license|chưa khai báo giấy phép|all rights reserved/i.test(t)) return 'none';
  if (/vneconomics/i.test(t)) return 'vne';
  if (/\bNC\b|-NC|phi thương mại|non-commercial/i.test(t)) return 'noncommercial';
  if (/\b(A?GPL|LGPL)/i.test(t)) return 'copyleft';
  if (/CC-BY|CC BY/i.test(t)) return 'attribution';
  return 'permissive';
}

// ------------------------------------------------------------------ stars
export const STAR_LABELS: Record<StarBucket, Label3> = {
  s50k: { vi: 'Từ 50.000 sao', en: '50,000+ stars', zh: '5 万星以上' },
  s10k: { vi: '10.000 – 49.999 sao', en: '10,000-49,999 stars', zh: '1 万 - 5 万星' },
  s1k: { vi: '1.000 – 9.999 sao', en: '1,000-9,999 stars', zh: '1000 - 1 万星' },
  s100: { vi: '100 – 999 sao', en: '100-999 stars', zh: '100 - 999 星' },
  lt100: { vi: 'Dưới 100 sao (repo mới)', en: 'Under 100 stars (new repos)', zh: '100 星以下（新仓库）' },
  nostar: { vi: 'Không áp dụng (gói Make-in-VNE)', en: 'Not applicable (Make-in-VNE)', zh: '不适用（Make-in-VNE）' },
};
export const STAR_ORDER: StarBucket[] = ['s50k', 's10k', 's1k', 's100', 'lt100', 'nostar'];

export function parseStars(stars?: string): number {
  if (!stars) return 0;
  const digits = stars.replace(/[^0-9]/g, '');
  return digits ? parseInt(digits, 10) : 0;
}

export function starBucket(stars?: string): StarBucket {
  if (!stars || !/\d/.test(stars)) return 'nostar';
  const n = parseStars(stars);
  if (n >= 50000) return 's50k';
  if (n >= 10000) return 's10k';
  if (n >= 1000) return 's1k';
  if (n >= 100) return 's100';
  return 'lt100';
}

// ------------------------------------------------------------------ requirements
export const NEED_LABELS: Record<NeedKey, Label3> = {
  apikey: { vi: 'Cần khóa API hoặc tài khoản dịch vụ', en: 'Needs an API key or service account', zh: '需要 API 密钥或服务账号' },
  paid: { vi: 'Có phần trả phí (theo ghi chú)', en: 'Has paid parts (per notes)', zh: '含付费部分（据说明）' },
  none: { vi: 'Không ghi chú cần API hay trả phí', en: 'No API or paid notes', zh: '未注明需 API 或付费' },
};
export const NEED_ORDER: NeedKey[] = ['none', 'apikey', 'paid'];

const API_RE = /api[ -]?key|khóa api|khóa [a-z0-9 ]{1,20} api|api sinh ảnh|api trả phí|cần (một )?tài khoản|cần tài khoản|tài khoản (apify|microsoft fabric|hoặc api key)|x402/i;
const PAID_RE = /trả phí|có phí|tốn phí|phát sinh (chi )?phí|credits|bản pro|gói pro|usdc/i;

/** Đọc phần Hạn chế và Lợi ích (bản tiếng Việt) để biết skill có ghi chú cần khóa API hay có phần trả phí. */
export function needKeys(item: Pick<AISkillItem, 'limits' | 'benefitNote'>): NeedKey[] {
  const text = [...item.limits, item.benefitNote].join(' ');
  const out: NeedKey[] = [];
  if (API_RE.test(text)) out.push('apikey');
  if (PAID_RE.test(text)) out.push('paid');
  if (out.length === 0) out.push('none');
  return out;
}

// ------------------------------------------------------------------ other labels
export const DIFFICULTY_ORDER: DifficultyKey[] = ['Cơ bản', 'Trung bình', 'Nâng cao'];
const DIFFICULTY_RANK: Record<string, number> = { 'Cơ bản': 0, 'Trung bình': 1, 'Nâng cao': 2 };

export const ORIGIN_LABELS: Record<SkillCostType, Label3> = {
  points: { vi: 'Make-in-VNE (gói .zip)', en: 'Make-in-VNE (.zip pack)', zh: 'Make-in-VNE（.zip 包）' },
  opensource: { vi: 'Mã nguồn mở GitHub', en: 'Open source on GitHub', zh: 'GitHub 开源' },
};
export const ORIGIN_ORDER: SkillCostType[] = ['opensource', 'points'];

export const BADGE_LABELS: Record<BadgeKey, Label3> = {
  recommended: { vi: 'Khuyên dùng', en: 'Recommended', zh: '推荐' },
  academic: { vi: 'Chuẩn NCKH / EEAT', en: 'Academic / EEAT', zh: '学术 / EEAT' },
  vne: { vi: 'Make-in-VNE', en: 'Make-in-VNE', zh: 'Make-in-VNE' },
};
export const BADGE_ORDER: BadgeKey[] = ['recommended', 'academic', 'vne'];

export const SORT_LABELS: Record<SkillSortMode, Label3> = {
  recommended: { vi: 'Khuyên dùng', en: 'Recommended', zh: '推荐' },
  stars_desc: { vi: 'Nhiều sao nhất', en: 'Most stars', zh: '星标最多' },
  newest: { vi: 'Mới lên sàn', en: 'Newly added', zh: '最新上架' },
  az: { vi: 'Tên A–Z', en: 'Name A–Z', zh: '名称 A–Z' },
  easy_first: { vi: 'Dễ dùng trước', en: 'Easiest first', zh: '由易到难' },
};
export const SORT_ORDER: SkillSortMode[] = ['recommended', 'stars_desc', 'newest', 'az', 'easy_first'];

// ------------------------------------------------------------------ meta per skill
export interface SkillItemMeta {
  agents: AgentKey[];
  langs: LangKey[];
  license: LicenseKey;
  stars: number;
  starBucket: StarBucket;
  needs: NeedKey[];
  badges: BadgeKey[];
  order: number;
  search: string;
}

/**
 * Tạo dữ liệu phụ cho một skill. `base` là bản gốc tiếng Việt (khóa phân loại ổn định);
 * `order` là vị trí trong danh mục (mục thêm sau có số lớn hơn); `extraText` thêm chữ của bản đang hiển thị
 * (tiếng Anh, tiếng Trung, tên chuyên mục) để ô tìm kiếm khớp mọi ngôn ngữ.
 */
export function buildItemMeta(base: AISkillItem, order: number, extraText: string[] = []): SkillItemMeta {
  const parts = [
    base.title, base.shortDesc, base.summary, base.authorOrg, base.sourceRepo || '', base.categoryName,
    base.primaryTag, ...base.tags, ...base.compatibleAgents, base.languageLabel, base.license,
    ...base.useCases, base.slug.replace(/-/g, ' '),
    ...extraText,
  ];
  const badges: BadgeKey[] = [];
  if (base.isRecommended) badges.push('recommended');
  if (base.isAcademicEEAT) badges.push('academic');
  if (base.isMakeInVNE) badges.push('vne');
  return {
    agents: agentKeys(base.compatibleAgents),
    langs: langKeys(base.languageLabel),
    license: licenseKey(base.license),
    stars: parseStars(base.githubStars),
    starBucket: starBucket(base.githubStars),
    needs: needKeys(base),
    badges,
    order,
    search: normalizeText(parts.join(' • ')),
  };
}

// ------------------------------------------------------------------ matching
function hasAny<T>(selected: T[], values: T[]): boolean {
  return selected.length === 0 || values.some((v) => selected.includes(v));
}

export function matchesFilters(s: AISkillItem, meta: SkillItemMeta, f: SkillFilterState, except?: FacetKey): boolean {
  if (except !== 'categories' && f.categories.length && !f.categories.includes(s.categorySlug)) return false;
  if (except !== 'agents' && !hasAny(f.agents, meta.agents)) return false;
  if (except !== 'langs' && !hasAny(f.langs, meta.langs)) return false;
  if (except !== 'licenses' && f.licenses.length && !f.licenses.includes(meta.license)) return false;
  if (except !== 'stars' && f.stars.length && !f.stars.includes(meta.starBucket)) return false;
  if (except !== 'difficulty' && f.difficulty.length && !f.difficulty.includes(s.difficulty)) return false;
  if (except !== 'origin' && f.origin.length && !f.origin.includes(s.costType)) return false;
  if (except !== 'needs' && !hasAny(f.needs, meta.needs)) return false;
  // Nhãn là điều kiện "phải có tất cả" (AND), vì mỗi nhãn là một bộ lọc nhanh độc lập.
  if (except !== 'badges' && f.badges.some((b) => !meta.badges.includes(b))) return false;
  const q = normalizeText(f.q);
  if (q) {
    for (const token of q.split(' ')) {
      if (token && !meta.search.includes(token)) return false;
    }
  }
  return true;
}

/** Đếm số skill cho từng giá trị của một nhóm, giữ nguyên các nhóm lọc khác (kiểu sàn TMĐT). */
export function facetCounts(
  items: AISkillItem[],
  metas: Map<string, SkillItemMeta>,
  f: SkillFilterState,
  facet: FacetKey,
): Map<string, number> {
  const out = new Map<string, number>();
  for (const s of items) {
    const meta = metas.get(s.slug);
    // Nhãn đếm theo AND nên không bỏ qua chính nhóm này.
    if (!meta || !matchesFilters(s, meta, f, facet === 'badges' ? undefined : facet)) continue;
    let values: string[];
    switch (facet) {
      case 'categories': values = [s.categorySlug]; break;
      case 'agents': values = meta.agents; break;
      case 'langs': values = meta.langs; break;
      case 'licenses': values = [meta.license]; break;
      case 'stars': values = [meta.starBucket]; break;
      case 'difficulty': values = [s.difficulty]; break;
      case 'origin': values = [s.costType]; break;
      case 'needs': values = meta.needs; break;
      case 'badges': values = meta.badges; break;
    }
    for (const v of values) out.set(v, (out.get(v) || 0) + 1);
  }
  return out;
}

export function sortItems(
  items: AISkillItem[],
  metas: Map<string, SkillItemMeta>,
  sort: SkillSortMode,
  locale: string,
): AISkillItem[] {
  const m = (s: AISkillItem) => metas.get(s.slug);
  const stars = (s: AISkillItem) => m(s)?.stars ?? 0;
  const order = (s: AISkillItem) => m(s)?.order ?? 0;
  const list = [...items];
  switch (sort) {
    case 'recommended':
      return list.sort((a, b) => Number(b.isRecommended) - Number(a.isRecommended) || order(a) - order(b));
    case 'stars_desc':
      return list.sort((a, b) => stars(b) - stars(a) || a.title.localeCompare(b.title, locale));
    case 'newest':
      return list.sort((a, b) => order(b) - order(a));
    case 'az':
      return list.sort((a, b) => a.title.localeCompare(b.title, locale));
    case 'easy_first':
      return list.sort(
        (a, b) => (DIFFICULTY_RANK[a.difficulty] ?? 1) - (DIFFICULTY_RANK[b.difficulty] ?? 1) || stars(b) - stars(a),
      );
  }
  return list;
}

// ------------------------------------------------------------------ URL
function list(params: URLSearchParams, key: string): string[] {
  const v = params.get(key);
  return v ? v.split(',').map((x) => x.trim()).filter(Boolean) : [];
}
function pick<T extends string>(values: string[], allowed: readonly T[]): T[] {
  return [...new Set(values)].filter((v): v is T => (allowed as readonly string[]).includes(v));
}

// Mức độ dùng mã không dấu trên URL cho gọn.
const DIFF_URL: Record<DifficultyKey, string> = { 'Cơ bản': 'co-ban', 'Trung bình': 'trung-binh', 'Nâng cao': 'nang-cao' };
const DIFF_FROM_URL: Record<string, DifficultyKey> = { 'co-ban': 'Cơ bản', 'trung-binh': 'Trung bình', 'nang-cao': 'Nâng cao' };

export const FILTER_PARAM_KEYS = ['q', 'chuyen-muc', 'agent', 'ngon-ngu', 'giay-phep', 'sao', 'muc-do', 'nguon', 'yeu-cau', 'nhan', 'sap-xep'];

export function parseFilters(params: URLSearchParams, validCategories: readonly string[]): SkillFilterState {
  const sort = params.get('sap-xep') as SkillSortMode | null;
  return {
    q: params.get('q') || '',
    categories: pick(list(params, 'chuyen-muc'), validCategories.filter((c) => c !== 'all')) as CategoryKey[],
    agents: pick(list(params, 'agent'), AGENT_ORDER),
    langs: pick(list(params, 'ngon-ngu'), LANG_ORDER),
    licenses: pick(list(params, 'giay-phep'), LICENSE_ORDER),
    stars: pick(list(params, 'sao'), STAR_ORDER),
    difficulty: [...new Set(list(params, 'muc-do').map((d) => DIFF_FROM_URL[d]).filter(Boolean))],
    origin: pick(list(params, 'nguon'), ORIGIN_ORDER),
    needs: pick(list(params, 'yeu-cau'), NEED_ORDER),
    badges: pick(list(params, 'nhan'), BADGE_ORDER),
    sort: sort && SORT_ORDER.includes(sort) ? sort : 'recommended',
  };
}

export function serializeFilters(f: SkillFilterState): URLSearchParams {
  const p = new URLSearchParams();
  if (f.q.trim()) p.set('q', f.q);
  if (f.categories.length) p.set('chuyen-muc', f.categories.join(','));
  if (f.agents.length) p.set('agent', f.agents.join(','));
  if (f.langs.length) p.set('ngon-ngu', f.langs.join(','));
  if (f.licenses.length) p.set('giay-phep', f.licenses.join(','));
  if (f.stars.length) p.set('sao', f.stars.join(','));
  if (f.difficulty.length) p.set('muc-do', f.difficulty.map((d) => DIFF_URL[d]).join(','));
  if (f.origin.length) p.set('nguon', f.origin.join(','));
  if (f.needs.length) p.set('yeu-cau', f.needs.join(','));
  if (f.badges.length) p.set('nhan', f.badges.join(','));
  if (f.sort !== 'recommended') p.set('sap-xep', f.sort);
  return p;
}

/** Số lựa chọn lọc đang bật (không tính ô tìm kiếm và sắp xếp), dùng cho nút "Bộ lọc (n)". */
export function activeFilterCount(f: SkillFilterState): number {
  return (
    f.categories.length + f.agents.length + f.langs.length + f.licenses.length + f.stars.length +
    f.difficulty.length + f.origin.length + f.needs.length + f.badges.length
  );
}

export function toggleValue<T>(values: T[], v: T): T[] {
  return values.includes(v) ? values.filter((x) => x !== v) : [...values, v];
}
