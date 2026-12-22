import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { encodeFunctionData, erc20Abi, parseAbi } from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import {
  addressSteps, amountFor, amountString, baseFeePath, chainByHexId, CHAINS, checkAddress, cleanTx, decodeCall, feeOutcome, MAX_UINT, nextBaseFee, PACKS, runHtlc, swapCode, validTx,
} from '../src/features/sim/testnet/tnModels.ts';
import { FAUCETS, NETWORK_DRILL, SIGN_CASES, TN_FAQ, TN_MODULES, TN_QUIZZES } from '../src/features/sim/testnet/tnContent.ts';

const ROOT = process.cwd();
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const TREASURY = '0x1a81221cf769d8c3398b168dc974d945ef9f0c26';
const TREASURY_ADA = 'addr_test1qqseqvzja43nym3lgx5axlan8vx6s4eefrz49d4j5058up88qycgf9g0klaaf4v02hg2neq4njqp8u670hg27nel52eql9d023';

function php(code) {
  const file = path.join(os.tmpdir(), `tn-${process.pid}-${Math.random().toString(36).slice(2)}.php`);
  fs.writeFileSync(file, `<?php\nrequire '${path.join(ROOT, 'api/core/testnet_chain.php').replace(/\\/g, '/')}';\n${code}`);
  try {
    return JSON.parse(execFileSync('php', [file], { encoding: 'utf8' }));
  } finally {
    fs.unlinkSync(file);
  }
}
const hasPhp = (() => {
  try {
    execFileSync('php', ['-v']);
    return true;
  } catch {
    return false;
  }
})();

test('lesson slugs, SSR copy, sitemap and content stay in sync', () => {
  const ssr = read('api/ssr_render.php');
  const map = read('api/sitemap.php');
  assert.equal(TN_MODULES.length, 6);
  assert.ok(ssr.includes("$segments[1] === 'testnet-swap'"));
  assert.equal(map.split("'/mo-phong/testnet-swap/',").length - 1, 2);
  for (const m of TN_MODULES) {
    assert.ok(ssr.includes(`'${m.slug}' => [`), m.slug);
    assert.equal(map.split(`'/mo-phong/testnet-swap/${m.slug}/',`).length - 1, 2, m.slug);
    for (const l of ['vi', 'en', 'zh']) {
      const esc = (s) => s.replace(/'/g, "\\'");
      assert.ok(ssr.includes(esc(m.title[l])), `${m.slug} title ${l}`);
      assert.ok(ssr.includes(esc(m.summary[l])), `${m.slug} summary ${l}`);
    }
    for (const q of TN_QUIZZES[m.id]) assert.ok(q.options[q.correct]);
  }
  for (const f of TN_FAQ) assert.ok(ssr.includes(f.a.vi.replace(/'/g, "\\'")), f.q.vi);
  assert.equal(SIGN_CASES.length, 8);
  assert.ok(SIGN_CASES.some((c) => c.sign) && SIGN_CASES.some((c) => !c.sign));
  assert.ok(NETWORK_DRILL.length >= 6 && FAUCETS.length >= 6);
  assert.match(read('api/llms.php'), /mo-phong\/testnet-swap/);
});

test('amount carries the account code in its last six decimals', () => {
  const code = swapCode('demo-uid');
  assert.ok(code >= 100000 && code <= 999999);
  for (const c of CHAINS) for (const p of PACKS) assert.ok(amountString(c.id, amountFor(c.id, p, code)).endsWith(String(code)), c.id);
  assert.equal(amountString('base', amountFor('base', PACKS[0], 482910)), '0.001000482910'); // giữ số 0 cuối
  assert.equal(amountString('preprod', amountFor('preprod', PACKS[0], 482910)), '5.482910');
  assert.equal(chainByHexId('0x14a34')?.id, 'base');
  const h = `0x${'ab'.repeat(32)}`;
  assert.equal(cleanTx('base', `https://sepolia.basescan.org/tx/${h.toUpperCase().replace('0X', '0x')}`), h);
  assert.ok(validTx('base', h) && !validTx('preprod', h) && !validTx('base', '0x1234567890abcdef'));
});

test('PHP and JS agree on codes, packs and confirmations', { skip: !hasPhp }, () => {
  const uids = ['demo-uid', 'u_local_1', 'Zx9KqAbC1234567890abcdefGHIJ', 'người dùng'];
  const r = php(`echo json_encode(['codes' => array_map('vneTnCode', ${JSON.stringify(uids).replace(/^\[/, '[')}), 'chains' => VNE_TN_CHAINS, 'evm' => VNE_TN_PACKS['evm'], 'ada' => VNE_TN_PACKS['ada']]);`);
  assert.deepEqual(r.codes, uids.map(swapCode));
  assert.deepEqual(Object.keys(r.chains).sort(), CHAINS.map((c) => c.id).sort());
  for (const c of CHAINS) {
    assert.equal(r.chains[c.id].need, c.need, c.id);
    if (c.id !== 'preprod') assert.equal(r.chains[c.id].chainId, c.chainId, c.id);
  }
  for (const p of PACKS) {
    assert.equal(r.evm[String(p.evm)], p.vne);
    assert.equal(r.ada[String(p.ada)], p.vne);
  }
});

test('server judge only pays confirmed transfers with the right recipient and code', { skip: !hasPhp }, () => {
  const code = 482913;
  const hex = (n) => `0x${n.toString(16)}`;
  const good = { found: true, ok: true, to: TREASURY, valueHex: hex(amountFor('base', PACKS[1], code)), block: 10, confirmations: 5 };
  const ada = { found: true, ok: true, outputs: [{ to: 'addr_test1other', lovelace: '900000000' }, { to: TREASURY_ADA, lovelace: String(amountFor('preprod', PACKS[0], code)) }], block: 9, confirmations: 3 };
  const cases = {
    good: ['base', good, code],
    waiting: ['base', { ...good, confirmations: 4 }, code],
    pending: ['base', { ...good, ok: null, block: null, confirmations: 0 }, code],
    stranger: ['base', good, 111111],
    round: ['base', { ...good, valueHex: hex(5000000000000000n) }, code],
    tiny: ['base', { ...good, valueHex: hex(1000n) }, code],
    huge: ['base', { ...good, valueHex: hex(10n ** 20n) }, code],
    elsewhere: ['base', { ...good, to: '0x000000000000000000000000000000000000dead' }, code],
    failed: ['base', { ...good, ok: false }, code],
    missing: ['base', { found: false }, code],
    rpc: ['base', { found: false, error: 'rpc' }, code],
    ada: ['preprod', ada, code],
    adaStranger: ['preprod', ada, 111111],
    adaElsewhere: ['preprod', { ...ada, outputs: ada.outputs.slice(0, 1) }, code],
  };
  const r = php(`$c = json_decode(<<<'J'
${JSON.stringify(cases)}
J, true); echo json_encode(array_map(fn($x) => vneTnJudge($x[0], $x[1], $x[2]), $c));`);
  const st = Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v.state]));
  assert.deepEqual(st, {
    good: 'confirmed', waiting: 'confirming', pending: 'pending', stranger: 'wrong_code', round: 'wrong_code', tiny: 'low_amount', huge: 'wrong_code',
    elsewhere: 'wrong_recipient', failed: 'reverted', missing: 'not_found', rpc: 'rpc_error', ada: 'confirmed', adaStranger: 'wrong_code', adaElsewhere: 'wrong_recipient',
  });
  assert.equal(r.good.vne, 250);
  assert.equal(r.ada.vne, 50);
  assert.equal(r.stranger.vne, 0);
});

test('game.php lets the server decide the points for a testnet swap', () => {
  const s = read('api/game.php');
  const block = s.slice(s.indexOf("$action === 'testnet_swap'"), s.indexOf("'Không thể xác nhận quy đổi Testnet"));
  assert.match(block, /vneTnJudge\(/);
  assert.match(block, /TX_NOT_VERIFIED/);
  assert.match(block, /FOR UPDATE/);
  assert.doesNotMatch(block, /\$body\['points'\]/);
});

test('address, fee, calldata and HTLC models', () => {
  const acc = privateKeyToAccount(`0x${'11'.repeat(32)}`);
  assert.equal(addressSteps(acc.publicKey).checksum, acc.address);
  assert.equal(checkAddress(acc.address), 'ok');
  const i = [...acc.address].findIndex((ch, k) => k > 1 && /[a-f]/i.test(ch));
  const flip = acc.address[i] === acc.address[i].toLowerCase() ? acc.address[i].toUpperCase() : acc.address[i].toLowerCase();
  assert.equal(checkAddress(acc.address.slice(0, i) + flip + acc.address.slice(i + 1)), 'bad_checksum');
  assert.equal(checkAddress(TREASURY), 'no_checksum');
  assert.equal(checkAddress(TREASURY_ADA), 'cardano_test');

  assert.equal(nextBaseFee(100, 0.5), 100);
  assert.equal(nextBaseFee(100, 1), 112.5);
  assert.equal(nextBaseFee(100, 0), 87.5);
  assert.equal(baseFeePath(10, 1, 20).length, 21);
  assert.deepEqual(feeOutcome(20, 30, 2), { included: true, paid: 22, tip: 2, burned: 20, refund: 8 });
  assert.equal(feeOutcome(20, 21, 5).tip, 1);
  assert.equal(feeOutcome(20, 19, 5).included, false);

  const enc = (functionName, args) => decodeCall(encodeFunctionData({ abi: erc20Abi, functionName, args })).risk;
  assert.equal(enc('transfer', [TREASURY, 5n]), 'send');
  assert.equal(enc('approve', [TREASURY, 5n]), 'limited');
  assert.equal(enc('approve', [TREASURY, MAX_UINT]), 'unlimited');
  assert.equal(enc('approve', [TREASURY, 0n]), 'revoke');
  assert.equal(decodeCall(encodeFunctionData({ abi: parseAbi(['function setApprovalForAll(address o, bool a)']), args: [TREASURY, true] })).risk, 'all_nft');
  assert.equal(decodeCall('0x').risk, 'none');
  assert.equal(decodeCall('0xdeadbeef').risk, 'unknown');

  const base = { tA: 48, tB: 24, reveal: 10, react: 6, bobLocks: true };
  assert.deepEqual(runHtlc(base), { result: 'swapped', safe: true, claimAt: 16 });
  assert.equal(runHtlc({ ...base, reveal: null }).result, 'refunded');
  assert.equal(runHtlc({ ...base, bobLocks: false }).result, 'only_alice_locked');
  assert.deepEqual(runHtlc({ ...base, tA: 26, reveal: 23 }), { result: 'alice_wins_both', safe: false, claimAt: 29 });
});
