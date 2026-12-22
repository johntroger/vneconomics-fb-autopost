/**
 * Nội dung tĩnh của Phòng Thí nghiệm Phản biện Khoa học (/mo-phong/hoi-dong-khoa-hoc/): 9 bài, câu đố, FAQ.
 * Đây là nguồn sự thật cho slug: api/ssr_render.php (khối 4g) và api/sitemap.php phải khớp (tests/academic_council.test.mjs kiểm).
 */
export interface Tri {
  vi: string;
  en: string;
  zh: string;
}

export type AcModuleId = 'gap' | 'power' | 'scale' | 'causal' | 'phack' | 'forensics' | 'citation' | 'ethics' | 'arena';

export interface AcModuleMeta {
  id: AcModuleId;
  slug: string;
  minutes: number;
  title: Tri;
  summary: Tri;
}

export const AC_MODULES: AcModuleMeta[] = [
  {
    id: 'gap',
    slug: 'khoang-trong-nghien-cuu',
    minutes: 9,
    title: { vi: 'Khoảng trống nghiên cứu: "chưa ai làm ở Việt Nam" có đúng không?', en: 'Research gaps: is "nobody has studied this in Vietnam" true?', zh: '研究空白："越南还没人研究过"是真的吗？' },
    summary: {
      vi: 'Gõ từ khóa đề tài, quét bài báo thật trên Crossref để xem ai đã làm, đăng ở đâu, năm nào, và đã có bài nào về Việt Nam. Sau đó chấm khoảng trống theo ba cấp hội đồng và tạo câu truy vấn Scopus, Web of Science.',
      en: 'Type your topic keywords and scan real papers on Crossref to see who has done it, where, when, and whether Vietnam is already covered. Then grade your gap at three council levels and generate Scopus and Web of Science queries.',
      zh: '输入选题关键词，在 Crossref 上扫描真实论文，看谁做过、发表在哪、哪一年、是否已有关于越南的研究。然后按三个评审级别给研究空白打分，并生成 Scopus 与 Web of Science 检索式。',
    },
  },
  {
    id: 'power',
    slug: 'co-mau-luc-thong-ke',
    minutes: 9,
    title: { vi: 'Cỡ mẫu và lực thống kê: vì sao "10 lần số mũi tên" không đủ', en: 'Sample size and power: why the "10-times rule" is not enough', zh: '样本量与统计功效：为什么"10 倍法则"不够' },
    summary: {
      vi: 'Tính cỡ mẫu bằng phân phối F phi trung tâm như G*Power, so với căn bậc hai nghịch đảo của PLS-SEM và quy tắc 10 lần. Chạy 400 nghiên cứu giả lập để tự kiểm chứng con số và thấy nghiên cứu thiếu lực thổi phồng hiệu ứng ra sao.',
      en: 'Compute sample size with the noncentral F distribution, as G*Power does, and compare it with the PLS-SEM inverse square root method and the 10-times rule. Run 400 simulated studies to verify the number and see how underpowered studies inflate effects.',
      zh: '像 G*Power 一样用非中心 F 分布计算样本量，并与 PLS-SEM 的平方根倒数法和 10 倍法则比较。运行 400 个模拟研究来验证结果，看功效不足的研究如何夸大效应。',
    },
  },
  {
    id: 'scale',
    slug: 'thang-do-cr-ave-htmt',
    minutes: 11,
    title: { vi: 'Kiểm định thang đo: Alpha, CR, AVE, HTMT trên dữ liệu của bạn', en: 'Scale validation: alpha, CR, AVE and HTMT on your own data', zh: '量表检验：用你自己的数据计算 Alpha、CR、AVE、HTMT' },
    summary: {
      vi: 'Tải tệp CSV khảo sát Likert hoặc dùng bộ mẫu để tính hệ số tải, Cronbach alpha, CR, AVE, Fornell–Larcker, HTMT kèm khoảng tin cậy bootstrap và kiểm tra Harman. Thử thêm mục hỏi hỏng, sai lệch phương pháp chung để thấy chỉ số nào bắt được lỗi.',
      en: 'Upload a Likert survey CSV or use the sample to compute loadings, Cronbach’s alpha, CR, AVE, Fornell–Larcker, HTMT with bootstrap intervals and Harman’s test. Add broken items or common method bias and see which index catches the problem.',
      zh: '上传李克特量表 CSV 或使用示例数据，计算因子载荷、Cronbach α、CR、AVE、Fornell–Larcker、带自助法区间的 HTMT 以及 Harman 检验。加入有问题的题项或共同方法偏差，看哪个指标能发现问题。',
    },
  },
  {
    id: 'causal',
    slug: 'noi-sinh-nhan-qua',
    minutes: 10,
    title: { vi: 'Nội sinh và nhân quả: OLS, biến công cụ, khác biệt trong khác biệt', en: 'Endogeneity and causality: OLS, instruments and difference-in-differences', zh: '内生性与因果：OLS、工具变量与双重差分' },
    summary: {
      vi: 'Dữ liệu mô phỏng có sẵn đáp án: bỏ sót một biến là OLS sai có hệ thống, tăng mẫu không cứu được. Thử biến công cụ mạnh, yếu, vi phạm loại trừ; thử DiD khi xu hướng song song đúng và sai.',
      en: 'Simulated data with a known answer: omit one variable and OLS is systematically wrong, no matter how large the sample. Try strong, weak and invalid instruments, then DiD with and without parallel trends.',
      zh: '已知答案的模拟数据：遗漏一个变量，OLS 就会系统性出错，加大样本也无济于事。试用强、弱、无效的工具变量，再看平行趋势成立与不成立时的双重差分。',
    },
  },
  {
    id: 'phack',
    slug: 'p-hacking-tai-lap',
    minutes: 9,
    title: { vi: 'P-hacking và khủng hoảng tái lập: nhào nặn đến khi p < 0,05', en: 'P-hacking and the replication crisis: torturing data until p < 0.05', zh: 'P 值操纵与可重复性危机：把数据折腾到 p < 0.05' },
    summary: {
      vi: 'Bật từng thủ thuật (đo hai biến phụ thuộc, thu thêm mẫu, tách nhóm, bỏ điều kiện, loại ngoại lai) trên dữ liệu không có hiệu ứng nào và xem tỷ lệ "phát hiện" giả tăng từ 5% lên hơn 80%. Tính xác suất một kết quả có ý nghĩa là thật.',
      en: 'Switch on each trick (two outcomes, adding participants, subgroups, dropping a condition, removing outliers) on data with no effect at all and watch false discoveries climb from 5% to over 80%. Then compute the chance that a significant result is true.',
      zh: '在完全没有效应的数据上逐一开启各种手法（两个因变量、追加样本、分组、删除条件、剔除离群值），看假"发现"率如何从 5% 升到 80% 以上。再计算显著结果为真的概率。',
    },
  },
  {
    id: 'forensics',
    slug: 'thanh-tra-so-lieu-grim-statcheck',
    minutes: 8,
    title: { vi: 'Thanh tra số liệu: GRIM, giới hạn SD và statcheck', en: 'Data forensics: GRIM, SD bounds and statcheck', zh: '数据核查：GRIM、标准差界限与 statcheck' },
    summary: {
      vi: 'Dán đoạn kết quả thống kê, trang tính lại từng p-value và chỉ ra chỗ khai sai. Kiểm tra trung bình trong bảng có thể tồn tại với cỡ mẫu đó không. Đây là hai phép kiểm người bình duyệt làm được chỉ từ bản PDF.',
      en: 'Paste a results paragraph and the page recomputes every p-value and flags misreporting. Check whether a reported mean can exist at that sample size. Both checks need nothing but the PDF.',
      zh: '粘贴结果段落，页面会重新计算每个 p 值并标出误报。检查所报告的均值在该样本量下是否可能存在。审稿人只凭 PDF 就能做这两项检查。',
    },
  },
  {
    id: 'citation',
    slug: 'trich-dan-apa-bai-bi-rut',
    minutes: 9,
    title: { vi: 'Kiểm toán trích dẫn: APA 7, DOI giả và bài đã bị rút', en: 'Citation audit: APA 7, fake DOIs and retracted papers', zh: '引文审计：APA 7、虚假 DOI 与被撤稿论文' },
    summary: {
      vi: 'Dán bài và danh mục tài liệu: tìm trích dẫn mồ côi, tài liệu thừa, lỗi APA 7, câu chữ sáo rỗng. Đối chiếu từng mục với Crossref để bắt DOI không tồn tại, DOI trỏ sang bài khác, bài đã bị rút và gợi ý DOI còn thiếu.',
      en: 'Paste your text and reference list to find orphan citations, unused entries, APA 7 errors and clichés. Each entry is checked against Crossref to catch non-existent DOIs, DOIs pointing to another paper, retracted papers and missing DOIs.',
      zh: '粘贴正文与参考文献：查找孤立引用、多余条目、APA 7 错误与套话。逐条与 Crossref 核对，发现不存在的 DOI、指向其他论文的 DOI、已撤稿论文，并建议缺失的 DOI。',
    },
  },
  {
    id: 'ethics',
    slug: 'khai-bao-ai-liem-chinh',
    minutes: 8,
    title: { vi: 'Khai báo AI và liêm chính: làm gì được, gì phải khai, gì bị cấm', en: 'AI disclosure and integrity: allowed, disclosed or forbidden', zh: 'AI 披露与诚信：可做、须披露、被禁止' },
    summary: {
      vi: '10 tình huống thật của sinh viên và giảng viên theo Thông tư 49/2026/TT-BGDĐT, hướng dẫn liêm chính của Bộ Khoa học và Công nghệ và thông lệ COPE. Tạo sẵn đoạn khai báo dùng AI và bảng đóng góp tác giả CRediT.',
      en: 'Ten realistic student and faculty cases under Vietnam’s Circular 49/2026/TT-BGDDT, the Ministry of Science and Technology integrity guidance and COPE practice. Generate an AI-use statement and a CRediT author contribution statement.',
      zh: '依据越南第 49/2026/TT-BGDDT 号通知、科技部诚信指引与 COPE 惯例，判断 10 个师生真实情境。自动生成 AI 使用声明与 CRediT 作者贡献声明。',
    },
  },
  {
    id: 'arena',
    slug: 'dau-truong-phan-bien',
    minutes: 12,
    title: { vi: 'Đấu trường phản biện: bạn ngồi ghế Reviewer #2', en: 'Peer-review arena: you are Reviewer #2', zh: '评审竞技场：你就是审稿人 #2' },
    summary: {
      vi: 'Nhận một hồ sơ bản thảo có lỗi cài sẵn, qua 4 vòng: sàng lọc, tìm lỗi, ra quyết định, trả lời phản biện. Chấm điểm theo đáp án, đạt từ 75/100 nhận VNE. Hoặc đưa hồ sơ của chính bạn ra 4 vòng hội đồng với 6 kiểu phản biện.',
      en: 'Receive a manuscript file with planted flaws and go through four rounds: screening, finding flaws, recommending a decision, answering reviewers. Score 75/100 against the answer key to earn VNE. Or put your own project through a four-round council with six reviewer types.',
      zh: '接收一份预埋缺陷的稿件档案，经历四轮：初审、找错、给出决定、回复审稿意见。按答案评分，达到 75/100 可获 VNE。也可让自己的课题接受六类审稿人的四轮评审。',
    },
  },
];

export const moduleBySlug = (slug?: string): AcModuleMeta | undefined => AC_MODULES.find((m) => m.slug === slug);
export const moduleIndex = (id: AcModuleId): number => AC_MODULES.findIndex((m) => m.id === id);

export interface TriQuizItem {
  q: Tri;
  options: Tri[];
  correct: number;
  why: Tri;
}

const T = (vi: string, en: string, zh: string): Tri => ({ vi, en, zh });

export const AC_QUIZZES: Record<Exclude<AcModuleId, 'arena'>, TriQuizItem[]> = {
  gap: [
    {
      q: T('Câu nào là khoảng trống thuyết phục nhất với tạp chí quốc tế?', 'Which gap is most convincing to an international journal?', '哪个研究空白对国际期刊最有说服力？'),
      options: [
        T('Chưa có nghiên cứu nào về đề tài này ở TP.HCM', 'No study has examined this topic in Ho Chi Minh City', '尚无研究在胡志明市考察该主题'),
        T('Các nghiên cứu trước cho kết quả trái ngược, và cơ chế giải thích sự trái ngược đó chưa được kiểm định', 'Prior findings conflict, and the mechanism that would explain the conflict is untested', '以往结论相互矛盾，而能解释矛盾的机制尚未检验'),
        T('Đề tài này đang rất được quan tâm', 'This topic is currently very popular', '该主题目前非常热门'),
      ],
      correct: 1,
      why: T('Bối cảnh mới chỉ có giá trị khi nó làm thay đổi dự đoán của lý thuyết. Kết quả mâu thuẫn kèm cơ chế chưa kiểm định cho biết bài của bạn sẽ thêm được điều gì.', 'A new context matters only if it changes what theory predicts. Conflicting results plus an untested mechanism tell the reader what your paper adds.', '新情境只有在改变理论预测时才有价值。矛盾的结论加上未检验的机制，才能说明你的论文贡献了什么。'),
    },
    {
      q: T('Tìm trên Crossref không thấy bài nào, bạn được kết luận gì?', 'A Crossref search finds nothing. What may you conclude?', 'Crossref 未检索到任何论文，你可以得出什么结论？'),
      options: [
        T('Chắc chắn chưa ai nghiên cứu', 'Certainly nobody has studied it', '肯定没人研究过'),
        T('Đề tài không đáng làm', 'The topic is not worth studying', '该选题不值得做'),
        T('Chưa đủ: cần thử từ đồng nghĩa và tìm thêm ở Scopus, Web of Science, tạp chí trong nước', 'Not enough: try synonyms and also search Scopus, Web of Science and local journals', '还不够：需尝试同义词，并检索 Scopus、Web of Science 与国内期刊'),
      ],
      correct: 2,
      why: T('Không tìm thấy có thể do từ khóa. Khẳng định "chưa có nghiên cứu nào" cần một quy trình tìm kiếm ghi lại được.', 'No hits may just reflect your keywords. Claiming "no prior study" requires a documented search process.', '没有结果可能只是关键词问题。声称"尚无研究"需要有记录的检索流程。'),
    },
  ],
  power: [
    {
      q: T('Lực thống kê 80% nghĩa là gì?', 'What does 80% power mean?', '80% 的统计功效意味着什么？'),
      options: [
        T('Kết quả có 80% khả năng đúng', 'The result is 80% likely to be true', '结果有 80% 的可能为真'),
        T('Nếu hiệu ứng thật đúng bằng cỡ giả định, 80% nghiên cứu như vậy sẽ cho p < 0,05', 'If the true effect equals the assumed size, 80% of such studies will give p < 0.05', '若真实效应等于假定大小，80% 的此类研究会得到 p < 0.05'),
        T('Mẫu đại diện 80% tổng thể', 'The sample covers 80% of the population', '样本覆盖总体的 80%'),
      ],
      correct: 1,
      why: T('Lực là tần suất phát hiện khi hiệu ứng có thật, và phụ thuộc vào cỡ hiệu ứng bạn giả định trước khi thu mẫu.', 'Power is the detection rate when the effect exists, and it depends on the effect size you assume before collecting data.', '功效是效应存在时的检出率，取决于收集数据前假定的效应量。'),
    },
    {
      q: T('Nghiên cứu thiếu lực nhưng vẫn ra p < 0,05. Hệ số ước lượng thường…', 'An underpowered study still gets p < 0.05. Its estimate is usually…', '功效不足的研究仍得到 p < 0.05，其估计值通常…'),
      options: [
        T('Lớn hơn sự thật', 'Larger than the truth', '大于真实值'),
        T('Đúng bằng sự thật', 'Equal to the truth', '等于真实值'),
        T('Nhỏ hơn sự thật', 'Smaller than the truth', '小于真实值'),
      ],
      correct: 0,
      why: T('Với mẫu nhỏ, chỉ những lần ước lượng tình cờ rất lớn mới vượt ngưỡng ý nghĩa. Gelman và Carlin gọi đây là sai lầm loại M.', 'With small samples, only estimates that happen to be large cross the threshold. Gelman and Carlin call this a type M error.', '小样本下，只有碰巧很大的估计值才能越过显著性门槛。Gelman 与 Carlin 称之为 M 型错误。'),
    },
  ],
  scale: [
    {
      q: T('AVE = 0,46 và CR = 0,81. Điều này nói lên gì?', 'AVE = 0.46 and CR = 0.81. What does this say?', 'AVE = 0.46 且 CR = 0.81，说明什么？'),
      options: [
        T('Thang đo nhất quán nhưng mục hỏi còn chứa nhiều phần nhiễu hơn khái niệm', 'The scale is consistent, but items carry more noise than construct', '量表内部一致，但题项中的噪声多于构念'),
        T('Thang đo hoàn toàn không dùng được', 'The scale is completely unusable', '量表完全不可用'),
        T('Hai khái niệm bị trùng nhau', 'Two constructs overlap', '两个构念重叠'),
      ],
      correct: 0,
      why: T('CR tăng theo số mục hỏi, AVE thì không. AVE dưới 0,5 nghĩa là trung bình mỗi mục chưa giải thích được một nửa phương sai của nó.', 'CR rises with the number of items, AVE does not. AVE below 0.5 means items on average explain less than half their variance.', 'CR 随题项数增加而上升，AVE 不会。AVE 低于 0.5 表示题项平均解释的方差不到一半。'),
    },
    {
      q: T('Harman một nhân tố dưới 50% có chứng minh không có sai lệch phương pháp chung không?', 'Does a Harman single factor below 50% prove there is no common method bias?', 'Harman 单因子低于 50% 能证明没有共同方法偏差吗？'),
      options: [
        T('Có, đó là chuẩn bắt buộc', 'Yes, it is the required standard', '能，这是必须的标准'),
        T('Có, nếu mẫu trên 300', 'Yes, if the sample exceeds 300', '能，只要样本超过 300'),
        T('Không, phép kiểm này rất kém nhạy; nên thiết kế nhiều nguồn, nhiều thời điểm', 'No, the test is very insensitive; design with multiple sources or time points instead', '不能，该检验非常不敏感；应采用多来源或多时点设计'),
      ],
      correct: 2,
      why: T('Trong bài, với hệ số tải 0,65 và sai lệch 0,4, HTMT bị đẩy từ 0,49 lên 0,63 mà Harman chỉ 46%. Ngược lại, khi các khái niệm thật sự tương quan mạnh, Harman có thể vượt 50% dù không có sai lệch.', 'In this lesson, with loadings of 0.65 and bias of 0.4, HTMT is pushed from 0.49 to 0.63 while Harman is only 46%. Conversely, when constructs truly correlate strongly, Harman can exceed 50% with no bias at all.', '在本课中，载荷 0.65、偏差 0.4 时，HTMT 从 0.49 升至 0.63，而 Harman 仅 46%。反之，构念真实高度相关时，即使没有偏差 Harman 也可能超过 50%。'),
    },
  ],
  causal: [
    {
      q: T('OLS bị thiên lệch do bỏ sót biến. Tăng mẫu từ 300 lên 30.000 thì sao?', 'OLS is biased by an omitted variable. What if the sample grows from 300 to 30,000?', 'OLS 因遗漏变量而有偏。样本从 300 增至 30,000 会怎样？'),
      options: [
        T('Thiên lệch biến mất', 'The bias disappears', '偏误消失'),
        T('Vẫn sai như cũ nhưng khoảng tin cậy hẹp hơn, nên càng tự tin vào con số sai', 'Just as wrong but with a narrower interval, so you are more confident in a wrong number', '同样错误但区间更窄，于是对错误数字更自信'),
        T('Thiên lệch giảm một nửa', 'The bias halves', '偏误减半'),
      ],
      correct: 1,
      why: T('Mẫu lớn chỉ giảm sai số ngẫu nhiên. Thiên lệch do thiết kế phải sửa bằng thiết kế.', 'Large samples only reduce random error. Design bias must be fixed by design.', '大样本只能减少随机误差。设计造成的偏误必须靠设计修正。'),
    },
    {
      q: T('Giả định cốt lõi của khác biệt trong khác biệt (DiD) là gì?', 'What is the core assumption of difference-in-differences?', '双重差分的核心假设是什么？'),
      options: [
        T('Hai nhóm có mức ban đầu bằng nhau', 'Both groups start at the same level', '两组初始水平相同'),
        T('Hai nhóm có cỡ mẫu bằng nhau', 'Both groups have equal sample sizes', '两组样本量相同'),
        T('Nếu không có chính sách, hai nhóm sẽ thay đổi song song', 'Without the policy, both groups would have moved in parallel', '若无政策，两组将平行变化'),
      ],
      correct: 2,
      why: T('Mức ban đầu được phép khác nhau vì phép trừ đã loại nó ra. Điều không được phép là xu hướng riêng của nhóm áp dụng.', 'Levels may differ because differencing removes them. What must not differ is the underlying trend.', '初始水平可以不同，因为差分会将其消除。不能不同的是潜在趋势。'),
    },
  ],
  phack: [
    {
      q: T('Đo 2 biến phụ thuộc, thu thêm mẫu khi chưa có ý nghĩa, chỉ báo cáo cái "được". Vấn đề là gì?', 'You measure two outcomes, add participants when not significant, and report only what "works". What is the problem?', '测量两个因变量、不显著就追加样本、只报告"成功"的结果。问题是什么？'),
      options: [
        T('Không sao nếu p < 0,05', 'Fine as long as p < 0.05', '只要 p < 0.05 就没问题'),
        T('Tỷ lệ dương tính giả thật cao hơn nhiều so với 5% công bố', 'The real false positive rate is far above the stated 5%', '真实假阳性率远高于所声称的 5%'),
        T('Chỉ là lỗi trình bày', 'It is only a presentation issue', '只是表述问题'),
      ],
      correct: 1,
      why: T('Mỗi lựa chọn thêm là một lần quay số. Cách phòng: đăng ký trước kế hoạch phân tích và báo cáo mọi biến, mọi điều kiện.', 'Every extra choice is another lottery ticket. The remedy is pre-registration and reporting all variables and conditions.', '每个额外选择都是多抽一次签。对策是预注册，并报告所有变量与条件。'),
    },
    {
      q: T('Đường p của một tập nghiên cứu có hiệu ứng thật trông thế nào?', 'What does the p-curve of studies with a real effect look like?', '存在真实效应的研究，其 p 曲线是什么样？'),
      options: [
        T('Dốc về phía p rất nhỏ (p < 0,01 nhiều nhất)', 'Skewed towards very small p (most below 0.01)', '偏向极小 p 值（多数低于 0.01）'),
        T('Dồn ngay dưới 0,05', 'Piled up just below 0.05', '堆积在 0.05 之下'),
        T('Nằm ngang', 'Flat', '平坦'),
      ],
      correct: 0,
      why: T('Không có hiệu ứng thì p phân bố đều nên đường nằm ngang; hiệu ứng thật tạo nhiều p rất nhỏ (Simonsohn và cộng sự, 2014).', 'With no effect p is uniform, so the curve is flat; a real effect yields many tiny p-values (Simonsohn et al., 2014).', '无效应时 p 值均匀分布，曲线平坦；真实效应会产生许多极小的 p 值（Simonsohn 等，2014）。'),
    },
  ],
  forensics: [
    {
      q: T('Mẫu 25 người trả lời một câu Likert 1–5, bài ghi trung bình 3,47. Nhận xét?', '25 people answer one 1–5 Likert item; the paper reports a mean of 3.47. Your verdict?', '25 人回答一道 1–5 李克特题，论文报告均值 3.47。你的判断？'),
      options: [
        T('Bình thường', 'Normal', '正常'),
        T('Không thể: tổng điểm là số nguyên nên trung bình phải là bội của 0,04', 'Impossible: the total is an integer, so the mean must be a multiple of 0.04', '不可能：总分为整数，均值必须是 0.04 的倍数'),
        T('Phải xem p-value', 'Need to see the p-value', '需要看 p 值'),
      ],
      correct: 1,
      why: T('Với N = 25 chỉ có 3,44 hoặc 3,48. Lỗi GRIM có thể do gõ nhầm hoặc khai sai cỡ mẫu, nên hãy hỏi lại tác giả trước khi kết luận.', 'With N = 25 only 3.44 or 3.48 can occur. A GRIM failure may be a typo or misreported N, so ask the authors before concluding.', 'N = 25 时只可能是 3.44 或 3.48。GRIM 不一致可能是笔误或误报样本量，下结论前应先询问作者。'),
    },
    {
      q: T('Bài ghi "t(48) = 1,60, p = 0,03". Đây là loại lỗi nào?', 'A paper states "t(48) = 1.60, p = .03". What kind of error is this?', '论文写道"t(48) = 1.60, p = .03"。这是哪类错误？'),
      options: [
        T('Lỗi làm tròn', 'A rounding error', '四舍五入误差'),
        T('Không có lỗi', 'No error', '没有错误'),
        T('Lỗi làm đổi kết luận: p đúng khoảng 0,12', 'A decision error: the correct p is about 0.12', '改变结论的错误：正确的 p 约为 0.12'),
      ],
      correct: 2,
      why: T('Tính lại hai phía được p ≈ 0,116. Con số công bố biến một kết quả không có ý nghĩa thành có ý nghĩa.', 'The two-sided p recomputes to about 0.116. The reported value turns a non-significant result into a significant one.', '双侧重新计算得 p ≈ 0.116。所报告的数值把不显著变成了显著。'),
    },
  ],
  citation: [
    {
      q: T('DOI có tồn tại nhưng Crossref trả về một bài khác hẳn. Khả năng cao nhất là gì?', 'The DOI exists but Crossref returns a completely different paper. What is most likely?', 'DOI 存在但 Crossref 返回完全不同的论文。最可能的原因是？'),
      options: [
        T('Tài liệu do AI bịa hoặc chép nhầm DOI', 'The reference was invented by AI or the DOI was miscopied', '该文献由 AI 编造或 DOI 抄错'),
        T('Crossref bị lỗi', 'Crossref is broken', 'Crossref 出错'),
        T('Bài đã đổi tên', 'The paper was renamed', '论文改名了'),
      ],
      correct: 0,
      why: T('Chỉ kiểm tra DOI "sống" là chưa đủ. Phải đối chiếu tiêu đề, tác giả, năm.', 'Checking that a DOI resolves is not enough. Compare title, authors and year.', '仅检查 DOI 能否打开并不够，必须核对标题、作者与年份。'),
    },
    {
      q: T('Bạn phát hiện một nguồn chính của mình đã bị rút. Nên làm gì?', 'One of your key sources has been retracted. What should you do?', '你发现一篇关键文献已被撤稿，应该怎么做？'),
      options: [
        T('Cứ giữ vì đã đọc rồi', 'Keep it, you have already read it', '保留，反正已经读过'),
        T('Đọc thông báo rút bài, bỏ hoặc thay nguồn, xem lại lập luận dựa vào nó', 'Read the retraction notice, drop or replace the source and revisit arguments built on it', '阅读撤稿声明，删除或替换该文献，并重新审视依赖它的论证'),
        T('Xóa DOI khỏi danh mục', 'Delete the DOI from the list', '从列表中删掉 DOI'),
      ],
      correct: 1,
      why: T('Nếu buộc phải nhắc tới (ví dụ viết về chính vụ rút bài), APA 7 yêu cầu ghi rõ bài đã bị rút trong danh mục.', 'If you must cite it, for example to discuss the case, APA 7 asks you to mark it as retracted in the reference list.', '若必须引用（如讨论该撤稿事件），APA 7 要求在参考文献中注明已撤稿。'),
    },
  ],
  ethics: [
    {
      q: T('Có được ghi ChatGPT hay Claude là đồng tác giả không?', 'May ChatGPT or Claude be listed as a co-author?', '可以把 ChatGPT 或 Claude 列为共同作者吗？'),
      options: [
        T('Được, nếu đóng góp trên 30%', 'Yes, if it contributed over 30%', '可以，只要贡献超过 30%'),
        T('Được, nếu có xin phép', 'Yes, with permission', '可以，只要获得许可'),
        T('Không, vì AI không chịu trách nhiệm về công trình được', 'No, because AI cannot take responsibility for the work', '不可以，因为 AI 无法对研究负责'),
      ],
      correct: 2,
      why: T('COPE và các nhà xuất bản lớn thống nhất: tác giả phải chịu trách nhiệm, duyệt bản cuối và khai xung đột lợi ích; công cụ thì không.', 'COPE and major publishers agree: authors must take responsibility, approve the final version and declare interests; a tool cannot.', 'COPE 与主要出版商一致认为：作者必须承担责任、批准终稿并声明利益关系，而工具做不到。'),
    },
    {
      q: T('Thông tư 49/2026/TT-BGDĐT xem hành vi nào là vi phạm?', 'Which act does Circular 49/2026/TT-BGDĐT treat as a violation?', '第 49/2026/TT-BGDĐT 号通知将哪种行为视为违规？'),
      options: [
        T('Dùng AI để kiểm tra chính tả', 'Using AI to check spelling', '用 AI 检查拼写'),
        T('Không công bố, hoặc công bố không đầy đủ, việc dùng AI khi được yêu cầu', 'Failing to disclose AI use, or disclosing it incompletely, when required', '在被要求时未披露或未完整披露 AI 使用'),
        T('Dùng phần mềm thống kê', 'Using statistical software', '使用统计软件'),
      ],
      correct: 1,
      why: T('Yêu cầu khai cụ thể do quy định nội bộ của từng trường quyết định, nên hãy đọc quy định của trường và hướng dẫn của tạp chí.', 'What must be declared is set by each institution’s rules, so read your university’s policy and the journal guidelines.', '具体披露要求由各校内部规定决定，请查阅学校政策与期刊指南。'),
    },
  ],
};

export const AC_FAQ: { q: Tri; a: Tri }[] = [
  {
    q: T('Bản thảo và dữ liệu khảo sát của tôi có bị gửi đi đâu không?', 'Are my manuscript and survey data sent anywhere?', '我的稿件和问卷数据会被发送到别处吗？'),
    a: T('Tệp CSV và phần thân bài được xử lý ngay trên trình duyệt, không tải lên máy chủ VNEconomics. Khi bạn bấm đối chiếu Crossref, từng dòng tài liệu tham khảo hoặc từ khóa đề tài được gửi tới Crossref để tra cứu. Khi bạn bấm hỏi Cố vấn AI, các con số tóm tắt được gửi tới nhà cung cấp AI bằng khóa của bạn.', 'The CSV and body text are processed in your browser and are not uploaded to VNEconomics. When you press the Crossref check, reference lines or topic keywords are sent to Crossref. When you ask the AI advisor, summary numbers are sent to your AI provider with your own key.', 'CSV 与正文都在浏览器中处理，不会上传到 VNEconomics。点击 Crossref 核对时，参考文献条目或选题关键词会发送给 Crossref。向 AI 顾问提问时，摘要数字会用你自己的密钥发送给 AI 服务商。'),
  },
  {
    q: T('Các chỉ số có giống SmartPLS, SPSS, G*Power không?', 'Do the numbers match SmartPLS, SPSS and G*Power?', '计算结果与 SmartPLS、SPSS、G*Power 一致吗？'),
    a: T('Cỡ mẫu dùng cùng công thức F phi trung tâm với G*Power (f² = 0,15, 1 biến: N = 55; 5 biến, kiểm định cả mô hình: N = 92). Cronbach alpha (chuẩn hóa) và HTMT tính từ ma trận tương quan như định nghĩa. Hệ số tải dùng thành phần chính của từng khái niệm nên gần PLS nhưng không trùng khít, và cao hơn CFA một chút. Dùng để học và kiểm nhanh; báo cáo chính thức nên chạy lại bằng phần mềm chuyên dụng.', 'Sample size uses the same noncentral F formula as G*Power (f² = 0.15, one predictor: N = 55; five predictors, whole-model test: N = 92). Standardised Cronbach’s alpha and HTMT come from the correlation matrix by definition. Loadings use each construct’s principal component, so they are close to but not identical to PLS, and slightly higher than CFA. Use it for learning and quick checks; rerun in dedicated software for formal reporting.', '样本量使用与 G*Power 相同的非中心 F 公式（f² = 0.15，1 个预测变量：N = 55；5 个预测变量整体检验：N = 92）。Cronbach α（标准化）与 HTMT 按定义由相关矩阵计算。载荷使用各构念的主成分，因此接近但不等同于 PLS，且略高于 CFA。适合学习与快速检查；正式报告请用专业软件重新计算。'),
  },
  {
    q: T('Crossref báo không tìm thấy DOI thì có chắc là tài liệu giả không?', 'If Crossref cannot find a DOI, is the reference certainly fake?', 'Crossref 找不到 DOI，就一定是假文献吗？'),
    a: T('Không chắc. Một số DOI do DataCite hoặc cơ quan khác cấp, và nhiều tạp chí Việt Nam chưa đăng ký DOI. Hãy mở https://doi.org/ kèm mã DOI và tìm tiêu đề trên Google Scholar trước khi kết luận.', 'Not necessarily. Some DOIs are registered with DataCite or other agencies, and many Vietnamese journals have no DOI. Open https://doi.org/ with the DOI and search the title on Google Scholar before concluding.', '不一定。部分 DOI 由 DataCite 等机构注册，许多越南期刊没有 DOI。下结论前请打开 https://doi.org/ 加 DOI，并在 Google Scholar 上搜索标题。'),
  },
  {
    q: T('Điểm hội đồng ở đây có thay được phản biện thật không?', 'Does the council score replace real peer review?', '这里的评审分数能取代真实的同行评审吗？'),
    a: T('Không. Phần chấm khoảng trống và 4 vòng hội đồng là quy tắc sư phạm do VNEconomics đặt ra để luyện tập, không dự báo khả năng được nhận đăng. Các phép tính thống kê thì là thật.', 'No. The gap score and four-round council follow teaching rules written by VNEconomics for practice; they do not predict acceptance. The statistical calculations are real.', '不能。研究空白评分与四轮评审是 VNEconomics 为练习而设的教学规则，不能预测录用结果。统计计算则是真实的。'),
  },
  {
    q: T('Công cụ này có phát hiện bài viết bằng AI không?', 'Can this tool detect AI-written text?', '该工具能检测 AI 撰写的文本吗？'),
    a: T('Không, và trang không khẳng định điều đó. Phần kiểm tra văn phong chỉ đánh dấu cụm từ sáo rỗng hay gặp, người viết cũng dùng. Không nên dùng nó làm bằng chứng buộc tội sinh viên.', 'No, and it does not claim to. The style check only marks common clichés that people also write. Do not use it as evidence against a student.', '不能，本页也不作此声称。文风检查只标记常见套话，人类作者也会使用。不应将其作为指控学生的证据。'),
  },
];

export const AC_DISCLAIMER: Tri = T('Công cụ học tập, không thay cho hội đồng khoa học hay tư vấn pháp lý.', 'A learning tool, not a substitute for a scientific council or legal advice.', '学习工具，不能替代学术委员会或法律意见。');
