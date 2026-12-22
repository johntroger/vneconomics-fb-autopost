import raw from '../../data/catalog.json?section=stats';
import type { SupportedLanguage } from '../i18n/i18nService.ts';
import { localizedSection } from './catalogLoader.ts';
import type { CatalogBundle } from './catalogTypes.ts';

const rawSection = raw as unknown as CatalogBundle['stats'];

export function getCatalogStats(lang?: SupportedLanguage) {
  return localizedSection('stats', rawSection, lang);
}
