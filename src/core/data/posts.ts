import raw from '../../data/catalog.json?section=posts';
import type { SupportedLanguage } from '../i18n/i18nService.ts';
import { localizedSection } from './catalogLoader.ts';
import type { CatalogBundle, CatalogPost } from './catalogTypes.ts';
import type { PillarSlug } from '../types/index.ts';

const rawSection = raw as unknown as CatalogBundle['posts'];

export function getPosts(pillarSlug?: PillarSlug, lang?: SupportedLanguage): CatalogPost[] {
  const posts = localizedSection('posts', rawSection, lang);
  if (!pillarSlug) return posts;
  return posts.filter((p) => p.pillar_slug === pillarSlug);
}

export function getPostBySlug(slug: string, lang?: SupportedLanguage): CatalogPost | undefined {
  const posts = localizedSection('posts', rawSection, lang);
  const lower = slug.toLowerCase();
  const encoded = encodeURIComponent(slug).toLowerCase();
  return posts.find((p) => {
    const s = p.slug.toLowerCase();
    if (s === lower || s === encoded) return true;
    try {
      return decodeURIComponent(s) === slug;
    } catch {
      return false;
    }
  });
}
