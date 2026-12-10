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

  // ============================================================================
  // 3. ĐỢT BỔ SUNG 09/12/2026: 63 SKILLS MỚI (SAO + GIẤY PHÉP LẤY TỪ GITHUB 09/12/2026,
  //    MÔ TẢ THEO README, CHƯA CÀI THỬ, CHƯA GHI LỆNH CÀI VÌ CHƯA KIỂM CHỨNG)
  // ============================================================================
  {
    slug: "viet-nhu-nguoi-vietnamese-humanizer",
    title: "Viết như người: Chống giọng văn AI tiếng Việt",
    categorySlug: "career-productivity",
    categoryName: "Nghề nghiệp, Sáng tạo & Năng suất",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Cơ bản",
    shortDesc: "Skill chống giọng văn AI cho tiếng Việt: tiêu đề slide nêu kết luận, email đúng xưng hô, bỏ câu độn như \"Trong bối cảnh hiện nay\".",
    summary: "Bộ quy tắc viết tiếng Việt tự nhiên cho Claude Code, Codex, Cursor, kèm bộ benchmark 87 tình huống theo README.",
    tldrAnswer: "Viết như người (anhnx000/viet-nhu-nguoi) là repo mã nguồn mở trên GitHub với 88 sao (tính đến 09/12/2026), giấy phép MIT. Skill chống giọng văn AI cho tiếng Việt: tiêu đề slide nêu kết luận, email đúng xưng hô, bỏ câu độn như \"Trong bối cảnh hiện nay\".",
    authorOrg: "anhnx000",
    sourceRepo: "anhnx000/viet-nhu-nguoi",
    sourceUrl: "https://github.com/anhnx000/viet-nhu-nguoi",
    githubStars: "88",
    githubStarsAsOf: "09/12/2026",
    license: "MIT",
    primaryTag: "88 Stars",
    tags: [
      "Vietnamese Writing",
      "Humanizer",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Codex",
      "Cursor",
      "Gemini CLI",
      "OpenCode"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "Tiếng Việt / English",
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Dùng sau khi AI viết xong bản nháp, rồi tự đọc lại một lượt: skill giúp bớt giọng máy, không thay được ý của bạn.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Chuốt lại email, báo cáo, bài đăng tiếng Việt do AI soạn cho bớt giọng máy.",
      "Sửa tiêu đề slide thành câu nêu kết luận thay vì \"Tổng quan\", \"Thách thức\".",
      "Rà bài viết của sinh viên để chỉ ra các dấu hiệu văn AI phổ biến."
    ],
    pros: [
      "Viết riêng cho tiếng Việt, README có bản tiếng Việt.",
      "Dựa trên hướng dẫn \"Signs of AI writing\" của Wikipedia và dự án blader/humanizer."
    ],
    limits: [
      "Repo mới (tạo 11/2026) nên còn ít người dùng; nên đọc kỹ ví dụ trước khi áp dụng cho văn bản quan trọng.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `anhnx000/viet-nhu-nguoi` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Viết như người dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Viết như người chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo anhnx000/viet-nhu-nguoi và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use the viet-nhu-nguoi skill to rewrite this Vietnamese email so it sounds like a real colleague wrote it. Keep every fact, fix forms of address, and remove filler phrases: [PASTE TEXT]"
  },
  {
    slug: "vietnamese-language-skill-trussary",
    title: "Vietnamese Language Skill: Viết quảng cáo tiếng Việt chuẩn nghề",
    categorySlug: "marketing-seo-geo",
    categoryName: "Digital Marketing & SEO/GEO",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Cơ bản",
    shortDesc: "5 skill giúp Claude viết tiếng Việt như người làm nghề: tránh văn dịch, đúng đại từ, CTA tự nhiên, cảnh báo từ quảng cáo tuyệt đối.",
    summary: "Bộ skill sửa lỗi \"văn dịch\" khi AI viết tiếng Việt, theo README gồm cả định dạng tiền tệ và từ ngữ quảng cáo có thể vi phạm luật Việt Nam.",
    tldrAnswer: "Vietnamese Language Skill (trussary/vietnamese-language-skill) là repo mã nguồn mở trên GitHub với 108 sao (tính đến 09/12/2026), giấy phép MIT. 5 skill giúp Claude viết tiếng Việt như người làm nghề: tránh văn dịch, đúng đại từ, CTA tự nhiên, cảnh báo từ quảng cáo tuyệt đối.",
    authorOrg: "Trussary",
    sourceRepo: "trussary/vietnamese-language-skill",
    sourceUrl: "https://github.com/trussary/vietnamese-language-skill",
    githubStars: "108",
    githubStarsAsOf: "09/12/2026",
    license: "MIT",
    primaryTag: "108 Stars",
    tags: [
      "Vietnamese Copywriting",
      "Ad Compliance",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "claude.ai",
      "Cursor"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "Tiếng Việt / English",
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Sinh viên marketing nên so sánh bản trước và sau khi dùng skill để học cách viết CTA tiếng Việt tự nhiên.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Viết quảng cáo Facebook, landing page tiếng Việt không bị giọng dịch máy.",
      "Kiểm tra bài quảng cáo có dùng từ tuyệt đối như \"tốt nhất\", \"số 1\" hay không.",
      "Chuẩn hóa cách ghi giá tiền, đơn vị theo kiểu Việt Nam."
    ],
    pros: [
      "Nhắm đúng lỗi phổ biến của AI khi viết tiếng Việt.",
      "README có bản tiếng Việt và ví dụ đối chiếu cho từng skill."
    ],
    limits: [
      "Phần cảnh báo pháp lý chỉ mang tính nhắc nhở, không thay cho việc kiểm tra quy định quảng cáo hiện hành.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `trussary/vietnamese-language-skill` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Vietnamese Language Skill dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Vietnamese Language Skill chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo trussary/vietnamese-language-skill và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use the Vietnamese language skills to write three Facebook ad variants in Vietnamese for [PRODUCT], targeting [AUDIENCE]. Avoid absolute claims and use natural Vietnamese CTAs."
  },
  {
    slug: "kit-viet-mochistudio",
    title: "Kit Việt: Bộ AI Agent tiếng Việt cho 20 nghề",
    categorySlug: "career-productivity",
    categoryName: "Nghề nghiệp, Sáng tạo & Năng suất",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Trung bình",
    shortDesc: "Quy trình nghề đóng gói sẵn cho người đi làm ở Việt Nam: kế toán, nhân sự, xây dựng, pháp lý... với skill và trợ lý có phân quyền.",
    summary: "Theo README, mỗi bộ nghề gồm skill (cách làm một việc cụ thể) và trợ lý chia vai thu thập, thực thi, gác cổng, điều phối.",
    tldrAnswer: "Kit Việt (mochistudio-vn/kitviet) là repo mã nguồn mở trên GitHub với 25 sao (tính đến 09/12/2026), giấy phép MIT. Quy trình nghề đóng gói sẵn cho người đi làm ở Việt Nam: kế toán, nhân sự, xây dựng, pháp lý... với skill và trợ lý có phân quyền.",
    authorOrg: "MochiStudio",
    sourceRepo: "mochistudio-vn/kitviet",
    sourceUrl: "https://github.com/mochistudio-vn/kitviet",
    githubStars: "25",
    githubStarsAsOf: "09/12/2026",
    license: "MIT",
    primaryTag: "25 Stars",
    tags: [
      "Vietnamese Workflows",
      "20 Professions",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "claude.ai",
      "Codex",
      "Cursor",
      "Gemini CLI",
      "Antigravity",
      "Windsurf",
      "OpenCode",
      "GitHub Copilot"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "Tiếng Việt",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Chỉ cài bộ nghề mình cần thay vì cài toàn bộ, vì repo có hơn 1.400 file SKILL.md.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Soạn hợp đồng, JD, đối chiếu công nợ theo quy trình có sẵn.",
      "Giảng viên minh họa cách đóng gói quy trình nghề thành AI Agent.",
      "Doanh nghiệp nhỏ thử dựng trợ lý AI cho từng phòng ban."
    ],
    pros: [
      "Viết bằng tiếng Việt, nhắm bối cảnh doanh nghiệp Việt.",
      "Phân quyền trợ lý rõ ràng (chỉ đọc, soạn nháp, chỉ báo lỗi)."
    ],
    limits: [
      "Repo rất mới (tạo 11/2026), ít sao; README có nhắc \"Bản Pro\" trả phí ngoài bản mã nguồn mở.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `mochistudio-vn/kitviet` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Kit Việt dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Kit Việt chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo mochistudio-vn/kitviet và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use the Kit Viet accounting skills to prepare a receivables reconciliation checklist for a small Vietnamese company with [NUMBER] customers. Draft only; do not finalize figures."
  },
  {
    slug: "humanizer-blader",
    title: "Humanizer: Viết lại văn AI cho giống người viết",
    categorySlug: "career-productivity",
    categoryName: "Nghề nghiệp, Sáng tạo & Năng suất",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Cơ bản",
    shortDesc: "Viết lại văn bản tiếng Anh do AI soạn cho giống người viết mà không đổi nội dung, dựa trên hướng dẫn \"Signs of AI writing\" của Wikipedia.",
    summary: "Skill viết lại văn bản phổ biến trên GitHub; README nêu một thử nghiệm mù 16/16 lần giám khảo chọn bản viết lại.",
    tldrAnswer: "Humanizer (blader/humanizer) là repo mã nguồn mở trên GitHub với 78.628 sao (tính đến 09/12/2026), giấy phép MIT. Viết lại văn bản tiếng Anh do AI soạn cho giống người viết mà không đổi nội dung, dựa trên hướng dẫn \"Signs of AI writing\" của Wikipedia.",
    authorOrg: "blader",
    sourceRepo: "blader/humanizer",
    sourceUrl: "https://github.com/blader/humanizer",
    githubStars: "78,628",
    githubStarsAsOf: "09/12/2026",
    license: "MIT",
    primaryTag: "78.6K Stars",
    tags: [
      "Humanizer",
      "Writing",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "claude.ai",
      "Codex",
      "Gemini CLI",
      "Windsurf",
      "GitHub Copilot"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Không dùng để che giấu việc dùng AI trong bài nộp học thuật; hãy tuân thủ quy định khai báo AI của trường.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Chuốt bài đăng LinkedIn, email tiếng Anh do AI soạn.",
      "Rà bản thảo bài báo tiếng Anh để bỏ cụm từ sáo rỗng.",
      "Dạy sinh viên nhận diện dấu hiệu văn bản AI."
    ],
    pros: [
      "Cộng đồng lớn, cập nhật thường xuyên.",
      "Có ví dụ trước và sau rõ ràng trong README."
    ],
    limits: [
      "Tối ưu cho tiếng Anh; với tiếng Việt nên dùng skill \"Viết như người\".",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `blader/humanizer` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Humanizer dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Humanizer chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo blader/humanizer và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use the humanizer skill to rewrite this paragraph so it sounds like a person wrote it. Keep every claim and number unchanged: [PASTE TEXT]"
  },
  {
    slug: "last30days-social-research",
    title: "/last30days: Nghiên cứu xu hướng mạng xã hội 30 ngày",
    categorySlug: "marketing-seo-geo",
    categoryName: "Digital Marketing & SEO/GEO",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Trung bình",
    shortDesc: "Tìm hiểu một chủ đề trên Reddit, X, YouTube, TikTok... trong 30 ngày gần nhất, xếp hạng theo tương tác thật thay vì biên tập viên.",
    summary: "Skill nghiên cứu mạng xã hội cho agent, có README nhiều ngôn ngữ gồm tiếng Trung giản thể.",
    tldrAnswer: "/last30days (mvanhorn/last30days-skill) là repo mã nguồn mở trên GitHub với 82.621 sao (tính đến 09/12/2026), giấy phép MIT. Tìm hiểu một chủ đề trên Reddit, X, YouTube, TikTok... trong 30 ngày gần nhất, xếp hạng theo tương tác thật thay vì biên tập viên.",
    authorOrg: "Matt Van Horn",
    sourceRepo: "mvanhorn/last30days-skill",
    sourceUrl: "https://github.com/mvanhorn/last30days-skill",
    githubStars: "82,621",
    githubStarsAsOf: "09/12/2026",
    license: "MIT",
    primaryTag: "82.6K Stars",
    tags: [
      "Trend Research",
      "Social Listening",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "claude.ai",
      "Codex",
      "Cursor",
      "Gemini CLI",
      "Windsurf",
      "OpenCode"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English (đa ngôn ngữ README)",
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Dùng để tìm ý tưởng và tín hiệu sớm, sau đó tự kiểm chứng số liệu ở nguồn gốc.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Tìm chủ đề đang được bàn nhiều trước khi lên kế hoạch nội dung.",
      "Tổng hợp ý kiến người dùng về một sản phẩm, thương hiệu.",
      "Chuẩn bị tư liệu thời sự cho bài giảng marketing."
    ],
    pros: [
      "Rất phổ biến, cập nhật liên tục.",
      "Có hướng dẫn cài qua plugin marketplace của Claude Code."
    ],
    limits: [
      "Kết quả phụ thuộc vào khả năng truy cập các nền tảng; nên kiểm chứng lại nguồn trước khi trích dẫn.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `mvanhorn/last30days-skill` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "/last30days dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử /last30days chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo mvanhorn/last30days-skill và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "/last30days [TOPIC] - summarize what people discussed most, the strongest opinions on each side, and three content ideas for a Vietnamese audience."
  },
  {
    slug: "claude-blog-agricidaniel",
    title: "Claude Blog: Viết blog chuẩn SEO/GEO có kiểm duyệt",
    categorySlug: "marketing-seo-geo",
    categoryName: "Digital Marketing & SEO/GEO",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Trung bình",
    shortDesc: "Viết blog có tra nguồn mới, viết kiểu trả lời trước, kiểm SEO on-page, chấm điểm 100 và qua 5 cổng kiểm tra trước khi giao bài.",
    summary: "Bộ 32 skill viết blog của tác giả claude-seo (đã có trên sàn), nhắm cả Google và trích dẫn trong ChatGPT, Perplexity, AI Overviews.",
    tldrAnswer: "Claude Blog (AgriciDaniel/claude-blog) là repo mã nguồn mở trên GitHub với 3.045 sao (tính đến 09/12/2026), giấy phép MIT. Viết blog có tra nguồn mới, viết kiểu trả lời trước, kiểm SEO on-page, chấm điểm 100 và qua 5 cổng kiểm tra trước khi giao bài.",
    authorOrg: "Agrici Daniel",
    sourceRepo: "AgriciDaniel/claude-blog",
    sourceUrl: "https://github.com/AgriciDaniel/claude-blog",
    githubStars: "3,045",
    githubStarsAsOf: "09/12/2026",
    license: "MIT",
    primaryTag: "3.0K Stars",
    tags: [
      "Blog Writing",
      "SEO/GEO",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Dùng kèm Claude SEO: một bên audit website, một bên viết nội dung lấp khoảng trống.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Viết bài blog dài có nguồn trích dẫn cho website doanh nghiệp.",
      "Xây cụm chủ đề (topic cluster) cho chiến lược SEO.",
      "Chấm điểm và sửa bài viết cũ trước khi đăng lại."
    ],
    pros: [
      "Cùng hệ sinh thái với Claude SEO nên dễ dùng kết hợp.",
      "Có bước người kiểm duyệt độc lập chấm điểm bài."
    ],
    limits: [
      "Bài vẫn cần biên tập viên kiểm tra dữ kiện, nhất là với thị trường Việt Nam.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `AgriciDaniel/claude-blog` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Claude Blog dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Claude Blog chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo AgriciDaniel/claude-blog và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use claude-blog to research and write an answer-first post on [TOPIC] for [AUDIENCE], with sources, an SEO checklist and a final score."
  },
  {
    slug: "claude-youtube-agricidaniel",
    title: "Claude YouTube: Trợ lý tăng trưởng kênh YouTube",
    categorySlug: "marketing-seo-geo",
    categoryName: "Digital Marketing & SEO/GEO",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Trung bình",
    shortDesc: "14 lệnh cho người làm YouTube: audit kênh, SEO video, kịch bản giữ chân người xem, brief thumbnail, tối ưu Shorts.",
    summary: "Skill tư vấn tăng trưởng YouTube; README ghi đang ở trạng thái Beta.",
    tldrAnswer: "Claude YouTube (AgriciDaniel/claude-youtube) là repo mã nguồn mở trên GitHub với 967 sao (tính đến 09/12/2026), giấy phép MIT. 14 lệnh cho người làm YouTube: audit kênh, SEO video, kịch bản giữ chân người xem, brief thumbnail, tối ưu Shorts.",
    authorOrg: "Agrici Daniel",
    sourceRepo: "AgriciDaniel/claude-youtube",
    sourceUrl: "https://github.com/AgriciDaniel/claude-youtube",
    githubStars: "967",
    githubStarsAsOf: "09/12/2026",
    license: "MIT",
    primaryTag: "967 Stars",
    tags: [
      "YouTube",
      "Video SEO",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Giảng viên làm kênh dạy học có thể dùng phần kịch bản và thumbnail trước.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Audit kênh YouTube và đề xuất cải thiện.",
      "Viết kịch bản có móc mở đầu cho video bài giảng.",
      "Lên lịch nội dung và tối ưu tiêu đề, mô tả video."
    ],
    pros: [
      "Bao phủ cả chiến lược lẫn từng video.",
      "Có mẫu kênh và tài liệu tham khảo kèm theo."
    ],
    limits: [
      "README ghi Beta, có thể thay đổi lớn trước bản 1.0; 8 tháng chưa cập nhật.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `AgriciDaniel/claude-youtube` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Claude YouTube dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Claude YouTube chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo AgriciDaniel/claude-youtube và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use claude-youtube to audit my channel [CHANNEL URL] and propose five video ideas with hooks and thumbnail briefs for [AUDIENCE]."
  },
  {
    slug: "marketing-engineering-skills-ryze",
    title: "Marketing Engineering Skills: 49 skill quảng cáo và SEO",
    categorySlug: "marketing-seo-geo",
    categoryName: "Digital Marketing & SEO/GEO",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Nâng cao",
    shortDesc: "49 skill cho Google Ads, Meta Ads, TikTok Ads và SEO, mỗi skill có hợp đồng đầu vào, kiểm tra số liệu và ngưỡng rõ ràng.",
    summary: "Theo README, mỗi skill nêu rõ khi nào dùng, dữ liệu xuất cần có, và hỏi lại thay vì tự ước lượng khi thiếu cột.",
    tldrAnswer: "Marketing Engineering Skills (Ryze-AI-Adgent/marketing-engineering-skills) là repo mã nguồn mở trên GitHub với 9.277 sao (tính đến 09/12/2026), giấy phép No license file (all rights reserved). 49 skill cho Google Ads, Meta Ads, TikTok Ads và SEO, mỗi skill có hợp đồng đầu vào, kiểm tra số liệu và ngưỡng rõ ràng.",
    authorOrg: "Ryze AI",
    sourceRepo: "Ryze-AI-Adgent/marketing-engineering-skills",
    sourceUrl: "https://github.com/Ryze-AI-Adgent/marketing-engineering-skills",
    githubStars: "9,277",
    githubStarsAsOf: "09/12/2026",
    license: "No license file (all rights reserved)",
    primaryTag: "9.3K Stars",
    tags: [
      "Google Ads",
      "Meta Ads",
      "No License",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "claude.ai",
      "Cursor"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Chỉ đọc để học cách thiết kế skill, không sao chép nội dung vào sản phẩm của mình khi tác giả chưa cấp giấy phép.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Phân tích file xuất từ Google Ads, Meta Ads theo quy trình cố định.",
      "Dạy sinh viên tư duy \"marketing như kỹ thuật\".",
      "Chuẩn hóa báo cáo quảng cáo hằng tuần."
    ],
    pros: [
      "Cấu trúc skill chặt chẽ, có chuẩn viết riêng.",
      "Bao phủ nhiều nền tảng quảng cáo."
    ],
    limits: [
      "Repo không có file LICENSE nên về pháp lý không được sao chép, sửa hay phân phối lại; README quảng bá dịch vụ Ryze MCP.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `Ryze-AI-Adgent/marketing-engineering-skills` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Marketing Engineering Skills dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo không có file LICENSE. Theo mặc định tác giả giữ toàn quyền: bạn có thể xem và fork trên GitHub theo điều khoản của GitHub, nhưng không được sao chép, sửa đổi hay phân phối lại nội dung khi chưa được tác giả cho phép."
      },
      {
        q: "VNEconomics đã kiểm thử Marketing Engineering Skills chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo Ryze-AI-Adgent/marketing-engineering-skills và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use the marketing engineering skill for Meta Ads to review this campaign export [ATTACH CSV]. Check the data first, then list wasted spend with the thresholds you applied."
  },
  {
    slug: "book-to-skill",
    title: "Book to Skill: Biến giáo trình thành Agent Skill",
    categorySlug: "khoa-luan-giang-day",
    categoryName: "Khóa luận & Giảng dạy ĐH",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Trung bình",
    shortDesc: "Biến sách, PDF thành skill có cấu trúc (khung lý thuyết, quy tắc, từng chương) để agent tra cứu và trả lời theo nội dung sách.",
    summary: "Skill \"cô đặc\" tài liệu thành cấu trúc chứ không chỉ tóm tắt; README tự ghi chưa đo độ chính xác của câu trả lời.",
    tldrAnswer: "Book to Skill (virgiliojr94/book-to-skill) là repo mã nguồn mở trên GitHub với 40.050 sao (tính đến 09/12/2026), giấy phép MIT. Biến sách, PDF thành skill có cấu trúc (khung lý thuyết, quy tắc, từng chương) để agent tra cứu và trả lời theo nội dung sách.",
    authorOrg: "virgiliojr94",
    sourceRepo: "virgiliojr94/book-to-skill",
    sourceUrl: "https://github.com/virgiliojr94/book-to-skill",
    githubStars: "40,050",
    githubStarsAsOf: "09/12/2026",
    license: "MIT",
    primaryTag: "40.0K Stars",
    tags: [
      "Book to Skill",
      "Teaching",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Codex",
      "OpenCode",
      "GitHub Copilot"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: true,
    adviceStudent: "Phù hợp nhất với giáo trình, bài giảng do chính bạn biên soạn để tránh vấn đề bản quyền.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Giảng viên biến giáo trình của mình thành trợ lý ôn tập cho sinh viên.",
      "Tạo trợ lý tra cứu nhanh cho một cuốn sách chuyên ngành.",
      "Hệ thống hóa khung lý thuyết từ tài liệu dài."
    ],
    pros: [
      "Chạy được ở chế độ file, không cần MCP.",
      "Chia theo chương nên agent chỉ đọc phần cần thiết."
    ],
    limits: [
      "README ghi chưa đo độ chính xác câu trả lời; chỉ dùng với tài liệu bạn có quyền sử dụng.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `virgiliojr94/book-to-skill` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Book to Skill dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Book to Skill chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo virgiliojr94/book-to-skill và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "/book-to-skill ./my-lecture-notes.pdf - then answer: which framework in chapter 3 explains [CONCEPT], and what are its common misapplications?"
  },
  {
    slug: "drawio-skill",
    title: "Draw.io Skill: Từ mô tả văn bản ra sơ đồ chỉnh sửa được",
    categorySlug: "data-science-ai",
    categoryName: "Khoa học Dữ liệu, AI & Trực quan hóa",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Trung bình",
    shortDesc: "Từ mô tả văn bản, Mermaid hoặc ảnh chụp bảng trắng, tạo sơ đồ .drawio chỉnh sửa được và tự kiểm tra lỗi chồng chữ, đè nét.",
    summary: "Skill vẽ sơ đồ kiến trúc và sơ đồ tư duy; README nêu hỗ trợ mindmap, gantt, timeline qua Mermaid.",
    tldrAnswer: "Draw.io Skill (Agents365-ai/drawio-skill) là repo mã nguồn mở trên GitHub với 11.204 sao (tính đến 09/12/2026), giấy phép MIT. Từ mô tả văn bản, Mermaid hoặc ảnh chụp bảng trắng, tạo sơ đồ .drawio chỉnh sửa được và tự kiểm tra lỗi chồng chữ, đè nét.",
    authorOrg: "Agents365-ai",
    sourceRepo: "Agents365-ai/drawio-skill",
    sourceUrl: "https://github.com/Agents365-ai/drawio-skill",
    githubStars: "11,204",
    githubStarsAsOf: "09/12/2026",
    license: "MIT",
    primaryTag: "11.2K Stars",
    tags: [
      "Draw.io",
      "Diagrams",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Codex",
      "Cursor",
      "OpenCode"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English / Tiếng Trung README",
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: true,
    adviceStudent: "Nghiên cứu sinh nên mô tả rõ biến, giả thuyết và chiều mũi tên để có sơ đồ mô hình chính xác.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Vẽ mô hình nghiên cứu, khung lý thuyết cho luận văn.",
      "Chuyển ảnh chụp bảng trắng trong lớp thành sơ đồ số.",
      "Vẽ sơ đồ quy trình cho bài giảng, báo cáo."
    ],
    pros: [
      "Kết quả là file .drawio chỉnh tay tiếp được.",
      "Có bước tự kiểm tra ảnh xuất và sửa lỗi bố cục."
    ],
    limits: [
      "Cần cài draw.io (bản desktop/CLI) để xuất ảnh; README ghi một số tính năng cần draw.io bản 30 trở lên.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `Agents365-ai/drawio-skill` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Draw.io Skill dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Draw.io Skill chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo Agents365-ai/drawio-skill và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use the drawio skill to draw a research model: [INDEPENDENT VARIABLES] -> [MEDIATOR] -> [DEPENDENT VARIABLE], with hypotheses H1-H4 labeled on the arrows. Export PNG and .drawio."
  },
  {
    slug: "prompt-master",
    title: "Prompt Master: Viết prompt chính xác cho mọi công cụ AI",
    categorySlug: "career-productivity",
    categoryName: "Nghề nghiệp, Sáng tạo & Năng suất",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Cơ bản",
    shortDesc: "Skill viết prompt chính xác cho nhiều công cụ AI như ChatGPT, Midjourney, Cursor, Sora, giảm số lần phải hỏi lại.",
    summary: "README hướng dẫn tải repo dạng ZIP rồi tải lên mục Skills của claude.ai, không cần dùng dòng lệnh.",
    tldrAnswer: "Prompt Master (nidhinjs/prompt-master) là repo mã nguồn mở trên GitHub với 16.749 sao (tính đến 09/12/2026), giấy phép MIT. Skill viết prompt chính xác cho nhiều công cụ AI như ChatGPT, Midjourney, Cursor, Sora, giảm số lần phải hỏi lại.",
    authorOrg: "nidhinjs",
    sourceRepo: "nidhinjs/prompt-master",
    sourceUrl: "https://github.com/nidhinjs/prompt-master",
    githubStars: "16,749",
    githubStarsAsOf: "09/12/2026",
    license: "MIT",
    primaryTag: "16.7K Stars",
    tags: [
      "Prompt Engineering",
      "claude.ai",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "claude.ai",
      "Codex",
      "Cursor",
      "Antigravity",
      "Windsurf",
      "GitHub Copilot"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Hãy mô tả rõ người đọc, mục tiêu và định dạng đầu ra để skill viết prompt sát hơn.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Người mới học AI viết prompt tạo ảnh, video, code tốt hơn.",
      "Giảng viên soạn prompt mẫu cho bài tập của sinh viên.",
      "Chuẩn hóa prompt dùng chung trong nhóm."
    ],
    pros: [
      "Cài được trên claude.ai, không cần Claude Code.",
      "Hỗ trợ danh sách công cụ AI rất rộng."
    ],
    limits: [
      "Chất lượng prompt vẫn phụ thuộc vào thông tin bạn cung cấp về mục tiêu và bối cảnh.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `nidhinjs/prompt-master` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Prompt Master dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Prompt Master chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo nidhinjs/prompt-master và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use prompt-master to write a Midjourney prompt for a cover image about [TOPIC] for a Vietnamese economics blog, in a clean editorial style."
  },
  {
    slug: "planning-with-files",
    title: "Planning with Files: Lưu kế hoạch agent ra file Markdown",
    categorySlug: "vibecode-automation",
    categoryName: "Vibe Coding & Tự động hóa",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Trung bình",
    shortDesc: "Buộc agent ghi kế hoạch, phát hiện và tiến độ ra 3 file Markdown để làm tiếp được sau khi xóa ngữ cảnh.",
    summary: "Skill quản lý ngữ cảnh cho dự án dài, dùng ba file task_plan.md, findings.md và progress.md theo README.",
    tldrAnswer: "Planning with Files (OthmanAdi/planning-with-files) là repo mã nguồn mở trên GitHub với 28.450 sao (tính đến 09/12/2026), giấy phép MIT. Buộc agent ghi kế hoạch, phát hiện và tiến độ ra 3 file Markdown để làm tiếp được sau khi xóa ngữ cảnh.",
    authorOrg: "Othman Adi",
    sourceRepo: "OthmanAdi/planning-with-files",
    sourceUrl: "https://github.com/OthmanAdi/planning-with-files",
    githubStars: "28,450",
    githubStarsAsOf: "09/12/2026",
    license: "MIT",
    primaryTag: "28.4K Stars",
    tags: [
      "Planning",
      "Context Management",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Codex",
      "Cursor",
      "Gemini CLI",
      "Antigravity",
      "OpenCode",
      "GitHub Copilot"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Đọc file progress.md mỗi sáng để nắm agent đã làm gì hôm trước.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Vibe coder làm dự án nhiều ngày không bị agent quên việc.",
      "Nghiên cứu sinh ghi lại tiến trình phân tích dữ liệu cùng AI.",
      "Bàn giao công việc giữa các phiên làm việc."
    ],
    pros: [
      "Đơn giản, chỉ dùng file Markdown.",
      "Hỗ trợ nhiều agent, kể cả Antigravity và Gemini CLI."
    ],
    limits: [
      "README có quảng cáo của nhà tài trợ; cần dọn file kế hoạch khi dự án kết thúc.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `OthmanAdi/planning-with-files` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Planning with Files dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Planning with Files chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo OthmanAdi/planning-with-files và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use planning-with-files for this project: create the plan, findings and progress files, then start on step 1 of [TASK]."
  },
  {
    slug: "n8n-skills",
    title: "n8n Skills: Dựng workflow tự động hóa n8n bằng AI",
    categorySlug: "vibecode-automation",
    categoryName: "Vibe Coding & Tự động hóa",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Nâng cao",
    shortDesc: "14 skill dạy agent dựng workflow n8n chuẩn production, dùng kèm máy chủ n8n-mcp của cùng tác giả.",
    summary: "Bộ skill có router luôn bật và lớp hook kiểm tra, giúp agent tránh lỗi thường gặp khi tạo workflow n8n theo README.",
    tldrAnswer: "n8n Skills (czlonkowski/n8n-skills) là repo mã nguồn mở trên GitHub với 6.776 sao (tính đến 09/12/2026), giấy phép MIT. 14 skill dạy agent dựng workflow n8n chuẩn production, dùng kèm máy chủ n8n-mcp của cùng tác giả.",
    authorOrg: "Romuald Czlonkowski",
    sourceRepo: "czlonkowski/n8n-skills",
    sourceUrl: "https://github.com/czlonkowski/n8n-skills",
    githubStars: "6,776",
    githubStarsAsOf: "09/12/2026",
    license: "MIT",
    primaryTag: "6.8K Stars",
    tags: [
      "n8n",
      "Automation",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "claude.ai",
      "Codex"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Bắt đầu bằng workflow nhỏ (ví dụ RSS sang Telegram) trước khi tự động hóa quy trình lớn.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Tự động đăng bài, gửi email, đồng bộ dữ liệu bằng n8n.",
      "Dạy sinh viên Kinh tế số tự động hóa quy trình marketing.",
      "Sửa và kiểm tra workflow n8n có sẵn."
    ],
    pros: [
      "Tác giả cũng là người làm n8n-mcp nên hai phần ăn khớp.",
      "Có kiểm tra cấu hình node và biểu thức."
    ],
    limits: [
      "Cần có máy chủ n8n và n8n-mcp; README có giới thiệu dịch vụ tư vấn trả phí của tác giả.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `czlonkowski/n8n-skills` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "n8n Skills dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử n8n Skills chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo czlonkowski/n8n-skills và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use the n8n skills to build a workflow that reads new posts from [RSS URL], summarizes each one, and sends it to a Telegram channel. Validate before saving."
  },
  {
    slug: "hallmark-design-skill",
    title: "Hallmark: Skill thiết kế web không trông như AI làm",
    categorySlug: "vibecode-automation",
    categoryName: "Vibe Coding & Tự động hóa",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Trung bình",
    shortDesc: "Skill thiết kế web chọn từ 50 theme, dựng trang theo mục đích người xem và tự kiểm tra trong trình duyệt để tránh dấu hiệu \"AI làm\".",
    summary: "Do Together AI phát triển; README mô tả các cổng kiểm tra về độ tương phản, focus, giao diện điện thoại và nội dung bịa.",
    tldrAnswer: "Hallmark (Nutlope/hallmark) là repo mã nguồn mở trên GitHub với 68.779 sao (tính đến 09/12/2026), giấy phép MIT. Skill thiết kế web chọn từ 50 theme, dựng trang theo mục đích người xem và tự kiểm tra trong trình duyệt để tránh dấu hiệu \"AI làm\".",
    authorOrg: "Together AI (Nutlope)",
    sourceRepo: "Nutlope/hallmark",
    sourceUrl: "https://github.com/Nutlope/hallmark",
    githubStars: "68,779",
    githubStarsAsOf: "09/12/2026",
    license: "MIT",
    primaryTag: "68.8K Stars",
    tags: [
      "Web Design",
      "Anti AI Slop",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Codex",
      "Cursor",
      "OpenCode"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Cho skill biết rõ người xem trang là ai và họ đến để làm gì trước khi chọn theme.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Vibe coder dựng landing page có thẩm mỹ riêng.",
      "Audit lại giao diện website hiện có.",
      "Dạy sinh viên các lỗi thiết kế phổ biến của trang do AI tạo."
    ],
    pros: [
      "Có danh mục 50 theme kèm ảnh mẫu.",
      "Kiểm tra thật trong trình duyệt thay vì chỉ đoán."
    ],
    limits: [
      "Hướng tới web tiếng Anh; cần chỉnh font và nội dung khi dùng cho trang tiếng Việt.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `Nutlope/hallmark` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Hallmark dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Hallmark chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo Nutlope/hallmark và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use hallmark to design a landing page for [PRODUCT] aimed at [AUDIENCE]. Offer three themes, then build the one I pick and run the browser checks."
  },
  {
    slug: "unslop-ui-skill",
    title: "Unslop: Sửa giao diện vibecode thành giao diện có thiết kế",
    categorySlug: "vibecode-automation",
    categoryName: "Vibe Coding & Tự động hóa",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Trung bình",
    shortDesc: "Tìm và sửa dấu hiệu giao diện \"vibecode\" như gradient tím, phát sáng, nhãn emoji, chữ hô hào, khoảng cách lệch.",
    summary: "Skill cho Claude Code, Codex và Google Antigravity; README hướng dẫn cài như plugin Claude Code.",
    tldrAnswer: "Unslop (heydamir/unslop) là repo mã nguồn mở trên GitHub với 27.990 sao (tính đến 09/12/2026), giấy phép CC-BY-4.0. Tìm và sửa dấu hiệu giao diện \"vibecode\" như gradient tím, phát sáng, nhãn emoji, chữ hô hào, khoảng cách lệch.",
    authorOrg: "Damir Sokolovsky",
    sourceRepo: "heydamir/unslop",
    sourceUrl: "https://github.com/heydamir/unslop",
    githubStars: "27,990",
    githubStarsAsOf: "09/12/2026",
    license: "CC-BY-4.0",
    primaryTag: "28.0K Stars",
    tags: [
      "UI Design",
      "Antigravity",
      "CC-BY-4.0",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Codex",
      "Antigravity"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Chạy trên một trang trước, xem kỹ thay đổi rồi mới áp dụng cho toàn bộ ứng dụng.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Làm mới giao diện ứng dụng dựng nhanh bằng AI.",
      "Rà soát giao diện trước khi đưa sản phẩm cho khách.",
      "Minh họa nguyên tắc thiết kế cho sinh viên."
    ],
    pros: [
      "Hỗ trợ Antigravity, hợp với quy trình hiện tại của VNEconomics.",
      "Tìm lỗi trước rồi mới sửa, dễ theo dõi."
    ],
    limits: [
      "Giấy phép CC-BY-4.0: được dùng thương mại nhưng phải ghi công tác giả.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `heydamir/unslop` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Unslop dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép CC-BY-4.0: được dùng, chia sẻ, sửa đổi và dùng thương mại, nhưng phải ghi công tác giả và dẫn link giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Unslop chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo heydamir/unslop và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use unslop on [PAGE OR COMPONENT]. List the slop you find first, then apply fixes and summarize what changed."
  },
  {
    slug: "addyosmani-agent-skills",
    title: "Agent Skills (Addy Osmani): Quy trình kỹ sư cho AI coding agent",
    categorySlug: "vibecode-automation",
    categoryName: "Vibe Coding & Tự động hóa",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Nâng cao",
    shortDesc: "26 skill đóng gói quy trình của kỹ sư phần mềm: lên spec, lập kế hoạch, code, test, review, phát hành.",
    summary: "Bộ skill kỹ thuật phần mềm \"chuẩn production\" của Addy Osmani, hỗ trợ nhiều agent theo README.",
    tldrAnswer: "Agent Skills (Addy Osmani) (addyosmani/agent-skills) là repo mã nguồn mở trên GitHub với 123.680 sao (tính đến 09/12/2026), giấy phép MIT. 26 skill đóng gói quy trình của kỹ sư phần mềm: lên spec, lập kế hoạch, code, test, review, phát hành.",
    authorOrg: "Addy Osmani",
    sourceRepo: "addyosmani/agent-skills",
    sourceUrl: "https://github.com/addyosmani/agent-skills",
    githubStars: "123,680",
    githubStarsAsOf: "09/12/2026",
    license: "MIT",
    primaryTag: "123.7K Stars",
    tags: [
      "Engineering Workflow",
      "Code Quality",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Codex",
      "Cursor",
      "Gemini CLI",
      "Antigravity",
      "Windsurf",
      "OpenCode",
      "GitHub Copilot"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Chọn vài skill cho đúng giai đoạn bạn đang làm, không cần cài cả 26 cùng lúc.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Vibe coder chuyển sang làm phần mềm có quy trình bài bản.",
      "Sinh viên CNTT học cách viết spec và test trước khi code.",
      "Nhóm nhỏ thống nhất quy trình làm việc với AI."
    ],
    pros: [
      "Tác giả có uy tín trong cộng đồng web.",
      "Bao phủ toàn bộ vòng đời phát triển."
    ],
    limits: [
      "Thiên về kỹ thuật phần mềm, không hợp người chỉ cần viết nội dung.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `addyosmani/agent-skills` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Agent Skills (Addy Osmani) dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Agent Skills (Addy Osmani) chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo addyosmani/agent-skills và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use the spec and planning skills to turn this idea into a short spec and an ordered task plan before writing any code: [IDEA]"
  },
  {
    slug: "vn-law-check",
    title: "VN Law Check: Soát website theo luật Việt Nam 2025–2026",
    categorySlug: "kinh-te-tai-chinh",
    categoryName: "Kinh tế số & Phân tích Tài chính",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Trung bình",
    shortDesc: "Agent quét code website hoặc app, chỉ ra file và dòng có thể xung đột luật Việt Nam (BVDLCN 91/2025, TMĐT...) kèm điều luật liên quan.",
    summary: "Theo README, skill bao phủ Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15, Nghị định 356/2025 và các quy định số mới.",
    tldrAnswer: "VN Law Check (mhfed/vn-law-check) là repo mã nguồn mở trên GitHub với 527 sao (tính đến 09/12/2026), giấy phép MIT (LICENSE file; GitHub shows NOASSERTION). Agent quét code website hoặc app, chỉ ra file và dòng có thể xung đột luật Việt Nam (BVDLCN 91/2025, TMĐT...) kèm điều luật liên quan.",
    authorOrg: "mhfed",
    sourceRepo: "mhfed/vn-law-check",
    sourceUrl: "https://github.com/mhfed/vn-law-check",
    githubStars: "527",
    githubStarsAsOf: "09/12/2026",
    license: "MIT (LICENSE file; GitHub shows NOASSERTION)",
    primaryTag: "527 Stars",
    tags: [
      "Vietnam Law",
      "Compliance",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Codex",
      "Cursor",
      "Windsurf",
      "GitHub Copilot"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "Tiếng Việt / English",
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Dùng kết quả làm danh sách câu hỏi để hỏi luật sư, không coi là kết luận pháp lý.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Chủ shop online rà form thu thập dữ liệu, chính sách bảo mật.",
      "Sinh viên Kinh tế số học về tuân thủ pháp lý trên website.",
      "Lập danh sách việc cần sửa trước khi ra mắt sản phẩm."
    ],
    pros: [
      "Nhắm đúng khung pháp lý số mới của Việt Nam.",
      "Chỉ ra vị trí cụ thể trong code."
    ],
    limits: [
      "Không thay thế tư vấn luật; nội dung pháp lý trong skill chưa được VNEconomics kiểm chứng.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `mhfed/vn-law-check` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "VN Law Check dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT (LICENSE file; GitHub shows NOASSERTION), cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử VN Law Check chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo mhfed/vn-law-check và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Audit this site against Vietnamese law. List each possible issue with file, line, the related article, and a suggested fix. Mark anything uncertain."
  },
  {
    slug: "awesome-finance-skills",
    title: "Awesome Finance Skills: Bộ skill phân tích tài chính",
    categorySlug: "kinh-te-tai-chinh",
    categoryName: "Kinh tế số & Phân tích Tài chính",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Nâng cao",
    shortDesc: "10 skill tài chính: tin tức thời gian thực, dữ liệu cổ phiếu, phân tích cảm xúc thị trường, trực quan hóa logic và dự báo.",
    summary: "Bộ skill tài chính cắm là chạy, README song ngữ Anh và Trung.",
    tldrAnswer: "Awesome Finance Skills (RKiding/Awesome-finance-skills) là repo mã nguồn mở trên GitHub với 3.157 sao (tính đến 09/12/2026), giấy phép Apache-2.0. 10 skill tài chính: tin tức thời gian thực, dữ liệu cổ phiếu, phân tích cảm xúc thị trường, trực quan hóa logic và dự báo.",
    authorOrg: "RKiding",
    sourceRepo: "RKiding/Awesome-finance-skills",
    sourceUrl: "https://github.com/RKiding/Awesome-finance-skills",
    githubStars: "3,157",
    githubStarsAsOf: "09/12/2026",
    license: "Apache-2.0",
    primaryTag: "3.2K Stars",
    tags: [
      "Finance",
      "Market Data",
      "Apache-2.0",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Codex",
      "Antigravity",
      "OpenCode"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English / Tiếng Trung",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Chỉ dùng cho mục đích học tập; không coi kết quả dự báo là khuyến nghị đầu tư.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Tổng hợp tin tức và cảm xúc thị trường cho một mã cổ phiếu.",
      "Minh họa phân tích tài chính bằng AI trong lớp học.",
      "Dựng sơ đồ logic tác động của tin tức lên giá."
    ],
    pros: [
      "Giấy phép Apache-2.0 thân thiện thương mại.",
      "README song ngữ."
    ],
    limits: [
      "Khoảng 8 tháng chưa cập nhật; thiên về thị trường Trung Quốc và Mỹ, không có dữ liệu chứng khoán Việt Nam.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `RKiding/Awesome-finance-skills` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Awesome Finance Skills dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép Apache-2.0, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Awesome Finance Skills chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo RKiding/Awesome-finance-skills và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use the finance skills to summarize the last week of news and sentiment for [TICKER], and draw a logic chain of the main drivers. Mark this as educational, not advice."
  },
  {
    slug: "vietnamese-docs-style",
    title: "Vietnamese Docs Style: Soạn file Word chuẩn thể thức Việt Nam",
    categorySlug: "khoa-luan-giang-day",
    categoryName: "Khóa luận & Giảng dạy ĐH",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Trung bình",
    shortDesc: "Skill và CLI Python tạo, điền mẫu, kiểm tra file .docx theo thể thức Việt Nam như văn bản hành chính NĐ30, khổ A4, font chuẩn.",
    summary: "README nêu các lỗi AI hay mắc khi xuất Word (khổ Letter, font Arial, tiêu đề xanh) và ghi 121/121 test tự động đạt.",
    tldrAnswer: "Vietnamese Docs Style (bGiaHuy/vietnamese-docs-style) là repo mã nguồn mở trên GitHub với 18 sao (tính đến 09/12/2026), giấy phép MIT (LICENSE file; GitHub shows NOASSERTION). Skill và CLI Python tạo, điền mẫu, kiểm tra file .docx theo thể thức Việt Nam như văn bản hành chính NĐ30, khổ A4, font chuẩn.",
    authorOrg: "bGiaHuy",
    sourceRepo: "bGiaHuy/vietnamese-docs-style",
    sourceUrl: "https://github.com/bGiaHuy/vietnamese-docs-style",
    githubStars: "18",
    githubStarsAsOf: "09/12/2026",
    license: "MIT (LICENSE file; GitHub shows NOASSERTION)",
    primaryTag: "18 Stars",
    tags: [
      "Vietnamese DOCX",
      "Decree 30",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "claude.ai",
      "Codex",
      "Cursor",
      "Gemini CLI",
      "Antigravity",
      "Windsurf",
      "OpenCode",
      "GitHub Copilot"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "Tiếng Việt / English",
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: true,
    adviceStudent: "Cán bộ, giảng viên nên thử với một mẫu văn bản quen thuộc trước khi dùng rộng.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Soạn công văn, tờ trình, quyết định đúng thể thức.",
      "Giảng viên chuẩn hóa mẫu đề cương, biên bản của khoa.",
      "Kiểm tra file Word do AI tạo trước khi trình ký."
    ],
    pros: [
      "Nhắm đúng nhu cầu văn bản hành chính Việt Nam.",
      "Có bộ test tự động và README song ngữ."
    ],
    limits: [
      "Repo ít sao, mới phát triển; vẫn cần đối chiếu với quy định thể thức của đơn vị.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `bGiaHuy/vietnamese-docs-style` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Vietnamese Docs Style dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT (LICENSE file; GitHub shows NOASSERTION), cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Vietnamese Docs Style chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo bGiaHuy/vietnamese-docs-style và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use vietnamese-docs-style to draft an official faculty letter about [SUBJECT] in Decree 30 format, A4, and run the format check before saving the .docx."
  },
  {
    slug: "vietnamese-writing-skills-longhang",
    title: "Vietnamese Writing Skills: Biên tập văn tiếng Việt tự nhiên",
    categorySlug: "career-productivity",
    categoryName: "Nghề nghiệp, Sáng tạo & Năng suất",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Cơ bản",
    shortDesc: "4 skill biên tập văn tiếng Việt: viết tự nhiên hơn, dọn bản dịch, kiểm ngữ pháp, giữ nguyên dữ kiện.",
    summary: "Theo README, sản phẩm tên là Vietnamese Writing Skills, kèm web app và danh mục dấu hiệu văn AI.",
    tldrAnswer: "Vietnamese Writing Skills (longhang2004/vietnamese-humanizer) là repo mã nguồn mở trên GitHub với 87 sao (tính đến 09/12/2026), giấy phép MIT. 4 skill biên tập văn tiếng Việt: viết tự nhiên hơn, dọn bản dịch, kiểm ngữ pháp, giữ nguyên dữ kiện.",
    authorOrg: "longhang2004",
    sourceRepo: "longhang2004/vietnamese-humanizer",
    sourceUrl: "https://github.com/longhang2004/vietnamese-humanizer",
    githubStars: "87",
    githubStarsAsOf: "09/12/2026",
    license: "MIT",
    primaryTag: "87 Stars",
    tags: [
      "Vietnamese Writing",
      "Grammar",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Cursor",
      "Antigravity",
      "Windsurf"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "Tiếng Việt / English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Dùng skill dọn bản dịch khi chuyển tài liệu tiếng Anh sang tiếng Việt cho sinh viên.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Dọn bản dịch máy sang tiếng Việt cho mượt.",
      "Kiểm tra ngữ pháp bài viết, báo cáo.",
      "Chuốt văn AI mà không đổi số liệu."
    ],
    pros: [
      "Có web app dùng không cần code.",
      "Tách thành nhiều skill theo từng việc."
    ],
    limits: [
      "Trùng mục đích một phần với \"Viết như người\"; nên thử cả hai rồi chọn.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `longhang2004/vietnamese-humanizer` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Vietnamese Writing Skills dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Vietnamese Writing Skills chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo longhang2004/vietnamese-humanizer và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use the Vietnamese writing skills to clean up this machine translation into natural Vietnamese. Keep all facts and numbers: [PASTE TEXT]"
  },
  {
    slug: "ducpt-skills",
    title: "DUCPT Skills: 14 skill cho doanh nghiệp một người",
    categorySlug: "career-productivity",
    categoryName: "Nghề nghiệp, Sáng tạo & Năng suất",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Cơ bản",
    shortDesc: "14 skill cho người làm doanh nghiệp một người: làm sạch bản ghi tiếng Việt, chuốt văn, tiêu đề YouTube, pin Pinterest, sơ đồ tư duy.",
    summary: "Bộ skill của tác giả Việt, README song ngữ, dành cho người tự vận hành công việc kinh doanh bằng AI.",
    tldrAnswer: "DUCPT Skills (ducdg88/ducpt-skills) là repo mã nguồn mở trên GitHub với 12 sao (tính đến 09/12/2026), giấy phép MIT. 14 skill cho người làm doanh nghiệp một người: làm sạch bản ghi tiếng Việt, chuốt văn, tiêu đề YouTube, pin Pinterest, sơ đồ tư duy.",
    authorOrg: "DUCPT",
    sourceRepo: "ducdg88/ducpt-skills",
    sourceUrl: "https://github.com/ducdg88/ducpt-skills",
    githubStars: "12",
    githubStarsAsOf: "09/12/2026",
    license: "MIT",
    primaryTag: "12 Stars",
    tags: [
      "Solopreneur",
      "Vietnamese",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Codex",
      "Cursor",
      "Gemini CLI"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "Tiếng Việt / English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Hợp với sinh viên khởi nghiệp hoặc làm nghề tự do muốn dựng quy trình nội dung.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Làm sạch bản ghi (transcript) tiếng Việt từ video, podcast.",
      "Đặt tiêu đề YouTube và viết pin Pinterest.",
      "Dựng sơ đồ tư duy cho ý tưởng kinh doanh."
    ],
    pros: [
      "Tác giả Việt, hiểu bối cảnh người làm nội dung trong nước.",
      "Mỗi skill gắn với một việc cụ thể."
    ],
    limits: [
      "Repo rất ít sao (12), mới phát hành.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `ducdg88/ducpt-skills` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "DUCPT Skills dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử DUCPT Skills chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo ducdg88/ducpt-skills và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use the DUCPT transcript skill to clean this Vietnamese transcript, then propose five YouTube titles for it: [PASTE TRANSCRIPT]"
  },
  {
    slug: "tronghieu-agent-skills",
    title: "Agent Skills (tronghieu): Skill theo phương pháp cho người làm tri thức",
    categorySlug: "career-productivity",
    categoryName: "Nghề nghiệp, Sáng tạo & Năng suất",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Trung bình",
    shortDesc: "19 skill theo phương pháp cho người dùng AI để ra quyết định, quản lý dự án, phân tích bằng chứng, soạn tài liệu và slide.",
    summary: "README có ba bản Anh, Việt, Trung; skill thiết kế cho người cộng tác chủ động, tự cung cấp bối cảnh thật.",
    tldrAnswer: "Agent Skills (tronghieu) (tronghieu/agent-skills) là repo mã nguồn mở trên GitHub với 132 sao (tính đến 09/12/2026), giấy phép MIT. 19 skill theo phương pháp cho người dùng AI để ra quyết định, quản lý dự án, phân tích bằng chứng, soạn tài liệu và slide.",
    authorOrg: "tronghieu",
    sourceRepo: "tronghieu/agent-skills",
    sourceUrl: "https://github.com/tronghieu/agent-skills",
    githubStars: "132",
    githubStarsAsOf: "09/12/2026",
    license: "MIT",
    primaryTag: "132 Stars",
    tags: [
      "Critical Thinking",
      "Knowledge Work",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Codex",
      "Cursor"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English / Tiếng Việt / Tiếng Trung",
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Giảng viên có thể dùng skill tư duy phản biện làm khung cho bài tập phân tích tình huống.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Phân tích chiến lược, đánh giá phương án kinh doanh.",
      "Rèn tư duy phản biện khi đọc tài liệu nghiên cứu.",
      "Soạn tài liệu và slide có cấu trúc."
    ],
    pros: [
      "README tiếng Việt, hợp người học trong nước.",
      "Tập trung vào phương pháp thay vì mẹo prompt."
    ],
    limits: [
      "Cộng đồng còn nhỏ (khoảng 130 sao).",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `tronghieu/agent-skills` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Agent Skills (tronghieu) dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Agent Skills (tronghieu) chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo tronghieu/agent-skills và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use the critical thinking skill to evaluate this argument: list the claims, the evidence for each, gaps, and what would change the conclusion: [PASTE ARGUMENT]"
  },
  {
    slug: "claude-ads-paid-media",
    title: "Paid Ads (Claude Ads): Vận hành quảng cáo trả phí đa nền tảng",
    categorySlug: "marketing-seo-geo",
    categoryName: "Digital Marketing & SEO/GEO",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Nâng cao",
    shortDesc: "Plugin vận hành quảng cáo cho 12 nền tảng (Google, Meta, YouTube, TikTok, LinkedIn...): phân tích lãng phí, ngân sách, mặc định chỉ đọc.",
    summary: "Theo README, plugin không thay đổi tài khoản quảng cáo thật khi chưa được duyệt, có xem trước thay đổi và kiểm tra hoàn tác.",
    tldrAnswer: "Paid Ads (Claude Ads) (AgriciDaniel/claude-ads) là repo mã nguồn mở trên GitHub với 11.654 sao (tính đến 09/12/2026), giấy phép MIT. Plugin vận hành quảng cáo cho 12 nền tảng (Google, Meta, YouTube, TikTok, LinkedIn...): phân tích lãng phí, ngân sách, mặc định chỉ đọc.",
    authorOrg: "Agrici Daniel",
    sourceRepo: "AgriciDaniel/claude-ads",
    sourceUrl: "https://github.com/AgriciDaniel/claude-ads",
    githubStars: "11,654",
    githubStarsAsOf: "09/12/2026",
    license: "MIT",
    primaryTag: "11.7K Stars",
    tags: [
      "Paid Ads",
      "Google/Meta/TikTok",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "claude.ai",
      "Codex",
      "Cursor",
      "Windsurf"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Bắt đầu bằng file CSV xuất từ tài khoản quảng cáo thay vì kết nối API ngay.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Audit tài khoản quảng cáo từ file xuất hoặc API.",
      "Tìm chi phí lãng phí và đề xuất phân bổ ngân sách.",
      "Dạy sinh viên đọc số liệu quảng cáo đa nền tảng."
    ],
    pros: [
      "Cùng tác giả Claude SEO đã có trên sàn.",
      "An toàn: chỉ đọc theo mặc định."
    ],
    limits: [
      "Kết nối dữ liệu trực tiếp cần API key của từng nền tảng quảng cáo.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `AgriciDaniel/claude-ads` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Paid Ads (Claude Ads) dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Paid Ads (Claude Ads) chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo AgriciDaniel/claude-ads và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use Paid Ads to audit this Google Ads export [ATTACH CSV]: list wasted spend, budget shifts you recommend, and the checks you ran. Do not change any live account."
  },
  {
    slug: "social-media-research-skills",
    title: "Social Media Research Skills: Nghiên cứu mạng xã hội cho agent",
    categorySlug: "marketing-seo-geo",
    categoryName: "Digital Marketing & SEO/GEO",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Trung bình",
    shortDesc: "13 skill nghiên cứu mạng xã hội: tìm bài nổi bật, đào bình luận, tóm tắt transcript, mổ xẻ đối thủ, thư viện quảng cáo.",
    summary: "Bao phủ TikTok, Instagram, YouTube, Reddit, X, LinkedIn, Facebook, Threads... theo README, chạy trên dữ liệu của ScrapeCreators.",
    tldrAnswer: "Social Media Research Skills (ScrapeCreators/social-media-research-skills) là repo mã nguồn mở trên GitHub với 9.126 sao (tính đến 09/12/2026), giấy phép MIT. 13 skill nghiên cứu mạng xã hội: tìm bài nổi bật, đào bình luận, tóm tắt transcript, mổ xẻ đối thủ, thư viện quảng cáo.",
    authorOrg: "ScrapeCreators",
    sourceRepo: "ScrapeCreators/social-media-research-skills",
    sourceUrl: "https://github.com/ScrapeCreators/social-media-research-skills",
    githubStars: "9,126",
    githubStarsAsOf: "09/12/2026",
    license: "MIT",
    primaryTag: "9.1K Stars",
    tags: [
      "Social Research",
      "Competitor Analysis",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Codex",
      "Cursor",
      "Gemini CLI",
      "Windsurf",
      "GitHub Copilot"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Kiểm tra chi phí API trước khi chạy nghiên cứu số lượng lớn.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Phân tích nội dung đối thủ trên TikTok, Facebook.",
      "Đào bình luận để tìm nỗi đau của khách hàng.",
      "Xem quảng cáo đối thủ đang chạy."
    ],
    pros: [
      "Quy trình nghiên cứu hoàn chỉnh, không chỉ gọi API.",
      "Bao phủ rất nhiều nền tảng."
    ],
    limits: [
      "Cần API key của dịch vụ ScrapeCreators (dịch vụ bên thứ ba).",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `ScrapeCreators/social-media-research-skills` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Social Media Research Skills dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Social Media Research Skills chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo ScrapeCreators/social-media-research-skills và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use the competitor teardown skill on [COMPETITOR HANDLE] across TikTok and Instagram: top outlier posts, recurring hooks, and three ideas we can adapt."
  },
  {
    slug: "social-media-skills-106",
    title: "Social Media Skills: 106 skill vận hành mạng xã hội",
    categorySlug: "marketing-seo-geo",
    categoryName: "Digital Marketing & SEO/GEO",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Cơ bản",
    shortDesc: "106 skill mạng xã hội miễn phí: học giọng thương hiệu, lên lịch nội dung, viết bài LinkedIn, kịch bản Reels, phân tích.",
    summary: "Bộ skill bao phủ chiến lược, viết, video, thiết kế, tăng trưởng nền tảng, đăng bài và phân tích theo README.",
    tldrAnswer: "Social Media Skills (social-media-skills/skills) là repo mã nguồn mở trên GitHub với 529 sao (tính đến 09/12/2026), giấy phép MIT. 106 skill mạng xã hội miễn phí: học giọng thương hiệu, lên lịch nội dung, viết bài LinkedIn, kịch bản Reels, phân tích.",
    authorOrg: "Social Media Skills",
    sourceRepo: "social-media-skills/skills",
    sourceUrl: "https://github.com/social-media-skills/skills",
    githubStars: "529",
    githubStarsAsOf: "09/12/2026",
    license: "MIT",
    primaryTag: "529 Stars",
    tags: [
      "Social Media",
      "Content Calendar",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "claude.ai",
      "Codex",
      "Cursor"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Cài nhóm skill theo nền tảng bạn dùng nhiều nhất (Facebook, TikTok) trước.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Lên lịch nội dung một tháng cho fanpage.",
      "Viết kịch bản Reels, TikTok giữ chân người xem.",
      "Sinh viên thực hành vận hành kênh mạng xã hội."
    ],
    pros: [
      "Số lượng skill lớn, chia theo từng việc.",
      "Không yêu cầu dịch vụ trả phí theo README."
    ],
    limits: [
      "Ví dụ hướng tới thị trường nói tiếng Anh; cần điều chỉnh cho người đọc Việt.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `social-media-skills/skills` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Social Media Skills dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Social Media Skills chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo social-media-skills/skills và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use the content calendar skill to plan four weeks of Facebook and TikTok posts for [BRAND], with one Reels script per week."
  },
  {
    slug: "contentskills-blotato",
    title: "ContentSkills: Làm video ngắn và viết nội dung bằng agent",
    categorySlug: "marketing-seo-geo",
    categoryName: "Digital Marketing & SEO/GEO",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Trung bình",
    shortDesc: "Agent viết storyboard video dọc, gửi link xem trước để bạn duyệt rồi dựng video; kèm skill brand brief, hook, chấm điểm bài, lên lịch.",
    summary: "Repo chứa thư viện theme, hiệu ứng, chuyển cảnh, âm thanh và pipeline dựng video theo README.",
    tldrAnswer: "ContentSkills (blotato/contentskills) là repo mã nguồn mở trên GitHub với 597 sao (tính đến 09/12/2026), giấy phép MIT. Agent viết storyboard video dọc, gửi link xem trước để bạn duyệt rồi dựng video; kèm skill brand brief, hook, chấm điểm bài, lên lịch.",
    authorOrg: "Blotato",
    sourceRepo: "blotato/contentskills",
    sourceUrl: "https://github.com/blotato/contentskills",
    githubStars: "597",
    githubStarsAsOf: "09/12/2026",
    license: "MIT",
    primaryTag: "597 Stars",
    tags: [
      "Short Video",
      "Content Writing",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Codex",
      "Cursor",
      "Gemini CLI",
      "GitHub Copilot"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Dùng phần viết hook và brand brief trước, phần dựng video sau khi đã quen.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Làm video ngắn quảng bá sản phẩm, bài giảng.",
      "Viết hook và tái sử dụng nội dung cho nhiều nền tảng.",
      "Lên lịch đăng bài."
    ],
    pros: [
      "Có bước người duyệt trước khi dựng video.",
      "Cập nhật thường xuyên."
    ],
    limits: [
      "README có nhắc credits; phần đăng bài có thể cần dịch vụ Blotato.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `blotato/contentskills` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "ContentSkills dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử ContentSkills chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo blotato/contentskills và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use ContentSkills to write a 30-second vertical video storyboard about [TOPIC] with three hook options, and send me the preview link before rendering."
  },
  {
    slug: "meta-ads-analyzer",
    title: "Meta Ads Analyzer: Chẩn đoán chiến dịch quảng cáo Meta",
    categorySlug: "marketing-seo-geo",
    categoryName: "Digital Marketing & SEO/GEO",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Nâng cao",
    shortDesc: "Skill và MCP server phân tích chiến dịch Meta Ads: hiệu ứng Breakdown, giai đoạn Learning, kèm 9 tài liệu tham khảo từ Meta.",
    summary: "Phân tích hiệu quả ở cấp chiến dịch, nhóm quảng cáo và quảng cáo theo README.",
    tldrAnswer: "Meta Ads Analyzer (mathiaschu/meta-ads-analyzer) là repo mã nguồn mở trên GitHub với 481 sao (tính đến 09/12/2026), giấy phép MIT. Skill và MCP server phân tích chiến dịch Meta Ads: hiệu ứng Breakdown, giai đoạn Learning, kèm 9 tài liệu tham khảo từ Meta.",
    authorOrg: "Mathias Chu",
    sourceRepo: "mathiaschu/meta-ads-analyzer",
    sourceUrl: "https://github.com/mathiaschu/meta-ads-analyzer",
    githubStars: "481",
    githubStarsAsOf: "09/12/2026",
    license: "MIT",
    primaryTag: "481 Stars",
    tags: [
      "Meta Ads",
      "Campaign Diagnosis",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Đối chiếu kết luận của skill với trung tâm trợ giúp Meta mới nhất.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Chẩn đoán vì sao chiến dịch Facebook Ads kém hiệu quả.",
      "Giải thích hiện tượng Breakdown Effect cho sinh viên.",
      "Theo dõi chiến dịch đang ở giai đoạn Learning."
    ],
    pros: [
      "Chuyên sâu một nền tảng.",
      "Dựa trên tài liệu chính thức của Meta."
    ],
    limits: [
      "Khoảng 9 tháng chưa cập nhật; chính sách Meta Ads có thể đã thay đổi.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `mathiaschu/meta-ads-analyzer` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Meta Ads Analyzer dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Meta Ads Analyzer chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo mathiaschu/meta-ads-analyzer và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use the Meta Ads analyzer on this campaign data [ATTACH EXPORT]. Diagnose Learning Phase status, check for the Breakdown Effect, and list three fixes."
  },
  {
    slug: "ai-marketing-suite-claude",
    title: "AI Marketing Suite: 15 skill phân tích và tự động hóa marketing",
    categorySlug: "marketing-seo-geo",
    categoryName: "Digital Marketing & SEO/GEO",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Trung bình",
    shortDesc: "15 skill marketing chạy song song: audit marketing website, viết copy, chuỗi email, lịch nội dung, phân tích đối thủ.",
    summary: "Nhắm người làm agency và người bán dịch vụ marketing bằng AI theo README; cùng tác giả GEO SEO Claude đã có trên sàn.",
    tldrAnswer: "AI Marketing Suite (zubair-trabzada/ai-marketing-claude) là repo mã nguồn mở trên GitHub với 3.007 sao (tính đến 09/12/2026), giấy phép MIT. 15 skill marketing chạy song song: audit marketing website, viết copy, chuỗi email, lịch nội dung, phân tích đối thủ.",
    authorOrg: "Zubair Trabzada",
    sourceRepo: "zubair-trabzada/ai-marketing-claude",
    sourceUrl: "https://github.com/zubair-trabzada/ai-marketing-claude",
    githubStars: "3,007",
    githubStarsAsOf: "09/12/2026",
    license: "MIT",
    primaryTag: "3.0K Stars",
    tags: [
      "Marketing Audit",
      "Copywriting",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Sinh viên thực tập agency có thể dùng để luyện viết báo cáo audit.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Audit marketing của một website khách hàng.",
      "Viết chuỗi email nuôi dưỡng khách hàng.",
      "Lập báo cáo đề xuất cho khách hàng agency."
    ],
    pros: [
      "Dùng subagent chạy song song nên nhanh.",
      "Đầu ra hướng tới báo cáo cho khách hàng."
    ],
    limits: [
      "Khoảng 9 tháng chưa cập nhật.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `zubair-trabzada/ai-marketing-claude` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "AI Marketing Suite dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử AI Marketing Suite chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo zubair-trabzada/ai-marketing-claude và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Run the marketing audit on [WEBSITE URL] and produce a client-ready report with the top five fixes ranked by impact."
  },
  {
    slug: "marketing-skills-kostja94",
    title: "Marketing Skills (kostja94): Thư viện quy trình marketing và SEO",
    categorySlug: "marketing-seo-geo",
    categoryName: "Digital Marketing & SEO/GEO",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Trung bình",
    shortDesc: "Thư viện quy trình marketing và SEO cho agent: SEO kỹ thuật, on-page, nghiên cứu, nội dung, kênh, quảng cáo, chiến lược ra mắt.",
    summary: "README nhấn mạnh agent cần dữ liệu sản phẩm thật, skill chỉ cung cấp phương pháp và bước kiểm tra.",
    tldrAnswer: "Marketing Skills (kostja94) (kostja94/marketing-skills) là repo mã nguồn mở trên GitHub với 1.178 sao (tính đến 09/12/2026), giấy phép MIT. Thư viện quy trình marketing và SEO cho agent: SEO kỹ thuật, on-page, nghiên cứu, nội dung, kênh, quảng cáo, chiến lược ra mắt.",
    authorOrg: "kostja94",
    sourceRepo: "kostja94/marketing-skills",
    sourceUrl: "https://github.com/kostja94/marketing-skills",
    githubStars: "1,178",
    githubStarsAsOf: "09/12/2026",
    license: "MIT",
    primaryTag: "1.2K Stars",
    tags: [
      "SEO",
      "Marketing Methods",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Agent Skills (SKILL.md)"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Cài theo nhu cầu từng việc thay vì cài cả thư viện.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Lập kế hoạch SEO on-page cho website.",
      "Xây chiến lược ra mắt sản phẩm.",
      "Làm tài liệu tham khảo phương pháp cho môn Digital Marketing."
    ],
    pros: [
      "Bao phủ rộng, chia skill nhỏ theo việc.",
      "Tách rõ phương pháp và dữ liệu dự án."
    ],
    limits: [
      "Số lượng file lớn (khoảng 177 SKILL.md), cần chọn lọc khi cài.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `kostja94/marketing-skills` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Marketing Skills (kostja94) dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Marketing Skills (kostja94) chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo kostja94/marketing-skills và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use the on-page SEO skill to review [PAGE URL] for the keyword [KEYWORD]. List issues, fixes, and what data you still need from me."
  },
  {
    slug: "seo-skills-illyism",
    title: "SEO Skills (Illyism): 32 skill SEO mã nguồn mở",
    categorySlug: "marketing-seo-geo",
    categoryName: "Digital Marketing & SEO/GEO",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Trung bình",
    shortDesc: "32 skill SEO dạng SKILL.md: soát SEO kỹ thuật, làm việc với dữ liệu Ahrefs, nội dung và tối ưu trang.",
    summary: "Bộ skill SEO cho Claude Code, Cursor, Codex; README có hướng dẫn cài toàn bộ hoặc từng skill.",
    tldrAnswer: "SEO Skills (Illyism) (Illyism/seo-skills) là repo mã nguồn mở trên GitHub với 2.355 sao (tính đến 09/12/2026), giấy phép MIT. 32 skill SEO dạng SKILL.md: soát SEO kỹ thuật, làm việc với dữ liệu Ahrefs, nội dung và tối ưu trang.",
    authorOrg: "Illyism",
    sourceRepo: "Illyism/seo-skills",
    sourceUrl: "https://github.com/Illyism/seo-skills",
    githubStars: "2,355",
    githubStarsAsOf: "09/12/2026",
    license: "MIT",
    primaryTag: "2.4K Stars",
    tags: [
      "Technical SEO",
      "Ahrefs",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "claude.ai",
      "Codex",
      "Cursor",
      "Windsurf",
      "OpenCode"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Dùng kèm Claude SEO trên sàn để có cả audit tổng thể và từng hạng mục.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Soát lỗi SEO kỹ thuật của website.",
      "Phân tích dữ liệu xuất từ Ahrefs.",
      "Tối ưu nội dung trang theo từ khóa."
    ],
    pros: [
      "Cài được từng skill riêng.",
      "Cập nhật thường xuyên."
    ],
    limits: [
      "Một số skill có thể cần công cụ SEO trả phí như Ahrefs.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `Illyism/seo-skills` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "SEO Skills (Illyism) dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử SEO Skills (Illyism) chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo Illyism/seo-skills và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use the technical SEO skill to review [WEBSITE URL] and give a prioritized fix list with the evidence for each issue."
  },
  {
    slug: "gtm-engineer-skills-aeo-geo",
    title: "GTM Engineer Skills: Tối ưu AEO/GEO cho thời đại AI search",
    categorySlug: "marketing-seo-geo",
    categoryName: "Digital Marketing & SEO/GEO",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Trung bình",
    shortDesc: "12 skill AEO/GEO tạo sản phẩm cụ thể: brand DNA, cụm từ khóa và prompt GEO, kiến trúc nội dung, biểu đồ dễ được AI trích dẫn, audit AEO.",
    summary: "README cho rằng cách làm SEO cũ không còn đủ khi người dùng hỏi ChatGPT, Claude, Perplexity; mỗi skill giao một tài liệu cụ thể.",
    tldrAnswer: "GTM Engineer Skills (onvoyage-ai/gtm-engineer-skills) là repo mã nguồn mở trên GitHub với 1.391 sao (tính đến 09/12/2026), giấy phép MIT. 12 skill AEO/GEO tạo sản phẩm cụ thể: brand DNA, cụm từ khóa và prompt GEO, kiến trúc nội dung, biểu đồ dễ được AI trích dẫn, audit AEO.",
    authorOrg: "Onvoyage AI",
    sourceRepo: "onvoyage-ai/gtm-engineer-skills",
    sourceUrl: "https://github.com/onvoyage-ai/gtm-engineer-skills",
    githubStars: "1,391",
    githubStarsAsOf: "09/12/2026",
    license: "MIT",
    primaryTag: "1.4K Stars",
    tags: [
      "AEO",
      "GEO",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Codex"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Giảng viên Digital Marketing có thể dùng để minh họa sự khác nhau giữa SEO và GEO.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Xây chiến lược để thương hiệu được AI trích dẫn.",
      "Audit khả năng xuất hiện trong câu trả lời AI.",
      "Thiết kế kiến trúc nội dung cho website."
    ],
    pros: [
      "Tập trung vào AEO/GEO, xu hướng mới.",
      "Mỗi skill có đầu ra rõ ràng."
    ],
    limits: [
      "Hiệu quả GEO khó đo và thay đổi nhanh theo từng công cụ AI.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `onvoyage-ai/gtm-engineer-skills` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "GTM Engineer Skills dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử GTM Engineer Skills chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo onvoyage-ai/gtm-engineer-skills và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use the GEO prompt cluster skill for [BRAND] in [INDUSTRY]: list the questions buyers ask AI assistants, and the content we need to be cited."
  },
  {
    slug: "affiliate-skills",
    title: "Affiliate Skills: 52 skill tiếp thị liên kết",
    categorySlug: "marketing-seo-geo",
    categoryName: "Digital Marketing & SEO/GEO",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Trung bình",
    shortDesc: "52 skill tiếp thị liên kết qua 8 giai đoạn: chọn chương trình, tìm nội dung xu hướng, viết bài có dữ liệu, làm trang, theo dõi, tối ưu.",
    summary: "README mô tả vòng lặp khép kín từ nghiên cứu đến mở rộng, dùng được với nhiều agent.",
    tldrAnswer: "Affiliate Skills (Affitor/affiliate-skills) là repo mã nguồn mở trên GitHub với 835 sao (tính đến 09/12/2026), giấy phép MIT. 52 skill tiếp thị liên kết qua 8 giai đoạn: chọn chương trình, tìm nội dung xu hướng, viết bài có dữ liệu, làm trang, theo dõi, tối ưu.",
    authorOrg: "Affitor",
    sourceRepo: "Affitor/affiliate-skills",
    sourceUrl: "https://github.com/Affitor/affiliate-skills",
    githubStars: "835",
    githubStarsAsOf: "09/12/2026",
    license: "MIT",
    primaryTag: "835 Stars",
    tags: [
      "Affiliate Marketing",
      "Content",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Cursor",
      "Gemini CLI",
      "Windsurf"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Tuân thủ quy định công khai quan hệ affiliate khi đăng bài.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Sinh viên thử làm affiliate có quy trình rõ.",
      "Viết bài review sản phẩm có số liệu.",
      "Theo dõi và tối ưu hiệu quả liên kết."
    ],
    pros: [
      "Quy trình đầy đủ 8 giai đoạn.",
      "Hỗ trợ nhiều agent."
    ],
    limits: [
      "Nhiều ví dụ dựa trên chương trình affiliate quốc tế; một số bước có thể cần API key.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `Affitor/affiliate-skills` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Affiliate Skills dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Affiliate Skills chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo Affitor/affiliate-skills và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use the affiliate research skill to compare three affiliate programs for [NICHE], then outline a data-backed review post with a disclosure line."
  },
  {
    slug: "ecommerce-skills-nexscope",
    title: "eCommerce Skills: Skill cho người bán hàng online",
    categorySlug: "kinh-te-tai-chinh",
    categoryName: "Kinh tế số & Phân tích Tài chính",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Trung bình",
    shortDesc: "Skill miễn phí cho người bán trên Amazon, Shopify, eBay, Etsy, TikTok Shop, Walmart: nghiên cứu sản phẩm, marketing, chuỗi cung ứng, phân tích.",
    summary: "Bộ skill thương mại điện tử theo README; repo có khoảng 160 file SKILL.md.",
    tldrAnswer: "eCommerce Skills (nexscope-ai/eCommerce-Skills) là repo mã nguồn mở trên GitHub với 1.666 sao (tính đến 09/12/2026), giấy phép MIT. Skill miễn phí cho người bán trên Amazon, Shopify, eBay, Etsy, TikTok Shop, Walmart: nghiên cứu sản phẩm, marketing, chuỗi cung ứng, phân tích.",
    authorOrg: "Nexscope AI",
    sourceRepo: "nexscope-ai/eCommerce-Skills",
    sourceUrl: "https://github.com/nexscope-ai/eCommerce-Skills",
    githubStars: "1,666",
    githubStarsAsOf: "09/12/2026",
    license: "MIT",
    primaryTag: "1.7K Stars",
    tags: [
      "E-commerce",
      "Product Research",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Codex",
      "Cursor",
      "Windsurf"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Áp dụng phương pháp nghiên cứu sản phẩm cho thị trường Việt, tự thay nguồn dữ liệu.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Nghiên cứu sản phẩm trước khi nhập hàng.",
      "Viết mô tả sản phẩm, lên kế hoạch marketing.",
      "Minh họa vận hành TMĐT cho sinh viên Kinh tế số."
    ],
    pros: [
      "Bao phủ nhiều sàn quốc tế.",
      "Có cả mảng chuỗi cung ứng và phân tích."
    ],
    limits: [
      "README quảng bá MCP và API trả phí của Nexscope; chưa thấy hỗ trợ Shopee, Lazada.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `nexscope-ai/eCommerce-Skills` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "eCommerce Skills dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử eCommerce Skills chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo nexscope-ai/eCommerce-Skills và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use the product research skill to evaluate [PRODUCT IDEA] for TikTok Shop: demand signals, competition, margin estimate, and the data you are missing."
  },
  {
    slug: "journalism-skills-jamditis",
    title: "Journalism Skills: Skill cho nhà báo, nhà nghiên cứu và học giả",
    categorySlug: "nckh-luan-an",
    categoryName: "NCKH & Luận án Tiến sĩ (Q1)",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Trung bình",
    shortDesc: "Bộ skill cho nhà báo, nhà nghiên cứu, học giả: kiểm chứng thông tin, báo chí dữ liệu, viết học thuật, truyền thông.",
    summary: "README có trang tài liệu riêng với trình duyệt skill tương tác; repo dùng chung cho Claude Code và Codex.",
    tldrAnswer: "Journalism Skills (jamditis/claude-skills-journalism) là repo mã nguồn mở trên GitHub với 476 sao (tính đến 09/12/2026), giấy phép MIT. Bộ skill cho nhà báo, nhà nghiên cứu, học giả: kiểm chứng thông tin, báo chí dữ liệu, viết học thuật, truyền thông.",
    authorOrg: "Joe Amditis",
    sourceRepo: "jamditis/claude-skills-journalism",
    sourceUrl: "https://github.com/jamditis/claude-skills-journalism",
    githubStars: "476",
    githubStarsAsOf: "09/12/2026",
    license: "MIT",
    primaryTag: "476 Stars",
    tags: [
      "Fact-checking",
      "Academic Writing",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "claude.ai",
      "Codex",
      "Cursor"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: true,
    adviceStudent: "Sinh viên truyền thông nên dùng skill kiểm chứng như danh sách kiểm tra trước khi đăng bài.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Kiểm chứng thông tin trước khi đưa vào bài giảng, bài báo.",
      "Làm báo chí dữ liệu với bộ số liệu công khai.",
      "Hỗ trợ viết học thuật có trích dẫn."
    ],
    pros: [
      "Phục vụ cả ngành truyền thông lẫn học thuật.",
      "Tài liệu hướng dẫn đầy đủ."
    ],
    limits: [
      "Một số skill về luật tiếp cận thông tin (FOIA) chỉ áp dụng cho Mỹ.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `jamditis/claude-skills-journalism` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Journalism Skills dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Journalism Skills chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo jamditis/claude-skills-journalism và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use the verification skill to check these five claims: for each, give the original source, what it actually says, and a confidence rating: [PASTE CLAIMS]"
  },
  {
    slug: "smart-illustrator",
    title: "Smart Illustrator: Tạo hình minh họa cho bài viết",
    categorySlug: "career-productivity",
    categoryName: "Nghề nghiệp, Sáng tạo & Năng suất",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Trung bình",
    shortDesc: "Tự chọn vị trí cần hình trong bài viết và tạo minh họa; vẽ sơ đồ khái niệm bằng Excalidraw hoặc Mermaid.",
    summary: "README mô tả hệ ba công cụ (Gemini, Excalidraw, Mermaid) và hệ thống học phong cách ảnh bìa.",
    tldrAnswer: "Smart Illustrator (axtonliu/smart-illustrator) là repo mã nguồn mở trên GitHub với 580 sao (tính đến 09/12/2026), giấy phép MIT. Tự chọn vị trí cần hình trong bài viết và tạo minh họa; vẽ sơ đồ khái niệm bằng Excalidraw hoặc Mermaid.",
    authorOrg: "Axton Liu",
    sourceRepo: "axtonliu/smart-illustrator",
    sourceUrl: "https://github.com/axtonliu/smart-illustrator",
    githubStars: "580",
    githubStarsAsOf: "09/12/2026",
    license: "MIT",
    primaryTag: "580 Stars",
    tags: [
      "Illustration",
      "Excalidraw",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English / Tiếng Trung",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Dùng Excalidraw hoặc Mermaid cho sơ đồ nếu chưa có API key Gemini.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Thêm hình minh họa cho bài blog, bài giảng.",
      "Vẽ sơ đồ khái niệm kiểu vẽ tay.",
      "Tạo ảnh bìa đồng bộ cho chuỗi bài."
    ],
    pros: [
      "Tự phát hiện chỗ nên chèn hình.",
      "Có nhiều công cụ vẽ để chọn."
    ],
    limits: [
      "Tạo ảnh cần API key Gemini; khoảng 5 tháng chưa cập nhật.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `axtonliu/smart-illustrator` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Smart Illustrator dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Smart Illustrator chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo axtonliu/smart-illustrator và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use smart-illustrator on this article [PASTE ARTICLE]: suggest where images help, and draw two concept diagrams with Excalidraw."
  },
  {
    slug: "web-asset-generator",
    title: "Web Asset Generator: Tạo favicon, icon và ảnh chia sẻ",
    categorySlug: "vibecode-automation",
    categoryName: "Vibe Coding & Tự động hóa",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Cơ bản",
    shortDesc: "Tạo favicon, icon ứng dụng và ảnh chia sẻ mạng xã hội từ logo, chữ hoặc emoji chỉ bằng trò chuyện với Claude.",
    summary: "Skill Claude Code tạo bộ tài sản web sẵn dùng, có kiểm tra định dạng theo README.",
    tldrAnswer: "Web Asset Generator (alonw0/web-asset-generator) là repo mã nguồn mở trên GitHub với 548 sao (tính đến 09/12/2026), giấy phép MIT. Tạo favicon, icon ứng dụng và ảnh chia sẻ mạng xã hội từ logo, chữ hoặc emoji chỉ bằng trò chuyện với Claude.",
    authorOrg: "alonw0",
    sourceRepo: "alonw0/web-asset-generator",
    sourceUrl: "https://github.com/alonw0/web-asset-generator",
    githubStars: "548",
    githubStarsAsOf: "09/12/2026",
    license: "MIT",
    primaryTag: "548 Stars",
    tags: [
      "Favicon",
      "Social Images",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "claude.ai"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Chuẩn bị logo nền trong suốt để kết quả đẹp hơn.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Tạo bộ favicon cho website mới.",
      "Làm ảnh Open Graph cho bài viết chia sẻ Facebook.",
      "Tạo icon cho ứng dụng thử nghiệm."
    ],
    pros: [
      "Rất đơn giản, hợp người mới.",
      "Hỗ trợ cả claude.ai theo README."
    ],
    limits: [
      "Khoảng 11 tháng chưa cập nhật.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `alonw0/web-asset-generator` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Web Asset Generator dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Web Asset Generator chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo alonw0/web-asset-generator và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use web-asset-generator to create a favicon set and a 1200x630 social image from my logo [ATTACH LOGO], using the brand color [HEX]."
  },
  {
    slug: "book-to-course",
    title: "Book to Course: Biến sách thành khóa học tương tác",
    categorySlug: "khoa-luan-giang-day",
    categoryName: "Khóa luận & Giảng dạy ĐH",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Trung bình",
    shortDesc: "Biến một cuốn sách (EPUB, PDF, HTML, DOCX, Markdown) thành khóa học tương tác chạy trên trình duyệt: bài ngắn, quiz, flashcard.",
    summary: "Theo README, khóa học có bài giảng từng bước, ví dụ, sơ đồ, hoạt ảnh, quiz có gợi ý, bài kiểm tra chương và thẻ ghi nhớ.",
    tldrAnswer: "Book to Course (sebastianhaba/book-to-course-skill) là repo mã nguồn mở trên GitHub với 89 sao (tính đến 09/12/2026), giấy phép MIT. Biến một cuốn sách (EPUB, PDF, HTML, DOCX, Markdown) thành khóa học tương tác chạy trên trình duyệt: bài ngắn, quiz, flashcard.",
    authorOrg: "Sebastian Haba",
    sourceRepo: "sebastianhaba/book-to-course-skill",
    sourceUrl: "https://github.com/sebastianhaba/book-to-course-skill",
    githubStars: "89",
    githubStarsAsOf: "09/12/2026",
    license: "MIT",
    primaryTag: "89 Stars",
    tags: [
      "Course Builder",
      "Quiz",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: true,
    adviceStudent: "Kiểm tra lại câu hỏi quiz trước khi giao cho sinh viên, vì AI có thể hiểu sai ý tác giả.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Giảng viên biến bài giảng thành khóa tự học cho sinh viên.",
      "Tạo bộ quiz ôn tập theo từng chương giáo trình.",
      "Học nhanh một cuốn sách chuyên ngành."
    ],
    pros: [
      "Đầu ra là khóa học chạy cục bộ, không cần nền tảng LMS.",
      "Có cả quiz và flashcard."
    ],
    limits: [
      "Ít sao (khoảng 90); chỉ dùng với tài liệu bạn có quyền sử dụng.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `sebastianhaba/book-to-course-skill` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Book to Course dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Book to Course chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo sebastianhaba/book-to-course-skill và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use book-to-course on ./my-textbook.pdf to build a beginner course for chapters 1-3, with a quiz and ten flashcards per chapter."
  },
  {
    slug: "bloomtutor",
    title: "BloomTutor: Gia sư AI theo phương pháp Socrates",
    categorySlug: "khoa-luan-giang-day",
    categoryName: "Khóa luận & Giảng dạy ĐH",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Cơ bản",
    shortDesc: "Gia sư AI mã nguồn mở dạy theo phương pháp Socrates, bài học thích ứng; dùng như skill trong terminal hoặc tự chạy web app.",
    summary: "Bản mã nguồn mở của BloomTutor, lấy cảm hứng từ hiệu ứng Bloom 2 Sigma về dạy kèm cá nhân.",
    tldrAnswer: "BloomTutor (Li-Evan/BloomTutor) là repo mã nguồn mở trên GitHub với 356 sao (tính đến 09/12/2026), giấy phép MIT. Gia sư AI mã nguồn mở dạy theo phương pháp Socrates, bài học thích ứng; dùng như skill trong terminal hoặc tự chạy web app.",
    authorOrg: "Li Evan",
    sourceRepo: "Li-Evan/BloomTutor",
    sourceUrl: "https://github.com/Li-Evan/BloomTutor",
    githubStars: "356",
    githubStarsAsOf: "09/12/2026",
    license: "MIT",
    primaryTag: "356 Stars",
    tags: [
      "AI Tutor",
      "Socratic",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: true,
    adviceStudent: "Dùng khi muốn hiểu sâu, không dùng khi chỉ cần đáp án nhanh.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Sinh viên tự học một chủ đề mới qua hỏi đáp.",
      "Đặt câu hỏi khi đọc tài liệu của chính mình.",
      "Giảng viên thử mô hình dạy kèm cá nhân hóa."
    ],
    pros: [
      "Dạy bằng câu hỏi thay vì đưa đáp án ngay.",
      "Có cả bản web app tự cài."
    ],
    limits: [
      "README quảng bá khóa học trên trang bloomtutor.app; bản web cần API key mô hình AI.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `Li-Evan/BloomTutor` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "BloomTutor dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử BloomTutor chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo Li-Evan/BloomTutor và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Teach me [TOPIC] Socratically. Ask one question at a time, adjust to my answers, and summarize what I have mastered after ten questions."
  },
  {
    slug: "learning-opportunities",
    title: "Learning Opportunities: Học sâu trong lúc code cùng AI",
    categorySlug: "khoa-luan-giang-day",
    categoryName: "Khóa luận & Giảng dạy ĐH",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Trung bình",
    shortDesc: "Sau mỗi phần việc lớn khi code cùng AI, đề xuất bài tập 10–15 phút dựa trên khoa học học tập để người dùng hiểu sâu.",
    summary: "Skill \"sách giáo khoa động\" dùng các kỹ thuật như dự đoán, tự tạo câu trả lời theo README.",
    tldrAnswer: "Learning Opportunities (DrCatHicks/learning-opportunities) là repo mã nguồn mở trên GitHub với 2.625 sao (tính đến 09/12/2026), giấy phép CC-BY-4.0. Sau mỗi phần việc lớn khi code cùng AI, đề xuất bài tập 10–15 phút dựa trên khoa học học tập để người dùng hiểu sâu.",
    authorOrg: "Dr. Cat Hicks",
    sourceRepo: "DrCatHicks/learning-opportunities",
    sourceUrl: "https://github.com/DrCatHicks/learning-opportunities",
    githubStars: "2,625",
    githubStarsAsOf: "09/12/2026",
    license: "CC-BY-4.0",
    primaryTag: "2.6K Stars",
    tags: [
      "Learning Science",
      "AI Coding",
      "CC-BY-4.0",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Codex"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: true,
    adviceStudent: "Kết hợp với skill Learning Goal của cùng tác giả để đặt mục tiêu học trước.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Sinh viên CNTT vừa làm dự án vừa học bản chất.",
      "Giảng viên thiết kế hoạt động học khi cho phép dùng AI.",
      "Lập trình viên giữ kỹ năng khi dùng AI nhiều."
    ],
    pros: [
      "Dựa trên nghiên cứu khoa học học tập.",
      "Bài tập là tùy chọn, không làm gián đoạn công việc."
    ],
    limits: [
      "Giấy phép CC-BY-4.0: dùng thương mại được nhưng phải ghi công tác giả.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `DrCatHicks/learning-opportunities` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Learning Opportunities dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép CC-BY-4.0: được dùng, chia sẻ, sửa đổi và dùng thương mại, nhưng phải ghi công tác giả và dẫn link giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Learning Opportunities chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo DrCatHicks/learning-opportunities và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "After this refactor, offer me a learning opportunity exercise on the design decision we just made, using prediction first."
  },
  {
    slug: "antivibe",
    title: "AntiVibe: Học hiểu code do AI viết",
    categorySlug: "khoa-luan-giang-day",
    categoryName: "Khóa luận & Giảng dạy ĐH",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Trung bình",
    shortDesc: "Biến code bất kỳ (do AI viết, code cũ...) thành bài giảng chi tiết hoặc bản audit kiến trúc ở mức kỹ sư cấp cao.",
    summary: "Khung học và audit code cho Claude Code; giải thích code làm gì, vì sao làm vậy theo README.",
    tldrAnswer: "AntiVibe (mohi-devhub/antivibe) là repo mã nguồn mở trên GitHub với 1.145 sao (tính đến 09/12/2026), giấy phép MIT. Biến code bất kỳ (do AI viết, code cũ...) thành bài giảng chi tiết hoặc bản audit kiến trúc ở mức kỹ sư cấp cao.",
    authorOrg: "mohi-devhub",
    sourceRepo: "mohi-devhub/antivibe",
    sourceUrl: "https://github.com/mohi-devhub/antivibe",
    githubStars: "1,145",
    githubStarsAsOf: "09/12/2026",
    license: "MIT",
    primaryTag: "1.1K Stars",
    tags: [
      "Code Learning",
      "Audit",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Dùng sau mỗi tính năng AI viết để chắc bạn giải thích lại được.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Sinh viên hiểu dự án vibe code của chính mình.",
      "Giảng viên tạo tài liệu giải thích từ code mẫu.",
      "Audit kiến trúc trước khi nhận bàn giao dự án."
    ],
    pros: [
      "Không cần lịch sử git, trỏ vào code là chạy.",
      "Hai chế độ: học và audit."
    ],
    limits: [
      "Khoảng 4 tháng chưa cập nhật; chỉ ghi hỗ trợ Claude Code.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `mohi-devhub/antivibe` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "AntiVibe dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử AntiVibe chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo mohi-devhub/antivibe và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use AntiVibe in learning mode on [FOLDER]: explain what it does, why it is structured this way, and three concepts I should study next."
  },
  {
    slug: "rederive",
    title: "Rederive: Giải thích được code AI viết khi phỏng vấn",
    categorySlug: "khoa-luan-giang-day",
    categoryName: "Khóa luận & Giảng dạy ĐH",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Trung bình",
    shortDesc: "Skill hỏi bạn sẽ tự xây từng phần của repo thế nào, giúp giải thích được code AI viết khi phỏng vấn hoặc đi làm.",
    summary: "Skill luyện hiểu code theo kiểu hỏi ngược, cho người làm dự án với AI.",
    tldrAnswer: "Rederive (EricJujianZou/rederive) là repo mã nguồn mở trên GitHub với 2.389 sao (tính đến 09/12/2026), giấy phép MIT. Skill hỏi bạn sẽ tự xây từng phần của repo thế nào, giúp giải thích được code AI viết khi phỏng vấn hoặc đi làm.",
    authorOrg: "Eric Zou",
    sourceRepo: "EricJujianZou/rederive",
    sourceUrl: "https://github.com/EricJujianZou/rederive",
    githubStars: "2,389",
    githubStarsAsOf: "09/12/2026",
    license: "MIT",
    primaryTag: "2.4K Stars",
    tags: [
      "Interview Prep",
      "Code Understanding",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Codex",
      "Cursor",
      "Gemini CLI",
      "Windsurf",
      "OpenCode",
      "GitHub Copilot"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Rất hợp trước buổi bảo vệ khóa luận có phần mềm do AI hỗ trợ.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Sinh viên chuẩn bị bảo vệ đồ án hoặc phỏng vấn.",
      "Ôn lại kiến trúc dự án trước buổi review.",
      "Giảng viên kiểm tra mức hiểu bài của sinh viên."
    ],
    pros: [
      "Tập trung vào khả năng giải thích, rất thực tế.",
      "Hỗ trợ nhiều agent."
    ],
    limits: [
      "Hiệu quả phụ thuộc vào việc bạn trả lời thật, không hỏi AI đáp án.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `EricJujianZou/rederive` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Rederive dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Rederive chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo EricJujianZou/rederive và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Run rederive on this repo. Ask me how I would build each major part, one at a time, and point out gaps in my explanation."
  },
  {
    slug: "claude-english-immersion",
    title: "Claude English Immersion: Luyện tiếng Anh và PTE khi làm việc",
    categorySlug: "khoa-luan-giang-day",
    categoryName: "Khóa luận & Giảng dạy ĐH",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Cơ bản",
    shortDesc: "Biến các phiên làm việc với Claude Code hằng ngày thành môi trường luyện tiếng Anh thụ động và ôn thi PTE.",
    summary: "README có phân loại lỗi, cơ chế ôn PTE và khung giảng dạy riêng do tác giả thiết kế.",
    tldrAnswer: "Claude English Immersion (ozrwayne/claude-english-immersion) là repo mã nguồn mở trên GitHub với 73 sao (tính đến 09/12/2026), giấy phép MIT. Biến các phiên làm việc với Claude Code hằng ngày thành môi trường luyện tiếng Anh thụ động và ôn thi PTE.",
    authorOrg: "Roland Wayne",
    sourceRepo: "ozrwayne/claude-english-immersion",
    sourceUrl: "https://github.com/ozrwayne/claude-english-immersion",
    githubStars: "73",
    githubStarsAsOf: "09/12/2026",
    license: "MIT",
    primaryTag: "73 Stars",
    tags: [
      "English Learning",
      "PTE",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English / Tiếng Trung",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Sinh viên ôn IELTS vẫn có thể dùng phần sửa lỗi ngữ pháp và từ vựng.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Người Việt dùng AI hằng ngày luyện thêm tiếng Anh.",
      "Ôn thi PTE trong lúc làm việc.",
      "Sửa lỗi tiếng Anh khi viết prompt."
    ],
    pros: [
      "Học lồng vào công việc, không cần thời gian riêng.",
      "Có README tiếng Trung."
    ],
    limits: [
      "Ít sao (khoảng 70), khoảng 8 tháng chưa cập nhật; tập trung vào PTE chứ không phải IELTS.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `ozrwayne/claude-english-immersion` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Claude English Immersion dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Claude English Immersion chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo ozrwayne/claude-english-immersion và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Enable English immersion for this session: correct my English gently after each message and note one PTE-relevant pattern per hour."
  },
  {
    slug: "cog-second-brain",
    title: "COG Second Brain: Bộ não thứ hai tự tiến hóa với AI",
    categorySlug: "career-productivity",
    categoryName: "Nghề nghiệp, Sáng tạo & Năng suất",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Nâng cao",
    shortDesc: "\"Bộ não thứ hai\" dùng Obsidian, Git và file Markdown, có 35 skill, 10 agent và CRM quản lý quan hệ cá nhân.",
    summary: "Không dùng cơ sở dữ liệu, không khóa nhà cung cấp, chỉ là file .md theo README.",
    tldrAnswer: "COG Second Brain (huytieu/COG-second-brain) là repo mã nguồn mở trên GitHub với 1.569 sao (tính đến 09/12/2026), giấy phép MIT. \"Bộ não thứ hai\" dùng Obsidian, Git và file Markdown, có 35 skill, 10 agent và CRM quản lý quan hệ cá nhân.",
    authorOrg: "huytieu",
    sourceRepo: "huytieu/COG-second-brain",
    sourceUrl: "https://github.com/huytieu/COG-second-brain",
    githubStars: "1,569",
    githubStarsAsOf: "09/12/2026",
    license: "MIT",
    primaryTag: "1.6K Stars",
    tags: [
      "Second Brain",
      "Obsidian",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "claude.ai",
      "Codex",
      "Cursor",
      "Gemini CLI",
      "Antigravity"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Giảng viên có nhiều ghi chú nghiên cứu nên thử, bắt đầu với một thư mục nhỏ.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Quản lý ghi chú nghiên cứu, ý tưởng bài báo.",
      "Theo dõi quan hệ với đồng nghiệp, đối tác.",
      "Tổng hợp tri thức cá nhân theo thời gian."
    ],
    pros: [
      "Dữ liệu là file Markdown, dễ sao lưu.",
      "Hỗ trợ nhiều agent, kể cả Antigravity."
    ],
    limits: [
      "Cấu hình khá phức tạp với người mới; cần quen Obsidian và Git.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `huytieu/COG-second-brain` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "COG Second Brain dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử COG Second Brain chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo huytieu/COG-second-brain và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use COG to process today's notes in my inbox folder: file them, link related ideas, and list three follow-ups."
  },
  {
    slug: "aris-auto-research",
    title: "ARIS: Nghiên cứu tự động trong lúc ngủ",
    categorySlug: "nckh-luan-an",
    categoryName: "NCKH & Luận án Tiến sĩ (Q1)",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Nâng cao",
    shortDesc: "Quy trình nghiên cứu ML tự động bằng skill Markdown: vòng phản biện chéo giữa các mô hình, tìm ý tưởng, chạy và đánh giá thí nghiệm.",
    summary: "README nhấn mạnh ARIS là phương pháp chứ không phải nền tảng; dùng được với Claude Code, Codex, Cursor, Antigravity.",
    tldrAnswer: "ARIS (wanshuiyin/Auto-claude-code-research-in-sleep) là repo mã nguồn mở trên GitHub với 20.633 sao (tính đến 09/12/2026), giấy phép MIT. Quy trình nghiên cứu ML tự động bằng skill Markdown: vòng phản biện chéo giữa các mô hình, tìm ý tưởng, chạy và đánh giá thí nghiệm.",
    authorOrg: "wanshuiyin",
    sourceRepo: "wanshuiyin/Auto-claude-code-research-in-sleep",
    sourceUrl: "https://github.com/wanshuiyin/Auto-claude-code-research-in-sleep",
    githubStars: "20,633",
    githubStarsAsOf: "09/12/2026",
    license: "MIT",
    primaryTag: "20.6K Stars",
    tags: [
      "Autonomous Research",
      "ML",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Codex",
      "Cursor",
      "Antigravity",
      "Windsurf",
      "GitHub Copilot"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English / Tiếng Trung",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: true,
    adviceStudent: "Người làm Kinh tế có thể mượn ý tưởng vòng phản biện chéo cho quy trình viết bài.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Nghiên cứu sinh ngành AI chạy thí nghiệm có phản biện tự động.",
      "Tìm và sàng lọc ý tưởng nghiên cứu.",
      "Học cách tổ chức quy trình nghiên cứu lặp."
    ],
    pros: [
      "Rất phổ biến trong cộng đồng nghiên cứu.",
      "Chỉ dùng Markdown, dễ đọc và chỉnh."
    ],
    limits: [
      "Thiên về học máy; README có quảng bá bản SuperARIS trả phí.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `wanshuiyin/Auto-claude-code-research-in-sleep` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "ARIS dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử ARIS chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo wanshuiyin/Auto-claude-code-research-in-sleep và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use ARIS idea discovery on [RESEARCH AREA]: propose five ideas, run a cross-model critique on each, and rank them by feasibility."
  },
  {
    slug: "archify-diagrams",
    title: "Archify: Biến ý tưởng hoặc codebase thành sơ đồ tương tác",
    categorySlug: "data-science-ai",
    categoryName: "Khoa học Dữ liệu, AI & Trực quan hóa",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Trung bình",
    shortDesc: "Biến ý tưởng, kế hoạch hoặc codebase thành sơ đồ tương tác (10 loại) hoặc một trang trả lời; có chẩn đoán kiến trúc và xuất video.",
    summary: "Skill trực quan hóa rất phổ biến, hỗ trợ Cursor, Claude Code, Codex, OpenCode theo README.",
    tldrAnswer: "Archify (tt-a1i/archify) là repo mã nguồn mở trên GitHub với 106.581 sao (tính đến 09/12/2026), giấy phép Apache-2.0. Biến ý tưởng, kế hoạch hoặc codebase thành sơ đồ tương tác (10 loại) hoặc một trang trả lời; có chẩn đoán kiến trúc và xuất video.",
    authorOrg: "tt-a1i",
    sourceRepo: "tt-a1i/archify",
    sourceUrl: "https://github.com/tt-a1i/archify",
    githubStars: "106,581",
    githubStarsAsOf: "09/12/2026",
    license: "Apache-2.0",
    primaryTag: "106.6K Stars",
    tags: [
      "Diagrams",
      "Architecture",
      "Apache-2.0",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "claude.ai",
      "Codex",
      "Cursor",
      "OpenCode",
      "GitHub Copilot"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Bắt đầu bằng một câu mô tả ý tưởng, sau đó mới trỏ vào codebase.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Vẽ sơ đồ kiến trúc cho đồ án phần mềm.",
      "Trình bày kế hoạch dự án bằng sơ đồ.",
      "Giải thích một repo lạ cho sinh viên."
    ],
    pros: [
      "Nhiều loại sơ đồ, có bản tương tác.",
      "Giấy phép Apache-2.0."
    ],
    limits: [
      "README nhắc gói trả phí cho một số tính năng.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `tt-a1i/archify` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Archify dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép Apache-2.0, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Archify chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo tt-a1i/archify và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use archify to map this repository as an architecture diagram, highlight the three riskiest modules, and give a one-page summary."
  },
  {
    slug: "lenny-product-skills",
    title: "Lenny's Product Skills: 76 skill quản lý sản phẩm",
    categorySlug: "career-productivity",
    categoryName: "Nghề nghiệp, Sáng tạo & Năng suất",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Trung bình",
    shortDesc: "76 skill quản lý sản phẩm và kỹ thuật chắt lọc từ 597 tập Lenny's Podcast và Newsletter.",
    summary: "Bản 2.0 tổ chức skill theo mô hình vận hành sản phẩm: chiến lược, kế hoạch, khám phá, xây dựng, ra mắt, tăng trưởng, đội ngũ.",
    tldrAnswer: "Lenny's Product Skills (RefoundAI/lenny-skills) là repo mã nguồn mở trên GitHub với 1.619 sao (tính đến 09/12/2026), giấy phép MIT. 76 skill quản lý sản phẩm và kỹ thuật chắt lọc từ 597 tập Lenny's Podcast và Newsletter.",
    authorOrg: "Refound AI",
    sourceRepo: "RefoundAI/lenny-skills",
    sourceUrl: "https://github.com/RefoundAI/lenny-skills",
    githubStars: "1,619",
    githubStarsAsOf: "09/12/2026",
    license: "MIT",
    primaryTag: "1.6K Stars",
    tags: [
      "Product Management",
      "Lenny's Podcast",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Sinh viên Kinh tế số nên đọc skill về khám phá khách hàng trước.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Học quản lý sản phẩm qua kinh nghiệm thực tế.",
      "Viết chiến lược sản phẩm, kế hoạch ra mắt.",
      "Giảng dạy môn Quản trị sản phẩm số."
    ],
    pros: [
      "Nguồn tri thức lớn, có trích dẫn nguồn gốc.",
      "Tổ chức theo quy trình rõ ràng."
    ],
    limits: [
      "Khoảng 5 tháng chưa cập nhật; ví dụ chủ yếu từ công ty công nghệ Mỹ.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `RefoundAI/lenny-skills` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Lenny's Product Skills dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Lenny's Product Skills chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo RefoundAI/lenny-skills và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use the customer discovery skill to design five interview questions for [PRODUCT IDEA] and a plan to synthesize the answers."
  },
  {
    slug: "startup-founder-skills",
    title: "Startup Founder Skills: Skill cho nhà sáng lập khởi nghiệp",
    categorySlug: "career-productivity",
    categoryName: "Nghề nghiệp, Sáng tạo & Năng suất",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Trung bình",
    shortDesc: "50 skill cho nhà sáng lập công ty công nghệ: gọi vốn, bán hàng, sản phẩm, tuyển dụng, kỹ thuật, pháp lý, vận hành, tăng trưởng.",
    summary: "Lấy cảm hứng từ Marketing Skills của Corey Haines (đã có trên sàn), mở rộng ra toàn bộ công việc của nhà sáng lập theo README.",
    tldrAnswer: "Startup Founder Skills (shawnpang/startup-founder-skills) là repo mã nguồn mở trên GitHub với 403 sao (tính đến 09/12/2026), giấy phép MIT. 50 skill cho nhà sáng lập công ty công nghệ: gọi vốn, bán hàng, sản phẩm, tuyển dụng, kỹ thuật, pháp lý, vận hành, tăng trưởng.",
    authorOrg: "Shawn Pang",
    sourceRepo: "shawnpang/startup-founder-skills",
    sourceUrl: "https://github.com/shawnpang/startup-founder-skills",
    githubStars: "403",
    githubStarsAsOf: "09/12/2026",
    license: "MIT",
    primaryTag: "403 Stars",
    tags: [
      "Startup",
      "Fundraising",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Codex",
      "Cursor",
      "Windsurf"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Phần pháp lý cần đối chiếu với luật doanh nghiệp Việt Nam.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Sinh viên khởi nghiệp soạn pitch deck, email gọi vốn.",
      "Viết JD và quy trình tuyển dụng.",
      "Lập kế hoạch tăng trưởng giai đoạn đầu."
    ],
    pros: [
      "Bao phủ toàn bộ việc của nhà sáng lập.",
      "Tác giả có 10 năm khởi nghiệp."
    ],
    limits: [
      "Khoảng 9 tháng chưa cập nhật; phần pháp lý theo bối cảnh nước ngoài.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `shawnpang/startup-founder-skills` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Startup Founder Skills dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Startup Founder Skills chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo shawnpang/startup-founder-skills và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use the fundraising skills to draft a one-page investor update and a cold email to a seed investor for [STARTUP], with placeholders for real metrics."
  },
  {
    slug: "product-manager-skills-deanpeters",
    title: "Product Manager Skills: Bộ skill PM (giấy phép phi thương mại)",
    categorySlug: "career-productivity",
    categoryName: "Nghề nghiệp, Sáng tạo & Năng suất",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Trung bình",
    shortDesc: "Bộ skill quản lý sản phẩm: viết PRD, bản đồ stakeholder và nhiều việc PM khác, có gói khởi đầu để tải lên claude.ai.",
    summary: "Theo README, mỗi skill dạy AI làm một việc PM theo cách người làm nghề, để không phải giải thích lại quy trình.",
    tldrAnswer: "Product Manager Skills (deanpeters/Product-Manager-Skills) là repo mã nguồn mở trên GitHub với 8.314 sao (tính đến 09/12/2026), giấy phép CC-BY-NC-SA-4.0 (non-commercial; GitHub shows NOASSERTION). Bộ skill quản lý sản phẩm: viết PRD, bản đồ stakeholder và nhiều việc PM khác, có gói khởi đầu để tải lên claude.ai.",
    authorOrg: "Dean Peters",
    sourceRepo: "deanpeters/Product-Manager-Skills",
    sourceUrl: "https://github.com/deanpeters/Product-Manager-Skills",
    githubStars: "8,314",
    githubStarsAsOf: "09/12/2026",
    license: "CC-BY-NC-SA-4.0 (non-commercial; GitHub shows NOASSERTION)",
    primaryTag: "8.3K Stars",
    tags: [
      "Product Management",
      "PRD",
      "Non-Commercial",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Codex",
      "Cursor",
      "Windsurf",
      "OpenCode"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Chỉ dùng cho học tập và việc cá nhân không thương mại; không đưa nội dung vào sản phẩm bán.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Viết PRD cho dự án môn học.",
      "Lập bản đồ các bên liên quan.",
      "Học cách chia nhỏ công việc PM."
    ],
    pros: [
      "Có gói khởi đầu tải lên claude.ai trong 5 phút.",
      "Cộng đồng lớn (hơn 8.000 sao)."
    ],
    limits: [
      "Giấy phép CC BY-NC-SA 4.0: cấm dùng thương mại và bản phái sinh phải giữ giấy phép này.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `deanpeters/Product-Manager-Skills` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Product Manager Skills dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép CC BY-NC-SA 4.0: được dùng cho học tập và mục đích phi thương mại, phải ghi công tác giả; cấm dùng thương mại và bản phái sinh phải giữ cùng giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Product Manager Skills chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo deanpeters/Product-Manager-Skills và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use the PRD skill to draft a one-page PRD for [FEATURE], including problem, users, success metrics and open questions."
  },
  {
    slug: "mattpocock-skills",
    title: "Skills for Real Engineers (Matt Pocock)",
    categorySlug: "vibecode-automation",
    categoryName: "Vibe Coding & Tự động hóa",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Nâng cao",
    shortDesc: "Bộ skill nhỏ, dễ chỉnh, ghép được mà tác giả dùng hằng ngày để làm phần mềm bài bản, \"không phải vibe coding\".",
    summary: "Matt Pocock chia sẻ các skill trong thư mục .agents của mình; README nói skill dùng được với mọi mô hình.",
    tldrAnswer: "Skills for Real Engineers (Matt Pocock) (mattpocock/skills) là repo mã nguồn mở trên GitHub với 343.343 sao (tính đến 09/12/2026), giấy phép MIT. Bộ skill nhỏ, dễ chỉnh, ghép được mà tác giả dùng hằng ngày để làm phần mềm bài bản, \"không phải vibe coding\".",
    authorOrg: "Matt Pocock",
    sourceRepo: "mattpocock/skills",
    sourceUrl: "https://github.com/mattpocock/skills",
    githubStars: "343,343",
    githubStarsAsOf: "09/12/2026",
    license: "MIT",
    primaryTag: "343.3K Stars",
    tags: [
      "Engineering",
      "TypeScript",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Codex",
      "Cursor",
      "Gemini CLI",
      "Windsurf",
      "OpenCode",
      "GitHub Copilot"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Đọc từng skill như ví dụ mẫu khi tự viết skill cho mình.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Lập trình viên muốn giữ quyền kiểm soát quy trình khi dùng AI.",
      "Học cách viết skill nhỏ gọn.",
      "Chuẩn hóa thói quen làm việc với agent."
    ],
    pros: [
      "Repo skill được gắn sao nhiều nhất trong đợt khảo sát này.",
      "Nhỏ gọn, dễ tùy biến."
    ],
    limits: [
      "Thiên về kỹ sư phần mềm, đặc biệt hệ TypeScript.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `mattpocock/skills` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Skills for Real Engineers (Matt Pocock) dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Skills for Real Engineers (Matt Pocock) chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo mattpocock/skills và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use the planning skill to break [FEATURE] into small, testable steps, then implement step 1 only and stop for review."
  },
  {
    slug: "taste-skill",
    title: "Taste Skill: Dựng website công ty có gu thẩm mỹ",
    categorySlug: "vibecode-automation",
    categoryName: "Vibe Coding & Tự động hóa",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Trung bình",
    shortDesc: "Giúp agent dựng website công ty chuyên nghiệp với định hướng nghệ thuật, ảnh tham chiếu và kiểm tra trong trình duyệt thay vì landing page chung chung.",
    summary: "README so sánh mục tiêu với chất lượng các trang như figma.com, x.ai và đưa các trang mẫu dựng từ một brief.",
    tldrAnswer: "Taste Skill (Leonxlnx/taste-skill) là repo mã nguồn mở trên GitHub với 127.420 sao (tính đến 09/12/2026), giấy phép MIT. Giúp agent dựng website công ty chuyên nghiệp với định hướng nghệ thuật, ảnh tham chiếu và kiểm tra trong trình duyệt thay vì landing page chung chung.",
    authorOrg: "Leonxlnx",
    sourceRepo: "Leonxlnx/taste-skill",
    sourceUrl: "https://github.com/Leonxlnx/taste-skill",
    githubStars: "127,420",
    githubStarsAsOf: "09/12/2026",
    license: "MIT",
    primaryTag: "127.4K Stars",
    tags: [
      "Web Design",
      "Landing Page",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Codex"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Chuẩn bị nội dung thật của doanh nghiệp trước, skill sẽ dựng trang quanh nội dung đó.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Vibe coder dựng website giới thiệu doanh nghiệp.",
      "Làm landing page cho sự kiện, khóa học.",
      "So sánh thiết kế trước và sau để học thẩm mỹ web."
    ],
    pros: [
      "Rất phổ biến, cập nhật thường xuyên.",
      "Có kiểm tra thật trong trình duyệt."
    ],
    limits: [
      "README nhắc credits và API key cho một số tính năng tạo ảnh.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `Leonxlnx/taste-skill` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Taste Skill dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Taste Skill chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo Leonxlnx/taste-skill và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use taste-skill to build a company homepage for [COMPANY] from this brief: [BRIEF]. Show the art direction first, then build and run the browser check."
  },
  {
    slug: "caveman-token-saver",
    title: "Caveman: Agent trả lời ngắn gọn, tiết kiệm token",
    categorySlug: "vibecode-automation",
    categoryName: "Vibe Coding & Tự động hóa",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Trung bình",
    shortDesc: "Skill và proxy cục bộ giúp coding agent trả lời ngắn hơn, đầu ra công cụ gọn hơn mà vẫn khôi phục được bản gốc.",
    summary: "Repo rất phổ biến về tiết kiệm token; README cũng giới thiệu ứng dụng Caveman Code.",
    tldrAnswer: "Caveman (JuliusBrussee/caveman) là repo mã nguồn mở trên GitHub với 125.737 sao (tính đến 09/12/2026), giấy phép Apache-2.0. Skill và proxy cục bộ giúp coding agent trả lời ngắn hơn, đầu ra công cụ gọn hơn mà vẫn khôi phục được bản gốc.",
    authorOrg: "Julius Brussee",
    sourceRepo: "JuliusBrussee/caveman",
    sourceUrl: "https://github.com/JuliusBrussee/caveman",
    githubStars: "125,737",
    githubStarsAsOf: "09/12/2026",
    license: "Apache-2.0",
    primaryTag: "125.7K Stars",
    tags: [
      "Token Saving",
      "Coding Agent",
      "Apache-2.0",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Codex",
      "Gemini CLI",
      "OpenCode",
      "GitHub Copilot"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Người mới nên tắt khi đang học để có giải thích đầy đủ.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Giảm chi phí khi dùng API mô hình AI.",
      "Giữ ngữ cảnh gọn trong phiên làm việc dài.",
      "Đọc câu trả lời nhanh hơn."
    ],
    pros: [
      "Giấy phép Apache-2.0.",
      "Có thể khôi phục toàn bộ đầu ra gốc."
    ],
    limits: [
      "README quảng bá ứng dụng Caveman Code; câu trả lời quá ngắn có thể khó hiểu với người mới.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `JuliusBrussee/caveman` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Caveman dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép Apache-2.0, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Caveman chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo JuliusBrussee/caveman và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Enable caveman mode for this session: short answers, compact tool output, and tell me how to expand any answer in full."
  },
  {
    slug: "graphify-knowledge-graph",
    title: "Graphify: Biến codebase và tài liệu thành đồ thị tri thức",
    categorySlug: "data-science-ai",
    categoryName: "Khoa học Dữ liệu, AI & Trực quan hóa",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Nâng cao",
    shortDesc: "Biến codebase, tài liệu, PDF, ảnh, video thành đồ thị tri thức truy vấn được thay vì tìm kiếm từng file.",
    summary: "Theo README, phần code được phân tích cục bộ bằng tree-sitter, không gửi đi đâu; mỗi cạnh ghi rõ là đọc trực tiếp hay suy luận.",
    tldrAnswer: "Graphify (Graphify-Labs/graphify) là repo mã nguồn mở trên GitHub với 158.882 sao (tính đến 09/12/2026), giấy phép Apache-2.0. Biến codebase, tài liệu, PDF, ảnh, video thành đồ thị tri thức truy vấn được thay vì tìm kiếm từng file.",
    authorOrg: "Graphify Labs",
    sourceRepo: "Graphify-Labs/graphify",
    sourceUrl: "https://github.com/Graphify-Labs/graphify",
    githubStars: "158,882",
    githubStarsAsOf: "09/12/2026",
    license: "Apache-2.0",
    primaryTag: "158.9K Stars",
    tags: [
      "Knowledge Graph",
      "Codebase",
      "Apache-2.0",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Codex",
      "Cursor",
      "Gemini CLI",
      "Antigravity",
      "OpenCode",
      "GitHub Copilot"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Bắt đầu với một thư mục nhỏ để xem đồ thị trước khi chạy cả repo.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Hiểu nhanh một dự án phần mềm lớn.",
      "Tra cứu quan hệ giữa các thành phần trong hệ thống.",
      "Giữ ngữ cảnh dự án cho agent qua nhiều phiên."
    ],
    pros: [
      "Phân tích code chạy cục bộ, không cần mô hình AI.",
      "Phân biệt rõ dữ kiện đọc được và suy luận."
    ],
    limits: [
      "Phần tài liệu, ảnh, video cần mô hình AI hoặc API key; README nhắc gói trả phí.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `Graphify-Labs/graphify` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Graphify dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép Apache-2.0, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Graphify chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo Graphify-Labs/graphify và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "/graphify this repository, then explain how [MODULE A] connects to [MODULE B] and mark which links are inferred."
  },
  {
    slug: "golive-skill",
    title: "GoLive: Đưa sản phẩm agent làm ra lên mạng",
    categorySlug: "vibecode-automation",
    categoryName: "Vibe Coding & Tự động hóa",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Trung bình",
    shortDesc: "Đưa sản phẩm do agent dựng lên mạng: hosting, cơ sở dữ liệu, đăng nhập, tên miền, email, thanh toán, trên tài khoản của chính bạn.",
    summary: "Skill và công cụ Node không phụ thuộc thư viện; README có bản tiếng Trung giản thể và cho phép bàn giao hoặc gỡ toàn bộ sau đó.",
    tldrAnswer: "GoLive (mikehasa/golive-skill) là repo mã nguồn mở trên GitHub với 1.670 sao (tính đến 09/12/2026), giấy phép MIT. Đưa sản phẩm do agent dựng lên mạng: hosting, cơ sở dữ liệu, đăng nhập, tên miền, email, thanh toán, trên tài khoản của chính bạn.",
    authorOrg: "mikehasa",
    sourceRepo: "mikehasa/golive-skill",
    sourceUrl: "https://github.com/mikehasa/golive-skill",
    githubStars: "1,670",
    githubStarsAsOf: "09/12/2026",
    license: "MIT",
    primaryTag: "1.7K Stars",
    tags: [
      "Deploy",
      "Hosting",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Codex"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English (đa ngôn ngữ README)",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Kiểm tra kỹ quyền truy cập và bí mật (secret) trước khi cho agent tạo tài khoản dịch vụ.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Vibe coder đưa ứng dụng đầu tiên lên mạng.",
      "Sinh viên triển khai đồ án cho giảng viên xem thử.",
      "Bàn giao sản phẩm cho khách hàng trên tài khoản của họ."
    ],
    pros: [
      "Dùng tài khoản của chính bạn, không khóa vào nền tảng.",
      "Có bước gỡ bỏ sạch sẽ."
    ],
    limits: [
      "Các dịch vụ hosting, tên miền, thanh toán có thể phát sinh chi phí riêng.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `mikehasa/golive-skill` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "GoLive dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử GoLive chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo mikehasa/golive-skill và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use GoLive to plan deployment of this app: list the services needed, costs I should expect, and the steps you will run. Wait for my approval before creating anything."
  },
  {
    slug: "vibecode-pro-max-kit",
    title: "Vibecode Pro Max Kit: Quy trình code có kế hoạch cho vibecoder",
    categorySlug: "vibecode-automation",
    categoryName: "Vibe Coding & Tự động hóa",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Trung bình",
    shortDesc: "Quy trình lập kế hoạch trước khi code với 7 giai đoạn có cổng kiểm tra, vòng tự sửa lỗi và chế độ chạy tự động cho vibecoder.",
    summary: "Bộ kit nhận diện công nghệ dự án và xây kho tri thức riêng mà mọi skill đều đọc trước khi làm, theo README.",
    tldrAnswer: "Vibecode Pro Max Kit (withkynam/vibecode-pro-max-kit) là repo mã nguồn mở trên GitHub với 1.188 sao (tính đến 09/12/2026), giấy phép MIT. Quy trình lập kế hoạch trước khi code với 7 giai đoạn có cổng kiểm tra, vòng tự sửa lỗi và chế độ chạy tự động cho vibecoder.",
    authorOrg: "withkynam",
    sourceRepo: "withkynam/vibecode-pro-max-kit",
    sourceUrl: "https://github.com/withkynam/vibecode-pro-max-kit",
    githubStars: "1,188",
    githubStarsAsOf: "09/12/2026",
    license: "MIT",
    primaryTag: "1.2K Stars",
    tags: [
      "Spec-driven",
      "Vibe Coding",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Codex",
      "Cursor",
      "Antigravity",
      "Windsurf",
      "OpenCode",
      "GitHub Copilot"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Đọc kỹ từng giai đoạn trước khi bật chế độ autopilot.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Vibecoder, product owner làm dự án có kế hoạch.",
      "Giữ trí nhớ dự án cho agent.",
      "Chuẩn hóa quy trình nhóm nhỏ."
    ],
    pros: [
      "Dành cho cả người không chuyên kỹ thuật.",
      "Hỗ trợ nhiều agent."
    ],
    limits: [
      "Khoảng 6 tháng chưa cập nhật.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `withkynam/vibecode-pro-max-kit` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Vibecode Pro Max Kit dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Vibecode Pro Max Kit chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo withkynam/vibecode-pro-max-kit và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use vibecode-pro-max-kit to run phase 1 for [PROJECT]: detect the stack, write the plan, and stop at the first gate for my review."
  },
  {
    slug: "cloudflare-security-audit",
    title: "Cloudflare Security Audit Skill: Audit bảo mật nhiều giai đoạn",
    categorySlug: "vibecode-automation",
    categoryName: "Vibe Coding & Tự động hóa",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Nâng cao",
    shortDesc: "Skill biến coding agent thành người audit bảo mật: trinh sát, săn lỗi theo độ phủ, xác thực, xuất kết quả có cấu trúc và kiểm chứng độc lập.",
    summary: "README ghi đây là skill khởi đầu cho hệ thống tìm lỗ hổng của Cloudflare, có bài blog chính thức giải thích.",
    tldrAnswer: "Cloudflare Security Audit Skill (cloudflare/security-audit-skill) là repo mã nguồn mở trên GitHub với 83.485 sao (tính đến 09/12/2026), giấy phép MIT. Skill biến coding agent thành người audit bảo mật: trinh sát, săn lỗi theo độ phủ, xác thực, xuất kết quả có cấu trúc và kiểm chứng độc lập.",
    authorOrg: "Cloudflare",
    sourceRepo: "cloudflare/security-audit-skill",
    sourceUrl: "https://github.com/cloudflare/security-audit-skill",
    githubStars: "83,485",
    githubStarsAsOf: "09/12/2026",
    license: "MIT",
    primaryTag: "83.5K Stars",
    tags: [
      "Security Audit",
      "Official",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Agent Skills (SKILL.md)"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Đọc kỹ kết quả và tự xác minh trước khi sửa; không chạy trên hệ thống của người khác.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Audit bảo mật website, ứng dụng trước khi ra mắt.",
      "Dạy sinh viên quy trình audit có kiểm chứng.",
      "Rà soát code do AI viết."
    ],
    pros: [
      "Do Cloudflare công bố.",
      "Có bước kiểm chứng độc lập để giảm báo động giả."
    ],
    limits: [
      "Chỉ dùng trên hệ thống bạn sở hữu hoặc được phép kiểm thử.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `cloudflare/security-audit-skill` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Cloudflare Security Audit Skill dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Cloudflare Security Audit Skill chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo cloudflare/security-audit-skill và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Run the security audit on this repository (which I own). Produce structured findings with severity, evidence and a verification note for each."
  },
  {
    slug: "google-agent-skills",
    title: "Google Agent Skills: Skill chính thức cho sản phẩm Google",
    categorySlug: "data-science-ai",
    categoryName: "Khoa học Dữ liệu, AI & Trực quan hóa",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Nâng cao",
    shortDesc: "Kho Agent Skills chính thức của Google cho các sản phẩm và công nghệ Google, gồm Google Cloud.",
    summary: "Repo chính thức theo chuẩn Agent Skills mở, khoảng 238 file SKILL.md.",
    tldrAnswer: "Google Agent Skills (google/skills) là repo mã nguồn mở trên GitHub với 25.836 sao (tính đến 09/12/2026), giấy phép Apache-2.0. Kho Agent Skills chính thức của Google cho các sản phẩm và công nghệ Google, gồm Google Cloud.",
    authorOrg: "Google",
    sourceRepo: "google/skills",
    sourceUrl: "https://github.com/google/skills",
    githubStars: "25,836",
    githubStarsAsOf: "09/12/2026",
    license: "Apache-2.0",
    primaryTag: "25.8K Stars",
    tags: [
      "Google Cloud",
      "Official",
      "Apache-2.0",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Codex",
      "Antigravity"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Chỉ cài skill cho sản phẩm Google bạn thực sự dùng.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Triển khai dịch vụ trên Google Cloud bằng agent.",
      "Học cách dùng sản phẩm Google qua skill chính thức.",
      "Sinh viên làm đồ án dữ liệu trên hạ tầng Google."
    ],
    pros: [
      "Nguồn chính thức từ Google.",
      "Giấy phép Apache-2.0, cập nhật thường xuyên."
    ],
    limits: [
      "Nhiều skill cần tài khoản Google Cloud và có thể phát sinh chi phí dịch vụ.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `google/skills` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Google Agent Skills dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép Apache-2.0, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Google Agent Skills chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo google/skills và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use the relevant Google Cloud skill to plan a low-cost setup for hosting [APP TYPE], list the services and estimated costs, and wait for approval."
  },
  {
    slug: "wordpress-agent-skills",
    title: "Agent Skills for WordPress: Skill chính thức của cộng đồng WordPress",
    categorySlug: "vibecode-automation",
    categoryName: "Vibe Coding & Tự động hóa",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Nâng cao",
    shortDesc: "Skill dạy AI phát triển WordPress đúng cách: block, theme, plugin và các thực hành tốt nhất.",
    summary: "README công khai skill được tạo bằng AI từ tài liệu chính thức Gutenberg và WordPress, rồi được người đóng góp WordPress rà soát và chỉnh sửa.",
    tldrAnswer: "Agent Skills for WordPress (WordPress/agent-skills) là repo mã nguồn mở trên GitHub với 2.439 sao (tính đến 09/12/2026), giấy phép GPL-2.0-or-later (LICENSE file; GitHub shows NOASSERTION). Skill dạy AI phát triển WordPress đúng cách: block, theme, plugin và các thực hành tốt nhất.",
    authorOrg: "WordPress Contributors",
    sourceRepo: "WordPress/agent-skills",
    sourceUrl: "https://github.com/WordPress/agent-skills",
    githubStars: "2,439",
    githubStarsAsOf: "09/12/2026",
    license: "GPL-2.0-or-later (LICENSE file; GitHub shows NOASSERTION)",
    primaryTag: "2.4K Stars",
    tags: [
      "WordPress",
      "Official",
      "GPL-2.0",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Codex",
      "Cursor",
      "Antigravity",
      "GitHub Copilot"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Người làm WordPress nên dùng kèm WordPress Studio hoặc môi trường local để thử trước.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Phát triển theme, plugin WordPress với AI.",
      "Tạo block Gutenberg đúng chuẩn.",
      "Dạy môn phát triển website WordPress."
    ],
    pros: [
      "Nguồn chính thức từ cộng đồng WordPress.",
      "Minh bạch về cách tạo skill."
    ],
    limits: [
      "Giấy phép GPL-2.0-or-later: phân phối lại hoặc sửa đổi phải giữ giấy phép GPL.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `WordPress/agent-skills` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Agent Skills for WordPress dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép GPL-2.0-or-later (LICENSE file; GitHub shows NOASSERTION): được dùng và sửa đổi tự do; nếu phân phối lại bản gốc hoặc bản sửa đổi thì phải giữ giấy phép GPL và công khai mã nguồn."
      },
      {
        q: "VNEconomics đã kiểm thử Agent Skills for WordPress chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo WordPress/agent-skills và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use the WordPress block skills to scaffold a custom Gutenberg block for [PURPOSE], following core best practices, and explain each file."
  },
  {
    slug: "jdevalk-skills",
    title: "Joost de Valk Skills: SEO, WordPress và độ dễ đọc",
    categorySlug: "marketing-seo-geo",
    categoryName: "Digital Marketing & SEO/GEO",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Trung bình",
    shortDesc: "Skill audit và cải thiện hồ sơ GitHub, CI/CD WordPress và Astro, trang plugin WordPress.org, SEO trang tĩnh và độ dễ đọc bài viết.",
    summary: "Bộ skill của Joost de Valk, người sáng lập Yoast SEO, cài qua công cụ skills CLI theo README.",
    tldrAnswer: "Joost de Valk Skills (jdevalk/skills) là repo mã nguồn mở trên GitHub với 110 sao (tính đến 09/12/2026), giấy phép MIT. Skill audit và cải thiện hồ sơ GitHub, CI/CD WordPress và Astro, trang plugin WordPress.org, SEO trang tĩnh và độ dễ đọc bài viết.",
    authorOrg: "Joost de Valk",
    sourceRepo: "jdevalk/skills",
    sourceUrl: "https://github.com/jdevalk/skills",
    githubStars: "110",
    githubStarsAsOf: "09/12/2026",
    license: "MIT",
    primaryTag: "110 Stars",
    tags: [
      "WordPress SEO",
      "Readability",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Cursor",
      "GitHub Copilot"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Người làm WordPress và SEO nên thử skill độ dễ đọc trước.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Kiểm tra độ dễ đọc bài viết trước khi đăng.",
      "Tối ưu trang plugin trên WordPress.org.",
      "Audit SEO cho website Astro."
    ],
    pros: [
      "Tác giả là chuyên gia SEO WordPress hàng đầu.",
      "Cài từng skill riêng được."
    ],
    limits: [
      "Khoảng 5 tháng chưa cập nhật; phần độ dễ đọc tối ưu cho tiếng Anh.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `jdevalk/skills` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Joost de Valk Skills dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Joost de Valk Skills chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo jdevalk/skills và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use the readability skill on this article and list the five changes that would most improve it: [PASTE ARTICLE]"
  },
  {
    slug: "devvn-wordpress-skills",
    title: "DevVN WordPress Skills: Skill phát triển plugin WordPress",
    categorySlug: "vibecode-automation",
    categoryName: "Vibe Coding & Tự động hóa",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Nâng cao",
    shortDesc: "Skill phát triển plugin và theme WordPress: soát bảo mật, giao diện quản trị, quản lý license, tự cập nhật.",
    summary: "Của Lê Văn Toản (DevVN), README ghi đã qua thực chiến ở hơn 20 plugin WordPress thương mại.",
    tldrAnswer: "DevVN WordPress Skills (levantoan/DevVN-WordPress-Skills) là repo mã nguồn mở trên GitHub với 30 sao (tính đến 09/12/2026), giấy phép No license file (all rights reserved). Skill phát triển plugin và theme WordPress: soát bảo mật, giao diện quản trị, quản lý license, tự cập nhật.",
    authorOrg: "Le Van Toan (DevVN)",
    sourceRepo: "levantoan/DevVN-WordPress-Skills",
    sourceUrl: "https://github.com/levantoan/DevVN-WordPress-Skills",
    githubStars: "30",
    githubStarsAsOf: "09/12/2026",
    license: "No license file (all rights reserved)",
    primaryTag: "30 Stars",
    tags: [
      "WordPress Plugin",
      "Vietnamese Author",
      "No License",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Cursor",
      "Gemini CLI",
      "OpenCode",
      "GitHub Copilot"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Đọc để học kinh nghiệm; liên hệ tác giả nếu muốn dùng lại nội dung.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Soát bảo mật plugin WordPress tự viết.",
      "Thêm hệ thống license và tự cập nhật cho plugin bán.",
      "Học kinh nghiệm làm plugin thương mại."
    ],
    pros: [
      "Tác giả Việt có kinh nghiệm làm plugin thương mại.",
      "Tập trung vào nhu cầu thực tế khi bán plugin."
    ],
    limits: [
      "Repo không có file LICENSE nên về pháp lý không được sao chép, sửa hay phân phối lại; ít sao, khoảng 8 tháng chưa cập nhật.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `levantoan/DevVN-WordPress-Skills` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "DevVN WordPress Skills dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo không có file LICENSE. Theo mặc định tác giả giữ toàn quyền: bạn có thể xem và fork trên GitHub theo điều khoản của GitHub, nhưng không được sao chép, sửa đổi hay phân phối lại nội dung khi chưa được tác giả cho phép."
      },
      {
        q: "VNEconomics đã kiểm thử DevVN WordPress Skills chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo levantoan/DevVN-WordPress-Skills và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use the DevVN security audit skill on my plugin folder [PATH] and list issues by severity with suggested fixes."
  },
  {
    slug: "alphagbm-stock-skills",
    title: "AlphaGBM Skills: Phân tích cổ phiếu và quyền chọn",
    categorySlug: "kinh-te-tai-chinh",
    categoryName: "Kinh tế số & Phân tích Tài chính",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Nâng cao",
    shortDesc: "Skill phân tích cổ phiếu, so sánh chiến lược quyền chọn, đọc tin tức, phân tích báo cáo nghiên cứu và rà soát quyết định đầu tư.",
    summary: "README có bản tiếng Trung và ghi rõ giới hạn dữ liệu, quyền truy cập, cách dùng.",
    tldrAnswer: "AlphaGBM Skills (AlphaGBM/skills) là repo mã nguồn mở trên GitHub với 3.384 sao (tính đến 09/12/2026), giấy phép MIT. Skill phân tích cổ phiếu, so sánh chiến lược quyền chọn, đọc tin tức, phân tích báo cáo nghiên cứu và rà soát quyết định đầu tư.",
    authorOrg: "AlphaGBM",
    sourceRepo: "AlphaGBM/skills",
    sourceUrl: "https://github.com/AlphaGBM/skills",
    githubStars: "3,384",
    githubStarsAsOf: "09/12/2026",
    license: "MIT",
    primaryTag: "3.4K Stars",
    tags: [
      "Stock Analysis",
      "Options",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Codex",
      "Cursor"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English / Tiếng Trung",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Chỉ dùng cho học tập; không coi kết quả là khuyến nghị đầu tư.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Minh họa quy trình phân tích cổ phiếu trong lớp tài chính.",
      "So sánh các chiến lược quyền chọn.",
      "Rà soát lý do của một quyết định đầu tư."
    ],
    pros: [
      "Ghi rõ giới hạn dữ liệu và cách dùng.",
      "Có dữ liệu mẫu để xem trước khi đăng ký."
    ],
    limits: [
      "Cài miễn phí nhưng cần tài khoản hoặc API key AlphaGBM, có gói trả phí; chủ yếu thị trường Mỹ.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `AlphaGBM/skills` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "AlphaGBM Skills dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử AlphaGBM Skills chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo AlphaGBM/skills và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use the investment review skill to stress-test this thesis on [TICKER]: list assumptions, the evidence for each, and what would prove it wrong. Educational only."
  },
  {
    slug: "cc-equity-research",
    title: "CC Equity Research: Biến Claude Code thành trợ lý nghiên cứu cổ phiếu",
    categorySlug: "kinh-te-tai-chinh",
    categoryName: "Kinh tế số & Phân tích Tài chính",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Nâng cao",
    shortDesc: "24 skill phân tích cổ phiếu, gồm 9 skill từ bộ financial-services mã nguồn mở của Anthropic và thư viện mở rộng của cộng đồng.",
    summary: "Repo tự đủ gồm thư viện skill, một MCP dữ liệu và phần cá nhân hóa theo README.",
    tldrAnswer: "CC Equity Research (prof-little-bear/cc-equity-research) là repo mã nguồn mở trên GitHub với 107 sao (tính đến 09/12/2026), giấy phép Apache-2.0. 24 skill phân tích cổ phiếu, gồm 9 skill từ bộ financial-services mã nguồn mở của Anthropic và thư viện mở rộng của cộng đồng.",
    authorOrg: "prof-little-bear",
    sourceRepo: "prof-little-bear/cc-equity-research",
    sourceUrl: "https://github.com/prof-little-bear/cc-equity-research",
    githubStars: "107",
    githubStarsAsOf: "09/12/2026",
    license: "Apache-2.0",
    primaryTag: "107 Stars",
    tags: [
      "Equity Research",
      "Financial Analysis",
      "Apache-2.0",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English / Tiếng Trung / Tiếng Nhật",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: true,
    adviceStudent: "Nếu đã cài bộ financial-services của Anthropic, chỉ lấy thêm phần mở rộng của cộng đồng.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Thực hành định giá doanh nghiệp trong môn Tài chính.",
      "Viết báo cáo phân tích cổ phiếu mẫu.",
      "So sánh doanh nghiệp cùng ngành."
    ],
    pros: [
      "Dựa một phần trên bộ skill chính thức của Anthropic.",
      "Giấy phép Apache-2.0."
    ],
    limits: [
      "Trùng một phần với anthropics/financial-services đã có trên sàn; khoảng 7 tháng chưa cập nhật.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `prof-little-bear/cc-equity-research` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "CC Equity Research dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép Apache-2.0, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử CC Equity Research chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo prof-little-bear/cc-equity-research và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use the equity research skills to build a comparable-company table for [COMPANY] and three peers, noting every data source and date."
  },
  {
    slug: "digital-oracle-macro",
    title: "Digital Oracle: Ước lượng xác suất cho câu hỏi vĩ mô",
    categorySlug: "kinh-te-tai-chinh",
    categoryName: "Kinh tế số & Phân tích Tài chính",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Trung bình",
    shortDesc: "Skill giúp agent trả lời câu hỏi vĩ mô (nhà đất, vàng, BTC, địa chính trị) bằng ước lượng xác suất dựa trên dữ liệu thị trường.",
    summary: "README đặt mục tiêu lọc nhiễu dự đoán cảm tính trên mạng xã hội bằng tín hiệu từ dữ liệu tài chính.",
    tldrAnswer: "Digital Oracle (komako-workshop/digital-oracle) là repo mã nguồn mở trên GitHub với 921 sao (tính đến 09/12/2026), giấy phép MIT. Skill giúp agent trả lời câu hỏi vĩ mô (nhà đất, vàng, BTC, địa chính trị) bằng ước lượng xác suất dựa trên dữ liệu thị trường.",
    authorOrg: "Komako Workshop",
    sourceRepo: "komako-workshop/digital-oracle",
    sourceUrl: "https://github.com/komako-workshop/digital-oracle",
    githubStars: "921",
    githubStarsAsOf: "09/12/2026",
    license: "MIT",
    primaryTag: "921 Stars",
    tags: [
      "Macro",
      "Probability",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Codex",
      "Cursor"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English / Tiếng Trung",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Coi kết quả là bài tập tư duy, không phải dự báo đáng tin cậy.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Thảo luận kịch bản vĩ mô trong lớp Kinh tế.",
      "Đối chiếu dự đoán trên mạng với tín hiệu thị trường.",
      "Minh họa tư duy xác suất khi ra quyết định."
    ],
    pros: [
      "Khuyến khích tư duy xác suất thay vì khẳng định.",
      "README song ngữ Anh và Trung."
    ],
    limits: [
      "Một số nguồn dữ liệu có thể cần API key; khoảng 4 tháng chưa cập nhật.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `komako-workshop/digital-oracle` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Digital Oracle dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Digital Oracle chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo komako-workshop/digital-oracle và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use Digital Oracle: what does market data imply about the probability that [MACRO EVENT] happens within 12 months? Show the signals and their limits."
  },
  {
    slug: "claude-trading-skills",
    title: "Claude Trading Skills: 68 skill giao dịch, DeFi và tài chính định lượng",
    categorySlug: "blockchain-web3",
    categoryName: "Blockchain, Cardano & Web3",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Nâng cao",
    shortDesc: "68 skill giao dịch, DeFi và tài chính định lượng, ưu tiên crypto và mở rộng được cho toàn bộ tài chính định lượng.",
    summary: "Bộ skill cộng đồng theo chuẩn Agent Skills, dùng được với Claude Code, Cursor, Codex, Gemini CLI theo README.",
    tldrAnswer: "Claude Trading Skills (agiprolabs/claude-trading-skills) là repo mã nguồn mở trên GitHub với 621 sao (tính đến 09/12/2026), giấy phép MIT. 68 skill giao dịch, DeFi và tài chính định lượng, ưu tiên crypto và mở rộng được cho toàn bộ tài chính định lượng.",
    authorOrg: "AgiPro Labs",
    sourceRepo: "agiprolabs/claude-trading-skills",
    sourceUrl: "https://github.com/agiprolabs/claude-trading-skills",
    githubStars: "621",
    githubStarsAsOf: "09/12/2026",
    license: "MIT",
    primaryTag: "621 Stars",
    tags: [
      "DeFi",
      "Quant Trading",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Codex",
      "Cursor",
      "Gemini CLI"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Chỉ thử trên dữ liệu lịch sử hoặc testnet; không giao tiền thật cho agent.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Học các khái niệm DeFi và giao dịch định lượng.",
      "Phân tích chiến lược giao dịch crypto trên dữ liệu lịch sử.",
      "Minh họa rủi ro giao dịch trong lớp Blockchain."
    ],
    pros: [
      "Số lượng skill lớn, chuyên sâu crypto.",
      "Hỗ trợ nhiều agent."
    ],
    limits: [
      "Nội dung giao dịch có rủi ro tài chính cao; nhiều skill cần API key sàn hoặc dịch vụ dữ liệu.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `agiprolabs/claude-trading-skills` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Claude Trading Skills dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Claude Trading Skills chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo agiprolabs/claude-trading-skills và số liệu GitHub ngày 09/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use the backtesting skill to test a simple moving-average strategy on historical [ASSET] data. Report drawdown and risks. No live trading."
  },
  // ============================================================================
  // 4. ĐỢT BỔ SUNG 10/12/2026: 37 SKILLS MỚI (SAO + GIẤY PHÉP LẤY TỪ GITHUB 10/12/2026,
  //    MÔ TẢ THEO README, CHƯA CÀI THỬ, CHƯA GHI LỆNH CÀI VÌ CHƯA KIỂM CHỨNG)
  // ============================================================================
  {
    slug: "ai-business-skills-vn",
    title: "AI Business Skills: 138 skill marketing song ngữ Việt – Anh",
    categorySlug: "marketing-seo-geo",
    categoryName: "Digital Marketing & SEO/GEO",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Cơ bản",
    shortDesc: "138 skill marketing song ngữ (69 cho thị trường Việt Nam, 69 cho thị trường quốc tế): kế hoạch marketing, quảng cáo, kịch bản video, lịch nội dung, Shopee, TikTok Shop, Lazada.",
    summary: "README ghi bộ skill \"làm cho Việt Nam trước\"; mỗi skill dạy AI một việc marketing từ đầu đến cuối và xuất ra tài liệu hoàn chỉnh.",
    tldrAnswer: "AI Business Skills (minhnv0807/ai-business-skills) là repo mã nguồn mở trên GitHub với 737 sao (tính đến 10/12/2026), giấy phép MIT. 138 skill marketing song ngữ (69 cho thị trường Việt Nam, 69 cho thị trường quốc tế): kế hoạch marketing, quảng cáo, kịch bản video, lịch nội dung, Shopee, TikTok Shop, Lazada.",
    authorOrg: "minhnv0807",
    sourceRepo: "minhnv0807/ai-business-skills",
    sourceUrl: "https://github.com/minhnv0807/ai-business-skills",
    githubStars: "737",
    githubStarsAsOf: "10/12/2026",
    license: "MIT",
    primaryTag: "737 Stars",
    tags: [
      "Vietnam Marketing",
      "Shopee/TikTok Shop",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "claude.ai",
      "Codex",
      "Cursor",
      "Antigravity",
      "Windsurf",
      "OpenCode",
      "GitHub Copilot"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "Tiếng Việt / English",
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Sinh viên marketing có thể dùng để luyện viết kế hoạch và so sánh với bài làm của mình.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Lập kế hoạch marketing có KPI, ngân sách, lịch tuần cho doanh nghiệp nhỏ.",
      "Viết nhiều biến thể quảng cáo Facebook theo mức độ nhận biết khách hàng.",
      "Vận hành gian hàng Shopee, TikTok Shop, Lazada."
    ],
    pros: [
      "Có bộ riêng cho thị trường Việt Nam, kể cả sàn TMĐT trong nước.",
      "Hỗ trợ rất nhiều agent, kể cả claude.ai và Antigravity."
    ],
    limits: [
      "Không dành cho việc viết code hay kỹ thuật theo chính README; số liệu benchmark trong skill cần đối chiếu với dữ liệu thật của bạn.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `minhnv0807/ai-business-skills` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "AI Business Skills dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử AI Business Skills chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo minhnv0807/ai-business-skills và số liệu GitHub ngày 10/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use the Vietnam marketing plan skill to write a one-month plan for [BUSINESS] in [CITY], with KPIs in three scenarios, a budget split and a weekly timeline."
  },
  {
    slug: "humanizer-tieng-viet-supergrads",
    title: "Humanizer Tiếng Việt (SuperGrads): Sửa văn AI cho giáo viên",
    categorySlug: "khoa-luan-giang-day",
    categoryName: "Khóa luận & Giảng dạy ĐH",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Cơ bản",
    shortDesc: "Sửa văn tiếng Việt do AI viết cho tự nhiên mà giữ nguyên nội dung: giáo án, bài văn mẫu, nhận xét học sinh, báo cáo, bài đăng mạng xã hội.",
    summary: "Bản 2.0 có 42 dấu hiệu văn AI tiếng Việt chia 6 nhóm, mỗi dấu hiệu có ví dụ trước và sau theo README.",
    tldrAnswer: "Humanizer Tiếng Việt (SuperGrads) (SuperGrads/claude-skill) là repo mã nguồn mở trên GitHub với 42 sao (tính đến 10/12/2026), giấy phép MIT. Sửa văn tiếng Việt do AI viết cho tự nhiên mà giữ nguyên nội dung: giáo án, bài văn mẫu, nhận xét học sinh, báo cáo, bài đăng mạng xã hội.",
    authorOrg: "SuperGrads",
    sourceRepo: "SuperGrads/claude-skill",
    sourceUrl: "https://github.com/SuperGrads/claude-skill",
    githubStars: "42",
    githubStarsAsOf: "10/12/2026",
    license: "MIT",
    primaryTag: "42 Stars",
    tags: [
      "Vietnamese Humanizer",
      "Teachers",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "claude.ai",
      "Antigravity"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "Tiếng Việt",
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Giáo viên nên đọc danh sách 42 dấu hiệu để tự nhận ra văn AI trong bài học sinh.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Giáo viên chuốt giáo án, nhận xét học sinh do AI soạn.",
      "Sửa bài văn mẫu cho bớt khuôn sáo.",
      "Chuốt bài đăng fanpage trường, khoa."
    ],
    pros: [
      "Nhắm đúng văn bản giáo dục tiếng Việt.",
      "Dùng được trên claude.ai và Antigravity."
    ],
    limits: [
      "Repo mới, ít sao (khoảng 40); trùng mục đích một phần với các skill viết tiếng Việt khác trên sàn.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `SuperGrads/claude-skill` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Humanizer Tiếng Việt (SuperGrads) dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Humanizer Tiếng Việt (SuperGrads) chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo SuperGrads/claude-skill và số liệu GitHub ngày 10/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Dùng skill humanizer-tieng-viet sửa đoạn nhận xét học sinh sau cho tự nhiên như giáo viên viết, giữ nguyên ý: [DÁN VĂN BẢN]"
  },
  {
    slug: "vietnamizer-finolabs",
    title: "Vietnamizer: Biên tập văn AI thành văn người, giữ giọng riêng",
    categorySlug: "career-productivity",
    categoryName: "Nghề nghiệp, Sáng tạo & Năng suất",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Cơ bản",
    shortDesc: "Biên tập bản nháp AI và bản dịch thô tiếng Việt, nhận diện lỗi theo pattern, giữ ngữ nghĩa; có thể học giọng của bạn hoặc thương hiệu.",
    summary: "Tác giả viết riêng cho tiếng Việt, không dịch từ skill tiếng Anh; mặc định giữ giọng bài và chỉ sửa chỗ có lỗi theo README.",
    tldrAnswer: "Vietnamizer (finolabs/vietnamizer) là repo mã nguồn mở trên GitHub với 17 sao (tính đến 10/12/2026), giấy phép MIT. Biên tập bản nháp AI và bản dịch thô tiếng Việt, nhận diện lỗi theo pattern, giữ ngữ nghĩa; có thể học giọng của bạn hoặc thương hiệu.",
    authorOrg: "Finolabs",
    sourceRepo: "finolabs/vietnamizer",
    sourceUrl: "https://github.com/finolabs/vietnamizer",
    githubStars: "17",
    githubStarsAsOf: "10/12/2026",
    license: "MIT",
    primaryTag: "17 Stars",
    tags: [
      "Vietnamese Editing",
      "Voice Profile",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Codex",
      "Antigravity"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "Tiếng Việt",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Càng cung cấp nhiều bài mẫu của bạn, hồ sơ giọng văn càng sát.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Chuốt bài viết thương hiệu theo giọng văn riêng.",
      "Sửa bản dịch thô sang tiếng Việt tự nhiên.",
      "Giữ giọng văn nhất quán cho nhiều người viết."
    ],
    pros: [
      "Có hồ sơ giọng văn để viết theo phong cách của bạn.",
      "Hỗ trợ Claude Code, Codex, Antigravity."
    ],
    limits: [
      "Repo mới, ít sao; README nhắc API key cho một số tính năng.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `finolabs/vietnamizer` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Vietnamizer dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Vietnamizer chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo finolabs/vietnamizer và số liệu GitHub ngày 10/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Dùng Vietnamizer biên tập bài sau, giữ giọng văn của tôi và chỉ sửa chỗ có lỗi; liệt kê các chỗ đã sửa: [DÁN BÀI VIẾT]"
  },
  {
    slug: "content-agent-kit-vn",
    title: "Content Agent Kit: Trợ lý làm nội dung bằng tiếng Việt",
    categorySlug: "marketing-seo-geo",
    categoryName: "Digital Marketing & SEO/GEO",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Cơ bản",
    shortDesc: "Nói với AI bằng tiếng Việt để tìm chủ đề hot, soi đối thủ, viết bài, dựng video 9:16, chạy quảng cáo Facebook và học marketing từ 8 thương hiệu.",
    summary: "README tiếng Việt ghi không cần biết lập trình hay dựng phim, phần lớn tính năng miễn phí.",
    tldrAnswer: "Content Agent Kit (XuHo-IT/Content-Agent-Kit) là repo mã nguồn mở trên GitHub với 11 sao (tính đến 10/12/2026), giấy phép MIT. Nói với AI bằng tiếng Việt để tìm chủ đề hot, soi đối thủ, viết bài, dựng video 9:16, chạy quảng cáo Facebook và học marketing từ 8 thương hiệu.",
    authorOrg: "XuHo-IT",
    sourceRepo: "XuHo-IT/Content-Agent-Kit",
    sourceUrl: "https://github.com/XuHo-IT/Content-Agent-Kit",
    githubStars: "11",
    githubStarsAsOf: "10/12/2026",
    license: "MIT",
    primaryTag: "11 Stars",
    tags: [
      "Vietnamese Content",
      "Short Video",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Antigravity"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "Tiếng Việt / English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Làm theo tài liệu \"Bắt đầu nhanh\" trước khi thử phần quảng cáo Facebook.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Làm video ngắn 9:16 cho fanpage, TikTok.",
      "Tìm chủ đề đang hot và phân tích đối thủ.",
      "Sinh viên học quy trình làm nội dung trọn gói."
    ],
    pros: [
      "Hướng dẫn tiếng Việt chi tiết, có bắt đầu nhanh.",
      "Quy trình trọn gói từ ý tưởng đến đăng bài."
    ],
    limits: [
      "Repo mới, ít sao (khoảng 10); README ghi \"phần lớn\" miễn phí nên một số tính năng có thể cần dịch vụ trả phí.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `XuHo-IT/Content-Agent-Kit` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Content Agent Kit dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Content Agent Kit chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo XuHo-IT/Content-Agent-Kit và số liệu GitHub ngày 10/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Tìm 5 chủ đề đang hot về [LĨNH VỰC] tuần này, chọn 1 chủ đề, viết kịch bản video 9:16 dài 45 giây và gửi tôi duyệt trước khi dựng."
  },
  {
    slug: "md2html",
    title: "md2html: Biến tài liệu Markdown thành trang web dễ đọc",
    categorySlug: "career-productivity",
    categoryName: "Nghề nghiệp, Sáng tạo & Năng suất",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Cơ bản",
    shortDesc: "Biến tài liệu Markdown dài (kế hoạch, spec, báo cáo, ghi chú) thành một trang HTML tự chứa có mục lục bên, sơ đồ Mermaid.",
    summary: "Skill di động cho Claude Code, Codex, Antigravity theo README, giải quyết việc tài liệu AI viết quá dài khó đọc trong terminal.",
    tldrAnswer: "md2html (haidang1810/md2html) là repo mã nguồn mở trên GitHub với 423 sao (tính đến 10/12/2026), giấy phép MIT. Biến tài liệu Markdown dài (kế hoạch, spec, báo cáo, ghi chú) thành một trang HTML tự chứa có mục lục bên, sơ đồ Mermaid.",
    authorOrg: "haidang1810",
    sourceRepo: "haidang1810/md2html",
    sourceUrl: "https://github.com/haidang1810/md2html",
    githubStars: "423",
    githubStarsAsOf: "10/12/2026",
    license: "MIT",
    primaryTag: "423 Stars",
    tags: [
      "Markdown to HTML",
      "Docs",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Codex",
      "Cursor",
      "Antigravity"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Dùng cho tài liệu dài trên 1.000 chữ, nơi mục lục bên giúp ích nhiều nhất.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Biến báo cáo AI viết thành trang web để gửi đồng nghiệp.",
      "Trình bày đề cương, kế hoạch dự án đẹp hơn.",
      "Chia sẻ ghi chú bài giảng dạng trang web."
    ],
    pros: [
      "Đầu ra là một file HTML, không cần máy chủ.",
      "Hỗ trợ Antigravity."
    ],
    limits: [
      "Khoảng 7 tháng chưa cập nhật.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `haidang1810/md2html` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "md2html dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử md2html chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo haidang1810/md2html và số liệu GitHub ngày 10/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use md2html to turn ./plan.md into a single readable HTML page with a sidebar table of contents."
  },
  {
    slug: "paperjury",
    title: "PaperJury: Tự phản biện bài báo trước khi nộp",
    categorySlug: "nckh-luan-an",
    categoryName: "NCKH & Luận án Tiến sĩ (Q1)",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Nâng cao",
    shortDesc: "Skill phản biện bài báo trước khi nộp theo vòng: đánh giá, phán quyết, sửa, kiểm tra lại; sửa trực tiếp bản thảo LaTeX hoặc Markdown.",
    summary: "Có bài báo trên arXiv mô tả phương pháp; README nhấn mạnh công cụ không thay phản biện thật và không được dùng để bịa kết quả.",
    tldrAnswer: "PaperJury (Spark-To-Paper-Skills/paperjury) là repo mã nguồn mở trên GitHub với 1.245 sao (tính đến 10/12/2026), giấy phép MIT. Skill phản biện bài báo trước khi nộp theo vòng: đánh giá, phán quyết, sửa, kiểm tra lại; sửa trực tiếp bản thảo LaTeX hoặc Markdown.",
    authorOrg: "Spark-To-Paper",
    sourceRepo: "Spark-To-Paper-Skills/paperjury",
    sourceUrl: "https://github.com/Spark-To-Paper-Skills/paperjury",
    githubStars: "1,245",
    githubStarsAsOf: "10/12/2026",
    license: "MIT",
    primaryTag: "1.2K Stars",
    tags: [
      "Pre-submission Review",
      "LaTeX",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Codex"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "Tiếng Trung / English",
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: true,
    adviceStudent: "Xem bản mẫu trong repo trước khi chạy trên bài của mình, và tự quyết các thay đổi về nội dung khoa học.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Nghiên cứu sinh tự rà bản thảo trước khi gửi tạp chí.",
      "Giảng viên hướng dẫn chỉ ra điểm yếu của bài trước khi nộp.",
      "Kiểm tra lại sau khi sửa theo góp ý."
    ],
    pros: [
      "Có mẫu bản thảo trước và sau kèm báo cáo đã kiểm tra thủ công.",
      "Phương pháp được công bố trên arXiv."
    ],
    limits: [
      "README chính bằng tiếng Trung (có bản tiếng Anh); làm việc tốt nhất với bản thảo LaTeX.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `Spark-To-Paper-Skills/paperjury` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "PaperJury dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử PaperJury chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo Spark-To-Paper-Skills/paperjury và số liệu GitHub ngày 10/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Run PaperJury in review mode on ./manuscript.tex: list major and minor issues with evidence, then propose bounded revisions for my approval."
  },
  {
    slug: "academic-humanizer",
    title: "Academic Humanizer: Bỏ giọng AI trong bài báo và đề xuất tài trợ",
    categorySlug: "nckh-luan-an",
    categoryName: "NCKH & Luận án Tiến sĩ (Q1)",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Trung bình",
    shortDesc: "Loại bỏ dấu hiệu văn AI trong bài báo và đề xuất tài trợ (NSF/NIH) mà vẫn giữ giọng học thuật.",
    summary: "Nhóm tác giả là người viết nhiều bài báo và đề xuất tài trợ; README mô tả vấn đề bản nháp AI dài dòng, chung chung.",
    tldrAnswer: "Academic Humanizer (AIScientists-Dev/academic-humanizer) là repo mã nguồn mở trên GitHub với 7.404 sao (tính đến 10/12/2026), giấy phép MIT (LICENSE file; GitHub shows NOASSERTION). Loại bỏ dấu hiệu văn AI trong bài báo và đề xuất tài trợ (NSF/NIH) mà vẫn giữ giọng học thuật.",
    authorOrg: "AIScientists-Dev",
    sourceRepo: "AIScientists-Dev/academic-humanizer",
    sourceUrl: "https://github.com/AIScientists-Dev/academic-humanizer",
    githubStars: "7,404",
    githubStarsAsOf: "10/12/2026",
    license: "MIT (LICENSE file; GitHub shows NOASSERTION)",
    primaryTag: "7.4K Stars",
    tags: [
      "Academic Writing",
      "Grant Proposals",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Codex"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: true,
    adviceStudent: "Tuân thủ quy định khai báo dùng AI của tạp chí và quỹ tài trợ.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Chuốt bản thảo bài báo tiếng Anh viết với AI hỗ trợ.",
      "Sửa đề xuất tài trợ cho súc tích, cụ thể hơn.",
      "Dạy nghiên cứu sinh nhận ra văn mẫu AI."
    ],
    pros: [
      "Giữ giọng học thuật thay vì viết lại kiểu đại chúng.",
      "Nhắm cả đề xuất tài trợ, không chỉ bài báo."
    ],
    limits: [
      "Khoảng 5 tháng chưa cập nhật; tối ưu cho tiếng Anh học thuật.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `AIScientists-Dev/academic-humanizer` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Academic Humanizer dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT (LICENSE file; GitHub shows NOASSERTION), cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Academic Humanizer chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo AIScientists-Dev/academic-humanizer và số liệu GitHub ngày 10/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use academic-humanizer on this introduction: remove AI tells, keep the scholarly voice, and do not change any claim or citation: [PASTE TEXT]"
  },
  {
    slug: "codex-claude-academic-skills",
    title: "Academic Skills (zLanqing): Viết bài, tài liệu Office và tính toán khoa học",
    categorySlug: "nckh-luan-an",
    categoryName: "NCKH & Luận án Tiến sĩ (Q1)",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Nâng cao",
    shortDesc: "Ba bộ skill học thuật bổ trợ nhau: viết bài báo, tạo tài liệu Office học thuật và tính toán khoa học, dùng được trên Claude Code và Codex.",
    summary: "Thiết kế cho nhà nghiên cứu Trung Quốc theo README; ba skill có thể phối hợp trong cùng một nhiệm vụ.",
    tldrAnswer: "Academic Skills (zLanqing) (zLanqing/codex-claude-academic-skills) là repo mã nguồn mở trên GitHub với 6.617 sao (tính đến 10/12/2026), giấy phép MIT. Ba bộ skill học thuật bổ trợ nhau: viết bài báo, tạo tài liệu Office học thuật và tính toán khoa học, dùng được trên Claude Code và Codex.",
    authorOrg: "zLanqing",
    sourceRepo: "zLanqing/codex-claude-academic-skills",
    sourceUrl: "https://github.com/zLanqing/codex-claude-academic-skills",
    githubStars: "6,617",
    githubStarsAsOf: "10/12/2026",
    license: "MIT",
    primaryTag: "6.6K Stars",
    tags: [
      "Academic Writing",
      "Office Docs",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Codex"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "Tiếng Trung",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: true,
    adviceStudent: "Người đọc được tiếng Trung hoặc dùng dịch máy để tham khảo cách tổ chức skill học thuật.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Viết và chỉnh bài báo khoa học.",
      "Tạo file Word, PowerPoint học thuật.",
      "Chạy tính toán khoa học kèm báo cáo."
    ],
    pros: [
      "Ba skill phối hợp từ viết đến tính toán.",
      "Có tài liệu tham khảo kèm theo."
    ],
    limits: [
      "README và nhiều quy chuẩn bằng tiếng Trung, theo thông lệ học thuật Trung Quốc; khoảng 7 tháng chưa cập nhật.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `zLanqing/codex-claude-academic-skills` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Academic Skills (zLanqing) dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Academic Skills (zLanqing) chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo zLanqing/codex-claude-academic-skills và số liệu GitHub ngày 10/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use the research-writing skill to restructure this methods section for clarity and reproducibility: [PASTE TEXT]"
  },
  {
    slug: "deep-research-skills-weizhena",
    title: "Deep Research Skills: Nghiên cứu sâu có người duyệt từng bước",
    categorySlug: "nckh-luan-an",
    categoryName: "NCKH & Luận án Tiến sĩ (Q1)",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Trung bình",
    shortDesc: "Quy trình nghiên cứu hai giai đoạn: lập dàn ý (mở rộng được) rồi điều tra sâu, có người duyệt ở từng bước.",
    summary: "Lấy cảm hứng từ bài báo RhinoInsight trên arXiv; hỗ trợ Claude Code, OpenCode, Codex theo README.",
    tldrAnswer: "Deep Research Skills (Weizhena/Deep-Research-skills) là repo mã nguồn mở trên GitHub với 2.689 sao (tính đến 10/12/2026), giấy phép MIT. Quy trình nghiên cứu hai giai đoạn: lập dàn ý (mở rộng được) rồi điều tra sâu, có người duyệt ở từng bước.",
    authorOrg: "Weizhena",
    sourceRepo: "Weizhena/Deep-Research-skills",
    sourceUrl: "https://github.com/Weizhena/Deep-Research-skills",
    githubStars: "2,689",
    githubStarsAsOf: "10/12/2026",
    license: "MIT",
    primaryTag: "2.7K Stars",
    tags: [
      "Deep Research",
      "Human-in-the-loop",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Codex",
      "Cursor",
      "OpenCode"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English / Tiếng Trung",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: true,
    adviceStudent: "Sửa kỹ dàn ý ở giai đoạn 1, vì nó quyết định chất lượng cả báo cáo.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Tổng quan nhanh một chủ đề nghiên cứu mới.",
      "Chuẩn bị tư liệu cho bài giảng, báo cáo chuyên đề.",
      "So sánh có hệ thống nhiều đối tượng (công ty, công nghệ)."
    ],
    pros: [
      "Người dùng kiểm soát dàn ý trước khi agent đi sâu.",
      "README song ngữ Anh – Trung."
    ],
    limits: [
      "Khoảng 4 tháng chưa cập nhật; chất lượng phụ thuộc vào công cụ tìm kiếm web của agent.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `Weizhena/Deep-Research-skills` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Deep Research Skills dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Deep Research Skills chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo Weizhena/Deep-Research-skills và số liệu GitHub ngày 10/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use the deep research skill on [TOPIC]: draft the outline first and wait for my edits before investigating."
  },
  {
    slug: "qinyan-academic-skills",
    title: "Qinyan Academic Skills: 187 skill nghiên cứu, viết bài kiểu Nature",
    categorySlug: "nckh-luan-an",
    categoryName: "NCKH & Luận án Tiến sĩ (Q1)",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Nâng cao",
    shortDesc: "187 skill nghiên cứu học thuật qua 18 lĩnh vực, nổi bật là bộ viết bài kiểu Nature: viết, chuốt bản thảo, phản biện, hình xuất bản, thống kê.",
    summary: "README đa ngôn ngữ, cho phép cài toàn bộ hoặc chỉ một skill, một nhóm theo nhu cầu.",
    tldrAnswer: "Qinyan Academic Skills (LeonChaoX/qinyan-academic-skills) là repo mã nguồn mở trên GitHub với 1.098 sao (tính đến 10/12/2026), giấy phép MIT. 187 skill nghiên cứu học thuật qua 18 lĩnh vực, nổi bật là bộ viết bài kiểu Nature: viết, chuốt bản thảo, phản biện, hình xuất bản, thống kê.",
    authorOrg: "LeonChaoX",
    sourceRepo: "LeonChaoX/qinyan-academic-skills",
    sourceUrl: "https://github.com/LeonChaoX/qinyan-academic-skills",
    githubStars: "1,098",
    githubStarsAsOf: "10/12/2026",
    license: "MIT",
    primaryTag: "1.1K Stars",
    tags: [
      "Scientific Writing",
      "Peer Review",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Codex",
      "Cursor",
      "Gemini CLI",
      "OpenCode"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English / Tiếng Trung / Tiếng Nhật / Tiếng Hàn",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: true,
    adviceStudent: "Người làm Kinh tế nên chọn nhóm viết bài và thống kê, bỏ qua nhóm chuyên ngành tự nhiên.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Chuốt bản thảo theo phong cách tạp chí lớn.",
      "Chuẩn bị hình và bảng đạt chuẩn xuất bản.",
      "Mô phỏng phản biện trước khi nộp."
    ],
    pros: [
      "Số lượng lớn, chia theo lĩnh vực rõ ràng.",
      "Cài chọn lọc được."
    ],
    limits: [
      "Khoảng 5 tháng chưa cập nhật; nhiều skill thiên về khoa học tự nhiên.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `LeonChaoX/qinyan-academic-skills` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Qinyan Academic Skills dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Qinyan Academic Skills chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo LeonChaoX/qinyan-academic-skills và số liệu GitHub ngày 10/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use the Nature-style polishing skill on this abstract and explain each change: [PASTE ABSTRACT]"
  },
  {
    slug: "scientific-writing-skills-stanford",
    title: "Scientific Writing Skills: 6 skill viết khoa học từ khóa học Stanford",
    categorySlug: "nckh-luan-an",
    categoryName: "NCKH & Luận án Tiến sĩ (Q1)",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Trung bình",
    shortDesc: "6 skill viết khoa học: biên tập văn, cấu trúc IMRaD, quy trình viết, phản biện và đạo đức xuất bản, đề xuất tài trợ, truyền thông cho công chúng.",
    summary: "Chắt lọc từ 8 phần của khóa Writing in the Sciences (Stanford, Kristin Sainani) theo README.",
    tldrAnswer: "Scientific Writing Skills (dvdsosa/scientific-writing-skills) là repo mã nguồn mở trên GitHub với 53 sao (tính đến 10/12/2026), giấy phép MIT. 6 skill viết khoa học: biên tập văn, cấu trúc IMRaD, quy trình viết, phản biện và đạo đức xuất bản, đề xuất tài trợ, truyền thông cho công chúng.",
    authorOrg: "dvdsosa",
    sourceRepo: "dvdsosa/scientific-writing-skills",
    sourceUrl: "https://github.com/dvdsosa/scientific-writing-skills",
    githubStars: "53",
    githubStarsAsOf: "10/12/2026",
    license: "MIT",
    primaryTag: "53 Stars",
    tags: [
      "Scientific Writing",
      "IMRaD",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Codex",
      "Cursor",
      "Gemini CLI"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: true,
    adviceStudent: "Hợp làm tài liệu bổ trợ cho môn Phương pháp nghiên cứu.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Biên tập phần thảo luận, kết luận cho súc tích.",
      "Sắp xếp bản thảo theo cấu trúc IMRaD.",
      "Viết bản tóm tắt cho công chúng."
    ],
    pros: [
      "Dựa trên khóa học viết khoa học uy tín.",
      "Có ví dụ trước và sau trong repo."
    ],
    limits: [
      "Ít sao (khoảng 50); tác giả repo không phải đơn vị tổ chức khóa học.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `dvdsosa/scientific-writing-skills` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Scientific Writing Skills dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Scientific Writing Skills chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo dvdsosa/scientific-writing-skills và số liệu GitHub ngày 10/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use sciwrite-prose on this paragraph: cut clutter, use active voice where appropriate, and keep all claims: [PASTE TEXT]"
  },
  {
    slug: "translate-book",
    title: "Translate Book: Dịch trọn cuốn sách bằng subagent song song",
    categorySlug: "khoa-luan-giang-day",
    categoryName: "Khóa luận & Giảng dạy ĐH",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Trung bình",
    shortDesc: "Dịch trọn cuốn sách (PDF, DOCX, EPUB) sang ngôn ngữ bất kỳ bằng nhiều subagent chạy song song.",
    summary: "Viết lại từ dự án claude_translater theo README, hỗ trợ nhiều agent theo chuẩn Agent Skills.",
    tldrAnswer: "Translate Book (deusyu/translate-book) là repo mã nguồn mở trên GitHub với 2.550 sao (tính đến 10/12/2026), giấy phép MIT. Dịch trọn cuốn sách (PDF, DOCX, EPUB) sang ngôn ngữ bất kỳ bằng nhiều subagent chạy song song.",
    authorOrg: "deusyu",
    sourceRepo: "deusyu/translate-book",
    sourceUrl: "https://github.com/deusyu/translate-book",
    githubStars: "2,550",
    githubStarsAsOf: "10/12/2026",
    license: "MIT",
    primaryTag: "2.5K Stars",
    tags: [
      "Book Translation",
      "PDF/DOCX/EPUB",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Codex",
      "Cursor",
      "Gemini CLI",
      "Antigravity",
      "OpenCode",
      "GitHub Copilot"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Dịch thử một chương và kiểm tra thuật ngữ trước khi dịch cả cuốn.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Dịch tài liệu tham khảo tiếng Anh sang tiếng Việt để học.",
      "Dịch giáo trình mình biên soạn sang tiếng Anh.",
      "Tạo bản dịch nháp để biên tập lại."
    ],
    pros: [
      "Chạy song song nên nhanh với sách dài.",
      "Hỗ trợ nhiều định dạng."
    ],
    limits: [
      "Chỉ dịch tài liệu bạn có quyền; bản dịch máy vẫn cần người biên tập.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `deusyu/translate-book` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Translate Book dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Translate Book chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo deusyu/translate-book và số liệu GitHub ngày 10/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Translate chapter 1 of ./my-notes.epub into Vietnamese with translate-book, keeping a glossary of key terms for review."
  },
  {
    slug: "latex-document-skill",
    title: "LaTeX Document Skill: Mô tả bằng lời, nhận file PDF LaTeX",
    categorySlug: "nckh-luan-an",
    categoryName: "NCKH & Luận án Tiến sĩ (Q1)",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Trung bình",
    shortDesc: "Mô tả tài liệu bằng lời, skill tạo file PDF biên dịch từ LaTeX; có 27 mẫu, 27 script, 26 tài liệu hướng dẫn và OCR.",
    summary: "README ví dụ biến tài liệu toán viết tay thành bài giảng có công thức, hoặc giáo trình dài thành bản tóm tắt 2 trang.",
    tldrAnswer: "LaTeX Document Skill (ndpvt-web/latex-document-skill) là repo mã nguồn mở trên GitHub với 867 sao (tính đến 10/12/2026), giấy phép MIT (stated in README; no LICENSE file). Mô tả tài liệu bằng lời, skill tạo file PDF biên dịch từ LaTeX; có 27 mẫu, 27 script, 26 tài liệu hướng dẫn và OCR.",
    authorOrg: "ndpvt-web",
    sourceRepo: "ndpvt-web/latex-document-skill",
    sourceUrl: "https://github.com/ndpvt-web/latex-document-skill",
    githubStars: "867",
    githubStarsAsOf: "10/12/2026",
    license: "MIT (stated in README; no LICENSE file)",
    primaryTag: "867 Stars",
    tags: [
      "LaTeX",
      "PDF",
      "MIT (README)",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: true,
    adviceStudent: "Giảng viên các môn định lượng sẽ thấy hữu ích nhất.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Soạn bài giảng có công thức toán, kinh tế lượng.",
      "Làm bản tóm tắt (cheat sheet) cho sinh viên ôn thi.",
      "Chuyển ghi chép viết tay thành tài liệu LaTeX."
    ],
    pros: [
      "Không cần biết lệnh LaTeX.",
      "Nhiều mẫu và có bộ test."
    ],
    limits: [
      "README ghi MIT nhưng repo không có file LICENSE (GitHub không nhận diện giấy phép); cần cài LaTeX trên máy.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `ndpvt-web/latex-document-skill` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "LaTeX Document Skill dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT (stated in README; no LICENSE file), cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử LaTeX Document Skill chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo ndpvt-web/latex-document-skill và số liệu GitHub ngày 10/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use the LaTeX skill to make a two-page cheat sheet of the key formulas in ./econometrics-notes.pdf, with sections and numbered equations."
  },
  {
    slug: "instagram-agent-skill",
    title: "Instagram Agent Skill: 13 skill vận hành tài khoản Instagram",
    categorySlug: "marketing-seo-geo",
    categoryName: "Digital Marketing & SEO/GEO",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Cơ bản",
    shortDesc: "13 skill vận hành Instagram: viết Reels theo 26 công thức hook có chấm điểm, tìm Reels hiệu quả trong ngách, viết caption và lên kế hoạch.",
    summary: "README ghi miễn phí, không cần đăng ký, không cần API key hay kết nối gì.",
    tldrAnswer: "Instagram Agent Skill (Jakeschincariol/instagram-agent-skill) là repo mã nguồn mở trên GitHub với 12.829 sao (tính đến 10/12/2026), giấy phép MIT. 13 skill vận hành Instagram: viết Reels theo 26 công thức hook có chấm điểm, tìm Reels hiệu quả trong ngách, viết caption và lên kế hoạch.",
    authorOrg: "Jake Schincariol",
    sourceRepo: "Jakeschincariol/instagram-agent-skill",
    sourceUrl: "https://github.com/Jakeschincariol/instagram-agent-skill",
    githubStars: "12,829",
    githubStarsAsOf: "10/12/2026",
    license: "MIT",
    primaryTag: "12.8K Stars",
    tags: [
      "Instagram",
      "Reels",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Dùng phần chấm điểm hook để luyện viết mở đầu video.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Viết kịch bản Reels có móc mở đầu mạnh.",
      "Tìm nội dung đang hiệu quả trong ngách để học hỏi.",
      "Sinh viên thực hành vận hành tài khoản thương hiệu."
    ],
    pros: [
      "Không cần API key.",
      "Có chấm điểm hook trước khi quay."
    ],
    limits: [
      "Ví dụ hướng tới thị trường nói tiếng Anh; chỉ ghi hỗ trợ Claude Code.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `Jakeschincariol/instagram-agent-skill` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Instagram Agent Skill dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Instagram Agent Skill chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo Jakeschincariol/instagram-agent-skill và số liệu GitHub ngày 10/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use the Reels skill to write three 30-second scripts about [TOPIC], score each hook, and recommend the strongest."
  },
  {
    slug: "youtube-agent-skill",
    title: "YouTube Agent Skill: 11 skill vận hành kênh YouTube",
    categorySlug: "marketing-seo-geo",
    categoryName: "Digital Marketing & SEO/GEO",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Cơ bản",
    shortDesc: "11 skill vận hành kênh YouTube: viết kịch bản theo 21 công thức hook có chấm điểm, rà tiêu đề và thumbnail như một cặp, đọc file giữ chân người xem.",
    summary: "Cùng tác giả Instagram Agent Skill; README ghi miễn phí, không cần API key.",
    tldrAnswer: "YouTube Agent Skill (Jakeschincariol/youtube-agent-skill) là repo mã nguồn mở trên GitHub với 9.415 sao (tính đến 10/12/2026), giấy phép MIT. 11 skill vận hành kênh YouTube: viết kịch bản theo 21 công thức hook có chấm điểm, rà tiêu đề và thumbnail như một cặp, đọc file giữ chân người xem.",
    authorOrg: "Jake Schincariol",
    sourceRepo: "Jakeschincariol/youtube-agent-skill",
    sourceUrl: "https://github.com/Jakeschincariol/youtube-agent-skill",
    githubStars: "9,415",
    githubStarsAsOf: "10/12/2026",
    license: "MIT",
    primaryTag: "9.4K Stars",
    tags: [
      "YouTube",
      "Scripts",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Giảng viên làm kênh dạy học có thể thử phần phân tích retention trước.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Viết kịch bản video bài giảng có mở đầu hấp dẫn.",
      "Rà tiêu đề và thumbnail trước khi đăng.",
      "Phân tích file retention xuất từ YouTube Studio."
    ],
    pros: [
      "Không cần API key.",
      "Xử lý tiêu đề và thumbnail cùng lúc."
    ],
    limits: [
      "Trùng một phần với Claude YouTube đã có trên sàn; chỉ ghi hỗ trợ Claude Code.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `Jakeschincariol/youtube-agent-skill` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "YouTube Agent Skill dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử YouTube Agent Skill chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo Jakeschincariol/youtube-agent-skill và số liệu GitHub ngày 10/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use the YouTube script skill to write a 6-minute script on [TOPIC] with a scored hook, then lint three title and thumbnail pairs."
  },
  {
    slug: "founder-skill",
    title: "Founder Skill: 11 skill thử ý tưởng kinh doanh trước khi ra mắt",
    categorySlug: "career-productivity",
    categoryName: "Nghề nghiệp, Sáng tạo & Năng suất",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Trung bình",
    shortDesc: "11 skill kiểm tra ý tưởng kinh doanh trước khi ra mắt: hội đồng cố vấn, marketing, CFO, khách hàng, định giá, đối thủ, thương hiệu.",
    summary: "README ghi miễn phí, không cần đăng ký hay API key.",
    tldrAnswer: "Founder Skill (Jakeschincariol/founder-skill) là repo mã nguồn mở trên GitHub với 6.344 sao (tính đến 10/12/2026), giấy phép MIT. 11 skill kiểm tra ý tưởng kinh doanh trước khi ra mắt: hội đồng cố vấn, marketing, CFO, khách hàng, định giá, đối thủ, thương hiệu.",
    authorOrg: "Jake Schincariol",
    sourceRepo: "Jakeschincariol/founder-skill",
    sourceUrl: "https://github.com/Jakeschincariol/founder-skill",
    githubStars: "6,344",
    githubStarsAsOf: "10/12/2026",
    license: "MIT",
    primaryTag: "6.3K Stars",
    tags: [
      "Startup Validation",
      "Pricing",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Dùng như buổi phản biện trước khi trình bày ý tưởng với giảng viên.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Sinh viên khởi nghiệp phản biện ý tưởng trước khi thi.",
      "Thử các mức giá và cấu trúc ưu đãi.",
      "Phân tích đối thủ cho kế hoạch kinh doanh."
    ],
    pros: [
      "Bao phủ nhiều góc nhìn của nhà sáng lập.",
      "Không cần dịch vụ ngoài."
    ],
    limits: [
      "Các \"cố vấn\" mô phỏng theo người nổi tiếng chỉ là góc nhìn tham khảo, không phải lời khuyên thật của họ.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `Jakeschincariol/founder-skill` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Founder Skill dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Founder Skill chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo Jakeschincariol/founder-skill và số liệu GitHub ngày 10/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use founder-board to critique this business idea, then founder-pricing to propose three price points with reasoning: [IDEA]"
  },
  {
    slug: "email-marketing-bible",
    title: "Email Marketing Bible: Skill email marketing của nhà sáng lập SmartrMail",
    categorySlug: "marketing-seo-geo",
    categoryName: "Digital Marketing & SEO/GEO",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Trung bình",
    shortDesc: "Agent lên kế hoạch, viết, thiết kế, audit và gửi email; không gửi cho quá một người cho tới khi bạn gõ xác nhận.",
    summary: "Tác giả George Hartley sáng lập SmartrMail; README ghi miễn phí, không phụ thuộc nền tảng email.",
    tldrAnswer: "Email Marketing Bible (CosmoBlk/email-marketing-bible) là repo mã nguồn mở trên GitHub với 394 sao (tính đến 10/12/2026), giấy phép MIT. Agent lên kế hoạch, viết, thiết kế, audit và gửi email; không gửi cho quá một người cho tới khi bạn gõ xác nhận.",
    authorOrg: "George Hartley",
    sourceRepo: "CosmoBlk/email-marketing-bible",
    sourceUrl: "https://github.com/CosmoBlk/email-marketing-bible",
    githubStars: "394",
    githubStarsAsOf: "10/12/2026",
    license: "MIT",
    primaryTag: "394 Stars",
    tags: [
      "Email Marketing",
      "Newsletter",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Codex",
      "Cursor",
      "Gemini CLI"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Luôn gửi thử cho chính mình trước khi gửi danh sách thật.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Viết chuỗi email chào mừng, nuôi dưỡng khách hàng.",
      "Audit chiến dịch email hiện có.",
      "Dạy môn Email Marketing bằng ví dụ thực tế."
    ],
    pros: [
      "Có bước xác nhận trước khi gửi hàng loạt.",
      "Dùng được trên claude.ai, Claude Code, Codex, Cursor."
    ],
    limits: [
      "README có công khai quan hệ với dịch vụ email của tác giả và nhắc gói trả phí của nền tảng.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `CosmoBlk/email-marketing-bible` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Email Marketing Bible dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Email Marketing Bible chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo CosmoBlk/email-marketing-bible và số liệu GitHub ngày 10/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use the email marketing skill to plan a 5-email welcome sequence for [BUSINESS]. Draft only; do not send anything."
  },
  {
    slug: "ai-sales-team-claude",
    title: "AI Sales Team: Đội bán hàng AI trong Claude Code",
    categorySlug: "marketing-seo-geo",
    categoryName: "Digital Marketing & SEO/GEO",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Trung bình",
    shortDesc: "Nghiên cứu công ty, đánh giá khách hàng tiềm năng theo BANT và MEDDIC, lập bản đồ người ra quyết định, viết email tiếp cận, chuẩn bị cuộc họp, xuất báo cáo PDF.",
    summary: "Chạy nhiều agent song song từ dòng lệnh theo README; cùng tác giả AI Marketing Suite.",
    tldrAnswer: "AI Sales Team (zubair-trabzada/ai-sales-team-claude) là repo mã nguồn mở trên GitHub với 1.635 sao (tính đến 10/12/2026), giấy phép MIT. Nghiên cứu công ty, đánh giá khách hàng tiềm năng theo BANT và MEDDIC, lập bản đồ người ra quyết định, viết email tiếp cận, chuẩn bị cuộc họp, xuất báo cáo PDF.",
    authorOrg: "Zubair Trabzada",
    sourceRepo: "zubair-trabzada/ai-sales-team-claude",
    sourceUrl: "https://github.com/zubair-trabzada/ai-sales-team-claude",
    githubStars: "1,635",
    githubStarsAsOf: "10/12/2026",
    license: "MIT",
    primaryTag: "1.6K Stars",
    tags: [
      "B2B Sales",
      "Lead Qualification",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Kiểm chứng lại thông tin công ty trước khi gửi email cho khách thật.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Nghiên cứu doanh nghiệp trước buổi gặp khách hàng B2B.",
      "Viết email tiếp cận cá nhân hóa.",
      "Dạy sinh viên khung BANT, MEDDIC."
    ],
    pros: [
      "Dùng khung bán hàng phổ biến.",
      "Báo cáo PDF gọn gàng."
    ],
    limits: [
      "Khoảng 8 tháng chưa cập nhật; chỉ ghi hỗ trợ Claude Code.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `zubair-trabzada/ai-sales-team-claude` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "AI Sales Team dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử AI Sales Team chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo zubair-trabzada/ai-sales-team-claude và số liệu GitHub ngày 10/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "/sales prospect [COMPANY URL] - research the company, qualify it with BANT, and draft one outreach email for my review."
  },
  {
    slug: "wondelai-book-frameworks",
    title: "Wondel.ai Skills: Khung tư duy kinh doanh, marketing, UX từ sách bán chạy",
    categorySlug: "career-productivity",
    categoryName: "Nghề nghiệp, Sáng tạo & Năng suất",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Trung bình",
    shortDesc: "Bộ skill gồm 52 khung chuyên môn từ sách bán chạy về kinh doanh, marketing, UX và lập trình, kèm các lộ trình có hướng dẫn.",
    summary: "Đóng gói cả dạng Agent Plugins; cài qua plugin marketplace của Claude Code theo README.",
    tldrAnswer: "Wondel.ai Skills (wondelai/skills) là repo mã nguồn mở trên GitHub với 3.253 sao (tính đến 10/12/2026), giấy phép MIT. Bộ skill gồm 52 khung chuyên môn từ sách bán chạy về kinh doanh, marketing, UX và lập trình, kèm các lộ trình có hướng dẫn.",
    authorOrg: "Wondel.ai",
    sourceRepo: "wondelai/skills",
    sourceUrl: "https://github.com/wondelai/skills",
    githubStars: "3,253",
    githubStarsAsOf: "10/12/2026",
    license: "MIT",
    primaryTag: "3.3K Stars",
    tags: [
      "Business Frameworks",
      "Books",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Codex",
      "Cursor"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Giảng viên có thể dùng để sinh viên thực hành áp dụng khung lý thuyết.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Áp dụng khung trong sách vào bài tập tình huống.",
      "Rà kế hoạch marketing theo khung kinh điển.",
      "Học nhanh ý chính của sách quản trị."
    ],
    pros: [
      "Nhiều khung kinh điển trong một chỗ.",
      "Có lộ trình học có hướng dẫn."
    ],
    limits: [
      "Skill tóm lược ý tưởng từ sách của tác giả khác; nên đọc sách gốc để hiểu đầy đủ.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `wondelai/skills` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Wondel.ai Skills dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Wondel.ai Skills chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo wondelai/skills và số liệu GitHub ngày 10/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use the relevant framework skill to review this marketing plan and list gaps the framework reveals: [PASTE PLAN]"
  },
  {
    slug: "makerskills",
    title: "Maker Skills: Skill cho người tự vận hành kinh doanh",
    categorySlug: "career-productivity",
    categoryName: "Nghề nghiệp, Sáng tạo & Năng suất",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Trung bình",
    shortDesc: "Skill cho nhà sáng lập và người tự vận hành: ra quyết định, nghiên cứu, bộ não thứ hai, luân chuyển nội dung, mô hình kịch bản, nhịp tài chính.",
    summary: "Của Corey Haines, tác giả Marketing Skills đã có trên sàn.",
    tldrAnswer: "Maker Skills (coreyhaines31/makerskills) là repo mã nguồn mở trên GitHub với 983 sao (tính đến 10/12/2026), giấy phép MIT. Skill cho nhà sáng lập và người tự vận hành: ra quyết định, nghiên cứu, bộ não thứ hai, luân chuyển nội dung, mô hình kịch bản, nhịp tài chính.",
    authorOrg: "Corey Haines",
    sourceRepo: "coreyhaines31/makerskills",
    sourceUrl: "https://github.com/coreyhaines31/makerskills",
    githubStars: "983",
    githubStarsAsOf: "10/12/2026",
    license: "MIT",
    primaryTag: "983 Stars",
    tags: [
      "Indie Operator",
      "Decision Making",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "claude.ai",
      "Codex",
      "Cursor",
      "Antigravity",
      "OpenCode"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Dùng kèm Marketing Skills để có cả phần vận hành và tiếp thị.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Ra quyết định có cấu trúc khi kinh doanh một mình.",
      "Lập kịch bản tài chính đơn giản.",
      "Quản lý ghi chú và ý tưởng."
    ],
    pros: [
      "Tác giả uy tín trong mảng marketing skill.",
      "Hỗ trợ nhiều agent, kể cả Antigravity."
    ],
    limits: [
      "Thiên về người làm kinh doanh độc lập ở thị trường nói tiếng Anh.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `coreyhaines31/makerskills` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Maker Skills dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Maker Skills chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo coreyhaines31/makerskills và số liệu GitHub ngày 10/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use the decision skill to compare these two options with criteria, risks and a recommendation: [OPTION A] vs [OPTION B]"
  },
  {
    slug: "business-consulting-plugin",
    title: "Business Consulting: Biến Claude thành chuyên gia tư vấn chiến lược",
    categorySlug: "kinh-te-tai-chinh",
    categoryName: "Kinh tế số & Phân tích Tài chính",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Trung bình",
    shortDesc: "16 skill tư vấn, 24 lệnh, 5 lớp ngành và 48 tài liệu mẫu: ước tính quy mô thị trường, phân tích cạnh tranh, M&A, chuyển đổi số.",
    summary: "README nhấn mạnh không cần kiến thức kỹ thuật, cài plugin là dùng.",
    tldrAnswer: "Business Consulting (abinauv/business-consulting) là repo mã nguồn mở trên GitHub với 51 sao (tính đến 10/12/2026), giấy phép MIT. 16 skill tư vấn, 24 lệnh, 5 lớp ngành và 48 tài liệu mẫu: ước tính quy mô thị trường, phân tích cạnh tranh, M&A, chuyển đổi số.",
    authorOrg: "abinauv",
    sourceRepo: "abinauv/business-consulting",
    sourceUrl: "https://github.com/abinauv/business-consulting",
    githubStars: "51",
    githubStarsAsOf: "10/12/2026",
    license: "MIT",
    primaryTag: "51 Stars",
    tags: [
      "Strategy Consulting",
      "Market Sizing",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Yêu cầu skill ghi rõ giả định khi ước tính quy mô thị trường.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Sinh viên làm bài phân tích ngành, phân tích cạnh tranh.",
      "Ước tính quy mô thị trường cho kế hoạch kinh doanh.",
      "Dạy môn Quản trị chiến lược bằng tình huống."
    ],
    pros: [
      "Đầu ra có cấu trúc kiểu báo cáo tư vấn.",
      "Có mẫu và tài liệu tham khảo."
    ],
    limits: [
      "Ít sao (khoảng 50), khoảng 2 tháng chưa cập nhật; số liệu thị trường cần tự kiểm chứng.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `abinauv/business-consulting` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Business Consulting dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Business Consulting chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo abinauv/business-consulting và số liệu GitHub ngày 10/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use the market sizing skill to estimate the market for [PRODUCT] in Vietnam, top-down and bottom-up, listing every assumption."
  },
  {
    slug: "cookiy-user-research",
    title: "Cookiy User Research Skill: Nghiên cứu người dùng với AI",
    categorySlug: "marketing-seo-geo",
    categoryName: "Digital Marketing & SEO/GEO",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Trung bình",
    shortDesc: "Lên kế hoạch, thực hiện và tổng hợp nghiên cứu người dùng (phỏng vấn định tính, khảo sát định lượng) ngay trong AI agent.",
    summary: "Skill mã nguồn mở gắn với nền tảng Cookiy.ai theo README.",
    tldrAnswer: "Cookiy User Research Skill (cookiy-ai/user-research-skill) là repo mã nguồn mở trên GitHub với 1.582 sao (tính đến 10/12/2026), giấy phép MIT. Lên kế hoạch, thực hiện và tổng hợp nghiên cứu người dùng (phỏng vấn định tính, khảo sát định lượng) ngay trong AI agent.",
    authorOrg: "Cookiy AI",
    sourceRepo: "cookiy-ai/user-research-skill",
    sourceUrl: "https://github.com/cookiy-ai/user-research-skill",
    githubStars: "1,582",
    githubStarsAsOf: "10/12/2026",
    license: "MIT",
    primaryTag: "1.6K Stars",
    tags: [
      "User Research",
      "Surveys",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Codex",
      "Cursor"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Dùng phần thiết kế bảng hỏi cho đề tài nghiên cứu, tự thu dữ liệu bằng công cụ của trường.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Thiết kế bảng hỏi khảo sát khách hàng.",
      "Lên kịch bản phỏng vấn người dùng.",
      "Tổng hợp kết quả phỏng vấn thành insight."
    ],
    pros: [
      "Bao phủ cả định tính và định lượng.",
      "Giấy phép MIT."
    ],
    limits: [
      "Phần chạy phỏng vấn, khảo sát thật dựa trên dịch vụ Cookiy.ai, có thể phát sinh chi phí.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `cookiy-ai/user-research-skill` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Cookiy User Research Skill dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Cookiy User Research Skill chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo cookiy-ai/user-research-skill và số liệu GitHub ngày 10/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use the user research skill to design a 12-question survey on [TOPIC] for [AUDIENCE], with a mix of Likert and open questions."
  },
  {
    slug: "impeccable-design",
    title: "Impeccable: Bộ từ vựng thiết kế cho coding agent",
    categorySlug: "vibecode-automation",
    categoryName: "Vibe Coding & Tự động hóa",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Trung bình",
    shortDesc: "Bỏ dấu hiệu \"AI làm\", cải thiện giao diện có sẵn, tạo mới và kiểm tra kết quả bằng lệnh critique và audit.",
    summary: "Cài bằng một lệnh, không cần tài khoản theo README; hỗ trợ nhiều agent kể cả Antigravity.",
    tldrAnswer: "Impeccable (pbakaus/impeccable) là repo mã nguồn mở trên GitHub với 124.621 sao (tính đến 10/12/2026), giấy phép Apache-2.0. Bỏ dấu hiệu \"AI làm\", cải thiện giao diện có sẵn, tạo mới và kiểm tra kết quả bằng lệnh critique và audit.",
    authorOrg: "Paul Bakaus",
    sourceRepo: "pbakaus/impeccable",
    sourceUrl: "https://github.com/pbakaus/impeccable",
    githubStars: "124,621",
    githubStarsAsOf: "10/12/2026",
    license: "Apache-2.0",
    primaryTag: "124.6K Stars",
    tags: [
      "Design Vocabulary",
      "UI Audit",
      "Apache-2.0",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Codex",
      "Cursor",
      "Gemini CLI",
      "Antigravity",
      "OpenCode",
      "GitHub Copilot"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Chạy critique trước để biết nên sửa gì rồi mới cho agent sửa.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Nâng chất lượng giao diện ứng dụng vibe code.",
      "Audit giao diện trước khi giao khách.",
      "Học từ vựng thiết kế để ra lệnh cho AI chính xác hơn."
    ],
    pros: [
      "Rất phổ biến, cập nhật liên tục.",
      "Hỗ trợ Antigravity."
    ],
    limits: [
      "README nhắc API key cho một số tính năng.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `pbakaus/impeccable` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Impeccable dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép Apache-2.0, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Impeccable chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo pbakaus/impeccable và số liệu GitHub ngày 10/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "/impeccable critique on the landing page, then apply the top three fixes and run audit."
  },
  {
    slug: "emilkowalski-design-skills",
    title: "Emil Kowalski Skills: Skill thiết kế giao diện và chuyển động",
    categorySlug: "vibecode-automation",
    categoryName: "Vibe Coding & Tự động hóa",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Trung bình",
    shortDesc: "Skill giúp nhà thiết kế và kỹ sư ra quyết định đúng nhanh hơn về giao diện, đặc biệt là animation.",
    summary: "Dựa trên kinh nghiệm của tác giả tại Vercel và Linear theo README.",
    tldrAnswer: "Emil Kowalski Skills (emilkowalski/skills) là repo mã nguồn mở trên GitHub với 64.165 sao (tính đến 10/12/2026), giấy phép MIT. Skill giúp nhà thiết kế và kỹ sư ra quyết định đúng nhanh hơn về giao diện, đặc biệt là animation.",
    authorOrg: "Emil Kowalski",
    sourceRepo: "emilkowalski/skills",
    sourceUrl: "https://github.com/emilkowalski/skills",
    githubStars: "64,165",
    githubStarsAsOf: "10/12/2026",
    license: "MIT",
    primaryTag: "64.2K Stars",
    tags: [
      "UI Animation",
      "Design",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Đọc kỹ nguyên tắc trong từng skill để học, không chỉ để AI dùng.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Thiết kế chuyển động mượt cho giao diện web.",
      "Rà quyết định thiết kế trước khi code.",
      "Học nguyên tắc UI từ người làm thực tế."
    ],
    pros: [
      "Tác giả có uy tín trong thiết kế giao diện.",
      "Rất phổ biến."
    ],
    limits: [
      "Chỉ ghi hỗ trợ Claude Code; thiên về kỹ sư frontend.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `emilkowalski/skills` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Emil Kowalski Skills dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Emil Kowalski Skills chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo emilkowalski/skills và số liệu GitHub ngày 10/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use the animation skill to review the transitions in [COMPONENT] and suggest timing and easing changes with reasons."
  },
  {
    slug: "diagram-design",
    title: "Diagram Design: 54 loại sơ đồ theo phong cách thương hiệu",
    categorySlug: "data-science-ai",
    categoryName: "Khoa học Dữ liệu, AI & Trực quan hóa",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Cơ bản",
    shortDesc: "Vẽ sơ đồ thành một file HTML + SVG tự chứa theo màu thương hiệu, 54 loại sơ đồ; nhập từ draw.io, Mermaid, Excalidraw, PlantUML.",
    summary: "Rất phổ biến, hỗ trợ nhiều agent; README có thư viện mẫu và hướng dẫn xuất PNG, SVG.",
    tldrAnswer: "Diagram Design (cathrynlavery/diagram-design) là repo mã nguồn mở trên GitHub với 81.118 sao (tính đến 10/12/2026), giấy phép MIT. Vẽ sơ đồ thành một file HTML + SVG tự chứa theo màu thương hiệu, 54 loại sơ đồ; nhập từ draw.io, Mermaid, Excalidraw, PlantUML.",
    authorOrg: "Cathryn Lavery",
    sourceRepo: "cathrynlavery/diagram-design",
    sourceUrl: "https://github.com/cathrynlavery/diagram-design",
    githubStars: "81,118",
    githubStarsAsOf: "10/12/2026",
    license: "MIT",
    primaryTag: "81.1K Stars",
    tags: [
      "Diagrams",
      "Brand Style",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Codex",
      "Cursor",
      "Gemini CLI",
      "Windsurf",
      "OpenCode",
      "GitHub Copilot"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Thiết lập màu thương hiệu của đơn vị một lần để mọi sơ đồ đồng bộ.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Vẽ sơ đồ ma trận, quy trình cho bài giảng.",
      "Vẽ kiến trúc ứng dụng cho đồ án.",
      "Làm hình minh họa báo cáo theo nhận diện của khoa, trường."
    ],
    pros: [
      "Nhiều loại sơ đồ, đúng màu thương hiệu.",
      "Nhập được từ nhiều công cụ."
    ],
    limits: [
      "Đầu ra là HTML/SVG, cần xuất PNG khi chèn vào Word.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `cathrynlavery/diagram-design` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Diagram Design dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Diagram Design chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo cathrynlavery/diagram-design và số liệu GitHub ngày 10/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Make a quadrant diagram of these projects by impact vs effort, in my brand colors [HEX LIST]: [LIST]"
  },
  {
    slug: "architecture-diagram-generator",
    title: "Architecture Diagram Generator: Vẽ sơ đồ kiến trúc hệ thống",
    categorySlug: "data-science-ai",
    categoryName: "Khoa học Dữ liệu, AI & Trực quan hóa",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Cơ bản",
    shortDesc: "Mô tả hệ thống bằng lời, Claude tạo sơ đồ kiến trúc nền tối dưới dạng file HTML mở bằng trình duyệt.",
    summary: "Dùng được trên claude.ai, không cần kỹ năng thiết kế theo README.",
    tldrAnswer: "Architecture Diagram Generator (Cocoon-AI/architecture-diagram-generator) là repo mã nguồn mở trên GitHub với 7.713 sao (tính đến 10/12/2026), giấy phép MIT. Mô tả hệ thống bằng lời, Claude tạo sơ đồ kiến trúc nền tối dưới dạng file HTML mở bằng trình duyệt.",
    authorOrg: "Cocoon AI",
    sourceRepo: "Cocoon-AI/architecture-diagram-generator",
    sourceUrl: "https://github.com/Cocoon-AI/architecture-diagram-generator",
    githubStars: "7,713",
    githubStarsAsOf: "10/12/2026",
    license: "MIT",
    primaryTag: "7.7K Stars",
    tags: [
      "Architecture Diagram",
      "claude.ai",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "claude.ai",
      "Cursor",
      "Windsurf"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Liệt kê đủ các thành phần và luồng dữ liệu khi mô tả để sơ đồ đầy đủ.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Vẽ kiến trúc hệ thống cho đồ án phần mềm.",
      "Minh họa hệ thống thông tin trong bài giảng.",
      "Cập nhật nhanh sơ đồ khi thiết kế thay đổi."
    ],
    pros: [
      "Rất dễ dùng, chạy trên claude.ai.",
      "Đầu ra là một file HTML."
    ],
    limits: [
      "Chỉ có phong cách nền tối; khoảng 7 tháng chưa cập nhật.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `Cocoon-AI/architecture-diagram-generator` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Architecture Diagram Generator dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Architecture Diagram Generator chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo Cocoon-AI/architecture-diagram-generator và số liệu GitHub ngày 10/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Create an architecture diagram: React frontend, PHP API, MySQL database, Redis cache and a Plesk deployment pipeline."
  },
  {
    slug: "hue-brand-design-system",
    title: "Hue: Học thương hiệu và tạo design system",
    categorySlug: "vibecode-automation",
    categoryName: "Vibe Coding & Tự động hóa",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Trung bình",
    shortDesc: "Học một thương hiệu từ URL, tên hoặc ảnh chụp và biến thành design system đầy đủ: màu, chữ, khoảng cách, component, chế độ sáng tối.",
    summary: "Cài một lần, mọi component AI dựng sau đó khớp thương hiệu theo README.",
    tldrAnswer: "Hue (dominikmartn/hue) là repo mã nguồn mở trên GitHub với 975 sao (tính đến 10/12/2026), giấy phép MIT. Học một thương hiệu từ URL, tên hoặc ảnh chụp và biến thành design system đầy đủ: màu, chữ, khoảng cách, component, chế độ sáng tối.",
    authorOrg: "Dominik Martin",
    sourceRepo: "dominikmartn/hue",
    sourceUrl: "https://github.com/dominikmartn/hue",
    githubStars: "975",
    githubStarsAsOf: "10/12/2026",
    license: "MIT",
    primaryTag: "975 Stars",
    tags: [
      "Design System",
      "Brand",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Codex",
      "Cursor"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Dùng cho thương hiệu của chính bạn hoặc khách hàng đã đồng ý.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Dựng giao diện đồng bộ nhận diện thương hiệu.",
      "Tạo design system cho dự án mới.",
      "Dạy sinh viên khái niệm design token."
    ],
    pros: [
      "Kết quả nhất quán giữa các phiên làm việc.",
      "Có cả chế độ sáng và tối."
    ],
    limits: [
      "Khoảng 1 tháng chưa cập nhật; chỉ nên dùng thương hiệu bạn có quyền.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `dominikmartn/hue` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Hue dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Hue chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo dominikmartn/hue và số liệu GitHub ngày 10/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use hue to learn the brand from [MY WEBSITE URL] and generate a design system skill, then build a pricing card with it."
  },
  {
    slug: "ux-ui-agent-skills",
    title: "UX/UI Agent Skills: 52 cổng kiểm tra thiết kế cho coding agent",
    categorySlug: "vibecode-automation",
    categoryName: "Vibe Coding & Tự động hóa",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Nâng cao",
    shortDesc: "Nguyên tắc design system, token, 26 skill chạy được và 52 cổng đo những gì agent dựng, kể cả chuẩn truy cập WCAG 2.2.",
    summary: "README ghi có 2.144 design system tham chiếu, không cần công cụ build hay thư viện.",
    tldrAnswer: "UX/UI Agent Skills (plugin87/ux-ui-agent-skills) là repo mã nguồn mở trên GitHub với 3.301 sao (tính đến 10/12/2026), giấy phép MIT. Nguyên tắc design system, token, 26 skill chạy được và 52 cổng đo những gì agent dựng, kể cả chuẩn truy cập WCAG 2.2.",
    authorOrg: "plugin87",
    sourceRepo: "plugin87/ux-ui-agent-skills",
    sourceUrl: "https://github.com/plugin87/ux-ui-agent-skills",
    githubStars: "3,301",
    githubStarsAsOf: "10/12/2026",
    license: "MIT",
    primaryTag: "3.3K Stars",
    tags: [
      "UX/UI",
      "WCAG",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Codex",
      "Cursor",
      "Gemini CLI",
      "Antigravity"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Bắt đầu với các cổng truy cập (accessibility) vì dễ thấy giá trị nhất.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Kiểm tra giao diện theo chuẩn truy cập WCAG.",
      "Đưa design system có sẵn vào quy trình code với AI.",
      "Dạy môn Thiết kế UX/UI."
    ],
    pros: [
      "Đo kết quả thay vì tin lời agent.",
      "Hỗ trợ nhiều agent, kể cả Antigravity."
    ],
    limits: [
      "Khá nặng cho người mới; README nhắc gói trả phí cho một phần.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `plugin87/ux-ui-agent-skills` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "UX/UI Agent Skills dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử UX/UI Agent Skills chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo plugin87/ux-ui-agent-skills và số liệu GitHub ngày 10/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Run the accessibility gates on [PAGE] and list failures with the WCAG criterion and a fix for each."
  },
  {
    slug: "gstack",
    title: "gstack: Review, QA và PR có bằng chứng cho code do agent viết",
    categorySlug: "vibecode-automation",
    categoryName: "Vibe Coding & Tự động hóa",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Nâng cao",
    shortDesc: "Vai trò dạng lệnh: /office-hours phản biện ý tưởng, /review bắt lỗi trong diff, /qa kiểm thử trên trình duyệt thật, kèm chặn lệnh nguy hiểm.",
    summary: "Do Garry Tan (Chủ tịch Y Combinator) xây cho việc hằng ngày; README công bố kết quả đánh giá công khai.",
    tldrAnswer: "gstack (garrytan/gstack) là repo mã nguồn mở trên GitHub với 143.114 sao (tính đến 10/12/2026), giấy phép MIT. Vai trò dạng lệnh: /office-hours phản biện ý tưởng, /review bắt lỗi trong diff, /qa kiểm thử trên trình duyệt thật, kèm chặn lệnh nguy hiểm.",
    authorOrg: "Garry Tan (Y Combinator)",
    sourceRepo: "garrytan/gstack",
    sourceUrl: "https://github.com/garrytan/gstack",
    githubStars: "143,114",
    githubStarsAsOf: "10/12/2026",
    license: "MIT",
    primaryTag: "143.1K Stars",
    tags: [
      "Code Review",
      "QA",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Codex"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: true,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Bắt đầu với /review trên một thay đổi nhỏ.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Review code AI viết trước khi đưa lên production.",
      "Kiểm thử giao diện trên trình duyệt thật.",
      "Phản biện ý tưởng sản phẩm trước khi code."
    ],
    pros: [
      "Có đánh giá công khai so với không dùng.",
      "Chặn lệnh phá hủy dữ liệu."
    ],
    limits: [
      "Hướng tới lập trình viên dùng Git và pull request.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `garrytan/gstack` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "gstack dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử gstack chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo garrytan/gstack và số liệu GitHub ngày 10/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "/review the current diff and list blocking issues with evidence, then /qa the changed pages."
  },
  {
    slug: "spec-kit",
    title: "Spec Kit: Bộ công cụ phát triển theo đặc tả của GitHub",
    categorySlug: "vibecode-automation",
    categoryName: "Vibe Coding & Tự động hóa",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Trung bình",
    shortDesc: "Bộ công cụ mã nguồn mở cho coding agent quy trình có cấu trúc, mẫu dùng lại và kết quả được ghi lại; mặc định là phát triển theo đặc tả (SDD).",
    summary: "Do GitHub phát hành; README mô tả các quy trình độc lập như SDD, sửa lỗi, đánh giá.",
    tldrAnswer: "Spec Kit (github/spec-kit) là repo mã nguồn mở trên GitHub với 154.845 sao (tính đến 10/12/2026), giấy phép MIT. Bộ công cụ mã nguồn mở cho coding agent quy trình có cấu trúc, mẫu dùng lại và kết quả được ghi lại; mặc định là phát triển theo đặc tả (SDD).",
    authorOrg: "GitHub",
    sourceRepo: "github/spec-kit",
    sourceUrl: "https://github.com/github/spec-kit",
    githubStars: "154,845",
    githubStarsAsOf: "10/12/2026",
    license: "MIT",
    primaryTag: "154.8K Stars",
    tags: [
      "Spec-driven Development",
      "Official",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "GitHub Copilot"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Đọc phần \"Choose your process\" để chọn quy trình phù hợp.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Viết đặc tả trước khi để AI code.",
      "Chuẩn hóa quy trình cho nhóm sinh viên làm đồ án.",
      "Ghi lại quyết định kỹ thuật có hệ thống."
    ],
    pros: [
      "Nguồn chính thức từ GitHub, rất phổ biến.",
      "Tùy biến được quy trình."
    ],
    limits: [
      "Là bộ công cụ quy trình hơn là skill đơn lẻ; README chủ yếu nhắc GitHub Copilot.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `github/spec-kit` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Spec Kit dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Spec Kit chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo github/spec-kit và số liệu GitHub ngày 10/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use the spec-driven process to write a spec for [FEATURE], then a plan and tasks, and stop before implementation."
  },
  {
    slug: "understand-anything",
    title: "Understand Anything: Hiểu codebase qua đồ thị tri thức tương tác",
    categorySlug: "khoa-luan-giang-day",
    categoryName: "Khóa luận & Giảng dạy ĐH",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Trung bình",
    shortDesc: "Plugin phân tích dự án bằng nhiều agent, dựng đồ thị tri thức của mọi file, hàm, lớp, phụ thuộc để khám phá và tìm kiếm.",
    summary: "README đặt mục tiêu \"đồ thị để dạy chứ không để khoe\"; hỗ trợ nhiều agent kể cả Antigravity.",
    tldrAnswer: "Understand Anything (Egonex-AI/Understand-Anything) là repo mã nguồn mở trên GitHub với 96.014 sao (tính đến 10/12/2026), giấy phép MIT. Plugin phân tích dự án bằng nhiều agent, dựng đồ thị tri thức của mọi file, hàm, lớp, phụ thuộc để khám phá và tìm kiếm.",
    authorOrg: "Egonex AI",
    sourceRepo: "Egonex-AI/Understand-Anything",
    sourceUrl: "https://github.com/Egonex-AI/Understand-Anything",
    githubStars: "96,014",
    githubStarsAsOf: "10/12/2026",
    license: "MIT",
    primaryTag: "96.0K Stars",
    tags: [
      "Code Learning",
      "Knowledge Graph",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Codex",
      "Cursor",
      "Gemini CLI",
      "Antigravity",
      "OpenCode",
      "GitHub Copilot"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Bắt đầu từ một thư mục nhỏ để làm quen.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Sinh viên mới vào dự án hiểu nhanh cấu trúc code.",
      "Giảng viên giải thích kiến trúc phần mềm bằng hình.",
      "Rà lại dự án vibe code để hiểu từng phần."
    ],
    pros: [
      "Hướng tới việc học hiểu, không chỉ vẽ sơ đồ.",
      "Hỗ trợ Antigravity."
    ],
    limits: [
      "README quảng bá sản phẩm khác của nhóm; một số phần cần API key.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `Egonex-AI/Understand-Anything` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Understand Anything dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Understand Anything chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo Egonex-AI/Understand-Anything và số liệu GitHub ngày 10/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Run Understand Anything on this repo and give me a guided tour: entry points, core modules and how data flows between them."
  },
  {
    slug: "skill-seekers",
    title: "Skill Seekers: Biến tài liệu, repo, PDF thành AI Skill",
    categorySlug: "data-science-ai",
    categoryName: "Khoa học Dữ liệu, AI & Trực quan hóa",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Nâng cao",
    shortDesc: "Chuyển 18 loại nguồn (trang tài liệu, repo GitHub, PDF, video, notebook, wiki...) thành tài sản tri thức có cấu trúc cho AI Skill và RAG.",
    summary: "README đa ngôn ngữ, có phát hiện xung đột thông tin giữa các nguồn.",
    tldrAnswer: "Skill Seekers (yusufkaraaslan/Skill_Seekers) là repo mã nguồn mở trên GitHub với 15.463 sao (tính đến 10/12/2026), giấy phép MIT. Chuyển 18 loại nguồn (trang tài liệu, repo GitHub, PDF, video, notebook, wiki...) thành tài sản tri thức có cấu trúc cho AI Skill và RAG.",
    authorOrg: "Yusuf Karaaslan",
    sourceRepo: "yusufkaraaslan/Skill_Seekers",
    sourceUrl: "https://github.com/yusufkaraaslan/Skill_Seekers",
    githubStars: "15,463",
    githubStarsAsOf: "10/12/2026",
    license: "MIT",
    primaryTag: "15.5K Stars",
    tags: [
      "Docs to Skill",
      "RAG",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "claude.ai",
      "Codex",
      "Cursor",
      "Windsurf",
      "OpenCode"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Chỉ đưa vào tài liệu bạn có quyền sử dụng.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Tạo skill từ tài liệu nội bộ của khoa, doanh nghiệp.",
      "Biến tài liệu một thư viện lập trình thành skill tra cứu.",
      "Chuẩn bị dữ liệu cho hệ thống hỏi đáp RAG."
    ],
    pros: [
      "Hỗ trợ rất nhiều loại nguồn.",
      "Phát hiện mâu thuẫn giữa các nguồn."
    ],
    limits: [
      "Cần cài đặt kỹ thuật; một số tính năng cần API key.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `yusufkaraaslan/Skill_Seekers` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Skill Seekers dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Skill Seekers chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo yusufkaraaslan/Skill_Seekers và số liệu GitHub ngày 10/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use Skill Seekers to build a skill from [DOCS URL], then summarize which sections conflict with the GitHub README."
  },
  {
    slug: "unlazy",
    title: "Unlazy: Buộc agent làm đến nơi đến chốn",
    categorySlug: "vibecode-automation",
    categoryName: "Vibe Coding & Tự động hóa",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Nâng cao",
    shortDesc: "Viết danh sách tiêu chí nghiệm thu trước, chạy kiểm tra đã duyệt, xác minh lại kết quả và chỉ báo cáo những gì có bằng chứng.",
    summary: "Cùng tác giả Taste Skill; README mô tả phương pháp Depth Tree chia việc nhiều tầng.",
    tldrAnswer: "Unlazy (Leonxlnx/unlazy) là repo mã nguồn mở trên GitHub với 4.601 sao (tính đến 10/12/2026), giấy phép MIT. Viết danh sách tiêu chí nghiệm thu trước, chạy kiểm tra đã duyệt, xác minh lại kết quả và chỉ báo cáo những gì có bằng chứng.",
    authorOrg: "Leonxlnx",
    sourceRepo: "Leonxlnx/unlazy",
    sourceUrl: "https://github.com/Leonxlnx/unlazy",
    githubStars: "4,601",
    githubStarsAsOf: "10/12/2026",
    license: "MIT",
    primaryTag: "4.6K Stars",
    tags: [
      "Completion Discipline",
      "Verification",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Codex"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Ghim đúng commit khi cài để tránh thay đổi bất ngờ.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Giao việc lớn cho agent mà vẫn kiểm soát chất lượng.",
      "Tránh agent báo \"xong\" khi chưa làm hết.",
      "Học cách viết tiêu chí nghiệm thu."
    ],
    pros: [
      "Có cổng kiểm tra chạy được.",
      "Báo cáo dựa trên bằng chứng."
    ],
    limits: [
      "README ghi phiên bản hiện tại chưa gắn tag phát hành; khoảng 3 tháng chưa cập nhật.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `Leonxlnx/unlazy` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Unlazy dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Unlazy chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo Leonxlnx/unlazy và số liệu GitHub ngày 10/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use unlazy for this task: write the acceptance ledger first, then do the work and report only what the checks prove: [TASK]"
  },
  {
    slug: "career-ops",
    title: "Career-Ops: Agent tìm việc chạy trên máy của bạn",
    categorySlug: "career-productivity",
    categoryName: "Nghề nghiệp, Sáng tạo & Năng suất",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Trung bình",
    shortDesc: "Dán tin tuyển dụng, agent kiểm tra còn mở không, chấm độ phù hợp 1–5 với CV, chỉnh CV và soạn câu trả lời; bạn tự bấm nộp.",
    summary: "Chạy trên máy cá nhân theo README; tác giả từng dùng để tìm được việc rồi mở mã nguồn.",
    tldrAnswer: "Career-Ops (career-ops-hq/career-ops) là repo mã nguồn mở trên GitHub với 87.665 sao (tính đến 10/12/2026), giấy phép MIT. Dán tin tuyển dụng, agent kiểm tra còn mở không, chấm độ phù hợp 1–5 với CV, chỉnh CV và soạn câu trả lời; bạn tự bấm nộp.",
    authorOrg: "career-ops",
    sourceRepo: "career-ops-hq/career-ops",
    sourceUrl: "https://github.com/career-ops-hq/career-ops",
    githubStars: "87,665",
    githubStarsAsOf: "10/12/2026",
    license: "MIT",
    primaryTag: "87.7K Stars",
    tags: [
      "Job Search",
      "CV Tailoring",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Codex",
      "Cursor",
      "Antigravity",
      "OpenCode",
      "GitHub Copilot"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Đừng để AI bịa kinh nghiệm; kiểm tra lại từng dòng CV trước khi gửi.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Sinh viên năm cuối lọc tin tuyển dụng phù hợp.",
      "Chỉnh CV theo từng vị trí.",
      "Chuẩn bị câu trả lời phỏng vấn."
    ],
    pros: [
      "Người dùng luôn là người bấm nộp.",
      "Hỗ trợ nhiều agent, kể cả Antigravity."
    ],
    limits: [
      "Ví dụ thiên về thị trường việc làm nước ngoài; README nhắc dịch vụ trả phí.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `career-ops-hq/career-ops` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Career-Ops dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Career-Ops chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo career-ops-hq/career-ops và số liệu GitHub ngày 10/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Score this job against my CV (1-5) with reasons, then tailor my CV summary for it. Do not invent experience: [PASTE JOB] [PASTE CV]"
  },
  {
    slug: "data-analytics-skills",
    title: "Data Analytics Skills: 31 skill cho chuyên viên phân tích dữ liệu",
    categorySlug: "data-science-ai",
    categoryName: "Khoa học Dữ liệu, AI & Trực quan hóa",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Trung bình",
    shortDesc: "31 skill hỗ trợ cả quy trình phân tích: kiểm tra chất lượng dữ liệu, phân tích sâu, viết tài liệu, dashboard, trình bày kết quả.",
    summary: "README ghi không cần cài đặt, dùng cho mọi ngành.",
    tldrAnswer: "Data Analytics Skills (nimrodfisher/data-analytics-skills) là repo mã nguồn mở trên GitHub với 583 sao (tính đến 10/12/2026), giấy phép MIT. 31 skill hỗ trợ cả quy trình phân tích: kiểm tra chất lượng dữ liệu, phân tích sâu, viết tài liệu, dashboard, trình bày kết quả.",
    authorOrg: "Nimrod Fisher",
    sourceRepo: "nimrodfisher/data-analytics-skills",
    sourceUrl: "https://github.com/nimrodfisher/data-analytics-skills",
    githubStars: "583",
    githubStarsAsOf: "10/12/2026",
    license: "MIT",
    primaryTag: "583 Stars",
    tags: [
      "Data Analytics",
      "Dashboards",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Codex",
      "Cursor",
      "Windsurf"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Sinh viên nên dùng skill kiểm tra chất lượng dữ liệu trước mọi phân tích.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Kiểm tra chất lượng dữ liệu khảo sát trước khi phân tích.",
      "Phân tích sâu nguyên nhân biến động chỉ số.",
      "Dạy môn Phân tích dữ liệu kinh doanh."
    ],
    pros: [
      "Bao phủ toàn bộ quy trình phân tích.",
      "Không cần cài đặt phức tạp."
    ],
    limits: [
      "Ví dụ thiên về dữ liệu doanh nghiệp; cần tự kiểm tra kết quả tính toán.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `nimrodfisher/data-analytics-skills` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Data Analytics Skills dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Data Analytics Skills chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo nimrodfisher/data-analytics-skills và số liệu GitHub ngày 10/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Run the data quality check on ./survey.csv: missing values, outliers, inconsistent categories, and what to fix before analysis."
  },
  {
    slug: "microsoft-fabric-skills",
    title: "Microsoft Fabric Skills: Skill chính thức cho Microsoft Fabric",
    categorySlug: "data-science-ai",
    categoryName: "Khoa học Dữ liệu, AI & Trực quan hóa",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Nâng cao",
    shortDesc: "Hướng dẫn dùng lại giúp AI hiểu các workload, API, mẫu truy vấn và thực hành vận hành của Microsoft Fabric; Power BI đóng gói riêng.",
    summary: "Repo chính thức của Microsoft, cài qua plugin marketplace theo README.",
    tldrAnswer: "Microsoft Fabric Skills (microsoft/skills-for-fabric) là repo mã nguồn mở trên GitHub với 1.423 sao (tính đến 10/12/2026), giấy phép MIT. Hướng dẫn dùng lại giúp AI hiểu các workload, API, mẫu truy vấn và thực hành vận hành của Microsoft Fabric; Power BI đóng gói riêng.",
    authorOrg: "Microsoft",
    sourceRepo: "microsoft/skills-for-fabric",
    sourceUrl: "https://github.com/microsoft/skills-for-fabric",
    githubStars: "1,423",
    githubStarsAsOf: "10/12/2026",
    license: "MIT",
    primaryTag: "1.4K Stars",
    tags: [
      "Microsoft Fabric",
      "Power BI",
      "Official",
      "MIT",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Codex",
      "Cursor",
      "Gemini CLI",
      "Windsurf",
      "OpenCode",
      "GitHub Copilot"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Trường có giấy phép Microsoft 365 nên kiểm tra quyền dùng Fabric trước.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Làm báo cáo Power BI với AI hỗ trợ.",
      "Truy vấn dữ liệu trên Fabric đúng chuẩn.",
      "Dạy môn Hệ thống thông tin quản lý với công cụ doanh nghiệp."
    ],
    pros: [
      "Nguồn chính thức từ Microsoft.",
      "Cập nhật thường xuyên."
    ],
    limits: [
      "Cần tài khoản Microsoft Fabric (thường trả phí theo tổ chức).",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `microsoft/skills-for-fabric` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Microsoft Fabric Skills dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép MIT, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Microsoft Fabric Skills chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo microsoft/skills-for-fabric và số liệu GitHub ngày 10/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use the Fabric skills to write a query that summarizes monthly sales by region from [LAKEHOUSE TABLE], and explain each step."
  },
  {
    slug: "agentii-investment-intelligence",
    title: "Agentii Investment Intelligence: Nghiên cứu cổ phiếu Mỹ từ hồ sơ SEC",
    categorySlug: "kinh-te-tai-chinh",
    categoryName: "Kinh tế số & Phân tích Tài chính",
    costType: "opensource",
    pointsCost: 10,
    difficulty: "Nâng cao",
    shortDesc: "81 skill qua 14 mảng và 30 công cụ MCP cho nghiên cứu cổ phiếu, phủ hơn 1.146 cổ phiếu Mỹ với lịch sử hồ sơ SEC.",
    summary: "README tự giới thiệu là lựa chọn mã nguồn mở thay FactSet, S&P Global, và cảnh báo không phải khuyến nghị đầu tư.",
    tldrAnswer: "Agentii Investment Intelligence (agentii-ai/agentii-investment-intelligence) là repo mã nguồn mở trên GitHub với 217 sao (tính đến 10/12/2026), giấy phép Apache-2.0. 81 skill qua 14 mảng và 30 công cụ MCP cho nghiên cứu cổ phiếu, phủ hơn 1.146 cổ phiếu Mỹ với lịch sử hồ sơ SEC.",
    authorOrg: "Agentii AI",
    sourceRepo: "agentii-ai/agentii-investment-intelligence",
    sourceUrl: "https://github.com/agentii-ai/agentii-investment-intelligence",
    githubStars: "217",
    githubStarsAsOf: "10/12/2026",
    license: "Apache-2.0",
    primaryTag: "217 Stars",
    tags: [
      "Equity Research",
      "SEC Filings",
      "Apache-2.0",
      "Open Source"
    ],
    compatibleAgents: [
      "Claude Code",
      "Codex",
      "OpenCode"
    ],
    formatLabel: "GitHub Repo (SKILL.md)",
    languageLabel: "English",
    isRecommended: false,
    isMakeInVNE: false,
    isAcademicEEAT: false,
    adviceStudent: "Chỉ dùng cho học tập và nghiên cứu, không phải khuyến nghị đầu tư.",
    benefitNote: "Mở khóa bằng 10 VNE Points để nhận link repo gốc trên GitHub và prompt mẫu.",
    useCases: [
      "Phân tích báo cáo tài chính doanh nghiệp Mỹ trong môn Tài chính.",
      "Tra cứu dữ liệu XBRL cho bài nghiên cứu.",
      "Thực hành viết báo cáo phân tích cổ phiếu."
    ],
    pros: [
      "Dữ liệu SEC có cấu trúc.",
      "Giấy phép Apache-2.0."
    ],
    limits: [
      "Cần API key của dịch vụ Agentii (có credits); chỉ có cổ phiếu Mỹ.",
      "VNEconomics chưa cài đặt và kiểm thử skill này; mô tả tóm tắt theo README của tác giả."
    ],
    steps: [
      "Mở khóa bằng 10 VNE Points để xem link GitHub chính thức.",
      "Đọc README của repo `agentii-ai/agentii-investment-intelligence` để chọn cách cài phù hợp với agent bạn đang dùng.",
      "Đặt thư mục skill (có file SKILL.md) vào thư mục skills của agent, ví dụ `.claude/skills/`, hoặc cài theo hướng dẫn của tác giả.",
      "Thử với một việc nhỏ trước khi dùng cho công việc thật."
    ],
    faqs: [
      {
        q: "Agentii Investment Intelligence dùng giấy phép gì, có được dùng thương mại không?",
        a: "Repo dùng giấy phép Apache-2.0, cho phép sử dụng, sửa đổi và dùng thương mại, miễn là giữ thông báo bản quyền và nội dung giấy phép."
      },
      {
        q: "VNEconomics đã kiểm thử Agentii Investment Intelligence chưa?",
        a: "Chưa. Thông tin trên trang tóm tắt theo README của repo agentii-ai/agentii-investment-intelligence và số liệu GitHub ngày 10/12/2026. Hãy đọc README gốc trước khi cài."
      }
    ],
    samplePrompt: "Use the filings skill to compare the last three 10-K revenue segments for [TICKER], citing each filing. Educational only."
  },
];
