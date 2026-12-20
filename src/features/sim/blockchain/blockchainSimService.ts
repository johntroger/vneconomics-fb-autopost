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

/* ------------------------------ Số ngẫu nhiên có hạt giống ------------------------------ */

/** Bộ sinh số giả ngẫu nhiên mulberry32: cùng hạt giống cho cùng dãy số (dùng cho test, mô phỏng lặp lại). */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Số chữ số 0 hex ở đầu một hash. */
export function leadingZeros(hash: string): number {
  const m = /^0*/.exec(hash);
  return m ? m[0].length : 0;
}

/** Số lần thử trung bình để tìm được hash có `difficulty` chữ số 0 hex ở đầu. */
export function expectedAttempts(difficulty: number): number {
  return 16 ** Math.max(0, difficulty);
}

/* ---------------------------------- Merkle tree ---------------------------------- */

/**
 * Dựng cây Merkle từ danh sách giao dịch. Tầng 0 là hash từng giao dịch, tầng
 * cuối là gốc Merkle. Giống Bitcoin: tầng lẻ thì nhân đôi phần tử cuối.
 * (Bitcoin dùng SHA-256 kép trên byte nhị phân; ở đây dùng SHA-256 một lần
 * trên chuỗi hex cho dễ quan sát.)
 */
export function buildMerkleTree(txs: string[]): string[][] {
  if (txs.length === 0) return [[sha256Hex('')]];
  const levels: string[][] = [txs.map((t) => sha256Hex(t))];
  while (levels[levels.length - 1].length > 1) {
    const cur = levels[levels.length - 1];
    const next: string[] = [];
    for (let i = 0; i < cur.length; i += 2) {
      const left = cur[i];
      const right = i + 1 < cur.length ? cur[i + 1] : cur[i];
      next.push(sha256Hex(left + right));
    }
    levels.push(next);
  }
  return levels;
}

export function merkleRoot(txs: string[]): string {
  const levels = buildMerkleTree(txs);
  return levels[levels.length - 1][0];
}

export interface MerkleProofStep {
  hash: string;
  /** Vị trí của hash anh em so với nút đang xét. */
  side: 'left' | 'right';
}

/** Bằng chứng Merkle: các hash anh em cần để đi từ lá `index` lên gốc. */
export function merkleProof(levels: string[][], index: number): MerkleProofStep[] {
  const proof: MerkleProofStep[] = [];
  let i = index;
  for (let lv = 0; lv < levels.length - 1; lv++) {
    const row = levels[lv];
    const isRight = i % 2 === 1;
    const sibling = isRight ? row[i - 1] : i + 1 < row.length ? row[i + 1] : row[i];
    proof.push({ hash: sibling, side: isRight ? 'left' : 'right' });
    i = Math.floor(i / 2);
  }
  return proof;
}

export function verifyMerkleProof(leafHash: string, proof: MerkleProofStep[], root: string): boolean {
  let h = leafHash;
  for (const s of proof) h = s.side === 'left' ? sha256Hex(s.hash + h) : sha256Hex(h + s.hash);
  return h === root;
}

/** Vị trí (tầng, chỉ số) của các nút nằm trên đường từ lá `index` lên gốc. */
export function merklePath(levels: string[][], index: number): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  let i = index;
  for (let lv = 0; lv < levels.length; lv++) {
    out.push([lv, i]);
    i = Math.floor(i / 2);
  }
  return out;
}

/* ------------------------------ Mempool và phí giao dịch ------------------------------ */

export interface MempoolTx {
  id: string;
  /** Kích thước ảo (vbyte). */
  vsize: number;
  /** Mức phí (satoshi mỗi vbyte). */
  feeRate: number;
  mine?: boolean;
}

export interface BlockTemplate {
  included: string[];
  usedVsize: number;
  totalFees: number;
  /** Mức phí thấp nhất trong khối (0 nếu khối rỗng). */
  minFeeRate: number;
}

/**
 * Thợ đào chọn giao dịch như Bitcoin Core (bản rút gọn): xếp theo mức phí
 * giảm dần, lấy lần lượt cho tới khi đầy khối, bỏ qua giao dịch không vừa.
 */
export function selectBlockTemplate(txs: MempoolTx[], maxVsize: number): BlockTemplate {
  const sorted = [...txs]
    .filter((t) => t.vsize > 0 && t.feeRate >= 0)
    .sort((a, b) => b.feeRate - a.feeRate || a.vsize - b.vsize || a.id.localeCompare(b.id));
  const included: string[] = [];
  let used = 0;
  let fees = 0;
  let minRate = 0;
  for (const t of sorted) {
    if (used + t.vsize > maxVsize) continue;
    included.push(t.id);
    used += t.vsize;
    fees += t.vsize * t.feeRate;
    minRate = t.feeRate;
  }
  return { included, usedVsize: used, totalFees: fees, minFeeRate: included.length ? minRate : 0 };
}

/** Phí của một giao dịch (satoshi) = kích thước × mức phí. */
export function txFeeSats(vsize: number, feeRate: number): number {
  return Math.round(vsize * feeRate);
}

/* ---------------------------- Fork, chuỗi dài nhất, tấn công 51% ---------------------------- */

/**
 * Xác suất kẻ tấn công (nắm tỷ lệ sức đào q) đuổi kịp chuỗi trung thực khi
 * người bán đã chờ z xác nhận. Công thức mục 11 sách trắng Bitcoin
 * (Satoshi Nakamoto, 2008).
 */
export function attackerSuccessProbability(q: number, z: number): number {
  if (q <= 0) return 0;
  const p = 1 - q;
  if (q >= p) return 1;
  const lambda = z * (q / p);
  let sum = 1;
  let poisson = Math.exp(-lambda);
  for (let k = 0; k <= z; k++) {
    if (k > 0) poisson *= lambda / k;
    sum -= poisson * (1 - (q / p) ** (z - k));
  }
  return Math.min(1, Math.max(0, sum));
}

export interface RaceState {
  honest: number;
  attacker: number;
  /** 'running' | 'attacker' (kẻ gian thắng) | 'honest' (kẻ gian bỏ cuộc). */
  status: 'running' | 'attacker' | 'honest';
}

/**
 * Một bước của cuộc đua: khối tiếp theo thuộc về kẻ tấn công với xác suất q.
 * Kẻ gian thắng khi chuỗi bí mật dài hơn chuỗi trung thực sau khi người bán
 * đã đủ z xác nhận; bỏ cuộc khi bị bỏ xa `giveUpGap` khối.
 */
export function raceStep(state: RaceState, q: number, z: number, r: number, giveUpGap = 12): RaceState {
  if (state.status !== 'running') return state;
  const next = r < q ? { ...state, attacker: state.attacker + 1 } : { ...state, honest: state.honest + 1 };
  if (next.honest >= z && next.attacker >= next.honest) return { ...next, status: 'attacker' };
  if (next.honest - next.attacker >= giveUpGap) return { ...next, status: 'honest' };
  return next;
}

/** Chạy nhiều cuộc đua để ước lượng tỷ lệ thắng của kẻ tấn công. */
export function monteCarloAttack(q: number, z: number, trials: number, rng: () => number, giveUpGap = 40): number {
  let wins = 0;
  for (let t = 0; t < trials; t++) {
    let s: RaceState = { honest: 0, attacker: 0, status: 'running' };
    for (let i = 0; i < 2000 && s.status === 'running'; i++) s = raceStep(s, q, z, rng(), giveUpGap);
    if (s.status === 'attacker') wins++;
  }
  return trials > 0 ? wins / trials : 0;
}

/* ------------------------------ Halving và điều chỉnh độ khó ------------------------------ */

export const SATS_PER_BTC = 100_000_000;
export const HALVING_INTERVAL = 210_000;
export const RETARGET_INTERVAL = 2016;
export const TARGET_BLOCK_SECONDS = 600;
/** Tổng cung tối đa thực tế của Bitcoin (satoshi), do phép chia làm tròn xuống. */
export const BTC_MAX_SUPPLY_SATS = 2_099_999_997_690_000;

/** Phần thưởng khối (satoshi) tại độ cao `height`: 50 BTC, giảm một nửa sau mỗi 210.000 khối. */
export function blockSubsidySats(height: number): number {
  const halvings = Math.floor(Math.max(0, height) / HALVING_INTERVAL);
  if (halvings >= 64) return 0;
  return Math.floor((50 * SATS_PER_BTC) / 2 ** halvings);
}

/** Tổng số BTC đã phát hành sau khi khối `height` được đào (tính cả khối 0). */
export function totalSupplySats(height: number): number {
  if (height < 0) return 0;
  let total = 0;
  let remaining = height + 1;
  for (let era = 0; era < 64 && remaining > 0; era++) {
    const n = Math.min(remaining, HALVING_INTERVAL);
    total += n * Math.floor((50 * SATS_PER_BTC) / 2 ** era);
    remaining -= n;
  }
  return total;
}

export function nextHalvingHeight(height: number): number {
  return (Math.floor(Math.max(0, height) / HALVING_INTERVAL) + 1) * HALVING_INTERVAL;
}

/**
 * Độ khó mới sau một kỳ 2016 khối: nhân theo tỷ lệ thời gian mục tiêu /
 * thời gian thực tế, giới hạn thay đổi tối đa 4 lần mỗi kỳ (như Bitcoin).
 */
export function retargetDifficulty(oldDifficulty: number, actualSeconds: number): number {
  const target = RETARGET_INTERVAL * TARGET_BLOCK_SECONDS;
  const clamped = Math.min(target * 4, Math.max(target / 4, actualSeconds));
  return oldDifficulty * (target / clamped);
}

export interface RetargetEpoch {
  epoch: number;
  hashrate: number;
  difficulty: number;
  avgBlockSeconds: number;
  nextDifficulty: number;
}

/**
 * Mô phỏng nhiều kỳ điều chỉnh. Đơn vị: sức đào 1 với độ khó 1 cho đúng
 * 600 giây mỗi khối, nên thời gian khối = 600 × độ khó / sức đào.
 */
export function simulateRetarget(hashrates: number[], initialDifficulty = 1): RetargetEpoch[] {
  const out: RetargetEpoch[] = [];
  let d = initialDifficulty;
  hashrates.forEach((h, epoch) => {
    const avg = h > 0 ? (TARGET_BLOCK_SECONDS * d) / h : Infinity;
    const next = Number.isFinite(avg) ? retargetDifficulty(d, avg * RETARGET_INTERVAL) : d / 4;
    out.push({ epoch: epoch + 1, hashrate: h, difficulty: d, avgBlockSeconds: avg, nextDifficulty: next });
    d = next;
  });
  return out;
}

/* ---------------------------------- Proof of Stake ---------------------------------- */

export interface Validator {
  name: string;
  stake: number;
  slashed?: boolean;
}

/** Chọn người đề xuất khối theo tỷ lệ cổ phần (stake). `r` nằm trong [0, 1). */
export function pickValidator(validators: Validator[], r: number): number {
  const active = validators.map((v) => (v.slashed ? 0 : Math.max(0, v.stake)));
  const total = active.reduce((s, x) => s + x, 0);
  if (total <= 0) return -1;
  let acc = 0;
  const target = r * total;
  for (let i = 0; i < active.length; i++) {
    acc += active[i];
    if (target < acc) return i;
  }
  for (let i = active.length - 1; i >= 0; i--) if (active[i] > 0) return i;
  return -1;
}

/** Chạy `rounds` lượt chọn, đếm số khối mỗi validator được đề xuất. */
export function simulateStakeRounds(validators: Validator[], rounds: number, rng: () => number): number[] {
  const counts = validators.map(() => 0);
  for (let i = 0; i < rounds; i++) {
    const k = pickValidator(validators, rng());
    if (k >= 0) counts[k]++;
  }
  return counts;
}

/** Phạt (slashing): cắt `pct` phần trăm cổ phần và loại validator khỏi danh sách. */
export function slashValidator(v: Validator, pct: number): Validator {
  return { ...v, stake: Math.max(0, v.stake * (1 - pct / 100)), slashed: true };
}
