import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const VN_RE = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
const CJK_RE = /[\u4e00-\u9fff]/;

const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => void store.set(k, String(v)),
  removeItem: (k) => void store.delete(k),
  clear: () => store.clear(),
};
globalThis.window = Object.assign(new EventTarget(), { localStorage: globalThis.localStorage, location: { pathname: '/', search: '' } });
globalThis.fetch = async () => ({ ok: false, json: async () => ({}) });

const M = await import('../src/features/game/hubModels.ts');
const C = await import('../src/features/game/hubContent.ts');
const G = await import('../src/features/game/vneGameService.ts');
const near = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) < eps, `${a} vs ${b}`);

const STREAK_CASES = [
  [[], '2026-12-22'],
  [['2026-12-22'], '2026-12-22'],
  [['2026-12-21'], '2026-12-22'],
  [['2026-12-19'], '2026-12-22'],
  [Array.from({ length: 7 }, (_, i) => M.addDays('2026-12-14', i)), '2026-12-22'],
  [Array.from({ length: 7 }, (_, i) => M.addDays('2026-12-14', i)), '2026-12-23'],
  [[...Array.from({ length: 14 }, (_, i) => M.addDays('2026-12-01', i)), '2026-12-17'], '2026-12-17'],
  [[...Array.from({ length: 30 }, (_, i) => M.addDays('2026-11-01', i)), '2026-12-04', '2026-12-04', 'rác', '2027-01-01'], '2026-12-05'],
];

test('streak: gaps reset it unless a freeze card covers them', () => {
  const cur = STREAK_CASES.map(([d, t]) => M.computeStreak(d, t).current);
  assert.deepEqual(cur.slice(0, 4), [0, 1, 1, 0]);
  assert.equal(cur[4], 7, 'one missed day is covered by the card from day 7');
  assert.equal(cur[5], 0, 'two missed days are not');
  assert.equal(cur[6], 15, 'two cards cover two missed days');
});

test('streak: PHP and TypeScript give the same answer', () => {
  const code = `require $argv[1]; $o=[]; foreach (json_decode($argv[2], true) as $c) $o[] = vneLearnStreak($c[0], $c[1]); echo json_encode($o);`;
  const out = execFileSync('php', ['-r', code, path.join(ROOT, 'api/core/learn_streak.php'), JSON.stringify(STREAK_CASES)], { encoding: 'utf8' });
  assert.deepEqual(JSON.parse(out), STREAK_CASES.map(([d, t]) => M.computeStreak(d, t).current));
});

test('days follow Vietnam time and weeks start on Monday', () => {
  assert.equal(M.vnDayKey(Date.UTC(2026, 11, 21, 17, 0)), '2026-12-22');
  assert.equal(M.vnDayKey(Date.UTC(2026, 11, 21, 16, 59)), '2026-12-21');
  assert.equal(M.weekStart('2026-12-27'), '2026-12-21');
  assert.equal(M.weekStart('2026-12-21'), '2026-12-21');
});

test('assets: yield adds up the same however often the page is viewed, with diminishing returns', () => {
  const [daily, decay] = [30, 6.5];
  const once = M.accruedYield(daily, 100, decay, 20);
  let eff = 100;
  let many = 0;
  for (let i = 0; i < 200; i++) {
    many += M.accruedYield(daily, eff, decay, 0.1);
    eff = M.efficiencyAfter(eff, decay, 0.1);
  }
  near(once, many, 1e-6);
  assert.ok(M.efficiencyAfter(100, decay, 1000) === M.MIN_EFFICIENCY);
  assert.ok(M.accruedYield(daily, 100, decay, 12) > M.accruedYield(daily, 100, decay, 24) - M.accruedYield(daily, 100, decay, 12));
  assert.ok(M.dailyOutput(daily, decay, 6) > M.dailyOutput(daily, decay, 48));
});

test('portfolio maths: fees, spread, weights and P&L', () => {
  const q = { ask: 100, bid: 98 };
  const b = M.quoteBuy('BTC', 1_000_000, q);
  near(b.feeVnd, 1000, 1.01);
  const s = M.quoteSell('BTC', b.units, q);
  assert.ok(s.proceedsVnd < 1_000_000 * 0.98);
  const quotes = Object.fromEntries(M.PAPER_SYMBOLS.map((k) => [k, q]));
  const v = M.valuePortfolio(50_000_000, [{ symbol: 'BTC', units: 500_000, entryPriceVnd: 100 }], quotes);
  near(v.cashWeight + v.rows.reduce((a, r) => a + r.weight, 0), 1);
  assert.ok(v.returnPct < 0);
  const all = M.valuePortfolio(M.PAPER_START_CASH, [], quotes);
  near(all.hhi, 1);
  near(all.returnPct, 0);
  assert.equal(Math.round(M.depositValue(100, 6, 0)), 100);
  assert.ok(M.depositValue(1e8, 6, 365) > 1.059e8 && M.depositValue(1e8, 6, 365) < 1.063e8);
});

test('no farming: harvest is capped, trades need a live price, bonus is once a day even after a reset', () => {
  store.clear();
  localStorage.setItem('vne_points_total', '100');
  const sim = G.getEconomySimState();
  const node = sim.assets[0].id;
  assert.equal(G.maintainAndHarvestAsset(node).ok, true);
  assert.equal(G.maintainAndHarvestAsset(node).ok, false, 'a second click right away earns nothing');

  const total = () => G.getPointsState().totalPoints;
  assert.equal(G.placePaperTrade('BTC', 10_000_000).ok, false, 'no live price, no trade');
  Object.assign(G.REFERENCE_MARKET_PRICES.BTC, { priceVnd: 2_000_000_000, live: true });
  const p0 = total();
  assert.equal(G.placePaperTrade('BTC', 10_000_000).ok, true);
  assert.equal(total(), p0 + 5);
  assert.equal(G.sellPaperPosition('BTC', 0.5).ok, true);
  assert.equal(total(), p0 + 5);
  G.resetPaperPortfolio();
  assert.equal(G.placePaperTrade('BTC', 10_000_000).ok, true);
  assert.equal(total(), p0 + 5, 'reset does not bring the bonus back');
  assert.equal(G.placePaperTrade('BTC', 10_000_000_000).ok, false);
  assert.equal(G.placePaperTrade('BTC', Number.NaN).ok, false);

  // Đầy kho nhiều tài sản cấp cao cũng không vượt trần ngày
  const s2 = G.getEconomySimState();
  s2.assets = Array.from({ length: 5 }, (_, i) => ({ ...s2.assets[0], id: `x${i}`, level: 5, pendingVne: 40 }));
  localStorage.setItem('vne_economy_sim_state', JSON.stringify(s2));
  const before = total();
  s2.assets.forEach((a) => G.maintainAndHarvestAsset(a.id));
  assert.ok(total() - before <= M.HARVEST_DAILY_CAP);
  assert.equal(G.harvestRoomToday(G.getEconomySimState()), 0);
});

test('selling everything returns to cash and logs the loss from fees', () => {
  store.clear();
  localStorage.setItem('vne_points_total', '100');
  Object.assign(G.REFERENCE_MARKET_PRICES.BTC, { priceVnd: 2_000_000_000, live: true });
  G.placePaperTrade('BTC', 20_000_000);
  const r = G.sellPaperPosition('BTC', 1);
  assert.equal(r.sim.positions.length, 0);
  assert.ok(r.sim.simCashVnd < 1e8 && r.sim.simCashVnd > 0.99e8);
  assert.ok(r.sim.trades[0].pnlVnd < 0);
});

test('spending points does not lower the tier', () => {
  store.clear();
  localStorage.setItem('vne_points_total', '10');
  G.awardPracticePoints(200, 'x');
  const before = G.getPointsState().tierLevel;
  G.spendVnePoints(150, 'y');
  assert.equal(G.getPointsState().tierLevel, before);
});

test('labs and paths match the lab content files', async () => {
  const files = {
    startup: 'src/features/sim/startup',
    finance: 'src/features/sim/finance',
    blockchain: 'src/features/sim/blockchain',
    defi: 'src/features/sim/defi',
    dao: 'src/features/sim/dao',
    macro: 'src/features/sim/macro',
    monetary: 'src/features/sim/monetary',
    ai: 'src/features/sim/aidata',
    marketing: 'src/features/sim/marketing',
    tokenomics: 'src/features/sim/tokenomics',
    behavior: 'src/features/sim/behavior',
    ecomops: 'src/features/sim/ecomops',
    safety: 'src/features/sim/safety',
    seo: 'src/features/sim/seo',
    platform: 'src/features/sim/platform',
    gametheory: 'src/features/sim/gametheory',
  };
  assert.equal(C.TOTAL_LESSONS, 125);
  assert.equal(C.LABS.length, 16);
  for (const lab of C.LABS) {
    const dir = path.join(ROOT, files[lab.id]);
    const src = fs.readdirSync(dir).filter((f) => /\.tsx?$/.test(f)).map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
    const slugs = [...read('api/sitemap.php').matchAll(new RegExp(`'${lab.path}([a-z0-9-]+)/'`, 'g'))].map((m) => m[1]);
    assert.equal(new Set(slugs).size, lab.lessons, `${lab.id} lesson count`);
    for (const st of C.PATHS.flatMap((p) => p.steps).filter((s) => s.lab === lab.id)) {
      assert.ok(src.includes(`'${st.lesson}'`), `${lab.id}/${st.lesson} missing`);
    }
    const pages = fs.readdirSync(path.join(ROOT, 'src/features/sim'), { recursive: true }).filter((f) => /\.tsx?$/.test(f));
    assert.ok(pages.some((f) => read(`src/features/sim/${f}`).includes(lab.progressKey)), `${lab.progressKey} unused`);
  }
});

test('routes, sitemap, SSR and llms.txt share the same section slugs and text', () => {
  assert.match(read('src/App.tsx'), /path="\/learn-and-earn\/\*"/);
  const ssr = read('api/ssr_render.php');
  const sitemap = read('api/sitemap.php');
  assert.equal(new Set(C.HUB_SECTIONS.map((s) => s.slug)).size, 6);
  const esc = (s) => s.replace(/'/g, "\\'");
  for (const s of C.HUB_SECTIONS) {
    assert.ok(sitemap.includes(`'/learn-and-earn/${s.slug}/'`), `sitemap missing ${s.slug}`);
    assert.ok(ssr.includes(`'${s.slug}' => [`), `ssr missing ${s.slug}`);
    for (const l of ['vi', 'en', 'zh']) assert.ok(ssr.includes(esc(s.summary[l])), `ssr text out of date: ${s.slug}/${l}`);
  }
  for (const f of C.HUB_FAQ) for (const l of ['vi', 'en', 'zh']) assert.ok(ssr.includes(esc(f.a[l])), `ssr FAQ out of date: ${f.q.vi}`);
  for (const p of C.PATHS) assert.ok(ssr.includes(esc(p.goal.vi)));
  assert.match(read('api/llms.php'), /learn-and-earn/);
});

test('every hub string is written in its own language', () => {
  const files = ['hubContent.ts', 'hubService.ts', 'GameHubPage.tsx', ...fs.readdirSync(path.join(ROOT, 'src/features/game/hub')).map((f) => `hub/${f}`)];
  for (const f of files) {
    const src = read(`src/features/game/${f}`);
    for (const m of src.matchAll(/\ben:\s*(['"`])((?:\\.|(?!\1).)*)\1/g)) assert.ok(!VN_RE.test(m[2]) && !CJK_RE.test(m[2]), `${f} EN: ${m[2]}`);
    for (const m of src.matchAll(/\bzh:\s*(['"`])((?:\\.|(?!\1).)*)\1/g)) assert.equal(VN_RE.test(m[2]), false, `${f} ZH: ${m[2]}`);
    for (const m of src.matchAll(/\bvi:\s*(['"`])((?:\\.|(?!\1).)*)\1/g)) assert.equal(CJK_RE.test(m[2]), false, `${f} VI: ${m[2]}`);
    const n = (k) => [...src.matchAll(new RegExp(`\\b${k}:\\s*['"\`]`, 'g'))].length;
    assert.equal(n('vi'), n('zh'), `${f} is missing a Chinese string`);
    assert.equal(n('vi'), n('en'), `${f} is missing an English string`);
  }
});

test('server: hub rewards are bounded and need a login', () => {
  const php = read('api/game.php');
  assert.match(php, /'hub_reward'/);
  assert.match(php, /'hub_spend'/);
  assert.match(php, /vneLearnStreak\(/);
  assert.doesNotMatch(php, /daily_streak = daily_streak \+ 1/);
});
