/**
 * Mô hình Toán – Kinh tế học thuần (không React, chạy được trực tiếp trong Node test)
 * cho Phòng Mô phỏng Quyết định Nghỉ hưu Tối ưu theo Luật BHXH 41/2024/QH15 & Luật Việc làm 74/2025/QH15.
 * Mọi giá trị tiền tệ tính bằng VND theo giá thực hiện tại (2027), trừ khi ghi chú khác.
 */
import {
  ANNUAL_BHYT_VALUE,
  BHXH_CAP_2027,
  DEFAULT_FUND_MONTHLY_RATE,
  FUNERAL_GRANT,
  lookupStatutoryRetirement,
  PENSION_FUND_RATES,
  REFERENCE_LEVEL_2027,
  REGION_MIN_WAGE_2027,
  RURAL_POVERTY_LINE,
  SIM_CURRENT_MONTH,
  SIM_CURRENT_YEAR,
  SOCIAL_PENSION_MONTHLY,
  VOLUNTARY_SUBSIDY_RATE,
  type Sex,
  type StatutoryRetirementResult,
  type SubsidyGroup,
  type Tri,
  type WageRegion,
  type WorkCondition,
} from './retirementLegalData.ts';

export type SectorType = 'private' | 'public' | 'household_declared' | 'household_lump' | 'voluntary';
export type DisabilityLevel = 'none' | '61_80' | '81_plus';
export type OptimizeObjective = 'npv_ss' | 'utility' | 'npv_total';

export interface RetirementSimInput {
  sex: Sex;
  birthYear: number;
  birthMonth: number;
  /** Năm bắt đầu tham gia BHXH (quyết định quyền rút 1 lần mốc 01/07/2025 & số năm cuối khu vực Nhà nước). */
  startYear: number;
  /** Tham gia BHXH trước ngày 01/07/2025 (Điều 70 khoản 1 điểm đ & Điều 141 khoản 11 Luật BHXH). */
  joinedBeforeJuly2025: boolean;
  /** Tham gia BHXH tự nguyện trước 01/01/2021 và có >= 20 năm tự nguyện (Điều 13 NĐ 159/2025). */
  pre2021Voluntary20y: boolean;
  sector: SectorType;
  region: WageRegion;
  workCondition: WorkCondition;
  disability: DisabilityLevel;
  /** Số tháng BHXH bắt buộc đã đóng tính đến hiện tại. */
  paidCompulsoryMonths: number;
  /** Số tháng BHXH tự nguyện đã đóng tính đến hiện tại. */
  paidVoluntaryMonths: number;
  /** Số tháng đóng BHTN chưa hưởng tính đến hiện tại. */
  paidUiMonths: number;
  /** Mức bình quân tiền lương/thu nhập đã đóng BHXH tính đến hiện tại (đã trượt giá CPI, VND/tháng). */
  currentMbq: number;
  /** Tiền lương thực tế hiện tại (Gross, VND/tháng) — để tính lương Net và BHTN 6 tháng cuối. */
  currentGrossWage: number;
  /** Mức lương làm căn cứ đóng BHXH hiện tại (VND/tháng, trần 50,6 tr). */
  currentInsuredWage: number;
  /** Tốc độ tăng lương thực mỗi năm trong các năm đi làm tiếp theo (%/năm). */
  realWageGrowthPct: number;
  /** Nếu nghỉ việc sớm: có định đóng nối BHXH tự nguyện không, và ở mức thu nhập nào (VND/tháng). */
  voluntaryContinueIncome: number;
  subsidyGroup: SubsidyGroup;
  /** Lãi suất chiết khấu / lợi suất đầu tư thực kỳ vọng (%/năm). */
  discountRatePct: number;
  /** Tuổi thọ kỳ vọng (65–95 tuổi). */
  lifeExpectancy: number;
  /** Giá trị thời gian tự do / mức áp lực công việc (triệu đồng/tháng — dùng cho hàm hữu dụng). */
  leisureValueMonthly: number;
  /** Lãi suất đầu tư quỹ BHXH bình quân tháng năm trước (r_q, mặc định 0,35%/tháng). */
  fundMonthlyRate: number;
  /** Tiêu chuẩn tối ưu hóa chính. */
  objective: OptimizeObjective;
}

/* ─────────────── 1. Các công thức pháp lý chuẩn xác ─────────────── */

/**
 * Khoản 6 Điều 5 Luật BHXH 41/2024:
 * Khi tính mức hưởng: 01–06 tháng lẻ tính 0,5 năm; 07–11 tháng lẻ tính 01 năm.
 */
export function roundBenefitYears(totalMonths: number): number {
  const m = Math.max(0, Math.round(totalMonths));
  const fullYears = Math.floor(m / 12);
  const rem = m % 12;
  if (rem === 0) return fullYears;
  if (rem <= 6) return fullYears + 0.5;
  return fullYears + 1;
}

/**
 * Điều 66 & Điều 99 Luật BHXH 41/2024:
 * Tỷ lệ hưởng lương hưu hằng tháng (0 khi chưa đủ 180 tháng = 15 năm).
 * Khoản 3 Điều 66: Nghỉ hưu trước tuổi do suy giảm KNLĐ trừ 2%/năm; <6 tháng trừ 0%; 6–11 tháng trừ 1%.
 */
export function computePensionRate(
  totalMonths: number,
  sex: Sex,
  earlyMonthsForPenalty = 0,
): { rawRate: number; penalty: number; finalRate: number; roundedYears: number } {
  if (totalMonths < 180) {
    return { rawRate: 0, penalty: 0, finalRate: 0, roundedYears: roundBenefitYears(totalMonths) };
  }
  const y = roundBenefitYears(totalMonths);
  let rawRate: number;
  if (sex === 'f') {
    rawRate = Math.min(0.75, 0.45 + 0.02 * (y - 15));
  } else {
    // Nam: 15 đến dưới 20 năm -> 40% + 1%*(y - 15); từ đủ 20 năm -> 45% + 2%*(y - 20)
    if (totalMonths < 240) {
      rawRate = 0.4 + 0.01 * (y - 15);
    } else {
      rawRate = Math.min(0.75, 0.45 + 0.02 * (y - 20));
    }
  }

  let penalty = 0;
  if (earlyMonthsForPenalty > 0) {
    const fullEarlyYears = Math.floor(earlyMonthsForPenalty / 12);
    const remEarlyMonths = earlyMonthsForPenalty % 12;
    penalty = fullEarlyYears * 0.02 + (remEarlyMonths >= 6 ? 0.01 : 0);
  }
  const finalRate = Math.max(0, rawRate - penalty);
  return { rawRate, penalty, finalRate, roundedYears: y };
}

/** Số năm cuối dùng tính M_bq cho khu vực Nhà nước theo Khoản 1 Điều 72 Luật BHXH 41/2024. */
export function publicSectorAveragingYears(startYear: number): number | null {
  if (startYear < 1995) return 5;
  if (startYear <= 2000) return 6;
  if (startYear <= 2006) return 8;
  if (startYear <= 2015) return 10;
  if (startYear <= 2019) return 15;
  if (startYear <= 2024) return 20;
  return null; // Từ 01/01/2025 trở đi: tính toàn bộ thời gian đóng
}

/**
 * Khoản 2 Điều 68 & Điều 100 Luật BHXH 41/2024:
 * Trợ cấp 1 lần khi nghỉ hưu cho số năm đóng vượt trần 75% (Nam > 35 năm, Nữ > 30 năm).
 * - Mỗi năm vượt đến tuổi nghỉ hưu: 0,5 × M_bq.
 * - Mỗi năm vượt kể từ sau thời điểm đủ tuổi nghỉ hưu (khi đã đủ ĐK hưởng hưu mà tiếp tục đóng): 2,0 × M_bq.
 */
export function computeOneTimeRetirementBonus(
  totalMonthsAtRetire: number,
  monthsAfterStatutoryAge: number,
  sex: Sex,
  mbq: number,
): { excessBeforeYears: number; excessAfterYears: number; bonus: number } {
  const capYears = sex === 'm' ? 35 : 30;
  const totalRounded = roundBenefitYears(totalMonthsAtRetire);
  if (totalRounded <= capYears) {
    return { excessBeforeYears: 0, excessAfterYears: 0, bonus: 0 };
  }
  const totalExcess = totalRounded - capYears;
  const afterYears = Math.min(totalExcess, Math.max(0, roundBenefitYears(monthsAfterStatutoryAge)));
  const beforeYears = Math.max(0, totalExcess - afterYears);
  const bonus = (beforeYears * 0.5 + afterYears * 2.0) * mbq;
  return { excessBeforeYears: beforeYears, excessAfterYears: afterYears, bonus };
}

/**
 * Điều 6 Nghị định 159/2025/NĐ-CP:
 * Công thức đóng 1 lần cho nhiều năm về sau (n = 2..5 năm), chiết khấu theo lãi suất quỹ r_q.
 */
export function computeVoluntaryPrepay(
  monthlyIncome: number,
  years: number,
  rq = DEFAULT_FUND_MONTHLY_RATE,
  subsidyMonthly = 0,
): number {
  const n = Math.min(5, Math.max(1, Math.round(years)));
  const months = n * 12;
  let total = 0;
  for (let i = 1; i <= months; i++) {
    total += (monthlyIncome * PENSION_FUND_RATES.total) / Math.pow(1 + rq, i - 1);
  }
  return Math.max(0, total - subsidyMonthly * months);
}

/**
 * Điều 7 & Khoản 3 Điều 10 Nghị định 159/2025/NĐ-CP:
 * Đóng 1 lần cho thời gian còn thiếu (t = 1..60 tháng) khi đã đủ tuổi nghỉ hưu để lĩnh lương hưu ngay.
 * Chịu lãi gộp (1 + r_q)^i nhưng khi tính M_bq thì hệ số điều chỉnh = 1.
 */
export function computeVoluntaryBuyIn(
  monthlyIncome: number,
  missingMonths: number,
  rq = DEFAULT_FUND_MONTHLY_RATE,
): number {
  const t = Math.min(60, Math.max(0, Math.round(missingMonths)));
  let total = 0;
  for (let i = 1; i <= t; i++) {
    total += monthlyIncome * PENSION_FUND_RATES.total * Math.pow(1 + rq, i);
  }
  return total;
}

/**
 * Điều 5 & Điều 9 Nghị định 159/2025/NĐ-CP:
 * Tiền NSNN hỗ trợ đóng BHXH tự nguyện mỗi tháng (tối đa 120 tháng).
 */
export function monthlyStateSubsidy(group: SubsidyGroup): number {
  return PENSION_FUND_RATES.total * RURAL_POVERTY_LINE * VOLUNTARY_SUBSIDY_RATE[group];
}

/**
 * Điều 23–24 Nghị định 158/2025, Điều 14 Nghị định 159/2025 & Điều 3 Nghị định 176/2025:
 * Chế độ trợ cấp hằng tháng cho người đủ tuổi nghỉ hưu nhưng chưa đủ 15 năm đóng BHXH và chưa đủ tuổi hưu trí xã hội (75 tuổi; 70 tuổi hộ nghèo/cận nghèo).
 */
export function computeUnder15MonthlyAllowance(
  mbq: number,
  totalMonths: number,
  monthsToSocialPension: number,
  socialPensionFloor = SOCIAL_PENSION_MONTHLY,
): {
  baseMonths: number;
  payoutMonths: number;
  monthlyAllowance: number;
  topUpOneTimeToReach75: number;
  totalCashBefore75: number;
} {
  const nYears = roundBenefitYears(totalMonths);
  const rawFund = mbq * 2 * nYears;
  const baseMonths = Math.ceil(rawFund / socialPensionFloor);
  const tDt = Math.max(1, Math.round(monthsToSocialPension));

  if (baseMonths <= tDt) {
    return {
      baseMonths,
      payoutMonths: baseMonths,
      monthlyAllowance: socialPensionFloor,
      topUpOneTimeToReach75: (tDt - baseMonths) * socialPensionFloor,
      totalCashBefore75: baseMonths * socialPensionFloor,
    };
  }

  const higherMonthly = socialPensionFloor + ((baseMonths - tDt) * socialPensionFloor) / tDt;
  return {
    baseMonths,
    payoutMonths: tDt,
    monthlyAllowance: higherMonthly,
    topUpOneTimeToReach75: 0,
    totalCashBefore75: higherMonthly * tDt,
  };
}

/**
 * Khoản 4 Điều 11 Nghị định 159/2025/NĐ-CP:
 * Tìm ngưỡng thu nhập đóng nối BHXH tự nguyện tối thiểu (TN*) để không bị rơi vào "Bẫy pha loãng M_bq"
 * (làm tổng lương hưu hằng tháng bị giảm dù số năm đóng tăng).
 */
export function computeDilutionBreakEvenIncome(
  mbqBB: number,
  monthsBB: number,
  addMonthsTN: number,
  sex: Sex,
): number | null {
  if (monthsBB < 180 || addMonthsTN <= 0) return null;
  const rOld = computePensionRate(monthsBB, sex).rawRate;
  const rNew = computePensionRate(monthsBB + addMonthsTN, sex).rawRate;
  if (rNew <= rOld) return Infinity; // Đã chạm trần 75%, mọi mức đóng thấp hơn M_bq đều pha loãng!
  const yBB = monthsBB / 12;
  const dy = addMonthsTN / 12;
  const tnStar = mbqBB * ((rOld / rNew) * ((yBB + dy) / dy) - yBB / dy);
  return Math.max(0, tnStar);
}

/**
 * Điều 70, 102 Luật BHXH 41/2024 & Điều 9 Nghị định 159/2025:
 * Mức hưởng BHXH 1 lần (trừ lại phần NSNN hỗ trợ BHXH tự nguyện M).
 */
export function computeLumpSumWithdrawal(
  mbq: number,
  monthsBefore2014: number,
  monthsFrom2014: number,
  subsidizedVoluntaryMonths: number,
  subsidyGroup: SubsidyGroup,
): { gross: number; subsidyClawback: number; net: number } {
  const yPre = Math.floor(Math.max(0, monthsBefore2014) / 12);
  const remPre = Math.max(0, monthsBefore2014) % 12;
  // Tháng lẻ trước 2014 chuyển sang giai đoạn từ 2014 trở đi (Khoản 3 Điều 70)
  const yPost = roundBenefitYears(Math.max(0, monthsFrom2014) + remPre);
  const gross = (yPre * 1.5 + yPost * 2.0) * mbq;
  const clawbackMonths = Math.min(120, Math.max(0, subsidizedVoluntaryMonths));
  const subsidyClawback = clawbackMonths * monthlyStateSubsidy(subsidyGroup);
  return { gross, subsidyClawback, net: Math.max(0, gross - subsidyClawback) };
}

/**
 * Luật Việc làm 74/2025/QH15 (Điều 31, 38, 39, 41) & NĐ 28/2015, NĐ 61/2020:
 * Tính quyền lợi Cầu nối Trợ cấp thất nghiệp (TCTN) khi chấm dứt HĐLĐ trước tuổi đủ điều kiện hưởng lương hưu.
 */
export function computeUnemploymentBridge(params: {
  sector: SectorType;
  region: WageRegion;
  stopAgeMonths: number;
  eligiblePensionAgeMonths: number;
  claimPensionAgeMonths: number;
  totalUiMonthsAtStop: number;
  last6mUiWage: number;
  hasEnoughPensionYearsAtStop: boolean;
}): {
  eligible: boolean;
  reasonBlocked?: Tri;
  entitledMonths: number;
  actualMonthsCollected: number;
  monthlyBenefit: number;
  totalCash: number;
  bhytValue: number;
} {
  const {
    sector,
    region,
    stopAgeMonths,
    eligiblePensionAgeMonths,
    claimPensionAgeMonths,
    totalUiMonthsAtStop,
    last6mUiWage,
    hasEnoughPensionYearsAtStop,
  } = params;

  // Chỉ người làm công ăn lương (tư nhân / viên chức HĐLV) tham gia BHTN
  if (sector !== 'private' && sector !== 'public') {
    return {
      eligible: false,
      reasonBlocked: {
        vi: 'Không thuộc đối tượng tham gia BHTN (chủ hộ kinh doanh / BHXH tự nguyện)',
        en: 'Not covered by Unemployment Insurance (household business / voluntary)',
        zh: '不属于失业保险参保对象（个体户/自愿社保）',
      },
      entitledMonths: 0,
      actualMonthsCollected: 0,
      monthlyBenefit: 0,
      totalCash: 0,
      bhytValue: 0,
    };
  }

  // Điểm a Khoản 1 Điều 38 Luật Việc làm 74/2025/QH15:
  // Chặn hoàn toàn nếu nghỉ việc khi đã ĐỦ ĐIỀU KIỆN HƯỞNG LƯƠNG HƯU!
  if (hasEnoughPensionYearsAtStop && stopAgeMonths >= eligiblePensionAgeMonths) {
    return {
      eligible: false,
      reasonBlocked: {
        vi: 'Bị chặn bởi Điểm a Khoản 1 Điều 38 Luật Việc làm 74/2025/QH15: nghỉ việc khi đã đủ điều kiện hưởng lương hưu',
        en: 'Blocked by Art. 38.1a Employment Law 74/2025: quitting when already eligible for pension',
        zh: '根据《2025 就业法》第 38 条 1a 款被拦截：离职时已满足领取养老金条件',
      },
      entitledMonths: 0,
      actualMonthsCollected: 0,
      monthlyBenefit: 0,
      totalCash: 0,
      bhytValue: 0,
    };
  }

  if (totalUiMonthsAtStop < 12) {
    return {
      eligible: false,
      entitledMonths: 0,
      actualMonthsCollected: 0,
      monthlyBenefit: 0,
      totalCash: 0,
      bhytValue: 0,
    };
  }

  // Khoản 2 Điều 39 Luật Việc làm 74/2025: 12–36 tháng -> 3 tháng; mỗi 12 tháng thêm -> +1 tháng; tối đa 12 tháng
  const entitledMonths = Math.min(12, 3 + Math.max(0, Math.floor((totalUiMonthsAtStop - 36) / 12)));
  // Khoản 1 Điều 39: 60% bình quân 6 tháng cuối, trần thống nhất 5× lương tối thiểu vùng
  const cap = 5 * REGION_MIN_WAGE_2027[region];
  const monthlyBenefit = Math.min(0.6 * Math.min(last6mUiWage, 20 * REGION_MIN_WAGE_2027[region]), cap);

  // Khoản 3 Điều 39: chờ 10 ngày làm việc (~0,5 tháng); Điểm c K4 Điều 41: chấm dứt khi bắt đầu hưởng lương hưu hằng tháng
  const gapMonthsBeforePension = Math.max(0, claimPensionAgeMonths - stopAgeMonths - 0.5);
  const actualMonthsCollected = Math.max(0, Math.min(entitledMonths, Math.floor(gapMonthsBeforePension + 0.5)));
  const totalCash = actualMonthsCollected * monthlyBenefit;
  const bhytValue = (actualMonthsCollected / 12) * ANNUAL_BHYT_VALUE;

  return {
    eligible: actualMonthsCollected > 0,
    entitledMonths,
    actualMonthsCollected,
    monthlyBenefit,
    totalCash,
    bhytValue,
  };
}

/* ─────────────── 2. Động cơ Đánh giá & Tối ưu hóa Toàn trục Tuổi ─────────────── */

export type StrategyId =
  | 'preserve_and_ui_bridge'
  | 'early_disability_now'
  | 'ontime_claim'
  | 'post_retire_claim_and_work'
  | 'post_retire_keep_paying_2x'
  | 'buyin_to_15y'
  | 'under15_monthly_allowance'
  | 'lump_sum_withdraw'
  | 'voluntary_continue';

export interface StrategyEval {
  strategyId: StrategyId;
  label: Tri;
  stopAgeMonths: number;
  claimAgeMonths: number;
  totalContributionMonths: number;
  mbqFinal: number;
  pensionRate: number;
  penaltyRate: number;
  monthlyPension: number;
  oneTimeRetirementBonus: number;
  uiBridgeCash: number;
  uiBridgeMonths: number;
  lumpSumCash: number;
  buyInCost: number;
  under15MonthlyAllowance: number;
  /** NPV thuần của hệ thống BHXH + BHTN + BHYT + Tử tuất trừ tiền tự đóng (VND). */
  npvSocialSecurity: number;
  /** NPV tổng tài chính (gồm cả lương đi làm Net thực nhận từ nay đến tuổi nghỉ). */
  npvTotal: number;
  /** Điểm hữu dụng vòng đời (quy đổi VND: npvTotal + NPV giá trị thời gian tự do từ tuổi nghỉ đến tuổi thọ). */
  utilityScore: number;
  /** Lũy kế tiền mặt thực nhận (không chiết khấu hoặc theo giá thực) tại từng tuổi 50..95. */
  cumulativeByAge: Array<{ age: number; cumulative: number }>;
  legalNotes: Tri[];
}

export interface AgeCurvePoint {
  ageYears: number;
  ageMonths: number;
  bestStrategyId: StrategyId;
  npvSocialSecurity: number;
  npvTotal: number;
  utilityScore: number;
  monthlyPension: number;
  uiBridgeCash: number;
  milestoneTag?: string;
}

export interface LegalKinkAlert {
  id: string;
  severity: 'opportunity' | 'warning' | 'danger';
  title: Tri;
  detail: Tri;
  legalRef: string;
}

export interface RetirementOptimizationResult {
  statutory: StatutoryRetirementResult;
  currentAgeMonths: number;
  optimalByObjective: StrategyEval;
  optimalByNpvSS: StrategyEval;
  optimalByUtility: StrategyEval;
  /** 4 phương án đại diện để so sánh trực tiếp trên Biểu đồ Hòa vốn Tuổi thọ. */
  comparedStrategies: StrategyEval[];
  /** Tuổi hòa vốn giữa phương án Bảo lưu/Đúng tuổi vs. Phương án Nhận sớm/Rút 1 lần (nếu có giao cắt). */
  breakEvenAge: number | null;
  breakEvenPairLabel: Tri | null;
  /** Đường cong tối ưu hóa quét theo tuổi dừng làm việc. */
  ageCurve: AgeCurvePoint[];
  /** Ngưỡng thu nhập đóng nối BHXH tự nguyện tối thiểu để tránh Bẫy pha loãng M_bq. */
  dilutionBreakEvenIncome: number | null;
  /** Danh sách cảnh báo điểm gãy pháp lý tự động. */
  alerts: LegalKinkAlert[];
}

/** Ước tính nhanh lương Net hằng tháng từ Gross (dựa trên thuế TNCN 2026–2027 trong VNEconomics). */
function approxMonthlyNet(gross: number, insuredWage: number, exemptInsurance: boolean): number {
  const ins = exemptInsurance
    ? 0
    : Math.min(insuredWage, BHXH_CAP_2027) * (PENSION_FUND_RATES.employee + PENSION_FUND_RATES.hiEmployee) +
      Math.min(gross, 20 * REGION_MIN_WAGE_2027[1]) * PENSION_FUND_RATES.uiEmployee;
  const taxable = Math.max(0, gross - ins - 15_500_000);
  let pit = 0;
  let rem = taxable;
  const brackets: Array<[number, number]> = [
    [10e6, 0.05],
    [20e6, 0.1],
    [30e6, 0.2],
    [40e6, 0.3],
    [Infinity, 0.35],
  ];
  for (const [width, rate] of brackets) {
    if (rem <= 0) break;
    const slice = Math.min(rem, width);
    pit += slice * rate;
    rem -= slice;
  }
  return Math.max(0, gross - ins - pit);
}

/** Tính M_bq dự phóng sau khi đóng thêm `addMonths` với mức lương đóng khởi điểm `startWage` tăng `growthPct`%/năm. */
function projectMbq(
  input: RetirementSimInput,
  addCompulsoryMonths: number,
  addVoluntaryMonths: number,
  voluntaryIncome: number,
): number {
  const baseMonths = input.paidCompulsoryMonths + input.paidVoluntaryMonths;
  const g = input.realWageGrowthPct / 100;

  // Tổng quỹ lương đóng mới của giai đoạn làm tiếp (bắt buộc)
  let newCompSum = 0;
  for (let m = 0; m < addCompulsoryMonths; m++) {
    const w = Math.min(BHXH_CAP_2027, input.currentInsuredWage * Math.pow(1 + g, m / 12));
    newCompSum += w;
  }
  const newVolSum = Math.min(BHXH_CAP_2027, voluntaryIncome) * addVoluntaryMonths;

  const totalMonths = Math.max(1, baseMonths + addCompulsoryMonths + addVoluntaryMonths);
  const fullAvg = (input.currentMbq * baseMonths + newCompSum + newVolSum) / totalMonths;

  // Khu vực Nhà nước (Khoản 1 Điều 72 Luật BHXH + Khoản 2c Điều 15 NĐ 158/2025: bảo vệ chống tụt lương)
  if (input.sector === 'public' && addVoluntaryMonths === 0) {
    const avgYears = publicSectorAveragingYears(input.startYear);
    if (avgYears !== null) {
      const windowMonths = avgYears * 12;
      if (addCompulsoryMonths >= windowMonths) {
        let lastWindowSum = 0;
        for (let m = addCompulsoryMonths - windowMonths; m < addCompulsoryMonths; m++) {
          lastWindowSum += Math.min(BHXH_CAP_2027, input.currentInsuredWage * Math.pow(1 + g, m / 12));
        }
        const finalWindowAvg = lastWindowSum / windowMonths;
        // Điểm c Khoản 2 Điều 15 NĐ 158/2025: nếu bình quân các năm cuối thấp hơn toàn quá trình thì lấy toàn quá trình!
        return Math.max(finalWindowAvg, fullAvg);
      }
      const oldPart = Math.min(baseMonths, windowMonths - addCompulsoryMonths);
      const denom = Math.max(1, oldPart + addCompulsoryMonths);
      const finalWindowAvg = (input.currentMbq * oldPart + newCompSum) / denom;
      return Math.max(finalWindowAvg, fullAvg);
    }
  }

  return fullAvg;
}

/**
 * Đánh giá chi tiết 1 chiến lược cụ thể tại tuổi dừng làm việc `stopAgeMonths` và tuổi lĩnh hưu `claimAgeMonths`.
 */
function buildStrategyEval(
  input: RetirementSimInput,
  statutory: StatutoryRetirementResult,
  currentAgeMonths: number,
  opts: {
    strategyId: StrategyId;
    label: Tri;
    stopAgeMonths: number;
    claimAgeMonths: number;
    continueVoluntaryToStatutory?: boolean;
    postRetireKeepPayingBHXH?: boolean;
    doBuyInTo15?: boolean;
    doUnder15Monthly?: boolean;
    doLumpSum?: boolean;
  },
): StrategyEval {
  const r = input.discountRatePct / 100;
  const df = (monthsFromNow: number) => 1 / Math.pow(1 + r, Math.max(0, monthsFromNow) / 12);
  const endAgeMonths = Math.max(opts.claimAgeMonths + 12, Math.round(input.lifeExpectancy * 12));

  const workMonthsFromNow = Math.max(0, opts.stopAgeMonths - currentAgeMonths);
  const isCompulsorySector = input.sector !== 'voluntary';
  const g = input.realWageGrowthPct / 100;

  // 1. Xác định số tháng đóng BHXH trong thời gian đi làm từ nay đến stopAgeMonths
  let addCompMonths = 0;
  let addVolMonths = 0;
  let personalContribPV = 0;
  let netWagePV = 0;

  const isPostRetireWorkExempt =
    opts.strategyId === 'post_retire_claim_and_work' && opts.stopAgeMonths > statutory.ageMonths;

  for (let m = 0; m < workMonthsFromNow; m++) {
    const ageM = currentAgeMonths + m;
    const grossM = input.currentGrossWage * Math.pow(1 + g, m / 12);
    const insuredM = Math.min(BHXH_CAP_2027, input.currentInsuredWage * Math.pow(1 + g, m / 12));
    const disc = df(m);

    const isAfterStat = ageM >= statutory.ageMonths;
    const alreadyEligiblePension =
      isAfterStat &&
      input.paidCompulsoryMonths + input.paidVoluntaryMonths + addCompMonths + addVolMonths >= 180;

    if (isPostRetireWorkExempt && alreadyEligiblePension) {
      // Đang hưởng lương hưu + đi làm lại: miễn đóng BHXH/BHYT/BHTN & NSDLĐ trả thêm khoản bảo hiểm vào lương (Đ149 BLLĐ)
      const employerBonus = insuredM * (PENSION_FUND_RATES.employer + 0.03);
      netWagePV += approxMonthlyNet(grossM + employerBonus, insuredM, true) * disc;
    } else if (isCompulsorySector) {
      addCompMonths += 1;
      // Chi phí đóng BHXH phần cá nhân tự trả: 8% (làm thuê) hoặc 22% (chủ hộ KD)
      const selfRate =
        input.sector === 'household_declared' || input.sector === 'household_lump'
          ? PENSION_FUND_RATES.total
          : PENSION_FUND_RATES.employee;
      personalContribPV += insuredM * selfRate * disc;
      // Miễn đóng 1% BHTN khi đủ ĐK hưởng lương hưu (Khoản 2 Điều 31 Luật Việc làm 74/2025)
      const netM = approxMonthlyNet(grossM, insuredM, false) + (alreadyEligiblePension ? grossM * 0.01 : 0);
      netWagePV += netM * disc;
    } else {
      addVolMonths += 1;
      const subM = input.paidVoluntaryMonths + addVolMonths <= 120 ? monthlyStateSubsidy(input.subsidyGroup) : 0;
      const outM = Math.max(0, insuredM * PENSION_FUND_RATES.total - subM);
      personalContribPV += outM * disc;
      netWagePV += Math.max(0, grossM - outM) * disc;
    }
  }

  // 2. Nếu đóng nối BHXH tự nguyện từ stopAgeMonths đến statutory.ageMonths
  let voluntaryContinueMonths = 0;
  if (opts.continueVoluntaryToStatutory && opts.stopAgeMonths < statutory.ageMonths) {
    voluntaryContinueMonths = statutory.ageMonths - opts.stopAgeMonths;
    const tn = Math.min(BHXH_CAP_2027, Math.max(RURAL_POVERTY_LINE, input.voluntaryContinueIncome));
    for (let m = 0; m < voluntaryContinueMonths; m++) {
      const subM = input.paidVoluntaryMonths + addVolMonths + m < 120 ? monthlyStateSubsidy(input.subsidyGroup) : 0;
      const outM = Math.max(0, tn * PENSION_FUND_RATES.total - subM);
      personalContribPV += outM * df(workMonthsFromNow + m);
    }
    addVolMonths += voluntaryContinueMonths;
  }

  let totalCompMonths = input.paidCompulsoryMonths + addCompMonths;
  let totalVolMonths = input.paidVoluntaryMonths + addVolMonths;
  let totalMonths = totalCompMonths + totalVolMonths;

  // 3. Nếu đóng bù 1 lần cho đủ 15 năm (Điều 7 NĐ 159/2025 — tối đa thiếu 60 tháng)
  let buyInCost = 0;
  let buyInMonths = 0;
  if (opts.doBuyInTo15 && totalMonths >= 120 && totalMonths < 180) {
    buyInMonths = 180 - totalMonths;
    const buyInIncome = Math.min(BHXH_CAP_2027, Math.max(RURAL_POVERTY_LINE, input.currentMbq));
    buyInCost = computeVoluntaryBuyIn(buyInIncome, buyInMonths, input.fundMonthlyRate);
    personalContribPV += buyInCost * df(Math.max(0, opts.claimAgeMonths - currentAgeMonths));
    totalVolMonths += buyInMonths;
    totalMonths = 180;
  }

  // 4. Tính M_bq cuối cùng
  const mbqFinal = projectMbq(
    input,
    addCompMonths,
    addVolMonths,
    opts.continueVoluntaryToStatutory ? input.voluntaryContinueIncome : input.currentInsuredWage,
  );

  // 5. Tính Cầu nối BHTN (Luật Việc làm 74/2025/QH15)
  const last6mWage = input.currentGrossWage * Math.pow(1 + g, Math.max(0, workMonthsFromNow - 3) / 12);
  const uiBridge = computeUnemploymentBridge({
    sector: input.sector,
    region: input.region,
    stopAgeMonths: opts.stopAgeMonths,
    eligiblePensionAgeMonths: statutory.ageMonths,
    claimPensionAgeMonths: opts.claimAgeMonths,
    totalUiMonthsAtStop: input.paidUiMonths + (isCompulsorySector ? addCompMonths : 0),
    last6mUiWage: last6mWage,
    hasEnoughPensionYearsAtStop: totalMonths - buyInMonths >= 180,
  });

  let uiPV = 0;
  if (uiBridge.eligible && uiBridge.actualMonthsCollected > 0) {
    for (let m = 0; m < uiBridge.actualMonthsCollected; m++) {
      uiPV += (uiBridge.monthlyBenefit + ANNUAL_BHYT_VALUE / 12) * df(workMonthsFromNow + 0.5 + m);
    }
  }

  // 6. Tính chế độ hưởng (Lương hưu / Trợ cấp tháng Đ23 / Rút 1 lần Đ70)
  const legalNotes: Tri[] = [];
  let pensionRate = 0;
  let penaltyRate = 0;
  let monthlyPension = 0;
  let oneTimeBonus = 0;
  let lumpSumCash = 0;
  let under15MonthlyAllowance = 0;
  let benefitPV = 0;

  // Mảng dòng tiền hằng năm từ tuổi 50 đến 95 để vẽ Biểu đồ Hòa vốn
  const cashByAgeYear = new Map<number, number>();
  const addCashAtAgeMonth = (ageM: number, amount: number) => {
    const yr = Math.floor(ageM / 12);
    cashByAgeYear.set(yr, (cashByAgeYear.get(yr) ?? 0) + amount);
  };

  if (uiBridge.eligible && uiBridge.actualMonthsCollected > 0) {
    for (let m = 0; m < uiBridge.actualMonthsCollected; m++) {
      addCashAtAgeMonth(opts.stopAgeMonths + 0.5 + m, uiBridge.monthlyBenefit);
    }
    legalNotes.push({
      vi: `Cầu nối BHTN (Điều 38–39 Luật Việc làm 74/2025): Nhận ${uiBridge.actualMonthsCollected} tháng × ${(uiBridge.monthlyBenefit / 1e6).toFixed(2)} tr + thẻ BHYT miễn phí.`,
      en: `UI Bridge (Art. 38–39 Law 74/2025): ${uiBridge.actualMonthsCollected}m × ${(uiBridge.monthlyBenefit / 1e6).toFixed(2)}M + free BHYT.`,
      zh: `失业保险衔接（第 74/2025 号法第 38–39 条）：领取 ${uiBridge.actualMonthsCollected} 个月 × ${(uiBridge.monthlyBenefit / 1e6).toFixed(2)} 百万 + 免费医保。`,
    });
  }

  if (opts.doLumpSum) {
    // Rút BHXH 1 lần sau 12 tháng nghỉ việc (hoặc ngay khi đủ tuổi hưu <15 năm)
    const monthsPre2014 = input.startYear < 2014 ? Math.min(totalMonths, (2014 - input.startYear) * 12) : 0;
    const monthsPost2014 = Math.max(0, totalMonths - monthsPre2014);
    const ls = computeLumpSumWithdrawal(mbqFinal, monthsPre2014, monthsPost2014, totalVolMonths, input.subsidyGroup);
    lumpSumCash = ls.net;
    const withdrawMonthFromNow = workMonthsFromNow + (opts.stopAgeMonths >= statutory.ageMonths ? 1 : 12);
    benefitPV += lumpSumCash * df(withdrawMonthFromNow);
    addCashAtAgeMonth(currentAgeMonths + withdrawMonthFromNow, lumpSumCash);
    // Vẫn nhận Trợ cấp hưu trí xã hội 500k/tháng từ 75 tuổi (hoặc 70 tuổi hộ nghèo/cận nghèo) theo NĐ 176/2025
    const socialStartM = (input.subsidyGroup === 'poor_island' || input.subsidyGroup === 'near_poor' ? 70 : 75) * 12;
    for (let ageM = socialStartM; ageM < endAgeMonths; ageM++) {
      const mNow = ageM - currentAgeMonths;
      benefitPV += (SOCIAL_PENSION_MONTHLY + ANNUAL_BHYT_VALUE / 12) * df(mNow);
      addCashAtAgeMonth(ageM, SOCIAL_PENSION_MONTHLY);
    }
    legalNotes.push({
      vi: `Rút BHXH 1 lần (Điều 70/102 Luật BHXH & Điều 9 NĐ 159): nhận ${(lumpSumCash / 1e6).toFixed(1)} tr${ls.subsidyClawback > 0 ? ` (đã trừ ${(ls.subsidyClawback / 1e6).toFixed(1)} tr NSNN hỗ trợ)` : ''}.`,
      en: `Lump-sum withdrawal (Art. 70/102 Law 41/2024): ${(lumpSumCash / 1e6).toFixed(1)}M net.`,
      zh: `一次性提取（第 41/2024 号法第 70/102 条）：净领 ${(lumpSumCash / 1e6).toFixed(1)} 百万。`,
    });
  } else if (opts.doUnder15Monthly && totalMonths < 180) {
    // Điều 23–24 NĐ 158/2025 + Điều 14 NĐ 159/2025 + Điều 3 NĐ 176/2025
    const socialStartAge = input.subsidyGroup === 'poor_island' || input.subsidyGroup === 'near_poor' ? 70 : 75;
    const monthsToSocial = Math.max(1, socialStartAge * 12 - statutory.ageMonths);
    const u15 = computeUnder15MonthlyAllowance(mbqFinal, totalMonths, monthsToSocial);
    under15MonthlyAllowance = u15.monthlyAllowance;

    for (let m = 0; m < u15.payoutMonths; m++) {
      const ageM = statutory.ageMonths + m;
      if (ageM >= endAgeMonths) break;
      benefitPV += (u15.monthlyAllowance + ANNUAL_BHYT_VALUE / 12) * df(ageM - currentAgeMonths);
      addCashAtAgeMonth(ageM, u15.monthlyAllowance);
    }
    // Từ tuổi hưu trí xã hội trở đi: hưởng 500k/tháng + BHYT
    for (let ageM = socialStartAge * 12; ageM < endAgeMonths; ageM++) {
      benefitPV += (SOCIAL_PENSION_MONTHLY + ANNUAL_BHYT_VALUE / 12) * df(ageM - currentAgeMonths);
      addCashAtAgeMonth(ageM, SOCIAL_PENSION_MONTHLY);
    }
    // Mai táng phí nếu đủ ĐK (Đ25 NĐ 158)
    if (totalCompMonths >= 12 || totalMonths >= 60) {
      benefitPV += FUNERAL_GRANT * df(endAgeMonths - currentAgeMonths);
    }
    legalNotes.push({
      vi: `Trợ cấp hằng tháng Điều 23 (NĐ 158 & NĐ 176): ${(u15.monthlyAllowance / 1e3).toFixed(0)}k/tháng × ${u15.payoutMonths} tháng + BHYT miễn phí, sau đó nối sang Hưu trí xã hội 500k/tháng ở tuổi ${socialStartAge}.`,
      en: `Art. 23 monthly allowance: ${(u15.monthlyAllowance / 1e3).toFixed(0)}k/m × ${u15.payoutMonths}m + free BHYT, bridging to age-${socialStartAge} social pension.`,
      zh: `第 23 条按月补助：${(u15.monthlyAllowance / 1e3).toFixed(0)} 千/月 × ${u15.payoutMonths} 个月 + 免费医保，${socialStartAge} 岁衔接社会养老金。`,
    });
  } else if (totalMonths >= 180) {
    // Hưởng lương hưu hằng tháng!
    const earlyPenaltyMonths =
      opts.claimAgeMonths < statutory.ageMonths ? statutory.ageMonths - opts.claimAgeMonths : 0;
    const rateRes = computePensionRate(totalMonths, input.sex, earlyPenaltyMonths);
    pensionRate = rateRes.finalRate;
    penaltyRate = rateRes.penalty;
    let rawMonthly = pensionRate * mbqFinal;
    // Khoản 11 Điều 141 Luật BHXH 41/2024: Mức lương hưu tối thiểu = mức tham chiếu nếu đóng BB trước 01/07/2025 và đủ >=20 năm BB
    if (input.joinedBeforeJuly2025 && totalCompMonths >= 240 && rawMonthly < REFERENCE_LEVEL_2027) {
      rawMonthly = REFERENCE_LEVEL_2027;
    }
    monthlyPension = rawMonthly;

    // Trợ cấp 1 lần vượt trần 30/35 năm (Điều 68 / Điều 100)
    const monthsAfterStat = opts.postRetireKeepPayingBHXH
      ? Math.max(0, opts.stopAgeMonths - statutory.ageMonths)
      : 0;
    const bonusRes = computeOneTimeRetirementBonus(totalMonths, monthsAfterStat, input.sex, mbqFinal);
    oneTimeBonus = bonusRes.bonus;
    if (oneTimeBonus > 0) {
      benefitPV += oneTimeBonus * df(Math.max(0, opts.claimAgeMonths - currentAgeMonths));
      addCashAtAgeMonth(opts.claimAgeMonths, oneTimeBonus);
    }

    // Dòng lương hưu hằng tháng + Thẻ BHYT hưu trí miễn phí (Điểm a K2 Đ119 Luật BHXH)
    for (let ageM = opts.claimAgeMonths; ageM < endAgeMonths; ageM++) {
      benefitPV += (monthlyPension + ANNUAL_BHYT_VALUE / 12) * df(ageM - currentAgeMonths);
      addCashAtAgeMonth(ageM, monthlyPension);
    }

    // Quyền lợi tử tuất tối thiểu tại cuối đời: Mai táng phí (10x tham chiếu) + Tuất 1 lần tối thiểu 3 tháng lương hưu (K2 Đ89)
    const deathBenefit = FUNERAL_GRANT + 3 * monthlyPension;
    benefitPV += deathBenefit * df(endAgeMonths - currentAgeMonths);

    if (buyInCost > 0) {
      addCashAtAgeMonth(opts.claimAgeMonths, -buyInCost);
      legalNotes.push({
        vi: `Đóng bù 1 lần ${buyInMonths} tháng theo Điều 7 NĐ 159/2025: tốn ${(buyInCost / 1e6).toFixed(1)} tr (lãi gộp r_q) để lĩnh lương hưu ${(monthlyPension / 1e6).toFixed(2)} tr/tháng ngay.`,
        en: `Buy-in ${buyInMonths} missing months (Art. 7 Decree 159): costs ${(buyInCost / 1e6).toFixed(1)}M to unlock ${(monthlyPension / 1e6).toFixed(2)}M/m immediately.`,
        zh: `一次性补缴 ${buyInMonths} 个月（第 159 号议定第 7 条）：花费 ${(buyInCost / 1e6).toFixed(1)} 百万即刻领取 ${(monthlyPension / 1e6).toFixed(2)} 百万/月。`,
      });
    }
  }

  // Tính hữu dụng thời gian tự do (từ tuổi dừng làm việc đến tuổi thọ kỳ vọng)
  let leisurePV = 0;
  for (let ageM = opts.stopAgeMonths; ageM < endAgeMonths; ageM++) {
    // Trọng số sức khỏe: giai đoạn trước 75 tuổi có giá trị tận hưởng cuộc sống cao hơn (1.0), sau 75 tuổi giảm nhẹ (0.7)
    const healthWeight = ageM < 75 * 12 ? 1.0 : 0.7;
    leisurePV += input.leisureValueMonthly * healthWeight * df(ageM - currentAgeMonths);
  }

  const npvSocialSecurity = benefitPV + uiPV - personalContribPV;
  const npvTotal = npvSocialSecurity + netWagePV;
  const utilityScore = npvTotal + leisurePV;

  // Xây dựng đường lũy kế dòng tiền thực nhận từ 50 đến 95 tuổi
  const cumulativeByAge: Array<{ age: number; cumulative: number }> = [];
  let running = 0;
  for (let age = 50; age <= 95; age++) {
    running += cashByAgeYear.get(age) ?? 0;
    cumulativeByAge.push({ age, cumulative: running });
  }

  return {
    strategyId: opts.strategyId,
    label: opts.label,
    stopAgeMonths: opts.stopAgeMonths,
    claimAgeMonths: opts.claimAgeMonths,
    totalContributionMonths: totalMonths,
    mbqFinal,
    pensionRate,
    penaltyRate,
    monthlyPension,
    oneTimeRetirementBonus: oneTimeBonus,
    uiBridgeCash: uiBridge.totalCash,
    uiBridgeMonths: uiBridge.actualMonthsCollected,
    lumpSumCash,
    buyInCost,
    under15MonthlyAllowance,
    npvSocialSecurity,
    npvTotal,
    utilityScore,
    cumulativeByAge,
    legalNotes,
  };
}

/**
 * Chạy toàn bộ bộ tối ưu hóa cho hồ sơ người dùng.
 */
export function runRetirementOptimization(input: RetirementSimInput): RetirementOptimizationResult {
  const statutory = lookupStatutoryRetirement(
    input.birthYear,
    input.birthMonth,
    input.sex,
    input.workCondition,
    input.pre2021Voluntary20y,
  );
  const currentAgeMonths = Math.max(
    18 * 12,
    (SIM_CURRENT_YEAR - input.birthYear) * 12 + (SIM_CURRENT_MONTH - input.birthMonth),
  );

  // Tập các tuổi dừng làm việc ứng viên (mỗi 6 tháng từ hiện tại đến 68 tuổi + các mốc pháp lý chính xác)
  const candidateStopSet = new Set<number>();
  const minAgeM = currentAgeMonths;
  const maxAgeM = Math.max(statutory.ageMonths + 60, 68 * 12);
  for (let a = minAgeM; a <= maxAgeM; a += 6) {
    candidateStopSet.add(a);
  }
  // Thêm các mốc gãy chính xác:
  const keyOffsets = [
    statutory.ageMonths, // Đúng tuổi nghỉ hưu
    statutory.ageMonths - 13, // Điểm vàng Cầu nối BHTN 12 tháng + chờ
    statutory.ageMonths - 5, // Nghỉ sớm 5 tháng (miễn phạt 0% theo K3 Đ66)
    statutory.ageMonths - 60, // Nghỉ sớm 5 năm (suy giảm 61-80%)
    statutory.ageMonths - 120, // Nghỉ sớm 10 năm (suy giảm >=81%)
    statutory.ageMonths + 12,
    statutory.ageMonths + 36,
    currentAgeMonths + 1, // Đóng thêm 1 tháng (bẫy tháng lẻ thứ 6 -> 7)
  ];
  // Thêm mốc chạm đúng 15 năm, 20 năm, 30 năm, 35 năm đóng BHXH
  const paidTotal = input.paidCompulsoryMonths + input.paidVoluntaryMonths;
  for (const targetM of [180, 240, 360, 420]) {
    if (targetM > paidTotal) {
      keyOffsets.push(currentAgeMonths + (targetM - paidTotal));
    }
  }
  for (const k of keyOffsets) {
    if (k >= minAgeM && k <= maxAgeM) candidateStopSet.add(k);
  }
  const candidateStops = [...candidateStopSet].sort((a, b) => a - b);

  const allEvals: StrategyEval[] = [];
  const ageCurve: AgeCurvePoint[] = [];

  const maxEarlyDisabilityMonths =
    input.disability === '81_plus' ? 120 : input.disability === '61_80' ? 60 : 0;

  const scoreOf = (ev: StrategyEval, obj: OptimizeObjective): number => {
    if (obj === 'npv_ss') return ev.npvSocialSecurity;
    if (obj === 'npv_total') return ev.npvTotal;
    return ev.utilityScore;
  };

  for (const stopM of candidateStops) {
    const localEvals: StrategyEval[] = [];
    const projTotalMonths = paidTotal + Math.max(0, stopM - currentAgeMonths);
    const projCompMonths =
      input.paidCompulsoryMonths + (input.sector !== 'voluntary' ? Math.max(0, stopM - currentAgeMonths) : 0);

    if (stopM < statutory.ageMonths) {
      // 1) Bảo lưu sổ chờ đủ tuổi (tự động ăn Cầu nối BHTN nếu hợp lệ!)
      if (projTotalMonths >= 180) {
        localEvals.push(
          buildStrategyEval(input, statutory, currentAgeMonths, {
            strategyId: 'preserve_and_ui_bridge',
            label: {
              vi: 'Dừng làm + Cầu nối BHTN + Bảo lưu chờ đúng tuổi hưu',
              en: 'Stop work + UI Bridge + Preserve to statutory age',
              zh: '停工 + 失业险衔接 + 保留至法定退休年龄',
            },
            stopAgeMonths: stopM,
            claimAgeMonths: statutory.ageMonths,
          }),
        );
      }

      // 2) Nghỉ hưu sớm ngay do suy giảm KNLĐ (Điều 65: cần >= 20 năm BHXH bắt buộc)
      if (
        maxEarlyDisabilityMonths > 0 &&
        projCompMonths >= 240 &&
        statutory.ageMonths - stopM <= maxEarlyDisabilityMonths
      ) {
        localEvals.push(
          buildStrategyEval(input, statutory, currentAgeMonths, {
            strategyId: 'early_disability_now',
            label: {
              vi: 'Nghỉ hưu sớm ngay do suy giảm KNLĐ (trừ 2%/năm)',
              en: 'Claim early disability pension now (-2%/yr)',
              zh: '因劳动能力下降立即提前退休（扣 2%/年）',
            },
            stopAgeMonths: stopM,
            claimAgeMonths: stopM,
          }),
        );
      }

      // 3) Đóng nối BHXH tự nguyện đến đúng tuổi hưu
      if (projTotalMonths + (statutory.ageMonths - stopM) >= 180 && input.voluntaryContinueIncome > 0) {
        localEvals.push(
          buildStrategyEval(input, statutory, currentAgeMonths, {
            strategyId: 'voluntary_continue',
            label: {
              vi: 'Nghỉ việc sớm + Đóng nối BHXH tự nguyện đến tuổi hưu',
              en: 'Stop work early + Continue voluntary SI to retirement',
              zh: '提前离职 + 续缴自愿社保至退休年龄',
            },
            stopAgeMonths: stopM,
            claimAgeMonths: statutory.ageMonths,
            continueVoluntaryToStatutory: true,
          }),
        );
      }

      // 4) Rút BHXH 1 lần nếu đóng trước 01/07/2025 & < 20 năm (Điểm đ K1 Đ70)
      if (input.joinedBeforeJuly2025 && projTotalMonths < 240 && projTotalMonths >= 12) {
        localEvals.push(
          buildStrategyEval(input, statutory, currentAgeMonths, {
            strategyId: 'lump_sum_withdraw',
            label: {
              vi: 'Rút BHXH một lần (đóng trước 01/07/2025, <20 năm)',
              en: 'Lump-sum withdrawal (pre-07/2025, <20y)',
              zh: '一次性提取社保（2025/07 前参保且未满 20 年）',
            },
            stopAgeMonths: stopM,
            claimAgeMonths: stopM + 12,
            doLumpSum: true,
          }),
        );
      }
    } else if (stopM === statutory.ageMonths) {
      if (projTotalMonths >= 180) {
        localEvals.push(
          buildStrategyEval(input, statutory, currentAgeMonths, {
            strategyId: 'ontime_claim',
            label: {
              vi: 'Nghỉ hưu đúng tuổi luật định (0% phạt)',
              en: 'Retire at exact statutory age (0% penalty)',
              zh: '按法定年龄正常退休（无扣减）',
            },
            stopAgeMonths: stopM,
            claimAgeMonths: stopM,
          }),
        );
      } else {
        // Đủ tuổi nhưng < 15 năm đóng -> 3 ngã rẽ: Đóng bù 1 lần MĐ2 (nếu >=10 năm), Trợ cấp tháng Đ23, hoặc Rút 1 lần!
        if (projTotalMonths >= 120) {
          localEvals.push(
            buildStrategyEval(input, statutory, currentAgeMonths, {
              strategyId: 'buyin_to_15y',
              label: {
                vi: 'Đóng bù 1 lần cho đủ 15 năm (Điều 7 NĐ 159) để lĩnh hưu ngay',
                en: 'One-time buy-in to 15y (Art. 7 Decree 159) for immediate pension',
                zh: '一次性补缴至满 15 年（第 159 号议定第 7 条）即刻领养老金',
              },
              stopAgeMonths: stopM,
              claimAgeMonths: stopM,
              doBuyInTo15: true,
            }),
          );
        }
        localEvals.push(
          buildStrategyEval(input, statutory, currentAgeMonths, {
            strategyId: 'under15_monthly_allowance',
            label: {
              vi: 'Nhận Trợ cấp hằng tháng nối tới 75 tuổi + BHYT (Điều 23)',
              en: 'Monthly allowance bridging to age 75 + BHYT (Art. 23)',
              zh: '按月领取补助衔接至 75 岁 + 医保（第 23 条）',
            },
            stopAgeMonths: stopM,
            claimAgeMonths: stopM,
            doUnder15Monthly: true,
          }),
        );
        localEvals.push(
          buildStrategyEval(input, statutory, currentAgeMonths, {
            strategyId: 'lump_sum_withdraw',
            label: {
              vi: 'Rút BHXH một lần (đủ tuổi nhưng chưa đủ 15 năm)',
              en: 'Lump-sum withdrawal (statutory age, <15y)',
              zh: '一次性提取（达龄但未满 15 年）',
            },
            stopAgeMonths: stopM,
            claimAgeMonths: stopM,
            doLumpSum: true,
          }),
        );
      }
    } else {
      // Sau tuổi nghỉ hưu: so sánh (A) Chốt sổ lĩnh hưu đúng tuổi + Ký HĐLĐ mới vs. (B) Tiếp tục đóng BHXH lấy thưởng 2,0x Điều 68
      const monthsAtStat = paidTotal + Math.max(0, statutory.ageMonths - currentAgeMonths);
      if (monthsAtStat >= 180) {
        localEvals.push(
          buildStrategyEval(input, statutory, currentAgeMonths, {
            strategyId: 'post_retire_claim_and_work',
            label: {
              vi: 'Chốt sổ lĩnh hưu đúng tuổi + Ký HĐLĐ làm tiếp (miễn BHXH/BHTN)',
              en: 'Claim pension on time + Work on post-retirement contract (SI-exempt)',
              zh: '按时领养老金 + 返聘续签（免缴社保/失业险）',
            },
            stopAgeMonths: stopM,
            claimAgeMonths: statutory.ageMonths,
          }),
        );
      }
      if (projTotalMonths >= 180) {
        localEvals.push(
          buildStrategyEval(input, statutory, currentAgeMonths, {
            strategyId: 'post_retire_keep_paying_2x',
            label: {
              vi: 'Hoãn lĩnh hưu, đóng tiếp BHXH lấy thưởng 2,0× (Điều 68)',
              en: 'Defer pension & keep paying SI for 2.0× bonus (Art. 68)',
              zh: '延迟领养老金并续缴社保以获 2.0 倍补助（第 68 条）',
            },
            stopAgeMonths: stopM,
            claimAgeMonths: stopM,
            postRetireKeepPayingBHXH: true,
          }),
        );
      }
    }

    if (localEvals.length > 0) {
      allEvals.push(...localEvals);
      const bestLocal = localEvals.reduce((a, b) =>
        scoreOf(b, input.objective) > scoreOf(a, input.objective) ? b : a,
      );
      let milestoneTag: string | undefined;
      if (stopM === statutory.ageMonths) milestoneTag = 'Đúng tuổi hưu';
      else if (stopM === statutory.ageMonths - 13) milestoneTag = 'Cầu nối BHTN';
      else if (stopM === statutory.ageMonths - 5) milestoneTag = 'Sớm 5th (0% phạt)';

      ageCurve.push({
        ageYears: Number((stopM / 12).toFixed(2)),
        ageMonths: stopM,
        bestStrategyId: bestLocal.strategyId,
        npvSocialSecurity: bestLocal.npvSocialSecurity,
        npvTotal: bestLocal.npvTotal,
        utilityScore: bestLocal.utilityScore,
        monthlyPension: bestLocal.monthlyPension,
        uiBridgeCash: bestLocal.uiBridgeCash,
        milestoneTag,
      });
    }
  }

  // Fallback an toàn nếu hồ sơ rất đặc thù chưa khớp nhánh nào
  if (allEvals.length === 0) {
    const fallback = buildStrategyEval(input, statutory, currentAgeMonths, {
      strategyId: 'lump_sum_withdraw',
      label: { vi: 'Rút BHXH một lần', en: 'Lump-sum withdrawal', zh: '一次性提取' },
      stopAgeMonths: statutory.ageMonths,
      claimAgeMonths: statutory.ageMonths,
      doLumpSum: true,
    });
    allEvals.push(fallback);
  }

  const optimalByObjective = allEvals.reduce((a, b) =>
    scoreOf(b, input.objective) > scoreOf(a, input.objective) ? b : a,
  );
  const optimalByNpvSS = allEvals.reduce((a, b) => (b.npvSocialSecurity > a.npvSocialSecurity ? b : a));
  const optimalByUtility = allEvals.reduce((a, b) => (b.utilityScore > a.utilityScore ? b : a));

  // Chọn tối đa 4 phương án đại diện tiêu biểu (khác strategyId) để vẽ Biểu đồ Hòa vốn Tuổi thọ
  const bestByStrategy = new Map<StrategyId, StrategyEval>();
  for (const ev of allEvals) {
    const prev = bestByStrategy.get(ev.strategyId);
    if (!prev || scoreOf(ev, input.objective) > scoreOf(prev, input.objective)) {
      bestByStrategy.set(ev.strategyId, ev);
    }
  }
  const comparedStrategies = [...bestByStrategy.values()]
    .sort((a, b) => scoreOf(b, input.objective) - scoreOf(a, input.objective))
    .slice(0, 4);

  // Tìm điểm hòa vốn tuổi thọ giữa 2 phương án hàng đầu nếu đường lũy kế của chúng cắt nhau
  let breakEvenAge: number | null = null;
  let breakEvenPairLabel: Tri | null = null;
  if (comparedStrategies.length >= 2) {
    const s1 = comparedStrategies[0];
    const s2 = comparedStrategies[1];
    for (let i = 1; i < s1.cumulativeByAge.length; i++) {
      const prevDiff = s1.cumulativeByAge[i - 1].cumulative - s2.cumulativeByAge[i - 1].cumulative;
      const curDiff = s1.cumulativeByAge[i].cumulative - s2.cumulativeByAge[i].cumulative;
      if ((prevDiff < 0 && curDiff >= 0) || (prevDiff > 0 && curDiff <= 0)) {
        breakEvenAge = s1.cumulativeByAge[i].age;
        breakEvenPairLabel = {
          vi: `Giao điểm giữa "${s1.label.vi}" và "${s2.label.vi}"`,
          en: `Cross-over between "${s1.label.en}" and "${s2.label.en}"`,
          zh: `“${s1.label.zh}”与“${s2.label.zh}”交叉点`,
        };
        break;
      }
    }
  }

  // Tính ngưỡng pha loãng M_bq nếu còn trước tuổi nghỉ hưu
  const remainMonthsToStat = Math.max(0, statutory.ageMonths - currentAgeMonths);
  const dilutionBreakEvenIncome =
    input.paidCompulsoryMonths >= 180 && remainMonthsToStat > 0
      ? computeDilutionBreakEvenIncome(input.currentMbq, input.paidCompulsoryMonths, remainMonthsToStat, input.sex)
      : null;

  // Sinh hệ thống Cảnh báo Điểm gãy Pháp lý Tự động
  const alerts: LegalKinkAlert[] = [];

  // Alert 1: Bẫy tháng lẻ thứ 6 -> 7 (Khoản 6 Điều 5 Luật BHXH)
  const oddMonths = paidTotal % 12;
  if (oddMonths === 5 || oddMonths === 6) {
    alerts.push({
      id: 'odd-month-6-kink',
      severity: 'opportunity',
      title: {
        vi: `Cơ hội "Tháng lẻ thứ ${oddMonths}": Chỉ cần thêm ${7 - oddMonths} tháng để làm tròn thành 1 năm!`,
        en: `Odd-Month-${oddMonths} Kink: Just ${7 - oddMonths} more month(s) rounds up to a full year!`,
        zh: `零月第 ${oddMonths} 个月拐点：仅需多缴 ${7 - oddMonths} 个月即可取整满 1 年！`,
      },
      detail: {
        vi: 'Khoản 6 Điều 5 Luật BHXH 41/2024 quy định 1–6 tháng lẻ tính 0,5 năm nhưng 7–11 tháng lẻ tính tròn 01 năm. Đóng thêm 1–2 tháng giúp tăng vĩnh viễn +1% lương hưu trọn đời.',
        en: 'Art. 5.6 Law 41/2024 rounds 1–6 odd months to 0.5y and 7–11 months to 1.0y — adding 1–2 months permanently raises your pension rate.',
        zh: '第 41/2024 号法第 5 条 6 款规定 1–6 个零月计 0.5 年、7–11 个零月计 1 年，多缴 1–2 个月可永久提高养老金比例。',
      },
      legalRef: 'Khoản 6 Điều 5 Luật BHXH 41/2024/QH15',
    });
  }

  // Alert 2: Bẫy pha loãng M_bq khi đóng nối BHXH tự nguyện mức thấp
  if (
    dilutionBreakEvenIncome !== null &&
    input.voluntaryContinueIncome > 0 &&
    input.voluntaryContinueIncome < dilutionBreakEvenIncome
  ) {
    alerts.push({
      id: 'dilution-trap',
      severity: 'danger',
      title: {
        vi: 'Cảnh báo Bẫy pha loãng lương bình quân (M_bq)!',
        en: 'Warning: Average Insured Wage (M_bq) Dilution Trap!',
        zh: '警告：平均缴费工资（M_bq）稀释陷阱！',
      },
      detail: {
        vi:
          dilutionBreakEvenIncome === Infinity
            ? 'Bạn đã chạm trần tỷ lệ 75%. Việc đóng nối BHXH tự nguyện mức thấp sẽ kéo tụt M_bq mà không tăng thêm % hưởng — nên bảo lưu sổ thay vì đóng thêm.'
            : `Mức đóng nối tự nguyện ${(input.voluntaryContinueIncome / 1e6).toFixed(1)} tr/tháng thấp hơn ngưỡng hòa vốn ${(dilutionBreakEvenIncome / 1e6).toFixed(2)} tr/tháng (Khoản 4 Điều 11 NĐ 159/2025). Đóng thêm ở mức này sẽ làm lương hưu thực nhận GIẢM đi so với bảo lưu sổ!`,
        en:
          dilutionBreakEvenIncome === Infinity
            ? 'You already hit the 75% cap. Low voluntary contributions dilute M_bq with zero rate gain — preserve instead.'
            : `Continuing voluntary SI at ${(input.voluntaryContinueIncome / 1e6).toFixed(1)}M/m is below the ${(dilutionBreakEvenIncome / 1e6).toFixed(2)}M/m dilution floor — paying more actually lowers your pension!`,
        zh:
          dilutionBreakEvenIncome === Infinity
            ? '您已触及 75% 上限，低基数续缴自愿社保会拉低均薪且不增加比例，建议直接保留。'
            : `以 ${(input.voluntaryContinueIncome / 1e6).toFixed(1)} 百万/月续缴低于稀释临界值 ${(dilutionBreakEvenIncome / 1e6).toFixed(2)} 百万/月，多缴费反而会降低实得养老金！`,
      },
      legalRef: 'Khoản 4 Điều 11 Nghị định 159/2025/NĐ-CP',
    });
  }

  // Alert 3: Vách đá Bảo hiểm thất nghiệp (Luật Việc làm 74/2025/QH15)
  const uiBest = bestByStrategy.get('preserve_and_ui_bridge');
  if (uiBest && uiBest.uiBridgeCash >= 30_000_000) {
    alerts.push({
      id: 'ui-bridge-opportunity',
      severity: 'opportunity',
      title: {
        vi: `Điểm vàng Cầu nối BHTN: Có thể nhận ${(uiBest.uiBridgeCash / 1e6).toFixed(0)} triệu (${uiBest.uiBridgeMonths} tháng) trước tuổi hưu`,
        en: `UI Bridge Sweet Spot: Unlock ${(uiBest.uiBridgeCash / 1e6).toFixed(0)}M (${uiBest.uiBridgeMonths}m) before retirement`,
        zh: `失业险衔接黄金点：退休前可领 ${(uiBest.uiBridgeCash / 1e6).toFixed(0)} 百万（${uiBest.uiBridgeMonths} 个月）`,
      },
      detail: {
        vi: 'Điểm a Khoản 1 Điều 38 Luật Việc làm 74/2025 chặn 100% trợ cấp thất nghiệp nếu bạn nghỉ việc khi đã đủ điều kiện hưởng lương hưu. Nghỉ trước tuổi hưu khoảng 12,5–13 tháng giúp lĩnh trọn BHTN + BHYT miễn phí rồi nhận đủ lương hưu đúng tuổi.',
        en: 'Art. 38.1a Employment Law 74/2025 forfeits 100% of UI if you quit once pension-eligible. Stopping ~13 months early bridges full UI + BHYT into an unpenalized statutory pension.',
        zh: '《2025 就业法》第 38 条 1a 款规定达退休条件离职将丧失全部失业金。提前约 13 个月离职可领满失业金与免费医保，随后无缝衔接无扣减养老金。',
      },
      legalRef: 'Điều 38 & Điều 39 Luật Việc làm 74/2025/QH15',
    });
  }

  // Alert 4: Nghịch lý đóng tiếp sau tuổi hưu lấy thưởng 2,0x vs. Chốt hưu + HĐLĐ mới
  const postClaim = bestByStrategy.get('post_retire_claim_and_work');
  const postPay = bestByStrategy.get('post_retire_keep_paying_2x');
  if (postClaim && postPay && postClaim.npvTotal > postPay.npvTotal + 50_000_000) {
    alerts.push({
      id: 'post-retire-paradox',
      severity: 'warning',
      title: {
        vi: 'Nghịch lý sau tuổi hưu: Chốt sổ lĩnh hưu + Ký HĐLĐ mới lợi hơn đóng tiếp lấy thưởng 2,0×',
        en: 'Post-Retirement Paradox: Claiming on time + Working beats deferring for the 2.0× bonus',
        zh: '超龄工作悖论：按时领养老金 + 返聘优于延迟退休换 2.0 倍补助',
      },
      detail: {
        vi: `Chốt sổ hưởng lương hưu đúng tuổi rồi đi làm tiếp giúp tăng NPV thêm ~${((postClaim.npvTotal - postPay.npvTotal) / 1e6).toFixed(0)} triệu so với hoãn lĩnh hưu để lấy trợ cấp 1 lần 2,0× (do không mất 12 tháng lương hưu/năm và được miễn đóng BHXH/BHTN).`,
        en: `Claiming pension at statutory age while continuing to work adds ~${((postClaim.npvTotal - postPay.npvTotal) / 1e6).toFixed(0)}M in NPV over deferring for the 2.0× bonus (avoids foregone pension & exempts SI/UI).`,
        zh: `按时起领养老金并继续返聘比延迟退休换 2.0 倍补助多出约 ${((postClaim.npvTotal - postPay.npvTotal) / 1e6).toFixed(0)} 百万净现值（避免损失年度养老金且免缴社保/失业险）。`,
      },
      legalRef: 'Điều 68 & K7 Điều 2 Luật BHXH 41/2024; K2 Điều 31 Luật Việc làm 74/2025',
    });
  }

  // Alert 5: Khóa van Rút BHXH 1 lần từ 01/07/2025
  if (!input.joinedBeforeJuly2025) {
    alerts.push({
      id: 'post-july-2025-lock',
      severity: 'warning',
      title: {
        vi: 'Tham gia BHXH từ 01/07/2025: Không còn quyền rút BHXH 1 lần sau 12 tháng nghỉ việc',
        en: 'Joined from 01/07/2025: No 12-month lump-sum withdrawal option',
        zh: '2025/07/01 起新参保：离职满 12 个月不再享有一次性提取权',
      },
      detail: {
        vi: 'Theo Điểm đ Khoản 1 Điều 70 Luật BHXH 41/2024, người mới tham gia từ 01/07/2025 chỉ được rút 1 lần khi đủ tuổi hưu nhưng chưa đủ 15 năm, định cư nước ngoài hoặc bệnh hiểm nghèo/suy giảm KNLĐ ≥81%.',
        en: 'Under Art. 70.1dd Law 41/2024, post-07/2025 entrants may only withdraw lump-sum at statutory age (<15y), emigration, or severe illness/≥81% disability.',
        zh: '据第 41/2024 号法第 70 条 1dd 款，2025/07 后新参保者仅在达龄未满 15 年、定居海外或重病/失能≥81% 时可一次性提取。',
      },
      legalRef: 'Điểm đ Khoản 1 Điều 70 Luật BHXH 41/2024/QH15',
    });
  }

  return {
    statutory,
    currentAgeMonths,
    optimalByObjective,
    optimalByNpvSS,
    optimalByUtility,
    comparedStrategies,
    breakEvenAge,
    breakEvenPairLabel,
    ageCurve,
    dilutionBreakEvenIncome,
    alerts,
  };
}
