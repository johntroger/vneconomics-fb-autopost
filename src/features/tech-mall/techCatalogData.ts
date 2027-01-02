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
import { BATCH_18_UAV_ROBOT_WALLET } from './data/batch18UavRobotWallet.ts';
import { BATCH_19_PRINT_EDGE_XR } from './data/batch19PrintEdgeXr.ts';
import { BATCH_20_ENERGY_EV } from './data/batch20EnergyEv.ts';
import { BATCH_21_IOT_MEDTECH } from './data/batch21IotMedtech.ts';
import { BATCH_22_SERVERS_SMART_HOME } from './data/batch22ServersSmartHome.ts';
import { BATCH_23_DLT_QUANTUM } from './data/batch23DltQuantum.ts';
import { BATCH_24_CLOUD_ZERO_TRUST } from './data/batch24CloudZeroTrust.ts';
import { BATCH_25_BIG_DATA_GEN_AI } from './data/batch25BigDataGenAi.ts';
import { BATCH_26_ERP_FINTECH } from './data/batch26ErpFintech.ts';
import { BATCH_27_ESG_AI_DEV } from './data/batch27EsgAiDev.ts';
import { BATCH_28_COMMERCE_EDTECH } from './data/batch28CommerceEdtech.ts';
import { BATCH_29_AGRI_COLLAB } from './data/batch29AgriCollab.ts';
import { BATCH_30_GAMING_CONTENT } from './data/batch30GamingContent.ts';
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
  ...BATCH_18_UAV_ROBOT_WALLET,
  ...BATCH_19_PRINT_EDGE_XR,
  ...BATCH_20_ENERGY_EV,
  ...BATCH_21_IOT_MEDTECH,
  ...BATCH_22_SERVERS_SMART_HOME,
  ...BATCH_23_DLT_QUANTUM,
  ...BATCH_24_CLOUD_ZERO_TRUST,
  ...BATCH_25_BIG_DATA_GEN_AI,
  ...BATCH_26_ERP_FINTECH,
  ...BATCH_27_ESG_AI_DEV,
  ...BATCH_28_COMMERCE_EDTECH,
  ...BATCH_29_AGRI_COLLAB,
  ...BATCH_30_GAMING_CONTENT,
];

export function getTechProductBySlug(slug: string): TechProductItem | undefined {
  return TECH_PRODUCTS.find((p) => p.slug === slug);
}
