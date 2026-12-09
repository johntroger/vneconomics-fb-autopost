import type { AISkillItem } from '../aiSkillsData.ts';

export const MAKE_IN_VNE_SKILLS: AISkillItem[] = [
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
];
