/**
 * Trilingual FAQ copy for /gia-chung-khoan/. Answers embed live numbers so the visible
 * FAQ and the FAQPage JSON-LD always say the same thing.
 */
import { type StockLang, formatMoneyMn, formatPct, formatPoints, formatSigned } from './stockModel.ts';

export interface StockFaqInput {
  vnIndex: number;
  vnIndexChange: number;
  vnIndexPct: number;
  vn30: number;
  hnx: number;
  upcom: number;
  hoseValueMn: number;
  up: number;
  down: number;
  flat: number;
  foreignNetMn: number;
  updatedLabel: string;
}

export interface StockFaqItem {
  q: string;
  a: string;
}

export function buildStockFaq(lang: StockLang, d: StockFaqInput): StockFaqItem[] {
  const vni = formatPoints(d.vnIndex, lang);
  const ch = formatSigned(d.vnIndexChange, lang);
  const pct = formatPct(d.vnIndexPct, lang);
  const vn30 = formatPoints(d.vn30, lang);
  const hnx = formatPoints(d.hnx, lang);
  const upcom = formatPoints(d.upcom, lang);
  const value = d.hoseValueMn > 0 ? formatMoneyMn(d.hoseValueMn, lang) : '';
  const fNet = formatMoneyMn(Math.abs(d.foreignNetMn), lang);
  const hasLive = d.vnIndex > 0;
  const hasBreadth = d.up + d.down + d.flat > 0;

  if (lang === 'en') {
    return [
      {
        q: 'What is the VN-Index today?',
        a: hasLive
          ? `As of ${d.updatedLabel}, the VN-Index stands at ${vni} points (${ch}, ${pct}). VN30 is at ${vn30}, HNX-Index at ${hnx} and UPCoM-Index at ${upcom}.${value ? ` Matched value on HOSE so far is ${value}.` : ''}${hasBreadth ? ` On HOSE, ${d.up} stocks are up, ${d.down} down and ${d.flat} unchanged.` : ''}`
          : 'The VN-Index is the capitalisation-weighted index of all stocks listed on the Ho Chi Minh City Stock Exchange (HOSE). This page shows it live during trading hours together with VN30, HNX-Index and UPCoM-Index.',
      },
      {
        q: 'What are the trading hours of the Vietnamese stock market?',
        a: 'Monday to Friday, except public holidays. On HOSE: opening auction (ATO) 9:00 to 9:15, continuous matching 9:15 to 11:30, lunch break 11:30 to 13:00, continuous matching 13:00 to 14:30, closing auction (ATC) 14:30 to 14:45, then put-through deals until 15:00. HNX has no opening auction and UPCoM trades by continuous matching only.',
      },
      {
        q: 'What do the colours on a Vietnamese price board mean?',
        a: 'Purple is the ceiling price (the highest allowed today), cyan or blue is the floor price (the lowest allowed), green means above the reference price, red means below it and yellow means equal to the reference price, which is usually yesterday’s close.',
      },
      {
        q: 'How far can a stock move in one day?',
        a: 'The daily price band is ±7% of the reference price on HOSE, ±10% on HNX and ±15% on UPCoM. On the first trading day after listing the band widens to ±20% on HOSE, ±30% on HNX and ±40% on UPCoM.',
      },
      {
        q: 'What does foreign net buying or selling mean?',
        a: `It is the value foreign investors bought minus the value they sold through order matching. A positive number is net buying, a negative one net selling.${hasLive ? ` Today foreign investors have net ${d.foreignNetMn >= 0 ? 'bought' : 'sold'} about ${fNet} across HOSE and HNX.` : ''} Put-through (negotiated) deals are not included.`,
      },
      {
        q: 'What fees and taxes apply when trading stocks in Vietnam?',
        a: 'Brokers charge a commission on each buy and sell order, typically 0.1% to 0.35% of the order value depending on the firm and account type. When you sell, 0.1% of the sale value is withheld as personal income tax, whether you made a profit or not. Cash dividends are taxed at 5%. Use the profit calculator on this page to see your break-even price.',
      },
      {
        q: 'When can I sell shares I just bought (T+2)?',
        a: 'Trades settle on T+2: shares bought on day T arrive in your account in the afternoon of the second working day after the trade, and you can sell them from then. A board lot is 100 shares on HOSE and HNX; orders of 1 to 99 shares are odd lots and are matched separately.',
      },
      {
        q: 'What is the VN30 index?',
        a: 'VN30 tracks the 30 largest and most liquid stocks on HOSE, weighted by free-float capitalisation with a cap per stock. The basket is reviewed twice a year, in January and July. VN30 is also the underlying of Vietnam’s index futures and of popular ETFs.',
      },
    ];
  }

  if (lang === 'zh') {
    return [
      {
        q: '今天 VN-Index 是多少点？',
        a: hasLive
          ? `截至 ${d.updatedLabel}，VN-Index 报 ${vni} 点（${ch}，${pct}）。VN30 报 ${vn30}，HNX-Index 报 ${hnx}，UPCoM-Index 报 ${upcom}。${value ? `HOSE 目前成交额 ${value}。` : ''}${hasBreadth ? `HOSE 上涨 ${d.up} 只、下跌 ${d.down} 只、平盘 ${d.flat} 只。` : ''}`
          : 'VN-Index 是胡志明市证券交易所（HOSE）全部上市股票的市值加权指数。本页在交易时段实时显示 VN-Index、VN30、HNX-Index 和 UPCoM-Index。',
      },
      {
        q: '越南股市的交易时间是什么时候？',
        a: '周一至周五（法定节假日除外）。HOSE：9:00–9:15 开盘集合竞价（ATO），9:15–11:30 连续竞价，11:30–13:00 午休，13:00–14:30 连续竞价，14:30–14:45 收盘集合竞价（ATC），之后至 15:00 为大宗协议交易。HNX 没有开盘集合竞价，UPCoM 只有连续竞价。',
      },
      {
        q: '越南行情板上的颜色代表什么？',
        a: '紫色为涨停价（当日最高允许价），青色或蓝色为跌停价（当日最低允许价），绿色表示高于参考价，红色表示低于参考价，黄色表示等于参考价（通常为前一交易日收盘价）。',
      },
      {
        q: '股票一天最多能涨跌多少？',
        a: '每日涨跌幅限制：HOSE 为参考价的 ±7%，HNX 为 ±10%，UPCoM 为 ±15%。新股上市首日分别放宽至 ±20%、±30% 和 ±40%。',
      },
      {
        q: '外资净买入/净卖出是什么意思？',
        a: `指外国投资者通过撮合成交买入的金额减去卖出的金额，正数为净买入，负数为净卖出。${hasLive ? `今天外资在 HOSE 与 HNX 合计净${d.foreignNetMn >= 0 ? '买入' : '卖出'}约 ${fNet}。` : ''}不含大宗协议交易。`,
      },
      {
        q: '在越南买卖股票要交哪些费用和税？',
        a: '券商对每笔买入和卖出收取佣金，通常为成交额的 0.1%–0.35%，视券商和账户类型而定。卖出时无论盈亏均按卖出金额代扣 0.1% 个人所得税，现金股息按 5% 征税。可使用本页的盈亏计算器查看保本价。',
      },
      {
        q: '刚买的股票什么时候可以卖（T+2）？',
        a: '越南实行 T+2 结算：T 日买入的股票在第二个工作日下午到账，之后即可卖出。HOSE 和 HNX 的整手为 100 股，1–99 股为零股，单独撮合。',
      },
      {
        q: 'VN30 指数是什么？',
        a: 'VN30 追踪 HOSE 上市值最大、流动性最好的 30 只股票，按自由流通市值加权并设个股权重上限，每年 1 月和 7 月调整两次。VN30 也是越南股指期货和多只热门 ETF 的标的。',
      },
    ];
  }

  return [
    {
      q: 'VN-Index hôm nay bao nhiêu điểm?',
      a: hasLive
        ? `Lúc ${d.updatedLabel}, VN-Index đạt ${vni} điểm (${ch} điểm, ${pct}). VN30 ở mức ${vn30}, HNX-Index ${hnx}, UPCoM-Index ${upcom}.${value ? ` Giá trị khớp lệnh trên HOSE đến lúc này là ${value} đồng.` : ''}${hasBreadth ? ` Trên HOSE có ${d.up} mã tăng, ${d.down} mã giảm và ${d.flat} mã đứng giá.` : ''}`
        : 'VN-Index là chỉ số tính theo vốn hóa của toàn bộ cổ phiếu niêm yết trên Sở Giao dịch Chứng khoán TP.HCM (HOSE). Trang này cập nhật VN-Index, VN30, HNX-Index và UPCoM-Index trong giờ giao dịch.',
    },
    {
      q: 'Giờ giao dịch chứng khoán Việt Nam là khi nào?',
      a: 'Thứ Hai đến thứ Sáu, trừ ngày lễ. Trên HOSE: 9:00–9:15 phiên mở cửa (ATO), 9:15–11:30 khớp lệnh liên tục, 11:30–13:00 nghỉ trưa, 13:00–14:30 khớp lệnh liên tục, 14:30–14:45 phiên đóng cửa (ATC), sau đó giao dịch thỏa thuận đến 15:00. HNX không có phiên ATO, còn UPCoM chỉ khớp lệnh liên tục.',
    },
    {
      q: 'Màu sắc trên bảng giá chứng khoán có ý nghĩa gì?',
      a: 'Màu tím là giá trần (cao nhất được phép trong ngày), xanh lam là giá sàn (thấp nhất được phép), xanh lá là giá cao hơn tham chiếu, đỏ là thấp hơn tham chiếu, vàng là bằng giá tham chiếu (thường là giá đóng cửa phiên trước).',
    },
    {
      q: 'Biên độ dao động giá trong một phiên là bao nhiêu?',
      a: 'Biên độ là ±7% so với giá tham chiếu trên HOSE, ±10% trên HNX và ±15% trên UPCoM. Ngày giao dịch đầu tiên sau khi niêm yết, biên độ nới lên ±20% trên HOSE, ±30% trên HNX và ±40% trên UPCoM.',
    },
    {
      q: 'Khối ngoại mua ròng, bán ròng nghĩa là gì?',
      a: `Là giá trị nhà đầu tư nước ngoài mua trừ đi giá trị họ bán qua khớp lệnh. Số dương là mua ròng, số âm là bán ròng.${hasLive ? ` Hôm nay khối ngoại đang ${d.foreignNetMn >= 0 ? 'mua ròng' : 'bán ròng'} khoảng ${fNet} đồng trên HOSE và HNX.` : ''} Số liệu chưa gồm giao dịch thỏa thuận.`,
    },
    {
      q: 'Mua bán cổ phiếu mất những khoản phí và thuế nào?',
      a: 'Công ty chứng khoán thu phí môi giới cho mỗi lệnh mua và bán, thường từ 0,1% đến 0,35% giá trị lệnh tùy công ty và loại tài khoản. Khi bán, 0,1% giá trị bán bị khấu trừ thuế thu nhập cá nhân dù lãi hay lỗ. Cổ tức bằng tiền chịu thuế 5%. Dùng máy tính lãi lỗ trên trang này để biết giá hòa vốn.',
    },
    {
      q: 'Mua cổ phiếu hôm nay thì khi nào bán được (T+2)?',
      a: 'Thị trường thanh toán theo chu kỳ T+2: cổ phiếu mua ngày T về tài khoản vào chiều ngày làm việc thứ hai sau đó và bán được từ lúc ấy. Lô chẵn trên HOSE và HNX là 100 cổ phiếu; lệnh từ 1 đến 99 cổ phiếu là lô lẻ, được khớp riêng.',
    },
    {
      q: 'Chỉ số VN30 là gì?',
      a: 'VN30 gồm 30 cổ phiếu có vốn hóa và thanh khoản lớn nhất trên HOSE, tính theo vốn hóa tự do chuyển nhượng có giới hạn tỷ trọng mỗi mã. Rổ được xét lại hai lần mỗi năm vào tháng 1 và tháng 7. VN30 cũng là chỉ số cơ sở của hợp đồng tương lai và nhiều quỹ ETF phổ biến.',
    },
  ];
}
