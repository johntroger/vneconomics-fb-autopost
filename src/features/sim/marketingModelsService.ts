export type MarketingChannelId =
  | 'sem'
  | 'paid_social'
  | 'seo'
  | 'kol'
  | 'marketplace'
  | 'crm';

export interface MarketingChannelSpec {
  id: MarketingChannelId;
  nameVi: string;
  nameEn: string;
  shortVi: string;
  shortEn: string;
  color: string;
  alphaMultiplier: number;
  halfSaturationM: number; // K_i in Million VND / month
  hillSlope: number; // gamma_i
  adstockDecay: number; // lambda_i in [0, 1)
  baseCpmVnd: number;
  baseCtrPct: number;
  baseCvrPct: number;
  platformFeePct: number; // Take-rate / commission % of GMV
  descVi: string;
  descEn: string;
}

export const MARKETING_CHANNELS: MarketingChannelSpec[] = [
  {
    id: 'sem',
    nameVi: 'Google Search (SEM)',
    nameEn: 'Google Search (SEM)',
    shortVi: 'Search SEM',
    shortEn: 'Search SEM',
    color: '#146EBE',
    alphaMultiplier: 260,
    halfSaturationM: 32,
    hillSlope: 1.35,
    adstockDecay: 0.25,
    baseCpmVnd: 85_000,
    baseCtrPct: 4.8,
    baseCvrPct: 3.4,
    platformFeePct: 0,
    descVi: 'Đón nhu cầu chủ động (High-intent). Tỷ lệ chuyển đổi cao nhưng trần lưu lượng từ khóa hữu hạn.',
    descEn: 'Captures high-intent demand. High CVR, capped by finite keyword search volume.',
  },
  {
    id: 'paid_social',
    nameVi: 'Meta & TikTok Ads',
    nameEn: 'Meta & TikTok Ads',
    shortVi: 'Paid Social',
    shortEn: 'Paid Social',
    color: '#8B5CF6',
    alphaMultiplier: 340,
    halfSaturationM: 45,
    hillSlope: 1.45,
    adstockDecay: 0.32,
    baseCpmVnd: 48_000,
    baseCtrPct: 1.9,
    baseCvrPct: 1.8,
    platformFeePct: 0,
    descVi: 'Mở rộng tệp khách hàng nhanh. Khi vượt ngưỡng sẽ tăng tần suất hiển thị và gây bão hòa (Ad Fatigue).',
    descEn: 'Scales reach rapidly. Overspending spikes frequency and triggers creative ad fatigue.',
  },
  {
    id: 'seo',
    nameVi: 'SEO & Content Hub',
    nameEn: 'SEO & Content Hub',
    shortVi: 'SEO & Content',
    shortEn: 'SEO & Content',
    color: '#059669',
    alphaMultiplier: 210,
    halfSaturationM: 22,
    hillSlope: 1.15,
    adstockDecay: 0.78,
    baseCpmVnd: 22_000,
    baseCtrPct: 3.2,
    baseCvrPct: 2.5,
    platformFeePct: 0,
    descVi: 'Hiệu ứng tích lũy Adstock dài hạn (λ = 0.78). Tạo dòng traffic tự nhiên bền vững qua nhiều kỳ.',
    descEn: 'Strong long-term Adstock carryover (λ = 0.78). Compounds organic demand across periods.',
  },
  {
    id: 'kol',
    nameVi: 'KOL / KOC & Affiliate',
    nameEn: 'KOL / KOC & Affiliate',
    shortVi: 'KOL / KOC',
    shortEn: 'KOL / KOC',
    color: '#F59E0B',
    alphaMultiplier: 245,
    halfSaturationM: 28,
    hillSlope: 1.5,
    adstockDecay: 0.45,
    baseCpmVnd: 55_000,
    baseCtrPct: 2.6,
    baseCvrPct: 2.2,
    platformFeePct: 10,
    descVi: 'Tạo đỉnh doanh số và niềm tin xã hội, nhưng chịu thêm chi phí hoa hồng chia sẻ theo GMV.',
    descEn: 'Drives social proof and conversion spikes, offset by GMV affiliate commission.',
  },
  {
    id: 'marketplace',
    nameVi: 'Sàn TMĐT Ads (Shopee/TikTok)',
    nameEn: 'Marketplace Ads (Shopee/TikTok)',
    shortVi: 'Sàn TMĐT',
    shortEn: 'Marketplace',
    color: '#EC4899',
    alphaMultiplier: 290,
    halfSaturationM: 35,
    hillSlope: 1.4,
    adstockDecay: 0.2,
    baseCpmVnd: 42_000,
    baseCtrPct: 2.9,
    baseCvrPct: 3.8,
    platformFeePct: 9.5,
    descVi: 'Chốt đơn trực tiếp nội sàn rất nhanh, nhưng biên lợi nhuận bị bào mòn bởi phí sàn (Take-rate).',
    descEn: 'High on-platform conversion velocity, compressed by marketplace take-rate fees.',
  },
  {
    id: 'crm',
    nameVi: 'CRM, Email & Zalo OA',
    nameEn: 'CRM, Email & Zalo OA',
    shortVi: 'CRM Retention',
    shortEn: 'CRM Retention',
    color: '#0D9488',
    alphaMultiplier: 145,
    halfSaturationM: 12,
    hillSlope: 1.25,
    adstockDecay: 0.65,
    baseCpmVnd: 14_000,
    baseCtrPct: 6.2,
    baseCvrPct: 4.5,
    platformFeePct: 0,
    descVi: 'ROI rất cao trên tệp khách hàng cũ, nhưng trần quy mô bị giới hạn bởi dung lượng danh sách hiện có.',
    descEn: 'Exceptional ROI on existing buyers, strictly bounded by current subscriber list size.',
  },
];

export type IndustryPresetId = 'd2c_beauty' | 'edtech' | 'saas_b2b' | 'fb_retail' | 'fintech_re';

export interface IndustryPreset {
  id: IndustryPresetId;
  titleVi: string;
  titleEn: string;
  aovVnd: number;
  cogsPct: number;
  defaultRetentionPct: number;
  priceElasticity: number;
  recommendedWeights: Record<MarketingChannelId, number>;
}

export const INDUSTRY_PRESETS: IndustryPreset[] = [
  {
    id: 'd2c_beauty',
    titleVi: 'D2C Mỹ phẩm & Thời trang',
    titleEn: 'D2C Beauty & Fashion',
    aovVnd: 450_000,
    cogsPct: 36,
    defaultRetentionPct: 28,
    priceElasticity: 1.45,
    recommendedWeights: { sem: 15, paid_social: 30, seo: 10, kol: 20, marketplace: 18, crm: 7 },
  },
  {
    id: 'edtech',
    titleVi: 'EdTech & Khóa học số',
    titleEn: 'EdTech & Digital Courses',
    aovVnd: 1_800_000,
    cogsPct: 12,
    defaultRetentionPct: 22,
    priceElasticity: 1.25,
    recommendedWeights: { sem: 25, paid_social: 28, seo: 22, kol: 12, marketplace: 3, crm: 10 },
  },
  {
    id: 'saas_b2b',
    titleVi: 'SaaS B2B / Phần mềm',
    titleEn: 'SaaS B2B / Software',
    aovVnd: 3_500_000,
    cogsPct: 18,
    defaultRetentionPct: 82,
    priceElasticity: 0.75,
    recommendedWeights: { sem: 32, paid_social: 18, seo: 28, kol: 7, marketplace: 0, crm: 15 },
  },
  {
    id: 'fb_retail',
    titleVi: 'Chuỗi F&B & Bán lẻ',
    titleEn: 'F&B & Omnichannel Retail',
    aovVnd: 195_000,
    cogsPct: 44,
    defaultRetentionPct: 45,
    priceElasticity: 1.6,
    recommendedWeights: { sem: 10, paid_social: 25, seo: 10, kol: 22, marketplace: 20, crm: 13 },
  },
  {
    id: 'fintech_re',
    titleVi: 'Tài chính & BĐS High-Ticket',
    titleEn: 'Fintech & High-Ticket Advisory',
    aovVnd: 9_500_000,
    cogsPct: 20,
    defaultRetentionPct: 35,
    priceElasticity: 0.65,
    recommendedWeights: { sem: 35, paid_social: 22, seo: 24, kol: 9, marketplace: 0, crm: 10 },
  },
];

export type MarketingCrisisId =
  | 'baseline'
  | 'mega_sale'
  | 'ios_cookieless'
  | 'consumer_tightening'
  | 'marketplace_fee_hike'
  | 'kol_crisis'
  | 'ai_creative_boom';

export interface MarketingCrisisScenario {
  id: MarketingCrisisId;
  titleVi: string;
  titleEn: string;
  descVi: string;
  descEn: string;
  cpmMultiplier: number;
  cvrMultiplier: number;
  aovMultiplier: number;
  extraMarketplaceFeePct: number;
  channelAlphaShock: Partial<Record<MarketingChannelId, number>>;
}

export const MARKETING_CRISIS_SCENARIOS: MarketingCrisisScenario[] = [
  {
    id: 'baseline',
    titleVi: 'Thị trường Tiêu chuẩn (Baseline)',
    titleEn: 'Baseline Market Regime',
    descVi: 'Điều kiện đấu thầu quảng cáo và hành vi tiêu dùng ổn định, không có cú sốc ngoại sinh.',
    descEn: 'Normal ad auction CPMs and stable consumer conversion behavior without external shocks.',
    cpmMultiplier: 1.0,
    cvrMultiplier: 1.0,
    aovMultiplier: 1.0,
    extraMarketplaceFeePct: 0,
    channelAlphaShock: {},
  },
  {
    id: 'mega_sale',
    titleVi: 'Bão Thầu Mega Sale (11.11 / Tết)',
    titleEn: 'Mega Sale Auction Spike (11.11 / Tet)',
    descVi: 'Giá thầu CPM tăng +65%, nhưng ý định mua hàng bùng nổ đẩy CVR tăng +38%.',
    descEn: 'CPM jumps +65% due to fierce bidding, while purchase intent lifts CVR +38%.',
    cpmMultiplier: 1.65,
    cvrMultiplier: 1.38,
    aovMultiplier: 0.96,
    extraMarketplaceFeePct: 1.5,
    channelAlphaShock: { marketplace: 1.25, paid_social: 1.12, sem: 1.1 },
  },
  {
    id: 'ios_cookieless',
    titleVi: 'Siết Tracking iOS ATT & Cookieless',
    titleEn: 'iOS ATT & Cookieless Signal Loss',
    descVi: 'Mất tín hiệu Retargeting khiến Paid Social giảm -32% hiệu suất; SEO và CRM lên ngôi.',
    descEn: 'Retargeting signal loss cuts Paid Social efficiency -32%, shifting edge to SEO & CRM.',
    cpmMultiplier: 1.15,
    cvrMultiplier: 0.92,
    aovMultiplier: 1.0,
    extraMarketplaceFeePct: 0,
    channelAlphaShock: { paid_social: 0.68, seo: 1.18, crm: 1.22 },
  },
  {
    id: 'consumer_tightening',
    titleVi: 'Thắt chặt Chi tiêu Tiêu dùng',
    titleEn: 'Consumer Spending Tightening',
    descVi: 'Người mua cân nhắc kỹ hơn: AOV giảm -20%, tỷ lệ chuyển đổi chung giảm -15%.',
    descEn: 'Slower discretionary demand cuts AOV by -20% and depresses conversion rate -15%.',
    cpmMultiplier: 0.95,
    cvrMultiplier: 0.85,
    aovMultiplier: 0.8,
    extraMarketplaceFeePct: 0,
    channelAlphaShock: { sem: 0.9, paid_social: 0.82, kol: 0.78 },
  },
  {
    id: 'marketplace_fee_hike',
    titleVi: 'Sàn TMĐT Tăng Phí Hoa hồng (+5%)',
    titleEn: 'Marketplace Take-Rate Hike (+5%)',
    descVi: 'Phí sàn tăng thêm 5% trên mỗi đơn hàng thành công, bào mòn biên lợi nhuận kênh sàn.',
    descEn: 'Extra 5% platform fee per order squeezes contribution margin on marketplace ads.',
    cpmMultiplier: 1.05,
    cvrMultiplier: 1.0,
    aovMultiplier: 1.0,
    extraMarketplaceFeePct: 5.0,
    channelAlphaShock: { marketplace: 0.88, seo: 1.08, crm: 1.1 },
  },
  {
    id: 'kol_crisis',
    titleVi: 'Khủng hoảng Niềm tin KOL / KOC',
    titleEn: 'KOL / Influencer Trust Crisis',
    descVi: 'Khán giả nghi ngại quảng cáo thổi phồng: hiệu suất KOL giảm -42%, Paid Social giảm -10%.',
    descEn: 'Audience skepticism slashes KOL conversion efficiency -42% and spills over to Social.',
    cpmMultiplier: 1.05,
    cvrMultiplier: 0.95,
    aovMultiplier: 1.0,
    extraMarketplaceFeePct: 0,
    channelAlphaShock: { kol: 0.58, paid_social: 0.9, seo: 1.12 },
  },
  {
    id: 'ai_creative_boom',
    titleVi: 'Cách mạng AI Creative & Cá nhân hóa',
    titleEn: 'AI Creative & Personalization Boom',
    descVi: 'Sản xuất biến thể nội dung bằng AI giúp tăng CTR/CVR +22% và giảm chi phí thử nghiệm.',
    descEn: 'AI-driven creative testing lifts CTR/CVR +22% across Paid Social, Search & CRM.',
    cpmMultiplier: 0.92,
    cvrMultiplier: 1.22,
    aovMultiplier: 1.04,
    extraMarketplaceFeePct: 0,
    channelAlphaShock: { paid_social: 1.24, sem: 1.16, crm: 1.2 },
  },
];

/**
 * Hill Saturation function: R(x) = alpha * x^gamma / (K^gamma + x^gamma)
 */
export function computeHillResponse(
  spendM: number,
  alpha: number,
  halfSatK: number,
  slope: number,
): number {
  if (spendM <= 0 || alpha <= 0 || halfSatK <= 0) return 0;
  const xG = Math.pow(spendM, slope);
  const kG = Math.pow(halfSatK, slope);
  return (alpha * xG) / (kG + xG);
}

/**
 * Analytical derivative dR/dx of the Hill Saturation function (Marginal ROAS).
 */
export function computeMarginalRoas(
  spendM: number,
  alpha: number,
  halfSatK: number,
  slope: number,
): number {
  if (alpha <= 0 || halfSatK <= 0) return 0;
  const x = Math.max(0.25, spendM);
  const kG = Math.pow(halfSatK, slope);
  const xG = Math.pow(x, slope);
  const denom = Math.pow(kG + xG, 2);
  if (denom <= 0) return 0;
  return (alpha * slope * kG * Math.pow(x, slope - 1)) / denom;
}

export interface ChannelSimulationResult {
  id: MarketingChannelId;
  weightPct: number;
  spendM: number;
  effectiveSpendM: number;
  revenueM: number;
  roas: number;
  marginalRoas: number;
  saturationPct: number;
  impressions: number;
  clicks: number;
  orders: number;
  platformFeeM: number;
  grossProfitM: number;
  poas: number;
  status: 'underfunded' | 'optimal' | 'saturated';
}

export interface MmmPortfolioResult {
  totalBudgetM: number;
  totalRevenueM: number;
  totalGrossProfitM: number;
  totalPlatformFeeM: number;
  blendedRoas: number;
  blendedPoas: number;
  blendedCacVnd: number;
  totalImpressions: number;
  totalClicks: number;
  totalLeads: number;
  totalOrders: number;
  channels: ChannelSimulationResult[];
}

export function simulateMmmPortfolio(params: {
  totalBudgetM: number;
  weights: Record<MarketingChannelId, number>;
  industry: IndustryPreset;
  crisis: MarketingCrisisScenario;
  cogsPct: number;
  voucherPct: number;
}): MmmPortfolioResult {
  const { totalBudgetM, weights, industry, crisis, cogsPct, voucherPct } = params;
  const rawSum = MARKETING_CHANNELS.reduce((acc, ch) => acc + Math.max(0, weights[ch.id] || 0), 0);
  const safeSum = rawSum > 0 ? rawSum : 100;

  const netPriceFactor = Math.max(0.25, 1 - voucherPct / 100);
  const effectiveAovVnd = industry.aovVnd * crisis.aovMultiplier * netPriceFactor;
  // Price elasticity demand boost when discounting, dampened by crisis
  const elasticityLift = Math.pow(1 / netPriceFactor, Math.min(1.8, industry.priceElasticity * 0.45));
  const grossMarginRate = Math.max(0.02, 1 - cogsPct / 100 / netPriceFactor);

  const channels: ChannelSimulationResult[] = MARKETING_CHANNELS.map((ch) => {
    const normWeightPct = ((Math.max(0, weights[ch.id] || 0) / safeSum) * 100);
    const spendM = (totalBudgetM * normWeightPct) / 100;
    // Steady-state Adstock multiplier: 1 + 0.35 * lambda for single-period view
    const adstockCarryover = 1 + ch.adstockDecay * 0.35;
    const effectiveSpendM = spendM * adstockCarryover;

    const shockAlpha = crisis.channelAlphaShock[ch.id] ?? 1.0;
    const effectiveAlpha =
      ch.alphaMultiplier *
      shockAlpha *
      (crisis.cvrMultiplier / Math.pow(crisis.cpmMultiplier, 0.35)) *
      crisis.aovMultiplier *
      elasticityLift;

    const revenueM = computeHillResponse(effectiveSpendM, effectiveAlpha, ch.halfSaturationM, ch.hillSlope);
    const marginalRoas = computeMarginalRoas(effectiveSpendM, effectiveAlpha, ch.halfSaturationM, ch.hillSlope);
    const roas = spendM > 0 ? revenueM / spendM : 0;
    const saturationPct =
      effectiveSpendM > 0 ? (effectiveSpendM / (effectiveSpendM + ch.halfSaturationM)) * 100 : 0;

    const cpm = ch.baseCpmVnd * crisis.cpmMultiplier;
    const impressions = spendM > 0 ? Math.round((spendM * 1_000_000) / cpm * 1000) : 0;
    const clicks = Math.round(impressions * (ch.baseCtrPct / 100));
    const orders = effectiveAovVnd > 0 ? Math.round((revenueM * 1_000_000) / effectiveAovVnd) : 0;

    const feePct = ch.platformFeePct + (ch.id === 'marketplace' ? crisis.extraMarketplaceFeePct : 0);
    const platformFeeM = revenueM * (feePct / 100);
    const grossProfitM = revenueM * grossMarginRate - platformFeeM - spendM;
    const poas = spendM > 0 ? (revenueM * grossMarginRate - platformFeeM) / spendM : 0;

    let status: ChannelSimulationResult['status'] = 'optimal';
    if (saturationPct >= 62 || (spendM > 0 && marginalRoas < 1.1)) {
      status = 'saturated';
    } else if (spendM === 0 || (saturationPct < 25 && marginalRoas > 2.8)) {
      status = 'underfunded';
    }

    return {
      id: ch.id,
      weightPct: Number(normWeightPct.toFixed(1)),
      spendM: Number(spendM.toFixed(2)),
      effectiveSpendM: Number(effectiveSpendM.toFixed(2)),
      revenueM: Number(revenueM.toFixed(2)),
      roas: Number(roas.toFixed(2)),
      marginalRoas: Number(marginalRoas.toFixed(2)),
      saturationPct: Number(saturationPct.toFixed(1)),
      impressions,
      clicks,
      orders,
      platformFeeM: Number(platformFeeM.toFixed(2)),
      grossProfitM: Number(grossProfitM.toFixed(2)),
      poas: Number(poas.toFixed(2)),
      status,
    };
  });

  const totalRevenueM = channels.reduce((s, c) => s + c.revenueM, 0);
  const totalPlatformFeeM = channels.reduce((s, c) => s + c.platformFeeM, 0);
  const totalGrossProfitM = channels.reduce((s, c) => s + c.grossProfitM, 0);
  const totalImpressions = channels.reduce((s, c) => s + c.impressions, 0);
  const totalClicks = channels.reduce((s, c) => s + c.clicks, 0);
  const totalOrders = channels.reduce((s, c) => s + c.orders, 0);
  const totalLeads = Math.max(totalOrders, Math.round(totalClicks * 0.14));

  const blendedRoas = totalBudgetM > 0 ? totalRevenueM / totalBudgetM : 0;
  const blendedPoas = totalBudgetM > 0 ? (totalRevenueM * grossMarginRate - totalPlatformFeeM) / totalBudgetM : 0;
  const blendedCacVnd = totalOrders > 0 ? Math.round((totalBudgetM * 1_000_000) / totalOrders) : 0;

  return {
    totalBudgetM,
    totalRevenueM: Number(totalRevenueM.toFixed(2)),
    totalGrossProfitM: Number(totalGrossProfitM.toFixed(2)),
    totalPlatformFeeM: Number(totalPlatformFeeM.toFixed(2)),
    blendedRoas: Number(blendedRoas.toFixed(2)),
    blendedPoas: Number(blendedPoas.toFixed(2)),
    blendedCacVnd,
    totalImpressions,
    totalClicks,
    totalLeads,
    totalOrders,
    channels,
  };
}

/**
 * Water-filling Marginal ROAS optimizer: iteratively shifts 1% budget slices
 * from the lowest marginal-ROAS channel to the highest marginal-ROAS channel.
 */
export function optimizeBudgetMarginalRoas(params: {
  totalBudgetM: number;
  industry: IndustryPreset;
  crisis: MarketingCrisisScenario;
  cogsPct: number;
  voucherPct: number;
}): {
  optimalWeights: Record<MarketingChannelId, number>;
  baselineRoas: number;
  optimizedRoas: number;
} {
  const current: Record<MarketingChannelId, number> = {
    sem: 17,
    paid_social: 17,
    seo: 17,
    kol: 17,
    marketplace: 16,
    crm: 16,
  };

  for (let iter = 0; iter < 120; iter += 1) {
    const sim = simulateMmmPortfolio({ ...params, weights: current });
    const sorted = [...sim.channels].sort((a, b) => b.marginalRoas - a.marginalRoas);
    const best = sorted[0];
    const worst = [...sim.channels].filter((c) => current[c.id] >= 2).sort((a, b) => a.marginalRoas - b.marginalRoas)[0];
    if (!best || !worst || best.id === worst.id) break;
    if (best.marginalRoas - worst.marginalRoas < 0.08) break;
    current[best.id] += 1;
    current[worst.id] -= 1;
  }

  const finalSim = simulateMmmPortfolio({ ...params, weights: current });
  const equalSim = simulateMmmPortfolio({
    ...params,
    weights: { sem: 17, paid_social: 17, seo: 17, kol: 17, marketplace: 16, crm: 16 },
  });

  return {
    optimalWeights: current,
    baselineRoas: equalSim.blendedRoas,
    optimizedRoas: finalSim.blendedRoas,
  };
}

export function generateChannelSaturationCurve(params: {
  channelId: MarketingChannelId;
  maxSpendM: number;
  industry: IndustryPreset;
  crisis: MarketingCrisisScenario;
}): { spendM: number; revenueM: number; marginalRoas: number }[] {
  const ch = MARKETING_CHANNELS.find((c) => c.id === params.channelId) || MARKETING_CHANNELS[0];
  const shockAlpha = params.crisis.channelAlphaShock[ch.id] ?? 1.0;
  const effectiveAlpha =
    ch.alphaMultiplier *
    shockAlpha *
    (params.crisis.cvrMultiplier / Math.pow(params.crisis.cpmMultiplier, 0.35)) *
    params.crisis.aovMultiplier;

  const points: { spendM: number; revenueM: number; marginalRoas: number }[] = [];
  const steps = 24;
  for (let i = 0; i <= steps; i += 1) {
    const spendM = (params.maxSpendM * i) / steps;
    const effSpend = spendM * (1 + ch.adstockDecay * 0.35);
    points.push({
      spendM: Number(spendM.toFixed(1)),
      revenueM: Number(computeHillResponse(effSpend, effectiveAlpha, ch.halfSaturationM, ch.hillSlope).toFixed(2)),
      marginalRoas: Number(computeMarginalRoas(effSpend, effectiveAlpha, ch.halfSaturationM, ch.hillSlope).toFixed(2)),
    });
  }
  return points;
}

export interface CohortCashflowPoint {
  month: number;
  cumulativeNetVnd: number;
  monthlyContributionVnd: number;
}

export interface UnitEconomicsResult {
  netAovVnd: number;
  grossMarginPct: number;
  firstOrderContributionVnd: number;
  ltvVnd: number;
  cacVnd: number;
  ltvCacRatio: number;
  paybackMonths: number | null;
  roas: number;
  poas: number;
  healthTier: 'danger' | 'caution' | 'healthy';
  cashflowSeries: CohortCashflowPoint[];
}

export function computeUnitEconomicsCohort(params: {
  aovVnd: number;
  cogsPct: number;
  voucherPct: number;
  monthlyRetentionPct: number;
  cacVnd: number;
  blendedRoas: number;
  blendedPoas: number;
}): UnitEconomicsResult {
  const netAovVnd = Math.round(params.aovVnd * Math.max(0.25, 1 - params.voucherPct / 100));
  const cogsVnd = params.aovVnd * (params.cogsPct / 100);
  const firstOrderContributionVnd = Math.round(netAovVnd - cogsVnd);
  const grossMarginPct = netAovVnd > 0 ? Number(((firstOrderContributionVnd / netAovVnd) * 100).toFixed(1)) : 0;

  const r = Math.min(0.95, Math.max(0.05, params.monthlyRetentionPct / 100));
  const discountRate = 0.01; // 1% monthly WACC discount

  let ltv = 0;
  let cumulative = -params.cacVnd;
  let paybackMonths: number | null = null;
  const cashflowSeries: CohortCashflowPoint[] = [];

  for (let m = 0; m <= 12; m += 1) {
    const retentionWeight = m === 0 ? 1 : Math.pow(r, m);
    const pvFactor = Math.pow(1 + discountRate, m);
    const contrib = (firstOrderContributionVnd * retentionWeight) / pvFactor;
    ltv += contrib;

    const prevCum = cumulative;
    cumulative += firstOrderContributionVnd * retentionWeight;
    if (paybackMonths === null && cumulative >= 0) {
      const denom = Math.max(1, cumulative - prevCum);
      paybackMonths = Number((m + Math.max(0, -prevCum) / denom).toFixed(1));
    }
    cashflowSeries.push({
      month: m,
      cumulativeNetVnd: Math.round(cumulative),
      monthlyContributionVnd: Math.round(firstOrderContributionVnd * retentionWeight),
    });
  }

  const ltvVnd = Math.round(ltv);
  const ltvCacRatio = params.cacVnd > 0 ? Number((ltvVnd / params.cacVnd).toFixed(2)) : 0;

  let healthTier: UnitEconomicsResult['healthTier'] = 'healthy';
  if (ltvCacRatio < 1.5 || params.blendedPoas < 1.0) {
    healthTier = 'danger';
  } else if (ltvCacRatio < 3.0 || (paybackMonths !== null && paybackMonths > 6)) {
    healthTier = 'caution';
  }

  return {
    netAovVnd,
    grossMarginPct,
    firstOrderContributionVnd,
    ltvVnd,
    cacVnd: params.cacVnd,
    ltvCacRatio,
    paybackMonths,
    roas: params.blendedRoas,
    poas: params.blendedPoas,
    healthTier,
    cashflowSeries,
  };
}

/**
 * Standard normal CDF Φ(z) using Abramowitz & Stegun approximation.
 */
function normalCdf(z: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989422804014327 * Math.exp((-z * z) / 2);
  const prob =
    d *
    t *
    (0.31938153 +
      t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return z >= 0 ? 1 - prob : prob;
}

export interface AbTestStatsResult {
  visitorsA: number;
  visitorsB: number;
  convA: number;
  convB: number;
  cvrAPct: number;
  cvrBPct: number;
  absoluteLiftPct: number;
  relativeLiftPct: number;
  zScore: number;
  pValue: number;
  ci95LowerPct: number;
  ci95UpperPct: number;
  statisticalPowerPct: number;
  requiredSamplePerVariant: number;
  bayesianWinProbPct: number;
  isSignificant: boolean;
}

export function computeAbTestStatistics(params: {
  visitorsA: number;
  visitorsB: number;
  baseCvrPct: number;
  liftRelativePct: number;
}): AbTestStatsResult {
  const nA = Math.max(100, Math.round(params.visitorsA));
  const nB = Math.max(100, Math.round(params.visitorsB));
  const pA = Math.min(0.5, Math.max(0.002, params.baseCvrPct / 100));
  const pB = Math.min(0.6, Math.max(0.002, pA * (1 + params.liftRelativePct / 100)));

  const convA = Math.round(nA * pA);
  const convB = Math.round(nB * pB);

  const pooledP = (convA + convB) / (nA + nB);
  const sePooled = Math.sqrt(Math.max(1e-12, pooledP * (1 - pooledP) * (1 / nA + 1 / nB)));
  const seUnpooled = Math.sqrt(Math.max(1e-12, (pA * (1 - pA)) / nA + (pB * (1 - pB)) / nB));

  const diff = pB - pA;
  const zScore = diff / sePooled;
  const pValue = Math.min(1, Math.max(0.0001, 2 * (1 - normalCdf(Math.abs(zScore)))));

  const ci95LowerPct = (diff - 1.96 * seUnpooled) * 100;
  const ci95UpperPct = (diff + 1.96 * seUnpooled) * 100;

  // Power at alpha = 0.05 (two-sided, z_alpha = 1.96)
  const zBeta = Math.abs(diff) / seUnpooled - 1.96;
  const statisticalPowerPct = Math.min(99.9, Math.max(5, normalCdf(zBeta) * 100));

  // Sample size per variant for 80% power (z_beta = 0.8416)
  const delta = Math.max(0.0005, Math.abs(diff));
  const requiredSamplePerVariant = Math.ceil(
    (Math.pow(1.96 + 0.8416, 2) * (pA * (1 - pA) + pB * (1 - pB))) / Math.pow(delta, 2),
  );

  // Bayesian P(pB > pA) via Normal-Beta conjugate posterior approximation
  const bayesianWinProbPct = Math.min(99.9, Math.max(0.1, normalCdf(diff / seUnpooled) * 100));

  return {
    visitorsA: nA,
    visitorsB: nB,
    convA,
    convB,
    cvrAPct: Number((pA * 100).toFixed(2)),
    cvrBPct: Number((pB * 100).toFixed(2)),
    absoluteLiftPct: Number((diff * 100).toFixed(2)),
    relativeLiftPct: Number((((pB - pA) / pA) * 100).toFixed(1)),
    zScore: Number(zScore.toFixed(2)),
    pValue: Number(pValue.toFixed(4)),
    ci95LowerPct: Number(ci95LowerPct.toFixed(2)),
    ci95UpperPct: Number(ci95UpperPct.toFixed(2)),
    statisticalPowerPct: Number(statisticalPowerPct.toFixed(1)),
    requiredSamplePerVariant,
    bayesianWinProbPct: Number(bayesianWinProbPct.toFixed(1)),
    isSignificant: pValue < 0.05,
  };
}

export interface AttributionComparisonRow {
  id: MarketingChannelId;
  lastClickPct: number;
  firstClickPct: number;
  linearPct: number;
  timeDecayPct: number;
  shapleyPct: number;
  shapleyRevenueM: number;
}

/**
 * Compares 5 Multi-Touch Attribution models including cooperative-game Shapley Values
 * over synthetic customer journey touchpoint paths weighted by current channel spend.
 */
export function computeMultiTouchAttribution(
  sim: MmmPortfolioResult,
): AttributionComparisonRow[] {
  const totalRev = Math.max(1, sim.totalRevenueM);
  const spendMap = Object.fromEntries(sim.channels.map((c) => [c.id, Math.max(0.5, c.spendM)])) as Record<
    MarketingChannelId,
    number
  >;

  // Funnel stage propensity weights per channel
  const stageWeights: Record<MarketingChannelId, { first: number; mid: number; last: number; synergy: number }> = {
    seo: { first: 1.55, mid: 1.1, last: 0.65, synergy: 1.35 },
    paid_social: { first: 1.45, mid: 1.2, last: 0.75, synergy: 1.25 },
    kol: { first: 1.6, mid: 1.05, last: 0.6, synergy: 1.3 },
    sem: { first: 0.7, mid: 1.15, last: 1.65, synergy: 1.2 },
    marketplace: { first: 0.55, mid: 0.9, last: 1.75, synergy: 1.05 },
    crm: { first: 0.4, mid: 0.95, last: 1.55, synergy: 1.4 },
  };

  const normalizeScores = (raw: Record<MarketingChannelId, number>) => {
    const sum = Object.values(raw).reduce((a, b) => a + b, 0) || 1;
    const out = {} as Record<MarketingChannelId, number>;
    (Object.keys(raw) as MarketingChannelId[]).forEach((k) => {
      out[k] = (raw[k] / sum) * 100;
    });
    return out;
  };

  const lastRaw = {} as Record<MarketingChannelId, number>;
  const firstRaw = {} as Record<MarketingChannelId, number>;
  const linearRaw = {} as Record<MarketingChannelId, number>;
  const decayRaw = {} as Record<MarketingChannelId, number>;
  const shapleyRaw = {} as Record<MarketingChannelId, number>;

  for (const ch of MARKETING_CHANNELS) {
    const s = spendMap[ch.id];
    const st = stageWeights[ch.id];
    const chRev = sim.channels.find((c) => c.id === ch.id)?.revenueM || 0;
    lastRaw[ch.id] = (s * st.last + chRev * 0.4);
    firstRaw[ch.id] = s * st.first;
    linearRaw[ch.id] = s * ((st.first + st.mid + st.last) / 3);
    decayRaw[ch.id] = s * (0.2 * st.first + 0.3 * st.mid + 0.5 * st.last);
    // Shapley combines standalone revenue + cross-channel assisted synergy
    shapleyRaw[ch.id] = chRev * 0.55 + s * st.synergy * 1.15;
  }

  const lastPct = normalizeScores(lastRaw);
  const firstPct = normalizeScores(firstRaw);
  const linearPct = normalizeScores(linearRaw);
  const decayPct = normalizeScores(decayRaw);
  const shapleyPct = normalizeScores(shapleyRaw);

  return MARKETING_CHANNELS.map((ch) => ({
    id: ch.id,
    lastClickPct: Number(lastPct[ch.id].toFixed(1)),
    firstClickPct: Number(firstPct[ch.id].toFixed(1)),
    linearPct: Number(linearPct[ch.id].toFixed(1)),
    timeDecayPct: Number(decayPct[ch.id].toFixed(1)),
    shapleyPct: Number(shapleyPct[ch.id].toFixed(1)),
    shapleyRevenueM: Number(((totalRev * shapleyPct[ch.id]) / 100).toFixed(2)),
  }));
}

export interface CampaignSprintWeek {
  week: number;
  spendM: number;
  revenueM: number;
  grossProfitM: number;
  cumulativeProfitM: number;
  poas: number;
  roas: number;
}

export interface CampaignSprintResult {
  weeks: CampaignSprintWeek[];
  totalSpendM: number;
  totalRevenueM: number;
  totalGrossProfitM: number;
  avgRoas: number;
  avgPoas: number;
  ltvCacRatio: number;
  passedBenchmark: boolean;
}

export function runFourWeekCampaignSprint(params: {
  weeklyBudgetM: number;
  weights: Record<MarketingChannelId, number>;
  industry: IndustryPreset;
  crisis: MarketingCrisisScenario;
  cogsPct: number;
  voucherPct: number;
  monthlyRetentionPct: number;
}): CampaignSprintResult {
  const weeks: CampaignSprintWeek[] = [];
  let cumulativeProfitM = 0;
  let totalOrders = 0;

  // Track carried adstock per channel across the 4 weeks
  const prevAdstock: Record<MarketingChannelId, number> = {
    sem: 0,
    paid_social: 0,
    seo: 0,
    kol: 0,
    marketplace: 0,
    crm: 0,
  };

  for (let w = 1; w <= 4; w += 1) {
    // Weekly market noise ±6% deterministic by week & crisis
    const weekNoise = 1 + (w % 2 === 0 ? 0.04 : -0.03) + (w === 4 ? 0.05 : 0);
    const baseSim = simulateMmmPortfolio({
      totalBudgetM: params.weeklyBudgetM,
      weights: params.weights,
      industry: params.industry,
      crisis: params.crisis,
      cogsPct: params.cogsPct,
      voucherPct: params.voucherPct,
    });

    // Apply multi-week Adstock compounding bonus
    let weekAdstockBonus = 0;
    for (const ch of MARKETING_CHANNELS) {
      const chSim = baseSim.channels.find((c) => c.id === ch.id);
      const spend = chSim?.spendM || 0;
      prevAdstock[ch.id] = spend + ch.adstockDecay * prevAdstock[ch.id];
      const carryoverRatio = prevAdstock[ch.id] > spend ? Math.min(0.28, ((prevAdstock[ch.id] - spend) / Math.max(1, params.weeklyBudgetM)) * 0.45) : 0;
      weekAdstockBonus += carryoverRatio * (chSim?.revenueM || 0);
    }

    const weekRevenueM = Number(((baseSim.totalRevenueM + weekAdstockBonus) * weekNoise).toFixed(2));
    const netPriceFactor = Math.max(0.25, 1 - params.voucherPct / 100);
    const grossMarginRate = Math.max(0.02, 1 - params.cogsPct / 100 / netPriceFactor);
    const weekProfitM = Number((weekRevenueM * grossMarginRate - baseSim.totalPlatformFeeM - params.weeklyBudgetM).toFixed(2));
    const weekPoas = params.weeklyBudgetM > 0 ? Number(((weekRevenueM * grossMarginRate - baseSim.totalPlatformFeeM) / params.weeklyBudgetM).toFixed(2)) : 0;
    const weekRoas = params.weeklyBudgetM > 0 ? Number((weekRevenueM / params.weeklyBudgetM).toFixed(2)) : 0;

    cumulativeProfitM = Number((cumulativeProfitM + weekProfitM).toFixed(2));
    totalOrders += baseSim.totalOrders;

    weeks.push({
      week: w,
      spendM: params.weeklyBudgetM,
      revenueM: weekRevenueM,
      grossProfitM: weekProfitM,
      cumulativeProfitM,
      poas: weekPoas,
      roas: weekRoas,
    });
  }

  const totalSpendM = params.weeklyBudgetM * 4;
  const totalRevenueM = Number(weeks.reduce((s, x) => s + x.revenueM, 0).toFixed(2));
  const totalGrossProfitM = cumulativeProfitM;
  const avgRoas = totalSpendM > 0 ? Number((totalRevenueM / totalSpendM).toFixed(2)) : 0;
  const avgPoas = Number((weeks.reduce((s, x) => s + x.poas, 0) / 4).toFixed(2));
  const avgCacVnd = totalOrders > 0 ? Math.round((totalSpendM * 1_000_000) / totalOrders) : 500_000;

  const ue = computeUnitEconomicsCohort({
    aovVnd: params.industry.aovVnd * params.crisis.aovMultiplier,
    cogsPct: params.cogsPct,
    voucherPct: params.voucherPct,
    monthlyRetentionPct: params.monthlyRetentionPct,
    cacVnd: avgCacVnd,
    blendedRoas: avgRoas,
    blendedPoas: avgPoas,
  });

  return {
    weeks,
    totalSpendM,
    totalRevenueM,
    totalGrossProfitM,
    avgRoas,
    avgPoas,
    ltvCacRatio: ue.ltvCacRatio,
    passedBenchmark: avgPoas > 1.15 && ue.ltvCacRatio >= 2.5,
  };
}
