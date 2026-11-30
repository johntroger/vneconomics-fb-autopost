export type CouncilTierId = 'undergrad_thesis' | 'institutional_grant' | 'q1_journal';

export type ResearchTopicId =
  | 'ai_banking_trust'
  | 'green_credit_esg'
  | 'cbdc_defi_liquidity'
  | 'genai_sme_productivity'
  | 'social_commerce_impulse';

export type ResearchGapType =
  | 'theoretical'
  | 'empirical_conflicting'
  | 'contextual_rigorous'
  | 'methodological'
  | 'context_only_amateur';

export type DataDesignStrategy =
  | 'cross_sectional_single'
  | 'multi_wave_lagged'
  | 'dyadic_multisource'
  | 'panel_longitudinal'
  | 'randomized_experiment';

export type CausalIdStrategy =
  | 'ols_pls_basic'
  | 'controls_fe'
  | 'iv_2sls_gmm'
  | 'did_psm';

export type ReviewerPersonaId =
  | 'constructive_baseline'
  | 'endogeneity_hawk'
  | 'theory_purist'
  | 'psychometric_police'
  | 'citation_integrity_inspector'
  | 'defense_chair';

export type RevisionStrategyId =
  | 'robustness_point_by_point'
  | 'narrow_claims_limitations'
  | 'defensive_pushback';

export interface CouncilTierSpec {
  id: CouncilTierId;
  titleVi: string;
  titleEn: string;
  badgeVi: string;
  badgeEn: string;
  minSampleN: number;
  minAlphaCr: number;
  minAve: number;
  maxHtmt: number;
  minPower: number;
  requireEndogeneityControl: boolean;
  rejectAmateurContextGap: boolean;
  passingScore: number;
  descVi: string;
  descEn: string;
}

export const COUNCIL_TIERS: CouncilTierSpec[] = [
  {
    id: 'undergrad_thesis',
    titleVi: 'Khóa luận Tốt nghiệp ĐH',
    titleEn: 'Undergraduate Thesis',
    badgeVi: 'Chuẩn ĐH Việt Nam',
    badgeEn: 'BSc Standard',
    minSampleN: 150,
    minAlphaCr: 0.6,
    minAve: 0.45,
    maxHtmt: 0.9,
    minPower: 0.65,
    requireEndogeneityControl: false,
    rejectAmateurContextGap: false,
    passingScore: 70,
    descVi: 'Chấp nhận mẫu thuận tiện N ≥ 150, lý thuyết kinh điển (TAM/TPB), Alpha ≥ 0.60; bắt lỗi lệch giả thuyết & trích dẫn mồ côi.',
    descEn: 'Accepts convenience sampling N ≥ 150, classic theories (TAM/TPB), Alpha ≥ 0.60; catches misaligned hypotheses & orphan citations.',
  },
  {
    id: 'institutional_grant',
    titleVi: 'NCKH Cơ sở & Luận văn ThS',
    titleEn: 'Master Thesis & Institutional Grant',
    badgeVi: 'Chuẩn 5 Chương / ThS',
    badgeEn: 'MSc / Grant Standard',
    minSampleN: 250,
    minAlphaCr: 0.7,
    minAve: 0.5,
    maxHtmt: 0.85,
    minPower: 0.8,
    requireEndogeneityControl: false,
    rejectAmateurContextGap: true,
    passingScore: 75,
    descVi: 'Đòi hỏi thang đo kế thừa chuẩn, CR ≥ 0.70, AVE ≥ 0.50, HTMT < 0.85, có biến trung gian/điều tiết và kiểm tra Harman CMB.',
    descEn: 'Requires validated scales, CR ≥ 0.70, AVE ≥ 0.50, HTMT < 0.85, mediator/moderator paths, and Harman CMB check.',
  },
  {
    id: 'q1_journal',
    titleVi: 'Tạp chí Scopus Q1 & Luận án TS',
    titleEn: 'Scopus Q1 Journal & PhD',
    badgeVi: 'Chuẩn Quốc tế Q1',
    badgeEn: 'Q1 Peer-Review',
    minSampleN: 320,
    minAlphaCr: 0.75,
    minAve: 0.5,
    maxHtmt: 0.85,
    minPower: 0.8,
    requireEndogeneityControl: true,
    rejectAmateurContextGap: true,
    passingScore: 80,
    descVi: 'Cửa ải Desk-Review khắt khe: bác bỏ gap "chưa ai làm ở VN", bắt buộc Power ≥ 80%, chống CMB đa thời điểm & xử lý nội sinh.',
    descEn: 'Strict Desk-Review: rejects context-only gaps, enforces Power ≥ 80%, multi-wave CMB control & endogeneity identification.',
  },
];

export interface ResearchTopicPreset {
  id: ResearchTopicId;
  titleVi: string;
  titleEn: string;
  theoryVi: string;
  theoryEn: string;
  keywordsEn: string[];
  defaultEffectF2: number;
  defaultArrowsK: number;
  defaultLoading: number;
  defaultInterCorr: number;
  descVi: string;
  descEn: string;
}

export const RESEARCH_TOPIC_PRESETS: ResearchTopicPreset[] = [
  {
    id: 'ai_banking_trust',
    titleVi: 'Niềm tin AI Agent & Chấp nhận Ngân hàng Số',
    titleEn: 'AI Agent Trust & Digital Banking Adoption',
    theoryVi: 'UTAUT2 + Cognitive Appraisal Theory',
    theoryEn: 'UTAUT2 + Cognitive Appraisal Theory',
    keywordsEn: ['AI banking agent', 'algorithmic trust', 'digital banking', 'adoption'],
    defaultEffectF2: 0.15,
    defaultArrowsK: 5,
    defaultLoading: 0.78,
    defaultInterCorr: 0.56,
    descVi: 'Mô hình hành vi PLS-SEM với biến trung gian Niềm tin thuật toán và biến điều tiết Hiểu biết tài chính số.',
    descEn: 'Behavioral PLS-SEM model with Algorithmic Trust mediator and Digital Financial Literacy moderator.',
  },
  {
    id: 'green_credit_esg',
    titleVi: 'Tín dụng Xanh, ESG & Hiệu quả Ngân hàng ASEAN',
    titleEn: 'Green Credit, ESG & ASEAN Bank Performance',
    theoryVi: 'Stakeholder Theory + Resource-Based View',
    theoryEn: 'Stakeholder Theory + Resource-Based View',
    keywordsEn: ['green credit', 'ESG disclosure', 'bank profitability', 'ASEAN'],
    defaultEffectF2: 0.12,
    defaultArrowsK: 6,
    defaultLoading: 0.81,
    defaultInterCorr: 0.49,
    descVi: 'Dữ liệu bảng (Panel Data) 2018–2026 của các NHTM niêm yết, nhạy cảm với nội sinh ngược (Reverse Causality).',
    descEn: '2018–2026 listed commercial bank panel data, highly sensitive to reverse causality & dynamic endogeneity.',
  },
  {
    id: 'cbdc_defi_liquidity',
    titleVi: 'Tiền kỹ thuật số NHTW (CBDC) & Thanh khoản DeFi',
    titleEn: 'Retail CBDC & DeFi Liquidity Spillovers',
    theoryVi: 'Monetary Transmission + Platform Ecosystem Theory',
    theoryEn: 'Monetary Transmission + Platform Ecosystem Theory',
    keywordsEn: ['CBDC', 'decentralized finance', 'liquidity spillover', 'stablecoin'],
    defaultEffectF2: 0.18,
    defaultArrowsK: 4,
    defaultLoading: 0.76,
    defaultInterCorr: 0.61,
    descVi: 'Nghiên cứu đa phương pháp về tác động lấn át hay bổ trợ thanh khoản giữa tiền số NHTW và AMM Pools.',
    descEn: 'Mixed-methods study on liquidity crowding-out vs. complementarity between retail CBDC and AMM pools.',
  },
  {
    id: 'genai_sme_productivity',
    titleVi: 'AI Tạo sinh & Năng suất Doanh nghiệp SME Việt Nam',
    titleEn: 'Generative AI & Vietnamese SME Productivity',
    theoryVi: 'Dynamic Capabilities + TOE Framework',
    theoryEn: 'Dynamic Capabilities + TOE Framework',
    keywordsEn: ['generative AI', 'SME productivity', 'dynamic capabilities', 'emerging market'],
    defaultEffectF2: 0.14,
    defaultArrowsK: 5,
    defaultLoading: 0.74,
    defaultInterCorr: 0.58,
    descVi: 'Đánh giá tác động nhân quả bằng Difference-in-Differences (DiD) hoặc khảo sát đa nguồn CEO–Nhân viên.',
    descEn: 'Causal impact study using Difference-in-Differences (DiD) or dyadic CEO–employee surveys.',
  },
  {
    id: 'social_commerce_impulse',
    titleVi: 'Livestream Social Commerce & Mua sắm Ngẫu hứng',
    titleEn: 'Livestream Commerce & Impulse Buying',
    theoryVi: 'SOR Model + Parasocial Interaction Theory',
    theoryEn: 'SOR Model + Parasocial Interaction Theory',
    keywordsEn: ['livestream commerce', 'parasocial interaction', 'impulse buying', 'KOL trust'],
    defaultEffectF2: 0.22,
    defaultArrowsK: 4,
    defaultLoading: 0.8,
    defaultInterCorr: 0.52,
    descVi: 'Mô hình Kích thích – Chủ thể – Phản ứng (S-O-R) trong thương mại điện tử phát trực tiếp tại Đông Nam Á.',
    descEn: 'Stimulus-Organism-Response (S-O-R) framework in Southeast Asian livestream social commerce.',
  },
];

export interface ReviewerPersonaSpec {
  id: ReviewerPersonaId;
  titleVi: string;
  titleEn: string;
  descVi: string;
  descEn: string;
  rigorWeight: number;
  psychometricWeight: number;
  citationWeight: number;
  theoryWeight: number;
  severityPenalty: number;
}

export const REVIEWER_PERSONAS: ReviewerPersonaSpec[] = [
  {
    id: 'constructive_baseline',
    titleVi: 'Hội đồng Chuẩn mực & Xây dựng',
    titleEn: 'Constructive Editorial Baseline',
    descVi: 'Chấm cân bằng cả 4 trụ cột (Lý thuyết, Phương pháp, Trích dẫn, Trình bày) theo đúng cấp bậc hội đồng.',
    descEn: 'Balanced evaluation across theory, methods, citations, and presentation calibrated to council tier.',
    rigorWeight: 1.0,
    psychometricWeight: 1.0,
    citationWeight: 1.0,
    theoryWeight: 1.0,
    severityPenalty: 0,
  },
  {
    id: 'endogeneity_hawk',
    titleVi: 'Reviewer #2: Săn Lỗi Nội sinh & Nhân quả',
    titleEn: 'Reviewer #2: Endogeneity & Causal Hawk',
    descVi: 'Soi cực gắt thiên lệch biến bỏ sót, nhân quả ngược và tuyên bố nhân quả trên dữ liệu cắt ngang.',
    descEn: 'Relentlessly scrutinizes omitted variable bias, reverse causality, and causal overclaiming.',
    rigorWeight: 1.45,
    psychometricWeight: 1.0,
    citationWeight: 0.9,
    theoryWeight: 1.0,
    severityPenalty: 7,
  },
  {
    id: 'theory_purist',
    titleVi: 'Associate Editor: Cửa ải "So What?" Lý thuyết',
    titleEn: 'Associate Editor: "So What?" Gatekeeper',
    descVi: 'Thẳng tay Desk-Reject mọi đề tài ghép biến cơ học hoặc chỉ lặp lại bối cảnh địa phương không có cơ chế mới.',
    descEn: 'Desk-rejects mechanical variable stitching or context-only gaps lacking theoretical mechanism.',
    rigorWeight: 1.0,
    psychometricWeight: 0.9,
    citationWeight: 1.0,
    theoryWeight: 1.5,
    severityPenalty: 6,
  },
  {
    id: 'psychometric_police',
    titleVi: 'Chuyên gia Tâm trắc & Thang đo (HTMT/AVE)',
    titleEn: 'Psychometric & Scale Audit Specialist',
    descVi: 'Kiểm tra chặt độ tin cậy CR, hội tụ AVE, phân biệt HTMT, đa cộng tuyến VIF và lực thống kê 1-Beta.',
    descEn: 'Audits CR, AVE, HTMT discriminant validity, VIF multicollinearity, and statistical power.',
    rigorWeight: 1.1,
    psychometricWeight: 1.5,
    citationWeight: 0.9,
    theoryWeight: 0.9,
    severityPenalty: 5,
  },
  {
    id: 'citation_integrity_inspector',
    titleVi: 'Thanh tra Liêm chính Trích dẫn & Anti-AI',
    titleEn: 'Citation Integrity & Anti-AI Inspector',
    descVi: 'Phạt nặng trích dẫn mồ côi, lệch danh mục APA 7, thiếu DOI xác thực và văn phong sáo rỗng kiểu AI.',
    descEn: 'Heavily penalizes orphan citations, APA 7 mismatches, unverified DOIs, and AI-cliche prose.',
    rigorWeight: 0.9,
    psychometricWeight: 0.9,
    citationWeight: 1.55,
    theoryWeight: 1.0,
    severityPenalty: 6,
  },
  {
    id: 'defense_chair',
    titleVi: 'Chủ tịch Hội đồng Bảo vệ: Thực tiễn & Hàm ý',
    titleEn: 'Defense Chair: Managerial & Policy Impact',
    descVi: 'Chất vấn tính gắn kết từ khoảng trống → kết quả → hàm ý quản trị cụ thể cho doanh nghiệp/cơ quan.',
    descEn: 'Probes alignment from gap to findings and concrete managerial/policy implications.',
    rigorWeight: 1.1,
    psychometricWeight: 1.0,
    citationWeight: 1.1,
    theoryWeight: 1.25,
    severityPenalty: 4,
  },
];

// ============================================================================
// 1. RESEARCH GAP, DESK-REJECT & SCOPUS/WOS QUERY ENGINE
// ============================================================================

export interface GapEvaluationInput {
  tier: CouncilTierSpec;
  gapType: ResearchGapType;
  soWhatScore: number; // 1 - 10
  jargonOverlapPct: number; // 0 - 80
  hasMediatorOrModerator: boolean;
  hasAlignmentChain: boolean;
  verifiedPrimarySourcesCount: number; // 0 - 15
}

export interface GapEvaluationResult {
  noveltyScore: number;
  rigorScore: number;
  theoreticalFitScore: number;
  feasibilityScore: number;
  alignmentScore: number;
  deskRejectRiskPct: number;
  verdict: 'strong_pass' | 'major_revision' | 'desk_reject_trap';
  warningsVi: string[];
  warningsEn: string[];
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function evaluateResearchGap(input: GapEvaluationInput): GapEvaluationResult {
  const isAmateurGap = input.gapType === 'context_only_amateur';
  const overlapPenalty = input.jargonOverlapPct * 0.65;
  const sourceBonus = Math.min(18, input.verifiedPrimarySourcesCount * 1.5);

  let noveltyScore = input.soWhatScore * 8.5 - overlapPenalty + (input.hasMediatorOrModerator ? 12 : 0);
  if (isAmateurGap) {
    noveltyScore -= input.tier.rejectAmateurContextGap ? 38 : 12;
  }
  noveltyScore = Math.round(clamp(noveltyScore, 12, 98));

  let theoreticalFitScore =
    50 +
    input.soWhatScore * 3.5 +
    (input.hasMediatorOrModerator ? 14 : -4) -
    input.jargonOverlapPct * 0.4;
  if (isAmateurGap && input.tier.rejectAmateurContextGap) {
    theoreticalFitScore -= 28;
  }
  theoreticalFitScore = Math.round(clamp(theoreticalFitScore, 15, 98));

  const alignmentScore = Math.round(
    clamp(
      (input.hasAlignmentChain ? 74 : 42) +
        sourceBonus * 0.8 +
        (input.hasMediatorOrModerator ? 10 : 0) -
        (isAmateurGap && input.tier.id === 'q1_journal' ? 15 : 0),
      20,
      99,
    ),
  );

  const feasibilityScore = Math.round(
    clamp(
      62 +
        sourceBonus -
        (input.gapType === 'methodological' ? 8 : 0) -
        (input.jargonOverlapPct > 45 ? 12 : 0),
      25,
      98,
    ),
  );

  const rigorScore = Math.round(
    clamp((noveltyScore * 0.35 + theoreticalFitScore * 0.35 + alignmentScore * 0.3), 15, 98),
  );

  let deskRejectRiskPct = 100 - (noveltyScore * 0.45 + theoreticalFitScore * 0.35 + alignmentScore * 0.2);
  if (isAmateurGap && input.tier.rejectAmateurContextGap) {
    deskRejectRiskPct = Math.max(deskRejectRiskPct, 78);
  }
  if (input.jargonOverlapPct >= 45) {
    deskRejectRiskPct += 14;
  }
  if (!input.hasAlignmentChain) {
    deskRejectRiskPct += 12;
  }
  deskRejectRiskPct = Math.round(clamp(deskRejectRiskPct, 4, 96));

  const warningsVi: string[] = [];
  const warningsEn: string[] = [];

  if (isAmateurGap) {
    if (input.tier.rejectAmateurContextGap) {
      warningsVi.push('Bẫy "Chưa ai làm ở Việt Nam": Tạp chí Q1/Hội đồng ThS-TS sẽ Desk-Reject nếu thiếu cơ chế điều tiết thể chế hoặc văn hóa.');
      warningsEn.push('Context-Only Trap: Q1 journals & graduate committees desk-reject "never studied in Vietnam" without institutional/cultural moderation.');
    } else {
      warningsVi.push('Ở bậc Khóa luận ĐH, bối cảnh Việt Nam được châm chước nhưng vẫn cần nêu rõ ý nghĩa thực tiễn.');
      warningsEn.push('Acceptable at undergraduate level, though practical local motivation must still be articulated.');
    }
  }
  if (input.jargonOverlapPct >= 35) {
    warningsVi.push(`Cảnh báo Jargon Overlap (${input.jargonOverlapPct}%): Khái niệm đề xuất có nguy cơ trùng lặp với thang đo kinh điển đã công bố.`);
    warningsEn.push(`Jargon Overlap Alert (${input.jargonOverlapPct}%): Proposed construct may duplicate an established scale under a new label.`);
  }
  if (!input.hasAlignmentChain) {
    warningsVi.push('Đứt gãy chuỗi liên kết Problem → RQ → Theory → Method: Hội đồng sẽ hỏi lại mục tiêu và giả thuyết.');
    warningsEn.push('Broken Alignment Chain (Problem → RQ → Theory → Method): Examiners will challenge hypothesis coherence.');
  }

  let verdict: GapEvaluationResult['verdict'] = 'strong_pass';
  if (deskRejectRiskPct >= 62 || (isAmateurGap && input.tier.rejectAmateurContextGap)) {
    verdict = 'desk_reject_trap';
  } else if (deskRejectRiskPct >= 35) {
    verdict = 'major_revision';
  }

  return {
    noveltyScore,
    rigorScore,
    theoreticalFitScore,
    feasibilityScore,
    alignmentScore,
    deskRejectRiskPct,
    verdict,
    warningsVi,
    warningsEn,
  };
}

export function buildAcademicDatabaseQueries(topicKeywords: string, yearFrom = 2022): {
  scopusQuery: string;
  wosQuery: string;
} {
  const parts = topicKeywords
    .split(/[,;\n]+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 5);

  const terms = parts.length > 0 ? parts : ['generative AI', 'trust', 'digital banking'];
  const quoted = terms.map((t) => `"${t.replace(/"/g, '')}"`);
  const coreExpr = quoted.length === 1 ? quoted[0] : `${quoted[0]} AND (${quoted.slice(1).join(' OR ')})`;

  const scopusQuery = `TITLE-ABS-KEY(${coreExpr}) AND PUBYEAR > ${yearFrom - 1} AND DOCTYPE(ar) AND (LIMIT-TO(SUBJAREA, "BUSI") OR LIMIT-TO(SUBJAREA, "ECON"))`;
  const wosQuery = `TS=(${coreExpr}) AND PY=(${yearFrom}-2026) AND DT=(Article OR Early Access)`;
  return { scopusQuery, wosQuery };
}

// ============================================================================
// 2. PSYCHOMETRIC, STATISTICAL POWER & ENDOGENEITY ENGINE
// ============================================================================

export interface PsychometricInput {
  tier: CouncilTierSpec;
  sampleN: number;
  arrowsK: number;
  effectSizeF2: number;
  avgFactorLoading: number; // 0.45 - 0.92
  itemsPerConstruct: number; // 2 - 7
  interConstructCorr: number; // 0.20 - 0.88
  maxVif: number; // 1.2 - 7.5
  dataDesign: DataDesignStrategy;
  causalStrategy: CausalIdStrategy;
  claimsCausality: boolean;
}

export interface PowerCurvePoint {
  n: number;
  powerPct: number;
}

export interface PsychometricResult {
  statisticalPowerPct: number;
  recommendedMinN: number;
  inverseSqrtMinN: number;
  tenTimesMinN: number;
  compositeReliability: number;
  ave: number;
  htmtRatio: number;
  cmbRiskPct: number;
  endogeneityRiskPct: number;
  causalOverclaimFlag: boolean;
  psychometricScore: number;
  rigorScore: number;
  powerCurve: PowerCurvePoint[];
  diagnosticsVi: string[];
  diagnosticsEn: string[];
}

/** Standard normal CDF approximation (Abramowitz & Stegun) */
function normalCdf(z: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989422804014327 * Math.exp((-z * z) / 2);
  const p =
    d *
    t *
    (0.31938153 +
      t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return z > 0 ? 1 - p : p;
}

/**
 * Approximates statistical power (1 - beta) for multiple regression / PLS path
 * using Cohen's f^2 and non-centrality parameter lambda = f^2 * N.
 */
export function computeStatisticalPowerPct(sampleN: number, effectF2: number, arrowsK: number): number {
  const dfPenalty = Math.max(0, arrowsK - 1) * 0.12;
  const ncp = Math.max(0.01, effectF2 * Math.max(20, sampleN - arrowsK - 1));
  const zCrit = 1.96 + dfPenalty; // two-tailed alpha = 0.05 adjusted for predictors
  const zEffect = Math.sqrt(ncp);
  const power = normalCdf(zEffect - zCrit);
  return Math.round(clamp(power * 100, 8, 99.9) * 10) / 10;
}

export function evaluatePsychometrics(input: PsychometricInput): PsychometricResult {
  const powerPct = computeStatisticalPowerPct(input.sampleN, input.effectSizeF2, input.arrowsK);
  const tenTimesMinN = input.arrowsK * 10;
  // Kock & Hadaya (2018) inverse square root rule approx for path beta_min ~ 0.15 -> (2.486 / beta)^2
  const approxBeta = clamp(Math.sqrt(input.effectSizeF2 / (1 + input.effectSizeF2)), 0.1, 0.5);
  const inverseSqrtMinN = Math.ceil(Math.pow(2.486 / approxBeta, 2));
  const recommendedMinN = Math.max(input.tier.minSampleN, inverseSqrtMinN);

  // Composite Reliability (CR) & AVE from average standardized loading
  const p = Math.max(2, input.itemsPerConstruct);
  const l = clamp(input.avgFactorLoading, 0.35, 0.95);
  const sumL = p * l;
  const sumErr = p * (1 - l * l);
  const compositeReliability = Math.round(((sumL * sumL) / (sumL * sumL + sumErr)) * 1000) / 1000;
  const ave = Math.round((l * l) * 1000) / 1000;

  // HTMT approximation: inter-construct correlation / sqrt(reliability_i * reliability_j)
  const htmtRatio =
    Math.round((input.interConstructCorr / Math.max(0.5, compositeReliability * 0.95)) * 1000) / 1000;

  const cmbBaseMap: Record<DataDesignStrategy, number> = {
    cross_sectional_single: 64,
    multi_wave_lagged: 28,
    dyadic_multisource: 18,
    panel_longitudinal: 16,
    randomized_experiment: 12,
  };
  let cmbRiskPct = cmbBaseMap[input.dataDesign];
  if (input.interConstructCorr > 0.7) cmbRiskPct += 14;
  cmbRiskPct = Math.round(clamp(cmbRiskPct, 8, 92));

  const endoBaseMap: Record<CausalIdStrategy, number> = {
    ols_pls_basic: 68,
    controls_fe: 42,
    iv_2sls_gmm: 18,
    did_psm: 16,
  };
  let endogeneityRiskPct = endoBaseMap[input.causalStrategy];
  if (input.dataDesign === 'randomized_experiment') endogeneityRiskPct = 10;
  if (input.maxVif >= 5.0) endogeneityRiskPct += 12;
  endogeneityRiskPct = Math.round(clamp(endogeneityRiskPct, 8, 94));

  const causalOverclaimFlag =
    input.claimsCausality &&
    (input.dataDesign === 'cross_sectional_single' || input.causalStrategy === 'ols_pls_basic');

  let score = 88;
  if (powerPct < input.tier.minPower * 100) score -= 18;
  if (compositeReliability < input.tier.minAlphaCr) score -= 16;
  if (ave < input.tier.minAve) score -= 18;
  if (htmtRatio > input.tier.maxHtmt) score -= 16;
  if (input.maxVif >= 5) score -= 14;
  else if (input.maxVif >= 3.3) score -= 5;
  if (causalOverclaimFlag) score -= 12;
  if (input.tier.requireEndogeneityControl && endogeneityRiskPct > 50) score -= 16;
  const psychometricScore = Math.round(clamp(score, 15, 99));

  const rigorScore = Math.round(
    clamp(
      100 -
        endogeneityRiskPct * 0.42 -
        cmbRiskPct * 0.25 -
        (causalOverclaimFlag ? 14 : 0) +
        (powerPct >= 80 ? 8 : -8),
      15,
      98,
    ),
  );

  const nGrid = [80, 150, 220, 300, 420, 600, 900];
  const powerCurve: PowerCurvePoint[] = nGrid.map((n) => ({
    n,
    powerPct: computeStatisticalPowerPct(n, input.effectSizeF2, input.arrowsK),
  }));

  const diagnosticsVi: string[] = [];
  const diagnosticsEn: string[] = [];

  if (ave < input.tier.minAve) {
    diagnosticsVi.push(`AVE = ${ave} < ${input.tier.minAve}: Thang đo chưa đạt giá trị hội tụ (cần loại item tải yếu < 0.60).`);
    diagnosticsEn.push(`AVE = ${ave} < ${input.tier.minAve}: Lacks convergent validity (drop weak indicators < 0.60).`);
  }
  if (htmtRatio > input.tier.maxHtmt) {
    diagnosticsVi.push(`HTMT = ${htmtRatio} > ${input.tier.maxHtmt}: Hai khái niệm bị chồng lấn, thiếu giá trị phân biệt.`);
    diagnosticsEn.push(`HTMT = ${htmtRatio} > ${input.tier.maxHtmt}: Discriminant validity violation between constructs.`);
  }
  if (input.maxVif >= 5.0) {
    diagnosticsVi.push(`VIF = ${input.maxVif} ≥ 5.0: Đa cộng tuyến nghiêm trọng làm méo hệ số hồi quy Beta.`);
    diagnosticsEn.push(`VIF = ${input.maxVif} ≥ 5.0: Severe multicollinearity distorting regression Beta weights.`);
  }
  if (causalOverclaimFlag) {
    diagnosticsVi.push('Lỗi ngôn ngữ nhân quả: Dữ liệu cắt ngang OLS/PLS chỉ chứng minh tương quan/tác động dự báo, không được kết luận nhân quả tuyệt đối.');
    diagnosticsEn.push('Causal Overclaiming: Cross-sectional OLS/PLS supports association, not strict causal proof.');
  }
  if (input.tier.requireEndogeneityControl && endogeneityRiskPct > 50) {
    diagnosticsVi.push('Cảnh báo Q1: Chưa có chiến lược kiểm soát Nội sinh (IV/2SLS, System GMM hoặc DiD).');
    diagnosticsEn.push('Q1 Alert: Missing Endogeneity identification strategy (IV/2SLS, System GMM, or DiD).');
  }

  return {
    statisticalPowerPct: powerPct,
    recommendedMinN,
    inverseSqrtMinN,
    tenTimesMinN,
    compositeReliability,
    ave,
    htmtRatio,
    cmbRiskPct,
    endogeneityRiskPct,
    causalOverclaimFlag,
    psychometricScore,
    rigorScore,
    powerCurve,
    diagnosticsVi,
    diagnosticsEn,
  };
}

// ============================================================================
// 3. APA 7 CITATION AUDITOR, CROSSREF DOI VERIFIER & DE-AI SCANNER
// ============================================================================

export type VietnameseAuthorStyle = 'full_name_vn' | 'surname_initial_intl';

export interface CitationAuditFinding {
  id: string;
  severity: 'critical' | 'major' | 'minor';
  category: 'mismatch' | 'apa_format' | 'ai_slop' | 'hedging';
  titleVi: string;
  titleEn: string;
  detailVi: string;
  detailEn: string;
}

export interface CitationAuditResult {
  inTextCitations: string[];
  referenceEntriesCount: number;
  orphanInText: string[];
  unusedReferences: string[];
  detectedDois: string[];
  apaViolationsCount: number;
  aiClichesFound: string[];
  hedgingFlagsFound: string[];
  uncountableErrorsFound: string[];
  integrityScore: number;
  academicToneScore: number;
  findings: CitationAuditFinding[];
}

export interface SampleManuscriptPreset {
  id: string;
  labelVi: string;
  labelEn: string;
  bodyText: string;
  referenceList: string;
}

export const SAMPLE_MANUSCRIPTS: SampleManuscriptPreset[] = [
  {
    id: 'student_apa_traps',
    labelVi: 'Mẫu 1: Khóa luận SV mắc lỗi APA 7 & Trích dẫn mồ côi',
    labelEn: 'Sample 1: Student Thesis with APA 7 & Orphan Citation Bugs',
    bodyText:
      'Theo nghiên cứu của Philip Kotler (2012), niềm tin khách hàng quyết định sự trung thành (Nguyễn Văn An và cộng sự, 2021). Ngoài ra, nhiều nghiên cứu cho thấy chuyển đổi số giúp tăng năng suất (Kim & Ko, 2012; Tran, 2024). Một số tác giả khác cũng khẳng định công nghệ AI thúc đẩy hiệu quả ngân hàng (Le và Pham, 2023).',
    referenceList:
      'Kim, A. J., & Ko, E. (2012). Do social media marketing activities enhance customer equity? Journal of Business Research, 65(10), 1480-1486. https://doi.org/10.1016/j.jbusres.2011.10.014\nKotler, P. (2012). Marketing management (14th ed.). New Jersey: Pearson.\nNguyễn Văn An, Trần Thị Bình, & Lê Minh Cường. (2021). Chuyển đổi số trong ngân hàng thương mại. Tạp chí Kinh tế và Phát triển, 289, 12-20. DOI: 10.33301/JED.2021.289\nPorter, M. E. (1985). Competitive advantage. Free Press.',
  },
  {
    id: 'ai_slop_q1',
    labelVi: 'Mẫu 2: Bản thảo tiếng Anh sặc mùi AI & Nghi vấn DOI giả',
    labelEn: 'Sample 2: AI-Generated Manuscript & Suspicious DOI',
    bodyText:
      'In today\'s rapidly evolving landscape, it is crucial to note that generative AI plays a pivotal role in banking. This study delves into the tapestry of algorithmic trust and clearly proves that AI adoption increases bank ROI (Davis, 1989; FakeAuthor, 2025). Extensive researches and empirical evidences underscore the importance of a robust framework.',
    referenceList:
      'Davis, F. D. (1989). Perceived usefulness, perceived ease of use, and user acceptance of information technology. MIS Quarterly, 13(3), 319-340. https://doi.org/10.2307/249008\nFakeAuthor, J. (2025). Generative AI tapestry in Vietnamese finance. Journal of Imaginary Economics, 99(1), 1-15. https://doi.org/10.9999/fake-ai-hallucination-2025',
  },
  {
    id: 'clean_q1_benchmark',
    labelVi: 'Mẫu 3: Bản thảo Chuẩn APA 7 & Văn phong Q1 Mẫu mực',
    labelEn: 'Sample 3: Clean APA 7 & Q1 Academic Register',
    bodyText:
      'Prior empirical evidence suggests that algorithmic transparency is positively associated with user trust in AI-enabled financial services (Venkatesh et al., 2012; Gefen et al., 2003). Consistent with Cognitive Appraisal Theory, perceived explainability mitigates uncertainty rather than directly determining adoption behavior.',
    referenceList:
      'Gefen, D., Karahanna, E., & Straub, D. W. (2003). Trust and TAM in online shopping: An integrated model. MIS Quarterly, 27(1), 51-90. https://doi.org/10.2307/30036519\nVenkatesh, V., Thong, J. Y. L., & Xu, X. (2012). Consumer acceptance and use of information technology: Extending the unified theory of acceptance and use of technology. MIS Quarterly, 36(1), 157-178. https://doi.org/10.2307/41410412',
  },
];

const AI_CLICHE_PATTERNS: { pattern: RegExp; label: string }[] = [
  { pattern: /\bdelve(?:s|d|ing)?\s+into\b/i, label: 'delve into' },
  { pattern: /\btapestry\b/i, label: 'tapestry' },
  { pattern: /\bpivotal\b/i, label: 'pivotal' },
  { pattern: /\brapidly evolving landscape\b/i, label: 'rapidly evolving landscape' },
  { pattern: /\bit is crucial to note\b/i, label: 'it is crucial to note' },
  { pattern: /\bunderscore the importance\b/i, label: 'underscore the importance' },
  { pattern: /\brobust framework\b/i, label: 'robust framework' },
  { pattern: /\btestament to\b/i, label: 'testament to' },
  { pattern: /\bnavigate the complexities\b/i, label: 'navigate the complexities' },
];

const OVERCLAIM_HEDGING_PATTERNS: { pattern: RegExp; label: string }[] = [
  { pattern: /\bclearly proves?\b/i, label: 'clearly proves' },
  { pattern: /\bproves?\s+that\b/i, label: 'proves that' },
  { pattern: /\bundoubtedly\b/i, label: 'undoubtedly' },
  { pattern: /\bquyết định\b/i, label: 'quyết định (quá mạnh cho tương quan)' },
];

const UNCOUNTABLE_NOUN_ERRORS: { pattern: RegExp; label: string }[] = [
  { pattern: /\bresearches\b/i, label: 'researches → research / studies' },
  { pattern: /\bevidences\b/i, label: 'evidences → evidence' },
  { pattern: /\binformations\b/i, label: 'informations → information' },
  { pattern: /\bliteratures\b/i, label: 'literatures → literature' },
];

function extractCitationKeys(text: string): { display: string; authorToken: string; year: string }[] {
  const results: { display: string; authorToken: string; year: string }[] = [];
  // Match parenthetical citations like (Kotler, 2012; Kim & Ko, 2012)
  const parenMatches = text.match(/\(([^()]*?\b(?:19|20)\d{2}[a-z]?[^()]*?)\)/g) || [];
  for (const group of parenMatches) {
    const inner = group.slice(1, -1);
    const parts = inner.split(';');
    for (const part of parts) {
      const m = part.trim().match(/([A-Za-zÀ-ỹĐđ][^,;()]*?),\s*((?:19|20)\d{2}[a-z]?)/);
      if (m) {
        const rawAuthor = m[1].replace(/^(?:trích dẫn trong|cited in|see|e\.g\.,?)\s+/i, '').trim();
        const firstWord = rawAuthor.split(/[\s,&]+/)[0]?.toLowerCase() || '';
        if (firstWord) {
          results.push({ display: `${rawAuthor} (${m[2]})`, authorToken: firstWord, year: m[2] });
        }
      }
    }
  }
  // Match narrative citations like Kotler (2012) or Nguyễn Văn An (2021)
  const narrRegex = /\b([A-ZÀ-ỸĐ][A-Za-zÀ-ỹĐđ.-]+(?:\s+(?:&|and|và|et al\.|[A-ZÀ-ỸĐ][A-Za-zÀ-ỹĐđ.-]+)){0,3})\s+\(((?:19|20)\d{2}[a-z]?)\)/g;
  let nm: RegExpExecArray | null;
  while ((nm = narrRegex.exec(text)) !== null) {
    const rawAuthor = nm[1].trim();
    const firstWord = rawAuthor.split(/[\s,&]+/)[0]?.toLowerCase() || '';
    if (firstWord && !results.some((r) => r.authorToken === firstWord && r.year === nm![2])) {
      results.push({ display: `${rawAuthor} (${nm[2]})`, authorToken: firstWord, year: nm[2] });
    }
  }
  return results;
}

export function auditAcademicManuscript(params: {
  bodyText: string;
  referenceList: string;
  vnAuthorStyle: VietnameseAuthorStyle;
}): CitationAuditResult {
  const findings: CitationAuditFinding[] = [];
  const body = params.bodyText || '';
  const refLines = (params.referenceList || '')
    .split(/\r?\n+/)
    .map((l) => l.trim())
    .filter((l) => l.length > 8);

  const extractedInText = extractCitationKeys(body);
  const inTextCitations = extractedInText.map((c) => c.display);

  // Build normalized reference index
  const parsedRefs = refLines.map((line) => {
    const ym = line.match(/\(((?:19|20)\d{2}[a-z]?)\)/);
    const year = ym ? ym[1] : '';
    const firstToken = line.split(/[\s,]+/)[0]?.replace(/[^A-Za-zÀ-ỹĐđ]/g, '').toLowerCase() || '';
    return { line, year, firstToken };
  });

  const orphanInText: string[] = [];
  for (const cit of extractedInText) {
    const matched = parsedRefs.some(
      (r) =>
        r.year === cit.year &&
        (r.firstToken === cit.authorToken || r.line.toLowerCase().includes(cit.authorToken)),
    );
    if (!matched) {
      orphanInText.push(cit.display);
      findings.push({
        id: `orphan_${cit.display}`,
        severity: 'critical',
        category: 'mismatch',
        titleVi: `Trích dẫn mồ côi: ${cit.display}`,
        titleEn: `Orphan in-text citation: ${cit.display}`,
        detailVi: 'Xuất hiện trong thân bài nhưng không tìm thấy trong Danh mục Tài liệu tham khảo cuối bài.',
        detailEn: 'Cited in the body text but missing from the Reference list.',
      });
    }
  }

  const unusedReferences: string[] = [];
  for (const ref of parsedRefs) {
    if (!ref.year) continue;
    const used = extractedInText.some(
      (c) =>
        c.year === ref.year &&
        (ref.firstToken === c.authorToken || ref.line.toLowerCase().includes(c.authorToken)),
    );
    if (!used) {
      const shortRef = ref.line.slice(0, 68) + (ref.line.length > 68 ? '...' : '');
      unusedReferences.push(shortRef);
      findings.push({
        id: `unused_${ref.firstToken}_${ref.year}`,
        severity: 'minor',
        category: 'mismatch',
        titleVi: `Tài liệu thừa trong Danh mục: ${shortRef}`,
        titleEn: `Uncited entry in References: ${shortRef}`,
        detailVi: 'Có mặt trong Danh mục cuối bài nhưng không được trích dẫn trong phần thân bài đang kiểm tra.',
        detailEn: 'Listed in References but never cited in the analyzed body text.',
      });
    }
  }

  // APA 7 formatting checks
  let apaViolationsCount = 0;

  if (/\[\d+\]/.test(body)) {
    apaViolationsCount += 1;
    findings.push({
      id: 'apa_numeric_style',
      severity: 'critical',
      category: 'apa_format',
      titleVi: 'Lỗi hệ thống: Trộn trích dẫn đánh số [1] kiểu IEEE/Vancouver',
      titleEn: 'Systemic error: Numeric [1] IEEE style mixed into APA 7',
      detailVi: 'APA 7 bắt buộc dùng hệ thống Tác giả–Năm, không dùng số thứ tự trong ngoặc vuông.',
      detailEn: 'APA 7 strictly requires Author–Date format instead of bracketed numbers.',
    });
  }

  if (/\([^)]*\s+(?:và|and)\s+[^)]*(?:19|20)\d{2}/i.test(body)) {
    apaViolationsCount += 1;
    findings.push({
      id: 'apa_and_in_parens',
      severity: 'major',
      category: 'apa_format',
      titleVi: 'Dùng "và"/"and" bên trong ngoặc đơn thay vì dấu "&"',
      titleEn: 'Used "and"/"và" inside parentheses instead of "&"',
      detailVi: 'Chuẩn APA 7: dùng "&" bên trong ngoặc đơn (Le & Pham, 2023), chỉ dùng "và/and" ngoài ngoặc.',
      detailEn: 'APA 7 rule: use "&" inside parenthetical citations and "and" in narrative citations.',
    });
  }

  for (const ref of refLines) {
    if (/\bDOI:\s*10\./i.test(ref) || /\bdoi:\s*10\./.test(ref)) {
      apaViolationsCount += 1;
      findings.push({
        id: `apa_old_doi_${ref.slice(0, 15)}`,
        severity: 'minor',
        category: 'apa_format',
        titleVi: 'Định dạng DOI kiểu cũ ("DOI: 10.xxx")',
        titleEn: 'Outdated DOI prefix ("DOI: 10.xxx")',
        detailVi: 'APA 7 yêu cầu viết dạng URL đầy đủ: https://doi.org/10.xxxx/xxxxx.',
        detailEn: 'APA 7 requires full URL format: https://doi.org/10.xxxx/xxxxx.',
      });
    }
    if (/\b(?:Hà Nội|TP\.?\s*HCM|New Jersey|London|New York)\s*:\s*[A-ZÀ-Ỹ]/i.test(ref)) {
      apaViolationsCount += 1;
      findings.push({
        id: `apa_pub_location_${ref.slice(0, 15)}`,
        severity: 'minor',
        category: 'apa_format',
        titleVi: 'Thừa địa điểm xuất bản trước tên Nhà xuất bản',
        titleEn: 'Publisher city/location included (removed in APA 7)',
        detailVi: 'APA 7 đã bỏ tên thành phố trước Nhà xuất bản (chỉ ghi "Pearson." thay vì "New Jersey: Pearson.").',
        detailEn: 'APA 7 dropped publisher locations (write "Pearson." instead of "New Jersey: Pearson.").',
      });
    }
    if (params.vnAuthorStyle === 'surname_initial_intl' && /^(?:Nguyễn|Trần|Lê|Phạm|Hoàng|Huỳnh|Vũ|Võ)\s+[A-ZÀ-Ỹ][a-zà-ỹ]+\s+[A-ZÀ-Ỹ]/.test(ref)) {
      apaViolationsCount += 1;
      findings.push({
        id: `apa_vn_style_${ref.slice(0, 15)}`,
        severity: 'minor',
        category: 'apa_format',
        titleVi: 'Chưa đảo họ tên tác giả Việt sang chuẩn quốc tế',
        titleEn: 'Vietnamese author name not inverted to APA international style',
        detailVi: 'Bạn đang chọn quy ước quốc tế: cần chuyển "Nguyễn Văn An" thành "Nguyen, V. A.".',
        detailEn: 'International mode selected: invert "Nguyễn Văn An" to "Nguyen, V. A.".',
      });
    }
  }

  // Extract DOIs
  const doiMatches = (params.referenceList || '').match(/10\.\d{4,9}\/[-._;()/:A-Za-z0-9]+/g) || [];
  const detectedDois = Array.from(new Set(doiMatches.map((d) => d.replace(/[.,;)]+$/, ''))));

  // Scan AI-slop & Academic English Register
  const aiClichesFound: string[] = [];
  for (const item of AI_CLICHE_PATTERNS) {
    if (item.pattern.test(body)) {
      aiClichesFound.push(item.label);
      findings.push({
        id: `ai_${item.label}`,
        severity: 'major',
        category: 'ai_slop',
        titleVi: `Cụm từ sáo rỗng đặc trưng của AI: "${item.label}"`,
        titleEn: `AI-cliche phrasing detected: "${item.label}"`,
        detailVi: 'Dễ bị Reviewer hoặc phần mềm sàng lọc gắn cờ văn phong máy viết; hãy thay bằng động từ học thuật trực diện.',
        detailEn: 'Commonly flagged as AI-generated prose by reviewers; replace with concise academic verbs.',
      });
    }
  }

  const hedgingFlagsFound: string[] = [];
  for (const item of OVERCLAIM_HEDGING_PATTERNS) {
    if (item.pattern.test(body)) {
      hedgingFlagsFound.push(item.label);
      findings.push({
        id: `hedge_${item.label}`,
        severity: 'major',
        category: 'hedging',
        titleVi: `Khẳng định quá mạnh (Thiếu Hedging): "${item.label}"`,
        titleEn: `Overclaiming / Weak Hedging: "${item.label}"`,
        detailVi: 'Nghiên cứu tương quan không chứng minh nhân quả; nên dùng "suggests", "indicates", "is associated with".',
        detailEn: 'Correlational evidence does not prove causality; prefer "suggests", "indicates", or "is associated with".',
      });
    }
  }

  const uncountableErrorsFound: string[] = [];
  for (const item of UNCOUNTABLE_NOUN_ERRORS) {
    if (item.pattern.test(body)) {
      uncountableErrorsFound.push(item.label);
      findings.push({
        id: `uncount_${item.label}`,
        severity: 'minor',
        category: 'ai_slop',
        titleVi: `Lỗi danh từ không đếm được: ${item.label}`,
        titleEn: `Uncountable noun error: ${item.label}`,
        detailVi: 'Lỗi ngữ pháp học thuật phổ biến khi dùng số nhiều cho research/evidence/information/literature.',
        detailEn: 'Academic grammar error: avoid pluralizing research, evidence, information, or literature.',
      });
    }
  }

  const integrityPenalty =
    orphanInText.length * 16 +
    unusedReferences.length * 4 +
    apaViolationsCount * 6 +
    (extractedInText.length === 0 ? 20 : 0);
  const integrityScore = Math.round(clamp(100 - integrityPenalty, 15, 100));

  const tonePenalty =
    aiClichesFound.length * 11 + hedgingFlagsFound.length * 10 + uncountableErrorsFound.length * 6;
  const academicToneScore = Math.round(clamp(100 - tonePenalty, 20, 100));

  return {
    inTextCitations,
    referenceEntriesCount: refLines.length,
    orphanInText,
    unusedReferences,
    detectedDois,
    apaViolationsCount,
    aiClichesFound,
    hedgingFlagsFound,
    uncountableErrorsFound,
    integrityScore,
    academicToneScore,
    findings,
  };
}

export interface CrossrefVerificationEntry {
  doi: string;
  exists: boolean;
  title?: string;
  journal?: string;
  year?: number;
  authors?: string;
  error?: string;
}

export async function verifyDoiViaCrossref(doi: string): Promise<CrossrefVerificationEntry> {
  const cleanDoi = doi.trim().replace(/^https?:\/\/doi\.org\//i, '');
  try {
    const res = await fetch(`https://api.crossref.org/works/${encodeURIComponent(cleanDoi)}`, {
      headers: { Accept: 'application/json' },
    });
    if (res.status === 404) {
      return { doi: cleanDoi, exists: false, error: 'DOI not found in Crossref registry' };
    }
    if (!res.ok) {
      return { doi: cleanDoi, exists: false, error: `Crossref HTTP ${res.status}` };
    }
    const json = await res.json();
    const msg = json?.message || {};
    const title = Array.isArray(msg.title) ? String(msg.title[0] || '') : '';
    const journal = Array.isArray(msg['container-title']) ? String(msg['container-title'][0] || '') : '';
    const year = msg?.issued?.['date-parts']?.[0]?.[0];
    const authors = Array.isArray(msg.author)
      ? msg.author
          .slice(0, 3)
          .map((a: { family?: string; given?: string }) => [a.family, a.given].filter(Boolean).join(', '))
          .join('; ')
      : '';
    return {
      doi: cleanDoi,
      exists: true,
      title,
      journal,
      year: typeof year === 'number' ? year : undefined,
      authors,
    };
  } catch (err) {
    return {
      doi: cleanDoi,
      exists: false,
      error: err instanceof Error ? err.message : 'Network error',
    };
  }
}

// ============================================================================
// 4. 4-ROUND PEER REVIEW & DEFENSE ARENA
// ============================================================================

export interface ReviewRoundScore {
  round: number;
  nameVi: string;
  nameEn: string;
  score: number;
  status: 'pass' | 'minor' | 'major' | 'reject';
}

export interface PeerReviewArenaResult {
  rounds: ReviewRoundScore[];
  overallScore: number;
  verdict: 'accepted' | 'minor_revision' | 'major_revision' | 'rejected';
  passedBenchmark: boolean;
  weakestPillarVi: string;
  weakestPillarEn: string;
}

export function runFourRoundPeerReview(params: {
  tier: CouncilTierSpec;
  gapEval: GapEvaluationResult;
  psychEval: PsychometricResult;
  auditEval: CitationAuditResult;
  persona: ReviewerPersonaSpec;
  revisionStrategy: RevisionStrategyId;
}): PeerReviewArenaResult {
  const { tier, gapEval, psychEval, auditEval, persona, revisionStrategy } = params;

  const strategyBonus =
    revisionStrategy === 'robustness_point_by_point'
      ? 8
      : revisionStrategy === 'narrow_claims_limitations'
        ? 4
        : -9;

  // Round 1: Desk Screening & Citation Gate
  const r1Raw =
    (gapEval.theoreticalFitScore * 0.45 + auditEval.integrityScore * 0.55) -
    (gapEval.verdict === 'desk_reject_trap' ? 18 : 0) -
    persona.severityPenalty * 0.4;
  const r1 = Math.round(clamp(r1Raw, 15, 99));

  // Round 2: Double-Blind Methodology & Psychometrics
  const r2Raw =
    (psychEval.psychometricScore * 0.55 + psychEval.rigorScore * 0.45) -
    persona.severityPenalty * (persona.rigorWeight - 0.5);
  const r2 = Math.round(clamp(r2Raw, 15, 99));

  // Round 3: Revise & Resubmit (Response to Reviewer #2)
  const r3Raw =
    (r1 * 0.35 + r2 * 0.45 + auditEval.academicToneScore * 0.2) + strategyBonus;
  const r3 = Math.round(clamp(r3Raw, 15, 99));

  // Round 4: Final Editorial / Defense Verdict
  const r4Raw =
    (r1 * 0.25 + r2 * 0.35 + r3 * 0.25 + gapEval.alignmentScore * 0.15) -
    (auditEval.orphanInText.length > 0 ? 10 : 0);
  const r4 = Math.round(clamp(r4Raw, 15, 99));

  const classify = (sc: number): ReviewRoundScore['status'] => {
    if (sc >= tier.passingScore) return 'pass';
    if (sc >= tier.passingScore - 10) return 'minor';
    if (sc >= tier.passingScore - 22) return 'major';
    return 'reject';
  };

  const rounds: ReviewRoundScore[] = [
    {
      round: 1,
      nameVi: 'Vòng 1: Desk Screening & Liêm chính Nguồn',
      nameEn: 'Round 1: Desk Screening & Citation Gate',
      score: r1,
      status: classify(r1),
    },
    {
      round: 2,
      nameVi: 'Vòng 2: Tâm trắc học & Định danh Nhân quả',
      nameEn: 'Round 2: Psychometrics & Causal Rigor',
      score: r2,
      status: classify(r2),
    },
    {
      round: 3,
      nameVi: 'Vòng 3: Giải trình Phản biện (R&R)',
      nameEn: 'Round 3: Revise & Resubmit Strategy',
      score: r3,
      status: classify(r3),
    },
    {
      round: 4,
      nameVi: 'Vòng 4: Phán quyết Hội đồng / Tổng Biên tập',
      nameEn: 'Round 4: Final Council / Editor Verdict',
      score: r4,
      status: classify(r4),
    },
  ];

  const overallScore = Math.round((r1 + r2 + r3 + r4) / 4);
  const passedBenchmark =
    overallScore >= tier.passingScore &&
    auditEval.integrityScore >= 75 &&
    gapEval.verdict !== 'desk_reject_trap' &&
    r2 >= tier.passingScore - 8;

  let verdict: PeerReviewArenaResult['verdict'] = 'rejected';
  if (passedBenchmark) verdict = 'accepted';
  else if (overallScore >= tier.passingScore - 8) verdict = 'minor_revision';
  else if (overallScore >= tier.passingScore - 20) verdict = 'major_revision';

  const pillars = [
    { sc: gapEval.noveltyScore, vi: 'Khoảng trống Lý thuyết (Research Gap)', en: 'Theoretical Gap & Novelty' },
    { sc: psychEval.psychometricScore, vi: 'Tâm trắc học & Cỡ mẫu (AVE/HTMT/Power)', en: 'Psychometrics & Statistical Power' },
    { sc: psychEval.rigorScore, vi: 'Kiểm soát Nội sinh & CMB', en: 'Endogeneity & CMB Control' },
    { sc: auditEval.integrityScore, vi: 'Liêm chính Trích dẫn APA 7', en: 'APA 7 Citation Integrity' },
  ].sort((a, b) => a.sc - b.sc);

  return {
    rounds,
    overallScore,
    verdict,
    passedBenchmark,
    weakestPillarVi: pillars[0].vi,
    weakestPillarEn: pillars[0].en,
  };
}
