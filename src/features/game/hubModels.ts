/**
 * Toán thuần của Trung tâm Learn & Earn (/learn-and-earn/): ngày theo giờ Việt Nam, chuỗi học có thẻ giữ chuỗi,
 * sản lượng tài sản số tích lũy theo thời gian, danh mục đầu tư giả lập có phí và chênh lệch giá mua/bán.
 * Không đụng localStorage hay mạng, để tests/learn_earn_hub.test.mjs kiểm trực tiếp.
 */

const DAY_MS = 86_400_000;
const VN_OFFSET_MS = 7 * 3_600_000;

/* ─────────────── Ngày theo giờ Việt Nam (UTC+7, không đổi giờ mùa hè) ─────────────── */

export function vnDayKey(ms = Date.now()): string {
  return new Date(ms + VN_OFFSET_MS).toISOString().slice(0, 10);
}

export function addDays(day: string, n: number): string {
  return new Date(Date.parse(`${day}T00:00:00Z`) + n * DAY_MS).toISOString().slice(0, 10);
}

export function dayDiff(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY_MS);
}

/** Thứ Hai của tuần chứa ngày này: khóa của mục tiêu tuần. */
export function weekStart(day: string): string {
  const dow = (new Date(`${day}T00:00:00Z`).getUTCDay() + 6) % 7;
  return addDays(day, -dow);
}

/* ─────────────── Chuỗi học ─────────────── */

export const FREEZE_EVERY = 7;
export const MAX_FREEZES = 2;

export interface StreakState {
  current: number;
  longest: number;
  /** Thẻ giữ chuỗi còn lại (đã trừ các ngày vừa lỡ). */
  freezes: number;
  /** Những ngày lỡ đã được thẻ che. */
  frozenDays: string[];
  checkedToday: boolean;
}

/**
 * Tính lại chuỗi từ danh sách ngày điểm danh. Mỗi 7 ngày liên tiếp được 1 thẻ giữ chuỗi (giữ tối đa 2);
 * lỡ một ngày thì tự dùng một thẻ, hết thẻ thì chuỗi về 0. api/game.php dùng đúng luật này.
 */
export function computeStreak(dates: string[], today: string): StreakState {
  const days = [...new Set(dates)].filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d) && d <= today).sort();
  let current = 0;
  let longest = 0;
  let freezes = 0;
  const frozenDays: string[] = [];
  const cover = (after: string, gap: number): boolean => {
    if (gap > freezes) return false;
    freezes -= gap;
    for (let i = 1; i <= gap; i++) frozenDays.push(addDays(after, i));
    return true;
  };
  let prev = '';
  for (const d of days) {
    const gap = prev ? dayDiff(prev, d) - 1 : 0;
    if (gap > 0 && !cover(prev, gap)) {
      current = 0;
      freezes = 0;
    }
    current += 1;
    if (current % FREEZE_EVERY === 0) freezes = Math.min(MAX_FREEZES, freezes + 1);
    longest = Math.max(longest, current);
    prev = d;
  }
  if (prev) {
    const missed = dayDiff(prev, today) - 1;
    if (missed > 0 && !cover(prev, missed)) {
      current = 0;
      freezes = 0;
    }
  }
  return { current, longest, freezes, frozenDays, checkedToday: prev === today };
}

/* ─────────────── Vận hành tài sản số ─────────────── */

/** Hiệu suất không tụt dưới mức này dù bỏ mặc bao lâu. */
export const MIN_EFFICIENCY = 15;
/** Trần thu hoạch mỗi ngày của cả nhà máy; api/game.php áp cùng con số. */
export const HARVEST_DAILY_CAP = 60;
export const UPGRADE_COST_PER_LEVEL = 25;
export const MAX_ASSET_LEVEL = 5;

/** % hiệu suất mất đi mỗi giờ. */
export const DECAY_PER_HOUR: Record<string, number> = {
  validator_node: 3.2,
  ai_gpu_cluster: 5,
  digital_store: 3.2,
  green_bond: 1.5,
};
export const decayOf = (kind: string): number => DECAY_PER_HOUR[kind] ?? 3.2;

export function efficiencyAfter(eff: number, decay: number, hours: number): number {
  return Math.max(Math.min(eff, MIN_EFFICIENCY), eff - decay * Math.max(0, hours));
}

/** Tích phân hiệu suất (đơn vị: % × giờ) khi hiệu suất giảm đều rồi chạm sàn. */
export function efficiencyHours(eff: number, decay: number, hours: number): number {
  const h = Math.max(0, hours);
  const floor = Math.min(eff, MIN_EFFICIENCY);
  const tFloor = decay > 0 ? (eff - floor) / decay : Infinity;
  if (h <= tFloor) return eff * h - (decay * h * h) / 2;
  return eff * tFloor - (decay * tFloor * tFloor) / 2 + floor * (h - tFloor);
}

/** VNE sinh ra trong `hours` giờ. dailyYield là sản lượng một ngày ở hiệu suất 100%. */
export function accruedYield(dailyYield: number, eff: number, decay: number, hours: number): number {
  return (dailyYield / 24) * (efficiencyHours(eff, decay, hours) / 100);
}

/** Sản lượng bình quân mỗi ngày nếu cứ `everyHours` giờ lại bảo trì một lần. */
export function dailyOutput(dailyYield: number, decay: number, everyHours: number): number {
  return accruedYield(dailyYield, 100, decay, everyHours) * (24 / everyHours);
}

export function paybackDays(cost: number, outputPerDay: number): number {
  return outputPerDay > 0 ? cost / outputPerDay : Infinity;
}

/* ─────────────── Danh mục đầu tư giả lập ─────────────── */

export type PaperSymbol = 'SJC' | 'BTC' | 'ADA' | 'VNINDEX';
export const PAPER_SYMBOLS: PaperSymbol[] = ['SJC', 'VNINDEX', 'BTC', 'ADA'];
export const PAPER_START_CASH = 100_000_000;

/** Phí tính theo % giá trị lệnh. Vàng không có phí nhưng bán ra theo giá mua vào của tiệm. */
export const PAPER_FEES: Record<PaperSymbol, { buyPct: number; sellPct: number }> = {
  SJC: { buyPct: 0, sellPct: 0 },
  BTC: { buyPct: 0.1, sellPct: 0.1 },
  ADA: { buyPct: 0.1, sellPct: 0.1 },
  VNINDEX: { buyPct: 0.15, sellPct: 0.25 },
};

export interface PaperQuote {
  /** Giá phải trả khi mua. */
  ask: number;
  /** Giá nhận được khi bán. */
  bid: number;
}

export interface PaperHolding {
  symbol: PaperSymbol;
  units: number;
  entryPriceVnd: number;
}

export function quoteBuy(symbol: PaperSymbol, amountVnd: number, q: PaperQuote): { units: number; feeVnd: number } {
  const feeVnd = Math.round((amountVnd * PAPER_FEES[symbol].buyPct) / 100);
  return { units: Number(((amountVnd - feeVnd) / q.ask).toFixed(8)), feeVnd };
}

export function quoteSell(symbol: PaperSymbol, units: number, q: PaperQuote): { proceedsVnd: number; feeVnd: number } {
  const gross = units * q.bid;
  const feeVnd = Math.round((gross * PAPER_FEES[symbol].sellPct) / 100);
  return { proceedsVnd: Math.round(gross - feeVnd), feeVnd };
}

export interface PortfolioRow extends PaperHolding {
  valueVnd: number;
  costVnd: number;
  pnlVnd: number;
  pnlPct: number;
  weight: number;
}

export interface PortfolioView {
  rows: PortfolioRow[];
  cashVnd: number;
  totalVnd: number;
  returnPct: number;
  cashWeight: number;
  /** Chỉ số tập trung Herfindahl trên toàn danh mục kể cả tiền mặt: 1 là dồn hết vào một chỗ. */
  hhi: number;
}

/** Định giá theo số tiền thật sự nhận được nếu bán ngay (giá mua vào, trừ phí). */
export function valuePortfolio(cashVnd: number, holdings: PaperHolding[], quotes: Record<PaperSymbol, PaperQuote>): PortfolioView {
  const raw = holdings.filter((h) => h.units > 0).map((h) => {
    const valueVnd = quoteSell(h.symbol, h.units, quotes[h.symbol]).proceedsVnd;
    const costVnd = h.units * h.entryPriceVnd;
    return { ...h, valueVnd, costVnd, pnlVnd: valueVnd - costVnd, pnlPct: costVnd > 0 ? ((valueVnd - costVnd) / costVnd) * 100 : 0 };
  });
  const totalVnd = cashVnd + raw.reduce((s, r) => s + r.valueVnd, 0);
  const share = (v: number) => (totalVnd > 0 ? v / totalVnd : 0);
  const rows = raw.map((r) => ({ ...r, weight: share(r.valueVnd) }));
  const cashWeight = share(cashVnd);
  return {
    rows,
    cashVnd,
    totalVnd,
    returnPct: ((totalVnd - PAPER_START_CASH) / PAPER_START_CASH) * 100,
    cashWeight,
    hhi: rows.reduce((s, r) => s + r.weight * r.weight, cashWeight * cashWeight),
  };
}

/** Giá trị nếu gửi tiết kiệm số vốn ban đầu, lãi kép theo ngày. */
export function depositValue(principal: number, annualPct: number, days: number): number {
  return principal * Math.pow(1 + annualPct / 100, Math.max(0, days) / 365);
}
