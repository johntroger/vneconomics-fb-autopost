import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const hasPhp = (() => { try { execFileSync('php', ['-v']); return true; } catch { return false; } })();

test('price history survives the 72h cleanup of the market cache', { skip: !hasPhp && 'php missing' }, () => {
  // A copy of api/core, so the real api/cache is never touched
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vne-hist-'));
  try {
    fs.cpSync(path.join(ROOT, 'api/core'), path.join(tmp, 'core'), { recursive: true });
    const code = `
      define('VNE_APP', true);
      require '${tmp}/core/cache.php'; require '${tmp}/core/interest_rates.php'; require '${tmp}/core/macro_commodities.php';
      vneCacheSet(VNE_FUEL_HISTORY_KEY, [['at' => '2026-12-17T15:00:00+07:00', 'prices' => ['ron92' => 17340]]], 'market', 60);
      vneCacheSet(VNE_RATES_HISTORY_KEY, ['days' => ['2026-12-18' => ['n' => 34]]], 'market', 60);
      vneRecordFuelHistory([['id' => 'ron92', 'zone1' => 17100]], '2026-12-24T15:00:00+07:00');
      vneGetRatesHistory(365);
      foreach (['market', 'history'] as $sub) foreach (glob('${tmp}/cache/' . $sub . '/*.json') as $f) touch($f, time() - 10 * 86400);
      for ($i = 0; $i < 6000; $i++) vneCacheSet('noise', [1], $i % 2 ? 'market' : 'history', 60);
      echo json_encode(['old' => count(glob('${tmp}/cache/market/*history*.json')), 'fuel' => vneHistoryGet(VNE_FUEL_HISTORY_KEY), 'rates' => vneHistoryGet(VNE_RATES_HISTORY_KEY)]);`;
    const out = JSON.parse(execFileSync('php', ['-d', 'apc.enabled=0', '-r', code], { encoding: 'utf8' }));
    assert.equal(out.old, 0, 'the cleanup did run on the market folder');
    assert.deepEqual(out.fuel.map((r) => r.prices.ron92), [17340, 17100], 'old record moved, new one appended');
    assert.equal(out.rates.days['2026-12-18'].n, 34);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
