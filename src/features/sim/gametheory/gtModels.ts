/**
 * Toán của Phòng Lý thuyết trò chơi & Đấu giá. Hàm thuần, không phụ thuộc React; ngẫu nhiên đều theo hạt giống
 * để cả lớp nhập cùng mã thì gặp cùng một ván. Kiểm bằng tests/game_theory_lab.test.mjs.
 */

/* ─────────────── Ngẫu nhiên theo hạt giống ─────────────── */

export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Băm FNV-1a: biến mã lớp thành hạt giống. */
export function hashSeed(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  return h >>> 0;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
export const mean = (a: number[]): number => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : NaN);

/* ─────────────── Bài 1: ma trận 2×2 ─────────────── */

/** cells[hàng][cột] = [điểm người hàng, điểm người cột]. */
export type Matrix = [[Pay, Pay], [Pay, Pay]];
export type Pay = [number, number];

export interface MatrixAnalysis {
  pure: [number, number][];
  /** Xác suất chọn phương án thứ nhất của [người hàng, người cột] trong cân bằng hỗn hợp; null nếu không có. */
  mixed: [number, number] | null;
  /** Chiến lược trội ngặt của từng người (0/1) hoặc null. */
  dominant: [number | null, number | null];
  /** Ô không ô nào khác làm một người khá hơn mà không ai thiệt. */
  efficient: [number, number][];
}

const CELLS: [number, number][] = [[0, 0], [0, 1], [1, 0], [1, 1]];

export function analyseMatrix(m: Matrix): MatrixAnalysis {
  const pure = CELLS.filter(([r, c]) => m[r][c][0] >= m[1 - r][c][0] && m[r][c][1] >= m[r][1 - c][1]);
  const dom = (gain0: number, gain1: number): number | null => (gain0 > 0 && gain1 > 0 ? 0 : gain0 < 0 && gain1 < 0 ? 1 : null);
  // Lợi thế của phương án 0 so với 1, theo từng lựa chọn của đối phương
  const r0 = m[0][0][0] - m[1][0][0];
  const r1 = m[0][1][0] - m[1][1][0];
  const c0 = m[0][0][1] - m[0][1][1];
  const c1 = m[1][0][1] - m[1][1][1];
  // Người cột chọn q để người hàng bàng quan: q·r0 + (1−q)·r1 = 0; tương tự cho p
  const q = r1 / (r1 - r0);
  const p = c1 / (c1 - c0);
  const inside = (x: number) => Number.isFinite(x) && x > 0 && x < 1;
  const efficient = CELLS.filter(([r, c]) => !CELLS.some(([a, b]) => m[a][b][0] >= m[r][c][0] && m[a][b][1] >= m[r][c][1] && (m[a][b][0] > m[r][c][0] || m[a][b][1] > m[r][c][1])));
  return { pure, mixed: inside(p) && inside(q) ? [p, q] : null, dominant: [dom(r0, r1), dom(c0, c1)], efficient };
}

/* ─────────────── Bài 2: thế lưỡng nan lặp lại ─────────────── */

export type Move = 'C' | 'D';
export const PD = { T: 5, R: 3, P: 1, S: 0 } as const;
export const pdPay = (me: Move, other: Move): number => (me === 'C' ? (other === 'C' ? PD.R : PD.S) : other === 'C' ? PD.T : PD.P);

/** Xác suất còn vòng sau tối thiểu để đe dọa trừng phạt mãi mãi giữ được hợp tác. */
export const criticalDelta = (reward: number, temptation: number, punishment: number): number => (temptation - reward) / (temptation - punishment);

export type StrategyId = 'tft' | 'grim' | 'pavlov' | 'generous' | 'tf2t' | 'allC' | 'allD' | 'random';
export const STRATEGY_IDS: StrategyId[] = ['tft', 'grim', 'pavlov', 'generous', 'tf2t', 'allC', 'allD', 'random'];

/** Chiến lược tự thiết kế: nước đầu và phản ứng theo kết quả vòng trước (mình, đối thủ). */
export interface CustomStrategy { first: Move; CC: Move; CD: Move; DC: Move; DD: Move }
export type Strategy = StrategyId | CustomStrategy;

export function nextMove(s: Strategy, mine: Move[], theirs: Move[], rand: () => number): Move {
  const n = mine.length;
  if (typeof s !== 'string') return n === 0 ? s.first : s[`${mine[n - 1]}${theirs[n - 1]}` as 'CC' | 'CD' | 'DC' | 'DD'];
  switch (s) {
    case 'allC': return 'C';
    case 'allD': return 'D';
    case 'random': return rand() < 0.5 ? 'C' : 'D';
    case 'tft': return n === 0 ? 'C' : theirs[n - 1];
    case 'generous': return n === 0 || theirs[n - 1] === 'C' || rand() < 1 / 3 ? 'C' : 'D';
    case 'tf2t': return n >= 2 && theirs[n - 1] === 'D' && theirs[n - 2] === 'D' ? 'D' : 'C';
    case 'grim': return theirs.includes('D') ? 'D' : 'C';
    case 'pavlov': return n === 0 || mine[n - 1] === theirs[n - 1] ? 'C' : 'D';
  }
}

/** Đấu một trận; `noise` là xác suất mỗi nước đi bị lật ngược do hiểu nhầm. Trả điểm trung bình mỗi vòng. */
export function playMatch(a: Strategy, b: Strategy, rounds: number, noise: number, seed: number): { a: number; b: number; coop: number; ma: Move[]; mb: Move[] } {
  const r = rng(seed);
  const ma: Move[] = [];
  const mb: Move[] = [];
  let pa = 0;
  let pb = 0;
  const flip = (m: Move): Move => (r() < noise ? (m === 'C' ? 'D' : 'C') : m);
  for (let i = 0; i < rounds; i++) {
    const x = flip(nextMove(a, ma, mb, r));
    const y = flip(nextMove(b, mb, ma, r));
    ma.push(x);
    mb.push(y);
    pa += pdPay(x, y);
    pb += pdPay(y, x);
  }
  const coop = [...ma, ...mb].filter((m) => m === 'C').length / (2 * rounds);
  return { a: pa / rounds, b: pb / rounds, coop, ma, mb };
}

export interface TournamentRow { index: number; score: number; coop: number }
export interface Tournament { table: number[][]; rows: TournamentRow[] }

/** Vòng tròn, có cả trận gặp chính mình như giải Axelrod. */
export function tournament(entries: Strategy[], rounds: number, noise: number, reps: number, seed: number): Tournament {
  const n = entries.length;
  const table = entries.map(() => Array<number>(n).fill(0));
  const coop = Array<number>(n).fill(0);
  for (let i = 0; i < n; i++) {
    for (let j = i; j < n; j++) {
      for (let k = 0; k < reps; k++) {
        const m = playMatch(entries[i], entries[j], rounds, noise, seed + i * 7919 + j * 104729 + k * 1299709);
        const own = (x: Move[]) => x.filter((v) => v === 'C').length / rounds;
        if (i === j) {
          table[i][i] += (m.a + m.b) / 2 / reps;
          coop[i] += (own(m.ma) + own(m.mb)) / 2 / reps / n;
        } else {
          table[i][j] += m.a / reps;
          table[j][i] += m.b / reps;
          coop[i] += own(m.ma) / reps / n;
          coop[j] += own(m.mb) / reps / n;
        }
      }
    }
  }
  const rows = table.map((row, index) => ({ index, score: mean(row), coop: coop[index] })).sort((x, y) => y.score - x.score);
  return { table, rows };
}

/** Động học sao chép: chiến lược được điểm cao hơn bình quân thì đông dần lên. */
export function evolve(table: number[][], generations: number, start?: number[]): number[][] {
  const n = table.length;
  let share = start ?? Array<number>(n).fill(1 / n);
  const out = [share];
  for (let g = 0; g < generations; g++) {
    const fit = table.map((row) => row.reduce((s, v, j) => s + v * share[j], 0));
    const avg = fit.reduce((s, f, i) => s + f * share[i], 0);
    share = share.map((x, i) => (avg > 0 ? (x * fit[i]) / avg : x));
    out.push(share);
  }
  return out;
}

/** Số vòng của ván có kết thúc ngẫu nhiên: sau mỗi vòng, tiếp tục với xác suất delta. */
export function randomLength(delta: number, seed: number, cap = 40): number {
  const r = rng(seed);
  let n = 1;
  while (n < cap && r() < delta) n++;
  return n;
}

/* ─────────────── Bài 3: chiến tranh giá (Bertrand, hàng khác biệt) ─────────────── */

/** Lượng bán mỗi tuần: q = a − b·giá mình + d·giá đối thủ. Giá và chi phí tính bằng nghìn đồng. */
export interface Market { a: number; b: number; d: number; c: number }
export const DEFAULT_MARKET: Market = { a: 80, b: 4, d: 3, c: 15 };
export const PRICE_MIN = 10;
export const PRICE_MAX = 80;

export const demand = (m: Market, own: number, other: number): number => Math.max(0, m.a - m.b * own + m.d * other);
export const priceProfit = (m: Market, own: number, other: number): number => (own - m.c) * demand(m, own, other);
export const bestPrice = (m: Market, other: number): number => (m.a + m.d * other + m.b * m.c) / (2 * m.b);

export interface PriceBenchmarks { nash: number; joint: number; deviate: number; nashProfit: number; jointProfit: number; deviateProfit: number; suckerProfit: number; delta: number }

export function priceBenchmarks(m: Market): PriceBenchmarks {
  const nash = (m.a + m.b * m.c) / (2 * m.b - m.d);
  const joint = (m.a + (m.b - m.d) * m.c) / (2 * (m.b - m.d));
  const deviate = bestPrice(m, joint);
  const nashProfit = priceProfit(m, nash, nash);
  const jointProfit = priceProfit(m, joint, joint);
  const deviateProfit = priceProfit(m, deviate, joint);
  return { nash, joint, deviate, nashProfit, jointProfit, deviateProfit, suckerProfit: priceProfit(m, joint, deviate), delta: criticalDelta(jointProfit, deviateProfit, nashProfit) };
}

export type RivalId = 'match' | 'undercut' | 'nash' | 'grim';
export const RIVAL_IDS: RivalId[] = ['match', 'undercut', 'nash', 'grim'];

/** Giá đối thủ máy đặt cho tuần tới, chỉ biết các tuần đã qua. */
export function rivalPrice(id: RivalId, m: Market, yours: number[]): number {
  const b = priceBenchmarks(m);
  const last = yours[yours.length - 1];
  const p = (() => {
    if (id === 'grim') return yours.some((x) => x < b.joint - 2) ? b.nash : b.joint;
    if (last === undefined) return id === 'nash' ? b.nash : b.joint;
    if (id === 'match') return last;
    if (id === 'undercut') return Math.max(m.c + 1, last - 3);
    return bestPrice(m, last);
  })();
  return Math.round(clamp(p, PRICE_MIN, PRICE_MAX));
}

/* ─────────────── Bài 4: đoán 2/3 trung bình ─────────────── */

export interface GuessResult { mean: number; target: number; winners: number[]; best: number }

export function guessResult(guesses: number[], p: number): GuessResult {
  const m = mean(guesses);
  const target = m * p;
  const best = Math.min(...guesses.map((g) => Math.abs(g - target)));
  return { mean: m, target, best, winners: guesses.flatMap((g, i) => (Math.abs(Math.abs(g - target) - best) < 1e-9 ? [i] : [])) };
}

/** Đám đông nghĩ sâu khác nhau: số bước suy luận theo phân phối Poisson(tau), mốc là 50 hoặc trung bình vòng trước. */
export function crowdGuesses(n: number, tau: number, p: number, anchor: number, seed: number): { guess: number; level: number }[] {
  const r = rng(seed);
  return Array.from({ length: n }, () => {
    let level = 0;
    let acc = Math.exp(-tau);
    let term = acc;
    const u = r();
    while (u > acc && level < 12) {
      level++;
      term *= tau / level;
      acc += term;
    }
    // Bậc 0 chọn gần như bừa quanh mốc; bậc cao hơn đi thêm từng bước nhân p, có chút sai lệch
    const base = level === 0 ? anchor * 2 * r() : anchor * p ** level * (0.88 + 0.24 * r());
    return { guess: Math.round(clamp(base, 0, 100)), level };
  });
}

/** Số bước suy luận gần nhất với một con số đoán (tính từ mốc). */
export const levelOf = (guess: number, p: number, anchor: number): number => (guess <= 0 || anchor <= 0 ? Infinity : Math.max(0, Math.log(guess / anchor) / Math.log(p)));

export interface NamedNumber { name: string; value: number }

/**
 * Dán danh sách của lớp, mỗi dòng "tên, số"; dòng hỏng được báo lại chứ không bị bỏ qua lặng lẽ.
 * Khi `named` là true thì bắt buộc có tên hoặc số thứ tự ở đầu, nên "12,45" là số thứ tự 12 ghi 45, không phải 12,45.
 */
export function parseEntries(text: string, min: number, max: number, named = false): { entries: NamedNumber[]; bad: string[] } {
  const re = named ? /^(.+?)[\s,;:]+(\d+(?:\.\d+)?)$/ : /^(.*?)[\s,;:]*(-?\d+(?:[.,]\d+)?)$/;
  const entries: NamedNumber[] = [];
  const bad: string[] = [];
  for (const raw of text.split(/\n/)) {
    const line = raw.trim();
    if (!line) continue;
    const m = line.match(re);
    const value = m ? Number(m[2].replace(',', '.')) : NaN;
    if (!m || !Number.isFinite(value) || value < min || value > max) bad.push(line);
    else entries.push({ name: m[1].trim() || `#${entries.length + 1}`, value });
  }
  return { entries, bad };
}

/* ─────────────── Bài 5: tối hậu thư và mặc cả ─────────────── */

/** Phân tích gộp Oosterbeek và cộng sự (2004): lời chia bình quân 40%, bị từ chối 16%. */
export const ULTIMATUM_MEAN_OFFER = 0.4;
export const ULTIMATUM_REJECT = 0.16;
/** Độ dốc là giả định; tâm đường cong được chọn để lời chia 40% bị từ chối đúng 16%. */
const ACCEPT_SLOPE = 0.07;
const ACCEPT_MID = ULTIMATUM_MEAN_OFFER - ACCEPT_SLOPE * Math.log((1 - ULTIMATUM_REJECT) / ULTIMATUM_REJECT);

export const acceptProbability = (share: number): number => 1 / (1 + Math.exp(-(share - ACCEPT_MID) / ACCEPT_SLOPE));
/** Mức chia tối thiểu chấp nhận của một người, lấy từ cùng đường cong. */
export const minAcceptable = (u: number): number => clamp(ACCEPT_MID + ACCEPT_SLOPE * Math.log(u / (1 - u)), 0, 0.5);

/** Người chia ích kỷ nhưng hiểu người khác: lời chia (bước 1%) cho tiền kỳ vọng cao nhất. */
export function bestOffer(): { share: number; expected: number } {
  let best = { share: 0, expected: 0 };
  for (let s = 0; s <= 100; s++) {
    const expected = (1 - s / 100) * acceptProbability(s / 100);
    if (expected > best.expected) best = { share: s / 100, expected };
  }
  return best;
}

/** Quy nạp ngược: phần người đề nghị giữ ở từng vòng (1..T) khi bánh co lại còn delta sau mỗi lần từ chối. */
export function backwardInduction(rounds: number, delta: number): number[] {
  const keep = Array<number>(rounds).fill(1);
  for (let t = rounds - 2; t >= 0; t--) keep[t] = 1 - delta * keep[t + 1];
  return keep;
}
export const rubinstein = (delta: number): number => 1 / (1 + delta);

/* ─────────────── Bài 6–7: giá trị riêng ─────────────── */

export const VALUE_MAX = 100;

/** Giá đấu cân bằng của đấu giá kín giá nhất, giá trị đều trên [0, 100], có giá sàn. */
export function firstPriceBid(v: number, n: number, reserve = 0): number {
  if (v < reserve || v <= 0) return 0;
  return v - (v ** n - reserve ** n) / (n * v ** (n - 1));
}

export interface SealedOutcome { winner: number; price: number }
export type SealedFormat = 'first' | 'second';

/** Người trả cao nhất thắng; hòa thì người đứng trước trong danh sách. Không ai đạt giá sàn thì winner = −1. */
export function sealedOutcome(bids: number[], format: SealedFormat, reserve = 0): SealedOutcome {
  let winner = -1;
  let top = -Infinity;
  let second = -Infinity;
  bids.forEach((b, i) => {
    if (b > top) {
      second = top;
      top = b;
      winner = i;
    } else if (b > second) second = b;
  });
  if (winner < 0 || top < reserve || top <= 0) return { winner: -1, price: 0 };
  return { winner, price: format === 'first' ? top : Math.max(reserve, second === -Infinity ? 0 : second) };
}

/** Tiền lãi kỳ vọng khi mình trả b, các đối thủ đi đúng cân bằng. */
export function expectedBidProfit(v: number, b: number, n: number, format: SealedFormat): number {
  if (b <= 0) return 0;
  if (format === 'first') return (v - b) * Math.min(1, (b * n) / ((n - 1) * VALUE_MAX)) ** (n - 1);
  // Đối thủ trả đúng giá trị: thắng khi giá trị cao nhất của họ x < b, trả x. ∫(v−x)(n−1)x^(n−2)dx
  const t = Math.min(1, b / VALUE_MAX);
  return v * t ** (n - 1) - (VALUE_MAX * (n - 1) * t ** n) / n;
}

export interface RevenueRow { revenue: number; sold: number; profit: number; se: number }

/** Mô phỏng nhiều phiên trên cùng bộ giá trị. `shade` nhân vào mức hạ giá: 1 là đúng cân bằng, 0 là trả đúng giá trị. */
export function simulateRevenue(n: number, reserve: number, trials: number, seed: number, shade = 1): Record<SealedFormat, RevenueRow> {
  const r = rng(seed);
  const acc = { first: { sum: 0, sq: 0, sold: 0, profit: 0 }, second: { sum: 0, sq: 0, sold: 0, profit: 0 } };
  for (let k = 0; k < trials; k++) {
    const values = Array.from({ length: n }, () => r() * VALUE_MAX);
    const run = (f: SealedFormat, bids: number[]) => {
      const o = sealedOutcome(bids, f, reserve);
      if (o.winner < 0) return;
      const a = acc[f];
      a.sum += o.price;
      a.sq += o.price ** 2;
      a.sold++;
      a.profit += values[o.winner] - o.price;
    };
    run('first', values.map((v) => (v < reserve ? 0 : v - shade * (v - firstPriceBid(v, n, reserve)))));
    run('second', values.map((v) => (v < reserve ? 0 : v)));
  }
  const row = (a: (typeof acc)['first']): RevenueRow => {
    const revenue = a.sum / trials;
    return { revenue, sold: a.sold / trials, profit: a.sold ? a.profit / a.sold : 0, se: Math.sqrt(Math.max(0, a.sq / trials - revenue ** 2) / trials) };
  };
  return { first: row(acc.first), second: row(acc.second) };
}

/** Doanh thu kỳ vọng theo lý thuyết, giá trị đều [0, 100], giá sàn r (chung cho cả hai kiểu). */
export function theoryRevenue(n: number, reserve: number): number {
  const r = reserve / VALUE_MAX;
  // n·r^n·(1−r)... viết gọn từ tích phân giá trị ảo n∫(2v−1)v^(n−1)dv trên [r, 1]
  return VALUE_MAX * (((2 * n) / (n + 1)) * (1 - r ** (n + 1)) - (1 - r ** n));
}

/** Giá trị bí mật của từng số thứ tự theo mã lớp: 10–100, ai nhập cùng mã và số thì ra cùng kết quả. */
export const normaliseCode = (code: string): string => code.trim().toUpperCase().replace(/\s+/g, '');
export const classValue = (code: string, no: number, round = 1): number => 10 + Math.floor(rng(hashSeed(`${normaliseCode(code)}|${round}|${no}`))() * 91);

/* ─────────────── Bài 7: đồng hồ ─────────────── */

/** Đồng hồ lên: mỗi người rút ở mức stops[i]; người cuối cùng thắng, trả mức rút cao thứ nhì. */
export const ascendingOutcome = (stops: number[]): SealedOutcome => sealedOutcome(stops, 'second');
/** Đồng hồ xuống (Hà Lan): ai bấm ở mức cao nhất thì mua ngay ở mức đó. */
export const descendingOutcome = (stops: number[]): SealedOutcome => sealedOutcome(stops, 'first');

/* ─────────────── Bài 8: giá trị chung và lời nguyền người thắng cuộc ─────────────── */

export interface CommonAuction { value: number; signals: number[] }
export const COMMON_LOW = 300;
export const COMMON_HIGH = 900;

export function drawCommon(n: number, error: number, r: () => number): CommonAuction {
  const value = COMMON_LOW + r() * (COMMON_HIGH - COMMON_LOW);
  return { value, signals: Array.from({ length: n }, () => value + (2 * r() - 1) * error) };
}

/** Lô đất của lớp theo mã và lượt: giá trị thật chung, mỗi số thứ tự một ước tính riêng. */
export function classLot(code: string, round: number, error: number): { value: number; signal: (no: number) => number } {
  const key = `${normaliseCode(code)}|lot|${round}`;
  const value = Math.round(COMMON_LOW + rng(hashSeed(key))() * (COMMON_HIGH - COMMON_LOW));
  return { value, signal: (no) => Math.round(value + (2 * rng(hashSeed(`${key}|${no}`))() - 1) * error) };
}

/** Ước tính cao nhất trong n người vượt giá trị thật bình quân bấy nhiêu. */
export const curseSize = (n: number, error: number): number => (error * (n - 1)) / (n + 1);

/** Lãi bình quân của người thắng khi ai cũng trả "ước tính trừ cut". Đấu giá kín, trả đúng giá mình đưa. */
export function simulateCurse(n: number, error: number, cut: number, trials: number, seed: number): { profit: number; lossShare: number } {
  const r = rng(seed);
  let sum = 0;
  let loss = 0;
  for (let k = 0; k < trials; k++) {
    const a = drawCommon(n, error, r);
    const p = a.value - (Math.max(...a.signals) - cut);
    sum += p;
    if (p < 0) loss++;
  }
  return { profit: sum / trials, lossShare: loss / trials };
}

/* Đặt cọc là một quyền chọn mua */

const phi = (x: number) => Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);
export function normCdf(x: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(x));
  const p = 1 - phi(x) * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return x >= 0 ? p : 1 - p;
}

/**
 * Người thắng có thể bỏ cọc nếu sau phiên giá đất tụt. Lãi kỳ vọng khi trả giá bid, đặt cọc D:
 * E[max(V − bid, −D)] = quyền chọn mua giá thực hiện (bid − D) trừ đi D. V ~ chuẩn(market, sd).
 */
export function speculatorProfit(bid: number, deposit: number, market: number, sd: number): number {
  const k = bid - deposit;
  const d = (market - k) / sd;
  return (market - k) * normCdf(d) + sd * phi(d) - deposit;
}
export const walkProbability = (bid: number, deposit: number, market: number, sd: number): number => normCdf((bid - deposit - market) / sd);

/** Giá cao nhất người lướt sóng còn chịu trả (lãi kỳ vọng bằng 0). */
export function maxSpeculativeBid(deposit: number, market: number, sd: number): number {
  if (deposit <= 0) return Infinity;
  let lo = 0;
  let hi = market + 12 * sd + deposit;
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    if (speculatorProfit(mid, deposit, market, sd) > 0) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}
