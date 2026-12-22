/**
 * Nội dung tĩnh của trang Luyện tập (/luyen-tap/): 7 mục, cơ sở khoa học, FAQ, luật điểm.
 * Khối SSR 4e3 trong api/ssr_render.php và api/sitemap.php phải khớp (tests/practice_page.test.mjs kiểm).
 */
export interface Tri {
  vi: string;
  en: string;
  zh: string;
}

export const PRACTICE_BASE = '/luyen-tap/';

export type CoreDomain = 'kinh-te-so' | 'blockchain-tai-san-so' | 'ai-cong-nghe' | 'digital-marketing' | 'nghien-cuu-khoa-hoc';

export const CORE_DOMAINS: { id: CoreDomain; label: Tri }[] = [
  { id: 'kinh-te-so', label: { vi: 'Kinh tế số', en: 'Digital economy', zh: '数字经济' } },
  { id: 'blockchain-tai-san-so', label: { vi: 'Blockchain & tài sản số', en: 'Blockchain & digital assets', zh: '区块链与数字资产' } },
  { id: 'ai-cong-nghe', label: { vi: 'AI & công nghệ', en: 'AI & technology', zh: 'AI 与技术' } },
  { id: 'digital-marketing', label: { vi: 'Digital marketing', en: 'Digital marketing', zh: '数字营销' } },
  { id: 'nghien-cuu-khoa-hoc', label: { vi: 'Nghiên cứu khoa học', en: 'Academic research', zh: '学术研究' } },
];

export type PracticeSectionId = 'today' | 'quiz' | 'problems' | 'cards' | 'mistakes' | 'exam' | 'analytics';

export interface PracticeSectionMeta {
  id: PracticeSectionId;
  slug: string;
  tab: Tri;
  title: Tri;
  summary: Tri;
}

export const PRACTICE_SECTIONS: PracticeSectionMeta[] = [
  {
    id: 'today',
    slug: 'phien-hom-nay',
    tab: { vi: 'Phiên hôm nay', en: 'Today', zh: '今日练习' },
    title: { vi: 'Phiên luyện tập hôm nay', en: "Today's practice session", zh: '今日练习' },
    summary: {
      vi: 'Mười câu do trang chọn cho bạn: câu sai đến hạn làm lại, lĩnh vực đang yếu, bài tính toán và câu mới, trộn xen kẽ các chủ đề.',
      en: 'Ten questions chosen for you: mistakes due for another try, your weaker fields, calculation problems and new questions, with topics interleaved.',
      zh: '为你挑选的十道题：到期重做的错题、较弱的领域、计算题与新题，并交错安排不同主题。',
    },
  },
  {
    id: 'quiz',
    slug: 'trac-nghiem',
    tab: { vi: 'Trắc nghiệm', en: 'Quiz', zh: '测验' },
    title: { vi: 'Trắc nghiệm có khai mức tự tin', en: 'Quiz with confidence ratings', zh: '带自信度评估的测验' },
    summary: {
      vi: 'Chọn lĩnh vực và độ khó, trả lời kèm mức tự tin rồi đọc giải thích. Có lượt tốc độ 60 giây và câu hỏi rút từ hơn 200 bài viết trên trang.',
      en: 'Pick a field and level, answer with a confidence rating, then read the explanation. Includes a 60-second sprint and questions from more than 200 site articles.',
      zh: '选择领域与难度，作答时标注自信度，再阅读解析。另有 60 秒速答，以及来自站内 200 多篇文章的题目（英文）。',
    },
  },
  {
    id: 'problems',
    slug: 'bai-tap-tinh-toan',
    tab: { vi: 'Bài tính toán', en: 'Problems', zh: '计算题' },
    title: { vi: 'Bài tập tính toán, số mới mỗi lần', en: 'Calculation problems with new numbers every time', zh: '每次换新数字的计算题' },
    summary: {
      vi: 'Hai mươi lăm dạng bài từ ROAS hòa vốn, trượt giá AMM, F1, Bayes tới cỡ mẫu và CR/AVE. Tự gõ đáp án, có gợi ý công thức, lời giải từng bước và lỗi hay mắc.',
      en: 'Twenty-five problem types from break-even ROAS, AMM slippage, F1 and Bayes to sample size and CR/AVE. Type your own answer, with a formula hint, step-by-step solution and the usual trap.',
      zh: '二十五类题目，涵盖盈亏平衡 ROAS、AMM 滑点、F1、贝叶斯、样本量与 CR/AVE。自行输入答案，附公式提示、分步解答与常见错误。',
    },
  },
  {
    id: 'cards',
    slug: 'the-ghi-nho',
    tab: { vi: 'Thẻ ghi nhớ', en: 'Flashcards', zh: '记忆卡' },
    title: { vi: 'Thẻ ghi nhớ xếp lịch bằng FSRS', en: 'Flashcards scheduled with FSRS', zh: '由 FSRS 安排复习的记忆卡' },
    summary: {
      vi: 'Hơn 230 thuật ngữ, mỗi thẻ có lịch ôn riêng theo thuật toán FSRS-6. Nhìn thuật ngữ nhớ nghĩa, hoặc đọc nghĩa rồi tự gõ thuật ngữ.',
      en: 'More than 230 terms, each with its own FSRS-6 review schedule. See the term and recall the meaning, or read the meaning and type the term.',
      zh: '230 多个术语，每张卡按 FSRS-6 算法单独安排复习。可看术语回忆释义，也可看释义输入术语。',
    },
  },
  {
    id: 'mistakes',
    slug: 'cau-sai',
    tab: { vi: 'Câu sai', en: 'Mistakes', zh: '错题' },
    title: { vi: 'Làm lại câu sai cho đến khi chắc', en: 'Redo mistakes until they stick', zh: '反复重做错题直到掌握' },
    summary: {
      vi: 'Câu sai tự vào kho và phải làm đúng hai lần, cách nhau ít nhất 3 ngày, mới được gỡ. Đúng ngay sau khi xem đáp án chưa tính là đã nhớ.',
      en: 'Wrong answers are collected here and leave only after two correct tries at least 3 days apart. Getting it right just after seeing the answer does not count as remembering.',
      zh: '答错的题会自动收录，须间隔至少 3 天答对两次才会移除。刚看过答案就答对，不算真正记住。',
    },
  },
  {
    id: 'exam',
    slug: 'thi-thu',
    tab: { vi: 'Thi thử', en: 'Mock exam', zh: '模拟考试' },
    title: { vi: 'Thi thử có tính giờ và phiếu điểm', en: 'Timed mock exam with a score report', zh: '限时模拟考试与成绩单' },
    summary: {
      vi: 'Đề 10, 20 hoặc 30 câu trộn trắc nghiệm và tính toán. Không báo đúng sai khi đang làm, được đánh dấu câu xem lại, nộp bài mới có điểm thang 10 và lời giải.',
      en: 'Papers of 10, 20 or 30 questions mixing quiz and calculation. No feedback while you work, flags for review, then a mark out of 10 with full solutions after you submit.',
      zh: '10、20 或 30 题的试卷，混合选择题与计算题。作答中不提示对错，可标记待检查，交卷后给出十分制成绩与完整解答。',
    },
  },
  {
    id: 'analytics',
    slug: 'phan-tich',
    tab: { vi: 'Phân tích', en: 'Analytics', zh: '分析' },
    title: { vi: 'Bạn đang mạnh, yếu và tự tin đúng chỗ chưa', en: 'Where you are strong, weak and overconfident', zh: '你的强项、弱项与自信是否准确' },
    summary: {
      vi: 'Tỷ lệ đúng theo lĩnh vực kèm khoảng tin cậy, so mức tự tin với kết quả thật, lịch thẻ đến hạn 14 ngày, điểm thi qua các lần và tệp sao lưu để chuyển máy.',
      en: 'Accuracy by field with confidence intervals, stated confidence against real results, cards due over 14 days, exam marks over time and a backup file for moving devices.',
      zh: '各领域正确率及置信区间、自信度与实际结果对比、未来 14 天到期卡片、历次考试成绩，以及用于更换设备的备份文件。',
    },
  },
];

export const practiceSectionBySlug = (slug?: string): PracticeSectionMeta | undefined => PRACTICE_SECTIONS.find((s) => s.slug === slug);
export const sectionPath = (id: PracticeSectionId): string => `${PRACTICE_BASE}${PRACTICE_SECTIONS.find((s) => s.id === id)?.slug}/`;

/* ─────────────── Điểm VNE ─────────────── */

export const POINTS_PER_CORRECT = 2;
/** Điểm từ câu trả lời đúng mỗi ngày. Ba nhiệm vụ ngày (30 + 25 + 35) tính riêng. Khớp trần 130 trong api/game.php. */
export const ANSWER_POINTS_CAP = 40;

/* ─────────────── Cơ sở khoa học ─────────────── */

export const EVIDENCE: { title: Tri; body: Tri; source: string; url: string }[] = [
  {
    title: { vi: 'Tự nhớ lại tốt hơn đọc lại', en: 'Recalling beats rereading', zh: '主动回忆优于重读' },
    body: {
      vi: 'Tổng quan 50 thí nghiệm trong lớp học (5.374 người học): 57% kết quả cho thấy lợi ích từ vừa đến lớn khi học bằng cách tự truy hồi.',
      en: 'A review of 50 classroom experiments (5,374 learners) found medium or large benefits from retrieval practice in 57% of the effects.',
      zh: '一项涵盖 50 个课堂实验（5,374 名学习者）的综述显示，57% 的结果表明提取练习带来中等至较大的收益。',
    },
    source: 'Agarwal, Nunes & Blunt (2021), Educational Psychology Review',
    url: 'https://doi.org/10.1007/s10648-021-09595-9',
  },
  {
    title: { vi: 'Làm đúng lại vào nhiều ngày khác nhau', en: 'Get it right again on other days', zh: '在不同日子里再次答对' },
    body: {
      vi: 'Với 533 sinh viên, học lại tới khi đúng ở nhiều buổi cách nhau giúp nhớ lâu hơn rõ rệt mà tốn ít lượt luyện thêm. Kho câu sai của trang theo nguyên tắc này.',
      en: 'With 533 students, relearning to a correct answer over several spaced sessions clearly improved long-term retention at little extra cost. The mistake list here follows that rule.',
      zh: '对 533 名学生的研究显示，在多次间隔学习中重新学到答对，能明显延长记忆，且额外练习很少。本页错题本遵循这一原则。',
    },
    source: 'Rawson & Dunlosky (2011), Journal of Experimental Psychology: General',
    url: 'https://doi.org/10.1037/a0023956',
  },
  {
    title: { vi: 'Xen kẽ chủ đề, nhưng không phải lúc nào cũng hơn', en: 'Interleaving helps, though not always', zh: '交错练习有益，但并非总是如此' },
    body: {
      vi: 'Phân tích gộp 59 nghiên cứu: xen kẽ có lợi ở mức vừa (g = 0,42), với bài toán là g = 0,34, nhưng với học từ vựng thì học theo khối lại tốt hơn (g = −0,39). Vì thế trang xen kẽ câu hỏi và bài tính, còn thẻ thuật ngữ thì cho lọc theo lĩnh vực.',
      en: 'A meta-analysis of 59 studies found a moderate benefit (g = 0.42), g = 0.34 for maths, yet blocking worked better for words (g = −0.39). So questions and problems are interleaved here, while term cards can be filtered by field.',
      zh: '一项涵盖 59 项研究的元分析发现，交错练习总体有中等收益（g = 0.42），数学任务为 g = 0.34，但词汇学习则是集中练习更好（g = −0.39）。因此本页对题目交错安排，而术语卡可按领域筛选。',
    },
    source: 'Brunmair & Richter (2019), Psychological Bulletin',
    url: 'https://pubmed.ncbi.nlm.nih.gov/31556629/',
  },
];

/* ─────────────── FAQ ─────────────── */

export const PRACTICE_FAQ: { q: Tri; a: Tri }[] = [
  {
    q: { vi: 'Nên bắt đầu từ đâu?', en: 'Where should I start?', zh: '应该从哪里开始？' },
    a: {
      vi: 'Vào Phiên hôm nay: mười câu, khoảng 10 phút. Trang tự trộn câu sai đến hạn, lĩnh vực đang yếu và câu mới. Sau đó ôn các thẻ đến hạn.',
      en: "Open Today's session: ten questions, about 10 minutes. It mixes mistakes that are due, weaker fields and new questions. Then review the cards that are due.",
      zh: '打开"今日练习"：十道题，约 10 分钟。系统会混合到期错题、薄弱领域与新题。之后再复习到期的卡片。',
    },
  },
  {
    q: { vi: 'Vì sao phải chọn mức tự tin trước khi xem đáp án?', en: 'Why rate my confidence before seeing the answer?', zh: '为什么看答案前要选择自信度？' },
    a: {
      vi: 'Để phát hiện chỗ bạn tưởng mình biết. Sau khoảng 20 câu, mục Phân tích so mức tự tin đã khai với tỷ lệ đúng thật. Mức tự tin không ảnh hưởng tới điểm.',
      en: 'To reveal what you only think you know. After about 20 answers, Analytics compares your stated confidence with your real accuracy. Confidence never affects points.',
      zh: '为了发现你"以为自己会"的地方。答完约 20 题后，"分析"会比较你标注的自信度与实际正确率。自信度不影响积分。',
    },
  },
  {
    q: { vi: 'FSRS khác gì cách ôn SM-2 trước đây?', en: 'How does FSRS differ from the earlier SM-2 schedule?', zh: 'FSRS 与之前的 SM-2 有什么不同？' },
    a: {
      vi: 'SM-2 nhân khoảng ôn với một hệ số cố định. FSRS ước tính xác suất bạn còn nhớ từng thẻ và hẹn ôn khi xác suất đó xuống tới mức bạn chọn (mặc định 90%). Lịch ôn cũ của bạn được chuyển sang tự động.',
      en: 'SM-2 multiplies the interval by a fixed factor. FSRS estimates the probability that you still remember each card and schedules a review when it drops to the level you choose (90% by default). Your old schedule is converted automatically.',
      zh: 'SM-2 用固定系数放大间隔。FSRS 会估计你仍记得每张卡片的概率，并在其降到你设定的水平（默认 90%）时安排复习。旧的复习计划会自动转换。',
    },
  },
  {
    q: { vi: 'Luyện tập được bao nhiêu VNE Points?', en: 'How many VNE Points can I earn here?', zh: '练习能获得多少 VNE 积分？' },
    a: {
      vi: 'Mỗi câu đúng được 2 điểm, tối đa 40 điểm mỗi ngày. Ba nhiệm vụ ngày cộng thêm 30, 25 và 35 điểm. Cần tài khoản miễn phí để nhận điểm; không có tài khoản vẫn luyện tập đầy đủ.',
      en: 'Each correct answer earns 2 points, up to 40 a day. Three daily quests add 30, 25 and 35 points. A free account is needed to collect points; practice itself works fully without one.',
      zh: '每答对一题得 2 分，每天最多 40 分。三项每日任务另加 30、25 与 35 分。领取积分需要免费账户；没有账户也可完整练习。',
    },
  },
  {
    q: { vi: 'Kết quả luyện tập lưu ở đâu?', en: 'Where are my results stored?', zh: '练习结果保存在哪里？' },
    a: {
      vi: 'Trên trình duyệt đang dùng, không gửi lên máy chủ. Khi đổi máy hoặc trước khi xóa dữ liệu trình duyệt, hãy tải tệp sao lưu ở mục Phân tích rồi nạp lại. Riêng điểm VNE được lưu theo tài khoản.',
      en: 'In the browser you are using; they are not sent to the server. Before changing devices or clearing browser data, download the backup file in Analytics and load it again. VNE Points are stored with your account.',
      zh: '保存在当前浏览器中，不会上传服务器。更换设备或清除浏览器数据之前，请在"分析"中下载备份文件并重新导入。VNE 积分随账户保存。',
    },
  },
];
