/**
 * Lõi mô phỏng Blockchain cho sinh viên (/mo-phong/blockchain/).
 *
 * Ý tưởng trình bày dựa trên "Blockchain Demo" của Anders Brownworth
 * (github.com/anders94/blockchain-demo, MIT License). Mã ở đây viết lại
 * hoàn toàn bằng TypeScript, chạy trên trình duyệt, không cần server.
 */
import { sha256, stringToBytes } from 'viem';

export const GENESIS_PREV_HASH = '0'.repeat(64);
export const DEFAULT_DIFFICULTY = 3;
export const MIN_DIFFICULTY = 1;
export const MAX_DIFFICULTY = 5;
export const COINBASE_REWARD = 100;

/** SHA-256 của một chuỗi UTF-8, trả về 64 ký tự hex (không có tiền tố 0x). */
export function sha256Hex(text: string): string {
  return sha256(stringToBytes(text)).slice(2);
}

export interface BlockInput {
  number: number;
  nonce: number;
  data: string;
}

export interface ComputedBlock extends BlockInput {
  prev: string;
  hash: string;
  valid: boolean;
}

/** Chuỗi đưa vào hàm băm: số khối, nonce, dữ liệu và hash khối trước. */
export function blockPayload(number: number, nonce: number, data: string, prev: string): string {
  return `${number}|${nonce}|${data}|${prev}`;
}

export function hashBlock(number: number, nonce: number, data: string, prev: string): string {
  return sha256Hex(blockPayload(number, nonce, data, prev));
}

export function difficultyPrefix(difficulty: number): string {
  return '0'.repeat(Math.max(0, Math.floor(difficulty)));
}

/** Hash hợp lệ khi bắt đầu bằng đủ số chữ số 0 theo độ khó. */
export function meetsDifficulty(hash: string, difficulty: number): boolean {
  return hash.startsWith(difficultyPrefix(difficulty));
}

/**
 * Tính lại cả chuỗi: hash khối trước tự động chảy vào khối sau, nên sửa
 * một khối sẽ làm mọi khối phía sau mất hợp lệ.
 */
export function computeChain(blocks: BlockInput[], difficulty: number): ComputedBlock[] {
  const out: ComputedBlock[] = [];
  let prev = GENESIS_PREV_HASH;
  for (const b of blocks) {
    const hash = hashBlock(b.number, b.nonce, b.data, prev);
    out.push({ ...b, prev, hash, valid: meetsDifficulty(hash, difficulty) });
    prev = hash;
  }
  return out;
}

export interface MineStep {
  found: boolean;
  nonce: number;
  hash: string;
  attempts: number;
}

/**
 * Thử `count` giá trị nonce bắt đầu từ `startNonce`. Gọi lặp từng đợt để
 * giao diện không bị treo khi độ khó cao.
 */
export function mineRange(
  number: number,
  data: string,
  prev: string,
  difficulty: number,
  startNonce: number,
  count: number,
): MineStep {
  const prefix = difficultyPrefix(difficulty);
  let hash = '';
  for (let i = 0; i < count; i++) {
    const nonce = startNonce + i;
    hash = hashBlock(number, nonce, data, prev);
    if (hash.startsWith(prefix)) return { found: true, nonce, hash, attempts: i + 1 };
  }
  return { found: false, nonce: startNonce + count, hash, attempts: count };
}

/** Đào đồng bộ (dùng cho dữ liệu khởi tạo và test). */
export function mineNonce(
  number: number,
  data: string,
  prev: string,
  difficulty: number,
  maxAttempts = 20_000_000,
): MineStep {
  return mineRange(number, data, prev, difficulty, 0, maxAttempts);
}

/** Đào lần lượt từng khối để tạo một chuỗi hợp lệ ban đầu. */
export function mineChain(datas: string[], difficulty: number): BlockInput[] {
  const blocks: BlockInput[] = [];
  let prev = GENESIS_PREV_HASH;
  datas.forEach((data, i) => {
    const number = i + 1;
    const r = mineNonce(number, data, prev, difficulty);
    blocks.push({ number, nonce: r.nonce, data });
    prev = r.hash;
  });
  return blocks;
}

/* ------------------------- Mạng phân tán (peers) ------------------------- */

export interface PeerVerdict {
  peer: string;
  tipHash: string;
  allValid: boolean;
  agreesWithMajority: boolean;
}

/**
 * So khớp hash khối cuối của các nút. Nút nào có chuỗi hợp lệ và trùng với
 * nhiều nút nhất là "đa số"; nút lệch bị coi là sai.
 */
export function comparePeers(peers: { peer: string; chain: ComputedBlock[] }[]): PeerVerdict[] {
  const tips = peers.map((p) => ({
    peer: p.peer,
    tipHash: p.chain.length ? p.chain[p.chain.length - 1].hash : '',
    allValid: p.chain.every((b) => b.valid),
  }));
  const counts = new Map<string, number>();
  for (const t of tips) counts.set(t.tipHash, (counts.get(t.tipHash) || 0) + 1);
  let majorityHash = '';
  let best = 0;
  for (const [h, c] of counts) {
    if (c > best) {
      best = c;
      majorityHash = h;
    }
  }
  const hasMajority = best > peers.length / 2;
  return tips.map((t) => ({
    ...t,
    agreesWithMajority: hasMajority && t.tipHash === majorityHash && t.allValid,
  }));
}

/* ------------------------ Giao dịch & Coinbase ------------------------ */

export interface SimTx {
  amount: number;
  from: string;
  to: string;
}

export interface TxBlockInput {
  number: number;
  nonce: number;
  coinbase?: { amount: number; to: string };
  txs: SimTx[];
}

/** Ghép coinbase và danh sách giao dịch thành chuỗi dữ liệu của khối. */
export function serializeTxs(txs: SimTx[], coinbase?: { amount: number; to: string }): string {
  const parts: string[] = [];
  if (coinbase) parts.push(`coinbase:${coinbase.amount}->${coinbase.to}`);
  for (const t of txs) parts.push(`${t.amount}:${t.from}->${t.to}`);
  return parts.join(';');
}

export function txBlockToInput(b: TxBlockInput): BlockInput {
  return { number: b.number, nonce: b.nonce, data: serializeTxs(b.txs, b.coinbase) };
}

export interface LedgerCheck {
  /** funded[i][j]: giao dịch j của khối i có đủ số dư hay không. */
  funded: boolean[][];
  /** Số dư sau từng khối. */
  balancesAfter: Record<string, number>[];
}

/**
 * Kiểm tra số dư theo thứ tự khối: tiền chỉ sinh ra từ coinbase, giao dịch
 * chi quá số dư hiện có bị đánh dấu không hợp lệ (và không được ghi sổ).
 */
export function checkLedger(blocks: TxBlockInput[]): LedgerCheck {
  const bal: Record<string, number> = {};
  const funded: boolean[][] = [];
  const balancesAfter: Record<string, number>[] = [];
  for (const b of blocks) {
    if (b.coinbase && b.coinbase.amount > 0) {
      bal[b.coinbase.to] = (bal[b.coinbase.to] || 0) + b.coinbase.amount;
    }
    const row: boolean[] = [];
    for (const t of b.txs) {
      const have = bal[t.from] || 0;
      const ok = Number.isFinite(t.amount) && t.amount > 0 && have >= t.amount;
      if (ok) {
        bal[t.from] = have - t.amount;
        bal[t.to] = (bal[t.to] || 0) + t.amount;
      }
      row.push(ok);
    }
    funded.push(row);
    balancesAfter.push({ ...bal });
  }
  return { funded, balancesAfter };
}

/** Đào sẵn một chuỗi giao dịch (giữ nguyên txs, tìm nonce cho từng khối). */
export function mineTxChain(blocks: Omit<TxBlockInput, 'nonce'>[], difficulty: number): TxBlockInput[] {
  const out: TxBlockInput[] = [];
  let prev = GENESIS_PREV_HASH;
  for (const b of blocks) {
    const data = serializeTxs(b.txs, b.coinbase);
    const r = mineNonce(b.number, data, prev, difficulty);
    out.push({ ...b, nonce: r.nonce });
    prev = r.hash;
  }
  return out;
}
