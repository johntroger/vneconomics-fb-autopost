/**
 * Nội dung tĩnh của Phòng Thí nghiệm DeFi (/mo-phong/defi-lab/): 6 bài, câu đố, FAQ, thuật ngữ.
 * Văn bản 3 ngôn ngữ VI / EN / ZH.
 * Danh sách slug phải khớp api/ssr_render.php (khối 4d) và api/sitemap.php (tests/defi_lab.test.mjs kiểm).
 */

export interface Tri {
  vi: string;
  en: string;
  zh: string;
}

export type DefiModuleId = 'amm' | 'lp' | 'lending' | 'staking' | 'crisis' | 'mev';

export interface DefiModuleMeta {
  id: DefiModuleId;
  slug: string;
  title: Tri;
  summary: Tri;
  minutes: number;
}

export const DEFI_MODULES: DefiModuleMeta[] = [
  {
    id: 'amm',
    slug: 'amm-hoan-doi',
    minutes: 8,
    title: { vi: 'AMM và hoán đổi token', en: 'AMMs and token swaps', zh: 'AMM 与代币兑换' },
    summary: {
      vi: 'Bể x·y = k định giá thế nào, trượt giá và tác động giá, vì sao Curve StableSwap hợp với stablecoin.',
      en: 'How an x·y = k pool sets prices, slippage and price impact, and why Curve StableSwap suits stablecoins.',
      zh: 'x·y = k 资金池如何定价、滑点与价格影响，以及 Curve StableSwap 为何适合稳定币。',
    },
  },
  {
    id: 'lp',
    slug: 'thanh-khoan-lp',
    minutes: 10,
    title: { vi: 'Cung cấp thanh khoản: tổn thất tạm thời và Uniswap v3', en: 'Providing liquidity: impermanent loss and Uniswap v3', zh: '提供流动性：无常损失与 Uniswap v3' },
    summary: {
      vi: 'Phí kiếm được có bù nổi tổn thất tạm thời không? Thanh khoản tập trung v3 tăng phí nhưng tăng rủi ro ra sao.',
      en: 'Do fees cover impermanent loss? How concentrated liquidity in v3 boosts fees but also risk.',
      zh: '手续费能否弥补无常损失？v3 集中流动性如何提高收益也放大风险。',
    },
  },
  {
    id: 'lending',
    slug: 'cho-vay-thanh-ly',
    minutes: 10,
    title: { vi: 'Cho vay, lãi suất gấp khúc và thanh lý', en: 'Lending, kinked rates and liquidation', zh: '借贷、拐点利率与清算' },
    summary: {
      vi: 'Lãi suất theo tỷ lệ sử dụng vốn, Health Factor, giá thanh lý, đòn bẩy vòng lặp và một lần thanh lý thật sự diễn ra.',
      en: 'Utilization-based rates, Health Factor, liquidation price, looping leverage and what happens in a liquidation.',
      zh: '基于资金利用率的利率、健康因子、清算价、循环杠杆，以及一次清算的全过程。',
    },
  },
  {
    id: 'staking',
    slug: 'staking-lai-kep',
    minutes: 7,
    title: { vi: 'Staking, vault và lãi kép', en: 'Staking, vaults and compounding', zh: '质押、金库与复利' },
    summary: {
      vi: 'APR khác APY thế nào, phí gas ăn mòn lãi kép ra sao. Thử stake bằng điểm VNE hoặc ví testnet 0 đồng.',
      en: 'APR versus APY and how gas eats into compounding. Try staking with VNE points or a free testnet wallet.',
      zh: 'APR 与 APY 的区别，以及 Gas 如何侵蚀复利。可用 VNE 积分或免费测试网钱包体验质押。',
    },
  },
  {
    id: 'crisis',
    slug: 'khung-hoang-defi',
    minutes: 9,
    title: { vi: 'Kiểm tra sức chịu đựng: 5 cú sốc có thật', en: 'Stress test: 5 real crises', zh: '压力测试：5 次真实危机' },
    summary: {
      vi: 'Phát lại Black Thursday, Terra, Celsius, FTX và USDC mất chốt lên danh mục của bạn: bị thanh lý lúc nào, mất bao nhiêu.',
      en: 'Replay Black Thursday, Terra, Celsius, FTX and the USDC depeg on your portfolio: when you get liquidated and what you lose.',
      zh: '把黑色星期四、Terra、Celsius、FTX 和 USDC 脱锚重放到你的组合上：何时被清算、损失多少。',
    },
  },
  {
    id: 'mev',
    slug: 'mev-flash-loan',
    minutes: 8,
    title: { vi: 'MEV sandwich và flash loan', en: 'MEV sandwiches and flash loans', zh: 'MEV 三明治攻击与闪电贷' },
    summary: {
      vi: 'Bot kẹp lệnh của bạn kiếm lời thế nào và cách phòng. Vay nhanh không thế chấp để kinh doanh chênh lệch giá trong một giao dịch.',
      en: 'How bots sandwich your trade and how to avoid it. Borrow with no collateral to arbitrage two DEXs in one transaction.',
      zh: '机器人如何夹击你的交易以及如何防范。无抵押闪电贷在一笔交易内完成两个 DEX 的套利。',
    },
  },
];

export function moduleBySlug(slug: string | undefined | null): DefiModuleMeta | undefined {
  if (!slug) return undefined;
  return DEFI_MODULES.find((m) => m.slug === slug);
}

export function moduleIndex(id: DefiModuleId): number {
  return DEFI_MODULES.findIndex((m) => m.id === id);
}

/* ───────────────────────────── Câu đố ───────────────────────────── */

export interface TriQuizItem {
  q: Tri;
  options: Tri[];
  correct: number;
  why: Tri;
}

export const DEFI_QUIZZES: Record<DefiModuleId, TriQuizItem[]> = {
  amm: [
    {
      q: { vi: 'Trong bể x·y = k, khi bạn mua token B bằng token A, giá của B trong bể sẽ…', en: 'In an x·y = k pool, when you buy token B with token A, the pool price of B…', zh: '在 x·y = k 资金池中，用代币 A 买入代币 B 后，池内 B 的价格会……' },
      options: [
        { vi: 'Tăng, vì B trong bể ít đi', en: 'Rises, because there is less B in the pool', zh: '上涨，因为池中的 B 变少了' },
        { vi: 'Giữ nguyên, vì k không đổi', en: 'Stays the same, because k is constant', zh: '不变，因为 k 不变' },
      ],
      correct: 0,
      why: { vi: 'Giá biên là y/x. Lấy B ra làm y nhỏ đi, phải bỏ A vào nhiều hơn cho mỗi đơn vị B tiếp theo.', en: 'The marginal price is the reserve ratio. Taking B out makes it scarcer, so each next unit of B costs more A.', zh: '边际价格取决于储备比例。取出 B 使其更稀缺，下一单位 B 需要更多 A。' },
    },
    {
      q: { vi: 'Lệnh càng lớn so với độ sâu của bể thì tác động giá…', en: 'The larger an order relative to pool depth, the price impact is…', zh: '订单相对资金池深度越大，价格影响……' },
      options: [
        { vi: 'Càng nhỏ', en: 'Smaller', zh: '越小' },
        { vi: 'Càng lớn', en: 'Larger', zh: '越大' },
      ],
      correct: 1,
      why: { vi: 'Với lệnh nhỏ, tác động giá xấp xỉ Δx/x. Lệnh bằng 10% bể mất khoảng 9% so với giá ban đầu.', en: 'For small orders impact is roughly Δx/x. An order worth 10% of the pool loses about 9% versus the starting price.', zh: '小额订单的价格影响约为 Δx/x。相当于池子 10% 的订单约损失 9%。' },
    },
    {
      q: { vi: 'Vì sao Curve dùng StableSwap cho cặp USDC/USDT?', en: 'Why does Curve use StableSwap for USDC/USDT?', zh: 'Curve 为何对 USDC/USDT 使用 StableSwap？' },
      options: [
        { vi: 'Đường cong phẳng quanh tỷ giá 1:1 nên lệnh lớn gần như không trượt giá', en: 'The curve is flat around 1:1, so large trades barely slip', zh: '曲线在 1:1 附近很平，大额交易几乎没有滑点' },
        { vi: 'Để thu phí cao hơn Uniswap', en: 'To charge higher fees than Uniswap', zh: '为了收取比 Uniswap 更高的手续费' },
      ],
      correct: 0,
      why: { vi: 'Hệ số A làm đường cong gần như đường thẳng x + y = D khi bể cân bằng, chỉ cong lại khi bể lệch nặng.', en: 'The A factor makes the curve close to the straight line x + y = D while balanced, bending only when the pool becomes lopsided.', zh: 'A 系数使资金池平衡时曲线接近直线 x + y = D，只有严重失衡时才会弯曲。' },
    },
  ],
  lp: [
    {
      q: { vi: 'Giá token tăng gấp 4 lần. Tổn thất tạm thời của bể 50/50 (v2) xấp xỉ bao nhiêu?', en: 'The token price rises 4x. What is the impermanent loss of a 50/50 (v2) pool?', zh: '代币价格上涨 4 倍，50/50（v2）资金池的无常损失约为多少？' },
      options: [
        { vi: 'Khoảng 20%', en: 'About 20%', zh: '约 20%' },
        { vi: 'Khoảng 50%', en: 'About 50%', zh: '约 50%' },
      ],
      correct: 0,
      why: { vi: '2√4/(1+4) − 1 = 4/5 − 1 = −20%. Tăng hay giảm đều gây IL, vì bể tự bán tài sản đang lên và mua tài sản đang xuống.', en: '2√4/(1+4) − 1 = 4/5 − 1 = −20%. Moves in either direction cause IL because the pool sells the rising asset and buys the falling one.', zh: '2√4/(1+4) − 1 = 4/5 − 1 = −20%。无论涨跌都会产生无常损失，因为池子卖出上涨资产、买入下跌资产。' },
    },
    {
      q: { vi: 'Thu hẹp khoảng giá của vị thế Uniswap v3 sẽ…', en: 'Narrowing the price range of a Uniswap v3 position…', zh: '收窄 Uniswap v3 仓位的价格区间会……' },
      options: [
        { vi: 'Tăng phí khi giá trong khoảng, nhưng IL lớn hơn và dễ văng khỏi khoảng', en: 'Earns more fees while in range, but IL is larger and you fall out of range more easily', zh: '在区间内收取更多手续费，但无常损失更大且更易出界' },
        { vi: 'Giảm cả phí lẫn rủi ro', en: 'Reduces both fees and risk', zh: '同时降低手续费和风险' },
      ],
      correct: 0,
      why: { vi: 'Cùng số vốn, khoảng hẹp cho thanh khoản L lớn hơn (hiệu quả vốn cao), nên mọi thứ đều được khuếch đại, kể cả tổn thất.', en: 'With the same capital a narrow range gives a larger L (capital efficiency), so everything is amplified, losses included.', zh: '同样资金下，窄区间带来更大的流动性 L（资本效率高），因此一切都被放大，包括损失。' },
    },
    {
      q: { vi: 'Khi giá vượt lên trên cận trên Pb, vị thế v3 của bạn gồm…', en: 'When the price moves above the upper bound Pb, your v3 position holds…', zh: '当价格涨破上限 Pb 时，你的 v3 仓位持有……' },
      options: [
        { vi: 'Toàn bộ là USDC, không còn kiếm phí', en: 'Only USDC, and it no longer earns fees', zh: '全部是 USDC，不再赚取手续费' },
        { vi: 'Toàn bộ là token đang tăng giá', en: 'Only the rising token', zh: '全部是上涨的代币' },
      ],
      correct: 0,
      why: { vi: 'Trên đường giá đi lên, vị thế đã bán dần token lấy USDC. Ra khỏi khoảng thì thanh khoản không hoạt động nên không có phí.', en: 'As the price climbed the position sold the token for USDC step by step. Out of range, the liquidity is inactive and earns nothing.', zh: '价格上涨过程中，仓位逐步把代币卖成 USDC。出界后流动性不再活跃，没有手续费收入。' },
    },
  ],
  lending: [
    {
      q: { vi: 'Health Factor bằng 1,0 có nghĩa là gì?', en: 'What does a Health Factor of 1.0 mean?', zh: '健康因子等于 1.0 意味着什么？' },
      options: [
        { vi: 'Vị thế bắt đầu có thể bị thanh lý', en: 'The position can now be liquidated', zh: '仓位开始可以被清算' },
        { vi: 'Vị thế an toàn tuyệt đối', en: 'The position is perfectly safe', zh: '仓位绝对安全' },
      ],
      correct: 0,
      why: { vi: 'HF = thế chấp × ngưỡng thanh lý ÷ nợ. Dưới 1, ai cũng có thể trả hộ một phần nợ và lấy tài sản thế chấp của bạn kèm tiền thưởng.', en: 'HF = collateral × liquidation threshold ÷ debt. Below 1, anyone can repay part of your debt and take your collateral plus a bonus.', zh: 'HF = 抵押品 × 清算阈值 ÷ 债务。低于 1 时，任何人都可代还部分债务并拿走你的抵押品外加奖励。' },
    },
    {
      q: { vi: 'Vì sao lãi vay tăng vọt khi tỷ lệ sử dụng vốn vượt điểm gãy?', en: 'Why do borrow rates jump once utilization passes the kink?', zh: '为何资金利用率越过拐点后借款利率会飙升？' },
      options: [
        { vi: 'Để kéo người gửi vào và ép người vay trả nợ, giữ thanh khoản cho người muốn rút', en: 'To attract deposits and push borrowers to repay, keeping liquidity for withdrawals', zh: '吸引存款并促使借款人还款，为提款保留流动性' },
        { vi: 'Để giao thức thu thêm lợi nhuận', en: 'To make extra profit for the protocol', zh: '为了让协议多赚钱' },
      ],
      correct: 0,
      why: { vi: 'Nếu bể bị vay hết 100%, người gửi không rút được tiền. Độ dốc thứ hai (slope2) rất lớn để tránh điều đó.', en: 'If 100% of the pool is lent out, depositors cannot withdraw. The steep second slope prevents that.', zh: '若资金池被 100% 借出，存款人将无法提款。陡峭的第二段斜率就是为防止这种情况。' },
    },
    {
      q: { vi: 'Vay vòng lặp (gửi, vay, mua thêm, gửi lại) làm giá thanh lý…', en: 'Looping (deposit, borrow, buy more, redeposit) moves the liquidation price…', zh: '循环借贷（存入、借出、再买、再存）会使清算价……' },
      options: [
        { vi: 'Gần giá hiện tại hơn', en: 'Closer to the current price', zh: '更接近当前价格' },
        { vi: 'Xa giá hiện tại hơn', en: 'Further from the current price', zh: '离当前价格更远' },
      ],
      correct: 0,
      why: { vi: 'Đòn bẩy cao hơn thì chỉ cần giá giảm ít là HF chạm 1. Lợi suất ròng tăng nhưng biên an toàn mỏng đi.', en: 'Higher leverage means a smaller drop takes HF to 1. Net yield rises but the safety margin shrinks.', zh: '杠杆越高，价格小幅下跌就会使 HF 触及 1。净收益提高，安全边际却变薄。' },
    },
  ],
  staking: [
    {
      q: { vi: 'APR 12% gộp lãi hằng tháng cho APY xấp xỉ…', en: '12% APR compounded monthly gives an APY of about…', zh: '12% APR 按月复利，APY 约为……' },
      options: [
        { vi: '12,68%', en: '12.68%', zh: '12.68%' },
        { vi: '24%', en: '24%', zh: '24%' },
      ],
      correct: 0,
      why: { vi: '(1 + 0,12/12)^12 − 1 ≈ 12,68%. Gộp càng thường xuyên APY càng cao, nhưng mỗi lần gộp tốn phí gas.', en: '(1 + 0.12/12)^12 − 1 ≈ 12.68%. More frequent compounding raises APY, but every harvest costs gas.', zh: '(1 + 0.12/12)^12 − 1 ≈ 12.68%。复利越频繁 APY 越高，但每次收割都要付 Gas。' },
    },
    {
      q: { vi: 'Với vốn nhỏ trên Ethereum mainnet, gộp lãi hằng ngày thường…', en: 'With small capital on Ethereum mainnet, compounding daily usually…', zh: '在以太坊主网上本金较小时，每日复利通常……' },
      options: [
        { vi: 'Lỗ vì phí gas lớn hơn phần lãi kép thêm', en: 'Loses money because gas exceeds the extra yield', zh: '亏损，因为 Gas 超过额外收益' },
        { vi: 'Luôn tối ưu', en: 'Is always optimal', zh: '总是最优' },
      ],
      correct: 0,
      why: { vi: 'Phần lợi thêm của lãi kép rất nhỏ so với vốn nhỏ, trong khi gas tính theo lần. Vault gộp chung nhiều người để chia phí gas.', en: 'The extra gain from compounding is tiny on small capital while gas is charged per harvest. Vaults pool many users to share gas.', zh: '小额本金的复利增益很小，而 Gas 按次收费。金库把许多用户汇集在一起分摊 Gas。' },
    },
    {
      q: { vi: 'stETH (liquid staking) khác staking khóa thông thường ở điểm nào?', en: 'How does stETH (liquid staking) differ from locked staking?', zh: 'stETH（流动性质押）与锁定质押有何不同？' },
      options: [
        { vi: 'Nhận token đại diện có thể bán hoặc thế chấp, nhưng giá có thể chiết khấu so với ETH', en: 'You get a token you can sell or use as collateral, but it can trade at a discount to ETH', zh: '获得可出售或抵押的代币，但其价格可能相对 ETH 折价' },
        { vi: 'Không có rủi ro gì', en: 'It carries no risk', zh: '没有任何风险' },
      ],
      correct: 0,
      why: { vi: 'Tháng 6/2022, stETH có lúc chiết khấu khoảng 5–7% so với ETH khi Celsius và 3AC bán tháo (xem bài 5).', en: 'In June 2022 stETH traded at a 5–7% discount to ETH as Celsius and 3AC sold (see lesson 5).', zh: '2022 年 6 月 Celsius 与三箭抛售时，stETH 一度较 ETH 折价约 5–7%（见第 5 课）。' },
    },
  ],
  crisis: [
    {
      q: { vi: 'Ngày Black Thursday 2020, vì sao nhiều phiên đấu giá thanh lý của MakerDAO được thắng với giá 0 DAI?', en: 'On Black Thursday 2020, why were many MakerDAO liquidation auctions won for 0 DAI?', zh: '2020 年黑色星期四，为何 MakerDAO 许多清算拍卖以 0 DAI 成交？' },
      options: [
        { vi: 'Mạng Ethereum tắc nghẽn, phí gas tăng vọt nên ít bot trả giá kịp', en: 'Ethereum was congested and gas spiked, so few keepers could bid in time', zh: '以太坊拥堵、Gas 飙升，很少有机器人能及时出价' },
        { vi: 'Do lỗi giá từ sàn tập trung', en: 'Because of a bad price from a centralized exchange', zh: '因为中心化交易所报价错误' },
      ],
      correct: 0,
      why: { vi: 'Rủi ro không chỉ là giá: hạ tầng (gas, oracle, bot) có thể tê liệt đúng lúc cần nhất.', en: 'Risk is not only price: infrastructure (gas, oracles, bots) can fail exactly when it is needed most.', zh: '风险不仅是价格：基础设施（Gas、预言机、机器人）可能在最需要时失灵。' },
    },
    {
      q: { vi: 'UST sụp đổ năm 2022 là loại stablecoin nào?', en: 'What kind of stablecoin was UST, which collapsed in 2022?', zh: '2022 年崩盘的 UST 属于哪类稳定币？' },
      options: [
        { vi: 'Thuật toán, giữ chốt bằng cơ chế đúc/đốt LUNA', en: 'Algorithmic, pegged by minting and burning LUNA', zh: '算法型，通过铸造/销毁 LUNA 维持锚定' },
        { vi: 'Thế chấp bằng tiền gửi ngân hàng', en: 'Backed by bank deposits', zh: '以银行存款作抵押' },
      ],
      correct: 0,
      why: { vi: 'Khi niềm tin mất, đúc thêm LUNA để mua UST làm LUNA lạm phát, giá rơi tiếp: vòng xoáy chết.', en: 'Once confidence broke, minting LUNA to buy UST inflated LUNA and sent it lower: a death spiral.', zh: '信心崩溃后，增发 LUNA 买入 UST 导致 LUNA 通胀并继续下跌：死亡螺旋。' },
    },
    {
      q: { vi: 'Cách nào giúp vị thế vay sống sót qua cú sốc giá 45%?', en: 'What helps a loan survive a 45% price shock?', zh: '什么能帮借贷仓位扛过 45% 的价格冲击？' },
      options: [
        { vi: 'Giữ Health Factor đủ cao (khoảng 2 trở lên) và không vay vòng lặp', en: 'Keep the Health Factor high (around 2 or more) and avoid looping', zh: '保持较高健康因子（约 2 以上）并避免循环借贷' },
        { vi: 'Vay thêm để tăng lợi suất', en: 'Borrow more to raise yield', zh: '多借一些提高收益' },
      ],
      correct: 0,
      why: { vi: 'HF 2 chịu được giá giảm khoảng 50% trước khi chạm 1. HF 1,3 chỉ chịu được khoảng 23%.', en: 'An HF of 2 survives roughly a 50% drop before reaching 1. An HF of 1.3 survives only about 23%.', zh: 'HF 为 2 时可承受约 50% 的下跌才触及 1；HF 为 1.3 只能承受约 23%。' },
    },
  ],
  mev: [
    {
      q: { vi: 'Đặt trượt giá tối đa 5% cho lệnh lớn trên mempool công khai sẽ…', en: 'Setting 5% max slippage on a large trade in the public mempool…', zh: '在公开内存池中为大额交易设置 5% 最大滑点会……' },
      options: [
        { vi: 'Cho bot MEV khoảng trống để kẹp lệnh và lấy gần hết 5% đó', en: 'Gives MEV bots room to sandwich you and take most of that 5%', zh: '给 MEV 机器人留出空间夹击你并拿走大部分 5%' },
        { vi: 'Bảo đảm lệnh khớp ở giá tốt nhất', en: 'Guarantees the best price', zh: '保证以最优价格成交' },
      ],
      correct: 0,
      why: { vi: 'Bot đẩy giá lên vừa đúng mức tối thiểu bạn chấp nhận. Trượt giá chặt hoặc gửi qua kênh riêng (private RPC) sẽ an toàn hơn.', en: 'The bot pushes the price up to exactly your minimum. Tight slippage or a private RPC is safer.', zh: '机器人会把价格推高到恰好你的最低可接受值。设置更紧的滑点或使用私有 RPC 更安全。' },
    },
    {
      q: { vi: 'Nếu flash loan không trả đủ gốc + phí trong cùng giao dịch thì…', en: 'If a flash loan is not repaid with its fee in the same transaction…', zh: '如果闪电贷未在同一笔交易内连本带费偿还……' },
      options: [
        { vi: 'Cả giao dịch bị hoàn tác, người vay chỉ mất phí gas', en: 'The whole transaction reverts and the borrower only loses gas', zh: '整笔交易回滚，借款人只损失 Gas' },
        { vi: 'Người vay mang nợ và bị đòi sau', en: 'The borrower owes the money and is chased later', zh: '借款人背上债务，之后被追讨' },
      ],
      correct: 0,
      why: { vi: 'Tính nguyên tử (atomic) của giao dịch là lý do flash loan không cần thế chấp: khoản vay hoặc được trả, hoặc chưa từng xảy ra.', en: 'Atomicity is why flash loans need no collateral: either the loan is repaid or it never happened.', zh: '交易的原子性使闪电贷无需抵押：要么还清，要么从未发生。' },
    },
    {
      q: { vi: 'Vay flash loan càng lớn thì lợi nhuận chênh lệch giá…', en: 'The bigger the flash loan, the arbitrage profit…', zh: '闪电贷金额越大，套利利润……' },
      options: [
        { vi: 'Tăng tới một điểm tối ưu rồi giảm, vì trượt giá ở hai bể tăng nhanh', en: 'Rises to an optimum then falls, because slippage in both pools grows fast', zh: '先升至最优点后下降，因为两个池子的滑点快速增大' },
        { vi: 'Tăng mãi theo quy mô vay', en: 'Keeps rising with size', zh: '随规模无限增长' },
      ],
      correct: 0,
      why: { vi: 'Mỗi lệnh mua làm giá bể rẻ đắt lên, mỗi lệnh bán làm giá bể đắt rẻ đi. Đến lúc hai giá gặp nhau thì hết lời.', en: 'Buying lifts the cheap pool and selling lowers the expensive one. Once the two prices meet, the profit is gone.', zh: '买入推高便宜池价格，卖出压低昂贵池价格。两者价格相遇时利润消失。' },
    },
  ],
};

/* ───────────────────────────── FAQ ───────────────────────────── */

export const DEFI_FAQ: { q: Tri; a: Tri }[] = [
  {
    q: { vi: 'DeFi là gì, khác ngân hàng ở đâu?', en: 'What is DeFi and how is it different from a bank?', zh: '什么是 DeFi，与银行有何不同？' },
    a: {
      vi: 'DeFi (tài chính phi tập trung) là các dịch vụ đổi tiền, cho vay, gửi tiết kiệm chạy bằng hợp đồng thông minh trên blockchain. Không có nhân viên duyệt hồ sơ: luật nằm trong mã, ai cũng kiểm tra được, giao dịch 24/7. Đổi lại, không có bảo hiểm tiền gửi và lỗi mã hoặc cú sốc thị trường có thể làm mất tiền rất nhanh.',
      en: 'DeFi (decentralized finance) means swapping, lending and saving through smart contracts on a blockchain. No one approves your application: the rules live in code anyone can audit, and it runs 24/7. In exchange there is no deposit insurance, and bugs or market shocks can wipe out money very quickly.',
      zh: 'DeFi（去中心化金融）指通过区块链上的智能合约进行兑换、借贷和储蓄。没有人工审核：规则写在任何人都能审计的代码里，全天候运行。代价是没有存款保险，代码漏洞或市场冲击可能迅速造成损失。',
    },
  },
  {
    q: { vi: 'Tổn thất tạm thời (impermanent loss) là gì?', en: 'What is impermanent loss?', zh: '什么是无常损失？' },
    a: {
      vi: 'Là phần thiệt so với việc cứ giữ nguyên hai token, xuất hiện khi giá hai token lệch nhau. Bể AMM tự bán token đang lên và mua token đang xuống. Với bể 50/50, giá lệch 2 lần mất khoảng 5,7%, lệch 4 lần mất 20%. Gọi là "tạm thời" vì nếu giá quay về tỷ lệ cũ thì khoản lỗ biến mất. Bài 2 cho bạn đo nó với phí thật.',
      en: 'It is the shortfall versus simply holding both tokens, caused when their prices diverge. The AMM pool sells the rising token and buys the falling one. In a 50/50 pool a 2x divergence costs about 5.7% and a 4x divergence 20%. It is called impermanent because it disappears if prices return. Lesson 2 measures it against real fees.',
      zh: '指相较于单纯持有两种代币所少赚的部分，源于两者价格背离。AMM 池会卖出上涨代币、买入下跌代币。50/50 池中价格背离 2 倍约损失 5.7%，背离 4 倍损失 20%。称为"无常"是因为价格回到原比例时损失会消失。第 2 课用真实手续费来衡量它。',
    },
  },
  {
    q: { vi: 'Health Factor là gì và nên giữ ở mức nào?', en: 'What is the Health Factor and what level is safe?', zh: '什么是健康因子，保持多少比较安全？' },
    a: {
      vi: 'Health Factor = giá trị thế chấp × ngưỡng thanh lý ÷ nợ. Dưới 1 là bị thanh lý: người khác trả hộ tới một nửa nợ và lấy tài sản thế chấp của bạn kèm thưởng khoảng 5%. Nhiều người dùng giữ HF từ 1,5 đến 2 trở lên; HF 2 chịu được giá thế chấp giảm khoảng 50%.',
      en: 'Health Factor = collateral value × liquidation threshold ÷ debt. Below 1 you are liquidated: someone repays up to half your debt and takes your collateral plus a bonus of about 5%. Many users keep HF at 1.5 to 2 or more; an HF of 2 survives roughly a 50% drop in collateral price.',
      zh: '健康因子 = 抵押品价值 × 清算阈值 ÷ 债务。低于 1 即被清算：他人代还最多一半债务并拿走你的抵押品外加约 5% 奖励。很多用户把 HF 保持在 1.5 到 2 以上；HF 为 2 可承受抵押品价格下跌约 50%。',
    },
  },
  {
    q: { vi: 'MEV là gì, có ảnh hưởng tới người dùng thường không?', en: 'What is MEV and does it affect ordinary users?', zh: '什么是 MEV，会影响普通用户吗？' },
    a: {
      vi: 'MEV (maximal extractable value) là lợi nhuận mà người sắp xếp giao dịch trong khối có thể lấy được, ví dụ chen lệnh trước và sau lệnh của bạn (sandwich). Người dùng thường bị ảnh hưởng khi đổi token lượng lớn với trượt giá rộng. Cách phòng: đặt trượt giá chặt, chia nhỏ lệnh, dùng kênh gửi riêng (private RPC) hoặc sàn có chống MEV.',
      en: 'MEV (maximal extractable value) is the profit available to whoever orders transactions in a block, for example by placing orders right before and after yours (a sandwich). Ordinary users are hit when swapping large amounts with loose slippage. Defences: tight slippage, smaller orders, a private RPC or an MEV-protected DEX.',
      zh: 'MEV（最大可提取价值）是区块内交易排序者能获取的利润，例如在你的订单前后插单（三明治）。普通用户在大额兑换且滑点设置宽松时会受影响。防范方法：收紧滑点、拆单、使用私有 RPC 或具备 MEV 保护的 DEX。',
    },
  },
  {
    q: { vi: 'Dữ liệu trên trang lấy từ đâu?', en: 'Where does the data on this page come from?', zh: '本页数据来自哪里？' },
    a: {
      vi: 'Giá BTC, ETH, ADA lấy trực tiếp từ Binance. Lợi suất các bể thật (Aave, Uniswap, Curve, Lido…) và tổng TVL lấy từ DefiLlama. Phí gas Ethereum lấy từ nút RPC công khai. Các mô hình tính toán theo công thức gốc trong tài liệu của Uniswap, Curve và Aave; tham số rủi ro là mức minh họa, có thể khác giá trị đang áp dụng.',
      en: 'BTC, ETH and ADA prices come live from Binance. Real pool yields (Aave, Uniswap, Curve, Lido and more) and total TVL come from DefiLlama. Ethereum gas comes from a public RPC node. The models follow the original formulas in the Uniswap, Curve and Aave documentation; risk parameters are illustrative and may differ from live settings.',
      zh: 'BTC、ETH、ADA 价格实时来自 Binance。真实资金池收益（Aave、Uniswap、Curve、Lido 等）和总 TVL 来自 DefiLlama。以太坊 Gas 来自公共 RPC 节点。模型依据 Uniswap、Curve、Aave 文档中的原始公式；风险参数为示例值，可能与当前实际设置不同。',
    },
  },
  {
    q: { vi: 'Phòng thí nghiệm có dùng tiền thật không?', en: 'Does the lab use real money?', zh: '实验室会使用真钱吗？' },
    a: {
      vi: 'Không. Mọi phép tính chạy trên trình duyệt. Phần staking dùng điểm VNE (sandbox) hoặc ví testnet Base Sepolia / Cardano Preprod với token thử nghiệm 0 đồng. Trang chặn ví đang ở mainnet. Đây là công cụ học tập, không phải lời khuyên đầu tư.',
      en: 'No. All calculations run in your browser. Staking uses VNE points (sandbox) or a Base Sepolia / Cardano Preprod testnet wallet with free test tokens, and mainnet wallets are blocked. This is a learning tool, not investment advice.',
      zh: '不会。所有计算都在浏览器中进行。质押部分使用 VNE 积分（沙盒）或 Base Sepolia / Cardano Preprod 测试网钱包和免费测试代币，并会拦截主网钱包。这是学习工具，不构成投资建议。',
    },
  },
];

export const DEFI_DISCLAIMER: Tri = {
  vi: 'Mô phỏng phục vụ học tập. Tham số rủi ro (LTV, ngưỡng thanh lý, đường lãi suất) là giá trị minh họa gần với Aave v3, có thể khác mức đang áp dụng. Đường giá các cuộc khủng hoảng được làm gọn từ số liệu công khai. Không phải lời khuyên đầu tư.',
  en: 'For learning only. Risk parameters (LTV, liquidation threshold, rate curves) are illustrative values close to Aave v3 and may differ from live settings. Crisis price paths are simplified from public data. Not investment advice.',
  zh: '仅供学习。风险参数（LTV、清算阈值、利率曲线）为接近 Aave v3 的示例值，可能与实际设置不同。危机价格路径根据公开数据简化。不构成投资建议。',
};
