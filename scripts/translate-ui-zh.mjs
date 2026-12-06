#!/usr/bin/env node
/**
 * AST-based UI Trilingual Upgrader:
 * Finds `isEn ? <string> : <string>` (and `lang === 'en' ? <string> : <string>`) across src/
 * Translates all unique (en, vi) pairs to Simplified Chinese via Gemini API (cached in scripts/.zh-ui-cache.json)
 * and replaces them cleanly with `tx({ vi, en, zh })`.
 */
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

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
  console.error('Missing GEMINI_API_KEY in .env');
  process.exit(1);
}

const SRC_ROOT = path.resolve('src');
const CACHE_PATH = path.resolve('scripts/.zh-ui-cache.json');
const I18N_SERVICE_PATH = path.resolve('src/core/i18n/i18nService.ts');
const glossaryLock = JSON.parse(fs.readFileSync(path.resolve('scripts/zh-glossary-lock.json'), 'utf8')).terms;

const cache = fs.existsSync(CACHE_PATH) ? JSON.parse(fs.readFileSync(CACHE_PATH, 'utf8')) : {};

function walkFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (full.includes(`${path.sep}core${path.sep}i18n`)) continue;
      walkFiles(full, out);
    } else if (entry.isFile() && /\.(ts|tsx)$/.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

function isSimpleStringNode(node) {
  return ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node);
}

function isBinaryLangCondition(cond) {
  if (ts.isIdentifier(cond) && cond.text === 'isEn') return 'en_first';
  if (ts.isIdentifier(cond) && cond.text === 'isVi') return 'vi_first';
  if (
    ts.isBinaryExpression(cond) &&
    (cond.operatorToken.kind === ts.SyntaxKind.EqualsEqualsEqualsToken ||
      cond.operatorToken.kind === ts.SyntaxKind.EqualsEqualsToken)
  ) {
    const leftText = cond.left.getText();
    const rightText = cond.right.getText();
    if ((leftText === 'lang' || leftText === 'activeLang' || leftText === 'language') && rightText === "'en'") {
      return 'en_first';
    }
    if ((leftText === 'lang' || leftText === 'activeLang' || leftText === 'language') && rightText === "'vi'") {
      return 'vi_first';
    }
  }
  return null;
}

const files = walkFiles(SRC_ROOT);
const fileNodes = [];
const uniquePairs = new Map();

for (const filePath of files) {
  const code = fs.readFileSync(filePath, 'utf8');
  const sf = ts.createSourceFile(
    filePath,
    code,
    ts.ScriptTarget.Latest,
    true,
    filePath.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
  const replacements = [];

  function visit(node) {
    if (ts.isConditionalExpression(node)) {
      const mode = isBinaryLangCondition(node.condition);
      if (mode && isSimpleStringNode(node.whenTrue) && isSimpleStringNode(node.whenFalse)) {
        const enText = mode === 'en_first' ? node.whenTrue.text : node.whenFalse.text;
        const viText = mode === 'en_first' ? node.whenFalse.text : node.whenTrue.text;
        const key = `${enText}|||${viText}`;
        if (!uniquePairs.has(key)) {
          uniquePairs.set(key, { key, en: enText, vi: viText });
        }
        replacements.push({
          start: node.getStart(sf),
          end: node.getEnd(),
          en: enText,
          vi: viText,
          key,
          inJsxAttribute: ts.isJsxExpression(node.parent) && ts.isJsxAttribute(node.parent.parent),
        });
        return; // Don't recurse inside matched literal
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sf);
  if (replacements.length > 0) {
    fileNodes.push({ filePath, code, sf, replacements });
  }
}

const missing = [];
for (const pair of uniquePairs.values()) {
  if (!cache[pair.key]) {
    missing.push(pair);
  }
}

console.log(`Found ${uniquePairs.size} unique UI string pairs across ${fileNodes.length} files. Need translation: ${missing.length}`);

async function translatePairsBatch(batch) {
  const prompt = [
    'Translate each English/Vietnamese UI string pair into concise, natural Simplified Chinese (简体中文) for a financial, Web3 & academic web platform.',
    'MANDATORY GLOSSARY:',
    JSON.stringify(glossaryLock),
    'RULES:',
    '1. Return a JSON array of objects: [{"id": 0, "zh": "..."}, ...] covering EVERY id from 0 to ' + (batch.length - 1) + '.',
    '2. Zero Vietnamese characters. Keep symbols like →, +, %, $, {count}, 10 VNE intact (convert "0đ" to "¥0").',
    '3. Keep concise button/label length matching the English UI string.',
    '',
    JSON.stringify(batch.map((b, idx) => ({ id: idx, en: b.en, vi: b.vi }))),
  ].join('\n');

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${encodeURIComponent(API_KEY)}`;
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0.1 },
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || '[]';
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        throw new Error('Response is not a JSON array');
      }
      const byId = new Map(parsed.map((item) => [Number(item?.id), String(item?.zh || '')]));
      const out = batch.map((b, idx) => {
        const val = byId.get(idx);
        return val && val.trim().length > 0 ? val : null;
      });
      if (out.some((v) => v === null)) {
        throw new Error(`Missing translated items in batch`);
      }
      return out;
    } catch (err) {
      if (attempt === 4) throw err;
      await new Promise((r) => setTimeout(r, 1200 * attempt));
    }
  }
}

const BATCH_SIZE = 40;
for (let i = 0; i < missing.length; i += BATCH_SIZE) {
  const chunk = missing.slice(i, i + BATCH_SIZE);
  const translated = await translatePairsBatch(chunk);
  for (let j = 0; j < chunk.length; j++) {
    cache[chunk[j].key] = String(translated[j] || chunk[j].en);
  }
  fs.writeFileSync(CACHE_PATH, JSON.stringify(cache, null, 2), 'utf8');
  console.log(`UI batch progress: ${Math.min(i + BATCH_SIZE, missing.length)}/${missing.length}`);
}

let totalReplaced = 0;
for (const item of fileNodes) {
  let out = item.code;
  // Apply replacements from end to start so offsets stay valid
  const sorted = [...item.replacements].sort((a, b) => b.start - a.start);
  for (const rep of sorted) {
    const zhText = cache[rep.key] || rep.en;
    const call = `tx({ vi: ${JSON.stringify(rep.vi)}, en: ${JSON.stringify(rep.en)}, zh: ${JSON.stringify(zhText)} })`;
    out = out.slice(0, rep.start) + call + out.slice(rep.end);
    totalReplaced += 1;
  }

  // Ensure `tx` is imported cleanly from i18nService.ts (works in both hooks/components and plain TS helpers!)
  const hasTxImport = /\btx\b/.test(out.split(/\n/).slice(0, 40).join('\n')) && /import\s+\{[^}]*\btx\b[^}]*\}/.test(out);
  if (!hasTxImport) {
    let rel = path.relative(path.dirname(item.filePath), I18N_SERVICE_PATH).replace(/\\/g, '/');
    if (!rel.startsWith('.')) rel = `./${rel}`;
    const importLine = `import { tx } from '${rel}';\n`;
    // Insert after last import line
    const importMatches = [...out.matchAll(/^import\s.+?;?\r?\n/gm)];
    if (importMatches.length > 0) {
      const last = importMatches[importMatches.length - 1];
      const pos = (last.index ?? 0) + last[0].length;
      out = out.slice(0, pos) + importLine + out.slice(pos);
    } else {
      out = importLine + out;
    }
  }

  fs.writeFileSync(item.filePath, out, 'utf8');
}

console.log(`DONE! Replaced ${totalReplaced} UI conditional expressions across ${fileNodes.length} files.`);
