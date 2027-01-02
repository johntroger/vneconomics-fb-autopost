/**
 * Ngân hàng câu hỏi tự chẩn đoán thói quen Năng lực số (Phần 2: Miền IV, V, VI — 11 năng lực x 2 câu = 22 câu)
 * và hợp nhất đủ 48 câu hỏi cho toàn bộ 24 năng lực thành phần theo Thông tư 02/2025/TT-BGDĐT.
 * Nguyên tắc: KHÔNG CÓ ĐÚNG / SAI — khảo sát trung thực thói quen và mức độ tự chủ hiện tại của người học.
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
      vi: 'Khi nhận được một email có tiêu đề khẩn cấp như "Tài khoản của bạn sắp bị tạm khóa" kèm đường dẫn đăng nhập lạ và tệp đính kèm, phản xạ xử lý thường ngày của bạn như thế nào?',
      en: 'When receiving an urgent email claiming "Your account will soon be suspended" with an unfamiliar link and attachment, how do you typically react?',
      zh: '当收到标题紧急的邮件（如“您的账号即将被暂停”）且内含陌生链接与附件时，您日常通常会如何应对？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Tạm dừng chưa bấm vào ngay mà chụp màn hình hỏi bộ phận hỗ trợ hoặc người quen có kinh nghiệm để kiểm tra xem thông báo đó có thật không.',
          en: 'Pause before clicking and ask helpdesk staff or a tech-savvy acquaintance to check whether the notice is genuine.',
          zh: '先暂缓点击，截图询问客服人员或身边熟悉技术的亲友帮忙确认通知真伪。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Không mở tệp hay bấm đường dẫn trong email; tự mở trình duyệt truy cập đúng địa chỉ chính thức đã lưu để kiểm tra trạng thái tài khoản.',
          en: 'Ignore the email link/attachment and manually open your browser to the bookmarked official portal to verify account status.',
          zh: '不点击邮件内的链接或附件，自行打开浏览器输入收藏的官方网址核实账号状态。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Kiểm tra địa chỉ tên miền thực của người gửi, bấm báo cáo thư lừa đảo (phishing), rà soát bảo mật 2 lớp (2FA/Passkey) và nhắc đồng nghiệp/bạn học cảnh giác.',
          en: 'Inspect the actual sender domain, report the phishing email, confirm 2FA/Passkey protection on your account and warn peers.',
          zh: '核查发件人真实域名，提交钓鱼邮件举报，检查账号双因素认证/通行密钥状态并提醒同伴留意。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Tổng hợp dấu hiệu nhận diện chiến dịch giả mạo gửi bộ phận quản trị mạng chặn tên miền, đồng thời xây dựng hướng dẫn an toàn thiết bị – tài khoản cho đơn vị.',
          en: 'Document phishing indicators for IT domain blocking and maintain practical account and endpoint security guidelines for your team.',
          zh: '整理仿冒邮件特征联动管理员拦截域名，并为团队建立常态化的账号与终端防骗规范。',
        },
      },
    ],
    rationale: {
      vi: 'Năng lực 4.1 ghi nhận mức độ tự chủ bảo vệ thiết bị và tài khoản: từ thận trọng hỏi người hướng dẫn (Bậc 1–2), tự kiểm chứng qua kênh gốc (Bậc 3–4) đến gia cố kỹ thuật và hỗ trợ tập thể (Bậc 5–8).',
      en: 'Competency 4.1 reflects endpoint and account hygiene: from seeking verification help (Levels 1-2) and independent portal checks (Levels 3-4) to MFA hardening and team defense (Levels 5-8).',
      zh: '子能力 4.1 衡量终端与账号防护水平：从谨慎求助核实（第1–2级）、独立官方渠道查验（第3–4级）到多因素加固与团队联防（第5–8级）。',
    },
  },
  {
    id: 'dc-4.1-deep',
    competencyCode: '4.1',
    domainId: 'D4',
    slot: 'deep',
    scenario: {
      vi: 'Khi cần xử lý tài liệu công việc hoặc học tập trên máy tính cá nhân tại quán cà phê, thư viện hoặc sân bay, thói quen kết nối và bảo vệ thiết bị hiện tại của bạn gần nhất với mô tả nào?',
      en: 'When working on study or work files on your laptop at a cafe, library or airport, which description best matches your current connection and device-safety habits?',
      zh: '当需要在咖啡馆、图书馆或机场使用个人电脑处理学习或工作资料时，您目前的网络连接与设备防护习惯最接近哪一项？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Kết nối vào mạng Wi-Fi có đặt mật khẩu của địa điểm đó với cài đặt mặc định của máy và hạn chế mở các tài khoản quá quan trọng khi ở ngoài.',
          en: 'Connect to the venue’s password-protected Wi-Fi using default laptop settings and avoid opening critical accounts until back home.',
          zh: '连接场所提供的带密码 Wi-Fi 并保持电脑默认设置，在外期间尽量少登录核心重要账号。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Ưu tiên tự phát sóng 4G/5G cá nhân từ điện thoại, kiểm tra biểu tượng kết nối mã hóa HTTPS và luôn khóa màn hình mỗi khi rời chỗ ngồi.',
          en: 'Use your own password-protected 4G/5G phone hotspot, verify HTTPS connections and lock your screen whenever stepping away.',
          zh: '优先开启自己手机的强密码 4G/5G 个人热点，确认访问加密 HTTPS 网站，并在短暂离开座位时锁屏。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Kết hợp mạng cá nhân hoặc VPN tin cậy, bật mã hóa toàn bộ ổ đĩa (BitLocker/FileVault), tự động cập nhật bản vá bảo mật và chú ý góc nhìn màn hình nơi đông người.',
          en: 'Combine personal hotspot or trusted VPN with full-disk encryption (BitLocker/FileVault), automatic security patches and visual screen privacy.',
          zh: '结合个人热点或可信 VPN，启用全盘加密（BitLocker/FileVault）与自动安全更新，并在公共场所注意防窥屏。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Vận hành trọn bộ tiêu chuẩn làm việc di động an toàn (khóa xác thực phần cứng/Passkey, phương án thu hồi phiên và xóa dữ liệu từ xa khi thất lạc) và phổ biến cho nhóm.',
          en: 'Maintain complete mobile security practices (hardware passkeys, remote session revocation and lost-device wipe readiness) and standardize guidelines for peers.',
          zh: '落实完整的移动安全方案（硬件通行密钥、远程会话吊销与设备遗失远程保护预案），并向团队推广安全准则。',
        },
      },
    ],
    rationale: {
      vi: 'Thói quen bảo vệ thiết bị khi làm việc lưu động phản ánh sự kết hợp giữa an toàn mạng truyền dẫn, mã hóa lưu trữ vật lý và kiểm soát phiên truy cập (4.1).',
      en: 'Mobile working habits reveal how thoroughly you combine transport security, physical disk encryption and session recovery controls (4.1).',
      zh: '移动办公时的防护习惯综合反映了网络传输安全、全盘存储加密与会话应急管控（4.1）的熟练程度。',
    },
  },

  // ================= 4.2 =================
  {
    id: 'dc-4.2-core',
    competencyCode: '4.2',
    domainId: 'D4',
    slot: 'core',
    scenario: {
      vi: 'Khi cài đặt một ứng dụng tiện ích miễn phí mới trên điện thoại hoặc máy tính và thấy cửa sổ yêu cầu cấp nhiều quyền truy cập (Danh bạ, Vị trí, Thư viện ảnh) kèm điều khoản quyền riêng tư, bạn thường làm gì?',
      en: 'When installing a new free utility app that requests broad permissions (Contacts, Location, Full Photos) alongside privacy terms, what do you usually do?',
      zh: '当新安装一款免费工具应用，弹出请求多项权限（通讯录、定位、全部相册）及隐私条款提示时，您通常会怎么做？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Chỉ cài các ứng dụng phổ biến nhiều người dùng, thường bấm chấp nhận các quyền mặc định theo gợi ý màn hình để sớm vào sử dụng.',
          en: 'Stick mostly to popular apps and typically accept the prompted default permissions so you can start using the app quickly.',
          zh: '主要下载大家常用的热门应用，安装时通常按界面默认提示点击允许以便尽快开始使用。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Từ chối các quyền không liên quan đến chức năng chính (như Danh bạ, Vị trí nền) và chỉ cấp quyền truy cập đúng những tệp/ảnh đang cần xử lý.',
          en: 'Decline permissions unrelated to the core feature (like Contacts or background Location) and grant access only to specific selected files.',
          zh: '拒绝与核心功能无关的权限（如通讯录、后台定位），仅授权访问当前需要处理的那几张照片或文件。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Đọc các mục chính trong Chính sách quyền riêng tư về thu thập – chia sẻ dữ liệu bên thứ ba, chủ động thay thế ứng dụng đòi quyền quá mức bằng công cụ an toàn hơn.',
          en: 'Check key Privacy Policy clauses on third-party data sharing and replace over-collecting apps with privacy-respecting or local tools.',
          zh: '查看隐私政策中关于数据收集与第三方共享的核心条款，主动卸载过度索权应用并改用更尊重隐私的替代工具。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Định kỳ rà soát toàn bộ quyền ứng dụng và trình theo dõi trên thiết bị, đồng thời lập danh mục tiêu chí thẩm định quyền riêng tư phần mềm trước khi giới thiệu cho nhóm.',
          en: 'Audit app permissions and trackers systematically across devices and maintain a software privacy-vetting checklist before recommending tools to peers.',
          zh: '定期全面清查设备权限与追踪器，并建立软件隐私安全准入核查清单，评估合格后再推荐给团队使用。',
        },
      },
    ],
    rationale: {
      vi: 'Năng lực 4.2 theo Thông tư 02/2025 nhấn mạnh thói quen tối thiểu hóa quyền truy cập dữ liệu cá nhân và khả năng đọc hiểu Chính sách quyền riêng tư của dịch vụ số.',
      en: 'Competency 4.2 highlights practicing data-permission minimization and interpreting how digital services collect data through Privacy Policies.',
      zh: '02/2025 通告子能力 4.2 重点考察权限最小化习惯，以及阅读理解数字服务隐私政策条款的能力。',
    },
  },
  {
    id: 'dc-4.2-deep',
    competencyCode: '4.2',
    domainId: 'D4',
    slot: 'deep',
    scenario: {
      vi: 'Khi cần gửi hoặc đăng tải một bảng tổng hợp kết quả học tập, danh sách đăng ký sự kiện hoặc dữ liệu khảo sát có chứa thông tin người tham gia, bạn thường xử lý dữ liệu cá nhân như thế nào?',
      en: 'When sharing or posting an event roster, class summary or survey dataset containing participant details, how do you typically handle personal data?',
      zh: '当需要发送或发布包含参与者信息的活动名单、成绩汇总或调研数据表时，您通常如何处理其中的个人信息？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Chỉ chia sẻ bảng dữ liệu trong phạm vi nhóm nội bộ liên quan và hỏi lại người phụ trách đơn vị nếu cần đăng lên kênh chung.',
          en: 'Share the sheet only within the immediate internal group and check with a supervisor before posting anything to a wider channel.',
          zh: '仅在直接相关的内部小群内发送，若需发到公开渠道则先向负责人确认能否发布。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Chủ động xóa hoặc che bớt các cột thông tin nhạy cảm (như số căn cước, số điện thoại, địa chỉ riêng) trước khi xuất tệp chia sẻ.',
          en: 'Remove or mask sensitive columns (such as ID numbers, phone numbers and home addresses) before exporting and sharing the table.',
          zh: '在导出分享前，主动删去或遮蔽身份证号、手机号码、家庭住址等敏感信息列。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Thay thông tin định danh bằng mã số tra cứu riêng hoặc bảng thống kê gộp, kiểm tra xóa sạch các trang tính ẩn (hidden sheets/metadata) và đảm bảo có sự đồng ý hợp lệ.',
          en: 'Replace names with pseudonymous codes or aggregate summaries, scrub hidden sheets and file metadata, and confirm participant consent.',
          zh: '采用编号假名化或汇总统计替代实名展示，彻底清理隐藏工作表与文件属性元数据，并确认符合知情同意原则。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Áp dụng quy trình ẩn danh hóa chống suy đoán ngược danh tính, đối chiếu quy định pháp luật bảo vệ dữ liệu cá nhân và chuẩn hóa mẫu công bố dữ liệu an toàn cho đơn vị.',
          en: 'Apply de-identification safeguards against re-identification, align with personal-data protection rules and standardize safe release templates for your organization.',
          zh: '落实防重识别匿名化处理，对照个人数据保护法规开展合规核查，并制定组织级安全数据发布规范。',
        },
      },
    ],
    rationale: {
      vi: 'Bảo vệ dữ liệu cá nhân của cả bản thân và người khác (từ che trường nhạy cảm, xóa dữ liệu ẩn đến ẩn danh hóa chuẩn quy định) là thước đo then chốt của năng lực 4.2.',
      en: 'Protecting others’ personal data—from redacting columns and hidden metadata to formal de-identification—is central to Competency 4.2.',
      zh: '保护他人个人信息（从剔除敏感列、清除隐藏数据到规范匿名化合规管理）是子能力 4.2 的关键衡量维度。',
    },
  },

  // ================= 4.3 =================
  {
    id: 'dc-4.3-core',
    competencyCode: '4.3',
    domainId: 'D4',
    slot: 'core',
    scenario: {
      vi: 'Trong giai đoạn phải làm việc, học tập cường độ cao trên màn hình kèm nhiều thông báo tin nhắn liên tục mỗi ngày, hiện bạn quản lý sức khỏe và sự tập trung số của mình ra sao?',
      en: 'During periods of heavy daily screen time and frequent message notifications, how do you currently manage your health and digital focus?',
      zh: '在每天需要长时间面对屏幕学习工作且消息推送频繁的阶段，您目前是如何管理身心健康与数字专注度的？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Nghỉ giải lao ngắn tự phát khi cảm thấy mỏi mắt hoặc mệt, nhưng vẫn để mặc định các thông báo ứng dụng và chưa đặt khung giờ ngắt màn hình cố định.',
          en: 'Take occasional breaks whenever your eyes feel tired, while keeping default app notifications on without a set screen-off schedule.',
          zh: '感到眼睛酸累时随手休息片刻，但仍保持应用默认推送提醒，尚未设定固定的停用屏幕时段。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Bật chế độ dịu mắt/lọc ánh sáng xanh vào buổi tối, điều chỉnh độ sáng vừa phải và chuyển điện thoại sang im lặng khi đi ngủ.',
          en: 'Enable warm night-light display settings in the evening, adjust screen brightness and silence your phone during sleep hours.',
          zh: '晚间开启护眼暖色温模式、调节合适屏幕亮度，并在睡眠时段将手机设为静音或免打扰。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Chủ động bật chế độ Tập trung (Focus) gom thông báo theo khung giờ, nghỉ mắt định kỳ (như quy tắc 20-20-20), chỉnh tư thế ngồi chuẩn và hạn chế màn hình trước khi ngủ.',
          en: 'Schedule Focus modes to batch non-urgent notifications, take regular 20-20-20 eye breaks, maintain ergonomic posture and keep a screen-free wind-down routine.',
          zh: '主动配置专注模式分批处理通知，践行定时远眺休息与正确人体工学坐姿，并保持睡前远离屏幕的习惯。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Duy trì nhịp làm việc số bền vững cho bản thân và cùng nhóm xây dựng quy ước giao tiếp lành mạnh (tôn trọng giờ nghỉ, họp tinh gọn, làm việc bất đồng bộ giảm quá tải).',
          en: 'Sustain balanced personal digital habits while fostering healthy team norms (respecting off-hours, concise meetings and async workflows to prevent burnout).',
          zh: '保持可持续的个人数字健康节律，并在团队中推动健康协作约定（尊重休息时间、精简会议、异步沟通防倦怠）。',
        },
      },
    ],
    rationale: {
      vi: 'Năng lực 4.3 (An sinh số) phản ánh quá trình chuyển từ phản ứng thụ động khi mệt mỏi sang chủ động thiết kế môi trường công nghệ cân bằng thể chất – tinh thần.',
      en: 'Competency 4.3 (Digital Wellbeing) tracks growth from reactive breaks to intentionally structuring technology habits for physical and mental health.',
      zh: '子能力 4.3（数字健康与福祉）反映从疲惫后被动休息转向主动构建有益身心平衡的数字使用习惯。',
    },
  },
  {
    id: 'dc-4.3-deep',
    competencyCode: '4.3',
    domainId: 'D4',
    slot: 'deep',
    scenario: {
      vi: 'Nếu chứng kiến một bạn học hoặc đồng nghiệp bị công kích ác ý, tung tin đồn sai sự thật trên không gian mạng (bắt nạt trực tuyến), bạn thường hỗ trợ và ứng phó ở mức độ nào?',
      en: 'If you see a classmate or colleague targeted by malicious online attacks or false rumors (cyberbullying), how do you typically respond and help?',
      zh: '如果看到同学或同事在网络上遭受恶意攻击或虚假谣言中伤（网络欺凌），您通常会采取哪种程度的应对与支持？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Tuyệt đối không hùa theo hay chia sẻ lại nội dung tiêu cực đó, đồng thời nhắn hỏi thăm bạn mình hoặc báo cho người có trách nhiệm biết.',
          en: 'Refuse to engage with or repost the negative content, check in kindly with the person affected or let a responsible supervisor know.',
          zh: '绝不跟风转发或评论负面内容，私下问候当事同伴或向班主任/负责人反映情况。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Động viên riêng người bị ảnh hưởng, hướng dẫn họ dùng tính năng chặn/giới hạn bình luận và bấm Báo cáo vi phạm (Report) các bài đăng độc hại.',
          en: 'Support the person privately, help them block or restrict abusive accounts and use platform reporting tools to flag violating posts.',
          zh: '私信安慰支持当事人，协助其开启屏蔽或评论限制功能，并使用平台举报通道投诉违规内容。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Hướng dẫn lưu giữ đầy đủ bằng chứng (ảnh chụp kèm URL, thời gian) trước khi chặn, đồng thời kết nối với bộ phận tư vấn tâm lý/nhà trường/quản lý để bảo vệ kịp thời.',
          en: 'Help preserve complete timestamped URL evidence before blocking harassers, and connect with counselors or institutional support for timely intervention.',
          zh: '协助先完整截图保存带链接与时间的证据再屏蔽账号，并联动心理咨询或学校/单位管理方及时介入保护。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Phối hợp xử lý theo quy trình bảo vệ người học/nhân sự, đồng thời tham gia xây dựng quy tắc an toàn tâm lý số và kênh tiếp nhận hỗ trợ bảo mật cho tập thể.',
          en: 'Coordinate formal resolution while helping establish confidential support pathways and anti-cyberbullying awareness guidelines for your community.',
          zh: '按规范协同处置保护当事人，并参与建立团队或校园保密求助渠道与反网络欺凌正向宣传机制。',
        },
      },
    ],
    rationale: {
      vi: 'Kỹ năng bảo vệ bản thân và người xung quanh trước bắt nạt trên mạng (lưu chứng cứ, báo cáo nền tảng, kết nối hỗ trợ chuyên môn) là yêu cầu cốt lõi của năng lực 4.3.',
      en: 'Protecting yourself and peers from cyberbullying through evidence preservation, reporting and support escalation is core to Competency 4.3.',
      zh: '通过保留证据、平台举报与联动专业支持保护自身和同伴免受网络欺凌，是子能力 4.3 的重要组成部分。',
    },
  },

  // ================= 4.4 =================
  {
    id: 'dc-4.4-core',
    competencyCode: '4.4',
    domainId: 'D4',
    slot: 'core',
    scenario: {
      vi: 'Khi điện thoại, máy tính đang dùng bắt đầu chậm dần và ở nhà cũng có một số pin sạc, thiết bị điện tử cũ không còn sử dụng, thói quen xử lý hiện tại của bạn như thế nào?',
      en: 'When your laptop or phone starts slowing down and you have unused old chargers, batteries or gadgets at home, how do you typically handle them?',
      zh: '当在用的电脑或手机逐渐变慢，且家里积攒了一些不再使用的旧电池与闲置电子设备时，您目前的习惯做法是什么？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Tạm cất các thiết bị, pin sạc cũ riêng một góc ở nhà vì biết không nên bỏ chung vào rác sinh hoạt, nhưng chưa tìm hiểu cách bảo dưỡng máy hay điểm thu hồi.',
          en: 'Keep old batteries and unused gadgets stored aside at home knowing they should not go in regular trash, though without a set maintenance or recycling plan yet.',
          zh: '知道旧电池与废旧电子产品不宜混入日常垃圾而先存放在家中角落，但尚未系统维护旧机或联系专门回收点。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Dọn dẹp hệ thống, thay pin hoặc nâng cấp linh kiện cơ bản để kéo dài thời gian dùng máy, và gom pin/rác điện tử đem tới điểm thu hồi chuyên dụng.',
          en: 'Clean up software or replace batteries/storage to extend device lifespan, and drop off old batteries and e-waste at designated collection points.',
          zh: '通过清理系统、更换电池或升级配件延长设备使用寿命，并将废旧电池与电子废弃物送交正规回收点。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Tối ưu chế độ tiết kiệm điện năng, xóa dữ liệu an toàn để chuyển nhượng/tặng lại thiết bị còn dùng được và ưu tiên dòng máy dễ sửa chữa, tiết kiệm năng lượng khi mua mới.',
          en: 'Configure power-efficiency profiles, securely wipe working old devices for reuse/donation and prioritize repairable, energy-certified hardware when upgrading.',
          zh: '优化设备节能电源策略，将可用旧机安全抹除数据后流转复用，并在添置新机时优先选购高能效易维修产品。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Thúc đẩy thực hành công nghệ xanh cho nhóm/đơn vị (tối ưu vòng đời thiết bị, thu gom rác thải điện tử định kỳ và lựa chọn hạ tầng số tiết kiệm tài nguyên).',
          en: 'Champion Green IT practices in your group or organization—covering hardware lifecycle extension, organized e-waste collection drives and sustainable procurement.',
          zh: '在团队或单位推动绿色数字化实践（延长硬件生命周期、组织电子废弃物规范回收并落实绿色采购标准）。',
        },
      },
    ],
    rationale: {
      vi: 'Năng lực 4.4 đánh giá sự chuyển hóa từ nhận thức cơ bản về rác thải điện tử sang hành động kéo dài vòng đời thiết bị và tiêu dùng công nghệ bền vững.',
      en: 'Competency 4.4 measures progression from basic e-waste awareness to lifecycle extension, energy efficiency and circular digital habits.',
      zh: '子能力 4.4 考察从基础环保认知向硬件寿命延长、节能设置与循环利用行动转化的程度。',
    },
  },
  {
    id: 'dc-4.4-deep',
    competencyCode: '4.4',
    domainId: 'D4',
    slot: 'deep',
    scenario: {
      vi: 'Trong việc lưu trữ tệp dung lượng lớn trên đám mây (video, ảnh, bản sao lưu) và sử dụng các công cụ AI hằng ngày, hiện bạn quản lý tài nguyên lưu trữ – tính toán như thế nào?',
      en: 'In your day-to-day cloud storage of large files (videos, photos, backups) and usage of AI tools, how do you currently manage storage and compute resources?',
      zh: '在日常云端存储大体积文件（视频、图片、备份）及使用 AI 工具时，您目前如何管理存储与计算资源消耗？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Sử dụng tính năng tự động sao lưu đám mây và gọi công cụ AI theo cài đặt mặc định thuận tiện nhất, ít khi dọn dẹp các tệp cũ.',
          en: 'Use automatic cloud sync and AI tools with convenient default settings, rarely cleaning out older duplicate files.',
          zh: '按最顺手的默认设置开启云端同步与使用 AI 工具，平时较少专门清理旧文件副本。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Định kỳ xóa các bản nháp video/tệp trùng lặp không còn cần thiết trên đám mây và viết câu lệnh rõ ý ngay từ đầu để giảm số lần hỏi lại AI.',
          en: 'Periodically delete redundant large drafts or duplicate cloud files and write clear prompts upfront to avoid unnecessary repeated AI queries.',
          zh: '定期清理云端不再需要的重复大文件与草稿，并在使用 AI 时尽量一次写清需求以减少无效重复生成。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Nén tối ưu định dạng phương tiện trước khi tải lên, thiết lập lịch tự động dọn tệp tạm và ưu tiên công cụ/mô hình gọn nhẹ cho tác vụ đơn giản thay vì luôn gọi mô hình lớn.',
          en: 'Compress media assets efficiently, set lifecycle rules for temporary files and use lightweight scripts or compact models for simple tasks instead of heavy AI.',
          zh: '上传前合理压缩媒体体积、设置临时文件自动清理规则，并对简单任务优先采用轻量工具或小模型而非盲目调用重型模型。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Đưa tiêu chí hiệu suất tài nguyên – năng lượng vào thiết kế quy trình số của nhóm (tái sử dụng kết quả qua bộ nhớ đệm/caching, lưu trữ phân tầng và hướng dẫn thực hành số xanh).',
          en: 'Integrate compute and storage efficiency into team workflows (result caching, tiered archival storage and Green Digital guidelines).',
          zh: '将算力与存储能效纳入团队数字化流程设计（结果缓存复用、冷热分层归档与低碳数字工作指引）。',
        },
      },
    ],
    rationale: {
      vi: 'Nhận thức và tối ưu dấu chân năng lượng của trung tâm dữ liệu đám mây, truyền tải đa phương tiện và suy luận AI là khía cạnh hiện đại của năng lực Bảo vệ môi trường (4.4).',
      en: 'Optimizing cloud storage bloat, media weight and AI compute efficiency reflects modern environmental awareness in digital usage (4.4).',
      zh: '关注并优化云端冗余存储与 AI 算力能耗足迹，体现了数字时代环境保护能力（4.4）的进阶认知。',
    },
  },

  // ================= 5.1 =================
  {
    id: 'dc-5.1-core',
    competencyCode: '5.1',
    domainId: 'D5',
    slot: 'core',
    scenario: {
      vi: 'Nếu còn 15 phút nữa tới giờ thuyết trình trực tuyến mà phần mềm họp không nhận micro dù tai nghe vẫn cắm bình thường, bạn thường xử lý sự cố theo cách nào?',
      en: 'If your online meeting app fails to detect your microphone 15 minutes before a presentation even though the headset is plugged in, how do you usually troubleshoot?',
      zh: '如果距离线上汇报还有 15 分钟，会议软件突然识别不到已插好的耳机麦克风，您通常会如何排查处理？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Thử rút tai nghe cắm lại, thoát ra vào lại phòng họp hoặc khởi động lại máy tính, đồng thời nhắn nhờ người hỗ trợ kỹ thuật hướng dẫn thêm.',
          en: 'Unplug and reconnect the headset, rejoin the meeting or restart the computer while messaging technical support or a teammate for guidance.',
          zh: '尝试重新插拔耳机、退出重进会议室或重启电脑，同时发消息请技术支持或同伴帮忙指导。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Mở phần cài đặt âm thanh của ứng dụng họp và quyền cấp micro trên hệ điều hành/trình duyệt để chọn lại đúng thiết bị đầu vào.',
          en: 'Check the audio input selector inside the meeting app along with OS/browser microphone permissions to select the right input device.',
          zh: '打开会议软件音频设置及系统/浏览器的麦克风权限面板，核对并切换正确的音频输入设备。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Khoanh vùng nhanh theo từng lớp (quyền hệ thống -> cổng/driver -> đổi sang bản web), đồng thời đăng nhập dự phòng trên điện thoại để đảm bảo trình bày đúng giờ.',
          en: 'Isolate systematically (OS permissions -> port/driver -> browser version) while joining simultaneously on your phone for backup audio so you start on time.',
          zh: '按层级快速定位（系统权限 -> 驱动接口 -> 网页版替代），同时在手机端并行接入语音备份确保准时开讲。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Xử lý dứt điểm nguyên nhân xung đột thiết bị âm thanh trên máy, đồng thời thiết lập danh mục kiểm tra kỹ thuật trước giờ lên sóng và kịch bản dự phòng cho cả nhóm tổ chức.',
          en: 'Resolve underlying audio-driver conflicts and maintain a pre-session technical checklist and failover playbook for your organizing team.',
          zh: '彻底排查解决底层音频驱动冲突，并为团队制定线上会议会前技术点检表与双机容灾应急预案。',
        },
      },
    ],
    rationale: {
      vi: 'Năng lực 5.1 phân biệt thao tác thử lại cơ bản (Bậc 1–2), tự kiểm tra cấu hình phần mềm/quyền hệ thống (Bậc 3–4) với tư duy chẩn đoán phân lớp và phương án dự phòng (Bậc 5–8).',
      en: 'Competency 5.1 distinguishes basic reconnect retries (Levels 1-2) and permission checks (Levels 3-4) from layered isolation and resilient backups (Levels 5-8).',
      zh: '子能力 5.1 区分了基础重启重连（第1–2级）、权限与设置自查（第3–4级）以及分层诊断与容灾备份执行（第5–8级）。',
    },
  },
  {
    id: 'dc-5.1-deep',
    competencyCode: '5.1',
    domainId: 'D5',
    slot: 'deep',
    scenario: {
      vi: 'Khi một trang web học tập hoặc ứng dụng làm việc đột nhiên hiển thị trắng trang hay lỗi tải dữ liệu trên máy bạn trong khi đồng nghiệp cùng mạng vẫn mở bình thường, bạn thường làm gì?',
      en: 'When a study or work web app suddenly loads a blank page or error on your machine while teammates on the same network access it fine, what do you usually do?',
      zh: '当某个常用学习或办公网页在您电脑上突然显示异常或白屏，而同网络的同伴却能正常打开时，您通常会怎么做？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Bấm tải lại trang vài lần, khởi động lại trình duyệt rồi chụp màn hình gửi hỏi đồng nghiệp hoặc bộ phận hỗ trợ kỹ thuật.',
          en: 'Refresh the page a few times, restart the browser and send a screenshot to a colleague or IT support for help.',
          zh: '尝试刷新几次页面、重启浏览器，随后截图发给同事或技术支持人员请求协助。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Thử mở đường dẫn đó trong cửa sổ Ẩn danh (Incognito) hoặc một trình duyệt khác để kiểm tra xem lỗi có phải do bộ nhớ đệm (cache) hay tiện ích mở rộng (extension) không.',
          en: 'Open the URL in an Incognito window or a second browser to isolate whether cached data, cookies or browser extensions are causing the issue.',
          zh: '在无痕窗口或另一款浏览器中测试打开，判断问题是否由本地缓存、Cookie 或浏览器扩展插件引起。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Kiểm tra bảng công cụ nhà phát triển (DevTools Console/Network) xem mã lỗi cụ thể, chỉ xóa dữ liệu lưu trữ của riêng trang đó hoặc tắt extension xung đột và ghi rõ mã lỗi nếu cần báo kỹ thuật.',
          en: 'Check browser DevTools (Console/Network) for exact error codes, clear site-specific storage or conflicting extensions and attach clean error logs if escalating.',
          zh: '打开浏览器开发者工具（Console/Network）查看具体报错信息，定向清理该站点缓存或冲突插件，必要时附准确日志报修。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Phân tích tận gốc nguyên nhân kỹ thuật (như lỗi phiên Service Worker, DNS cục bộ hay chính sách bảo mật trình duyệt), đề xuất hướng khắc phục cho đội vận hành và viết hướng dẫn xử lý nhanh cho nhóm.',
          en: 'Trace the root technical cause (e.g., stale Service Worker, local DNS or security policy block), share actionable diagnostics with developers and document team fix guides.',
          zh: '深入定位技术根因（如 Service Worker 缓存过期、本地 DNS 或安全策略拦截），向运维开发反馈修复建议并整理常见故障排查手册。',
        },
      },
    ],
    rationale: {
      vi: 'Thói quen khoanh vùng lỗi bằng môi trường sạch (Incognito) và đọc nhật ký chẩn đoán (DevTools) cho thấy năng lực giải quyết sự cố kỹ thuật độc lập và bài bản (5.1).',
      en: 'Isolating client-side issues via clean profiles and diagnostic logs demonstrates structured technical problem-solving mastery (5.1).',
      zh: '运用无痕环境隔离测试与开发者日志精准定位客户端故障，体现了扎实的结构化技术排障能力（5.1）。',
    },
  },

  // ================= 5.2 =================
  {
    id: 'dc-5.2-core',
    competencyCode: '5.2',
    domainId: 'D5',
    slot: 'core',
    scenario: {
      vi: 'Khi câu lạc bộ hoặc nhóm dự án khoảng 20–25 người cần chọn một công cụ trực tuyến để quản lý tiến độ và tài liệu chung, bạn thường tiếp cận việc chọn công cụ như thế nào?',
      en: 'When a 20-25 person club or project team needs an online tool to coordinate tasks and shared documents, how do you typically approach choosing one?',
      zh: '当一个 20–25 人的社团或项目组需要选用一款在线工具来统筹任务进度与共享文档时，您通常如何进行选型？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Đề xuất dùng ngay ứng dụng quen thuộc mà bản thân hoặc nhiều thành viên đã cài sẵn trên máy để mọi người bắt đầu nhanh không phải học mới.',
          en: 'Use a familiar app that you or most members already have installed so everyone can start right away without learning new software.',
          zh: '直接提议使用自己或多数成员手机电脑上已经装好的熟悉软件，方便大家马上开始无需重新学习。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Gạch đầu dòng các nhu cầu chính của nhóm, đăng ký dùng thử 2–3 nền tảng phổ biến để so sánh độ dễ dùng và giới hạn gói miễn phí/chi phí trước khi chốt.',
          en: 'List the team’s main needs, test 2-3 mainstream platforms and compare ease of use alongside free-tier limits or cost before deciding.',
          zh: '先列出团队核心需求，试用两三款主流工具对比易用性与免费额度/预算成本后再做决定。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Đánh giá theo bộ tiêu chí toàn diện (độ dễ làm quen, khả năng xuất dữ liệu mở không bị khóa nền tảng, phân quyền, bản di động), sau đó thiết lập sẵn không gian mẫu gọn gàng cho nhóm.',
          en: 'Evaluate usability, open data export (avoiding vendor lock-in), access roles and mobile support, then configure clean starter templates for the group.',
          zh: '综合评估上手门槛、数据开放导出能力（防平台锁定）、权限分级与移动端体验，并为团队配置好清晰的初始工作区模板。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Thiết kế hệ sinh thái công cụ liên thông, chạy thử nghiệm nhỏ đo mức độ phù hợp thực tế, tối ưu khả năng tiếp cận cho mọi thành viên và lập quy trình chuyển đổi dữ liệu an toàn.',
          en: 'Design an interoperable toolset validated via a small pilot, customize inclusive accessibility settings and establish a clean onboarding and migration roadmap.',
          zh: '规划互通联动的工具组合，通过小范围试点验证实效、完善无障碍适配，并制定平滑的迁移与上手规范。',
        },
      },
    ],
    rationale: {
      vi: 'Năng lực 5.2 phản ánh tư duy phân tích nhu cầu trước khi chọn công nghệ, cân nhắc tính tương thích/khả năng chuyển đổi dữ liệu và tùy chỉnh môi trường số phù hợp.',
      en: 'Competency 5.2 reflects assessing needs systematically, weighing data portability and customizing tools to fit real team workflows.',
      zh: '子能力 5.2 体现从实际需求出发系统对比选型、关注数据可迁移性并按需定制数字工作环境的能力。',
    },
  },
  {
    id: 'dc-5.2-deep',
    competencyCode: '5.2',
    domainId: 'D5',
    slot: 'deep',
    scenario: {
      vi: 'Trong nhóm làm việc có thành viên thị lực kém cần chữ hiển thị lớn và thành viên dùng máy tính cấu hình cũ ở nơi mạng yếu, bạn thường điều chỉnh công cụ làm việc chung ra sao?',
      en: 'If your team includes a member with low vision needing larger text and another on an older laptop with slow internet, how do you typically adapt shared tools?',
      zh: '当团队中既有需要大字号显示的低视力成员，又有使用老旧电脑和弱网环境的成员时，您通常会如何调整协作工具方案？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Vẫn sử dụng công cụ mặc định của nhóm và nhờ các bạn khác nhắn tóm tắt lại nội dung chính khi hai thành viên đó gặp khó khăn lúc mở tệp.',
          en: 'Keep the group’s default workspace and have teammates send short text summaries whenever those two members have trouble opening heavy files.',
          zh: '维持团队默认的协作软件，当这两位成员打开大文件遇到困难时，请同伴发消息帮忙转述主要内容。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Chủ động xuất thêm bản tài liệu định dạng nhẹ, cỡ chữ rõ ràng dễ đọc để gửi kèm cho mọi thành viên đều theo dõi kịp tiến độ.',
          en: 'Proactively export lightweight, clearly readable document versions alongside standard files so every member can review materials smoothly.',
          zh: '主动额外导出一份体积轻量、字号清晰易读的文档版本同步给大家，确保每位成员都能顺畅阅读。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Ưu tiên chọn nền tảng web nhẹ tương thích phóng đại chữ/trình đọc màn hình, bật chế độ tiết kiệm băng thông và chuẩn hóa độ tương phản màu, tiêu đề rõ ràng ngay từ đầu.',
          en: 'Choose lightweight web tools compatible with zoom/screen readers, enable low-bandwidth offline sync and apply high-contrast headings from the start.',
          zh: '从一开始就选用轻量且支持缩放与读屏的平台，开启弱网离线同步模式，并统一采用高对比度配色与规范标题结构。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Tích hợp tiêu chuẩn tiếp cận số phổ quát (WCAG / Universal Design) vào quy chuẩn chọn công cụ và biên soạn tài liệu chung để mọi thành viên cộng tác bình đẳng, không rào cản.',
          en: 'Embed Universal Design and WCAG accessibility standards into your group’s tool-selection and authoring norms for barrier-free collaboration.',
          zh: '将通用无障碍设计标准（WCAG）融入团队工具选型与文档制作规范，构建全员无障碍平等协同的数字环境。',
        },
      },
    ],
    rationale: {
      vi: 'Tùy chỉnh môi trường số đáp ứng nhu cầu đa dạng và khả năng tiếp cận (accessibility) là yêu cầu nhân văn và kỹ thuật được nêu trực tiếp trong năng lực 5.2 của Thông tư 02/2025.',
      en: 'Customizing digital environments for diverse personal needs and accessibility is explicitly emphasized in Competency 5.2 of Circular 02/2025.',
      zh: '根据个体差异与无障碍可达性需求定制调整数字环境，是 02/2025 通告子能力 5.2 明确强调的重要指标。',
    },
  },

  // ================= 5.3 =================
  {
    id: 'dc-5.3-core',
    competencyCode: '5.3',
    domainId: 'D5',
    slot: 'core',
    scenario: {
      vi: 'Giả sử quy trình đăng ký sự kiện, thu thập phiếu phản hồi và làm giấy chứng nhận của đơn vị đang tốn nhiều ngày nhập liệu thủ công dễ nhầm tên, bạn thường ứng dụng công nghệ số để cải tiến ở mức nào?',
      en: 'Suppose event registration, feedback collection and certificate preparation take days of manual typing prone to typos. How would you typically apply digital tools to improve this?',
      zh: '假设某项活动的报名统计、问卷收集与证书制作目前全靠人工录入耗时数天且易拼错姓名，您通常会如何运用数字工具改进？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Sử dụng bảng tính và mẫu văn bản quen thuộc để quản lý danh sách, phân công rà soát kỹ từng tên trước khi xuất bản in hoặc PDF.',
          en: 'Manage the list in a familiar spreadsheet and word template, carefully double-checking names manually before saving each certificate.',
          zh: '使用熟悉的电子表格与文档模板整理名单，安排专人仔细核对姓名后再逐份导出或打印证书。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Tạo biểu mẫu trực tuyến (Form) để người tham dự tự điền chuẩn thông tin ngay từ đầu, sau đó dùng tính năng trộn thư (Mail Merge) tạo chứng nhận hàng loạt.',
          en: 'Use an online registration form so attendees enter accurate details directly, then use Mail Merge to batch-generate certificates.',
          zh: '创建在线表单让参与者自行规范填写信息，随后利用邮件合并（Mail Merge）功能批量生成证书。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Kết nối sáng tạo thành luồng khép kín: Form đăng ký -> điểm danh mã QR tại sự kiện -> tự động sinh chứng nhận PDF kèm mã tra cứu và bảng thống kê phản hồi trực quan.',
          en: 'Connect tools into a seamless workflow: online form -> QR check-in -> automated PDF certificate delivery with lookup IDs and a live feedback chart.',
          zh: '跨工具串联闭环流程：在线表单报名 -> 现场二维码签到 -> 自动生成带查询编号的电子证书，并同步汇总可视化反馈看板。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Thiết kế bộ giải pháp sự kiện số tái sử dụng được (tích hợp chứng nhận xác minh số, phân tích dữ liệu phản hồi cải tiến nội dung) và đóng gói chuyển giao cho các nhóm khác.',
          en: 'Architect a reusable digital event & verifiable-credential workflow with feedback analytics and package the template for other teams to adopt.',
          zh: '构建可复用的数字化活动与可验证电子凭证方案（联动反馈数据分析优化活动质量），并封装成标准模板推广给其他团队。',
        },
      },
    ],
    rationale: {
      vi: 'Năng lực 5.3 đo mức độ sáng tạo khi phối hợp các công cụ số để đổi mới quy trình thực tế, giảm thao tác lặp lại và tạo giá trị mới.',
      en: 'Competency 5.3 measures how creatively you combine digital technologies to redesign real processes and unlock new value.',
      zh: '子能力 5.3 衡量创造性组合数字工具以重构实际流程、消除重复低效环节并创造新价值的能力。',
    },
  },
  {
    id: 'dc-5.3-deep',
    competencyCode: '5.3',
    domainId: 'D5',
    slot: 'deep',
    scenario: {
      vi: 'Khi tìm hiểu hoặc giải quyết một bài toán thực tiễn mới mà chưa có sẵn bảng số liệu tổng hợp hoàn chỉnh, bạn thường vận dụng công nghệ số như thế nào để khám phá góc nhìn mới?',
      en: 'When exploring a practical socio-economic or business question that lacks ready-made summary data, how do you typically use digital tools to generate insights?',
      zh: '在探究一个尚无现成完整汇总数据的现实业务或经济社会问题时，您通常如何运用数字工具发掘新见解？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Tìm đọc các bài báo, báo cáo thứ cấp gần chủ đề nhất trên mạng để tổng hợp nhận định định tính bước đầu.',
          en: 'Search for closely related articles and secondary reports online to compile an initial qualitative overview.',
          zh: '检索网上主题相近的报道与二手研究资料，归纳整理出初步的定性认识。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Chủ động thiết kế bảng khảo sát trực tuyến gửi tới nhóm đối tượng liên quan và dùng bảng tính tổng hợp, vẽ biểu đồ phân tích sơ bộ.',
          en: 'Design an online survey targeted at relevant respondents and use spreadsheet charts to analyze primary responses.',
          zh: '主动设计在线调查问卷面向相关群体采集一手样本，并用电子表格统计绘制初步分析图表。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Kết hợp đa nguồn dữ liệu số (cổng dữ liệu mở, xu hướng tìm kiếm, khảo sát phân tầng) với công cụ trực quan hóa/mô phỏng để cùng nhóm kiểm chứng các giả thuyết.',
          en: 'Combine multi-source digital signals (open data, search trends, stratified surveys) with interactive visualizations or simulations to test hypotheses collaboratively.',
          zh: '融合多源数字信号（开放数据门户、搜索趋势指数、分层问卷）与交互式可视化/模拟工具，协同团队检验研究假设。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Xây dựng mô hình mô phỏng kịch bản hoặc bộ chỉ số đo lường thay thế (proxy metrics) có thể tái lập mở, huy động đóng góp tri thức tập thể để giải quyết bài toán.',
          en: 'Develop a reproducible scenario simulation or novel proxy-indicator model engaging collective intelligence to solve the real-world problem.',
          zh: '构建可复现的情景仿真模型或创新型代理指标体系，汇聚群体协作智慧形成突破性解决方案。',
        },
      },
    ],
    rationale: {
      vi: 'Sử dụng sáng tạo dữ liệu mở, công cụ khảo sát và mô phỏng tương tác để kiến tạo tri thức mới là tinh thần cốt lõi của Bậc 5–8 ở năng lực 5.3.',
      en: 'Creatively orchestrating open data, digital data collection and interactive modeling to construct new knowledge defines higher levels of Competency 5.3.',
      zh: '创造性联动开放数据、数字化采集与交互建模来构建新知识，体现了子能力 5.3 的高阶水准。',
    },
  },

  // ================= 5.4 =================
  {
    id: 'dc-5.4-core',
    competencyCode: '5.4',
    domainId: 'D5',
    slot: 'core',
    scenario: {
      vi: 'Trước tốc độ thay đổi nhanh của các công cụ dữ liệu, tự động hóa và AI trong ngành học/nghề nghiệp của mình, hiện bạn đang duy trì việc cập nhật năng lực số như thế nào?',
      en: 'With data, automation and AI tools evolving rapidly in your study or career field, how do you currently approach updating your digital skills?',
      zh: '面对本专业或行业内数据、自动化与 AI 工具的快速演进，您目前通常如何保持和提升自身的数字能力？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Duy trì sử dụng tốt các phần mềm quen thuộc hằng ngày và học thêm công cụ mới khi trường học hoặc cơ quan có đợt tập huấn, hướng dẫn cụ thể.',
          en: 'Rely on familiar everyday software and learn new tools mainly when your school or workplace organizes formal training sessions.',
          zh: '日常稳妥使用已熟悉的常用软件，主要在学校或单位组织专门培训与指导时学习新工具。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Chủ động tìm xem các bài giảng, video hướng dẫn trực tuyến và tự thực hành làm quen mỗi khi nhận thấy một kỹ năng số mới cần thiết cho công việc.',
          en: 'Proactively look up online courses or tutorials and practice on your own whenever you notice a new digital skill needed for upcoming tasks.',
          zh: '每当发现学习或工作需要某项新数字技能时，主动查找在线课程或教程视频并动手练习掌握。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Định kỳ tự rà soát điểm mạnh – điểm khuyết theo khung năng lực, lập kế hoạch rèn luyện qua dự án thực tế từng quý và chia sẻ lại kinh nghiệm cho bạn học/đồng nghiệp.',
          en: 'Periodically benchmark your strengths and gaps against competency standards, set quarterly project-based learning goals and share takeaways with peers.',
          zh: '定期对照能力框架复盘自身长短板，按季度制定基于真实项目的进阶练习计划，并主动与同伴分享心得。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Thiết kế lộ trình bồi dưỡng năng lực số liên tục, xây dựng nhóm học tập thực hành chung (Community of Practice) và cập nhật chuẩn công cụ mới cho tập thể.',
          en: 'Design continuous skill-development pathways, organize a peer Community of Practice and curate emerging technology playbooks for your organization.',
          zh: '规划体系化的持续数字能力进阶路线，组织同伴实践共同体（CoP），并为团队沉淀前沿工具应用手册。',
        },
      },
    ],
    rationale: {
      vi: 'Năng lực 5.4 phản ánh ý thức học tập suốt đời trong môi trường số: từ học khi được hướng dẫn (Bậc 1–2), tự học theo nhu cầu (Bậc 3–4) đến tự chẩn đoán có chiến lược và dẫn dắt cộng đồng (Bậc 5–8).',
      en: 'Competency 5.4 captures lifelong digital learning: from guided training (Levels 1-2) and self-directed tutorials (Levels 3-4) to strategic gap audits and peer leadership (Levels 5-8).',
      zh: '子能力 5.4 反映数字化终身学习态势：从参训跟学（第1–2级）、按需自学（第3–4级）进阶至策略性自我诊断与赋能团队（第5–8级）。',
    },
  },
  {
    id: 'dc-5.4-deep',
    competencyCode: '5.4',
    domainId: 'D5',
    slot: 'deep',
    scenario: {
      vi: 'Khi một bạn cùng nhóm hoặc đồng nghiệp chia sẻ rằng họ đang yếu kỹ năng xử lý dữ liệu và an toàn số nên làm việc chậm, bạn thường hỗ trợ họ theo cách nào?',
      en: 'When a teammate or colleague mentions they feel weak in data handling and digital safety and want to improve, how do you typically support them?',
      zh: '当团队伙伴或同事提到自己在数据处理与数字安全方面基础薄弱、希望改进提升时，您通常会如何支持他们？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Chỉ lại những thao tác cơ bản mà mình biết hoặc phụ làm cùng những bước khó để nhóm kịp hoàn thành tiến độ chung.',
          en: 'Show them the basic clicks you know or pitch in together on harder steps so the team finishes current work on schedule.',
          zh: '演示自己会的基础操作步骤，或在较难环节一起搭手帮忙，确保团队按时完成当前任务。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Gợi ý và gửi tặng họ danh sách các khóa học mở, tài liệu hướng dẫn chất lượng mà bạn từng tự học thấy dễ hiểu.',
          en: 'Recommend and share specific open courses or practical guides that you previously studied and found beginner-friendly.',
          zh: '挑选并分享自己学过、觉得清晰易懂的优质开放课程或实用入门指南供对方学习。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Cùng họ rà soát xem vướng cụ thể ở khâu nào trong công việc hằng ngày, gợi ý lộ trình rèn luyện ngắn theo tuần gắn với việc thật và góp ý khi họ thực hành.',
          en: 'Help pinpoint which exact daily steps block them, co-plan short weekly hands-on practice tied to real tasks and give constructive feedback.',
          zh: '结合日常任务帮对方定位具体卡点，共同制定按周推进的微实战练习计划并在实践中给予反馈。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Xây dựng bộ khung kèm cặp đồng đẳng (peer-mentoring), bài tập tình huống phân bậc và tài liệu hội nhập kỹ năng số chuẩn cho thành viên mới của đơn vị.',
          en: 'Create a structured peer-mentoring guide, tiered practice exercises and onboarding digital-skill pathways for new team members.',
          zh: '建立系统化的同伴辅导指南、分级实训练习与新成员数字技能成长手册，带动团队整体能力提升。',
        },
      },
    ],
    rationale: {
      vi: 'Hỗ trợ người khác phát triển năng lực số từ chỉ dẫn thao tác lẻ tới chẩn đoán đúng khoảng trống và kèm cặp có lộ trình là tiêu chuẩn Bậc 5–8 của năng lực 5.4.',
      en: 'Supporting others’ digital growth—from ad-hoc tips to gap diagnosis and structured mentoring—defines Levels 5-8 of Competency 5.4.',
      zh: '协助他人提升数字能力（从零散操作提示到精准短板诊断与体系化辅导），对应子能力 5.4 的第5–8级标准。',
    },
  },

  // ================= 6.1 =================
  {
    id: 'dc-6.1-core',
    competencyCode: '6.1',
    domainId: 'D6',
    slot: 'core',
    scenario: {
      vi: 'Khi sử dụng các công cụ AI tạo sinh (như ChatGPT, Gemini, Claude) và nhận được đoạn văn trả lời rất trôi chảy kèm tên điều luật hoặc bài báo khoa học, cách hiểu và tiếp cận hiện tại của bạn gần nhất với mức nào?',
      en: 'When using Generative AI tools (such as ChatGPT, Gemini or Claude) and receiving fluent prose citing laws or academic papers, which option best describes your current understanding and approach?',
      zh: '在使用生成式 AI 工具（如 ChatGPT、Gemini、Claude）并看到其输出行文流畅且附带法条或学术文献引用时，您目前的认知与应对方式最接近哪一项？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Biết rằng AI tổng hợp từ lượng dữ liệu lớn nhưng đôi khi vẫn có thể nhầm lẫn chi tiết, nên chủ yếu dùng để tham khảo ý khái quát và hỏi thêm người có chuyên môn khi cần chắc chắn.',
          en: 'Recognize that AI draws on large data patterns yet can still make factual mistakes, so use it mainly for general ideas and ask experts when precision matters.',
          zh: '知道 AI 基于大量数据生成内容但有时仍会出错，因此主要用于启发大致思路，涉及严谨细节时向专业人士确认。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Hiểu rõ mô hình ngôn ngữ lớn sinh câu chữ theo xác suất từ tiếp theo (có thể tạo ra trích dẫn "ảo giác" không có thật), nên luôn tự tra cứu lại văn bản gốc trước khi dùng.',
          en: 'Understand that LLMs predict probable token sequences (which can produce fabricated "hallucinated" citations) and always verify primary sources yourself.',
          zh: '理解大语言模型按概率预测词元生成文本（可能编造虚假“幻觉”引文），因此使用前总会自行检索原文核实。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Nắm vững giới hạn thời điểm dữ liệu huấn luyện, cửa sổ ngữ cảnh và cơ chế dự đoán xác suất, từ đó chủ động cung cấp tài liệu gốc (RAG/grounding) để kiểm soát độ chuẩn xác và giải thích lại cho nhóm.',
          en: 'Account for training cutoffs, context-window limits and probabilistic generation, actively grounding prompts on uploaded primary documents (RAG) and explaining these limits to peers.',
          zh: '清楚掌握训练知识截止期、上下文窗口与概率生成边界，主动结合权威源文档挂载（RAG）控制准确度并向团队科普。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Phân tích toàn diện ưu – nhược điểm giữa mô hình sinh ngôn ngữ, truy hồi tri thức (RAG), gọi công cụ tính toán và thuật toán xác định để thiết kế luồng ứng dụng AI đáng tin cậy cho đơn vị.',
          en: 'Evaluate trade-offs across generative models, RAG grounding, tool-calling and deterministic logic to architect reliable hybrid AI workflows for your organization.',
          zh: '系统权衡生成式模型、检索增强（RAG）、工具调用与确定性算法的边界，为团队或组织设计高可靠的混合 AI 应用架构。',
        },
      },
    ],
    rationale: {
      vi: 'Năng lực 6.1 đo chiều sâu hiểu biết về nguyên lý hoạt động, thế mạnh và giới hạn bản chất của AI/Gen AI từ nhận biết trực quan (Bậc 1–2) tới thiết kế kiến trúc ứng dụng lai (Bậc 5–8).',
      en: 'Competency 6.1 measures your grasp of AI/GenAI operating principles, capabilities and intrinsic limitations from basic awareness to hybrid system design.',
      zh: '子能力 6.1 衡量对 AI 与生成式 AI 运行原理、能力优势及固有局限的理解深度（从基础认知到混合系统架构设计）。',
    },
  },
  {
    id: 'dc-6.1-deep',
    competencyCode: '6.1',
    domainId: 'D6',
    slot: 'deep',
    scenario: {
      vi: 'Khi cân nhắc dùng công nghệ cho 3 việc: (A) Tóm tắt biên bản họp dài, (B) Tính quyết toán số liệu tài chính chính xác theo công thức cố định, (C) Sàng lọc hồ sơ ứng viên, hiện bạn thường phân bổ vai trò của AI như thế nào?',
      en: 'When choosing tools for three tasks—(A) Summarizing long meeting notes, (B) Computing exact financial settlements under fixed rules, and (C) Screening applicant resumes—how do you typically allocate AI?',
      zh: '面对三项任务：（A）长篇会议纪要摘要，（B）按固定公式精确核算财务账目，（C）应聘者简历初筛，您目前通常会如何界定与分配 AI 的角色？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Dùng thử công cụ AI quen thuộc để hỗ trợ gợi ý nháp bước đầu ở các việc văn bản đơn giản, còn số liệu quan trọng hoặc quyết định nhân sự vẫn làm theo cách truyền thống.',
          en: 'Use familiar AI tools mainly for initial text drafts on simple tasks while relying on traditional methods for important calculations and people decisions.',
          zh: '主要用熟悉的 AI 工具辅助简单文字整理初稿，而重要财务计算与人事筛选仍沿用常规人工或传统软件方式。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Phân định rõ: dùng Gen AI để tóm tắt nhanh biên bản họp (A), còn việc tính toán chính xác từng con số (B) thì dùng hàm bảng tính hoặc phần mềm kế toán chuẩn.',
          en: 'Match tools clearly: use GenAI for text summarization (A), while handling exact arithmetic settlements (B) strictly in spreadsheets or accounting software.',
          zh: '做明确区分：利用生成式 AI 快速提炼会议摘要（A），而要求精确到分的数值核算（B）则使用电子表格公式或专业财务软件。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Phối hợp theo bản chất kỹ thuật: dùng Gen AI có người rà soát cho (A), mã lệnh/công thức xác định cho (B), và thận trọng kiểm tra thiên kiến dữ liệu lịch sử nếu dùng AI hỗ trợ (C).',
          en: 'Align by technical nature: human-reviewed GenAI for (A), deterministic code/formulas for (B), and active auditing against historical bias before any AI assistance in (C).',
          zh: '按技术机制精准匹配：（A）采用人工复核的生成式 AI，（B）使用确定性公式或程序代码，（C）高度警惕历史数据偏见并坚持人工主导评估。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Thiết kế quy trình kết hợp phân tầng (AI bóc tách văn bản phi cấu trúc -> động cơ quy tắc xác định tính toán số học -> kiểm toán công bằng thuật toán cho quyết định con người) kèm bộ tiêu chí chọn bài toán AI cho đơn vị.',
          en: 'Design layered hybrid workflows (LLM unstructured extraction -> deterministic calculation engine -> algorithmic fairness checks for human decisions) with a team AI-suitability rubric.',
          zh: '设计分层混合架构（AI 提取非结构化信息 -> 确定性规则引擎执行精确计算 -> 涉人决策算法公平性审查），并制定组织级 AI 场景适用矩阵。',
        },
      },
    ],
    rationale: {
      vi: 'Cách phân định ranh giới giữa xử lý ngôn ngữ xác suất, tính toán xác định và quyết định nhạy cảm về thiên kiến phản ánh độ chín muồi về nhận thức AI (6.1).',
      en: 'Knowing where probabilistic language models excel versus deterministic code and bias-sensitive human judgment demonstrates mature AI literacy (6.1).',
      zh: '清晰界定概率语言生成、确定性计算与偏见敏感型决策的技术边界，体现了扎实成熟的 AI 认知素养（6.1）。',
    },
  },

  // ================= 6.2 =================
  {
    id: 'dc-6.2-core',
    competencyCode: '6.2',
    domainId: 'D6',
    slot: 'core',
    scenario: {
      vi: 'Trong học tập và công việc hằng ngày hiện nay, khi sử dụng công cụ AI hỗ trợ phân tích thông tin hoặc soạn thảo báo cáo, thói quen của bạn gần nhất với mô tả nào?',
      en: 'In your current daily study or work, when using AI tools to assist with analysis or report drafting, which description best matches your routine?',
      zh: '在目前的日常学习或工作中，当借助 AI 工具辅助信息分析或报告起草时，您的实际习惯最接近以下哪一项？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Chủ yếu hỏi AI các khái niệm chung hoặc gợi ý dàn ý khái quát không đính kèm dữ liệu nội bộ, sau đó tự viết nội dung chính theo cách hiểu của mình.',
          en: 'Ask AI mainly about general concepts or high-level outlines without uploading internal files, then write the actual report yourself.',
          zh: '主要向 AI 提问通用概念或参考大致提纲，不上传内部资料，随后按自己的理解独立撰写正文。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Viết câu lệnh (prompt) có cấu trúc rõ ràng, xóa bỏ mọi thông tin định danh cá nhân/dữ liệu mật trước khi đưa vào AI công cộng, tự kiểm chứng lại và ghi chú minh bạch phần AI hỗ trợ.',
          en: 'Write structured prompts, strip all personal identifiers or confidential data before using public AI, verify facts yourself and disclose AI assistance transparently.',
          zh: '编写结构清晰的提示词，输入公共 AI 前彻底去除个人身份与机密数据，自行核实改写并按规范透明声明 AI 辅助范围。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Ẩn danh hóa dữ liệu, cấu hình chế độ không dùng dữ liệu người dùng để huấn luyện lại mô hình, duy trì bước con người kiểm duyệt cuối cùng và hướng dẫn nhóm thực hành đúng chuẩn.',
          en: 'Anonymize inputs, enable zero-data-training privacy settings, enforce human-in-the-loop verification for every claim and guide teammates on responsible AI habits.',
          zh: '严格执行数据脱敏并开启“不用于模型训练”隐私设置，坚持人类对最终结论负全责的复核流程，并指导同伴合规使用。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Xây dựng bộ quy tắc sử dụng AI có đạo đức và trách nhiệm cho nhóm/tổ chức (phân loại độ mật dữ liệu đầu vào, mẫu khai báo liêm chính, nhật ký kiểm tra và trách nhiệm giải trình rõ ràng).',
          en: 'Establish Responsible AI operating guidelines for your group or institution—covering data-classification tiers, disclosure templates, audit trails and clear accountability.',
          zh: '为团队或机构制定负责任 AI 使用规范（明确输入数据密级边界、透明声明模板、复核留痕与人类问责机制）。',
        },
      },
    ],
    rationale: {
      vi: 'Năng lực 6.2 theo Thông tư 02/2025 kết hợp kỹ năng khai thác AI hiệu quả với bảo mật dữ liệu cá nhân, tuân thủ pháp luật, minh bạch liêm chính và trách nhiệm con người.',
      en: 'Competency 6.2 combines effective prompt engineering with privacy protection, legal compliance, transparent disclosure and human accountability.',
      zh: '02/2025 通告子能力 6.2 将高效提示词应用与隐私保护、合规透明声明及人类最终责任制紧密结合。',
    },
  },
  {
    id: 'dc-6.2-deep',
    competencyCode: '6.2',
    domainId: 'D6',
    slot: 'deep',
    scenario: {
      vi: 'Nếu nhóm hoặc đơn vị của bạn dùng trợ lý AI để hỗ trợ giải đáp câu hỏi thường gặp về quy chế học tập hoặc chính sách dịch vụ, bạn thường tổ chức khâu giám sát của con người ở mức độ nào?',
      en: 'If your team deploys or uses an AI assistant to help answer FAQs on academic rules or service policies, how do you typically structure human oversight?',
      zh: '如果您的团队使用或部署 AI 助手来辅助解答学业规章或业务政策常见问题，您通常会将人工监督机制设在什么水平？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Chỉ dùng AI để tìm nhanh đoạn thông tin gợi ý nội bộ, còn người phụ trách vẫn trực tiếp đọc lại và tự gửi câu trả lời cho từng người hỏi.',
          en: 'Use AI internally only to draft suggested replies while a human coordinator reads and sends every response manually.',
          zh: '仅在内部用 AI 辅助查找草拟回复参考，每条正式答复仍由负责人亲自阅读确认后再人工发送。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Gắn nhãn thông báo rõ ràng đây là câu trả lời tự động từ trợ lý AI và luôn đính kèm đường dẫn tới văn bản quy định chính thức để người đọc đối chiếu.',
          en: 'Clearly label automated replies as AI-generated and attach direct links to the official policy documents for verification.',
          zh: '明确标识该回复由 AI 助手自动生成，并始终附上官方正式文件原文链接供提问者核对。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Giới hạn AI chỉ trích xuất từ kho văn bản chính thức đã phê duyệt, thiết lập chuyển tiếp sang nhân sự phụ trách đối với tình huống ngoại lệ/nhạy cảm và rà soát mẫu câu trả lời định kỳ.',
          en: 'Constrain the AI strictly to approved policy documents, route edge or sensitive cases to human staff and audit sample transcripts regularly.',
          zh: '限定 AI 仅依据已审核的官方文件库作答，遇到例外或敏感个案自动转接人工专员，并定期抽检对话质量。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Thiết kế khung vận hành AI an toàn toàn trình (bắt buộc trích dẫn đoạn văn bản gốc, chốt chặn an toàn nội dung, kênh phản hồi đính chính nhanh và phân định rõ trách nhiệm giải trình của đơn vị).',
          en: 'Architect end-to-end Responsible AI guardrails (mandatory clause citations, safety filters, user correction feedback loops and clear institutional accountability).',
          zh: '构建全流程负责任 AI 运行护栏（强制条款溯源、安全过滤、用户纠错反馈通道及明确的运营方责任闭环）。',
        },
      },
    ],
    rationale: {
      vi: 'Cách thiết kế chốt kiểm soát con người (human-in-the-loop) và cơ chế minh bạch, chịu trách nhiệm giải trình phản ánh trực tiếp chuẩn Bậc 5–8 của năng lực 6.2.',
      en: 'Structuring human-in-the-loop guardrails, transparency labels and clear operator accountability maps directly to Levels 5-8 of Competency 6.2.',
      zh: '人机协同把关机制、透明标识与明确问责闭环的设计深度，直接对应子能力 6.2 的第5–8级要求。',
    },
  },

  // ================= 6.3 =================
  {
    id: 'dc-6.3-core',
    competencyCode: '6.3',
    domainId: 'D6',
    slot: 'core',
    scenario: {
      vi: 'Khi cần chọn một công cụ AI hỗ trợ tóm tắt và dịch thuật tài liệu chuyên ngành kinh tế – pháp lý để sử dụng lâu dài, bạn thường đánh giá và lựa chọn công cụ như thế nào?',
      en: 'When selecting an AI tool for long-term summarizing and translating of economics or legal documents, how do you typically evaluate options?',
      zh: '当需要挑选一款长期用于经济或法律专业资料摘要与翻译的 AI 工具时，您通常如何开展评估与选择？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Dùng thử công cụ AI phổ biến, giao diện thân thiện và miễn phí mà bạn học hoặc đồng nghiệp xung quanh đang giới thiệu nhiều.',
          en: 'Try a popular, user-friendly free AI tool that classmates or colleagues around you frequently recommend.',
          zh: '优先试用身边同学或同事普遍推荐、界面直观且提供免费额度的热门 AI 工具。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Đưa cùng một vài đoạn văn bản chuyên ngành vào 2–3 công cụ AI khác nhau để tự so sánh độ chuẩn xác của thuật ngữ và mức độ sát nghĩa với bản gốc.',
          en: 'Run the same domain passages through 2-3 candidate AI tools to compare terminology accuracy and fidelity to the original text.',
          zh: '将相同的几段专业文本分别输入两三款 AI 工具进行对比，查看术语准确度与对原文语义的忠实程度。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Chấm điểm trên bộ mẫu thử có trường hợp khó (thuật ngữ hẹp, bảng số liệu, câu phủ định pháp lý) đồng thời kiểm tra chính sách lưu trữ dữ liệu, độ thiên lệch và chi phí.',
          en: 'Score tools on a structured test set with tricky edge cases (dense terms, tables, legal negations) while auditing vendor data-retention policies, bias and cost.',
          zh: '使用包含专业难点（细分术语、数据表、法律否定句式）的测试集打分，并同步核查服务商的数据留存条款、偏见与综合成本。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Xây dựng bộ tiêu chí kiểm định chất lượng AI chuẩn hóa (đánh giá mù chéo, đo tỷ lệ sai lệch số liệu, theo dõi biến động chất lượng qua các bản cập nhật) và lập khuyến nghị cho đơn vị.',
          en: 'Develop a repeatable AI evaluation rubric (blind comparisons, factual-error rates and model-drift monitoring across updates) to guide organizational adoption.',
          zh: '建立规范化 AI 评测体系（双盲对比、事实差错率统计与模型版本更新漂移监控），为团队提供科学的选型与复评依据。',
        },
      },
    ],
    rationale: {
      vi: 'Năng lực 6.3 tiến triển từ dùng thử cảm quan (Bậc 1–2), so sánh thực nghiệm trên mẫu văn bản (Bậc 3–4) đến thẩm định có hệ thống cả độ chính xác kỹ thuật, thiên kiến và quyền riêng tư (Bậc 5–8).',
      en: 'Competency 6.3 advances from informal trials (Levels 1-2) and side-by-side spot checks (Levels 3-4) to systematic benchmarking of accuracy, bias and privacy (Levels 5-8).',
      zh: '子能力 6.3 从直观试用（第1–2级）、样本横向对比（第3–4级）进阶至兼顾准确度、算法偏见与隐私安全的系统化评测（第5–8级）。',
    },
  },
  {
    id: 'dc-6.3-deep',
    competencyCode: '6.3',
    domainId: 'D6',
    slot: 'deep',
    scenario: {
      vi: 'Khi một công cụ AI phân tích thị trường trả về bản tổng hợp rất mạch lạc kèm 5 tài liệu tham khảo và các con số phần trăm cụ thể, thói quen kiểm chứng hiện tại của bạn như thế nào?',
      en: 'When an AI research assistant outputs a persuasive synthesis citing five named sources and specific percentages, how do you typically verify the output?',
      zh: '当某款 AI 分析工具生成一份逻辑通顺的报告并列出 5 篇参考文献及具体百分比数值时，您目前的核验习惯是怎样的？',
    },
    options: [
      {
        tierWeight: 1,
        text: {
          vi: 'Đọc xem lập luận tổng thể có hợp lý không và chỉ tham khảo các ý chính khái quát, tránh đưa trực tiếp các con số lẻ chưa rõ nguồn vào bài chính thức.',
          en: 'Read through to see if the general logic makes sense and use only broad takeaways, avoiding quoting unverified exact numbers directly.',
          zh: '通读判断整体逻辑是否合理，仅参考宏观概括性观点，避免直接照搬尚未核实出处的具体数字。',
        },
      },
      {
        tierWeight: 2,
        text: {
          vi: 'Tra cứu lại từng tài liệu tham khảo mà AI liệt kê để xác nhận tài liệu đó có tồn tại thật và có chứa đúng con số phần trăm như AI nêu hay không.',
          en: 'Look up each cited reference manually to confirm the publication actually exists and contains the exact percentage figures quoted.',
          zh: '逐一检索核实 AI 列出的每篇参考文献，确认文献真实存在且确实载有对应的具体百分比数值。',
        },
      },
      {
        tierWeight: 3,
        text: {
          vi: 'Đối chiếu số liệu gốc, đồng thời kiểm tra xem AI có suy diễn quá mức, bỏ sót bối cảnh mẫu hay nghiêng theo một chiều quan điểm (thiên kiến) không và bổ sung nguồn độc lập.',
          en: 'Verify primary figures while auditing whether the AI over-extrapolated, omitted sample context or leaned toward one-sided bias, adding independent sources.',
          zh: '核对一手原始数据的同时，审视 AI 归纳是否存在过度推演、遗漏样本前提或单向偏见，并补充独立信源交叉印证。',
        },
      },
      {
        tierWeight: 4,
        text: {
          vi: 'Áp dụng kỹ thuật đặt câu hỏi phản biện chéo (red-teaming thách thức giả định của AI), ghi nhận chỉ số tin cậy – minh bạch và chuẩn hóa quy trình kiểm định đầu ra AI cho nhóm.',
          en: 'Run adversarial counter-prompts challenging the AI’s assumptions, log reliability/bias findings and standardize an AI-output verification checklist for your team.',
          zh: '运用反向质询（红队测试）检验 AI 结论的稳健性，记录可靠度与偏见表现，并建立团队通用的 AI 产出核验规程。',
        },
      },
    ],
    rationale: {
      vi: 'Thói quen kiểm chứng nguồn trích dẫn, nhận diện thiên kiến suy luận và thiết kế quy trình phản biện chéo phản ánh trọn vẹn chuẩn năng lực Đánh giá trí tuệ nhân tạo (6.3).',
      en: 'Verifying citations, auditing synthesis bias and applying adversarial cross-checks capture the full progression of Competency 6.3.',
      zh: '核查引文真伪、审视归纳偏见并建立反向质询核验流程，完整映射了评估人工智能（6.3）的能力进阶。',
    },
  },
];

export const DIGITAL_COMPETENCE_QUESTIONS: CompetencyQuestion[] = [
  ...QUESTIONS_PART_1,
  ...QUESTIONS_PART_2,
];
