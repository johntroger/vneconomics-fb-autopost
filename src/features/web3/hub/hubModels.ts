/**
 * Lõi thuần của Web3 Hub (/web3-hub/): dấu vân tay hồ sơ, CID IPFS, metadata theo chuẩn, cây Merkle văn bằng,
 * chứng chỉ xác minh được, phân loại tài sản số, chấm điểm chuỗi. Không gọi mạng, không đụng DOM.
 */
import { bytesToHex, concat, decodeAbiParameters, hexToBytes, hexToString, sha256, stringToBytes, type Hex } from 'viem';

export type NftType = 'passport' | 'certificate' | 'proof';
export const NFT_TYPES: NftType[] = ['passport', 'certificate', 'proof'];
export type MintChain = 'sepolia' | 'base' | 'preprod';

const strip = (h: string): string => (h.startsWith('0x') ? h.slice(2) : h);
export const utf8Len = (s: string): number => stringToBytes(s).length;
export const sha = (s: string): string => strip(sha256(stringToBytes(s)));

/* ─────────────── Hồ sơ NFT của trang ─────────────── */

/** Dấu vân tay của hộ chiếu/chứng nhận: ai cũng tính lại được từ dữ liệu ghi trên chuỗi. */
export const recordProof = (type: NftType, title: string, stage: number, owner: string): string => sha(`vne-nft|${type}|${title}|${stage}|${owner.toLowerCase()}`);

export const artPath = (type: string, stage: number, proof: string): string => `/api/nft_art.php?t=${type}&s=${stage}&h=${proof.slice(0, 16)}`;
export const metadataUrl = (type: NftType, stage: number, proof: string): string => `https://vneconomics.com/api/nft_metadata.php?t=${type}&s=${stage}&h=${proof}`;

export type VerifyRef = { kind: 'token'; chain: 'sepolia' | 'base'; id: string } | { kind: 'tx'; chain: 'preprod'; tx: string };
/** Mã tra cứu công khai: sepolia-12, base-7, preprod-<txhash>. */
export function parseVerifyCode(code: string): VerifyRef | null {
  const c = code.trim().toLowerCase();
  const evm = c.match(/^(sepolia|base)-(\d{1,20})$/);
  if (evm) return { kind: 'token', chain: evm[1] as 'sepolia' | 'base', id: evm[2] };
  const ada = c.match(/^preprod-([0-9a-f]{64})$/);
  return ada ? { kind: 'tx', chain: 'preprod', tx: ada[1] } : null;
}

export interface CertRecord {
  nftType: string;
  title: string;
  stage: number;
  proof: string;
  mintedAt: number;
}
/** Giải mã kết quả certificates(uint256) của hợp đồng VNECertificateNFT. */
export function decodeCertificate(hex: string | null | undefined): CertRecord | null {
  if (!hex || hex.length < 66) return null;
  try {
    const [nftType, title, stage, proof, at] = decodeAbiParameters([{ type: 'string' }, { type: 'string' }, { type: 'uint8' }, { type: 'string' }, { type: 'uint256' }], hex as Hex);
    return { nftType, title, stage, proof, mintedAt: Number(at) };
  } catch {
    return null;
  }
}
export function decodeStringResult(hex: string | null | undefined): string | null {
  if (!hex || hex === '0x') return null;
  try {
    return decodeAbiParameters([{ type: 'string' }], hex as Hex)[0];
  } catch {
    try {
      return hexToString(hex as Hex).replace(/\0/g, '') || null; // vài hợp đồng cũ trả bytes32
    } catch {
      return null;
    }
  }
}
export const decodeAddressResult = (hex: string | null | undefined): string | null => (hex && hex.length === 66 ? `0x${hex.slice(-40)}` : null);
export const decodeBoolResult = (hex: string | null | undefined): boolean | null => (hex && hex.length === 66 ? BigInt(hex) === 1n : null);
/** royaltyInfo(tokenId, 10000): trả về phần trăm. */
export function decodeRoyalty(hex: string | null | undefined): { to: string; pct: number } | null {
  if (!hex || hex.length < 130) return null;
  const amount = BigInt(`0x${hex.slice(66, 130)}`);
  return amount > 10000n ? null : { to: `0x${hex.slice(26, 66)}`, pct: Number(amount) / 100 };
}

/* ─────────────── Lưu trữ metadata ─────────────── */

export type StorageKind = 'onchain' | 'ipfs' | 'arweave' | 'web' | 'unknown';
export function storageOf(uri: string | null | undefined): StorageKind {
  const u = (uri || '').trim().toLowerCase();
  if (u.startsWith('data:')) return 'onchain';
  if (u.startsWith('ipfs:') || /\/ipfs\/(qm|baf)/.test(u) || /^https?:\/\/baf[a-z2-7]+\.ipfs\./.test(u)) return 'ipfs';
  if (u.startsWith('ar:') || /^https?:\/\/([a-z0-9-]+\.)?arweave\.net\//.test(u)) return 'arweave';
  return /^https?:/.test(u) ? 'web' : 'unknown';
}

/** Đọc JSON trong data URI (Nouns, Loot...). */
export function parseDataJson(uri: string): Record<string, unknown> | null {
  const m = uri.match(/^data:application\/json([^,]*),([\s\S]*)$/i);
  if (!m) return null;
  try {
    const text = /;base64/i.test(m[1]) ? new TextDecoder().decode(Uint8Array.from(atob(m[2]), (c) => c.charCodeAt(0))) : (() => { try { return decodeURIComponent(m[2]); } catch { return m[2]; } })();
    const j = JSON.parse(text) as unknown;
    return j && typeof j === 'object' && !Array.isArray(j) ? (j as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

const B32 = 'abcdefghijklmnopqrstuvwxyz234567';
export function base32(bytes: Uint8Array): string {
  let bits = 0;
  let val = 0;
  let out = '';
  for (const b of bytes) {
    val = (val << 8) | b;
    bits += 8;
    while (bits >= 5) {
      out += B32[(val >>> (bits - 5)) & 31];
      bits -= 5;
    }
    val &= (1 << bits) - 1;
  }
  return bits ? out + B32[(val << (5 - bits)) & 31] : out;
}
/** CIDv1 (raw, sha2-256) của một khối dữ liệu nhỏ, đúng như `ipfs add --cid-version=1`. */
export function cidV1Raw(data: Uint8Array): string {
  const digest = hexToBytes(sha256(bytesToHex(data)));
  const out = new Uint8Array(4 + digest.length);
  out.set([0x01, 0x55, 0x12, 0x20]);
  out.set(digest, 4);
  return `b${base32(out)}`;
}

export type StorageChoice = 'server' | 'ipfs_free' | 'ipfs_pinned' | 'arweave' | 'onchain';
export type StorageEvent = 'edit' | 'company' | 'pin' | 'domain' | 'years';
export type Survival = 'ok' | 'changed' | 'lost' | 'risk';
/** Chuyện gì xảy ra với ảnh và metadata khi có biến cố. */
export const SURVIVAL: Record<StorageChoice, Record<StorageEvent, Survival>> = {
  server: { edit: 'changed', company: 'lost', pin: 'ok', domain: 'changed', years: 'risk' },
  ipfs_free: { edit: 'ok', company: 'lost', pin: 'lost', domain: 'ok', years: 'lost' },
  ipfs_pinned: { edit: 'ok', company: 'risk', pin: 'lost', domain: 'ok', years: 'risk' },
  arweave: { edit: 'ok', company: 'ok', pin: 'ok', domain: 'ok', years: 'ok' },
  onchain: { edit: 'ok', company: 'ok', pin: 'ok', domain: 'ok', years: 'ok' },
};

/* ─────────────── Metadata theo chuẩn ─────────────── */

export type StdId = 'erc721' | 'erc1155' | 'cip25' | 'cip68' | 'core';
export interface Draft {
  name: string;
  description: string;
  image: string;
  traits: { k: string; v: string }[];
  supply: number;
}
/** Cắt chuỗi thành các đoạn tối đa 64 byte UTF-8, không xẻ đôi ký tự (giới hạn metadata của sổ cái Cardano). */
export function chunk64(s: string): string[] {
  const out: string[] = [];
  let cur = '';
  for (const ch of s) {
    if (utf8Len(cur + ch) > 64) {
      out.push(cur);
      cur = ch;
    } else cur += ch;
  }
  if (cur || !out.length) out.push(cur);
  return out;
}
const adaText = (s: string): string | string[] => (utf8Len(s) > 64 ? chunk64(s) : s);

export function buildMetadata(std: StdId, d: Draft): Record<string, unknown> {
  const traits = d.traits.filter((t) => t.k.trim() && t.v.trim());
  const attributes = traits.map((t) => ({ trait_type: t.k, value: t.v }));
  if (std === 'erc1155') return { name: d.name, description: d.description, image: d.image, decimals: 0, properties: Object.fromEntries(traits.map((t) => [t.k, t.v])) };
  if (std === 'cip25') {
    return { 721: { '<policy_id>': { [assetName(d.name)]: { name: adaText(d.name), image: adaText(d.image), mediaType: 'image/png', description: adaText(d.description), ...Object.fromEntries(traits.map((t) => [t.k, adaText(t.v)])) } } } };
  }
  if (std === 'cip68') {
    return { reference_token: `(100) ${assetName(d.name)}`, user_token: `(222) ${assetName(d.name)}`, datum: { metadata: { name: d.name, image: d.image, description: d.description, ...Object.fromEntries(traits.map((t) => [t.k, t.v])) }, version: 1, extra: [] } };
  }
  return { name: d.name, description: d.description, image: d.image, attributes, ...(std === 'core' ? { properties: { files: [{ uri: d.image, type: 'image/png' }], category: 'image' } } : {}) };
}
/** Tên token trên Cardano tối đa 32 byte: bỏ dấu, bỏ khoảng trắng. */
export const assetName = (s: string): string =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/[^A-Za-z0-9]/g, '').slice(0, 32) || 'VNE';

export interface Check {
  id: 'name' | 'image' | 'web' | 'chunk' | 'supply' | 'ok';
  level: 'bad' | 'warn' | 'good';
}
export function checkDraft(std: StdId, d: Draft): Check[] {
  const out: Check[] = [];
  if (!d.name.trim()) out.push({ id: 'name', level: 'bad' });
  const st = storageOf(d.image);
  if (st === 'unknown') out.push({ id: 'image', level: 'bad' });
  if (st === 'web') out.push({ id: 'web', level: 'warn' });
  if (std === 'cip25' && [d.name, d.description, d.image].some((x) => utf8Len(x) > 64)) out.push({ id: 'chunk', level: 'warn' });
  if (d.supply > 1 && (std === 'erc721' || std === 'core')) out.push({ id: 'supply', level: 'warn' });
  return out.length ? out : [{ id: 'ok', level: 'good' }];
}

/* ─────────────── Cây Merkle cho văn bằng ─────────────── */

export interface Diploma {
  id: string;
  name: string;
  major: string;
  gpa: string;
}
export const canonicalDiploma = (d: Diploma): string => [d.id, d.name, d.major, d.gpa].map((x) => x.trim().normalize('NFC')).join('|');
export const diplomaLeaf = (d: Diploma, salt: string): string => sha(salt ? `${canonicalDiploma(d)}|${salt}` : canonicalDiploma(d));
const pair = (a: string, b: string): string => {
  const [x, y] = a <= b ? [a, b] : [b, a];
  return strip(sha256(concat([`0x01${x}`, `0x${y}`])));
};
export function merkleLevels(leaves: string[]): string[][] {
  if (!leaves.length) return [[]];
  const levels = [leaves];
  while (levels[levels.length - 1].length > 1) {
    const cur = levels[levels.length - 1];
    const next: string[] = [];
    for (let i = 0; i < cur.length; i += 2) next.push(i + 1 < cur.length ? pair(cur[i], cur[i + 1]) : cur[i]);
    levels.push(next);
  }
  return levels;
}
export const merkleRoot = (leaves: string[]): string => merkleLevels(leaves).slice(-1)[0]?.[0] ?? '';
export function merkleProof(leaves: string[], index: number): string[] {
  const out: string[] = [];
  let i = index;
  for (const level of merkleLevels(leaves).slice(0, -1)) {
    const sib = i ^ 1;
    if (sib < level.length) out.push(level[sib]);
    i >>= 1;
  }
  return out;
}
export const verifyProof = (leaf: string, proof: string[], root: string): boolean => proof.reduce((h, p) => pair(h, p), leaf) === root;

/** Kẻ tò mò biết mọi thứ trừ điểm: thử hết 0,00 đến 4,00. Có muối thì không dò được. */
export function guessGpa(target: string, d: Diploma): { gpa: string | null; tries: number } {
  for (let i = 0; i <= 400; i++) {
    const gpa = (i / 100).toFixed(2);
    if (diplomaLeaf({ ...d, gpa }, '') === target) return { gpa, tries: i + 1 };
  }
  return { gpa: null, tries: 401 };
}

/* ─────────────── Chứng chỉ xác minh được, tiết lộ chọn lọc ─────────────── */

export interface Claim {
  key: string;
  value: string;
  salt: string;
}
export const claimDigest = (c: Claim): string => sha(JSON.stringify([c.salt, c.key, c.value]));
export interface Credential {
  issuer: string;
  issuerName: string;
  validFrom: string;
  statusIndex: number;
  digests: string[];
}
export const credentialMessage = (c: Credential): string =>
  JSON.stringify({ issuer: c.issuer.toLowerCase(), issuerName: c.issuerName, validFrom: c.validFrom, statusIndex: c.statusIndex, digests: [...c.digests].sort() });

export type VcFailure = 'signature' | 'issuer' | 'claim' | 'revoked';
export function judgePresentation(p: { signatureOk: boolean; issuer: string; trusted: string[]; disclosed: Claim[]; digests: string[]; revoked: boolean }): VcFailure[] {
  const out: VcFailure[] = [];
  if (!p.signatureOk) out.push('signature');
  if (!p.trusted.some((t) => t.toLowerCase() === p.issuer.toLowerCase())) out.push('issuer');
  if (p.disclosed.some((c) => !p.digests.includes(claimDigest(c)))) out.push('claim');
  if (p.revoked) out.push('revoked');
  return out;
}

/* ─────────────── Chọn blockchain ─────────────── */

export type Criterion = 'cost' | 'speed' | 'security' | 'ecosystem';
export const clamp = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v));
/** Điểm 0..100 theo thang log: rẻ hơn, nhanh hơn, TVL cao hơn thì cao điểm hơn. */
export const costScore = (usd: number): number => clamp(100 - ((Math.log10(Math.max(usd, 1e-5)) + 3) / 4.5) * 100, 0, 100);
export const speedScore = (sec: number): number => clamp(100 - (Math.log10(Math.max(sec, 0.1)) + 1) * 20, 0, 100);
export const tvlScore = (usd: number): number => clamp(((Math.log10(Math.max(usd, 1)) - 7) / 4) * 100, 0, 100);
export function weighted(scores: Record<Criterion, number>, w: Record<Criterion, number>): number {
  const sum = w.cost + w.speed + w.security + w.ecosystem;
  if (!sum) return 0;
  return (scores.cost * w.cost + scores.speed * w.speed + scores.security * w.security + scores.ecosystem * w.ecosystem) / sum;
}

/* ─────────────── Phân loại theo Luật 71/2025/QH15, Điều 46 và 47 ─────────────── */

export type LegalClass = 'excluded' | 'crypto' | 'virtual' | 'other' | 'none';
export interface LegalFacts {
  digital: boolean;
  financial: boolean;
  crypto: boolean;
  exchange: boolean;
}
export function classifyAsset(f: LegalFacts): LegalClass {
  if (!f.digital) return 'none';
  if (f.financial) return 'excluded';
  if (f.crypto) return 'crypto';
  return f.exchange ? 'virtual' : 'other';
}
