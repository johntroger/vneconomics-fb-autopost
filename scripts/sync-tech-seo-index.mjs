import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const sourcePath = path.join(ROOT, 'src', 'features', 'tech-mall', 'techCatalogData.ts');
const outputPath = path.join(ROOT, 'public', 'tech-seo-index.json');

const tsCode = fs.readFileSync(sourcePath, 'utf8');
const transpiled = ts.transpileModule(tsCode, {
  compilerOptions: {
    module: ts.ModuleKind.ESNext,
    target: ts.ScriptTarget.ES2022,
  },
});

const tempFile = path.join(ROOT, 'scripts', '.tmp-tech-catalog.mjs');
fs.writeFileSync(tempFile, transpiled.outputText, 'utf8');

try {
  const mod = await import(`file://${tempFile}?t=${Date.now()}`);
  const products = Array.isArray(mod.TECH_PRODUCTS) ? mod.TECH_PRODUCTS : [];
  const faqs = Array.isArray(mod.TECH_MALL_FAQS) ? mod.TECH_MALL_FAQS : [];

  const payload = {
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

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, JSON.stringify(payload, null, 2) + '\n', 'utf8');
  console.log(`Synced ${products.length} Tech Mall items to public/tech-seo-index.json`);
} finally {
  if (fs.existsSync(tempFile)) {
    fs.unlinkSync(tempFile);
  }
}
