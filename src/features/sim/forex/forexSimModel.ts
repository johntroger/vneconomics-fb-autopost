/**
 * Pure model for the forex exchange simulator (/mo-phong/san-ngoai-hoi/):
 * 21 currency pairs (majors, crosses, Asia, VND), the 24/5 market week and the four trading
 * centres in Vietnam time, quote parsing, pips and lots, the illustrative dealer book,
 * currency strength and policy-rate carry.
 * No React, DOM or storage here: everything is unit-tested in tests/forex_exchange_sim.test.mjs.
 *
 * Prices are kept as real exchange rates (EUR/USD 1.04235, USD/VND 26,350). The shared ledger in
 * simExchangeService.ts only uses price ratios, so a position's PnL in VNE is
 * margin × leverage × (exit / entry − 1), the same percentage a real FX position earns.
 */
import type { OrderSide } from '../simExchangeService.ts';
import { scheduleStatus, zonedParts, type Schedule, type SessionStatus } from '../commodity/commoditySimModel.ts';

export type FxLang = 'vi' | 'en' | 'zh';
export type FxGroup = 'major' | 'cross' | 'asia' | 'vnd';
export type FxRange = '1d' | '5d' | '1mo' | '6mo' | '1y' | '5y';
export type Tri = { vi: string; en: string; zh: string };

export function pick(t: Tri, lang: FxLang): string {
  return lang === 'zh' ? t.zh : lang === 'en' ? t.en : t.vi;
}

/* ---------------- Pairs ---------------- */

export interface FxPair {
  /** ledger symbol, e.g. FX:EURUSD (the old per-VNE board used USDVND, so the prefix keeps them apart) */
  symbol: string;
  /** Yahoo Finance ticker served by api/core/forex_sim.php */
  yahoo: string;
  base: string;
  quote: string;
  group: FxGroup;
  /** size of one pip in quote currency */
  pip: number;
  /** decimals shown (one more than the pip: the "pipette") */
  decimals: number;
  /** typical dealer spread in pips (retail ECN accounts, liquid hours) */
  spreadPips: number;
  maxLeverage: 5 | 10 | 20 | 30;
  name: Tri;
  note: Tri;
  color: string;
}

export const GROUPS: Array<{ id: FxGroup; label: Tri }> = [
  { id: 'major', label: { vi: 'Cặp chính', en: 'Majors', zh: '主要货币对' } },
  { id: 'cross', label: { vi: 'Cặp chéo', en: 'Crosses', zh: '交叉盘' } },
  { id: 'asia', label: { vi: 'Châu Á', en: 'Asia', zh: '亚洲' } },
  { id: 'vnd', label: { vi: 'Tiền đồng (VND)', en: 'Vietnamese dong', zh: '越南盾' } },
];

const p = (
  base: string,
  quote: string,
  yahoo: string,
  group: FxGroup,
  pip: number,
  decimals: number,
  spreadPips: number,
  maxLeverage: FxPair['maxLeverage'],
  color: string,
  name: Tri,
  note: Tri,
): FxPair => ({ symbol: `FX:${base}${quote}`, yahoo, base, quote, group, pip, decimals, spreadPips, maxLeverage, color, name, note });

export const FX_PAIRS: FxPair[] = [
  p('EUR', 'USD', 'EURUSD=X', 'major', 0.0001, 5, 0.6, 30, '#2563EB',
    { vi: 'Euro / Đô la Mỹ', en: 'Euro / US dollar', zh: '欧元 / 美元' },
    { vi: 'Cặp giao dịch nhiều nhất thế giới (khoảng 1/5 doanh số ngoại hối toàn cầu). Biến động theo chênh lệch chính sách giữa ECB và Fed.', en: 'The most traded pair in the world (about a fifth of global FX turnover), driven by the ECB–Fed policy gap.', zh: '全球交易量最大的货币对（约占全球外汇成交额的五分之一），受欧洲央行与美联储政策差异驱动。' }),
  p('GBP', 'USD', 'GBPUSD=X', 'major', 0.0001, 5, 0.9, 30, '#7C3AED',
    { vi: 'Bảng Anh / Đô la Mỹ', en: 'British pound / US dollar', zh: '英镑 / 美元' },
    { vi: 'Biệt danh "Cable" (từ thời tỷ giá được truyền qua cáp ngầm xuyên Đại Tây Dương). Biến động mạnh trong phiên London.', en: 'Nicknamed "Cable" after the transatlantic telegraph cable. Most active in the London session.', zh: '昵称“Cable”，源于跨大西洋电报电缆。伦敦时段最活跃。' }),
  p('USD', 'JPY', 'JPY=X', 'major', 0.01, 3, 0.7, 30, '#DC2626',
    { vi: 'Đô la Mỹ / Yên Nhật', en: 'US dollar / Japanese yen', zh: '美元 / 日元' },
    { vi: 'Yên là đồng tiền vay để "carry trade" vì lãi suất Nhật thấp; cặp này rất nhạy với lợi suất trái phiếu Mỹ và quyết định của BoJ.', en: 'The yen funds carry trades because Japanese rates are low; the pair reacts strongly to US yields and BoJ decisions.', zh: '由于日本利率低，日元常被用作套息交易的融资货币；该货币对对美债收益率和日本央行决议非常敏感。' }),
  p('USD', 'CHF', 'CHF=X', 'major', 0.0001, 5, 1.0, 30, '#E11D48',
    { vi: 'Đô la Mỹ / Franc Thụy Sĩ', en: 'US dollar / Swiss franc', zh: '美元 / 瑞士法郎' },
    { vi: 'Franc là tài sản trú ẩn: khi thị trường hoảng loạn, CHF thường tăng giá.', en: 'The franc is a safe haven: it tends to rise when markets panic.', zh: '瑞郎是避险货币：市场恐慌时往往走强。' }),
  p('AUD', 'USD', 'AUDUSD=X', 'major', 0.0001, 5, 0.8, 30, '#059669',
    { vi: 'Đô la Úc / Đô la Mỹ', en: 'Australian dollar / US dollar', zh: '澳元 / 美元' },
    { vi: 'Đồng tiền hàng hóa: đi cùng giá quặng sắt, than và kinh tế Trung Quốc.', en: 'A commodity currency that tracks iron ore, coal and China’s economy.', zh: '商品货币：与铁矿石、煤炭价格及中国经济走势相关。' }),
  p('USD', 'CAD', 'CAD=X', 'major', 0.0001, 5, 1.0, 30, '#EA580C',
    { vi: 'Đô la Mỹ / Đô la Canada', en: 'US dollar / Canadian dollar', zh: '美元 / 加元' },
    { vi: 'Biệt danh "Loonie". Canada xuất khẩu dầu nên CAD thường mạnh lên khi giá dầu tăng (USD/CAD giảm).', en: 'The "Loonie". Canada exports oil, so CAD usually strengthens (USD/CAD falls) when oil rises.', zh: '昵称“Loonie”。加拿大出口原油，油价上涨时加元通常走强（美元/加元下跌）。' }),
  p('NZD', 'USD', 'NZDUSD=X', 'major', 0.0001, 5, 1.2, 30, '#0D9488',
    { vi: 'Đô la New Zealand / Đô la Mỹ', en: 'New Zealand dollar / US dollar', zh: '纽元 / 美元' },
    { vi: 'Biệt danh "Kiwi", gắn với giá sữa và nông sản; là phiên mở cửa sớm nhất tuần.', en: 'The "Kiwi", tied to dairy and farm prices; it opens the trading week.', zh: '昵称“Kiwi”，与乳制品和农产品价格相关；每周最先开盘。' }),

  p('EUR', 'GBP', 'EURGBP=X', 'cross', 0.0001, 5, 1.0, 20, '#4F46E5',
    { vi: 'Euro / Bảng Anh', en: 'Euro / British pound', zh: '欧元 / 英镑' },
    { vi: 'Cặp chéo không có USD, biên độ thường hẹp vì hai nền kinh tế gắn chặt.', en: 'A cross without the dollar; ranges are usually narrow because the two economies are closely linked.', zh: '不含美元的交叉盘，两大经济体联系紧密，波动通常较窄。' }),
  p('EUR', 'JPY', 'EURJPY=X', 'cross', 0.01, 3, 1.2, 20, '#9333EA',
    { vi: 'Euro / Yên Nhật', en: 'Euro / Japanese yen', zh: '欧元 / 日元' },
    { vi: 'Chỉ báo khẩu vị rủi ro: tăng khi nhà đầu tư lạc quan, giảm khi thị trường sợ hãi.', en: 'A risk-appetite gauge: it rises when investors are confident and falls on fear.', zh: '风险偏好指标：投资者乐观时上涨，恐慌时下跌。' }),
  p('GBP', 'JPY', 'GBPJPY=X', 'cross', 0.01, 3, 2.0, 20, '#BE185D',
    { vi: 'Bảng Anh / Yên Nhật', en: 'British pound / Japanese yen', zh: '英镑 / 日元' },
    { vi: 'Biệt danh "Dragon" vì biến động rất mạnh: một ngày có thể chạy trên 150 pip.', en: 'Nicknamed "the Dragon" for its big swings: 150+ pips in a day is common.', zh: '因波动剧烈被称为“龙”：单日波动超过 150 点很常见。' }),
  p('AUD', 'JPY', 'AUDJPY=X', 'cross', 0.01, 3, 1.3, 20, '#16A34A',
    { vi: 'Đô la Úc / Yên Nhật', en: 'Australian dollar / Japanese yen', zh: '澳元 / 日元' },
    { vi: 'Cặp "carry trade" kinh điển: vay yên lãi thấp, gửi đô la Úc lãi cao.', en: 'The classic carry trade: borrow low-yield yen, hold high-yield Aussie dollars.', zh: '经典套息交易：借入低息日元，持有高息澳元。' }),
  p('EUR', 'CHF', 'EURCHF=X', 'cross', 0.0001, 5, 1.4, 20, '#F43F5E',
    { vi: 'Euro / Franc Thụy Sĩ', en: 'Euro / Swiss franc', zh: '欧元 / 瑞士法郎' },
    { vi: 'Ngày 15/1/2015 SNB bỏ trần tỷ giá 1,20 khiến cặp này rơi gần 30% trong vài phút: bài học về rủi ro trượt giá.', en: 'On 15 Jan 2015 the SNB dropped its 1.20 floor and the pair fell almost 30% in minutes: a lesson in gap risk.', zh: '2015 年 1 月 15 日瑞士央行取消 1.20 下限，该货币对数分钟内暴跌近 30%：跳空风险的教训。' }),

  p('USD', 'CNH', 'CNH=X', 'asia', 0.0001, 5, 15, 10, '#B91C1C',
    { vi: 'Đô la Mỹ / Nhân dân tệ (hải ngoại)', en: 'US dollar / Chinese yuan (offshore)', zh: '美元 / 离岸人民币' },
    { vi: 'CNH giao dịch tự do ở Hồng Kông; CNY trong nước dao động quanh tỷ giá trung tâm PBoC công bố mỗi sáng (±2%). Đối tác thương mại lớn nhất của Việt Nam.', en: 'CNH trades freely in Hong Kong; onshore CNY moves within ±2% of the PBoC’s daily fixing. China is Vietnam’s largest trading partner.', zh: '离岸人民币在香港自由交易；在岸人民币围绕人民银行每日中间价 ±2% 波动。中国是越南最大的贸易伙伴。' }),
  p('USD', 'SGD', 'SGD=X', 'asia', 0.0001, 5, 2.0, 10, '#DB2777',
    { vi: 'Đô la Mỹ / Đô la Singapore', en: 'US dollar / Singapore dollar', zh: '美元 / 新加坡元' },
    { vi: 'MAS điều hành chính sách bằng tỷ giá (dải biên độ theo rổ tiền tệ) thay vì lãi suất.', en: 'The MAS runs monetary policy through the exchange rate (a basket band) rather than interest rates.', zh: '新加坡金管局以汇率（一篮子货币区间）而非利率实施货币政策。' }),
  p('USD', 'KRW', 'KRW=X', 'asia', 0.01, 2, 50, 10, '#1D4ED8',
    { vi: 'Đô la Mỹ / Won Hàn Quốc', en: 'US dollar / Korean won', zh: '美元 / 韩元' },
    { vi: 'Hàn Quốc là nhà đầu tư FDI lớn nhất vào Việt Nam; won nhạy với chu kỳ chip bán dẫn.', en: 'Korea is the largest FDI investor in Vietnam; the won is sensitive to the semiconductor cycle.', zh: '韩国是越南最大的外商直接投资来源国；韩元对半导体周期敏感。' }),
  p('USD', 'THB', 'THB=X', 'asia', 0.01, 3, 2, 10, '#0891B2',
    { vi: 'Đô la Mỹ / Baht Thái', en: 'US dollar / Thai baht', zh: '美元 / 泰铢' },
    { vi: 'Năm 1997 Thái Lan thả nổi baht, mở đầu khủng hoảng tài chính châu Á.', en: 'Thailand floated the baht in 1997, triggering the Asian financial crisis.', zh: '1997 年泰国放弃泰铢固定汇率，引发亚洲金融危机。' }),
  p('USD', 'HKD', 'HKD=X', 'asia', 0.0001, 5, 3, 10, '#C026D3',
    { vi: 'Đô la Mỹ / Đô la Hồng Kông', en: 'US dollar / Hong Kong dollar', zh: '美元 / 港元' },
    { vi: 'Cơ chế neo tỷ giá: HKMA giữ USD/HKD trong khoảng 7,75–7,85 từ năm 2005, nên biến động rất nhỏ.', en: 'A currency board: the HKMA has held USD/HKD between 7.75 and 7.85 since 2005, so moves are tiny.', zh: '联系汇率制：自 2005 年起金管局将美元/港元维持在 7.75–7.85 之间，波动极小。' }),

  p('USD', 'VND', 'USDVND=X', 'vnd', 1, 0, 10, 5, '#DA251D',
    { vi: 'Đô la Mỹ / Việt Nam đồng', en: 'US dollar / Vietnamese dong', zh: '美元 / 越南盾' },
    { vi: 'NHNN công bố tỷ giá trung tâm mỗi ngày; ngân hàng được giao dịch trong biên độ ±5%. Giá ở đây là tỷ giá liên ngân hàng quốc tế, khác giá mua bán tiền mặt ở quầy.', en: 'The State Bank of Vietnam sets a daily central rate and banks trade within ±5% of it. This is the international interbank rate, not the cash rate at a counter.', zh: '越南国家银行每日公布中心汇率，银行可在 ±5% 区间内交易。此处为国际银行间汇率，不同于柜台现钞价。' }),
  p('EUR', 'VND', 'EURVND=X', 'vnd', 1, 0, 15, 5, '#1E40AF',
    { vi: 'Euro / Việt Nam đồng', en: 'Euro / Vietnamese dong', zh: '欧元 / 越南盾' },
    { vi: 'Tỷ giá chéo: bằng EUR/USD × USD/VND. EU là thị trường xuất khẩu lớn thứ ba của Việt Nam.', en: 'A cross rate: EUR/USD × USD/VND. The EU is Vietnam’s third-largest export market.', zh: '交叉汇率：欧元/美元 × 美元/越南盾。欧盟是越南第三大出口市场。' }),
  p('JPY', 'VND', 'JPYVND=X', 'vnd', 0.01, 2, 8, 5, '#B91C1C',
    { vi: 'Yên Nhật / Việt Nam đồng', en: 'Japanese yen / Vietnamese dong', zh: '日元 / 越南盾' },
    { vi: 'Giá của 1 yên tính bằng đồng (ngân hàng Việt Nam niêm yết theo 1 JPY). Quan trọng với lao động và du học sinh ở Nhật.', en: 'The dong price of one yen (Vietnamese banks quote per 1 JPY). Matters for workers and students in Japan.', zh: '1 日元兑越南盾的价格（越南银行按 1 日元报价）。对在日劳工和留学生很重要。' }),
  p('CNY', 'VND', 'CNYVND=X', 'vnd', 0.1, 1, 10, 5, '#EF4444',
    { vi: 'Nhân dân tệ / Việt Nam đồng', en: 'Chinese yuan / Vietnamese dong', zh: '人民币 / 越南盾' },
    { vi: 'Trung Quốc là bạn hàng lớn nhất của Việt Nam; tỷ giá này ảnh hưởng trực tiếp tới giá hàng nhập khẩu và biên mậu.', en: 'China is Vietnam’s biggest trading partner; this rate drives import prices and border trade.', zh: '中国是越南最大的贸易伙伴；该汇率直接影响进口价格和边境贸易。' }),
];

const BY_SYMBOL = new Map(FX_PAIRS.map((x) => [x.symbol, x]));

export function pairOf(symbol: string): FxPair | undefined {
  return BY_SYMBOL.get(symbol);
}

export function pairLabelOf(x: FxPair): string {
  return `${x.base}/${x.quote}`;
}

/** Positions from the old per-VNE board (USDVND, EURVND…) used simulated VNE prices. */
export function isLegacySymbol(symbol: string): boolean {
  return !symbol.startsWith('FX:');
}

export const LEVERAGE_CHOICES = [1, 2, 5, 10, 20, 30] as const;
export type FxLeverage = (typeof LEVERAGE_CHOICES)[number];

export function leverageChoices(x: FxPair): FxLeverage[] {
  return LEVERAGE_CHOICES.filter((l) => l <= x.maxLeverage);
}

/* ---------------- Market hours ---------------- */

/** The FX week: Sunday 17:00 to Friday 17:00 New York time (Monday 05:00 to Saturday 05:00 in Vietnam in winter). */
export const FX_WEEK: Schedule = {
  tz: 'America/New_York',
  windows: [
    { days: [0], start: 17 * 60, end: 1440 },
    { days: [1, 2, 3, 4], start: 0, end: 1440 },
    { days: [5], start: 0, end: 17 * 60 },
  ],
};

export function fxMarketStatus(now: Date): SessionStatus {
  return scheduleStatus(FX_WEEK, now);
}

export interface TradingCentre {
  id: 'sydney' | 'tokyo' | 'london' | 'newyork';
  tz: string;
  /** local opening hours, minutes of the day */
  start: number;
  end: number;
  name: Tri;
  color: string;
}

export const CENTRES: TradingCentre[] = [
  { id: 'sydney', tz: 'Australia/Sydney', start: 7 * 60, end: 16 * 60, name: { vi: 'Sydney', en: 'Sydney', zh: '悉尼' }, color: '#0EA5E9' },
  { id: 'tokyo', tz: 'Asia/Tokyo', start: 9 * 60, end: 18 * 60, name: { vi: 'Tokyo', en: 'Tokyo', zh: '东京' }, color: '#F43F5E' },
  { id: 'london', tz: 'Europe/London', start: 8 * 60, end: 17 * 60, name: { vi: 'London', en: 'London', zh: '伦敦' }, color: '#6366F1' },
  { id: 'newyork', tz: 'America/New_York', start: 8 * 60, end: 17 * 60, name: { vi: 'New York', en: 'New York', zh: '纽约' }, color: '#10B981' },
];

export interface CentreSession {
  centre: TradingCentre;
  /** open right now (local weekday Mon–Fri and inside the hours, and the FX week is open) */
  open: boolean;
  /** start/end in Vietnam minutes of the day (end may be smaller than start: runs past midnight) */
  startVn: number;
  endVn: number;
}

const fmtHm = (min: number) => {
  const x = ((min % 1440) + 1440) % 1440;
  return `${String(Math.floor(x / 60)).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}`;
};
export { fmtHm };

/** The four centres' hours translated to Vietnam time (UTC+7, no daylight saving), daylight saving included. */
export function centreSessions(now: Date): CentreSession[] {
  const weekOpen = fxMarketStatus(now).open;
  return CENTRES.map((c) => {
    const { weekday, minute, offset } = zonedParts(now, c.tz);
    const shift = 420 - offset;
    const open = weekOpen && weekday >= 1 && weekday <= 5 && minute >= c.start && minute < c.end;
    return { centre: c, open, startVn: (((c.start + shift) % 1440) + 1440) % 1440, endVn: (((c.end + shift) % 1440) + 1440) % 1440 };
  });
}

/** Minute of the day in Vietnam. */
export function vnMinute(now: Date): number {
  return zonedParts(now, 'Asia/Ho_Chi_Minh').minute;
}

/** Whether a Vietnam minute falls inside a (possibly wrapping) window. */
export function inWindow(min: number, start: number, end: number): boolean {
  return start <= end ? min >= start && min < end : min >= start || min < end;
}

/** The London–New York overlap in Vietnam time: the most liquid hours of the day. */
export function londonNyOverlap(now: Date): { start: number; end: number } {
  const s = centreSessions(now);
  const ldn = s.find((x) => x.centre.id === 'london')!;
  const ny = s.find((x) => x.centre.id === 'newyork')!;
  return { start: ny.startVn, end: ldn.endVn };
}

/** Only Sydney trading (between the New York close and the Tokyo open): dealers quote wider. */
export function isThinLiquidity(now: Date): boolean {
  if (!fxMarketStatus(now).open) return false;
  return !centreSessions(now).some((s) => s.open && s.centre.id !== 'sydney');
}

/* ---------------- Quotes ---------------- */

export interface RawFxQuote {
  id: string;
  symbol?: string;
  price: number;
  prevClose?: number | null;
  open?: number | null;
  high?: number | null;
  low?: number | null;
  high52?: number | null;
  low52?: number | null;
  time?: number;
  spark?: number[];
  stale?: boolean;
  synthetic?: boolean;
}

export interface FxQuotesData {
  items: RawFxQuote[];
  live: boolean;
  updatedAt: string;
  source: string;
}

export interface FxQuote {
  id: string;
  price: number;
  prev: number;
  open: number;
  high: number;
  low: number;
  high52: number;
  low52: number;
  changePct: number;
  /** epoch seconds of the last print */
  time: number;
  spark: number[];
  stale: boolean;
  synthetic: boolean;
}

export function normalizeQuote(raw: RawFxQuote): FxQuote | null {
  if (!raw || !(Number(raw.price) > 0) || typeof raw.id !== 'string') return null;
  const k = (v?: number | null) => (typeof v === 'number' && v > 0 ? v : 0);
  const price = Number(raw.price);
  const prev = k(raw.prevClose) || price;
  return {
    id: raw.id,
    price,
    prev,
    open: k(raw.open) || prev,
    high: Math.max(k(raw.high), price),
    low: Math.min(k(raw.low) || price, price),
    high52: Math.max(k(raw.high52), price),
    low52: Math.min(k(raw.low52) || price, price),
    changePct: prev > 0 ? Number((((price - prev) / prev) * 100).toFixed(3)) : 0,
    time: Number(raw.time) || 0,
    spark: (raw.spark || []).filter((v) => v > 0),
    stale: Boolean(raw.stale),
    synthetic: Boolean(raw.synthetic),
  };
}

export function quotesById(data: FxQuotesData | null | undefined): Record<string, FxQuote> {
  const out: Record<string, FxQuote> = {};
  for (const r of data?.items || []) {
    const q = normalizeQuote(r);
    if (q && (pairOf(q.id) || q.id === 'DXY')) out[q.id] = q;
  }
  return out;
}

/**
 * A quote may drive fills only when the FX week is open and the last print is recent.
 * Yahoo prints the dong pairs less often, so they get a longer window.
 */
export const MAX_QUOTE_AGE_SEC = 30 * 60;
export const MAX_VND_QUOTE_AGE_SEC = 6 * 3600;

export function isTradable(x: FxPair, q: FxQuote | undefined, marketOpen: boolean, nowMs: number): boolean {
  if (!q || !marketOpen || q.stale || !(q.price > 0) || !(q.time > 0)) return false;
  const maxAge = x.group === 'vnd' ? MAX_VND_QUOTE_AGE_SEC : MAX_QUOTE_AGE_SEC;
  return nowMs / 1000 - q.time <= maxAge;
}

/* ---------------- Pips, prices, formatting ---------------- */

export function roundTo(v: number, step: number, mode: 'round' | 'floor' | 'ceil' = 'round'): number {
  if (!(step > 0)) return v;
  const n = v / step;
  const k = mode === 'floor' ? Math.floor(n + 1e-9) : mode === 'ceil' ? Math.ceil(n - 1e-9) : Math.round(n);
  const d = Math.max(0, Math.ceil(-Math.log10(step) - 1e-9));
  return Number((k * step).toFixed(d));
}

/** Smallest quoted increment (a tenth of a pip, except where the pip already is the last digit). */
export function tickOf(x: FxPair): number {
  return Number((10 ** -x.decimals).toFixed(x.decimals));
}

export function toPips(x: FxPair, diff: number): number {
  return Number((diff / x.pip).toFixed(1));
}

/** Price `pips` away from entry in the favourable (TP) or adverse (SL) direction. */
export function priceAtPips(x: FxPair, side: OrderSide, entry: number, pips: number, kind: 'tp' | 'sl'): number {
  const up = (side === 'long') === (kind === 'tp');
  return roundTo(entry + (up ? 1 : -1) * pips * x.pip, tickOf(x));
}

export function formatRate(v: number, decimals: number, lang: FxLang): string {
  if (!Number.isFinite(v) || v <= 0) return '—';
  return v.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

/** Position within a range, 0..100. */
export function rangePosition(price: number, low: number, high: number): number {
  if (!(high > low)) return 50;
  return Math.max(0, Math.min(100, ((price - low) / (high - low)) * 100));
}

/* ---------------- Dealer book ---------------- */

export interface FxBookLevel {
  price: number;
  /** illustrative liquidity in millions of base currency */
  sizeM: number;
}

export interface FxBook {
  asks: FxBookLevel[]; // best (lowest) first
  bids: FxBookLevel[]; // best (highest) first
  bid: number;
  ask: number;
  spreadPips: number;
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
 * FX is traded over the counter, so there is no public order book. The real mid rate is quoted
 * with the pair's typical dealer spread (wider outside the London/New York hours), deeper levels
 * half a spread apart, sizes deterministic per symbol and minute.
 */
export function dealerBook(x: FxPair, mid: number, seed: string, opts: { thin?: boolean; levels?: number } = {}): FxBook {
  const tick = tickOf(x);
  const spreadPips = x.spreadPips * (opts.thin ? 2 : 1);
  const spread = Math.max(tick, roundTo(spreadPips * x.pip, tick));
  const bid = roundTo(mid - spread / 2, tick, 'floor');
  const ask = roundTo(bid + spread, tick);
  const step = Math.max(tick, roundTo(spread / 2, tick, 'ceil'));
  const rnd = seeded(seed);
  const levels = opts.levels ?? 6;
  const asks: FxBookLevel[] = [];
  const bids: FxBookLevel[] = [];
  for (let i = 0; i < levels; i++) {
    const unit = x.group === 'major' ? 5 : x.group === 'cross' ? 3 : 1;
    asks.push({ price: roundTo(ask + i * step, tick), sizeM: unit * (1 + Math.floor(rnd() * (2 + i * 2))) });
    bids.push({ price: roundTo(bid - i * step, tick), sizeM: unit * (1 + Math.floor(rnd() * (2 + i * 2))) });
  }
  return { asks, bids, bid, ask, spreadPips: toPips(x, ask - bid) };
}

/** Market orders fill at the dealer's price: buy at the ask, sell at the bid. */
export function marketFill(book: FxBook, side: OrderSide): number {
  return side === 'long' ? book.ask : book.bid;
}

/* ---------------- Currency values, lots and pip value ---------------- */

/** VND value of one unit of every currency on the board, from the USD legs and USD/VND. */
export function currencyVnd(quotes: Record<string, FxQuote>, usdVnd: number): Record<string, number> {
  const usd = quotes['FX:USDVND']?.price || usdVnd;
  const out: Record<string, number> = { USD: usd, VND: 1 };
  const mul = (c: string, id: string) => {
    const r = quotes[id]?.price;
    if (r) out[c] = r * usd;
  };
  const div = (c: string, id: string) => {
    const r = quotes[id]?.price;
    if (r) out[c] = usd / r;
  };
  mul('EUR', 'FX:EURUSD');
  mul('GBP', 'FX:GBPUSD');
  mul('AUD', 'FX:AUDUSD');
  mul('NZD', 'FX:NZDUSD');
  div('JPY', 'FX:USDJPY');
  div('CHF', 'FX:USDCHF');
  div('CAD', 'FX:USDCAD');
  div('CNH', 'FX:USDCNH');
  div('SGD', 'FX:USDSGD');
  div('KRW', 'FX:USDKRW');
  div('THB', 'FX:USDTHB');
  div('HKD', 'FX:USDHKD');
  if (out.CNH && !out.CNY) out.CNY = out.CNH;
  return out;
}

export const STANDARD_LOT = 100_000;

export interface FxEquivalent {
  /** base-currency amount the position controls */
  baseUnits: number;
  /** share of a standard lot (100,000 base units) */
  lots: number;
  /** VNE gained or lost per one-pip move on this position */
  pipValueVne: number;
  /** pip value of one standard lot, in the quote currency (EUR/USD: 10 USD) */
  pipValueLotQuote: number;
  /** real notional of one standard lot, in VND */
  lotNotionalVnd: number;
}

export function fxEquivalent(x: FxPair, notionalVne: number, vnd: Record<string, number>): FxEquivalent {
  const baseVnd = vnd[x.base] || 0;
  const quoteVnd = vnd[x.quote] || 0;
  const baseUnits = baseVnd > 0 ? (notionalVne * 1000) / baseVnd : 0;
  return {
    baseUnits,
    lots: baseUnits / STANDARD_LOT,
    pipValueVne: (baseUnits * x.pip * quoteVnd) / 1000,
    pipValueLotQuote: STANDARD_LOT * x.pip,
    lotNotionalVnd: STANDARD_LOT * baseVnd,
  };
}

/** Lots that risk `riskPct` of an account (in USD) when the stop is `stopPips` away. */
export function positionSizeLots(accountUsd: number, riskPct: number, stopPips: number, pipValueLotUsd: number): number {
  if (!(accountUsd > 0) || !(riskPct > 0) || !(stopPips > 0) || !(pipValueLotUsd > 0)) return 0;
  return (accountUsd * (riskPct / 100)) / (stopPips * pipValueLotUsd);
}

/* ---------------- Currency strength ---------------- */

export const STRENGTH_CURRENCIES = ['USD', 'EUR', 'GBP', 'JPY', 'CHF', 'AUD', 'CAD', 'NZD', 'CNH'] as const;

/**
 * Today's change of each currency against the dollar, re-centred on the average so the
 * strongest currency is on top whether the dollar rose or fell.
 */
export function currencyStrength(quotes: Record<string, FxQuote>): Array<{ ccy: string; pct: number }> {
  const vsUsd: Record<string, number> = { USD: 0 };
  for (const x of FX_PAIRS) {
    if (x.group !== 'major' && x.symbol !== 'FX:USDCNH') continue;
    const q = quotes[x.symbol];
    if (!q || !(q.prev > 0)) continue;
    const chg = (q.price / q.prev - 1) * 100;
    if (x.base === 'USD') vsUsd[x.quote] = Number(((1 / (1 + chg / 100) - 1) * 100).toFixed(4));
    else vsUsd[x.base] = Number(chg.toFixed(4));
  }
  const keys = Object.keys(vsUsd);
  if (keys.length < 3) return [];
  const mean = keys.reduce((s, k) => s + vsUsd[k], 0) / keys.length;
  return keys.map((ccy) => ({ ccy, pct: Number((vsUsd[ccy] - mean).toFixed(3)) })).sort((a, b) => b.pct - a.pct);
}

/* ---------------- Policy rates and carry ---------------- */

/**
 * Policy rates checked 19/12/2026 (Fed 10/12 +25 bp to 4.00–4.25%, BoE held 4.00% on 17/12,
 * ECB deposit rate 2.50% → 2.75% from 23/12, BoJ 1.25% → 1.50% on 18/12, SNB 0%, RBA 4.85%,
 * BoC 2.75%, RBNZ 3.00%). Update when a central bank moves.
 */
export const POLICY_RATES_AS_OF = '2026-12-19';
const ECB_HIKE_EFFECTIVE = Date.UTC(2026, 11, 23);

export function policyRate(ccy: string, now: Date): { rate: number; bank: string } | null {
  switch (ccy) {
    case 'USD':
      return { rate: 4.25, bank: 'Fed' };
    case 'EUR':
      return { rate: now.getTime() >= ECB_HIKE_EFFECTIVE ? 2.75 : 2.5, bank: 'ECB' };
    case 'GBP':
      return { rate: 4.0, bank: 'BoE' };
    case 'JPY':
      return { rate: 1.5, bank: 'BoJ' };
    case 'CHF':
      return { rate: 0, bank: 'SNB' };
    case 'AUD':
      return { rate: 4.85, bank: 'RBA' };
    case 'CAD':
      return { rate: 2.75, bank: 'BoC' };
    case 'NZD':
      return { rate: 3.0, bank: 'RBNZ' };
    default:
      return null;
  }
}

/** Rate differential base − quote in percentage points (positive: a long earns carry), or null. */
export function carryPct(x: FxPair, now: Date): number | null {
  const b = policyRate(x.base, now);
  const q = policyRate(x.quote, now);
  return b && q ? Number((b.rate - q.rate).toFixed(2)) : null;
}

/* ---------------- Board filter ---------------- */

const fold = (v: string) =>
  v
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[\s/]/g, '')
    .trim();

export function filterPairs(list: FxPair[], group: FxGroup | 'all' | 'fav', favs: string[], query: string): FxPair[] {
  const q = fold(query);
  return list.filter((x) => {
    if (group === 'fav' && !favs.includes(x.symbol)) return false;
    if (group !== 'all' && group !== 'fav' && x.group !== group) return false;
    if (!q) return true;
    return [x.base + x.quote, x.name.vi, x.name.en, x.name.zh].some((v) => fold(v).includes(q));
  });
}
