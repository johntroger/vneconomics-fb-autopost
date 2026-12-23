import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { marketFeedNames } from './helpers/marketFeeds.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const hasPhp = spawnSync('php', ['-v']).status === 0;

function sandbox() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vne-swr-'));
  fs.mkdirSync(path.join(dir, 'api/core'), { recursive: true });
  fs.copyFileSync(path.join(ROOT, 'api/core/cache.php'), path.join(dir, 'api/core/cache.php'));
  const php = (code) => {
    const r = spawnSync('php', ['-d', 'display_errors=1', '-r', `define('VNE_APP', true); require 'api/core/cache.php'; ${code}`], { cwd: dir, encoding: 'utf8' });
    assert.doesNotMatch(r.stdout + r.stderr, /Fatal|Warning/, r.stdout + r.stderr);
    return r.stdout;
  };
  return { php, done: () => fs.rmSync(dir, { recursive: true, force: true }) };
}
// php-cli không có fastcgi_finish_request: hàm giả in dấu "|" đúng lúc khách nhận xong phản hồi
const FPM = "function fastcgi_finish_request() { echo '|'; } ";
const age = (s) => `touch(vneResponseCachePath('x'), time() - ${s}); clearstatcache(); `;
const serve = (v) => `vneRespondCached('x', 30, 600, function () { echo '<build>'; return ['v' => ${v}]; });`;

test('A ready response is sent before the refresh starts', { skip: !hasPhp && 'php not installed' }, () => {
  const { php, done } = sandbox();
  try {
    assert.equal(php(serve(1)), '<build>{"ok":true,"data":{"v":1}}', 'nothing cached yet: build in place');
    assert.equal(php(serve(2)), '{"ok":true,"data":{"v":1}}', 'fresh: no build');
    assert.equal(php(FPM + age(60) + serve(3)), '{"ok":true,"data":{"v":1}}|<build>', 'stale: answer first, build afterwards');
    assert.equal(php(serve(4)), '{"ok":true,"data":{"v":3}}', 'next visitor gets the refreshed copy');
    assert.equal(php(FPM + age(700) + serve(5)), '<build>{"ok":true,"data":{"v":5}}', 'too old to show: build in place');
    assert.equal(php(age(60) + serve(6)), '<build>{"ok":true,"data":{"v":6}}', 'no FPM: one visitor rebuilds');
    assert.equal(php(FPM + age(60) + `vneRespondCached('x', 30, 600, function () { throw new RuntimeException('down'); });`), '{"ok":true,"data":{"v":6}}|', 'a failed refresh keeps the old copy');
  } finally { done(); }
});

test('vneCacheGetOrBuild refreshes a stale entry after the response', { skip: !hasPhp && 'php not installed' }, () => {
  const { php, done } = sandbox();
  try {
    php("vneCacheSet('k', ['v' => 1]);");
    const get = (v) => `touch(vneCachePath('k'), time() - 400); clearstatcache(); echo json_encode(vneCacheGetOrBuild('k', 300, function () { echo '<build>'; return ['v' => ${v}]; }));`;
    assert.equal(php(FPM + get(2)), '{"v":1}|<build>');
    assert.equal(php("echo json_encode(vneCacheGet('k', 300));"), '{"v":2}');
    assert.equal(php(get(3)), '<build>{"v":3}');
  } finally { done(); }
});

test('Every feed without parameters is served ready-made and warmed on schedule', () => {
  const php = fs.readFileSync(path.join(ROOT, 'api/market_feed.php'), 'utf8');
  const all = marketFeedNames(php);
  const swr = [...php.match(/const VNE_FEED_SWR = \[([\s\S]*?)\n\];/)[1].matchAll(/'([a-z_]+)' => \[(\d+), (\d+)\]/g)];
  const names = swr.map((m) => m[1]);
  const withParams = ['crypto_history', 'fx_history', 'stock_history', 'stock_quote', 'gold_history', 'rates_history', 'commodity_history', 'commodity_candles', 'forex_candles', 'carbon_candles', 'defi_chain_history', 'fund_history', 'fund_detail', 'agri_history', 'world_history', 'silver_history'];
  const checks = ['source_check', 'funds_source_check'];
  assert.deepEqual([...names, ...withParams, ...checks].sort(), [...all].sort());
  for (const [, name, soft, max] of swr) assert.ok(Number(soft) < Number(max), name);
  const warm = fs.readFileSync(path.join(ROOT, 'api/warm_cache.php'), 'utf8');
  assert.match(warm, /array_keys\(VNE_FEED_SWR\)/);
  assert.match(warm, /hash_equals\(\$secret/);
});
