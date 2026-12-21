/**
 * Lõi tính toán của Phòng Thí nghiệm Marketing (/mo-phong/marketing-sim/). Thuần TypeScript, không phụ thuộc React,
 * để tests/marketing_sim.test.mjs chạy được trên Node.
 *   1. Kinh tế đơn vị trên sàn: phí sàn, ROAS hòa vốn, POAS, LTV
 *   2. Đấu giá quảng cáo GSP / VCG, điểm chất lượng, giá thầu tối ưu
 *   3. Thử nghiệm A/B: kiểm định z, Welch, SRM, Bayes, cỡ mẫu, bẫy nhìn trộm
 *   4. Uplift: hiệu quả tăng thêm theo nhóm, đường Qini trên nửa dữ liệu kiểm tra
 *   5. MMM: adstock + bão hòa Hill, ước lượng ridge + dò lưới, so với đáp án đúng
 *   7. Phân bổ đa điểm chạm: quy tắc kinh nghiệm, Markov, Shapley so với đóng góp tăng thêm thật
 *   8. Cohort, sBG (Fader & Hardie 2007), LTV, RFM từ CSV
 */

/* ─────────────── Tiện ích số học ─────────────── */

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

export function randn(r: () => number): number {
  let u = 0;
  while (u <= 1e-12) u = r();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r());
}

/** Hàm phân phối chuẩn tắc (Abramowitz–Stegun 7.1.26, sai số < 1,5e-7). */
export function normCdf(z: number): number {
  const s = z < 0 ? -1 : 1;
  const x = Math.abs(z) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * x);
  const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return 0.5 * (1 + s * y);
}

/** Nghịch đảo hàm phân phối chuẩn (Acklam). */
export function normInv(p: number): number {
  const q0 = Math.min(1 - 1e-12, Math.max(1e-12, p));
  const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239];
  const b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572];
  const c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
  const d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
  const lo = 0.02425;
  if (q0 < lo) {
    const q = Math.sqrt(-2 * Math.log(q0));
    return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }
  if (q0 > 1 - lo) {
    const q = Math.sqrt(-2 * Math.log(1 - q0));
    return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }
  const q = q0 - 0.5;
  const r = q * q;
  return ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
}

export const sum = (a: number[]): number => a.reduce((s, v) => s + v, 0);
export const mean = (a: number[]): number => (a.length ? sum(a) / a.length : 0);

/** Giải hệ tuyến tính A x = b bằng khử Gauss có chọn trụ (A vuông). */
export function solve(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let col = 0; col < n; col++) {
    let piv = col;
    for (let r = col + 1; r < n; r++) if (Math.abs(M[r][col]) > Math.abs(M[piv][col])) piv = r;
    [M[col], M[piv]] = [M[piv], M[col]];
    const p = M[col][col];
    if (Math.abs(p) < 1e-12) continue;
    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const f = M[r][col] / p;
      if (f === 0) continue;
      for (let k = col; k <= n; k++) M[r][k] -= f * M[col][k];
    }
  }
  return M.map((row, i) => (Math.abs(row[i]) < 1e-12 ? 0 : row[n] / row[i]));
}

/** Hồi quy ridge (không phạt hệ số chặn ở cột 0). Trả hệ số. */
export function ridge(X: number[][], y: number[], lambda: number): number[] {
  const p = X[0].length;
  const XtX = Array.from({ length: p }, () => new Array(p).fill(0));
  const Xty = new Array(p).fill(0);
  for (let i = 0; i < X.length; i++) {
    const row = X[i];
    for (let a = 0; a < p; a++) {
      Xty[a] += row[a] * y[i];
      for (let b = a; b < p; b++) XtX[a][b] += row[a] * row[b];
    }
  }
  for (let a = 0; a < p; a++) for (let b = 0; b < a; b++) XtX[a][b] = XtX[b][a];
  for (let a = 1; a < p; a++) XtX[a][a] += lambda;
  return solve(XtX, Xty);
}

/* ─────────────── 1. Kinh tế đơn vị ─────────────── */

export interface FeeSchedule {
  /** Các phí tính theo % giá trị đơn (đã gồm VAT nếu sàn công bố như vậy). */
  fixedPct: number;
  transactionPct: number;
  serviceXtraPct: number;
  affiliatePct: number;
  /** Phí cố định mỗi đơn (VND): phí hạ tầng / phí xử lý đơn. */
  perOrderVnd: number;
}

export interface UnitInputs {
  priceVnd: number;
  discountPct: number;
  cogsVnd: number;
  packagingVnd: number;
  returnRatePct: number;
  fees: FeeSchedule;
}

export interface UnitResult {
  netPriceVnd: number;
  feeVnd: number;
  feePctOfNet: number;
  contributionVnd: number;
  contributionPct: number;
  breakEvenRoas: number;
  breakEvenCpaVnd: number;
  feeBreakdown: { key: 'fixed' | 'transaction' | 'xtra' | 'affiliate' | 'perOrder' | 'cogs' | 'packaging' | 'returns'; vnd: number }[];
}

/**
 * Đơn giá sau giảm giá → phí sàn → biên đóng góp trước quảng cáo. Đơn hoàn: mất phí đóng gói + phí đã thu (giả định
 * giá vốn thu hồi được). ROAS hòa vốn = doanh thu / biên đóng góp; CPA hòa vốn = biên đóng góp mỗi đơn.
 */
export function unitEconomics(u: UnitInputs): UnitResult {
  const net = Math.max(0, u.priceVnd * (1 - u.discountPct / 100));
  const f = u.fees;
  const fixed = (net * f.fixedPct) / 100;
  const transaction = (net * f.transactionPct) / 100;
  const xtra = (net * f.serviceXtraPct) / 100;
  const affiliate = (net * f.affiliatePct) / 100;
  const fee = fixed + transaction + xtra + affiliate + f.perOrderVnd;
  const r = Math.min(0.9, Math.max(0, u.returnRatePct / 100));
  const kept = net - u.cogsVnd - fee - u.packagingVnd;
  // Đơn hoàn: không có doanh thu, mất đóng gói + phí xử lý đơn (giả định phí % được hoàn); giá vốn thu hồi.
  const returnLoss = u.packagingVnd * 2 + f.perOrderVnd;
  const contribution = (1 - r) * kept - r * returnLoss;
  const revenue = (1 - r) * net;
  return {
    netPriceVnd: net,
    feeVnd: fee,
    feePctOfNet: net > 0 ? fee / net : 0,
    contributionVnd: contribution,
    contributionPct: revenue > 0 ? contribution / revenue : 0,
    breakEvenRoas: contribution > 0 ? revenue / contribution : Infinity,
    breakEvenCpaVnd: contribution,
    feeBreakdown: [
      { key: 'cogs', vnd: u.cogsVnd },
      { key: 'fixed', vnd: fixed },
      { key: 'transaction', vnd: transaction },
      { key: 'xtra', vnd: xtra },
      { key: 'affiliate', vnd: affiliate },
      { key: 'perOrder', vnd: f.perOrderVnd },
      { key: 'packaging', vnd: u.packagingVnd },
      { key: 'returns', vnd: r * (kept + returnLoss) },
    ],
  };
}

/** POAS = lợi nhuận gộp sau phí / chi quảng cáo, tại một mức ROAS cho trước. */
export function poasAt(roas: number, unit: UnitResult): number {
  return roas * unit.contributionPct;
}

/** LTV chiết khấu khi khách quay lại mua với xác suất giữ chân hằng tháng không đổi. */
export function ltvGeometric(contributionVnd: number, retentionMonthly: number, discountMonthly = 0.01, months = 36): number {
  let v = 0;
  let alive = 1;
  for (let t = 0; t < months; t++) {
    v += (alive * contributionVnd) / Math.pow(1 + discountMonthly, t);
    alive *= retentionMonthly;
  }
  return v;
}

/* ─────────────── 2. Đấu giá quảng cáo GSP / VCG ─────────────── */

export interface Bidder {
  id: string;
  bid: number; // giá thầu tối đa / click (VND)
  quality: number; // điểm chất lượng 1–10
  value: number; // giá trị thật của một click với người mua (VND)
}

export interface AuctionSlotResult {
  id: string;
  slot: number; // 0 = cao nhất, -1 = không hiển thị
  adRank: number;
  clicks: number;
  gspCpc: number;
  vcgCpc: number;
  profitGsp: number;
  profitVcg: number;
}

export interface AuctionResult {
  rows: AuctionSlotResult[];
  revenueGsp: number;
  revenueVcg: number;
  welfare: number;
}

/**
 * Mô hình Varian (2007) có điểm chất lượng: click = CTR vị trí × (điểm/10) × lượt tìm kiếm. Xếp hạng theo giá thầu × điểm.
 * GSP: CPC = hạng quảng cáo của người kế tiếp / điểm của mình + bước giá (tối thiểu bằng giá sàn).
 * VCG: tổng tiền = thiệt hại người khác chịu vì mình có mặt, tính bằng cách xếp lại không có mình.
 */
export function runAuction(bidders: Bidder[], slotCtr: number[], searches: number, reserve: number, increment: number): AuctionResult {
  const eligible = bidders.filter((b) => b.bid >= reserve && b.quality > 0);
  const ranked = [...eligible].sort((a, b) => b.bid * b.quality - a.bid * a.quality || a.id.localeCompare(b.id));
  const K = slotCtr.length;
  const e = (b: Bidder) => b.quality / 10;
  const clicksAt = (b: Bidder, k: number) => (k < K ? slotCtr[k] * e(b) * searches : 0);
  // Phúc lợi (theo giá thầu khai báo) của tập người chơi khi xếp theo giá thầu × điểm.
  const welfareOf = (list: Bidder[]) => {
    const order = [...list].sort((a, b) => b.bid * b.quality - a.bid * a.quality || a.id.localeCompare(b.id));
    return order.slice(0, K).reduce((s, b, k) => s + b.bid * clicksAt(b, k), 0);
  };
  const rows: AuctionSlotResult[] = [];
  let revenueGsp = 0;
  let revenueVcg = 0;
  let welfare = 0;
  ranked.forEach((b, k) => {
    if (k >= K) {
      rows.push({ id: b.id, slot: -1, adRank: b.bid * b.quality, clicks: 0, gspCpc: 0, vcgCpc: 0, profitGsp: 0, profitVcg: 0 });
      return;
    }
    const next = ranked[k + 1];
    const gsp = Math.min(b.bid, Math.max(reserve, next ? (next.bid * next.quality) / b.quality + increment : reserve));
    const clicks = clicksAt(b, k);
    const others = ranked.filter((x) => x.id !== b.id);
    const withMe = ranked.slice(0, K).reduce((s, x, j) => (x.id === b.id ? s : s + x.bid * clicksAt(x, j)), 0);
    const vcgTotal = Math.max(0, welfareOf(others) - withMe);
    const vcg = clicks > 0 ? Math.max(reserve, vcgTotal / clicks) : 0;
    revenueGsp += gsp * clicks;
    revenueVcg += vcg * clicks;
    welfare += b.value * clicks;
    rows.push({ id: b.id, slot: k, adRank: b.bid * b.quality, clicks, gspCpc: gsp, vcgCpc: vcg, profitGsp: (b.value - gsp) * clicks, profitVcg: (b.value - vcg) * clicks });
  });
  bidders.filter((b) => !eligible.includes(b)).forEach((b) => rows.push({ id: b.id, slot: -1, adRank: 0, clicks: 0, gspCpc: 0, vcgCpc: 0, profitGsp: 0, profitVcg: 0 }));
  return { rows, revenueGsp, revenueVcg, welfare };
}

/** Dò giá thầu tốt nhất cho một người chơi khi người khác đứng yên (GSP): cho thấy đặt đúng giá trị không phải tối ưu. */
export function bestResponseBid(bidders: Bidder[], meId: string, slotCtr: number[], searches: number, reserve: number, increment: number, steps = 120): { bid: number; profit: number; curve: [number, number][] } {
  const me = bidders.find((b) => b.id === meId);
  if (!me) return { bid: 0, profit: 0, curve: [] };
  const maxBid = me.value * 1.6;
  let best = { bid: 0, profit: 0 };
  const curve: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const bid = (maxBid * i) / steps;
    const res = runAuction(bidders.map((b) => (b.id === meId ? { ...b, bid } : b)), slotCtr, searches, reserve, increment);
    const row = res.rows.find((r) => r.id === meId);
    const profit = row ? row.profitGsp : 0;
    curve.push([bid, profit]);
    if (profit > best.profit + 1e-9) best = { bid, profit };
  }
  return { ...best, curve };
}

/* ─────────────── 3. Thử nghiệm A/B ─────────────── */

export interface ArmStats {
  n: number;
  x: number; // số thành công (ghé web / mua)
  spend: number; // tổng doanh thu
  spend2: number; // tổng bình phương doanh thu
}

export interface PropTest {
  pA: number;
  pB: number;
  diff: number;
  lift: number;
  z: number;
  pValue: number;
  ciLow: number;
  ciHigh: number;
  power: number;
  probBBetter: number;
}

/** Kiểm định z hai tỷ lệ (gộp) + khoảng tin cậy chênh lệch (không gộp) + công suất với hiệu ứng quan sát + P(B>A) Bayes. */
export function twoPropTest(a: { n: number; x: number }, b: { n: number; x: number }, alpha = 0.05): PropTest {
  const pA = a.n ? a.x / a.n : 0;
  const pB = b.n ? b.x / b.n : 0;
  const pool = (a.x + b.x) / Math.max(1, a.n + b.n);
  const se0 = Math.sqrt(pool * (1 - pool) * (1 / Math.max(1, a.n) + 1 / Math.max(1, b.n)));
  const z = se0 > 0 ? (pB - pA) / se0 : 0;
  const se = Math.sqrt((pA * (1 - pA)) / Math.max(1, a.n) + (pB * (1 - pB)) / Math.max(1, b.n));
  const zc = normInv(1 - alpha / 2);
  const diff = pB - pA;
  const power = se > 0 ? normCdf(Math.abs(diff) / se - zc) + normCdf(-Math.abs(diff) / se - zc) : 0;
  // Hậu nghiệm Beta(1+x, 1+n−x) xấp xỉ chuẩn.
  const post = (s: { n: number; x: number }) => {
    const al = 1 + s.x;
    const be = 1 + s.n - s.x;
    const m = al / (al + be);
    return { m, v: (al * be) / ((al + be) ** 2 * (al + be + 1)) };
  };
  const qa = post(a);
  const qb = post(b);
  const probBBetter = normCdf((qb.m - qa.m) / Math.sqrt(qa.v + qb.v || 1e-18));
  return { pA, pB, diff, lift: pA > 0 ? diff / pA : 0, z, pValue: 2 * (1 - normCdf(Math.abs(z))), ciLow: diff - zc * se, ciHigh: diff + zc * se, power, probBBetter };
}

/** Kiểm định Welch cho doanh thu trung bình mỗi khách (dùng tổng và tổng bình phương). */
export function welchMeans(a: ArmStats, b: ArmStats, alpha = 0.05): { mA: number; mB: number; diff: number; t: number; pValue: number; ciLow: number; ciHigh: number } {
  const m = (s: ArmStats) => (s.n ? s.spend / s.n : 0);
  const v = (s: ArmStats) => (s.n > 1 ? Math.max(0, (s.spend2 - (s.spend * s.spend) / s.n) / (s.n - 1)) : 0);
  const mA = m(a);
  const mB = m(b);
  const se = Math.sqrt(v(a) / Math.max(1, a.n) + v(b) / Math.max(1, b.n));
  const t = se > 0 ? (mB - mA) / se : 0;
  const zc = normInv(1 - alpha / 2);
  return { mA, mB, diff: mB - mA, t, pValue: 2 * (1 - normCdf(Math.abs(t))), ciLow: mB - mA - zc * se, ciHigh: mB - mA + zc * se };
}

/** Kiểm tra lệch tỷ lệ chia mẫu (SRM): khi-bình phương 1 bậc tự do so với tỷ lệ kỳ vọng. */
export function srmTest(nA: number, nB: number, expectedShareA = 0.5): { chi2: number; pValue: number } {
  const n = nA + nB;
  if (!n) return { chi2: 0, pValue: 1 };
  const eA = n * expectedShareA;
  const eB = n - eA;
  const chi2 = (nA - eA) ** 2 / eA + (nB - eB) ** 2 / eB;
  return { chi2, pValue: 2 * (1 - normCdf(Math.sqrt(chi2))) };
}

/** Cỡ mẫu mỗi nhóm để phát hiện mức tăng tương đối `mdeRel` trên tỷ lệ nền `p` (hai phía). */
export function sampleSizePerArm(p: number, mdeRel: number, alpha = 0.05, power = 0.8): number {
  const p2 = p * (1 + mdeRel);
  const d = Math.abs(p2 - p);
  if (d <= 0 || p <= 0 || p2 >= 1) return Infinity;
  const za = normInv(1 - alpha / 2);
  const zb = normInv(power);
  const pbar = (p + p2) / 2;
  const n = (za * Math.sqrt(2 * pbar * (1 - pbar)) + zb * Math.sqrt(p * (1 - p) + p2 * (1 - p2))) ** 2 / (d * d);
  return Math.ceil(n);
}

/**
 * Mô phỏng "nhìn trộm": mỗi ngày xem kết quả, dừng ngay khi |z| > ngưỡng. So với chỉ xem một lần vào ngày cuối.
 * Trả tỷ lệ thí nghiệm tuyên bố "thắng" (khi pA = pB đó chính là tỷ lệ dương tính giả).
 */
export function peekingSimulation(p: { pA: number; pB: number; perDay: number; days: number; zCrit: number; runs: number; seed?: number }): { anyPeek: number; endOnly: number; stopDays: number[] } {
  const r = rng(p.seed ?? 7);
  let anyPeek = 0;
  let endOnly = 0;
  const stopDays: number[] = [];
  const draw = (n: number, q: number) => {
    const m = n * q;
    const sd = Math.sqrt(n * q * (1 - q));
    return Math.max(0, Math.min(n, Math.round(m + sd * randn(r))));
  };
  for (let run = 0; run < p.runs; run++) {
    let nA = 0;
    let nB = 0;
    let xA = 0;
    let xB = 0;
    let stopped = false;
    for (let d = 1; d <= p.days; d++) {
      nA += p.perDay;
      nB += p.perDay;
      xA += draw(p.perDay, p.pA);
      xB += draw(p.perDay, p.pB);
      const t = twoPropTest({ n: nA, x: xA }, { n: nB, x: xB });
      if (!stopped && Math.abs(t.z) > p.zCrit) {
        stopped = true;
        anyPeek++;
        stopDays.push(d);
      }
      if (d === p.days && Math.abs(t.z) > normInv(0.975)) endOnly++;
    }
  }
  return { anyPeek: anyPeek / p.runs, endOnly: endOnly / p.runs, stopDays };
}

/* ─────────────── Dữ liệu Hillstrom dạng ô gộp ─────────────── */

export type HillArm = 0 | 1 | 2; // 0 = không gửi, 1 = email đồ nam, 2 = email đồ nữ
export type HillDim = 'recency' | 'history' | 'channel' | 'zip' | 'newbie' | 'buyer';

/** Một ô: các khách giống nhau ở mọi chiều. Thứ tự trường khớp api/core/marketing_lab.php. */
export interface HillCell {
  arm: HillArm;
  fold: 0 | 1;
  recency: number; // 0: 1–2 tháng, 1: 3–5, 2: 6–9, 3: 10–12
  history: number; // 0..6 theo history_segment
  channel: number; // 0 Phone, 1 Web, 2 Multichannel
  zip: number; // 0 Urban, 1 Suburban, 2 Rural
  newbie: number; // 0/1
  buyer: number; // 0 chỉ mua đồ nam, 1 chỉ đồ nữ, 2 cả hai
  n: number;
  visit: number;
  conv: number;
  spend: number;
  spend2: number;
}

export const HILL_DIM_LEVELS: Record<HillDim, number> = { recency: 4, history: 7, channel: 3, zip: 3, newbie: 2, buyer: 3 };

export type HillMetric = 'visit' | 'conv' | 'spend';

export function aggregateArm(cells: HillCell[], arm: HillArm, filter?: (c: HillCell) => boolean): ArmStats & { visit: number; conv: number } {
  let n = 0;
  let visit = 0;
  let conv = 0;
  let spend = 0;
  let spend2 = 0;
  for (const c of cells) {
    if (c.arm !== arm || (filter && !filter(c))) continue;
    n += c.n;
    visit += c.visit;
    conv += c.conv;
    spend += c.spend;
    spend2 += c.spend2;
  }
  return { n, x: visit, visit, conv, spend, spend2 };
}

export interface UpliftRow {
  key: string;
  levels: number[];
  nT: number;
  nC: number;
  rateT: number;
  rateC: number;
  uplift: number;
  se: number;
}

/** Hiệu quả tăng thêm theo nhóm của 1–2 chiều, cho chỉ số chọn, trên một nửa dữ liệu (fold) hoặc cả hai. */
export function upliftBy(cells: HillCell[], treat: HillArm, dims: HillDim[], metric: HillMetric, fold?: 0 | 1): UpliftRow[] {
  const map = new Map<string, { levels: number[]; t: ArmStats & { conv: number; visit: number }; c: ArmStats & { conv: number; visit: number } }>();
  const blank = () => ({ n: 0, x: 0, visit: 0, conv: 0, spend: 0, spend2: 0 });
  for (const c of cells) {
    if (fold !== undefined && c.fold !== fold) continue;
    if (c.arm !== treat && c.arm !== 0) continue;
    const levels = dims.map((d) => c[d]);
    const key = levels.join('|');
    let g = map.get(key);
    if (!g) {
      g = { levels, t: blank(), c: blank() };
      map.set(key, g);
    }
    const tgt = c.arm === 0 ? g.c : g.t;
    tgt.n += c.n;
    tgt.visit += c.visit;
    tgt.conv += c.conv;
    tgt.spend += c.spend;
    tgt.spend2 += c.spend2;
  }
  const rows: UpliftRow[] = [];
  for (const [key, g] of map) {
    if (g.t.n < 1 || g.c.n < 1) continue;
    const stat = (s: ArmStats & { conv: number; visit: number }) => {
      if (metric === 'spend') {
        const m = s.spend / s.n;
        const v = s.n > 1 ? Math.max(0, (s.spend2 - (s.spend * s.spend) / s.n) / (s.n - 1)) : 0;
        return { m, v: v / s.n };
      }
      const p = (metric === 'visit' ? s.visit : s.conv) / s.n;
      return { m: p, v: (p * (1 - p)) / s.n };
    };
    const a = stat(g.t);
    const b = stat(g.c);
    rows.push({ key, levels: g.levels, nT: g.t.n, nC: g.c.n, rateT: a.m, rateC: b.m, uplift: a.m - b.m, se: Math.sqrt(a.v + b.v) });
  }
  return rows.sort((x, y) => x.key.localeCompare(y.key, 'en', { numeric: true }));
}

export interface QiniResult {
  curve: [number, number][]; // (% khách được gửi, phần tăng thêm tích lũy trên 100 khách của cả tập)
  random: [number, number][];
  qini: number;
  bestShare: number;
  bestGain: number;
}

/**
 * Đường Qini trung thực: xếp nhóm theo uplift ước lượng ở nửa A, đo phần tăng thêm thật ở nửa B.
 * `scoreBy` = 'uplift' (mô hình uplift) hoặc 'response' (chỉ nhắm khách hay mua, kiểu mô hình phản hồi truyền thống).
 */
export function qiniCurve(cells: HillCell[], treat: HillArm, dims: HillDim[], metric: HillMetric, scoreBy: 'uplift' | 'response', minN = 30): QiniResult {
  const trainRows = upliftBy(cells, treat, dims, metric, 0);
  const testRows = new Map(upliftBy(cells, treat, dims, metric, 1).map((r) => [r.key, r]));
  const scored = trainRows
    .filter((r) => r.nT >= minN && r.nC >= minN && testRows.has(r.key))
    .map((r) => ({ score: scoreBy === 'uplift' ? r.uplift : r.rateT, test: testRows.get(r.key) as UpliftRow }))
    .sort((a, b) => b.score - a.score);
  const totalN = scored.reduce((s, r) => s + r.test.nT + r.test.nC, 0) || 1;
  const totalGain = scored.reduce((s, r) => s + r.test.uplift * (r.test.nT + r.test.nC), 0);
  const curve: [number, number][] = [[0, 0]];
  let n = 0;
  let gain = 0;
  let best = { share: 0, gain: 0 };
  for (const r of scored) {
    const size = r.test.nT + r.test.nC;
    n += size;
    gain += r.test.uplift * size;
    const point: [number, number] = [(n / totalN) * 100, (gain / totalN) * 100];
    curve.push(point);
    if (point[1] > best.gain) best = { share: point[0], gain: point[1] };
  }
  const random: [number, number][] = [
    [0, 0],
    [100, (totalGain / totalN) * 100],
  ];
  // Diện tích giữa đường Qini và đường ngẫu nhiên (hình thang), chuẩn hóa theo 100% khách.
  let area = 0;
  for (let i = 1; i < curve.length; i++) {
    const [x0, y0] = curve[i - 1];
    const [x1, y1] = curve[i];
    const r0 = (x0 / 100) * random[1][1];
    const r1 = (x1 / 100) * random[1][1];
    area += ((y0 - r0 + (y1 - r1)) / 2) * ((x1 - x0) / 100);
  }
  return { curve, random, qini: area, bestShare: best.share, bestGain: best.gain };
}

/* ─────────────── 5. MMM: adstock + Hill ─────────────── */

export function adstock(x: number[], decay: number): number[] {
  const out = new Array(x.length).fill(0);
  let carry = 0;
  for (let t = 0; t < x.length; t++) {
    carry = x[t] + decay * carry;
    out[t] = carry;
  }
  return out;
}

export function hill(x: number, half: number, shape: number): number {
  if (x <= 0) return 0;
  const a = Math.pow(x, shape);
  return a / (a + Math.pow(Math.max(1e-9, half), shape));
}

export interface MmmChannelTruth {
  id: string;
  decay: number;
  half: number; // ngưỡng bán bão hòa theo đơn vị adstock (triệu VND)
  shape: number;
  beta: number; // đóng góp tối đa mỗi tuần (triệu VND)
  meanSpend: number; // chi trung bình mỗi tuần (triệu VND)
}

export interface MmmDataset {
  weeks: number;
  spend: Record<string, number[]>;
  sales: number[];
  base: number[];
  event: number[]; // 1 ở tuần có sự kiện mua sắm lớn (Tết, 9.9, 10.10, 11.11, 12.12)
  trueContrib: Record<string, number[]>;
  truth: MmmChannelTruth[];
}

/** Tuần có sự kiện: Tết (tuần 4–5), 9.9 (36), 10.10 (41), 11.11 (45), 12.12 (50) mỗi năm 52 tuần. */
export function isEventWeek(t: number): boolean {
  const w = t % 52;
  return w === 4 || w === 5 || w === 36 || w === 41 || w === 45 || w === 50;
}

/**
 * Dữ liệu tuần mô phỏng CÓ ĐÁP ÁN: doanh số = nền (xu hướng + mùa vụ + sự kiện) + Σ β·Hill(adstock(chi)) + nhiễu.
 * `collinear` ∈ [0,1]: mức các kênh cùng tăng chi vào mùa sự kiện (tương quan cao làm mô hình khó tách).
 */
export function simulateMmmData(p: { weeks: number; noisePct: number; collinear: number; eventLift: number; seed?: number; truth: MmmChannelTruth[] }): MmmDataset {
  const r = rng(p.seed ?? 11);
  const T = p.weeks;
  const event = Array.from({ length: T }, (_, t) => (isEventWeek(t) ? 1 : 0));
  const common = Array.from({ length: T }, (_, t) => 1 + 0.6 * event[t] + 0.25 * Math.sin((2 * Math.PI * t) / 52 + 1));
  const spend: Record<string, number[]> = {};
  const trueContrib: Record<string, number[]> = {};
  for (const ch of p.truth) {
    const own: number[] = [];
    let on = r() < 0.5;
    for (let t = 0; t < T; t++) {
      if (r() < 0.18) on = !on; // chạy theo đợt (flighting)
      const indep = (on ? 1.6 : 0.12) * (0.7 + 0.6 * r());
      const mix = p.collinear * common[t] + (1 - p.collinear) * indep;
      own.push(Math.max(0, ch.meanSpend * mix * (0.9 + 0.2 * r())));
    }
    spend[ch.id] = own;
    const ad = adstock(own, ch.decay);
    trueContrib[ch.id] = ad.map((a) => ch.beta * hill(a, ch.half, ch.shape));
  }
  const base = Array.from({ length: T }, (_, t) => 900 + 2.2 * t + 120 * Math.sin((2 * Math.PI * t) / 52 + 1) + p.eventLift * event[t]);
  const signal = base.map((b, t) => b + p.truth.reduce((s, ch) => s + trueContrib[ch.id][t], 0));
  const sd = (mean(signal) * p.noisePct) / 100;
  const sales = signal.map((v) => Math.max(0, v + sd * randn(r)));
  return { weeks: T, spend, sales, base, event, trueContrib, truth: p.truth };
}

export interface MmmFitChannel {
  id: string;
  decay: number;
  half: number;
  beta: number;
  contrib: number[];
}

export interface MmmFit {
  channels: MmmFitChannel[];
  fitted: number[];
  baseline: number[];
  r2: number;
  mape: number;
  holdoutMape: number;
  coefs: number[];
}

const DECAY_GRID = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8];
const HALF_MULT = [0.5, 1, 1.6, 2.5];

/** Ma trận thiết kế: hằng số, xu hướng, mùa vụ Fourier (2 cặp), cờ sự kiện (tùy chọn) và các kênh đã biến đổi. */
function mmmDesign(T: number, event: number[], includeEvent: boolean, media: number[][]): number[][] {
  const X: number[][] = [];
  for (let t = 0; t < T; t++) {
    const row = [1, t / 52, Math.sin((2 * Math.PI * t) / 52), Math.cos((2 * Math.PI * t) / 52), Math.sin((4 * Math.PI * t) / 52), Math.cos((4 * Math.PI * t) / 52)];
    if (includeEvent) row.push(event[t]);
    for (const m of media) row.push(m[t]);
    X.push(row);
  }
  return X;
}

/**
 * Ước lượng MMM: dò lưới (độ trễ, ngưỡng bán bão hòa) từng kênh theo kiểu tọa độ luân phiên, mỗi bước là một hồi quy ridge
 * trên 75% tuần đầu; hệ số kênh âm bị ép về 0. Đánh giá MAPE trên 25% tuần cuối (holdout).
 */
export function fitMmm(data: MmmDataset, opts: { includeEvent: boolean; lambda: number; shape?: number }): MmmFit {
  const T = data.weeks;
  const ids = data.truth.map((c) => c.id);
  const shape = opts.shape ?? 1.5;
  const nTrain = Math.max(20, Math.floor(T * 0.75));
  const params = ids.map((id) => ({ decay: 0.3, half: mean(data.spend[id]) * 1.5 }));
  const transform = (i: number, decay: number, half: number) => adstock(data.spend[ids[i]], decay).map((a) => hill(a, half, shape) * 100);
  const evaluate = (ps: { decay: number; half: number }[]) => {
    const media = ps.map((p, i) => transform(i, p.decay, p.half));
    const X = mmmDesign(T, data.event, opts.includeEvent, media);
    const fixedCols = X[0].length - media.length;
    let active = media.map(() => true);
    let coefs: number[] = [];
    for (let pass = 0; pass < 3; pass++) {
      const cols = X[0].map((_, j) => j < fixedCols || active[j - fixedCols]);
      const Xs = X.slice(0, nTrain).map((row) => row.filter((_, j) => cols[j]));
      const b = ridge(Xs, data.sales.slice(0, nTrain), opts.lambda);
      coefs = [];
      let k = 0;
      for (let j = 0; j < cols.length; j++) coefs.push(cols[j] ? b[k++] : 0);
      const neg = media.map((_, m) => coefs[fixedCols + m] < 0);
      if (!neg.some(Boolean)) break;
      active = active.map((a, m) => a && !neg[m]);
    }
    const fitted = X.map((row) => row.reduce((s, v, j) => s + v * coefs[j], 0));
    let sse = 0;
    for (let t = 0; t < nTrain; t++) sse += (data.sales[t] - fitted[t]) ** 2;
    return { media, X, coefs, fitted, fixedCols, sse };
  };
  let cur = evaluate(params);
  for (let sweep = 0; sweep < 3; sweep++) {
    for (let i = 0; i < ids.length; i++) {
      const m0 = mean(data.spend[ids[i]]) || 1;
      let best = { p: params[i], e: cur };
      for (const decay of DECAY_GRID) {
        // Ngưỡng bán bão hòa tính theo mức adstock trung bình của độ trễ đang thử.
        const adMean = m0 / (1 - decay);
        for (const mult of HALF_MULT) {
          const trial = params.map((p, j) => (j === i ? { decay, half: adMean * mult } : p));
          const e = evaluate(trial);
          if (e.sse < best.e.sse - 1e-9) best = { p: trial[i], e };
        }
      }
      params[i] = best.p;
      cur = best.e;
    }
  }
  const { media, coefs, fitted, fixedCols } = cur;
  const channels = ids.map((id, i) => ({
    id,
    decay: params[i].decay,
    half: params[i].half,
    beta: coefs[fixedCols + i] * 100,
    contrib: media[i].map((v) => v * coefs[fixedCols + i]),
  }));
  const baseline = fitted.map((f, t) => f - channels.reduce((s, c) => s + c.contrib[t], 0));
  const ybar = mean(data.sales.slice(0, nTrain));
  let ssr = 0;
  let sst = 0;
  let ape = 0;
  let apeH = 0;
  for (let t = 0; t < T; t++) {
    const e = Math.abs(data.sales[t] - fitted[t]) / Math.max(1, data.sales[t]);
    if (t < nTrain) {
      ssr += (data.sales[t] - fitted[t]) ** 2;
      sst += (data.sales[t] - ybar) ** 2;
      ape += e;
    } else apeH += e;
  }
  return { channels, fitted, baseline, r2: sst > 0 ? 1 - ssr / sst : 0, mape: ape / nTrain, holdoutMape: T > nTrain ? apeH / (T - nTrain) : 0, coefs };
}

/** Doanh số tăng thêm mỗi tuần ở trạng thái ổn định khi chi đều `weekly` (triệu VND/tuần). */
export function steadyResponse(weekly: number, decay: number, half: number, beta: number, shape = 1.5): number {
  return beta * hill(weekly / (1 - decay), half, shape);
}

/**
 * Phân bổ ngân sách tối ưu. Đường Hill với hệ số hình dạng > 1 có dạng chữ S (đầu đường gần phẳng), nên chia từng phần nhỏ
 * cho kênh có doanh số biên lớn nhất có thể kẹt ở 0. Cách làm: mỗi bước chọn bước nhảy (kênh, số phần) có doanh số tăng
 * thêm trung bình mỗi phần cao nhất, rồi dò cục bộ bằng cách chuyển ngân sách giữa từng cặp kênh khi còn cải thiện. Ở điểm
 * tối ưu, ROAS biên của các kênh đang được chi xấp xỉ bằng nhau.
 */
export function allocateBudget(curves: { id: string; decay: number; half: number; beta: number }[], totalWeekly: number, steps = 200, shape = 1.5): { alloc: Record<string, number>; sales: number; marginal: Record<string, number> } {
  const n = curves.length;
  const units = new Array<number>(n).fill(0);
  const inc = totalWeekly / steps;
  const f = (i: number, u: number) => steadyResponse(u * inc, curves[i].decay, curves[i].half, curves[i].beta, shape);
  let left = steps;
  while (left > 0 && n > 0) {
    let bi = 0;
    let bk = 1;
    let bestAvg = -Infinity;
    for (let i = 0; i < n; i++) {
      const base = f(i, units[i]);
      for (let k = 1; k <= left; k++) {
        const avg = (f(i, units[i] + k) - base) / k;
        if (avg > bestAvg + 1e-12) {
          bestAvg = avg;
          bi = i;
          bk = k;
        }
      }
    }
    units[bi] += bk;
    left -= bk;
  }
  // Dò cục bộ: chuyển d phần từ kênh i sang kênh j nếu tổng doanh số tăng.
  for (let guard = 0; guard < 400; guard++) {
    let improved = false;
    for (const d of [Math.ceil(steps / 4), Math.ceil(steps / 20), 1]) {
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
          if (i === j || units[i] < d) continue;
          const gain = f(i, units[i] - d) + f(j, units[j] + d) - f(i, units[i]) - f(j, units[j]);
          if (gain > 1e-9) {
            units[i] -= d;
            units[j] += d;
            improved = true;
          }
        }
      }
    }
    if (!improved) break;
  }
  const alloc: Record<string, number> = Object.fromEntries(curves.map((c, i) => [c.id, units[i] * inc]));
  const marginal: Record<string, number> = {};
  curves.forEach((c, i) => {
    const x = units[i] * inc;
    marginal[c.id] = steadyResponse(x + 1, c.decay, c.half, c.beta, shape) - steadyResponse(x, c.decay, c.half, c.beta, shape);
  });
  return { alloc, sales: curves.reduce((s, _c, i) => s + f(i, units[i]), 0), marginal };
}

/* ─────────────── 7. Phân bổ đa điểm chạm ─────────────── */

export interface JourneyChannel {
  id: string;
  reach: number; // xác suất một khách chạm kênh này
  lift: number; // xác suất chuyển đổi tăng thêm nhờ kênh (độc lập)
  stage: number; // 0 = đầu phễu, 1 = cuối phễu: quyết định vị trí trong hành trình
}

export interface Journey {
  path: string[];
  pConv: number; // xác suất chuyển đổi kỳ vọng của hành trình
  converted: boolean;
}

/** Sinh hành trình: mỗi khách chạm một tập kênh, sắp theo giai đoạn phễu (có nhiễu); chuyển đổi = 1 − (1−nền)·Π(1−lift). */
export function simulateJourneys(channels: JourneyChannel[], users: number, baseRate: number, seed = 5): Journey[] {
  const r = rng(seed);
  const out: Journey[] = [];
  for (let u = 0; u < users; u++) {
    const touched = channels.filter((c) => r() < c.reach).map((c) => ({ c, pos: c.stage + 0.35 * randn(r) }));
    if (!touched.length) continue;
    touched.sort((a, b) => a.pos - b.pos);
    // Kênh cuối phễu đôi khi chạm 2 lần (ví dụ tìm lại thương hiệu trước khi mua).
    const path = touched.map((t) => t.c.id);
    const last = touched[touched.length - 1].c;
    if (last.stage > 0.6 && r() < 0.25) path.push(last.id);
    const pConv = 1 - (1 - baseRate) * touched.reduce((s, t) => s * (1 - t.c.lift), 1);
    out.push({ path, pConv, converted: r() < pConv });
  }
  return out;
}

export type AttributionModel = 'last' | 'first' | 'linear' | 'decay' | 'position' | 'markov' | 'shapley' | 'truth';

/** Đóng góp tăng thêm thật: tổng (P(chuyển đổi | hành trình) − P(chuyển đổi | hành trình bỏ kênh c)). */
export function trueIncremental(channels: JourneyChannel[], journeys: Journey[], baseRate: number): Record<string, number> {
  const lift = new Map(channels.map((c) => [c.id, c.lift]));
  const out: Record<string, number> = Object.fromEntries(channels.map((c) => [c.id, 0]));
  for (const j of journeys) {
    const set = [...new Set(j.path)];
    for (const id of set) {
      const without = 1 - (1 - baseRate) * set.filter((x) => x !== id).reduce((s, x) => s * (1 - (lift.get(x) ?? 0)), 1);
      out[id] += j.pConv - without;
    }
  }
  return out;
}

/** Các mô hình quy tắc: chia 1 đơn của mỗi hành trình chuyển đổi cho các điểm chạm. */
export function ruleAttribution(journeys: Journey[], ids: string[], model: 'last' | 'first' | 'linear' | 'decay' | 'position', halfLife = 2): Record<string, number> {
  const out: Record<string, number> = Object.fromEntries(ids.map((id) => [id, 0]));
  for (const j of journeys) {
    if (!j.converted) continue;
    const n = j.path.length;
    let w: number[];
    if (model === 'last') w = j.path.map((_, i) => (i === n - 1 ? 1 : 0));
    else if (model === 'first') w = j.path.map((_, i) => (i === 0 ? 1 : 0));
    else if (model === 'linear') w = j.path.map(() => 1 / n);
    else if (model === 'decay') {
      const raw = j.path.map((_, i) => Math.pow(0.5, (n - 1 - i) / halfLife));
      const s = sum(raw);
      w = raw.map((v) => v / s);
    } else {
      if (n === 1) w = [1];
      else if (n === 2) w = [0.5, 0.5];
      else w = j.path.map((_, i) => (i === 0 || i === n - 1 ? 0.4 : 0.2 / (n - 2)));
    }
    j.path.forEach((id, i) => (out[id] += w[i]));
  }
  return out;
}

/**
 * Markov bậc 1 (Anderl và cộng sự 2016): ma trận chuyển trạng thái start → kênh → chuyển đổi/không; hiệu ứng loại bỏ
 * của kênh = mức giảm xác suất tới "chuyển đổi" khi kênh đó dẫn thẳng vào "không chuyển đổi". Chia số đơn theo tỷ lệ.
 */
export function markovAttribution(journeys: Journey[], ids: string[]): { credit: Record<string, number>; removal: Record<string, number>; pConv: number } {
  const states = ['start', ...ids, 'conv', 'null'];
  const idx = new Map(states.map((s, i) => [s, i]));
  const S = states.length;
  const counts = Array.from({ length: S }, () => new Array(S).fill(0));
  for (const j of journeys) {
    const seq = ['start', ...j.path, j.converted ? 'conv' : 'null'];
    for (let i = 0; i + 1 < seq.length; i++) counts[idx.get(seq[i]) as number][idx.get(seq[i + 1]) as number]++;
  }
  const P = counts.map((row) => {
    const s = sum(row);
    return s > 0 ? row.map((v) => v / s) : row.map(() => 0);
  });
  const conv = idx.get('conv') as number;
  const nul = idx.get('null') as number;
  // Xác suất hấp thụ vào "conv" từ start, lặp giá trị (chuỗi hữu hạn bước, hội tụ nhanh).
  const absorb = (removed: number | null): number => {
    let v = new Array(S).fill(0);
    v[conv] = 1;
    for (let it = 0; it < 200; it++) {
      const nv = new Array(S).fill(0);
      nv[conv] = 1;
      for (let s = 0; s < S; s++) {
        if (s === conv || s === nul) continue;
        if (removed !== null && s === removed) continue; // trạng thái bị loại → xác suất 0
        let acc = 0;
        for (let t = 0; t < S; t++) if (P[s][t] > 0 && t !== removed) acc += P[s][t] * v[t];
        nv[s] = acc;
      }
      v = nv;
    }
    return v[idx.get('start') as number];
  };
  const base = absorb(null);
  const removal: Record<string, number> = {};
  for (const id of ids) removal[id] = base > 0 ? Math.max(0, (base - absorb(idx.get(id) as number)) / base) : 0;
  const totalConv = journeys.filter((j) => j.converted).length;
  const rs = sum(Object.values(removal)) || 1;
  const credit: Record<string, number> = Object.fromEntries(ids.map((id) => [id, (removal[id] / rs) * totalConv]));
  return { credit, removal, pConv: base };
}

/**
 * Shapley theo liên minh kênh: v(S) = tỷ lệ chuyển đổi của các hành trình có đúng tập kênh S, nhân số hành trình chạm S
 * (Shao & Li 2011, dạng đơn giản hóa). Giá trị Shapley chuẩn hóa để tổng bằng số đơn thực tế.
 */
export function shapleyAttribution(journeys: Journey[], ids: string[]): Record<string, number> {
  const n = ids.length;
  const bit = new Map(ids.map((id, i) => [id, 1 << i]));
  const conv = new Array(1 << n).fill(0);
  const cnt = new Array(1 << n).fill(0);
  for (const j of journeys) {
    let m = 0;
    for (const id of j.path) m |= bit.get(id) ?? 0;
    cnt[m]++;
    if (j.converted) conv[m]++;
  }
  const rate = conv.map((c, m) => (cnt[m] > 0 ? c / cnt[m] : 0));
  // v(S) = tỷ lệ chuyển đổi tốt nhất đạt được với các tập con của S (giá trị tăng dần theo tập).
  const v = new Array(1 << n).fill(0);
  for (let m = 1; m < 1 << n; m++) {
    if (cnt[m] >= 30) {
      v[m] = rate[m];
      continue;
    }
    // Tập ít dữ liệu: lấy giá trị tốt nhất của các tập con (giả định thêm kênh không làm giảm chuyển đổi).
    let best = 0;
    for (let k = 0; k < n; k++) if (m & (1 << k)) best = Math.max(best, v[m & ~(1 << k)]);
    v[m] = best;
  }
  const fact = (k: number): number => (k <= 1 ? 1 : k * fact(k - 1));
  const phi = new Array(n).fill(0);
  for (let i = 0; i < n; i++) {
    for (let m = 0; m < 1 << n; m++) {
      if (m & (1 << i)) continue;
      const s = popcount(m);
      const w = (fact(s) * fact(n - s - 1)) / fact(n);
      phi[i] += w * (v[m | (1 << i)] - v[m]);
    }
  }
  const totalConv = journeys.filter((j) => j.converted).length;
  const ps = sum(phi) || 1;
  return Object.fromEntries(ids.map((id, i) => [id, (phi[i] / ps) * totalConv]));
}

function popcount(m: number): number {
  let c = 0;
  while (m) {
    c += m & 1;
    m >>>= 1;
  }
  return c;
}

/** Chuẩn hóa về tỷ phần (%) để so các mô hình với nhau. */
export function toShares(rec: Record<string, number>): Record<string, number> {
  const s = sum(Object.values(rec).map((v) => Math.max(0, v))) || 1;
  return Object.fromEntries(Object.entries(rec).map(([k, v]) => [k, (Math.max(0, v) / s) * 100]));
}

/** Sai lệch tuyệt đối trung bình (điểm %) giữa hai bảng tỷ phần. */
export function shareError(a: Record<string, number>, b: Record<string, number>): number {
  const keys = Object.keys(b);
  return keys.length ? sum(keys.map((k) => Math.abs((a[k] ?? 0) - b[k]))) / keys.length : 0;
}

/* ─────────────── 8. Cohort, sBG, LTV, RFM ─────────────── */

function lbeta(a: number, b: number): number {
  return lgamma(a) + lgamma(b) - lgamma(a + b);
}

/** log Γ(x) (Lanczos). */
export function lgamma(x: number): number {
  const g = 7;
  const c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - lgamma(1 - x);
  const xx = x - 1;
  let a = c[0];
  const t = xx + g + 0.5;
  for (let i = 1; i < g + 2; i++) a += c[i] / (xx + i);
  return 0.5 * Math.log(2 * Math.PI) + (xx + 0.5) * Math.log(t) - t + Math.log(a);
}

/** Hàm sống sót sBG: S(t) = B(a, b+t) / B(a, b). */
export function sbgSurvival(a: number, b: number, t: number): number {
  return Math.exp(lbeta(a, b + t) - lbeta(a, b));
}

/** Ước lượng hợp lý cực đại (a, b) của sBG từ số khách còn hoạt động theo kỳ của một hoặc nhiều cohort. */
export function fitSbg(cohorts: number[][]): { a: number; b: number; ll: number } {
  const ll = (a: number, b: number) => {
    let s = 0;
    for (const alive of cohorts) {
      for (let t = 1; t < alive.length; t++) {
        const lost = alive[t - 1] - alive[t];
        const pChurn = sbgSurvival(a, b, t - 1) - sbgSurvival(a, b, t);
        if (lost > 0) s += lost * Math.log(Math.max(1e-300, pChurn));
      }
      const T = alive.length - 1;
      if (T >= 1 && alive[T] > 0) s += alive[T] * Math.log(Math.max(1e-300, sbgSurvival(a, b, T)));
    }
    return s;
  };
  // Dò lưới log-tham số rồi tinh chỉnh tọa độ.
  let best = { la: 0, lb: 0, ll: -Infinity };
  for (let la = -3; la <= 3; la += 0.25) for (let lb = -3; lb <= 4; lb += 0.25) {
    const v = ll(Math.exp(la), Math.exp(lb));
    if (v > best.ll) best = { la, lb, ll: v };
  }
  let step = 0.125;
  while (step > 1e-4) {
    let moved = false;
    for (const [da, db] of [
      [step, 0],
      [-step, 0],
      [0, step],
      [0, -step],
      [step, step],
      [-step, -step],
    ]) {
      const v = ll(Math.exp(best.la + da), Math.exp(best.lb + db));
      if (v > best.ll) {
        best = { la: best.la + da, lb: best.lb + db, ll: v };
        moved = true;
      }
    }
    if (!moved) step /= 2;
  }
  return { a: Math.exp(best.la), b: Math.exp(best.lb), ll: best.ll };
}

/** LTV chiết khấu theo sBG: biên mỗi kỳ × Σ S(t)/(1+d)^t (kỳ 0 là kỳ mua đầu). */
export function ltvSbg(margin: number, a: number, b: number, discount = 0.01, periods = 60): number {
  let v = 0;
  for (let t = 0; t < periods; t++) v += (margin * sbgSurvival(a, b, t)) / Math.pow(1 + discount, t);
  return v;
}

/**
 * Sinh cohort theo tháng từ quá trình sBG thật: mỗi khách có xác suất rời bỏ θ ~ Beta(a, b), giữ nguyên suốt đời.
 * `sizes[i]` là số khách mới của cohort i; cohort i quan sát được (months − i) kỳ.
 */
export function simulateCohorts(p: { a: number; b: number; sizes: number[]; months: number; seed?: number }): number[][] {
  const r = rng(p.seed ?? 3);
  const gamma = (k: number): number => {
    // Marsaglia–Tsang
    if (k < 1) return gamma(k + 1) * Math.pow(r(), 1 / k);
    const d = k - 1 / 3;
    const c = 1 / Math.sqrt(9 * d);
    for (;;) {
      let x: number;
      let v: number;
      do {
        x = randn(r);
        v = 1 + c * x;
      } while (v <= 0);
      v = v * v * v;
      const u = r();
      if (u < 1 - 0.0331 * x ** 4 || Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v;
    }
  };
  return p.sizes.map((size, i) => {
    const horizon = Math.max(1, p.months - i);
    const alive = new Array(horizon).fill(0);
    for (let u = 0; u < size; u++) {
      const g1 = gamma(p.a);
      const theta = g1 / (g1 + gamma(p.b));
      let t = 0;
      alive[0]++;
      while (t + 1 < horizon && r() >= theta) {
        t++;
        alive[t]++;
      }
    }
    return alive;
  });
}

export interface OrderRow {
  customer: string;
  date: Date;
  amount: number;
}

/** Đọc CSV đơn hàng: tự tìm cột mã khách, ngày, số tiền theo tên (VI/EN) hoặc theo thứ tự 3 cột đầu. */
export function parseOrdersCsv(text: string): { rows: OrderRow[]; skipped: number; columns: string[] } {
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/).filter((l) => l.trim());
  if (lines.length < 2) return { rows: [], skipped: 0, columns: [] };
  const sep = (lines[0].match(/;/g)?.length ?? 0) > (lines[0].match(/,/g)?.length ?? 0) ? ';' : lines[0].includes('\t') ? '\t' : ',';
  const split = (l: string) => l.split(sep).map((s) => s.trim().replace(/^"|"$/g, ''));
  const head = split(lines[0]).map((h) => h.toLowerCase());
  const find = (re: RegExp, fallback: number) => {
    const i = head.findIndex((h) => re.test(h));
    return i >= 0 ? i : fallback;
  };
  const ci = find(/(customer|khach|khách|client|user|email|phone|sdt|id)/, 0);
  const di = find(/(date|ngay|ngày|time|thoi|thời)/, 1);
  const ai = find(/(amount|total|revenue|tien|tiền|gia|giá|value|doanh)/, 2);
  const rows: OrderRow[] = [];
  let skipped = 0;
  for (const line of lines.slice(1)) {
    const f = split(line);
    const raw = f[di] ?? '';
    let date: Date | null = null;
    const dmy = raw.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})/);
    if (dmy) date = new Date(Date.UTC(+dmy[3], +dmy[2] - 1, +dmy[1]));
    else {
      const d = new Date(raw);
      if (!Number.isNaN(d.getTime())) date = d;
    }
    const amount = Number(String(f[ai] ?? '').replace(/[^\d.-]/g, ''));
    const customer = f[ci] ?? '';
    if (!customer || !date || !Number.isFinite(amount)) {
      skipped++;
      continue;
    }
    rows.push({ customer, date, amount });
  }
  return { rows, skipped, columns: [head[ci] ?? '', head[di] ?? '', head[ai] ?? ''] };
}

const monthKey = (d: Date) => d.getUTCFullYear() * 12 + d.getUTCMonth();

/** Ma trận cohort theo tháng: hàng = tháng mua đầu, cột = tháng thứ k sau đó, giá trị = số khách có mua trong tháng đó. */
export function cohortMatrix(rows: OrderRow[]): { labels: string[]; sizes: number[]; matrix: number[][] } {
  if (!rows.length) return { labels: [], sizes: [], matrix: [] };
  const first = new Map<string, number>();
  for (const r of rows) {
    const m = monthKey(r.date);
    const f = first.get(r.customer);
    if (f === undefined || m < f) first.set(r.customer, m);
  }
  const minM = Math.min(...first.values());
  const maxM = Math.max(...rows.map((r) => monthKey(r.date)));
  const nC = Math.min(24, maxM - minM + 1);
  const startM = maxM - nC + 1;
  const active = Array.from({ length: nC }, () => Array.from({ length: nC }, () => new Set<string>()));
  for (const r of rows) {
    const f = first.get(r.customer) as number;
    if (f < startM) continue;
    const k = monthKey(r.date) - f;
    active[f - startM][k]?.add(r.customer);
  }
  const labels = Array.from({ length: nC }, (_, i) => {
    const m = startM + i;
    return `${String((m % 12) + 1).padStart(2, '0')}/${Math.floor(m / 12)}`;
  });
  const matrix = active.map((row, i) => row.slice(0, nC - i).map((s) => s.size));
  return { labels, sizes: matrix.map((r) => r[0] ?? 0), matrix };
}

export type RfmSegment = 'champions' | 'loyal' | 'potential' | 'new' | 'at_risk' | 'hibernating' | 'lost';

export interface RfmResult {
  customers: number;
  segments: Record<RfmSegment, { count: number; revenue: number }>;
  asOf: Date;
}

/** RFM theo ngũ phân vị (5 = tốt nhất) và quy tắc nhóm phổ biến. */
export function rfm(rows: OrderRow[]): RfmResult {
  const empty = (): Record<RfmSegment, { count: number; revenue: number }> => ({
    champions: { count: 0, revenue: 0 },
    loyal: { count: 0, revenue: 0 },
    potential: { count: 0, revenue: 0 },
    new: { count: 0, revenue: 0 },
    at_risk: { count: 0, revenue: 0 },
    hibernating: { count: 0, revenue: 0 },
    lost: { count: 0, revenue: 0 },
  });
  if (!rows.length) return { customers: 0, segments: empty(), asOf: new Date() };
  const asOf = new Date(Math.max(...rows.map((r) => r.date.getTime())) + 86400_000);
  const by = new Map<string, { last: number; f: number; m: number }>();
  for (const r of rows) {
    const g = by.get(r.customer) ?? { last: 0, f: 0, m: 0 };
    g.last = Math.max(g.last, r.date.getTime());
    g.f++;
    g.m += r.amount;
    by.set(r.customer, g);
  }
  const list = [...by.values()].map((g) => ({ rec: (asOf.getTime() - g.last) / 86400_000, f: g.f, m: g.m }));
  const score = (vals: number[], v: number, higherBetter: boolean) => {
    const sorted = [...vals].sort((a, b) => a - b);
    const rank = sorted.filter((x) => x < v).length + sorted.filter((x) => x === v).length / 2;
    const q = rank / sorted.length;
    const s = Math.min(5, Math.max(1, Math.ceil(q * 5) || 1));
    return higherBetter ? s : 6 - s;
  };
  const recs = list.map((x) => x.rec);
  const fs = list.map((x) => x.f);
  const ms = list.map((x) => x.m);
  const segs = empty();
  for (const x of list) {
    const R = score(recs, x.rec, false);
    const F = score(fs, x.f, true);
    const M = score(ms, x.m, true);
    const fm = (F + M) / 2;
    let seg: RfmSegment;
    if (R >= 4 && fm >= 4) seg = 'champions';
    else if (R >= 3 && fm >= 3) seg = 'loyal';
    else if (R >= 4 && x.f <= 1) seg = 'new';
    else if (R >= 3) seg = 'potential';
    else if (fm >= 3) seg = 'at_risk';
    else if (R === 2) seg = 'hibernating';
    else seg = 'lost';
    segs[seg].count++;
    segs[seg].revenue += x.m;
  }
  return { customers: list.length, segments: segs, asOf };
}
