export type PillarSlug =
  | 'kinh-te-so'
  | 'blockchain-tai-san-so'
  | 'ai-cong-nghe'
  | 'digital-marketing'
  | 'nghien-cuu-khoa-hoc'
  | 'tin-kinh-te-viet-nam'
  | 'tin-tai-san-so'
  | 'tin-tri-tue-nhan-tao';

export type NewsCadence = 'daily' | 'weekly' | 'monthly' | 'yearly';

export type VnMacroFocusTag =
  | 'vi-mo-gdp'
  | 'tien-te-ngan-hang'
  | 'lam-phat-gia-ca'
  | 'thuong-mai-fdi'
  | 'tai-khoa-dau-tu-cong'
  | 'chung-khoan-bds'
  | 'doanh-nghiep-chinh-sach';

export type DigitalAssetFocusTag =
  | 'thi-truong-btc-eth'
  | 'onchain-defi-layer1'
  | 'etf-dong-tien-to-chuc'
  | 'stablecoin-thanh-khoan'
  | 'phap-ly-tai-san-so'
  | 'rwa-tokenization'
  | 'cardano-he-sinh-thai';

export type AiNewsFocusTag =
  | 'mo-hinh-nen-tang'
  | 'ai-agent-tu-dong-hoa'
  | 'ha-tang-chip-compute'
  | 'dau-tu-thi-truong-ai'
  | 'ai-doanh-nghiep-ung-dung'
  | 'ai-ma-nguon-mo-nghien-cuu'
  | 'phap-ly-an-toan-ai';

export type NewsFocusTag = VnMacroFocusTag | DigitalAssetFocusTag | AiNewsFocusTag;

export interface LocalizedNewsKpi {
  label: string;
  value: string;
  change?: string;
  trend?: 'up' | 'down' | 'neutral';
}

export interface LocalizedNewsMeta {
  cadence: NewsCadence;
  period_key: string;
  period_range: { from: string; to: string };
  focus_tags: NewsFocusTag[];
  kpi_strip: LocalizedNewsKpi[];
  chart_count?: number;
}

export type ArticleChartType =
  | 'line'
  | 'area'
  | 'bar'
  | 'grouped_bar'
  | 'stacked_bar'
  | 'combo'
  | 'horizontal_bar'
  | 'donut';

export interface LocalizedChartSeries {
  name: string;
  style?: 'bar' | 'line';
  axis?: 'left' | 'right';
  values: Array<number | null>;
}

export interface LocalizedArticleChartSpec {
  id: string;
  type: ArticleChartType;
  title: string;
  subtitle?: string;
  unit: string;
  x_labels: string[];
  series: LocalizedChartSeries[];
  reference_line?: { value: number; label: string };
  source: string;
  as_of: string;
}

export interface Pillar {
  slug: PillarSlug;
  name: string;
  nameEn?: string;
  nameZh?: string;
  shortLabel: string;
  shortLabelEn?: string;
  shortLabelZh?: string;
  description: string;
  descriptionEn?: string;
  descriptionZh?: string;
  accentColor: string;
  legacyCategories: string[];
}

export interface FaqItem {
  q: string;
  a: string;
}

export interface Post {
  id: number;
  slug: string;
  title: string;
  tldrSummary?: string;
  excerpt?: string;
  contentHtml?: string;
  faq?: FaqItem[];
  pillarSlug: PillarSlug;
  authorName: string;
  featuredImage?: string;
  readingMinutes: number;
  views: number;
  publishedAt: string;
  updatedAt?: string;
}

export interface GlossaryTerm {
  id: number;
  slug: string;
  term: string;
  shortDefinition: string;
  fullExplanation?: string;
  relatedPillarSlug?: PillarSlug;
}

export type UnlockMethod = 'free' | 'points' | 'testnet_tx';

export interface Product {
  id: number;
  slug: string;
  title: string;
  categorySlug: string;
  categoryName: string;
  unlockType: UnlockMethod;
  pointsCost: number;
  coverImage?: string;
  shortDescription?: string;
  downloadCount: number;
}

export interface Course {
  id: number;
  slug: string;
  title: string;
  levelLabel: string;
  studentsCount: number;
  coverImage?: string;
  rewardPoints: number;
}

export interface UserProfile {
  id: number;
  firebaseUid?: string;
  email?: string;
  evmAddress?: string;
  cardanoAddress?: string;
  role: 'member' | 'editor' | 'admin';
  displayName: string;
  avatarUrl?: string;
}

export interface VnePointsState {
  totalPoints: number;
  tierLevel: 1 | 2 | 3 | 4;
  tierTitle: string;
  dailyStreak: number;
  /** Tổng điểm đã tự kiếm, không giảm khi tiêu. */
  lifetimeEarned: number;
}

export type SimAssetKind =
  | 'validator_node'
  | 'ai_gpu_cluster'
  | 'digital_store'
  | 'green_bond'
  | 'paper_gold'
  | 'paper_crypto'
  | 'paper_stock';

export interface SimPortfolio {
  simCash: number;
  reputationExp: number;
  totalHarvests: number;
  lastEvaluatedAt: string;
}

export interface UserNft {
  verifyCode: string;
  nftType: 'passport' | 'certificate' | 'proof';
  title: string;
  chainFamily: 'evm' | 'cardano';
  network: string;
  tokenId: string;
  txHash: string;
  sha256Proof: string;
  mintedAt: string;
}

export type AIProvider = 'gemini' | 'openai' | 'openrouter';

export interface UserAIConfig {
  provider: AIProvider;
  model: string;
  apiKey: string;
  storageMode: 'local' | 'session';
}

export type MarketType =
  | 'overview'
  | 'gold'
  | 'crypto'
  | 'forex'
  | 'interest_rate'
  | 'stock'
  | 'funds'
  | 'macro'
  | 'fuel'
  | 'agri'
  | 'defi'
  | 'world_stock'
  | 'silver'
  | 'real_estate'
  | 'calendar'
  | 'carbon';

export interface MarketSnapshot {
  marketType: MarketType;
  symbol: string;
  label: string;
  priceValue: number;
  currency: string;
  change24h: number;
  capturedAt: string;
}
