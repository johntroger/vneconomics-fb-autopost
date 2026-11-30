import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  AI_DATASET_PRESETS,
  analyzeCsvText,
  evaluateAgenticRag,
  evaluateDataPipeline,
  evaluateMlEconometrics,
  evaluateMlopsStress,
  MLOPS_CRISIS_SCENARIOS,
  runFourEpochAiSprint,
} from '../src/features/sim/aiDataModelsService.ts';

const ROOT = process.cwd();

test('Data-Centric Pipeline detects look-ahead leakage on time-series random split and improves with clean scaling', () => {
  const sme = AI_DATASET_PRESETS[0];
  const cleanPipe = evaluateDataPipeline({
    dataset: sme,
    sampleSize: 80_000,
    imputation: 'knn_mice',
    winsorizePct: 2,
    labelDenoisingPct: 80,
    imbalance: 'class_weights',
    vifPruning: true,
    splitStrategy: 'chronological',
  });
  assert.equal(cleanPipe.diagnosis, 'optimal');
  assert.ok(cleanPipe.outOfSampleScore > 75);
  assert.equal(cleanPipe.learningCurve.length, 7);

  const leakyPipe = evaluateDataPipeline({
    dataset: sme,
    sampleSize: 80_000,
    imputation: 'knn_mice',
    winsorizePct: 2,
    labelDenoisingPct: 80,
    imbalance: 'class_weights',
    vifPruning: true,
    splitStrategy: 'random',
  });
  assert.equal(leakyPipe.diagnosis, 'leakage_trap');
  assert.ok(leakyPipe.leakageRiskPct > 20);
  assert.ok(leakyPipe.outOfSampleScore < cleanPipe.outOfSampleScore);
});

test('Econometric ML computes ROC/AUC, detects Accuracy Paradox, and optimizes profit threshold', () => {
  const aml = AI_DATASET_PRESETS.find((d) => d.id === 'onchain_aml');
  assert.ok(aml);
  const pipe = evaluateDataPipeline({
    dataset: aml,
    sampleSize: 50_000,
    imputation: 'knn_mice',
    winsorizePct: 2,
    labelDenoisingPct: 75,
    imbalance: 'smote',
    vifPruning: true,
    splitStrategy: 'chronological',
  });

  const highThresh = evaluateMlEconometrics({
    dataset: aml,
    pipeline: pipe,
    arch: 'xgboost',
    threshold: 0.92,
    regLambda: 2.0,
    imbalance: 'smote',
    tpValueM: aml.defaultCostMatrix.tpValueM,
    fpCostM: aml.defaultCostMatrix.fpCostM,
    fnCostM: aml.defaultCostMatrix.fnCostM,
  });

  const optThresh = evaluateMlEconometrics({
    dataset: aml,
    pipeline: pipe,
    arch: 'xgboost',
    threshold: highThresh.optimalThreshold,
    regLambda: 2.0,
    imbalance: 'smote',
    tpValueM: aml.defaultCostMatrix.tpValueM,
    fpCostM: aml.defaultCostMatrix.fpCostM,
    fnCostM: aml.defaultCostMatrix.fnCostM,
  });

  assert.ok(highThresh.auc > 0.7 && highThresh.auc < 1);
  assert.ok(optThresh.expectedProfitM >= highThresh.expectedProfitM);
  assert.equal(highThresh.shapFeatures.length, 5);
});

test('Agentic RAG models SKILL.md grounding, Prompt Caching savings, and Lost-in-the-Middle penalty', () => {
  const optimalRag = evaluateAgenticRag({
    attachedSkillCount: 2,
    chunkSize: 512,
    topK: 5,
    hybridSearch: true,
    promptCaching: true,
    temperature: 0.2,
    modelTier: 'flash',
  });

  const bloatedRag = evaluateAgenticRag({
    attachedSkillCount: 0,
    chunkSize: 2048,
    topK: 20,
    hybridSearch: false,
    promptCaching: false,
    temperature: 1.1,
    modelTier: 'flash',
  });

  assert.ok(optimalRag.groundedFactualityPct > bloatedRag.groundedFactualityPct);
  assert.ok(optimalRag.hallucinationRatePct < bloatedRag.hallucinationRatePct);
  assert.ok(optimalRag.costPer1kQueriesUsd < bloatedRag.costPer1kQueriesUsd);
  assert.ok(bloatedRag.lostInMiddlePenaltyPct > optimalRag.lostInMiddlePenaltyPct);
  assert.equal(optimalRag.tierBenchmarks.length, 3);
});

test('MLOps Drift Stress-Test, 4-Epoch Sprint, and Local CSV Profiler work accurately', () => {
  const sme = AI_DATASET_PRESETS[0];
  const pipe = evaluateDataPipeline({
    dataset: sme,
    sampleSize: 100_000,
    imputation: 'knn_mice',
    winsorizePct: 2,
    labelDenoisingPct: 85,
    imbalance: 'class_weights',
    vifPruning: true,
    splitStrategy: 'chronological',
  });
  const ml = evaluateMlEconometrics({
    dataset: sme,
    pipeline: pipe,
    arch: 'xgboost',
    threshold: 0.45,
    regLambda: 2.0,
    imbalance: 'class_weights',
    tpValueM: sme.defaultCostMatrix.tpValueM,
    fpCostM: sme.defaultCostMatrix.fpCostM,
    fnCostM: sme.defaultCostMatrix.fnCostM,
  });
  const rag = evaluateAgenticRag({
    attachedSkillCount: 2,
    chunkSize: 512,
    topK: 5,
    hybridSearch: true,
    promptCaching: true,
    temperature: 0.2,
    modelTier: 'flash',
  });

  const conceptDrift = MLOPS_CRISIS_SCENARIOS.find((c) => c.id === 'concept_drift');
  assert.ok(conceptDrift);
  const staticStress = evaluateMlopsStress({
    mlEval: ml,
    ragEval: rag,
    crisis: conceptDrift,
    retrainingWindow: 'static',
    guardrailEnabled: false,
  });
  const slidingStress = evaluateMlopsStress({
    mlEval: ml,
    ragEval: rag,
    crisis: conceptDrift,
    retrainingWindow: 'sliding_30d',
    guardrailEnabled: true,
  });

  assert.ok(slidingStress.psi < staticStress.psi);
  assert.ok(slidingStress.stressedF1Pct > staticStress.stressedF1Pct);

  const sprint = runFourEpochAiSprint({
    mlEval: ml,
    ragEval: rag,
    crisis: MLOPS_CRISIS_SCENARIOS[0],
    retrainingWindow: 'sliding_30d',
    guardrailEnabled: true,
  });
  assert.equal(sprint.epochs.length, 4);

  const csv = analyzeCsvText('firm,dscr,debt\nA,1.4,0.5\nB,,0.8');
  assert.ok(csv !== null);
  assert.equal(csv.rowCount, 2);
  assert.equal(csv.colCount, 3);
  assert.equal(csv.missingCells, 1);
});

test('AIDataLabPage is wired into App.tsx, sitemap.php, llms.php, and ssr_render.php', () => {
  const app = fs.readFileSync(path.join(ROOT, 'src/App.tsx'), 'utf8');
  assert.match(app, /AIDataLabPage/);
  assert.match(app, /path="\/mo-phong\/ai-data-lab\/\*"/);

  const sitemap = fs.readFileSync(path.join(ROOT, 'api/sitemap.php'), 'utf8');
  assert.match(sitemap, /\/mo-phong\/ai-data-lab\//);

  const ssr = fs.readFileSync(path.join(ROOT, 'api/ssr_render.php'), 'utf8');
  assert.match(ssr, /ai-data-lab/);

  const llms = fs.readFileSync(path.join(ROOT, 'api/llms.php'), 'utf8');
  assert.match(llms, /\/mo-phong\/ai-data-lab\//);
});
