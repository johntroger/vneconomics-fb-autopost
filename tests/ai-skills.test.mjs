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

  assert.ok(Array.isArray(skills) && skills.length >= 58, `Expected >= 58 skills, got ${skills.length}`);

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
