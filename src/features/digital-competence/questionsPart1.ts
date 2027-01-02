/**
 * Ngân hàng câu hỏi tự chẩn đoán thói quen Năng lực số (Phần 1: Miền I, II, III — 13 năng lực x 2 câu = 26 câu).
 * Nguyên tắc thiết kế: KHÔNG CÓ ĐÚNG / SAI. Mỗi câu hỏi khảo sát thói quen thực hành hiện tại qua 4 mức độ tự chủ & phức tạp:
 * - tierWeight 1 (Bậc 1-2 Cơ bản): Thao tác cơ bản với công cụ quen thuộc/mặc định hoặc có hướng dẫn khi cần
 * - tierWeight 2 (Bậc 3-4 Trung cấp): Chủ động thực hiện độc lập theo quy trình chuẩn cho nhu cầu cá nhân
 * - tierWeight 3 (Bậc 5-6 Nâng cao): Vận dụng linh hoạt đa công cụ, kiểm chứng/tối ưu và hỗ trợ được người khác
 * - tierWeight 4 (Bậc 7-8 Chuyên sâu): Thiết kế quy trình/khung chuẩn hệ thống cho bài toán phức tạp, tái sử dụng cho nhóm/tổ chức
 * Thứ tự hiển thị 4 phương án được xáo trộn tất định theo phiên để đảm bảo khách quan.
 */
import type { CompetenceDomainId, L3 } from './digitalCompetenceFramework.ts';

export interface ScenarioOption {
  tierWeight: 1 | 2 | 3 | 4;
  text: L3;
}

export interface CompetencyQuestion {
  id: string;
  competencyCode: string;
  domainId: CompetenceDomainId;
  /** 'core' xuất hiện ở cả Chế độ Nhanh (24 câu) & Chuyên sâu (48 câu); 'deep' bổ sung cho Chế độ Chuyên sâu */
  slot: 'core' | 'deep';
  scenario: L3;
  /** 4 phương án theo thứ tự tierWeight 1 -> 4 trong dữ liệu gốc (engine sẽ xáo trộn khi hiển thị) */
  options: [ScenarioOption, ScenarioOption, ScenarioOption, ScenarioOption];
  rationale: L3;
}

export const QUESTIONS_PART_1: CompetencyQuestion[] = [
  // ================= 1.1 =================
  {
    id: 'dc-1.1-core',
    competencyCode: '1.1',
    domainId: 'D1',
    slot: 'core',
    scenario: {
      vi: 'Khi cần tìm báo cáo thống kê định dạng PDF về kinh tế số để làm tiểu luận hoặc báo cáo chuyên môn, thói quen tìm kiếm hiện tại của bạn gần nhất với mô tả nào?',
      en: 'When looking for official PDF statistical reports on the digital economy for a paper or brief, which option best matches your current search habit?',
      zh: '当您需要查找数字经济领域的官方 PDF 统计报告用于撰写论文或简报时，您目前的日常检索习惯最接近以下哪一项？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Nhập các cụm từ khóa tự nhiên vào công cụ tìm kiếm quen thuộc và đọc chọn lọc từ những trang kết quả đầu tiên.',
          en: 'Type natural keyword phrases into a familiar search engine and browse through the top results returned.',
          zh: '在常用搜索引擎中输入自然关键词短语，从排在前面的结果页面中浏览筛选。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Kết hợp cụm từ khóa đặt trong ngoặc kép với bộ lọc thời gian gần đây hoặc cú pháp định dạng tệp (như filetype:pdf) để thu hẹp kết quả.',
          en: 'Combine quoted exact phrases with recency filters or file-type operators (such as filetype:pdf) to narrow results.',
          zh: '结合双引号精确短语、时间范围筛选或文件格式算符（如 filetype:pdf）来缩小检索范围。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Phối hợp toán tử giới hạn tên miền uy tín (site:), từ khóa đồng nghĩa song ngữ và lưu lại các mẫu truy vấn hiệu quả để chia sẻ cho nhóm.',
          en: 'Combine authoritative domain operators (site:) and bilingual synonyms, saving effective query templates for teammates.',
          zh: '组合权威域名限定（site:）与双语同义词开展检索，并将高效检索式整理留存供团队复用。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Thiết lập quy trình thu thập đa nguồn (cổng dữ liệu mở, cơ sở dữ liệu học thuật, theo dõi cập nhật tự động) kèm tiêu chí sàng lọc chuẩn cho dự án.',
          en: 'Set up a structured multi-source discovery workflow across open-data portals, academic indexes and automated alerts for the project.',
          zh: '搭建覆盖开放数据门户、学术数据库与自动更新追踪的系统化获取流程，并制定项目级筛选规范。',
        },
      },
    ],
    rationale: {
      vi: 'Năng lực 1.1 phát triển dần từ tra cứu từ khóa tự nhiên (Bậc 1–2), sử dụng toán tử lọc độc lập (Bậc 3–4) đến tối ưu chiến lược tìm kiếm đa nguồn cho nhóm (Bậc 5–8).',
      en: 'Competency 1.1 progresses from basic keyword lookup (Levels 1-2) and operator filtering (Levels 3-4) to systematic multi-source retrieval workflows (Levels 5-8).',
      zh: '子能力 1.1 从自然关键词查找（第1–2级）、独立运用检索算符（第3–4级）逐步进阶至多源系统化检索流程构建（第5–8级）。',
    },
  },
  {
    id: 'dc-1.1-deep',
    competencyCode: '1.1',
    domainId: 'D1',
    slot: 'deep',
    scenario: {
      vi: 'Khi tìm tài liệu cho một chủ đề mới nhưng trang kết quả xuất hiện nhiều bài giới thiệu thương mại trùng từ khóa, bạn thường điều chỉnh cách tìm như thế nào?',
      en: 'When researching a new topic and search results contain many commercial pages sharing the same keywords, how do you usually adjust your approach?',
      zh: '在调研新课题时，若搜索结果中夹杂大量包含相同关键词的商业宣传页面，您通常会如何调整查找方式？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Đổi sang vài cách diễn đạt từ khóa cụ thể hơn và duyệt thêm các trang kết quả tiếp theo để tìm bài viết chuyên môn phù hợp.',
          en: 'Try rephrasing with more specific everyday terms and browse further result pages to find relevant informative articles.',
          zh: '尝试更换更具体的日常表述词，并多翻看几页结果以寻找贴合主题的专业文章。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Dùng toán tử loại trừ (-) để bớt các từ khóa quảng cáo và chuyển sang tra cứu trực tiếp trên Google Scholar hoặc cổng thư viện số.',
          en: 'Use minus (-) exclusion operators to filter out promotional terms and switch to Google Scholar or digital library portals.',
          zh: '使用减号（-）排除常见商业词汇，并切换到学术搜索引擎或数字图书馆门户检索。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Xác định bộ thuật ngữ chuẩn từ một tài liệu tổng quan uy tín, sau đó lần theo danh mục trích dẫn xuôi/ngược để mở rộng đúng mạch nguồn gốc.',
          en: 'Extract canonical terms from a reputable review paper and use forward/backward citation chaining to expand core literature.',
          zh: '从权威综述文献中提取标准专业术语，并通过引文追溯与施引文献链精准拓展核心资料。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Xây dựng bảng phân loại từ khóa (taxonomy) kết hợp truy vấn logic Boolean trên nhiều kho dữ liệu chuyên ngành và chuẩn hóa thành hướng dẫn tra cứu chung.',
          en: 'Build a structured keyword taxonomy with Boolean query matrices across specialized repositories and document a reusable search guide.',
          zh: '构建领域分层术语表，跨专业数据库设计布尔检索矩阵，并沉淀为团队可复用的检索指南。',
        },
      },
    ],
    rationale: {
      vi: 'Mức độ linh hoạt khi tinh chỉnh chiến lược tìm kiếm trong môi trường thông tin nhiễu giúp định vị rõ trình độ Trung cấp, Nâng cao và Chuyên sâu của năng lực 1.1.',
      en: 'How flexibly you refine search strategies in noisy environments differentiates Intermediate, Advanced and Specialized levels in Competency 1.1.',
      zh: '在信息干扰环境下动态调整检索策略的熟练程度，是区分能力 1.1 中级、高级与专精级的重要依据。',
    },
  },

  // ================= 1.2 =================
  {
    id: 'dc-1.2-core',
    competencyCode: '1.2',
    domainId: 'D1',
    slot: 'core',
    scenario: {
      vi: 'Khi bắt gặp một biểu đồ số liệu kinh tế đáng chú ý trên mạng nhưng chỉ ghi ngắn gọn "Nguồn: Tổng hợp", bạn thường làm gì trước khi sử dụng thông tin đó?',
      en: 'When encountering a notable economic data chart online labeled only "Source: Compiled", what do you typically do before using those figures?',
      zh: '当您在网上看到一张引人关注的经济数据图表，但仅标注“来源：综合整理”时，在使用该信息前您通常会怎么做？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Xem biểu đồ đó có được đăng trên các trang tin quen thuộc hay không và hỏi thêm ý kiến giảng viên/đồng nghiệp nếu định đưa vào bài chính thức.',
          en: 'Check whether familiar news outlets also posted the chart and ask an instructor or colleague if planning to cite it formally.',
          zh: '查看常用新闻网站是否也转载了该图表，若准备正式引用则先请教老师或同事的意见。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Chủ động tìm lại thông cáo hoặc báo cáo gốc của cơ quan thống kê để đối chiếu xem các con số có khớp với bản gốc hay không.',
          en: 'Search for the original statistical release or official report to verify that the numbers match the primary publication.',
          zh: '主动检索统计机构或官方发布的原始报告，核对图表数值与原始出处是否一致。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Truy tới bảng số liệu gốc, kiểm tra định nghĩa chỉ tiêu, kỳ thống kê và tỷ lệ trục biểu đồ để phát hiện sai lệch cách trình bày nếu có.',
          en: 'Trace the primary dataset and check metric definitions, time windows and axis scaling for potential framing distortions.',
          zh: '追溯原始数据表，核查指标定义、统计周期及图表坐标轴比例是否存在呈现偏差。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Kiểm chứng chéo từ dữ liệu thô với các chuỗi số liệu độc lập, đồng thời xây dựng bộ tiêu chí thẩm định độ tin cậy nguồn tin cho nhóm cùng áp dụng.',
          en: 'Cross-validate raw official series against independent sources and maintain a source-verification checklist for your team.',
          zh: '基于官方原始数据与独立信源开展交叉验证，并为团队建立统一的信源可信度核查清单。',
        },
      },
    ],
    rationale: {
      vi: 'Năng lực 1.2 phản ánh chiều sâu thẩm định thông tin: từ nhận diện nguồn quen thuộc (Bậc 1–2), đối chiếu văn bản gốc (Bậc 3–4) đến phân tích phương pháp đo và tỷ lệ biểu diễn (Bậc 5–8).',
      en: 'Competency 1.2 reflects verification depth: from checking familiar outlets (Levels 1-2) and tracing original reports (Levels 3-4) to auditing methodology and framing (Levels 5-8).',
      zh: '子能力 1.2 反映信息核验深度：从依托熟悉渠道（第1–2级）、核对原始文献（第3–4级）到审视统计口径与呈现方式（第5–8级）。',
    },
  },
  {
    id: 'dc-1.2-deep',
    competencyCode: '1.2',
    domainId: 'D1',
    slot: 'deep',
    scenario: {
      vi: 'Khi đọc hai báo cáo nghiên cứu cùng chủ đề nhưng đưa ra kết luận trái chiều nhau, trong thực tế hiện nay bạn thường xử lý như thế nào?',
      en: 'When two research reports on the same topic present conflicting conclusions, how do you typically handle them in practice?',
      zh: '当阅读两份同主题研究报告却发现结论相反时，在实际学习或工作中您通常会如何处理？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Đọc phần tóm tắt của cả hai báo cáo để nắm ý chính, ưu tiên nguồn dễ hiểu hơn hoặc tham khảo thêm người có chuyên môn.',
          en: 'Read the executive summaries of both reports, rely on the clearer source or ask a knowledgeable mentor for guidance.',
          zh: '阅读两份报告的摘要以把握大意，优先参考表述更清晰的一方或向有经验的专业人士请教。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'So sánh thời điểm công bố và mức độ uy tín của hai đơn vị phát hành để ưu tiên trích dẫn nguồn cập nhật, chính thống hơn.',
          en: 'Compare publication dates and institutional credibility to prioritize the more up-to-date and authoritative source.',
          zh: '对比两份报告的发布时间与发布机构权威性，优先引用更新、更正规的信源。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Đối chiếu cỡ mẫu, cách chọn mẫu, định nghĩa biến đo lường và đơn vị tài trợ của từng báo cáo để giải thích rõ vì sao kết quả khác nhau.',
          en: 'Compare sample sizes, sampling design, variable definitions and funding context across both studies to explain why findings diverge.',
          zh: '细致对比两项研究的样本规模、抽样方式、变量口径与资助背景，阐明结论产生差异的原因。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Lập bảng tổng hợp bằng chứng có phân tầng chất lượng phương pháp luận, kiểm tra độ nhạy và chuẩn hóa cách trình bày đa chiều cho nhóm nghiên cứu.',
          en: 'Synthesize a methodology-weighted evidence matrix, assess robustness and standardize balanced limitation reporting for your group.',
          zh: '建立按方法论质量分层的证据对比矩阵，评估结论稳健性，并规范团队客观呈现多元证据的写作流程。',
        },
      },
    ],
    rationale: {
      vi: 'Cách xử lý nguồn tin mâu thuẫn cho thấy bước chuyển từ đánh giá uy tín bề mặt (Bậc 3–4) sang phân tích phương pháp luận và bối cảnh tạo dữ liệu (Bậc 5–8).',
      en: 'Handling conflicting evidence highlights the progression from surface authority checks (Levels 3-4) to methodological and bias analysis (Levels 5-8).',
      zh: '处理冲突信源的方式体现了从表面权威度判断（第3–4级）向方法论及抽样背景深度剖析（第5–8级）的进阶。',
    },
  },

  // ================= 1.3 =================
  {
    id: 'dc-1.3-core',
    competencyCode: '1.3',
    domainId: 'D1',
    slot: 'core',
    scenario: {
      vi: 'Trong quá trình học tập và làm việc với nhiều tệp tài liệu, bảng số liệu và bản nháp qua nhiều tháng, hiện bạn thường lưu trữ và quản lý tệp như thế nào?',
      en: 'Across months of handling numerous documents, spreadsheets and drafts, how do you currently organize and store your files?',
      zh: '在持续数月处理大量文档、数据表与草稿的过程中，您目前通常如何组织和存储文件？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Lưu tệp trong các thư mục quen thuộc của máy (như Documents hoặc Downloads) và dùng ô tìm kiếm tên tệp khi cần mở lại.',
          en: 'Save files in familiar default folders (such as Documents or Downloads) and use filename search whenever you need to reopen them.',
          zh: '将文件保存在电脑常用默认文件夹（如“文档”或“下载”）中，需要时通过文件名搜索找回。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Phân chia thư mục theo từng môn học hoặc dự án, đặt tên tệp có ngày tháng/chủ đề rõ ràng và đồng bộ bản sao lên đám mây.',
          en: 'Organize folders by course or project, name files clearly with dates/topics and keep a synchronized cloud backup.',
          zh: '按课程或项目分类建立文件夹，采用“日期+主题”清晰命名，并同步保存云端备份。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Áp dụng quy ước đặt tên và đánh số phiên bản thống nhất, quản lý tài liệu bằng thẻ metadata (như Zotero/Notion) kèm sao lưu đa lớp 3-2-1.',
          en: 'Follow consistent naming and semantic versioning rules, tag references via metadata tools (e.g., Zotero) and maintain 3-2-1 backups.',
          zh: '执行统一的命名与版本号规范，借助文献/知识管理工具打标签归档，并落实多介质备份策略。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Thiết kế cấu trúc kho dữ liệu chung cho nhóm (tách bạch dữ liệu gốc chỉ đọc, dữ liệu xử lý, nhật ký thay đổi và phân quyền truy cập rõ ràng).',
          en: 'Design a structured shared repository separating read-only raw data, processed outputs, changelogs and role-based access.',
          zh: '为团队设计结构化数据仓库（分离只读原始数据、加工产出、变更日志与分级访问权限）。',
        },
      },
    ],
    rationale: {
      vi: 'Năng lực 1.3 ghi nhận mức độ cấu trúc hóa kho lưu trữ cá nhân và khả năng thiết kế quy trình quản trị vòng đời dữ liệu cho tập thể.',
      en: 'Competency 1.3 captures how systematically you structure personal storage and govern shared data lifecycles.',
      zh: '子能力 1.3 评估个人文件结构化整理的规范度以及面向团队的数据生命周期组织能力。',
    },
  },
  {
    id: 'dc-1.3-deep',
    competencyCode: '1.3',
    domainId: 'D1',
    slot: 'deep',
    scenario: {
      vi: 'Khi nhận một tệp dữ liệu khảo sát lớn từ đồng nghiệp hoặc đối tác để bắt đầu làm sạch và phân tích, bạn thường thao tác bước đầu như thế nào?',
      en: 'When receiving a large raw survey dataset from a colleague or partner to clean and analyze, how do you usually begin?',
      zh: '当收到同事或合作方发来的大型原始调研数据表准备开展清洗与分析时，您第一步通常会怎么做？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Mở tệp bằng phần mềm bảng tính quen thuộc để xem qua các cột dữ liệu và chỉnh sửa cơ bản theo yêu cầu được hướng dẫn.',
          en: 'Open the file in a familiar spreadsheet program to review columns and make basic edits following given instructions.',
          zh: '用熟悉的表格软件打开文件浏览各列内容，并按既定要求进行基础的整理修改。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Tạo ngay một bản sao làm việc riêng để thao tác làm sạch, giữ nguyên tệp dữ liệu gốc ban đầu phòng khi cần đối chiếu lại.',
          en: 'Save a separate working copy for cleaning so the original raw dataset remains untouched for reference.',
          zh: '先另存一份工作副本用于清洗分析，完整保留初始原始文件以便随时核对。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Khóa bảo vệ tệp gốc ở chế độ chỉ đọc, lập bảng mô tả ý nghĩa các biến (data dictionary) và ghi chép rõ từng bước lọc, xử lý dữ liệu.',
          en: 'Store the raw file as read-only, document a clear data dictionary of variables and log every filtering or cleaning step.',
          zh: '将原始数据设为只读保护，建立变量说明字典，并详细记录每一步清洗与转换规则。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Thiết lập quy trình xử lý dữ liệu tái lập được (kiểm tra lược đồ tự động, tách riêng trường định danh nhạy cảm và lưu vết kiểm toán) cho cả nhóm.',
          en: 'Set up a reproducible data pipeline with automated schema checks, sensitive-field isolation and full audit lineage for the team.',
          zh: '搭建可复现的数据处理管线（含自动字段校验、敏感信息隔离存储与可追溯日志）供团队协同使用。',
        },
      },
    ],
    rationale: {
      vi: 'Thói quen bảo toàn dữ liệu gốc, lập từ điển dữ liệu và tái lập quy trình làm sạch phản ánh sự trưởng thành từ Bậc 1–2 lên Bậc 7–8 ở năng lực 1.3.',
      en: 'Preserving raw data integrity, maintaining data dictionaries and building reproducible pipelines trace growth across Levels 1-8 in Competency 1.3.',
      zh: '保护原始数据、建立数据字典与实现可复现处理管线，清晰映射了子能力 1.3 从基础到专精的演进。',
    },
  },

  // ================= 2.1 =================
  {
    id: 'dc-2.1-core',
    competencyCode: '2.1',
    domainId: 'D2',
    slot: 'core',
    scenario: {
      vi: 'Khi làm việc trong một nhóm vừa cần trao đổi nhanh hằng ngày, vừa cần lưu vết các quyết định quan trọng và báo việc gấp, bạn thường sử dụng kênh giao tiếp số như thế nào?',
      en: 'When working in a team that needs quick daily chats, traceable formal decisions and urgent alerts, how do you typically use digital channels?',
      zh: '在既需要日常快速沟通、又需要正式留痕决策和紧急事项通知的团队中，您通常如何使用数字沟通工具？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Trao đổi hầu hết nội dung công việc qua một nhóm nhắn tin quen thuộc mà các thành viên đang mở dùng hằng ngày.',
          en: 'Handle most team updates and discussions inside one familiar group chat that members already check daily.',
          zh: '主要通过大家每天都在使用的同一个常用聊天群沟通大部分事务。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Phân tách rõ: dùng email cho thông báo, quyết định chính thức cần lưu trữ và dùng ứng dụng nhắn tin cho trao đổi ngắn thường ngày.',
          en: 'Separate channels clearly: use email for formal archivable decisions and instant messaging for quick daily coordination.',
          zh: '做清晰区分：重要正式通知与决议使用电子邮件留存，日常简短协调使用即时通讯软件。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Phối hợp linh hoạt bảng quản lý đầu việc/tài liệu bất đồng bộ cho thảo luận sâu, email chốt mốc và kênh thông báo riêng cho việc khẩn cấp.',
          en: 'Coordinate async docs/task boards for deep discussions, email for milestone sign-offs and a dedicated channel for urgent issues.',
          zh: '灵活配合异步文档/任务看板开展深入讨论、邮件确认关键节点，并设专门渠道处理紧急事项。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Xây dựng quy ước giao tiếp số cho toàn nhóm (phân luồng kênh theo mức độ ưu tiên, khung thời gian phản hồi và tự động đồng bộ sang bảng tiến độ).',
          en: 'Establish a team communication charter defining channel purposes, response expectations and automated chat-to-task synchronization.',
          zh: '为团队制定数字沟通规范（明确渠道分级、响应时效预期，并打通消息与任务看板的自动同步）。',
        },
      },
    ],
    rationale: {
      vi: 'Năng lực 2.1 đo mức độ chủ động lựa chọn và điều phối đa dạng phương tiện giao tiếp số phù hợp với mục đích và bối cảnh.',
      en: 'Competency 2.1 measures how intentionally you select and orchestrate digital communication channels for different contexts.',
      zh: '子能力 2.1 衡量根据沟通目的与场景约束合理选配和协同多种数字沟通渠道的熟练度。',
    },
  },
  {
    id: 'dc-2.1-deep',
    competencyCode: '2.1',
    domainId: 'D2',
    slot: 'deep',
    scenario: {
      vi: 'Khi cần trình bày một nội dung chuyên môn khá phức tạp cho người nghe không chuyên về kỹ thuật trong buổi họp trực tuyến ngắn 15 phút, bạn thường chuẩn bị cách tương tác ra sao?',
      en: 'When presenting a complex technical topic to non-technical listeners in a short 15-minute online meeting, how do you usually prepare the digital interaction?',
      zh: '当需要在 15 分钟线上短会中向非技术背景的听众汇报较复杂的专业方案时，您通常会如何准备线上互动展示？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Chia sẻ màn hình tài liệu đã soạn sẵn để trình bày lần lượt từng phần và giải đáp khi người nghe đặt câu hỏi.',
          en: 'Share your screen showing the prepared document, walk through sections sequentially and answer questions at the end.',
          zh: '共享屏幕展示准备好的文档按顺序讲解，并在结束后回答听众提出的问题。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Tóm tắt các ý cốt lõi lên vài trang slide ngắn gọn, dễ nhìn và gửi trước tài liệu chi tiết qua email cho người dự họp.',
          en: 'Distill core takeaways into a few clean visual slides and email the full detailed document to participants beforehand.',
          zh: '将核心结论提炼成几页简洁直观的演示文稿，并在会前通过邮件发送完整详细材料。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Gửi bản tóm tắt 1 trang trước buổi họp, kết hợp hình ảnh minh họa trực quan và công cụ hỏi đáp/bình chọn nhanh ngay trên màn hình để chốt ý kiến.',
          en: 'Send a 1-page pre-read brief, use intuitive visual comparisons during the call and run an interactive live poll to align decisions.',
          zh: '会前发送一页精华简报，会上配合直观图表与在线即时投票/问答互动高效达成共识。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Thiết kế bộ trình bày tương tác đa tầng (bảng mô phỏng trực quan để thử nghiệm phương án ngay trong cuộc họp kèm phụ lục kỹ thuật liên kết chi tiết).',
          en: 'Design a multi-layered interactive briefing with a live scenario simulator for decision-makers linked directly to technical appendices.',
          zh: '设计分层交互式汇报包（提供可现场调节参数的直观模拟看板，并联动底层技术附录支撑决策）。',
        },
      },
    ],
    rationale: {
      vi: 'Khả năng tùy biến định dạng và công cụ tương tác trực tuyến theo đặc điểm người nghe là dấu hiệu nổi bật của trình độ Nâng cao – Chuyên sâu ở năng lực 2.1.',
      en: 'Adapting online presentation formats and interactive tools to audience background distinguishes Advanced and Specialized mastery in Competency 2.1.',
      zh: '根据受众背景与时间约束定制线上展示形态与互动工具，体现了子能力 2.1 的高阶水准。',
    },
  },

  // ================= 2.2 =================
  {
    id: 'dc-2.2-core',
    competencyCode: '2.2',
    domainId: 'D2',
    slot: 'core',
    scenario: {
      vi: 'Khi cần gửi tài liệu dự án hoặc bảng dữ liệu của nhóm cho cộng tác viên bên ngoài xem góp ý nhưng vẫn muốn giữ an toàn cho tệp gốc, bạn thường làm thế nào?',
      en: 'When sharing a project document or dataset with external collaborators for feedback while keeping master files safe, what do you usually do?',
      zh: '当需要将项目文档或数据表分享给外部协作者征求意见，同时又希望保护原文件不被误改时，您通常怎么做？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Xuất một bản sao tệp gửi đính kèm qua tin nhắn/email để người nhận xem riêng và nhắn lại ý kiến góp ý.',
          en: 'Export a copy of the file to send as a chat or email attachment so recipients can review it and reply with notes.',
          zh: '导出一份文件副本通过邮件或聊天软件发送附件，请对方查看后发消息反馈意见。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Chia sẻ liên kết đám mây ở chế độ "Chỉ xem" hoặc "Chỉ nhận xét" (Commenter) và ghi rõ thông tin tác giả, nguồn dữ liệu trong tài liệu.',
          en: 'Share a cloud link set to "View only" or "Commenter" permission and include clear author and data-source credits inside.',
          zh: '使用云端链接并设置为“仅查看”或“仅评论”权限，同时在文档内注明作者与数据来源。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Phân quyền nhận xét đích danh theo email người nhận kèm thời hạn truy cập, chuẩn hóa trích dẫn nguồn gốc và nhắc nhóm kiểm tra quyền trước khi chia sẻ.',
          en: 'Grant email-specific commenter access with an expiration date, format complete source citations and remind teammates to audit permissions.',
          zh: '按对方邮箱定向授予带有效期的评论权限，规范标注完整引用来源，并引导团队养成权限核查习惯。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Thiết lập không gian chia sẻ phân tầng có nhật ký truy cập, gắn mã phiên bản/metadata trích dẫn chuẩn và quy chế phân phối tài liệu cho toàn dự án.',
          en: 'Configure a tiered shared workspace with access logs, versioned citation metadata and clear external-sharing governance for the project.',
          zh: '搭建分级可控的共享空间（含访问记录、版本引用元数据与对外资料分发规范）服务整个项目。',
        },
      },
    ],
    rationale: {
      vi: 'Năng lực 2.2 kết hợp kỹ thuật lựa chọn cơ chế chia sẻ, kiểm soát phân quyền truy cập với thực hành ghi nhận nguồn gốc tri thức.',
      en: 'Competency 2.2 combines choosing appropriate sharing mechanisms and access permissions with consistent source attribution.',
      zh: '子能力 2.2 融合了恰当的数字分享机制、精细化访问权限控制与规范的来源署名习惯。',
    },
  },
  {
    id: 'dc-2.2-deep',
    competencyCode: '2.2',
    domainId: 'D2',
    slot: 'deep',
    scenario: {
      vi: 'Khi bạn tổng hợp kiến thức từ nhiều bài báo, báo cáo chuyên ngành để đăng bài chia sẻ lại cho lớp học hoặc cộng đồng chuyên môn, bạn thường ghi nguồn như thế nào?',
      en: 'When synthesizing insights from multiple articles or reports to share with a class or professional community, how do you typically credit sources?',
      zh: '当您综合多篇专业文章或研究报告的观点，整理分享给班级或专业社群时，您通常如何标注来源？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Ghi chú ngắn gọn tên trang web hoặc tên tài liệu đã đọc ở cuối bài viết theo cách tự nhiên, đơn giản.',
          en: 'Add a brief informal note at the end of the post mentioning the website or article names you read.',
          zh: '在文末用简单自然的方式随手注明所参考的网站或文章名称。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Liệt kê rõ danh sách tác giả, năm công bố, tên tài liệu và đường dẫn gốc ở phần tài liệu tham khảo cuối bài.',
          en: 'List authors, publication years, titles and original URLs clearly in a reference section at the end of the post.',
          zh: '在文末参考文献区清晰列出原作者、发布年份、标题与原始网页链接。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Gắn trích dẫn trực tiếp (kèm liên kết DOI/nguồn sơ cấp) ngay tại từng số liệu, luận điểm chính và phân biệt rõ đâu là kết quả nguồn gốc, đâu là góc nhìn cá nhân.',
          en: 'Cite primary sources (with DOI/original links) inline at each key figure or claim, clearly separating source findings from your own commentary.',
          zh: '在每个关键数据与论点处直接嵌入原始出处（含 DOI/一手链接），并明确区分文献结论与个人见解。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Xây dựng mẫu bản tin tri thức chuẩn (chuẩn hóa kiểu trích dẫn, kiểm tra điều kiện bản quyền chia sẻ lại và đính kèm thư mục nguồn tra cứu) cho nhóm biên tập.',
          en: 'Maintain an editorial curation template integrating standardized citations, redistribution rights checks and a structured source index for the team.',
          zh: '制定团队知识编译规范模板（统一引文格式、核查再分发许可条款并配套结构化文献索引库）。',
        },
      },
    ],
    rationale: {
      vi: 'Thực hành ghi công nguồn tin tiến triển từ ghi chú cơ bản (Bậc 1–2), danh mục tham khảo rõ ràng (Bậc 3–4) đến trích dẫn truy nguyên từng luận điểm và quản trị chuẩn biên tập (Bậc 5–8).',
      en: 'Attribution practice evolves from informal notes (Levels 1-2) and reference lists (Levels 3-4) to claim-level primary linking and editorial standards (Levels 5-8).',
      zh: '来源标注习惯从文末简注（第1–2级）、规范文献列表（第3–4级）进阶至论点级一手溯源与团队编译标准（第5–8级）。',
    },
  },

  // ================= 2.3 =================
  {
    id: 'dc-2.3-core',
    competencyCode: '2.3',
    domainId: 'D2',
    slot: 'core',
    scenario: {
      vi: 'Khi cần giải quyết thủ tục hành chính, dịch vụ công hoặc tìm hiểu – góp ý quy định chính sách liên quan đến học tập, công việc, bạn thường sử dụng nền tảng số ở mức độ nào?',
      en: 'When handling public administrative services or reviewing and commenting on policy drafts relevant to your study or work, how do you typically use digital platforms?',
      zh: '在办理公共政务事项，或查阅、反馈与自身学习工作相关的公共政策信息时，您通常如何使用数字平台？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Tra cứu thông tin hướng dẫn cơ bản trên mạng, sau đó thực hiện các bước trực tuyến đơn giản khi có người hướng dẫn hoặc kết hợp làm trực tiếp tại quầy.',
          en: 'Look up basic instructions online, then complete simple online steps with guidance or combine with in-person counter visits.',
          zh: '先在网上查询基本办事说明，随后在他人提示下完成简单线上步骤或结合线下窗口办理。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Chủ động đăng nhập tài khoản định danh điện tử trên Cổng dịch vụ công chính thức để tự nộp hồ sơ, thanh toán trực tuyến và theo dõi tiến độ.',
          en: 'Independently sign in with verified digital ID on official e-government portals to submit applications, pay fees and track progress.',
          zh: '主动使用电子身份登录官方政务服务平台，独立在线提交材料、完成电子支付并追踪进度。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Sử dụng thành thạo dịch vụ công và chữ ký số, biết gửi phản hồi/góp ý có căn cứ qua kênh chính thống và hỗ trợ người xung quanh nhận biết trang giả mạo.',
          en: 'Use digital public portals and e-signatures fluently, submit evidence-based feedback via official channels and help peers avoid spoofed sites.',
          zh: '熟练运用数字政务与电子签名，通过官方渠道提交有据建言，并协助身边人甄别仿冒政务网站。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Xây dựng tài liệu hướng dẫn số hóa, bảng phân tích dữ liệu chính sách mở hoặc sáng kiến công nghệ giúp cộng đồng tiếp cận dịch vụ số thuận tiện hơn.',
          en: 'Create accessible digital guides, open-policy data briefs or civic-tech tools that help broader communities navigate public digital services.',
          zh: '编写通俗易懂的数字化办事指南、开放政策数据解读或公益工具，助力更广泛群体顺畅使用公共数字服务。',
        },
      },
    ],
    rationale: {
      vi: 'Năng lực 2.3 mở rộng từ tiếp cận dịch vụ công cơ bản (Bậc 1–2), tự chủ giao dịch hành chính số (Bậc 3–4) tới tham gia công dân tích cực và hỗ trợ cộng đồng (Bậc 5–8).',
      en: 'Competency 2.3 expands from guided portal lookup (Levels 1-2) and independent e-government use (Levels 3-4) to active digital citizenship and inclusion (Levels 5-8).',
      zh: '子能力 2.3 从基础政务查询（第1–2级）、独立在线办事（第3–4级）逐步拓展至积极公民参与和数字普惠赋能（第5–8级）。',
    },
  },
  {
    id: 'dc-2.3-deep',
    competencyCode: '2.3',
    domainId: 'D2',
    slot: 'deep',
    scenario: {
      vi: 'Khi người lớn tuổi trong gia đình hoặc cộng đồng xung quanh gặp lúng túng với ứng dụng thanh toán số, tra cứu y tế hoặc dịch vụ công, bạn thường hỗ trợ theo cách nào?',
      en: 'When older family or community members struggle with digital payments, health apps or public service portals, how do you usually assist them?',
      zh: '当家中长辈或社区老人对数字支付、在线医疗挂号或政务应用感到生疏困难时，您通常会以什么方式提供帮助？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Chỉ lại những bước đơn giản mà mình quen dùng hoặc nhờ người rành công nghệ hơn trong nhà hỗ trợ khi gặp thủ tục phức tạp.',
          en: 'Show the simple steps you already know or ask a more tech-savvy relative to help when procedures get complicated.',
          zh: '演示自己熟悉的基础步骤，遇到较复杂的流程时请家中更擅长技术的人一起协助。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Trực tiếp kiểm tra và thao tác hoàn thành giúp trên điện thoại của họ mỗi khi họ nhờ hỗ trợ để tránh bấm nhầm.',
          en: 'Check their screen and complete the transaction directly on their phone whenever they ask so mistakes are avoided.',
          zh: '每当长辈求助时，拿过手机帮他们核对并直接代为完成操作，避免点错。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Hướng dẫn từng bước chậm rãi để họ tự thao tác được, chỉnh cỡ chữ lớn dễ đọc và dặn kỹ nguyên tắc bảo vệ mã OTP, nhận diện cuộc gọi lừa đảo.',
          en: 'Coach them step-by-step so they can do it themselves, enable larger text accessibility and explain clear OTP anti-scam habits.',
          zh: '耐心分步引导让长辈亲手学会操作，帮忙开启大字体等无障碍显示，并叮嘱验证码防骗要点。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Soạn bộ hướng dẫn minh họa trực quan dễ nhớ cho nhóm người cao tuổi/cộng đồng và góp ý cải thiện giao diện thân thiện hơn cho đơn vị cung cấp dịch vụ.',
          en: 'Create illustrated step-by-step guides or community coaching sessions for seniors and submit usability feedback to service providers.',
          zh: '制作图文并茂的适老化数字操作卡片或组织社区公益辅导，并向平台反馈无障碍易用性改进建议。',
        },
      },
    ],
    rationale: {
      vi: 'Sự chuyển dịch từ hỗ trợ làm thay sang hướng dẫn trao quyền tự chủ và thu hẹp khoảng cách số phản ánh các bậc cao của trách nhiệm công dân số (2.3).',
      en: 'Moving from doing tasks on someone else’s behalf to empowering accessible autonomy and bridging the digital divide reflects higher levels of Competency 2.3.',
      zh: '从简单代劳转向适老化引导赋能、主动弥合数字鸿沟，体现了数字公民责任（2.3）的高阶素养。',
    },
  },

  // ================= 2.4 =================
  {
    id: 'dc-2.4-core',
    competencyCode: '2.4',
    domainId: 'D2',
    slot: 'core',
    scenario: {
      vi: 'Khi 5 thành viên cùng viết chung một báo cáo và tổng hợp số liệu trong 2 tuần, bạn thường phối hợp làm việc nhóm trên môi trường số như thế nào?',
      en: 'When five teammates co-author a report and compile data over two weeks, how do you typically collaborate digitally?',
      zh: '当五名成员需要在两周内合写一份报告并汇总数据时，您通常如何开展数字化团队协作？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Mỗi người soạn phần của mình trên tệp riêng ở máy cá nhân rồi gửi qua nhóm chat hoặc email để một người ghép lại vào cuối kỳ.',
          en: 'Each member drafts their section in a local file on their own computer and sends it via chat or email for someone to merge at the end.',
          zh: '每人各自在本地电脑撰写负责部分，通过聊天群或邮件发送文件，最后由一人汇总拼接。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Tạo một tài liệu trực tuyến dùng chung (như Google Docs / Office 365) và phân chia rõ đề mục cho từng thành viên cùng cập nhật.',
          en: 'Create a shared cloud document (such as Google Docs or Office 365) with clearly assigned sections for concurrent editing.',
          zh: '建立云端共享文档（如在线文档或 Office 365），为每位成员划分明确章节在线协同编写。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Kết hợp chế độ Đề xuất chỉnh sửa (Suggesting), gắn bình luận giao việc theo người phụ trách, bảng theo dõi tiến độ và lưu mốc phiên bản trước mỗi vòng duyệt.',
          en: 'Combine Suggesting mode, assigned action comments, a shared task board with deadlines and named version snapshots per review round.',
          zh: '结合云文档“建议模式”、指派责任人的批注、任务进度看板，并在每轮审校前保存命名版本快照。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Thiết lập không gian đồng sáng tạo chuẩn hóa (mẫu tài liệu thống nhất, quản lý nhánh phiên bản dữ liệu/mã nguồn và quy trình duyệt chéo trước khi hợp nhất).',
          en: 'Set up an integrated co-creation workspace with standardized templates, branch/version control for data or code and peer-review merge gates.',
          zh: '搭建标准化共创空间（统一文档模板、数据/代码分支版本管理与交叉审阅合入机制）保障并行协作。',
        },
      },
    ],
    rationale: {
      vi: 'Năng lực 2.4 tiến triển từ ghép tệp rời rạc (Bậc 1–2), đồng biên tập đám mây (Bậc 3–4) đến điều phối luồng cộng tác có kiểm soát phiên bản và bình duyệt (Bậc 5–8).',
      en: 'Competency 2.4 advances from exchanging local files (Levels 1-2) and cloud co-editing (Levels 3-4) to version-controlled co-creation workflows (Levels 5-8).',
      zh: '子能力 2.4 从收发本地独立文件（第1–2级）、云端共同编辑（第3–4级）进阶至受控版本与交叉审阅协同体系（第5–8级）。',
    },
  },
  {
    id: 'dc-2.4-deep',
    competencyCode: '2.4',
    domainId: 'D2',
    slot: 'deep',
    scenario: {
      vi: 'Nếu trong lúc làm việc chung trên bảng tính trực tuyến, hai thành viên vô tình sửa đè vào ô công thức khiến số tổng hợp bị lệch, bạn thường xử lý theo cách nào?',
      en: 'If two teammates accidentally overwrite formula cells in a shared online spreadsheet and break the summary totals, how do you usually resolve it?',
      zh: '在共享在线表格协作时，若两名成员不慎覆盖了公式单元格导致汇总结果异常，您通常会如何处理？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Hỏi lại các thành viên số liệu vừa nhập để kiểm tra lại từng ô hoặc nhờ bạn nắm rõ công thức trong nhóm chỉnh giúp.',
          en: 'Ask teammates what numbers they entered to recheck cells manually or ask the spreadsheet lead in the group to help restore it.',
          zh: '向成员核实刚录入的数值逐格排查，或请组内熟悉表格公式的同伴帮忙修复。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Mở tính năng Lịch sử phiên bản (Version History) để đối chiếu bản đúng gần nhất và khôi phục lại các ô công thức bị sửa đè.',
          en: 'Open Version History to locate the most recent intact snapshot and restore the overwritten formula cells.',
          zh: '打开在线表格的“版本历史记录”，找到最近一次正常的版本并恢复被误改的公式单元格。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Khôi phục công thức từ lịch sử phiên bản, ghép lại phần dữ liệu mới của cả hai người rồi đặt khóa bảo vệ vùng công thức (Protected Ranges) để tránh lặp lại.',
          en: 'Restore formulas from version history, reconcile both members’ new data entries and lock formula cells using Protected Ranges.',
          zh: '从历史版本恢复公式并保留两人的新增数据录入，随后为公式区域设置保护锁定防止再次误改。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Tái cấu trúc bảng tính cộng tác thành các vùng tách biệt (Nhập liệu thô – Công thức khóa – Ô kiểm tra chéo tự động) kèm quy ước thao tác rõ cho cả nhóm.',
          en: 'Structure collaborative sheets into separated Raw Input, Locked Formula and Automated Cross-Check tabs with clear team editing conventions.',
          zh: '将协同表格规范重构为“原始录入区—锁定公式区—自动交叉校验区”分离结构，并建立团队填写规范。',
        },
      },
    ],
    rationale: {
      vi: 'Cách khắc phục xung đột chỉnh sửa và thiết kế cơ chế phòng ngừa lỗi cộng tác giúp phân biệt rõ mức độ làm chủ công cụ hợp tác số (2.4).',
      en: 'How you recover from editing conflicts and prevent future overwrites clearly differentiates proficiency levels in digital collaboration (2.4).',
      zh: '化解协同编辑冲突并建立防误改结构的能力，清晰体现了数字协作（2.4）的不同熟练度层级。',
    },
  },

  // ================= 2.5 =================
  {
    id: 'dc-2.5-core',
    competencyCode: '2.5',
    domainId: 'D2',
    slot: 'core',
    scenario: {
      vi: 'Trong diễn đàn học tập hoặc nhóm công việc có nhiều độ tuổi và góc nhìn khác nhau, khi xuất hiện một ý kiến chưa chính xác gây tranh luận căng thẳng, bạn thường phản ứng thế nào?',
      en: 'In a multi-generational study forum or workgroup where an inaccurate post sparks heated debate, how do you typically respond?',
      zh: '在成员年龄与背景多元的学习论坛或工作群中，当某条有误观点引发激烈争论时，您通常会如何回应？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Giữ thái độ lịch sự, tạm theo dõi cuộc trao đổi hoặc chỉ nhắn trao đổi riêng với người quen chứ ít khi bình luận vào chủ đề đang căng thẳng.',
          en: 'Stay polite on the sidelines or discuss privately with acquaintances rather than stepping directly into a tense public thread.',
          zh: '保持基本礼貌，先静观讨论或仅私下与熟人交流看法，较少直接介入气氛紧张的公开争论。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Phản hồi nhẹ nhàng, tập trung nêu lại thông tin xác thực kèm đường dẫn nguồn tham khảo rõ ràng mà không phán xét cá nhân.',
          en: 'Reply calmly, sharing accurate facts and a clear reference link while focusing strictly on the topic without personal remarks.',
          zh: '温和得体地回复，仅就事论事列出准确信息与参考出处链接，不做任何针对个人的评价。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Ghi nhận điểm hợp lý trong mối quan tâm của người đăng trước, sau đó bổ sung dẫn chứng khách quan bằng ngôn từ phù hợp bối cảnh thế hệ/văn hóa để hạ nhiệt thảo luận.',
          en: 'Acknowledge valid concerns in their perspective first, then add objective evidence using culturally and generationally respectful phrasing to de-escalate.',
          zh: '先肯定对方出发点中的合理之处，再用兼顾代际与文化差异的委婉措辞补充客观依据，缓和讨论气氛。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Chủ động điều phối cuộc trao đổi quay về khung thảo luận dựa trên bằng chứng, tóm tắt điểm chung và xây dựng quy tắc ứng xử tích cực cho cộng đồng.',
          en: 'Actively moderate the thread back to evidence-based dialogue, synthesize shared takeaways and shape constructive community discussion norms.',
          zh: '主动引导讨论回归循证交流框架，提炼各方共识，并推动建立包容、理性的社群发言准则。',
        },
      },
    ],
    rationale: {
      vi: 'Năng lực 2.5 phát triển từ việc giữ phép lịch sự cơ bản (Bậc 1–2), phản biện văn minh có dẫn chứng (Bậc 3–4) đến điều hòa giao tiếp đa thế hệ – đa văn hóa (Bậc 5–8).',
      en: 'Competency 2.5 grows from basic politeness (Levels 1-2) and respectful fact-sharing (Levels 3-4) to cross-generational moderation and community norms (Levels 5-8).',
      zh: '子能力 2.5 从保持基本礼貌（第1–2级）、理性有据发言（第3–4级）进阶至跨代际沟通调解与社群规范建设（第5–8级）。',
    },
  },
  {
    id: 'dc-2.5-deep',
    competencyCode: '2.5',
    domainId: 'D2',
    slot: 'deep',
    scenario: {
      vi: 'Khi cần gửi thông báo mời phối hợp dự án tới cả nhóm giảng viên/lãnh đạo lớn tuổi lẫn nhóm cộng tác viên sinh viên trẻ, bạn thường điều chỉnh cách viết và kênh gửi ra sao?',
      en: 'When inviting both senior faculty/executives and young student collaborators to a joint initiative, how do you usually handle tone and channels?',
      zh: '当需要同时向资深教师/管理层与年轻学生协作者发送项目合作邀请时，您通常如何处理表达语气与发送渠道？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Soạn một thông báo ngắn gọn với lối diễn đạt quen thuộc thường ngày và gửi chung cho các thành viên để mọi người cùng nắm thông tin.',
          en: 'Write one short announcement in your everyday style and send the same message to everyone so all receive the information.',
          zh: '用日常习惯的表述拟写一段简短通知，统一发给所有相关人员以同步信息。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Soạn email chung có tiêu đề rõ ràng, lời chào trang trọng, lịch sự và trình bày đầy đủ nội dung cốt lõi cho tất cả các bên.',
          en: 'Draft a well-structured formal email with a clear subject line, respectful salutation and complete details suitable for all recipients.',
          zh: '撰写一封标题明确、称呼庄重礼貌、核心要素完整的正式邮件统一发送。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Tùy chỉnh văn phong và kênh theo từng nhóm đối tượng: thư điện tử trang trọng kèm đề cương gửi các thầy cô/lãnh đạo, bản tóm tắt trực quan súc tích trên kênh làm việc của sinh viên.',
          en: 'Tailor channel and style per audience: a formal email with executive outline for senior leaders, and a concise visual action brief on student collaboration channels.',
          zh: '因人制宜调整渠道与文风：向资深学者/领导发送附大纲的正式邮件，在学生协作端发布直观清晰的行动简报。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Thiết kế bộ mẫu truyền thông đa nhóm đối tượng kèm hướng dẫn nghi thức giao tiếp liên thế hệ – đa văn hóa giúp cả dự án phối hợp hài hòa lâu dài.',
          en: 'Create a multi-audience communication guide and coach project members on cross-generational and cross-cultural digital etiquette.',
          zh: '建立多受众沟通模板与跨代际、跨文化数字协作礼仪指引，帮助项目团队长期顺畅配合。',
        },
      },
    ],
    rationale: {
      vi: 'Sự tinh tế khi điều chỉnh chiến lược giao tiếp phù hợp đối tượng, văn hóa và thế hệ là tiêu chí trọng tâm của năng lực 2.5 theo Thông tư 02/2025.',
      en: 'Adapting communication tone and medium to generational and cultural expectations is a core indicator of Competency 2.5.',
      zh: '根据不同代际与文化受众灵活调整沟通媒介与表达分寸，是 02/2025 通告子能力 2.5 的核心要求。',
    },
  },

  // ================= 2.6 =================
  {
    id: 'dc-2.6-core',
    competencyCode: '2.6',
    domainId: 'D2',
    slot: 'core',
    scenario: {
      vi: 'Hiện tại bạn đang quản lý các tài khoản trực tuyến, hồ sơ cá nhân và dấu vết dữ liệu của mình giữa môi trường học tập/công việc với đời sống riêng tư như thế nào?',
      en: 'How do you currently manage your online accounts, profiles and digital footprint across academics/work versus personal life?',
      zh: '目前在学习/工作场景与个人私人生活之间，您是如何管理自己的网络账号、线上档案与数字足迹的？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Sử dụng chung một địa chỉ email và tài khoản mạng xã hội quen thuộc với cài đặt mặc định cho cả việc học tập, công việc lẫn sinh hoạt cá nhân.',
          en: 'Use one familiar email address and social media profile with default visibility settings across study, work and personal activities.',
          zh: '在学习、工作和日常社交中共用同一个常用邮箱与默认隐私设置的社交账号。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Tách riêng email học tập/công việc nghiêm túc với tài khoản giải trí cá nhân và chủ động giới hạn quyền xem các bài đăng riêng tư.',
          en: 'Separate a professional study/work email from personal social accounts and restrict public visibility on private posts.',
          zh: '将正式的学习/工作邮箱与私人娱乐社交账号分开，并对个人生活动态设置可见范围限制。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Xây dựng hồ sơ chuyên môn nhất quán (như LinkedIn, ORCID, trang hồ sơ năng lực), định kỳ tự kiểm tra thông tin hiển thị công khai và thu hồi quyền ứng dụng cũ.',
          en: 'Maintain consistent professional profiles (e.g., LinkedIn, ORCID, portfolio), periodically audit your public search footprint and revoke unused third-party app logins.',
          zh: '主动维护一致的专业数字形象（如 LinkedIn、ORCID 或作品集），定期自查公开搜索足迹并清理闲置第三方授权。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Áp dụng định danh xác thực (chữ ký số, liên kết xác minh chính chủ), quy trình phòng ngừa mạo danh và hướng dẫn quản trị uy tín số cho nhóm/đơn vị.',
          en: 'Apply verifiable identity anchors (digital signatures, verified domain/profile links), anti-impersonation practices and digital-reputation guidance for peers.',
          zh: '运用数字签名或官方认证链接强化可验证身份，建立防冒用应对规范并指导团队维护数字声誉。',
        },
      },
    ],
    rationale: {
      vi: 'Năng lực 2.6 phản ánh mức độ chủ động phân tách danh tính theo bối cảnh, kiểm soát dấu vết dữ liệu và xây dựng uy tín trực tuyến bền vững.',
      en: 'Competency 2.6 reflects how proactively you separate contextual identities, control data trails and curate online reputation.',
      zh: '子能力 2.6 反映按场景区分数字身份、主动管控个人数据足迹与建设长期线上声誉的成熟度。',
    },
  },
  {
    id: 'dc-2.6-deep',
    competencyCode: '2.6',
    domainId: 'D2',
    slot: 'deep',
    scenario: {
      vi: 'Giả sử phát hiện một tài khoản mạng xã hội lấy ảnh và tên của bạn để giả mạo liên hệ người quen, bạn sẽ xử lý theo cách nào sát nhất với kỹ năng hiện tại của mình?',
      en: 'If you discovered a social media account using your photo and name to impersonate you to acquaintances, how would you handle it given your current skills?',
      zh: '假如发现某个社交账号盗用您的照片与姓名仿冒您联系熟人，按您目前的掌握程度会如何处置？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Nhắn tin hoặc gọi điện báo ngay cho người thân, bạn bè biết đó là tài khoản lạ và nhờ người có kinh nghiệm hướng dẫn cách báo cáo.',
          en: 'Message or call close friends and family right away to warn them and ask someone experienced how to report the fake profile.',
          zh: '立刻发消息或打电话提醒亲友那是陌生假账号，并请教有经验的人如何在平台上投诉。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Đăng thông báo cảnh báo công khai trên tài khoản chính chủ của mình và sử dụng chức năng Báo cáo mạo danh (Report Impersonation) của nền tảng.',
          en: 'Post a clear warning on your real account and submit an official impersonation report through the platform’s reporting tool.',
          zh: '在自己的真实账号发布公开防骗提醒，并使用平台的“举报仿冒他人”功能提交投诉。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Chụp lưu đầy đủ bằng chứng (URL, ID tài khoản, mốc thời gian), cảnh báo nhanh qua nhiều kênh tin cậy và gửi yêu cầu xác minh danh tính để gỡ bỏ tài khoản giả.',
          en: 'Capture timestamped URL/ID evidence first, alert key contacts across separate channels and file an ID-verified takedown request.',
          zh: '先完整留存带链接、账号 ID 与时间戳的截图证据，跨渠道通知重要联系人，并提交身份核验申请封禁假号。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Thực hiện trọn quy trình bảo toàn chứng cứ số, xử lý gỡ bỏ, trình báo cơ quan chức năng nếu có dấu hiệu lừa đảo và thiết lập kênh xác thực chính chủ chống giả mạo lâu dài.',
          en: 'Execute a complete incident workflow—evidence preservation, platform takedown, authority reporting if fraud occurs and canonical verification anchors.',
          zh: '执行完整的数字身份应急流程（电子证据固定、平台下架、涉诈报警联动，并建立防伪官方身份核验渠道）。',
        },
      },
    ],
    rationale: {
      vi: 'Khả năng lưu bằng chứng số, sử dụng cơ chế xác minh chính chủ và bảo vệ uy tín cộng đồng giúp định bậc chính xác ở năng lực Quản lý danh tính số (2.6).',
      en: 'Preserving digital evidence, executing verified takedowns and establishing anti-impersonation anchors distinguish higher levels of Competency 2.6.',
      zh: '电子证据留存、实名申诉下架与长期防冒用核验机制，准确区分了数字身份管理（2.6）的进阶水平。',
    },
  },

  // ================= 3.1 =================
  {
    id: 'dc-3.1-core',
    competencyCode: '3.1',
    domainId: 'D3',
    slot: 'core',
    scenario: {
      vi: 'Khi cần tạo một bài thuyết trình hoặc học liệu số kết hợp văn bản phân tích, biểu đồ số liệu và hình ảnh/video minh họa ngắn, hiện bạn thường thực hiện như thế nào?',
      en: 'When creating a digital presentation or learning resource combining text, data charts and short visuals/clips, how do you typically build it today?',
      zh: '当需要制作一份融合分析文字、数据图表和简短音视频素材的数字汇报或学习课件时，您目前通常如何完成？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Soạn nội dung chữ và hình ảnh cơ bản trên mẫu có sẵn của phần mềm quen thuộc, tập trung ghi đầy đủ các thông tin cần trình bày.',
          en: 'Put together text and basic images using a built-in template in a familiar app, focusing on getting all required information onto the pages.',
          zh: '使用熟悉软件中的现成模板排入文字与基础配图，主要确保把需要讲解的信息完整放上去。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Chủ động biên tập ý chính ngắn gọn theo bố cục thống nhất, tự vẽ biểu đồ từ bảng số liệu và kết hợp hình ảnh, âm thanh/video rõ nét.',
          en: 'Structure concise bullet points under a consistent visual theme, generate clean charts from data tables and embed crisp media clips.',
          zh: '按统一版式提炼精炼要点，基于数据表自行生成清晰图表，并嵌入画质良好的图像或音视频素材。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Thiết kế phân cấp thị giác rõ ràng, chọn đúng dạng biểu đồ theo bản chất dữ liệu, bổ sung phụ đề/tương phản màu dễ tiếp cận và tối ưu định dạng xuất tệp.',
          en: 'Design clear visual hierarchy, match chart types to data relationships, ensure accessible contrast/captions and export optimized multi-device formats.',
          zh: '构建清晰视觉层级，按数据关系匹配最佳图表类型，完善字幕与高对比度无障碍设计，并输出多端适配格式。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Xây dựng bộ mẫu thiết kế chuẩn hóa (component/template tái sử dụng, trực quan hóa dữ liệu tương tác và danh mục kiểm tra chất lượng) để cả nhóm cùng sản xuất đồng bộ.',
          en: 'Build a reusable content design system (modular templates, interactive data visuals and quality checklists) for consistent team-wide production.',
          zh: '建立可复用的模块化内容设计体系（标准组件模板、交互式数据可视化与质量核查清单）供团队协同产出。',
        },
      },
    ],
    rationale: {
      vi: 'Năng lực 3.1 đo khả năng tạo lập nội dung đa định dạng từ thao tác trên mẫu cơ bản (Bậc 1–2) đến tư duy trực quan hóa, trợ năng và hệ thống thiết kế (Bậc 5–8).',
      en: 'Competency 3.1 tracks multi-format creation from basic template editing (Levels 1-2) to data visualization, accessibility and reusable design systems (Levels 5-8).',
      zh: '子能力 3.1 衡量从基础模板套用（第1–2级）到多模态可视化、无障碍设计及模块化内容体系建设（第5–8级）的进阶。',
    },
  },
  {
    id: 'dc-3.1-deep',
    competencyCode: '3.1',
    domainId: 'D3',
    slot: 'deep',
    scenario: {
      vi: 'Khi soạn thảo một báo cáo hoặc tài liệu chuyên môn dài khoảng 30–40 trang có nhiều chương mục, bảng biểu để xuất bản PDF hoặc đăng web, bạn thường định dạng tài liệu gốc ra sao?',
      en: 'When formatting a 30-40 page multi-chapter report with tables and figures for PDF or web release, how do you usually structure the master document?',
      zh: '在编排一份 30–40 页、包含多级章节与图表的长篇报告以导出 PDF 或发布网页时，您通常如何处理文档排版结构？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Chỉnh phông chữ, cỡ chữ, in đậm từng tiêu đề thủ công theo mắt nhìn và xuất sang tệp PDF bằng lệnh lưu mặc định.',
          en: 'Format fonts, sizes and bold headings manually section by section and save to PDF using default export settings.',
          zh: '逐段手工调整字体字号与标题加粗样式，最后通过默认保存功能导出为 PDF。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Áp dụng hệ thống kiểu tiêu đề chuẩn (Heading 1, 2, 3), ngắt trang đúng quy cách và tạo bảng Mục lục tự động cập nhật.',
          en: 'Apply structured Heading 1-3 styles, proper page breaks and an automatically generated Table of Contents.',
          zh: '规范套用多级标题样式（Heading 1–3）与分页符，并插入可自动更新的目录。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Đồng bộ toàn bộ Styles văn bản, đánh số hình/bảng tự động, thêm mô tả ảnh (alt-text), tối ưu dung lượng tệp và xuất PDF có cây thư mục (bookmarks) điều hướng.',
          en: 'Standardize document-wide styles, auto-numbered figure/table captions, image alt-text, asset compression and bookmarked accessible PDF output.',
          zh: '统一全局样式集、图表自动编号、图片替代文本（alt-text）与体积优化，并导出带书签导航的规范 PDF。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Thiết lập quy trình biên soạn có cấu trúc một nguồn – đa đích (như Markdown/LaTeX/CMS chuẩn hóa) tự động xuất đồng bộ cả bản Web lẫn bản in chất lượng cao.',
          en: 'Use a structured single-source publishing workflow (e.g., Markdown, LaTeX or structured CMS) generating synchronized web and print-ready editions.',
          zh: '采用结构化单源多端出版流程（如 Markdown/LaTeX/结构化内容系统），自动同步生成网页版与高质量排版 PDF。',
        },
      },
    ],
    rationale: {
      vi: 'Thói quen sử dụng cấu trúc ngữ nghĩa (Styles, alt-text, bookmarks, single-source publishing) phản ánh rõ trình độ phát triển nội dung số bền vững (3.1).',
      en: 'Using semantic document structure, accessibility metadata and multi-format publishing workflows marks advanced mastery of Competency 3.1.',
      zh: '运用语义化样式结构、无障碍元数据与单源多端出版流程，清晰体现了数字内容开发（3.1）的高水平。',
    },
  },

  // ================= 3.2 =================
  {
    id: 'dc-3.2-core',
    competencyCode: '3.2',
    domainId: 'D3',
    slot: 'core',
    scenario: {
      vi: 'Khi có trong tay 3 báo cáo ngành, 1 bảng dữ liệu thống kê mở và một số tài liệu tham khảo rời rạc, bạn thường kết hợp chúng như thế nào để tạo ra bài phân tích mới?',
      en: 'Given three industry reports, an open statistical table and several separate articles, how do you typically combine them to produce a new analysis?',
      zh: '手头有三份行业报告、一张开放统计表和若干分散资料时，您通常会如何整合它们来产出新的分析内容？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Chọn lọc các thông tin phù hợp từ từng tài liệu rồi sắp xếp nối tiếp lại thành một bản tổng hợp cơ bản theo từng mục.',
          en: 'Select relevant excerpts from each source and arrange them sequentially into a basic topic-by-topic summary.',
          zh: '从各份资料中摘选相关信息，按主题顺序汇编成一份基础的汇总材料。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Tự tóm tắt và diễn đạt lại ý chính của các nguồn theo dàn ý thống nhất, đồng thời vẽ lại biểu đồ minh họa phù hợp với câu chuyện mới.',
          en: 'Summarize and rewrite key points in your own words under a unified outline, redrawing a clean chart tailored to the new focus.',
          zh: '按照统一大纲用自己的语言归纳改写各来源要点，并围绕新主题重新绘制配套图表。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Quy đổi các nguồn số liệu về cùng đơn vị/kỳ so sánh, đối chiếu khoảng trống thực tiễn để xây dựng khung phân tích mới có nhận định và đề xuất riêng.',
          en: 'Harmonize units and timeframes across datasets, contrast contextual gaps and synthesize a new analytical framework with actionable takeaways.',
          zh: '统一不同数据源的统计口径与时间维度，对比现实差异，重构出带有独立见解与行动建议的新分析框架。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Tích hợp dữ liệu đa nguồn thành mô hình hoặc bảng điều khiển (dashboard) tương tác có thể cập nhật, tái sử dụng và hướng dẫn nhóm cùng khai thác mở rộng.',
          en: 'Fuse multi-source open data into an updatable interactive dashboard or model and guide peers in extending the new knowledge asset.',
          zh: '将多源数据深度融合为可动态更新、可复用的交互式看板或分析模型，并指导团队持续拓展应用。',
        },
      },
    ],
    rationale: {
      vi: 'Năng lực 3.2 ghi nhận bước tiến từ gom nhặt thông tin (Bậc 1–2), biên tập tổng hợp mạch lạc (Bậc 3–4) đến chuẩn hóa dữ liệu liên nguồn để kiến tạo sản phẩm tri thức mới (Bậc 5–8).',
      en: 'Competency 3.2 tracks growth from basic compilation (Levels 1-2) and coherent synthesis (Levels 3-4) to cross-dataset harmonization and original knowledge artifacts (Levels 5-8).',
      zh: '子能力 3.2 记录了从基础资料汇编（第1–2级）、结构化改写整合（第3–4级）到跨源口径融合与原创知识产品构建（第5–8级）的过程。',
    },
  },
  {
    id: 'dc-3.2-deep',
    competencyCode: '3.2',
    domainId: 'D3',
    slot: 'deep',
    scenario: {
      vi: 'Khi cần chuyển đổi một tài liệu nghiên cứu chuyên sâu nhiều thuật ngữ thành tài liệu hướng dẫn dễ tiếp cận cho người mới bắt đầu, bạn thường triển khai ở mức độ nào?',
      en: 'When adapting a dense, jargon-heavy research document into accessible learning material for beginners, how do you typically approach the redesign?',
      zh: '当需要将一份术语密集的专业研究文献转化为适合初学者理解的入门资料时，您通常会如何开展重构？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Lược bớt các phần công thức phức tạp và giữ lại những đoạn kết luận chính để người đọc nắm thông tin tổng quát.',
          en: 'Trim complex formula sections and keep the main conclusion paragraphs so readers get a general overview.',
          zh: '删减复杂的公式推导章节，保留主要结论段落供读者了解大致内容。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Diễn đạt lại nội dung cốt lõi bằng ngôn từ đời thường, dễ hiểu và bổ sung thêm ví dụ minh họa thực tế gần gũi.',
          en: 'Rewrite core concepts in plain everyday language and add relatable real-world examples.',
          zh: '用通俗易懂的日常语言重新阐释核心概念，并补充贴近实际的案例说明。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Tái cấu trúc thành sơ đồ trực quan/infographic, thẻ giải nghĩa thuật ngữ và tình huống thực hành ngắn mà vẫn bảo toàn tính chính xác khoa học cùng nguồn gốc.',
          en: 'Transform findings into visual diagrams/infographics, glossary cards and mini practice cases while preserving scientific accuracy and citations.',
          zh: '将内容重构为直观信息图、术语释义卡与微练习情境，在降低理解门槛的同时严守科学准确性与文献出处。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Thiết kế bộ học liệu đa phương thức (tóm tắt trực quan -> mô phỏng tương tác để người học tự trải nghiệm cơ chế -> liên kết tài liệu gốc) và chia sẻ quy trình chuyển thể.',
          en: 'Design a multi-modal learning kit (visual hook -> interactive simulation to explore the mechanism -> primary source links) and share the adaptation framework.',
          zh: '打造多模态分层学习包（视觉导览 -> 可动手体验机制的交互模拟 -> 原始文献拓展）并向同行分享改编方法。',
        },
      },
    ],
    rationale: {
      vi: 'Tái tạo nội dung số ở bậc cao thể hiện qua năng lực chuyển đổi linh hoạt hình thức biểu đạt phù hợp người học mới mà vẫn giữ vững tính chuẩn xác của tri thức gốc.',
      en: 'Advanced content re-elaboration adapts format and pedagogical structure to new audiences without losing core rigor.',
      zh: '高阶数字内容重构体现在针对受众认知特点灵活转换表达模态，同时完整保留核心知识严谨性。',
    },
  },

  // ================= 3.3 =================
  {
    id: 'dc-3.3-core',
    competencyCode: '3.3',
    domainId: 'D3',
    slot: 'core',
    scenario: {
      vi: 'Khi tìm hình ảnh, biểu tượng (icons), phông chữ hoặc đoạn mã nguồn trên mạng để đưa vào một sản phẩm công bố rộng rãi hoặc dự án có yếu tố thương mại, bạn thường xử lý bản quyền thế nào?',
      en: 'When sourcing online images, icons, fonts or code snippets for a public publication or commercial project, how do you usually handle copyright and licenses?',
      zh: '在为公开发布的作品或带有商业性质的项目选用网上的图片、图标、字体或代码片段时，您通常如何处理版权与许可？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Ưu tiên dùng các mẫu, hình ảnh tích hợp sẵn trong phần mềm đang sử dụng hoặc hỏi lại người phụ trách trước khi lấy tư liệu từ trang web bên ngoài.',
          en: 'Stick mainly to built-in assets inside your editing software or check with a supervisor before taking materials from external websites.',
          zh: '主要使用创作软件自带的内置图库素材，若需使用外部网页素材则先向负责人确认。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Tìm tải tư liệu từ các kho học liệu/hình ảnh mở cho phép dùng miễn phí và ghi tên tác giả theo đúng hướng dẫn trên trang cung cấp.',
          en: 'Download assets from reputable free-to-use repositories and credit the creator according to the platform’s instructions.',
          zh: '专门从声明免费开放的正规素材库获取资源，并按网站要求规范注明原作者署名。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Đọc kỹ điều khoản từng loại giấy phép: phân biệt rõ nhãn Phi thương mại (như CC BY-NC) hay điều kiện mã nguồn mở (MIT, GPL) để chỉ dùng tài nguyên hợp lệ và lưu danh mục ghi công.',
          en: 'Inspect exact license clauses—distinguishing Non-Commercial (CC BY-NC) or open-source terms (MIT, GPL)—to ensure commercial compatibility and log attributions.',
          zh: '逐项核查具体许可条款（区分 CC BY-NC 非商用限制及 MIT、GPL 等开源协议边界），确保合规兼容并建立素材署名台账。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Thiết lập quy trình rà soát bản quyền tài nguyên số (danh mục giấy phép thành phần/SBOM) cho cả dự án và tư vấn khung cấp phép đầu ra phù hợp cho đơn vị.',
          en: 'Establish a project-wide license compliance review (asset inventory / SBOM) and structure appropriate outbound licensing policies for your team.',
          zh: '建立项目级数字资产许可审查与物料清单（SBOM）机制，并为团队自有成果制定科学的对外授权策略。',
        },
      },
    ],
    rationale: {
      vi: 'Năng lực 3.3 tiến triển từ nhận thức tôn trọng bản quyền cơ bản (Bậc 1–2), sử dụng kho tài nguyên miễn phí hợp lệ (Bậc 3–4) đến thẩm định tính tương thích giấy phép phức hợp (Bậc 5–8).',
      en: 'Competency 3.3 progresses from basic copyright awareness (Levels 1-2) and free-repo attribution (Levels 3-4) to auditing license compatibility and governance (Levels 5-8).',
      zh: '子能力 3.3 从基础版权意识（第1–2级）、合规使用免费库（第3–4级）进阶至复合项目许可证兼容性审查与治理（第5–8级）。',
    },
  },
  {
    id: 'dc-3.3-deep',
    competencyCode: '3.3',
    domainId: 'D3',
    slot: 'deep',
    scenario: {
      vi: 'Khi bạn tự biên soạn xong một bộ tài liệu, mẫu bảng tính hoặc bộ dữ liệu và muốn chia sẻ mở lên mạng cho cộng đồng sử dụng lại có ghi nguồn, bạn thường quy định quyền sử dụng như thế nào?',
      en: 'When releasing your own guide, template or dataset online for the community to reuse with credit, how do you typically specify usage permissions?',
      zh: '当您完成一套原创资料、模板或数据集并希望公开分享供他人署名复用时，您通常如何设定授权使用说明？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Ghi tên mình trên tài liệu kèm lời nhắn ngắn gọn mong người đọc ghi rõ nguồn khi chia sẻ lại, chưa gắn mã giấy phép chuẩn hóa.',
          en: 'Put your name on the file with a brief note asking readers to credit you when reposting, without attaching a formal license code.',
          zh: '在资料上署好姓名并附一句简短说明请转载者注明出处，尚未采用标准化的开源或知识共享许可证。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Tra cứu và gắn một nhãn giấy phép mở phổ biến (như Creative Commons CC BY hoặc MIT cho mã nguồn) ở trang đầu để người dùng biết phạm vi được phép sử dụng.',
          en: 'Look up and attach a recognized open license label (such as Creative Commons CC BY or MIT for code) on the cover or README.',
          zh: '查阅并在封面或说明页标注通用的开放许可证标识（如知识共享 CC BY 或开源 MIT 协议），明确允许使用的范围。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Đối chiếu kỹ các tổ hợp điều khoản (cho phép thương mại hay không, có yêu cầu Chia sẻ tương tự như CC BY-SA 4.0 không) và đính kèm đường dẫn văn bản pháp lý chuẩn.',
          en: 'Compare exact license conditions (commercial rights, ShareAlike reciprocity such as CC BY-SA 4.0) and link directly to the canonical license deed.',
          zh: '细致权衡具体许可条款组合（是否允许商用、是否要求相同方式共享如 CC BY-SA 4.0），并附上官方标准协议链接。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Công bố kèm metadata giấy phép máy đọc được, đoạn mẫu trích dẫn sao chép nhanh cho người tái sử dụng và xây dựng hướng dẫn phát hành tài nguyên mở cho đơn vị.',
          en: 'Publish with machine-readable license metadata, copy-ready attribution snippets for reusers and institutional open-licensing guidelines.',
          zh: '发布时嵌入机器可读的许可元数据与一键复制的标准引用示例，并为团队或机构制定开放资源授权指引。',
        },
      },
    ],
    rationale: {
      vi: 'Cách thiết lập giấy phép đầu ra cho sản phẩm của chính mình cho thấy độ hiểu sâu về hệ thống quyền sở hữu trí tuệ và học liệu/mã nguồn mở (3.3).',
      en: 'How clearly you license your own digital outputs reflects your practical command of intellectual property and open-licensing systems (3.3).',
      zh: '为自有数字成果设定对外许可的规范程度，直观反映了运用知识产权与开放许可体系（3.3）的实际水准。',
    },
  },

  // ================= 3.4 =================
  {
    id: 'dc-3.4-core',
    competencyCode: '3.4',
    domainId: 'D3',
    slot: 'core',
    scenario: {
      vi: 'Khi gặp một công việc lặp đi lặp lại hằng tuần như phải làm sạch định dạng và gộp số liệu từ 20 tệp bảng tính có cùng cấu trúc cột, hiện bạn thường giải quyết thế nào?',
      en: 'When facing a recurring weekly task such as cleaning formats and merging numbers from 20 identically structured spreadsheets, how do you currently handle it?',
      zh: '面对每周重复出现的规律性任务（例如将 20 份列结构相同的表格统一格式并汇总数据），您目前通常如何处理？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Mở từng tệp để kiểm tra, sao chép sang bảng tổng hợp và tính toán bằng các thao tác quen thuộc hoặc hàm cộng, trung bình cơ bản (SUM, AVERAGE).',
          en: 'Open each file to check rows, copy-paste into a summary sheet and use basic familiar formulas such as SUM and AVERAGE.',
          zh: '逐个打开文件检查并复制粘贴到汇总表，使用熟悉的求和、平均值（SUM、AVERAGE）等基础函数完成统计。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Thiết kế sẵn tệp bảng mẫu có công thức điều kiện/tham chiếu (như IF, SUMIFS, XLOOKUP) và quy tắc kiểm tra dữ liệu nhập (Data Validation) để giảm thao tác tay.',
          en: 'Set up a structured template with conditional/lookup formulas (IF, SUMIFS, XLOOKUP) and Data Validation rules to cut manual work.',
          zh: '预先搭建包含条件与查找函数（IF、SUMIFS、XLOOKUP）及数据有效性校验的模板表，大幅减少手工操作。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Xây dựng luồng tự động hóa hoặc viết kịch bản lệnh (Power Query, Apps Script, Python...) tự đọc cả thư mục, chuẩn hóa dữ liệu và hướng dẫn đồng nghiệp cùng chạy được.',
          en: 'Build an automated workflow or script (Power Query, Apps Script or Python) that ingests the whole folder, cleans rows and can be run by teammates.',
          zh: '编写自动化查询或脚本（如 Power Query、Apps Script 或 Python）自动批量读取目录、清洗合并，并教会同伴复用。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Phát triển mô-đun chương trình có cấu trúc kèm kiểm thử tự động (tests), ghi nhận nhật ký dòng lỗi, đặt lịch chạy định kỳ và tài liệu hóa thành công cụ chung cho đơn vị.',
          en: 'Develop a modular program with automated validation tests, error logging, scheduled execution and clear documentation for organization-wide reuse.',
          zh: '开发带自动校验测试、异常日志记录与定时调度的模块化程序，并配套说明文档沉淀为团队级标准工具。',
        },
      },
    ],
    rationale: {
      vi: 'Năng lực 3.4 theo Thông tư 02/2025 bao quát toàn dải từ lập chuỗi bước/công thức cơ bản (Bậc 1–2), tự động hóa bảng tính/low-code (Bậc 3–4) đến lập trình phần mềm có kiểm thử (Bậc 5–8).',
      en: 'Competency 3.4 spans from basic step-by-step formulas (Levels 1-2) and structured templates/workflows (Levels 3-4) to maintainable tested scripts and software (Levels 5-8).',
      zh: '02/2025 通告中的子能力 3.4 涵盖从基础分步公式（第1–2级）、条件模板与工作流（第3–4级）到可测试模块化程序开发（第5–8级）的完整光谱。',
    },
  },
  {
    id: 'dc-3.4-deep',
    competencyCode: '3.4',
    domainId: 'D3',
    slot: 'deep',
    scenario: {
      vi: 'Khi một bảng công thức phức tạp, quy trình tự động hóa hoặc đoạn mã bạn đang dùng không báo lỗi dừng nhưng lại cho ra con số sai ở vài trường hợp đặc biệt, bạn thường làm gì?',
      en: 'When a complex formula sheet, automated workflow or script runs without crashing yet produces wrong numbers on certain edge inputs, what do you usually do?',
      zh: '当您使用的复杂表格公式、自动化流程或代码没有报错中断，但在某些特殊数据下算出了错误结果时，您通常会怎么做？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Rà lại bằng mắt các ô nghi ngờ, tạm tính thủ công cho những dòng đặc biệt đó hoặc nhờ người rành công thức/lập trình trong nhóm kiểm tra giúp.',
          en: 'Scan likely cells visually, handle those special rows manually for the time being or ask a more technical teammate to inspect the logic.',
          zh: '人工浏览检查可疑位置，对特殊行暂时改用手工核算，或请团队里擅长公式/编程的伙伴帮忙查看。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Thử đưa vào một mẫu dữ liệu nhỏ đã biết trước kết quả đúng để đối chiếu từng bước tính trung gian xem sai lệch bắt đầu từ khâu nào.',
          en: 'Feed in a small test sample with a known correct answer and check intermediate steps one by one to see where the calculation diverges.',
          zh: '输入一组已知正确结果的小样本测试数据，逐步核对中间计算结果，定位开始出现偏差的环节。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Cô lập từng hàm/khối lệnh, kiểm tra có hệ thống các trường hợp biên (ô trống, số 0, số âm, sai kiểu dữ liệu), sửa tận gốc điều kiện logic và lưu bộ mẫu kiểm thử.',
          en: 'Isolate the specific function/step, systematically test boundary cases (nulls, zeros, negatives, data types), fix the root logic and save regression test cases.',
          zh: '隔离具体函数或逻辑块，系统测试各类边界情况（空值、零值、负数、数据类型转换），修复根因并保留回归测试集。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Tái cấu trúc thành các mô-đun độc lập dễ kiểm định, gắn chốt kiểm tra điều kiện bất biến tự động (assertions/CI) và xây dựng quy chuẩn rà soát logic cho nhóm.',
          en: 'Refactor logic into modular verifiable functions with automated assertions/CI checks and establish peer code/formula review standards for the team.',
          zh: '将逻辑重构为独立可验证的模块化函数，嵌入自动化断言校验（Assertions/CI），并建立团队逻辑与代码评审规范。',
        },
      },
    ],
    rationale: {
      vi: 'Cách tiếp cận khi gỡ lỗi logic (từ kiểm tra trực quan đến cô lập trường hợp biên và kiểm thử tự động) giúp đo lường chính xác chiều sâu tư duy thuật toán (3.4).',
      en: 'Your debugging habits—from visual checks and sample tracing to boundary isolation and automated assertions—accurately reflect computational thinking depth (3.4).',
      zh: '排查逻辑偏差的方式（从直观核对、小样本追踪到边界隔离与自动化断言），精准反映了计算与编程思维（3.4）的深度。',
    },
  },
];
