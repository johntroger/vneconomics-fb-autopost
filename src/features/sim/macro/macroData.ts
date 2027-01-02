/**
 * Dữ liệu của Phòng Định lượng & Danh mục Vĩ mô (/mo-phong/san-vi-mo/).
 *
 * Sáu lớp tài sản, đều quy về đồng Việt Nam để người học Việt Nam nhìn đúng lời lỗ của mình:
 *   vn   VN-Index (HOSE, chỉ số giá, chưa gồm cổ tức)
 *   us   S&P 500 quy đổi VND (chỉ số giá × USD/VND)
 *   gold Vàng thế giới quy đổi VND (giá vàng USD/oz × USD/VND; vàng SJC còn cộng chênh lệch trong nước)
 *   btc  Bitcoin quy đổi VND
 *   usd  Giữ đô la Mỹ tiền mặt (lời lỗ = thay đổi tỷ giá USD/VND)
 *   dep  Tiết kiệm VND kỳ hạn 12 tháng (lãi suất bình quân các ngân hàng lớn theo năm)
 *
 * Dữ liệu sống: /api/market_feed.php?feed=macro_lab (giá cuối tháng: VPS cho VN-Index, Yahoo Finance cho
 * S&P 500, vàng GC=F, BTC-USD, USDVND=X). Khi chưa tải được, trang dùng bảng giá cuối năm làm tròn bên dưới
 * (FALLBACK_YEARS), nên mọi mô hình vẫn chạy với dữ liệu năm.
 */

export type MacroAssetKey = 'vn' | 'us' | 'gold' | 'btc' | 'usd' | 'dep';

export const ASSET_KEYS: MacroAssetKey[] = ['vn', 'us', 'gold', 'btc', 'usd', 'dep'];

export interface Tri {
  vi: string;
  en: string;
  zh: string;
}

export interface MacroAssetMeta {
  key: MacroAssetKey;
  color: string;
  short: Tri;
  name: Tri;
  note: Tri;
  /** Có thể đặt lệnh giấy trên Trò chơi kinh tế không (mã PaperPosition). */
  paper?: 'VNINDEX' | 'SJC' | 'BTC';
}

export const ASSET_META: Record<MacroAssetKey, MacroAssetMeta> = {
  vn: {
    key: 'vn',
    color: '#146EBE',
    short: { vi: 'VN-Index', en: 'VN-Index', zh: 'VN 指数' },
    name: { vi: 'Cổ phiếu Việt Nam (VN-Index)', en: 'Vietnam equities (VN-Index)', zh: '越南股票（VN 指数）' },
    note: { vi: 'Chỉ số giá HOSE, chưa cộng cổ tức (khoảng 1,5–2%/năm).', en: 'HOSE price index, dividends (about 1.5–2% a year) not included.', zh: 'HOSE 价格指数，未计股息（每年约 1.5–2%）。' },
    paper: 'VNINDEX',
  },
  us: {
    key: 'us',
    color: '#6366F1',
    short: { vi: 'S&P 500', en: 'S&P 500', zh: '标普 500' },
    name: { vi: 'Cổ phiếu Mỹ (S&P 500, quy VND)', en: 'US equities (S&P 500, in VND)', zh: '美国股票（标普 500，折合越南盾）' },
    note: { vi: 'Chỉ số giá S&P 500 nhân tỷ giá USD/VND: người Việt mua cổ phiếu Mỹ hưởng cả biến động tỷ giá.', en: 'S&P 500 price index times USD/VND: a Vietnamese investor also carries the currency move.', zh: '标普 500 价格指数乘以美元/越南盾汇率：越南投资者同时承担汇率波动。' },
  },
  gold: {
    key: 'gold',
    color: '#D97706',
    short: { vi: 'Vàng', en: 'Gold', zh: '黄金' },
    name: { vi: 'Vàng thế giới (quy VND)', en: 'Gold (world price in VND)', zh: '黄金（国际金价折合越南盾）' },
    note: { vi: 'Giá vàng USD/oz nhân tỷ giá. Vàng miếng SJC còn có chênh lệch trong nước thay đổi theo thời kỳ.', en: 'Gold in USD/oz times USD/VND. SJC bars also carry a domestic premium that changes over time.', zh: '美元/盎司金价乘以汇率。SJC 金条另有随时期变化的国内溢价。' },
    paper: 'SJC',
  },
  btc: {
    key: 'btc',
    color: '#8B5CF6',
    short: { vi: 'Bitcoin', en: 'Bitcoin', zh: '比特币' },
    name: { vi: 'Bitcoin (quy VND)', en: 'Bitcoin (in VND)', zh: '比特币（折合越南盾）' },
    note: { vi: 'Tài sản biến động mạnh nhất bảng, từng giảm hơn 70% trong một năm.', en: 'The most volatile asset here; it has lost more than 70% within a year.', zh: '本表波动最大的资产，曾在一年内下跌逾 70%。' },
    paper: 'BTC',
  },
  usd: {
    key: 'usd',
    color: '#0D9488',
    short: { vi: 'USD', en: 'USD', zh: '美元' },
    name: { vi: 'Giữ đô la Mỹ (tiền mặt)', en: 'Holding US dollars (cash)', zh: '持有美元现金' },
    note: { vi: 'Lời lỗ chỉ đến từ tỷ giá USD/VND, không tính lãi tiền gửi USD (hiện gần 0% tại Việt Nam).', en: 'Return comes only from USD/VND; no USD deposit interest (close to 0% in Vietnam).', zh: '收益仅来自美元/越南盾汇率，不计美元存款利息（越南接近 0%）。' },
  },
  dep: {
    key: 'dep',
    color: '#059669',
    short: { vi: 'Tiết kiệm', en: 'Deposits', zh: '存款' },
    name: { vi: 'Tiết kiệm VND 12 tháng', en: 'VND 12-month deposits', zh: '越南盾 12 个月定期存款' },
    note: { vi: 'Lãi suất bình quân các ngân hàng lớn theo từng năm, cộng dồn theo tháng. Đây là mức "phi rủi ro" dùng để tính Sharpe.', en: 'Average 12-month rate of large banks for each year, accrued monthly. Used as the "risk-free" rate for Sharpe.', zh: '各年大型银行 12 个月定存平均利率，按月计息。用作计算夏普比率的"无风险"利率。' },
  },
};

/**
 * Bảng cuối năm (làm tròn) dùng khi chưa có dữ liệu tháng.
 * VN-Index và S&P 500: điểm đóng cửa phiên cuối năm. Vàng: USD/oz cuối năm. BTC: USD cuối năm.
 * USD/VND: giá bán Vietcombank cuối năm. dep: lãi suất tiết kiệm 12 tháng bình quân trong năm (%).
 * cpi: lạm phát bình quân năm của Việt Nam (GSO, %).
 */
export interface FallbackYear {
  year: number;
  vn: number;
  us: number;
  goldUsd: number;
  btcUsd: number;
  usdVnd: number;
  dep: number;
  cpi: number;
}

export const FALLBACK_YEARS: FallbackYear[] = [
  { year: 2013, vn: 504.63, us: 1848.36, goldUsd: 1204.5, btcUsd: 805, usdVnd: 21125, dep: 7.5, cpi: 6.6 },
  { year: 2014, vn: 545.63, us: 2058.9, goldUsd: 1199.3, btcUsd: 320, usdVnd: 21405, dep: 6.8, cpi: 4.09 },
  { year: 2015, vn: 579.03, us: 2043.94, goldUsd: 1060.3, btcUsd: 430, usdVnd: 22540, dep: 6.5, cpi: 0.63 },
  { year: 2016, vn: 664.87, us: 2238.83, goldUsd: 1145.9, btcUsd: 964, usdVnd: 22790, dep: 6.8, cpi: 2.66 },
  { year: 2017, vn: 984.24, us: 2673.61, goldUsd: 1302.8, btcUsd: 13860, usdVnd: 22735, dep: 6.8, cpi: 3.53 },
  { year: 2018, vn: 892.54, us: 2506.85, goldUsd: 1281.7, btcUsd: 3740, usdVnd: 23245, dep: 6.9, cpi: 3.54 },
  { year: 2019, vn: 960.99, us: 3230.78, goldUsd: 1517.3, btcUsd: 7195, usdVnd: 23230, dep: 7.0, cpi: 2.79 },
  { year: 2020, vn: 1103.87, us: 3756.07, goldUsd: 1887.6, btcUsd: 28990, usdVnd: 23215, dep: 6.0, cpi: 3.23 },
  { year: 2021, vn: 1498.28, us: 4766.18, goldUsd: 1828.6, btcUsd: 46310, usdVnd: 22790, dep: 5.6, cpi: 1.84 },
  { year: 2022, vn: 1007.09, us: 3839.5, goldUsd: 1824.0, btcUsd: 16550, usdVnd: 23650, dep: 7.2, cpi: 3.15 },
  { year: 2023, vn: 1129.93, us: 4769.83, goldUsd: 2062.9, btcUsd: 42270, usdVnd: 24420, dep: 5.3, cpi: 3.25 },
  { year: 2024, vn: 1266.78, us: 5881.63, goldUsd: 2624.6, btcUsd: 93430, usdVnd: 25450, dep: 4.8, cpi: 3.63 },
  { year: 2025, vn: 1784.49, us: 6845.5, goldUsd: 4319.0, btcUsd: 87500, usdVnd: 26380, dep: 5.0, cpi: 3.31 },
  { year: 2026, vn: 1579.95, us: 7265.61, goldUsd: 3596.7, btcUsd: 49938, usdVnd: 26200, dep: 5.8, cpi: 4.44 },
];

/** Lãi suất tiết kiệm 12 tháng bình quân theo năm (%), dùng cho cả dữ liệu tháng. Năm hiện tại ưu tiên lãi thật từ 34 ngân hàng. */
export function depositRateForYear(year: number, liveRate?: number): number {
  const validLive = typeof liveRate === 'number' && Number.isFinite(liveRate) && liveRate > 0.5 && liveRate < 25 ? liveRate : undefined;
  const lastYear = FALLBACK_YEARS[FALLBACK_YEARS.length - 1].year;
  if (year > lastYear) return validLive ?? DEPOSIT_RATE_LATEST;
  const exact = FALLBACK_YEARS.find((y) => y.year === year);
  if (exact) return exact.dep;
  return FALLBACK_YEARS[0].dep;
}

/** Lãi suất 12 tháng gần nhất tại quầy bình quân 34 ngân hàng (cập nhật 02/01/2027; khi mở trang sẽ ghi đè bằng số sống từ feed=all). */
export const DEPOSIT_RATE_LATEST = 5.98;

/** Lạm phát dùng làm mặc định cho mô phỏng tương lai (%/năm), gần mục tiêu Quốc hội 4,5% và mức thực tế 3–4%. */
export const CPI_ASSUMPTION = 3.5;

/** Định dạng gói dữ liệu tháng trả về từ feed=macro_lab. */
export interface MacroLabFeed {
  /** 'YYYY-MM', tháng đã kết thúc, tăng dần. */
  months: string[];
  /** Giá cuối tháng; null khi tháng đó chưa có dữ liệu. */
  series: {
    vn: (number | null)[];
    us: (number | null)[];
    goldUsd: (number | null)[];
    btcUsd: (number | null)[];
    usdVnd: (number | null)[];
  };
  sources?: Record<string, string>;
  updatedAt?: string;
  live?: boolean;
  stale?: boolean;
}

/** Chuỗi giá trị tài sản (đã quy VND, chỉ số bắt đầu tùy ý) theo kỳ, cùng nhãn kỳ. */
export interface AssetLevels {
  labels: string[];
  /** Mỗi tài sản một chuỗi mức giá VND (deposit là chỉ số lãi cộng dồn). */
  levels: Record<MacroAssetKey, number[]>;
  /** Số kỳ trong một năm: 12 cho dữ liệu tháng, 1 cho dữ liệu năm. */
  ppy: number;
  /** Lạm phát năm theo nhãn (chỉ có với dữ liệu năm). */
  cpi?: number[];
  source: 'monthly' | 'annual';
}

/** Dựng mức giá VND từ bảng năm dự phòng. */
export function levelsFromFallback(): AssetLevels {
  const rows = FALLBACK_YEARS;
  const levels: Record<MacroAssetKey, number[]> = { vn: [], us: [], gold: [], btc: [], usd: [], dep: [] };
  let depIdx = 100;
  rows.forEach((r, i) => {
    levels.vn.push(r.vn);
    levels.us.push(r.us * r.usdVnd);
    levels.gold.push(r.goldUsd * r.usdVnd);
    levels.btc.push(r.btcUsd * r.usdVnd);
    levels.usd.push(r.usdVnd);
    if (i > 0) depIdx *= 1 + r.dep / 100;
    levels.dep.push(depIdx);
  });
  return { labels: rows.map((r) => String(r.year)), levels, ppy: 1, cpi: rows.map((r) => r.cpi), source: 'annual' };
}

/**
 * Dựng mức giá VND theo tháng từ feed. Chỉ giữ đoạn tháng liên tục mà mọi tài sản đều có giá
 * (BTC trên Yahoo bắt đầu 09/2014). Trả null khi không đủ 25 tháng.
 */
/** Khoảng giá hợp lý cho từng chuỗi: điểm ngoài khoảng (vd. USDVND=X của Yahoo có lúc trả 3210 hay 2,27) bị coi là trống. */
export const FEED_RANGES: Record<'vn' | 'us' | 'goldUsd' | 'btcUsd' | 'usdVnd', [number, number]> = {
  vn: [200, 10000],
  us: [500, 50000],
  goldUsd: [200, 20000],
  btcUsd: [50, 10000000],
  usdVnd: [15000, 45000],
};

/** Bỏ điểm ngoài khoảng hợp lý rồi lấp chỗ trống ngắn (≤ maxGap tháng) bằng giá tháng trước. */
export function cleanFeedSeries(values: (number | null)[], range: [number, number], maxGap = 2): (number | null)[] {
  const out = values.map((v) => (typeof v === 'number' && Number.isFinite(v) && v >= range[0] && v <= range[1] ? v : null));
  let last: number | null = null;
  let gap = 0;
  for (let i = 0; i < out.length; i++) {
    if (out[i] !== null) { last = out[i]; gap = 0; continue; }
    if (last === null) continue;
    gap++;
    if (gap <= maxGap) out[i] = last;
  }
  return out;
}

export function levelsFromFeed(feed: MacroLabFeed | null | undefined, liveDepositRate?: number): AssetLevels | null {
  if (!feed || !Array.isArray(feed.months) || !feed.series) return null;
  const months = feed.months;
  const series = Object.fromEntries(
    (Object.keys(FEED_RANGES) as (keyof typeof FEED_RANGES)[]).map((k) => [k, cleanFeedSeries(Array.isArray(feed.series[k]) ? feed.series[k] : [], FEED_RANGES[k])]),
  ) as Record<keyof typeof FEED_RANGES, (number | null)[]>;
  const n = months.length;
  const ok = (i: number) =>
    [series.vn[i], series.us[i], series.goldUsd[i], series.btcUsd[i], series.usdVnd[i]].every((v) => typeof v === 'number' && Number.isFinite(v) && v > 0);
  // Tìm đoạn liên tục dài nhất kết thúc ở tháng mới nhất có đủ dữ liệu.
  let end = n - 1;
  while (end >= 0 && !ok(end)) end--;
  if (end < 0) return null;
  let start = end;
  while (start - 1 >= 0 && ok(start - 1)) start--;
  if (end - start + 1 < 25) return null;
  const levels: Record<MacroAssetKey, number[]> = { vn: [], us: [], gold: [], btc: [], usd: [], dep: [] };
  const labels: string[] = [];
  let depIdx = 100;
  for (let i = start; i <= end; i++) {
    const fx = series.usdVnd[i] as number;
    labels.push(months[i]);
    levels.vn.push(series.vn[i] as number);
    levels.us.push((series.us[i] as number) * fx);
    levels.gold.push((series.goldUsd[i] as number) * fx);
    levels.btc.push((series.btcUsd[i] as number) * fx);
    levels.usd.push(fx);
    if (i > start) depIdx *= 1 + depositRateForYear(Number(months[i].slice(0, 4)), liveDepositRate) / 100 / 12;
    levels.dep.push(depIdx);
  }
  return { labels, levels, ppy: 12, source: 'monthly' };
}

/** Cắt N năm cuối (theo số kỳ) của chuỗi mức giá. years = 0 giữ toàn bộ. */
export function sliceLevels(l: AssetLevels, years: number): AssetLevels {
  if (!years) return l;
  const keep = Math.min(l.labels.length, years * l.ppy + 1);
  const from = l.labels.length - keep;
  const levels = Object.fromEntries(ASSET_KEYS.map((k) => [k, l.levels[k].slice(from)])) as Record<MacroAssetKey, number[]>;
  return { ...l, labels: l.labels.slice(from), levels, cpi: l.cpi?.slice(from) };
}

/** Ma trận lợi suất đơn giản theo kỳ: hàng = kỳ (bỏ kỳ đầu), cột = tài sản theo ASSET_KEYS. */
export function returnsMatrix(l: AssetLevels): number[][] {
  const T = l.labels.length;
  const out: number[][] = [];
  for (let t = 1; t < T; t++) {
    out.push(ASSET_KEYS.map((k) => l.levels[k][t] / l.levels[k][t - 1] - 1));
  }
  return out;
}

/** Tỷ trọng danh mục (%, theo tài sản). */
export type Weights = Record<MacroAssetKey, number>;

export const PRESETS: { id: string; name: Tri; weights: Weights }[] = [
  { id: 'saver', name: { vi: 'Người gửi tiết kiệm', en: 'Saver', zh: '储蓄者' }, weights: { vn: 10, us: 0, gold: 15, btc: 0, usd: 5, dep: 70 } },
  { id: 'balanced', name: { vi: 'Cân bằng 60/40 kiểu Việt', en: 'Vietnam-style 60/40', zh: '越南式 60/40' }, weights: { vn: 40, us: 10, gold: 10, btc: 0, usd: 0, dep: 40 } },
  { id: 'all_weather', name: { vi: 'Bốn mùa (All-Weather)', en: 'All-Weather', zh: '全天候' }, weights: { vn: 20, us: 15, gold: 20, btc: 5, usd: 10, dep: 30 } },
  { id: 'growth', name: { vi: 'Tăng trưởng', en: 'Growth', zh: '成长型' }, weights: { vn: 40, us: 25, gold: 10, btc: 15, usd: 0, dep: 10 } },
  { id: 'gold_bug', name: { vi: 'Chuộng vàng và USD', en: 'Gold and dollars', zh: '偏好黄金与美元' }, weights: { vn: 10, us: 0, gold: 50, btc: 0, usd: 25, dep: 15 } },
];

export const DEFAULT_WEIGHTS: Weights = PRESETS[2].weights;

export function normalizeWeights(w: Weights): Weights {
  const sum = ASSET_KEYS.reduce((s, k) => s + Math.max(0, w[k] || 0), 0);
  if (sum <= 0) return { ...DEFAULT_WEIGHTS };
  return Object.fromEntries(ASSET_KEYS.map((k) => [k, (Math.max(0, w[k] || 0) / sum) * 100])) as Weights;
}

export function weightsToVec(w: Weights): number[] {
  const n = normalizeWeights(w);
  return ASSET_KEYS.map((k) => n[k] / 100);
}

export function vecToWeights(v: number[]): Weights {
  // Làm tròn về số nguyên mà tổng vẫn đúng 100 (phần dư dồn vào phần tử lớn nhất).
  const raw = v.map((x) => Math.max(0, x) * 100);
  const rounded = raw.map((x) => Math.round(x));
  const diff = 100 - rounded.reduce((s, x) => s + x, 0);
  const iMax = raw.indexOf(Math.max(...raw));
  rounded[iMax] += diff;
  return Object.fromEntries(ASSET_KEYS.map((k, i) => [k, rounded[i]])) as Weights;
}
