import { BATCH_0_SEED } from './data/batch0Seed.ts';
import { BATCH_1_CORE_EXPANSION } from './data/batch1CoreExpansion.ts';
import { BATCH_2_NEW_CATEGORIES } from './data/batch2NewCategories.ts';
import { BATCH_3_MED_AI_FINTECH } from './data/batch3MedAiFintech.ts';
import type { TechProductItem } from './techTypes.ts';

export * from './techTypes.ts';

export const TECH_PRODUCTS: TechProductItem[] = [
  ...BATCH_0_SEED,
  ...BATCH_1_CORE_EXPANSION,
  ...BATCH_2_NEW_CATEGORIES,
  ...BATCH_3_MED_AI_FINTECH,
];

export function getTechProductBySlug(slug: string): TechProductItem | undefined {
  return TECH_PRODUCTS.find((p) => p.slug === slug);
}
