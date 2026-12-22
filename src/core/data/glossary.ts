import raw from '../../data/catalog.json?section=glossary';
import type { SupportedLanguage } from '../i18n/i18nService.ts';
import { localizedSection } from './catalogLoader.ts';
import type { CatalogBundle, CatalogGlossaryTerm } from './catalogTypes.ts';

const rawSection = raw as unknown as CatalogBundle['glossary'];

export function getGlossaryTerms(lang?: SupportedLanguage): CatalogGlossaryTerm[] {
  return localizedSection('glossary', rawSection, lang);
}

export function getGlossaryTermBySlug(slug: string, lang?: SupportedLanguage): CatalogGlossaryTerm | undefined {
  return localizedSection('glossary', rawSection, lang).find((g) => g.slug === slug);
}
