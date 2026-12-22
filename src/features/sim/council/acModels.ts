/**
 * Lõi tính toán của Phòng Thí nghiệm Phản biện Khoa học (/mo-phong/hoi-dong-khoa-hoc/). Toán thuần, không phụ thuộc React.
 * - Phân phối: chuẩn, t, F, F phi trung tâm, khi bình phương (qua hàm beta/gamma không đầy đủ).
 * - Lực thống kê hồi quy (Cohen f², như G*Power), căn bậc hai nghịch đảo (Kock & Hadaya, 2018).
 * - Tâm trắc: alpha, CR (rho_c), AVE, HTMT+ có bootstrap, Fornell–Larcker, Harman.
 * - Nội sinh: OLS, 2SLS, DiD trên dữ liệu mô phỏng biết trước đáp án.
 * - p-hacking (Simmons và cộng sự, 2011), PPV (Ioannidis, 2005), thổi phồng hiệu ứng (Gelman & Carlin, 2014).
 * - Thanh tra số liệu: GRIM (Brown & Heathers, 2017), giới hạn SD, statcheck (Nuijten và cộng sự, 2016).
 */

/* ─────────────── Ngẫu nhiên có hạt giống ─────────────── */

export type Rng = () => number;

export function makeRng(seed: number): Rng {
  let a = seed >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function gauss(rng: Rng): number {
  const u = Math.max(1e-12, rng());
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rng());
}

/* ─────────────── Phân phối ─────────────── */

const LG = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
export function lgamma(x: number): number {
  const t = x + 5.5 - (x + 0.5) * Math.log(x + 5.5);
  let s = 1.000000000190015;
  for (let j = 0; j < 6; j++) s += LG[j] / (x + 1 + j);
  return -t + Math.log((2.5066282746310005 * s) / x);
}

/** Hàm beta không đầy đủ chuẩn hóa I_x(a, b), khai triển liên phân số (Lentz). */
export function betaInc(x: number, a: number, b: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const front = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
  const cf = (xx: number, aa: number, bb: number) => {
    const tiny = 1e-300;
    let c = 1;
    let d = 1 - ((aa + bb) * xx) / (aa + 1);
    d = 1 / (Math.abs(d) < tiny ? tiny : d);
    let h = d;
    for (let m = 1; m <= 400; m++) {
      const m2 = 2 * m;
      let num = (m * (bb - m) * xx) / ((aa + m2 - 1) * (aa + m2));
      d = 1 + num * d;
      d = 1 / (Math.abs(d) < tiny ? tiny : d);
      c = 1 + num / c;
      if (Math.abs(c) < tiny) c = tiny;
      h *= d * c;
      num = (-(aa + m) * (aa + bb + m) * xx) / ((aa + m2) * (aa + m2 + 1));
      d = 1 + num * d;
      d = 1 / (Math.abs(d) < tiny ? tiny : d);
      c = 1 + num / c;
      if (Math.abs(c) < tiny) c = tiny;
      const del = d * c;
      h *= del;
      if (Math.abs(del - 1) < 1e-13) break;
    }
    return h;
  };
  return x < (a + 1) / (a + b + 2) ? (front * cf(x, a, b)) / a : 1 - (front * cf(1 - x, b, a)) / b;
}

/** P(a, x): gamma không đầy đủ chuẩn hóa. */
export function gammaP(a: number, x: number): number {
  if (x <= 0) return 0;
  const front = Math.exp(-x + a * Math.log(x) - lgamma(a));
  if (x < a + 1) {
    let sum = 1 / a;
    let del = sum;
    for (let n = 1; n < 1000; n++) {
      del *= x / (a + n);
      sum += del;
      if (Math.abs(del) < Math.abs(sum) * 1e-14) break;
    }
    return sum * front;
  }
  let b = x + 1 - a;
  let c = 1e300;
  let d = 1 / b;
  let h = d;
  for (let i = 1; i < 1000; i++) {
    const an = -i * (i - a);
    b += 2;
    d = 1 / (an * d + b || 1e-300);
    c = b + an / c || 1e-300;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) < 1e-14) break;
  }
  return 1 - front * h;
}

export const normCdf = (z: number): number => (z >= 0 ? 0.5 + 0.5 * gammaP(0.5, (z * z) / 2) : 0.5 - 0.5 * gammaP(0.5, (z * z) / 2));
export const fCdf = (f: number, d1: number, d2: number): number => (f <= 0 ? 0 : betaInc((d1 * f) / (d1 * f + d2), d1 / 2, d2 / 2));
/** p-value hai phía của t. */
export const tTwoSided = (t: number, df: number): number => betaInc(df / (df + t * t), df / 2, 0.5);
export const chi2Sf = (x: number, df: number): number => 1 - gammaP(df / 2, x / 2);

function bisect(f: (x: number) => number, lo: number, hi: number, it = 100): number {
  let a = lo;
  let b = hi;
  for (let i = 0; i < it; i++) {
    const m = (a + b) / 2;
    if (f(m) > 0) b = m;
    else a = m;
  }
  return (a + b) / 2;
}
export const fInv = (p: number, d1: number, d2: number): number => bisect((x) => fCdf(x, d1, d2) - p, 0, 1000);
export const tCrit = (alpha: number, df: number): number => bisect((x) => alpha - tTwoSided(x, df), 0, 1000);

/** CDF của F phi trung tâm: trộn Poisson các hàm beta không đầy đủ. */
export function ncfCdf(f: number, d1: number, d2: number, lambda: number): number {
  if (f <= 0) return 0;
  const x = (d1 * f) / (d1 * f + d2);
  const half = lambda / 2;
  const mode = Math.floor(half);
  const logW = (j: number) => -half + (j ? j * Math.log(half) : 0) - lgamma(j + 1);
  if (half <= 0) return betaInc(x, d1 / 2, d2 / 2);
  let sum = 0;
  for (let j = mode; j >= 0; j--) {
    const w = Math.exp(logW(j));
    sum += w * betaInc(x, d1 / 2 + j, d2 / 2);
    if (w < 1e-12 && j < mode) break;
  }
  for (let j = mode + 1; j < mode + 2000; j++) {
    const w = Math.exp(logW(j));
    sum += w * betaInc(x, d1 / 2 + j, d2 / 2);
    if (w < 1e-12) break;
  }
  return Math.min(1, Math.max(0, sum));
}

/* ─────────────── Lực thống kê ─────────────── */

/** Lực của kiểm định `tested` hệ số trong hồi quy `predictors` biến: λ = f²·N, bậc tự do (tested, N − predictors − 1). */
export function regressionPower(n: number, f2: number, predictors: number, tested = 1, alpha = 0.05): number {
  const df2 = n - predictors - 1;
  if (df2 < 1) return 0;
  return 1 - ncfCdf(fInv(1 - alpha, tested, df2), tested, df2, f2 * n);
}

export function minSampleForPower(f2: number, predictors: number, target = 0.8, tested = 1, alpha = 0.05): number {
  let lo = predictors + 2;
  let hi = lo + 8;
  while (regressionPower(hi, f2, predictors, tested, alpha) < target && hi < 200_000) hi *= 2;
  while (lo < hi) {
    const m = Math.floor((lo + hi) / 2);
    if (regressionPower(m, f2, predictors, tested, alpha) >= target) hi = m;
    else lo = m + 1;
  }
  return lo;
}

/** Căn bậc hai nghịch đảo (Kock & Hadaya, 2018): N > (2,486 / |β_min|)², α = 5%, lực 80%. */
export const inverseSqrtN = (betaMin: number): number => Math.ceil((2.486 / Math.max(0.01, Math.abs(betaMin))) ** 2);

/** Giải hệ A·x = b (Gauss có chọn trụ). Trả null nếu suy biến. */
export function solve(A: number[][], b: number[]): number[] | null {
  const n = b.length;
  const M = A.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    if (Math.abs(M[p][c]) < 1e-12) return null;
    [M[c], M[p]] = [M[p], M[c]];
    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const k = M[r][c] / M[c][c];
      if (k) for (let j = c; j <= n; j++) M[r][j] -= k * M[c][j];
    }
  }
  return M.map((r, i) => r[n] / r[i]);
}

export interface OlsFit {
  beta: number[];
  se: number[];
  df: number;
}

/** OLS có hệ số chặn ở vị trí 0. X là danh sách cột. */
export function ols(y: number[], X: number[][]): OlsFit | null {
  const n = y.length;
  const k = X.length + 1;
  const at = (j: number, i: number) => (j === 0 ? 1 : X[j - 1][i]);
  const XtX = Array.from({ length: k }, () => Array<number>(k).fill(0));
  const Xty = Array<number>(k).fill(0);
  for (let i = 0; i < n; i++)
    for (let a = 0; a < k; a++) {
      const va = at(a, i);
      Xty[a] += va * y[i];
      for (let b = a; b < k; b++) XtX[a][b] += va * at(b, i);
    }
  for (let a = 0; a < k; a++) for (let b = 0; b < a; b++) XtX[a][b] = XtX[b][a];
  const beta = solve(XtX, Xty);
  if (!beta || n <= k) return null;
  let rss = 0;
  for (let i = 0; i < n; i++) {
    let e = y[i];
    for (let a = 0; a < k; a++) e -= beta[a] * at(a, i);
    rss += e * e;
  }
  const s2 = rss / (n - k);
  const se = beta.map((_, j) => {
    const col = solve(XtX, beta.map((__, i) => (i === j ? 1 : 0)));
    return Math.sqrt(Math.max(0, s2 * (col ? col[j] : NaN)));
  });
  return { beta, se, df: n - k };
}

/** Kiểm chứng bằng Monte Carlo: tỷ lệ nghiên cứu giả lập bắt được hệ số có cỡ hiệu ứng f². */
export function monteCarloPower(n: number, f2: number, predictors: number, runs = 400, seed = 7): { power: number; meanAbsSig: number; trueBeta: number } {
  const rng = makeRng(seed);
  const b = Math.sqrt(f2);
  const crit = tCrit(0.05, n - predictors - 1);
  let hit = 0;
  let sumSig = 0;
  for (let r = 0; r < runs; r++) {
    const X = Array.from({ length: predictors }, () => Array.from({ length: n }, () => gauss(rng)));
    const y = X[0].map((v) => b * v + gauss(rng));
    const fit = ols(y, X);
    if (!fit) continue;
    if (Math.abs(fit.beta[1] / fit.se[1]) > crit) {
      hit++;
      sumSig += Math.abs(fit.beta[1]);
    }
  }
  return { power: hit / runs, meanAbsSig: hit ? sumSig / hit : 0, trueBeta: b };
}

/* ─────────────── Tâm trắc học ─────────────── */

export interface ScaleData {
  items: string[];
  rows: number[][];
}

export interface SimScaleParams {
  n: number;
  itemsPer: number;
  loading: number;
  corr: number;
  /** Tỷ trọng tải của nhân tố phương pháp chung (0–0,6). */
  method: number;
  /** Số mục hỏi hỏng ở khái niệm đầu tiên. */
  weakItems: number;
  seed: number;
}

/** Sinh dữ liệu Likert 1–5 cho 3 khái niệm TIN (niềm tin), HUU (hữu ích), YDINH (ý định). */
export function simulateLikert(p: SimScaleParams): ScaleData {
  const rng = makeRng(p.seed);
  const names = ['TIN', 'HUU', 'YDINH'];
  const items = names.flatMap((c) => Array.from({ length: p.itemsPer }, (_, i) => `${c}${i + 1}`));
  const cuts = [-1.5, -0.6, 0.25, 1.15];
  const a = Math.sqrt(Math.min(0.98, Math.max(0, p.corr)));
  const rows = Array.from({ length: p.n }, () => {
    const g = gauss(rng);
    const m = gauss(rng);
    const lat = names.map(() => a * g + Math.sqrt(1 - a * a) * gauss(rng));
    return names.flatMap((_, c) =>
      Array.from({ length: p.itemsPer }, (__, i) => {
        const l = c === 0 && i < p.weakItems ? 0.25 : p.loading;
        const mm = Math.min(p.method, Math.sqrt(Math.max(0, 0.98 - l * l)));
        const x = l * lat[c] + mm * m + Math.sqrt(Math.max(0.02, 1 - l * l - mm * mm)) * gauss(rng);
        return 1 + cuts.filter((t) => x > t).length;
      }),
    );
  });
  return { items, rows };
}

export interface ParsedScale extends ScaleData {
  skipped: number;
}

/** CSV khảo sát: dòng đầu là tên mục hỏi (TR1, TR2, PU1…). Bỏ cột không phải số và dòng thiếu dữ liệu. */
export function parseScaleCsv(text: string, maxRows = 5000): ParsedScale | null {
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/).filter((l) => l.trim());
  if (lines.length < 11) return null;
  const sep = [',', ';', '\t'].map((s) => ({ s, n: lines[0].split(s).length })).sort((x, y) => y.n - x.n)[0].s;
  const cells = lines.slice(0, maxRows + 1).map((l) => l.split(sep).map((c) => c.trim().replace(/^"|"$/g, '')));
  const head = cells[0];
  const toNum = (s: string | undefined) => (s === undefined || s === '' ? NaN : Number(s.replace(',', '.')));
  const body = cells.slice(1);
  const keep = head
    .map((h, j) => ({ h, j }))
    .filter(({ h, j }) => /^[^\d].*\d+$/.test(h) && body.filter((r) => Number.isFinite(toNum(r[j]))).length >= body.length * 0.7);
  if (keep.length < 2) return null;
  let skipped = 0;
  const rows: number[][] = [];
  for (const r of body) {
    const v = keep.map(({ j }) => toNum(r[j]));
    if (v.every(Number.isFinite)) rows.push(v);
    else skipped++;
  }
  return rows.length >= 10 ? { items: keep.map((k) => k.h), rows, skipped } : null;
}

export interface ConstructGroup {
  name: string;
  idx: number[];
}

/** Gom mục hỏi theo tiền tố: TIN1, TIN2 → TIN. */
export function groupItems(items: string[]): ConstructGroup[] {
  const map = new Map<string, number[]>();
  items.forEach((it, i) => {
    const key = it.replace(/[\s_.-]*\d+$/, '') || it;
    map.set(key, [...(map.get(key) ?? []), i]);
  });
  return [...map].map(([name, idx]) => ({ name, idx }));
}

export function corrMatrix(rows: number[][], pick?: Int32Array): number[][] {
  const n = pick ? pick.length : rows.length;
  const k = rows[0].length;
  const mean = new Float64Array(k);
  for (let i = 0; i < n; i++) {
    const r = rows[pick ? pick[i] : i];
    for (let j = 0; j < k; j++) mean[j] += r[j];
  }
  for (let j = 0; j < k; j++) mean[j] /= n;
  const S = Array.from({ length: k }, () => new Float64Array(k));
  const d = new Float64Array(k);
  for (let i = 0; i < n; i++) {
    const r = rows[pick ? pick[i] : i];
    for (let j = 0; j < k; j++) d[j] = r[j] - mean[j];
    for (let a = 0; a < k; a++) for (let b = a; b < k; b++) S[a][b] += d[a] * d[b];
  }
  return Array.from({ length: k }, (_, a) =>
    Array.from({ length: k }, (__, b) => {
      const den = Math.sqrt(S[a][a] * S[b][b]);
      return a === b ? 1 : den > 0 ? (a < b ? S[a][b] : S[b][a]) / den : 0;
    }),
  );
}

/** Trị riêng lớn nhất và véc-tơ riêng (lặp lũy thừa). */
export function topEigen(R: number[][]): { value: number; vector: number[] } {
  let v = R.map((r) => r.reduce((s, x) => s + x, 0));
  let norm = Math.hypot(...v) || 1;
  v = v.map((x) => x / norm);
  let value = 0;
  for (let it = 0; it < 300; it++) {
    const w = R.map((r) => r.reduce((s, x, j) => s + x * v[j], 0));
    norm = Math.hypot(...w) || 1;
    const next = w.map((x) => x / norm);
    const diff = Math.max(...next.map((x, i) => Math.abs(x - v[i])));
    v = next;
    value = norm;
    if (diff < 1e-10) break;
  }
  return { value, vector: v };
}

/** HTMT+ (Ringle và cộng sự, 2023): dùng trị tuyệt đối của tương quan. */
export function htmt(R: number[][], a: number[], b: number[]): number {
  let het = 0;
  for (const i of a) for (const j of b) het += Math.abs(R[i][j]);
  het /= a.length * b.length;
  const mono = (g: number[]) => {
    let s = 0;
    let c = 0;
    for (let i = 0; i < g.length; i++)
      for (let j = i + 1; j < g.length; j++) {
        s += Math.abs(R[g[i]][g[j]]);
        c++;
      }
    return c ? s / c : NaN;
  };
  return het / Math.sqrt(mono(a) * mono(b));
}

export interface ConstructStat {
  name: string;
  items: { name: string; loading: number }[];
  alpha: number;
  cr: number;
  ave: number;
}

export interface ScaleReport {
  constructs: ConstructStat[];
  /** Tương quan giữa các biến tổng hợp. */
  compCorr: number[][];
  htmt: number[][];
  harmanPct: number;
  n: number;
}

/** Hệ số tải = tương quan mục hỏi với thành phần chính thứ nhất của khái niệm (gần PLS Mode A, cao hơn CFA một chút). */
export function analyseScale(data: ScaleData): ScaleReport {
  const R = corrMatrix(data.rows);
  const groups = groupItems(data.items).filter((g) => g.idx.length >= 2);
  const W: number[][] = [];
  const constructs = groups.map((g) => {
    const sub = g.idx.map((i) => g.idx.map((j) => R[i][j]));
    const e = topEigen(sub);
    const sign = e.vector.reduce((s, x) => s + x, 0) < 0 ? -1 : 1;
    const load = e.vector.map((x) => sign * x * Math.sqrt(e.value));
    W.push(e.vector.map((x) => (sign * x) / Math.sqrt(e.value)));
    const p = g.idx.length;
    const total = sub.reduce((s, r) => s + r.reduce((t, x) => t + x, 0), 0);
    const sum = load.reduce((s, x) => s + x, 0);
    const err = load.reduce((s, x) => s + 1 - x * x, 0);
    return {
      name: g.name,
      items: g.idx.map((i, k) => ({ name: data.items[i], loading: load[k] })),
      alpha: (p / (p - 1)) * (1 - p / total),
      cr: (sum * sum) / (sum * sum + err),
      ave: load.reduce((s, x) => s + x * x, 0) / p,
    };
  });
  const compCorr = groups.map((ga, a) => groups.map((gb, b) => (a === b ? 1 : ga.idx.reduce((s, i, x) => s + gb.idx.reduce((t, j, y) => t + W[a][x] * W[b][y] * R[i][j], 0), 0))));
  const used = groups.flatMap((g) => g.idx);
  const harman = topEigen(used.map((i) => used.map((j) => Math.abs(R[i][j]))));
  return { constructs, compCorr, htmt: groups.map((ga, a) => groups.map((gb, b) => (a === b ? 1 : htmt(R, ga.idx, gb.idx)))), harmanPct: harman.value / used.length, n: data.rows.length };
}

/** Khoảng tin cậy phân vị một phía 95% (cận trên) và hai phía 90% của HTMT cho từng cặp khái niệm. */
export function bootstrapHtmt(data: ScaleData, B = 300, seed = 11): { a: number; b: number; lo: number; hi: number }[] {
  const rng = makeRng(seed);
  const groups = groupItems(data.items).filter((g) => g.idx.length >= 2);
  const n = data.rows.length;
  const pairs: { a: number; b: number; v: number[] }[] = [];
  for (let a = 0; a < groups.length; a++) for (let b = a + 1; b < groups.length; b++) pairs.push({ a, b, v: [] });
  const pick = new Int32Array(n);
  for (let t = 0; t < B; t++) {
    for (let i = 0; i < n; i++) pick[i] = Math.floor(rng() * n);
    const R = corrMatrix(data.rows, pick);
    for (const p of pairs) {
      const v = htmt(R, groups[p.a].idx, groups[p.b].idx);
      if (Number.isFinite(v)) p.v.push(v);
    }
  }
  return pairs.map((p) => {
    p.v.sort((x, y) => x - y);
    return { a: p.a, b: p.b, lo: p.v[Math.floor(0.05 * p.v.length)], hi: p.v[Math.min(p.v.length - 1, Math.floor(0.95 * p.v.length))] };
  });
}

/* ─────────────── Nội sinh & nhân quả ─────────────── */

export interface IvParams {
  n: number;
  beta: number;
  /** Độ mạnh biến gây nhiễu bị bỏ sót tác động lên cả X và Y. */
  confound: number;
  /** Độ mạnh công cụ Z → X. */
  instrument: number;
  /** Vi phạm loại trừ: Z tác động thẳng lên Y. */
  exclusion: number;
  runs?: number;
  seed?: number;
}

export interface IvResult {
  ols: number[];
  iv: number[];
  control: number[];
  olsCover: number;
  ivCover: number;
  medianF: number;
}

export const median = (v: number[]): number => {
  const s = [...v].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

/** Lặp lại nghiên cứu nhiều lần: OLS bỏ sót U, OLS có kiểm soát U (lý tưởng), 2SLS với một công cụ. */
export function simulateIv(p: IvParams): IvResult {
  const rng = makeRng(p.seed ?? 5);
  const runs = p.runs ?? 300;
  const out: IvResult = { ols: [], iv: [], control: [], olsCover: 0, ivCover: 0, medianF: 0 };
  const Fs: number[] = [];
  for (let r = 0; r < runs; r++) {
    const z: number[] = [];
    const u: number[] = [];
    const x: number[] = [];
    const y: number[] = [];
    for (let i = 0; i < p.n; i++) {
      const zi = gauss(rng);
      const ui = gauss(rng);
      const xi = p.instrument * zi + p.confound * ui + gauss(rng);
      z.push(zi);
      u.push(ui);
      x.push(xi);
      y.push(p.beta * xi + p.confound * ui + p.exclusion * zi + gauss(rng));
    }
    const o = ols(y, [x]);
    const c = ols(y, [x, u]);
    const f1 = ols(x, [z]);
    if (!o || !c || !f1) continue;
    out.ols.push(o.beta[1]);
    out.control.push(c.beta[1]);
    if (Math.abs(o.beta[1] - p.beta) < 1.96 * o.se[1]) out.olsCover++;
    Fs.push((f1.beta[1] / f1.se[1]) ** 2);
    const mz = z.reduce((s, v) => s + v, 0) / p.n;
    const mx = x.reduce((s, v) => s + v, 0) / p.n;
    const my = y.reduce((s, v) => s + v, 0) / p.n;
    let szy = 0;
    let szx = 0;
    let szz = 0;
    for (let i = 0; i < p.n; i++) {
      szy += (z[i] - mz) * (y[i] - my);
      szx += (z[i] - mz) * (x[i] - mx);
      szz += (z[i] - mz) ** 2;
    }
    const b = szy / szx;
    let rss = 0;
    for (let i = 0; i < p.n; i++) rss += (y[i] - my - b * (x[i] - mx)) ** 2;
    const se = Math.sqrt(((rss / (p.n - 2)) * szz) / (szx * szx));
    out.iv.push(b);
    if (Math.abs(b - p.beta) < 1.96 * se) out.ivCover++;
  }
  out.olsCover /= out.ols.length;
  out.ivCover /= out.iv.length;
  out.medianF = median(Fs);
  return out;
}

export interface DidParams {
  effect: number;
  /** Chênh lệch sẵn có giữa nhóm áp dụng và nhóm không. */
  selection: number;
  /** Xu hướng chung mỗi kỳ. */
  trend: number;
  /** Phần xu hướng riêng của nhóm áp dụng (vi phạm xu hướng song song). */
  violation: number;
  n: number;
  seed?: number;
}

export interface DidResult {
  treated: number[];
  control: number[];
  /** Phản thực tế thật của nhóm áp dụng. */
  counterfactual: number[];
  naivePost: number;
  beforeAfter: number;
  did: number;
  preGap: number;
}

/** 6 kỳ, chính sách bắt đầu từ kỳ 4 (chỉ số 3). */
export function simulateDid(p: DidParams): DidResult {
  const rng = makeRng(p.seed ?? 9);
  const T = 6;
  const start = 3;
  const mean = (mu: number) => {
    let s = 0;
    for (let i = 0; i < p.n; i++) s += mu + gauss(rng) * 4;
    return s / p.n;
  };
  const treated: number[] = [];
  const control: number[] = [];
  const counterfactual: number[] = [];
  for (let t = 0; t < T; t++) {
    const base = 50 + p.trend * t;
    const cf = base + p.selection + p.violation * t;
    counterfactual.push(cf);
    treated.push(mean(cf + (t >= start ? p.effect : 0)));
    control.push(mean(base));
  }
  const avg = (v: number[], a: number, b: number) => v.slice(a, b).reduce((s, x) => s + x, 0) / (b - a);
  const tPre = avg(treated, 0, start);
  const tPost = avg(treated, start, T);
  const cPre = avg(control, 0, start);
  const cPost = avg(control, start, T);
  return {
    treated,
    control,
    counterfactual,
    naivePost: tPost - cPost,
    beforeAfter: tPost - tPre,
    did: tPost - tPre - (cPost - cPre),
    preGap: treated[start - 1] - control[start - 1] - (treated[0] - control[0]),
  };
}

/* ─────────────── p-hacking & khả năng tái lập ─────────────── */

export interface HackOptions {
  twoOutcomes: boolean;
  addMore: boolean;
  subgroup: boolean;
  dropCondition: boolean;
  outliers: boolean;
}

function tTestP(a: number[], b: number[]): { p: number; d: number } {
  const na = a.length;
  const nb = b.length;
  if (na < 3 || nb < 3) return { p: 1, d: 0 };
  const ma = a.reduce((s, x) => s + x, 0) / na;
  const mb = b.reduce((s, x) => s + x, 0) / nb;
  let ss = 0;
  for (const x of a) ss += (x - ma) ** 2;
  for (const x of b) ss += (x - mb) ** 2;
  const sp = Math.sqrt(ss / (na + nb - 2));
  const d = (mb - ma) / sp;
  return { p: tTwoSided(d / Math.sqrt(1 / na + 1 / nb), na + nb - 2), d };
}

export interface HackResult {
  honest: number;
  hacked: number;
  /** p nhỏ nhất tìm được ở mỗi nghiên cứu có ý nghĩa, để vẽ đường p. */
  pHist: number[];
  meanDSig: number;
}

/** Mỗi nghiên cứu giả lập: nhóm đối chứng và nhóm thử, nPer người/nhóm, hiệu ứng thật d. */
export function simulatePHacking(opt: HackOptions, d: number, nPer = 20, runs = 1500, seed = 3): HackResult {
  const rng = makeRng(seed);
  const extra = Math.round(nPer / 2);
  let honest = 0;
  let hacked = 0;
  let sumD = 0;
  const pHist = Array<number>(5).fill(0);
  interface Subj {
    y1: number;
    y2: number;
    male: boolean;
  }
  const draw = (mu: number): Subj => {
    const c = gauss(rng);
    return { y1: mu + Math.SQRT1_2 * c + Math.SQRT1_2 * gauss(rng), y2: mu + Math.SQRT1_2 * c + Math.SQRT1_2 * gauss(rng), male: rng() < 0.5 };
  };
  const trim = (v: number[]) => {
    const m = v.reduce((s, x) => s + x, 0) / v.length;
    const sd = Math.sqrt(v.reduce((s, x) => s + (x - m) ** 2, 0) / (v.length - 1));
    return v.filter((x) => Math.abs(x - m) <= 2 * sd);
  };
  for (let r = 0; r < runs; r++) {
    const groups = [0, d, d].map((mu) => Array.from({ length: nPer + extra }, () => draw(mu)));
    const conds = opt.dropCondition ? [[0, 1], [0, 2], [1, 2]] : [[0, 1]];
    let best = { p: 1, d: 0 };
    const first = tTestP(groups[0].slice(0, nPer).map((s) => s.y1), groups[1].slice(0, nPer).map((s) => s.y1));
    if (first.p < 0.05) honest++;
    for (const n of opt.addMore ? [nPer, nPer + extra] : [nPer]) {
      for (const [a, b] of conds) {
        const ga = groups[a].slice(0, n);
        const gb = groups[b].slice(0, n);
        const subsets = opt.subgroup ? [() => true, (s: Subj) => s.male, (s: Subj) => !s.male] : [() => true];
        const outcomes = opt.twoOutcomes ? [(s: Subj) => s.y1, (s: Subj) => s.y2, (s: Subj) => (s.y1 + s.y2) / 2] : [(s: Subj) => s.y1];
        for (const keep of subsets)
          for (const out of outcomes) {
            const va = ga.filter(keep).map(out);
            const vb = gb.filter(keep).map(out);
            const tests = [tTestP(va, vb)];
            if (opt.outliers) tests.push(tTestP(trim(va), trim(vb)));
            for (const t of tests) if (t.p < best.p) best = t;
          }
      }
      if (best.p < 0.05) break;
    }
    if (best.p < 0.05) {
      hacked++;
      sumD += Math.abs(best.d);
      pHist[Math.min(4, Math.floor(best.p / 0.01))]++;
    }
  }
  const tot = pHist.reduce((s, x) => s + x, 0) || 1;
  return { honest: honest / runs, hacked: hacked / runs, pHist: pHist.map((x) => x / tot), meanDSig: hacked ? sumD / hacked : 0 };
}

/** Xác suất một phát hiện có ý nghĩa là thật (Ioannidis, 2005), prior = tỷ lệ giả thuyết đúng, bias = tỷ lệ bẻ kết quả. */
export function ppv(prior: number, power: number, alpha = 0.05, bias = 0): number {
  const tp = prior * (power + bias * (1 - power));
  const fp = (1 - prior) * (alpha + bias * (1 - alpha));
  return tp / (tp + fp);
}

/* ─────────────── Thanh tra số liệu ─────────────── */

export interface GrimResult {
  ok: boolean;
  /** Các trung bình gần nhất có thể xảy ra. */
  near: number[];
  /** Độ mịn 1/(N·số mục): test chỉ có ích khi lớn hơn bước làm tròn. */
  informative: boolean;
  /** Tỷ lệ các trung bình 2 số lẻ có thể xảy ra ở N này. */
  possibleShare: number;
}

/** Trung bình của điểm số nguyên phải bằng (tổng nguyên) / (N·số mục), xét cả hai kiểu làm tròn số 5. */
export function grim(mean: number, n: number, items = 1, decimals = 2): GrimResult {
  const g = n * items;
  const half = 0.5 * 10 ** -decimals + 1e-9;
  const k = Math.round(mean * g);
  const cand = [k - 1, k, k + 1].map((v) => v / g);
  const ok = cand.some((c) => Math.abs(c - mean) <= half);
  return { ok, near: cand, informative: g < 10 ** decimals, possibleShare: Math.min(1, g / 10 ** decimals) };
}

/** Khoảng SD mẫu có thể có với trung bình và thang [lo, hi] số nguyên. */
export function sdBounds(mean: number, n: number, lo: number, hi: number): { min: number; max: number } | null {
  if (mean < lo || mean > hi || n < 2) return null;
  const total = Math.round(mean * n);
  const fl = Math.floor(total / n);
  const up = total - fl * n;
  const m = total / n;
  const min = Math.sqrt(((n - up) * (fl - m) ** 2 + up * (fl + 1 - m) ** 2) / (n - 1));
  const nHi = Math.floor((total - lo * n) / (hi - lo));
  const rest = total - lo * n - nHi * (hi - lo);
  const max = Math.sqrt((nHi * (hi - m) ** 2 + (nHi < n ? (lo + rest - m) ** 2 + (n - nHi - 1) * (lo - m) ** 2 : 0)) / (n - 1));
  return { min, max };
}

export interface StatHit {
  raw: string;
  kind: 't' | 'F' | 'r' | 'chi2' | 'z';
  df1?: number;
  df2?: number;
  value: number;
  pOp: '<' | '>' | '=' | 'ns';
  pReported: number;
  pComputed: number;
  pLow: number;
  pHigh: number;
  consistent: boolean;
  /** Sai lệch làm đổi kết luận ở mức 5%. */
  decisionError: boolean;
}

/** Đọc kết quả kiểu APA trong văn bản rồi tính lại p (hai phía), có tính sai số làm tròn của thống kê. */
export function statcheck(text: string): StatHit[] {
  const NUM = '-?(?:\\d+[.,]\\d+|[.,]\\d+|\\d+)';
  const P = `p\\s*(<|>|=|≤|≥)\\s*(${NUM})|(?:p\\s*)?(n\\.?s\\.?)(?![a-z])`;
  const S = '\\s*[,;]?\\s*';
  const defs: { kind: StatHit['kind']; re: RegExp }[] = [
    { kind: 't', re: new RegExp(`\\bt\\s*\\(\\s*(\\d+(?:\\.\\d+)?)\\s*\\)\\s*=\\s*(${NUM})${S}(?:${P})`, 'gi') },
    { kind: 'F', re: new RegExp(`\\bF\\s*\\(\\s*(\\d+(?:\\.\\d+)?)\\s*[,;]\\s*(\\d+(?:\\.\\d+)?)\\s*\\)\\s*=\\s*(${NUM})${S}(?:${P})`, 'g') },
    { kind: 'r', re: new RegExp(`\\br\\s*\\(\\s*(\\d+)\\s*\\)\\s*=\\s*(${NUM})${S}(?:${P})`, 'g') },
    { kind: 'chi2', re: new RegExp(`(?:χ2|χ²|chi2|X2|X²)\\s*\\(\\s*(\\d+)\\s*(?:[,;]\\s*N\\s*=\\s*\\d+\\s*)?\\)\\s*=\\s*(${NUM})${S}(?:${P})`, 'gi') },
    { kind: 'z', re: new RegExp(`\\bz\\s*=\\s*(${NUM})${S}(?:${P})`, 'gi') },
  ];
  const f = (s: string) => Number(s.replace(',', '.').replace(/^(-?)\./, '$10.'));
  const hits: (StatHit & { at: number })[] = [];
  const src = text.replace(/[−–]/g, '-');
  for (const { kind, re } of defs) {
    for (const m of src.matchAll(re)) {
      const g = m.slice(1);
      const nDf = kind === 'F' ? 2 : kind === 'z' ? 0 : 1;
      const df1 = nDf ? Number(g[0]) : undefined;
      const df2 = nDf === 2 ? Number(g[1]) : undefined;
      const valStr = g[nDf];
      const value = f(valStr);
      const op = g[nDf + 1];
      const pStr = g[nDf + 2];
      const pOf = (raw: number): number => {
        const v = kind === 'F' || kind === 'chi2' ? Math.max(0, raw) : Math.abs(raw);
        if (kind === 't') return tTwoSided(v, df1 as number);
        if (kind === 'F') return 1 - fCdf(v, df1 as number, df2 as number);
        if (kind === 'chi2') return chi2Sf(v, df1 as number);
        if (kind === 'z') return 2 * (1 - normCdf(v));
        const rr = Math.min(0.999999, v);
        return tTwoSided(rr * Math.sqrt((df1 as number) / (1 - rr * rr)), df1 as number);
      };
      const half = 0.5 * 10 ** -(valStr.split(/[.,]/)[1]?.length ?? 0);
      const abs = Math.abs(value);
      const pHigh = pOf(Math.max(0, abs - half));
      const pLow = pOf(abs + half);
      const pc = pOf(value);
      const ns = !op;
      const pr = ns ? 0.05 : f(pStr);
      const pOp: StatHit['pOp'] = ns ? 'ns' : op === '≤' ? '<' : op === '≥' ? '>' : (op as '<' | '>' | '=');
      const pHalf = ns ? 0 : 0.5 * 10 ** -(pStr.split(/[.,]/)[1]?.length ?? 0);
      const consistent = pOp === '=' ? pr + pHalf >= pLow - 1e-9 && pr - pHalf <= pHigh + 1e-9 : pOp === '<' ? pLow < pr : pHigh > pr;
      const saysSig = pOp === '=' ? pr <= 0.05 : pOp === '<' ? pr <= 0.05 : false;
      const saysNot = pOp === '=' ? pr > 0.05 : pOp === 'ns' || (pOp === '>' && pr >= 0.05);
      hits.push({ raw: m[0].trim().replace(/[,;]$/, ''), kind, df1, df2, value, pOp, pReported: pr, pComputed: pc, pLow, pHigh, consistent, decisionError: !consistent && ((saysSig && pc > 0.05) || (saysNot && pc <= 0.05)), at: m.index ?? 0 });
    }
  }
  return hits.sort((a, b) => a.at - b.at).map(({ at: _at, ...h }) => h);
}
