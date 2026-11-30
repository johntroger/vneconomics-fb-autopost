export type SkillCategorySlug =
  | 'all'
  | 'nckh-luan-an'
  | 'khoa-luan-giang-day'
  | 'kinh-te-tai-chinh'
  | 'blockchain-web3'
  | 'marketing-seo-geo'
  | 'vibecode-automation';

export type SkillCostType = 'points' | 'opensource';
export type SkillDifficulty = 'Cơ bản' | 'Trung bình' | 'Nâng cao';

export interface AISkillFAQ {
  q: string;
  a: string;
}

export interface AISkillItem {
  slug: string;
  title: string;
  categorySlug: Exclude<SkillCategorySlug, 'all'>;
  categoryName: string;
  costType: SkillCostType;
  pointsCost: number;
  difficulty: SkillDifficulty;
  shortDesc: string;
  summary: string;
  tldrAnswer: string;
  authorOrg: string;
  sourceRepo?: string;
  sourceUrl?: string;
  githubStars?: string;
  license: string;
  installCommand?: string;
  primaryTag: string;
  tags: string[];
  compatibleAgents: string[];
  formatLabel: string;
  languageLabel: string;
  isRecommended: boolean;
  isMakeInVNE: boolean;
  isAcademicEEAT: boolean;
  downloadUrl?: string;
  adviceStudent: string;
  benefitNote: string;
  useCases: string[];
  pros: string[];
  limits: string[];
  steps: string[];
  faqs: AISkillFAQ[];
  samplePrompt: string;
}

export const SKILL_CATEGORIES: { slug: SkillCategorySlug; label: string }[] = [
  { slug: 'all', label: 'Tất cả AI Skills' },
  { slug: 'nckh-luan-an', label: 'NCKH & Luận án Tiến sĩ (Q1)' },
  { slug: 'khoa-luan-giang-day', label: 'Khóa luận & Giảng dạy ĐH' },
  { slug: 'kinh-te-tai-chinh', label: 'Kinh tế số & Phân tích Tài chính' },
  { slug: 'blockchain-web3', label: 'Blockchain, Cardano & Web3' },
  { slug: 'marketing-seo-geo', label: 'Digital Marketing & SEO/GEO' },
  { slug: 'vibecode-automation', label: 'Vibe Coding & Tự động hóa' },
];

export const AI_SKILLS_CATALOG: AISkillItem[] = [
  // ============================================================================
  // 1. MAKE-IN-VNE EXCLUSIVE ACADEMIC & PRODUCTIVITY PACKS (11 PACKAGED .ZIP)
  // ============================================================================
  {
    slug: 'nhan-xet-khoa-luan-ung-dung',
    title: 'Nhận xét Khóa luận Ứng dụng (Gemini Skill)',
    categorySlug: 'khoa-luan-giang-day',
    categoryName: 'Khóa luận & Giảng dạy ĐH',
    costType: 'points',
    pointsCost: 10,
    difficulty: 'Cơ bản',
    shortDesc:
      'Bộ quy tắc & prompt chấm nhận xét khóa luận hướng ứng dụng tại doanh nghiệp (Cơ sở lý luận – Thực trạng – Giải pháp).',
    summary:
      'Gói AI Skill đóng gói chuẩn giảng viên hướng dẫn và hội đồng chấm khóa luận đại học theo hướng ứng dụng thực tiễn tại doanh nghiệp.',
    tldrAnswer:
      'Skill Nhận xét Khóa luận Ứng dụng do VNEconomics phát triển giúp giảng viên và sinh viên kiểm tra tính gắn kết giữa Thực trạng doanh nghiệp và Giải pháp đề xuất theo chuẩn đại học Việt Nam, phân loại lỗi Nghiêm trọng – Trung bình – Nhỏ và xuất bảng góp ý chi tiết chỉ trong vài phút.',
    authorOrg: 'VNEconomics Research Lab',
    license: 'VNEconomics Academic',
    primaryTag: 'Khóa luận ĐH',
    tags: ['Khóa luận', 'Thực tập', 'Giảng viên', 'Gemini'],
    compatibleAgents: ['Gemini Gem', 'Claude', 'Antigravity', 'ChatGPT'],
    formatLabel: 'Gói .ZIP + SKILL.md',
    languageLabel: 'Tiếng Việt chuẩn ĐH',
    isRecommended: true,
    isMakeInVNE: true,
    isAcademicEEAT: true,
    downloadUrl: '/wp-content/uploads/2026/08/nhan-xet-khoa-luan-ung-dung-verGemini.zip',
    adviceStudent:
      'Sinh viên nên tự chạy skill này trên bản thảo chương 2 & chương 3 trước khi nộp giảng viên để phát hiện sớm giải pháp bị chung chung.',
    benefitNote:
      'Mở khóa bằng 10 VNE Points (tự kiếm miễn phí qua điểm danh hằng ngày 100 VNE & luyện tập trên VNEconomics).',
    useCases: [
      'Rà soát tính logic giữa phần Thực trạng tại Công ty X và Giải pháp đề xuất.',
      'Chấm mức độ nghiêm trọng từng lỗi trình bày, số liệu và trích dẫn.',
      'Sinh bảng góp ý chi tiết để giảng viên hoặc sinh viên sửa ngay.',
    ],
    pros: [
      'Đánh giá đúng trình độ đại học, không áp đặt chuẩn tạp chí Q1 gây quá tải.',
      'Tách rõ lỗi cấu trúc, lỗi số liệu tài chính và lỗi văn phong.',
    ],
    limits: [
      'Cần cung cấp đủ văn bản chương Thực trạng & Giải pháp để AI đối chiếu chính xác.',
    ],
    steps: [
      'Mở khóa gói Skill bằng 10 VNE Points và tải file .zip về máy.',
      'Giải nén lấy file SKILL.md hoặc hướng dẫn cấu hình Gemini Gem.',
      'Đính kèm file Word/PDF khóa luận của sinh viên vào phiên chat Agent.',
      'Chạy lệnh nhận xét và nhận bảng lỗi phân theo mức độ ưu tiên.',
    ],
    faqs: [
      {
        q: 'Skill Nhận xét Khóa luận Ứng dụng phù hợp với ngành nào?',
        a: 'Skill được tối ưu cho các ngành Kinh tế, Quản trị kinh doanh, Marketing, Tài chính – Ngân hàng, Kế toán và Thương mại điện tử làm khóa luận theo cấu trúc Lý luận – Thực trạng – Giải pháp.',
      },
      {
        q: 'Tôi có thể dùng gói này trên Gemini hoặc ChatGPT không?',
        a: 'Có. File giải nén chứa hướng dẫn cấu hình sẵn cho Gemini Gem, Claude Project, Antigravity và Custom GPT.',
      },
      {
        q: 'Làm sao để có 10 VNE Points mở khóa?',
        a: 'Hệ thống tặng mặc định 10 VNE Points khi truy cập và tự động làm mới tối thiểu 100 VNE Points mỗi ngày, hoàn toàn không tốn tiền thật.',
      },
    ],
    samplePrompt:
      'Hãy đóng vai giảng viên phản biện khóa luận tốt nghiệp hướng ứng dụng. Đọc bản thảo đính kèm, đối chiếu tính gắn kết giữa Thực trạng tại doanh nghiệp và Hệ thống giải pháp, phân loại lỗi Nghiêm trọng / Trung bình / Nhỏ và gợi ý cách sửa cụ thể cho sinh viên.',
  },
  {
    slug: 'nhan-xet-khoa-luan-nghien-cuu',
    title: 'Nhận xét Khóa luận Nghiên cứu Định lượng',
    categorySlug: 'khoa-luan-giang-day',
    categoryName: 'Khóa luận & Giảng dạy ĐH',
    costType: 'points',
    pointsCost: 10,
    difficulty: 'Trung bình',
    shortDesc:
      'Đánh giá mô hình nghiên cứu, giả thuyết, thang đo, Cronbach Alpha, EFA, hồi quy & SEM cho khóa luận đại học.',
    summary:
      'Skill chuyên biệt cho khóa luận tốt nghiệp theo hướng nghiên cứu khoa học định lượng trong Kinh tế, Quản trị & Marketing.',
    tldrAnswer:
      'Skill Nhận xét Khóa luận Nghiên cứu Định lượng kiểm tra độ khớp từ mục tiêu, giả thuyết đến mô hình và bảng kết quả SPSS/SmartPLS (Cronbach Alpha, EFA, VIF, hồi quy, SEM), giúp sinh viên phát hiện lỗi diễn giải số liệu trước khi bảo vệ hội đồng.',
    authorOrg: 'VNEconomics Research Lab',
    license: 'VNEconomics Academic',
    primaryTag: 'Định lượng SPSS/PLS',
    tags: ['SPSS', 'SmartPLS', 'Mô hình', 'Giả thuyết'],
    compatibleAgents: ['Claude', 'Antigravity', 'Gemini', 'ChatGPT'],
    formatLabel: 'Gói .ZIP + SKILL.md',
    languageLabel: 'Tiếng Việt chuẩn ĐH',
    isRecommended: true,
    isMakeInVNE: true,
    isAcademicEEAT: true,
    downloadUrl: '/wp-content/uploads/2026/08/nhan-xet-khoa-luan-nghien-cuu.zip',
    adviceStudent:
      'Dùng ngay sau khi chạy xong bảng kết quả SPSS/SmartPLS để kiểm tra xem diễn giải hệ số beta, R² và p-value có khớp bảng số liệu không.',
    benefitNote:
      'Mở khóa bằng 10 VNE Points kiếm miễn phí từ hệ thống Learn-to-Earn.',
    useCases: [
      'Kiểm tra sự nhất quán giữa Mục tiêu, Câu hỏi nghiên cứu, Giả thuyết và Mô hình.',
      'Soi lỗi diễn giải Cronbach’s Alpha, EFA, VIF và mức ý nghĩa thống kê.',
      'Gợi ý câu hỏi phản biện hội đồng bảo vệ khóa luận.',
    ],
    pros: [
      'Bám sát cấu trúc 5 chương phổ biến tại các trường đại học kinh tế Việt Nam.',
      'Chỉ rõ chỗ sai số liệu giữa bảng và đoạn văn thuyết minh.',
    ],
    limits: [
      'Không tự chạy lại file dữ liệu gốc .sav/.csv nếu không cung cấp bảng kết quả.',
    ],
    steps: [
      'Mở khóa Skill bằng 10 VNE Points và tải gói tài nguyên .zip.',
      'Nạp nội dung SKILL.md vào Agent hoặc System Prompt.',
      'Dán chương 1–4 hoặc tải file PDF khóa luận định lượng.',
      'Yêu cầu rà soát mô hình, giả thuyết và bảng kết quả kiểm định.',
    ],
    faqs: [
      {
        q: 'Skill này hỗ trợ SPSS hay SmartPLS?',
        a: 'Hỗ trợ cả hai: kiểm tra các chỉ số độ tin cậy Cronbach Alpha, KMO/Bartlett, EFA, hồi quy đa biến (SPSS) cũng như Outer Loadings, AVE, HTMT và Bootstrapping (PLS-SEM).',
      },
      {
        q: 'Khác gì so với Skill Khóa luận Ứng dụng?',
        a: 'Skill Ứng dụng tập trung vào phân tích doanh nghiệp và giải pháp quản trị, còn Skill Nghiên cứu Định lượng kiểm tra giả thuyết khoa học, thang đo kế thừa và suy diễn thống kê.',
      },
    ],
    samplePrompt:
      'Rà soát khóa luận nghiên cứu định lượng đính kèm: kiểm tra tính liên kết từ khoảng trống nghiên cứu đến mô hình và giả thuyết, đối chiếu số liệu bảng Cronbach Alpha / EFA / Hồi quy với phần biện luận, và liệt kê 5 câu hỏi hội đồng có thể hỏi.',
  },
  {
    slug: 'q1-doctoral-dissertation',
    title: 'Q1 Doctoral Dissertation & Reviewer Critique',
    categorySlug: 'nckh-luan-an',
    categoryName: 'NCKH & Luận án Tiến sĩ (Q1)',
    costType: 'points',
    pointsCost: 10,
    difficulty: 'Nâng cao',
    shortDesc:
      'Phát triển, phản biện và nâng cấp đề cương/luận án tiến sĩ theo chuẩn tạp chí quốc tế Scopus Q1 trong Kinh tế & Quản trị.',
    summary:
      'Gói SKILL.md đóng vai Giáo sư phản biện quốc tế (Reviewer #2) giúp stress-test đóng góp lý thuyết, thiết kế nghiên cứu và cấu trúc bài báo Q1.',
    tldrAnswer:
      'Q1 Doctoral Dissertation & Reviewer Critique là gói SKILL.md chuẩn quốc tế giúp nghiên cứu sinh và giảng viên thẩm định đề cương tiến sĩ, kiểm soát nội sinh (Endogeneity), Robustness Check và soạn thư phản hồi Reviewer theo tiêu chuẩn tạp chí Scopus Q1.',
    authorOrg: 'VNEconomics Research Lab',
    license: 'VNEconomics Academic',
    primaryTag: 'Q1 Journal',
    tags: ['PhD', 'Scopus Q1', 'Reviewer #2', 'Lý thuyết nền'],
    compatibleAgents: ['Antigravity', 'Claude Code', 'Cursor', 'ChatGPT'],
    formatLabel: 'Gói .ZIP + SKILL.md',
    languageLabel: 'Song ngữ Anh – Việt',
    isRecommended: true,
    isMakeInVNE: true,
    isAcademicEEAT: true,
    downloadUrl: '/skill-packs/q1-doctoral-dissertation.zip',
    adviceStudent:
      'Đặc biệt hữu ích cho nghiên cứu sinh trước buổi bảo vệ đề cương hoặc trước khi gửi bản thảo tới tạp chí Elsevier, Springer, Emerald.',
    benefitNote: 'Mở khóa tải gói .zip đầy đủ bằng 10 VNE Points.',
    useCases: [
      'Thẩm định đóng góp lý thuyết (Theoretical Contribution) và khoảng trống tri thức.',
      'Kiểm tra tính chặt chẽ của Endogeneity, Robustness Check và cơ chế trung gian/điều tiết.',
      'Viết thư phản hồi Reviewer (Response to Reviewers) lịch sự và thuyết phục.',
    ],
    pros: [
      'Áp dụng đúng tiêu chuẩn khắt khe của tạp chí Q1 Kinh doanh, Marketing & Kinh tế.',
      'Phát hiện lỗ hổng lập luận trước khi nộp bài.',
    ],
    limits: [
      'Đòi hỏi người dùng cung cấp rõ câu hỏi nghiên cứu và bối cảnh dữ liệu.',
    ],
    steps: [
      'Mở khóa bằng 10 VNE Points và tải gói q1-doctoral-dissertation.zip.',
      'Giải nén lấy file SKILL.md đặt vào thư mục skills của Claude Code / Antigravity.',
      'Cung cấp đề cương hoặc bản thảo chương luận án.',
      'Nhận báo cáo phản biện theo từng tiêu chí Q1.',
    ],
    faqs: [
      {
        q: 'Gói này có dùng được cho bài báo gửi tạp chí quốc tế không?',
        a: 'Có. Quy chuẩn đánh giá trong SKILL.md được thiết kế đồng bộ theo cả chuẩn đề cương luận án tiến sĩ và tiêu chí bình duyệt (peer-review) của tạp chí Scopus Q1.',
      },
      {
        q: 'Skill có tự bịa tài liệu tham khảo không?',
        a: 'Không. Skill ép buộc quy tắc chỉ đánh giá trên dữ liệu và trích dẫn được cung cấp, đồng thời cảnh báo những khẳng định thiếu căn cứ lý thuyết.',
      },
    ],
    samplePrompt:
      'Act as a senior Associate Editor & Reviewer #2 for a Q1 Business/Economics journal. Stress-test the attached proposal/manuscript on theoretical positioning, research gap, causal identification, and methodological rigor. Provide actionable major/minor revision points.',
  },
  {
    slug: 'research-gap-finder',
    title: 'Research Gap Finder & Stress-Test Q1',
    categorySlug: 'nckh-luan-an',
    categoryName: 'NCKH & Luận án Tiến sĩ (Q1)',
    costType: 'points',
    pointsCost: 10,
    difficulty: 'Trung bình',
    shortDesc:
      'Phát hiện, phân loại và tự động kiểm định khoảng trống nghiên cứu qua 3 bài test (So What, Jargon Overlap, Feasibility).',
    summary:
      'Gói SKILL.md giúp nhà nghiên cứu tránh bẫy “chưa ai làm ở Việt Nam” để xây dựng khoảng trống lý thuyết thuyết phục và đề xuất mô hình khái niệm.',
    tldrAnswer:
      'Research Gap Finder tự động tìm và sàng lọc khoảng trống nghiên cứu (Research Gap) qua 3 bài kiểm định khắt khe: So What? (ý nghĩa lý thuyết), Jargon Overlap (trùng lặp khái niệm) và Feasibility (tính khả thi dữ liệu), kèm gợi ý thang đo và đoạn văn tiếng Anh học thuật.',
    authorOrg: 'VNEconomics Research Lab',
    license: 'VNEconomics Academic',
    primaryTag: 'Research Gap',
    tags: ['Gap Finder', 'Conceptual Model', 'Scopus', 'WoS'],
    compatibleAgents: ['Antigravity', 'Claude Code', 'Gemini', 'Perplexity'],
    formatLabel: 'Gói .ZIP + SKILL.md',
    languageLabel: 'Song ngữ Anh – Việt',
    isRecommended: true,
    isMakeInVNE: true,
    isAcademicEEAT: true,
    downloadUrl: '/skill-packs/research-gap-finder.zip',
    adviceStudent:
      'Hãy chạy 3 bài test So What, Jargon Overlap và Feasibility trước khi chốt tên đề tài luận văn/luận án.',
    benefitNote: 'Mở khóa tải gói .zip chuẩn bằng 10 VNE Points.',
    useCases: [
      'Tìm 3–5 hướng khoảng trống nghiên cứu có cơ sở từ tổng quan tài liệu.',
      'Loại bỏ các gap trùng lặp khái niệm (Jargon Overlap).',
      'Gợi ý thang đo chuẩn quốc tế và đoạn văn đặt vấn đề bằng tiếng Anh học thuật.',
    ],
    pros: [
      'Ngăn ngừa lỗi chọn đề tài quá cũ hoặc thiếu tính khả thi thu thập dữ liệu.',
      'Sinh sẵn khung biến độc lập – trung gian – điều tiết – phụ thuộc.',
    ],
    limits: [
      'Nên kết hợp tìm kiếm Scopus/Google Scholar thực tế để xác nhận độ mới.',
    ],
    steps: [
      'Mở khóa và tải research-gap-finder.zip.',
      'Nạp SKILL.md vào Agent có kết nối tìm kiếm web.',
      'Nhập chủ đề nghiên cứu và từ khóa chính (ví dụ: AI Trust in FinTech).',
      'Chọn 1 mô hình khái niệm vượt qua cả 3 bài test để phát triển đề cương.',
    ],
    faqs: [
      {
        q: 'Tại sao không nên lấy lý do "chưa có nghiên cứu tại Việt Nam" làm Research Gap?',
        a: 'Các tạp chí Q1 và hội đồng tiến sĩ thường bác bỏ "context-only gap". Skill này hướng dẫn bạn chuyển hóa bối cảnh Việt Nam thành cơ chế điều tiết hoặc mâu thuẫn lý thuyết có giá trị phổ quát.',
      },
      {
        q: 'Bài test Jargon Overlap kiểm tra điều gì?',
        a: 'Kiểm tra xem biến mới bạn đề xuất có thực chất trùng nghĩa với một khái niệm đã có thang đo chuẩn từ lâu hay không (ví dụ: Digital Trust vs Perceived Security).',
      },
    ],
    samplePrompt:
      'Tìm khoảng trống nghiên cứu (Research Gap) chuẩn Q1 cho chủ đề: [ĐIỀN CHỦ ĐỀ]. Hãy stress-test mỗi gap qua 3 tiêu chí: (1) So What?, (2) Jargon Overlap, (3) Feasibility; sau đó đề xuất mô hình khái niệm, lý thuyết nền và thang đo gốc.',
  },
  {
    slug: 'citation-integrity-check',
    title: 'Citation Integrity & Anti-Hallucination Audit',
    categorySlug: 'nckh-luan-an',
    categoryName: 'NCKH & Luận án Tiến sĩ (Q1)',
    costType: 'points',
    pointsCost: 10,
    difficulty: 'Cơ bản',
    shortDesc:
      'Kiểm tra từng trích dẫn trong bản thảo có thật không, đúng tác giả/năm không và có thực sự chứng minh cho nhận định đi kèm không.',
    summary:
      'Công cụ thiết yếu để phát hiện tài liệu tham khảo bị AI “bịa” (hallucination) hoặc trích dẫn sai ngữ cảnh trước khi nộp hội đồng.',
    tldrAnswer:
      'Citation Integrity Audit là quy trình kiểm chứng 2 lớp: xác minh bài báo/DOI có tồn tại thật qua Crossref/Semantic Scholar và đối chiếu xem tác giả gốc có thực sự phát biểu luận điểm đang được gán trong bản thảo hay không.',
    authorOrg: 'VNEconomics Research Lab',
    license: 'VNEconomics Academic',
    primaryTag: 'Kiểm chứng nguồn',
    tags: ['Citation', 'DOI', 'Crossref', 'Anti-Fake'],
    compatibleAgents: ['Antigravity', 'Claude Code', 'Gemini + Search'],
    formatLabel: 'Gói .ZIP + SKILL.md',
    languageLabel: 'Song ngữ Anh – Việt',
    isRecommended: true,
    isMakeInVNE: true,
    isAcademicEEAT: true,
    downloadUrl: '/skill-packs/citation-integrity-check.zip',
    adviceStudent:
      'Không bao giờ nộp bài do AI hỗ trợ viết khi chưa chạy bước kiểm chứng DOI và nội dung gốc của từng trích dẫn.',
    benefitNote: 'Mở khóa tải gói .zip bằng 10 VNE Points.',
    useCases: [
      'Đối chiếu tên bài báo, tác giả, năm, tạp chí với Crossref/DOI.',
      'Kiểm tra lỗi gán nhầm luận điểm cho một tác giả khác.',
      'Phát hiện trích dẫn thứ cấp chưa đọc tài liệu gốc.',
    ],
    pros: [
      'Giảm tối đa rủi ro bị đánh rớt do tài liệu tham khảo không tồn tại.',
      'Xuất báo cáo từng trích dẫn theo trạng thái: Xác thực / Sai lệch / Nghi vấn.',
    ],
    limits: [
      'Agent cần quyền tra cứu web hoặc người dùng cung cấp DOI/abstract đối chiếu.',
    ],
    steps: [
      'Mở khóa và tải citation-integrity-check.zip.',
      'Nạp SKILL.md vào Agent có kết nối tìm kiếm.',
      'Trích danh sách câu có trích dẫn và mục Tài liệu tham khảo.',
      'Rà lại các mục bị gắn cờ Nghi vấn hoặc Sai lệch và thay bằng nguồn đã xác minh DOI.',
    ],
    faqs: [
      {
        q: 'Tại sao bài viết dùng AI thường bị lỗi "trích dẫn có thật nhưng sai nội dung"?',
        a: 'Nhiều mô hình ngôn ngữ nhớ đúng tên tác giả nổi tiếng nhưng gán nhầm kết quả của nghiên cứu khác cho họ. Skill này đối chiếu trực tiếp abstract và kết luận gốc để bắt lỗi đó.',
      },
      {
        q: 'Có kiểm tra được tài liệu tiếng Việt không?',
        a: 'Có. Với các tạp chí Việt Nam có DOI/ISSN hoặc văn bản pháp quy, Skill sẽ kiểm tra tên cơ quan ban hành, số hiệu và năm công bố.',
      },
    ],
    samplePrompt:
      'Hãy kiểm tra tính xác thực của toàn bộ trích dẫn trong đoạn văn và danh mục tài liệu tham khảo dưới đây: xác minh xem bài báo/DOI có tồn tại thật không, tác giả/năm có khớp không, và nguồn gốc có thực sự ủng hộ khẳng định được gán không.',
  },
  {
    slug: 'ra-soat-trich-dan-apa',
    title: 'Rà soát Trích dẫn Chuẩn APA 7 (Việt & Anh)',
    categorySlug: 'khoa-luan-giang-day',
    categoryName: 'Khóa luận & Giảng dạy ĐH',
    costType: 'points',
    pointsCost: 10,
    difficulty: 'Cơ bản',
    shortDesc:
      'Chuẩn hóa hình thức APA 7th cho cả nguồn tiếng Việt & tiếng Anh, đối chiếu khớp 100% giữa trích dẫn trong bài và danh mục cuối bài.',
    summary:
      'Gói SKILL.md chuyên sâu 30KB tự động bắt lỗi dấu phẩy, & vs và, et al., in nghiêng tên tạp chí, thiếu năm xuất bản và lệch danh mục tham khảo.',
    tldrAnswer:
      'Rà soát Trích dẫn Chuẩn APA 7 là bộ quy tắc toàn diện xử lý song song tài liệu quốc tế và tài liệu tiếng Việt (báo cáo Bộ ngành, Luật/Nghị định, tên tác giả Việt), đảm bảo khớp 1-1 giữa trích dẫn trong bài và danh mục cuối bài.',
    authorOrg: 'VNEconomics Research Lab',
    license: 'VNEconomics Academic',
    primaryTag: 'APA 7th',
    tags: ['APA 7', 'Trích dẫn', 'Tài liệu tham khảo'],
    compatibleAgents: ['Claude', 'Gemini', 'ChatGPT', 'Antigravity'],
    formatLabel: 'Gói .ZIP + SKILL.md',
    languageLabel: 'Tiếng Việt & Tiếng Anh',
    isRecommended: true,
    isMakeInVNE: true,
    isAcademicEEAT: true,
    downloadUrl: '/skill-packs/ra-soat-trich-dan-apa.zip',
    adviceStudent:
      'Rất phù hợp để dọn sạch lỗi trình bày APA 7 trong 10 phút trước khi xuất file Word nộp khoa.',
    benefitNote: 'Mở khóa tải gói .zip đầy đủ bằng 10 VNE Points.',
    useCases: [
      'Kiểm tra độ khớp 1-1 giữa in-text citation và Reference list.',
      'Chuẩn hóa cách viết tên tác giả Việt Nam và nguồn cơ quan nhà nước theo APA 7.',
      'Sắp xếp lại danh mục theo thứ tự bảng chữ cái và gợi ý hanging indent.',
    ],
    pros: [
      'Xử lý tốt cả tài liệu pháp quy tiếng Việt, báo cáo bộ ngành và bài báo quốc tế.',
    ],
    limits: [
      'Nếu bản thảo quá dài (>100 trang), nên chia theo từng chương khi dán.',
    ],
    steps: [
      'Mở khóa và tải ra-soat-trich-dan-apa.zip.',
      'Nạp SKILL.md vào Agent hoặc dán danh mục tài liệu tham khảo.',
      'Nhận bảng sửa chi tiết từng dòng bị sai định dạng và thiếu khớp.',
      'Áp dụng bản danh mục đã chuẩn hóa vào Word.',
    ],
    faqs: [
      {
        q: 'Tên tác giả tiếng Việt trong APA 7 viết nguyên họ tên hay đảo họ?',
        a: 'Skill áp dụng linh hoạt theo quy định trường ĐH Việt Nam: giữ nguyên trật tự họ tên đầy đủ khi trích nguồn tiếng Việt hoặc chuẩn hóa thống nhất 100% toàn bài nếu viết tiếng Anh.',
      },
      {
        q: 'Skill có phát hiện được trích dẫn "mồ côi" (có trong bài nhưng thiếu ở danh mục) không?',
        a: 'Có. Bước đối chiếu chéo 2 chiều sẽ liệt kê riêng 2 danh sách: thiếu ở cuối bài và thừa ở cuối bài.',
      },
    ],
    samplePrompt:
      'Rà soát trọn gói phần trích dẫn theo chuẩn APA 7 cho văn bản sau: (1) kiểm tra độ khớp giữa trích dẫn trong bài và danh mục tài liệu tham khảo, (2) sửa lỗi định dạng APA 7 cho cả nguồn tiếng Việt và tiếng Anh, (3) liệt kê các nguồn thiếu thông tin.',
  },
  {
    slug: 'academic-english-check',
    title: 'Academic English Register & Tone Polisher',
    categorySlug: 'nckh-luan-an',
    categoryName: 'NCKH & Luận án Tiến sĩ (Q1)',
    costType: 'points',
    pointsCost: 10,
    difficulty: 'Cơ bản',
    shortDesc:
      'Kiểm tra văn phong học thuật tiếng Anh cho bài báo khoa học & luận án, khử giọng văn nói hoặc văn phong “sặc mùi AI”.',
    summary:
      'Nâng cấp câu văn tiếng Anh lên đúng chuẩn học thuật tự nhiên, tránh từ sáo rỗng (delve, tapestry, landscape) và giữ nguyên ý nghĩa khoa học.',
    tldrAnswer:
      'Academic English Register Polisher rà soát bản thảo tiếng Anh (đề cương, luận án, bài báo Q1) để loại bỏ văn nói và cụm từ sáo rỗng đặc trưng của AI, hiệu chỉnh mức độ khẳng định (hedging) và đề xuất 2 phương án viết lại sắc nét.',
    authorOrg: 'VNEconomics Research Lab',
    license: 'VNEconomics Academic',
    primaryTag: 'Academic English',
    tags: ['Proofread', 'Manuscript', 'De-AI Tone', 'Q1'],
    compatibleAgents: ['Claude', 'Gemini', 'ChatGPT', 'Antigravity'],
    formatLabel: 'Gói .ZIP + SKILL.md',
    languageLabel: 'English (Academic)',
    isRecommended: false,
    isMakeInVNE: true,
    isAcademicEEAT: true,
    downloadUrl: '/skill-packs/academic-english-check.zip',
    adviceStudent:
      'Đừng dùng lệnh "rewrite to sound fancy" vì dễ bị từ ngữ hoa mỹ kiểu AI; Skill này ưu tiên câu ngắn, chủ ngữ rõ và hedging chuẩn mực.',
    benefitNote: 'Mở khóa tải gói .zip bằng 10 VNE Points.',
    useCases: [
      'Biên tập lại Abstract, Introduction và Discussion trước khi nộp tạp chí.',
      'Thay thế các cụm văn nói (a lot of, very big) bằng cấu trúc học thuật.',
      'Kiểm soát mức độ khẳng định (hedging: suggests, indicates thay vì proves).',
    ],
    pros: [
      'Giải thích rõ vì sao chỗ đó chưa chuẩn học thuật để tác giả tự học.',
    ],
    limits: [
      'Chỉ chỉnh ngôn ngữ và văn phong, không đánh giá thiết kế nghiên cứu.',
    ],
    steps: [
      'Mở khóa và tải academic-english-check.zip.',
      'Dán từng mục (Abstract / Intro / Results) bằng tiếng Anh.',
      'Chạy Skill kiểm tra Academic Register và chọn câu sát ý nhất.',
    ],
    faqs: [
      {
        q: 'Skill có làm thay đổi kết quả hoặc số liệu khoa học khi viết lại không?',
        a: 'Không. Quy tắc bắt buộc của Skill là bảo toàn tuyệt đối biến số, hệ số thống kê và nghĩa gốc, chỉ tinh chỉnh cấu trúc ngữ pháp và từ vựng học thuật.',
      },
    ],
    samplePrompt:
      'Polish the academic English register of the following manuscript excerpt for a Q1 journal. Remove conversational phrasing and overused AI cliches (e.g., delve, landscape, crucial), improve hedging and conciseness, and explain each key change.',
  },
  {
    slug: 'phan-bien-de-tai-nckh',
    title: 'Phản biện Đề tài NCKH Cấp Cơ sở (5 Chương)',
    categorySlug: 'khoa-luan-giang-day',
    categoryName: 'Khóa luận & Giảng dạy ĐH',
    costType: 'points',
    pointsCost: 10,
    difficulty: 'Trung bình',
    shortDesc:
      'Xuất bảng sửa lỗi theo từng trang (vị trí, lỗi, nguyên nhân, cách sửa) kèm script quét cấu trúc Python & ngân hàng đoạn văn mẫu.',
    summary:
      'Gói SKILL.md kèm script Python quét cấu trúc, thiết kế riêng cho giảng viên và nhóm nghiên cứu làm đề tài NCKH cấp trường/khoa.',
    tldrAnswer:
      'Phản biện Đề tài NCKH Cấp Cơ sở (kèm script Python quet_cau_truc.py) rà soát báo cáo 5 chương, xuất bảng sửa lỗi chi tiết theo từng trang (Vị trí | Lỗi | Nguyên nhân | Cách sửa) và dự đoán câu hỏi hội đồng nghiệm thu.',
    authorOrg: 'VNEconomics Research Lab',
    license: 'VNEconomics Academic',
    primaryTag: 'Đề tài NCKH',
    tags: ['Nghiệm thu', 'Bảng lỗi', '5 Chương', 'Python Script'],
    compatibleAgents: ['Antigravity', 'Claude Code', 'Gemini'],
    formatLabel: 'Gói .ZIP + Python Script',
    languageLabel: 'Tiếng Việt',
    isRecommended: false,
    isMakeInVNE: true,
    isAcademicEEAT: true,
    downloadUrl: '/skill-packs/phan-bien-de-tai-nckh.zip',
    adviceStudent:
      'Phù hợp cho cả sinh viên làm NCKH sinh viên (Eurêka) lẫn giảng viên viết báo cáo tổng kết đề tài cấp cơ sở.',
    benefitNote: 'Mở khóa tải gói .zip + script Python bằng 10 VNE Points.',
    useCases: [
      'Tạo bảng tổng hợp lỗi theo số trang để nhóm nghiên cứu phân công sửa.',
      'Chạy script Python tự động kiểm tra cấu trúc mục lục và trích dẫn.',
      'Dự đoán 5–7 câu hỏi phản biện của hội đồng nghiệm thu.',
    ],
    pros: [
      'Cấu trúc bảng sửa lỗi cực kỳ trực quan, kèm ngân hàng đoạn văn chuyển tiếp mẫu.',
    ],
    limits: [
      'Cần bản thảo có đánh số trang hoặc chia rõ đề mục.',
    ],
    steps: [
      'Mở khóa và tải phan-bien-de-tai-nckh.zip.',
      'Tải lên file báo cáo đề tài NCKH (.docx hoặc .pdf).',
      'Kích hoạt Skill phản biện để xuất bảng lỗi theo trang và sửa lần lượt.',
    ],
    faqs: [
      {
        q: 'Script quet_cau_truc.py trong gói dùng để làm gì?',
        a: 'Script hỗ trợ quét nhanh cây đề mục, phát hiện lỗi đánh số chương mục bị nhảy cóc và đếm mật độ trích dẫn trong file bản thảo trước khi AI phản biện sâu.',
      },
    ],
    samplePrompt:
      'Hãy phản biện báo cáo đề tài NCKH cấp cơ sở đính kèm theo cấu trúc 5 chương. Xuất ra bảng sửa lỗi gồm: Vị trí trang/mục | Lỗi cụ thể | Nguyên nhân | Cách sửa + kèm 5 câu hỏi hội đồng nghiệm thu có thể đặt ra.',
  },
  {
    slug: 'doi-chieu-tai-lieu-paper',
    title: 'Đối chiếu Bài báo Khoa học với Đề cương',
    categorySlug: 'nckh-luan-an',
    categoryName: 'NCKH & Luận án Tiến sĩ (Q1)',
    costType: 'points',
    pointsCost: 10,
    difficulty: 'Cơ bản',
    shortDesc:
      'Đọc nhanh bài báo PDF, tóm tắt cốt lõi và đối chiếu xem kế thừa được biến số, thang đo hay phát hiện mâu thuẫn nào với đề cương.',
    summary:
      'Rút ngắn 70% thời gian sàng lọc tài liệu khi làm Literature Review bằng bảng đối chiếu trực tiếp với đề tài của bạn.',
    tldrAnswer:
      'Skill Đối chiếu Bài báo Khoa học đọc file PDF paper và so sánh trực tiếp với đề cương nghiên cứu của bạn để chỉ rõ 3 phần: Kế thừa được gì (biến, thang đo, lập luận), Không kế thừa được gì và Có mâu thuẫn giả thuyết nào không.',
    authorOrg: 'VNEconomics Research Lab',
    license: 'VNEconomics Academic',
    primaryTag: 'Literature Review',
    tags: ['Đọc bài báo', 'PDF Paper', 'Ma trận tổng quan'],
    compatibleAgents: ['NotebookLM', 'Claude', 'Gemini', 'Antigravity'],
    formatLabel: 'Gói .ZIP + SKILL.md',
    languageLabel: 'Tiếng Việt & Anh',
    isRecommended: true,
    isMakeInVNE: true,
    isAcademicEEAT: true,
    downloadUrl: '/skill-packs/doi-chieu-tai-lieu-paper.zip',
    adviceStudent:
      'Luôn gửi kèm 1 đoạn tóm tắt đề tài của bạn cùng file PDF bài báo để AI lọc đúng những gì bạn cần kế thừa.',
    benefitNote: 'Mở khóa tải gói .zip bằng 10 VNE Points.',
    useCases: [
      'Tóm tắt mục tiêu, mẫu dữ liệu, phương pháp và kết quả chính của paper.',
      'Xác định rõ: Kế thừa được gì (biến, thang đo, lập luận) và Không kế thừa được gì.',
      'Phát hiện mâu thuẫn giả thuyết để làm điểm nhấn cho phần bàn luận.',
    ],
    pros: [
      'Tránh tình trạng đọc lan man hàng chục bài báo mà không biết ghép vào đâu.',
    ],
    limits: [
      'Chỉ phân tích trên nội dung bài báo được cung cấp.',
    ],
    steps: [
      'Mở khóa và tải doi-chieu-tai-lieu-paper.zip.',
      'Dán tóm tắt đề cương của bạn kèm PDF hoặc toàn văn bài báo.',
      'Chạy lệnh đối chiếu và lưu kết quả vào ma trận tổng quan.',
    ],
    faqs: [
      {
        q: 'Nên dùng Skill này ở giai đoạn nào của luận văn/luận án?',
        a: 'Phù hợp nhất ở giai đoạn lập Ma trận Tổng quan Tài liệu (Literature Matrix) và chọn thang đo kế thừa cho Chương 2 & Chương 3.',
      },
    ],
    samplePrompt:
      'Đọc bài báo khoa học đính kèm, tóm tắt ngắn gọn (Bối cảnh, Lý thuyết, Mẫu, Phương pháp, Kết quả chính), sau đó đối chiếu với đề cương của tôi [MÔ TẢ ĐỀ CƯƠNG] để chỉ rõ: (1) Kế thừa được gì, (2) Không kế thừa được gì, (3) Có mâu thuẫn gì không.',
  },
  {
    slug: 'find-citation-support',
    title: 'Tìm Nguồn Học thuật Chống lưng Luận điểm',
    categorySlug: 'nckh-luan-an',
    categoryName: 'NCKH & Luận án Tiến sĩ (Q1)',
    costType: 'points',
    pointsCost: 10,
    difficulty: 'Cơ bản',
    shortDesc:
      'Tìm bài báo Q1, tổng quan hệ thống hoặc báo cáo tổ chức quốc tế (WB, IMF, OECD) làm cơ sở khoa học cho khẳng định trong bài.',
    summary:
      'Biến các câu viết mang tính cảm tính chủ quan thành lập luận có dẫn chứng học thuật vững chắc.',
    tldrAnswer:
      'Find Citation Support giúp tìm kiếm các bài báo tạp chí Q1, tổng quan hệ thống (Systematic Review) hoặc báo cáo World Bank/IMF/OECD có thật để củng cố lập luận khoa học cho từng câu khẳng định trong đề cương và bài báo.',
    authorOrg: 'VNEconomics Research Lab',
    license: 'VNEconomics Academic',
    primaryTag: 'Tìm Citation',
    tags: ['Q1 Source', 'OECD/IMF', 'Literature Support'],
    compatibleAgents: ['Perplexity', 'Gemini + Search', 'Antigravity'],
    formatLabel: 'Gói .ZIP + SKILL.md',
    languageLabel: 'Song ngữ Anh – Việt',
    isRecommended: false,
    isMakeInVNE: true,
    isAcademicEEAT: true,
    downloadUrl: '/skill-packs/find-citation-support.zip',
    adviceStudent:
      'Bắt buộc mở kiểm tra lại link/DOI nguồn do AI gợi ý trước khi đưa vào bài viết chính thức.',
    benefitNote: 'Mở khóa tải gói .zip bằng 10 VNE Points.',
    useCases: [
      'Tìm nguồn số liệu vĩ mô từ World Bank, IMF, UNCTAD, Tổng cục Thống kê.',
      'Tìm bài báo nền tảng chứng minh mối quan hệ giữa hai biến số kinh tế.',
    ],
    pros: [
      'Gợi ý đúng từ khóa tìm kiếm học thuật nếu bạn chưa biết thuật ngữ tiếng Anh chuẩn.',
    ],
    limits: [
      'Cần Agent có công cụ tìm kiếm internet trực tiếp.',
    ],
    steps: [
      'Mở khóa và tải find-citation-support.zip.',
      'Đánh dấu các câu khẳng định chưa có nguồn trong bản thảo.',
      'Gửi câu văn cho Agent cùng yêu cầu tìm nguồn uy tín và kiểm tra DOI gốc.',
    ],
    faqs: [
      {
        q: 'Skill này khác gì với Citation Integrity Check?',
        a: 'Find Citation Support tìm nguồn mới cho câu chưa có trích dẫn, còn Citation Integrity Check kiểm chứng các trích dẫn đã có sẵn trong bản thảo xem có bị bịa hay sai lệch không.',
      },
    ],
    samplePrompt:
      'Tôi có câu nhận định sau trong đề cương/bài báo: “[DÁN CÂU VĂN]”. Hãy tìm 3 nguồn học thuật uy tín (tạp chí Q1, systematic review hoặc báo cáo IMF/World Bank/OECD) có thật để làm cơ sở khoa học cho câu này, kèm DOI/link và cách diễn đạt lại cho khách quan.',
  },
  {
    slug: 'create-word-academic-doc',
    title: 'Xuất Tài liệu Word (.docx) Chuẩn Học thuật',
    categorySlug: 'khoa-luan-giang-day',
    categoryName: 'Khóa luận & Giảng dạy ĐH',
    costType: 'points',
    pointsCost: 10,
    difficulty: 'Cơ bản',
    shortDesc:
      'Tạo và định dạng file Microsoft Word (.docx) có trang bìa, bảng chuẩn APA (chỉ kẻ ngang), callout box và danh mục hanging indent.',
    summary:
      'Gói SKILL.md kèm script Python build_docx.py giúp chuyển trực tiếp đề cương, luận văn hoặc báo cáo sang file Word chuyên nghiệp.',
    tldrAnswer:
      'Gói Xuất Tài liệu Word (.docx) Chuẩn Học thuật (kèm script Python build_docx.py và hướng dẫn định dạng APA) tự động dựng file Word hoàn chỉnh với trang bìa, phân cấp Heading, bảng số liệu chuẩn APA và tài liệu tham khảo thụt lề hanging indent.',
    authorOrg: 'VNEconomics Research Lab',
    license: 'VNEconomics Academic',
    primaryTag: 'Word (.docx)',
    tags: ['DOCX', 'APA Table', 'Python Script', 'Báo cáo'],
    compatibleAgents: ['Antigravity', 'Claude Code', 'Python Agent'],
    formatLabel: 'Gói .ZIP + Python Script',
    languageLabel: 'Tiếng Việt & Anh',
    isRecommended: true,
    isMakeInVNE: true,
    isAcademicEEAT: true,
    downloadUrl: '/skill-packs/create-word-academic-doc.zip',
    adviceStudent:
      'Rất tiết kiệm thời gian căn lề, làm bảng APA không kẻ dọc và thụt lề tài liệu tham khảo.',
    benefitNote: 'Mở khóa tải gói .zip + script build_docx.py bằng 10 VNE Points.',
    useCases: [
      'Xuất đề cương luận văn/luận án ra file .docx hoàn chỉnh.',
      'Định dạng báo cáo quản trị có mục lục và bảng số liệu sạch đẹp.',
    ],
    pros: [
      'Kèm sẵn script Python `build_docx.py` và tài liệu tham chiếu chuẩn học thuật.',
    ],
    limits: [
      'Cần môi trường Agent có quyền chạy Python (`python-docx`).',
    ],
    steps: [
      'Mở khóa và tải create-word-academic-doc.zip.',
      'Chuẩn bị nội dung báo cáo dưới dạng văn bản hoặc Markdown.',
      'Kích hoạt Skill để AI gọi `build_docx.py` xuất file .docx hoàn chỉnh.',
    ],
    faqs: [
      {
        q: 'File .docx xuất ra có đúng chuẩn bảng APA 7 không kẻ đường dọc không?',
        a: 'Có. Script `build_docx.py` mặc định thiết lập bảng chuẩn APA (chỉ giữ đường kẻ ngang trên/dưới tiêu đề và đáy bảng, căn phải cột số liệu).',
      },
    ],
    samplePrompt:
      'Hãy chuyển nội dung báo cáo sau thành file Microsoft Word (.docx) hoàn chỉnh với: trang bìa chuẩn học thuật, Heading phân cấp rõ, bảng số liệu chuẩn APA (chỉ kẻ ngang), và mục Tài liệu tham khảo định dạng hanging indent.',
  },

  // ============================================================================
  // 2. CURATED TOP-RATED OPEN-SOURCE SKILLS FROM GITHUB (18 VERIFIED PACKS)
  // ============================================================================
  {
    slug: 'k-dense-scientific-agent-skills',
    title: 'Scientific Agent Skills (177+ Research Skills)',
    categorySlug: 'nckh-luan-an',
    categoryName: 'NCKH & Luận án Tiến sĩ (Q1)',
    costType: 'opensource',
    pointsCost: 10,
    difficulty: 'Nâng cao',
    shortDesc:
      'Thư viện Agent Skills khoa học #1 GitHub (~58.9K Stars) với 177+ kỹ năng nghiên cứu, tổng quan tài liệu, thống kê và viết bài báo chuẩn mực.',
    summary:
      'Bộ sưu tập mã nguồn mở nổi tiếng của K-Dense AI, biến Claude Code, Cursor, Codex và Antigravity thành trợ lý nghiên cứu khoa học toàn diện.',
    tldrAnswer:
      'Scientific Agent Skills (K-Dense-AI/scientific-agent-skills) là kho kỹ năng nghiên cứu khoa học mã nguồn mở hàng đầu trên GitHub với ~58.900+ sao (giấy phép MIT), cung cấp 177+ SKILL.md chuyên sâu về tổng quan tài liệu, phân tích định lượng và viết bản thảo khoa học.',
    authorOrg: 'K-Dense AI',
    sourceRepo: 'K-Dense-AI/scientific-agent-skills',
    sourceUrl: 'https://github.com/K-Dense-AI/scientific-agent-skills',
    githubStars: '58,900+',
    license: 'MIT',
    installCommand: 'npx skills add K-Dense-AI/scientific-agent-skills',
    primaryTag: '58.9K Stars',
    tags: ['Scientific Research', 'Literature Review', 'MIT', 'Open Source'],
    compatibleAgents: ['Claude Code', 'Cursor', 'Antigravity', 'Codex', 'Gemini CLI'],
    formatLabel: 'GitHub Repo (SKILL.md)',
    languageLabel: 'English (Academic)',
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: true,
    adviceStudent:
      'Nghiên cứu sinh và giảng viên nên cài chọn lọc các skill về Literature Search, Statistical Analysis và LaTeX Writing thay vì nạp cả 177 skill cùng lúc.',
    benefitNote: 'Mở khóa bằng 10 VNE Points để nhận link repo gốc, lệnh cài CLI và prompt chuẩn.',
    useCases: [
      'Tổng hợp tài liệu đa nguồn và lập ma trận tổng quan nghiên cứu.',
      'Hỗ trợ kiểm định thống kê, trực quan hóa dữ liệu khoa học bằng Python/R.',
      'Chuẩn hóa quy trình viết và rà soát bản thảo bài báo quốc tế.',
    ],
    pros: [
      'Cộng đồng hơn 250.000 nhà khoa học sử dụng, chuẩn Agent Skills mở.',
      'Tài liệu hướng dẫn rõ ràng, phân tách từng module chuyên biệt.',
    ],
    limits: [
      'Nhiều module chuyên sâu về Sinh học/Y sinh; người làm Kinh tế nên lọc các module thống kê & viết bài.',
    ],
    steps: [
      'Mở khóa bằng 10 VNE Points để xem link GitHub chính thức và lệnh cài.',
      'Chạy lệnh `npx skills add K-Dense-AI/scientific-agent-skills` hoặc clone repo.',
      'Chọn các thư mục skill phù hợp đưa vào `.claude/skills/` hoặc `.gemini/skills/`.',
      'Kích hoạt trực tiếp khi phân tích dữ liệu hoặc viết bản thảo.',
    ],
    faqs: [
      {
        q: 'K-Dense Scientific Agent Skills có miễn phí và hợp pháp để dùng cho nghiên cứu không?',
        a: 'Có. Dự án phát hành công khai trên GitHub theo giấy phép mã nguồn mở MIT, cho phép sử dụng tự do trong nghiên cứu học thuật và thương mại.',
      },
      {
        q: 'Skill này hỗ trợ những AI Agent nào?',
        a: 'Tương thích chuẩn Agent Skills mở cho Claude Code, Cursor, Antigravity, OpenAI Codex và Gemini CLI.',
      },
    ],
    samplePrompt:
      'Use the scientific literature-review and statistical-analysis skills to structure a systematic review protocol for [RESEARCH TOPIC], define inclusion/exclusion criteria, and outline the quantitative synthesis plan.',
  },
  {
    slug: 'orchestra-ai-research-skills',
    title: 'AI Research Skills (Orchestra Research)',
    categorySlug: 'nckh-luan-an',
    categoryName: 'NCKH & Luận án Tiến sĩ (Q1)',
    costType: 'opensource',
    pointsCost: 10,
    difficulty: 'Nâng cao',
    shortDesc:
      'Kho kỹ năng nghiên cứu & kỹ thuật AI mã nguồn mở (~14.9K Stars, MIT) giúp Agent thực hiện quy trình nghiên cứu học thuật có hệ thống.',
    summary:
      'Được duy trì bởi Orchestra Research, cung cấp bộ quy trình chuẩn cho Agent khi đọc hiểu mô hình, chạy thực nghiệm và viết báo cáo khoa học.',
    tldrAnswer:
      'AI Research Skills của Orchestra Research (~14.900+ GitHub Stars, giấy phép MIT) là bộ khung chuẩn mực cho nhà nghiên cứu AI và khoa học dữ liệu, hỗ trợ từ thiết kế thực nghiệm, đánh giá mô hình đến viết tài liệu nghiên cứu trên Claude Code, Codex và Gemini.',
    authorOrg: 'Orchestra Research',
    sourceRepo: 'Orchestra-Research/AI-Research-SKILLs',
    sourceUrl: 'https://github.com/Orchestra-Research/AI-Research-SKILLs',
    githubStars: '14,900+',
    license: 'MIT',
    installCommand: 'npx skills add Orchestra-Research/AI-Research-SKILLs',
    primaryTag: '14.9K Stars',
    tags: ['AI Research', 'Experiment Design', 'MIT', 'Open Source'],
    compatibleAgents: ['Claude Code', 'Codex', 'Gemini CLI', 'Antigravity'],
    formatLabel: 'GitHub Repo (SKILL.md)',
    languageLabel: 'English (Technical)',
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: true,
    adviceStudent:
      'Rất phù hợp cho sinh viên và nghiên cứu sinh ngành Kinh tế lượng ứng dụng Machine Learning / AI trong tài chính.',
    benefitNote: 'Mở khóa link GitHub chính thức và lệnh cài bằng 10 VNE Points.',
    useCases: [
      'Thiết kế thực nghiệm so sánh các mô hình dự báo kinh tế – tài chính.',
      'Chuẩn hóa pipeline huấn luyện, đánh giá và ghi chép kết quả khoa học.',
    ],
    pros: [
      'Cấu trúc module sạch, cập nhật liên tục theo các công cụ nghiên cứu mới.',
    ],
    limits: [
      'Thiên về nghiên cứu kỹ thuật và thực nghiệm mô hình định lượng bằng Python.',
    ],
    steps: [
      'Mở khóa bằng 10 VNE Points để lấy link nguồn gốc GitHub.',
      'Cài đặt qua CLI hoặc copy thư mục SKILL.md cần dùng.',
      'Gọi skill khi thiết kế pipeline thực nghiệm hoặc viết phần Methodology.',
    ],
    faqs: [
      {
        q: 'Orchestra AI Research Skills phù hợp cho đối tượng nào?',
        a: 'Phù hợp cho nghiên cứu sinh, giảng viên và kỹ sư dữ liệu làm đề tài liên quan đến AI, Machine Learning, NLP hoặc Tài chính định lượng.',
      },
    ],
    samplePrompt:
      'Design a reproducible empirical benchmark comparing baseline econometric models against gradient boosting and transformer baselines for [DATASET], including cross-validation splits and ablation checks.',
  },
  {
    slug: 'research-paper-writing-skills',
    title: 'Research Paper Writing Skills (Prof. Peng Sida)',
    categorySlug: 'nckh-luan-an',
    categoryName: 'NCKH & Luận án Tiến sĩ (Q1)',
    costType: 'opensource',
    pointsCost: 10,
    difficulty: 'Trung bình',
    shortDesc:
      'Bộ Skill viết bài báo khoa học (~8.6K Stars) chắt lọc từ ghi chú giảng dạy của GS. Peng Sida, tối ưu cho Claude Code, Codex & Gemini.',
    summary:
      'Hướng dẫn Agent viết từng cấu phần bài báo chuẩn hội nghị/tạp chí hàng đầu: đặt vấn đề, dẫn chứng logic, trình bày kết quả và trả lời phản biện.',
    tldrAnswer:
      'Research Paper Writing Skills (Master-cai/Research-Paper-Writing-Skills, ~8.600+ Stars) chuyển hóa phương pháp viết bài báo khoa học chuẩn mực của GS. Peng Sida thành các SKILL.md thực chiến cho Claude Code, Codex và Gemini.',
    authorOrg: 'Master-cai / Prof. Peng Sida Notes',
    sourceRepo: 'Master-cai/Research-Paper-Writing-Skills',
    sourceUrl: 'https://github.com/Master-cai/Research-Paper-Writing-Skills',
    githubStars: '8,600+',
    license: 'Open Source',
    installCommand: 'npx skills add Master-cai/Research-Paper-Writing-Skills',
    primaryTag: '8.6K Stars',
    tags: ['Paper Writing', 'Academic Style', 'LaTeX', 'Rebuttal'],
    compatibleAgents: ['Claude Code', 'Codex', 'Gemini CLI', 'Antigravity'],
    formatLabel: 'GitHub Repo (SKILL.md)',
    languageLabel: 'English (Academic)',
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: true,
    adviceStudent:
      'Rất đáng đọc phần quy tắc viết Introduction (cách kể câu chuyện nghiên cứu theo 4 bước) trước khi bắt tay viết bài tiếng Anh.',
    benefitNote: 'Mở khóa link GitHub nguồn gốc bằng 10 VNE Points.',
    useCases: [
      'Xây dựng dàn ý Abstract và Introduction thuyết phục ngay từ đoạn đầu.',
      'Chuẩn hóa cách trình bày bảng thực nghiệm và thảo luận kết quả.',
    ],
    pros: [
      'Ngắn gọn, thực dụng, tập trung thẳng vào kỹ thuật viết bài được chấp nhận đăng.',
    ],
    limits: [
      'Ví dụ gốc thiên về AI/CS; tác giả Kinh tế – Quản trị nên áp dụng khung logic viết câu chuyện.',
    ],
    steps: [
      'Mở khóa để xem link GitHub và tải bộ SKILL.md.',
      'Nạp quy tắc viết bài vào Agent.',
      'Cung cấp ý tưởng cốt lõi và bảng kết quả để dựng khung bản thảo.',
    ],
    faqs: [
      {
        q: 'Bộ Skill này giải quyết vấn đề gì lớn nhất khi viết bài báo quốc tế?',
        a: 'Giải quyết lỗi viết lan man, thiếu điểm nhấn đóng góp ở phần Introduction và lỗi trình bày kết quả chỉ liệt kê số mà không giải thích ý nghĩa.',
      },
    ],
    samplePrompt:
      'Draft a structured 4-paragraph Introduction for my paper on [TOPIC] following strict academic storytelling: (1) context & importance, (2) problem & limitations of prior work, (3) our key insight & method, (4) summary of contributions.',
  },
  {
    slug: 'economics-research-claude-skills',
    title: 'Economics & Finance Research Skills (GS. Adrien Matray)',
    categorySlug: 'nckh-luan-an',
    categoryName: 'NCKH & Luận án Tiến sĩ (Q1)',
    costType: 'opensource',
    pointsCost: 10,
    difficulty: 'Nâng cao',
    shortDesc:
      'Bộ Skill hiếm hoi thiết kế riêng cho Kinh tế học thực nghiệm: kiểm toán Stata (/audit-code), mô phỏng phản biện (/simulate-referee), giải mô hình.',
    summary:
      'Phát triển bởi nhà kinh tế học Adrien Matray cho quy trình nghiên cứu kinh tế – tài chính thực nghiệm trên LaTeX, Overleaf và Stata.',
    tldrAnswer:
      'Economics Research Skills (amatray/claude-skills-public) do GS. Adrien Matray phát triển cung cấp các lệnh chuyên biệt cho nghiên cứu Kinh tế học và Tài chính: kiểm toán file Stata .do, mô phỏng hội đồng phản biện tạp chí kinh tế, kiểm tra trích dẫn LaTeX và đồng bộ Overleaf.',
    authorOrg: 'Adrien Matray (Academic Economist)',
    sourceRepo: 'amatray/claude-skills-public',
    sourceUrl: 'https://github.com/amatray/claude-skills-public',
    githubStars: 'Verified Academic',
    license: 'Open Source',
    installCommand: 'git clone https://github.com/amatray/claude-skills-public.git',
    primaryTag: 'Economics & Stata',
    tags: ['Economics', 'Stata', 'LaTeX', 'Referee'],
    compatibleAgents: ['Claude Code', 'Antigravity', 'Cursor'],
    formatLabel: 'GitHub Repo (SKILL.md)',
    languageLabel: 'English (Economics)',
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: true,
    adviceStudent:
      'Nếu bạn làm nghiên cứu định lượng bằng Stata và viết bài trên LaTeX/Overleaf, đây là bộ skill sát thực tế ngành Kinh tế nhất.',
    benefitNote: 'Mở khóa link repo gốc và hướng dẫn sử dụng bằng 10 VNE Points.',
    useCases: [
      'Kiểm toán file Stata `.do` tìm lỗi macro, đường dẫn và biến thừa (`/audit-code`).',
      'Mô phỏng Editor + 2 Referees bình duyệt bản thảo kinh tế (`/simulate-referee`).',
      'Kiểm chứng cặp câu khẳng định – trích dẫn trong file `.tex` (`/lit-review-verify`).',
    ],
    pros: [
      'Thiết kế bởi chính nhà nghiên cứu Kinh tế học, đúng chuẩn tạp chí kinh tế hàng đầu.',
    ],
    limits: [
      'Cần làm quen với LaTeX/Stata để khai thác hết các lệnh tự động hóa.',
    ],
    steps: [
      'Mở khóa để truy cập repo GitHub của GS. Adrien Matray.',
      'Clone repo và copy các thư mục skill vào `~/.claude/skills/`.',
      'Chạy lệnh `/audit-code` hoặc `/simulate-referee` ngay trong dự án nghiên cứu.',
    ],
    faqs: [
      {
        q: 'Bộ Skill này có kiểm tra được code Stata không?',
        a: 'Có. Lệnh `/audit-code` rà soát có hệ thống các file Stata `.do` để phát hiện lỗi định nghĩa macro, đường dẫn cứng và biến chưa sử dụng.',
      },
    ],
    samplePrompt:
      'Run a referee simulation on my empirical economics draft: act as Editor and two Referees checking identification strategy, endogeneity threats, Stata robustness tables, and clarity of economic mechanism.',
  },
  {
    slug: 'anthropic-docx-coauthoring',
    title: 'Anthropic Official DOCX & Doc Co-Authoring',
    categorySlug: 'khoa-luan-giang-day',
    categoryName: 'Khóa luận & Giảng dạy ĐH',
    costType: 'opensource',
    pointsCost: 10,
    difficulty: 'Cơ bản',
    shortDesc:
      'Skill chính chủ từ Anthropic (~202K Stars) giúp tạo, chỉnh sửa file Word (.docx) và dẫn dắt viết tài liệu học thuật/đề xuất có cấu trúc.',
    summary:
      'Kết hợp 2 skill gốc nổi tiếng nhất của Anthropic (`docx` và `doc-coauthoring`) cho sinh viên, giảng viên và chuyên viên soạn thảo.',
    tldrAnswer:
      'Anthropic Official DOCX & Doc Co-Authoring thuộc kho anthropics/skills (~202.300+ GitHub Stars) là bộ kỹ năng chuẩn mực từ đội ngũ Anthropic để khởi tạo, biên tập file Word (.docx) chuyên nghiệp và đồng soạn thảo tài liệu, đề cương có kiểm chứng.',
    authorOrg: 'Anthropic Official',
    sourceRepo: 'anthropics/skills',
    sourceUrl: 'https://github.com/anthropics/skills',
    githubStars: '202,300+',
    license: 'Anthropic License',
    installCommand: 'npx skills add anthropics/skills',
    primaryTag: '202K Stars',
    tags: ['Anthropic', 'DOCX', 'Co-Authoring', 'Official'],
    compatibleAgents: ['Claude Code', 'Antigravity', 'Cursor', 'Claude Desktop'],
    formatLabel: 'GitHub Repo (SKILL.md)',
    languageLabel: 'English / Multilingual',
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: true,
    adviceStudent:
      'Dùng quy trình Doc Co-Authoring của Anthropic để chuyển ý tưởng rời rạc thành đề cương chi tiết trước khi xuất file Word.',
    benefitNote: 'Mở khóa link GitHub chính chủ Anthropic bằng 10 VNE Points.',
    useCases: [
      'Đọc, chỉnh sửa, thêm bảng biểu và định dạng lại file `.docx` phức tạp.',
      'Quy trình 3 giai đoạn đồng soạn thảo đề cương nghiên cứu và báo cáo.',
    ],
    pros: [
      'Chuẩn mực tham chiếu số 1 của hệ sinh thái Agent Skills toàn cầu.',
    ],
    limits: [
      'Thao tác tạo file `.docx` nâng cao cần môi trường có Node.js/Python.',
    ],
    steps: [
      'Mở khóa bằng 10 VNE Points để lấy link repo chính chủ `anthropics/skills`.',
      'Cài đặt skill `docx` và `doc-coauthoring`.',
      'Gọi skill để biên tập hoặc xuất file `.docx`.',
    ],
    faqs: [
      {
        q: 'Vì sao bộ Skill của Anthropic đạt hơn 200.000 sao trên GitHub?',
        a: 'Đây là kho tham chiếu chính thức đầu tiên định nghĩa chuẩn SKILL.md cho toàn ngành AI Agent, với chất lượng kiểm thử rất cao cho các định dạng văn phòng.',
      },
    ],
    samplePrompt:
      'Use the doc-coauthoring workflow to help me structure my thesis proposal step by step, then export the finalized document as a clean formatted .docx file.',
  },
  {
    slug: 'anthropic-pptx-pdf-academic',
    title: 'Anthropic Official Slides (PPTX) & PDF Toolkit',
    categorySlug: 'khoa-luan-giang-day',
    categoryName: 'Khóa luận & Giảng dạy ĐH',
    costType: 'opensource',
    pointsCost: 10,
    difficulty: 'Cơ bản',
    shortDesc:
      'Skill chính chủ Anthropic (~202K Stars) xử lý PDF giáo trình/bài báo và tạo bộ slide PowerPoint (.pptx) bảo vệ khóa luận, bài giảng ĐH.',
    summary:
      'Giải quyết trọn vẹn 2 nhu cầu phổ biến nhất của giảng viên & sinh viên: bóc tách bảng dữ liệu từ PDF và dựng slide thuyết trình sắc nét.',
    tldrAnswer:
      'Anthropic Official PPTX & PDF Toolkit (trong kho anthropics/skills, ~202.300+ Stars) trang bị cho AI Agent khả năng đọc/trích xuất bảng biểu từ tài liệu PDF phức tạp và tạo file PowerPoint (.pptx) chuẩn bố cục cho giảng dạy và bảo vệ khóa luận.',
    authorOrg: 'Anthropic Official',
    sourceRepo: 'anthropics/skills',
    sourceUrl: 'https://github.com/anthropics/skills',
    githubStars: '202,300+',
    license: 'Anthropic License',
    installCommand: 'npx skills add anthropics/skills',
    primaryTag: 'PPTX & PDF',
    tags: ['Anthropic', 'PowerPoint', 'PDF', 'Presentation'],
    compatibleAgents: ['Claude Code', 'Antigravity', 'Cursor'],
    formatLabel: 'GitHub Repo (SKILL.md)',
    languageLabel: 'English / Multilingual',
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: true,
    adviceStudent:
      'Dùng skill `pptx` để chuyển tóm tắt khóa luận thành 12–15 slide bảo vệ có bố cục rõ ràng, ít chữ, nhiều biểu đồ.',
    benefitNote: 'Mở khóa link GitHub chính chủ Anthropic bằng 10 VNE Points.',
    useCases: [
      'Tạo slide PowerPoint bảo vệ khóa luận, luận văn hoặc bài giảng môn học.',
      'Trích xuất bảng số liệu từ báo cáo thường niên hoặc giáo trình PDF.',
    ],
    pros: [
      'Tránh lỗi tràn chữ, chồng chéo khung khi AI tự tạo file `.pptx`.',
    ],
    limits: [
      'Cần runtime hỗ trợ Python/Node để render file `.pptx` và đọc PDF.',
    ],
    steps: [
      'Mở khóa bằng 10 VNE Points để xem link repo `anthropics/skills`.',
      'Cài đặt 2 thư mục `pptx` và `pdf`.',
      'Cung cấp nội dung khóa luận và yêu cầu xuất deck 15 slide.',
    ],
    faqs: [
      {
        q: 'Skill có hỗ trợ đọc file PDF nhiều cột của tạp chí khoa học không?',
        a: 'Có. Bộ hướng dẫn trong `pdf` chỉ định công cụ bóc tách giữ nguyên thứ tự cột và cấu trúc bảng biểu.',
      },
    ],
    samplePrompt:
      'Extract key tables from the attached PDF report and build a clean 12-slide PowerPoint (.pptx) defense deck with clear visual hierarchy and concise bullet points.',
  },
  {
    slug: 'anthropic-financial-services',
    title: 'Anthropic Financial Services Suite (DCF, Comps, Equity)',
    categorySlug: 'kinh-te-tai-chinh',
    categoryName: 'Kinh tế số & Phân tích Tài chính',
    costType: 'opensource',
    pointsCost: 10,
    difficulty: 'Nâng cao',
    shortDesc:
      'Bộ Skill tài chính chính chủ Anthropic (~41.5K Stars, Apache-2.0) hỗ trợ dựng 3-Statement Model, định giá DCF, Comps & báo cáo Equity Research.',
    summary:
      'Chuẩn phân tích tài chính doanh nghiệp cấp độ Investment Banking & Equity Research do chính Anthropic phát hành mã nguồn mở.',
    tldrAnswer:
      'Anthropic Financial Services (anthropics/financial-services, ~41.500+ GitHub Stars, giấy phép Apache-2.0) là bộ kỹ năng tài chính chính chủ với các lệnh chuyên sâu như /dcf, /comps, /earnings giúp xây dựng mô hình 3 báo cáo tài chính và phân tích cổ phiếu chuyên nghiệp.',
    authorOrg: 'Anthropic Official',
    sourceRepo: 'anthropics/financial-services',
    sourceUrl: 'https://github.com/anthropics/financial-services',
    githubStars: '41,500+',
    license: 'Apache-2.0',
    installCommand: 'npx skills add anthropics/financial-services',
    primaryTag: '41.5K Stars',
    tags: ['DCF', 'Comps', 'Equity Research', 'Anthropic'],
    compatibleAgents: ['Claude Code', 'Claude Cowork', 'Antigravity', 'Cursor'],
    formatLabel: 'GitHub Repo (Apache-2.0)',
    languageLabel: 'English (Finance)',
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: true,
    adviceStudent:
      'Sinh viên Tài chính – Ngân hàng nên nghiên cứu cấu trúc mô hình DCF và Comps trong repo này để làm đồ án định giá doanh nghiệp.',
    benefitNote: 'Mở khóa link repo chính chủ Apache-2.0 bằng 10 VNE Points.',
    useCases: [
      'Xây dựng mô hình 3 báo cáo tài chính (Income, Balance Sheet, Cash Flow).',
      'Định giá dòng tiền chiết khấu (`/dcf`) và so sánh bội số (`/comps`).',
      'Phân tích kết quả kinh doanh quý (`/earnings`) và viết báo cáo Equity Research.',
    ],
    pros: [
      'Mã nguồn mở Apache-2.0 từ Anthropic, chuẩn mực nghề phân tích tài chính quốc tế.',
    ],
    limits: [
      'Cần nhập dữ liệu báo cáo tài chính sạch; không thay thế quyết định đầu tư.',
    ],
    steps: [
      'Mở khóa bằng 10 VNE Points để truy cập repo `anthropics/financial-services`.',
      'Cài đặt plugin `financial-analysis` vào Claude Code hoặc Antigravity.',
      'Chạy lệnh `/dcf` hoặc `/comps` trên dữ liệu tài chính doanh nghiệp.',
    ],
    faqs: [
      {
        q: 'Bộ Skill này có áp dụng được cho doanh nghiệp niêm yết trên sàn HOSE/HNX Việt Nam không?',
        a: 'Hoàn toàn được. Nguyên lý định giá DCF, WACC và so sánh bội số P/E, EV/EBITDA là chuẩn chung quốc tế; bạn chỉ cần cung cấp số liệu báo cáo tài chính của doanh nghiệp Việt Nam.',
      },
    ],
    samplePrompt:
      'Build a 5-year DCF valuation model and peer Comps table from the attached financial statements, showing WACC sensitivity and clear formula assumptions. Educational analysis only.',
  },
  {
    slug: 'anthropic-xlsx-financial-modeler',
    title: 'Anthropic Official Spreadsheet & XLSX Modeler',
    categorySlug: 'kinh-te-tai-chinh',
    categoryName: 'Kinh tế số & Phân tích Tài chính',
    costType: 'opensource',
    pointsCost: 10,
    difficulty: 'Trung bình',
    shortDesc:
      'Skill xử lý Excel chính chủ Anthropic (~202K Stars) ép buộc dùng công thức động (=SUM, =NPV, =IRR), chống lỗi #REF! và chuẩn hóa bảng tính.',
    summary:
      'Quy tắc vàng cho AI Agent khi làm việc với file `.xlsx`/`.csv`: không điền số cứng, kiểm tra lại mọi công thức và định dạng bảng chuyên nghiệp.',
    tldrAnswer:
      'Anthropic Official XLSX Skill (thuộc kho anthropics/skills, ~202.300+ Stars) dạy AI Agent tạo, làm sạch và kiểm toán bảng tính Excel bằng công thức động chuẩn tài chính, loại bỏ lỗi tính tay và lỗi tham chiếu công thức.',
    authorOrg: 'Anthropic Official',
    sourceRepo: 'anthropics/skills',
    sourceUrl: 'https://github.com/anthropics/skills/tree/main/skills/xlsx',
    githubStars: '202,300+',
    license: 'Anthropic License',
    installCommand: 'npx skills add anthropics/skills',
    primaryTag: 'Excel & XLSX',
    tags: ['Excel', 'XLSX', 'NPV/IRR', 'Data Cleaning'],
    compatibleAgents: ['Claude Code', 'Antigravity', 'Cursor'],
    formatLabel: 'GitHub Repo (SKILL.md)',
    languageLabel: 'English / Bilingual',
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent:
      'Luôn yêu cầu Agent chạy bước kiểm tra lỗi công thức (`#REF!`, `#DIV/0!`, `#VALUE!`) sau khi xuất file Excel.',
    benefitNote: 'Mở khóa link GitHub chính chủ bằng 10 VNE Points.',
    useCases: [
      'Làm sạch dữ liệu khảo sát hoặc sổ kế toán xuất từ file CSV/XLSX.',
      'Lập bảng dòng tiền dự án đầu tư tính NPV, IRR và phân tích độ nhạy.',
    ],
    pros: [
      'Bảo toàn tính kiểm toán (auditability) nhờ dùng 100% công thức Excel động.',
    ],
    limits: [
      'Cần môi trường có Python (`openpyxl` / `pandas`) hoặc LibreOffice để tính lại công thức.',
    ],
    steps: [
      'Mở khóa bằng 10 VNE Points để lấy link thư mục `skills/xlsx` trên GitHub.',
      'Thêm `SKILL.md` vào workspace dự án dữ liệu.',
      'Yêu cầu Agent xử lý file `.xlsx` và kiểm toán công thức.',
    ],
    faqs: [
      {
        q: 'Skill này giúp tránh lỗi gì phổ biến nhất khi nhờ AI làm Excel?',
        a: 'Tránh việc AI tính nhẩm rồi ghi chết con số (hardcode) vào ô thay vì viết công thức Excel `=SUM()`, `=NPV()`, khiến bảng tính không tự cập nhật khi đổi giả định.',
      },
    ],
    samplePrompt:
      'Clean the attached Excel dataset and build a 5-year project cash-flow sheet using dynamic Excel formulas (=SUM, =NPV, =IRR) with zero hardcoded outputs and zero formula errors.',
  },
  {
    slug: 'business-cfo-commercial-skills',
    title: 'Business, CFO & Commercial Advisory Skills',
    categorySlug: 'kinh-te-tai-chinh',
    categoryName: 'Kinh tế số & Phân tích Tài chính',
    costType: 'opensource',
    pointsCost: 10,
    difficulty: 'Trung bình',
    shortDesc:
      'Kho 410+ Agent Skills (~30.6K Stars, MIT) về quản trị doanh nghiệp, tư vấn CFO, phân tích thương mại, vận hành và tuân thủ.',
    summary:
      'Thư viện đa năng của Alireza Rezvani được cộng đồng đánh giá cao cho các bài toán quản trị kinh doanh, tài chính doanh nghiệp và chiến lược.',
    tldrAnswer:
      'Business, CFO & Commercial Advisory Skills (alirezarezvani/claude-skills, ~30.600+ Stars, giấy phép MIT) cung cấp hơn 410 kỹ năng và 120+ vai trò chuyên gia về quản trị kinh doanh, tài chính CFO, phân tích vận hành và hoạch định chiến lược.',
    authorOrg: 'Alireza Rezvani',
    sourceRepo: 'alirezarezvani/claude-skills',
    sourceUrl: 'https://github.com/alirezarezvani/claude-skills',
    githubStars: '30,600+',
    license: 'MIT',
    installCommand: 'npx skills add alirezarezvani/claude-skills',
    primaryTag: '30.6K Stars',
    tags: ['CFO', 'Business Ops', 'Strategy', 'MIT'],
    compatibleAgents: ['Claude Code', 'Codex', 'Gemini CLI', 'Cursor', 'Antigravity'],
    formatLabel: 'GitHub Repo (410+ Skills)',
    languageLabel: 'English',
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent:
      'Rất hữu ích cho sinh viên QTKD làm bài tập tình huống (Case Study) đóng vai CFO hoặc Giám đốc vận hành.',
    benefitNote: 'Mở khóa link GitHub nguồn gốc bằng 10 VNE Points.',
    useCases: [
      'Phân tích sức khỏe tài chính doanh nghiệp theo góc nhìn CFO.',
      'Lập kế hoạch vận hành, KPI thương mại và đánh giá rủi ro kinh doanh.',
    ],
    pros: [
      'Bao phủ rộng nhiều phòng ban doanh nghiệp, giấy phép MIT dễ tùy biến.',
    ],
    limits: [
      'Kho rất lớn (410+ skills), nên chọn đúng 3–5 skill cần cho bài toán của bạn.',
    ],
    steps: [
      'Mở khóa bằng 10 VNE Points để xem link repo và lệnh cài.',
      'Duyệt danh mục Finance / C-Level Advisory trong repo.',
      'Nạp các file `SKILL.md` phù hợp vào Agent.',
    ],
    faqs: [
      {
        q: 'Kho này có dùng được cho Gemini CLI và Cursor không?',
        a: 'Có. Tác giả hỗ trợ chuẩn tương thích cho hơn 10 công cụ gồm Claude Code, Cursor, Gemini CLI, Codex và Antigravity.',
      },
    ],
    samplePrompt:
      'Act as a fractional CFO reviewing our SaaS unit economics: analyze CAC, LTV, burn multiple, and gross margin sensitivity, then propose 3 concrete cash-runway actions.',
  },
  {
    slug: 'trailofbits-web3-security',
    title: 'Trail of Bits Security & Smart Contract Audit',
    categorySlug: 'blockchain-web3',
    categoryName: 'Blockchain, Cardano & Web3',
    costType: 'opensource',
    pointsCost: 10,
    difficulty: 'Nâng cao',
    shortDesc:
      'Bộ 85+ Skill kiểm toán bảo mật (~8.5K Stars) do hãng an ninh mạng Web3 hàng đầu thế giới Trail of Bits phát triển.',
    summary:
      'Giúp AI Agent tư duy như chuyên gia kiểm toán bảo mật: lập mô hình đe dọa (Threat Modeling), dò lỗ hổng hợp đồng thông minh và review code an toàn.',
    tldrAnswer:
      'Trail of Bits Skills (trailofbits/skills, ~8.500+ GitHub Stars, CC-BY-SA-4.0) là bộ sưu tập 85+ kỹ năng an ninh mạng và kiểm toán Smart Contract chuẩn công nghiệp từ hãng bảo mật Trail of Bits, giúp phát hiện lỗ hổng logic, mật mã và phân quyền trước khi triển khai.',
    authorOrg: 'Trail of Bits',
    sourceRepo: 'trailofbits/skills',
    sourceUrl: 'https://github.com/trailofbits/skills',
    githubStars: '8,500+',
    license: 'CC-BY-SA-4.0',
    installCommand: 'npx skills add trailofbits/skills',
    primaryTag: 'Trail of Bits',
    tags: ['Security Audit', 'Smart Contract', 'Threat Model', 'Web3'],
    compatibleAgents: ['Claude Code', 'Codex', 'Cursor', 'Antigravity'],
    formatLabel: 'GitHub Repo (85+ Skills)',
    languageLabel: 'English (Security)',
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: true,
    adviceStudent:
      'Sinh viên làm đồ án Web3/Blockchain nên chạy bộ checklist của Trail of Bits trên mạng Testnet để rèn tư duy lập trình an toàn.',
    benefitNote: 'Mở khóa link GitHub chính thức của Trail of Bits bằng 10 VNE Points.',
    useCases: [
      'Lập Threat Model và rà soát lỗ hổng Reentrancy, Access Control, Integer/Casting.',
      'Tích hợp phân tích tĩnh (Slither) và viết test bảo mật.',
    ],
    pros: [
      'Uy tín tuyệt đối trong ngành bảo mật Web3 và kiểm toán phần mềm.',
    ],
    limits: [
      'Không thay thế kiểm toán bảo mật độc lập cho hợp đồng Mainnet có tài sản thật.',
    ],
    steps: [
      'Mở khóa bằng 10 VNE Points để lấy link repo `trailofbits/skills`.',
      'Cài đặt plugin hoặc copy các skill kiểm toán vào dự án.',
      'Chạy review trên mã nguồn Smart Contract ở môi trường Testnet.',
    ],
    faqs: [
      {
        q: 'Trail of Bits là đơn vị nào?',
        a: 'Trail of Bits là một trong những công ty kiểm toán bảo mật blockchain và an ninh mạng uy tín nhất thế giới, từng kiểm toán cho nhiều giao thức DeFi và hạ tầng lõi lớn.',
      },
    ],
    samplePrompt:
      'Perform a security audit mindset review of this smart contract: identify trust boundaries, privilege escalation paths, reentrancy risks, and state-transition invariants.',
  },
  {
    slug: 'cardano-foundation-dev-skills',
    title: 'Cardano Foundation & MeshJS Dev Skills (Aiken / CIP-1694)',
    categorySlug: 'blockchain-web3',
    categoryName: 'Blockchain, Cardano & Web3',
    costType: 'opensource',
    pointsCost: 10,
    difficulty: 'Trung bình',
    shortDesc:
      'Bộ Skill chính chủ Cardano Foundation & MeshJS giúp AI viết validator Aiken / Plutus V3, giao dịch eUTxO và quản trị CIP-1694 chuẩn xác.',
    summary:
      'Khắc phục triệt để tình trạng AI viết nhầm cú pháp Cardano cũ bằng tài liệu và quy chuẩn chính chủ từ Cardano Foundation & Mesh SDK.',
    tldrAnswer:
      'Cardano Foundation Dev Skills (cardano-foundation/cardano-dev-skills, Apache-2.0) kết hợp MeshJS/skills trang bị cho AI Agent kiến thức chuẩn xác về mô hình eUTxO, viết smart contract Aiken / Plutus V3, kết nối ví CIP-30 và quản trị phi tập trung CIP-1694 (Voltaire).',
    authorOrg: 'Cardano Foundation & MeshJS',
    sourceRepo: 'cardano-foundation/cardano-dev-skills',
    sourceUrl: 'https://github.com/cardano-foundation/cardano-dev-skills',
    githubStars: 'Official Foundation',
    license: 'Apache-2.0',
    installCommand: 'npx skills add MeshJS/skills',
    primaryTag: 'Cardano Official',
    tags: ['Cardano', 'Aiken', 'eUTxO', 'MeshJS', 'CIP-1694'],
    compatibleAgents: ['Claude Code', 'Cursor', 'Antigravity', 'Codex'],
    formatLabel: 'GitHub Repo (Apache-2.0)',
    languageLabel: 'English',
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: true,
    adviceStudent:
      'Kết hợp đồng bộ với Từ điển 219 thuật ngữ Cardano và Cardano Hub Testnet trên VNEconomics để thực hành an toàn.',
    benefitNote: 'Mở khóa link GitHub chính chủ Cardano Foundation & MeshJS bằng 10 VNE Points.',
    useCases: [
      'Khởi tạo dự án Aiken validator + off-chain TypeScript với MeshTxBuilder.',
      'Kiểm tra giao dịch eUTxO, minting policy và ví trình duyệt CIP-30 trên Preprod Testnet.',
    ],
    pros: [
      'Chính chủ Cardano Foundation, cập nhật kỷ nguyên Conway & Plutus V3.',
    ],
    limits: [
      'Luôn thử nghiệm trên Preprod/Preview Testnet, tuyệt đối không dùng ví Mainnet khi học.',
    ],
    steps: [
      'Mở khóa bằng 10 VNE Points để xem link nguồn gốc Cardano Foundation & MeshJS.',
      'Cài đặt qua `npx skills add MeshJS/skills` hoặc clone `cardano-dev-skills`.',
      'Thử nghiệm viết validator Aiken và giao dịch trên mạng Preprod Testnet.',
    ],
    faqs: [
      {
        q: 'Tại sao lập trình Cardano cần Skill chuyên biệt thay vì hỏi AI thông thường?',
        a: 'Cardano nâng cấp nhanh qua kỷ nguyên Conway (Plutus V3, CIP-1694) và thư viện Aiken/MeshJS thay đổi API thường xuyên, AI mặc định rất dễ bịa cú pháp cũ nếu không có Skill cập nhật.',
      },
    ],
    samplePrompt:
      'Scaffold an Aiken Plutus V3 validator and a matching MeshJS TypeScript off-chain transaction builder for a Preprod Testnet credential NFT minting workflow.',
  },
  {
    slug: 'openzeppelin-pashov-solidity-audit',
    title: 'OpenZeppelin & Pashov Solidity Security Suite',
    categorySlug: 'blockchain-web3',
    categoryName: 'Blockchain, Cardano & Web3',
    costType: 'opensource',
    pointsCost: 10,
    difficulty: 'Nâng cao',
    shortDesc:
      'Bộ đôi chuẩn mực từ OpenZeppelin chính chủ & Pashov Audit Group (~1.3K Stars) về kiến trúc hợp đồng ERC-20/ERC-721 an toàn và kiểm toán Solidity.',
    summary:
      'Kết hợp tiêu chuẩn phát triển hợp đồng an toàn của OpenZeppelin với quy trình kiểm toán song song của Pashov Audit Group.',
    tldrAnswer:
      'OpenZeppelin & Pashov Solidity Security Suite kết hợp hai kho kỹ năng uy tín (OpenZeppelin/openzeppelin-skills và pashov/skills) giúp AI Agent áp dụng chuẩn Proxy ERC-7201, phân quyền AccessControl an toàn và quét lỗ hổng Solidity chuyên sâu.',
    authorOrg: 'OpenZeppelin & Pashov Audit Group',
    sourceRepo: 'OpenZeppelin/openzeppelin-skills',
    sourceUrl: 'https://github.com/OpenZeppelin/openzeppelin-skills',
    githubStars: '1,300+ (Pashov)',
    license: 'MIT / AGPL-3.0',
    installCommand: 'npx skills add OpenZeppelin/openzeppelin-skills',
    primaryTag: 'OpenZeppelin',
    tags: ['Solidity', 'ERC-721', 'Pashov', 'Smart Contract'],
    compatibleAgents: ['Claude Code', 'Cursor', 'Antigravity', 'Codex'],
    formatLabel: 'GitHub Repo (SKILL.md)',
    languageLabel: 'English (Solidity)',
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent:
      'Rất hữu ích khi viết hợp đồng ERC-721 cho chứng chỉ học tập NFT hoặc thực hành bảo mật trên Sepolia / Base Sepolia Testnet.',
    benefitNote: 'Mở khóa link cả 2 repo chính thức bằng 10 VNE Points.',
    useCases: [
      'Thiết kế hợp đồng ERC-20/ERC-721 dùng thư viện OpenZeppelin chuẩn.',
      'Audit nhanh lỗ hổng nâng cấp proxy, chữ ký nonce và kiểm soát quyền.',
    ],
    pros: [
      'Kết hợp cả góc nhìn người xây (OpenZeppelin) lẫn góc nhìn kiểm toán viên (Pashov).',
    ],
    limits: [
      'Chỉ phục vụ học tập, kiểm thử Testnet và rà soát sơ bộ trước khi thuê audit chính thức.',
    ],
    steps: [
      'Mở khóa bằng 10 VNE Points để nhận link GitHub OpenZeppelin & Pashov.',
      'Cài đặt `npx skills add OpenZeppelin/openzeppelin-skills`.',
      'Chạy kiểm tra hợp đồng Solidity trong IDE.',
    ],
    faqs: [
      {
        q: 'Skill của OpenZeppelin hỗ trợ những chuẩn nào?',
        a: 'Hỗ trợ chuẩn ERC-20, ERC-721, AccessControl, Proxy Upgradeability (ERC-7201 namespaced storage) và các mẫu bảo mật khởi tạo.',
      },
    ],
    samplePrompt:
      'Review this ERC-721 Solidity contract using OpenZeppelin security best practices: check AccessControl, signature/nonce replay protection, and safe minting patterns for Testnet deployment.',
  },
  {
    slug: 'coreyhaines-marketing-skills',
    title: 'Marketing & Growth Engineering Skills (CRO, Copy, Funnel)',
    categorySlug: 'marketing-seo-geo',
    categoryName: 'Digital Marketing & SEO/GEO',
    costType: 'opensource',
    pointsCost: 10,
    difficulty: 'Cơ bản',
    shortDesc:
      'Kho Marketing Agent Skills lớn nhất GitHub (~63.4K Stars, MIT) gồm CRO, Copywriting, tâm lý học định giá, Email & chiến lược phễu tăng trưởng.',
    summary:
      'Xây dựng bởi Corey Haines dành cho Marketer và Founder để biến AI thành chuyên gia tăng trưởng thực thụ thay vì viết content sáo rỗng.',
    tldrAnswer:
      'Marketing Skills (coreyhaines31/marketingskills, ~63.400+ GitHub Stars, giấy phép MIT) là bộ kỹ năng Digital Marketing được ưa chuộng nhất trên GitHub, bao phủ tối ưu chuyển đổi (CRO), viết bài bán hàng (Copywriting), phễu email, định giá sản phẩm và phân tích tăng trưởng.',
    authorOrg: 'Corey Haines',
    sourceRepo: 'coreyhaines31/marketingskills',
    sourceUrl: 'https://github.com/coreyhaines31/marketingskills',
    githubStars: '63,400+',
    license: 'MIT',
    installCommand: 'npx skills add coreyhaines31/marketingskills',
    primaryTag: '63.4K Stars',
    tags: ['Digital Marketing', 'CRO', 'Copywriting', 'MIT'],
    compatibleAgents: ['Claude Code', 'Cursor', 'Antigravity', 'Gemini', 'ChatGPT'],
    formatLabel: 'GitHub Repo (SKILL.md)',
    languageLabel: 'English',
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent:
      'Sinh viên Digital Marketing nên dùng bộ skill CRO và Copywriting này để lập kế hoạch chiến dịch thực tế thay cho các mẫu prompt chung chung.',
    benefitNote: 'Mở khóa link GitHub chính thức và lệnh cài bằng 10 VNE Points.',
    useCases: [
      'Kiểm toán Landing Page theo khung tối ưu chuyển đổi (CRO).',
      'Viết nội dung thuyết phục theo tâm lý hành vi và định giá sản phẩm.',
      'Thiết kế chuỗi Email Onboarding và phễu nuôi dưỡng khách hàng.',
    ],
    pros: [
      'Thực chiến cực cao, dựa trên framework tăng trưởng của các sản phẩm SaaS/TMĐT.',
    ],
    limits: [
      'Tài liệu gốc bằng tiếng Anh; nên yêu cầu AI xuất kết quả tiếng Việt tự nhiên cho thị trường VN.',
    ],
    steps: [
      'Mở khóa bằng 10 VNE Points để lấy link GitHub `coreyhaines31/marketingskills`.',
      'Cài đặt qua `npx skills add coreyhaines31/marketingskills`.',
      'Kích hoạt skill theo mục tiêu: Copywriting, CRO hoặc Launch Strategy.',
    ],
    faqs: [
      {
        q: 'Bộ Skill này có phù hợp cho người làm Marketing không biết lập trình không?',
        a: 'Hoàn toàn phù hợp. Bạn có thể copy trực tiếp nội dung file `SKILL.md` vào Claude Project, Gemini Gem hoặc Custom GPT để sử dụng bằng ngôn ngữ tự nhiên.',
      },
    ],
    samplePrompt:
      'Audit our landing page messaging and conversion funnel using CRO & copywriting best practices: identify friction points above the fold, sharpen the value proposition, and propose 3 A/B headline variants.',
  },
  {
    slug: 'claude-universal-seo-geo-aeo',
    title: 'Universal SEO + GEO/AEO Audit Suite (26 Sub-Skills)',
    categorySlug: 'marketing-seo-geo',
    categoryName: 'Digital Marketing & SEO/GEO',
    costType: 'opensource',
    pointsCost: 10,
    difficulty: 'Trung bình',
    shortDesc:
      'Bộ kiểm toán SEO toàn diện (~33.3K Stars, MIT) với 26 sub-skills: Technical SEO, E-E-A-T, Schema JSON-LD, GEO/AEO và llms.txt.',
    summary:
      'Kho kỹ năng SEO nổi tiếng của AgriciDaniel giúp kiểm tra toàn bộ sức khỏe website trên cả Google Search truyền thống lẫn AI Search.',
    tldrAnswer:
      'Universal SEO Audit Suite (AgriciDaniel/claude-seo, ~33.300+ GitHub Stars, giấy phép MIT) tích hợp 26 sub-skills và 19 sub-agents để kiểm toán Technical SEO, cấu trúc E-E-A-T, dữ liệu có cấu trúc Schema JSON-LD, chuẩn llms.txt và mức độ sẵn sàng cho AI Agents.',
    authorOrg: 'AgriciDaniel',
    sourceRepo: 'AgriciDaniel/claude-seo',
    sourceUrl: 'https://github.com/AgriciDaniel/claude-seo',
    githubStars: '33,300+',
    license: 'MIT',
    installCommand: 'npx skills add AgriciDaniel/claude-seo',
    primaryTag: '33.3K Stars',
    tags: ['SEO', 'GEO', 'AEO', 'Schema JSON-LD', 'llms.txt'],
    compatibleAgents: ['Claude Code', 'Antigravity', 'Cursor'],
    formatLabel: 'GitHub Repo (26 Sub-Skills)',
    languageLabel: 'English',
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: true,
    adviceStudent:
      'Rất đáng dùng để kiểm tra website tin tức, thương mại điện tử hoặc dự án khởi nghiệp trước khi đẩy Google Search Console.',
    benefitNote: 'Mở khóa link GitHub nguồn gốc bằng 10 VNE Points.',
    useCases: [
      'Kiểm toán Technical SEO, liên kết nội bộ và tín hiệu E-E-A-T.',
      'Sinh và kiểm tra mã JSON-LD (`Article`, `FAQPage`, `Product`, `SoftwareApplication`).',
      'Đánh giá chuẩn `llms.txt` và khả năng trích dẫn trên công cụ tìm kiếm AI.',
    ],
    pros: [
      'Phủ trọn bộ 3 lớp SEO – AEO – GEO trong một kiến trúc thống nhất.',
    ],
    limits: [
      'Để lấy dữ liệu traffic/backlink thực tế cần gắn thêm API ngoài (tùy chọn).',
    ],
    steps: [
      'Mở khóa bằng 10 VNE Points để xem link GitHub `AgriciDaniel/claude-seo`.',
      'Cài đặt vào Claude Code hoặc Antigravity.',
      'Chạy lệnh audit trên URL hoặc mã nguồn trang web của bạn.',
    ],
    faqs: [
      {
        q: 'GEO và AEO khác gì SEO truyền thống?',
        a: 'SEO tối ưu thứ hạng link trên Google; AEO (Answer Engine Optimization) tối ưu đoạn trả lời trực diện & FAQ Schema; còn GEO (Generative Engine Optimization) tối ưu độ uy tín thực thể và dữ liệu thực tế để ChatGPT, Perplexity, Google AI Overview trích dẫn.',
      },
    ],
    samplePrompt:
      'Run a comprehensive SEO, AEO, and GEO audit on this page: evaluate E-E-A-T signals, TL;DR answer clarity, JSON-LD Schema coverage, internal linking, and llms.txt readiness.',
  },
  {
    slug: 'geo-seo-ai-search-optimizer',
    title: 'GEO-First AI Search Optimization (ChatGPT & Perplexity)',
    categorySlug: 'marketing-seo-geo',
    categoryName: 'Digital Marketing & SEO/GEO',
    costType: 'opensource',
    pointsCost: 10,
    difficulty: 'Trung bình',
    shortDesc:
      'Skill chuyên sâu về GEO (~12K Stars, MIT): chấm điểm Citability, kiểm tra AI Crawlers (GPTBot, PerplexityBot) và tối ưu trích dẫn AI.',
    summary:
      'Tập trung 100% vào bài toán làm sao để thương hiệu và bài viết của bạn được các công cụ AI Search nhắc tên và dẫn nguồn.',
    tldrAnswer:
      'GEO-First AI Search Optimization (zubair-trabzada/geo-seo-claude, ~12.000+ GitHub Stars, MIT) chuyên đánh giá khả năng được trích dẫn (Citability Score), kiểm tra cấu hình cho AI Crawlers và tối ưu mật độ dữ liệu thực tế cho ChatGPT Search, Perplexity và Google AI Overviews.',
    authorOrg: 'Zubair Trabzada',
    sourceRepo: 'zubair-trabzada/geo-seo-claude',
    sourceUrl: 'https://github.com/zubair-trabzada/geo-seo-claude',
    githubStars: '12,000+',
    license: 'MIT',
    installCommand: 'git clone https://github.com/zubair-trabzada/geo-seo-claude.git',
    primaryTag: '12K Stars • GEO',
    tags: ['GEO', 'AI Search', 'Citability', 'Perplexity'],
    compatibleAgents: ['Claude Code', 'Antigravity', 'Cursor'],
    formatLabel: 'GitHub Repo (MIT)',
    languageLabel: 'English',
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: true,
    adviceStudent:
      'Dùng kết hợp với bài viết Pillar trên website để kiểm tra xem đoạn mở đầu đã đủ gọn và giàu số liệu cho AI trích dẫn chưa.',
    benefitNote: 'Mở khóa link GitHub chính thức bằng 10 VNE Points.',
    useCases: [
      'Chấm điểm Citability và mật độ thông tin xác thực của bài viết.',
      'Kiểm tra `robots.txt` xem có đang chặn nhầm GPTBot, ClaudeBot hay PerplexityBot không.',
    ],
    pros: [
      'Đi thẳng vào cơ chế trích dẫn của các mô hình tìm kiếm tạo sinh.',
    ],
    limits: [
      'Cần kết hợp với nội dung chuyên môn có giá trị thật (Original Research / Data).',
    ],
    steps: [
      'Mở khóa bằng 10 VNE Points để lấy link GitHub `zubair-trabzada/geo-seo-claude`.',
      'Clone repo và chạy script cài đặt.',
      'Chạy audit GEO cho domain hoặc bài viết mục tiêu.',
    ],
    faqs: [
      {
        q: 'AI Crawlers nào cần kiểm tra trong robots.txt khi làm GEO?',
        a: 'Quan trọng nhất gồm Google-Extended, GPTBot, OAI-SearchBot, ChatGPT-User, PerplexityBot và ClaudeBot.',
      },
    ],
    samplePrompt:
      'Evaluate the GEO citability of this article for ChatGPT Search and Perplexity: score factual density, entity clarity, direct-answer blocks, and suggest concrete edits to increase citation likelihood.',
  },
  {
    slug: 'obra-superpowers-workflow',
    title: 'Superpowers Agentic Coding Methodology (TDD + Plan)',
    categorySlug: 'vibecode-automation',
    categoryName: 'Vibe Coding & Tự động hóa',
    costType: 'opensource',
    pointsCost: 10,
    difficulty: 'Trung bình',
    shortDesc:
      'Bộ Skill lập trình #1 thế giới (~329.9K Stars, >1 triệu lượt cài, MIT): ép AI Brainstorm → Lập Spec → Viết Test (TDD) → Review code.',
    summary:
      'Phát triển bởi Jesse Vincent (obra), giải quyết triệt để bệnh “AI nhảy vào sửa code bừa bãi làm hỏng tính năng cũ”.',
    tldrAnswer:
      'Superpowers (obra/superpowers, ~329.900+ GitHub Stars, giấy phép MIT) là bộ khung phương pháp kỹ thuật phần mềm cho AI Agent phổ biến nhất thế giới, buộc Agent phải brainstorm giải pháp, viết kế hoạch chi tiết, lập trình hướng kiểm thử (TDD) và tự review trước khi hoàn tất.',
    authorOrg: 'Jesse Vincent (obra)',
    sourceRepo: 'obra/superpowers',
    sourceUrl: 'https://github.com/obra/superpowers',
    githubStars: '329,900+',
    license: 'MIT',
    installCommand: 'npx skills add obra/superpowers',
    primaryTag: '329K Stars #1',
    tags: ['Vibe Coding', 'TDD', 'Architecture', 'MIT'],
    compatibleAgents: ['Claude Code', 'Antigravity', 'Cursor', 'Codex'],
    formatLabel: 'GitHub Repo (MIT)',
    languageLabel: 'English',
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent:
      'Đây là bộ Skill bắt buộc phải thử nếu bạn học Vibe Coding để làm sản phẩm thật thay vì chỉ sinh demo nhỏ lẻ.',
    benefitNote: 'Mở khóa link GitHub nguồn gốc và lệnh cài bằng 10 VNE Points.',
    useCases: [
      'Xây dựng tính năng phức tạp theo quy trình Brainstorm → Spec → TDD → Code Review.',
      'Điều phối subagent xử lý từng module độc lập mà không làm vỡ codebase.',
    ],
    pros: [
      'Hơn 329.000 sao và 1 triệu lượt cài đặt; giảm hẳn bug khi Vibe Coding dự án lớn.',
    ],
    limits: [
      'Quy trình chặt chẽ nên tốn nhiều lượt suy nghĩ hơn cho các sửa đổi quá nhỏ.',
    ],
    steps: [
      'Mở khóa bằng 10 VNE Points để xem link GitHub `obra/superpowers`.',
      'Cài đặt qua marketplace hoặc `npx skills add obra/superpowers`.',
      'Bắt đầu mỗi tính năng mới bằng bước brainstorm & viết plan.',
    ],
    faqs: [
      {
        q: 'Tại sao người mới làm Vibe Coding nên dùng Superpowers?',
        a: 'Vì AI mặc định hay viết code vội vàng không có kiểm thử. Superpowers ép AI thiết kế rõ ràng và viết test kiểm chứng ngay từ đầu.',
      },
    ],
    samplePrompt:
      'Before writing any implementation code for [FEATURE], brainstorm edge cases, write a concise step-by-step implementation spec, define failing tests first (TDD), then implement and verify.',
  },
  {
    slug: 'ui-ux-pro-max-design',
    title: 'UI/UX Pro Max Design Intelligence',
    categorySlug: 'vibecode-automation',
    categoryName: 'Vibe Coding & Tự động hóa',
    costType: 'opensource',
    pointsCost: 10,
    difficulty: 'Cơ bản',
    shortDesc:
      'Hệ thống tri thức thiết kế giao diện (~155.9K Stars, MIT) giúp AI chọn font, phối màu, layout chuẩn agency, triệt tiêu giao diện AI đại trà.',
    summary:
      'Kho quy tắc UI/UX hàng đầu giúp website React, Tailwind, Next.js do AI tạo ra trông sắc nét, có phân cấp thị giác và thân thiện di động.',
    tldrAnswer:
      'UI/UX Pro Max (nextlevelbuilder/ui-ux-pro-max-skill, ~155.900+ GitHub Stars, giấy phép MIT) cung cấp bộ quy tắc thiết kế chuyên sâu về typography, bảng màu, khoảng trắng và bố cục theo từng ngành hàng, giúp loại bỏ hoàn toàn kiểu giao diện AI rập khuôn.',
    authorOrg: 'NextLevelBuilder',
    sourceRepo: 'nextlevelbuilder/ui-ux-pro-max-skill',
    sourceUrl: 'https://github.com/nextlevelbuilder/ui-ux-pro-max-skill',
    githubStars: '155,900+',
    license: 'MIT',
    installCommand: 'npx skills add nextlevelbuilder/ui-ux-pro-max-skill',
    primaryTag: '155.9K Stars',
    tags: ['UI/UX', 'Tailwind', 'Design System', 'MIT'],
    compatibleAgents: ['Claude Code', 'Cursor', 'Antigravity', 'Windsurf'],
    formatLabel: 'GitHub Repo (MIT)',
    languageLabel: 'English',
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent:
      'Kết hợp cùng hệ sinh thái Website Vibecode trên VNEconomics để nâng cấp giao diện đồ án web lên chuẩn sản phẩm thương mại.',
    benefitNote: 'Mở khóa link GitHub chính thức bằng 10 VNE Points.',
    useCases: [
      'Thiết kế Landing Page, Dashboard dữ liệu tài chính và sàn thương mại điện tử.',
      'Chuẩn hóa độ tương phản Light/Dark Mode và responsive trên mobile.',
    ],
    pros: [
      'Bảng tra cứu phong cách thiết kế rõ ràng theo từng lĩnh vực.',
    ],
    limits: [
      'Luôn kiểm tra lại giao diện thực tế trên trình duyệt ở nhiều kích thước màn hình.',
    ],
    steps: [
      'Mở khóa bằng 10 VNE Points để lấy link GitHub `nextlevelbuilder/ui-ux-pro-max-skill`.',
      'Cài đặt skill vào IDE/Agent.',
      'Mô tả ngành hàng và yêu cầu Agent áp dụng design system trước khi code.',
    ],
    faqs: [
      {
        q: 'Skill này hỗ trợ những framework CSS nào?',
        a: 'Tối ưu tốt nhất cho Tailwind CSS, React, Next.js và HTML/CSS thuần.',
      },
    ],
    samplePrompt:
      'Design a crisp, editorial-grade React + Tailwind CSS dashboard for [DOMAIN]. Enforce intentional typography, balanced whitespace, accessible contrast in light and dark modes, and zero generic template clutter.',
  },
  {
    slug: 'vercel-gemini-cloudflare-skills',
    title: 'Official Cloud & AI SDK Pack (Vercel + Gemini + Cloudflare)',
    categorySlug: 'vibecode-automation',
    categoryName: 'Vibe Coding & Tự động hóa',
    costType: 'opensource',
    pointsCost: 10,
    difficulty: 'Trung bình',
    shortDesc:
      'Bộ 3 kho Skill chính chủ từ Vercel (~35K Stars), Google Gemini (~4.9K Stars) và Cloudflare (~3.5K Stars) để build app & deploy Edge chuẩn xác.',
    summary:
      'Giúp AI Agent viết code React/Next.js, tích hợp Google Gemini API mới nhất và cấu hình Cloudflare Workers/Wrangler không bị lỗi cú pháp cũ.',
    tldrAnswer:
      'Official Cloud & AI SDK Pack tổng hợp 3 kho kỹ năng chính chủ từ Vercel Labs (vercel-labs/agent-skills, ~35.100+ Stars), Google Gemini (google-gemini/gemini-skills, ~4.900+ Stars) và Cloudflare (cloudflare/skills, ~3.500+ Stars) giúp lập trình viên xây dựng và triển khai ứng dụng web hiện đại chuẩn xác.',
    authorOrg: 'Vercel Labs • Google Gemini • Cloudflare',
    sourceRepo: 'vercel-labs/agent-skills',
    sourceUrl: 'https://github.com/vercel-labs/agent-skills',
    githubStars: '35,100+ / 4,900+ / 3,500+',
    license: 'MIT / Apache-2.0',
    installCommand: 'npx skills add vercel-labs/agent-skills',
    primaryTag: 'Official Cloud Pack',
    tags: ['Vercel', 'Gemini API', 'Cloudflare', 'Next.js'],
    compatibleAgents: ['Antigravity', 'Claude Code', 'Cursor', 'Gemini CLI'],
    formatLabel: 'GitHub Repos (Official)',
    languageLabel: 'English',
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent:
      'Cài bộ này giúp AI không bao giờ dùng nhầm SDK Gemini cũ hoặc viết sai cấu hình Cloudflare Workers.',
    benefitNote: 'Mở khóa link cả 3 repo chính chủ (Vercel, Google Gemini, Cloudflare) bằng 10 VNE Points.',
    useCases: [
      'Tối ưu hiệu năng React/Next.js và triển khai trên Vercel.',
      'Gọi Gemini API (`@google/genai` / `google-genai`) theo SDK mới nhất.',
      'Cấu hình Cloudflare Workers, R2, D1 và DNS qua Wrangler.',
    ],
    pros: [
      'Trực tiếp từ các hãng công nghệ phát hành, cập nhật đồng bộ với tài liệu gốc.',
    ],
    limits: [
      'Cần chọn đúng repo tương ứng với hạ tầng bạn đang triển khai.',
    ],
    steps: [
      'Mở khóa bằng 10 VNE Points để xem link cả 3 repo chính chủ.',
      'Cài đặt repo phù hợp qua `npx skills add <owner/repo>`.',
      'Yêu cầu Agent tích hợp SDK hoặc cấu hình deploy theo chuẩn mới.',
    ],
    faqs: [
      {
        q: 'Bộ Skill của Google Gemini và Cloudflare có link nguồn gốc riêng không?',
        a: 'Có. Ngoài `vercel-labs/agent-skills`, bạn có thể truy cập trực tiếp `github.com/google-gemini/gemini-skills` và `github.com/cloudflare/skills` trong phần tài nguyên đã mở khóa.',
      },
    ],
    samplePrompt:
      'Using the official Vercel, Google Gemini SDK, and Cloudflare Workers guidelines, scaffold a serverless API proxy with strict TypeScript validation and edge caching.',
  },
];

export const SKILL_DIFFICULTY_LABELS: Record<'vi' | 'en', Record<SkillDifficulty, string>> = {
  vi: {
    'Cơ bản': 'Cơ bản',
    'Trung bình': 'Trung bình',
    'Nâng cao': 'Nâng cao',
  },
  en: {
    'Cơ bản': 'Beginner',
    'Trung bình': 'Intermediate',
    'Nâng cao': 'Advanced',
  },
};

export const SKILL_CATEGORIES_EN: Record<SkillCategorySlug, string> = {
  all: 'All AI Skills',
  'nckh-luan-an': 'Q1 Research & Doctoral Dissertations',
  'khoa-luan-giang-day': 'Undergraduate Theses & Teaching',
  'kinh-te-tai-chinh': 'Digital Economy & Financial Analysis',
  'blockchain-web3': 'Blockchain, Cardano & Web3',
  'marketing-seo-geo': 'Digital Marketing & SEO/GEO',
  'vibecode-automation': 'Vibe Coding & Automation',
};

export const MARKETPLACE_FAQS: Record<'vi' | 'en', AISkillFAQ[]> = {
  vi: [
    {
      q: 'AI Agent Skill (SKILL.md) là gì và khác gì prompt thông thường?',
      a: 'AI Agent Skill là gói hướng dẫn chuyên môn có cấu trúc (gồm tệp SKILL.md, tài liệu tham chiếu và script kiểm thử) giúp AI Agent như Claude Code, Antigravity, Cursor hay Gemini CLI nạp đúng quy trình chuẩn mà không làm phình bộ nhớ hội thoại.',
    },
    {
      q: 'Mở khóa AI Skills trên VNEconomics có mất tiền thật không?',
      a: 'Không. Toàn bộ Sàn AI Skills sử dụng 10 VNE Points ($0 tiền thật). Hệ thống cấp sẵn 10 VNE Points mặc định, tự động làm mới tối thiểu 100 VNE Points mỗi ngày và thưởng thêm khi bạn đọc bài hoặc luyện tập.',
    },
    {
      q: 'Các bộ Skills quốc tế trên sàn có đảm bảo nguồn gốc uy tín không?',
      a: 'Có. Tất cả 18 bộ Skills quốc tế đều được tuyển chọn từ các hãng công nghệ chính chủ (Anthropic, Vercel, Google Gemini, Cloudflare, Cardano Foundation, OpenZeppelin, Trail of Bits) hoặc các kho mã nguồn mở đạt hàng chục nghìn đến hơn 329.000 sao trên GitHub, kèm link truy cập trực tiếp kho gốc.',
    },
  ],
  en: [
    {
      q: 'What is an AI Agent Skill (SKILL.md) and how does it differ from a normal prompt?',
      a: 'An AI Agent Skill is a modular capability package (SKILL.md instructions, reference guides, and optional scripts) that lets agents like Claude Code, Antigravity, Cursor, and Gemini CLI load specialized workflows on demand without bloating the context window.',
    },
    {
      q: 'Does unlocking AI Skills on VNEconomics cost real money?',
      a: 'No. Every skill costs 10 VNE Points ($0 real money). Users start with 10 VNE Points, receive a daily reset up to at least 100 VNE Points, and earn extra points through reading and practice.',
    },
    {
      q: 'Are the open-source international skills verified with official sources?',
      a: 'Yes. All 18 international packs come from official organizations (Anthropic, Vercel, Google Gemini, Cloudflare, Cardano Foundation, OpenZeppelin, Trail of Bits) or top-starred GitHub repositories, complete with direct links to the official source.',
    },
  ],
};

const AI_SKILLS_EN_MAP: Record<string, Partial<AISkillItem>> = {
  'nhan-xet-khoa-luan-ung-dung': {
    title: 'Applied Enterprise Thesis Reviewer (Gemini Skill)',
    shortDesc:
      'Rulebook and prompt pack for reviewing applied undergraduate enterprise internship theses (Theory - Practice - Solutions).',
    summary:
      'Structured reviewer skill designed for academic advisors and grading panels evaluating applied enterprise graduation theses.',
    tldrAnswer:
      'Applied Enterprise Thesis Reviewer by VNEconomics audits the coherence between corporate diagnosis and proposed business solutions, classifying issues by severity (Critical, Moderate, Minor) with actionable edits in minutes.',
    primaryTag: 'Applied Thesis',
    tags: ['Thesis', 'Internship', 'Faculty', 'Gemini'],
    formatLabel: '.ZIP Pack + SKILL.md',
    languageLabel: 'Vietnamese Academic / Bilingual',
    adviceStudent:
      'Run this skill on your empirical findings and recommendations chapters before advisor submission to catch vague solutions early.',
    benefitNote:
      'Unlock the official .zip bundle with 10 VNE Points (earned free via daily reset and practice, $0 real money).',
    useCases: [
      'Audit alignment between company diagnosis and proposed business solutions.',
      'Score severity of formatting, data, and citation issues.',
      'Generate a concrete revision table for students.',
    ],
    pros: [
      'Calibrated for undergraduate standards rather than over-demanding Q1 rules.',
      'Separates structural, financial data, and tone issues clearly.',
    ],
    limits: ['Requires full text from the empirical situation and solution chapters.'],
    steps: [
      'Unlock the package using 10 VNE Points and download the .zip.',
      'Extract SKILL.md or configure Gemini Gem instructions.',
      'Attach the Word/PDF thesis draft.',
      'Run the review prompt to generate a prioritized fix table.',
    ],
    faqs: [
      {
        q: 'Which academic majors benefit most from Applied Enterprise Thesis Reviewer?',
        a: 'It is tailored for Economics, Business Administration, Marketing, Finance, Accounting, and E-Commerce students writing applied enterprise theses.',
      },
      {
        q: 'Can I run this bundle in Gemini or ChatGPT?',
        a: 'Yes. The archive includes instructions compatible with Gemini Gems, Claude Projects, Antigravity, and Custom GPTs.',
      },
    ],
    samplePrompt:
      'Act as a faculty reviewer for an applied undergraduate thesis. Audit alignment between enterprise situational analysis and proposed solutions, classify issues (Critical / Moderate / Minor), and suggest actionable edits.',
  },
  'nhan-xet-khoa-luan-nghien-cuu': {
    title: 'Quantitative Research Thesis Reviewer',
    shortDesc:
      'Evaluates research models, hypotheses, measurement scales, Cronbach Alpha, EFA, regression & SEM for theses.',
    summary:
      'Specialized evaluation skill for empirical quantitative theses in Economics, Business Administration, and Marketing.',
    tldrAnswer:
      'Quantitative Research Thesis Reviewer verifies alignment from research objectives and hypotheses to SPSS/SmartPLS tables (Cronbach Alpha, EFA, VIF, regression, PLS-SEM), catching statistical misinterpretations before defense.',
    primaryTag: 'SPSS / PLS-SEM',
    tags: ['SPSS', 'SmartPLS', 'Research Model', 'Hypotheses'],
    formatLabel: '.ZIP Pack + SKILL.md',
    languageLabel: 'Vietnamese / English Quantitative',
    adviceStudent:
      'Run immediately after exporting SPSS/SmartPLS tables to verify beta coefficients, R-squared, and p-values match narrative text.',
    benefitNote: 'Unlock the .zip bundle with 10 VNE Points ($0 real money via Learn-to-Earn).',
    useCases: [
      'Check coherence across objectives, hypotheses, and conceptual framework.',
      'Catch misinterpretations of Cronbach Alpha, EFA, VIF, and significance.',
      'Generate mock defense committee questions.',
    ],
    pros: [
      'Follows standard 5-chapter empirical economics thesis structure.',
      'Flags numeric discrepancies between tables and prose.',
    ],
    limits: ['Does not execute raw .sav/.csv files unless exported result tables are provided.'],
    steps: [
      'Unlock with 10 VNE Points and download the .zip bundle.',
      'Load SKILL.md into your AI Agent.',
      'Provide Chapters 1-4 or result tables.',
      'Request model, hypothesis, and statistical audit.',
    ],
    faqs: [
      {
        q: 'Does it support both SPSS and SmartPLS outputs?',
        a: 'Yes. It checks Cronbach Alpha, KMO, EFA, and multiple regression (SPSS) as well as Outer Loadings, AVE, HTMT, and Bootstrapping (PLS-SEM).',
      },
    ],
    samplePrompt:
      'Audit the attached quantitative thesis: verify coherence from research gap to hypotheses and conceptual model, cross-check Cronbach Alpha / EFA / Regression numbers against interpretation, and list 5 likely defense questions.',
  },
  'q1-doctoral-dissertation': {
    title: 'Q1 Doctoral Dissertation & Reviewer Critique',
    shortDesc:
      'Develop, critique, and elevate PhD proposals and dissertations to Scopus Q1 journal standards in Business & Economics.',
    summary:
      'Senior Associate Editor & Reviewer #2 persona packaged as a downloadable .zip SKILL.md to stress-test theoretical positioning and Q1 rigor.',
    tldrAnswer:
      'Q1 Doctoral Dissertation & Reviewer Critique is a downloadable SKILL.md bundle that stress-tests doctoral proposals and manuscripts against Scopus Q1 standards, checking theoretical contribution, endogeneity controls, robustness checks, and reviewer responses.',
    primaryTag: 'Q1 Journal',
    tags: ['PhD', 'Scopus Q1', 'Reviewer #2', 'Theory'],
    formatLabel: '.ZIP Pack + SKILL.md',
    languageLabel: 'English & Bilingual',
    adviceStudent:
      'Ideal before doctoral proposal defense or submitting manuscripts to Elsevier, Springer, or Emerald journals.',
    benefitNote: 'Unlock the downloadable .zip package with 10 VNE Points ($0 real money).',
    useCases: [
      'Evaluate theoretical contribution and research gap novelty.',
      'Check endogeneity controls, robustness checks, and mediation/moderation.',
      'Draft structured Response to Reviewers letters.',
    ],
    pros: [
      'Applies strict Q1 peer-review standards for management and economics.',
      'Identifies causal and logic vulnerabilities before submission.',
    ],
    limits: ['Requires clear statement of research questions and empirical setting.'],
    steps: [
      'Unlock with 10 VNE Points and download q1-doctoral-dissertation.zip.',
      'Extract SKILL.md into your Claude Code / Antigravity skills folder.',
      'Attach your proposal or manuscript chapter.',
      'Receive a criterion-by-criterion Q1 critique report.',
    ],
    faqs: [
      {
        q: 'Can this skill review Q1 journal manuscripts as well as PhD proposals?',
        a: 'Yes. The evaluation criteria align with both doctoral proposal defense committees and Scopus Q1 peer-review rubrics.',
      },
    ],
  },
  'research-gap-finder': {
    title: 'Research Gap Finder & Stress-Test Q1',
    shortDesc:
      'Discovers, classifies, and stress-tests research gaps across 3 rigorous tests (So What, Jargon Overlap, Feasibility).',
    summary:
      'Downloadable SKILL.md bundle helping researchers move beyond context-only gaps to build defensible theoretical contributions and conceptual models.',
    tldrAnswer:
      'Research Gap Finder automatically surfaces and stress-tests research gaps across three rigorous gates—So What? (theoretical value), Jargon Overlap (construct redundancy), and Feasibility—proposing validated scales and academic problem statements.',
    primaryTag: 'Research Gap',
    tags: ['Gap Finder', 'Conceptual Model', 'Scopus', 'WoS'],
    formatLabel: '.ZIP Pack + SKILL.md',
    languageLabel: 'English / Bilingual',
    adviceStudent:
      'Always run So What, Jargon Overlap, and Feasibility tests before locking in a thesis topic.',
    benefitNote: 'Unlock the downloadable .zip package with 10 VNE Points.',
    useCases: [
      'Surface 3-5 literature-grounded research gap candidates.',
      'Eliminate redundant construct overlap.',
      'Suggest validated scales and academic problem statements.',
    ],
    pros: [
      'Prevents choosing outdated or unfeasible data-collection topics.',
      'Outputs IV-Mediator-Moderator-DV conceptual maps.',
    ],
    limits: ['Pair with live Scopus/Google Scholar queries to verify latest publications.'],
    steps: [
      'Unlock and download research-gap-finder.zip.',
      'Load SKILL.md into a search-enabled agent.',
      'Evaluate candidate gaps across the 3 stress tests.',
      'Select the strongest conceptual model for your proposal.',
    ],
    faqs: [
      {
        q: 'Why does the skill reject "never studied in country X" as a standalone gap?',
        a: 'Q1 journals reject context-only gaps. The skill guides you to frame regional settings as theoretically meaningful moderators or boundary conditions.',
      },
    ],
    samplePrompt:
      'Identify Q1-grade research gaps for the topic: [INSERT TOPIC]. Stress-test each gap on (1) So What?, (2) Jargon Overlap, and (3) Feasibility; then propose a conceptual model, theoretical lens, and validated scales.',
  },
  'citation-integrity-check': {
    title: 'Citation Integrity & Anti-Hallucination Audit',
    shortDesc:
      'Audits whether every citation exists, matches author/year metadata, and genuinely supports the attached claim.',
    summary:
      'Essential verification .zip bundle to catch AI-fabricated references (hallucinations) and misattributions before review.',
    tldrAnswer:
      'Citation Integrity Audit runs a two-layer check: verifying whether every cited paper and DOI genuinely exists in scholarly indexes, and confirming that the original study actually supports the claim attributed to it.',
    primaryTag: 'Citation Audit',
    tags: ['Citation', 'DOI', 'Crossref', 'Anti-Fake'],
    formatLabel: '.ZIP Pack + SKILL.md',
    languageLabel: 'English / Bilingual',
    adviceStudent:
      'Never submit AI-assisted writing without verifying raw DOIs and primary source claims first.',
    benefitNote: 'Unlock the downloadable .zip package with 10 VNE Points.',
    useCases: [
      'Cross-check paper titles, authors, years, and venues against Crossref/DOI.',
      'Flag claims misattributed to unrelated studies.',
      'Spot secondary citations needing primary verification.',
    ],
    pros: [
      'Eliminates rejection risks from fabricated references.',
      'Outputs per-citation status: Verified / Mismatch / Suspect.',
    ],
    limits: ['Requires web lookup tools or user-supplied abstracts/DOIs.'],
    steps: [
      'Unlock and download citation-integrity-check.zip.',
      'Paste claims with inline citations and the reference list.',
      'Inspect flagged Suspect items.',
      'Replace with DOI-verified Q1 sources.',
    ],
    faqs: [
      {
        q: 'How does it catch real citations used out of context?',
        a: 'It compares your manuscript sentence against the cited paper abstract and empirical findings, flagging mismatches even when the DOI is real.',
      },
    ],
    samplePrompt:
      'Audit the authenticity of every citation in the following text and reference list: verify whether each paper/DOI exists, whether author/year metadata matches, and whether the source truly supports the attributed claim.',
  },
  'ra-soat-trich-dan-apa': {
    title: 'APA 7 Citation & Reference Auditor',
    shortDesc:
      'Standardizes APA 7th edition formatting and verifies 100% 1-to-1 matching between in-text citations and reference lists.',
    summary:
      'Comprehensive 30KB SKILL.md pack catching punctuation errors, & vs and, et al. rules, italicized journals, and orphan citations.',
    tldrAnswer:
      'APA 7 Citation & Reference Auditor enforces strict 1-to-1 parity between in-text citations and bibliography entries, fixing APA 7th punctuation, italics, et al. thresholds, DOIs, and government report formatting.',
    primaryTag: 'APA 7th',
    tags: ['APA 7', 'Citations', 'Bibliography'],
    formatLabel: '.ZIP Pack + SKILL.md',
    languageLabel: 'English & Bilingual',
    adviceStudent:
      'Clean up your entire APA 7 reference list in 10 minutes before exporting your final document.',
    benefitNote: 'Unlock the downloadable .zip package with 10 VNE Points.',
    useCases: [
      'Verify strict 1-to-1 parity between in-text citations and reference list.',
      'Standardize government reports and journal DOIs.',
      'Sort bibliography alphabetically for hanging-indent export.',
    ],
    pros: ['Handles both international Q1 papers and regulatory reports cleanly.'],
    limits: ['For long manuscripts (>100 pages), process chapter by chapter.'],
    steps: [
      'Unlock and download ra-soat-trich-dan-apa.zip.',
      'Copy in-text citations and bibliography.',
      'Apply the line-by-line corrections.',
      'Format hanging indents in Word.',
    ],
    faqs: [
      {
        q: 'Does it detect orphan citations missing from the reference list?',
        a: 'Yes. It outputs two separate lists for in-text citations missing from the bibliography and unused bibliography entries.',
      },
    ],
    samplePrompt:
      'Audit the following text and references for strict APA 7th compliance: (1) check 1-to-1 parity between in-text citations and reference list, (2) fix punctuation, italics, et al., and DOI formatting, (3) flag missing metadata.',
  },
  'academic-english-check': {
    title: 'Academic English Register & Tone Polisher',
    shortDesc:
      'Polishes academic English register for journal manuscripts while removing conversational tone and AI cliches.',
    summary:
      'Elevates sentences to crisp scholarly prose, eliminates buzzword fluff, and calibrates scientific hedging carefully.',
    tldrAnswer:
      'Academic English Register Polisher audits scholarly drafts to strip conversational phrasing and common AI cliches, calibrate epistemic hedging, and offer concise academic rewrites without altering empirical meaning.',
    primaryTag: 'Academic English',
    tags: ['Proofread', 'Manuscript', 'De-AI Tone', 'Q1'],
    formatLabel: '.ZIP Pack + SKILL.md',
    languageLabel: 'English (Academic)',
    adviceStudent:
      'Avoid asking AI to "sound fancy"; this skill enforces concise active subjects and calibrated hedging.',
    benefitNote: 'Unlock the downloadable .zip package with 10 VNE Points.',
    useCases: [
      'Polish Abstract, Introduction, and Discussion sections.',
      'Replace informal idioms with formal scholarly phrasing.',
      'Calibrate hedging (suggests, indicates instead of proves).',
    ],
    pros: ['Explains why each edit improves academic precision.'],
    limits: ['Focuses on language and register, not empirical design.'],
    steps: [
      'Unlock and download academic-english-check.zip.',
      'Paste one manuscript section.',
      'Compare the suggested rewrites and accept the sharpest fit.',
    ],
    faqs: [
      {
        q: 'Will rewriting alter my statistical claims?',
        a: 'No. The skill enforces strict preservation of all variables, statistical coefficients, and causal boundaries.',
      },
    ],
  },
  'phan-bien-de-tai-nckh': {
    title: 'Institutional Research Project Reviewer (5 Chapters)',
    shortDesc:
      'Generates page-by-page error tables (location, flaw, root cause, fix) plus a Python structure-scanning script.',
    summary:
      'Downloadable .zip bundle with a Python structure scanner tailored for faculty and student teams preparing 5-chapter institutional research reports.',
    tldrAnswer:
      'Institutional Research Project Reviewer (bundled with Python script quet_cau_truc.py) audits 5-chapter research reports, outputting a page-by-page revision table and probable defense committee questions.',
    primaryTag: 'Research Review',
    tags: ['Acceptance Review', 'Error Table', '5 Chapters', 'Python Script'],
    formatLabel: '.ZIP Pack + Python Script',
    languageLabel: 'Bilingual',
    adviceStudent: 'Ideal for preparing final defense responses and proofreading committee reports.',
    benefitNote: 'Unlock the .zip + Python script with 10 VNE Points.',
    useCases: [
      'Create structured page-by-page error tracking tables.',
      'Run the Python script to verify heading hierarchy and citation density.',
      'Anticipate 5-7 review committee questions.',
    ],
    pros: ['Clean tabular audit format easy to assign across co-authors.'],
    limits: ['Works best with clearly numbered headings or paginated drafts.'],
    steps: [
      'Unlock and download phan-bien-de-tai-nckh.zip.',
      'Upload the research report draft.',
      'Resolve flagged items sequentially.',
    ],
    faqs: [
      {
        q: 'What does the included Python script do?',
        a: 'It scans heading numbering consistency and citation distribution across chapters before the AI performs deep qualitative review.',
      },
    ],
    samplePrompt:
      'Critique the attached 5-chapter institutional research report. Output a structured revision table with: Location | Specific Issue | Root Cause | Fix + 5 probable acceptance committee questions.',
  },
  'doi-chieu-tai-lieu-paper': {
    title: 'Paper-to-Proposal Matrix Cross-Checker',
    shortDesc:
      'Summarizes PDF papers rapidly and maps what constructs, scales, or contradictions apply to your own study.',
    summary:
      'Cuts literature screening time by 70% via structured side-by-side comparison against your research proposal.',
    tldrAnswer:
      'Paper-to-Proposal Matrix Cross-Checker reads scientific PDFs and maps them directly against your study proposal, separating transferable constructs/scales from non-transferable gaps and conflicting findings.',
    primaryTag: 'Literature Review',
    tags: ['Paper Summary', 'PDF Paper', 'Literature Matrix'],
    formatLabel: '.ZIP Pack + SKILL.md',
    languageLabel: 'English & Bilingual',
    adviceStudent:
      'Always include a 1-paragraph summary of your proposal alongside the PDF so AI extracts what actually transfers.',
    benefitNote: 'Unlock the downloadable .zip package with 10 VNE Points.',
    useCases: [
      'Summarize setting, sample, methods, and key findings.',
      'Identify transferable constructs/scales vs non-transferable gaps.',
      'Highlight hypothesis contradictions for discussion framing.',
    ],
    pros: ['Prevents aimless reading without mapping takeaways to your model.'],
    limits: ['Analyzes strictly within the supplied paper content.'],
    steps: [
      'Unlock and download doi-chieu-tai-lieu-paper.zip.',
      'Paste your short proposal abstract alongside the target PDF.',
      'Log the structured comparison into your synthesis matrix.',
    ],
    faqs: [
      {
        q: 'When should I use this skill during my dissertation?',
        a: 'Use it while building your Literature Review matrix and selecting validated measurement scales for your methodology.',
      },
    ],
    samplePrompt:
      'Read the attached paper, summarize its context, theory, sample, methods, and findings, then compare against my proposal [DESCRIBE PROPOSAL] to specify: (1) What is transferable, (2) What is not, (3) Any conflicting findings.',
  },
  'find-citation-support': {
    title: 'Scholarly Source Finder for Claims',
    shortDesc:
      'Finds Q1 papers, systematic reviews, or World Bank/IMF/OECD reports to substantiate conceptual arguments.',
    summary:
      'Downloadable SKILL.md bundle transforming unsupported assertions into empirically grounded claims backed by credible literature.',
    tldrAnswer:
      'Scholarly Source Finder locates genuine Q1 journal articles, systematic reviews, and World Bank/IMF/OECD reports to substantiate unsupported assertions in proposals and academic manuscripts.',
    primaryTag: 'Find Citations',
    tags: ['Q1 Source', 'OECD/IMF', 'Literature Support'],
    formatLabel: '.ZIP Pack + SKILL.md',
    languageLabel: 'English & Bilingual',
    adviceStudent:
      'Always open and inspect suggested DOIs/URLs directly before citing them in your manuscript.',
    benefitNote: 'Unlock the downloadable .zip package with 10 VNE Points.',
    useCases: [
      'Source macro indicators from World Bank, IMF, and UNCTAD.',
      'Locate foundational papers supporting hypothesized relationships.',
    ],
    pros: ['Recommends exact scholarly search terms alongside verified leads.'],
    limits: ['Requires an agent equipped with live web search tools.'],
    steps: [
      'Unlock and download find-citation-support.zip.',
      'Flag unsupported claims in your draft.',
      'Inspect original DOIs and insert APA 7 citations.',
    ],
    faqs: [
      {
        q: 'How is this different from Citation Integrity Check?',
        a: 'Source Finder discovers new authoritative references for unsupported claims, while Integrity Check audits existing references in a draft.',
      },
    ],
    samplePrompt:
      'Find 3 genuine authoritative sources (Q1 journals, systematic reviews, or IMF/World Bank/OECD reports) with real DOIs/URLs supporting this claim: "[PASTE CLAIM]", and rewrite the sentence objectively.',
  },
  'create-word-academic-doc': {
    title: 'Academic Microsoft Word (.docx) Generator',
    shortDesc:
      'Formats structured .docx files with academic cover pages, APA borderless tables, callouts, and hanging indents.',
    summary:
      'Downloadable .zip bundle with Python build_docx.py script converting research drafts into submission-ready Microsoft Word documents.',
    tldrAnswer:
      'Academic Microsoft Word Generator (bundled with Python script build_docx.py and APA formatting guide) converts Markdown or text drafts into submission-ready .docx files featuring cover pages, APA horizontal-only tables, and hanging-indent references.',
    primaryTag: 'Word (.docx)',
    tags: ['DOCX', 'APA Table', 'Python Script', 'Report'],
    formatLabel: '.ZIP Pack + Python Script',
    languageLabel: 'English / Bilingual',
    adviceStudent:
      'Saves hours of manual Word formatting for APA tables and hanging-indent reference sections.',
    benefitNote: 'Unlock the .zip + build_docx.py script with 10 VNE Points.',
    useCases: [
      'Export dissertation proposals into clean .docx files.',
      'Format executive briefs with structured typography.',
    ],
    pros: ['Includes ready-to-run `build_docx.py` and academic formatting guide.'],
    limits: ['Requires an agent runtime capable of running Python (`python-docx`).'],
    steps: [
      'Unlock and download create-word-academic-doc.zip.',
      'Prepare Markdown or text draft.',
      'Invoke the skill to generate and inspect the .docx output.',
    ],
    faqs: [
      {
        q: 'Do generated tables follow APA 7 horizontal-only border rules?',
        a: 'Yes. The included build_docx.py script enforces clean horizontal header/footer borders without vertical gridlines.',
      },
    ],
    samplePrompt:
      'Convert the following report into a submission-ready Microsoft Word (.docx) document with an academic cover page, clean heading hierarchy, APA horizontal-only data tables, and hanging-indent references.',
  },

  // ============================================================================
  // 2. CURATED TOP-RATED OPEN-SOURCE SKILLS FROM GITHUB (18 EN TRANSLATIONS)
  // ============================================================================
  'k-dense-scientific-agent-skills': {
    title: 'Scientific Agent Skills (177+ Research Skills)',
    shortDesc:
      'Top-rated open-source scientific skills library (~58.9K Stars, MIT) with 177+ validated skills for literature review, statistics, and scientific writing.',
    summary:
      'Maintained by K-Dense AI, turning Claude Code, Cursor, Codex, and Antigravity into an end-to-end AI research assistant.',
    tldrAnswer:
      'Scientific Agent Skills (K-Dense-AI/scientific-agent-skills) is the #1 open-source scientific skills repository on GitHub (~58,900+ Stars, MIT license), offering 177+ validated SKILL.md workflows for literature synthesis, statistical analysis, and scientific manuscript drafting.',
    primaryTag: '58.9K Stars',
    tags: ['Scientific Research', 'Literature Review', 'MIT', 'Open Source'],
    languageLabel: 'English (Academic)',
    adviceStudent:
      'Selectively install the literature-review, statistical-analysis, and LaTeX modules relevant to your field rather than loading all 177 skills at once.',
    benefitNote: 'Unlock the official GitHub repository link and CLI install command with 10 VNE Points.',
    useCases: [
      'Synthesize multi-source literature and build structured evidence matrices.',
      'Run statistical analysis and scientific data visualization in Python/R.',
      'Standardize manuscript drafting and peer-review preparation.',
    ],
    pros: [
      'Used by 250,000+ researchers worldwide with open Agent Skills portability.',
      'Modular directory structure with clear documentation.',
    ],
    limits: [
      'Includes life-science specific modules; Economics researchers should pick general stats and writing skills.',
    ],
    steps: [
      'Unlock with 10 VNE Points to access the official GitHub link and CLI command.',
      'Run `npx skills add K-Dense-AI/scientific-agent-skills` or clone the repository.',
      'Copy target skill folders into `.claude/skills/` or `.gemini/skills/`.',
      'Invoke directly during data analysis or manuscript drafting.',
    ],
    faqs: [
      {
        q: 'Is K-Dense Scientific Agent Skills free for academic research?',
        a: 'Yes. It is released under the permissive MIT license on GitHub for both academic and commercial use.',
      },
      {
        q: 'Which AI agents support this repository?',
        a: 'It works natively with Claude Code, Cursor, Antigravity, OpenAI Codex, and Gemini CLI.',
      },
    ],
  },
  'orchestra-ai-research-skills': {
    title: 'AI Research Skills (Orchestra Research)',
    shortDesc:
      'Comprehensive open-source library (~14.9K Stars, MIT) of AI research and engineering skills for systematic experiments and reporting.',
    summary:
      'Maintained by Orchestra Research to equip Claude Code, Codex, and Gemini agents with rigorous experimental workflows.',
    tldrAnswer:
      'AI Research Skills by Orchestra Research (~14,900+ GitHub Stars, MIT license) provides structured SKILL.md workflows for designing reproducible experiments, benchmarking models, and writing technical research reports.',
    primaryTag: '14.9K Stars',
    tags: ['AI Research', 'Experiment Design', 'MIT', 'Open Source'],
    languageLabel: 'English (Technical)',
    adviceStudent:
      'Ideal for students and PhD candidates applying machine learning and econometrics to financial datasets.',
    benefitNote: 'Unlock the official GitHub link and CLI install command with 10 VNE Points.',
    useCases: [
      'Design reproducible benchmarks for economic and financial forecasting models.',
      'Standardize training, evaluation, and ablation logging.',
    ],
    pros: ['Clean modular architecture maintained actively for modern AI research stacks.'],
    limits: ['Oriented toward technical Python experimentation and modeling.'],
    steps: [
      'Unlock with 10 VNE Points to view the official GitHub source.',
      'Install via CLI or copy required SKILL.md modules.',
      'Invoke when designing experiments or drafting Methodology sections.',
    ],
    faqs: [
      {
        q: 'Who is Orchestra AI Research Skills built for?',
        a: 'Researchers, PhD students, and data scientists working on AI, ML, NLP, and quantitative finance.',
      },
    ],
  },
  'research-paper-writing-skills': {
    title: 'Research Paper Writing Skills (Prof. Peng Sida)',
    shortDesc:
      'Curated academic paper writing skill pack (~8.6K Stars) adapted from Prof. Peng Sida notes for Codex, Claude Code, and Gemini.',
    summary:
      'Guides agents to write crisp Introductions, persuasive contributions, structured experiments, and clear reviewer rebuttals.',
    tldrAnswer:
      'Research Paper Writing Skills (Master-cai/Research-Paper-Writing-Skills, ~8,600+ Stars) distills Prof. Peng Sida academic writing notes into actionable SKILL.md rules for Claude Code, Codex, and Gemini.',
    primaryTag: '8.6K Stars',
    tags: ['Paper Writing', 'Academic Style', 'LaTeX', 'Rebuttal'],
    languageLabel: 'English (Academic)',
    adviceStudent:
      'Study the 4-paragraph Introduction storytelling rule before drafting your English manuscript.',
    benefitNote: 'Unlock the official GitHub repository link with 10 VNE Points.',
    useCases: [
      'Structure compelling Abstracts and Introductions from the first paragraph.',
      'Present empirical tables and discussion points clearly.',
    ],
    pros: ['Concise, practical rules focused directly on manuscript acceptance.'],
    limits: ['Original examples lean toward CS/AI; adapt narrative structure for Business/Economics.'],
    steps: [
      'Unlock to reveal the GitHub source link and install command.',
      'Load the SKILL.md writing rules into your agent.',
      'Provide core findings to scaffold each paper section.',
    ],
    faqs: [
      {
        q: 'What core writing flaw does this skill solve?',
        a: 'It fixes unfocused Introductions and results sections that merely list numbers without explaining mechanisms.',
      },
    ],
  },
  'economics-research-claude-skills': {
    title: 'Economics & Finance Research Skills (Prof. Adrien Matray)',
    shortDesc:
      'Purpose-built skills for empirical economists: Stata code auditing (/audit-code), referee simulation, and LaTeX citation verification.',
    summary:
      'Created by academic economist Adrien Matray for empirical economics and corporate finance workflows on Stata, LaTeX, and Overleaf.',
    tldrAnswer:
      'Economics & Finance Research Skills (amatray/claude-skills-public) by economist Adrien Matray delivers specialized commands for empirical economics: auditing Stata .do files, simulating journal referees, verifying LaTeX citations, and syncing Overleaf.',
    primaryTag: 'Economics & Stata',
    tags: ['Economics', 'Stata', 'LaTeX', 'Referee'],
    languageLabel: 'English (Economics)',
    adviceStudent:
      'If your empirical research relies on Stata and LaTeX/Overleaf, this is one of the closest domain-matched skill packs available.',
    benefitNote: 'Unlock the official GitHub repository link with 10 VNE Points.',
    useCases: [
      'Audit Stata `.do` scripts for macro bugs, hardcoded paths, and unused variables.',
      'Simulate Editor + 2 Referees reviewing empirical identification.',
      'Cross-verify claim-citation pairs in `.tex` manuscripts.',
    ],
    pros: ['Authored by an active empirical economist matching top economics journal norms.'],
    limits: ['Assumes familiarity with Stata and LaTeX workflows.'],
    steps: [
      'Unlock to access Adrien Matray official GitHub repository.',
      'Clone the repo and place skills in `~/.claude/skills/`.',
      'Run `/audit-code` or `/simulate-referee` inside your project.',
    ],
    faqs: [
      {
        q: 'Can this skill audit Stata .do files?',
        a: 'Yes. The `/audit-code` command systematically inspects Stata scripts for macro definitions, path consistency, and dead variables.',
      },
    ],
  },
  'anthropic-docx-coauthoring': {
    title: 'Anthropic Official DOCX & Doc Co-Authoring',
    shortDesc:
      'Official Anthropic skills (~202K Stars) for creating/editing Word (.docx) files and structured document co-authoring.',
    summary:
      'Combines Anthropic flagship `docx` and `doc-coauthoring` skills for students, faculty, and analysts.',
    tldrAnswer:
      'Anthropic Official DOCX & Doc Co-Authoring from anthropics/skills (~202,300+ GitHub Stars) is the reference standard built by Anthropic for generating formatted Word (.docx) files and co-authoring structured proposals and reports.',
    primaryTag: '202K Stars',
    tags: ['Anthropic', 'DOCX', 'Co-Authoring', 'Official'],
    languageLabel: 'English / Multilingual',
    adviceStudent:
      'Use the Doc Co-Authoring workflow to turn scattered notes into a rigorous proposal before exporting to Word.',
    benefitNote: 'Unlock the official Anthropic GitHub link with 10 VNE Points.',
    useCases: [
      'Create, edit, and format complex `.docx` tables and layouts.',
      'Follow a 3-stage co-authoring workflow for proposals and technical specs.',
    ],
    pros: ['The #1 reference standard for the global Agent Skills ecosystem.'],
    limits: ['Requires Node.js or Python runtime for programmatic `.docx` generation.'],
    steps: [
      'Unlock with 10 VNE Points to access `anthropics/skills`.',
      'Install `docx` and `doc-coauthoring` skills.',
      'Invoke when drafting or exporting `.docx` deliverables.',
    ],
    faqs: [
      {
        q: 'Why does anthropics/skills have over 200,000 stars?',
        a: 'It is Anthropic official reference repository establishing the SKILL.md standard with battle-tested office document workflows.',
      },
    ],
  },
  'anthropic-pptx-pdf-academic': {
    title: 'Anthropic Official Slides (PPTX) & PDF Toolkit',
    shortDesc:
      'Official Anthropic skills (~202K Stars) to extract tables from academic PDFs and generate clean PowerPoint (.pptx) defense decks.',
    summary:
      'Covers two essential academic workflows: parsing complex multi-column PDFs and building clean presentation slides.',
    tldrAnswer:
      'Anthropic Official PPTX & PDF Toolkit (from anthropics/skills, ~202,300+ Stars) equips AI agents to parse multi-column PDF tables accurately and generate well-proportioned PowerPoint (.pptx) decks for thesis defenses and lectures.',
    primaryTag: 'PPTX & PDF',
    tags: ['Anthropic', 'PowerPoint', 'PDF', 'Presentation'],
    languageLabel: 'English / Multilingual',
    adviceStudent:
      'Use `pptx` to distill your thesis into a crisp 12-15 slide defense deck with clear visual hierarchy.',
    benefitNote: 'Unlock the official Anthropic GitHub link with 10 VNE Points.',
    useCases: [
      'Generate thesis defense, lecture, and executive PowerPoint decks.',
      'Extract structured tables from annual reports and PDF papers.',
    ],
    pros: ['Prevents overlapping text boxes and cluttered slide layouts.'],
    limits: ['Requires Python/Node tools in the agent environment to render `.pptx` and parse PDFs.'],
    steps: [
      'Unlock with 10 VNE Points to view `anthropics/skills`.',
      'Install `pptx` and `pdf` skill folders.',
      'Provide source text or PDFs and request a 12-slide presentation.',
    ],
    faqs: [
      {
        q: 'Does the PDF skill handle multi-column academic papers?',
        a: 'Yes. It specifies layout-aware extraction workflows to preserve column reading order and table structure.',
      },
    ],
  },
  'anthropic-financial-services': {
    title: 'Anthropic Financial Services Suite (DCF, Comps, Equity)',
    shortDesc:
      'Official Anthropic finance suite (~41.5K Stars, Apache-2.0) for 3-Statement Models, DCF valuation, Comps, and Equity Research.',
    summary:
      'Institutional-grade corporate finance and equity research workflows open-sourced directly by Anthropic.',
    tldrAnswer:
      'Anthropic Financial Services (anthropics/financial-services, ~41,500+ GitHub Stars, Apache-2.0) is an official finance skill suite featuring /dcf, /comps, and /earnings commands for 3-statement modeling, valuation, and equity research.',
    primaryTag: '41.5K Stars',
    tags: ['DCF', 'Comps', 'Equity Research', 'Anthropic'],
    languageLabel: 'English (Finance)',
    adviceStudent:
      'Finance and Banking students can study these DCF and Comps templates for corporate valuation capstones.',
    benefitNote: 'Unlock the official Apache-2.0 GitHub repository link with 10 VNE Points.',
    useCases: [
      'Build integrated 3-Statement financial models.',
      'Run Discounted Cash Flow (`/dcf`) and Comparable Company (`/comps`) valuations.',
      'Draft earnings updates (`/earnings`) and equity research memos.',
    ],
    pros: ['Open-sourced under Apache-2.0 by Anthropic following institutional finance standards.'],
    limits: ['Requires clean financial inputs; educational modeling only, not investment advice.'],
    steps: [
      'Unlock with 10 VNE Points to access `anthropics/financial-services`.',
      'Install the `financial-analysis` plugin in Claude Code or Antigravity.',
      'Run `/dcf` or `/comps` on target corporate statements.',
    ],
    faqs: [
      {
        q: 'Can this suite model companies outside the US?',
        a: 'Yes. DCF, WACC, and EV/EBITDA Comps frameworks are universal—simply supply local-currency financial statements.',
      },
    ],
  },
  'anthropic-xlsx-financial-modeler': {
    title: 'Anthropic Official Spreadsheet & XLSX Modeler',
    shortDesc:
      'Official Anthropic Excel skill (~202K Stars) enforcing dynamic formulas (=SUM, =NPV, =IRR), zero #REF! errors, and clean formatting.',
    summary:
      'Teaches AI agents to build auditable Excel/CSV financial models without hardcoding calculated values.',
    tldrAnswer:
      'Anthropic Official XLSX Skill (from anthropics/skills, ~202,300+ Stars) enforces dynamic Excel formula generation, automated formula error auditing, and executive table formatting across `.xlsx` and `.csv` workbooks.',
    primaryTag: 'Excel & XLSX',
    tags: ['Excel', 'XLSX', 'NPV/IRR', 'Data Cleaning'],
    languageLabel: 'English / Bilingual',
    adviceStudent:
      'Always instruct agents to run a final formula-error check (`#REF!`, `#DIV/0!`, `#VALUE!`) before saving.',
    benefitNote: 'Unlock the official GitHub link with 10 VNE Points.',
    useCases: [
      'Clean raw survey or accounting `.csv`/`.xlsx` exports.',
      'Build 5-year project cash-flow models computing NPV, IRR, and sensitivity.',
    ],
    pros: ['Preserves full spreadsheet auditability using 100% live Excel formulas.'],
    limits: ['Requires Python (`openpyxl`/`pandas`) or LibreOffice for formula recalculation.'],
    steps: [
      'Unlock with 10 VNE Points to access `skills/xlsx` on GitHub.',
      'Add `SKILL.md` to your data workspace.',
      'Generate and audit your `.xlsx` workbook.',
    ],
    faqs: [
      {
        q: 'What common AI spreadsheet mistake does this skill prevent?',
        a: 'It stops agents from hardcoding calculated numbers into cells instead of writing live `=SUM()` and `=NPV()` formulas.',
      },
    ],
  },
  'business-cfo-commercial-skills': {
    title: 'Business, CFO & Commercial Advisory Skills',
    shortDesc:
      'Library of 410+ Agent Skills (~30.6K Stars, MIT) covering CFO finance, business operations, commercial strategy, and compliance.',
    summary:
      'Extensive open-source collection by Alireza Rezvani for corporate strategy, financial KPIs, and executive decision support.',
    tldrAnswer:
      'Business, CFO & Commercial Advisory Skills (alirezarezvani/claude-skills, ~30,600+ GitHub Stars, MIT license) packages 410+ skills and 120+ specialist personas spanning CFO advisory, commercial operations, product strategy, and compliance.',
    primaryTag: '30.6K Stars',
    tags: ['CFO', 'Business Ops', 'Strategy', 'MIT'],
    languageLabel: 'English',
    adviceStudent:
      'Great for MBA and Business students role-playing CFO or COO decisions in case studies.',
    benefitNote: 'Unlock the official GitHub link and CLI command with 10 VNE Points.',
    useCases: [
      'Evaluate SaaS and corporate unit economics from a CFO perspective.',
      'Structure commercial KPIs, operational playbooks, and risk checklists.',
    ],
    pros: ['Broad cross-functional coverage under a permissive MIT license.'],
    limits: ['Large catalog (410+ skills)—select only the 3-5 modules your project needs.'],
    steps: [
      'Unlock with 10 VNE Points to view the repo link and install command.',
      'Browse the Finance / C-Level Advisory folders.',
      'Load selected `SKILL.md` files into your agent.',
    ],
    faqs: [
      {
        q: 'Does this repository work with Gemini CLI and Cursor?',
        a: 'Yes. It is formatted for cross-tool compatibility across Claude Code, Cursor, Gemini CLI, Codex, and Antigravity.',
      },
    ],
  },
  'trailofbits-web3-security': {
    title: 'Trail of Bits Security & Smart Contract Audit',
    shortDesc:
      '85+ production-tested security skills (~8.5K Stars) from premier cybersecurity firm Trail of Bits for smart contract auditing.',
    summary:
      'Trains AI agents in threat modeling, vulnerability research, static analysis, and secure smart contract review.',
    tldrAnswer:
      'Trail of Bits Skills (trailofbits/skills, ~8,500+ GitHub Stars, CC-BY-SA-4.0) delivers 85+ security research and smart contract audit workflows authored by Trail of Bits to catch reentrancy, access-control, and cryptographic flaws.',
    primaryTag: 'Trail of Bits',
    tags: ['Security Audit', 'Smart Contract', 'Threat Model', 'Web3'],
    languageLabel: 'English (Security)',
    adviceStudent:
      'Web3 learners should run these security checklists on Testnet contracts to build defensive engineering habits.',
    benefitNote: 'Unlock the official Trail of Bits GitHub link with 10 VNE Points.',
    useCases: [
      'Build threat models and check Reentrancy, Access Control, and integer casting.',
      'Integrate static analysis (Slither) and property-based security tests.',
    ],
    pros: ['Authored by one of the world’s most respected Web3 security firms.'],
    limits: ['Does not replace formal third-party audits for Mainnet production funds.'],
    steps: [
      'Unlock with 10 VNE Points to access `trailofbits/skills`.',
      'Install via plugin/CLI or copy audit skills into your repo.',
      'Run security reviews on Testnet smart contracts.',
    ],
    faqs: [
      {
        q: 'Who is Trail of Bits?',
        a: 'Trail of Bits is an industry-leading cybersecurity and blockchain audit firm trusted by major protocols and infrastructure teams.',
      },
    ],
  },
  'cardano-foundation-dev-skills': {
    title: 'Cardano Foundation & MeshJS Dev Skills (Aiken / CIP-1694)',
    shortDesc:
      'Official Cardano Foundation & MeshJS skills for Aiken / Plutus V3 validators, eUTxO transactions, and CIP-1694 governance.',
    summary:
      'Prevents AI agents from hallucinating outdated Cardano syntax by injecting official Cardano Foundation and Mesh SDK guidelines.',
    tldrAnswer:
      'Cardano Foundation Dev Skills (cardano-foundation/cardano-dev-skills, Apache-2.0) paired with MeshJS/skills equips AI agents with up-to-date eUTxO architecture, Aiken / Plutus V3 validator patterns, CIP-30 wallet hooks, and CIP-1694 governance specs.',
    primaryTag: 'Cardano Official',
    tags: ['Cardano', 'Aiken', 'eUTxO', 'MeshJS', 'CIP-1694'],
    languageLabel: 'English',
    adviceStudent:
      'Pair with VNEconomics 219-term Cardano Glossary and Cardano Preprod Testnet Hub for hands-on practice.',
    benefitNote: 'Unlock both official Cardano Foundation & MeshJS GitHub links with 10 VNE Points.',
    useCases: [
      'Scaffold Aiken validators and MeshTxBuilder TypeScript off-chain code.',
      'Test eUTxO minting policies and CIP-30 signing on Preprod Testnet.',
    ],
    pros: ['Official Cardano Foundation maintenance covering Conway era and Plutus V3.'],
    limits: ['Always test on Preprod/Preview Testnets—never use Mainnet wallets for learning.'],
    steps: [
      'Unlock with 10 VNE Points to view the official Cardano Foundation & MeshJS links.',
      'Install via `npx skills add MeshJS/skills` or clone `cardano-dev-skills`.',
      'Build and test Aiken contracts safely on Preprod Testnet.',
    ],
    faqs: [
      {
        q: 'Why does Cardano development need dedicated Agent Skills?',
        a: 'Rapid Conway-era upgrades (Plutus V3, CIP-1694) and Aiken/MeshJS API changes cause generic LLMs to output deprecated syntax without grounded skills.',
      },
    ],
  },
  'openzeppelin-pashov-solidity-audit': {
    title: 'OpenZeppelin & Pashov Solidity Security Suite',
    shortDesc:
      'Combines official OpenZeppelin contract skills with Pashov Audit Group (~1.3K Stars) Solidity auditing workflows.',
    summary:
      'Pairs secure ERC-20/ERC-721 architecture guidelines from OpenZeppelin with parallelized vulnerability auditing from Pashov.',
    tldrAnswer:
      'OpenZeppelin & Pashov Solidity Security Suite unites OpenZeppelin/openzeppelin-skills and pashov/skills to guide secure ERC-7201 proxy storage, AccessControl design, and automated Solidity vulnerability scanning.',
    primaryTag: 'OpenZeppelin',
    tags: ['Solidity', 'ERC-721', 'Pashov', 'Smart Contract'],
    languageLabel: 'English (Solidity)',
    adviceStudent:
      'Essential when building ERC-721 credential NFTs or practicing contract security on Sepolia Testnet.',
    benefitNote: 'Unlock both official GitHub repository links with 10 VNE Points.',
    useCases: [
      'Implement secure ERC-20/ERC-721 contracts using OpenZeppelin standards.',
      'Audit proxy upgrades, signature nonces, and access controls.',
    ],
    pros: ['Combines builder best practices (OpenZeppelin) with auditor rigor (Pashov).'],
    limits: ['Intended for learning, Testnet verification, and pre-audit hardening.'],
    steps: [
      'Unlock with 10 VNE Points to access OpenZeppelin & Pashov repositories.',
      'Install via `npx skills add OpenZeppelin/openzeppelin-skills`.',
      'Audit Solidity contracts in your IDE.',
    ],
    faqs: [
      {
        q: 'Which standards does OpenZeppelin Skills cover?',
        a: 'It covers ERC-20, ERC-721, AccessControl, ERC-7201 namespaced proxy storage, and safe initializer patterns.',
      },
    ],
  },
  'coreyhaines-marketing-skills': {
    title: 'Marketing & Growth Engineering Skills (CRO, Copy, Funnel)',
    shortDesc:
      'GitHub largest Marketing Agent Skills pack (~63.4K Stars, MIT) covering CRO, copywriting, pricing psychology, and growth funnels.',
    summary:
      'Built by Corey Haines to turn AI agents into disciplined growth marketers instead of generic copywriters.',
    tldrAnswer:
      'Marketing Skills (coreyhaines31/marketingskills, ~63,400+ GitHub Stars, MIT license) is the #1 open-source marketing skill collection on GitHub, providing battle-tested playbooks for CRO, copywriting, email sequences, pricing, and funnel analytics.',
    primaryTag: '63.4K Stars',
    tags: ['Digital Marketing', 'CRO', 'Copywriting', 'MIT'],
    languageLabel: 'English',
    adviceStudent:
      'Digital Marketing students can apply these CRO and copywriting playbooks directly to capstone campaign plans.',
    benefitNote: 'Unlock the official GitHub link and CLI command with 10 VNE Points.',
    useCases: [
      'Audit landing pages using Conversion Rate Optimization (CRO) frameworks.',
      'Write high-converting copy and lifecycle email sequences.',
      'Design pricing tiers and go-to-market launch funnels.',
    ],
    pros: ['Grounded in proven SaaS and e-commerce growth frameworks.'],
    limits: ['Adapt idioms and benchmarks to your local market audience.'],
    steps: [
      'Unlock with 10 VNE Points to access `coreyhaines31/marketingskills`.',
      'Install via `npx skills add coreyhaines31/marketingskills`.',
      'Invoke Copywriting, CRO, or Launch Strategy modules.',
    ],
    faqs: [
      {
        q: 'Can non-developers use coreyhaines31/marketingskills?',
        a: 'Yes. You can copy any `SKILL.md` file directly into Claude Projects, Gemini Gems, or Custom GPT instructions.',
      },
    ],
  },
  'claude-universal-seo-geo-aeo': {
    title: 'Universal SEO + GEO/AEO Audit Suite (26 Sub-Skills)',
    shortDesc:
      'Comprehensive SEO skill suite (~33.3K Stars, MIT) with 26 sub-skills covering Technical SEO, E-E-A-T, JSON-LD Schema, and llms.txt.',
    summary:
      'Maintained by AgriciDaniel to audit websites across both traditional Google Search and modern AI Answer Engines.',
    tldrAnswer:
      'Universal SEO Audit Suite (AgriciDaniel/claude-seo, ~33,300+ GitHub Stars, MIT license) orchestrates 26 sub-skills and 19 sub-agents to audit Technical SEO, E-E-A-T signals, JSON-LD schema markup, llms.txt, and AI agent readiness.',
    primaryTag: '33.3K Stars',
    tags: ['SEO', 'GEO', 'AEO', 'Schema JSON-LD', 'llms.txt'],
    languageLabel: 'English',
    adviceStudent:
      'Run this audit on news portals, e-commerce sites, or startup landing pages before submitting to Google Search Console.',
    benefitNote: 'Unlock the official GitHub repository link with 10 VNE Points.',
    useCases: [
      'Audit Technical SEO, internal linking, and E-E-A-T authority signals.',
      'Generate and validate JSON-LD (`Article`, `FAQPage`, `SoftwareApplication`).',
      'Verify `llms.txt` and AI search crawler readiness.',
    ],
    pros: ['Unifies SEO, AEO, and GEO audits under one modular architecture.'],
    limits: ['Live traffic and backlink metrics require optional third-party API keys.'],
    steps: [
      'Unlock with 10 VNE Points to access `AgriciDaniel/claude-seo`.',
      'Install into Claude Code or Antigravity.',
      'Run full-site SEO/GEO/AEO audits on target URLs.',
    ],
    faqs: [
      {
        q: 'How do GEO and AEO differ from traditional SEO?',
        a: 'SEO ranks links on search pages; AEO targets direct answer boxes and FAQ/HowTo schema; GEO optimizes entity authority and factual density for citations in ChatGPT, Perplexity, and AI Overviews.',
      },
    ],
  },
  'geo-seo-ai-search-optimizer': {
    title: 'GEO-First AI Search Optimization (ChatGPT & Perplexity)',
    shortDesc:
      'GEO-focused skill (~12K Stars, MIT) scoring AI Citability, auditing AI crawlers (GPTBot, PerplexityBot), and boosting AI search visibility.',
    summary:
      'Focused 100% on helping websites earn citations and brand mentions inside generative answer engines.',
    tldrAnswer:
      'GEO-First AI Search Optimization (zubair-trabzada/geo-seo-claude, ~12,000+ GitHub Stars, MIT license) evaluates Citability Scores, AI bot crawler permissions, and entity clarity to maximize citations in ChatGPT Search, Perplexity, and Google AI Overviews.',
    primaryTag: '12K Stars • GEO',
    tags: ['GEO', 'AI Search', 'Citability', 'Perplexity'],
    languageLabel: 'English',
    adviceStudent:
      'Pair with Pillar articles to ensure opening summaries are concise and fact-dense enough for AI extraction.',
    benefitNote: 'Unlock the official GitHub repository link with 10 VNE Points.',
    useCases: [
      'Score article Citability and factual density.',
      'Check `robots.txt` for GPTBot, ClaudeBot, and PerplexityBot access.',
    ],
    pros: ['Targets generative answer engine citation mechanics directly.'],
    limits: ['Works best when paired with original data and authoritative research.'],
    steps: [
      'Unlock with 10 VNE Points to access `zubair-trabzada/geo-seo-claude`.',
      'Clone the repository and run the setup script.',
      'Audit target domains or pillar articles.',
    ],
    faqs: [
      {
        q: 'Which AI crawlers should be allowed in robots.txt for GEO?',
        a: 'Key crawlers include Google-Extended, GPTBot, OAI-SearchBot, ChatGPT-User, PerplexityBot, and ClaudeBot.',
      },
    ],
  },
  'obra-superpowers-workflow': {
    title: 'Superpowers Agentic Coding Methodology (TDD + Plan)',
    shortDesc:
      'World #1 coding agent methodology (~329.9K Stars, 1M+ installs, MIT): enforces Brainstorm, Spec, TDD, and self-review before shipping.',
    summary:
      'Created by Jesse Vincent (obra) to stop AI coding agents from rushing into broken edits without planning or tests.',
    tldrAnswer:
      'Superpowers (obra/superpowers, ~329,900+ GitHub Stars, MIT license) is the most popular agentic software engineering framework on GitHub, forcing agents to brainstorm, write specs, practice Test-Driven Development (TDD), and review diffs before finishing.',
    primaryTag: '329K Stars #1',
    tags: ['Vibe Coding', 'TDD', 'Architecture', 'MIT'],
    languageLabel: 'English',
    adviceStudent:
      'Essential for Vibe Coding real production apps rather than one-off throwaway prototypes.',
    benefitNote: 'Unlock the official GitHub link and install command with 10 VNE Points.',
    useCases: [
      'Build complex features via Brainstorm -> Spec -> TDD -> Code Review.',
      'Coordinate subagents cleanly across modules without regressions.',
    ],
    pros: ['329K+ stars and over 1 million installs; drastically cuts Vibe Coding bugs.'],
    limits: ['Deliberate workflow adds extra steps for trivial one-line edits.'],
    steps: [
      'Unlock with 10 VNE Points to view `obra/superpowers`.',
      'Install via plugin marketplace or `npx skills add obra/superpowers`.',
      'Start every new feature with brainstorming and spec planning.',
    ],
    faqs: [
      {
        q: 'Why should Vibe Coding beginners use Superpowers?',
        a: 'Default AI agents rush into editing without tests. Superpowers enforces structured planning and TDD verification from the start.',
      },
    ],
  },
  'ui-ux-pro-max-design': {
    title: 'UI/UX Pro Max Design Intelligence',
    shortDesc:
      'Design intelligence skill (~155.9K Stars, MIT) for crisp typography, color tokens, and layouts free of generic AI template patterns.',
    summary:
      'Elevates React, Tailwind, and web interfaces generated by AI agents to agency-grade visual hierarchy and responsiveness.',
    tldrAnswer:
      'UI/UX Pro Max (nextlevelbuilder/ui-ux-pro-max-skill, ~155,900+ GitHub Stars, MIT license) provides curated typography rules, color systems, and layout intelligence across industries to eliminate generic AI-looking UI.',
    primaryTag: '155.9K Stars',
    tags: ['UI/UX', 'Tailwind', 'Design System', 'MIT'],
    languageLabel: 'English',
    adviceStudent:
      'Combine with VNEconomics Vibe-Coded Websites projects to ship commercial-grade web interfaces.',
    benefitNote: 'Unlock the official GitHub link and CLI command with 10 VNE Points.',
    useCases: [
      'Design SaaS dashboards, financial data hubs, and marketplaces.',
      'Enforce light/dark mode contrast and responsive mobile grids.',
    ],
    pros: ['Industry-tailored design systems and clean visual hierarchy rules.'],
    limits: ['Always inspect rendered breakpoints in a live browser.'],
    steps: [
      'Unlock with 10 VNE Points to access `nextlevelbuilder/ui-ux-pro-max-skill`.',
      'Install into your coding agent.',
      'Specify your domain and apply design tokens before coding.',
    ],
    faqs: [
      {
        q: 'Which frontend stacks work best with UI/UX Pro Max?',
        a: 'It is optimized for Tailwind CSS, React, Next.js, and modern HTML/CSS.',
      },
    ],
  },
  'vercel-gemini-cloudflare-skills': {
    title: 'Official Cloud & AI SDK Pack (Vercel + Gemini + Cloudflare)',
    shortDesc:
      'Three official vendor skill packs from Vercel (~35K Stars), Google Gemini (~4.9K Stars), and Cloudflare (~3.5K Stars).',
    summary:
      'Keeps AI agents grounded in current Next.js/React patterns, official Google Gemini SDKs, and Cloudflare Workers/Wrangler configs.',
    tldrAnswer:
      'Official Cloud & AI SDK Pack curates three vendor-maintained repositories—Vercel Labs (vercel-labs/agent-skills, ~35,100+ Stars), Google Gemini (google-gemini/gemini-skills, ~4,900+ Stars), and Cloudflare (cloudflare/skills, ~3,500+ Stars)—for accurate modern web and AI deployment.',
    primaryTag: 'Official Cloud Pack',
    tags: ['Vercel', 'Gemini API', 'Cloudflare', 'Next.js'],
    languageLabel: 'English',
    adviceStudent:
      'Prevents agents from hallucinating deprecated Gemini SDK methods or broken Cloudflare Wrangler configurations.',
    benefitNote: 'Unlock all three official vendor GitHub links with 10 VNE Points.',
    useCases: [
      'Optimize React/Next.js performance and Vercel deployments.',
      'Integrate current Google Gemini API (`@google/genai` / `google-genai`) patterns.',
      'Configure Cloudflare Workers, R2, D1, and edge caching.',
    ],
    pros: ['Maintained directly by Vercel, Google, and Cloudflare engineering teams.'],
    limits: ['Pick the repository matching your active deployment stack.'],
    steps: [
      'Unlock with 10 VNE Points to view all 3 official GitHub repositories.',
      'Install via `npx skills add <owner/repo>`.',
      'Build and deploy using current-SDK best practices.',
    ],
    faqs: [
      {
        q: 'Are Google Gemini and Cloudflare repository links included separately?',
        a: 'Yes. Along with `vercel-labs/agent-skills`, the unlocked resource section provides direct links to `google-gemini/gemini-skills` and `cloudflare/skills`.',
      },
    ],
  },
};

export function getLocalizedSkillCategories(lang: 'vi' | 'en') {
  if (lang === 'en') {
    return SKILL_CATEGORIES.map((c) => ({
      slug: c.slug,
      label: SKILL_CATEGORIES_EN[c.slug],
    }));
  }
  return SKILL_CATEGORIES;
}

export function getLocalizedSkills(lang: 'vi' | 'en'): AISkillItem[] {
  if (lang === 'vi') return AI_SKILLS_CATALOG;
  return AI_SKILLS_CATALOG.map((item) => ({
    ...item,
    categoryName: SKILL_CATEGORIES_EN[item.categorySlug],
    ...(AI_SKILLS_EN_MAP[item.slug] || {}),
  }));
}
