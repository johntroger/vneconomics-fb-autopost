/**
 * Text content for /mo-phong/san-hang-hoa/: FAQ (also used for JSON-LD), simulator rules and
 * the learning cards. Vietnamese, English and Chinese; keep api/ssr_render.php block 4c4 in step.
 */
import type { Tri } from './commoditySimModel.ts';

export const FAQ: Array<{ q: Tri; a: Tri }> = [
  {
    q: { vi: 'Sàn hàng hóa mô phỏng có dùng tiền thật không?', en: 'Does the commodity simulator use real money?', zh: '大宗商品模拟交易所使用真钱吗？' },
    a: {
      vi: 'Không. Bạn giao dịch bằng VNE Points (điểm học tập, quy ước 1 VNE = 1.000 VNĐ) và không thể nạp hay rút tiền thật. Giá là giá thật của hợp đồng tương lai trên các sàn quốc tế.',
      en: 'No. You trade with VNE Points (learning points, 1 VNE = 1,000 VND by convention) and cannot deposit or withdraw real money. Prices are real futures prices from international exchanges.',
      zh: '不使用。您用 VNE 积分（学习积分，约定 1 VNE = 1,000 越南盾）交易，不能充值或提现真钱。价格是国际交易所期货合约的真实价格。',
    },
  },
  {
    q: { vi: 'Giá lấy từ đâu, có trễ không?', en: 'Where do prices come from, and are they delayed?', zh: '价格来自哪里，有延迟吗？' },
    a: {
      vi: 'Giá là hợp đồng tháng gần nhất trên CME, NYMEX, COMEX, CBOT và ICE US, lấy qua Yahoo Finance và cập nhật mỗi phút. Dữ liệu miễn phí của các sàn này trễ khoảng 10 phút so với thời gian thực.',
      en: 'Prices are the front-month contracts on CME, NYMEX, COMEX, CBOT and ICE US, taken from Yahoo Finance and refreshed every minute. Free data from these exchanges runs about 10 minutes behind real time.',
      zh: '价格为 CME、NYMEX、COMEX、CBOT 和 ICE US 的近月合约，经 Yahoo Finance 获取，每分钟更新。这些交易所的免费数据比实时行情延迟约 10 分钟。',
    },
  },
  {
    q: { vi: 'Giá VNE được tính thế nào?', en: 'How is the VNE price calculated?', zh: 'VNE 价格如何计算？' },
    a: {
      vi: 'Giá VNE của một đơn vị hàng hóa (ounce, thùng, giạ, pound…) = giá USD × tỷ giá USD/VND ÷ 1.000. Giá cà phê, ngô, đường… niêm yết bằng cent Mỹ được đổi sang USD trước.',
      en: 'The VNE price of one unit (ounce, barrel, bushel, pound…) = USD price × USD/VND ÷ 1,000. Coffee, corn, sugar and other products quoted in US cents are converted to dollars first.',
      zh: '一个单位（盎司、桶、蒲式耳、磅……）的 VNE 价格 = 美元价格 × 美元兑越南盾汇率 ÷ 1,000。以美分报价的咖啡、玉米、糖等先换算成美元。',
    },
  },
  {
    q: { vi: 'Vì sao có lúc không đặt được lệnh thị trường?', en: 'Why can I sometimes not place a market order?', zh: '为什么有时无法下市价单？' },
    a: {
      vi: 'Mỗi mặt hàng có giờ giao dịch riêng theo sàn gốc. Khi phiên đóng, bạn không mở hay đóng vị thế bằng lệnh thị trường được; lệnh giới hạn vẫn đặt được và chờ khớp khi phiên mở lại. Giờ giao dịch theo giờ Việt Nam hiện trong thẻ hợp đồng.',
      en: 'Each product follows its home exchange’s trading hours. While the session is closed you cannot open or close positions at market; limit orders can still be placed and wait for the next session. Hours in Vietnam time are shown on the contract card.',
      zh: '每种商品遵循其原交易所的交易时间。休市时不能以市价开仓或平仓；限价单仍可挂出，等待下一交易时段成交。合约卡片显示越南时间的交易时间。',
    },
  },
  {
    q: { vi: 'Ở Việt Nam giao dịch hàng hóa phái sinh ở đâu?', en: 'Where are commodity futures traded in Vietnam?', zh: '在越南哪里交易商品期货？' },
    a: {
      vi: 'Qua Sở Giao dịch Hàng hóa Việt Nam (MXV, thuộc Bộ Công Thương) và các thành viên kinh doanh của MXV. MXV liên thông với CME, ICE và các sàn quốc tế khác, theo Nghị định 158/2006/NĐ-CP được sửa đổi bởi Nghị định 51/2018/NĐ-CP. Theo hướng dẫn của các thành viên MXV, từ 15/12/2026 ký quỹ ban đầu tại MXV bằng 120% mức của sàn liên thông.',
      en: 'Through the Mercantile Exchange of Vietnam (MXV, under the Ministry of Industry and Trade) and its brokerage members. MXV is linked to CME, ICE and other exchanges under Decree 158/2006/ND-CP as amended by Decree 51/2018/ND-CP. According to MXV members, from 15 Dec 2026 the MXV initial margin is 120% of the linked exchange’s margin.',
      zh: '通过越南商品交易所（MXV，隶属工贸部）及其经纪会员。根据经第 51/2018/ND-CP 号议定修订的第 158/2006/ND-CP 号议定，MXV 与 CME、ICE 等国际交易所联通。据 MXV 会员介绍，自 2026 年 12 月 15 日起，MXV 初始保证金为联通交易所保证金的 120%。',
    },
  },
  {
    q: { vi: 'Hợp đồng tương lai khác gì mua hàng thật?', en: 'How is a futures contract different from buying the goods?', zh: '期货合约与购买实物有何不同？' },
    a: {
      vi: 'Bạn chỉ ký quỹ một phần giá trị và cam kết mua hoặc bán ở một tháng trong tương lai, nên lời lỗ được khuếch đại. Hầu hết nhà đầu tư đóng vị thế trước ngày thông báo giao hàng. Sàn mô phỏng đi theo hợp đồng tháng gần; khi hợp đồng chuyển sang tháng kế tiếp, giá có thể nhảy một khoảng.',
      en: 'You put up only part of the value as margin and commit to buy or sell in a future month, so gains and losses are magnified. Most traders close before the first notice day. The simulator follows the front month; when it rolls to the next month the price can jump.',
      zh: '您只需缴纳部分保证金，并承诺在未来某月买入或卖出，因此盈亏被放大。多数交易者会在首次通知日前平仓。模拟器跟踪近月合约；换月时价格可能跳动。',
    },
  },
  {
    q: { vi: 'Khi nào vị thế bị thanh lý?', en: 'When is a position liquidated?', zh: '仓位何时被强平？' },
    a: {
      vi: 'Với đòn bẩy 2x hoặc 5x, vị thế bị đóng khi khoản lỗ lên tới 90% ký quỹ (giá đi ngược 45% với 2x, 18% với 5x). Lệnh chờ, chốt lời, cắt lỗ và thanh lý chỉ chạy khi phiên đang mở và giá vừa cập nhật.',
      en: 'At 2x or 5x a position is closed once the loss reaches 90% of margin (a 45% adverse move at 2x, 18% at 5x). Pending orders, take-profit, stop-loss and liquidation only run while the session is open and the price is current.',
      zh: '在 2 倍或 5 倍杠杆下，亏损达到保证金的 90% 时仓位被平仓（2 倍时反向波动 45%，5 倍时 18%）。挂单、止盈、止损和强平仅在交易时段内且价格为最新时执行。',
    },
  },
];

export const RULES: Tri[] = [
  { vi: 'Phí 0,12% ký quỹ mỗi chiều mở và đóng; lệnh giới hạn khớp được hoàn 0,02%.', en: '0.12% of margin per side on open and close; filled limit orders earn a 0.02% rebate.', zh: '开仓和平仓各收取保证金的 0.12%；限价单成交返还 0.02%。' },
  { vi: 'Lệnh thị trường mua ở giá chào bán, bán ở giá chào mua, cách nhau một bước giá.', en: 'Market orders buy at the ask and sell at the bid, one tick apart.', zh: '市价单以卖价买入、以买价卖出，两者相差一个最小变动价位。' },
  { vi: 'Đòn bẩy 1x, 2x, 5x; thanh lý khi lỗ 90% ký quỹ. Ký quỹ tối thiểu 10 VNE.', en: 'Leverage 1x, 2x or 5x; liquidation at a 90% margin loss. Minimum margin 10 VNE.', zh: '杠杆 1 倍、2 倍、5 倍；亏损达保证金 90% 时强平。最低保证金 10 VNE。' },
  { vi: 'Ngoài giờ giao dịch của sàn gốc không mở hay đóng được vị thế bằng lệnh thị trường.', en: 'Outside the home exchange’s hours positions cannot be opened or closed at market.', zh: '原交易所交易时间之外，不能以市价开仓或平仓。' },
  { vi: 'Lãi giao dịch cộng vào ví tối đa 500 VNE mỗi ngày cho mọi sàn mô phỏng.', en: 'Trading profit credited to your wallet is capped at 500 VNE a day across all simulators.', zh: '所有模拟交易所的交易盈利每天最多计入钱包 500 VNE。' },
];

export const LEARN: Array<{ title: Tri; body: Tri }> = [
  {
    title: { vi: 'Hợp đồng tương lai', en: 'Futures contract', zh: '期货合约' },
    body: {
      vi: 'Thỏa thuận mua hoặc bán một lượng hàng hóa chuẩn hóa (ví dụ 100 ounce vàng, 5.000 giạ ngô) vào một tháng xác định, với giá chốt hôm nay. Bên mua (Long) lời khi giá tăng, bên bán (Short) lời khi giá giảm.',
      en: 'An agreement to buy or sell a standard quantity (say 100 oz of gold or 5,000 bushels of corn) in a set month at a price fixed today. Buyers (long) profit when prices rise, sellers (short) when they fall.',
      zh: '约定在指定月份以今天确定的价格买入或卖出标准数量的商品（如 100 盎司黄金、5,000 蒲式耳玉米）。买方（做多）在价格上涨时获利，卖方（做空）在价格下跌时获利。',
    },
  },
  {
    title: { vi: 'Ký quỹ và đòn bẩy', en: 'Margin and leverage', zh: '保证金与杠杆' },
    body: {
      vi: 'Sàn chỉ yêu cầu ký quỹ khoảng 5–15% giá trị hợp đồng, tức đòn bẩy gần 7–20 lần. Mỗi ngày lời lỗ được tính theo giá thanh toán; khi tài khoản thấp hơn mức ký quỹ duy trì, nhà đầu tư phải nộp thêm hoặc bị đóng vị thế.',
      en: 'Exchanges ask for margin of roughly 5–15% of contract value, i.e. 7–20x leverage. Gains and losses are settled daily; below maintenance margin you must top up or be closed out.',
      zh: '交易所只要求约合约价值 5–15% 的保证金，即约 7–20 倍杠杆。盈亏每日结算；低于维持保证金时须追加，否则被平仓。',
    },
  },
  {
    title: { vi: 'Bước giá và giá trị bước giá', en: 'Tick size and tick value', zh: '最小变动价位与价值' },
    body: {
      vi: 'Bước giá là mức thay đổi nhỏ nhất. Vàng COMEX: 0,1 USD/ounce × 100 ounce = 10 USD mỗi bước. Ngô CBOT: 0,25 cent/giạ × 5.000 giạ = 12,5 USD. Thẻ hợp đồng cho biết số tiền này với từng mặt hàng.',
      en: 'The tick is the smallest move. COMEX gold: $0.10/oz × 100 oz = $10 per tick. CBOT corn: 0.25¢/bu × 5,000 bu = $12.50. The contract card shows it for every product.',
      zh: '最小变动价位是价格的最小变动。COMEX 黄金：0.1 美元/盎司 × 100 盎司 = 每跳 10 美元。CBOT 玉米：0.25 美分/蒲式耳 × 5,000 蒲式耳 = 12.5 美元。合约卡片列出每种商品的数值。',
    },
  },
  {
    title: { vi: 'Mã hợp đồng và tháng đáo hạn', en: 'Contract codes and months', zh: '合约代码与月份' },
    body: {
      vi: 'Mã = mã hàng + chữ cái tháng + năm. Chữ cái: F tháng 1, G 2, H 3, J 4, K 5, M 6, N 7, Q 8, U 9, V 10, X 11, Z 12. Ví dụ KCEZ26 trên MXV là cà phê Arabica tháng 12/2026; ZCEH27 là ngô tháng 3/2027.',
      en: 'Code = product + month letter + year. Letters: F Jan, G Feb, H Mar, J Apr, K May, M Jun, N Jul, Q Aug, U Sep, V Oct, X Nov, Z Dec. On MXV, KCEZ26 is Arabica coffee Dec 2026 and ZCEH27 corn Mar 2027.',
      zh: '代码 = 商品代码 + 月份字母 + 年份。字母：F 1 月、G 2 月、H 3 月、J 4 月、K 5 月、M 6 月、N 7 月、Q 8 月、U 9 月、V 10 月、X 11 月、Z 12 月。MXV 上 KCEZ26 为 2026 年 12 月阿拉比卡咖啡，ZCEH27 为 2027 年 3 月玉米。',
    },
  },
  {
    title: { vi: 'Contango và backwardation', en: 'Contango and backwardation', zh: '期货升水与贴水' },
    body: {
      vi: 'Contango: hợp đồng xa đắt hơn hợp đồng gần (chi phí lưu kho, lãi vốn). Backwardation: hợp đồng gần đắt hơn khi hàng đang khan hiếm. Khi chuyển (roll) sang tháng mới, chênh lệch này thành lời hoặc lỗ.',
      en: 'Contango: later months cost more than near ones (storage, funding). Backwardation: near months cost more when supply is tight. Rolling to a new month turns that gap into a gain or a loss.',
      zh: '升水：远月合约比近月贵（仓储、资金成本）。贴水：供应紧张时近月更贵。换月时这一价差会变成盈利或亏损。',
    },
  },
  {
    title: { vi: 'Rủi ro cần biết', en: 'Risks to know', zh: '需要了解的风险' },
    body: {
      vi: 'Giá hàng hóa chịu tác động của thời tiết, tồn kho, chính sách OPEC+, đồng USD và báo cáo như WASDE của Bộ Nông nghiệp Mỹ. Với đòn bẩy, một biến động nhỏ có thể làm mất phần lớn ký quỹ: hãy luôn đặt cắt lỗ.',
      en: 'Prices react to weather, inventories, OPEC+ policy, the dollar and reports such as the USDA WASDE. With leverage a small move can wipe out most of the margin: always set a stop loss.',
      zh: '价格受天气、库存、OPEC+ 政策、美元以及美国农业部 WASDE 等报告影响。使用杠杆时，小幅波动就可能损失大部分保证金：请务必设置止损。',
    },
  },
];
