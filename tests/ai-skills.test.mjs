import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

async function loadSkillsCatalog() {
  const entry = path.join(ROOT, 'src', 'features', 'skills', 'aiSkillsData.ts');
  const tmpOut = path.join(ROOT, 'tests', '.tmp-ai-skills-test.mjs');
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

test('AI Skills catalog enforces unique slugs and numeric githubStars with DD/MM/YYYY githubStarsAsOf', async () => {
  const mod = await loadSkillsCatalog();
  const skills = mod.AI_SKILLS_CATALOG;

  assert.ok(Array.isArray(skills) && skills.length >= 1000, `Expected >= 1000 skills, got ${skills.length}`);

  const seenSlugs = new Set();
  for (const skill of skills) {
    assert.match(skill.slug, /^[a-z0-9-]+$/, `Invalid slug format: ${skill.slug}`);
    assert.ok(!seenSlugs.has(skill.slug), `Duplicate slug detected: ${skill.slug}`);
    seenSlugs.add(skill.slug);

    if (skill.costType === 'opensource' && skill.sourceRepo) {
      assert.match(
        skill.githubStars || '',
        /^[0-9,]+$/,
        `githubStars must be numeric (digits and commas) on ${skill.slug}, got "${skill.githubStars}"`,
      );
      assert.match(
        skill.githubStarsAsOf || '',
        /^\d{2}\/\d{2}\/\d{4}$/,
        `githubStarsAsOf must be DD/MM/YYYY on ${skill.slug}, got "${skill.githubStarsAsOf}"`,
      );
    }
  }
});

test('public/skills-seo-index.json stays synced with AI_SKILLS_CATALOG', async () => {
  const mod = await loadSkillsCatalog();
  const skills = mod.AI_SKILLS_CATALOG;

  const seoIndex = JSON.parse(fs.readFileSync(path.join(ROOT, 'public', 'skills-seo-index.json'), 'utf8'));
  assert.ok(Array.isArray(seoIndex.skills), 'Missing skills array in public/skills-seo-index.json');
  assert.equal(
    seoIndex.skills.length,
    skills.length,
    'public/skills-seo-index.json out of sync — run npm run sync:skills-seo',
  );

  const bySlug = new Map(seoIndex.skills.map((s) => [s.slug, s]));
  for (const skill of skills) {
    const indexed = bySlug.get(skill.slug);
    assert.ok(indexed, `Missing ${skill.slug} in public/skills-seo-index.json`);
    if (skill.githubStarsAsOf) {
      assert.equal(
        indexed.githubStarsAsOf,
        skill.githubStarsAsOf,
        `githubStarsAsOf mismatch for ${skill.slug} in public/skills-seo-index.json`,
      );
    }
  }
});

async function loadSkillFilters() {
  const entry = path.join(ROOT, 'src', 'features', 'skills', 'skillFilters.ts');
  const tmpOut = path.join(ROOT, 'tests', '.tmp-skill-filters-test.mjs');
  await build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: tmpOut, logLevel: 'silent' });
  try {
    return await import(`file://${tmpOut}?t=${Date.now()}`);
  } finally {
    if (fs.existsSync(tmpOut)) fs.unlinkSync(tmpOut);
  }
}

test('AI Skills filters: classifiers and URL helpers', async () => {
  const f = await loadSkillFilters();
  assert.equal(f.normalizeText('  Gia sư  Tiếng Việt '), 'gia su tieng viet');
  assert.equal(f.licenseKey('MIT (LICENSE file; GitHub shows NOASSERTION)'), 'permissive');
  assert.equal(f.licenseKey('CC-BY-NC-4.0 (phi thương mại)'), 'noncommercial');
  assert.equal(f.licenseKey('CC-BY-SA-4.0'), 'attribution');
  assert.equal(f.licenseKey('GPL-2.0-or-later (LICENSE file; GitHub shows NOASSERTION)'), 'copyleft');
  assert.equal(f.licenseKey('No license file (all rights reserved)'), 'none');
  assert.equal(f.licenseKey('VNEconomics Academic'), 'vne');
  assert.deepEqual(f.langKeys('Song ngữ Anh – Việt'), ['vi', 'en']);
  assert.deepEqual(f.langKeys('English / Tiếng Trung / Tiếng Nhật'), ['en', 'zh', 'ja', 'multi']);
  assert.deepEqual(f.langKeys('Tiếng Trung phồn thể'), ['zh']);
  assert.equal(f.agentKey('Claude Code'), 'claude-code');
  assert.equal(f.agentKey('claude.ai'), 'claude-app');
  assert.equal(f.agentKey('Gemini CLI'), 'gemini');
  assert.equal(f.agentKey('Agent Skills (SKILL.md)'), 'skillmd');
  assert.equal(f.starBucket('13,671'), 's10k');
  assert.equal(f.starBucket(undefined), 'nostar');
  assert.deepEqual(f.needKeys({ limits: ['Cần khóa API OpenAI (có phí).'], benefitNote: '' }), ['apikey', 'paid']);
  assert.deepEqual(f.needKeys({ limits: ['Tác phẩm dài tốn nhiều token.'], benefitNote: '' }), ['none']);

  const cats = ['all', 'nckh-luan-an', 'hoc-tap-gia-su-ai'];
  const parsed = f.parseFilters(
    new URLSearchParams('q=gia su&chuyen-muc=hoc-tap-gia-su-ai,bogus,all&agent=codex,zz&ngon-ngu=vi&giay-phep=permissive&sao=s1k&muc-do=co-ban,xx&nguon=opensource&yeu-cau=none&nhan=academic&sap-xep=stars_desc'),
    cats,
  );
  assert.deepEqual(parsed.categories, ['hoc-tap-gia-su-ai']);
  assert.deepEqual(parsed.agents, ['codex']);
  assert.deepEqual(parsed.difficulty, ['Cơ bản']);
  assert.equal(parsed.sort, 'stars_desc');
  assert.deepEqual(f.parseFilters(f.serializeFilters(parsed), cats), parsed, 'serialize/parse must round-trip');
  assert.equal(f.serializeFilters(f.EMPTY_FILTERS).toString(), '', 'empty filters give a clean URL');
  assert.equal(f.activeFilterCount(parsed), 9);
});

test('AI Skills filters: every skill is filterable and counts add up', async () => {
  const { AI_SKILLS_CATALOG: skills } = await loadSkillsCatalog();
  const f = await loadSkillFilters();
  const metas = new Map(skills.map((s, i) => [s.slug, f.buildItemMeta(s, i)]));
  const all = f.EMPTY_FILTERS;

  for (const s of skills) {
    const m = metas.get(s.slug);
    assert.ok(m.agents.length >= 1, `No agent key for ${s.slug}`);
    assert.ok(m.langs.length >= 1, `No language key for ${s.slug}`);
    assert.ok(m.needs.length >= 1, `No requirement key for ${s.slug}`);
  }

  // Nhóm chọn một giá trị: tổng số đếm phải bằng tổng số skill.
  for (const facet of ['categories', 'licenses', 'stars', 'difficulty', 'origin']) {
    const total = [...f.facetCounts(skills, metas, all, facet).values()].reduce((a, b) => a + b, 0);
    assert.equal(total, skills.length, `Facet ${facet} must cover every skill`);
  }

  const vi = skills.filter((s) => f.matchesFilters(s, metas.get(s.slug), { ...all, langs: ['vi'] }));
  assert.ok(vi.length >= 20 && vi.every((s) => /việt/i.test(s.languageLabel)), 'Vietnamese filter matches Vietnamese-language skills');

  const noAccent = skills.filter((s) => f.matchesFilters(s, metas.get(s.slug), { ...all, q: 'gia su' }));
  assert.ok(noAccent.length >= 3, 'Accent-free search should find "gia sư" skills');

  const combo = { ...all, categories: ['nckh-luan-an'], licenses: ['permissive'], badges: ['academic'] };
  const comboList = skills.filter((s) => f.matchesFilters(s, metas.get(s.slug), combo));
  assert.ok(comboList.length > 0 && comboList.every((s) => s.categorySlug === 'nckh-luan-an' && s.isAcademicEEAT), 'Facets combine with AND');

  const sorted = f.sortItems(skills, metas, 'stars_desc', 'vi');
  for (let i = 1; i < sorted.length; i++) assert.ok(metas.get(sorted[i - 1].slug).stars >= metas.get(sorted[i].slug).stars);
  assert.equal(f.sortItems(skills, metas, 'newest', 'vi')[0].slug, skills[skills.length - 1].slug, 'Newest = last added');
});
