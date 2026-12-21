/**
 * Nội dung tĩnh của Phòng Thí nghiệm Marketing (/mo-phong/marketing-sim/): 8 bài, câu đố, FAQ.
 * Danh sách slug phải khớp api/ssr_render.php (khối 4e) và api/sitemap.php (tests/marketing_sim.test.mjs kiểm).
 */
import type { Tri } from './mkData.ts';

export type MkModuleId = 'unit' | 'auction' | 'ab' | 'uplift' | 'mmm' | 'budget' | 'attribution' | 'cohort';

export interface MkModuleMeta {
  id: MkModuleId;
  slug: string;
  minutes: number;
  title: Tri;
  summary: Tri;
}

export const MK_MODULES: MkModuleMeta[] = [
  {
    id: 'unit',
    slug: 'kinh-te-don-vi-roas-poas',
    minutes: 8,
    title: { vi: 'Kinh tế đơn vị trên sàn: phí sàn, ROAS hòa vốn và POAS', en: 'Marketplace unit economics: fees, break-even ROAS and POAS', zh: '平台单位经济：平台费、保本 ROAS 与 POAS' },
    summary: {
      vi: 'Tính từng đồng của một đơn hàng trên Shopee, TikTok Shop, Lazada và website riêng theo biểu phí 2026: phí cố định, phí giao dịch, voucher, affiliate, hoàn hàng. Tìm ROAS hòa vốn và thấy vì sao ROAS 4 vẫn có thể lỗ.',
      en: 'Trace every dong of one order on Shopee, TikTok Shop, Lazada and your own site with 2026 fee schedules: fixed fees, transaction fees, vouchers, affiliates and returns. Find the break-even ROAS and see why a ROAS of 4 can still lose money.',
      zh: '按 2026 年费率逐项拆解 Shopee、TikTok Shop、Lazada 与自有网站上一笔订单的每一分钱：固定费、交易费、优惠券、联盟佣金与退货。求出保本 ROAS，看清为何 ROAS 为 4 仍可能亏损。',
    },
  },
  {
    id: 'auction',
    slug: 'dau-gia-quang-cao-gsp',
    minutes: 8,
    title: { vi: 'Đấu giá quảng cáo: GSP, điểm chất lượng và giá thầu tối ưu', en: 'Ad auctions: GSP, quality score and the optimal bid', zh: '广告竞价：GSP、质量得分与最优出价' },
    summary: {
      vi: 'Vào phiên đấu giá từ khóa với 5 đối thủ: hạng quảng cáo = giá thầu × điểm chất lượng, giá mỗi click theo luật GSP so với VCG. Dò giá thầu đem lại lợi nhuận cao nhất và thấy vì sao đặt đúng giá trị click không phải là tối ưu.',
      en: 'Enter a keyword auction against five rivals: ad rank = bid × quality score, cost per click under GSP versus VCG. Search for the most profitable bid and see why bidding your true click value is not optimal.',
      zh: '与 5 个对手参加关键词竞价：广告排名 = 出价 × 质量得分，比较 GSP 与 VCG 规则下的单次点击费用。搜索利润最高的出价，理解为何按真实点击价值出价并非最优。',
    },
  },
  {
    id: 'ab',
    slug: 'thu-nghiem-ab-email',
    minutes: 10,
    title: { vi: 'Thử nghiệm A/B trên 64.000 khách thật: ý nghĩa thống kê, cỡ mẫu, bẫy nhìn trộm', en: 'A/B testing on 64,000 real customers: significance, sample size and peeking', zh: '基于 64,000 名真实客户的 A/B 测试：显著性、样本量与偷看陷阱' },
    summary: {
      vi: 'Phân tích thí nghiệm email Hillstrom: kiểm định z và khoảng tin cậy cho tỷ lệ ghé web, mua hàng; kiểm định Welch cho doanh thu; kiểm tra lệch chia mẫu (SRM); xác suất Bayes. Rồi mô phỏng thói quen "xem kết quả mỗi ngày" để thấy dương tính giả tăng vọt.',
      en: 'Analyse the Hillstrom e-mail experiment: z-tests and confidence intervals for visits and purchases, a Welch test for revenue, a sample-ratio-mismatch check and Bayesian probabilities. Then simulate checking results every day and watch false positives soar.',
      zh: '分析 Hillstrom 邮件实验：访问率与购买率的 z 检验与置信区间、收入的 Welch 检验、样本比例失衡（SRM）检查与贝叶斯概率。再模拟"每天看结果"的习惯，看假阳性如何飙升。',
    },
  },
  {
    id: 'uplift',
    slug: 'uplift-nham-dung-khach',
    minutes: 9,
    title: { vi: 'Uplift: gửi cho ai thì thật sự tăng doanh số?', en: 'Uplift: who actually buys more because you contacted them?', zh: 'Uplift：联系谁才真正带来增量？' },
    summary: {
      vi: 'Tách hiệu quả tăng thêm của email theo từng nhóm khách thật, xếp hạng trên một nửa dữ liệu và kiểm tra trên nửa còn lại bằng đường Qini. So với cách quen thuộc "gửi cho khách hay mua nhất" và tính lợi nhuận theo chi phí mỗi lần gửi.',
      en: 'Split the incremental effect of e-mail by real customer group, rank on one half of the data and verify on the other with a Qini curve. Compare with the familiar "target the likeliest buyers" approach and price it per message sent.',
      zh: '按真实客户群拆分邮件的增量效果，在一半数据上排序、在另一半上用 Qini 曲线检验。与常见的"只发给最可能购买的人"做法比较，并按每次发送成本计算利润。',
    },
  },
  {
    id: 'mmm',
    slug: 'mmm-adstock-bao-hoa',
    minutes: 10,
    title: { vi: 'Marketing Mix Modeling: adstock, bão hòa và bài toán nhận dạng', en: 'Marketing mix modelling: adstock, saturation and identification', zh: '营销组合模型：广告存量、饱和与识别问题' },
    summary: {
      vi: 'Ước lượng một MMM thật (ridge + dò lưới độ trễ và ngưỡng bão hòa) trên 3 năm số liệu tuần của một thương hiệu mô phỏng có sẵn đáp án. Đổi nhiễu, độ tương quan giữa các kênh, bỏ biến mùa sự kiện để thấy khi nào mô hình tìm lại đúng sự thật và khi nào thì không.',
      en: 'Estimate a real MMM (ridge plus a grid search over carry-over and saturation) on three years of weekly data from a simulated brand whose true answer is known. Change the noise, channel correlation and event controls to see when the model recovers the truth and when it does not.',
      zh: '在一个已知真实答案的模拟品牌 3 年周度数据上估计真正的 MMM（岭回归 + 网格搜索衰减与饱和参数）。调整噪声、渠道相关性和节日控制变量，看模型何时能找回真相、何时不能。',
    },
  },
  {
    id: 'budget',
    slug: 'toi-uu-ngan-sach-dau-truong-cmo',
    minutes: 9,
    title: { vi: 'Tối ưu ngân sách theo ROAS biên và Đấu trường CMO', en: 'Budget optimisation by marginal ROAS and the CMO Arena', zh: '按边际 ROAS 优化预算与 CMO 竞技场' },
    summary: {
      vi: 'Chia ngân sách 6 kênh cho 5 ngành hàng theo đường cong bão hòa: kênh nào đã "no", kênh nào còn đói. Trình tối ưu cân bằng ROAS biên; sau đó chạy chiến dịch 4 tuần qua 7 cú sốc thị trường (Mega Sale, iOS, tăng phí sàn, khủng hoảng KOL) để nhận điểm VNE.',
      en: 'Split a six-channel budget for five industries along saturation curves: which channels are full and which are still hungry. The optimiser equalises marginal ROAS; then run a four-week campaign through seven market shocks (mega sale, iOS, fee hikes, KOL crisis) to earn VNE points.',
      zh: '按饱和曲线为 5 个行业分配 6 个渠道的预算：哪些渠道已"吃饱"、哪些仍有空间。优化器使边际 ROAS 相等；再在 7 种市场冲击（大促、iOS、平台涨费、KOL 危机）下运行 4 周活动赚取 VNE 积分。',
    },
  },
  {
    id: 'attribution',
    slug: 'phan-bo-da-diem-cham',
    minutes: 9,
    title: { vi: 'Phân bổ đa điểm chạm: last-click, Markov, Shapley so với sự thật', en: 'Multi-touch attribution: last-click, Markov and Shapley versus the truth', zh: '多触点归因：末次点击、马尔可夫、Shapley 与真相对比' },
    summary: {
      vi: 'Sinh 40.000 hành trình khách hàng qua 5 kênh với đóng góp tăng thêm thật đã biết, rồi chấm điểm 7 mô hình phân bổ. Thấy last-click "cướp công" của kênh đầu phễu ra sao và vì sao muốn biết sự thật vẫn phải thử nghiệm.',
      en: 'Generate 40,000 customer journeys across five channels with known true incremental effects, then score seven attribution models. See how last-click steals credit from upper-funnel channels and why only experiments reveal the truth.',
      zh: '生成 40,000 条经过 5 个渠道、真实增量贡献已知的客户旅程，再为 7 种归因模型打分。看末次点击如何"抢走"上层漏斗渠道的功劳，以及为何只有实验才能揭示真相。',
    },
  },
  {
    id: 'cohort',
    slug: 'cohort-ltv-rfm',
    minutes: 9,
    title: { vi: 'Cohort, giữ chân khách, LTV và phân khúc RFM', en: 'Cohorts, retention, LTV and RFM segments', zh: '同期群、留存、LTV 与 RFM 分群' },
    summary: {
      vi: 'Ước lượng mô hình sBG (Fader & Hardie) từ bảng cohort để dự báo khách còn ở lại và tính LTV đúng cách, so với công thức "tỷ lệ giữ chân không đổi" hay dùng. Tải CSV đơn hàng của bạn để dựng bảng cohort và phân khúc RFM ngay trên máy.',
      en: 'Fit the shifted-beta-geometric (sBG) model of Fader and Hardie to a cohort table to forecast survival and compute LTV properly, versus the common constant-retention formula. Upload your own order CSV to build cohorts and RFM segments on your device.',
      zh: '用同期群表拟合 Fader 与 Hardie 的 sBG 模型，预测留存并正确计算 LTV，与常用的"固定留存率"公式对比。上传你的订单 CSV，在本机生成同期群与 RFM 分群。',
    },
  },
];

export const moduleBySlug = (slug?: string): MkModuleMeta | undefined => MK_MODULES.find((m) => m.slug === slug);
export const moduleIndex = (id: MkModuleId): number => MK_MODULES.findIndex((m) => m.id === id);

export interface TriQuizItem {
  q: Tri;
  options: Tri[];
  correct: number;
  why: Tri;
}

export const MK_QUIZZES: Record<MkModuleId, TriQuizItem[]> = {
  unit: [
    {
      q: { vi: 'Biên đóng góp sau mọi phí là 25% doanh thu. ROAS hòa vốn là bao nhiêu?', en: 'Contribution after all fees is 25% of revenue. What is the break-even ROAS?', zh: '扣除所有费用后的贡献毛利为收入的 25%。保本 ROAS 是多少？' },
      options: [
        { vi: '2,5', en: '2.5', zh: '2.5' },
        { vi: '4', en: '4', zh: '4' },
        { vi: '1,25', en: '1.25', zh: '1.25' },
      ],
      correct: 1,
      why: { vi: 'ROAS hòa vốn = 1 / biên đóng góp = 1 / 0,25 = 4. Mỗi đồng quảng cáo phải mang về 4 đồng doanh thu mới hòa.', en: 'Break-even ROAS = 1 / contribution margin = 1 / 0.25 = 4. Each dong of ads must bring 4 dong of revenue just to break even.', zh: '保本 ROAS = 1 / 贡献毛利率 = 1 / 0.25 = 4。每 1 元广告需带来 4 元收入才能保本。' },
    },
    {
      q: { vi: 'Vì sao POAS hữu ích hơn ROAS khi so các sàn?', en: 'Why is POAS more useful than ROAS when comparing marketplaces?', zh: '比较不同平台时，为什么 POAS 比 ROAS 更有用？' },
      options: [
        { vi: 'Vì POAS tính trên lợi nhuận sau giá vốn và phí sàn, mà phí sàn mỗi nơi khác nhau', en: 'Because POAS uses profit after cost of goods and fees, and fees differ by platform', zh: '因为 POAS 基于扣除成本和平台费后的利润，而各平台费率不同' },
        { vi: 'Vì POAS luôn lớn hơn ROAS', en: 'Because POAS is always larger than ROAS', zh: '因为 POAS 总是大于 ROAS' },
        { vi: 'Vì sàn báo cáo POAS sẵn', en: 'Because platforms report POAS directly', zh: '因为平台直接报告 POAS' },
      ],
      correct: 0,
      why: { vi: 'Cùng ROAS 5 nhưng một sàn thu 20% phí, một sàn thu 8% thì lợi nhuận khác hẳn. POAS (lợi nhuận / chi quảng cáo) phản ánh điều đó.', en: 'The same ROAS of 5 with 20% fees versus 8% fees gives very different profit. POAS (profit / ad spend) captures that.', zh: '同样 ROAS 为 5，平台抽成 20% 与 8% 的利润截然不同。POAS（利润 / 广告支出）能反映这一点。' },
    },
    {
      q: { vi: 'Tăng voucher của shop từ 5% lên 20% thường làm ROAS hòa vốn…', en: 'Raising the shop voucher from 5% to 20% usually makes the break-even ROAS…', zh: '把店铺优惠券从 5% 提高到 20%，保本 ROAS 通常会…' },
      options: [
        { vi: 'Giảm, vì bán được nhiều hơn', en: 'Fall, because you sell more', zh: '下降，因为卖得更多' },
        { vi: 'Không đổi', en: 'Stay the same', zh: '不变' },
        { vi: 'Tăng mạnh, vì giá vốn và phí cố định mỗi đơn chiếm phần lớn hơn của giá bán', en: 'Rise sharply, because cost of goods and per-order fees take a bigger share of the price', zh: '大幅上升，因为商品成本和每单固定费占售价的比例更大' },
      ],
      correct: 2,
      why: { vi: 'Giảm giá cắt thẳng vào biên: giá vốn không đổi nên biên đóng góp co lại, ROAS hòa vốn = 1/biên tăng lên.', en: 'Discounts cut straight into margin: cost of goods stays the same, so the contribution margin shrinks and break-even ROAS = 1/margin rises.', zh: '折扣直接侵蚀利润：商品成本不变，贡献毛利率缩小，保本 ROAS = 1/毛利率随之上升。' },
    },
  ],
  auction: [
    {
      q: { vi: 'Trong đấu giá GSP, người thắng vị trí 1 trả bao nhiêu mỗi click?', en: 'In a GSP auction, what does the winner of slot 1 pay per click?', zh: '在 GSP 竞价中，第 1 位的赢家每次点击支付多少？' },
      options: [
        { vi: 'Đúng giá thầu của mình', en: 'Exactly their own bid', zh: '恰好是自己的出价' },
        { vi: 'Vừa đủ để giữ hạng trên người kế tiếp: hạng của người sau chia cho điểm chất lượng của mình', en: 'Just enough to stay above the next advertiser: the next ad rank divided by their own quality score', zh: '刚好足以保持在下一位之上：下一位的广告排名除以自己的质量得分' },
        { vi: 'Giá trung bình của các vị trí', en: 'The average price of all slots', zh: '所有广告位的平均价格' },
      ],
      correct: 1,
      why: { vi: 'GSP tính giá theo người đứng ngay sau. Điểm chất lượng cao giúp bạn trả ít hơn cho cùng vị trí.', en: 'GSP prices off the advertiser right below you. A higher quality score lets you pay less for the same slot.', zh: 'GSP 按紧随其后的广告主定价。更高的质量得分让你以更低价格获得同一位置。' },
    },
    {
      q: { vi: 'Vì sao trong GSP, đặt giá thầu bằng đúng giá trị một click thường không tối ưu?', en: 'Why is bidding your true click value usually not optimal under GSP?', zh: '在 GSP 下，为什么按真实点击价值出价通常不是最优？' },
      options: [
        { vi: 'Vì hạ giá thầu có thể rơi xuống vị trí rẻ hơn mà lợi nhuận mỗi click tăng đủ bù số click mất đi', en: 'Because bidding lower can drop you to a cheaper slot where the higher profit per click outweighs the lost clicks', zh: '因为降低出价可能落到更便宜的位置，每次点击利润的增加足以弥补点击减少' },
        { vi: 'Vì sàn phạt người đặt giá cao', en: 'Because the platform penalises high bidders', zh: '因为平台惩罚高出价者' },
        { vi: 'Vì giá trị click luôn bằng 0', en: 'Because click value is always zero', zh: '因为点击价值总是 0' },
      ],
      correct: 0,
      why: { vi: 'GSP không trung thực (Edelman, Ostrovsky & Schwarz 2007). Chỉ VCG mới làm việc khai đúng giá trị là chiến lược trội.', en: 'GSP is not truthful (Edelman, Ostrovsky and Schwarz 2007). Only VCG makes truthful bidding a dominant strategy.', zh: 'GSP 不是诚实机制（Edelman、Ostrovsky 与 Schwarz，2007）。只有 VCG 使如实出价成为占优策略。' },
    },
    {
      q: { vi: 'Cải thiện trang đích làm điểm chất lượng tăng từ 5 lên 8. Điều gì xảy ra với giá mỗi click ở cùng vị trí?', en: 'A better landing page lifts quality score from 5 to 8. What happens to the cost per click for the same slot?', zh: '改进落地页使质量得分从 5 升到 8。同一广告位的单次点击费用会怎样？' },
      options: [
        { vi: 'Tăng 60%', en: 'Rises 60%', zh: '上升 60%' },
        { vi: 'Không đổi', en: 'Unchanged', zh: '不变' },
        { vi: 'Giảm khoảng 37,5% (nhân 5/8)', en: 'Falls about 37.5% (times 5/8)', zh: '下降约 37.5%（乘以 5/8）' },
      ],
      correct: 2,
      why: { vi: 'CPC = hạng người kế tiếp / điểm của bạn, nên điểm tăng từ 5 lên 8 làm CPC nhân 5/8.', en: 'CPC = next ad rank / your quality score, so moving from 5 to 8 multiplies CPC by 5/8.', zh: 'CPC = 下一位广告排名 / 你的质量得分，所以从 5 升到 8 会使 CPC 乘以 5/8。' },
    },
  ],
  ab: [
    {
      q: { vi: 'p-value = 0,03 nghĩa là gì?', en: 'What does a p-value of 0.03 mean?', zh: 'p 值为 0.03 意味着什么？' },
      options: [
        { vi: 'Có 97% khả năng phiên bản B tốt hơn', en: 'There is a 97% chance that B is better', zh: 'B 更好的概率为 97%' },
        { vi: 'Nếu hai phiên bản thật ra như nhau, chỉ 3% trường hợp cho chênh lệch lớn như vậy hoặc hơn', en: 'If the two versions were truly equal, only 3% of experiments would show a gap this large or larger', zh: '如果两个版本实际相同，只有 3% 的实验会出现这么大或更大的差异' },
        { vi: 'Mức tăng là 3%', en: 'The lift is 3%', zh: '提升幅度为 3%' },
      ],
      correct: 1,
      why: { vi: 'p-value là xác suất của dữ liệu khi giả thuyết "không khác biệt" đúng, không phải xác suất B tốt hơn. Câu đó do xác suất Bayes trả lời.', en: 'A p-value is the probability of the data assuming "no difference", not the probability that B is better. The Bayesian probability answers that.', zh: 'p 值是在"无差异"假设下观察到该数据的概率，而不是 B 更好的概率；后者由贝叶斯概率回答。' },
    },
    {
      q: { vi: 'Bạn xem kết quả mỗi ngày và dừng ngay khi p < 0,05. Tỷ lệ dương tính giả thật sự…', en: 'You check daily and stop as soon as p < 0.05. The real false-positive rate…', zh: '你每天查看结果，一旦 p < 0.05 就停止。真实的假阳性率…' },
      options: [
        { vi: 'Vẫn là 5%', en: 'Is still 5%', zh: '仍是 5%' },
        { vi: 'Thấp hơn 5% vì xem nhiều lần kỹ hơn', en: 'Is below 5% because you looked more carefully', zh: '低于 5%，因为看得更仔细' },
        { vi: 'Cao hơn nhiều, thường 20–30% sau vài tuần', en: 'Is much higher, often 20–30% after a few weeks', zh: '高得多，几周后常达 20–30%' },
      ],
      correct: 2,
      why: { vi: 'Mỗi lần xem là một cơ hội trúng ngẫu nhiên. Muốn xem giữa chừng thì phải dùng ngưỡng chặt hơn (kiểm định tuần tự) hoặc cố định cỡ mẫu trước.', en: 'Every look is another chance to hit noise. To look early you need stricter thresholds (sequential testing) or a sample size fixed in advance.', zh: '每看一次都是又一次碰上随机波动的机会。想中途查看就需要更严格的阈值（序贯检验）或事先固定样本量。' },
    },
    {
      q: { vi: 'Kiểm tra SRM cho p-value 0,0001. Bạn nên làm gì?', en: 'The SRM check gives p = 0.0001. What should you do?', zh: 'SRM 检查给出 p = 0.0001。你应该怎么做？' },
      options: [
        { vi: 'Không tin kết quả cho tới khi tìm ra lỗi chia mẫu hoặc đo lường', en: 'Distrust the result until you find the bucketing or tracking bug', zh: '在找到分流或埋点错误之前不要相信结果' },
        { vi: 'Công bố phiên bản thắng ngay', en: 'Announce the winner immediately', zh: '立即宣布胜出版本' },
        { vi: 'Bỏ qua, SRM không ảnh hưởng gì', en: 'Ignore it, SRM does not matter', zh: '忽略，SRM 无影响' },
      ],
      correct: 0,
      why: { vi: 'Tỷ lệ chia lệch bất thường cho thấy có khách bị mất hoặc bị đưa nhầm nhóm, nên hai nhóm không còn so sánh được.', en: 'An abnormal split means users were lost or misassigned, so the groups are no longer comparable.', zh: '分流比例异常说明有用户丢失或被错误分组，两组已不可比。' },
    },
  ],
  uplift: [
    {
      q: { vi: 'Nhóm "đằng nào cũng mua" (sure things) là ai?', en: 'Who are the "sure things"?', zh: '"必然购买者"（sure things）是谁？' },
      options: [
        { vi: 'Khách mua dù có nhận email hay không, nên gửi cho họ chỉ tốn tiền', en: 'Customers who buy whether or not they are contacted, so contacting them only costs money', zh: '无论是否收到邮件都会购买的客户，因此联系他们只是浪费钱' },
        { vi: 'Khách chỉ mua khi nhận email', en: 'Customers who buy only when contacted', zh: '只有收到邮件才购买的客户' },
        { vi: 'Khách không bao giờ mua', en: 'Customers who never buy', zh: '永远不会购买的客户' },
      ],
      correct: 0,
      why: { vi: 'Mô hình phản hồi truyền thống thích nhắm nhóm này vì tỷ lệ mua cao, nhưng phần tăng thêm gần bằng 0.', en: 'Response models love this group because its purchase rate is high, but its incremental lift is close to zero.', zh: '传统响应模型偏爱这群人，因为他们购买率高，但增量几乎为 0。' },
    },
    {
      q: { vi: 'Vì sao phải xếp hạng nhóm trên một nửa dữ liệu và đo trên nửa kia?', en: 'Why rank groups on one half of the data and measure on the other?', zh: '为什么要在一半数据上排序，在另一半上评估？' },
      options: [
        { vi: 'Để chạy nhanh hơn', en: 'To run faster', zh: '为了运行更快' },
        { vi: 'Vì nhóm có uplift cao nhất trên chính dữ liệu dùng để chọn thường chỉ là may mắn ngẫu nhiên', en: 'Because the group with the top uplift on the data used to pick it is often just lucky noise', zh: '因为在用于挑选的数据上 uplift 最高的组往往只是随机运气' },
        { vi: 'Vì luật yêu cầu', en: 'Because the law requires it', zh: '因为法律要求' },
      ],
      correct: 1,
      why: { vi: 'Chọn nhóm theo giá trị cao nhất rồi đo trên cùng dữ liệu là lời nguyền của người thắng (winner’s curse): kết quả luôn bị thổi phồng.', en: 'Picking the best and measuring on the same data is the winner’s curse: results are always inflated.', zh: '在同一数据上挑选最佳并评估会遭遇"赢家诅咒"：结果总是被夸大。' },
    },
    {
      q: { vi: 'Đường Qini nằm dưới đường ngẫu nhiên nghĩa là…', en: 'A Qini curve below the random line means…', zh: 'Qini 曲线位于随机线下方意味着…' },
      options: [
        { vi: 'Mô hình nhắm khách tệ hơn cả chọn ngẫu nhiên', en: 'The targeting does worse than picking at random', zh: '定向效果比随机挑选还差' },
        { vi: 'Email không có tác dụng gì', en: 'E-mail has no effect at all', zh: '邮件完全无效' },
        { vi: 'Dữ liệu bị lỗi', en: 'The data is broken', zh: '数据有误' },
      ],
      correct: 0,
      why: { vi: 'Đường ngẫu nhiên là gửi cho một tỷ lệ khách chọn bừa. Nằm dưới nó nghĩa là thứ tự ưu tiên đang đặt nhầm người lên trước.', en: 'The random line is contacting a share of customers chosen blindly. Falling below it means the ranking puts the wrong people first.', zh: '随机线代表盲目选取一部分客户。低于它说明排序把错误的人放在了前面。' },
    },
  ],
  mmm: [
    {
      q: { vi: 'Hệ số adstock (độ trễ) 0,6 nghĩa là gì?', en: 'What does an adstock (carry-over) of 0.6 mean?', zh: '广告存量（衰减）系数 0.6 是什么意思？' },
      options: [
        { vi: '60% tác dụng quảng cáo tuần này còn lại sang tuần sau', en: '60% of this week’s ad effect carries over to next week', zh: '本周广告效果的 60% 延续到下周' },
        { vi: 'Quảng cáo chỉ hiệu quả 60% thời gian', en: 'Ads work only 60% of the time', zh: '广告只有 60% 的时间有效' },
        { vi: 'Ngân sách giảm 60% mỗi tuần', en: 'Budget falls 60% each week', zh: '预算每周减少 60%' },
      ],
      correct: 0,
      why: { vi: 'Adstock_t = chi_t + 0,6 × adstock_(t−1). Kênh xây thương hiệu như KOL, TV thường có độ trễ cao hơn tìm kiếm.', en: 'Adstock_t = spend_t + 0.6 × adstock_(t−1). Brand-building channels such as KOLs or TV usually carry over longer than search.', zh: '广告存量_t = 支出_t + 0.6 × 广告存量_(t−1)。KOL、电视等品牌渠道的延续通常比搜索更长。' },
    },
    {
      q: { vi: 'Khi Meta và TikTok luôn tăng chi cùng lúc vào mùa sale, MMM gặp vấn đề gì?', en: 'If Meta and TikTok always ramp up together during sales, what problem does MMM face?', zh: '如果 Meta 与 TikTok 总在大促期间同时加投，MMM 会遇到什么问题？' },
      options: [
        { vi: 'Không có vấn đề gì', en: 'No problem', zh: '没有问题' },
        { vi: 'Đa cộng tuyến: mô hình khó tách công của từng kênh, kết quả dao động mạnh', en: 'Multicollinearity: the model cannot separate each channel’s credit and estimates swing widely', zh: '多重共线性：模型难以区分各渠道的贡献，估计值大幅波动' },
        { vi: 'Mô hình chạy chậm', en: 'The model runs slowly', zh: '模型运行缓慢' },
      ],
      correct: 1,
      why: { vi: 'Cần biến thiên độc lập giữa các kênh (chạy lệch đợt, thử nghiệm tắt kênh theo vùng) hoặc thông tin tiên nghiệm từ thử nghiệm lift.', en: 'You need independent variation (staggered flights, geo hold-outs) or priors calibrated from lift experiments.', zh: '需要渠道间的独立变化（错开投放、按地区停投实验）或来自增量实验的先验信息。' },
    },
    {
      q: { vi: 'Bỏ biến đánh dấu tuần sale lớn (11.11, Tết) khỏi MMM thường làm…', en: 'Dropping the big-sale week indicator (11.11, Tết) from the MMM usually…', zh: '从 MMM 中去掉大促周（11.11、春节）指示变量通常会…' },
      options: [
        { vi: 'Không ảnh hưởng', en: 'Changes nothing', zh: '没有影响' },
        { vi: 'Giảm ROI của mọi kênh', en: 'Lowers every channel’s ROI', zh: '降低所有渠道的 ROI' },
        { vi: 'Thổi phồng ROI của kênh chi nhiều vào mùa sale, vì nó nhận luôn phần nhu cầu tự nhiên', en: 'Inflates the ROI of channels that spend heavily in sales, because they absorb organic demand', zh: '夸大大促期间投放多的渠道的 ROI，因为它们吸收了自然需求' },
      ],
      correct: 2,
      why: { vi: 'Đây là sai lệch do bỏ sót biến: nhu cầu mùa vụ bị gán nhầm cho quảng cáo.', en: 'This is omitted-variable bias: seasonal demand is wrongly credited to advertising.', zh: '这是遗漏变量偏误：季节性需求被错误地归功于广告。' },
    },
  ],
  budget: [
    {
      q: { vi: 'Ngân sách tối ưu đạt được khi…', en: 'The budget is optimal when…', zh: '预算达到最优时…' },
      options: [
        { vi: 'ROAS trung bình mọi kênh bằng nhau', en: 'Average ROAS is equal across channels', zh: '各渠道平均 ROAS 相等' },
        { vi: 'ROAS biên (doanh thu của đồng chi cuối) bằng nhau giữa các kênh', en: 'Marginal ROAS (revenue from the last dong spent) is equal across channels', zh: '各渠道边际 ROAS（最后一元带来的收入）相等' },
        { vi: 'Chia đều cho mọi kênh', en: 'It is split equally', zh: '平均分配' },
      ],
      correct: 1,
      why: { vi: 'Nếu kênh A có ROAS biên cao hơn B, chuyển một đồng từ B sang A sẽ tăng doanh thu, cho tới khi hai ROAS biên bằng nhau.', en: 'If channel A’s marginal ROAS beats B’s, moving a dong from B to A raises revenue until the two are equal.', zh: '若 A 渠道边际 ROAS 高于 B，把 1 元从 B 移到 A 会增加收入，直到两者相等。' },
    },
    {
      q: { vi: 'Một kênh có ROAS trung bình 6 nhưng ROAS biên 0,8. Nên làm gì?', en: 'A channel has an average ROAS of 6 but a marginal ROAS of 0.8. What should you do?', zh: '某渠道平均 ROAS 为 6，但边际 ROAS 只有 0.8。应该怎么做？' },
      options: [
        { vi: 'Tăng ngân sách vì ROAS 6 rất cao', en: 'Increase the budget, ROAS 6 is great', zh: '增加预算，ROAS 6 很高' },
        { vi: 'Cắt bớt: đồng chi thêm đang lỗ dù trung bình vẫn đẹp', en: 'Trim it: the extra spend is losing money even though the average looks good', zh: '削减：虽然平均值好看，但新增支出在亏损' },
        { vi: 'Không cần đổi', en: 'No change needed', zh: '无需调整' },
      ],
      correct: 1,
      why: { vi: 'Kênh đã bão hòa: các đồng đầu có lãi lớn kéo trung bình lên, còn đồng cuối không còn đem lại đủ doanh thu.', en: 'The channel is saturated: the first dong were very profitable and lift the average, but the last dong no longer pay back.', zh: '渠道已饱和：最初的投入利润很高拉高了平均值，但最后的投入已无法回本。' },
    },
    {
      q: { vi: 'Khi sàn tăng phí thêm 5%, kênh quảng cáo trong sàn nên…', en: 'When a marketplace adds 5% to its fees, in-marketplace ads should…', zh: '当平台费率再上涨 5% 时，站内广告应该…' },
      options: [
        { vi: 'Giữ nguyên ngân sách', en: 'Keep the same budget', zh: '保持预算不变' },
        { vi: 'Được đánh giá lại theo POAS: lợi nhuận mỗi đơn giảm nên ngưỡng ROAS hòa vốn tăng', en: 'Be re-evaluated on POAS: profit per order falls so the break-even ROAS rises', zh: '按 POAS 重新评估：每单利润下降，保本 ROAS 上升' },
        { vi: 'Tăng gấp đôi để bù', en: 'Double up to compensate', zh: '加倍投入以弥补' },
      ],
      correct: 1,
      why: { vi: 'Phí sàn không làm đổi ROAS báo cáo, nhưng ăn vào lợi nhuận. Ngân sách phải đi theo lợi nhuận, không theo doanh thu.', en: 'Fees do not change reported ROAS but eat into profit. Budgets should follow profit, not revenue.', zh: '平台费不改变报表上的 ROAS，但会侵蚀利润。预算应跟随利润而非收入。' },
    },
  ],
  attribution: [
    {
      q: { vi: 'Vì sao last-click thường đánh giá quá cao tìm kiếm thương hiệu và truy cập trực tiếp?', en: 'Why does last-click usually overrate brand search and direct visits?', zh: '为什么末次点击通常高估品牌搜索与直接访问？' },
      options: [
        { vi: 'Vì chúng xuất hiện ở cuối hành trình của người vốn đã định mua', en: 'Because they sit at the end of journeys of people who already decided to buy', zh: '因为它们出现在已决定购买者旅程的末端' },
        { vi: 'Vì chúng rẻ nhất', en: 'Because they are the cheapest', zh: '因为它们最便宜' },
        { vi: 'Vì Google yêu cầu', en: 'Because Google requires it', zh: '因为 Google 要求' },
      ],
      correct: 0,
      why: { vi: 'Đứng cuối không có nghĩa là gây ra quyết định mua. Phần lớn công thật thuộc về các kênh tạo nhu cầu ở đầu phễu.', en: 'Being last does not mean causing the purchase. Much of the real credit belongs to the upper-funnel channels that created demand.', zh: '处于末端不代表促成了购买。大部分真实功劳属于在漏斗上层创造需求的渠道。' },
    },
    {
      q: { vi: '"Hiệu ứng loại bỏ" trong mô hình Markov là gì?', en: 'What is the "removal effect" in a Markov model?', zh: '马尔可夫模型中的"移除效应"是什么？' },
      options: [
        { vi: 'Số khách hủy đơn', en: 'The number of cancelled orders', zh: '取消订单的数量' },
        { vi: 'Mức giảm xác suất chuyển đổi khi bỏ một kênh khỏi mọi hành trình', en: 'How much the conversion probability drops when a channel is removed from all journeys', zh: '从所有旅程中移除某渠道时转化概率的下降幅度' },
        { vi: 'Chi phí gỡ quảng cáo', en: 'The cost of removing an ad', zh: '撤下广告的成本' },
      ],
      correct: 1,
      why: { vi: 'Kênh nào bị bỏ mà chuyển đổi giảm nhiều thì kênh đó quan trọng. Công được chia theo tỷ lệ hiệu ứng loại bỏ.', en: 'The more conversions fall when a channel is removed, the more important it is. Credit is shared in proportion to removal effects.', zh: '移除某渠道后转化下降越多，该渠道越重要。功劳按移除效应的比例分配。' },
    },
    {
      q: { vi: 'Cách đáng tin nhất để biết đóng góp tăng thêm thật của một kênh là…', en: 'The most reliable way to learn a channel’s true incremental contribution is…', zh: '了解渠道真实增量贡献最可靠的方法是…' },
      options: [
        { vi: 'Chọn mô hình phân bổ phức tạp nhất', en: 'Pick the most complex attribution model', zh: '选择最复杂的归因模型' },
        { vi: 'Xem báo cáo của nền tảng quảng cáo', en: 'Read the ad platform’s own report', zh: '查看广告平台自己的报告' },
        { vi: 'Thử nghiệm có nhóm đối chứng: tắt kênh ở một số vùng hoặc nhóm khách (lift test, geo test)', en: 'A controlled experiment: switch the channel off for some regions or users (lift or geo test)', zh: '有对照组的实验：在部分地区或用户中关闭该渠道（增量测试、地理测试）' },
      ],
      correct: 2,
      why: { vi: 'Mọi mô hình phân bổ chỉ dùng dữ liệu quan sát nên không tách được nhân quả. Thử nghiệm mới tạo ra phản thực tế.', en: 'Every attribution model uses observational data and cannot isolate causality. Only experiments create the counterfactual.', zh: '所有归因模型都基于观测数据，无法分离因果。只有实验能构造反事实。' },
    },
  ],
  cohort: [
    {
      q: { vi: 'Vì sao tỷ lệ giữ chân của một cohort thường tăng dần theo thời gian?', en: 'Why does a cohort’s retention rate usually rise over time?', zh: '为什么同期群的留存率通常随时间上升？' },
      options: [
        { vi: 'Vì khách dễ rời đi rời trước, còn lại là khách trung thành (khác biệt giữa khách)', en: 'Because churn-prone customers leave first and loyal ones remain (heterogeneity)', zh: '因为易流失的客户先离开，留下的是忠实客户（客户异质性）' },
        { vi: 'Vì sản phẩm tốt lên', en: 'Because the product improves', zh: '因为产品变好了' },
        { vi: 'Vì giá giảm', en: 'Because prices fall', zh: '因为价格下降' },
      ],
      correct: 0,
      why: { vi: 'Mô hình sBG giả định mỗi khách có xác suất rời bỏ riêng, phân phối Beta. Sàng lọc tự nhiên làm tỷ lệ giữ chân tổng tăng dần.', en: 'The sBG model gives each customer their own churn probability, drawn from a Beta distribution. Natural sorting makes aggregate retention rise.', zh: 'sBG 模型假设每位客户有各自服从 Beta 分布的流失概率，自然筛选使总体留存率逐步上升。' },
    },
    {
      q: { vi: 'Dùng "tỷ lệ giữ chân tháng đầu không đổi mãi" để tính LTV thường…', en: 'Using "first-month retention forever" to compute LTV usually…', zh: '用"首月留存率永远不变"计算 LTV 通常会…' },
      options: [
        { vi: 'Đánh giá đúng', en: 'Gets it right', zh: '估计准确' },
        { vi: 'Đánh giá thấp LTV, vì bỏ qua việc khách còn lại ngày càng trung thành', en: 'Underestimates LTV, because it ignores that remaining customers grow more loyal', zh: '低估 LTV，因为忽略了留下的客户越来越忠诚' },
        { vi: 'Đánh giá cao LTV gấp đôi', en: 'Overestimates LTV twofold', zh: '把 LTV 高估一倍' },
      ],
      correct: 1,
      why: { vi: 'Fader & Hardie (2007) chỉ ra mô hình tỷ lệ không đổi dự báo khách rời đi quá nhanh ở đuôi, nên LTV bị kéo thấp.', en: 'Fader and Hardie (2007) show the constant-rate model predicts too much churn in the tail, dragging LTV down.', zh: 'Fader 与 Hardie（2007）指出固定比率模型在尾部预测流失过快，从而拉低 LTV。' },
    },
    {
      q: { vi: 'Nhóm RFM "Có nguy cơ mất" (at risk) là…', en: 'The RFM "at risk" segment is…', zh: 'RFM 中的"流失风险"群体是…' },
      options: [
        { vi: 'Khách mới mua lần đầu', en: 'First-time buyers', zh: '首次购买的新客' },
        { vi: 'Khách từng mua nhiều, chi nhiều nhưng đã lâu không quay lại', en: 'Customers who bought often and spent a lot but have not come back for a while', zh: '曾经频繁购买、消费高，但很久没有回来的客户' },
        { vi: 'Khách chưa bao giờ mua', en: 'People who never bought', zh: '从未购买的人' },
      ],
      correct: 1,
      why: { vi: 'F và M cao nhưng R thấp: đây là nhóm đáng chạy chiến dịch giành lại nhất vì giá trị quá khứ lớn.', en: 'High F and M but low R: the most worthwhile group for a win-back campaign, given their past value.', zh: 'F 与 M 高但 R 低：鉴于其历史价值，这是最值得做挽回活动的群体。' },
    },
  ],
};

export const MK_FAQ: { q: Tri; a: Tri }[] = [
  {
    q: { vi: 'Phòng Thí nghiệm Marketing dùng dữ liệu gì?', en: 'What data does the Marketing Lab use?', zh: '营销实验室使用哪些数据？' },
    a: {
      vi: 'Bài A/B và uplift dùng dữ liệu thật của thí nghiệm email Hillstrom (64.000 khách, MineThatData 2008). Bài kinh tế đơn vị dùng biểu phí Shopee, TikTok Shop, Lazada năm 2026. Bài MMM, phân bổ đa điểm chạm và cohort dùng dữ liệu mô phỏng có đáp án đúng, để bạn kiểm tra mô hình có tìm lại được sự thật hay không; bài cohort còn cho tải CSV đơn hàng của chính bạn.',
      en: 'The A/B and uplift lessons use real data from the Hillstrom e-mail experiment (64,000 customers, MineThatData 2008). The unit-economics lesson uses 2026 fee schedules from Shopee, TikTok Shop and Lazada. The MMM, attribution and cohort lessons use simulated data with a known answer so you can check whether a model recovers the truth; the cohort lesson also accepts your own order CSV.',
      zh: 'A/B 与 uplift 课程使用 Hillstrom 邮件实验的真实数据（64,000 名客户，MineThatData 2008）。单位经济课程使用 Shopee、TikTok Shop、Lazada 的 2026 年费率。MMM、归因与同期群课程使用已知答案的模拟数据，以检验模型能否找回真相；同期群课程还支持上传你自己的订单 CSV。',
    },
  },
  {
    q: { vi: 'Vì sao MMM và phân bổ đa điểm chạm lại dùng dữ liệu mô phỏng?', en: 'Why do the MMM and attribution lessons use simulated data?', zh: '为什么 MMM 与归因课程使用模拟数据？' },
    a: {
      vi: 'Với dữ liệu thật, không ai biết đóng góp thật của từng kênh nên không thể chấm mô hình đúng hay sai. Google Meridian và Meta Robyn cũng kiểm định phương pháp bằng dữ liệu mô phỏng có đáp án. Ở đây bạn thấy rõ khi nào mô hình đúng, khi nào nó sai vì nhiễu, đa cộng tuyến hoặc thiếu biến.',
      en: 'With real data nobody knows each channel’s true contribution, so a model cannot be graded. Google Meridian and Meta Robyn also validate methods on simulated data with a known answer. Here you can see when a model is right and when noise, multicollinearity or a missing variable make it wrong.',
      zh: '真实数据中无人知道各渠道的真实贡献，因而无法评判模型对错。Google Meridian 与 Meta Robyn 也用已知答案的模拟数据验证方法。在这里你能清楚看到模型何时正确，何时因噪声、多重共线性或遗漏变量而出错。',
    },
  },
  {
    q: { vi: 'Biểu phí sàn có chính xác cho shop của tôi không?', en: 'Are the marketplace fees exact for my shop?', zh: '平台费率对我的店铺准确吗？' },
    a: {
      vi: 'Chỉ là mức tham khảo tại tháng 12/2026. Phí thay đổi theo ngành hàng cấp 3, loại shop (Mall hay thường), chương trình tham gia và thường được điều chỉnh vài lần mỗi năm. Mọi ô phí trên trang đều sửa được để bạn nhập đúng con số trong Seller Center.',
      en: 'They are reference values as of December 2026. Fees vary by level-3 category, shop type (Mall or regular) and enrolled programmes, and change several times a year. Every fee on the page is editable so you can enter your Seller Center numbers.',
      zh: '仅为 2026 年 12 月的参考值。费率因三级类目、店铺类型（商城或普通）与参与的活动而异，每年会调整数次。页面上每项费用都可修改，以便你填入卖家中心的实际数字。',
    },
  },
  {
    q: { vi: 'Các mô hình có chạy thật không?', en: 'Do the models really run?', zh: '模型是真的在运行吗？' },
    a: {
      vi: 'Có, ngay trên trình duyệt: kiểm định z, Welch và SRM trên số liệu thật; uplift và đường Qini; ridge với dò lưới adstock và Hill; Markov với hiệu ứng loại bỏ; Shapley trên 32 liên minh kênh; ước lượng hợp lý cực đại cho mô hình sBG. Đổi tham số là tính lại từ đầu.',
      en: 'Yes, in your browser: z, Welch and SRM tests on real data; uplift and Qini curves; ridge regression with an adstock and Hill grid search; Markov removal effects; Shapley values over 32 channel coalitions; maximum-likelihood fitting of the sBG model. Every change recomputes from scratch.',
      zh: '是的，就在浏览器里：基于真实数据的 z 检验、Welch 检验与 SRM 检查；uplift 与 Qini 曲线；带广告存量与 Hill 网格搜索的岭回归；马尔可夫移除效应；32 个渠道联盟上的 Shapley 值；sBG 模型的极大似然估计。每次改参数都会重新计算。',
    },
  },
  {
    q: { vi: 'Tệp CSV đơn hàng của tôi có bị gửi lên máy chủ không?', en: 'Is my order CSV uploaded to a server?', zh: '我的订单 CSV 会上传到服务器吗？' },
    a: {
      vi: 'Không. Tệp được đọc và phân tích ngay trên máy bạn. Chỉ khi bạn bấm hỏi Cố vấn AI, các con số tóm tắt mới được gửi tới nhà cung cấp AI bằng khóa cá nhân (BYOK) của bạn.',
      en: 'No. The file is read and analysed on your device. Only when you ask the AI advisor are summary numbers sent to your AI provider with your own key (BYOK).',
      zh: '不会。文件在你的设备上读取和分析。只有当你向 AI 顾问提问时，摘要数字才会用你自己的密钥（BYOK）发送给 AI 服务商。',
    },
  },
];

export const MK_DISCLAIMER: Tri = {
  vi: 'Công cụ học tập, không phải tư vấn kinh doanh. Các con số mô phỏng được ghi rõ.',
  en: 'A learning tool, not business advice. Simulated figures are labelled.',
  zh: '学习工具，不构成商业建议。模拟数据均已标注。',
};
