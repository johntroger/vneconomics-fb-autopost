import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import * as M from '../src/features/sim/seo/seModels.ts';
import * as D from '../src/features/sim/seo/seData.ts';
import { SE_FAQ, SE_MODULES, SE_QUIZZES } from '../src/features/sim/seo/seContent.ts';
import { buildBlock } from '../scripts/sync-seo-lab-ssr.mjs';

const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} ≉ ${b}`);
const read = (f) => fs.readFileSync(f, 'utf8');
const LANGS = ['vi', 'en', 'zh'];
const DIR = 'src/features/sim/seo/';

test('seo lab: route, menu, sitemap, llms and SSR stay in sync with seContent', () => {
  assert.match(read('src/App.tsx'), /path="\/mo-phong\/seo-tim-kiem-ai\/\*"/);
  assert.match(read('src/features/sim/simLabsService.ts'), /slug: 'seo-tim-kiem-ai'/);
  const sitemap = read('api/sitemap.php');
  assert.equal(SE_MODULES.length, 7);
  assert.equal(sitemap.split("'/mo-phong/seo-tim-kiem-ai/'").length, 3);
  for (const m of SE_MODULES) assert.equal(sitemap.split(`'/mo-phong/seo-tim-kiem-ai/${m.slug}/'`).length, 3, m.slug);
  assert.match(read('api/llms.php'), /seo-tim-kiem-ai/);
  assert.ok(read('api/ssr_render.php').includes(buildBlock()), 'chạy lại node scripts/sync-seo-lab-ssr.mjs');
});

test('seo lab: content is complete and English text holds no Vietnamese or Chinese', () => {
  const full = (t) => LANGS.every((l) => typeof t[l] === 'string' && t[l].length > 0);
  for (const m of SE_MODULES) {
    assert.ok(full(m.title) && full(m.summary));
    assert.equal(SE_QUIZZES[m.id].length, 3);
    for (const q of SE_QUIZZES[m.id]) assert.ok(q.options[q.correct] && full(q.q) && full(q.why) && q.options.every(full));
  }
  assert.ok(SE_FAQ.every((f) => full(f.q) && full(f.a)));
  const foreign = /[àáạảãâầấậẩẫăằắặẳẵèẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ\u4e00-\u9fff]/i;
  const walk = (v) => {
    if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === 'object') {
      if (typeof v.vi === 'string' && typeof v.en === 'string') assert.ok(!foreign.test(v.en), v.en);
      Object.values(v).forEach(walk);
    }
  };
  walk([SE_MODULES, SE_QUIZZES, SE_FAQ, ...Object.values(D).filter((v) => typeof v === 'object')]);
  for (const f of ['lessonsSearch.tsx', 'lessonsAi.tsx', 'lessonArena.tsx']) {
    for (const [, en] of read(DIR + f).matchAll(/\ben: (?:'([^'\n]*)'|`[^`\n]*`)/g)) assert.ok(!en || !foreign.test(en), `${f}: ${en}`);
  }
});

test('bm25: thin drafts rank last, focused drafts rank first, stuffing gains little', () => {
  for (const l of LANGS) {
    const score = (id) => {
      const d = D.RANK_DRAFTS.find((x) => x.id === id);
      const r = M.bm25Rank([...D.RANK_DOCS[l], { id: 'you', title: d.title[l], body: d.body[l] }], D.RANK_QUERY[l]);
      return { place: r.findIndex((x) => x.id === 'you') + 1, of: r.length, score: r.find((x) => x.id === 'you').score };
    };
    const [thin, useful, stuffed] = ['thin', 'useful', 'stuffed'].map(score);
    assert.equal(thin.place, thin.of, l);
    assert.equal(useful.place, 1, l);
    assert.ok(stuffed.score < useful.score * 1.3, `${l} ${stuffed.score / useful.score}`);
  }
  near(M.tfSaturation(1e9, 1, 1.2, 0.75), 2.2, 1e-3);
});

test('keywords: the profit plan beats the volume plan at every site strength and fits the hours', () => {
  for (const s of [15, 35, 60, 80]) {
    const rows = D.KEYWORDS.map((k) => M.evaluateKeyword(k, s, 900_000));
    const best = M.planTotals(rows, M.bestPlan(rows, 60));
    assert.ok(best.hours <= 60 && best.profit > M.planTotals(rows, M.volumePlan(rows, 60)).profit * 2, `strength ${s}`);
  }
});

test('pagerank: ranks sum to one and four links fix the orphaned money page', () => {
  for (const p of D.LINK_PRESETS) near(M.pageRank(D.SITE_PAGES, p.links, 'home').reduce((s, r) => s + r.rank, 0), 1, 1e-6);
  const money = (extra) => M.pageRank(D.SITE_PAGES, [...D.LINK_PRESETS[0].links, ...extra], 'home').find((r) => r.id === D.MONEY_PAGE);
  assert.ok(money([]).rank < 0.03 && money([]).depth > 3);
  const fixed = money([['viral', 'money'], ['shop', 'money'], ['home', 'money']]);
  assert.ok(fixed.rank >= 0.08 && fixed.depth <= 2);
});

test('robots: longest rule wins, own group overrides *, wildcards and $ work', () => {
  const txt = 'User-agent: *\nDisallow: /a/\nAllow: /a/b\nDisallow: /*.pdf$\n\nUser-agent: GPTBot\nUser-agent: ClaudeBot\nDisallow: /\n\nUser-agent: OAI-SearchBot\nAllow: /\n';
  assert.equal(M.robotsAllowed(txt, 'Googlebot', '/a/x'), false);
  assert.equal(M.robotsAllowed(txt, 'Googlebot', '/a/bc'), true);
  assert.equal(M.robotsAllowed(txt, 'Googlebot', '/f.pdf'), false);
  assert.equal(M.robotsAllowed(txt, 'Googlebot', '/f.pdf?x=1'), true);
  assert.equal(M.robotsAllowed(txt, 'ClaudeBot', '/'), false);
  assert.equal(M.robotsAllowed(txt, 'OAI-SearchBot', '/a/x'), true, 'own group ignores *');
  assert.equal(M.robotsAllowed('', 'GPTBot', '/'), true);
});

test('access briefs: the intended solutions work and the common mistakes do not', () => {
  const at = (robots, path, meta = 'none', searchGenAi = true) => M.surfaceAccess({ robots, path, meta, searchGenAi });
  const base = 'User-agent: *\nDisallow: /admin/\n';
  const news = at(`${base}\nUser-agent: GPTBot\nUser-agent: ClaudeBot\nUser-agent: Google-Extended\nDisallow: /\n`, '/tin/x/');
  assert.deepEqual([news.google, news.aio, news.gptSearch, news.claudeSearch, news.pplxSearch], Array(5).fill('yes'));
  assert.deepEqual([news.gptTrain, news.claudeTrain, news.gemini], Array(3).fill('no'));
  const blocked = 'User-agent: *\nDisallow: /tim-kiem/\n';
  assert.equal(at(blocked, '/tim-kiem/?q=a', 'noindex').google, 'limited', 'noindex behind robots.txt is never read');
  assert.equal(at(base, '/tim-kiem/?q=a', 'noindex').google, 'no');
  const off = at(base, '/bao-cao/x/', 'none', false);
  assert.deepEqual([off.google, off.aio], ['yes', 'no']);
  assert.notEqual(at(base, '/bao-cao/x/', 'nosnippet').google, 'yes');
  assert.equal(at(`${base}\nUser-agent: Google-Extended\nDisallow: /\n`, '/bao-cao/x/').aio, 'yes', 'Google-Extended does not affect Search');
  const trap = 'User-agent: *\nDisallow: /tai-khoan/\n\nUser-agent: OAI-SearchBot\n';
  assert.equal(at(`${trap}Allow: /\n`, '/tai-khoan/x/').gptSearch, 'yes');
  assert.equal(at(`${trap}Disallow: /tai-khoan/\n`, '/tai-khoan/x/').gptSearch, 'no');
});

test('traffic: decomposition adds up exactly and each case has the intended main driver', () => {
  const part = { aio: 'ctr', position: 'position', season: 'demand', index: 'demand' };
  assert.equal(new Set(D.GSC_CASES.map((c) => c.cause)).size, 4);
  for (const c of D.GSC_CASES) {
    const d = M.decomposeClicks(c.before, c.after);
    near(d.demand + d.position + d.ctr, c.after.clicks - c.before.clicks, 1e-6);
    const main = ['demand', 'position', 'ctr'].reduce((a, b) => (Math.abs(d[b]) > Math.abs(d[a]) ? b : a));
    assert.equal(main, part[c.cause], c.id);
  }
  const r = M.aioClicks({ impressions: 1e5, position: 1, share: 0, cited: 0 });
  near(r.ahrefs, r.base);
  near(r.seer, r.base);
});

test('geo: original answers earn citations; stuffing, llms.txt and special schema do not', () => {
  const run = (l, blocks, ok = true) => {
    const a = M.generateAnswer(D.geoPassages(l, blocks, ok), D.GEO_SUBS.map((s) => s[l]), D.geoAuthority(0.4));
    return { cited: a.filter((x) => x.passage?.source === 'you').length, share: M.positionAdjustedShare(a, 'you') };
  };
  const own = D.GEO_BLOCKS.filter((b) => b.own).map((b) => b.id);
  for (const l of LANGS) {
    assert.equal(run(l, ['intro', 'stuff', 'llms', 'schema']).share, 0, l);
    for (const id of own) assert.ok(run(l, [id]).cited >= 1, `${l} ${id}`);
    assert.ok(run(l, own).share > 0.6);
    assert.equal(run(l, own, false).share, 0);
  }
});

test('arena: balanced beats mass AI and links-only in every scenario, and play is deterministic', () => {
  for (const sc of Object.keys(M.ARENA_SCENARIOS)) {
    assert.equal(M.ARENA_SCENARIOS[sc].length, M.ARENA_MONTHS);
    const score = (p) => M.arenaScore(M.runPolicy(sc, M.POLICIES[p]), sc).score;
    const flat = M.arenaScore(M.runPolicy(sc, () => ({ tech: 40, content: 40, quality: 40, pr: 40, mass: false })), sc).score;
    assert.ok(score('balanced') >= 75 && score('balanced') > flat + 5 && score('mass') < 30 && score('links') < 30, sc);
    assert.deepEqual(M.runPolicy(sc, M.POLICIES.balanced), M.runPolicy(sc, M.POLICIES.balanced));
  }
});
