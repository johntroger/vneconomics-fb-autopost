/**
 * Toán thuần của Phòng Thí nghiệm Khởi nghiệp & Gọi vốn. Không phụ thuộc giao diện, có test ở tests/startup_lab.test.mjs.
 * Tiền tính bằng đồng, trừ trò chơi điều hành (bài 8) tính bằng tỷ đồng.
 */

export const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

/** Bộ sinh số ngẫu nhiên có hạt giống: cùng hạt giống thì cùng kết quả. */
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

/* ─────────────── Bài 1: dòng tiền ─────────────── */

export interface CashPlan {
  cash: number;
  /** Doanh thu tháng gần nhất. */
  revenue: number;
  /** Tăng trưởng doanh thu mỗi tháng (%). */
  growth: number;
  /** Mỗi tháng tốc độ tăng trưởng giảm đi bao nhiêu phần trăm của chính nó. */
  decay: number;
  /** Biên lãi gộp (%). */
  margin: number;
  /** Chi phí cố định mỗi tháng: lương, mặt bằng, marketing. */
  fixed: number;
  /** Khách trả tiền chậm bao nhiêu ngày. */
  collectDays: number;
}

export interface CashRow {
  month: number;
  revenue: number;
  collected: number;
  cogs: number;
  fixed: number;
  profit: number;
  flow: number;
  cash: number;
}

export interface CashResult {
  rows: CashRow[];
  /** Tháng đầu tiên tiền âm; null khi không hết tiền trong khoảng xét. */
  outMonth: number | null;
  /** Tháng đầu tiên có lãi. */
  profitMonth: number | null;
  /** Tiền tối thiểu phải gọi thêm để không âm. */
  gap: number;
  /** Tiền mặt thấp nhất và tháng đó. */
  low: { month: number; cash: number };
  /** Tiền đốt ròng 12 tháng chia doanh thu năm hóa tăng thêm; null khi không đốt hoặc không tăng. */
  burnMultiple: number | null;
  /** Lượng tiền đốt tháng đầu. */
  burnNow: number;
}

export function cashflow(p: CashPlan, months = 36): CashResult {
  const g0 = p.growth / 100;
  const keep = 1 - p.decay / 100;
  const m = p.margin / 100;
  const rev: number[] = [p.revenue];
  let g = g0;
  for (let t = 1; t <= months; t++) {
    rev.push(rev[t - 1] * (1 + g));
    g *= keep;
  }
  const at = (t: number): number => (t >= 0 ? rev[t] : p.revenue / (1 + g0) ** -t);
  const lag = p.collectDays / 30;
  const whole = Math.floor(lag);
  const part = lag - whole;
  const rows: CashRow[] = [{ month: 0, revenue: p.revenue, collected: 0, cogs: 0, fixed: 0, profit: 0, flow: 0, cash: p.cash }];
  let cash = p.cash;
  let outMonth: number | null = null;
  let profitMonth: number | null = null;
  let low = { month: 0, cash };
  for (let t = 1; t <= months; t++) {
    const collected = at(t - whole) * (1 - part) + at(t - whole - 1) * part;
    const cogs = rev[t] * (1 - m);
    const flow = collected - cogs - p.fixed;
    const profit = rev[t] * m - p.fixed;
    cash += flow;
    if (cash < 0 && outMonth === null) outMonth = t;
    if (profit >= 0 && profitMonth === null) profitMonth = t;
    if (cash < low.cash) low = { month: t, cash };
    rows.push({ month: t, revenue: rev[t], collected, cogs, fixed: p.fixed, profit, flow, cash });
  }
  const n = Math.min(12, months);
  const burn = p.cash - rows[n].cash;
  const newAnnual = (rev[n] - rev[0]) * 12;
  return { rows, outMonth, profitMonth, gap: Math.max(0, -low.cash), low, burnMultiple: burn > 0 && newAnnual > 0 ? burn / newAnnual : null, burnNow: Math.max(0, -rows[1].flow) };
}

/* ─────────────── Bài 2: chia cổ phần sáng lập ─────────────── */

export interface Founder {
  name: string;
  /** Điểm 0–10 theo từng tiêu chí. */
  scores: number[];
}

/** Chia theo điểm có trọng số; trả về % cho từng người. */
export function founderSplit(founders: Founder[], weights: number[]): number[] {
  const raw = founders.map((f) => f.scores.reduce((s, v, i) => s + v * (weights[i] ?? 0), 0));
  const total = raw.reduce((s, v) => s + v, 0);
  return total > 0 ? raw.map((v) => (v / total) * 100) : founders.map(() => 100 / founders.length);
}

/** Phần cổ phần đã được giữ hẳn (0–1) sau số tháng làm việc. */
export function vested(months: number, total: number, cliff: number): number {
  if (total <= 0) return 1;
  if (months < cliff) return 0;
  return clamp(months / total, 0, 1);
}

/** Một người rời đi: phần chưa giữ hẳn bị thu hồi và hủy, tỷ lệ của mọi người tính lại. */
export function afterLeave(shares: number[], leaver: number, keep: number): number[] {
  const kept = shares.map((s, i) => (i === leaver ? s * keep : s));
  const total = kept.reduce((s, v) => s + v, 0);
  return total > 0 ? kept.map((v) => (v / total) * 100) : kept;
}

/* ─────────────── Bài 3: định giá ─────────────── */

export interface VcMethod {
  exitRevenue: number;
  /** Bội số giá trị trên doanh thu lúc bán. */
  multiple: number;
  years: number;
  /** Lợi suất mỗi năm nhà đầu tư đòi (%). */
  irr: number;
  invest: number;
  /** Phần bị pha loãng ở các vòng sau (%). */
  futureDilution: number;
}

export interface VcValue { exit: number; post: number; pre: number; share: number; moic: number }

export function vcMethod(p: VcMethod): VcValue {
  const exit = p.exitRevenue * p.multiple;
  const moic = (1 + p.irr / 100) ** p.years;
  const post = (exit * (1 - p.futureDilution / 100)) / moic;
  return { exit, post, pre: post - p.invest, share: post > 0 ? (p.invest / post) * 100 : Infinity, moic };
}

/** Ba kịch bản có xác suất; xác suất tự chuẩn hóa về 100%. */
export function scenarioValue(cases: { prob: number; exit: number }[], years: number, rate: number): number {
  const total = cases.reduce((s, c) => s + c.prob, 0);
  if (total <= 0) return 0;
  return cases.reduce((s, c) => s + (c.prob / total) * c.exit, 0) / (1 + rate / 100) ** years;
}

export interface DcfInput {
  /** Doanh thu năm hiện tại. */
  revenue: number;
  /** Tăng trưởng năm đầu (%), giảm đều về tăng trưởng dài hạn ở năm cuối. */
  growth: number;
  /** Biên dòng tiền tự do năm đầu và năm cuối (%). */
  marginStart: number;
  marginEnd: number;
  rate: number;
  terminalGrowth: number;
  years: number;
}

export interface DcfResult { value: number; terminalPct: number; rows: { year: number; revenue: number; fcf: number; pv: number }[] }

export function dcf(p: DcfInput): DcfResult {
  const r = p.rate / 100;
  const gT = p.terminalGrowth / 100;
  const rows: DcfResult['rows'] = [];
  let rev = p.revenue;
  let sum = 0;
  for (let y = 1; y <= p.years; y++) {
    const k = p.years === 1 ? 1 : (y - 1) / (p.years - 1);
    rev *= 1 + (p.growth + (p.terminalGrowth - p.growth) * k) / 100;
    const fcf = (rev * (p.marginStart + (p.marginEnd - p.marginStart) * k)) / 100;
    const pv = fcf / (1 + r) ** y;
    sum += pv;
    rows.push({ year: y, revenue: rev, fcf, pv });
  }
  if (r <= gT) return { value: NaN, terminalPct: NaN, rows };
  const terminal = (rows[p.years - 1].fcf * (1 + gT)) / (r - gT) / (1 + r) ** p.years;
  const value = sum + terminal;
  return { value, terminalPct: value > 0 ? (terminal / value) * 100 : NaN, rows };
}

/* ─────────────── Bài 4: SAFE và vay chuyển đổi ─────────────── */

export type NoteKind = 'safePost' | 'safePre' | 'note';

export interface Convertible {
  kind: NoteKind;
  amount: number;
  /** Trần định giá; 0 là không có trần. */
  cap: number;
  /** Chiết khấu so với giá vòng sau (%). */
  discount: number;
  /** Chỉ dùng cho vay chuyển đổi. */
  interest: number;
  months: number;
}

export interface PricedRound {
  pre: number;
  invest: number;
  /** Quỹ cổ phần nhân viên phải đạt sau vòng này (%). 0 là không mở thêm. */
  poolPost: number;
}

export interface ConversionResult {
  price: number;
  holders: { founders: number; pool: number; converts: number[]; investor: number };
  /** Tỷ lệ % theo cùng thứ tự. */
  pct: { founders: number; pool: number; converts: number[]; investor: number };
  convertPrice: number[];
  /** Điều kiện nào quyết định giá chuyển đổi. */
  by: ('cap' | 'discount' | 'round')[];
}

/** Giải đồng thời giá vòng mới, số cổ phần chuyển đổi và quỹ nhân viên mở thêm. Trả null khi điều khoản vô lý. */
export function convertRound(founders: number, pool: number, notes: Convertible[], round: PricedRound): ConversionResult | null {
  const base = founders + pool;
  const target = round.poolPost / 100;
  const s = notes.map(() => 0);
  let topUp = 0;
  let price = round.pre / base;
  let by: ConversionResult['by'] = notes.map(() => 'round');
  let cp = notes.map(() => price);
  for (let it = 0; it < 5000; it++) {
    const conv = s.reduce((a, b) => a + b, 0);
    const nextPrice = round.pre / (base + conv + topUp);
    let diff = Math.abs(nextPrice - price) / nextPrice;
    price = nextPrice;
    by = [];
    cp = notes.map((n) => {
      const capPrice = n.cap > 0 ? n.cap / (n.kind === 'safePost' ? base + conv : base) : Infinity;
      const discPrice = price * (1 - n.discount / 100);
      const p = Math.min(capPrice, discPrice);
      by.push(capPrice < discPrice ? 'cap' : n.discount > 0 ? 'discount' : 'round');
      return p;
    });
    notes.forEach((n, i) => {
      const owed = n.kind === 'note' ? n.amount * (1 + (n.interest / 100) * (n.months / 12)) : n.amount;
      const next = owed / cp[i];
      diff = Math.max(diff, Math.abs(next - s[i]) / Math.max(1, next));
      s[i] = next;
    });
    const newShares = round.invest / price;
    const others = founders + s.reduce((a, b) => a + b, 0) + newShares;
    const nextTop = target > 0 ? Math.max(0, (target * (others + pool) - pool) / (1 - target)) : 0;
    diff = Math.max(diff, Math.abs(nextTop - topUp) / base);
    topUp = nextTop;
    if (![price, ...s, topUp].every(Number.isFinite) || base + topUp > 1e6 * base) return null;
    if (diff < 1e-12) {
      const inv = round.invest / price;
      const total = base + topUp + s.reduce((a, b) => a + b, 0) + inv;
      const pc = (v: number) => (v / total) * 100;
      return {
        price,
        holders: { founders, pool: pool + topUp, converts: [...s], investor: inv },
        pct: { founders: pc(founders), pool: pc(pool + topUp), converts: s.map(pc), investor: pc(inv) },
        convertPrice: cp,
        by,
      };
    }
  }
  return null;
}

/* ─────────────── Bài 5: pha loãng qua các vòng ─────────────── */

export type AntiDilution = 'none' | 'average' | 'ratchet';

export interface Round { name: string; pre: number; invest: number; poolPost: number }

export interface CapRow {
  round: string;
  price: number;
  post: number;
  /** Tỷ lệ % của sáng lập, quỹ nhân viên và từng nhà đầu tư theo thứ tự vòng. */
  founders: number;
  pool: number;
  investors: number[];
  founderValue: number;
  /** Sáng lập mất bao nhiêu phần trăm số đang có trong vòng này. */
  dilution: number;
  down: boolean;
}

export const START_SHARES = 10_000_000;

export function capTable(rounds: Round[], startPool: number, anti: AntiDilution): CapRow[] {
  const founders = START_SHARES;
  let pool = (founders * startPool) / (100 - startPool);
  const inv: { shares: number; price: number }[] = [];
  const out: CapRow[] = [{ round: '', price: 0, post: 0, founders: 100 - startPool, pool: startPool, investors: [], founderValue: 0, dilution: 0, down: false }];
  for (const r of rounds) {
    const before = founders + pool + inv.reduce((s, i) => s + i.shares, 0);
    const target = r.poolPost / 100;
    let price = r.pre / before;
    let topUp = 0;
    let extra = inv.map(() => 0);
    // Giá mới chia cho cả phần quỹ mở thêm và phần bù chống pha loãng, nên lặp tới khi khớp
    for (let it = 0; it < 4000; it++) {
      const ex = extra.reduce((s, v) => s + v, 0);
      const p = r.pre / (before + topUp + ex);
      const fresh = r.invest / p;
      const nextTop = target > 0 ? Math.max(0, (target * (before + ex + fresh) - pool) / (1 - target)) : 0;
      const nextExtra = inv.map((i) => {
        if (anti === 'none' || p >= i.price) return 0;
        const adj = anti === 'ratchet' ? p : i.price * ((before + r.invest / i.price) / (before + fresh));
        return i.shares * (i.price / adj - 1);
      });
      const diff = Math.abs(p - price) / p + Math.abs(nextTop - topUp) / before + nextExtra.reduce((s, v, k) => s + Math.abs(v - extra[k]), 0) / before;
      price = p;
      topUp = topUp + (nextTop - topUp) * 0.7;
      extra = extra.map((v, k) => v + (nextExtra[k] - v) * 0.7);
      if (diff < 1e-12) break;
      if (!Number.isFinite(p) || p < 1e-9) break;
    }
    const down = inv.length > 0 && price < inv[inv.length - 1].price;
    inv.forEach((i, k) => {
      if (extra[k] > 0) {
        i.price = (i.price * i.shares) / (i.shares + extra[k]);
        i.shares += extra[k];
      }
    });
    pool += topUp;
    inv.push({ shares: r.invest / price, price });
    const total = founders + pool + inv.reduce((s, i) => s + i.shares, 0);
    const prev = out[out.length - 1].founders;
    const pct = (founders / total) * 100;
    out.push({ round: r.name, price, post: r.pre + r.invest, founders: pct, pool: (pool / total) * 100, investors: inv.map((i) => (i.shares / total) * 100), founderValue: (pct / 100) * (r.pre + r.invest), dilution: (1 - pct / prev) * 100, down });
  }
  return out;
}

/* ─────────────── Bài 6: chia tiền khi bán công ty ─────────────── */

export type PrefType = 'non' | 'full' | 'capped';

export interface Preferred {
  name: string;
  invested: number;
  /** % cổ phần khi chuyển đổi. */
  pct: number;
  multiple: number;
  type: PrefType;
  /** Trần tổng nhận với loại tham dự có trần (lần số vốn). */
  capX: number;
}

export interface ExitResult { common: number; preferred: number[]; converted: boolean[] }

/** Chia tiền với danh sách ai đã chuyển sang cổ phần thường. Vòng sau đứng trước khi xếp hạng. */
function splitExit(exit: number, commonPct: number, prefs: Preferred[], converted: boolean[], seniority: 'stacked' | 'equal'): ExitResult {
  const got = prefs.map(() => 0);
  let left = Math.max(0, exit);
  const claims = prefs.map((p, i) => (converted[i] ? 0 : p.invested * p.multiple));
  if (seniority === 'equal') {
    const total = claims.reduce((s, v) => s + v, 0);
    const k = total > 0 ? Math.min(1, left / total) : 0;
    claims.forEach((c, i) => (got[i] = c * k));
    left -= total * k;
  } else {
    for (let i = prefs.length - 1; i >= 0; i--) {
      got[i] = Math.min(claims[i], left);
      left -= got[i];
    }
  }
  // Phần còn lại chia theo tỷ lệ; loại có trần dừng khi chạm trần rồi chia tiếp cho người còn lại
  let common = 0;
  const open = prefs.map((p, i) => converted[i] || p.type !== 'non');
  for (let guard = 0; guard <= prefs.length + 1 && left > 1e-6; guard++) {
    const weight = commonPct + prefs.reduce((s, p, i) => s + (open[i] ? p.pct : 0), 0);
    if (weight <= 0) break;
    let step = left;
    prefs.forEach((p, i) => {
      if (open[i] && !converted[i] && p.type === 'capped') step = Math.min(step, (Math.max(0, p.invested * p.capX - got[i]) * weight) / p.pct);
    });
    common += (step * commonPct) / weight;
    prefs.forEach((p, i) => {
      if (open[i]) got[i] += (step * p.pct) / weight;
    });
    left -= step;
    prefs.forEach((p, i) => {
      if (open[i] && !converted[i] && p.type === 'capped' && got[i] >= p.invested * p.capX - 1e-3) open[i] = false;
    });
  }
  return { common, preferred: got, converted: [...converted] };
}

/** Mỗi nhà đầu tư tự chọn giữ ưu đãi hay chuyển sang cổ phần thường, lặp tới khi không ai muốn đổi. */
export function exitWaterfall(exit: number, prefs: Preferred[], seniority: 'stacked' | 'equal' = 'stacked'): ExitResult {
  const commonPct = Math.max(0, 100 - prefs.reduce((s, p) => s + p.pct, 0));
  const conv = prefs.map(() => false);
  let cur = splitExit(exit, commonPct, prefs, conv, seniority);
  for (let guard = 0; guard < prefs.length * 2 + 2; guard++) {
    let changed = false;
    for (let i = 0; i < prefs.length; i++) {
      if (conv[i] || prefs[i].type === 'full') continue;
      const tryConv = conv.map((c, k) => (k === i ? true : c));
      const alt = splitExit(exit, commonPct, prefs, tryConv, seniority);
      if (alt.preferred[i] > cur.preferred[i] + 1e-3) {
        conv[i] = true;
        cur = alt;
        changed = true;
      }
    }
    if (!changed) break;
  }
  return cur;
}

/* ─────────────── Bài 7: danh mục của quỹ ─────────────── */

/** [trên, dưới, tỷ lệ %]: các mốc 65/25/6/4 theo Correlation Ventures (2004–2013); chia nhỏ nhóm trên 10 lần là giả định. */
export const RETURN_BUCKETS: [number, number, number][] = [
  [0, 1, 65],
  [1, 5, 25],
  [5, 10, 6],
  [10, 20, 2.5],
  [20, 50, 1.1],
  [50, 120, 0.4],
];

export function drawMultiple(r: () => number): number {
  let u = r() * 100;
  for (const [lo, hi, w] of RETURN_BUCKETS) {
    if (u < w) {
      const v = r();
      // Nhóm lỗ: phần lớn mất gần hết; nhóm lời: rải theo log nên lệch về mốc dưới
      return lo === 0 ? v ** 2.5 : lo * (hi / lo) ** v;
    }
    u -= w;
  }
  return 0;
}

export interface FundInput { companies: number; feePct: number; feeYears: number; carryPct: number; seed: number; runs?: number }
export interface FundResult {
  /** Bội số quỹ trả lại nhà đầu tư, đã trừ phí và phần chia lãi, xếp tăng dần. */
  nets: number[];
  p10: number; median: number; p90: number; mean: number;
  lossPct: number; triplePct: number;
  /** Trung bình phần giá trị do một công ty tốt nhất đem lại (%). */
  topShare: number;
}

export function simulateFund(p: FundInput): FundResult {
  const r = rng(p.seed);
  const runs = p.runs ?? 3000;
  const investable = 1 - (p.feePct / 100) * p.feeYears;
  const nets: number[] = [];
  let top = 0;
  for (let k = 0; k < runs; k++) {
    let sum = 0;
    let best = 0;
    for (let i = 0; i < p.companies; i++) {
      const m = drawMultiple(r);
      sum += m;
      if (m > best) best = m;
    }
    const gross = (sum / p.companies) * investable;
    nets.push(gross > 1 ? 1 + (gross - 1) * (1 - p.carryPct / 100) : gross);
    top += sum > 0 ? best / sum : 0;
  }
  nets.sort((a, b) => a - b);
  const q = (x: number) => nets[Math.min(runs - 1, Math.floor(x * runs))];
  return { nets, p10: q(0.1), median: q(0.5), p90: q(0.9), mean: nets.reduce((s, v) => s + v, 0) / runs, lossPct: (nets.filter((v) => v < 1).length / runs) * 100, triplePct: (nets.filter((v) => v >= 3).length / runs) * 100, topShare: (top / runs) * 100 };
}

/** Công ty phải bán được bao nhiêu để khoản đầu tư đạt bội số mong muốn, sau pha loãng. */
export const exitNeeded = (invest: number, sharePct: number, futureDilution: number, multiple: number): number => (invest * multiple) / ((sharePct / 100) * (1 - futureDilution / 100));

/* ─────────────── Bài 8: 12 quý điều hành startup (tỷ đồng) ─────────────── */

export const GAME_QUARTERS = 12;
export const GAME_CASH = 4;

export type GameEvent = 'calm' | 'viral' | 'rival' | 'quit' | 'winter' | 'boom' | 'bigClient' | 'outage' | 'aiCost';
export type GameScenario = 'steady' | 'winter' | 'race';

export const GAME_DECKS: Record<GameScenario, GameEvent[]> = {
  steady: ['calm', 'viral', 'calm', 'quit', 'calm', 'bigClient', 'boom', 'calm', 'outage', 'calm', 'aiCost', 'calm'],
  winter: ['calm', 'calm', 'winter', 'winter', 'quit', 'winter', 'calm', 'bigClient', 'aiCost', 'calm', 'boom', 'calm'],
  race: ['viral', 'calm', 'rival', 'boom', 'quit', 'calm', 'rival', 'calm', 'outage', 'rival', 'calm', 'bigClient'],
};

/** Giá mỗi khách mỗi tháng (triệu đồng). */
export type Price = 1 | 1.5 | 2.5;

export interface GameDecision {
  /** Số kỹ sư, thiết kế tuyển thêm (âm là cắt giảm). */
  hire: number;
  /** Tiền quảng bá trong quý (tỷ). */
  marketing: number;
  price: Price;
  /** % cổ phần bán trong quý này; 0 là không gọi vốn. */
  sell: number;
}

export interface GameRow {
  quarter: number; event: GameEvent; decision: GameDecision;
  revenue: number; flow: number; cash: number; customers: number; product: number; team: number; founder: number; value: number; raised: number; churn: number;
}

export interface GameState {
  quarter: number; cash: number; customers: number; product: number; team: number;
  /** % cổ phần của đội sáng lập. */
  founder: number;
  /** Tổng vốn đã gọi, được hoàn trước khi chia (ưu tiên 1 lần). */
  prefs: number;
  value: number; lastRevenue: number; growth: number; dead: boolean; log: GameRow[];
}

/** Chi phí một người mỗi quý: 25 triệu mỗi tháng gồm lương, bảo hiểm, công cụ. */
export const PERSON_COST = 0.075;
/** Chi phí nền mỗi quý: hai nhà sáng lập, văn phòng, pháp lý. */
export const BASE_COST = 0.35;

export const gameStart = (): GameState => ({ quarter: 0, cash: GAME_CASH, customers: 160, product: 30, team: 5, founder: 90, prefs: 0, value: 20, lastRevenue: 0.72, growth: 0, dead: false, log: [] });

const MARKET: Record<GameEvent, number> = { calm: 1, viral: 1.1, rival: 0.9, quit: 1, winter: 0.55, boom: 1.4, bigClient: 1.05, outage: 0.9, aiCost: 1 };

/** Định giá trước vòng gọi vốn nếu mở vòng ngay trong quý có sự kiện này. */
export function offer(s: GameState, event: GameEvent): { pre: number; ok: boolean; runway: number } {
  const burn = lastBurn(s);
  const runway = burn > 0 ? s.cash / burn : Infinity;
  const annual = s.lastRevenue * 4;
  const mult = clamp(5 + s.growth * 25, 3, 13);
  const story = 0.1 * s.product + 5;
  // Sắp hết tiền thì nhà đầu tư ép giá
  const squeeze = runway < 2 ? 0.6 : runway < 3 ? 0.85 : 1;
  const pre = (annual * mult + story) * MARKET[event] * squeeze;
  const ok = runway >= 1.5 && s.product >= 35 && (s.growth >= 0.04 || annual >= 40) && !(event === 'winter' && s.growth < 0.15);
  return { pre, ok, runway };
}

export const lastBurn = (s: GameState): number => {
  const r = s.log[s.log.length - 1];
  return r ? Math.max(0, r.raised - r.flow) : BASE_COST + s.team * PERSON_COST - s.lastRevenue * 0.75;
};

export const priceChurn: Record<Price, number> = { 1: 0.9, 1.5: 1, 2.5: 1.15 };
export const priceDemand: Record<Price, number> = { 1: 1.25, 1.5: 1, 2.5: 0.55 };

export function gameStep(s: GameState, raw: GameDecision, event: GameEvent): GameState {
  if (s.dead || s.quarter >= GAME_QUARTERS) return s;
  const d: GameDecision = { hire: Math.round(clamp(raw.hire, -s.team, 12)), marketing: clamp(raw.marketing, 0, 8), price: raw.price, sell: clamp(raw.sell, 0, 30) };
  const deal = offer(s, event);
  const raised = d.sell > 0 && deal.ok ? (deal.pre * d.sell) / (100 - d.sell) : 0;
  const quit = event === 'quit' ? Math.max(1, Math.round(s.team * 0.2)) : 0;
  const team = Math.max(0, s.team + d.hire - quit);
  // Người mới chỉ làm được một nửa trong quý đầu; sa thải làm chậm cả đội
  const hands = Math.max(0, team - Math.max(0, d.hire) * 0.5) * (d.hire < 0 ? 0.85 : 1);
  const product = clamp(s.product + 4.2 * Math.sqrt(hands) * (1 - s.product / 115) - 3 - (event === 'rival' ? 3 : 0) - (event === 'outage' ? 7 : 0), 0, 100);
  const churn = clamp((0.25 - 0.2 * (product / 100)) * priceChurn[d.price] + (event === 'outage' ? 0.08 : 0) + (event === 'rival' ? 0.03 : 0), 0.02, 0.6);
  // Chi phí có một khách (triệu): giảm khi sản phẩm tốt, tăng khi đổ tiền quá nhanh so với quy mô
  const crowd = 1 + d.marketing / (0.8 + s.customers / 700);
  const cac = (6.5 * crowd * (event === 'rival' ? 1.25 : 1)) / ((0.35 + product / 100) * (event === 'viral' ? 1.6 : 1));
  const paid = ((d.marketing * 1000) / cac) * priceDemand[d.price];
  const word = s.customers * 0.2 * (product / 100) ** 2 * priceDemand[d.price] * (event === 'viral' ? 1.6 : 1);
  const customers = Math.max(0, s.customers * (1 - churn) + paid + word + (event === 'bigClient' ? (product >= 60 ? 90 : 25) : 0));
  const revenue = (((s.customers + customers) / 2) * d.price * 3) / 1000;
  const margin = event === 'aiCost' ? 0.62 : 0.75;
  const severance = d.hire < 0 ? -d.hire * PERSON_COST * 0.7 : 0;
  const flow = revenue * margin - team * PERSON_COST - BASE_COST - customers * 0.0004 - d.marketing - severance + raised;
  const cash = s.cash + flow;
  const growth = s.lastRevenue > 0 ? clamp(revenue / s.lastRevenue - 1, -0.6, 1.5) : 0;
  const founder = raised > 0 ? s.founder * (1 - d.sell / 100) : s.founder;
  const prefs = s.prefs + raised;
  const next: GameState = { quarter: s.quarter + 1, cash, customers, product, team, founder, prefs, value: 0, lastRevenue: revenue, growth, dead: cash < 0, log: s.log };
  const annual = revenue * 4;
  // Giá trị cuối kỳ dùng mức thị trường bình thường để điểm không phụ thuộc may rủi của quý cuối
  next.value = next.dead ? 0 : annual * clamp(5 + growth * 25, 3, 13) + 0.1 * product + 5 + Math.max(0, cash) * 0.5;
  next.log = [...s.log, { quarter: next.quarter, event, decision: d, revenue, flow, cash, customers, product, team, founder, value: next.value, raised, churn }];
  return next;
}

export interface GameScore { score: number; stake: number; value: number; stakePts: number; growthPts: number; safePts: number; quarters: number }

/** 100 điểm: tài sản của nhà sáng lập (60), doanh thu năm hóa (25), số quý còn tiền (15). */
export function gameScore(s: GameState): GameScore {
  const burn = lastBurn(s);
  const quarters = burn > 0 ? s.cash / burn : 99;
  // Nhà đầu tư giữ ưu tiên 1 lần hoặc chuyển đổi, tùy cách nào lợi hơn
  const stake = s.dead ? 0 : Math.max(0, Math.min((s.founder / 100) * s.value, Math.max(0, s.value - s.prefs)));
  const stakePts = 60 * clamp(stake / 150, 0, 1) ** 0.6;
  const growthPts = 25 * clamp((s.lastRevenue * 4) / 40, 0, 1);
  const safePts = 15 * clamp(quarters / 6, 0, 1);
  return s.dead ? { score: 0, stake: 0, value: 0, stakePts: 0, growthPts: 0, safePts: 0, quarters: 0 } : { score: stakePts + growthPts + safePts, stake, value: s.value, stakePts, growthPts, safePts, quarters };
}

export type BotId = 'burner' | 'frugal' | 'builder';
export type BotPolicy = (s: GameState, event: GameEvent) => GameDecision;

export const BOTS: Record<BotId, BotPolicy> = {
  // Đổ tiền quảng bá khi sản phẩm còn yếu, chỉ nghĩ tới gọi vốn khi gần cạn
  burner: (s) => ({ hire: s.quarter < 3 ? 2 : 0, marketing: s.quarter < 2 ? 0.8 : 1.4, price: 1, sell: s.cash < 2 ? 25 : 0 }),
  // Không gọi vốn, chỉ tiêu tiền kiếm được
  frugal: (s) => ({ hire: s.quarter === 0 ? -1 : s.cash > 4 && s.quarter % 2 === 0 ? 1 : 0, marketing: clamp(0.08 * s.cash, 0.1, 1.5), price: 1.5, sell: 0 }),
  // Làm sản phẩm trước, gọi vốn khi còn nhiều tháng, rồi mới tăng tốc
  builder: (s, e) => {
    const o = offer(s, e);
    const good = o.ok && e !== 'winter';
    const sell = good && ((s.prefs === 0 && s.quarter >= 2) || (s.log.filter((r) => r.raised > 0).length === 1 && s.quarter >= 6 && o.pre > 50)) ? 20 : 0;
    return { hire: s.quarter < 2 ? 1 : s.cash > 6 ? 2 : 0, marketing: s.product < 40 ? 0.3 : clamp(s.cash * 0.17, 0.3, 4), price: 1.5, sell };
  },
};

export function playBot(scenario: GameScenario, policy: BotPolicy): GameState {
  let s = gameStart();
  for (const e of GAME_DECKS[scenario]) s = gameStep(s, policy(s, e), e);
  return s;
}
