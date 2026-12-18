/**
 * Trilingual teaching copy for the crypto exchange simulator (/mo-phong/san-crypto/).
 * Kept outside the components so the visible FAQ and the FAQPage JSON-LD stay identical.
 */
import type { TerminalLang } from './cryptoTerminalModel.ts';

export interface Tri {
  vi: string;
  en: string;
  zh: string;
}

export function pick(t: Tri, lang: TerminalLang): string {
  return lang === 'zh' ? t.zh : lang === 'en' ? t.en : t.vi;
}

export const LEARN_STEPS: Array<{ title: Tri; body: Tri }> = [
  {
    title: { vi: '1. Chọn cặp và đọc thị trường', en: '1. Pick a pair and read the market', zh: '1. 选择交易对并读懂行情' },
    body: {
      vi: 'Xem giá, biên độ 24h, khối lượng và sổ lệnh. Sổ lệnh lấy trực tiếp từ Binance, quy đổi sang VNE theo tỷ giá USD/VND.',
      en: 'Check price, 24h range, volume and the order book. The book streams straight from Binance and is converted to VNE at the USD/VND rate.',
      zh: '查看价格、24 小时区间、成交量和订单簿。订单簿直接来自 Binance，并按美元兑越南盾汇率换算为 VNE。',
    },
  },
  {
    title: { vi: '2. Lập kế hoạch trước khi vào lệnh', en: '2. Plan before you enter', zh: '2. 下单前先做计划' },
    body: {
      vi: 'Đặt Chốt lời (TP) và Cắt lỗ (SL) ngay trên phiếu lệnh. Phiếu tự tính lời ở TP, lỗ ở SL, tỷ lệ lời/rủi ro và giá thanh lý.',
      en: 'Set Take Profit (TP) and Stop Loss (SL) on the ticket. It computes profit at TP, loss at SL, the reward/risk ratio and the liquidation price.',
      zh: '在下单面板上设置止盈 (TP) 和止损 (SL)。面板会计算止盈收益、止损亏损、盈亏比和强平价。',
    },
  },
  {
    title: { vi: '3. Quản lý vị thế và rút kinh nghiệm', en: '3. Manage positions and review', zh: '3. 管理仓位并复盘' },
    body: {
      vi: 'Theo dõi lời/lỗ tạm tính, sửa TP/SL khi giá chạy. Thẻ Hiệu suất cho biết tỷ lệ thắng, hệ số lợi nhuận; tải nhật ký CSV để phân tích.',
      en: 'Watch unrealised PnL and adjust TP/SL as price moves. The Performance tab shows win rate and profit factor; export the CSV journal for analysis.',
      zh: '关注未实现盈亏，随价格调整止盈止损。“绩效”标签显示胜率和盈利因子；可导出 CSV 交易日志进行分析。',
    },
  },
];

export const GLOSSARY: Array<{ term: Tri; def: Tri }> = [
  {
    term: { vi: 'Sổ lệnh (Order book)', en: 'Order book', zh: '订单簿' },
    def: {
      vi: 'Danh sách lệnh mua (xanh) và bán (đỏ) đang chờ. Thanh nền càng dài thì thanh khoản cộng dồn tại mức giá đó càng lớn.',
      en: 'Resting buy (green) and sell (red) orders. The longer the background bar, the more cumulative liquidity at that price.',
      zh: '挂单中的买单（绿）和卖单（红）。背景条越长，表示该价位累计流动性越大。',
    },
  },
  {
    term: { vi: 'Chênh lệch giá (Spread)', en: 'Spread', zh: '买卖价差' },
    def: {
      vi: 'Khoảng cách giữa giá bán thấp nhất và giá mua cao nhất. Spread hẹp là dấu hiệu thị trường thanh khoản tốt.',
      en: 'The gap between the lowest ask and the highest bid. A tight spread signals a liquid market.',
      zh: '最低卖价与最高买价之间的差距。价差越小，市场流动性越好。',
    },
  },
  {
    term: { vi: 'Lệnh thị trường và lệnh giới hạn', en: 'Market vs. limit order', zh: '市价单与限价单' },
    def: {
      vi: 'Lệnh thị trường khớp ngay ở giá tốt nhất (trả phí taker 0,1%). Lệnh giới hạn chờ đến giá bạn đặt và được hoàn phí maker 0,02%.',
      en: 'A market order fills now at the best price (0.1% taker fee). A limit order waits for your price and earns a 0.02% maker rebate.',
      zh: '市价单按最优价立即成交（0.1% 吃单费）。限价单等待指定价格，并获得 0.02% 挂单返佣。',
    },
  },
  {
    term: { vi: 'Long và Short', en: 'Long and short', zh: '做多与做空' },
    def: {
      vi: 'Long là mua với kỳ vọng giá tăng; Short là bán khống với kỳ vọng giá giảm. Short chỉ có trong mô phỏng và sản phẩm phái sinh.',
      en: 'Long means buying to profit from a rise; short means selling to profit from a fall. Shorting needs derivatives or margin.',
      zh: '做多是买入博取上涨；做空是卖出博取下跌。做空需要衍生品或保证金交易。',
    },
  },
  {
    term: { vi: 'Đòn bẩy và giá thanh lý', en: 'Leverage and liquidation', zh: '杠杆与强平' },
    def: {
      vi: 'Đòn bẩy 5x nhân lời lỗ lên 5 lần. Trên sàn này, khi lỗ 90% ký quỹ (giá đi ngược 18% với 5x) vị thế bị thanh lý.',
      en: '5x leverage multiplies gains and losses by five. Here a position is liquidated once it loses 90% of margin (an 18% adverse move at 5x).',
      zh: '5 倍杠杆会把盈亏放大 5 倍。本平台在亏损达保证金 90% 时强平（5 倍杠杆下反向波动 18%）。',
    },
  },
  {
    term: { vi: 'Trượt giá (Slippage)', en: 'Slippage', zh: '滑点' },
    def: {
      vi: 'Chênh lệch giữa giá bạn thấy và giá khớp thực tế khi lệnh lớn ăn qua nhiều mức giá trong sổ lệnh.',
      en: 'The difference between the quoted and the filled price when a large order eats through several book levels.',
      zh: '大额订单吃掉订单簿多个价位时，报价与实际成交价之间的差异。',
    },
  },
  {
    term: { vi: 'Tỷ lệ lời/rủi ro (R:R)', en: 'Reward/risk (R:R)', zh: '盈亏比 (R:R)' },
    def: {
      vi: 'Số tiền kỳ vọng lời ở TP chia cho số tiền chấp nhận lỗ ở SL. R:R 2 nghĩa là chỉ cần thắng hơn 1/3 số lệnh là hòa vốn.',
      en: 'Expected profit at TP divided by accepted loss at SL. With R:R 2 you break even by winning just over a third of trades.',
      zh: '止盈预期收益除以止损可接受亏损。盈亏比为 2 时，胜率略高于三分之一即可保本。',
    },
  },
  {
    term: { vi: 'Hệ số lợi nhuận (Profit factor)', en: 'Profit factor', zh: '盈利因子' },
    def: {
      vi: 'Tổng lời của lệnh thắng chia tổng lỗ của lệnh thua. Trên 1 là có lãi; trên 1,5 là chiến lược khá ổn định.',
      en: 'Gross profit of winners divided by gross loss of losers. Above 1 is profitable; above 1.5 is fairly robust.',
      zh: '盈利交易总收益除以亏损交易总亏损。大于 1 表示盈利；大于 1.5 表示策略较稳健。',
    },
  },
];

export const FAQ: Array<{ q: Tri; a: Tri }> = [
  {
    q: { vi: 'Sàn mô phỏng này có dùng tiền thật không?', en: 'Does this simulator use real money?', zh: '这个模拟交易所使用真钱吗？' },
    a: {
      vi: 'Không. Bạn giao dịch bằng VNE Points (điểm học tập, quy ước 1 VNE = 1.000 VNĐ) và không thể nạp hay rút tiền thật. Giá, sổ lệnh và lệnh khớp gần đây là dữ liệu thật từ Binance để việc luyện tập sát thực tế.',
      en: 'No. You trade with VNE Points (learning points, 1 VNE = 1,000 VND by convention) and cannot deposit or withdraw real money. Prices, the order book and recent trades are real Binance data so practice feels realistic.',
      zh: '不使用。您用 VNE 积分（学习积分，约定 1 VNE = 1,000 越南盾）交易，不能充值或提现真钱。价格、订单簿和最新成交均为 Binance 真实数据，使练习更贴近实战。',
    },
  },
  {
    q: { vi: 'Giá VNE được tính thế nào?', en: 'How is the VNE price calculated?', zh: 'VNE 价格如何计算？' },
    a: {
      vi: 'Giá VNE = giá USDT trên Binance × tỷ giá USD/VND ÷ 1.000. Ví dụ BTC 44.500 USDT và tỷ giá 26.200 thì giá là khoảng 1.165.900 VNE.',
      en: 'VNE price = Binance USDT price × USD/VND rate ÷ 1,000. For example BTC at 44,500 USDT and a 26,200 rate gives about 1,165,900 VNE.',
      zh: 'VNE 价格 = Binance USDT 价格 × 美元兑越南盾汇率 ÷ 1,000。例如 BTC 为 44,500 USDT、汇率 26,200 时，约为 1,165,900 VNE。',
    },
  },
  {
    q: { vi: 'Vì sao lời mỗi ngày bị giới hạn 500 VNE?', en: 'Why is daily profit capped at 500 VNE?', zh: '为什么每日盈利上限为 500 VNE？' },
    a: {
      vi: 'Để VNE Points không bị lạm phát và bảng xếp hạng công bằng. Lỗ không bị giới hạn, nên quản trị rủi ro vẫn là kỹ năng chính cần luyện.',
      en: 'To keep VNE Points from inflating and keep leaderboards fair. Losses are not capped, so risk management remains the key skill to practise.',
      zh: '为防止 VNE 积分通胀并保持排行榜公平。亏损不设上限，因此风险管理仍是需要练习的核心技能。',
    },
  },
  {
    q: { vi: 'Lệnh chờ, TP/SL và thanh lý chạy khi nào?', en: 'When do limit orders, TP/SL and liquidation trigger?', zh: '限价单、止盈止损和强平何时触发？' },
    a: {
      vi: 'Khi bạn đang mở trang, hệ thống so giá mới nhất với lệnh của bạn mỗi khi có giá mới. Đóng trang thì lệnh tạm dừng và chạy tiếp khi bạn quay lại.',
      en: 'While the page is open, every new price is checked against your orders. If you close the page they pause and resume when you return.',
      zh: '页面打开时，每个新价格都会与您的订单比对。关闭页面后订单暂停，返回时继续执行。',
    },
  },
  {
    q: { vi: 'Giao dịch crypto ở Việt Nam có hợp pháp không?', en: 'Is crypto trading legal in Vietnam?', zh: '在越南交易加密货币合法吗？' },
    a: {
      vi: 'Từ 9/9/2025, Nghị quyết 05/2025/NQ-CP cho thí điểm thị trường tài sản mã hóa trong 5 năm: chỉ tổ chức được Bộ Tài chính cấp phép mới được cung cấp dịch vụ, và tài sản mã hóa không phải phương tiện thanh toán. Sàn mô phỏng này chỉ phục vụ học tập, không phải lời khuyên đầu tư.',
      en: 'Since 9 Sep 2025, Resolution 05/2025/NQ-CP has run a five-year pilot crypto-asset market: only providers licensed by the Ministry of Finance may offer services, and crypto is not legal tender. This simulator is for learning only and is not investment advice.',
      zh: '自 2025 年 9 月 9 日起，第 05/2025/NQ-CP 号决议开展为期五年的加密资产市场试点：只有获财政部许可的机构才能提供服务，加密资产不是支付手段。本模拟器仅供学习，不构成投资建议。',
    },
  },
];

export const RISK_NOTE: Tri = {
  vi: 'Mô phỏng chỉ phục vụ học tập. Trên thị trường thật, đòn bẩy có thể làm mất toàn bộ vốn trong vài phút; hãy chỉ giao dịch qua tổ chức được cấp phép và với số tiền chấp nhận mất.',
  en: 'For learning only. In real markets leverage can wipe out your capital within minutes; trade only through licensed providers and with money you can afford to lose.',
  zh: '仅供学习。在真实市场中，杠杆可能在几分钟内让您损失全部本金；请仅通过持牌机构交易，并只投入可承受损失的资金。',
};
