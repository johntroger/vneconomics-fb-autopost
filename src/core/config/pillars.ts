import type { SupportedLanguage } from '../i18n/i18nService.ts';
import type { Pillar, PillarSlug } from '../types/index.ts';

export const TOPIC_PILLARS: Pillar[] = [
  {
    slug: 'kinh-te-so',
    name: 'Kinh tế số & Chuyển đổi số',
    nameEn: 'Digital Economy & Transformation',
    nameZh: '数字经济与数字化转型',
    shortLabel: 'Kinh tế số',
    shortLabelEn: 'Digital Economy',
    shortLabelZh: '数字经济',
    description: 'Phân tích kinh tế số, chuyển đổi số doanh nghiệp và công nghệ ứng dụng tại Việt Nam.',
    descriptionEn: 'Research on digital economy models, enterprise digital transformation, and applied macroeconomics.',
    descriptionZh: '深度解析数字经济模式、企业数字化转型与东南亚宏观科技趋势。',
    accentColor: '#0F766E',
    legacyCategories: ['chuyen-doi-so', 'ung-dung-cong-nghe', 'kinh-te-ky-thuat-so'],
  },
  {
    slug: 'blockchain-tai-san-so',
    name: 'Blockchain & Tài sản số',
    nameEn: 'Blockchain & Digital Assets',
    nameZh: '区块链与数字资产',
    shortLabel: 'Blockchain',
    shortLabelEn: 'Blockchain',
    shortLabelZh: '区块链',
    description: 'Kiến thức Blockchain, tài sản số, pháp lý và hệ sinh thái Cardano Việt Nam.',
    descriptionEn: 'Blockchain architecture, digital asset regulation, Web3 governance, and the Cardano ecosystem.',
    descriptionZh: '区块链底层架构、数字资产监管框架、Web3 治理与 Cardano 生态研究。',
    accentColor: '#1D4ED8',
    legacyCategories: [
      'kien-thuc-blockchain',
      'tin-tuc-tien-ma-hoa',
      'cardano-ada',
      'drep',
      'khoa-hoc-blockchain',
      'tu-dien-blockchain',
    ],
  },
  {
    slug: 'ai-cong-nghe',
    name: 'AI & Công nghệ mới',
    nameEn: 'AI & Emerging Tech',
    nameZh: '人工智能与前沿科技',
    shortLabel: 'AI & Tech',
    shortLabelEn: 'AI & Tech',
    shortLabelZh: 'AI 与科技',
    description: 'Trí tuệ nhân tạo ứng dụng, tự động hóa, phân tích dữ liệu và công nghệ mới nổi.',
    descriptionEn: 'Applied artificial intelligence, autonomous agents, big data analytics, and emerging technologies.',
    descriptionZh: '应用型人工智能、智能体自动化、大数据分析与前沿商业技术。',
    accentColor: '#7C3AED',
    legacyCategories: ['ung-dung-ai'],
  },
  {
    slug: 'digital-marketing',
    name: 'Digital Marketing & Tăng trưởng',
    nameEn: 'Digital Marketing & Growth',
    nameZh: '数字营销与增长策略',
    shortLabel: 'Marketing',
    shortLabelEn: 'Marketing',
    shortLabelZh: '数字营销',
    description: 'Chiến lược Digital Marketing, AI Marketing, truyền thông số và tăng trưởng bền vững.',
    descriptionEn: 'Digital marketing strategy, AI marketing funnels, SEO/GEO/AEO, and sustainable growth.',
    descriptionZh: '数字营销全链路策略、AI 营销漏斗、SEO/GEO/AEO 优化与可持续增长。',
    accentColor: '#B45309',
    legacyCategories: ['digital-marketing', 'quang-cao'],
  },
  {
    slug: 'nghien-cuu-khoa-hoc',
    name: 'Nghiên cứu Khoa học & Học thuật',
    nameEn: 'Scientific Research & Methodology',
    nameZh: '科学研究与计量方法',
    shortLabel: 'Nghiên cứu',
    shortLabelEn: 'Research',
    shortLabelZh: '科研方法',
    description: 'Phương pháp nghiên cứu khoa học, mô hình định lượng và tài nguyên học thuật mở.',
    descriptionEn: 'Quantitative research methodology, scholarly publishing standards, and open academic resources.',
    descriptionZh: '定量研究方法论、国际 Q1 期刊发表规范与开放学术资源库。',
    accentColor: '#047857',
    legacyCategories: ['phuong-phap-nghien-cuu', 'mo-hinh-nghien-cuu', 'gs-nguyen-van-tuan'],
  },
];

export const VN_ECONOMIC_NEWS_PILLAR: Pillar = {
  slug: 'tin-kinh-te-viet-nam',
  name: 'Tin tức Kinh tế Việt Nam',
  nameEn: 'Vietnam Economic News',
  nameZh: '越南经济新闻',
  shortLabel: 'Kinh tế VN',
  shortLabelEn: 'VN Economy',
  shortLabelZh: '越南经济',
  description: 'Tổng hợp và phân tích kinh tế vĩ mô Việt Nam theo Ngày, Tuần, Tháng, Năm kèm biểu đồ số liệu chuẩn hóa.',
  descriptionEn: 'Structured synthesis and macro analysis of Vietnam’s economy across daily, weekly, monthly, and annual cadences.',
  descriptionZh: '按日、周、月、年系统汇总与深度解析越南宏观经济、金融货币与政策动态。',
  accentColor: '#DC2626',
  legacyCategories: ['tin-kinh-te-vn', 'kinh-te-viet-nam'],
};

export const DIGITAL_ASSET_NEWS_PILLAR: Pillar = {
  slug: 'tin-tai-san-so',
  name: 'Bản tin Tài sản số',
  nameEn: 'Digital Asset News',
  nameZh: '数字资产快讯',
  shortLabel: 'Tài sản số',
  shortLabelEn: 'Digital Assets',
  shortLabelZh: '数字资产',
  description: 'Tổng hợp và phân tích thị trường tài sản số, dòng tiền ETF, on-chain, DeFi, RWA và pháp lý theo Ngày, Tuần, Tháng, Năm kèm biểu đồ chuẩn hóa.',
  descriptionEn: 'Structured synthesis of digital asset markets, ETF flows, on-chain metrics, DeFi, RWA, and regulation across daily, weekly, monthly, and annual cadences.',
  descriptionZh: '按日、周、月、年系统汇总与深度解析数字资产市场、ETF 资金流、链上数据、DeFi、RWA 与监管政策。',
  accentColor: '#0284C7',
  legacyCategories: ['ban-tin-tai-san-so', 'tin-crypto', 'digital-asset-news'],
};

export const AI_NEWS_PILLAR: Pillar = {
  slug: 'tin-tri-tue-nhan-tao',
  name: 'Bản tin Trí tuệ nhân tạo',
  nameEn: 'AI News & Intelligence',
  nameZh: '人工智能快讯',
  shortLabel: 'Bản tin AI',
  shortLabelEn: 'AI News',
  shortLabelZh: 'AI 快讯',
  description: 'Tổng hợp và phân tích diễn biến Trí tuệ nhân tạo, mô hình nền tảng, AI Agent, hạ tầng GPU, đầu tư và chính sách AI theo Ngày, Tuần, Tháng, Năm kèm biểu đồ chuẩn hóa.',
  descriptionEn: 'Structured synthesis of artificial intelligence, foundation models, AI agents, compute infrastructure, investments, and AI governance across daily, weekly, monthly, and annual cadences.',
  descriptionZh: '按日、周、月、年系统汇总与深度解析人工智能前沿动态、基础模型、AI 智能体、算力芯片、投融资与治理政策。',
  accentColor: '#4F46E5',
  legacyCategories: ['ban-tin-ai', 'tin-ai', 'ai-news'],
};

export const ALL_PILLARS: Pillar[] = [...TOPIC_PILLARS, VN_ECONOMIC_NEWS_PILLAR, DIGITAL_ASSET_NEWS_PILLAR, AI_NEWS_PILLAR];

export function getLocalizedPillar(pillar: Pillar, lang: SupportedLanguage) {
  if (lang === 'zh') {
    return {
      ...pillar,
      name: pillar.nameZh || pillar.nameEn || pillar.name,
      shortLabel: pillar.shortLabelZh || pillar.shortLabelEn || pillar.shortLabel,
      description: pillar.descriptionZh || pillar.descriptionEn || pillar.description,
    };
  }
  if (lang === 'en') {
    return {
      ...pillar,
      name: pillar.nameEn || pillar.name,
      shortLabel: pillar.shortLabelEn || pillar.shortLabel,
      description: pillar.descriptionEn || pillar.description,
    };
  }
  return pillar;
}

export const LEGACY_CATEGORY_TO_PILLAR: Record<string, PillarSlug> = ALL_PILLARS.reduce(
  (acc, pillar) => {
    acc[pillar.slug] = pillar.slug;
    for (const oldSlug of pillar.legacyCategories) {
      acc[oldSlug] = pillar.slug;
    }
    return acc;
  },
  {} as Record<string, PillarSlug>,
);

export function resolvePillarBySlug(slug?: string): Pillar | undefined {
  if (!slug) return undefined;
  const normalized = slug.toLowerCase().trim();
  const mapped = LEGACY_CATEGORY_TO_PILLAR[normalized];
  return ALL_PILLARS.find((p) => p.slug === (mapped ?? normalized));
}

/** Liên kết cột "Tin tức" trong menu Chuyên mục (Header + drawer mobile). */
export interface NewsMenuLink {
  to: string;
  color: string;
  vi: string;
  en: string;
  zh: string;
}

export const FEATURED_KNOWLEDGE_LINKS: NewsMenuLink[] = [
  { to: '/phap-ly-tai-san-so/ca-nhan/', color: '#0284C7', vi: 'Pháp lý Tài sản số — Cá nhân', en: 'VN Digital Asset Law — Individuals', zh: '越南数字资产法律 — 个人专栏' },
  { to: '/phap-ly-tai-san-so/lo-trinh-chuyen-doi-ca-nhan/', color: '#D97706', vi: 'Cá nhân: Trước & Sau 24/06/2027', en: 'Individuals: Before & After Jun 24, 2027', zh: '个人过渡期：2027年6月24日前后' },
  { to: '/phap-ly-tai-san-so/to-chuc/', color: '#0F766E', vi: 'Pháp lý Tài sản số — Tổ chức', en: 'VN Digital Asset Law — Organizations', zh: '越南数字资产法律 — 机构专栏' },
];

export const NEWS_MENU_LINKS: NewsMenuLink[] = [
  { to: '/tin-kinh-te-viet-nam/', color: '#DC2626', vi: 'Tin tức Kinh tế Việt Nam', en: 'Vietnam Economic News', zh: '越南经济新闻' },
  { to: '/tin-tai-san-so/', color: '#0284C7', vi: 'Bản tin Tài sản số', en: 'Digital Asset News', zh: '数字资产快讯' },
  { to: '/tin-tri-tue-nhan-tao/', color: '#4F46E5', vi: 'Bản tin Trí tuệ nhân tạo', en: 'AI News & Intelligence', zh: '人工智能快讯' },
  { to: '/tin-quoc-te/', color: '#146EBE', vi: 'Tin Quốc tế (PR Newswire)', en: 'International News (Live Wire)', zh: '国际新闻（实时快讯）' },
];

export const TOPIC_MENU_COLUMN_TITLES = {
  knowledge: { vi: 'Kiến thức', en: 'Knowledge', zh: '知识专栏' },
  news: { vi: 'Tin tức', en: 'News', zh: '新闻资讯' },
} as const;
