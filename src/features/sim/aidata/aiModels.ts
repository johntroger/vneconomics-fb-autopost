/**
 * Thuật toán học máy thuần TypeScript cho Phòng Thí nghiệm AI & Dữ liệu (/mo-phong/ai-data-lab/).
 * Mọi mô hình chạy thật trên trình duyệt, không gọi máy chủ: hồi quy đa thức + ridge, hồi quy logistic (IRLS),
 * ROC/AUC, ma trận chi phí, cây quyết định CART, rừng ngẫu nhiên, tầm quan trọng hoán vị, đặc trưng chuỗi thời gian,
 * kiểm định trượt (walk-forward), PSI, BM25/TF-IDF, hồ sơ CSV. Không phụ thuộc React để test bằng node:test.
 */

/* ─────────────── Số ngẫu nhiên có hạt giống ─────────────── */

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function gaussian(rng: () => number): number {
  let u = 0;
  while (u === 0) u = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rng());
}

export function shuffle<T>(arr: T[], rng: () => number): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* ─────────────── Thống kê cơ bản ─────────────── */

export const mean = (v: number[]): number => (v.length ? v.reduce((s, x) => s + x, 0) / v.length : NaN);

export function std(v: number[]): number {
  if (v.length < 2) return 0;
  const m = mean(v);
  return Math.sqrt(v.reduce((s, x) => s + (x - m) ** 2, 0) / (v.length - 1));
}

export function quantile(v: number[], q: number): number {
  if (!v.length) return NaN;
  const s = v.slice().sort((a, b) => a - b);
  const pos = (s.length - 1) * Math.min(1, Math.max(0, q));
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  return s[lo] + (s[hi] - s[lo]) * (pos - lo);
}

export const median = (v: number[]): number => quantile(v, 0.5);

export function histogram(v: number[], bins: number, lo?: number, hi?: number): { edges: number[]; counts: number[] } {
  const a = lo ?? Math.min(...v);
  let b = hi ?? Math.max(...v);
  if (b - a < 1e-12) b = a + 1;
  const counts = new Array(bins).fill(0);
  v.forEach((x) => {
    const k = Math.min(bins - 1, Math.max(0, Math.floor(((x - a) / (b - a)) * bins)));
    counts[k]++;
  });
  return { edges: Array.from({ length: bins + 1 }, (_, i) => a + ((b - a) * i) / bins), counts };
}

/* ─────────────── Đại số tuyến tính nhỏ ─────────────── */

/** Giải A x = b bằng khử Gauss có chọn trụ. A vuông n×n (bị sửa tại chỗ trên bản sao). */
export function solveLinear(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    if (Math.abs(M[p][c]) < 1e-14) M[p][c] = 1e-14;
    [M[c], M[p]] = [M[p], M[c]];
    for (let r = c + 1; r < n; r++) {
      const f = M[r][c] / M[c][c];
      if (f === 0) continue;
      for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k];
    }
  }
  const x = new Array(n).fill(0);
  for (let r = n - 1; r >= 0; r--) {
    let s = M[r][n];
    for (let k = r + 1; k < n; k++) s -= M[r][k] * x[k];
    x[r] = s / M[r][r];
  }
  return x;
}

/* ─────────────── Chuẩn hóa ─────────────── */

export interface Scaler {
  mu: number[];
  sd: number[];
}

export function fitScaler(X: number[][]): Scaler {
  const p = X[0]?.length ?? 0;
  const mu: number[] = [];
  const sd: number[] = [];
  for (let j = 0; j < p; j++) {
    const col = X.map((r) => r[j]);
    mu.push(mean(col));
    const s = std(col);
    sd.push(s > 1e-12 ? s : 1);
  }
  return { mu, sd };
}

export const applyScaler = (X: number[][], s: Scaler): number[][] => X.map((r) => r.map((v, j) => (v - s.mu[j]) / s.sd[j]));

/* ─────────────── Hồi quy đa thức (cơ sở Legendre) + ridge ─────────────── */

/** Đa thức Legendre P0..Pd tại x ∈ [-1, 1]: cơ sở gần trực giao, tránh ma trận suy biến khi bậc cao. */
export function legendreRow(x: number, degree: number): number[] {
  const out = [1];
  if (degree >= 1) out.push(x);
  for (let n = 1; n < degree; n++) out.push(((2 * n + 1) * x * out[n] - n * out[n - 1]) / (n + 1));
  return out;
}

export interface PolyModel {
  degree: number;
  lambda: number;
  coef: number[];
}

export function fitPoly(xs: number[], ys: number[], degree: number, lambda: number): PolyModel {
  const p = degree + 1;
  const A = Array.from({ length: p }, () => new Array(p).fill(0));
  const b = new Array(p).fill(0);
  xs.forEach((x, i) => {
    const r = legendreRow(x, degree);
    for (let a = 0; a < p; a++) {
      b[a] += r[a] * ys[i];
      for (let c = 0; c < p; c++) A[a][c] += r[a] * r[c];
    }
  });
  // Phạt mọi hệ số trừ hệ số chặn; nhân n để λ không phụ thuộc cỡ mẫu.
  for (let a = 1; a < p; a++) A[a][a] += lambda * xs.length + 1e-10;
  return { degree, lambda, coef: solveLinear(A, b) };
}

export const predictPoly = (m: PolyModel, x: number): number => legendreRow(x, m.degree).reduce((s, v, i) => s + v * m.coef[i], 0);

export function mse(m: PolyModel, xs: number[], ys: number[]): number {
  return mean(xs.map((x, i) => (predictPoly(m, x) - ys[i]) ** 2));
}

/** Hàm thật của bài 2: một chu kỳ kinh doanh cách điệu trên [-1, 1]. */
export const trueCurve = (x: number): number => Math.sin(2.4 * x + 0.4) + 0.35 * x;

export function makeCurveSample(n: number, noise: number, seed: number): { xs: number[]; ys: number[] } {
  const rng = mulberry32(seed);
  const xs: number[] = [];
  const ys: number[] = [];
  for (let i = 0; i < n; i++) {
    const x = rng() * 2 - 1;
    xs.push(x);
    ys.push(trueCurve(x) + noise * gaussian(rng));
  }
  return { xs, ys };
}

export function kFoldPolyError(xs: number[], ys: number[], degree: number, lambda: number, k = 5): number {
  const n = xs.length;
  const errs: number[] = [];
  for (let f = 0; f < k; f++) {
    const tx: number[] = [];
    const ty: number[] = [];
    const vx: number[] = [];
    const vy: number[] = [];
    for (let i = 0; i < n; i++) {
      if (i % k === f) {
        vx.push(xs[i]);
        vy.push(ys[i]);
      } else {
        tx.push(xs[i]);
        ty.push(ys[i]);
      }
    }
    if (!vx.length || tx.length <= degree) continue;
    errs.push(mse(fitPoly(tx, ty, degree, lambda), vx, vy));
  }
  return mean(errs);
}

/* ─────────────── Hồi quy logistic (IRLS / Newton) ─────────────── */

export interface LogitModel {
  scaler: Scaler;
  /** w[0] là hệ số chặn, w[1..p] ứng với đặc trưng đã chuẩn hóa. */
  w: number[];
  iterations: number;
}

const sigmoid = (z: number): number => (z >= 0 ? 1 / (1 + Math.exp(-z)) : Math.exp(z) / (1 + Math.exp(z)));

export function fitLogistic(X: number[][], y: number[], lambda = 0.01, maxIter = 30, classWeight = 1): LogitModel {
  const scaler = fitScaler(X);
  const Z = applyScaler(X, scaler);
  const p = (Z[0]?.length ?? 0) + 1;
  let w = new Array(p).fill(0);
  let it = 0;
  const n = Z.length;
  for (; it < maxIter; it++) {
    const H = Array.from({ length: p }, () => new Array(p).fill(0));
    const g = new Array(p).fill(0);
    for (let i = 0; i < n; i++) {
      const row = [1, ...Z[i]];
      const pr = sigmoid(row.reduce((s, v, j) => s + v * w[j], 0));
      const cw = y[i] === 1 ? classWeight : 1;
      const r = cw * (pr - y[i]);
      const s = cw * Math.max(1e-6, pr * (1 - pr));
      for (let a = 0; a < p; a++) {
        g[a] += r * row[a];
        for (let c = a; c < p; c++) H[a][c] += s * row[a] * row[c];
      }
    }
    for (let a = 0; a < p; a++) for (let c = 0; c < a; c++) H[a][c] = H[c][a];
    for (let a = 1; a < p; a++) {
      g[a] += lambda * n * w[a];
      H[a][a] += lambda * n;
    }
    const step = solveLinear(H, g);
    w = w.map((v, j) => v - step[j]);
    if (Math.max(...step.map(Math.abs)) < 1e-7) break;
  }
  return { scaler, w, iterations: it + 1 };
}

export function predictLogistic(m: LogitModel, X: number[][]): number[] {
  return applyScaler(X, m.scaler).map((r) => sigmoid(m.w[0] + r.reduce((s, v, j) => s + v * m.w[j + 1], 0)));
}

export function logLoss(p: number[], y: number[]): number {
  return mean(p.map((v, i) => -(y[i] * Math.log(Math.max(1e-12, v)) + (1 - y[i]) * Math.log(Math.max(1e-12, 1 - v)))));
}

/* ─────────────── Đánh giá phân loại ─────────────── */

export interface RocPoint {
  fpr: number;
  tpr: number;
  thr: number;
}

/** AUC theo Mann-Whitney (xử lý điểm bằng nhau) và đường ROC theo mọi ngưỡng. */
export function roc(scores: number[], y: number[]): { points: RocPoint[]; auc: number } {
  const idx = scores.map((_, i) => i).sort((a, b) => scores[b] - scores[a]);
  const P = y.filter((v) => v === 1).length;
  const N = y.length - P;
  if (!P || !N) return { points: [{ fpr: 0, tpr: 0, thr: 1 }, { fpr: 1, tpr: 1, thr: 0 }], auc: 0.5 };
  const points: RocPoint[] = [{ fpr: 0, tpr: 0, thr: 1 }];
  let tp = 0;
  let fp = 0;
  let auc = 0;
  let i = 0;
  while (i < idx.length) {
    const s = scores[idx[i]];
    let dtp = 0;
    let dfp = 0;
    while (i < idx.length && scores[idx[i]] === s) {
      if (y[idx[i]] === 1) dtp++;
      else dfp++;
      i++;
    }
    auc += (dfp / N) * ((tp + dtp / 2) / P);
    tp += dtp;
    fp += dfp;
    points.push({ fpr: fp / N, tpr: tp / P, thr: s });
  }
  return { points, auc };
}

export interface Confusion {
  tp: number;
  fp: number;
  tn: number;
  fn: number;
  accuracy: number;
  precision: number;
  recall: number;
  specificity: number;
  f1: number;
}

export function confusion(scores: number[], y: number[], thr: number): Confusion {
  let tp = 0;
  let fp = 0;
  let tn = 0;
  let fn = 0;
  scores.forEach((s, i) => {
    const pred = s >= thr ? 1 : 0;
    if (pred === 1 && y[i] === 1) tp++;
    else if (pred === 1) fp++;
    else if (y[i] === 1) fn++;
    else tn++;
  });
  const n = Math.max(1, y.length);
  const precision = tp + fp ? tp / (tp + fp) : 0;
  const recall = tp + fn ? tp / (tp + fn) : 0;
  return {
    tp,
    fp,
    tn,
    fn,
    accuracy: (tp + tn) / n,
    precision,
    recall,
    specificity: tn + fp ? tn / (tn + fp) : 0,
    f1: precision + recall ? (2 * precision * recall) / (precision + recall) : 0,
  };
}

/** Tổng chi phí khi dự báo "xấu" ở ngưỡng thr: bỏ sót nợ xấu (FN) tốn costFn, từ chối nhầm khách tốt (FP) tốn costFp. */
export const totalCost = (c: Confusion, costFn: number, costFp: number): number => c.fn * costFn + c.fp * costFp;

export function costCurve(scores: number[], y: number[], costFn: number, costFp: number, steps = 99): { thr: number; cost: number }[] {
  return Array.from({ length: steps }, (_, i) => {
    const thr = (i + 1) / (steps + 1);
    return { thr, cost: totalCost(confusion(scores, y, thr), costFn, costFp) };
  });
}

export function bestThreshold(scores: number[], y: number[], costFn: number, costFp: number): { thr: number; cost: number } {
  return costCurve(scores, y, costFn, costFp).reduce((m, x) => (x.cost < m.cost ? x : m));
}

/** Chia train/test phân tầng theo nhãn, có hạt giống. */
export function stratifiedSplit(y: number[], testFrac: number, seed: number): { train: number[]; test: number[] } {
  const rng = mulberry32(seed);
  const pos = shuffle(y.map((_, i) => i).filter((i) => y[i] === 1), rng);
  const neg = shuffle(y.map((_, i) => i).filter((i) => y[i] !== 1), rng);
  const cut = (a: number[]) => Math.round(a.length * testFrac);
  const test = [...pos.slice(0, cut(pos)), ...neg.slice(0, cut(neg))].sort((a, b) => a - b);
  const train = [...pos.slice(cut(pos)), ...neg.slice(cut(neg))].sort((a, b) => a - b);
  return { train, test };
}

export const pick = <T>(arr: T[], idx: number[]): T[] => idx.map((i) => arr[i]);

/* ─────────────── Cây quyết định CART và rừng ngẫu nhiên ─────────────── */

export interface TreeNode {
  /** Xác suất nhãn 1 trong nút. */
  p: number;
  n: number;
  feature?: number;
  threshold?: number;
  left?: TreeNode;
  right?: TreeNode;
  /** Mức giảm Gini có trọng số tại nút (dùng cho tầm quan trọng theo tạp chất). */
  gain?: number;
}

export interface TreeOptions {
  maxDepth: number;
  minLeaf: number;
  /** Số đặc trưng thử ở mỗi nút (rừng ngẫu nhiên); bỏ trống = tất cả. */
  mtry?: number;
  rng?: () => number;
}

const gini = (pos: number, n: number): number => (n ? 1 - (pos / n) ** 2 - (1 - pos / n) ** 2 : 0);

export function buildTree(X: number[][], y: number[], idx: number[], opt: TreeOptions, depth = 0): TreeNode {
  const n = idx.length;
  const pos = idx.reduce((s, i) => s + y[i], 0);
  const node: TreeNode = { p: n ? pos / n : 0, n };
  if (depth >= opt.maxDepth || n < 2 * opt.minLeaf || pos === 0 || pos === n) return node;
  const p = X[0].length;
  let feats = Array.from({ length: p }, (_, j) => j);
  if (opt.mtry && opt.mtry < p && opt.rng) feats = shuffle(feats, opt.rng).slice(0, opt.mtry);
  const parent = gini(pos, n);
  let best = { gain: 1e-9, f: -1, thr: 0 };
  for (const f of feats) {
    const sorted = idx.slice().sort((a, b) => X[a][f] - X[b][f]);
    let lPos = 0;
    for (let k = 0; k < n - 1; k++) {
      lPos += y[sorted[k]];
      const lN = k + 1;
      const v = X[sorted[k]][f];
      const v2 = X[sorted[k + 1]][f];
      if (v === v2 || lN < opt.minLeaf || n - lN < opt.minLeaf) continue;
      const child = (lN / n) * gini(lPos, lN) + ((n - lN) / n) * gini(pos - lPos, n - lN);
      const gain = parent - child;
      if (gain > best.gain) best = { gain, f, thr: (v + v2) / 2 };
    }
  }
  if (best.f < 0) return node;
  const L = idx.filter((i) => X[i][best.f] <= best.thr);
  const R = idx.filter((i) => X[i][best.f] > best.thr);
  node.feature = best.f;
  node.threshold = best.thr;
  node.gain = best.gain * n;
  node.left = buildTree(X, y, L, opt, depth + 1);
  node.right = buildTree(X, y, R, opt, depth + 1);
  return node;
}

export function predictTree(t: TreeNode, x: number[]): number {
  let node = t;
  while (node.left && node.right && node.feature !== undefined) node = x[node.feature] <= (node.threshold as number) ? node.left : node.right;
  return node.p;
}

export function treeStats(t: TreeNode): { leaves: number; depth: number } {
  if (!t.left || !t.right) return { leaves: 1, depth: 0 };
  const a = treeStats(t.left);
  const b = treeStats(t.right);
  return { leaves: a.leaves + b.leaves, depth: 1 + Math.max(a.depth, b.depth) };
}

export function treeImportance(t: TreeNode, p: number): number[] {
  const imp = new Array(p).fill(0);
  const walk = (n: TreeNode) => {
    if (n.feature !== undefined && n.left && n.right) {
      imp[n.feature] += n.gain ?? 0;
      walk(n.left);
      walk(n.right);
    }
  };
  walk(t);
  const s = imp.reduce((a, b) => a + b, 0) || 1;
  return imp.map((v) => v / s);
}

export interface Forest {
  trees: TreeNode[];
}

export function fitForest(X: number[][], y: number[], nTrees: number, maxDepth: number, minLeaf: number, seed: number): Forest {
  const rng = mulberry32(seed);
  const n = X.length;
  const mtry = Math.max(1, Math.round(Math.sqrt(X[0].length)));
  const trees: TreeNode[] = [];
  for (let t = 0; t < nTrees; t++) {
    const boot = Array.from({ length: n }, () => Math.floor(rng() * n));
    trees.push(buildTree(X, y, boot, { maxDepth, minLeaf, mtry, rng }));
  }
  return { trees };
}

export const predictForest = (f: Forest, x: number[]): number => mean(f.trees.map((t) => predictTree(t, x)));

/** Tầm quan trọng hoán vị: AUC giảm bao nhiêu khi xáo trộn một cột trên tập kiểm tra. */
export function permutationImportance(predict: (X: number[][]) => number[], X: number[][], y: number[], seed: number): number[] {
  const base = roc(predict(X), y).auc;
  const rng = mulberry32(seed);
  return X[0].map((_, j) => {
    const col = shuffle(X.map((r) => r[j]), rng);
    const Xp = X.map((r, i) => r.map((v, k) => (k === j ? col[i] : v)));
    return base - roc(predict(Xp), y).auc;
  });
}

/* ─────────────── Chuỗi thời gian ─────────────── */

export interface TsDataset {
  X: number[][];
  y: number[];
  /** Lợi suất ngày kế tiếp (t → t+1), dùng cho kiểm định chiến lược. */
  nextRet: number[];
  dates: string[];
  featureNames: string[];
}

/**
 * Đặc trưng tại ngày t chỉ dùng dữ liệu đến hết ngày t: lợi suất 1/5/20 phiên, biến động 20 phiên, khoảng cách tới MA20.
 * leaky = true thêm "độ lệch so với MA căn giữa 11 phiên" (dùng cả 5 phiên tương lai): bẫy rò rỉ cổ điển.
 */
export function buildTsDataset(closes: number[], dates: string[], leaky = false): TsDataset {
  const X: number[][] = [];
  const y: number[] = [];
  const nextRet: number[] = [];
  const ds: string[] = [];
  const r = closes.map((c, i) => (i ? c / closes[i - 1] - 1 : 0));
  for (let t = 20; t < closes.length - (leaky ? 6 : 1); t++) {
    const win = r.slice(t - 19, t + 1);
    const ma20 = mean(closes.slice(t - 19, t + 1));
    const row = [r[t], closes[t] / closes[t - 5] - 1, closes[t] / closes[t - 20] - 1, std(win), closes[t] / ma20 - 1];
    if (leaky) {
      const cma = mean(closes.slice(t - 5, t + 6));
      row.push(closes[t] / cma - 1);
    }
    X.push(row);
    const nr = closes[t + 1] / closes[t] - 1;
    nextRet.push(nr);
    y.push(nr > 0 ? 1 : 0);
    ds.push(dates[t]);
  }
  const featureNames = ['ret1', 'ret5', 'ret20', 'vol20', 'gapMA20'];
  if (leaky) featureNames.push('gapCMA11');
  return { X, y, nextRet, dates: ds, featureNames };
}

/** Kiểm định trượt: huấn luyện trên mọi dữ liệu trước điểm cắt, dự báo khối kế tiếp, lặp lại. */
export function walkForward(ds: TsDataset, startFrac: number, step: number, lambda: number, window?: number): { start: number; probs: number[] } {
  const n = ds.X.length;
  const start = Math.max(60, Math.floor(n * startFrac));
  const probs: number[] = [];
  for (let s = start; s < n; s += step) {
    const lo = window ? Math.max(0, s - window) : 0;
    const m = fitLogistic(ds.X.slice(lo, s), ds.y.slice(lo, s), lambda, 25);
    probs.push(...predictLogistic(m, ds.X.slice(s, Math.min(n, s + step))));
  }
  return { start, probs };
}

export interface BacktestResult {
  equity: number[];
  hold: number[];
  trades: number;
  exposure: number;
  totalRet: number;
  holdRet: number;
  sharpe: number;
  maxDd: number;
}

/** Chiến lược: nắm giữ phiên kế tiếp khi xác suất tăng ≥ thr, ngược lại đứng ngoài. Phí tính mỗi lần vào/ra. */
export function backtestSignal(probs: number[], nextRet: number[], thr: number, feePct: number, periodsPerYear: number): BacktestResult {
  let eq = 1;
  let hold = 1;
  let pos = 0;
  let trades = 0;
  let inMkt = 0;
  const equity = [1];
  const holdC = [1];
  const rets: number[] = [];
  probs.forEach((p, i) => {
    const want = p >= thr ? 1 : 0;
    let r = 0;
    if (want !== pos) {
      trades++;
      r -= feePct / 100;
      pos = want;
    }
    r += pos * nextRet[i];
    inMkt += pos;
    eq *= 1 + r;
    hold *= 1 + nextRet[i];
    rets.push(r);
    equity.push(eq);
    holdC.push(hold);
  });
  let peak = 1;
  let maxDd = 0;
  equity.forEach((v) => {
    peak = Math.max(peak, v);
    maxDd = Math.min(maxDd, v / peak - 1);
  });
  const sd = std(rets);
  return {
    equity,
    hold: holdC,
    trades,
    exposure: probs.length ? inMkt / probs.length : 0,
    totalRet: eq - 1,
    holdRet: hold - 1,
    sharpe: sd > 0 ? (mean(rets) / sd) * Math.sqrt(periodsPerYear) : 0,
    maxDd,
  };
}

/* ─────────────── Trôi dạt dữ liệu: PSI ─────────────── */

/** Population Stability Index với 10 ngăn theo phân vị của mẫu tham chiếu. <0,1 ổn định · 0,1–0,25 cần theo dõi · >0,25 trôi mạnh. */
export function psi(ref: number[], cur: number[], bins = 10): { value: number; refPct: number[]; curPct: number[] } {
  const cuts = Array.from({ length: bins - 1 }, (_, i) => quantile(ref, (i + 1) / bins));
  const bucket = (x: number) => {
    let k = 0;
    while (k < cuts.length && x > cuts[k]) k++;
    return k;
  };
  const rc = new Array(bins).fill(0);
  const cc = new Array(bins).fill(0);
  ref.forEach((x) => rc[bucket(x)]++);
  cur.forEach((x) => cc[bucket(x)]++);
  const eps = 1e-4;
  const refPct = rc.map((c) => Math.max(eps, c / Math.max(1, ref.length)));
  const curPct = cc.map((c) => Math.max(eps, c / Math.max(1, cur.length)));
  const value = refPct.reduce((s, r, i) => s + (curPct[i] - r) * Math.log(curPct[i] / r), 0);
  return { value, refPct, curPct };
}

export const psiLevel = (v: number): 'stable' | 'watch' | 'drift' => (v < 0.1 ? 'stable' : v < 0.25 ? 'watch' : 'drift');

/* ─────────────── Truy hồi văn bản: BM25 và TF-IDF ─────────────── */

export function tokenize(text: string): string[] {
  return (text.normalize('NFC').toLowerCase().match(/[\p{L}\p{N}]+/gu) || []).filter((t) => t.length > 1 || /\d/.test(t));
}

export interface RetrievalDoc {
  id: string;
  /** Tài liệu gốc mà đoạn này thuộc về (để chấm đúng/sai). */
  source: string;
  title: string;
  text: string;
}

export interface SearchHit {
  doc: RetrievalDoc;
  score: number;
}

export interface Retriever {
  search: (query: string, k: number) => SearchHit[];
}

export function buildBm25(docs: RetrievalDoc[], k1 = 1.2, b = 0.75): Retriever {
  const toks = docs.map((d) => tokenize(`${d.title} ${d.text}`));
  const avgdl = mean(toks.map((t) => t.length)) || 1;
  const df = new Map<string, number>();
  toks.forEach((t) => new Set(t).forEach((w) => df.set(w, (df.get(w) || 0) + 1)));
  const tfs = toks.map((t) => {
    const m = new Map<string, number>();
    t.forEach((w) => m.set(w, (m.get(w) || 0) + 1));
    return m;
  });
  const N = docs.length;
  const idf = (w: string) => Math.log(1 + (N - (df.get(w) || 0) + 0.5) / ((df.get(w) || 0) + 0.5));
  return {
    search(query, k) {
      const q = [...new Set(tokenize(query))];
      return docs
        .map((doc, i) => {
          const dl = toks[i].length;
          const score = q.reduce((s, w) => {
            const f = tfs[i].get(w) || 0;
            return f ? s + (idf(w) * f * (k1 + 1)) / (f + k1 * (1 - b + (b * dl) / avgdl)) : s;
          }, 0);
          return { doc, score };
        })
        .filter((h) => h.score > 0)
        .sort((a, b2) => b2.score - a.score)
        .slice(0, k);
    },
  };
}

/** Khớp từ khóa thô: đếm số từ của câu hỏi xuất hiện trong đoạn, không trọng số. */
export function buildKeyword(docs: RetrievalDoc[]): Retriever {
  const sets = docs.map((d) => new Set(tokenize(`${d.title} ${d.text}`)));
  return {
    search(query, k) {
      const q = [...new Set(tokenize(query))];
      return docs
        .map((doc, i) => ({ doc, score: q.filter((w) => sets[i].has(w)).length }))
        .filter((h) => h.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, k);
    },
  };
}

export function buildTfidf(docs: RetrievalDoc[]): Retriever {
  const toks = docs.map((d) => tokenize(`${d.title} ${d.text}`));
  const df = new Map<string, number>();
  toks.forEach((t) => new Set(t).forEach((w) => df.set(w, (df.get(w) || 0) + 1)));
  const N = docs.length;
  const idf = (w: string) => Math.log((N + 1) / ((df.get(w) || 0) + 1)) + 1;
  const vec = (t: string[]) => {
    const m = new Map<string, number>();
    t.forEach((w) => m.set(w, (m.get(w) || 0) + 1));
    let norm = 0;
    m.forEach((f, w) => {
      const v = (1 + Math.log(f)) * idf(w);
      m.set(w, v);
      norm += v * v;
    });
    norm = Math.sqrt(norm) || 1;
    m.forEach((v, w) => m.set(w, v / norm));
    return m;
  };
  const vecs = toks.map(vec);
  return {
    search(query, k) {
      const q = vec(tokenize(query));
      return docs
        .map((doc, i) => {
          let s = 0;
          q.forEach((v, w) => {
            s += v * (vecs[i].get(w) || 0);
          });
          return { doc, score: s };
        })
        .filter((h) => h.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, k);
    },
  };
}

export interface EvalQuery {
  q: string;
  /** Mã tài liệu gốc đúng (một trong các giá trị source). */
  expect: string;
}

/** Recall@k (có tìm thấy tài liệu đúng trong k kết quả) và MRR (nghịch đảo thứ hạng đầu tiên đúng). */
export function evaluateRetriever(r: Retriever, queries: EvalQuery[], k: number): { recall: number; mrr: number; ranks: (number | null)[] } {
  const ranks = queries.map((qq) => {
    const hits = r.search(qq.q, Math.max(k, 20));
    const pos = hits.findIndex((h) => h.doc.source === qq.expect);
    return pos >= 0 ? pos + 1 : null;
  });
  return {
    recall: mean(ranks.map((p) => (p !== null && p <= k ? 1 : 0))),
    mrr: mean(ranks.map((p) => (p !== null && p <= k ? 1 / p : 0))),
    ranks,
  };
}

/** Ước lượng token: chữ Latin không dấu ~4 ký tự/token; tiếng Việt có dấu và chữ Hán tốn token hơn nhiều. */
export function estimateTokens(text: string): number {
  if (!text) return 0;
  const cjk = (text.match(/[\u3400-\u9fff]/g) || []).length;
  const nonAscii = (text.match(/[^\x00-\x7f]/g) || []).length - cjk;
  const ascii = text.length - cjk - nonAscii;
  return Math.ceil(ascii / 4 + nonAscii / 1.6 + cjk * 1.2);
}

/* ─────────────── CSV ─────────────── */

/** Phân tích CSV có dấu ngoặc kép; tự nhận dấu phân cách , ; hoặc tab theo dòng đầu. */
export function parseCsv(text: string, maxRows = 20000): string[][] {
  const first = text.split(/\r?\n/, 1)[0] || '';
  const counts = [',', ';', '\t'].map((d) => first.split(d).length);
  const delim = [',', ';', '\t'][counts.indexOf(Math.max(...counts))];
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i++;
        } else q = false;
      } else cell += ch;
      continue;
    }
    if (ch === '"') q = true;
    else if (ch === delim) {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(cell);
      if (row.some((c) => c.trim() !== '')) rows.push(row);
      row = [];
      cell = '';
      if (rows.length > maxRows) break;
    } else cell += ch;
  }
  if (cell !== '' || row.length) {
    row.push(cell);
    if (row.some((c) => c.trim() !== '')) rows.push(row);
  }
  return rows;
}

const MISSING = new Set(['', 'na', 'n/a', 'nan', 'null', 'none', '-', '?']);

export function toNumber(s: string): number | null {
  const t = s.trim();
  if (MISSING.has(t.toLowerCase())) return null;
  // Chấp nhận 1.234,5 (kiểu Việt) và 1,234.5 (kiểu Anh).
  let u = t.replace(/\s/g, '');
  if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(u)) u = u.replace(/\./g, '').replace(',', '.');
  else if (/^-?\d+,\d+$/.test(u)) u = u.replace(',', '.');
  else u = u.replace(/,/g, '');
  const v = Number(u);
  return Number.isFinite(v) ? v : null;
}

export interface CsvColumnProfile {
  name: string;
  kind: 'number' | 'text';
  missing: number;
  unique: number;
  mean?: number;
  median?: number;
  std?: number;
  min?: number;
  max?: number;
  /** Số giá trị nằm ngoài [Q1 − 1,5·IQR; Q3 + 1,5·IQR]. */
  outliers?: number;
  top?: string;
}

export interface CsvProfile {
  rows: number;
  cols: number;
  missingCells: number;
  duplicateRows: number;
  columns: CsvColumnProfile[];
}

export function profileCsv(text: string): CsvProfile | null {
  const all = parseCsv(text);
  if (all.length < 2) return null;
  const header = all[0].map((h, i) => h.trim() || `col${i + 1}`);
  const rows = all.slice(1);
  const seen = new Set<string>();
  let dup = 0;
  rows.forEach((r) => {
    const k = r.join('\u0001');
    if (seen.has(k)) dup++;
    else seen.add(k);
  });
  let missingCells = 0;
  const columns = header.map((name, j) => {
    const raw = rows.map((r) => (r[j] ?? '').trim());
    const missing = raw.filter((v) => MISSING.has(v.toLowerCase())).length;
    missingCells += missing;
    const present = raw.filter((v) => !MISSING.has(v.toLowerCase()));
    const nums = present.map(toNumber).filter((v): v is number => v !== null);
    const unique = new Set(present).size;
    if (present.length && nums.length >= 0.9 * present.length) {
      const q1 = quantile(nums, 0.25);
      const q3 = quantile(nums, 0.75);
      const iqr = q3 - q1;
      return {
        name,
        kind: 'number' as const,
        missing,
        unique,
        mean: mean(nums),
        median: median(nums),
        std: std(nums),
        min: Math.min(...nums),
        max: Math.max(...nums),
        outliers: nums.filter((v) => v < q1 - 1.5 * iqr || v > q3 + 1.5 * iqr).length,
      };
    }
    const freq = new Map<string, number>();
    present.forEach((v) => freq.set(v, (freq.get(v) || 0) + 1));
    const top = [...freq.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
    return { name, kind: 'text' as const, missing, unique, top };
  });
  return { rows: rows.length, cols: header.length, missingCells, duplicateRows: dup, columns };
}
