/**
 * Texts of the stock exchange simulator in Vietnamese, English and Chinese: company names of
 * the most traded tickers, rule cards, glossary and FAQ (also used for FAQPage structured data).
 */
import type { Msg } from './stockSimModel.ts';

/** Short company names of VN30 and other liquid tickers (the price feed carries tickers only). */
export const COMPANY_NAMES: Record<string, string> = {
  ACB: 'Ngân hàng Á Châu (ACB)',
  BCM: 'Becamex IDC',
  BID: 'BIDV',
  BVH: 'Tập đoàn Bảo Việt',
  CTG: 'VietinBank',
  FPT: 'FPT Corporation',
  GAS: 'PV Gas',
  GVR: 'Cao su Việt Nam (VRG)',
  HDB: 'HDBank',
  HPG: 'Hòa Phát',
  LPB: 'LPBank',
  MBB: 'MB Bank',
  MSN: 'Masan Group',
  MWG: 'Thế Giới Di Động',
  PLX: 'Petrolimex',
  POW: 'PV Power',
  SAB: 'Sabeco',
  SHB: 'SHB',
  SSB: 'SeABank',
  SSI: 'Chứng khoán SSI',
  STB: 'Sacombank',
  TCB: 'Techcombank',
  TPB: 'TPBank',
  VCB: 'Vietcombank',
  VHM: 'Vinhomes',
  VIB: 'VIB',
  VIC: 'Vingroup',
  VJC: 'Vietjet Air',
  VNM: 'Vinamilk',
  VPB: 'VPBank',
  VRE: 'Vincom Retail',
  DGC: 'Hóa chất Đức Giang',
  DIG: 'DIC Corp',
  DXG: 'Đất Xanh',
  EIB: 'Eximbank',
  FRT: 'FPT Retail',
  GEX: 'Gelex',
  GMD: 'Gemadept',
  HCM: 'Chứng khoán HSC',
  HSG: 'Hoa Sen',
  KBC: 'Kinh Bắc City',
  KDH: 'Khang Điền',
  MSB: 'MSB',
  NKG: 'Thép Nam Kim',
  NLG: 'Nam Long',
  NVL: 'Novaland',
  OCB: 'OCB',
  PDR: 'Phát Đạt',
  PNJ: 'PNJ',
  PVD: 'PV Drilling',
  PVS: 'PTSC',
  REE: 'REE',
  SHS: 'Chứng khoán SHS',
  VCI: 'Chứng khoán Vietcap',
  VND: 'Chứng khoán VNDirect',
  VIX: 'Chứng khoán VIX',
  CEO: 'Tập đoàn C.E.O',
  IDC: 'IDICO',
  PC1: 'Tập đoàn PC1',
  VGC: 'Viglacera',
  HHV: 'Đèo Cả (HHV)',
  CTD: 'Coteccons',
  VHC: 'Vĩnh Hoàn',
  ANV: 'Nam Việt',
  DPM: 'Đạm Phú Mỹ',
  DCM: 'Đạm Cà Mau',
  HAG: 'Hoàng Anh Gia Lai',
  ACV: 'Cảng hàng không Việt Nam',
  BSR: 'Lọc dầu Bình Sơn',
  MCH: 'Masan Consumer',
  VEA: 'VEAM',
};

/** Default watchlist when the board's VN30 list is not loaded yet. */
export const DEFAULT_WATCHLIST = ['FPT', 'VCB', 'HPG', 'MWG', 'VNM', 'SSI', 'ACB', 'TCB', 'MBB', 'VIC', 'VHM', 'GAS'];

export interface RuleCard {
  title: Msg;
  body: Msg;
}

export const RULES: RuleCard[] = [
  {
    title: { vi: 'Biên độ giá trần, sàn', en: 'Price band: ceiling and floor', zh: '涨跌停幅度' },
    body: {
      vi: 'Mỗi phiên giá chỉ được dao động quanh giá tham chiếu (giá đóng cửa phiên trước): ±7% trên HOSE, ±10% trên HNX, ±15% trên UPCoM. Giá tím là trần, xanh lam là sàn, vàng là tham chiếu.',
      en: 'Each session a price may only move around the reference (the previous close): ±7% on HOSE, ±10% on HNX, ±15% on UPCoM. Purple is the ceiling, cyan the floor, yellow the reference.',
      zh: '每个交易日价格只能围绕参考价（前一日收盘价）波动：HOSE ±7%，HNX ±10%，UPCoM ±15%。紫色为涨停价，青色为跌停价，黄色为参考价。',
    },
  },
  {
    title: { vi: 'Bước giá', en: 'Tick size', zh: '最小价格变动单位' },
    body: {
      vi: 'HOSE: 10 đ với giá dưới 10.000 đ, 50 đ từ 10.000 đến dưới 50.000 đ, 100 đ từ 50.000 đ. HNX và UPCoM: 100 đ. Giá đặt lệnh LO phải đúng bước giá.',
      en: 'HOSE: 10 VND below 10,000 VND, 50 VND from 10,000 to under 50,000 VND, 100 VND from 50,000 VND. HNX and UPCoM: 100 VND. LO prices must sit on a tick.',
      zh: 'HOSE：10,000 越南盾以下为 10 盾，10,000 至 50,000 以下为 50 盾，50,000 以上为 100 盾。HNX 与 UPCoM：100 盾。LO 价格必须符合最小变动单位。',
    },
  },
  {
    title: { vi: 'Lô chẵn, lô lẻ', en: 'Round and odd lots', zh: '整手与零股' },
    body: {
      vi: 'Lô chẵn là bội số của 100 cổ phiếu. Lô lẻ từ 1 đến 99 cổ phiếu, chỉ đặt lệnh LO và khớp trong phiên liên tục. Sàn mô phỏng cho mua lô lẻ để ví VNE nhỏ vẫn luyện được.',
      en: 'A round lot is a multiple of 100 shares. Odd lots of 1 to 99 shares take LO orders only and match in continuous trading. The simulator allows odd lots so a small VNE wallet can still practise.',
      zh: '整手为 100 股的倍数。零股为 1 至 99 股，只能下 LO 单并在连续竞价中成交。模拟交易所允许零股，便于小额 VNE 钱包练习。',
    },
  },
  {
    title: { vi: 'Thanh toán T+2', en: 'T+2 settlement', zh: 'T+2 交收' },
    body: {
      vi: 'Cổ phiếu mua ngày T về tài khoản vào ngày làm việc T+2 và bán được từ 13:00 hôm đó. Vì vậy không thể mua rồi bán ngay trong ngày.',
      en: 'Shares bought on day T arrive on business day T+2 and can be sold from 13:00 that day, so you cannot buy and sell the same day.',
      zh: 'T 日买入的股票在第 T+2 个交易日到账，当天 13:00 起可卖出，因此不能当日买卖。',
    },
  },
  {
    title: { vi: 'Phí và thuế', en: 'Fees and tax', zh: '费用与税' },
    body: {
      vi: 'Phí môi giới mô phỏng 0,15% giá trị mỗi lệnh mua và bán. Khi bán còn chịu thuế thu nhập cá nhân 0,1% trên giá trị bán, kể cả khi lỗ.',
      en: 'Simulated brokerage fee 0.15% of every buy and sell. Sales also pay 0.1% personal income tax on the sale value, even at a loss.',
      zh: '模拟佣金为每笔买卖金额的 0.15%。卖出时还需按卖出金额缴纳 0.1% 个人所得税，即使亏损也要缴纳。',
    },
  },
  {
    title: { vi: 'Các loại lệnh', en: 'Order types', zh: '订单类型' },
    body: {
      vi: 'LO: lệnh giới hạn, khớp ở giá đặt hoặc tốt hơn. MP: lệnh thị trường, khớp ngay với giá tốt nhất đang chào (HOSE, phiên liên tục). ATO, ATC: khớp tại giá mở cửa, đóng cửa. Lệnh có hiệu lực trong ngày.',
      en: 'LO: limit order, fills at its price or better. MP: market order, fills at once against the best offers (HOSE, continuous trading). ATO, ATC: fill at the opening or closing price. Orders are valid for the day.',
      zh: 'LO：限价单，以指定价或更优价成交。MP：市价单，立即与最优报价成交（HOSE 连续竞价）。ATO、ATC：以开盘价或收盘价成交。订单当日有效。',
    },
  },
];

export const GLOSSARY: { term: Msg; def: Msg }[] = [
  { term: { vi: 'TC (tham chiếu)', en: 'Ref (TC)', zh: '参考价 (TC)' }, def: { vi: 'Giá tham chiếu: giá đóng cửa phiên trước, làm gốc tính trần, sàn.', en: 'Reference price: the previous close, base of the band.', zh: '参考价：前一交易日收盘价，用于计算涨跌停。' } },
  { term: { vi: 'KL (khối lượng)', en: 'Volume (KL)', zh: '成交量 (KL)' }, def: { vi: 'Khối lượng: số cổ phiếu đã khớp hoặc đang chờ ở một mức giá.', en: 'Volume: shares matched or waiting at a price.', zh: '成交量：已成交或在某价位等待的股数。' } },
  { term: { vi: 'Dư mua / Dư bán', en: 'Bids / Offers', zh: '买盘 / 卖盘' }, def: { vi: 'Ba mức giá mua cao nhất và bán thấp nhất đang chờ khớp (sổ lệnh).', en: 'Best three bids and offers waiting to match (order book).', zh: '等待成交的三档最高买价和最低卖价（盘口）。' } },
  { term: { vi: 'NN mua / bán', en: 'Foreign buy / sell', zh: '外资买 / 卖' }, def: { vi: 'Giá trị nhà đầu tư nước ngoài mua, bán trong phiên.', en: 'Value bought and sold by foreign investors today.', zh: '外资当日买入、卖出金额。' } },
  { term: { vi: 'Room NN', en: 'Foreign room', zh: '外资额度' }, def: { vi: 'Số cổ phiếu nhà đầu tư nước ngoài còn được mua.', en: 'Shares foreign investors may still buy.', zh: '外资尚可购买的股数。' } },
  { term: { vi: 'Giá vốn', en: 'Average cost', zh: '成本价' }, def: { vi: 'Giá mua bình quân của lô cổ phiếu, chưa gồm phí.', en: 'Average buy price of the lot, before fees.', zh: '持仓平均买入价（不含费用）。' } },
  { term: { vi: 'Hòa vốn', en: 'Break-even', zh: '保本价' }, def: { vi: 'Giá bán để thu về đúng số tiền bỏ ra sau phí mua, phí bán và thuế.', en: 'Sale price that recovers the outlay after both fees and tax.', zh: '扣除买卖手续费和税后收回成本的卖出价。' } },
];

export const FAQ: { q: Msg; a: Msg }[] = [
  {
    q: { vi: 'Sàn chứng khoán mô phỏng có dùng tiền thật không?', en: 'Does the stock simulator use real money?', zh: '股票模拟交易所使用真钱吗？' },
    a: {
      vi: 'Không. Bạn giao dịch bằng VNE Points, điểm học tập quy ước 1 VNE = 1.000 VNĐ, nên giá trên bảng (nghìn đồng) cũng chính là giá VNE. Không nạp, rút tiền thật. Giá và sổ lệnh là dữ liệu thật của HOSE, HNX lấy qua VPS.',
      en: 'No. You trade with VNE Points, learning points where 1 VNE = 1,000 VND, so a board price in thousand VND is also its VNE price. There are no real deposits or withdrawals. Prices and the order book are real HOSE and HNX data via VPS.',
      zh: '不使用。您用 VNE 积分交易（学习积分，约定 1 VNE = 1,000 越南盾），因此以千越南盾计的行情价格即为 VNE 价格。无法充值或提现真钱。价格和盘口为经 VPS 获取的 HOSE、HNX 真实数据。',
    },
  },
  {
    q: { vi: 'Lệnh của tôi khớp như thế nào?', en: 'How do my orders match?', zh: '我的订单如何成交？' },
    a: {
      vi: 'Lệnh MP và lệnh LO có giá chạm giá chào tốt nhất khớp ngay với ba mức giá đang chờ trên sổ lệnh thật. Lệnh LO chờ khớp khi giá khớp gần nhất chạm giá đặt. ATO khớp theo giá mở cửa, ATC theo giá đóng cửa. Lệnh chỉ khớp bằng dữ liệu của chính phiên đó và tự hủy, hoàn VNE nếu hết phiên chưa khớp.',
      en: 'MP orders, and LO orders priced at or through the best offer, fill at once against the three visible levels of the real book. A resting LO fills when the last traded price reaches it. ATO fills at the opening price, ATC at the closing price. Orders only fill on data from their own session and lapse, with VNE released, if unmatched at the close.',
      zh: 'MP 单以及价格达到最优报价的 LO 单会立即与真实盘口的三档报价成交。挂出的 LO 单在最新成交价触及时成交。ATO 以开盘价成交，ATC 以收盘价成交。订单只使用当日数据撮合，收盘未成交将失效并退还 VNE。',
    },
  },
  {
    q: { vi: 'Vì sao tôi chưa bán được cổ phiếu vừa mua?', en: 'Why can I not sell the shares I just bought?', zh: '为什么刚买的股票不能卖？' },
    a: {
      vi: 'Thị trường Việt Nam thanh toán T+2: cổ phiếu mua ngày T chỉ về tài khoản vào ngày giao dịch thứ hai sau đó và bán được từ 13:00. Danh mục ghi rõ ngày cổ phiếu về.',
      en: 'Vietnam settles on T+2: shares bought on day T arrive on the second trading day after and can be sold from 13:00. The portfolio shows the arrival date.',
      zh: '越南市场实行 T+2 交收：T 日买入的股票在其后第二个交易日到账，13:00 起可卖出。持仓列表会显示到账日期。',
    },
  },
  {
    q: { vi: 'Phí và thuế được tính ra sao?', en: 'How are fees and tax charged?', zh: '手续费和税如何计算？' },
    a: {
      vi: 'Mua: phí 0,15% giá trị lệnh. Bán: phí 0,15% và thuế thu nhập cá nhân 0,1% giá trị bán. Vì vậy giá phải tăng khoảng 0,4% mới hòa vốn; phiếu lệnh hiện sẵn giá hòa vốn.',
      en: 'Buy: 0.15% fee. Sell: 0.15% fee plus 0.1% personal income tax on the sale value. A price must rise about 0.4% to break even; the order ticket shows the break-even price.',
      zh: '买入：0.15% 手续费。卖出：0.15% 手续费加卖出金额 0.1% 的个人所得税。因此股价需上涨约 0.4% 才能保本，下单面板会显示保本价。',
    },
  },
  {
    q: { vi: 'Có giới hạn lãi mỗi ngày không?', en: 'Is there a daily profit limit?', zh: '每日盈利有上限吗？' },
    a: {
      vi: 'Có. Tổng lãi đã chốt trên các sàn mô phỏng tối đa 500 VNE mỗi ngày để giữ giá trị VNE Points. Lỗ thì không bị giới hạn, giống thị trường thật.',
      en: 'Yes. Realised profit across the simulated exchanges is capped at 500 VNE a day to protect the value of VNE Points. Losses are not capped, as in a real market.',
      zh: '有。所有模拟交易所的已实现盈利每天最多 500 VNE，以保护 VNE 积分的价值。亏损不设上限，与真实市场相同。',
    },
  },
  {
    q: { vi: 'Ngày lễ thì sao?', en: 'What about public holidays?', zh: '节假日怎么办？' },
    a: {
      vi: 'Sàn mô phỏng biết thứ Bảy, Chủ nhật nhưng chưa biết lịch nghỉ lễ. Ngày lễ không có giá mới nên lệnh không khớp và tự hết hiệu lực; ngày cổ phiếu về T+2 có thể sớm hơn thực tế.',
      en: 'The simulator knows weekends but not the holiday calendar. On a holiday there are no new prices, so orders do not fill and lapse; the T+2 arrival date may be earlier than in reality.',
      zh: '模拟器识别周末，但不包含节假日日历。节假日没有新价格，订单不会成交并自动失效；T+2 到账日期可能早于实际。',
    },
  },
];

/** Company name for display; on Chinese pages without Vietnamese diacritics. */
export function companyName(symbol: string, lang: 'vi' | 'en' | 'zh'): string {
  const n = COMPANY_NAMES[symbol];
  if (!n) return '';
  if (lang !== 'zh') return n;
  return n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
}
