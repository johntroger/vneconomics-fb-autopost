/**
 * Mô hình định lượng thuần (không phụ thuộc React) cho Phòng Định lượng & Danh mục Vĩ mô.
 *
 * Tất cả hàm nhận ma trận lợi suất theo kỳ R (hàng = kỳ, cột = tài sản) và ppy (số kỳ/năm),
 * nên chạy được cả với dữ liệu tháng (ppy = 12) lẫn dữ liệu năm dự phòng (ppy = 1).
 *
 * Nguồn công thức:
 *  - Markowitz (1952) "Portfolio Selection"; Sharpe (1966); đường thị trường vốn (Tobin 1958).
 *  - Đóng góp rủi ro & Equal Risk Contribution: Maillard, Roncalli & Teïletche (2010).
 *  - VaR/CVaR: RiskMetrics (1996); Cornish–Fisher (1937); kiểm định Kupiec (1995) POF.
 *  - Kelly (1956), Thorp (2006): f* = (μ − r_f) / σ² cho lợi suất liên tục.
 *  - Mô phỏng Monte Carlo: lợi suất chuẩn (GBM rời rạc) hoặc bootstrap lịch sử (Efron 1979).
 */

/* ─────────────── Thống kê cơ bản ─────────────── */

export function mean(xs: number[]): number {
  return xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : 0;
}

export function stdev(xs: number[]): number {
  if (xs.length < 2) return 0;
  const m = mean(xs);
  return Math.sqrt(xs.reduce((s, x) => s + (x - m) ** 2, 0) / (xs.length - 1));
}

export function skewness(xs: number[]): number {
  const n = xs.length;
  if (n < 3) return 0;
  const m = mean(xs);
  const s = Math.sqrt(xs.reduce((a, x) => a + (x - m) ** 2, 0) / n);
  if (s === 0) return 0;
  return xs.reduce((a, x) => a + ((x - m) / s) ** 3, 0) / n;
}

/** Độ nhọn vượt chuẩn (excess kurtosis; phân phối chuẩn = 0). */
export function excessKurtosis(xs: number[]): number {
  const n = xs.length;
  if (n < 4) return 0;
  const m = mean(xs);
  const s2 = xs.reduce((a, x) => a + (x - m) ** 2, 0) / n;
  if (s2 === 0) return 0;
  return xs.reduce((a, x) => a + (x - m) ** 4, 0) / n / (s2 * s2) - 3;
}

export function column(R: number[][], j: number): number[] {
  return R.map((row) => row[j]);
}

export function meanVector(R: number[][]): number[] {
  if (!R.length) return [];
  return R[0].map((_, j) => mean(column(R, j)));
}

/** Ma trận hiệp phương sai mẫu (chia n − 1). */
export function covarianceMatrix(R: number[][]): number[][] {
  const T = R.length;
  const N = R[0]?.length ?? 0;
  const mu = meanVector(R);
  const C = Array.from({ length: N }, () => new Array(N).fill(0));
  if (T < 2) return C;
  for (let i = 0; i < N; i++) {
    for (let j = i; j < N; j++) {
      let s = 0;
      for (let t = 0; t < T; t++) s += (R[t][i] - mu[i]) * (R[t][j] - mu[j]);
      C[i][j] = C[j][i] = s / (T - 1);
    }
  }
  return C;
}

export function correlationMatrix(C: number[][]): number[][] {
  return C.map((row, i) =>
    row.map((c, j) => {
      const d = Math.sqrt(C[i][i] * C[j][j]);
      return i === j ? 1 : d > 0 ? c / d : 0;
    }),
  );
}

export function matVec(A: number[][], v: number[]): number[] {
  return A.map((row) => row.reduce((s, a, j) => s + a * v[j], 0));
}

export function dot(a: number[], b: number[]): number {
  return a.reduce((s, x, i) => s + x * b[i], 0);
}

/** Mức sụt giảm lớn nhất (âm, theo phần) của một chuỗi giá trị. */
export function maxDrawdown(values: number[]): { mdd: number; peakIdx: number; troughIdx: number } {
  let peak = values[0] ?? 0;
  let peakIdx = 0;
  let best = { mdd: 0, peakIdx: 0, troughIdx: 0 };
  values.forEach((v, i) => {
    if (v > peak) {
      peak = v;
      peakIdx = i;
    }
    const dd = peak > 0 ? v / peak - 1 : 0;
    if (dd < best.mdd) best = { mdd: dd, peakIdx, troughIdx: i };
  });
  return best;
}

export function cumulative(returns: number[], start = 1): number[] {
  const out = [start];
  for (const r of returns) out.push(out[out.length - 1] * (1 + r));
  return out;
}

/* ─────────────── Thống kê từng tài sản ─────────────── */

export interface AssetStats {
  /** Lợi suất số học bình quân năm (μ × ppy). */
  meanAnn: number;
  /** Lợi suất kép bình quân năm (CAGR). */
  cagr: number;
  /** Độ lệch chuẩn năm (σ × √ppy). */
  volAnn: number;
  maxDd: number;
  best: number;
  worst: number;
  skew: number;
  kurt: number;
  totalReturn: number;
}

export function assetStats(rets: number[], ppy: number): AssetStats {
  const path = cumulative(rets);
  const years = rets.length / ppy;
  const total = path[path.length - 1] - 1;
  return {
    meanAnn: mean(rets) * ppy,
    cagr: years > 0 ? Math.pow(Math.max(1e-12, 1 + total), 1 / years) - 1 : 0,
    volAnn: stdev(rets) * Math.sqrt(ppy),
    maxDd: maxDrawdown(path).mdd,
    best: rets.length ? Math.max(...rets) : 0,
    worst: rets.length ? Math.min(...rets) : 0,
    skew: skewness(rets),
    kurt: excessKurtosis(rets),
    totalReturn: total,
  };
}

/* ─────────────── Danh mục ─────────────── */

export interface PortfolioStats {
  /** Lợi suất kỳ vọng năm. */
  ret: number;
  /** Độ lệch chuẩn năm có tính tương quan: √(wᵀΣw · ppy). */
  vol: number;
  /** Độ lệch chuẩn nếu mọi tài sản tương quan hoàn hảo (Σ wᵢσᵢ). */
  volNoDiversification: number;
  sharpe: number;
}

export function portfolioStats(w: number[], muPer: number[], covPer: number[][], ppy: number, rfAnn: number): PortfolioStats {
  const ret = dot(w, muPer) * ppy;
  const varPer = Math.max(0, dot(w, matVec(covPer, w)));
  const vol = Math.sqrt(varPer * ppy);
  const volNoDiversification = w.reduce((s, wi, i) => s + wi * Math.sqrt(Math.max(0, covPer[i][i]) * ppy), 0);
  return { ret, vol, volNoDiversification, sharpe: vol > 1e-9 ? (ret - rfAnn) / vol : 0 };
}

/** Lợi suất theo kỳ của danh mục tái cân bằng mỗi kỳ (tỷ trọng cố định). */
export function portfolioReturns(R: number[][], w: number[]): number[] {
  return R.map((row) => dot(row, w));
}

/**
 * Đóng góp rủi ro (Euler): RCᵢ = wᵢ·(Σw)ᵢ / σ_p, tổng các RCᵢ = σ_p.
 * Trả về phần trăm đóng góp (tổng 100).
 */
export function riskContributions(w: number[], cov: number[][]): number[] {
  const Sw = matVec(cov, w);
  const v = dot(w, Sw);
  if (v <= 0) return w.map(() => 0);
  return w.map((wi, i) => ((wi * Sw[i]) / v) * 100);
}

/** Chiếu một vectơ lên đơn hình {w ≥ 0, Σw = 1} (Duchi và cộng sự 2008). */
export function projectSimplex(v: number[]): number[] {
  const n = v.length;
  const u = [...v].sort((a, b) => b - a);
  let css = 0;
  let theta = 0;
  for (let i = 0; i < n; i++) {
    css += u[i];
    const t = (css - 1) / (i + 1);
    if (i === n - 1 || u[i + 1] <= t) {
      theta = t;
      break;
    }
  }
  return v.map((x) => Math.max(0, x - theta));
}

/**
 * Tối đa hóa wᵀμ − (γ/2)·wᵀΣw với ràng buộc chỉ mua (w ≥ 0, Σw = 1), bằng gradient chiếu.
 * mask: tài sản false bị ép tỷ trọng 0.
 */
export function meanVarianceOptimal(mu: number[], cov: number[][], gamma: number, mask?: boolean[], iters = 1500): number[] {
  const n = mu.length;
  const active = mask ?? new Array(n).fill(true);
  const k = active.filter(Boolean).length || 1;
  let w = active.map((a) => (a ? 1 / k : 0));
  const trace = cov.reduce((s, row, i) => s + Math.abs(row[i]), 0);
  const L = Math.max(1e-9, gamma * trace);
  const step = 1 / L;
  for (let it = 0; it < iters; it++) {
    const Sw = matVec(cov, w);
    const next = w.map((wi, i) => (active[i] ? wi + step * (mu[i] - gamma * Sw[i]) : -1e9));
    const p = projectSimplex(next);
    let delta = 0;
    for (let i = 0; i < n; i++) delta += Math.abs(p[i] - w[i]);
    w = p;
    if (delta < 1e-10) break;
  }
  return w;
}

export function minVarianceWeights(cov: number[][], mask?: boolean[]): number[] {
  return meanVarianceOptimal(new Array(cov.length).fill(0), cov, 1, mask, 4000);
}

export interface FrontierPoint {
  w: number[];
  ret: number;
  vol: number;
  sharpe: number;
}

/**
 * Biên hiệu quả chỉ mua: quét hệ số ngại rủi ro γ từ rất lớn (danh mục rủi ro thấp nhất)
 * đến rất nhỏ (tài sản lợi suất cao nhất). Trả điểm sắp theo độ biến động tăng dần.
 */
export function efficientFrontier(muPer: number[], covPer: number[][], ppy: number, rfAnn: number, mask?: boolean[], points = 40): FrontierPoint[] {
  const out: FrontierPoint[] = [];
  const add = (w: number[]) => {
    const s = portfolioStats(w, muPer, covPer, ppy, rfAnn);
    out.push({ w, ret: s.ret, vol: s.vol, sharpe: s.sharpe });
  };
  add(minVarianceWeights(covPer, mask));
  for (let i = 0; i < points; i++) {
    const gamma = Math.pow(10, 4 - (6 * i) / (points - 1)); // 1e4 → 1e-2
    add(meanVarianceOptimal(muPer, covPer, gamma, mask));
  }
  out.sort((a, b) => a.vol - b.vol);
  // Bỏ điểm trùng và điểm nằm dưới biên (lợi suất giảm khi rủi ro tăng).
  const clean: FrontierPoint[] = [];
  for (const p of out) {
    const last = clean[clean.length - 1];
    if (last && Math.abs(p.vol - last.vol) < 5e-4) continue;
    if (last && p.ret < last.ret - 1e-6) continue;
    clean.push(p);
  }
  return clean;
}

export function maxSharpePoint(frontier: FrontierPoint[]): FrontierPoint | null {
  return frontier.reduce<FrontierPoint | null>((best, p) => (!best || p.sharpe > best.sharpe ? p : best), null);
}

/** PRNG Mulberry32: tái lập được theo hạt giống. */
export function createPrng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function gaussian(rand: () => number): number {
  const u1 = Math.max(1e-12, rand());
  const u2 = rand();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

/** Đám mây danh mục ngẫu nhiên (Dirichlet đều) để vẽ quanh biên hiệu quả. */
export function randomPortfolios(muPer: number[], covPer: number[][], ppy: number, rfAnn: number, count: number, seed = 7, mask?: boolean[]): { ret: number; vol: number }[] {
  const rand = createPrng(seed);
  const n = muPer.length;
  const active = mask ?? new Array(n).fill(true);
  const out: { ret: number; vol: number }[] = [];
  for (let c = 0; c < count; c++) {
    const raw = active.map((a) => (a ? -Math.log(Math.max(1e-12, rand())) : 0));
    const s = raw.reduce((x, y) => x + y, 0) || 1;
    const w = raw.map((x) => x / s);
    const st = portfolioStats(w, muPer, covPer, ppy, rfAnn);
    out.push({ ret: st.ret, vol: st.vol });
  }
  return out;
}

/* ─────────────── Ngang bằng rủi ro ─────────────── */

/** Tỷ trọng nghịch đảo độ biến động: wᵢ ∝ 1/σᵢ (bỏ qua tương quan). */
export function inverseVolWeights(cov: number[][], mask?: boolean[]): number[] {
  const inv = cov.map((row, i) => ((mask ? mask[i] : true) && row[i] > 0 ? 1 / Math.sqrt(row[i]) : 0));
  const s = inv.reduce((a, b) => a + b, 0) || 1;
  return inv.map((x) => x / s);
}

/**
 * Equal Risk Contribution (Maillard, Roncalli & Teïletche 2010): mỗi tài sản đóng góp cùng một phần rủi ro.
 * Lặp nhân wᵢ ← wᵢ·(σ²_p/N / (wᵢ(Σw)ᵢ))^½ rồi chuẩn hóa; hội tụ nhanh với ma trận hiệp phương sai dương.
 */
export function equalRiskContributionWeights(cov: number[][], mask?: boolean[], iters = 2000): number[] {
  const n = cov.length;
  const active = mask ?? new Array(n).fill(true);
  let w = inverseVolWeights(cov, active);
  const k = active.filter(Boolean).length || 1;
  for (let it = 0; it < iters; it++) {
    const Sw = matVec(cov, w);
    const v = dot(w, Sw);
    if (v <= 0) break;
    const target = v / k;
    const next = w.map((wi, i) => {
      if (!active[i] || wi <= 0) return 0;
      const rc = wi * Sw[i];
      return rc > 0 ? wi * Math.sqrt(target / rc) : wi;
    });
    const s = next.reduce((a, b) => a + b, 0) || 1;
    const normed = next.map((x) => x / s);
    let delta = 0;
    for (let i = 0; i < n; i++) delta += Math.abs(normed[i] - w[i]);
    w = normed;
    if (delta < 1e-12) break;
  }
  return w;
}

/* ─────────────── Kelly ─────────────── */

export interface KellyResult {
  /** Tỷ lệ Kelly đầy đủ cho cả danh mục rủi ro (1 = 100% vốn, > 1 nghĩa là đi vay). */
  full: number;
  half: number;
  /** Tăng trưởng kép kỳ vọng g(f) = r_f + f(μ − r_f) − f²σ²/2 tại các mức f. */
  growthAt: (f: number) => number;
}

export function kellyFraction(retAnn: number, volAnn: number, rfAnn: number): KellyResult {
  const excess = retAnn - rfAnn;
  const v = Math.max(1e-9, volAnn * volAnn);
  const full = excess > 0 ? excess / v : 0;
  return {
    full,
    half: full / 2,
    growthAt: (f: number) => rfAnn + f * excess - (f * f * v) / 2,
  };
}

/* ─────────────── VaR & CVaR ─────────────── */

/** Hàm erf (Abramowitz–Stegun 7.1.26, sai số < 1.5e-7). */
export function erf(x: number): number {
  const s = Math.sign(x);
  const a = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * a);
  const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-a * a);
  return s * y;
}

export const normPdf = (z: number): number => Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
export const normCdf = (z: number): number => 0.5 * (1 + erf(z / Math.SQRT2));

/** Phân vị chuẩn tắc (Acklam), đủ chính xác cho 0.001–0.999. */
export function normInv(p: number): number {
  const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239];
  const b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572];
  const c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
  const d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
  const pl = 0.02425;
  if (p <= 0) return -Infinity;
  if (p >= 1) return Infinity;
  if (p < pl) {
    const q = Math.sqrt(-2 * Math.log(p));
    return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }
  if (p > 1 - pl) return -normInv(1 - p);
  const q = p - 0.5;
  const r = q * q;
  return ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
}

export interface VarResult {
  /** Mức lỗ (số dương, theo phần) ở độ tin cậy conf trong một kỳ. */
  varParam: number;
  cvarParam: number;
  varCornishFisher: number;
  varHist: number;
  cvarHist: number;
}

/**
 * VaR/CVaR một kỳ của chuỗi lợi suất danh mục:
 *  - Tham số (chuẩn): VaR = −(μ + zσ), CVaR = −μ + σ·φ(z)/(1 − conf).
 *  - Cornish–Fisher: điều chỉnh z theo độ lệch và độ nhọn của dữ liệu.
 *  - Lịch sử: phân vị thực nghiệm, CVaR = trung bình các kỳ tệ hơn VaR.
 */
export function valueAtRisk(rets: number[], conf: number): VarResult {
  const mu = mean(rets);
  const sd = stdev(rets);
  const z = normInv(1 - conf); // âm
  const S = skewness(rets);
  const K = excessKurtosis(rets);
  const zcf = z + ((z * z - 1) * S) / 6 + ((z * z * z - 3 * z) * K) / 24 - ((2 * z * z * z - 5 * z) * S * S) / 36;
  const sorted = [...rets].sort((a, b) => a - b);
  const n = sorted.length;
  // Phân vị nội suy tuyến tính (kiểu R-7).
  const h = (n - 1) * (1 - conf);
  const lo = Math.floor(h);
  const q = n ? sorted[lo] + (h - lo) * ((sorted[Math.min(n - 1, lo + 1)] ?? sorted[lo]) - sorted[lo]) : 0;
  const tail = sorted.filter((x) => x <= q);
  return {
    varParam: Math.max(0, -(mu + z * sd)),
    cvarParam: Math.max(0, -mu + (sd * normPdf(z)) / (1 - conf)),
    varCornishFisher: Math.max(0, -(mu + zcf * sd)),
    varHist: Math.max(0, -q),
    cvarHist: Math.max(0, tail.length ? -mean(tail) : -q),
  };
}

export interface KupiecResult {
  breaches: number;
  expected: number;
  lr: number;
  pValue: number;
  /** true khi không bác bỏ mô hình ở mức ý nghĩa 5%. */
  pass: boolean;
}

/** Kiểm định Kupiec (1995) tỷ lệ vượt ngưỡng: x lần vượt trong T kỳ với xác suất kỳ vọng p. */
export function kupiecTest(T: number, x: number, p: number): KupiecResult {
  const expected = T * p;
  if (T <= 0) return { breaches: x, expected, lr: 0, pValue: 1, pass: true };
  const phat = x / T;
  const ll = (q: number) => (x > 0 ? x * Math.log(q) : 0) + (T - x > 0 ? (T - x) * Math.log(1 - q) : 0);
  // Ở hai biên x = 0 hoặc x = T, log-likelihood tại p̂ bằng 0.
  const lr = phat <= 0 || phat >= 1 ? -2 * ll(p) : -2 * (ll(p) - ll(phat));
  const lrSafe = Math.max(0, Number.isFinite(lr) ? lr : 0);
  // Phân phối χ²(1): P(χ² > lr) = erfc(√(lr/2)).
  const pValue = 1 - erf(Math.sqrt(lrSafe / 2));
  return { breaches: x, expected, lr: lrSafe, pValue, pass: pValue >= 0.05 };
}

/**
 * Kiểm định lại VaR: ước lượng VaR trên cửa sổ trượt `lookback` kỳ rồi đếm số kỳ sau đó lỗ vượt VaR.
 */
export function backtestVar(rets: number[], conf: number, lookback: number, method: 'param' | 'hist'): { T: number; breaches: number; points: { i: number; var: number; ret: number; breach: boolean }[] } {
  const points: { i: number; var: number; ret: number; breach: boolean }[] = [];
  for (let i = lookback; i < rets.length; i++) {
    const win = rets.slice(i - lookback, i);
    const v = valueAtRisk(win, conf);
    const est = method === 'param' ? v.varParam : v.varHist;
    const breach = rets[i] < -est;
    points.push({ i, var: est, ret: rets[i], breach });
  }
  return { T: points.length, breaches: points.filter((p) => p.breach).length, points };
}

/* ─────────────── Monte Carlo ─────────────── */

export interface MonteCarloInput {
  /** Lợi suất danh mục lịch sử theo kỳ (dùng cho bootstrap và để ước lượng μ, σ). */
  periodRets: number[];
  ppy: number;
  capital: number;
  /** Góp thêm mỗi tháng (VND); quy đổi theo kỳ = monthly × 12 / ppy. */
  monthly: number;
  years: number;
  paths: number;
  seed: number;
  method: 'normal' | 'bootstrap';
  /** Ghi đè lợi suất kỳ vọng năm (theo phần), ví dụ khi người học muốn giả định thận trọng hơn quá khứ. */
  overrideRetAnn?: number | null;
  /** Lạm phát năm (theo phần) để quy về sức mua hôm nay. 0 = danh nghĩa. */
  inflation: number;
  goal?: number;
}

export interface MonteCarloOutput {
  /** Theo từng năm 0..years: các phân vị tài sản. */
  bands: { year: number; p5: number; p25: number; p50: number; p75: number; p95: number; invested: number }[];
  finals: number[];
  probLoss: number;
  probGoal: number | null;
  medianCagr: number;
  /** Lợi suất kỳ vọng năm và độ biến động năm thực tế dùng trong mô phỏng. */
  retAnn: number;
  volAnn: number;
}

export function percentile(sorted: number[], q: number): number {
  if (!sorted.length) return 0;
  const h = (sorted.length - 1) * q;
  const lo = Math.floor(h);
  const hi = Math.min(sorted.length - 1, lo + 1);
  return sorted[lo] + (h - lo) * (sorted[hi] - sorted[lo]);
}

export function monteCarloWealth(inp: MonteCarloInput): MonteCarloOutput {
  const { periodRets, ppy, capital, years, paths, method } = inp;
  const steps = Math.max(1, Math.round(years * ppy));
  const contrib = (inp.monthly * 12) / ppy;
  const rand = createPrng(inp.seed);
  const muHist = mean(periodRets);
  const sd = stdev(periodRets);
  const muPer = inp.overrideRetAnn != null ? inp.overrideRetAnn / ppy : muHist;
  const shift = muPer - muHist; // dời bootstrap cho khớp lợi suất ghi đè
  const deflPer = Math.pow(1 + inp.inflation, 1 / ppy);
  const yearly: number[][] = Array.from({ length: years + 1 }, () => []);
  const finals: number[] = [];
  const n = periodRets.length;
  for (let p = 0; p < paths; p++) {
    let w = capital;
    let defl = 1;
    yearly[0].push(w);
    for (let s = 1; s <= steps; s++) {
      const r = method === 'bootstrap' && n > 0 ? periodRets[Math.floor(rand() * n)] + shift : muPer + sd * gaussian(rand);
      w = Math.max(0, w * (1 + Math.max(-0.99, r)) + contrib);
      defl *= deflPer;
      if (s % ppy === 0) yearly[s / ppy]?.push(w / defl);
    }
    finals.push(w / defl);
  }
  const bands = yearly.map((vals, year) => {
    const sorted = [...vals].sort((a, b) => a - b);
    return {
      year,
      p5: percentile(sorted, 0.05),
      p25: percentile(sorted, 0.25),
      p50: percentile(sorted, 0.5),
      p75: percentile(sorted, 0.75),
      p95: percentile(sorted, 0.95),
      invested: capital + inp.monthly * 12 * year,
    };
  });
  const invested = capital + inp.monthly * 12 * years;
  const sortedF = [...finals].sort((a, b) => a - b);
  const median = percentile(sortedF, 0.5);
  return {
    bands,
    finals: sortedF,
    probLoss: finals.filter((f) => f < invested).length / Math.max(1, finals.length),
    probGoal: inp.goal ? finals.filter((f) => f >= (inp.goal as number)).length / Math.max(1, finals.length) : null,
    medianCagr: inp.monthly === 0 && capital > 0 ? Math.pow(Math.max(1e-12, median / capital), 1 / Math.max(1, years)) - 1 : NaN,
    retAnn: muPer * ppy,
    volAnn: sd * Math.sqrt(ppy),
  };
}

/* ─────────────── Kiểm định lại (backtest) và tái cân bằng ─────────────── */

export type RebalanceRule = 'none' | 'monthly' | 'quarterly' | 'annual' | 'band';

export interface BacktestResult {
  equity: number[];
  cagr: number;
  vol: number;
  sharpe: number;
  maxDd: number;
  /** Tổng doanh số giao dịch tái cân bằng / giá trị bình quân (lần). */
  turnover: number;
  rebalances: number;
  finalWeights: number[];
}

/**
 * Chạy danh mục qua lịch sử với một quy tắc tái cân bằng.
 * band: tái cân bằng khi một tài sản lệch quá bandPct điểm phần trăm so với mục tiêu.
 * costPct: chi phí giao dịch (theo phần) trên giá trị mua bán.
 */
export function backtestPortfolio(R: number[][], target: number[], ppy: number, rule: RebalanceRule, rfAnn: number, opts: { costPct?: number; bandPct?: number } = {}): BacktestResult {
  const cost = opts.costPct ?? 0.002;
  const band = (opts.bandPct ?? 5) / 100;
  const every = rule === 'monthly' ? Math.max(1, Math.round(ppy / 12)) : rule === 'quarterly' ? Math.max(1, Math.round(ppy / 4)) : rule === 'annual' ? ppy : Infinity;
  let hold = [...target];
  let value = 1;
  const equity = [1];
  const rets: number[] = [];
  let traded = 0;
  let rebalances = 0;
  R.forEach((row, t) => {
    const grown = hold.map((h, i) => h * (1 + row[i]));
    const newVal = grown.reduce((s, x) => s + x, 0);
    rets.push(newVal / value - 1);
    value = newVal;
    hold = grown;
    const weights = hold.map((h) => h / value);
    const due = rule === 'band' ? weights.some((wi, i) => Math.abs(wi - target[i]) > band) : (t + 1) % every === 0;
    if (due && rule !== 'none') {
      const turn = weights.reduce((s, wi, i) => s + Math.abs(wi - target[i]), 0) / 2;
      if (turn > 1e-9) {
        traded += turn;
        rebalances++;
        value *= 1 - turn * cost;
        hold = target.map((wi) => wi * value);
      }
    }
    equity.push(value);
  });
  const years = R.length / ppy;
  const vol = stdev(rets) * Math.sqrt(ppy);
  const cagr = years > 0 ? Math.pow(value, 1 / years) - 1 : 0;
  return {
    equity,
    cagr,
    vol,
    sharpe: vol > 1e-9 ? (mean(rets) * ppy - rfAnn) / vol : 0,
    maxDd: maxDrawdown(equity).mdd,
    turnover: traded,
    rebalances,
    finalWeights: hold.map((h) => h / value),
  };
}

/* ─────────────── Cú sốc ─────────────── */

/** Lợi suất danh mục (theo phần) khi mỗi tài sản đổi impacts[i] (theo phần). */
export function shockReturn(w: number[], impacts: number[]): number {
  return dot(w, impacts);
}

/** Tác động bổ sung theo mô hình nhân tố tuyến tính: Δrᵢ = β_rate·Δrate + β_cpi·Δcpi + β_fx·Δfx. */
export function factorImpact(base: number, beta: { rate: number; cpi: number; fx: number }, d: { rate: number; cpi: number; fx: number }): number {
  return base + beta.rate * d.rate + beta.cpi * d.cpi + beta.fx * d.fx;
}

/** Lợi suất từ mức giá tại hai chỉ số (theo phần). */
export function changeBetween(levels: number[], from: number, to: number): number | null {
  const a = levels[from];
  const b = levels[to];
  return a > 0 && b > 0 ? b / a - 1 : null;
}
