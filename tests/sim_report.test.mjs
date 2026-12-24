import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { parseValue } from '../src/features/sim/report/reportNumbers.ts';
import { analyseLab, buildLabReport } from '../src/features/sim/report/labEngine.ts';
import { levelsFor } from '../src/features/sim/report/reportCapture.ts';
import { analyseOpen, analyseTrades, buildTradeReport, tCrit95, wilson95 } from '../src/features/sim/report/tradeEngine.ts';
import { crc32, zipFiles } from '../src/features/sim/report/zip.ts';
import { sheetNames, toDocx, toHtml, toXlsx } from '../src/features/sim/report/reportExport.ts';
import { DEFAULT_MODELS, openAiLimits } from '../src/features/ai/userAIService.ts';

const ROOT = path.resolve(import.meta.dirname, '..');
const SIM = path.join(ROOT, 'src/features/sim');
const read = (f) => fs.readFileSync(path.join(SIM, f), 'utf8');
const near = (a, b, eps) => assert.ok(Math.abs(a - b) <= eps, `${a} vs ${b}`);
const num = (s, lang) => parseValue(s, lang)?.value;

test('numbers on screen are read correctly in the three languages', () => {
  assert.equal(num('1.234,5 triệu', 'vi'), 1234.5e6);
  assert.equal(num('600.000 ₫', 'vi'), 600000);
  assert.equal(num('0,46', 'vi'), 0.46);
  assert.equal(num('−$184,94', 'vi'), -184.94);
  assert.equal(num('1,234.5', 'en'), 1234.5);
  assert.equal(num('699.5M VND', 'en'), 699.5e6);
  assert.equal(num('7亿越南盾', 'zh'), 7e8);
  assert.equal(num('2 năm 3 tháng', 'vi'), 27);
  assert.equal(parseValue('không cạn', 'vi'), null);
  assert.notEqual(parseValue('tháng 14', 'vi').shape, parseValue('14 ngày', 'vi').shape);
});

test('slider levels follow the step and stay inside the limits', () => {
  assert.deepEqual(levelsFor(100, 0, 200, 1).map((x) => x.raw), [90, 110, 80, 120]);
  assert.deepEqual(levelsFor(3, 0, 10, 1).map((x) => x.raw), [2, 4, 1, 5]);
  assert.deepEqual(levelsFor(10, 0, 10, 1).map((x) => x.raw), [9, 8]);
});

// profit = price × 10 − cost; cost is weak, idle does nothing
const stat = (label, value, tone = 'default') => ({ label, value: String(value), tone });
const model = ({ price, cost }) => { const p = price * 10 - cost; return [stat('Profit', p, p > 0 ? 'good' : 'bad'), stat('Name', 'abc')]; };
const base = { price: 10, cost: 85, idle: 5 };
const sweepOf = (over = {}) => ({
  unstable: [], unstableCells: [], ...over,
  inputs: Object.keys(base).map((k) => ({
    label: k, base: String(base[k]), baseRaw: base[k],
    points: [-2, -1, 1, 2].map((level) => { const v = base[k] * (1 + level / 10); return { level, raw: v, text: String(v), stats: model({ ...base, [k]: v }), cells: [] }; }),
  })),
});
const snap = { inputs: Object.entries(base).map(([label, v]) => ({ label, value: String(v) })), stats: model(base), cells: [], notes: [], tables: [], charts: [], explain: [], tryIt: [] };

test('lab analysis ranks settings, finds the nearest tipping point and the idle setting', () => {
  const a = analyseLab(snap, sweepOf(), 'en');
  assert.deepEqual(a.levers.map((l) => l.input.label), ['price', 'cost']);
  assert.equal(a.levers[0].influence, 1);
  near(a.levers[1].influence, 34 / 40, 1e-9);
  assert.deepEqual(a.inert, ['idle']);
  const first = a.flips.find((f) => f.input === 'price');
  assert.equal(first.level, -2, 'profit is +5 at −10% and −5 at −20%');
  assert.equal(first.worse, true);
  assert.equal(a.robust, false);
});

test('random figures are left out and tables stand in when no figure moves', () => {
  assert.equal(analyseLab(snap, sweepOf({ unstable: [0] }), 'en').levers.length, 0);
  const s = sweepOf();
  s.inputs.forEach((i) => i.points.forEach((p) => { p.cells = [p.stats[0]]; p.stats = [stat('Fixed', 1)]; }));
  const a = analyseLab({ ...snap, stats: [stat('Fixed', 1)], cells: [snap.stats[0]] }, s, 'en');
  assert.equal(a.levers[0].input.label, 'price');
  assert.equal(a.stats[0].label, 'Profit');
});

const T0 = Date.parse('2026-12-24T00:00:00Z');
const trade = (i, pnl, o = {}) => ({ id: `t${i}`, marketKind: 'crypto', symbol: 'BTC', pairLabel: 'BTC/VNE', side: 'long', leverage: 5, marginVne: 100, entryPriceVne: 10, exitPriceVne: 11, pnlVne: pnl, feeVne: 1, reason: 'manual', settledAt: new Date(T0 + i * 36e5).toISOString(), openedAt: new Date(T0 + (i - 2) * 36e5).toISOString(), ...o });
// in time order: +10, −20, +30, −5; the log keeps the newest first
const log = [trade(4, -5), trade(3, 30), trade(2, -20, { marginVne: 200 }), trade(1, 10)];

test('trade figures match a hand calculation', () => {
  const a = analyseTrades(log);
  assert.equal(a.pnl, 15);
  assert.equal(a.winRate, 0.5);
  assert.equal(a.payoff, 20 / 12.5);
  near(a.breakevenWinRate, 1 / 2.6, 1e-12);
  assert.equal(a.profitFactor, 40 / 25);
  assert.deepEqual(a.equity, [0, 10, -10, 20, 15]);
  assert.equal(a.maxDrawdown, 20);
  near(a.avgReturnPct, 3, 1e-12);
  assert.equal(a.holdWinH, 2);
  near(wilson95(5, 10)[0], 0.2366, 1e-3);
  near(wilson95(5, 10)[1], 0.7634, 1e-3);
  near(tCrit95(10), 2.228, 0.01);
  const o = analyseOpen([{ id: 'p', marketKind: 'crypto', symbol: 'BTC', pairLabel: 'BTC/VNE', side: 'short', leverage: 5, marginVne: 100, units: 1, entryPriceVne: 10, liquidationPriceVne: 12, openedAt: '' }], { BTC: 11 });
  near(o.unrealized, -50, 1e-9);
  near(o.nearestLiq.pct, 100 / 11, 1e-9);
});

const learner = { name: 'Nguyễn <b>A</b>', group: 'KTS & 1', comment: '=1+1\n<script>alert(1)</script>' };
const lab = (lang) => buildLabReport({ lang, labName: 'Lab', lessonTitle: 'Lesson', url: 'https://vneconomics.com/x/', at: new Date(T0), snapshot: snap, sweep: sweepOf(), trials: [], learner }).doc;
const deal = (lang) => buildTradeReport({ lang, marketName: 'Crypto', url: 'https://vneconomics.com/x/', at: new Date(T0), history: log, positions: [], marks: {}, learner }).doc;

test('reports are written in the chosen language only', () => {
  const VN = /[ăâđêôơưạảấầẩậắằặẹẻếềểệỉịọỏốồổộớờởợụủứừửựỳỵỷỹ]/i;
  for (const make of [lab, deal]) {
    const text = (d) => JSON.stringify(d.blocks.filter((b) => b.t !== 'chart')).replace(JSON.stringify(learner.comment), '');
    assert.match(text(make('vi')), VN);
    assert.doesNotMatch(text(make('en')), VN);
    assert.doesNotMatch(text(make('en')), /[\u4e00-\u9fff]/);
    assert.match(text(make('zh')), /[\u4e00-\u9fff]/);
    assert.doesNotMatch(text(make('zh')), VN);
  }
});

test('HTML, Word and Excel files are valid and escape what the reader typed', () => {
  assert.equal(crc32(new TextEncoder().encode('123456789')), 0xcbf43926);
  assert.equal(new Set(sheetNames(['Bảng: 1/2', 'Bảng: 1/2', 'x'.repeat(50)])).size, 3);
  assert.ok(sheetNames(['x'.repeat(50)])[0].length <= 31);
  const html = toHtml(lab('vi'), 'f');
  assert.doesNotMatch(html, /<script>alert|<b>A<\/b>/);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rp-'));
  try {
    for (const make of [lab, deal]) {
      const d = make('vi');
      fs.writeFileSync(path.join(dir, 'a.docx'), toDocx(d, d.blocks.filter((b) => b.t === 'chart').map(() => null)));
      fs.writeFileSync(path.join(dir, 'a.xlsx'), toXlsx(d));
      const r = spawnSync('python3', ['-I', '-c', `
import sys,zipfile,xml.dom.minidom as m
for f in sys.argv[1:]:
    z=zipfile.ZipFile(f); assert z.testzip() is None
    for n in z.namelist():
        if n.endswith(('.xml','.rels')): m.parseString(z.read(n))
    assert '<f>' not in ''.join(z.read(n).decode() for n in z.namelist() if n.endswith('.xml'))
`, path.join(dir, 'a.docx'), path.join(dir, 'a.xlsx')], { encoding: 'utf8' });
      assert.equal(r.status, 0, r.stderr || String(r.error));
    }
  } finally {
    fs.rmSync(dir, { recursive: true });
  }
  assert.ok(zipFiles([{ name: 'a', data: 'b' }]).length > 0);
});

test('every lab and exchange has the report panel', () => {
  const labs = ['AIDataLab', 'AcademicCouncil', 'BehaviorLab', 'DaoLab', 'DefiLab', 'EcomOps', 'GameTheory', 'MacroLab', 'MarketingSim', 'MonetaryPolicy', 'PersonalFinance', 'PlatformLab', 'SafetyLab', 'SeoLab', 'StartupLab', 'TestnetSwap', 'Tokenomics'];
  labs.forEach((x) => {
    const s = read(`${x}Page.tsx`);
    assert.match(s, /<LabReport/, x);
    assert.match(s, /onAdvice/, x);
  });
  assert.match(read('blockchain/BlockchainSimPage.tsx'), /<LabReport/);
  const pages = fs.readdirSync(SIM).filter((f) => /ExchangePage\.tsx$/.test(f));
  assert.equal(pages.length, 5);
  pages.forEach((f) => assert.match(read(f), /<TradeReport/, f));
});

test('reports stay on the device: no request and no storage in the report code', () => {
  for (const f of fs.readdirSync(path.join(SIM, 'report'))) assert.doesNotMatch(read(`report/${f}`), /\bfetch\(|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|indexedDB|\/api\//, f);
});

test('AI defaults avoid models being retired and use the right limits', () => {
  assert.ok(!Object.values(DEFAULT_MODELS).includes('gpt-4o-mini'));
  assert.deepEqual(openAiLimits('gpt-4o', 900), { temperature: 0.4, max_tokens: 900 });
  assert.equal(openAiLimits(DEFAULT_MODELS.openai, 900).max_completion_tokens, 900);
  assert.ok(!('temperature' in openAiLimits(DEFAULT_MODELS.openai, 900)));
});
