/**
 * Lõi tính toán của Phòng Vận hành Thương mại điện tử (/mo-phong/van-hanh-thuong-mai-dien-tu/). Thuần TypeScript,
 * không phụ thuộc React, để tests/ecom_ops_lab.test.mjs chạy được trên Node.
 *   1. Dự báo nhu cầu theo ngày: 5 cách, chấm trên 8 tuần cuối (WAPE, độ lệch, MASE)
 *   2. EOQ, tồn kho an toàn, điểm đặt hàng; mô phỏng chính sách (s, Q)
 *   3. Bài toán người bán báo cho ngày sale; đặt hai đợt
 *   4. ABC–XYZ, số ngày tồn, GMROI, vốn theo mục tiêu tồn
 *   5. Xử lý đơn theo giờ trong 3 ngày sale
 *   6. Cước giao hàng theo vùng, khối lượng quy đổi, một hay hai kho
 *   7. Đơn hoàn COD: chi phí, điểm hòa vốn, ngưỡng yêu cầu trả trước
 *   8. Mùa sale 12 tuần
 */
import { normCdf, normInv, randn, rng } from '../marketing/mkModels.ts';
import { ZONE_DAYS, ZONE_FEES, type AreaId, type HubId, type ZoneId } from './opData.ts';

export { normCdf, normInv };

const sum = (a: number[]): number => a.reduce((s, v) => s + v, 0);
const mean = (a: number[]): number => (a.length ? sum(a) / a.length : 0);
const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));
const normPdf = (z: number): number => Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);

/* ─────────────── 1. Dự báo ─────────────── */

/** Chuỗi mẫu bắt đầu thứ Hai 15/6/2026, dài 26 tuần, kết thúc Chủ nhật 13/12/2026. */
export const DEMO_START = Date.UTC(2026, 5, 15);
export const DEMO_DAYS = 182;
export const TEST_WEEKS = 8;
const DOUBLE_DAYS = [[7, 7], [8, 8], [9, 9], [10, 10], [11, 11], [12, 12]];
/** Số ngày tính từ DEMO_START tới từng ngày đôi. */
export const DEMO_EVENTS: number[] = DOUBLE_DAYS.map(([m, d]) => Math.round((Date.UTC(2026, m - 1, d) - DEMO_START) / 864e5));
/** Hình dạng đợt sale: ngày D, D+1, D+2…D+4 (Ecomobi/Kalodata: D+1 gấp 1,67 lần, D+2–D+4 cao hơn 24–51%). */
export const EVENT_SHAPE = [1.5, 1.67, 1.45, 1.35, 1.25];
const WEEKDAY = [0.92, 0.9, 0.94, 0.97, 1.05, 1.13, 1.09];

export function demoDemand(seed: number, noise: number, trendPct: number): number[] {
  const r = rng(seed);
  const out: number[] = [];
  for (let t = 0; t < DEMO_DAYS; t++) {
    let v = 60 * (1 + (trendPct / 100) * (t / 30)) * WEEKDAY[t % 7];
    for (const e of DEMO_EVENTS) if (t >= e && t < e + EVENT_SHAPE.length) v *= 1 + (EVENT_SHAPE[t - e] - 1) * 1.6;
    out.push(Math.max(0, Math.round(v * (1 + noise * randn(r)))));
  }
  return out;
}

export type MethodId = 'naive' | 'ma' | 'ses' | 'snaive' | 'hw' | 'event';
export interface FcParams { window: number; alpha: number; beta: number; gamma: number }

/** Holt–Winters: xu hướng cộng, mùa vụ tuần nhân. Trả h ngày kế tiếp. */
function holtWinters(y: number[], p: FcParams, h: number): number[] {
  const base = mean(y.slice(0, 14)) || 1;
  let level = base;
  let trend = 0;
  const season = Array.from({ length: 7 }, (_, d) => Math.max(0.05, mean([y[d] ?? base, y[d + 7] ?? base]) / base));
  for (let t = 14; t < y.length; t++) {
    const s = season[t % 7];
    const prev = level;
    level = p.alpha * (y[t] / s) + (1 - p.alpha) * (level + trend);
    trend = p.beta * (level - prev) + (1 - p.beta) * trend;
    if (level > 0) season[t % 7] = Math.max(0.05, p.gamma * (y[t] / level) + (1 - p.gamma) * s);
  }
  return Array.from({ length: h }, (_, i) => Math.max(0, (level + trend * (i + 1)) * season[(y.length + i) % 7]));
}

/** Hệ số từng ngày D…D+4 đo từ các đợt sale đã qua: thực tế chia cho mức nền cùng thứ ở tuần trước đợt sale. */
export function eventFactors(y: number[], events: number[]): number[] {
  const n = EVENT_SHAPE.length;
  return Array.from({ length: n }, (_, k) => {
    const ratios = events.filter((e) => e + k < y.length && e - 7 >= 0).map((e) => {
      const ref = y[e + k - 7] || 0;
      return ref > 0 ? y[e + k] / ref : 1;
    });
    return ratios.length ? mean(ratios) : 1;
  });
}

export function forecast(y: number[], method: MethodId, p: FcParams, h: number, events: number[] = []): number[] {
  const n = y.length;
  const flat = (v: number) => Array(h).fill(Math.max(0, v)) as number[];
  switch (method) {
    case 'naive':
      return flat(y[n - 1]);
    case 'ma':
      return flat(mean(y.slice(-p.window)));
    case 'ses': {
      let l = y[0];
      for (const v of y) l = p.alpha * v + (1 - p.alpha) * l;
      return flat(l);
    }
    case 'snaive':
      return Array.from({ length: h }, (_, i) => y[n - 7 + (i % 7)]);
    case 'hw':
      return holtWinters(y, p, h);
    case 'event': {
      const f = eventFactors(y, events);
      const lift = (t: number) => {
        const e = events.find((x) => t >= x && t < x + f.length);
        return e === undefined ? 1 : f[t - e];
      };
      const clean = y.map((v, t) => v / lift(t));
      return holtWinters(clean, p, h).map((v, i) => v * lift(n + i));
    }
  }
}

export interface Backtest { start: number; pred: number[]; wape: number; bias: number; mase: number }

/** Dự báo cuốn chiếu: mỗi tuần dự báo 7 ngày tới, chỉ dùng dữ liệu đã có đến lúc đó. */
export function backtest(y: number[], method: MethodId, p: FcParams, events: number[], from: number, to: number): Backtest {
  const pred: number[] = [];
  for (let o = from; o < to; o += 7) pred.push(...forecast(y.slice(0, o), method, p, Math.min(7, to - o), events));
  const act = y.slice(from, to);
  const err = act.map((a, i) => pred[i] - a);
  const absErr = sum(err.map(Math.abs));
  const total = Math.max(1e-9, sum(act));
  const scale = mean(y.slice(7, from).map((v, i) => Math.abs(v - y[i]))) || 1;
  return { start: from, pred, wape: absErr / total, bias: sum(err) / total, mase: absErr / act.length / scale };
}

/** Dò tham số trên phần dữ liệu trước giai đoạn chấm điểm, không nhìn vào đáp án. */
export function tune(y: number[], method: MethodId, events: number[], testFrom: number): FcParams {
  const grid = [0.05, 0.1, 0.2, 0.3, 0.5, 0.8];
  const from = Math.max(21, testFrom - 63);
  let best: FcParams = { window: 7, alpha: 0.2, beta: 0.05, gamma: 0.1 };
  let score = Infinity;
  const attempt = (p: FcParams) => {
    const w = backtest(y, method, p, events, from, testFrom).wape;
    if (w < score - 1e-12) {
      score = w;
      best = p;
    }
  };
  if (method === 'ma') for (const w of [3, 7, 14, 21, 28]) attempt({ ...best, window: w });
  else if (method === 'ses') for (const a of grid) attempt({ ...best, alpha: a });
  else if (method === 'hw' || method === 'event') for (const a of grid) for (const b of [0, 0.02, 0.05, 0.1]) for (const g of [0, 0.05, 0.1, 0.3]) attempt({ window: 7, alpha: a, beta: b, gamma: g });
  return best;
}

/** Đọc số bán theo ngày dán từ bảng tính: mỗi dòng lấy số cuối cùng. */
export function parseSeries(text: string): number[] {
  const out: number[] = [];
  for (const line of text.split(/\r?\n/)) {
    const cell = line.split(/[\t;]/).pop()?.trim() ?? '';
    const last = cell.match(/-?\d[\d.,]*$/)?.[0];
    if (!last) continue;
    const v = parseLocaleNumber(last);
    if (Number.isFinite(v) && v >= 0) out.push(v);
  }
  return out;
}

/** "1.250" và "1,250" là một nghìn hai trăm rưỡi; "12,5" và "12.5" là mười hai rưỡi. */
export function parseLocaleNumber(s: string): number {
  const c = s.trim().replace(/\s/g, '');
  if (/^-?\d{1,3}([.,]\d{3})+$/.test(c)) return Number(c.replace(/[.,]/g, ''));
  const dot = c.lastIndexOf('.');
  const comma = c.lastIndexOf(',');
  if (dot >= 0 && comma >= 0) return dot > comma ? Number(c.replace(/,/g, '')) : Number(c.replace(/\./g, '').replace(',', '.'));
  return Number(c.replace(',', '.'));
}

/* ─────────────── 2. Tồn kho ─────────────── */

export interface StockParams {
  /** Bán bình quân mỗi ngày. */
  daily: number;
  /** Hệ số biến thiên của nhu cầu ngày. */
  cv: number;
  lead: number;
  leadSd: number;
  orderCost: number;
  unitCost: number;
  /** Lãi gộp mất đi khi thiếu một sản phẩm. */
  margin: number;
  /** Chi phí giữ hàng mỗi năm, tỷ lệ trên giá vốn. */
  holdPct: number;
  service: number;
}

export function eoq(p: Pick<StockParams, 'daily' | 'orderCost' | 'unitCost' | 'holdPct'>): number {
  const h = (p.unitCost * p.holdPct) / 100;
  return h > 0 ? Math.sqrt((2 * p.daily * 365 * p.orderCost) / h) : 0;
}

export function reorderPlan(p: StockParams) {
  const sd = Math.sqrt(p.lead * (p.daily * p.cv) ** 2 + p.daily ** 2 * p.leadSd ** 2);
  const z = normInv(p.service / 100);
  const safety = Math.max(0, z * sd);
  return { q: Math.max(1, Math.round(eoq(p))), sd, z, safety, rop: Math.round(p.daily * p.lead + safety) };
}

export interface StockRun { onHand: number[]; arrivals: number[]; fill: number; stockoutDays: number; avgStock: number; orders: number; holdCost: number; orderCostTotal: number; lostMargin: number; total: number }

/** Chính sách (s, Q) theo dõi hằng ngày; khách không chờ nên phần thiếu là mất đơn. */
export function simulateStock(p: StockParams, rop: number, q: number, days: number, seed: number): StockRun {
  const r = rng(seed);
  const pipeline: { at: number; q: number }[] = [];
  let stock = rop + q / 2;
  let demandSum = 0;
  let sold = 0;
  let orders = 0;
  let stockoutDays = 0;
  const onHand: number[] = [];
  const arrivals: number[] = [];
  for (let t = 0; t < days; t++) {
    for (let i = pipeline.length - 1; i >= 0; i--) {
      if (pipeline[i].at <= t) {
        stock += pipeline[i].q;
        arrivals.push(t);
        pipeline.splice(i, 1);
      }
    }
    const d = Math.max(0, Math.round(p.daily * (1 + p.cv * randn(r))));
    const s = Math.min(stock, d);
    if (s < d) stockoutDays++;
    demandSum += d;
    sold += s;
    stock -= s;
    onHand.push(stock);
    const leadNoise = randn(r);
    if (q > 0 && stock + sum(pipeline.map((x) => x.q)) <= rop) {
      pipeline.push({ at: t + 1 + Math.max(0, Math.round(p.lead + p.leadSd * leadNoise)), q });
      orders++;
    }
  }
  const avgStock = mean(onHand);
  const holdCost = (avgStock * p.unitCost * p.holdPct * days) / 36500;
  const orderCostTotal = orders * p.orderCost;
  const lostMargin = (demandSum - sold) * p.margin;
  return { onHand, arrivals, fill: demandSum > 0 ? sold / demandSum : 1, stockoutDays, avgStock, orders, holdCost, orderCostTotal, lostMargin, total: holdCost + orderCostTotal + lostMargin };
}

/** Trung bình nhiều năm mô phỏng để kết luận không phụ thuộc một năm may rủi. */
export function averageStock(p: StockParams, rop: number, q: number, years = 30) {
  const runs = Array.from({ length: years }, (_, i) => simulateStock(p, rop, q, 365, 1000 + i));
  const m = (k: 'fill' | 'stockoutDays' | 'avgStock' | 'orders' | 'holdCost' | 'orderCostTotal' | 'lostMargin' | 'total') => mean(runs.map((x) => x[k]));
  return { fill: m('fill'), stockoutDays: m('stockoutDays'), avgStock: m('avgStock'), orders: m('orders'), holdCost: m('holdCost'), orderCostTotal: m('orderCostTotal'), lostMargin: m('lostMargin'), total: m('total') };
}

/* ─────────────── 3. Ngày sale ─────────────── */

export interface SaleParams {
  mu: number;
  cv: number;
  /** Tiền thu về mỗi sản phẩm sau phí sàn và phí giao. */
  net: number;
  cost: number;
  /** Bán thanh lý phần dư được bao nhiêu mỗi sản phẩm. */
  salvage: number;
  /** Thiệt hại thêm khi hết hàng: tụt hạng, mất khách. */
  penalty: number;
}

export function saleQuantity(p: SaleParams) {
  const under = Math.max(0, p.net - p.cost + p.penalty);
  const over = Math.max(1e-9, p.cost - p.salvage);
  const ratio = under / (under + over);
  return { under, over, ratio, q: under > 0 ? Math.max(0, Math.round(p.mu * (1 + p.cv * normInv(clamp(ratio, 1e-6, 1 - 1e-6))))) : 0 };
}

/** Lợi nhuận kỳ vọng dạng đóng khi nhu cầu theo phân phối chuẩn (mu, sd), chưa trừ tiền nhập. */
function normalProfit(p: SaleParams, mu: number, sd: number, q: number): number {
  const s = Math.max(1e-9, sd);
  const z = (q - mu) / s;
  const short = s * (normPdf(z) - z * (1 - normCdf(z)));
  const sold = mu - short;
  return p.net * sold + p.salvage * (q - sold) - p.penalty * short;
}

export const expectedSaleProfit = (p: SaleParams, q: number): number => normalProfit(p, p.mu, p.mu * p.cv, q) - p.cost * q;

export function saleOutcomes(p: SaleParams, q: number, n = 4000, seed = 77) {
  const r = rng(seed);
  const profits: number[] = [];
  let out = 0;
  let left = 0;
  for (let i = 0; i < n; i++) {
    const d = Math.max(0, p.mu * (1 + p.cv * randn(r)));
    const s = Math.min(d, q);
    if (d > q) out++;
    left += q - s;
    profits.push(p.net * s + p.salvage * (q - s) - p.cost * q - p.penalty * (d - s));
  }
  const sorted = [...profits].sort((a, b) => a - b);
  return { mean: mean(profits), lossProb: profits.filter((v) => v < 0).length / n, p10: sorted[Math.floor(n * 0.1)], p90: sorted[Math.floor(n * 0.9)], stockout: out / n, leftover: left / n };
}

/**
 * Đặt hai đợt: đợt đầu trước sale, đợt sau khi đã thấy lượt thêm giỏ hàng. `signal` là phần phương sai mà tín hiệu
 * giải thích được; đợt hai mua đắt hơn `premiumPct`. Trả lợi nhuận bình quân với đợt đầu tốt nhất.
 */
export function twoStage(p: SaleParams, signal: number, premiumPct: number, n = 200) {
  const sd = p.mu * p.cv;
  const known = sd * Math.sqrt(signal);
  const left = sd * Math.sqrt(1 - signal);
  const c2 = p.cost * (1 + premiumPct / 100);
  const second = saleQuantity({ ...p, cost: c2 });
  const z2 = normInv(clamp(second.ratio, 1e-6, 1 - 1e-6));
  const means = Array.from({ length: n }, (_, i) => p.mu + known * normInv((i + 0.5) / n));
  const run = (q1: number) => {
    let profit = 0;
    let extra = 0;
    for (const m of means) {
      const q2 = second.under > 0 ? Math.max(0, m + z2 * left - q1) : 0;
      profit += normalProfit(p, m, left, q1 + q2) - p.cost * q1 - c2 * q2;
      extra += q2;
    }
    return { q1, profit: profit / n, q2: extra / n };
  };
  let best = run(0);
  const top = p.mu * (1 + 3 * p.cv);
  for (let i = 1; i <= 80; i++) {
    const x = run(Math.round((top * i) / 80));
    if (x.profit > best.profit) best = x;
  }
  return best;
}

/* ─────────────── 4. ABC–XYZ ─────────────── */

export interface Sku { name: string; cost: number; price: number; stock: number; months: number[] }
export type Abc = 'A' | 'B' | 'C';
export type Xyz = 'X' | 'Y' | 'Z';
export interface SkuRow extends Sku { sold: number; /** Sức bán mỗi ngày, lấy từ `recent` tháng gần nhất. */ daily: number; revenue: number; profit: number; share: number; cum: number; cv: number; abc: Abc; xyz: Xyz; cover: number; stockValue: number; gmroi: number }

export function classify(skus: Sku[], by: 'revenue' | 'profit' = 'profit', recent?: number): SkuRow[] {
  const rows = skus.map((s) => {
    const sold = sum(s.months);
    const m = mean(s.months);
    const sd = Math.sqrt(mean(s.months.map((v) => (v - m) ** 2)));
    const stockValue = s.stock * s.cost;
    const profit = sold * (s.price - s.cost);
    const last = recent ? s.months.slice(-recent) : s.months;
    const daily = mean(last) / 30;
    return { ...s, sold, daily, revenue: sold * s.price, profit, cv: m > 0 ? sd / m : Infinity, stockValue, cover: daily > 0 ? s.stock / daily : s.stock > 0 ? Infinity : 0, gmroi: stockValue > 0 ? (profit * 12) / s.months.length / stockValue : Infinity };
  });
  const val = (r: { revenue: number; profit: number }) => Math.max(0, r[by]);
  const total = sum(rows.map(val)) || 1;
  let cum = 0;
  return rows
    .sort((a, b) => val(b) - val(a))
    .map((r) => {
      const share = val(r) / total;
      const before = cum;
      cum += share;
      // Mặt hàng vắt qua mốc 80% vẫn thuộc nhóm A
      const abc: Abc = share <= 0 ? 'C' : before < 0.8 ? 'A' : before < 0.95 ? 'B' : 'C';
      const xyz: Xyz = r.cv <= 0.25 ? 'X' : r.cv <= 0.6 ? 'Y' : 'Z';
      return { ...r, share, cum, abc, xyz };
    });
}

export type CoverTargets = Record<Abc, number>;

/** So tồn hiện có với số ngày tồn mục tiêu của từng nhóm. */
export function stockPlan(rows: SkuRow[], target: CoverTargets) {
  const lines = rows.map((r) => {
    const want = Math.ceil(r.daily * target[r.abc]);
    const gap = want - r.stock;
    return { row: r, want, buy: Math.max(0, gap), excess: Math.max(0, -gap) };
  });
  return {
    lines,
    now: sum(rows.map((r) => r.stockValue)),
    need: sum(lines.map((l) => l.want * l.row.cost)),
    buyCost: sum(lines.map((l) => l.buy * l.row.cost)),
    freed: sum(lines.map((l) => l.excess * l.row.cost)),
  };
}

/** Bảng dán từ bảng tính: tên, giá vốn, giá bán, tồn, rồi số bán từng tháng (ít nhất 3 tháng). */
export function parseSkus(text: string): { skus: Sku[]; bad: number } {
  const skus: Sku[] = [];
  let bad = 0;
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const cells = (line.includes('\t') ? line.split('\t') : line.includes(';') ? line.split(';') : line.split(',')).map((c) => c.trim());
    const nums = cells.slice(1).map((c) => (c === '' ? 0 : parseLocaleNumber(c)));
    if (!cells[0] || nums.length < 6 || nums.some((v) => !Number.isFinite(v) || v < 0)) {
      bad++;
      continue;
    }
    skus.push({ name: cells[0].slice(0, 60), cost: nums[0], price: nums[1], stock: nums[2], months: nums.slice(3) });
  }
  return { skus: skus.slice(0, 500), bad };
}

/* ─────────────── 5. Xử lý đơn ─────────────── */

export type PickMethod = 'single' | 'batch' | 'zone';
export interface FulfilParams {
  normalOrders: number;
  /** Đơn ngày sale gấp mấy lần ngày thường. */
  peak: number;
  staff: number;
  /** Số ca 8 giờ trong ngày. */
  shifts: 1 | 2 | 3;
  method: PickMethod;
  lines: number;
  slaHours: number;
  wage: number;
}

/** Giây xử lý một đơn. Quãng đi lại chia cho số đơn gom, theo căn bậc hai: gom nhiều thì đi xa hơn nhưng không gấp bội. */
export function secondsPerOrder(method: PickMethod, lines: number): { walk: number; pick: number; sort: number; pack: number; total: number; errorPct: number } {
  const size = method === 'single' ? 1 : method === 'batch' ? 12 : 30;
  const walk = 110 / Math.sqrt(size);
  const pick = 9 * lines;
  const sort = method === 'single' ? 0 : method === 'batch' ? 5 * lines : 8 * lines;
  const pack = 75;
  return { walk, pick, sort, pack, total: walk + pick + sort + pack, errorPct: method === 'single' ? 0.4 : method === 'batch' ? 0.7 : 1 };
}

/** Tỷ trọng đơn theo giờ: ngày thường dồn trưa và tối; ngày sale thêm đỉnh lúc 0 giờ. */
const HOURS = [1, 0.5, 0.3, 0.2, 0.3, 0.6, 1.2, 2.5, 4, 5, 5.5, 6, 7, 5.5, 5, 5, 5, 5, 5.5, 7, 9, 9.5, 7, 4];
const SALE_HOURS = HOURS.map((v, h) => (h === 0 ? 12 : h === 1 ? 5 : h === 12 ? 9 : h === 20 || h === 21 ? 11 : v));
/** Ba ngày: ngày sale, D+1, D+2 rồi bốn ngày thường để giải phóng hàng đợi. */
export const FULFIL_DAYS = 7;

export function fulfil(p: FulfilParams) {
  const mult = [p.peak, 1 + (p.peak - 1) * 0.6, 1 + (p.peak - 1) * 0.3, 1, 1, 1, 1];
  const rate = (p.staff * 3600 * 0.85) / secondsPerOrder(p.method, p.lines).total;
  const start = p.shifts === 3 ? 0 : p.shifts === 2 ? 6 : 8;
  const queue: { h: number; n: number }[] = [];
  const backlog: number[] = [];
  let onTime = 0;
  let total = 0;
  let waitSum = 0;
  let done = 0;
  let maxBacklog = 0;
  const serve = (h: number, cap: number) => {
    let left = cap;
    while (left > 1e-9 && queue.length) {
      const c = queue[0];
      const n = Math.min(c.n, left);
      const wait = h - c.h + 1;
      if (wait <= p.slaHours) onTime += n;
      waitSum += wait * n;
      done += n;
      c.n -= n;
      left -= n;
      if (c.n <= 1e-9) queue.shift();
    }
  };
  for (let h = 0; h < FULFIL_DAYS * 24; h++) {
    const day = Math.floor(h / 24);
    const prof = day === 0 ? SALE_HOURS : HOURS;
    const n = (p.normalOrders * mult[day] * prof[h % 24]) / sum(prof);
    total += n;
    queue.push({ h, n });
    const hod = h % 24;
    if (hod >= start && hod < start + p.shifts * 8) serve(h, rate);
    const b = sum(queue.map((c) => c.n));
    backlog.push(b);
    maxBacklog = Math.max(maxBacklog, b);
  }
  // Đơn còn trong kho quá hạn khi kết thúc coi như trễ; đơn chưa tới hạn không tính vào tỷ lệ
  const end = FULFIL_DAYS * 24;
  const notDue = sum(queue.filter((c) => end - c.h < p.slaHours).map((c) => c.n));
  const labour = p.staff * p.shifts * 8 * FULFIL_DAYS * p.wage;
  return { backlog, onTime: onTime / Math.max(1e-9, total - notDue), avgWait: done > 0 ? waitSum / done : 0, maxBacklog, total, labour, perOrder: labour / total, capacityPerDay: rate * p.shifts * 8, clearedHour: backlog.findIndex((_, i) => i >= 24 && backlog[i] < p.normalOrders * 0.6), unfinished: sum(queue.map((c) => c.n)) };
}

/** Số người mỗi ca ít nhất để đạt tỷ lệ đúng hạn mong muốn; null nếu 200 người vẫn không đủ. */
export function minStaff(p: Omit<FulfilParams, 'staff'>, goal = 0.95): number | null {
  if (fulfil({ ...p, staff: 200 }).onTime < goal) return null;
  let lo = 1;
  let hi = 200;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (fulfil({ ...p, staff: mid }).onTime >= goal) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}

/* ─────────────── 6. Giao hàng ─────────────── */

export interface Parcel { kg: number; l: number; w: number; h: number }
export const AREAS: AreaId[] = ['hn', 'north', 'central', 'hcm', 'south'];
const ROUTES: Record<HubId, Record<AreaId, ZoneId>> = {
  hcm: { hcm: 'local', south: 'region', central: 'near', north: 'far', hn: 'special' },
  hn: { hn: 'local', north: 'region', central: 'near', south: 'far', hcm: 'special' },
};
export const zoneOf = (hub: HubId, area: AreaId): ZoneId => ROUTES[hub][area];

export function chargeable(p: Parcel, divisor = 6000) {
  const volumetric = (p.l * p.w * p.h) / divisor;
  return { volumetric, billed: Math.max(p.kg, volumetric), wasted: Math.max(0, volumetric - p.kg) };
}

/** Cước một đơn (đồng, có VAT và phụ phí nhiên liệu), `rural` là tỷ lệ đơn giao tới xã. */
export function shipFee(zone: ZoneId, kg: number, rural: number, fuelPct = 5): number {
  const f = ZONE_FEES[zone];
  const steps = Math.max(0, Math.ceil((kg - f.baseKg) / 0.5 - 1e-9));
  return (f.ward * (1 - rural) + f.commune * rural + steps * f.step) * (1 + fuelPct / 100);
}

/** Phí hoàn: nội tỉnh 5.000 đồng, liên tỉnh 50% cước chiều đi. */
export const returnFee = (zone: ZoneId, outbound: number): number => (zone === 'local' ? 5000 : outbound * 0.5);

export type Mix = Record<AreaId, number>;
export interface NetworkParams {
  orders: number;
  mix: Mix;
  parcel: Parcel;
  rural: number;
  /** Chi phí cố định mỗi kho mỗi tháng. */
  fixed: number;
  /** Giá trị vốn của tồn kho an toàn khi gom một kho. */
  safetyValue: number;
  holdPct: number;
}

export function network(p: NetworkParams, hubs: HubId[]) {
  const w = sum(AREAS.map((a) => p.mix[a])) || 1;
  const kg = chargeable(p.parcel).billed;
  let fee = 0;
  let days = 0;
  const load: Record<HubId, number> = { hn: 0, hcm: 0 };
  const byArea = AREAS.map((a) => {
    const best = hubs.map((h) => ({ h, z: zoneOf(h, a), f: shipFee(zoneOf(h, a), kg, p.rural) })).sort((x, y) => x.f - y.f || ZONE_DAYS[x.z] - ZONE_DAYS[y.z])[0];
    const share = p.mix[a] / w;
    fee += share * best.f;
    days += share * ZONE_DAYS[best.z];
    load[best.h] += share;
    return { area: a, hub: best.h, zone: best.z, fee: best.f, share };
  });
  // Tồn an toàn tỷ lệ với độ lệch chuẩn: tách kho làm mất phần bù trừ giữa hai miền
  const pooling = sum(hubs.map((h) => Math.sqrt(load[h])));
  const safety = p.safetyValue * pooling;
  const shipping = fee * p.orders;
  const fixed = p.fixed * hubs.length;
  const holding = (safety * p.holdPct) / 1200;
  return { byArea, fee, days, shipping, fixed, holding, safety, total: shipping + fixed + holding, perOrder: (shipping + fixed + holding) / Math.max(1, p.orders) };
}

/** Số đơn mỗi tháng mà hai kho bắt đầu rẻ hơn kho đơn rẻ nhất; null nếu không bao giờ. */
export function twoHubBreakEven(p: NetworkParams): number | null {
  // Tồn an toàn tăng theo căn bậc hai của số đơn
  const at = (n: number, hubs: HubId[]) => network({ ...p, orders: n, safetyValue: p.safetyValue * Math.sqrt(n / Math.max(1, p.orders)) }, hubs).total;
  const better = (n: number) => at(n, ['hn', 'hcm']) < Math.min(at(n, ['hn']), at(n, ['hcm']));
  if (!better(2_000_000)) return null;
  let lo = 1;
  let hi = 2_000_000;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (better(mid)) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}

/* ─────────────── 7. Đơn hoàn ─────────────── */

export interface CodParams {
  orders: number;
  price: number;
  /** Giá vốn. */
  cost: number;
  /** Phí sàn và quảng cáo, tỷ lệ trên giá bán, chỉ mất khi giao thành công… */
  feePct: number;
  /** …còn quảng cáo thì mất ngay cả khi đơn bị hoàn. */
  adPerOrder: number;
  packing: number;
  ship: number;
  shipBack: number;
  /** Tỷ lệ giá trị hàng mất đi khi quay về: hỏng, móp, lỗi mùa. */
  damagePct: number;
  codShare: number;
  codFail: number;
  prepaidFail: number;
}

export function codEconomics(p: CodParams) {
  const win = p.price * (1 - p.feePct / 100) - p.cost - p.packing - p.ship - p.adPerOrder;
  const lose = p.packing + p.ship + p.shipBack + (p.cost * p.damagePct) / 100 + p.adPerOrder;
  const failRate = p.codShare * p.codFail + (1 - p.codShare) * p.prepaidFail;
  const at = (r: number) => p.orders * ((1 - r) * win - r * lose);
  return { win, lose, failRate, breakEven: win > 0 ? win / (win + lose) : 0, profit: at(failRate), at };
}

export interface CodLevers {
  /** Gọi xác nhận mọi đơn COD. */
  confirm: boolean;
  confirmCost: number;
  /** Cuộc gọi loại được bao nhiêu phần đơn sẽ bị từ chối, và làm mất bao nhiêu đơn tốt. */
  confirmCatch: number;
  confirmLose: number;
  /** Giảm giá cho đơn trả trước, và bao nhiêu phần khách COD chuyển sang. */
  prepayDiscountPct: number;
  prepaySwitch: number;
}

/** Lợi nhuận sau khi dùng hai biện pháp: gọi xác nhận và giảm giá trả trước. */
export function withLevers(p: CodParams, l: CodLevers) {
  const e = codEconomics(p);
  const switched = l.prepayDiscountPct > 0 ? p.codShare * l.prepaySwitch : 0;
  const prepaid = 1 - p.codShare + switched;
  const cod = p.codShare - switched;
  const discount = (p.price * l.prepayDiscountPct) / 100;
  let good = cod * (1 - p.codFail);
  let bad = cod * p.codFail;
  if (l.confirm) {
    good *= 1 - l.confirmLose;
    bad *= 1 - l.confirmCatch;
  }
  const profit = p.orders * (good * e.win - bad * e.lose + prepaid * ((1 - p.prepaidFail) * (e.win - discount) - p.prepaidFail * e.lose) - (l.confirm ? cod * l.confirmCost : 0) - (l.confirm ? (cod - good - bad) * p.adPerOrder : 0));
  const shipped = good + bad + prepaid;
  return { profit, failRate: (bad + prepaid * p.prepaidFail) / Math.max(1e-9, shipped), shipped: shipped * p.orders, gain: profit - e.profit };
}

/** Chấm rủi ro 5.000 đơn COD giả lập theo giá trị đơn, khách mới, lịch sử từ chối, địa chỉ thiếu, đơn từ livestream. */
export function riskOrders(codFail: number, n = 5000, seed = 2026): { score: number; fail: boolean }[] {
  const r = rng(seed);
  const raw = Array.from({ length: n }, () => {
    const big = r() < 0.25 ? 1 : 0;
    const fresh = r() < 0.45 ? 1 : 0;
    const history = r() < 0.12 ? 1 : 0;
    const address = r() < 0.15 ? 1 : 0;
    const live = r() < 0.3 ? 1 : 0;
    return { x: 0.5 * big + 0.7 * fresh + 1.9 * history + 1.1 * address + 0.6 * live, u: r() };
  });
  const p = (x: number, b: number) => 1 / (1 + Math.exp(-(b + x)));
  let lo = -12;
  let hi = 6;
  for (let i = 0; i < 50; i++) {
    const mid = (lo + hi) / 2;
    if (mean(raw.map((o) => p(o.x, mid))) < codFail) lo = mid;
    else hi = mid;
  }
  return raw.map((o) => ({ score: p(o.x, lo), fail: o.u < p(o.x, lo) }));
}

/**
 * Đơn có điểm rủi ro từ `threshold` trở lên phải trả trước. `keepGood` là phần khách tốt chịu trả trước, khách xấu thì
 * coi như bỏ đơn. Trả lợi nhuận bình quân mỗi đơn COD ban đầu.
 */
export function thresholdPolicy(orders: { score: number; fail: boolean }[], win: number, lose: number, threshold: number, keepGood: number, adPerOrder: number) {
  let profit = 0;
  let flagged = 0;
  let caught = 0;
  let goodLost = 0;
  const bad = orders.filter((o) => o.fail).length;
  for (const o of orders) {
    if (o.score >= threshold) {
      flagged++;
      if (o.fail) {
        caught++;
        profit -= adPerOrder;
      } else {
        profit += keepGood * win - (1 - keepGood) * adPerOrder;
        goodLost += 1 - keepGood;
      }
    } else profit += o.fail ? -lose : win;
  }
  const n = orders.length;
  return { perOrder: profit / n, flagged: flagged / n, caught: bad ? caught / bad : 0, goodLost: goodLost / Math.max(1, n - bad) };
}

export const THRESHOLDS: number[] = Array.from({ length: 41 }, (_, i) => i / 40);

/* ─────────────── 8. Mùa sale 12 tuần ─────────────── */

export const SEASON_WEEKS = 12;
export const SEASON_CASH = 400e6;
export const SEASON_STOCK = 900;
export const SEASON_PRICE = 250_000;
export const SEASON_COST = 105_000;
const SEASON_AD_FEE = 0.2;
const SHIP = 32_000;
const PACK = 5_000;
const STAFF_WAGE = 2_000_000;
export const STAFF_ORDERS = 220;
const RENT = 5e6;
const HOLD_WEEK = 600;
/** Mức lãi cả mùa được trọn 60 điểm lợi nhuận. */
export const PROFIT_FULL = 260e6;

export type SeasonEvent = 'calm' | 'd1111' | 'after' | 'friday' | 'd1212' | 'tet' | 'supplier' | 'rain' | 'viral' | 'carrier';
export type SeasonId = 'plan' | 'supply' | 'boom';
/** Hệ số nhu cầu nền theo tuần, từ 26/10/2026 đến 17/1/2027. */
export const WEEK_BASE = [1, 1.05, 2.1, 1.35, 1.6, 1.15, 2, 1.3, 1.2, 1.1, 1.45, 1.8];
export const SEASONS: Record<SeasonId, SeasonEvent[]> = {
  plan: ['calm', 'calm', 'd1111', 'after', 'friday', 'calm', 'd1212', 'after', 'calm', 'calm', 'tet', 'tet'],
  supply: ['calm', 'supplier', 'd1111', 'after', 'friday', 'carrier', 'd1212', 'after', 'supplier', 'calm', 'tet', 'tet'],
  boom: ['calm', 'viral', 'd1111', 'rain', 'friday', 'viral', 'd1212', 'carrier', 'calm', 'viral', 'tet', 'tet'],
};
export type CodPolicy = 'open' | 'confirm' | 'prepay';
export interface WeekPlan { buy: number; express: boolean; staff: number; discount: number; cod: CodPolicy }
export interface WeekLog { week: number; event: SeasonEvent; plan: WeekPlan; demand: number; shipped: number; lost: number; late: number; returned: number; profit: number; cash: number; stock: number; rating: number }
export interface SeasonState { week: number; cash: number; stock: number; backlog: number; rating: number; pipeline: { at: number; q: number }[]; returning: number; demand: number; shippedTotal: number; log: WeekLog[]; broke: boolean }

export const seasonStart = (): SeasonState => ({ week: 0, cash: SEASON_CASH, stock: SEASON_STOCK, backlog: 0, rating: 4.7, pipeline: [], returning: 0, demand: 0, shippedTotal: 0, log: [], broke: false });

const COD: Record<CodPolicy, { demand: number; fail: number; cost: number }> = {
  open: { demand: 1, fail: 0.16, cost: 0 },
  confirm: { demand: 0.97, fail: 0.09, cost: 2500 },
  prepay: { demand: 0.78, fail: 0.03, cost: 0 },
};

/** Nhu cầu dự kiến chưa có nhiễu, để người chơi lập kế hoạch. */
export function seasonForecast(week: number, discount: number, rating: number, cod: CodPolicy): number {
  return Math.round(420 * WEEK_BASE[week] * (1 + 0.04 * discount) * clamp(1 + (rating - 4.7) * 0.6, 0.3, 1.1) * COD[cod].demand);
}

export function seasonStep(s: SeasonState, p: WeekPlan, id: SeasonId): SeasonState {
  if (s.broke || s.week >= SEASON_WEEKS) return s;
  const event = SEASONS[id][s.week];
  const seed = { plan: 11, supply: 23, boom: 37 }[id];
  const noise = randn(rng(seed * 1000 + s.week));
  const arrived = sum(s.pipeline.filter((x) => x.at <= s.week).map((x) => x.q));
  // Hàng hoàn tuần trước quay lại kho, 15% không bán lại được
  const back = Math.round(s.returning * 0.85);
  const stock = s.stock + arrived + back;
  const boost = event === 'viral' ? 1.5 : event === 'rain' ? 0.85 : 1;
  const demand = Math.max(0, Math.round(seasonForecast(s.week, p.discount, s.rating, p.cod) * boost * (1 + 0.1 * noise)));
  const accepted = Math.min(demand, Math.max(0, stock - s.backlog));
  const lost = demand - accepted;
  const todo = s.backlog + accepted;
  const capacity = p.staff * STAFF_ORDERS * (event === 'carrier' ? 0.7 : 1);
  const shipped = Math.min(todo, Math.round(capacity));
  const waiting = todo - shipped;
  // Một phần tư đơn trễ bị khách hủy
  const cancelled = Math.round(waiting * 0.25);
  const backlog = waiting - cancelled;
  const fail = COD[p.cod].fail + (event === 'rain' ? 0.04 : 0) + p.discount * 0.001;
  const returned = Math.round(shipped * fail);
  const price = SEASON_PRICE * (1 - p.discount / 100);
  const unit = SEASON_COST * (p.express ? 1.15 : 1);
  const lead = (p.express ? 1 : 2) + (event === 'supplier' && !p.express ? 1 : 0);
  const revenue = (shipped - returned) * price * (1 - SEASON_AD_FEE);
  const ops = shipped * (SHIP + PACK) + returned * SHIP * 0.5 + demand * COD[p.cod].cost + p.staff * STAFF_WAGE + RENT + stock * HOLD_WEEK;
  const buyCost = p.buy * unit;
  const cogs = (shipped - returned) * SEASON_COST + returned * 0.15 * SEASON_COST + p.buy * (unit - SEASON_COST);
  const cash = s.cash + revenue - ops - buyCost;
  const lateRate = todo > 0 ? waiting / todo : 0;
  const lostRate = demand > 0 ? lost / demand : 0;
  const rating = clamp(s.rating + 0.04 - 0.9 * lateRate - 0.15 * lostRate, 1, 4.9);
  const next: SeasonState = {
    week: s.week + 1,
    cash,
    stock: stock - shipped,
    backlog,
    rating,
    pipeline: [...s.pipeline.filter((x) => x.at > s.week), ...(p.buy > 0 ? [{ at: s.week + lead, q: p.buy }] : [])],
    returning: returned,
    demand: s.demand + demand,
    shippedTotal: s.shippedTotal + shipped,
    log: [],
    broke: cash < 0,
  };
  next.log = [...s.log, { week: s.week + 1, event, plan: p, demand, shipped, lost, late: waiting, returned, profit: revenue - ops - cogs, cash, stock: next.stock, rating }];
  return next;
}

/** Lãi cả mùa: tiền cuối kỳ cộng hàng còn lại (thanh lý 60% giá vốn) trừ vốn ban đầu. */
export function seasonResult(s: SeasonState) {
  const units = s.stock + sum(s.pipeline.map((x) => x.q)) + s.returning * 0.85;
  const profit = s.cash + units * SEASON_COST * 0.6 - SEASON_CASH - SEASON_STOCK * SEASON_COST;
  const service = s.demand > 0 ? s.shippedTotal / s.demand : 0;
  const score = s.broke ? 0 : clamp((profit / PROFIT_FULL) * 60, 0, 60) + clamp((service - 0.6) / 0.38, 0, 1) * 20 + clamp((s.rating - 3.5) / 1.3, 0, 1) * 20;
  return { profit, units, service, score };
}

export type BotId = 'timid' | 'hoarder' | 'planner';
export const BOTS: Record<BotId, (s: SeasonState) => WeekPlan> = {
  timid: () => ({ buy: 420, express: false, staff: 2, discount: 0, cod: 'open' }),
  hoarder: (s) => ({ buy: s.week < 5 ? 1500 : 300, express: false, staff: 4, discount: 20, cod: 'open' }),
  planner: (s) => {
    const at = (w: number) => (w < SEASON_WEEKS ? seasonForecast(w, 5, s.rating, 'confirm') : 0);
    const coming = sum(s.pipeline.map((x) => x.q));
    const target = 1.12 * (at(s.week) + at(s.week + 1) + at(s.week + 2));
    const lastUseful = s.week + 2 < SEASON_WEEKS;
    return { buy: lastUseful ? Math.max(0, Math.round((target + s.backlog - s.stock - coming) / 10) * 10) : 0, express: false, staff: Math.max(1, Math.ceil((1.05 * at(s.week) + s.backlog) / STAFF_ORDERS)), discount: 5, cod: 'confirm' };
  },
};

export function playSeason(bot: BotId, id: SeasonId): SeasonState {
  let s = seasonStart();
  while (!s.broke && s.week < SEASON_WEEKS) s = seasonStep(s, BOTS[bot](s), id);
  return s;
}
