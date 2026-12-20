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

/* ---------------------------- Nâng cấp toàn diện (12 bài) ---------------------------- */

import {
  attackerSuccessProbability,
  blockSubsidySats,
  BTC_MAX_SUPPLY_SATS,
  buildMerkleTree,
  expectedAttempts,
  leadingZeros,
  merkleProof,
  merkleRoot,
  monteCarloAttack,
  nextHalvingHeight,
  pickValidator,
  raceStep,
  retargetDifficulty,
  seededRandom,
  selectBlockTemplate,
  simulateRetarget,
  simulateStakeRounds,
  slashValidator,
  totalSupplySats,
  verifyMerkleProof,
} from '../src/features/sim/blockchain/blockchainSimService.ts';
import { BLOCKCHAIN_LESSONS, lessonBySlug } from '../src/features/sim/blockchain/blockchainContent.ts';

test('Merkle tree: root changes when any transaction changes and proofs verify', () => {
  const txs = ['a', 'b', 'c', 'd', 'e'];
  const levels = buildMerkleTree(txs);
  assert.deepEqual(levels.map((l) => l.length), [5, 3, 2, 1]);
  const root = merkleRoot(txs);
  assert.notEqual(merkleRoot(['a', 'b', 'c', 'd', 'E']), root);
  for (let i = 0; i < txs.length; i++) {
    const proof = merkleProof(levels, i);
    assert.equal(proof.length, 3);
    assert.ok(verifyMerkleProof(sha256Hex(txs[i]), proof, root));
    assert.ok(!verifyMerkleProof(sha256Hex('x'), proof, root));
  }
});

test('Attacker success probability matches the Bitcoin whitepaper table', () => {
  const near = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) < eps, `${a} vs ${b}`);
  near(attackerSuccessProbability(0.1, 0), 1);
  near(attackerSuccessProbability(0.1, 1), 0.2045873);
  near(attackerSuccessProbability(0.1, 5), 0.0009137);
  near(attackerSuccessProbability(0.3, 5), 0.1773523);
  near(attackerSuccessProbability(0.3, 10), 0.0416605);
  assert.equal(attackerSuccessProbability(0.5, 6), 1);
  assert.equal(attackerSuccessProbability(0, 6), 0);
});

test('Race simulation: majority attacker always wins, Monte Carlo tracks the formula', () => {
  let s = { honest: 0, attacker: 0, status: 'running' };
  for (const r of [0.9, 0.9, 0.1, 0.1, 0.1]) s = raceStep(s, 0.6, 2, r);
  assert.equal(s.status, 'attacker');
  const est = monteCarloAttack(0.3, 2, 4000, seededRandom(7));
  const exact = attackerSuccessProbability(0.3, 2);
  assert.ok(Math.abs(est - exact) < 0.05, `${est} vs ${exact}`);
});

test('Miner fills the block with the highest fee rates first', () => {
  const t = selectBlockTemplate(
    [
      { id: 'low', vsize: 400, feeRate: 2 },
      { id: 'high', vsize: 500, feeRate: 50 },
      { id: 'mid', vsize: 300, feeRate: 10 },
      { id: 'big', vsize: 900, feeRate: 30 },
    ],
    1000,
  );
  assert.deepEqual(t.included, ['high', 'mid']);
  assert.equal(t.usedVsize, 800);
  assert.equal(t.totalFees, 500 * 50 + 300 * 10);
  assert.equal(t.minFeeRate, 10);
});

test('Halving schedule and supply follow Bitcoin consensus rules', () => {
  assert.equal(blockSubsidySats(0), 50e8);
  assert.equal(blockSubsidySats(209_999), 50e8);
  assert.equal(blockSubsidySats(210_000), 25e8);
  assert.equal(blockSubsidySats(840_000), 3.125e8);
  assert.equal(blockSubsidySats(64 * 210_000), 0);
  assert.equal(totalSupplySats(209_999), 210_000 * 50e8);
  assert.equal(totalSupplySats(100_000_000), BTC_MAX_SUPPLY_SATS);
  assert.equal(nextHalvingHeight(927_000), 1_050_000);
});

test('Difficulty retarget restores 10-minute blocks and is clamped to 4x', () => {
  assert.equal(retargetDifficulty(1, 2016 * 300), 2);
  assert.equal(retargetDifficulty(1, 2016 * 60), 4);
  assert.equal(retargetDifficulty(8, 2016 * 6000), 2);
  const epochs = simulateRetarget([1, 2, 2, 2]);
  assert.equal(epochs[1].avgBlockSeconds, 300);
  assert.equal(epochs[2].avgBlockSeconds, 600);
  assert.equal(leadingZeros('000abc'), 3);
  assert.equal(expectedAttempts(3), 4096);
});

test('Proof of Stake picks proposers in proportion to stake and skips slashed validators', () => {
  const vs = [{ name: 'A', stake: 60 }, { name: 'B', stake: 30 }, { name: 'C', stake: 10 }];
  assert.equal(pickValidator(vs, 0), 0);
  assert.equal(pickValidator(vs, 0.65), 1);
  assert.equal(pickValidator(vs, 0.95), 2);
  const counts = simulateStakeRounds(vs, 10_000, seededRandom(1));
  assert.ok(Math.abs(counts[0] / 10_000 - 0.6) < 0.03);
  const slashed = [vs[0], slashValidator(vs[1], 50), vs[2]];
  assert.equal(slashed[1].stake, 15);
  assert.equal(simulateStakeRounds(slashed, 500, seededRandom(2))[1], 0);
});

test('Twelve lessons with unique slugs and trilingual titles', () => {
  assert.equal(BLOCKCHAIN_LESSONS.length, 12);
  const slugs = new Set(BLOCKCHAIN_LESSONS.map((l) => l.slug));
  assert.equal(slugs.size, 12);
  for (const l of BLOCKCHAIN_LESSONS) {
    assert.match(l.slug, /^[a-z0-9-]+$/);
    assert.ok(l.title.vi && l.title.en && l.title.zh && l.summary.vi && l.summary.en && l.summary.zh);
  }
  assert.equal(lessonBySlug('merkle-tree')?.id, 'merkle');
  const ssr = fs.readFileSync(path.join(ROOT, 'api/ssr_render.php'), 'utf8');
  const sitemap = fs.readFileSync(path.join(ROOT, 'api/sitemap.php'), 'utf8');
  for (const l of BLOCKCHAIN_LESSONS) {
    assert.ok(ssr.includes(`'${l.slug}'`), `SSR missing lesson ${l.slug}`);
    assert.ok(sitemap.includes(`/mo-phong/blockchain/${l.slug}/`), `sitemap missing lesson ${l.slug}`);
  }
});

test('PHP: Bitcoin live blocks parser keeps valid blocks only and the feed is routed', async () => {
  const { execFileSync } = await import('node:child_process');
  const os = await import('node:os');
  try {
    execFileSync('php', ['-v']);
  } catch {
    return;
  }
  const h = (c) => c.repeat(64);
  const file = path.join(os.tmpdir(), `btc-${process.pid}.php`);
  fs.writeFileSync(
    file,
    `<?php\nrequire '${path.join(ROOT, 'api/core/defi_onchain.php').replace(/\\/g, '/')}';\n` +
      `echo json_encode(vneParseBitcoinBlocks([` +
      `['id'=>'${'0'.repeat(19) + 'a'.repeat(45)}','height'=>930001,'timestamp'=>1797700000,'tx_count'=>3500,'size'=>1600000,'nonce'=>12345,'difficulty'=>1.5e14,'previousblockhash'=>'${h('b')}','merkle_root'=>'${h('c')}','extras'=>['pool'=>['name'=>'Foundry USA<script>'],'reward'=>320000000,'totalFees'=>7500000,'medianFee'=>2.04]],` +
      `['id'=>'not-a-hash','height'=>1],` +
      `['id'=>'${h('d')}','height'=>930000,'extras'=>[]]` +
      `]));`,
  );
  try {
    const r = JSON.parse(execFileSync('php', [file], { encoding: 'utf8' }));
    assert.equal(r.length, 2);
    assert.equal(r[0].height, 930001);
    assert.equal(r[0].pool, 'Foundry USAscript');
    assert.equal(r[0].reward, 320000000);
    assert.equal(r[1].pool, '');
  } finally {
    fs.unlinkSync(file);
  }
  const feed = fs.readFileSync(path.join(ROOT, 'api/market_feed.php'), 'utf8');
  assert.match(feed, /'btc_live'/);
  assert.match(feed, /vneGetBitcoinLive\(true\)/);
});
