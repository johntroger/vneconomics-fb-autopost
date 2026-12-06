#!/usr/bin/env node
/**
 * Batch Translator: AI Skills (58 items) + Tech Mall (166 items) -> Simplified Chinese (简体中文)
 * Outputs:
 *   - src/data/skills.zh.json
 *   - src/data/techMall.zh.json
 * Resume-safe: writes incrementally after every batch.
 */
import fs from 'node:fs';
import path from 'node:path';
import {
  getLocalizedSkillCategories,
  getLocalizedSkills,
  MARKETPLACE_FAQS,
  SKILL_DIFFICULTY_LABELS,
} from '../src/features/skills/aiSkillsData.ts';
import { TECH_PRODUCTS } from '../src/features/tech-mall/techCatalogData.ts';
import {
  TECH_CATEGORIES,
  TECH_COST_LABELS,
  TECH_MALL_FAQS,
  TECH_MATURITY_LABELS,
} from '../src/features/tech-mall/techTypes.ts';

function loadEnvFile() {
  const envPath = path.resolve('.env');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const eq = t.indexOf('=');
    if (eq === -1) continue;
    const k = t.slice(0, eq).trim();
    const v = t.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
    if (k && !(k in process.env)) process.env[k] = v;
  }
}

loadEnvFile();

const API_KEY = process.env.GEMINI_API_KEY || '';
const RAW_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
const MODEL = RAW_MODEL === 'gemini-2.5-flash' ? 'gemini-3.5-flash-lite' : RAW_MODEL;
if (!API_KEY) {
  console.error('Missing GEMINI_API_KEY in .env');
  process.exit(1);
}

const VN_RE =
  /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđÀÁẠẢÃÂẦẤẬẨẪĂẰẮẶẲẴÈÉẸẺẼÊỀẾỆỂỄÌÍỊỈĨÒÓỌỎÕÔỒỐỘỔỖƠỜỚỢỞỠÙÚỤỦŨƯỪỨỰỬỮỲÝỴỶỸĐ]/g;
const CJK_RE = /[\u4e00-\u9fff]/;

const stripVn = (s) =>
  typeof s === 'string'
    ? s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D')
    : s;

const cleanDeep = (o) => {
  if (typeof o === 'string') return VN_RE.test(o) ? stripVn(o) : o;
  if (Array.isArray(o)) return o.map(cleanDeep);
  if (o && typeof o === 'object') {
    for (const k of Object.keys(o)) o[k] = cleanDeep(o[k]);
  }
  return o;
};

const glossaryLock = JSON.parse(fs.readFileSync(path.resolve('scripts/zh-glossary-lock.json'), 'utf8')).terms;

async function translateJsonBatch(payload, contextDesc) {
  const prompt = [
    `Translate the following ${contextDesc} into natural, accurate Simplified Chinese (简体中文) for Mainland China readers.`,
    'MANDATORY GLOSSARY:',
    JSON.stringify(glossaryLock),
    'STRICT RULES:',
    '1. Output MUST contain ZERO Vietnamese characters.',
    '2. Keep technical terms, CLI commands, URLs, product model numbers, vendor names, and markdown/code tokens intact.',
    '3. Preserve the exact JSON structure, object keys, array lengths, and slug/id fields.',
    '4. Return valid JSON only.',
    '',
    JSON.stringify(payload),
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
        throw new Error(`HTTP ${res.status}: ${body.slice(0, 180)}`);
      }
      const data = await res.json();
      const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
      return JSON.parse(raw);
    } catch (err) {
      if (attempt === 4) throw err;
      await new Promise((r) => setTimeout(r, 1500 * attempt));
    }
  }
}

// =========================================================================
// PART 1: AI SKILLS MARKETPLACE -> src/data/skills.zh.json
// =========================================================================
const skillsOutPath = path.resolve('src/data/skills.zh.json');
const existingSkills = fs.existsSync(skillsOutPath)
  ? JSON.parse(fs.readFileSync(skillsOutPath, 'utf8'))
  : { categories: {}, difficultyLabels: {}, costLabels: {}, faqs: [], skills: {} };

if (!existingSkills.categories || Object.keys(existingSkills.categories).length === 0) {
  const enCats = getLocalizedSkillCategories('en');
  const metaTr = await translateJsonBatch(
    {
      categories: Object.fromEntries(enCats.map((c) => [c.slug, c.label])),
      difficultyLabels: SKILL_DIFFICULTY_LABELS.en,
      costLabels: { free: 'Free', points: '10 VNE Points', testnet: 'Testnet ¥0' },
      faqs: MARKETPLACE_FAQS.en,
    },
    'AI Skills marketplace categories, labels, and FAQs',
  );
  existingSkills.categories = metaTr.categories || {};
  existingSkills.difficultyLabels = metaTr.difficultyLabels || SKILL_DIFFICULTY_LABELS.en;
  existingSkills.costLabels = metaTr.costLabels || { free: '免费', points: '10 VNE 积分', testnet: '测试网 ¥0' };
  existingSkills.faqs = metaTr.faqs || MARKETPLACE_FAQS.en;
  fs.writeFileSync(skillsOutPath, JSON.stringify(cleanDeep(existingSkills), null, 2), 'utf8');
  console.log('Translated AI Skills metadata + FAQs');
}

const enSkills = getLocalizedSkills('en');
const pendingSkills = enSkills.filter((s) => {
  const cur = existingSkills.skills?.[s.slug];
  return !cur || !CJK_RE.test(cur.title || '') || !CJK_RE.test(cur.shortDesc || '');
});

console.log(`AI Skills to translate: ${pendingSkills.length}/${enSkills.length}`);
for (let i = 0; i < pendingSkills.length; i += 6) {
  const chunk = pendingSkills.slice(i, i + 6);
  const payload = chunk.map((s) => ({
    slug: s.slug,
    title: s.title,
    categoryName: s.categoryName,
    shortDesc: s.shortDesc,
    fullGuide: s.fullGuide,
    useCases: s.useCases,
    steps: s.steps,
    faqs: s.faqs || [],
  }));
  const trArr = await translateJsonBatch(payload, 'AI Skill pack descriptions, guides, steps, and FAQs');
  const bySlug = new Map((Array.isArray(trArr) ? trArr : []).map((x) => [x.slug, x]));
  for (const s of chunk) {
    const tr = bySlug.get(s.slug);
    if (tr) {
      existingSkills.skills[s.slug] = {
        title: tr.title || s.title,
        categoryName: tr.categoryName || existingSkills.categories?.[s.categorySlug] || s.categoryName,
        shortDesc: tr.shortDesc || s.shortDesc,
        fullGuide: tr.fullGuide || s.fullGuide,
        useCases: Array.isArray(tr.useCases) ? tr.useCases : s.useCases,
        steps: Array.isArray(tr.steps) ? tr.steps : s.steps,
        faqs: Array.isArray(tr.faqs) ? tr.faqs : (s.faqs || []),
      };
    }
  }
  fs.writeFileSync(skillsOutPath, JSON.stringify(cleanDeep(existingSkills), null, 2), 'utf8');
  console.log(`AI Skills progress: ${Math.min(i + 6, pendingSkills.length)}/${pendingSkills.length}`);
}

// =========================================================================
// PART 2: TECH MALL -> src/data/techMall.zh.json
// =========================================================================
const techOutPath = path.resolve('src/data/techMall.zh.json');
const existingTech = fs.existsSync(techOutPath)
  ? JSON.parse(fs.readFileSync(techOutPath, 'utf8'))
  : { categories: {}, maturityLabels: {}, costLabels: {}, faqs: [], products: {} };

if (!existingTech.categories || Object.keys(existingTech.categories).length === 0) {
  const metaTr = await translateJsonBatch(
    {
      categories: Object.fromEntries(
        TECH_CATEGORIES.map((c) => [c.slug, { name: c.nameEn, conceptSummary: c.conceptSummaryEn }]),
      ),
      maturityLabels: TECH_MATURITY_LABELS.en,
      costLabels: TECH_COST_LABELS.en,
      faqs: TECH_MALL_FAQS.map((f) => ({ q: f.qEn, a: f.aEn })),
    },
    'Tech Mall hardware & software categories, labels, and FAQs',
  );
  existingTech.categories = metaTr.categories || {};
  existingTech.maturityLabels = metaTr.maturityLabels || TECH_MATURITY_LABELS.en;
  existingTech.costLabels = metaTr.costLabels || TECH_COST_LABELS.en;
  existingTech.faqs = metaTr.faqs || [];
  fs.writeFileSync(techOutPath, JSON.stringify(cleanDeep(existingTech), null, 2), 'utf8');
  console.log('Translated Tech Mall metadata + FAQs');
}

const pendingTech = TECH_PRODUCTS.filter((p) => {
  const cur = existingTech.products?.[p.slug];
  return !cur || !CJK_RE.test(cur.shortDesc || '') || !CJK_RE.test(cur.tldr || '');
});

console.log(`Tech Mall products to translate: ${pendingTech.length}/${TECH_PRODUCTS.length}`);
for (let i = 0; i < pendingTech.length; i += 8) {
  const chunk = pendingTech.slice(i, i + 8);
  const payload = chunk.map((p) => ({
    slug: p.slug,
    title: p.titleEn,
    originCountry: p.originCountryEn,
    priceNote: p.priceNoteEn,
    shortDesc: p.shortDescEn,
    tldr: p.tldrEn,
    highlights: p.highlightsEn,
    specs: (p.specs || []).map((sp) => ({ label: sp.labelEn, value: sp.valueEn })),
    economicImpact: p.economicImpactEn,
    pros: p.prosEn,
    considerations: p.considerationsEn,
    industries: p.industriesEn,
    relatedVneLabel: p.relatedVneLabelEn || '',
  }));
  const trArr = await translateJsonBatch(payload, 'hardware, robotics, AI & cloud product specifications');
  const bySlug = new Map((Array.isArray(trArr) ? trArr : []).map((x) => [x.slug, x]));
  for (const p of chunk) {
    const tr = bySlug.get(p.slug);
    if (tr) {
      existingTech.products[p.slug] = {
        title: tr.title || p.titleEn,
        originCountry: tr.originCountry || p.originCountryEn,
        priceNote: tr.priceNote || p.priceNoteEn,
        shortDesc: tr.shortDesc || p.shortDescEn,
        tldr: tr.tldr || p.tldrEn,
        highlights: Array.isArray(tr.highlights) ? tr.highlights : p.highlightsEn,
        specs: Array.isArray(tr.specs) ? tr.specs : p.specs.map((sp) => ({ label: sp.labelEn, value: sp.valueEn })),
        economicImpact: tr.economicImpact || p.economicImpactEn,
        pros: Array.isArray(tr.pros) ? tr.pros : p.prosEn,
        considerations: Array.isArray(tr.considerations) ? tr.considerations : p.considerationsEn,
        industries: Array.isArray(tr.industries) ? tr.industries : p.industriesEn,
        relatedVneLabel: tr.relatedVneLabel || p.relatedVneLabelEn || '',
      };
    }
  }
  fs.writeFileSync(techOutPath, JSON.stringify(cleanDeep(existingTech), null, 2), 'utf8');
  console.log(`Tech Mall progress: ${Math.min(i + 8, pendingTech.length)}/${pendingTech.length}`);
}

console.log('DONE skills.zh.json + techMall.zh.json!');
