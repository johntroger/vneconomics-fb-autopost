import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Computes a SHA-256 delta directory (`deltaDir`) containing ONLY files in `currDir`
 * whose content differs from `prevDir` (excluding `index.html`, which is uploaded
 * atomically last after all new chunks/PHP files are in place on Plesk).
 */
const [, , currDirArg, prevDirArg, deltaDirArg] = process.argv;
if (!currDirArg || !deltaDirArg) {
  console.error('Usage: node scripts/prepare-ftps-delta.mjs <currDir> <prevDir|NONE> <deltaDir>');
  process.exit(1);
}

const currDir = path.resolve(currDirArg);
const prevDir = prevDirArg && prevDirArg !== 'NONE' && fs.existsSync(prevDirArg) ? path.resolve(prevDirArg) : null;
const deltaDir = path.resolve(deltaDirArg);

fs.rmSync(deltaDir, { recursive: true, force: true });
fs.mkdirSync(deltaDir, { recursive: true });

function sha256File(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function walkFiles(baseDir, relDir = '') {
  const fullDir = path.join(baseDir, relDir);
  const out = [];
  if (!fs.existsSync(fullDir)) return out;
  for (const entry of fs.readdirSync(fullDir, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name.startsWith('.git')) continue;
    const relPath = relDir ? `${relDir}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      out.push(...walkFiles(baseDir, relPath));
    } else if (entry.isFile()) {
      out.push(relPath);
    }
  }
  return out;
}

const allFiles = walkFiles(currDir);
let copiedCount = 0;
let skippedCount = 0;
let copiedBytes = 0;

for (const relPath of allFiles) {
  // Root index.html is always uploaded atomically at the very end by lftp
  if (relPath === 'index.html') continue;
  // Never overwrite live Plesk config.php
  if (relPath === 'api/config.php') continue;

  const currFile = path.join(currDir, relPath);
  const prevFile = prevDir ? path.join(prevDir, relPath) : null;

  if (prevFile && fs.existsSync(prevFile)) {
    const currStat = fs.statSync(currFile);
    const prevStat = fs.statSync(prevFile);
    if (currStat.size === prevStat.size && sha256File(currFile) === sha256File(prevFile)) {
      skippedCount += 1;
      continue;
    }
  }

  const destFile = path.join(deltaDir, relPath);
  fs.mkdirSync(path.dirname(destFile), { recursive: true });
  fs.copyFileSync(currFile, destFile);
  copiedCount += 1;
  copiedBytes += fs.statSync(currFile).size;
}

console.log(
  `[FTPS Delta] Changed/New: ${copiedCount} file(s) (${(copiedBytes / 1024).toFixed(1)} KB) | Unchanged skipped: ${skippedCount} file(s)`,
);
