export type SkillCategorySlug =
  | 'all'
  | 'nckh-luan-an'
  | 'khoa-luan-giang-day'
  | 'kinh-te-tai-chinh'
  | 'blockchain-web3'
  | 'marketing-seo-geo'
  | 'vibecode-automation'
  | 'data-science-ai'
  | 'career-productivity'
  | 'powerpoint-slides';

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
  { slug: 'data-science-ai', label: 'Khoa học Dữ liệu, AI & Trực quan hóa' },
  { slug: 'career-productivity', label: 'Nghề nghiệp, Sáng tạo & Năng suất' },
  { slug: 'powerpoint-slides', label: 'Thiết kế PowerPoint & Slide' },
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
    categorySlug: 'powerpoint-slides',
    categoryName: 'Thiết kế PowerPoint & Slide',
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

  // ============================================================================
  // 3. BATCH 2: STUDENTS, TEACHERS, LECTURERS & RESEARCHERS (12 CURATED PACKS)
  // ============================================================================
  {
    slug: 'phd-proposal-review',
    title: 'Stress-Test Đề cương Luận án Tiến sĩ (Chuẩn Q1)',
    categorySlug: 'nckh-luan-an',
    categoryName: 'NCKH & Luận án Tiến sĩ (Q1)',
    costType: 'points',
    pointsCost: 10,
    difficulty: 'Nâng cao',
    shortDesc:
      'Đóng vai Giáo sư phản biện quốc tế thẩm định đề cương luận án tiến sĩ: Research Gap, Câu hỏi nghiên cứu, Mô hình & Phương pháp luận.',
    summary:
      'Gói SKILL.md độc quyền Make-in-VNE chuyên dùng để stress-test đề cương nghiên cứu sinh (Quản trị, Kinh tế, Marketing) trước hội đồng xét duyệt.',
    tldrAnswer:
      'Stress-Test Đề cương Luận án Tiến sĩ (phd-proposal-review.zip) là gói SKILL.md do VNEconomics biên soạn theo chuẩn tạp chí Scopus Q1, giúp nghiên cứu sinh và giảng viên kiểm tra độ khớp giữa khoảng trống tri thức, giả thuyết, mô hình khái niệm và tính khả thi dữ liệu trước ngày bảo vệ đề cương.',
    authorOrg: 'VNEconomics Research Lab',
    license: 'VNEconomics Academic',
    primaryTag: 'PhD Proposal',
    tags: ['PhD Proposal', 'Scopus Q1', 'Research Design', 'Make-in-VNE'],
    compatibleAgents: ['Antigravity', 'Claude Code', 'Gemini Skills', 'ChatGPT Projects'],
    formatLabel: 'Gói .ZIP + SKILL.md',
    languageLabel: 'Song ngữ Anh – Việt',
    isRecommended: true,
    isMakeInVNE: true,
    isAcademicEEAT: true,
    downloadUrl: '/skill-packs/phd-proposal-review.zip',
    adviceStudent:
      'Nghiên cứu sinh nên chạy skill này ít nhất 2 tuần trước buổi bảo vệ đề cương để kịp vá các lỗ hổng về biến điều tiết và phương pháp thu thập mẫu.',
    benefitNote: 'Mở khóa tải gói phd-proposal-review.zip bằng 10 VNE Points (0đ tiền thật).',
    useCases: [
      'Kiểm tra tính nhất quán giữa Research Gap, Research Questions và Conceptual Model.',
      'Phát hiện nguy cơ bị hội đồng hỏi khó về Endogeneity hoặc Common Method Bias.',
      'Đề xuất bảng câu hỏi phản biện giả định và hướng trả lời thuyết phục.',
    ],
    pros: [
      'Đóng gói thành file .zip chuẩn SKILL.md, chạy được trên cả Gemini Skills, ChatGPT Projects và Claude.',
    ],
    limits: [
      'Cần cung cấp đầy đủ khung lý thuyết và thiết kế mẫu dự kiến trong đề cương.',
    ],
    steps: [
      'Mở khóa bằng 10 VNE Points và tải gói phd-proposal-review.zip.',
      'Giải nén lấy file SKILL.md nạp vào Claude Skills, Gemini Skills hoặc ChatGPT Projects.',
      'Đính kèm file đề cương luận án và chạy lệnh thẩm định.',
    ],
    faqs: [
      {
        q: 'Skill này khác gì với Q1 Doctoral Dissertation?',
        a: 'PhD Proposal Review tập trung chuyên sâu vào giai đoạn Đề cương (Research Gap, tính khả thi, thiết kế mô hình & thang đo), còn Q1 Doctoral Dissertation hỗ trợ toàn bộ bản thảo luận án và phản hồi Reviewer tạp chí.',
      },
    ],
    samplePrompt:
      'Act as a senior doctoral committee chair in Business/Economics. Stress-test the attached PhD research proposal across coherence of Research Gap -> Research Questions -> Conceptual Model -> Methodology, and list the top 5 critical committee questions.',
  },
  {
    slug: 'imbad-academic-research-skills',
    title: 'Academic Research Pipeline (Research → Write → Review)',
    categorySlug: 'nckh-luan-an',
    categoryName: 'NCKH & Luận án Tiến sĩ (Q1)',
    costType: 'opensource',
    pointsCost: 10,
    difficulty: 'Nâng cao',
    shortDesc:
      'Kho kỹ năng nghiên cứu đạt ~59.1K Stars trên GitHub: lập kế hoạch Socratic (/ars-plan), giữ giọng văn tác giả và cổng kiểm soát chống bịa nguồn.',
    summary:
      'Quy trình khép kín 5 giai đoạn cho nhà nghiên cứu: Tìm hiểu (Research) → Viết (Write) → Phản biện (Review) → Sửa (Revise) → Hoàn thiện (Finalize).',
    tldrAnswer:
      'Academic Research Pipeline (Imbad0202/academic-research-skills, ~59.100+ GitHub Stars) là bộ quy trình nghiên cứu khoa học toàn diện cho AI Agent, nổi bật với lệnh đối thoại Socratic (/ars-plan), chuẩn hóa văn phong cá nhân và cơ chế chặn AI tự bịa tài liệu tham khảo.',
    authorOrg: 'Imbad0202 / Open Academic',
    sourceRepo: 'Imbad0202/academic-research-skills',
    sourceUrl: 'https://github.com/Imbad0202/academic-research-skills',
    githubStars: '59,100+',
    license: 'Open Source',
    installCommand: 'npx skills add Imbad0202/academic-research-skills',
    primaryTag: '59.1K Stars',
    tags: ['Academic Pipeline', 'Socratic Plan', 'Anti-Hallucination', 'PhD'],
    compatibleAgents: ['Claude Code', 'Antigravity', 'Cursor', 'Gemini CLI'],
    formatLabel: 'GitHub Repo (SKILL.md)',
    languageLabel: 'English (Academic)',
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: true,
    adviceStudent:
      'Dùng lệnh `/ars-plan` ở đầu mỗi bài báo mới để AI đặt câu hỏi gợi mở giúp bạn làm rõ luận điểm trước khi viết.',
    benefitNote: 'Mở khóa link GitHub chính thức (~59.1K Stars) và lệnh cài bằng 10 VNE Points.',
    useCases: [
      'Lập kế hoạch viết bài báo khoa học qua đối thoại Socratic.',
      'Kiểm soát tính xác thực của trích dẫn và giữ nguyên giọng văn học thuật của tác giả.',
    ],
    pros: [
      'Cơ chế blocking gate nghiêm ngặt giúp giảm thiểu tình trạng AI bịa số liệu và trích dẫn.',
    ],
    limits: [
      'Quy trình nhiều bước, phù hợp cho bài báo/luận án nghiêm túc hơn là bài tập ngắn.',
    ],
    steps: [
      'Mở khóa bằng 10 VNE Points để xem link GitHub `Imbad0202/academic-research-skills`.',
      'Cài đặt qua `npx skills add Imbad0202/academic-research-skills` hoặc copy `SKILL.md` vào Gemini/Claude.',
      'Bắt đầu bằng bước lập kế hoạch nghiên cứu trước khi sinh bản thảo.',
    ],
    faqs: [
      {
        q: 'Bộ Skill này có dùng được cho sinh viên viết khóa luận tốt nghiệp không?',
        a: 'Có. Sinh viên có thể dùng riêng phần lập dàn ý Socratic và kiểm tra tính nhất quán lập luận cho chương Tổng quan tài liệu.',
      },
    ],
    samplePrompt:
      'Use the Socratic research planning workflow to question my assumptions, clarify the core research gap, and outline a structured manuscript plan with strict citation verification gates.',
  },
  {
    slug: 'k-dense-scientific-writer',
    title: 'Scientific Writer & LaTeX Citation Pipeline (K-Dense AI)',
    categorySlug: 'nckh-luan-an',
    categoryName: 'NCKH & Luận án Tiến sĩ (Q1)',
    costType: 'opensource',
    pointsCost: 10,
    difficulty: 'Nâng cao',
    shortDesc:
      'Trình viết bài báo khoa học (~2.6K Stars, MIT) từ K-Dense AI kết hợp tra cứu tài liệu thực tế, xác minh trích dẫn và xuất LaTeX.',
    summary:
      'Công cụ viết học thuật chuyên sâu giúp giảng viên và nghiên cứu sinh soạn thảo bản thảo bài báo, báo cáo tổng hợp có trích dẫn kiểm chứng.',
    tldrAnswer:
      'Scientific Writer (K-Dense-AI/claude-scientific-writer, ~2.600+ GitHub Stars, MIT) là trợ lý viết bài báo khoa học kết nối tra cứu tài liệu thời gian thực, quản lý trích dẫn xác thực và xuất bản thảo LaTeX hoàn chỉnh.',
    authorOrg: 'K-Dense AI',
    sourceRepo: 'K-Dense-AI/claude-scientific-writer',
    sourceUrl: 'https://github.com/K-Dense-AI/claude-scientific-writer',
    githubStars: '2,600+',
    license: 'MIT',
    installCommand: 'npx skills add K-Dense-AI/claude-scientific-writer',
    primaryTag: '2.6K Stars • LaTeX',
    tags: ['Scientific Writer', 'LaTeX', 'Citations', 'MIT'],
    compatibleAgents: ['Claude Code', 'Antigravity', 'Cursor', 'Gemini CLI'],
    formatLabel: 'GitHub Repo (MIT)',
    languageLabel: 'English (Academic)',
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: true,
    adviceStudent:
      'Rất hữu ích khi cần tổng hợp nhanh nhiều bài báo gốc thành phần Literature Review có cấu trúc rõ ràng.',
    benefitNote: 'Mở khóa link GitHub chính thức (MIT) bằng 10 VNE Points.',
    useCases: [
      'Soạn thảo bản thảo bài báo khoa học theo chuẩn IMRAD trên LaTeX.',
      'Quản lý và kiểm tra tính xác thực của danh mục tài liệu tham khảo.',
    ],
    pros: [
      'Cùng tác giả với bộ Scientific Agent Skills 58.9K Stars, độ ổn định cao.',
    ],
    limits: [
      'Cần kết nối mạng hoặc cung cấp thư mục PDF bài báo để tra cứu trích dẫn.',
    ],
    steps: [
      'Mở khóa bằng 10 VNE Points để lấy link GitHub `K-Dense-AI/claude-scientific-writer`.',
      'Cài đặt plugin hoặc nạp hướng dẫn viết vào dự án nghiên cứu.',
      'Cung cấp dàn ý và dữ liệu để xuất bản thảo khoa học.',
    ],
    faqs: [
      {
        q: 'Scientific Writer khác gì với kho 177 Scientific Agent Skills?',
        a: 'Kho 177 skills thiên về phân tích dữ liệu và công cụ từng ngành, còn Scientific Writer tập trung chuyên sâu vào quy trình viết, trích dẫn và biên tập bản thảo khoa học.',
      },
    ],
    samplePrompt:
      'Draft the Literature Review and Methodology sections in clean LaTeX based on the provided research notes, ensuring every claim is backed by verified citations.',
  },
  {
    slug: 'claude-prism-latex-workspace',
    title: 'Claude Prism: Offline LaTeX + Python Scientific Workspace',
    categorySlug: 'nckh-luan-an',
    categoryName: 'NCKH & Luận án Tiến sĩ (Q1)',
    costType: 'opensource',
    pointsCost: 10,
    difficulty: 'Nâng cao',
    shortDesc:
      'Không gian viết khoa học chạy offline (~1.8K Stars, MIT) kết hợp LaTeX + Python + 100+ kỹ năng nghiên cứu cho giảng viên & NCS.',
    summary:
      'Giải pháp viết bài báo, tính toán định lượng bằng Python và biên dịch LaTeX hoàn toàn trên máy cá nhân, bảo mật dữ liệu nghiên cứu.',
    tldrAnswer:
      'Claude Prism (delibae/claude-prism, ~1.860+ GitHub Stars, giấy phép MIT) là môi trường viết khoa học offline-first kết hợp LaTeX, Python và hơn 100 kỹ năng nghiên cứu chạy trực tiếp trên máy cá nhân, đảm bảo an toàn dữ liệu chưa công bố.',
    authorOrg: 'delibae (Open Source)',
    sourceRepo: 'delibae/claude-prism',
    sourceUrl: 'https://github.com/delibae/claude-prism',
    githubStars: '1,860+',
    license: 'MIT',
    installCommand: 'git clone https://github.com/delibae/claude-prism.git',
    primaryTag: 'LaTeX + Python',
    tags: ['LaTeX', 'Python', 'Offline Research', 'MIT'],
    compatibleAgents: ['Claude Code', 'Antigravity', 'Cursor'],
    formatLabel: 'GitHub Repo (MIT)',
    languageLabel: 'English (Academic)',
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: true,
    adviceStudent:
      'Phù hợp cho nghiên cứu sinh làm việc với dữ liệu khảo sát nội bộ hoặc dữ liệu tài chính nhạy cảm cần xử lý local.',
    benefitNote: 'Mở khóa link GitHub nguồn gốc bằng 10 VNE Points.',
    useCases: [
      'Chạy script Python phân tích thống kê và tự động nhúng bảng kết quả vào LaTeX.',
      'Quản lý bản thảo luận án hoặc bài báo dài nhiều chương trên máy cá nhân.',
    ],
    pros: [
      'Bảo mật cao nhờ ưu tiên xử lý dữ liệu tại máy local (offline-first).',
    ],
    limits: [
      'Cần cài đặt sẵn môi trường Python và LaTeX (TeX Live / MiKTeX) trên máy.',
    ],
    steps: [
      'Mở khóa bằng 10 VNE Points để xem link GitHub `delibae/claude-prism`.',
      'Clone repo về máy và cài đặt theo hướng dẫn README.',
      'Mở workspace nghiên cứu bằng Claude Code hoặc Antigravity.',
    ],
    faqs: [
      {
        q: 'Người không rành LaTeX có dùng được không?',
        a: 'Bạn vẫn có thể đọc phần cấu trúc 100+ scientific skills bên trong repo để nạp vào Gemini/ChatGPT, nhưng chạy full workspace sẽ tối ưu nhất nếu biết cơ bản về LaTeX.',
      },
    ],
    samplePrompt:
      'Set up a local LaTeX + Python scientific writing workspace, run descriptive statistics on the CSV data, and export a publication-ready LaTeX table using booktabs.',
  },
  {
    slug: 'paper-skill-sci-ieee-nature',
    title: 'SCI / IEEE / Nature Manuscript Writing & Rebuttal Pack',
    categorySlug: 'nckh-luan-an',
    categoryName: 'NCKH & Luận án Tiến sĩ (Q1)',
    costType: 'opensource',
    pointsCost: 10,
    difficulty: 'Nâng cao',
    shortDesc:
      'Bộ kỹ năng viết, biên tập, dịch thuật và trả lời phản biện (Rebuttal) chuẩn tạp chí quốc tế SCI, IEEE và Nature-family.',
    summary:
      'Kết hợp kho `cLin-c/paper-skill` (MIT) và `SyntaxSmith/nature-writing-skill` (đúc kết từ 44 bài báo Nature Open Access).',
    tldrAnswer:
      'SCI / IEEE / Nature Manuscript Pack kết hợp cLin-c/paper-skill (MIT) và SyntaxSmith/nature-writing-skill để hướng dẫn AI Agent viết Abstract, chuỗi lập luận Introduction, trình bày bằng chứng kết quả và soạn thư phản hồi phản biện chuẩn tạp chí hàng đầu.',
    authorOrg: 'cLin-c & SyntaxSmith',
    sourceRepo: 'cLin-c/paper-skill',
    sourceUrl: 'https://github.com/cLin-c/paper-skill',
    githubStars: '350+ (Combined)',
    license: 'MIT',
    installCommand: 'npx skills add cLin-c/paper-skill',
    primaryTag: 'SCI / IEEE / Nature',
    tags: ['SCI', 'IEEE', 'Nature', 'Rebuttal', 'MIT'],
    compatibleAgents: ['Claude Code', 'Antigravity', 'Codex', 'Gemini Skills', 'ChatGPT'],
    formatLabel: 'GitHub Repos (MIT)',
    languageLabel: 'English (Q1/SCI)',
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: true,
    adviceStudent:
      'Rất hữu ích khi cần nâng cấp giọng văn bài báo từ tiếng Việt/tiếng Anh trung bình lên văn phong sắc gọn của tạp chí SCI/SSCI.',
    benefitNote: 'Mở khóa link GitHub chính thức bằng 10 VNE Points.',
    useCases: [
      'Xây dựng chuỗi lập luận khoảng trống (gap-chain) cho phần Introduction.',
      'Biên tập và rút gọn Abstract đúng giới hạn từ của IEEE/Nature.',
      'Soạn thư trả lời từng điểm góp ý của Reviewer (Point-by-point Response).',
    ],
    pros: [
      'Đúc kết trực tiếp từ cấu trúc của hàng chục bài báo Nature và IEEE thực tế.',
    ],
    limits: [
      'Một số ví dụ minh họa thuộc nhóm ngành Kỹ thuật/AI; cần giữ đúng thuật ngữ ngành Kinh tế/Quản trị khi áp dụng.',
    ],
    steps: [
      'Mở khóa bằng 10 VNE Points để xem link GitHub `cLin-c/paper-skill` và `SyntaxSmith/nature-writing-skill`.',
      'Cài qua CLI hoặc copy file `SKILL.md` vào Gemini Skills / ChatGPT Projects.',
      'Gửi từng mục bản thảo để AI đánh giá và biên tập lại.',
    ],
    faqs: [
      {
        q: 'Bộ Skill này có hỗ trợ viết thư phản hồi Reviewer (Rebuttal) không?',
        a: 'Có. Bao gồm mẫu phản hồi lịch sự, dẫn chứng trực tiếp từng thay đổi theo số dòng và trang trong bản thảo sửa đổi.',
      },
    ],
    samplePrompt:
      'Audit my manuscript Introduction and Abstract against top-tier SCI/Nature standards: tighten the gap-chain logic, eliminate redundant phrasing, and draft a point-by-point response to Reviewer #2 comments.',
  },
  {
    slug: 'ngtiendong-research-agent-skill',
    title: 'Master & PhD Research Mentor (Novelty Gate & Review)',
    categorySlug: 'nckh-luan-an',
    categoryName: 'NCKH & Luận án Tiến sĩ (Q1)',
    costType: 'opensource',
    pointsCost: 10,
    difficulty: 'Trung bình',
    shortDesc:
      'Skill do tác giả Việt phát triển (MIT) dành cho học viên Cao học & NCS: kiểm soát tính mới (Novelty Gate), toán học và mô phỏng phản biện.',
    summary:
      'Thiết kế quy trình nghiên cứu có con người kiểm soát (Human-guided), giúp học viên thạc sĩ và nghiên cứu sinh tránh bẫy nghiên cứu trùng lặp.',
    tldrAnswer:
      'Master & PhD Research Mentor (ngtiendong/Academic-Research-Agent-Skill, giấy phép MIT) trang bị các cổng kiểm định nghiêm ngặt về tổng quan tài liệu, tính mới (Novelty Gate), lập kế hoạch rủi ro thực nghiệm và mô phỏng hội đồng phản biện cho học viên sau đại học.',
    authorOrg: 'Nguyen Tien Dong (MIT)',
    sourceRepo: 'ngtiendong/Academic-Research-Agent-Skill',
    sourceUrl: 'https://github.com/ngtiendong/Academic-Research-Agent-Skill',
    githubStars: '80+',
    license: 'MIT',
    installCommand: 'npx skills add ngtiendong/Academic-Research-Agent-Skill',
    primaryTag: 'Master & PhD',
    tags: ['Master Thesis', 'PhD', 'Novelty Gate', 'MIT'],
    compatibleAgents: ['Claude Code', 'Antigravity', 'Cursor', 'Gemini CLI'],
    formatLabel: 'GitHub Repo (MIT)',
    languageLabel: 'English (Academic)',
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: true,
    adviceStudent:
      'Học viên cao học nên dùng bước Novelty Gate trước khi chốt đề cương để đảm bảo đề tài đủ độ mới bảo vệ hội đồng.',
    benefitNote: 'Mở khóa link GitHub chính thức (MIT) bằng 10 VNE Points.',
    useCases: [
      'Thẩm định tính mới của ý tưởng nghiên cứu qua Novelty Gate.',
      'Lập kế hoạch rủi ro thực nghiệm và kiểm chứng mọi nhận định bằng nguồn gốc.',
    ],
    pros: [
      'Cấu trúc rõ ràng, đặt con người làm trung tâm ra quyết định thay vì phó mặc cho AI.',
    ],
    limits: [
      'Ví dụ gốc thiên về Khoa học máy tính, Toán và Kỹ thuật.',
    ],
    steps: [
      'Mở khóa bằng 10 VNE Points để xem link GitHub `ngtiendong/Academic-Research-Agent-Skill`.',
      'Cài đặt qua `npx skills add` hoặc copy `SKILL.md` vào AI Agent web.',
      'Chạy từng cổng kiểm định từ Literature Grounding đến Reviewer Simulation.',
    ],
    faqs: [
      {
        q: 'Cổng Novelty Gate hoạt động như thế nào?',
        a: 'AI sẽ đối chiếu ý tưởng của bạn với các nghiên cứu gần nhất, chỉ ra điểm trùng lặp và yêu cầu bạn chứng minh rõ đóng góp khác biệt trước khi cho phép viết tiếp.',
      },
    ],
    samplePrompt:
      'Run a Novelty Gate evaluation on my Master/PhD research idea: identify closest prior studies, challenge weak differentiation claims, and outline an experiment risk plan.',
  },
  {
    slug: 'kalaris-research-co-scientist',
    title: 'Research Co-Scientist (280+ Skills Tổng hợp & Nghiên cứu)',
    categorySlug: 'nckh-luan-an',
    categoryName: 'NCKH & Luận án Tiến sĩ (Q1)',
    costType: 'opensource',
    pointsCost: 10,
    difficulty: 'Trung bình',
    shortDesc:
      'Kho 280+ Agent Skills mã nguồn mở giúp sinh viên NCKH & giảng viên tổng hợp tài liệu, đặt giả thuyết, phân tích dữ liệu và phản biện.',
    summary:
      'Kết hợp kho `KalarisLabs/research-agent-skills` (280+ skills) và `WenyuChiou/ai-research-skills` (~710 Stars, MIT) cho quy trình nghiên cứu đa nền tảng.',
    tldrAnswer:
      'Research Co-Scientist (KalarisLabs/research-agent-skills & WenyuChiou/ai-research-skills) cung cấp hơn 280 kỹ năng nghiên cứu chuẩn SKILL.md bao phủ từ tổng quan tài liệu, hình thành giả thuyết, thiết kế thực nghiệm, kiểm chứng trích dẫn đến viết bài báo.',
    authorOrg: 'KalarisLabs & WenyuChiou',
    sourceRepo: 'KalarisLabs/research-agent-skills',
    sourceUrl: 'https://github.com/KalarisLabs/research-agent-skills',
    githubStars: '710+ (WenyuChiou)',
    license: 'MIT / Open Source',
    installCommand: 'npx skills add KalarisLabs/research-agent-skills',
    primaryTag: '280+ Research Skills',
    tags: ['Co-Scientist', 'Hypothesis', 'Data Analysis', 'Peer Review'],
    compatibleAgents: ['Claude Code', 'Codex', 'Cursor', 'Gemini CLI', 'Antigravity'],
    formatLabel: 'GitHub Repos (SKILL.md)',
    languageLabel: 'English (Academic)',
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: true,
    adviceStudent:
      'Sinh viên làm NCKH sinh viên hoặc đề tài cấp trường có thể chọn 3–4 skill về Hypothesis & Data Analysis để thực hành.',
    benefitNote: 'Mở khóa link GitHub chính thức và lệnh cài CLI bằng 10 VNE Points.',
    useCases: [
      'Hình thành giả thuyết nghiên cứu có cơ sở lý thuyết.',
      'Quản lý bộ nhớ dự án nghiên cứu dài ngày và kiểm chứng trích dẫn.',
    ],
    pros: [
      'Độ phủ rất rộng, tương thích mọi AI Agent hỗ trợ chuẩn SKILL.md.',
    ],
    limits: [
      'Kho lớn (280+ skills) nên cần lọc đúng kỹ năng theo giai đoạn nghiên cứu.',
    ],
    steps: [
      'Mở khóa bằng 10 VNE Points để xem link GitHub và lệnh cài.',
      'Chạy `npx skills add KalarisLabs/research-agent-skills` hoặc chọn module cần dùng.',
      'Áp dụng vào từng giai đoạn từ đặt giả thuyết đến phân tích dữ liệu.',
    ],
    faqs: [
      {
        q: 'Skill này có hỗ trợ ghi nhớ bối cảnh dự án dài ngày không?',
        a: 'Có. Kết hợp cùng cấu trúc project memory giúp AI không quên các giả thuyết và biến số đã chốt ở các phiên làm việc trước.',
      },
    ],
    samplePrompt:
      'Act as a research co-scientist: review my research question, formulate 3 testable hypotheses with clear operationalized variables, and design a validation matrix.',
  },
  {
    slug: 'obsidian-academic-second-brain',
    title: 'Obsidian Official Skills (Second Brain & Study Vault)',
    categorySlug: 'khoa-luan-giang-day',
    categoryName: 'Khóa luận & Giảng dạy ĐH',
    costType: 'opensource',
    pointsCost: 10,
    difficulty: 'Cơ bản',
    shortDesc:
      'Skill chính chủ từ Obsidian (~55.3K Stars, MIT) giúp sinh viên, giảng viên & nhà nghiên cứu xây dựng kho tri thức, giáo án và ghi chú liên kết.',
    summary:
      'Dạy AI Agent thao tác chuẩn mực với Markdown, Obsidian Bases và JSON Canvas để biến tài liệu học tập rời rạc thành "Bộ não thứ hai".',
    tldrAnswer:
      'Obsidian Official Skills (obsidianmd/obsidian-skills, ~55.300+ GitHub Stars, giấy phép MIT) là bộ kỹ năng chính chủ từ đội ngũ Obsidian, giúp AI Agent tạo ghi chú học tập Markdown có liên kết hai chiều, bảng cơ sở dữ liệu (Bases) và sơ đồ tư duy JSON Canvas.',
    authorOrg: 'Obsidian Official',
    sourceRepo: 'obsidianmd/obsidian-skills',
    sourceUrl: 'https://github.com/obsidianmd/obsidian-skills',
    githubStars: '55,300+',
    license: 'MIT',
    installCommand: 'npx skills add obsidianmd/obsidian-skills',
    primaryTag: '55.3K Stars • Official',
    tags: ['Obsidian', 'Second Brain', 'Study Notes', 'MIT'],
    compatibleAgents: ['Claude Code', 'Antigravity', 'Cursor', 'Gemini Skills'],
    formatLabel: 'GitHub Repo (MIT)',
    languageLabel: 'English / Multilingual',
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: true,
    adviceStudent:
      'Sinh viên nên dùng Obsidian kết hợp Skill này để gom toàn bộ slide bài giảng, công thức và tóm tắt sách vào một kho tri thức ôn thi cực nhanh.',
    benefitNote: 'Mở khóa link GitHub chính chủ Obsidian (~55.3K Stars) bằng 10 VNE Points.',
    useCases: [
      'Chuyển slide bài giảng và PDF môn học thành ghi chú ôn tập có backlinks.',
      'Xây dựng cơ sở dữ liệu tài liệu tham khảo bằng Obsidian Bases cho luận văn.',
      'Vẽ sơ đồ tư duy môn học và khung lý thuyết bằng JSON Canvas.',
    ],
    pros: [
      'Chính chủ Obsidian phát hành theo giấy phép MIT, dữ liệu Markdown thuần mở vĩnh viễn.',
    ],
    limits: [
      'Cần cài phần mềm Obsidian (miễn phí) trên máy tính hoặc điện thoại để xem trực quan.',
    ],
    steps: [
      'Mở khóa bằng 10 VNE Points để lấy link GitHub `obsidianmd/obsidian-skills`.',
      'Cài đặt qua `npx skills add obsidianmd/obsidian-skills` vào thư mục Obsidian Vault của bạn.',
      'Yêu cầu AI tóm tắt bài giảng hoặc tạo sơ đồ Canvas ngay trong Vault.',
    ],
    faqs: [
      {
        q: 'Sinh viên không biết lập trình có dùng Obsidian Skills được không?',
        a: 'Hoàn toàn được. Bạn chỉ cần copy file SKILL.md từ GitHub vào Gemini Skills hoặc Claude Projects để AI xuất ra ghi chú Markdown và file `.canvas` chuẩn cho Obsidian.',
      },
    ],
    samplePrompt:
      'Convert these lecture notes into structured Obsidian Markdown notes with YAML frontmatter, wikilinks connecting core concepts, and a JSON Canvas mind-map summarizing the chapter.',
  },
  {
    slug: 'deep-paper-note-obsidian',
    title: 'DeepPaperNote: Đọc sâu Bài báo & Liên kết Vault Nghiên cứu',
    categorySlug: 'khoa-luan-giang-day',
    categoryName: 'Khóa luận & Giảng dạy ĐH',
    costType: 'opensource',
    pointsCost: 10,
    difficulty: 'Trung bình',
    shortDesc:
      'Biến bài báo khoa học phức tạp thành ghi chú đọc sâu (~1.46K Stars, MIT), tự liên kết với các bài báo đã đọc và đề tài nghiên cứu của bạn.',
    summary:
      'Giúp sinh viên làm khóa luận, học viên cao học và giảng viên đọc hiểu sâu paper theo đúng tư duy chuyên ngành thay vì tóm tắt hời hợt.',
    tldrAnswer:
      'DeepPaperNote (917Dhj/DeepPaperNote, ~1.460+ GitHub Stars, giấy phép MIT) giúp AI Agent đọc sâu từng bài báo khoa học, bóc tách phương pháp và đóng góp cốt lõi, đồng thời liên kết trực tiếp với các bài báo sẵn có trong kho ghi chú nghiên cứu của bạn.',
    authorOrg: '917Dhj (Open Source)',
    sourceRepo: '917Dhj/DeepPaperNote',
    sourceUrl: 'https://github.com/917Dhj/DeepPaperNote',
    githubStars: '1,460+',
    license: 'MIT',
    installCommand: 'npx skills add 917Dhj/DeepPaperNote',
    primaryTag: '1.46K Stars',
    tags: ['Paper Reading', 'Obsidian', 'Literature Note', 'MIT'],
    compatibleAgents: ['Claude Code', 'Codex', 'Cursor', 'Antigravity', 'Gemini Skills'],
    formatLabel: 'GitHub Repo (MIT)',
    languageLabel: 'English / Multilingual',
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: true,
    adviceStudent:
      'Dùng khi đọc 15–30 bài báo nền tảng cho Chương 2 khóa luận/luận văn để không bị quên nội dung sau vài tuần.',
    benefitNote: 'Mở khóa link GitHub chính thức (MIT) bằng 10 VNE Points.',
    useCases: [
      'Tạo phiếu đọc bài báo (Reading Note) chuẩn học thuật: Câu hỏi, Dữ liệu, Phương pháp, Hạn chế.',
      'So sánh và nối link chéo giữa các bài báo cùng chủ đề trong Obsidian.',
    ],
    pros: [
      'Ghi chú có chiều sâu chuyên ngành và gắn trực tiếp vào câu hỏi nghiên cứu của người đọc.',
    ],
    limits: [
      'Phát huy sức mạnh tối đa khi lưu ghi chú chung một thư mục/Vault.',
    ],
    steps: [
      'Mở khóa bằng 10 VNE Points để xem link GitHub `917Dhj/DeepPaperNote`.',
      'Cài đặt via `npx skills add 917Dhj/DeepPaperNote` hoặc nạp `SKILL.md` vào Claude/Gemini.',
      'Đính kèm file PDF bài báo kèm 2 dòng mô tả đề tài của bạn để tạo ghi chú.',
    ],
    faqs: [
      {
        q: 'Skill này khác gì với việc nhờ AI tóm tắt PDF thông thường?',
        a: 'Tóm tắt thông thường chỉ gạch đầu dòng chung chung; DeepPaperNote đọc bài báo theo góc nhìn chuyên ngành của bạn và tạo liên kết chéo với các bài báo khác bạn đã đọc.',
      },
    ],
    samplePrompt:
      'Read the attached paper deeply for my research on [MY TOPIC]. Extract core research gap, identification strategy, key findings, limitations, and link how it connects to prior literature.',
  },
  {
    slug: 'full-stack-teaching-skills',
    title: 'Giáo viên & Giảng viên ĐH: Thiết kế Đề cương, Rubric & Đề thi',
    categorySlug: 'khoa-luan-giang-day',
    categoryName: 'Khóa luận & Giảng dạy ĐH',
    costType: 'opensource',
    pointsCost: 10,
    difficulty: 'Cơ bản',
    shortDesc:
      'Bộ 3 Skill thiết kế dạy học chuẩn sư phạm (Apache-2.0): course-designer (đề cương theo thang Bloom), learning-assessor (đề thi/rubric) & giáo án.',
    summary:
      'Xây dựng chuyên biệt cho giáo viên phổ thông và giảng viên đại học áp dụng phương pháp Thiết kế ngược (Backward Design) và Học tập chủ động.',
    tldrAnswer:
      'Teaching Skills (full-stack-skills/teaching-skills, giấy phép Apache-2.0) là bộ 3 kỹ năng sư phạm dành cho giáo viên và giảng viên đại học: thiết kế đề cương môn học chuẩn đầu ra Bloom (course-designer), xây dựng ma trận đề thi & rubric chấm điểm (learning-assessor) và soạn giáo án/case study.',
    authorOrg: 'Full-Stack Teaching Skills',
    sourceRepo: 'full-stack-skills/teaching-skills',
    sourceUrl: 'https://github.com/full-stack-skills/teaching-skills',
    githubStars: 'Apache-2.0 Verified',
    license: 'Apache-2.0',
    installCommand: 'npx skills add full-stack-skills/teaching-skills',
    primaryTag: 'Giảng viên & Giáo viên',
    tags: ['Syllabus', 'Bloom Taxonomy', 'Rubric', 'Lesson Plan'],
    compatibleAgents: ['Claude Code', 'Antigravity', 'Gemini Skills', 'ChatGPT Projects'],
    formatLabel: 'GitHub Repo (Apache-2.0)',
    languageLabel: 'English / Bilingual',
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: true,
    adviceStudent:
      'Giảng viên có thể copy từng file `SKILL.md` (`course-designer`, `learning-assessor`, `teaching-resource-generator`) vào Gemini Skills để dùng soạn bài hằng tuần.',
    benefitNote: 'Mở khóa link GitHub chính thức (Apache-2.0) bằng 10 VNE Points.',
    useCases: [
      'Thiết kế đề cương chi tiết học phần (Syllabus) gắn chuẩn đầu ra CLO theo thang Bloom.',
      'Lập ma trận đề thi trắc nghiệm/tự luận và bảng tiêu chí chấm điểm (Rubric) công bằng.',
      'Soạn kịch bản thảo luận nhóm, bài tập tình huống (Case Study) và ghi chú bài giảng.',
    ],
    pros: [
      'Chuẩn phương pháp sư phạm Backward Design (Mục tiêu -> Đánh giá -> Hoạt động dạy học).',
    ],
    limits: [
      'Giảng viên cần bổ sung quy chế tín chỉ và mẫu biểu riêng của trường mình khi xuất bản cuối.',
    ],
    steps: [
      'Mở khóa bằng 10 VNE Points để xem link GitHub `full-stack-skills/teaching-skills`.',
      'Mở 3 thư mục `course-designer`, `learning-assessor`, `teaching-resource-generator`.',
      'Nạp vào Gemini Skills, ChatGPT Projects hoặc Claude để thiết kế môn học mới.',
    ],
    faqs: [
      {
        q: 'Giáo viên THPT hoặc THCS có dùng bộ Skill này được không?',
        a: 'Được. Nguyên lý thang đo nhận thức Bloom, thiết kế rubric chấm điểm và ma trận đề kiểm tra áp dụng tốt cho cả giáo dục phổ thông lẫn đại học.',
      },
    ],
    samplePrompt:
      'Using backward design and Bloom’s Taxonomy, design a 15-week university syllabus for [COURSE NAME], complete with 4 measurable CLOs, assessment blueprint, and a 4-level grading rubric for the final project.',
  },
  {
    slug: 'harness-zotero-office-academic',
    title: 'Zotero + Office + 27 Academic Skills Hub',
    categorySlug: 'khoa-luan-giang-day',
    categoryName: 'Khóa luận & Giảng dạy ĐH',
    costType: 'opensource',
    pointsCost: 10,
    difficulty: 'Trung bình',
    shortDesc:
      'Trung tâm điều phối AI Agent (~3.29K Stars, MIT) kết nối Zotero, MS Office/WPS, chuyển sơ đồ SVG sang PowerPoint và 27 kỹ năng học thuật.',
    summary:
      'Giải quyết bài toán thực tế của giảng viên và nghiên cứu sinh: kết nối phần mềm quản lý tài liệu Zotero với Word/PowerPoint tự động.',
    tldrAnswer:
      'Harness Anything (yb2460/harness-anything, ~3.290+ GitHub Stars, giấy phép MIT) tích hợp Zotero, MS Office/WPS, công cụ chuyển đổi sơ đồ SVG sang PowerPoint (.pptx) và 27 kỹ năng học thuật giúp giảng viên và sinh viên tự động hóa toàn bộ quy trình tài liệu.',
    authorOrg: 'yb2460 (Open Source)',
    sourceRepo: 'yb2460/harness-anything',
    sourceUrl: 'https://github.com/yb2460/harness-anything',
    githubStars: '3,290+',
    license: 'MIT',
    installCommand: 'git clone https://github.com/yb2460/harness-anything.git',
    primaryTag: '3.29K Stars • Zotero',
    tags: ['Zotero', 'PowerPoint', 'MS Office', '27 Academic Skills'],
    compatibleAgents: ['Claude Code', 'Antigravity', 'Cursor'],
    formatLabel: 'GitHub Repo (MIT)',
    languageLabel: 'English / Multilingual',
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: true,
    adviceStudent:
      'Tính năng chuyển SVG sang PowerPoint (`.pptx`) cực kỳ hữu ích khi bạn muốn biến sơ đồ mô hình nghiên cứu thành hình vector chỉnh sửa được trên slide.',
    benefitNote: 'Mở khóa link GitHub chính thức (~3.29K Stars) bằng 10 VNE Points.',
    useCases: [
      'Kết nối AI Agent tra cứu và trích xuất tài liệu từ thư viện Zotero.',
      'Chuyển đổi sơ đồ kiến trúc/mô hình dạng SVG thành slide PowerPoint chỉnh sửa được.',
      'Tự động hóa thao tác trên Word, Excel, PowerPoint với 27 academic skills.',
    ],
    pros: [
      'Hỗ trợ cả bộ công cụ văn phòng phổ thông lẫn phần mềm nghiên cứu Zotero.',
    ],
    limits: [
      'Một số lệnh CLI cần cài đặt phần mềm Zotero/Office trên máy tính cá nhân.',
    ],
    steps: [
      'Mở khóa bằng 10 VNE Points để xem link GitHub `yb2460/harness-anything`.',
      'Clone repo hoặc trích xuất các thư mục trong 27 academic skills.',
      'Kết nối Zotero hoặc chạy chuyển đổi SVG-to-PPTX cho bài giảng/bảo vệ.',
    ],
    faqs: [
      {
        q: 'Skill này có giúp sửa chữ trong sơ đồ khi xuất sang PowerPoint không?',
        a: 'Có. Nhờ chuyển đổi SVG sang đối tượng vector gốc của PowerPoint, giảng viên và sinh viên có thể click sửa trực tiếp chữ và màu sắc trên slide.',
      },
    ],
    samplePrompt:
      'Query my Zotero references for [TOPIC], export clean BibTeX entries, and convert this SVG conceptual framework diagram into an editable PowerPoint (.pptx) slide.',
  },
  {
    slug: 'letitbk-academic-starter-kit',
    title: 'Academic AI Starter Kit cho Giảng viên & Nghiên cứu sinh',
    categorySlug: 'khoa-luan-giang-day',
    categoryName: 'Khóa luận & Giảng dạy ĐH',
    costType: 'opensource',
    pointsCost: 10,
    difficulty: 'Cơ bản',
    shortDesc:
      'Bộ khởi đầu chuẩn mực cho nhà nghiên cứu mới dùng AI Agent (~220+ Stars, MIT): thiết lập an toàn, rà soát chéo đa mô hình & quản lý nhiều đề tài.',
    summary:
      'Hướng dẫn từng bước cho giảng viên và nghiên cứu sinh thiết lập môi trường AI Agent an toàn, không mất dữ liệu và kiểm chứng chéo kết quả.',
    tldrAnswer:
      'Academic AI Starter Kit (letitbk/claude-academic-setup, ~220+ GitHub Stars, giấy phép MIT) cung cấp bộ kỹ năng nền tảng, cấu hình bảo vệ tệp nghiên cứu an toàn và quy trình đối chiếu chéo đa mô hình (Claude + Codex/Gemini) dành cho giảng viên và nghiên cứu sinh.',
    authorOrg: 'letitbk (Open Source)',
    sourceRepo: 'letitbk/claude-academic-setup',
    sourceUrl: 'https://github.com/letitbk/claude-academic-setup',
    githubStars: '220+',
    license: 'MIT',
    installCommand: 'git clone https://github.com/letitbk/claude-academic-setup.git',
    primaryTag: 'Starter Kit',
    tags: ['Academic Setup', 'Cross-Model Review', 'Safe Settings', 'MIT'],
    compatibleAgents: ['Claude Code', 'Codex', 'Antigravity'],
    formatLabel: 'GitHub Repo (MIT)',
    languageLabel: 'English (Academic)',
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: true,
    adviceStudent:
      'Rất nên đọc phần cấu hình "Safe Settings" để tránh việc AI Agent vô tình ghi đè dữ liệu thô (`.csv`/`.sav`) khi phân tích.',
    benefitNote: 'Mở khóa link GitHub chính thức (MIT) bằng 10 VNE Points.',
    useCases: [
      'Thiết lập quy tắc bảo vệ thư mục dữ liệu gốc (Read-only data guardrails).',
      'Quy trình dùng mô hình AI thứ hai phản biện lại bản nháp do mô hình thứ nhất viết.',
    ],
    pros: [
      'Viết riêng cho người làm học thuật chưa có nền tảng kỹ sư phần mềm chuyên sâu.',
    ],
    limits: [
      'Tập trung vào quy trình tổ chức và an toàn dự án nghiên cứu.',
    ],
    steps: [
      'Mở khóa bằng 10 VNE Points để xem link GitHub `letitbk/claude-academic-setup`.',
      'Tham khảo cấu hình an toàn và bộ core skills đi kèm.',
      'Áp dụng vào thư mục chứa các bài báo hoặc giáo trình đang biên soạn.',
    ],
    faqs: [
      {
        q: 'Cross-model review là gì và tại sao hữu ích trong NCKH?',
        a: 'Là kỹ thuật dùng một AI (ví dụ Gemini hoặc Codex) kiểm tra chéo lập luận và code thống kê do một AI khác (ví dụ Claude) tạo ra, giúp phát hiện điểm mù và lỗi sai sớm.',
      },
    ],
    samplePrompt:
      'Configure safe academic workspace rules protecting raw datasets as read-only, and perform a cross-model critique of this draft methodology for hidden assumptions or statistical gaps.',
  },

  // ============================================================================
  // 4. BATCH 3: DATA SCIENCE, VISUALIZATION & CAREER PRODUCTIVITY (9 PACKS)
  // ============================================================================
  {
    slug: 'huggingface-official-skills',
    title: 'Hugging Face Official AI & ML Skills',
    categorySlug: 'data-science-ai',
    categoryName: 'Khoa học Dữ liệu, AI & Trực quan hóa',
    costType: 'opensource',
    pointsCost: 10,
    difficulty: 'Nâng cao',
    shortDesc:
      'Bộ Skill chính chủ từ Hugging Face (~11.4K Stars, Apache-2.0) giúp AI Agent khai thác kho mô hình mở, dataset và thực nghiệm Machine Learning.',
    summary:
      'Kết nối AI Agent trực tiếp với hệ sinh thái Hugging Face Hub để tìm tập dữ liệu, đánh giá mô hình và chạy fine-tuning chuẩn xác.',
    tldrAnswer:
      'Hugging Face Official Skills (huggingface/skills, ~11.400+ GitHub Stars, giấy phép Apache-2.0) là bộ kỹ năng chính chủ từ Hugging Face giúp AI Agent tra cứu dataset học thuật, thử nghiệm mô hình ngôn ngữ mở và thiết lập pipeline Machine Learning chuẩn xác.',
    authorOrg: 'Hugging Face Official',
    sourceRepo: 'huggingface/skills',
    sourceUrl: 'https://github.com/huggingface/skills',
    githubStars: '11,400+',
    license: 'Apache-2.0',
    installCommand: 'npx skills add huggingface/skills',
    primaryTag: '11.4K Stars • HF',
    tags: ['Hugging Face', 'Machine Learning', 'Datasets', 'Apache-2.0'],
    compatibleAgents: ['Claude Code', 'Antigravity', 'Cursor', 'Gemini CLI'],
    formatLabel: 'GitHub Repo (Apache-2.0)',
    languageLabel: 'English (AI/ML)',
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: true,
    adviceStudent:
      'Sinh viên và nghiên cứu sinh ngành Khoa học Dữ liệu / FinTech nên dùng skill này để tìm nhanh benchmark dataset và tránh lỗi API Transformers cũ.',
    benefitNote: 'Mở khóa link GitHub chính chủ Hugging Face bằng 10 VNE Points.',
    useCases: [
      'Tìm kiếm và tiền xử lý tập dữ liệu công khai trên Hugging Face Datasets.',
      'Viết script huấn luyện và đánh giá mô hình NLP / FinBERT bằng chuẩn mới nhất.',
    ],
    pros: [
      'Chính chủ Hugging Face phát hành theo giấy phép Apache-2.0.',
    ],
    limits: [
      'Huấn luyện mô hình lớn cần GPU hoặc Google Colab / Kaggle.',
    ],
    steps: [
      'Mở khóa bằng 10 VNE Points để xem link GitHub `huggingface/skills`.',
      'Cài đặt qua `npx skills add huggingface/skills`.',
      'Yêu cầu Agent tra cứu dataset hoặc dựng pipeline thử nghiệm mô hình.',
    ],
    faqs: [
      {
        q: 'Skill này có giúp tìm dataset kinh tế/tài chính mở trên Hugging Face không?',
        a: 'Có. Agent có thể lọc và đọc thẻ dữ liệu (dataset card) để chọn bộ dữ liệu phù hợp với bài toán phân tích cảm xúc tài chính hoặc dự báo chuỗi thời gian.',
      },
    ],
    samplePrompt:
      'Using Hugging Face skills, find an open-source financial sentiment dataset, write a clean Python evaluation script using transformers, and log F1/AUC metrics.',
  },
  {
    slug: 'excalidraw-diagram-skill',
    title: 'Excalidraw Diagram & Architecture Sketcher',
    categorySlug: 'data-science-ai',
    categoryName: 'Khoa học Dữ liệu, AI & Trực quan hóa',
    costType: 'opensource',
    pointsCost: 10,
    difficulty: 'Cơ bản',
    shortDesc:
      'Vẽ sơ đồ kiến trúc, khung khái niệm nghiên cứu và lưu đồ bài giảng phong cách Excalidraw (~5.37K Stars) có vòng tự sửa lỗi hiển thị.',
    summary:
      'Biến mô tả văn bản thành file sơ đồ Excalidraw đẹp mắt, không bị đè chữ hay lệch mũi tên nhờ vòng kiểm tra hình ảnh.',
    tldrAnswer:
      'Excalidraw Diagram Skill (coleam00/excalidraw-diagram-skill, ~5.370+ GitHub Stars) dạy AI Agent tạo sơ đồ tư duy, khung mô hình nghiên cứu và lưu đồ giảng dạy chuẩn Excalidraw từ mô tả tự nhiên, tự động kiểm tra bố cục tránh chồng chéo chữ.',
    authorOrg: 'Cole Medin (coleam00)',
    sourceRepo: 'coleam00/excalidraw-diagram-skill',
    sourceUrl: 'https://github.com/coleam00/excalidraw-diagram-skill',
    githubStars: '5,370+',
    license: 'Open Source',
    installCommand: 'npx skills add coleam00/excalidraw-diagram-skill',
    primaryTag: '5.37K Stars • Diagram',
    tags: ['Excalidraw', 'Diagram', 'Flowchart', 'Conceptual Model'],
    compatibleAgents: ['Claude Code', 'Antigravity', 'Cursor', 'Gemini Skills'],
    formatLabel: 'GitHub Repo (SKILL.md)',
    languageLabel: 'English / Multilingual',
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent:
      'Sinh viên và giảng viên có thể dùng để vẽ nhanh sơ đồ mô hình nghiên cứu (Biến độc lập -> Trung gian -> Phụ thuộc) đưa vào slide hoặc báo cáo.',
    benefitNote: 'Mở khóa link GitHub chính thức (~5.37K Stars) bằng 10 VNE Points.',
    useCases: [
      'Vẽ sơ đồ khung khái niệm (Conceptual Framework) và quy trình nghiên cứu.',
      'Minh họa kiến trúc hệ thống, luồng dữ liệu cho bài giảng và đồ án CNTT/Kinh tế số.',
    ],
    pros: [
      'Giao diện vẽ tay tự nhiên của Excalidraw cực kỳ thân thiện cho slide thuyết trình.',
    ],
    limits: [
      'Vòng tự kiểm tra ảnh bằng Playwright cần chạy trên môi trường IDE/CLI có trình duyệt.',
    ],
    steps: [
      'Mở khóa bằng 10 VNE Points để xem link GitHub `coleam00/excalidraw-diagram-skill`.',
      'Cài đặt vào dự án hoặc copy quy tắc tạo JSON Excalidraw.',
      'Mở file `.excalidraw` xuất ra trực tiếp trên excalidraw.com để chỉnh sửa hoặc xuất PNG/SVG.',
    ],
    faqs: [
      {
        q: 'File xuất ra có mở chỉnh sửa lại được trên web Excalidraw không?',
        a: 'Có. Chỉ cần kéo thả file `.excalidraw` vào `excalidraw.com` là bạn có thể chỉnh màu, di chuyển khối và xuất ảnh độ nét cao.',
      },
    ],
    samplePrompt:
      'Generate a clean Excalidraw diagram illustrating our 5-stage research methodology pipeline with distinct color-coded phases, clear directional arrows, and zero overlapping labels.',
  },
  {
    slug: 'anthropic-claude-cookbooks-skills',
    title: 'Anthropic Claude Cookbooks (RAG, Data & Multimodal)',
    categorySlug: 'data-science-ai',
    categoryName: 'Khoa học Dữ liệu, AI & Trực quan hóa',
    costType: 'opensource',
    pointsCost: 10,
    difficulty: 'Trung bình',
    shortDesc:
      'Kho mẫu thực hành chính chủ Anthropic (~55.4K Stars, MIT) về RAG, trích xuất bảng biểu PDF/ảnh, đánh giá LLM và phân tích dữ liệu.',
    summary:
      'Tập hợp các notebook và công thức chuẩn mực nhất từ đội ngũ kỹ sư Anthropic để xây dựng ứng dụng AI xử lý dữ liệu và tài liệu thực tế.',
    tldrAnswer:
      'Anthropic Claude Cookbooks (anthropics/claude-cookbooks, ~55.400+ GitHub Stars, giấy phép MIT) cung cấp bộ công thức thực chiến chính chủ về trích xuất dữ liệu có cấu trúc từ PDF/biểu đồ, xây dựng hệ thống RAG chính xác và đánh giá chất lượng mô hình (Evals).',
    authorOrg: 'Anthropic Official',
    sourceRepo: 'anthropics/claude-cookbooks',
    sourceUrl: 'https://github.com/anthropics/claude-cookbooks',
    githubStars: '55,400+',
    license: 'MIT',
    installCommand: 'git clone https://github.com/anthropics/claude-cookbooks.git',
    primaryTag: '55.4K Stars • Official',
    tags: ['RAG', 'Evals', 'Multimodal', 'Python', 'MIT'],
    compatibleAgents: ['Claude Code', 'Antigravity', 'Cursor', 'Jupyter'],
    formatLabel: 'GitHub Repo (Notebooks + Guides)',
    languageLabel: 'English (Python)',
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: true,
    adviceStudent:
      'Sinh viên làm đồ án AI/RAG hoặc trích xuất số liệu từ báo cáo tài chính PDF nên tham khảo thẳng các mẫu trong thư mục `capabilities/` và `skills/`.',
    benefitNote: 'Mở khóa link GitHub chính chủ Anthropic (~55.4K Stars) bằng 10 VNE Points.',
    useCases: [
      'Xây dựng chatbot tra cứu tài liệu nội bộ (RAG) có trích dẫn nguồn chính xác.',
      'Đọc hiểu biểu đồ tài chính dạng ảnh/PDF và xuất ra JSON/CSV.',
    ],
    pros: [
      'Code mẫu sạch, có kiểm chứng trực tiếp từ Anthropic theo giấy phép MIT.',
    ],
    limits: [
      'Nhiều mẫu viết bằng Jupyter Notebook Python; cần API key để chạy trực tiếp.',
    ],
    steps: [
      'Mở khóa bằng 10 VNE Points để xem link GitHub `anthropics/claude-cookbooks`.',
      'Chọn thư mục bài toán tương ứng (RAG, Classification, Summarization, Multimodal).',
      'Áp dụng kiến trúc mẫu vào đồ án hoặc sản phẩm AI của bạn.',
    ],
    faqs: [
      {
        q: 'Người dùng Gemini hoặc OpenAI có học theo kiến trúc trong Cookbooks được không?',
        a: 'Có. Tư duy thiết kế Prompt Caching, Contextual Retrieval (RAG) và LLM-as-a-Judge trong repo này áp dụng hiệu quả cho mọi mô hình AI hiện đại.',
      },
    ],
    samplePrompt:
      'Follow Anthropic Cookbook Contextual Retrieval best practices to design a RAG chunking, BM25 + dense embedding hybrid search, and citation-grounding pipeline for our PDF library.',
  },
  {
    slug: 'voltagent-awesome-agent-skills',
    title: 'VoltAgent Awesome Agent Skills (1,000+ Official & Community)',
    categorySlug: 'data-science-ai',
    categoryName: 'Khoa học Dữ liệu, AI & Trực quan hóa',
    costType: 'opensource',
    pointsCost: 10,
    difficulty: 'Trung bình',
    shortDesc:
      'Thư viện tuyển chọn hơn 1,000 Agent Skills (~37.6K Stars, MIT) từ các đội ngũ kỹ thuật uy tín cho Python, SQL, Data Visualization & AI.',
    summary:
      'Danh mục chuẩn hóa giúp lập trình viên, nhà phân tích dữ liệu và giảng viên tìm nhanh skill sạch từ các nguồn đã kiểm duyệt.',
    tldrAnswer:
      'VoltAgent Awesome Agent Skills (VoltAgent/awesome-agent-skills, ~37.600+ GitHub Stars, giấy phép MIT) tổng hợp hơn 1.000 kỹ năng SKILL.md chất lượng cao từ các đội phát triển chính thức và cộng đồng, phủ rộng phân tích dữ liệu Python/SQL, trực quan hóa và tự động hóa.',
    authorOrg: 'VoltAgent',
    sourceRepo: 'VoltAgent/awesome-agent-skills',
    sourceUrl: 'https://github.com/VoltAgent/awesome-agent-skills',
    githubStars: '37,600+',
    license: 'MIT',
    installCommand: 'git clone https://github.com/VoltAgent/awesome-agent-skills.git',
    primaryTag: '37.6K Stars • 1,000+ Skills',
    tags: ['Data Analysis', 'SQL', 'Python', 'Awesome List', 'MIT'],
    compatibleAgents: ['Claude Code', 'Codex', 'Gemini CLI', 'Cursor', 'Antigravity'],
    formatLabel: 'GitHub Repo (MIT)',
    languageLabel: 'English',
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent:
      'Dùng làm mục lục tra cứu khi bạn cần tìm nhanh một skill chuyên biệt cho SQL, Pandas, PostgreSQL hoặc Docker.',
    benefitNote: 'Mở khóa link GitHub chính thức (~37.6K Stars) bằng 10 VNE Points.',
    useCases: [
      'Tra cứu các skill phân tích dữ liệu Pandas, SQL và trực quan hóa biểu đồ.',
      'Tìm bộ skill chính chủ theo từng framework công nghệ đang học.',
    ],
    pros: [
      'Phân loại rõ ràng, tách biệt nguồn chính chủ (official) và nguồn cộng đồng.',
    ],
    limits: [
      'Là kho tổng hợp lớn; cần đọc kỹ mô tả từng skill con trước khi cài vào workspace.',
    ],
    steps: [
      'Mở khóa bằng 10 VNE Points để xem link GitHub `VoltAgent/awesome-agent-skills`.',
      'Tìm đúng danh mục công nghệ hoặc dữ liệu bạn đang cần.',
      'Cài đặt skill con tương ứng vào AI Agent.',
    ],
    faqs: [
      {
        q: 'Kho VoltAgent khác gì với các skill đơn lẻ?',
        a: 'Đây là bản đồ tập hợp hơn 1.000 skill đã được phân nhóm theo lĩnh vực, giúp bạn tiết kiệm thời gian tự tìm kiếm rời rạc trên GitHub.',
      },
    ],
    samplePrompt:
      'Analyze this CSV dataset using vectorized Pandas operations, check missing-value distributions first, and generate publication-grade Matplotlib Object-Oriented figures with clear insight callouts.',
  },
  {
    slug: 'sickn33-agentic-awesome-skills',
    title: 'Agentic Awesome Skills (3,000+ Skills & Local Discovery)',
    categorySlug: 'data-science-ai',
    categoryName: 'Khoa học Dữ liệu, AI & Trực quan hóa',
    costType: 'opensource',
    pointsCost: 10,
    difficulty: 'Trung bình',
    shortDesc:
      'Kho 3,000+ Agent Skills tái sử dụng (~50.6K Stars, MIT) kèm công cụ tìm kiếm danh mục cục bộ và xem trước kế hoạch (plan preview).',
    summary:
      'Hệ thống AAS Core giúp bạn quản lý, tìm kiếm và kích hoạt chọn lọc hàng nghìn kỹ năng trên Claude Code, Codex, Cursor và Gemini CLI.',
    tldrAnswer:
      'Agentic Awesome Skills (sickn33/agentic-awesome-skills, ~50.600+ GitHub Stars, giấy phép MIT) cung cấp hơn 3.000 kỹ năng tái sử dụng cùng trình quản lý danh mục cục bộ AAS Core, cho phép tìm kiếm và xem trước kế hoạch trước khi chạy trên Claude, Cursor và Gemini CLI.',
    authorOrg: 'sickn33 (Open Source)',
    sourceRepo: 'sickn33/agentic-awesome-skills',
    sourceUrl: 'https://github.com/sickn33/agentic-awesome-skills',
    githubStars: '50,600+',
    license: 'MIT',
    installCommand: 'npx skills add sickn33/agentic-awesome-skills',
    primaryTag: '50.6K Stars • 3,000+ Skills',
    tags: ['Catalog', 'Data & AI', 'MCP', 'MIT'],
    compatibleAgents: ['Claude Code', 'Codex', 'Cursor', 'Gemini CLI', 'Antigravity'],
    formatLabel: 'GitHub Repo (MIT)',
    languageLabel: 'English',
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent:
      'Nhờ cơ chế tìm kiếm chọn lọc (local catalog discovery), bạn tránh được lỗi nạp quá tải ngữ cảnh cho AI.',
    benefitNote: 'Mở khóa link GitHub chính thức (~50.6K Stars) bằng 10 VNE Points.',
    useCases: [
      'Tìm nhanh kỹ năng phù hợp cho bài toán dữ liệu, tự động hóa hoặc lập trình.',
      'Xem trước kế hoạch thực thi (plan preview) trước khi Agent sửa tệp.',
    ],
    pros: [
      'Quy mô cực lớn (~50.6K Stars) nhưng có công cụ lọc chọn lọc thông minh.',
    ],
    limits: [
      'Với các bài toán học thuật đặc thù, nên ưu tiên các bộ skill chuyên ngành NCKH.',
    ],
    steps: [
      'Mở khóa bằng 10 VNE Points để xem link GitHub `sickn33/agentic-awesome-skills`.',
      'Cài đặt qua `npx skills add sickn33/agentic-awesome-skills`.',
      'Dùng lệnh tìm kiếm để nạp đúng 2–3 skill cần thiết cho phiên làm việc.',
    ],
    faqs: [
      {
        q: 'Cài kho 3,000+ skill có làm chậm AI Agent không?',
        a: 'Không nếu bạn dùng trình tìm kiếm danh mục cục bộ (AAS Core) để chỉ nạp đúng các skill khớp với yêu cầu hiện tại.',
      },
    ],
    samplePrompt:
      'Search the local agentic skills catalog for data profiling, SQL query optimization, and automated report generation, preview the execution plan, and run step by step.',
  },
  {
    slug: 'phuryn-pm-skills',
    title: 'PM Skills Marketplace (100+ Product Strategy & Growth)',
    categorySlug: 'career-productivity',
    categoryName: 'Nghề nghiệp, Sáng tạo & Năng suất',
    costType: 'opensource',
    pointsCost: 10,
    difficulty: 'Cơ bản',
    shortDesc:
      'Kho Product Management Skills nổi tiếng nhất GitHub (~28.4K Stars, MIT): Discovery, viết PRD, User Stories, Định vị & Tăng trưởng.',
    summary:
      'Trang bị cho sinh viên Quản trị/Kinh tế số, Product Manager và Founder hơn 100 kỹ năng thực chiến từ ý tưởng đến ra mắt sản phẩm.',
    tldrAnswer:
      'PM Skills Marketplace (phuryn/pm-skills, ~28.400+ GitHub Stars, giấy phép MIT) cung cấp hơn 100 kỹ năng Quản trị Sản phẩm (Product Management) từ nghiên cứu người dùng (Discovery), viết tài liệu PRD, ưu tiên tính năng đến chiến lược ra mắt sản phẩm.',
    authorOrg: 'Paweł Huryn (phuryn)',
    sourceRepo: 'phuryn/pm-skills',
    sourceUrl: 'https://github.com/phuryn/pm-skills',
    githubStars: '28,400+',
    license: 'MIT',
    installCommand: 'npx skills add phuryn/pm-skills',
    primaryTag: '28.4K Stars • PM',
    tags: ['Product Management', 'PRD', 'Startup', 'Strategy', 'MIT'],
    compatibleAgents: ['Claude Code', 'Antigravity', 'Cursor', 'Gemini Skills', 'ChatGPT Projects'],
    formatLabel: 'GitHub Repo (MIT)',
    languageLabel: 'English',
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent:
      'Sinh viên làm đồ án Khởi nghiệp (Startup Pitch) hoặc thi Product Case Competition có thể dùng bộ skill này để viết PRD và phân tích đối thủ cực chuẩn.',
    benefitNote: 'Mở khóa link GitHub chính thức (~28.4K Stars) bằng 10 VNE Points.',
    useCases: [
      'Nghiên cứu nhu cầu khách hàng (Customer Discovery) và xây dựng Value Proposition.',
      'Viết tài liệu đặc tả sản phẩm (PRD), User Stories và bảng ưu tiên RICE/ICE.',
      'Lập chiến lược Go-to-Market cho sản phẩm số mới.',
    ],
    pros: [
      'Chuẩn mực thực tế từ chuyên gia Product Management quốc tế, dễ dùng trên cả bản Web.',
    ],
    limits: [
      'Cần nhập bối cảnh thị trường và đối tượng người dùng cụ thể tại Việt Nam.',
    ],
    steps: [
      'Mở khóa bằng 10 VNE Points để xem link GitHub `phuryn/pm-skills`.',
      'Cài qua CLI hoặc copy `SKILL.md` vào ChatGPT Projects / Gemini Skills.',
      'Chạy quy trình từ Discovery đến viết PRD cho dự án của bạn.',
    ],
    faqs: [
      {
        q: 'Người không học IT có dùng PM Skills để làm đồ án kinh doanh được không?',
        a: 'Hoàn toàn được. Hơn 70% kỹ năng trong kho tập trung vào tư duy kinh doanh, phân tích thị trường, chiến lược sản phẩm và trải nghiệm người dùng.',
      },
    ],
    samplePrompt:
      'Act as a Senior Product Manager. Guide me through Customer Discovery, define the Value Proposition Canvas, and draft a concise PRD with success metrics for [PRODUCT IDEA].',
  },
  {
    slug: 'remotion-video-skills',
    title: 'Remotion Official Video Skills (Video Bài giảng & Biểu đồ động)',
    categorySlug: 'career-productivity',
    categoryName: 'Nghề nghiệp, Sáng tạo & Năng suất',
    costType: 'opensource',
    pointsCost: 10,
    difficulty: 'Trung bình',
    shortDesc:
      'Skill chính chủ từ Remotion (~8.48K Stars) giúp AI Agent lập trình video bài giảng, biểu đồ chuyển động và phụ đề tự động bằng React.',
    summary:
      'Giải pháp đột phá cho giảng viên, nhà sáng tạo nội dung giáo dục và kỹ sư muốn xuất video MP4 sắc nét trực tiếp từ code React.',
    tldrAnswer:
      'Remotion Official Video Skills (remotion-dev/skills, ~8.480+ GitHub Stars) là bộ kỹ năng chính chủ dạy AI Agent dựng video bài giảng, hoạt họa biểu đồ số liệu và phụ đề đồng bộ bằng React + TypeScript rồi render ra file MP4 chuyên nghiệp.',
    authorOrg: 'Remotion Official',
    sourceRepo: 'remotion-dev/skills',
    sourceUrl: 'https://github.com/remotion-dev/skills',
    githubStars: '8,480+',
    license: 'Open Source',
    installCommand: 'npx skills add remotion-dev/skills',
    primaryTag: '8.48K Stars • Video',
    tags: ['Remotion', 'Video Lecture', 'Captions', 'React'],
    compatibleAgents: ['Claude Code', 'Antigravity', 'Cursor'],
    formatLabel: 'GitHub Repo (SKILL.md)',
    languageLabel: 'English (React/TS)',
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent:
      'Giảng viên và sinh viên truyền thông có thể dùng để tạo video giải thích biểu đồ kinh tế hoặc video giới thiệu đồ án cực kỳ chuyên nghiệp.',
    benefitNote: 'Mở khóa link GitHub chính chủ Remotion (~8.48K Stars) bằng 10 VNE Points.',
    useCases: [
      'Tạo video hoạt họa giải thích khái niệm kinh tế, tài chính và công nghệ.',
      'Tự động đồng bộ phụ đề (Captions) và biểu đồ chuyển động theo dữ liệu thật.',
    ],
    pros: [
      'Chính chủ Remotion cập nhật, tránh lỗi animation giật lag khi AI viết code video.',
    ],
    limits: [
      'Cần Node.js và FFmpeg trên máy để render xuất file video MP4.',
    ],
    steps: [
      'Mở khóa bằng 10 VNE Points để xem link GitHub `remotion-dev/skills`.',
      'Cài đặt `npx skills add remotion-dev/skills` trong dự án Remotion.',
      'Mô tả kịch bản video bài giảng để AI dựng từng scene React.',
    ],
    faqs: [
      {
        q: 'Skill này có tạo được phụ đề tự động cho video bài giảng không?',
        a: 'Có. Bộ skill tích hợp sẵn hướng dẫn render và tạo hiệu ứng hoạt họa phụ đề (captions) chuẩn xác.',
      },
    ],
    samplePrompt:
      'Using Remotion best-practices skills, create a 30-second 1080p animated explainer video scene illustrating compound interest growth with smooth spring transitions and synchronized captions.',
  },
  {
    slug: 'proficiently-resume-career-skills',
    title: 'ATS Resume Tailoring & Career Interview Prep',
    categorySlug: 'career-productivity',
    categoryName: 'Nghề nghiệp, Sáng tạo & Năng suất',
    costType: 'opensource',
    pointsCost: 10,
    difficulty: 'Cơ bản',
    shortDesc:
      'Tối ưu CV theo từng mô tả công việc (JD) chuẩn hệ thống lọc ATS, viết Cover Letter và luyện phỏng vấn STAR không bịa đặt số liệu.',
    summary:
      'Kết hợp `proficientlyjobs/proficiently-claude-skills` (~477 Stars) và `amanattar/resume-tailoring-skill` (MIT) dành cho sinh viên sắp tốt nghiệp & người đi làm.',
    tldrAnswer:
      'ATS Resume Tailoring & Career Prep kết hợp hai kho kỹ năng uy tín (proficiently-claude-skills và resume-tailoring-skill, MIT) giúp sinh viên và ứng viên đối chiếu CV gốc với tin tuyển dụng (JD), tối ưu từ khóa vượt lọc ATS và luyện trả lời phỏng vấn STAR trung thực.',
    authorOrg: 'Proficiently & Aman Attar',
    sourceRepo: 'proficientlyjobs/proficiently-claude-skills',
    sourceUrl: 'https://github.com/proficientlyjobs/proficiently-claude-skills',
    githubStars: '477+ & 136+',
    license: 'MIT / Open Source',
    installCommand: 'npx skills add amanattar/resume-tailoring-skill',
    primaryTag: 'CV & Interview',
    tags: ['Resume', 'CV ATS', 'Cover Letter', 'STAR Interview'],
    compatibleAgents: ['Claude Code', 'Antigravity', 'Gemini Skills', 'ChatGPT Projects'],
    formatLabel: 'GitHub Repos (SKILL.md)',
    languageLabel: 'English / Bilingual',
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent:
      'Sinh viên năm cuối nên chuẩn bị 1 file CV gốc ghi đầy đủ thành tích thực tế, sau đó dùng skill này tinh chỉnh riêng cho từng vị trí thực tập/việc làm.',
    benefitNote: 'Mở khóa link cả 2 repo hướng dẫn CV & phỏng vấn bằng 10 VNE Points.',
    useCases: [
      'Chấm điểm mức độ khớp giữa CV hiện tại và Job Description (JD) mục tiêu.',
      'Viết lại các gạch đầu dòng kinh nghiệm theo công thức Action – Metric – Result.',
      'Mô phỏng phỏng vấn hành vi theo phương pháp STAR và viết Cover Letter.',
    ],
    pros: [
      'Cấm tuyệt đối việc tự bịa đặt số liệu hay kinh nghiệm không có thật trong CV.',
    ],
    limits: [
      'Cần cung cấp thông tin thành tích thật của bản thân để AI trình bày sắc nét.',
    ],
    steps: [
      'Mở khóa bằng 10 VNE Points để xem link GitHub `proficiently-claude-skills` và `resume-tailoring-skill`.',
      'Nạp `SKILL.md` vào Gemini Skills, ChatGPT Projects hoặc Claude.',
      'Gửi kèm CV gốc và link/nội dung JD vị trí muốn ứng tuyển.',
    ],
    faqs: [
      {
        q: 'Chuẩn ATS khi viết CV nghĩa là gì?',
        a: 'ATS (Applicant Tracking System) là phần mềm lọc hồ sơ tự động của nhà tuyển dụng. Skill giúp trình bày CV 1 cột sạch sẽ, đúng từ khóa chuyên môn để không bị máy đọc lỗi.',
      },
    ],
    samplePrompt:
      'Compare my master CV against this Job Description (JD), score my fit, rewrite bullet points using Action-Metric-Result without inventing any facts, and prepare 5 STAR behavioral interview questions.',
  },
  {
    slug: 'composio-awesome-claude-skills',
    title: 'Composio Awesome Claude Skills (80.7K Stars Mega Directory)',
    categorySlug: 'career-productivity',
    categoryName: 'Nghề nghiệp, Sáng tạo & Năng suất',
    costType: 'opensource',
    pointsCost: 10,
    difficulty: 'Cơ bản',
    shortDesc:
      'Danh mục Claude Skills lớn bậc nhất GitHub (~80.7K Stars) tổng hợp công cụ tự động hóa văn phòng, Notion, Workspace, nghiên cứu & năng suất.',
    summary:
      'Kho tuyển chọn hàng đầu của ComposioHQ giúp cá nhân, giảng viên và đội nhóm tìm đúng kỹ năng tự động hóa công việc hằng ngày.',
    tldrAnswer:
      'Composio Awesome Claude Skills (ComposioHQ/awesome-claude-skills, ~80.700+ GitHub Stars) là một trong những thư mục tuyển chọn Agent Skills lớn nhất trên GitHub, tổng hợp các kỹ năng và công cụ kết nối Notion, Google Workspace, Slack, nghiên cứu và năng suất cá nhân.',
    authorOrg: 'ComposioHQ',
    sourceRepo: 'ComposioHQ/awesome-claude-skills',
    sourceUrl: 'https://github.com/ComposioHQ/awesome-claude-skills',
    githubStars: '80,700+',
    license: 'Open Source',
    installCommand: 'git clone https://github.com/ComposioHQ/awesome-claude-skills.git',
    primaryTag: '80.7K Stars #1 Dir',
    tags: ['Productivity', 'Workspace', 'Automation', 'Awesome List'],
    compatibleAgents: ['Claude Code', 'Claude Web', 'Antigravity', 'Cursor', 'Gemini Skills'],
    formatLabel: 'GitHub Curated Directory',
    languageLabel: 'English',
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent:
      'Bookmark repo này như một cuốn danh bạ mỗi khi bạn muốn tìm skill kết nối AI với Google Docs, Notion hoặc tự động hóa lịch học.',
    benefitNote: 'Mở khóa link GitHub (~80.7K Stars) bằng 10 VNE Points.',
    useCases: [
      'Tìm nhanh các skill tự động hóa Google Workspace, Notion và ghi chú công việc.',
      'Khám phá các bộ workflow cộng đồng đã được kiểm duyệt độ phổ biến.',
    ],
    pros: [
      'Hơn 80.700 sao trên GitHub, cập nhật liên tục các công cụ năng suất mới.',
    ],
    limits: [
      'Là danh mục liên kết tổng hợp; bạn cần mở từng skill con để lấy file `SKILL.md` cụ thể.',
    ],
    steps: [
      'Mở khóa bằng 10 VNE Points để truy cập `ComposioHQ/awesome-claude-skills`.',
      'Chọn nhóm công việc (Productivity, Writing, Research, Office).',
      'Copy file `SKILL.md` của công cụ bạn thích vào Gemini, ChatGPT hoặc Claude.',
    ],
    faqs: [
      {
        q: 'Người không biết lập trình có khai thác được kho 80.7K Stars này không?',
        a: 'Có. Rất nhiều skill trong danh mục chỉ là file hướng dẫn Markdown (`SKILL.md`) dùng trực tiếp trên Gemini Skills, ChatGPT Projects và Claude Web.',
      },
    ],
    samplePrompt:
      'Act as my daily academic & productivity workflow assistant: organize this week’s lecture prep, paper deadlines, and meeting notes into a prioritized action matrix.',
  },

  // ============================================================================
  // 5. BATCH 4: DEDICATED POWERPOINT & SLIDE DESIGN SKILLS (8 NEW + 1 MOVED)
  // ============================================================================
  {
    slug: 'zarazhangrui-frontend-slides',
    title: 'Frontend Slides (Slide Trình chiếu Web Sắc nét)',
    categorySlug: 'powerpoint-slides',
    categoryName: 'Thiết kế PowerPoint & Slide',
    costType: 'opensource',
    pointsCost: 10,
    difficulty: 'Cơ bản',
    shortDesc:
      'Kho Skill làm slide nổi tiếng nhất GitHub (~33.3K Stars, MIT): biến AI Agent thành nhà thiết kế slide tương tác đẹp chuẩn tạp chí ngay trên trình duyệt.',
    summary:
      'Khai thác sức mạnh HTML/CSS của AI Agent để tạo bộ slide thuyết trình có hoạt họa mượt, responsive và xuất ra file tự chạy độc lập.',
    tldrAnswer:
      'Frontend Slides (zarazhangrui/frontend-slides, ~33.300+ GitHub Stars, giấy phép MIT) là bộ kỹ năng thiết kế slide phổ biến nhất trên GitHub, giúp AI Agent tạo ra các bài thuyết trình HTML/CSS chuẩn thẩm mỹ tạp chí, mượt mà trên mọi màn hình mà không cần cài phần mềm phức tạp.',
    authorOrg: 'Zara Zhang (zarazhangrui)',
    sourceRepo: 'zarazhangrui/frontend-slides',
    sourceUrl: 'https://github.com/zarazhangrui/frontend-slides',
    githubStars: '33,300+',
    license: 'MIT',
    installCommand: 'npx skills add zarazhangrui/frontend-slides',
    primaryTag: '33.3K Stars • Slides',
    tags: ['Slides', 'Presentation', 'HTML Deck', 'MIT'],
    compatibleAgents: ['Claude Code', 'Antigravity', 'Cursor', 'Codex', 'Gemini Skills'],
    formatLabel: 'GitHub Repo (MIT)',
    languageLabel: 'English / Multilingual',
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent:
      'Rất phù hợp cho sinh viên và giảng viên muốn làm bài thuyết trình ấn tượng, có hiệu ứng chuyển cảnh mượt và mở trực tiếp bằng Chrome/Edge.',
    benefitNote: 'Mở khóa link GitHub chính thức (~33.3K Stars) bằng 10 VNE Points.',
    useCases: [
      'Thiết kế Pitch Deck khởi nghiệp, slide giới thiệu dự án hoặc bài giảng tương tác.',
      'Chuyển đổi nội dung báo cáo dài thành slide cô đọng, giàu phân cấp thị giác.',
    ],
    pros: [
      'Hơn 33.300 sao trên GitHub, loại bỏ hoàn toàn kiểu slide chữ dày đặc nhàm chán.',
    ],
    limits: [
      'Đầu ra mặc định là file HTML trình chiếu trên web (có thể in ra PDF hoặc kết hợp skill xuất PPTX).',
    ],
    steps: [
      'Mở khóa bằng 10 VNE Points để xem link GitHub `zarazhangrui/frontend-slides`.',
      'Cài qua `npx skills add zarazhangrui/frontend-slides` hoặc nạp `SKILL.md` vào Gemini/Claude.',
      'Nhập chủ đề, số lượng slide và phong cách màu sắc để AI tạo deck.',
    ],
    faqs: [
      {
        q: 'Làm sao để chia sẻ slide HTML tạo bởi Frontend Slides cho người khác xem?',
        a: 'File đầu ra thường là một tệp HTML duy nhất tự chứa (self-contained), bạn có thể gửi qua Zalo/Email để mở thẳng bằng trình duyệt hoặc xuất sang PDF.',
      },
    ],
    samplePrompt:
      'Using frontend-slides design principles, create a 12-slide editorial presentation for [TOPIC] with bold typography, crisp visual hierarchy, key stat callouts, and zero bullet-point clutter.',
  },
  {
    slug: 'huashu-design-pptx',
    title: 'Huashu Design: Thiết kế PPTX Chỉnh sửa được & 92 Style',
    categorySlug: 'powerpoint-slides',
    categoryName: 'Thiết kế PowerPoint & Slide',
    costType: 'opensource',
    pointsCost: 10,
    difficulty: 'Trung bình',
    shortDesc:
      'Skill thiết kế đa năng (~31.3K Stars, MIT) với thư viện 92 phong cách có ảnh mẫu, hỗ trợ xuất PowerPoint (.pptx) chỉnh sửa trực tiếp & Infographic.',
    summary:
      'Cho phép người dùng chọn 3 trong 6 hướng thiết kế trước khi xuất ra file PowerPoint `.pptx` có thể chỉnh sửa từng khung chữ và hình ảnh.',
    tldrAnswer:
      'Huashu Design (alchaincyf/huashu-design, ~31.300+ GitHub Stars, giấy phép MIT) cung cấp thư viện 92 phong cách thị giác cùng quy trình tạo bài thuyết trình PowerPoint (.pptx) chỉnh sửa được hoàn toàn, kèm Infographic và sơ đồ minh họa.',
    authorOrg: 'alchaincyf (Open Source)',
    sourceRepo: 'alchaincyf/huashu-design',
    sourceUrl: 'https://github.com/alchaincyf/huashu-design',
    githubStars: '31,300+',
    license: 'MIT',
    installCommand: 'npx skills add alchaincyf/huashu-design',
    primaryTag: '31.3K Stars • PPTX',
    tags: ['Editable PPTX', '92 Styles', 'Infographic', 'MIT'],
    compatibleAgents: ['Claude Code', 'Codex', 'Cursor', 'Antigravity'],
    formatLabel: 'GitHub Repo (MIT)',
    languageLabel: 'English / Chinese / Multilingual',
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent:
      'Điểm mạnh nhất là bạn được xem trước nhiều phương án phong cách trước khi chốt render thành file `.pptx` chỉnh sửa được.',
    benefitNote: 'Mở khóa link GitHub chính thức (~31.3K Stars) bằng 10 VNE Points.',
    useCases: [
      'Thiết kế PowerPoint thuyết trình doanh nghiệp, Infographic và slide báo cáo.',
      'Chọn nhanh tông màu và bố cục từ 92 phong cách có sẵn.',
    ],
    pros: [
      'Xuất file `.pptx` chỉnh sửa được từng thành phần thay vì chỉ xuất ảnh tĩnh.',
    ],
    limits: [
      'Tài liệu hướng dẫn gốc có phần song ngữ Anh–Trung; cần yêu cầu AI xuất nội dung slide bằng tiếng Việt/Anh chuẩn.',
    ],
    steps: [
      'Mở khóa bằng 10 VNE Points để xem link GitHub `alchaincyf/huashu-design`.',
      'Cài đặt qua `npx skills add alchaincyf/huashu-design`.',
      'Chọn phong cách từ thư viện 92 mẫu và yêu cầu xuất file `.pptx`.',
    ],
    faqs: [
      {
        q: 'File .pptx xuất ra có sửa lại được chữ trên PowerPoint không?',
        a: 'Có. Bộ skill được thiết kế để tạo ra các đối tượng chữ và khối hình gốc có thể chỉnh sửa trực tiếp trong Microsoft PowerPoint.',
      },
    ],
    samplePrompt:
      'Propose 3 distinct visual directions from the 92-style library for a 10-slide presentation on [TOPIC], then build an editable .pptx deck in Vietnamese/English with clean infographics.',
  },
  {
    slug: 'genspark-genoffice-pptx',
    title: 'GenOffice AI Suite (Tạo & Sửa File .PPTX / .DOCX Local)',
    categorySlug: 'powerpoint-slides',
    categoryName: 'Thiết kế PowerPoint & Slide',
    costType: 'opensource',
    pointsCost: 10,
    difficulty: 'Trung bình',
    shortDesc:
      'Bộ Office mã nguồn mở (~13.2K Stars, Apache-2.0) kèm CLI & Agent Skill giúp AI tạo và chỉnh sửa trực tiếp file PowerPoint (.pptx), Word & Excel.',
    summary:
      'Giải pháp trọn gói của Genspark AI cho phép Claude Code, Cursor và Codex thao tác trực tiếp trên file `.pptx` thật ngay trên máy tính.',
    tldrAnswer:
      'GenOffice (genspark-ai/genoffice, ~13.200+ GitHub Stars, giấy phép Apache-2.0) là bộ ứng dụng văn phòng mã nguồn mở tích hợp CLI và Agent Skill, giúp AI Agent tạo mới và chỉnh sửa trực tiếp các file PowerPoint (.pptx), Word và Excel chạy cục bộ với API Key cá nhân.',
    authorOrg: 'Genspark AI',
    sourceRepo: 'genspark-ai/genoffice',
    sourceUrl: 'https://github.com/genspark-ai/genoffice',
    githubStars: '13,200+',
    license: 'Apache-2.0',
    installCommand: 'git clone https://github.com/genspark-ai/genoffice.git',
    primaryTag: '13.2K Stars • PPTX',
    tags: ['PowerPoint', 'GenOffice', 'BYOK', 'Apache-2.0'],
    compatibleAgents: ['Claude Code', 'Codex', 'Cursor', 'Antigravity'],
    formatLabel: 'GitHub Repo (Apache-2.0)',
    languageLabel: 'English',
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent:
      'Phù hợp cho người dùng muốn có vừa giao diện chỉnh sửa slide trực quan vừa có Agent Skill tự động điền và sửa nội dung `.pptx`.',
    benefitNote: 'Mở khóa link GitHub chính thức (~13.2K Stars, Apache-2.0) bằng 10 VNE Points.',
    useCases: [
      'Tạo mới và chỉnh sửa trực tiếp file `.pptx`, `.docx`, `.xlsx` trên máy Windows/macOS/Linux.',
      'Dùng API Key cá nhân (BYOK) để AI thiết kế lại slide cũ.',
    ],
    pros: [
      'Mã nguồn mở hoàn toàn (Apache-2.0), hỗ trợ đa nền tảng.',
    ],
    limits: [
      'Cần cài đặt ứng dụng hoặc `genoffice` CLI trên máy tính.',
    ],
    steps: [
      'Mở khóa bằng 10 VNE Points để xem link GitHub `genspark-ai/genoffice`.',
      'Cài đặt GenOffice hoặc CLI theo hướng dẫn trong README.',
      'Kết nối API Key cá nhân để tạo/sửa file `.pptx`.',
    ],
    faqs: [
      {
        q: 'GenOffice có miễn phí không?',
        a: 'Có. Phần mềm và Agent Skill đi kèm được phát hành miễn phí theo giấy phép Apache-2.0, bạn tự dùng API Key cá nhân (BYOK).',
      },
    ],
    samplePrompt:
      'Use the genoffice CLI skill to open the existing quarterly-review.pptx, standardize slide typography, add a summary KPI slide, and save the updated .pptx file.',
  },
  {
    slug: 'dashi-ppt-skill',
    title: 'Dashi PPT Skill (Chỉnh sửa Trực tiếp & Xuất PPTX / PDF)',
    categorySlug: 'powerpoint-slides',
    categoryName: 'Thiết kế PowerPoint & Slide',
    costType: 'opensource',
    pointsCost: 10,
    difficulty: 'Cơ bản',
    shortDesc:
      'Skill tạo bài thuyết trình (~11.4K Stars, AGPL-3.0) cho phép chỉnh sửa trực quan ngay trên trình duyệt rồi xuất ra PPTX, PDF hoặc HTML.',
    summary:
      'Giải quyết bài toán khó chịu nhất khi làm slide bằng AI: chỉnh sửa lại từng chi tiết trực tiếp trên trình duyệt trước khi tải file PowerPoint `.pptx`.',
    tldrAnswer:
      'Dashi PPT Skill (chuspeeism/dashi-ppt-skill, ~11.400+ GitHub Stars, giấy phép AGPL-3.0) giúp AI Agent sinh bộ slide theo nhiều chủ đề thẩm mỹ, cho phép bạn tinh chỉnh trực tiếp trên trình duyệt và xuất ra định dạng PowerPoint (.pptx), PDF hoặc HTML.',
    authorOrg: 'chuspeeism (Open Source)',
    sourceRepo: 'chuspeeism/dashi-ppt-skill',
    sourceUrl: 'https://github.com/chuspeeism/dashi-ppt-skill',
    githubStars: '11,400+',
    license: 'AGPL-3.0',
    installCommand: 'npx skills add chuspeeism/dashi-ppt-skill',
    primaryTag: '11.4K Stars • PPTX',
    tags: ['PowerPoint', 'Browser Editor', 'PDF Export', 'PPTX'],
    compatibleAgents: ['Claude Code', 'Antigravity', 'Cursor', 'Codex'],
    formatLabel: 'GitHub Repo (AGPL-3.0)',
    languageLabel: 'English / Multilingual',
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent:
      'Rất tiện cho sinh viên và nhân viên văn phòng muốn xem trước, sửa câu chữ ngay trên web rồi mới xuất file `.pptx` đi nộp.',
    benefitNote: 'Mở khóa link GitHub chính thức (~11.4K Stars) bằng 10 VNE Points.',
    useCases: [
      'Sinh nhanh slide thuyết trình nhiều chủ đề màu sắc và xuất sang `.pptx` / `.pdf`.',
      'Chỉnh sửa trực tiếp nội dung và bố cục trên trình duyệt không cần biết code.',
    ],
    pros: [
      'Hỗ trợ cả 3 đầu ra phổ biến nhất: HTML, PDF và PowerPoint (`.pptx`).',
    ],
    limits: [
      'Giấy phép AGPL-3.0: dùng cá nhân/nội bộ thoải mái, nhưng cần chú ý nếu nhúng vào phần mềm thương mại SaaS.',
    ],
    steps: [
      'Mở khóa bằng 10 VNE Points để xem link GitHub `chuspeeism/dashi-ppt-skill`.',
      'Cài đặt skill via `npx skills add chuspeeism/dashi-ppt-skill`.',
      'Sinh slide, chỉnh sửa trực quan trên trình duyệt và bấm Export PPTX.',
    ],
    faqs: [
      {
        q: 'Dashi PPT Skill có xuất được sang PDF để gửi email không?',
        a: 'Có. Ngoài PowerPoint (.pptx) và HTML, bạn có thể xuất trực tiếp sang PDF chuẩn tỷ lệ 16:9.',
      },
    ],
    samplePrompt:
      'Create a 10-slide presentation on [TOPIC] using a clean corporate light theme with structured comparison cards, ready for browser editing and .pptx/.pdf export.',
  },
  {
    slug: 'academic-pptx-defense',
    title: 'Academic PPTX (Slide Bảo vệ Khóa luận, Luận án & Hội thảo)',
    categorySlug: 'powerpoint-slides',
    categoryName: 'Thiết kế PowerPoint & Slide',
    costType: 'opensource',
    pointsCost: 10,
    difficulty: 'Cơ bản',
    shortDesc:
      'Skill chuyên biệt cho Slide Học thuật (~1.74K Stars, MIT): bảo vệ khóa luận/luận án, báo cáo hội nghị khoa học với Action Titles & chuẩn trích dẫn.',
    summary:
      'Hoạt động song hành cùng `pptx` của Anthropic, áp đặt kỷ luật lập luận học thuật, trình bày bảng biểu và trích dẫn nguồn rõ ràng trên từng slide.',
    tldrAnswer:
      'Academic PPTX Skill (Gabberflast/academic-pptx-skill, ~1.740+ GitHub Stars, giấy phép MIT) chuyên tạo slide bảo vệ khóa luận, luận án tiến sĩ và báo cáo hội thảo khoa học, bắt buộc dùng tiêu đề hành động (Action Titles), kỷ luật trình bày biểu đồ và trích dẫn nguồn chuẩn.',
    authorOrg: 'Gabberflast (Open Source)',
    sourceRepo: 'Gabberflast/academic-pptx-skill',
    sourceUrl: 'https://github.com/Gabberflast/academic-pptx-skill',
    githubStars: '1,740+',
    license: 'MIT',
    installCommand: 'npx skills add Gabberflast/academic-pptx-skill',
    primaryTag: '1.74K Stars • Defense',
    tags: ['Thesis Defense', 'Academic PPTX', 'Conference', 'MIT'],
    compatibleAgents: ['Claude Code', 'Antigravity', 'Cursor', 'Gemini Skills', 'ChatGPT Projects'],
    formatLabel: 'GitHub Repo (MIT)',
    languageLabel: 'English (Academic)',
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: true,
    adviceStudent:
      'Sinh viên chuẩn bị bảo vệ Khóa luận tốt nghiệp hoặc NCS bảo vệ Luận án nên dùng skill này để biến 60 trang Word thành 15 slide bảo vệ súc tích, không bị hội đồng chê "bê nguyên chữ lên slide".',
    benefitNote: 'Mở khóa link GitHub chính thức (~1.74K Stars, MIT) bằng 10 VNE Points.',
    useCases: [
      'Chuyển bản thảo khóa luận, luận văn, luận án thành deck 12–15 slide bảo vệ trước hội đồng.',
      'Thiết kế slide báo cáo hội thảo khoa học quốc tế (Conference Talk) đúng chuẩn trích dẫn.',
    ],
    pros: [
      'Ép dùng Action Titles (tiêu đề slide nêu thẳng kết luận chính) thay vì tiêu đề chung chung như "Kết quả".',
    ],
    limits: [
      'Phát huy tối đa khi kết hợp cùng skill `anthropic-pptx-pdf-academic` để xuất file `.pptx`.',
    ],
    steps: [
      'Mở khóa bằng 10 VNE Points để xem link GitHub `Gabberflast/academic-pptx-skill`.',
      'Cài đặt cùng với `anthropics/skills` (pptx) hoặc copy `SKILL.md` vào Gemini/Claude.',
      'Đính kèm tóm tắt khóa luận/bài báo và yêu cầu dựng bộ slide bảo vệ.',
    ],
    faqs: [
      {
        q: 'Action Title trên slide học thuật là gì?',
        a: 'Thay vì đặt tiêu đề slide là "Kết quả hồi quy", Action Title viết thẳng thông điệp chính: "Niềm tin số làm tăng ý định sử dụng FinTech thêm 34% (p < 0.01)" — giúp hội đồng nắm ý ngay lập tức.',
      },
    ],
    samplePrompt:
      'Transform the attached thesis summary into a 14-slide defense presentation following academic-pptx standards: enforce takeaway Action Titles, clean exhibit callouts, and proper inline source citations on every data slide.',
  },
  {
    slug: 'slides-maker-editable-pptx',
    title: 'Slides Maker: Bài báo → PPTX Native Charts & Animations',
    categorySlug: 'powerpoint-slides',
    categoryName: 'Thiết kế PowerPoint & Slide',
    costType: 'opensource',
    pointsCost: 10,
    difficulty: 'Trung bình',
    shortDesc:
      'Chuyển bài báo, code và tài liệu thành file PPTX chỉnh sửa gốc (~715 Stars, MIT): có biểu đồ Native, công thức toán, Speaker Notes & Animation.',
    summary:
      'Tích hợp quy trình tự kiểm duyệt (critic review) trước khi xuất file PowerPoint, hỗ trợ cả hiệu ứng bấm chuột và ghi chú diễn giả.',
    tldrAnswer:
      'Slides Maker (addsumtech/slides_maker, ~715+ GitHub Stars, giấy phép MIT) biến bài báo khoa học, mã nguồn hoặc tài liệu kỹ thuật thành file PowerPoint (.pptx) chỉnh sửa gốc hoàn toàn, bao gồm biểu đồ native, công thức toán học, ghi chú diễn giả (Speaker Notes) và hiệu ứng click-build.',
    authorOrg: 'addsumtech (Open Source)',
    sourceRepo: 'addsumtech/slides_maker',
    sourceUrl: 'https://github.com/addsumtech/slides_maker',
    githubStars: '715+',
    license: 'MIT',
    installCommand: 'npx skills add addsumtech/slides_maker',
    primaryTag: '715 Stars • Native PPTX',
    tags: ['Native Charts', 'Equations', 'Speaker Notes', 'MIT'],
    compatibleAgents: ['Claude Code', 'Codex', 'Antigravity', 'Cursor'],
    formatLabel: 'GitHub Repo (MIT)',
    languageLabel: 'English',
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: true,
    adviceStudent:
      'Cực kỳ hữu ích cho giảng viên và nghiên cứu sinh cần chèn công thức toán/kinh tế lượng và biểu đồ số liệu chỉnh sửa được vào PowerPoint.',
    benefitNote: 'Mở khóa link GitHub chính thức (~715 Stars, MIT) bằng 10 VNE Points.',
    useCases: [
      'Chuyển bài báo PDF hoặc tài liệu kỹ thuật thành slide bài giảng có Speaker Notes.',
      'Tạo biểu đồ PowerPoint native (sửa được số liệu trong Excel nhúng) và công thức toán.',
    ],
    pros: [
      'Có bước independent critic review tự bắt lỗi bố cục trước khi bàn giao file `.pptx`.',
    ],
    limits: [
      'Cần môi trường chạy script Python/Node để sinh file `.pptx` hoàn chỉnh.',
    ],
    steps: [
      'Mở khóa bằng 10 VNE Points để xem link GitHub `addsumtech/slides_maker`.',
      'Cài đặt qua `npx skills add addsumtech/slides_maker`.',
      'Cung cấp file bài báo hoặc tài liệu nguồn để xuất deck `.pptx`.',
    ],
    faqs: [
      {
        q: 'Skill này có tạo sẵn ghi chú thuyết trình (Speaker Notes) cho từng slide không?',
        a: 'Có. Mỗi slide xuất ra đều có thể kèm phần Speaker Notes chi tiết để giảng viên hoặc sinh viên luyện tập trước khi trình bày.',
      },
    ],
    samplePrompt:
      'Convert this research paper into a 12-slide editable .pptx presentation with native PowerPoint charts, clean mathematical equations, click-build animations, and concise speaker notes for each slide.',
  },
  {
    slug: 'consulting-mck-ppt-design',
    title: 'Consulting PPT Design System (70 Layouts chuẩn McKinsey / BCG)',
    categorySlug: 'powerpoint-slides',
    categoryName: 'Thiết kế PowerPoint & Slide',
    costType: 'opensource',
    pointsCost: 10,
    difficulty: 'Trung bình',
    shortDesc:
      'Hệ thống thiết kế PowerPoint chuẩn công ty tư vấn (~356+ Stars, Apache-2.0 & MIT): 70 mẫu layout, nguyên lý Kim tự tháp & Storyline.',
    summary:
      'Kết hợp `likaku/Mck-ppt-design-skill` (70 layout `python-pptx`) và `andreworia/claude-powerpoint-skills` (12 skill tư vấn chiến lược).',
    tldrAnswer:
      'Consulting PPT Design System kết hợp hai kho kỹ năng (likaku/Mck-ppt-design-skill và andreworia/claude-powerpoint-skills) cung cấp 70 mẫu layout PowerPoint chuẩn McKinsey/BCG cùng 12 quy tắc xây dựng Storyline, chọn biểu đồ và Action Titles thuyết phục ban lãnh đạo.',
    authorOrg: 'likaku & Andrew Oria',
    sourceRepo: 'likaku/Mck-ppt-design-skill',
    sourceUrl: 'https://github.com/likaku/Mck-ppt-design-skill',
    githubStars: '356+ & 28+',
    license: 'Apache-2.0 / MIT',
    installCommand: 'npx skills add likaku/Mck-ppt-design-skill',
    primaryTag: '70 Consulting Layouts',
    tags: ['McKinsey Style', 'Consulting Deck', 'python-pptx', 'Apache-2.0'],
    compatibleAgents: ['Claude Code', 'Antigravity', 'Cursor', 'Gemini Skills'],
    formatLabel: 'GitHub Repos (Apache-2.0/MIT)',
    languageLabel: 'English / Multilingual',
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent:
      'Sinh viên Kinh tế, Tài chính, Marketing thi giải Case Study (như HSBC, L’Oréal, Nielsen) nên dùng bộ 70 layout này để trình bày slide sắc nét chuẩn consulting.',
    benefitNote: 'Mở khóa link cả 2 repo thiết kế slide consulting bằng 10 VNE Points.',
    useCases: [
      'Thiết kế slide báo cáo chiến lược kinh doanh, phân tích thị trường và đề xuất giải pháp.',
      'Áp dụng cấu trúc Kim tự tháp (Pyramid Principle) và chọn đúng loại biểu đồ (Waterfall, Mekko, Matrix).',
    ],
    pros: [
      '70 mẫu layout phẳng (flat design) dùng `python-pptx`, cực kỳ sạch sẽ và chuyên nghiệp.',
    ],
    limits: [
      'Cần dữ liệu và thông điệp rõ ràng; tránh nhồi nhét quá nhiều chữ vào 1 khung.',
    ],
    steps: [
      'Mở khóa bằng 10 VNE Points để xem link GitHub `likaku/Mck-ppt-design-skill` và `andreworia/claude-powerpoint-skills`.',
      'Cài đặt skill vào Claude Code/Antigravity hoặc nạp `SKILL.md` vào Gemini/ChatGPT.',
      'Chọn các layout phù hợp (2x2 Matrix, Waterfall, Timeline) và xuất `.pptx`.',
    ],
    faqs: [
      {
        q: 'Bộ 70 layout này có phù hợp cho báo cáo doanh nghiệp Việt Nam không?',
        a: 'Rất phù hợp. Phong cách Flat Design, bảng so sánh 2x2 và biểu đồ dữ liệu chuẩn McKinsey/BCG là ngôn ngữ trình bày phổ biến nhất tại các tập đoàn và công ty tư vấn.',
      },
    ],
    samplePrompt:
      'Structure a 10-slide consulting strategy deck using the Pyramid Principle and McKinsey-style flat layouts: Executive Summary (SCQA), market sizing exhibit, 2x2 strategic matrix, and implementation roadmap.',
  },
  {
    slug: 'brand-docs-pptx-templates',
    title: 'BrandDocs & Marp Slides (Giữ nguyên Template PPTX Trường/Công ty)',
    categorySlug: 'powerpoint-slides',
    categoryName: 'Thiết kế PowerPoint & Slide',
    costType: 'opensource',
    pointsCost: 10,
    difficulty: 'Cơ bản',
    shortDesc:
      'Học đúng file Template PowerPoint (.pptx) có sẵn của trường/công ty để sinh slide đúng nhận diện (~307+ Stars, MIT) + Marp Markdown Slides.',
    summary:
      'Kết hợp `ferdinandobons/brand-docs` (học template `.pptx/.docx/.xlsx` sẵn có) và `robonuggets/marp-slides` (22 mẫu Marp deck).',
    tldrAnswer:
      'BrandDocs & Marp Slides kết hợp ferdinandobons/brand-docs (~307 Stars, MIT) và robonuggets/marp-slides (~336 Stars), giúp AI Agent học cấu trúc file PowerPoint mẫu của trường đại học hoặc doanh nghiệp để xuất slide mới giữ nguyên logo, font chữ và màu sắc nhận diện.',
    authorOrg: 'Ferdinandobons & RoboNuggets',
    sourceRepo: 'ferdinandobons/brand-docs',
    sourceUrl: 'https://github.com/ferdinandobons/brand-docs',
    githubStars: '307+ & 336+',
    license: 'MIT',
    installCommand: 'npx skills add ferdinandobons/brand-docs',
    primaryTag: 'Keep Brand Template',
    tags: ['PPTX Template', 'Brand Kit', 'Marp Slides', 'MIT'],
    compatibleAgents: ['Claude Code', 'Codex', 'Antigravity', 'Cursor'],
    formatLabel: 'GitHub Repos (MIT)',
    languageLabel: 'English',
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent:
      'Khi trường hoặc công ty bắt buộc dùng đúng Slide Master (template có logo sẵn), hãy dùng BrandDocs để AI không tự ý phá hỏng bố cục gốc.',
    benefitNote: 'Mở khóa link cả 2 repo BrandDocs & Marp Slides bằng 10 VNE Points.',
    useCases: [
      'Điền nội dung mới vào file template `.pptx` có sẵn logo và font chuẩn của cơ quan/trường học.',
      'Chuyển nhanh ghi chú Markdown thành slide thuyết trình bằng Marp CLI.',
    ],
    pros: [
      'Bảo toàn 100% nhận diện thương hiệu (Slide Master, font, bảng màu) của file mẫu.',
    ],
    limits: [
      'Cần cung cấp 1 file `.pptx` mẫu sạch (Slide Master rõ ràng) làm đầu vào.',
    ],
    steps: [
      'Mở khóa bằng 10 VNE Points để xem link GitHub `ferdinandobons/brand-docs` và `robonuggets/marp-slides`.',
      'Cài đặt `npx skills add ferdinandobons/brand-docs` vào dự án.',
      'Đưa file `template.pptx` vào thư mục và yêu cầu AI sinh bộ slide mới theo đúng mẫu đó.',
    ],
    faqs: [
      {
        q: 'BrandDocs có giữ được logo và chân trang (footer) trong Slide Master cũ không?',
        a: 'Có. Skill phân tích cấu trúc XML của file `.pptx` mẫu trước khi điền nội dung mới, giúp giữ nguyên Slide Master, logo và bảng màu.',
      },
    ],
    samplePrompt:
      'Inspect our corporate/university template.pptx Slide Master styles and layouts, then generate a 12-slide presentation on [TOPIC] that strictly preserves all brand fonts, colors, and master layouts.',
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
  'data-science-ai': 'Data Science, AI & Visualization',
  'career-productivity': 'Career, Presentation & Productivity',
  'powerpoint-slides': 'PowerPoint & Slide Design',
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

  // ============================================================================
  // 3. BATCH 2: STUDENTS, TEACHERS, LECTURERS & RESEARCHERS (EN TRANSLATIONS)
  // ============================================================================
  'phd-proposal-review': {
    title: 'PhD Research Proposal Stress-Test (Q1 Standard)',
    shortDesc:
      'Evaluates and stress-tests doctoral research proposals across Research Gap, Research Questions, Conceptual Model, and Methodology.',
    summary:
      'Exclusive Make-in-VNE SKILL.md .zip bundle calibrated to Q1 journal standards for doctoral candidates preparing for proposal defense.',
    tldrAnswer:
      'PhD Research Proposal Stress-Test (phd-proposal-review.zip) by VNEconomics audits doctoral proposals against Scopus Q1 rigor, checking coherence from Research Gap to Research Questions, Conceptual Model, and empirical feasibility.',
    primaryTag: 'PhD Proposal',
    tags: ['PhD Proposal', 'Scopus Q1', 'Research Design', 'Make-in-VNE'],
    formatLabel: '.ZIP Pack + SKILL.md',
    languageLabel: 'English & Bilingual',
    adviceStudent:
      'Run this skill at least two weeks before proposal defense to catch moderator/endogeneity blind spots early.',
    benefitNote: 'Unlock phd-proposal-review.zip with 10 VNE Points ($0 real money).',
    useCases: [
      'Audit alignment across Research Gap, Research Questions, and Conceptual Model.',
      'Spot committee vulnerabilities around Endogeneity or Common Method Bias.',
      'Generate mock defense questions with strong response strategies.',
    ],
    pros: ['Packaged as a clean .zip SKILL.md compatible with Gemini Skills, ChatGPT Projects, and Claude.'],
    limits: ['Requires full theoretical framing and planned sampling design in the proposal.'],
    steps: [
      'Unlock with 10 VNE Points and download phd-proposal-review.zip.',
      'Extract SKILL.md into Claude Skills, Gemini Skills, or ChatGPT Projects.',
      'Attach your doctoral proposal draft and run the stress-test.',
    ],
    faqs: [
      {
        q: 'How does this differ from Q1 Doctoral Dissertation?',
        a: 'PhD Proposal Review focuses specifically on the proposal stage (gap justification, feasibility, model design), whereas Q1 Doctoral Dissertation covers full chapters and journal peer-review responses.',
      },
    ],
  },
  'imbad-academic-research-skills': {
    title: 'Academic Research Pipeline (Research -> Write -> Review)',
    shortDesc:
      'Top-starred research suite (~59.1K Stars): Socratic planning (/ars-plan), personal voice calibration, and anti-hallucination citation gates.',
    summary:
      'Complete 5-stage academic lifecycle for researchers: Research -> Write -> Review -> Revise -> Finalize.',
    tldrAnswer:
      'Academic Research Pipeline (Imbad0202/academic-research-skills, ~59,100+ GitHub Stars) equips AI agents with a 5-stage scholarly workflow featuring Socratic dialogue planning (/ars-plan), style calibration, and strict anti-hallucination blocking gates.',
    primaryTag: '59.1K Stars',
    tags: ['Academic Pipeline', 'Socratic Plan', 'Anti-Hallucination', 'PhD'],
    languageLabel: 'English (Academic)',
    adviceStudent:
      'Start every new paper with `/ars-plan` so the agent challenges and sharpens your thesis before drafting.',
    benefitNote: 'Unlock the official GitHub link (~59.1K Stars) and CLI command with 10 VNE Points.',
    useCases: [
      'Plan scholarly papers through Socratic questioning.',
      'Enforce citation verification and preserve your authentic academic voice.',
    ],
    pros: ['Strict blocking gates prevent fabricated statistics and references.'],
    limits: ['Multi-step workflow suited for full papers and theses rather than short essays.'],
    steps: [
      'Unlock with 10 VNE Points to access `Imbad0202/academic-research-skills`.',
      'Install via `npx skills add Imbad0202/academic-research-skills` or copy SKILL.md.',
      'Run the planning step before generating manuscript prose.',
    ],
    faqs: [
      {
        q: 'Can undergraduate students use this for senior theses?',
        a: 'Yes. Students can apply the Socratic outlining and literature coherence checks to their literature review chapters.',
      },
    ],
  },
  'k-dense-scientific-writer': {
    title: 'Scientific Writer & LaTeX Citation Pipeline (K-Dense AI)',
    shortDesc:
      'General-purpose scientific writer (~2.6K Stars, MIT) by K-Dense AI combining literature extraction, verified citations, and LaTeX output.',
    summary:
      'Streamlines scholarly manuscript composition, synthesis, and verifiable bibliography management.',
    tldrAnswer:
      'Scientific Writer (K-Dense-AI/claude-scientific-writer, ~2,600+ GitHub Stars, MIT license) integrates real-time literature extraction, verified citation management, and LaTeX manuscript rendering for researchers and faculty.',
    primaryTag: '2.6K Stars • LaTeX',
    tags: ['Scientific Writer', 'LaTeX', 'Citations', 'MIT'],
    languageLabel: 'English (Academic)',
    adviceStudent:
      'Great for synthesizing multiple primary studies into a structured, well-cited Literature Review.',
    benefitNote: 'Unlock the official MIT GitHub repository link with 10 VNE Points.',
    useCases: [
      'Draft IMRAD scientific manuscripts in clean LaTeX.',
      'Manage and verify scholarly bibliographies.',
    ],
    pros: ['Built by the creators of the 58.9K-star Scientific Agent Skills suite.'],
    limits: ['Requires network search or local PDFs for citation verification.'],
    steps: [
      'Unlock with 10 VNE Points to access `K-Dense-AI/claude-scientific-writer`.',
      'Install the plugin or load writing instructions into your workspace.',
      'Provide outlines and empirical findings to draft the manuscript.',
    ],
    faqs: [
      {
        q: 'How does Scientific Writer differ from the 177 Scientific Agent Skills?',
        a: 'The 177-skill pack focuses on domain tools and data analysis, while Scientific Writer specializes in manuscript composition, citation grounding, and LaTeX editing.',
      },
    ],
  },
  'claude-prism-latex-workspace': {
    title: 'Claude Prism: Offline LaTeX + Python Scientific Workspace',
    shortDesc:
      'Offline-first scientific writing workspace (~1.8K Stars, MIT) uniting LaTeX, Python, and 100+ local research skills.',
    summary:
      'Designed for researchers and faculty handling sensitive or unpublished datasets locally.',
    tldrAnswer:
      'Claude Prism (delibae/claude-prism, ~1,860+ GitHub Stars, MIT license) is an offline-first scientific workspace combining LaTeX, Python, and 100+ research skills running locally to protect unpublished research data.',
    primaryTag: 'LaTeX + Python',
    tags: ['LaTeX', 'Python', 'Offline Research', 'MIT'],
    languageLabel: 'English (Academic)',
    adviceStudent:
      'Ideal for PhD candidates working with confidential survey or proprietary financial datasets locally.',
    benefitNote: 'Unlock the official MIT GitHub link with 10 VNE Points.',
    useCases: [
      'Run Python statistical scripts and embed tables directly into LaTeX.',
      'Manage multi-chapter dissertations offline.',
    ],
    pros: ['Strong data privacy via local offline-first execution.'],
    limits: ['Requires local Python and LaTeX (TeX Live / MiKTeX) installations.'],
    steps: [
      'Unlock with 10 VNE Points to view `delibae/claude-prism`.',
      'Clone the repository and follow the local setup README.',
      'Open your research workspace in Claude Code or Antigravity.',
    ],
    faqs: [
      {
        q: 'Can non-LaTeX users still benefit from this repository?',
        a: 'You can extract its modular research skills for Gemini or ChatGPT, though running the full local workspace works best with basic LaTeX familiarity.',
      },
    ],
  },
  'paper-skill-sci-ieee-nature': {
    title: 'SCI / IEEE / Nature Manuscript Writing & Rebuttal Pack',
    shortDesc:
      'Academic writing, polishing, translation, and rebuttal skill pack for SCI, IEEE, and Nature-family journals.',
    summary:
      'Combines `cLin-c/paper-skill` (MIT) and `SyntaxSmith/nature-writing-skill` distilled from 44 open-access Nature papers.',
    tldrAnswer:
      'SCI / IEEE / Nature Manuscript Pack unites cLin-c/paper-skill (MIT) and SyntaxSmith/nature-writing-skill to guide agents in crafting tight Abstracts, gap-chain Introductions, evidence-ladder Results, and structured reviewer rebuttals.',
    primaryTag: 'SCI / IEEE / Nature',
    tags: ['SCI', 'IEEE', 'Nature', 'Rebuttal', 'MIT'],
    languageLabel: 'English (Q1/SCI)',
    adviceStudent:
      'Useful for elevating intermediate drafts to crisp, high-impact SCI/SSCI journal prose.',
    benefitNote: 'Unlock both official GitHub repository links with 10 VNE Points.',
    useCases: [
      'Construct tight gap-chain Introductions.',
      'Condense Abstracts to strict IEEE/Nature word limits.',
      'Draft point-by-point Reviewer Rebuttal letters.',
    ],
    pros: ['Distilled directly from published Nature and IEEE journal patterns.'],
    limits: ['Original examples lean toward CS/Engineering; preserve Business/Economics terminology when adapting.'],
    steps: [
      'Unlock with 10 VNE Points to access `cLin-c/paper-skill` and `SyntaxSmith/nature-writing-skill`.',
      'Install via CLI or load SKILL.md into Gemini Skills / ChatGPT Projects.',
      'Submit sections sequentially for structural critique and polishing.',
    ],
    faqs: [
      {
        q: 'Does it include templates for responding to reviewers?',
        a: 'Yes. It includes structured point-by-point rebuttal workflows referencing exact line and page edits.',
      },
    ],
  },
  'ngtiendong-research-agent-skill': {
    title: 'Master & PhD Research Mentor (Novelty Gate & Review)',
    shortDesc:
      'Human-guided research skill (MIT) for Master and PhD students featuring novelty gates, math formalization, and reviewer simulation.',
    summary:
      'Keeps the researcher in control while enforcing rigorous literature grounding and novelty checks.',
    tldrAnswer:
      'Master & PhD Research Mentor (ngtiendong/Academic-Research-Agent-Skill, MIT license) enforces human-guided novelty gates, literature grounding, experiment risk planning, and reviewer simulation for graduate students.',
    primaryTag: 'Master & PhD',
    tags: ['Master Thesis', 'PhD', 'Novelty Gate', 'MIT'],
    languageLabel: 'English (Academic)',
    adviceStudent:
      'Master students should run the Novelty Gate check before locking in a thesis topic.',
    benefitNote: 'Unlock the official MIT GitHub link with 10 VNE Points.',
    useCases: [
      'Stress-test topic originality via Novelty Gates.',
      'Plan experiment risks and verify every claim against primary sources.',
    ],
    pros: ['Clear human-in-the-loop governance rather than blind AI generation.'],
    limits: ['Examples focus primarily on CS, AI, Mathematics, and Engineering.'],
    steps: [
      'Unlock with 10 VNE Points to access `ngtiendong/Academic-Research-Agent-Skill`.',
      'Install via `npx skills add` or paste SKILL.md into your web AI.',
      'Progress sequentially from Literature Grounding to Reviewer Simulation.',
    ],
    faqs: [
      {
        q: 'How does the Novelty Gate work?',
        a: 'The agent compares your idea against closest recent studies, flags overlap, and requires clear differentiation before advancing.',
      },
    ],
  },
  'kalaris-research-co-scientist': {
    title: 'Research Co-Scientist (280+ Research & Synthesis Skills)',
    shortDesc:
      '280+ open-source agent skills for literature reviews, hypothesis formation, experimental design, data analysis, and peer review.',
    summary:
      'Unites `KalarisLabs/research-agent-skills` (280+ skills) and `WenyuChiou/ai-research-skills` (~710 Stars, MIT) for cross-agent research.',
    tldrAnswer:
      'Research Co-Scientist (KalarisLabs/research-agent-skills & WenyuChiou/ai-research-skills) delivers 280+ modular SKILL.md workflows covering literature synthesis, hypothesis formulation, experiment design, citation checks, and peer review.',
    primaryTag: '280+ Research Skills',
    tags: ['Co-Scientist', 'Hypothesis', 'Data Analysis', 'Peer Review'],
    languageLabel: 'English (Academic)',
    adviceStudent:
      'Student researchers can pick 3-4 Hypothesis and Data Analysis modules for capstone or competition papers.',
    benefitNote: 'Unlock the official GitHub links and CLI command with 10 VNE Points.',
    useCases: [
      'Formulate theory-grounded testable hypotheses.',
      'Maintain project memory and verify citations across long studies.',
    ],
    pros: ['Broad coverage across the full research lifecycle and all major Agent Skills harnesses.'],
    limits: ['Large 280+ skill catalog—select only modules relevant to your current stage.'],
    steps: [
      'Unlock with 10 VNE Points to view GitHub links and CLI commands.',
      'Run `npx skills add KalarisLabs/research-agent-skills` or copy target modules.',
      'Apply systematically from hypothesis design to data analysis.',
    ],
    faqs: [
      {
        q: 'Does it support long-term research project memory?',
        a: 'Yes. It includes project memory structures so agents retain locked hypotheses and variables across sessions.',
      },
    ],
  },
  'obsidian-academic-second-brain': {
    title: 'Obsidian Official Skills (Second Brain & Study Vault)',
    shortDesc:
      'Official Obsidian skills (~55.3K Stars, MIT) teaching AI agents Markdown, Obsidian Bases, and JSON Canvas for study and teaching vaults.',
    summary:
      'Helps students, lecturers, and researchers turn scattered lecture slides and PDFs into connected knowledge graphs.',
    tldrAnswer:
      'Obsidian Official Skills (obsidianmd/obsidian-skills, ~55,300+ GitHub Stars, MIT license) is maintained by the Obsidian team to help AI agents build bidirectional study notes, Obsidian Bases literature tables, and JSON Canvas mind maps.',
    primaryTag: '55.3K Stars • Official',
    tags: ['Obsidian', 'Second Brain', 'Study Notes', 'MIT'],
    languageLabel: 'English / Multilingual',
    adviceStudent:
      'Students can combine Obsidian with this skill to organize lecture slides, formulas, and book summaries for fast exam revision.',
    benefitNote: 'Unlock the official Obsidian GitHub link (~55.3K Stars) with 10 VNE Points.',
    useCases: [
      'Convert lecture slides and PDFs into interconnected Markdown study notes.',
      'Build Obsidian Bases literature tables for dissertations.',
      'Generate visual JSON Canvas mind maps for courses and frameworks.',
    ],
    pros: ['Official MIT-licensed release using open, future-proof Markdown files.'],
    limits: ['Requires the free Obsidian app on desktop or mobile to render canvases and links.'],
    steps: [
      'Unlock with 10 VNE Points to access `obsidianmd/obsidian-skills`.',
      'Install via `npx skills add obsidianmd/obsidian-skills` inside your Vault.',
      'Ask your agent to synthesize lectures or generate Canvas diagrams.',
    ],
    faqs: [
      {
        q: 'Can non-technical students use Obsidian Skills?',
        a: 'Yes. Copy SKILL.md into Gemini Skills or Claude Projects to generate clean Markdown notes and `.canvas` files directly.',
      },
    ],
  },
  'deep-paper-note-obsidian': {
    title: 'DeepPaperNote: Deep Paper Reading & Vault Linking',
    shortDesc:
      'Turns dense academic PDFs into structured reading notes (~1.46K Stars, MIT) linked directly to your existing research vault.',
    summary:
      'Helps students, postgraduates, and faculty read papers through their discipline lens rather than producing shallow summaries.',
    tldrAnswer:
      'DeepPaperNote (917Dhj/DeepPaperNote, ~1,460+ GitHub Stars, MIT license) guides AI agents to dissect dense research papers by methodology and contribution while linking takeaways to papers already in your research vault.',
    primaryTag: '1.46K Stars',
    tags: ['Paper Reading', 'Obsidian', 'Literature Note', 'MIT'],
    languageLabel: 'English / Multilingual',
    adviceStudent:
      'Ideal when reading 15-30 foundational papers for Chapter 2 so key details stay organized over months.',
    benefitNote: 'Unlock the official MIT GitHub link with 10 VNE Points.',
    useCases: [
      'Create structured scholarly reading notes (Research Question, Data, Method, Limits).',
      'Cross-link related studies inside an Obsidian research vault.',
    ],
    pros: ['Produces deep, field-aware notes tailored to your own research question.'],
    limits: ['Works best when storing notes inside a unified research folder or Vault.'],
    steps: [
      'Unlock with 10 VNE Points to view `917Dhj/DeepPaperNote`.',
      'Install via `npx skills add 917Dhj/DeepPaperNote` or load SKILL.md in Claude/Gemini.',
      'Attach a PDF paper plus a 2-line summary of your topic.',
    ],
    faqs: [
      {
        q: 'How is DeepPaperNote better than generic PDF summarization?',
        a: 'Generic summaries list surface points; DeepPaperNote reads from your discipline perspective and links findings to your prior notes.',
      },
    ],
  },
  'full-stack-teaching-skills': {
    title: 'Teachers & Lecturers: Syllabus, Rubric & Exam Designer',
    shortDesc:
      'Three pedagogical skills (Apache-2.0): course-designer (Bloom backward design), learning-assessor (exams & rubrics), and lecture resources.',
    summary:
      'Purpose-built for school teachers and university lecturers designing outcome-aligned courses and active-learning materials.',
    tldrAnswer:
      'Teaching Skills (full-stack-skills/teaching-skills, Apache-2.0 license) provides three modular skills for teachers and university lecturers: backward-design syllabi tagged with Bloom Taxonomy (course-designer), blueprint-first exams and rubrics (learning-assessor), and lecture/case-study generators.',
    primaryTag: 'Teachers & Faculty',
    tags: ['Syllabus', 'Bloom Taxonomy', 'Rubric', 'Lesson Plan'],
    languageLabel: 'English / Bilingual',
    adviceStudent:
      'Faculty can load `course-designer`, `learning-assessor`, and `teaching-resource-generator` into Gemini Skills for weekly prep.',
    benefitNote: 'Unlock the official Apache-2.0 GitHub link with 10 VNE Points.',
    useCases: [
      'Design university syllabi mapped to measurable Bloom Taxonomy CLOs.',
      'Build exam blueprints and transparent 4-level grading rubrics.',
      'Draft active-learning classroom activities, lecture notes, and case studies.',
    ],
    pros: ['Grounded in Backward Design pedagogy (Outcomes -> Assessment -> Instruction).'],
    limits: ['Instructors should adapt outputs to their institution formatting templates.'],
    steps: [
      'Unlock with 10 VNE Points to access `full-stack-skills/teaching-skills`.',
      'Open `course-designer`, `learning-assessor`, and `teaching-resource-generator`.',
      'Load into Gemini Skills, ChatGPT Projects, or Claude to build new courses.',
    ],
    faqs: [
      {
        q: 'Can K-12 teachers also use this skill pack?',
        a: 'Yes. Bloom Taxonomy alignment, exam blueprints, and grading rubrics work well for both K-12 and higher education.',
      },
    ],
  },
  'harness-zotero-office-academic': {
    title: 'Zotero + Office + 27 Academic Skills Hub',
    shortDesc:
      'AI agent control hub (~3.29K Stars, MIT) connecting Zotero, MS Office/WPS, SVG-to-PPTX conversion, and 27 academic skills.',
    summary:
      'Automates everyday academic document workflows linking Zotero reference libraries with Word and PowerPoint.',
    tldrAnswer:
      'Harness Anything (yb2460/harness-anything, ~3,290+ GitHub Stars, MIT license) bridges Zotero, MS Office/WPS, editable SVG-to-PowerPoint (.pptx) conversion, and 27 academic skills for lecturers, students, and researchers.',
    primaryTag: '3.29K Stars • Zotero',
    tags: ['Zotero', 'PowerPoint', 'MS Office', '27 Academic Skills'],
    languageLabel: 'English / Multilingual',
    adviceStudent:
      'SVG-to-PPTX conversion is great for turning conceptual framework diagrams into editable vector PowerPoint slides.',
    benefitNote: 'Unlock the official MIT GitHub link (~3.29K Stars) with 10 VNE Points.',
    useCases: [
      'Query and organize citations directly with Zotero.',
      'Convert SVG conceptual diagrams into editable PowerPoint (.pptx) slides.',
      'Automate Word, Excel, and PowerPoint workflows with 27 academic skills.',
    ],
    pros: ['Bridges both everyday office suites and academic Zotero libraries.'],
    limits: ['Full desktop automation requires local Zotero and Office installations.'],
    steps: [
      'Unlock with 10 VNE Points to access `yb2460/harness-anything`.',
      'Clone the repository or extract specific modules from the 27 academic skills.',
      'Connect Zotero or run SVG-to-PPTX conversion for lectures and defenses.',
    ],
    faqs: [
      {
        q: 'Can I edit text inside diagrams converted to PowerPoint?',
        a: 'Yes. Converting SVG into native PowerPoint vector shapes lets faculty and students edit labels and colors directly on slides.',
      },
    ],
  },
  'letitbk-academic-starter-kit': {
    title: 'Academic AI Starter Kit for Faculty & PhD Researchers',
    shortDesc:
      'Beginner-friendly academic setup (~220+ Stars, MIT) with safe read-only data settings, core skills, and cross-model review workflows.',
    summary:
      'Helps faculty and graduate researchers adopt AI coding agents safely without risking raw datasets or multi-project confusion.',
    tldrAnswer:
      'Academic AI Starter Kit (letitbk/claude-academic-setup, ~220+ GitHub Stars, MIT license) provides safe workspace guardrails, core academic skills, and cross-model review workflows (e.g., Claude + Codex/Gemini) for researchers new to AI agents.',
    primaryTag: 'Starter Kit',
    tags: ['Academic Setup', 'Cross-Model Review', 'Safe Settings', 'MIT'],
    languageLabel: 'English (Academic)',
    adviceStudent:
      'Adopt the "Safe Settings" pattern to prevent AI agents from accidentally overwriting raw `.csv`/`.sav` survey data.',
    benefitNote: 'Unlock the official MIT GitHub link with 10 VNE Points.',
    useCases: [
      'Protect raw empirical datasets with read-only workspace guardrails.',
      'Run cross-model reviews where a second AI critiques the first AI output.',
    ],
    pros: ['Written specifically for academic researchers rather than software engineers.'],
    limits: ['Focuses on workspace safety, organization, and review habits.'],
    steps: [
      'Unlock with 10 VNE Points to view `letitbk/claude-academic-setup`.',
      'Adopt the safe configuration rules and core skills.',
      'Apply across active paper or curriculum folders.',
    ],
    faqs: [
      {
        q: 'What is cross-model review and why does it help researchers?',
        a: 'It uses a second AI model (such as Gemini or Codex) to critique logic and statistical code drafted by another model, catching blind spots early.',
      },
    ],
  },

  // ============================================================================
  // 4. BATCH 3: DATA SCIENCE, VISUALIZATION & CAREER PRODUCTIVITY (EN)
  // ============================================================================
  'huggingface-official-skills': {
    title: 'Hugging Face Official AI & ML Skills',
    shortDesc:
      'Official Hugging Face skills (~11.4K Stars, Apache-2.0) empowering AI agents to query datasets, evaluate models, and run ML pipelines.',
    summary:
      'Connects AI agents to the Hugging Face ecosystem for open dataset discovery, model benchmarking, and fine-tuning.',
    tldrAnswer:
      'Hugging Face Official Skills (huggingface/skills, ~11,400+ GitHub Stars, Apache-2.0 license) equips AI agents with current workflows to search Hugging Face Datasets, evaluate open-weight models, and build reproducible ML experiments.',
    primaryTag: '11.4K Stars • HF',
    tags: ['Hugging Face', 'Machine Learning', 'Datasets', 'Apache-2.0'],
    languageLabel: 'English (AI/ML)',
    adviceStudent:
      'Data Science and FinTech students can use this skill to locate benchmark datasets and avoid outdated Transformers syntax.',
    benefitNote: 'Unlock the official Hugging Face GitHub link with 10 VNE Points.',
    useCases: [
      'Discover and preprocess public datasets on Hugging Face Hub.',
      'Write clean NLP / FinBERT evaluation scripts using current libraries.',
    ],
    pros: ['Maintained officially by Hugging Face under the Apache-2.0 license.'],
    limits: ['Large model fine-tuning requires GPU compute or Google Colab / Kaggle.'],
    steps: [
      'Unlock with 10 VNE Points to access `huggingface/skills`.',
      'Install via `npx skills add huggingface/skills`.',
      'Ask your agent to search datasets or scaffold ML evaluation pipelines.',
    ],
    faqs: [
      {
        q: 'Can this skill find open financial or economics datasets on Hugging Face?',
        a: 'Yes. Agents can inspect dataset cards to select suitable corpora for financial sentiment or time-series forecasting.',
      },
    ],
  },
  'excalidraw-diagram-skill': {
    title: 'Excalidraw Diagram & Architecture Sketcher',
    shortDesc:
      'Generates clean Excalidraw architecture maps, conceptual models, and lecture flowcharts (~5.37K Stars) with visual layout checks.',
    summary:
      'Converts natural-language descriptions into editable Excalidraw diagrams without overlapping text or broken arrows.',
    tldrAnswer:
      'Excalidraw Diagram Skill (coleam00/excalidraw-diagram-skill, ~5,370+ GitHub Stars) enables AI agents to generate hand-drawn style conceptual frameworks, system maps, and lecture flowcharts in valid Excalidraw JSON with layout verification.',
    primaryTag: '5.37K Stars • Diagram',
    tags: ['Excalidraw', 'Diagram', 'Flowchart', 'Conceptual Model'],
    languageLabel: 'English / Multilingual',
    adviceStudent:
      'Students and lecturers can quickly sketch conceptual models (IV -> Mediator -> DV) for thesis slides and reports.',
    benefitNote: 'Unlock the official GitHub link (~5.37K Stars) with 10 VNE Points.',
    useCases: [
      'Sketch Conceptual Frameworks and research methodology pipelines.',
      'Create system architecture and data-flow diagrams for lectures.',
    ],
    pros: ['Clean hand-drawn Excalidraw aesthetic ideal for presentations and papers.'],
    limits: ['Automated Playwright visual verification loop requires a local IDE/CLI browser runtime.'],
    steps: [
      'Unlock with 10 VNE Points to view `coleam00/excalidraw-diagram-skill`.',
      'Install into your project or copy the Excalidraw generation rules.',
      'Open the exported `.excalidraw` file on excalidraw.com to tweak or export PNG/SVG.',
    ],
    faqs: [
      {
        q: 'Can I edit generated diagrams visually in the browser?',
        a: 'Yes. Drag and drop the `.excalidraw` file onto `excalidraw.com` to adjust colors, labels, or export high-res PNG/SVG.',
      },
    ],
  },
  'anthropic-claude-cookbooks-skills': {
    title: 'Anthropic Claude Cookbooks (RAG, Data & Multimodal)',
    shortDesc:
      'Official Anthropic recipes (~55.4K Stars, MIT) for RAG pipelines, PDF/chart data extraction, LLM evaluations, and structured analysis.',
    summary:
      'Production-tested notebooks and architectural guides directly from Anthropic engineers.',
    tldrAnswer:
      'Anthropic Claude Cookbooks (anthropics/claude-cookbooks, ~55,400+ GitHub Stars, MIT license) provides official engineering recipes for Contextual Retrieval (RAG), multimodal PDF/chart extraction, and automated LLM evaluation (Evals).',
    primaryTag: '55.4K Stars • Official',
    tags: ['RAG', 'Evals', 'Multimodal', 'Python', 'MIT'],
    languageLabel: 'English (Python)',
    adviceStudent:
      'AI/FinTech students building RAG chatbots or PDF financial-statement extractors should study the official `capabilities/` recipes.',
    benefitNote: 'Unlock the official Anthropic GitHub link (~55.4K Stars) with 10 VNE Points.',
    useCases: [
      'Build citation-grounded RAG assistants for private document libraries.',
      'Extract structured JSON/CSV data from charts and financial PDFs.',
    ],
    pros: ['Clean, MIT-licensed reference implementations maintained by Anthropic.'],
    limits: ['Many recipes use Python Jupyter Notebooks requiring an API key to execute live.'],
    steps: [
      'Unlock with 10 VNE Points to access `anthropics/claude-cookbooks`.',
      'Browse the matching pattern folder (RAG, Summarization, Multimodal, Evals).',
      'Adapt the recipe into your capstone or production app.',
    ],
    faqs: [
      {
        q: 'Do these Cookbook patterns work with Gemini or OpenAI models too?',
        a: 'Yes. Core architectures like Contextual Retrieval, hybrid search, and LLM-as-a-Judge transfer cleanly across modern LLMs.',
      },
    ],
  },
  'voltagent-awesome-agent-skills': {
    title: 'VoltAgent Awesome Agent Skills (1,000+ Official & Community)',
    shortDesc:
      'Curated catalog of 1,000+ Agent Skills (~37.6K Stars, MIT) spanning Python/Pandas data analysis, SQL, Matplotlib charts, and AI dev.',
    summary:
      'Helps analysts, developers, and faculty quickly discover vetted skills from official dev teams and the community.',
    tldrAnswer:
      'VoltAgent Awesome Agent Skills (VoltAgent/awesome-agent-skills, ~37,600+ GitHub Stars, MIT license) curates over 1,000 SKILL.md modules from official teams and the open-source community across Python data science, SQL, visualization, and automation.',
    primaryTag: '37.6K Stars • 1,000+ Skills',
    tags: ['Data Analysis', 'SQL', 'Python', 'Awesome List', 'MIT'],
    languageLabel: 'English',
    adviceStudent:
      'Use this directory as a curated index whenever you need specialized skills for SQL, Pandas, PostgreSQL, or visualization.',
    benefitNote: 'Unlock the official MIT GitHub link (~37.6K Stars) with 10 VNE Points.',
    useCases: [
      'Find vetted skills for Pandas EDA, SQL optimization, and Matplotlib plotting.',
      'Browse official vendor skills organized by technology stack.',
    ],
    pros: ['Clearly distinguishes official vendor skills from community contributions.'],
    limits: ['Large index—inspect each individual skill README before installing.'],
    steps: [
      'Unlock with 10 VNE Points to access `VoltAgent/awesome-agent-skills`.',
      'Locate your target data or engineering category.',
      'Install the selected sub-skill into your AI agent.',
    ],
    faqs: [
      {
        q: 'How is VoltAgent Awesome Agent Skills useful alongside individual skills?',
        a: 'It serves as a vetted directory of 1,000+ categorized skills so you do not have to hunt blindly across GitHub.',
      },
    ],
  },
  'sickn33-agentic-awesome-skills': {
    title: 'Agentic Awesome Skills (3,000+ Skills & Local Discovery)',
    shortDesc:
      'Massive collection of 3,000+ reusable Agent Skills (~50.6K Stars, MIT) with local catalog discovery and plan preview tooling.',
    summary:
      'Includes AAS Core CLI for searching, selecting, and previewing skills across Claude Code, Codex, Cursor, and Gemini CLI.',
    tldrAnswer:
      'Agentic Awesome Skills (sickn33/agentic-awesome-skills, ~50,600+ GitHub Stars, MIT license) offers 3,000+ reusable skills paired with AAS Core local catalog discovery and plan previews for Claude Code, Cursor, Codex, and Gemini CLI.',
    primaryTag: '50.6K Stars • 3,000+ Skills',
    tags: ['Catalog', 'Data & AI', 'MCP', 'MIT'],
    languageLabel: 'English',
    adviceStudent:
      'Use its local catalog discovery tool so your agent only loads 2-3 relevant skills instead of flooding context.',
    benefitNote: 'Unlock the official MIT GitHub link (~50.6K Stars) with 10 VNE Points.',
    useCases: [
      'Discover reusable skills for data profiling, automation, and coding.',
      'Preview execution plans before an agent modifies files.',
    ],
    pros: ['Huge 50.6K-star catalog paired with selective local discovery tooling.'],
    limits: ['For specialized academic peer review, prefer dedicated research skills.'],
    steps: [
      'Unlock with 10 VNE Points to view `sickn33/agentic-awesome-skills`.',
      'Install via `npx skills add sickn33/agentic-awesome-skills`.',
      'Query the local catalog to activate only the skills needed for your task.',
    ],
    faqs: [
      {
        q: 'Will installing a 3,000-skill catalog slow down my AI agent?',
        a: 'No—when using AAS Core local discovery, only the 2-3 matching skills are loaded into active context.',
      },
    ],
  },
  'phuryn-pm-skills': {
    title: 'PM Skills Marketplace (100+ Product Strategy & Growth)',
    shortDesc:
      'GitHub leading Product Management skills pack (~28.4K Stars, MIT): Discovery, PRDs, User Stories, Positioning, and Go-to-Market.',
    summary:
      'Equips Business/Digital Economy students, Product Managers, and Founders with 100+ structured product workflows.',
    tldrAnswer:
      'PM Skills Marketplace (phuryn/pm-skills, ~28,400+ GitHub Stars, MIT license) packages 100+ Product Management skills and commands spanning Customer Discovery, PRD drafting, feature prioritization, and Go-to-Market execution.',
    primaryTag: '28.4K Stars • PM',
    tags: ['Product Management', 'PRD', 'Startup', 'Strategy', 'MIT'],
    languageLabel: 'English',
    adviceStudent:
      'Great for Business students preparing startup pitch decks, case competitions, or digital product capstones.',
    benefitNote: 'Unlock the official MIT GitHub link (~28.4K Stars) with 10 VNE Points.',
    useCases: [
      'Run structured Customer Discovery and Value Proposition framing.',
      'Draft PRDs, User Stories, and RICE/ICE prioritization matrices.',
      'Build Go-to-Market launch plans for new digital products.',
    ],
    pros: ['Battle-tested PM frameworks easily usable in web AI chats too.'],
    limits: ['Supply your own target customer segment and local market constraints.'],
    steps: [
      'Unlock with 10 VNE Points to access `phuryn/pm-skills`.',
      'Install via CLI or paste SKILL.md into ChatGPT Projects / Gemini Skills.',
      'Progress from Discovery to PRD and launch planning.',
    ],
    faqs: [
      {
        q: 'Can non-engineering business students use PM Skills?',
        a: 'Yes. Over 70% of the skills focus on market discovery, business strategy, positioning, and user value.',
      },
    ],
  },
  'remotion-video-skills': {
    title: 'Remotion Official Video Skills (Explainer & Lecture Videos)',
    shortDesc:
      'Official Remotion Agent Skills (~8.48K Stars) for generating animated lecture videos, data charts, and synchronized captions in React.',
    summary:
      'Empowers lecturers, educators, and creators to render crisp 1080p MP4 educational videos programmatically.',
    tldrAnswer:
      'Remotion Official Video Skills (remotion-dev/skills, ~8,480+ GitHub Stars) teaches AI agents to build programmatic explainer videos, animated data charts, and synchronized captions in React + TypeScript for clean MP4 rendering.',
    primaryTag: '8.48K Stars • Video',
    tags: ['Remotion', 'Video Lecture', 'Captions', 'React'],
    languageLabel: 'English (React/TS)',
    adviceStudent:
      'Educators and media students can use this to render crisp animated explainers for economics concepts or project demos.',
    benefitNote: 'Unlock the official Remotion GitHub link (~8.48K Stars) with 10 VNE Points.',
    useCases: [
      'Create animated explainer clips for finance, economics, and tech lessons.',
      'Generate synchronized word-level captions and data-driven motion charts.',
    ],
    pros: ['Official Remotion guidance preventing janky frame-timing bugs.'],
    limits: ['Requires Node.js and FFmpeg locally to render final MP4 video files.'],
    steps: [
      'Unlock with 10 VNE Points to view `remotion-dev/skills`.',
      'Install via `npx skills add remotion-dev/skills` inside a Remotion project.',
      'Describe your lecture storyboard to generate React video scenes.',
    ],
    faqs: [
      {
        q: 'Does Remotion Skills support automated video captions?',
        a: 'Yes. It includes dedicated rules for transcribing, timing, and animating captions.',
      },
    ],
  },
  'proficiently-resume-career-skills': {
    title: 'ATS Resume Tailoring & Career Interview Prep',
    shortDesc:
      'Tailors CVs truthfully to target Job Descriptions (JDs) for ATS systems, writes Cover Letters, and drills STAR interviews.',
    summary:
      'Unites `proficientlyjobs/proficiently-claude-skills` (~477 Stars) and `amanattar/resume-tailoring-skill` (MIT) for graduating students and professionals.',
    tldrAnswer:
      'ATS Resume Tailoring & Career Prep combines proficiently-claude-skills and resume-tailoring-skill (MIT) to benchmark your master CV against a target Job Description, optimize ATS keywords without inventing metrics, and practice STAR interviews.',
    primaryTag: 'CV & Interview',
    tags: ['Resume', 'CV ATS', 'Cover Letter', 'STAR Interview'],
    languageLabel: 'English / Bilingual',
    adviceStudent:
      'Final-year students should keep one complete master CV of real achievements and use this skill to tailor per internship or job.',
    benefitNote: 'Unlock both official GitHub repository links with 10 VNE Points.',
    useCases: [
      'Score CV-to-JD alignment and surface relevant real experience.',
      'Rewrite bullets using Action-Metric-Result framing.',
      'Generate tailored Cover Letters and mock STAR behavioral interviews.',
    ],
    pros: ['Strictly forbids fabricating metrics or unverified experience.'],
    limits: ['Requires authentic personal project and work history inputs.'],
    steps: [
      'Unlock with 10 VNE Points to access `proficiently-claude-skills` and `resume-tailoring-skill`.',
      'Load SKILL.md into Gemini Skills, ChatGPT Projects, or Claude.',
      'Provide your master CV and target Job Description.',
    ],
    faqs: [
      {
        q: 'What does ATS-ready resume formatting mean?',
        a: 'Applicant Tracking Systems (ATS) parse resumes automatically; this skill enforces clean single-column structure and exact domain keywords.',
      },
    ],
  },
  'composio-awesome-claude-skills': {
    title: 'Composio Awesome Claude Skills (80.7K Stars Mega Directory)',
    shortDesc:
      'One of GitHub largest curated Claude Skills directories (~80.7K Stars) covering Notion, Google Workspace, research, and daily productivity.',
    summary:
      'Maintained by ComposioHQ as a central catalog for personal productivity, office automation, and research workflows.',
    tldrAnswer:
      'Composio Awesome Claude Skills (ComposioHQ/awesome-claude-skills, ~80,700+ GitHub Stars) is a premier curated directory of Agent Skills and tools spanning Google Workspace, Notion, Slack, academic research, and daily productivity.',
    primaryTag: '80.7K Stars #1 Dir',
    tags: ['Productivity', 'Workspace', 'Automation', 'Awesome List'],
    languageLabel: 'English',
    adviceStudent:
      'Bookmark this repository as a reference index whenever you want skills for Notion, Google Docs, or study scheduling.',
    benefitNote: 'Unlock the official GitHub link (~80.7K Stars) with 10 VNE Points.',
    useCases: [
      'Find productivity skills for Google Workspace, Notion, and note organization.',
      'Explore popular community-vetted agent workflows.',
    ],
    pros: ['80,700+ GitHub stars with active community curation across categories.'],
    limits: ['Curated index—open linked sub-repositories to grab specific `SKILL.md` files.'],
    steps: [
      'Unlock with 10 VNE Points to access `ComposioHQ/awesome-claude-skills`.',
      'Pick a category (Productivity, Writing, Research, Office).',
      'Copy the chosen `SKILL.md` into Gemini, ChatGPT, or Claude.',
    ],
    faqs: [
      {
        q: 'Can non-developers use skills from this 80.7K-star directory?',
        a: 'Yes. Many listed skills are pure Markdown `SKILL.md` playbooks ready to paste into Gemini Skills, ChatGPT Projects, and Claude Web.',
      },
    ],
  },

  // ============================================================================
  // 5. BATCH 4: DEDICATED POWERPOINT & SLIDE DESIGN SKILLS (EN TRANSLATIONS)
  // ============================================================================
  'zarazhangrui-frontend-slides': {
    title: 'Frontend Slides (Magazine-Grade Web Presentations)',
    shortDesc:
      'GitHub most popular presentation skill (~33.3K Stars, MIT): creates crisp, animated, responsive HTML slide decks in the browser.',
    summary:
      'Turns AI coding agents into visual presentation designers shipping self-contained HTML decks with strong typography.',
    tldrAnswer:
      'Frontend Slides (zarazhangrui/frontend-slides, ~33,300+ GitHub Stars, MIT license) is the highest-starred slide skill on GitHub, enabling AI agents to craft magazine-grade, responsive HTML/CSS slide decks runnable directly in any browser.',
    primaryTag: '33.3K Stars • Slides',
    tags: ['Slides', 'Presentation', 'HTML Deck', 'MIT'],
    languageLabel: 'English / Multilingual',
    adviceStudent:
      'Ideal for students and lecturers wanting sleek, animated presentations runnable directly in Chrome or Edge.',
    benefitNote: 'Unlock the official MIT GitHub link (~33.3K Stars) with 10 VNE Points.',
    useCases: [
      'Design startup pitch decks, project demos, and interactive lecture slides.',
      'Condense long reports into high-impact visual slide narratives.',
    ],
    pros: ['33,300+ GitHub stars—eliminates dull wall-of-text bullet slides.'],
    limits: ['Default output is an HTML presentation (exportable via browser Print-to-PDF).'],
    steps: [
      'Unlock with 10 VNE Points to access `zarazhangrui/frontend-slides`.',
      'Install via `npx skills add zarazhangrui/frontend-slides` or load SKILL.md.',
      'Specify topic, slide count, and visual direction to generate the deck.',
    ],
    faqs: [
      {
        q: 'How do I share HTML slides created with Frontend Slides?',
        a: 'The output is typically a single self-contained HTML file you can email, share, open in any browser, or save as PDF.',
      },
    ],
  },
  'huashu-design-pptx': {
    title: 'Huashu Design: Editable PPTX & 92 Visual Styles',
    shortDesc:
      'Versatile design skill (~31.3K Stars, MIT) with 92 visual style presets, supporting editable PowerPoint (.pptx) and infographics.',
    summary:
      'Lets users pick 3 visual directions from 6 candidates before exporting a fully editable `.pptx` deck.',
    tldrAnswer:
      'Huashu Design (alchaincyf/huashu-design, ~31,300+ GitHub Stars, MIT license) offers a 92-style visual library and workflows to generate fully editable PowerPoint (.pptx) presentations, infographics, and product visuals.',
    primaryTag: '31.3K Stars • PPTX',
    tags: ['Editable PPTX', '92 Styles', 'Infographic', 'MIT'],
    languageLabel: 'English / Multilingual',
    adviceStudent:
      'Preview multiple style directions before locking in your final editable `.pptx` export.',
    benefitNote: 'Unlock the official MIT GitHub link (~31.3K Stars) with 10 VNE Points.',
    useCases: [
      'Design corporate PowerPoint decks, infographics, and visual reports.',
      'Pick curated color and layout presets from 92 documented styles.',
    ],
    pros: ['Outputs editable `.pptx` shapes and text boxes rather than flat static images.'],
    limits: ['Original docs include bilingual English/Chinese guides; prompt in English for English slides.'],
    steps: [
      'Unlock with 10 VNE Points to view `alchaincyf/huashu-design`.',
      'Install via `npx skills add alchaincyf/huashu-design`.',
      'Choose a style preset and export your editable `.pptx` file.',
    ],
    faqs: [
      {
        q: 'Can I edit text and shapes inside the exported .pptx file?',
        a: 'Yes. The skill generates native editable text and shapes compatible with Microsoft PowerPoint.',
      },
    ],
  },
  'genspark-genoffice-pptx': {
    title: 'GenOffice AI Suite (Local .PPTX / .DOCX Editor & CLI)',
    shortDesc:
      'Open-source AI Office suite (~13.2K Stars, Apache-2.0) with CLI and agent skills to create and edit real .pptx, .docx, and .xlsx files locally.',
    summary:
      'By Genspark AI—lets Claude Code, Codex, and Cursor create and modify native PowerPoint files on your machine.',
    tldrAnswer:
      'GenOffice (genspark-ai/genoffice, ~13,200+ GitHub Stars, Apache-2.0 license) is an open-source office suite with a built-in CLI and agent skill allowing AI agents to create and edit real PowerPoint (.pptx), Word, and Excel files locally using your own API key.',
    primaryTag: '13.2K Stars • PPTX',
    tags: ['PowerPoint', 'GenOffice', 'BYOK', 'Apache-2.0'],
    languageLabel: 'English',
    adviceStudent:
      'Great for users who want both a visual slide editor and an AI agent skill modifying real `.pptx` files locally.',
    benefitNote: 'Unlock the official Apache-2.0 GitHub link (~13.2K Stars) with 10 VNE Points.',
    useCases: [
      'Create and edit `.pptx`, `.docx`, and `.xlsx` locally on Windows, macOS, or Linux.',
      'Use your own API key (BYOK) to redesign existing slide decks.',
    ],
    pros: ['Fully open-source under Apache-2.0 across all major desktop OS platforms.'],
    limits: ['Requires installing the GenOffice desktop app or `genoffice` CLI locally.'],
    steps: [
      'Unlock with 10 VNE Points to access `genspark-ai/genoffice`.',
      'Install GenOffice or its CLI following the repository README.',
      'Connect your API key to generate or edit `.pptx` decks.',
    ],
    faqs: [
      {
        q: 'Is GenOffice free to use?',
        a: 'Yes. Both the office suite and agent skill are open-source under Apache-2.0 using your own API key (BYOK).',
      },
    ],
  },
  'dashi-ppt-skill': {
    title: 'Dashi PPT Skill (Browser-Editable & PPTX / PDF Export)',
    shortDesc:
      'Presentation skill (~11.4K Stars, AGPL-3.0) generating browser-editable decks exportable directly to PowerPoint (.pptx), PDF, and HTML.',
    summary:
      'Lets you tweak slides visually in the browser across multiple themes before downloading the final `.pptx` or `.pdf`.',
    tldrAnswer:
      'Dashi PPT Skill (chuspeeism/dashi-ppt-skill, ~11,400+ GitHub Stars, AGPL-3.0 license) empowers AI agents to generate multi-theme presentations you can edit visually in the browser and export to PowerPoint (.pptx), PDF, or HTML.',
    primaryTag: '11.4K Stars • PPTX',
    tags: ['PowerPoint', 'Browser Editor', 'PDF Export', 'PPTX'],
    languageLabel: 'English / Multilingual',
    adviceStudent:
      'Convenient for students and analysts who want to polish slide wording in the browser before exporting `.pptx`.',
    benefitNote: 'Unlock the official GitHub link (~11.4K Stars) with 10 VNE Points.',
    useCases: [
      'Generate themed slide decks exportable to `.pptx`, `.pdf`, or HTML.',
      'Edit slide copy and layouts visually in the browser without coding.',
    ],
    pros: ['Supports all three standard delivery formats: HTML, PDF, and PowerPoint (`.pptx`).'],
    limits: ['AGPL-3.0 license: free for personal/internal use; review terms before embedding in commercial SaaS.'],
    steps: [
      'Unlock with 10 VNE Points to view `chuspeeism/dashi-ppt-skill`.',
      'Install via `npx skills add chuspeeism/dashi-ppt-skill`.',
      'Generate, tweak visually in the browser, and export to `.pptx`.',
    ],
    faqs: [
      {
        q: 'Can Dashi PPT Skill export directly to PDF for emailing?',
        a: 'Yes. Alongside editable PowerPoint (.pptx) and HTML, it exports clean 16:9 PDFs.',
      },
    ],
  },
  'academic-pptx-defense': {
    title: 'Academic PPTX (Thesis Defense, Seminars & Conferences)',
    shortDesc:
      'Academic presentation skill (~1.74K Stars, MIT) for thesis defenses and conference talks enforcing action titles and citation rigor.',
    summary:
      'Pairs with Anthropic `pptx` skill to enforce structured scholarly arguments, exhibit discipline, and clean citations.',
    tldrAnswer:
      'Academic PPTX Skill (Gabberflast/academic-pptx-skill, ~1,740+ GitHub Stars, MIT license) specializes in thesis defenses, doctoral seminars, and conference talks, enforcing takeaway Action Titles, exhibit discipline, and strict citation standards.',
    primaryTag: '1.74K Stars • Defense',
    tags: ['Thesis Defense', 'Academic PPTX', 'Conference', 'MIT'],
    languageLabel: 'English (Academic)',
    adviceStudent:
      'Use this before thesis defense to distill 60 pages of text into 14 crisp slides without dumping paragraphs onto slides.',
    benefitNote: 'Unlock the official MIT GitHub link (~1.74K Stars) with 10 VNE Points.',
    useCases: [
      'Convert dissertations and theses into 12-15 defense committee slides.',
      'Build conference talks and grant briefings with strict citation discipline.',
    ],
    pros: ['Enforces takeaway Action Titles instead of generic labels like "Results".'],
    limits: ['Works best alongside Anthropic `pptx` skill for final `.pptx` rendering.'],
    steps: [
      'Unlock with 10 VNE Points to access `Gabberflast/academic-pptx-skill`.',
      'Install alongside `anthropics/skills` (pptx) or load SKILL.md into Gemini/Claude.',
      'Attach your thesis abstract and generate the defense deck.',
    ],
    faqs: [
      {
        q: 'What is an Action Title on an academic slide?',
        a: 'Instead of a generic heading like "Regression Results", an Action Title states the finding directly—e.g., "Digital trust increases FinTech adoption by 34% (p < 0.01)".',
      },
    ],
  },
  'slides-maker-editable-pptx': {
    title: 'Slides Maker: Papers -> PPTX Native Charts & Animations',
    shortDesc:
      'Converts papers, code, and docs into natively editable PPTX (~715 Stars, MIT) with native charts, equations, speaker notes, and critic review.',
    summary:
      'Includes click-build animations and an independent critic review pass before delivering the final PowerPoint deck.',
    tldrAnswer:
      'Slides Maker (addsumtech/slides_maker, ~715+ GitHub Stars, MIT license) transforms papers, codebases, and docs into natively editable PowerPoint (.pptx) decks complete with native charts, math equations, speaker notes, click-build animations, and critic review.',
    primaryTag: '715 Stars • Native PPTX',
    tags: ['Native Charts', 'Equations', 'Speaker Notes', 'MIT'],
    languageLabel: 'English',
    adviceStudent:
      'Ideal for faculty and PhD researchers needing editable PowerPoint charts and math equations from papers.',
    benefitNote: 'Unlock the official MIT GitHub link (~715 Stars) with 10 VNE Points.',
    useCases: [
      'Turn PDF papers or technical docs into lecture decks with speaker notes.',
      'Generate native PowerPoint charts and mathematical equations.',
    ],
    pros: ['Runs an independent critic review pass to catch layout flaws before delivery.'],
    limits: ['Requires a Python/Node runtime capable of executing PPTX generation scripts.'],
    steps: [
      'Unlock with 10 VNE Points to view `addsumtech/slides_maker`.',
      'Install via `npx skills add addsumtech/slides_maker`.',
      'Supply your source paper or notes to build the `.pptx` deck.',
    ],
    faqs: [
      {
        q: 'Does Slides Maker generate Speaker Notes automatically?',
        a: 'Yes. Each slide can include structured speaker notes to help lecturers and students rehearse delivery.',
      },
    ],
  },
  'consulting-mck-ppt-design': {
    title: 'Consulting PPT Design System (70 McKinsey / BCG Layouts)',
    shortDesc:
      'Consulting-grade PowerPoint system (~356+ Stars, Apache-2.0 & MIT): 70 flat-design python-pptx layouts, Pyramid Principle, and Storyline.',
    summary:
      'Unites `likaku/Mck-ppt-design-skill` (70 layouts) and `andreworia/claude-powerpoint-skills` (12 board-ready deck skills).',
    tldrAnswer:
      'Consulting PPT Design System combines likaku/Mck-ppt-design-skill and andreworia/claude-powerpoint-skills to deliver 70 McKinsey/BCG-style flat PowerPoint layouts alongside 12 executive storyline, chart selection, and action-title review workflows.',
    primaryTag: '70 Consulting Layouts',
    tags: ['McKinsey Style', 'Consulting Deck', 'python-pptx', 'Apache-2.0'],
    languageLabel: 'English / Multilingual',
    adviceStudent:
      'Business, Finance, and Marketing students in case competitions can use these 70 layouts for crisp consulting decks.',
    benefitNote: 'Unlock both official consulting PowerPoint repositories with 10 VNE Points.',
    useCases: [
      'Build corporate strategy, market sizing, and executive recommendation decks.',
      'Apply Pyramid Principle storylines and consulting chart patterns (Waterfall, 2x2 Matrix).',
    ],
    pros: ['70 clean flat-design `python-pptx` layouts built for high-clarity executive slides.'],
    limits: ['Requires concise data and clear takeaways to avoid overcrowding boxes.'],
    steps: [
      'Unlock with 10 VNE Points to access `likaku/Mck-ppt-design-skill` and `andreworia/claude-powerpoint-skills`.',
      'Install into Claude Code/Antigravity or paste SKILL.md into Gemini/ChatGPT.',
      'Pick matching layouts (2x2 Matrix, Waterfall, Roadmap) and export `.pptx`.',
    ],
    faqs: [
      {
        q: 'Are these consulting layouts suitable for corporate and university case competitions?',
        a: 'Yes. Flat-design Pyramid Principle slides with clear 2x2 matrices and data exhibits are the gold standard in management consulting.',
      },
    ],
  },
  'brand-docs-pptx-templates': {
    title: 'BrandDocs & Marp Slides (Preserve Existing PPTX Templates)',
    shortDesc:
      'Learns your existing PowerPoint (.pptx) templates to generate on-brand decks (~307+ Stars, MIT) plus Marp Markdown Slides.',
    summary:
      'Combines `ferdinandobons/brand-docs` (template-preserving `.pptx/.docx/.xlsx`) and `robonuggets/marp-slides` (22 curated Marp decks).',
    tldrAnswer:
      'BrandDocs & Marp Slides unites ferdinandobons/brand-docs (~307 Stars, MIT) and robonuggets/marp-slides (~336 Stars) so AI agents preserve your university or company PowerPoint Slide Master, logos, fonts, and colors—plus fast Markdown-to-Slides via Marp.',
    primaryTag: 'Keep Brand Template',
    tags: ['PPTX Template', 'Brand Kit', 'Marp Slides', 'MIT'],
    languageLabel: 'English',
    adviceStudent:
      'When your university or company mandates an official `.pptx` Slide Master, use BrandDocs so AI preserves every logo and color.',
    benefitNote: 'Unlock both BrandDocs and Marp Slides repositories with 10 VNE Points.',
    useCases: [
      'Populate existing branded `.pptx` templates while preserving Slide Masters and logos.',
      'Convert Markdown lecture outlines into clean slide decks using Marp CLI.',
    ],
    pros: ['Preserves 100% of existing corporate/university brand styles and master layouts.'],
    limits: ['Requires a clean input `template.pptx` with properly configured Slide Masters.'],
    steps: [
      'Unlock with 10 VNE Points to access `ferdinandobons/brand-docs` and `robonuggets/marp-slides`.',
      'Install via `npx skills add ferdinandobons/brand-docs`.',
      'Provide your `template.pptx` and prompt the agent to generate new slides on-brand.',
    ],
    faqs: [
      {
        q: 'Does BrandDocs preserve logos and footers from my existing Slide Master?',
        a: 'Yes. It inspects the underlying XML structure of your template `.pptx` so logos, fonts, and master layouts stay intact.',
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
