/**
 * Nội dung tĩnh của Phòng Điều hành Chính sách Tiền tệ (/mo-phong/chinh-sach-tien-te/): 7 bài, câu đố, FAQ.
 * Đây là nguồn sự thật cho slug: api/ssr_render.php (khối 4g1b) và api/sitemap.php phải khớp (tests/monetary_lab.test.mjs kiểm).
 */
export interface Tri {
  vi: string;
  en: string;
  zh: string;
}

export type MpModuleId = 'transmission' | 'taylor' | 'trilemma' | 'credit' | 'shocks' | 'expectations' | 'governor';

export interface MpModuleMeta {
  id: MpModuleId;
  slug: string;
  minutes: number;
  title: Tri;
  summary: Tri;
}

export const MP_MODULES: MpModuleMeta[] = [
  {
    id: 'transmission',
    slug: 'truyen-dan-lai-suat',
    minutes: 8,
    title: { vi: 'Đổi lãi suất điều hành rồi chờ bao lâu?', en: 'You change the policy rate. How long until it works?', zh: '调整政策利率后，要等多久才见效？' },
    summary: {
      vi: 'Tăng hoặc giảm lãi suất điều hành, theo dõi nó đi qua lãi vay, tổng cầu, GDP rồi lạm phát. Đo độ trễ và độ mạnh của từng chặng, so hệ số IMF ước cho Việt Nam với nền kinh tế có truyền dẫn mạnh.',
      en: 'Raise or cut the policy rate and follow it through lending rates, demand, GDP and inflation. Measure the lag and strength of each link, and compare the IMF’s Vietnam calibration with a strong-transmission economy.',
      zh: '上调或下调政策利率，观察它如何经过贷款利率、总需求、GDP 再到通胀。测量每一环的时滞与强度，并把 IMF 对越南的校准与传导较强的经济体作对比。',
    },
  },
  {
    id: 'taylor',
    slug: 'quy-tac-taylor-viet-nam',
    minutes: 9,
    title: { vi: 'Quy tắc Taylor chấm 15 năm lãi suất Việt Nam', en: 'A Taylor rule grades 15 years of Vietnamese rates', zh: '用泰勒规则评估越南 15 年利率' },
    summary: {
      vi: 'Dùng GDP, CPI và lãi suất tái cấp vốn từ 2011 đến 2025 để dựng quy tắc Taylor. Chỉnh hệ số, tìm năm lãi suất thật lệch xa quy tắc nhất và bàn vì sao.',
      en: 'Build a Taylor rule from GDP, CPI and the refinancing rate for 2011 to 2025. Tune the coefficients, find the years when the actual rate strayed furthest and discuss why.',
      zh: '用 2011 至 2025 年的 GDP、CPI 与再融资利率构建泰勒规则。调整系数，找出实际利率偏离规则最远的年份并讨论原因。',
    },
  },
  {
    id: 'trilemma',
    slug: 'bo-ba-bat-kha-thi-ty-gia',
    minutes: 9,
    title: { vi: 'Bộ ba bất khả thi: tỷ giá, dòng vốn, lãi suất', en: 'The impossible trinity: exchange rate, capital, interest rate', zh: '不可能三角：汇率、资本与利率' },
    summary: {
      vi: 'Thử giữ cứng tỷ giá trong khi lãi suất thấp hơn Mỹ và xem dự trữ ngoại hối cạn sau mấy tháng. Tính trần, sàn tỷ giá từ tỷ giá trung tâm và biên độ 5% để hiểu lối đi giữa của Việt Nam.',
      en: 'Try to hold the exchange rate while rates sit below the US and see how many months the reserves last. Work out the ceiling and floor from the central rate and the 5% band to understand Vietnam’s middle road.',
      zh: '尝试在利率低于美国时死守汇率，看外汇储备能撑几个月。用中心汇率与 5% 波幅计算上下限，理解越南的中间道路。',
    },
  },
  {
    id: 'credit',
    slug: 'tao-tien-tin-dung',
    minutes: 8,
    title: { vi: 'Tiền sinh ra từ đâu: dự trữ bắt buộc, OMO và room tín dụng', en: 'Where money comes from: reserves, open market operations and credit ceilings', zh: '货币从何而来：准备金、公开市场操作与信贷额度' },
    summary: {
      vi: 'Bơm một khoản tiền qua thị trường mở và xem nó nhân lên qua từng vòng cho vay. Đổi dự trữ bắt buộc, tỷ lệ giữ tiền mặt, rồi nới chỉ tiêu tín dụng để thấy tăng trưởng và lạm phát phản ứng.',
      en: 'Inject money through open market operations and watch it multiply through rounds of lending. Change the reserve requirement and cash ratio, then loosen the credit target and see growth and inflation respond.',
      zh: '通过公开市场操作投放一笔资金，看它如何在一轮轮放贷中倍增。改变准备金率与现金比率，再放宽信贷目标，观察增长与通胀的反应。',
    },
  },
  {
    id: 'shocks',
    slug: 'cu-soc-cung-cau',
    minutes: 8,
    title: { vi: 'Giá tăng vì cầu nóng hay vì giá dầu? Hai cách xử lý', en: 'Is inflation from hot demand or from oil? Two different responses', zh: '涨价是因为需求过热还是油价？两种应对' },
    summary: {
      vi: 'Cho nền kinh tế một cú sốc cầu, giá dầu, tỷ giá hoặc xuất khẩu rồi so ba cách phản ứng: đứng yên, theo quy tắc, mạnh tay. Cùng một mức lạm phát nhưng đáp án khác nhau.',
      en: 'Hit the economy with a demand, oil, currency or export shock and compare three responses: hold, follow a rule, or act hard. The same inflation can call for different answers.',
      zh: '给经济一个需求、油价、汇率或出口冲击，比较三种反应：按兵不动、遵循规则、强力出手。相同的通胀可能需要不同的答案。',
    },
  },
  {
    id: 'expectations',
    slug: 'ky-vong-lam-phat-do-tin-cay',
    minutes: 8,
    title: { vi: 'Lời nói của Thống đốc đáng giá bao nhiêu điểm GDP?', en: 'How many points of GDP is a governor’s word worth?', zh: '央行行长的一句话值多少个 GDP 百分点？' },
    summary: {
      vi: 'Chỉnh mức độ người dân tin vào mục tiêu lạm phát rồi hạ lạm phát từ mức cao. Đo sản lượng phải hy sinh khi kỳ vọng được neo và khi không ai tin.',
      en: 'Set how much people believe the inflation target, then bring inflation down from a high level. Measure the output sacrificed when expectations are anchored and when nobody believes you.',
      zh: '设定公众对通胀目标的信任程度，再把高通胀降下来。衡量预期被锚定与无人相信时各自牺牲多少产出。',
    },
  },
  {
    id: 'governor',
    slug: 'ghe-thong-doc',
    minutes: 15,
    title: { vi: 'Ghế Thống đốc: 12 quý điều hành', en: 'The Governor’s chair: 12 quarters in charge', zh: '行长之位：执掌 12 个季度' },
    summary: {
      vi: 'Nhận nhiệm kỳ 3 năm với số liệu cuối 2026. Mỗi quý đọc tin, chỉnh lãi suất, tỷ giá trung tâm, mua bán ngoại tệ và chỉ tiêu tín dụng. Năm kịch bản, từ áp lực tăng trưởng đến lạm phát kiểu 2011, có chấm điểm và so với điều hành theo quy tắc.',
      en: 'Take a 3-year term starting from end-2026 data. Each quarter read the news and set the policy rate, central exchange rate, dollar sales and credit target. Five scenarios, from the growth push to 2011-style inflation, scored and compared with a rule.',
      zh: '以 2026 年末数据为起点，开始 3 年任期。每季阅读新闻，设定利率、中心汇率、外汇买卖与信贷目标。五个情景，从增长压力到 2011 年式通胀，均有评分并与规则对比。',
    },
  },
];

export const moduleBySlug = (slug?: string): MpModuleMeta | undefined => MP_MODULES.find((m) => m.slug === slug);
export const moduleIndex = (id: MpModuleId): number => MP_MODULES.findIndex((m) => m.id === id);

export interface QuizTri {
  q: Tri;
  options: Tri[];
  correct: number;
  why: Tri;
}
const t = (vi: string, en: string, zh: string): Tri => ({ vi, en, zh });

export const MP_QUIZZES: Record<Exclude<MpModuleId, 'governor'>, QuizTri[]> = {
  transmission: [
    {
      q: t('Trong mô hình, tăng lãi suất điều hành thì đại lượng nào phản ứng sau cùng?', 'In the model, which variable reacts last after a rate hike?', '在模型中，加息之后哪个变量最后作出反应？'),
      options: [t('Lãi cho vay', 'Lending rates', '贷款利率'), t('Tổng cầu và GDP', 'Demand and GDP', '总需求与 GDP'), t('Lạm phát', 'Inflation', '通胀')],
      correct: 2,
      why: t('Lãi vay đổi trước, rồi cầu, sau đó giá mới chậm lại. Vì vậy ngân hàng trung ương phải hành động dựa trên dự báo.', 'Lending rates move first, then demand, and prices slow last. That is why central banks act on forecasts.', '贷款利率先动，然后是需求，物价最后放缓。因此央行必须依据预测行动。'),
    },
    {
      q: t('Thống đốc tăng lãi suất quý này, quý sau lạm phát chưa giảm. Kết luận nào hợp lý?', 'The governor hikes this quarter and inflation has not fallen next quarter. What is a sound conclusion?', '行长本季加息，下季通胀未降。哪个结论合理？'),
      options: [t('Công cụ đã hỏng, phải tăng gấp đôi', 'The tool is broken; double the hike', '工具失灵，应加倍加息'), t('Có thể chỉ là độ trễ, cần xem lãi vay và cầu trước', 'It may just be the lag; check lending rates and demand first', '可能只是时滞，应先看贷款利率与需求'), t('Nên đảo chiều ngay', 'Reverse immediately', '应立即反向操作')],
      correct: 1,
      why: t('Phản ứng quá tay vì sốt ruột làm kinh tế dao động mạnh hơn: tác động của lần tăng đầu vẫn đang trên đường tới.', 'Overreacting out of impatience makes the economy swing more: the first hike is still working its way through.', '因急躁而反应过度会让经济波动更大：第一次加息的影响仍在路上。'),
    },
  ],
  taylor: [
    {
      q: t('Nguyên tắc Taylor nói gì khi lạm phát tăng 1 điểm %?', 'What does the Taylor principle say when inflation rises 1 pp?', '通胀上升 1 个百分点时，泰勒原则怎么说？'),
      options: [t('Tăng lãi suất danh nghĩa hơn 1 điểm %', 'Raise the nominal rate by more than 1 pp', '名义利率上调超过 1 个百分点'), t('Tăng đúng 1 điểm %', 'Raise it by exactly 1 pp', '恰好上调 1 个百分点'), t('Giữ nguyên', 'Leave it unchanged', '保持不变')],
      correct: 0,
      why: t('Chỉ khi lãi suất danh nghĩa tăng nhiều hơn lạm phát thì lãi suất thực mới tăng và cầu mới nguội đi.', 'Only when the nominal rate rises more than inflation does the real rate rise and demand cool.', '只有名义利率的升幅超过通胀，实际利率才会上升，需求才会降温。'),
    },
    {
      q: t('Lãi suất thật lệch xa quy tắc Taylor chứng tỏ điều gì?', 'What does a large gap between the actual rate and a Taylor rule prove?', '实际利率与泰勒规则差距很大，说明什么？'),
      options: [t('Chính sách chắc chắn sai', 'Policy was certainly wrong', '政策一定错了'), t('Là câu hỏi cần giải thích: có thể do tỷ giá, tín dụng hoặc tham số chọn chưa hợp', 'It is a question to explain: the exchange rate, credit or ill-chosen parameters may be behind it', '这是需要解释的问题：可能源于汇率、信贷或参数选择不当'), t('Số liệu bị sai', 'The data are wrong', '数据有误')],
      correct: 1,
      why: t('NHNN dùng nhiều công cụ cùng lúc nên một quy tắc chỉ có lãi suất không thể kể hết câu chuyện.', 'The State Bank uses several tools at once, so a rule with only the interest rate cannot tell the whole story.', '越南央行同时使用多种工具，只含利率的规则无法说明全部情况。'),
    },
  ],
  trilemma: [
    {
      q: t('Một nước muốn cố định tỷ giá và để vốn ra vào tự do. Nước đó phải bỏ điều gì?', 'A country fixes its exchange rate and lets capital flow freely. What must it give up?', '一国固定汇率并允许资本自由流动，它必须放弃什么？'),
      options: [t('Dự trữ ngoại hối', 'Foreign reserves', '外汇储备'), t('Chính sách tiền tệ độc lập', 'Independent monetary policy', '独立的货币政策'), t('Thương mại tự do', 'Free trade', '自由贸易')],
      correct: 1,
      why: t('Lãi suất trong nước phải đi theo nước neo tiền tệ, nếu không vốn sẽ chảy đi và làm cạn dự trữ. Hồng Kông là ví dụ.', 'Domestic rates must follow the anchor country; otherwise capital leaves and drains reserves. Hong Kong is an example.', '国内利率必须跟随锚定国，否则资本外流会耗尽储备。香港就是例子。'),
    },
    {
      q: t('Tỷ giá trung tâm 25.722, biên độ ±5%. Trần tỷ giá ngân hàng được niêm yết là khoảng bao nhiêu?', 'The central rate is 25,722 with a ±5% band. What is the approximate ceiling for bank quotes?', '中心汇率 25,722，波幅 ±5%。银行报价上限约为多少？'),
      options: [t('25.727', '25,727', '25,727'), t('26.494', '26,494', '26,494'), t('27.008', '27,008', '27,008')],
      correct: 2,
      why: t('25.722 × 1,05 = 27.008. NHNN nới áp lực bằng cách nâng tỷ giá trung tâm hoặc nới biên độ.', '25,722 × 1.05 = 27,008. The State Bank can relieve pressure by raising the central rate or widening the band.', '25,722 × 1.05 = 27,008。央行可通过上调中心汇率或扩大波幅来缓解压力。'),
    },
  ],
  credit: [
    {
      q: t('Dự trữ bắt buộc tăng thì số nhân tiền thay đổi thế nào?', 'What happens to the money multiplier when the reserve requirement rises?', '提高法定准备金率时，货币乘数如何变化？'),
      options: [t('Giảm', 'It falls', '下降'), t('Tăng', 'It rises', '上升'), t('Không đổi', 'It is unchanged', '不变')],
      correct: 0,
      why: t('Ngân hàng phải giữ lại nhiều hơn ở mỗi vòng nên cho vay ra ít hơn, tổng tiền tạo ra giảm.', 'Banks keep more at each round, lend less, and create less money in total.', '银行每一轮要留存更多，放贷更少，创造的货币总量也就减少。'),
    },
    {
      q: t('Vì sao trong thực tế số nhân tiền chỉ là giới hạn trên?', 'Why is the multiplier only an upper bound in practice?', '为什么现实中货币乘数只是上限？'),
      options: [t('Vì NHNN in tiền chậm', 'Because the central bank prints slowly', '因为央行印钞慢'), t('Vì ngân hàng chỉ cho vay khi có khách vay tốt, đủ vốn và còn room', 'Because banks lend only with creditworthy borrowers, enough capital and room under the ceiling', '因为银行只有在有合格借款人、资本充足且额度未满时才放贷'), t('Vì tiền gửi không có lãi', 'Because deposits earn no interest', '因为存款没有利息')],
      correct: 1,
      why: t('Tín dụng do nhu cầu vay, vốn của ngân hàng và chỉ tiêu tín dụng quyết định, không tự nhân lên theo công thức.', 'Credit depends on loan demand, bank capital and credit targets; it does not multiply mechanically.', '信贷取决于贷款需求、银行资本与信贷目标，不会按公式自动倍增。'),
    },
  ],
  shocks: [
    {
      q: t('Giá dầu tăng làm lạm phát lên và GDP giảm. Vì sao khó xử?', 'An oil spike lifts inflation and cuts GDP. Why is this hard?', '油价上涨推高通胀并拖累 GDP。为什么棘手？'),
      options: [t('Tăng lãi suất kéo lạm phát xuống nhưng làm GDP giảm thêm', 'Hiking lowers inflation but cuts GDP further', '加息能压低通胀，却使 GDP 进一步下滑'), t('Lãi suất không ảnh hưởng gì', 'Interest rates have no effect at all', '利率毫无作用'), t('Lạm phát này không bao giờ tự hết', 'This inflation never fades by itself', '这种通胀永远不会自行消退')],
      correct: 0,
      why: t('Cú sốc cung đẩy hai mục tiêu về hai hướng. Cách thường dùng là bỏ qua tác động trực tiếp, chỉ chặn vòng hai qua lương và kỳ vọng.', 'A supply shock pulls the two goals apart. The usual approach is to look through the direct effect and only stop second-round effects via wages and expectations.', '供给冲击使两个目标背道而驰。通常的做法是忽略直接影响，只遏制通过工资与预期产生的第二轮效应。'),
    },
    {
      q: t('Với cú sốc cầu nóng, tăng lãi suất giúp gì?', 'With an overheating demand shock, what does a hike do?', '面对需求过热冲击，加息有什么作用？'),
      options: [t('Chỉ giúp lạm phát', 'It only helps inflation', '只对通胀有利'), t('Kéo cả lạm phát và khoảng trống sản lượng về gần cân bằng', 'It moves both inflation and the output gap back towards balance', '使通胀与产出缺口都回到均衡附近'), t('Làm cả hai xấu đi', 'It worsens both', '使两者都恶化')],
      correct: 1,
      why: t('Cầu nóng làm cả GDP lẫn giá vượt mức, nên hãm cầu giải quyết cùng lúc. Kinh tế học gọi đây là sự trùng hợp may mắn.', 'Hot demand pushes both GDP and prices above balance, so cooling demand fixes both. Economists call this the divine coincidence.', '需求过热使 GDP 与物价都超出均衡，抑制需求可同时解决。经济学称之为“神圣巧合”。'),
    },
  ],
  expectations: [
    {
      q: t('Kỳ vọng lạm phát được neo tốt mang lại lợi ích gì?', 'What does a well-anchored inflation expectation bring?', '通胀预期锚定良好带来什么好处？'),
      options: [t('Hạ lạm phát với ít sản lượng mất đi hơn', 'Lower inflation with less lost output', '以更少的产出损失降低通胀'), t('Không cần số liệu nữa', 'No need for data any more', '不再需要数据'), t('Lãi suất luôn bằng 0', 'Interest rates stay at zero', '利率永远为零')],
      correct: 0,
      why: t('Khi doanh nghiệp và người lao động tin vào mục tiêu, họ đặt giá và lương theo mục tiêu, nên lãi suất không phải tăng nhiều.', 'When firms and workers trust the target, they set prices and wages by it, so rates need not rise as much.', '当企业与劳动者相信目标时，会据此定价定薪，利率就无需大幅上调。'),
    },
    {
      q: t('Hành động nào làm mất độ tin cậy nhanh nhất trong mô phỏng?', 'Which action destroys credibility fastest in the simulation?', '在模拟中，什么最快损害公信力？'),
      options: [t('Tăng lãi suất 0,25 điểm', 'A 25 bp hike', '加息 25 个基点'), t('Để tỷ giá vỡ biên độ đã cam kết', 'Letting the currency break the promised band', '让汇率突破承诺的波幅'), t('Giữ nguyên lãi suất một quý', 'Holding rates for one quarter', '维持利率一个季度不变')],
      correct: 1,
      why: t('Một lời hứa bị phá trước mắt mọi người khiến họ nghi ngờ cả mục tiêu lạm phát.', 'A promise broken in plain sight makes people doubt the inflation target too.', '众目睽睽之下的失信，会让人们连通胀目标也一并怀疑。'),
    },
  ],
};

export const MP_FAQ: { q: Tri; a: Tri }[] = [
  {
    q: t('Phòng này khác gì Phòng Danh mục Vĩ mô?', 'How is this different from the Macro Portfolio Lab?', '这里与宏观组合实验室有何不同？'),
    a: t('Phòng Danh mục Vĩ mô đứng ở phía nhà đầu tư: chia vốn, đo rủi ro. Phòng này đứng ở phía Ngân hàng Nhà nước: chọn lãi suất, tỷ giá, tín dụng và chịu trách nhiệm về lạm phát, tăng trưởng.', 'The Macro Portfolio Lab takes the investor’s side: allocating capital and measuring risk. This lab takes the State Bank’s side: setting rates, the exchange rate and credit, and answering for inflation and growth.', '宏观组合实验室站在投资者一方：分配资金、衡量风险。本实验室站在越南央行一方：决定利率、汇率与信贷，并对通胀和增长负责。'),
  },
  {
    q: t('Mô hình dựa trên cơ sở nào?', 'What is the model based on?', '模型的依据是什么？'),
    a: t('Khung chính rút gọn từ mô hình dự báo theo quý cho Việt Nam của IMF (WP/22/125, 2022), gồm đường IS, đường Phillips và quy tắc lãi suất. Phần thị trường ngoại hối, dự trữ, nợ xấu và độ tin cậy do VNEconomics đơn giản hóa để dạy học. Tác động của lãi suất lên cầu được đặt gấp đôi giá trị IMF để thấy rõ trong 12 quý, và bạn đổi lại được ở bài 1.', 'The core is simplified from the IMF’s Quarterly Projection Model for Vietnam (WP/22/125, 2022): an IS curve, a Phillips curve and an interest rate rule. The currency market, reserves, bad debt and credibility blocks are VNEconomics simplifications for teaching. The effect of rates on demand is set at twice the IMF value so it is visible within 12 quarters; you can switch back in lesson 1.', '核心部分简化自 IMF 的越南季度预测模型（WP/22/125，2022），包括 IS 曲线、菲利普斯曲线与利率规则。外汇市场、储备、不良贷款与公信力模块是 VNEconomics 为教学所作的简化。利率对需求的影响设为 IMF 数值的两倍，以便在 12 个季度内看清；第 1 课可以切换回来。'),
  },
  {
    q: t('Kết quả có dùng để dự báo hay đầu tư được không?', 'Can I use the results for forecasting or investing?', '结果可以用于预测或投资吗？'),
    a: t('Không. Mô hình cho thấy chiều hướng, độ trễ và sự đánh đổi. Nó bỏ qua nhiều thứ như tài khóa, thị trường bất động sản hay từng ngân hàng, và không phải quan điểm của Ngân hàng Nhà nước.', 'No. The model shows direction, lags and trade-offs. It leaves out much, including fiscal policy, real estate and individual banks, and does not represent the State Bank’s views.', '不可以。模型展示的是方向、时滞与权衡，忽略了财政、房地产和单个银行等诸多因素，也不代表越南央行的观点。'),
  },
  {
    q: t('Số liệu xuất phát lấy từ đâu?', 'Where do the starting figures come from?', '起始数据来自哪里？'),
    a: t('Lãi suất tái cấp vốn, tỷ giá trung tâm, CPI, GDP, tín dụng và lãi suất Fed lấy từ nguồn công bố đến 22/12/2026, có đường dẫn trên trang. Dự trữ ngoại hối, tỷ lệ nợ xấu, lãi cho vay bình quân và lãi suất trung lập là giả định, vì không có số chính thức kịp thời.', 'The refinancing rate, central exchange rate, CPI, GDP, credit and the Fed rate come from sources published up to 22 December 2026, linked on the page. Foreign reserves, the bad-debt ratio, the average lending rate and the neutral rate are assumptions, as no timely official figures are available.', '再融资利率、中心汇率、CPI、GDP、信贷与美联储利率来自截至 2026 年 12 月 22 日的公开资料，页面附有链接。外汇储备、不良率、平均贷款利率与中性利率为假设值，因为没有及时的官方数据。'),
  },
  {
    q: t('Giảng viên dùng trong lớp thế nào?', 'How can lecturers use it in class?', '教师如何在课堂上使用？'),
    a: t('Cho mỗi nhóm nhận cùng một kịch bản ở bài 7, chơi 12 quý rồi tải nhật ký quyết định dạng CSV để so sánh. Tin tức trong một kịch bản luôn giống nhau nên điểm giữa các nhóm so được với nhau.', 'Give each group the same scenario in lesson 7, play 12 quarters, then download the decision log as CSV and compare. News within a scenario is always the same, so scores are comparable across groups.', '让各组在第 7 课选择同一情景，完成 12 个季度后下载 CSV 决策记录进行比较。同一情景中的新闻始终相同，因此各组得分可以比较。'),
  },
];

export const MP_DISCLAIMER: Tri = {
  vi: 'Mô phỏng phục vụ học tập, không phải dự báo, không phải khuyến nghị đầu tư và không đại diện cho Ngân hàng Nhà nước Việt Nam.',
  en: 'A teaching simulation. Not a forecast, not investment advice, and not affiliated with the State Bank of Vietnam.',
  zh: '本模拟仅供教学，不构成预测或投资建议，亦与越南国家银行无关。',
};
