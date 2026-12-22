import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
const CHALLENGE = '<!DOCTYPE html>\n<html lang="en"><head><title>One moment, please...</title></head></html>';
const posts = Array.from({ length: 60 }, (_, i) => ({ slug: `bai-${i}`, featured_image: `/i/${i}.webp` }));

async function runScript(script, handler, args = []) {
  const server = http.createServer((req, res) => {
    let body = '';
    req.on('data', (c) => (body += c));
    req.on('end', () => {
      const [status, text] = handler(req, body);
      res.writeHead(status).end(text);
    });
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const child = spawn(process.execPath, [path.join(ROOT, 'scripts', script), `--base=http://127.0.0.1:${server.address().port}`, ...args], {
    env: { PATH: process.env.PATH, VNE_ADMIN_TOKEN: 't', POST_DEPLOY_DELAY_SCALE: '0' },
  });
  let out = '';
  child.stdout.on('data', (c) => (out += c));
  child.stderr.on('data', (c) => (out += c));
  const code = await new Promise((r) => child.on('close', r));
  server.close();
  return { code, out };
}

const importWith = async (override = () => null) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vne-import-'));
  const file = path.join(dir, 'import.json');
  fs.writeFileSync(file, JSON.stringify({ posts }));
  try {
    return await runScript('import-incoming.mjs', (req, body) => {
      const o = override(req);
      if (o) return o;
      if (req.url.startsWith('/build-info.txt')) return [200, 'build (abc1234)'];
      if (req.url === '/api/content_import.php') {
        const batch = JSON.parse(body).posts;
        return [200, JSON.stringify({ ok: true, data: { imported: batch.length, results: batch.map((p) => ({ slug: p.slug, action: p.slug === 'bai-3' ? 'inserted' : 'unchanged' })) } })];
      }
      if (req.url.startsWith('/post-sitemap.xml')) return [200, posts.map((p) => `<loc>/${p.slug}/</loc>`).join('')];
      return [200, '{}'];
    }, [`--file=${file}`, '--sha=abc1234']);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
};

test('import succeeds with few requests', async () => {
  let hits = 0;
  const { code, out } = await importWith(() => { hits++; return null; });
  assert.equal(code, 0, out);
  assert.ok(hits <= 8, `expected few requests, got ${hits}`);
});

test('firewall waiting page with HTTP 200 is reported as blocked, never as imported', async () => {
  const { code, out } = await importWith((req) => (req.url === '/api/content_import.php' ? [200, CHALLENGE] : null));
  assert.equal(code, 75, out);
  assert.doesNotMatch(out, /Hoàn tất/);
});

test('real import and sitemap problems still fail the deploy', async () => {
  assert.equal((await importWith((req) => (req.url === '/api/content_import.php' ? [400, '{"ok":false}'] : null))).code, 1);
  const { code, out } = await importWith((req) => (req.url.startsWith('/post-sitemap') ? [200, '<urlset/>'] : null));
  assert.equal(code, 1);
  assert.match(out, /thiếu 60 bài/);
});

const site = (req) => (req.url === '/' ? [200, '<script type="application/ld+json">'] : [200, '{"ok":true}']);

test('smoke test retries a transient error, names a real one, and separates a block', async () => {
  let n = 0;
  assert.equal((await runScript('smoke-test.mjs', (req) => (req.url.includes('market_feed') && n++ === 0 ? [502, 'bad'] : site(req)))).code, 0);
  const broken = await runScript('smoke-test.mjs', (req) => (req.url === '/' ? [200, '<html></html>'] : site(req)));
  assert.equal(broken.code, 1);
  assert.match(broken.out, /::error::Trang chủ cho bot tìm kiếm/);
  assert.equal((await runScript('smoke-test.mjs', () => [200, CHALLENGE])).code, 75);
});
