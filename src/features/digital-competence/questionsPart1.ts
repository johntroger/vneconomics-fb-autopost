/**
 * Ngân hàng câu hỏi tình huống Đánh giá Năng lực số (Phần 1: Miền I, II, III — 13 năng lực x 2 câu = 26 câu).
 * Mỗi câu hỏi gồm 4 phương án hành vi phân bậc rõ ràng:
 * - tierWeight 1 (Bậc 1-2 Cơ bản): Thụ động / thao tác sơ sài / thiếu kiểm chứng
 * - tierWeight 2 (Bậc 3-4 Trung cấp): Thực hiện đúng quy trình chuẩn cho tác vụ quen thuộc
 * - tierWeight 3 (Bậc 5-6 Nâng cao): Vận dụng linh hoạt, tối ưu đa chiều và hỗ trợ được nhóm
 * - tierWeight 4 (Bậc 7-8 Chuyên sâu): Thiết kế quy trình hệ thống, giải quyết bài toán đa yếu tố và chuẩn hóa cho tập thể
 * Thứ tự hiển thị 4 phương án sẽ được xáo trộn tất định theo phiên làm bài để tránh đoán vị trí.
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
      vi: 'Bạn cần tìm báo cáo thống kê chính thức định dạng PDF về kinh tế số Việt Nam giai đoạn gần nhất để làm tiểu luận hoặc báo cáo chuyên môn. Bạn thực hiện tìm kiếm như thế nào?',
      en: 'You need official PDF statistical reports on the digital economy for an academic paper or analytical brief. How do you conduct your search?',
      zh: '您需要查找最新的数字经济官方 PDF 统计报告用于撰写论文或专业简报，您会如何开展检索？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Gõ vài từ khóa chung vào ô tìm kiếm và mở ngay 1–2 đường link đầu tiên hiện ra trên trang kết quả.',
          en: 'Type a few broad keywords into a search box and open the first one or two links that appear.',
          zh: '在搜索框输入几个宽泛词语，直接点击排在最前面的一两个链接查看。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Kết hợp cụm từ khóa chính xác trong ngoặc kép với toán tử filetype:pdf và lọc thời gian trong 1–2 năm gần đây.',
          en: 'Combine exact quoted phrases with the filetype:pdf operator and filter results to the past 1–2 years.',
          zh: '使用双引号精确匹配核心短语，配合 filetype:pdf 算符并将时间筛选限制在近一两年内。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Phối hợp toán tử site: (.gov.vn, tổ chức quốc tế), filetype:pdf, từ khóa đồng nghĩa song ngữ và lưu bộ truy vấn mẫu cho nhóm cùng dùng.',
          en: 'Combine site: domains, filetype:pdf and bilingual synonyms, then document reusable query strings for teammates.',
          zh: '组合权威域名限定（site:）、文件类型算符与双语同义词检索，并将高效检索式整理共享给团队。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Thiết lập quy trình thu thập đa nguồn (cổng dữ liệu mở, cơ sở dữ liệu học thuật, cảnh báo tự động) kèm bộ tiêu chí lọc có cấu trúc cho cả dự án.',
          en: 'Design a structured multi-source retrieval workflow across open-data portals, academic indexes and automated alerts for the project.',
          zh: '构建覆盖开放数据门户、学术数据库与自动订阅提醒的系统化检索流程，并制定项目级筛选规范。',
        },
      },
    ],
    rationale: {
      vi: 'Năng lực 1.1 phân biệt người tìm kiếm tự phát với người biết thiết kế, tinh chỉnh chiến lược truy vấn có cấu trúc và hướng dẫn tập thể.',
      en: 'Competency 1.1 distinguishes ad-hoc keyword typing from structured query design and systematic retrieval workflows.',
      zh: '能力 1.1 区分了随意输入关键词的初级检索与结构化检索策略设计及流程化获取能力。',
    },
  },
  {
    id: 'dc-1.1-deep',
    competencyCode: '1.1',
    domainId: 'D1',
    slot: 'deep',
    scenario: {
      vi: 'Khi tìm tài liệu cho một chủ đề đa ngành mới, kết quả trả về bị nhiễu bởi hàng loạt bài quảng cáo thương mại trùng từ khóa. Bạn điều chỉnh chiến lược ra sao?',
      en: 'While researching an emerging interdisciplinary topic, your search results are flooded with commercial ads sharing the same keywords. How do you adapt?',
      zh: '在调研一个新兴跨学科课题时，搜索结果被大量包含相同关键词的商业推广页面淹没，您会如何调整策略？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Cuộn qua nhiều trang kết quả để đọc lướt tiêu đề cho đến khi tình cờ gặp bài viết có vẻ ít quảng cáo.',
          en: 'Scroll through several pages skimming titles until stumbling upon an article that looks less promotional.',
          zh: '不断翻页浏览标题，凭感觉寻找看起来广告较少的内容。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Thêm dấu trừ (-) để loại bỏ các từ khóa thương mại phổ biến và chuyển sang tìm trên Google Scholar hoặc cổng học thuật.',
          en: 'Use minus (-) operators to exclude commercial terms and switch to Google Scholar or academic portals.',
          zh: '使用减号（-）排除常见商业促销词，并切换到学术搜索引擎或专业数据库检索。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Phân tích thuật ngữ chuyên ngành chuẩn từ một bài tổng quan uy tín, dùng truy vết trích dẫn ngược/xuôi để mở rộng đúng mạch tài liệu gốc.',
          en: 'Extract canonical terminology from a peer-reviewed review paper and use forward/backward citation chaining to locate core sources.',
          zh: '从权威综述文献中提炼规范学术术语，并利用引文追溯与施引文献链精准扩展核心资料。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Xây dựng bản đồ từ khóa phân tầng (taxonomy), kết hợp truy vấn Boolean trên nhiều kho dữ liệu chuyên biệt và chuẩn hóa thành hướng dẫn tra cứu cho nhóm.',
          en: 'Build a domain keyword taxonomy with Boolean queries across specialized repositories and publish a repeatable search protocol.',
          zh: '构建领域分层术语表，跨专业数据库设计布尔检索矩阵，并沉淀为团队可复用的标准检索手册。',
        },
      },
    ],
    rationale: {
      vi: 'Ở bậc cao của 1.1, người học biết điều chỉnh linh hoạt chiến lược tìm kiếm khi bối cảnh nhiễu và hệ thống hóa quy trình tìm kiếm.',
      en: 'Higher levels of 1.1 require dynamically adapting search strategies under noisy conditions and systematizing discovery.',
      zh: '能力 1.1 的高阶水平要求在强干扰情境下动态重构检索策略并形成体系化方法。',
    },
  },

  // ================= 1.2 =================
  {
    id: 'dc-1.2-core',
    competencyCode: '1.2',
    domainId: 'D1',
    slot: 'core',
    scenario: {
      vi: 'Trên mạng xã hội lan truyền một biểu đồ tăng trưởng kinh tế rất ấn tượng kèm số liệu gây sốc nhưng chỉ ghi chung chung "Nguồn: Tổng hợp". Bạn xử lý thông tin này thế nào trước khi trích dẫn?',
      en: 'A viral social media chart shows striking economic figures citing only "Source: Compiled". How do you handle it before citing?',
      zh: '社交媒体上热传一张数据惊人的经济增长图表，但仅笼统标注“来源：综合整理”。在引用前您会如何处理？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Nếu biểu đồ trình bày đẹp và được nhiều trang lớn chia sẻ lại thì có thể tin tưởng đưa vào bài viết.',
          en: 'If the chart looks polished and is widely reposted by popular pages, include it directly in your draft.',
          zh: '如果图表设计专业且被多个大号转发，就直接采信并放入自己的报告中。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Tìm lại bài báo hoặc thông cáo gốc của cơ quan thống kê để kiểm tra xem con số trên biểu đồ có khớp hay không.',
          en: 'Search for the original press release or statistical agency report to verify whether the numbers match.',
          zh: '检索官方统计机构或原始报道，核对图表中的具体数值是否与原始发布一致。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Truy nguyên bộ dữ liệu gốc, kiểm tra định nghĩa chỉ tiêu, kỳ tính toán, tỷ lệ trục đồ thị xem có bị cắt cúp gây hiểu lầm không.',
          en: 'Trace the primary dataset, audit metric definitions, time windows and axis scaling for visual distortion or bias.',
          zh: '追溯原始数据集，核查指标口径、统计周期及坐标轴比例是否存在截断误导或抽样偏差。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Tái tính toán từ dữ liệu thô chính thức, đối chiếu đa nguồn độc lập và thiết lập quy tắc kiểm định bằng chứng dữ liệu cho cả nhóm biên tập.',
          en: 'Recompute figures from raw official data, triangulate independent series and establish a fact-checking rubric for your team.',
          zh: '基于官方原始微观数据重新核算并跨独立信源交叉验证，同时为团队制定数据证据审核清单。',
        },
      },
    ],
    rationale: {
      vi: 'Năng lực 1.2 đòi hỏi tư duy phê phán đối với cả độ tin cậy của nguồn lẫn phương pháp biểu diễn dữ liệu.',
      en: 'Competency 1.2 requires critical evaluation of both source provenance and methodological or visual framing.',
      zh: '能力 1.2 强调对信源权威性、统计口径及图表呈现方式的批判性核验。',
    },
  },
  {
    id: 'dc-1.2-deep',
    competencyCode: '1.2',
    domainId: 'D1',
    slot: 'deep',
    scenario: {
      vi: 'Hai báo cáo nghiên cứu cùng chủ đề đưa ra hai kết luận trái ngược nhau về hiệu quả chuyển đổi số của doanh nghiệp nhỏ. Cách tiếp cận nào thể hiện năng lực thẩm định tốt nhất?',
      en: 'Two reports on the same topic reach opposite conclusions about SME digital transformation outcomes. Which approach best reflects strong evaluation?',
      zh: '两份同主题研究报告对中小企业数字化转型成效得出了截然相反的结论，哪种做法最能体现高水平评估能力？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Chọn báo cáo nào có kết luận phù hợp hơn với quan điểm ban đầu mà bạn đang muốn chứng minh.',
          en: 'Pick whichever report aligns better with the argument you originally intended to make.',
          zh: '直接选用结论更符合自己预设观点的那份报告作为依据。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Ưu tiên báo cáo có ngày xuất bản mới hơn và do tổ chức có tên tuổi quen thuộc hơn phát hành.',
          en: 'Prefer the more recently published report issued by the more recognizable organization.',
          zh: '优先采用发布时间更新、发布机构知名度更高的那份报告。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'So sánh cỡ mẫu, phương pháp chọn mẫu, biến đo lường và xung đột lợi ích tài trợ của cả hai báo cáo để lý giải nguyên nhân khác biệt.',
          en: 'Compare sample sizes, sampling design, measurement variables and funding conflicts across both reports to explain the divergence.',
          zh: '对比两份报告的样本量、抽样方法、变量定义及资助方利益冲突，剖析结论分歧的成因。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Tổng hợp ma trận trọng số bằng chứng theo chất lượng phương pháp luận, phân tích độ nhạy và hướng dẫn nhóm trình bày khách quan giới hạn của từng nguồn.',
          en: 'Synthesize an evidence-quality matrix weighted by methodology, assess sensitivity and guide the team in transparent limitation reporting.',
          zh: '建立按方法论质量加权的证据评估矩阵，开展稳健性对比，并指导团队客观呈现各信源边界条件。',
        },
      },
    ],
    rationale: {
      vi: 'Thẩm định nâng cao và chuyên sâu (Bậc 5–8) phân tích tận gốc phương pháp tạo dữ liệu và xung đột lợi ích thay vì chỉ nhìn bề nổi.',
      en: 'Advanced evaluation (Levels 5–8) audits underlying methodology, sampling bias and sponsorship rather than surface cues.',
      zh: '高阶信息评估（第5–8级）深入审视抽样方法、测量口径与潜在利益冲突，而非仅看表面声望。',
    },
  },

  // ================= 1.3 =================
  {
    id: 'dc-1.3-core',
    competencyCode: '1.3',
    domainId: 'D1',
    slot: 'core',
    scenario: {
      vi: 'Bạn làm việc với hàng trăm tệp tài liệu, bảng dữ liệu và bản nháp qua nhiều tháng. Bạn tổ chức lưu trữ như thế nào để luôn tìm lại được đúng phiên bản trong vài giây?',
      en: 'You handle hundreds of documents, datasets and drafts across several months. How do you organize storage so the right version is retrievable in seconds?',
      zh: '在数月内处理上百份文档、数据表与草稿时，您如何组织存储以确保几秒内就能找回准确版本？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Lưu hầu hết tệp ngoài màn hình Desktop hoặc thư mục Downloads với tên mặc định như "BaoCao_final_moi2.docx".',
          en: 'Save most files on the Desktop or Downloads folder using ad-hoc names like "Report_final_new2.docx".',
          zh: '将大部分文件留在桌面或下载文件夹中，使用“报告_最终版2.docx”之类的临时名称。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Chia thư mục theo môn học hoặc dự án và đặt tên tệp có ngày tháng, chủ đề rõ ràng kèm một bản sao trên đám mây.',
          en: 'Group folders by course or project, use clear date-topic filenames and keep a cloud backup copy.',
          zh: '按课程或项目分类建立文件夹，采用“日期+主题”规范命名并同步一份云端备份。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Áp dụng quy chuẩn cây thư mục thống nhất, đánh số phiên bản ngữ nghĩa, gắn thẻ metadata/Zotero và thực hiện sao lưu quy tắc 3-2-1.',
          en: 'Enforce a standardized folder taxonomy, semantic versioning, metadata/reference tags and a 3-2-1 backup strategy.',
          zh: '执行统一目录分类、语义化版本号与文献元数据标签管理，并落实 3-2-1 多介质备份策略。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Thiết kế kiến trúc kho tri thức và vòng đời dữ liệu (phân tách dữ liệu thô bất biến, dữ liệu xử lý, nhật ký thay đổi, phân quyền truy cập) cho toàn nhóm.',
          en: 'Architect a team data-lifecycle repository separating immutable raw data, processed outputs, changelogs and access controls.',
          zh: '为团队设计数据全生命周期仓库架构（隔离只读原始数据、处理产出、变更日志与分级权限）。',
        },
      },
    ],
    rationale: {
      vi: 'Năng lực 1.3 đo khả năng tổ chức dữ liệu trong môi trường có cấu trúc bền vững và có khả năng mở rộng cho tập thể.',
      en: 'Competency 1.3 measures structured organization, versioning discipline and scalable repository governance.',
      zh: '能力 1.3 衡量在结构化环境中规范组织、版本控制及可扩展数据治理的能力。',
    },
  },
  {
    id: 'dc-1.3-deep',
    competencyCode: '1.3',
    domainId: 'D1',
    slot: 'deep',
    scenario: {
      vi: 'Khi tiếp nhận một bộ dữ liệu khảo sát lớn từ đối tác để phân tích, bước đầu tiên bạn thực hiện trong quy trình quản lý dữ liệu là gì?',
      en: 'When receiving a large survey dataset from a partner for analysis, what is your first data-management step?',
      zh: '接收合作方提供的大型调研数据集准备分析时，您在数据管理上的第一步做法是什么？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Mở thẳng tệp gốc lên để sửa, xóa các dòng lỗi và lưu đè trực tiếp lên chính tệp đó.',
          en: 'Open the original file directly, edit or delete faulty rows and overwrite the same file.',
          zh: '直接打开原始文件修改或删除异常行，并覆盖保存原文件。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Tạo một bản sao làm việc riêng để giữ nguyên tệp dữ liệu gốc phòng khi cần đối chiếu lại.',
          en: 'Create a separate working copy so the original raw file stays untouched for future reference.',
          zh: '先复制一份工作副本进行分析修改，保留原始数据文件不动以便日后核对。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Lưu trữ bản gốc ở chế độ chỉ đọc kèm mã kiểm tra toàn vẹn, lập từ điển biến (data dictionary) và ghi lại mọi bước làm sạch.',
          en: 'Lock the raw file read-only with a checksum, document a data dictionary and log every cleaning transformation.',
          zh: '将原始数据设为只读并记录校验值，建立变量数据字典，完整记录每一步清洗转换逻辑。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Thiết lập pipeline dữ liệu tái lập được (reproducible schema, kiểm tra lược đồ tự động, phân vùng dữ liệu định danh và nhật ký kiểm toán) cho tổ chức.',
          en: 'Implement a reproducible data pipeline with automated schema validation, PII partitioning and audit trails.',
          zh: '搭建可复现的数据治理管线，配置自动模式校验、隐私字段隔离存储与全流程审计日志。',
        },
      },
    ],
    rationale: {
      vi: 'Bảo toàn dữ liệu gốc bất biến và lập tài liệu cấu trúc (data dictionary/lineage) là dấu hiệu cốt lõi của quản trị dữ liệu bậc cao.',
      en: 'Preserving immutable raw data alongside data dictionaries and reproducible lineage defines advanced data management.',
      zh: '保持原始数据不可篡改并建立数据字典与可追溯血缘，是高阶数据管理的核心标志。',
    },
  },

  // ================= 2.1 =================
  {
    id: 'dc-2.1-core',
    competencyCode: '2.1',
    domainId: 'D2',
    slot: 'core',
    scenario: {
      vi: 'Nhóm dự án của bạn gồm các thành viên lệch múi giờ, vừa cần chốt quyết định chính thức có lưu vết, vừa cần xử lý sự cố khẩn cấp. Bạn chọn phương tiện giao tiếp thế nào?',
      en: 'Your project team spans time zones and needs both formal traceable decisions and urgent incident alerts. How do you choose communication channels?',
      zh: '跨时区项目组既需要留痕确认正式决策，又需要应对突发紧急故障，您会如何配置数字沟通方式？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Nhắn toàn bộ mọi việc vào chung một nhóm chat duy nhất bất kể giờ giấc hay mức độ quan trọng.',
          en: 'Send everything into one single group chat thread regardless of urgency or time zone.',
          zh: '无论事项轻重缓急或时区差异，把所有内容都发在同一个聊天群里。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Dùng email cho các thông báo quyết định quan trọng và dùng ứng dụng nhắn tin nhanh cho trao đổi ngắn hằng ngày.',
          en: 'Use email for formal decision notices and instant messaging for quick day-to-day coordination.',
          zh: '使用电子邮件发送重要正式决议，使用即时通讯工具处理日常简短沟通。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Phối hợp rõ quy ước kênh: tài liệu/bảng công việc bất đồng bộ cho thảo luận lệch múi giờ, email chốt mốc và kênh cảnh báo riêng cho sự cố khẩn.',
          en: 'Combine async docs/task boards across time zones, formal email sign-offs and a dedicated alert channel for urgent incidents.',
          zh: '建立清晰渠道规范：跨时区采用异步文档与看板研讨、邮件正式确认节点、独立告警频道处理紧急故障。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Thiết kế ma trận giao tiếp số toàn dự án (SLA phản hồi, tự động đồng bộ trạng thái giữa chat – quản lý tác vụ – kho lưu trữ) và đào tạo cả đội vận hành.',
          en: 'Design a project-wide communication architecture with response SLAs and automated chat-to-tracker workflows.',
          zh: '设计项目级数字沟通矩阵（明确响应时效 SLA，打通聊天、工单与知识库自动同步）并赋能全员执行。',
        },
      },
    ],
    rationale: {
      vi: 'Năng lực 2.1 đánh giá khả năng chọn và điều phối đúng kênh giao tiếp số theo đặc thù bối cảnh và đối tượng.',
      en: 'Competency 2.1 evaluates selecting and orchestrating communication channels matched to context and constraints.',
      zh: '能力 2.1 考察根据具体情境约束与受众特征精准选配和编排数字沟通渠道的能力。',
    },
  },
  {
    id: 'dc-2.1-deep',
    competencyCode: '2.1',
    domainId: 'D2',
    slot: 'deep',
    scenario: {
      vi: 'Bạn cần trình bày một đề xuất kỹ thuật phức tạp cho ban lãnh đạo không chuyên công nghệ trong cuộc họp trực tuyến kéo dài 15 phút. Bạn chuẩn bị tương tác số ra sao?',
      en: 'You have 15 minutes online to pitch a complex technical proposal to non-technical executives. How do you structure the digital interaction?',
      zh: '您需要在 15 分钟线上会议中向非技术背景的管理层汇报复杂技术方案，您会如何设计数字互动方式？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Chia sẻ màn hình đọc nguyên văn tài liệu kỹ thuật dài và để mọi người tự hỏi nếu chưa hiểu.',
          en: 'Share your screen to read through the full technical document verbatim and wait for questions.',
          zh: '直接共享屏幕逐字宣读冗长的技术文档，等对方听不懂时再提问。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Soạn slide tóm tắt ngắn gọn các ý chính và gửi kèm tệp tài liệu chi tiết qua email trước buổi họp.',
          en: 'Prepare a concise summary slide deck and email the detailed technical document beforehand.',
          zh: '制作精炼的要点演示文稿，并在会前通过邮件附上详细技术文档。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Gửi bản tóm tắt 1 trang trước giờ họp, dùng biểu đồ trực quan/demo tương tác khi trình bày và mở bình chọn nhanh để chốt phương án.',
          en: 'Send a 1-page pre-read, use interactive visuals during the call and run a live poll to align decisions.',
          zh: '会前发送一页执行摘要，会上结合可视化演示与实时投票工具高效对齐决策。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Thiết kế gói tương tác đa tầng (dashboard mô phỏng kịch bản trực tiếp cho lãnh đạo thử tham số + phụ lục kỹ thuật liên kết) giúp ra quyết định tức thì.',
          en: 'Build a multi-layered interactive briefing (live scenario dashboard for decision-makers plus linked technical appendices).',
          zh: '打造分层交互汇报体系（供决策层实时调节参数的沙盘看板 + 联动技术附录），支撑高效科学决策。',
        },
      },
    ],
    rationale: {
      vi: 'Thích nghi phương tiện tương tác số theo trình độ chuyên môn và quỹ thời gian của người nghe là trọng tâm của Bậc 5–8 ở năng lực 2.1.',
      en: 'Adapting interactive digital media to audience expertise and time constraints reflects Levels 5–8 of Competency 2.1.',
      zh: '根据受众背景与时间约束定制高匹配度的数字化交互载体，体现了能力 2.1 的高阶水平。',
    },
  },

  // ================= 2.2 =================
  {
    id: 'dc-2.2-core',
    competencyCode: '2.2',
    domainId: 'D2',
    slot: 'core',
    scenario: {
      vi: 'Bạn muốn chia sẻ một bộ tài liệu nghiên cứu và bảng dữ liệu tổng hợp của nhóm cho đối tác bên ngoài xem góp ý nhưng không muốn họ tự ý sửa tệp gốc. Bạn làm thế nào?',
      en: 'You want external partners to review and comment on your team report and dataset without altering the master files. What do you do?',
      zh: '您希望外部合作方审阅团队报告与数据表并提出意见，但不能直接改动原文件，您会如何操作？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Mở quyền chỉnh sửa công khai "Bất kỳ ai có đường liên kết đều có thể sửa" cho nhanh rồi gửi link.',
          en: 'Set link sharing to "Anyone with the link can edit" for convenience and send the URL.',
          zh: '为了图方便，直接开启“任何拥有链接的人均可编辑”权限并发送链接。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Chia sẻ đường dẫn ở chế độ "Chỉ xem" hoặc "Chỉ nhận xét" và ghi rõ tên tác giả, nguồn tài liệu tham khảo.',
          en: 'Share the link in "View only" or "Commenter" mode with clear author and source attributions.',
          zh: '将链接权限设为“仅查看”或“可评论”，并在文档中清晰注明作者与参考资料来源。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Cấp quyền nhận xét đích danh theo email đối tác kèm ngày hết hạn, chuẩn hóa trích dẫn nguồn gốc dữ liệu và hướng dẫn đồng nghiệp cùng tuân thủ.',
          en: 'Grant email-specific commenter access with an expiry date, standardize source citations and guide teammates on safe sharing.',
          zh: '按合作方邮箱定向授予带有效期的评论权限，规范标注全部数据引文来源并指导团队统一执行。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Thiết lập không gian chia sẻ phân tầng (Data Room có nhật ký truy cập, bản phát hành đóng dấu phiên bản/DOI và chính sách trích dẫn chuẩn) cho dự án.',
          en: 'Configure a tiered data room with access logs, versioned citation metadata/DOIs and formal sharing governance.',
          zh: '搭建分级可控的数据共享空间（含访问审计日志、版本标识/DOI 元数据及标准引用规范）。',
        },
      },
    ],
    rationale: {
      vi: 'Năng lực 2.2 kết hợp kỹ năng kiểm soát phân quyền chia sẻ với đạo đức trích dẫn và ghi công nguồn tri thức.',
      en: 'Competency 2.2 integrates access-controlled sharing with rigorous source attribution and referencing.',
      zh: '能力 2.2 融合了精细化分享权限控制与严谨的学术/信息来源署名规范。',
    },
  },
  {
    id: 'dc-2.2-deep',
    competencyCode: '2.2',
    domainId: 'D2',
    slot: 'deep',
    scenario: {
      vi: 'Khi đóng vai trò quản trị viên kênh tri thức của lớp hoặc đơn vị, bạn tổng hợp lại kiến thức từ nhiều bài báo quốc tế để chia sẻ cho cộng đồng. Cách ghi nguồn nào chuẩn mực nhất?',
      en: 'As curator of a class or department knowledge channel, you synthesize insights from several international papers for your community. Which attribution practice is best?',
      zh: '作为班级或机构知识频道的运营者，您综合多篇国际文献向社区分享前沿洞见，哪种署名引用方式最规范？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Đăng bài viết dưới tên mình như ý tưởng gốc vì bạn đã tự dịch và viết lại bằng lời văn mới.',
          en: 'Post the synthesis solely under your own name since you translated and rewrote the text in your own words.',
          zh: '因为已经自行翻译并用自己的话改写，便直接署自己的名字作为原创发布。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Ghi dòng chữ "Sưu tầm từ Internet" hoặc nhắc tên chung của tạp chí ở cuối bài đăng.',
          en: 'Add a generic note like "Collected from the Internet" or mention the journal name at the bottom.',
          zh: '在文末简单加上一句“整理自网络”或仅提一下期刊名称。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Trích dẫn rõ tác giả, năm, tiêu đề, liên kết DOI/URL gốc ngay tại từng luận điểm chính và phân biệt rõ phần tóm tắt với bình luận riêng.',
          en: 'Cite authors, year, title and original DOI/URL at each key claim while clearly separating source findings from your commentary.',
          zh: '在各核心论点处准确标注原作者、年份、标题与原始 DOI/链接，并明确区分文献结论与个人评述。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Xây dựng mẫu bản tin tri thức chuẩn (trích dẫn chuẩn học thuật, kiểm tra giấy phép tái phân phối, đính kèm kho tài liệu gốc có cấu trúc) cho cả ban biên tập.',
          en: 'Establish an editorial curation standard combining formal citations, redistribution license checks and structured reference archives.',
          zh: '制定编辑部级知识编译标准（融合规范学术引文、再分发许可核查与结构化原始文献索引库）。',
        },
      },
    ],
    rationale: {
      vi: 'Người chia sẻ thông tin ở bậc cao luôn đóng vai trò trung gian minh bạch: tách biệt dữ kiện nguồn gốc với góc nhìn cá nhân và dẫn link DOI/nguồn sơ cấp.',
      en: 'Advanced intermediaries transparently distinguish primary source evidence from editorial commentary with verifiable links.',
      zh: '高阶信息传播中介始终保持透明：清晰区分原始文献证据与个人见解，并提供可核验的原始链接。',
    },
  },

  // ================= 2.3 =================
  {
    id: 'dc-2.3-core',
    competencyCode: '2.3',
    domainId: 'D2',
    slot: 'core',
    scenario: {
      vi: 'Khi cần thực hiện thủ tục hành chính hoặc đóng góp ý kiến cho dự thảo chính sách liên quan đến lĩnh vực học tập – nghề nghiệp của mình, bạn sử dụng công nghệ số như thế nào?',
      en: 'When completing administrative procedures or contributing feedback to a public policy draft in your field, how do you use digital technology?',
      zh: '在办理公共行政业务或就本领域公共政策征求意见稿建言献策时，您如何运用数字技术？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Ngại dùng cổng trực tuyến vì sợ phức tạp nên chỉ bình luận cảm tính trên mạng xã hội hoặc làm giấy tờ thủ công.',
          en: 'Avoid official online portals as too complex, venting on social media or relying strictly on paper forms.',
          zh: '觉得官方线上平台太复杂而回避使用，仅在社交媒体感性吐槽或完全依赖线下纸质办理。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Đăng nhập tài khoản định danh điện tử trên Cổng dịch vụ công chính thức để nộp hồ sơ và theo dõi trạng thái xử lý.',
          en: 'Log into official e-government portals with verified digital ID to submit applications and track status.',
          zh: '使用电子身份认证登录官方政务服务平台，在线提交申请并跟踪办理进度。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Thành thạo dịch vụ công số, gửi góp ý có dẫn chứng qua kênh lấy ý kiến chính thức và hướng dẫn người thân/cộng đồng tránh các trang giả mạo dịch vụ công.',
          en: 'Use digital public portals proficiently, submit evidence-based policy feedback officially and help others avoid fake portals.',
          zh: '熟练使用数字政务与官方征求意见渠道提交有据建议，并指导身边人识别仿冒政务网站。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Khởi xướng hoặc thiết kế công cụ số/dữ liệu mở giúp cộng đồng hiểu rõ chính sách, nâng cao khả năng tiếp cận dịch vụ số cho nhóm yếu thế.',
          en: 'Design civic-tech guides, open-data analyses or digital inclusion initiatives empowering broader citizen participation.',
          zh: '发起或开发公共政策数据解读工具与数字普惠指南，赋能更广泛群体无障碍参与数字社会。',
        },
      },
    ],
    rationale: {
      vi: 'Năng lực 2.3 hướng từ việc thụ hưởng dịch vụ công số cá nhân tới tham gia xây dựng xã hội số và hỗ trợ cộng đồng bao trùm.',
      en: 'Competency 2.3 progresses from basic e-government usage to constructive civic participation and digital inclusion.',
      zh: '能力 2.3 从个人使用数字政务服务逐步进阶至理性参与公共治理与推动数字普惠。',
    },
  },
  {
    id: 'dc-2.3-deep',
    competencyCode: '2.3',
    domainId: 'D2',
    slot: 'deep',
    scenario: {
      vi: 'Trong khu dân cư hoặc trường học xuất hiện nhiều người lớn tuổi gặp khó khăn khi chuyển sang thanh toán không tiền mặt và tra cứu thông tin y tế – giáo dục số. Bạn hành động ra sao?',
      en: 'Many older adults in your community struggle with cashless payments and digital health or education portals. How do you respond?',
      zh: '社区或校园周边许多长辈在转向无现金支付及使用数字化医疗教育平台时遇到困难，您会怎么做？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Xem đó là việc riêng của từng gia đình vì người lớn tuổi vốn khó tiếp cận công nghệ.',
          en: 'Treat it as each family’s private matter since older adults naturally find technology difficult.',
          zh: '认为老年人本来就难学新技术，属于各家自己的事，无需介入。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Thao tác làm hộ nhanh trên điện thoại của họ mỗi khi có người quen nhờ giúp.',
          en: 'Perform the taps on their phone for them whenever an acquaintance asks for quick help.',
          zh: '遇到熟人求助时，直接拿过对方手机帮其快速点完操作。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Hướng dẫn từng bước dễ hiểu, bật cỡ chữ lớn/tiện ích trợ năng và dặn kỹ nguyên tắc không đọc mã OTP cho người lạ.',
          en: 'Coach them step-by-step, enable larger fonts/accessibility features and teach clear OTP anti-scam rules.',
          zh: '耐心分步教会操作，协助开启大字体等无障碍功能，并重点叮嘱防范验证码诈骗。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Tổ chức bộ cẩm nang trực quan/buổi tập huấn kỹ năng số an toàn cho cộng đồng và kiến nghị cải tiến giao diện dễ tiếp cận hơn.',
          en: 'Organize illustrated community digital-safety workshops and propose accessibility improvements to portal operators.',
          zh: '编印图文并茂的社区数字安全手册、组织公益辅导，并向平台反馈适老化无障碍改进建议。',
        },
      },
    ],
    rationale: {
      vi: 'Trao quyền công dân số và thu hẹp khoảng cách số (digital divide) thông qua hỗ trợ cộng đồng là biểu hiện bậc cao của năng lực 2.3.',
      en: 'Bridging the digital divide through accessible empowerment rather than mere substitution characterizes high civic digital competence.',
      zh: '通过适老化赋能弥合数字鸿沟而非简单代劳，体现了数字公民责任的高阶素养。',
    },
  },

  // ================= 2.4 =================
  {
    id: 'dc-2.4-core',
    competencyCode: '2.4',
    domainId: 'D2',
    slot: 'core',
    scenario: {
      vi: 'Năm thành viên cùng viết chung một báo cáo dài và phân tích số liệu trong 2 tuần. Bạn tổ chức cộng tác số như thế nào để không bị ghi đè hay thất lạc nội dung của nhau?',
      en: 'Five teammates are co-authoring a long report and data analysis over two weeks. How do you organize digital collaboration to prevent overwrites?',
      zh: '五名成员需在两周内合写一份长篇报告并协同分析数据，您如何组织数字化协作以防内容覆盖或丢失？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Mỗi người làm một file Word riêng trên máy cá nhân rồi gửi qua lại trong nhóm chat để cuối kỳ một người ngồi ghép thủ công.',
          en: 'Have each person edit separate local Word files sent back and forth in chat for manual merging at the end.',
          zh: '各自在本地电脑写独立的文档再发到群里，最后由一人手工复制粘贴合并。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Tạo một tài liệu trực tuyến dùng chung (Google Docs / Office 365) và phân chia rõ từng mục cho từng thành viên phụ trách.',
          en: 'Set up a shared cloud document (Google Docs / Office 365) with clearly assigned sections per member.',
          zh: '创建云端共享文档（如在线文档/Office 365），为每位成员明确划分负责章节。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Kết hợp tài liệu đám mây ở chế độ Đề xuất (Suggesting), bảng Kanban theo dõi đầu việc/hạn chót và đặt mốc đóng băng phiên bản (version history) trước mỗi vòng duyệt.',
          en: 'Combine cloud co-editing in Suggesting mode, a Kanban task board with deadlines and named version snapshots per review milestone.',
          zh: '结合云文档“建议模式”、看板任务期限追踪，并在每轮审校前创建命名历史版本快照。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Thiết kế không gian đồng sáng tạo tích hợp (kho dữ liệu/mã nguồn quản lý nhánh Git, quy trình bình duyệt chéo và mẫu tài liệu chuẩn) giúp nhóm làm việc song song trơn tru.',
          en: 'Architect an integrated co-creation workspace (branch-controlled code/data, peer-review gates and standardized templates).',
          zh: '搭建集成化共创工作空间（代码数据分支管理、交叉评审准入机制与标准化模板库），支撑高效并行协作。',
        },
      },
    ],
    rationale: {
      vi: 'Năng lực 2.4 đo mức độ thành thạo các quy trình đồng sáng tạo, kiểm soát xung đột chỉnh sửa và điều phối tri thức tập thể.',
      en: 'Competency 2.4 measures mastery of co-creation workflows, conflict-free versioning and collective coordination.',
      zh: '能力 2.4 评估云端协同共创、版本冲突管控与团队知识协调的成熟度。',
    },
  },
  {
    id: 'dc-2.4-deep',
    competencyCode: '2.4',
    domainId: 'D2',
    slot: 'deep',
    scenario: {
      vi: 'Trong lúc làm việc nhóm trực tuyến, hai thành viên sửa chồng lên cùng một bảng tính công thức làm sai lệch kết quả tổng hợp trước giờ nộp 3 tiếng. Bạn xử lý thế nào?',
      en: 'Three hours before deadline, two teammates accidentally overwrite formulas in a shared spreadsheet, breaking summary totals. How do you resolve it?',
      zh: '距离截止仅剩 3 小时，两名成员在共享表格中互相覆盖了计算公式导致汇总结果出错，您如何处置？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Xóa bảng tổng hợp đi và gõ tay lại các con số ước lượng cho kịp giờ nộp.',
          en: 'Delete the broken summary sheet and manually type approximate numbers to meet the deadline.',
          zh: '删掉出错的汇总表，凭印象手工输入大概数字以赶上提交时间。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Mở Lịch sử phiên bản (Version History) để xem lại bản đúng gần nhất và khôi phục các ô công thức bị hỏng.',
          en: 'Open Version History to inspect the last intact snapshot and restore the overwritten formula cells.',
          zh: '打开历史版本记录找到最近一次正确的快照，恢复被误改的公式单元格。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Khôi phục công thức từ lịch sử phiên bản, đối chiếu dữ liệu mới nhập của cả hai người, sau đó khóa bảo vệ vùng ô công thức (Protected Ranges).',
          en: 'Restore formulas from version history, reconcile both members’ new data entries, and lock formula cells with Protected Ranges.',
          zh: '从历史版本恢复公式并合并两人新增的数据录入，随后对公式区域设置保护锁定防止再次误改。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Khắc phục và tách kiến trúc bảng tính thành tầng Nhập liệu – tầng Công thức khóa – tầng Kiểm tra chéo tự động, đồng thời hướng dẫn chuẩn thao tác cho cả nhóm.',
          en: 'Fix the sheet and refactor into separate Input, Locked-Formula and Automated Validation layers with team operating rules.',
          zh: '修复数据后将表格重构为“录入层—锁定公式层—自动校验层”分离架构，并确立团队协同操作规范。',
        },
      },
    ],
    rationale: {
      vi: 'Biết khôi phục phiên bản và thiết kế cơ chế chống lỗi (poka-yoke / protected ranges) cho nhóm phản ánh năng lực hợp tác số nâng cao.',
      en: 'Recovering versions while building error-proof collaborative structures reflects advanced digital collaboration.',
      zh: '熟练运用版本回溯并设计防呆保护结构（区域锁定与自动校验），体现了高阶数字协作能力。',
    },
  },

  // ================= 2.5 =================
  {
    id: 'dc-2.5-core',
    competencyCode: '2.5',
    domainId: 'D2',
    slot: 'core',
    scenario: {
      vi: 'Trong diễn đàn học thuật hoặc nhóm làm việc chung có nhiều thế hệ và vùng miền, một thành viên đăng ý kiến có điểm chưa chính xác và nổ ra tranh cãi gay gắt. Bạn phản hồi như thế nào?',
      en: 'In a multi-generational forum or workgroup, a member posts an inaccurate claim and heated personal remarks erupt. How do you respond?',
      zh: '在跨代际、跨地域的学术论坛或工作群中，某成员发表了有误观点并引发激烈言辞争执，您会如何回应？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Dùng lời lẽ mỉa mai hoặc viết hoa toàn bộ câu để chỉ trích sự thiếu hiểu biết của người đăng ngay dưới bài.',
          en: 'Reply with sarcastic remarks or ALL CAPS to call out the poster’s mistake publicly.',
          zh: '在评论区使用讽刺语气或全大写感叹号公开指责发帖人的无知。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Giữ thái độ lịch sự, chỉ nêu lại thông tin đúng kèm nguồn tham khảo mà không công kích cá nhân.',
          en: 'Maintain a polite tone and share the correct facts with a reference link without personal attacks.',
          zh: '保持礼貌克制，仅列出准确事实与参考链接，绝不进行人身攻击。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Ghi nhận điểm hợp lý trong góc nhìn của họ trước, bổ sung dẫn chứng khách quan bằng ngôn từ tôn trọng bối cảnh thế hệ/văn hóa để hạ nhiệt cuộc thảo luận.',
          en: 'Acknowledge valid aspects of their view first, add objective evidence respectfully across generational norms and de-escalate tension.',
          zh: '先肯定对方视角中的合理之处，再以尊重代际与文化差异的措辞补充客观证据，推动讨论回归理性。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Điều phối cuộc thảo luận về khung phản biện dựa trên bằng chứng, tổng hợp điểm đồng thuận và xây dựng quy ước ứng xử văn minh cho cộng đồng.',
          en: 'Moderate the thread toward evidence-based dialogue, summarize shared takeaways and establish inclusive community guidelines.',
          zh: '引导讨论转向循证研讨框架，总结共识要点，并为社区制定包容、建设性的文明交流准则。',
        },
      },
    ],
    rationale: {
      vi: 'Năng lực 2.5 đòi hỏi làm chủ nghi thức giao tiếp số, thấu cảm đa dạng văn hóa – thế hệ và năng lực điều tiết không gian đối thoại lành mạnh.',
      en: 'Competency 2.5 requires mastering netiquette, cross-cultural/generational empathy and constructive dialogue moderation.',
      zh: '能力 2.5 要求掌握数字礼仪、跨文化与跨代际共情，以及建设性引导公共讨论的能力。',
    },
  },
  {
    id: 'dc-2.5-deep',
    competencyCode: '2.5',
    domainId: 'D2',
    slot: 'deep',
    scenario: {
      vi: 'Bạn cần gửi thông điệp mời hợp tác nghiên cứu hoặc dự án tới đồng thời hai nhóm: các giáo sư/lãnh đạo lớn tuổi và nhóm cộng tác viên sinh viên Gen Z. Bạn xử lý văn phong ra sao?',
      en: 'You need to invite both senior professors/executives and Gen Z student collaborators to a joint initiative. How do you adapt your digital communication?',
      zh: '您需要同时邀请资深教授/管理层与年轻大学生协作者参与联合项目，您如何调整数字沟通策略？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Viết một tin nhắn đầy từ viết tắt, emoji thân mật rồi gửi đồng loạt cho tất cả mọi người không phân biệt.',
          en: 'Draft one casual message full of slang and emojis and blast it identically to everyone.',
          zh: '写一段充满网络缩写和表情包的随意消息，不加区分地群发给所有人。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Soạn một email lịch sự, rõ tiêu đề, xưng hô trang trọng và trình bày đầy đủ thông tin cốt lõi.',
          en: 'Write a polite, clearly titled email using respectful salutations and complete core details.',
          zh: '撰写标题清晰、称呼得体、要素完整的正式礼貌邮件。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Điều chỉnh thông điệp và kênh phù hợp từng nhóm: thư điện tử trang trọng kèm đề cương cho các giáo sư, bản tóm tắt trực quan năng động trên kênh cộng tác của sinh viên.',
          en: 'Tailor channel and tone per audience: formal email with executive brief for senior faculty, concise visual brief on student collaboration channels.',
          zh: '因人制宜定制渠道与文风：向资深学者发送附正式大纲的庄重邮件，在学生协作端发布直观清晰的行动简报。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Thiết kế bộ khung truyền thông đa đối tượng và hướng dẫn đội ngũ quy tắc giao tiếp liên thế hệ – đa văn hóa để phối hợp bền vững suốt dự án.',
          en: 'Build a multi-stakeholder communication playbook and coach the team on cross-generational etiquette across the project.',
          zh: '建立多利益相关方沟通手册，并培训团队掌握跨代际与跨文化协作礼仪，保障项目长期顺畅运作。',
        },
      },
    ],
    rationale: {
      vi: 'Điều chỉnh linh hoạt chiến lược giao tiếp theo đặc thù văn hóa và thế hệ của từng nhóm đối tượng là chuẩn Bậc 5–8 của năng lực 2.5.',
      en: 'Adapting communication style and medium to generational and cultural expectations defines advanced netiquette.',
      zh: '根据受众代际特征与文化期待灵活调整沟通媒介与表达策略，是能力 2.5 的高阶体现。',
    },
  },

  // ================= 2.6 =================
  {
    id: 'dc-2.6-core',
    competencyCode: '2.6',
    domainId: 'D2',
    slot: 'core',
    scenario: {
      vi: 'Khi xây dựng và quản lý các tài khoản trực tuyến cho học tập, xin việc và đời sống cá nhân, bạn quản trị danh tính số của mình như thế nào?',
      en: 'How do you manage your online accounts and digital identities across academics, career applications and personal life?',
      zh: '面对学术研究、求职发展与私人生活等不同场景的网络账号，您如何管理自己的数字身份？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Dùng chung một tài khoản mạng xã hội công khai mọi sinh hoạt riêng tư, bình luận tự phát cho cả hồ sơ xin việc và công việc.',
          en: 'Use one fully public personal social account with unfiltered posts for everything including job applications.',
          zh: '所有场景共用一个完全公开的私人社交账号，日常随意吐槽与求职工作混在一起。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Tách email công việc/học tập chuyên nghiệp với mạng xã hội cá nhân và giới hạn người lạ xem các bài đăng riêng tư.',
          en: 'Separate a professional work/study email from personal social accounts and restrict public visibility of private posts.',
          zh: '将专业学习/工作邮箱与私人社交账号分开，并对私人动态设置仅好友可见等隐私限制。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Chủ động xây dựng hồ sơ chuyên môn nhất quán (LinkedIn, ORCID, portfolio), định kỳ tự tra cứu tên mình để kiểm soát dấu vết dữ liệu và thu hồi ứng dụng bên thứ ba.',
          en: 'Curate consistent professional profiles (LinkedIn, ORCID, portfolio), audit your search footprint regularly and revoke stale OAuth apps.',
          zh: '主动构建一致的专业数字档案（如 LinkedIn、ORCID、作品集），定期自查网络足迹并清理闲置第三方授权。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Quản trị chiến lược định danh số xác thực (chữ ký số, chứng chỉ xác minh được), quy trình ứng phó mạo danh và tư vấn bảo vệ uy tín số cho đội ngũ.',
          en: 'Implement verifiable identity practices (digital signatures, verifiable credentials), anti-impersonation protocols and team reputation guidance.',
          zh: '运用数字签名与可验证凭证强化身份认证，建立防冒用应急机制并指导团队系统维护在线声誉。',
        },
      },
    ],
    rationale: {
      vi: 'Năng lực 2.6 bao hàm cả việc phân tách ngữ cảnh danh tính số, kiểm soát dấu vết dữ liệu và bảo vệ danh tiếng trực tuyến.',
      en: 'Competency 2.6 encompasses contextual identity separation, data-footprint control and proactive reputation protection.',
      zh: '能力 2.6 涵盖多场景数字身份隔离、数据足迹管控以及在线声誉的主动建设与防护。',
    },
  },
  {
    id: 'dc-2.6-deep',
    competencyCode: '2.6',
    domainId: 'D2',
    slot: 'deep',
    scenario: {
      vi: 'Bạn phát hiện một tài khoản giả mạo lấy ảnh chân dung và họ tên của bạn để nhắn tin vay tiền hoặc phát tán thông tin sai lệch. Bạn xử lý theo trình tự nào?',
      en: 'You discover an impersonator account using your photo and name to solicit money or spread false claims. What sequence of actions do you take?',
      zh: '您发现有人盗用您的头像与姓名注册仿冒账号，向他人借钱或散布不实信息，您会按什么流程处置？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Hoảng hốt khóa luôn tài khoản thật của mình và hy vọng người quen tự nhận ra tài khoản kia là giả.',
          en: 'Panic and deactivate your own real account, hoping acquaintances realize the other one is fake.',
          zh: '慌忙注销或停用自己的真实账号，指望熟人自己能分辨出那个账号是假的。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Đăng thông báo cảnh báo lên trang cá nhân thật và bấm nút Báo cáo mạo danh (Report) trên nền tảng đó.',
          en: 'Post a warning on your real profile and submit an impersonation report through the platform.',
          zh: '在真实主页置顶发布防骗提醒，并通过平台举报功能提交仿冒投诉。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Chụp lưu bằng chứng có dấu thời gian/URL, cảnh báo nhanh đa kênh cho danh bạ quan trọng, gửi hồ sơ xác minh chính chủ cho nền tảng xử lý gỡ bỏ.',
          en: 'Capture timestamped URL evidence, alert key contacts across verified channels and file formal ID-backed takedown requests.',
          zh: '完整留存带时间戳与链接的证据截图，跨可靠渠道紧急通知核心联系人，并提交实名证明申请平台封禁。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Thực thi quy trình xử lý khủng hoảng danh tính (lưu vi bằng/bằng chứng số, gỡ bỏ, thông báo cơ quan chức năng khi có lừa đảo và thiết lập kênh xác thực chính thức chống mạo danh).',
          en: 'Execute a full identity-incident playbook (forensic evidence capture, takedown, legal reporting if fraud occurs and verified canonical identity anchors).',
          zh: '执行完整的数字身份危机处置预案（电子证据保全、平台下架、涉诈报案联动，并建立防伪官方身份核验锚点）。',
        },
      },
    ],
    rationale: {
      vi: 'Ứng phó bài bản với rủi ro xâm phạm danh tính và bảo vệ uy tín cho bản thân lẫn cộng đồng là yêu cầu thực tiễn của Bậc 5–8 ở năng lực 2.6.',
      en: 'Structured incident response against impersonation and reputation damage demonstrates high proficiency in Competency 2.6.',
      zh: '面对身份冒用危机能够系统化取证、止损并建立防伪核验机制，体现了能力 2.6 的高水平。',
    },
  },

  // ================= 3.1 =================
  {
    id: 'dc-3.1-core',
    competencyCode: '3.1',
    domainId: 'D3',
    slot: 'core',
    scenario: {
      vi: 'Bạn được giao thiết kế một bộ học liệu hoặc báo cáo thuyết trình số gồm văn bản phân tích, biểu đồ số liệu và video/âm thanh minh họa ngắn. Bạn triển khai như thế nào?',
      en: 'You are tasked with creating a digital presentation or learning module combining analytical text, data charts and short audio/video clips. How do you proceed?',
      zh: '您需要制作一套包含分析文本、数据图表及短视频/音频讲解的数字汇报或教学课件，您会如何推进？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Chép toàn bộ chữ dài lên từng trang slide với nhiều phông chữ, màu sắc ngẫu nhiên và không có biểu đồ.',
          en: 'Paste walls of text onto slides using random fonts and colors without structured charts.',
          zh: '把大段文字直接堆砌到每页幻灯片上，字体颜色随意搭配且缺乏图表提炼。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Dùng mẫu trình chiếu thống nhất, tóm tắt ý chính ngắn gọn và chèn biểu đồ, hình ảnh minh họa rõ nét.',
          en: 'Use a consistent slide template, summarize key points clearly and insert clean charts and visuals.',
          zh: '采用统一视觉模板，提炼简洁要点并插入清晰的图表与配图。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Thiết kế kịch bản phân cấp thông tin chặt chẽ, chọn đúng loại biểu đồ theo bản chất dữ liệu, tối ưu phụ đề/tương phản màu cho khả năng tiếp cận và xuất định dạng chuẩn.',
          en: 'Design a clear visual hierarchy, match chart types to data semantics, include captions/accessible contrast and export optimized formats.',
          zh: '设计严谨的信息层级，按数据属性匹配最佳图表，完善字幕与无障碍色彩对比度，并输出多端适配格式。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Xây dựng hệ thống thiết kế nội dung số mô-đun hóa (design tokens/templates, biểu đồ tương tác dữ liệu sống, quy chuẩn kiểm duyệt chất lượng) để cả nhóm tái sử dụng.',
          en: 'Create a modular content design system (reusable templates, interactive data visuals and quality checklists) for team-wide publishing.',
          zh: '构建模块化数字内容设计体系（可复用组件模板、交互式数据可视化与质量审查清单）供团队规模化产出。',
        },
      },
    ],
    rationale: {
      vi: 'Năng lực 3.1 đánh giá khả năng làm chủ đa định dạng phương tiện số, tư duy thị giác và tiêu chuẩn khả năng tiếp cận.',
      en: 'Competency 3.1 assesses multi-format mastery, visual communication structure and digital accessibility.',
      zh: '能力 3.1 评估多格式媒介驾驭能力、视觉信息架构与无障碍访问标准。',
    },
  },
  {
    id: 'dc-3.1-deep',
    competencyCode: '3.1',
    domainId: 'D3',
    slot: 'deep',
    scenario: {
      vi: 'Khi biên tập một tài liệu chuyên môn dài 40 trang để xuất bản lên cả nền tảng web lẫn bản PDF tải về, bạn định dạng tài liệu gốc ra sao?',
      en: 'When preparing a 40-page technical report for both web viewing and downloadable PDF release, how do you format the master document?',
      zh: '在编排一份 40 页的专业报告以同时发布网页版和可下载 PDF 版时，您如何处理源文档格式？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Căn chỉnh từng dòng bằng phím cách (Space), nhấn Enter nhiều lần để sang trang và gõ tay mục lục.',
          en: 'Align text with repeated Spacebar presses, hit Enter many times for page breaks and type the table of contents manually.',
          zh: '用连续空格对齐文字，靠狂按回车键换页，并手工敲打目录页码。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Sử dụng hệ thống Heading 1, 2, 3 chuẩn, ngắt trang (Page Break) đúng cách và tạo mục lục tự động.',
          en: 'Apply semantic Heading 1–3 styles, proper Page Breaks and an automated Table of Contents.',
          zh: '规范使用标题样式（Heading 1–3）与分页符，并自动生成链接目录。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Chuẩn hóa toàn bộ Styles, đánh số bảng/hình tự động, gắn thẻ alt-text cho đồ họa, tối ưu dung lượng ảnh và xuất PDF có bookmark điều hướng.',
          en: 'Standardize document styles, auto-numbered captions, image alt-text, asset compression and bookmarked accessible PDF export.',
          zh: '统一全局样式集、图表自动编号、图像无障碍替代文本与体积压缩，并导出带书签导航的规范 PDF。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Thiết lập quy trình xuất bản một nguồn – đa đích (Single-source publishing với Markdown/LaTeX/CMS có cấu trúc) tự động sinh bản Web chuẩn SEO và bản in ấn đồng bộ.',
          en: 'Build a single-source publishing pipeline (structured Markdown/LaTeX/CMS) generating synchronized web and print-ready editions.',
          zh: '构建单源多端出版流水线（基于结构化 Markdown/LaTeX/CMS），自动同步生成网页版与印刷级 PDF。',
        },
      },
    ],
    rationale: {
      vi: 'Tư duy cấu trúc ngữ nghĩa (semantic styles & single-source publishing) phân biệt rõ người dùng văn phòng cơ bản với người sáng tạo nội dung chuyên nghiệp.',
      en: 'Semantic document structuring and multi-target publishing pipelines distinguish advanced content creators.',
      zh: '语义化文档结构与单源多端出版思维，清晰区分了基础办公操作与高阶数字内容开发能力。',
    },
  },

  // ================= 3.2 =================
  {
    id: 'dc-3.2-core',
    competencyCode: '3.2',
    domainId: 'D3',
    slot: 'core',
    scenario: {
      vi: 'Bạn có 3 báo cáo ngành rời rạc, 1 bảng dữ liệu thống kê công khai và một số bài giảng mở. Bạn tích hợp chúng như thế nào để tạo bài phân tích mới cho bối cảnh Việt Nam?',
      en: 'You have three separate industry reports, a public statistical dataset and open lecture notes. How do you integrate them into a new localized analysis?',
      zh: '手头有三份分散的行业报告、一份公开统计数据表和若干开放讲义，您如何整合重构以产出针对本地场景的新分析？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Sao chép nguyên từng đoạn từ mỗi tài liệu ghép nối tiếp nhau mà không chỉnh sửa hay liên kết luận điểm.',
          en: 'Copy-paste paragraphs from each document back-to-back without synthesizing or connecting the logic.',
          zh: '从每份材料中整段复制粘贴拼凑在一起，不做逻辑提炼与关联分析。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Tóm tắt lại ý chính của từng nguồn theo bố cục thống nhất và vẽ lại biểu đồ minh họa phù hợp chủ đề mới.',
          en: 'Summarize key points under a unified outline and redraw a clean chart matched to the new topic.',
          zh: '按照统一大纲归纳各来源核心观点，并围绕新主题重新绘制配套图表。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Chuẩn hóa cùng hệ quy chiếu dữ liệu từ các nguồn, đối sánh khoảng trống thực tiễn và tái cấu trúc thành khung phân tích mới có hàm ý hành động cụ thể.',
          en: 'Harmonize metrics across datasets, contrast contextual gaps and synthesize an original analytical framework with actionable insights.',
          zh: '对齐多源数据的统计口径，对比现实差距，提炼重构出具有明确行动建议的原创分析框架。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Phát triển mô hình/bộ công cụ tương tác kết hợp đa nguồn dữ liệu mở, đóng góp tri thức mới có thể tái sử dụng và hướng dẫn cộng đồng mở rộng.',
          en: 'Build a reusable interactive model fusing multi-source open data and mentor peers in extending the new knowledge asset.',
          zh: '融合多源开放数据构建可复用的交互式分析模型，产出原创知识资产并指导社区持续拓展。',
        },
      },
    ],
    rationale: {
      vi: 'Năng lực 3.2 không phải là cắt dán mà là tinh chỉnh, chuẩn hóa và tích hợp tri thức sẵn có để kiến tạo giá trị mới độc đáo.',
      en: 'Competency 3.2 goes beyond compilation to harmonizing, refining and remixing sources into original knowledge.',
      zh: '能力 3.2 并非简单拼贴，而是通过对既有资源的提炼、口径对齐与深度融合创造原创知识价值。',
    },
  },
  {
    id: 'dc-3.2-deep',
    competencyCode: '3.2',
    domainId: 'D3',
    slot: 'deep',
    scenario: {
      vi: 'Bạn muốn chuyển thể một bài nghiên cứu học thuật chuyên sâu thành chuỗi nội dung phổ biến kiến thức dễ hiểu cho sinh viên năm nhất. Cách làm nào hiệu quả nhất?',
      en: 'You want to adapt a dense academic research paper into accessible learning materials for first-year students. Which approach works best?',
      zh: '您希望将一篇深奥的学术论文改编为适合大一新生理解的科普学习资料，哪种做法最有效？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Cắt bớt phần phương pháp luận, giữ nguyên các đoạn văn đầy thuật ngữ học thuật rồi chia nhỏ đăng dần.',
          en: 'Cut out the methods section, keep dense jargon-heavy paragraphs intact and post fragments sequentially.',
          zh: '直接删掉方法论章节，保留满是专业术语的原文段落分批发布。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Viết lại phần tóm tắt bằng ngôn ngữ đời thường hơn và thêm vài ví dụ minh họa gần gũi.',
          en: 'Rewrite the abstract in plain language and add a few relatable everyday examples.',
          zh: '用通俗语言改写摘要，并补充几个贴近日常生活的例子。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Tái cấu trúc nội dung thành sơ đồ tư duy/infographic, giải nghĩa thuật ngữ cốt lõi kèm tình huống thực hành nhỏ nhưng vẫn giữ trọn độ chính xác khoa học và nguồn trích dẫn.',
          en: 'Transform key findings into an infographic, glossary callouts and mini case exercises while preserving scientific rigor and citations.',
          zh: '将核心发现重构为信息图、术语释义卡片与微案例练习，在通俗化的同时严守科学准确性与文献署名。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Thiết kế bộ học liệu đa tầng (video ngắn khơi gợi -> mô phỏng tương tác để người học tự kiểm nghiệm giả thuyết -> liên kết bài gốc) và chia sẻ quy trình chuyển đổi học liệu cho giảng viên khác.',
          en: 'Design a multi-modal learning kit (hook video -> interactive simulation testing the paper’s mechanism -> primary source) and share the methodology.',
          zh: '设计多模态分层学习包（引导微视频 -> 可亲手验证论文机制的交互模拟 -> 原文拓展）并向同行推广改编范式。',
        },
      },
    ],
    rationale: {
      vi: 'Tái tạo nội dung số ở bậc cao đòi hỏi chuyển đổi linh hoạt hình thức biểu đạt theo trình độ người nhận mà không làm méo mó bản chất tri thức.',
      en: 'High-level re-elaboration transforms modality and pedagogical framing for new audiences while preserving rigor.',
      zh: '高阶内容重构要求针对受众认知水平转换表达模态与教学结构，同时保持核心科学严谨性。',
    },
  },

  // ================= 3.3 =================
  {
    id: 'dc-3.3-core',
    competencyCode: '3.3',
    domainId: 'D3',
    slot: 'core',
    scenario: {
      vi: 'Bạn đang thiết kế website hoặc ấn phẩm cho một dự án có thu phí thương mại và cần dùng ảnh minh họa, biểu tượng và đoạn mã nguồn tìm thấy trên mạng. Bạn xử lý bản quyền thế nào?',
      en: 'You are building a commercial website or publication and need photos, icons and code snippets found online. How do you handle licensing?',
      zh: '您正在开发一个商业收费网站或出版物，需要使用网上找到的配图、图标和代码片段，您如何处理版权与许可？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Tải bất kỳ ảnh nào trên Google Images không có logo chìm (watermark) về dùng vì nghĩ không có watermark là miễn phí.',
          en: 'Download any Google Images picture without a visible watermark, assuming unwatermarked images are free to use.',
          zh: '直接下载搜索引擎里没有水印的图片使用，以为没有水印就代表免费无版权。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Chỉ lấy tài nguyên từ các kho cho phép sử dụng miễn phí và ghi tên tác giả theo yêu cầu của trang tải về.',
          en: 'Only download assets from free-to-use repositories and credit the creator as requested by the site.',
          zh: '仅从声明免费可用的素材库下载资源，并按网站提示注明原作者署名。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Kiểm tra kỹ từng điều khoản giấy phép: loại bỏ tài nguyên gắn nhãn Phi thương mại (CC BY-NC) hoặc GPL không tương thích, chỉ dùng giấy phép cho phép thương mại (CC BY, CC0, MIT) và lưu hồ sơ ghi công đầy đủ.',
          en: 'Audit exact license clauses: exclude Non-Commercial (CC BY-NC) or incompatible copyleft assets, use commercial-safe licenses (CC BY, CC0, MIT) and log attributions.',
          zh: '逐项核查许可条款：剔除非商业许可（CC BY-NC）或不兼容传染性协议资源，选用支持商用的 CC BY/CC0/MIT 资源并建立署名台账。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Thiết lập quy trình kiểm toán bản quyền tài sản số/SBOM cho toàn dự án, đồng thời lựa chọn chiến lược giấy phép phù hợp nhất để bảo vệ và chia sẻ sản phẩm đầu ra.',
          en: 'Establish a project-wide license compliance and SBOM audit workflow while structuring optimal outbound licensing for your own product.',
          zh: '建立项目级数字资产合规审查与软件物料清单（SBOM）机制，并为自有产出制定科学的对外授权许可策略。',
        },
      },
    ],
    rationale: {
      vi: 'Phân biệt chính xác điều khoản giấy phép (ví dụ CC BY-NC không được dùng thương mại, tính tương thích mã nguồn mở) là cốt lõi của năng lực 3.3.',
      en: 'Accurately distinguishing license terms such as CC BY-NC restrictions and OSS compatibility is central to Competency 3.3.',
      zh: '准确辨析商业限制（如 CC BY-NC 不可商用）与开源许可证兼容性，是能力 3.3 的核心要求。',
    },
  },
  {
    id: 'dc-3.3-deep',
    competencyCode: '3.3',
    domainId: 'D3',
    slot: 'deep',
    scenario: {
      vi: 'Bạn hoàn thành một bộ học liệu số và muốn chia sẻ miễn phí cho cộng đồng giảng viên, sinh viên được phép chỉnh sửa, Việt hóa thêm, miễn là ghi tên bạn và các bản sửa đổi cũng phải mở tương tự. Bạn chọn giấy phép nào?',
      en: 'You created a digital coursebook and want anyone to freely remix and adapt it as long as they credit you and license their adaptations under the same open terms. Which license fits?',
      zh: '您完成了一套数字教材，希望公众可免费使用和修改演绎，前提是必须署名且演绎作品也须采用相同开放条款共享。应选哪种许可？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Không ghi bất kỳ thông tin bản quyền nào lên tài liệu vì nghĩ để trống tức là ai muốn dùng sao cũng được.',
          en: 'Leave copyright blank entirely, assuming no notice automatically grants clear remix rights.',
          zh: '不标注任何版权声明，以为留空就等于允许他人按心意自由改编共享。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Ghi dòng chữ tự soạn ở trang bìa nhưng chưa gắn mã giấy phép quốc tế chuẩn nên người dùng sau khó xác định quyền pháp lý.',
          en: 'Write an informal note on the cover without attaching a standardized license code.',
          zh: '仅在封面写一句非正式口头说明，未附国际通用标准许可证，导致后续使用者权责不明。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Áp dụng chuẩn giấy phép Creative Commons CC BY-SA 4.0 (Ghi nhận công của tác giả – Chia sẻ tương tự) kèm liên kết văn bản pháp lý chuẩn.',
          en: 'Apply Creative Commons Attribution-ShareAlike 4.0 (CC BY-SA 4.0) with a direct link to the canonical license deed.',
          zh: '规范标注知识共享“署名—相同方式共享 4.0”（CC BY-SA 4.0）国际许可协议，并附上官方协议链接。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Công bố dưới giấy phép CC BY-SA 4.0 kèm tệp metadata máy đọc được, hướng dẫn mẫu cách ghi công cho người tái sử dụng và tư vấn khung học liệu mở cho đơn vị.',
          en: 'Publish under CC BY-SA 4.0 with machine-readable license metadata, a copy-ready attribution snippet and institutional OER policy guidance.',
          zh: '采用 CC BY-SA 4.0 发布并嵌入机器可读许可元数据、提供标准化引用模板，同时为机构提供开放教育资源合规指引。',
        },
      },
    ],
    rationale: {
      vi: 'Hiểu đúng hệ thống giấy phép mở (như CC BY-SA 4.0 so với để trống bản quyền mặc định là bảo lưu mọi quyền) phản ánh sự thành thạo thực thi giấy phép số.',
      en: 'Knowing that blank copyright defaults to All Rights Reserved and selecting CC BY-SA 4.0 accurately shows strong licensing mastery.',
      zh: '深知不声明默认保留所有权利，并能精准选用 CC BY-SA 4.0 实现开源演进共享，体现了扎实的许可合规素养。',
    },
  },

  // ================= 3.4 =================
  {
    id: 'dc-3.4-core',
    competencyCode: '3.4',
    domainId: 'D3',
    slot: 'core',
    scenario: {
      vi: 'Mỗi tuần bạn phải chuẩn hóa định dạng, lọc dữ liệu lỗi và tổng hợp báo cáo từ 20 tệp bảng tính có cùng cấu trúc cột. Bạn giải quyết tác vụ lặp lại này như thế nào?',
      en: 'Every week you must clean, filter invalid rows and merge 20 identically structured spreadsheets into one summary report. How do you handle this recurring task?',
      zh: '每周您都需要将 20 份字段结构相同的表格清洗异常值、统一格式并合并成一份汇总报告，您会如何处理这项重复任务？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Mở từng tệp một, lọc bằng mắt rồi sao chép và dán thủ công sang tệp tổng hợp đều đặn mỗi tuần.',
          en: 'Open each file one by one, eyeball errors and manually copy-paste rows into the master file every week.',
          zh: '每周逐个打开文件肉眼排查，再手工复制粘贴到总表中。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Xây dựng bảng mẫu có sẵn các hàm điều kiện (IF, SUMIFS, XLOOKUP) và quy tắc kiểm tra dữ liệu (Data Validation) để giảm thao tác tay.',
          en: 'Build a structured template using conditional formulas (IF, SUMIFS, XLOOKUP) and Data Validation rules.',
          zh: '建立预设条件函数（IF、SUMIFS、XLOOKUP）与数据有效性校验的模板表以减少手工操作。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Viết kịch bản tự động hóa (Power Query, Apps Script hoặc Python/pandas) tự đọc cả thư mục, làm sạch dữ liệu lỗi, xuất báo cáo và hướng dẫn đồng nghiệp chạy lại.',
          en: 'Write an automated script or Power Query/Python pipeline that ingests the folder, validates rows, outputs the report and can be run by teammates.',
          zh: '编写自动化脚本（如 Power Query、Apps Script 或 Python），自动读取目录、校验清洗并输出报表，同时教会同事复用。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Thiết kế mô-đun phần mềm có kiểm thử tự động (unit tests), ghi log dòng dữ liệu lỗi, lập lịch chạy định kỳ và đóng gói thành công cụ chuẩn cho toàn đơn vị.',
          en: 'Engineer a modular automated pipeline with unit tests, error logging, scheduled execution and documentation for organization-wide use.',
          zh: '开发带单元测试、异常日志记录与定时调度的模块化数据处理程序，并封装为部门级标准工具。',
        },
      },
    ],
    rationale: {
      vi: 'Năng lực 3.4 theo Thông tư 02/2025 đo tư duy lập kế hoạch và phát triển chuỗi câu lệnh cho hệ thống máy tính từ công thức logic tới lập trình phần mềm.',
      en: 'Competency 3.4 measures computational thinking and instruction development from structured logic to maintainable automation software.',
      zh: '能力 3.4 衡量从结构化逻辑公式到可维护自动化程序的计算思维与指令开发能力。',
    },
  },
  {
    id: 'dc-3.4-deep',
    competencyCode: '3.4',
    domainId: 'D3',
    slot: 'deep',
    scenario: {
      vi: 'Khi đoạn mã hoặc quy trình tự động hóa bạn viết chạy ra kết quả sai ở một số trường hợp đặc biệt nhưng không báo lỗi dừng chương trình (lỗi logic), bạn làm gì?',
      en: 'When a script or automated formula workflow produces wrong numbers on certain inputs without throwing a syntax crash (a logic bug), how do you fix it?',
      zh: '当您编写的脚本或自动化公式在部分特殊数据下算出了错误结果却没有报错崩溃（逻辑错误），您如何排查修复？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Thử sửa ngẫu nhiên vài chỗ trong công thức hoặc bỏ luôn quy trình tự động để quay lại tính tay.',
          en: 'Tweak random parts of the formula by guesswork or abandon automation and revert to manual calculation.',
          zh: '凭猜测随机改动几处公式参数，或者干脆放弃自动化退回手工计算。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Tạo một bộ dữ liệu nhỏ đã biết trước đáp án đúng để kiểm tra từng bước trung gian xem sai lệch bắt đầu từ đâu.',
          en: 'Test with a small sample input of known ground-truth output and inspect intermediate steps to locate where divergence begins.',
          zh: '构造一组已知正确结果的小样本数据，逐步检查中间计算值以定位开始出错的环节。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Cô lập hàm gây lỗi, kiểm tra đầy đủ các trường hợp biên (giá trị rỗng, số âm, chia cho 0, kiểu dữ liệu), sửa triệt để và viết bộ test kiểm chứng.',
          en: 'Isolate the faulty function, test boundary cases (nulls, negatives, zero division, type casting), fix root logic and add regression test cases.',
          zh: '隔离问题函数，全面测试边界条件（空值、负数、除零、类型转换），修复根因并补充回归测试用例。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Tái cấu trúc mã thành các hàm thuần khiết dễ kiểm định, tích hợp kiểm tra bất biến dữ liệu tự động (assertions/CI) và hướng dẫn nhóm quy trình review mã.',
          en: 'Refactor into modular pure functions with automated assertions/CI checks and establish code-review standards for the team.',
          zh: '将代码重构为高内聚纯函数架构，接入自动化断言与持续集成校验，并建立团队代码评审规范。',
        },
      },
    ],
    rationale: {
      vi: 'Tư duy gỡ lỗi có hệ thống, kiểm thử trường hợp biên và thiết kế mã dễ kiểm chứng phân tách rõ Bậc 3–4 với Bậc 5–8 ở năng lực Lập trình.',
      en: 'Systematic debugging, boundary testing and verifiable software structure differentiate intermediate from advanced/specialized programming.',
      zh: '系统化调试、边界测试与可验证的模块化架构设计，清晰区分了中级与高阶编程能力。',
    },
  },
];
