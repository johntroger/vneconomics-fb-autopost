/** Toán của Phòng Thí nghiệm Tokenomics. Hàm thuần, không đụng DOM; tests/tokenomics_lab.test.mjs kiểm. */

export const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

/* ─────────────── Bản thiết kế token ─────────────── */

export type GroupId = 'team' | 'seed' | 'priv' | 'public' | 'community' | 'treasury';
export const GROUP_IDS: GroupId[] = ['team', 'seed', 'priv', 'public', 'community', 'treasury'];
export const INSIDERS: GroupId[] = ['team', 'seed', 'priv'];

export interface Vesting {
  /** % mở ngay lúc phát hành. */
  tge: number;
  /** Số tháng khóa hoàn toàn. */
  cliff: number;
  /** Số tháng mở dần sau khi hết khóa. */
  vest: number;
  /** true: phần tích lũy trong thời gian khóa mở một lần khi hết khóa (kiểu ARB). */
  accrue: boolean;
}
export interface Design {
  supply: number;
  /** Giá lúc phát hành, USD. */
  price: number;
  seedPrice: number;
  privPrice: number;
  pct: Record<GroupId, number>;
  vesting: Record<GroupId, Vesting>;
}

const v = (tge: number, cliff: number, vest: number, accrue = false): Vesting => ({ tge, cliff, vest, accrue });

export const DEFAULT_DESIGN: Design = {
  supply: 1e9,
  price: 0.1,
  seedPrice: 0.01,
  privPrice: 0.04,
  pct: { team: 18, seed: 8, priv: 12, public: 5, community: 37, treasury: 20 },
  vesting: { team: v(0, 12, 36, true), seed: v(0, 12, 24, true), priv: v(5, 6, 18), public: v(100, 0, 0), community: v(10, 0, 48), treasury: v(0, 0, 60) },
};
export type PresetId = 'balanced' | 'loose' | 'cliff' | 'strict';
export const VESTING_PRESETS: Record<PresetId, Record<GroupId, Vesting>> = {
  balanced: DEFAULT_DESIGN.vesting,
  loose: { team: v(20, 0, 12), seed: v(25, 0, 6), priv: v(30, 0, 6), public: v(100, 0, 0), community: v(25, 0, 24), treasury: v(10, 0, 36) },
  cliff: { team: v(0, 12, 0), seed: v(0, 12, 0), priv: v(0, 12, 0), public: v(100, 0, 0), community: v(10, 0, 48), treasury: v(0, 0, 60) },
  strict: { team: v(0, 12, 48), seed: v(0, 12, 36), priv: v(0, 12, 30), public: v(100, 0, 0), community: v(15, 0, 60), treasury: v(0, 0, 60) },
};

/** Đổi tỷ lệ một nhóm, các nhóm khác co giãn theo tỷ lệ hiện có để tổng luôn bằng 100. */
export function setShare(pct: Record<GroupId, number>, id: GroupId, value: number): Record<GroupId, number> {
  const next = clamp(value, 0, 100);
  const others = GROUP_IDS.filter((g) => g !== id);
  const sum = others.reduce((s, g) => s + pct[g], 0);
  const out = { ...pct, [id]: next };
  for (const g of others) out[g] = sum > 1e-9 ? (pct[g] / sum) * (100 - next) : (100 - next) / others.length;
  return out;
}

export const insiderPct = (d: Pick<Design, 'pct'>): number => INSIDERS.reduce((s, g) => s + d.pct[g], 0);

export interface RoundRow { id: 'seed' | 'priv' | 'public'; price: number; tokens: number; raised: number; fdv: number; multiple: number; breakEvenDrop: number }
/** Mỗi vòng trả bao nhiêu, lời mấy lần lúc phát hành, giá phải rơi bao nhiêu thì vòng đó mới hòa vốn. */
export function rounds(d: Design): RoundRow[] {
  return ([['seed', d.seedPrice], ['priv', d.privPrice], ['public', d.price]] as const).map(([id, price]) => {
    const tokens = (d.supply * d.pct[id]) / 100;
    return { id, price, tokens, raised: tokens * price, fdv: d.supply * price, multiple: price > 0 ? d.price / price : Infinity, breakEvenDrop: clamp(1 - price / d.price, 0, 1) };
  });
}

/* ─────────────── Lịch mở khóa ─────────────── */

/** Phần đã mở (0..1) của một nhóm ở tháng t. */
export function unlockedShare(x: Vesting, t: number): number {
  const tge = clamp(x.tge, 0, 100) / 100;
  if (t < 0) return 0;
  if (t < x.cliff) return tge;
  const len = x.accrue ? x.cliff + x.vest : x.vest;
  const run = x.accrue ? t : t - x.cliff;
  return tge + (1 - tge) * (len <= 0 ? 1 : clamp(run / len, 0, 1));
}

export interface UnlockRow { t: number; by: Record<GroupId, number>; circ: number; newTokens: number; newPct: number; insiderShare: number }
export function unlockTable(d: Pick<Design, 'supply' | 'pct' | 'vesting'>, months: number): UnlockRow[] {
  const rows: UnlockRow[] = [];
  for (let t = 0; t <= months; t++) {
    const by = {} as Record<GroupId, number>;
    let circ = 0;
    for (const g of GROUP_IDS) {
      by[g] = ((d.supply * d.pct[g]) / 100) * unlockedShare(d.vesting[g], t);
      circ += by[g];
    }
    const prev = rows[t - 1]?.circ ?? 0;
    const newTokens = t ? Math.max(0, circ - prev) : 0;
    const inside = INSIDERS.reduce((s, g) => s + by[g], 0);
    rows.push({ t, by, circ, newTokens, newPct: prev > 0 ? newTokens / prev : 0, insiderShare: circ > 0 ? inside / circ : 0 });
  }
  return rows;
}
export const biggestUnlock = (rows: UnlockRow[]): UnlockRow => rows.slice(1).reduce((m, r) => (r.newPct > m.newPct ? r : m), rows[1] ?? rows[0]);

/** ARB: 44,47% cho đội ngũ và nhà đầu tư, khóa 12 tháng rồi mở hàng tháng tới tháng 48. */
export const ARB_DESIGN: Pick<Design, 'supply' | 'pct' | 'vesting'> = {
  supply: 10e9,
  pct: { team: 26.94, seed: 0, priv: 17.53, public: 0, community: 12.75, treasury: 42.78 },
  vesting: { team: v(0, 12, 36, true), seed: v(0, 12, 36, true), priv: v(0, 12, 36, true), public: v(100, 0, 0), community: v(100, 0, 0), treasury: v(0, 999, 0) },
};

/* ─────────────── Vốn hóa và FDV ─────────────── */

export interface FloatRow { t: number; circ: number; flat: number; grow: number; capNeeded: number }
/** Giá nếu vốn hóa đứng yên, giá nếu vốn hóa tăng g% mỗi tháng, và vốn hóa cần có để giữ giá phát hành. */
export function floatPath(rows: UnlockRow[], price: number, growthPct: number): FloatRow[] {
  const cap0 = rows[0].circ * price;
  return rows.map((r) => ({ t: r.t, circ: r.circ, flat: r.circ > 0 ? cap0 / r.circ : 0, grow: r.circ > 0 ? (cap0 * (1 + growthPct / 100) ** r.t) / r.circ : 0, capNeeded: r.circ * price }));
}
/** % tăng vốn hóa mỗi tháng để giá không giảm sau n tháng. */
export const holdGrowth = (rows: UnlockRow[], n: number): number => (rows[0].circ > 0 && n > 0 ? ((rows[n].circ / rows[0].circ) ** (1 / n) - 1) * 100 : Infinity);

/* ─────────────── Phát thải và lạm phát ─────────────── */

export type EmissionKind = 'percent' | 'halving' | 'apr';
export interface EmissionInput {
  kind: EmissionKind;
  /** percent: % nguồn cung mỗi năm · halving: % nguồn cung ban đầu năm đầu · apr: lãi trả cho người stake. */
  rate: number;
  /** % giảm mỗi năm (percent, apr). */
  decay: number;
  /** % nguồn cung bị đốt mỗi năm. */
  burn: number;
  /** % nguồn cung đang stake. */
  staked: number;
  years: number;
}
export interface EmissionRow { year: number; supply: number; netPct: number; apr: number; stakerShare: number; holderShare: number }
/** Bước theo tháng. stakerShare/holderShare: phần mạng lưới của người giữ, so với lúc đầu (1 = giữ nguyên). */
export function emissionPath(x: EmissionInput): EmissionRow[] {
  const s = clamp(x.staked, 1, 100) / 100;
  let supply = 1;
  let staker = 1;
  const rows: EmissionRow[] = [];
  const annual = (y: number, ratio: number) => {
    if (x.kind === 'halving') return x.rate / 100 / 2 ** Math.floor(y / 4) / supply;
    const r = (x.rate / 100) * (1 - x.decay / 100) ** Math.floor(y);
    return x.kind === 'apr' ? r * ratio : r;
  };
  for (let m = 0; m <= x.years * 12; m++) {
    const y = m / 12;
    // Phần thưởng được stake tiếp nên tỷ lệ stake lớn dần, người không stake đứng yên
    const ratio = Math.min(1, (s * staker) / supply);
    const e = annual(y, ratio);
    if (m % 12 === 0) rows.push({ year: y, supply, netPct: (e - x.burn / 100) * 100, apr: (e / ratio) * 100, stakerShare: staker / supply, holderShare: 1 / supply });
    staker += (e * supply) / s / 12;
    supply = Math.max(0.01, supply * (1 + (e - x.burn / 100) / 12));
  }
  return rows;
}
/** Lãi thực của người stake trong năm: phần tăng thêm trong tổng cung. */
export const realYield = (apr: number, net: number): number => ((1 + apr / 100) / (1 + net / 100) - 1) * 100;
/** Hyperliquid: lãi stake tỷ lệ nghịch căn bậc hai lượng stake, khoảng 2,37% khi stake 400 triệu HYPE. */
export const hypeApr = (stakedMillion: number): number => 2.37 * Math.sqrt(400 / Math.max(1, stakedMillion));

/* ─────────────── Áp lực bán ─────────────── */

export interface SellInput {
  /** Giá trị đợt mở khóa, USD. */
  value: number;
  /** % người nhận đem bán. */
  sellPct: number;
  /** Khối lượng giao dịch trung bình ngày, USD. */
  volume: number;
  /** Biến động ngày, %. */
  sigma: number;
  /** Ngày bắt đầu bán so với ngày mở khóa (âm: phòng hộ trước). */
  start: number;
  /** Số ngày bán rải. */
  days: number;
}
export const SELL_FROM = -30;
export const SELL_TO = 60;
/** Hệ số phần tác động giữ lại lâu dài (tuyến tính theo khối lượng). */
export const PERMANENT = 0.1;
const FADE = 0.75;
export interface SellRow { day: number; price: number; sold: number; share: number }
/**
 * Tác động tạm thời theo quy tắc căn bậc hai: σ·√(lượng bán/khối lượng ngày), phai dần mỗi ngày;
 * tác động lâu dài tuyến tính nên rải lệnh không làm nó nhỏ đi. Giá lúc đầu quy về 100.
 */
export function sellPressure(x: SellInput) {
  const total = (x.value * x.sellPct) / 100;
  const days = Math.max(1, Math.round(x.days));
  const each = total / days;
  const sig = x.sigma / 100;
  let perm = 0;
  let temp = 0;
  let got = 0;
  const rows: SellRow[] = [];
  for (let day = SELL_FROM; day <= SELL_TO; day++) {
    const on = day >= x.start && day < x.start + days;
    const q = on ? each / Math.max(1, x.volume) : 0;
    perm += PERMANENT * sig * q;
    temp = Math.max(temp * FADE, sig * Math.sqrt(q));
    const price = 100 * Math.exp(-(perm + temp));
    if (on) got += (each * price) / 100;
    rows.push({ day, price, sold: on ? each : 0, share: q });
  }
  const low = rows.reduce((m, r) => (r.price < m.price ? r : m), rows[0]);
  return { rows, total, low, drop: 1 - low.price / 100, end: 1 - rows[rows.length - 1].price / 100, slippage: total > 0 ? 1 - got / total : 0, share: each / Math.max(1, x.volume), daysOfVolume: total / Math.max(1, x.volume) };
}

/* ─────────────── Doanh thu, mua lại, đốt ─────────────── */

export interface ValueInput {
  price: number;
  circ: number;
  /** Phí thu mỗi tháng, USD. */
  fees: number;
  /** % phí dành cho người giữ token. */
  sharePct: number;
  /** Token mở khóa và thưởng mới mỗi tháng. */
  newTokens: number;
  /** % token mới bị đem bán. */
  sellPct: number;
}
export function valueCapture(x: ValueInput) {
  const back = (x.fees * x.sharePct) / 100;
  const sell = (x.newTokens * x.price * x.sellPct) / 100;
  const cap = x.price * x.circ;
  const annual = back * 12;
  const burnTokens = x.price > 0 ? back / x.price : 0;
  return {
    back,
    sell,
    cap,
    coverage: sell > 0 ? back / sell : Infinity,
    feesNeeded: x.sharePct > 0 ? sell / (x.sharePct / 100) : Infinity,
    payback: annual > 0 ? cap / annual : Infinity,
    yieldPct: cap > 0 ? (annual / cap) * 100 : 0,
    burnTokens,
    netTokens: x.newTokens - burnTokens,
  };
}
/** Lượng lưu hành theo tháng khi giá giữ nguyên: không mua lại và có mua lại rồi đốt. */
export function supplyPath(x: ValueInput, months: number) {
  const r = valueCapture(x);
  return Array.from({ length: months + 1 }, (_, t) => ({ t, none: x.circ + x.newTokens * t, burn: Math.max(0, x.circ + r.netTokens * t) }));
}

/* ─────────────── Vòi và cống xả ─────────────── */

export interface FaucetInput {
  /** Token thưởng mỗi người chơi mỗi ngày. */
  mint: number;
  /** Token người chơi cũ tiêu mỗi ngày. */
  sink: number;
  /** Token một người mới phải mua để vào. */
  entry: number;
  /** % người chơi vì vui, không vì tiền. */
  fun: number;
  /** Tháng giảm phát thải (0 là không). */
  cutMonth: number;
  /** % giảm phát thải. */
  cutPct: number;
  months: number;
}
export const FAUCET_DEFAULT: FaucetInput = { mint: 100, sink: 15, entry: 6000, fun: 10, cutMonth: 0, cutPct: 56, months: 24 };
export const FAUCET_START_PRICE = 0.05;
/** Thu nhập tháng (USD) khiến một người chơi vì tiền thấy đáng công. */
export const FAUCET_WAGE = 60;
const FAUCET_CAP = 3e6;
export interface FaucetRow { t: number; users: number; earners: number; price: number; minted: number; burned: number; supply: number; income: number }
export function faucetSink(x: FaucetInput): FaucetRow[] {
  // Hai nhóm: chơi vì tiền (vào ra theo thu nhập) và chơi vì vui (ổn định, tiêu gấp đôi)
  let funUsers = 100e3 * (clamp(x.fun, 0, 100) / 100);
  let earners = 100e3 - funUsers;
  let price = FAUCET_START_PRICE;
  let supply = 2e9;
  const rows: FaucetRow[] = [{ t: 0, users: 100e3, earners, price, minted: 0, burned: 0, supply, income: Math.max(0, x.mint - x.sink) * 30 * price }];
  for (let t = 1; t <= x.months; t++) {
    const mint = x.cutMonth > 0 && t >= x.cutMonth ? x.mint * (1 - x.cutPct / 100) : x.mint;
    const income = Math.max(0, mint - x.sink) * 30 * price;
    const pull = clamp(income / FAUCET_WAGE, 0, 1.6);
    const users = earners + funUsers;
    const room = Math.max(0, 1 - users / FAUCET_CAP);
    const joinEarn = earners * room * 0.4 * pull;
    const joinFun = funUsers * room * 0.07;
    const minted = users * mint * 30;
    const wanted = (earners + 2 * funUsers) * x.sink * 30 + (joinEarn + joinFun) * x.entry;
    const burned = Math.min(supply + minted, wanted);
    // Bên bán áp đảo thì giá giảm, tối đa khoảng 40% một tháng
    price *= Math.exp((0.5 * (wanted - minted)) / Math.max(1, wanted + minted));
    supply += minted - burned;
    earners = Math.max(0, earners + joinEarn - earners * (0.06 + 0.4 * clamp(1 - pull, 0, 1)));
    funUsers += joinFun - funUsers * 0.05;
    rows.push({ t, users: earners + funUsers, earners, price, minted, burned, supply, income });
  }
  return rows;
}

/* ─────────────── Trò chơi 12 quý ─────────────── */

export type ScenarioId = 'steady' | 'boom' | 'winter';
export type GameEvent = 'calm' | 'bull' | 'bear' | 'rival' | 'listing' | 'exploit' | 'rule';
export const GAME_QUARTERS = 12;
interface Beat { e: GameEvent; m: number }
const beat = (e: GameEvent, m: number): Beat => ({ e, m });
export const SCENARIOS: Record<ScenarioId, Beat[]> = {
  steady: [beat('calm', 1), beat('calm', 1), beat('listing', 1.05), beat('calm', 1.05), beat('rival', 1), beat('calm', 1), beat('calm', 1.05), beat('rule', 1.05), beat('calm', 1.1), beat('calm', 1.1), beat('rival', 1.05), beat('calm', 1.1)],
  boom: [beat('calm', 1), beat('bull', 1.3), beat('bull', 1.6), beat('listing', 1.8), beat('calm', 1.6), beat('bear', 1.1), beat('bear', 0.8), beat('calm', 0.75), beat('rival', 0.75), beat('calm', 0.85), beat('calm', 0.95), beat('bull', 1.1)],
  winter: [beat('calm', 1), beat('bear', 0.8), beat('bear', 0.6), beat('exploit', 0.55), beat('calm', 0.55), beat('rival', 0.55), beat('calm', 0.6), beat('calm', 0.65), beat('rule', 0.7), beat('calm', 0.8), beat('bull', 1), beat('bull', 1.15)],
};
export interface QuarterPlan {
  /** Thưởng người dùng, % tổng cung một quý. */
  rewards: number;
  /** Chi phát triển sản phẩm, triệu USD một quý. */
  build: number;
  /** % phí dùng để mua lại và đốt. */
  buyback: number;
  /** Bán token từ ngân khố lấy tiền, % tổng cung. */
  raise: number;
  /** Trả thêm token để đội ngũ và nhà đầu tư lùi lịch mở khóa quý này sang quý sau. */
  relock: boolean;
}
export interface QuarterLog { q: number; plan: QuarterPlan; event: GameEvent; market: number; price: number; users: number; fees: number; cash: number; circ: number; sold: number; bought: number; unlocked: number; trust: number }
export interface GameState {
  q: number; price: number; users: number; hired: number; quality: number; cash: number; circ: number; insiderCirc: number;
  rewardsLeft: number; treasuryLeft: number; deferred: number; burned: number; trust: number; broke: boolean; log: QuarterLog[];
}
/** Tiền mặt khởi đầu, triệu USD. */
export const GAME_CASH = 12;
const FIXED = 0.9;
const ARPU = 9;
/** Ván nào cũng quy về 1 tỷ token giá 0,1 USD để điểm so được với nhau; phân bổ và lịch mở khóa lấy từ bản thiết kế. */
const M_TOK = 1000;

export function gameStart(d: Design): GameState {
  const row = unlockTable({ ...d, supply: M_TOK }, 0)[0];
  // Tối thiểu 3% tổng cung lưu hành để có thị trường
  const circ = Math.max(30, row.circ);
  return { q: 0, price: 0.1, users: 60, hired: 0, quality: 1, cash: GAME_CASH, circ, insiderCirc: circ * row.insiderShare, rewardsLeft: M_TOK * (d.pct.community / 100) - row.by.community, treasuryLeft: M_TOK * (d.pct.treasury / 100) - row.by.treasury, deferred: 0, burned: 0, trust: 0.6, broke: false, log: [] };
}
/** Token của người trong cuộc và nhà đầu tư đại chúng mở trong quý q (0 dựa trên 3 tháng đầu). */
export function quarterUnlock(d: Design, q: number): { inside: number; outside: number } {
  const x = { ...d, supply: M_TOK };
  const a = unlockTable(x, (q + 1) * 3);
  const now = a[(q + 1) * 3].by;
  const was = a[q * 3].by;
  return { inside: INSIDERS.reduce((s, g) => s + now[g] - was[g], 0), outside: now.public - was.public };
}
export function gameStep(s: GameState, plan: QuarterPlan, d: Design, id: ScenarioId): GameState {
  if (s.broke || s.q >= GAME_QUARTERS) return s;
  const { e, m } = SCENARIOS[id][s.q];
  const un = quarterUnlock(d, s.q);
  let inside = un.inside + s.deferred;
  let deferred = 0;
  let bonus = 0;
  let trust = s.trust;
  if (plan.relock && inside > 0) {
    // Khoảng 70% đồng ý lùi, đổi lấy thêm 5% token trích từ ngân khố
    deferred = inside * 0.7;
    bonus = Math.min(s.treasuryLeft, deferred * 0.05);
    inside -= deferred;
    trust += 0.02;
  }
  const rewards = Math.min(s.rewardsLeft, (M_TOK * clamp(plan.rewards, 0, 4)) / 100);
  const raise = Math.min(s.treasuryLeft - bonus, (M_TOK * clamp(plan.raise, 0, 3)) / 100);
  const build = Math.min(clamp(plan.build, 0, 4), Math.max(0, s.cash - FIXED + raise * s.price * 0.8));

  // Sản phẩm: xuống cấp nếu bỏ mặc, đầu tư có hiệu quả giảm dần
  const quality = clamp(s.quality * 0.93 + 0.16 * Math.sqrt(build), 0.3, 2.5);
  const rewardUsd = rewards * s.price;
  // Người dùng do thưởng kéo tới: rẻ dần kém hiệu quả, phần lớn rời đi khi thưởng dừng
  const hired = s.hired * 0.35 + 20 * Math.sqrt(rewardUsd) * m;
  const organicBase = s.users - s.hired;
  const stay = 0.8 + 0.1 * quality;
  const rival = e === 'rival' ? 0.92 : 1;
  const hack = e === 'exploit' ? 0.8 : 1;
  const organic = Math.max(5, (organicBase * stay * (0.98 + 0.06 * m * quality) + 0.05 * hired * quality + 3 * m) * rival * hack);
  const users = organic + hired;
  const fees = (users * ARPU * m * (0.6 + 0.4 * quality)) / 1000;
  const bought = (fees * clamp(plan.buyback, 0, 100)) / 100;

  // Bán ra: người trong cuộc giá vốn thấp, người nhận thưởng bán phần lớn
  const insideSell = clamp(0.35 + 0.4 * (1 - trust) + (s.price > 0.2 ? 0.1 : 0), 0, 0.9);
  const sold = inside * insideSell + un.outside * 0.4 + rewards * 0.65 + raise;
  const soldUsd = sold * s.price;
  const cap = s.circ * s.price;
  const depth = Math.max(0.5, cap * 0.35);
  const fair = (fees * 4 * (10 + 14 * trust) * m) / (s.circ + inside + un.outside + rewards + bonus + raise);
  const flow = clamp((bought - soldUsd) / depth, -1.2, 0.8);
  const price = clamp(s.price * Math.exp(0.3 * Math.log(Math.max(1e-4, fair) / s.price) + 0.45 * flow), 0.0005, 50);

  const burnt = Math.min(s.circ * 0.2, bought / price);
  const circ = s.circ + inside + un.outside + rewards + bonus + raise - burnt;
  const dilution = (inside + un.outside + rewards + raise + bonus) / s.circ;
  trust = clamp(trust + (bought > soldUsd * 0.5 ? 0.04 : -0.02) + (build >= 1 ? 0.02 : -0.03) - 0.3 * Math.max(0, dilution - 0.2) - 0.02 * Math.max(0, plan.rewards - 1.5) - (plan.raise > 1 ? 0.04 : 0) - (e === 'exploit' ? 0.12 : 0), 0.05, 1);
  const cash = s.cash - FIXED - build + (fees - bought) + raise * price * 0.9 - (e === 'rule' ? 0.4 : 0);
  const insiderCirc = Math.max(0, s.insiderCirc + inside * (1 - insideSell) + bonus - s.insiderCirc * 0.06);
  const log: QuarterLog = { q: s.q + 1, plan, event: e, market: m, price, users, fees, cash, circ, sold: soldUsd, bought, unlocked: inside + un.outside + rewards + raise + bonus, trust };
  return { q: s.q + 1, price, users, hired, quality, cash, circ, insiderCirc, rewardsLeft: s.rewardsLeft - rewards, treasuryLeft: s.treasuryLeft - raise - bonus, deferred, burned: s.burned + burnt, trust, broke: cash < 0, log: [...s.log, log] };
}
export interface GameScore { score: number; product: number; holders: number; runway: number; spread: number; real: number; insider: number }
export function gameScore(s: GameState): GameScore {
  const last = s.log[s.log.length - 1];
  const real = s.users > 0 ? 1 - s.hired / s.users : 0;
  const insider = s.circ > 0 ? s.insiderCirc / s.circ : 0;
  const product = 35 * clamp(((s.users - s.hired) / 60 - 0.4) / 6, 0, 1);
  const holders = 35 * clamp((Math.log(s.price / 0.1) + 1.6) / 4, 0, 1);
  const burnRate = last ? Math.max(0.2, FIXED + last.plan.build - (last.fees - last.bought)) : 1;
  const runway = 15 * clamp(s.cash / burnRate / 6, 0, 1);
  const spread = 15 * clamp(1 - insider / 0.5, 0, 1);
  const raw = product + holders + runway + spread;
  return { score: s.broke ? Math.min(25, raw * (s.q / GAME_QUARTERS) * 0.5) : raw, product, holders, runway, spread, real, insider };
}
export type BotId = 'printer' | 'miser' | 'builder';
export const BOTS: Record<BotId, (s: GameState) => QuarterPlan> = {
  printer: () => ({ rewards: 3, build: 0.5, buyback: 0, raise: 0, relock: false }),
  miser: () => ({ rewards: 0, build: 0.5, buyback: 100, raise: 0, relock: false }),
  builder: (s) => {
    const cold = (s.log[s.log.length - 1]?.market ?? 1) < 0.85;
    return { rewards: s.q < 6 ? 0.8 : 0.4, build: cold ? 1 : s.cash > 7 ? 2.4 : 1.4, buyback: s.q < 4 || s.cash < 5 ? 0 : 40, raise: s.cash < (cold ? 6 : 3) ? 1 : 0, relock: s.q >= 3 && s.q <= 6 };
  },
};
export function playGame(bot: BotId, d: Design, id: ScenarioId): GameState {
  let s = gameStart(d);
  while (!s.broke && s.q < GAME_QUARTERS) s = gameStep(s, BOTS[bot](s), d, id);
  return s;
}
