/**
 * Toán và luật thuần của trang Testnet Swap (/mo-phong/testnet-swap/): mã trong số lẻ, số tiền phải gửi,
 * EIP-1559, xác suất địa chỉ giả, giải mã calldata, hoán đổi HTLC. Không gọi mạng, không đụng DOM.
 * Phần mã và gói đổi phải khớp api/core/testnet_chain.php.
 */
import { decodeFunctionData, getAddress, isAddress, keccak256, parseAbi, sha256, stringToBytes, type Hex } from 'viem';

export type ChainId = 'base' | 'sepolia' | 'arbitrum' | 'amoy' | 'bnb' | 'preprod';

export interface ChainMeta {
  id: ChainId;
  name: string;
  chainId: number;
  symbol: string;
  decimals: number;
  /** Số xác nhận máy chủ chờ trước khi cộng điểm. */
  need: number;
  color: string;
  txUrl: string;
  addressUrl: string;
  rpcUrl?: string;
}

export const CHAINS: ChainMeta[] = [
  { id: 'base', name: 'Base Sepolia', chainId: 84532, symbol: 'ETH', decimals: 18, need: 5, color: '#0052FF', txUrl: 'https://sepolia.basescan.org/tx/', addressUrl: 'https://sepolia.basescan.org/address/', rpcUrl: 'https://sepolia.base.org' },
  { id: 'sepolia', name: 'Ethereum Sepolia', chainId: 11155111, symbol: 'ETH', decimals: 18, need: 3, color: '#627EEA', txUrl: 'https://sepolia.etherscan.io/tx/', addressUrl: 'https://sepolia.etherscan.io/address/', rpcUrl: 'https://ethereum-sepolia-rpc.publicnode.com' },
  { id: 'arbitrum', name: 'Arbitrum Sepolia', chainId: 421614, symbol: 'ETH', decimals: 18, need: 10, color: '#12AAFF', txUrl: 'https://sepolia.arbiscan.io/tx/', addressUrl: 'https://sepolia.arbiscan.io/address/', rpcUrl: 'https://sepolia-rollup.arbitrum.io/rpc' },
  { id: 'amoy', name: 'Polygon Amoy', chainId: 80002, symbol: 'POL', decimals: 18, need: 5, color: '#8247E5', txUrl: 'https://amoy.polygonscan.com/tx/', addressUrl: 'https://amoy.polygonscan.com/address/', rpcUrl: 'https://polygon-amoy.drpc.org' },
  { id: 'bnb', name: 'BNB Smart Chain Testnet', chainId: 97, symbol: 'tBNB', decimals: 18, need: 5, color: '#B7860B', txUrl: 'https://testnet.bscscan.com/tx/', addressUrl: 'https://testnet.bscscan.com/address/', rpcUrl: 'https://bsc-testnet-rpc.publicnode.com' },
  { id: 'preprod', name: 'Cardano Preprod', chainId: 0, symbol: 'tADA', decimals: 6, need: 3, color: '#0033AD', txUrl: 'https://preprod.cardanoscan.io/transaction/', addressUrl: 'https://preprod.cardanoscan.io/address/' },
];
export const chainById = (id: ChainId): ChainMeta => CHAINS.find((c) => c.id === id) as ChainMeta;
export const chainByHexId = (hex: string): ChainMeta | undefined => {
  const n = Number(hex);
  return n ? CHAINS.find((c) => c.chainId === n) : undefined;
};

/* ─────────────── Gói đổi và mã trong số lẻ ─────────────── */

export interface Pack {
  id: 'basic' | 'plus';
  evm: bigint;
  ada: bigint;
  vne: number;
}
export const PACKS: Pack[] = [
  { id: 'basic', evm: 1_000_000_000_000_000n, ada: 5_000_000n, vne: 50 },
  { id: 'plus', evm: 5_000_000_000_000_000n, ada: 25_000_000n, vne: 250 },
];
export const DAILY_CAP = 500;
/** 1 đơn vị mã = 10^6 wei: chữ số thập phân thứ 12 của ETH. */
export const CODE_WEI = 1_000_000n;

/** Mã 6 chữ số của một tài khoản, suy ra từ định danh nên không cần lưu. */
export function swapCode(uid: string): number {
  const h = sha256(stringToBytes(`vne-testnet-swap|${uid}`)).slice(2, 14);
  return 100000 + (parseInt(h, 16) % 900000);
}

export const amountFor = (chain: ChainId, pack: Pack, code: number): bigint =>
  chain === 'preprod' ? pack.ada + BigInt(code) : pack.evm + BigInt(code) * CODE_WEI;

/** Số thập phân chính xác, luôn dùng dấu chấm (để dán vào ví). */
export function toDecimal(v: bigint, decimals: number): string {
  const neg = v < 0n;
  const s = (neg ? -v : v).toString().padStart(decimals + 1, '0');
  const frac = s.slice(s.length - decimals).replace(/0+$/, '');
  return `${neg ? '-' : ''}${s.slice(0, s.length - decimals)}${frac ? `.${frac}` : ''}`;
}

/** Số tiền phải gửi, luôn đủ 12 (EVM) hoặc 6 (ADA) chữ số lẻ để 6 số cuối đúng là mã. */
export function amountString(chain: ChainId, amount: bigint): string {
  const c = chainById(chain);
  const [a, f = ''] = toDecimal(amount, c.decimals).split('.');
  return `${a}.${f.padEnd(chain === 'preprod' ? 6 : 12, '0')}`;
}

export const hexToBig = (h: string | null | undefined): bigint => {
  try {
    return h ? BigInt(h) : 0n;
  } catch {
    return 0n;
  }
};
export const gweiOf = (h: string | null | undefined): number => Number(hexToBig(h)) / 1e9;

export function validTx(chain: ChainId, raw: string): boolean {
  const t = raw.trim().toLowerCase();
  return chain === 'preprod' ? /^[0-9a-f]{64}$/.test(t) : /^0x[0-9a-f]{64}$/.test(t);
}

/** Tách txHash ra khỏi đường dẫn trình duyệt khối nếu người dùng dán cả link. */
export function cleanTx(chain: ChainId, raw: string): string {
  const m = raw.trim().toLowerCase().match(chain === 'preprod' ? /(?:^|[^0-9a-fx])([0-9a-f]{64})(?![0-9a-f])/ : /(0x[0-9a-f]{64})(?![0-9a-f])/);
  return m ? m[1] : raw.trim().toLowerCase();
}

export type TxState = 'rpc_error' | 'not_found' | 'pending' | 'reverted' | 'wrong_recipient' | 'low_amount' | 'wrong_code' | 'confirming' | 'confirmed';
export const FINAL_BAD: TxState[] = ['reverted', 'wrong_recipient', 'low_amount', 'wrong_code'];

/* ─────────────── EIP-1559 ─────────────── */

/** Phí cơ sở của khối kế tiếp: khối đầy 100% tăng 12,5%, khối rỗng giảm 12,5%, đầy 50% giữ nguyên. */
export const nextBaseFee = (base: number, fullness: number): number => Math.max(0.000001, base * (1 + ((Math.min(1, Math.max(0, fullness)) - 0.5) / 0.5) / 8));

export function baseFeePath(start: number, fullness: number, blocks: number): number[] {
  const out = [start];
  for (let i = 0; i < blocks; i++) out.push(nextBaseFee(out[i], fullness));
  return out;
}

export interface FeeOutcome {
  included: boolean;
  /** Giá thực trả mỗi gas (gwei). */
  paid: number;
  tip: number;
  burned: number;
  refund: number;
}
export function feeOutcome(baseFee: number, maxFee: number, maxTip: number): FeeOutcome {
  if (maxFee < baseFee) return { included: false, paid: 0, tip: 0, burned: 0, refund: 0 };
  const tip = Math.min(maxTip, maxFee - baseFee);
  return { included: true, paid: baseFee + tip, tip, burned: baseFee, refund: maxFee - baseFee - tip };
}

/* ─────────────── Địa chỉ ─────────────── */

/** Các bước từ khóa công khai (65 byte, đầu 04) ra địa chỉ EVM. */
export function addressSteps(publicKey: Hex): { body: string; hash: string; lower: string; checksum: string } {
  const body = `0x${publicKey.slice(4)}` as Hex;
  const hash = keccak256(body);
  const lower = `0x${hash.slice(-40)}`;
  return { body, hash, lower, checksum: getAddress(lower) };
}

export type AddressCheck = 'ok' | 'no_checksum' | 'bad_checksum' | 'bad_length' | 'bad_char' | 'cardano_test' | 'cardano_main';
export function checkAddress(raw: string): AddressCheck {
  const a = raw.trim();
  if (/^addr_test1[02-9ac-hj-np-z]{50,}$/.test(a)) return 'cardano_test';
  if (/^addr1[02-9ac-hj-np-z]{50,}$/.test(a)) return 'cardano_main';
  if (!/^0x/i.test(a) || a.length !== 42) return 'bad_length';
  if (!/^0x[0-9a-fA-F]{40}$/.test(a)) return 'bad_char';
  const h = a.slice(2);
  if (h === h.toLowerCase() || h === h.toUpperCase()) return 'no_checksum';
  return isAddress(a, { strict: true }) ? 'ok' : 'bad_checksum';
}

/** Số lần thử trung bình để tạo địa chỉ trùng n ký tự hex đã chọn. */
export const lookalikeTries = (chars: number): number => 16 ** chars;

/* ─────────────── Giải mã calldata ─────────────── */

const ABI = parseAbi([
  'function transfer(address to, uint256 amount)',
  'function transferFrom(address from, address to, uint256 amount)',
  'function approve(address spender, uint256 amount)',
  'function increaseAllowance(address spender, uint256 addedValue)',
  'function setApprovalForAll(address operator, bool approved)',
  'function permit(address owner, address spender, uint256 value, uint256 deadline, uint8 v, bytes32 r, bytes32 s)',
]);
export const MAX_UINT = 2n ** 256n - 1n;

export type CallRisk = 'none' | 'send' | 'limited' | 'unlimited' | 'all_nft' | 'revoke' | 'unknown';
export interface DecodedCall {
  fn: string;
  args: { name: string; value: string }[];
  risk: CallRisk;
}

export function decodeCall(data: string): DecodedCall {
  const d = data.trim();
  if (d === '' || d === '0x') return { fn: '', args: [], risk: 'none' };
  try {
    const r = decodeFunctionData({ abi: ABI, data: d as Hex });
    const item = ABI.find((x) => x.name === r.functionName);
    const raw = (r.args ?? []) as readonly unknown[];
    const args = raw.map((v, i) => ({ name: item?.inputs[i]?.name ?? String(i), value: String(v) }));
    const amount = raw.find((v): v is bigint => typeof v === 'bigint');
    let risk: CallRisk = 'send';
    if (r.functionName === 'setApprovalForAll') risk = raw[1] === true ? 'all_nft' : 'revoke';
    else if (r.functionName === 'approve' || r.functionName === 'increaseAllowance' || r.functionName === 'permit') {
      risk = amount === 0n && r.functionName !== 'increaseAllowance' ? 'revoke' : (amount ?? 0n) >= 2n ** 200n ? 'unlimited' : 'limited';
    }
    return { fn: r.functionName, args, risk };
  } catch {
    return { fn: d.slice(0, 10), args: [], risk: 'unknown' };
  }
}

/* ─────────────── Hoán đổi nguyên tử bằng HTLC ─────────────── */

/**
 * An giữ ETH ở chuỗi A và biết bí mật; Bình giữ tADA ở chuỗi B.
 * An khóa ETH tới giờ tA, Bình khóa tADA tới giờ tB. An lấy tADA lúc `reveal` (lộ bí mật), Bình cần `react` giờ để lấy ETH.
 */
export interface HtlcInput {
  tA: number;
  tB: number;
  /** Giờ An lấy tADA; null là An bỏ đi. */
  reveal: number | null;
  react: number;
  /** Bình không khóa tADA. */
  bobLocks: boolean;
}
export type HtlcResult = 'swapped' | 'refunded' | 'alice_wins_both' | 'only_alice_locked';
export function runHtlc(i: HtlcInput): { result: HtlcResult; safe: boolean; claimAt: number | null } {
  // An toàn khi thời gian từ lúc khóa B hết hạn đến lúc khóa A hết hạn đủ cho Bình phản ứng
  const safe = i.tA - i.tB >= i.react;
  if (!i.bobLocks) return { result: 'only_alice_locked', safe, claimAt: null };
  if (i.reveal === null || i.reveal >= i.tB) return { result: 'refunded', safe, claimAt: null };
  const claimAt = i.reveal + i.react;
  return { result: claimAt <= i.tA ? 'swapped' : 'alice_wins_both', safe, claimAt };
}
