import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const hasPhp = spawnSync('php', ['-v']).status === 0;

test('Reward idempotency keys are made by the server and unverifiable rewards have a daily cap', () => {
  const php = read('api/game.php');
  assert.doesNotMatch(php, /\$body\['idempotency_key'\]/);
  assert.match(php, /\$simPrefix = "practice_\{\$userId\}_"/);
  assert.match(php, /VNE_DAILY_SIM_REWARD_CAP = \d+/);
  assert.match(php, /VNE_DAILY_READ_REWARDS = \d+/);
});

test('Prediction writes need a signed-in user and never overwrite an existing market', () => {
  const php = read('api/predictions.php');
  for (const action of ['submit_market', 'place_bet']) {
    const block = php.slice(php.indexOf(`if ($action === '${action}'`)).slice(0, 200);
    assert.match(block, /vneRequireAuth\(\)/, action);
  }
  assert.doesNotMatch(php, /ON DUPLICATE KEY UPDATE/);
  assert.doesNotMatch(php, /new_yes_pct/);
});

test('No SQL statement repeats a named placeholder (native prepares reject it with HY093)', () => {
  const files = ['api', 'api/core'].flatMap((d) => fs.readdirSync(path.join(ROOT, d)).filter((f) => f.endsWith('.php')).map((f) => `${d}/${f}`));
  for (const f of files) {
    for (const [, sql] of read(f).matchAll(/->prepare\(\s*"((?:[^"\\]|\\.)*)"/g)) {
      const names = sql.replace(/'[^']*'/g, '').match(/(?<!:):[a-z_]\w*/gi) ?? [];
      assert.equal(new Set(names).size, names.length, `${f}: ${sql.slice(0, 120)}`);
    }
  }
});

test('Book NFT on-chain status and account NFTs come from the blockchain, not the browser', () => {
  const book = read('api/book_nfts.php');
  assert.match(book, /\$book\['is_onchain'\] = \$mint !== null/);
  assert.match(read('api/nft.php'), /vneNftVerifyMint\(/);
});

test('local_autopost_sync.php cannot be run from the web', { skip: !hasPhp && 'php not installed' }, () => {
  assert.match(read('api/local_autopost_sync.php'), /PHP_SAPI !== 'cli'[\s\S]{0,120}http_response_code\(404\)/);
});
