import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  auditAcademicManuscript,
  buildAcademicDatabaseQueries,
  COUNCIL_TIERS,
  evaluatePsychometrics,
  evaluateResearchGap,
  RESEARCH_TOPIC_PRESETS,
  REVIEWER_PERSONAS,
  runFourRoundPeerReview,
  SAMPLE_MANUSCRIPTS,
} from '../src/features/sim/academicCouncilService.ts';

const ROOT = process.cwd();

test('Research Gap engine flags context-only amateur trap on Q1 while calibrating undergrad tier', () => {
  const q1Tier = COUNCIL_TIERS.find((t) => t.id === 'q1_journal');
  const undergradTier = COUNCIL_TIERS.find((t) => t.id === 'undergrad_thesis');
  assert.ok(q1Tier && undergradTier);

  const q1Amateur = evaluateResearchGap({
    tier: q1Tier,
    gapType: 'context_only_amateur',
    soWhatScore: 6,
    jargonOverlapPct: 20,
    hasMediatorOrModerator: false,
    hasAlignmentChain: true,
    verifiedPrimarySourcesCount: 6,
  });
  assert.equal(q1Amateur.verdict, 'desk_reject_trap');
  assert.ok(q1Amateur.deskRejectRiskPct >= 75);

  const q1Strong = evaluateResearchGap({
    tier: q1Tier,
    gapType: 'theoretical',
    soWhatScore: 9,
    jargonOverlapPct: 10,
    hasMediatorOrModerator: true,
    hasAlignmentChain: true,
    verifiedPrimarySourcesCount: 10,
  });
  assert.equal(q1Strong.verdict, 'strong_pass');
  assert.ok(q1Strong.deskRejectRiskPct < 35);

  const ugAmateur = evaluateResearchGap({
    tier: undergradTier,
    gapType: 'context_only_amateur',
    soWhatScore: 6,
    jargonOverlapPct: 15,
    hasMediatorOrModerator: false,
    hasAlignmentChain: true,
    verifiedPrimarySourcesCount: 5,
  });
  assert.notEqual(ugAmateur.verdict, 'desk_reject_trap');
});

test('Scopus and Web of Science query builder formats Boolean strings properly', () => {
  const { scopusQuery, wosQuery } = buildAcademicDatabaseQueries('AI trust, digital banking, fintech', 2023);
  assert.match(scopusQuery, /^TITLE-ABS-KEY\(/);
  assert.match(scopusQuery, /PUBYEAR > 2022/);
  assert.match(wosQuery, /^TS=\(/);
  assert.match(wosQuery, /PY=\(2023-2026\)/);
});

test('Psychometrics computes Statistical Power, CR, AVE, HTMT and causal overclaim flag', () => {
  const q1Tier = COUNCIL_TIERS.find((t) => t.id === 'q1_journal');
  assert.ok(q1Tier);

  const strong = evaluatePsychometrics({
    tier: q1Tier,
    sampleN: 400,
    arrowsK: 4,
    effectSizeF2: 0.15,
    avgFactorLoading: 0.8,
    itemsPerConstruct: 4,
    interConstructCorr: 0.52,
    maxVif: 2.0,
    dataDesign: 'multi_wave_lagged',
    causalStrategy: 'iv_2sls_gmm',
    claimsCausality: false,
  });
  assert.ok(strong.statisticalPowerPct >= 80);
  assert.ok(strong.compositeReliability >= 0.85);
  assert.ok(strong.ave >= 0.6);
  assert.ok(strong.htmtRatio < 0.85);
  assert.equal(strong.causalOverclaimFlag, false);

  const weak = evaluatePsychometrics({
    tier: q1Tier,
    sampleN: 80,
    arrowsK: 6,
    effectSizeF2: 0.05,
    avgFactorLoading: 0.55,
    itemsPerConstruct: 3,
    interConstructCorr: 0.78,
    maxVif: 5.8,
    dataDesign: 'cross_sectional_single',
    causalStrategy: 'ols_pls_basic',
    claimsCausality: true,
  });
  assert.equal(weak.causalOverclaimFlag, true);
  assert.ok(weak.ave < 0.5);
  assert.ok(weak.psychometricScore < strong.psychometricScore);
});

test('APA 7 & De-AI Manuscript Auditor catches orphan citations, AI cliches, and clean benchmark', () => {
  const studentSample = SAMPLE_MANUSCRIPTS[0];
  const studentAudit = auditAcademicManuscript({
    bodyText: studentSample.bodyText,
    referenceList: studentSample.referenceList,
    vnAuthorStyle: 'full_name_vn',
  });
  assert.ok(studentAudit.orphanInText.length >= 1);
  assert.ok(studentAudit.apaViolationsCount >= 2);
  assert.ok(studentAudit.detectedDois.length >= 2);

  const aiSample = SAMPLE_MANUSCRIPTS[1];
  const aiAudit = auditAcademicManuscript({
    bodyText: aiSample.bodyText,
    referenceList: aiSample.referenceList,
    vnAuthorStyle: 'surname_initial_intl',
  });
  assert.ok(aiAudit.aiClichesFound.length >= 4);
  assert.ok(aiAudit.hedgingFlagsFound.length >= 1);
  assert.ok(aiAudit.uncountableErrorsFound.length >= 2);

  const cleanSample = SAMPLE_MANUSCRIPTS[2];
  const cleanAudit = auditAcademicManuscript({
    bodyText: cleanSample.bodyText,
    referenceList: cleanSample.referenceList,
    vnAuthorStyle: 'surname_initial_intl',
  });
  assert.equal(cleanAudit.orphanInText.length, 0);
  assert.equal(cleanAudit.aiClichesFound.length, 0);
  assert.equal(cleanAudit.integrityScore, 100);
});

test('4-Round Peer Review Arena evaluates all 4 rounds and rewards strong manuscripts', () => {
  const q1Tier = COUNCIL_TIERS.find((t) => t.id === 'q1_journal');
  const persona = REVIEWER_PERSONAS[0];
  assert.ok(q1Tier && persona);
  assert.equal(RESEARCH_TOPIC_PRESETS.length, 5);

  const gapEval = evaluateResearchGap({
    tier: q1Tier,
    gapType: 'theoretical',
    soWhatScore: 9,
    jargonOverlapPct: 10,
    hasMediatorOrModerator: true,
    hasAlignmentChain: true,
    verifiedPrimarySourcesCount: 10,
  });
  const psychEval = evaluatePsychometrics({
    tier: q1Tier,
    sampleN: 420,
    arrowsK: 4,
    effectSizeF2: 0.18,
    avgFactorLoading: 0.82,
    itemsPerConstruct: 4,
    interConstructCorr: 0.48,
    maxVif: 1.8,
    dataDesign: 'multi_wave_lagged',
    causalStrategy: 'iv_2sls_gmm',
    claimsCausality: false,
  });
  const auditEval = auditAcademicManuscript({
    bodyText: SAMPLE_MANUSCRIPTS[2].bodyText,
    referenceList: SAMPLE_MANUSCRIPTS[2].referenceList,
    vnAuthorStyle: 'surname_initial_intl',
  });

  const arena = runFourRoundPeerReview({
    tier: q1Tier,
    gapEval,
    psychEval,
    auditEval,
    persona,
    revisionStrategy: 'robustness_point_by_point',
  });
  assert.equal(arena.rounds.length, 4);
  assert.equal(arena.passedBenchmark, true);
  assert.equal(arena.verdict, 'accepted');
});

test('Route, Sitemap, SSR, and llms.txt integrate /mo-phong/hoi-dong-khoa-hoc/', () => {
  const app = fs.readFileSync(path.join(ROOT, 'src/App.tsx'), 'utf8');
  assert.match(app, /path="\/mo-phong\/hoi-dong-khoa-hoc\/\*"/);

  const sitemap = fs.readFileSync(path.join(ROOT, 'api/sitemap.php'), 'utf8');
  assert.match(sitemap, /\/mo-phong\/hoi-dong-khoa-hoc\//);

  const ssr = fs.readFileSync(path.join(ROOT, 'api/ssr_render.php'), 'utf8');
  assert.match(ssr, /hoi-dong-khoa-hoc/);

  const llms = fs.readFileSync(path.join(ROOT, 'api/llms.php'), 'utf8');
  assert.match(llms, /\/mo-phong\/hoi-dong-khoa-hoc\//);
});
