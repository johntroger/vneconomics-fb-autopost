import { BATCH_0_SEED } from './data/batch0Seed.ts';
import { BATCH_1_CORE_EXPANSION } from './data/batch1CoreExpansion.ts';
import { BATCH_2_NEW_CATEGORIES } from './data/batch2NewCategories.ts';
import { BATCH_3_MED_AI_FINTECH } from './data/batch3MedAiFintech.ts';
import { BATCH_4_DIGITAL_TWIN_ESG } from './data/batch4DigitalTwinEsg.ts';
import { BATCH_5_VIETNAM_AND_DEPTH } from './data/batch5VietnamAndDepth.ts';
import { BATCH_6_OPEN_AI_AND_VN } from './data/batch6OpenAiAndVietnam.ts';
import { BATCH_7_EXTENDED_PICKS } from './data/batch7ExtendedPicks.ts';
import { BATCH_8_NEW_CATEGORIES } from './data/batch8NewCategories.ts';
import { BATCH_9_THIN_CATEGORIES } from './data/batch9ThinCategories.ts';
import { BATCH_10_HOME_AGRI } from './data/batch10HomeAgri.ts';
import { BATCH_11_COLLAB_AND_OSS } from './data/batch11CollabAndOss.ts';
import { BATCH_12_VIETNAM_GLOBAL } from './data/batch12VietnamGlobal.ts';
import { BATCH_13_VIETNAM_GAMING } from './data/batch13VietnamGaming.ts';
import { BATCH_14_VIETNAM_AWARDED } from './data/batch14VietnamAwarded.ts';
import { BATCH_15_VIETNAM_VERIFIED } from './data/batch15VietnamVerified.ts';
import { BATCH_16_UAV_BRANDS } from './data/batch16UavBrands.ts';
import { BATCH_17_ROBOT_BRANDS } from './data/batch17RobotBrands.ts';
import type { TechProductItem } from './techTypes.ts';

export * from './techTypes.ts';

export const TECH_PRODUCTS: TechProductItem[] = [
  ...BATCH_0_SEED,
  ...BATCH_1_CORE_EXPANSION,
  ...BATCH_2_NEW_CATEGORIES,
  ...BATCH_3_MED_AI_FINTECH,
  ...BATCH_4_DIGITAL_TWIN_ESG,
  ...BATCH_5_VIETNAM_AND_DEPTH,
  ...BATCH_6_OPEN_AI_AND_VN,
  ...BATCH_7_EXTENDED_PICKS,
  ...BATCH_8_NEW_CATEGORIES,
  ...BATCH_9_THIN_CATEGORIES,
  ...BATCH_10_HOME_AGRI,
  ...BATCH_11_COLLAB_AND_OSS,
  ...BATCH_12_VIETNAM_GLOBAL,
  ...BATCH_13_VIETNAM_GAMING,
  ...BATCH_14_VIETNAM_AWARDED,
  ...BATCH_15_VIETNAM_VERIFIED,
  ...BATCH_16_UAV_BRANDS,
  ...BATCH_17_ROBOT_BRANDS,
];

export function getTechProductBySlug(slug: string): TechProductItem | undefined {
  return TECH_PRODUCTS.find((p) => p.slug === slug);
}
