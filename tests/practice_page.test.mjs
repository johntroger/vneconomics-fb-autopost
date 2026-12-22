import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

// Kho lưu trữ giả để chạy engine ngoài trình duyệt
const store = new Map();
globalThis.localStorage = {
  getItem: (k) => store.get(k) ?? null,
  setItem: (k, v) => void store.set(k, String(v)),
  removeItem: (k) => void store.delete(k),
};

const ROOT = process.cwd();
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const M = await import('../src/features/practice/practiceModels.ts');
const C = await import('../src/features/practice/practiceContent.ts');
const P = await import('../src/features/practice/problems.ts');
const { QUESTION_BANK } = await import('../src/features/practice/questionBank.ts');
const E = await import('../src/features/practice/practiceEngine.ts');

const LANGS = ['vi', 'en', 'zh'];
const VI = /[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/i;
const CJK = /[\u4e00-\u9fff]/;
const pure = (s, lang, where) => {
  if (lang !== 'vi') assert.doesNotMatch(s, VI, `${where} (${lang}): ${s}`);
  if (lang !== 'zh') assert.doesNotMatch(s, CJK, `${where} (${lang}): ${s}`);
};
const near = (a, b, e = 1e-4) => assert.ok(Math.abs(a - b) <= e, `${a} vs ${b}`);
const DAY = 86_400_000;

test('FSRS-6 matches ts-fsrs 5.4.2 on a mixed review sequence', () => {
  const expected = [[2.3065, 2.1181], [10.9643, 2.1112], [1.5221, 7.3922], [3.5366, 7.3801], [16.8074, 6.4898]];
  let s = null;
  [[3, 0], [3, 2], [1, 10], [3, 1], [4, 5]].forEach(([g, t], i) => {
    s = M.fsrsNext(s, g, t);
    near(s.stability, expected[i][0]);
    near(s.difficulty, expected[i][1]);
  });
  near(M.retrievability(5, 5), 0.9, 1e-9);
  assert.deepEqual([0.8, 0.9, 0.95].map((r) => M.intervalFor(10, r)), [33, 10, 4]);
});

test('question bank: three languages, unique ids, no length cue, correct answers not pinned to one place', () => {
  assert.equal(new Set(QUESTION_BANK.map((q) => q.id)).size, QUESTION_BANK.length);
  for (const d of C.CORE_DOMAINS) assert.ok(QUESTION_BANK.filter((q) => q.d === d.id).length >= 10, d.id);
  for (const q of QUESTION_BANK) {
    for (const l of LANGS) {
      const { p, o, e } = q[l];
      assert.equal(o.length, q.vi.o.length, q.id);
      assert.ok(o.length >= 4 && new Set(o).size === o.length, q.id);
      assert.ok(q.n >= 1 && q.n < o.length, q.id);
      [p, e, ...o].forEach((s) => pure(s, l, q.id));
      const cue = M.lengthCue(o, Array.from({ length: q.n }, (_, i) => i));
      assert.ok(cue <= 1.35, `${q.id} (${l}) gives itself away by length: ${cue.toFixed(2)}`);
    }
  }
  const bank = E.getLocalizedPracticeQuestions('vi');
  const places = [0, 0, 0, 0];
  for (let seed = 0; seed < 60; seed++) {
    for (const q of E.buildQuizSession(bank, { domain: 'all', source: 'all', level: 0 }, 10, seed, new Map())) {
      const src = bank.find((b) => b.id === q.id);
      assert.deepEqual(E.correctSet(q).map((i) => q.options[i]).sort(), E.correctSet(src).map((i) => src.options[i]).sort(), 'shuffling keeps the right answer');
      if (!q.correctIndexes && q.options.length === 4) places[q.correctIndex]++;
    }
  }
  const total = places.reduce((a, b) => a + b, 0);
  places.forEach((n) => assert.ok(n / total > 0.18 && n / total < 0.32, places.join()));
});

test('problems: every template gives a finite, typeable answer in every language', () => {
  assert.equal(P.PROBLEM_TEMPLATES.length, 25);
  for (const t of P.PROBLEM_TEMPLATES) {
    for (const l of LANGS) {
      pure(t.title[l], l, t.id);
      for (let seed = 1; seed <= 60; seed++) {
        const b = P.buildProblem(t, seed * 7919, l);
        assert.ok(Number.isFinite(b.answer), `${t.id} seed ${seed}`);
        const all = [b.prompt, b.hint, b.trap, b.unit, ...b.steps];
        all.forEach((s) => {
          pure(s, l, t.id);
          assert.doesNotMatch(s, /NaN|Infinity|undefined/, `${t.id}: ${s}`);
        });
        const typed = b.answer.toLocaleString({ vi: 'vi-VN', en: 'en-US', zh: 'zh-CN' }[l], { maximumFractionDigits: b.decimals });
        assert.ok(M.numericCorrect(M.parseNumberInput(typed, l === 'vi'), b.answer, b.decimals), `${t.id}: ${typed} for ${b.answer}`);
      }
    }
  }
});

test('number input accepts both decimal styles and rejects text', () => {
  assert.deepEqual(M.parseNumberInput('1.234,5', true), [1234.5]);
  assert.deepEqual(M.parseNumberInput('1,234.5', false), [1234.5]);
  assert.deepEqual(M.parseNumberInput('0.125', true), [0.125]);
  assert.deepEqual(M.parseNumberInput('1.234', true), [1234, 1.234]);
  assert.deepEqual(M.parseNumberInput('−2,5%', true), [-2.5]);
  assert.deepEqual(M.parseNumberInput('abc', true), []);
});

test('mistakes leave only after two correct tries at least 3 days apart', () => {
  store.clear();
  const q = E.getLocalizedPracticeQuestions('vi')[0];
  E.settleAnswer(q, false);
  assert.equal(E.dueMistakes().length, 1);
  E.settleAnswer(q, true);
  assert.equal(E.dueMistakes().length, 0, 'waits after the first correct try');
  E.settleAnswer(q, true);
  assert.equal(E.openMistakes().length, 1, 'a second try on the same day does not count');
  assert.equal(E.advanceMistake(q.id, Date.now() + 3 * DAY + 1000).resolved, true);
  assert.equal(E.openMistakes().length, 0);
});

test('entries saved by the previous version still work', () => {
  store.clear();
  const day = new Date(Date.now() - 3 * DAY).toISOString();
  store.set('vne_srs_progress_v1', JSON.stringify({ rag: { slug: 'rag', repetition: 2, intervalDays: 3, easeFactor: 2.5, lastReviewedAt: day, nextReviewDate: new Date().toISOString() } }));
  store.set('vne_mistake_vault_v1', JSON.stringify([{ id: 'old', question: { id: 'old', domain: 'ai', prompt: 'p', options: ['a', 'b'], correctIndex: 1, explanation: '', diagnosticTag: 'bay-ky-thuat' }, mistakeCount: 1, resolved: false, lastMissedAt: day }]));
  assert.ok(E.isSrsDue(E.getSrsMap().rag));
  assert.equal(E.isSrsDue(undefined), false, 'a new card is not due');
  assert.ok(E.submitCardReview('rag', 3).stability > 3);
  assert.equal(E.dueMistakes().length, 1);
});

test('today session mixes due mistakes, 3 problems and unseen questions without repeats', () => {
  store.clear();
  const bank = E.getLocalizedPracticeQuestions('en');
  bank.slice(0, 6).forEach((q) => E.settleAnswer(q, false));
  const s = E.buildTodaySession(bank, 'en', 42);
  assert.equal(s.length, 10);
  assert.equal(new Set(s.map((q) => q.id)).size, 10);
  assert.equal(s.filter((q) => q.problem).length, 3);
  assert.equal(s.filter((q) => bank.slice(0, 6).some((b) => b.id === q.id)).length, 4);
});

test('exams: right size, about 30% problems, no question that length gives away', () => {
  const articles = E.mapArticleQuizItemsToQuestions(JSON.parse(read('public/posts-content/article-quizzes.json')).items ?? JSON.parse(read('public/posts-content/article-quizzes.json')), 'vi');
  assert.ok(articles.length > 200);
  const bank = [...E.getLocalizedPracticeQuestions('vi'), ...articles];
  for (const n of [10, 20, 30]) {
    const x = E.buildExam(bank, 'all', n, n, 'vi');
    assert.equal(x.length, n);
    assert.equal(new Set(x.map((q) => q.id)).size, n);
    assert.equal(x.filter((q) => q.problem).length, Math.round(n * 0.3));
    x.filter((q) => q.sourceType === 'article').forEach((q) => assert.ok(M.lengthCue(q.options, E.correctSet(q)) <= 1.3));
  }
});

test('confidence, intervals and term typing', () => {
  const at = (c, ok) => ({ q: 'x', d: 'd', k: 'single', ok, c, t: 0 });
  const cal = M.calibration([at('sure', true), at('sure', false), at('guess', false)]);
  assert.equal(cal.rows.find((r) => r.level === 'sure').actual, 0.5);
  near(cal.brier, (0.0025 + 0.9025 + 0.09) / 3, 1e-9);
  const w = M.wilson(8, 10);
  near(w.lo, 0.4902, 1e-3);
  near(w.hi, 0.9433, 1e-3);
  assert.ok(M.termMatches('retrieval augmented generation', 'RAG (Retrieval-Augmented Generation)'));
  assert.ok(M.termMatches('blockchan', 'Blockchain'));
  assert.ok(!M.termMatches('bitcoin', 'Blockchain'));
  assert.doesNotMatch(M.maskTerm('RAG kết hợp truy hồi', 'RAG (Retrieval)'), /RAG/);
});

test('backup restores progress and rejects foreign files', () => {
  store.clear();
  E.settleAnswer(E.getLocalizedPracticeQuestions('vi')[0], false);
  const file = E.exportBackup();
  store.clear();
  assert.equal(E.importBackup('{"app":"x"}'), false);
  assert.equal(E.importBackup('nope'), false);
  assert.equal(E.importBackup(file), true);
  assert.equal(E.getAttempts().length, 1);
  assert.equal(E.openMistakes().length, 1);
});

test('points: client limits match the server', () => {
  const php = read('api/game.php');
  assert.match(php, new RegExp(`\\$arenaAnswerCap = ${C.ANSWER_POINTS_CAP};`));
  const quests = E.getDailyQuests('vi').quests;
  for (const q of quests) assert.ok(php.includes(`'${q.id}' => ${q.rewardVne}`), q.id);
  assert.equal(C.ANSWER_POINTS_CAP + quests.reduce((s, q) => s + q.rewardVne, 0), 130);
  assert.match(read('src/features/game/hubContent.ts'), /tối đa 130 mỗi ngày/);
  assert.match(php, /LEFT\(idempotency_key/);
  for (const l of LANGS) E.getDailyQuests(l).quests.forEach((q) => [q.title, q.desc].forEach((s) => pure(s, l, q.id)));
});

test('server-rendered page, sitemap and llms.txt carry the same content', () => {
  const ssr = read('api/ssr_render.php');
  const sitemap = read('api/sitemap.php');
  const esc = (s) => s.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
  for (const s of C.PRACTICE_SECTIONS) {
    assert.equal(sitemap.split(`'/luyen-tap/${s.slug}/'`).length - 1, 2, s.slug);
    for (const l of LANGS) [s.title, s.summary].forEach((x) => assert.ok(ssr.includes(`'${esc(x[l])}'`), `${s.slug} ${l}`));
  }
  for (const f of C.PRACTICE_FAQ) for (const l of LANGS) [f.q, f.a].forEach((x) => assert.ok(ssr.includes(`'${esc(x[l])}'`), f.q.en));
  for (const e of C.EVIDENCE) {
    assert.ok(ssr.includes(`'${e.url}'`));
    for (const l of LANGS) assert.ok(ssr.includes(`'${esc(e.body[l])}'`), e.title.en);
  }
  for (const t of P.PROBLEM_TEMPLATES) for (const l of LANGS) assert.ok(ssr.includes(`'${esc(t.title[l])}'`), t.id);
  for (const l of LANGS) {
    const [, title] = read(`src/core/i18n/locales/${l}.ts`).match(/practice: \{\s*title: '([^']+)'/);
    assert.ok(ssr.includes(title), title);
  }
  assert.match(read('api/llms.php'), /vneconomics\.com\/luyen-tap\//);
  for (const s of [...C.PRACTICE_SECTIONS.flatMap((x) => [x.tab, x.title, x.summary]), ...C.PRACTICE_FAQ.flatMap((f) => [f.q, f.a]), ...C.EVIDENCE.flatMap((e) => [e.title, e.body])]) LANGS.forEach((l) => pure(s[l], l, 'content'));
});
