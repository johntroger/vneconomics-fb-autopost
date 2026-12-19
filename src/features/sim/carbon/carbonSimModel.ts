/**
 * Pure model for the carbon credit exchange simulator (/mo-phong/san-tin-chi-carbon/).
 *
 * Three kinds of price, never invented:
 *  - live:      EU allowances (EUA) from the SparkChange Physical Carbon EUA ETC (LSE: CO2.L,
 *               fallback Milan CO2.MI), one ETC share tracks one tonne of EUA, quoted in EUR;
 *  - proxy:     California allowances (CCA): the latest joint-auction price, moved by the daily
 *               change of the KraneShares California Carbon Allowance ETF (KCCA) since that auction;
 *  - reference: published prices with their date (Vietnam VN2025 on HNX, UK ETS, China CEA and
 *               voluntary-market benchmarks). They do not move except through the exchange rate.
 * VNEconomics project credits (VNE-TREE, MANGROVE) carry a price set by VNEconomics for the
 * simulation and say so.
 *
 * The shared ledger in simExchangeService.ts stores prices in VNE per tCO2e (1 VNE = 1,000 VND),
 * so a foreign allowance's VNE price also moves with EUR/VND, as it would for a Vietnamese buyer.
 * No React, DOM or storage here: everything is unit-tested in tests/carbon_exchange_sim.test.mjs.
 */
import type { OrderSide } from '../simExchangeService.ts';
import { scheduleStatus, type Schedule, type SessionStatus } from '../commodity/commoditySimModel.ts';

export type CarbonLang = 'vi' | 'en' | 'zh';
export type Tri = { vi: string; en: string; zh: string };
export type CarbonGroup = 'compliance' | 'voluntary' | 'project';
export type CarbonKind = 'live' | 'proxy' | 'reference';
export type CarbonCurrency = 'VND' | 'EUR' | 'GBP' | 'USD' | 'CNY';
export type CarbonRange = '1d' | '5d' | '1mo' | '6mo' | '1y' | '5y';

export function pick(t: Tri, lang: CarbonLang): string {
  return lang === 'zh' ? t.zh : lang === 'en' ? t.en : t.vi;
}

export const VNE_PER_VND = 1 / 1000;

/** Exchanges in their own time zone (holidays are not modelled). */
export const LSE_SCHEDULE: Schedule = { tz: 'Europe/London', windows: [{ days: [1, 2, 3, 4, 5], start: 8 * 60, end: 16 * 60 + 30 }] };
export const NYSE_SCHEDULE: Schedule = { tz: 'America/New_York', windows: [{ days: [1, 2, 3, 4, 5], start: 9 * 60 + 30, end: 16 * 60 }] };

export interface CarbonInstrument {
  /** ledger symbol; the CO2: prefix keeps it apart from the old random-walk board (VNETREE, EUETS…) */
  symbol: string;
  code: string;
  group: CarbonGroup;
  kind: CarbonKind;
  /** feed item id served by api/core/carbon_sim.php (live and proxy) */
  feedId?: string;
  currency: CarbonCurrency;
  /** price per tCO2e in `currency`: the fallback for live, the anchor for proxy, the price for reference */
  refPrice: number;
  /** date of refPrice (ISO yyyy-mm-dd) */
  refAsOf: string;
  /** proxy only: the ETF close on refAsOf */
  proxyAnchor?: number;
  /** full bid–ask spread of the illustrative dealer, % of mid */
  spreadPct: number;
  maxLeverage: 1 | 2 | 5;
  canShort: boolean;
  schedule?: Schedule;
  color: string;
  name: Tri;
  market: Tri;
  source: Tri;
  sourceUrl: string;
  note: Tri;
}

export const GROUPS: Array<{ id: CarbonGroup; label: Tri; hint: Tri }> = [
  {
    id: 'compliance',
    label: { vi: 'Thị trường bắt buộc (hạn ngạch)', en: 'Compliance markets (allowances)', zh: '强制市场（配额）' },
    hint: { vi: 'Nhà nước đặt trần phát thải và phân bổ hạn ngạch; doanh nghiệp thiếu phải mua.', en: 'Governments cap emissions and allocate allowances; emitters that fall short must buy.', zh: '政府设定排放上限并分配配额；配额不足的企业必须购买。' },
  },
  {
    id: 'voluntary',
    label: { vi: 'Thị trường tự nguyện (tín chỉ)', en: 'Voluntary market (credits)', zh: '自愿市场（信用）' },
    hint: { vi: 'Tín chỉ từ dự án giảm hoặc hấp thụ phát thải; doanh nghiệp mua để bù trừ và khử.', en: 'Credits from projects that cut or remove emissions; companies buy them to offset and retire.', zh: '来自减排或清除项目的信用；企业购买用于抵消和注销。' },
  },
  {
    id: 'project',
    label: { vi: 'Dự án mô phỏng VNEconomics', en: 'VNEconomics simulated projects', zh: 'VNEconomics 模拟项目' },
    hint: { vi: 'Tín chỉ nội bộ để học quy trình khử, giá do VNEconomics đặt, không phải tín chỉ thật.', en: 'In-house credits for learning retirement; VNEconomics sets the price; not real credits.', zh: '用于学习注销流程的内部信用，价格由 VNEconomics 设定，并非真实信用。' },
  },
];

export const CARBON_INSTRUMENTS: CarbonInstrument[] = [
  {
    symbol: 'CO2:VN25',
    code: 'VN2025',
    group: 'compliance',
    kind: 'reference',
    currency: 'VND',
    refPrice: 130000,
    refAsOf: '2026-06-29',
    spreadPct: 6,
    maxLeverage: 1,
    canShort: false,
    color: '#DA251D',
    name: { vi: 'Hạn ngạch phát thải KNK Việt Nam 2025', en: 'Vietnam GHG emission allowance 2025', zh: '越南 2025 年温室气体排放配额' },
    market: { vi: 'Sàn giao dịch carbon HNX (thí điểm)', en: 'HNX carbon exchange (pilot)', zh: '河内证券交易所碳交易平台（试点）' },
    source: { vi: 'HNX, phiên khai trương 29/06/2026: cao nhất 136.000 đ, đóng cửa 130.000 đ/tCO2e, khoảng 1.200 tấn', en: 'HNX, opening session 29 Jun 2026: high VND 136,000, close VND 130,000/tCO2e, about 1,200 t', zh: 'HNX，2026 年 6 月 29 日首场交易：最高 136,000 越南盾，收盘 130,000 越南盾/吨，约 1,200 吨' },
    sourceUrl: 'https://theinvestor.vn/vietnam-officially-launches-first-carbon-trading-exchange-d19425.html',
    note: {
      vi: 'Giá giao dịch thật gần nhất trên sàn HNX. Thị trường rất mỏng: đến tháng 12/2026 mới có khoảng 1.300 tấn đổi chủ (thêm 100 tấn ngày 15/09/2026), nên giá này chưa phải tín hiệu thị trường đại diện.',
      en: 'The latest real trade on HNX. Liquidity is very thin: about 1,300 t had changed hands by December 2026 (another 100 t on 15 Sep 2026), so this is not yet a representative market price.',
      zh: 'HNX 最近一次真实成交价。市场极为清淡：截至 2026 年 12 月累计成交约 1,300 吨（2026 年 9 月 15 日另成交 100 吨），尚不能视为具代表性的市场价格。',
    },
  },
  {
    symbol: 'CO2:EUA',
    code: 'EUA',
    group: 'compliance',
    kind: 'live',
    feedId: 'EUA',
    currency: 'EUR',
    refPrice: 80.86,
    refAsOf: '2026-12-14',
    spreadPct: 0.3,
    maxLeverage: 5,
    canShort: true,
    schedule: LSE_SCHEDULE,
    color: '#1E40AF',
    name: { vi: 'Hạn ngạch carbon châu Âu (EU ETS)', en: 'EU Allowance (EU ETS)', zh: '欧盟碳排放配额（EU ETS）' },
    market: { vi: 'EU ETS, giá theo quỹ SparkChange EUA ETC (LSE)', en: 'EU ETS, priced via SparkChange EUA ETC (LSE)', zh: '欧盟碳市场，按 SparkChange EUA ETC（伦交所）定价' },
    source: { vi: 'Yahoo Finance: SparkChange Physical Carbon EUA ETC (CO2.L, dự phòng CO2.MI), mỗi chứng chỉ ứng với 1 tấn EUA', en: 'Yahoo Finance: SparkChange Physical Carbon EUA ETC (CO2.L, fallback CO2.MI), each share backed by one tonne of EUA', zh: 'Yahoo Finance：SparkChange 实物碳 EUA ETC（CO2.L，备用 CO2.MI），每份对应 1 吨 EUA' },
    sourceUrl: 'https://finance.yahoo.com/quote/CO2.L/',
    note: {
      vi: 'Thị trường carbon lớn và lâu đời nhất (từ 2005), là căn cứ tính giá chứng chỉ CBAM với hàng thép, xi măng, nhôm, phân bón xuất sang EU. Quỹ ETC giao dịch thưa nên giá có thể chậm vài giờ so với hợp đồng tương lai ICE.',
      en: 'The largest and oldest carbon market (since 2005) and the basis of the CBAM certificate price for steel, cement, aluminium and fertiliser exported to the EU. The ETC trades thinly, so its price can lag ICE futures by a few hours.',
      zh: '规模最大、历史最久的碳市场（始于 2005 年），也是出口欧盟的钢铁、水泥、铝和化肥 CBAM 证书价格的依据。该 ETC 成交稀少，价格可能比 ICE 期货滞后数小时。',
    },
  },
  {
    symbol: 'CO2:UKA',
    code: 'UKA',
    group: 'compliance',
    kind: 'reference',
    currency: 'GBP',
    refPrice: 63.52,
    refAsOf: '2026-11-30',
    spreadPct: 1,
    maxLeverage: 1,
    canShort: false,
    color: '#7C3AED',
    name: { vi: 'Hạn ngạch carbon Vương quốc Anh', en: 'UK Allowance (UK ETS)', zh: '英国碳排放配额（UK ETS）' },
    market: { vi: 'UK ETS (ICE Futures Europe)', en: 'UK ETS (ICE Futures Europe)', zh: '英国碳市场（ICE 欧洲期货）' },
    source: { vi: 'UK ETS Authority: trung bình giá thanh toán hợp đồng tương lai tháng 11/2026', en: 'UK ETS Authority: November 2026 average futures settlement', zh: '英国碳市场管理局：2026 年 11 月期货结算均价' },
    sourceUrl: 'https://greencalculus.com/data/carbon-credit-prices/',
    note: { vi: 'Tách khỏi EU ETS sau Brexit (2021). Anh và EU đang đàm phán nối hai thị trường, nên chênh lệch giá UKA–EUA được theo dõi sát.', en: 'Split from the EU ETS after Brexit (2021). The UK and EU are negotiating a link, so the UKA–EUA spread is closely watched.', zh: '脱欧后于 2021 年从欧盟碳市场分离。英欧正谈判连接两个市场，UKA 与 EUA 价差备受关注。' },
  },
  {
    symbol: 'CO2:CCA',
    code: 'CCA',
    group: 'compliance',
    kind: 'proxy',
    feedId: 'KCCA',
    currency: 'USD',
    refPrice: 32.88,
    refAsOf: '2026-11-18',
    proxyAnchor: 17.344,
    spreadPct: 0.6,
    maxLeverage: 5,
    canShort: true,
    schedule: NYSE_SCHEDULE,
    color: '#EA580C',
    name: { vi: 'Hạn ngạch carbon California', en: 'California Carbon Allowance', zh: '加州碳排放配额' },
    market: { vi: 'Cap-and-Trade California–Québec (WCI)', en: 'California–Québec cap-and-trade (WCI)', zh: '加州–魁北克总量控制与交易（WCI）' },
    source: { vi: 'Phiên đấu giá chung 18/11/2026: 32,88 USD; biến động theo quỹ KraneShares KCCA (Yahoo Finance)', en: 'Joint auction of 18 Nov 2026: USD 32.88; moved by the KraneShares KCCA ETF (Yahoo Finance)', zh: '2026 年 11 月 18 日联合拍卖：32.88 美元；随 KraneShares KCCA ETF 波动（Yahoo Finance）' },
    sourceUrl: 'https://finance.yahoo.com/quote/KCCA/',
    note: { vi: 'Giá ước tính = giá đấu giá × (giá KCCA hôm nay ÷ giá KCCA ngày đấu giá 17,344 USD). Giá sàn đấu giá năm 2026 là 27,94 USD.', en: 'Estimate = auction price × (KCCA today ÷ KCCA on the auction day, USD 17.344). The 2026 auction reserve price is USD 27.94.', zh: '估算价 = 拍卖价 ×（今日 KCCA ÷ 拍卖日 KCCA 17.344 美元）。2026 年拍卖底价为 27.94 美元。' },
  },
  {
    symbol: 'CO2:CEA',
    code: 'CEA',
    group: 'compliance',
    kind: 'reference',
    currency: 'CNY',
    refPrice: 91.33,
    refAsOf: '2026-11-30',
    spreadPct: 2,
    maxLeverage: 1,
    canShort: false,
    color: '#B91C1C',
    name: { vi: 'Hạn ngạch carbon quốc gia Trung Quốc', en: 'China national carbon allowance', zh: '全国碳排放配额（CEA）' },
    market: { vi: 'Thị trường carbon quốc gia Trung Quốc (Sở GD Môi trường & Năng lượng Thượng Hải)', en: 'China national ETS (Shanghai Environment and Energy Exchange)', zh: '全国碳市场（上海环境能源交易所）' },
    source: { vi: 'Giá bình quân gia quyền tháng 11/2026 (báo cáo tháng của Kaiyuan Securities)', en: 'November 2026 volume-weighted average (Kaiyuan Securities monthly report)', zh: '2026 年 11 月成交量加权均价（开源证券月报）' },
    sourceUrl: 'https://wap.stockstar.com/detail/JC2026120900006929',
    note: { vi: 'Thị trường lớn nhất thế giới theo lượng phát thải phủ (điện, từ 2025 thêm thép, xi măng, nhôm). Tháng 11/2026 khớp khoảng 52,4 triệu tấn.', en: 'The largest market by covered emissions (power, plus steel, cement and aluminium since 2025). About 52.4 Mt traded in November 2026.', zh: '按覆盖排放量计全球最大的碳市场（电力，2025 年起纳入钢铁、水泥、铝）。2026 年 11 月成交约 5,244 万吨。' },
  },
  {
    symbol: 'CO2:ARR',
    code: 'ARR',
    group: 'voluntary',
    kind: 'reference',
    currency: 'USD',
    refPrice: 23.47,
    refAsOf: '2026-09-30',
    spreadPct: 8,
    maxLeverage: 1,
    canShort: false,
    color: '#15803D',
    name: { vi: 'Tín chỉ trồng rừng (ARR) xếp hạng BBB trở lên', en: 'Afforestation credits (ARR), rated BBB or higher', zh: '造林再造林信用（ARR），评级 BBB 及以上' },
    market: { vi: 'Thị trường tự nguyện (Verra VCS, Gold Standard)', en: 'Voluntary market (Verra VCS, Gold Standard)', zh: '自愿市场（Verra VCS、黄金标准）' },
    source: { vi: 'Sylvera, giá bình quân quý III/2026', en: 'Sylvera, Q3 2026 average', zh: 'Sylvera，2026 年第三季度均价' },
    sourceUrl: 'https://greencalculus.com/data/carbon-credit-prices/',
    note: { vi: 'Tín chỉ hấp thụ (removal) từ rừng trồng mới. Giá phụ thuộc mạnh vào xếp hạng chất lượng, năm phát hành và tính lâu dài của rừng.', en: 'Removal credits from new forests. Price depends heavily on quality rating, vintage and the permanence of the forest.', zh: '来自新造林的清除类信用。价格高度依赖质量评级、年份和森林的持久性。' },
  },
  {
    symbol: 'CO2:REDD',
    code: 'REDD+',
    group: 'voluntary',
    kind: 'reference',
    currency: 'USD',
    refPrice: 3.56,
    refAsOf: '2026-09-30',
    spreadPct: 15,
    maxLeverage: 1,
    canShort: false,
    color: '#65A30D',
    name: { vi: 'Tín chỉ tránh mất rừng (REDD+) xếp hạng BB trở xuống', en: 'Avoided deforestation (REDD+), rated BB or lower', zh: '避免毁林信用（REDD+），评级 BB 及以下' },
    market: { vi: 'Thị trường tự nguyện', en: 'Voluntary market', zh: '自愿市场' },
    source: { vi: 'Sylvera, giá bình quân quý III/2026', en: 'Sylvera, Q3 2026 average', zh: 'Sylvera，2026 年第三季度均价' },
    sourceUrl: 'https://greencalculus.com/data/carbon-credit-prices/',
    note: { vi: 'Rẻ vì nhiều dự án bị nghi ngờ phóng đại kịch bản cơ sở (lượng rừng "lẽ ra bị chặt"). Dự án được xếp hạng cao có thể giá 10–35 USD.', en: 'Cheap because many projects were found to overstate their baseline (forest that "would have been cut"). Highly rated projects can fetch USD 10–35.', zh: '价格低是因为许多项目被认为夸大了基线（“本会被砍伐”的森林）。高评级项目可达 10–35 美元。' },
  },
  {
    symbol: 'CO2:CORSIA',
    code: 'CORSIA',
    group: 'voluntary',
    kind: 'reference',
    currency: 'USD',
    refPrice: 13,
    refAsOf: '2026-11-18',
    spreadPct: 6,
    maxLeverage: 1,
    canShort: false,
    color: '#0891B2',
    name: { vi: 'Tín chỉ đủ điều kiện CORSIA giai đoạn 1 (hàng không)', en: 'CORSIA Phase 1 eligible units (aviation)', zh: 'CORSIA 第一阶段合格减排单位（航空）' },
    market: { vi: 'ICAO CORSIA, giao ngay', en: 'ICAO CORSIA, spot', zh: '国际民航组织 CORSIA，现货' },
    source: { vi: 'Fastmarkets, giá giao ngay 18/11/2026', en: 'Fastmarkets, spot 18 Nov 2026', zh: 'Fastmarkets，2026 年 11 月 18 日现货' },
    sourceUrl: 'https://greencalculus.com/data/carbon-credit-prices/',
    note: { vi: 'Các hãng bay quốc tế (kể cả Vietnam Airlines, Vietjet) phải bù trừ phần phát thải tăng thêm bằng tín chỉ đủ điều kiện CORSIA. Tín chỉ cần thư cho phép (LoA) và điều chỉnh tương ứng của nước chủ nhà.', en: 'International airlines (Vietnam Airlines and Vietjet included) must offset emissions growth with CORSIA-eligible units, which need a host-country letter of authorisation and corresponding adjustment.', zh: '国际航空公司（包括越南航空、越捷航空）须用 CORSIA 合格单位抵消排放增长，这些单位需东道国授权书和相应调整。' },
  },
  {
    symbol: 'CO2:BIOCHAR',
    code: 'CORC',
    group: 'voluntary',
    kind: 'reference',
    currency: 'EUR',
    refPrice: 120.67,
    refAsOf: '2026-06-30',
    spreadPct: 10,
    maxLeverage: 1,
    canShort: false,
    color: '#44403C',
    name: { vi: 'Tín chỉ hấp thụ bền vững từ than sinh học (biochar)', en: 'Durable removal from biochar (CORC)', zh: '生物炭持久清除信用（CORC）' },
    market: { vi: 'Puro.earth (chỉ số Nasdaq CORC)', en: 'Puro.earth (Nasdaq CORC index)', zh: 'Puro.earth（纳斯达克 CORC 指数）' },
    source: { vi: 'Chỉ số Nasdaq CORC biochar, tháng 6/2026', en: 'Nasdaq CORC biochar index, June 2026', zh: '纳斯达克 CORC 生物炭指数，2026 年 6 月' },
    sourceUrl: 'https://www.senken.io/academy/understanding-carbon-markets/carbon-credit-price',
    note: { vi: 'Carbon được khóa trong than sinh học hàng trăm năm nên đắt gấp nhiều lần tín chỉ rừng. Việt Nam có nhiều phụ phẩm (trấu, rơm, vỏ cà phê) để làm biochar.', en: 'Carbon locked in biochar for centuries, so it costs many times more than forest credits. Vietnam has plenty of feedstock (rice husk, straw, coffee husk).', zh: '碳可在生物炭中封存数百年，因此价格是林业信用的数倍。越南拥有大量原料（稻壳、秸秆、咖啡壳）。' },
  },
  {
    symbol: 'CO2:VNTREE',
    code: 'VNE-TREE',
    group: 'project',
    kind: 'reference',
    currency: 'VND',
    refPrice: 450000,
    refAsOf: '2026-12-19',
    spreadPct: 5,
    maxLeverage: 1,
    canShort: false,
    color: '#16A34A',
    name: { vi: 'Tín chỉ rừng trồng Yêu Trồng Cây (mô phỏng)', en: 'Yeu Trong Cay reforestation credit (simulated)', zh: 'Yeu Trong Cay 造林信用（模拟）' },
    market: { vi: 'Dự án mô phỏng VNEconomics', en: 'VNEconomics simulated project', zh: 'VNEconomics 模拟项目' },
    source: { vi: 'Giá do VNEconomics đặt cho mô phỏng, tham chiếu tín chỉ ARR quốc tế', en: 'Price set by VNEconomics for the simulation, benchmarked to international ARR credits', zh: '价格由 VNEconomics 为模拟设定，参考国际 ARR 信用' },
    sourceUrl: 'https://vneconomics.com/mo-phong/san-tin-chi-carbon/',
    note: { vi: 'Dùng để thực hành khử tín chỉ cho dự án Yêu Trồng Cây. Không phải tín chỉ được cấp bởi tiêu chuẩn nào, không có giá trị pháp lý.', en: 'For practising retirement for the Yeu Trong Cay project. Not issued under any standard; no legal value.', zh: '用于为 Yeu Trong Cay 项目练习注销。并非任何标准签发的信用，无法律效力。' },
  },
  {
    symbol: 'CO2:MANGROVE',
    code: 'MANGROVE',
    group: 'project',
    kind: 'reference',
    currency: 'VND',
    refPrice: 650000,
    refAsOf: '2026-12-19',
    spreadPct: 5,
    maxLeverage: 1,
    canShort: false,
    color: '#0D9488',
    name: { vi: 'Tín chỉ carbon xanh rừng ngập mặn ĐBSCL (mô phỏng)', en: 'Mekong mangrove blue carbon (simulated)', zh: '湄公河红树林蓝碳（模拟）' },
    market: { vi: 'Dự án mô phỏng VNEconomics', en: 'VNEconomics simulated project', zh: 'VNEconomics 模拟项目' },
    source: { vi: 'Giá do VNEconomics đặt cho mô phỏng; carbon xanh thường bán cao hơn tín chỉ rừng trên cạn', en: 'Price set by VNEconomics for the simulation; blue carbon usually sells above land-forest credits', zh: '价格由 VNEconomics 为模拟设定；蓝碳通常高于陆地森林信用' },
    sourceUrl: 'https://vneconomics.com/mo-phong/san-tin-chi-carbon/',
    note: { vi: 'Rừng ngập mặn lưu trữ carbon trong đất bùn nhiều gấp 3–5 lần rừng nhiệt đới trên cạn tính theo diện tích, và chắn sóng, chống xâm nhập mặn.', en: 'Mangroves store 3–5 times more carbon per hectare than tropical land forests, mostly in their soil, and protect coasts from waves and salinity.', zh: '红树林单位面积储碳量是热带陆地森林的 3–5 倍（主要在土壤中），并可防浪、抵御盐水入侵。' },
  },
];

const BY_SYMBOL = new Map(CARBON_INSTRUMENTS.map((c) => [c.symbol, c]));

export function instrumentOf(symbol: string): CarbonInstrument | undefined {
  return BY_SYMBOL.get(symbol);
}

/** Old random-walk board symbols (VNETREE, EUETS…): positions close at entry, never at a new price. */
export function isLegacySymbol(symbol: string): boolean {
  return !symbol.startsWith('CO2:');
}

/** CBAM certificate prices published by the European Commission (EUR/tCO2e). */
export const CBAM_PRICES: Array<{ quarter: string; eur: number; published: string }> = [
  { quarter: 'Q1/2026', eur: 75.36, published: '2026-04-07' },
  { quarter: 'Q2/2026', eur: 75.28, published: '2026-07-06' },
  { quarter: 'Q3/2026', eur: 82.32, published: '2026-10-05' },
];

/** Fallback VND per unit, Yahoo Finance 18–19/12/2026, until the live rates arrive. */
export const DEFAULT_FX_VND: Record<CarbonCurrency, number> = { VND: 1, USD: 26045, EUR: 27771, GBP: 33256, CNY: 3884 };
export const FX_FEED_IDS: Record<Exclude<CarbonCurrency, 'VND'>, string> = { USD: 'USDVND', EUR: 'EURVND', GBP: 'GBPVND', CNY: 'CNYVND' };

/* ---------------- Feed quotes ---------------- */

export interface RawCarbonItem {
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
  currency?: string;
}

export interface CarbonFeedData {
  items: RawCarbonItem[];
  live: boolean;
  updatedAt: string;
  source?: string;
}

export interface FeedQuote {
  id: string;
  price: number;
  prev: number;
  high: number;
  low: number;
  high52: number;
  low52: number;
  time: number;
  spark: number[];
  stale: boolean;
}

export function normalizeItem(raw: RawCarbonItem | null | undefined): FeedQuote | null {
  if (!raw || typeof raw.id !== 'string' || !(Number(raw.price) > 0)) return null;
  const k = (v?: number | null) => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : 0);
  const price = Number(raw.price);
  return {
    id: raw.id,
    price,
    prev: k(raw.prevClose) || price,
    high: Math.max(k(raw.high), price),
    low: Math.min(k(raw.low) || price, price),
    high52: Math.max(k(raw.high52), price),
    low52: Math.min(k(raw.low52) || price, price),
    time: Number(raw.time) || 0,
    spark: (raw.spark || []).filter((v) => typeof v === 'number' && v > 0),
    stale: Boolean(raw.stale),
  };
}

/** Items by id. The EUA keeps the fresher of London (EUA) and Milan (EUA_MI). */
export function feedById(data: CarbonFeedData | null | undefined): Record<string, FeedQuote> {
  const out: Record<string, FeedQuote> = {};
  for (const r of data?.items || []) {
    const q = normalizeItem(r);
    if (q) out[q.id] = q;
  }
  const mi = out.EUA_MI;
  if (mi && (!out.EUA || mi.time > out.EUA.time)) out.EUA = { ...mi, id: 'EUA' };
  delete out.EUA_MI;
  return out;
}

export function fxVnd(feed: Record<string, FeedQuote>): Record<CarbonCurrency, number> {
  const out = { ...DEFAULT_FX_VND };
  for (const [cur, id] of Object.entries(FX_FEED_IDS) as Array<[Exclude<CarbonCurrency, 'VND'>, string]>) {
    const px = feed[id]?.price;
    if (px && px > 0) out[cur] = px;
  }
  return out;
}

/* ---------------- Instrument prices ---------------- */

export interface CarbonQuote {
  symbol: string;
  /** price per tCO2e in the instrument's currency */
  native: number;
  prevNative: number;
  highNative: number;
  lowNative: number;
  changePct: number;
  vnd: number;
  /** ledger price: VNE per tCO2e */
  vne: number;
  /** epoch seconds of the underlying print (0 for reference prices) */
  time: number;
  /** price came from the feed (live or proxy) rather than the stored reference */
  fromFeed: boolean;
  spark: number[];
}

const r4 = (v: number) => Number(v.toFixed(4));

export function quoteFor(c: CarbonInstrument, feed: Record<string, FeedQuote>, fx: Record<CarbonCurrency, number>): CarbonQuote {
  const rate = fx[c.currency] || DEFAULT_FX_VND[c.currency];
  let native = c.refPrice;
  let prev = c.refPrice;
  let high = c.refPrice;
  let low = c.refPrice;
  let time = 0;
  let fromFeed = false;
  let spark: number[] = [];
  const f = c.feedId ? feed[c.feedId] : undefined;
  if (f && c.kind === 'live') {
    native = f.price;
    prev = f.prev;
    high = f.high;
    low = f.low;
    time = f.time;
    spark = f.spark;
    fromFeed = true;
  } else if (f && c.kind === 'proxy' && c.proxyAnchor) {
    const k = c.refPrice / c.proxyAnchor;
    native = f.price * k;
    prev = f.prev * k;
    high = f.high * k;
    low = f.low * k;
    time = f.time;
    spark = f.spark.map((v) => r4(v * k));
    fromFeed = true;
  }
  const vnd = native * rate;
  return {
    symbol: c.symbol,
    native: r4(native),
    prevNative: r4(prev),
    highNative: r4(high),
    lowNative: r4(low),
    changePct: prev > 0 ? Number((((native - prev) / prev) * 100).toFixed(2)) : 0,
    vnd: Math.round(vnd),
    vne: Number((vnd * VNE_PER_VND).toFixed(3)),
    time,
    fromFeed,
    spark,
  };
}

export function allQuotes(feed: Record<string, FeedQuote>, fx: Record<CarbonCurrency, number>): Record<string, CarbonQuote> {
  const out: Record<string, CarbonQuote> = {};
  for (const c of CARBON_INSTRUMENTS) out[c.symbol] = quoteFor(c, feed, fx);
  return out;
}

/* ---------------- Trading rules ---------------- */

/** A live print older than this, during the session, is too old to trade on. The EUA ETC prints rarely. */
export const MAX_LIVE_AGE_SEC = 8 * 3600;

export function sessionOf(c: CarbonInstrument, now: Date): SessionStatus | null {
  return c.schedule ? scheduleStatus(c.schedule, now) : null;
}

/**
 * Market orders: reference prices always trade against the VNEconomics dealer; live and proxy
 * prices only while their exchange is open and the print is recent.
 */
export function isTradable(c: CarbonInstrument, q: CarbonQuote | undefined, now: Date, feedFresh: boolean): boolean {
  if (!q || !(q.vne > 0)) return false;
  if (c.kind === 'reference') return true;
  if (!feedFresh || !q.fromFeed) return false;
  const s = sessionOf(c, now);
  if (s && !s.open) return false;
  return now.getTime() / 1000 - q.time <= MAX_LIVE_AGE_SEC;
}

/** Limit orders only make sense where the price moves. */
export function supportsLimit(c: CarbonInstrument): boolean {
  return c.kind !== 'reference';
}

export function leverageChoices(c: CarbonInstrument): Array<1 | 2 | 5> {
  return ([1, 2, 5] as const).filter((l) => l <= c.maxLeverage);
}

/* ---------------- Dealer book ---------------- */

export interface CarbonBookLevel {
  price: number;
  tons: number;
}

export interface CarbonBook {
  bid: number;
  ask: number;
  spreadPct: number;
  asks: CarbonBookLevel[];
  bids: CarbonBookLevel[];
}

function seeded(seed: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h ^= h << 13;
    h ^= h >>> 17;
    h ^= h << 5;
    return ((h >>> 0) % 10000) / 10000;
  };
}

/** Price step in VNE: finer for cheap credits. */
export function tickVne(mid: number): number {
  return mid >= 1000 ? 1 : mid >= 100 ? 0.1 : 0.01;
}

function roundTo(v: number, step: number, mode: 'round' | 'floor' | 'ceil' = 'round'): number {
  const f = mode === 'floor' ? Math.floor : mode === 'ceil' ? Math.ceil : Math.round;
  const d = step >= 1 ? 0 : step >= 0.1 ? 1 : 2;
  return Number((f(v / step + 1e-9) * step).toFixed(d));
}

/** Illustrative dealer quotes in VNE/tCO2e: mid ± half the instrument's spread, 5 levels a side. */
export function dealerBook(c: CarbonInstrument, midVne: number, seed: string, levels = 5): CarbonBook {
  const tick = tickVne(midVne);
  const half = Math.max(tick, (midVne * c.spreadPct) / 200);
  const bid = roundTo(midVne - half, tick, 'floor');
  const ask = Math.max(roundTo(midVne + half, tick, 'ceil'), roundTo(bid + tick, tick));
  const step = Math.max(tick, roundTo(half / 2, tick, 'ceil'));
  const rnd = seeded(seed);
  const unit = c.group === 'compliance' ? (c.kind === 'reference' && c.currency === 'VND' ? 50 : 500) : c.group === 'voluntary' ? 100 : 20;
  const asks: CarbonBookLevel[] = [];
  const bids: CarbonBookLevel[] = [];
  for (let i = 0; i < levels; i++) {
    asks.push({ price: roundTo(ask + i * step, tick), tons: unit * (1 + Math.floor(rnd() * (2 + i * 2))) });
    bids.push({ price: roundTo(Math.max(tick, bid - i * step), tick), tons: unit * (1 + Math.floor(rnd() * (2 + i * 2))) });
  }
  return { bid, ask, spreadPct: Number((((ask - bid) / ((ask + bid) / 2)) * 100).toFixed(2)), asks, bids };
}

export function marketFill(book: CarbonBook, side: OrderSide): number {
  return side === 'long' ? book.ask : book.bid;
}

/** VNE margin for a ticket of `tons` at `price` with leverage (the ledger takes the fee out of it). */
export function marginForTons(tons: number, priceVne: number, leverage: number): number {
  if (!(tons > 0) || !(priceVne > 0) || !(leverage > 0)) return 0;
  return Math.ceil((tons * priceVne) / leverage);
}

/* ---------------- Retirement ---------------- */

/** Assumed uptake of one mature tree per year (kg CO2), only to make tonnes tangible. */
export const KG_CO2_PER_TREE_YEAR = 22;

export function treesForTons(tons: number): number {
  return tons > 0 ? Math.max(1, Math.round((tons * 1000) / KG_CO2_PER_TREE_YEAR)) : 0;
}

/** Only a fully paid long can be retired: no leverage (borrowed tonnes) and no short. */
export function canRetire(p: { side: OrderSide; leverage: number; marketKind: string }): boolean {
  return p.marketKind === 'carbon' && p.side === 'long' && p.leverage === 1;
}

/** ESG bonus: 5% of the credit's value at entry, at most 15 VNE, at most 3 bonuses a day. */
export const RETIRE_BONUS_CAP_VNE = 15;
export const RETIRE_BONUS_PER_DAY = 3;

export function retireBonusVne(marginVne: number, bonusesToday: number): number {
  if (bonusesToday >= RETIRE_BONUS_PER_DAY) return 0;
  return Math.min(RETIRE_BONUS_CAP_VNE, Math.floor(marginVne * 0.05));
}

/** Serial printed on the simulated retirement certificate, e.g. VNE-VN25-20261219-AB12. */
export function retirementSerial(code: string, isoDate: string, salt: string): string {
  const d = isoDate.slice(0, 10).replace(/-/g, '');
  const h = Math.floor(seeded(`${code}|${isoDate}|${salt}`)() * 36 ** 4)
    .toString(36)
    .toUpperCase()
    .padStart(4, '0');
  return `VNE-${code.replace(/[^A-Z0-9]/gi, '').toUpperCase()}-${d}-${h}`;
}

/* ---------------- Vietnam compliance simulator ---------------- */

export interface Sector {
  id: 'coal' | 'bfbof' | 'eaf' | 'cement';
  name: Tri;
  unit: Tri;
  output: number;
  outputMin: number;
  outputMax: number;
  /** actual emission intensity, tCO2 per unit of output (illustrative default) */
  intensity: number;
  /** allocation benchmark, tCO2 per unit of output (illustrative, not the official figure) */
  benchmark: number;
  intensityMin: number;
  intensityMax: number;
  example: Tri;
}

export const SECTORS: Sector[] = [
  {
    id: 'coal',
    name: { vi: 'Nhiệt điện than', en: 'Coal power', zh: '燃煤发电' },
    unit: { vi: 'MWh', en: 'MWh', zh: '兆瓦时' },
    output: 3_600_000,
    outputMin: 500_000,
    outputMax: 10_000_000,
    intensity: 0.92,
    benchmark: 0.89,
    intensityMin: 0.7,
    intensityMax: 1.2,
    example: { vi: 'Nhà máy 600 MW chạy khoảng 6.000 giờ/năm', en: 'A 600 MW plant running about 6,000 hours a year', zh: '一座 600 兆瓦电厂，年运行约 6,000 小时' },
  },
  {
    id: 'bfbof',
    name: { vi: 'Thép lò cao (BF-BOF)', en: 'Blast-furnace steel (BF-BOF)', zh: '高炉转炉钢（BF-BOF）' },
    unit: { vi: 'tấn thép thô', en: 't crude steel', zh: '吨粗钢' },
    output: 2_000_000,
    outputMin: 200_000,
    outputMax: 10_000_000,
    intensity: 2.05,
    benchmark: 1.95,
    intensityMin: 1.4,
    intensityMax: 2.6,
    example: { vi: 'Khu liên hợp gang thép quy mô 2 triệu tấn/năm', en: 'An integrated steelworks making 2 Mt a year', zh: '年产 200 万吨的钢铁联合企业' },
  },
  {
    id: 'eaf',
    name: { vi: 'Thép lò điện (EAF)', en: 'Electric-arc steel (EAF)', zh: '电弧炉钢（EAF）' },
    unit: { vi: 'tấn thép thô', en: 't crude steel', zh: '吨粗钢' },
    output: 800_000,
    outputMin: 100_000,
    outputMax: 3_000_000,
    intensity: 0.42,
    benchmark: 0.45,
    intensityMin: 0.2,
    intensityMax: 0.8,
    example: { vi: 'Nhà máy luyện thép phế liệu bằng lò điện', en: 'A scrap-based electric-arc mill', zh: '以废钢为原料的电弧炉钢厂' },
  },
  {
    id: 'cement',
    name: { vi: 'Xi măng', en: 'Cement', zh: '水泥' },
    unit: { vi: 'tấn xi măng', en: 't cement', zh: '吨水泥' },
    output: 3_000_000,
    outputMin: 300_000,
    outputMax: 10_000_000,
    intensity: 0.68,
    benchmark: 0.65,
    intensityMin: 0.45,
    intensityMax: 0.95,
    example: { vi: 'Nhà máy xi măng lò quay công suất 3 triệu tấn/năm', en: 'A 3 Mt/year rotary-kiln cement plant', zh: '年产 300 万吨的回转窑水泥厂' },
  },
];

/** Decision 263/QĐ-TTg and the carbon-market scheme: offsets ≤ 30% of the quota, borrowing ≤ 15%. */
export const OFFSET_CAP_PCT = 30;
export const BORROW_CAP_PCT = 15;

export interface ComplianceInput {
  output: number;
  intensity: number;
  benchmark: number;
  allowanceVnd: number;
  offsetVnd: number;
  offsetPct: number;
  borrowPct: number;
  euaVnd: number;
}

export interface ComplianceResult {
  quota: number;
  emissions: number;
  /** emissions − quota: positive = shortfall, negative = surplus */
  gap: number;
  offsetUsed: number;
  borrowed: number;
  bought: number;
  costVnd: number;
  costAllAllowancesVnd: number;
  savingVnd: number;
  surplus: number;
  surplusValueVnd: number;
  costPerUnitVnd: number;
  /** the same shortfall priced at the EU allowance price */
  euCostVnd: number;
}

export function computeCompliance(i: ComplianceInput): ComplianceResult {
  const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : lo));
  const output = Math.max(0, i.output);
  const quota = output * Math.max(0, i.benchmark);
  const emissions = output * Math.max(0, i.intensity);
  const gap = emissions - quota;
  const short = Math.max(0, gap);
  const offsetUsed = Math.min(short, (quota * clamp(i.offsetPct, 0, OFFSET_CAP_PCT)) / 100);
  const borrowed = Math.min(short - offsetUsed, (quota * clamp(i.borrowPct, 0, BORROW_CAP_PCT)) / 100);
  const bought = short - offsetUsed - borrowed;
  const costVnd = bought * i.allowanceVnd + offsetUsed * i.offsetVnd;
  const costAllAllowancesVnd = short * i.allowanceVnd;
  const surplus = Math.max(0, -gap);
  return {
    quota: Math.round(quota),
    emissions: Math.round(emissions),
    gap: Math.round(gap),
    offsetUsed: Math.round(offsetUsed),
    borrowed: Math.round(borrowed),
    bought: Math.round(bought),
    costVnd: Math.round(costVnd),
    costAllAllowancesVnd: Math.round(costAllAllowancesVnd),
    savingVnd: Math.round(costAllAllowancesVnd - costVnd),
    surplus: Math.round(surplus),
    surplusValueVnd: Math.round(surplus * i.allowanceVnd),
    costPerUnitVnd: output > 0 ? Math.round(costVnd / output) : 0,
    euCostVnd: Math.round(short * i.euaVnd),
  };
}

/* ---------------- EU CBAM calculator ---------------- */

export interface CbamProduct {
  id: 'steel_bf' | 'steel_eaf' | 'cement' | 'aluminium' | 'fertiliser';
  name: Tri;
  /** illustrative embedded emissions, tCO2e per tonne of product */
  intensity: number;
}

export const CBAM_PRODUCTS: CbamProduct[] = [
  { id: 'steel_bf', name: { vi: 'Thép (lò cao)', en: 'Steel (blast furnace)', zh: '钢铁（高炉）' }, intensity: 2.1 },
  { id: 'steel_eaf', name: { vi: 'Thép (lò điện)', en: 'Steel (electric arc)', zh: '钢铁（电弧炉）' }, intensity: 0.7 },
  { id: 'cement', name: { vi: 'Xi măng', en: 'Cement', zh: '水泥' }, intensity: 0.7 },
  { id: 'aluminium', name: { vi: 'Nhôm thỏi', en: 'Unwrought aluminium', zh: '原铝' }, intensity: 1.6 },
  { id: 'fertiliser', name: { vi: 'Phân đạm (amoniac, urê)', en: 'Nitrogen fertiliser (ammonia, urea)', zh: '氮肥（氨、尿素）' }, intensity: 2.4 },
];

/** EU ETS free allocation for CBAM sectors, % of benchmark (Directive 2003/87/EC Art. 10a(1a)). */
export const FREE_ALLOCATION_PCT: Record<number, number> = {
  2026: 97.5,
  2027: 95,
  2028: 90,
  2029: 77.5,
  2030: 51.5,
  2031: 39,
  2032: 26.5,
  2033: 14,
  2034: 0,
};

export const CBAM_YEARS = Object.keys(FREE_ALLOCATION_PCT).map(Number);

/** Share of embedded emissions that needs CBAM certificates in a year. */
export function cbamCoveragePct(year: number): number {
  const y = Math.min(2034, Math.max(2026, Math.round(year)));
  return Number((100 - FREE_ALLOCATION_PCT[y]).toFixed(1));
}

/** Annual de minimis: importers bringing in 50 t of CBAM goods or less a year are exempt. */
export const CBAM_DE_MINIMIS_TONNES = 50;

export interface CbamInput {
  tonnes: number;
  intensity: number;
  year: number;
  cbamEur: number;
  eurVnd: number;
  /** carbon price effectively paid in Vietnam, VND/tCO2e (0 when allowances are free) */
  paidVnd: number;
}

export interface CbamResult {
  embedded: number;
  coveragePct: number;
  certificates: number;
  grossEur: number;
  deductionEur: number;
  netEur: number;
  netVnd: number;
  perTonneProductVnd: number;
  exempt: boolean;
}

export function computeCbam(i: CbamInput): CbamResult {
  const tonnes = Math.max(0, i.tonnes);
  const embedded = tonnes * Math.max(0, i.intensity);
  const coveragePct = cbamCoveragePct(i.year);
  const certificates = (embedded * coveragePct) / 100;
  const grossEur = certificates * Math.max(0, i.cbamEur);
  const paidEur = i.eurVnd > 0 ? Math.max(0, i.paidVnd) / i.eurVnd : 0;
  const deductionEur = Math.min(grossEur, certificates * paidEur);
  const exempt = tonnes <= CBAM_DE_MINIMIS_TONNES;
  const netEur = exempt ? 0 : grossEur - deductionEur;
  const netVnd = netEur * i.eurVnd;
  return {
    embedded: Math.round(embedded),
    coveragePct,
    certificates: Math.round(certificates),
    grossEur: Math.round(grossEur),
    deductionEur: Math.round(deductionEur),
    netEur: Math.round(netEur),
    netVnd: Math.round(netVnd),
    perTonneProductVnd: tonnes > 0 ? Math.round(netVnd / tonnes) : 0,
    exempt,
  };
}

/* ---------------- Formatting ---------------- */

export function locOf(lang: CarbonLang): string {
  return lang === 'vi' ? 'vi-VN' : lang === 'zh' ? 'zh-CN' : 'en-US';
}

const SYMBOLS: Record<CarbonCurrency, string> = { VND: '₫', EUR: '€', GBP: '£', USD: '$', CNY: '¥' };

export function formatNative(v: number, cur: CarbonCurrency, lang: CarbonLang): string {
  if (!(v > 0)) return '—';
  const d = cur === 'VND' ? 0 : 2;
  const n = v.toLocaleString(locOf(lang), { minimumFractionDigits: d, maximumFractionDigits: d });
  return cur === 'VND' ? `${n} ${SYMBOLS.VND}` : `${SYMBOLS[cur]}${n}`;
}

export function formatVnd(v: number, lang: CarbonLang): string {
  return `${Math.round(v).toLocaleString(locOf(lang))} ₫`;
}

/** Large VND amounts in words: 1,2 tỷ / 1.2 bn / 12 亿. */
export function formatVndShort(v: number, lang: CarbonLang): string {
  const a = Math.abs(v);
  const sign = v < 0 ? '−' : '';
  const loc = locOf(lang);
  const f = (x: number) => x.toLocaleString(loc, { maximumFractionDigits: x >= 100 ? 0 : 1 });
  if (lang === 'zh') {
    if (a >= 1e8) return `${sign}${f(a / 1e8)} 亿越南盾`;
    if (a >= 1e4) return `${sign}${f(a / 1e4)} 万越南盾`;
    return `${sign}${Math.round(a).toLocaleString(loc)} 越南盾`;
  }
  if (lang === 'en') {
    if (a >= 1e9) return `${sign}VND ${f(a / 1e9)} bn`;
    if (a >= 1e6) return `${sign}VND ${f(a / 1e6)} m`;
    return `${sign}VND ${Math.round(a).toLocaleString(loc)}`;
  }
  if (a >= 1e9) return `${sign}${f(a / 1e9)} tỷ đồng`;
  if (a >= 1e6) return `${sign}${f(a / 1e6)} triệu đồng`;
  return `${sign}${Math.round(a).toLocaleString(loc)} đồng`;
}

export function formatTons(v: number, lang: CarbonLang, digits = 0): string {
  return `${v.toLocaleString(locOf(lang), { maximumFractionDigits: digits })} tCO2e`;
}

export function formatDate(iso: string, lang: CarbonLang): string {
  const [y, m, d] = iso.slice(0, 10).split('-');
  return lang === 'en' ? `${d}/${m}/${y}` : lang === 'zh' ? `${y}年${Number(m)}月${Number(d)}日` : `${d}/${m}/${y}`;
}
