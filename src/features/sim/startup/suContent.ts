/**
 * Nội dung tĩnh của Phòng Thí nghiệm Khởi nghiệp & Gọi vốn (/mo-phong/khoi-nghiep-goi-von/): 8 bài, câu đố, FAQ.
 * Bản cho bot (api/core/startup_lab_ssr.php) sinh từ file này: sửa chữ xong chạy
 * `npm run sync:startup-ssr` (tests/startup_lab.test.mjs bắt lệch).
 */
import { T, type Tri } from './suData.ts';

export type SuModuleId = 'runway' | 'split' | 'valuation' | 'safe' | 'dilution' | 'exit' | 'fund' | 'ceo';

export interface SuModuleMeta { id: SuModuleId; slug: string; minutes: number; title: Tri; summary: Tri }

export const SU_BASE = '/mo-phong/khoi-nghiep-goi-von/';

export const SU_NAME = T('Phòng Thí nghiệm Khởi nghiệp & Gọi vốn', 'Startup & Fundraising Lab', '创业与融资实验室');

export const SU_SEO_TITLE = T(
  'Mô phỏng Khởi nghiệp & Gọi vốn: dòng tiền, định giá, pha loãng cổ phần | VNEconomics',
  'Startup & Fundraising Simulator: cash flow, valuation, dilution | VNEconomics',
  '创业与融资模拟：现金流、估值与股权稀释 | VNEconomics',
);

export const SU_SEO_DESC = T(
  '8 bài mô phỏng miễn phí cho môn khởi nghiệp và đồ án: số tháng còn vốn, chia cổ phần sáng lập, định giá, SAFE và vay chuyển đổi, pha loãng qua các vòng, chia tiền khi bán công ty, cách quỹ đầu tư tính toán và trò chơi 12 quý làm CEO.',
  '8 free simulations for entrepreneurship courses and projects: runway, founder splits, valuation, SAFEs and convertible notes, dilution across rounds, exit proceeds, how venture funds think and a 12-quarter CEO game.',
  '8 个免费模拟，适合创业课程与课题：资金可支撑月数、创始人股权分配、估值、SAFE 与可转换借款、多轮稀释、退出分配、风投基金的逻辑，以及 12 个季度的 CEO 游戏。',
);

export const SU_MODULES: SuModuleMeta[] = [
  {
    id: 'runway',
    slug: 'dong-tien-thang-con-von',
    minutes: 9,
    title: T('Dòng tiền: còn sống được mấy tháng?', 'Cash flow: how many months are left?', '现金流：还能撑几个月？'),
    summary: T(
      'Nhập tiền mặt, doanh thu, chi phí và số ngày khách trả chậm. Xem tháng nào cạn tiền, có kịp tự có lãi trước đó không, cần gọi bao nhiêu và phải bắt đầu gọi từ lúc nào. Tải bảng dòng tiền 36 tháng về làm đồ án.',
      'Enter cash, revenue, costs and how late customers pay. See when the money runs out, whether you turn a profit first, how much to raise and when to start. Download the 36-month cash plan for your project.',
      '输入现金、收入、成本与客户付款延迟天数，查看何时资金耗尽、能否先实现盈利、需融资多少以及何时启动。可下载 36 个月现金流表用于课题。',
    ),
  },
  {
    id: 'split',
    slug: 'chia-co-phan-sang-lap',
    minutes: 7,
    title: T('Chia cổ phần sáng lập và giữ dần cổ phần', 'Founder splits and vesting', '创始人股权分配与分期归属'),
    summary: T(
      'Chấm điểm đóng góp của từng người để ra tỷ lệ, rồi cho một người bỏ đi giữa chừng. So sánh khi có và không có điều khoản giữ dần cổ phần theo thời gian.',
      'Score each founder’s contribution to get a split, then have one of them walk away. Compare the outcome with and without a vesting clause.',
      '为每位创始人的贡献打分得出比例，再让其中一人中途离开，比较有无分期归属条款的结果。',
    ),
  },
  {
    id: 'valuation',
    slug: 'dinh-gia-startup',
    minutes: 10,
    title: T('Định giá startup bằng bốn cách', 'Four ways to value a startup', '用四种方法为初创公司估值'),
    summary: T(
      'Tính cùng một công ty bằng phương pháp của quỹ đầu tư, ba kịch bản có xác suất, chiết khấu dòng tiền và bội số doanh thu. Bốn con số lệch nhau bao nhiêu và giả định nào làm chúng lệch nhất?',
      'Value the same company with the venture capital method, three weighted scenarios, discounted cash flow and revenue multiples. How far apart are the answers, and which assumption moves them most?',
      '用风投法、三种加权情景、现金流折现和收入倍数为同一家公司估值。四个结果相差多少，哪个假设影响最大？',
    ),
  },
  {
    id: 'safe',
    slug: 'safe-vay-chuyen-doi',
    minutes: 9,
    title: T('SAFE và vay chuyển đổi: nhận tiền trước, chốt giá sau', 'SAFEs and convertible notes: cash now, price later', 'SAFE 与可转换借款：先拿钱，后定价'),
    summary: T(
      'Đặt trần định giá, chiết khấu và lãi, rồi xem khoản tiền ban đầu biến thành bao nhiêu phần trăm cổ phần ở vòng sau. Ai chịu pha loãng: người sáng lập hay nhà đầu tư?',
      'Set the valuation cap, discount and interest, then see what share the early money becomes in the next round. Who carries the dilution: founders or investors?',
      '设置估值上限、折扣与利息，查看早期资金在下一轮变成多少股权。稀释由谁承担：创始人还是投资者？',
    ),
  },
  {
    id: 'dilution',
    slug: 'pha-loang-co-phan',
    minutes: 10,
    title: T('Pha loãng: từ 90% xuống còn bao nhiêu?', 'Dilution: from 90% down to what?', '股权稀释：从 90% 降到多少？'),
    summary: T(
      'Chạy ba vòng gọi vốn kèm quỹ cổ phần nhân viên. Theo dõi phần trăm giảm trong khi giá trị phần của bạn tăng, rồi thử một vòng giảm giá với các điều khoản chống pha loãng.',
      'Run three rounds with an employee pool. Watch your percentage fall while its value grows, then try a down round under different anti-dilution clauses.',
      '运行三轮融资并设立员工期权池。观察持股比例下降而价值上升，再尝试在不同反稀释条款下的降价融资。',
    ),
  },
  {
    id: 'exit',
    slug: 'ban-cong-ty-chia-tien',
    minutes: 9,
    title: T('Bán công ty: ai nhận được bao nhiêu?', 'Selling the company: who gets what?', '出售公司：谁能拿到多少？'),
    summary: T(
      'Giữ 50% cổ phần chưa chắc nhận 50% tiền. Kéo giá bán và xem quyền ưu tiên hoàn vốn chia tiền ra sao, từ điểm nào nhà đầu tư đổi sang cổ phần thường và người sáng lập mới có phần đáng kể.',
      'Holding 50% of the shares does not mean 50% of the money. Move the sale price and see how liquidation preferences split it, when investors convert to common shares and when founders start to earn.',
      '持有 50% 的股份不等于拿到 50% 的钱。调整售价，看清算优先权如何分配、投资者何时转为普通股，以及创始人何时才真正获益。',
    ),
  },
  {
    id: 'fund',
    slug: 'quy-dau-tu-nghi-gi',
    minutes: 8,
    title: T('Vì sao quỹ đầu tư luôn đòi tăng gấp mười?', 'Why do funds always want ten times?', '为什么基金总要十倍回报？'),
    summary: T(
      'Chạy 3.000 quỹ đầu tư giả lập, mỗi quỹ rót vào vài chục công ty. Phần lớn khoản đầu tư lỗ, một hai công ty gánh cả quỹ. Từ đó tính công ty của bạn phải lớn cỡ nào mới hợp với họ.',
      'Run 3,000 simulated funds, each backing dozens of companies. Most bets lose and one or two carry the fund. Then work out how big your company must become to fit.',
      '运行 3,000 只模拟基金，每只投资数十家公司。多数投资亏损，一两家撑起整只基金。再计算你的公司要做到多大才符合其要求。',
    ),
  },
  {
    id: 'ceo',
    slug: 'tro-choi-12-quy-ceo',
    minutes: 15,
    title: T('Trò chơi 12 quý: làm CEO startup', 'The 12-quarter game: run a startup', '12 季度游戏：担任初创公司 CEO'),
    summary: T(
      'Bắt đầu với 4 tỷ đồng và 160 khách hàng. Mỗi quý bạn quyết định tuyển người, quảng bá, đặt giá và gọi vốn. Hết tiền là thua. Cuối ván so với ba kiểu điều hành khác gặp đúng những biến cố như bạn.',
      'Start with 4 billion dong and 160 customers. Each quarter decide on hiring, marketing, pricing and fundraising. Run out of cash and you lose. At the end, compare with three other styles facing the same events.',
      '从 40 亿越南盾和 160 名客户起步。每季度决定招聘、营销、定价与融资，资金耗尽即失败。结束时与面对相同事件的另外三种经营风格比较。',
    ),
  },
];

export const moduleBySlug = (slug?: string): SuModuleMeta | undefined => SU_MODULES.find((m) => m.slug === slug);
export const moduleIndex = (id: SuModuleId): number => SU_MODULES.findIndex((m) => m.id === id);

export interface TriQuizItem { q: Tri; options: Tri[]; correct: number; why: Tri }

export const SU_QUIZZES: Record<SuModuleId, TriQuizItem[]> = {
  runway: [
    {
      q: T('Công ty có 1,2 tỷ đồng và mỗi tháng tiền ra nhiều hơn tiền vào 100 triệu. Còn mấy tháng?', 'A company has 1.2 billion dong and spends 100 million more than it takes in each month. How long is the runway?', '公司有 12 亿越南盾，每月净流出 1 亿。还能撑多久？'),
      options: [T('6 tháng', '6 months', '6 个月'), T('12 tháng', '12 months', '12 个月'), T('24 tháng', '24 months', '24 个月')],
      correct: 1,
      why: T('Số tháng còn vốn = tiền mặt / tiền đốt ròng mỗi tháng = 1.200 / 100 = 12. Khi doanh thu tăng thì con số thật dài hơn, khi chi phí tăng thì ngắn hơn.', 'Runway = cash / net burn per month = 1,200 / 100 = 12. Growing revenue stretches it; growing costs shorten it.', '可支撑月数 = 现金 / 每月净消耗 = 1,200 / 100 = 12。收入增长会延长，成本增长会缩短。'),
    },
    {
      q: T('Hai công ty cùng lãi như nhau, một bên cho khách trả chậm 60 ngày. Điều gì xảy ra khi doanh thu tăng nhanh?', 'Two companies have the same profit, but one lets customers pay 60 days late. What happens as revenue grows fast?', '两家公司利润相同，但其中一家允许客户延迟 60 天付款。收入快速增长时会怎样？'),
      options: [T('Bên trả chậm cần nhiều tiền mặt hơn', 'The one paid late needs more cash', '收款慢的一方需要更多现金'), T('Không khác gì', 'No difference', '没有差别'), T('Bên trả chậm có nhiều tiền hơn', 'The one paid late has more cash', '收款慢的一方现金更多')],
      correct: 0,
      why: T('Doanh thu tăng thì tiền khách nợ cũng tăng, trong khi lương và hàng phải trả ngay. Nhiều công ty có lãi trên sổ vẫn cạn tiền vì lý do này.', 'Growth swells what customers owe while wages and supplies are due now. Many companies that are profitable on paper run dry this way.', '收入增长时应收款也随之增加，而工资与货款须立即支付。许多账面盈利的公司因此耗尽现金。'),
    },
    {
      q: T('Vì sao nên bắt đầu gọi vốn khi còn ít nhất 6 tháng?', 'Why start raising with at least six months of cash left?', '为什么应在至少还剩 6 个月资金时开始融资？'),
      options: [T('Luật bắt buộc', 'The law requires it', '法律要求'), T('Lãi suất thấp hơn', 'Interest is lower', '利率更低'), T('Gọi vốn mất nhiều tháng và người sắp hết tiền bị ép giá', 'Raising takes months, and a company short of cash gets a worse price', '融资需数月，资金将尽时会被压价')],
      correct: 2,
      why: T('Gặp nhà đầu tư, thẩm định và ký kết thường kéo dài nhiều tháng. Còn ít tiền thì bạn mất khả năng nói không.', 'Meetings, due diligence and signing usually take months. With little cash left you lose the power to say no.', '会面、尽调与签约通常需要数月。现金所剩无几时，你就失去了说“不”的能力。'),
    },
  ],
  split: [
    {
      q: T('Giữ cổ phần dần trong 4 năm, mốc đầu 1 năm. Người rời đi sau 10 tháng giữ được bao nhiêu?', 'Four-year vesting with a one-year cliff. How much does someone leaving after 10 months keep?', '四年归属、一年起算期。工作 10 个月后离开能保留多少？'),
      options: [T('Không giữ được gì', 'Nothing', '什么都没有'), T('Khoảng 21%', 'About 21%', '约 21%'), T('Toàn bộ', 'All of it', '全部')],
      correct: 0,
      why: T('Trước mốc 12 tháng thì chưa có cổ phần nào được giữ hẳn. Qua mốc này người đó giữ ngay 25%, rồi tăng đều mỗi tháng.', 'Before month 12 nothing has vested. At month 12 a quarter vests at once, then a little more each month.', '满 12 个月前没有任何股份归属。满 12 个月立即归属 25%，之后逐月增加。'),
    },
    {
      q: T('Chia đều 50/50 cho hai người gây rủi ro gì lớn nhất?', 'What is the biggest risk of a 50/50 split?', '两人五五分的最大风险是什么？'),
      options: [T('Phải đóng thuế nhiều hơn', 'Higher taxes', '税负更高'), T('Bất đồng thì không ai quyết được', 'Nobody can break a tie', '意见不合时无人能拍板'), T('Không gọi vốn được', 'You cannot raise money', '无法融资')],
      correct: 1,
      why: T('Chia đều không sai, nhưng cần ghi rõ ai quyết lĩnh vực nào và cách giải quyết khi bế tắc.', 'An equal split can work, but write down who decides what and how to break a deadlock.', '平均分配并非错误，但应写明各自决策范围以及僵局的解决办法。'),
    },
    {
      q: T('Không có điều khoản giữ dần, một người giữ 40% bỏ đi sau 6 tháng. Ai chịu thiệt?', 'With no vesting, someone holding 40% leaves after six months. Who pays?', '没有归属条款，持股 40% 的人半年后离开。谁受损？'),
      options: [T('Người ở lại: làm tiếp nhiều năm mà 40% giá trị thuộc về người đã đi', 'Those who stay: they work for years while 40% of the value belongs to someone who left', '留下的人：继续工作多年，而 40% 的价值属于离开者'), T('Người rời đi', 'The person who left', '离开的人'), T('Ngân hàng', 'The bank', '银行')],
      correct: 0,
      why: T('Nhà đầu tư cũng ngại công ty có phần lớn cổ phần nằm ở người không còn làm việc, vì phần còn lại quá ít để giữ động lực cho đội ngũ.', 'Investors also avoid companies where a big block sits with someone who no longer works there, because too little is left to motivate the team.', '投资者也会回避大量股份在离职者手中的公司，因为剩余股份不足以激励团队。'),
    },
  ],
  valuation: [
    {
      q: T('Giá trị trước vốn 40 tỷ, nhận 10 tỷ. Nhà đầu tư giữ bao nhiêu phần trăm?', 'Pre-money is 40 billion and you take 10 billion. What share does the investor get?', '投前估值 400 亿，融资 100 亿。投资者占多少？'),
      options: [T('25%', '25%', '25%'), T('20%', '20%', '20%'), T('10%', '10%', '10%')],
      correct: 1,
      why: T('Giá trị sau vốn = 40 + 10 = 50 tỷ. Phần của nhà đầu tư = 10 / 50 = 20%. Lấy 10 chia 40 là lỗi rất hay gặp.', 'Post-money = 40 + 10 = 50 billion. The investor’s share = 10 / 50 = 20%. Dividing 10 by 40 is a very common mistake.', '投后估值 = 400 + 100 = 500 亿。投资者占比 = 100 / 500 = 20%。用 100 除以 400 是常见错误。'),
    },
    {
      q: T('Quỹ đòi lợi suất 50% mỗi năm trong 5 năm. Khoản đầu tư phải tăng mấy lần?', 'A fund wants 50% a year for 5 years. By how much must the investment grow?', '基金要求每年 50% 回报、持续 5 年。投资须增长多少倍？'),
      options: [T('2,5 lần', '2.5 times', '2.5 倍'), T('5 lần', '5 times', '5 倍'), T('Khoảng 7,6 lần', 'About 7.6 times', '约 7.6 倍')],
      correct: 2,
      why: T('1,5 mũ 5 = 7,59. Con số cao vì nó gánh cả những khoản đầu tư mất trắng, không phải vì quỹ tham.', '1.5 to the power of 5 = 7.59. The number is high because it must also cover the bets that go to zero.', '1.5 的 5 次方 = 7.59。这一数字之所以高，是因为它要弥补归零的投资。'),
    },
    {
      q: T('Khi chiết khấu dòng tiền cho startup, phần nào thường chiếm nhiều giá trị nhất?', 'In a startup DCF, where does most of the value usually sit?', '对初创公司做 DCF 时，大部分价值通常来自哪里？'),
      options: [T('Dòng tiền năm đầu', 'First-year cash flow', '第一年现金流'), T('Giá trị sau giai đoạn dự báo', 'The value beyond the forecast period', '预测期之后的终值'), T('Tiền mặt đang có', 'Cash on hand', '现有现金')],
      correct: 1,
      why: T('Những năm đầu thường lỗ, nên gần như toàn bộ giá trị nằm ở tương lai xa, tức phần khó đoán nhất. Hãy xem DCF như công cụ thử giả định.', 'Early years usually lose money, so almost all the value sits in the distant future, the hardest part to predict. Treat the DCF as a tool for testing assumptions.', '前几年通常亏损，因此几乎全部价值都在遥远的未来，也是最难预测的部分。应把 DCF 当作检验假设的工具。'),
    },
  ],
  safe: [
    {
      q: T('SAFE kiểu sau vốn: 1 tỷ, trần 20 tỷ. Trước khi vòng mới rót tiền, khoản này bằng bao nhiêu phần trăm?', 'Post-money SAFE: 1 billion at a 20 billion cap. What share is it before the new round’s money?', '投后 SAFE：10 亿，上限 200 亿。新一轮资金进入前占多少？'),
      options: [T('5%', '5%', '5%'), T('4,8%', '4.8%', '4.8%'), T('20%', '20%', '20%')],
      correct: 0,
      why: T('Với SAFE kiểu sau vốn, tỷ lệ = số tiền / trần = 1 / 20 = 5%, khi trần có hiệu lực. Nhờ vậy hai bên biết trước con số.', 'With a post-money SAFE the share = amount / cap = 1 / 20 = 5% when the cap applies, so both sides know it in advance.', '投后 SAFE 在上限生效时，占比 = 金额 / 上限 = 10 / 200 = 5%，双方可提前知晓。'),
    },
    {
      q: T('Vòng sau định giá thấp hơn trần. Điều khoản nào bảo vệ người góp vốn sớm?', 'The next round is priced below the cap. Which term protects the early investor?', '下一轮估值低于上限。哪项条款保护早期投资者？'),
      options: [T('Trần định giá', 'The cap', '估值上限'), T('Chiết khấu', 'The discount', '折扣'), T('Quỹ nhân viên', 'The employee pool', '期权池')],
      correct: 1,
      why: T('Trần chỉ có lợi khi giá vòng sau cao hơn trần. Khi giá thấp, người góp sớm vẫn mua rẻ hơn nhờ chiết khấu. Thường họ được dùng điều khoản nào có lợi hơn.', 'A cap only helps when the round is priced above it. At a low price the discount still lets early investors buy cheaper. They usually get whichever term is better.', '只有当下一轮价格高于上限时，上限才有用。价格较低时，折扣仍让早期投资者以更低价格买入。通常取更有利的一项。'),
    },
    {
      q: T('Khác biệt chính giữa vay chuyển đổi và SAFE là gì?', 'What is the main difference between a convertible note and a SAFE?', '可转换借款与 SAFE 的主要区别是什么？'),
      options: [T('Vay chuyển đổi là khoản nợ, có lãi và ngày đáo hạn', 'A note is debt, with interest and a maturity date', '可转换借款是债务，有利息和到期日'), T('SAFE luôn rẻ hơn', 'A SAFE is always cheaper', 'SAFE 总是更便宜'), T('Vay chuyển đổi không thành cổ phần được', 'A note cannot become shares', '可转换借款不能转为股份')],
      correct: 0,
      why: T('Nếu tới hạn mà chưa có vòng mới, chủ nợ có quyền đòi tiền. SAFE không có ngày trả nên nhẹ gánh hơn cho người sáng lập.', 'If the note matures before a new round, the lender can ask for the money back. A SAFE has no repayment date, which is easier on founders.', '若到期仍无新一轮融资，债权人可要求还款。SAFE 没有还款日，对创始人压力较小。'),
    },
  ],
  dilution: [
    {
      q: T('Bạn giữ 60%, vòng mới bán 20% công ty. Bạn còn bao nhiêu?', 'You hold 60% and a new round sells 20% of the company. What is left?', '你持股 60%，新一轮出售公司 20%。你还剩多少？'),
      options: [T('40%', '40%', '40%'), T('48%', '48%', '48%'), T('60%', '60%', '60%')],
      correct: 1,
      why: T('Mọi người cũ cùng giảm theo tỷ lệ: 60% × (1 − 20%) = 48%. Pha loãng là phép nhân, không phải phép trừ.', 'Everyone already in shrinks in proportion: 60% × (1 − 20%) = 48%. Dilution multiplies; it does not subtract.', '原有股东按比例缩减：60% × (1 − 20%) = 48%。稀释是乘法，不是减法。'),
    },
    {
      q: T('Mở thêm quỹ cổ phần nhân viên ngay trước vòng gọi vốn thì ai chịu pha loãng?', 'If the employee pool is enlarged just before a round, who is diluted?', '在融资前扩大期权池，谁被稀释？'),
      options: [T('Nhà đầu tư mới', 'The new investor', '新投资者'), T('Mọi người chia đều', 'Everyone equally', '所有人平均承担'), T('Các cổ đông hiện có', 'Existing shareholders', '现有股东')],
      correct: 2,
      why: T('Quỹ mở thêm được tính trong giá trị trước vốn, nên giá mỗi cổ phần giảm và nhà đầu tư mới không bị ảnh hưởng. Hãy thương lượng quy mô quỹ theo kế hoạch tuyển người thật.', 'The larger pool counts inside the pre-money value, so the share price falls and the new investor is untouched. Negotiate the pool from a real hiring plan.', '扩大的期权池计入投前估值，因此每股价格下降，而新投资者不受影响。应按真实招聘计划协商规模。'),
    },
    {
      q: T('Phần trăm của bạn giảm từ 72% xuống 58% nhưng giá trị tăng từ 36 lên 110 tỷ. Vòng này tốt hay xấu?', 'Your stake falls from 72% to 58% while its value rises from 36 to 110 billion. Good or bad round?', '你的持股从 72% 降至 58%，价值却从 360 亿升至 1100 亿。这一轮好还是坏？'),
      options: [T('Tốt về giá trị, đổi lại bớt quyền kiểm soát', 'Good in value, at the cost of some control', '价值上是好事，代价是部分控制权'), T('Xấu vì mất cổ phần', 'Bad, because you lost shares', '坏事，因为失去了股份'), T('Không kết luận được gì', 'Nothing can be said', '无法得出任何结论')],
      correct: 0,
      why: T('Cần nhìn cả hai: giá trị phần của bạn và quyền biểu quyết. Giá trị này còn nằm trên giấy cho tới khi bán được cổ phần.', 'Look at both: the value of your stake and your voting power. That value stays on paper until you can sell.', '两者都要看：持股价值与表决权。在真正出售之前，这一价值只是账面上的。'),
    },
  ],
  exit: [
    {
      q: T('Nhà đầu tư góp 20 tỷ lấy 20%, ưu tiên hoàn vốn 1 lần, không tham dự. Công ty bán 50 tỷ. Họ chọn gì?', 'An investor put in 20 billion for 20% with a 1x non-participating preference. The company sells for 50 billion. What do they choose?', '投资者投入 200 亿占 20%，1 倍非参与优先。公司以 500 亿出售。他们会选什么？'),
      options: [T('Chuyển sang cổ phần thường, nhận 10 tỷ', 'Convert to common and take 10 billion', '转为普通股，拿 100 亿'), T('Giữ ưu tiên, nhận 20 tỷ', 'Keep the preference and take 20 billion', '保留优先权，拿 200 亿'), T('Nhận cả hai, 30 tỷ', 'Take both, 30 billion', '两者都拿，300 亿')],
      correct: 1,
      why: T('20% của 50 là 10 tỷ, ít hơn 20 tỷ được hoàn vốn. Họ chỉ chuyển đổi khi giá bán trên 100 tỷ.', '20% of 50 is 10 billion, less than the 20 billion preference. They convert only above a 100 billion sale.', '500 亿的 20% 是 100 亿，少于 200 亿的优先返还。只有售价超过 1000 亿时才会转换。'),
    },
    {
      q: T('Điều khoản nào khiến người sáng lập mất nhiều nhất khi bán ở mức trung bình?', 'Which term costs founders the most in a mid-sized sale?', '在中等规模的出售中，哪项条款让创始人损失最大？'),
      options: [T('Ưu tiên 1 lần, không tham dự', '1x non-participating', '1 倍非参与'), T('Không có ưu tiên', 'No preference', '无优先权'), T('Ưu tiên 2 lần, tham dự đầy đủ', '2x fully participating', '2 倍完全参与')],
      correct: 2,
      why: T('Nhà đầu tư lấy trước gấp đôi vốn, rồi vẫn được chia phần còn lại theo tỷ lệ. Với công ty bán rất đắt thì khác biệt nhỏ dần.', 'Investors first take twice their money, then still share the rest pro rata. The gap fades for very large sales.', '投资者先拿回两倍本金，再按比例分享剩余部分。售价极高时差距逐渐缩小。'),
    },
    {
      q: T('Vì sao định giá cao kèm điều khoản nặng có thể tệ hơn định giá thấp với điều khoản nhẹ?', 'Why can a high valuation with harsh terms be worse than a low one with clean terms?', '为什么高估值加苛刻条款可能比低估值加宽松条款更差？'),
      options: [T('Vì thuế cao hơn', 'Because taxes are higher', '因为税更高'), T('Vì tiền ưu tiên được lấy trước, định giá chỉ quyết định phần chia sau', 'Because preferences are paid first; valuation only sets how the rest is shared', '因为优先金额先被取走，估值只决定剩余如何分配'), T('Vì nhà đầu tư rút vốn sớm', 'Because investors leave early', '因为投资者提前退出')],
      correct: 1,
      why: T('Con số định giá dễ khoe, còn điều khoản quyết định tiền thật khi công ty bán với giá không như mơ.', 'A headline valuation is easy to boast about; the terms decide the real money when the sale is not a dream one.', '估值数字好看，但当售价不如预期时，真正决定到手金额的是条款。'),
    },
  ],
  fund: [
    {
      q: T('Theo dữ liệu Correlation Ventures, khoảng bao nhiêu phần trăm khoản đầu tư không thu lại đủ vốn?', 'In the Correlation Ventures data, roughly what share of financings failed to return the money invested?', '根据 Correlation Ventures 数据，约多少比例的投资未能收回本金？'),
      options: [T('20%', '20%', '20%'), T('40%', '40%', '40%'), T('65%', '65%', '65%')],
      correct: 2,
      why: T('Trên hơn 21.000 khoản từ 2004 đến 2013, 65% trả lại ít hơn vốn, chỉ 4% đạt từ 10 lần trở lên.', 'Across more than 21,000 financings from 2004 to 2013, 65% returned less than cost and only 4% reached 10 times or more.', '在 2004 至 2013 年的 21,000 多笔融资中，65% 回报低于本金，仅 4% 达到 10 倍及以上。'),
    },
    {
      q: T('Công ty bạn có thể đều đặn lãi 5 tỷ mỗi năm nhưng khó lớn hơn. Nguồn vốn nào hợp?', 'Your company can earn a steady 5 billion a year but will not grow much. Which funding fits?', '你的公司每年可稳定盈利 50 亿，但难以做大。哪种资金合适？'),
      options: [T('Vay ngân hàng, vốn tự có, nhà đầu tư chia lợi nhuận', 'Bank loans, own money, profit-sharing investors', '银行贷款、自有资金、分红型投资者'), T('Quỹ đầu tư mạo hiểm', 'A venture fund', '风险投资基金'), T('Phát hành token', 'Issuing a token', '发行代币')],
      correct: 0,
      why: T('Quỹ mạo hiểm sống nhờ vài công ty tăng rất lớn, nên một doanh nghiệp tốt mà nhỏ không hợp với mô hình của họ. Bị quỹ từ chối không có nghĩa là kinh doanh tệ.', 'Venture funds live off a few huge winners, so a good but small business does not suit them. A rejection does not mean a bad business.', '风投基金依靠少数大赢家，因此优秀但规模小的企业并不适合。被拒绝不代表生意不好。'),
    },
    {
      q: T('Vì sao quỹ rót vào 30 công ty thay vì 5?', 'Why back 30 companies rather than 5?', '为什么投 30 家而不是 5 家？'),
      options: [T('Để tăng cơ hội có mặt trong công ty thắng lớn', 'To raise the odds of owning a big winner', '提高投中大赢家的概率'), T('Để giảm phí quản lý', 'To cut management fees', '降低管理费'), T('Vì luật buộc', 'The law requires it', '法律要求')],
      correct: 0,
      why: T('Công ty thắng lớn rất hiếm. Rót nhiều nơi làm giảm khả năng quỹ lỗ, nhưng cũng làm giảm khả năng thắng vượt trội.', 'Big winners are rare. Spreading bets lowers the chance of a losing fund, and also the chance of a spectacular one.', '大赢家十分罕见。分散投资降低基金亏损概率，但也降低获得超高回报的概率。'),
    },
  ],
  ceo: [
    {
      q: T('Sản phẩm còn yếu mà đổ tiền quảng bá thì điều gì xảy ra?', 'What happens if you pour money into marketing while the product is weak?', '产品尚弱时大举营销会怎样？'),
      options: [T('Khách ở lại lâu hơn', 'Customers stay longer', '客户留存更久'), T('Tốn nhiều tiền cho mỗi khách rồi khách rời đi nhanh', 'Each customer costs a lot and leaves quickly', '每位客户成本高且很快流失'), T('Nhà đầu tư trả giá cao hơn', 'Investors pay more', '投资者出价更高')],
      correct: 1,
      why: T('Trong trò chơi cũng như ngoài đời, chất lượng sản phẩm vừa giảm chi phí có khách vừa giảm tỷ lệ rời bỏ.', 'In the game as in life, product quality lowers both the cost of winning customers and the rate at which they leave.', '游戏与现实一样，产品质量既降低获客成本，也降低流失率。'),
    },
    {
      q: T('Khi nào gọi vốn được giá tốt nhất?', 'When do you raise at the best price?', '何时融资价格最好？'),
      options: [T('Khi sắp hết tiền', 'When cash is nearly gone', '资金快耗尽时'), T('Khi thị trường ảm đạm', 'When the market is gloomy', '市场低迷时'), T('Khi đang tăng trưởng và còn nhiều tháng tiền', 'When growing with plenty of runway', '在增长且资金充裕时')],
      correct: 2,
      why: T('Nhà đầu tư trả theo tốc độ tăng trưởng và ép giá khi biết bạn không còn lựa chọn khác.', 'Investors pay for growth and squeeze the price when they know you have no alternative.', '投资者为增长付费，并在知道你别无选择时压价。'),
    },
    {
      q: T('Không gọi vốn thì được gì và mất gì?', 'What do you gain and lose by never raising?', '不融资有何得失？'),
      options: [T('Giữ trọn quyền, nhưng lớn chậm và dễ đuối trước đối thủ', 'You keep control but grow slowly and may lose to rivals', '保留控制权，但增长慢、易落后于对手'), T('Chỉ có lợi', 'Only gains', '只有好处'), T('Chỉ có hại', 'Only losses', '只有坏处')],
      correct: 0,
      why: T('Nếu công ty tự có lãi thì đây là lựa chọn hợp lý. Trong trò chơi, cần đưa công ty tới mức tự nuôi trước khi 4 tỷ cạn.', 'It is a sound choice if the company pays its own way. In the game you must get there before the 4 billion runs out.', '如果公司能自给自足，这是合理选择。游戏中须在 40 亿耗尽前达到这一点。'),
    },
  ],
};

export const SU_DISCLAIMER = T(
  'Công cụ học tập, không phải tư vấn đầu tư, thuế hay pháp lý. Các mô hình đã được đơn giản hóa. Trước khi ký thỏa thuận góp vốn, hãy nhờ luật sư đọc hợp đồng thật.',
  'A learning tool, not investment, tax or legal advice. The models are simplified. Have a lawyer read the actual contract before you sign any funding agreement.',
  '本工具仅供学习，不构成投资、税务或法律建议。模型均经简化。签署任何融资协议前，请律师审阅实际合同。',
);

export const SU_FAQ: { q: Tri; a: Tri }[] = [
  {
    q: T('Phòng thí nghiệm này hợp với môn học nào?', 'Which courses does this lab suit?', '本实验室适合哪些课程？'),
    a: T(
      'Khởi nghiệp, tài chính doanh nghiệp, quản trị dự án và đồ án kinh doanh số. Sinh viên có thể nhập số liệu của dự án mình, tải bảng dòng tiền và bảng cổ phần dạng CSV để đưa vào báo cáo.',
      'Entrepreneurship, corporate finance, project management and digital business projects. Students can enter their own project numbers and download the cash plan and cap table as CSV for their reports.',
      '适合创业、公司金融、项目管理与数字商业课题。学生可输入自己项目的数据，并下载 CSV 格式的现金流表与股权表用于报告。',
    ),
  },
  {
    q: T('SAFE có dùng được ở Việt Nam không?', 'Can SAFEs be used in Vietnam?', 'SAFE 能在越南使用吗？'),
    a: T(
      'SAFE là mẫu hợp đồng của Mỹ. Từ 15/9/2025, Nghị định 210/2025/NĐ-CP công nhận công cụ đầu tư có thể chuyển đổi và quyền mua cổ phần giữa quỹ đầu tư khởi nghiệp sáng tạo với doanh nghiệp nhỏ và vừa khởi nghiệp sáng tạo. Với nhà đầu tư khác, nên hỏi luật sư để chọn dạng hợp đồng phù hợp.',
      'The SAFE is a US contract form. Since 15 September 2025, Decree 210/2025 has recognised convertible investment instruments and share purchase rights between startup investment funds and innovative small and medium startups. With other investors, ask a lawyer which contract form fits.',
      'SAFE 是美国的合同范本。自 2025 年 9 月 15 日起，第 210/2025 号法令认可创业投资基金与中小型创新初创企业之间的可转换投资工具及购股权。面对其他投资者时，应咨询律师选择合适的合同形式。',
    ),
  },
  {
    q: T('Startup ở Việt Nam được ưu đãi thuế gì?', 'What tax incentives do Vietnamese startups get?', '越南初创企业享有哪些税收优惠？'),
    a: T(
      'Theo báo chí dẫn Nghị định 20/2026/NĐ-CP, doanh nghiệp khởi nghiệp sáng tạo được miễn thuế thu nhập doanh nghiệp 2 năm và giảm 50% trong 4 năm tiếp theo. Cá nhân chuyển nhượng vốn góp vào doanh nghiệp này được miễn thuế thu nhập cá nhân, trừ cổ phiếu công ty đại chúng hoặc niêm yết. Cần đáp ứng điều kiện là doanh nghiệp khởi nghiệp sáng tạo.',
      'According to press reports on Decree 20/2026, innovative startups are exempt from corporate income tax for 2 years and get 50% off for the next 4. Individuals who transfer capital in such companies are exempt from personal income tax, except for shares of public or listed companies. The company must qualify as an innovative startup.',
      '据媒体对第 20/2026 号法令的报道，创新初创企业可免征企业所得税 2 年，随后 4 年减半。个人转让此类企业的出资可免个人所得税，但公众公司或上市公司股票除外。企业须符合创新初创企业的认定条件。',
    ),
  },
  {
    q: T('Số liệu lấy từ đâu?', 'Where do the numbers come from?', '数据来自哪里？'),
    a: T(
      'Vốn mạo hiểm Việt Nam theo báo cáo của NIC, VPCA và BCG năm 2026. Mức pha loãng theo Carta và chỉ phản ánh thị trường Mỹ. Tỷ lệ thắng thua của khoản đầu tư theo Correlation Ventures giai đoạn 2004–2013. Các số mặc định trong bài là ví dụ để bạn thay bằng số của mình.',
      'Vietnamese venture figures come from the 2026 report by NIC, VPCA and BCG. Dilution medians come from Carta and describe the US market only. Win and loss rates come from Correlation Ventures for 2004–2013. The default inputs are examples for you to replace.',
      '越南风投数据来自 NIC、VPCA 与 BCG 的 2026 年报告。稀释中位数来自 Carta，仅反映美国市场。投资胜负比例来自 Correlation Ventures 2004–2013 年数据。课程中的默认数值为示例，可替换成你自己的数据。',
    ),
  },
  {
    q: T('Số tôi nhập có bị gửi đi đâu không?', 'Is what I type sent anywhere?', '我输入的数据会被发送出去吗？'),
    a: T(
      'Không. Số liệu dự án, tiến độ và ván chơi chỉ lưu trên trình duyệt của bạn. Khi bạn tự bấm nút hỏi AI, các con số trên màn hình mới được gửi tới AI bằng khóa cá nhân của bạn.',
      'No. Project numbers, progress and games stay in your browser. Only when you press the AI button are the on-screen numbers sent to an AI with your own key.',
      '不会。项目数据、进度与游戏仅保存在你的浏览器中。只有当你点击 AI 按钮时，屏幕上的数字才会用你自己的密钥发送给 AI。',
    ),
  },
];
