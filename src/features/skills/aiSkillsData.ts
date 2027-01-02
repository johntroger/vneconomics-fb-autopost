import { MAKE_IN_VNE_SKILLS } from './data/makeInVneSkills.ts';
import { OPEN_SOURCE_SKILLS } from './data/openSourceSkills.ts';
import { MARKETPLACE_FAQS } from './data/marketplaceFaqs.ts';
import { AI_SKILLS_EN_MAP } from './data/skillsEnMap.ts';
import openSourceExpansionRaw from './data/openSourceExpansion.json' with { type: 'json' };
import skillsEnExpansionRaw from './data/skillsEnExpansion.json' with { type: 'json' };

export type SkillCategorySlug =
  | 'all'
  | 'nckh-luan-an'
  | 'khoa-luan-giang-day'
  | 'hoc-tap-gia-su-ai'
  | 'viet-bien-tap'
  | 'kinh-te-tai-chinh'
  | 'phap-ly-ke-toan'
  | 'blockchain-web3'
  | 'marketing-seo-geo'
  | 'mang-xa-hoi-noi-dung'
  | 'thuong-mai-dien-tu'
  | 'khoi-nghiep-san-pham'
  | 'thiet-ke-hinh-anh-video'
  | 'vibecode-automation'
  | 'data-science-ai'
  | 'career-productivity'
  | 'powerpoint-slides';

export type SkillCostType = 'points' | 'opensource';
export type SkillDifficulty = 'Cơ bản' | 'Trung bình' | 'Nâng cao';

export interface AISkillFAQ {
  q: string;
  a: string;
}

export interface AISkillItem {
  slug: string;
  title: string;
  categorySlug: Exclude<SkillCategorySlug, 'all'>;
  categoryName: string;
  costType: SkillCostType;
  pointsCost: number;
  difficulty: SkillDifficulty;
  shortDesc: string;
  summary: string;
  tldrAnswer: string;
  authorOrg: string;
  sourceRepo?: string;
  sourceUrl?: string;
  githubStars?: string;
  githubStarsAsOf?: string;
  license: string;
  installCommand?: string;
  primaryTag: string;
  tags: string[];
  compatibleAgents: string[];
  formatLabel: string;
  languageLabel: string;
  isRecommended: boolean;
  isMakeInVNE: boolean;
  isAcademicEEAT: boolean;
  downloadUrl?: string;
  adviceStudent: string;
  benefitNote: string;
  useCases: string[];
  pros: string[];
  limits: string[];
  steps: string[];
  faqs: AISkillFAQ[];
  samplePrompt: string;
}

export const SKILL_CATEGORIES: { slug: SkillCategorySlug; label: string }[] = [
  { slug: 'all', label: 'Tất cả AI Skills' },
  { slug: 'nckh-luan-an', label: 'NCKH & Luận án Tiến sĩ (Q1)' },
  { slug: 'khoa-luan-giang-day', label: 'Khóa luận & Giảng dạy ĐH' },
  { slug: 'hoc-tap-gia-su-ai', label: 'Học tập & Gia sư AI' },
  { slug: 'viet-bien-tap', label: 'Viết, Biên tập & Dịch thuật' },
  { slug: 'kinh-te-tai-chinh', label: 'Kinh tế số & Phân tích Tài chính' },
  { slug: 'phap-ly-ke-toan', label: 'Pháp lý, Kế toán & Tuân thủ' },
  { slug: 'blockchain-web3', label: 'Blockchain & Web3 (Cardano, Solana, EVM)' },
  { slug: 'marketing-seo-geo', label: 'Digital Marketing & SEO/GEO' },
  { slug: 'mang-xa-hoi-noi-dung', label: 'Mạng xã hội & Sáng tạo nội dung' },
  { slug: 'thuong-mai-dien-tu', label: 'Thương mại điện tử & Bán hàng' },
  { slug: 'khoi-nghiep-san-pham', label: 'Khởi nghiệp & Quản lý sản phẩm' },
  { slug: 'thiet-ke-hinh-anh-video', label: 'Thiết kế, Hình ảnh & Video' },
  { slug: 'vibecode-automation', label: 'Vibe Coding & Tự động hóa' },
  { slug: 'data-science-ai', label: 'Khoa học Dữ liệu, AI & Trực quan hóa' },
  { slug: 'career-productivity', label: 'Nghề nghiệp, Nhân sự & Năng suất' },
  { slug: 'powerpoint-slides', label: 'Thiết kế PowerPoint & Slide' },
];


const OPEN_SOURCE_EXPANSION = openSourceExpansionRaw as AISkillItem[];
const AI_SKILLS_EN_FULL: Record<string, Partial<AISkillItem>> = {
  ...AI_SKILLS_EN_MAP,
  ...(skillsEnExpansionRaw as Record<string, Partial<AISkillItem>>),
};

export const AI_SKILLS_CATALOG: AISkillItem[] = [
  ...MAKE_IN_VNE_SKILLS,
  ...OPEN_SOURCE_SKILLS,
  ...OPEN_SOURCE_EXPANSION,
];

export { MARKETPLACE_FAQS };

export const SKILL_DIFFICULTY_LABELS: Record<'vi' | 'en', Record<SkillDifficulty, string>> = {
  vi: {
    'Cơ bản': 'Cơ bản',
    'Trung bình': 'Trung bình',
    'Nâng cao': 'Nâng cao',
  },
  en: {
    'Cơ bản': 'Beginner',
    'Trung bình': 'Intermediate',
    'Nâng cao': 'Advanced',
  },
};

export const SKILL_CATEGORIES_EN: Record<SkillCategorySlug, string> = {
  all: 'All AI Skills',
  'nckh-luan-an': 'Q1 Research & Doctoral Dissertations',
  'khoa-luan-giang-day': 'Undergraduate Theses & Teaching',
  'hoc-tap-gia-su-ai': 'Learning & AI Tutoring',
  'viet-bien-tap': 'Writing, Editing & Translation',
  'kinh-te-tai-chinh': 'Digital Economy & Financial Analysis',
  'phap-ly-ke-toan': 'Legal, Accounting & Compliance',
  'blockchain-web3': 'Blockchain & Web3 (Cardano, Solana, EVM)',
  'marketing-seo-geo': 'Digital Marketing & SEO/GEO',
  'mang-xa-hoi-noi-dung': 'Social Media & Content Creation',
  'thuong-mai-dien-tu': 'E-commerce & Sales',
  'khoi-nghiep-san-pham': 'Startups & Product Management',
  'thiet-ke-hinh-anh-video': 'Design, Images & Video',
  'vibecode-automation': 'Vibe Coding & Automation',
  'data-science-ai': 'Data Science, AI & Visualization',
  'career-productivity': 'Careers, HR & Productivity',
  'powerpoint-slides': 'PowerPoint & Slide Design',
};

export function getLocalizedSkillCategories(lang: 'vi' | 'en') {
  if (lang === 'en') {
    return SKILL_CATEGORIES.map((c) => ({
      slug: c.slug,
      label: SKILL_CATEGORIES_EN[c.slug],
    }));
  }
  return SKILL_CATEGORIES;
}

export function getLocalizedSkills(lang: 'vi' | 'en'): AISkillItem[] {
  if (lang === 'vi') return AI_SKILLS_CATALOG;
  return AI_SKILLS_CATALOG.map((item) => ({
    ...item,
    categoryName: SKILL_CATEGORIES_EN[item.categorySlug],
    ...(AI_SKILLS_EN_FULL[item.slug] || {}),
  }));
}
