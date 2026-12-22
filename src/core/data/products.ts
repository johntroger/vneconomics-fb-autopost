import raw from '../../data/catalog.json?section=products';
import { getLanguage, type SupportedLanguage } from '../i18n/i18nService.ts';
import { localizedSection } from './catalogLoader.ts';
import type { CatalogBundle, CatalogProduct } from './catalogTypes.ts';

const rawSection = raw as unknown as CatalogBundle['products'];

const SPECIAL_AI_SKILLS: CatalogProduct[] = [
  {
    wp_id: 990001,
    slug: 'ai-skill-nhan-xet-khoa-luan-ung-dung',
    title: 'Gói AI Skill: Nhận xét Khóa luận & Báo cáo Thực tập Ứng dụng (Gemini)',
    category_slug: 'ai-skills-nghien-cuu',
    category_name: 'AI Skills & Nghiên cứu',
    unlock_type: 'points',
    points_cost: 10,
    cover_image: null,
    external_url: '/wp-content/uploads/2026/08/nhan-xet-khoa-luan-ung-dung-verGemini.zip',
    short_description:
      'Bộ quy tắc & prompt chấm nhận xét khóa luận hướng ứng dụng tại doanh nghiệp (Cơ sở lý luận - Thực trạng - Giải pháp).',
    description_html:
      '<p>Tài nguyên AI Skill đóng gói sẵn dành cho giảng viên, hội đồng và sinh viên muốn rà soát khóa luận hướng ứng dụng.</p>',
  },
  {
    wp_id: 990002,
    slug: 'ai-skill-nhan-xet-khoa-luan-nghien-cuu',
    title: 'Gói AI Skill: Nhận xét Khóa luận Nghiên cứu Định lượng',
    category_slug: 'ai-skills-nghien-cuu',
    category_name: 'AI Skills & Nghiên cứu',
    unlock_type: 'points',
    points_cost: 10,
    cover_image: null,
    external_url: '/wp-content/uploads/2026/08/nhan-xet-khoa-luan-nghien-cuu.zip',
    short_description:
      'Bộ prompt đánh giá mô hình, giả thuyết, thang đo và kiểm định thống kê cho khóa luận tốt nghiệp đại học.',
    description_html:
      '<p>Tài nguyên AI Skill hỗ trợ phản biện chặt chẽ khóa luận theo hướng nghiên cứu khoa học.</p>',
  },
];

const SPECIAL_AI_SKILLS_EN: CatalogProduct[] = [
  {
    wp_id: 990001,
    slug: 'ai-skill-nhan-xet-khoa-luan-ung-dung',
    title: 'AI Skill Pack: Applied Enterprise Thesis Reviewer (Gemini)',
    category_slug: 'ai-skills-nghien-cuu',
    category_name: 'AI Skills & Research',
    unlock_type: 'points',
    points_cost: 10,
    cover_image: null,
    external_url: '/wp-content/uploads/2026/08/nhan-xet-khoa-luan-ung-dung-verGemini.zip',
    short_description:
      'Structured prompt rules for reviewing applied undergraduate enterprise theses (Theory - Empirical Practice - Solutions).',
    description_html:
      '<p>Pre-packaged AI Skill for advisors, committees, and students reviewing applied graduation theses.</p>',
  },
  {
    wp_id: 990002,
    slug: 'ai-skill-nhan-xet-khoa-luan-nghien-cuu',
    title: 'AI Skill Pack: Quantitative Research Thesis Reviewer',
    category_slug: 'ai-skills-nghien-cuu',
    category_name: 'AI Skills & Research',
    unlock_type: 'points',
    points_cost: 10,
    cover_image: null,
    external_url: '/wp-content/uploads/2026/08/nhan-xet-khoa-luan-nghien-cuu.zip',
    short_description:
      'Prompt suite evaluating conceptual models, hypotheses, measurement scales, and statistical tests for research theses.',
    description_html:
      '<p>Pre-packaged AI Skill providing structured quantitative methodology feedback.</p>',
  },
];

const SPECIAL_AI_SKILLS_ZH: CatalogProduct[] = [
  {
    wp_id: 990001,
    slug: 'ai-skill-nhan-xet-khoa-luan-ung-dung',
    title: 'AI 技能包：企业应用型毕业论文评审助手（Gemini）',
    category_slug: 'ai-skills-nghien-cuu',
    category_name: 'AI 技能与学术研究',
    unlock_type: 'points',
    points_cost: 10,
    cover_image: null,
    external_url: '/wp-content/uploads/2026/08/nhan-xet-khoa-luan-ung-dung-verGemini.zip',
    short_description:
      '专为评审企业应用型本科毕业论文设计的结构化提示词规范（理论基础 - 现状分析 - 对策建议）。',
    description_html:
      '<p>面向高校导师、答辩委员会及本科生的开箱即用 AI 技能包，助力高效批阅应用型毕业论文。</p>',
  },
  {
    wp_id: 990002,
    slug: 'ai-skill-nhan-xet-khoa-luan-nghien-cuu',
    title: 'AI 技能包：定量研究型学位论文评审助手',
    category_slug: 'ai-skills-nghien-cuu',
    category_name: 'AI 技能与学术研究',
    unlock_type: 'points',
    points_cost: 10,
    cover_image: null,
    external_url: '/wp-content/uploads/2026/08/nhan-xet-khoa-luan-nghien-cuu.zip',
    short_description:
      '系统评估研究模型、假设推导、量表信效度与统计检验严谨性的定量论文评审技能包。',
    description_html:
      '<p>提供专业定量研究方法学评审意见的标准化 AI 技能资源。</p>',
  },
];

export function getProducts(lang?: SupportedLanguage): CatalogProduct[] {
  const active = lang || getLanguage();
  const skills =
    active === 'zh'
      ? SPECIAL_AI_SKILLS_ZH
      : active === 'en'
        ? SPECIAL_AI_SKILLS_EN
        : SPECIAL_AI_SKILLS;
  return [...skills, ...localizedSection('products', rawSection, active)];
}

export function getProductBySlug(slug: string, lang?: SupportedLanguage): CatalogProduct | undefined {
  return getProducts(lang).find((p) => p.slug === slug);
}
