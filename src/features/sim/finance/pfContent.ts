/**
 * Nội dung tĩnh của Phòng Thí nghiệm Tài chính cá nhân (/mo-phong/tai-chinh-ca-nhan/): 8 bài, câu đố, FAQ.
 * Bản cho bot (api/core/personal_finance_ssr.php) sinh từ file này: sửa chữ xong chạy
 * `npm run sync:finance-ssr` (tests/personal_finance.test.mjs bắt lệch).
 */
import type { Tri } from './pfData.ts';

export type PfModuleId = 'salary' | 'emergency' | 'inflation' | 'credit' | 'mortgage' | 'rentbuy' | 'retire' | 'life';

export interface PfModuleMeta {
  id: PfModuleId;
  slug: string;
  minutes: number;
  title: Tri;
  summary: Tri;
}

const T = (vi: string, en: string, zh: string): Tri => ({ vi, en, zh });

export const PF_BASE = '/mo-phong/tai-chinh-ca-nhan/';

export const PF_NAME = T('Phòng Thí nghiệm Tài chính cá nhân', 'Personal Finance Lab', '个人理财实验室');

export const PF_SEO_TITLE = T(
  'Mô phỏng Tài chính cá nhân: lương thực nhận, trả góp, vay mua nhà, hưu trí | VNEconomics',
  'Personal Finance Simulator: take-home pay, installments, home loans, retirement | VNEconomics',
  '个人理财模拟：到手工资、分期、房贷与退休 | VNEconomics',
);

export const PF_SEO_DESC = T(
  '8 bài mô phỏng miễn phí theo số liệu Việt Nam: lương thực nhận theo biểu thuế 5 bậc, quỹ khẩn cấp, lạm phát, lãi thật của trả góp 0% và thẻ tín dụng, vay mua nhà khi hết ưu đãi, thuê hay mua, lương hưu BHXH và trò chơi 30 năm cuộc đời.',
  '8 free simulations built on Vietnamese data: take-home pay under the five-bracket tax, emergency funds, inflation, the real cost of 0% installments and credit cards, home loans after the teaser rate, rent versus buy, state pensions and a 30-year life game.',
  '8 个基于越南数据的免费模拟：五级税率下的到手工资、应急基金、通胀、“0% 分期”与信用卡的真实利率、优惠期后的房贷、租房还是买房、社保养老金，以及 30 年人生游戏。',
);

export const PF_MODULES: PfModuleMeta[] = [
  {
    id: 'salary',
    slug: 'luong-thuc-nhan-ngan-sach',
    minutes: 7,
    title: T('Lương thực nhận và ngân sách tháng', 'Take-home pay and a monthly budget', '到手工资与月度预算'),
    summary: T(
      'Từ lương hợp đồng ra tiền thực nhận: trừ bảo hiểm 10,5%, giảm trừ gia cảnh, thuế 5 bậc theo luật mới. Sau đó chia tiền theo quy tắc 50/30/20 và so với chi tiêu của bạn.',
      'From contract salary to cash in hand: 10.5% insurance, family deductions and the new five-bracket tax. Then split it with the 50/30/20 rule and compare with what you spend.',
      '从合同工资到实际到手：扣除 10.5% 保险、家庭减免和新的五级税率。再按 50/30/20 法则分配，并与你的支出对比。',
    ),
  },
  {
    id: 'emergency',
    slug: 'quy-khan-cap',
    minutes: 7,
    title: T('Quỹ khẩn cấp: mấy tháng chi tiêu là đủ?', 'Emergency fund: how many months are enough?', '应急基金：几个月的支出才够？'),
    summary: T(
      'Cho 2.000 kịch bản 5 năm chạy qua mất việc, ốm đau, hỏng xe. Xem mỗi mức quỹ từ 0 đến 12 tháng khiến bạn phải đi vay với xác suất bao nhiêu.',
      'Run 2,000 five-year scenarios of job loss, illness and breakdowns. See how likely you are to end up borrowing with a fund of 0 to 12 months.',
      '让 2,000 个五年情景经历失业、生病和车辆故障，看看 0 到 12 个月的基金各有多大概率迫使你借钱。',
    ),
  },
  {
    id: 'inflation',
    slug: 'lam-phat-suc-mua',
    minutes: 6,
    title: T('Lạm phát và sức mua của đồng tiền', 'Inflation and purchasing power', '通胀与购买力'),
    summary: T(
      'Một trăm triệu cất tủ từ năm 2013 nay mua được bao nhiêu? Dùng CPI thật của Việt Nam, rồi tính lãi thực của tiền gửi và giá của một mục tiêu 10, 20 năm tới.',
      'What does 100 million dong hidden in a drawer since 2013 buy today? Use real Vietnamese CPI, then work out the real return on deposits and the price of a goal 10 or 20 years away.',
      '2013 年藏在抽屉里的 1 亿越南盾如今能买多少？用越南真实 CPI 计算，再求存款的实际收益以及 10 年、20 年后目标的价格。',
    ),
  },
  {
    id: 'credit',
    slug: 'tra-gop-the-tin-dung',
    minutes: 9,
    title: T('Trả góp 0% và thẻ tín dụng: lãi thật là bao nhiêu?', 'Zero-percent installments and credit cards: what is the real rate?', '“0% 分期”与信用卡：真实利率是多少？'),
    summary: T(
      'Quy mọi gói trả góp về một con số lãi năm: phí chuyển đổi, lãi phẳng, giảm giá khi trả thẳng. Xem trả tối thiểu kéo nợ thẻ dài bao lâu và nên trả khoản nào trước.',
      'Turn any installment plan into one annual rate: conversion fees, flat interest, the cash discount you give up. See how long minimum payments stretch card debt and which debt to clear first.',
      '把任何分期方案换算成一个年利率：手续费、固定利息、放弃的现金折扣。看看只还最低额会让卡债拖多久，以及应先还哪笔债。',
    ),
  },
  {
    id: 'mortgage',
    slug: 'vay-mua-nha',
    minutes: 10,
    title: T('Vay mua nhà: chuyện gì xảy ra khi hết ưu đãi?', 'Home loans: what happens after the teaser rate?', '房贷：优惠期结束后会怎样？'),
    summary: T(
      'Lấy mức lãi vay mua nhà tháng 12/2026, xem khoản trả nhảy lên bao nhiêu khi sang lãi thả nổi, thu nhập của bạn vay được tối đa bao nhiêu và trả thêm mỗi tháng tiết kiệm được mấy năm.',
      'Start from December 2026 mortgage offers, see how far the payment jumps when the floating rate kicks in, how much your income can carry and how many years extra payments save.',
      '以 2026 年 12 月的房贷报价为起点，看转为浮动利率后月供跳升多少、你的收入最多能承担多少贷款，以及每月多还能节省几年。',
    ),
  },
  {
    id: 'rentbuy',
    slug: 'thue-hay-mua-nha',
    minutes: 9,
    title: T('Thuê hay mua nhà?', 'Rent or buy?', '租房还是买房？'),
    summary: T(
      'Hai người cùng một dòng tiền: một người mua, một người thuê và đầu tư phần chênh. Tìm năm mà mua nhà bắt đầu lợi hơn, và giá nhà phải tăng bao nhiêu thì điều đó mới xảy ra.',
      'Two people with the same cash flow: one buys, the other rents and invests the difference. Find the year buying pulls ahead and how fast prices must rise for that to happen.',
      '两个人现金流相同：一个买房，另一个租房并把差额用于投资。找出买房开始占优的年份，以及房价需要涨多快才会如此。',
    ),
  },
  {
    id: 'retire',
    slug: 'huu-tri-luong-huu',
    minutes: 10,
    title: T('Hưu trí: lương hưu cộng tiền tự để dành có đủ không?', 'Retirement: will a pension plus savings be enough?', '退休：养老金加储蓄够用吗？'),
    summary: T(
      'Tính lương hưu theo Luật BHXH 2024, rồi chạy 1.500 kịch bản đầu tư đến tuổi 90 để biết khả năng tiền không cạn và cần để dành thêm mỗi tháng bao nhiêu.',
      'Work out the state pension under the 2024 law, then run 1,500 investment scenarios to age 90 to see the odds of not running out and how much more to save each month.',
      '按 2024 年《社会保险法》计算养老金，再运行 1,500 个直到 90 岁的投资情景，看钱不会花光的概率以及每月还需多存多少。',
    ),
  },
  {
    id: 'life',
    slug: 'tro-choi-30-nam',
    minutes: 10,
    title: T('Trò chơi 30 năm: mười quyết định tiền bạc', 'The 30-year game: ten money decisions', '30 年游戏：十个金钱决定'),
    summary: T(
      'Bắt đầu ở tuổi 25, mỗi lượt là 3 năm: để dành bao nhiêu, bỏ vào đâu, có mua bảo hiểm, có học thêm không. Cuối ván so với ba người khác gặp đúng những biến cố như bạn.',
      'Start at 25; each turn is three years: how much to save, where to put it, whether to insure or upskill. At the end, compare with three people who met exactly the same events.',
      '从 25 岁开始，每回合 3 年：存多少、放在哪里、是否买保险、是否进修。结束时与遭遇完全相同事件的另外三人比较。',
    ),
  },
];

export const moduleBySlug = (slug?: string): PfModuleMeta | undefined => PF_MODULES.find((m) => m.slug === slug);
export const moduleIndex = (id: PfModuleId): number => PF_MODULES.findIndex((m) => m.id === id);

export interface TriQuizItem {
  q: Tri;
  options: Tri[];
  correct: number;
  why: Tri;
}

export const PF_QUIZZES: Record<PfModuleId, TriQuizItem[]> = {
  salary: [
    {
      q: T('Lương tăng làm bạn sang bậc thuế 10%. Phần nào chịu mức 10%?', 'A raise moves you into the 10% bracket. What is taxed at 10%?', '加薪使你进入 10% 税级。哪部分按 10% 征税？'),
      options: [T('Toàn bộ lương', 'The whole salary', '全部工资'), T('Chỉ phần thu nhập tính thuế vượt 10 triệu', 'Only taxable income above 10 million', '仅超过 1000 万的应税所得'), T('Toàn bộ thu nhập tính thuế', 'All taxable income', '全部应税所得')],
      correct: 1,
      why: T('Thuế lũy tiến từng phần: chỉ phần vượt ngưỡng chịu thuế suất cao hơn. Vì vậy tăng lương không bao giờ làm tiền thực nhận giảm.', 'Tax is progressive by slice: only the part above the threshold pays the higher rate, so a raise never lowers take-home pay.', '税收按级超额累进：只有超出门槛的部分适用更高税率，因此加薪不会使到手工资减少。'),
    },
    {
      q: T('Vì sao thêm một người phụ thuộc làm giảm thuế?', 'Why does an extra dependant lower tax?', '为什么多一名受抚养人会减税？'),
      options: [T('Thu nhập tính thuế giảm 6,2 triệu mỗi tháng', 'Taxable income falls by 6.2 million a month', '每月应税所得减少 620 万'), T('Thuế giảm thẳng 6,2 triệu', 'Tax falls by exactly 6.2 million', '税额直接减少 620 万'), T('Bảo hiểm được miễn', 'Insurance is waived', '免缴保险')],
      correct: 0,
      why: T('Giảm trừ làm nhỏ phần thu nhập bị tính thuế. Số thuế bớt được bằng 6,2 triệu nhân thuế suất của bạn, ví dụ 10% là 620.000 đồng.', 'The deduction shrinks the taxed amount. The saving is 6.2 million times your rate, for example 620,000 dong at 10%.', '减免额缩小了计税基数。节省的税额是 620 万乘以你的税率，例如 10% 时为 62 万越南盾。'),
    },
    {
      q: T('Theo quy tắc 50/30/20, khoản 20% dành cho gì?', 'In the 50/30/20 rule, what is the 20% for?', '在 50/30/20 法则中，20% 用于什么？'),
      options: [T('Ăn uống, tiền nhà', 'Food and housing', '饮食与住房'), T('Giải trí', 'Entertainment', '娱乐'), T('Tiết kiệm và trả nợ', 'Saving and debt repayment', '储蓄与还债')],
      correct: 2,
      why: T('50% cho nhu cầu thiết yếu, 30% cho mong muốn, 20% cho tiết kiệm và trả nợ. Đây là mốc tham khảo: người thu nhập thấp thường cần hơn 50% cho thiết yếu.', '50% goes to needs, 30% to wants and 20% to saving and debt. It is only a guide: lower earners often need more than 50% for essentials.', '50% 用于必需，30% 用于想要，20% 用于储蓄和还债。这只是参考：低收入者的必需支出往往超过 50%。'),
    },
  ],
  emergency: [
    {
      q: T('Quỹ khẩn cấp nên để ở đâu?', 'Where should an emergency fund sit?', '应急基金应放在哪里？'),
      options: [T('Cổ phiếu tăng trưởng', 'Growth stocks', '成长股'), T('Tiền gửi rút được ngay hoặc kỳ hạn ngắn', 'Instant-access or short-term deposits', '随时可取或短期存款'), T('Đất nền', 'Land', '土地')],
      correct: 1,
      why: T('Quỹ này cần có ngay và không mất giá đúng lúc cần. Mất việc hay xảy ra cùng lúc thị trường xuống, nên cổ phiếu là chỗ tệ nhất để giữ nó.', 'It must be available at once and hold its value when needed. Layoffs often come when markets fall, so stocks are the worst place for it.', '这笔钱必须随时可用且在需要时不缩水。失业常与市场下跌同时发生，因此股票是最不合适的存放处。'),
    },
    {
      q: T('Tăng quỹ từ 6 lên 12 tháng thường giảm rủi ro ít hơn từ 0 lên 3 tháng. Điều này gọi là gì?', 'Going from 6 to 12 months usually cuts risk less than going from 0 to 3. What is this called?', '基金从 6 个月增至 12 个月降低的风险通常少于从 0 增至 3 个月。这叫什么？'),
      options: [T('Lợi ích biên giảm dần', 'Diminishing marginal benefit', '边际收益递减'), T('Lãi kép', 'Compound interest', '复利'), T('Đòn bẩy', 'Leverage', '杠杆')],
      correct: 0,
      why: T('Vài tháng đầu che được đa số biến cố. Những tháng sau chỉ giúp trong các trường hợp hiếm, trong khi tiền đó có thể sinh lời ở nơi khác.', 'The first few months cover most shocks. Later months only help in rare cases, while that money could earn more elsewhere.', '最初几个月能覆盖大多数冲击，之后的月份只在少数情况下有用，而这些钱本可在别处获得更高收益。'),
    },
    {
      q: T('Ai cần quỹ dày hơn?', 'Who needs a thicker fund?', '谁需要更厚的基金？'),
      options: [T('Công chức, vợ chồng cùng đi làm', 'A civil servant in a two-income household', '双收入家庭的公务员'), T('Người làm tự do nuôi hai con', 'A freelancer supporting two children', '抚养两个孩子的自由职业者'), T('Sinh viên ở với bố mẹ', 'A student living with parents', '与父母同住的学生')],
      correct: 1,
      why: T('Thu nhập dễ ngắt, không có trợ cấp thất nghiệp và nhiều người phụ thuộc: cả ba đều đẩy mức quỹ cần có lên.', 'Unstable income, no unemployment benefit and more dependants all raise the amount needed.', '收入不稳定、没有失业补助、受抚养人多，这些都会提高所需金额。'),
    },
  ],
  inflation: [
    {
      q: T('Tiền gửi lãi 6%/năm, lạm phát 4%. Lãi thực khoảng bao nhiêu?', 'A deposit pays 6% and inflation is 4%. What is the real return, roughly?', '存款利率 6%，通胀 4%。实际收益大约是多少？'),
      options: [T('10%', '10%', '10%'), T('6%', '6%', '6%'), T('1,9%', '1.9%', '1.9%')],
      correct: 2,
      why: T('Lãi thực = 1,06 / 1,04 − 1 = 1,92%. Lấy 6 trừ 4 cho ước lượng gần đúng là 2%.', 'Real return = 1.06 / 1.04 − 1 = 1.92%. Subtracting 4 from 6 gives a close estimate of 2%.', '实际收益 = 1.06 / 1.04 − 1 = 1.92%。用 6 减 4 可得近似值 2%。'),
    },
    {
      q: T('CPI tháng 11/2026 giảm 1,41% so với tháng 10. Kết luận nào đúng?', 'November 2026 CPI fell 1.41% from October. Which conclusion holds?', '2026 年 11 月 CPI 环比下降 1.41%。哪个结论正确？'),
      options: [T('Giá cả năm nay rẻ hơn năm ngoái', 'Prices this year are lower than last year', '今年物价低于去年'), T('Giá tháng 11 thấp hơn tháng 10, nhưng bình quân 11 tháng vẫn cao hơn năm trước 4,44%', 'November prices were below October, yet the 11-month average is still 4.44% above last year', '11 月物价低于 10 月，但前 11 个月均值仍比去年高 4.44%'), T('Lạm phát đã hết', 'Inflation is over', '通胀已结束')],
      correct: 1,
      why: T('So với tháng trước và so với năm trước là hai thước đo khác nhau. Khi lập kế hoạch dài hạn hãy dùng mức bình quân năm.', 'Month-on-month and year-on-year are different measures. Use the annual average for long-term planning.', '环比与同比是不同的衡量方式。做长期规划时应使用年度均值。'),
    },
    {
      q: T('Lạm phát 4% mỗi năm. Sau khoảng bao lâu tiền mặt mất nửa sức mua?', 'With 4% inflation, when does cash lose half its buying power?', '通胀 4% 时，现金大约多久失去一半购买力？'),
      options: [T('Khoảng 18 năm', 'About 18 years', '约 18 年'), T('Khoảng 50 năm', 'About 50 years', '约 50 年'), T('Khoảng 5 năm', 'About 5 years', '约 5 年')],
      correct: 0,
      why: T('Quy tắc 72: 72 / 4 = 18 năm. Tính chính xác là 17,7 năm.', 'Rule of 72: 72 / 4 = 18 years. The exact figure is 17.7.', '72 法则：72 / 4 = 18 年，精确值为 17.7 年。'),
    },
  ],
  credit: [
    {
      q: T('Lãi phẳng 1,5%/tháng trong 12 tháng tương đương lãi dư nợ giảm dần khoảng bao nhiêu mỗi năm?', 'A flat 1.5% a month over 12 months equals roughly what reducing-balance rate per year?', '12 个月、每月 1.5% 的固定利息约等于多少年化余额递减利率？'),
      options: [T('18%', '18%', '18%'), T('Khoảng 32%', 'About 32%', '约 32%'), T('Khoảng 9%', 'About 9%', '约 9%')],
      correct: 1,
      why: T('Bạn trả gốc dần nhưng lãi vẫn tính trên số vay ban đầu, nên lãi thật gần gấp đôi 18%.', 'You repay principal each month, yet interest is still charged on the original amount, so the true rate is nearly twice 18%.', '你逐月归还本金，但利息仍按最初借款计算，因此真实利率接近 18% 的两倍。'),
    },
    {
      q: T('Cửa hàng bán trả góp 0% nhưng giảm 5% nếu trả thẳng. Lãi thật của gói trả góp là:', 'A shop offers 0% installments but gives 5% off for cash. The real rate on the installment plan is:', '商店提供 0% 分期，但现金付款可减 5%。分期的真实利率是：'),
      options: [T('0%', '0%', '0%'), T('5% một năm', '5% a year', '每年 5%'), T('Lớn hơn 0, vì bạn đã bỏ khoản giảm giá', 'Above zero, because you gave up the discount', '大于 0，因为你放弃了折扣')],
      correct: 2,
      why: T('Khoản giảm giá bị bỏ chính là tiền lãi. Với 12 tháng, 5% đó tương đương khoảng 9–10% mỗi năm.', 'The discount you forgo is the interest. Over 12 months that 5% equals about 9–10% a year.', '放弃的折扣就是利息。12 个月的情况下，这 5% 相当于每年约 9–10%。'),
    },
    {
      q: T('Có ba khoản nợ lãi 40%, 20% và 12%. Muốn tốn ít lãi nhất thì dồn tiền trả khoản nào trước?', 'You owe three debts at 40%, 20% and 12%. To pay the least interest, which comes first?', '你有利率为 40%、20%、12% 的三笔债。想少付利息，应先还哪笔？'),
      options: [T('Khoản lãi 40%', 'The 40% debt', '40% 的那笔'), T('Khoản nhỏ nhất', 'The smallest one', '金额最小的那笔'), T('Chia đều', 'Split evenly', '平均分配')],
      correct: 0,
      why: T('Trả lãi cao trước luôn tốn ít lãi nhất. Trả khoản nhỏ trước giúp dễ giữ động lực, đổi lại thường tốn thêm một ít lãi.', 'Highest rate first always costs the least interest. Smallest first helps motivation, usually at a slightly higher cost.', '先还高利率的总利息最少。先还小额有助于保持动力，但通常要多付一点利息。'),
    },
  ],
  mortgage: [
    {
      q: T('Khi so các gói vay mua nhà, con số nào quan trọng nhất cho 20 năm?', 'Which number matters most over 20 years when comparing home loans?', '比较房贷方案时，对 20 年影响最大的是哪个数字？'),
      options: [T('Lãi ưu đãi năm đầu', 'The first-year teaser rate', '首年优惠利率'), T('Cách tính lãi sau ưu đãi: lãi cơ sở cộng biên độ', 'How the later rate is set: base rate plus margin', '优惠期后的计息方式：基准利率加利差'), T('Quà tặng khi ký', 'The signing gift', '签约礼品')],
      correct: 1,
      why: T('Ưu đãi chỉ kéo dài 1–3 năm. Phần lớn tiền lãi nằm ở những năm sau, nên hãy hỏi rõ lãi cơ sở là gì và biên độ bao nhiêu.', 'The teaser lasts one to three years. Most interest is paid later, so ask what the base rate is and how large the margin is.', '优惠期只有 1 至 3 年，大部分利息在之后支付，因此要问清基准利率是什么、利差是多少。'),
    },
    {
      q: T('Vì sao trả thêm gốc ở những năm đầu lợi hơn những năm cuối?', 'Why do extra payments help more in early years?', '为什么早期多还本金比后期更划算？'),
      options: [T('Vì dư nợ còn lớn và thời gian còn dài', 'Because the balance is large and the term long', '因为余额大且期限长'), T('Vì ngân hàng thưởng', 'Because the bank pays a bonus', '因为银行有奖励'), T('Không khác gì', 'There is no difference', '没有区别')],
      correct: 0,
      why: T('Mỗi đồng gốc trả sớm cắt được tiền lãi của tất cả các tháng còn lại. Nhớ trừ đi phí trả trước hạn, thường 1–3% trong các năm đầu.', 'Each dong repaid early removes interest for every month left. Subtract the early-repayment fee, often 1–3% in the first years.', '每提前归还一元本金，就省去剩余所有月份的利息。别忘了扣除提前还款费，头几年通常为 1–3%。'),
    },
    {
      q: T('Nên tính khả năng trả nợ theo mức lãi nào?', 'Which rate should you use to test affordability?', '应按哪个利率检验还款能力？'),
      options: [T('Lãi ưu đãi', 'The teaser rate', '优惠利率'), T('Trung bình hai mức', 'The average of the two', '两者平均'), T('Lãi thả nổi, cộng thêm vài điểm dự phòng', 'The floating rate plus a safety margin', '浮动利率再加几个百分点的余量')],
      correct: 2,
      why: T('Nếu chỉ kham nổi ở mức ưu đãi thì bạn gặp khó đúng lúc hết ưu đãi. Kiểm tra ở mức xấu hơn rồi mới quyết định vay bao nhiêu.', 'If you can only afford the teaser, trouble starts the month it ends. Test a worse case before choosing the loan size.', '如果只负担得起优惠利率，优惠一结束就会陷入困境。应先按更差的情形测试，再决定贷款额。'),
    },
  ],
  rentbuy: [
    {
      q: T('Khoản nào của người mua nhà là chi phí mất đi, giống tiền thuê?', 'Which homeowner cost is gone for good, just like rent?', '购房者的哪项支出像房租一样一去不回？'),
      options: [T('Tiền gốc trả ngân hàng', 'Loan principal', '偿还的本金'), T('Tiền lãi, phí quản lý và sửa chữa', 'Interest, management fees and repairs', '利息、物业费与维修费'), T('Tiền đặt cọc', 'The down payment', '首付款')],
      correct: 1,
      why: T('Tiền gốc trở thành tài sản của bạn. Tiền lãi và chi phí giữ nhà thì không, nên phải so chúng với tiền thuê.', 'Principal becomes your asset. Interest and upkeep do not, so those are what you compare with rent.', '本金会变成你的资产，而利息和养房成本不会，因此应把它们与房租比较。'),
    },
    {
      q: T('Người thuê chỉ thắng trong mô phỏng này khi:', 'In this simulation the renter only wins if they:', '在本模拟中，租房者要获胜必须：'),
      options: [T('Thật sự đem phần chênh đi đầu tư', 'Really invest the difference', '真的把差额用于投资'), T('Đổi nhà mỗi năm', 'Move every year', '每年搬家'), T('Tiêu hết phần chênh', 'Spend the difference', '把差额花掉')],
      correct: 0,
      why: T('Khoản vay mua nhà ép người ta để dành. Người thuê mà tiêu hết phần chênh thì sau 20 năm gần như không có tài sản.', 'A mortgage forces saving. A renter who spends the difference has almost nothing after 20 years.', '房贷会强制储蓄。租房者若把差额花掉，20 年后几乎一无所有。'),
    },
    {
      q: T('Dự định chỉ ở 2–3 năm thì mua nhà thường bất lợi vì:', 'If you plan to stay only 2–3 years, buying usually loses because:', '若只打算住 2–3 年，买房通常不划算，因为：'),
      options: [T('Nhà luôn giảm giá', 'Homes always lose value', '房价总会下跌'), T('Không vay được', 'You cannot borrow', '无法贷款'), T('Phí mua, phí bán và phần lãi đầu kỳ chưa kịp bù', 'Buying costs, selling costs and early interest are not yet recovered', '买卖费用和前期利息尚未收回')],
      correct: 2,
      why: T('Thuế, phí và lãi tập trung ở những năm đầu. Cần đủ thời gian để phần tăng giá và gốc đã trả bù lại.', 'Taxes, fees and interest are front-loaded. It takes time for price gains and repaid principal to make up for them.', '税费和利息集中在前几年，需要足够时间让房价上涨和已还本金来弥补。'),
    },
  ],
  retire: [
    {
      q: T('Lao động nữ đóng BHXH 25 năm được hưởng tỷ lệ lương hưu bao nhiêu?', 'What pension rate does a woman with 25 years of contributions get?', '缴费 25 年的女性养老金替代率是多少？'),
      options: [T('45%', '45%', '45%'), T('75%', '75%', '75%'), T('65%', '65%', '65%')],
      correct: 2,
      why: T('15 năm đầu được 45%, mỗi năm thêm 2%: 45% + 10 × 2% = 65% mức lương bình quân đóng BHXH. Tối đa 75%.', 'The first 15 years give 45% and each extra year adds 2%: 45% + 10 × 2% = 65% of the average insured salary. The cap is 75%.', '前 15 年为 45%，此后每年加 2%：45% + 10 × 2% = 平均缴费工资的 65%。上限为 75%。'),
    },
    {
      q: T('Công ty đóng BHXH cho bạn trên mức 6 triệu dù lương thật 20 triệu. Hệ quả?', 'Your employer insures you on 6 million while you really earn 20 million. The result?', '公司按 600 万为你缴社保，而你实际工资是 2000 万。后果是？'),
      options: [T('Lương hưu tính trên 6 triệu', 'The pension is based on 6 million', '养老金按 600 万计算'), T('Lương hưu tính trên 20 triệu', 'The pension is based on 20 million', '养老金按 2000 万计算'), T('Không ảnh hưởng', 'No effect', '没有影响')],
      correct: 0,
      why: T('Lương hưu, trợ cấp thất nghiệp và thai sản đều dựa trên mức lương đóng bảo hiểm. Hãy tra mức này trên ứng dụng VssID.', 'Pension, unemployment and maternity benefits all depend on the insured salary. You can check yours in the VssID app.', '养老金、失业和生育津贴都取决于缴费工资。可在 VssID 应用中查询。'),
    },
    {
      q: T('Xác suất tiền không cạn là 85% nghĩa là:', 'An 85% chance of not running out means:', '钱不花光的概率为 85% 意味着：'),
      options: [T('Chắc chắn đủ tiền', 'You are certain to have enough', '一定够用'), T('Trong 100 kịch bản, khoảng 15 kịch bản hết tiền trước tuổi mục tiêu', 'In about 15 of 100 scenarios the money runs out early', '100 个情景中约有 15 个会提前花光'), T('Đủ 85% số tiền', 'You have 85% of the money', '拥有所需金额的 85%')],
      correct: 1,
      why: T('Đây là xác suất dưới các giả định của mô hình. Khi thị trường xấu, bạn vẫn có thể giảm chi tiêu hoặc làm thêm vài năm.', 'It is a probability under the model assumptions. If markets go badly you can still spend less or work a few more years.', '这是模型假设下的概率。市场不佳时，你仍可减少开支或多工作几年。'),
    },
  ],
  life: [
    {
      q: T('Vì sao phải so các chiến lược trên cùng một bộ biến cố?', 'Why compare strategies on the same set of events?', '为什么要在相同事件下比较策略？'),
      options: [T('Để tách phần do quyết định khỏi phần do may rủi', 'To separate decisions from luck', '把决策与运气分开'), T('Để ai cũng thắng', 'So everyone wins', '让所有人都赢'), T('Để ván chơi nhanh hơn', 'To make the game faster', '让游戏更快')],
      correct: 0,
      why: T('Nếu mỗi người gặp biến cố khác nhau, bạn không biết ai giỏi và ai may. Cùng bộ biến cố thì chênh lệch đến từ quyết định.', 'If everyone meets different events you cannot tell skill from luck. With the same events, the gap comes from decisions.', '如果每个人遇到的事件不同，就无法区分能力与运气。事件相同时，差距来自决策。'),
    },
    {
      q: T('Lời mời "cam kết lãi 5% mỗi tháng" tương đương lãi kép một năm khoảng:', 'A "guaranteed 5% a month" offer compounds to roughly what per year?', '“保证每月 5%”的复利年化约为：'),
      options: [T('60%', '60%', '60%'), T('80%', '80%', '80%'), T('5%', '5%', '5%')],
      correct: 1,
      why: T('1,05 mũ 12 trừ 1 bằng 79,6%. Không kênh hợp pháp nào cam kết được mức này: đây là dấu hiệu lừa đảo điển hình.', '1.05 to the 12th minus 1 is 79.6%. No legal product can guarantee that: it is a classic sign of fraud.', '1.05 的 12 次方减 1 等于 79.6%。没有合法产品能保证这一收益，这是典型的诈骗信号。'),
    },
    {
      q: T('Bảo hiểm sức khỏe trong trò chơi thường làm tài sản trung bình giảm nhẹ. Vậy vì sao vẫn mua?', 'Health cover slightly lowers average wealth in the game. Why buy it anyway?', '游戏中健康保险会略微降低平均财富。为什么仍要购买？'),
      options: [T('Vì chắc chắn có lời', 'Because it always pays off', '因为一定赚钱'), T('Vì được tặng quà', 'Because of the gifts', '因为有赠品'), T('Vì nó giảm thiệt hại ở kịch bản xấu nhất', 'Because it limits the worst outcomes', '因为它能减轻最坏情景的损失')],
      correct: 2,
      why: T('Bảo hiểm đổi một khoản phí nhỏ chắc chắn lấy việc tránh một khoản lỗ lớn. Khi còn ít tài sản, cú sốc lớn có thể đẩy bạn vào nợ.', 'Insurance swaps a small certain cost for protection from a large loss. With few assets, one big shock can push you into debt.', '保险用一笔确定的小额费用换取避免重大损失。资产较少时，一次大冲击就可能让你负债。'),
    },
  ],
};

export const PF_DISCLAIMER = T(
  'Công cụ học tập, không phải tư vấn tài chính, thuế hay pháp lý. Kết quả phụ thuộc giả định bạn nhập. Trước khi ký hợp đồng vay, hãy kiểm tra lại với ngân hàng.',
  'A learning tool, not financial, tax or legal advice. Results depend on the assumptions you enter. Check with the bank before signing any loan.',
  '本工具仅供学习，不构成财务、税务或法律建议。结果取决于你输入的假设。签订贷款合同前请向银行核实。',
);

export const PF_FAQ: { q: Tri; a: Tri }[] = [
  {
    q: T('Số liệu trong phòng thí nghiệm lấy từ đâu?', 'Where do the numbers come from?', '实验室的数据来自哪里？'),
    a: T(
      'Thuế theo Luật Thuế thu nhập cá nhân 109/2025/QH15, bảo hiểm và lương hưu theo Luật Bảo hiểm xã hội 2024, lạm phát theo Cục Thống kê, lãi vay mua nhà theo khảo sát báo chí tháng 12/2026. Lãi tiết kiệm lấy trực tiếp từ bảng lãi suất trên VNEconomics.',
      'Tax follows Personal Income Tax Law 109/2025/QH15, insurance and pensions follow the 2024 Social Insurance Law, inflation comes from the statistics office and mortgage rates from press surveys in December 2026. Deposit rates come live from the VNEconomics rate table.',
      '税收依据第 109/2025/QH15 号《个人所得税法》，保险与养老金依据 2024 年《社会保险法》，通胀来自统计局，房贷利率来自 2026 年 12 月的媒体调查。存款利率实时取自 VNEconomics 利率表。',
    ),
  },
  {
    q: T('Thông tin thu nhập của tôi có bị gửi đi không?', 'Is my income data sent anywhere?', '我的收入信息会被发送出去吗？'),
    a: T(
      'Không. Lương, chi tiêu và tài sản bạn nhập chỉ lưu trên trình duyệt đang dùng. Chỉ khi bạn bấm hỏi Cố vấn AI, các con số tóm tắt mới được gửi tới nhà cung cấp AI bằng khóa cá nhân của bạn.',
      'No. Salary, spending and savings stay in the browser you use. Only when you ask the AI coach are the summary figures sent to the AI provider with your own key.',
      '不会。你输入的工资、支出和资产只保存在当前浏览器中。只有当你点击询问 AI 顾问时，摘要数字才会通过你自己的密钥发送给 AI 服务商。',
    ),
  },
  {
    q: T('Tôi không học kinh tế có dùng được không?', 'Can I use this without an economics background?', '没有经济学背景也能用吗？'),
    a: T(
      'Được. Mỗi bài bắt đầu bằng một câu hỏi đời thường và thanh kéo đã có sẵn số mẫu. Phần công thức dành cho sinh viên muốn hiểu cách tính.',
      'Yes. Each lesson starts from an everyday question and the sliders already hold sample figures. The formulas are there for students who want the method.',
      '可以。每课从一个日常问题出发，滑块已预设示例数字。公式部分供想了解算法的学生参考。',
    ),
  },
  {
    q: T('Vì sao lãi trả góp 0% lại khác 0?', 'Why is a 0% installment plan not really 0%?', '为什么“0% 分期”并不是 0？'),
    a: T(
      'Vì thường có phí chuyển đổi, phí bảo hiểm hoặc mất khoản giảm giá khi trả thẳng. Bài 4 gộp tất cả vào một con số lãi năm để bạn so với lãi vay ngân hàng.',
      'Because there is usually a conversion fee, an insurance fee or a cash discount you give up. Lesson 4 folds them all into one annual rate you can compare with a bank loan.',
      '因为通常有手续费、保险费，或放弃了现金折扣。第 4 课把它们合并为一个年利率，便于与银行贷款比较。',
    ),
  },
  {
    q: T('Kết quả hưu trí có phải là dự báo không?', 'Is the retirement result a forecast?', '退休结果是预测吗？'),
    a: T(
      'Không. Đó là xác suất dưới các giả định công khai: cổ phiếu sinh lời thực 6% mỗi năm với biến động mạnh, tiền gửi nhỉnh hơn lạm phát 1,5%. Nên chạy thử cả giả định xấu hơn.',
      'No. It is a probability under stated assumptions: stocks earn a real 6% a year with large swings, deposits beat inflation by 1.5%. Try worse assumptions as well.',
      '不是。它是在公开假设下的概率：股票实际年收益 6% 且波动较大，存款比通胀高 1.5%。也应尝试更差的假设。',
    ),
  },
];
