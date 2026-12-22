/**
 * Mô hình kinh tế nền tảng (thuần toán, không phụ thuộc giao diện) cho /mo-phong/kinh-te-nen-tang/.
 * Tài liệu: Rohlfs (1974), Katz & Shapiro (1985), Rochet & Tirole (2003), Armstrong (2006),
 * Castillo, Knoepfle & Weyl (2017) về "wild goose chase". Tham số là minh họa, không ước lượng từ doanh nghiệp nào.
 */
export const clamp = (v: number, lo = 0, hi = 1): number => Math.min(hi, Math.max(lo, v));
const logistic = (z: number): number => 1 / (1 + Math.exp(-z));

/* ─────────────── 1. Hiệu ứng mạng lưới một phía và khối lượng tới hạn ─────────────── */

export interface NetworkParams {
  /** Giá trị khi dùng một mình (nghìn đồng/tháng). */
  standalone: number;
  /** Giá trị mạng lưới với người coi trọng nó nhất khi mọi người cùng dùng. */
  network: number;
  /** Giá thuê bao (nghìn đồng/tháng). */
  price: number;
}

/** Tỷ lệ người muốn dùng khi họ kỳ vọng tỷ lệ dùng là n. Người dùng khác nhau ở θ ~ U[0,1]. */
export function adoptionDemand(n: number, p: NetworkParams): number {
  const gap = p.price - p.standalone;
  if (gap <= 0) return 1;
  if (n <= 0 || p.network <= 0) return 0;
  return clamp(1 - gap / (p.network * n));
}

/** Các điểm cân bằng kỳ vọng tự hoàn thành. critical là ngưỡng không ổn định, high là cân bằng cao. */
export function networkEquilibria(p: NetworkParams): { critical: number | null; high: number | null; maxPrice: number } {
  const gap = p.price - p.standalone;
  const maxPrice = p.standalone + p.network / 4;
  if (gap <= 0) return { critical: 0, high: 1, maxPrice };
  const disc = 1 - (4 * gap) / p.network;
  if (p.network <= 0 || disc < 0) return { critical: null, high: null, maxPrice };
  const r = Math.sqrt(disc);
  return { critical: (1 - r) / 2, high: (1 + r) / 2, maxPrice };
}

export function adoptionPath(p: NetworkParams, seed: number, months: number, speed = 0.3): number[] {
  const out = [clamp(seed)];
  for (let i = 0; i < months; i++) {
    const n = out[out.length - 1];
    out.push(clamp(n + speed * (adoptionDemand(n, p) - n)));
  }
  return out;
}

/* ─────────────── 2. Định giá hai phía (Armstrong 2006, độc quyền, cầu tuyến tính) ─────────────── */

export interface SideParams {
  /** Mức sẵn lòng trả cao nhất khi chưa có phía bên kia. */
  v: number;
  /** Độ phân tán mức sẵn lòng trả: càng nhỏ thì phía này càng nhạy giá. */
  s: number;
  /** Lợi ích nhận được khi phía bên kia tham gia đủ 100%. */
  a: number;
  /** Chi phí phục vụ một người. */
  f: number;
}

export interface TwoSidedOutcome {
  n1: number;
  n2: number;
  p1: number;
  p2: number;
  profit: number;
  surplus1: number;
  surplus2: number;
  welfare: number;
}

function outcome(A: SideParams, B: SideParams, n1: number, n2: number, p1: number, p2: number): TwoSidedOutcome {
  const profit = (p1 - A.f) * n1 + (p2 - B.f) * n2;
  // Thặng dư = tổng lợi ích của người tham gia trừ giá; phần (dư) xuất hiện khi thị trường đã phủ 100%.
  const surplus1 = n1 * (A.v + A.a * n2 - p1) - (A.s * n1 * n1) / 2;
  const surplus2 = n2 * (B.v + B.a * n1 - p2) - (B.s * n2 * n2) / 2;
  return { n1, n2, p1, p2, profit, surplus1, surplus2, welfare: profit + surplus1 + surplus2 };
}

/** Lượng tham gia hai phía khi nền tảng đặt giá (p1, p2). Lặp từ kỳ vọng lạc quan hoặc bi quan. */
export function twoSidedAt(A: SideParams, B: SideParams, p1: number, p2: number, start: 'high' | 'low' = 'high'): TwoSidedOutcome {
  let n1 = start === 'high' ? 1 : 0;
  let n2 = n1;
  for (let i = 0; i < 2000; i++) {
    const x1 = clamp((A.v + A.a * n2 - p1) / A.s);
    const x2 = clamp((B.v + B.a * x1 - p2) / B.s);
    const d = Math.abs(x1 - n1) + Math.abs(x2 - n2);
    n1 = x1;
    n2 = x2;
    if (d < 1e-12) break;
  }
  return outcome(A, B, n1, n2, p1, p2);
}

/** Leo từng tọa độ trên hộp [0,1]² từ nhiều điểm đầu. k = 2 cho lợi nhuận, k = 1 cho phúc lợi xã hội. */
function climb(A: SideParams, B: SideParams, k: 1 | 2): TwoSidedOutcome {
  const sum = A.a + B.a;
  let best: TwoSidedOutcome | null = null;
  for (const [a0, b0] of [[0, 0], [1, 1], [0, 1], [1, 0], [0.5, 0.5]]) {
    let n1 = a0;
    let n2 = b0;
    for (let i = 0; i < 5000; i++) {
      const x1 = clamp((A.v - A.f + sum * n2) / (k * A.s));
      const x2 = clamp((B.v - B.f + sum * x1) / (k * B.s));
      const d = Math.abs(x1 - n1) + Math.abs(x2 - n2);
      n1 = x1;
      n2 = x2;
      if (d < 1e-13) break;
    }
    const o = outcome(A, B, n1, n2, A.v + A.a * n2 - A.s * n1, B.v + B.a * n1 - B.s * n2);
    const score = (x: TwoSidedOutcome) => (k === 2 ? x.profit : x.welfare);
    if (!best || score(o) > score(best) + 1e-9) best = o;
  }
  return best as TwoSidedOutcome;
}

/** Giá tối đa hóa lợi nhuận: p1 = f1 − α2·n2 + n1/n1′ khi nghiệm nằm trong. */
export const profitMaxPrices = (A: SideParams, B: SideParams): TwoSidedOutcome => climb(A, B, 2);
/** Giá tối đa hóa phúc lợi: p1 = f1 − α2·n2 khi nghiệm nằm trong. */
export const welfareMaxPrices = (A: SideParams, B: SideParams): TwoSidedOutcome => climb(A, B, 1);

/** Nền tảng định giá từng phía như hai thị trường tách rời, quên mất lợi ích tạo cho phía kia. */
export function naivePrices(A: SideParams, B: SideParams): TwoSidedOutcome {
  let n1 = 0.5;
  let n2 = 0.5;
  for (let i = 0; i < 2000; i++) {
    n1 = clamp((A.v - A.f + A.a * n2) / (2 * A.s));
    n2 = clamp((B.v - B.f + B.a * n1) / (2 * B.s));
  }
  return outcome(A, B, n1, n2, A.v + A.a * n2 - A.s * n1, B.v + B.a * n1 - B.s * n2);
}

/* ─────────────── 3. Con gà quả trứng: khởi động từng khu vực ─────────────── */

export interface LaunchPlan {
  /** Vốn khởi động (tỷ đồng). */
  budget: number;
  /** Số quận mở cùng lúc ngay từ đầu (tối đa 12). */
  zones: number;
  /** Số tháng rải vốn. */
  months: number;
  /** Phần vốn cho người mua, 0–1; phần còn lại cho người bán. */
  buyerShare: number;
  /** Phần vốn làm công cụ miễn phí cho người bán, tách ra trước, 0–1. */
  toolShare: number;
}

export interface LaunchResult {
  buyers: number[];
  sellers: number[];
  liveZones: number[];
  cash: number[];
  firstZone: { buyers: number; sellers: number }[];
  tipped: number;
}

export const LAUNCH = {
  zones: 12,
  bMax: 20_000,
  sMax: 1_000,
  cacBuyer: 0.00025,
  cacSeller: 0.004,
  margin: 0.00003,
  zoneCost: 6,
  horizon: 48,
};

const hill = (x: number, half: number): number => (x * x) / (x * x + half * half);

/** Mỗi quận là một thị trường địa phương: người mua chỉ ở lại khi quận mình đủ người bán, và ngược lại. */
export function simulateLaunch(plan: LaunchPlan): LaunchResult {
  const L = LAUNCH;
  const n0 = Math.max(1, Math.min(L.zones, Math.round(plan.zones)));
  interface Zone { b: number; s: number; tool: number; grant: number; left: number }
  const mk = (grant: number, months: number): Zone => ({ b: 0, s: 0, tool: 0, grant: grant / months, left: months });
  const zs: Zone[] = Array.from({ length: n0 }, () => mk(plan.budget / n0, plan.months));
  let pool = 0;
  let unspent = plan.budget;
  const live = () => zs.filter((z) => z.left === 0 && z.b > L.bMax * 0.25).length;
  const res: LaunchResult = { buyers: [0], sellers: [0], liveZones: [0], cash: [plan.budget], firstZone: [{ buyers: 0, sellers: 0 }], tipped: 0 };
  for (let t = 1; t <= L.horizon; t++) {
    for (const z of zs) {
      let addB = 0;
      let addS = 0;
      if (z.left > 0) {
        const toolSpend = z.grant * plan.toolShare;
        const rest = z.grant - toolSpend;
        addB = ((rest * plan.buyerShare) / L.cacBuyer) * (1 - z.b / L.bMax);
        addS = ((rest * (1 - plan.buyerShare)) / L.cacSeller) * (1 - z.s / L.sMax);
        z.tool = Math.min(0.35, z.tool + toolSpend * 0.18);
        z.left -= 1;
        unspent = Math.max(0, unspent - z.grant);
      }
      const wantB = L.bMax * 0.75 * hill(z.s, 300);
      const wantS = L.sMax * Math.min(1, z.tool + 0.75 * hill(z.b, 5_000));
      const b1 = z.b + addB + 0.22 * (wantB - z.b);
      const s1 = z.s + addS + 0.15 * (wantS - z.s);
      z.b = clamp(b1, 0, L.bMax);
      z.s = clamp(s1, 0, L.sMax);
      if (z.left === 0) pool += z.b * L.margin;
    }
    // Quận đã tự chạy sinh lãi để mở quận kế tiếp theo đúng công thức cũ.
    while (zs.length < L.zones && pool >= L.zoneCost) {
      pool -= L.zoneCost;
      unspent += L.zoneCost;
      zs.push(mk(L.zoneCost, Math.min(plan.months, 6)));
    }
    res.buyers.push(zs.reduce((a, z) => a + z.b, 0));
    res.sellers.push(zs.reduce((a, z) => a + z.s, 0));
    res.liveZones.push(live());
    res.cash.push(unspent + pool);
    res.firstZone.push({ buyers: zs[0].b, sellers: zs[0].s });
  }
  res.tipped = live();
  return res;
}

/* ─────────────── 4. Gọi xe: ghép cặp, thời gian chờ, giá động ─────────────── */

export interface RideParams {
  /** Tài xế đang bật app khi hệ số giá = 1. */
  drivers: number;
  /** Số người muốn đi mỗi giờ nếu giá và thời gian chờ đều bằng 0. */
  potential: number;
  /** Cước cơ bản mỗi chuyến (nghìn đồng). */
  fare: number;
  /** Chiết khấu của nền tảng, 0–1. */
  commission: number;
  /** Độ co giãn của số tài xế theo thu nhập khi giá tăng. */
  supplyElasticity: number;
}

export const RIDE = { etaScale: 80, tripMin: 15, waitCost: 1.5, maxValue: 120 };

export interface RideState {
  mult: number;
  drivers: number;
  eta: number;
  trips: number;
  wanted: number;
  busyShare: number;
  pickupShare: number;
  gmv: number;
  platformRevenue: number;
  driverHourly: number;
  riderSurplus: number;
}

export const rideDrivers = (r: RideParams, mult: number): number => r.drivers * Math.pow(mult, r.supplyElasticity);

/** Số chuyến/giờ đội xe phục vụ được khi giữ thời gian đón là eta phút: đón càng xa, xe rảnh càng ít nhưng mỗi chuyến càng tốn giờ. */
export function rideCapacity(L: number, eta: number): number {
  const open = Math.pow(RIDE.etaScale / eta, 2);
  return Math.max(0, (60 * (L - open)) / (eta + RIDE.tripMin));
}

export function rideDemand(r: RideParams, mult: number, eta: number): number {
  return r.potential * clamp(1 - (r.fare * mult + RIDE.waitCost * eta) / RIDE.maxValue);
}

export function rideEquilibrium(r: RideParams, mult: number): RideState {
  const L = rideDrivers(r, mult);
  const tMin = RIDE.etaScale / Math.sqrt(L);
  const gap = (t: number) => rideCapacity(L, t) - rideDemand(r, mult, t);
  let lo = tMin;
  let hi = tMin;
  for (let t = tMin; t <= 90; t += 0.05) {
    hi = t;
    if (gap(t) >= 0) break;
    lo = t;
  }
  for (let i = 0; i < 50; i++) {
    const m = (lo + hi) / 2;
    if (gap(m) >= 0) hi = m;
    else lo = m;
  }
  const eta = hi;
  const trips = Math.min(rideDemand(r, mult, eta), rideCapacity(L, eta));
  const gmv = trips * r.fare * mult;
  return {
    mult,
    drivers: L,
    eta,
    trips,
    wanted: r.potential * clamp(1 - (r.fare * mult) / RIDE.maxValue),
    busyShare: (trips * RIDE.tripMin) / 60 / L,
    pickupShare: (trips * eta) / 60 / L,
    gmv,
    platformRevenue: gmv * r.commission,
    driverHourly: (gmv * (1 - r.commission)) / L,
    riderSurplus: r.potential > 0 ? (trips * trips * RIDE.maxValue) / (2 * r.potential) : 0,
  };
}

/** Thời gian đón cho nhiều chuyến nhất của đội xe L (đỉnh đường năng lực). Đón xa hơn mức này là vùng "đuổi ngỗng trời". */
export function ridePeak(L: number): { eta: number; trips: number } {
  let best = { eta: RIDE.etaScale / Math.sqrt(L), trips: 0 };
  for (let t = best.eta; t <= 60; t += 0.02) {
    const q = rideCapacity(L, t);
    if (q > best.trips) best = { eta: t, trips: q };
  }
  return best;
}

export function rideCurve(r: RideParams, from = 0.7, to = 2.5, step = 0.05): RideState[] {
  const out: RideState[] = [];
  for (let m = from; m <= to + 1e-9; m += step) out.push(rideEquilibrium(r, m));
  return out;
}

/* ─────────────── 5. Cạnh tranh giữa hai nền tảng ─────────────── */

export interface DuopolyParams { t1: number; t2: number; a1: number; a2: number; f1: number; f2: number }

/** Armstrong (2006), mệnh đề 2: hai nền tảng Hotelling, hai phía đều chỉ dùng một nơi. */
export function armstrongDuopoly(p: DuopolyParams): { shares: boolean; p1: number; p2: number; profit: number; margin: number } {
  const margin = 4 * p.t1 * p.t2 - (p.a1 + p.a2) ** 2;
  return { shares: margin > 0, p1: p.f1 + p.t1 - p.a2, p2: p.f2 + p.t2 - p.a1, profit: (p.t1 + p.t2 - p.a1 - p.a2) / 2, margin };
}

export interface RaceParams {
  /** Sức hút mạng lưới của người bán với người mua, và ngược lại. */
  netBuyer: number;
  netSeller: number;
  /** Tỷ lệ dùng cả hai nền tảng, 0–1. */
  multiBuyer: number;
  multiSeller: number;
  /** Lợi thế chất lượng/giá của A so với B. */
  edge: number;
  /** Thị phần người mua đầu kỳ của A. */
  start: number;
  /** Tỷ lệ khách xem xét đổi nền tảng mỗi tháng (chi phí chuyển đổi thấp = số lớn). */
  churn: number;
}

/** Tích hai độ dốc quanh điểm 50/50. Lớn hơn 1 thì chia đôi thị trường không bền, một bên sẽ thắng hết. */
export const tippingIndex = (r: RaceParams): number => ((r.netBuyer * (1 - r.multiSeller)) / 2) * ((r.netSeller * (1 - r.multiBuyer)) / 2);

export function raceStep(r: RaceParams, x: number, y: number): [number, number] {
  const tx1 = logistic(r.netBuyer * (1 - r.multiSeller) * (2 * y - 1) + r.edge);
  const ty1 = logistic(r.netSeller * (1 - r.multiBuyer) * (2 * x - 1) + r.edge);
  return [x + r.churn * (tx1 - x), y + r.churn * (ty1 - y)];
}

export function racePath(r: RaceParams, months: number): { x: number; y: number }[] {
  const out = [{ x: r.start, y: r.start }];
  for (let i = 0; i < months; i++) {
    const l = out[out.length - 1];
    const [x, y] = raceStep(r, l.x, l.y);
    out.push({ x, y });
  }
  return out;
}

/** Chỉ số tập trung HHI từ thị phần theo %. */
export const hhi = (shares: number[]): number => shares.reduce((s, v) => s + v * v, 0);

/* ─────────────── 6. Chiết khấu, chuyển phí và giao dịch ngoài sàn ─────────────── */

export interface TakeParams {
  /** Độ co giãn của cầu theo giá (>1) và của cung theo giá người bán nhận. */
  demandElasticity: number;
  supplyElasticity: number;
  /** Tỷ lệ giao dịch lặp lại giữa cùng một cặp mua bán, 0–1. */
  repeat: number;
  /** Giá trị sàn đem lại cho mỗi giao dịch (bảo vệ thanh toán, đánh giá, giao hàng), % giá trị đơn. */
  protection: number;
  /** Chi phí xử lý của sàn, % GMV. */
  cost: number;
}

export interface TakeOutcome {
  take: number;
  consumerPrice: number;
  sellerNet: number;
  sellerBurden: number;
  gmv: number;
  leakage: number;
  onPlatform: number;
  profit: number;
}

/** Giá, GMV (gốc 100 khi chiết khấu 0%) và lãi của sàn ở mức chiết khấu t (0–1). */
export function takeRateAt(p: TakeParams, t: number): TakeOutcome {
  const { demandElasticity: ed, supplyElasticity: es } = p;
  const pc = Math.pow(1 - t, -es / (es + ed));
  const net = pc * (1 - t);
  const gmv = 100 * Math.pow(pc, 1 - ed);
  const leakage = p.repeat * logistic((t * 100 - p.protection) / 3);
  const onPlatform = gmv * (1 - leakage);
  const wedge = pc - net;
  return { take: t, consumerPrice: pc, sellerNet: net, sellerBurden: wedge > 1e-12 ? (1 - net) / wedge : ed / (es + ed), gmv, leakage, onPlatform, profit: (t - p.cost / 100) * onPlatform };
}

export function bestTake(p: TakeParams): TakeOutcome {
  let best = takeRateAt(p, 0);
  for (let i = 1; i <= 1200; i++) {
    const o = takeRateAt(p, i / 2000);
    if (o.profit > best.profit) best = o;
  }
  return best;
}

/* ─────────────── 7. Đấu trường điều hành sàn: 12 quý ─────────────── */

export interface Decision {
  /** Trợ giá người mua, % giá trị đơn. */
  subsidy: number;
  /** Chiết khấu thu từ người bán, %. */
  take: number;
  /** Quảng bá, tỷ đồng/quý. */
  marketing: number;
  /** Đầu tư tin cậy: chống hàng giả, hỗ trợ, giao hàng, tỷ đồng/quý. */
  trust: number;
}

export type ArenaEventId = 'calm' | 'sale' | 'rivalSubsidy' | 'winter' | 'fakes' | 'law' | 'sellerProtest' | 'liveBoom' | 'rivalFee';
export type ScenarioId = 'growth' | 'war' | 'winter';

export const ARENA_QUARTERS = 12;
export const ARENA_CASH = 2_000;

export const SCENARIOS: Record<ScenarioId, ArenaEventId[]> = {
  growth: ['calm', 'liveBoom', 'calm', 'sale', 'fakes', 'law', 'calm', 'sale', 'sellerProtest', 'calm', 'rivalFee', 'sale'],
  war: ['calm', 'rivalSubsidy', 'rivalSubsidy', 'sale', 'rivalSubsidy', 'sellerProtest', 'rivalSubsidy', 'sale', 'law', 'rivalFee', 'calm', 'sale'],
  winter: ['calm', 'winter', 'winter', 'sale', 'winter', 'fakes', 'law', 'sale', 'winter', 'rivalFee', 'calm', 'sale'],
};

export interface ArenaState {
  quarter: number;
  cash: number;
  buyers: number;
  sellers: number;
  trust: number;
  rivalBuyers: number;
  rivalSellers: number;
  rivalSubsidy: number;
  bankrupt: boolean;
  log: ArenaRow[];
}

export interface ArenaRow {
  quarter: number;
  event: ArenaEventId;
  decision: Decision;
  gmv: number;
  revenue: number;
  subsidyCost: number;
  profit: number;
  cash: number;
  buyers: number;
  sellers: number;
  share: number;
  trust: number;
}

export const arenaStart = (): ArenaState => ({ quarter: 0, cash: ARENA_CASH, buyers: 0.12, sellers: 0.15, trust: 0.45, rivalBuyers: 0.25, rivalSellers: 0.35, rivalSubsidy: 5, bankrupt: false, log: [] });

/** Chạy một quý. Người mua chọn sàn theo logit; người bán được bán trên cả hai sàn. */
export function arenaStep(st: ArenaState, d: Decision, event: ArenaEventId): ArenaState {
  if (st.bankrupt || st.quarter >= ARENA_QUARTERS) return st;
  const season = event === 'sale' ? 1.35 : event === 'winter' ? 0.85 : 1;
  const rivalSubsidy = event === 'rivalSubsidy' ? 16 : event === 'winter' || event === 'rivalFee' ? 2 : st.buyers > st.rivalBuyers ? 9 : 5;
  const rivalTake = event === 'rivalFee' ? 20 : 13;

  const trust = clamp(st.trust * 0.93 + 0.11 * (1 - Math.exp(-d.trust / 60)) - (event === 'fakes' ? 0.12 : 0) + (event === 'law' && d.trust >= 60 ? 0.03 : 0), 0, 1);
  const boost = event === 'liveBoom' ? 1.4 : 1;
  const uA = -1.55 + 2.4 * st.sellers + 0.085 * d.subsidy + 1.6 * (trust - 0.5) + 0.75 * boost * (1 - Math.exp(-d.marketing / 90));
  const uR = -1.35 + 2.4 * st.rivalSellers + 0.085 * rivalSubsidy + 0.35;
  const eA = Math.exp(uA);
  const eR = Math.exp(uR);
  const buyers = st.buyers + 0.35 * (eA / (1 + eA + eR) - st.buyers);
  const rivalBuyers = st.rivalBuyers + 0.35 * (eR / (1 + eA + eR) - st.rivalBuyers);

  const protest = event === 'sellerProtest' ? 1.6 : 1;
  const sellers = st.sellers + 0.35 * (logistic(-1.0 + 5.5 * buyers - 0.09 * protest * (d.take - 12) + 1.2 * (trust - 0.5)) - st.sellers);
  const rivalSellers = st.rivalSellers + 0.35 * (logistic(-1.0 + 5.5 * rivalBuyers - 0.09 * (rivalTake - 12)) - st.rivalSellers);

  const gmv = 8_000 * Math.pow(1.03, st.quarter) * season * buyers * Math.pow(sellers, 0.4);
  const leak = 0.35 * logistic((d.take - (12 + 14 * trust)) / 3);
  const revenue = (d.take / 100) * gmv * (1 - leak);
  const subsidyCost = (d.subsidy / 100) * gmv;
  const fine = event === 'law' && trust < 0.4 ? 60 : 0;
  const profit = revenue - subsidyCost - 0.04 * gmv - 40 - d.marketing - d.trust - fine;
  const cash = st.cash + profit;
  const row: ArenaRow = { quarter: st.quarter + 1, event, decision: d, gmv, revenue, subsidyCost, profit, cash, buyers, sellers, share: buyers / (buyers + rivalBuyers), trust };
  return { quarter: st.quarter + 1, cash, buyers, sellers, trust, rivalBuyers, rivalSellers, rivalSubsidy, bankrupt: cash < 0, log: [...st.log, row] };
}

export interface ArenaScore { value: number; score: number; share: number; sellers: number; annualProfit: number }

/** Giá trị doanh nghiệp = tiền còn lại + 6 lần lãi 4 quý cuối + 0,5 lần doanh thu 4 quý cuối. Điểm 0–100 trộn giá trị, thị phần, sức khỏe người bán. */
export function arenaScore(st: ArenaState): ArenaScore {
  const last = st.log.slice(-4);
  const annualProfit = last.reduce((s, r) => s + r.profit, 0);
  const annualRevenue = last.reduce((s, r) => s + r.revenue, 0);
  const l = st.log[st.log.length - 1];
  const share = l ? l.share : 0;
  if (st.bankrupt) return { value: 0, score: 0, share, sellers: st.sellers, annualProfit };
  const value = Math.max(0, st.cash + 6 * Math.max(0, annualProfit) + 0.5 * annualRevenue);
  const score = 60 * (1 - Math.exp(-value / 7_000)) + 25 * clamp(share / 0.7) + 15 * clamp(st.sellers / 0.85);
  return { value, score, share, sellers: st.sellers, annualProfit };
}

export type PolicyId = 'burn' | 'greedy' | 'balanced';

/** Ba chiến lược mẫu để so với người chơi. */
export const POLICIES: Record<PolicyId, (q: number) => Decision> = {
  burn: () => ({ subsidy: 20, take: 6, marketing: 200, trust: 20 }),
  greedy: () => ({ subsidy: 0, take: 28, marketing: 40, trust: 10 }),
  balanced: (q) => (q < 4 ? { subsidy: 8, take: 9, marketing: 110, trust: 80 } : q < 8 ? { subsidy: 5, take: 14, marketing: 110, trust: 80 } : { subsidy: 2, take: 19, marketing: 80, trust: 70 }),
};

export function runPolicy(scenario: ScenarioId, policy: (q: number) => Decision): ArenaState {
  let st = arenaStart();
  SCENARIOS[scenario].forEach((ev, q) => {
    st = arenaStep(st, policy(q), ev);
  });
  return st;
}
