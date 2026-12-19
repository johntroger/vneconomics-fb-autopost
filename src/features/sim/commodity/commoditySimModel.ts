/**
 * Pure model for the commodity exchange simulator (/mo-phong/san-hang-hoa/):
 * contract specifications (CME, NYMEX, COMEX, CBOT, ICE US), trading sessions in exchange time,
 * contract months, quote parsing, VNE conversion, the illustrative order book and order previews.
 * No React, DOM or storage here: everything is unit-tested in tests/commodity_exchange_sim.test.mjs.
 */
import type { OrderSide } from '../simExchangeService.ts';

export type CommodityLang = 'vi' | 'en' | 'zh';
export type CommodityGroup = 'energy' | 'metals' | 'agri';
export type CommodityRange = '1d' | '5d' | '1mo' | '6mo' | '1y' | '5y';
export type Tri = { vi: string; en: string; zh: string };

export function pick(t: Tri, lang: CommodityLang): string {
  return lang === 'zh' ? t.zh : lang === 'en' ? t.en : t.vi;
}

/* ---------------- Trading sessions ---------------- */

export type ScheduleKey = 'globex' | 'grains' | 'livestock' | 'coffee' | 'cocoa' | 'sugar' | 'cotton';

/** One weekly window in exchange local time. `end` may pass 1440 (the window runs past midnight). */
export interface SessionWindow {
  /** local weekdays (0 = Sunday) on which the window opens */
  days: number[];
  start: number;
  end: number;
}

export interface Schedule {
  /** IANA time zone of the exchange */
  tz: string;
  windows: SessionWindow[];
}

const SUN_THU = [0, 1, 2, 3, 4];
const MON_FRI = [1, 2, 3, 4, 5];
const hm = (h: number, m = 0) => h * 60 + m;

/**
 * Regular electronic hours (CME Group and ICE Futures U.S. schedules). MXV mirrors these:
 * e.g. winter 2026 metals 06:00–05:00 and CBOT grains 08:00–20:45 + 21:30–02:20 Vietnam time.
 */
export const SCHEDULES: Record<ScheduleKey, Schedule> = {
  globex: { tz: 'America/Chicago', windows: [{ days: SUN_THU, start: hm(17), end: 1440 + hm(16) }] },
  grains: {
    tz: 'America/Chicago',
    windows: [
      { days: SUN_THU, start: hm(19), end: 1440 + hm(7, 45) },
      { days: MON_FRI, start: hm(8, 30), end: hm(13, 20) },
    ],
  },
  livestock: { tz: 'America/Chicago', windows: [{ days: MON_FRI, start: hm(8, 30), end: hm(13, 5) }] },
  coffee: { tz: 'America/New_York', windows: [{ days: MON_FRI, start: hm(4, 15), end: hm(13, 30) }] },
  cocoa: { tz: 'America/New_York', windows: [{ days: MON_FRI, start: hm(4, 45), end: hm(13, 30) }] },
  sugar: { tz: 'America/New_York', windows: [{ days: MON_FRI, start: hm(3, 30), end: hm(13) }] },
  cotton: { tz: 'America/New_York', windows: [{ days: SUN_THU, start: hm(21), end: 1440 + hm(14, 20) }] },
};

const WEEKDAYS: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
const partsFmt = new Map<string, Intl.DateTimeFormat>();

/** Weekday, minute of day and UTC offset (minutes) of `date` in `tz`. */
export function zonedParts(date: Date, tz: string): { weekday: number; minute: number; offset: number } {
  let f = partsFmt.get(tz);
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      weekday: 'short',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    });
    partsFmt.set(tz, f);
  }
  const p: Record<string, string> = {};
  for (const part of f.formatToParts(date)) p[part.type] = part.value;
  const hour = Number(p.hour) % 24;
  const minute = hour * 60 + Number(p.minute);
  const asUtc = Date.UTC(Number(p.year), Number(p.month) - 1, Number(p.day), hour, Number(p.minute));
  const offset = Math.round((asUtc - Math.floor(date.getTime() / 60000) * 60000) / 60000);
  return { weekday: WEEKDAYS[p.weekday] ?? 0, minute, offset };
}

export function isOpenLocal(schedule: Schedule, weekday: number, minute: number): boolean {
  const prev = (weekday + 6) % 7;
  return schedule.windows.some(
    (w) =>
      (w.days.includes(weekday) && minute >= w.start && minute < Math.min(w.end, 1440)) ||
      (w.end > 1440 && w.days.includes(prev) && minute < w.end - 1440),
  );
}

export interface SessionStatus {
  open: boolean;
  /** epoch ms of the next open (when closed) or close (when open); 0 if none within 8 days */
  nextChange: number;
}

export function sessionStatus(key: ScheduleKey, now: Date): SessionStatus {
  return scheduleStatus(SCHEDULES[key], now);
}

/** Open/closed now and the next change for any weekly schedule (also used by the forex simulator). */
export function scheduleStatus(s: Schedule, now: Date): SessionStatus {
  const { weekday, minute } = zonedParts(now, s.tz);
  const open = isOpenLocal(s, weekday, minute);
  let w = weekday;
  let m = minute;
  const base = Math.floor(now.getTime() / 60000) * 60000;
  for (let step = 1; step <= 8 * 1440; step++) {
    m++;
    if (m >= 1440) {
      m = 0;
      w = (w + 1) % 7;
    }
    if (isOpenLocal(s, w, m) !== open) return { open, nextChange: base + step * 60000 };
  }
  return { open, nextChange: 0 };
}

/**
 * Session windows translated to Vietnam time (UTC+7) for display, e.g. 06:00 – 05:00 (+1 day).
 * Every window opens Monday to Friday in Vietnam (a Sunday-evening US open is Monday morning here).
 */
export function sessionHoursVn(key: ScheduleKey, now: Date): Array<{ start: string; end: string; nextDay: boolean }> {
  const s = SCHEDULES[key];
  const shift = 420 - zonedParts(now, s.tz).offset;
  const fmt = (min: number) => {
    const x = ((min % 1440) + 1440) % 1440;
    return `${String(Math.floor(x / 60)).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}`;
  };
  return s.windows.map((win) => {
    const a = win.start + shift;
    const b = win.end + shift;
    return {
      start: fmt(a),
      end: fmt(b),
      nextDay: Math.floor(b / 1440) > Math.floor(a / 1440),
    };
  });
}

/* ---------------- Contracts ---------------- */

/** Local Vietnamese reference unit: how many native quote units one local unit holds. */
export type LocalUnit = 'litre' | 'kg' | 'tael' | 'none';

export interface CommodityContract {
  symbol: string;
  /** CME / ICE product code, e.g. GC */
  root: string;
  /** MXV code where MXV lists the same underlying (checked against MXV-member guides 12/2026) */
  mxv: string | null;
  group: CommodityGroup;
  exchange: 'NYMEX' | 'COMEX' | 'CBOT' | 'CME' | 'ICE US';
  schedule: ScheduleKey;
  name: Tri;
  /** native unit of one price quote (after US cents are turned into dollars) */
  unit: Tri;
  contractSize: number;
  sizeUnit: Tri;
  /** minimum price fluctuation in USD per native unit */
  tickUsd: number;
  /** decimals to show USD prices with */
  decimals: number;
  local: LocalUnit;
  /** native units per local unit (e.g. 1 kg = 2.20462 lb) */
  perLocal: number;
  note: Tri;
  color: string;
}

const L_PER_BBL = 158.987295;
const L_PER_GAL = 3.785411784;
const LB_PER_KG = 2.20462262;
const OZ_PER_TAEL = 37.5 / 31.1034768;
const KG_CORN_BU = 25.40117;
const KG_SOY_WHEAT_BU = 27.21554;

const U = {
  bbl: { vi: 'USD/thùng', en: 'USD/bbl', zh: '美元/桶' },
  gal: { vi: 'USD/gallon', en: 'USD/gal', zh: '美元/加仑' },
  mmbtu: { vi: 'USD/MMBtu', en: 'USD/MMBtu', zh: '美元/百万英热' },
  oz: { vi: 'USD/ounce', en: 'USD/oz', zh: '美元/盎司' },
  lb: { vi: 'USD/pound', en: 'USD/lb', zh: '美元/磅' },
  t: { vi: 'USD/tấn', en: 'USD/t', zh: '美元/吨' },
  st: { vi: 'USD/tấn thiếu', en: 'USD/short ton', zh: '美元/短吨' },
  bu: { vi: 'USD/giạ', en: 'USD/bu', zh: '美元/蒲式耳' },
  cwt: { vi: 'USD/cwt', en: 'USD/cwt', zh: '美元/英担' },
};

const size = (n: string, vi: string, en: string, zh: string): Tri => ({ vi: `${n} ${vi}`, en: `${n} ${en}`, zh: `${n} ${zh}` });

export const COMMODITY_CONTRACTS: CommodityContract[] = [
  {
    symbol: 'BZ=F', root: 'BZ', mxv: null, group: 'energy', exchange: 'NYMEX', schedule: 'globex', color: '#7C3AED',
    name: { vi: 'Dầu Brent', en: 'Brent crude oil', zh: '布伦特原油' }, unit: U.bbl,
    contractSize: 1000, sizeUnit: size('1.000', 'thùng', 'barrels', '桶'), tickUsd: 0.01, decimals: 2, local: 'litre', perLocal: 1 / L_PER_BBL,
    note: { vi: 'Giá tham chiếu cho dầu thô xuất khẩu và giá xăng dầu trong nước', en: 'Benchmark for Vietnam crude exports and pump prices', zh: '越南原油出口和国内油价的基准' },
  },
  {
    symbol: 'CL=F', root: 'CL', mxv: null, group: 'energy', exchange: 'NYMEX', schedule: 'globex', color: '#6D28D9',
    name: { vi: 'Dầu WTI', en: 'WTI crude oil', zh: 'WTI 原油' }, unit: U.bbl,
    contractSize: 1000, sizeUnit: size('1.000', 'thùng', 'barrels', '桶'), tickUsd: 0.01, decimals: 2, local: 'litre', perLocal: 1 / L_PER_BBL,
    note: { vi: 'Hợp đồng dầu thanh khoản nhất thế giới, giao tại Cushing (Mỹ)', en: 'The world’s most traded oil contract, delivered at Cushing, US', zh: '全球交易最活跃的原油合约，在美国库欣交割' },
  },
  {
    symbol: 'NG=F', root: 'NG', mxv: null, group: 'energy', exchange: 'NYMEX', schedule: 'globex', color: '#0EA5E9',
    name: { vi: 'Khí tự nhiên', en: 'Natural gas', zh: '天然气' }, unit: U.mmbtu,
    contractSize: 10000, sizeUnit: size('10.000', 'MMBtu', 'MMBtu', '百万英热'), tickUsd: 0.001, decimals: 3, local: 'none', perLocal: 0,
    note: { vi: 'Ảnh hưởng chi phí LNG nhập khẩu cho điện khí', en: 'Drives imported LNG costs for gas power', zh: '影响进口液化天然气发电成本' },
  },
  {
    symbol: 'RB=F', root: 'RB', mxv: null, group: 'energy', exchange: 'NYMEX', schedule: 'globex', color: '#DB2777',
    name: { vi: 'Xăng RBOB', en: 'RBOB gasoline', zh: 'RBOB 汽油' }, unit: U.gal,
    contractSize: 42000, sizeUnit: size('42.000', 'gallon', 'gallons', '加仑'), tickUsd: 0.0001, decimals: 4, local: 'litre', perLocal: 1 / L_PER_GAL,
    note: { vi: 'Giá xăng thành phẩm, gần với giá xăng nhập khẩu của Việt Nam', en: 'Refined gasoline, close to what Vietnam pays for imports', zh: '成品汽油价格，接近越南进口汽油成本' },
  },
  {
    symbol: 'HO=F', root: 'HO', mxv: null, group: 'energy', exchange: 'NYMEX', schedule: 'globex', color: '#BE185D',
    name: { vi: 'Dầu diesel (ULSD)', en: 'ULSD heating oil', zh: '超低硫柴油' }, unit: U.gal,
    contractSize: 42000, sizeUnit: size('42.000', 'gallon', 'gallons', '加仑'), tickUsd: 0.0001, decimals: 4, local: 'litre', perLocal: 1 / L_PER_GAL,
    note: { vi: 'Tham chiếu cho giá dầu diesel, nhiên liệu chính của vận tải', en: 'Reference for diesel, the main transport fuel', zh: '柴油价格参考，运输业主要燃料' },
  },
  {
    symbol: 'GC=F', root: 'GC', mxv: null, group: 'metals', exchange: 'COMEX', schedule: 'globex', color: '#CA8A04',
    name: { vi: 'Vàng', en: 'Gold', zh: '黄金' }, unit: U.oz,
    contractSize: 100, sizeUnit: size('100', 'troy ounce', 'troy oz', '金衡盎司'), tickUsd: 0.1, decimals: 1, local: 'tael', perLocal: OZ_PER_TAEL,
    note: { vi: 'Quy đổi ra giá vàng thế giới mỗi lượng để so với vàng SJC', en: 'Converted per tael to compare with SJC gold in Vietnam', zh: '换算为每两价格，可与越南 SJC 金价比较' },
  },
  {
    symbol: 'SI=F', root: 'SI', mxv: 'SIE', group: 'metals', exchange: 'COMEX', schedule: 'globex', color: '#64748B',
    name: { vi: 'Bạc', en: 'Silver', zh: '白银' }, unit: U.oz,
    contractSize: 5000, sizeUnit: size('5.000', 'troy ounce', 'troy oz', '金衡盎司'), tickUsd: 0.005, decimals: 3, local: 'tael', perLocal: OZ_PER_TAEL,
    note: { vi: 'Sản phẩm kim loại được giao dịch nhiều trên MXV (có cả bạc micro, nano)', en: 'A busy metal on MXV, which also lists micro and nano silver', zh: '越南商品交易所交易活跃的金属，另有微型和纳米白银' },
  },
  {
    symbol: 'PL=F', root: 'PL', mxv: 'PLE', group: 'metals', exchange: 'NYMEX', schedule: 'globex', color: '#94A3B8',
    name: { vi: 'Bạch kim', en: 'Platinum', zh: '铂金' }, unit: U.oz,
    contractSize: 50, sizeUnit: size('50', 'troy ounce', 'troy oz', '金衡盎司'), tickUsd: 0.1, decimals: 1, local: 'tael', perLocal: OZ_PER_TAEL,
    note: { vi: 'Dùng trong bộ xúc tác khí thải ô tô và trang sức', en: 'Used in car catalysts and jewellery', zh: '用于汽车尾气催化剂和珠宝' },
  },
  {
    symbol: 'PA=F', root: 'PA', mxv: null, group: 'metals', exchange: 'NYMEX', schedule: 'globex', color: '#A8A29E',
    name: { vi: 'Palladium', en: 'Palladium', zh: '钯金' }, unit: U.oz,
    contractSize: 100, sizeUnit: size('100', 'troy ounce', 'troy oz', '金衡盎司'), tickUsd: 0.5, decimals: 1, local: 'tael', perLocal: OZ_PER_TAEL,
    note: { vi: 'Kim loại quý hiếm, biến động rất mạnh', en: 'A scarce precious metal with very large swings', zh: '稀缺贵金属，波动极大' },
  },
  {
    symbol: 'HG=F', root: 'HG', mxv: 'CPE', group: 'metals', exchange: 'COMEX', schedule: 'globex', color: '#C2410C',
    name: { vi: 'Đồng', en: 'Copper', zh: '铜' }, unit: U.lb,
    contractSize: 25000, sizeUnit: size('25.000', 'pound', 'lb', '磅'), tickUsd: 0.0005, decimals: 4, local: 'kg', perLocal: LB_PER_KG,
    note: { vi: '“Tiến sĩ Đồng”: thước đo sức khỏe sản xuất, điện, xây dựng toàn cầu', en: '“Dr Copper”: a gauge of global manufacturing and construction', zh: '“铜博士”：全球制造业和建筑业的晴雨表' },
  },
  {
    symbol: 'ALI=F', root: 'ALI', mxv: null, group: 'metals', exchange: 'COMEX', schedule: 'globex', color: '#475569',
    name: { vi: 'Nhôm', en: 'Aluminium', zh: '铝' }, unit: U.t,
    contractSize: 25, sizeUnit: size('25', 'tấn', 'tonnes', '吨'), tickUsd: 0.25, decimals: 2, local: 'kg', perLocal: 0.001,
    note: { vi: 'Nguyên liệu cho ngành nhôm định hình, bao bì, ô tô', en: 'Input for extrusions, packaging and cars', zh: '型材、包装和汽车的原料' },
  },
  {
    symbol: 'KC=F', root: 'KC', mxv: 'KCE', group: 'agri', exchange: 'ICE US', schedule: 'coffee', color: '#78350F',
    name: { vi: 'Cà phê Arabica', en: 'Arabica coffee', zh: '阿拉比卡咖啡' }, unit: U.lb,
    contractSize: 37500, sizeUnit: size('37.500', 'pound', 'lb', '磅'), tickUsd: 0.0005, decimals: 4, local: 'kg', perLocal: LB_PER_KG,
    note: { vi: 'Việt Nam là nước xuất khẩu cà phê lớn thứ hai thế giới; giá Arabica kéo theo Robusta', en: 'Vietnam is the No. 2 coffee exporter; Arabica moves Robusta too', zh: '越南是全球第二大咖啡出口国；阿拉比卡带动罗布斯塔' },
  },
  {
    symbol: 'CC=F', root: 'CC', mxv: null, group: 'agri', exchange: 'ICE US', schedule: 'cocoa', color: '#92400E',
    name: { vi: 'Ca cao', en: 'Cocoa', zh: '可可' }, unit: U.t,
    contractSize: 10, sizeUnit: size('10', 'tấn', 'tonnes', '吨'), tickUsd: 1, decimals: 0, local: 'kg', perLocal: 0.001,
    note: { vi: 'Cây trồng đang được mở rộng ở Tây Nguyên nhờ giá cao', en: 'Being replanted in the Central Highlands on high prices', zh: '因价格高涨，越南西原地区正在扩种' },
  },
  {
    symbol: 'SB=F', root: 'SB', mxv: 'SBE', group: 'agri', exchange: 'ICE US', schedule: 'sugar', color: '#F472B6',
    name: { vi: 'Đường thô số 11', en: 'Raw sugar No. 11', zh: '11 号原糖' }, unit: U.lb,
    contractSize: 112000, sizeUnit: size('112.000', 'pound', 'lb', '磅'), tickUsd: 0.0001, decimals: 4, local: 'kg', perLocal: LB_PER_KG,
    note: { vi: 'Giá tham chiếu cho đường nhập khẩu và mía nguyên liệu', en: 'Reference for imported sugar and cane prices', zh: '进口糖和甘蔗价格参考' },
  },
  {
    symbol: 'CT=F', root: 'CT', mxv: 'CTE', group: 'agri', exchange: 'ICE US', schedule: 'cotton', color: '#A3A3A3',
    name: { vi: 'Bông', en: 'Cotton', zh: '棉花' }, unit: U.lb,
    contractSize: 50000, sizeUnit: size('50.000', 'pound', 'lb', '磅'), tickUsd: 0.0001, decimals: 4, local: 'kg', perLocal: LB_PER_KG,
    note: { vi: 'Đầu vào chính của ngành dệt may, Việt Nam nhập gần như toàn bộ', en: 'Key textile input; Vietnam imports almost all of it', zh: '纺织业主要原料，越南几乎全部依赖进口' },
  },
  {
    symbol: 'ZC=F', root: 'ZC', mxv: 'ZCE', group: 'agri', exchange: 'CBOT', schedule: 'grains', color: '#EAB308',
    name: { vi: 'Ngô', en: 'Corn', zh: '玉米' }, unit: U.bu,
    contractSize: 5000, sizeUnit: size('5.000', 'giạ', 'bushels', '蒲式耳'), tickUsd: 0.0025, decimals: 4, local: 'kg', perLocal: 1 / KG_CORN_BU,
    note: { vi: 'Nguyên liệu thức ăn chăn nuôi, Việt Nam nhập khẩu lượng lớn', en: 'Animal feed input; Vietnam imports large volumes', zh: '饲料原料，越南大量进口' },
  },
  {
    symbol: 'ZS=F', root: 'ZS', mxv: 'ZSE', group: 'agri', exchange: 'CBOT', schedule: 'grains', color: '#84CC16',
    name: { vi: 'Đậu tương', en: 'Soybeans', zh: '大豆' }, unit: U.bu,
    contractSize: 5000, sizeUnit: size('5.000', 'giạ', 'bushels', '蒲式耳'), tickUsd: 0.0025, decimals: 4, local: 'kg', perLocal: 1 / KG_SOY_WHEAT_BU,
    note: { vi: 'Sản phẩm nông sản sôi động nhất trên MXV', en: 'One of the most active farm products on MXV', zh: '越南商品交易所最活跃的农产品之一' },
  },
  {
    symbol: 'ZM=F', root: 'ZM', mxv: 'ZME', group: 'agri', exchange: 'CBOT', schedule: 'grains', color: '#65A30D',
    name: { vi: 'Khô đậu tương', en: 'Soybean meal', zh: '豆粕' }, unit: U.st,
    contractSize: 100, sizeUnit: size('100', 'tấn thiếu', 'short tons', '短吨'), tickUsd: 0.1, decimals: 1, local: 'kg', perLocal: 1 / 907.18474,
    note: { vi: 'Đạm chính trong thức ăn chăn nuôi, ảnh hưởng giá thịt heo, gà', en: 'Main protein in feed, feeding into pork and chicken prices', zh: '饲料主要蛋白来源，影响猪肉和鸡肉价格' },
  },
  {
    symbol: 'ZL=F', root: 'ZL', mxv: 'ZLE', group: 'agri', exchange: 'CBOT', schedule: 'grains', color: '#A16207',
    name: { vi: 'Dầu đậu tương', en: 'Soybean oil', zh: '豆油' }, unit: U.lb,
    contractSize: 60000, sizeUnit: size('60.000', 'pound', 'lb', '磅'), tickUsd: 0.0001, decimals: 4, local: 'kg', perLocal: LB_PER_KG,
    note: { vi: 'Dầu ăn và nhiên liệu sinh học, đi cùng giá dầu thô', en: 'Cooking oil and biofuel, tied to crude oil', zh: '食用油和生物燃料，与原油联动' },
  },
  {
    symbol: 'ZW=F', root: 'ZW', mxv: 'ZWA', group: 'agri', exchange: 'CBOT', schedule: 'grains', color: '#D97706',
    name: { vi: 'Lúa mì', en: 'Wheat', zh: '小麦' }, unit: U.bu,
    contractSize: 5000, sizeUnit: size('5.000', 'giạ', 'bushels', '蒲式耳'), tickUsd: 0.0025, decimals: 4, local: 'kg', perLocal: 1 / KG_SOY_WHEAT_BU,
    note: { vi: 'Nguyên liệu bột mì, mì gói; Việt Nam nhập khẩu toàn bộ', en: 'Flour and instant noodles; Vietnam imports all of it', zh: '面粉和方便面原料；越南全部依赖进口' },
  },
  {
    symbol: 'ZR=F', root: 'ZR', mxv: null, group: 'agri', exchange: 'CBOT', schedule: 'grains', color: '#4D7C0F',
    name: { vi: 'Gạo thô', en: 'Rough rice', zh: '糙米' }, unit: U.cwt,
    contractSize: 2000, sizeUnit: size('2.000', 'cwt (≈ 90,7 tấn)', 'cwt (≈ 90.7 t)', '英担（约 90.7 吨）'), tickUsd: 0.005, decimals: 3, local: 'kg', perLocal: 1 / 45.359237,
    note: { vi: 'Gạo Mỹ, tham khảo cho xu hướng giá gạo xuất khẩu của Việt Nam', en: 'US rice, a pointer for Vietnam’s rice export prices', zh: '美国大米，可参考越南大米出口价格走势' },
  },
  {
    symbol: 'HE=F', root: 'HE', mxv: null, group: 'agri', exchange: 'CME', schedule: 'livestock', color: '#FB7185',
    name: { vi: 'Heo nạc', en: 'Lean hogs', zh: '瘦肉猪' }, unit: U.lb,
    contractSize: 40000, sizeUnit: size('40.000', 'pound', 'lb', '磅'), tickUsd: 0.00025, decimals: 4, local: 'kg', perLocal: LB_PER_KG,
    note: { vi: 'Giá heo thế giới, liên quan đến thịt heo nhập khẩu', en: 'World hog price, linked to imported pork', zh: '国际生猪价格，与进口猪肉相关' },
  },
  {
    symbol: 'LE=F', root: 'LE', mxv: null, group: 'agri', exchange: 'CME', schedule: 'livestock', color: '#F43F5E',
    name: { vi: 'Bò sống', en: 'Live cattle', zh: '活牛' }, unit: U.lb,
    contractSize: 40000, sizeUnit: size('40.000', 'pound', 'lb', '磅'), tickUsd: 0.00025, decimals: 4, local: 'kg', perLocal: LB_PER_KG,
    note: { vi: 'Giá bò Mỹ, liên quan đến thịt bò nhập khẩu', en: 'US cattle price, linked to imported beef', zh: '美国活牛价格，与进口牛肉相关' },
  },
];

export const GROUPS: Array<{ id: CommodityGroup; label: Tri }> = [
  { id: 'energy', label: { vi: 'Năng lượng', en: 'Energy', zh: '能源' } },
  { id: 'metals', label: { vi: 'Kim loại', en: 'Metals', zh: '金属' } },
  { id: 'agri', label: { vi: 'Nông sản', en: 'Agriculture', zh: '农产品' } },
];

export function contractOf(symbol: string): CommodityContract | undefined {
  return COMMODITY_CONTRACTS.find((c) => c.symbol === symbol);
}

/** Display label of a position/order pair, e.g. "GC/VNE". */
export function pairLabelOf(c: CommodityContract): string {
  return `${c.root}/VNE`;
}

/** Symbols the old (random-walk) simulator used. Their positions close at entry price. */
export const LEGACY_SYMBOLS = ['XAUUSD', 'XAGUSD', 'UKOIL', 'USOIL', 'NGAS', 'HG1', 'KC1', 'ZW1'];

export function isLegacySymbol(symbol: string): boolean {
  return !contractOf(symbol);
}

/** Tick value of one full contract in USD. */
export function tickValueUsd(c: CommodityContract): number {
  return Number((c.tickUsd * c.contractSize).toFixed(4));
}

/* ---------------- Contract months ---------------- */

export const MONTH_CODES = ['F', 'G', 'H', 'J', 'K', 'M', 'N', 'Q', 'U', 'V', 'X', 'Z'];
const MONTHS: Record<string, number> = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };

/**
 * Parse Yahoo's front-month name: "Coffee Dec 26", "Corn Futures,Mar-2027", "Crude Oil Jan 27".
 * Yahoo cuts names at 31 characters ("Chicago SRW Wheat Futures,Mar-2"): when the year is missing,
 * cut or would put the front month in the past, it is inferred as the next such month from `nowMs`.
 */
export function parseContractMonth(name: string, nowMs = Date.now()): { month: number; year: number } | null {
  const s = String(name || '');
  const m = s.match(/(?:^|[\s,])(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*(?:[-\s]+(\d+))?/i);
  if (!m) return null;
  const month = MONTHS[m[1].toLowerCase()];
  const now = new Date(nowMs);
  const nowIdx = now.getUTCFullYear() * 12 + now.getUTCMonth(); // 0-based month index
  const digits = m[2] || '';
  const cut = s.length >= 31 && s.endsWith(digits) && digits.length > 0 && digits.length !== 4;
  let year = digits.length === 4 ? Number(digits) : digits.length === 2 && !cut ? 2000 + Number(digits) : 0;
  if (!year || year * 12 + month - 1 < nowIdx - 1) {
    year = now.getUTCFullYear();
    if (year * 12 + month - 1 < nowIdx - 1) year += 1;
  }
  return { month, year };
}

/** Exchange-style code, e.g. root KC + Dec 2026 → KCZ26; MXV-style uses the MXV root (KCEZ26). */
export function contractCode(root: string, cm: { month: number; year: number } | null): string {
  if (!cm) return root;
  return `${root}${MONTH_CODES[cm.month - 1]}${String(cm.year % 100).padStart(2, '0')}`;
}

/* ---------------- Quotes ---------------- */

export interface RawCommodityQuote {
  symbol: string;
  contract?: string;
  currency?: string;
  exchange?: string;
  price: number;
  prevClose?: number | null;
  open?: number | null;
  high?: number | null;
  low?: number | null;
  volume?: number;
  high52?: number | null;
  low52?: number | null;
  time?: number;
  spark?: number[];
  stale?: boolean;
}

export interface CommodityQuote {
  symbol: string;
  /** all prices in USD per native unit (US cents already divided by 100) */
  priceUsd: number;
  prevUsd: number;
  openUsd: number;
  highUsd: number;
  lowUsd: number;
  high52Usd: number;
  low52Usd: number;
  changePct: number;
  volume: number;
  /** epoch seconds of the last trade */
  time: number;
  contract: { month: number; year: number } | null;
  spark: number[];
  stale: boolean;
}

export interface CommodityQuotesData {
  items: RawCommodityQuote[];
  live: boolean;
  updatedAt: string;
  source: string;
}

/** Yahoo quotes grains, softs and livestock in US cents ("USX"). */
export function toUsd(v: number, currency?: string): number {
  return currency === 'USX' ? Number((v / 100).toFixed(8)) : v;
}

export function normalizeQuote(raw: RawCommodityQuote): CommodityQuote | null {
  if (!raw || !(Number(raw.price) > 0)) return null;
  const k = (v?: number | null) => (typeof v === 'number' && v > 0 ? toUsd(v, raw.currency) : 0);
  const price = k(raw.price);
  const prev = k(raw.prevClose) || price;
  return {
    symbol: raw.symbol,
    priceUsd: price,
    prevUsd: prev,
    openUsd: k(raw.open) || prev,
    highUsd: Math.max(k(raw.high), price),
    lowUsd: Math.min(k(raw.low) || price, price),
    high52Usd: Math.max(k(raw.high52), price),
    low52Usd: Math.min(k(raw.low52) || price, price),
    changePct: prev > 0 ? Number((((price - prev) / prev) * 100).toFixed(2)) : 0,
    volume: Number(raw.volume) || 0,
    time: Number(raw.time) || 0,
    contract: parseContractMonth(raw.contract || ''),
    spark: (raw.spark || []).filter((v) => v > 0).map((v) => toUsd(v, raw.currency)),
    stale: Boolean(raw.stale),
  };
}

export function quotesBySymbol(data: CommodityQuotesData | null | undefined): Record<string, CommodityQuote> {
  const out: Record<string, CommodityQuote> = {};
  for (const r of data?.items || []) {
    const q = normalizeQuote(r);
    if (q && contractOf(q.symbol)) out[q.symbol] = q;
  }
  return out;
}

/** VNE price of one native unit: USD × USD/VND ÷ 1,000 (1 VNE = 1,000 VND). */
export function usdToVne(usd: number, usdVnd: number, pegVnd = 1000): number {
  if (!(usd > 0) || !(usdVnd > 0)) return 0;
  const raw = (usd * usdVnd) / pegVnd;
  const d = raw < 1 ? 5 : raw < 10 ? 4 : raw < 100 ? 3 : 2;
  return Number(raw.toFixed(d));
}

/** Local reference price in VND per litre / kg / tael (lượng); 0 when there is no sensible unit. */
export function localVnd(c: CommodityContract, priceUsd: number, usdVnd: number): number {
  if (c.local === 'none' || !(c.perLocal > 0) || !(priceUsd > 0) || !(usdVnd > 0)) return 0;
  return priceUsd * c.perLocal * usdVnd;
}

/**
 * A quote may drive automatic fills only when it is from this visit, its market is open and
 * the last print is recent (Yahoo delays CME/ICE data by about 10 minutes).
 */
export const MAX_QUOTE_AGE_SEC = 30 * 60;

export function isTradable(q: CommodityQuote | undefined, open: boolean, nowMs: number): boolean {
  if (!q || !open || q.stale || !(q.priceUsd > 0)) return false;
  return q.time > 0 && nowMs / 1000 - q.time <= MAX_QUOTE_AGE_SEC;
}

/* ---------------- Price helpers ---------------- */

export function roundToTick(v: number, tick: number, mode: 'round' | 'floor' | 'ceil' = 'round'): number {
  if (!(tick > 0)) return v;
  const n = v / tick;
  const k = mode === 'floor' ? Math.floor(n + 1e-9) : mode === 'ceil' ? Math.ceil(n - 1e-9) : Math.round(n);
  const decimals = Math.max(0, Math.ceil(-Math.log10(tick)) + 1);
  return Number((k * tick).toFixed(decimals));
}

export function formatUsd(v: number, decimals: number, lang: CommodityLang): string {
  if (!Number.isFinite(v) || v <= 0) return '—';
  return v.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

/** Position within the 52-week range, 0..100. */
export function rangePosition(price: number, low: number, high: number): number {
  if (!(high > low)) return 50;
  return Math.max(0, Math.min(100, ((price - low) / (high - low)) * 100));
}

/* ---------------- Illustrative order book ---------------- */

export interface BookLevel {
  priceUsd: number;
  priceVne: number;
  /** illustrative resting size in contracts */
  contracts: number;
}

export interface CommodityBook {
  asks: BookLevel[]; // best (lowest) first
  bids: BookLevel[]; // best (highest) first
  bestBidVne: number;
  bestAskVne: number;
  spreadTicks: number;
}

function seeded(seed: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

/**
 * Exchanges do not publish free depth for these futures, so the ladder is built around the real
 * last price: best bid/ask one tick apart, deeper levels one tick each, sizes deterministic
 * per symbol and minute. Market orders fill at the best bid/ask (the cost of crossing the spread).
 */
export function illustrativeBook(c: CommodityContract, lastUsd: number, usdVnd: number, seed: string, levels = 6): CommodityBook {
  const tick = c.tickUsd;
  let bid = roundToTick(lastUsd, tick, 'floor');
  if (bid >= lastUsd) bid = roundToTick(lastUsd - tick, tick, 'round');
  const ask = roundToTick(bid + tick, tick, 'round');
  const rnd = seeded(seed);
  const asks: BookLevel[] = [];
  const bids: BookLevel[] = [];
  for (let i = 0; i < levels; i++) {
    const a = roundToTick(ask + i * tick, tick);
    const b = roundToTick(bid - i * tick, tick);
    asks.push({ priceUsd: a, priceVne: usdToVne(a, usdVnd), contracts: 1 + Math.floor(rnd() * (8 + i * 6)) });
    bids.push({ priceUsd: b, priceVne: usdToVne(b, usdVnd), contracts: 1 + Math.floor(rnd() * (8 + i * 6)) });
  }
  return { asks, bids, bestBidVne: bids[0].priceVne, bestAskVne: asks[0].priceVne, spreadTicks: 1 };
}

/* ---------------- Order ticket ---------------- */

export interface FuturesEquivalent {
  /** quantity in native units (oz, bbl, bu…) */
  units: number;
  /** share of one standard contract, 0..1+ */
  contractShare: number;
  /** VNE gained or lost per one-tick move on this position */
  tickPnlVne: number;
  /** real-world notional of one standard contract, in VND */
  contractNotionalVnd: number;
}

export function futuresEquivalent(c: CommodityContract, notionalVne: number, priceUsd: number, usdVnd: number): FuturesEquivalent {
  const unitVne = usdToVne(priceUsd, usdVnd);
  const units = unitVne > 0 ? notionalVne / unitVne : 0;
  return {
    units,
    contractShare: c.contractSize > 0 ? units / c.contractSize : 0,
    tickPnlVne: (units * c.tickUsd * usdVnd) / 1000,
    contractNotionalVnd: priceUsd * c.contractSize * usdVnd,
  };
}

/** Fill price for a market order: buy at the ask, sell at the bid. */
export function marketFillVne(book: CommodityBook, side: OrderSide): number {
  return side === 'long' ? book.bestAskVne : book.bestBidVne;
}

/** Group a symbol list and sort for the board. */
export function filterContracts(list: CommodityContract[], group: CommodityGroup | 'all' | 'fav', favs: string[], query: string): CommodityContract[] {
  const q = query
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .trim();
  return list.filter((c) => {
    if (group === 'fav' && !favs.includes(c.symbol)) return false;
    if (group !== 'all' && group !== 'fav' && c.group !== group) return false;
    if (!q) return true;
    return [c.root, c.mxv || '', c.name.vi, c.name.en, c.name.zh].some((v) =>
      v
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .includes(q),
    );
  });
}
