import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile, spawnSync } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
const hasPhp = spawnSync('php', ['-v']).status === 0;

// Chạy từng feed bằng PHP thật, không có mạng. Nguồn ngoài hỏng thì feed vẫn phải trả JSON;
// thiếu module sẽ gây lỗi nghiêm trọng (HTTP 500 rỗng), như nhóm forex/carbon/btc_live từ 20/12/2026.
test('Every market feed loads the PHP modules it calls', { skip: !hasPhp && 'php not installed' }, async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vne-feeds-'));
  try {
    fs.cpSync(path.join(ROOT, 'api'), path.join(dir, 'api'), {
      recursive: true,
      filter: (src) => !/[\\/]api[\\/](cache|config\.php)/.test(src),
    });
    const source = fs.readFileSync(path.join(dir, 'api/market_feed.php'), 'utf8');
    const feeds = [...source.match(/\$allowedFeeds = \[([^\]]+)\]/)[1].matchAll(/'([a-z_]+)'/g)].map((m) => m[1]);
    assert.ok(feeds.length > 40);

    const params = {
      forex_candles: { symbol: 'EURUSD' }, carbon_candles: { symbol: 'EUA' }, commodity_candles: { symbol: 'GC' },
    };
    const run = (feed) => new Promise((resolve) => {
      const get = JSON.stringify({ feed, ...params[feed] });
      const code = `$_SERVER['REQUEST_METHOD']='GET'; $_SERVER['REMOTE_ADDR']='127.0.0.1'; $_GET=json_decode('${get}', true); require 'api/market_feed.php';`;
      execFile('php', ['-d', 'allow_url_fopen=0', '-d', 'display_errors=stderr', '-d', 'log_errors=0', '-r', code], {
        cwd: dir,
        timeout: 60000,
        env: { ...process.env, https_proxy: 'http://127.0.0.1:9', http_proxy: 'http://127.0.0.1:9', HTTPS_PROXY: 'http://127.0.0.1:9', no_proxy: '', NO_PROXY: '' },
      }, (err, stdout, stderr) => resolve({ feed, stdout, stderr, err }));
    });

    const failures = [];
    const queue = [...feeds];
    await Promise.all(Array.from({ length: 6 }, async () => {
      while (queue.length) {
        const r = await run(queue.shift());
        const fatal = r.stderr.match(/(?:Fatal error|Uncaught)[^\n]*/)?.[0];
        let json = null;
        try { json = JSON.parse(r.stdout); } catch { /* báo bên dưới */ }
        if (fatal || !json) failures.push(`${r.feed}: ${fatal || `không trả JSON (${r.stdout.slice(0, 80)})`}`);
      }
    }));
    assert.deepEqual(failures, []);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
