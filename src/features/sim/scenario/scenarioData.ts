/**
 * Dữ liệu tĩnh & hệ thống lý thuyết cho La bàn Tình huống Đầu tư Cá nhân (/mo-phong/tinh-huong-dau-tu/).
 * 12 kênh đầu tư phổ biến ưu tiên tại Việt Nam (chia 4 nhóm) + 2 hành động bảng cân đối cá nhân,
 * 6 trục tín hiệu vĩ mô đối xứng, 13 kịch bản đơn lẻ, 6 tổ hợp thực tế tại Việt Nam và 6 trụ cột lý thuyết.
 * Văn bản 3 ngôn ngữ VI / EN / ZH.
 */

export interface Tri {
  vi: string;
  en: string;
  zh: string;
}

export const T = (vi: string, en: string, zh: string): Tri => ({ vi, en, zh });

export const SCENARIO_BASE = '/mo-phong/tinh-huong-dau-tu/';

export const SCENARIO_SEO_TITLE = T(
  'Mô phỏng Tình huống Đầu tư Cá nhân: Lãi suất, Vàng, Lạm phát, Tỷ giá | VNEconomics',
  'Personal Investment Scenario Simulator: Rates, Gold, Inflation & FX | VNEconomics',
  '个人投资情景模拟器：利率、黄金、通胀与汇率 | VNEconomics',
);

export const SCENARIO_SEO_DESC = T(
  'La bàn chiến thuật cho nhà đầu tư cá nhân Việt Nam: chọn tình huống đơn lẻ hoặc ghép tổ hợp (lãi suất, vàng, lạm phát, tỷ giá, chứng khoán, tín dụng) để xem nên tăng/giảm kênh nào trong 12 kênh đầu tư, cá nhân hóa theo nợ vay & quỹ khẩn cấp dựa trên cơ sở lý thuyết kinh tế – tài chính.',
  'A tactical compass for Vietnamese individual investors: pick single or combined macro scenarios (rates, gold, inflation, USD/VND, equities, credit) to see what to overweight or underweight across 12 channels, personalized by debt and emergency fund and grounded in economic theory.',
  '面向越南个人投资者的战术罗盘：选择单一或组合宏观情景（利率、黄金、通胀、汇率、股市、信贷），查看 12 类投资渠道应增配或减配的方向，并结合债务与应急基金个性化调整及经济学理论传导解释。',
);

export const SCENARIO_DISCLAIMER = T(
  'Công cụ mô phỏng mang mục đích giáo dục dựa trên các khung lý thuyết kinh tế – tài chính kinh điển (Đồng hồ Đầu tư, Phương trình Fisher, Chiết khấu Dòng tiền, Black-Litterman, Tài chính Hành vi). Kết quả không phải tư vấn đầu tư hay khuyến nghị mua bán mã tài sản cụ thể.',
  'This simulator is for educational use, grounded in established economic and financial frameworks (Investment Clock, Fisher equation, DCF/Duration, Black-Litterman, Behavioral Finance). It is not investment advice or a recommendation to buy or sell any specific asset.',
  '本模拟器仅用于教育目的，基于经典经济与金融理论框架（投资时钟、费雪方程、现金流折现/久期、Black-Litterman 与行为金融学），不构成投资建议或具体资产买卖推荐。',
);

export type ChannelGroupId = 'liquidity' | 'equities' | 'real' | 'alt';

export type ChannelId =
  | 'dep_short'
  | 'dep_long'
  | 'bond'
  | 'etf'
  | 'eq_def'
  | 'eq_gro'
  | 'gold'
  | 'fx'
  | 're_cf'
  | 're_land'
  | 'comm'
  | 'crypto';

export type SignalKey = 'rate' | 'cpi' | 'fx' | 'gold' | 'equity' | 'credit';

export type SignalLevel = -2 | -1 | 0 | 1 | 2;

export type SignalState = Record<SignalKey, SignalLevel>;

export type RatePhase = 'rising' | 'peaking' | 'falling' | 'trough';

export interface ChannelGroupMeta {
  id: ChannelGroupId;
  color: string;
  name: Tri;
  desc: Tri;
}

export interface ChannelMeta {
  id: ChannelId;
  group: ChannelGroupId;
  color: string;
  name: Tri;
  shortName: Tri;
  vnContext: Tri;
  /** Yêu cầu quy mô vốn tối thiểu cao (ví dụ BĐS trực tiếp). */
  needsLargeCapital?: boolean;
  /** Kênh biến động cao cần chặn trần khi thiếu quỹ khẩn cấp / kỳ hạn ngắn. */
  highVolatility?: boolean;
}

export const CHANNEL_GROUPS: ChannelGroupMeta[] = [
  {
    id: 'liquidity',
    color: '#0284C7',
    name: T('Thanh khoản & Thu nhập cố định', 'Liquidity & Fixed Income', '流动性与固定收益'),
    desc: T(
      'Tiền gửi ngắn/dài hạn, quỹ MMF và trái phiếu — đệm an toàn và công cụ đón/khóa chu kỳ lãi suất.',
      'Short/long deposits, MMFs and bonds — liquidity buffer and tools to ride or lock interest-rate cycles.',
      '短期/长期存款、货币基金与债券——安全缓冲与把握利率周期的工具。',
    ),
  },
  {
    id: 'equities',
    color: '#059669',
    name: T('Chứng khoán & Quỹ Cổ phiếu VN', 'Vietnamese Equities & Funds', '越南股票与股票基金'),
    desc: T(
      'ETF chỉ số, cổ phiếu phòng thủ cổ tức cao và cổ phiếu tăng trưởng/chu kỳ trên HOSE, HNX.',
      'Index ETFs, defensive dividend stocks and growth/cyclical stocks on HOSE and HNX.',
      '指数 ETF、高股息防御股与周期成长股（HOSE/HNX）。',
    ),
  },
  {
    id: 'real',
    color: '#D97706',
    name: T('Tài sản Thực & Tích trữ truyền thống', 'Real Assets & Traditional Stores', '实物资产与传统保值渠道'),
    desc: T(
      'Vàng, ngoại tệ mạnh và bất động sản (tách rõ BĐS có dòng tiền thuê với đất nền tăng vốn).',
      'Gold, major foreign currencies and real estate (separating cash-flowing rentals from speculative land).',
      '黄金、强势外币与房地产（区分收租现金流房产与土地投资）。',
    ),
  },
  {
    id: 'alt',
    color: '#7C3AED',
    name: T('Thay thế & Biến động cao', 'Alternatives & High-Beta', '另类与高波动资产'),
    desc: T(
      'Bạc tích trữ/hàng hóa và tài sản số — độ nhạy thanh khoản & lạm phát cao, luôn cần giới hạn tỷ trọng.',
      'Physical silver/commodities and digital assets — high sensitivity to global liquidity and inflation; keep capped.',
      '实物白银/大宗商品与数字资产——对全球流动性与通胀高度敏感，需严控上限。',
    ),
  },
];

export const SCENARIO_CHANNELS: ChannelMeta[] = [
  {
    id: 'dep_short',
    group: 'liquidity',
    color: '#0EA5E9',
    name: T('Tiền gửi ngắn hạn / Quỹ MMF (1–6 tháng)', 'Short-term Deposits / MMF (1–6m)', '短期存款 / 货币基金（1–6 个月）'),
    shortName: T('Tiền gửi ngắn (1\u20116T)', 'Short Deposits', '短期存款'),
    vnContext: T(
      'Thanh khoản cao, phù hợp làm quỹ khẩn cấp và gửi bậc thang (laddering) để đón sóng lãi suất tăng.',
      'High liquidity; ideal for emergency funds and deposit laddering when rates are rising.',
      '流动性高，适合作为应急资金并在加息周期滚动定存。',
    ),
  },
  {
    id: 'dep_long',
    group: 'liquidity',
    color: '#0369A1',
    name: T('Tiền gửi dài hạn (12–36 tháng)', 'Long-term Deposits (12–36m)', '长期定期存款（12–36 个月）'),
    shortName: T('Tiền gửi dài (12\u201136T)', 'Long Deposits', '长期存款'),
    vnContext: T(
      'Công cụ khóa lãi suất đỉnh khi ngân hàng sắp bước vào chu kỳ hạ lãi suất; tránh khóa dài lúc lãi mới bắt đầu tăng.',
      'Locks in peak deposit yields right before a rate-cutting cycle; avoid locking long at the start of a hike cycle.',
      '在利率见顶即将下调时锁定高息；加息初期不宜过早锁定长期限。',
    ),
  },
  {
    id: 'bond',
    group: 'liquidity',
    color: '#1D4ED8',
    name: T('Trái phiếu & Quỹ mở Trái phiếu', 'Bonds & Bond Mutual Funds', '债券与债券开放式基金'),
    shortName: T('Quỹ Trái phiếu', 'Bond Funds', '债券基金'),
    vnContext: T(
      'Hưởng cả trái tức lẫn lãi vốn khi lãi suất giảm (ΔP ≈ −D*·Δy); ưu tiên quỹ mở trái phiếu uy tín, tránh TPDN rủi ro cao.',
      'Captures both coupons and capital gains as yields fall (ΔP ≈ −D*·Δy); prefer reputable bond funds over distressed corporate bonds.',
      '利率下行时兼享票息与资本利得；优先选择信誉良好的债券基金。',
    ),
  },
  {
    id: 'etf',
    group: 'equities',
    color: '#10B981',
    name: T('Quỹ mở Cổ phiếu & ETF nội địa (VN30…)', 'Equity Mutual Funds & Domestic ETFs', '越南股票基金与指数 ETF'),
    shortName: T('Quỹ mở / ETF', 'Equity ETFs', '股票 ETF'),
    vnContext: T(
      'Kênh tích sản thụ động lõi (VN30, VNFIN Lead, quỹ mở cổ phiếu), giảm rủi ro chọn sai mã cổ phiếu đơn lẻ.',
      'Core passive wealth-building vehicle (VN30, equity mutual funds), removing single-stock risk.',
      '核心被动定投工具（VN30、股票基金），分散个股风险。',
    ),
  },
  {
    id: 'eq_def',
    group: 'equities',
    color: '#047857',
    name: T('Cổ phiếu Phòng thủ & Cổ tức (Net Cash)', 'Defensive & High-Dividend Stocks', '防御型与高股息股票'),
    shortName: T('CP Phòng thủ / Cổ tức', 'Defensive Stocks', '防御/高息股'),
    vnContext: T(
      'Điện, nước, hạ tầng thiết yếu, bảo hiểm, doanh nghiệp ít nợ vay và nhiều tiền gửi — chống chịu tốt khi lãi suất cao.',
      'Utilities, insurance, essential services and net-cash firms — resilient when borrowing costs rise.',
      '水电、保险、公用事业及净现金充裕企业，在高利率环境中更具韧性。',
    ),
  },
  {
    id: 'eq_gro',
    group: 'equities',
    color: '#34D399',
    name: T('Cổ phiếu Tăng trưởng & Chu kỳ', 'Growth & Cyclical Stocks', '成长与周期股'),
    shortName: T('CP Tăng trưởng / Chu kỳ', 'Growth Stocks', '成长/周期股'),
    vnContext: T(
      'Ngân hàng, chứng khoán, công nghệ, bán lẻ, xuất khẩu — bứt phá mạnh khi lãi suất giảm và tín dụng mở rộng.',
      'Banks, brokers, tech, retail and exporters — surge when rates fall and credit expands.',
      '银行、券商、科技、零售与出口板块，在降息与信贷扩张期弹性最大。',
    ),
  },
  {
    id: 'gold',
    group: 'real',
    color: '#F59E0B',
    name: T('Vàng (Vàng nhẫn 9999 / Vàng miếng SJC)', 'Gold (9999 Rings / SJC Bars)', '黄金（9999 金戒 / SJC 金条）'),
    shortName: T('Vàng 9999 / SJC', 'Gold', '黄金'),
    vnContext: T(
      'Phòng hộ lãi suất thực âm, lạm phát đình trệ và áp lực tỷ giá VND; lưu ý theo dõi chênh lệch giá nội – ngoại trước khi mua.',
      'Hedges negative real rates, stagflation and VND pressure; watch domestic-vs-world premium before buying.',
      '对冲负实际利率、滞胀与越南盾汇率压力；买入前留意内外盘溢价。',
    ),
  },
  {
    id: 'fx',
    group: 'real',
    color: '#0D9488',
    name: T('Ngoại tệ mạnh (USD / EUR / JPY)', 'Major Foreign Currencies (USD/EUR/JPY)', '强势外币（美元/欧元/日元）'),
    shortName: T('Ngoại tệ (USD)', 'FX (USD)', '外币（美元）'),
    vnContext: T(
      'Bảo vệ sức mua khi tỷ giá USD/VND căng thẳng; lưu ý tại VN lãi suất tiền gửi USD là 0% nên có chi phí cơ hội khi tỷ giá đi ngang.',
      'Protects purchasing power during VND depreciation; note USD deposits in Vietnam pay 0%, creating opportunity cost when FX is flat.',
      '在越南盾贬值压力大时保值；需注意越南美元存款利率为 0%，汇率平稳期存在机会成本。',
    ),
  },
  {
    id: 're_cf',
    group: 'real',
    color: '#EA580C',
    name: T('BĐS Dòng tiền / Ở thực (Căn hộ, Nhà cho thuê)', 'Cash-Flow Real Estate (Rentals / Home)', '现金流房产（公寓/出租房）'),
    shortName: T('BĐS Dòng tiền', 'Rental Real Estate', '收租房产'),
    vnContext: T(
      'Có dòng tiền thuê bù lạm phát dài hạn, thanh khoản tốt hơn đất nền nhưng cần vốn lớn (>1 tỷ) và tránh vay thả nổi quá sức.',
      'Rental yield cushions long-run inflation; more liquid than raw land, yet requires large capital (>1B VND) and prudent leverage.',
      '租金现金流可对冲长期通胀，流动性优于土地，但需较大本金并严控浮动利率杠杆。',
    ),
    needsLargeCapital: true,
  },
  {
    id: 're_land',
    group: 'real',
    color: '#B45309',
    name: T('BĐS Đất nền / Đầu tư tăng vốn', 'Land & Capital-Gain Real Estate', '土地与增值型房产'),
    shortName: T('BĐS Đất nền', 'Land Plots', '土地投资'),
    vnContext: T(
      'Không có dòng tiền thuê (thời lượng rất dài), cực nhạy với lãi suất vay thả nổi, room tín dụng và thanh khoản đóng băng.',
      'Zero rental cash flow (very long duration); highly vulnerable to floating mortgage hikes and credit freezes.',
      '无租金现金流（久期极长），对浮动房贷利率和信贷收紧高度敏感。',
    ),
    needsLargeCapital: true,
    highVolatility: true,
  },
  {
    id: 'comm',
    group: 'alt',
    color: '#9333EA',
    name: T('Bạc tích trữ & Hàng hóa (MXV)', 'Physical Silver & Commodities', '实物白银与大宗商品'),
    shortName: T('Bạc & Hàng hóa', 'Silver & Comm.', '白银/商品'),
    vnContext: T(
      'Bạc miếng/bạc thỏi tích trữ hoặc hàng hóa năng lượng/nông sản qua MXV — phòng hộ lạm phát chi phí đẩy nhưng biên độ dao động mạnh hơn vàng.',
      'Physical silver bars or MXV commodities — hedges cost-push inflation with wider price swings than gold.',
      '实物白银或 MXV 商品——对冲成本推动型通胀，但价格波动大于黄金。',
    ),
    highVolatility: true,
  },
  {
    id: 'crypto',
    group: 'alt',
    color: '#6D28D9',
    name: T('Tài sản số / Crypto (BTC, ETH)', 'Digital Assets / Crypto (BTC, ETH)', '数字资产 / 加密货币（BTC/ETH）'),
    shortName: T('Crypto (BTC/ETH)', 'Crypto', '加密货币'),
    vnContext: T(
      'Độ nhạy thanh khoản toàn cầu (Fed rate, Global M2) cao nhất trong 12 kênh; chỉ nên chiếm phần vốn chấp nhận biến động mạnh.',
      'Highest beta to global liquidity (Fed policy, Global M2); keep strictly within your risk-capital cap.',
      '对全球流动性（美联储利率、M2）弹性最高，仅限风险承受上限内配置。',
    ),
    highVolatility: true,
  },
];

export const CHANNEL_BY_ID: Record<ChannelId, ChannelMeta> = Object.fromEntries(
  SCENARIO_CHANNELS.map((c) => [c.id, c]),
) as Record<ChannelId, ChannelMeta>;

/* ─────────────── 6 Trục Tín hiệu Vĩ mô ─────────────── */

export interface SignalAxisMeta {
  key: SignalKey;
  label: Tri;
  negLabel: Tri;
  posLabel: Tri;
  levels: Record<SignalLevel, Tri>;
}

export const SIGNAL_AXES: SignalAxisMeta[] = [
  {
    key: 'rate',
    label: T('Lãi suất (Điều hành & Huy động)', 'Interest Rates (Policy & Deposit)', '利率（政策与存款利率）'),
    negLabel: T('Giảm mạnh', 'Cutting fast', '大幅降息'),
    posLabel: T('Tăng mạnh', 'Hiking fast', '大幅加息'),
    levels: {
      [-2]: T('Giảm mạnh', 'Sharp cut', '大幅降息'),
      [-1]: T('Đang giảm', 'Easing', '温和降息'),
      [0]: T('Ổn định', 'Neutral', '保持稳定'),
      [1]: T('Đang tăng', 'Tightening', '温和加息'),
      [2]: T('Tăng mạnh', 'Aggressive hike', '大幅加息'),
    },
  },
  {
    key: 'cpi',
    label: T('Lạm phát (CPI)', 'Inflation (CPI)', '通货膨胀（CPI）'),
    negLabel: T('Hạ nhiệt sâu', 'Disinflation', '明显回落'),
    posLabel: T('Tăng vọt', 'Surging', '快速攀升'),
    levels: {
      [-2]: T('Hạ nhiệt sâu', 'Strong disinflation', '显著回落'),
      [-1]: T('Giảm nhẹ', 'Cooling', '温和下行'),
      [0]: T('Trong mục tiêu', 'On target', '处于目标区'),
      [1]: T('Nhích tăng', 'Rising', '温和上升'),
      [2]: T('Tăng vọt', 'High inflation', '大幅攀升'),
    },
  },
  {
    key: 'fx',
    label: T('Tỷ giá USD/VND', 'USD/VND Exchange Rate', '美元/越南盾汇率'),
    negLabel: T('VND mạnh lên', 'VND strengthens', '越南盾走强'),
    posLabel: T('Căng thẳng mạnh', 'VND under pressure', '汇率承压'),
    levels: {
      [-2]: T('VND mạnh lên rõ', 'VND firming', '越南盾走强'),
      [-1]: T('Hạ nhiệt nhẹ', 'Easing slightly', '小幅缓和'),
      [0]: T('Ổn định', 'Stable', '基本稳定'),
      [1]: T('Nhích tăng', 'Ticking up', '小幅承压'),
      [2]: T('Căng thẳng mạnh', 'Sharp pressure', '显著承压'),
    },
  },
  {
    key: 'gold',
    label: T('Xu hướng Giá Vàng', 'Gold Price Trend', '黄金价格趋势'),
    negLabel: T('Giảm sâu', 'Sharp drop', '大幅下跌'),
    posLabel: T('Tăng nóng lập đỉnh', 'Surging to highs', '冲高大涨'),
    levels: {
      [-2]: T('Giảm sâu', 'Sharp sell-off', '大幅下跌'),
      [-1]: T('Điều chỉnh giảm', 'Pulling back', '温和回调'),
      [0]: T('Đi ngang', 'Sideways', '横盘震荡'),
      [1]: T('Tăng rõ nét', 'Trending up', '明显上涨'),
      [2]: T('Tăng nóng lập đỉnh', 'Parabolic rally', '加速冲顶'),
    },
  },
  {
    key: 'equity',
    label: T('Định giá Chứng khoán (P/E, P/B)', 'Equity Valuation (P/E, P/B)', '股市估值（P/E、P/B）'),
    negLabel: T('Hoảng loạn / Đáy rẻ', 'Panic / Cheap', '恐慌低估'),
    posLabel: T('Hưng phấn / Đắt đỏ', 'Euphoric / Stretched', '狂热高估'),
    levels: {
      [-2]: T('Hoảng loạn / Rất rẻ', 'Panic / Deep value', '恐慌极度低估'),
      [-1]: T('Chiết khấu hấp dẫn', 'Discounted', '估值偏低'),
      [0]: T('Hợp lý', 'Fair value', '估值合理'),
      [1]: T('Định giá cao', 'Expensive', '估值偏高'),
      [2]: T('Hưng phấn / Bong bóng', 'Euphoria / Bubble', '狂热泡沫'),
    },
  },
  {
    key: 'credit',
    label: T('Tín dụng & Thanh khoản BĐS', 'Credit & Real Estate Liquidity', '信贷与房地产流动性'),
    negLabel: T('Siết chặt / Đóng băng', 'Credit freeze', '收紧冻结'),
    posLabel: T('Nới lỏng & Đầu tư công', 'Broad easing', '宽松扩张'),
    levels: {
      [-2]: T('Siết chặt / Đóng băng', 'Frozen / Tight', '大幅收紧'),
      [-1]: T('Thận trọng', 'Cautious', '偏紧谨慎'),
      [0]: T('Bình thường', 'Normal', '正常水平'),
      [1]: T('Nới lỏng dần', 'Easing', '逐步宽松'),
      [2]: T('Bơm mạnh & Đầu tư công', 'Strong stimulus', '大力宽松'),
    },
  },
];

export const NEUTRAL_SIGNALS: SignalState = {
  rate: 0,
  cpi: 0,
  fx: 0,
  gold: 0,
  equity: 0,
  credit: 0,
};

/* ─────────────── 13 Kịch bản Đơn lẻ Đối xứng ─────────────── */

export interface SingleScenarioPreset {
  id: string;
  pairId: string;
  direction: 'up' | 'down' | 'special';
  axis: SignalKey;
  title: Tri;
  subtitle: Tri;
  signals: SignalState;
  ratePhase: RatePhase;
}

export const SINGLE_SCENARIOS: SingleScenarioPreset[] = [
  {
    id: 'rate_up',
    pairId: 'rate_down',
    direction: 'up',
    axis: 'rate',
    title: T('Lãi suất ĐANG TĂNG', 'Interest Rates RISING', '利率正在上升'),
    subtitle: T('Đầu & giữa chu kỳ thắt chặt, lãi huy động và lãi vay thả nổi cùng đi lên.', 'Early/mid tightening: deposit and floating loan rates move up.', '加息周期初中期，存款与浮动贷款利率同步上行。'),
    signals: { ...NEUTRAL_SIGNALS, rate: 2 },
    ratePhase: 'rising',
  },
  {
    id: 'rate_peak_cut',
    pairId: 'rate_up',
    direction: 'special',
    axis: 'rate',
    title: T('Lãi suất ĐẠT ĐỈNH, sắp giảm', 'Rates PEAKING, about to cut', '利率见顶、即将下调'),
    subtitle: T('Lãi huy động đang ở vùng cao nhất nhưng lạm phát đã dịu, cơ hội vàng để khóa kỳ hạn dài.', 'Deposit yields are peaking as inflation cools — prime window to lock long tenors.', '存款利率处于高位而通胀放缓，是锁定长期收益的窗口。'),
    signals: { ...NEUTRAL_SIGNALS, rate: -1, cpi: -1 },
    ratePhase: 'peaking',
  },
  {
    id: 'rate_down',
    pairId: 'rate_up',
    direction: 'down',
    axis: 'rate',
    title: T('Lãi suất ĐANG GIẢM', 'Interest Rates FALLING', '利率持续下行'),
    subtitle: T('NHTW hạ lãi suất điều hành, tiền rẻ dần, kênh tiết kiệm kém hấp dẫn hơn.', 'Central bank cuts policy rates; cheap money returns and deposit yields fade.', '央行下调政策利率，资金成本降低，存款吸引力下降。'),
    signals: { ...NEUTRAL_SIGNALS, rate: -2 },
    ratePhase: 'falling',
  },
  {
    id: 'gold_up_macro',
    pairId: 'gold_down',
    direction: 'up',
    axis: 'gold',
    title: T('Vàng TĂNG do lạm phát / tỷ giá', 'Gold RISING on inflation / FX', '黄金因通胀/汇率上涨'),
    subtitle: T('Giá vàng tăng kèm lạm phát cao hơn lãi suất (lãi suất thực âm) hoặc bất ổn địa chính trị.', 'Gold rallies alongside negative real rates, FX stress or geopolitical tension.', '伴随负实际利率、汇率压力或地缘风险推动的金价上涨。'),
    signals: { ...NEUTRAL_SIGNALS, gold: 2, cpi: 1, fx: 1 },
    ratePhase: 'trough',
  },
  {
    id: 'gold_up_fomo',
    pairId: 'gold_down',
    direction: 'special',
    axis: 'gold',
    title: T('Vàng TĂNG NÓNG FOMO (lãi thực dương)', 'Gold FOMO Spike (positive real rates)', '黄金过热追涨（实际利率为正）'),
    subtitle: T('Vàng tăng dựng đứng, chênh lệch nội–ngoại cao trong khi lãi suất thực đang tăng.', 'Parabolic gold rally with wide local premium even as real interest rates climb.', '金价急涨、内外溢价扩大，而实际利率反而走高。'),
    signals: { ...NEUTRAL_SIGNALS, gold: 2, rate: 2, cpi: -1 },
    ratePhase: 'rising',
  },
  {
    id: 'gold_down',
    pairId: 'gold_up_macro',
    direction: 'down',
    axis: 'gold',
    title: T('Vàng GIẢM SÂU khi kinh tế ổn định', 'Gold FALLING in calm growth', '经济趋稳、黄金深跌'),
    subtitle: T('Căng thẳng hạ nhiệt, dòng tiền rời hầm trú ẩn sang tài sản tăng trưởng.', 'Tensions ease and capital rotates out of safe havens into productive assets.', '避险情绪降温，资金从避险资产流向风险增长资产。'),
    signals: { ...NEUTRAL_SIGNALS, gold: -2 },
    ratePhase: 'trough',
  },
  {
    id: 'cpi_up',
    pairId: 'cpi_down',
    direction: 'up',
    axis: 'cpi',
    title: T('Lạm phát (CPI) TĂNG VỌT', 'Inflation (CPI) SURGING', '通胀（CPI）飙升'),
    subtitle: T('Giá năng lượng, hàng hóa và chi phí sinh hoạt leo thang nhanh, xói mòn tiền mặt.', 'Energy, food and living costs jump, eroding idle cash and fixed bonds.', '能源与生活成本快速上升，侵蚀现金与固定收益购买力。'),
    signals: { ...NEUTRAL_SIGNALS, cpi: 2 },
    ratePhase: 'rising',
  },
  {
    id: 'cpi_down',
    pairId: 'cpi_up',
    direction: 'down',
    axis: 'cpi',
    title: T('Lạm phát HẠ NHIỆT ổn định', 'Inflation COOLING steadily', '通胀平稳回落'),
    subtitle: T('Giá cả dịu lại, sức mua hồi phục và ngân hàng trung ương có dư địa nới lỏng.', 'Price pressure eases, purchasing power recovers and central banks gain room to cut.', '物价趋稳，消费力恢复，央行具备降息空间。'),
    signals: { ...NEUTRAL_SIGNALS, cpi: -2 },
    ratePhase: 'falling',
  },
  {
    id: 'fx_up',
    pairId: 'fx_down',
    direction: 'up',
    axis: 'fx',
    title: T('Tỷ giá USD/VND CĂNG THẲNG', 'USD/VND Under PRESSURE', '美元/越南盾汇率承压'),
    subtitle: T('USD mạnh lên toàn cầu, khối ngoại rút ròng, NHNN thận trọng hơn với thanh khoản VND.', 'Strong USD pressures VND, triggers foreign outflows and tighter VND liquidity.', '美元走强致越南盾承压，外资净流出，国内流动性趋紧。'),
    signals: { ...NEUTRAL_SIGNALS, fx: 2 },
    ratePhase: 'rising',
  },
  {
    id: 'fx_down',
    pairId: 'fx_up',
    direction: 'down',
    axis: 'fx',
    title: T('Tỷ giá USD/VND ỔN ĐỊNH / Hạ nhiệt', 'USD/VND STABLE / Easing', '美元/越南盾企稳回落'),
    subtitle: T('Áp lực ngoại hối giải tỏa, dòng vốn ngoại quay lại thị trường nội địa.', 'FX stress fades and foreign capital returns to domestic equities and bonds.', '汇率压力缓解，外资回流越南本土资产。'),
    signals: { ...NEUTRAL_SIGNALS, fx: -2 },
    ratePhase: 'falling',
  },
  {
    id: 'eq_panic',
    pairId: 'eq_euphoria',
    direction: 'down',
    axis: 'equity',
    title: T('Chứng khoán HOẢNG LOẠN (Định giá đáy)', 'Equities in PANIC (Deep Value)', '股市恐慌（底部低估）'),
    subtitle: T('Thị trường bán tháo mạnh, P/E và P/B chiết khấu sâu so với trung bình 10 năm.', 'Broad sell-off pushes P/E and P/B well below 10-year historical averages.', '市场剧烈抛售，市盈率与市净率跌至十年低位。'),
    signals: { ...NEUTRAL_SIGNALS, equity: -2 },
    ratePhase: 'trough',
  },
  {
    id: 'eq_euphoria',
    pairId: 'eq_panic',
    direction: 'up',
    axis: 'equity',
    title: T('Chứng khoán HƯNG PHẤN (P/E quá nóng)', 'Equities EUPHORIC (Stretched P/E)', '股市狂热（估值过热）'),
    subtitle: T('Tâm lý FOMO lan rộng, margin cao kỷ lục, định giá vượt xa tốc độ tăng trưởng lợi nhuận.', 'Widespread FOMO and record margin push valuations far ahead of earnings.', '追涨情绪高涨、融资余额创新高，估值显著透支盈利。'),
    signals: { ...NEUTRAL_SIGNALS, equity: 2 },
    ratePhase: 'rising',
  },
  {
    id: 'credit_tight',
    pairId: 'credit_loose',
    direction: 'down',
    axis: 'credit',
    title: T('Tín dụng BĐS THẮT CHẶT / Đóng băng', 'Real Estate Credit TIGHTENING', '房地产信贷收紧/冻结'),
    subtitle: T('Siết room tín dụng BĐS và trái phiếu, thanh khoản đất nền sụt giảm mạnh.', 'Property credit and bond issuance tighten, freezing speculative land liquidity.', '房地产信贷与发债收紧，土地市场流动性骤降。'),
    signals: { ...NEUTRAL_SIGNALS, credit: -2 },
    ratePhase: 'rising',
  },
  {
    id: 'credit_loose',
    pairId: 'credit_tight',
    direction: 'up',
    axis: 'credit',
    title: T('Tín dụng NỚI LỎNG & Đầu tư công', 'Credit EASING & Public Investment', '信贷宽松与基建发力'),
    subtitle: T('Tăng trưởng tín dụng mở rộng, giải ngân hạ tầng mạnh, lãi vay mua nhà dễ thở.', 'Credit expands, infrastructure spending accelerates and home loans turn affordable.', '信贷投放加快、基建提速，购房贷款利率更加友好。'),
    signals: { ...NEUTRAL_SIGNALS, credit: 2 },
    ratePhase: 'falling',
  },
];

/* ─────────────── 6 Tổ hợp Kịch bản Thực tế tại Việt Nam ─────────────── */

export interface ComboPreset {
  id: string;
  tag: Tri;
  title: Tri;
  desc: Tri;
  signals: SignalState;
  ratePhase: RatePhase;
}

export const COMBO_PRESETS: ComboPreset[] = [
  {
    id: 'vn_2022_tight',
    tag: T('Kiểu cuối 2022', 'Late-2022 style', '类似 2022 年末'),
    title: T('Lãi suất tăng + Tỷ giá căng + Siết tín dụng', 'Rate Hikes + FX Stress + Credit Squeeze', '加息 + 汇率承压 + 信贷收紧'),
    desc: T(
      'Fed tăng lãi suất mạnh, USD/VND áp lực, lãi huy động trong nước vọt cao, tín dụng BĐS và trái phiếu thắt chặt.',
      'Aggressive Fed hikes, VND pressure, surging domestic deposit rates and tight property credit.',
      '美联储激进加息、越南盾承压、国内存款利率飙升、地产信贷收紧。',
    ),
    signals: { rate: 2, cpi: 1, fx: 2, gold: 1, equity: -1, credit: -2 },
    ratePhase: 'rising',
  },
  {
    id: 'stagflation_shock',
    tag: T('Đình lạm', 'Stagflation', '滞胀冲击'),
    title: T('Giá năng lượng sốc: Lạm phát vọt + Vàng tăng + Lãi neo cao', 'Energy Shock: High CPI + Gold Rally + High Rates', '能源冲击：高通胀 + 金价涨 + 高利率'),
    desc: T(
      'Chi phí đẩy kéo lạm phát tăng vọt trong khi tăng trưởng chậm lại, tài sản rủi ro chịu áp lực kép.',
      'Cost-push inflation surges while growth stalls, squeezing risky assets from both sides.',
      '成本推动通胀飙升而增长放缓，风险资产面临双重压力。',
    ),
    signals: { rate: 1, cpi: 2, fx: 1, gold: 2, equity: -1, credit: -1 },
    ratePhase: 'rising',
  },
  {
    id: 'goldilocks_2023',
    tag: T('Hạ cánh mềm / 2023', 'Soft Landing / 2023', '软着陆 / 2023 模式'),
    title: T('Lãi suất giảm + Lạm phát dịu + Chứng khoán chiết khấu', 'Rate Cuts + Cooling CPI + Cheap Equities', '降息 + 通胀回落 + 股市低估'),
    desc: T(
      'NHNN hạ lãi suất hỗ trợ tăng trưởng, áp lực tỷ giá hạ nhiệt, định giá cổ phiếu đang ở vùng hấp dẫn.',
      'Central bank cuts rates to support growth while inflation cools and stocks trade at a discount.',
      '央行降息稳增长，通胀降温，股市处于低估区间。',
    ),
    signals: { rate: -2, cpi: -1, fx: -1, gold: 0, equity: -1, credit: 1 },
    ratePhase: 'falling',
  },
  {
    id: 'gold_wave_2025',
    tag: T('Sóng vàng 2024–2025', '2024–2025 Gold Wave', '2024–2025 黄金浪潮'),
    title: T('Lãi suất thấp + Tỷ giá nhích + Vàng lập đỉnh mới', 'Low Rates + Mild FX Pressure + Record Gold', '低利率 + 温和汇率压力 + 黄金新高'),
    desc: T(
      'Lãi suất tiền gửi duy trì thấp, NHTW toàn cầu gom vàng mạnh, tỷ giá có nhịp căng nhưng chứng khoán & tín dụng vẫn mở rộng.',
      'Deposit yields stay low, central banks accumulate gold, while credit and equities keep expanding.',
      '存款利率低位运行，全球央行购金推高金价，同时信贷与股市保持扩张。',
    ),
    signals: { rate: -1, cpi: 1, fx: 1, gold: 2, equity: 1, credit: 1 },
    ratePhase: 'trough',
  },
  {
    id: 'gold_fomo_trap',
    tag: T('Bẫy FOMO', 'FOMO Trap', '追涨陷阱'),
    title: T('Vàng tăng dựng đứng nhưng Lãi suất thực đang tăng mạnh', 'Gold Spike while Real Rates Surge', '金价急涨但实际利率走高'),
    desc: T(
      'Kịch bản kiểm tra kỷ luật tái cân bằng: vàng sốt nóng do tâm lý đám đông trong khi lãi suất tiền gửi vượt xa lạm phát.',
      'Rebalancing discipline test: crowd FOMO pushes gold up even as real deposit yields climb sharply.',
      '再平衡纪律测试：情绪推动金价飙升，而存款实际利率已大幅转正。',
    ),
    signals: { rate: 2, cpi: -1, fx: 0, gold: 2, equity: 0, credit: 0 },
    ratePhase: 'rising',
  },
  {
    id: 'overheat_boom',
    tag: T('Tăng trưởng nóng', 'Overheat', '经济过热'),
    title: T('Tín dụng bơm mạnh + Chứng khoán hưng phấn + Lạm phát nhích', 'Credit Boom + Euphoric Stocks + Rising CPI', '信贷狂热 + 股市过热 + 通胀抬头'),
    desc: T(
      'Tài sản rủi ro tăng nóng diện rộng, định giá đắt đỏ và rủi ro NHTW sắp phải phanh lại bằng lãi suất.',
      'Risk assets overheat with stretched valuations as central banks prepare to tap the rate brakes.',
      '风险资产全面过热、估值高企，央行随时可能加息降温。',
    ),
    signals: { rate: 1, cpi: 1, fx: 0, gold: 0, equity: 2, credit: 2 },
    ratePhase: 'rising',
  },
];

/* ─────────────── 6 Trụ cột Lý thuyết Học thuật ─────────────── */

export interface TheoryPillar {
  id: string;
  citation: string;
  name: Tri;
  formula?: string;
  summary: Tri;
}

export const THEORY_PILLARS: TheoryPillar[] = [
  {
    id: 'clock',
    citation: 'Greetham (2006) · Fidelity Investment Clock',
    name: T('Đồng hồ Đầu tư Chu kỳ Kinh doanh', 'The Investment Clock', '美林投资时钟'),
    summary: T(
      'Chia chu kỳ kinh tế thành 4 pha (Hồi phục đầu kỳ, Phục hồi Goldilocks, Tăng trưởng nóng, Đình lạm) trên hai trục Tăng trưởng × Lạm phát để xoay vòng giữa Tiền mặt, Trái phiếu, Cổ phiếu và Hàng hóa/Vàng.',
      'Maps the business cycle into 4 regimes across Growth × Inflation to rotate systematically among cash, bonds, equities and commodities/gold.',
      '按增长×通胀划分复苏、过热、滞胀与衰退四阶段，指导现金、债券、股票与商品/黄金轮动。',
    ),
  },
  {
    id: 'fisher',
    citation: 'Fisher (1930) · Erb & Harvey (2013, FAJ)',
    name: T('Phương trình Fisher & Lãi suất Thực của Vàng', 'Fisher Equation & Real Rates for Gold', '费雪方程与黄金实际利率'),
    formula: 'r_real ≈ i_nominal − πᵉ',
    summary: T(
      'Vàng không sinh dòng tiền nên biến động nghịch chiều với lãi suất thực kỳ vọng và thuận chiều với rủi ro mất giá nội tệ; khi vàng tăng nóng vượt nền tảng, kỷ luật danh mục yêu cầu tái cân bằng thay vì mua đuổi FOMO.',
      'Gold yields no cash flow, so it moves inversely with expected real rates and positively with currency stress; parabolic spikes call for rebalancing, not chasing.',
      '黄金无现金流，与预期实际利率负相关、与货币贬值风险正相关；脱离基本面的急涨应再平衡而非追高。',
    ),
  },
  {
    id: 'dcf',
    citation: 'Williams (1938) · Macaulay (1938)',
    name: T('Chiết khấu Dòng tiền (DCF) & Thời lượng (Duration)', 'DCF Valuation & Asset Duration', '现金流折现与久期理论'),
    formula: 'ΔP / P ≈ −D* · Δy',
    summary: T(
      'Tài sản có dòng tiền ở tương lai càng xa (trái phiếu dài hạn, cổ phiếu tăng trưởng, đất nền, crypto) càng giảm mạnh khi lãi suất tăng và tăng mạnh khi lãi suất hạ. Ngược lại, tiền gửi ngắn bậc thang hưởng lợi ngay khi lãi tăng.',
      'Longer-duration assets (long bonds, growth equities, raw land, crypto) drop hardest on rate hikes and rally most on cuts, while short-term laddered deposits reprice upward quickly.',
      '久期越长的资产（长债、成长股、土地、加密）对加息越敏感；加息期宜滚动短存，见顶降息前宜锁定长存与债券。',
    ),
  },
  {
    id: 'bl',
    citation: 'Markowitz (1952) · Black & Litterman (1992)',
    name: T('Phân bổ Chiến lược (SAA) & Nghiêng Chiến thuật (TAA)', 'Strategic Anchor & Tactical Tilts', '战略配置与战术偏离（BL 模型）'),
    formula: 'w_TAA = Project(w_SAA + λ · Δw)',
    summary: T(
      'Không bao giờ all-in 100% vào một kênh theo tin tức vĩ mô. Mọi tình huống chỉ tạo độ nghiêng chiến thuật có kiểm soát quanh danh mục gốc phù hợp với hồ sơ rủi ro và kỳ hạn vốn của từng người.',
      'Never go 100% all-in on a single macro call. Scenarios apply bounded tactical tilts around a strategic baseline anchored to your risk profile and horizon.',
      '绝不因单一宏观信号全仓押注；所有情景均在个人战略基准权重周边进行受控的战术偏离。',
    ),
  },
  {
    id: 'debt',
    citation: 'Household Balance-Sheet Arbitrage',
    name: T('Tương đương Chắc chắn của Trả trước Gốc Nợ Vay', 'Certainty-Equivalent Debt Prepayment', '提前偿还浮动债务的确定性收益'),
    formula: 'r_certain = r_debt (σ = 0)',
    summary: T(
      'Khi lãi vay thả nổi tăng lên 11–13%/năm, dùng tiền nhàn rỗi trả bớt gốc nợ tương đương một khoản đầu tư chắc chắn sinh lời 11–13% sau thuế với rủi ro bằng 0 — vượt xa mọi kênh tiết kiệm an toàn.',
      'When floating mortgage rates jump to 11–13%, prepaying principal equals a risk-free, after-tax return of 11–13% — beating every safe deposit or bond.',
      '当浮动贷款利率升至 11–13% 时，提前还本等同于零风险、税后确定收益 11–13%，远超任何安全固收渠道。',
    ),
  },
  {
    id: 'behavior',
    citation: 'Kahneman & Tversky (1979) · Bodie, Merton & Samuelson (1992)',
    name: T('Tài chính Hành vi & Vốn Con người', 'Behavioral Finance & Human Capital', '行为金融与人力资本理论'),
    summary: T(
      'Giúp nhà đầu tư nhận diện bẫy tâm lý đám đông (FOMO đỉnh, hoảng loạn đáy, neo giá bất động sản) và ghi nhớ với số vốn nhỏ, nâng cấp kỹ năng/thu nhập chính tạo giá trị cao hơn tối ưu danh mục.',
      'Surfaces crowd traps (FOMO at peaks, panic at bottoms, price anchoring) and reminds smaller-capital investors that upgrading human capital often beats portfolio tinkering.',
      '识别追涨杀跌与锚定心理陷阱，并提醒小资金投资者提升人力资本与主业收入往往比微调组合更有效。',
    ),
  },
];
