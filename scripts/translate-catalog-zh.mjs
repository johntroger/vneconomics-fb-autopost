#!/usr/bin/env node
/**
 * Batch Translator: catalog.json / catalog.en.json + staticPages.json -> Simplified Chinese (简体中文)
 * Reads GEMINI_API_KEY from .env or process.env.
 * Safe to resume: writes progress incrementally to src/data/catalog.zh.json.
 */
import fs from 'node:fs';
import path from 'node:path';

function loadEnvFile() {
  const envPath = path.resolve('.env');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const k = trimmed.slice(0, eq).trim();
    const v = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
    if (k && !(k in process.env)) process.env[k] = v;
  }
}

loadEnvFile();

const API_KEY = process.env.GEMINI_API_KEY || '';
const RAW_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
const MODEL = RAW_MODEL === 'gemini-2.5-flash' ? 'gemini-3.5-flash-lite' : RAW_MODEL;
if (!API_KEY) {
  console.error('Missing GEMINI_API_KEY in .env or environment.');
  process.exit(1);
}

const VN_RE =
  /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđÀÁẠẢÃÂẦẤẬẨẪĂẰẮẶẲẴÈÉẸẺẼÊỀẾỆỂỄÌÍỊỈĨÒÓỌỎÕÔỒỐỘỔỖƠỜỚỢỞỠÙÚỤỦŨƯỪỨỰỬỮỲÝỴỶỸĐ]/;
const CJK_RE = /[\u4e00-\u9fff]/;

const glossaryLock = JSON.parse(fs.readFileSync(path.resolve('scripts/zh-glossary-lock.json'), 'utf8')).terms;
const viCatalog = JSON.parse(fs.readFileSync(path.resolve('src/data/catalog.json'), 'utf8'));
const enCatalog = JSON.parse(fs.readFileSync(path.resolve('src/data/catalog.en.json'), 'utf8'));
const outPath = path.resolve('src/data/catalog.zh.json');

const existingZh = fs.existsSync(outPath)
  ? JSON.parse(fs.readFileSync(outPath, 'utf8'))
  : { generated_at: new Date().toISOString(), stats: viCatalog.stats, posts: [], products: [], courses: [], glossary: [] };

function isCleanZh(text) {
  return typeof text === 'string' && text.trim().length > 0 && !VN_RE.test(text);
}

async function translateBatch(items, kindPrompt) {
  const prompt = [
    `Translate the following ${kindPrompt} into natural, publication-grade Simplified Chinese (简体中文) for Mainland China readers.`,
    'MANDATORY GLOSSARY (use exact Simplified Chinese terms):',
    JSON.stringify(glossaryLock),
    'STRICT RULES:',
    '1. Output MUST contain ZERO Vietnamese characters (no đ/Đ or Vietnamese diacritics).',
    '2. Keep proper brand/tech names accurate (VNEconomics, Cardano, Bitcoin, Ethereum, Binance, Stata, PLS-SEM, SPSS, Python, DeFi, Web3, NFT, AI, SEO, GEO, AEO, API).',
    '3. Keep the exact JSON array length and item keys/slugs untouched.',
    '4. Return a valid JSON array only.',
    '',
    JSON.stringify(items),
  ].join('\n');

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${encodeURIComponent(API_KEY)}`;
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0.15 },
        }),
      });
      if (!res.ok) {
        const body = await res.text();
        throw new Error(`HTTP ${res.status}: ${body.slice(0, 200)}`);
      }
      const data = await res.json();
      const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || '[]';
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed) || parsed.length !== items.length) {
        throw new Error(`Length mismatch: expected ${items.length}, got ${Array.isArray(parsed) ? parsed.length : 'non-array'}`);
      }
      return parsed;
    } catch (err) {
      if (attempt === 4) throw err;
      await new Promise((r) => setTimeout(r, 1500 * attempt));
    }
  }
}

function saveCatalog() {
  existingZh.generated_at = new Date().toISOString();
  existingZh.stats = viCatalog.stats;
  fs.writeFileSync(outPath, JSON.stringify(existingZh, null, 2), 'utf8');
}

// 1. Posts (216 items -> batches of 25)
const zhPostMap = new Map((existingZh.posts || []).map((p) => [p.slug, p]));
const pendingPosts = [];
for (let i = 0; i < viCatalog.posts.length; i++) {
  const vp = viCatalog.posts[i];
  const ep = enCatalog.posts[i] || vp;
  const zp = zhPostMap.get(vp.slug);
  if (zp && isCleanZh(zp.title) && CJK_RE.test(zp.title) && isCleanZh(zp.tldr_summary || zp.excerpt)) {
    continue;
  }
  pendingPosts.push({ vp, ep });
}

console.log(`Posts to translate: ${pendingPosts.length}/${viCatalog.posts.length}`);
for (let i = 0; i < pendingPosts.length; i += 25) {
  const chunk = pendingPosts.slice(i, i + 25);
  const payload = chunk.map(({ vp, ep }) => ({
    slug: vp.slug,
    title: ep.title || vp.title,
    tldr_summary: ep.tldr_summary || vp.tldr_summary || '',
    excerpt: ep.excerpt || vp.excerpt || '',
    seo_title: ep.seo_title || vp.seo_title || '',
    seo_desc: ep.seo_desc || vp.seo_desc || '',
  }));
  const translated = await translateBatch(payload, 'economics/blockchain/AI article metadata');
  for (let j = 0; j < chunk.length; j++) {
    const { vp } = chunk[j];
    const tr = translated[j];
    zhPostMap.set(vp.slug, {
      ...vp,
      title: tr.title,
      tldr_summary: tr.tldr_summary || '',
      excerpt: tr.excerpt || '',
      seo_title: tr.seo_title || tr.title,
      seo_desc: tr.seo_desc || tr.tldr_summary || tr.excerpt || '',
    });
  }
  existingZh.posts = viCatalog.posts.map((p) => zhPostMap.get(p.slug) || p);
  saveCatalog();
  console.log(`Posts progress: ${Math.min(i + 25, pendingPosts.length)}/${pendingPosts.length}`);
}
existingZh.posts = viCatalog.posts.map((p) => zhPostMap.get(p.slug) || p);

// 2. Products
const zhProdMap = new Map((existingZh.products || []).map((p) => [p.slug, p]));
const pendingProds = [];
for (let i = 0; i < viCatalog.products.length; i++) {
  const vp = viCatalog.products[i];
  const ep = enCatalog.products[i] || vp;
  const zp = zhProdMap.get(vp.slug);
  if (zp && isCleanZh(zp.title) && CJK_RE.test(zp.title) && isCleanZh(zp.short_description)) continue;
  pendingProds.push({ vp, ep });
}
console.log(`Products to translate: ${pendingProds.length}/${viCatalog.products.length}`);
for (let i = 0; i < pendingProds.length; i += 20) {
  const chunk = pendingProds.slice(i, i + 20);
  const payload = chunk.map(({ vp, ep }) => ({
    slug: vp.slug,
    title: ep.title || vp.title,
    category_name: ep.category_name || vp.category_name,
    short_description: ep.short_description || vp.short_description || '',
    description_html: ep.description_html || vp.description_html || '',
  }));
  const translated = await translateBatch(payload, 'digital books & academic resource listings (preserve HTML tags in description_html)');
  for (let j = 0; j < chunk.length; j++) {
    const { vp } = chunk[j];
    const tr = translated[j];
    zhProdMap.set(vp.slug, {
      ...vp,
      title: tr.title,
      category_name: tr.category_name,
      short_description: tr.short_description,
      description_html: tr.description_html,
    });
  }
  existingZh.products = viCatalog.products.map((p) => zhProdMap.get(p.slug) || p);
  saveCatalog();
}
existingZh.products = viCatalog.products.map((p) => zhProdMap.get(p.slug) || p);

// 3. Courses (title, level_label, duration_label, description_html, section/lesson titles)
const zhCourseMap = new Map((existingZh.courses || []).map((c) => [c.slug, c]));
const pendingCourses = [];
for (let i = 0; i < viCatalog.courses.length; i++) {
  const vc = viCatalog.courses[i];
  const ec = enCatalog.courses[i] || vc;
  const zc = zhCourseMap.get(vc.slug);
  if (zc && isCleanZh(zc.title) && CJK_RE.test(zc.title) && isCleanZh(zc.level_label)) continue;
  pendingCourses.push({ vc, ec });
}
console.log(`Courses to translate: ${pendingCourses.length}/${viCatalog.courses.length}`);
for (let i = 0; i < pendingCourses.length; i += 8) {
  const chunk = pendingCourses.slice(i, i + 8);
  const payload = chunk.map(({ vc, ec }) => ({
    slug: vc.slug,
    title: ec.title || vc.title,
    level_label: ec.level_label || vc.level_label,
    duration_label: ec.duration_label || vc.duration_label || '',
    description_html: (ec.description_html || vc.description_html || '').slice(0, 2500),
    sections: (ec.sections || vc.sections || []).map((s) => ({
      id: s.id,
      title: s.title,
      description: s.description || '',
      items: (s.items || []).map((it) => ({ id: it.id, title: it.title })),
    })),
  }));
  const translated = await translateBatch(payload, 'online university course metadata and syllabus titles');
  for (let j = 0; j < chunk.length; j++) {
    const { vc, ec } = chunk[j];
    const tr = translated[j];
    const srcSections = ec.sections || vc.sections || [];
    const mergedSections = srcSections.map((s, si) => {
      const ts = tr.sections?.[si];
      return {
        ...s,
        title: ts?.title || s.title,
        description: ts?.description ?? s.description,
        items: (s.items || []).map((it, ii) => ({
          ...it,
          title: ts?.items?.[ii]?.title || it.title,
        })),
      };
    });
    zhCourseMap.set(vc.slug, {
      ...vc,
      title: tr.title,
      level_label: tr.level_label,
      duration_label: tr.duration_label || vc.duration_label,
      description_html: tr.description_html || ec.description_html || vc.description_html,
      sections: mergedSections,
    });
  }
  existingZh.courses = viCatalog.courses.map((c) => zhCourseMap.get(c.slug) || c);
  saveCatalog();
}
existingZh.courses = viCatalog.courses.map((c) => zhCourseMap.get(c.slug) || c);

// 4. Glossary
const zhGlossaryMap = new Map((existingZh.glossary || []).map((g) => [g.slug, g]));
const pendingGlossary = [];
for (let i = 0; i < viCatalog.glossary.length; i++) {
  const vg = viCatalog.glossary[i];
  const eg = enCatalog.glossary[i] || vg;
  const zg = zhGlossaryMap.get(vg.slug);
  if (zg && isCleanZh(zg.term) && CJK_RE.test(zg.term) && isCleanZh(zg.short_definition)) continue;
  pendingGlossary.push({ vg, eg });
}
console.log(`Glossary to translate: ${pendingGlossary.length}/${viCatalog.glossary.length}`);
for (let i = 0; i < pendingGlossary.length; i += 20) {
  const chunk = pendingGlossary.slice(i, i + 20);
  const payload = chunk.map(({ vg, eg }) => ({
    slug: vg.slug,
    term: eg.term || vg.term,
    short_definition: eg.short_definition || vg.short_definition,
    full_explanation: eg.full_explanation || vg.full_explanation || '',
    source_label: eg.source_label || vg.source_label || '',
  }));
  const translated = await translateBatch(payload, 'blockchain & quantitative economics glossary entries');
  for (let j = 0; j < chunk.length; j++) {
    const { vg } = chunk[j];
    const tr = translated[j];
    zhGlossaryMap.set(vg.slug, {
      ...vg,
      term: tr.term,
      short_definition: tr.short_definition,
      full_explanation: tr.full_explanation || tr.short_definition,
      source_label: tr.source_label || vg.source_label,
    });
  }
  existingZh.glossary = viCatalog.glossary.map((g) => zhGlossaryMap.get(g.slug) || g);
  saveCatalog();
}
existingZh.glossary = viCatalog.glossary.map((g) => zhGlossaryMap.get(g.slug) || g);
saveCatalog();

// 5. Static Pages (*Zh fields)
const staticPath = path.resolve('src/data/staticPages.json');
const staticPages = JSON.parse(fs.readFileSync(staticPath, 'utf8'));
const pendingPages = staticPages.filter((p) => !isCleanZh(p.titleZh) || !CJK_RE.test(p.titleZh || ''));
console.log(`Static pages to translate: ${pendingPages.length}/${staticPages.length}`);
if (pendingPages.length > 0) {
  const payload = pendingPages.map((p) => ({
    slug: p.slug,
    categoryLabel: p.categoryLabelEn || p.categoryLabelVi,
    title: p.titleEn || p.titleVi,
    subtitle: p.subtitleEn || p.subtitleVi,
    summary: p.summaryEn || p.summaryVi,
    keyHighlights: p.keyHighlightsEn || p.keyHighlightsVi || [],
  }));
  const translated = await translateBatch(payload, 'website standalone info & legal pages');
  const trMap = new Map(translated.map((item) => [item.slug, item]));
  for (const p of staticPages) {
    const tr = trMap.get(p.slug);
    if (tr) {
      p.categoryLabelZh = tr.categoryLabel;
      p.titleZh = tr.title;
      p.subtitleZh = tr.subtitle;
      p.summaryZh = tr.summary;
      p.keyHighlightsZh = tr.keyHighlights;
    }
  }
  fs.writeFileSync(staticPath, JSON.stringify(staticPages, null, 2), 'utf8');
}

console.log('DONE catalog.zh.json + staticPages.json!');
