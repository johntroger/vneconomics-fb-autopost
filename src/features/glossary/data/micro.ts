/** Kinh tế học vi mô và kinh tế học hành vi. */
import type { TermSource } from './types.ts';

export const MICRO_TERMS: TermSource[] = [
  {
    s: 'supply-and-demand', en: 'Supply and demand', vi: 'Cung và cầu', zh: '供给与需求', star: true,
    def: [
      'Cung và cầu là mô hình giải thích giá: giá cân bằng nằm ở mức mà lượng người mua muốn mua bằng lượng người bán muốn bán.',
      'Supply and demand is the model that explains prices: the equilibrium price is where the quantity buyers want equals the quantity sellers offer.',
      '供给与需求是解释价格的模型：均衡价格是买方愿买数量等于卖方愿卖数量的价位。',
    ],
    more: [
      'Giá tăng thì lượng cầu giảm và lượng cung tăng. Khi thu nhập, sở thích hoặc chi phí thay đổi, cả đường cung hoặc đường cầu dịch chuyển và tạo mức giá cân bằng mới.',
      'When price rises, quantity demanded falls and quantity supplied rises. When income, tastes or costs change, the whole curve shifts and a new equilibrium forms.',
      '价格上升，需求量下降、供给量上升。当收入、偏好或成本改变时，整条曲线移动，形成新的均衡价格。',
    ],
    mix: [
      'Phân biệt "cầu" (cả đường cong) và "lượng cầu" (một điểm trên đường). Giá đổi làm lượng cầu đổi, không làm cầu đổi.',
      'Separate “demand” (the whole curve) from “quantity demanded” (a point on it). A price change moves quantity demanded, not demand.',
      '区分“需求”（整条曲线）与“需求量”（曲线上的一点）。价格变化改变的是需求量，而不是需求。',
    ],
    rel: ['price-elasticity-of-demand', 'consumer-surplus', 'perfect-competition'], src: ['mankiw'],
  },
  {
    s: 'price-elasticity-of-demand', en: 'Price elasticity of demand', vi: 'Độ co giãn của cầu theo giá', zh: '需求价格弹性', star: true,
    def: [
      'Độ co giãn của cầu theo giá cho biết lượng cầu thay đổi bao nhiêu phần trăm khi giá thay đổi 1%.',
      'Price elasticity of demand is the percentage change in quantity demanded when price changes by 1%.',
      '需求价格弹性表示价格变动 1% 时需求量变动的百分比。',
    ],
    more: [
      'Trị tuyệt đối lớn hơn 1 là co giãn nhiều: giảm giá làm doanh thu tăng. Nhỏ hơn 1 là co giãn ít: tăng giá làm doanh thu tăng. Hàng thiết yếu, ít thay thế thường kém co giãn.',
      'An absolute value above 1 is elastic: cutting price raises revenue. Below 1 is inelastic: raising price raises revenue. Necessities with few substitutes tend to be inelastic.',
      '绝对值大于 1 为富有弹性：降价可增加收入；小于 1 为缺乏弹性：提价可增加收入。替代品少的必需品通常缺乏弹性。',
    ],
    ex: [
      'Quán trà sữa tăng giá 10% và mất 20% lượng khách: độ co giãn là −2. Doanh thu còn 1,1 × 0,8 = 88% so với trước.',
      'A tea shop raises prices 10% and loses 20% of sales: elasticity is −2. Revenue falls to 1.1 × 0.8 = 88% of its old level.',
      '奶茶店涨价 10%，销量下降 20%：弹性为 −2。收入变为原来的 1.1 × 0.8 = 88%。',
    ],
    f: 'E = (%ΔQ) / (%ΔP)',
    rel: ['supply-and-demand', 'price-discrimination', 'monopoly'], src: ['mankiw'],
  },
  {
    s: 'opportunity-cost', en: 'Opportunity cost', vi: 'Chi phí cơ hội', zh: '机会成本', star: true,
    def: [
      'Chi phí cơ hội là giá trị của phương án tốt nhất mà bạn phải bỏ qua khi chọn một phương án khác.',
      'Opportunity cost is the value of the best alternative you give up when you choose something else.',
      '机会成本是你选择某一方案时所放弃的最佳替代方案的价值。',
    ],
    ex: [
      'Học cao học toàn thời gian tốn học phí và cả phần lương hai năm không đi làm. Phần lương đó thường lớn hơn học phí.',
      'Full-time graduate study costs the tuition plus two years of forgone salary. That salary is often the larger part.',
      '全日制读研的成本包括学费和两年未赚到的工资，后者往往更大。',
    ],
    mix: [
      'Sổ kế toán không ghi chi phí cơ hội. Dự án có lãi kế toán vẫn có thể lỗ về kinh tế nếu vốn sinh lời tốt hơn ở nơi khác.',
      'Accounts do not record it. A project with an accounting profit can still lose economically if the capital would earn more elsewhere.',
      '会计账目不记录机会成本。有会计利润的项目，若资金在别处收益更高，经济上仍可能亏损。',
    ],
    rel: ['sunk-cost', 'comparative-advantage', 'time-value-of-money'], src: ['mankiw'],
  },
  {
    s: 'sunk-cost', en: 'Sunk cost', vi: 'Chi phí chìm', zh: '沉没成本',
    def: [
      'Chi phí chìm là khoản đã chi và không thể thu hồi, nên không được tính vào quyết định cho tương lai.',
      'A sunk cost is money already spent that cannot be recovered, so it should not affect decisions about the future.',
      '沉没成本是已经支出且无法收回的成本，因此不应影响未来决策。',
    ],
    ex: [
      '"Đã chi 500 triệu cho phần mềm nên phải làm tiếp" là ngụy biện chi phí chìm. Câu hỏi đúng là: chi thêm từ hôm nay thì thu về được bao nhiêu?',
      '“We already spent VND 500 million, so we must finish” is the sunk cost fallacy. The right question is what each extra dong from today will bring back.',
      '“已经花了 5 亿越南盾，所以必须做完”是沉没成本谬误。正确的问题是：从今天起再投入，能收回多少？',
    ],
    rel: ['opportunity-cost', 'loss-aversion', 'zero-marginal-cost'], src: ['mankiw'],
  },
  {
    s: 'marginal-utility', en: 'Diminishing marginal utility', vi: 'Lợi ích cận biên giảm dần', zh: '边际效用递减',
    def: [
      'Quy luật lợi ích cận biên giảm dần nói rằng mỗi đơn vị tiêu dùng thêm mang lại mức thỏa mãn ít hơn đơn vị trước.',
      'Diminishing marginal utility means each extra unit consumed brings less satisfaction than the one before.',
      '边际效用递减规律指每多消费一单位，带来的满足感都少于前一单位。',
    ],
    ex: [
      'Ly trà đá đầu tiên giữa trưa nắng rất đáng giá, ly thứ tư gần như không. Vì vậy cửa hàng hay giảm giá cho món thứ hai.',
      'The first iced tea on a hot day is worth a lot, the fourth almost nothing. That is why shops discount the second item.',
      '炎热中午的第一杯冰茶很值，第四杯几乎无感。这也是商家给第二件打折的原因。',
    ],
    rel: ['supply-and-demand', 'consumer-surplus'], src: ['mankiw'],
  },
  {
    s: 'consumer-surplus', en: 'Consumer surplus', vi: 'Thặng dư tiêu dùng', zh: '消费者剩余',
    def: [
      'Thặng dư tiêu dùng là chênh lệch giữa mức giá cao nhất người mua sẵn lòng trả và giá họ thật sự trả.',
      'Consumer surplus is the gap between the most a buyer is willing to pay and what they actually pay.',
      '消费者剩余是买方愿意支付的最高价与实际支付价之间的差额。',
    ],
    rel: ['supply-and-demand', 'price-discrimination', 'deadweight-loss'], src: ['mankiw'],
  },
  {
    s: 'deadweight-loss', en: 'Deadweight loss', vi: 'Tổn thất vô ích', zh: '无谓损失',
    def: [
      'Tổn thất vô ích là phần lợi ích xã hội mất đi khi thị trường không đạt mức sản lượng hiệu quả, do thuế, độc quyền hoặc áp giá.',
      'Deadweight loss is the benefit society loses when a market fails to reach its efficient quantity because of taxes, monopoly or price controls.',
      '无谓损失是因税收、垄断或价格管制使市场未达到有效产量而造成的社会福利损失。',
    ],
    rel: ['monopoly', 'consumer-surplus', 'market-failure'], src: ['mankiw'],
  },
  {
    s: 'comparative-advantage', en: 'Comparative advantage', vi: 'Lợi thế so sánh', zh: '比较优势', star: true,
    def: [
      'Lợi thế so sánh là khả năng sản xuất một mặt hàng với chi phí cơ hội thấp hơn bên khác. Đây là lý do hai nước cùng có lợi khi trao đổi, kể cả khi một nước giỏi hơn ở mọi mặt.',
      'Comparative advantage is the ability to produce something at a lower opportunity cost than others. It explains why both countries gain from trade even if one is better at everything.',
      '比较优势是以低于他方的机会成本生产某种商品的能力。它解释了为何即使一国样样更强，两国仍能从贸易中获益。',
    ],
    mix: [
      'Lợi thế tuyệt đối so về năng suất. Lợi thế so sánh so về chi phí cơ hội. Thương mại dựa vào lợi thế so sánh.',
      'Absolute advantage compares productivity; comparative advantage compares opportunity cost. Trade rests on the second.',
      '绝对优势比较生产率，比较优势比较机会成本。贸易的基础是后者。',
    ],
    rel: ['opportunity-cost', 'trade-balance', 'economies-of-scale'], src: ['mankiw'],
  },
  {
    s: 'economies-of-scale', en: 'Economies of scale', vi: 'Lợi thế kinh tế theo quy mô', zh: '规模经济',
    def: [
      'Lợi thế theo quy mô là việc chi phí trung bình mỗi sản phẩm giảm khi sản lượng tăng.',
      'Economies of scale mean average cost per unit falls as output grows.',
      '规模经济是指随着产量增加，单位平均成本下降。',
    ],
    ex: [
      'In 100 cuốn sách tốn 100.000 đồng mỗi cuốn, in 5.000 cuốn chỉ còn vài chục nghìn vì phí chế bản được chia đều.',
      'Printing 100 books might cost VND 100,000 each; printing 5,000 costs a fraction of that because the set-up fee is shared.',
      '印 100 本书每本可能要 10 万越南盾，印 5,000 本则便宜得多，因为制版费被摊薄。',
    ],
    mix: [
      'Khác với hiệu ứng mạng lưới: quy mô làm giảm chi phí ở phía sản xuất, mạng lưới làm tăng giá trị ở phía người dùng.',
      'It differs from network effects: scale cuts cost on the production side, networks raise value on the user side.',
      '不同于网络效应：规模降低生产端成本，网络提升用户端价值。',
    ],
    rel: ['network-effects', 'monopoly', 'zero-marginal-cost'], src: ['mankiw'],
  },
  {
    s: 'externality', en: 'Externality', vi: 'Ngoại tác', zh: '外部性',
    def: [
      'Ngoại tác là lợi ích hoặc thiệt hại mà một hoạt động gây ra cho người ngoài cuộc và không được phản ánh trong giá.',
      'An externality is a benefit or cost that an activity imposes on outsiders and that the price does not reflect.',
      '外部性是某项活动给局外人带来的、未反映在价格中的收益或成本。',
    ],
    ex: [
      'Khói nhà máy là ngoại tác tiêu cực, tiêm vắc xin là ngoại tác tích cực. Thuế môi trường và tín chỉ carbon là cách đưa ngoại tác vào giá.',
      'Factory smoke is a negative externality, vaccination a positive one. Environmental taxes and carbon credits put the cost back into prices.',
      '工厂排烟是负外部性，接种疫苗是正外部性。环境税和碳信用可将外部成本计入价格。',
    ],
    rel: ['market-failure', 'public-goods', 'carbon-credit'], src: ['mankiw'],
  },
  {
    s: 'public-goods', en: 'Public goods', vi: 'Hàng hóa công cộng', zh: '公共物品',
    def: [
      'Hàng hóa công cộng là thứ không thể ngăn ai sử dụng và người này dùng không làm giảm phần của người khác, như quốc phòng hay đèn đường.',
      'Public goods are things nobody can be excluded from and that one person’s use does not reduce for others, such as national defence or street lights.',
      '公共物品具有非排他性和非竞争性：无法阻止他人使用，且一人使用不减少他人份额，如国防和路灯。',
    ],
    more: [
      'Vì ai cũng dùng được mà không cần trả tiền, nhiều người chọn "đi nhờ" (free rider). Tư nhân khó thu tiền nên nhà nước thường phải cung cấp bằng thuế.',
      'Since anyone can use them without paying, many choose to free ride. Private firms struggle to charge, so governments usually fund them through taxes.',
      '由于不付费也能使用，许多人选择“搭便车”。私人难以收费，因此通常由政府以税收提供。',
    ],
    rel: ['externality', 'market-failure'], src: ['samuelson1954'],
  },
  {
    s: 'market-failure', en: 'Market failure', vi: 'Thất bại thị trường', zh: '市场失灵',
    def: [
      'Thất bại thị trường là khi thị trường tự do phân bổ nguồn lực không hiệu quả, do ngoại tác, hàng hóa công cộng, độc quyền hoặc thông tin bất cân xứng.',
      'Market failure is when free markets allocate resources inefficiently because of externalities, public goods, monopoly or asymmetric information.',
      '市场失灵是指因外部性、公共物品、垄断或信息不对称，自由市场无法有效配置资源。',
    ],
    rel: ['externality', 'public-goods', 'monopoly', 'information-asymmetry'], src: ['mankiw'],
  },
  {
    s: 'perfect-competition', en: 'Perfect competition', vi: 'Cạnh tranh hoàn hảo', zh: '完全竞争',
    def: [
      'Cạnh tranh hoàn hảo là thị trường có rất nhiều người mua và bán cùng một sản phẩm giống nhau, không ai đủ lớn để tự đặt giá.',
      'Perfect competition is a market with many buyers and sellers of an identical product, where nobody is large enough to set the price.',
      '完全竞争是指大量买卖双方交易同质产品，没有任何一方能左右价格的市场。',
    ],
    rel: ['monopoly', 'oligopoly', 'supply-and-demand'], src: ['mankiw'],
  },
  {
    s: 'monopoly', en: 'Monopoly', vi: 'Độc quyền', zh: '垄断',
    def: [
      'Độc quyền là thị trường chỉ có một người bán, sản phẩm không có hàng thay thế gần, nên người bán có quyền quyết định giá.',
      'A monopoly is a market with one seller of a product that has no close substitute, which gives the seller power over price.',
      '垄断是只有一个卖方、产品没有相近替代品的市场，卖方因此能决定价格。',
    ],
    more: [
      'Độc quyền tự nhiên xuất hiện khi một công ty phục vụ cả thị trường rẻ hơn nhiều công ty, như lưới điện hay cấp nước. Nhà nước thường kiểm soát giá các ngành này.',
      'A natural monopoly arises when one firm can serve the whole market more cheaply than several, as with power grids or water supply. Governments usually regulate those prices.',
      '自然垄断出现在一家企业比多家更能低成本服务整个市场时，如电网和供水。政府通常会管制其价格。',
    ],
    rel: ['oligopoly', 'herfindahl-index', 'deadweight-loss', 'economies-of-scale'], src: ['mankiw'],
  },
  {
    s: 'oligopoly', en: 'Oligopoly', vi: 'Độc quyền nhóm', zh: '寡头垄断',
    def: [
      'Độc quyền nhóm là thị trường do vài doanh nghiệp lớn chi phối, mỗi bên phải tính đến phản ứng của đối thủ khi ra quyết định.',
      'An oligopoly is a market dominated by a few large firms, each of which must consider how rivals will react.',
      '寡头垄断是由少数大企业主导的市场，每家决策时都须考虑对手的反应。',
    ],
    ex: ['Thị trường viễn thông di động và gọi xe công nghệ ở Việt Nam là ví dụ gần gũi.', 'Vietnam’s mobile telecom and ride-hailing markets are familiar examples.', '越南的移动通信和网约车市场就是常见例子。'],
    rel: ['monopoly', 'game-theory', 'nash-equilibrium', 'herfindahl-index'], src: ['mankiw'],
  },
  {
    s: 'herfindahl-index', en: 'HHI (Herfindahl–Hirschman Index)', vi: 'Chỉ số tập trung thị trường (HHI)', zh: '赫芬达尔指数（HHI）',
    def: [
      'HHI đo mức tập trung của thị trường bằng tổng bình phương thị phần của mọi doanh nghiệp, từ gần 0 đến 10.000.',
      'The HHI measures market concentration as the sum of squared market shares of all firms, from near 0 to 10,000.',
      'HHI 以所有企业市场份额平方之和衡量市场集中度，取值从接近 0 到 10,000。',
    ],
    ex: [
      'Bốn doanh nghiệp có thị phần 40, 30, 20, 10%: HHI = 1.600 + 900 + 400 + 100 = 3.000, mức tập trung cao.',
      'Four firms with 40, 30, 20 and 10%: HHI = 1,600 + 900 + 400 + 100 = 3,000, highly concentrated.',
      '四家企业份额为 40%、30%、20%、10%：HHI = 1,600 + 900 + 400 + 100 = 3,000，属高度集中。',
    ],
    f: 'HHI = s₁² + s₂² + … + sₙ²',
    rel: ['monopoly', 'oligopoly'], src: ['doj'],
  },
  {
    s: 'price-discrimination', en: 'Price discrimination', vi: 'Phân biệt giá', zh: '价格歧视',
    def: [
      'Phân biệt giá là bán cùng một sản phẩm với các mức giá khác nhau cho các nhóm khách có mức sẵn lòng trả khác nhau.',
      'Price discrimination is selling the same product at different prices to groups with different willingness to pay.',
      '价格歧视是以不同价格向支付意愿不同的客群出售同一产品。',
    ],
    ex: ['Vé xem phim giá sinh viên, vé máy bay đặt sớm và mã giảm giá theo tài khoản trên sàn thương mại điện tử đều là phân biệt giá.', 'Student cinema tickets, early-bird flights and account-specific marketplace vouchers are all examples.', '学生电影票、早鸟机票和电商平台的定向优惠券都是价格歧视。'],
    rel: ['price-elasticity-of-demand', 'consumer-surplus', 'customer-segmentation'], src: ['mankiw'],
  },
  {
    s: 'information-asymmetry', en: 'Information asymmetry', vi: 'Thông tin bất cân xứng', zh: '信息不对称', star: true,
    def: [
      'Thông tin bất cân xứng là khi một bên trong giao dịch biết nhiều hơn bên kia về chất lượng hoặc rủi ro.',
      'Information asymmetry is when one side of a deal knows more about quality or risk than the other.',
      '信息不对称是指交易一方比另一方更了解质量或风险。',
    ],
    ex: [
      'Người bán xe cũ biết xe từng ngập nước, người mua thì không. Vì sợ mua phải xe xấu, người mua chỉ trả giá thấp, khiến người có xe tốt rút khỏi thị trường.',
      'A used-car seller knows the car was flooded; the buyer does not. Fearing a lemon, buyers pay little, so owners of good cars leave the market.',
      '二手车卖家知道车泡过水，买家不知道。买家担心买到次品而只肯出低价，好车车主便退出市场。',
    ],
    rel: ['adverse-selection', 'moral-hazard', 'market-failure'], src: ['akerlof1970'],
  },
  {
    s: 'adverse-selection', en: 'Adverse selection', vi: 'Lựa chọn đối nghịch', zh: '逆向选择',
    def: [
      'Lựa chọn đối nghịch là khi thông tin bị che giấu trước giao dịch khiến người có rủi ro cao tham gia nhiều hơn người có rủi ro thấp.',
      'Adverse selection happens when hidden information before a deal draws in more high-risk participants than low-risk ones.',
      '逆向选择是指交易前的隐藏信息使高风险者比低风险者更积极参与。',
    ],
    mix: [
      'Lựa chọn đối nghịch xảy ra trước khi ký hợp đồng (che giấu đặc điểm). Rủi ro đạo đức xảy ra sau khi ký (thay đổi hành vi).',
      'Adverse selection occurs before the contract (hidden traits). Moral hazard occurs after it (changed behaviour).',
      '逆向选择发生在签约之前（隐藏特征），道德风险发生在签约之后（行为改变）。',
    ],
    rel: ['moral-hazard', 'information-asymmetry'], src: ['akerlof1970'],
  },
  {
    s: 'moral-hazard', en: 'Moral hazard', vi: 'Rủi ro đạo đức', zh: '道德风险',
    def: [
      'Rủi ro đạo đức là khi một người liều hơn vì người khác gánh hậu quả thay.',
      'Moral hazard is when someone takes more risk because another party bears the consequences.',
      '道德风险是指某人因后果由他人承担而冒更大风险。',
    ],
    ex: ['Ngân hàng tin mình "quá lớn để sụp đổ" có thể cho vay mạo hiểm hơn vì nghĩ nhà nước sẽ cứu.', 'A bank that believes it is “too big to fail” may lend more recklessly because it expects a bailout.', '自认“大而不能倒”的银行可能因预期政府救助而更冒险放贷。'],
    rel: ['adverse-selection', 'information-asymmetry', 'deposit-insurance'], src: ['mishkin'],
  },
  {
    s: 'transaction-cost', en: 'Transaction cost', vi: 'Chi phí giao dịch', zh: '交易成本',
    def: [
      'Chi phí giao dịch là chi phí để thực hiện một cuộc trao đổi ngoài giá hàng: tìm đối tác, thương lượng, ký kết và giám sát hợp đồng.',
      'Transaction costs are the costs of making an exchange beyond the price itself: finding a partner, bargaining, contracting and enforcing.',
      '交易成本是达成交换所需的、商品价格以外的成本：寻找对象、谈判、签约和监督执行。',
    ],
    more: [
      'Coase dùng khái niệm này để giải thích vì sao doanh nghiệp tồn tại: tự làm bên trong đôi khi rẻ hơn mua ngoài thị trường. Nền tảng số và hợp đồng thông minh thu hút chú ý vì hứa hẹn hạ loại chi phí này.',
      'Coase used the idea to explain why firms exist: doing things in-house can be cheaper than using the market. Digital platforms and smart contracts draw interest because they promise to lower these costs.',
      '科斯用它解释企业为何存在：内部完成有时比通过市场更便宜。数字平台和智能合约受关注，正因其有望降低这类成本。',
    ],
    rel: ['platform-economy', 'smart-contracts', 'information-asymmetry'], src: ['coase1937'],
  },
  {
    s: 'nash-equilibrium', en: 'Nash equilibrium', vi: 'Cân bằng Nash', zh: '纳什均衡',
    def: [
      'Cân bằng Nash là trạng thái mà không người chơi nào có lợi hơn khi tự mình đổi chiến lược, nếu những người khác giữ nguyên.',
      'A Nash equilibrium is a state in which no player can do better by changing strategy alone while the others keep theirs.',
      '纳什均衡是指在他人策略不变时，任何参与者单独改变策略都不会更好的状态。',
    ],
    ex: ['Hai quán cạnh nhau cùng giảm giá: nếu một bên tăng giá lại thì mất khách, nên cả hai kẹt ở mức giá thấp dù cùng giữ giá cao sẽ lợi hơn.', 'Two neighbouring shops both cut prices. If one raises them it loses customers, so both stay stuck at low prices although both would gain from high ones.', '相邻两家店都降价：任何一方单独涨价都会失去顾客，于是双方困在低价，尽管共同维持高价对彼此更有利。'],
    rel: ['game-theory', 'oligopoly'], src: ['nash1950'],
  },
  {
    s: 'gini-coefficient', en: 'Gini coefficient', vi: 'Hệ số Gini', zh: '基尼系数',
    def: [
      'Hệ số Gini đo bất bình đẳng thu nhập từ 0 (mọi người bằng nhau) đến 1 (một người giữ tất cả).',
      'The Gini coefficient measures income inequality from 0 (everyone equal) to 1 (one person has everything).',
      '基尼系数衡量收入不平等，从 0（完全平等）到 1（一人独占全部）。',
    ],
    f: 'G = A / (A + B)',
    more: ['A là diện tích giữa đường bình đẳng tuyệt đối và đường Lorenz, B là diện tích dưới đường Lorenz.', 'A is the area between the line of perfect equality and the Lorenz curve; B is the area under the Lorenz curve.', 'A 为绝对平等线与洛伦兹曲线之间的面积，B 为洛伦兹曲线以下的面积。'],
    rel: ['gdp-per-capita'], src: ['worldbank'],
  },
  {
    s: 'creative-destruction', en: 'Creative destruction', vi: 'Sự hủy diệt sáng tạo', zh: '创造性破坏',
    def: [
      'Sự hủy diệt sáng tạo là quá trình đổi mới thay thế sản phẩm, doanh nghiệp và ngành nghề cũ bằng cái mới, do Joseph Schumpeter phổ biến.',
      'Creative destruction is the process, popularised by Joseph Schumpeter, by which innovation replaces old products, firms and industries with new ones.',
      '创造性破坏由熊彼特提出并推广，指创新以新产品、新企业、新产业取代旧者的过程。',
    ],
    ex: ['Gọi xe công nghệ thay đổi nghề taxi, và ảnh số khiến phim chụp gần như biến mất.', 'Ride-hailing reshaped the taxi trade, and digital photos almost wiped out film.', '网约车改变了出租车行业，数码照片几乎使胶卷消失。'],
    rel: ['digital-transformation', 'economic-growth'], src: ['schumpeter'],
  },
  {
    s: 'bounded-rationality', en: 'Bounded rationality', vi: 'Tính duy lý có giới hạn', zh: '有限理性',
    def: [
      'Tính duy lý có giới hạn là ý tưởng rằng con người ra quyết định trong giới hạn về thông tin, thời gian và khả năng tính toán, nên thường chọn phương án "đủ tốt" thay vì tối ưu.',
      'Bounded rationality is the idea that people decide with limited information, time and computing power, so they settle for “good enough” rather than optimal.',
      '有限理性指人们在信息、时间和计算能力有限的情况下决策，因此往往选择“足够好”而非最优。',
    ],
    rel: ['nudge', 'prospect-theory', 'anchoring-bias'], src: ['simon1955'],
  },
  {
    s: 'prospect-theory', en: 'Prospect theory', vi: 'Lý thuyết triển vọng', zh: '前景理论', star: true,
    def: [
      'Lý thuyết triển vọng mô tả cách con người thật sự chọn lựa khi có rủi ro: họ so với một điểm tham chiếu, sợ mất hơn thích được, và đánh giá quá cao xác suất nhỏ.',
      'Prospect theory describes how people really choose under risk: they judge against a reference point, fear losses more than they value gains, and overweight small probabilities.',
      '前景理论描述人们在风险下的真实选择：以参照点衡量，对损失的恐惧大于对收益的喜爱，并高估小概率。',
    ],
    ex: ['Nhà đầu tư chốt lời sớm cổ phiếu tăng nhưng giữ mãi cổ phiếu lỗ để "chờ về bờ" là biểu hiện điển hình.', 'Investors who sell winners early but hold losers “until they break even” are a textbook case.', '投资者过早卖出盈利股、却死守亏损股“等回本”，就是典型表现。'],
    rel: ['loss-aversion', 'anchoring-bias', 'bounded-rationality'], src: ['kt1979'],
  },
  {
    s: 'loss-aversion', en: 'Loss aversion', vi: 'Tâm lý sợ mất mát', zh: '损失厌恶',
    def: [
      'Sợ mất mát là xu hướng cảm thấy nỗi đau khi mất mạnh hơn niềm vui khi được cùng một khoản.',
      'Loss aversion is the tendency to feel the pain of a loss more strongly than the pleasure of an equal gain.',
      '损失厌恶是指人们对损失的痛苦感受强于获得同等收益的快乐。',
    ],
    rel: ['prospect-theory', 'sunk-cost', 'fomo'], src: ['kt1979'],
  },
  {
    s: 'anchoring-bias', en: 'Anchoring bias', vi: 'Hiệu ứng mỏ neo', zh: '锚定效应',
    def: [
      'Hiệu ứng mỏ neo là xu hướng dựa quá nhiều vào con số đầu tiên nhìn thấy khi đưa ra ước lượng hoặc quyết định.',
      'Anchoring is the tendency to rely too heavily on the first number seen when making an estimate or decision.',
      '锚定效应是指人们在估计或决策时过度依赖最先看到的数字。',
    ],
    ex: ['Giá gốc 1.200.000 đồng gạch ngang cạnh giá bán 590.000 đồng khiến món hàng trông rẻ, dù chẳng ai từng bán ở giá gốc.', 'A crossed-out VND 1,200,000 beside a sale price of VND 590,000 makes the item look cheap, even if it was never sold at the higher price.', '划掉的原价 120 万越南盾旁标着售价 59 万，会显得很便宜，即便从未按原价卖过。'],
    rel: ['prospect-theory', 'nudge', 'bounded-rationality'], src: ['tk1974'],
  },
  {
    s: 'nudge', en: 'Nudge', vi: 'Cú hích', zh: '助推',
    def: [
      'Cú hích là cách sắp đặt lựa chọn để hướng hành vi theo chiều có lợi mà không cấm đoán hay thay đổi đáng kể lợi ích kinh tế.',
      'A nudge arranges choices so that people lean toward a better option, without banning anything or changing incentives much.',
      '助推是通过设计选择情境引导人们作出更有益的行为，而不禁止任何选项，也不显著改变经济激励。',
    ],
    ex: ['Đặt sẵn chế độ tự động trích 5% lương vào tiết kiệm, ai không muốn thì tắt.', 'Automatically saving 5% of salary by default, with an easy opt-out.', '默认自动将工资的 5% 存入储蓄，不愿意者可随时关闭。'],
    rel: ['bounded-rationality', 'anchoring-bias'], src: ['thaler'],
  },
];
