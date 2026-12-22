import type { LocalizedNewsMeta, PillarSlug } from '../types/index.ts';

export interface CatalogPost {
  wp_id: number;
  post_type: string;
  slug: string;
  title: string;
  tldr_summary: string;
  excerpt: string;
  pillar_slug: PillarSlug;
  pillar_id: number;
  author_name: string;
  featured_image: string | null;
  seo_title: string;
  seo_desc: string;
  reading_minutes: number;
  published_at: string;
  legacy_categories?: string[];
  news_meta?: LocalizedNewsMeta;
}

export interface CatalogProduct {
  wp_id: number;
  slug: string;
  title: string;
  category_slug: string;
  category_name: string;
  unlock_type: 'free' | 'points' | 'testnet_tx';
  points_cost: number;
  cover_image: string | null;
  external_url: string | null;
  short_description: string;
  description_html: string;
}

export interface CourseLessonItem {
  id: number;
  type: string;
  title: string;
  duration: string;
  preview: boolean;
  content_html?: string;
  youtube_embed_url?: string;
  questions_count?: number;
}

export interface CourseSection {
  id: number;
  title: string;
  description: string;
  items: CourseLessonItem[];
}

export interface CourseVideo {
  id: string;
  title: string;
  embed_url: string;
}

export interface CourseAttachment {
  title: string;
  url: string;
  file_type: string;
}

export interface CourseCommentItem {
  id: number;
  author_name: string;
  date: string;
  content_html: string;
  lesson_id?: number;
  lesson_title?: string;
  rating?: number;
}

export interface CatalogCourse {
  wp_id: number;
  slug: string;
  original_link?: string;
  title: string;
  instructor_name?: string;
  level_label: string;
  duration_label?: string;
  students_count: number;
  lessons_count?: number;
  cover_image: string | null;
  description_html: string;
  sections?: CourseSection[];
  youtube_videos?: CourseVideo[];
  attachments?: CourseAttachment[];
  reward_points: number;
  rating_average?: number | null;
  rating_count?: number;
  reviews?: CourseCommentItem[];
  comments?: CourseCommentItem[];
}

export interface CatalogGlossaryTerm {
  slug: string;
  /** Tên tiếng Anh, giống nhau ở cả ba ngôn ngữ */
  term: string;
  /** Tên theo ngôn ngữ đang xem */
  name?: string;
  domain?: string;
  /** 1 = nên học trước */
  star?: number;
  /** Chỗ hay nhầm, chỉ có ở mục nên học trước */
  mix?: string;
  short_definition: string;
  full_explanation: string;
  related_pillar_slug: PillarSlug;
  source_label: string;
}

export interface CatalogBundle {
  generated_at: string;
  stats: {
    posts: number;
    pages: number;
    products: number;
    courses: number;
    glossary_terms: number;
    comments: number;
    media: number;
    exam_banks: number;
    redirects: number;
  };
  posts: CatalogPost[];
  products: CatalogProduct[];
  courses: CatalogCourse[];
  glossary: CatalogGlossaryTerm[];
}
