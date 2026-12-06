import { useEffect, useState } from 'react';
import type { AISkillFAQ, AISkillItem, SkillCategorySlug, SkillCostType, SkillDifficulty } from '../../features/skills/aiSkillsData.ts';
import type {
  TechCategoryMeta,
  TechCategorySlug,
  TechCostModel,
  TechMaturity,
  TechProductItem,
  TechSpecRow,
} from '../../features/tech-mall/techTypes.ts';

export interface ZhSkillEntry {
  title?: string;
  categoryName?: string;
  shortDesc?: string;
  tldrAnswer?: string;
  summary?: string;
  useCases?: string[];
  steps?: string[];
  faqs?: Array<string | { q: string; a: string }>;
}

export interface ZhSkillsData {
  categories: Partial<Record<SkillCategorySlug, string>>;
  difficultyLabels: Partial<Record<SkillDifficulty, string>>;
  costLabels: Partial<Record<SkillCostType | 'free' | 'testnet', string>>;
  faqs: Array<{ q: string; a: string }>;
  skills: Record<string, ZhSkillEntry>;
}

export interface ZhTechSpecEntry {
  label: string;
  value: string;
}

export interface ZhTechProductEntry {
  title?: string;
  originCountry?: string;
  priceNote?: string;
  shortDesc?: string;
  tldr?: string;
  highlights?: string[];
  specs?: ZhTechSpecEntry[];
  economicImpact?: string;
  pros?: string[];
  considerations?: string[];
  industries?: string[];
  relatedVneLabel?: string;
}

export interface ZhTechData {
  categories: Partial<Record<TechCategorySlug, { name: string; conceptSummary: string }>>;
  maturityLabels: Partial<Record<TechMaturity, string>>;
  costLabels: Partial<Record<TechCostModel, string>>;
  faqs: Array<{ q: string; a: string }>;
  products: Record<string, ZhTechProductEntry>;
}

let cachedSkillsZh: ZhSkillsData | null = null;
let skillsZhPromise: Promise<ZhSkillsData> | null = null;

let cachedTechZh: ZhTechData | null = null;
let techZhPromise: Promise<ZhTechData> | null = null;

export function useZhSkillsData(enabled: boolean): ZhSkillsData | null {
  const [data, setData] = useState<ZhSkillsData | null>(() => (enabled ? cachedSkillsZh : null));

  useEffect(() => {
    if (!enabled) return;
    if (cachedSkillsZh) {
      setData(cachedSkillsZh);
      return;
    }
    let cancelled = false;
    if (!skillsZhPromise) {
      skillsZhPromise = import('../../data/skills.zh.json').then((mod) => {
        cachedSkillsZh = (mod.default ?? mod) as unknown as ZhSkillsData;
        return cachedSkillsZh;
      });
    }
    skillsZhPromise
      .then((loaded) => {
        if (!cancelled) setData(loaded);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [enabled]);

  return enabled ? data : null;
}

export function useZhTechData(enabled: boolean): ZhTechData | null {
  const [data, setData] = useState<ZhTechData | null>(() => (enabled ? cachedTechZh : null));

  useEffect(() => {
    if (!enabled) return;
    if (cachedTechZh) {
      setData(cachedTechZh);
      return;
    }
    let cancelled = false;
    if (!techZhPromise) {
      techZhPromise = import('../../data/techMall.zh.json').then((mod) => {
        cachedTechZh = (mod.default ?? mod) as unknown as ZhTechData;
        return cachedTechZh;
      });
    }
    techZhPromise
      .then((loaded) => {
        if (!cancelled) setData(loaded);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [enabled]);

  return enabled ? data : null;
}

function normalizeSkillFaqs(
  raw: Array<string | { q: string; a: string }> | undefined,
  fallback: AISkillFAQ[],
): AISkillFAQ[] {
  if (!raw || raw.length === 0) return fallback;
  if (typeof raw[0] === 'object' && raw[0] !== null && 'q' in raw[0]) {
    const objFaqs = raw.filter(
      (x): x is { q: string; a: string } => typeof x === 'object' && x !== null && 'q' in x && 'a' in x,
    );
    return objFaqs.length > 0 ? objFaqs : fallback;
  }
  const strFaqs = raw.filter((x): x is string => typeof x === 'string');
  const out: AISkillFAQ[] = [];
  for (let i = 0; i + 1 < strFaqs.length; i += 2) {
    out.push({ q: strFaqs[i], a: strFaqs[i + 1] });
  }
  return out.length > 0 ? out : fallback;
}

export function applyZhSkillsOverlay(skills: AISkillItem[], zh: ZhSkillsData | null): AISkillItem[] {
  if (!zh) return skills;
  return skills.map((s) => {
    const ov = zh.skills[s.slug];
    if (!ov) return s;
    return {
      ...s,
      title: ov.title || s.title,
      categoryName: ov.categoryName || zh.categories[s.categorySlug] || s.categoryName,
      shortDesc: ov.shortDesc || s.shortDesc,
      tldrAnswer: ov.tldrAnswer || ov.shortDesc || s.tldrAnswer,
      summary: ov.summary || ov.shortDesc || s.summary,
      useCases: ov.useCases?.length ? ov.useCases : s.useCases,
      steps: ov.steps?.length ? ov.steps : s.steps,
      faqs: normalizeSkillFaqs(ov.faqs, s.faqs),
    };
  });
}

export function applyZhTechOverlay(products: TechProductItem[], zh: ZhTechData | null): TechProductItem[] {
  if (!zh) return products;
  return products.map((p) => {
    const ov = zh.products[p.slug];
    if (!ov) return p;
    const mappedSpecs: TechSpecRow[] = ov.specs?.length
      ? ov.specs.map((sp) => ({
          labelVi: sp.label,
          labelEn: sp.label,
          valueVi: sp.value,
          valueEn: sp.value,
        }))
      : p.specs;
    const title = ov.title || p.titleEn;
    const originCountry = ov.originCountry || p.originCountryEn;
    const priceNote = ov.priceNote || p.priceNoteEn;
    const shortDesc = ov.shortDesc || p.shortDescEn;
    const tldr = ov.tldr || p.tldrEn;
    const highlights = ov.highlights?.length ? ov.highlights : p.highlightsEn;
    const economicImpact = ov.economicImpact || p.economicImpactEn;
    const pros = ov.pros?.length ? ov.pros : p.prosEn;
    const considerations = ov.considerations?.length ? ov.considerations : p.considerationsEn;
    const industries = ov.industries?.length ? ov.industries : p.industriesEn;
    const relatedVneLabel = ov.relatedVneLabel || p.relatedVneLabelEn;
    return {
      ...p,
      titleVi: title,
      titleEn: title,
      originCountryVi: originCountry,
      originCountryEn: originCountry,
      priceNoteVi: priceNote,
      priceNoteEn: priceNote,
      shortDescVi: shortDesc,
      shortDescEn: shortDesc,
      tldrVi: tldr,
      tldrEn: tldr,
      highlightsVi: highlights,
      highlightsEn: highlights,
      specs: mappedSpecs,
      economicImpactVi: economicImpact,
      economicImpactEn: economicImpact,
      prosVi: pros,
      prosEn: pros,
      considerationsVi: considerations,
      considerationsEn: considerations,
      industriesVi: industries,
      industriesEn: industries,
      relatedVneLabelVi: relatedVneLabel,
      relatedVneLabelEn: relatedVneLabel,
    };
  });
}

export function applyZhTechCategoriesOverlay(
  categories: TechCategoryMeta[],
  zh: ZhTechData | null,
): TechCategoryMeta[] {
  if (!zh) return categories;
  return categories.map((cat) => {
    const ov = zh.categories[cat.slug];
    if (!ov) return cat;
    const name = ov.name || cat.nameEn;
    const conceptSummary = ov.conceptSummary || cat.conceptSummaryEn;
    return {
      ...cat,
      nameVi: name,
      nameEn: name,
      conceptSummaryVi: conceptSummary,
      conceptSummaryEn: conceptSummary,
    };
  });
}
