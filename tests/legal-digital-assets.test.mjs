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
import {
  VBPL_FILES,
  ARTICLE_33A_SUSPICIOUS_SIGNS,
  resolvePrimaryVbpl,
  resolveVbplMatches,
} from '../src/features/legal/vbplRegistry.ts';
import {
  getLegalDocuments,
  getLegalAnalysisThemes,
  getLegalTimeline,
  getComplianceProfiles,
  getLegalFaqs,
  getLegalLevelMeta,
  getLegalTopicMeta,
} from '../src/features/legal/i18n/legalDataI18n.ts';
import {
  getKeyNumberCategoryMeta,
  getLegalKeyNumbers,
  getViolationScenarios,
  getVbplFiles,
  getArticle33aSigns,
  getPersonalActivitiesMatrix,
} from '../src/features/legal/i18n/legalQuantI18n.ts';

const ROOT = process.cwd();

test('Vietnam Digital Asset Legal Hub exports complete verified corpus, 15 VBPL files & 15 Article 33a signs', () => {
  assert.equal(LEGAL_DOCUMENTS.length, 15);
  assert.equal(LEGAL_ANALYSIS_THEMES.length, 6);
  assert.equal(LEGAL_KEY_NUMBERS.length, 18);
  assert.equal(VBPL_FILES.length, 15);
  assert.equal(ARTICLE_33A_SUSPICIOUS_SIGNS.length, 15);

  // Every VBPL download file and forms zip must physically exist in public/
  for (const doc of VBPL_FILES) {
    const absFile = path.join(ROOT, 'public', doc.downloadUrl.replace(/^\//, ''));
    assert.equal(fs.existsSync(absFile), true, `Missing downloadable VBPL file: ${absFile}`);
    if (doc.formsZipUrl) {
      const absForms = path.join(ROOT, 'public', doc.formsZipUrl.replace(/^\//, ''));
      assert.equal(fs.existsSync(absForms), true, `Missing forms bundle: ${absForms}`);
    }
  }

  // Citation resolver automatically maps legal citations to official download files
  assert.equal(resolvePrimaryVbpl('Điều 46 Luật 71/2025/QH15')?.id, 'luat-71-2025-qh15');
  assert.equal(resolvePrimaryVbpl('Điều 33a Luật 23/2026/QH16')?.id, 'luat-23-2026-qh16');
  assert.equal(resolvePrimaryVbpl('Quyết định 96/QĐ-BTC')?.id, 'qd-96-qd-btc');
  assert.equal(resolveVbplMatches('Thông tư 32/2026/TT-BTC & Thông tư 41/2026/TT-BTC').length, 2);
});

test('VASP License Evaluator enforces exact NQ 05/2025/NQ-CP thresholds (10,000B, >=65%, >35%, <=49%, L4, 10+10 staff)', () => {
  // Exact 35% fails because Clause 3a Art 8 requires STRICTLY GREATER THAN 35% ("trên 35%")
  const exactly35 = evaluateVaspLicenseReadiness({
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
  assert.equal(exactly35.eligible, false);
  assert.equal(exactly35.passedCount, 7);

  const passing = evaluateVaspLicenseReadiness({
    charterCapitalBillionVnd: 10000,
    corporateSharePct: 65,
    institutionalSharePct: 36,
    institutionalCount: 2,
    foreignSharePct: 49,
    infoSecLevel: 4,
    itSecurityCertStaff: 10,
    securitiesLicenseStaff: 10,
    ceoExperienceYears: 2,
  });
  assert.equal(passing.eligible, true);
  assert.equal(passing.passedCount, 8);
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
  assert.equal(retailLoss.incomeTaxVnd, 500_000);

  const hodlCmp = compareTaxStrategies({
    capitalMillionVnd: 1000,
    annualTurnovers: 2,
    grossReturnPerTurnPct: 20,
    exchangeFeePerSidePct: 0.1,
  });
  assert.equal(hodlCmp.recommendedModel, 'retail_01_pct');

  const scalperCmp = compareTaxStrategies({
    capitalMillionVnd: 1000,
    annualTurnovers: 150,
    grossReturnPerTurnPct: 0.35,
    exchangeFeePerSidePct: 0.05,
  });
  assert.equal(scalperCmp.recommendedModel, 'enterprise_20_pct');
});

test('Sanctions & AML Radar enforce ND 284/2026 (Art 7.4: 180-200M org / 90-100M ind), BLHS & AML thresholds', () => {
  const indUnlicensed = diagnoseLegalRiskAndAml({
    actorType: 'individual',
    scenario: 'unlicensed_exchange_or_issuance',
    amountMillionVnd: 30,
    transferChannel: 'cross_border_wire',
  });
  assert.equal(indUnlicensed.adminMinVnd, 90_000_000);
  assert.equal(indUnlicensed.adminMaxVnd, 100_000_000);
  assert.equal(indUnlicensed.amlFlags.find((f) => f.code === 'EFT-INTL-1000USD')?.triggered, true);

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

test('Routes, Sitemap, and SSR include Personal, Organization, and all 9 legal sub-paths', () => {
  const appSrc = fs.readFileSync(path.join(ROOT, 'src/App.tsx'), 'utf8');
  const sitemapSrc = fs.readFileSync(path.join(ROOT, 'api/sitemap.php'), 'utf8');
  const ssrSrc = fs.readFileSync(path.join(ROOT, 'api/ssr_render.php'), 'utf8');

  assert.ok(appSrc.includes('path="/phap-ly-tai-san-so/*"'));
  for (const slug of [
    '/phap-ly-tai-san-so/',
    '/phap-ly-tai-san-so/ca-nhan/',
    '/phap-ly-tai-san-so/lo-trinh-chuyen-doi-ca-nhan/',
    '/phap-ly-tai-san-so/to-chuc/',
    '/phap-ly-tai-san-so/con-so-mo-phong/',
    '/phap-ly-tai-san-so/he-thong-van-ban/',
    '/phap-ly-tai-san-so/phan-tich-chuyen-sau/',
    '/phap-ly-tai-san-so/thue-ke-toan/',
    '/phap-ly-tai-san-so/che-tai-tuan-thu/',
    '/phap-ly-tai-san-so/lo-trinh-phap-ly/',
  ]) {
    assert.ok(sitemapSrc.includes(`'${slug}'`), `Sitemap missing ${slug}`);
  }
  assert.ok(ssrSrc.includes("'ca-nhan'"));
  assert.ok(ssrSrc.includes("'lo-trinh-chuyen-doi-ca-nhan'"));
  assert.ok(ssrSrc.includes("'to-chuc'"));
  const transitionDataSrc = fs.readFileSync(
    path.join(ROOT, 'src/features/legal/personalTransitionData.ts'),
    'utf8',
  );
  assert.ok(transitionDataSrc.includes('2026-12-24'));
  assert.ok(transitionDataSrc.includes('2027-06-24'));
});

test('Trilingual i18n (VI/EN/ZH) covers all legal datasets and citation downloads without Vietnamese leakage', () => {
  for (const lang of ['vi', 'en', 'zh']) {
    assert.equal(getLegalDocuments(lang).length, 15, `docs count for ${lang}`);
    assert.equal(getLegalAnalysisThemes(lang).length, 6, `themes count for ${lang}`);
    assert.equal(getLegalTimeline(lang).length, 8, `timeline count for ${lang}`);
    assert.equal(getComplianceProfiles(lang).length, 4, `profiles count for ${lang}`);
    assert.equal(getLegalFaqs(lang).length, 6, `faqs count for ${lang}`);
    assert.equal(getLegalKeyNumbers(lang).length, 18, `key numbers count for ${lang}`);
    assert.equal(getViolationScenarios(lang).length, 10, `scenarios count for ${lang}`);
    assert.equal(getVbplFiles(lang).length, 15, `vbpl count for ${lang}`);
    assert.equal(getArticle33aSigns(lang).length, 15, `art33a count for ${lang}`);
    assert.equal(getPersonalActivitiesMatrix(lang).length, 12, `activities count for ${lang}`);
    assert.equal(Object.keys(getLegalLevelMeta(lang)).length, 6);
    assert.equal(Object.keys(getLegalTopicMeta(lang)).length, 7);
    assert.equal(Object.keys(getKeyNumberCategoryMeta(lang)).length, 5);
  }

  // EN and ZH summaries & titles must differ from VI
  assert.notEqual(getLegalDocuments('en')[0].shortTitle, getLegalDocuments('vi')[0].shortTitle);
  assert.notEqual(getLegalDocuments('zh')[0].shortTitle, getLegalDocuments('vi')[0].shortTitle);
  assert.notEqual(getPersonalActivitiesMatrix('en')[0].title, getPersonalActivitiesMatrix('vi')[0].title);
  assert.notEqual(getPersonalActivitiesMatrix('zh')[0].title, getPersonalActivitiesMatrix('vi')[0].title);

  // ZH entries must contain Chinese characters
  assert.match(getLegalDocuments('zh')[0].summary, /[\u4e00-\u9fff]/);
  assert.match(getArticle33aSigns('zh')[0].title, /[\u4e00-\u9fff]/);
  assert.match(getPersonalActivitiesMatrix('zh')[0].afterJun24_2027, /[\u4e00-\u9fff]/);

  // Citation resolver works for EN & ZH citations too
  assert.equal(resolvePrimaryVbpl('Decree 284/2026/ND-CP')?.id, 'nd-284-2026-nd-cp');
  assert.equal(resolvePrimaryVbpl('Decision 96/QD-BTC')?.id, 'qd-96-qd-btc');
  assert.equal(resolvePrimaryVbpl('Article 33a Law 23/2026/QH16')?.id, 'luat-23-2026-qh16');
  assert.equal(resolvePrimaryVbpl('第33a条 23/2026/QH16')?.id, 'luat-23-2026-qh16');
});
