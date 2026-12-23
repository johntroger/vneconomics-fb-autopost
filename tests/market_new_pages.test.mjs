import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { MARKET_MENU_ITEMS, MARKET_ROOT_SLUGS } from '../src/features/market/marketPages.ts';
import { silverFacts, holding, usdOzToVndTael, worldLine } from '../src/features/market/silver/silverModel.ts';
import { silverFaq, silverSeoDesc } from '../src/features/market/silver/silverContent.ts';
import { WORLD_SPECS, advancers, corrRanking, marketState, rebase, sessionBarVn, specOf } from '../src/features/market/world/worldModel.ts';
import { worldFaq, worldSeoDesc } from '../src/features/market/world/worldContent.ts';
import { KINDS, allEvents, countdown, localToUtc, nextMajor, toIcs, upcoming } from '../src/features/market/calendar/calendarModel.ts';
import { calendarFaq, calendarSeoDesc } from '../src/features/market/calendar/calendarContent.ts';
import { RE, buyHome, latestPriced, priceChange, quarterLabel, quarterShort } from '../src/features/market/realestate/realEstateModel.ts';
import { realEstateFaq, realEstateSeoDesc } from '../src/features/market/realestate/realEstateContent.ts';
import { carbonPageFaq, carbonSeoDesc } from '../src/features/market/carbon/carbonPageContent.ts';
import { allQuotes, feedById, fxVnd } from '../src/features/sim/carbon/carbonSimModel.ts';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const VI = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
const CJK = /[\u4e00-\u9fff]/;
const LANGS = ['vi', 'en', 'zh'];
const NEW = ['world_stock', 'silver', 'calendar', 'real_estate', 'carbon'];

function clean(text, lang, where) {
  if (lang === 'vi') assert.doesNotMatch(text, CJK, where);
  else assert.doesNotMatch(text, VI, where);
  assert.doesNotMatch(text, /undefined|NaN|\[object|—/, where);
}

test('every market page is wired once, from the registry', () => {
  const app = read('src/App.tsx');
  const check = read('scripts/site-check.mjs');
  for (const m of MARKET_MENU_ITEMS) {
    if (!m.path.startsWith('/thi-truong/')) assert.ok(app.includes(`path="${m.path}*"`), `route ${m.path}`);
    assert.ok(MARKET_ROOT_SLUGS.includes(m.path.split('/')[1]));
  }
  for (const type of NEW) {
    const m = MARKET_MENU_ITEMS.find((x) => x.type === type);
    assert.ok(m, type);
    assert.ok(check.includes(`'${m.path}'`), `site-check ${m.path}`);
    for (const l of ['En', 'Zh']) for (const k of ['title', 'short', 'desc']) assert.doesNotMatch(m[k + l], VI);
  }
  // Máy chủ và phần tên hồ sơ đọc cùng tệp đăng ký, không chép danh sách riêng
  for (const f of ['api/ssr_render.php', 'api/sitemap.php', 'api/profiles.php']) assert.match(read(f), /core\/market_pages\.php/);
  assert.match(read('src/features/account/publicProfileService.ts'), /MARKET_ROOT_SLUGS/);
});

test('silver: spread, premium, kilo saving and holding result', () => {
  const b = { items: [{ id: 'bar1', unit: 'tael', buy: 1_500_000, sell: 1_600_000 }, { id: 'kilo', unit: 'kg', buy: 1, sell: 40_000_000 }], world: { silver: { price: 32 }, goldUsd: 3200, usdVnd: 26_000, vndPerTael: 1_250_000 } };
  const f = silverFacts(b);
  assert.equal(f.spread, 100_000);
  assert.equal(f.spreadPct, 6.25);
  assert.ok(Math.abs(f.premiumPct - 28) < 1e-9);
  assert.equal(f.ratio, 100);
  assert.ok(Math.abs(f.kiloSaving - 6.25) < 1e-9);
  assert.equal(silverFacts(null).sell, 0);
  const h = holding(10, 1_600_000, 1_500_000);
  assert.equal(h.profit, -1_000_000);
  assert.ok(Math.abs(h.needPct - 6.6667) < 1e-3);
  assert.equal(holding(0, 1, 1), null);
  assert.ok(Math.abs(usdOzToVndTael(32, 26_000) - 1_003_094) < 500);
  assert.equal(worldLine([{ t: 1, v: 32 }, { t: 5, v: 33 }], 26_000, 3).length, 1);
  for (const l of LANGS) {
    clean(silverSeoDesc(f, '23/12/2026', l), l, `silver seo ${l}`);
    for (const x of silverFaq(f, l)) clean(`${x.q} ${x.a}`, l, `silver faq ${l}`);
  }
});

test('world: sessions in Vietnam time follow daylight saving, holidays are not "open"', () => {
  assert.equal(sessionBarVn('ny', new Date('2026-12-23T00:00:00Z')).label, '21:30 – 04:00');
  assert.equal(sessionBarVn('ny', new Date('2026-07-01T00:00:00Z')).label, '20:30 – 03:00');
  const dow = specOf('^DJI');
  const now = new Date('2026-12-23T16:00:00Z');
  const sec = now.getTime() / 1000;
  assert.equal(marketState(dow, { time: sec - 60 }, now).state, 'open');
  assert.equal(marketState(dow, { time: sec - 20 * 3600 }, now).state, 'closed');
  assert.equal(marketState(dow, { time: sec }, new Date('2026-12-26T16:00:00Z')).state, 'closed');
  assert.equal(new Set(WORLD_SPECS.map((s) => s.symbol)).size, WORLD_SPECS.length);
});

test('world: rebasing starts both lines at 100 and rankings skip US-listed Vietnam funds', () => {
  const D = 86400;
  const [a, b] = rebase([{ t: 0, v: 50 }, { t: 5 * D, v: 100 }, { t: 6 * D, v: 110 }], [{ t: 5 * D, v: 20 }, { t: 6 * D, v: 19 }]);
  assert.deepEqual(a.map((x) => Math.round(x.v)), [100, 110]);
  assert.deepEqual(b.map((x) => Math.round(x.v)), [100, 95]);
  const items = WORLD_SPECS.map((s, i) => ({ symbol: s.symbol, price: 100 + i, ch1d: i % 2 ? 1 : -1, corrVn: i / 100, time: 0 }));
  const rank = corrRanking(items);
  assert.ok(rank.every((x) => !['vnus', 'futures'].includes(specOf(x.symbol).group)));
  assert.ok(rank[0].corrVn > rank[rank.length - 1].corrVn);
  const adv = advancers(items);
  assert.equal(adv.up + adv.down, adv.total);
  for (const l of LANGS) {
    clean(worldSeoDesc(items, '23/12/2026', l), l, `world seo ${l}`);
    for (const x of worldFaq(items, new Date('2026-12-23T03:00:00Z'), l)) clean(`${x.q} ${x.a}`, l, `world faq ${l}`);
  }
});

test('calendar: local times convert across daylight saving, next event and .ics are right', () => {
  assert.equal(new Date(localToUtc('2027-01-13', '08:30', 'America/New_York')).toISOString(), '2027-01-13T13:30:00.000Z');
  assert.equal(new Date(localToUtc('2027-07-14', '08:30', 'America/New_York')).toISOString(), '2027-07-14T12:30:00.000Z');
  const now = Date.parse('2026-12-23T03:00:00Z');
  const events = allEvents();
  const next = upcoming(events, now);
  assert.ok(next.length > 40 && next.length < events.length + 1);
  const major = nextMajor(events, now);
  assert.equal(major.kind.impact, 3);
  assert.ok(countdown(major, now) === null || countdown(major, now).days >= 0);
  for (const k of KINDS) {
    assert.equal(new Set(k.dates).size, k.dates.length, k.id);
    for (const d of k.dates) assert.ok(!Number.isNaN(Date.parse(d)) && /^\d{4}-\d\d-\d\d$/.test(d), `${k.id} ${d}`);
    for (const l of LANGS) clean(`${k.name[l]} ${k.why[l]}`, l, `${k.id} ${l}`);
  }
  // Họp Fed kết thúc vào thứ Tư
  for (const d of KINDS.find((k) => k.id === 'fomc').dates) assert.equal(new Date(`${d}T00:00:00Z`).getUTCDay(), 3, d);
  // Hợp đồng tương lai VN30 đáo hạn thứ Năm tuần thứ ba
  for (const d of KINDS.find((k) => k.id === 'vn30f').dates) {
    const day = new Date(`${d}T00:00:00Z`);
    assert.ok(day.getUTCDay() === 4 && day.getUTCDate() >= 15 && day.getUTCDate() <= 21, d);
  }
  const ics = toIcs(next, 'vi', now);
  assert.equal(ics.match(/BEGIN:VEVENT/g).length, next.length);
  for (const line of ics.split('\r\n')) assert.ok(Buffer.byteLength(line) <= 75, line);
  for (const l of LANGS) {
    clean(calendarSeoDesc(major, l), l, `calendar seo ${l}`);
    for (const x of calendarFaq(now, l)) clean(`${x.q} ${x.a}`, l, `calendar faq ${l}`);
  }
});

test('real estate: data adds up, gaps stay gaps, loan maths is right', () => {
  assert.equal(quarterShort('2026Q3'), 'Q3/26');
  assert.equal(quarterLabel('2026Q3', 'vi'), 'quý 3/2026');
  assert.equal(RE.latest, RE.quarters[RE.quarters.length - 1].q);
  assert.ok(RE.quarters.some((q) => q.price === null));
  assert.equal(priceChange('hn', '2025Q2', latestPriced().q), null);
  for (const q of RE.quarters) {
    if (q.deals) assert.ok(Math.abs(q.deals.homes + q.deals.land - q.deals.total) <= 2, q.q);
    for (const s of q.src ?? []) assert.ok(RE.sources[s], s);
  }
  for (const s of Object.values(RE.sources)) assert.match(s.url, /^https:\/\//);
  const r = buyHome({ pricePerM2: 100, area: 60, income: 50, downPct: 50, years: 20, rate: 12 });
  assert.equal(r.price, 6000);
  assert.equal(r.yearsOfIncome, 10);
  assert.ok(Math.abs(r.monthly - 33.03) < 0.01);
  assert.ok(Math.abs(r.incomeNeeded - 82.58) < 0.02);
  assert.equal(buyHome({ pricePerM2: 100, area: 60, income: 50, downPct: 50, years: 20, rate: 0 }).monthly, 12.5);
  assert.equal(buyHome({ pricePerM2: 100, area: 0, income: 50, downPct: 50, years: 20, rate: 8 }), null);
  for (const l of LANGS) {
    clean(realEstateSeoDesc(l), l, `re seo ${l}`);
    for (const x of realEstateFaq(l)) clean(`${x.q} ${x.a}`, l, `re faq ${l}`);
    for (const row of [...RE.cities, ...RE.primary.rows, ...RE.inventory.rows]) clean(row[l], l, `re row ${row.en}`);
  }
});

test('carbon: page shares the simulator quotes, CBAM prices live in one file', () => {
  const byId = feedById(null);
  const eua = allQuotes(byId, fxVnd(byId))['CO2:EUA'];
  assert.equal(carbonSeoDesc(eua, '23/12/2026', 'vi'), '', 'không có giá trực tiếp thì không ghi giá vào mô tả');
  for (const l of LANGS) {
    const faq = carbonPageFaq(eua, l);
    assert.equal(faq.length, 5);
    for (const x of faq) clean(`${x.q} ${x.a}`, l, `carbon faq ${l}`);
    clean(carbonSeoDesc({ ...eua, fromFeed: true }, '23/12/2026', l), l, `carbon seo ${l}`);
  }
  assert.match(read('src/features/sim/carbon/carbonSimModel.ts'), /CBAM_PRICES.*=.*reference\.cbam/);
  assert.match(read('api/core/carbon_sim.php'), /carbon_reference\.json/);
});
