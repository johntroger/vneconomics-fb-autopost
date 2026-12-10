import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const VI_DIACRITICS_RE = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđÀÁẠẢÃÂẦẤẬẨẪĂẰẮẶẲẴÈÉẸẺẼÊỀẾỆỂỄÌÍỊỈĨÒÓỌỎÕÔỒỐỘỔỖƠỜỚỢỞỠÙÚỤỦŨƯỪỨỰỬỮỲÝỴỶỸĐ]/;

async function loadTechCatalog() {
  const entry = path.join(ROOT, 'src', 'features', 'tech-mall', 'techCatalogData.ts');
  const tmpOut = path.join(ROOT, 'tests', '.tmp-tech-mall-test.mjs');
  await build({
    entryPoints: [entry],
    bundle: true,
    format: 'esm',
    platform: 'node',
    outfile: tmpOut,
    logLevel: 'silent',
  });
  try {
    return await import(`file://${tmpOut}?t=${Date.now()}`);
  } finally {
    if (fs.existsSync(tmpOut)) fs.unlinkSync(tmpOut);
  }
}

test('Tech Mall catalog enforces unique slugs, bilingual purity, and E-E-A-T fields', async () => {
  const mod = await loadTechCatalog();
  const products = mod.TECH_PRODUCTS;
  const categories = mod.TECH_CATEGORIES;

  assert.ok(Array.isArray(categories) && categories.length === 25, 'Expected 25 Tech Mall categories');
  assert.ok(Array.isArray(products) && products.length >= 54, `Expected >= 54 items, got ${products.length}`);

  const validCats = new Set(categories.map((c) => c.slug));
  const seenSlugs = new Set();

  for (const item of products) {
    assert.match(item.slug, /^[a-z0-9-]+$/, `Invalid slug format: ${item.slug}`);
    assert.ok(!seenSlugs.has(item.slug), `Duplicate slug detected: ${item.slug}`);
    seenSlugs.add(item.slug);

    assert.ok(validCats.has(item.categorySlug), `Unknown categorySlug "${item.categorySlug}" on ${item.slug}`);
    assert.ok(item.referenceUrl.startsWith('https://'), `referenceUrl must be HTTPS on ${item.slug}`);
    assert.ok(item.tldrVi.length >= 20 && item.tldrEn.length >= 20, `Missing TL;DR on ${item.slug}`);
    assert.ok(item.specs.length >= 2, `Expected >= 2 specs on ${item.slug}`);
    assert.ok(item.prosVi.length >= 1 && item.considerationsVi.length >= 1, `Two-sided E-E-A-T pros/cons required on ${item.slug}`);

    assert.ok(!VI_DIACRITICS_RE.test(item.titleEn), `Vietnamese leaked into titleEn on ${item.slug}`);
    assert.ok(!VI_DIACRITICS_RE.test(item.shortDescEn), `Vietnamese leaked into shortDescEn on ${item.slug}`);
    assert.ok(!VI_DIACRITICS_RE.test(item.tldrEn), `Vietnamese leaked into tldrEn on ${item.slug}`);
    assert.ok(!VI_DIACRITICS_RE.test(item.priceNoteEn), `Vietnamese leaked into priceNoteEn on ${item.slug}`);
  }
});

test('Tech Mall SEO & Search indexes stay synced with TECH_PRODUCTS', async () => {
  const mod = await loadTechCatalog();
  const count = mod.TECH_PRODUCTS.length;

  const seoIndex = JSON.parse(fs.readFileSync(path.join(ROOT, 'public', 'tech-seo-index.json'), 'utf8'));
  const searchIndex = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'tech-search-index.json'), 'utf8'));

  assert.equal(seoIndex.items.length, count, 'public/tech-seo-index.json out of sync — run npm run sync:tech-seo');
  assert.equal(searchIndex.length, count, 'src/data/tech-search-index.json out of sync — run npm run sync:tech-seo');
});

test('Tech Mall is wired into App.tsx, Header.tsx, sitemap.php, ssr_render.php, and llms.php', () => {
  const app = fs.readFileSync(path.join(ROOT, 'src', 'App.tsx'), 'utf8');
  const header = fs.readFileSync(path.join(ROOT, 'src', 'core', 'ui', 'Header.tsx'), 'utf8');
  const sitemap = fs.readFileSync(path.join(ROOT, 'api', 'sitemap.php'), 'utf8');
  const ssr = fs.readFileSync(path.join(ROOT, 'api', 'ssr_render.php'), 'utf8');
  const llms = fs.readFileSync(path.join(ROOT, 'api', 'llms.php'), 'utf8');

  assert.ok(app.includes('/san-cong-nghe'), 'App.tsx missing /san-cong-nghe route');
  assert.ok(header.includes('/san-cong-nghe/'), 'Header.tsx missing /san-cong-nghe/ nav link');
  assert.ok(sitemap.includes('tech-seo-index.json'), 'sitemap.php missing tech-seo-index.json');
  assert.ok(ssr.includes('tech-seo-index.json'), 'ssr_render.php missing tech-seo-index.json');
  assert.ok(llms.includes('tech-seo-index.json'), 'llms.php missing tech-seo-index.json');
});
