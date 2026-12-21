/**
 * Nội dung tĩnh của Phòng Định lượng & Danh mục Vĩ mô (/mo-phong/san-vi-mo/): 7 bài, câu đố, FAQ,
 * các giai đoạn lịch sử, kịch bản giả định. Văn bản 3 ngôn ngữ VI / EN / ZH.
 * Danh sách slug phải khớp api/ssr_render.php (khối 4f) và api/sitemap.php (tests/macro_lab.test.mjs kiểm).
 */
import type { MacroAssetKey, Tri } from './macroData.ts';

export type MacroModuleId = 'data' | 'frontier' | 'riskparity' | 'var' | 'montecarlo' | 'stress' | 'backtest';

export interface MacroModuleMeta {
  id: MacroModuleId;
  slug: string;
  minutes: number;
  title: Tri;
  summary: Tri;
}

export const MACRO_MODULES: MacroModuleMeta[] = [
  {
    id: 'data',
    slug: 'loi-suat-rui-ro-tuong-quan',
    minutes: 8,
    title: { vi: 'Lợi suất, rủi ro và tương quan thật', en: 'Real returns, risk and correlation', zh: '真实收益、风险与相关性' },
    summary: {
      vi: '6 kênh đầu tư của người Việt qua dữ liệu thật: tăng bao nhiêu mỗi năm, dao động mạnh cỡ nào, từng sụt sâu nhất bao nhiêu và đi cùng chiều hay ngược chiều nhau.',
      en: "Six asset classes open to Vietnamese investors, on real data: yearly growth, volatility, worst drawdown and whether they move together.",
      zh: '用真实数据看越南投资者的 6 类资产：年均涨幅、波动幅度、最大回撤，以及彼此同涨同跌还是此消彼长。',
    },
  },
  {
    id: 'frontier',
    slug: 'bien-hieu-qua-markowitz',
    minutes: 10,
    title: { vi: 'Biên hiệu quả Markowitz và tỷ số Sharpe', en: 'The Markowitz efficient frontier and the Sharpe ratio', zh: '马科维茨有效前沿与夏普比率' },
    summary: {
      vi: 'Vì sao đa dạng hóa giảm rủi ro mà không giảm lời; tìm danh mục rủi ro thấp nhất, danh mục Sharpe cao nhất và xem danh mục của bạn nằm ở đâu.',
      en: 'Why diversification cuts risk without cutting return; find the minimum-risk and maximum-Sharpe portfolios and see where yours sits.',
      zh: '为何分散投资能降低风险而不降低收益；找出最小风险组合与最高夏普组合，看看你的组合位于何处。',
    },
  },
  {
    id: 'riskparity',
    slug: 'ngang-bang-rui-ro-kelly',
    minutes: 9,
    title: { vi: 'Ngang bằng rủi ro và tiêu chuẩn Kelly', en: 'Risk parity and the Kelly criterion', zh: '风险平价与凯利公式' },
    summary: {
      vi: 'Tỷ trọng tiền khác tỷ trọng rủi ro: đo mỗi tài sản gánh bao nhiêu phần rủi ro, dựng danh mục ngang bằng rủi ro và tính mức vốn tối ưu theo Kelly.',
      en: 'Money weights are not risk weights: measure how much risk each asset carries, build an equal-risk portfolio and size it with Kelly.',
      zh: '资金权重不等于风险权重：衡量每类资产承担多少风险，构建风险平价组合，并用凯利公式确定仓位。',
    },
  },
  {
    id: 'var',
    slug: 'var-cvar-kiem-dinh',
    minutes: 9,
    title: { vi: 'VaR, CVaR và kiểm định lại', en: 'VaR, CVaR and backtesting', zh: 'VaR、CVaR 与回测检验' },
    summary: {
      vi: 'Ba cách tính mức lỗ tối đa ở độ tin cậy 95% và 99% theo chuẩn Basel, rồi kiểm tra mô hình có đánh giá thấp rủi ro không bằng kiểm định Kupiec.',
      en: 'Three ways to compute the worst loss at 95% and 99% confidence as in Basel, then test whether the model understates risk with the Kupiec test.',
      zh: '按巴塞尔标准用三种方法计算 95% 与 99% 置信度下的最大损失，再用 Kupiec 检验判断模型是否低估风险。',
    },
  },
  {
    id: 'montecarlo',
    slug: 'monte-carlo-muc-tieu',
    minutes: 9,
    title: { vi: 'Monte Carlo: kế hoạch tích sản và mục tiêu', en: 'Monte Carlo: saving plans and goals', zh: '蒙特卡洛：储蓄计划与目标' },
    summary: {
      vi: 'Mô phỏng 2.000 tương lai cho kế hoạch góp vốn hằng tháng: dải kết quả xấu, trung bình, tốt, xác suất đạt mục tiêu và tác động của lạm phát.',
      en: 'Simulate 2,000 futures for a monthly saving plan: bad, typical and good outcomes, the chance of reaching a goal and the bite of inflation.',
      zh: '为每月定投计划模拟 2,000 种未来：差、中、好三档结果，达成目标的概率，以及通胀的侵蚀。',
    },
  },
  {
    id: 'stress',
    slug: 'kich-ban-cu-soc-vi-mo',
    minutes: 10,
    title: { vi: 'Kiểm tra sức chịu đựng: cú sốc vĩ mô', en: 'Stress testing: macro shocks', zh: '压力测试：宏观冲击' },
    summary: {
      vi: 'Phát lại COVID-19, năm 2018, năm 2022 lên danh mục của bạn, rồi tự tạo cú sốc lãi suất, tỷ giá, lạm phát bằng mô hình nhân tố.',
      en: 'Replay COVID-19, 2018 and 2022 on your portfolio, then build your own rate, currency and inflation shock with a factor model.',
      zh: '把新冠疫情、2018 年和 2022 年重放到你的组合上，再用因子模型自建利率、汇率与通胀冲击。',
    },
  },
  {
    id: 'backtest',
    slug: 'kiem-dinh-tai-can-bang',
    minutes: 8,
    title: { vi: 'Kiểm định lại và tái cân bằng', en: 'Backtesting and rebalancing', zh: '回测与再平衡' },
    summary: {
      vi: 'Chạy danh mục qua lịch sử thật với các quy tắc tái cân bằng khác nhau, so với chỉ gửi tiết kiệm hay chỉ mua VN-Index, có tính phí giao dịch.',
      en: 'Run your portfolio through real history under different rebalancing rules and compare it with deposits only or VN-Index only, net of trading costs.',
      zh: '在真实历史中按不同再平衡规则运行你的组合，并与只存款或只买 VN 指数比较，已扣交易成本。',
    },
  },
];

export function moduleBySlug(slug: string | undefined | null): MacroModuleMeta | undefined {
  if (!slug) return undefined;
  return MACRO_MODULES.find((m) => m.slug === slug);
}

export function moduleIndex(id: MacroModuleId): number {
  return MACRO_MODULES.findIndex((m) => m.id === id);
}

/* ─────────────── Giai đoạn lịch sử ─────────────── */

export interface HistoricalEpisode {
  id: string;
  /** 'YYYY-MM' giá cuối tháng bắt đầu và kết thúc. */
  from: string;
  to: string;
  title: Tri;
  story: Tri;
  /** Thay đổi (%) từng tài sản khi không có dữ liệu tháng (số làm tròn từ giá đóng cửa công khai). */
  fallback: Record<MacroAssetKey, number>;
}

export const HISTORICAL_EPISODES: HistoricalEpisode[] = [
  {
    id: 'covid',
    from: '2020-01',
    to: '2020-03',
    title: { vi: 'COVID-19 (2/2020 – 3/2020)', en: 'COVID-19 (Feb – Mar 2020)', zh: '新冠疫情（2020 年 2–3 月）' },
    story: {
      vi: 'Phong tỏa toàn cầu, VN-Index mất một phần ba trong hai tháng, Bitcoin rơi gần một nửa trong ngày 12/3. Vàng và USD giữ giá.',
      en: 'Global lockdowns: the VN-Index lost a third in two months and Bitcoin nearly halved on 12 March. Gold and dollars held up.',
      zh: '全球封锁：VN 指数两个月下跌三分之一，比特币在 3 月 12 日几乎腰斩。黄金和美元保值。',
    },
    fallback: { vn: -33.2, us: -18.5, gold: 1.4, btc: -30.2, usd: 1.8, dep: 1.0 },
  },
  {
    id: 'y2018',
    from: '2017-12',
    to: '2018-12',
    title: { vi: 'Năm 2018: mùa đông crypto, chiến tranh thương mại', en: '2018: crypto winter and the trade war', zh: '2018 年：加密寒冬与贸易战' },
    story: {
      vi: 'Bitcoin mất gần ba phần tư sau đỉnh 2017, Mỹ – Trung áp thuế lẫn nhau, VN-Index đảo chiều từ đỉnh 1.200 điểm tháng 4.',
      en: 'Bitcoin lost nearly three quarters after its 2017 peak, the US and China traded tariffs, and the VN-Index reversed from 1,200 in April.',
      zh: '比特币较 2017 年高点下跌近四分之三，中美互征关税，VN 指数自 4 月 1,200 点高位回落。',
    },
    fallback: { vn: -9.3, us: -4.1, gold: 0.6, btc: -72.4, usd: 2.2, dep: 6.9 },
  },
  {
    id: 'y2022',
    from: '2021-12',
    to: '2022-12',
    title: { vi: 'Năm 2022: Fed tăng lãi suất, trái phiếu doanh nghiệp', en: '2022: Fed hikes and the corporate bond crisis', zh: '2022 年：美联储加息与企业债危机' },
    story: {
      vi: 'Fed tăng lãi suất 4,25 điểm phần trăm, USD mạnh nhất 20 năm. Trong nước, vụ Vạn Thịnh Phát và trái phiếu doanh nghiệp khiến VN-Index mất một phần ba, lãi tiết kiệm vọt lên 9–10%.',
      en: 'The Fed hiked by 4.25 points and the dollar hit a 20-year high. At home the Van Thinh Phat case and the bond crisis cut a third off the VN-Index, and deposit rates jumped to 9–10%.',
      zh: '美联储加息 4.25 个百分点，美元创 20 年新高。国内万盛发案与企业债危机令 VN 指数下跌三分之一，存款利率升至 9–10%。',
    },
    fallback: { vn: -32.8, us: -16.4, gold: 3.5, btc: -62.9, usd: 3.8, dep: 7.2 },
  },
  {
    id: 'y2023',
    from: '2022-12',
    to: '2023-12',
    title: { vi: 'Năm 2023: hồi phục sau đáy', en: '2023: the rebound', zh: '2023 年：触底反弹' },
    story: {
      vi: 'NHNN giảm lãi suất điều hành 4 lần, Bitcoin hồi phục mạnh nhờ kỳ vọng ETF, cổ phiếu Mỹ tăng nhờ làn sóng AI.',
      en: 'The State Bank cut its policy rate four times, Bitcoin rebounded on ETF hopes and US stocks rallied on the AI wave.',
      zh: '越南国家银行四次降息，比特币因 ETF 预期强劲反弹，美股受 AI 浪潮推动上涨。',
    },
    fallback: { vn: 12.2, us: 28.3, gold: 16.8, btc: 163.7, usd: 3.3, dep: 5.3 },
  },
  {
    id: 'y2025',
    from: '2024-12',
    to: '2025-12',
    title: { vi: 'Năm 2025: vàng lập đỉnh, VN-Index tăng kỷ lục', en: '2025: record gold and a record VN-Index', zh: '2025 年：黄金创新高，VN 指数大涨' },
    story: {
      vi: 'Ngân hàng trung ương mua vàng kỷ lục, vàng tăng hơn 60%. VN-Index tăng hơn 500 điểm, chốt năm 1.784 điểm, cao nhất lịch sử. Bitcoin lập đỉnh tháng 10 rồi giảm.',
      en: 'Record central-bank buying lifted gold by more than 60%. The VN-Index gained over 500 points to close at an all-time high of 1,784. Bitcoin peaked in October, then fell.',
      zh: '央行创纪录购金，金价上涨逾 60%。VN 指数上涨 500 多点，以 1,784 点的历史新高收官。比特币 10 月见顶后回落。',
    },
    fallback: { vn: 40.9, us: 20.6, gold: 70.6, btc: -2.9, usd: 3.7, dep: 5.0 },
  },
];

/* ─────────────── Kịch bản giả định (mô hình nhân tố) ─────────────── */

export interface MacroShockDelta {
  /** Thay đổi lãi suất điều hành (điểm phần trăm). */
  rate: number;
  /** Thay đổi lạm phát (điểm phần trăm). */
  cpi: number;
  /** Thay đổi tỷ giá USD/VND (%; dương = VND mất giá). */
  fx: number;
}

export interface HypoScenario {
  id: string;
  title: Tri;
  story: Tri;
  delta: MacroShockDelta;
  /** Tác động trong 3 tháng (%) với đúng delta ở trên. */
  impacts: Record<MacroAssetKey, number>;
}

export const HYPO_SCENARIOS: HypoScenario[] = [
  {
    id: 'fed_hike',
    title: { vi: 'Fed tăng lãi suất mạnh', en: 'Aggressive Fed hikes', zh: '美联储激进加息' },
    story: { vi: 'Lạm phát Mỹ quay lại, Fed tăng 1 điểm phần trăm, USD mạnh lên, vốn rút khỏi thị trường mới nổi.', en: 'US inflation returns, the Fed hikes by 1 point, the dollar strengthens and money leaves emerging markets.', zh: '美国通胀回升，美联储加息 1 个百分点，美元走强，资金撤离新兴市场。' },
    delta: { rate: 1, cpi: 0.5, fx: 4 },
    impacts: { vn: -12, us: -9, gold: -4, btc: -22, usd: 4, dep: 1.3 },
  },
  {
    id: 'oil_shock',
    title: { vi: 'Giá dầu tăng vọt, lạm phát đình trệ', en: 'Oil spike and stagflation', zh: '油价飙升与滞胀' },
    story: { vi: 'Xung đột làm giá dầu tăng 50%, chi phí vận tải đội lên, tăng trưởng chậm lại trong khi giá cả leo thang.', en: 'Conflict lifts oil by 50%, freight costs soar and growth slows while prices climb.', zh: '冲突令油价上涨 50%，运费飙升，经济增长放缓而物价上涨。' },
    delta: { rate: 0.5, cpi: 2.5, fx: 2.5 },
    impacts: { vn: -10, us: -8, gold: 10, btc: -12, usd: 2.5, dep: 1.3 },
  },
  {
    id: 'vnd_pressure',
    title: { vi: 'Áp lực tỷ giá và lạm phát trong nước', en: 'Domestic currency and inflation pressure', zh: '国内汇率与通胀压力' },
    story: { vi: 'USD/VND tăng 5%, NHNN nâng lãi suất để giữ tỷ giá, người dân chuyển sang vàng và đô la.', en: 'USD/VND rises 5%, the State Bank raises rates to defend the currency, and households move into gold and dollars.', zh: '美元/越南盾上涨 5%，国家银行加息稳汇率，居民转向黄金和美元。' },
    delta: { rate: 1, cpi: 2, fx: 5 },
    impacts: { vn: -8, us: 3, gold: 8, btc: 2, usd: 5, dep: 1.5 },
  },
  {
    id: 'liquidity_crunch',
    title: { vi: 'Khủng hoảng thanh khoản toàn cầu', en: 'Global liquidity crunch', zh: '全球流动性危机' },
    story: { vi: 'Một định chế lớn đổ vỡ, mọi người bán tài sản rủi ro để lấy tiền mặt; ngân hàng trung ương phải hạ lãi suất khẩn cấp.', en: 'A big institution fails, everyone sells risky assets for cash, and central banks cut rates in an emergency.', zh: '大型机构倒闭，人人抛售风险资产换现金，央行紧急降息。' },
    delta: { rate: -1, cpi: -0.5, fx: 3 },
    impacts: { vn: -25, us: -20, gold: 3, btc: -40, usd: 3, dep: 1.2 },
  },
  {
    id: 'ai_boom',
    title: { vi: 'Bùng nổ năng suất AI, hạ cánh mềm', en: 'AI productivity boom, soft landing', zh: 'AI 生产力繁荣，经济软着陆' },
    story: { vi: 'AI nâng năng suất, lạm phát hạ nhiệt, ngân hàng trung ương nới lỏng dần, tài sản rủi ro tăng giá.', en: 'AI lifts productivity, inflation cools, central banks ease gradually and risky assets rally.', zh: 'AI 提升生产力，通胀降温，央行逐步宽松，风险资产上涨。' },
    delta: { rate: -0.5, cpi: -0.5, fx: -1 },
    impacts: { vn: 12, us: 15, gold: 2, btc: 25, usd: -1, dep: 1.2 },
  },
  {
    id: 'ftse_upgrade',
    title: { vi: 'Nâng hạng thị trường, vốn ngoại đổ vào', en: 'Market upgrade, foreign inflows', zh: '市场升级，外资流入' },
    story: { vi: 'Chứng khoán Việt Nam được nâng hạng lên thị trường mới nổi, quỹ chỉ số ngoại giải ngân, VND lên giá nhẹ.', en: 'Vietnam is upgraded to emerging-market status, foreign index funds buy in and the dong firms slightly.', zh: '越南股市升级为新兴市场，外国指数基金买入，越南盾小幅升值。' },
    delta: { rate: 0, cpi: 0, fx: -1.5 },
    impacts: { vn: 18, us: -1.5, gold: -1.5, btc: 0, usd: -1.5, dep: 1.2 },
  },
];

/**
 * Hệ số nhạy (β) viết tay cho phần vượt ngoài kịch bản: % thay đổi tài sản trong 3 tháng
 * khi lãi suất +1 điểm %, lạm phát +1 điểm %, tỷ giá USD/VND +1%. Đây là giả định minh họa
 * theo hướng tác động được ghi nhận trong nghiên cứu (Chen, Roll & Ross 1986), không phải ước lượng hồi quy.
 */
export const FACTOR_BETAS: Record<MacroAssetKey, { rate: number; cpi: number; fx: number }> = {
  vn: { rate: -4, cpi: -1.5, fx: -1.2 },
  us: { rate: -3.5, cpi: -1, fx: 1 },
  gold: { rate: -1.5, cpi: 2, fx: 1 },
  btc: { rate: -8, cpi: -1, fx: 1 },
  usd: { rate: 0.3, cpi: 0, fx: 1 },
  dep: { rate: 0.25, cpi: 0, fx: 0 },
};

/* ─────────────── Câu đố ─────────────── */

export interface TriQuizItem {
  q: Tri;
  options: Tri[];
  correct: number;
  why: Tri;
}

export const MACRO_QUIZZES: Record<MacroModuleId, TriQuizItem[]> = {
  data: [
    {
      q: { vi: 'Tương quan giữa hai tài sản bằng −0,5 nghĩa là gì?', en: 'What does a correlation of −0.5 between two assets mean?', zh: '两类资产相关系数为 −0.5 意味着什么？' },
      options: [
        { vi: 'Một tài sản luôn lỗ khi tài sản kia lời', en: 'One always loses when the other gains', zh: '一个涨另一个必跌' },
        { vi: 'Chúng có xu hướng đi ngược chiều nhau, nhưng không phải lúc nào cũng vậy', en: 'They tend to move in opposite directions, but not always', zh: '两者倾向反向变动，但并非总是如此' },
        { vi: 'Tài sản kia lời bằng một nửa', en: 'The other earns half as much', zh: '另一个收益为一半' },
      ],
      correct: 1,
      why: { vi: 'Tương quan đo mức cùng chiều trung bình, từ −1 đến 1. −0,5 là ngược chiều vừa phải: ghép hai tài sản này làm dao động danh mục giảm rõ.', en: 'Correlation measures average co-movement from −1 to 1. −0.5 is moderately opposite: combining them clearly dampens portfolio swings.', zh: '相关系数衡量平均同向程度，范围 −1 到 1。−0.5 为中度反向：组合二者能明显降低波动。' },
    },
    {
      q: { vi: 'Vì sao lợi suất kép (CAGR) thường thấp hơn lợi suất bình quân số học?', en: 'Why is the compound annual growth rate usually below the arithmetic average return?', zh: '为什么年复合增长率通常低于算术平均收益率？' },
      options: [
        { vi: 'Vì có phí giao dịch', en: 'Because of trading fees', zh: '因为有交易费用' },
        { vi: 'Vì biến động: lỗ 50% rồi lời 50% vẫn mất 25%', en: 'Because of volatility: −50% then +50% still leaves you down 25%', zh: '因为波动：先跌 50% 再涨 50% 仍亏 25%' },
        { vi: 'Vì lạm phát', en: 'Because of inflation', zh: '因为通胀' },
      ],
      correct: 1,
      why: { vi: 'CAGR ≈ bình quân số học − σ²/2. Tài sản càng biến động, khoảng cách càng lớn; với Bitcoin khoảng cách này rất lớn.', en: 'CAGR ≈ arithmetic mean − σ²/2. The more volatile the asset, the wider the gap; for Bitcoin it is huge.', zh: '复合增长率 ≈ 算术平均 − σ²/2。资产越波动差距越大，比特币尤其明显。' },
    },
    {
      q: { vi: 'Mức sụt giảm lớn nhất (max drawdown) đo điều gì?', en: 'What does maximum drawdown measure?', zh: '最大回撤衡量什么？' },
      options: [
        { vi: 'Mức giảm từ đỉnh xuống đáy tệ nhất trong giai đoạn', en: 'The worst peak-to-trough fall in the period', zh: '期间从峰值到谷底的最大跌幅' },
        { vi: 'Tháng lỗ nhiều nhất', en: 'The worst single month', zh: '亏损最多的单月' },
        { vi: 'Độ lệch chuẩn của lợi suất', en: 'The standard deviation of returns', zh: '收益率的标准差' },
      ],
      correct: 0,
      why: { vi: 'Max drawdown cho biết nếu mua đúng đỉnh và bán đúng đáy thì mất bao nhiêu: thước đo rủi ro mà nhà đầu tư cảm nhận rõ nhất.', en: 'Maximum drawdown shows what you lose buying at the peak and selling at the bottom: the risk investors feel most.', zh: '最大回撤显示在最高点买入、最低点卖出会亏多少，是投资者最能切身感受的风险。' },
    },
  ],
  frontier: [
    {
      q: { vi: 'Biên hiệu quả là tập hợp các danh mục…', en: 'The efficient frontier is the set of portfolios that…', zh: '有效前沿是指哪些组合的集合？' },
      options: [
        { vi: 'có lợi suất cao nhất ứng với từng mức rủi ro', en: 'give the highest return for each level of risk', zh: '在每个风险水平下收益最高' },
        { vi: 'không bao giờ lỗ', en: 'never lose money', zh: '永不亏损' },
        { vi: 'chia đều tiền cho mọi tài sản', en: 'split money equally across assets', zh: '资金在各资产间平均分配' },
      ],
      correct: 0,
      why: { vi: 'Danh mục nằm dưới biên là kém hiệu quả: có cách khác cùng rủi ro mà lời hơn, hoặc cùng lời mà rủi ro thấp hơn.', en: 'A portfolio below the frontier is inefficient: another mix offers more return for the same risk, or less risk for the same return.', zh: '位于前沿下方的组合效率低：存在同等风险收益更高、或同等收益风险更低的组合。' },
    },
    {
      q: { vi: 'Tỷ số Sharpe bằng…', en: 'The Sharpe ratio equals…', zh: '夏普比率等于…' },
      options: [
        { vi: '(Lợi suất danh mục − lãi suất phi rủi ro) ÷ độ biến động', en: '(portfolio return − risk-free rate) ÷ volatility', zh: '（组合收益 − 无风险利率）÷ 波动率' },
        { vi: 'Lợi suất ÷ số tài sản', en: 'return ÷ number of assets', zh: '收益 ÷ 资产数量' },
        { vi: 'Mức lỗ lớn nhất ÷ vốn', en: 'worst loss ÷ capital', zh: '最大亏损 ÷ 本金' },
      ],
      correct: 0,
      why: { vi: 'Sharpe đo phần lời vượt gửi tiết kiệm trên mỗi đơn vị rủi ro. Ở đây lãi suất phi rủi ro là lãi tiết kiệm 12 tháng.', en: 'Sharpe measures excess return over deposits per unit of risk. Here the risk-free rate is the 12-month deposit rate.', zh: '夏普比率衡量每单位风险获得的超额收益。此处无风险利率为 12 个月定存利率。' },
    },
    {
      q: { vi: 'Điểm yếu lớn nhất của tối ưu hóa Markowitz trong thực tế là gì?', en: "What is Markowitz optimisation's biggest practical weakness?", zh: '马科维茨优化在实践中最大的弱点是什么？' },
      options: [
        { vi: 'Rất nhạy với ước lượng lợi suất kỳ vọng: đổi đầu vào chút ít, tỷ trọng tối ưu đổi hẳn', en: 'It is very sensitive to expected-return estimates: small input changes flip the optimal weights', zh: '对预期收益估计极为敏感：输入稍变，最优权重大变' },
        { vi: 'Không tính được với hơn 3 tài sản', en: 'It cannot handle more than 3 assets', zh: '无法处理 3 种以上资产' },
        { vi: 'Bỏ qua tương quan', en: 'It ignores correlation', zh: '忽略相关性' },
      ],
      correct: 0,
      why: { vi: 'Michaud (1989) gọi đây là "cỗ máy phóng đại sai số". Vì vậy bài này cho bạn đổi giữa lợi suất lịch sử và giả định thận trọng để thấy tỷ trọng nhảy ra sao.', en: 'Michaud (1989) called it an "error maximiser". That is why this lesson lets you switch between historical and conservative return assumptions.', zh: 'Michaud（1989）称其为"误差放大器"。因此本课允许你在历史收益与保守假设之间切换。' },
    },
  ],
  riskparity: [
    {
      q: { vi: 'Danh mục 60% cổ phiếu, 40% tiết kiệm: phần lớn rủi ro đến từ đâu?', en: 'In a 60% stocks / 40% deposits portfolio, where does most of the risk come from?', zh: '60% 股票 / 40% 存款的组合，大部分风险来自哪里？' },
      options: [
        { vi: 'Gần như toàn bộ từ cổ phiếu', en: 'Almost entirely from stocks', zh: '几乎全部来自股票' },
        { vi: 'Chia đều 60/40', en: 'Split 60/40', zh: '按 60/40 分配' },
        { vi: 'Phần lớn từ tiết kiệm', en: 'Mostly from deposits', zh: '主要来自存款' },
      ],
      correct: 0,
      why: { vi: 'Tiết kiệm gần như không dao động, nên cổ phiếu gánh hơn 95% rủi ro dù chỉ chiếm 60% tiền. Đó là lý do Risk Parity ra đời.', en: 'Deposits barely move, so stocks carry over 95% of the risk with only 60% of the money. That is why risk parity exists.', zh: '存款几乎不波动，股票仅占 60% 资金却承担逾 95% 风险，这正是风险平价诞生的原因。' },
    },
    {
      q: { vi: 'Danh mục ngang bằng rủi ro (ERC) đặt tỷ trọng sao cho…', en: 'An equal risk contribution portfolio sets weights so that…', zh: '风险平价（ERC）组合设定权重使得…' },
      options: [
        { vi: 'mỗi tài sản đóng góp cùng một phần vào rủi ro danh mục', en: 'each asset contributes the same share of portfolio risk', zh: '每类资产对组合风险的贡献相同' },
        { vi: 'mỗi tài sản có cùng số tiền', en: 'each asset holds the same amount of money', zh: '每类资产金额相同' },
        { vi: 'lợi suất là cao nhất', en: 'return is maximised', zh: '收益最大化' },
      ],
      correct: 0,
      why: { vi: 'Đóng góp rủi ro RCᵢ = wᵢ·(Σw)ᵢ/σ_p có tính cả tương quan; ERC làm mọi RCᵢ bằng nhau (Maillard, Roncalli & Teïletche 2010).', en: 'Risk contribution RCᵢ = wᵢ·(Σw)ᵢ/σ_p includes correlation; ERC makes every RCᵢ equal (Maillard, Roncalli & Teïletche 2010).', zh: '风险贡献 RCᵢ = wᵢ·(Σw)ᵢ/σ_p 已考虑相关性；ERC 使各 RCᵢ 相等（Maillard 等，2010）。' },
    },
    {
      q: { vi: 'Vì sao nhiều nhà đầu tư chỉ dùng nửa Kelly?', en: 'Why do many investors use only half Kelly?', zh: '为什么很多投资者只用半凯利？' },
      options: [
        { vi: 'Ước lượng lợi suất có sai số; nửa Kelly giữ khoảng 3/4 tăng trưởng mà rủi ro chỉ còn một nửa', en: 'Return estimates are noisy; half Kelly keeps about 3/4 of the growth with half the risk', zh: '收益估计有误差；半凯利保留约 3/4 增长而风险减半' },
        { vi: 'Vì luật cấm dùng Kelly đầy đủ', en: 'Because full Kelly is illegal', zh: '因为法律禁止全凯利' },
        { vi: 'Vì Kelly đầy đủ luôn lỗ', en: 'Because full Kelly always loses', zh: '因为全凯利必亏' },
      ],
      correct: 0,
      why: { vi: 'g(f) là parabol: tại f*/2, tăng trưởng đạt 75% mức tối đa nhưng độ biến động giảm một nửa. Đặt cược quá Kelly (f > 2f*) làm tăng trưởng kép âm.', en: 'g(f) is a parabola: at f*/2 growth is 75% of the maximum with half the volatility. Betting beyond 2f* makes compound growth negative.', zh: 'g(f) 为抛物线：f*/2 时增长为最大值的 75%，波动减半。超过 2f* 则复利增长为负。' },
    },
  ],
  var: [
    {
      q: { vi: 'VaR 95% một tháng bằng 8% nghĩa là gì?', en: 'What does a one-month 95% VaR of 8% mean?', zh: '一个月 95% VaR 为 8% 是什么意思？' },
      options: [
        { vi: 'Trong 95% số tháng, mức lỗ không vượt quá 8%', en: 'In 95% of months the loss does not exceed 8%', zh: '95% 的月份亏损不超过 8%' },
        { vi: 'Lỗ tối đa có thể là 8%', en: 'The most you can ever lose is 8%', zh: '最多只会亏 8%' },
        { vi: 'Lời 95% với xác suất 8%', en: 'A 95% gain with 8% probability', zh: '8% 概率赚 95%' },
      ],
      correct: 0,
      why: { vi: 'VaR không nói gì về 5% tháng tệ nhất. CVaR (Expected Shortfall) mới đo mức lỗ trung bình trong phần đuôi đó, và Basel III đã chuyển sang dùng ES 97,5%.', en: 'VaR says nothing about the worst 5% of months. CVaR (Expected Shortfall) measures the average loss in that tail, and Basel III moved to 97.5% ES.', zh: 'VaR 不反映最差 5% 月份的情况。CVaR（预期短缺）衡量该尾部的平均损失，巴塞尔 III 已改用 97.5% ES。' },
    },
    {
      q: { vi: 'Khi lợi suất có đuôi dày (nhiều cú sập hơn phân phối chuẩn), VaR tham số thường…', en: 'When returns have fat tails, the parametric (normal) VaR usually…', zh: '当收益呈厚尾分布时，参数法（正态）VaR 通常…' },
      options: [
        { vi: 'đánh giá thấp rủi ro ở độ tin cậy 99%', en: 'understates risk at 99% confidence', zh: '在 99% 置信度下低估风险' },
        { vi: 'đánh giá quá cao mọi lúc', en: 'always overstates risk', zh: '总是高估风险' },
        { vi: 'không đổi', en: 'stays exact', zh: '保持准确' },
      ],
      correct: 0,
      why: { vi: 'Phân phối chuẩn coi cú sập lớn là cực hiếm. Cornish–Fisher và VaR lịch sử phản ánh đuôi dày tốt hơn.', en: 'The normal distribution treats big crashes as extremely rare. Cornish–Fisher and historical VaR capture fat tails better.', zh: '正态分布把大跌视为极罕见事件。Cornish–Fisher 和历史法 VaR 更能反映厚尾。' },
    },
    {
      q: { vi: 'Kiểm định Kupiec cho p-value 0,01. Kết luận?', en: 'The Kupiec test gives a p-value of 0.01. What do you conclude?', zh: 'Kupiec 检验 p 值为 0.01，结论是？' },
      options: [
        { vi: 'Số lần vượt VaR khác xa kỳ vọng: mô hình VaR không đạt', en: 'Breaches differ greatly from what was expected: the VaR model fails', zh: '突破次数与预期差距显著：VaR 模型不合格' },
        { vi: 'Mô hình hoàn hảo', en: 'The model is perfect', zh: '模型完美' },
        { vi: 'Danh mục lỗ 1%', en: 'The portfolio lost 1%', zh: '组合亏损 1%' },
      ],
      correct: 0,
      why: { vi: 'p-value < 0,05 nghĩa là bác bỏ giả thuyết "tỷ lệ vượt đúng bằng 1 − độ tin cậy". Ngân hàng phải tăng vốn dự phòng khi mô hình rơi vào vùng đỏ.', en: 'A p-value below 0.05 rejects "the breach rate equals 1 − confidence". Banks must hold more capital when their model lands in the red zone.', zh: 'p 值低于 0.05 即拒绝"突破率等于 1 − 置信度"的假设。模型落入红区时银行须追加资本。' },
    },
  ],
  montecarlo: [
    {
      q: { vi: 'Dải P5–P95 trong biểu đồ quạt cho biết gì?', en: 'What does the P5–P95 band in the fan chart show?', zh: '扇形图中的 P5–P95 区间表示什么？' },
      options: [
        { vi: '90% số kịch bản mô phỏng nằm trong dải này', en: '90% of the simulated futures fall inside it', zh: '90% 的模拟情景落在此区间内' },
        { vi: 'Lãi suất từ 5% đến 95%', en: 'Interest rates from 5% to 95%', zh: '利率从 5% 到 95%' },
        { vi: 'Kết quả chắc chắn xảy ra', en: 'Guaranteed outcomes', zh: '确定会发生的结果' },
      ],
      correct: 0,
      why: { vi: 'Mỗi đường là một tương lai có thể. Phân vị 5 là kịch bản xấu mà chỉ 5% tương lai tệ hơn.', en: 'Each path is one possible future. The 5th percentile is a bad case that only 5% of futures beat to the downside.', zh: '每条路径代表一种可能的未来。第 5 百分位是只有 5% 情景更差的坏情况。' },
    },
    {
      q: { vi: 'Phương pháp bootstrap khác giả định phân phối chuẩn ở đâu?', en: 'How does bootstrapping differ from assuming normal returns?', zh: '自助法（bootstrap）与正态假设有何不同？' },
      options: [
        { vi: 'Rút ngẫu nhiên các tháng lợi suất có thật nên giữ được cú sập và đuôi dày', en: 'It resamples real historical months, keeping crashes and fat tails', zh: '随机抽取真实历史月份收益，保留暴跌与厚尾' },
        { vi: 'Luôn cho kết quả tốt hơn', en: 'It always gives better results', zh: '结果总是更好' },
        { vi: 'Không dùng dữ liệu', en: 'It uses no data', zh: '不使用数据' },
      ],
      correct: 0,
      why: { vi: 'Bootstrap (Efron 1979) không cần giả định hình dạng phân phối, nhưng chỉ biết những gì đã xảy ra trong mẫu.', en: 'The bootstrap (Efron 1979) needs no distributional assumption, but it only knows what happened in the sample.', zh: '自助法（Efron 1979）无需假设分布形态，但只知道样本中发生过的事。' },
    },
    {
      q: { vi: 'Vì sao nên xem kết quả theo "sức mua hôm nay"?', en: 'Why look at results in "today\'s money"?', zh: '为什么要按"今日购买力"看结果？' },
      options: [
        { vi: 'Lạm phát 3,5%/năm làm 1 tỷ sau 20 năm chỉ còn mua được khoảng 500 triệu hôm nay', en: 'At 3.5% inflation, 1 billion in 20 years buys only about 500 million of today\'s goods', zh: '通胀 3.5% 时，20 年后的 10 亿只相当于今天约 5 亿的购买力' },
        { vi: 'Vì ngân hàng yêu cầu', en: 'Because banks require it', zh: '因为银行要求' },
        { vi: 'Vì giá trị danh nghĩa luôn sai', en: 'Because nominal values are always wrong', zh: '因为名义值总是错误的' },
      ],
      correct: 0,
      why: { vi: '1,035^20 ≈ 1,99: giá cả gần gấp đôi sau 20 năm. Mục tiêu hưu trí phải tính bằng tiền thực.', en: '1.035^20 ≈ 1.99: prices roughly double in 20 years. Retirement goals must be set in real money.', zh: '1.035^20 ≈ 1.99：20 年后物价约翻倍。退休目标须按实际购买力设定。' },
    },
  ],
  stress: [
    {
      q: { vi: 'Năm 2022, tài sản nào giữ giá tốt nhất trong danh mục người Việt?', en: 'In 2022, which asset held up best for a Vietnamese investor?', zh: '2022 年，对越南投资者而言哪类资产最保值？' },
      options: [
        { vi: 'Tiết kiệm VND và đô la Mỹ', en: 'VND deposits and US dollars', zh: '越南盾存款和美元' },
        { vi: 'Bitcoin', en: 'Bitcoin', zh: '比特币' },
        { vi: 'VN-Index', en: 'VN-Index', zh: 'VN 指数' },
      ],
      correct: 0,
      why: { vi: 'VN-Index mất khoảng 33%, Bitcoin mất hơn 60%, trong khi tiết kiệm lời hơn 7% và USD lên gần 4% so với VND.', en: 'The VN-Index lost about 33% and Bitcoin over 60%, while deposits earned over 7% and the dollar gained almost 4% on the dong.', zh: 'VN 指数下跌约 33%，比特币跌逾 60%，而存款收益超 7%，美元对越南盾升值近 4%。' },
    },
    {
      q: { vi: 'Trong mô hình nhân tố, β_rate của cổ phiếu âm nghĩa là gì?', en: 'In the factor model, what does a negative rate beta for stocks mean?', zh: '因子模型中股票的利率 β 为负意味着什么？' },
      options: [
        { vi: 'Lãi suất tăng thì cổ phiếu có xu hướng giảm', en: 'When rates rise, stocks tend to fall', zh: '利率上升时股票倾向下跌' },
        { vi: 'Cổ phiếu không liên quan lãi suất', en: 'Stocks are unrelated to rates', zh: '股票与利率无关' },
        { vi: 'Cổ phiếu luôn tăng', en: 'Stocks always rise', zh: '股票总是上涨' },
      ],
      correct: 0,
      why: { vi: 'Lãi suất cao làm tăng chi phí vốn và giảm giá trị hiện tại của lợi nhuận tương lai, nên định giá cổ phiếu thấp xuống.', en: 'Higher rates raise the cost of capital and lower the present value of future profits, so valuations fall.', zh: '利率上升推高资本成本、降低未来利润现值，从而压低估值。' },
    },
    {
      q: { vi: 'Vì sao ngân hàng phải kiểm tra sức chịu đựng ngoài VaR?', en: 'Why must banks run stress tests on top of VaR?', zh: '为什么银行在 VaR 之外还要做压力测试？' },
      options: [
        { vi: 'VaR dựa vào giai đoạn bình thường; kiểm tra sức chịu đựng hỏi "nếu điều hiếm gặp xảy ra thì sao"', en: 'VaR rests on normal times; stress tests ask "what if the rare thing happens"', zh: 'VaR 基于正常时期；压力测试回答"罕见事件发生会怎样"' },
        { vi: 'Vì VaR luôn sai', en: 'Because VaR is always wrong', zh: '因为 VaR 总是错的' },
        { vi: 'Để tính thuế', en: 'To compute taxes', zh: '为了计税' },
      ],
      correct: 0,
      why: { vi: 'Sau 2008, Fed (CCAR) và EBA bắt buộc ngân hàng chứng minh vẫn đủ vốn qua các kịch bản bất lợi nghiêm trọng.', en: 'After 2008 the Fed (CCAR) and the EBA required banks to show they stay solvent through severely adverse scenarios.', zh: '2008 年后，美联储（CCAR）和欧洲银行管理局要求银行证明在严重不利情景下仍资本充足。' },
    },
  ],
  backtest: [
    {
      q: { vi: 'Tái cân bằng định kỳ thực chất là…', en: 'Periodic rebalancing is essentially…', zh: '定期再平衡的本质是…' },
      options: [
        { vi: 'bán bớt tài sản đã tăng nhiều, mua thêm tài sản đã giảm', en: 'selling what has risen and buying what has fallen', zh: '卖出涨多的资产，买入下跌的资产' },
        { vi: 'mua thêm tài sản đang tăng', en: 'buying more of what is rising', zh: '加仓上涨的资产' },
        { vi: 'không làm gì', en: 'doing nothing', zh: '什么都不做' },
      ],
      correct: 0,
      why: { vi: 'Tái cân bằng giữ rủi ro đúng mức mục tiêu và tự động "mua thấp bán cao", nhưng tốn phí và có thể kém hơn khi một tài sản tăng mạnh liên tục.', en: 'Rebalancing keeps risk on target and automatically buys low and sells high, but it costs fees and can lag when one asset trends up for years.', zh: '再平衡使风险保持目标水平并自动低买高卖，但有交易成本，且在某资产持续上涨时可能落后。' },
    },
    {
      q: { vi: 'Rủi ro lớn nhất khi tin vào kết quả kiểm định lại là gì?', en: 'What is the biggest danger in trusting a backtest?', zh: '相信回测结果最大的风险是什么？' },
      options: [
        { vi: 'Quá khớp quá khứ: tương lai không lặp lại y hệt', en: 'Overfitting the past: the future will not repeat exactly', zh: '过度拟合历史：未来不会完全重演' },
        { vi: 'Máy tính tính sai', en: 'The computer miscalculates', zh: '计算机算错' },
        { vi: 'Không có rủi ro', en: 'There is none', zh: '没有风险' },
      ],
      correct: 0,
      why: { vi: 'Danh mục "tốt nhất" trong 10 năm qua thường là danh mục dồn vào tài sản vừa tăng mạnh nhất. Hãy kiểm tra nhiều giai đoạn và giữ giả định thận trọng.', en: 'The "best" portfolio of the last decade is usually the one that piled into the biggest winner. Test several periods and stay conservative.', zh: '过去十年"最佳"组合往往是重仓涨幅最大资产的组合。应检验多个时期并保持保守。' },
    },
    {
      q: { vi: 'Vì sao trang tính phí giao dịch 0,2% mỗi lần tái cân bằng?', en: 'Why does the page charge 0.2% on each rebalance?', zh: '为什么每次再平衡要扣 0.2% 交易费？' },
      options: [
        { vi: 'Phí môi giới, thuế bán và chênh lệch giá mua bán là có thật và ăn mòn lợi suất', en: 'Brokerage, sales tax and bid-ask spreads are real and eat into returns', zh: '经纪佣金、卖出税和买卖价差真实存在并侵蚀收益' },
        { vi: 'Để trang có doanh thu', en: 'So the site earns money', zh: '为了网站赚钱' },
        { vi: 'Không có lý do', en: 'No reason', zh: '没有理由' },
      ],
      correct: 0,
      why: { vi: 'Ở Việt Nam, bán cổ phiếu chịu thuế 0,1% cộng phí môi giới khoảng 0,15–0,25%; mua bán vàng miếng chênh lệch có thể vài triệu đồng mỗi lượng.', en: 'In Vietnam selling shares costs 0.1% tax plus roughly 0.15–0.25% brokerage; gold bars can carry a spread of several million dong per tael.', zh: '在越南卖出股票需缴 0.1% 税加约 0.15–0.25% 佣金；金条买卖差价每两可达数百万越南盾。' },
    },
  ],
};

/* ─────────────── FAQ ─────────────── */

export const MACRO_FAQ: { q: Tri; a: Tri }[] = [
  {
    q: { vi: 'Phòng Định lượng & Danh mục Vĩ mô dùng dữ liệu gì?', en: 'What data does the Quantitative Macro Portfolio Lab use?', zh: '量化宏观投资组合实验室使用哪些数据？' },
    a: {
      vi: 'Giá cuối tháng thật của VN-Index (VPS), S&P 500, vàng, Bitcoin và tỷ giá USD/VND (Yahoo Finance) từ năm 2014, cùng lãi suất tiết kiệm 12 tháng theo năm. Mọi tài sản quy về đồng Việt Nam. Khi chưa tải được, trang dùng bảng giá cuối năm 2013–2025.',
      en: 'Real month-end prices for the VN-Index (VPS), S&P 500, gold, Bitcoin and USD/VND (Yahoo Finance) since 2014, plus the 12-month deposit rate by year. Everything is converted to Vietnamese dong. If loading fails the page falls back to year-end prices for 2013–2025.',
      zh: '自 2014 年起 VN 指数（VPS）、标普 500、黄金、比特币及美元/越南盾（Yahoo Finance）的真实月末价格，以及各年 12 个月定存利率，全部折合越南盾。若加载失败，页面改用 2013–2025 年的年末价格。',
    },
  },
  {
    q: { vi: 'Có nên dùng kết quả ở đây để đầu tư thật không?', en: 'Should I invest real money based on these results?', zh: '可以据此进行真实投资吗？' },
    a: {
      vi: 'Không. Đây là công cụ học tập: lợi suất quá khứ không bảo đảm tương lai, và mô hình nào cũng có giả định. Hãy dùng để hiểu đánh đổi giữa lời và rủi ro, rồi tham khảo chuyên gia được cấp phép trước khi quyết định.',
      en: 'No. It is a learning tool: past returns do not guarantee the future and every model rests on assumptions. Use it to understand the risk–return trade-off and consult a licensed adviser before deciding.',
      zh: '不可以。这是学习工具：过往收益不代表未来，任何模型都有假设。请用它理解风险与收益的权衡，决策前咨询持牌顾问。',
    },
  },
  {
    q: { vi: 'Vì sao vàng ở đây khác giá vàng SJC?', en: 'Why does gold here differ from the SJC price?', zh: '为什么这里的黄金与 SJC 金价不同？' },
    a: {
      vi: 'Trang dùng giá vàng thế giới quy đổi VND để có chuỗi dài, đều tháng. Vàng miếng SJC còn cộng phần chênh lệch trong nước, có lúc lên tới 15–20 triệu đồng/lượng (2022–2024) rồi thu hẹp. Xem giá SJC từng ngày tại trang Giá vàng.',
      en: 'The page uses the world gold price in dong for a long, regular monthly series. SJC bars add a domestic premium that reached 15–20 million dong per tael in 2022–2024 before narrowing. See daily SJC prices on the Gold page.',
      zh: '本页使用折合越南盾的国际金价，以获得长期、规则的月度序列。SJC 金条另含国内溢价，2022–2024 年曾达每两 1,500–2,000 万越南盾后收窄。每日 SJC 金价见金价页面。',
    },
  },
  {
    q: { vi: 'Sharpe, VaR, Risk Parity, Kelly học ở đâu thêm?', en: 'Where can I learn more about Sharpe, VaR, risk parity and Kelly?', zh: '在哪里进一步学习夏普、VaR、风险平价和凯利？' },
    a: {
      vi: 'Bài gốc: Markowitz (1952) Journal of Finance; Sharpe (1966) Journal of Business; RiskMetrics Technical Document (1996); Kupiec (1995) Journal of Derivatives; Maillard, Roncalli & Teïletche (2010) Journal of Portfolio Management; Kelly (1956) Bell System Technical Journal. Giáo trình CFA Level I–III phần Portfolio Management.',
      en: 'Original papers: Markowitz (1952) Journal of Finance; Sharpe (1966) Journal of Business; the RiskMetrics Technical Document (1996); Kupiec (1995) Journal of Derivatives; Maillard, Roncalli & Teïletche (2010) Journal of Portfolio Management; Kelly (1956) Bell System Technical Journal. The CFA Level I–III portfolio management readings.',
      zh: '原始文献：Markowitz（1952）《金融学杂志》；Sharpe（1966）《商业杂志》；RiskMetrics 技术文档（1996）；Kupiec（1995）《衍生品杂志》；Maillard、Roncalli 与 Teïletche（2010）《投资组合管理杂志》；Kelly（1956）《贝尔系统技术杂志》。以及 CFA 一至三级投资组合管理教材。',
    },
  },
  {
    q: { vi: 'Danh mục và tiến độ của tôi có được lưu không?', en: 'Are my portfolio and progress saved?', zh: '我的组合与进度会保存吗？' },
    a: {
      vi: 'Có, lưu ngay trên trình duyệt của bạn (không gửi lên máy chủ). Danh mục bạn chỉnh ở một bài sẽ dùng chung cho cả 7 bài. Báo cáo kiểm tra sức chịu đựng có thể lưu lại bằng 15 điểm VNE.',
      en: 'Yes, in your own browser (nothing is sent to a server). The portfolio you set in one lesson is shared by all seven. Stress-test reports can be saved for 15 VNE points.',
      zh: '会，保存在你的浏览器中（不上传服务器）。你在任一课设置的组合在全部 7 课中共享。压力测试报告可花 15 VNE 积分保存。',
    },
  },
];

export const MACRO_DISCLAIMER: Tri = {
  vi: 'Công cụ học tập, không phải khuyến nghị đầu tư. Lợi suất quá khứ không bảo đảm kết quả tương lai.',
  en: 'A learning tool, not investment advice. Past returns do not guarantee future results.',
  zh: '学习工具，非投资建议。过往收益不代表未来表现。',
};
