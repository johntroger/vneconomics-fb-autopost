/**
 * Danh sách thuật ngữ cho giao diện: tên và định nghĩa theo ngôn ngữ, lấy từ catalog đã sinh sẵn.
 * Nội dung đầy đủ của từng mục nằm ở public/glossary-content (xem glossaryData.ts).
 */
import { getLanguage, type SupportedLanguage } from '../../core/i18n/i18nService.ts';
import { getGlossaryTerms } from '../../core/data/catalogService.ts';
import type { TermDomain } from './data/types.ts';
import { canonicalTermSlug, DOMAINS, domainMeta } from './glossaryMeta.ts';

export type GlossaryDomain = TermDomain;

export interface LexiconEntry {
  slug: string;
  /** Tên tiếng Anh. */
  term: string;
  ipa?: string;
  /** Tên theo ngôn ngữ đang xem. */
  name: string;
  /** Giữ cho trang Luyện tập và Hồ sơ; bằng name. */
  vietnamese: string;
  domain: GlossaryDomain;
  domainLabel: string;
  entryType: 'term' | 'acronym';
  /** Thuật ngữ nền tảng, nên học trước. */
  isFlagship: boolean;
  coreDefinition: string;
  coreDefinitionEn: string;
  pitfalls?: string;
  sourceLabel: string;
}

const LANG_INDEX: Record<SupportedLanguage, 0 | 1 | 2> = { vi: 0, en: 1, zh: 2 };

export const LEXICON_DOMAINS: { key: 'all' | GlossaryDomain; label: string; labelEn: string; labelZh: string }[] = [
  { key: 'all', label: 'Tất cả lĩnh vực', labelEn: 'All fields', labelZh: '全部领域' },
  ...DOMAINS.map((d) => ({ key: d.id, label: d.name[0], labelEn: d.name[1], labelZh: d.name[2] })),
];

const cache = new Map<SupportedLanguage, { source: unknown; entries: LexiconEntry[]; bySlug: Map<string, LexiconEntry> }>();

function load(lang: SupportedLanguage) {
  const source = getGlossaryTerms(lang);
  const hit = cache.get(lang);
  if (hit && hit.source === source) return hit;
  const li = LANG_INDEX[lang];
  const entries = source.map((g): LexiconEntry => {
    const domain = (g.domain ?? 'blockchain') as GlossaryDomain;
    const name = g.name || g.term;
    return {
      slug: g.slug,
      term: g.term,
      name,
      vietnamese: name,
      domain,
      domainLabel: domainMeta(domain)?.name[li] ?? '',
      entryType: /^[A-Z0-9&-]{2,}(\s|$|\()/.test(g.term) ? 'acronym' : 'term',
      isFlagship: g.star === 1,
      coreDefinition: g.short_definition,
      coreDefinitionEn: g.short_definition,
      pitfalls: g.mix,
      sourceLabel: g.source_label,
    };
  });
  const next = { source, entries, bySlug: new Map(entries.map((e) => [e.slug, e])) };
  cache.set(lang, next);
  return next;
}

export function getLexiconEntries(explicitLang?: SupportedLanguage): LexiconEntry[] {
  return load(explicitLang || getLanguage()).entries;
}

export function getLexiconEntryBySlug(slug: string, explicitLang?: SupportedLanguage): LexiconEntry | undefined {
  return load(explicitLang || getLanguage()).bySlug.get(canonicalTermSlug(slug));
}
