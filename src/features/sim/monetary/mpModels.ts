/**
 * Mô hình của Phòng Điều hành Chính sách Tiền tệ. Toán thuần, không phụ thuộc giao diện.
 *
 * Khung bán cấu trúc theo quý, rút gọn từ IMF WP/22/125 "Quarterly Projection Model for Vietnam" (2022):
 *  - IS:       ŷ_t = 0,65·ŷ_{t−1} − b2·mci_t + 0,2·ŷ*_t + ε
 *  - Tiền tệ:  mci_t = 0,5·r̂_t − 0,2·ĉ_t − 0,3·ẑ_t
 *  - Phillips: π^C_t = 0,55·E_t + 0,45·(0,8·π^C_{t−1} + 0,2·π_{t−1}) + 0,15·(0,7·ŷ_{t−1} + 0,3·ẑ_{t−1}) + ε
 *  - CPI:      π_t = 0,631·π^C_t + 0,369·π^N_t
 *  - Quy tắc:  i_t = 0,7·i_{t−1} + 0,3·[i^N + 1,1·(E − π*) + 0,2·ŷ + 0,3·(Δs − Δs^đích)]
 * Phần tự đơn giản hóa (không có trong bài IMF): kỳ vọng thích nghi theo độ tin cậy, thị trường ngoại hối, dự trữ,
 * nợ xấu; b2 mặc định gấp đôi giá trị IMF để thấy tác động trong 12 quý. Mọi lãi suất, tăng trưởng, lạm phát: %/năm.
 */

export interface MpParams {
  target: number;
  /** Tăng trưởng tiềm năng, %/năm. */
  potential: number;
  /** Lãi suất điều hành danh nghĩa trung lập. */
  neutral: number;
  /** Biên lãi cho vay so với lãi suất điều hành. */
  lendSpread: number;
  b2: number;
  /** Tốc độ truyền dẫn sang lãi cho vay mỗi quý (0–1). */
  passThrough: number;
  /** Tăng trưởng tín dụng trung lập. */
  creditNeutral: number;
  usNeutral: number;
  /** Lạm phát Mỹ. */
  usInfl: number;
  /** Biên độ tỷ giá quanh tỷ giá trung tâm, %. */
  band: number;
  /** Nhập khẩu một tháng, tỷ USD. */
  importsMonth: number;
}

export interface MpState {
  t: number;
  rate: number;
  lending: number;
  credit: number;
  gap: number;
  core: number;
  noncore: number;
  /** Lạm phát theo quý quy năm. */
  infl: number;
  /** Lạm phát so cùng kỳ (trung bình 4 quý). */
  cpi: number;
  growth: number;
  expected: number;
  cred: number;
  /** Tỷ giá trung tâm và tỷ giá ngân hàng, VND/USD. */
  central: number;
  fx: number;
  /** Độ lệch tỷ giá thực, % (dương = VND rẻ). */
  z: number;
  reserves: number;
  npl: number;
  us: number;
  /** Tỷ USD đã bán ra trong quý (âm = mua vào), gồm phần buộc phải bán để giữ biên độ. */
  sold: number;
  forced: number;
  /** Áp lực mất giá trước can thiệp, % trong quý. */
  pressure: number;
  bandBroken: boolean;
  gapHist: number[];
  inflHist: number[];
}

export interface MpDecision {
  rate: number;
  /** Đổi tỷ giá trung tâm trong quý, %. */
  crawl: number;
  /** Bán ngoại tệ, tỷ USD (âm = mua). */
  sell: number;
  /** Chỉ tiêu tín dụng, %/năm. */
  credit: number;
}

export interface MpShock {
  demand?: number;
  /** Cú sốc giá phi lõi (xăng dầu, thực phẩm, giá Nhà nước quản lý), điểm % quy năm. */
  supply?: number;
  core?: number;
  /** Đổi lãi suất Fed trong quý, điểm %. */
  us?: number;
  /** Áp lực tỷ giá từ dòng vốn, % trong quý. */
  capital?: number;
  foreign?: number;
}

export interface MpStart {
  rate: number;
  cpi: number;
  core: number;
  growth: number;
  gap: number;
  credit: number;
  central: number;
  fx: number;
  reserves: number;
  npl: number;
  us: number;
  cred: number;
}

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const mean = (a: number[]) => a.reduce((s, v) => s + v, 0) / Math.max(1, a.length);

/** 1 tỷ USD bán ra làm giảm áp lực mất giá bao nhiêu % trong quý. */
export const FX_PER_BN = 0.25;
/** Chênh 1 điểm % lãi suất với Mỹ tạo áp lực bao nhiêu % trong quý. */
export const UIP_WEIGHT = 0.35;
/** Dưới số tháng nhập khẩu này thì không còn giữ được biên độ. */
export const RESERVE_FLOOR_MONTHS = 1.5;

export function initState(s: MpStart, p: MpParams): MpState {
  const noncore = (s.cpi - 0.631 * s.core) / 0.369;
  return {
    t: 0,
    rate: s.rate,
    lending: s.rate + p.lendSpread,
    credit: s.credit,
    gap: s.gap,
    core: s.core,
    noncore,
    infl: s.cpi,
    cpi: s.cpi,
    growth: s.growth,
    expected: s.cred * p.target + (1 - s.cred) * s.cpi,
    cred: s.cred,
    central: s.central,
    fx: s.fx,
    z: 0,
    reserves: s.reserves,
    npl: s.npl,
    us: s.us,
    sold: 0,
    forced: 0,
    pressure: 0,
    bandBroken: false,
    // Lịch sử khoảng trống sao cho tăng trưởng hiện tại = tiềm năng + thay đổi khoảng trống 4 quý
    gapHist: [3, 2, 1, 0].map((k) => s.gap - ((s.growth - p.potential) * (k + 1)) / 4 + (s.growth - p.potential) / 4),
    inflHist: [s.cpi, s.cpi, s.cpi, s.cpi],
  };
}

export const reserveMonths = (s: MpState, p: MpParams) => s.reserves / p.importsMonth;

/** Kỳ vọng: phần tin mục tiêu + phần nhìn lại lạm phát vừa qua (nửa theo năm, nửa theo quý gần nhất). */
export const expectedInfl = (s: Pick<MpState, 'cred' | 'cpi' | 'infl'>, p: MpParams) => s.cred * p.target + (1 - s.cred) * (0.5 * s.cpi + 0.5 * s.infl);

/** Tiến một quý. */
export function step(s: MpState, d: MpDecision, shock: MpShock, p: MpParams): MpState {
  const us = Math.max(0, s.us + (shock.us ?? 0));
  const expected = expectedInfl(s, p);

  // Lãi suất: điều hành → cho vay, có độ trễ
  const lending = s.lending + p.passThrough * (d.rate + p.lendSpread - s.lending);
  const realGap = lending - expected - (p.neutral + p.lendSpread - p.target);

  // Tín dụng bám chỉ tiêu, chậm lại khi lãi thực cao hoặc cầu yếu
  const credit = 0.6 * s.credit + 0.4 * (d.credit + 0.4 * s.gap - 0.4 * realGap);
  const creditGap = credit - p.creditNeutral;

  // Ngoại hối: áp lực trong quý, so với biên độ quanh tỷ giá trung tâm
  const eqDrift = (p.target - p.usInfl) / 4;
  const carry = us - p.usNeutral - (d.rate - p.neutral);
  const pressure = eqDrift + UIP_WEIGHT * carry + 0.12 * (s.infl - p.target) - 0.08 * s.z + (shock.capital ?? 0);
  const central = s.central * (1 + d.crawl / 100);
  const upper = central * (1 + p.band / 100);
  const lower = central * (1 - p.band / 100);
  const want = s.fx * (1 + (pressure - FX_PER_BN * d.sell) / 100);
  let fx = want;
  let forced = 0;
  let bandBroken = false;
  if (want > upper) {
    const need = ((want / upper - 1) * 100) / FX_PER_BN;
    const usable = Math.max(0, s.reserves - d.sell - RESERVE_FLOOR_MONTHS * p.importsMonth);
    forced = Math.min(need, usable);
    fx = upper * (1 + ((need - forced) * FX_PER_BN) / 100);
    bandBroken = need - forced > 0.01;
  } else if (want < lower) {
    forced = -((1 - want / lower) * 100) / FX_PER_BN;
    fx = lower;
  }
  const sold = d.sell + forced;
  const reserves = Math.max(0, s.reserves - sold);
  const dsAnn = (fx / s.fx - 1) * 400;

  // Giá
  const rmc = 0.7 * s.gap + 0.3 * s.z;
  const core = 0.55 * expected + 0.45 * (0.8 * s.core + 0.2 * s.infl) + 0.15 * rmc + 0.03 * (dsAnn - eqDrift * 4) + (shock.core ?? 0);
  const noncore = 0.5 * expected + 0.5 * s.noncore + 0.05 * rmc + 0.08 * (dsAnn - eqDrift * 4) + (shock.supply ?? 0);
  const infl = 0.631 * core + 0.369 * noncore;
  const z = clamp(0.95 * s.z + (dsAnn + p.usInfl - infl) / 4, -20, 20);

  // Cầu
  const mci = 0.5 * realGap - 0.2 * creditGap - 0.3 * z;
  const nplDrag = 0.05 * Math.max(0, s.npl - 3);
  const gap = clamp(0.65 * s.gap - p.b2 * mci + 0.2 * (shock.foreign ?? 0) - nplDrag + (shock.demand ?? 0), -12, 12);
  const gapHist = [...s.gapHist.slice(1), gap];
  const inflHist = [...s.inflHist.slice(1), infl];
  const cpi = mean(inflHist);
  const growth = p.potential + gap - s.gapHist[0];

  // Nợ xấu tăng khi tín dụng nóng, cầu yếu, lãi thực cao
  const npl = clamp(s.npl + 0.025 * Math.max(0, creditGap) - 0.04 * gap + 0.03 * realGap - 0.02 * (s.npl - 2), 0.5, 20);

  // Độ tin cậy: lạm phát gần mục tiêu thì tăng, lệch xa hoặc vỡ biên độ thì giảm
  const dev = Math.abs(cpi - p.target);
  const cred = clamp(s.cred + (dev < 1 ? 0.03 : -0.03 * (dev - 1)) - (bandBroken ? 0.12 : 0), 0.1, 0.95);

  return { t: s.t + 1, rate: d.rate, lending, credit, gap, core, noncore, infl, cpi, growth, expected, cred, central, fx, z, reserves, npl, us, sold, forced, pressure, bandBroken, gapHist, inflHist };
}

/* ─────────────── Quy tắc ─────────────── */

export interface RuleCoef {
  smooth: number;
  infl: number;
  gap: number;
  fx: number;
}
/** Hệ số quy tắc trong bài IMF. */
export const IMF_RULE: RuleCoef = { smooth: 0.7, infl: 1.1, gap: 0.2, fx: 0.3 };

const roundQ = (v: number) => Math.round(v * 4) / 4;

/** Điều hành tự động: lãi suất theo quy tắc, tỷ giá trung tâm trượt vừa phải, tín dụng về mức trung lập. */
export function autopilot(s: MpState, p: MpParams, c: RuleCoef = IMF_RULE): MpDecision {
  const e = expectedInfl(s, p);
  const eqDrift = (p.target - p.usInfl) / 4;
  const wanted = p.neutral + (e - p.target) + c.infl * (s.cpi - p.target) + c.gap * s.gap + c.fx * 4 * (s.pressure ? s.pressure - eqDrift : 0);
  const rate = roundQ(clamp(c.smooth * s.rate + (1 - c.smooth) * wanted, 0.5, 20));
  const room = (s.fx / s.central - 1) * 100;
  const crawl = Math.round(clamp(eqDrift + (room > p.band * 0.7 ? 0.75 : 0), 0, 1.5) * 4) / 4;
  const sell = room > p.band * 0.8 && reserveMonths(s, p) > 2.5 ? 2 : 0;
  return { rate, crawl, sell, credit: Math.round(p.creditNeutral - 0.5 * (s.cpi - p.target)) };
}

export const hold = (s: MpState, credit: number): MpDecision => ({ rate: s.rate, crawl: 0, sell: 0, credit });

export function runPath(start: MpState, p: MpParams, shocks: MpShock[], policy: (s: MpState, i: number) => MpDecision): MpState[] {
  const out = [start];
  shocks.forEach((sh, i) => out.push(step(out[i], policy(out[i], i), sh, p)));
  return out;
}

/** Trạng thái cân bằng của mô hình: mọi khoảng lệch bằng 0. */
export function steadyStart(p: MpParams, cred = 0.7): MpStart {
  return { rate: p.neutral, cpi: p.target, core: p.target, growth: p.potential, gap: 0, credit: p.creditNeutral, central: 25000, fx: 25000, reserves: p.importsMonth * 3, npl: 2, us: p.usNeutral, cred };
}
const steadyDecision = (p: MpParams): MpDecision => ({ rate: p.neutral, crawl: (p.target - p.usInfl) / 4, sell: 0, credit: p.creditNeutral });

/** Phản ứng xung: chênh lệch giữa đường có thay đổi và đường cân bằng. */
export function impulse(p: MpParams, opts: { rateChange?: number; creditChange?: number; hold?: number; shocks?: MpShock[]; react?: RuleCoef | null; cred?: number; horizon?: number }) {
  const n = opts.horizon ?? 16;
  const base = steadyDecision(p);
  const s0 = initState(steadyStart(p, opts.cred), p);
  const shocks = Array.from({ length: n }, (_, i) => opts.shocks?.[i] ?? {});
  const path = runPath(s0, p, shocks, (s, i) => {
    if (opts.react) return { ...base, rate: clamp(autopilotExact(s, p, opts.react), 0, 25) };
    return { ...base, rate: base.rate + (i < (opts.hold ?? n) ? (opts.rateChange ?? 0) : 0), credit: base.credit + (i < (opts.hold ?? n) ? (opts.creditChange ?? 0) : 0) };
  });
  return path.map((s) => ({ t: s.t, rate: s.rate - p.neutral, lending: s.lending - p.neutral - p.lendSpread, gap: s.gap, cpi: s.cpi - p.target, infl: s.infl - p.target, fx: (s.fx / (25000 * (1 + base.crawl / 100) ** s.t) - 1) * 100, credit: s.credit - p.creditNeutral, cred: s.cred }));
}
/** Như autopilot nhưng không làm tròn bước 0,25, dùng cho biểu đồ phản ứng xung. */
function autopilotExact(s: MpState, p: MpParams, c: RuleCoef): number {
  const e = expectedInfl(s, p);
  return c.smooth * s.rate + (1 - c.smooth) * (p.neutral + (e - p.target) + c.infl * (s.cpi - p.target) + c.gap * s.gap);
}

/** Hạ lạm phát từ mức cao về mục tiêu bằng quy tắc: sản lượng mất và tỷ lệ hy sinh. */
export function disinflation(p: MpParams, cred: number, from: number, horizon = 24, coef: RuleCoef = IMF_RULE) {
  const base = steadyDecision(p);
  const s0 = initState({ ...steadyStart(p, cred), cpi: p.target + from, core: p.target + from, rate: p.neutral + from }, p);
  const path = runPath(s0, p, Array.from({ length: horizon }, () => ({})), (s) => ({ ...base, rate: clamp(autopilotExact(s, p, coef), 0, 30) }));
  const lost = -path.slice(1).reduce((a, s) => a + Math.min(0, s.gap) / 4, 0);
  const cut = path[0].cpi - path[horizon].cpi;
  const back = path.findIndex((s) => Math.abs(s.cpi - p.target) < 0.5);
  return { path, lost, cut, sacrifice: lost / Math.max(0.1, cut), quarters: back < 0 ? null : back };
}

/* ─────────────── Quy tắc Taylor trên số liệu lịch sử ─────────────── */

export interface TaylorCoef {
  rStar: number;
  target: number;
  aPi: number;
  aGap: number;
  trend: number;
}
export const taylorRate = (cpi: number, growth: number, c: TaylorCoef): number => Math.max(0, c.rStar + cpi + c.aPi * (cpi - c.target) + c.aGap * (growth - c.trend));
export const rmse = (a: number[], b: number[]) => Math.sqrt(mean(a.map((v, i) => (v - b[i]) ** 2)));

/* ─────────────── Tạo tiền ─────────────── */

/** Số nhân tiền m = (1 + c) / (c + rr + e). */
export const moneyMultiplier = (cash: number, required: number, excess: number) => (1 + cash) / (cash + required + excess);

/** Các vòng tạo tiền gửi từ một khoản bơm ban đầu. */
export function depositRounds(inject: number, cash: number, required: number, excess: number, rounds = 12) {
  const out: { deposit: number; reserve: number; cash: number; loan: number }[] = [];
  let money = inject;
  for (let i = 0; i < rounds; i++) {
    const deposit = money / (1 + cash);
    const held = money - deposit;
    const reserve = deposit * (required + excess);
    const loan = deposit - reserve;
    out.push({ deposit, reserve, cash: held, loan });
    money = loan;
  }
  return out;
}

/* ─────────────── Bộ ba bất khả thi ─────────────── */

/** Dự trữ theo tháng khi giữ cố định tỷ giá trong lúc lãi suất trong nước lệch khỏi mức ngang bằng. */
export function pegRun(o: { domestic: number; foreign: number; premium: number; openness: number; reserves: number; floor: number; months?: number }) {
  const gap = o.foreign + o.premium - o.domestic;
  const out = [{ m: 0, reserves: o.reserves, flow: 0 }];
  let r = o.reserves;
  let broke: number | null = null;
  for (let m = 1; m <= (o.months ?? 24); m++) {
    // Khi dự trữ vơi, người giữ VND chạy sớm hơn (kỳ vọng phá giá)
    const panic = r < o.floor * 2 ? 1 + (o.floor * 2 - r) / o.floor : 1;
    const flow = o.openness * gap * (gap > 0 ? panic : 1);
    r = Math.max(0, r - flow);
    if (broke === null && r <= o.floor) broke = m;
    out.push({ m, reserves: r, flow });
  }
  return { path: out, broke, gap };
}

/* ─────────────── Chấm điểm nhiệm kỳ ─────────────── */

export interface ScoreCard {
  total: number;
  inflation: number;
  growth: number;
  fx: number;
  stability: number;
  smooth: number;
  avgCpi: number;
  avgGrowth: number;
  fxChange: number;
  minReserveMonths: number;
}
const fall = (x: number, scale: number) => 100 * Math.exp(-((x / scale) ** 2));

/** Điểm 0–100: lạm phát 35, tăng trưởng 25, tỷ giá & dự trữ 20, an toàn tín dụng 10, ổn định chính sách 10. */
export function scorePath(path: MpState[], p: MpParams): ScoreCard {
  const q = path.slice(1);
  const start = Math.abs(path[0].cpi - p.target);
  // Khởi đầu xa mục tiêu (kịch bản 2011): chấm theo đường hạ lạm phát hợp lý trong 12 quý thay vì đòi về đích ngay
  const glide = (i: number) => (start > 3 ? p.target + (path[0].cpi - p.target) * Math.max(0.2, 1 - (i + 1) / 12) : p.target);
  const infl = fall(Math.sqrt(mean(q.map((s, i) => Math.max(0, start > 3 ? s.cpi - glide(i) : Math.abs(s.cpi - p.target)) ** 2))), start > 3 ? 3 : 1.8);
  const growth = fall(Math.sqrt(mean(q.map((s) => Math.min(0, s.gap) ** 2 + 0.5 * Math.max(0, s.gap) ** 2))), 2);
  const years = q.length / 4;
  const fxChange = ((q[q.length - 1].fx / path[0].fx) ** (1 / years) - 1) * 100;
  const minM = Math.min(...q.map((s) => reserveMonths(s, p)));
  const startM = reserveMonths(path[0], p);
  const broken = q.filter((s) => s.bandBroken).length;
  const fx = Math.max(0, 0.5 * fall(Math.max(0, Math.abs(fxChange) - 3), 4) + 0.5 * Math.min(100, (minM / startM) * 100) - 25 * broken);
  const stability = fall(Math.max(0, Math.max(...q.map((s) => s.npl)) - path[0].npl), 2.5);
  const smooth = fall(mean(q.map((s, i) => Math.abs(s.rate - path[i].rate))), 1.5);
  // Nhiệm kỳ chống lạm phát phi mã: lạm phát 50, tăng trưởng 10
  const [wi, wg] = start > 3 ? [0.5, 0.1] : [0.35, 0.25];
  const total = wi * infl + wg * growth + 0.2 * fx + 0.1 * stability + 0.1 * smooth;
  return { total, inflation: infl, growth, fx, stability, smooth, avgCpi: mean(q.map((s) => s.cpi)), avgGrowth: mean(q.map((s) => s.growth)), fxChange, minReserveMonths: minM };
}
