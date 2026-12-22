/**
 * Toán thuần của Phòng Kinh tế học hành vi. Không đụng tới giao diện, để test chạy thẳng bằng node.
 * Mỗi hàm chấm đúng dữ liệu người học vừa tạo ra; ngưỡng xếp mức (levelOf) là quy ước của trang, không phải thang đo lâm sàng.
 */

/* ─────────────── Ngẫu nhiên có hạt giống ─────────────── */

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
export const newSeed = (): number => Math.floor(Math.random() * 2 ** 31);

export function shuffle<T>(xs: readonly T[], r: () => number): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export const mean = (xs: number[]): number => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : NaN);
export const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));
export const sd = (xs: number[]): number => {
  if (xs.length < 2) return NaN;
  const m = mean(xs);
  return Math.sqrt(xs.reduce((s, x) => s + (x - m) ** 2, 0) / (xs.length - 1));
};
export const median = (xs: number[]): number => {
  if (!xs.length) return NaN;
  const a = [...xs].sort((x, y) => x - y);
  const k = a.length >> 1;
  return a.length % 2 ? a[k] : (a[k - 1] + a[k]) / 2;
};

/** Đọc số người dùng gõ: 1.250 / 1,250 / 1 250 / 12,5. Một dấu theo sau bởi đúng 3 chữ số được hiểu là dấu nghìn. */
export function parseNum(raw: string): number {
  const s = raw.trim().replace(/[\s\u00a0]/g, '');
  if (!/^\d[\d.,]*$/.test(s)) return NaN;
  if (/^\d{1,3}([.,]\d{3})+$/.test(s)) return Number(s.replace(/[.,]/g, ''));
  if ((s.match(/[.,]/g) ?? []).length > 1) return NaN;
  return Number(s.replace(',', '.'));
}

/* ─────────────── Bài 1: neo giá ─────────────── */

export interface AnchorAnswer {
  low: number;
  high: number;
  isHigh: boolean;
  estimate: number;
}

/** Vị trí của ước lượng trên thang từ mốc thấp (0) tới mốc cao (1). Cắt ở −1 và 2 để một con số quá lạc không quyết định cả kết quả. */
export const anchorPosition = (a: AnchorAnswer): number => clamp((a.estimate - a.low) / (a.high - a.low), -1, 2);

/**
 * Chỉ số neo: vị trí trung bình khi được cho mốc cao trừ khi được cho mốc thấp.
 * 0 là không bị kéo, 1 là đi theo mốc hoàn toàn. `chance` là tỷ lệ cách chia mốc ngẫu nhiên cho ra chỉ số lớn bằng hoặc hơn
 * (kiểm định hoán vị chính xác).
 */
export function anchorIndex(answers: AnchorAnswer[]): { index: number; chance: number } {
  const pos = answers.map(anchorPosition);
  const hi = answers.map((a) => a.isHigh);
  const k = hi.filter(Boolean).length;
  const n = pos.length;
  const diff = (mask: boolean[]) => mean(pos.filter((_, i) => mask[i])) - mean(pos.filter((_, i) => !mask[i]));
  const index = diff(hi);
  let total = 0;
  let asBig = 0;
  for (let m = 0; m < 1 << n; m++) {
    const mask = pos.map((_, i) => Boolean(m & (1 << i)));
    if (mask.filter(Boolean).length !== k) continue;
    total++;
    if (diff(mask) >= index - 1e-9) asBig++;
  }
  return { index, chance: asBig / total };
}

/* ─────────────── Bài 2 và 7: dò điểm đổi ý bằng chia đôi ─────────────── */

export interface Bisect {
  lo: number;
  hi: number;
  step: number;
}
export const midOf = (b: Bisect): number => Math.sqrt(b.lo * b.hi);
/** `enough`: người học đã chấp nhận ở mức giữa, nên lần sau hỏi mức thấp hơn. */
export const bisectNext = (b: Bisect, enough: boolean): Bisect => {
  const m = midOf(b);
  return enough ? { lo: b.lo, hi: m, step: b.step + 1 } : { lo: m, hi: b.hi, step: b.step + 1 };
};
/** Chạm biên: luôn đồng ý hoặc luôn từ chối, nên điểm đổi ý nằm ngoài khoảng đo. */
export const censored = (b: Bisect, lo: number, hi: number): 'low' | 'high' | null => (b.lo === lo ? 'low' : b.hi === hi ? 'high' : null);

/* ─────────────── Bài 2: sợ mất mát ─────────────── */

export const LOSS_RANGE = { lo: 0.5, hi: 6, steps: 5 };
export const LOSS_STAKES = [200e3, 2e6, 20e6];

function pdf(x: number): number {
  return Math.exp(-(x * x) / 2) / Math.sqrt(2 * Math.PI);
}
export function normCdf(x: number): number {
  // Abramowitz–Stegun 26.2.17, sai số dưới 1e-7
  const t = 1 / (1 + 0.2316419 * Math.abs(x));
  const p = pdf(x) * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return x >= 0 ? 1 - p : p;
}

/** Lãi suất sinh lời có phân phối chuẩn. Trả xác suất thấy lỗ và tỷ số lãi kỳ vọng / lỗ kỳ vọng khi xem sau mỗi `years` năm. */
export function peek(mu: number, sigma: number, years: number): { lossProb: number; ratio: number } {
  const m = mu * years;
  const s = sigma * Math.sqrt(years);
  const z = m / s;
  const gain = m * normCdf(z) + s * pdf(z);
  const loss = gain - m;
  return { lossProb: normCdf(-z), ratio: gain / loss };
}
/** Khoảng cách xem giá ngắn nhất để cổ phiếu "đáng" với người có hệ số sợ mất mát λ (năm). null nếu trên 60 năm. */
export function patienceNeeded(mu: number, sigma: number, lambda: number): number | null {
  if (lambda <= 1) return 0;
  if (mu <= 0 || peek(mu, sigma, 60).ratio < lambda) return null;
  let lo = 0;
  let hi = 60;
  for (let i = 0; i < 60; i++) {
    const m = (lo + hi) / 2;
    if (peek(mu, sigma, m).ratio >= lambda) hi = m;
    else lo = m;
  }
  return hi;
}

/* ─────────────── Bài 3: chắc chắn, may rủi, cách diễn đạt ─────────────── */

export type FrameId = 'sureGain' | 'smallGain' | 'sureLoss' | 'smallLoss' | 'lotto' | 'insure' | 'save' | 'lose';
export type FramePick = 'safe' | 'risky';
export type FramePicks = Record<FrameId, FramePick>;

/** Hai cặp phải trả lời giống nhau thì mới nhất quán; hai mẫu còn lại là khuynh hướng thường gặp, không phải lỗi. */
export function framePatterns(p: FramePicks) {
  return {
    /** Nhân cả hai xác suất với 1/4 mà đổi ý: vi phạm tiên đề độc lập (nghịch lý Allais). */
    certainty: p.sureGain !== p.smallGain,
    /** Cùng một kết cục, đổi chữ "giữ được" thành "mất" mà đổi ý. */
    framing: p.save !== p.lose,
    reflection: p.sureGain === 'safe' && p.sureLoss === 'risky',
    lottoInsure: p.lotto === 'risky' && p.insure === 'safe',
  };
}
export const frameCount = (p: FramePicks): number => Object.values(framePatterns(p)).filter(Boolean).length;

/** Tham số ước lượng của Tversky và Kahneman (1992). */
export const TK92 = { alpha: 0.88, lambda: 2.25, gammaGain: 0.61, gammaLoss: 0.69 };
export const weight = (p: number, g: number): number => (p <= 0 ? 0 : p >= 1 ? 1 : p ** g / (p ** g + (1 - p) ** g) ** (1 / g));
/** Giá trị cảm nhận quy ra tiền của "p cơ hội nhận x". */
export const certaintyEquivalent = (x: number, p: number): number => (weight(p, TK92.gammaGain) * x ** TK92.alpha) ** (1 / TK92.alpha);

/* ─────────────── Bài 4: tự tin quá mức ─────────────── */

export interface Interval {
  lo: number;
  hi: number;
  truth: number;
  /** Sai số cho phép của đáp án (ví dụ số liệu được làm tròn). */
  tol?: number;
}
export const isHit = (i: Interval): boolean => i.lo - (i.tol ?? 0) <= i.truth && i.truth <= i.hi + (i.tol ?? 0);
/** Xác suất đúng từ k câu trở xuống trong n câu nếu mỗi câu thật sự đúng với xác suất p. */
export function binomAtMost(k: number, n: number, p: number): number {
  let s = 0;
  let c = 1;
  for (let i = 0; i <= n; i++) {
    if (i > 0) c = (c * (n - i + 1)) / i;
    if (i <= k) s += c * p ** i * (1 - p) ** (n - i);
  }
  return Math.min(1, s);
}
/** Vốn còn lại sau `years` năm khi mỗi năm thay toàn bộ danh mục `turns` lần, mỗi vòng mua bán tốn `cost`. */
export const churn = (capital: number, gross: number, turns: number, cost: number, years: number): number => capital * ((1 + gross) * (1 - cost) ** turns) ** years;

/* ─────────────── Bài 5: bán lời giữ lỗ ─────────────── */

/** Thiết kế theo Weber và Camerer (1998): 6 cổ phiếu, xác suất tăng cố định nhưng giấu, bước giá 1, 3 hoặc 5. */
export const STOCK_UP = [0.65, 0.55, 0.5, 0.5, 0.45, 0.35];
export const STOCK_NAMES = ['A', 'B', 'C', 'D', 'E', 'F'];
export const ROUNDS = 12;
export const WARMUP = 2;
export const LOT = 50;
export const START_SHARES = 100;
export const START_PRICE = 100;
export const START_CASH = 20_000;

export interface Market {
  up: number[];
  /** prices[t][i], t = 0 là lúc mua; vòng giao dịch đầu ở t = WARMUP. Dài WARMUP + ROUNDS + 1. */
  prices: number[][];
}
export function makeMarket(seed: number): Market {
  const r = rng(seed);
  const up = shuffle(STOCK_UP, r);
  const prices = [up.map(() => START_PRICE)];
  for (let t = 1; t <= WARMUP + ROUNDS; t++) {
    prices.push(prices[t - 1].map((p, i) => p + (r() < up[i] ? 1 : -1) * [1, 3, 5][Math.floor(r() * 3)]));
  }
  return { up, prices };
}

export interface Book {
  round: number;
  cash: number;
  shares: number[];
  /** Giá vốn bình quân. */
  cost: number[];
  pgRealized: number;
  pgPaper: number;
  plRealized: number;
  plPaper: number;
}
export const newBook = (): Book => ({
  round: 0, cash: START_CASH, shares: STOCK_UP.map(() => START_SHARES), cost: STOCK_UP.map(() => START_PRICE), pgRealized: 0, pgPaper: 0, plRealized: 0, plPaper: 0,
});
export const priceAt = (m: Market, round: number): number[] => m.prices[WARMUP + round];
/** Số cổ phiếu mua (+) hoặc bán (−) từng mã trong một vòng. */
export type Orders = number[];

export function orderCheck(b: Book, prices: number[], o: Orders): { ok: boolean; cash: number } {
  const cash = b.cash - o.reduce((s, q, i) => s + q * prices[i], 0);
  return { ok: cash >= -1e-9 && o.every((q, i) => b.shares[i] + q >= 0), cash };
}

/** Khớp lệnh rồi sang vòng sau. Chỉ đếm lời lỗ ở vòng có bán, đúng cách của Odean (1998). */
export function playRound(m: Market, b: Book, o: Orders): Book {
  const px = priceAt(m, b.round);
  const chk = orderCheck(b, px, o);
  if (!chk.ok) return b;
  const n: Book = { ...b, round: b.round + 1, cash: chk.cash, shares: [...b.shares], cost: [...b.cost] };
  const sold = o.some((q) => q < 0);
  o.forEach((q, i) => {
    if (sold && b.shares[i] > 0 && px[i] !== b.cost[i]) {
      const gain = px[i] > b.cost[i];
      if (q < 0) gain ? n.pgRealized++ : n.plRealized++;
      else gain ? n.pgPaper++ : n.plPaper++;
    }
    n.shares[i] = b.shares[i] + q;
    if (q > 0) n.cost[i] = (b.shares[i] * b.cost[i] + q * px[i]) / n.shares[i];
  });
  return n;
}
export const wealth = (m: Market, b: Book): number => b.cash + b.shares.reduce((s, q, i) => s + q * priceAt(m, b.round)[i], 0);

/** PGR: tỷ lệ khoản lời được chốt. PLR: tỷ lệ khoản lỗ được cắt. null khi chưa có dữ liệu. */
export function disposition(b: Book): { pgr: number | null; plr: number | null; diff: number | null } {
  const g = b.pgRealized + b.pgPaper;
  const l = b.plRealized + b.plPaper;
  const pgr = g ? b.pgRealized / g : null;
  const plr = l ? b.plRealized / l : null;
  return { pgr, plr, diff: pgr === null || plr === null ? null : pgr - plr };
}

export type StyleId = 'hold' | 'takeProfit' | 'cutLoss';
/** Ba kiểu nhà đầu tư tự động, chỉ nhìn giá quá khứ như người chơi. */
export function styleOrders(id: StyleId, m: Market, b: Book): Orders {
  const px = priceAt(m, b.round);
  if (id === 'hold') return px.map(() => 0);
  if (id === 'takeProfit') return px.map((p, i) => (p >= b.cost[i] * 1.05 ? -b.shares[i] : 0));
  const now = WARMUP + b.round;
  const ups = px.map((_, i) => Array.from({ length: now }, (_, t) => (m.prices[t + 1][i] > m.prices[t][i] ? 1 : 0)).reduce((s: number, x) => s + x, 0) / now);
  const o = px.map((_, i) => (ups[i] < 0.5 ? -b.shares[i] : 0));
  let cash = b.cash - o.reduce((s, q, i) => s + q * px[i], 0);
  const best = ups.indexOf(Math.max(...ups));
  if (ups[best] > 0.5) {
    const q = Math.floor(cash / (px[best] * LOT)) * LOT;
    o[best] += q;
    cash -= q * px[best];
  }
  return o.map((q) => (q === 0 ? 0 : q));
}
export function playStyle(id: StyleId, m: Market): Book {
  let b = newBook();
  while (b.round < ROUNDS) b = playRound(m, b, styleOrders(id, m, b));
  return b;
}
export const START_WEALTH = START_CASH + STOCK_UP.length * START_SHARES * START_PRICE;

/* ─────────────── Bài 6: bẫy mua sắm ─────────────── */

export type TrapId = 'decoy' | 'zero' | 'relative' | 'shipping' | 'tick' | 'strike';
export const TRAPS: TrapId[] = ['decoy', 'zero', 'relative', 'shipping', 'tick', 'strike'];
export interface TrapScreen {
  trap: TrapId;
  nudged: boolean;
}
/** Mỗi bẫy xuất hiện hai lần: lượt đầu một bản, lượt sau bản kia, để hai bản của cùng một bẫy không đứng cạnh nhau. */
export function trapOrder(seed: number): TrapScreen[] {
  const r = rng(seed);
  const first = shuffle(TRAPS, r).map((trap) => ({ trap, nudged: r() < 0.5 }));
  const cut = 3;
  // Nửa đầu của lượt một đi trước trong lượt hai, nên hai bản cách nhau ít nhất ba màn
  const second = [...shuffle(first.slice(0, cut), r), ...shuffle(first.slice(cut), r)].map((s) => ({ trap: s.trap, nudged: !s.nudged }));
  return [...first, ...second];
}
/** true nếu chọn món mà cách bày hàng muốn đẩy. */
export type TrapPicks = Partial<Record<TrapId, { plain?: boolean; nudged?: boolean }>>;
export const trapped = (p: TrapPicks, id: TrapId): boolean => p[id]?.nudged === true && p[id]?.plain === false;
export const trapCount = (p: TrapPicks): number => TRAPS.filter((t) => trapped(p, t)).length;

/* ─────────────── Bài 7: thiên lệch hiện tại ─────────────── */

export const DELAY_RANGE = { lo: 1, hi: 2, steps: 6 };
/** x1: số tiền sau 3 tháng đáng bằng 1 đồng hôm nay. x2: số tiền ở tháng 15 đáng bằng 1 đồng ở tháng 12. */
export function betaDelta(x1: number, x2: number): { beta: number; delta: number; yearly: number } {
  return { beta: x2 / x1, delta: 1 / x2, yearly: x2 ** 4 - 1 };
}
export interface SavePlan {
  salary: number;
  raise: number;
  rate: number;
  /** Điểm phần trăm tăng thêm mỗi năm, chỉ khi được tăng lương. */
  stepUp: number;
  cap: number;
  delay: number;
  annualReturn: number;
  years: number;
}
/** Số dư cuối mỗi năm. Tiết kiệm gửi vào cuối tháng, lãi nhập gốc hằng tháng. */
export function savePath(p: SavePlan): number[] {
  const out = [0];
  const r = (1 + p.annualReturn) ** (1 / 12) - 1;
  let bal = 0;
  let salary = p.salary;
  for (let y = 0; y < p.years; y++) {
    const rate = y < p.delay ? 0 : Math.min(p.cap, p.rate + p.stepUp * (y - p.delay));
    for (let m = 0; m < 12; m++) bal = bal * (1 + r) + salary * rate;
    salary *= 1 + p.raise;
    out.push(bal);
  }
  return out;
}

/* ─────────────── Bài 8: chi phí chìm ─────────────── */

export type SunkPair = 'ticket' | 'course' | 'stock' | 'project';
export const SUNK_PAIRS: SunkPair[] = ['ticket', 'course', 'stock', 'project'];
export interface SunkScreen {
  pair: SunkPair;
  sunk: boolean;
}
export function sunkOrder(seed: number): SunkScreen[] {
  const r = rng(seed);
  const first = shuffle(SUNK_PAIRS, r).map((pair, i) => ({ pair, sunk: i % 2 === 0 }));
  const flip = r() < 0.5;
  const a = first.map((s) => ({ ...s, sunk: flip ? !s.sunk : s.sunk }));
  return [...a, ...a.map((s) => ({ pair: s.pair, sunk: !s.sunk }))];
}
export type SunkRatings = Partial<Record<SunkPair, { sunk?: number; free?: number }>>;
export function sunkEffect(r: SunkRatings): number {
  return mean(SUNK_PAIRS.filter((p) => r[p]?.sunk !== undefined && r[p]?.free !== undefined).map((p) => (r[p]?.sunk as number) - (r[p]?.free as number)));
}

/* ─────────────── Bài 9: hồ sơ và tổng hợp lớp ─────────────── */

export type TestId = 'anchor' | 'loss' | 'frame' | 'over' | 'disposition' | 'shopping' | 'present' | 'sunk';
export const TESTS: TestId[] = ['anchor', 'loss', 'frame', 'over', 'disposition', 'shopping', 'present', 'sunk'];
export type Results = Partial<Record<TestId, number>>;
const LETTER: Record<TestId, string> = { anchor: 'A', loss: 'L', frame: 'F', over: 'O', disposition: 'D', shopping: 'S', present: 'P', sunk: 'K' };
const RANGE: Record<TestId, [number, number]> = {
  anchor: [-3, 3], loss: [0.4, 7], frame: [0, 4], over: [0, 10], disposition: [-1, 1], shopping: [0, 6], present: [0.4, 2.1], sunk: [-100, 100],
};

/** 0 = ít, 1 = vừa, 2 = nhiều. Ngưỡng do trang đặt để người học dễ đọc kết quả. */
export function levelOf(id: TestId, v: number): 0 | 1 | 2 {
  const up = (a: number, b: number): 0 | 1 | 2 => (v < a ? 0 : v < b ? 1 : 2);
  switch (id) {
    case 'anchor': return up(0.15, 0.4);
    case 'loss': return up(1.3, 2);
    case 'frame': return up(1.5, 2.5);
    case 'over': return v >= 8 ? 0 : v >= 5 ? 1 : 2;
    case 'disposition': return up(0.05, 0.25);
    case 'shopping': return up(1.5, 3.5);
    case 'present': return v > 0.97 ? 0 : v > 0.85 ? 1 : 2;
    case 'sunk': return up(5, 20);
  }
}

/** Mã một dòng để nộp cho giảng viên, ví dụ BH1|an|A0.42|L2.1. Không chứa câu trả lời chi tiết. */
export function encodeResults(name: string, r: Results): string {
  const clean = name.replace(/[|\r\n\t]/g, ' ').trim().slice(0, 40);
  return ['BH1', clean, ...TESTS.filter((t) => Number.isFinite(r[t])).map((t) => `${LETTER[t]}${Math.round((r[t] as number) * 1000) / 1000}`)].join('|');
}
export interface ClassRow {
  name: string;
  results: Results;
}
export function parseClass(text: string): { rows: ClassRow[]; bad: number } {
  const rows: ClassRow[] = [];
  let bad = 0;
  for (const raw of text.split(/\r?\n/)) {
    if (!raw.trim()) continue;
    // Dán từ nhóm chat thường có tên người gửi đứng trước mã
    const at = raw.indexOf('BH1|');
    const parts = at < 0 ? [] : raw.slice(at).trim().split('|');
    const results: Results = {};
    for (const p of parts.slice(2)) {
      const id = TESTS.find((t) => LETTER[t] === p[0]);
      const v = /^-?\d+(\.\d+)?$/.test(p.slice(1)) ? Number(p.slice(1)) : NaN;
      if (id && v >= RANGE[id][0] && v <= RANGE[id][1]) results[id] = v;
    }
    if (Object.keys(results).length) rows.push({ name: parts[1].trim(), results });
    else bad++;
  }
  return { rows, bad };
}
export function classStats(rows: ClassRow[], id: TestId) {
  const xs = rows.map((r) => r.results[id]).filter((v): v is number => v !== undefined);
  const levels = [0, 1, 2].map((l) => xs.filter((v) => levelOf(id, v) === l).length);
  return { n: xs.length, mean: mean(xs), median: median(xs), se: sd(xs) / Math.sqrt(xs.length), levels };
}
export function classCsv(rows: ClassRow[]): string {
  // Ô bắt đầu bằng = + - @ bị bảng tính hiểu là công thức
  const cell = (s: string) => `"${(/^[=+\-@]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
  return ['name,' + TESTS.join(','), ...rows.map((r) => [cell(r.name), ...TESTS.map((t) => r.results[t] ?? '')].join(','))].join('\r\n');
}
