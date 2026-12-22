import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import * as M from '../src/features/sim/ecomops/opModels.ts';
import * as C from '../src/features/sim/ecomops/opContent.ts';
import * as D from '../src/features/sim/ecomops/opData.ts';
import { renderEcomOpsSsr } from '../scripts/sync-ecom-ops-ssr.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const near = (a, b, eps) => assert.ok(Math.abs(a - b) <= eps, `${a} vs ${b}`);
const VN_RE = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
const CJK_RE = /[\u4e00-\u9fff]/;

test('forecasting: no peeking at the future, and the sale calendar helps', () => {
  const y = M.demoDemand(7, 0.1, 3);
  assert.equal(y.length, M.DEMO_DAYS);
  const from = y.length - M.TEST_WEEKS * 7;
  const score = (id, data = y) => {
    const p = M.tune(data, id, M.DEMO_EVENTS, from);
    return M.backtest(data, id, p, M.DEMO_EVENTS, from, data.length);
  };
  // Sửa số bán của tuần cuối không được làm đổi dự báo của các tuần trước đó
  const changed = y.map((v, i) => (i >= y.length - 7 ? v * 5 : v));
  for (const id of ['naive', 'ma', 'ses', 'snaive', 'hw', 'event']) {
    assert.deepEqual(score(id, changed).pred.slice(0, -7), score(id).pred.slice(0, -7), id);
  }
  assert.ok(score('event').wape < score('hw').wape && score('hw').wape < score('naive').wape);
  // Chuỗi không đổi thì dự báo đúng tuyệt đối
  const flat = Array(84).fill(50);
  near(M.backtest(flat, 'ma', M.tune(flat, 'ma', [], 56), [], 56, 84).wape, 0, 1e-9);
});

test('pasted sales accept dates, tabs and Vietnamese or English thousand separators', () => {
  assert.deepEqual(M.parseSeries('01/10/2026\t42\n02/10/2026\t51'), [42, 51]);
  assert.equal(M.parseLocaleNumber('1.250.000'), 1_250_000);
  assert.equal(M.parseLocaleNumber('1,250,000'), 1_250_000);
  const r = M.parseSkus('ten\tgia von\tgia\tton\tT1\tT2\tT3\nA\t85000\t189000\t420\t610\t640\t625\nhong');
  assert.equal(r.skus.length, 1);
  assert.deepEqual(r.skus[0].months, [610, 640, 625]);
});

test('reorder policy: EOQ and safety stock worked by hand', () => {
  const p = { daily: 20, cv: 0, lead: 10, leadSd: 3, orderCost: 600e3, unitCost: 85e3, margin: 45e3, holdPct: 25, service: 95 };
  // √(2 × 7300 × 600.000 / 21.250) = 642,06
  near(M.eoq(p), 642.06, 0.1);
  const r = M.reorderPlan(p);
  near(r.safety, 1.6449 * 60, 0.2); // chỉ còn sai lệch ngày giao: 20 × 3
  near(r.rop, 200 + 98.7, 1);
  assert.ok(M.reorderPlan({ ...p, service: 99 }).rop > r.rop);
  const q = { ...p, cv: 0.35 };
  const plan = M.reorderPlan(q);
  assert.ok(M.averageStock(q, plan.rop, plan.q).fill > M.averageStock(q, 150, plan.q).fill);
});

test('newsvendor: critical ratio, and the formula beats its neighbours', () => {
  const p = { mu: 1000, cv: 0.35, net: 160e3, cost: 100e3, salvage: 60e3, penalty: 0 };
  const s = M.saleQuantity(p);
  near(s.ratio, 0.6, 1e-9);
  near(s.q, 1000 + 0.2533 * 350, 1.5);
  const best = M.expectedSaleProfit(p, s.q);
  assert.ok(best >= M.expectedSaleProfit(p, s.q * 0.9) && best >= M.expectedSaleProfit(p, s.q * 1.1));
  near(M.saleOutcomes(p, s.q).mean / best, 1, 0.03);
  // Không có tín hiệu và phải trả thêm thì hai đợt không hơn một đợt; tín hiệu tốt thì hơn
  near(M.twoStage(p, 0, 10).profit / best, 1, 0.01);
  assert.ok(M.twoStage(p, 0.8, 5).profit > best * 1.05);
  assert.equal(M.saleQuantity({ ...p, net: 90e3 }).q, 0, 'never buy when every sale loses money');
});

test('ABC-XYZ: shares add up, plan never both buys and frees the same product', () => {
  const skus = D.DEMO_SKUS.map((s) => ({ ...s, name: s.name.vi }));
  const rows = M.classify(skus, 'profit', 2);
  near(rows.reduce((s, r) => s + r.share, 0), 1, 1e-9);
  assert.equal(rows[0].abc, 'A');
  for (let i = 1; i < rows.length; i++) assert.ok(rows[i].profit <= rows[i - 1].profit);
  const plan = M.stockPlan(rows, { A: 30, B: 25, C: 20 });
  for (const l of plan.lines) assert.ok(l.buy >= 0 && l.excess >= 0 && !(l.buy > 0 && l.excess > 0));
  near(plan.now, skus.reduce((s, x) => s + x.stock * x.cost, 0), 1);
});

test('fulfilment: minStaff is really the minimum, more people mean less backlog', () => {
  const p = { normalOrders: 300, peak: 4, staff: 4, shifts: 1, method: 'single', lines: 2, slaHours: 24, wage: 35e3 };
  const n = M.minStaff(p);
  assert.ok(M.fulfil({ ...p, staff: n }).onTime >= 0.95);
  assert.ok(M.fulfil({ ...p, staff: n - 1 }).onTime < 0.95);
  assert.ok(M.secondsPerOrder('batch', 2).total < M.secondsPerOrder('single', 2).total);
  assert.ok(M.fulfil(p).maxBacklog > M.fulfil({ ...p, staff: 8 }).maxBacklog);
});

test('freight: volumetric weight, GHTK steps and warehouse choice', () => {
  const v = M.chargeable({ kg: 0.8, l: 30, w: 20, h: 20 });
  near(v.volumetric, 2, 1e-9);
  near(v.billed, 2, 1e-9);
  near(M.chargeable({ kg: 3, l: 10, w: 10, h: 10 }).billed, 3, 1e-9);
  // Nội tỉnh 3 kg đầu 22.000 (phường) + 5% phụ phí nhiên liệu
  const local = M.zoneOf('hcm', 'hcm');
  near(M.shipFee(local, 1, 0), 22_000 * 1.05, 1);
  near(M.shipFee(local, 3, 0), M.shipFee(local, 0.5, 0), 1);
  near(M.shipFee(local, 3.5, 0) - M.shipFee(local, 3, 0), 2_500 * 1.05, 1);
  assert.ok(M.shipFee('far', 1, 1) > M.shipFee('far', 1, 0), 'communes cost more than wards');
  const p = { orders: 3000, mix: { hn: 20, north: 15, central: 15, hcm: 30, south: 20 }, parcel: { kg: 0.8, l: 25, w: 20, h: 15 }, rural: 0.35, fixed: 20e6, safetyValue: 150e6, holdPct: 25 };
  const [a, b, both] = [M.network(p, ['hn']), M.network(p, ['hcm']), M.network(p, ['hn', 'hcm'])];
  assert.ok(both.fee <= Math.min(a.fee, b.fee) && both.days <= Math.min(a.days, b.days));
  near(both.byArea.reduce((s, x) => s + x.share, 0), 1, 1e-9);
  const be = M.twoHubBreakEven(p);
  const cheaper = (orders) => M.network({ ...p, orders }, ['hn', 'hcm']).total < Math.min(M.network({ ...p, orders }, ['hn']).total, M.network({ ...p, orders }, ['hcm']).total);
  assert.ok(cheaper(be * 1.02) && !cheaper(be * 0.98));
});

test('COD: ledger by hand, break-even is zero profit, thresholds trade off', () => {
  const p = { orders: 1000, price: 250e3, cost: 110e3, feePct: 18, adPerOrder: 20e3, packing: 5e3, ship: 32e3, shipBack: 16e3, damagePct: 10, codShare: 0.7, codFail: 0.18, prepaidFail: 0.04 };
  const e = M.codEconomics(p);
  near(e.win, 250e3 * 0.82 - 110e3 - 20e3 - 5e3 - 32e3, 1);
  near(e.lose, 20e3 + 5e3 + 32e3 + 16e3 + 11e3, 1);
  near(e.failRate, 0.7 * 0.18 + 0.3 * 0.04, 1e-9);
  near(e.at(e.breakEven), 0, 1);
  near(e.at(e.failRate), e.profit, 1);
  const off = M.withLevers(p, { confirm: false, confirmCost: 3000, confirmCatch: 0.45, confirmLose: 0.03, prepayDiscountPct: 0, prepaySwitch: 0 });
  near(off.gain, 0, 1);
  const orders = M.riskOrders(0.18);
  near(orders.reduce((s, o) => s + o.score, 0) / orders.length, 0.18, 0.03);
  const strict = M.thresholdPolicy(orders, e.win, e.lose, 0.2, 0.5, p.adPerOrder);
  const loose = M.thresholdPolicy(orders, e.win, e.lose, 0.6, 0.5, p.adPerOrder);
  assert.ok(strict.caught > loose.caught && strict.goodLost > loose.goodLost && strict.flagged > loose.flagged);
});

test('season game: deterministic, finite, planning beats hoarding, going broke ends it', () => {
  for (const id of Object.keys(M.SEASONS)) {
    assert.equal(M.SEASONS[id].length, M.SEASON_WEEKS);
    const r = Object.fromEntries(Object.keys(M.BOTS).map((b) => [b, M.playSeason(b, id)]));
    assert.deepEqual(r.planner, M.playSeason('planner', id));
    for (const s of Object.values(r)) {
      const x = M.seasonResult(s);
      assert.ok([s.cash, s.stock, s.rating, x.profit, x.score].every(Number.isFinite));
      assert.ok(x.score >= 0 && x.score <= 100 && s.stock >= 0 && x.service >= 0 && x.service <= 1);
      for (const l of s.log) assert.ok(l.shipped >= 0 && l.lost >= 0 && l.returned <= l.shipped);
    }
    assert.ok(r.hoarder.broke && r.hoarder.week < M.SEASON_WEEKS);
    assert.ok(M.seasonResult(r.planner).score > M.seasonResult(r.timid).score);
    assert.ok(M.seasonResult(r.planner).score > M.seasonResult(r.hoarder).score);
  }
});

test('content: 8 lessons, 3 quiz items each, three languages', () => {
  assert.equal(C.OP_MODULES.length, 8);
  assert.equal(new Set(C.OP_MODULES.map((m) => m.slug)).size, 8);
  const tri = [];
  const walk = (v) => {
    if (!v || typeof v !== 'object') return;
    if (typeof v.vi === 'string') tri.push(v);
    else Object.values(v).forEach(walk);
  };
  walk({ ...C, sources: D.OP_SOURCES, skus: D.DEMO_SKUS });
  assert.ok(tri.length > 100);
  for (const t of tri) {
    assert.ok(t.vi && t.en && t.zh);
    assert.ok(!CJK_RE.test(t.en) && !CJK_RE.test(t.vi), `${t.en} / ${t.vi}`);
  }
  const text = [];
  const walkText = (v) => (typeof v?.vi === 'string' ? text.push(v) : v && typeof v === 'object' && Object.values(v).forEach(walkText));
  walkText({ ...C });
  for (const t of text) assert.ok(!VN_RE.test(t.en) && !VN_RE.test(t.zh), `${t.en} / ${t.zh}`);
  for (const m of C.OP_MODULES) {
    assert.equal(C.OP_QUIZZES[m.id].length, 3);
    for (const q of C.OP_QUIZZES[m.id]) assert.ok(q.correct >= 0 && q.correct < q.options.length);
  }
  for (const s of D.OP_SOURCES) assert.match(s.url, /^https:\/\//);
});

test('interactive strings are complete in three languages', () => {
  const dir = 'src/features/sim/ecomops';
  const S = "(?:'((?:\\\\.|[^'\\\\])*)'|`((?:\\\\.|[^`\\\\])*)`)";
  // Bỏ phần ${...} kể cả khi bên trong có chuỗi hoặc ngoặc lồng một lớp
  const strip = (s) => s.replace(/\$\{(?:[^{}]|\{[^{}]*\})*\}/g, '');
  for (const f of fs.readdirSync(path.join(ROOT, dir)).filter((x) => x.endsWith('.tsx'))) {
    const src = read(`${dir}/${f}`);
    const found = [...src.matchAll(new RegExp(`\\b(?:t3|T)\\(\\s*${S},\\s*${S},\\s*${S}`, 'g'))];
    const calls = [...src.matchAll(/\b(?:t3|T)\(\s*['`]/g)].length;
    assert.equal(found.length, calls, `${f}: call without three strings`);
    for (const m of found) {
      const [vi, en, zh] = [m[1] ?? m[2], m[3] ?? m[4], m[5] ?? m[6]].map(strip);
      assert.ok(!VN_RE.test(en) && !CJK_RE.test(en), `${f} EN: ${en}`);
      assert.ok(!VN_RE.test(zh), `${f} ZH: ${zh}`);
      assert.ok(!CJK_RE.test(vi), `${f} VI: ${vi}`);
    }
  }
});

test('route, sitemap, SSR, llms.txt and menu are wired; SSR file is in sync', () => {
  assert.equal(read('api/core/ecom_ops_ssr.php'), renderEcomOpsSsr(), 'run npm run sync:ecom-ops-ssr');
  const app = read('src/App.tsx');
  assert.ok(app.indexOf(`${C.OP_BASE}*`) > 0);
  assert.ok(app.indexOf(`${C.OP_BASE}*`) < app.indexOf('/mo-phong/:labSlug/*'));
  const sitemap = read('api/sitemap.php');
  assert.equal(sitemap.split(`'${C.OP_BASE}'`).length, 3);
  for (const m of C.OP_MODULES) assert.equal(sitemap.split(`'${C.OP_BASE}${m.slug}/'`).length, 3, m.slug);
  assert.match(read('api/ssr_render.php'), /core\/ecom_ops_ssr\.php/);
  assert.match(read('api/llms.php'), /\/mo-phong\/van-hanh-thuong-mai-dien-tu\//);
  assert.match(read('src/features/sim/simLabsService.ts'), /slugs: \[[^\]]*'van-hanh-thuong-mai-dien-tu'/);
});
