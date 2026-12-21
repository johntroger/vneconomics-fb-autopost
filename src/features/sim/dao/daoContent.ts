/**
 * Nội dung tĩnh của Phòng Thí nghiệm DAO & DRep (/mo-phong/dao-drep/): 7 bài, câu đố, FAQ,
 * mốc lịch sử quản trị Cardano, vụ tấn công quản trị có thật, số liệu dự phòng.
 * Văn bản 3 ngôn ngữ VI / EN / ZH.
 * Danh sách slug phải khớp api/ssr_render.php (khối 4d2) và api/sitemap.php (tests/dao_lab.test.mjs kiểm).
 */
import type { GovActionKind } from './daoModels.ts';

export interface Tri {
  vi: string;
  en: string;
  zh: string;
}

export type DaoModuleId = 'basics' | 'drep' | 'cip1694' | 'lifecycle' | 'treasury' | 'attacks' | 'parliament';

export interface DaoModuleMeta {
  id: DaoModuleId;
  slug: string;
  title: Tri;
  summary: Tri;
  minutes: number;
}

export const DAO_BASE = '/mo-phong/dao-drep/';

export const DAO_MODULES: DaoModuleMeta[] = [
  {
    id: 'basics',
    slug: 'dao-va-luat-bieu-quyet',
    minutes: 8,
    title: { vi: 'DAO và các luật biểu quyết', en: 'DAOs and voting rules', zh: 'DAO 与投票规则' },
    summary: {
      vi: 'Cùng một cuộc bỏ phiếu nhưng đổi luật (theo token, một người một phiếu, bậc hai) là đổi kết quả. Đo độ tập trung bằng Gini và hệ số Nakamoto.',
      en: 'Same vote, different rule (token-weighted, one person one vote, quadratic), different outcome. Measure concentration with Gini and the Nakamoto coefficient.',
      zh: '同一场投票，换一种规则（按代币、一人一票、二次方投票）结果就不同。用基尼系数和中本聪系数衡量集中度。',
    },
  },
  {
    id: 'drep',
    slug: 'uy-quyen-drep',
    minutes: 8,
    title: { vi: 'Ủy quyền và DRep', en: 'Delegation and DReps', zh: '委托与 DRep' },
    summary: {
      vi: 'Người giữ ADA ủy quyền phiếu cho Đại diện (DRep) mà không mất quyền sở hữu. Thử chọn DRep, Always Abstain, Always No Confidence và xem DRep "ngủ quên" bị loại ra sao.',
      en: 'ADA holders delegate their vote to a representative (DRep) without giving up custody. Pick DReps, try Always Abstain and Always No Confidence, and see how dormant DReps drop out.',
      zh: 'ADA 持有者把投票权委托给代表（DRep），而无需交出资产。选择 DRep，试试“始终弃权”和“始终不信任”，看看不活跃的 DRep 如何被排除。',
    },
  },
  {
    id: 'cip1694',
    slug: 'ba-co-quan-cip-1694',
    minutes: 10,
    title: { vi: 'Ba cơ quan và ngưỡng phê chuẩn CIP-1694', en: 'Three bodies and CIP-1694 thresholds', zh: '三方机构与 CIP-1694 批准门槛' },
    summary: {
      vi: 'DRep, nhà vận hành pool (SPO) và Ủy ban Hiến pháp cùng kiểm soát 7 loại hành động. Bộ kiểm phiếu đúng luật: phiếu trắng, người không bỏ phiếu và DRep mặc định được tính thế nào.',
      en: 'DReps, stake pool operators (SPOs) and the Constitutional Committee jointly control 7 action types. A rule-exact tally: how abstentions, non-voters and the default DReps are counted.',
      zh: 'DRep、权益池运营者（SPO）与宪法委员会共同把关 7 类治理行动。按规则精确计票：弃权、未投票者和默认 DRep 如何计算。',
    },
  },
  {
    id: 'lifecycle',
    slug: 'vong-doi-de-xuat',
    minutes: 8,
    title: { vi: 'Vòng đời một đề xuất: cọc, epoch, ban hành', en: 'Life of a proposal: deposit, epochs, enactment', zh: '提案的生命周期：押金、纪元与生效' },
    summary: {
      vi: 'Cọc 100.000 ADA, 6 epoch để bỏ phiếu, phê chuẩn ở ranh giới epoch, ban hành epoch sau. Thứ tự ưu tiên, hành động trì hoãn và hai đề xuất tranh nhau một "hành động trước".',
      en: 'A 100,000 ADA deposit, 6 epochs to vote, ratification at the epoch boundary, enactment one epoch later. Priority order, delaying actions and two proposals racing for the same previous action.',
      zh: '10 万 ADA 押金、6 个纪元投票期、在纪元边界批准、下一纪元生效。优先顺序、延迟类行动，以及两个提案争夺同一“前序行动”。',
    },
  },
  {
    id: 'treasury',
    slug: 'ngan-kho-ngan-sach',
    minutes: 9,
    title: { vi: 'Ngân khố và ngân sách cộng đồng', en: 'Treasury and the community budget', zh: '国库与社区预算' },
    summary: {
      vi: 'Tiền vào ngân khố từ đâu (ρ, τ, phí giao dịch), dự phóng nhiều năm, và tự phân bổ ngân sách trong Giới hạn Thay đổi Ròng như một DRep thật.',
      en: 'Where treasury money comes from (ρ, τ, fees), a multi-year projection, and allocating a budget within the Net Change Limit like a real DRep.',
      zh: '国库资金从哪里来（ρ、τ、交易费）、多年预测，并像真正的 DRep 一样在净变动上限内分配预算。',
    },
  },
  {
    id: 'attacks',
    slug: 'tan-cong-quan-tri',
    minutes: 8,
    title: { vi: 'Tấn công quản trị và cách phòng thủ', en: 'Governance attacks and defences', zh: '治理攻击与防御' },
    summary: {
      vi: 'Beanstalk mất 182 triệu USD vì một khoản vay chớp nhoáng. Tính chi phí chiếm đa số của một DAO và xem ảnh chụp số dư, khóa thời gian, Ủy ban Hiến pháp chặn được gì.',
      en: 'Beanstalk lost $182M to a single flash loan. Compute what it costs to capture a DAO and see what balance snapshots, timelocks and a Constitutional Committee stop.',
      zh: 'Beanstalk 因一笔闪电贷损失 1.82 亿美元。计算控制一个 DAO 的成本，看看余额快照、时间锁和宪法委员会能挡住什么。',
    },
  },
  {
    id: 'parliament',
    slug: 'nghi-truong-mo-phong',
    minutes: 10,
    title: { vi: 'Nghị trường mô phỏng: bỏ phiếu và đệ trình', en: 'Simulated parliament: vote and propose', zh: '模拟议会：投票与提案' },
    summary: {
      vi: 'Đóng vai DRep: đọc đề xuất, bỏ phiếu Có / Không / Trắng kèm lý do CIP-100, đệ trình hành động mới. Ghi nhận bằng giao dịch testnet 0 đồng và nhận điểm VNE.',
      en: 'Play a DRep: read proposals, vote Yes / No / Abstain with a CIP-100 rationale and submit new actions. Each one is recorded with a free testnet transaction and earns VNE points.',
      zh: '扮演 DRep：阅读提案，附 CIP-100 理由投赞成/反对/弃权，并提交新行动。每次操作都以免费测试网交易记录，并获得 VNE 积分。',
    },
  },
];

export function moduleBySlug(slug: string | undefined | null): DaoModuleMeta | undefined {
  if (!slug) return undefined;
  return DAO_MODULES.find((m) => m.slug === slug);
}

export function moduleIndex(id: DaoModuleId): number {
  return DAO_MODULES.findIndex((m) => m.id === id);
}

/* ───────────────────────────── Loại hành động ───────────────────────────── */

export const GOV_KIND_LABEL: Record<GovActionKind, Tri> = {
  NoConfidence: { vi: 'Bất tín nhiệm Ủy ban', en: 'Motion of no confidence', zh: '不信任动议' },
  UpdateCommittee: { vi: 'Cập nhật Ủy ban Hiến pháp', en: 'Update committee', zh: '更新宪法委员会' },
  NewConstitution: { vi: 'Hiến pháp mới / sửa Hiến pháp', en: 'New constitution', zh: '新宪法 / 修宪' },
  HardFork: { vi: 'Khởi động hard fork', en: 'Hard fork initiation', zh: '发起硬分叉' },
  ParameterChange: { vi: 'Thay đổi tham số giao thức', en: 'Protocol parameter change', zh: '协议参数变更' },
  TreasuryWithdrawal: { vi: 'Rút tiền ngân khố', en: 'Treasury withdrawal', zh: '国库提款' },
  Info: { vi: 'Hành động thông tin (thăm dò)', en: 'Info action (signal)', zh: '信息行动（意向）' },
};

export const GOV_KIND_EXAMPLE: Record<GovActionKind, Tri> = {
  NoConfidence: { vi: 'Cộng đồng mất niềm tin vào Ủy ban Hiến pháp và giải tán ủy ban hiện tại.', en: 'The community loses trust in the Constitutional Committee and dissolves it.', zh: '社区对宪法委员会失去信任并将其解散。' },
  UpdateCommittee: { vi: 'Bầu thành viên mới, đổi nhiệm kỳ hoặc đổi tỷ lệ phiếu cần thiết của Ủy ban.', en: 'Elect new members, change terms or change the committee quorum.', zh: '选举新成员、调整任期或修改委员会法定比例。' },
  NewConstitution: { vi: 'Sửa văn bản Hiến pháp hoặc đổi script bảo vệ (guardrails).', en: 'Amend the constitution text or replace the guardrails script.', zh: '修改宪法文本或更换护栏脚本。' },
  HardFork: { vi: 'Nâng phiên bản giao thức, ví dụ hard fork Plomin 29/1/2025.', en: 'Bump the protocol version, e.g. the Plomin hard fork on 29 January 2025.', zh: '升级协议版本，例如 2025 年 1 月 29 日的 Plomin 硬分叉。' },
  ParameterChange: { vi: 'Đổi phí giao dịch, kích thước khối, mức cọc, chi phí script Plutus...', en: 'Change fees, block size, deposits, Plutus script costs...', zh: '修改交易费、区块大小、押金、Plutus 脚本成本等。' },
  TreasuryWithdrawal: { vi: 'Chi ngân khố cho dự án: SDK, kiểm toán, sự kiện, nghiên cứu...', en: 'Fund projects from the treasury: SDKs, audits, events, research...', zh: '用国库资助项目：SDK、审计、活动、研究等。' },
  Info: { vi: 'Thăm dò ý kiến, không thay đổi gì trên chuỗi; ví dụ khung quy trình ngân sách 2026.', en: 'A poll that changes nothing on chain; e.g. the 2026 budget process framework.', zh: '只做意向调查、不改变链上状态；例如 2026 年预算流程框架。' },
};

/* ───────────────────────────── Mốc lịch sử ───────────────────────────── */

export interface Milestone {
  date: string;
  title: Tri;
  detail: Tri;
}

export const CARDANO_GOV_MILESTONES: Milestone[] = [
  {
    date: '2024-09-01',
    title: { vi: 'Hard fork Chang', en: 'Chang hard fork', zh: 'Chang 硬分叉' },
    detail: { vi: 'Mở kỷ nguyên Conway (CIP-1694), giai đoạn khởi động: Ủy ban Hiến pháp tạm thời và SPO bỏ phiếu, DRep đăng ký và nhận ủy quyền.', en: 'Opened the Conway era (CIP-1694) in a bootstrap phase: an interim Constitutional Committee and SPOs vote while DReps register and gather delegation.', zh: '开启 Conway 纪元（CIP-1694）引导期：临时宪法委员会与 SPO 投票，DRep 注册并获得委托。' },
  },
  {
    date: '2025-01-29',
    title: { vi: 'Hard fork Plomin', en: 'Plomin hard fork', zh: 'Plomin 硬分叉' },
    detail: { vi: 'Quản trị đầy đủ: DRep chính thức bỏ phiếu cho mọi loại hành động, rút ngân khố được bật.', en: 'Full governance: DReps vote on every action type and treasury withdrawals are enabled.', zh: '完整治理：DRep 可对所有类型行动投票，开放国库提款。' },
  },
  {
    date: '2025-02',
    title: { vi: 'Hiến pháp Cardano có hiệu lực', en: 'Cardano Constitution in force', zh: 'Cardano 宪法生效' },
    detail: { vi: 'Văn bản soạn qua hội nghị Buenos Aires (12/2024) được DRep và Ủy ban phê chuẩn trên chuỗi.', en: 'Drafted at the Buenos Aires convention (December 2024), ratified on chain by DReps and the committee.', zh: '于布宜诺斯艾利斯大会（2024 年 12 月）起草，经 DRep 与委员会链上批准。' },
  },
  {
    date: '2026-01-24',
    title: { vi: 'Hiến pháp sửa đổi (79% ủng hộ)', en: 'Amended constitution (79% support)', zh: '修订宪法（79% 支持）' },
    detail: { vi: 'Bắt buộc liên kết bất biến cho tài liệu ngoài chuỗi; bỏ "hành động thông tin ngân sách", mỗi khoản rút ngân khố phải tự đầy đủ.', en: 'Mandatory immutable links for off-chain documents; "budget info actions" dropped, so each treasury withdrawal must be self-contained.', zh: '链下文件须使用不可变链接；取消“预算信息行动”，每笔国库提款须自成一体。' },
  },
  {
    date: '2026-04-04',
    title: { vi: 'Khung quy trình ngân sách 2026', en: '2026 budget process framework', zh: '2026 年预算流程框架' },
    detail: { vi: 'Hành động thông tin được DRep ủng hộ áp đảo: đề xuất tối thiểu 100.000 ADA, cần ≥67% quyền DRep tham gia ở vòng tư vấn trước khi lên chuỗi.', en: 'An info action backed by a DRep supermajority: 100,000 ADA minimum ask, at least 67% of participating DRep stake in the advisory round before going on chain.', zh: '获 DRep 绝对多数支持的信息行动：最低申请 10 万 ADA，链上提交前须在咨询轮获参与 DRep 权益 ≥67%。' },
  },
  {
    date: '2026-12-22',
    title: { vi: 'Sửa Hiến pháp cho kỷ nguyên Dijkstra', en: 'Constitution amendment for the Dijkstra era', zh: '为 Dijkstra 纪元修宪' },
    detail: { vi: 'Đề xuất "Cardano Blockchain Ecosystem Constitution 3" thêm rào chắn cho 15 tham số mới; chỉ DRep và Ủy ban bỏ phiếu, SPO không bỏ phiếu loại này.', en: 'The "Cardano Blockchain Ecosystem Constitution 3" proposal adds guardrails for 15 new parameters; only DReps and the committee vote, SPOs do not vote on this type.', zh: '“Cardano 区块链生态宪法第 3 版”提案为 15 个新参数设置护栏；仅 DRep 与委员会投票，SPO 不参与此类投票。' },
  },
];

/* ───────────────────────────── Vụ tấn công có thật ───────────────────────────── */

export interface AttackCase {
  id: string;
  year: number;
  name: string;
  lossUsd: string;
  how: Tri;
  lesson: Tri;
}

export const ATTACK_CASES: AttackCase[] = [
  {
    id: 'the-dao',
    year: 2016,
    name: 'The DAO',
    lossUsd: '~60M',
    how: { vi: 'Lỗi gọi lại (reentrancy) trong hợp đồng cho phép rút lặp khoảng 3,6 triệu ETH.', en: 'A reentrancy bug let the attacker withdraw repeatedly, about 3.6 million ETH.', zh: '重入漏洞让攻击者反复提取，约 360 万 ETH。' },
    lesson: { vi: 'Ethereum hard fork để hoàn tiền, phe phản đối giữ chuỗi cũ thành Ethereum Classic. Quản trị cũng là chuyện mã nguồn.', en: 'Ethereum hard-forked to refund; opponents kept the old chain as Ethereum Classic. Governance is also about code.', zh: '以太坊硬分叉退款，反对者保留旧链成为以太坊经典。治理同样关乎代码。' },
  },
  {
    id: 'build',
    year: 2022,
    name: 'Build Finance DAO',
    lossUsd: '~0.47M',
    how: { vi: 'Kẻ tấn công gom đủ token BUILD để tự thông qua đề xuất trao cho mình quyền đúc token và kho bạc, khi gần như không ai theo dõi.', en: 'The attacker gathered enough BUILD to pass a proposal giving itself minting and treasury control while almost nobody was watching.', zh: '攻击者在几乎无人关注时凑够 BUILD 代币，通过提案获得铸币与金库控制权。' },
    lesson: { vi: 'Tỷ lệ đi bầu thấp làm chi phí chiếm quyền rất rẻ. Cần túc số và người canh gác.', en: 'Low turnout makes capture cheap. Quorums and watchers matter.', zh: '投票率低让夺权成本极低，需要法定人数与监督者。' },
  },
  {
    id: 'beanstalk',
    year: 2022,
    name: 'Beanstalk',
    lossUsd: '~182M',
    how: { vi: 'Vay chớp nhoáng khoảng 1 tỷ USD, đổi thành quyền biểu quyết ~67%, dùng hàm emergencyCommit thông qua đề xuất chuyển hết tài sản, trả nợ, tất cả trong một giao dịch.', en: 'A ~$1B flash loan turned into ~67% voting power, emergencyCommit passed a proposal sending out all assets, and the loan was repaid, all in one transaction.', zh: '约 10 亿美元闪电贷换得约 67% 投票权，通过 emergencyCommit 执行转走全部资产的提案并还款，全部在一笔交易内完成。' },
    lesson: { vi: 'Phải chụp số dư trước khi mở phiếu và có khóa thời gian trước khi thực thi.', en: 'Snapshot balances before voting opens and add a timelock before execution.', zh: '投票开始前须快照余额，执行前须设时间锁。' },
  },
  {
    id: 'mango',
    year: 2022,
    name: 'Mango Markets',
    lossUsd: '~110M',
    how: { vi: 'Thao túng giá MNGO để vay rút kho, rồi dùng chính token chiếm được bỏ phiếu cho mình giữ khoảng 47 triệu USD như "tiền thưởng".', en: 'Manipulated the MNGO price to drain loans, then used the captured tokens to vote that ~$47M be kept as a "bounty".', zh: '操纵 MNGO 价格掏空借贷池，再用获得的代币投票，让自己保留约 4700 万美元作为“赏金”。' },
    lesson: { vi: 'Biểu quyết hợp lệ về kỹ thuật vẫn có thể là hành vi gian lận; tòa án Mỹ đã khởi tố.', en: 'A technically valid vote can still be fraud; US prosecutors brought charges.', zh: '技术上有效的投票仍可能构成欺诈，美国检方已提起诉讼。' },
  },
  {
    id: 'tornado',
    year: 2023,
    name: 'Tornado Cash DAO',
    lossUsd: '~1M+',
    how: { vi: 'Đề xuất có mã ẩn tự cấp cho kẻ tấn công 1,2 triệu phiếu giả, chiếm toàn quyền DAO; sau đó kẻ tấn công tự đề xuất trả lại.', en: 'A proposal with hidden code granted the attacker 1.2 million fake votes and full control; the attacker later proposed to give it back.', zh: '带隐藏代码的提案给攻击者 120 万张假票并夺得全部控制权；攻击者随后自行提议归还。' },
    lesson: { vi: 'Đọc mã đề xuất chứ không chỉ đọc mô tả. Phiếu bầu cần lý do và kiểm toán.', en: 'Read the proposal code, not just its description. Votes need rationale and review.', zh: '要读提案代码而非仅看描述，投票需要理由与审查。' },
  },
  {
    id: 'compound',
    year: 2024,
    name: 'Compound (đề xuất 289)',
    lossUsd: '~24M (đã thỏa thuận)',
    how: { vi: 'Một nhóm cá voi gom COMP, thông qua đề xuất chuyển 499.000 COMP vào kho do nhóm kiểm soát với tỷ lệ đi bầu thấp; sau đó hai bên thỏa thuận rút lại.', en: 'A whale group accumulated COMP and passed a low-turnout proposal moving 499,000 COMP into a vault it controlled; a settlement later reversed it.', zh: '巨鲸团体囤积 COMP，在低投票率下通过把 49.9 万 COMP 转入其控制金库的提案，后经和解撤回。' },
    lesson: { vi: 'Ủy quyền chủ động và người đại diện tích cực là hàng rào tốt nhất.', en: 'Active delegation and engaged delegates are the best defence.', zh: '积极委托与尽责的代表是最好的防线。' },
  },
];

/* ───────────────────────────── DAO tiêu biểu ───────────────────────────── */

export interface DaoExample {
  name: string;
  model: Tri;
  note: Tri;
}

export const DAO_EXAMPLES: DaoExample[] = [
  {
    name: 'Cardano (CIP-1694)',
    model: { vi: 'On-chain, ba cơ quan', en: 'On-chain, three bodies', zh: '链上、三方机构' },
    note: { vi: 'DRep + SPO + Ủy ban Hiến pháp; kết quả tự thực thi trên sổ cái.', en: 'DReps + SPOs + Constitutional Committee; results execute on the ledger.', zh: 'DRep + SPO + 宪法委员会；结果在账本上自动执行。' },
  },
  {
    name: 'Uniswap',
    model: { vi: 'Governor + Snapshot', en: 'Governor + Snapshot', zh: 'Governor + Snapshot' },
    note: { vi: 'Thăm dò trên Snapshot (không tốn phí), bỏ phiếu ràng buộc qua hợp đồng Governor có túc số và khóa thời gian.', en: 'Signal on Snapshot (gasless), binding votes through a Governor contract with a quorum and timelock.', zh: '先在 Snapshot 上免 gas 意向投票，再通过带法定人数与时间锁的 Governor 合约正式表决。' },
  },
  {
    name: 'Optimism',
    model: { vi: 'Lưỡng viện', en: 'Bicameral', zh: '两院制' },
    note: { vi: 'Token House (theo token) và Citizens\' House (một người một phiếu) cân bằng nhau.', en: 'A Token House (token-weighted) balanced by a Citizens\' House (one person one vote).', zh: '代币院（按代币）与公民院（一人一票）相互制衡。' },
  },
  {
    name: 'Gitcoin',
    model: { vi: 'Tài trợ bậc hai', en: 'Quadratic funding', zh: '二次方资助' },
    note: { vi: 'Nhiều người góp nhỏ được nhân hệ số lớn hơn vài người góp lớn; cần chống Sybil bằng xác minh danh tính.', en: 'Many small backers outweigh a few large ones; needs Sybil resistance through identity checks.', zh: '众多小额支持者的权重超过少数大户；需通过身份验证抵御女巫攻击。' },
  },
];

/* ───────────────────────────── Câu đố ───────────────────────────── */

export interface TriQuizItem {
  q: Tri;
  options: Tri[];
  correct: number;
  why: Tri;
}

export const DAO_QUIZZES: Record<DaoModuleId, TriQuizItem[]> = {
  basics: [
    {
      q: { vi: 'Hệ số Nakamoto bằng 3 nghĩa là gì?', en: 'What does a Nakamoto coefficient of 3 mean?', zh: '中本聪系数为 3 意味着什么？' },
      options: [
        { vi: 'Chỉ cần 3 ví lớn nhất gộp lại là nắm quá nửa quyền biểu quyết', en: 'The 3 largest wallets together control more than half the votes', zh: '最大的 3 个钱包合计控制过半投票权' },
        { vi: 'DAO có đúng 3 thành viên', en: 'The DAO has exactly 3 members', zh: 'DAO 恰好有 3 名成员' },
      ],
      correct: 0,
      why: { vi: 'Hệ số càng nhỏ, càng ít người cần thông đồng để quyết định thay cả cộng đồng.', en: 'The smaller it is, the fewer parties need to collude to decide for everyone.', zh: '数值越小，只需越少的人勾结就能替所有人做决定。' },
    },
    {
      q: { vi: 'Bỏ phiếu bậc hai: muốn có 10 phiếu cho một đề xuất bạn phải bỏ ra bao nhiêu tín dụng?', en: 'Quadratic voting: how many credits do 10 votes on one proposal cost?', zh: '二次方投票：在一个提案上投 10 票需要多少积分？' },
      options: [
        { vi: '10', en: '10', zh: '10' },
        { vi: '100', en: '100', zh: '100' },
      ],
      correct: 1,
      why: { vi: 'Chi phí là bình phương số phiếu, nên người giàu khó áp đảo, nhưng họ có thể chia tài sản ra nhiều ví giả (Sybil).', en: 'Cost is the square of the votes, so the rich cannot dominate cheaply, unless they split funds across fake wallets (Sybil).', zh: '成本是票数的平方，富人难以廉价主导，除非把资金拆到多个假钱包（女巫攻击）。' },
    },
    {
      q: { vi: 'Túc số (quorum) dùng để chống điều gì?', en: 'What is a quorum meant to prevent?', zh: '法定人数是为了防止什么？' },
      options: [
        { vi: 'Một nhóm nhỏ thông qua đề xuất khi gần như không ai đi bầu', en: 'A small group passing a proposal when almost nobody votes', zh: '几乎无人投票时由一小群人通过提案' },
        { vi: 'Phí gas quá cao', en: 'High gas fees', zh: 'Gas 费过高' },
      ],
      correct: 0,
      why: { vi: 'Không có túc số, 1% cung đi bầu cũng đủ quyết định; Build Finance DAO mất kho vì vậy.', en: 'Without a quorum, 1% of supply can decide; Build Finance DAO lost its treasury this way.', zh: '没有法定人数，1% 的供应量就能决定一切；Build Finance DAO 就是这样失去金库的。' },
    },
  ],
  drep: [
    {
      q: { vi: 'Khi ủy quyền cho một DRep, ADA của bạn…', en: 'When you delegate to a DRep, your ADA…', zh: '委托给 DRep 后，你的 ADA……' },
      options: [
        { vi: 'Vẫn nằm trong ví bạn, tiêu được bất cứ lúc nào', en: 'Stays in your wallet and can be spent any time', zh: '仍在你的钱包中，可随时使用' },
        { vi: 'Bị khóa trong hợp đồng của DRep', en: 'Is locked in the DRep\'s contract', zh: '被锁定在 DRep 的合约里' },
      ],
      correct: 0,
      why: { vi: 'Ủy quyền chỉ gắn quyền biểu quyết, không chuyển tài sản, và đổi DRep bất cứ lúc nào.', en: 'Delegation only assigns voting power, never custody, and you can switch DReps at any time.', zh: '委托只分配投票权，不转移资产，且可随时更换 DRep。' },
    },
    {
      q: { vi: 'Ủy quyền cho "Always Abstain" thì quyền biểu quyết của bạn…', en: 'Delegating to "Always Abstain" means your stake…', zh: '委托给“始终弃权”意味着你的权益……' },
      options: [
        { vi: 'Bị loại khỏi mẫu số, không ủng hộ cũng không phản đối', en: 'Is removed from the denominator, neither for nor against', zh: '从分母中剔除，既不支持也不反对' },
        { vi: 'Tính như phiếu "Không"', en: 'Counts as a "No"', zh: '算作“反对”' },
      ],
      correct: 0,
      why: { vi: 'Always No Confidence thì khác: tính "Có" khi bỏ phiếu bất tín nhiệm Ủy ban và "Không" với mọi loại khác.', en: 'Always No Confidence differs: it counts "Yes" on a no-confidence motion and "No" on everything else.', zh: '“始终不信任”不同：在不信任动议上算“赞成”，其他行动都算“反对”。' },
    },
    {
      q: { vi: 'DRep không bỏ phiếu hay cập nhật gì trong 20 epoch (~100 ngày) sẽ…', en: 'A DRep that does nothing for 20 epochs (~100 days)…', zh: 'DRep 在 20 个纪元（约 100 天）内毫无动作会……' },
      options: [
        { vi: 'Bị coi là không hoạt động, quyền biểu quyết không còn được tính', en: 'Becomes inactive and its stake stops counting', zh: '被视为不活跃，其权益不再计入' },
        { vi: 'Bị phạt mất cọc 500 ADA', en: 'Loses its 500 ADA deposit', zh: '被罚没 500 ADA 押金' },
      ],
      correct: 0,
      why: { vi: 'Không có phạt cọc; chỉ cần bỏ phiếu hoặc cập nhật lại là hoạt động trở lại. Cơ chế này giữ mẫu số không bị phình bởi phiếu "ngủ".', en: 'No slashing; one vote or update makes it active again. This keeps dormant stake from inflating the denominator.', zh: '没有罚没；投一次票或更新即可恢复活跃。该机制防止沉睡权益扩大分母。' },
    },
  ],
  cip1694: [
    {
      q: { vi: 'Rút tiền ngân khố cần những cơ quan nào đồng ý?', en: 'Which bodies must approve a treasury withdrawal?', zh: '国库提款需要哪些机构批准？' },
      options: [
        { vi: 'DRep (67%) và Ủy ban Hiến pháp (2/3)', en: 'DReps (67%) and the Constitutional Committee (2/3)', zh: 'DRep（67%）与宪法委员会（2/3）' },
        { vi: 'Cả ba cơ quan, mỗi cơ quan 51%', en: 'All three bodies at 51% each', zh: '三方机构各 51%' },
      ],
      correct: 0,
      why: { vi: 'SPO không bỏ phiếu rút ngân khố. SPO chỉ tham gia bất tín nhiệm, cập nhật Ủy ban, hard fork, tham số nhóm bảo mật và hành động thông tin.', en: 'SPOs do not vote on withdrawals. They vote on no-confidence, committee updates, hard forks, security-group parameters and info actions.', zh: 'SPO 不对提款投票，只参与不信任动议、委员会更新、硬分叉、安全组参数和信息行动。' },
    },
    {
      q: { vi: 'DRep đang hoạt động nhưng không bỏ phiếu cho một đề xuất thì được tính là…', en: 'An active DRep that does not vote on a proposal counts as…', zh: '活跃但未对提案投票的 DRep 算作……' },
      options: [
        { vi: 'Phiếu "Không"', en: 'A "No"', zh: '“反对”' },
        { vi: 'Phiếu trắng', en: 'An abstention', zh: '弃权' },
      ],
      correct: 0,
      why: { vi: 'Vì vậy đề xuất cần sự ủng hộ chủ động: im lặng là phản đối. Chỉ phiếu trắng thật sự mới bị loại khỏi mẫu số.', en: 'So proposals need active support: silence is opposition. Only a real abstention leaves the denominator.', zh: '因此提案需要主动支持：沉默即反对。只有真正弃权才会从分母中剔除。' },
    },
    {
      q: { vi: 'Hành động thông tin (Info) có ngưỡng 100%. Điều đó nghĩa là…', en: 'Info actions have a 100% threshold. That means…', zh: '信息行动门槛为 100%，这意味着……' },
      options: [
        { vi: 'Không bao giờ được phê chuẩn, chỉ ghi nhận ý kiến rồi hết hạn', en: 'They are never ratified; they record sentiment and expire', zh: '永远不会被批准，只记录意见后到期' },
        { vi: 'Cần mọi người bỏ phiếu Có mới chi tiền', en: 'Everyone must vote Yes before money is spent', zh: '须所有人赞成才能拨款' },
      ],
      correct: 0,
      why: { vi: 'Info không thay đổi gì trên chuỗi; tỷ lệ ủng hộ là tín hiệu để cộng đồng hành động ngoài chuỗi.', en: 'Info changes nothing on chain; the support level is a signal for off-chain action.', zh: '信息行动不改变链上状态，支持率只是供链下行动参考的信号。' },
    },
  ],
  lifecycle: [
    {
      q: { vi: 'Cọc 100.000 ADA của một đề xuất bị hết hạn sẽ…', en: 'The 100,000 ADA deposit of an expired proposal is…', zh: '过期提案的 10 万 ADA 押金会……' },
      options: [
        { vi: 'Được trả lại địa chỉ hoàn cọc', en: 'Returned to the deposit return address', zh: '退回押金退还地址' },
        { vi: 'Chuyển vào ngân khố', en: 'Sent to the treasury', zh: '转入国库' },
      ],
      correct: 0,
      why: { vi: 'Cọc được trả khi đề xuất được ban hành, hết hạn hoặc bị loại. Cọc cao để chống spam, không phải để phạt.', en: 'It comes back on enactment, expiry or drop. The high deposit is anti-spam, not a penalty.', zh: '提案生效、过期或被丢弃时押金都会退还。高押金是为防垃圾提案，而非惩罚。' },
    },
    {
      q: { vi: 'Đề xuất được phê chuẩn ở cuối epoch 600 thì có hiệu lực khi nào?', en: 'A proposal ratified at the end of epoch 600 takes effect when?', zh: '在第 600 纪元末批准的提案何时生效？' },
      options: [
        { vi: 'Ở ranh giới bắt đầu epoch 601', en: 'At the boundary that starts epoch 601', zh: '在第 601 纪元开始的边界' },
        { vi: 'Ngay lập tức trong epoch 600', en: 'Immediately during epoch 600', zh: '在第 600 纪元内立即生效' },
      ],
      correct: 0,
      why: { vi: 'Phê chuẩn và ban hành cách nhau một ranh giới epoch để mọi nút cùng áp dụng một trạng thái mới.', en: 'Ratification and enactment are one epoch boundary apart so every node applies the same new state.', zh: '批准与生效相隔一个纪元边界，确保所有节点同步应用新状态。' },
    },
    {
      q: { vi: 'Hai đề xuất đổi tham số cùng tham chiếu một "hành động trước". Một cái được ban hành. Cái kia…', en: 'Two parameter changes reference the same previous action. One is enacted. The other…', zh: '两个参数变更引用同一“前序行动”，其中一个生效后，另一个……' },
      options: [
        { vi: 'Bị loại vì tham chiếu đã lỗi thời', en: 'Is dropped because its reference is stale', zh: '因引用过时而被丢弃' },
        { vi: 'Vẫn được ban hành tiếp ngay sau', en: 'Is enacted right after anyway', zh: '仍会紧接着生效' },
      ],
      correct: 0,
      why: { vi: 'Chuỗi hành động trước giống "git rebase": đề xuất phải dựa trên trạng thái mới nhất, tránh hai thay đổi đè nhau.', en: 'The previous-action chain works like a rebase: proposals must build on the latest state so changes do not overwrite each other.', zh: '前序行动链类似变基：提案必须基于最新状态，避免变更相互覆盖。' },
    },
  ],
  treasury: [
    {
      q: { vi: 'Với τ = 20%, phần nào của quỹ thưởng mỗi epoch vào ngân khố?', en: 'With τ = 20%, what part of each epoch\'s reward pot goes to the treasury?', zh: 'τ = 20% 时，每个纪元奖励池的多少进入国库？' },
      options: [
        { vi: '20% của (mở rộng tiền tệ + phí giao dịch)', en: '20% of (monetary expansion + transaction fees)', zh: '（货币扩张 + 交易费）的 20%' },
        { vi: '20% tổng cung ADA', en: '20% of total ADA supply', zh: 'ADA 总供应量的 20%' },
      ],
      correct: 0,
      why: { vi: 'Mở rộng tiền tệ = dự trữ × ρ (0,3%) × hiệu suất khối. Dự trữ giảm dần nên dòng vào ngân khố cũng giảm dần theo thời gian.', en: 'Monetary expansion = reserves × ρ (0.3%) × block performance. Reserves shrink, so treasury inflow declines over time.', zh: '货币扩张 = 储备 × ρ（0.3%）× 出块表现。储备逐渐减少，国库流入也随之下降。' },
    },
    {
      q: { vi: 'Giới hạn Thay đổi Ròng (Net Change Limit) dùng để làm gì?', en: 'What is the Net Change Limit for?', zh: '净变动上限有什么作用？' },
      options: [
        { vi: 'Chặn tổng số tiền rút ngân khố trong một kỳ, kể cả khi từng khoản đều đủ phiếu', en: 'Cap total withdrawals in a period, even if each one has enough votes', zh: '限制一个周期内的提款总额，即使每笔都获得足够票数' },
        { vi: 'Giới hạn giá ADA', en: 'Cap the ADA price', zh: '限制 ADA 价格' },
      ],
      correct: 0,
      why: { vi: 'Hiến pháp yêu cầu không rút vượt NCL, để ngân khố không bị tiêu nhanh hơn tốc độ được bổ sung.', en: 'The constitution forbids exceeding the NCL so the treasury is not spent faster than it refills.', zh: '宪法禁止超过净变动上限，以免国库支出快于补充速度。' },
    },
  ],
  attacks: [
    {
      q: { vi: 'Vì sao Beanstalk bị chiếm được chỉ bằng một khoản vay chớp nhoáng?', en: 'Why could Beanstalk be captured with a single flash loan?', zh: 'Beanstalk 为何能被一笔闪电贷攻破？' },
      options: [
        { vi: 'Quyền biểu quyết tính theo số dư ngay lúc bỏ phiếu và thực thi ngay, không có ảnh chụp số dư hay khóa thời gian', en: 'Votes were counted from live balances and executed at once, with no snapshot or timelock', zh: '投票权按投票瞬间余额计算且立即执行，没有快照与时间锁' },
        { vi: 'Ethereum bị tấn công 51%', en: 'Ethereum suffered a 51% attack', zh: '以太坊遭受 51% 攻击' },
      ],
      correct: 0,
      why: { vi: 'Vay, bỏ phiếu, thực thi, trả nợ trong cùng một giao dịch. Ảnh chụp số dư ở khối trước khi mở phiếu làm tiền vay vô dụng.', en: 'Borrow, vote, execute and repay in one transaction. A snapshot from a block before voting opens makes borrowed tokens useless.', zh: '借款、投票、执行、还款都在一笔交易内完成。在投票开始前的区块做快照，借来的代币就毫无用处。' },
    },
    {
      q: { vi: 'Trong Cardano, rút ngân khố trái Hiến pháp dù đủ phiếu DRep vẫn có thể bị chặn bởi…', en: 'In Cardano, an unconstitutional withdrawal with enough DRep votes can still be stopped by…', zh: '在 Cardano，即使获得足够 DRep 票数，违宪的提款仍可被谁阻止？' },
      options: [
        { vi: 'Ủy ban Hiến pháp (cần 2/3 đồng ý)', en: 'The Constitutional Committee (2/3 must approve)', zh: '宪法委员会（须 2/3 同意）' },
        { vi: 'Sàn giao dịch tập trung', en: 'Centralized exchanges', zh: '中心化交易所' },
      ],
      correct: 0,
      why: { vi: 'Ủy ban không chọn chính sách mà chỉ xét tính hợp hiến, giống tòa án hiến pháp. Cộng đồng có thể bỏ phiếu bất tín nhiệm Ủy ban.', en: 'The committee does not set policy, it only judges constitutionality, like a constitutional court. The community can vote it out with no confidence.', zh: '委员会不制定政策，只审查合宪性，类似宪法法院。社区可通过不信任动议将其罢免。' },
    },
  ],
  parliament: [
    {
      q: { vi: 'Lý do biểu quyết theo CIP-100 dùng để làm gì?', en: 'What is a CIP-100 vote rationale for?', zh: 'CIP-100 投票理由有什么用？' },
      options: [
        { vi: 'Giải thích công khai vì sao DRep bỏ phiếu như vậy để người ủy quyền đánh giá', en: 'Publicly explain why the DRep voted that way so delegators can judge', zh: '公开说明 DRep 的投票原因，供委托人评判' },
        { vi: 'Tăng sức nặng lá phiếu', en: 'Give the vote more weight', zh: '增加选票权重' },
      ],
      correct: 0,
      why: { vi: 'Lá phiếu có trọng số theo ADA được ủy quyền; lý do giúp người ủy quyền quyết định có tiếp tục tin DRep hay không.', en: 'Weight comes from delegated ADA; the rationale helps delegators decide whether to keep trusting the DRep.', zh: '权重来自被委托的 ADA；理由帮助委托人决定是否继续信任该 DRep。' },
    },
    {
      q: { vi: 'Bản mô phỏng ghi nhận lá phiếu bằng giao dịch testnet. Testnet là gì?', en: 'The simulator records votes with testnet transactions. What is a testnet?', zh: '模拟器用测试网交易记录投票。什么是测试网？' },
      options: [
        { vi: 'Mạng thử nghiệm, token không có giá trị thật, giao dịch vẫn kiểm chứng được trên explorer', en: 'A test network whose tokens have no real value, yet transactions are verifiable on an explorer', zh: '测试网络，代币无真实价值，但交易可在浏览器上验证' },
        { vi: 'Mạng chính nhưng phí rẻ hơn', en: 'Mainnet with cheaper fees', zh: '手续费更低的主网' },
      ],
      correct: 0,
      why: { vi: 'Bạn học đầy đủ quy trình ký giao dịch bằng ví thật mà không tốn đồng nào.', en: 'You practise the full flow of signing with a real wallet without spending anything.', zh: '你可以用真实钱包完整练习签名流程而无需花费。' },
    },
  ],
};

/* ───────────────────────────── FAQ ───────────────────────────── */

export const DAO_FAQ: { q: Tri; a: Tri }[] = [
  {
    q: { vi: 'DAO là gì?', en: 'What is a DAO?', zh: '什么是 DAO？' },
    a: {
      vi: 'DAO (tổ chức tự trị phi tập trung) là một nhóm ra quyết định bằng bỏ phiếu trên blockchain thay vì ban giám đốc. Luật nằm trong hợp đồng thông minh hoặc trong giao thức, kết quả công khai và có thể tự thực thi, ví dụ chi tiền từ ngân khố.',
      en: 'A DAO (decentralized autonomous organization) is a group that decides by voting on a blockchain instead of a board. Rules live in smart contracts or the protocol, results are public and can execute themselves, such as paying out from a treasury.',
      zh: 'DAO（去中心化自治组织）是在区块链上投票决策、而非由董事会决策的群体。规则写在智能合约或协议中，结果公开且可自动执行，例如从国库拨款。',
    },
  },
  {
    q: { vi: 'DRep là ai, ai cũng làm DRep được không?', en: 'Who are DReps, and can anyone become one?', zh: 'DRep 是谁？任何人都能成为 DRep 吗？' },
    a: {
      vi: 'DRep (Delegated Representative) là đại diện được người giữ ADA ủy quyền bỏ phiếu quản trị Cardano. Ai cũng đăng ký được với khoản cọc 500 ADA (trả lại khi hủy đăng ký) và nên công bố hồ sơ, quan điểm theo CIP-119.',
      en: 'A DRep (Delegated Representative) votes on Cardano governance on behalf of ADA holders who delegate to them. Anyone can register with a 500 ADA deposit (refunded on retirement) and should publish a profile and positions under CIP-119.',
      zh: 'DRep（委托代表）代表委托他们的 ADA 持有者参与 Cardano 治理投票。任何人都可缴纳 500 ADA 押金（注销时退还）注册，并应按 CIP-119 公布个人资料与立场。',
    },
  },
  {
    q: { vi: 'Ủy quyền có mất ADA hay ảnh hưởng phần thưởng staking không?', en: 'Does delegating cost ADA or affect staking rewards?', zh: '委托会损失 ADA 或影响质押奖励吗？' },
    a: {
      vi: 'Không. ADA vẫn ở trong ví, tiêu được bất cứ lúc nào. Ủy quyền cho DRep tách biệt với ủy quyền stake pool; từ kỷ nguyên Conway, ví phải ủy quyền cho một DRep (hoặc Always Abstain / Always No Confidence) mới rút được phần thưởng staking.',
      en: 'No. ADA stays in your wallet and can be spent at any time. DRep delegation is separate from stake pool delegation; since the Conway era, a wallet must delegate to a DRep (or Always Abstain / Always No Confidence) to withdraw staking rewards.',
      zh: '不会。ADA 仍在你的钱包中，可随时使用。DRep 委托与权益池委托相互独立；自 Conway 纪元起，钱包须委托给某个 DRep（或“始终弃权”/“始终不信任”）才能提取质押奖励。',
    },
  },
  {
    q: { vi: 'Số liệu trong trang lấy từ đâu?', en: 'Where does the data on this page come from?', zh: '页面数据来自哪里？' },
    a: {
      vi: 'Đề xuất, kết quả bỏ phiếu, DRep và ngân khố Cardano lấy từ Koios (API công khai đọc trực tiếp sổ cái mainnet); bỏ phiếu của các DAO Ethereum lấy từ Snapshot. Máy chủ VNEconomics đệm 10 phút. Khi nguồn lỗi, trang hiện số liệu đã kiểm chứng gần nhất và ghi rõ ngày.',
      en: 'Cardano proposals, vote tallies, DReps and treasury come from Koios (a public API reading the mainnet ledger); Ethereum DAO votes come from Snapshot. The VNEconomics server caches for 10 minutes. If a source fails, the page shows the last verified figures with their date.',
      zh: 'Cardano 提案、计票、DRep 与国库数据来自 Koios（直接读取主网账本的公共 API）；以太坊 DAO 投票来自 Snapshot。VNEconomics 服务器缓存 10 分钟。数据源故障时，页面显示最近一次核实的数据并注明日期。',
    },
  },
  {
    q: { vi: 'Bỏ phiếu trong Nghị trường mô phỏng có ảnh hưởng tới Cardano thật không?', en: 'Do votes in the simulated parliament affect the real Cardano?', zh: '模拟议会中的投票会影响真实的 Cardano 吗？' },
    a: {
      vi: 'Không. Lá phiếu được ghi bằng một giao dịch trên testnet (Base Sepolia hoặc Cardano Preprod), token không có giá trị. Muốn bỏ phiếu thật, hãy ủy quyền cho một DRep hoặc tự đăng ký DRep bằng ví Cardano mainnet.',
      en: 'No. Votes are recorded with a testnet transaction (Base Sepolia or Cardano Preprod) whose tokens have no value. To vote for real, delegate to a DRep or register as one with a Cardano mainnet wallet.',
      zh: '不会。投票通过测试网（Base Sepolia 或 Cardano Preprod）交易记录，代币没有价值。若要真实投票，请委托给 DRep 或用 Cardano 主网钱包注册成为 DRep。',
    },
  },
];

export const DAO_DISCLAIMER: Tri = {
  vi: 'Nội dung phục vụ học tập, không phải lời khuyên đầu tư hay lời khuyên chọn DRep cụ thể. Ngưỡng và tham số theo Conway genesis mainnet, có thể đổi qua quản trị.',
  en: 'For learning only, not investment advice or a recommendation of any DRep. Thresholds and parameters follow the mainnet Conway genesis and can change through governance.',
  zh: '仅供学习，不构成投资建议或对任何 DRep 的推荐。门槛与参数依据主网 Conway 创世文件，可通过治理变更。',
};

/* ───────────────────────────── Số liệu dự phòng (đã kiểm chứng) ───────────────────────────── */

/**
 * Các hành động đang mở trên mainnet theo bản tin Intersect số 142 (số liệu lúc 18/12/2026 15:50 UTC).
 * Chỉ dùng khi chưa tải được dữ liệu sống từ Koios.
 */
export const FALLBACK_AS_OF = '2026-12-18T15:50:00Z';
export const FALLBACK_SOURCE_URL = 'https://intersectmbo.org/weekly-update-142-dec-20-2026/';

export interface FallbackAction {
  title: string;
  kind: GovActionKind;
  withdrawalAda: number | null;
  expiresEpoch: number;
  drepYesPct: number;
  spoYesPct: number | null;
  cc: [number, number, number, number];
}

export const FALLBACK_ACTIONS: FallbackAction[] = [
  { title: 'Cardano Global Events 2027', kind: 'TreasuryWithdrawal', withdrawalAda: 24_995_775, expiresEpoch: 675, drepYesPct: 11.14, spoYesPct: null, cc: [2, 1, 0, 4] },
  { title: 'Mesh SDK Maintenance 2026', kind: 'TreasuryWithdrawal', withdrawalAda: null, expiresEpoch: 675, drepYesPct: 63.5, spoYesPct: null, cc: [1, 2, 0, 4] },
  { title: 'Republic Integration: wallet and token management', kind: 'TreasuryWithdrawal', withdrawalAda: 3_120_000, expiresEpoch: 677, drepYesPct: 0.82, spoYesPct: null, cc: [3, 0, 0, 4] },
  { title: 'Mithril Protocol continuous development', kind: 'TreasuryWithdrawal', withdrawalAda: 2_317_500, expiresEpoch: 677, drepYesPct: 25.16, spoYesPct: null, cc: [3, 0, 0, 4] },
  { title: '2027 Net Change Limit and Domain Spending Allocations', kind: 'Info', withdrawalAda: null, expiresEpoch: 679, drepYesPct: 11.53, spoYesPct: 0.76, cc: [2, 0, 0, 5] },
];
