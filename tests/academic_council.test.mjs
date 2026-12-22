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
import * as m from '../src/features/sim/council/acModels.ts';
import { AC_FAQ, AC_MODULES, AC_QUIZZES } from '../src/features/sim/council/acContent.ts';
import { ARENA_CASES, ARENA_PASS, scoreArena } from '../src/features/sim/council/acCases.ts';
import { buildLandscape, doiOf, judgeRef, toWork } from '../src/features/sim/council/crossref.ts';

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
  assert.match(wosQuery, /PY=\(2023-20\d{2}\)/);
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

const near = (a, b, tol) => assert.ok(Math.abs(a - b) <= tol, `${a} vs ${b}`);
const LANGS = ['vi', 'en', 'zh'];
const assertTri = (t, where) => LANGS.forEach((l) => assert.ok(typeof t?.[l] === 'string' && t[l].trim(), `${where} missing ${l}`));

test('Council lab: 9 unique lessons, sitemap (twice) and SSR list every slug, content is trilingual', () => {
  assert.equal(AC_MODULES.length, 9);
  assert.equal(new Set(AC_MODULES.map((x) => x.slug)).size, 9);
  const sitemap = fs.readFileSync(path.join(ROOT, 'api/sitemap.php'), 'utf8');
  const ssr = fs.readFileSync(path.join(ROOT, 'api/ssr_render.php'), 'utf8');
  for (const x of AC_MODULES) {
    assert.equal(sitemap.split(`'/mo-phong/hoi-dong-khoa-hoc/${x.slug}/'`).length - 1, 2, x.slug);
    assert.ok(ssr.includes(`'${x.slug}' => [`), x.slug);
    assertTri(x.title, x.id);
    assertTri(x.summary, x.id);
    for (const l of LANGS) assert.ok(ssr.includes(x.title[l].replace(/'/g, "\\'")), `SSR title ${x.id} ${l}`);
    if (x.id === 'arena') continue;
    assert.ok(AC_QUIZZES[x.id].length >= 2);
    for (const q of AC_QUIZZES[x.id]) {
      assertTri(q.q, x.id);
      assertTri(q.why, x.id);
      q.options.forEach((o) => assertTri(o, x.id));
      assert.ok(q.correct >= 0 && q.correct < q.options.length);
    }
  }
  AC_FAQ.forEach((f) => (assertTri(f.q, 'faq'), assertTri(f.a, 'faq')));
});

test('Statistics match published reference values', () => {
  near(m.tTwoSided(2.2, 28), 0.0362, 5e-4);
  near(m.chi2Sf(3.841, 1), 0.05, 1e-3);
  assert.equal(m.minSampleForPower(0.15, 1), 55); // G*Power: f²=0,15, 1 biến, lực 0,80
  assert.equal(m.minSampleForPower(0.15, 5, 0.8, 5), 92); // kiểm định cả mô hình 5 biến
  assert.equal(m.minSampleForPower(0.02, 3), 395);
  assert.equal(m.inverseSqrtN(0.2), 155); // Kock & Hadaya (2018), β = 0,2
});

test('GRIM, SD bounds and statcheck catch impossible numbers, including the arena case', () => {
  assert.equal(m.grim(3.47, 25).ok, false);
  assert.equal(m.grim(3.48, 25).ok, true);
  assert.equal(m.grim(3.42, 15).ok, false);
  assert.equal(m.grim(4.13, 15).ok, true);
  near(m.sdBounds(3.4, 15, 1, 5).max, 2.07, 0.06);
  assert.ok(m.sdBounds(3.4, 15, 1, 5).max < 2.6);
  near(m.tTwoSided(2.11, 41), 0.041, 6e-4); // hồ sơ "phack" báo cáo đúng
  const hits = m.statcheck('t(28) = 2,20, p = 0,004; t(41) = 2.11, p = .041');
  assert.equal(hits.length, 2);
});

test('Arena cases: power figures quoted in the notes are right', () => {
  near(m.regressionPower(60, 0.05, 6), 0.4, 0.015);
  near(m.minSampleForPower(0.05, 6), 160, 3);
  near(m.regressionPower(48, 0.0625, 1), 0.4, 0.015); // d = 0,5, 24 người mỗi nhóm
  near(1 - 0.95 ** 6, 0.26, 0.006);
});

test('Arena cases are trilingual, have one best reply, and scoring rewards precision', () => {
  assert.equal(ARENA_CASES.length, 6);
  for (const c of ARENA_CASES) {
    [c.title, c.venue, c.screeningWhy, c.recWhy, c.reply.comment, c.reply.why].forEach((t) => assertTri(t, c.id));
    c.lines.forEach((l) => (assertTri(l.t, c.id), l.flaw && assertTri(l.flaw, c.id)));
    assert.equal(c.reply.options.filter((o) => o.pts === 20).length, 1);
    const flaws = c.lines.flatMap((l, i) => (l.flaw ? [i] : []));
    assert.ok(flaws.length >= 2 && flaws.length < c.lines.length);
    const best = { screening: c.screening, marked: flaws, rec: c.rec, reply: c.reply.options.findIndex((o) => o.pts === 20) };
    assert.equal(scoreArena(c, best).total, 100);
    const all = scoreArena(c, { ...best, marked: c.lines.map((_, i) => i) });
    assert.ok(all.flaws < 35, `${c.id}: marking everything must cost points`);
    assert.equal(scoreArena(c, { ...best, marked: [], reply: 9 }).flaws, 0);
  }
  assert.equal(ARENA_PASS, 75);
});

test('Crossref judge: match, wrong DOI, retraction, missing DOI', () => {
  const base = { DOI: '10.1/x', title: ['Trust and TAM in online shopping: An integrated model'], issued: { 'date-parts': [[2003]] } };
  const line = 'Gefen, D. (2003). Trust and TAM in online shopping: An integrated model. MIS Quarterly.';
  assert.equal(judgeRef(line, toWork(base), true).status, 'ok');
  assert.equal(judgeRef(line, toWork(base), false).status, 'suggest');
  assert.equal(judgeRef('Davis, F. D. (1989). Perceived usefulness and user acceptance.', toWork(base), true).status, 'mismatch');
  assert.equal(judgeRef(line, toWork({ ...base, 'updated-by': [{ type: 'retraction' }] }), true).status, 'retracted');
  assert.equal(judgeRef(line, toWork({ ...base, 'updated-by': [{ type: 'correction' }] }), true).status, 'ok');
  assert.equal(doiOf('x https://doi.org/10.1177/1758835920922055.'), '10.1177/1758835920922055');
  const land = buildLandscape([toWork(base), toWork(base), toWork({ title: ['Trust in banks'] })], ['trust', 'online shopping']);
  assert.equal(land.works.length, 1);
});

test('Scale lesson: quoted HTMT and Harman figures are reproducible', () => {
  const run = (method) => m.analyseScale(m.simulateLikert({ n: 300, itemsPer: 4, loading: 0.65, corr: 0.5, method, weakItems: 0, seed: 21 }));
  near(run(0).htmt[0][1], 0.49, 0.006);
  near(run(0.4).htmt[0][1], 0.63, 0.006);
  near(run(0.4).harmanPct, 0.46, 0.006);
});

test('Survey CSV parser reads header and rows', () => {
  const p = m.parseScaleCsv('TR1,TR2,TR3,IN1,IN2,IN3\n5,4,5,3,3,4\n2,2,1,4,5,4\n3,3,4,2,2,1\n4,5,4,3,4,3\n1,2,1,1,2,2\n5,5,5,4,4,5\n2,3,2,2,3,2\n4,4,3,5,5,5\n3,2,3,3,3,3\n1,1,2,2,1,1');
  assert.ok(p);
});
