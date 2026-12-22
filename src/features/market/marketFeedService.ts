import { localizeGoldName } from './gold/goldModel.ts';
import type { MarketType } from '../../core/types/index.ts';

export type GoldItemGroup = 'bar' | 'ring' | 'jewelry';

export interface GoldBoardItem {
  id: string;
  name: string;
  karat: string;
  group: GoldItemGroup;
  /** VND per tael (lượng, 37.5 g). */
  buyVnd: number;
  sellVnd: number;
  buyChangeVnd?: number;
  sellChangeVnd?: number;
}

export interface GoldBrandBoard {
  id: string;
  name: string;
  region?: string;
  updatedAt?: string;
  sourceUrl?: string;
  stale?: boolean;
  items: GoldBoardItem[];
}

export interface MarketMenuItem {
  type: MarketType;
  path: string;
  titleVi: string;
  titleEn: string;
  titleZh: string;
  descVi: string;
  descEn: string;
  descZh: string;
  sourceLabel: string;
  accentColor: string;
}

export const MARKET_MENU_ITEMS: MarketMenuItem[] = [
  {
    type: 'overview',
    path: '/thi-truong/',
    titleVi: 'Tổng quan Thị trường',
    titleEn: 'Market Overview',
    titleZh: '市场全景概览',
    descVi: 'Chứng khoán, vàng, crypto, tỷ giá, lãi suất, hàng hóa và DeFi trên một trang: bảng điện 8 chỉ số, điểm tin tự động và bảng so sánh kênh đầu tư nào đang thắng.',
    descEn: 'Stocks, gold, crypto, exchange rates, deposit rates, commodities and DeFi on one page: an eight-figure board, an automatic market brief and a table of which asset is winning.',
    descZh: '股票、黄金、加密货币、汇率、存款利率、大宗商品与 DeFi 一页看全：八大指标速览、自动市场简报与各类资产收益对比。',
    sourceLabel: 'VPS • SJC • Binance • Vietcombank • Yahoo • DefiLlama',
    accentColor: '#146EBE',
  },
  {
    type: 'gold',
    path: '/gia-vang/',
    titleVi: 'Giá vàng hôm nay',
    titleEn: 'Gold Price Today in Vietnam',
    titleZh: '越南今日金价',
    descVi: 'Giá vàng SJC, nhẫn 9999, PNJ cập nhật từ nguồn chính thức; biểu đồ 7 ngày đến 1 năm so với vàng thế giới quy đổi và chênh lệch trong nước.',
    descEn: 'Official SJC bar, 9999 ring and PNJ gold prices with 7-day to 1-year charts against world gold converted to VND, plus the domestic premium.',
    descZh: 'SJC 金条、9999 金戒指与 PNJ 官方金价，7 天至 1 年走势对比国际金价换算及国内溢价。',
    sourceLabel: 'SJC • PNJ • Binance PAXG • Vietcombank',
    accentColor: '#D97706',
  },
  {
    type: 'crypto',
    path: '/gia-crypto/',
    titleVi: 'Giá Bitcoin & tiền mã hóa hôm nay',
    titleEn: 'Bitcoin & Crypto Prices Today',
    titleZh: '今日比特币与加密货币价格',
    descVi: 'Giá Bitcoin, Ethereum và 100 đồng lớn nhất cập nhật từng giây, quy đổi ra tiền đồng, giá USDT P2P, biểu đồ 24 giờ đến 1 năm, bản đồ nhiệt và chỉ số Sợ hãi & Tham lam.',
    descEn: 'Live Bitcoin, Ethereum and top-100 coin prices with VND conversion, USDT P2P rate, 24-hour to 1-year charts, a market heatmap and the Fear & Greed Index.',
    descZh: '比特币、以太坊及前 100 大币种实时价格，越南盾换算、USDT P2P 价格、24 小时至 1 年走势、热力图与恐慌贪婪指数。',
    sourceLabel: 'CoinGecko • Binance • Alternative.me',
    accentColor: '#F59E0B',
  },
  {
    type: 'forex',
    path: '/ty-gia-ngoai-te/',
    titleVi: 'Tỷ giá ngoại tệ hôm nay',
    titleEn: 'Exchange Rates Today',
    titleZh: '今日外汇汇率',
    descVi: 'Tỷ giá USD, Euro, Yên và hơn 20 ngoại tệ tại Vietcombank, BIDV, Techcombank, Eximbank; tìm nơi mua bán được giá nhất, biểu đồ 7 ngày đến 1 năm và máy tính quy đổi.',
    descEn: 'USD, EUR, JPY and 20+ currencies at Vietcombank, BIDV, Techcombank and Eximbank: find the best bank to buy or sell, 7-day to 1-year charts and a converter.',
    descZh: 'Vietcombank、BIDV、Techcombank、Eximbank 的美元、欧元、日元等 20 多种外币牌价：找出最划算的银行，查看 7 天至 1 年走势并换算货币。',
    sourceLabel: 'Vietcombank • BIDV • Techcombank • Eximbank',
    accentColor: '#0D9488',
  },
  {
    type: 'stock',
    path: '/gia-chung-khoan/',
    titleVi: 'Giá chứng khoán hôm nay',
    titleEn: 'Vietnam Stock Market Today',
    titleZh: '今日越南股市行情',
    descVi: 'VN-Index, VN30, HNX, UPCoM trực tiếp; bảng giá toàn bộ cổ phiếu HOSE và HNX, top tăng giảm, khối ngoại mua bán, bản đồ nhiệt theo ngành, biểu đồ 1 ngày đến 5 năm và máy tính lãi lỗ sau phí.',
    descEn: 'Live VN-Index, VN30, HNX and UPCoM; prices for every HOSE and HNX stock, top movers, foreign flows, sector heatmap, 1-day to 5-year charts and an after-fee profit calculator.',
    descZh: '实时 VN-Index、VN30、HNX、UPCoM；HOSE 与 HNX 全部股票行情、涨跌榜、外资买卖、行业热力图、1 日至 5 年走势图及扣费盈亏计算器。',
    sourceLabel: 'VPS • HOSE • HNX',
    accentColor: '#2563EB',
  },
  {
    type: 'funds',
    path: '/quy-mo-etf-trai-phieu/',
    titleVi: 'Quỹ mở, ETF và trái phiếu hôm nay',
    titleEn: 'Vietnam Funds, ETFs and Bonds Today',
    titleZh: '今日越南基金、ETF 与债券',
    descVi: 'So sánh hơn 70 quỹ mở và 21 ETF Việt Nam theo mức tăng giảm 1 tháng đến 5 năm, phí và thanh khoản; lợi suất trái phiếu Chính phủ, lãi suất trái phiếu doanh nghiệp và máy tính tiền nhận về sau phí, thuế.',
    descEn: 'Compare 70+ Vietnamese open-end funds and 21 ETFs by 1-month to 5-year returns, fees and liquidity, with government bond yields, corporate bond coupons and an after-fee, after-tax calculator.',
    descZh: '比较 70 多只越南开放式基金与 21 只 ETF 的 1 个月至 5 年收益、费用与流动性，并提供政府债券收益率、企业债利率及费税后收益计算器。',
    sourceLabel: 'Fmarket • VPS • HNX',
    accentColor: '#4F46E5',
  },
  {
    type: 'interest_rate',
    path: '/lai-suat-ngan-hang/',
    titleVi: 'Lãi suất ngân hàng hôm nay',
    titleEn: 'Bank Interest Rates Today',
    titleZh: '今日越南银行利率',
    descVi: 'So sánh lãi suất tiết kiệm hơn 30 ngân hàng kỳ hạn 1 đến 36 tháng tại quầy và online, xếp hạng theo kỳ hạn, máy tính tiền lãi, đường cong lãi suất, lãi suất điều hành và liên ngân hàng của NHNN, mô phỏng vay mua nhà.',
    descEn: 'Compare 30+ Vietnam bank deposit rates from 1 to 36 months at the counter and online: rankings by term, savings calculator, yield curve, SBV policy and interbank rates, and a mortgage simulator.',
    descZh: '比较 30 多家越南银行 1 至 36 个月柜台与线上存款利率：按期限排名、利息计算器、收益率曲线、国家银行政策利率与银行间利率及房贷模拟器。',
    sourceLabel: 'Techcombank • NHNN (SBV)',
    accentColor: '#059669',
  },
  {
    type: 'agri',
    path: '/gia-nong-san/',
    titleVi: 'Giá nông sản hôm nay',
    titleEn: 'Vietnam Farm Prices Today',
    titleZh: '今日越南农产品价格',
    descVi: 'Giá cà phê, hồ tiêu theo tỉnh, lúa gạo, sầu riêng, trái cây và rau củ trong nước; biểu đồ nhiều năm, tháng nào thường được giá, so với cà phê London và máy tính doanh thu một vụ.',
    descEn: 'Vietnamese coffee and pepper prices by province, paddy and rice, durian, fruit and vegetables, with multi-year charts, seasonality, a London coffee comparison and a harvest revenue calculator.',
    descZh: '越南各省咖啡与胡椒价格、稻谷大米、榴莲、水果与蔬菜，附多年走势、季节规律、伦敦咖啡对比及一季收入计算器。',
    sourceLabel: 'thitruongnongsan.gov.vn • VFA • chocaphe.vn • giatieu.com',
    accentColor: '#4D7C0F',
  },
  {
    type: 'macro',
    path: '/thi-truong/vi-mo-hang-hoa/',
    titleVi: 'Giá hàng hóa & vĩ mô Việt Nam hôm nay',
    titleEn: 'Commodity Prices & Vietnam Macro Today',
    titleZh: '今日大宗商品价格与越南宏观经济',
    descVi: 'Giá dầu Brent, WTI, vàng, đồng, cà phê, gạo và 20 hàng hóa thế giới quy đổi tiền đồng, giá xăng dầu Petrolimex, số liệu GDP, CPI, xuất khẩu, FDI mới nhất của Cục Thống kê, dự báo IMF và so sánh ASEAN.',
    descEn: 'Brent, WTI, gold, copper, coffee, rice and 20 world commodities converted to dong, Petrolimex fuel prices, the latest GSO GDP, CPI, trade and FDI figures, IMF forecasts and an ASEAN comparison.',
    descZh: '布伦特与 WTI 原油、黄金、铜、咖啡、大米等 20 种国际大宗商品 (越南盾换算)、Petrolimex 油价、越南统计局最新 GDP、CPI、贸易与外资数据、IMF 预测及东盟对比。',
    sourceLabel: 'Yahoo Finance • Petrolimex • IMF • World Bank • GSO',
    accentColor: '#7C3AED',
  },
  {
    type: 'fuel',
    path: '/gia-xang-dau/',
    titleVi: 'Giá xăng dầu hôm nay',
    titleEn: 'Fuel Prices in Vietnam Today',
    titleZh: '越南今日油价',
    descVi: 'Giá xăng E10 RON 95, E5 RON 92, dầu diesel và dầu hỏa Petrolimex vùng 1, vùng 2; mức tăng giảm từng kỳ điều hành, biểu đồ gần 2 năm so với giá thế giới, máy tính tiền xăng hằng tháng và tính thử giá khi hết ưu đãi thuế.',
    descEn: 'Petrolimex prices for E10 RON 95, E5 RON 92, diesel and kerosene in zones 1 and 2: the change at every review, a chart of nearly two years against world prices, a monthly fuel cost calculator and a what-if for the end of the tax relief.',
    descZh: 'Petrolimex 一区与二区 E10 RON 95、E5 RON 92 汽油、柴油与煤油价格：每期调价涨跌、近两年走势与国际价格对比、每月油费计算器及税收优惠到期后的价格测算。',
    sourceLabel: 'Petrolimex • Bộ Công Thương • Yahoo Finance',
    accentColor: '#EA580C',
  },
  {
    type: 'defi',
    path: '/thi-truong/defi-onchain/',
    titleVi: 'DeFi & On-chain hôm nay',
    titleEn: 'DeFi & On-chain Data Today',
    titleZh: '今日 DeFi 与链上数据',
    descVi: 'Tổng giá trị khóa (TVL) DeFi toàn cầu, xếp hạng 60 blockchain và 150 giao thức (không tính sàn tập trung), khối lượng DEX, phí giao thức, cung stablecoin, lợi suất DeFi so với lãi tiết kiệm, phí gas Ethereum và phí Bitcoin.',
    descEn: 'Global DeFi TVL, rankings of 60 blockchains and 150 protocols (exchange reserves excluded), DEX volume, protocol fees, stablecoin supply, DeFi yields against Vietnamese deposit rates, Ethereum gas and Bitcoin fees.',
    descZh: '全球 DeFi 总锁仓量 (TVL)、60 条区块链与 150 个协议排名（不含交易所储备）、DEX 成交量、协议费用、稳定币供应、DeFi 收益与越南存款利率对比、以太坊 gas 与比特币手续费。',
    sourceLabel: 'DefiLlama • mempool.space • Ethereum RPC',
    accentColor: '#0284C7',
  },
];

export interface MarketMenuGroup {
  id: string;
  titleVi: string;
  titleEn: string;
  titleZh: string;
  types: MarketType[];
}

/**
 * Các cột của menu Thị trường ('overview' nằm riêng ở hàng đầu menu).
 * Thêm trang mới: thêm mục vào MARKET_MENU_ITEMS rồi thêm type vào đúng một nhóm dưới đây.
 */
export const MARKET_MENU_GROUPS: MarketMenuGroup[] = [
  {
    id: 'invest',
    titleVi: 'Đầu tư & Tiết kiệm',
    titleEn: 'Investing & Savings',
    titleZh: '投资与储蓄',
    types: ['stock', 'funds', 'gold', 'interest_rate'],
  },
  {
    id: 'currency',
    titleVi: 'Tiền tệ & Tài sản số',
    titleEn: 'Currencies & Digital Assets',
    titleZh: '货币与数字资产',
    types: ['forex', 'crypto', 'defi'],
  },
  {
    id: 'commodity',
    titleVi: 'Hàng hóa & Vĩ mô',
    titleEn: 'Commodities & Macro',
    titleZh: '大宗商品与宏观',
    types: ['fuel', 'agri', 'macro'],
  },
];

export function getMarketMenuGroups(): Array<MarketMenuGroup & { items: MarketMenuItem[] }> {
  return MARKET_MENU_GROUPS.map((g) => ({
    ...g,
    items: g.types
      .map((type) => MARKET_MENU_ITEMS.find((m) => m.type === type))
      .filter((m): m is MarketMenuItem => Boolean(m)),
  }));
}

export interface CryptoTicker {
  symbol: string;
  price: number;
  changePercent24h: number;
  high24h: number;
  low24h: number;
  quoteVolume: number;
}

export interface VcbRateItem {
  code: string;
  name: string;
  buyCash: number;
  buyTransfer: number;
  sell: number;
}

export interface BankDepositTerms {
  m1: number;
  m3: number;
  m6: number;
  m12: number;
  m18?: number;
  m24: number;
  m36?: number;
}

export interface BankRateItem extends BankDepositTerms {
  bank: string;
  /** Normalised id from the server (vietcombank, mbbank, cbbank…). */
  key?: string;
  group: string;
  loanAvg?: number | null;
  online?: BankDepositTerms | null;
}

export interface DefiProtocolItem {
  name: string;
  category: string;
  chain: string;
  chains?: string[];
  tvl: number;
  change1d: number;
  change7d: number;
  symbol: string;
}

export interface MacroIndicatorSeries {
  unit: string;
  latest: { year: string; value: number } | null;
  series: { year: string; value: number }[];
}

export interface MarketBundle {
  crypto: {
    tickers: Record<string, CryptoTicker>;
    fearAndGreed: { value: number; classification: string; timestamp: number }[];
    global: {
      totalMarketCapUsd: number;
      totalVolume24hUsd: number;
      btcDominance: number;
      ethDominance: number;
      marketCapChange24h: number;
    } | null;
    updatedAt: string;
    source: string;
  };
  forex: {
    usdVnd: number;
    vcbDate: string;
    vcbRates: VcbRateItem[];
    crossUsd: Record<string, number>;
    updatedAt: string;
    source: string;
  };
  gold: {
    xauUsd: number;
    xauChange24h: number;
    usdVnd: number;
    globalVndPerTael: number;
    sjcReferenceSellVnd: number;
    /** Official SJC bar buy price (VND/tael) when the SJC feed is live. */
    sjcReferenceBuyVnd?: number | null;
    ringSellVnd?: number | null;
    ringBuyVnd?: number | null;
    spreadVnd: number;
    /** True when sjcReferenceSellVnd comes from the official SJC/PNJ board, not an estimate. */
    domesticLive?: boolean;
    domesticStale?: boolean;
    brands?: GoldBrandBoard[];
    vnGoldItems: { name: string; karat: string; buyVnd: number; sellVnd: number; updatedAt: string }[];
    updatedAt: string;
    source: string;
  };
  defi: {
    totalDefiTvlUsd: number;
    topChains: { name: string; tokenSymbol: string; tvl: number }[];
    topProtocols: DefiProtocolItem[];
    updatedAt: string;
    source: string;
  };
  macro: {
    country: string;
    indicators: Record<string, MacroIndicatorSeries>;
    updatedAt: string;
    source: string;
  };
  rates: {
    updatedAt: string;
    sourceDate?: string | null;
    source: string;
    sourceUrl?: string;
    /** false when the server fell back to its last good or built-in table. */
    live?: boolean;
    banks: BankRateItem[];
  };
  updatedAt: string;
}

const DEFAULT_BANK_RATES: BankRateItem[] = [
  { bank: 'Vietcombank', group: 'Big4', m1: 1.6, m3: 1.9, m6: 2.9, m12: 4.6, m24: 4.7, loanAvg: 6.8, online: { m1: 1.6, m3: 1.9, m6: 2.9, m12: 4.6, m24: 4.7 } },
  { bank: 'BIDV', group: 'Big4', m1: 1.7, m3: 2.0, m6: 3.0, m12: 4.7, m24: 4.8, loanAvg: 6.9, online: { m1: 1.9, m3: 2.2, m6: 3.2, m12: 4.8, m24: 4.9 } },
  { bank: 'VietinBank', group: 'Big4', m1: 1.7, m3: 2.0, m6: 3.0, m12: 4.7, m24: 4.8, loanAvg: 6.9, online: { m1: 1.9, m3: 2.2, m6: 3.2, m12: 4.8, m24: 5.0 } },
  { bank: 'Agribank', group: 'Big4', m1: 1.7, m3: 2.1, m6: 3.1, m12: 4.7, m24: 4.8, loanAvg: 6.7, online: { m1: 2.0, m3: 2.4, m6: 3.5, m12: 4.8, m24: 4.9 } },
  { bank: 'Techcombank', group: 'TMCP', m1: 3.15, m3: 3.45, m6: 4.45, m12: 4.95, m24: 5.1, loanAvg: 7.4, online: { m1: 3.35, m3: 3.65, m6: 4.65, m12: 5.15, m24: 5.3 } },
  { bank: 'MB Bank', group: 'TMCP', m1: 3.2, m3: 3.6, m6: 4.5, m12: 5.0, m24: 5.5, loanAvg: 7.3, online: { m1: 3.5, m3: 3.8, m6: 4.7, m12: 5.2, m24: 5.7 } },
  { bank: 'ACB', group: 'TMCP', m1: 2.7, m3: 3.1, m6: 4.2, m12: 4.8, m24: 5.0, loanAvg: 7.5, online: { m1: 3.1, m3: 3.5, m6: 4.5, m12: 5.1, m24: 5.2 } },
  { bank: 'VPBank', group: 'TMCP', m1: 3.5, m3: 3.8, m6: 4.8, m12: 5.3, m24: 5.6, loanAvg: 8.1, online: { m1: 3.7, m3: 4.0, m6: 5.1, m12: 5.5, m24: 5.8 } },
  { bank: 'TPBank', group: 'TMCP', m1: 3.3, m3: 3.6, m6: 4.6, m12: 5.2, m24: 5.5, loanAvg: 7.8, online: { m1: 3.6, m3: 3.9, m6: 4.9, m12: 5.4, m24: 5.7 } },
  { bank: 'HDBank', group: 'TMCP', m1: 3.45, m3: 3.65, m6: 5.0, m12: 5.5, m24: 5.8, loanAvg: 7.9, online: { m1: 3.85, m3: 3.95, m6: 5.3, m12: 5.8, m24: 6.1 } },
  { bank: 'VIB', group: 'TMCP', m1: 3.2, m3: 3.5, m6: 4.5, m12: 5.1, m24: 5.3, loanAvg: 7.6, online: { m1: 3.5, m3: 3.8, m6: 4.8, m12: 5.3, m24: 5.5 } },
  { bank: 'Sacombank', group: 'TMCP', m1: 2.8, m3: 3.2, m6: 4.4, m12: 5.0, m24: 5.2, loanAvg: 7.7, online: { m1: 3.3, m3: 3.6, m6: 4.8, m12: 5.4, m24: 5.6 } },
];

export const FALLBACK_MARKET_BUNDLE: MarketBundle = {
  crypto: {
    tickers: {
      BTCUSDT: { symbol: 'BTCUSDT', price: 94200, changePercent24h: 1.85, high24h: 95100, low24h: 92400, quoteVolume: 2150000000 },
      ETHUSDT: { symbol: 'ETHUSDT', price: 3380, changePercent24h: 2.15, high24h: 3440, low24h: 3290, quoteVolume: 1120000000 },
      ADAUSDT: { symbol: 'ADAUSDT', price: 0.96, changePercent24h: 3.4, high24h: 0.99, low24h: 0.91, quoteVolume: 380000000 },
      SOLUSDT: { symbol: 'SOLUSDT', price: 235, changePercent24h: 1.2, high24h: 242, low24h: 229, quoteVolume: 740000000 },
      BNBUSDT: { symbol: 'BNBUSDT', price: 645, changePercent24h: 0.85, high24h: 655, low24h: 634, quoteVolume: 290000000 },
      XRPUSDT: { symbol: 'XRPUSDT', price: 1.42, changePercent24h: 4.1, high24h: 1.48, low24h: 1.33, quoteVolume: 510000000 },
      PAXGUSDT: { symbol: 'PAXGUSDT', price: 2655, changePercent24h: 0.45, high24h: 2670, low24h: 2635, quoteVolume: 48000000 },
    },
    fearAndGreed: [
      { value: 72, classification: 'Greed', timestamp: Math.floor(Date.now() / 1000) },
      { value: 70, classification: 'Greed', timestamp: Math.floor(Date.now() / 1000) - 86400 },
      { value: 68, classification: 'Greed', timestamp: Math.floor(Date.now() / 1000) - 172800 },
      { value: 64, classification: 'Greed', timestamp: Math.floor(Date.now() / 1000) - 259200 },
      { value: 58, classification: 'Greed', timestamp: Math.floor(Date.now() / 1000) - 345600 },
      { value: 54, classification: 'Neutral', timestamp: Math.floor(Date.now() / 1000) - 432000 },
      { value: 61, classification: 'Greed', timestamp: Math.floor(Date.now() / 1000) - 518400 },
    ],
    global: {
      totalMarketCapUsd: 3240000000000,
      totalVolume24hUsd: 145000000000,
      btcDominance: 57.4,
      ethDominance: 12.6,
      marketCapChange24h: 1.9,
    },
    updatedAt: new Date().toISOString(),
    source: 'Binance Public API • Alternative.me • CoinGecko',
  },
  forex: {
    usdVnd: 25450,
    vcbDate: 'Live Reference',
    vcbRates: [
      { code: 'USD', name: 'US DOLLAR', buyCash: 25150, buyTransfer: 25180, sell: 25450 },
      { code: 'EUR', name: 'EURO', buyCash: 26350, buyTransfer: 26610, sell: 27780 },
      { code: 'GBP', name: 'BRITISH POUND', buyCash: 31580, buyTransfer: 31900, sell: 32920 },
      { code: 'JPY', name: 'JAPANESE YEN', buyCash: 161.2, buyTransfer: 162.8, sell: 170.5 },
      { code: 'SGD', name: 'SINGAPORE DOLLAR', buyCash: 18540, buyTransfer: 18725, sell: 19330 },
      { code: 'AUD', name: 'AUSTRALIAN DOLLAR', buyCash: 16120, buyTransfer: 16280, sell: 16810 },
      { code: 'CNY', name: 'CHINESE YUAN', buyCash: 3440, buyTransfer: 3475, sell: 3585 },
      { code: 'KRW', name: 'SOUTH KOREAN WON', buyCash: 15.8, buyTransfer: 17.5, sell: 19.1 },
    ],
    crossUsd: { USD: 1, VND: 25450, EUR: 0.94, JPY: 153.2, GBP: 0.79, SGD: 1.34, AUD: 1.53, CNY: 7.24 },
    updatedAt: new Date().toISOString(),
    source: 'Vietcombank Official XML • Open ExchangeRate API',
  },
  gold: {
    xauUsd: 3666,
    xauChange24h: 0.17,
    usdVnd: 26320,
    globalVndPerTael: 116330000,
    sjcReferenceSellVnd: 135500000,
    sjcReferenceBuyVnd: 131500000,
    ringSellVnd: 135300000,
    ringBuyVnd: 131300000,
    spreadVnd: 19170000,
    domesticLive: false,
    vnGoldItems: [
      { name: 'Vàng miếng SJC 9999', karat: '999.9 (24K)', buyVnd: 131500000, sellVnd: 135500000, updatedAt: 'Live Ref' },
      { name: 'Nhẫn tròn trơn 9999', karat: '999.9 (24K)', buyVnd: 131300000, sellVnd: 135300000, updatedAt: 'Live Ref' },
      { name: 'Vàng trang sức 999.9', karat: '999.9 (24K)', buyVnd: 130800000, sellVnd: 134800000, updatedAt: 'Live Ref' },
      { name: 'Vàng tây trang sức 18K', karat: '750 (18K)', buyVnd: 91460000, sellVnd: 101260000, updatedAt: 'Live Ref' },
    ],
    updatedAt: new Date().toISOString(),
    source: 'Binance PAXG/XAU • Vietcombank FX',
  },
  defi: {
    totalDefiTvlUsd: 118500000000,
    topChains: [
      { name: 'Ethereum', tokenSymbol: 'ETH', tvl: 62500000000 },
      { name: 'Solana', tokenSymbol: 'SOL', tvl: 8400000000 },
      { name: 'BSC', tokenSymbol: 'BNB', tvl: 5300000000 },
      { name: 'Bitcoin', tokenSymbol: 'BTC', tvl: 4900000000 },
      { name: 'Base', tokenSymbol: 'ETH', tvl: 3400000000 },
      { name: 'Arbitrum', tokenSymbol: 'ARB', tvl: 3100000000 },
      { name: 'Tron', tokenSymbol: 'TRX', tvl: 7200000000 },
      { name: 'Avalanche', tokenSymbol: 'AVAX', tvl: 1450000000 },
      { name: 'Sui', tokenSymbol: 'SUI', tvl: 1320000000 },
      { name: 'Cardano', tokenSymbol: 'ADA', tvl: 485000000 },
    ],
    topProtocols: [
      { name: 'Lido', category: 'Liquid Staking', chain: 'Ethereum', chains: ['Ethereum'], tvl: 28500000000, change1d: 1.2, change7d: 4.1, symbol: 'LDO' },
      { name: 'Aave V3', category: 'Lending', chain: 'Ethereum', chains: ['Ethereum', 'Arbitrum', 'Base'], tvl: 19200000000, change1d: 0.9, change7d: 3.4, symbol: 'AAVE' },
      { name: 'EigenLayer', category: 'Restaking', chain: 'Ethereum', chains: ['Ethereum'], tvl: 14800000000, change1d: 1.5, change7d: 5.0, symbol: 'EIGEN' },
      { name: 'Sky (MakerDAO)', category: 'CDP', chain: 'Ethereum', chains: ['Ethereum'], tvl: 6400000000, change1d: 0.4, change7d: 1.8, symbol: 'SKY' },
      { name: 'Uniswap V3', category: 'Dexes', chain: 'Ethereum', chains: ['Ethereum', 'Arbitrum', 'Base'], tvl: 5200000000, change1d: 1.8, change7d: 6.2, symbol: 'UNI' },
      { name: 'Jito', category: 'Liquid Staking', chain: 'Solana', chains: ['Solana'], tvl: 3100000000, change1d: 2.3, change7d: 7.4, symbol: 'JTO' },
      { name: 'Aerodrome', category: 'Dexes', chain: 'Base', chains: ['Base'], tvl: 1450000000, change1d: 3.1, change7d: 9.2, symbol: 'AERO' },
      { name: 'GMX', category: 'Derivatives', chain: 'Arbitrum', chains: ['Arbitrum', 'Avalanche'], tvl: 680000000, change1d: 0.7, change7d: 2.5, symbol: 'GMX' },
      { name: 'Minswap', category: 'Dexes', chain: 'Cardano', chains: ['Cardano'], tvl: 135000000, change1d: 1.4, change7d: 5.2, symbol: 'MIN' },
    ],
    updatedAt: new Date().toISOString(),
    source: 'DeFiLlama Open API (v2)',
  },
  macro: {
    country: 'VNM',
    indicators: {
      gdpGrowth: { unit: '%', latest: { year: '2024', value: 7.09 }, series: [{ year: '2024', value: 7.09 }, { year: '2023', value: 5.05 }, { year: '2022', value: 8.12 }] },
      cpiInflation: { unit: '%', latest: { year: '2024', value: 3.63 }, series: [{ year: '2024', value: 3.63 }, { year: '2023', value: 3.25 }, { year: '2022', value: 3.16 }] },
      gdpPerCapita: { unit: 'USD', latest: { year: '2024', value: 4700 }, series: [{ year: '2024', value: 4700 }, { year: '2023', value: 4282 }, { year: '2022', value: 4110 }] },
      fdiInflowPctGdp: { unit: '% GDP', latest: { year: '2023', value: 4.3 }, series: [{ year: '2023', value: 4.3 }, { year: '2022', value: 4.36 }] },
      exportsPctGdp: { unit: '% GDP', latest: { year: '2023', value: 87.2 }, series: [{ year: '2023', value: 87.2 }, { year: '2022', value: 93.8 }] },
    },
    updatedAt: new Date().toISOString(),
    source: 'World Bank Open Data API (v2)',
  },
  rates: {
    updatedAt: new Date().toISOString(),
    source: 'VNEconomics Vietnam Banking Rate Benchmark',
    banks: DEFAULT_BANK_RATES,
  },
  updatedAt: new Date().toISOString(),
};

const MARKET_CACHE_KEY = 'vne_market_bundle_v1';
const MARKET_CACHE_TTL_MS = 60_000;

export function getCachedMarketBundle(): MarketBundle {
  try {
    const raw = localStorage.getItem(MARKET_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { data: MarketBundle };
      if (
        parsed?.data?.crypto?.tickers &&
        Array.isArray(parsed?.data?.defi?.topProtocols) &&
        parsed.data.defi.topProtocols.length > 0
      ) {
        return parsed.data;
      }
    }
  } catch {
    // Ignore storage errors
  }
  return FALLBACK_MARKET_BUNDLE;
}

function saveCachedMarketBundle(bundle: MarketBundle): void {
  try {
    localStorage.setItem(MARKET_CACHE_KEY, JSON.stringify({ savedAt: Date.now(), data: bundle }));
  } catch {
    // Ignore storage errors
  }
}

async function fetchDirectPublicFallback(): Promise<MarketBundle> {
  const next: MarketBundle = structuredClone(getCachedMarketBundle());
  const symbols = encodeURIComponent(
    JSON.stringify(['BTCUSDT', 'ETHUSDT', 'ADAUSDT', 'SOLUSDT', 'BNBUSDT', 'XRPUSDT', 'PAXGUSDT']),
  );

  const [binanceRes, erRes, fngRes, llamaRes] = await Promise.allSettled([
    fetch(`https://api.binance.com/api/v3/ticker/24hr?symbols=${symbols}`),
    fetch('https://open.er-api.com/v6/latest/USD'),
    fetch('https://api.alternative.me/fng/?limit=7'),
    fetch('https://api.llama.fi/v2/chains'),
  ]);

  if (binanceRes.status === 'fulfilled' && binanceRes.value.ok) {
    const rows = (await binanceRes.value.json()) as Array<{
      symbol: string;
      lastPrice: string;
      priceChangePercent: string;
      highPrice: string;
      lowPrice: string;
      quoteVolume: string;
    }>;
    if (Array.isArray(rows)) {
      for (const r of rows) {
        next.crypto.tickers[r.symbol] = {
          symbol: r.symbol,
          price: Number(r.lastPrice) || 0,
          changePercent24h: Number(r.priceChangePercent) || 0,
          high24h: Number(r.highPrice) || 0,
          low24h: Number(r.lowPrice) || 0,
          quoteVolume: Number(r.quoteVolume) || 0,
        };
      }
      next.crypto.updatedAt = new Date().toISOString();
    }
  }

  if (erRes.status === 'fulfilled' && erRes.value.ok) {
    const er = (await erRes.value.json()) as { rates?: Record<string, number> };
    if (er?.rates?.VND) {
      next.forex.usdVnd = er.rates.VND;
      next.forex.crossUsd = er.rates;
      next.forex.updatedAt = new Date().toISOString();
    }
  }

  if (fngRes.status === 'fulfilled' && fngRes.value.ok) {
    const fng = (await fngRes.value.json()) as {
      data?: Array<{ value: string; value_classification: string; timestamp: string }>;
    };
    if (Array.isArray(fng?.data)) {
      next.crypto.fearAndGreed = fng.data.map((item) => ({
        value: Number(item.value) || 50,
        classification: item.value_classification || 'Neutral',
        timestamp: Number(item.timestamp) || Math.floor(Date.now() / 1000),
      }));
    }
  }

  if (llamaRes.status === 'fulfilled' && llamaRes.value.ok) {
    const chains = (await llamaRes.value.json()) as Array<{ name: string; tokenSymbol?: string; tvl?: number }>;
    if (Array.isArray(chains)) {
      const sorted = [...chains].sort((a, b) => (b.tvl || 0) - (a.tvl || 0));
      next.defi.totalDefiTvlUsd = sorted.reduce((sum, c) => sum + (c.tvl || 0), 0);
      next.defi.topChains = sorted.slice(0, 12).map((c) => ({
        name: c.name,
        tokenSymbol: c.tokenSymbol || '',
        tvl: c.tvl || 0,
      }));
      if (!Array.isArray(next.defi.topProtocols) || next.defi.topProtocols.length === 0) {
        next.defi.topProtocols = FALLBACK_MARKET_BUNDLE.defi.topProtocols;
      }
      next.defi.updatedAt = new Date().toISOString();
    }
  }

  // Recompute gold conversion from live PAXG + USD/VND
  const paxg = next.crypto.tickers.PAXGUSDT;
  if (paxg && paxg.price > 0) {
    next.gold.xauUsd = paxg.price;
    next.gold.xauChange24h = paxg.changePercent24h;
    next.gold.usdVnd = next.forex.usdVnd;
    next.gold.globalVndPerTael = Math.round(paxg.price * 1.20565303 * next.forex.usdVnd);
    next.gold.sjcReferenceSellVnd = Math.round(next.gold.globalVndPerTael * 1.042);
    next.gold.spreadVnd = next.gold.sjcReferenceSellVnd - next.gold.globalVndPerTael;
    next.gold.updatedAt = new Date().toISOString();
  }

  next.updatedAt = new Date().toISOString();
  saveCachedMarketBundle(next);
  return next;
}

export async function fetchMarketBundle(force = false): Promise<MarketBundle> {
  if (!force) {
    try {
      const raw = localStorage.getItem(MARKET_CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { savedAt: number; data: MarketBundle };
        if (parsed?.savedAt && Date.now() - parsed.savedAt < MARKET_CACHE_TTL_MS && parsed.data?.crypto) {
          return parsed.data;
        }
      }
    } catch {
      // Ignore storage errors
    }
  }

  try {
    const res = await fetch('/api/market_feed.php?feed=all');
    if (res.ok) {
      const json = (await res.json()) as { ok?: boolean; data?: MarketBundle };
      if (json?.ok && json.data?.crypto?.tickers) {
        saveCachedMarketBundle(json.data);
        return json.data;
      }
    }
  } catch {
    // Fallback to direct public endpoints (e.g., during Vite local dev without PHP)
  }

  return fetchDirectPublicFallback();
}

export function subscribeBinanceRealtime(
  symbols: string[],
  onTick: (symbol: string, price: number, changePercent24h: number) => void,
): () => void {
  if (
    typeof WebSocket === 'undefined' ||
    symbols.length === 0 ||
    (typeof window !== 'undefined' && /^\/zh(\/|$)/i.test(window.location.pathname || ''))
  ) {
    return () => {};
  }

  const streams = symbols.map((s) => `${s.toLowerCase()}@ticker`).join('/');
  let ws: WebSocket | null = null;
  let closed = false;
  const pendingTicks = new Map<string, { price: number; pct: number }>();

  const flushTicks = () => {
    if (closed || pendingTicks.size === 0) return;
    if (typeof document !== 'undefined' && document.hidden) return;
    pendingTicks.forEach((val, sym) => {
      onTick(sym, val.price, val.pct);
    });
    pendingTicks.clear();
  };

  // Throttle UI updates to 300ms batches (~3 fps) to avoid 30Hz React re-render storms
  const flushTimer = setInterval(flushTicks, 300);
  const handleVisibility = () => {
    if (typeof document !== 'undefined' && !document.hidden) {
      flushTicks();
    }
  };
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', handleVisibility);
  }

  try {
    ws = new WebSocket(`wss://stream.binance.com:9443/stream?streams=${streams}`);
    ws.onmessage = (event) => {
      if (closed) return;
      try {
        const msg = JSON.parse(String(event.data)) as {
          data?: { s?: string; c?: string; P?: string };
        };
        const d = msg?.data;
        if (d?.s && d.c) {
          const price = Number(d.c);
          const pct = Number(d.P ?? 0);
          if (Number.isFinite(price) && price > 0) {
            pendingTicks.set(d.s, { price, pct: Number.isFinite(pct) ? pct : 0 });
          }
        }
      } catch {
        // Ignore malformed tick
      }
    };
  } catch {
    // Ignore WS connection errors
  }

  return () => {
    closed = true;
    clearInterval(flushTimer);
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', handleVisibility);
    }
    pendingTicks.clear();
    try {
      ws?.close();
    } catch {
      // Ignore
    }
  };
}

export function computeLivePaperPrices(bundle: MarketBundle): Record<'SJC' | 'BTC' | 'ADA' | 'VNINDEX', number> {
  const usdVnd = bundle.forex.usdVnd > 10000 ? bundle.forex.usdVnd : 25450;
  const btcUsd = bundle.crypto.tickers.BTCUSDT?.price || 94200;
  const adaUsd = bundle.crypto.tickers.ADAUSDT?.price || 0.96;
  const sjcVnd = bundle.gold.sjcReferenceSellVnd > 1000000 ? bundle.gold.sjcReferenceSellVnd : 85200000;

  return {
    SJC: Math.round(sjcVnd),
    BTC: Math.round(btcUsd * usdVnd),
    ADA: Math.round(adaUsd * usdVnd),
    VNINDEX: 25400, // Reference ETF VN30 certificate unit in VND
  };
}

export function localizeGoldProductName(name: string, isEn: boolean): string {
  if (!isEn) return name;
  const zh = typeof window !== 'undefined' && /^\/zh(\/|$)/i.test(window.location?.pathname || '');
  return localizeGoldName(name, zh ? 'zh' : 'en');
}
