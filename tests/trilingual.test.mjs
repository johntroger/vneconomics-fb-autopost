import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');

const VN_DIACRITIC_RE =
  /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđÀÁẠẢÃÂẦẤẬẨẪĂẰẮẶẲẴÈÉẸẺẼÊỀẾỆỂỄÌÍỊỈĨÒÓỌỎÕÔỒỐỘỔỖƠỜỚỢỞỠÙÚỤỦŨƯỪỨỰỬỮỲÝỴỶỸĐ]/g;
const CJK_RE = /[\u4e00-\u9fff]/;

test('Simplified Chinese locale dictionary (zh.ts) contains ZERO Vietnamese characters and matches vi.ts sections', () => {
  const viRaw = fs.readFileSync(path.join(ROOT, 'src', 'core', 'i18n', 'locales', 'vi.ts'), 'utf8');
  const zhRaw = fs.readFileSync(path.join(ROOT, 'src', 'core', 'i18n', 'locales', 'zh.ts'), 'utf8');

  const codeOnlyZh = zhRaw
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '');
  const vnMatches = codeOnlyZh.match(VN_DIACRITIC_RE) || [];
  assert.equal(vnMatches.length, 0, `Found Vietnamese chars in zh.ts: ${vnMatches.slice(0, 10).join(', ')}`);
  assert.ok(CJK_RE.test(codeOnlyZh), 'Expected Simplified Chinese CJK characters in zh.ts');

  for (const section of ['common:', 'topBar:', 'nav:', 'footer:', 'mobile:', 'home:', 'practice:']) {
    assert.ok(viRaw.includes(section), `Missing section ${section} in vi.ts`);
    assert.ok(zhRaw.includes(section), `Missing section ${section} in zh.ts`);
  }
});

test('Chinese catalog (catalog.zh.json) contains ZERO Vietnamese characters and preserves full item parity', () => {
  const viCatalog = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'catalog.json'), 'utf8'));
  const zhPath = path.join(ROOT, 'src', 'data', 'catalog.zh.json');
  assert.ok(fs.existsSync(zhPath), 'Missing src/data/catalog.zh.json');
  const zhText = fs.readFileSync(zhPath, 'utf8');
  const vnMatches = zhText.match(VN_DIACRITIC_RE) || [];
  assert.equal(vnMatches.length, 0, `Found Vietnamese chars in catalog.zh.json: ${vnMatches.slice(0, 20).join(', ')}`);

  const zhCatalog = JSON.parse(zhText);
  assert.equal(zhCatalog.posts.length, viCatalog.posts.length, 'Post count mismatch in catalog.zh.json');
  assert.equal(zhCatalog.products.length, viCatalog.products.length, 'Product count mismatch in catalog.zh.json');
  assert.equal(zhCatalog.courses.length, viCatalog.courses.length, 'Course count mismatch in catalog.zh.json');
  assert.equal(zhCatalog.glossary.length, viCatalog.glossary.length, 'Glossary count mismatch in catalog.zh.json');
});

test('staticPages.json contains Simplified Chinese (*Zh) fields for all 20 pages with ZERO Vietnamese', () => {
  const pages = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'staticPages.json'), 'utf8'));
  assert.equal(pages.length, 20);
  for (const p of pages) {
    assert.ok(p.titleZh && CJK_RE.test(p.titleZh), `Missing Chinese titleZh for /${p.slug}/`);
    const zhText = [p.categoryLabelZh, p.titleZh, p.subtitleZh, p.summaryZh, ...(p.keyHighlightsZh || [])].join(' ');
    const vnMatches = zhText.match(VN_DIACRITIC_RE) || [];
    assert.equal(vnMatches.length, 0, `Found Vietnamese chars in Zh fields of /${p.slug}/`);
  }
});

test('Mainland China GFW-safe bootstrap, /en/ and /zh/ routing, SSR & sitemap are wired', () => {
  const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const mainTsx = fs.readFileSync(path.join(ROOT, 'src', 'main.tsx'), 'utf8');
  const useSeoTs = fs.readFileSync(path.join(ROOT, 'src', 'core', 'seo', 'useSEO.ts'), 'utf8');
  const ssrPhp = fs.readFileSync(path.join(ROOT, 'api', 'ssr_render.php'), 'utf8');
  const sitemapPhp = fs.readFileSync(path.join(ROOT, 'api', 'sitemap.php'), 'utf8');
  const htaccess = fs.readFileSync(path.join(ROOT, 'public', '.htaccess'), 'utf8');
  const migSql = fs.readFileSync(path.join(ROOT, 'migrations', '014_trilingual_zh.sql'), 'utf8');
  const ruleMd = fs.readFileSync(path.join(ROOT, '.agents', 'rules', 'trilingual-content-policy.md'), 'utf8');

  assert.ok(indexHtml.includes('/^\\/zh(\\/|$)/i') && indexHtml.includes('/^\\/en(\\/|$)/i'), 'index.html must detect /zh/ and /en/');
  assert.ok(mainTsx.includes("isZhPathname() ? '/zh' : isEnPathname() ? '/en' : '/'"), 'main.tsx must set BrowserRouter basename for /zh and /en');
  assert.ok(useSeoTs.includes('withEnPrefix(baseRoute)') && useSeoTs.includes('withZhPrefix(baseRoute)'), 'useSEO.ts must emit /en/ and /zh/ hreflang');
  assert.ok(ssrPhp.includes("hreflang=\"zh-Hans\"") && ssrPhp.includes('$hrefEn = $baseUrl . \'/en\''), 'ssr_render.php must emit /en/ and /zh/ hreflang');
  assert.ok(sitemapPhp.includes("'en', 'zh'") && sitemapPhp.includes("$type === 'en' || $type === 'zh'"), 'sitemap.php must include en and zh sitemaps');
  assert.ok(htaccess.includes('en|zh)-sitemap\\.xml'), '.htaccess must rewrite en-sitemap.xml and zh-sitemap.xml');
  assert.ok(migSql.includes('title_zh') && migSql.includes('content_html_zh'), '014_trilingual_zh.sql missing zh columns');
  assert.ok(ruleMd.includes('Language Purity Matrix'), 'trilingual-content-policy.md must define Language Purity Matrix');
});

test('Codebase-wide Language Purity Matrix: VI has no CJK, EN has ONLY English, ZH has no VN', () => {
  const hasVn = (s) =>
    /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđÀÁẠẢÃÂẦẤẬẨẪĂẰẮẶẲẴÈÉẸẺẼÊỀẾỆỂỄÌÍỊỈĨÒÓỌỎÕÔỒỐỘỔỖƠỜỚỢỞỠÙÚỤỦŨƯỪỨỰỬỮỲÝỴỶỸĐ]/.test(
      s,
    );
  const hasCjk = (s) => /[\u4e00-\u9fff]/.test(s);

  const walk = (dir) => {
    let out = [];
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) out = out.concat(walk(p));
      else if (/\.(ts|tsx)$/.test(e.name)) out.push(p);
    }
    return out;
  };

  // 1. Catalog VI has 0 CJK, Catalog EN has 0 VN and 0 CJK
  const viCatRaw = fs.readFileSync(path.join(ROOT, 'src', 'data', 'catalog.json'), 'utf8');
  const enCatRaw = fs.readFileSync(path.join(ROOT, 'src', 'data', 'catalog.en.json'), 'utf8');
  assert.equal(hasCjk(viCatRaw), false, 'catalog.json (VI) must not contain CJK characters');
  assert.equal(hasCjk(enCatRaw), false, 'catalog.en.json (EN) must not contain CJK characters');
  assert.equal(hasVn(enCatRaw), false, 'catalog.en.json (EN) must not contain Vietnamese characters');

  // 2. Scan all tx({ vi, en, zh }) calls across src/
  const txRe = /tx\(\{\s*vi:\s*("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')\s*,\s*en:\s*("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')(?:\s*,\s*zh:\s*("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'))?\s*\}\)/g;
  const propEnRe = /\b([a-zA-Z0-9_]*En)\s*:\s*("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)/g;
  const propViRe = /\b([a-zA-Z0-9_]*Vi)\s*:\s*("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)/g;

  const violations = [];
  for (const fp of walk(path.join(ROOT, 'src'))) {
    const txt = fs.readFileSync(fp, 'utf8');
    let m;
    while ((m = txRe.exec(txt)) !== null) {
      const [, viStr, enStr, zhStr] = m;
      if (hasCjk(viStr)) violations.push(`VI has CJK in ${path.basename(fp)}: ${viStr}`);
      if (hasVn(enStr) || hasCjk(enStr)) violations.push(`EN impure in ${path.basename(fp)}: ${enStr}`);
      if (!zhStr) violations.push(`Missing ZH in ${path.basename(fp)}: ${enStr}`);
      else if (hasVn(zhStr)) violations.push(`ZH has VN in ${path.basename(fp)}: ${zhStr}`);
    }
    while ((m = propEnRe.exec(txt)) !== null) {
      if (hasVn(m[2]) || hasCjk(m[2])) {
        violations.push(`${m[1]} impure in ${path.basename(fp)}: ${m[2].slice(0, 60)}`);
      }
    }
    while ((m = propViRe.exec(txt)) !== null) {
      if (hasCjk(m[2])) {
        violations.push(`${m[1]} has CJK in ${path.basename(fp)}: ${m[2].slice(0, 60)}`);
      }
    }
  }
  assert.deepEqual(violations, []);
});

test('skills.zh.json translates all 1000 AI Skills with CJK and ZERO Vietnamese', () => {
  const raw = fs.readFileSync(path.join(ROOT, 'src', 'data', 'skills.zh.json'), 'utf8');
  const data = JSON.parse(raw);
  const slugs = Object.keys(data.skills || {});
  assert.equal(slugs.length, 1000, `Expected 1000 skills in skills.zh.json, got ${slugs.length}`);
  assert.ok(CJK_RE.test(raw), 'skills.zh.json must contain CJK characters');
  const collectStrings = (node) =>
    typeof node === 'string'
      ? [node]
      : Array.isArray(node)
        ? node.flatMap(collectStrings)
        : node && typeof node === 'object'
          ? Object.values(node).flatMap(collectStrings)
          : [];
  const allValuesText = collectStrings(data).join(' ');
  const vnMatches = allValuesText.match(VN_DIACRITIC_RE) || [];
  assert.equal(vnMatches.length, 0, `Found Vietnamese chars in skills.zh.json values: ${vnMatches.slice(0, 5).join(', ')}`);
});

test('techMall.zh.json translates all 1000 Tech Mall products with CJK and ZERO Vietnamese', () => {
  const raw = fs.readFileSync(path.join(ROOT, 'src', 'data', 'techMall.zh.json'), 'utf8');
  const data = JSON.parse(raw);
  const slugs = Object.keys(data.products || {});
  assert.equal(slugs.length, 1000, `Expected 1000 products in techMall.zh.json, got ${slugs.length}`);
  assert.ok(CJK_RE.test(raw), 'techMall.zh.json must contain CJK characters');
  const vnMatches = raw.match(VN_DIACRITIC_RE) || [];
  assert.equal(vnMatches.length, 0, `Found Vietnamese chars in techMall.zh.json: ${vnMatches.slice(0, 5).join(', ')}`);
});
