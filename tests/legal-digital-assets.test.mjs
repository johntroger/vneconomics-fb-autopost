import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  LEGAL_DOCUMENTS,
  LEGAL_ANALYSIS_THEMES,
  estimateDigitalAssetTax,
} from '../src/features/legal/digitalAssetLegalData.ts';
import {
  LEGAL_KEY_NUMBERS,
  evaluateVaspLicenseReadiness,
  compareTaxStrategies,
  diagnoseLegalRiskAndAml,
} from '../src/features/legal/digitalAssetLegalQuantitative.ts';

const ROOT = process.cwd();

test('Vietnam Digital Asset Legal Hub exports complete verified corpus and 18 key numbers', () => {
  assert.equal(LEGAL_DOCUMENTS.length, 12);
  assert.equal(LEGAL_ANALYSIS_THEMES.length, 6);
  assert.equal(LEGAL_KEY_NUMBERS.length, 18);

  const codes = LEGAL_DOCUMENTS.map((d) => d.code).join(' | ');
  for (const required of [
    '71/2025/QH15',
    '05/2025/NQ-CP',
    '32/2026/TT-BTC',
    '15/2026/TT-BTC',
    '284/2026/NĐ-CP',
    '353/2025/NĐ-CP',
    '222/2025/QH15',
    '94/2025/NĐ-CP',
    '52/2024/NĐ-CP',
    '14/2022/QH15',
  ]) {
    assert.ok(codes.includes(required), `Missing legal code: ${required}`);
  }
});

test('VASP License Evaluator enforces exact NQ 05/2025/NQ-CP thresholds (10,000B, 65%, 35%, <=49%, L4, 10+10 staff)', () => {
  const passing = evaluateVaspLicenseReadiness({
    charterCapitalBillionVnd: 10000,
    corporateSharePct: 65,
    institutionalSharePct: 35,
    institutionalCount: 2,
    foreignSharePct: 49,
    infoSecLevel: 4,
    itSecurityCertStaff: 10,
    securitiesLicenseStaff: 10,
    ceoExperienceYears: 2,
  });
  assert.equal(passing.eligible, true);
  assert.equal(passing.passedCount, 8);
  assert.equal(passing.corporateCapitalBillionVnd, 6500);
  assert.equal(passing.foreignCapitalBillionVnd, 4900);

  const overFolAndLowCap = evaluateVaspLicenseReadiness({
    charterCapitalBillionVnd: 9500,
    corporateSharePct: 70,
    institutionalSharePct: 40,
    institutionalCount: 2,
    foreignSharePct: 51,
    infoSecLevel: 3,
    itSecurityCertStaff: 9,
    securitiesLicenseStaff: 10,
    ceoExperienceYears: 3,
  });
  assert.equal(overFolAndLowCap.eligible, false);
  assert.equal(overFolAndLowCap.passedCount, 4);
});

test('Tax Estimator & Crossover Engine follow TT 32/2026/TT-BTC (0.1% turnover vs 20% net income)', () => {
  const retailLoss = estimateDigitalAssetTax({
    investorType: 'retail_vn',
    sellValueVnd: 500_000_000,
    buyCostVnd: 600_000_000,
    feeVnd: 1_000_000,
    tradesCount: 2,
  });
  assert.equal(retailLoss.vatVnd, 0);
  assert.equal(retailLoss.incomeTaxVnd, 500_000); // 0.1% still applies on sell turnover

  const corpLoss = estimateDigitalAssetTax({
    investorType: 'enterprise_vn',
    sellValueVnd: 500_000_000,
    buyCostVnd: 600_000_000,
    feeVnd: 1_000_000,
    tradesCount: 2,
  });
  assert.equal(corpLoss.incomeTaxVnd, 0); // No CIT when net profit <= 0

  // High-return HODL: Retail 0.1% beats Enterprise 20%
  const hodlCmp = compareTaxStrategies({
    capitalMillionVnd: 1000,
    annualTurnovers: 2,
    grossReturnPerTurnPct: 20,
    exchangeFeePerSidePct: 0.1,
  });
  assert.equal(hodlCmp.recommendedModel, 'retail_01_pct');
  assert.ok(hodlCmp.retailTaxVnd < hodlCmp.enterpriseTaxVnd);

  // High-frequency thin-margin scalper: Enterprise 20% beats Retail 0.1% turnover tax
  const scalperCmp = compareTaxStrategies({
    capitalMillionVnd: 1000,
    annualTurnovers: 150,
    grossReturnPerTurnPct: 0.35,
    exchangeFeePerSidePct: 0.05,
  });
  assert.equal(scalperCmp.recommendedModel, 'enterprise_20_pct');
  assert.ok(scalperCmp.enterpriseTaxVnd < scalperCmp.retailTaxVnd);
});

test('Sanctions & AML Radar enforce ND 284/2026 (individual = 1/2 org), BLHS brackets & 400M/500M/$1000 AML flags', () => {
  const indUnlicensed = diagnoseLegalRiskAndAml({
    actorType: 'individual',
    scenario: 'unlicensed_exchange_or_issuance',
    amountMillionVnd: 30,
    transferChannel: 'cross_border_wire',
  });
  assert.equal(indUnlicensed.adminMinVnd, 75_000_000);
  assert.equal(indUnlicensed.adminMaxVnd, 100_000_000); // Halved from 150-200M
  // 30M VND > 25.5M (~1,000 USD) triggers international wire flag
  assert.equal(indUnlicensed.amlFlags.find((f) => f.code === 'EFT-INTL-1000USD')?.triggered, true);
  assert.equal(indUnlicensed.amlFlags.find((f) => f.code === 'CTR-400M')?.triggered, false);

  const payment35B = diagnoseLegalRiskAndAml({
    actorType: 'organization',
    scenario: 'crypto_payment_goods',
    amountMillionVnd: 3500,
    transferChannel: 'domestic_bank',
  });
  assert.equal(payment35B.severity, 'criminal_danger');
  assert.match(payment35B.criminalExposureText ?? '', /12 năm đến 20 năm/);
  assert.equal(payment35B.amlFlags.find((f) => f.code === 'CTR-400M')?.triggered, true);
  assert.equal(payment35B.amlFlags.find((f) => f.code === 'EFT-DOM-500M')?.triggered, true);
});

test('Routes, Sitemap, and SSR include all 7 legal sub-paths', () => {
  const appSrc = fs.readFileSync(path.join(ROOT, 'src/App.tsx'), 'utf8');
  const sitemapSrc = fs.readFileSync(path.join(ROOT, 'api/sitemap.php'), 'utf8');
  const ssrSrc = fs.readFileSync(path.join(ROOT, 'api/ssr_render.php'), 'utf8');

  assert.ok(appSrc.includes('path="/phap-ly-tai-san-so/*"'));
  for (const slug of [
    '/phap-ly-tai-san-so/',
    '/phap-ly-tai-san-so/con-so-mo-phong/',
    '/phap-ly-tai-san-so/he-thong-van-ban/',
    '/phap-ly-tai-san-so/phan-tich-chuyen-sau/',
    '/phap-ly-tai-san-so/thue-ke-toan/',
    '/phap-ly-tai-san-so/che-tai-tuan-thu/',
    '/phap-ly-tai-san-so/lo-trinh-phap-ly/',
  ]) {
    assert.ok(sitemapSrc.includes(`'${slug}'`), `Sitemap missing ${slug}`);
  }
  assert.ok(ssrSrc.includes("'con-so-mo-phong'"));
});
