import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  backtestSignal,
  bestThreshold,
  buildBm25,
  buildKeyword,
  buildTree,
  buildTsDataset,
  confusion,
  evaluateRetriever,
  fitForest,
  fitLogistic,
  fitPoly,
  makeCurveSample,
  mean,
  mse,
  permutationImportance,
  pick,
  predictForest,
  predictLogistic,
  predictTree,
  profileCsv,
  psi,
  psiLevel,
  roc,
  stratifiedSplit,
  toNumber,
  walkForward,
} from '../src/features/sim/aidata/aiModels.ts';
import {
  cleanData,
  costPer1k,
  creditFromLines,
  makeDirty,
  parseGermanLine,
  pricesFromFeed,
  seriesFromFeed,
  syntheticCredit,
  syntheticSeries,
} from '../src/features/sim/aidata/aiData.ts';
import { AI_FAQ, AI_MODULES, AI_QUIZZES, RAG_EVAL_QUERIES } from '../src/features/sim/aidata/aiContent.ts';

const ROOT = process.cwd();
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

test('German Credit line parser builds 13 features, drops sex/foreign-worker fields and maps bad = 1', () => {
  const r = parseGermanLine('A11 6 A34 A43 1169 A65 A75 4 A93 A101 4 A121 67 A143 A152 2 A173 1 A192 A201 1');
  assert.ok(r);
  assert.equal(r.x.length, 13);
  assert.deepEqual(r.x.slice(0, 5), [6, 1169, 4, 67, 2]);
  assert.equal(r.x[5], 1); // A11 tài khoản âm
  assert.equal(r.x[7], 1); // A34
  assert.equal(r.x[11], 1); // A152 sở hữu nhà
  assert.equal(r.y, 0);
  assert.equal(parseGermanLine('A12 48 A32 A43 5951 A61 A73 2 A92 A101 2 A121 22 A143 A152 1 A173 1 A191 A201 2').y, 1);
  assert.equal(parseGermanLine('bad line'), null);
  assert.equal(creditFromLines(['x']), null);
});

test('Logistic regression (IRLS) learns the synthetic credit signal; ROC/AUC and cost-optimal cut-off behave', () => {
  const c = syntheticCredit();
  assert.equal(c.X.length, 1000);
  const bad = mean(c.y);
  assert.ok(bad > 0.22 && bad < 0.4, `bad rate ${bad}`);
  const { train, test: te } = stratifiedSplit(c.y, 0.3, 42);
  assert.equal(train.length + te.length, 1000);
  const m = fitLogistic(pick(c.X, train), pick(c.y, train), 0.01);
  const p = predictLogistic(m, pick(c.X, te));
  const y = pick(c.y, te);
  const auc = roc(p, y).auc;
  assert.ok(auc > 0.68 && auc < 0.95, `auc ${auc}`);
  // AUC của điểm ngẫu nhiên ~ 0,5; đảo dấu điểm số → 1 − AUC.
  assert.ok(Math.abs(roc(p.map((v) => 1 - v), y).auc - (1 - auc)) < 1e-9);
  const best = bestThreshold(p, y, 5, 1);
  assert.ok(best.thr < 0.4, `cost-optimal cut-off ${best.thr} should sit well below 0.5 when FN costs 5×`);
  const c50 = confusion(p, y, 0.5);
  assert.ok(best.cost <= c50.fn * 5 + c50.fp * 1);
  const allApprove = confusion(p.map(() => 0), y, 0.5);
  assert.equal(allApprove.recall, 0);
});

test('CART overfits with depth while a random forest generalises; permutation importance is finite', () => {
  const c = syntheticCredit(3);
  const { train, test: te } = stratifiedSplit(c.y, 0.3, 1);
  const X = pick(c.X, train);
  const y = pick(c.y, train);
  const tX = pick(c.X, te);
  const tY = pick(c.y, te);
  const deep = buildTree(X, y, X.map((_, i) => i), { maxDepth: 12, minLeaf: 1 });
  const trainAcc = confusion(X.map((x) => predictTree(deep, x)), y, 0.5).accuracy;
  assert.ok(trainAcc > 0.9, `deep tree train accuracy ${trainAcc}`);
  const deepAuc = roc(tX.map((x) => predictTree(deep, x)), tY).auc;
  const forest = fitForest(X, y, 40, 6, 5, 7);
  const forestAuc = roc(tX.map((x) => predictForest(forest, x)), tY).auc;
  assert.ok(forestAuc > deepAuc, `forest ${forestAuc} vs deep tree ${deepAuc}`);
  const imp = permutationImportance((M) => M.map((x) => predictForest(forest, x)), tX, tY, 2);
  assert.equal(imp.length, 13);
  assert.ok(imp.every(Number.isFinite));
});

test('Polynomial regression: high degree overfits, ridge helps', () => {
  const tr = makeCurveSample(30, 0.3, 1);
  const te = makeCurveSample(300, 0.3, 2);
  const d3 = fitPoly(tr.xs, tr.ys, 3, 0);
  const d15 = fitPoly(tr.xs, tr.ys, 15, 0);
  assert.ok(mse(d15, tr.xs, tr.ys) < mse(d3, tr.xs, tr.ys));
  assert.ok(mse(d15, te.xs, te.ys) > mse(d3, te.xs, te.ys));
  const d15r = fitPoly(tr.xs, tr.ys, 15, 1e-3);
  assert.ok(mse(d15r, te.xs, te.ys) < mse(d15, te.xs, te.ys));
});

test('Time-series leakage inflates accuracy; walk-forward and backtest run', () => {
  const s = syntheticSeries('btc', 900);
  const clean = buildTsDataset(s.close, s.dates, false);
  const leaky = buildTsDataset(s.close, s.dates, true);
  assert.equal(clean.X[0].length, 5);
  assert.equal(leaky.X[0].length, 6);
  const wfClean = walkForward(clean, 0.6, 20, 0.01);
  const wfLeaky = walkForward(leaky, 0.6, 20, 0.01);
  const accClean = confusion(wfClean.probs, clean.y.slice(wfClean.start), 0.5).accuracy;
  const accLeaky = confusion(wfLeaky.probs, leaky.y.slice(wfLeaky.start), 0.5).accuracy;
  assert.ok(accClean < 0.6, `clean accuracy ${accClean}`);
  assert.ok(accLeaky > accClean + 0.1, `leaky ${accLeaky} vs clean ${accClean}`);
  const bt = backtestSignal(wfClean.probs, clean.nextRet.slice(wfClean.start), 0.5, 0.1, 365);
  assert.equal(bt.equity.length, wfClean.probs.length + 1);
  assert.ok(bt.maxDd <= 0);
});

test('PSI is ~0 for identical samples and large for a shifted one', () => {
  const a = Array.from({ length: 500 }, (_, i) => Math.sin(i) * 10);
  assert.ok(psi(a, a).value < 1e-9);
  const shifted = a.map((v) => v + 8);
  const v = psi(a, shifted).value;
  assert.ok(v > 0.25);
  assert.equal(psiLevel(v), 'drift');
  assert.equal(psiLevel(0.05), 'stable');
});

test('Dirty-data cleaning removes duplicates, fixes unit errors and imputes', () => {
  const c = syntheticCredit();
  const dirty = makeDirty(c.X.slice(0, 400), c.y.slice(0, 400), { missingPct: 20, errorPct: 5, dupPct: 10 }, 3);
  assert.ok(dirty.X.length > 400);
  assert.ok(dirty.X.some((r) => r[1] === null));
  const cleaned = cleanData(dirty.X, dirty.y, { impute: 'median', outliers: 'rule', dedupe: true, flag: true });
  assert.ok(cleaned.X.length <= dirty.X.length);
  assert.equal(cleaned.X[0].length, 15);
  assert.ok(cleaned.X.every((r) => r.every(Number.isFinite)));
  assert.ok(Math.max(...cleaned.X.map((r) => r[3])) <= 100);
  const dropped = cleanData(dirty.X, dirty.y, { impute: 'drop', outliers: 'none', dedupe: false, flag: false });
  assert.ok(dropped.dropped > 0);
});

test('BM25 beats raw keyword retrieval on the AI Skills evaluation set; CSV profiler and price helpers work', async () => {
  const { buildSkillChunks } = await import('../src/features/sim/aidata/ragCorpus.ts');
  const docs = buildSkillChunks(80);
  const bm = evaluateRetriever(buildBm25(docs), RAG_EVAL_QUERIES, 3);
  const kw = evaluateRetriever(buildKeyword(docs), RAG_EVAL_QUERIES, 3);
  assert.ok(bm.recall >= 0.6, `BM25 recall@3 ${bm.recall}`);
  assert.ok(bm.mrr >= kw.mrr - 1e-9);
  // Mọi đáp án phải là slug có thật trong kho.
  const sources = new Set(buildSkillChunks(0).map((d) => d.source));
  RAG_EVAL_QUERIES.forEach((q) => assert.ok(sources.has(q.expect), q.expect));
  const p = profileCsv('a,b,c\n1,x,\n2,y,3\n1000,y,4\n2,y,3');
  assert.equal(p.rows, 4);
  assert.equal(p.missingCells, 1);
  assert.equal(p.duplicateRows, 1);
  assert.equal(p.columns[0].kind, 'number');
  assert.equal(toNumber('1.234,5'), 1234.5);
  assert.equal(toNumber('1,234.5'), 1234.5);
  assert.equal(pricesFromFeed([{ id: 'a/b', in: 1, out: 2 }]), null);
  const prices = pricesFromFeed(Array.from({ length: 6 }, (_, i) => ({ id: `p/m${i}`, name: `M${i}`, in: 1 + i, out: 5, cache: 0.1, ctx: 1000 })));
  assert.equal(prices.length, 6);
  assert.ok(costPer1k(prices[0], 2000, 400, 1200, true) < costPer1k(prices[0], 2000, 400, 1200, false));
  assert.equal(seriesFromFeed({ dates: ['2024-01-01'], close: [1] }), null);
});

test('Content: 7 lessons with unique slugs, 3 quiz items each, FAQ in three languages', () => {
  assert.equal(AI_MODULES.length, 7);
  assert.equal(new Set(AI_MODULES.map((m) => m.slug)).size, 7);
  AI_MODULES.forEach((m) => {
    assert.equal(AI_QUIZZES[m.id].length, 3);
    AI_QUIZZES[m.id].forEach((q) => {
      assert.ok(q.correct >= 0 && q.correct < q.options.length);
      for (const l of ['vi', 'en', 'zh']) assert.ok(q.q[l] && q.why[l]);
    });
  });
  AI_FAQ.forEach((f) => ['vi', 'en', 'zh'].forEach((l) => assert.ok(f.q[l] && f.a[l])));
});

test('AI & Data Lab is wired into App.tsx, feed, sitemap, SSR and llms.txt with matching lesson slugs', () => {
  const app = read('src/App.tsx');
  assert.match(app, /AIDataLabPage/);
  assert.match(app, /path="\/mo-phong\/ai-data-lab\/\*"/);
  const feed = read('api/market_feed.php');
  assert.match(feed, /'ai_lab'/);
  assert.match(feed, /core\/ai_lab\.php/);
  const sitemap = read('api/sitemap.php');
  const ssr = read('api/ssr_render.php');
  assert.match(sitemap, /\/mo-phong\/ai-data-lab\//);
  for (const m of AI_MODULES) {
    assert.ok(sitemap.includes(`'/mo-phong/ai-data-lab/${m.slug}/'`), `sitemap missing ${m.slug}`);
    assert.ok(ssr.includes(`'${m.slug}' => [`), `ssr missing ${m.slug}`);
  }
  assert.match(read('api/llms.php'), /\/mo-phong\/ai-data-lab\//);
});
