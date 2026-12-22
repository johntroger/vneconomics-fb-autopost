#!/usr/bin/env node
/**
 * Sinh dữ liệu Từ điển từ src/features/glossary/data/*.ts:
 *  - mảng glossary và stats trong ba tệp src/data/catalog*.json (danh sách nhẹ cho trình duyệt)
 *  - public/glossary-content/<lĩnh vực>.<vi|en|zh>.json (nội dung đầy đủ, trình duyệt và SSR cùng đọc)
 *  - public/glossary-content/so-sanh.<vi|en|zh>.json
 *  - public/glossary-content/index.<vi|en|zh>.json (tiêu đề trang, lĩnh vực, danh sách rút gọn; chỉ PHP đọc)
 *  - search-index.json và seo-index.json qua syncAllIndexes
 * Chạy: npm run sync:glossary
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ALL_TERMS, TERMS_BY_DOMAIN } from '../src/features/glossary/data/index.ts';
import { COMPARISONS } from '../src/features/glossary/data/comparisons.ts';
import { REFERENCES } from '../src/features/glossary/data/references.ts';
import { DOMAINS, domainMeta, TERM_ALIASES } from '../src/features/glossary/glossaryMeta.ts';
import { glossaryHeads } from '../src/features/glossary/glossaryHeads.ts';
import { CALCULATORS } from '../src/features/glossary/glossaryCalculators.ts';
import { syncAllIndexes } from './sync-all-indexes.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const LANGS = ['vi', 'en', 'zh'];
const SOURCE_LABEL = ['Biên tập VNEconomics', 'VNEconomics Editorial', 'VNEconomics 编辑部'];

export function buildGlossary() {
  const bySlug = new Map(ALL_TERMS.map((t) => [t.s, t]));
  const names = (t) => [t.vi, t.en, t.zh];
  const back = new Map();
  for (const t of ALL_TERMS) for (const r of t.rel ?? []) back.set(r, [...(back.get(r) ?? []), t.s]);
  const files = {};
  const catalogs = {};
  LANGS.forEach((lang, li) => {
    const ref = (slug) => [slug, names(bySlug.get(slug))[li]];
    for (const [domain, terms] of Object.entries(TERMS_BY_DOMAIN)) {
      files[`${domain}.${lang}.json`] = Object.fromEntries(
        terms.map((t) => {
          const rel = t.rel ?? [];
          return [
            t.s,
            {
              s: t.s,
              n: names(t),
              d: domain,
              ...(t.star ? { star: 1 } : {}),
              def: t.def[li],
              ...(t.more ? { more: t.more[li] } : {}),
              ...(t.ex ? { ex: t.ex[li] } : {}),
              ...(t.mix ? { mix: t.mix[li] } : {}),
              ...(t.f ? { f: typeof t.f === 'string' ? t.f : t.f[li] } : {}),
              rel: rel.map(ref),
              back: (back.get(t.s) ?? []).filter((s) => !rel.includes(s)).slice(0, 8).map(ref),
              src: (t.src ?? []).map((k) => REFERENCES[k]),
              cmp: COMPARISONS.filter((c) => c.a === t.s || c.b === t.s).map((c) => c.slug),
            },
          ];
        }),
      );
    }
    files[`so-sanh.${lang}.json`] = COMPARISONS.map((c) => ({
      slug: c.slug,
      a: c.a,
      b: c.b,
      na: c.na[li],
      nb: c.nb[li],
      defA: bySlug.get(c.a).def[li],
      defB: bySlug.get(c.b).def[li],
      sum: c.sum[li],
      rows: c.rows.map((r) => r.map((x) => x[li])),
    }));
    files[`index.${lang}.json`] = {
      heads: glossaryHeads(lang, ALL_TERMS.length, CALCULATORS.length),
      aliases: TERM_ALIASES,
      domains: DOMAINS.map((d) => ({ id: d.id, name: d.name[li], desc: d.desc[li], terms: TERMS_BY_DOMAIN[d.id].map((t) => [t.s, names(t)[li], t.def[li], t.star ? 1 : 0]) })),
      pairs: COMPARISONS.map((c) => [c.slug, c.na[li], c.nb[li]]),
      formulas: CALCULATORS.map((c) => bySlug.get(c.slug)).map((t) => [t.s, names(t)[li], typeof t.f === 'string' ? t.f : (t.f?.[li] ?? '')]),
    };
    catalogs[lang] = ALL_TERMS.map((t) => ({
      slug: t.s,
      term: t.en,
      name: names(t)[li],
      short_definition: t.def[li],
      full_explanation: '',
      related_pillar_slug: domainMeta(t.d).pillar,
      source_label: SOURCE_LABEL[li],
      domain: t.d,
      ...(t.star ? { star: 1 } : {}),
      ...(t.star && t.mix ? { mix: t.mix[li] } : {}),
    }));
  });
  if (DOMAINS.length !== Object.keys(TERMS_BY_DOMAIN).length) throw new Error('DOMAINS và TERMS_BY_DOMAIN lệch nhau');
  return { files, catalogs };
}

export function syncGlossary(rootDir = ROOT) {
  const { files, catalogs } = buildGlossary();
  const dir = path.join(rootDir, 'public', 'glossary-content');
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(dir)) if (!files[f]) fs.unlinkSync(path.join(dir, f));
  for (const [name, data] of Object.entries(files)) fs.writeFileSync(path.join(dir, name), JSON.stringify(data));
  for (const [lang, glossary] of Object.entries(catalogs)) {
    const file = path.join(rootDir, 'src', 'data', lang === 'vi' ? 'catalog.json' : `catalog.${lang}.json`);
    const raw = fs.readFileSync(file, 'utf8');
    const cat = JSON.parse(raw);
    cat.glossary = glossary;
    cat.stats.glossary_terms = glossary.length;
    const pretty = /^\{\r?\n/.test(raw);
    fs.writeFileSync(file, JSON.stringify(cat, null, pretty ? 2 : undefined) + (raw.endsWith('\n') ? '\n' : ''));
  }
  syncAllIndexes(rootDir);
  return { terms: catalogs.vi.length, files: Object.keys(files).length };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const r = syncGlossary();
  console.log(`[sync-glossary] ${r.terms} terms, ${r.files} content files`);
}
