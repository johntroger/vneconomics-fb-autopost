import raw from '../../data/catalog.json?section=courses';
import type { SupportedLanguage } from '../i18n/i18nService.ts';
import { localizedSection } from './catalogLoader.ts';
import type { CatalogBundle, CatalogCourse } from './catalogTypes.ts';

const rawSection = raw as unknown as CatalogBundle['courses'];

export function getCourses(lang?: SupportedLanguage): CatalogCourse[] {
  return localizedSection('courses', rawSection, lang);
}
