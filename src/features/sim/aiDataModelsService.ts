export type AiDatasetId =
  | 'sme_credit'
  | 'ecom_churn'
  | 'onchain_aml'
  | 'macro_volatility'
  | 'fin_nlp';

export type ImputationMethod = 'drop' | 'median' | 'knn_mice';
export type ImbalanceMethod = 'none' | 'class_weights' | 'smote';
export type SplitStrategy = 'chronological' | 'random';
export type MlModelArch = 'logit' | 'xgboost' | 'transformer';
export type AgentModelTier = 'flash' | 'frontier' | 'open_weight';
export type MlopsCrisisId =
  | 'baseline'
  | 'covariate_shift'
  | 'concept_drift'
  | 'data_poisoning'
  | 'prompt_injection'
  | 'gpu_latency_crisis';

export interface AiDatasetPreset {
  id: AiDatasetId;
  titleVi: string;
  titleEn: string;
  descVi: string;
  descEn: string;
  isTimeSeries: boolean;
  positiveRatePct: number;
  baseNoisePct: number;
  missingRatePct: number;
  defaultCostMatrix: {
    tpValueM: number; // Million VND value of True Positive
    fpCostM: number;  // Million VND cost of False Positive
    fnCostM: number;  // Million VND cost of False Negative
  };
  features: { nameVi: string; nameEn: string; baseImportance: number }[];
}

export const AI_DATASET_PRESETS: AiDatasetPreset[] = [
  {
    id: 'sme_credit',
    titleVi: 'Chấm điểm Tín dụng SME Việt Nam',
    titleEn: 'Vietnam SME Credit Default',
    descVi: 'Mất cân bằng nhãn (6.5% nợ xấu), khuyết thiếu báo cáo tài chính & ngoại lai tỷ số nợ.',
    descEn: 'Imbalanced labels (6.5% default), missing financial statements & debt-ratio outliers.',
    isTimeSeries: true,
    positiveRatePct: 6.5,
    baseNoisePct: 18,
    missingRatePct: 14,
    defaultCostMatrix: { tpValueM: 45, fpCostM: 6, fnCostM: 75 },
    features: [
      { nameVi: 'Hệ số Khả năng trả nợ (DSCR)', nameEn: 'Debt Service Coverage (DSCR)', baseImportance: 34 },
      { nameVi: 'Biến động Dòng tiền 90 ngày', nameEn: '90-Day Cashflow Volatility', baseImportance: 26 },
      { nameVi: 'Tỷ lệ Nợ ngắn hạn / Vốn CSH', nameEn: 'Short-term Debt / Equity', baseImportance: 18 },
      { nameVi: 'Tuổi doanh nghiệp & Lịch sử CIC', nameEn: 'Firm Age & CIC History', baseImportance: 14 },
      { nameVi: 'Chỉ số Ngành & Lạm phát vĩ mô', nameEn: 'Sector & Macro CPI Index', baseImportance: 8 },
    ],
  },
  {
    id: 'ecom_churn',
    titleVi: 'Dự báo Rời bỏ Khách hàng TMĐT',
    titleEn: 'E-Commerce & FinTech Churn',
    descVi: 'Dữ liệu hành vi đa chiều, nhiễu từ đơn săn voucher ảo & độ trễ tương tác.',
    descEn: 'High-dimensional clickstream, voucher-hunter noise & engagement decay.',
    isTimeSeries: true,
    positiveRatePct: 14.0,
    baseNoisePct: 22,
    missingRatePct: 9,
    defaultCostMatrix: { tpValueM: 3.2, fpCostM: 0.4, fnCostM: 4.5 },
    features: [
      { nameVi: 'Số ngày từ lần mua gần nhất (Recency)', nameEn: 'Days Since Last Order (Recency)', baseImportance: 36 },
      { nameVi: 'Tỷ lệ phụ thuộc Mã giảm giá', nameEn: 'Voucher Dependency Ratio', baseImportance: 24 },
      { nameVi: 'Tần suất mở App 14 ngày', nameEn: '14-Day App Open Frequency', baseImportance: 19 },
      { nameVi: 'Tỷ lệ hoàn hủy đơn hàng', nameEn: 'Order Return / Cancel Rate', baseImportance: 13 },
      { nameVi: 'Điểm CSAT Hỗ trợ khách hàng', nameEn: 'Support Ticket CSAT Score', baseImportance: 8 },
    ],
  },
  {
    id: 'onchain_aml',
    titleVi: 'Phát hiện Gian lận & Sybil On-chain',
    titleEn: 'On-Chain Sybil & AML Anomaly',
    descVi: 'Mất cân bằng cực đoan (1.8% ví độc hại), đồ thị luân chuyển token phức tạp.',
    descEn: 'Extreme imbalance (1.8% illicit wallets), multi-hop token mixer graphs.',
    isTimeSeries: false,
    positiveRatePct: 1.8,
    baseNoisePct: 15,
    missingRatePct: 6,
    defaultCostMatrix: { tpValueM: 120, fpCostM: 8, fnCostM: 210 },
    features: [
      { nameVi: 'Mức độ tập trung đồ thị ví (Pagerank)', nameEn: 'Wallet Graph Centrality', baseImportance: 38 },
      { nameVi: 'Tốc độ phân tán UTXO / Gas Burst', nameEn: 'UTXO Fan-out / Gas Burst', baseImportance: 27 },
      { nameVi: 'Tương tác hợp đồng Mixer / Bridge', nameEn: 'Mixer & Bridge Hop Count', baseImportance: 19 },
      { nameVi: 'Tuổi ví & Đa dạng tài sản nắm giữ', nameEn: 'Wallet Age & Asset Entropy', baseImportance: 10 },
      { nameVi: 'Tần suất giao dịch ban đêm', nameEn: 'Off-peak Burst Cadence', baseImportance: 6 },
    ],
  },
  {
    id: 'macro_volatility',
    titleVi: 'Dự báo Biến động Vĩ mô & Crypto',
    titleEn: 'Macro & Crypto Volatility Regime',
    descVi: 'Chuỗi thời gian không dừng, rất nhạy cảm với bẫy rò rỉ tương lai (Data Leakage).',
    descEn: 'Non-stationary time series, highly vulnerable to Look-ahead Data Leakage.',
    isTimeSeries: true,
    positiveRatePct: 22.0,
    baseNoisePct: 26,
    missingRatePct: 5,
    defaultCostMatrix: { tpValueM: 28, fpCostM: 5, fnCostM: 42 },
    features: [
      { nameVi: 'Biến động Thực hiện 7 ngày (RV-7d)', nameEn: '7-Day Realized Volatility', baseImportance: 33 },
      { nameVi: 'Funding Rate & Open Interest Phái sinh', nameEn: 'Perp Funding Rate & OI', baseImportance: 28 },
      { nameVi: 'Chênh lệch Lợi suất Trái phiếu 10Y-2Y', nameEn: '10Y-2Y Treasury Spread', baseImportance: 17 },
      { nameVi: 'Dòng tiền ETF & Stablecoin Netflow', nameEn: 'ETF & Stablecoin Netflow', baseImportance: 14 },
      { nameVi: 'Chỉ số DXY & Giá Vàng thế giới', nameEn: 'DXY Index & Spot Gold', baseImportance: 8 },
    ],
  },
  {
    id: 'fin_nlp',
    titleVi: 'Phân tích Cảm xúc Tin Tài chính (NLP)',
    titleEn: 'Financial News & Earnings NLP',
    descVi: 'Văn bản nhiễu HTML/OCR, thuật ngữ tài chính chuyên ngành & câu đa nghĩa.',
    descEn: 'Noisy HTML/OCR text, domain financial jargon & nuanced sentiment.',
    isTimeSeries: true,
    positiveRatePct: 28.0,
    baseNoisePct: 24,
    missingRatePct: 11,
    defaultCostMatrix: { tpValueM: 15, fpCostM: 3, fnCostM: 22 },
    features: [
      { nameVi: 'Mật độ Thực thể Tài chính (NER)', nameEn: 'Financial Entity Density (NER)', baseImportance: 31 },
      { nameVi: 'Độ lệch Ngữ nghĩa Biên bản ĐHCĐ', nameEn: 'Earnings Call Tone Shift', baseImportance: 27 },
      { nameVi: 'Chất lượng Tokenization tiếng Việt', nameEn: 'Vietnamese Tokenization Purity', baseImportance: 20 },
      { nameVi: 'Độ phủ Từ điển Kinh tế VNEconomics', nameEn: 'VNEconomics Lexicon Coverage', baseImportance: 14 },
      { nameVi: 'Khử nhiễu HTML & Trích xuất Bảng', nameEn: 'HTML Boilerplate & Table Clean', baseImportance: 8 },
    ],
  },
];

export interface MlopsCrisisSpec {
  id: MlopsCrisisId;
  titleVi: string;
  titleEn: string;
  descVi: string;
  descEn: string;
  covariatePsiBase: number;
  conceptDecayPct: number;
  poisoningNoisePct: number;
  injectionRiskPct: number;
  costMultiplier: number;
}

export const MLOPS_CRISIS_SCENARIOS: MlopsCrisisSpec[] = [
  {
    id: 'baseline',
    titleVi: 'Phân phối Ổn định (Baseline)',
    titleEn: 'Stationary Baseline',
    descVi: 'Dữ liệu thực tế khớp phân phối huấn luyện (PSI < 0.10), chi phí GPU ổn định.',
    descEn: 'Production distribution matches training baseline (PSI < 0.10), normal GPU costs.',
    covariatePsiBase: 0.05,
    conceptDecayPct: 0,
    poisoningNoisePct: 0,
    injectionRiskPct: 1.5,
    costMultiplier: 1.0,
  },
  {
    id: 'covariate_shift',
    titleVi: 'Covariate Shift: Sốc Lãi suất & Tỷ giá',
    titleEn: 'Covariate Shift: Rate & FX Shock',
    descVi: 'Phân phối biến đầu vào (DSCR, tỷ giá) lệch mạnh (PSI > 0.25) khiến mô hình tĩnh suy giảm.',
    descEn: 'Input feature distribution shifts sharply (PSI > 0.25), degrading static models.',
    covariatePsiBase: 0.32,
    conceptDecayPct: 8.5,
    poisoningNoisePct: 3,
    injectionRiskPct: 2.0,
    costMultiplier: 1.1,
  },
  {
    id: 'concept_drift',
    titleVi: 'Concept Drift: Đứt gãy Hành vi Số',
    titleEn: 'Concept Drift: Behavioral Regime Break',
    descVi: 'Quy luật P(Y|X) thay đổi đột ngột; bắt buộc phải kích hoạt Sliding-Window Retraining.',
    descEn: 'Underlying P(Y|X) relationship breaks; requires Sliding-Window Retraining.',
    covariatePsiBase: 0.21,
    conceptDecayPct: 16.0,
    poisoningNoisePct: 4,
    injectionRiskPct: 2.5,
    costMultiplier: 1.2,
  },
  {
    id: 'data_poisoning',
    titleVi: 'Data Poisoning & Tấn công Bot 15%',
    titleEn: 'Data Poisoning & 15% Sybil Bot Attack',
    descVi: 'Kẻ gian bơm 15% nhãn giả và giao dịch ảo để đánh lừa bộ phân loại.',
    descEn: 'Adversaries inject 15% poisoned labels and Sybil traffic into the ingestion stream.',
    covariatePsiBase: 0.26,
    conceptDecayPct: 11.0,
    poisoningNoisePct: 15,
    injectionRiskPct: 4.0,
    costMultiplier: 1.15,
  },
  {
    id: 'prompt_injection',
    titleVi: 'Prompt Injection & Ảo giác Agent',
    titleEn: 'Adversarial Prompt Injection & Hallucination',
    descVi: 'Truy vấn độc hại cố tình bẻ khóa System Prompt và ép AI Agent bịa số liệu.',
    descEn: 'Malicious inputs attempt to jailbreak system instructions and force fabricated citations.',
    covariatePsiBase: 0.08,
    conceptDecayPct: 4.0,
    poisoningNoisePct: 2,
    injectionRiskPct: 18.0,
    costMultiplier: 1.25,
  },
  {
    id: 'gpu_latency_crisis',
    titleVi: 'Khủng hoảng Chi phí API & Đứt cáp (3.5x)',
    titleEn: 'GPU/API Cost Spike & Latency Crisis (3.5x)',
    descVi: 'Chi phí inference tăng vọt 3.5x; buộc phải dùng Prompt Caching & định tuyến model nhẹ.',
    descEn: 'Inference cost surges 3.5x; requires Prompt Caching and Flash model routing.',
    covariatePsiBase: 0.11,
    conceptDecayPct: 3.5,
    poisoningNoisePct: 1,
    injectionRiskPct: 2.0,
    costMultiplier: 3.5,
  },
];

// ============================================================================
// 1. DATA-CENTRIC PIPELINE & CHINCHILLA SCALING LAWS
// ============================================================================

export interface PipelineConfig {
  dataset: AiDatasetPreset;
  sampleSize: number; // 2,000 - 500,000
  imputation: ImputationMethod;
  winsorizePct: number; // 0 - 5
  labelDenoisingPct: number; // 0 - 100
  imbalance: ImbalanceMethod;
  vifPruning: boolean;
  splitStrategy: SplitStrategy;
}

export interface LearningCurvePoint {
  sampleSize: number;
  inSampleScore: number;
  outOfSampleScore: number;
}

export interface PipelineEvaluation {
  effectiveCleanRows: number;
  dataQualityScore: number;
  inSampleScore: number;
  outOfSampleScore: number;
  biasComponent: number;
  varianceComponent: number;
  leakageRiskPct: number;
  diagnosis: 'underfitting' | 'optimal' | 'overfitting' | 'leakage_trap';
  learningCurve: LearningCurvePoint[];
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function evaluateDataPipeline(cfg: PipelineConfig): PipelineEvaluation {
  const { dataset, sampleSize, imputation, winsorizePct, labelDenoisingPct, imbalance, vifPruning, splitStrategy } = cfg;

  const dropLossFactor =
    imputation === 'drop'
      ? 1 - dataset.missingRatePct / 100
      : imputation === 'median'
        ? 0.96
        : 0.99;
  const effectiveCleanRows = Math.max(400, Math.round(sampleSize * dropLossFactor));

  // Quality q in [0.35, 0.98]
  const impQuality = imputation === 'knn_mice' ? 0.14 : imputation === 'median' ? 0.08 : 0.02;
  const winsorQuality = winsorizePct > 0 ? Math.min(0.10, winsorizePct * 0.028) : 0;
  const denoiseQuality = (labelDenoisingPct / 100) * 0.24;
  const vifQuality = vifPruning ? 0.06 : 0;
  const imbalanceQuality = imbalance === 'smote' ? 0.09 : imbalance === 'class_weights' ? 0.07 : 0;

  const baseQ = 0.42 - dataset.baseNoisePct / 200;
  const q = clamp(baseQ + impQuality + winsorQuality + denoiseQuality + vifQuality + imbalanceQuality, 0.30, 0.98);
  const dataQualityScore = Math.round(q * 1000) / 10;

  // Chinchilla-inspired scaling: Error = Irreducible(q) + B / (D * q)^0.28
  const scaledD = Math.max(500, effectiveCleanRows * q);
  const irreducibleError = (1 - q) * 0.32 + 0.035;
  const varianceError = 0.85 / Math.pow(scaledD, 0.24);

  // Leakage trap: Random split on Time Series inflates In-Sample artificially while hurting real OOS!
  const hasLeakageTrap = dataset.isTimeSeries && splitStrategy === 'random';
  const leakageRiskPct = hasLeakageTrap ? 24.5 : splitStrategy === 'random' ? 6.0 : 1.2;
  const leakageOosPenalty = hasLeakageTrap ? 0.115 : 0;

  const rawOos = 1 - irreducibleError - varianceError - leakageOosPenalty;
  const outOfSampleScore = Math.round(clamp(rawOos * 100, 42, 96.5) * 10) / 10;

  const overfitGap = (hasLeakageTrap ? 14.5 : 3.2) + (sampleSize < 12_000 ? 4.8 : 1.1) - (vifPruning ? 1.2 : 0);
  const inSampleScore = Math.round(clamp(outOfSampleScore + overfitGap, outOfSampleScore, 99.4) * 10) / 10;

  let diagnosis: PipelineEvaluation['diagnosis'] = 'optimal';
  if (hasLeakageTrap) {
    diagnosis = 'leakage_trap';
  } else if (outOfSampleScore < 72 || q < 0.58) {
    diagnosis = 'underfitting';
  } else if (inSampleScore - outOfSampleScore > 8.5) {
    diagnosis = 'overfitting';
  }

  const sampleGrid = [2000, 5000, 15000, 40000, 100000, 250000, 500000];
  const learningCurve: LearningCurvePoint[] = sampleGrid.map((d) => {
    const effD = Math.max(500, d * dropLossFactor * q);
    const vErr = 0.85 / Math.pow(effD, 0.24);
    const oos = Math.round(clamp((1 - irreducibleError - vErr - leakageOosPenalty) * 100, 40, 96.5) * 10) / 10;
    const gap = (hasLeakageTrap ? 14.5 : 2.8) + (d < 15_000 ? 5.5 : 1.2);
    const ins = Math.round(clamp(oos + gap, oos, 99.4) * 10) / 10;
    return { sampleSize: d, inSampleScore: ins, outOfSampleScore: oos };
  });

  return {
    effectiveCleanRows,
    dataQualityScore,
    inSampleScore,
    outOfSampleScore,
    biasComponent: Math.round(irreducibleError * 1000) / 10,
    varianceComponent: Math.round(varianceError * 1000) / 10,
    leakageRiskPct,
    diagnosis,
    learningCurve,
  };
}

// ============================================================================
// 2. ECONOMETRIC ML, ROC/AUC & COST-SENSITIVE THRESHOLD OPTIMIZER
// ============================================================================

export interface MlEvalParams {
  dataset: AiDatasetPreset;
  pipeline: PipelineEvaluation;
  arch: MlModelArch;
  threshold: number; // 0.05 - 0.95
  regLambda: number; // 0 - 10
  imbalance: ImbalanceMethod;
  tpValueM: number;
  fpCostM: number;
  fnCostM: number;
}

export interface RocPoint {
  threshold: number;
  fpr: number;
  tpr: number;
}

export interface MlEvalResult {
  auc: number;
  accuracyPct: number;
  precisionPct: number;
  recallPct: number;
  f1Pct: number;
  mcc: number;
  tp: number;
  fp: number;
  tn: number;
  fn: number;
  expectedProfitM: number;
  optimalThreshold: number;
  optimalProfitM: number;
  accuracyParadoxWarning: boolean;
  rocCurve: RocPoint[];
  currentPoint: RocPoint;
  shapFeatures: { nameVi: string; nameEn: string; weightPct: number }[];
}

function normalCdf(z: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989423 * Math.exp((-z * z) / 2);
  const p =
    d *
    t *
    (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return z > 0 ? 1 - p : p;
}

function inverseNormalApprox(p: number): number {
  const clipped = clamp(p, 0.001, 0.999);
  const t = Math.sqrt(-2 * Math.log(clipped < 0.5 ? clipped : 1 - clipped));
  const c0 = 2.515517;
  const c1 = 0.802853;
  const c2 = 0.010328;
  const d1 = 1.432788;
  const d2 = 0.189269;
  const d3 = 0.001308;
  const z = t - (c0 + c1 * t + c2 * t * t) / (1 + d1 * t + d2 * t * t + d3 * t * t * t);
  return clipped < 0.5 ? -z : z;
}

function computeAtThreshold(params: {
  dPrime: number;
  threshold: number;
  posRate: number;
  nEval: number;
  tpValueM: number;
  fpCostM: number;
  fnCostM: number;
}) {
  const { dPrime, threshold, posRate, nEval, tpValueM, fpCostM, fnCostM } = params;
  // Map threshold tau in [0.05, 0.95] to latent decision boundary z
  const zCut = inverseNormalApprox(threshold);
  const tpr = clamp(1 - normalCdf(zCut - dPrime * 0.65), 0.01, 0.995);
  const fpr = clamp(1 - normalCdf(zCut + dPrime * 0.65), 0.002, 0.99);

  const positives = Math.round(nEval * posRate);
  const negatives = nEval - positives;
  const tp = Math.round(positives * tpr);
  const fn = positives - tp;
  const fp = Math.round(negatives * fpr);
  const tn = negatives - fp;

  const accuracy = (tp + tn) / nEval;
  const precision = tp + fp > 0 ? tp / (tp + fp) : 0;
  const recall = tp + fn > 0 ? tp / (tp + fn) : 0;
  const f1 = precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;
  const mccDenom = Math.sqrt((tp + fp) * (tp + fn) * (tn + fp) * (tn + fn));
  const mcc = mccDenom > 0 ? (tp * tn - fp * fn) / mccDenom : 0;

  const expectedProfitM = Math.round((tp * tpValueM - fp * fpCostM - fn * fnCostM) * 10) / 10;

  return {
    tpr,
    fpr,
    tp,
    fp,
    tn,
    fn,
    accuracyPct: Math.round(accuracy * 1000) / 10,
    precisionPct: Math.round(precision * 1000) / 10,
    recallPct: Math.round(recall * 1000) / 10,
    f1Pct: Math.round(f1 * 1000) / 10,
    mcc: Math.round(mcc * 1000) / 1000,
    expectedProfitM,
  };
}

export function evaluateMlEconometrics(params: MlEvalParams): MlEvalResult {
  const { dataset, pipeline, arch, threshold, regLambda, imbalance, tpValueM, fpCostM, fnCostM } = params;

  const archBonus = arch === 'transformer' ? 0.045 : arch === 'xgboost' ? 0.038 : 0.0;
  const imbalanceBoost = imbalance === 'smote' ? 0.025 : imbalance === 'class_weights' ? 0.018 : -0.02;
  const regPenalty = Math.abs(regLambda - 2.0) * 0.004;

  const auc = clamp(
    0.55 + (pipeline.outOfSampleScore - 50) * 0.0075 + archBonus + imbalanceBoost - regPenalty,
    0.58,
    0.965,
  );
  const roundedAuc = Math.round(auc * 1000) / 1000;

  // Binormal ROC separation parameter d'
  const dPrime = Math.sqrt(2) * inverseNormalApprox(auc);
  const posRate = dataset.positiveRatePct / 100;
  const nEval = 1000;

  const cur = computeAtThreshold({
    dPrime,
    threshold,
    posRate,
    nEval,
    tpValueM,
    fpCostM,
    fnCostM,
  });

  const rocCurve: RocPoint[] = [];
  let optimalThreshold = 0.5;
  let optimalProfitM = -Infinity;

  for (let i = 5; i <= 95; i += 3) {
    const tau = i / 100;
    const pt = computeAtThreshold({
      dPrime,
      threshold: tau,
      posRate,
      nEval,
      tpValueM,
      fpCostM,
      fnCostM,
    });
    rocCurve.push({ threshold: tau, fpr: pt.fpr, tpr: pt.tpr });
    if (pt.expectedProfitM > optimalProfitM) {
      optimalProfitM = pt.expectedProfitM;
      optimalThreshold = tau;
    }
  }

  // Sort ROC curve ascending by FPR for clean SVG path
  rocCurve.sort((a, b) => a.fpr - b.fpr);

  const accuracyParadoxWarning = cur.accuracyPct >= 85 && (cur.recallPct < 30 || cur.expectedProfitM < 0);

  const shapFeatures = dataset.features.map((f, idx) => {
    const archShift = arch === 'logit' ? (idx === 0 ? 3 : -1) : arch === 'xgboost' ? (idx === 1 ? 3 : 0) : 0;
    return {
      nameVi: f.nameVi,
      nameEn: f.nameEn,
      weightPct: Math.max(4, f.baseImportance + archShift),
    };
  });

  return {
    auc: roundedAuc,
    accuracyPct: cur.accuracyPct,
    precisionPct: cur.precisionPct,
    recallPct: cur.recallPct,
    f1Pct: cur.f1Pct,
    mcc: cur.mcc,
    tp: cur.tp,
    fp: cur.fp,
    tn: cur.tn,
    fn: cur.fn,
    expectedProfitM: cur.expectedProfitM,
    optimalThreshold: Math.round(optimalThreshold * 100) / 100,
    optimalProfitM: Math.round(optimalProfitM * 10) / 10,
    accuracyParadoxWarning,
    rocCurve,
    currentPoint: { threshold, fpr: cur.fpr, tpr: cur.tpr },
    shapFeatures,
  };
}

// ============================================================================
// 3. AGENTIC RAG, SKILL.MD GROUNDING & TOKENOMICS
// ============================================================================

export interface AgenticRagParams {
  attachedSkillCount: number; // 0 - 3
  chunkSize: number; // 128 - 2048
  topK: number; // 1 - 20
  hybridSearch: boolean;
  promptCaching: boolean;
  temperature: number; // 0.0 - 1.4
  modelTier: AgentModelTier;
}

export interface AgentTierBenchmark {
  tier: AgentModelTier;
  labelVi: string;
  labelEn: string;
  costPer1kUsd: number;
  factualityPct: number;
  latencyMs: number;
}

export interface AgenticRagResult {
  instructionAdherencePct: number;
  hallucinationRatePct: number;
  groundedFactualityPct: number;
  totalInputTokens: number;
  costPer1kQueriesUsd: number;
  latencyMs: number;
  lostInMiddlePenaltyPct: number;
  tierBenchmarks: AgentTierBenchmark[];
}

const TIER_RATES: Record<
  AgentModelTier,
  { inputPer1M: number; outputPer1M: number; baseFactuality: number; baseLatencyMs: number; labelVi: string; labelEn: string }
> = {
  flash: {
    inputPer1M: 0.15,
    outputPer1M: 0.60,
    baseFactuality: 81.5,
    baseLatencyMs: 650,
    labelVi: 'Flash Nhẹ (Tốc độ cao)',
    labelEn: 'Flash Lite (Low Latency)',
  },
  frontier: {
    inputPer1M: 1.75,
    outputPer1M: 7.0,
    baseFactuality: 90.0,
    baseLatencyMs: 1850,
    labelVi: 'Frontier Suy luận (Q1)',
    labelEn: 'Frontier Reasoning (Q1)',
  },
  open_weight: {
    inputPer1M: 0.25,
    outputPer1M: 0.55,
    baseFactuality: 83.0,
    baseLatencyMs: 1100,
    labelVi: 'Open-Weight Tự vận hành',
    labelEn: 'Self-Hosted Open-Weight',
  },
};

export function evaluateAgenticRag(params: AgenticRagParams): AgenticRagResult {
  const { attachedSkillCount, chunkSize, topK, hybridSearch, promptCaching, temperature, modelTier } = params;

  const skillTokens = attachedSkillCount * 650;
  const baseSystemTokens = 450;
  const systemTokens = baseSystemTokens + skillTokens;
  const ragTokens = topK * chunkSize;
  const totalInputTokens = systemTokens + ragTokens + 180; // +180 user query

  // Lost-in-the-middle penalty (Liu et al., 2023): retrieving > 8 chunks or oversized chunks dilutes attention
  const kExcess = Math.max(0, topK - 6);
  const chunkPenalty = chunkSize < 256 ? 3.5 : chunkSize > 1024 ? (chunkSize - 1024) / 256 * 1.8 : 0;
  const lostInMiddlePenaltyPct = Math.round((kExcess * 0.95 + chunkPenalty) * 10) / 10;

  const kRecallBoost = Math.min(8.5, Math.log2(topK + 1) * 3.1);
  const skillAdherenceBoost = attachedSkillCount * 4.2;
  const hybridBoost = hybridSearch ? 5.8 : 0;
  const tempHallucinationPenalty = Math.max(0, temperature - 0.3) * 11.5;

  const evalTier = (t: AgentModelTier): AgentTierBenchmark => {
    const spec = TIER_RATES[t];
    const effectiveSystemCost = promptCaching ? systemTokens * 0.25 : systemTokens;
    const billableInput = effectiveSystemCost + ragTokens + 180;
    const avgOutput = 420;
    const cost1k = ((billableInput * spec.inputPer1M + avgOutput * spec.outputPer1M) / 1_000_000) * 1000;

    const fact = clamp(
      spec.baseFactuality + kRecallBoost + hybridBoost + attachedSkillCount * 2.1 - lostInMiddlePenaltyPct - tempHallucinationPenalty,
      45,
      98.8,
    );
    const latency = Math.round(spec.baseLatencyMs + totalInputTokens * 0.08 + (hybridSearch ? 180 : 0));

    return {
      tier: t,
      labelVi: spec.labelVi,
      labelEn: spec.labelEn,
      costPer1kUsd: Math.round(cost1k * 100) / 100,
      factualityPct: Math.round(fact * 10) / 10,
      latencyMs: latency,
    };
  };

  const tierBenchmarks: AgentTierBenchmark[] = [evalTier('flash'), evalTier('open_weight'), evalTier('frontier')];
  const activeBench = tierBenchmarks.find((b) => b.tier === modelTier) || tierBenchmarks[0];

  const instructionAdherencePct = Math.round(
    clamp(70 + skillAdherenceBoost + (temperature <= 0.4 ? 6 : -temperature * 4), 50, 99.2) * 10,
  ) / 10;

  const hallucinationRatePct = Math.round(
    clamp(100 - activeBench.factualityPct + (attachedSkillCount === 0 ? 3.5 : 0), 1.0, 48.0) * 10,
  ) / 10;

  return {
    instructionAdherencePct,
    hallucinationRatePct,
    groundedFactualityPct: activeBench.factualityPct,
    totalInputTokens,
    costPer1kQueriesUsd: activeBench.costPer1kUsd,
    latencyMs: activeBench.latencyMs,
    lostInMiddlePenaltyPct,
    tierBenchmarks,
  };
}

// ============================================================================
// 4. MLOPS DRIFT STRESS-TEST & 4-EPOCH SPRINT ARENA
// ============================================================================

export interface MlopsStressParams {
  mlEval: MlEvalResult;
  ragEval: AgenticRagResult;
  crisis: MlopsCrisisSpec;
  retrainingWindow: 'static' | 'sliding_30d';
  guardrailEnabled: boolean;
}

export interface MlopsStressResult {
  psi: number;
  stressedF1Pct: number;
  stressedHallucinationPct: number;
  netAiRoiPct: number;
  status: 'healthy' | 'warning' | 'critical';
}

export function evaluateMlopsStress(params: MlopsStressParams): MlopsStressResult {
  const { mlEval, ragEval, crisis, retrainingWindow, guardrailEnabled } = params;

  const retrainMitigation = retrainingWindow === 'sliding_30d' ? 0.55 : 1.0;
  const psi = Math.round(crisis.covariatePsiBase * (retrainingWindow === 'sliding_30d' ? 0.45 : 1.0) * 1000) / 1000;

  const f1Decay = (crisis.conceptDecayPct + crisis.poisoningNoisePct * 0.6) * retrainMitigation;
  const stressedF1Pct = Math.round(clamp(mlEval.f1Pct - f1Decay, 25, 97) * 10) / 10;

  const guardrailFactor = guardrailEnabled ? 0.35 : 1.0;
  const stressedHallucinationPct =
    Math.round(clamp(ragEval.hallucinationRatePct + crisis.injectionRiskPct * guardrailFactor, 1.0, 55.0) * 10) / 10;

  // Economic ROI: Model Profit normalized minus Token/GPU operating cost
  const grossBenefitScore = Math.max(-50, mlEval.expectedProfitM / 12) + (stressedF1Pct - 65) * 1.4;
  const apiCostBurden = ragEval.costPer1kQueriesUsd * crisis.costMultiplier * 2.2 + (retrainingWindow === 'sliding_30d' ? 6 : 0);
  const netAiRoiPct = Math.round((grossBenefitScore - apiCostBurden) * 10) / 10;

  let status: MlopsStressResult['status'] = 'healthy';
  if (psi >= 0.25 || stressedHallucinationPct >= 10 || netAiRoiPct <= 0 || stressedF1Pct < 72) {
    status = 'critical';
  } else if (psi >= 0.15 || stressedHallucinationPct >= 6 || stressedF1Pct < 82) {
    status = 'warning';
  }

  return {
    psi,
    stressedF1Pct,
    stressedHallucinationPct,
    netAiRoiPct,
    status,
  };
}

export interface EpochSprintStep {
  epoch: number;
  psi: number;
  f1Pct: number;
  hallucinationPct: number;
  netRoiPct: number;
}

export interface AiSprintResult {
  epochs: EpochSprintStep[];
  avgF1Pct: number;
  avgHallucinationPct: number;
  avgNetRoiPct: number;
  passedBenchmark: boolean;
}

export function runFourEpochAiSprint(params: MlopsStressParams): AiSprintResult {
  const base = evaluateMlopsStress(params);
  const driftPerEpoch = params.retrainingWindow === 'sliding_30d' ? 0.012 : 0.045;
  const f1DecayPerEpoch = params.retrainingWindow === 'sliding_30d' ? 0.4 : 2.3;

  const epochs: EpochSprintStep[] = [1, 2, 3, 4].map((ep) => {
    const psi = Math.round((base.psi + (ep - 1) * driftPerEpoch) * 1000) / 1000;
    const f1Pct = Math.round(clamp(base.stressedF1Pct - (ep - 1) * f1DecayPerEpoch, 20, 97) * 10) / 10;
    const hallucinationPct =
      Math.round(clamp(base.stressedHallucinationPct + (ep - 1) * (params.guardrailEnabled ? 0.25 : 1.1), 1, 60) * 10) / 10;
    const netRoiPct = Math.round((base.netAiRoiPct - (ep - 1) * (params.retrainingWindow === 'sliding_30d' ? 0.8 : 4.2)) * 10) / 10;
    return { epoch: ep, psi, f1Pct, hallucinationPct, netRoiPct };
  });

  const avgF1Pct = Math.round((epochs.reduce((s, e) => s + e.f1Pct, 0) / 4) * 10) / 10;
  const avgHallucinationPct = Math.round((epochs.reduce((s, e) => s + e.hallucinationPct, 0) / 4) * 10) / 10;
  const avgNetRoiPct = Math.round((epochs.reduce((s, e) => s + e.netRoiPct, 0) / 4) * 10) / 10;

  const passedBenchmark = avgF1Pct >= 82 && avgHallucinationPct < 8 && avgNetRoiPct > 0;
  return { epochs, avgF1Pct, avgHallucinationPct, avgNetRoiPct, passedBenchmark };
}

// ============================================================================
// 5. LOCAL CLIENT-SIDE CSV PROFILER (ZERO SERVER UPLOAD)
// ============================================================================

export interface CsvProfileSummary {
  rowCount: number;
  colCount: number;
  missingCells: number;
  missingRatePct: number;
  columns: string[];
}

export function analyzeCsvText(csvText: string): CsvProfileSummary | null {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return null;

  const headers = lines[0].split(',').map((h) => h.trim().replace(/^"|"$/g, ''));
  const colCount = headers.length;
  if (colCount === 0) return null;

  const dataLines = lines.slice(1, 501);
  let missingCells = 0;
  for (const line of dataLines) {
    const cells = line.split(',');
    for (let c = 0; c < colCount; c++) {
      const val = (cells[c] ?? '').trim();
      if (!val || val.toLowerCase() === 'null' || val.toLowerCase() === 'na' || val.toLowerCase() === 'nan') {
        missingCells += 1;
      }
    }
  }
  const totalCells = dataLines.length * colCount;
  const missingRatePct = totalCells > 0 ? Math.round((missingCells / totalCells) * 1000) / 10 : 0;

  return {
    rowCount: dataLines.length,
    colCount,
    missingCells,
    missingRatePct,
    columns: headers.slice(0, 8),
  };
}
