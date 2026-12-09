import type { AISkillItem } from '../aiSkillsData.ts';

export const OPEN_SOURCE_SKILLS: AISkillItem[] = [
  // ============================================================================
  // 2. CURATED TOP-RATED OPEN-SOURCE SKILLS FROM GITHUB (STARS + LICENSE CHECKED 09/12/2026)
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
      'Thư viện Agent Skills khoa học #1 GitHub (~60.1K Stars) với 177+ kỹ năng nghiên cứu, tổng quan tài liệu, thống kê và viết bài báo chuẩn mực.',
    summary:
      'Bộ sưu tập mã nguồn mở nổi tiếng của K-Dense AI, biến Claude Code, Cursor, Codex và Antigravity thành trợ lý nghiên cứu khoa học toàn diện.',
    tldrAnswer:
      'Scientific Agent Skills (K-Dense-AI/scientific-agent-skills) là kho kỹ năng nghiên cứu khoa học mã nguồn mở hàng đầu trên GitHub với ~60.000+ sao (giấy phép MIT), cung cấp 177+ SKILL.md chuyên sâu về tổng quan tài liệu, phân tích định lượng và viết bản thảo khoa học.',
    authorOrg: 'K-Dense AI',
    sourceRepo: 'K-Dense-AI/scientific-agent-skills',
    sourceUrl: 'https://github.com/K-Dense-AI/scientific-agent-skills',
    githubStars: '60,061',
    githubStarsAsOf: '09/12/2026',
    license: 'MIT',
    installCommand: 'npx skills add K-Dense-AI/scientific-agent-skills',
    primaryTag: '60.1K Stars',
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
      'Kho kỹ năng nghiên cứu & kỹ thuật AI mã nguồn mở (~15.1K Stars, MIT) giúp Agent thực hiện quy trình nghiên cứu học thuật có hệ thống.',
    summary:
      'Được duy trì bởi Orchestra Research, cung cấp bộ quy trình chuẩn cho Agent khi đọc hiểu mô hình, chạy thực nghiệm và viết báo cáo khoa học.',
    tldrAnswer:
      'AI Research Skills của Orchestra Research (~15.100+ GitHub Stars, giấy phép MIT) là bộ khung chuẩn mực cho nhà nghiên cứu AI và khoa học dữ liệu, hỗ trợ từ thiết kế thực nghiệm, đánh giá mô hình đến viết tài liệu nghiên cứu trên Claude Code, Codex và Gemini.',
    authorOrg: 'Orchestra Research',
    sourceRepo: 'Orchestra-Research/AI-Research-SKILLs',
    sourceUrl: 'https://github.com/Orchestra-Research/AI-Research-SKILLs',
    githubStars: '15,127',
    githubStarsAsOf: '09/12/2026',
    license: 'MIT',
    installCommand: 'npx @orchestra-research/ai-research-skills',
    primaryTag: '15.1K Stars',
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
      'Bộ Skill viết bài báo khoa học (~8.9K Stars) chắt lọc từ ghi chú giảng dạy của GS. Peng Sida, tối ưu cho Claude Code, Codex & Gemini.',
    summary:
      'Hướng dẫn Agent viết từng cấu phần bài báo chuẩn hội nghị/tạp chí hàng đầu: đặt vấn đề, dẫn chứng logic, trình bày kết quả và trả lời phản biện.',
    tldrAnswer:
      'Research Paper Writing Skills (Master-cai/Research-Paper-Writing-Skills, ~8.900+ Stars) chuyển hóa phương pháp viết bài báo khoa học chuẩn mực của GS. Peng Sida thành các SKILL.md thực chiến cho Claude Code, Codex và Gemini.',
    authorOrg: 'Master-cai / Prof. Peng Sida Notes',
    sourceRepo: 'Master-cai/Research-Paper-Writing-Skills',
    sourceUrl: 'https://github.com/Master-cai/Research-Paper-Writing-Skills',
    githubStars: '8,921',
    githubStarsAsOf: '09/12/2026',
    license: 'MIT',
    installCommand: 'git clone https://github.com/Master-cai/Research-Paper-Writing-Skills.git',
    primaryTag: '8.9K Stars',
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
    githubStars: '17',
    githubStarsAsOf: '09/12/2026',
    license: 'MIT (theo README, repo chưa có tệp LICENSE)',
    installCommand: 'git clone https://github.com/amatray/claude-skills-public',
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
      'Skill chính chủ từ Anthropic (~206K Stars) giúp tạo, chỉnh sửa file Word (.docx) và dẫn dắt viết tài liệu học thuật/đề xuất có cấu trúc.',
    summary:
      'Kết hợp 2 skill gốc nổi tiếng nhất của Anthropic (`docx` và `doc-coauthoring`) cho sinh viên, giảng viên và chuyên viên soạn thảo.',
    tldrAnswer:
      'Anthropic Official DOCX & Doc Co-Authoring thuộc kho anthropics/skills (~206.100+ GitHub Stars) là bộ kỹ năng chuẩn mực từ đội ngũ Anthropic để khởi tạo, biên tập file Word (.docx) chuyên nghiệp và đồng soạn thảo tài liệu, đề cương có kiểm chứng.',
    authorOrg: 'Anthropic Official',
    sourceRepo: 'anthropics/skills',
    sourceUrl: 'https://github.com/anthropics/skills',
    githubStars: '206,154',
    githubStarsAsOf: '09/12/2026',
    license: 'Apache-2.0 (theo từng skill)',
    installCommand: '/plugin marketplace add anthropics/skills',
    primaryTag: '206K Stars',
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
        q: 'Vì sao bộ Skill của Anthropic đạt hơn 206.100 sao trên GitHub?',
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
      'Skill chính chủ Anthropic (~206K Stars) xử lý PDF giáo trình/bài báo và tạo bộ slide PowerPoint (.pptx) bảo vệ khóa luận, bài giảng ĐH.',
    summary:
      'Giải quyết trọn vẹn 2 nhu cầu phổ biến nhất của giảng viên & sinh viên: bóc tách bảng dữ liệu từ PDF và dựng slide thuyết trình sắc nét.',
    tldrAnswer:
      'Anthropic Official PPTX & PDF Toolkit (trong kho anthropics/skills, ~206.100+ Stars) trang bị cho AI Agent khả năng đọc/trích xuất bảng biểu từ tài liệu PDF phức tạp và tạo file PowerPoint (.pptx) chuẩn bố cục cho giảng dạy và bảo vệ khóa luận.',
    authorOrg: 'Anthropic Official',
    sourceRepo: 'anthropics/skills',
    sourceUrl: 'https://github.com/anthropics/skills',
    githubStars: '206,154',
    githubStarsAsOf: '09/12/2026',
    license: 'Apache-2.0 (theo từng skill)',
    installCommand: '/plugin marketplace add anthropics/skills',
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
      'Bộ Skill tài chính chính chủ Anthropic (~41.8K Stars, Apache-2.0) hỗ trợ dựng 3-Statement Model, định giá DCF, Comps & báo cáo Equity Research.',
    summary:
      'Chuẩn phân tích tài chính doanh nghiệp cấp độ Investment Banking & Equity Research do chính Anthropic phát hành mã nguồn mở.',
    tldrAnswer:
      'Anthropic Financial Services (anthropics/financial-services, ~41.700+ GitHub Stars, giấy phép Apache-2.0) là bộ kỹ năng tài chính chính chủ với các lệnh chuyên sâu như /dcf, /comps, /earnings giúp xây dựng mô hình 3 báo cáo tài chính và phân tích cổ phiếu chuyên nghiệp.',
    authorOrg: 'Anthropic Official',
    sourceRepo: 'anthropics/financial-services',
    sourceUrl: 'https://github.com/anthropics/financial-services',
    githubStars: '41,755',
    githubStarsAsOf: '09/12/2026',
    license: 'Apache-2.0',
    installCommand: 'claude plugin marketplace add anthropics/financial-services',
    primaryTag: '41.8K Stars',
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
      'Skill xử lý Excel chính chủ Anthropic (~206K Stars) ép buộc dùng công thức động (=SUM, =NPV, =IRR), chống lỗi #REF! và chuẩn hóa bảng tính.',
    summary:
      'Quy tắc vàng cho AI Agent khi làm việc với file `.xlsx`/`.csv`: không điền số cứng, kiểm tra lại mọi công thức và định dạng bảng chuyên nghiệp.',
    tldrAnswer:
      'Anthropic Official XLSX Skill (thuộc kho anthropics/skills, ~206.100+ Stars) dạy AI Agent tạo, làm sạch và kiểm toán bảng tính Excel bằng công thức động chuẩn tài chính, loại bỏ lỗi tính tay và lỗi tham chiếu công thức.',
    authorOrg: 'Anthropic Official',
    sourceRepo: 'anthropics/skills',
    sourceUrl: 'https://github.com/anthropics/skills/tree/main/skills/xlsx',
    githubStars: '206,154',
    githubStarsAsOf: '09/12/2026',
    license: 'Apache-2.0 (theo từng skill)',
    installCommand: '/plugin marketplace add anthropics/skills',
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
      'Kho 410+ Agent Skills (~31.1K Stars, MIT) về quản trị doanh nghiệp, tư vấn CFO, phân tích thương mại, vận hành và tuân thủ.',
    summary:
      'Thư viện đa năng của Alireza Rezvani được cộng đồng đánh giá cao cho các bài toán quản trị kinh doanh, tài chính doanh nghiệp và chiến lược.',
    tldrAnswer:
      'Business, CFO & Commercial Advisory Skills (alirezarezvani/claude-skills, ~31.000+ Stars, giấy phép MIT) cung cấp hơn 410 kỹ năng và 120+ vai trò chuyên gia về quản trị kinh doanh, tài chính CFO, phân tích vận hành và hoạch định chiến lược.',
    authorOrg: 'Alireza Rezvani',
    sourceRepo: 'alirezarezvani/claude-skills',
    sourceUrl: 'https://github.com/alirezarezvani/claude-skills',
    githubStars: '31,090',
    githubStarsAsOf: '09/12/2026',
    license: 'MIT',
    installCommand: 'npx skills add alirezarezvani/claude-skills',
    primaryTag: '31.1K Stars',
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
      'Bộ 85+ Skill kiểm toán bảo mật (~8.7K Stars) do hãng an ninh mạng Web3 hàng đầu thế giới Trail of Bits phát triển.',
    summary:
      'Giúp AI Agent tư duy như chuyên gia kiểm toán bảo mật: lập mô hình đe dọa (Threat Modeling), dò lỗ hổng hợp đồng thông minh và review code an toàn.',
    tldrAnswer:
      'Trail of Bits Skills (trailofbits/skills, ~8.700+ GitHub Stars, CC-BY-SA-4.0) là bộ sưu tập 85+ kỹ năng an ninh mạng và kiểm toán Smart Contract chuẩn công nghiệp từ hãng bảo mật Trail of Bits, giúp phát hiện lỗ hổng logic, mật mã và phân quyền trước khi triển khai.',
    authorOrg: 'Trail of Bits',
    sourceRepo: 'trailofbits/skills',
    sourceUrl: 'https://github.com/trailofbits/skills',
    githubStars: '8,729',
    githubStarsAsOf: '09/12/2026',
    license: 'CC-BY-SA-4.0',
    installCommand: '/plugin marketplace add trailofbits/skills',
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
    githubStars: '42',
    githubStarsAsOf: '09/12/2026',
    license: 'Apache-2.0',
    installCommand: '/plugin marketplace add cardano-foundation/cardano-dev-skills',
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
      'Cài đặt qua `/plugin marketplace add cardano-foundation/cardano-dev-skills` hoặc clone `cardano-dev-skills`.',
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
      'Bộ đôi chuẩn mực từ OpenZeppelin chính chủ & Pashov Audit Group (~229 Stars) về kiến trúc hợp đồng ERC-20/ERC-721 an toàn và kiểm toán Solidity.',
    summary:
      'Kết hợp tiêu chuẩn phát triển hợp đồng an toàn của OpenZeppelin với quy trình kiểm toán song song của Pashov Audit Group.',
    tldrAnswer:
      'OpenZeppelin & Pashov Solidity Security Suite kết hợp hai kho kỹ năng uy tín (OpenZeppelin/openzeppelin-skills và pashov/skills) giúp AI Agent áp dụng chuẩn Proxy ERC-7201, phân quyền AccessControl an toàn và quét lỗ hổng Solidity chuyên sâu.',
    authorOrg: 'OpenZeppelin & Pashov Audit Group',
    sourceRepo: 'OpenZeppelin/openzeppelin-skills',
    sourceUrl: 'https://github.com/OpenZeppelin/openzeppelin-skills',
    githubStars: '229',
    githubStarsAsOf: '09/12/2026',
    license: 'AGPL-3.0',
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
      'Kho Marketing Agent Skills lớn nhất GitHub (~65.3K Stars, MIT) gồm CRO, Copywriting, tâm lý học định giá, Email & chiến lược phễu tăng trưởng.',
    summary:
      'Xây dựng bởi Corey Haines dành cho Marketer và Founder để biến AI thành chuyên gia tăng trưởng thực thụ thay vì viết content sáo rỗng.',
    tldrAnswer:
      'Marketing Skills (coreyhaines31/marketingskills, ~65.300+ GitHub Stars, giấy phép MIT) là bộ kỹ năng Digital Marketing được ưa chuộng nhất trên GitHub, bao phủ tối ưu chuyển đổi (CRO), viết bài bán hàng (Copywriting), phễu email, định giá sản phẩm và phân tích tăng trưởng.',
    authorOrg: 'Corey Haines',
    sourceRepo: 'coreyhaines31/marketingskills',
    sourceUrl: 'https://github.com/coreyhaines31/marketingskills',
    githubStars: '65,330',
    githubStarsAsOf: '09/12/2026',
    license: 'MIT',
    installCommand: '/plugin marketplace add coreyhaines31/marketingskills',
    primaryTag: '65.3K Stars',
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
      'Cài đặt qua `/plugin marketplace add coreyhaines31/marketingskills`.',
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
      'Bộ kiểm toán SEO toàn diện (~35.2K Stars, MIT) với 26 sub-skills: Technical SEO, E-E-A-T, Schema JSON-LD, GEO/AEO và llms.txt.',
    summary:
      'Kho kỹ năng SEO nổi tiếng của AgriciDaniel giúp kiểm tra toàn bộ sức khỏe website trên cả Google Search truyền thống lẫn AI Search.',
    tldrAnswer:
      'Universal SEO Audit Suite (AgriciDaniel/claude-seo, ~35.200+ GitHub Stars, giấy phép MIT) tích hợp 26 sub-skills và 19 sub-agents để kiểm toán Technical SEO, cấu trúc E-E-A-T, dữ liệu có cấu trúc Schema JSON-LD, chuẩn llms.txt và mức độ sẵn sàng cho AI Agents.',
    authorOrg: 'AgriciDaniel',
    sourceRepo: 'AgriciDaniel/claude-seo',
    sourceUrl: 'https://github.com/AgriciDaniel/claude-seo',
    githubStars: '35,230',
    githubStarsAsOf: '09/12/2026',
    license: 'MIT',
    installCommand: '/plugin marketplace add AgriciDaniel/claude-seo',
    primaryTag: '35.2K Stars',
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
      'Skill chuyên sâu về GEO (~12.2K Stars, MIT): chấm điểm Citability, kiểm tra AI Crawlers (GPTBot, PerplexityBot) và tối ưu trích dẫn AI.',
    summary:
      'Tập trung 100% vào bài toán làm sao để thương hiệu và bài viết của bạn được các công cụ AI Search nhắc tên và dẫn nguồn.',
    tldrAnswer:
      'GEO-First AI Search Optimization (zubair-trabzada/geo-seo-claude, ~12.200+ GitHub Stars, MIT) chuyên đánh giá khả năng được trích dẫn (Citability Score), kiểm tra cấu hình cho AI Crawlers và tối ưu mật độ dữ liệu thực tế cho ChatGPT Search, Perplexity và Google AI Overviews.',
    authorOrg: 'Zubair Trabzada',
    sourceRepo: 'zubair-trabzada/geo-seo-claude',
    sourceUrl: 'https://github.com/zubair-trabzada/geo-seo-claude',
    githubStars: '12,202',
    githubStarsAsOf: '09/12/2026',
    license: 'MIT',
    installCommand: 'git clone https://github.com/zubair-trabzada/geo-seo-claude.git',
    primaryTag: '12.2K Stars • GEO',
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
      'Bộ Skill lập trình #1 thế giới (~335K Stars, >1 triệu lượt cài, MIT): ép AI Brainstorm → Lập Spec → Viết Test (TDD) → Review code.',
    summary:
      'Phát triển bởi Jesse Vincent (obra), giải quyết triệt để bệnh “AI nhảy vào sửa code bừa bãi làm hỏng tính năng cũ”.',
    tldrAnswer:
      'Superpowers (obra/superpowers, ~335.200+ GitHub Stars, giấy phép MIT) là bộ khung phương pháp kỹ thuật phần mềm cho AI Agent phổ biến nhất thế giới, buộc Agent phải brainstorm giải pháp, viết kế hoạch chi tiết, lập trình hướng kiểm thử (TDD) và tự review trước khi hoàn tất.',
    authorOrg: 'Jesse Vincent (obra)',
    sourceRepo: 'obra/superpowers',
    sourceUrl: 'https://github.com/obra/superpowers',
    githubStars: '335,242',
    githubStarsAsOf: '09/12/2026',
    license: 'MIT',
    installCommand: '/plugin install superpowers@claude-plugins-official',
    primaryTag: '335K Stars #1',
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
      'Hơn 335.200 sao và 1 triệu lượt cài đặt; giảm hẳn bug khi Vibe Coding dự án lớn.',
    ],
    limits: [
      'Quy trình chặt chẽ nên tốn nhiều lượt suy nghĩ hơn cho các sửa đổi quá nhỏ.',
    ],
    steps: [
      'Mở khóa bằng 10 VNE Points để xem link GitHub `obra/superpowers`.',
      'Cài đặt qua marketplace hoặc `/plugin install superpowers@claude-plugins-official`.',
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
      'Hệ thống tri thức thiết kế giao diện (~161K Stars, MIT) giúp AI chọn font, phối màu, layout chuẩn agency, triệt tiêu giao diện AI đại trà.',
    summary:
      'Kho quy tắc UI/UX hàng đầu giúp website React, Tailwind, Next.js do AI tạo ra trông sắc nét, có phân cấp thị giác và thân thiện di động.',
    tldrAnswer:
      'UI/UX Pro Max (nextlevelbuilder/ui-ux-pro-max-skill, ~161.400+ GitHub Stars, giấy phép MIT) cung cấp bộ quy tắc thiết kế chuyên sâu về typography, bảng màu, khoảng trắng và bố cục theo từng ngành hàng, giúp loại bỏ hoàn toàn kiểu giao diện AI rập khuôn.',
    authorOrg: 'NextLevelBuilder',
    sourceRepo: 'nextlevelbuilder/ui-ux-pro-max-skill',
    sourceUrl: 'https://github.com/nextlevelbuilder/ui-ux-pro-max-skill',
    githubStars: '161,455',
    githubStarsAsOf: '09/12/2026',
    license: 'MIT',
    installCommand: '/plugin marketplace add nextlevelbuilder/ui-ux-pro-max-skill',
    primaryTag: '161K Stars',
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
      'Bộ 3 kho Skill chính chủ từ Vercel (~35.7K Stars), Google Gemini (~4.9K Stars) và Cloudflare (~3.5K Stars) để build app & deploy Edge chuẩn xác.',
    summary:
      'Giúp AI Agent viết code React/Next.js, tích hợp Google Gemini API mới nhất và cấu hình Cloudflare Workers/Wrangler không bị lỗi cú pháp cũ.',
    tldrAnswer:
      'Official Cloud & AI SDK Pack tổng hợp 3 kho kỹ năng chính chủ từ Vercel Labs (vercel-labs/agent-skills, ~35.700+ Stars), Google Gemini (google-gemini/gemini-skills, ~4.900+ Stars) và Cloudflare (cloudflare/skills, ~3.500+ Stars) giúp lập trình viên xây dựng và triển khai ứng dụng web hiện đại chuẩn xác.',
    authorOrg: 'Vercel Labs • Google Gemini • Cloudflare',
    sourceRepo: 'vercel-labs/agent-skills',
    sourceUrl: 'https://github.com/vercel-labs/agent-skills',
    githubStars: '35,702',
    githubStarsAsOf: '09/12/2026',
    license: 'MIT (theo README)',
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
      'Kho kỹ năng nghiên cứu đạt ~60.2K Stars trên GitHub: lập kế hoạch Socratic (/ars-plan), giữ giọng văn tác giả và cổng kiểm soát chống bịa nguồn.',
    summary:
      'Quy trình khép kín 5 giai đoạn cho nhà nghiên cứu: Tìm hiểu (Research) → Viết (Write) → Phản biện (Review) → Sửa (Revise) → Hoàn thiện (Finalize).',
    tldrAnswer:
      'Academic Research Pipeline (Imbad0202/academic-research-skills, ~60.100+ GitHub Stars) là bộ quy trình nghiên cứu khoa học toàn diện cho AI Agent, nổi bật với lệnh đối thoại Socratic (/ars-plan), chuẩn hóa văn phong cá nhân và cơ chế chặn AI tự bịa tài liệu tham khảo.',
    authorOrg: 'Imbad0202 / Open Academic',
    sourceRepo: 'Imbad0202/academic-research-skills',
    sourceUrl: 'https://github.com/Imbad0202/academic-research-skills',
    githubStars: '60,184',
    githubStarsAsOf: '09/12/2026',
    license: 'CC-BY-NC-4.0 (phi thương mại)',
    installCommand: '/plugin marketplace add Imbad0202/academic-research-skills',
    primaryTag: '60.2K Stars',
    tags: ['Academic Pipeline', 'Socratic Plan', 'Anti-Hallucination', 'PhD'],
    compatibleAgents: ['Claude Code', 'Antigravity', 'Cursor', 'Gemini CLI'],
    formatLabel: 'GitHub Repo (SKILL.md)',
    languageLabel: 'English (Academic)',
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: true,
    adviceStudent:
      'Dùng lệnh `/ars-plan` ở đầu mỗi bài báo mới để AI đặt câu hỏi gợi mở giúp bạn làm rõ luận điểm trước khi viết.',
    benefitNote: 'Mở khóa link GitHub chính thức (~60.2K Stars) và lệnh cài bằng 10 VNE Points.',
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
      'Cài đặt qua `/plugin marketplace add Imbad0202/academic-research-skills` hoặc copy `SKILL.md` vào Gemini/Claude.',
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
    githubStars: '2,635',
    githubStarsAsOf: '09/12/2026',
    license: 'MIT',
    installCommand: '/plugin marketplace add https://github.com/K-Dense-AI/claude-scientific-writer',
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
      'Không gian viết khoa học chạy offline (~1.9K Stars, MIT) kết hợp LaTeX + Python + 100+ kỹ năng nghiên cứu cho giảng viên & NCS.',
    summary:
      'Giải pháp viết bài báo, tính toán định lượng bằng Python và biên dịch LaTeX hoàn toàn trên máy cá nhân, bảo mật dữ liệu nghiên cứu.',
    tldrAnswer:
      'Claude Prism (delibae/claude-prism, ~1.800+ GitHub Stars, giấy phép MIT) là môi trường viết khoa học offline-first kết hợp LaTeX, Python và hơn 100 kỹ năng nghiên cứu chạy trực tiếp trên máy cá nhân, đảm bảo an toàn dữ liệu chưa công bố.',
    authorOrg: 'delibae (Open Source)',
    sourceRepo: 'delibae/claude-prism',
    sourceUrl: 'https://github.com/delibae/claude-prism',
    githubStars: '1,884',
    githubStarsAsOf: '09/12/2026',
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
    githubStars: '157',
    githubStarsAsOf: '09/12/2026',
    license: 'MIT',
    installCommand: 'git clone https://github.com/cLin-c/paper-skill.git',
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
    githubStars: '80',
    githubStarsAsOf: '09/12/2026',
    license: 'MIT',
    installCommand: 'git clone https://github.com/ngtiendong/Academic-Research-Agent-Skill.git',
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
      'Kết hợp kho `KalarisLabs/research-agent-skills` (280+ skills) và `WenyuChiou/ai-research-skills` (~258 Stars, MIT) cho quy trình nghiên cứu đa nền tảng.',
    tldrAnswer:
      'Research Co-Scientist (KalarisLabs/research-agent-skills & WenyuChiou/ai-research-skills) cung cấp hơn 280 kỹ năng nghiên cứu chuẩn SKILL.md bao phủ từ tổng quan tài liệu, hình thành giả thuyết, thiết kế thực nghiệm, kiểm chứng trích dẫn đến viết bài báo.',
    authorOrg: 'KalarisLabs & WenyuChiou',
    sourceRepo: 'KalarisLabs/research-agent-skills',
    sourceUrl: 'https://github.com/KalarisLabs/research-agent-skills',
    githubStars: '258',
    githubStarsAsOf: '09/12/2026',
    license: 'MIT (theo README)',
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
      'Skill chính chủ từ Obsidian (~57.5K Stars, MIT) giúp sinh viên, giảng viên & nhà nghiên cứu xây dựng kho tri thức, giáo án và ghi chú liên kết.',
    summary:
      'Dạy AI Agent thao tác chuẩn mực với Markdown, Obsidian Bases và JSON Canvas để biến tài liệu học tập rời rạc thành "Bộ não thứ hai".',
    tldrAnswer:
      'Obsidian Official Skills (obsidianmd/obsidian-skills, ~57.500+ GitHub Stars, giấy phép MIT) là bộ kỹ năng chính chủ từ đội ngũ Obsidian, giúp AI Agent tạo ghi chú học tập Markdown có liên kết hai chiều, bảng cơ sở dữ liệu (Bases) và sơ đồ tư duy JSON Canvas.',
    authorOrg: 'Obsidian Official',
    sourceRepo: 'obsidianmd/obsidian-skills',
    sourceUrl: 'https://github.com/obsidianmd/obsidian-skills',
    githubStars: '57,530',
    githubStarsAsOf: '09/12/2026',
    license: 'MIT',
    installCommand: '/plugin marketplace add obsidianmd/obsidian-skills',
    primaryTag: '57.5K Stars • Official',
    tags: ['Obsidian', 'Second Brain', 'Study Notes', 'MIT'],
    compatibleAgents: ['Claude Code', 'Antigravity', 'Cursor', 'Gemini Skills'],
    formatLabel: 'GitHub Repo (MIT)',
    languageLabel: 'English / Multilingual',
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: true,
    adviceStudent:
      'Sinh viên nên dùng Obsidian kết hợp Skill này để gom toàn bộ slide bài giảng, công thức và tóm tắt sách vào một kho tri thức ôn thi cực nhanh.',
    benefitNote: 'Mở khóa link GitHub chính chủ Obsidian (~57.5K Stars) bằng 10 VNE Points.',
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
      'Cài đặt qua `/plugin marketplace add obsidianmd/obsidian-skills` vào thư mục Obsidian Vault của bạn.',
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
      'Biến bài báo khoa học phức tạp thành ghi chú đọc sâu (~1.5K Stars, MIT), tự liên kết với các bài báo đã đọc và đề tài nghiên cứu của bạn.',
    summary:
      'Giúp sinh viên làm khóa luận, học viên cao học và giảng viên đọc hiểu sâu paper theo đúng tư duy chuyên ngành thay vì tóm tắt hời hợt.',
    tldrAnswer:
      'DeepPaperNote (917Dhj/DeepPaperNote, ~1.400+ GitHub Stars, giấy phép MIT) giúp AI Agent đọc sâu từng bài báo khoa học, bóc tách phương pháp và đóng góp cốt lõi, đồng thời liên kết trực tiếp với các bài báo sẵn có trong kho ghi chú nghiên cứu của bạn.',
    authorOrg: '917Dhj (Open Source)',
    sourceRepo: '917Dhj/DeepPaperNote',
    sourceUrl: 'https://github.com/917Dhj/DeepPaperNote',
    githubStars: '1,484',
    githubStarsAsOf: '09/12/2026',
    license: 'MIT',
    installCommand: 'npx skills add 917Dhj/DeepPaperNote',
    primaryTag: '1.5K Stars',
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
    githubStars: '5',
    githubStarsAsOf: '09/12/2026',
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
      'Trung tâm điều phối AI Agent (~3.3K Stars, MIT) kết nối Zotero, MS Office/WPS, chuyển sơ đồ SVG sang PowerPoint và 27 kỹ năng học thuật.',
    summary:
      'Giải quyết bài toán thực tế của giảng viên và nghiên cứu sinh: kết nối phần mềm quản lý tài liệu Zotero với Word/PowerPoint tự động.',
    tldrAnswer:
      'Harness Anything (yb2460/harness-anything, ~3.300+ GitHub Stars, giấy phép MIT) tích hợp Zotero, MS Office/WPS, công cụ chuyển đổi sơ đồ SVG sang PowerPoint (.pptx) và 27 kỹ năng học thuật giúp giảng viên và sinh viên tự động hóa toàn bộ quy trình tài liệu.',
    authorOrg: 'yb2460 (Open Source)',
    sourceRepo: 'yb2460/harness-anything',
    sourceUrl: 'https://github.com/yb2460/harness-anything',
    githubStars: '3,338',
    githubStarsAsOf: '09/12/2026',
    license: 'MIT',
    installCommand: 'git clone https://github.com/yb2460/harness-anything.git',
    primaryTag: '3.3K Stars • Zotero',
    tags: ['Zotero', 'PowerPoint', 'MS Office', '27 Academic Skills'],
    compatibleAgents: ['Claude Code', 'Antigravity', 'Cursor'],
    formatLabel: 'GitHub Repo (MIT)',
    languageLabel: 'English / Multilingual',
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: true,
    adviceStudent:
      'Tính năng chuyển SVG sang PowerPoint (`.pptx`) cực kỳ hữu ích khi bạn muốn biến sơ đồ mô hình nghiên cứu thành hình vector chỉnh sửa được trên slide.',
    benefitNote: 'Mở khóa link GitHub chính thức (~3.3K Stars) bằng 10 VNE Points.',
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
      'Bộ khởi đầu chuẩn mực cho nhà nghiên cứu mới dùng AI Agent (~240+ Stars, MIT): thiết lập an toàn, rà soát chéo đa mô hình & quản lý nhiều đề tài.',
    summary:
      'Hướng dẫn từng bước cho giảng viên và nghiên cứu sinh thiết lập môi trường AI Agent an toàn, không mất dữ liệu và kiểm chứng chéo kết quả.',
    tldrAnswer:
      'Academic AI Starter Kit (letitbk/claude-academic-setup, ~240+ GitHub Stars, giấy phép MIT) cung cấp bộ kỹ năng nền tảng, cấu hình bảo vệ tệp nghiên cứu an toàn và quy trình đối chiếu chéo đa mô hình (Claude + Codex/Gemini) dành cho giảng viên và nghiên cứu sinh.',
    authorOrg: 'letitbk (Open Source)',
    sourceRepo: 'letitbk/claude-academic-setup',
    sourceUrl: 'https://github.com/letitbk/claude-academic-setup',
    githubStars: '240',
    githubStarsAsOf: '09/12/2026',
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
      'Bộ Skill chính chủ từ Hugging Face (~11.5K Stars, Apache-2.0) giúp AI Agent khai thác kho mô hình mở, dataset và thực nghiệm Machine Learning.',
    summary:
      'Kết nối AI Agent trực tiếp với hệ sinh thái Hugging Face Hub để tìm tập dữ liệu, đánh giá mô hình và chạy fine-tuning chuẩn xác.',
    tldrAnswer:
      'Hugging Face Official Skills (huggingface/skills, ~11.400+ GitHub Stars, giấy phép Apache-2.0) là bộ kỹ năng chính chủ từ Hugging Face giúp AI Agent tra cứu dataset học thuật, thử nghiệm mô hình ngôn ngữ mở và thiết lập pipeline Machine Learning chuẩn xác.',
    authorOrg: 'Hugging Face Official',
    sourceRepo: 'huggingface/skills',
    sourceUrl: 'https://github.com/huggingface/skills',
    githubStars: '11,492',
    githubStarsAsOf: '09/12/2026',
    license: 'Apache-2.0',
    installCommand: '/plugin marketplace add huggingface/skills',
    primaryTag: '11.5K Stars • HF',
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
      'Cài đặt qua `/plugin marketplace add huggingface/skills`.',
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
      'Vẽ sơ đồ kiến trúc, khung khái niệm nghiên cứu và lưu đồ bài giảng phong cách Excalidraw (~5.4K Stars) có vòng tự sửa lỗi hiển thị.',
    summary:
      'Biến mô tả văn bản thành file sơ đồ Excalidraw đẹp mắt, không bị đè chữ hay lệch mũi tên nhờ vòng kiểm tra hình ảnh.',
    tldrAnswer:
      'Excalidraw Diagram Skill (coleam00/excalidraw-diagram-skill, ~5.400+ GitHub Stars) dạy AI Agent tạo sơ đồ tư duy, khung mô hình nghiên cứu và lưu đồ giảng dạy chuẩn Excalidraw từ mô tả tự nhiên, tự động kiểm tra bố cục tránh chồng chéo chữ.',
    authorOrg: 'Cole Medin (coleam00)',
    sourceRepo: 'coleam00/excalidraw-diagram-skill',
    sourceUrl: 'https://github.com/coleam00/excalidraw-diagram-skill',
    githubStars: '5,418',
    githubStarsAsOf: '09/12/2026',
    license: 'Chưa khai báo giấy phép',
    installCommand: 'git clone https://github.com/coleam00/excalidraw-diagram-skill.git',
    primaryTag: '5.4K Stars • Diagram',
    tags: ['Excalidraw', 'Diagram', 'Flowchart', 'Conceptual Model'],
    compatibleAgents: ['Claude Code', 'Antigravity', 'Cursor', 'Gemini Skills'],
    formatLabel: 'GitHub Repo (SKILL.md)',
    languageLabel: 'English / Multilingual',
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent:
      'Sinh viên và giảng viên có thể dùng để vẽ nhanh sơ đồ mô hình nghiên cứu (Biến độc lập -> Trung gian -> Phụ thuộc) đưa vào slide hoặc báo cáo.',
    benefitNote: 'Mở khóa link GitHub chính thức (~5.4K Stars) bằng 10 VNE Points.',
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
      'Kho mẫu thực hành chính chủ Anthropic (~55.9K Stars, MIT) về RAG, trích xuất bảng biểu PDF/ảnh, đánh giá LLM và phân tích dữ liệu.',
    summary:
      'Tập hợp các notebook và công thức chuẩn mực nhất từ đội ngũ kỹ sư Anthropic để xây dựng ứng dụng AI xử lý dữ liệu và tài liệu thực tế.',
    tldrAnswer:
      'Anthropic Claude Cookbooks (anthropics/claude-cookbooks, ~55.800+ GitHub Stars, giấy phép MIT) cung cấp bộ công thức thực chiến chính chủ về trích xuất dữ liệu có cấu trúc từ PDF/biểu đồ, xây dựng hệ thống RAG chính xác và đánh giá chất lượng mô hình (Evals).',
    authorOrg: 'Anthropic Official',
    sourceRepo: 'anthropics/claude-cookbooks',
    sourceUrl: 'https://github.com/anthropics/claude-cookbooks',
    githubStars: '55,879',
    githubStarsAsOf: '09/12/2026',
    license: 'MIT',
    installCommand: 'git clone https://github.com/anthropics/claude-cookbooks.git',
    primaryTag: '55.9K Stars • Official',
    tags: ['RAG', 'Evals', 'Multimodal', 'Python', 'MIT'],
    compatibleAgents: ['Claude Code', 'Antigravity', 'Cursor', 'Jupyter'],
    formatLabel: 'GitHub Repo (Notebooks + Guides)',
    languageLabel: 'English (Python)',
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: true,
    adviceStudent:
      'Sinh viên làm đồ án AI/RAG hoặc trích xuất số liệu từ báo cáo tài chính PDF nên tham khảo thẳng các mẫu trong thư mục `capabilities/` và `skills/`.',
    benefitNote: 'Mở khóa link GitHub chính chủ Anthropic (~55.9K Stars) bằng 10 VNE Points.',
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
      'Thư viện tuyển chọn hơn 1,000 Agent Skills (~37.9K Stars, MIT) từ các đội ngũ kỹ thuật uy tín cho Python, SQL, Data Visualization & AI.',
    summary:
      'Danh mục chuẩn hóa giúp lập trình viên, nhà phân tích dữ liệu và giảng viên tìm nhanh skill sạch từ các nguồn đã kiểm duyệt.',
    tldrAnswer:
      'VoltAgent Awesome Agent Skills (VoltAgent/awesome-agent-skills, ~37.900+ GitHub Stars, giấy phép MIT) tổng hợp hơn 1.000 kỹ năng SKILL.md chất lượng cao từ các đội phát triển chính thức và cộng đồng, phủ rộng phân tích dữ liệu Python/SQL, trực quan hóa và tự động hóa.',
    authorOrg: 'VoltAgent',
    sourceRepo: 'VoltAgent/awesome-agent-skills',
    sourceUrl: 'https://github.com/VoltAgent/awesome-agent-skills',
    githubStars: '37,945',
    githubStarsAsOf: '09/12/2026',
    license: 'MIT',
    installCommand: 'git clone https://github.com/VoltAgent/awesome-agent-skills.git',
    primaryTag: '37.9K Stars • 1,000+ Skills',
    tags: ['Data Analysis', 'SQL', 'Python', 'Awesome List', 'MIT'],
    compatibleAgents: ['Claude Code', 'Codex', 'Gemini CLI', 'Cursor', 'Antigravity'],
    formatLabel: 'GitHub Repo (MIT)',
    languageLabel: 'English',
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent:
      'Dùng làm mục lục tra cứu khi bạn cần tìm nhanh một skill chuyên biệt cho SQL, Pandas, PostgreSQL hoặc Docker.',
    benefitNote: 'Mở khóa link GitHub chính thức (~37.9K Stars) bằng 10 VNE Points.',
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
      'Kho 3,000+ Agent Skills tái sử dụng (~51.2K Stars, MIT) kèm công cụ tìm kiếm danh mục cục bộ và xem trước kế hoạch (plan preview).',
    summary:
      'Hệ thống AAS Core giúp bạn quản lý, tìm kiếm và kích hoạt chọn lọc hàng nghìn kỹ năng trên Claude Code, Codex, Cursor và Gemini CLI.',
    tldrAnswer:
      'Agentic Awesome Skills (sickn33/agentic-awesome-skills, ~51.200+ GitHub Stars, giấy phép MIT) cung cấp hơn 3.000 kỹ năng tái sử dụng cùng trình quản lý danh mục cục bộ AAS Core, cho phép tìm kiếm và xem trước kế hoạch trước khi chạy trên Claude, Cursor và Gemini CLI.',
    authorOrg: 'sickn33 (Open Source)',
    sourceRepo: 'sickn33/agentic-awesome-skills',
    sourceUrl: 'https://github.com/sickn33/agentic-awesome-skills',
    githubStars: '51,208',
    githubStarsAsOf: '09/12/2026',
    license: 'MIT',
    installCommand: 'git clone https://github.com/sickn33/agentic-awesome-skills.git',
    primaryTag: '51.2K Stars • 3,000+ Skills',
    tags: ['Catalog', 'Data & AI', 'MCP', 'MIT'],
    compatibleAgents: ['Claude Code', 'Codex', 'Cursor', 'Gemini CLI', 'Antigravity'],
    formatLabel: 'GitHub Repo (MIT)',
    languageLabel: 'English',
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent:
      'Nhờ cơ chế tìm kiếm chọn lọc (local catalog discovery), bạn tránh được lỗi nạp quá tải ngữ cảnh cho AI.',
    benefitNote: 'Mở khóa link GitHub chính thức (~51.2K Stars) bằng 10 VNE Points.',
    useCases: [
      'Tìm nhanh kỹ năng phù hợp cho bài toán dữ liệu, tự động hóa hoặc lập trình.',
      'Xem trước kế hoạch thực thi (plan preview) trước khi Agent sửa tệp.',
    ],
    pros: [
      'Quy mô cực lớn (~51.2K Stars) nhưng có công cụ lọc chọn lọc thông minh.',
    ],
    limits: [
      'Với các bài toán học thuật đặc thù, nên ưu tiên các bộ skill chuyên ngành NCKH.',
    ],
    steps: [
      'Mở khóa bằng 10 VNE Points để xem link GitHub `sickn33/agentic-awesome-skills`.',
      'Cài đặt qua `git clone https://github.com/sickn33/agentic-awesome-skills.git`.',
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
      'Kho Product Management Skills nổi tiếng nhất GitHub (~28.6K Stars, MIT): Discovery, viết PRD, User Stories, Định vị & Tăng trưởng.',
    summary:
      'Trang bị cho sinh viên Quản trị/Kinh tế số, Product Manager và Founder hơn 100 kỹ năng thực chiến từ ý tưởng đến ra mắt sản phẩm.',
    tldrAnswer:
      'PM Skills Marketplace (phuryn/pm-skills, ~28.600+ GitHub Stars, giấy phép MIT) cung cấp hơn 100 kỹ năng Quản trị Sản phẩm (Product Management) từ nghiên cứu người dùng (Discovery), viết tài liệu PRD, ưu tiên tính năng đến chiến lược ra mắt sản phẩm.',
    authorOrg: 'Paweł Huryn (phuryn)',
    sourceRepo: 'phuryn/pm-skills',
    sourceUrl: 'https://github.com/phuryn/pm-skills',
    githubStars: '28,648',
    githubStarsAsOf: '09/12/2026',
    license: 'MIT',
    installCommand: 'claude plugin marketplace add phuryn/pm-skills',
    primaryTag: '28.6K Stars • PM',
    tags: ['Product Management', 'PRD', 'Startup', 'Strategy', 'MIT'],
    compatibleAgents: ['Claude Code', 'Antigravity', 'Cursor', 'Gemini Skills', 'ChatGPT Projects'],
    formatLabel: 'GitHub Repo (MIT)',
    languageLabel: 'English',
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent:
      'Sinh viên làm đồ án Khởi nghiệp (Startup Pitch) hoặc thi Product Case Competition có thể dùng bộ skill này để viết PRD và phân tích đối thủ cực chuẩn.',
    benefitNote: 'Mở khóa link GitHub chính thức (~28.6K Stars) bằng 10 VNE Points.',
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
      'Skill chính chủ từ Remotion (~9K Stars) giúp AI Agent lập trình video bài giảng, biểu đồ chuyển động và phụ đề tự động bằng React.',
    summary:
      'Giải pháp đột phá cho giảng viên, nhà sáng tạo nội dung giáo dục và kỹ sư muốn xuất video MP4 sắc nét trực tiếp từ code React.',
    tldrAnswer:
      'Remotion Official Video Skills (remotion-dev/skills, ~9.000+ GitHub Stars) là bộ kỹ năng chính chủ dạy AI Agent dựng video bài giảng, hoạt họa biểu đồ số liệu và phụ đề đồng bộ bằng React + TypeScript rồi render ra file MP4 chuyên nghiệp.',
    authorOrg: 'Remotion Official',
    sourceRepo: 'remotion-dev/skills',
    sourceUrl: 'https://github.com/remotion-dev/skills',
    githubStars: '9,048',
    githubStarsAsOf: '09/12/2026',
    license: 'Chưa khai báo giấy phép',
    installCommand: 'npx skills add remotion-dev/skills',
    primaryTag: '9K Stars • Video',
    tags: ['Remotion', 'Video Lecture', 'Captions', 'React'],
    compatibleAgents: ['Claude Code', 'Antigravity', 'Cursor'],
    formatLabel: 'GitHub Repo (SKILL.md)',
    languageLabel: 'English (React/TS)',
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent:
      'Giảng viên và sinh viên truyền thông có thể dùng để tạo video giải thích biểu đồ kinh tế hoặc video giới thiệu đồ án cực kỳ chuyên nghiệp.',
    benefitNote: 'Mở khóa link GitHub chính chủ Remotion (~9K Stars) bằng 10 VNE Points.',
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
      'Kết hợp `proficientlyjobs/proficiently-claude-skills` (~488 Stars) và `amanattar/resume-tailoring-skill` (MIT) dành cho sinh viên sắp tốt nghiệp & người đi làm.',
    tldrAnswer:
      'ATS Resume Tailoring & Career Prep kết hợp hai kho kỹ năng uy tín (proficiently-claude-skills và resume-tailoring-skill, MIT) giúp sinh viên và ứng viên đối chiếu CV gốc với tin tuyển dụng (JD), tối ưu từ khóa vượt lọc ATS và luyện trả lời phỏng vấn STAR trung thực.',
    authorOrg: 'Proficiently & Aman Attar',
    sourceRepo: 'proficientlyjobs/proficiently-claude-skills',
    sourceUrl: 'https://github.com/proficientlyjobs/proficiently-claude-skills',
    githubStars: '488',
    githubStarsAsOf: '09/12/2026',
    license: 'MIT (theo README)',
    installCommand: 'git clone https://github.com/proficientlyjobs/proficiently-claude-skills.git',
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
    title: 'Composio Awesome Claude Skills (81.3K Stars Mega Directory)',
    categorySlug: 'career-productivity',
    categoryName: 'Nghề nghiệp, Sáng tạo & Năng suất',
    costType: 'opensource',
    pointsCost: 10,
    difficulty: 'Cơ bản',
    shortDesc:
      'Danh mục Claude Skills lớn bậc nhất GitHub (~81.3K Stars) tổng hợp công cụ tự động hóa văn phòng, Notion, Workspace, nghiên cứu & năng suất.',
    summary:
      'Kho tuyển chọn hàng đầu của ComposioHQ giúp cá nhân, giảng viên và đội nhóm tìm đúng kỹ năng tự động hóa công việc hằng ngày.',
    tldrAnswer:
      'Composio Awesome Claude Skills (ComposioHQ/awesome-claude-skills, ~81.300+ GitHub Stars) là một trong những thư mục tuyển chọn Agent Skills lớn nhất trên GitHub, tổng hợp các kỹ năng và công cụ kết nối Notion, Google Workspace, Slack, nghiên cứu và năng suất cá nhân.',
    authorOrg: 'ComposioHQ',
    sourceRepo: 'ComposioHQ/awesome-claude-skills',
    sourceUrl: 'https://github.com/ComposioHQ/awesome-claude-skills',
    githubStars: '81,302',
    githubStarsAsOf: '09/12/2026',
    license: 'Apache-2.0 (theo README)',
    installCommand: 'git clone https://github.com/ComposioHQ/awesome-claude-skills.git',
    primaryTag: '81.3K Stars #1 Dir',
    tags: ['Productivity', 'Workspace', 'Automation', 'Awesome List'],
    compatibleAgents: ['Claude Code', 'Claude Web', 'Antigravity', 'Cursor', 'Gemini Skills'],
    formatLabel: 'GitHub Curated Directory',
    languageLabel: 'English',
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent:
      'Bookmark repo này như một cuốn danh bạ mỗi khi bạn muốn tìm skill kết nối AI với Google Docs, Notion hoặc tự động hóa lịch học.',
    benefitNote: 'Mở khóa link GitHub (~81.3K Stars) bằng 10 VNE Points.',
    useCases: [
      'Tìm nhanh các skill tự động hóa Google Workspace, Notion và ghi chú công việc.',
      'Khám phá các bộ workflow cộng đồng đã được kiểm duyệt độ phổ biến.',
    ],
    pros: [
      'Hơn 81.300 sao trên GitHub, cập nhật liên tục các công cụ năng suất mới.',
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
        q: 'Người không biết lập trình có khai thác được kho 81.3K Stars này không?',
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
      'Kho Skill làm slide nổi tiếng nhất GitHub (~34.2K Stars, MIT): biến AI Agent thành nhà thiết kế slide tương tác đẹp chuẩn tạp chí ngay trên trình duyệt.',
    summary:
      'Khai thác sức mạnh HTML/CSS của AI Agent để tạo bộ slide thuyết trình có hoạt họa mượt, responsive và xuất ra file tự chạy độc lập.',
    tldrAnswer:
      'Frontend Slides (zarazhangrui/frontend-slides, ~34.100+ GitHub Stars, giấy phép MIT) là bộ kỹ năng thiết kế slide phổ biến nhất trên GitHub, giúp AI Agent tạo ra các bài thuyết trình HTML/CSS chuẩn thẩm mỹ tạp chí, mượt mà trên mọi màn hình mà không cần cài phần mềm phức tạp.',
    authorOrg: 'Zara Zhang (zarazhangrui)',
    sourceRepo: 'zarazhangrui/frontend-slides',
    sourceUrl: 'https://github.com/zarazhangrui/frontend-slides',
    githubStars: '34,158',
    githubStarsAsOf: '09/12/2026',
    license: 'MIT',
    installCommand: '/plugin marketplace add https://github.com/zarazhangrui/frontend-slides',
    primaryTag: '34.2K Stars • Slides',
    tags: ['Slides', 'Presentation', 'HTML Deck', 'MIT'],
    compatibleAgents: ['Claude Code', 'Antigravity', 'Cursor', 'Codex', 'Gemini Skills'],
    formatLabel: 'GitHub Repo (MIT)',
    languageLabel: 'English / Multilingual',
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent:
      'Rất phù hợp cho sinh viên và giảng viên muốn làm bài thuyết trình ấn tượng, có hiệu ứng chuyển cảnh mượt và mở trực tiếp bằng Chrome/Edge.',
    benefitNote: 'Mở khóa link GitHub chính thức (~34.2K Stars) bằng 10 VNE Points.',
    useCases: [
      'Thiết kế Pitch Deck khởi nghiệp, slide giới thiệu dự án hoặc bài giảng tương tác.',
      'Chuyển đổi nội dung báo cáo dài thành slide cô đọng, giàu phân cấp thị giác.',
    ],
    pros: [
      'Hơn 34.100 sao trên GitHub, loại bỏ hoàn toàn kiểu slide chữ dày đặc nhàm chán.',
    ],
    limits: [
      'Đầu ra mặc định là file HTML trình chiếu trên web (có thể in ra PDF hoặc kết hợp skill xuất PPTX).',
    ],
    steps: [
      'Mở khóa bằng 10 VNE Points để xem link GitHub `zarazhangrui/frontend-slides`.',
      'Cài qua `/plugin marketplace add https://github.com/zarazhangrui/frontend-slides` hoặc nạp `SKILL.md` vào Gemini/Claude.',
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
      'Skill thiết kế đa năng (~32K Stars, MIT) với thư viện 92 phong cách có ảnh mẫu, hỗ trợ xuất PowerPoint (.pptx) chỉnh sửa trực tiếp & Infographic.',
    summary:
      'Cho phép người dùng chọn 3 trong 6 hướng thiết kế trước khi xuất ra file PowerPoint `.pptx` có thể chỉnh sửa từng khung chữ và hình ảnh.',
    tldrAnswer:
      'Huashu Design (alchaincyf/huashu-design, ~31.900+ GitHub Stars, giấy phép MIT) cung cấp thư viện 92 phong cách thị giác cùng quy trình tạo bài thuyết trình PowerPoint (.pptx) chỉnh sửa được hoàn toàn, kèm Infographic và sơ đồ minh họa.',
    authorOrg: 'alchaincyf (Open Source)',
    sourceRepo: 'alchaincyf/huashu-design',
    sourceUrl: 'https://github.com/alchaincyf/huashu-design',
    githubStars: '31,981',
    githubStarsAsOf: '09/12/2026',
    license: 'MIT',
    installCommand: 'npx skills add alchaincyf/huashu-design',
    primaryTag: '32K Stars • PPTX',
    tags: ['Editable PPTX', '92 Styles', 'Infographic', 'MIT'],
    compatibleAgents: ['Claude Code', 'Codex', 'Cursor', 'Antigravity'],
    formatLabel: 'GitHub Repo (MIT)',
    languageLabel: 'English / Chinese / Multilingual',
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent:
      'Điểm mạnh nhất là bạn được xem trước nhiều phương án phong cách trước khi chốt render thành file `.pptx` chỉnh sửa được.',
    benefitNote: 'Mở khóa link GitHub chính thức (~32K Stars) bằng 10 VNE Points.',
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
      'Bộ Office mã nguồn mở (~13.7K Stars, Apache-2.0) kèm CLI & Agent Skill giúp AI tạo và chỉnh sửa trực tiếp file PowerPoint (.pptx), Word & Excel.',
    summary:
      'Giải pháp trọn gói của Genspark AI cho phép Claude Code, Cursor và Codex thao tác trực tiếp trên file `.pptx` thật ngay trên máy tính.',
    tldrAnswer:
      'GenOffice (genspark-ai/genoffice, ~13.700+ GitHub Stars, giấy phép Apache-2.0) là bộ ứng dụng văn phòng mã nguồn mở tích hợp CLI và Agent Skill, giúp AI Agent tạo mới và chỉnh sửa trực tiếp các file PowerPoint (.pptx), Word và Excel chạy cục bộ với API Key cá nhân.',
    authorOrg: 'Genspark AI',
    sourceRepo: 'genspark-ai/genoffice',
    sourceUrl: 'https://github.com/genspark-ai/genoffice',
    githubStars: '13,705',
    githubStarsAsOf: '09/12/2026',
    license: 'Apache-2.0',
    installCommand: 'npx skills add genspark-ai/genoffice',
    primaryTag: '13.7K Stars • PPTX',
    tags: ['PowerPoint', 'GenOffice', 'BYOK', 'Apache-2.0'],
    compatibleAgents: ['Claude Code', 'Codex', 'Cursor', 'Antigravity'],
    formatLabel: 'GitHub Repo (Apache-2.0)',
    languageLabel: 'English',
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent:
      'Phù hợp cho người dùng muốn có vừa giao diện chỉnh sửa slide trực quan vừa có Agent Skill tự động điền và sửa nội dung `.pptx`.',
    benefitNote: 'Mở khóa link GitHub chính thức (~13.7K Stars, Apache-2.0) bằng 10 VNE Points.',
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
      'Skill tạo bài thuyết trình (~11.7K Stars, AGPL-3.0) cho phép chỉnh sửa trực quan ngay trên trình duyệt rồi xuất ra PPTX, PDF hoặc HTML.',
    summary:
      'Giải quyết bài toán khó chịu nhất khi làm slide bằng AI: chỉnh sửa lại từng chi tiết trực tiếp trên trình duyệt trước khi tải file PowerPoint `.pptx`.',
    tldrAnswer:
      'Dashi PPT Skill (chuspeeism/dashi-ppt-skill, ~11.700+ GitHub Stars, giấy phép AGPL-3.0) giúp AI Agent sinh bộ slide theo nhiều chủ đề thẩm mỹ, cho phép bạn tinh chỉnh trực tiếp trên trình duyệt và xuất ra định dạng PowerPoint (.pptx), PDF hoặc HTML.',
    authorOrg: 'chuspeeism (Open Source)',
    sourceRepo: 'chuspeeism/dashi-ppt-skill',
    sourceUrl: 'https://github.com/chuspeeism/dashi-ppt-skill',
    githubStars: '11,702',
    githubStarsAsOf: '09/12/2026',
    license: 'AGPL-3.0',
    installCommand: 'npx dashi-ppt-skill@latest',
    primaryTag: '11.7K Stars • PPTX',
    tags: ['PowerPoint', 'Browser Editor', 'PDF Export', 'PPTX'],
    compatibleAgents: ['Claude Code', 'Antigravity', 'Cursor', 'Codex'],
    formatLabel: 'GitHub Repo (AGPL-3.0)',
    languageLabel: 'English / Multilingual',
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent:
      'Rất tiện cho sinh viên và nhân viên văn phòng muốn xem trước, sửa câu chữ ngay trên web rồi mới xuất file `.pptx` đi nộp.',
    benefitNote: 'Mở khóa link GitHub chính thức (~11.7K Stars) bằng 10 VNE Points.',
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
      'Cài đặt skill via `npx dashi-ppt-skill@latest`.',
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
      'Skill chuyên biệt cho Slide Học thuật (~1.8K Stars, MIT): bảo vệ khóa luận/luận án, báo cáo hội nghị khoa học với Action Titles & chuẩn trích dẫn.',
    summary:
      'Hoạt động song hành cùng `pptx` của Anthropic, áp đặt kỷ luật lập luận học thuật, trình bày bảng biểu và trích dẫn nguồn rõ ràng trên từng slide.',
    tldrAnswer:
      'Academic PPTX Skill (Gabberflast/academic-pptx-skill, ~1.800+ GitHub Stars, giấy phép MIT) chuyên tạo slide bảo vệ khóa luận, luận án tiến sĩ và báo cáo hội thảo khoa học, bắt buộc dùng tiêu đề hành động (Action Titles), kỷ luật trình bày biểu đồ và trích dẫn nguồn chuẩn.',
    authorOrg: 'Gabberflast (Open Source)',
    sourceRepo: 'Gabberflast/academic-pptx-skill',
    sourceUrl: 'https://github.com/Gabberflast/academic-pptx-skill',
    githubStars: '1,834',
    githubStarsAsOf: '09/12/2026',
    license: 'MIT',
    installCommand: 'git clone https://github.com/Gabberflast/academic-pptx-skill.git',
    primaryTag: '1.8K Stars • Defense',
    tags: ['Thesis Defense', 'Academic PPTX', 'Conference', 'MIT'],
    compatibleAgents: ['Claude Code', 'Antigravity', 'Cursor', 'Gemini Skills', 'ChatGPT Projects'],
    formatLabel: 'GitHub Repo (MIT)',
    languageLabel: 'English (Academic)',
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: true,
    adviceStudent:
      'Sinh viên chuẩn bị bảo vệ Khóa luận tốt nghiệp hoặc NCS bảo vệ Luận án nên dùng skill này để biến 60 trang Word thành 15 slide bảo vệ súc tích, không bị hội đồng chê "bê nguyên chữ lên slide".',
    benefitNote: 'Mở khóa link GitHub chính thức (~1.8K Stars, MIT) bằng 10 VNE Points.',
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
      'Chuyển bài báo, code và tài liệu thành file PPTX chỉnh sửa gốc (~733 Stars, MIT): có biểu đồ Native, công thức toán, Speaker Notes & Animation.',
    summary:
      'Tích hợp quy trình tự kiểm duyệt (critic review) trước khi xuất file PowerPoint, hỗ trợ cả hiệu ứng bấm chuột và ghi chú diễn giả.',
    tldrAnswer:
      'Slides Maker (addsumtech/slides_maker, ~733+ GitHub Stars, giấy phép MIT) biến bài báo khoa học, mã nguồn hoặc tài liệu kỹ thuật thành file PowerPoint (.pptx) chỉnh sửa gốc hoàn toàn, bao gồm biểu đồ native, công thức toán học, ghi chú diễn giả (Speaker Notes) và hiệu ứng click-build.',
    authorOrg: 'addsumtech (Open Source)',
    sourceRepo: 'addsumtech/slides_maker',
    sourceUrl: 'https://github.com/addsumtech/slides_maker',
    githubStars: '733',
    githubStarsAsOf: '09/12/2026',
    license: 'MIT',
    installCommand: 'npx skills add addsumtech/slides_maker',
    primaryTag: '733 Stars • Native PPTX',
    tags: ['Native Charts', 'Equations', 'Speaker Notes', 'MIT'],
    compatibleAgents: ['Claude Code', 'Codex', 'Antigravity', 'Cursor'],
    formatLabel: 'GitHub Repo (MIT)',
    languageLabel: 'English',
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: true,
    adviceStudent:
      'Cực kỳ hữu ích cho giảng viên và nghiên cứu sinh cần chèn công thức toán/kinh tế lượng và biểu đồ số liệu chỉnh sửa được vào PowerPoint.',
    benefitNote: 'Mở khóa link GitHub chính thức (~733 Stars, MIT) bằng 10 VNE Points.',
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
      'Hệ thống thiết kế PowerPoint chuẩn công ty tư vấn (~361+ Stars, Apache-2.0 & MIT): 70 mẫu layout, nguyên lý Kim tự tháp & Storyline.',
    summary:
      'Kết hợp `likaku/Mck-ppt-design-skill` (70 layout `python-pptx`) và `andreworia/claude-powerpoint-skills` (12 skill tư vấn chiến lược).',
    tldrAnswer:
      'Consulting PPT Design System kết hợp hai kho kỹ năng (likaku/Mck-ppt-design-skill và andreworia/claude-powerpoint-skills) cung cấp 70 mẫu layout PowerPoint chuẩn McKinsey/BCG cùng 12 quy tắc xây dựng Storyline, chọn biểu đồ và Action Titles thuyết phục ban lãnh đạo.',
    authorOrg: 'likaku & Andrew Oria',
    sourceRepo: 'likaku/Mck-ppt-design-skill',
    sourceUrl: 'https://github.com/likaku/Mck-ppt-design-skill',
    githubStars: '361',
    githubStarsAsOf: '09/12/2026',
    license: 'Apache-2.0',
    installCommand: 'git clone https://github.com/likaku/Mck-ppt-design-skill',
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
      'Học đúng file Template PowerPoint (.pptx) có sẵn của trường/công ty để sinh slide đúng nhận diện (~314+ Stars, MIT) + Marp Markdown Slides.',
    summary:
      'Kết hợp `ferdinandobons/brand-docs` (học template `.pptx/.docx/.xlsx` sẵn có) và `robonuggets/marp-slides` (22 mẫu Marp deck).',
    tldrAnswer:
      'BrandDocs & Marp Slides kết hợp ferdinandobons/brand-docs (~314 Stars, MIT) và robonuggets/marp-slides (~336 Stars), giúp AI Agent học cấu trúc file PowerPoint mẫu của trường đại học hoặc doanh nghiệp để xuất slide mới giữ nguyên logo, font chữ và màu sắc nhận diện.',
    authorOrg: 'Ferdinandobons & RoboNuggets',
    sourceRepo: 'ferdinandobons/brand-docs',
    sourceUrl: 'https://github.com/ferdinandobons/brand-docs',
    githubStars: '314',
    githubStarsAsOf: '09/12/2026',
    license: 'MIT',
    installCommand: '/plugin marketplace add ferdinandobons/brand-docs',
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
      'Cài đặt `/plugin marketplace add ferdinandobons/brand-docs` vào dự án.',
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
