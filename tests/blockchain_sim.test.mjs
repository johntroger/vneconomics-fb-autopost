import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  checkLedger,
  comparePeers,
  computeChain,
  GENESIS_PREV_HASH,
  mineChain,
  mineNonce,
  meetsDifficulty,
  mineTxChain,
  sha256Hex,
  txBlockToInput,
} from '../src/features/sim/blockchain/blockchainSimService.ts';

const ROOT = process.cwd();

test('sha256Hex matches the standard SHA-256 test vector', () => {
  assert.equal(sha256Hex('abc'), 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  assert.equal(sha256Hex('').length, 64);
});

test('mining finds a nonce whose hash meets the difficulty', () => {
  const r = mineNonce(1, 'hello', GENESIS_PREV_HASH, 3);
  assert.ok(r.found);
  assert.ok(meetsDifficulty(r.hash, 3));
});

test('editing a block invalidates it and every block after it', () => {
  const blocks = mineChain(['', 'a', 'b', 'c', 'd'], 2);
  assert.ok(computeChain(blocks, 2).every((b) => b.valid));
  const tampered = blocks.map((b, i) => (i === 1 ? { ...b, data: 'tampered' } : b));
  const chain = computeChain(tampered, 2);
  assert.equal(chain[0].valid, true);
  assert.equal(chain[1].valid, false);
  assert.equal(chain[2].prev, chain[1].hash);
});

test('a re-mined minority peer still disagrees with the majority', () => {
  const base = mineChain(['', 'x', 'y'], 2);
  const edited = base.map((b, i) => (i === 2 ? { ...b, data: 'z' } : b));
  const reMined = mineChain(edited.map((b) => b.data), 2);
  const v = comparePeers([
    { peer: 'A', chain: computeChain(base, 2) },
    { peer: 'B', chain: computeChain(reMined, 2) },
    { peer: 'C', chain: computeChain(base, 2) },
  ]);
  assert.equal(v[0].agreesWithMajority, true);
  assert.equal(v[1].allValid, true);
  assert.equal(v[1].agreesWithMajority, false);
  assert.equal(v[2].agreesWithMajority, true);
});

test('ledger only allows spending coins created by coinbase', () => {
  const blocks = mineTxChain(
    [
      { number: 1, coinbase: { amount: 100, to: 'An' }, txs: [{ amount: 60, from: 'An', to: 'Binh' }] },
      { number: 2, coinbase: { amount: 100, to: 'Binh' }, txs: [{ amount: 50, from: 'An', to: 'Chi' }, { amount: 30, from: 'Chi', to: 'Dung' }] },
    ],
    2,
  );
  const l = checkLedger(blocks);
  assert.deepEqual(l.funded, [[true], [false, false]]);
  assert.equal(l.balancesAfter[1].Binh, 160);
  assert.ok(computeChain(blocks.map(txBlockToInput), 2).every((b) => b.valid));
});

test('Route, menu, sitemap, SSR and llms.txt integrate /mo-phong/blockchain/', () => {
  const app = fs.readFileSync(path.join(ROOT, 'src/App.tsx'), 'utf8');
  assert.match(app, /path="\/mo-phong\/blockchain\/\*"/);
  assert.match(app, /path="\/mo-phong-blockchain\/\*"/);
  assert.ok(app.indexOf('/mo-phong/blockchain/*') < app.indexOf('/mo-phong/:labSlug/*'), 'blockchain route must precede the :labSlug catch-all');
  assert.match(fs.readFileSync(path.join(ROOT, 'src/features/sim/simLabsService.ts'), 'utf8'), /to: '\/mo-phong\/blockchain\/'/);
  assert.match(fs.readFileSync(path.join(ROOT, 'api/sitemap.php'), 'utf8'), /\/mo-phong\/blockchain\//);
  assert.match(fs.readFileSync(path.join(ROOT, 'api/ssr_render.php'), 'utf8'), /\$segments\[1\] === 'blockchain'/);
  assert.match(fs.readFileSync(path.join(ROOT, 'api/llms.php'), 'utf8'), /\/mo-phong\/blockchain\//);
});
