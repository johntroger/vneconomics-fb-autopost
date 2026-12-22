/**
 * Nội dung tĩnh của Phòng Thí nghiệm Tokenomics (/mo-phong/tokenomics/): 8 bài, câu đố, FAQ.
 * Bản cho bot (api/core/tokenomics_ssr.php) sinh từ file này: sửa chữ xong chạy `npm run sync:tokenomics-ssr`
 * (tests/tokenomics_lab.test.mjs bắt lệch).
 */
import { T, type Tri } from './tkData.ts';

export type TkModuleId = 'allocation' | 'vesting' | 'fdv' | 'emission' | 'pressure' | 'value' | 'faucet' | 'game';

export interface TkModuleMeta {
  id: TkModuleId;
  slug: string;
  minutes: number;
  title: Tri;
  summary: Tri;
}

export const TK_BASE = '/mo-phong/tokenomics/';

export const TK_NAME = T('Phòng Thí nghiệm Tokenomics', 'Tokenomics Lab', '代币经济学实验室');

export const TK_SEO_TITLE = T(
  'Mô phỏng Tokenomics: phân bổ, lịch mở khóa, FDV, lạm phát, áp lực bán | VNEconomics',
  'Tokenomics Simulator: allocation, unlock schedules, FDV, inflation, sell pressure | VNEconomics',
  '代币经济学模拟：分配、解锁时间表、FDV、通胀与抛压 | VNEconomics',
);

export const TK_SEO_DESC = T(
  '8 bài mô phỏng miễn phí về kinh tế token: phân bổ và giá từng vòng, lịch mở khóa, vốn hóa so với FDV, lạm phát và lãi stake thực, áp lực bán, mua lại và đốt, nền kinh tế game, trò chơi 12 quý. Có số liệu thật của ARB, APT, HYPE, UNI, SLP.',
  '8 free token-economy simulations: allocation and round prices, unlock schedules, market cap versus FDV, inflation and real staking yield, sell pressure, buybacks and burns, game economies and a 12-quarter game. With real figures from ARB, APT, HYPE, UNI and SLP.',
  '8 个免费的代币经济模拟：分配与各轮价格、解锁时间表、市值与 FDV、通胀与真实质押收益、抛压、回购与销毁、游戏经济，以及 12 个季度的经营游戏。包含 ARB、APT、HYPE、UNI、SLP 的真实数据。',
);

export const TK_DISCLAIMER = T(
  'Token trong các bài là ví dụ và mô hình giá đã giản lược, dùng để hiểu cơ chế chứ không dự báo giá. Đây là nội dung giáo dục, không phải lời khuyên đầu tư hay tư vấn phát hành token.',
  'The tokens in these lessons are examples and the price models are simplified: they explain mechanisms, not future prices. This is educational content, not investment advice or guidance on issuing a token.',
  '课程中的代币为示例，价格模型经过简化，用于理解机制而非预测价格。本内容仅供教育，不构成投资建议或发币指导。',
);

export const TK_MODULES: TkModuleMeta[] = [
  {
    id: 'allocation',
    slug: 'phan-bo-token',
    minutes: 8,
    title: T('Phân bổ token: ai cầm bao nhiêu, mua giá nào?', 'Allocation: who holds how much, and at what price?', '代币分配：谁持有多少，以什么价格买入？'),
    summary: T(
      'Chia 1 tỷ token cho đội ngũ, nhà đầu tư, cộng đồng và ngân khố, rồi đặt giá cho từng vòng. Xem giá rơi bao nhiêu thì người mua sớm vẫn còn lời, và so với ARB, APT, HYPE.',
      'Split a billion tokens between team, investors, community and treasury, then price each round. See how far the price can fall while early buyers still profit, and compare with ARB, APT and HYPE.',
      '把 10 亿枚代币分给团队、投资者、社区与国库，并为每轮定价。看价格跌多少早期买家仍能盈利，并与 ARB、APT、HYPE 对比。',
    ),
  },
  {
    id: 'vesting',
    slug: 'lich-mo-khoa',
    minutes: 9,
    title: T('Lịch mở khóa: khi nào token ùa ra thị trường?', 'Unlock schedules: when do tokens hit the market?', '解锁时间表：代币何时涌入市场？'),
    summary: T(
      'Đặt tỷ lệ mở lúc phát hành, thời gian khóa và thời gian mở dần cho từng nhóm. Tìm tháng nguy hiểm nhất và dựng lại đợt mở khóa 1,11 tỷ ARB tháng 3/2024.',
      'Set the launch unlock, lock-up and vesting period for each group. Find the most dangerous month and rebuild the March 2024 unlock of 1.11 billion ARB.',
      '为每个群体设定上线解锁比例、锁定期与线性释放期。找出最危险的月份，并重现 2024 年 3 月 11.1 亿枚 ARB 的解锁。',
    ),
  },
  {
    id: 'fdv',
    slug: 'von-hoa-va-fdv',
    minutes: 8,
    title: T('Vốn hóa và FDV: token này đắt hay rẻ?', 'Market cap versus FDV: is this token cheap?', '市值与 FDV：这个代币贵不贵？'),
    summary: T(
      'Lượng lưu hành thấp làm vốn hóa trông nhỏ. Tính số tiền mới phải đổ vào để giữ giá khi token mở khóa dần, và so hai token cùng FDV nhưng khác lượng lưu hành.',
      'A low float makes the market cap look small. Work out how much new money is needed to hold the price as tokens unlock, and compare two tokens with the same FDV but different floats.',
      '低流通量让市值看起来很小。计算随着解锁需要多少新资金才能稳住价格，并比较两个 FDV 相同但流通量不同的代币。',
    ),
  },
  {
    id: 'emission',
    slug: 'lam-phat-va-lai-stake-thuc',
    minutes: 8,
    title: T('Lạm phát token: lãi stake 12% có thật là lời?', 'Token inflation: is a 12% staking yield real?', '代币通胀：12% 的质押收益是真的吗？'),
    summary: T(
      'Chọn kiểu phát hành thêm, tỷ lệ stake và lượng đốt trong 10 năm. Tách lãi danh nghĩa khỏi lãi thực, và xem người không stake bị pha loãng bao nhiêu.',
      'Choose an emission model, staking ratio and burn over 10 years. Separate nominal from real yield, and see how much non-stakers are diluted.',
      '选择 10 年内的增发模型、质押率与销毁量。区分名义收益与真实收益，看未质押者被稀释多少。',
    ),
  },
  {
    id: 'pressure',
    slug: 'ap-luc-ban',
    minutes: 8,
    title: T('Áp lực bán: một đợt mở khóa đẩy giá xuống bao nhiêu?', 'Sell pressure: how far can one unlock push the price?', '抛压：一次解锁会把价格压低多少？'),
    summary: T(
      'So lượng bán với khối lượng giao dịch mỗi ngày, rồi thử bán hết một ngày, bán rải 30 ngày hoặc phòng hộ trước. Đối chiếu với nghiên cứu hơn 16.000 đợt mở khóa.',
      'Compare the amount sold with daily trading volume, then try selling in one day, over 30 days or hedging ahead. Check it against a study of more than 16,000 unlocks.',
      '把卖出量与日成交量对比，再试一天卖完、30 天分批卖出或提前对冲。并与一项超过 16,000 次解锁的研究对照。',
    ),
  },
  {
    id: 'value',
    slug: 'mua-lai-va-dot-token',
    minutes: 8,
    title: T('Mua lại và đốt: khi nào thật sự có ích?', 'Buybacks and burns: when do they really help?', '回购与销毁：何时才真正有用？'),
    summary: T(
      'Đặt doanh thu phí cạnh lượng token mới mở khóa để biết mua lại có đủ bù không. So đốt, chia cho người stake và giữ trong ngân khố, qua số liệu HYPE và UNI.',
      'Put fee revenue next to newly unlocked tokens to see whether buybacks keep up. Compare burning, paying stakers and holding in the treasury, using HYPE and UNI figures.',
      '把手续费收入与新解锁代币放在一起，看回购能否抵消抛压。结合 HYPE 与 UNI 数据，比较销毁、分给质押者与留在国库三种做法。',
    ),
  },
  {
    id: 'faucet',
    slug: 'kinh-te-token-game',
    minutes: 9,
    title: T('Token trong game: vì sao chơi để kiếm tiền dễ sụp?', 'Game tokens: why does play-to-earn collapse?', '游戏代币：为什么“边玩边赚”容易崩盘？'),
    summary: T(
      'Điều khiển vòi phát thưởng và cống tiêu token của một game. Xem người chơi mới giữ giá thế nào, chuyện gì xảy ra khi hết người mới, và bài học từ SLP của Axie Infinity.',
      'Control the reward faucet and the token sinks of a game. See how new players hold the price up, what happens when they run out, and what Axie Infinity’s SLP teaches.',
      '控制游戏的奖励水龙头与代币消耗口。看新玩家如何撑住价格、新玩家枯竭后会怎样，以及 Axie Infinity 的 SLP 带来的教训。',
    ),
  },
  {
    id: 'game',
    slug: 'tro-choi-12-quy',
    minutes: 12,
    title: T('Trò chơi 12 quý: vận hành nền kinh tế token của bạn', 'The 12-quarter game: run your own token economy', '12 季度游戏：运营你自己的代币经济'),
    summary: T(
      'Đưa bản thiết kế của bạn ra thị trường 3 năm. Mỗi quý chọn mức thưởng, tiền làm sản phẩm, mua lại và bán ngân khố, trong thị trường êm, bùng nổ hoặc mùa đông crypto.',
      'Take your design to market for three years. Each quarter, choose rewards, product spending, buybacks and treasury sales in a steady market, a boom or a crypto winter.',
      '把你的设计投入市场三年。每季度决定奖励、产品投入、回购与国库出售，面对平稳、暴涨或加密寒冬三种行情。',
    ),
  },
];

export const moduleBySlug = (slug?: string): TkModuleMeta | undefined => TK_MODULES.find((m) => m.slug === slug);
export const moduleIndex = (id: TkModuleId): number => TK_MODULES.findIndex((m) => m.id === id);

export interface TriQuizItem { q: Tri; options: Tri[]; correct: number; why: Tri }

export const TK_QUIZZES: Record<TkModuleId, TriQuizItem[]> = {
  allocation: [
    {
      q: T('Vòng hạt giống mua giá 0,01 USD, token lên sàn giá 0,10 USD. Giá phải rơi bao nhiêu thì họ mới hòa vốn?', 'Seed buyers paid $0.01 and the token lists at $0.10. How far must the price fall before they only break even?', '种子轮以 0.01 美元买入，上市价 0.10 美元。价格要跌多少他们才刚好保本？'),
      options: [T('50%', '50%', '50%'), T('90%', '90%', '90%'), T('100%', '100%', '100%')],
      correct: 1,
      why: T('1 − 0,01 ÷ 0,10 = 90%. Người mua đại chúng đã lỗ nặng từ lâu trước khi nhóm này hết lời.', '1 − 0.01 ÷ 0.10 = 90%. Public buyers are deep in the red long before this group stops profiting.', '1 − 0.01 ÷ 0.10 = 90%。在这批人停止盈利之前，公开买家早已深度亏损。'),
    },
    {
      q: T('“Cộng đồng 40%” trong bản giới thiệu cho biết điều gì chắc chắn?', 'What does “40% community” in a pitch deck tell you for sure?', '宣传材料里写“社区占 40%”，能确定说明什么？'),
      options: [T('Người dùng đang nắm 40% token', 'Users already hold 40% of tokens', '用户已持有 40% 的代币'), T('Chưa đủ thông tin: phải biết ai quyết định phát và phát khi nào', 'Not enough: you need to know who decides the release, and when', '信息不足：还要知道由谁决定、何时发放'), T('Token chắc chắn phi tập trung', 'The token is certainly decentralised', '代币一定是去中心化的')],
      correct: 1,
      why: T('Phần cộng đồng thường nằm trong ví do quỹ hoặc đội ngũ quản lý cho tới khi được phát ra.', 'The community share usually sits in wallets run by a foundation or the team until it is distributed.', '社区份额在发放之前，通常由基金会或团队管理的钱包持有。'),
    },
    {
      q: T('Trong ba token thật ở bài này, token nào không dành phần nào cho quỹ đầu tư?', 'Of the three real tokens in this lesson, which gave nothing to venture investors?', '本课三个真实代币中，哪个没有分给风险投资者？'),
      options: [T('ARB', 'ARB', 'ARB'), T('APT', 'APT', 'APT'), T('HYPE', 'HYPE', 'HYPE')],
      correct: 2,
      why: T('HYPE không gọi vốn từ quỹ, nhưng vẫn dành 23,8% cho đội ngũ phát triển.', 'HYPE raised no venture money, though 23.8% still goes to core contributors.', 'HYPE 没有向风投融资，但仍有 23.8% 分给核心贡献者。'),
    },
  ],
  vesting: [
    {
      q: T('Khóa 12 tháng, mở dần trong 48 tháng tính từ đầu, có tích lũy. Tháng 12 mở bao nhiêu?', 'A 12-month cliff within a 48-month schedule that accrues from day one. How much unlocks in month 12?', '总期 48 个月、含 12 个月锁定期，且从第一天起累计。第 12 个月解锁多少？'),
      options: [T('Khoảng 2%', 'About 2%', '约 2%'), T('25%', '25%', '25%'), T('100%', '100%', '100%')],
      correct: 1,
      why: T('12 ÷ 48 = 25% dồn ra trong một ngày, sau đó mỗi tháng thêm khoảng 2,1%.', '12 ÷ 48 = 25% arrives in a single day, then about 2.1% a month.', '12 ÷ 48 = 25% 在一天内释放，之后每月约 2.1%。'),
    },
    {
      q: T('Con số nào cho thấy rõ nhất sức nặng của một đợt mở khóa?', 'Which number best shows how heavy an unlock is?', '哪个数字最能体现一次解锁的分量？'),
      options: [T('% so với tổng cung', '% of total supply', '占总供应量的百分比'), T('% so với lượng đang lưu hành và khối lượng giao dịch', '% of circulating supply, and of trading volume', '占流通量及成交量的百分比'), T('Số lượng token', 'The number of tokens', '代币数量')],
      correct: 1,
      why: T('1,11 tỷ ARB chỉ là 11% tổng cung nhưng bằng 87% lượng lưu hành trước đó.', '1.11 billion ARB was only 11% of total supply but 87% of what was circulating.', '11.1 亿枚 ARB 只占总供应量的 11%，却相当于此前流通量的 87%。'),
    },
    {
      q: T('Vì sao đội ngũ nên bị khóa token lâu?', 'Why should the team’s tokens be locked for a long time?', '为什么团队代币应该长期锁定？'),
      options: [T('Để họ chỉ hưởng lợi khi dự án còn sống nhiều năm', 'So they gain only if the project survives for years', '让他们只有在项目长期存续时才能获益'), T('Để giá không bao giờ giảm', 'So the price never falls', '让价格永不下跌'), T('Để tổng cung nhỏ lại', 'To reduce total supply', '为了减少总供应量')],
      correct: 0,
      why: T('Khóa lâu gắn lợi ích của người làm với kết quả dài hạn. Nó không ngăn được giá giảm.', 'A long lock ties builders to the long-term result. It does not stop prices from falling.', '长期锁定使建设者的利益与长期结果绑定，但不能阻止价格下跌。'),
    },
  ],
  fdv: [
    {
      q: T('Giá 1 USD, lưu hành 50 triệu trên tổng 1 tỷ token. FDV gấp mấy lần vốn hóa?', 'Price $1, 50 million circulating out of 1 billion. FDV is how many times market cap?', '价格 1 美元，流通 5000 万枚，总量 10 亿枚。FDV 是市值的几倍？'),
      options: [T('2 lần', '2 times', '2 倍'), T('20 lần', '20 times', '20 倍'), T('50 lần', '50 times', '50 倍')],
      correct: 1,
      why: T('Vốn hóa 50 triệu, FDV 1 tỷ. 95% token còn chưa ra thị trường.', 'Market cap is $50 million and FDV $1 billion. 95% of tokens have yet to reach the market.', '市值 5000 万美元，FDV 为 10 亿美元。还有 95% 的代币未进入市场。'),
    },
    {
      q: T('Lượng lưu hành tăng gấp đôi, vốn hóa không đổi. Giá thế nào?', 'Circulating supply doubles while market cap stays the same. What happens to the price?', '流通量翻倍而市值不变，价格会怎样？'),
      options: [T('Giảm một nửa', 'It halves', '减半'), T('Không đổi', 'It does not change', '不变'), T('Tăng gấp đôi', 'It doubles', '翻倍')],
      correct: 0,
      why: T('Giá = vốn hóa ÷ lượng lưu hành. Muốn giữ giá, thị trường phải bơm thêm đúng một lần vốn hóa.', 'Price = market cap ÷ circulating supply. To hold the price, market cap itself would have to double.', '价格 = 市值 ÷ 流通量。要稳住价格，市值本身必须翻倍。'),
    },
    {
      q: T('Trong 118 token ra mắt năm 2025 mà Memento Research theo dõi, nhóm FDV trên 1 tỷ USD ra sao?', 'Of the 118 launches of 2025 tracked by Memento Research, how did those above $1 billion FDV do?', '在 Memento Research 追踪的 2025 年 118 个新币中，FDV 超过 10 亿美元的表现如何？'),
      options: [T('Phần lớn có lời', 'Most were in profit', '大多盈利'), T('Không token nào còn trên giá ra mắt', 'None traded above their launch valuation', '没有一个高于发行估值'), T('Hòa vốn', 'They broke even', '持平')],
      correct: 1,
      why: T('28 token nhóm này đều dưới định giá ban đầu, trung vị giảm khoảng 81% vào cuối tháng 12/2025.', 'All 28 were below their launch valuation, with a median fall of about 81% by late December 2025.', '该组 28 个代币全部低于发行估值，截至 2025 年 12 月底中位跌幅约 81%。'),
    },
  ],
  emission: [
    {
      q: T('Lãi stake 12%, tổng cung tăng 9% mỗi năm. Lãi thực khoảng bao nhiêu?', 'Staking pays 12% while supply grows 9% a year. What is the real yield, roughly?', '质押收益 12%，供应量每年增长 9%。真实收益大约是多少？'),
      options: [T('12%', '12%', '12%'), T('Gần 3%', 'Nearly 3%', '接近 3%'), T('21%', '21%', '21%')],
      correct: 1,
      why: T('1,12 ÷ 1,09 − 1 = 2,75%. Phần còn lại chỉ bù cho việc token của bạn bị pha loãng.', '1.12 ÷ 1.09 − 1 = 2.75%. The rest only makes up for dilution.', '1.12 ÷ 1.09 − 1 = 2.75%。其余部分只是弥补稀释。'),
    },
    {
      q: T('Nếu 100% token đều stake và chỉ có phát hành thêm, ai giàu lên?', 'If every token is staked and rewards come only from new issuance, who gets richer?', '如果全部代币都质押，且奖励只来自增发，谁会变富？'),
      options: [T('Tất cả', 'Everyone', '所有人'), T('Không ai: phần của mỗi người giữ nguyên', 'Nobody: every share stays the same', '没有人：每人的份额不变'), T('Người stake lâu nhất', 'The longest staker', '质押最久的人')],
      correct: 1,
      why: T('Ai cũng có thêm token với cùng tỷ lệ nên phần của mỗi người không đổi.', 'Everyone receives tokens at the same rate, so every share stays constant.', '每个人以相同比例获得代币，份额保持不变。'),
    },
    {
      q: T('Thưởng phát hành thêm có ích khi nào?', 'When is new issuance worthwhile?', '增发奖励在什么情况下值得？'),
      options: [T('Khi nó mua được bảo mật hoặc người dùng ở lại', 'When it buys security or users who stay', '当它换来安全性或能留下的用户时'), T('Khi APR càng cao càng tốt', 'Whenever the APR is high', 'APR 越高越好'), T('Không bao giờ', 'Never', '从不')],
      correct: 0,
      why: T('Phát hành thêm là một khoản chi do mọi người giữ token cùng trả. Nó đáng khi đổi được giá trị lâu dài.', 'Issuance is a cost shared by all holders. It pays off when it buys something lasting.', '增发是由所有持有者共同承担的成本，只有换来长久价值时才值得。'),
    },
  ],
  pressure: [
    {
      q: T('Theo mô hình căn bậc hai, bán trong một ngày lượng gấp 4 thì tác động tạm thời lên giá gấp mấy?', 'In the square-root model, selling 4 times as much in a day has how many times the temporary impact?', '按平方根模型，一天内卖出量变为 4 倍，暂时性价格冲击变为几倍？'),
      options: [T('2 lần', '2 times', '2 倍'), T('4 lần', '4 times', '4 倍'), T('16 lần', '16 times', '16 倍')],
      correct: 0,
      why: T('√4 = 2. Tác động tăng chậm hơn khối lượng nhưng vẫn tính trên toàn bộ lượng bán.', '√4 = 2. Impact grows more slowly than size, but it applies to everything you sell.', '√4 = 2。冲击增长慢于数量，但作用于全部卖出量。'),
    },
    {
      q: T('Vì sao giá thường yếu đi trước ngày mở khóa?', 'Why do prices often weaken before the unlock date?', '为什么价格常在解锁日之前就走弱？'),
      options: [T('Vì token đã được mở sớm', 'Tokens were released early', '代币提前释放'), T('Vì lịch là công khai, người ta bán hoặc phòng hộ trước', 'The schedule is public, so people sell or hedge ahead', '时间表公开，人们提前卖出或对冲'), T('Vì sàn ngừng giao dịch', 'Exchanges halt trading', '交易所暂停交易')],
      correct: 1,
      why: T('Keyrock ghi nhận tác động thường bắt đầu khoảng 30 ngày trước đợt mở khóa.', 'Keyrock finds the effect often starts around 30 days before the unlock.', 'Keyrock 发现影响往往在解锁前约 30 天开始。'),
    },
    {
      q: T('Nghiên cứu nói 90% đợt mở khóa gây áp lực giảm giá. Hiểu thế nào cho đúng?', 'A study says 90% of unlocks create negative price pressure. How should you read that?', '研究称 90% 的解锁带来价格下行压力。应如何理解？'),
      options: [T('Cứ bán khống trước mở khóa là có lời', 'Shorting before every unlock makes money', '每次解锁前做空都能赚钱'), T('Đó là xu hướng quan sát được, không phải bảo đảm cho từng token', 'It is an observed tendency, not a guarantee for each token', '这是观察到的倾向，并非对每个代币的保证'), T('Mở khóa là nguyên nhân duy nhất làm giá giảm', 'Unlocks are the only cause of falling prices', '解锁是价格下跌的唯一原因')],
      correct: 1,
      why: T('Nghiên cứu do một nhà tạo lập thị trường công bố, chỉ có 40 token và không nêu kiểm định thống kê.', 'It was published by a market maker, covers 40 tokens and reports no statistical test.', '该研究由一家做市商发布，仅涵盖 40 个代币，且未给出统计检验。'),
    },
  ],
  value: [
    {
      q: T('Giao thức mua lại 2 triệu USD mỗi tháng, token mới bị bán 5 triệu USD mỗi tháng. Kết quả?', 'A protocol buys back $2 million a month while $5 million of new tokens are sold. What is the result?', '协议每月回购 200 万美元，而每月有 500 万美元的新代币被卖出。结果如何？'),
      options: [T('Áp lực bán biến mất', 'The selling pressure is gone', '抛压消失'), T('Mua lại chỉ bù được 40% áp lực bán', 'Buybacks cover only 40% of the selling', '回购只抵消 40% 的抛压'), T('Giá chắc chắn tăng', 'The price must rise', '价格必涨')],
      correct: 1,
      why: T('2 ÷ 5 = 40%. Tin mua lại nghe hay, nhưng phải đặt cạnh lượng token mới.', '2 ÷ 5 = 40%. A buyback headline means little until you set it beside new supply.', '2 ÷ 5 = 40%。回购消息听起来不错，但必须与新增供应对比。'),
    },
    {
      q: T('Đốt token đang nằm yên trong ngân khố thì lượng lưu hành hôm nay thế nào?', 'If a project burns tokens that were sitting in its treasury, what happens to today’s circulating supply?', '销毁一直躺在国库中的代币，当前流通量会怎样？'),
      options: [T('Không đổi', 'It does not change', '不变'), T('Giảm đúng bằng số đốt', 'It falls by the amount burned', '减少相同数量'), T('Tăng', 'It rises', '增加')],
      correct: 0,
      why: T('Số token đó chưa ra thị trường. Đốt chúng làm giảm FDV và rủi ro pha loãng về sau, không rút bớt hàng đang mua bán.', 'Those tokens were not trading. The burn lowers FDV and future dilution, not the supply on the market.', '这些代币并未流通。销毁降低 FDV 与未来稀释风险，但不减少市场上的供应。'),
    },
    {
      q: T('Cùng một khoản tiền, mua lại rồi đốt hay chia cho người giữ thì lợi hơn, nếu bỏ qua thuế và phí?', 'Ignoring tax and fees, which is worth more to holders: buyback and burn, or the same cash paid out?', '不计税费，同样一笔钱，回购销毁与直接分给持有者，哪个更有利？'),
      options: [T('Đốt luôn hơn', 'Burning always wins', '销毁总是更好'), T('Chia luôn hơn', 'Paying out always wins', '分红总是更好'), T('Về giá trị thì tương đương', 'They are worth the same', '价值上等同')],
      correct: 2,
      why: T('Một bên tăng phần sở hữu, một bên trả tiền mặt. Khác nhau ở thuế, luật và việc ai được nhận.', 'One raises your share, the other pays cash. They differ in tax, law and who receives them.', '一个提高持有份额，一个支付现金。差别在于税务、法律以及谁能得到。'),
    },
  ],
  faucet: [
    {
      q: T('Khi người chơi mới ngừng tăng, vì sao giá token thưởng rơi nhanh?', 'Why does a reward token fall so fast once new players stop arriving?', '当新玩家不再增加，奖励代币为何迅速下跌？'),
      options: [T('Vì người mới là nguồn mua chính, còn người cũ chủ yếu bán', 'Newcomers were the main buyers; existing players mostly sell', '新玩家是主要买家，老玩家大多在卖'), T('Vì game hết hạn', 'The game expires', '游戏到期'), T('Vì tổng cung cố định', 'The supply is fixed', '供应量固定')],
      correct: 0,
      why: T('Tiền của người đến sau trả cho người đến trước. Dòng người dừng thì dòng tiền dừng.', 'Money from latecomers pays the early players. When arrivals stop, so does the money.', '后来者的钱支付给先来者。人流停止，资金也就停止。'),
    },
    {
      q: T('Cách nào làm nền kinh tế game bền hơn?', 'What makes a game economy more durable?', '什么能让游戏经济更持久？'),
      options: [T('Thưởng nhiều hơn', 'Higher rewards', '提高奖励'), T('Có người chơi vì vui và sẵn sàng chi tiêu', 'Players who come for fun and are willing to spend', '有为乐趣而来且愿意消费的玩家'), T('Bắt mua vé vào cửa đắt hơn', 'A pricier entry ticket', '提高入场费')],
      correct: 1,
      why: T('Người chi tiền để giải trí là nguồn cầu không cần người sau trả tiền.', 'People who pay for entertainment are demand that does not depend on later arrivals.', '为娱乐付费的人是不依赖后来者的需求。'),
    },
    {
      q: T('Tháng 2/2022 Axie Infinity cắt 56% lượng SLP phát ra mỗi ngày. Điều đó cho thấy gì?', 'In February 2022 Axie Infinity cut daily SLP issuance by 56%. What does that show?', '2022 年 2 月 Axie Infinity 将 SLP 日发行量削减 56%。这说明什么？'),
      options: [T('Cắt thưởng luôn cứu được giá', 'Cutting rewards always saves the price', '减产总能救价格'), T('Cắt khi giá đã rơi hơn 90% thì quá muộn để giữ người chơi vì tiền', 'Cutting after a fall of over 90% is too late to keep players who came for money', '价格已跌逾 90% 才减产，已来不及留住为钱而来的玩家'), T('SLP không có lạm phát', 'SLP had no inflation', 'SLP 没有通胀')],
      correct: 1,
      why: T('Giá SLP từ 0,39 USD tháng 7/2021 còn khoảng 0,01 USD đầu tháng 2/2022. Người chơi mỗi ngày giảm từ 2,5 triệu còn 1,2 triệu vào tháng 4/2022.', 'SLP went from $0.39 in July 2021 to about $0.01 in early February 2022. Daily players fell from 2.5 million to 1.2 million by April 2022.', 'SLP 从 2021 年 7 月的 0.39 美元跌至 2022 年 2 月初约 0.01 美元。日活从 250 万降至 2022 年 4 月的 120 万。'),
    },
  ],
  game: [
    {
      q: T('Dự án dồn 100% phí vào mua lại và gần như không đầu tư sản phẩm. Rủi ro lớn nhất?', 'A project puts 100% of fees into buybacks and barely invests in the product. What is the main risk?', '项目把 100% 手续费用于回购，几乎不投入产品。最大风险是什么？'),
      options: [T('Token khan hiếm quá', 'The token becomes too scarce', '代币过于稀缺'), T('Hết tiền vận hành và người dùng rời đi', 'It runs out of operating cash and users leave', '运营资金耗尽，用户流失'), T('Không có rủi ro', 'There is none', '没有风险')],
      correct: 1,
      why: T('Mua lại chỉ trả giá trị đã tạo ra cho người giữ token. Sản phẩm mới là nơi tạo ra giá trị.', 'Buybacks hand existing value to holders. The product is what creates it.', '回购只是把已创造的价值交给持有者，产品才是创造价值的地方。'),
    },
    {
      q: T('Người dùng do thưởng token kéo tới khác người dùng tự đến ở điểm nào trong trò chơi?', 'In the game, how do reward-driven users differ from organic ones?', '在游戏中，被奖励吸引的用户与自然用户有何不同？'),
      options: [T('Phần lớn rời đi khi giảm thưởng', 'Most leave when rewards are cut', '奖励减少后大多离开'), T('Trả phí cao hơn', 'They pay higher fees', '支付更高手续费'), T('Không khác', 'There is no difference', '没有区别')],
      correct: 0,
      why: T('Mỗi quý chỉ 35% nhóm này ở lại nếu bạn ngừng thưởng, nên phải biến họ thành người dùng thật bằng sản phẩm.', 'Only 35% of them stay each quarter once rewards stop, so the product has to turn them into real users.', '停止奖励后每季度只有 35% 留存，因此必须靠产品把他们变成真实用户。'),
    },
    {
      q: T('Lùi lịch mở khóa của người trong cuộc sang quý sau giải quyết được gì?', 'What does pushing an insider unlock into the next quarter achieve?', '把内部人解锁推迟到下季度能解决什么？'),
      options: [T('Xóa hẳn áp lực bán', 'It removes the selling pressure for good', '彻底消除抛压'), T('Mua thêm thời gian, nhưng phần lùi lại dồn vào quý sau', 'It buys time, but the deferred part lands later', '争取时间，但推迟部分会集中到之后'), T('Giảm tổng cung', 'It cuts total supply', '减少总供应量')],
      correct: 1,
      why: T('Lùi lịch có ích khi bạn dùng thời gian đó để tăng nhu cầu. Nếu không, đợt sau còn nặng hơn.', 'Deferral helps only if you use the time to build demand. Otherwise the next unlock is heavier.', '只有利用这段时间增加需求，推迟才有用。否则下一次解锁更沉重。'),
    },
  ],
};

export const TK_FAQ: { q: Tri; a: Tri }[] = [
  {
    q: T('Tokenomics là gì?', 'What is tokenomics?', '什么是代币经济学？'),
    a: T(
      'Là cách một token được tạo ra, chia cho ai, mở khóa khi nào, phát hành thêm bao nhiêu và vì sao có người muốn giữ. Đọc được tokenomics giúp bạn thấy trước lượng token sắp ra thị trường và ai đang có lợi khi bán.',
      'It is how a token is created, who receives it, when it unlocks, how much more is issued and why anyone would hold it. Reading it shows how many tokens are about to reach the market and who profits from selling.',
      '代币经济学是指代币如何产生、分给谁、何时解锁、增发多少，以及人们为何愿意持有。读懂它就能预见即将进入市场的数量，以及谁会因卖出而获利。',
    ),
  },
  {
    q: T('Phòng này khác DeFi Lab và Phòng DAO ở đâu?', 'How is this different from the DeFi and DAO labs?', '本实验室与 DeFi、DAO 实验室有何不同？'),
    a: T(
      'DeFi Lab dạy cách dùng giao thức như hoán đổi, cho vay, thanh lý. Phòng DAO dạy biểu quyết và ngân khố. Phòng này nhìn vào chính đồng token: nguồn cung, người nắm giữ, dòng mua bán và giá trị.',
      'The DeFi Lab covers using protocols: swaps, lending, liquidations. The DAO lab covers voting and treasuries. This one looks at the token itself: supply, holders, flows and value.',
      'DeFi 实验室讲协议使用：兑换、借贷、清算。DAO 实验室讲投票与国库。本实验室关注代币本身：供应、持有者、买卖流向与价值。',
    ),
  },
  {
    q: T('Kết quả mô phỏng có dùng để dự báo giá được không?', 'Can I use the results to predict prices?', '模拟结果可以用来预测价格吗？'),
    a: T(
      'Không. Lượng token mở khóa tính được chính xác vì lịch là công khai, còn phản ứng của giá phụ thuộc tâm lý, thanh khoản và tin tức. Các hệ số giá trong bài là giả định để thấy chiều tác động.',
      'No. Unlock amounts can be computed exactly because schedules are public, but price reactions depend on sentiment, liquidity and news. The price coefficients here are assumptions that show direction.',
      '不可以。由于时间表公开，解锁数量可以精确计算，但价格反应取决于情绪、流动性与消息。课程中的价格系数为假设，仅用于展示方向。',
    ),
  },
  {
    q: T('Phát hành token ở Việt Nam có hợp pháp không?', 'Is it legal to issue a token in Vietnam?', '在越南发行代币合法吗？'),
    a: T(
      'Nghị quyết 05/2025/NQ-CP cho thí điểm 5 năm từ ngày 09/9/2025. Tổ chức phát hành phải là công ty TNHH hoặc cổ phần Việt Nam, token phải dựa trên tài sản thực không phải chứng khoán hay tiền pháp định, chỉ chào bán cho nhà đầu tư nước ngoài và công bố bản cáo bạch ít nhất 15 ngày trước. Theo LuatVietnam, Nghị định 284/2026/NĐ-CP có hiệu lực từ 01/9/2026 phạt 150 đến 200 triệu đồng với hành vi chào bán, phát hành trái quy định. Hãy đọc văn bản gốc và hỏi luật sư trước khi làm thật.',
      'Resolution 05/2025/NQ-CP runs a five-year pilot from 9 September 2025. The issuer must be a Vietnamese limited liability or joint-stock company, the token must be backed by real assets other than securities or fiat money, it may be offered only to foreign investors, and a prospectus must be published at least 15 days ahead. According to LuatVietnam, Decree 284/2026, in force since 1 September 2026, fines unlawful offerings 150 to 200 million dong. Read the original texts and consult a lawyer before doing anything real.',
      '第 05/2025/NQ-CP 号决议自 2025 年 9 月 9 日起开展为期五年的试点。发行方须为越南有限责任公司或股份公司，代币须以证券和法定货币以外的真实资产为基础，仅可向外国投资者发售，并至少提前 15 天公布招股说明书。据 LuatVietnam 报道，自 2026 年 9 月 1 日起生效的第 284/2026 号法令对违规发售处以 1.5 亿至 2 亿越南盾罚款。实际操作前请查阅原文并咨询律师。',
    ),
  },
  {
    q: T('Số liệu ARB, APT, HYPE lấy từ đâu và mới tới đâu?', 'Where do the ARB, APT and HYPE figures come from, and how recent are they?', 'ARB、APT、HYPE 的数据来自哪里，有多新？'),
    a: T(
      'Phân bổ là số lúc ra mắt nên không đổi. Số mua lại của HYPE là số tháng 8/2026 theo hồ sơ Blockworks. Đề xuất giảm lãi stake của Aptos được công bố tháng 2/2026, chúng tôi chưa xác nhận được mức đang áp dụng. Nguồn từng con số nằm ở cuối trang.',
      'Allocations are launch figures and do not change. HYPE buybacks are as of August 2026 in Blockworks’ filing. Aptos proposed its staking cut in February 2026; we could not confirm the rate now in force. Sources are listed at the bottom of the page.',
      '分配为发行时数据，不会变化。HYPE 回购数据截至 2026 年 8 月，来自 Blockworks 披露文件。Aptos 于 2026 年 2 月提出下调质押收益，我们未能确认当前执行的利率。各数据来源列于页面底部。',
    ),
  },
  {
    q: T('Giảng viên dùng phòng này trên lớp thế nào?', 'How can lecturers use this lab in class?', '教师如何在课堂上使用本实验室？'),
    a: T(
      'Mỗi bài 8 đến 12 phút và có đường dẫn riêng. Cho mỗi nhóm thiết kế một token ở bài 1 và 2, rồi cùng chơi một kịch bản ở bài 8. Thị trường trong một kịch bản giống hệt nhau nên điểm giữa các nhóm so sánh được.',
      'Each lesson takes 8 to 12 minutes and has its own link. Have each team design a token in lessons 1 and 2, then play the same scenario in lesson 8. The market is identical within a scenario, so scores are comparable.',
      '每课 8 至 12 分钟，有独立链接。让各小组在第 1、2 课设计代币，再在第 8 课玩同一情景。同一情景下市场完全相同，因此得分可以比较。',
    ),
  },
];
