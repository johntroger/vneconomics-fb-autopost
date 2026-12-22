/**
 * Nội dung tĩnh của Trung tâm Learn & Earn (/learn-and-earn/): 7 mục, 16 phòng thí nghiệm, 7 lộ trình, bảng kiếm điểm, FAQ.
 * api/ssr_render.php và api/sitemap.php liệt kê cùng slug (tests/learn_earn_hub.test.mjs kiểm).
 */
export interface Tri {
  vi: string;
  en: string;
  zh: string;
}

export const HUB_BASE = '/learn-and-earn/';

export type HubSectionId = 'quests' | 'paths' | 'assets' | 'portfolio' | 'rewards' | 'achievements';

export interface HubSectionMeta {
  id: HubSectionId;
  slug: string;
  tab: Tri;
  title: Tri;
  summary: Tri;
}

export const HUB_SECTIONS: HubSectionMeta[] = [
  {
    id: 'quests',
    slug: 'nhiem-vu',
    tab: { vi: 'Nhiệm vụ', en: 'Quests', zh: '任务' },
    title: { vi: 'Nhiệm vụ hôm nay và chuỗi học', en: "Today's quests and your streak", zh: '今日任务与学习连胜' },
    summary: {
      vi: 'Năm nhiệm vụ nhỏ mỗi ngày, mục tiêu tuần tự chọn, chuỗi học có thẻ giữ chuỗi và lịch 12 tuần cho thấy bạn học đều đến đâu.',
      en: 'Five small quests a day, a weekly goal you choose, a streak with freeze cards and a 12-week calendar of how steadily you study.',
      zh: '每天五个小任务、自选的每周目标、带保护卡的学习连胜，以及展示学习规律性的 12 周日历。',
    },
  },
  {
    id: 'paths',
    slug: 'lo-trinh',
    tab: { vi: 'Lộ trình', en: 'Paths', zh: '路线' },
    title: { vi: 'Lộ trình học theo mục tiêu', en: 'Learning paths by goal', zh: '按目标选择学习路线' },
    summary: {
      vi: 'Bảy lộ trình ghép từ 125 bài thực hành của 16 phòng thí nghiệm: tài chính cá nhân, khởi nghiệp và gọi vốn, đầu tư hiểu rủi ro, blockchain đến DeFi, marketing dựa trên dữ liệu, AI ứng dụng, quản trị DAO. Tiến độ tự cập nhật.',
      en: 'Seven paths built from the 125 hands-on lessons of 16 labs: personal finance, startups and fundraising, risk-aware investing, blockchain to DeFi, data-driven marketing, applied AI and DAO governance. Progress updates by itself.',
      zh: '由 16 个实验室的 125 节实践课组成的七条路线：个人理财、创业与融资、理解风险的投资、从区块链到 DeFi、数据驱动营销、应用 AI、DAO 治理。进度自动更新。',
    },
  },
  {
    id: 'assets',
    slug: 'van-hanh-tai-san',
    tab: { vi: 'Vận hành tài sản', en: 'Run assets', zh: '资产运营' },
    title: { vi: 'Vận hành tài sản số: hao mòn, bảo trì, hoàn vốn', en: 'Run digital assets: wear, upkeep, payback', zh: '数字资产运营：损耗、维护与回本' },
    summary: {
      vi: 'Dùng VNE Points triển khai node, cụm GPU, gian hàng tri thức hay trái phiếu xanh. Tài sản sinh điểm theo thời gian và hao mòn dần, nên phải tính khi nào bảo trì và bao lâu hoàn vốn.',
      en: 'Spend VNE Points on nodes, GPU clusters, a knowledge store or green bonds. Assets earn over time and wear down, so you work out when to maintain them and how long they take to pay back.',
      zh: '用 VNE 积分部署节点、GPU 集群、知识商店或绿色债券。资产随时间产生积分并逐渐损耗，需要计算何时维护、多久回本。',
    },
  },
  {
    id: 'portfolio',
    slug: 'danh-muc-gia-lap',
    tab: { vi: 'Danh mục giả lập', en: 'Paper portfolio', zh: '模拟组合' },
    title: { vi: 'Danh mục đầu tư giả lập 100 triệu đồng', en: 'A 100-million-dong paper portfolio', zh: '一亿越南盾模拟投资组合' },
    summary: {
      vi: 'Mua bán vàng SJC, quỹ ETF VN30, Bitcoin và Cardano bằng tiền ảo theo giá thị trường thật, có phí và chênh lệch mua bán. So kết quả với gửi tiết kiệm và xem danh mục có dồn quá nhiều vào một chỗ không.',
      en: 'Trade SJC gold, the VN30 ETF, Bitcoin and Cardano with virtual cash at real market prices, including fees and the buy–sell spread. Compare with a bank deposit and check how concentrated you are.',
      zh: '用虚拟资金按真实市场价格买卖 SJC 黄金、VN30 ETF、比特币与 Cardano，计入手续费与买卖价差。与银行存款对比，并检查组合是否过度集中。',
    },
  },
  {
    id: 'rewards',
    slug: 'doi-thuong',
    tab: { vi: 'Đổi thưởng', en: 'Rewards', zh: '兑换' },
    title: { vi: 'Đổi VNE Points lấy sách, khóa học, AI Skills', en: 'Redeem VNE Points for books, courses and AI Skills', zh: '用 VNE 积分兑换图书、课程与 AI Skills' },
    summary: {
      vi: 'Tìm sách và khóa học đang đủ điểm mở khóa, xem những gì đã mở và các quyền lợi khác của điểm VNE. Điểm không quy đổi ra tiền.',
      en: 'Find books and courses you can unlock right now, see what you already own and what else points are good for. Points cannot be exchanged for money.',
      zh: '查找当前积分可解锁的图书与课程，查看已解锁内容以及积分的其他用途。积分不能兑换现金。',
    },
  },
  {
    id: 'achievements',
    slug: 'thanh-tich',
    tab: { vi: 'Thành tích', en: 'Achievements', zh: '成就' },
    title: { vi: 'Huy hiệu và nhật ký điểm', en: 'Badges and points ledger', zh: '徽章与积分账本' },
    summary: {
      vi: 'Huy hiệu gắn với việc học thật như hoàn thành phòng thí nghiệm, sửa câu sai, giữ danh mục cân bằng; kèm nhật ký từng lần cộng trừ điểm.',
      en: 'Badges tied to real learning such as finishing a lab, fixing wrong answers or keeping a balanced portfolio, plus a ledger of every point earned and spent.',
      zh: '与真实学习挂钩的徽章，例如完成实验室、改正错题、保持组合均衡，并附每笔积分增减的账本。',
    },
  },
];

export const sectionBySlug = (slug?: string): HubSectionMeta | undefined => HUB_SECTIONS.find((s) => s.slug === slug);

/* ─────────────── Phòng thí nghiệm ─────────────── */

export type LabId = 'startup' | 'finance' | 'blockchain' | 'defi' | 'dao' | 'tokenomics' | 'macro' | 'monetary' | 'ai' | 'marketing' | 'seo' | 'ecomops' | 'safety' | 'behavior' | 'platform' | 'gametheory';

export interface LabMeta {
  id: LabId;
  path: string;
  /** Khóa localStorage lưu mảng id bài đã xong của trang đó. */
  progressKey: string;
  lessons: number;
  color: string;
  name: Tri;
}

export const LABS: LabMeta[] = [
  { id: 'finance', path: '/mo-phong/tai-chinh-ca-nhan/', progressKey: 'vne_personal_finance_progress_v1', lessons: 8, color: '#0E7490', name: { vi: 'Tài chính cá nhân', en: 'Personal Finance Lab', zh: '个人理财实验室' } },
  { id: 'safety', path: '/mo-phong/an-toan-so/', progressKey: 'vne_safety_lab_progress_v1', lessons: 8, color: '#9F1239', name: { vi: 'An toàn số & Chống lừa đảo', en: 'Digital Safety & Scam Lab', zh: '数字安全与反诈实验室' } },
  { id: 'startup', path: '/mo-phong/khoi-nghiep-goi-von/', progressKey: 'vne_startup_lab_progress_v1', lessons: 8, color: '#115E59', name: { vi: 'Khởi nghiệp & Gọi vốn', en: 'Startup & Fundraising Lab', zh: '创业与融资实验室' } },
  { id: 'blockchain', path: '/mo-phong/blockchain/', progressKey: 'vne_blockchain_progress_v1', lessons: 12, color: '#2563EB', name: { vi: 'Mô phỏng Blockchain', en: 'Blockchain Simulator', zh: '区块链模拟器' } },
  { id: 'defi', path: '/mo-phong/defi-lab/', progressKey: 'vne_defi_lab_progress_v1', lessons: 6, color: '#7C3AED', name: { vi: 'Phòng Thí nghiệm DeFi', en: 'DeFi Lab', zh: 'DeFi 实验室' } },
  { id: 'dao', path: '/mo-phong/dao-drep/', progressKey: 'vne_dao_lab_progress_v1', lessons: 7, color: '#0369A1', name: { vi: 'DAO & DRep', en: 'DAO & DRep Lab', zh: 'DAO 与 DRep 实验室' } },
  { id: 'tokenomics', path: '/mo-phong/tokenomics/', progressKey: 'vne_tokenomics_progress_v1', lessons: 8, color: '#854D0E', name: { vi: 'Tokenomics', en: 'Tokenomics Lab', zh: '代币经济学实验室' } },
  { id: 'macro', path: '/mo-phong/san-vi-mo/', progressKey: 'vne_macro_lab_progress_v1', lessons: 7, color: '#047857', name: { vi: 'Danh mục Vĩ mô', en: 'Macro Portfolio Lab', zh: '宏观组合实验室' } },
  { id: 'monetary', path: '/mo-phong/chinh-sach-tien-te/', progressKey: 'vne_monetary_lab_progress_v1', lessons: 7, color: '#1D4ED8', name: { vi: 'Chính sách Tiền tệ', en: 'Monetary Policy Lab', zh: '货币政策实验室' } },
  { id: 'ai', path: '/mo-phong/ai-data-lab/', progressKey: 'vne_ai_data_lab_progress_v2', lessons: 7, color: '#0F766E', name: { vi: 'AI & Dữ liệu', en: 'AI & Data Lab', zh: 'AI 与数据实验室' } },
  { id: 'marketing', path: '/mo-phong/marketing-sim/', progressKey: 'vne_marketing_lab_progress_v1', lessons: 8, color: '#BE185D', name: { vi: 'Phòng Thí nghiệm Marketing', en: 'Marketing Lab', zh: '营销实验室' } },
  { id: 'seo', path: '/mo-phong/seo-tim-kiem-ai/', progressKey: 'vne_seo_lab_progress_v1', lessons: 7, color: '#4338CA', name: { vi: 'SEO & Tìm kiếm AI', en: 'SEO & AI Search Lab', zh: 'SEO 与 AI 搜索实验室' } },
  { id: 'ecomops', path: '/mo-phong/van-hanh-thuong-mai-dien-tu/', progressKey: 'vne_ecom_ops_progress_v1', lessons: 8, color: '#C2410C', name: { vi: 'Vận hành TMĐT', en: 'E-commerce Operations Lab', zh: '电商运营实验室' } },
  { id: 'behavior', path: '/mo-phong/kinh-te-hoc-hanh-vi/', progressKey: 'vne_behavior_lab_progress_v1', lessons: 9, color: '#86198F', name: { vi: 'Kinh tế học hành vi', en: 'Behavioral Economics Lab', zh: '行为经济学实验室' } },
  { id: 'platform', path: '/mo-phong/kinh-te-nen-tang/', progressKey: 'vne_platform_lab_progress_v1', lessons: 7, color: '#134E4A', name: { vi: 'Kinh tế nền tảng', en: 'Platform Economics Lab', zh: '平台经济实验室' } },
  { id: 'gametheory', path: '/mo-phong/ly-thuyet-tro-choi-dau-gia/', progressKey: 'vne_game_theory_progress_v1', lessons: 8, color: '#BE123C', name: { vi: 'Lý thuyết trò chơi & Đấu giá', en: 'Game Theory & Auctions Lab', zh: '博弈论与拍卖实验室' } },
];

export const TOTAL_LESSONS = LABS.reduce((s, l) => s + l.lessons, 0);
export const labById = (id: LabId): LabMeta => LABS.find((l) => l.id === id) as LabMeta;

/* ─────────────── Lộ trình ─────────────── */

export interface PathMeta {
  id: string;
  color: string;
  title: Tri;
  goal: Tri;
  /** Các bài theo thứ tự nên học. */
  steps: { lab: LabId; lesson: string }[];
  /** Nơi áp dụng sau khi học xong. */
  practice: { to: string; label: Tri };
}

const steps = (lab: LabId, ...lessons: string[]) => lessons.map((lesson) => ({ lab, lesson }));

export const PATHS: PathMeta[] = [
  {
    id: 'money',
    color: '#0E7490',
    title: { vi: 'Làm chủ tiền của mình', en: 'Take charge of your money', zh: '掌控自己的钱' },
    goal: {
      vi: 'Biết lương thực nhận, giữ quỹ dự phòng, bóc lãi thật của trả góp, tính trước khoản vay nhà, lương hưu và không mất tiền vì lừa đảo.',
      en: 'Know your take-home pay, keep a reserve, uncover the real cost of credit, plan ahead for a home loan and a pension, and keep it all safe from scams.',
      zh: '了解到手工资、留足应急基金、看清分期的真实利率，提前规划房贷与养老金，并防范诈骗。',
    },
    steps: [...steps('finance', 'salary', 'emergency', 'inflation', 'credit', 'mortgage', 'rentbuy', 'retire', 'life'), ...steps('safety', 'ponzi', 'broker', 'talk', 'hour')],
    practice: { to: '/lai-suat-ngan-hang/', label: { vi: 'So lãi tiết kiệm các ngân hàng', en: 'Compare bank deposit rates', zh: '比较各银行存款利率' } },
  },
  {
    id: 'founder',
    color: '#115E59',
    title: { vi: 'Nhà sáng lập startup', en: 'The startup founder', zh: '初创公司创始人' },
    goal: {
      vi: 'Quản được dòng tiền, định giá có cơ sở, hiểu mình còn bao nhiêu sau mỗi vòng gọi vốn và biết lãi lỗ trên từng khách.',
      en: 'Manage cash, defend a valuation, know what you keep after each round and see the profit on each customer.',
      zh: '管好现金流、有依据地估值、清楚每轮融资后还剩多少，并看懂单客盈亏。',
    },
    steps: [...steps('startup', 'runway', 'split', 'valuation', 'safe', 'dilution', 'exit', 'fund', 'ceo'), ...steps('marketing', 'unit')],
    practice: { to: '/luyen-tap/', label: { vi: 'Luyện tập kiến thức kinh doanh', en: 'Practise business knowledge', zh: '练习商业知识' } },
  },
  {
    id: 'investor',
    color: '#047857',
    title: { vi: 'Nhà đầu tư hiểu rủi ro', en: 'The risk-aware investor', zh: '理解风险的投资者' },
    goal: {
      vi: 'Biết đo rủi ro, chia vốn và thử sức chịu đựng của danh mục trước khi bỏ tiền thật.',
      en: 'Measure risk, split capital and stress-test a portfolio before using real money.',
      zh: '在投入真实资金前学会衡量风险、分配资金并对组合做压力测试。',
    },
    steps: [...steps('macro', 'data', 'frontier', 'riskparity', 'var', 'montecarlo', 'stress', 'backtest'), ...steps('behavior', 'loss', 'disposition')],
    practice: { to: `${HUB_BASE}danh-muc-gia-lap/`, label: { vi: 'Lập danh mục giả lập', en: 'Build a paper portfolio', zh: '建立模拟组合' } },
  },
  {
    id: 'onchain',
    color: '#2563EB',
    title: { vi: 'Từ blockchain đến DeFi', en: 'From blockchain to DeFi', zh: '从区块链到 DeFi' },
    goal: {
      vi: 'Hiểu khối, chữ ký, đồng thuận rồi mới bước vào AMM, cho vay, thanh lý và cách đọc tokenomics.',
      en: 'Understand blocks, signatures and consensus first, then AMMs, lending, liquidation and how to read tokenomics.',
      zh: '先理解区块、签名与共识，再进入 AMM、借贷、清算以及如何读懂代币经济学。',
    },
    steps: [...steps('blockchain', 'hash', 'block', 'chain', 'keys', 'mempool', 'pos'), ...steps('defi', 'amm', 'lp', 'lending', 'crisis'), ...steps('tokenomics', 'allocation', 'vesting', 'fdv')],
    practice: { to: '/mo-phong/testnet-swap/', label: { vi: 'Giao dịch thử trên testnet', en: 'Try a testnet transaction', zh: '在测试网上试交易' } },
  },
  {
    id: 'marketing',
    color: '#BE185D',
    title: { vi: 'Marketing dựa trên dữ liệu', en: 'Data-driven marketing', zh: '数据驱动的营销' },
    goal: {
      vi: 'Từ lãi lỗ một đơn hàng tới thử nghiệm A/B, chia ngân sách, giá trị vòng đời khách, SEO và tìm kiếm AI.',
      en: 'From the profit on one order to A/B tests, budget allocation, customer lifetime value, SEO and AI search.',
      zh: '从单笔订单盈亏到 A/B 测试、预算分配、客户终身价值、SEO 与 AI 搜索。',
    },
    steps: [...steps('marketing', 'unit', 'ab', 'uplift', 'attribution', 'mmm', 'budget', 'cohort'), ...steps('seo', 'keywords', 'traffic', 'geo')],
    practice: { to: '/ai-skills/', label: { vi: 'Chọn AI Skills cho marketing', en: 'Pick AI Skills for marketing', zh: '挑选营销 AI Skills' } },
  },
  {
    id: 'ai',
    color: '#0F766E',
    title: { vi: 'AI ứng dụng trong kinh doanh', en: 'Applied AI for business', zh: '商业应用 AI' },
    goal: {
      vi: 'Làm sạch dữ liệu, dựng mô hình, chấm điểm trung thực và giám sát khi đưa vào dùng.',
      en: 'Clean data, build models, score them honestly and monitor them in production.',
      zh: '清洗数据、建立模型、诚实评估，并在上线后持续监控。',
    },
    steps: steps('ai', 'data', 'overfit', 'logit', 'trees', 'timeseries', 'rag', 'mlops'),
    practice: { to: '/ai-lab/', label: { vi: 'Hỏi đáp tại AI Lab', en: 'Try the AI Lab', zh: '前往 AI Lab 实践' } },
  },
  {
    id: 'governance',
    color: '#0369A1',
    title: { vi: 'Quản trị phi tập trung', en: 'Decentralised governance', zh: '去中心化治理' },
    goal: {
      vi: 'Hiểu luật biểu quyết, ủy quyền DRep, ngân khố và cách chống tấn công quản trị.',
      en: 'Understand voting rules, DRep delegation, treasuries and defences against governance attacks.',
      zh: '理解投票规则、DRep 委托、国库以及如何防御治理攻击。',
    },
    steps: steps('dao', 'basics', 'drep', 'cip1694', 'lifecycle', 'treasury', 'attacks', 'parliament'),
    practice: { to: '/du-bao/', label: { vi: 'Dự báo sự kiện thật', en: 'Forecast real events', zh: '预测真实事件' } },
  },
];

/* ─────────────── Cách kiếm điểm ─────────────── */

export const EARN_RULES: { what: Tri; reward: Tri; limit: Tri; to: string }[] = [
  { to: `${HUB_BASE}nhiem-vu/`, what: { vi: 'Điểm danh', en: 'Check in', zh: '签到' }, reward: { vi: '+20', en: '+20', zh: '+20' }, limit: { vi: 'mỗi ngày một lần', en: 'once a day', zh: '每天一次' } },
  { to: '/tin-kinh-te-viet-nam/', what: { vi: 'Đọc hiểu một bài viết', en: 'Read and understand an article', zh: '阅读并理解一篇文章' }, reward: { vi: '+10', en: '+10', zh: '+10' }, limit: { vi: 'mỗi bài một lần', en: 'once per article', zh: '每篇一次' } },
  { to: '/luyen-tap/', what: { vi: 'Luyện tập, flashcard, sửa câu sai', en: 'Quizzes, flashcards, fixing mistakes', zh: '测验、闪卡、改错题' }, reward: { vi: '+2 mỗi câu đúng, +25 đến +35 mỗi nhiệm vụ', en: '+2 per correct answer, +25 to +35 per quest', zh: '每答对一题 +2，每项任务 +25 至 +35' }, limit: { vi: 'tối đa 130 mỗi ngày, cần tài khoản', en: 'up to 130 a day, account needed', zh: '每天最多 130，需要账户' } },
  { to: `${HUB_BASE}nhiem-vu/`, what: { vi: 'Xong 3 trên 5 nhiệm vụ ngày', en: 'Finish 3 of 5 daily quests', zh: '完成 5 项每日任务中的 3 项' }, reward: { vi: '+15', en: '+15', zh: '+15' }, limit: { vi: 'mỗi ngày một lần', en: 'once a day', zh: '每天一次' } },
  { to: `${HUB_BASE}nhiem-vu/`, what: { vi: 'Đạt mục tiêu tuần', en: 'Reach your weekly goal', zh: '达成每周目标' }, reward: { vi: '+20 đến +40', en: '+20 to +40', zh: '+20 至 +40' }, limit: { vi: 'mỗi tuần một lần', en: 'once a week', zh: '每周一次' } },
  { to: `${HUB_BASE}van-hanh-tai-san/`, what: { vi: 'Thu hoạch tài sản số', en: 'Harvest digital assets', zh: '收获数字资产' }, reward: { vi: 'theo sản lượng', en: 'by output', zh: '按产量' }, limit: { vi: 'tối đa 60 mỗi ngày', en: 'up to 60 a day', zh: '每天最多 60' } },
  { to: `${HUB_BASE}danh-muc-gia-lap/`, what: { vi: 'Lệnh giả lập đầu tiên trong ngày', en: 'First paper trade of the day', zh: '当日首笔模拟交易' }, reward: { vi: '+5', en: '+5', zh: '+5' }, limit: { vi: 'mỗi ngày một lần', en: 'once a day', zh: '每天一次' } },
];

/* ─────────────── Vì sao thiết kế như vậy ─────────────── */

export const DESIGN_NOTES: { title: Tri; body: Tri; source: string; url: string }[] = [
  {
    title: { vi: 'Trò chơi hóa có tác dụng, nhưng nhỏ', en: 'Gamification works, but modestly', zh: '游戏化有效，但效果较小' },
    body: {
      vi: 'Tổng hợp nhiều thí nghiệm cho thấy trò chơi hóa cải thiện kết quả nhận thức (g = 0,49), động lực (g = 0,36) và hành vi học (g = 0,25). Vì vậy điểm ở đây chỉ là lớp phụ, phần chính là bài thực hành.',
      en: 'A meta-analysis finds gamification improves cognitive (g = 0.49), motivational (g = 0.36) and behavioural (g = 0.25) learning outcomes. Points here are therefore a thin layer; the hands-on lessons do the work.',
      zh: '一项元分析发现，游戏化可改善认知（g = 0.49）、动机（g = 0.36）与行为（g = 0.25）学习成果。因此积分只是辅助，核心仍是动手实践。',
    },
    source: 'Sailer & Homner (2020), Educational Psychology Review',
    url: 'https://doi.org/10.1007/s10648-019-09498-w',
  },
  {
    title: { vi: 'Thưởng quá tay làm giảm hứng thú học', en: 'Over-rewarding can dull interest', zh: '过度奖励会削弱兴趣' },
    body: {
      vi: 'Phần thưởng vật chất báo trước có thể làm giảm động lực tự thân. Do đó huy hiệu không kèm điểm, chỉ lệnh giả lập đầu tiên trong ngày được thưởng, và thu hoạch có trần.',
      en: 'Expected tangible rewards can undermine intrinsic motivation. So badges carry no points, only the first paper trade of the day is rewarded, and harvesting is capped.',
      zh: '预先告知的物质奖励可能削弱内在动机。因此徽章不附带积分，每天只有首笔模拟交易有奖励，收获也设有上限。',
    },
    source: 'Deci, Koestner & Ryan (1999), Psychological Bulletin',
    url: 'https://pubmed.ncbi.nlm.nih.gov/10589297/',
  },
  {
    title: { vi: 'Lỡ một ngày không nên mất hết', en: 'One missed day should not wipe you out', zh: '错过一天不该前功尽弃' },
    body: {
      vi: 'Duolingo cho biết khi cho phép giữ tối đa hai thẻ bảo vệ chuỗi, số người học mỗi ngày tăng 0,38%. Trung tâm cũng tặng một thẻ giữ chuỗi sau mỗi 7 ngày, giữ tối đa hai thẻ.',
      en: 'Duolingo reports that allowing up to two streak freezes raised daily active learners by 0.38%. This hub also grants one freeze card every 7 days, holding at most two.',
      zh: 'Duolingo 称，允许最多持有两张连胜保护卡后，每日活跃学习者增加了 0.38%。本中心同样每 7 天赠送一张保护卡，最多持有两张。',
    },
    source: 'Duolingo Blog (2022)',
    url: 'https://blog.duolingo.com/how-duolingo-streak-builds-habit',
  },
];

/* ─────────────── FAQ ─────────────── */

export const HUB_FAQ: { q: Tri; a: Tri }[] = [
  {
    q: { vi: 'VNE Points có đổi ra tiền được không?', en: 'Can VNE Points be exchanged for money?', zh: 'VNE 积分可以兑换现金吗？' },
    a: {
      vi: 'Không. VNE Points là điểm học tập nội bộ, dùng để mở khóa sách, khóa học, AI Skills và chơi các sàn mô phỏng. Trang không thu tiền, không trả tiền và không bán điểm.',
      en: 'No. VNE Points are internal learning points used to unlock books, courses and AI Skills and to play the simulated exchanges. The site takes no money, pays no money and sells no points.',
      zh: '不可以。VNE 积分是站内学习积分，用于解锁图书、课程、AI Skills 以及参与模拟交易所。本站不收费、不付款，也不出售积分。',
    },
  },
  {
    q: { vi: 'Tôi có cần tài khoản không?', en: 'Do I need an account?', zh: '需要注册账户吗？' },
    a: {
      vi: 'Không bắt buộc. Tiến độ được lưu trên trình duyệt đang dùng. Đăng nhập thì điểm, chuỗi điểm danh và tài nguyên đã mở được lưu trên máy chủ; tiến độ bài học và danh mục giả lập vẫn nằm trên thiết bị.',
      en: 'No. Progress is stored in the browser you use. When you sign in, points, check-in streak and unlocked items are saved on the server; lesson progress and the paper portfolio stay on your device.',
      zh: '不是必需的。进度保存在当前浏览器中。登录后，积分、签到连胜与已解锁内容会保存到服务器；课程进度与模拟组合仍保存在本设备。',
    },
  },
  {
    q: { vi: 'Lỡ một ngày thì chuỗi học có mất không?', en: 'Do I lose my streak if I miss a day?', zh: '错过一天会失去连胜吗？' },
    a: {
      vi: 'Cứ 7 ngày liên tiếp bạn nhận một thẻ giữ chuỗi, giữ tối đa hai thẻ. Khi lỡ một ngày, thẻ tự dùng và chuỗi được giữ. Hết thẻ thì chuỗi bắt đầu lại. Ngày tính theo giờ Việt Nam.',
      en: 'Every 7 consecutive days earns a freeze card, up to two. A missed day uses one automatically and keeps the streak. With no cards left the streak restarts. Days follow Vietnam time.',
      zh: '每连续 7 天获得一张保护卡，最多两张。错过一天时自动使用一张并保留连胜；没有保护卡则重新开始。日期按越南时间计算。',
    },
  },
  {
    q: { vi: 'Giá trong danh mục giả lập lấy từ đâu?', en: 'Where do the paper-portfolio prices come from?', zh: '模拟组合的价格来自哪里？' },
    a: {
      vi: 'Bitcoin và Cardano theo Binance quy đổi sang tiền Việt, vàng theo bảng giá SJC (bán ra theo giá mua vào của SJC), quỹ VN30 theo mã E1VFVN30 trên HOSE. Khi không lấy được giá thật, trang tạm khóa đặt lệnh thay vì dùng giá mẫu.',
      en: 'Bitcoin and Cardano follow Binance converted to dong, gold follows the SJC board (you sell at the SJC buying price), and the VN30 fund follows E1VFVN30 on HOSE. When no real price is available, trading pauses instead of using sample prices.',
      zh: '比特币与 Cardano 采用 Binance 价格并换算为越南盾，黄金采用 SJC 牌价（卖出按 SJC 回购价），VN30 基金采用 HOSE 的 E1VFVN30。无法获取真实价格时会暂停交易，而不会使用示例价格。',
    },
  },
  {
    q: { vi: 'Đây có phải lời khuyên đầu tư không?', en: 'Is this investment advice?', zh: '这是投资建议吗？' },
    a: {
      vi: 'Không. Mọi giao dịch đều giả lập để học cách tính rủi ro, phí và phân bổ vốn. Kết quả trên tiền ảo không cho biết kết quả với tiền thật.',
      en: 'No. All trades are simulated so you can learn about risk, fees and allocation. Results with virtual cash say nothing about results with real money.',
      zh: '不是。所有交易均为模拟，用于学习风险、费用与资金配置。虚拟资金的结果不代表真实资金的结果。',
    },
  },
];
