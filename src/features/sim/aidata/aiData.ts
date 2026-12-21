/**
 * Dữ liệu của Phòng Thí nghiệm AI & Dữ liệu:
 * - Hồ sơ tín dụng thật: UCI Statlog German Credit (Hofmann 1994, CC BY 4.0), 1.000 hồ sơ, 30% nợ xấu,
 *   máy chủ tải nguyên văn (feed=ai_lab) và trình duyệt tự dựng 13 đặc trưng. Dự phòng: bộ tổng hợp cùng phân phối.
 * - Giá đóng cửa ngày thật của VN-Index (VPS) và Bitcoin (Yahoo BTC-USD). Dự phòng: chuỗi mô phỏng có ghi rõ.
 * - Bảng giá mô hình ngôn ngữ (OpenRouter /api/v1/models). Dự phòng: bảng giá niêm yết tham khảo.
 */
import { gaussian, mulberry32 } from './aiModels.ts';

export interface Tri {
  vi: string;
  en: string;
  zh: string;
}

/* ─────────────── Hồ sơ tín dụng ─────────────── */

export interface CreditFeature {
  key: string;
  name: Tri;
  /** true = biến nhị phân 0/1. */
  binary?: boolean;
  unit?: string;
}

export const CREDIT_FEATURES: CreditFeature[] = [
  { key: 'duration', name: { vi: 'Kỳ hạn vay (tháng)', en: 'Loan term (months)', zh: '贷款期限（月）' }, unit: 'th' },
  { key: 'amount', name: { vi: 'Số tiền vay (DM)', en: 'Loan amount (DM)', zh: '贷款金额（马克）' }, unit: 'DM' },
  { key: 'rate', name: { vi: 'Trả góp/thu nhập (mức 1–4)', en: 'Instalment / income (1–4)', zh: '分期/收入（1–4 级）' } },
  { key: 'age', name: { vi: 'Tuổi', en: 'Age', zh: '年龄' } },
  { key: 'credits', name: { vi: 'Số khoản vay đang có', en: 'Existing loans', zh: '现有贷款数' } },
  { key: 'checkNeg', name: { vi: 'Tài khoản thanh toán âm', en: 'Overdrawn current account', zh: '活期账户透支' }, binary: true },
  { key: 'checkNone', name: { vi: 'Không có tài khoản thanh toán', en: 'No current account', zh: '无活期账户' }, binary: true },
  { key: 'histCritical', name: { vi: 'Đang có khoản vay ở nơi khác', en: 'Loans at other banks', zh: '在其他银行有贷款' }, binary: true },
  { key: 'histThin', name: { vi: 'Lịch sử tín dụng mỏng', en: 'Thin credit history', zh: '信用记录薄' }, binary: true },
  { key: 'savingsLow', name: { vi: 'Tiết kiệm < 100 DM', en: 'Savings < 100 DM', zh: '储蓄 < 100 马克' }, binary: true },
  { key: 'jobShort', name: { vi: 'Thất nghiệp hoặc làm < 1 năm', en: 'Unemployed or < 1 year in job', zh: '失业或工作不满 1 年' }, binary: true },
  { key: 'ownHome', name: { vi: 'Sở hữu nhà', en: 'Owns home', zh: '自有住房' }, binary: true },
  { key: 'noProperty', name: { vi: 'Không có tài sản', en: 'No property', zh: '无财产' }, binary: true },
];

export interface CreditData {
  X: number[][];
  /** 1 = nợ xấu (bad), 0 = tốt. */
  y: number[];
  real: boolean;
  source: string;
}

/**
 * Dòng german.data: 21 trường cách nhau bởi khoảng trắng, ví dụ
 * "A11 6 A34 A43 1169 A65 A75 4 A93 A101 4 A121 67 A143 A152 2 A173 1 A192 A201 1".
 * Bỏ trường 9 (giới tính/hôn nhân) và 20 (lao động nước ngoài) để mô hình không phân biệt đối xử.
 */
export function parseGermanLine(line: string): { x: number[]; y: number } | null {
  const f = line.trim().split(/\s+/);
  if (f.length !== 21) return null;
  const num = (i: number) => Number(f[i]);
  const cls = num(20);
  const vals = [num(1), num(4), num(7), num(12), num(15)];
  if (!vals.every(Number.isFinite) || (cls !== 1 && cls !== 2)) return null;
  const x = [
    ...vals,
    f[0] === 'A11' ? 1 : 0,
    f[0] === 'A14' ? 1 : 0,
    f[2] === 'A34' ? 1 : 0,
    f[2] === 'A30' || f[2] === 'A31' ? 1 : 0,
    f[5] === 'A61' ? 1 : 0,
    f[6] === 'A71' || f[6] === 'A72' ? 1 : 0,
    f[14] === 'A152' ? 1 : 0,
    f[11] === 'A124' ? 1 : 0,
  ];
  return { x, y: cls === 2 ? 1 : 0 };
}

export function creditFromLines(lines: string[] | undefined | null): CreditData | null {
  if (!Array.isArray(lines)) return null;
  const X: number[][] = [];
  const y: number[] = [];
  lines.forEach((l) => {
    const r = typeof l === 'string' ? parseGermanLine(l) : null;
    if (r) {
      X.push(r.x);
      y.push(r.y);
    }
  });
  if (X.length < 500) return null;
  return { X, y, real: true, source: 'UCI Statlog (German Credit Data), Hofmann 1994, CC BY 4.0' };
}

/** Bộ tổng hợp 1.000 hồ sơ có phân phối gần German Credit, dùng khi chưa tải được dữ liệu thật. */
export function syntheticCredit(seed = 7, n = 1000): CreditData {
  const rng = mulberry32(seed);
  const bern = (p: number) => (rng() < p ? 1 : 0);
  const X: number[][] = [];
  const y: number[] = [];
  for (let i = 0; i < n; i++) {
    const u = rng();
    const checkNeg = u < 0.27 ? 1 : 0;
    const checkNone = u > 0.6 ? 1 : 0;
    const duration = Math.round(Math.min(72, Math.max(4, 18 * Math.exp(0.5 * gaussian(rng)))));
    const amount = Math.round(Math.min(18400, Math.max(250, 140 * duration * Math.exp(0.55 * gaussian(rng)))));
    const r = rng();
    const rate = r < 0.14 ? 1 : r < 0.37 ? 2 : r < 0.53 ? 3 : 4;
    const age = Math.round(Math.min(75, 19 + 14 * Math.exp(0.55 * gaussian(rng))));
    const c = rng();
    const credits = c < 0.63 ? 1 : c < 0.96 ? 2 : c < 0.99 ? 3 : 4;
    const h = rng();
    const histCritical = h < 0.29 ? 1 : 0;
    const histThin = h > 0.91 ? 1 : 0;
    const savingsLow = bern(0.6);
    const jobShort = bern(age < 26 ? 0.45 : 0.18);
    const ownHome = bern(0.71);
    const noProperty = bern(ownHome ? 0.1 : 0.3);
    const z =
      -0.85 + 0.95 * checkNeg - 1.25 * checkNone + 0.028 * (duration - 21) + 0.00006 * (amount - 3270) + 0.2 * (rate - 3) - 0.013 * (age - 35) - 0.6 * histCritical + 0.85 * histThin + 0.45 * savingsLow + 0.3 * jobShort - 0.35 * ownHome + 0.4 * noProperty;
    X.push([duration, amount, rate, age, credits, checkNeg, checkNone, histCritical, histThin, savingsLow, jobShort, ownHome, noProperty]);
    y.push(rng() < 1 / (1 + Math.exp(-z)) ? 1 : 0);
  }
  return { X, y, real: false, source: 'synthetic' };
}

/** Ma trận chi phí gốc trong tài liệu bộ dữ liệu: cho người xấu vay (FN) tốn 5, từ chối người tốt (FP) tốn 1. */
export const GERMAN_COST = { fn: 5, fp: 1 };

/* ─────────────── Làm bẩn và làm sạch dữ liệu (bài 1) ─────────────── */

export interface DirtyConfig {
  missingPct: number;
  errorPct: number;
  dupPct: number;
}

export type ImputeMethod = 'drop' | 'mean' | 'median';
export type OutlierMethod = 'none' | 'rule' | 'winsor';

export interface CleanConfig {
  impute: ImputeMethod;
  outliers: OutlierMethod;
  dedupe: boolean;
  /** Thêm cột cờ "đã bị thiếu" cho mô hình. */
  flag: boolean;
}

/** Các cột bị làm bẩn: số tiền (1) và tuổi (3). */
export const DIRTY_COLS = [1, 3];

/**
 * Làm bẩn tập huấn luyện như dữ liệu nhập tay thật: thiếu không ngẫu nhiên (người trẻ, khoản vay lớn hay bỏ trống),
 * lỗi nhập (số tiền nhân 1.000 do nhầm dấu phân cách, tuổi ghi 999), dòng trùng do gộp hai hệ thống.
 */
export function makeDirty(X: number[][], y: number[], cfg: DirtyConfig, seed: number): { X: (number | null)[][]; y: number[] } {
  const rng = mulberry32(seed);
  const outX: (number | null)[][] = [];
  const outY: number[] = [];
  X.forEach((row, i) => {
    const r: (number | null)[] = row.slice();
    const young = row[3] < 30 ? 1.6 : 0.7;
    if (rng() < (cfg.missingPct / 100) * young) r[1] = null;
    if (rng() < (cfg.missingPct / 100) * 0.8) r[3] = null;
    if (r[1] !== null && rng() < cfg.errorPct / 100) r[1] = (r[1] as number) * 1000;
    if (r[3] !== null && rng() < cfg.errorPct / 200) r[3] = 999;
    outX.push(r);
    outY.push(y[i]);
    if (rng() < cfg.dupPct / 100) {
      outX.push(r.slice());
      outY.push(y[i]);
    }
  });
  return { X: outX, y: outY };
}

export function cleanData(X: (number | null)[][], y: number[], cfg: CleanConfig): { X: number[][]; y: number[]; dropped: number; fixed: number } {
  let rows = X.map((r, i) => ({ r: r.slice(), y: y[i] }));
  let fixed = 0;
  const before = rows.length;
  if (cfg.dedupe) {
    const seen = new Set<string>();
    rows = rows.filter((o) => {
      const k = `${o.r.join(',')}|${o.y}`;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  }
  if (cfg.outliers === 'rule') {
    // Luật nghiệp vụ: tuổi ngoài 18–100 là lỗi; số tiền vượt 100.000 DM là nhầm đơn vị → chia lại 1.000.
    rows.forEach((o) => {
      if (o.r[3] !== null && ((o.r[3] as number) > 100 || (o.r[3] as number) < 18)) {
        o.r[3] = null;
        fixed++;
      }
      if (o.r[1] !== null && (o.r[1] as number) > 100000) {
        o.r[1] = (o.r[1] as number) / 1000;
        fixed++;
      }
    });
  }
  if (cfg.outliers === 'winsor') {
    DIRTY_COLS.forEach((j) => {
      const v = rows.map((o) => o.r[j]).filter((x): x is number => x !== null).sort((a, b) => a - b);
      const lo = v[Math.floor(v.length * 0.01)];
      const hi = v[Math.floor(v.length * 0.99)];
      rows.forEach((o) => {
        const x = o.r[j];
        if (x === null) return;
        if (x > hi || x < lo) {
          o.r[j] = Math.min(hi, Math.max(lo, x));
          fixed++;
        }
      });
    });
  }
  const flags = rows.map((o) => DIRTY_COLS.map((j) => (o.r[j] === null ? 1 : 0)));
  let keep = rows.map((_, i) => i);
  if (cfg.impute === 'drop') keep = keep.filter((i) => DIRTY_COLS.every((j) => rows[i].r[j] !== null));
  else {
    DIRTY_COLS.forEach((j) => {
      const v = rows.map((o) => o.r[j]).filter((x): x is number => x !== null);
      const s = v.slice().sort((a, b) => a - b);
      const fill = cfg.impute === 'mean' ? v.reduce((a, b) => a + b, 0) / Math.max(1, v.length) : s[Math.floor(s.length / 2)] ?? 0;
      rows.forEach((o) => {
        if (o.r[j] === null) o.r[j] = fill;
      });
    });
  }
  const outX = keep.map((i) => {
    const base = rows[i].r.map((v) => (v === null ? 0 : v));
    return cfg.flag ? [...base, ...flags[i]] : base;
  });
  return { X: outX, y: keep.map((i) => rows[i].y), dropped: before - keep.length, fixed };
}

/* ─────────────── Chuỗi giá ngày ─────────────── */

export type SeriesKey = 'vnindex' | 'btc';

export interface DailySeries {
  dates: string[];
  close: number[];
  real: boolean;
  source: string;
}

export const SERIES_META: Record<SeriesKey, { name: Tri; ppy: number; color: string }> = {
  vnindex: { name: { vi: 'VN-Index', en: 'VN-Index', zh: 'VN 指数' }, ppy: 250, color: '#DC2626' },
  btc: { name: { vi: 'Bitcoin (USD)', en: 'Bitcoin (USD)', zh: '比特币（美元）' }, ppy: 365, color: '#F59E0B' },
};

export function seriesFromFeed(raw: { dates?: unknown; close?: unknown; source?: unknown } | undefined | null): DailySeries | null {
  if (!raw || !Array.isArray(raw.dates) || !Array.isArray(raw.close)) return null;
  const dates: string[] = [];
  const close: number[] = [];
  raw.dates.forEach((d, i) => {
    const c = Number((raw.close as unknown[])[i]);
    if (typeof d === 'string' && Number.isFinite(c) && c > 0) {
      dates.push(d);
      close.push(c);
    }
  });
  if (close.length < 300) return null;
  return { dates, close, real: true, source: typeof raw.source === 'string' ? raw.source : '' };
}

/** Chuỗi mô phỏng (bước ngẫu nhiên có đổi chế độ biến động) khi chưa có dữ liệu thật. */
export function syntheticSeries(key: SeriesKey, n = 1200): DailySeries {
  const rng = mulberry32(key === 'btc' ? 21 : 84);
  const vol = key === 'btc' ? 0.032 : 0.011;
  const drift = key === 'btc' ? 0.0009 : 0.0003;
  let p = key === 'btc' ? 20000 : 1000;
  const dates: string[] = [];
  const close: number[] = [];
  // Kết thúc quanh hôm nay để trục thời gian trông tự nhiên (chuỗi vẫn là mô phỏng).
  const d0 = Date.now() - Math.round(n * (key === 'btc' ? 1 : 1.4)) * 86400000;
  let day = 0;
  let regime = 1;
  while (close.length < n) {
    const dt = new Date(d0 + day * 86400000);
    day++;
    if (key === 'vnindex' && (dt.getUTCDay() === 0 || dt.getUTCDay() === 6)) continue;
    if (rng() < 0.01) regime = regime === 1 ? 1.8 : 1;
    p *= Math.exp(drift + vol * regime * gaussian(rng));
    dates.push(dt.toISOString().slice(0, 10));
    close.push(Math.round(p * 100) / 100);
  }
  return { dates, close, real: false, source: 'synthetic' };
}

/* ─────────────── Giá mô hình ngôn ngữ ─────────────── */

export interface LlmPrice {
  id: string;
  name: string;
  /** USD cho 1 triệu token đầu vào / đầu ra / đầu vào đọc từ bộ nhớ đệm. */
  inUsd: number;
  outUsd: number;
  cacheUsd?: number;
  context: number;
}

/** Giá niêm yết tham khảo (USD / 1 triệu token) khi chưa tải được OpenRouter; giá thật có thể đã thay đổi. */
export const FALLBACK_LLM_PRICES: LlmPrice[] = [
  { id: 'anthropic/claude-opus', name: 'Claude Opus', inUsd: 5, outUsd: 25, cacheUsd: 0.5, context: 200000 },
  { id: 'anthropic/claude-sonnet', name: 'Claude Sonnet', inUsd: 3, outUsd: 15, cacheUsd: 0.3, context: 200000 },
  { id: 'anthropic/claude-haiku', name: 'Claude Haiku', inUsd: 1, outUsd: 5, cacheUsd: 0.1, context: 200000 },
  { id: 'openai/gpt-5', name: 'GPT-5', inUsd: 1.25, outUsd: 10, cacheUsd: 0.125, context: 400000 },
  { id: 'openai/gpt-5-mini', name: 'GPT-5 mini', inUsd: 0.25, outUsd: 2, cacheUsd: 0.025, context: 400000 },
  { id: 'google/gemini-pro', name: 'Gemini Pro', inUsd: 1.25, outUsd: 10, cacheUsd: 0.31, context: 1000000 },
  { id: 'google/gemini-flash', name: 'Gemini Flash', inUsd: 0.3, outUsd: 2.5, cacheUsd: 0.075, context: 1000000 },
  { id: 'deepseek/deepseek-chat', name: 'DeepSeek V3', inUsd: 0.27, outUsd: 1.1, cacheUsd: 0.07, context: 128000 },
  { id: 'meta-llama/llama-3.3-70b-instruct', name: 'Llama 3.3 70B', inUsd: 0.1, outUsd: 0.3, context: 128000 },
  { id: 'qwen/qwen3-235b-a22b', name: 'Qwen3 235B', inUsd: 0.2, outUsd: 0.6, context: 128000 },
];

export function pricesFromFeed(raw: unknown): LlmPrice[] | null {
  if (!Array.isArray(raw)) return null;
  const out: LlmPrice[] = [];
  raw.forEach((m) => {
    if (!m || typeof m !== 'object') return;
    const o = m as Record<string, unknown>;
    const inUsd = Number(o.in);
    const outUsd = Number(o.out);
    if (typeof o.id !== 'string' || !Number.isFinite(inUsd) || !Number.isFinite(outUsd) || inUsd <= 0 || outUsd <= 0) return;
    const cache = Number(o.cache);
    out.push({
      id: o.id,
      name: typeof o.name === 'string' && o.name ? o.name : o.id,
      inUsd,
      outUsd,
      cacheUsd: Number.isFinite(cache) && cache > 0 ? cache : undefined,
      context: Number(o.ctx) || 0,
    });
  });
  return out.length >= 5 ? out : null;
}

/** Chi phí cho 1.000 câu hỏi (USD). cacheShare = phần đầu vào cố định được đọc từ bộ nhớ đệm. */
export function costPer1k(p: LlmPrice, inTok: number, outTok: number, fixedTok: number, caching: boolean): number {
  const cached = caching && p.cacheUsd ? Math.min(fixedTok, inTok) : 0;
  const fresh = inTok - cached;
  return ((fresh * p.inUsd + cached * (p.cacheUsd ?? p.inUsd) + outTok * p.outUsd) / 1e6) * 1000;
}

/* ─────────────── Feed ─────────────── */

export interface AiLabFeed {
  credit?: { lines?: string[]; source?: string };
  series?: Partial<Record<SeriesKey, { dates: string[]; close: number[]; source?: string }>>;
  llm?: { models?: unknown[]; source?: string; updatedAt?: string };
  updatedAt?: string;
}
