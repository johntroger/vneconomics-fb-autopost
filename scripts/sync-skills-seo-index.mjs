import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const sourcePath = path.join(ROOT, 'src', 'features', 'skills', 'aiSkillsData.ts');
const seoOutputPath = path.join(ROOT, 'public', 'skills-seo-index.json');
const tempFile = path.join(ROOT, 'scripts', '.tmp-skills-bundle.mjs');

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
  const skills = Array.isArray(mod.AI_SKILLS_CATALOG) ? mod.AI_SKILLS_CATALOG : [];
  const faqs = Array.isArray(mod.MARKETPLACE_FAQS?.vi) ? mod.MARKETPLACE_FAQS.vi : [];

  const seoPayload = {
    generated_at: new Date().toISOString(),
    marketplace_faqs: faqs.map((f) => ({ q: f.q, a: f.a })),
    skills: skills.map((s) => ({
      slug: s.slug,
      title: s.title,
      categoryName: s.categoryName,
      shortDesc: s.shortDesc,
      tldrAnswer: s.tldrAnswer,
      summary: s.summary,
      authorOrg: s.authorOrg,
      sourceRepo: s.sourceRepo || null,
      sourceUrl: s.sourceUrl || null,
      githubStars: s.githubStars || null,
      githubStarsAsOf: s.githubStarsAsOf || null,
      license: s.license,
      compatibleAgents: s.compatibleAgents || [],
      useCases: s.useCases || [],
      steps: s.steps || [],
      faqs: s.faqs || [],
      isMakeInVNE: Boolean(s.isMakeInVNE),
      isAcademicEEAT: Boolean(s.isAcademicEEAT),
    })),
  };

  fs.mkdirSync(path.dirname(seoOutputPath), { recursive: true });
  fs.writeFileSync(seoOutputPath, JSON.stringify(seoPayload, null, 2) + '\n', 'utf8');

  console.log(`Synced ${skills.length} AI Skills -> public/skills-seo-index.json`);
} finally {
  if (fs.existsSync(tempFile)) {
    fs.unlinkSync(tempFile);
  }
}
