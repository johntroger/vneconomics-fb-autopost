#!/usr/bin/env node
/**
 * Layer 3: Automated Internal Link Graph & Lexicon Audit (CI Gate)
 *
 * Verifies:
 *   1. 0 Broken / 404 internal link targets (every target exists in canonical registry)
 *   2. 0 Redirect / Alias targets (no target matches LEGACY_ALIAS_MAP)
 *   3. 0 Self-links
 *   4. 0 Orphan pages (in-degree = 0) across all core silos
 *   5. 0 Language purity violations across vi / en / zh lexicons
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  isTermLanguagePure,
  LEGACY_ALIAS_MAP,
  normalizeCanonicalPath,
} from './lib/internal-link-engine.mjs';
import { loadVneDataset } from './sync-internal-links.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export function auditInternalLinks(rootDir = ROOT) {
  const graphPath = path.join(rootDir, 'public', 'internal-links', 'graph.json');
  const lexiconPath = path.join(rootDir, 'public', 'internal-links', 'lexicon.json');

  const errors = [];
  if (!fs.existsSync(graphPath)) errors.push('Missing public/internal-links/graph.json');
  if (!fs.existsSync(lexiconPath)) errors.push('Missing public/internal-links/lexicon.json');
  if (errors.length > 0) return { ok: false, errors, summary: null };

  const graph = JSON.parse(fs.readFileSync(graphPath, 'utf8'));
  const lexicon = JSON.parse(fs.readFileSync(lexiconPath, 'utf8'));
  const dataset = loadVneDataset(rootDir);

  const canonicalSet = new Set(dataset.nodes.map((n) => n.path));
  const coreSilos = ['post', 'product', 'course', 'glossary', 'static'];
  const coreMinIn = { post: 3, product: 3, course: 2, glossary: 3, static: 2 };

  let brokenCount = 0;
  let aliasCount = 0;
  let selfLinkCount = 0;
  let purityErrors = 0;

  const siloInDegree = new Map();
  for (const n of dataset.nodes) {
    if (coreSilos.includes(n.type)) {
      siloInDegree.set(n.path, 0);
    }
  }

  for (const [srcPath, entry] of Object.entries(graph.nodes || {})) {
    const allTargets = [...(entry.r || []), ...(entry.x || [])];
    for (const target of allTargets) {
      if (target === srcPath) {
        selfLinkCount++;
        if (errors.length < 20) errors.push(`Self-link: ${srcPath}`);
      }
      if (LEGACY_ALIAS_MAP.has(target)) {
        aliasCount++;
        if (errors.length < 20) errors.push(`Alias target (301): ${srcPath} -> ${target}`);
      }
      if (!canonicalSet.has(target)) {
        brokenCount++;
        if (errors.length < 20) errors.push(`Broken target: ${srcPath} -> ${target}`);
      }
    }
    for (const relTarget of entry.r || []) {
      if (siloInDegree.has(relTarget)) {
        siloInDegree.set(relTarget, (siloInDegree.get(relTarget) || 0) + 1);
      }
    }
  }

  // Audit Lexicon targets & language purity
  for (const lang of ['vi', 'en', 'zh']) {
    const entries = lexicon[lang] || [];
    for (const [term, href] of entries) {
      if (!isTermLanguagePure(term, lang)) {
        purityErrors++;
        if (errors.length < 20) errors.push(`Lexicon purity error (${lang}): "${term}"`);
      }
      if (LEGACY_ALIAS_MAP.has(href)) {
        aliasCount++;
        if (errors.length < 20) errors.push(`Lexicon alias target (${lang}): "${term}" -> ${href}`);
      }
      const norm = normalizeCanonicalPath(href);
      if (!canonicalSet.has(norm)) {
        brokenCount++;
        if (errors.length < 20) errors.push(`Lexicon broken target (${lang}): "${term}" -> ${href}`);
      }
    }
  }

  // Check orphans and minInDegree per core silo
  let orphanCount = 0;
  const siloReport = {};
  for (const silo of coreSilos) {
    const siloNodes = dataset.nodes.filter((n) => n.type === silo);
    const degs = siloNodes.map((n) => siloInDegree.get(n.path) || 0).sort((a, b) => a - b);
    const n = degs.length;
    const minReq = Math.min(coreMinIn[silo], Math.max(0, n - 1));
    const orphans = degs.filter((d) => d === 0).length;
    const underMin = degs.filter((d) => d < minReq).length;
    orphanCount += orphans;
    if (orphans > 0) errors.push(`Silo "${silo}" has ${orphans} orphan pages (in-degree = 0)`);
    if (underMin > 0) errors.push(`Silo "${silo}" has ${underMin} pages below minInDegree=${minReq}`);
    siloReport[silo] = {
      count: n,
      min: n ? degs[0] : 0,
      median: n ? degs[Math.floor(n / 2)] : 0,
      p90: n ? degs[Math.min(n - 1, Math.floor(n * 0.9))] : 0,
      max: n ? degs[n - 1] : 0,
      orphans,
    };
  }

  const ok =
    brokenCount === 0 &&
    aliasCount === 0 &&
    selfLinkCount === 0 &&
    orphanCount === 0 &&
    purityErrors === 0 &&
    errors.length === 0;

  return {
    ok,
    errors,
    summary: {
      totalNodes: graph.stats?.totalNodes || 0,
      totalEdges: graph.stats?.totalEdges || 0,
      brokenCount,
      aliasCount,
      selfLinkCount,
      orphanCount,
      purityErrors,
      siloReport,
    },
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const res = auditInternalLinks();
  if (!res.summary) {
    console.error('[audit-internal-links] FAILED:', res.errors.join('; '));
    process.exit(1);
  }
  const s = res.summary;
  console.log(
    `[audit-internal-links] nodes=${s.totalNodes} edges=${s.totalEdges} broken=${s.brokenCount} alias=${s.aliasCount} self=${s.selfLinkCount} orphans=${s.orphanCount} purityErr=${s.purityErrors}`,
  );
  for (const [silo, r] of Object.entries(s.siloReport)) {
    console.log(
      `  - ${silo.padEnd(9)} count=${String(r.count).padStart(3)} min=${r.min} median=${r.median} p90=${r.p90} max=${r.max} orphans=${r.orphans}`,
    );
  }
  if (!res.ok) {
    console.error('[audit-internal-links] FAILED:');
    for (const e of res.errors) console.error('  *', e);
    process.exit(1);
  }
  console.log('[audit-internal-links] PASS');
}
