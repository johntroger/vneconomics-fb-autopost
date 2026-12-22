import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { encodeAbiParameters } from 'viem';
import { CHAIN_PROFILES, HUB_CHAINS, HUB_DESC, HUB_FAQ, HUB_MODULES, HUB_QUIZZES, HUB_TITLE, LEGAL_CASES, LEGAL_TIMELINE, NFT_PRESETS } from '../src/features/web3/hub/hubContent.ts';
import {
  assetName, buildMetadata, checkDraft, chunk64, cidV1Raw, claimDigest, classifyAsset, costScore, decodeCertificate, decodeRoyalty, diplomaLeaf, guessGpa, judgePresentation, merkleProof, merkleRoot, parseVerifyCode, recordProof, storageOf, SURVIVAL, utf8Len, verifyProof, weighted,
} from '../src/features/web3/hub/hubModels.ts';
import { buildMint, decode, encode, parseUtxo } from '../src/features/web3/hub/cardanoMint.ts';

const ROOT = process.cwd();
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const hasPhp = (() => {
  try {
    execFileSync('php', ['-v']);
    return true;
  } catch {
    return false;
  }
})();
function php(code) {
  const file = path.join(os.tmpdir(), `hub-${process.pid}-${Math.random().toString(36).slice(2)}.php`);
  fs.writeFileSync(file, `<?php\nrequire '${path.join(ROOT, 'api/core/nft_chain.php').replace(/\\/g, '/')}';\n${code}`);
  try {
    return JSON.parse(execFileSync('php', [file], { encoding: 'utf8' }));
  } finally {
    fs.unlinkSync(file);
  }
}
const esc = (s) => s.replace(/'/g, "\\'");

test('lesson slugs, SSR copy, sitemap and content stay in sync', () => {
  const ssr = read('api/ssr_render.php');
  const map = read('api/sitemap.php');
  assert.equal(HUB_MODULES.length, 7);
  assert.equal(map.split("'/web3-hub/',").length - 1, 2);
  assert.ok(!map.includes('cardano-hub'));
  for (const m of HUB_MODULES) {
    assert.ok(ssr.includes(`'${m.slug}' => [`), m.slug);
    assert.equal(map.split(`'/web3-hub/${m.slug}/',`).length - 1, 2, m.slug);
    for (const l of ['vi', 'en', 'zh']) {
      assert.ok(ssr.includes(esc(m.title[l])), `${m.slug} title ${l}`);
      assert.ok(ssr.includes(esc(m.summary[l])), `${m.slug} summary ${l}`);
    }
    for (const q of HUB_QUIZZES[m.id]) assert.ok(q.options[q.correct]);
  }
  for (const f of HUB_FAQ) for (const l of ['vi', 'en', 'zh']) assert.ok(ssr.includes(esc(f.a[l])), f.q[l]);
  for (const l of ['vi', 'en', 'zh']) assert.ok(ssr.includes(esc(HUB_TITLE[l])) && ssr.includes(esc(HUB_DESC[l])));
  assert.match(read('api/llms.php'), /vneconomics\.com\/web3-hub\//);
});

test('static content keeps the three languages apart', () => {
  const walk = (o, key) => {
    if (Array.isArray(o)) return o.forEach((x) => walk(x, key));
    if (!o || typeof o !== 'object') return;
    if ('vi' in o && 'en' in o && 'zh' in o) {
      if (typeof o.vi !== 'string') return;
      assert.doesNotMatch(o.vi, /[\u4e00-\u9fff]/, o.vi);
      assert.doesNotMatch(o.en, /[\u4e00-\u9fffăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệịỉĩọỏốồổỗộớờởỡợụủũứừửữựỳỵỷỹ]/i, o.en);
      assert.doesNotMatch(o.zh, /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệịỉĩọỏốồổỗộớờởỡợụủũứừửữựỳỵỷỹ]/i, o.zh);
      return;
    }
    Object.values(o).forEach((x) => walk(x));
  };
  [HUB_MODULES, HUB_FAQ, HUB_QUIZZES, HUB_CHAINS, CHAIN_PROFILES, LEGAL_CASES, LEGAL_TIMELINE].forEach((x) => walk(x));
  for (const f of ['lessonsNft', 'lessonsTrust', 'Web3HubPage', 'MintStudio']) {
    const src = read(`src/features/web3/hub/${f}.tsx`);
    for (const m of src.matchAll(/\ben: (?:'((?:[^'\\]|\\.)*)'|`([^`]*)`)/g)) assert.doesNotMatch(m[1] ?? m[2], /[\u4e00-\u9fffđơưạảấầậắặẹẻếềệịọốồộớờợụủứừựỳỹ]/i, f);
    assert.doesNotMatch(src, /ink-(100|200|300|600)\b/, `${f} uses a colour class that Tailwind does not have`);
  }
});

test('old Cardano Hub links redirect in every layer', () => {
  const ht = read('public/.htaccess');
  const rule = ht.match(/RewriteRule (\S*cardano-hub\S*) \/\$1web3-hub\/ \[R=301,L\]/);
  assert.ok(rule);
  assert.ok(ht.indexOf(rule[0]) < ht.indexOf('api/ssr_render.php'));
  const re = new RegExp(rule[1]);
  const go = (p) => (re.test(p) ? `/${p.replace(re, (_, a) => `${a ?? ''}web3-hub/`)}` : null);
  assert.equal(go('cardano-hub'), '/web3-hub/');
  assert.equal(go('cardano-hub/abc/'), '/web3-hub/');
  assert.equal(go('en/cardano-hub/'), '/en/web3-hub/');
  assert.equal(go('zh/cardano-hub'), '/zh/web3-hub/');
  assert.equal(go('cardano-hubs/'), null);
  assert.ok(read('src/App.tsx').includes('path="/cardano-hub/*" element={<Navigate to="/web3-hub/" replace />}'));
  assert.ok(read('api/ssr_render.php').includes("$firstSeg === 'cardano-hub'"));
  const leftovers = execFileSync('grep', ['-rln', '/cardano-hub', 'src', 'api'], { encoding: 'utf8' }).trim().split('\n').sort();
  assert.deepEqual(leftovers, ['api/ssr_render.php', 'src/App.tsx', 'src/features/web3/hub/Web3HubPage.tsx'].sort());
});

test('nothing pretends to mint: no random token id or hashed fake transaction', () => {
  const wallet = read('src/features/web3/multiChainWalletService.ts');
  const mint = wallet.slice(wallet.indexOf('mintTestnetNft'));
  assert.doesNotMatch(mint.slice(0, 2500), /Math\.random|sha256Hex/);
  const verify = read('src/features/web3/VerifyNftPage.tsx');
  assert.ok(verify.includes('readNft') && verify.includes('readMint'));
});

test('verify codes and on-chain records decode', () => {
  assert.deepEqual(parseVerifyCode(' Sepolia-12 '), { kind: 'token', chain: 'sepolia', id: '12' });
  assert.equal(parseVerifyCode(`preprod-${'a'.repeat(64)}`).tx, 'a'.repeat(64));
  for (const bad of ['', 'VNE-ABC', 'sepolia-', 'sepolia-1x', 'preprod-abc', 'polygon-1']) assert.equal(parseVerifyCode(bad), null, bad);
  const enc = encodeAbiParameters([{ type: 'string' }, { type: 'string' }, { type: 'uint8' }, { type: 'string' }, { type: 'uint256' }], ['passport', 'Hộ chiếu', 2, 'ab', 1766000000n]);
  assert.deepEqual(decodeCertificate(enc), { nftType: 'passport', title: 'Hộ chiếu', stage: 2, proof: 'ab', mintedAt: 1766000000 });
  assert.equal(decodeCertificate('0x'), null);
  assert.equal(recordProof('passport', 'A', 1, '0xAB'), recordProof('passport', 'A', 1, '0xab'));
  assert.notEqual(recordProof('passport', 'A', 1, '0xab'), recordProof('passport', 'A', 2, '0xab'));
  const royalty = encodeAbiParameters([{ type: 'address' }, { type: 'uint256' }], ['0x1a81221cf769d8c3398b168dc974d945ef9f0c26', 750n]);
  assert.equal(decodeRoyalty(royalty).pct, 7.5);
});

test('CID matches the value IPFS gives for the same bytes', () => {
  assert.equal(cidV1Raw(new TextEncoder().encode('hello world')), 'bafkreifzjut3te2nhyekklss27nh3k72ysco7y32koao5eei66wof36n5e');
});

test('metadata per standard and storage rules', () => {
  const d = { name: 'Vé', description: 'đ'.repeat(70), image: 'https://x.vn/a.png', traits: [{ k: 'Track', v: 'AI' }], supply: 5 };
  assert.deepEqual(checkDraft('erc721', d).map((c) => c.id).sort(), ['supply', 'web']);
  assert.ok(checkDraft('cip25', d).some((c) => c.id === 'chunk'));
  assert.ok(checkDraft('erc1155', { ...d, image: 'ipfs://x' }).every((c) => c.level === 'good'));
  assert.ok(chunk64(d.description).every((x) => utf8Len(x) <= 64));
  assert.equal(chunk64(d.description).join(''), d.description);
  assert.match(JSON.stringify(buildMetadata('cip25', d)), /"721"/);
  assert.ok(utf8Len(assetName('VNE '.repeat(30))) <= 32);
  assert.deepEqual(['data:application/json,{}', 'ipfs://a', 'https://ipfs.io/ipfs/QmX', 'ar://a', 'https://x.vn/1', ''].map(storageOf), ['onchain', 'ipfs', 'ipfs', 'arweave', 'web', 'unknown']);
  assert.ok(Object.values(SURVIVAL.onchain).every((v) => v === 'ok'));
  assert.equal(SURVIVAL.server.edit, 'changed');
});

test('Merkle diplomas verify, reject edits and leak grades without salt', () => {
  for (const n of [1, 2, 3, 7, 8]) {
    const list = Array.from({ length: n }, (_, i) => ({ id: `SV${i}`, name: `N${i}`, major: 'KTS', gpa: '3.10' }));
    const leaves = list.map((d, i) => diplomaLeaf(d, `s${i}`));
    const root = merkleRoot(leaves);
    list.forEach((d, i) => {
      const proof = merkleProof(leaves, i);
      assert.ok(verifyProof(leaves[i], proof, root), `${n}/${i}`);
      assert.ok(!verifyProof(diplomaLeaf({ ...d, gpa: '4.00' }, `s${i}`), proof, root));
    });
  }
  const d = { id: 'SV003', name: 'Lê Thu Cúc', major: 'Kinh tế số', gpa: '3.88' };
  assert.equal(guessGpa(diplomaLeaf(d, ''), d).gpa, '3.88');
  assert.equal(guessGpa(diplomaLeaf(d, 'random'), d).gpa, null);
});

test('credential verifier catches each kind of cheating', () => {
  const claims = [{ key: 'name', value: 'A', salt: '1' }, { key: 'degree', value: 'BSc', salt: '2' }];
  const ok = { signatureOk: true, issuer: '0xA', trusted: ['0xa'], disclosed: [claims[1]], digests: claims.map(claimDigest), revoked: false };
  assert.deepEqual(judgePresentation(ok), []);
  assert.deepEqual(judgePresentation({ ...ok, disclosed: [{ ...claims[1], value: 'PhD' }] }), ['claim']);
  assert.deepEqual(judgePresentation({ ...ok, issuer: '0xb' }), ['issuer']);
  assert.deepEqual(judgePresentation({ ...ok, revoked: true }), ['revoked']);
  assert.deepEqual(judgePresentation({ ...ok, signatureOk: false }), ['signature']);
});

test('chain scores and legal cases behave', () => {
  assert.ok(costScore(0.0001) > costScore(0.1) && costScore(0.1) > costScore(10));
  const s = { cost: 100, speed: 0, security: 50, ecosystem: 0 };
  assert.equal(weighted(s, { cost: 1, speed: 0, security: 1, ecosystem: 0 }), 75);
  assert.ok(Number.isFinite(weighted(s, { cost: 0, speed: 0, security: 0, ecosystem: 0 })));
  assert.equal(HUB_CHAINS.length, 8);
  for (const c of LEGAL_CASES) assert.equal(classifyAsset(c.facts), c.answer, c.title.en);
  for (const p of NFT_PRESETS) assert.match(p.contract, /^0x[0-9a-fA-F]{40}$/);
});

const hex = (b) => Buffer.from(b).toString('hex');
const ADDR = Uint8Array.from([0x00, ...Array(28).fill(7), ...Array(28).fill(9)]);
const utxo = (n, lovelace) => hex(encode([[Uint8Array.from(Array(32).fill(n)), n], [ADDR, lovelace]]));

test('Cardano mint transaction balances and carries the metadata', () => {
  const utxos = [utxo(1, 2_000_000n), utxo(2, 5_000_000n)].map(parseUtxo);
  assert.equal(utxos[1].lovelace, 5_000_000n);
  const args = { utxos, change: ADDR, assetName: 'VNEpassportabc', fields: { name: 'Hộ chiếu', sha256: 'ab'.repeat(32) }, nowSec: 1766371200 };
  const plan = buildMint(args);
  assert.match(plan.txHash, /^[0-9a-f]{64}$/);
  assert.equal(buildMint(args).txHash, plan.txHash);
  // Bộ mã này đã đối chiếu với thư viện chính thức cardano-serialization-lib 17.0.0
  assert.equal(plan.txHash, '16c6a10963ea1f6b799bd27eb4e631f40af93be33d5c9abe1c96cce087f93e32');
  const body = decode(Uint8Array.from(Buffer.from(plan.unsigned, 'hex'))).items[0];
  const get = (k) => body.items[body.items.findIndex((x, i) => i % 2 === 0 && x.int === BigInt(k)) + 1];
  const coin = (o) => { const v = o.kind === 'map' ? o.items[3] : o.items[1]; return v.kind === 'uint' ? v.int : v.items[0].int; };
  const outs = get(1).items.map(coin);
  const used = (get(0).kind === 'tag' ? get(0).items[0] : get(0)).items.length;
  const spent = used === 1 ? 5_000_000n : 7_000_000n;
  assert.equal(outs.reduce((a, b) => a + b, 0n) + get(2).int, spent);
  assert.throws(() => buildMint({ ...args, utxos: [parseUtxo(utxo(1, 1_500_000n))] }), /NO_ADA/);
});

test('PHP helpers read mint receipts and Koios transactions', { skip: !hasPhp }, () => {
  const zero = `0x${'0'.repeat(64)}`;
  const topic = '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef';
  const log = (from) => ({ address: '0xABCDEF0000000000000000000000000000000001', topics: [topic, from, `0x${'0'.repeat(24)}${'1'.repeat(40)}`, `0x${'0'.repeat(63)}c`] });
  const out = php(`
$j = static fn($s) => json_decode($s, true);
echo json_encode([
  'mint' => vneNftFindMint($j('${JSON.stringify({ logs: [log(zero)] })}')),
  'transfer' => vneNftFindMint($j('${JSON.stringify({ logs: [log(`0x${'0'.repeat(24)}${'2'.repeat(40)}`)] })}')),
  'word' => vneDecToWord('10000'),
  'bad' => vneDecToWord('12x'),
  'ada' => vneNftParseAda($j('${JSON.stringify({ assets_minted: [{ policy_id: 'p', asset_name: 'n', fingerprint: 'asset1x', quantity: '1' }], metadata: { 721: { p: { n: { name: 'A' } } } }, tx_timestamp: 5, fee: '200000' })}')),
  'burn' => vneNftParseAda($j('{"assets_minted":[{"policy_id":"p","quantity":"-1"}]}')),
]);`);
  assert.equal(out.mint.tokenId, '12');
  assert.equal(out.mint.to, `0x${'1'.repeat(40)}`);
  assert.equal(out.transfer, null);
  assert.equal(BigInt(`0x${out.word}`), 10000n);
  assert.equal(out.bad, null);
  assert.equal(out.ada.state, 'minted');
  assert.equal(out.ada.metadata.p.n.name, 'A');
  assert.equal(out.burn.state, 'not_mint');
});

test('NFT art is valid SVG and ignores hostile input', { skip: !hasPhp }, () => {
  const art = (q) => execFileSync('php', ['-r', `parse_str(${JSON.stringify(q)}, $_GET); include 'api/nft_art.php';`], { encoding: 'utf8' });
  const a = art('t=proof&s=3&h=0123456789abcdef');
  assert.match(a, /<svg[\s\S]+<\/svg>\s*$/);
  assert.equal(a, art('t=proof&s=3&h=0123456789abcdef'));
  assert.notEqual(a, art('t=proof&s=3&h=fedcba9876543210'));
  assert.match(art('t=book&s=1&h=63346db5a48664ec'), /BOOK EDITION/);
  assert.doesNotMatch(art('t=<script>&s=9&h=<script>'), /<script/);
});
