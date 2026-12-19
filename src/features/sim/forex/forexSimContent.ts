/**
 * Text content for /mo-phong/san-ngoai-hoi/: FAQ (also used for JSON-LD), simulator rules and
 * the learning cards. Vietnamese, English and Chinese; keep api/ssr_render.php block 4c5 in step.
 */
import type { Tri } from './forexSimModel.ts';

export const FAQ: Array<{ q: Tri; a: Tri }> = [
  {
    q: { vi: 'Sàn ngoại hối mô phỏng có dùng tiền thật không?', en: 'Does the forex simulator use real money?', zh: '外汇模拟交易所使用真钱吗？' },
    a: {
      vi: 'Không. Bạn giao dịch bằng VNE Points (điểm học tập, quy ước 1 VNE = 1.000 VNĐ) và không thể nạp hay rút tiền thật. Tỷ giá là tỷ giá thật trên thị trường liên ngân hàng quốc tế. Tại Việt Nam, cá nhân không được phép giao dịch ký quỹ ngoại hối qua các sàn forex trực tuyến.',
      en: 'No. You trade with VNE Points (learning points, 1 VNE = 1,000 VND by convention) and cannot deposit or withdraw real money. Rates are real international interbank rates. In Vietnam, individuals are not permitted to trade margin forex through online forex brokers.',
      zh: '不使用。您用 VNE 积分（学习积分，约定 1 VNE = 1,000 越南盾）交易，不能充值或提现真钱。汇率为国际银行间市场的真实汇率。在越南，个人不得通过在线外汇平台进行外汇保证金交易。',
    },
  },
  {
    q: { vi: 'Tỷ giá lấy từ đâu, bao lâu cập nhật một lần?', en: 'Where do the rates come from and how often do they update?', zh: '汇率来自哪里，多久更新一次？' },
    a: {
      vi: 'Tỷ giá 21 cặp tiền và chỉ số DXY lấy từ Yahoo Finance, máy chủ VNEconomics cập nhật mỗi phút. Với các cặp có VND, trang hiện thêm giá mua bán thật của Vietcombank, BIDV, Techcombank và Eximbank để so sánh.',
      en: 'The 21 pairs and the DXY index come from Yahoo Finance and are refreshed by the VNEconomics server every minute. For the dong pairs the page also shows real buy and sell rates from Vietcombank, BIDV, Techcombank and Eximbank.',
      zh: '21 个货币对和美元指数来自 Yahoo Finance，VNEconomics 服务器每分钟更新。越南盾货币对还会显示越南外贸银行、BIDV、Techcombank 和 Eximbank 的真实买卖价以供比较。',
    },
  },
  {
    q: { vi: 'Lời lỗ được tính thế nào khi giá là tỷ giá chứ không phải VNE?', en: 'How is profit calculated when the price is an exchange rate, not VNE?', zh: '价格是汇率而非 VNE 时，盈亏如何计算？' },
    a: {
      vi: 'Lời/lỗ = ký quỹ × đòn bẩy × phần trăm thay đổi của tỷ giá (đảo dấu với lệnh Bán). Ví dụ ký quỹ 100 VNE, đòn bẩy 30x, Mua EUR/USD ở 1,04000 và đóng ở 1,04520 (+52 pip, +0,5%): lời 100 × 30 × 0,5% = 15 VNE, trừ phí.',
      en: 'PnL = margin × leverage × percentage change of the rate (reversed for a short). Example: 100 VNE margin at 30x, buy EUR/USD at 1.04000 and close at 1.04520 (+52 pips, +0.5%): profit 100 × 30 × 0.5% = 15 VNE before fees.',
      zh: '盈亏 = 保证金 × 杠杆 × 汇率变动百分比（做空则相反）。例如保证金 100 VNE、30 倍杠杆，在 1.04000 买入欧元/美元并在 1.04520 平仓（+52 点，+0.5%）：盈利 100 × 30 × 0.5% = 15 VNE（未扣手续费）。',
    },
  },
  {
    q: { vi: 'Pip và lot là gì?', en: 'What are pips and lots?', zh: '什么是点（pip）和手（lot）？' },
    a: {
      vi: 'Pip là bước giá chuẩn: 0,0001 với hầu hết các cặp, 0,01 với cặp có yên Nhật. Lot chuẩn là 100.000 đơn vị đồng tiền cơ sở; với EUR/USD, mỗi pip của 1 lot chuẩn bằng 10 USD. Mini lot = 0,1 lot, micro lot = 0,01 lot. Phiếu lệnh luôn quy đổi vị thế của bạn ra lot và giá trị 1 pip.',
      en: 'A pip is the standard price step: 0.0001 for most pairs, 0.01 for yen pairs. A standard lot is 100,000 units of the base currency; on EUR/USD one pip on one lot is worth 10 USD. A mini lot is 0.1 lot, a micro lot 0.01. The ticket always converts your position into lots and pip value.',
      zh: '点是标准价格单位：大多数货币对为 0.0001，日元货币对为 0.01。标准手为 100,000 单位基础货币；欧元/美元 1 标准手每点价值 10 美元。迷你手 = 0.1 手，微型手 = 0.01 手。下单面板会将您的仓位换算为手数和每点价值。',
    },
  },
  {
    q: { vi: 'Vì sao có lúc không đặt được lệnh thị trường?', en: 'Why can I sometimes not place a market order?', zh: '为什么有时无法下市价单？' },
    a: {
      vi: 'Thị trường ngoại hối mở 24 giờ từ 5:00 sáng thứ Hai đến 5:00 sáng thứ Bảy giờ Việt Nam (4:00 khi Mỹ áp dụng giờ mùa hè). Cuối tuần, hoặc khi tỷ giá chưa cập nhật lại, lệnh thị trường tạm khóa; lệnh giới hạn vẫn đặt được và chờ khớp khi thị trường mở.',
      en: 'The FX market runs 24 hours from 05:00 Monday to 05:00 Saturday Vietnam time (04:00 during US daylight saving). At weekends, or while a rate has not updated, market orders pause; limit orders can still be placed and wait for the open.',
      zh: '外汇市场在越南时间周一 05:00 至周六 05:00 连续 24 小时交易（美国夏令时期间为 04:00）。周末或汇率未更新时暂停市价单；限价单仍可挂出并等待开市成交。',
    },
  },
  {
    q: { vi: 'Đòn bẩy tối đa bao nhiêu?', en: 'What is the maximum leverage?', zh: '最高杠杆是多少？' },
    a: {
      vi: 'Theo mức các cơ quan quản lý châu Âu (ESMA) cho nhà đầu tư cá nhân: 30x với cặp chính, 20x với cặp chéo, 10x với các đồng tiền châu Á, 5x với cặp VND. Vị thế bị thanh lý khi lỗ 90% ký quỹ: ở 30x chỉ cần tỷ giá đi ngược 3%.',
      en: 'In line with European (ESMA) retail limits: 30x on majors, 20x on crosses, 10x on Asian currencies and 5x on dong pairs. A position is liquidated at a 90% margin loss: at 30x a 3% adverse move is enough.',
      zh: '参照欧洲证券与市场管理局（ESMA）对散户的上限：主要货币对 30 倍、交叉盘 20 倍、亚洲货币 10 倍、越南盾货币对 5 倍。亏损达保证金 90% 时强制平仓：30 倍杠杆下反向波动 3% 即触发。',
    },
  },
];

export const RULES: Tri[] = [
  { vi: 'Tỷ giá thật, cập nhật mỗi phút. Mua khớp ở giá chào bán (ask), bán khớp ở giá chào mua (bid): chênh lệch (spread) là chi phí chính, như ở ngân hàng hay đại lý ngoại hối.', en: 'Real rates, refreshed every minute. Buys fill at the ask and sells at the bid: the spread is the main cost, as at a bank or FX dealer.', zh: '真实汇率，每分钟更新。买入按卖出价（ask）成交，卖出按买入价（bid）成交：点差是主要成本，与银行或外汇交易商相同。' },
  { vi: 'Phí 0,05% trên ký quỹ mỗi chiều với lệnh thị trường; lệnh giới hạn được hoàn 0,02%.', en: '0.05% fee on margin each way for market orders; limit orders earn a 0.02% rebate.', zh: '市价单每边按保证金收取 0.05% 手续费；限价单返还 0.02%。' },
  { vi: 'Đòn bẩy tối đa: 30x cặp chính, 20x cặp chéo, 10x châu Á, 5x cặp VND. Thanh lý khi lỗ 90% ký quỹ.', en: 'Max leverage: 30x majors, 20x crosses, 10x Asia, 5x dong pairs. Liquidation at a 90% margin loss.', zh: '最高杠杆：主要货币对 30 倍、交叉盘 20 倍、亚洲 10 倍、越南盾 5 倍。亏损 90% 保证金时强平。' },
  { vi: 'Lệnh thị trường, lệnh chờ, chốt lời, cắt lỗ và thanh lý chỉ chạy khi thị trường mở và tỷ giá mới (dưới 30 phút; cặp VND dưới 6 giờ).', en: 'Market orders, pending limits, take-profit, stop-loss and liquidation run only while the market is open and the rate is fresh (under 30 minutes; dong pairs under 6 hours).', zh: '市价单、挂单、止盈、止损和强平仅在市场开放且汇率新鲜时执行（30 分钟内；越南盾货币对 6 小时内）。' },
  { vi: 'Trần lời 500 VNE mỗi ngày cho tất cả các sàn mô phỏng. Không tính lãi qua đêm (swap) để giữ luật đơn giản.', en: 'A 500 VNE daily profit cap across all simulators. No overnight swap is charged, to keep the rules simple.', zh: '所有模拟交易所每日盈利上限 500 VNE。为简化规则，不收取隔夜利息（掉期）。' },
  { vi: 'Lệnh từ phiên bản cũ (USD/VNE, EUR/VNE… giá mô phỏng) đóng đúng bằng giá vào để hoàn ký quỹ; lệnh chờ cũ chỉ hủy được.', en: 'Orders from the old version (USD/VNE, EUR/VNE… simulated prices) close at entry to refund the margin; old pending orders can only be cancelled.', zh: '旧版订单（USD/VNE、EUR/VNE……模拟价格）按开仓价平仓以退还保证金；旧挂单只能取消。' },
];

export const LEARN: Array<{ title: Tri; body: Tri }> = [
  {
    title: { vi: 'Đọc một cặp tiền', en: 'Reading a currency pair', zh: '如何读货币对' },
    body: {
      vi: 'EUR/USD = 1,04235 nghĩa là 1 euro đổi được 1,04235 đô la. Đồng đứng trước là tiền cơ sở, đồng đứng sau là tiền định giá. Mua EUR/USD là đặt cược euro mạnh lên so với đô la; Bán là ngược lại.',
      en: 'EUR/USD = 1.04235 means one euro buys 1.04235 dollars. The first currency is the base, the second the quote. Buying EUR/USD bets the euro will rise against the dollar; selling bets the opposite.',
      zh: '欧元/美元 = 1.04235 表示 1 欧元可兑换 1.04235 美元。前者为基础货币，后者为报价货币。买入欧元/美元即押注欧元兑美元升值，卖出则相反。',
    },
  },
  {
    title: { vi: 'Spread: chi phí ẩn', en: 'The spread: a hidden cost', zh: '点差：隐性成本' },
    body: {
      vi: 'Luôn có hai giá: bid (người khác mua của bạn) và ask (người khác bán cho bạn). Vừa mở lệnh là bạn đã lỗ đúng bằng spread. Spread hẹp nhất khi London và New York cùng mở (khoảng 20:00–24:00 giờ VN mùa đông) và rộng ra vào cuối phiên Mỹ.',
      en: 'There are always two prices: the bid (what others pay you) and the ask (what they charge you). You are down by the spread the moment you open. Spreads are tightest when London and New York overlap (about 20:00–24:00 Vietnam time in winter) and widen after the US close.',
      zh: '总有两个价格：买入价（别人向你买的价）和卖出价（别人卖给你的价）。开仓瞬间即亏损一个点差。伦敦与纽约重叠时段（冬季约越南时间 20:00–24:00）点差最窄，美盘收盘后变宽。',
    },
  },
  {
    title: { vi: 'Đòn bẩy và ký quỹ', en: 'Leverage and margin', zh: '杠杆与保证金' },
    body: {
      vi: 'Tỷ giá một ngày thường chỉ đi 0,3–1%, nên sàn ngoại hối cho vay đòn bẩy cao. 30x biến 0,5% thành 15% ký quỹ, theo cả hai chiều. Quy tắc phổ biến: mỗi lệnh chỉ chấp nhận rủi ro 1–2% tài khoản và luôn đặt cắt lỗ.',
      en: 'Exchange rates usually move only 0.3–1% a day, so FX brokers lend high leverage. 30x turns 0.5% into 15% of margin, in both directions. A common rule: risk only 1–2% of the account per trade and always use a stop.',
      zh: '汇率每日通常仅波动 0.3–1%，因此外汇平台提供高杠杆。30 倍杠杆把 0.5% 变成保证金的 15%，盈亏皆然。常见原则：每笔交易只承担账户 1–2% 的风险，并始终设置止损。',
    },
  },
  {
    title: { vi: 'Lãi suất dẫn dắt tỷ giá', en: 'Interest rates drive currencies', zh: '利率驱动汇率' },
    body: {
      vi: 'Tiền chảy về nơi lãi suất cao. Khi Fed tăng lãi suất nhanh hơn ECB, đô la thường mạnh lên. Carry trade là vay đồng lãi thấp (yên, franc) để nắm đồng lãi cao (đô la Úc, đô la Mỹ), ăn chênh lệch lãi suất qua đêm (swap).',
      en: 'Money flows to higher yields. When the Fed raises rates faster than the ECB, the dollar usually strengthens. A carry trade borrows a low-yield currency (yen, franc) to hold a high-yield one (Aussie or US dollar) and earns the overnight swap.',
      zh: '资金流向高收益。美联储加息快于欧洲央行时，美元通常走强。套息交易是借入低息货币（日元、瑞郎）持有高息货币（澳元、美元），赚取隔夜利差（掉期）。',
    },
  },
  {
    title: { vi: 'Tin tức làm giá chạy mạnh', en: 'News that moves rates', zh: '推动汇率的新闻' },
    body: {
      vi: 'Bảng lương phi nông nghiệp Mỹ (NFP, thứ Sáu đầu tháng), CPI, các cuộc họp Fed, ECB, BoJ và phát biểu của thống đốc. Trước và sau tin lớn, spread nới rộng và giá có thể nhảy qua mức cắt lỗ (trượt giá).',
      en: 'US non-farm payrolls (first Friday of the month), CPI, Fed/ECB/BoJ meetings and governors’ speeches. Around big releases spreads widen and prices can jump through stops (slippage).',
      zh: '美国非农就业数据（每月第一个周五）、CPI、美联储/欧洲央行/日本央行会议及行长讲话。重大数据前后点差扩大，价格可能跳过止损位（滑点）。',
    },
  },
  {
    title: { vi: 'Tỷ giá VND được điều hành thế nào', en: 'How the dong is managed', zh: '越南盾汇率如何管理' },
    body: {
      vi: 'NHNN công bố tỷ giá trung tâm USD/VND mỗi sáng dựa trên rổ 8 đồng tiền; ngân hàng thương mại mua bán trong biên độ ±5%. NHNN có thể bán ngoại tệ can thiệp khi tỷ giá chạm trần. Vì vậy USD/VND đi chậm hơn nhiều so với EUR/USD.',
      en: 'The State Bank of Vietnam sets a USD/VND central rate each morning from a basket of 8 currencies; commercial banks trade within ±5% of it. The SBV can sell dollars when the rate nears the ceiling, so USD/VND moves far more slowly than EUR/USD.',
      zh: '越南国家银行每天早上根据 8 种货币篮子公布美元/越南盾中心汇率；商业银行在 ±5% 区间内交易。汇率接近上限时央行可抛售外汇干预，因此美元/越南盾的波动远小于欧元/美元。',
    },
  },
];
