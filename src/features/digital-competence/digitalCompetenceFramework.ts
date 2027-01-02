/**
 * Khung Năng lực số cho Người học theo Thông tư số 02/2025/TT-BGDĐT
 * ngày 24/01/2025 của Bộ trưởng Bộ Giáo dục và Đào tạo (hiệu lực từ 11/03/2025).
 * Cấu trúc: 6 miền năng lực • 24 năng lực thành phần • 4 trình độ • 8 bậc thành thạo.
 */

export interface L3 {
  vi: string;
  en: string;
  zh: string;
}

export type CompetenceDomainId = 'D1' | 'D2' | 'D3' | 'D4' | 'D5' | 'D6';
export type ProficiencyTierId = 'foundation' | 'intermediate' | 'advanced' | 'specialized';
export type ProficiencyLevelNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
export type AssessmentMode = 'quick' | 'deep';
export type LearnerProfileId = 'high_school' | 'undergrad' | 'postgrad_faculty' | 'professional';

export interface ProficiencyLevelMeta {
  level: ProficiencyLevelNumber;
  tier: ProficiencyTierId;
  codeLabel: L3;
  tierName: L3;
  autonomyAnchor: L3;
  summary: L3;
}

export interface LearnerProfileMeta {
  id: LearnerProfileId;
  name: L3;
  subtitle: L3;
  overallTargetLevel: ProficiencyLevelNumber;
  domainTargets: Record<CompetenceDomainId, ProficiencyLevelNumber>;
  focusAdvice: L3;
}

export interface RecommendedResource {
  id: string;
  kind: 'course' | 'lab' | 'library' | 'practice' | 'skills' | 'glossary';
  url: string;
  title: L3;
  reason: L3;
}

export interface SubCompetencyMeta {
  code: string;
  domainId: CompetenceDomainId;
  name: L3;
  description: L3;
  /** Chuẩn đầu ra tóm tắt theo 4 trình độ (Cơ bản Bậc 1-2, Trung cấp Bậc 3-4, Nâng cao Bậc 5-6, Chuyên sâu Bậc 7-8) bám sát Bảng C Thông tư 02/2025 */
  tierDescriptors: Record<ProficiencyTierId, L3>;
  /** Hành động rèn luyện thực tế đề xuất khi cần nâng bậc ở năng lực này */
  upgradeAction: L3;
}

export interface CompetenceDomainMeta {
  id: CompetenceDomainId;
  roman: string;
  accentColor: string;
  name: L3;
  shortName: L3;
  summary: L3;
  resources: RecommendedResource[];
}

export const DIGITAL_COMPETENCE_PATH = '/danh-gia-nang-luc-so/';
export const CIRCULAR_02_2025_DOC_URL = '/vbpl/thong-tu-02-2025-tt-bgddt-khung-nang-luc-so.docx';

export const PROFICIENCY_TIERS: Record<
  ProficiencyTierId,
  { id: ProficiencyTierId; levels: [ProficiencyLevelNumber, ProficiencyLevelNumber]; name: L3; badgeColor: string }
> = {
  foundation: {
    id: 'foundation',
    levels: [1, 2],
    name: { vi: 'Cơ bản', en: 'Foundation', zh: '基础级' },
    badgeColor: '#64748B',
  },
  intermediate: {
    id: 'intermediate',
    levels: [3, 4],
    name: { vi: 'Trung cấp', en: 'Intermediate', zh: '中级' },
    badgeColor: '#0284C7',
  },
  advanced: {
    id: 'advanced',
    levels: [5, 6],
    name: { vi: 'Nâng cao', en: 'Advanced', zh: '高级' },
    badgeColor: '#059669',
  },
  specialized: {
    id: 'specialized',
    levels: [7, 8],
    name: { vi: 'Chuyên sâu', en: 'Highly Specialized', zh: '专精级' },
    badgeColor: '#7C3AED',
  },
};

export const PROFICIENCY_LEVELS: ProficiencyLevelMeta[] = [
  {
    level: 1,
    tier: 'foundation',
    codeLabel: { vi: 'Bậc 1 • Cơ bản', en: 'Level 1 • Foundation', zh: '第1级 • 基础' },
    tierName: PROFICIENCY_TIERS.foundation.name,
    autonomyAnchor: {
      vi: 'Tác vụ đơn giản, cần người hướng dẫn trực tiếp',
      en: 'Simple tasks with direct step-by-step guidance',
      zh: '在直接指导下完成简单任务',
    },
    summary: {
      vi: 'Ở trình độ cơ bản và có hướng dẫn, nhận biết và thực hiện được các thao tác số đơn giản.',
      en: 'At a basic level with guidance, identifies and performs simple digital tasks.',
      zh: '在基础水平并有人指导的情况下，能够识别并完成简单的数字化操作。',
    },
  },
  {
    level: 2,
    tier: 'foundation',
    codeLabel: { vi: 'Bậc 2 • Cơ bản', en: 'Level 2 • Foundation', zh: '第2级 • 基础' },
    tierName: PROFICIENCY_TIERS.foundation.name,
    autonomyAnchor: {
      vi: 'Tác vụ đơn giản, tự chủ một phần và hỏi khi cần',
      en: 'Simple tasks with partial autonomy and support when needed',
      zh: '简单任务下具备初步自主性，必要时寻求指导',
    },
    summary: {
      vi: 'Ở trình độ cơ bản, có khả năng tự chủ bước đầu và nhận hướng dẫn phù hợp khi cần cho tác vụ đơn giản.',
      en: 'At a basic level, works with initial autonomy and appropriate guidance when needed on simple tasks.',
      zh: '在基础水平下具备一定自主能力，必要时通过适当指导完成简单任务。',
    },
  },
  {
    level: 3,
    tier: 'intermediate',
    codeLabel: { vi: 'Bậc 3 • Trung cấp', en: 'Level 3 • Intermediate', zh: '第3级 • 中级' },
    tierName: PROFICIENCY_TIERS.intermediate.name,
    autonomyAnchor: {
      vi: 'Tự mình giải quyết các tác vụ quen thuộc, rõ ràng',
      en: 'Independently handles routine and well-defined problems',
      zh: '独立完成常规且定义清晰的任务',
    },
    summary: {
      vi: 'Với các vấn đề đơn giản, thường xuyên và xác định rõ ràng, người học có thể tự mình thực hiện đúng quy trình.',
      en: 'Independently solves routine, straightforward and clearly defined digital tasks following standard procedures.',
      zh: '面对简单、常规且定义清晰的问题，能够按标准流程独立完成。',
    },
  },
  {
    level: 4,
    tier: 'intermediate',
    codeLabel: { vi: 'Bậc 4 • Trung cấp', en: 'Level 4 • Intermediate', zh: '第4级 • 中级' },
    tierName: PROFICIENCY_TIERS.intermediate.name,
    autonomyAnchor: {
      vi: 'Độc lập giải quyết vấn đề mới không thường xuyên theo nhu cầu riêng',
      en: 'Independently addresses non-routine tasks based on personal needs',
      zh: '根据自身需求独立解决非常规但边界清晰的问题',
    },
    summary: {
      vi: 'Dựa trên nhu cầu riêng và với các vấn đề được xác định rõ ràng nhưng không thường xuyên, tự mình thực hiện độc lập.',
      en: 'Independently selects tools and handles clearly defined, non-routine tasks tailored to own needs.',
      zh: '基于个人需求，面对边界清晰但非常规的问题能够独立选择工具并完成。',
    },
  },
  {
    level: 5,
    tier: 'advanced',
    codeLabel: { vi: 'Bậc 5 • Nâng cao', en: 'Level 5 • Advanced', zh: '第5级 • 高级' },
    tierName: PROFICIENCY_TIERS.advanced.name,
    autonomyAnchor: {
      vi: 'Vận dụng linh hoạt nhiều công cụ và hướng dẫn được người khác',
      en: 'Applies diverse methods and guides others effectively',
      zh: '灵活运用多种方法并能指导他人',
    },
    summary: {
      vi: 'Tự mình vận dụng đa dạng công cụ, kỹ thuật cho các vấn đề khác nhau và hướng dẫn được người khác thực hiện.',
      en: 'Applies diverse digital tools across varied contexts and guides others in using them.',
      zh: '能够针对不同问题灵活运用多种数字工具与方法，并能有效指导他人。',
    },
  },
  {
    level: 6,
    tier: 'advanced',
    codeLabel: { vi: 'Bậc 6 • Nâng cao', en: 'Level 6 • Advanced', zh: '第6级 • 高级' },
    tierName: PROFICIENCY_TIERS.advanced.name,
    autonomyAnchor: {
      vi: 'Đánh giá, tối ưu giải pháp phù hợp nhất trong bối cảnh phức tạp',
      en: 'Evaluates and adapts optimal solutions in complex contexts',
      zh: '在复杂情境下评估并调整最合适的解决方案',
    },
    summary: {
      vi: 'Ở trình độ nâng cao, đánh giá và điều chỉnh giải pháp phù hợp nhất cho nhu cầu bản thân và tập thể trong bối cảnh phức tạp.',
      en: 'Critically evaluates and adapts the most appropriate digital strategies in complex multi-stakeholder contexts.',
      zh: '在复杂情境中结合自身与他人需求，批判性评估并定制最优数字化方案。',
    },
  },
  {
    level: 7,
    tier: 'specialized',
    codeLabel: { vi: 'Bậc 7 • Chuyên sâu', en: 'Level 7 • Highly Specialized', zh: '第7级 • 专精' },
    tierName: PROFICIENCY_TIERS.specialized.name,
    autonomyAnchor: {
      vi: 'Thiết kế giải pháp cho vấn đề phức tạp, đóng góp thực tiễn chuyên môn',
      en: 'Creates solutions for complex problems and contributes to professional practice',
      zh: '为复杂问题设计方案，赋能专业实践并培训他人',
    },
    summary: {
      vi: 'Tạo giải pháp cho vấn đề phức tạp với định nghĩa hạn chế; tích hợp tri thức đóng góp vào thực tiễn nghề nghiệp và đào tạo người khác.',
      en: 'Creates solutions to complex problems with limited definition and integrates knowledge into professional practice.',
      zh: '能够针对定义有限的复杂问题构建解决方案，将知识融入专业实践并指导团队。',
    },
  },
  {
    level: 8,
    tier: 'specialized',
    codeLabel: { vi: 'Bậc 8 • Chuyên sâu', en: 'Level 8 • Highly Specialized', zh: '第8级 • 专精' },
    tierName: PROFICIENCY_TIERS.specialized.name,
    autonomyAnchor: {
      vi: 'Giải quyết bài toán đa yếu tố tương tác và đề xuất quy trình, ý tưởng mới',
      en: 'Solves multi-factor problems and proposes new frameworks or methods',
      zh: '攻克多因素交互难题，提出领域新理念与新流程',
    },
    summary: {
      vi: 'Ở trình độ chuyên sâu cao nhất, giải quyết vấn đề phức tạp có nhiều yếu tố tương tác và đề xuất ý tưởng, quy trình mới cho lĩnh vực.',
      en: 'Resolves complex problems with many interacting factors and proposes novel ideas, standards and workflows.',
      zh: '在最高专精水平上解决多因素交互的复杂挑战，并为特定领域提出新方法与新标准。',
    },
  },
];

export const LEARNER_PROFILES: LearnerProfileMeta[] = [
  {
    id: 'high_school',
    name: {
      vi: 'Học sinh THPT & Dự bị Đại học',
      en: 'High School & Pre-University Student',
      zh: '高中生与大学预科生',
    },
    subtitle: {
      vi: 'Chuẩn mục tiêu tham chiếu: Bậc 3–4 (Trung cấp)',
      en: 'Target benchmark: Level 3–4 (Intermediate)',
      zh: '参考目标标准：第3–4级（中级）',
    },
    overallTargetLevel: 4,
    domainTargets: { D1: 4, D2: 4, D3: 3, D4: 4, D5: 3, D6: 3 },
    focusAdvice: {
      vi: 'Ưu tiên hình thành thói quen kiểm chứng nguồn tin, bảo vệ tài khoản cá nhân, ứng xử văn minh trên mạng và sử dụng AI hỗ trợ học tập không phụ thuộc.',
      en: 'Focus on source verification, personal account safety, responsible online etiquette and using AI as a study aid without dependency.',
      zh: '重点培养信息源核验习惯、个人账号安全、网络文明礼仪，以及合理借助 AI 辅助学习而非盲目依赖。',
    },
  },
  {
    id: 'undergrad',
    name: {
      vi: 'Sinh viên Đại học & Cao đẳng',
      en: 'Undergraduate University & College Student',
      zh: '本科与高等专科院校学生',
    },
    subtitle: {
      vi: 'Chuẩn mục tiêu tham chiếu: Bậc 5 (Nâng cao)',
      en: 'Target benchmark: Level 5 (Advanced)',
      zh: '参考目标标准：第5级（高级）',
    },
    overallTargetLevel: 5,
    domainTargets: { D1: 5, D2: 5, D3: 5, D4: 5, D5: 5, D6: 5 },
    focusAdvice: {
      vi: 'Phát triển năng lực khai thác cơ sở dữ liệu học thuật, làm việc nhóm trên nền tảng số, tuân thủ bản quyền/trích dẫn, tư duy tự động hóa và sử dụng GenAI có liêm chính học thuật.',
      en: 'Develop academic database search, cloud collaboration, copyright and citation integrity, automation mindset and ethical GenAI usage.',
      zh: '重点提升学术数据库检索、云端协作、版权与引用规范、自动化思维以及合乎学术诚信的生成式 AI 应用能力。',
    },
  },
  {
    id: 'postgrad_faculty',
    name: {
      vi: 'Học viên Sau Đại học, Giảng viên & Nhà nghiên cứu',
      en: 'Postgraduate, Lecturer & Academic Researcher',
      zh: '研究生、高校教师与科研人员',
    },
    subtitle: {
      vi: 'Chuẩn mục tiêu tham chiếu: Bậc 6–7 (Nâng cao – Chuyên sâu)',
      en: 'Target benchmark: Level 6–7 (Advanced – Specialized)',
      zh: '参考目标标准：第6–7级（高级至专精）',
    },
    overallTargetLevel: 6,
    domainTargets: { D1: 7, D2: 6, D3: 6, D4: 6, D5: 6, D6: 7 },
    focusAdvice: {
      vi: 'Hướng tới thẩm định dữ liệu/mô hình AI có tính phê phán, quản trị dữ liệu nghiên cứu có cấu trúc, thiết kế học liệu mở chuẩn giấy phép CC và dẫn dắt người học dùng AI minh bạch.',
      en: 'Aim for critical data and AI evaluation, structured research data governance, CC-licensed open educational design and mentoring responsible AI.',
      zh: '着力提升科研数据与 AI 模型批判性评估、结构化数据治理、开放许可课件开发，以及指导他人透明合规使用 AI。',
    },
  },
  {
    id: 'professional',
    name: {
      vi: 'Người đi làm, Chuyên viên & Quản lý',
      en: 'Working Professional, Specialist & Manager',
      zh: '职场人士、业务专家与管理者',
    },
    subtitle: {
      vi: 'Chuẩn mục tiêu tham chiếu: Bậc 5–6 (Nâng cao)',
      en: 'Target benchmark: Level 5–6 (Advanced)',
      zh: '参考目标标准：第5–6级（高级）',
    },
    overallTargetLevel: 6,
    domainTargets: { D1: 6, D2: 6, D3: 5, D4: 6, D5: 6, D6: 6 },
    focusAdvice: {
      vi: 'Tập trung tối ưu quy trình làm việc số, bảo mật dữ liệu tổ chức và khách hàng, ra quyết định dựa trên dữ liệu và tích hợp AI an toàn vào vận hành thực tế.',
      en: 'Focus on digital workflow optimization, organizational data privacy, data-driven decisions and safe enterprise AI integration.',
      zh: '聚焦数字化工作流优化、组织与客户数据隐私保护、数据驱动决策以及企业级 AI 的安全合规落地。',
    },
  },
];

export const COMPETENCE_DOMAINS: CompetenceDomainMeta[] = [
  {
    id: 'D1',
    roman: 'I',
    accentColor: '#146EBE',
    name: {
      vi: 'Khai thác dữ liệu và thông tin',
      en: 'Information and Data Literacy',
      zh: '数据与信息素养',
    },
    shortName: {
      vi: 'I. Dữ liệu & Thông tin',
      en: 'I. Data & Info',
      zh: 'I. 数据与信息',
    },
    summary: {
      vi: 'Xác định nhu cầu thông tin, tìm kiếm, lọc, đánh giá độ tin cậy của nguồn tin và tổ chức, lưu trữ dữ liệu trong môi trường có cấu trúc.',
      en: 'Articulate information needs, search, filter, critically evaluate source credibility and organize digital data in structured environments.',
      zh: '明确信息需求，在数字环境中检索、筛选、评估信息源可靠性，并在结构化环境中组织与管理数据。',
    },
    resources: [
      {
        id: 'res-d1-seo',
        kind: 'lab',
        url: '/mo-phong/seo-tim-kiem-ai/',
        title: {
          vi: 'Phòng Thí nghiệm Tìm kiếm Số & Truy hồi AI (BM25, GEO)',
          en: 'Digital Search & AI Retrieval Lab (BM25, GEO)',
          zh: '数字搜索与 AI 检索实验室 (BM25, GEO)',
        },
        reason: {
          vi: 'Rèn kỹ năng xây dựng chiến lược truy vấn, hiểu thuật toán xếp hạng và thẩm định nguồn trích dẫn (Năng lực 1.1 & 1.2).',
          en: 'Master search strategies, ranking logic and source verification (Competencies 1.1 & 1.2).',
          zh: '训练高级检索策略、理解排序机制并核验信息源可信度（对应能力 1.1 与 1.2）。',
        },
      },
      {
        id: 'res-d1-council',
        kind: 'lab',
        url: '/mo-phong/hoi-dong-khoa-hoc/',
        title: {
          vi: 'Phòng Thí nghiệm Hội đồng Khoa học & Thẩm định Trích dẫn',
          en: 'Academic Peer Review & Citation Audit Lab',
          zh: '学术评审与文献核验实验室',
        },
        reason: {
          vi: 'Thực hành kiểm định độ tin cậy dữ liệu, phát hiện bài báo bị rút và chuẩn hóa lưu trữ tài liệu nghiên cứu (Năng lực 1.2 & 1.3).',
          en: 'Practice data audit, retracted source detection and structured reference management (Competencies 1.2 & 1.3).',
          zh: '演练数据真实性核查、撤稿文献识别与结构化资料管理（对应能力 1.2 与 1.3）。',
        },
      },
      {
        id: 'res-d1-course',
        kind: 'course',
        url: '/course/nhap-mon-kinh-te-so/',
        title: {
          vi: 'Khóa học Nhập môn Kinh tế số',
          en: 'Introduction to the Digital Economy Course',
          zh: '数字经济导论课程',
        },
        reason: {
          vi: 'Nắm vững vai trò của dữ liệu, thông tin và hạ tầng số trong ra quyết định kinh tế – quản trị.',
          en: 'Build core foundations on how data and digital infrastructure drive decisions.',
          zh: '系统掌握数据、信息与数字基础设施在现代经济决策中的核心作用。',
        },
      },
    ],
  },
  {
    id: 'D2',
    roman: 'II',
    accentColor: '#0D9488',
    name: {
      vi: 'Giao tiếp và hợp tác trong môi trường số',
      en: 'Communication and Collaboration',
      zh: '数字沟通与协作',
    },
    shortName: {
      vi: 'II. Giao tiếp & Hợp tác',
      en: 'II. Comm & Collab',
      zh: 'II. 沟通与协作',
    },
    summary: {
      vi: 'Tương tác, chia sẻ có trích dẫn nguồn, thực hiện trách nhiệm công dân số, hợp tác đồng sáng tạo, tuân thủ nghi thức số và quản lý danh tính số.',
      en: 'Interact across digital channels, share with proper attribution, engage in digital citizenship, co-create, uphold netiquette and manage digital identity.',
      zh: '跨数字渠道高效互动、规范署名分享、履行数字公民责任、协同共创、遵守网络礼仪并管理数字身份。',
    },
    resources: [
      {
        id: 'res-d2-dao',
        kind: 'lab',
        url: '/mo-phong/dao-drep/',
        title: {
          vi: 'Phòng Thí nghiệm Quản trị Số, Biểu quyết & Trách nhiệm Công dân',
          en: 'Digital Governance, Voting & Civic Participation Lab',
          zh: '数字治理、投票机制与公民参与实验室',
        },
        reason: {
          vi: 'Trải nghiệm quy trình thảo luận cộng đồng, biểu quyết minh bạch và trách nhiệm công dân trong không gian số (Năng lực 2.3 & 2.4).',
          en: 'Experience transparent community deliberation and digital civic governance (Competencies 2.3 & 2.4).',
          zh: '体验数字社区协商、透明投票与数字公民治理流程（对应能力 2.3 与 2.4）。',
        },
      },
      {
        id: 'res-d2-web3',
        kind: 'lab',
        url: '/web3-hub/',
        title: {
          vi: 'Web3 Hub: Định danh phi tập trung (DID) & Chứng chỉ xác minh W3C',
          en: 'Web3 Hub: Decentralized Identity (DID) & Verifiable Credentials',
          zh: 'Web3 Hub：去中心化身份 (DID) 与可验证凭证',
        },
        reason: {
          vi: 'Hiểu sâu cách quản lý danh tính số, chữ ký xác thực và bảo vệ danh tiếng trực tuyến (Năng lực 2.6).',
          en: 'Understand digital identity management, verifiable credentials and online reputation protection (Competency 2.6).',
          zh: '深入理解数字身份管理、可验证凭证与在线声誉保护（对应能力 2.6）。',
        },
      },
      {
        id: 'res-d2-mkt',
        kind: 'course',
        url: '/course/khoa-hoc-digital-marketing-2023/',
        title: {
          vi: 'Khóa học Digital Marketing & Truyền thông Đa kênh',
          en: 'Digital Marketing & Omnichannel Communication Course',
          zh: '数字营销与全渠道传播课程',
        },
        reason: {
          vi: 'Lựa chọn kênh giao tiếp số phù hợp từng nhóm đối tượng và chuẩn mực ứng xử đa văn hóa (Năng lực 2.1, 2.2 & 2.5).',
          en: 'Select suitable digital communication channels and adapt messaging across audiences (Competencies 2.1, 2.2 & 2.5).',
          zh: '掌握不同受众场景下的数字沟通渠道选择与跨文化交流规范（对应能力 2.1、2.2 与 2.5）。',
        },
      },
    ],
  },
  {
    id: 'D3',
    roman: 'III',
    accentColor: '#D97706',
    name: {
      vi: 'Sáng tạo nội dung số',
      en: 'Digital Content Creation',
      zh: '数字内容创作',
    },
    shortName: {
      vi: 'III. Sáng tạo nội dung',
      en: 'III. Content & Code',
      zh: 'III. 内容与编程',
    },
    summary: {
      vi: 'Phát triển và biên tập nội dung số đa định dạng, tích hợp tái tạo tri thức mới, tuân thủ bản quyền – giấy phép mở và lập trình hướng dẫn máy tính.',
      en: 'Create and edit multi-format digital content, remix existing knowledge, apply copyright and open licenses, and write structured instructions/code.',
      zh: '创作与编辑多格式数字内容，整合重构知识体系，遵循版权与开放许可协议，并编写结构化程序指令。',
    },
    resources: [
      {
        id: 'res-d3-oer',
        kind: 'library',
        url: '/nguon-hoc-lieu-mo/',
        title: {
          vi: 'Nguồn Học liệu Mở (OER) & Thực hành Giấy phép Creative Commons',
          en: 'Open Educational Resources (OER) & Creative Commons Guide',
          zh: '开放教育资源 (OER) 与知识共享许可实践',
        },
        reason: {
          vi: 'Nắm vững cách tái sử dụng, pha trộn nội dung hợp pháp và gắn giấy phép mở CC BY (Năng lực 3.2 & 3.3).',
          en: 'Learn legal content reuse, remixing and Creative Commons licensing (Competencies 3.2 & 3.3).',
          zh: '掌握数字内容合规复用、二次创作与知识共享许可标注（对应能力 3.2 与 3.3）。',
        },
      },
      {
        id: 'res-d3-code',
        kind: 'course',
        url: '/course/khoa-hoc-lap-trinh-hop-dong-thong-minh-plutus-blockchain-cardano/',
        title: {
          vi: 'Khóa học Tư duy Thuật toán & Lập trình Hợp đồng thông minh',
          en: 'Algorithmic Thinking & Smart Contract Programming Course',
          zh: '算法思维与智能合约编程课程',
        },
        reason: {
          vi: 'Rèn tư duy phân rã bài toán thành chuỗi lệnh logic chặt chẽ cho hệ thống máy tính (Năng lực 3.4).',
          en: 'Practice decomposing problems into precise, verifiable computational instructions (Competency 3.4).',
          zh: '锻炼将复杂任务拆解为严谨计算机逻辑指令的编程思维（对应能力 3.4）。',
        },
      },
      {
        id: 'res-d3-skills',
        kind: 'skills',
        url: '/ai-skills/',
        title: {
          vi: 'Sàn AI Skills (Cấu trúc tài liệu, Slide, Báo cáo & Tự động hóa)',
          en: 'AI Skills Marketplace (Structured Docs, Slides & Automation)',
          zh: 'AI 技能市场（结构化文档、演示文稿与自动化）',
        },
        reason: {
          vi: 'Tham khảo chuẩn đóng gói quy trình sáng tạo nội dung số chuyên nghiệp (Năng lực 3.1 & 3.2).',
          en: 'Explore professional templates and structured workflows for digital content production (Competencies 3.1 & 3.2).',
          zh: '参考专业级数字内容生产与工作流封装规范（对应能力 3.1 与 3.2）。',
        },
      },
    ],
  },
  {
    id: 'D4',
    roman: 'IV',
    accentColor: '#DC2626',
    name: {
      vi: 'An toàn',
      en: 'Safety and Digital Wellbeing',
      zh: '数字安全与健康',
    },
    shortName: {
      vi: 'IV. An toàn số',
      en: 'IV. Digital Safety',
      zh: 'IV. 数字安全',
    },
    summary: {
      vi: 'Bảo vệ thiết bị và nội dung số, bảo vệ dữ liệu cá nhân và quyền riêng tư, giữ gìn sức khỏe thể chất – tinh thần (an sinh số) và giảm tác động môi trường của công nghệ.',
      en: 'Protect devices, personal data and privacy, safeguard physical and mental digital wellbeing, and recognize environmental impacts of digital tech.',
      zh: '保护设备与数字内容、个人数据与隐私安全，维护身心数字健康（防范网络欺凌），并降低技术使用的环境足迹。',
    },
    resources: [
      {
        id: 'res-d4-safety',
        kind: 'lab',
        url: '/mo-phong/an-toan-so/',
        title: {
          vi: 'Phòng Mô phỏng An toàn số & Chống lừa đảo (8 bài thực chiến)',
          en: 'Digital Safety & Anti-Phishing Simulation Lab (8 Modules)',
          zh: '数字安全与反诈实战模拟实验室（8个模块）',
        },
        reason: {
          vi: 'Thực hành nhận diện đường link giả, email phishing, deepfake, bảo mật mật khẩu/OTP và xử lý sự cố (Năng lực 4.1 & 4.2).',
          en: 'Hands-on training against phishing URLs, spoofed emails, deepfakes and credential leaks (Competencies 4.1 & 4.2).',
          zh: '实战演练钓鱼链接识别、伪造邮件防范、深度伪造识破与密码双因素保护（对应能力 4.1 与 4.2）。',
        },
      },
      {
        id: 'res-d4-carbon',
        kind: 'lab',
        url: '/mo-phong/san-tin-chi-carbon/',
        title: {
          vi: 'Phòng Mô phỏng Tín chỉ Carbon & Dấu chân Môi trường Số',
          en: 'Carbon Footprint & Green Transition Simulation Lab',
          zh: '碳信用与数字环境足迹模拟实验室',
        },
        reason: {
          vi: 'Hiểu định lượng về tiêu thụ năng lượng hạ tầng số, rác thải điện tử và giải pháp công nghệ xanh (Năng lực 4.4).',
          en: 'Quantify energy consumption, e-waste and sustainable digital practices (Competency 4.4).',
          zh: '量化理解数字基础设施能耗、电子废弃物与绿色低碳技术方案（对应能力 4.4）。',
        },
      },
      {
        id: 'res-d4-legal',
        kind: 'course',
        url: '/course/khoa-hoc-tai-chinh-phap-ly-blockchain/',
        title: {
          vi: 'Khóa học Pháp lý Dữ liệu, Tài sản số & Tuân thủ Quyền riêng tư',
          en: 'Digital Asset Law, Data Compliance & Privacy Course',
          zh: '数字资产法律、数据合规与隐私保护课程',
        },
        reason: {
          vi: 'Đọc hiểu chính sách quyền riêng tư, quy định bảo vệ dữ liệu cá nhân và phòng vệ rủi ro số (Năng lực 4.2 & 4.3).',
          en: 'Understand privacy policies, personal data regulations and online risk mitigation (Competencies 4.2 & 4.3).',
          zh: '掌握隐私政策解读、个人数据保护法规及网络风险防范（对应能力 4.2 与 4.3）。',
        },
      },
    ],
  },
  {
    id: 'D5',
    roman: 'V',
    accentColor: '#4F46E5',
    name: {
      vi: 'Giải quyết vấn đề',
      en: 'Problem Solving in Digital Environments',
      zh: '数字问题解决',
    },
    shortName: {
      vi: 'V. Giải quyết vấn đề',
      en: 'V. Problem Solving',
      zh: 'V. 问题解决',
    },
    summary: {
      vi: 'Chẩn đoán và khắc phục sự cố kỹ thuật, lựa chọn và tùy chỉnh giải pháp công nghệ theo nhu cầu, đổi mới sáng tạo quy trình và tự xác định khoảng trống năng lực số để bồi dưỡng.',
      en: 'Diagnose technical issues, evaluate and customize tech solutions, innovate workflows creatively, and identify digital competence gaps for continuous growth.',
      zh: '诊断并排除技术故障，按需评估与定制技术方案，创新数字化流程，并主动识别自身与团队的数字能力短板。',
    },
    resources: [
      {
        id: 'res-d5-ecom',
        kind: 'lab',
        url: '/mo-phong/van-hanh-thuong-mai-dien-tu/',
        title: {
          vi: 'Phòng Mô phỏng Vận hành Số & Tối ưu Quy trình Thực tiễn',
          en: 'Digital Operations & Workflow Optimization Simulation Lab',
          zh: '数字化运营与流程优化模拟实验室',
        },
        reason: {
          vi: 'Luyện kỹ năng phân tích điểm nghẽn vận hành và chọn công cụ số tối ưu hóa quy trình (Năng lực 5.2 & 5.3).',
          en: 'Analyze operational bottlenecks and apply digital tools to innovate processes (Competencies 5.2 & 5.3).',
          zh: '训练识别流程瓶颈并运用数字工具优化和创新业务的实战能力（对应能力 5.2 与 5.3）。',
        },
      },
      {
        id: 'res-d5-practice',
        kind: 'practice',
        url: '/luyen-tap/',
        title: {
          vi: 'Đấu trường Luyện tập Thích ứng FSRS & Chẩn đoán Lỗ hổng Kiến thức',
          en: 'Adaptive FSRS Practice Arena & Knowledge Gap Diagnostics',
          zh: 'FSRS 自适应实战练习场与知识短板诊断',
        },
        reason: {
          vi: 'Tự theo dõi câu sai, đo độ hiệu chỉnh tự tin và lấp khoảng trống năng lực số định kỳ (Năng lực 5.4).',
          en: 'Track mistakes, calibrate confidence and systematically close competence gaps (Competency 5.4).',
          zh: '持续追踪错题、校准自信度并系统性弥补数字能力短板（对应能力 5.4）。',
        },
      },
      {
        id: 'res-d5-glossary',
        kind: 'glossary',
        url: '/tu-dien/',
        title: {
          vi: 'Từ điển Kinh tế số & Công cụ Tra cứu Công thức Kỹ thuật',
          en: 'Digital Economy Glossary & Technical Formula Calculators',
          zh: '数字经济词典与技术公式计算工具',
        },
        reason: {
          vi: 'Cập nhật nhanh khái niệm công nghệ mới để chẩn đoán sự cố và chọn đúng giải pháp (Năng lực 5.1 & 5.2).',
          en: 'Quickly master emerging tech concepts to troubleshoot and select appropriate tools (Competencies 5.1 & 5.2).',
          zh: '快速掌握新兴技术概念，辅助技术排障与方案选型（对应能力 5.1 与 5.2）。',
        },
      },
    ],
  },
  {
    id: 'D6',
    roman: 'VI',
    accentColor: '#7C3AED',
    name: {
      vi: 'Ứng dụng trí tuệ nhân tạo',
      en: 'Artificial Intelligence Application',
      zh: '人工智能应用',
    },
    shortName: {
      vi: 'VI. Ứng dụng AI',
      en: 'VI. Applied AI',
      zh: 'VI. 人工智能应用',
    },
    summary: {
      vi: 'Hiểu nguyên lý hoạt động, khả năng và giới hạn của AI/GenAI; ứng dụng AI hiệu quả, đạo đức, bảo mật dữ liệu; thẩm định và kiểm chứng đầu ra của công cụ AI.',
      en: 'Understand AI and GenAI principles, capabilities and limits; apply AI ethically and securely; critically evaluate AI outputs, bias and reliability.',
      zh: '理解 AI 与生成式 AI 的工作原理、能力边界与局限；合乎伦理与隐私规范地应用 AI；批判性评估并核验 AI 工具输出。',
    },
    resources: [
      {
        id: 'res-d6-ailab',
        kind: 'lab',
        url: '/mo-phong/ai-data-lab/',
        title: {
          vi: 'Phòng Thí nghiệm AI & Dữ liệu (Làm sạch dữ liệu, Overfitting, RAG, Drift)',
          en: 'AI & Data Lab (Data Cleaning, Overfitting, RAG & Drift)',
          zh: 'AI 与数据实验室（数据清洗、过拟合、RAG 与漂移监控）',
        },
        reason: {
          vi: 'Hiểu tận gốc cách mô hình AI học từ dữ liệu, vì sao AI ảo giác (hallucination) và cách đánh giá độ chính xác mô hình (Năng lực 6.1 & 6.3).',
          en: 'Understand how AI learns, why hallucinations happen and how to audit model reliability (Competencies 6.1 & 6.3).',
          zh: '从底层理解 AI 模型训练逻辑、幻觉成因及模型可靠性评估方法（对应能力 6.1 与 6.3）。',
        },
      },
      {
        id: 'res-d6-ethics',
        kind: 'lab',
        url: '/mo-phong/hoi-dong-khoa-hoc/khai-bao-ai-liem-chinh/',
        title: {
          vi: 'Mô-đun Khai báo Sử dụng AI & Liêm chính Học thuật',
          en: 'AI Disclosure & Academic Integrity Module',
          zh: 'AI 使用声明与学术诚信实训模块',
        },
        reason: {
          vi: 'Thực hành sử dụng AI minh bạch, có trách nhiệm, bảo vệ dữ liệu nhạy cảm và chịu trách nhiệm về kết quả đầu ra (Năng lực 6.2).',
          en: 'Practice transparent AI disclosure, sensitive data protection and human accountability (Competency 6.2).',
          zh: '实训透明合规的 AI 使用声明、敏感数据脱敏与人类最终责任制（对应能力 6.2）。',
        },
      },
      {
        id: 'res-d6-byok',
        kind: 'skills',
        url: '/ai-lab/',
        title: {
          vi: 'Trợ lý AI Cá nhân (BYOK) & Sàn Kỹ năng AI Agent',
          en: 'Personal AI Lab (BYOK) & AI Agent Skills Studio',
          zh: '个人 AI 实验室 (BYOK) 与智能体技能工坊',
        },
        reason: {
          vi: 'Thiết kế prompt có cấu trúc, kiểm soát khóa API cá nhân an toàn và tích hợp AI vào quy trình học tập – làm việc (Năng lực 6.2 & 6.3).',
          en: 'Design structured prompts, manage API keys safely and integrate AI into daily workflows (Competencies 6.2 & 6.3).',
          zh: '练习结构化提示词设计、安全管理个人 API 密钥并将 AI 融入日常工作流（对应能力 6.2 与 6.3）。',
        },
      },
    ],
  },
];

export const SUB_COMPETENCIES: SubCompetencyMeta[] = [
  // ================= MIỀN I =================
  {
    code: '1.1',
    domainId: 'D1',
    name: {
      vi: 'Duyệt, tìm kiếm và lọc dữ liệu, thông tin và nội dung số',
      en: 'Browsing, searching and filtering data, information and digital content',
      zh: '浏览、检索与筛选数据、信息和数字内容',
    },
    description: {
      vi: 'Xác định nhu cầu thông tin, tìm kiếm, truy cập và điều hướng giữa các nguồn dữ liệu; xây dựng và cập nhật chiến lược tìm kiếm cá nhân.',
      en: 'Identify information needs, search and navigate digital data, and create and update personal search strategies.',
      zh: '明确信息需求，检索、访问并导航数字内容，建立并持续优化个人检索策略。',
    },
    tierDescriptors: {
      foundation: {
        vi: 'Bậc 1–2: Xác định được nhu cầu thông tin cơ bản và thực hiện tìm kiếm từ khóa đơn giản với sự hướng dẫn khi cần.',
        en: 'Level 1–2: Identify basic information needs and perform simple keyword searches with guidance when needed.',
        zh: '第1–2级：识别基本信息需求，并在必要指导下通过简单关键词查找数字内容。',
      },
      intermediate: {
        vi: 'Bậc 3–4: Tự tổ chức quy trình tìm kiếm rõ ràng, dùng bộ lọc/toán tử truy vấn phù hợp với nhu cầu cá nhân.',
        en: 'Level 3–4: Independently organize clear search queries using filters and operators tailored to own needs.',
        zh: '第3–4级：能按规范流程独立组织检索，结合个人需求运用筛选器与检索算符。',
      },
      advanced: {
        vi: 'Bậc 5–6: Linh hoạt điều chỉnh đa dạng chiến lược tìm kiếm nâng cao trong bối cảnh phức tạp và hướng dẫn được người khác.',
        en: 'Level 5–6: Flexibly adapt diverse advanced search strategies in complex contexts and guide others.',
        zh: '第5–6级：在复杂情境中灵活调整多种高级检索策略，并能指导他人高效获取数据。',
      },
      specialized: {
        vi: 'Bậc 7–8: Thiết kế giải pháp, quy trình truy hồi và lọc dữ liệu chuyên sâu cho bài toán phức tạp đa yếu tố.',
        en: 'Level 7–8: Design specialized retrieval pipelines and novel search methodologies for complex multi-factor domains.',
        zh: '第7–8级：针对多因素复杂问题设计专业级数据检索与筛选方案，并提出领域新流程。',
      },
    },
    upgradeAction: {
      vi: 'Luyện sử dụng toán tử tìm kiếm nâng cao (site:, filetype:, dấu ngoặc kép, loại trừ) và thiết lập nguồn tin/RSS/cơ sở dữ liệu học thuật chuẩn.',
      en: 'Practice advanced search operators (site:, filetype:, exact quotes, boolean exclusion) and curated academic/industry databases.',
      zh: '练习高级检索算符（site:、filetype:、精确引号、布尔排除）并建立权威学术与行业数据库检索清单。',
    },
  },
  {
    code: '1.2',
    domainId: 'D1',
    name: {
      vi: 'Đánh giá dữ liệu, thông tin và nội dung số',
      en: 'Evaluating data, information and digital content',
      zh: '评估数据、信息和数字内容',
    },
    description: {
      vi: 'Phân tích, so sánh và đánh giá có tính phê phán độ tin cậy, tính xác thực của nguồn dữ liệu cũng như nội dung thông tin số.',
      en: 'Analyze, compare and critically evaluate the credibility and reliability of data sources and digital content.',
      zh: '分析、对比并批判性评估数据源及数字内容的可信度、准确性与真实性。',
    },
    tierDescriptors: {
      foundation: {
        vi: 'Bậc 1–2: Nhận biết được mức độ tin cậy của các nguồn thông tin phổ biến với hướng dẫn cơ bản.',
        en: 'Level 1–2: Recognize basic credibility signals of common information sources with guidance.',
        zh: '第1–2级：在基础指导下能够初步识别常见信息源的可信度与准确性。',
      },
      intermediate: {
        vi: 'Bậc 3–4: Tự thực hiện phân tích, đối chiếu chéo nhiều nguồn để kiểm chứng độ chính xác của thông tin.',
        en: 'Level 3–4: Independently cross-check multiple sources to analyze and verify accuracy and relevance.',
        zh: '第3–4级：能独立对比分析多个信息源，交叉核验数据与内容的准确性。',
      },
      advanced: {
        vi: 'Bậc 5–6: Đánh giá có tính phê phán thiên kiến, phương pháp tạo dữ liệu trong bối cảnh phức tạp và hướng dẫn người khác kiểm chứng.',
        en: 'Level 5–6: Critically audit source bias, methodology and provenance in complex contexts and mentor others.',
        zh: '第5–6级：在复杂情境下批判性审视数据偏见与生成方法，并指导他人开展事实核查。',
      },
      specialized: {
        vi: 'Bậc 7–8: Xây dựng bộ tiêu chuẩn, khung kiểm định chất lượng và độ xác thực dữ liệu cho tổ chức hoặc lĩnh vực chuyên môn.',
        en: 'Level 7–8: Establish formal data verification frameworks and audit protocols for complex professional domains.',
        zh: '第7–8级：为专业领域或组织建立系统的数据质量审计框架与真伪核验标准。',
      },
    },
    upgradeAction: {
      vi: 'Áp dụng quy trình kiểm chứng nguồn gốc dữ liệu (tác giả, thời điểm, phương pháp thu thập, đối chiếu nguồn gốc gốc thay vì ảnh chụp màn hình).',
      en: 'Apply provenance verification (author credentials, timestamp, methodology and primary data check over screenshots).',
      zh: '落实溯源核查法（核对作者资质、发布时间、采集方法，追查原始出处而非仅凭截图转发）。',
    },
  },
  {
    code: '1.3',
    domainId: 'D1',
    name: {
      vi: 'Quản lý dữ liệu, thông tin và nội dung số',
      en: 'Managing data, information and digital content',
      zh: '管理数据、信息和数字内容',
    },
    description: {
      vi: 'Tổ chức, lưu trữ, phân loại và truy xuất dễ dàng dữ liệu, thông tin và nội dung số trong môi trường có cấu trúc.',
      en: 'Organize, store, classify and retrieve data, information and content in structured digital environments.',
      zh: '在结构化数字环境中对数据、信息与内容进行规范组织、存储、分类与高效检索。',
    },
    tierDescriptors: {
      foundation: {
        vi: 'Bậc 1–2: Biết lưu trữ tệp tin đơn giản và nhận biết nơi sắp xếp dữ liệu cơ bản.',
        en: 'Level 1–2: Save files simply and recognize basic folders or structured storage locations.',
        zh: '第1–2级：掌握简单的文件保存方法，能识别基本的结构化存储位置。',
      },
      intermediate: {
        vi: 'Bậc 3–4: Tự thiết lập cây thư mục, quy tắc đặt tên tệp và sao lưu có trật tự để truy xuất nhanh.',
        en: 'Level 3–4: Independently organize folder hierarchies, naming conventions and backups for reliable retrieval.',
        zh: '第3–4级：独立建立清晰的目录层级、文件命名规范与备份机制，便于快速调取。',
      },
      advanced: {
        vi: 'Bậc 5–6: Tối ưu hệ thống quản trị tri thức/dữ liệu có cấu trúc (metadata, phân bản, đồng bộ đám mây) cho cá nhân và nhóm.',
        en: 'Level 5–6: Optimize structured data systems (metadata, versioning, cloud sync) for personal and team workflows.',
        zh: '第5–6级：运用元数据、版本控制与云端同步优化个人与团队的结构化知识库。',
      },
      specialized: {
        vi: 'Bậc 7–8: Thiết kế kiến trúc quản trị vòng đời dữ liệu và quy trình lưu trữ chuẩn hóa cho bài toán tổ chức phức tạp.',
        en: 'Level 7–8: Architect enterprise data lifecycle governance and structured repository standards.',
        zh: '第7–8级：针对复杂组织场景设计数据全生命周期治理架构与标准化存储流程。',
      },
    },
    upgradeAction: {
      vi: 'Chuẩn hóa quy tắc đặt tên tệp (YYYY-MM-DD_DuAn_PhienBan), phân quyền lưu trữ theo nguyên tắc 3-2-1 và gắn thẻ metadata/tài liệu tham khảo.',
      en: 'Standardize file naming (YYYY-MM-DD_Project_Version), apply 3-2-1 backup rules and tag metadata/references.',
      zh: '统一文件命名规范（YYYY-MM-DD_项目_版本），执行 3-2-1 备份策略并完善元数据标签。',
    },
  },

  // ================= MIỀN II =================
  {
    code: '2.1',
    domainId: 'D2',
    name: {
      vi: 'Tương tác thông qua công nghệ số',
      en: 'Interacting through digital technologies',
      zh: '通过数字技术进行互动',
    },
    description: {
      vi: 'Tương tác qua nhiều công nghệ số khác nhau và lựa chọn phương tiện giao tiếp số phù hợp nhất với từng bối cảnh cụ thể.',
      en: 'Interact through diverse digital technologies and select appropriate digital communication means for a given context.',
      zh: '通过多种数字技术开展互动，并根据具体情境选择最恰当的数字沟通方式。',
    },
    tierDescriptors: {
      foundation: {
        vi: 'Bậc 1–2: Chọn được công cụ nhắn tin, email hoặc gọi trực tuyến đơn giản phù hợp bối cảnh cơ bản.',
        en: 'Level 1–2: Select simple messaging, email or video call tools for basic contexts.',
        zh: '第1–2级：能在基本场景下选择简单的即时通讯、电子邮件或视频通话工具。',
      },
      intermediate: {
        vi: 'Bậc 3–4: Độc lập lựa chọn và kết hợp nhiều kênh giao tiếp số (đồng bộ và bất đồng bộ) theo mục đích công việc.',
        en: 'Level 3–4: Independently combine synchronous and asynchronous channels tailored to specific communication goals.',
        zh: '第3–4级：能根据任务目标独立选择并组合同步与异步数字沟通渠道。',
      },
      advanced: {
        vi: 'Bậc 5–6: Thích nghi linh hoạt đa kênh giao tiếp trong bối cảnh phức tạp và hướng dẫn nhóm chọn kênh tối ưu.',
        en: 'Level 5–6: Adapt multi-channel communication strategies in complex contexts and guide teams on channel selection.',
        zh: '第5–6级：在复杂多方情境下灵活适配最佳沟通矩阵，并指导团队高效选用沟通工具。',
      },
      specialized: {
        vi: 'Bậc 7–8: Thiết kế kiến trúc giao tiếp số và quy trình tương tác đa bên cho tổ chức hoặc dự án quy mô lớn.',
        en: 'Level 7–8: Design organizational digital communication architectures and novel multi-party interaction workflows.',
        zh: '第7–8级：为大型项目或组织设计数字化沟通架构与多方协同交互新流程。',
      },
    },
    upgradeAction: {
      vi: 'Phân tách rõ kênh giao tiếp khẩn cấp (đồng bộ) với kênh lưu vết quyết định/tài liệu (email, hệ thống quản lý công việc bất đồng bộ).',
      en: 'Separate urgent synchronous channels from asynchronous decision-logging channels (email, issue trackers).',
      zh: '明确区分紧急实时沟通渠道与留痕异步决策渠道（邮件、工单或项目看板）。',
    },
  },
  {
    code: '2.2',
    domainId: 'D2',
    name: {
      vi: 'Chia sẻ thông tin và nội dung thông qua công nghệ số',
      en: 'Sharing information and content through digital technologies',
      zh: '通过数字技术分享信息与内容',
    },
    description: {
      vi: 'Chia sẻ dữ liệu, thông tin qua công cụ số phù hợp; đóng vai trò trung gian chia sẻ có trách nhiệm và thực hành trích dẫn, ghi chú nguồn đúng chuẩn.',
      en: 'Share data and digital content via suitable tools, act as a responsible intermediary, and apply proper referencing and attribution.',
      zh: '通过合适的数字工具分享数据与内容，发挥负责任的传播中介作用，并规范执行引用与来源署名。',
    },
    tierDescriptors: {
      foundation: {
        vi: 'Bậc 1–2: Nhận biết công cụ chia sẻ tệp cơ bản và hiểu cần ghi rõ nguồn gốc nội dung khi chia sẻ.',
        en: 'Level 1–2: Recognize simple file-sharing tools and basic source attribution practices.',
        zh: '第1–2级：识别基本的数字分享工具，知晓转发分享时需注明基本来源。',
      },
      intermediate: {
        vi: 'Bậc 3–4: Vận dụng phân quyền chia sẻ đúng đối tượng và áp dụng chuẩn trích dẫn, ghi nguồn rõ ràng.',
        en: 'Level 3–4: Share content with appropriate access permissions and apply consistent citation and attribution methods.',
        zh: '第3–4级：能正确设置分享权限，并在传播信息时规范运用引用与来源标注方法。',
      },
      advanced: {
        vi: 'Bậc 5–6: Đánh giá kênh phân phối tối ưu, điều chỉnh chuẩn trích dẫn theo từng lĩnh vực và hướng dẫn người khác chia sẻ an toàn.',
        en: 'Level 5–6: Evaluate optimal sharing platforms, adapt attribution standards across domains and mentor others.',
        zh: '第5–6级：评估最优分发渠道，跨领域灵活适配引用规范，并指导他人安全合规分享。',
      },
      specialized: {
        vi: 'Bậc 7–8: Xây dựng quy chế chia sẻ tri thức, phân quyền dữ liệu và chuẩn trích dẫn cho hệ sinh thái học thuật/doanh nghiệp.',
        en: 'Level 7–8: Design institutional knowledge-sharing governance, access policies and attribution standards.',
        zh: '第7–8级：为学术机构或企业构建知识共享机制、数据权限体系与溯源引用标准。',
      },
    },
    upgradeAction: {
      vi: 'Kiểm tra quyền truy cập (Chỉ xem / Nhận xét / Chỉnh sửa, thời hạn link) trước khi gửi và luôn đính kèm trích dẫn nguồn gốc chuẩn.',
      en: 'Audit link permissions (View/Comment/Edit and expiry) before sharing and always attach primary source citations.',
      zh: '分享前严格核查链接权限（仅查看/评论/编辑及有效期），并始终附带规范的原始出处引用。',
    },
  },
  {
    code: '2.3',
    domainId: 'D2',
    name: {
      vi: 'Sử dụng công nghệ số để thực hiện trách nhiệm công dân',
      en: 'Engaging in citizenship through digital technologies',
      zh: '利用数字技术履行公民责任',
    },
    description: {
      vi: 'Tham gia đóng góp cho xã hội thông qua sử dụng dịch vụ số công và tư; tìm kiếm cơ hội trao quyền và thúc đẩy sự tham gia công dân tích cực.',
      en: 'Participate in society through public and private digital services and seek opportunities for civic empowerment via technology.',
      zh: '通过使用公共与私营数字服务参与社会生活，借助数字技术促进公众赋能与积极的社会参与。',
    },
    tierDescriptors: {
      foundation: {
        vi: 'Bậc 1–2: Xác định và bước đầu sử dụng được các dịch vụ công trực tuyến, tiện ích số thiết yếu.',
        en: 'Level 1–2: Identify and perform basic tasks on essential public and private digital services.',
        zh: '第1–2级：识别并能在指导下使用基本的在线公共服务与民生数字平台。',
      },
      intermediate: {
        vi: 'Bậc 3–4: Chủ động sử dụng dịch vụ công số, định danh điện tử, thanh toán số và tham gia phản hồi cộng đồng văn minh.',
        en: 'Level 3–4: Independently use digital public portals, e-ID, digital payments and constructive civic feedback channels.',
        zh: '第3–4级：独立使用政务服务平台、电子身份、数字支付并理性参与社区公共意见反馈。',
      },
      advanced: {
        vi: 'Bậc 5–6: Lựa chọn, thích nghi linh hoạt các nền tảng số để đóng góp sáng kiến cộng đồng và hỗ trợ người yếu thế tiếp cận dịch vụ số.',
        en: 'Level 5–6: Adapt digital platforms to advance community initiatives and help others navigate digital public services.',
        zh: '第5–6级：灵活运用数字平台推动公益与社区倡议，并协助他人无障碍使用数字公共服务。',
      },
      specialized: {
        vi: 'Bậc 7–8: Thiết kế giải pháp, sáng kiến chuyển đổi số phục vụ cộng đồng và đề xuất mô hình tham gia công dân số minh bạch.',
        en: 'Level 7–8: Design civic-tech solutions and propose innovative models for inclusive digital participation.',
        zh: '第7–8级：设计服务公共利益的数字化解决方案，提出包容、透明的数字公民参与新模式。',
      },
    },
    upgradeAction: {
      vi: 'Thành thạo quy trình nộp hồ sơ dịch vụ công trực tuyến, chữ ký số cá nhân và hỗ trợ người thân thực hiện thủ tục số an toàn.',
      en: 'Master online public service workflows and digital signatures, and assist family or peers in safe digital civic tasks.',
      zh: '熟练掌握在线政务办理与个人数字签名流程，并协助家人或同伴安全使用公共数字服务。',
    },
  },
  {
    code: '2.4',
    domainId: 'D2',
    name: {
      vi: 'Hợp tác thông qua công nghệ số',
      en: 'Collaborating through digital technologies',
      zh: '通过数字技术开展协作',
    },
    description: {
      vi: 'Sử dụng các công cụ và nền tảng số cho quá trình làm việc nhóm, đồng xây dựng và đồng sáng tạo dữ liệu, tài nguyên, tri thức.',
      en: 'Use digital tools and platforms for collaborative processes and for co-constructing and co-creating data, resources and knowledge.',
      zh: '运用数字工具与平台开展团队协作，共同构建和共创数据、资源与知识成果。',
    },
    tierDescriptors: {
      foundation: {
        vi: 'Bậc 1–2: Chọn và thao tác được trên tài liệu chia sẻ hoặc bảng làm việc chung đơn giản.',
        en: 'Level 1–2: Use simple shared documents or basic online collaboration boards.',
        zh: '第1–2级：能选择并使用简单的共享文档或基础在线协作工具。',
      },
      intermediate: {
        vi: 'Bậc 3–4: Tự phối hợp biên tập đồng thời, theo dõi lịch sử chỉnh sửa và quản lý tiến độ nhóm trên nền tảng số.',
        en: 'Level 3–4: Independently co-edit documents, track version history and coordinate tasks on digital platforms.',
        zh: '第3–4级：独立参与云端协同编辑、追踪版本历史并在协作平台上管理任务进度。',
      },
      advanced: {
        vi: 'Bậc 5–6: Đề xuất và tùy biến bộ công cụ hợp tác tối ưu cho nhóm đa chức năng, xử lý xung đột phiên bản phức tạp.',
        en: 'Level 5–6: Configure optimal collaboration toolchains for cross-functional teams and resolve complex workflow conflicts.',
        zh: '第5–6级：为跨职能团队配置最优协作工具链，高效解决版本冲突与协同瓶颈。',
      },
      specialized: {
        vi: 'Bậc 7–8: Thiết kế quy trình đồng sáng tạo tri thức quy mô lớn và chuẩn hóa khung cộng tác số cho tổ chức.',
        en: 'Level 7–8: Architect large-scale co-creation ecosystems and institutional digital collaboration frameworks.',
        zh: '第7–8级：设计大规模知识共创机制，建立组织级数字化协同标准与创新流程。',
      },
    },
    upgradeAction: {
      vi: 'Áp dụng quy trình cộng tác có kiểm soát phiên bản (chế độ Đề xuất/Suggesting, bình luận gắn người phụ trách, lịch sử thay đổi/Git).',
      en: 'Adopt version-controlled collaboration (Suggesting mode, assigned action comments, changelogs or Git).',
      zh: '采用受控版本协作规范（建议模式、指派责任人的批注、变更日志或 Git 协同）。',
    },
  },
  {
    code: '2.5',
    domainId: 'D2',
    name: {
      vi: 'Thực hiện quy tắc ứng xử trên mạng',
      en: 'Netiquette and digital behavioral norms',
      zh: '践行网络行为规范与数字礼仪',
    },
    description: {
      vi: 'Nhận thức và thực hành chuẩn mực hành vi, nghi thức số; điều chỉnh chiến lược giao tiếp phù hợp đối tượng và tôn trọng đa dạng văn hóa, thế hệ.',
      en: 'Apply behavioral norms and netiquette in digital interactions, adapt communication to audiences, and respect cultural and generational diversity.',
      zh: '掌握并践行数字环境行为准则与网络礼仪，因人制宜调整沟通策略，尊重文化与代际多样性。',
    },
    tierDescriptors: {
      foundation: {
        vi: 'Bậc 1–2: Phân biệt được hành vi lịch sự/không phù hợp cơ bản và tôn trọng người khác khi giao tiếp trực tuyến.',
        en: 'Level 1–2: Distinguish basic polite vs. inappropriate online behavior and respect diversity.',
        zh: '第1–2级：区分基本的得体与不当网络言行，在在线交流中保持礼貌与尊重。',
      },
      intermediate: {
        vi: 'Bậc 3–4: Chủ động điều chỉnh văn phong, nghi thức giao tiếp số phù hợp với từng nhóm đối tượng và bối cảnh văn hóa.',
        en: 'Level 3–4: Independently adapt tone, etiquette and communication style across different audiences and cultures.',
        zh: '第3–4级：根据不同受众、场合与文化背景，主动调整数字沟通语气与礼仪规范。',
      },
      advanced: {
        vi: 'Bậc 5–6: Xử lý khéo léo bất đồng trực tuyến, điều phối thảo luận đa văn hóa/đa thế hệ chuẩn mực và làm gương cho cộng đồng.',
        en: 'Level 5–6: De-escalate online conflicts, moderate cross-cultural or multi-generational discussions and mentor peers.',
        zh: '第5–6级：妥善化解线上分歧，高质量主持跨文化与跨代际讨论，并引导团队正向交流。',
      },
      specialized: {
        vi: 'Bậc 7–8: Xây dựng bộ quy tắc ứng xử số, chính sách điều tiết cộng đồng văn minh và bao trùm cho tổ chức.',
        en: 'Level 7–8: Formulate institutional codes of digital conduct and inclusive community moderation policies.',
        zh: '第7–8级：制定组织级数字行为准则与包容、健康的社区治理机制。',
      },
    },
    upgradeAction: {
      vi: 'Rèn kỹ năng phản biện dựa trên lập luận thay vì công kích cá nhân, kiểm tra ngữ cảnh văn hóa – thế hệ trước khi phát ngôn công khai.',
      en: 'Practice evidence-based critique over personal remarks and check cultural/generational context before posting publicly.',
      zh: '坚持就事论事的理性探讨而非人身攻击，公开发言前审视跨文化与跨代际语境。',
    },
  },
  {
    code: '2.6',
    domainId: 'D2',
    name: {
      vi: 'Quản lý danh tính số',
      en: 'Managing digital identity and online reputation',
      zh: '管理数字身份与在线声誉',
    },
    description: {
      vi: 'Tạo và quản lý một hoặc nhiều danh tính số để bảo vệ danh tiếng trực tuyến; kiểm soát dấu vết dữ liệu do bản thân tạo ra trên các nền tảng.',
      en: 'Create and manage one or multiple digital identities, protect online reputation, and manage data footprints across digital services.',
      zh: '创建并管理一个或多个数字身份以维护在线声誉，掌控自身在各类平台与服务中留下的数字足迹。',
    },
    tierDescriptors: {
      foundation: {
        vi: 'Bậc 1–2: Nhận biết khái niệm danh tính số, dấu vết số và cách cơ bản bảo vệ hình ảnh cá nhân trên mạng.',
        en: 'Level 1–2: Identify digital identity concepts, basic data trails and simple ways to protect online reputation.',
        zh: '第1–2级：认识数字身份与数字足迹概念，了解维护个人网络形象的基本做法。',
      },
      intermediate: {
        vi: 'Bậc 3–4: Quản lý tách bạch hồ sơ học thuật/công việc với cá nhân, chủ động kiểm soát dữ liệu hiển thị công khai.',
        en: 'Level 3–4: Manage distinct professional and personal profiles and actively control public digital footprints.',
        zh: '第3–4级：合理区分职业/学术身份与私人账号，主动管理公开可见的个人数据足迹。',
      },
      advanced: {
        vi: 'Bậc 5–6: Xây dựng uy tín số chuyên nghiệp nhất quán trên nhiều nền tảng và xử lý hiệu quả rủi ro xâm phạm danh tính.',
        en: 'Level 5–6: Strategically curate multi-platform digital reputation and mitigate identity impersonation risks.',
        zh: '第5–6级：跨平台构建一致的专业数字声誉，能有效应对身份冒用与声誉风险。',
      },
      specialized: {
        vi: 'Bậc 7–8: Thiết kế giải pháp quản trị định danh số, bảo vệ thương hiệu và danh tiếng trực tuyến cho tổ chức/cộng đồng.',
        en: 'Level 7–8: Design digital identity governance and online reputation protection strategies for organizations.',
        zh: '第7–8级：为组织或社区设计数字身份治理架构与系统化的在线声誉保护方案。',
      },
    },
    upgradeAction: {
      vi: 'Rà soát định kỳ dấu vết số của bản thân trên công cụ tìm kiếm, chuẩn hóa hồ sơ chuyên môn (ORCID/LinkedIn) và thu hồi quyền ứng dụng cũ.',
      en: 'Audit your search-engine footprint periodically, standardize professional profiles (ORCID/LinkedIn) and revoke stale app permissions.',
      zh: '定期检索审视自身网络足迹，规范学术/职业主页（如 ORCID/LinkedIn），并清理闲置第三方应用授权。',
    },
  },

  // ================= MIỀN III =================
  {
    code: '3.1',
    domainId: 'D3',
    name: {
      vi: 'Phát triển nội dung số',
      en: 'Developing multi-format digital content',
      zh: '开发多格式数字内容',
    },
    description: {
      vi: 'Tạo lập và biên tập nội dung số ở nhiều định dạng khác nhau (văn bản, bảng biểu, đồ họa, âm thanh, video) để diễn đạt ý tưởng hiệu quả.',
      en: 'Create and edit digital content in diverse formats (text, data tables, graphics, audio, video) to express ideas clearly.',
      zh: '以文本、图表、图像、音视频等多种格式创建和编辑数字内容，清晰高效地表达观点。',
    },
    tierDescriptors: {
      foundation: {
        vi: 'Bậc 1–2: Tạo và chỉnh sửa được nội dung đơn giản ở một số định dạng quen thuộc như văn bản hoặc trang trình chiếu.',
        en: 'Level 1–2: Create and edit simple content in familiar formats such as basic documents or slides.',
        zh: '第1–2级：能使用常见工具创建和编辑简单的文档或演示文稿等基础数字内容。',
      },
      intermediate: {
        vi: 'Bậc 3–4: Độc lập sản xuất nội dung số có cấu trúc rõ ràng, kết hợp đa phương tiện phổ biến phù hợp mục tiêu truyền đạt.',
        en: 'Level 3–4: Independently produce well-structured multimedia content suited to the target audience.',
        zh: '第3–4级：独立制作结构清晰的多媒体数字内容，格式选择贴合传播目标。',
      },
      advanced: {
        vi: 'Bậc 5–6: Làm chủ nhiều định dạng chuyên nghiệp, tối ưu khả năng tiếp cận (accessibility) và hướng dẫn người khác sản xuất nội dung.',
        en: 'Level 5–6: Master diverse professional formats, optimize accessibility standards and guide others in production.',
        zh: '第5–6级：熟练驾驭多种专业格式并兼顾无障碍访问标准，能指导他人高效创作。',
      },
      specialized: {
        vi: 'Bậc 7–8: Thiết kế quy trình xuất bản số đa kênh, tiêu chuẩn chất lượng nội dung và định dạng tương tác mới cho lĩnh vực.',
        en: 'Level 7–8: Architect multi-channel digital publishing pipelines and innovative interactive content standards.',
        zh: '第7–8级：设计多渠道数字出版管线、内容质量标准与创新型交互内容形态。',
      },
    },
    upgradeAction: {
      vi: 'Sử dụng hệ thống kiểu dáng (Styles/Templates), trực quan hóa số liệu đúng chuẩn và bổ sung văn bản thay thế (alt-text) cho hình ảnh.',
      en: 'Use structured document styles/templates, accurate data visualizations and descriptive alt-text for accessibility.',
      zh: '规范使用文档样式模板与数据可视化图表，并为图像补充无障碍替代文本（alt-text）。',
    },
  },
  {
    code: '3.2',
    domainId: 'D3',
    name: {
      vi: 'Tích hợp và tạo lập lại nội dung số',
      en: 'Integrating and re-elaborating digital content',
      zh: '整合与重构数字内容',
    },
    description: {
      vi: 'Sửa đổi, tinh chỉnh, kết hợp thông tin và tài nguyên số hiện có vào vốn tri thức để tạo ra nội dung, sản phẩm mới độc đáo và phù hợp.',
      en: 'Modify, refine, improve and integrate existing information and content to create new, original and relevant knowledge.',
      zh: '对既有数字资源进行修改、提炼与融合，将其纳入知识体系并创造出新颖、契合需求的新内容。',
    },
    tierDescriptors: {
      foundation: {
        vi: 'Bậc 1–2: Biết chọn lọc và ghép nối các mục nội dung đơn giản dưới sự hướng dẫn để tạo bản tổng hợp cơ bản.',
        en: 'Level 1–2: Select and combine simple content items with guidance to produce basic summaries.',
        zh: '第1–2级：能在指导下选取并组合简单资料，形成基础的汇总内容。',
      },
      intermediate: {
        vi: 'Bậc 3–4: Tự tổng hợp tài liệu từ nhiều nguồn, biên tập lại mạch lạc và chuyển đổi định dạng tạo giá trị mới.',
        en: 'Level 3–4: Independently synthesize multi-source materials and restructure them into coherent new outputs.',
        zh: '第3–4级：独立综合多源资料并进行结构化改写与格式转换，产出有新意的内容。',
      },
      advanced: {
        vi: 'Bậc 5–6: Đánh giá và kết hợp tinh tế các bộ dữ liệu, đa phương tiện phức tạp để tạo sản phẩm tri thức độc đáo.',
        en: 'Level 5–6: Critically select and fuse complex datasets and media streams into high-value original artifacts.',
        zh: '第5–6级：精准筛选并深度融合复杂数据集与多模态资源，打造高价值原创知识产品。',
      },
      specialized: {
        vi: 'Bậc 7–8: Sáng tạo phương pháp luận tổng hợp tri thức liên ngành và dẫn dắt đội ngũ tái cấu trúc tài nguyên số.',
        en: 'Level 7–8: Pioneer cross-disciplinary knowledge synthesis frameworks and lead institutional content remixing.',
        zh: '第7–8级：开创跨学科数字知识融合方法论，引领团队开展高水平数字资产重构。',
      },
    },
    upgradeAction: {
      vi: 'Thực hành chuyển hóa báo cáo dài hoặc bảng dữ liệu thô thành infographic, dashboard tóm tắt hoặc kịch bản thuyết trình có luận điểm riêng.',
      en: 'Practice transforming raw datasets or long reports into executive dashboards, infographics or analytical briefs.',
      zh: '练习将原始数据表或长篇报告提炼重构为可视化看板、信息图或具独立见解的分析简报。',
    },
  },
  {
    code: '3.3',
    domainId: 'D3',
    name: {
      vi: 'Thực thi bản quyền và giấy phép',
      en: 'Copyright and licensing compliance',
      zh: '执行版权与许可协议',
    },
    description: {
      vi: 'Hiểu và áp dụng đúng quy định pháp luật về quyền tác giả, sở hữu trí tuệ và các hệ thống giấy phép (như Creative Commons, mã nguồn mở) cho dữ liệu và nội dung số.',
      en: 'Understand and apply copyright rules, intellectual property laws and licensing frameworks (Creative Commons, OSS) to digital data and content.',
      zh: '理解并正确应用著作权、知识产权法规及各类数字许可协议（如知识共享 CC、开源协议）。',
    },
    tierDescriptors: {
      foundation: {
        vi: 'Bậc 1–2: Nhận biết rằng nội dung trên mạng có bản quyền và không được sao chép tùy tiện không ghi nguồn.',
        en: 'Level 1–2: Recognize basic copyright rules and understand that online content is not automatically free to copy.',
        zh: '第1–2级：认识到网络内容受版权保护，不能随意复制盗用。',
      },
      intermediate: {
        vi: 'Bậc 3–4: Phân biệt được các giấy phép phổ biến (Bản quyền đầy đủ, CC BY, CC BY-NC, MIT) để sử dụng tài nguyên hợp pháp.',
        en: 'Level 3–4: Distinguish common licenses (All Rights Reserved, CC BY, CC BY-NC, MIT) for lawful reuse.',
        zh: '第3–4级：能区分常见许可类型（保留所有权利、CC BY、CC BY-NC、开源协议）并合规使用资源。',
      },
      advanced: {
        vi: 'Bậc 5–6: Áp dụng chính xác điều khoản giấy phép cho dự án hỗn hợp và chọn giấy phép phù hợp nhất khi công bố sản phẩm số.',
        en: 'Level 5–6: Resolve licensing compatibility across composite projects and choose optimal licenses when publishing.',
        zh: '第5–6级：在复合项目中准确处理许可证兼容性，并为自有数字成果选用最恰当的发布许可。',
      },
      specialized: {
        vi: 'Bậc 7–8: Tư vấn, xây dựng chính sách sở hữu trí tuệ số, cấp phép dữ liệu mở và quản trị bản quyền cho tổ chức.',
        en: 'Level 7–8: Formulate institutional digital IP policies, open-data licensing strategies and compliance frameworks.',
        zh: '第7–8级：制定组织级数字知识产权政策、开放数据许可战略与合规审查体系。',
      },
    },
    upgradeAction: {
      vi: 'Kiểm tra điều kiện giấy phép (thương mại/phi thương mại, phái sinh, ghi công) của mọi ảnh, font, mã nguồn và dữ liệu trước khi đưa vào sản phẩm.',
      en: 'Verify license terms (commercial use, derivatives, attribution) for every image, font, code snippet and dataset.',
      zh: '在项目中使用任何图片、字体、代码或数据集前，逐一核验其商业用途、演绎修改与署名条款。',
    },
  },
  {
    code: '3.4',
    domainId: 'D3',
    name: {
      vi: 'Lập trình',
      en: 'Programming and computational automation',
      zh: '编程与自动化逻辑',
    },
    description: {
      vi: 'Lập kế hoạch và phát triển một chuỗi các câu lệnh logic, dễ hiểu cho hệ thống máy tính để giải quyết bài toán hoặc tự động hóa nhiệm vụ cụ thể.',
      en: 'Plan and develop sequences of understandable instructions for a computing system to solve a given problem or automate a specific task.',
      zh: '规划并编写计算机系统可执行的结构化指令序列，以解决特定问题或自动化完成具体任务。',
    },
    tierDescriptors: {
      foundation: {
        vi: 'Bậc 1–2: Liệt kê được chuỗi bước/hướng dẫn logic đơn giản (hoặc công thức bảng tính cơ bản) để máy tính thực hiện tác vụ nhỏ.',
        en: 'Level 1–2: List simple step-by-step instructions or basic spreadsheet formulas to perform a simple task.',
        zh: '第1–2级：能列出简单的分步逻辑指令或基础表格公式，让计算机完成简单任务。',
      },
      intermediate: {
        vi: 'Bậc 3–4: Tự viết công thức điều kiện, macro, quy trình no-code/low-code hoặc kịch bản lệnh cơ bản xử lý công việc thường ngày.',
        en: 'Level 3–4: Independently write conditional formulas, workflows or basic scripts to solve routine tasks.',
        zh: '第3–4级：能独立编写条件公式、低代码自动化流程或基础脚本解决日常任务。',
      },
      advanced: {
        vi: 'Bậc 5–6: Viết, kiểm thử và gỡ lỗi chương trình/script (Python, SQL, Apps Script, JS...) để tự động hóa bài toán phức tạp và hướng dẫn người khác.',
        en: 'Level 5–6: Develop, test and debug structured scripts/programs to solve complex tasks and mentor others.',
        zh: '第5–6级：能编写、测试和调试脚本或程序（如 Python、SQL、JS）解决复杂任务，并指导他人。',
      },
      specialized: {
        vi: 'Bậc 7–8: Thiết kế kiến trúc phần mềm, thuật toán tối ưu cho bài toán quy mô lớn và đóng góp chuẩn kỹ thuật/mã nguồn cho cộng đồng.',
        en: 'Level 7–8: Architect scalable software systems and algorithms, proposing new engineering workflows for the field.',
        zh: '第7–8级：设计可扩展的软件架构与核心算法，为专业领域提出新的工程范式或开源贡献。',
      },
    },
    upgradeAction: {
      vi: 'Bắt đầu từ tự động hóa bảng tính ( hàm mảng, Power Query, Apps Script) hoặc Python cơ bản để tự động hóa một tác vụ lặp lại hằng tuần.',
      en: 'Automate one repetitive weekly task using advanced spreadsheet functions, Apps Script, workflow builders or Python.',
      zh: '从高级表格函数、自动化工作流或基础 Python 入手，每周改造并自动化一项重复性手工任务。',
    },
  },

  // ================= MIỀN IV =================
  {
    code: '4.1',
    domainId: 'D4',
    name: {
      vi: 'Bảo vệ thiết bị',
      en: 'Protecting devices and digital content',
      zh: '保护设备与数字内容安全',
    },
    description: {
      vi: 'Bảo vệ thiết bị và nội dung số; nhận diện rủi ro, mối đe dọa an ninh mạng và áp dụng các biện pháp kỹ thuật bảo mật đáng tin cậy.',
      en: 'Protect devices and digital content, understand risks and cyber threats, and apply reliable security and safety measures.',
      zh: '保护终端设备与数字内容安全，识别网络风险与威胁，落实可靠的安全防护技术措施。',
    },
    tierDescriptors: {
      foundation: {
        vi: 'Bậc 1–2: Biết khóa màn hình, đặt mật khẩu cơ bản và nhận biết dấu hiệu phần mềm độc hại đơn giản.',
        en: 'Level 1–2: Apply basic screen locks, passwords and recognize simple malware or suspicious link warnings.',
        zh: '第1–2级：掌握屏幕锁定、基础密码设置，能识别简单的恶意软件或可疑链接提示。',
      },
      intermediate: {
        vi: 'Bậc 3–4: Chủ động cập nhật hệ điều hành, bật xác thực đa yếu tố (2FA/MFA), dùng trình quản lý mật khẩu và sao lưu định kỳ.',
        en: 'Level 3–4: Independently maintain OS updates, enable 2FA/MFA, use password managers and run regular backups.',
        zh: '第3–4级：主动保持系统更新、启用双因素认证（2FA/MFA）、使用密码管理器并定期备份。',
      },
      advanced: {
        vi: 'Bậc 5–6: Cấu hình bảo mật nâng cao (mã hóa ổ đĩa, phân tách mạng, khóa phần cứng/Passkey), xử lý sự cố và hướng dẫn người khác.',
        en: 'Level 5–6: Configure advanced security (disk encryption, passkeys, network hygiene), respond to threats and train others.',
        zh: '第5–6级：配置磁盘加密、通行密钥（Passkey）与网络隔离等强化措施，能应急处置风险并指导他人。',
      },
      specialized: {
        vi: 'Bậc 7–8: Thiết kế kiến trúc an toàn thông tin (Zero Trust), quy trình ứng cứu sự cố và tiêu chuẩn bảo mật thiết bị cho tổ chức.',
        en: 'Level 7–8: Design organizational security architectures, threat-modeling standards and incident response playbooks.',
        zh: '第7–8级：设计组织级零信任终端安全架构、威胁建模体系与网络安全应急响应规范。',
      },
    },
    upgradeAction: {
      vi: 'Chuyển toàn bộ tài khoản quan trọng sang mật khẩu độc nhất kèm xác thực 2 lớp bằng ứng dụng Authenticator hoặc Passkey, bật tự động cập nhật bảo mật.',
      en: 'Migrate critical accounts to unique passwords with Authenticator/Passkey MFA and enforce automatic security patches.',
      zh: '为所有核心账号启用独立强密码与身份验证器/Passkey 多因素认证，并开启自动安全补丁更新。',
    },
  },
  {
    code: '4.2',
    domainId: 'D4',
    name: {
      vi: 'Bảo vệ dữ liệu cá nhân và quyền riêng tư',
      en: 'Protecting personal data and privacy',
      zh: '保护个人数据与隐私',
    },
    description: {
      vi: 'Bảo vệ dữ liệu định danh cá nhân của bản thân và người khác; hiểu rõ cách dịch vụ số thu thập, xử lý dữ liệu thông qua Chính sách quyền riêng tư.',
      en: 'Protect personal data and privacy in digital environments, share PII safely, and interpret service Privacy Policies.',
      zh: '在数字环境中保护自身与他人的个人身份信息，理解数字服务隐私政策的数据收集与使用条款。',
    },
    tierDescriptors: {
      foundation: {
        vi: 'Bậc 1–2: Nhận biết thông tin nào là dữ liệu cá nhân nhạy cảm (CCCD, OTP, địa chỉ) và không chia sẻ công khai.',
        en: 'Level 1–2: Identify sensitive PII (ID numbers, OTPs, home address) and avoid exposing it publicly.',
        zh: '第1–2级：识别身份证号、验证码、住址等敏感个人信息，避免在公开网络随意透露。',
      },
      intermediate: {
        vi: 'Bậc 3–4: Biết cấu hình quyền riêng tư trên ứng dụng, đọc các điều khoản chính trong Chính sách quyền riêng tư và che dữ liệu nhạy cảm khi chia sẻ.',
        en: 'Level 3–4: Configure app privacy controls, review key clauses in Privacy Policies and redact PII before sharing.',
        zh: '第3–4级：能配置应用隐私权限，阅读隐私政策核心条款，并在分享材料前对敏感信息脱敏。',
      },
      advanced: {
        vi: 'Bậc 5–6: Đánh giá rủi ro theo dõi dữ liệu của bên thứ ba, áp dụng kỹ thuật ẩn danh/mã hóa dữ liệu nhạy cảm và bảo vệ quyền riêng tư cho tập thể.',
        en: 'Level 5–6: Audit third-party tracking risks, apply anonymization/encryption for shared data and safeguard group privacy.',
        zh: '第5–6级：评估第三方数据追踪风险，对共享数据实施匿名化与加密，保护团队及受访者隐私。',
      },
      specialized: {
        vi: 'Bậc 7–8: Xây dựng khung tuân thủ bảo vệ dữ liệu cá nhân (như Nghị định 13/Luật Bảo vệ DLCN, GDPR) và đánh giá tác động quyền riêng tư.',
        en: 'Level 7–8: Design institutional data-privacy compliance programs and Data Protection Impact Assessments (DPIA).',
        zh: '第7–8级：设计组织级个人数据合规治理体系并主导数据保护影响评估（DPIA）。',
      },
    },
    upgradeAction: {
      vi: 'Thực hành nguyên tắc tối thiểu hóa dữ liệu (chỉ cấp quyền camera/vị trí/danh bạ khi thực sự cần) và ẩn danh dữ liệu trước khi gửi qua mạng.',
      en: 'Practice data minimization (grant camera/location/contacts only when strictly needed) and redact PII before transfer.',
      zh: '严格执行数据最小化原则（按需授予相机/定位/通讯录权限），传输文件前彻底隐去个人敏感字段。',
    },
  },
  {
    code: '4.3',
    domainId: 'D4',
    name: {
      vi: 'Bảo vệ sức khỏe và an sinh số',
      en: 'Protecting health and digital wellbeing',
      zh: '维护身心健康与数字福祉',
    },
    description: {
      vi: 'Phòng tránh rủi ro thể chất và tinh thần khi dùng công nghệ số; bảo vệ bản thân và người khác khỏi bắt nạt trên mạng; dùng công nghệ thúc đẩy hòa hợp xã hội.',
      en: 'Avoid physical and mental health risks from technology use, counter cyberbullying, and use tech to foster social wellbeing.',
      zh: '防范使用数字技术带来的身心健康风险，抵制与应对网络欺凌，利用技术增进社会福祉与和谐。',
    },
    tierDescriptors: {
      foundation: {
        vi: 'Bậc 1–2: Nhận biết tác hại của lạm dụng màn hình, tư thế ngồi sai và biết tìm người hỗ trợ khi gặp bắt nạt trên mạng.',
        en: 'Level 1–2: Recognize screen overuse, ergonomic strain and basic steps to seek help against cyberbullying.',
        zh: '第1–2级：认识过度使用屏幕与不良坐姿的危害，遭遇网络欺凌时懂得保存证据并寻求帮助。',
      },
      intermediate: {
        vi: 'Bậc 3–4: Tự thiết lập giới hạn thời gian màn hình, quản lý thông báo gây xao nhãng và biết chặn, báo cáo hành vi độc hại trực tuyến.',
        en: 'Level 3–4: Independently manage screen time, notification hygiene and reporting mechanisms for online harassment.',
        zh: '第3–4级：能自主管理屏幕时间与通知干扰，熟练运用屏蔽、举报和留证机制应对网络暴力。',
      },
      advanced: {
        vi: 'Bậc 5–6: Duy trì cân bằng an sinh số bền vững trong môi trường áp lực cao và hỗ trợ bạn bè/đồng nghiệp ứng phó rủi ro tâm lý số.',
        en: 'Level 5–6: Sustain digital wellbeing habits under high workload and support peers facing cyber-harassment or burnout.',
        zh: '第5–6级：在高强度数字工作中保持身心平衡，能指导并支援同伴应对网络骚扰或数字倦怠。',
      },
      specialized: {
        vi: 'Bậc 7–8: Thiết kế môi trường học tập – làm việc số nhân văn, chương trình phòng chống bắt nạt mạng và nâng cao an sinh số cho tổ chức.',
        en: 'Level 7–8: Design humane digital learning/work policies and institutional anti-cyberbullying and wellbeing programs.',
        zh: '第7–8级：设计以人为本的数字化学习与工作制度，建立系统性的反网络欺凌与数字健康支持体系。',
      },
    },
    upgradeAction: {
      vi: 'Thiết lập khung giờ không màn hình trước khi ngủ, tắt thông báo không thiết yếu khi học/làm việc sâu và áp dụng quy tắc 20-20-20 bảo vệ mắt.',
      en: 'Establish screen-free wind-down hours, batch non-urgent notifications for deep work and follow the 20-20-20 eye rule.',
      zh: '设定睡前无屏幕时段、深度工作时关闭非紧急推送，并践行护眼 20-20-20 法则。',
    },
  },
  {
    code: '4.4',
    domainId: 'D4',
    name: {
      vi: 'Bảo vệ môi trường',
      en: 'Protecting the environment in digital usage',
      zh: '关注数字技术的环境保护影响',
    },
    description: {
      vi: 'Nhận thức rõ tác động môi trường của việc sản xuất, vận hành thiết bị số, trung tâm dữ liệu và áp dụng thói quen sử dụng công nghệ bền vững.',
      en: 'Understand the environmental impact of digital devices, data centers and services, and adopt sustainable digital practices.',
      zh: '认识数字设备生产、数据中心运行及技术使用对生态环境的影响，践行绿色可持续的数字化习惯。',
    },
    tierDescriptors: {
      foundation: {
        vi: 'Bậc 1–2: Nhận biết thiết bị điện tử tiêu tốn năng lượng và rác thải điện tử gây hại cho môi trường nếu vứt bỏ bừa bãi.',
        en: 'Level 1–2: Recognize basic energy use of devices and the environmental hazard of improper e-waste disposal.',
        zh: '第1–2级：了解电子设备耗能及随意丢弃电子废弃物对环境造成的基础危害。',
      },
      intermediate: {
        vi: 'Bậc 3–4: Thực hành tiết kiệm năng lượng thiết bị, kéo dài vòng đời phần cứng, dọn dữ liệu đám mây dư thừa và thu gom pin/rác điện tử đúng nơi.',
        en: 'Level 3–4: Apply power-saving modes, extend device lifespan, clean redundant cloud storage and recycle e-waste properly.',
        zh: '第3–4级：践行设备节能设置、延长硬件寿命、清理冗余云存储并按规范回收电池与电子垃圾。',
      },
      advanced: {
        vi: 'Bậc 5–6: Đánh giá dấu chân năng lượng/carbon khi lựa chọn thiết bị, dịch vụ đám mây, mô hình AI và thúc đẩy thói quen số xanh trong nhóm.',
        en: 'Level 5–6: Factor energy and carbon footprints into hardware, cloud and AI model choices and promote green habits.',
        zh: '第5–6级：在选型硬件、云服务与 AI 模型时权衡能耗与碳足迹，推动团队践行绿色数字化。',
      },
      specialized: {
        vi: 'Bậc 7–8: Thiết kế chiến lược CNTT xanh (Green IT), tối ưu hiệu suất tính toán – lưu trữ và chính sách kinh tế tuần hoàn thiết bị cho tổ chức.',
        en: 'Level 7–8: Architect Green IT policies, compute-efficient workflows and circular hardware lifecycle programs.',
        zh: '第7–8级：规划组织级绿色 IT 战略、高能效计算存储架构与硬件循环利用体系。',
      },
    },
    upgradeAction: {
      vi: 'Dọn dẹp tệp trùng lặp trên đám mây, tối ưu chế độ nguồn điện, ưu tiên sửa chữa/nâng cấp thiết bị và chuyển giao rác thải điện tử tới điểm thu hồi chuẩn.',
      en: 'Purge duplicate cloud backups, optimize power profiles, prioritize repair/upgrades and use certified e-waste collection.',
      zh: '定期清理云端重复大文件、优化电源策略、优先维修升级设备并将废旧电子产品交由正规回收点。',
    },
  },

  // ================= MIỀN V =================
  {
    code: '5.1',
    domainId: 'D5',
    name: {
      vi: 'Giải quyết các vấn đề kỹ thuật',
      en: 'Solving technical problems',
      zh: '解决数字技术故障与问题',
    },
    description: {
      vi: 'Xác định nguyên nhân các sự cố kỹ thuật khi vận hành thiết bị, phần mềm, mạng trong môi trường số và thực hiện giải pháp khắc phục từ đơn giản đến phức tạp.',
      en: 'Identify technical problems when operating devices and digital environments, and resolve them from simple troubleshooting to complex fixes.',
      zh: '识别操作数字设备与软件环境时的技术问题，并从基础排障到复杂修复予以有效解决。',
    },
    tierDescriptors: {
      foundation: {
        vi: 'Bậc 1–2: Nhận diện sự cố đơn giản (mất kết nối Wi-Fi, treo ứng dụng) và khắc phục cơ bản với hướng dẫn.',
        en: 'Level 1–2: Identify simple technical glitches (Wi-Fi drop, frozen app) and apply basic fixes with guidance.',
        zh: '第1–2级：识别断网、应用卡死等简单故障，并在指导下完成基础重启或重连操作。',
      },
      intermediate: {
        vi: 'Bậc 3–4: Tự khoanh vùng nguyên nhân lỗi thường gặp (trình duyệt, driver, xung đột định dạng, quyền truy cập) và tra cứu tài liệu chính thức để xử lý.',
        en: 'Level 3–4: Independently isolate common root causes and resolve issues using official documentation.',
        zh: '第3–4级：能独立排查常见故障根因（浏览器缓存、权限、格式兼容），查阅官方文档予以解决。',
      },
      advanced: {
        vi: 'Bậc 5–6: Chẩn đoán có hệ thống các lỗi kỹ thuật đa tầng (mạng, hệ điều hành, API/phần mềm) và hỗ trợ kỹ thuật hiệu quả cho người khác.',
        en: 'Level 5–6: Systematically diagnose multi-layer technical faults via logs/diagnostics and support others.',
        zh: '第5–6级：结合日志与诊断工具系统性排查跨层技术故障，并为他人提供可靠的技术支持。',
      },
      specialized: {
        vi: 'Bậc 7–8: Giải quyết sự cố hạ tầng phức tạp chưa có tiền lệ và xây dựng quy trình phòng ngừa, chẩn đoán chuẩn cho tổ chức.',
        en: 'Level 7–8: Resolve novel system-level technical failures and design preventive diagnostic standards.',
        zh: '第7–8级：攻克无先例的复杂系统级技术难题，并建立标准化的故障预防与诊断流程。',
      },
    },
    upgradeAction: {
      vi: 'Rèn tư duy chẩn đoán loại trừ (tái hiện lỗi, đọc thông báo mã lỗi chính xác, thử chế độ ẩn danh/thiết bị khác, tra tài liệu gốc của nhà phát triển).',
      en: 'Practice systematic isolation (reproduce error, read exact error codes, test clean profile and check vendor docs).',
      zh: '养成结构化排障习惯（复现问题、精确记录错误代码、无痕环境隔离测试并查阅官方技术文档）。',
    },
  },
  {
    code: '5.2',
    domainId: 'D5',
    name: {
      vi: 'Xác định nhu cầu và giải pháp công nghệ',
      en: 'Identifying needs and technological responses',
      zh: '识别需求与匹配技术解决方案',
    },
    description: {
      vi: 'Đánh giá nhu cầu thực tế để lựa chọn, so sánh công cụ số khả thi; tùy chỉnh môi trường số đáp ứng nhu cầu cá nhân và khả năng tiếp cận.',
      en: 'Assess needs and identify, evaluate, select and customize digital tools and technological solutions to solve them.',
      zh: '评估实际需求，甄别、比较并选择可行的数字工具与技术方案，按需定制个人或团队数字环境。',
    },
    tierDescriptors: {
      foundation: {
        vi: 'Bậc 1–2: Nhận ra nhu cầu cơ bản và chọn được công cụ quen thuộc, điều chỉnh cài đặt hiển thị đơn giản.',
        en: 'Level 1–2: Identify basic personal needs, pick familiar tools and adjust simple display or accessibility settings.',
        zh: '第1–2级：明确基本使用需求，选择熟悉的基础工具并进行简单的界面设置调整。',
      },
      intermediate: {
        vi: 'Bậc 3–4: Tự so sánh tính năng, chi phí, độ tương thích để chọn công cụ phù hợp và tùy chỉnh môi trường làm việc số cá nhân.',
        en: 'Level 3–4: Independently compare features, compatibility and cost to choose and customize suitable digital tools.',
        zh: '第3–4级：独立对比功能、兼容性与成本，选型合适工具并定制顺手的个人数字工作环境。',
      },
      advanced: {
        vi: 'Bậc 5–6: Thẩm định toàn diện các giải pháp công nghệ (bảo mật, khả năng mở rộng, chi phí chuyển đổi) cho bài toán phức tạp.',
        en: 'Level 5–6: Critically evaluate competing tech stacks (security, scalability, lock-in) for complex workflows.',
        zh: '第5–6级：从安全性、扩展性与迁移成本等维度综合评估技术栈，为复杂场景决策最优方案。',
      },
      specialized: {
        vi: 'Bậc 7–8: Tư vấn kiến trúc giải pháp chuyển đổi số và thiết kế lộ trình tích hợp công nghệ mới cho tổ chức.',
        en: 'Level 7–8: Lead digital transformation solution architecture and custom technology integration roadmaps.',
        zh: '第7–8级：主导数字化转型方案架构设计，制定组织级技术选型与集成演进路线图。',
      },
    },
    upgradeAction: {
      vi: 'Lập ma trận tiêu chí (nhu cầu cốt lõi, xuất dữ liệu mở, bảo mật, tổng chi phí) trước khi áp dụng phần mềm mới thay vì chạy theo trào lưu.',
      en: 'Build a decision matrix (core requirements, data portability, security, total cost) before adopting new software.',
      zh: '引入新工具前建立选型评估矩阵（核心需求、数据可导出性、安全合规与总拥有成本），避免盲目跟风。',
    },
  },
  {
    code: '5.3',
    domainId: 'D5',
    name: {
      vi: 'Sử dụng sáng tạo công nghệ số',
      en: 'Creatively using digital technologies',
      zh: '创造性运用数字技术',
    },
    description: {
      vi: 'Sử dụng công cụ và công nghệ số để tạo ra tri thức mới, đổi mới quy trình và sản phẩm; gắn kết cá nhân và tập thể giải quyết vấn đề thực tiễn.',
      en: 'Use digital tools to construct knowledge, innovate processes and products, and engage individually and collectively in problem solving.',
      zh: '运用数字工具创造新知识、革新流程与产品，凝聚个人与集体智慧解决概念性与实践性难题。',
    },
    tierDescriptors: {
      foundation: {
        vi: 'Bậc 1–2: Nhận biết công cụ số có thể hỗ trợ đổi mới cách học/làm việc và tham gia thử nghiệm đơn giản khi có hướng dẫn.',
        en: 'Level 1–2: Recognize how simple digital tools support creative tasks and follow guided problem-solving activities.',
        zh: '第1–2级：认识到数字工具可辅助学习与工作创新，能在引导下参与简单的数字化探索。',
      },
      intermediate: {
        vi: 'Bậc 3–4: Chủ động kết hợp các công cụ số sẵn có để cải tiến quy trình học tập, nghiên cứu hoặc làm việc thường ngày.',
        en: 'Level 3–4: Independently combine digital tools to improve routine study, research or work processes.',
        zh: '第3–4级：主动组合现有数字工具改进日常学习、科研或业务工作流程。',
      },
      advanced: {
        vi: 'Bậc 5–6: Thử nghiệm, điều chỉnh sáng tạo nhiều công nghệ số để thiết kế quy trình/sản phẩm mới giải quyết bài toán thực tiễn của tập thể.',
        en: 'Level 5–6: Adapt and orchestrate diverse technologies to prototype novel workflows and solve collective challenges.',
        zh: '第5–6级：跨工具创造性编排多种数字技术，快速构建原型与新流程以解决团队实际痛点。',
      },
      specialized: {
        vi: 'Bậc 7–8: Dẫn dắt đổi mới sáng tạo số, kiến tạo mô hình sản phẩm/dịch vụ mới tạo giá trị đột phá cho ngành hoặc tổ chức.',
        en: 'Level 7–8: Lead digital innovation initiatives that create breakthrough products, services or methodologies.',
        zh: '第7–8级：引领数字化创新实践，打造具有行业突破价值的新产品模式与方法论体系。',
      },
    },
    upgradeAction: {
      vi: 'Thử nghiệm kết hợp liên công cụ (ví dụ: biểu mẫu thu thập dữ liệu -> bảng tính phân tích tự động -> dashboard trực quan) cho một dự án thực tế.',
      en: 'Prototype a cross-tool pipeline (e.g., structured form capture -> automated analysis -> live visual dashboard) on a real project.',
      zh: '在真实项目中实践跨工具编排（如：结构化表单采集 -> 自动计算分析 -> 实时可视化看板）。',
    },
  },
  {
    code: '5.4',
    domainId: 'D5',
    name: {
      vi: 'Xác định các vấn đề cần cải thiện về năng lực số',
      en: 'Identifying digital competence gaps',
      zh: '识别数字能力短板并持续提升',
    },
    description: {
      vi: 'Tự nhận diện năng lực số của bản thân cần cập nhật ở đâu; chủ động tìm cơ hội học tập suốt đời, theo kịp tiến bộ công nghệ và hỗ trợ người khác cùng phát triển.',
      en: 'Understand where own digital competence needs improvement, seek self-development opportunities, stay current and support others.',
      zh: '准确识别自身数字能力待提升之处，主动寻找终身学习机会以紧跟技术演进，并协助他人共同成长。',
    },
    tierDescriptors: {
      foundation: {
        vi: 'Bậc 1–2: Nhận ra bản thân còn thiếu kỹ năng số nào trong công việc cơ bản và biết nơi tìm tài liệu hướng dẫn.',
        en: 'Level 1–2: Recognize own basic digital skill gaps and identify where to find introductory learning resources.',
        zh: '第1–2级：能意识到自身在基础数字化任务中的不足，并知道去哪里查找入门学习资料。',
      },
      intermediate: {
        vi: 'Bậc 3–4: Tự lập kế hoạch tự học các kỹ năng số còn thiếu từ khóa học mở, tài liệu chuẩn và hỗ trợ cơ bản cho người xung quanh.',
        en: 'Level 3–4: Independently plan self-paced upskilling using structured resources and offer basic peer assistance.',
        zh: '第3–4级：独立制定数字化技能补强计划，善用优质开放课程自学，并能为身边同伴提供基础帮助。',
      },
      advanced: {
        vi: 'Bậc 5–6: Đánh giá định kỳ khoảng trống năng lực của bản thân và nhóm, chọn lộ trình bồi dưỡng tối ưu và kèm cặp người khác hiệu quả.',
        en: 'Level 5–6: Periodically audit personal and team skill gaps, curate high-ROI learning paths and coach others.',
        zh: '第5–6级：定期诊断自身与团队的能力差距，规划高价值进阶路线并有效辅导他人提升。',
      },
      specialized: {
        vi: 'Bậc 7–8: Xây dựng khung đánh giá, chương trình đào tạo nâng cao năng lực số quy mô tổ chức gắn với xu hướng công nghệ mới.',
        en: 'Level 7–8: Design organizational digital literacy frameworks and continuous capability-building programs.',
        zh: '第7–8级：结合前沿技术趋势，构建组织级数字能力评估体系与持续人才培养方案。',
      },
    },
    upgradeAction: {
      vi: 'Duy trì thói quen tự đánh giá năng lực số mỗi học kỳ/quý, dành tối thiểu 2 giờ/tuần thực hành công cụ mới gắn với đầu ra cụ thể.',
      en: 'Re-assess your digital profile quarterly and dedicate at least 2 hours weekly to project-based practice on target gaps.',
      zh: '每季度或每学期复盘一次数字能力画像，每周投入至少 2 小时围绕具体产出练习目标短板技能。',
    },
  },

  // ================= MIỀN VI =================
  {
    code: '6.1',
    domainId: 'D6',
    name: {
      vi: 'Hiểu biết về AI (trong đó có Gen AI)',
      en: 'Understanding Artificial Intelligence (including GenAI)',
      zh: '理解人工智能（含生成式 AI）',
    },
    description: {
      vi: 'Hiểu cách AI và Trí tuệ nhân tạo tạo sinh (Gen AI) ảnh hưởng đến đời sống, các ngành nghề; nắm vững nguyên tắc hoạt động, khả năng và giới hạn cốt lõi của AI.',
      en: 'Understand how AI and Generative AI impact daily life and industries, including core operating principles, capabilities and limitations.',
      zh: '理解 AI 与生成式 AI（Gen AI）对日常学习工作及各行业的影响，掌握其核心工作原理、能力边界与固有局限。',
    },
    tierDescriptors: {
      foundation: {
        vi: 'Bậc 1–2: Nhận biết khái niệm cơ bản về AI/Gen AI, các ứng dụng quen thuộc hằng ngày và hiểu AI hoạt động dựa trên dữ liệu.',
        en: 'Level 1–2: Recognize basic AI/GenAI concepts, everyday AI applications and that AI learns patterns from data.',
        zh: '第1–2级：了解 AI 与生成式 AI 的基本概念及日常应用，知晓 AI 基于数据规律运行。',
      },
      intermediate: {
        vi: 'Bậc 3–4: Giải thích và phân tích được cơ chế dự đoán xác suất của Gen AI, phân biệt các dòng mô hình và nhận diện hiện tượng ảo giác (hallucination).',
        en: 'Level 3–4: Analyze probabilistic mechanisms of GenAI, compare model types and understand hallucination limits.',
        zh: '第3–4级：能分析生成式 AI 的概率预测机制，对比不同类型系统并理解模型幻觉等局限性。',
      },
      advanced: {
        vi: 'Bậc 5–6: Đánh giá sâu tiềm năng, giới hạn kỹ thuật (ngữ cảnh, dữ liệu huấn luyện, RAG vs. fine-tune) để thiết kế giải pháp AI cho bài toán phức tạp.',
        en: 'Level 5–6: Evaluate technical trade-offs (context limits, training cutoffs, RAG vs. fine-tuning) to design AI solutions.',
        zh: '第5–6级：深入评估上下文窗口、训练数据边界及检索增强（RAG）等技术特性，为复杂场景设计 AI 方案。',
      },
      specialized: {
        vi: 'Bậc 7–8: Nghiên cứu, phát triển hoặc dẫn dắt chiến lược triển khai hệ thống AI tiên tiến, cập nhật lý thuyết mới cho tổ chức.',
        en: 'Level 7–8: Develop or lead advanced custom AI architectures and long-term institutional AI strategies.',
        zh: '第7–8级：研发或主导定制化前沿 AI 系统落地，制定组织级人工智能长期演进战略。',
      },
    },
    upgradeAction: {
      vi: 'Tìm hiểu rõ bản chất mô hình ngôn ngữ lớn (token, xác suất, cửa sổ ngữ cảnh, RAG) để biết bài toán nào nên dùng AI và bài toán nào cần thuật toán xác định.',
      en: 'Study LLM fundamentals (tokens, probabilistic generation, context windows, RAG) to know when to use AI vs. deterministic code.',
      zh: '深入学习大语言模型原理（Token、概率生成、上下文窗口、RAG），准确区分适用 AI 与适用确定性算法的场景。',
    },
  },
  {
    code: '6.2',
    domainId: 'D6',
    name: {
      vi: 'Sử dụng AI có đạo đức và trách nhiệm',
      en: 'Using Artificial Intelligence ethically and responsibly',
      zh: '合乎伦理且负责任地使用人工智能',
    },
    description: {
      vi: 'Ứng dụng hiệu quả hệ thống AI trong học tập, công việc hằng ngày đồng thời bảo vệ dữ liệu cá nhân, tuân thủ pháp luật, minh bạch và chịu trách nhiệm về kết quả.',
      en: 'Apply AI tools effectively in work and study while safeguarding privacy, complying with laws, maintaining transparency and owning accountability.',
      zh: '在学习与工作中高效运用 AI 工具，同时严守隐私保护与法律法规，保持透明声明并对最终产出承担人类责任。',
    },
    tierDescriptors: {
      foundation: {
        vi: 'Bậc 1–2: Thực hiện được thao tác hỏi đáp AI cơ bản và nhận thức không dùng AI để gian lận hay xâm phạm người khác.',
        en: 'Level 1–2: Perform basic interactions with AI tools and recognize basic ethical and legal boundaries.',
        zh: '第1–2级：能对 AI 工具进行基础提问操作，具备不利用 AI 作弊或侵害他人的基本伦理法律意识。',
      },
      intermediate: {
        vi: 'Bậc 3–4: Viết câu lệnh (prompt) có cấu trúc để tối ưu hiệu quả học tập/dự án nhỏ, không nạp dữ liệu mật vào AI công cộng và khai báo minh bạch khi dùng AI.',
        en: 'Level 3–4: Craft structured prompts effectively, never feed confidential PII into public AI, and disclose AI assistance transparently.',
        zh: '第3–4级：能编写结构化提示词提升效率，绝不向公共 AI 输入机密或个人敏感数据，并透明声明 AI 辅助部分。',
      },
      advanced: {
        vi: 'Bậc 5–6: Tích hợp AI vào quy trình làm việc có chốt kiểm soát con người (human-in-the-loop), giảm thiểu rủi ro đạo đức/pháp lý và chịu trách nhiệm cuối cùng.',
        en: 'Level 5–6: Integrate AI into workflows with human-in-the-loop safeguards, mitigate legal/ethical risks and uphold full accountability.',
        zh: '第5–6级：将 AI 融入带有人类把关机制的工作流，系统防控伦理与法律风险，并对决策结果负全责。',
      },
      specialized: {
        vi: 'Bậc 7–8: Xây dựng quy chế quản trị AI có trách nhiệm, đào tạo đội ngũ và lãnh đạo triển khai AI chuẩn mực đạo đức trong tổ chức.',
        en: 'Level 7–8: Establish organizational Responsible AI governance, training standards and ethical compliance oversight.',
        zh: '第7–8级：建立组织级负责任 AI 治理规范，主导团队赋能与全流程伦理合规监管。',
      },
    },
    upgradeAction: {
      vi: 'Áp dụng quy tắc 3 bước khi dùng AI: (1) Ẩn danh dữ liệu đầu vào, (2) Kiểm chứng độc lập mọi số liệu/trích dẫn đầu ra, (3) Ghi chú minh bạch phạm vi AI hỗ trợ.',
      en: 'Follow a 3-step AI rule: (1) Redact sensitive inputs, (2) Verify every output fact/citation independently, (3) Disclose AI usage.',
      zh: '严格执行 AI 使用三步法：（1）输入脱敏，（2）独立核验所有事实数据与文献引用，（3）透明披露 AI 参与范围。',
    },
  },
  {
    code: '6.3',
    domainId: 'D6',
    name: {
      vi: 'Đánh giá các công cụ AI',
      en: 'Evaluating Artificial Intelligence systems and outputs',
      zh: '评估人工智能系统及其生成内容',
    },
    description: {
      vi: 'Đánh giá, kiểm chứng và lọc thông tin do AI tạo ra hoặc xử lý; thẩm định hệ thống AI trên các khía cạnh độ chính xác, thiên kiến, minh bạch, an toàn và tác động xã hội.',
      en: 'Evaluate and verify AI-generated information, and assess AI systems across accuracy, bias, transparency, safety and societal impact.',
      zh: '核验并筛选由 AI 生成或处理的信息，从准确性、偏见、透明度、安全性与社会影响等维度评估 AI 工具。',
    },
    tierDescriptors: {
      foundation: {
        vi: 'Bậc 1–2: Nhận diện được chức năng chính của công cụ AI đơn giản và biết rằng câu trả lời của AI có thể sai sót.',
        en: 'Level 1–2: Describe main functions of simple AI tools and recognize that AI outputs can contain errors.',
        zh: '第1–2级：识别简单 AI 工具的主要功能，知晓 AI 输出可能存在差错而不能盲信。',
      },
      intermediate: {
        vi: 'Bậc 3–4: So sánh hiệu quả nhiều công cụ AI cho nhiệm vụ cụ thể, kiểm tra độ chính xác và nhận xét tính tin cậy của kết quả đầu ra.',
        en: 'Level 3–4: Compare AI tools on specific tasks, verify factual accuracy and assess output reliability.',
        zh: '第3–4级：能针对具体任务对比不同 AI 工具的表现，核查事实准确性并评估输出可靠度。',
      },
      advanced: {
        vi: 'Bậc 5–6: Phê phán các khía cạnh kỹ thuật – đạo đức (thiên kiến dữ liệu, bảo mật nhà cung cấp), xây dựng tiêu chí đánh giá và khuyến nghị cải tiến hệ thống AI.',
        en: 'Level 5–6: Audit algorithmic bias, vendor privacy and technical accuracy, developing evaluation rubrics and improvement recommendations.',
        zh: '第5–6级：审视算法偏见、服务商隐私条款与技术精度，制定系统评估准则并提出改进建议。',
      },
      specialized: {
        vi: 'Bậc 7–8: Thiết kế phương pháp kiểm định độc lập (benchmarking, red-teaming), thẩm định chiến lược và lãnh đạo dự án đánh giá hệ thống AI phức tạp.',
        en: 'Level 7–8: Pioneer AI benchmarking and red-teaming methodologies, leading strategic audits of complex AI systems.',
        zh: '第7–8级：开发新型 AI 基准测试与红队评估方法，主导复杂 AI 系统的战略级审计与认证。',
      },
    },
    upgradeAction: {
      vi: 'Tạo bộ câu hỏi kiểm thử chuẩn (test cases có đáp án đã biết và trường hợp biên) để đo độ chính xác, thiên kiến và chính sách lưu dữ liệu trước khi chọn công cụ AI.',
      en: 'Build a benchmark test set with known ground-truth and edge cases to audit accuracy, bias and data-retention policies of AI tools.',
      zh: '建立包含已知标准答案与边界案例的测试集，在选用 AI 工具前实测其准确率、偏见表现与数据留存条款。',
    },
  },
];

export const DIGITAL_COMPETENCE_FAQS: Array<{ q: L3; a: L3 }> = [
  {
    q: {
      vi: 'Bài đánh giá năng lực số này dựa trên căn cứ pháp lý và khung chuẩn nào?',
      en: 'Which official framework is this digital competence assessment based on?',
      zh: '本数字能力评估模块依据哪项官方标准框架设计？',
    },
    a: {
      vi: 'Module được thiết kế bám sát toàn bộ cấu trúc Khung năng lực số cho người học ban hành kèm theo Thông tư số 02/2025/TT-BGDĐT ngày 24/01/2025 của Bộ Giáo dục và Đào tạo (có hiệu lực từ ngày 11/03/2025), bao gồm 6 miền năng lực, 24 năng lực thành phần, 4 trình độ (Cơ bản, Trung cấp, Nâng cao, Chuyên sâu) và 8 bậc thành thạo. Bạn có thể bấm nút tải trực tiếp toàn văn Thông tư gốc (28 trang) ngay trên trang này để đối chiếu chi tiết.',
      en: 'It is built directly on the Learner Digital Competence Framework issued under Circular 02/2025/TT-BGDDT dated January 24, 2025 (effective March 11, 2025), covering all 6 domains, 24 sub-competencies, 4 proficiency tiers and 8 levels. You can download the full 28-page official Circular text directly on this page.',
      zh: '本模块严格依据 2025 年 1 月 24 日颁布的第 02/2025/TT-BGDDT 号《学习者数字能力框架》通告（2025 年 3 月 11 日起施行）构建，完整覆盖 6 大能力域、24 项子能力、4 个等级阶段与 8 个熟练度级别。您可在本页直接点击下载 28 页官方通告全文进行对照。',
    },
  },
  {
    q: {
      vi: 'Bộ câu hỏi này có tính điểm Đúng / Sai như bài thi sát hạch không?',
      en: 'Does this questionnaire grade answers as Right or Wrong like an exam?',
      zh: '这套问卷会像考试一样评判答案的“对与错”吗？',
    },
    a: {
      vi: 'Không. Bộ câu hỏi hoàn toàn không có đáp án đúng hay sai. Mỗi phương án mô tả một thói quen xử lý công việc và mức độ tự chủ khác nhau (từ thao tác cơ bản với công cụ quen thuộc đến thiết kế quy trình hệ thống cho nhóm). Chọn phương án phản ánh trung thực nhất thói quen hiện tại sẽ giúp thuật toán định vị chính xác điểm xuất phát và gợi ý lộ trình 30–60–90 ngày phù hợp nhất với bạn.',
      en: 'No. There are no right or wrong answers. Each option represents a realistic current habit and degree of autonomy—ranging from basic familiar usage to designing systematic workflows. Selecting what you genuinely do today produces the most accurate baseline and tailored 30-60-90 day roadmap.',
      zh: '不会。本评估没有任何“标准正确答案”或“错误答案”。每个选项分别对应不同阶段的数字工具使用习惯与自主程度（从熟悉工具的基础操作到系统化流程设计）。如实选择最贴近您当前日常做法的选项，才能获得最准确的起点定位与专属 30-60-90 天进阶计划。',
    },
  },
  {
    q: {
      vi: 'Kết quả đánh giá và thông tin cá nhân của tôi có bị lưu trên website không?',
      en: 'Are my assessment answers or personal details stored on the website?',
      zh: '我的测评作答与个人信息会被保存在网站服务器上吗？',
    },
    a: {
      vi: 'Tuyệt đối không. Toàn bộ quá trình chấm điểm, vẽ biểu đồ radar, lập lộ trình 30–60–90 ngày và tạo tệp báo cáo (PDF, Word .docx, Excel .xlsx, HTML) đều diễn ra 100% ngay trên trình duyệt của bạn. VNEconomics không gửi kết quả về máy chủ và không lưu vào cơ sở dữ liệu hay bộ nhớ trình duyệt.',
      en: 'No. Scoring, radar charts, the 30-60-90 day roadmap and report files (PDF, Word .docx, Excel .xlsx, HTML) are generated 100% locally in your browser. VNEconomics never sends or stores your assessment data on any server or browser storage.',
      zh: '完全不会。评分计算、雷达图绘制、30-60-90 天进阶路线图及报告文件（PDF、Word .docx、Excel .xlsx、HTML）均 100% 在您的本地浏览器中生成。VNEconomics 绝不向服务器传输或保存您的测评记录。',
    },
  },
  {
    q: {
      vi: 'Sự khác biệt giữa Chế độ Đánh giá nhanh (24 câu) và Đánh giá chuyên sâu (48 câu) là gì?',
      en: 'What is the difference between Quick Mode (24 items) and Deep Mode (48 items)?',
      zh: '快速评估模式（24题）与深度评估模式（48题）有什么区别？',
    },
    a: {
      vi: 'Chế độ Nhanh (~10 phút) khảo sát 24 tình huống thực tế đại diện cho đủ 24 năng lực thành phần để phác thảo hồ sơ tổng quát. Chế độ Chuyên sâu (~25 phút) gồm 48 tình huống phân tầng từ cơ bản đến phức hợp kết hợp đo mức độ tự chủ thực hành theo thang 8 bậc của Thông tư 02/2025, giúp định bậc chính xác từng năng lực thành phần và phát hiện độ lệch giữa tự nhận thức với xử lý tình huống thực tế.',
      en: 'Quick Mode (~10 mins) uses 24 scenario items covering all 24 sub-competencies for a rapid baseline. Deep Mode (~25 mins) evaluates 48 tiered scenarios plus an 8-level autonomy calibration per sub-competency, delivering granular 1-to-8 level placement and calibration insights.',
      zh: '快速模式（约10分钟）通过覆盖全部 24 项子能力的 24 道情境题快速摸底；深度模式（约25分钟）包含 48 道分层实战情境题并结合 8 级自主度校准，能更精准地核定每项子能力的 1-8 级定位并识别认知偏差。',
    },
  },
  {
    q: {
      vi: 'Làm thế nào để sử dụng báo cáo tải về hiệu quả nhất?',
      en: 'How should I use the downloaded report and learning roadmap?',
      zh: '如何高效利用下载的评估报告与学习路线图？',
    },
    a: {
      vi: 'Bạn có thể tải bản PDF hoặc Word (.docx) để lưu hồ sơ học tập cá nhân, nộp minh chứng tự đánh giá cho giảng viên/cố vấn học tập, hoặc tải bản Excel (.xlsx) để theo dõi tiến độ rèn luyện qua 3 chặng 30–60–90 ngày. Sau khoảng 2–3 tháng thực hành các khóa học và phòng mô phỏng được gợi ý, hãy quay lại đánh giá để đo mức tiến bộ.',
      en: 'Save the PDF or Word (.docx) report for your personal portfolio or academic advisor review, or use the Excel (.xlsx) workbook to track your 30-60-90 day action milestones. Re-take the assessment after 2–3 months of hands-on practice to measure growth.',
      zh: '您可以保存 PDF 或 Word (.docx) 报告用于个人学习档案或导师辅导交流，也可使用 Excel (.xlsx) 表格跟踪 30-60-90 天行动清单。在完成推荐课程与模拟实验室训练 2–3 个月后，建议重新测评以检验提升成效。',
    },
  },
];
