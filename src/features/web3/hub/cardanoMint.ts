/**
 * Dựng giao dịch đúc NFT CIP-25 trên Cardano Preprod ngay trong trình duyệt, không cần thư viện nặng.
 * Chính sách đúc: chữ ký của khóa trả tiền + hạn chót, nên sau hạn không ai đúc thêm được bản nào.
 * Ví (CIP-30) ký và gửi. Phần dựng là hàm thuần; tests/web3_hub.test.mjs kiểm.
 */
import { blake2b } from '@noble/hashes/blake2b';
import { bytesToHex, hexToBytes } from '@noble/hashes/utils';
import { chunk64, utf8Len } from './hubModels.ts';

/* ─────────────── CBOR tối giản ─────────────── */

export type Cbor = number | bigint | string | Uint8Array | Cbor[] | Map<Cbor, Cbor> | Raw | boolean | null;
/** Đoạn CBOR có sẵn, chép nguyên văn. */
export class Raw {
  bytes: Uint8Array;
  constructor(bytes: Uint8Array) {
    this.bytes = bytes;
  }
}
const join = (parts: Uint8Array[]): Uint8Array => {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let o = 0;
  for (const p of parts) {
    out.set(p, o);
    o += p.length;
  }
  return out;
};
function head(major: number, n: bigint): Uint8Array {
  const m = major << 5;
  if (n < 24n) return Uint8Array.of(m | Number(n));
  const size = n < 0x100n ? 1 : n < 0x10000n ? 2 : n < 0x100000000n ? 4 : 8;
  const out = new Uint8Array(1 + size);
  out[0] = m | (size === 1 ? 24 : size === 2 ? 25 : size === 4 ? 26 : 27);
  for (let i = 0; i < size; i++) out[size - i] = Number((n >> BigInt(8 * i)) & 0xffn);
  return out;
}
export function encode(v: Cbor): Uint8Array {
  if (v instanceof Raw) return v.bytes;
  if (typeof v === 'boolean') return Uint8Array.of(v ? 0xf5 : 0xf4);
  if (v === null) return Uint8Array.of(0xf6);
  if (typeof v === 'number' || typeof v === 'bigint') {
    const n = BigInt(v);
    return n >= 0n ? head(0, n) : head(1, -n - 1n);
  }
  if (typeof v === 'string') {
    const b = new TextEncoder().encode(v);
    return join([head(3, BigInt(b.length)), b]);
  }
  if (v instanceof Uint8Array) return join([head(2, BigInt(v.length)), v]);
  if (Array.isArray(v)) return join([head(4, BigInt(v.length)), ...v.map(encode)]);
  return join([head(5, BigInt(v.size)), ...[...v].flatMap(([k, x]) => [encode(k), encode(x)])]);
}

export interface Node {
  kind: 'uint' | 'nint' | 'bytes' | 'text' | 'array' | 'map' | 'tag' | 'simple';
  start: number;
  end: number;
  int?: bigint;
  bytes?: Uint8Array;
  items?: Node[];
}
/** Đọc CBOR thành cây nút có vị trí, đủ để lấy UTxO và chữ ký do ví trả về. */
export function decode(buf: Uint8Array, at = 0): Node {
  const first = buf[at];
  if (first === undefined) throw new Error('CBOR ngắn hơn dự kiến');
  const major = first >> 5;
  const low = first & 31;
  let o = at + 1;
  let n = 0n;
  const indef = low === 31;
  if (low < 24) n = BigInt(low);
  else if (low <= 27) {
    const size = 1 << (low - 24);
    if (o + size > buf.length) throw new Error('CBOR ngắn hơn dự kiến');
    for (let i = 0; i < size; i++) n = (n << 8n) | BigInt(buf[o++]);
  } else if (!indef) throw new Error('CBOR không hợp lệ');
  if (major === 0) return { kind: 'uint', start: at, end: o, int: n };
  if (major === 1) return { kind: 'nint', start: at, end: o, int: -n - 1n };
  if (major === 7) return { kind: 'simple', start: at, end: o, int: n };
  if (major === 2 || major === 3) {
    const kind = major === 2 ? 'bytes' : 'text';
    if (!indef) {
      const end = o + Number(n);
      if (end > buf.length) throw new Error('CBOR ngắn hơn dự kiến');
      return { kind, start: at, end, bytes: buf.slice(o, end) };
    }
    const parts: Uint8Array[] = [];
    while (buf[o] !== 0xff) {
      const p = decode(buf, o);
      parts.push(p.bytes ?? new Uint8Array());
      o = p.end;
    }
    return { kind, start: at, end: o + 1, bytes: join(parts) };
  }
  const items: Node[] = [];
  if (major === 6) {
    const inner = decode(buf, o);
    return { kind: 'tag', start: at, end: inner.end, int: n, items: [inner] };
  }
  const want = indef ? Infinity : Number(n) * (major === 5 ? 2 : 1);
  while (items.length < want) {
    if (indef && buf[o] === 0xff) {
      o++;
      break;
    }
    const x = decode(buf, o);
    items.push(x);
    o = x.end;
  }
  return { kind: major === 4 ? 'array' : 'map', start: at, end: o, items };
}
const untag = (n: Node | undefined): Node | undefined => (n?.kind === 'tag' ? untag(n.items?.[0]) : n);
const mapGet = (n: Node | undefined, key: bigint): Node | undefined => {
  const it = n?.kind === 'map' ? (n.items ?? []) : [];
  for (let i = 0; i < it.length; i += 2) if (it[i].kind === 'uint' && it[i].int === key) return it[i + 1];
  return undefined;
};

/* ─────────────── UTxO ─────────────── */

export interface Utxo {
  input: Uint8Array;
  ref: string;
  address: Uint8Array;
  lovelace: bigint;
  pureAda: boolean;
}
export function parseUtxo(hex: string): Utxo | null {
  try {
    const buf = hexToBytes(hex);
    const [inp, out] = decode(buf).items ?? [];
    const legacy = out.kind === 'array';
    const addr = legacy ? out.items?.[0] : mapGet(out, 0n);
    const val = legacy ? out.items?.[1] : mapGet(out, 1n);
    if (!addr?.bytes || !val) return null;
    const extra = legacy ? (out.items?.length ?? 0) > 2 : Boolean(mapGet(out, 2n) || mapGet(out, 3n));
    const coin = val.kind === 'uint' ? val.int : val.items?.[0]?.int;
    if (coin === undefined || !inp.items?.[0]?.bytes) return null;
    return { input: buf.slice(inp.start, inp.end), ref: `${bytesToHex(inp.items[0].bytes)}#${inp.items[1].int}`, address: addr.bytes, lovelace: coin, pureAda: val.kind === 'uint' && !extra };
  } catch {
    return null;
  }
}

/** Khóa trả tiền của địa chỉ (loại 0, 2, 4, 6: bằng khóa chứ không phải bằng script). */
export function paymentKeyHash(address: Uint8Array): Uint8Array | null {
  const type = address[0] >> 4;
  return address.length >= 29 && [0, 2, 4, 6].includes(type) ? address.slice(1, 29) : null;
}

/* ─────────────── Dựng giao dịch ─────────────── */

const FEE_A = 44n;
const FEE_B = 155381n;
const UTXO_BYTE = 4310n;
const POLICY_MINUTES = 60;
/** Preprod: số slot = giây Unix trừ mốc này (kỷ nguyên Shelley, 1 slot mỗi giây). */
const PREPROD_SLOT_ZERO = 1655683200;
export const preprodSlot = (unixSec: number): number => unixSec - PREPROD_SLOT_ZERO;

export interface MintPlan {
  unsigned: string;
  body: Uint8Array;
  aux: Uint8Array;
  script: Uint8Array;
  policyId: string;
  assetNameHex: string;
  fee: bigint;
  nftLovelace: bigint;
  txHash: string;
}
export type MintError = 'NO_ADA' | 'NO_KEY';

const meta = (v: string): Cbor => (utf8Len(v) > 64 ? chunk64(v) : v);

export function buildMint(params: { utxos: Utxo[]; change: Uint8Array; assetName: string; fields: Record<string, string>; nowSec: number }): MintPlan {
  const pool = params.utxos.filter((u) => u.pureAda && paymentKeyHash(u.address)).sort((a, b) => (a.lovelace > b.lovelace ? -1 : 1));
  if (!pool.length) throw new Error('NO_ADA' satisfies MintError);
  const picked: Utxo[] = [];
  let total = 0n;
  for (const u of pool) {
    picked.push(u);
    total += u.lovelace;
    if (total >= 5_000_000n || picked.length >= 10) break;
  }
  if (total < 3_500_000n) throw new Error('NO_ADA' satisfies MintError);
  picked.sort((a, b) => (a.ref < b.ref ? -1 : 1));

  // Dùng khóa của một đầu vào làm khóa chính sách: ví chắc chắn phải ký khóa này nên không cần xin thêm chữ ký
  const key = paymentKeyHash(picked[0].address);
  if (!key) throw new Error('NO_KEY' satisfies MintError);
  const deadline = preprodSlot(params.nowSec) + POLICY_MINUTES * 60;
  const script = encode([1, [[0, key], [5, deadline]]]);
  const policy = blake2b(join([Uint8Array.of(0), script]), { dkLen: 28 });
  const policyId = bytesToHex(policy);
  const name = new TextEncoder().encode(params.assetName).slice(0, 32);

  const fields = new Map<Cbor, Cbor>(Object.entries(params.fields).filter(([, v]) => v !== '').map(([k, v]) => [k, meta(v)]));
  const aux = encode(new Map<Cbor, Cbor>([[721, new Map<Cbor, Cbor>([[policyId, new Map<Cbor, Cbor>([[params.assetName.slice(0, 32), fields]])]])]]));
  const auxHash = blake2b(aux, { dkLen: 32 });

  const assets = new Map<Cbor, Cbor>([[policy, new Map<Cbor, Cbor>([[name, 1]])]]);
  const nftOut = (coin: bigint): Cbor => [params.change, [coin, assets]];
  const nftLovelace = (160n + BigInt(encode(nftOut(2_000_000n)).length)) * UTXO_BYTE;

  const bodyWith = (fee: bigint): Uint8Array =>
    encode(new Map<Cbor, Cbor>([
      [0, picked.map((u) => new Raw(u.input))],
      [1, [nftOut(nftLovelace), [params.change, total - nftLovelace - fee]]],
      [2, fee],
      [3, deadline],
      [7, auxHash],
      [9, assets],
    ]));
  const signers = new Set(picked.map((u) => bytesToHex(paymentKeyHash(u.address) as Uint8Array))).size;
  // Mỗi chữ ký chiếm khoảng 101 byte; cộng dư vài chục byte cho thẻ bọc của ví
  const size = bodyWith(300_000n).length + aux.length + script.length + signers * 101 + 40;
  const fee = FEE_A * BigInt(size) + FEE_B;
  const body = bodyWith(fee);
  const unsigned = encode([new Raw(body), new Map<Cbor, Cbor>([[1, [new Raw(script)]]]), true, new Raw(aux)]);
  return { unsigned: bytesToHex(unsigned), body, aux, script, policyId, assetNameHex: bytesToHex(name), fee, nftLovelace, txHash: bytesToHex(blake2b(body, { dkLen: 32 })) };
}

/** Ghép chữ ký ví trả về (bộ chứng thực CIP-30) vào giao dịch. */
export function assemble(plan: MintPlan, witnessHex: string): string {
  const buf = hexToBytes(witnessHex);
  const keys = untag(mapGet(decode(buf), 0n));
  if (!keys?.items?.length) throw new Error('NO_SIGNATURE');
  const vkeys = keys.items.map((n) => new Raw(buf.slice(n.start, n.end)));
  return bytesToHex(encode([new Raw(plan.body), new Map<Cbor, Cbor>([[0, vkeys], [1, [new Raw(plan.script)]]]), true, new Raw(plan.aux)]));
}
