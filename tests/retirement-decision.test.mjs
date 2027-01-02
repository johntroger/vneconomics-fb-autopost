import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  lookupStatutoryRetirement,
  RETIREMENT_LEGAL_DOCS,
  REGION_MIN_WAGE_2027,
  SOCIAL_PENSION_MONTHLY,
} from '../src/features/sim/retirement/retirementLegalData.ts';
import {
  computeDilutionBreakEvenIncome,
  computeLumpSumWithdrawal,
  computeOneTimeRetirementBonus,
  computePensionRate,
  computeUnder15MonthlyAllowance,
  computeUnemploymentBridge,
  computeVoluntaryBuyIn,
  roundBenefitYears,
  runRetirementOptimization,
} from '../src/features/sim/retirement/retirementEngine.ts';
import { RETIREMENT_PRESETS } from '../src/features/sim/retirement/retirementPresets.ts';

test('Phụ lục I & II NĐ 135/2020: tra cứu chính xác tuổi nghỉ hưu theo tháng/năm sinh', () => {
  // Nam sinh 07/1965 -> 61 tuổi 9 tháng, hưởng lương hưu tháng 05/2027
  const m1965 = lookupStatutoryRetirement(1965, 7, 'm', 'normal');
  assert.equal(m1965.ageMonths, 61 * 12 + 9);
  assert.equal(m1965.claimYear, 2027);
  assert.equal(m1965.claimMonth, 5);

  // Nam sinh 04/1966 -> đủ 62 tuổi
  const m1966 = lookupStatutoryRetirement(1966, 4, 'm', 'normal');
  assert.equal(m1966.ageMonths, 62 * 12);

  // Nữ sinh 01/1970 -> 57 tuổi 4 tháng, hưởng lương hưu tháng 06/2027
  const f1970 = lookupStatutoryRetirement(1970, 1, 'f', 'normal');
  assert.equal(f1970.ageMonths, 57 * 12 + 4);
  assert.equal(f1970.claimYear, 2027);
  assert.equal(f1970.claimMonth, 6);

  // Nữ sinh 05/1975 -> đủ 60 tuổi
  const f1975 = lookupStatutoryRetirement(1975, 5, 'f', 'normal');
  assert.equal(f1975.ageMonths, 60 * 12);

  // Nghề NNĐHNH (Phụ lục II): Nam sinh 04/1971 -> đủ 57 tuổi
  const haz = lookupStatutoryRetirement(1971, 4, 'm', 'hazardous');
  assert.equal(haz.ageMonths, 57 * 12);

  // Chuyển tiếp Điều 13 NĐ 159/2025: BHXH tự nguyện trước 01/01/2021 đủ 20 năm
  const vol20 = lookupStatutoryRetirement(1972, 1, 'f', 'normal', true);
  assert.equal(vol20.ageMonths, 55 * 12);
});

test('Khoản 6 Điều 5 & Điều 66 Luật BHXH 41/2024: làm tròn tháng lẻ 6/7, khúc gãy Nam 15-20 năm & phạt nghỉ sớm', () => {
  assert.equal(roundBenefitYears(25 * 12 + 6), 25.5);
  assert.equal(roundBenefitYears(25 * 12 + 7), 26);

  // Dưới 15 năm -> 0%
  assert.equal(computePensionRate(179, 'f').finalRate, 0);
  // Nữ 15 năm -> 45%, 30 năm -> 75%
  assert.equal(computePensionRate(180, 'f').finalRate, 0.45);
  assert.equal(computePensionRate(360, 'f').finalRate, 0.75);
  // Nam 15 năm -> 40%, 19 năm -> 44%, 20 năm -> 45%, 35 năm -> 75%
  assert.equal(computePensionRate(180, 'm').finalRate, 0.4);
  assert.equal(computePensionRate(19 * 12, 'm').finalRate, 0.44);
  assert.equal(computePensionRate(20 * 12, 'm').finalRate, 0.45);
  assert.equal(computePensionRate(35 * 12, 'm').finalRate, 0.75);

  // Khoản 3 Điều 66: nghỉ sớm <6 tháng -> 0% phạt; 6 tháng -> 1%; 12 tháng -> 2%
  assert.equal(computePensionRate(360, 'f', 5).penalty, 0);
  assert.equal(computePensionRate(360, 'f', 6).penalty, 0.01);
  assert.equal(computePensionRate(360, 'f', 12).penalty, 0.02);
});

test('Điều 68 Luật BHXH 41/2024: trợ cấp 1 lần 0,5x trước tuổi hưu vs 2,0x sau tuổi hưu', () => {
  const res = computeOneTimeRetirementBonus(38 * 12, 24, 'm', 20_000_000);
  // Nam vượt 3 năm so với 35 năm: 2 năm sau tuổi hưu (2.0x) + 1 năm trước tuổi hưu (0.5x) = 4.5x * 20M = 90M
  assert.equal(res.excessAfterYears, 2);
  assert.equal(res.excessBeforeYears, 1);
  assert.equal(res.bonus, 90_000_000);
});

test('Điều 7 NĐ 159/2025 (MĐ2), Điều 23-24 NĐ 158/2025 & NĐ 176/2025 (trợ cấp tháng <15 năm)', () => {
  // Đóng bù 36 tháng mức 6 triệu với r_q = 0,35%/tháng -> khoảng ~50,7 triệu
  const md2 = computeVoluntaryBuyIn(6_000_000, 36, 0.0035);
  assert.ok(md2 > 50_000_000 && md2 < 52_000_000, `Expected ~50.7M, got ${md2}`);

  // 12 năm, M_bq = 6M, còn 212 tháng tới 75 tuổi -> T_tt = 288 > 212 -> TC_tt = 288/212 * 500k ≈ 679.245đ
  const u15 = computeUnder15MonthlyAllowance(6_000_000, 12 * 12, 212, SOCIAL_PENSION_MONTHLY);
  assert.equal(u15.baseMonths, 288);
  assert.equal(u15.payoutMonths, 212);
  assert.ok(Math.abs(u15.monthlyAllowance - (288 / 212) * 500_000) < 1);
});

test('Khoản 4 Điều 11 NĐ 159/2025: Bẫy pha loãng M_bq và Điều 9 NĐ 159 khấu trừ NSNN hỗ trợ', () => {
  const tnStar = computeDilutionBreakEvenIncome(40_000_000, 20 * 12, 15 * 12, 'm');
  assert.ok(tnStar !== null && Math.abs(tnStar - 2_666_666.67) < 10_000);

  const ls = computeLumpSumWithdrawal(10_000_000, 0, 10 * 12, 60, 'other');
  assert.equal(ls.gross, 200_000_000);
  assert.ok(ls.subsidyClawback > 0 && ls.net < ls.gross);
});

test('Luật Việc làm 74/2025/QH15: Chặn TCTN khi đủ ĐK hưu & Cầu nối 12 tháng trước tuổi hưu', () => {
  const statM = 62 * 12;
  // Nghỉ đúng tuổi 62 khi đã đủ 35 năm -> bị chặn 100%
  const blocked = computeUnemploymentBridge({
    sector: 'private',
    region: 1,
    stopAgeMonths: statM,
    eligiblePensionAgeMonths: statM,
    claimPensionAgeMonths: statM,
    totalUiMonthsAtStop: 180,
    last6mUiWage: 30_000_000,
    hasEnoughPensionYearsAtStop: true,
  });
  assert.equal(blocked.eligible, false);
  assert.equal(blocked.totalCash, 0);

  // Nghỉ sớm 13 tháng (60t11th) -> lĩnh trọn 12 tháng × 18tr = 216tr
  const bridge = computeUnemploymentBridge({
    sector: 'private',
    region: 1,
    stopAgeMonths: statM - 13,
    eligiblePensionAgeMonths: statM,
    claimPensionAgeMonths: statM,
    totalUiMonthsAtStop: 180,
    last6mUiWage: 30_000_000,
    hasEnoughPensionYearsAtStop: true,
  });
  assert.equal(bridge.eligible, true);
  assert.equal(bridge.actualMonthsCollected, 12);
  assert.equal(bridge.monthlyBenefit, 18_000_000);
  assert.equal(bridge.totalCash, 216_000_000);

  // Trần thống nhất 5× lương tối thiểu vùng I (28,5tr) áp dụng cả khu vực Nhà nước
  const publicCap = computeUnemploymentBridge({
    sector: 'public',
    region: 1,
    stopAgeMonths: statM - 13,
    eligiblePensionAgeMonths: statM,
    claimPensionAgeMonths: statM,
    totalUiMonthsAtStop: 180,
    last6mUiWage: 60_000_000,
    hasEnoughPensionYearsAtStop: true,
  });
  assert.equal(publicCap.monthlyBenefit, 5 * REGION_MIN_WAGE_2027[1]);
});

test('Cả 8 Tình huống Giả định chạy tối ưu hóa sạch và toàn bộ 8 file văn bản gốc tồn tại trong public/vbpl/', () => {
  assert.equal(RETIREMENT_PRESETS.length, 8);
  for (const preset of RETIREMENT_PRESETS) {
    const out = runRetirementOptimization(preset.input);
    assert.ok(out.ageCurve.length > 0, `${preset.id} should produce ageCurve`);
    assert.ok(out.comparedStrategies.length > 0, `${preset.id} should produce comparedStrategies`);
    assert.ok(Number.isFinite(out.optimalByObjective.npvSocialSecurity), `${preset.id} finite NPV`);
  }

  assert.equal(RETIREMENT_LEGAL_DOCS.length, 8);
  for (const doc of RETIREMENT_LEGAL_DOCS) {
    const localFile = path.resolve(process.cwd(), 'public', doc.localUrl.replace(/^\//, ''));
    assert.ok(fs.existsSync(localFile), `Missing legal file: ${localFile}`);
    if (doc.formsZipUrl) {
      const zipFile = path.resolve(process.cwd(), 'public', doc.formsZipUrl.replace(/^\//, ''));
      assert.ok(fs.existsSync(zipFile), `Missing forms zip: ${zipFile}`);
    }
  }
});
