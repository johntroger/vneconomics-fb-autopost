import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const sourcePath = path.join(ROOT, 'src', 'features', 'tech-mall', 'techCatalogData.ts');
const seoOutputPath = path.join(ROOT, 'public', 'tech-seo-index.json');
const searchOutputPath = path.join(ROOT, 'src', 'data', 'tech-search-index.json');
const tempFile = path.join(ROOT, 'scripts', '.tmp-tech-bundle.mjs');

try {
  await build({
    entryPoints: [sourcePath],
    bundle: true,
    format: 'esm',
    platform: 'node',
    outfile: tempFile,
    logLevel: 'silent',
  });

  const mod = await import(`file://${tempFile}?t=${Date.now()}`);
  const products = Array.isArray(mod.TECH_PRODUCTS) ? mod.TECH_PRODUCTS : [];
  const faqs = Array.isArray(mod.TECH_MALL_FAQS) ? mod.TECH_MALL_FAQS : [];

  const seoPayload = {
    generatedAt: new Date().toISOString(),
    count: products.length,
    marketplace_faqs: faqs.map((f) => ({ q: f.qVi, a: f.aVi })),
    items: products.map((p) => ({
      slug: p.slug,
      division: p.division,
      categorySlug: p.categorySlug,
      titleVi: p.titleVi,
      titleEn: p.titleEn,
      vendor: p.vendor,
      releaseYear: p.releaseYear,
      priceNoteVi: p.priceNoteVi,
      shortDescVi: p.shortDescVi,
      tldrVi: p.tldrVi,
      economicImpactVi: p.economicImpactVi,
      prosVi: p.prosVi || [],
      considerationsVi: p.considerationsVi || [],
      referenceUrl: p.referenceUrl,
      referenceDomain: p.referenceDomain,
      docsUrl: p.docsUrl || null,
      specs: (p.specs || []).map((s) => ({
        label: s.labelVi,
        value: s.valueVi,
      })),
    })),
  };

  const searchPayload = products.map((p) => ({
    k: 'tech',
    t: `${p.titleVi} — ${p.vendor}`,
    te: `${p.titleEn} — ${p.vendor}`,
    u: `/san-cong-nghe/${p.slug}/`,
  }));

  fs.mkdirSync(path.dirname(seoOutputPath), { recursive: true });
  fs.writeFileSync(seoOutputPath, JSON.stringify(seoPayload, null, 2) + '\n', 'utf8');

  fs.mkdirSync(path.dirname(searchOutputPath), { recursive: true });
  fs.writeFileSync(searchOutputPath, JSON.stringify(searchPayload) + '\n', 'utf8');

  console.log(`Synced ${products.length} Tech Mall items -> public/tech-seo-index.json & src/data/tech-search-index.json`);
} finally {
  if (fs.existsSync(tempFile)) {
    fs.unlinkSync(tempFile);
  }
}
