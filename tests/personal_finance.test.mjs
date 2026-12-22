import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import * as M from '../src/features/sim/finance/pfModels.ts';
import * as C from '../src/features/sim/finance/pfContent.ts';
import * as D from '../src/features/sim/finance/pfData.ts';
import { renderFinanceSsr } from '../scripts/sync-finance-ssr.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const near = (a, b, eps) => assert.ok(Math.abs(a - b) <= eps, `${a} vs ${b}`);
const VN_RE = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
const CJK_RE = /[\u4e00-\u9fff]/;

test('take-home pay: 2026 insurance, deductions and five brackets worked by hand', () => {
  // 20tr, 0 người phụ thuộc: bảo hiểm 2,1tr; tính thuế 20 - 2,1 - 15,5 = 2,4tr; thuế 5% = 120k
  near(M.netSalary(20e6, 0).net, 17_780_000, 1);
  assert.equal(M.pitOf(0), 0);
  near(M.pitOf(10e6), 500_000, 1);
  // Lương dưới mức giảm trừ không chịu thuế
  near(M.netSalary(15e6, 0).net, 15e6 * 0.895, 1);
  // Thêm người phụ thuộc không bao giờ làm giảm thực nhận; lương cao hơn thì thực nhận cao hơn
  assert.ok(M.netSalary(60e6, 2).net > M.netSalary(60e6, 0).net);
  let last = 0;
  for (let g = 6e6; g <= 200e6; g += 1e6) {
    const n = M.netSalary(g, 1).net;
    assert.ok(n > last);
    last = n;
  }
});

test('loan maths: IRR recovers a known rate, flat rates and lost discounts are exposed', () => {
  near(M.monthlyIrr(100e6, Array(24).fill(M.annuity(100e6, 0.02, 24))), 0.02, 1e-6);
  const free = M.installment({ price: 25e6, months: 12, downPct: 0, flatPct: 0, upfrontPct: 0, cashDiscountPct: 0 });
  near(free.aprPct, 0, 1e-3);
  near(free.extra, 0, 1);
  const lost = M.installment({ price: 25e6, months: 12, downPct: 0, flatPct: 0, upfrontPct: 0, cashDiscountPct: 5 });
  assert.ok(lost.aprPct > 8 && lost.aprPct < 11, `${lost.aprPct}`);
  const flat = M.installment({ price: 25e6, months: 12, downPct: 0, flatPct: 1.5, upfrontPct: 0, cashDiscountPct: 0 });
  assert.ok(flat.aprPct > 1.6 * 18, 'flat 18% a year is really over 28%');
});

test('credit card and multi-debt payoff', () => {
  const min = M.cardPayoff(30e6, 33, { minPct: 5, minFloor: 100_000 });
  const fix = M.cardPayoff(30e6, 33, { fixed: 2e6 });
  assert.ok(min.months > 4 * fix.months && min.interest > 2 * fix.interest);
  assert.equal(M.cardPayoff(30e6, 33, { fixed: 500_000 }).never, true, 'payment below interest never clears');
  const debts = [
    { name: 'a', balance: 60e6, aprPct: 33, minPay: 2e6 },
    { name: 'b', balance: 10e6, aprPct: 10, minPay: 5e5 },
  ];
  const av = M.payoffPlan(debts, 6e6, 'avalanche');
  const sn = M.payoffPlan(debts, 6e6, 'snowball');
  assert.ok(av.interest < sn.interest);
  assert.equal(sn.cleared[0].name, 'b');
  assert.equal(av.total.length, av.months + 1);
  near(av.total[0], 70e6, 1);
  near(av.total.at(-1), 0, 1);
});

test('mortgage: amortises to zero, jumps after the teaser, extra payments save money', () => {
  const p = { loan: 2e9, months: 300, promoRate: 9, promoMonths: 12, floatRate: 13, method: 'annuity' };
  const m = M.mortgage(p);
  assert.equal(m.months, 300);
  near(m.rows.at(-1).balance, 0, 1);
  near(m.first, M.annuity(2e9, 0.09 / 12, 300), 1);
  assert.ok(m.afterPromo > m.first * 1.25);
  near(m.rows.reduce((s, r) => s + r.payment, 0), 2e9 + m.interest, 10);
  assert.ok(M.mortgage({ ...p, method: 'linear' }).interest < m.interest);
  const x = M.mortgage({ ...p, extra: 3e6, feePct: 2, feeMonths: 60 });
  assert.ok(x.months < 300 && x.interest + x.fees < m.interest);
  assert.equal(M.mortgage({ ...p, loan: 0 }).interest, 0);
  // Vay đúng mức tối đa thì khoản trả bằng đúng tỷ lệ cho phép
  const cap = M.maxLoan(40e6, 0.4, 13, 300);
  near(M.annuity(cap, 0.13 / 12, 300), 16e6, 1);
});

test('rent versus buy: the break-even growth rate really breaks even', () => {
  const p = { price: 3e9, downPct: 30, loanYears: 25, promoRate: 9, promoMonths: 12, floatRate: 12, rent: 10e6, rentGrowth: 4, priceGrowth: 6, investReturn: 5.8, upkeepPct: 0.7, buyCostPct: 1, sellCostPct: 3, years: 15 };
  const g = M.breakEvenGrowth(p);
  const y = M.rentVsBuy({ ...p, priceGrowth: g }).years.at(-1);
  near(y.buy / p.price, y.rent / p.price, 0.01);
  assert.ok(M.rentVsBuy({ ...p, priceGrowth: g + 2 }).years.at(-1).buy > M.rentVsBuy({ ...p, priceGrowth: g - 2 }).years.at(-1).buy);
});

test('pension rate and retirement age follow the 2024 social insurance law', () => {
  assert.equal(M.pensionRate(14, 'f'), 0);
  near(M.pensionRate(15, 'f'), 0.45, 1e-9);
  near(M.pensionRate(30, 'f'), 0.75, 1e-9);
  near(M.pensionRate(15, 'm'), 0.4, 1e-9);
  near(M.pensionRate(20, 'm'), 0.45, 1e-9);
  near(M.pensionRate(35, 'm'), 0.75, 1e-9);
  assert.equal(M.pensionRate(45, 'm'), 0.75);
  assert.equal(M.retirementAge(2028, 'm'), 62);
  assert.equal(M.retirementAge(2035, 'f'), 60);
  assert.equal(M.retirementAge(2060, 'f'), 60);
});

test('simulations: deterministic, and more saving is never worse', () => {
  const r = { age: 30, retireAge: 60, endAge: 90, savings: 50e6, monthlySave: 3e6, saveGrowth: 1, spend: 12e6, pension: 6e6, pensionAge: 60, stockBefore: 0.5, stockAfter: 0.3 };
  const a = M.simulateRetirement(r);
  assert.deepEqual(a, M.simulateRetirement(r));
  assert.ok(M.simulateRetirement({ ...r, monthlySave: 8e6 }).success >= a.success);
  for (const b of a.bands) assert.ok(b.p5 <= b.p25 && b.p25 <= b.p50 && b.p50 <= b.p75 && b.p75 <= b.p95);
  const need = M.requiredSaving(r);
  assert.ok(need !== null && M.simulateRetirement({ ...r, monthlySave: need }).success >= 0.84);
});

test('life game: same events for everyone, savers beat spenders, no runaway numbers', () => {
  const avg = { spender: 0, saver: 0, steady: 0 };
  for (let seed = 1; seed <= 60; seed++) {
    assert.equal(M.lifeDeck(seed).events.length, M.LIFE_ROUNDS);
    for (const b of M.LIFE_BOTS) {
      const s = M.playLife(b.policy, seed);
      assert.equal(s.round, M.LIFE_ROUNDS);
      assert.ok([s.fund, s.invest, s.debt, s.income].every((v) => Number.isFinite(v) && v >= 0 && v < 1e11));
      avg[b.id] += M.netWorth(s) / 60;
    }
  }
  assert.ok(avg.saver > avg.spender && avg.steady > avg.spender);
});

test('content: 8 lessons, 3 quiz items each, three languages', () => {
  assert.equal(C.PF_MODULES.length, 8);
  assert.equal(new Set(C.PF_MODULES.map((m) => m.slug)).size, 8);
  const tri = [];
  const walk = (v) => {
    if (!v || typeof v !== 'object') return;
    if (typeof v.vi === 'string') tri.push(v);
    else Object.values(v).forEach(walk);
  };
  walk({ ...C });
  assert.ok(tri.length > 100);
  for (const t of tri) {
    assert.ok(t.vi && t.en && t.zh);
    assert.ok(!VN_RE.test(t.en) && !CJK_RE.test(t.en), `EN: ${t.en}`);
    assert.ok(!VN_RE.test(t.zh), `ZH: ${t.zh}`);
    assert.ok(!CJK_RE.test(t.vi), `VI: ${t.vi}`);
  }
  for (const m of C.PF_MODULES) {
    assert.equal(C.PF_QUIZZES[m.id].length, 3);
    for (const q of C.PF_QUIZZES[m.id]) assert.ok(q.correct >= 0 && q.correct < q.options.length);
  }
  for (const s of D.PF_SOURCES) assert.match(s.url, /^https:\/\//);
});

test('interactive strings are complete in three languages', () => {
  const dir = 'src/features/sim/finance';
  const files = [...fs.readdirSync(path.join(ROOT, dir)).filter((f) => f.endsWith('.tsx')).map((f) => `${dir}/${f}`), 'src/features/sim/PersonalFinancePage.tsx'];
  const S = "(?:'((?:\\\\.|[^'\\\\])*)'|`((?:\\\\.|[^`\\\\])*)`)";
  const strip = (s) => s.replace(/\$\{[^}]*\}/g, '');
  for (const f of files) {
    const src = read(f);
    const found = [...src.matchAll(new RegExp(`\\bt3\\(\\s*${S},\\s*${S},\\s*${S}`, 'g'))];
    const calls = [...src.matchAll(/\bt3\(\s*['`]/g)].length;
    assert.equal(found.length, calls, `${f}: t3 call without three strings`);
    for (const m of found) {
      const [vi, en, zh] = [m[1] ?? m[2], m[3] ?? m[4], m[5] ?? m[6]].map(strip);
      assert.ok(!VN_RE.test(en) && !CJK_RE.test(en), `${f} EN: ${en}`);
      assert.ok(!VN_RE.test(zh), `${f} ZH: ${zh}`);
      assert.ok(!CJK_RE.test(vi), `${f} VI: ${vi}`);
    }
  }
});

test('route, sitemap, SSR, llms.txt and menu are wired; SSR file is in sync', () => {
  assert.equal(read('api/core/personal_finance_ssr.php'), renderFinanceSsr(), 'run npm run sync:finance-ssr');
  const app = read('src/App.tsx');
  assert.ok(app.indexOf('/mo-phong/tai-chinh-ca-nhan/*') > 0);
  assert.ok(app.indexOf('/mo-phong/tai-chinh-ca-nhan/*') < app.indexOf('/mo-phong/:labSlug/*'));
  const sitemap = read('api/sitemap.php');
  for (const m of C.PF_MODULES) assert.equal(sitemap.split(`'${C.PF_BASE}${m.slug}/'`).length, 3, m.slug);
  assert.match(read('api/ssr_render.php'), /core\/personal_finance_ssr\.php/);
  assert.match(read('api/llms.php'), /\/mo-phong\/tai-chinh-ca-nhan\//);
  assert.match(read('src/features/sim/simLabsService.ts'), /slugs: \[[^\]]*'tai-chinh-ca-nhan'/);
});
