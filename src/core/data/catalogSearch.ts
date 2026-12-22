import { getLanguage, type SupportedLanguage } from '../i18n/i18nService.ts';
import { getCourses } from './courses.ts';
import { getGlossaryTerms } from './glossary.ts';
import { getPosts } from './posts.ts';
import { getProducts } from './products.ts';

export interface RagContextItem {
  kind: 'post' | 'product' | 'course' | 'glossary';
  title: string;
  url: string;
  snippet: string;
  score: number;
}

export function searchCatalogContext(query: string, limit = 5, lang?: SupportedLanguage): RagContextItem[] {
  const active = lang || getLanguage();
  const tokens = query
    .toLowerCase()
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);

  if (tokens.length === 0) return [];

  const scoreText = (haystack: string, weight = 1): number => {
    const lower = haystack.toLowerCase();
    let score = 0;
    for (const tk of tokens) {
      if (lower.includes(tk)) score += weight;
    }
    return score;
  };

  const results: RagContextItem[] = [];

  for (const p of getPosts(undefined, active)) {
    const score = scoreText(p.title, 3) + scoreText(p.tldr_summary || p.excerpt, 1);
    if (score > 0) {
      results.push({
        kind: 'post',
        title: p.title,
        url: `/${p.slug}/`,
        snippet: p.tldr_summary || p.excerpt,
        score,
      });
    }
  }

  for (const pr of getProducts(active)) {
    const score = scoreText(pr.title, 2.5) + scoreText(pr.short_description, 1);
    if (score > 0) {
      results.push({
        kind: 'product',
        title: pr.title,
        url: `/product/${pr.slug}/`,
        snippet: pr.short_description,
        score,
      });
    }
  }

  for (const c of getCourses(active)) {
    const score = scoreText(c.title, 2.5);
    if (score > 0) {
      results.push({
        kind: 'course',
        title: c.title,
        url: `/course/${c.slug}/`,
        snippet:
          active === 'zh'
            ? `课程（${c.students_count} 名学员）- ${c.level_label}`
            : active === 'en'
              ? `Course (${c.students_count} learners) - ${c.level_label}`
              : `Khóa học (${c.students_count} học viên) - ${c.level_label}`,
        score,
      });
    }
  }

  for (const g of getGlossaryTerms(active)) {
    const score = Math.max(scoreText(g.term, 3), scoreText(g.name ?? '', 3)) + scoreText(g.short_definition, 1);
    if (score > 0) {
      results.push({
        kind: 'glossary',
        title:
          active === 'zh'
            ? `${g.name ?? g.term}（词典）`
            : active === 'en'
              ? `${g.name ?? g.term} (Glossary)`
              : `${g.name ?? g.term} (Từ điển)`,
        url: `/tu-dien/${g.slug}/`,
        snippet: g.short_definition,
        score,
      });
    }
  }

  return results.sort((a, b) => b.score - a.score).slice(0, limit);
}
