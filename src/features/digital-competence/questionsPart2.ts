/**
 * Ngân hàng câu hỏi tình huống Đánh giá Năng lực số (Phần 2: Miền IV, V, VI — 11 năng lực x 2 câu = 22 câu)
 * và hợp nhất đủ 48 câu hỏi cho toàn bộ 24 năng lực thành phần theo Thông tư 02/2025/TT-BGDĐT.
 */
import { QUESTIONS_PART_1, type CompetencyQuestion } from './questionsPart1.ts';

export const QUESTIONS_PART_2: CompetencyQuestion[] = [
  // ================= 4.1 =================
  {
    id: 'dc-4.1-core',
    competencyCode: '4.1',
    domainId: 'D4',
    slot: 'core',
    scenario: {
      vi: 'Bạn nhận được email báo "Tài khoản trường học/ngân hàng sẽ bị khóa sau 2 giờ" kèm đường link đăng nhập lạ và tệp đính kèm .zip. Bạn bảo vệ thiết bị và tài khoản thế nào?',
      en: 'You receive an urgent email claiming "Your university/bank account locks in 2 hours" with an unfamiliar login URL and a .zip attachment. How do you respond?',
      zh: '您收到一封声称“校园/银行账户将在2小时后冻结”的紧急邮件，内含陌生登录链接与 .zip 附件，您如何保护设备与账号？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Lo tài khoản bị khóa nên bấm ngay vào đường link hoặc mở tệp đính kèm lên xem thử nội dung.',
          en: 'Worried about losing access, click the link immediately or open the attachment to see what it says.',
          zh: '担心账号被锁，立刻点击邮件中的链接或解压附件查看究竟。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Không mở tệp hay bấm link trong email; tự mở trình duyệt gõ đúng địa chỉ chính thức đã lưu để kiểm tra trạng thái tài khoản.',
          en: 'Do not click the link or attachment; open a browser manually to your bookmarked official portal to check account status.',
          zh: '绝不点击邮件链接或附件，自行打开浏览器输入收藏的官方网址核实账户状态。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Kiểm tra tên miền thực và tiêu đề gửi email, báo cáo phishing, rà soát xác thực đa yếu tố (Passkey/2FA) và cảnh báo nhanh cho đồng nghiệp/bạn học.',
          en: 'Inspect sender headers and actual domain, report phishing, verify Passkey/2FA protection and alert peers about the campaign.',
          zh: '核查发件人域名与邮件头特征，举报钓鱼邮件，确认通行密钥/双因素认证状态并向同学同事发出预警。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Phân tích chỉ dấu tấn công an toàn, phối hợp bộ phận CNTT chặn tên miền độc hại và tổ chức diễn tập nhận diện lừa đảo cùng tiêu chuẩn bảo mật thiết bị cho đơn vị.',
          en: 'Analyze threat indicators safely, coordinate domain blocking with IT and build phishing-awareness drills and endpoint standards.',
          zh: '安全提取威胁指标联动技术部门封堵恶意域名，并为组织建立常态化反钓鱼演练与终端安全基线。',
        },
      },
    ],
    rationale: {
      vi: 'Năng lực 4.1 kiểm tra phản xạ phòng vệ trước tấn công lừa đảo, mã độc và khả năng thiết lập lớp bảo vệ kỹ thuật chủ động.',
      en: 'Competency 4.1 tests active defense against phishing/malware and proactive endpoint and account hardening.',
      zh: '能力 4.1 检验面对钓鱼与恶意软件的主动防御意识以及终端和账户安全加固能力。',
    },
  },
  {
    id: 'dc-4.1-deep',
    competencyCode: '4.1',
    domainId: 'D4',
    slot: 'deep',
    scenario: {
      vi: 'Bạn cần làm việc khẩn cấp với tài liệu nội bộ trên máy tính cá nhân tại quán cà phê hoặc sân bay chỉ có mạng Wi-Fi công cộng miễn phí. Biện pháp nào an toàn nhất?',
      en: 'You must urgently work on internal files using your laptop at a cafe or airport offering only open public Wi-Fi. Which practice is safest?',
      zh: '您需要在机场或咖啡馆用个人笔记本紧急处理内部资料，现场仅有免密公共 Wi-Fi，哪种做法最安全？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Kết nối ngay vào mạng Wi-Fi công cộng không mật khẩu nào có sóng mạnh nhất và tắt tường lửa cho mạng chạy nhanh.',
          en: 'Connect to whichever open public Wi-Fi has the strongest signal and disable firewall prompts for speed.',
          zh: '直接连接信号最强的免密公共 Wi-Fi，并关闭防火墙提示以求网速顺畅。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Ưu tiên phát sóng 4G/5G cá nhân có mật khẩu mạnh từ điện thoại của mình và chỉ truy cập các trang có giao thức HTTPS.',
          en: 'Use your own password-protected 4G/5G phone hotspot instead and access only HTTPS-encrypted sites.',
          zh: '优先使用自己手机开启强密码保护的 4G/5G 个人热点，并确保仅访问 HTTPS 加密站点。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Dùng hotspot cá nhân hoặc VPN tin cậy, bật tường lửa, mã hóa ổ đĩa (BitLocker/FileVault), chống nhìn trộm màn hình và khóa máy ngay khi rời chỗ.',
          en: 'Use personal hotspot or trusted VPN, enforce disk encryption, firewall, screen privacy filter and instant lock on step-away.',
          zh: '使用个人热点或可信 VPN，确保开启全盘加密、防火墙与防窥膜，离座即刻锁屏。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Áp dụng mô hình làm việc từ xa Zero Trust (VPN/ZTNA, khóa bảo mật phần cứng, thu hồi phiên từ xa khi mất thiết bị) và chuẩn hóa cẩm nang an toàn di động cho đội ngũ.',
          en: 'Enforce Zero Trust remote-work controls (ZTNA, hardware security keys, remote wipe readiness) and standardize team travel-security policies.',
          zh: '落实零信任远程办公体系（ZTNA、硬件安全密钥、设备丢失远程擦除预案），并制定团队移动办公安全准则。',
        },
      },
    ],
    rationale: {
      vi: 'Bảo vệ thiết bị toàn diện kết hợp an toàn mạng truyền dẫn, mã hóa lưu trữ vật lý và quy trình kiểm soát truy cập khi di chuyển.',
      en: 'Comprehensive device protection combines network transport security, full-disk encryption and physical/session hygiene.',
      zh: '全面的设备安全防护融合了网络传输加密、全盘存储加密以及物理与会话层面的严格管控。',
    },
  },

  // ================= 4.2 =================
  {
    id: 'dc-4.2-core',
    competencyCode: '4.2',
    domainId: 'D4',
    slot: 'core',
    scenario: {
      vi: 'Một ứng dụng chỉnh sửa ảnh miễn phí vừa tải về yêu cầu cấp toàn quyền truy cập Danh bạ, Vị trí chính xác liên tục và Thư viện ảnh, kèm Chính sách quyền riêng tư cho phép chia sẻ dữ liệu với đối tác quảng cáo. Bạn làm gì?',
      en: 'A newly downloaded free photo-editing app demands full access to Contacts, Always-On Precise Location and All Photos, with a Privacy Policy allowing ad-partner data sharing. What do you do?',
      zh: '刚下载的一款免费修图应用要求授予通讯录、后台持续精确定位和全部相册权限，且隐私政策允许向广告合作方共享数据，您怎么做？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Bấm "Đồng ý tất cả" ngay không cần đọc để vào dùng tính năng chỉnh ảnh cho nhanh.',
          en: 'Tap "Allow All" immediately without reading so you can start editing photos right away.',
          zh: '看都不看直接点击“全部允许”，只求尽快进入应用修图。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Từ chối quyền Danh bạ và Vị trí, chỉ cho phép ứng dụng truy cập đúng những bức ảnh cụ thể mà bạn chọn để chỉnh sửa.',
          en: 'Deny Contacts and Location permissions, granting access only to the specific photos selected for editing.',
          zh: '拒绝通讯录和定位权限，仅授权应用访问当前选定要编辑的那几张照片。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Đọc kỹ điều khoản chuyển giao dữ liệu trong Chính sách quyền riêng tư, gỡ bỏ ứng dụng thu thập quá mức và thay bằng công cụ xử lý cục bộ tôn trọng quyền riêng tư.',
          en: 'Review data-sharing clauses in the Privacy Policy, uninstall over-collecting apps and switch to privacy-respecting or local alternatives.',
          zh: '审阅隐私政策中的数据共享与留存条款，卸载过度索权应用，改用本地处理或隐私合规的替代工具。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Thiết lập bộ tiêu chuẩn thẩm định quyền riêng tư phần mềm và hướng dẫn quy trình ẩn danh, bảo vệ dữ liệu định danh cá nhân cho tập thể trước khi dùng dịch vụ số.',
          en: 'Establish a software privacy-vetting checklist and train your group on PII minimization and data-protection compliance.',
          zh: '建立软件隐私合规准入评估清单，并培训团队在使用数字服务前执行个人信息最小化与脱敏规范。',
        },
      },
    ],
    rationale: {
      vi: 'Năng lực 4.2 yêu cầu đọc hiểu Chính sách quyền riêng tư và thực hành nguyên tắc tối thiểu hóa quyền truy cập dữ liệu cá nhân.',
      en: 'Competency 4.2 requires interpreting Privacy Policies and enforcing strict personal-data minimization.',
      zh: '能力 4.2 要求具备解读隐私政策条款的能力，并严格践行个人数据最小化授权原则。',
    },
  },
  {
    id: 'dc-4.2-deep',
    competencyCode: '4.2',
    domainId: 'D4',
    slot: 'deep',
    scenario: {
      vi: 'Bạn cần công bố danh sách kết quả học tập hoặc dữ liệu khảo sát khách hàng lên trang thông tin của lớp/đơn vị để minh bạch kết quả. Bạn xử lý dữ liệu cá nhân trong bảng như thế nào?',
      en: 'You need to publish class assessment results or customer survey findings on a portal for transparency. How do you handle personal data inside the table?',
      zh: '为保证结果公开透明，您需要在班级或部门页面发布成绩单或客户调研统计表，您会如何处理表中的个人信息？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Đăng nguyên tệp Excel gốc có đầy đủ họ tên, ngày sinh, số điện thoại, email và số CCCD của từng người.',
          en: 'Upload the raw Excel file containing full names, birthdates, phone numbers, emails and national ID numbers.',
          zh: '直接上传包含完整姓名、出生日期、手机号、邮箱和身份证号的原始 Excel 表格。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Xóa các cột nhạy cảm như số CCCD, số điện thoại, địa chỉ nhà trước khi xuất bản bảng kết quả.',
          en: 'Delete sensitive columns such as national ID, phone number and home address before publishing.',
          zh: '在发布前删去身份证号、手机号码和家庭住址等敏感数据列。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Mã hóa/giả định danh (chỉ dùng mã tra cứu riêng hoặc thống kê gộp), kiểm tra xóa sạch dữ liệu ẩn (hidden sheets, metadata tệp) và xin sự đồng ý đúng quy định.',
          en: 'Pseudonymize records or provide individual lookup codes, scrub hidden sheets/file metadata and verify consent compliance.',
          zh: '采用假名化编号或个人独立查询方式，彻底清除隐藏工作表与文件元数据，并确认符合知情同意规范。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Áp dụng kỹ thuật chống tái nhận dạng dữ liệu (k-anonymity), đánh giá tác động quyền riêng tư theo quy định bảo vệ dữ liệu cá nhân và ban hành quy trình công bố dữ liệu an toàn.',
          en: 'Apply de-identification safeguards against re-identification, conduct a privacy impact review and standardize safe open-data release rules.',
          zh: '应用防重识别匿名化技术，开展个人数据保护合规评估，并制定组织级安全数据发布规程。',
        },
      },
    ],
    rationale: {
      vi: 'Bảo vệ quyền riêng tư của người khác (ẩn danh hóa, xóa hidden sheets/metadata, chống tái định danh) là thước đo quan trọng ở Bậc 5–8 của năng lực 4.2.',
      en: 'Safeguarding others’ privacy via pseudonymization, metadata scrubbing and re-identification prevention defines advanced Competency 4.2.',
      zh: '通过假名化、清除隐藏元数据及防重识别技术保护他人隐私，是能力 4.2 高阶水平的关键体现。',
    },
  },

  // ================= 4.3 =================
  {
    id: 'dc-4.3-core',
    competencyCode: '4.3',
    domainId: 'D4',
    slot: 'core',
    scenario: {
      vi: 'Thời gian gần đây bạn thường xuyên làm việc, lướt màn hình liên tục tới khuya dẫn đến mỏi mắt, mất ngủ và khó tập trung vì thông báo điện thoại dồn dập. Bạn điều chỉnh thế nào?',
      en: 'Lately, continuous late-night screen use and constant phone notifications have caused eye strain, poor sleep and fragmented focus. How do you adjust?',
      zh: '近期您经常连续盯屏幕工作刷手机到深夜，加上推送通知不断，导致眼疲劳、失眠与注意力涣散，您如何调整？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Coi đó là chuyện bình thường của thời đại số nên vẫn giữ nguyên thói quen và uống thêm cà phê để thức làm tiếp.',
          en: 'Treat it as normal in the digital age, keep the same habits and drink more coffee to push through.',
          zh: '觉得这是数字时代的常态，维持原有习惯不变，只靠多喝咖啡硬撑。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Bật chế độ lọc ánh sáng xanh ban đêm, giảm độ sáng màn hình và tắt chuông điện thoại khi đi ngủ.',
          en: 'Turn on night-shift warm display mode, adjust brightness and silence your phone at bedtime.',
          zh: '开启夜间护眼色温模式、调低屏幕亮度，并在睡觉时将手机调为静音。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Thiết lập chế độ Tập trung (Focus mode) chặn thông báo khi làm việc sâu, áp dụng quy tắc nghỉ mắt 20-20-20, chuẩn hóa tư thế công thái học và ngắt màn hình 60 phút trước giấc ngủ.',
          en: 'Configure Focus modes blocking distractions, follow 20-20-20 eye breaks, fix ergonomics and enforce a 60-minute screen-free bedtime buffer.',
          zh: '配置专注模式拦截无关推送，落实 20-20-20 护眼休息与人体工学坐姿，并坚持睡前 60 分钟远离屏幕。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Duy trì hệ thống an sinh số bền vững và thúc đẩy văn hóa làm việc số lành mạnh trong nhóm (quyền ngắt kết nối ngoài giờ, họp tinh gọn, công cụ hỗ trợ sức khỏe tinh thần).',
          en: 'Sustain personal digital wellbeing while championing healthy team norms (right to disconnect, async boundaries and burnout prevention).',
          zh: '保持个人数字健康习惯，并在团队中推动健康数字工作文化（非工作时间断联边界、异步减负与倦怠预防）。',
        },
      },
    ],
    rationale: {
      vi: 'An sinh số (Digital Wellbeing) theo Thông tư 02/2025 đòi hỏi sự cân bằng chủ động giữa hiệu suất công nghệ với sức khỏe thể chất và tinh thần.',
      en: 'Digital wellbeing under Circular 02/2025 requires proactive balance between technology use and physical/mental health.',
      zh: '通告定义的“数字福祉”要求在数字技术使用效率与身心健康之间建立主动、可持续的平衡。',
    },
  },
  {
    id: 'dc-4.3-deep',
    competencyCode: '4.3',
    domainId: 'D4',
    slot: 'deep',
    scenario: {
      vi: 'Bạn chứng kiến một bạn học hoặc đồng nghiệp bị lập nhóm chế giễu ngoại hình, tung tin đồn ác ý (bắt nạt trên mạng) khiến người đó suy sụp tinh thần. Bạn hành động như thế nào?',
      en: 'You witness a classmate or colleague being targeted by coordinated online mockery and malicious rumors (cyberbullying), causing severe distress. How do you act?',
      zh: '您目睹同学或同事在网络群组中遭到针对外貌的恶意嘲讽与造谣中伤（网络欺凌）而情绪崩溃，您会采取什么行动？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Im lặng đứng ngoài hoặc bấm biểu tượng cảm xúc theo đám đông để tránh bị lôi vào rắc rối.',
          en: 'Stay silent on the sidelines or react along with the crowd to avoid drawing attention to yourself.',
          zh: '保持沉默旁观或随大流点个表情，以免引火烧身卷入麻烦。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Không tham gia chia sẻ nội dung độc hại, nhắn tin hỏi thăm riêng nạn nhân và bấm báo cáo bài đăng vi phạm.',
          en: 'Refuse to amplify the posts, message the victim privately to offer support and report the abusive content.',
          zh: '绝不转发恶意内容，私信关心安慰受害者，并使用平台举报功能投诉违规帖子。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Hỗ trợ nạn nhân chụp lưu bằng chứng trước khi khóa/chặn tài khoản quấy rối, kết nối chuyên gia tư vấn tâm lý/nhà trường/quản lý để can thiệp bảo vệ kịp thời.',
          en: 'Help preserve timestamped evidence before blocking harassers, and connect the victim with counselors or institutional authorities for timely protection.',
          zh: '协助受害者先完整截图留证再屏蔽施暴账号，并及时联动心理辅导员、学校或管理部门介入保护。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Phối hợp xử lý dứt điểm vụ việc, đồng thời xây dựng kênh tiếp nhận ẩn danh và chương trình giáo dục phòng chống bắt nạt mạng, nâng cao an toàn tâm lý số cho cộng đồng.',
          en: 'Coordinate formal resolution while building confidential reporting channels and anti-cyberbullying resilience programs for the community.',
          zh: '协同妥善处置事件，并为社区建立匿名求助机制与反网络欺凌专项教育体系，营造安全的数字心理环境。',
        },
      },
    ],
    rationale: {
      vi: 'Bảo vệ bản thân và người khác khỏi bắt nạt trên mạng, thúc đẩy sự hòa hợp xã hội là nội dung trọng tâm của năng lực 4.3 trong Thông tư 02/2025.',
      en: 'Countering cyberbullying to protect oneself and others while fostering social harmony is explicitly mandated in Competency 4.3.',
      zh: '抵制并科学应对网络欺凌以保护自身与他人、促进社会和谐，是通告能力 4.3 的明确要求。',
    },
  },

  // ================= 4.4 =================
  {
    id: 'dc-4.4-core',
    competencyCode: '4.4',
    domainId: 'D4',
    slot: 'core',
    scenario: {
      vi: 'Khi máy tính hoặc điện thoại cũ chạy chậm dần và bạn cũng có nhiều thiết bị, pin sạc dự phòng cũ không còn dùng tới, bạn xử lý như thế nào dưới góc độ môi trường?',
      en: 'When an older laptop or phone slows down and you also have unused old gadgets and power banks at home, how do you handle them from an environmental standpoint?',
      zh: '当旧电脑或手机变慢，且手头积攒了闲置电子设备与旧充电宝时，从环境保护角度您会如何处理？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Vứt thẳng pin cũ, tai nghe, điện thoại hỏng vào thùng rác sinh hoạt chung và mua máy mới ngay khi máy hơi chậm.',
          en: 'Toss old batteries and broken electronics into regular household trash and buy a new device at the first slowdown.',
          zh: '将旧电池和损坏电子产品直接扔进普通生活垃圾桶，设备稍微变慢就立刻换新。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Dọn dẹp phần mềm/thay pin hoặc nâng cấp linh kiện để dùng lâu hơn; phân loại pin và rác điện tử đem tới điểm thu hồi chuyên dụng.',
          en: 'Clean software or replace batteries/SSD to extend lifespan, and bring e-waste to certified recycling drop-off points.',
          zh: '通过清理系统或更换电池/硬盘延长使用寿命，并将废旧电池与电子垃圾送往正规回收点。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Kéo dài vòng đời thiết bị, xóa an toàn dữ liệu để tái sử dụng/tặng lại, dọn dữ liệu đám mây trùng lặp và ưu tiên thiết bị đạt nhãn tiết kiệm năng lượng, dễ sửa chữa.',
          en: 'Extend hardware lifecycle, securely wipe devices for reuse/donation, purge redundant cloud data and buy repairable energy-efficient gear.',
          zh: '延长硬件周期、安全擦除数据后流转复用、清理冗余云端存储，并在采购时优先选择高能效易维修设备。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Thiết lập chính sách CNTT xanh cho nhóm/đơn vị (tối ưu tài nguyên máy chủ/AI, mua sắm bền vững và chương trình thu hồi tái chế rác thải điện tử tuần hoàn).',
          en: 'Design Green IT practices for your organization (compute/cloud optimization, sustainable procurement and circular e-waste programs).',
          zh: '推动组织级绿色 IT 实践（算力与云存储能效优化、可持续采购标准及电子设备循环回收计划）。',
        },
      },
    ],
    rationale: {
      vi: 'Năng lực 4.4 đánh giá nhận thức và hành động giảm dấu chân môi trường của cả phần cứng (rác thải điện tử) lẫn hạ tầng lưu trữ – tính toán số.',
      en: 'Competency 4.4 evaluates reducing the environmental footprint of both hardware lifecycles (e-waste) and digital storage/compute.',
      zh: '能力 4.4 考察降低硬件全生命周期（电子废弃物）与云端存储计算环境足迹的认知和行动。',
    },
  },
  {
    id: 'dc-4.4-deep',
    competencyCode: '4.4',
    domainId: 'D4',
    slot: 'deep',
    scenario: {
      vi: 'Nhóm bạn xây dựng quy trình xử lý dữ liệu và lưu trữ video/tài liệu hằng ngày trên đám mây, có dự định gọi mô hình AI cỡ lớn liên tục cho mọi tác vụ nhỏ. Bạn tối ưu ra sao để bền vững và tiết kiệm tài nguyên?',
      en: 'Your team stores daily high-res video archives in the cloud and plans to invoke frontier AI models for every trivial task. How do you optimize for sustainability and efficiency?',
      zh: '团队每天在云端存储大量高清视频备份，并打算对所有简单小任务都频繁调用超大规模 AI 模型，您如何做绿色高能效优化？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Cứ lưu không giới hạn mọi bản nháp video 4K và gọi mô hình AI nặng nhất cho mọi việc vì đám mây là vô hình nên không ảnh hưởng môi trường.',
          en: 'Store unlimited 4K draft duplicates and call the largest AI model for everything since cloud computing feels intangible.',
          zh: '无限保留所有 4K 草稿副本并对一切小事调用最大模型，认为云端看不见摸不着就不会消耗环境资源。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Nén video ở độ phân giải vừa đủ dùng, xóa các bản nháp thừa và tránh gửi các câu lệnh lặp lại không cần thiết.',
          en: 'Compress videos to practical resolutions, delete redundant drafts and avoid unnecessary repeated AI calls.',
          zh: '将视频压缩至够用的分辨率、定期清理废弃草稿，并避免无意义的重复 AI 调用。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Thiết lập vòng đời tự động dọn lưu trữ tạm, dùng quy tắc/code nhẹ hoặc mô hình nhỏ cho tác vụ đơn giản và chỉ gọi mô hình AI lớn khi thực sự cần suy luận phức tạp.',
          en: 'Configure lifecycle auto-archiving, use deterministic scripts or compact models for routine tasks and reserve heavy AI models for complex reasoning.',
          zh: '配置云存储自动归档清理策略，常规任务采用轻量脚本或小模型，仅在复杂推理时按需调用大模型。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Đo lường chi phí năng lượng – tính toán trong kiến trúc hệ thống, áp dụng bộ nhớ đệm ngữ nghĩa (caching), chọn hạ tầng trung tâm dữ liệu năng lượng tái tạo và phổ biến tiêu chuẩn số xanh.',
          en: 'Incorporate compute/carbon metrics into architecture design, add caching layers, select renewable-powered cloud regions and institute Green Digital guidelines.',
          zh: '将算力能耗指标纳入系统架构设计，引入缓存复用机制、优选绿色可再生能源数据中心并推广低碳数字规范。',
        },
      },
    ],
    rationale: {
      vi: 'Hiểu rằng trung tâm dữ liệu và suy luận AI tiêu thụ điện – nước đáng kể để thiết kế quy trình tính toán tinh gọn là biểu hiện nâng cao của năng lực 4.4.',
      en: 'Recognizing data-center and AI inference energy/water costs and designing lean digital workflows demonstrates advanced Green Digital competence.',
      zh: '深刻理解数据中心与 AI 推理的电力水资源消耗，并通过精益计算架构节能降碳，体现了能力 4.4 的高阶水准。',
    },
  },

  // ================= 5.1 =================
  {
    id: 'dc-5.1-core',
    competencyCode: '5.1',
    domainId: 'D5',
    slot: 'core',
    scenario: {
      vi: 'Trước giờ thuyết trình trực tuyến 15 phút, ứng dụng họp báo không nhận micro dù tai nghe vẫn cắm bình thường. Bạn xử lý sự cố kỹ thuật này theo hướng nào?',
      en: 'Fifteen minutes before an online presentation, your meeting app fails to detect your microphone even though your headset is plugged in. How do you troubleshoot?',
      zh: '距离线上汇报还有 15 分钟，会议软件突然识别不到麦克风（耳机已插好），您会如何排查技术故障？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Bối rối không biết kiểm tra ở đâu nên xin hủy buổi thuyết trình hoặc chỉ nhắn chữ trong khung chat.',
          en: 'Freeze up unsure where to check, asking to cancel the presentation or typing everything into chat.',
          zh: '不知从何查起，只能申请取消汇报或全程仅靠打字交流。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Kiểm tra thiết bị đầu vào âm thanh trong cài đặt ứng dụng họp, quyền cấp micro của hệ điều hành/trình duyệt và thử rút cắm lại hoặc khởi động lại ứng dụng.',
          en: 'Check audio input selection in the meeting app, OS/browser microphone permissions and reconnect or restart the app.',
          zh: '检查会议软件音频输入设备选择、系统或浏览器的麦克风权限设置，并尝试重新插拔或重启软件。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Chẩn đoán phân lớp nhanh (quyền OS -> driver/cổng -> thử phiên trình duyệt web), đồng thời kích hoạt ngay phương án dự phòng âm thanh qua điện thoại kết nối song song để buổi họp không trễ.',
          en: 'Run layered isolation (OS permissions -> driver/port -> browser fallback) while activating a dual-device phone-audio backup so the session starts on time.',
          zh: '快速分层定位（系统权限 -> 驱动端口 -> 网页版备选），同时立即启用手机端双机音频备份方案确保准时开讲。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Khắc phục triệt để xung đột trình điều khiển âm thanh, xây dựng danh mục kiểm tra kỹ thuật trước sự kiện và quy trình dự phòng sự cố trực tuyến cho cả ban tổ chức.',
          en: 'Resolve underlying audio driver conflicts and establish pre-flight technical checklists and failover runbooks for event organizers.',
          zh: '彻底解决底层音频驱动冲突，并为团队建立线上活动会前技术点检清单与多级容灾应急预案。',
        },
      },
    ],
    rationale: {
      vi: 'Năng lực 5.1 đo khả năng khoanh vùng nguyên nhân lỗi theo lớp hệ thống và duy trì phương án vận hành liên tục khi gặp sự cố kỹ thuật.',
      en: 'Competency 5.1 measures layered technical troubleshooting and resilient fallback execution under pressure.',
      zh: '能力 5.1 衡量按系统层级快速隔离故障根因，并在紧迫场景下保障业务连续性的技术排障能力。',
    },
  },
  {
    id: 'dc-5.1-deep',
    competencyCode: '5.1',
    domainId: 'D5',
    slot: 'deep',
    scenario: {
      vi: 'Một ứng dụng web học tập/làm việc đột ngột hiển thị trắng trang trên máy bạn nhưng đồng nghiệp cùng mạng vẫn vào bình thường. Quy trình chẩn đoán nào khoa học nhất?',
      en: 'A web application suddenly renders a blank white page on your computer while colleagues on the same network access it fine. Which diagnostic workflow is most systematic?',
      zh: '某个常用学习或办公网页应用在您的电脑上突然白屏无法加载，但同网络的同事访问正常，哪种排查流程最科学？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Bấm tải lại trang liên tục hàng chục lần hoặc cài lại toàn bộ hệ điều hành máy tính ngay lập tức.',
          en: 'Hit refresh dozens of times repeatedly or immediately reinstall your entire operating system.',
          zh: '连续狂按几十次刷新键，或者立刻准备重装整个电脑操作系统。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Thử mở trang ở cửa sổ Ẩn danh (Incognito) hoặc trình duyệt khác để kiểm tra xem lỗi do bộ nhớ đệm (cache/cookie) hay tiện ích mở rộng.',
          en: 'Test the URL in an Incognito window or another browser to check whether cache, cookies or extensions caused the issue.',
          zh: '尝试在无痕窗口或另一款浏览器中打开，排查是否由本地缓存、Cookie 或浏览器扩展插件冲突引起。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Mở DevTools (Console/Network) đọc chính xác mã lỗi HTTP/JS, cô lập extension hoặc cache hỏng, xóa dữ liệu cục bộ của riêng trang đó và gửi kèm log rõ ràng nếu cần báo lỗi kỹ thuật.',
          en: 'Inspect browser DevTools (Console/Network) for exact HTTP/JS errors, clear site-specific storage/extensions and attach reproducible logs if escalating.',
          zh: '打开浏览器开发者工具查看控制台与网络请求报错码，精准清理该站点损坏缓存或冲突插件，必要时附完整日志报修。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Phân tích nguyên nhân gốc (ví dụ xung đột Service Worker/CORS/CSP), đề xuất bản vá cho đội phát triển và biên soạn hướng dẫn tự xử lý sự cố chuẩn cho người dùng cuối.',
          en: 'Diagnose root causes (e.g., stale Service Worker, CORS or CSP failure), propose a technical fix to developers and document end-user troubleshooting guides.',
          zh: '深度定位根因（如 Service Worker 缓存过期、跨域或安全策略拦截），向开发团队提交修复建议并编写终端用户排障指南。',
        },
      },
    ],
    rationale: {
      vi: 'Sử dụng công cụ chẩn đoán kỹ thuật (Incognito isolation, DevTools logs) để tách lỗi máy khách khỏi lỗi máy chủ là dấu hiệu rõ nét của Bậc 5–8.',
      en: 'Using clean-profile isolation and DevTools logs to separate client-side faults from server outages marks advanced troubleshooting.',
      zh: '运用无痕环境隔离与开发者工具日志精准区分客户端与服务端故障，是高阶技术问题解决能力的标志。',
    },
  },

  // ================= 5.2 =================
  {
    id: 'dc-5.2-core',
    competencyCode: '5.2',
    domainId: 'D5',
    slot: 'core',
    scenario: {
      vi: 'Câu lạc bộ hoặc nhóm dự án của bạn cần chọn một nền tảng quản lý công việc và tài liệu chung cho 25 thành viên có kỹ năng công nghệ không đồng đều. Bạn lựa chọn giải pháp như thế nào?',
      en: 'Your 25-member club or project team with mixed tech literacy needs a shared task and document management platform. How do you select and configure it?',
      zh: '一个拥有 25 名成员且技术水平参差不齐的项目团队需要选型一套任务与文档协作平台，您会如何评估与配置？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Chọn đại phần mềm nào đang được quảng cáo nhiều nhất trên mạng mà không xem thử nhóm có dùng được hay không.',
          en: 'Pick whichever software has the flashiest ads online without testing whether your members can use it.',
          zh: '直接挑网上广告最多的一款软件上手，完全不测试团队成员是否用得惯。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Liệt kê các nhu cầu chính của nhóm, dùng thử 2–3 công cụ phổ biến và chọn công cụ dễ dùng, phù hợp ngân sách miễn phí/hiện có.',
          en: 'List core team needs, trial 2–3 mainstream options and select one that is intuitive and fits your budget.',
          zh: '梳理团队核心需求，试用对比两三款主流工具，选出界面直观且符合预算的方案。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Đánh giá theo bộ tiêu chí (độ dễ học, khả năng xuất dữ liệu không bị khóa nền tảng, phân quyền, trợ năng di động), tùy chỉnh giao diện mẫu gọn nhẹ và hướng dẫn nhóm làm quen.',
          en: 'Evaluate usability, open data export (no vendor lock-in), permissions and mobile accessibility, then customize clean templates and onboard the team.',
          zh: '从易用性、数据开放导出（防平台锁定）、权限分级与移动端无障碍等维度综合评分，定制精简模板并组织上手辅导。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Thiết kế kiến trúc công cụ tích hợp mở, thử nghiệm thí điểm đo hiệu quả thực tế, tối ưu khả năng tiếp cận cho mọi đối tượng và xây dựng lộ trình chuyển đổi số bền vững.',
          en: 'Architect an interoperable toolset validated via pilot metrics, inclusive accessibility customization and a long-term migration roadmap.',
          zh: '设计开放互通的工具架构，通过小范围试点量化成效、完善包容性无障碍配置，并制定可持续的演进路线图。',
        },
      },
    ],
    rationale: {
      vi: 'Năng lực 5.2 nhấn mạnh đánh giá nhu cầu thực tế, so sánh khả năng tương thích/chống khóa dữ liệu và tùy chỉnh môi trường số theo khả năng tiếp cận.',
      en: 'Competency 5.2 emphasizes structured needs assessment, interoperability/portability checks and accessible environment customization.',
      zh: '能力 5.2 强调基于真实需求进行技术选型评估、防范数据锁定，并根据用户可达性定制数字环境。',
    },
  },
  {
    id: 'dc-5.2-deep',
    competencyCode: '5.2',
    domainId: 'D5',
    slot: 'deep',
    scenario: {
      vi: 'Trong nhóm học tập hoặc làm việc có một thành viên bị suy giảm thị lực nhẹ và một thành viên dùng máy tính cấu hình cũ, mạng yếu. Bạn tùy chỉnh giải pháp công nghệ chung ra sao?',
      en: 'Your team includes a member with low vision and another working on an older low-bandwidth laptop. How do you adapt your shared digital environment?',
      zh: '团队中有一位低视力成员和一位使用老旧低配电脑及弱网环境的成员，您如何定制团队共享的技术方案？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Giữ nguyên bộ công cụ đồ họa nặng mặc định và yêu cầu hai thành viên đó tự tìm cách xoay xở theo số đông.',
          en: 'Keep heavy graphic-intensive defaults and tell those two members to figure out workarounds on their own.',
          zh: '维持高耗能复杂图形工具的默认配置不变，让这两位成员自己想办法适应多数人。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Gửi thêm bản văn bản chữ to hơn hoặc tệp PDF nhẹ qua email riêng mỗi khi hai thành viên đó gặp khó khăn.',
          en: 'Email separate large-print documents or lightweight PDFs whenever those members struggle to open shared files.',
          zh: '每当他们打不开文件或看不清时，单独给他们补发一份大字版文档或轻量 PDF。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Chọn nền tảng web nhẹ tương thích trình đọc màn hình/phóng đại chữ, thiết lập chế độ băng thông thấp, chuẩn hóa tương phản màu và cấu trúc tiêu đề rõ ràng ngay từ đầu.',
          en: 'Select lightweight web tools compatible with screen readers/zoom, enable low-bandwidth modes and enforce high-contrast semantic headings by default.',
          zh: '从源头选用轻量且兼容读屏与缩放的平台，开启低带宽离线同步模式，并默认采用高对比度与规范语义标题。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Áp dụng chuẩn thiết kế tiếp cận phổ quát (WCAG/Universal Design) vào toàn bộ quy trình công nghệ của đơn vị để mọi thành viên đều cộng tác bình đẳng không rào cản.',
          en: 'Embed WCAG and Universal Design standards across the organization’s digital stack for barrier-free collaboration.',
          zh: '将无障碍通用设计标准（WCAG）全面融入组织数字化工具链，实现全员无障碍平等协同。',
        },
      },
    ],
    rationale: {
      vi: 'Tùy chỉnh môi trường số theo nhu cầu cá nhân và khả năng tiếp cận (accessibility) được Thông tư 02/2025 nêu trực tiếp trong mô tả năng lực 5.2.',
      en: 'Customizing digital environments to personal needs including accessibility is explicitly highlighted in Circular 02/2025 Competency 5.2.',
      zh: '通告在能力 5.2 描述中明确强调了根据个体需求（例如无障碍可达性）调整与定制数字环境的能力。',
    },
  },

  // ================= 5.3 =================
  {
    id: 'dc-5.3-core',
    competencyCode: '5.3',
    domainId: 'D5',
    slot: 'core',
    scenario: {
      vi: 'Quy trình đăng ký sự kiện, chấm điểm phản hồi và cấp giấy chứng nhận của đơn vị đang làm thủ công mất 5 ngày và hay sai sót tên. Bạn ứng dụng công nghệ số để đổi mới quy trình này thế nào?',
      en: 'Event registration, feedback collection and certificate issuance currently take 5 days of error-prone manual work. How do you use digital technology to innovate this workflow?',
      zh: '目前单位的活动报名、反馈统计与证书发放全靠人工耗时 5 天且常写错姓名，您如何创造性运用数字技术革新该流程？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Vẫn thu phiếu giấy hoặc tin nhắn rời rồi huy động thêm người ngồi gõ lại vào Word cho nhanh hơn.',
          en: 'Keep collecting paper slips or chat messages and simply assign more people to type certificates into Word.',
          zh: '继续收集纸质表或零散聊天消息，只靠多安排几个人手工录入 Word 赶工。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Tạo biểu mẫu trực tuyến (Form) để người tham dự tự điền chuẩn họ tên, giảm bước nhập liệu thủ công.',
          en: 'Create an online registration form so participants enter their own standardized names directly.',
          zh: '改用在线表单让参与者自行规范填写姓名与信息，省去人工录入环节。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Thiết kế luồng tích hợp khép kín: Form đăng ký -> điểm danh mã QR -> tự động trộn thư sinh chứng nhận PDF có mã tra cứu và dashboard thống kê tức thì.',
          en: 'Build an end-to-end digital pipeline: online form -> QR check-in -> automated PDF certificate generation with verification IDs and a live dashboard.',
          zh: '打通闭环数字化流程：在线报名 -> 二维码签到 -> 自动套打带核验编号的 PDF 证书，并实时生成统计看板。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Kiến tạo nền tảng sự kiện – học thuật số tái sử dụng được (tích hợp chứng chỉ số xác minh được, phân tích dữ liệu người học để cải tiến chương trình) và chuyển giao cho các đơn vị khác.',
          en: 'Architect a reusable digital credentialing & analytics system (verifiable credentials + feedback analytics) and scale the innovation across departments.',
          zh: '构建可复用的数字化活动与可验证凭证平台（联动学习分析驱动课程迭代），并将创新范式推广至其他部门。',
        },
      },
    ],
    rationale: {
      vi: 'Năng lực 5.3 đo khả năng sử dụng sáng tạo công nghệ số để tái thiết kế quy trình, tạo sản phẩm/tri thức mới giải quyết điểm nghẽn thực tiễn.',
      en: 'Competency 5.3 measures creative orchestration of digital tools to redesign workflows and solve real bottlenecks.',
      zh: '能力 5.3 考察创造性组合数字工具重构业务流程、产出创新成果以解决实际痛点的能力。',
    },
  },
  {
    id: 'dc-5.3-deep',
    competencyCode: '5.3',
    domainId: 'D5',
    slot: 'deep',
    scenario: {
      vi: 'Khi nghiên cứu hoặc giải quyết một bài toán kinh tế – xã hội phức tạp chưa có số liệu tổng hợp sẵn, bạn vận dụng công nghệ số sáng tạo như thế nào để khám phá tri thức mới?',
      en: 'When tackling a complex socio-economic problem lacking ready-made summary tables, how do you creatively use digital tools to generate insight?',
      zh: '在研究解决一个缺乏现成汇总数据的复杂经济社会问题时，您如何创造性运用数字工具探索新知？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Đổi sang đề tài khác dễ hơn hoặc chỉ viết nhận định chủ quan không cần số liệu kiểm chứng.',
          en: 'Abandon the question for an easier topic or write purely subjective opinions without empirical data.',
          zh: '直接放弃转做简单题目，或者不找数据支撑仅凭主观推测写结论。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Thiết kế khảo sát trực tuyến nhỏ gửi cho bạn bè/mạng lưới quen biết để thu thập số liệu sơ cấp cơ bản.',
          en: 'Create a simple online questionnaire shared with acquaintances to gather basic primary responses.',
          zh: '制作一份基础在线问卷发给身边熟人填写，收集初步一手数据。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Kết hợp dữ liệu mở đa nguồn (API thống kê, xu hướng tìm kiếm, khảo sát có phân tầng) với công cụ mô phỏng/trực quan hóa để kiểm định giả thuyết cùng nhóm.',
          en: 'Combine multi-source open data (public APIs, search trends, stratified surveys) with interactive simulations/visualizations for collective analysis.',
          zh: '融合多源开放数据（公共统计 API、搜索趋势、分层抽样问卷）与交互模拟可视化工具，协同团队检验假设。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Phát triển mô hình mô phỏng số hoặc bộ chỉ số đo lường mới có thể tái lập mở, huy động trí tuệ tập thể (crowdsourcing/open science) giải quyết bài toán thực tiễn.',
          en: 'Develop an open reproducible digital simulation or novel proxy index engaging collective intelligence to solve the challenge.',
          zh: '构建开源可复现的数字仿真沙盘或新型代理指标体系，汇聚群体智慧攻克现实复杂课题。',
        },
      },
    ],
    rationale: {
      vi: 'Gắn kết cá nhân và tập thể vào quá trình xử lý nhận thức bằng mô phỏng, dữ liệu mở để tạo tri thức mới là tinh thần cốt lõi của năng lực 5.3.',
      en: 'Engaging individual and collective cognition through digital modeling and open data embodies high-level Competency 5.3.',
      zh: '借助数字化建模与开放数据凝聚个人与集体认知以创造新知识，契合能力 5.3 的高阶内核。',
    },
  },

  // ================= 5.4 =================
  {
    id: 'dc-5.4-core',
    competencyCode: '5.4',
    domainId: 'D5',
    slot: 'core',
    scenario: {
      vi: 'Khi lĩnh vực học tập hoặc nghề nghiệp của bạn liên tục xuất hiện các công cụ phân tích dữ liệu và AI mới khiến kỹ năng cũ dần lỗi thời, bạn tiếp cận việc nâng cao năng lực số thế nào?',
      en: 'As new data and AI tools rapidly reshape your academic or professional field, making older habits outdated, how do you approach digital upskilling?',
      zh: '面对本专业或行业不断涌现的新型数据分析与 AI 工具、原有技能逐渐落伍的情况，您如何规划数字能力提升？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Tránh né công cụ mới càng lâu càng tốt và chỉ học một vài thao tác bắt buộc khi cấp trên hoặc giảng viên ép buộc.',
          en: 'Avoid new tools as long as possible and learn only mandatory clicks when forced by instructors or managers.',
          zh: '尽量回避新工具，只有当老师或上级强制要求时才被动学几个应付动作。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Xem các video hướng dẫn ngắn trên mạng mỗi khi tình cờ thấy công cụ mới đang được nhiều người nhắc tới.',
          en: 'Watch short tutorial videos online whenever a trending new tool catches your attention.',
          zh: '每当在网上刷到大家热议的新工具时，随手看几个短视频教程了解一下。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Định kỳ tự đối chiếu kỹ năng hiện tại với khung chuẩn nghề nghiệp, xác định đúng lỗ hổng ưu tiên, lập lộ trình học qua dự án thực hành và chia sẻ lại cho đồng nghiệp.',
          en: 'Periodically benchmark your skills against competency frameworks, prioritize key gaps, learn via hands-on projects and mentor peers.',
          zh: '定期对照能力标准诊断自身短板，锁定优先提升项开展项目制实战学习，并主动向同伴分享赋能。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Xây dựng hệ thống chẩn đoán khoảng trống năng lực số, cộng đồng học tập thực hành (Community of Practice) và lộ trình bồi dưỡng liên tục cho toàn đội ngũ.',
          en: 'Design team skill-gap assessments, a Community of Practice and structured continuous upskilling roadmaps aligned with emerging tech.',
          zh: '构建团队数字能力差距诊断机制与实践共同体（CoP），结合前沿趋势制定组织级持续进阶路线图。',
        },
      },
    ],
    rationale: {
      vi: 'Năng lực 5.4 là năng lực siêu nhận thức (meta-competence): tự chẩn đoán khoảng trống năng lực số, tự học có chiến lược và dẫn dắt người khác cùng tiến bộ.',
      en: 'Competency 5.4 is a meta-competence: diagnosing skill gaps strategically, pursuing project-based growth and uplifting others.',
      zh: '能力 5.4 属于元能力：精准自我诊断能力短板、开展策略性终身学习并带动他人共同成长。',
    },
  },
  {
    id: 'dc-5.4-deep',
    competencyCode: '5.4',
    domainId: 'D5',
    slot: 'deep',
    scenario: {
      vi: 'Một đồng nghiệp hoặc bạn cùng nhóm nhờ bạn chỉ giúp cách khắc phục điểm yếu về kỹ năng xử lý dữ liệu và an toàn thông tin. Bạn hỗ trợ họ ra sao?',
      en: 'A teammate asks for your advice on overcoming their weak data-handling and digital-safety skills. How do you support their development?',
      zh: '一位团队伙伴请教您如何改善他在数据处理与信息安全方面的能力短板，您会如何支持他？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Nói chung chung "cứ lên mạng tìm là có hết" hoặc nhận làm thay phần việc đó cho xong.',
          en: 'Say vaguely "just search online" or take over their tasks yourself to finish faster.',
          zh: '笼统回复一句“上网搜都有”，或者干脆把他的那部分活儿揽过来自己代做。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Gửi cho họ đường link một vài khóa học trực tuyến miễn phí mà bạn từng học thấy hữu ích.',
          en: 'Send them links to a couple of free online courses that you previously found helpful.',
          zh: '把自己以前学过觉得不错的几门免费网课链接发给他参考。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Cùng họ xác định cụ thể kỹ năng nào đang hổng qua công việc thực tế, gợi ý lộ trình học ngắn theo từng tuần kèm bài tập áp dụng ngay và phản hồi kết quả.',
          en: 'Help pinpoint their exact task-level gaps, co-design a weekly micro-practice plan tied to real work and review their progress.',
          zh: '结合实际工作帮其定位具体薄弱环节，定制按周推进的微实战学习计划并跟进反馈成效。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Thiết kế khung kèm cặp đồng đẳng (peer-coaching rubric), bộ bài tập mô phỏng phân bậc và tài liệu hóa lộ trình phát triển năng lực số cho thành viên mới của tổ chức.',
          en: 'Build a structured peer-coaching rubric, tiered simulation exercises and onboarding skill pathways for new members.',
          zh: '建立同伴辅导评估量表、分级模拟实训题库与新成员数字能力成长手册，赋能团队整体跃升。',
        },
      },
    ],
    rationale: {
      vi: 'Khả năng chẩn đoán khoảng trống năng lực và hỗ trợ người khác phát triển năng lực số được quy định rõ từ Bậc 4 đến Bậc 8 của năng lực 5.4.',
      en: 'Diagnosing gaps and coaching others’ digital competence growth is explicitly specified across Levels 4–8 of Competency 5.4.',
      zh: '诊断他人数字能力短板并提供针对性成长辅导，是通告能力 5.4 第4至8级的明确指标。',
    },
  },

  // ================= 6.1 =================
  {
    id: 'dc-6.1-core',
    competencyCode: '6.1',
    domainId: 'D6',
    slot: 'core',
    scenario: {
      vi: 'Khi giải thích vì sao một mô hình Trí tuệ nhân tạo tạo sinh (Gen AI / LLM) có thể viết đoạn văn rất trôi chảy nhưng lại trích dẫn một điều luật hoặc bài báo khoa học không hề tồn tại, nhận định nào chính xác nhất?',
      en: 'Why can a Generative AI (LLM) write fluent prose yet cite a legal clause or scientific paper that does not exist? Which explanation shows accurate AI understanding?',
      zh: '为什么生成式 AI（大语言模型）能写出极其流畅的文章，却会编造根本不存在的法条或学术文献？哪种解释最准确？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Vì AI truy cập trực tiếp vào toàn bộ cơ sở dữ liệu chính thống theo thời gian thực nên hiếm khi sai; nếu sai chỉ là do lỗi đường truyền mạng.',
          en: 'AI queries live authoritative databases directly and rarely errs; any error is merely a temporary internet glitch.',
          zh: '因为 AI 实时直连所有官方权威数据库所以极少出错，偶尔出错只是网络传输故障。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Vì mô hình ngôn ngữ lớn sinh văn bản bằng cách dự đoán xác suất chuỗi từ (token) hợp lý tiếp theo dựa trên dữ liệu huấn luyện chứ không mặc định kiểm chứng sự thật (hiện tượng ảo giác / hallucination).',
          en: 'LLMs generate text by predicting probable next tokens from training patterns rather than verifying factual truth by default (hallucination).',
          zh: '大语言模型基于训练数据规律按概率预测下一个词元（Token），本身并非事实核查引擎，因此会产生“幻觉”。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Phân tích rõ giới hạn xác suất của LLM, giới hạn thời điểm dữ liệu huấn luyện (cutoff)/cửa sổ ngữ cảnh và biết kết hợp kiến trúc truy hồi tài liệu gốc (RAG) để giảm ảo giác.',
          en: 'Explain probabilistic token generation, knowledge cutoffs and context limits, and apply Retrieval-Augmented Generation (RAG) grounding against primary documents.',
          zh: '深入剖析概率生成机制、知识截止期与上下文窗口限制，并懂得结合检索增强生成（RAG）挂载权威源文档来抑制幻觉。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Đánh giá toàn diện kiến trúc mô hình (pre-training, alignment, RAG, tool-calling vs. thuật toán xác định) để thiết kế hệ thống AI lai tin cậy và hoạch định chiến lược ứng dụng AI cho đơn vị.',
          en: 'Architect hybrid systems combining grounded LLMs with deterministic verification engines and lead institutional AI strategy.',
          zh: '统筹评估预训练对齐、RAG、工具调用与确定性校验算法的边界，设计高可靠混合 AI 架构并制定组织级 AI 战略。',
        },
      },
    ],
    rationale: {
      vi: 'Năng lực 6.1 yêu cầu nắm vững nguyên tắc hoạt động cốt lõi, khả năng và giới hạn bản chất của AI/Gen AI thay vì thần thánh hóa công cụ.',
      en: 'Competency 6.1 requires understanding core operating mechanisms, strengths and intrinsic limitations of AI and GenAI.',
      zh: '能力 6.1 要求扎实掌握 AI 与生成式 AI 的底层运行原理、能力边界及固有局限，避免盲目神化工具。',
    },
  },
  {
    id: 'dc-6.1-deep',
    competencyCode: '6.1',
    domainId: 'D6',
    slot: 'deep',
    scenario: {
      vi: 'Đơn vị của bạn muốn ứng dụng AI vào 3 việc: (A) Tóm tắt biên bản họp, (B) Tính quyết toán thuế chính xác từng đồng theo biểu thuế cố định, (C) Sàng lọc hồ sơ ứng viên. Phân tích vai trò AI nào đúng đắn nhất?',
      en: 'Your team considers using AI for: (A) Meeting summaries, (B) Exact tax settlement calculations under fixed formulas, and (C) Resume screening. Which technical analysis is soundest?',
      zh: '部门计划在三项任务中引入 AI：（A）会议纪要摘要，（B）按固定税率表精确到分的税务核算，（C）简历初筛。哪种技术研判最科学？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Giao trọn cả 3 việc cho một chatbot Gen AI tự làm từ đầu đến cuối vì AI thông minh hơn phần mềm truyền thống ở mọi tác vụ.',
          en: 'Delegate all three tasks end-to-end to a GenAI chatbot since AI outperforms traditional software at everything.',
          zh: '把三项工作全部交给通用生成式 AI 聊天机器人包办，认为 AI 在所有计算和判断上都优于传统软件。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Nhận biết Gen AI phù hợp để tóm tắt văn bản (A), còn tính thuế chính xác (B) nên dùng công thức bảng tính/phần mềm kế toán chuẩn.',
          en: 'Recognize that GenAI suits text summarization (A), whereas exact tax arithmetic (B) belongs in deterministic accounting software.',
          zh: '认识到生成式 AI 擅长文本摘要（A），而精确税务计算（B）应使用确定性的财务软件或表格公式。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Phân loại chuẩn theo bản chất kỹ thuật: dùng Gen AI có kiểm duyệt cho (A), bắt buộc dùng mã lệnh xác định cho (B), và cảnh báo rủi ro thiên kiến dữ liệu lịch sử nếu dùng AI chấm điểm (C).',
          en: 'Match tech to task: human-reviewed GenAI for (A), deterministic code for (B), and strict historical-bias auditing before any AI assistance in (C).',
          zh: '按技术本质精准匹配：（A）用人工复核的生成式 AI，（B）强制使用确定性程序代码，（C）高度警惕历史训练数据偏见并设人工把关。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Thiết kế kiến trúc phân tầng rõ ràng (AI trích xuất thông tin phi cấu trúc -> động cơ quy tắc xác định tính toán số học -> kiểm toán công bằng thuật toán cho quyết định nhân sự) và ban hành khung phân loại bài toán AI.',
          en: 'Design a hybrid architecture (LLM unstructured extraction -> deterministic calculation engine -> algorithmic fairness governance for HR) with an org-wide AI suitability rubric.',
          zh: '设计混合协同架构（AI 提取非结构化文本 -> 确定性规则引擎执行精确计算 -> 人事场景算法公平性审计），并制定组织级 AI 适用性决策矩阵。',
        },
      },
    ],
    rationale: {
      vi: 'Phân biệt chính xác bài toán xác suất ngôn ngữ, bài toán tính toán xác định và bài toán quyết định nhạy cảm về thiên kiến là thước đo hiểu biết AI chuyên sâu.',
      en: 'Distinguishing probabilistic language tasks, deterministic arithmetic and bias-sensitive human decisions demonstrates deep AI literacy.',
      zh: '精准区分概率语言处理、确定性数值计算与高偏见风险的人事决策场景，体现了深厚的 AI 认知素养。',
    },
  },

  // ================= 6.2 =================
  {
    id: 'dc-6.2-core',
    competencyCode: '6.2',
    domainId: 'D6',
    slot: 'core',
    scenario: {
      vi: 'Bạn dùng công cụ Gen AI hỗ trợ phân tích dữ liệu khách hàng/sinh viên và soạn thảo báo cáo học thuật hoặc công việc. Cách sử dụng nào đảm bảo đạo đức, bảo mật và trách nhiệm?',
      en: 'You use GenAI to assist with customer/student data analysis and drafting an academic or business report. Which practice upholds ethics, privacy and accountability?',
      zh: '您借助生成式 AI 辅助分析客户/学生数据并起草学术论文或工作报告，哪种做法符合伦理、隐私安全与责任要求？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Tải nguyên tệp dữ liệu có tên, số điện thoại thật lên chatbot AI miễn phí và nộp nguyên văn bài do AI viết mà không kiểm tra hay khai báo.',
          en: 'Upload raw files containing real names and phone numbers to a free public AI chatbot and submit its unedited draft undisclosed.',
          zh: '将包含真实姓名与手机号的原始表格直接上传给免费公共 AI，并原封不动提交 AI 生成文稿且不做任何声明。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Xóa hết thông tin định danh cá nhân trước khi hỏi AI, tự biên tập kiểm tra lại toàn bộ số liệu và khai báo trung thực phạm vi AI hỗ trợ.',
          en: 'Remove all personal identifiers before prompting, verify and rewrite outputs yourself, and transparently disclose how AI was used.',
          zh: '提问前彻底隐去个人身份信息，自行核实改写全部内容与数据，并按规范如实声明 AI 辅助范围。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Ẩn danh dữ liệu, chọn chế độ/API không dùng dữ liệu để huấn luyện lại mô hình, thiết kế prompt có kiểm chứng nguồn, giữ con người chịu trách nhiệm cuối cùng và hướng dẫn nhóm tuân thủ.',
          en: 'Anonymize inputs, enforce zero-training API/privacy settings, verify every claim with human accountability and coach teammates on ethical AI workflows.',
          zh: '严格执行输入脱敏与“不用于模型训练”隐私配置，坚持人类对最终结论负全责的交叉核验流程，并指导团队合规应用。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Xây dựng quy chế Quản trị AI có trách nhiệm cho tổ chức (phân loại độ mật dữ liệu được phép đưa vào AI, chuẩn khai báo minh bạch, nhật ký kiểm toán và cơ chế chịu trách nhiệm giải trình).',
          en: 'Establish institutional Responsible AI governance covering data-classification tiers, disclosure standards, audit logs and accountability lines.',
          zh: '建立组织级负责任 AI 治理制度（明确可输入数据密级分类、透明披露规范、审计日志与人类问责机制）。',
        },
      },
    ],
    rationale: {
      vi: 'Năng lực 6.2 theo Thông tư 02/2025 nhấn mạnh bảo vệ dữ liệu cá nhân, tuân thủ pháp luật, minh bạch đạo đức và chịu trách nhiệm con người đối với đầu ra AI.',
      en: 'Competency 6.2 stresses data privacy protection, legal compliance, transparent disclosure and human accountability over AI outputs.',
      zh: '通告能力 6.2 核心强调在使用 AI 时严守隐私保护、法律法规、透明披露以及人类对输出结果的最终问责。',
    },
  },
  {
    id: 'dc-6.2-deep',
    competencyCode: '6.2',
    domainId: 'D6',
    slot: 'deep',
    scenario: {
      vi: 'Khi triển khai trợ lý AI hỗ trợ tư vấn quy chế học vụ hoặc chính sách khách hàng tự động, rủi ro lớn nhất nếu thiếu cơ chế giám sát của con người là gì và bạn phòng ngừa ra sao?',
      en: 'When deploying an AI assistant to answer academic rules or customer policy inquiries, how do you prevent ethical and legal risks from unmonitored answers?',
      zh: '在部署 AI 助手自动解答学籍规章或客户政策咨询时，如何防范缺乏人类监督导致的伦理与法律风险？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Cho AI tự trả lời mọi câu hỏi không giới hạn và ghi chú nhỏ rằng "Mọi sai sót do người dùng tự chịu" để miễn trừ trách nhiệm.',
          en: 'Let the AI answer unrestrictedly and add a tiny footnote saying "Users bear all risk for errors" to disclaim responsibility.',
          zh: '放任 AI 无限制自由回答，仅在角落加一行“如有差错用户自负”来推卸责任。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Gắn thông báo rõ ràng đây là câu trả lời tự động từ AI và cung cấp đường dẫn tới văn bản quy chế chính thức để người dùng đối chiếu.',
          en: 'Label responses clearly as AI-generated and attach direct links to official policy documents for verification.',
          zh: '清晰标识回答由 AI 自动生成，并附上官方正式规章原文链接供用户核对。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Giới hạn AI chỉ trả lời dựa trên kho văn bản chính thức đã duyệt, tự động chuyển tiếp các ca nhạy cảm/ngoại lệ sang nhân sự phụ trách và giám sát định kỳ các câu trả lời sai.',
          en: 'Constrain AI answers strictly to approved policy documents, escalate edge/sensitive cases to human staff and audit error logs regularly.',
          zh: '限定 AI 仅依据已审核的官方文件作答，遇到敏感或例外情形自动转接人工专员，并定期抽检纠偏。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Thiết kế khung vận hành AI an toàn toàn trình (chốt chặn an toàn, trích dẫn đoạn gốc bắt buộc, cơ chế khiếu nại – đính chính minh bạch và phân định rõ trách nhiệm pháp lý của đơn vị vận hành).',
          en: 'Architect end-to-end Responsible AI guardrails (mandatory source grounding, human appeal pathways, continuous monitoring and clear operator accountability).',
          zh: '构建全链路负责任 AI 运行护栏（强制原文溯源、人工复核申诉通道、持续监控机制及明确的运营方责任闭环）。',
        },
      },
    ],
    rationale: {
      vi: 'Giám sát hệ thống AI hoạt động đúng chuẩn và chịu trách nhiệm giải trình về kết quả AI đưa ra là yêu cầu trực tiếp của Bậc 6–8 ở năng lực 6.2.',
      en: 'Supervising AI workflows with guardrails and owning organizational accountability directly reflects Levels 6–8 of Competency 6.2.',
      zh: '建立人机协同监督护栏并对 AI 系统的决策与产出承担组织问责，直接对应能力 6.2 的第6–8级要求。',
    },
  },

  // ================= 6.3 =================
  {
    id: 'dc-6.3-core',
    competencyCode: '6.3',
    domainId: 'D6',
    slot: 'core',
    scenario: {
      vi: 'Bạn cần chọn một công cụ AI tóm tắt và dịch thuật tài liệu chuyên ngành kinh tế – pháp lý cho nhóm sử dụng lâu dài. Bạn đánh giá và lựa chọn công cụ AI như thế nào?',
      en: 'You need to evaluate and choose an AI tool for summarizing and translating economics and legal documents for long-term team use. How do you assess candidates?',
      zh: '您需要为团队评估选型一款长期用于经济与法律专业文献摘要和翻译的 AI 工具，您会如何开展评估？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Chọn ngay công cụ AI nào có giao diện bắt mắt hoặc đang được influencer quảng cáo rầm rộ nhất trên mạng xã hội.',
          en: 'Pick whichever AI tool has the flashiest interface or loudest influencer promotions on social media.',
          zh: '直接选择界面最炫酷或社交媒体网红推广最火的那款 AI 工具。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Thử đưa vài đoạn tài liệu chuyên ngành vào 2–3 công cụ AI khác nhau để so sánh độ chính xác thuật ngữ và mức độ trung thực với bản gốc.',
          en: 'Test 2–3 AI tools on sample domain documents to compare terminology accuracy and faithfulness to the source text.',
          zh: '拿几段专业文献在两三款 AI 工具上实测对比，检验术语准确度与对原文的忠实程度。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Chấm điểm trên bộ mẫu thử chuẩn (thuật ngữ khó, bảng số liệu, mệnh đề phủ định) đồng thời thẩm định chính sách bảo mật dữ liệu, thiên kiến và chi phí vận hành thực tế.',
          en: 'Benchmark tools on standardized edge-case texts (dense terms, tables, legal negations) while auditing data retention, bias and total cost.',
          zh: '使用包含复杂术语、数据表与否定条款的标准化样本集量化打分，并同步审计服务商数据留存政策、偏见与使用成本。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Phát triển khung đánh giá AI chuẩn hóa (rubric độ trung thực, kiểm định mù chéo, giám sát suy giảm chất lượng mô hình theo thời gian) và lập báo cáo khuyến nghị chiến lược cho tổ chức.',
          en: 'Develop a formal AI evaluation framework (blind rubric scoring, hallucination rate tracking, model-drift monitoring) and publish strategic recommendations.',
          zh: '制定规范化 AI 评估准则（双盲忠实度测评、幻觉率统计与模型版本漂移监控），并输出组织级技术审计与选型报告。',
        },
      },
    ],
    rationale: {
      vi: 'Năng lực 6.3 yêu cầu thẩm định cả chất lượng đầu ra của AI lẫn tính minh bạch, an toàn, đạo đức và độ tin cậy của hệ thống AI.',
      en: 'Competency 6.3 requires evaluating both AI output fidelity and system-level transparency, safety, bias and privacy.',
      zh: '能力 6.3 要求兼顾对 AI 输出内容准确性的核验以及对系统透明度、安全性、偏见与隐私合规的综合评估。',
    },
  },
  {
    id: 'dc-6.3-deep',
    competencyCode: '6.3',
    domainId: 'D6',
    slot: 'deep',
    scenario: {
      vi: 'Một công cụ AI phân tích thị trường đưa ra báo cáo dự báo rất thuyết phục kèm 5 nguồn tham khảo và các tỷ lệ phần trăm cụ thể. Quy trình kiểm chứng nào của bạn là chặt chẽ nhất?',
      en: 'An AI market-research tool outputs a persuasive forecast citing 5 named references and specific percentage figures. What is your most rigorous verification workflow?',
      zh: '某 AI 市场分析工具生成了一份极具说服力的预测报告，并列出了 5 条参考文献与具体百分比数值，哪种核验流程最严谨？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Tin tưởng sử dụng ngay vì câu trả lời có đầy đủ con số lẻ phần trăm và tên tài liệu tham khảo trông rất chuyên nghiệp.',
          en: 'Accept the figures immediately because precise percentages and formal-looking citations indicate reliability.',
          zh: '看到有精确到小数点的百分比和完整的文献标题格式，便认为专业可靠而直接采信。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Tra cứu từng tài liệu tham khảo trong danh sách để kiểm tra xem tài liệu đó có thật và có chứa đúng con số AI nêu hay không.',
          en: 'Look up each cited reference manually to confirm it actually exists and contains the exact figures quoted.',
          zh: '逐一检索核对列出的每篇参考文献，确认文献真实存在且确实包含 AI 所引用的具体数值。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Kiểm chứng nguồn gốc từng số liệu, kiểm tra xem AI có suy diễn quá mức hay bỏ sót góc nhìn phản biện (thiên kiến xác nhận) không và bổ sung nguồn độc lập.',
          en: 'Verify every primary figure, audit for over-extrapolation or confirmation bias in the AI’s synthesis, and triangulate with independent sources.',
          zh: '核验每项原始数据出处，审视 AI 归纳是否存在过度推演或确认偏见，并引入独立信源交叉印证。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Thực hiện kiểm định đối kháng (red-teaming prompt phản biện ngược lại giả định của AI), lập biên bản đánh giá độ tin cậy – minh bạch và cải tiến quy trình kiểm chứng AI cho nhóm.',
          en: 'Run adversarial red-team prompts challenging the AI’s assumptions, document reliability metrics and standardize team AI-verification protocols.',
          zh: '运用对抗性反问（红队测试）挑战 AI 预设前提，记录准确度与偏见评估指标，并优化团队 AI 输出质检规程。',
        },
      },
    ],
    rationale: {
      vi: 'Kiểm tra xác minh tính chính xác, phê phán thiên kiến kỹ thuật/đạo đức và thiết kế phương pháp đánh giá mới là chuẩn Bậc 5–8 của năng lực 6.3.',
      en: 'Fact-checking fabricated citations, auditing reasoning bias and designing adversarial verification define Levels 5–8 of Competency 6.3.',
      zh: '核查虚假引文、审视推理偏见并建立对抗性核验方法，全面体现了能力 6.3 第5–8级的要求。',
    },
  },
];

export const DIGITAL_COMPETENCE_QUESTIONS: CompetencyQuestion[] = [
  ...QUESTIONS_PART_1,
  ...QUESTIONS_PART_2,
];
