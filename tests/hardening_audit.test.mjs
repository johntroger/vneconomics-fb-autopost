import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');

test('Backend API hardening: market_feed rate limit + lazy-load, SSR HTML cache, magic-byte image checks, cache GC', () => {
  const marketFeed = fs.readFileSync(path.join(ROOT, 'api/market_feed.php'), 'utf8');
  assert.match(marketFeed, /vneEnforceRateLimit\('market_feed'/);
  assert.match(marketFeed, /vneEnforceRateLimit\('market_source_check'/);
  assert.match(marketFeed, /function vneLoadMarketFeedModules\(/);

  const ssrPhp = fs.readFileSync(path.join(ROOT, 'api/ssr_render.php'), 'utf8');
  assert.match(ssrPhp, /X-VNE-SSR-Cache: HIT/);
  assert.match(ssrPhp, /\$marketSsrPrefixes\s*=/);

  const cachePhp = fs.readFileSync(path.join(ROOT, 'api/core/cache.php'), 'utf8');
  assert.match(cachePhp, /random_int\(1,\s*150\)/);

  const profilesPhp = fs.readFileSync(path.join(ROOT, 'api/profiles.php'), 'utf8');
  const productsPhp = fs.readFileSync(path.join(ROOT, 'api/products.php'), 'utf8');
  assert.match(profilesPhp, /getimagesizefromstring\(/);
  assert.match(productsPhp, /getimagesizefromstring\(/);
});

test('Frontend polling & timers pause when tab is hidden', () => {
  const files = [
    'src/features/sim/carbon/useCarbonFeed.ts',
    'src/features/sim/commodity/useCommodityFeed.ts',
    'src/features/sim/forex/useForexFeed.ts',
    'src/features/sim/crypto/useCryptoTerminalFeed.ts',
    'src/features/predictions/live/predictionLiveService.ts',
    'src/features/sim/DefiLabPage.tsx',
  ];
  for (const rel of files) {
    const content = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.match(content, /visibilityState === 'hidden'/, `${rel} should pause background intervals when tab is hidden`);
  }
});

test('Homepage served to bots carries structured data, which the deploy smoke test looks for', () => {
  const ssr = fs.readFileSync(path.join(ROOT, 'api/ssr_render.php'), 'utf8');
  assert.match(ssr, /if \(\$rawRoute === ''\) \{[\s\S]{0,300}'@type' => 'WebSite'/);
});
