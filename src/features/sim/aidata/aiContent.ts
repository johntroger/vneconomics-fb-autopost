/**
 * Nội dung tĩnh của Phòng Thí nghiệm AI & Dữ liệu (/mo-phong/ai-data-lab/): 7 bài, câu đố, FAQ, bộ câu hỏi chấm RAG.
 * Danh sách slug phải khớp api/ssr_render.php (khối 4f) và api/sitemap.php (tests/ai_data_lab.test.mjs kiểm).
 */
import type { Tri } from './aiData.ts';
import type { EvalQuery } from './aiModels.ts';

export type AiModuleId = 'data' | 'overfit' | 'logit' | 'trees' | 'timeseries' | 'rag' | 'mlops';

export interface AiModuleMeta {
  id: AiModuleId;
  slug: string;
  minutes: number;
  title: Tri;
  summary: Tri;
}

export const AI_MODULES: AiModuleMeta[] = [
  {
    id: 'data',
    slug: 'du-lieu-ban-lam-sach',
    minutes: 9,
    title: { vi: 'Dữ liệu bẩn và làm sạch dữ liệu', en: 'Dirty data and data cleaning', zh: '脏数据与数据清洗' },
    summary: {
      vi: 'Làm bẩn 1.000 hồ sơ vay thật bằng ô trống, lỗi nhập, dòng trùng; tự chọn cách làm sạch và đo xem mô hình chấm điểm tốt lên hay tệ đi. Có công cụ soi CSV của bạn ngay trên trình duyệt.',
      en: 'Corrupt 1,000 real loan files with blanks, typos and duplicates, pick a cleaning recipe and measure whether the credit model gets better or worse. Includes a CSV profiler that runs in your browser.',
      zh: '给 1,000 份真实贷款档案制造空值、录入错误与重复行，自选清洗方法，测量信用评分模型是变好还是变差。附带在浏览器内运行的 CSV 体检工具。',
    },
  },
  {
    id: 'overfit',
    slug: 'qua-khop-bias-variance',
    minutes: 8,
    title: { vi: 'Quá khớp, độ chệch – phương sai và kiểm định chéo', en: 'Overfitting, bias–variance and cross-validation', zh: '过拟合、偏差–方差与交叉验证' },
    summary: {
      vi: 'Khớp đường cong bậc 1 đến 15 vào dữ liệu nhiễu: sai số trên tập huấn luyện luôn giảm, sai số trên dữ liệu mới thì không. Dùng ridge và kiểm định chéo 5 lớp để chọn mô hình.',
      en: 'Fit polynomials of degree 1 to 15 to noisy data: training error always falls, error on new data does not. Use ridge and 5-fold cross-validation to choose.',
      zh: '用 1 到 15 次多项式拟合带噪数据：训练误差一直下降，新数据上的误差却不然。用岭回归与 5 折交叉验证选模型。',
    },
  },
  {
    id: 'logit',
    slug: 'cham-diem-tin-dung-roc',
    minutes: 10,
    title: { vi: 'Chấm điểm tín dụng: logistic, ROC/AUC và ma trận chi phí', en: 'Credit scoring: logistic regression, ROC/AUC and the cost matrix', zh: '信用评分：逻辑回归、ROC/AUC 与成本矩阵' },
    summary: {
      vi: 'Huấn luyện hồi quy logistic thật trên dữ liệu tín dụng, đọc tỷ số odds, vẽ ROC, tính AUC, thấy "nghịch lý độ chính xác" và chọn ngưỡng duyệt vay theo chi phí thật của ngân hàng.',
      en: 'Train a real logistic regression on credit data, read the odds ratios, draw the ROC curve, compute AUC, meet the accuracy paradox and set the approval cut-off by the bank’s real costs.',
      zh: '在信用数据上训练真实的逻辑回归，解读优势比，绘制 ROC 曲线、计算 AUC，认识“准确率悖论”，并按银行真实成本设定审批阈值。',
    },
  },
  {
    id: 'trees',
    slug: 'cay-quyet-dinh-rung-ngau-nhien',
    minutes: 9,
    title: { vi: 'Cây quyết định, rừng ngẫu nhiên và giải thích mô hình', en: 'Decision trees, random forests and model explanation', zh: '决策树、随机森林与模型解释' },
    summary: {
      vi: 'Trồng cây CART đọc được bằng mắt, xem cây sâu quá thì học vẹt; ghép trăm cây thành rừng ngẫu nhiên và đo biến nào quan trọng bằng phép hoán vị.',
      en: 'Grow a CART tree you can read, see a deep tree memorise; combine a hundred trees into a random forest and measure which variables matter by permutation.',
      zh: '训练一棵肉眼可读的 CART 决策树，看树太深时如何死记硬背；把上百棵树组成随机森林，并用置换法衡量哪些变量重要。',
    },
  },
  {
    id: 'timeseries',
    slug: 'chuoi-thoi-gian-ro-ri',
    minutes: 10,
    title: { vi: 'Dự báo chuỗi thời gian và bẫy rò rỉ dữ liệu', en: 'Time-series forecasting and data leakage', zh: '时间序列预测与数据泄漏陷阱' },
    summary: {
      vi: 'Dự báo VN-Index và Bitcoin ngày mai tăng hay giảm trên giá thật. So chia ngẫu nhiên với kiểm định trượt, cài thử một đặc trưng "nhìn trộm tương lai" và chạy chiến lược có phí giao dịch.',
      en: 'Forecast whether the VN-Index and Bitcoin rise tomorrow on real prices. Compare a random split with walk-forward testing, plant a feature that peeks into the future and run the strategy with trading costs.',
      zh: '基于真实价格预测 VN 指数与比特币明天涨跌。比较随机划分与滚动前推检验，植入一个“偷看未来”的特征，并在计入交易费用后运行策略。',
    },
  },
  {
    id: 'rag',
    slug: 'rag-truy-hoi-chi-phi-token',
    minutes: 10,
    title: { vi: 'RAG: truy hồi tài liệu, chấm điểm và chi phí token', en: 'RAG: retrieval, evaluation and token cost', zh: 'RAG：文档检索、评测与 token 成本' },
    summary: {
      vi: 'Dựng bộ máy truy hồi BM25 trên kho AI Skills của VNEconomics, chấm Recall@k và MRR với 12 câu hỏi có đáp án, rồi tính chi phí 1.000 câu hỏi theo bảng giá mô hình ngôn ngữ hôm nay.',
      en: 'Build a BM25 retriever over the VNEconomics AI Skills library, score Recall@k and MRR on 12 answered questions, then price 1,000 queries with today’s language-model rates.',
      zh: '在 VNEconomics AI Skills 库上构建 BM25 检索器，用 12 道带答案的问题评测 Recall@k 与 MRR，再按今日大模型价格计算 1,000 次提问的成本。',
    },
  },
  {
    id: 'mlops',
    slug: 'giam-sat-drift-mlops',
    minutes: 9,
    title: { vi: 'MLOps: giám sát trôi dạt (PSI) và tái huấn luyện', en: 'MLOps: drift monitoring (PSI) and retraining', zh: 'MLOps：漂移监控（PSI）与再训练' },
    summary: {
      vi: 'Đo PSI trên dữ liệu thị trường thật theo từng quý, giả lập khách vay thay đổi sau lạm phát để xem AUC rơi, và so mô hình "huấn luyện một lần" với "tái huấn luyện định kỳ".',
      en: 'Measure PSI on real market data quarter by quarter, simulate borrowers changing after inflation to watch AUC fall, and compare a train-once model with periodic retraining.',
      zh: '按季度在真实市场数据上测量 PSI，模拟通胀后借款人画像变化并观察 AUC 下滑，比较“只训练一次”与“定期再训练”。',
    },
  },
];

export function moduleBySlug(slug: string | undefined | null): AiModuleMeta | undefined {
  if (!slug) return undefined;
  return AI_MODULES.find((m) => m.slug === slug);
}

export function moduleIndex(id: AiModuleId): number {
  return AI_MODULES.findIndex((m) => m.id === id);
}

export interface TriQuizItem {
  q: Tri;
  options: Tri[];
  correct: number;
  why: Tri;
}

export const AI_QUIZZES: Record<AiModuleId, TriQuizItem[]> = {
  data: [
    {
      q: { vi: 'Người trẻ hay bỏ trống ô "số tiền vay" hơn người lớn tuổi. Kiểu thiếu dữ liệu này gọi là gì?', en: 'Young applicants leave "loan amount" blank more often. What kind of missingness is this?', zh: '年轻申请人更常把“贷款金额”留空。这属于哪种缺失？' },
      options: [
        { vi: 'Thiếu hoàn toàn ngẫu nhiên (MCAR)', en: 'Missing completely at random (MCAR)', zh: '完全随机缺失（MCAR）' },
        { vi: 'Thiếu ngẫu nhiên có điều kiện (MAR)', en: 'Missing at random (MAR)', zh: '随机缺失（MAR）' },
        { vi: 'Không phải thiếu dữ liệu', en: 'Not missing data at all', zh: '不算缺失' },
      ],
      correct: 1,
      why: { vi: 'Xác suất thiếu phụ thuộc một biến quan sát được (tuổi). Xóa dòng thiếu sẽ làm mẫu lệch về người lớn tuổi, nên điền giá trị hoặc thêm cờ "bị thiếu" thường tốt hơn.', en: 'The chance of a blank depends on an observed variable (age). Dropping those rows skews the sample towards older people, so imputing or adding a "was missing" flag is usually better.', zh: '缺失概率取决于可观测变量（年龄）。删除这些行会让样本偏向年长者，因此填补或加“曾缺失”标记通常更好。' },
    },
    {
      q: { vi: 'Số tiền vay 2.500.000 DM xuất hiện vì nhập nhầm dấu phân cách hàng nghìn. Cách xử lý hợp lý nhất?', en: 'A loan of 2,500,000 DM appears because of a thousands-separator typo. Best fix?', zh: '因千分位符录入错误出现了 2,500,000 马克的贷款。最合理的处理？' },
      options: [
        { vi: 'Giữ nguyên, mô hình tự học', en: 'Keep it, the model will cope', zh: '保持不变，让模型自己学' },
        { vi: 'Dùng luật nghiệp vụ để sửa về đúng đơn vị', en: 'Use a business rule to restore the right unit', zh: '用业务规则恢复正确单位' },
        { vi: 'Xóa cả cột số tiền', en: 'Drop the whole amount column', zh: '删除整个金额列' },
      ],
      correct: 1,
      why: { vi: 'Khi biết cơ chế sinh lỗi, sửa theo luật giữ được thông tin thật. Cắt ngưỡng (winsorize) chỉ kéo về giá trị biên, còn xóa cột làm mất một biến dự báo mạnh.', en: 'When you know how the error arose, a rule recovers the true value. Winsorising only pulls it to the edge, and dropping the column loses a strong predictor.', zh: '知道错误成因时，按规则修正可还原真实值。缩尾只会把它拉到边界，删除整列则丢掉一个强预测变量。' },
    },
    {
      q: { vi: 'Vì sao trong bài này mô hình luôn được chấm trên tập kiểm tra sạch, không bị làm bẩn?', en: 'Why is the model always scored on a clean, untouched test set here?', zh: '为什么本课始终在未被污染的干净测试集上评估模型？' },
      options: [
        { vi: 'Để đo đúng chất lượng dự báo trên khách hàng thật', en: 'To measure true predictive quality on real customers', zh: '为了衡量在真实客户上的真实预测质量' },
        { vi: 'Vì tập kiểm tra nhỏ hơn', en: 'Because the test set is smaller', zh: '因为测试集更小' },
        { vi: 'Để AUC luôn bằng 1', en: 'So AUC is always 1', zh: '让 AUC 始终为 1' },
      ],
      correct: 0,
      why: { vi: 'Làm sạch là một phần của mô hình. Chỉ khi chấm trên dữ liệu chuẩn, không dính quyết định làm sạch, ta mới biết cách làm sạch nào thực sự giúp.', en: 'Cleaning is part of the model. Only a clean benchmark untouched by cleaning choices tells you which recipe really helps.', zh: '清洗本身就是模型的一部分。只有在不受清洗选择影响的干净基准上评估，才能知道哪种方法真正有效。' },
    },
  ],
  overfit: [
    {
      q: { vi: 'Đa thức bậc 15 có sai số huấn luyện gần 0 nhưng sai số kiểm tra rất lớn. Đó là:', en: 'A degree-15 polynomial has near-zero training error but huge test error. That is:', zh: '15 次多项式训练误差接近 0，测试误差却很大。这是：' },
      options: [
        { vi: 'Thiếu khớp (độ chệch cao)', en: 'Underfitting (high bias)', zh: '欠拟合（高偏差）' },
        { vi: 'Quá khớp (phương sai cao)', en: 'Overfitting (high variance)', zh: '过拟合（高方差）' },
        { vi: 'Mô hình hoàn hảo', en: 'A perfect model', zh: '完美模型' },
      ],
      correct: 1,
      why: { vi: 'Mô hình học thuộc cả nhiễu của 30 điểm. Đổi mẫu khác là đường cong thay đổi dữ dội: phương sai cao.', en: 'The model memorised the noise in 30 points. Draw a new sample and the curve swings wildly: high variance.', zh: '模型记住了 30 个点中的噪声。换一个样本曲线就剧烈变化：高方差。' },
    },
    {
      q: { vi: 'Tăng λ của ridge thì điều gì xảy ra?', en: 'What happens as ridge λ increases?', zh: '岭回归的 λ 增大会怎样？' },
      options: [
        { vi: 'Hệ số co về 0, đường cong mượt hơn', en: 'Coefficients shrink towards 0 and the curve smooths out', zh: '系数向 0 收缩，曲线更平滑' },
        { vi: 'Mô hình thêm bậc', en: 'The model gains degrees', zh: '模型阶数增加' },
        { vi: 'Sai số huấn luyện giảm', en: 'Training error falls', zh: '训练误差下降' },
      ],
      correct: 0,
      why: { vi: 'Ridge phạt độ lớn hệ số: giảm phương sai, đổi lại tăng một chút độ chệch. Sai số huấn luyện tăng nhẹ nhưng sai số trên dữ liệu mới thường giảm.', en: 'Ridge penalises coefficient size: less variance for a little more bias. Training error rises slightly while error on new data usually falls.', zh: '岭回归惩罚系数大小：以少量偏差换取更低方差。训练误差略升，新数据误差通常下降。' },
    },
    {
      q: { vi: 'Kiểm định chéo 5 lớp dùng để làm gì?', en: 'What is 5-fold cross-validation for?', zh: '5 折交叉验证用来做什么？' },
      options: [
        { vi: 'Ước lượng sai số trên dữ liệu mới mà không đụng tới tập kiểm tra cuối', en: 'Estimate error on new data without touching the final test set', zh: '在不动用最终测试集的情况下估计新数据误差' },
        { vi: 'Tăng gấp 5 lần dữ liệu', en: 'Multiply the data by 5', zh: '把数据扩大 5 倍' },
        { vi: 'Làm mô hình chạy nhanh hơn', en: 'Make the model faster', zh: '让模型更快' },
      ],
      correct: 0,
      why: { vi: 'Mỗi lần giữ lại 1/5 dữ liệu để chấm, lặp 5 lần rồi lấy trung bình. Chọn siêu tham số theo sai số này, còn tập kiểm tra để dành cho lần chấm cuối.', en: 'Hold out one fifth each time, repeat five times and average. Tune hyperparameters on this, and keep the test set for the final score.', zh: '每次留出 1/5 数据评估，重复 5 次取平均。据此调参，测试集留到最后评分。' },
    },
  ],
  logit: [
    {
      q: { vi: '70% hồ sơ là khách tốt. Mô hình "duyệt hết" đạt độ chính xác 70%. Điều đó nói gì?', en: '70% of files are good. An "approve everyone" model scores 70% accuracy. What does it show?', zh: '70% 的档案是好客户。“全部批准”的模型准确率为 70%。说明什么？' },
      options: [
        { vi: 'Độ chính xác là thước đo kém khi nhãn mất cân bằng', en: 'Accuracy is a poor metric with imbalanced labels', zh: '标签不平衡时准确率是糟糕的指标' },
        { vi: 'Mô hình đó khá tốt', en: 'That model is quite good', zh: '该模型相当好' },
        { vi: 'Nên bỏ hồi quy logistic', en: 'Logistic regression should be dropped', zh: '应放弃逻辑回归' },
      ],
      correct: 0,
      why: { vi: 'Nó không bắt được một khách xấu nào (recall = 0). Hãy nhìn AUC, recall và nhất là tổng chi phí.', en: 'It catches no bad borrower at all (recall = 0). Look at AUC, recall and above all total cost.', zh: '它一个坏客户都抓不到（召回率 = 0）。应看 AUC、召回率，尤其是总成本。' },
    },
    {
      q: { vi: 'Cho vay nhầm người xấu tốn 5, từ chối nhầm người tốt tốn 1. Ngưỡng xác suất nợ xấu tối ưu về lý thuyết là:', en: 'Lending to a bad borrower costs 5, rejecting a good one costs 1. The theoretical optimal default-probability cut-off is:', zh: '把钱借给坏客户成本 5，拒绝好客户成本 1。理论最优违约概率阈值是：' },
      options: [
        { vi: '0,5', en: '0.5', zh: '0.5' },
        { vi: '1/(1+5) ≈ 0,17', en: '1/(1+5) ≈ 0.17', zh: '1/(1+5) ≈ 0.17' },
        { vi: '5/6 ≈ 0,83', en: '5/6 ≈ 0.83', zh: '5/6 ≈ 0.83' },
      ],
      correct: 1,
      why: { vi: 'Từ chối khi p·5 > (1−p)·1, tức p > 1/6. Ngưỡng 0,5 chỉ đúng khi hai loại sai lầm tốn như nhau và xác suất đã hiệu chỉnh tốt.', en: 'Reject when p·5 > (1−p)·1, i.e. p > 1/6. A 0.5 cut-off is right only when both errors cost the same and probabilities are well calibrated.', zh: '当 p·5 > (1−p)·1 即 p > 1/6 时拒绝。只有两类错误成本相同且概率校准良好时，0.5 才正确。' },
    },
    {
      q: { vi: 'AUC = 0,78 nghĩa là gì?', en: 'What does AUC = 0.78 mean?', zh: 'AUC = 0.78 是什么意思？' },
      options: [
        { vi: 'Mô hình đúng 78% số hồ sơ', en: 'The model is right on 78% of files', zh: '模型对 78% 的档案判断正确' },
        { vi: 'Chọn ngẫu nhiên một khách xấu và một khách tốt, 78% khả năng khách xấu bị chấm rủi ro cao hơn', en: 'Pick a random bad and a random good borrower: 78% chance the bad one gets the higher risk score', zh: '随机选一个坏客户和一个好客户，坏客户风险分更高的概率为 78%' },
        { vi: '78% khách được duyệt', en: '78% of applicants are approved', zh: '78% 的申请获批' },
      ],
      correct: 1,
      why: { vi: 'AUC đo khả năng xếp hạng, không phụ thuộc ngưỡng. 0,5 là đoán bừa, 1 là xếp hạng hoàn hảo.', en: 'AUC measures ranking ability, independent of the cut-off. 0.5 is a coin flip, 1 is perfect ranking.', zh: 'AUC 衡量排序能力，与阈值无关。0.5 等于瞎猜，1 为完美排序。' },
    },
  ],
  trees: [
    {
      q: { vi: 'Cây sâu 10 tầng có độ chính xác huấn luyện gần 100% nhưng AUC kiểm tra thấp hơn cây 3 tầng. Vì sao?', en: 'A 10-level tree is nearly 100% accurate in training but has lower test AUC than a 3-level tree. Why?', zh: '10 层的树训练准确率近 100%，测试 AUC 却低于 3 层树。为什么？' },
      options: [
        { vi: 'Lá quá nhỏ, cây học thuộc từng hồ sơ', en: 'Leaves are tiny, so the tree memorises single files', zh: '叶子太小，树记住了单个档案' },
        { vi: 'Thiếu dữ liệu huấn luyện', en: 'Not enough training data', zh: '训练数据不足' },
        { vi: 'Gini tính sai', en: 'Gini was computed wrongly', zh: 'Gini 算错了' },
      ],
      correct: 0,
      why: { vi: 'Mỗi lá chỉ còn vài hồ sơ nên quy tắc phản ánh nhiễu. Giới hạn độ sâu và số mẫu tối thiểu mỗi lá là cách "tỉa cây".', en: 'Each leaf holds a handful of files, so its rule reflects noise. Limiting depth and minimum leaf size "prunes" the tree.', zh: '每个叶子只剩几份档案，规则反映的是噪声。限制深度与叶子最小样本数就是“剪枝”。' },
    },
    {
      q: { vi: 'Rừng ngẫu nhiên giảm quá khớp nhờ đâu?', en: 'How does a random forest reduce overfitting?', zh: '随机森林如何降低过拟合？' },
      options: [
        { vi: 'Mỗi cây học trên mẫu bootstrap và tập biến ngẫu nhiên, rồi lấy trung bình', en: 'Each tree learns on a bootstrap sample and random variables, then they are averaged', zh: '每棵树在自助样本与随机变量子集上学习，再取平均' },
        { vi: 'Dùng một cây rất sâu', en: 'It uses one very deep tree', zh: '用一棵很深的树' },
        { vi: 'Bỏ bớt dữ liệu xấu', en: 'It removes bad data', zh: '删掉坏数据' },
      ],
      correct: 0,
      why: { vi: 'Các cây sai theo những hướng khác nhau; lấy trung bình triệt tiêu một phần sai số ngẫu nhiên (giảm phương sai).', en: 'Trees err in different directions; averaging cancels part of the random error (lower variance).', zh: '各棵树的错误方向不同，取平均可抵消部分随机误差（降低方差）。' },
    },
    {
      q: { vi: 'Xáo trộn cột "tài khoản âm" làm AUC giảm 0,06. Kết luận đúng là:', en: 'Shuffling "overdrawn account" lowers AUC by 0.06. The right conclusion is:', zh: '打乱“账户透支”列使 AUC 下降 0.06。正确结论是：' },
      options: [
        { vi: 'Tài khoản âm gây ra nợ xấu', en: 'An overdrawn account causes default', zh: '账户透支导致违约' },
        { vi: 'Mô hình dựa nhiều vào biến này để dự báo', en: 'The model relies heavily on this variable to predict', zh: '模型在很大程度上依赖该变量进行预测' },
        { vi: 'Biến này nên bị xóa', en: 'This variable should be removed', zh: '应删除该变量' },
      ],
      correct: 1,
      why: { vi: 'Tầm quan trọng hoán vị đo mức mô hình phụ thuộc vào biến, không chứng minh quan hệ nhân quả.', en: 'Permutation importance measures how much the model leans on a variable; it does not prove causation.', zh: '置换重要性衡量模型对变量的依赖程度，并不证明因果关系。' },
    },
  ],
  timeseries: [
    {
      q: { vi: 'Vì sao không được chia ngẫu nhiên train/test với chuỗi giá?', en: 'Why must price series not be split train/test at random?', zh: '为什么价格序列不能随机划分训练/测试集？' },
      options: [
        { vi: 'Mô hình được học từ những ngày sau ngày nó dự báo', en: 'The model learns from days after the ones it predicts', zh: '模型会从预测日之后的日子中学习' },
        { vi: 'Vì chia ngẫu nhiên chậm', en: 'Because random splits are slow', zh: '因为随机划分很慢' },
        { vi: 'Không có lý do', en: 'There is no reason', zh: '没有理由' },
      ],
      correct: 0,
      why: { vi: 'Các ngày liền kề rất giống nhau, chia ngẫu nhiên cho mô hình "nhìn thấy" tương lai. Thực tế chỉ có dữ liệu quá khứ, nên phải kiểm định trượt theo thời gian.', en: 'Neighbouring days are alike, so a random split lets the model see the future. In reality only the past is available, so test walk-forward in time.', zh: '相邻日子非常相似，随机划分让模型“看到”未来。现实中只有过去的数据，因此必须按时间滚动前推检验。' },
    },
    {
      q: { vi: 'Đặc trưng "độ lệch so với MA căn giữa 11 phiên" làm độ chính xác vọt lên 75%. Bạn nên:', en: 'The "gap to an 11-day centred MA" feature lifts accuracy to 75%. You should:', zh: '“与 11 日居中均线的偏离”特征让准确率飙到 75%。你应该：' },
      options: [
        { vi: 'Đem đi giao dịch ngay', en: 'Trade it right away', zh: '立即用于交易' },
        { vi: 'Nghi ngờ rò rỉ: MA căn giữa dùng 5 phiên tương lai', en: 'Suspect leakage: a centred MA uses 5 future days', zh: '怀疑泄漏：居中均线用到了未来 5 天' },
        { vi: 'Thêm nhiều đặc trưng như vậy hơn', en: 'Add more such features', zh: '加更多类似特征' },
      ],
      correct: 1,
      why: { vi: 'Kết quả "quá đẹp để là thật" trên thị trường gần như luôn là rò rỉ. Mọi đặc trưng tại ngày t chỉ được dùng thông tin có trước hết ngày t.', en: 'A result too good to be true in markets is almost always leakage. Every feature at day t may use only information available by the end of day t.', zh: '市场上“好得不像真的”的结果几乎都是泄漏。第 t 天的特征只能使用 t 日收盘前已有的信息。' },
    },
    {
      q: { vi: 'Mô hình đúng 53% nhưng chiến lược thua mua-và-giữ sau phí. Lý do hợp lý nhất?', en: 'The model is right 53% of the time but the strategy loses to buy-and-hold after costs. Most likely reason?', zh: '模型准确率 53%，但扣费后策略跑输买入持有。最可能的原因？' },
      options: [
        { vi: 'Phí giao dịch và việc bỏ lỡ những phiên tăng mạnh ăn hết lợi thế nhỏ', en: 'Trading costs and missing the big up days eat the small edge', zh: '交易费用和错过大涨日吃掉了微小优势' },
        { vi: 'Độ chính xác 53% là quá cao', en: '53% accuracy is too high', zh: '53% 准确率太高' },
        { vi: 'Mua-và-giữ luôn thắng', en: 'Buy-and-hold always wins', zh: '买入持有总是赢' },
      ],
      correct: 0,
      why: { vi: 'Đúng hướng nhiều lần nhưng sai đúng những phiên biến động lớn vẫn lỗ. Lợi thế thống kê nhỏ phải lớn hơn chi phí mới có giá trị kinh tế.', en: 'Being right often but wrong on the big days still loses. A small statistical edge has economic value only if it beats costs.', zh: '经常判断正确，却恰恰错过大波动日，依然亏损。微小统计优势必须超过成本才有经济价值。' },
    },
  ],
  rag: [
    {
      q: { vi: 'RAG giảm "ảo giác" của mô hình ngôn ngữ bằng cách nào?', en: 'How does RAG reduce language-model hallucination?', zh: 'RAG 如何减少大模型“幻觉”？' },
      options: [
        { vi: 'Tìm đoạn tài liệu liên quan và đưa vào câu lệnh để mô hình trả lời dựa trên đó', en: 'It retrieves relevant passages and puts them in the prompt so the answer is grounded', zh: '检索相关段落放入提示词，让模型基于其回答' },
        { vi: 'Huấn luyện lại mô hình', en: 'It retrains the model', zh: '重新训练模型' },
        { vi: 'Tăng nhiệt độ sinh văn bản', en: 'It raises the sampling temperature', zh: '提高采样温度' },
      ],
      correct: 0,
      why: { vi: 'Nếu bước truy hồi không tìm đúng tài liệu thì mô hình vẫn có thể bịa. Vì vậy phải chấm truy hồi (Recall@k, MRR) trước khi chấm câu trả lời.', en: 'If retrieval misses the right document the model can still make things up, so score retrieval (Recall@k, MRR) before the answers.', zh: '若检索没找到正确文档，模型仍可能编造。因此要先评测检索（Recall@k、MRR），再评测答案。' },
    },
    {
      q: { vi: 'Tăng top-k từ 3 lên 20 đoạn thì thường:', en: 'Raising top-k from 3 to 20 passages usually:', zh: '把 top-k 从 3 提到 20 通常会：' },
      options: [
        { vi: 'Recall tăng nhưng chi phí token tăng và mô hình dễ bỏ sót thông tin ở giữa', en: 'Raises recall but also token cost, and the model may miss what sits in the middle', zh: '召回率上升，但 token 成本增加，模型也更易忽略中间的信息' },
        { vi: 'Luôn tốt hơn, không tốn gì', en: 'Is always better at no cost', zh: '总是更好且零成本' },
        { vi: 'Giảm recall', en: 'Lowers recall', zh: '降低召回率' },
      ],
      correct: 0,
      why: { vi: 'Nghiên cứu "Lost in the Middle" (Liu và cộng sự, 2023) cho thấy mô hình dùng thông tin ở đầu và cuối ngữ cảnh tốt hơn ở giữa. Nhiều đoạn hơn không đồng nghĩa trả lời tốt hơn.', en: '"Lost in the Middle" (Liu et al., 2023) showed models use information at the start and end of the context better than in the middle. More passages do not mean better answers.', zh: '《Lost in the Middle》（Liu 等，2023）表明模型对上下文开头和结尾的信息利用好于中间。段落越多不等于回答越好。' },
    },
    {
      q: { vi: 'Bộ nhớ đệm câu lệnh (prompt caching) tiết kiệm tiền khi nào?', en: 'When does prompt caching save money?', zh: '提示词缓存何时能省钱？' },
      options: [
        { vi: 'Khi phần đầu câu lệnh (hướng dẫn hệ thống, tài liệu cố định) lặp lại ở nhiều câu hỏi', en: 'When the start of the prompt (system instructions, fixed documents) repeats across queries', zh: '当提示词开头（系统指令、固定文档）在多次提问中重复时' },
        { vi: 'Khi mỗi câu hỏi hoàn toàn khác nhau', en: 'When every query is entirely different', zh: '当每次提问完全不同时' },
        { vi: 'Không bao giờ', en: 'Never', zh: '从不' },
      ],
      correct: 0,
      why: { vi: 'Phần tiền tố giống nhau được tính giá đọc đệm, thường chỉ 10–25% giá đầu vào thường. Đoạn truy hồi thay đổi theo câu hỏi nên không được giảm.', en: 'The identical prefix is billed at the cache-read rate, often 10–25% of the normal input price. Retrieved passages change per query, so they get no discount.', zh: '相同的前缀按缓存读取价计费，通常只有正常输入价的 10–25%。检索段落随问题变化，不享受折扣。' },
    },
  ],
  mlops: [
    {
      q: { vi: 'PSI của một đặc trưng là 0,31. Theo ngưỡng phổ biến trong ngân hàng, bạn nên:', en: 'A feature’s PSI is 0.31. By the common banking rule of thumb you should:', zh: '某特征的 PSI 为 0.31。按银行业常用经验你应该：' },
      options: [
        { vi: 'Bỏ qua, vẫn ổn định', en: 'Ignore it, it is stable', zh: '忽略，仍然稳定' },
        { vi: 'Coi là trôi dạt mạnh, điều tra và cân nhắc tái huấn luyện', en: 'Treat it as major drift, investigate and consider retraining', zh: '视为严重漂移，调查并考虑再训练' },
        { vi: 'Xóa đặc trưng ngay', en: 'Delete the feature at once', zh: '立刻删除该特征' },
      ],
      correct: 1,
      why: { vi: 'Quy ước: PSI < 0,1 ổn định, 0,1–0,25 cần theo dõi, > 0,25 trôi mạnh. Trôi dạt là tín hiệu để điều tra, chưa chắc mô hình đã hỏng.', en: 'Rule of thumb: PSI < 0.1 stable, 0.1–0.25 watch, > 0.25 major drift. Drift is a signal to investigate; the model is not necessarily broken.', zh: '经验规则：PSI < 0.1 稳定，0.1–0.25 需关注，> 0.25 严重漂移。漂移是调查信号，不代表模型一定失效。' },
    },
    {
      q: { vi: 'Khác nhau giữa trôi dạt dữ liệu (covariate drift) và trôi dạt khái niệm (concept drift)?', en: 'Covariate drift versus concept drift?', zh: '数据漂移（协变量漂移）与概念漂移有何区别？' },
      options: [
        { vi: 'Covariate: phân phối đầu vào đổi; concept: quan hệ giữa đầu vào và kết quả đổi', en: 'Covariate: the input distribution changes; concept: the input–outcome relationship changes', zh: '协变量漂移：输入分布变化；概念漂移：输入与结果的关系变化' },
        { vi: 'Hai tên gọi của một hiện tượng', en: 'Two names for the same thing', zh: '同一现象的两个名字' },
        { vi: 'Concept drift chỉ xảy ra với văn bản', en: 'Concept drift only happens with text', zh: '概念漂移只发生在文本上' },
      ],
      correct: 0,
      why: { vi: 'PSI trên đầu vào bắt được covariate drift. Concept drift có khi không đổi PSI đầu vào mà chỉ lộ ra khi nhãn thật về và AUC giảm, nên cần theo dõi cả hiệu năng.', en: 'PSI on inputs catches covariate drift. Concept drift may leave input PSI unchanged and only show when real labels arrive and AUC falls, so monitor performance too.', zh: '输入端 PSI 能发现协变量漂移。概念漂移可能不改变输入 PSI，只在真实标签回来、AUC 下降时显现，因此也要监控性能。' },
    },
    {
      q: { vi: 'Tái huấn luyện theo cửa sổ trượt (chỉ dùng dữ liệu gần đây) có nhược điểm gì?', en: 'What is the downside of sliding-window retraining (recent data only)?', zh: '滑动窗口再训练（只用近期数据）有什么缺点？' },
      options: [
        { vi: 'Ít dữ liệu hơn nên ước lượng nhiễu hơn, có thể quên các chế độ thị trường cũ', en: 'Less data means noisier estimates and it can forget older market regimes', zh: '数据更少导致估计更嘈杂，并可能遗忘旧的市场状态' },
        { vi: 'Không có nhược điểm', en: 'None', zh: '没有缺点' },
        { vi: 'Luôn làm AUC bằng 0,5', en: 'It always makes AUC 0.5', zh: '总是让 AUC 等于 0.5' },
      ],
      correct: 0,
      why: { vi: 'Đây là đánh đổi thích nghi – ổn định. Ngân hàng thường kết hợp: giám sát PSI hằng tháng, kiểm định lại định kỳ và chỉ tái huấn luyện khi có bằng chứng.', en: 'It is an adaptivity–stability trade-off. Banks typically combine monthly PSI monitoring, periodic validation and retraining only on evidence.', zh: '这是适应性与稳定性的权衡。银行通常结合每月 PSI 监控、定期验证，并仅在有证据时再训练。' },
    },
  ],
};

export const AI_FAQ: { q: Tri; a: Tri }[] = [
  {
    q: { vi: 'Phòng Thí nghiệm AI & Dữ liệu dùng dữ liệu gì?', en: 'What data does the AI & Data Lab use?', zh: 'AI 与数据实验室使用哪些数据？' },
    a: {
      vi: 'Bộ hồ sơ tín dụng thật UCI Statlog German Credit (1.000 hồ sơ, 30% nợ xấu, giấy phép CC BY 4.0); giá đóng cửa ngày thật của VN-Index (VPS) và Bitcoin (Yahoo Finance); bảng giá mô hình ngôn ngữ từ OpenRouter; kho AI Skills của VNEconomics làm tài liệu cho RAG. Khi chưa tải được, trang dùng dữ liệu tổng hợp và ghi rõ.',
      en: 'The real UCI Statlog German Credit data (1,000 files, 30% defaults, CC BY 4.0); real daily closes of the VN-Index (VPS) and Bitcoin (Yahoo Finance); language-model prices from OpenRouter; and the VNEconomics AI Skills library as the RAG corpus. If loading fails the page uses clearly labelled synthetic data.',
      zh: '真实的 UCI Statlog 德国信用数据（1,000 份档案，30% 违约，CC BY 4.0 许可）；VN 指数（VPS）与比特币（Yahoo Finance）的真实日收盘价；来自 OpenRouter 的大模型价格；以及作为 RAG 语料的 VNEconomics AI Skills 库。加载失败时使用明确标注的合成数据。',
    },
  },
  {
    q: { vi: 'Các mô hình có chạy thật không hay chỉ là công thức minh họa?', en: 'Do the models really run, or are they illustrative formulas?', zh: '模型是真的在运行，还是示意公式？' },
    a: {
      vi: 'Chạy thật ngay trên trình duyệt của bạn: hồi quy logistic giải bằng Newton–IRLS, cây CART chia theo Gini, rừng ngẫu nhiên bootstrap, BM25, PSI, kiểm định trượt. Mỗi lần đổi tham số là một lần huấn luyện lại; mọi con số trên trang đều tính từ dữ liệu.',
      en: 'They really run in your browser: logistic regression solved by Newton–IRLS, CART trees split on Gini, bootstrap random forests, BM25, PSI and walk-forward testing. Every parameter change retrains; every number on the page is computed from data.',
      zh: '真实地在你的浏览器中运行：用 Newton–IRLS 求解的逻辑回归、按 Gini 分裂的 CART 树、自助法随机森林、BM25、PSI 与滚动前推检验。每次改参数都会重新训练，页面上每个数字都由数据计算得出。',
    },
  },
  {
    q: { vi: 'Vì sao bỏ biến giới tính và quốc tịch trong dữ liệu tín dụng?', en: 'Why are sex and foreign-worker status removed from the credit data?', zh: '为什么在信用数据中去掉性别与外籍劳工变量？' },
    a: {
      vi: 'Bộ dữ liệu gốc có hai biến này, nhưng dùng chúng để xét duyệt vay là phân biệt đối xử và trái nguyên tắc AI có trách nhiệm. Lưu ý: bỏ biến chưa đủ bảo đảm công bằng vì các biến khác có thể "đại diện" cho chúng; cần kiểm tra kết quả theo nhóm.',
      en: 'The original data includes them, but using them to approve loans is discriminatory and against responsible-AI principles. Note that dropping a variable is not enough for fairness, since other variables can proxy for it; outcomes should be checked by group.',
      zh: '原始数据包含这两个变量，但用它们审批贷款属于歧视，违背负责任 AI 原则。注意：删除变量不足以保证公平，其他变量可能成为其代理，应按群体检查结果。',
    },
  },
  {
    q: { vi: 'Có thể dự báo giá chứng khoán hay Bitcoin để kiếm lời bằng mô hình ở bài 5 không?', en: 'Can the lesson 5 model forecast stocks or Bitcoin for profit?', zh: '第 5 课的模型能预测股票或比特币来赚钱吗？' },
    a: {
      vi: 'Không nên kỳ vọng. Bài 5 cho thấy độ chính xác thật thường chỉ quanh 50–55% và lợi thế nhỏ dễ bị phí giao dịch xóa sạch; kết quả rất cao gần như luôn do rò rỉ dữ liệu. Đây là công cụ học tập, không phải khuyến nghị đầu tư.',
      en: 'Do not expect to. Lesson 5 shows honest accuracy usually sits around 50–55% and small edges vanish after costs; very high scores almost always come from leakage. It is a learning tool, not investment advice.',
      zh: '不要抱此期望。第 5 课表明真实准确率通常只有 50–55%，微小优势很容易被交易费用抹平；极高的分数几乎都来自数据泄漏。这是学习工具，不构成投资建议。',
    },
  },
  {
    q: { vi: 'Tiến độ và CSV của tôi có bị gửi lên máy chủ không?', en: 'Are my progress and CSV sent to a server?', zh: '我的进度与 CSV 会上传服务器吗？' },
    a: {
      vi: 'Không. Tiến độ lưu trên trình duyệt; tệp CSV được đọc và phân tích ngay trên máy bạn. Chỉ khi bạn bấm hỏi Cố vấn AI, các con số tóm tắt mới được gửi tới nhà cung cấp AI bằng khóa cá nhân (BYOK) của bạn.',
      en: 'No. Progress stays in your browser and CSV files are read and analysed on your device. Only when you ask the AI advisor are summary numbers sent to your AI provider with your own key (BYOK).',
      zh: '不会。进度保存在浏览器中，CSV 文件在你的设备上读取和分析。只有当你向 AI 顾问提问时，摘要数字才会用你自己的密钥（BYOK）发送给 AI 服务商。',
    },
  },
];

export const AI_DISCLAIMER: Tri = {
  vi: 'Công cụ học tập, không phải khuyến nghị đầu tư hay quyết định tín dụng.',
  en: 'A learning tool, not investment advice or a credit decision.',
  zh: '学习工具，不构成投资建议或信贷决策。',
};

/**
 * 12 câu hỏi có đáp án để chấm bộ máy truy hồi trên kho AI Skills (expect = slug skill đúng).
 * Cố ý diễn đạt khác từ ngữ trong tài liệu (như người dùng thật) để thấy giới hạn của truy hồi theo từ khóa.
 */
export const RAG_EVAL_QUERIES: EvalQuery[] = [
  { q: 'làm sao biết tài liệu AI gợi ý cho bài báo là có thật', expect: 'citation-integrity-check' },
  { q: 'định dạng danh mục tham khảo theo kiểu Hiệp hội Tâm lý học Mỹ', expect: 'ra-soat-trich-dan-apa' },
  { q: 'đề tài của tôi có gì mới so với các nghiên cứu trước', expect: 'research-gap-finder' },
  { q: 'góp ý bài tốt nghiệp có phân tích nhân tố khám phá', expect: 'nhan-xet-khoa-luan-nghien-cuu' },
  { q: 'báo cáo thực tập tại công ty, phần giải pháp đã ổn chưa', expect: 'nhan-xet-khoa-luan-ung-dung' },
  { q: 'lập trình hợp đồng thông minh trên Cardano', expect: 'cardano-foundation-dev-skills' },
  { q: 'định giá doanh nghiệp bằng chiết khấu dòng tiền', expect: 'anthropic-financial-services' },
  { q: 'được công cụ tìm kiếm AI nhắc tới website', expect: 'geo-seo-ai-search-optimizer' },
  { q: 'soạn đề kiểm tra và tiêu chí chấm điểm cho lớp học', expect: 'full-stack-teaching-skills' },
  { q: 'viết tiếng Anh trang trọng hơn cho bản thảo gửi tạp chí', expect: 'academic-english-check' },
  { q: 'chuẩn bị bảo vệ đề cương nghiên cứu sinh', expect: 'phd-proposal-review' },
  { q: 'làm bài thuyết trình từ tài liệu PDF', expect: 'anthropic-pptx-pdf-academic' },
];
