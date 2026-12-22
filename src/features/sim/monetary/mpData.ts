/**
 * Số liệu của Phòng Điều hành Chính sách Tiền tệ. Viết tay, cập nhật MP_UPDATED khi sửa.
 * Nguồn: Cục Thống kê (GDP, CPI), NHNN (lãi suất tái cấp vốn, tỷ giá trung tâm), Thời báo Ngân hàng, MBS, TCBS Research.
 */
import type { MpParams, MpShock, MpStart } from './mpModels.ts';
import type { Tri } from './mpContent.ts';

export const MP_UPDATED = '22/12/2026';

export const DEFAULT_PARAMS: MpParams = {
  target: 4.5,
  potential: 8.5,
  neutral: 4.5,
  lendSpread: 4.5,
  b2: 0.2,
  passThrough: 0.35,
  creditNeutral: 14,
  usNeutral: 3.25,
  usInfl: 2.5,
  band: 5,
  importsMonth: 44,
};
/** Hệ số b2 trong bài IMF WP/22/125. */
export const IMF_B2 = 0.1;

/** Điểm xuất phát cuối năm 2026. Dự trữ, nợ xấu, độ tin cậy là giả định vì không có số công bố kịp thời. */
export const START_2026: MpStart = {
  rate: 4.5,
  cpi: 4.4,
  core: 4.2,
  growth: 9,
  gap: 0.4,
  credit: 14.4,
  central: 25722,
  fx: 26147,
  reserves: 90,
  npl: 2,
  us: 4.13,
  cred: 0.7,
};

export interface SnapshotRow {
  label: Tri;
  value: number;
  unit: '%' | 'vnd' | 'range';
  text?: string;
  note: Tri;
  url: string;
}
export const SNAPSHOT: SnapshotRow[] = [
  { label: { vi: 'Lãi suất tái cấp vốn', en: 'Refinancing rate', zh: '再融资利率' }, value: 4.5, unit: '%', note: { vi: 'Giữ nguyên từ 19/6/2023', en: 'Unchanged since 19 June 2023', zh: '自 2023 年 6 月 19 日起未变' }, url: 'https://www.tcbs.com.vn/wp-content/uploads/2026/12/20261210_Danh_gia_ky_hop_FED_T12_2026.pdf' },
  { label: { vi: 'Tỷ giá trung tâm', en: 'Central exchange rate', zh: '中心汇率' }, value: 25722, unit: 'vnd', note: { vi: 'Sáng 22/12/2026', en: 'Morning of 22 Dec 2026', zh: '2026 年 12 月 22 日上午' }, url: 'https://thoibaonganhang.vn/sang-2212-nhnn-niem-yet-ty-gia-trung-tam-o-muc-25722-dong-192494.html' },
  { label: { vi: 'CPI bình quân 11 tháng', en: 'Average CPI, 11 months', zh: '前 11 个月平均 CPI' }, value: 4.44, unit: '%', note: { vi: 'Mục tiêu 2026: khoảng 4,5%', en: '2026 target: about 4.5%', zh: '2026 年目标：约 4.5%' }, url: 'https://www.tinnhanhchungkhoan.vn/mbs-lam-phat-ha-nhiet-ty-gia-va-lai-suat-van-chiu-ap-luc-post403347.html' },
  { label: { vi: 'GDP 9 tháng', en: 'GDP, 9 months', zh: '前三季度 GDP' }, value: 9.01, unit: '%', note: { vi: 'Quý 3 tăng 9,95%', en: 'Q3 grew 9.95%', zh: '第三季度增长 9.95%' }, url: 'https://www.nso.gov.vn/en/data-and-statistics/2026/11/report-socio-economic-performance-in-the-third-quarter-and-the-nine-months-of-2026/' },
  { label: { vi: 'Tín dụng so với cuối 2025', en: 'Credit vs end-2025', zh: '信贷较 2025 年末' }, value: 14.4, unit: '%', note: { vi: 'Đến 30/11/2026, chỉ tiêu 15%', en: 'To 30 Nov 2026, target 15%', zh: '截至 2026 年 11 月 30 日，目标 15%' }, url: 'https://thoibaonganhang.vn/quyet-tam-giam-lai-suat-tao-da-cho-tang-truong-hai-con-so-192392.html' },
  { label: { vi: 'Lãi suất Fed', en: 'Fed funds range', zh: '美联储利率区间' }, value: 4.13, unit: 'range', text: '4.00–4.25', note: { vi: 'Tăng 0,25 điểm ngày 9/12/2026', en: 'Raised 25 bp on 9 Dec 2026', zh: '2026 年 12 月 9 日加息 25 个基点' }, url: 'https://www.tcbs.com.vn/wp-content/uploads/2026/12/20261210_Danh_gia_ky_hop_FED_T12_2026.pdf' },
];

/** Số liệu năm: GDP (đã điều chỉnh, theo thông cáo Cục Thống kê 1/2026), CPI bình quân, lãi suất tái cấp vốn cuối năm. */
export const HISTORY: { y: number; gdp: number; cpi: number; refi: number }[] = [
  { y: 2011, gdp: 6.41, cpi: 18.58, refi: 15 },
  { y: 2012, gdp: 5.5, cpi: 9.21, refi: 9 },
  { y: 2013, gdp: 5.55, cpi: 6.6, refi: 7 },
  { y: 2014, gdp: 6.42, cpi: 4.09, refi: 6.5 },
  { y: 2015, gdp: 6.99, cpi: 0.63, refi: 6.5 },
  { y: 2016, gdp: 6.69, cpi: 2.66, refi: 6.5 },
  { y: 2017, gdp: 6.94, cpi: 3.53, refi: 6.25 },
  { y: 2018, gdp: 7.47, cpi: 3.54, refi: 6.25 },
  { y: 2019, gdp: 7.36, cpi: 2.79, refi: 6 },
  { y: 2020, gdp: 2.87, cpi: 3.23, refi: 4 },
  { y: 2021, gdp: 2.55, cpi: 1.84, refi: 4 },
  { y: 2022, gdp: 8.54, cpi: 3.15, refi: 6 },
  { y: 2023, gdp: 4.98, cpi: 3.25, refi: 4.5 },
  { y: 2024, gdp: 7.04, cpi: 3.63, refi: 4.5 },
  { y: 2025, gdp: 8.02, cpi: 3.31, refi: 4.5 },
];

/* ─────────────── Kịch bản nhiệm kỳ ─────────────── */

export interface NewsShock extends MpShock {
  news: Tri;
}
export interface Scenario {
  id: string;
  level: 1 | 2 | 3;
  title: Tri;
  brief: Tri;
  start: MpStart;
  params?: Partial<MpParams>;
  /** 12 quý. */
  quarters: NewsShock[];
}

const calm = (vi: string, en: string, zh: string, extra: MpShock = {}): NewsShock => ({ news: { vi, en, zh }, ...extra });

export const SCENARIOS: Scenario[] = [
  {
    id: 'growth',
    level: 1,
    title: { vi: 'Áp lực tăng trưởng hai con số', en: 'The double-digit growth push', zh: '两位数增长的压力' },
    brief: {
      vi: 'Năm 2027, Quốc hội đặt mục tiêu GDP từ 10% trở lên và CPI khoảng 4,5%. Ai cũng muốn lãi suất thấp và tín dụng nhiều hơn. Bạn chạy nhanh tới đâu mà không để giá cả và tỷ giá tuột khỏi tay?',
      en: 'For 2027 the National Assembly targets GDP growth of 10% or more and CPI of about 4.5%. Everyone wants cheaper and more credit. How fast can you go before prices and the exchange rate slip away?',
      zh: '国会为 2027 年设定的目标是 GDP 增长 10% 以上、CPI 约 4.5%。人人都想要更低的利率和更多的信贷。在物价与汇率失控之前，你能跑多快？',
    },
    start: START_2026,
    quarters: [
      calm('Đầu tư công được giải ngân mạnh ngay đầu năm.', 'Public investment is disbursed quickly from the start of the year.', '年初公共投资快速拨付。', { demand: 0.5 }),
      calm('Doanh nghiệp bất động sản xin nới room tín dụng.', 'Property developers ask for a higher credit ceiling.', '房地产企业要求放宽信贷额度。', { demand: 0.4 }),
      calm('Fed tăng thêm 0,25 điểm, USD mạnh lên.', 'The Fed hikes another 25 bp and the dollar strengthens.', '美联储再加息 25 个基点，美元走强。', { us: 0.25, capital: 0.3 }),
      calm('Mùa mua sắm cuối năm, nhập khẩu tăng nhanh.', 'Year-end shopping season; imports climb.', '年末消费旺季，进口快速增加。', { demand: 0.3, capital: 0.2 }),
      calm('Giá điện và học phí được điều chỉnh theo lộ trình.', 'Electricity prices and tuition fees rise as scheduled.', '电价与学费按计划上调。', { supply: 1.5 }),
      calm('Giá đất ở các đô thị lớn tăng nóng.', 'Land prices overheat in large cities.', '大城市地价过热。', { demand: 0.4 }),
      calm('Kinh tế thế giới ổn định, đơn hàng xuất khẩu đều.', 'The world economy is steady and export orders hold up.', '世界经济平稳，出口订单稳定。'),
      calm('Một ngân hàng nhỏ báo cáo nợ quá hạn tăng.', 'A small bank reports rising overdue loans.', '一家小银行报告逾期贷款上升。', { demand: -0.2 }),
      calm('Mưa bão làm giá rau và thịt tăng.', 'Storms push up vegetable and meat prices.', '暴雨台风推高菜价与肉价。', { supply: 1.2 }),
      calm('Fed bắt đầu giảm lãi suất 0,25 điểm.', 'The Fed starts cutting, by 25 bp.', '美联储开始降息 25 个基点。', { us: -0.25 }),
      calm('Vốn FDI vào mạnh, nguồn cung USD dồi dào.', 'Strong FDI inflows bring plenty of dollars.', '外资大量流入，美元供应充裕。', { capital: -0.6 }),
      calm('Quý cuối nhiệm kỳ, thị trường yên ắng.', 'The final quarter of your term is calm.', '任期最后一季，市场平静。'),
    ],
  },
  {
    id: 'fed',
    level: 2,
    title: { vi: 'Fed tăng sốc như năm 2022', en: 'A 2022-style Fed shock', zh: '2022 年式的美联储急速加息' },
    brief: {
      vi: 'Fed nâng lãi suất dồn dập, vốn rời khỏi thị trường mới nổi. Năm 2022 NHNN đã vừa bán ngoại tệ, vừa nới biên độ từ 3% lên 5%, vừa tăng lãi suất hai lần. Bạn sẽ chia áp lực cho công cụ nào?',
      en: 'The Fed hikes rapidly and capital leaves emerging markets. In 2022 the State Bank sold dollars, widened the band from 3% to 5% and raised rates twice. Which tool will you make carry the load?',
      zh: '美联储连续快速加息，资本撤出新兴市场。2022 年越南央行既出售外汇，又把波幅从 3% 扩大到 5%，还两次加息。你会让哪种工具来承担压力？',
    },
    start: START_2026,
    quarters: [
      calm('Lạm phát Mỹ bật tăng, Fed nâng 0,5 điểm.', 'US inflation rebounds; the Fed hikes 50 bp.', '美国通胀反弹，美联储加息 50 个基点。', { us: 0.5, capital: 0.6 }),
      calm('Fed nâng 0,75 điểm, chỉ số USD lập đỉnh.', 'The Fed hikes 75 bp and the dollar index hits a high.', '美联储加息 75 个基点，美元指数创新高。', { us: 0.75, capital: 1 }),
      calm('Khối ngoại bán ròng cổ phiếu, người dân gom USD.', 'Foreigners dump shares and households hoard dollars.', '外资净卖出股票，居民囤积美元。', { us: 0.75, capital: 1.4 }),
      calm('Fed nâng thêm 0,75 điểm. Tỷ giá tự do vọt lên.', 'Another 75 bp hike. The free-market dollar jumps.', '美联储再加息 75 个基点，自由市场美元飙升。', { us: 0.75, capital: 1.2 }),
      calm('Đơn hàng dệt may và điện tử sụt giảm.', 'Garment and electronics orders fall.', '纺织与电子订单下滑。', { foreign: -3, demand: -0.4 }),
      calm('Thị trường trái phiếu doanh nghiệp đóng băng.', 'The corporate bond market freezes.', '企业债市场冻结。', { foreign: -3, demand: -0.7 }),
      calm('Fed dừng tăng lãi suất.', 'The Fed pauses.', '美联储暂停加息。', { foreign: -2, capital: -0.3 }),
      calm('Kiều hối cuối năm về nhiều.', 'Year-end remittances are strong.', '年末侨汇大量流入。', { foreign: -1, capital: -0.8 }),
      calm('Xuất khẩu nhích lên, doanh nghiệp vẫn dè dặt vay.', 'Exports pick up but firms stay reluctant to borrow.', '出口回升，但企业借贷仍谨慎。'),
      calm('Fed hạ 0,5 điểm.', 'The Fed cuts 50 bp.', '美联储降息 50 个基点。', { us: -0.5, capital: -0.4 }),
      calm('Fed hạ thêm 0,5 điểm, dòng vốn quay lại.', 'Another 50 bp cut and capital returns.', '美联储再降息 50 个基点，资本回流。', { us: -0.5, capital: -0.6 }),
      calm('Kinh tế thế giới hồi phục.', 'The world economy recovers.', '世界经济复苏。', { foreign: 1 }),
    ],
  },
  {
    id: 'oil',
    level: 2,
    title: { vi: 'Giá dầu và lương thực tăng vọt', en: 'Oil and food price spike', zh: '油价与粮价飙升' },
    brief: {
      vi: 'Xung đột làm giá dầu tăng gấp rưỡi, thiên tai đẩy giá thực phẩm. Lạm phát lên trong khi cầu yếu đi. Lãi suất không khoan thêm được giếng dầu nào, nhưng ngồi yên thì kỳ vọng có thể tuột neo.',
      en: 'Conflict lifts oil prices by half and disasters push up food. Inflation rises while demand weakens. Interest rates cannot drill oil wells, but doing nothing may unanchor expectations.',
      zh: '冲突使油价上涨一半，天灾推高食品价格。通胀上升而需求走弱。利率钻不出油井，但袖手旁观又可能让预期脱锚。',
    },
    start: START_2026,
    quarters: [
      calm('Xung đột nổ ra, giá dầu tăng 25%.', 'Conflict breaks out; oil rises 25%.', '冲突爆发，油价上涨 25%。', { supply: 4, capital: 0.3 }),
      calm('Giá xăng trong nước lập đỉnh.', 'Domestic petrol prices hit a record.', '国内汽油价格创新高。', { supply: 5, demand: -0.3, capital: 0.3 }),
      calm('Cước vận tải và phân bón tăng theo.', 'Freight and fertiliser costs follow.', '运费与化肥价格随之上涨。', { supply: 3, core: 0.5, demand: -0.4 }),
      calm('Lũ lụt ở miền Trung, giá thực phẩm tăng.', 'Floods in central Vietnam lift food prices.', '中部洪灾，食品价格上涨。', { supply: 3, demand: -0.3 }),
      calm('Công đoàn đề nghị tăng lương để bù giá.', 'Unions ask for pay rises to offset prices.', '工会要求加薪以抵消物价上涨。', { core: 0.6 }),
      calm('Nhà nước giảm thuế xăng dầu.', 'The government cuts fuel taxes.', '政府下调燃油税。', { supply: -2 }),
      calm('Giá dầu giảm một phần.', 'Oil gives back some of its rise.', '油价部分回落。', { supply: -3 }),
      calm('Các nước lớn tăng trưởng chậm.', 'Major economies slow down.', '主要经济体增长放缓。', { foreign: -2, demand: -0.3 }),
      calm('Vụ mùa tốt, giá gạo hạ.', 'A good harvest lowers rice prices.', '丰收使米价下降。', { supply: -2 }),
      calm('Thuế xăng dầu trở lại mức cũ.', 'Fuel taxes return to normal.', '燃油税恢复原水平。', { supply: 1.5 }),
      calm('Chuỗi cung ứng thông suốt.', 'Supply chains run smoothly.', '供应链恢复畅通。'),
      calm('Thị trường ổn định.', 'Markets are stable.', '市场稳定。'),
    ],
  },
  {
    id: 'tariff',
    level: 2,
    title: { vi: 'Đứt gãy thương mại, xuất khẩu rơi', en: 'Trade shock, exports fall', zh: '贸易冲击，出口下滑' },
    brief: {
      vi: 'Thị trường xuất khẩu lớn nhất áp thuế cao. Nhà máy cắt ca, thu nhập giảm. Bạn muốn hạ lãi suất để đỡ cầu, nhưng nguồn thu USD cũng đang teo lại.',
      en: 'The largest export market imposes high tariffs. Factories cut shifts and incomes fall. You want to cut rates to support demand, but dollar earnings are shrinking too.',
      zh: '最大的出口市场加征高关税。工厂减班，收入下降。你想降息支撑需求，但美元收入也在萎缩。',
    },
    start: START_2026,
    quarters: [
      calm('Thuế mới được công bố, đơn hàng bị hoãn.', 'New tariffs are announced; orders are postponed.', '新关税公布，订单被推迟。', { foreign: -4, demand: -0.8, capital: 0.4 }),
      calm('Khu công nghiệp cắt giờ làm.', 'Industrial parks cut working hours.', '工业园区减少工时。', { foreign: -5, demand: -1, capital: 0.6 }),
      calm('Doanh nghiệp FDI hoãn mở rộng.', 'Foreign investors delay expansions.', '外资企业推迟扩张。', { foreign: -5, demand: -0.7, capital: 0.6 }),
      calm('Sức mua Tết yếu.', 'Tet spending is weak.', '春节消费疲弱。', { foreign: -4, demand: -0.5, capital: -0.2 }),
      calm('Giá hàng nhập khẩu giảm vì cầu thế giới yếu.', 'Import prices ease as world demand weakens.', '全球需求疲弱，进口价格回落。', { foreign: -3, supply: -1.5 }),
      calm('Fed hạ 0,5 điểm để đỡ kinh tế Mỹ.', 'The Fed cuts 50 bp to support the US economy.', '美联储降息 50 个基点以支撑美国经济。', { foreign: -3, us: -0.5 }),
      calm('Đàm phán thương mại có tiến triển.', 'Trade talks make progress.', '贸易谈判取得进展。', { foreign: -2, capital: -0.4 }),
      calm('Fed hạ thêm 0,5 điểm.', 'The Fed cuts another 50 bp.', '美联储再降息 50 个基点。', { foreign: -1, us: -0.5, capital: -0.3 }),
      calm('Thuế được giảm một nửa.', 'Tariffs are halved.', '关税减半。', { demand: 0.4 }),
      calm('Đơn hàng quay lại.', 'Orders return.', '订单回流。', { foreign: 1, demand: 0.4 }),
      calm('Nhà máy tuyển lại lao động.', 'Factories hire again.', '工厂重新招工。', { foreign: 1, demand: 0.3 }),
      calm('Xuất khẩu lập đỉnh mới.', 'Exports reach a new high.', '出口创新高。', { foreign: 1 }),
    ],
  },
  {
    id: 'y2011',
    level: 3,
    title: { vi: 'Lạm phát phi mã kiểu 2011', en: 'Runaway inflation, 2011 style', zh: '2011 年式的高通胀' },
    brief: {
      vi: 'Bạn nhận ghế khi lạm phát gần 19%, tín dụng tăng nóng, dự trữ mỏng và dân không còn tin. Đích cuối nhiệm kỳ là đưa lạm phát về càng gần 7% càng tốt mà không làm kinh tế gãy. Số liệu xuất phát dựng theo năm 2011, không phải bản sao chính xác.',
      en: 'You take office with inflation near 19%, credit overheating, thin reserves and little public trust. The goal is to bring inflation towards 7% without breaking the economy. The starting point is modelled on 2011, not an exact replica.',
      zh: '你上任时通胀接近 19%，信贷过热，储备薄弱，公众缺乏信任。目标是在不压垮经济的前提下把通胀降到 7% 左右。起点参照 2011 年设定，并非精确复刻。',
    },
    start: { rate: 13, cpi: 18.6, core: 14, growth: 6.4, gap: 1.5, credit: 24, central: 20693, fx: 20900, reserves: 14, npl: 3.3, us: 0.13, cred: 0.35 },
    params: { target: 7, potential: 6.3, neutral: 7.5, usNeutral: 0.25, usInfl: 2, band: 1, importsMonth: 8, creditNeutral: 15, b2: 0.3 },
    quarters: [
      calm('Dân đổi tiền sang vàng và USD.', 'People move money into gold and dollars.', '民众把钱换成黄金和美元。', { capital: 0.8 }),
      calm('Giá xăng và điện vừa tăng.', 'Petrol and electricity prices have just risen.', '汽油与电价刚刚上调。', { supply: 3, capital: 0.5 }),
      calm('Vài ngân hàng nhỏ vay liên ngân hàng với lãi rất cao.', 'Some small banks borrow interbank at very high rates.', '一些小银行以极高利率在同业市场借款。', { demand: -0.3 }),
      calm('Chính phủ cắt giảm đầu tư công.', 'The government cuts public investment.', '政府削减公共投资。', { demand: -0.6 }),
      calm('Doanh nghiệp kêu cứu vì lãi vay, giá thực phẩm bắt đầu giảm.', 'Firms protest at borrowing costs; food prices start to fall.', '企业因贷款成本叫苦，食品价格开始回落。', { demand: -0.5, supply: -4 }),
      calm('Giá lương thực dịu lại.', 'Food prices ease.', '粮价回落。', { supply: -6 }),
      calm('Tồn kho bất động sản lên cao.', 'Unsold property piles up.', '房地产库存高企。', { demand: -0.5 }),
      calm('Kiều hối và FDI về khá.', 'Remittances and FDI are solid.', '侨汇与外资流入良好。', { capital: -0.8 }),
      calm('Lập công ty mua bán nợ xấu quốc gia.', 'A national bad-debt company is created.', '成立国家坏账管理公司。', { demand: 0.2 }),
      calm('Giá hàng hóa thế giới giảm.', 'World commodity prices fall.', '国际大宗商品价格下跌。', { supply: -3 }),
      calm('Xuất khẩu điện tử tăng mạnh.', 'Electronics exports surge.', '电子产品出口大增。', { foreign: 1, capital: -0.6 }),
      calm('Niềm tin dần trở lại.', 'Confidence gradually returns.', '信心逐步恢复。', { capital: -0.3 }),
    ],
  },
];
export const scenarioById = (id: string): Scenario => SCENARIOS.find((s) => s.id === id) ?? SCENARIOS[0];
export const scenarioParams = (s: Scenario): MpParams => ({ ...DEFAULT_PARAMS, ...s.params });
