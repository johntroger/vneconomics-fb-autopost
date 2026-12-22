import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { ALL_TERMS } from '../src/features/glossary/data/index.ts';
import { COMPARISONS } from '../src/features/glossary/data/comparisons.ts';
import { REFERENCES } from '../src/features/glossary/data/references.ts';
import { canonicalTermSlug, DOMAINS, RESERVED, TERM_ALIASES } from '../src/features/glossary/glossaryMeta.ts';
import { CALCULATORS } from '../src/features/glossary/glossaryCalculators.ts';
import { apaCitation, fold, letterOf, linkify, searchEntries, termOfTheDay, toCsv, VN_SERIES } from '../src/features/glossary/glossaryData.ts';
import { maskTerm } from '../src/features/practice/practiceModels.ts';
import { buildGlossary } from '../scripts/sync-glossary.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const VN = /[ăâđêôơưĂÂĐÊÔƠƯ]|[àáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/i;
const HAN = /[\u4e00-\u9fff]/;
const slugs = new Set(ALL_TERMS.map((t) => t.s));
const built = buildGlossary();
const legacy = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/fixtures/glossary-legacy-slugs.json'), 'utf8'));
const entries = built.catalogs.vi.map((g) => ({ slug: g.slug, name: g.name, term: g.term, coreDefinition: g.short_definition, isFlagship: !!g.star, domain: g.domain, domainLabel: g.domain }));

test('content: unique slugs, links resolve, every old address still works', () => {
  assert.equal(slugs.size, ALL_TERMS.length);
  for (const t of ALL_TERMS) {
    assert.match(t.s, /^[a-z0-9-]+$/);
    assert.ok(!Object.values(RESERVED).includes(t.s), t.s);
    for (const r of t.rel ?? []) assert.ok(slugs.has(r) && r !== t.s, `${t.s} -> ${r}`);
    for (const k of t.src ?? []) assert.ok(REFERENCES[k], `${t.s}: ${k}`);
    if (t.star) assert.ok((t.ex || t.mix) && (t.src ?? []).length, `${t.s}: star term needs an example or a mix-up, and a source`);
  }
  for (const s of legacy) assert.ok(slugs.has(canonicalTermSlug(s)), s);
  for (const [from, to] of Object.entries(TERM_ALIASES)) assert.ok(!slugs.has(from) && slugs.has(to), from);
  for (const c of COMPARISONS) assert.ok(slugs.has(c.a) && slugs.has(c.b) && c.rows.length >= 3, c.slug);
  for (const [, url] of Object.values(REFERENCES)) assert.match(url, /^https?:\/\//);
  for (const d of DOMAINS) assert.ok(ALL_TERMS.filter((t) => t.d === d.id).length >= 20, d.id);
  for (const s of Object.keys(VN_SERIES)) assert.ok(slugs.has(s), s);
});

test('content: three real languages', () => {
  const check = (where, [vi, en, zh]) => {
    assert.ok(vi && en && zh, where);
    assert.doesNotMatch(en, VN, `${where} EN`);
    assert.doesNotMatch(en, HAN, `${where} EN`);
    assert.doesNotMatch(zh, VN, `${where} ZH`);
    assert.match(zh, HAN, `${where} ZH`);
    assert.doesNotMatch(vi, HAN, `${where} VI`);
  };
  for (const t of ALL_TERMS) {
    assert.doesNotMatch(t.en, VN, t.s);
    for (const k of ['def', 'more', 'ex', 'mix']) if (t[k]) check(`${t.s}.${k}`, t[k]);
  }
  for (const c of COMPARISONS) check(c.slug, c.sum);
  for (const d of DOMAINS) check(d.id, d.desc);
});

test('generated files match the source (run npm run sync:glossary)', () => {
  const dir = path.join(ROOT, 'public/glossary-content');
  assert.deepEqual(fs.readdirSync(dir).sort(), Object.keys(built.files).sort());
  for (const [name, data] of Object.entries(built.files)) assert.equal(fs.readFileSync(path.join(dir, name), 'utf8'), JSON.stringify(data), name);
  for (const [lang, list] of Object.entries(built.catalogs)) {
    const cat = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data', lang === 'vi' ? 'catalog.json' : `catalog.${lang}.json`), 'utf8'));
    assert.deepEqual(cat.glossary, JSON.parse(JSON.stringify(list)), lang);
    assert.equal(cat.stats.glossary_terms, list.length);
  }
});

test('calculators: defaults give finite results, known answers hold', () => {
  for (const c of CALCULATORS) {
    assert.ok(slugs.has(c.slug), c.slug);
    const out = c.run(Object.fromEntries(c.inputs.map((i) => [i.k, i.v])));
    assert.ok(out.length && out.every((o) => Number.isFinite(o.v)), c.slug);
    assert.equal(new Set(c.inputs.map((i) => i.k)).size, c.inputs.length);
  }
});

test('search: no accents needed, acronyms and exact names first', () => {
  assert.equal(searchEntries(entries, 'lam phat')[0].slug, 'inflation');
  assert.equal(searchEntries(entries, 'LẠM PHÁT')[0].slug, 'inflation');
  assert.equal(searchEntries(entries, 'cpi')[0].slug, 'cpi');
  assert.equal(searchEntries(entries, 'roas')[0].slug, 'roas');
  assert.deepEqual(searchEntries(entries, '  '), []);
  assert.equal(fold('Độ co giãn'), 'do co gian');
  assert.equal(letterOf({ name: 'Độ co giãn', term: 'Elasticity' }, 'vi'), 'D');
  assert.equal(letterOf({ name: '弹性', term: 'Elasticity' }, 'zh'), 'E');
});

test('term of the day is stable within a day and changes the next day', () => {
  const a = termOfTheDay(entries, '2026-12-22');
  assert.equal(a.slug, termOfTheDay(entries, '2026-12-22').slug);
  assert.notEqual(a.slug, termOfTheDay(entries, '2026-12-23').slug);
  assert.ok(a.isFlagship);
});

test('auto links: whole words, once per term, nothing lost', () => {
  const used = new Set();
  const text = 'Lạm phát cao làm lạm phát kỳ vọng tăng; phíCPI khác CPI.';
  const parts = linkify(text, [['inflation', 'Lạm phát'], ['cpi', 'Chỉ số giá tiêu dùng (CPI)']], used);
  assert.equal(parts.map((p) => (typeof p === 'string' ? p : p.text)).join(''), text);
  assert.deepEqual(parts.filter((p) => typeof p !== 'string').map((p) => p.slug), ['inflation', 'cpi']);
  assert.equal(parts.at(-1), '.');
  assert.deepEqual(linkify('Lạm phát', [['inflation', 'Lạm phát']], used), ['Lạm phát']);
  assert.equal(linkify('高通胀时期', [['inflation', '通胀']], new Set()).length, 3);
});

test('export and citation', () => {
  assert.match(toCsv([{ name: '=1+1', term: 'a"b', domainLabel: 'x', coreDefinition: 'y' }], ['a', 'b', 'c', 'd']), /"'=1\+1","a""b"/);
  assert.match(apaCitation('GDP', 'https://vneconomics.com/tu-dien/gdp/', 'en', new Date('2026-12-22T05:00:00Z')), /Retrieved December 22, 2026, from https/);
  assert.equal(maskTerm('通胀是价格上涨', '通胀'), '____是价格上涨');
});

const php = (() => {
  try {
    execFileSync('php', ['-v'], { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
})();
const ssr = (segments, lang) =>
  JSON.parse(
    execFileSync('php', ['-r', `define('VNE_APP',true);require $argv[1];$l=$argv[3];echo json_encode(vneSsrGlossary(json_decode($argv[2],true),$l,'https://vneconomics.com'.($l==='vi'?'':"/$l")));`, path.join(ROOT, 'api/ssr/glossary.php'), JSON.stringify(['tu-dien', ...segments]), lang], { encoding: 'utf8' }),
  );

test('SSR: every kind of page renders in three languages', { skip: !php && 'php not installed' }, () => {
  for (const lang of ['vi', 'en', 'zh']) {
    const home = ssr([], lang);
    assert.equal((home.body.match(/<li>/g) ?? []).length, ALL_TERMS.length + 2);
    const term = ssr(['gdp'], lang);
    assert.deepEqual(term.schemas.map((s) => s['@type']), ['DefinedTerm', 'FAQPage', 'BreadcrumbList']);
    assert.ok(term.desc.length > 40 && !term.title.includes('{'));
    assert.equal(ssr(['linh-vuc', 'ai'], lang).title.includes('{'), false);
    assert.match(ssr(['so-sanh', COMPARISONS[0].slug], lang).body, /<table>/);
    assert.match(ssr(['cong-thuc'], lang).body, /<li>/);
  }
  assert.doesNotMatch(JSON.stringify(ssr(['gdp'], 'en').title + ssr(['gdp'], 'en').desc), VN);
  assert.equal(ssr(['smart-contract'], 'en').redirect, 'https://vneconomics.com/en/tu-dien/smart-contracts/');
  assert.equal(ssr(['khong-co-muc-nay'], 'vi').notFound, true);
  assert.equal(ssr(['linh-vuc', '../../x'], 'vi').notFound, true);
});

test('wiring: router, SSR, sitemap, search index', () => {
  const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
  assert.match(read('src/App.tsx'), /path="\/tu-dien\/\*"/);
  assert.match(read('api/ssr_render.php'), /vneSsrGlossary\(/);
  assert.match(read('api/sitemap.php'), /vneGlossaryPaths\(true\)/);
  assert.match(read('.github/workflows/deploy-plesk.yml'), /cp -r api\/\*/);
  assert.equal(JSON.parse(read('public/seo-index.json')).glossary.length, ALL_TERMS.length);
});
