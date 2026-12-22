/**
 * Mô hình thuần của Phòng Thí nghiệm Tài chính cá nhân (không React, chạy được trong Node test).
 * Tiền tính bằng VND, lãi suất truyền vào dạng %/năm trừ khi ghi khác.
 */
import { BASE_SALARY, CPI_YEARS, INSURANCE, REAL_RETURNS, REGION1_MIN_WAGE, TAX, type RuleYear } from './pfData.ts';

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

function gauss(r: () => number): number {
  return Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
}

/* ─────────────── Bài 1: lương thực nhận ─────────────── */

export function pitOf(taxable: number): number {
  let tax = 0;
  let lo = 0;
  for (const [hi, rate] of TAX.brackets) {
    if (taxable <= lo) break;
    tax += (Math.min(taxable, hi) - lo) * rate;
    lo = hi;
  }
  return tax;
}

export interface NetSalary {
  gross: number;
  bhxh: number;
  bhyt: number;
  bhtn: number;
  insurance: number;
  deductions: number;
  taxable: number;
  pit: number;
  net: number;
  /** Thuế suất bậc cao nhất đang chịu (0 khi chưa phải nộp thuế). */
  topRate: number;
}

export function netSalary(gross: number, dependants: number, year: RuleYear = 2026): NetSalary {
  const cap = 20 * BASE_SALARY;
  const bhxh = Math.min(gross, cap) * INSURANCE.bhxh;
  const bhyt = Math.min(gross, cap) * INSURANCE.bhyt;
  const bhtn = Math.min(gross, 20 * REGION1_MIN_WAGE[year]) * INSURANCE.bhtn;
  const insurance = bhxh + bhyt + bhtn;
  const deductions = TAX.personalDeduction + dependants * TAX.dependantDeduction;
  const taxable = Math.max(0, gross - insurance - deductions);
  const pit = pitOf(taxable);
  const topRate = taxable > 0 ? (TAX.brackets.find(([hi]) => taxable <= hi)?.[1] ?? 0) : 0;
  return { gross, bhxh, bhyt, bhtn, insurance, deductions, taxable, pit, net: gross - insurance - pit, topRate };
}

/* ─────────────── Bài 2: quỹ khẩn cấp ─────────────── */

export interface EmergencyInput {
  net: number;
  expenses: number;
  /** Xác suất mất việc trong một năm (0–1). */
  jobLoss: number;
  /** Số tháng tìm việc trung bình. */
  jobMonths: number;
  /** Xác suất có một khoản chi lớn bất ngờ trong một năm (0–1). */
  shock: number;
  /** Quy mô trung bình của khoản chi đó. */
  shockSize: number;
  /** Đã đóng bảo hiểm thất nghiệp ≥ 12 tháng: nhận 60% lương đóng, tối đa 5 lần lương tối thiểu vùng, 3 tháng. */
  unemploymentInsurance: boolean;
  gross: number;
}

export interface EmergencyPoint {
  months: number;
  /** Tỷ lệ kịch bản có lúc phải đi vay trong 5 năm. */
  borrowProb: number;
  /** Khoản vay đỉnh trung bình của các kịch bản phải vay. */
  avgPeakDebt: number;
}

export const unemploymentBenefit = (gross: number, year: RuleYear = 2026): number => Math.min(0.6 * gross, 5 * REGION1_MIN_WAGE[year]);

/** Mô phỏng 5 năm theo tháng. Mọi mức quỹ dùng chung một bộ biến cố nên so được trực tiếp với nhau. */
export function emergencyCurve(p: EmergencyInput, targets: number[], paths = 2000, seed = 7): EmergencyPoint[] {
  const T = 60;
  const r = rng(seed);
  const pj = 1 - Math.pow(1 - p.jobLoss, 1 / 12);
  const ps = 1 - Math.pow(1 - p.shock, 1 / 12);
  const benefit = p.unemploymentInsurance ? unemploymentBenefit(p.gross) : 0;
  // flow[t] = thu nhập trừ chi tiêu và biến cố của tháng t
  const flows: Float64Array[] = [];
  for (let k = 0; k < paths; k++) {
    const f = new Float64Array(T);
    let out = 0;
    let since = 0;
    for (let t = 0; t < T; t++) {
      const uj = r();
      const ud = r();
      const us = r();
      const z = gauss(r);
      if (out === 0 && uj < pj) {
        out = Math.max(1, Math.ceil(-Math.log(1 - ud) * p.jobMonths));
        since = 0;
      }
      let income = p.net;
      if (out > 0) {
        income = since < 3 ? benefit : 0;
        since++;
        out--;
      }
      f[t] = income - p.expenses - (us < ps ? p.shockSize * Math.exp(0.6 * z - 0.18) : 0);
    }
    flows.push(f);
  }
  return targets.map((months) => {
    const target = months * p.expenses;
    let hit = 0;
    let peakSum = 0;
    for (const f of flows) {
      let cash = target;
      let peak = 0;
      for (let t = 0; t < T; t++) {
        // Phần dư vượt mức quỹ mục tiêu được đem đi mục đích khác, không nằm trong quỹ.
        cash = Math.min(target, cash + f[t]);
        if (-cash > peak) peak = -cash;
      }
      if (peak > 0) {
        hit++;
        peakSum += peak;
      }
    }
    return { months, borrowProb: hit / paths, avgPeakDebt: hit ? peakSum / hit : 0 };
  });
}

/* ─────────────── Bài 3: lạm phát ─────────────── */

export const realRate = (nominalPct: number, inflationPct: number): number => ((1 + nominalPct / 100) / (1 + inflationPct / 100) - 1) * 100;

/** Mức giá cuối năm `to` so với năm `from` (năm gốc = 1), nhân dồn CPI bình quân các năm sau năm gốc. */
export function priceLevel(from: number, to: number): number {
  return CPI_YEARS.filter((y) => y.year > from && y.year <= to).reduce((s, y) => s * (1 + y.cpi / 100), 1);
}

export const futureCost = (today: number, inflationPct: number, years: number): number => today * Math.pow(1 + inflationPct / 100, years);

/** Số năm để sức mua còn một nửa. */
export const halvingYears = (inflationPct: number): number => (inflationPct > 0 ? Math.log(2) / Math.log(1 + inflationPct / 100) : Infinity);

/* ─────────────── Bài 4: trả góp, thẻ tín dụng, trả nợ ─────────────── */

/** Lãi suất tháng r sao cho `principal` = giá trị hiện tại của các khoản trả. */
export function monthlyIrr(principal: number, payments: number[]): number {
  const pv = (r: number) => payments.reduce((s, c, i) => s + c / Math.pow(1 + r, i + 1), 0);
  if (principal <= 0) return Infinity;
  if (pv(0) <= principal) return 0;
  let lo = 0;
  let hi = 1;
  while (pv(hi) > principal && hi < 1000) hi *= 2;
  for (let i = 0; i < 100; i++) {
    const mid = (lo + hi) / 2;
    if (pv(mid) > principal) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

export interface InstallmentInput {
  price: number;
  months: number;
  downPct: number;
  /** Lãi phẳng (tính trên dư nợ gốc ban đầu) %/tháng. */
  flatPct: number;
  /** Phí chuyển đổi hoặc bảo hiểm thu một lần, % khoản vay, trả ngay. */
  upfrontPct: number;
  /** Mức giảm nếu trả thẳng tiền mặt (%). Đây là lãi ẩn của gói "0%". */
  cashDiscountPct: number;
}

export function installment(p: InstallmentInput) {
  const down = (p.price * p.downPct) / 100;
  const loan = p.price - down;
  const upfront = (loan * p.upfrontPct) / 100;
  const monthly = loan / p.months + (loan * p.flatPct) / 100;
  const cashPrice = p.price * (1 - p.cashDiscountPct / 100);
  // Khoản thật sự được vay = giá trả thẳng trừ số tiền phải đưa ngay.
  const financed = cashPrice - down - upfront;
  const payments = Array.from({ length: p.months }, () => monthly);
  const m = monthlyIrr(financed, payments);
  const totalPaid = down + upfront + monthly * p.months;
  return { down, loan, upfront, monthly, cashPrice, financed, totalPaid, extra: totalPaid - cashPrice, aprPct: m * 12 * 100, earPct: (Math.pow(1 + m, 12) - 1) * 100 };
}

export interface CardPayoff {
  months: number;
  interest: number;
  balances: number[];
  /** Khoản trả không đủ bù lãi: nợ không bao giờ hết (dừng ở 600 tháng). */
  never: boolean;
}

/** Trả nợ thẻ: mỗi tháng cộng lãi rồi trả max(minPct × dư nợ, minFloor) hoặc số tiền cố định. */
export function cardPayoff(balance: number, aprPct: number, opts: { minPct: number; minFloor: number } | { fixed: number }): CardPayoff {
  const r = aprPct / 1200;
  let b = balance;
  let interest = 0;
  const balances = [b];
  for (let t = 1; t <= 600; t++) {
    const i = b * r;
    const due = b + i;
    const pay = Math.min(due, 'fixed' in opts ? opts.fixed : Math.max((due * opts.minPct) / 100, opts.minFloor));
    interest += i;
    b = due - pay;
    balances.push(b);
    if (b < 1) return { months: t, interest, balances, never: false };
    if (b >= balance * 3) break;
  }
  return { months: Infinity, interest, balances, never: true };
}

export interface Debt {
  name: string;
  balance: number;
  aprPct: number;
  minPay: number;
}

export function payoffPlan(debts: Debt[], budget: number, order: 'avalanche' | 'snowball') {
  const ds = debts.filter((d) => d.balance > 0).map((d) => ({ ...d }));
  const total: number[] = [ds.reduce((s, d) => s + d.balance, 0)];
  const cleared: { name: string; month: number }[] = [];
  let interest = 0;
  let month = 0;
  while (ds.some((d) => d.balance > 0) && month < 600) {
    month++;
    for (const d of ds) {
      const i = (d.balance * d.aprPct) / 1200;
      interest += i;
      d.balance += i;
    }
    let left = budget;
    for (const d of ds) {
      const pay = Math.min(d.balance, d.minPay, left);
      d.balance -= pay;
      left -= pay;
    }
    const queue = ds.filter((d) => d.balance > 0).sort((a, b) => (order === 'avalanche' ? b.aprPct - a.aprPct : a.balance - b.balance));
    for (const d of queue) {
      const pay = Math.min(d.balance, left);
      d.balance -= pay;
      left -= pay;
    }
    for (const d of ds) {
      if (d.balance < 1 && !cleared.some((c) => c.name === d.name)) {
        d.balance = 0;
        cleared.push({ name: d.name, month });
      }
    }
    const sum = ds.reduce((s, d) => s + d.balance, 0);
    total.push(sum);
    if (sum > total[0] * 3) break;
  }
  const never = ds.some((d) => d.balance > 0);
  return { months: never ? Infinity : month, interest, total, cleared, never };
}

/* ─────────────── Bài 5: vay mua nhà ─────────────── */

export const annuity = (principal: number, monthlyRate: number, n: number): number => (n <= 0 ? principal : monthlyRate === 0 ? principal / n : (principal * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -n)));

export interface MortgageInput {
  loan: number;
  months: number;
  promoRate: number;
  promoMonths: number;
  floatRate: number;
  method: 'annuity' | 'linear';
  /** Trả thêm vào gốc mỗi tháng. */
  extra?: number;
  /** Phí trả trước hạn (% số gốc trả thêm) áp dụng trong `feeMonths` tháng đầu. */
  feePct?: number;
  feeMonths?: number;
}

export interface MortgageRow {
  month: number;
  payment: number;
  interest: number;
  principal: number;
  balance: number;
}

export function mortgage(p: MortgageInput) {
  const rows: MortgageRow[] = [];
  let bal = p.loan;
  let interest = 0;
  let fees = 0;
  let pay = 0;
  for (let m = 1; m <= p.months && bal > 0.5; m++) {
    const rate = (m <= p.promoMonths ? p.promoRate : p.floatRate) / 1200;
    // Ngân hàng tính lại khoản trả khi đổi lãi; trả thêm thì giữ nguyên khoản trả và hết nợ sớm hơn.
    if (p.method === 'annuity' && (m === 1 || m === p.promoMonths + 1)) pay = annuity(bal, rate, p.months - m + 1);
    const i = bal * rate;
    const base = p.method === 'annuity' ? pay - i : p.loan / p.months;
    const sched = Math.min(bal, base);
    const extra = Math.min(bal - sched, p.extra ?? 0);
    if (extra > 0 && m <= (p.feeMonths ?? 0)) fees += (extra * (p.feePct ?? 0)) / 100;
    bal -= sched + extra;
    interest += i;
    rows.push({ month: m, payment: i + sched + extra, interest: i, principal: sched + extra, balance: Math.max(0, bal) });
  }
  const first = rows[0]?.payment ?? 0;
  const afterPromo = rows[p.promoMonths]?.payment ?? first;
  const peak = rows.reduce((s, r) => Math.max(s, r.payment), 0);
  return { rows, interest, fees, months: rows.length, first, afterPromo, peak };
}

/** Khoản vay lớn nhất mà khoản trả ở mức lãi thả nổi không vượt `dsr` phần thu nhập. */
export function maxLoan(net: number, dsr: number, floatRate: number, months: number): number {
  const r = floatRate / 1200;
  const pay = net * dsr;
  return r === 0 ? pay * months : (pay * (1 - Math.pow(1 + r, -months))) / r;
}

/* ─────────────── Bài 6: thuê hay mua ─────────────── */

export interface RentBuyInput {
  price: number;
  downPct: number;
  loanYears: number;
  promoRate: number;
  promoMonths: number;
  floatRate: number;
  rent: number;
  rentGrowth: number;
  priceGrowth: number;
  /** Lợi suất của khoản tiền người thuê đem đầu tư (%/năm). */
  investReturn: number;
  /** Phí quản lý, sửa chữa (% giá nhà mỗi năm). */
  upkeepPct: number;
  buyCostPct: number;
  sellCostPct: number;
  years: number;
}

export interface RentBuyYear {
  year: number;
  buy: number;
  rent: number;
}

/**
 * Hai người có cùng dòng tiền mỗi tháng: ai chi ít hơn cho chỗ ở thì đem phần chênh đi đầu tư.
 * Giá trị trả về là tài sản ròng nếu dừng lại ở cuối mỗi năm (người mua bán nhà, trả hết nợ).
 */
export function rentVsBuy(p: RentBuyInput): { years: RentBuyYear[]; breakEven: number | null; firstBuyCost: number; loan: number } {
  const down = (p.price * p.downPct) / 100;
  const loan = p.price - down;
  const { rows } = mortgage({ loan, months: p.loanYears * 12, promoRate: p.promoRate, promoMonths: p.promoMonths, floatRate: p.floatRate, method: 'annuity' });
  const ri = Math.pow(1 + p.investReturn / 100, 1 / 12) - 1;
  let renter = down + (p.price * p.buyCostPct) / 100;
  let buyerCash = 0;
  const out: RentBuyYear[] = [{ year: 0, buy: p.price * (1 - p.sellCostPct / 100) - loan, rent: renter }];
  for (let m = 1; m <= p.years * 12; m++) {
    const y = Math.floor((m - 1) / 12);
    const house = p.price * Math.pow(1 + p.priceGrowth / 100, y);
    const own = (rows[m - 1]?.payment ?? 0) + (house * p.upkeepPct) / 1200;
    const rent = p.rent * Math.pow(1 + p.rentGrowth / 100, y);
    renter = renter * (1 + ri) + Math.max(0, own - rent);
    buyerCash = buyerCash * (1 + ri) + Math.max(0, rent - own);
    if (m % 12 === 0) {
      const hv = p.price * Math.pow(1 + p.priceGrowth / 100, m / 12);
      out.push({ year: m / 12, buy: hv * (1 - p.sellCostPct / 100) - (rows[m - 1]?.balance ?? 0) + buyerCash, rent: renter });
    }
  }
  const be = out.find((x) => x.year > 0 && x.buy >= x.rent);
  return { years: out, breakEven: be ? be.year : null, firstBuyCost: (rows[0]?.payment ?? 0) + (p.price * p.upkeepPct) / 1200, loan };
}

/** Mức tăng giá nhà mỗi năm để mua ngang thuê sau `years` năm. */
export function breakEvenGrowth(p: RentBuyInput): number {
  let lo = -20;
  let hi = 40;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    const { years } = rentVsBuy({ ...p, priceGrowth: mid });
    const last = years[years.length - 1];
    if (last.buy >= last.rent) hi = mid;
    else lo = mid;
  }
  return (lo + hi) / 2;
}

/* ─────────────── Bài 7: hưu trí ─────────────── */

/** Tỷ lệ hưởng lương hưu theo Luật BHXH 2024 (0 khi chưa đủ 15 năm). */
export function pensionRate(years: number, sex: 'f' | 'm'): number {
  const y = Math.floor(years);
  if (y < 15) return 0;
  if (sex === 'f') return Math.min(0.75, 0.45 + 0.02 * (y - 15));
  return y < 20 ? 0.4 + 0.01 * (y - 15) : Math.min(0.75, 0.45 + 0.02 * (y - 20));
}

/** Tuổi nghỉ hưu (năm, tháng) của người nghỉ trong `year`: nam 62 từ 2028, nữ 60 từ 2035. */
export function retirementAge(year: number, sex: 'f' | 'm'): number {
  return sex === 'm' ? Math.min(62, 60.25 + 0.25 * (year - 2021)) : Math.min(60, 55 + 4 / 12 + (4 / 12) * (year - 2021));
}

export interface RetireInput {
  age: number;
  retireAge: number;
  endAge: number;
  savings: number;
  monthlySave: number;
  /** Mức tăng khoản tiết kiệm mỗi năm sau lạm phát (%). */
  saveGrowth: number;
  /** Chi tiêu mỗi tháng khi nghỉ hưu, theo giá hôm nay. */
  spend: number;
  pension: number;
  /** Tuổi bắt đầu nhận lương hưu (có thể muộn hơn tuổi nghỉ làm). */
  pensionAge: number;
  /** Tỷ trọng cổ phiếu trước và sau khi nghỉ (0–1). */
  stockBefore: number;
  stockAfter: number;
}

export interface RetireResult {
  success: number;
  bands: { age: number; p5: number; p25: number; p50: number; p75: number; p95: number }[];
  medianAtRetire: number;
  /** Tuổi trung vị cạn tiền trong các kịch bản thất bại. */
  medianRuinAge: number | null;
}

const RET_PATHS = 1500;

/** Lợi suất thực theo năm cho từng kịch bản: cổ phiếu log-chuẩn, tiền gửi gần như cố định. */
function retireDraws(n: number, seed: number): { s: Float64Array; d: Float64Array } {
  const r = rng(seed);
  const s = new Float64Array(RET_PATHS * n);
  const d = new Float64Array(RET_PATHS * n);
  const { stock, deposit } = REAL_RETURNS;
  const mu = Math.log(1 + stock.mean) - 0.5 * Math.log(1 + (stock.vol / (1 + stock.mean)) ** 2);
  const sig = Math.sqrt(Math.log(1 + (stock.vol / (1 + stock.mean)) ** 2));
  for (let i = 0; i < s.length; i++) {
    s[i] = Math.exp(mu + sig * gauss(r)) - 1;
    d[i] = deposit.mean + deposit.vol * gauss(r);
  }
  return { s, d };
}

const quantile = (sorted: ArrayLike<number>, q: number): number => sorted[Math.min(sorted.length - 1, Math.max(0, Math.round(q * (sorted.length - 1))))];

export function simulateRetirement(p: RetireInput, seed = 11): RetireResult {
  const n = Math.max(1, p.endAge - p.age);
  const { s, d } = retireDraws(n, seed);
  const byYear = Array.from({ length: n + 1 }, () => new Float64Array(RET_PATHS));
  const ruin: number[] = [];
  for (let k = 0; k < RET_PATHS; k++) {
    let w = p.savings;
    let ruined = 0;
    byYear[0][k] = w;
    for (let t = 0; t < n; t++) {
      const age = p.age + t;
      const working = age < p.retireAge;
      const a = working ? p.stockBefore : p.stockAfter;
      const ret = a * s[k * n + t] + (1 - a) * d[k * n + t];
      const flow = working ? p.monthlySave * 12 * Math.pow(1 + p.saveGrowth / 100, t) : -(p.spend - (age >= p.pensionAge ? p.pension : 0)) * 12;
      // Dòng tiền rải đều trong năm: hưởng nửa năm lợi suất.
      w = w * (1 + ret) + flow * (1 + ret / 2);
      if (w < 0) {
        w = 0;
        if (!ruined) ruined = age + 1;
      }
      byYear[t + 1][k] = w;
    }
    if (ruined) ruin.push(ruined);
  }
  const bands = byYear.map((arr, t) => {
    const x = Float64Array.from(arr).sort();
    return { age: p.age + t, p5: quantile(x, 0.05), p25: quantile(x, 0.25), p50: quantile(x, 0.5), p75: quantile(x, 0.75), p95: quantile(x, 0.95) };
  });
  ruin.sort((a, b) => a - b);
  return {
    success: 1 - ruin.length / RET_PATHS,
    bands,
    medianAtRetire: bands[Math.min(n, Math.max(0, p.retireAge - p.age))].p50,
    medianRuinAge: ruin.length ? quantile(ruin, 0.5) : null,
  };
}

/** Khoản tiết kiệm mỗi tháng để đạt xác suất `goal`; null khi 500 triệu/tháng vẫn không đủ. */
export function requiredSaving(p: RetireInput, goal = 0.85): number | null {
  const ok = (v: number) => simulateRetirement({ ...p, monthlySave: v }).success >= goal;
  if (ok(0)) return 0;
  let lo = 0;
  let hi = 1e6;
  while (!ok(hi)) {
    lo = hi;
    hi *= 2;
    if (hi > 5e8) return null;
  }
  for (let i = 0; i < 9; i++) {
    const mid = (lo + hi) / 2;
    if (ok(mid)) hi = mid;
    else lo = mid;
  }
  return Math.ceil(hi / 1e5) * 1e5;
}

/* ─────────────── Bài 8: trò chơi 30 năm ─────────────── */

export type LifeEventId = 'calm' | 'layoff' | 'illness' | 'crash' | 'boom' | 'inflation' | 'raise' | 'family' | 'scam';
export type LifeMix = 'cash' | 'balanced' | 'stocks';

export interface LifeChoice {
  /** Phần thu nhập để dành (0–0,5). */
  saveRate: number;
  mix: LifeMix;
  insurance: boolean;
  /** Học thêm kỹ năng: tốn 5% thu nhập, thu nhập tăng nhanh hơn. */
  upskill: boolean;
  /** Bỏ 20% tài sản vào lời mời "lãi 5%/tháng, cam kết". */
  takeOffer: boolean;
}

export interface LifeState {
  round: number;
  age: number;
  /** Thu nhập sau thuế mỗi tháng, giá hôm nay. */
  income: number;
  /** Mức sống tối thiểu mỗi tháng. */
  need: number;
  fund: number;
  invest: number;
  debt: number;
  log: LifeRound[];
}

export interface LifeRound {
  round: number;
  age: number;
  event: LifeEventId;
  choice: LifeChoice;
  saved: number;
  marketPct: number;
  eventCost: number;
  borrowed: number;
  netWorth: number;
}

export const LIFE_ROUNDS = 10;
export const LIFE_YEARS = 3;
const LIFE_START_AGE = 25;
const MIX_STOCK: Record<LifeMix, number> = { cash: 0, balanced: 0.5, stocks: 1 };
const DEBT_REAL_RATE = 0.2;
const INSURANCE_SHARE = 0.03;
const UPSKILL_SHARE = 0.05;
export const OFFER_SHARE = 0.2;

export const lifeStart = (income = 12_000_000): LifeState => ({ round: 0, age: LIFE_START_AGE, income, need: income * 0.55, fund: 0, invest: 0, debt: 0, log: [] });

export const netWorth = (s: LifeState): number => s.fund + s.invest - s.debt;

/** Bộ biến cố của một ván: cố định theo hạt giống để so các chiến lược với nhau trên cùng một cuộc đời. */
export function lifeDeck(seed: number): { events: LifeEventId[]; z: number[]; size: number[] } {
  const r = rng(seed);
  const pool: LifeEventId[] = ['layoff', 'illness', 'crash', 'boom', 'inflation', 'raise', 'family', 'scam', 'calm', 'layoff'];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return { events: pool, z: pool.map(() => gauss(r)), size: pool.map(() => 0.8 + 0.4 * r()) };
}

export function lifeStep(s: LifeState, c: LifeChoice, seed: number): LifeState {
  const deck = lifeDeck(seed);
  const event = deck.events[s.round];
  const size = deck.size[s.round];
  const annual = s.income * 12;
  const costs = annual * LIFE_YEARS * ((c.insurance ? INSURANCE_SHARE : 0) + (c.upskill ? UPSKILL_SHARE : 0));
  // Chi tiêu không thể thấp hơn mức sống tối thiểu.
  const room = Math.max(0, (s.income - s.need) * 12 * LIFE_YEARS - costs);
  const saved = Math.min(room, annual * LIFE_YEARS * c.saveRate);

  const stock = MIX_STOCK[c.mix];
  const { stock: st, deposit } = REAL_RETURNS;
  let stockRet = Math.exp(LIFE_YEARS * Math.log(1 + st.mean) - 0.5 * LIFE_YEARS * 0.04 + 0.2 * Math.sqrt(LIFE_YEARS) * deck.z[s.round]) - 1;
  if (event === 'crash') stockRet = -0.4;
  if (event === 'boom') stockRet = Math.max(stockRet, 0.6);
  let cashRet = Math.pow(1 + deposit.mean, LIFE_YEARS) - 1;
  if (event === 'inflation') {
    cashRet = -0.09;
    stockRet = Math.min(stockRet, -0.05);
  }
  const market = stock * stockRet + (1 - stock) * cashRet;

  let eventCost = 0;
  let need = s.need;
  let income = s.income;
  if (event === 'layoff') eventCost = need * 6 * size;
  if (event === 'illness') eventCost = s.income * 9 * size * (c.insurance ? 0.2 : 1);
  if (event === 'family') {
    need *= 1.2;
    eventCost = need * 4 * size;
  }

  let fund = s.fund * (1 + cashRet);
  let invest = s.invest * (1 + market) + saved * (1 + market / 2);
  // Lời mời cam kết lãi: khi gặp biến cố "scam" thì mất trắng phần đã bỏ vào; các vòng khác không có lời mời.
  if (event === 'scam' && c.takeOffer) {
    const lost = invest * OFFER_SHARE;
    eventCost += lost;
    invest -= lost;
  }

  const needCash = event === 'scam' ? 0 : eventCost;
  let left = needCash;
  const useFund = Math.min(fund, left);
  fund -= useFund;
  left -= useFund;
  // Bán tài sản đầu tư gấp chịu thêm 5% thiệt hại.
  const useInvest = Math.min(invest, left * 1.05);
  invest -= useInvest;
  left -= useInvest / 1.05;
  const borrowed = Math.max(0, left);

  // Nợ tiêu dùng chịu lãi thực cao; trả bằng tiền để dành trước khi đầu tư tiếp.
  let debt = s.debt * Math.pow(1 + DEBT_REAL_RATE, LIFE_YEARS);
  // Còn nợ thì phần thu nhập định tiêu thêm cũng phải đem trả nợ.
  debt -= Math.min(debt, room - saved);
  const pay = Math.min(debt, invest);
  debt -= pay;
  invest -= pay;
  debt += borrowed;

  // Giữ quỹ khẩn cấp tới 6 tháng chi tiêu từ phần tài sản hiện có.
  const topUp = Math.min(Math.max(0, need * 6 - fund), invest);
  fund += topUp;
  invest -= topUp;

  const growth = 0.015 + (c.upskill ? 0.02 : 0);
  income *= Math.pow(1 + growth, LIFE_YEARS) * (event === 'raise' ? 1.12 : event === 'layoff' ? 0.97 : 1);
  const next: LifeState = { round: s.round + 1, age: s.age + LIFE_YEARS, income, need, fund, invest, debt, log: s.log };
  const row: LifeRound = { round: s.round, age: s.age, event, choice: c, saved, marketPct: market * 100, eventCost, borrowed, netWorth: netWorth(next) };
  return { ...next, log: [...s.log, row] };
}

export function playLife(policy: (s: LifeState) => LifeChoice, seed: number, income?: number): LifeState {
  let s = lifeStart(income);
  while (s.round < LIFE_ROUNDS) s = lifeStep(s, policy(s), seed);
  return s;
}

/** Số năm chi tiêu tối thiểu mà tài sản ròng nuôi được. */
export const yearsCovered = (s: LifeState): number => Math.max(0, netWorth(s)) / (s.need * 12);

export const LIFE_BOTS: { id: 'spender' | 'saver' | 'steady'; policy: (s: LifeState) => LifeChoice }[] = [
  { id: 'spender', policy: () => ({ saveRate: 0, mix: 'cash', insurance: false, upskill: false, takeOffer: true }) },
  { id: 'saver', policy: () => ({ saveRate: 0.2, mix: 'cash', insurance: true, upskill: false, takeOffer: false }) },
  { id: 'steady', policy: (s) => ({ saveRate: 0.2, mix: 'balanced', insurance: true, upskill: s.round < 4, takeOffer: false }) },
];
