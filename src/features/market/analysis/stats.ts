/**
 * Phần toán của bộ phân tích thị trường: hàm thuần, không gọi mạng, không đụng giao diện.
 * Mọi bước chỉ dùng giá quá khứ; các phép kiểm lùi chỉ nhìn dữ liệu có trước thời điểm đang xét.
 */
export interface Pt {
  /** giây unix */
  t: number;
  v: number;
}

const DAY = 86_400;
const VN = 7 * 3600;
export const dayOf = (t: number): number => Math.floor((t + VN) / DAY);
export const isoDay = (t: number): string => new Date((t + VN) * 1000).toISOString().slice(0, 10);

/** Bỏ giá hỏng, xếp theo thời gian, mỗi ngày (giờ Việt Nam) giữ giá cuối. */
export function cleanSeries(points: Pt[]): Pt[] {
  const by = new Map<number, Pt>();
  for (const p of [...points].filter((p) => Number.isFinite(p.t) && Number.isFinite(p.v) && p.v > 0).sort((a, b) => a.t - b.t)) by.set(dayOf(p.t), p);
  return [...by.values()];
}

/** Giữ các điểm trong `days` ngày cuối của chuỗi. */
export function lastDays(points: Pt[], days: number): Pt[] {
  if (!points.length) return [];
  const from = points[points.length - 1].t - days * DAY;
  return points.filter((p) => p.t >= from);
}

export const mean = (a: number[]): number => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : NaN);
export function stdev(a: number[]): number {
  if (a.length < 2) return NaN;
  const m = mean(a);
  return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1));
}
export function quantile(a: number[], q: number): number {
  if (!a.length) return NaN;
  const s = [...a].sort((x, y) => x - y);
  const i = (s.length - 1) * q;
  const lo = Math.floor(i);
  return s[lo] + (s[Math.min(lo + 1, s.length - 1)] - s[lo]) * (i - lo);
}
export const logReturns = (p: Pt[]): number[] => p.slice(1).map((x, i) => Math.log(x.v / p[i].v));

/** Số quan sát mỗi năm, đo từ chính chuỗi: khoảng 250 với cổ phiếu, 365 với crypto, 52 với giá tuần. */
export function perYear(p: Pt[]): number {
  const years = (p[p.length - 1].t - p[0].t) / (365.25 * DAY);
  return years > 0 ? (p.length - 1) / years : NaN;
}

export interface Drawdown {
  /** âm, ví dụ −0,18 */
  max: number;
  peakT: number;
  troughT: number;
  /** lần đầu về lại đỉnh cũ; null khi chưa về */
  recoverT: number | null;
  current: number;
  path: Pt[];
}
export function drawdown(p: Pt[]): Drawdown {
  let peak = p[0];
  const out: Drawdown = { max: 0, peakT: p[0].t, troughT: p[0].t, recoverT: null, current: 0, path: [] };
  let peakV = p[0].v;
  for (const x of p) {
    if (x.v >= peak.v) peak = x;
    const d = x.v / peak.v - 1;
    out.path.push({ t: x.t, v: d });
    if (d < out.max) {
      out.max = d;
      out.peakT = peak.t;
      out.troughT = x.t;
      peakV = peak.v;
    }
  }
  if (out.max < 0) out.recoverT = p.find((x) => x.t > out.troughT && x.v >= peakV)?.t ?? null;
  out.current = out.path[out.path.length - 1].v;
  return out;
}

export function sma(p: Pt[], n: number): (number | null)[] {
  let s = 0;
  return p.map((x, i) => {
    s += x.v;
    if (i >= n) s -= p[i - n].v;
    return i >= n - 1 ? s / n : null;
  });
}

/** Trung bình có khác 0 không: thống kê t với sai số chuẩn Newey–West (chịu được tự tương quan và biến động đổi theo thời gian). */
export function driftT(r: number[]): number {
  const n = r.length;
  if (n < 10) return NaN;
  const m = mean(r);
  const e = r.map((x) => x - m);
  const L = Math.floor(4 * (n / 100) ** (2 / 9));
  let v = e.reduce((s, x) => s + x * x, 0) / n;
  for (let k = 1; k <= L; k++) {
    let g = 0;
    for (let i = k; i < n; i++) g += e[i] * e[i - k];
    v += 2 * (1 - k / (L + 1)) * (g / n);
  }
  return v > 0 ? m / Math.sqrt(v / n) : NaN;
}

/** Tỷ số phương sai Lo–MacKinlay (1988) với thống kê z chịu được phương sai thay đổi. VR > 1: có quán tính, VR < 1: hay đảo chiều. */
export function varianceRatio(r: number[], q: number): { vr: number; z: number } {
  const n = r.length;
  if (n < q * 10) return { vr: NaN, z: NaN };
  const m = mean(r);
  const e = r.map((x) => x - m);
  const s2 = e.reduce((s, x) => s + x * x, 0);
  if (!(s2 > 0)) return { vr: NaN, z: NaN };
  let vr = 1;
  let theta = 0;
  for (let k = 1; k < q; k++) {
    let c = 0;
    let d = 0;
    for (let i = k; i < n; i++) {
      c += e[i] * e[i - k];
      d += e[i] ** 2 * e[i - k] ** 2;
    }
    const w = (2 * (q - k)) / q;
    vr += w * (c / s2);
    theta += w ** 2 * (d / s2 ** 2);
  }
  return { vr, z: theta > 0 ? (vr - 1) / Math.sqrt(theta) : NaN };
}

/** Độ lệch chuẩn gần đây, trọng số giảm dần kiểu RiskMetrics (λ = 0,94). */
export function ewmaVol(r: number[], lambda = 0.94): number {
  if (r.length < 20) return NaN;
  let v = mean(r.slice(0, 20).map((x) => x * x));
  for (const x of r.slice(20)) v = lambda * v + (1 - lambda) * x * x;
  return Math.sqrt(v);
}

/** Bộ sinh số giả ngẫu nhiên có hạt giống: cùng dữ liệu thì báo cáo ra cùng con số. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let x = Math.imul(a ^ (a >>> 15), 1 | a);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

export interface Cone {
  /** phân vị của tỷ lệ thay đổi ở từng bước: 5%, 50%, 95% */
  steps: { lo: number; mid: number; hi: number }[];
  /** kết quả cuối kỳ của mọi đường, tỷ lệ thay đổi */
  final: number[];
}
/**
 * Lấy mẫu lại theo khối (stationary bootstrap, Politis và Romano 1994): bốc từng đoạn lợi suất liền nhau nên giữ được
 * các đợt biến động dồn dập. Lợi suất đã trừ trung bình: không giả định đà tăng giảm vừa qua còn kéo dài.
 */
export function bootstrapCone(r: number[], steps: number, paths: number, seed = 7): Cone {
  const m = mean(r);
  const x = r.map((v) => v - m);
  const n = x.length;
  const p = 1 / Math.max(2, Math.round(1.5 * Math.cbrt(n)));
  const next = rng(seed);
  const cols: number[][] = Array.from({ length: steps }, () => new Array<number>(paths));
  for (let k = 0; k < paths; k++) {
    let s = 0;
    let i = Math.floor(next() * n);
    for (let j = 0; j < steps; j++) {
      s += x[i];
      cols[j][k] = Math.exp(s) - 1;
      i = next() < p ? Math.floor(next() * n) : (i + 1) % n;
    }
  }
  return { steps: cols.map((c) => ({ lo: quantile(c, 0.05), mid: quantile(c, 0.5), hi: quantile(c, 0.95) })), final: cols[steps - 1] ?? [] };
}

/** Kiểm lùi vùng 90%: tại từng mốc quá khứ chỉ dùng dữ liệu trước mốc, đếm số lần giá thật rơi vào vùng. */
export function coneCheck(p: Pt[], steps: number, minTrain = 60): { hits: number; total: number } {
  const r = logReturns(p);
  let hits = 0;
  let total = 0;
  for (let i = r.length - steps; i >= minTrain && total < 40; i -= steps) {
    const c = bootstrapCone(r.slice(0, i), steps, 300, i).steps[steps - 1];
    const real = p[i + steps].v / p[i].v - 1;
    total++;
    if (real >= c.lo && real <= c.hi) hits++;
  }
  return { hits, total };
}

export interface RuleTest {
  fast: number;
  slow: number;
  /** từ ngày bắt đầu có tín hiệu */
  fromT: number;
  rule: number;
  hold: number;
  ruleDd: number;
  holdDd: number;
  switches: number;
  inMarket: number;
}
/** Quy tắc hai đường trung bình: giữ khi đường ngắn trên đường dài, tín hiệu hôm trước áp dụng cho hôm sau, trừ phí mỗi lần đổi. */
export function ruleTest(p: Pt[], fast: number, slow: number, roundTripPct: number): RuleTest | null {
  if (p.length < slow + 40) return null;
  const a = sma(p, fast);
  const b = sma(p, slow);
  const side = roundTripPct / 200;
  const start = slow - 1;
  let pos = 0;
  let w = 1;
  let switches = 0;
  let held = 0;
  const eq: Pt[] = [{ t: p[start].t, v: 1 }];
  for (let i = start; i < p.length - 1; i++) {
    const want = (a[i] as number) > (b[i] as number) ? 1 : 0;
    if (want !== pos) {
      w *= 1 - side;
      switches++;
      pos = want;
    }
    if (pos) {
      w *= p[i + 1].v / p[i].v;
      held++;
    }
    eq.push({ t: p[i + 1].t, v: w });
  }
  const hold = p.slice(start);
  // Hai bên cùng chịu phí: bên giữ trả một vòng mua bán, bên quy tắc trả nốt lượt bán nếu còn giữ
  const last = pos ? w * (1 - side) : w;
  return {
    fast,
    slow,
    fromT: p[start].t,
    rule: last - 1,
    hold: (hold[hold.length - 1].v / hold[0].v) * (1 - side) ** 2 - 1,
    ruleDd: drawdown(eq).max,
    holdDd: drawdown(hold).max,
    switches,
    inMarket: held / (p.length - 1 - start),
  };
}

export interface MonthRow {
  /** yyyy-mm */
  ym: string;
  ch: number;
  /** tháng chưa trọn (tháng đang chạy) */
  partial: boolean;
}
/** Thay đổi theo tháng dương lịch: giá cuối tháng so với giá cuối tháng trước. */
export function monthly(p: Pt[], nowT: number): MonthRow[] {
  const ends = new Map<string, number>();
  for (const x of p) ends.set(isoDay(x.t).slice(0, 7), x.v);
  const k = [...ends.keys()];
  const now = isoDay(nowT).slice(0, 7);
  return k.slice(1).map((ym, i) => ({ ym, ch: (ends.get(ym) as number) / (ends.get(k[i]) as number) - 1, partial: ym === now }));
}

/** Giá tại các mốc cách nhau 7 ngày của nhiều chuỗi; mỗi mốc lấy giá gần nhất trước đó, quá 10 ngày thì coi như thiếu. */
export function weeklyReturns(a: Pt[], b: Pt[]): [number, number][] {
  if (!a.length || !b.length) return [];
  const from = Math.max(a[0].t, b[0].t);
  const to = Math.min(a[a.length - 1].t, b[b.length - 1].t);
  const at = (s: Pt[], t: number): number | null => {
    let lo = 0;
    let hi = s.length - 1;
    if (s[0].t > t) return null;
    while (lo < hi) {
      const m = (lo + hi + 1) >> 1;
      if (s[m].t <= t) lo = m;
      else hi = m - 1;
    }
    return t - s[lo].t <= 10 * DAY ? s[lo].v : null;
  };
  const out: [number, number][] = [];
  let prev: [number | null, number | null] | null = null;
  for (let t = to - Math.floor((to - from) / (7 * DAY)) * 7 * DAY; t <= to; t += 7 * DAY) {
    const cur: [number | null, number | null] = [at(a, t), at(b, t)];
    if (prev && cur[0] && cur[1] && prev[0] && prev[1]) out.push([Math.log(cur[0] / prev[0]), Math.log(cur[1] / prev[1])]);
    prev = cur;
  }
  return out;
}

export interface Corr {
  r: number;
  lo: number;
  hi: number;
  /** thay đổi trung bình của chuỗi thứ nhất khi chuỗi thứ hai đổi 1% */
  beta: number;
  n: number;
}
/** Tương quan Pearson với khoảng tin cậy 95% theo phép biến đổi Fisher. */
export function correlation(pairs: [number, number][]): Corr | null {
  const n = pairs.length;
  if (n < 12) return null;
  const ma = mean(pairs.map((x) => x[0]));
  const mb = mean(pairs.map((x) => x[1]));
  let ab = 0;
  let aa = 0;
  let bb = 0;
  for (const [x, y] of pairs) {
    ab += (x - ma) * (y - mb);
    aa += (x - ma) ** 2;
    bb += (y - mb) ** 2;
  }
  if (!(aa > 0) || !(bb > 0)) return null;
  const r = Math.max(-0.99999, Math.min(0.99999, ab / Math.sqrt(aa * bb)));
  const z = Math.atanh(r);
  const se = 1.96 / Math.sqrt(n - 3);
  return { r, lo: Math.tanh(z - se), hi: Math.tanh(z + se), beta: ab / bb, n };
}
