/**
 * Nội dung tĩnh của trang Mô phỏng Blockchain: danh sách 12 bài, nhóm bài,
 * câu hỏi thường gặp (FAQ). Văn bản 3 ngôn ngữ VI / EN / ZH.
 * Danh sách slug phải khớp với api/ssr_render.php và api/sitemap.php (test kiểm).
 */

export interface Tri {
  vi: string;
  en: string;
  zh: string;
}

export type LessonId =
  | 'hash'
  | 'block'
  | 'chain'
  | 'distributed'
  | 'tokens'
  | 'coinbase'
  | 'keys'
  | 'merkle'
  | 'mempool'
  | 'consensus'
  | 'halving'
  | 'pos';

export type LessonGroupId = 'foundation' | 'crypto' | 'network';

export interface LessonMeta {
  id: LessonId;
  slug: string;
  group: LessonGroupId;
  title: Tri;
  summary: Tri;
  /** Số phút ước tính để học xong. */
  minutes: number;
}

export const LESSON_GROUPS: { id: LessonGroupId; title: Tri }[] = [
  { id: 'foundation', title: { vi: 'Phần 1. Nền tảng', en: 'Part 1. Foundations', zh: '第一部分：基础' } },
  { id: 'crypto', title: { vi: 'Phần 2. Tiền mã hóa', en: 'Part 2. Cryptocurrency', zh: '第二部分：加密货币' } },
  { id: 'network', title: { vi: 'Phần 3. Mạng lưới và đồng thuận', en: 'Part 3. Network and consensus', zh: '第三部分：网络与共识' } },
];

export const BLOCKCHAIN_LESSONS: LessonMeta[] = [
  {
    id: 'hash',
    slug: 'ham-bam',
    group: 'foundation',
    minutes: 4,
    title: { vi: 'Hàm băm SHA-256', en: 'SHA-256 hashing', zh: 'SHA-256 哈希' },
    summary: {
      vi: 'Dấu vân tay 64 ký tự của dữ liệu, hiệu ứng tuyết lở.',
      en: 'A 64-character fingerprint of any data, and the avalanche effect.',
      zh: '任意数据的 64 字符指纹与雪崩效应。',
    },
  },
  {
    id: 'block',
    slug: 'khoi-va-dao',
    group: 'foundation',
    minutes: 5,
    title: { vi: 'Khối và đào (Proof of Work)', en: 'Blocks and mining (Proof of Work)', zh: '区块与挖矿（工作量证明）' },
    summary: {
      vi: 'Tìm nonce để hash bắt đầu bằng các số 0, đo tốc độ đào.',
      en: 'Search for a nonce that gives a hash with leading zeros, and measure your hash rate.',
      zh: '寻找让哈希以 0 开头的 nonce，并测量你的算力。',
    },
  },
  {
    id: 'chain',
    slug: 'chuoi-khoi',
    group: 'foundation',
    minutes: 5,
    title: { vi: 'Chuỗi khối chống sửa', en: 'The tamper-evident chain', zh: '防篡改的区块链' },
    summary: {
      vi: 'Sửa một khối, mọi khối sau chuyển đỏ.',
      en: 'Edit one block and every block after it turns red.',
      zh: '修改一个区块，其后所有区块都会变红。',
    },
  },
  {
    id: 'distributed',
    slug: 'mang-phan-tan',
    group: 'foundation',
    minutes: 5,
    title: { vi: 'Mạng phân tán', en: 'The distributed network', zh: '分布式网络' },
    summary: {
      vi: '3 nút giữ cùng sổ cái, nút gian lận thua đa số.',
      en: 'Three peers keep the same ledger; a cheating peer loses to the majority.',
      zh: '三个节点保存同一账本，作弊节点输给多数。',
    },
  },
  {
    id: 'tokens',
    slug: 'giao-dich',
    group: 'crypto',
    minutes: 4,
    title: { vi: 'Giao dịch (Token)', en: 'Transactions (tokens)', zh: '交易（代币）' },
    summary: {
      vi: 'Dữ liệu khối là danh sách chuyển tiền.',
      en: 'Block data becomes a list of payments.',
      zh: '区块数据就是转账列表。',
    },
  },
  {
    id: 'coinbase',
    slug: 'coinbase',
    group: 'crypto',
    minutes: 5,
    title: { vi: 'Coinbase và số dư', en: 'Coinbase and balances', zh: 'Coinbase 与余额' },
    summary: {
      vi: 'Tiền mới sinh ra từ đâu, vì sao không tiêu quá số dư.',
      en: 'Where new coins come from and why you cannot overspend.',
      zh: '新币从哪里来，为什么不能超额花费。',
    },
  },
  {
    id: 'keys',
    slug: 'chu-ky-so',
    group: 'crypto',
    minutes: 6,
    title: { vi: 'Khóa công khai và chữ ký số', en: 'Public keys and signatures', zh: '公钥与数字签名' },
    summary: {
      vi: 'Ký giao dịch bằng khóa bí mật secp256k1, ai cũng kiểm tra được.',
      en: 'Sign with a secp256k1 private key; anyone can verify.',
      zh: '用 secp256k1 私钥签名，任何人都能验证。',
    },
  },
  {
    id: 'merkle',
    slug: 'merkle-tree',
    group: 'crypto',
    minutes: 6,
    title: { vi: 'Cây Merkle', en: 'Merkle trees', zh: 'Merkle 树' },
    summary: {
      vi: 'Gói hàng nghìn giao dịch vào một hash gốc, chứng minh bằng vài hash.',
      en: 'Fold thousands of transactions into one root and prove one with a few hashes.',
      zh: '把成千上万笔交易压缩成一个根哈希，用几个哈希即可证明。',
    },
  },
  {
    id: 'mempool',
    slug: 'mempool-phi-giao-dich',
    group: 'network',
    minutes: 6,
    title: { vi: 'Mempool và phí giao dịch', en: 'Mempool and fees', zh: '交易池与手续费' },
    summary: {
      vi: 'Khối có giới hạn, thợ đào ưu tiên phí cao. Giao dịch của bạn có lọt không?',
      en: 'Blocks are limited and miners pick the highest fees. Will your payment get in?',
      zh: '区块容量有限，矿工优先高手续费。你的交易能被打包吗？',
    },
  },
  {
    id: 'consensus',
    slug: 'fork-tan-cong-51',
    group: 'network',
    minutes: 7,
    title: { vi: 'Fork, chuỗi dài nhất và tấn công 51%', en: 'Forks, longest chain and 51% attacks', zh: '分叉、最长链与 51% 攻击' },
    summary: {
      vi: 'Đua đào với kẻ gian và công thức xác suất trong sách trắng Bitcoin.',
      en: 'Race an attacker and check the probability formula from the Bitcoin whitepaper.',
      zh: '与攻击者赛跑，验证比特币白皮书中的概率公式。',
    },
  },
  {
    id: 'halving',
    slug: 'halving-do-kho',
    group: 'network',
    minutes: 6,
    title: { vi: 'Halving và điều chỉnh độ khó', en: 'Halving and difficulty adjustment', zh: '减半与难度调整' },
    summary: {
      vi: 'Vì sao chỉ có 21 triệu BTC và khối luôn khoảng 10 phút.',
      en: 'Why there will only be 21 million BTC and blocks stay near 10 minutes.',
      zh: '为什么比特币只有 2100 万枚，出块始终约 10 分钟。',
    },
  },
  {
    id: 'pos',
    slug: 'proof-of-stake',
    group: 'network',
    minutes: 6,
    title: { vi: 'Proof of Stake', en: 'Proof of Stake', zh: '权益证明（PoS）' },
    summary: {
      vi: 'Chọn người tạo khối theo cổ phần, phạt gian lận (slashing).',
      en: 'Pick block proposers by stake and punish cheaters by slashing.',
      zh: '按质押比例选出出块者，并通过罚没惩罚作恶。',
    },
  },
];

export function lessonBySlug(slug: string | undefined | null): LessonMeta | undefined {
  if (!slug) return undefined;
  return BLOCKCHAIN_LESSONS.find((l) => l.slug === slug.toLowerCase());
}

export function lessonIndex(id: LessonId): number {
  return BLOCKCHAIN_LESSONS.findIndex((l) => l.id === id);
}

export const BLOCKCHAIN_FAQ: { q: Tri; a: Tri }[] = [
  {
    q: { vi: 'Blockchain là gì, giải thích ngắn gọn?', en: 'What is a blockchain, in short?', zh: '简单来说，区块链是什么？' },
    a: {
      vi: 'Blockchain là một sổ cái được chia thành các khối, mỗi khối chứa hash của khối trước nên không thể sửa lén. Sổ cái được nhiều máy cùng giữ và cùng kiểm tra, không cần một tổ chức trung gian.',
      en: 'A blockchain is a ledger split into blocks, each holding the hash of the previous block so history cannot be edited quietly. Many computers keep and check the same ledger, with no central intermediary.',
      zh: '区块链是一本被分成多个区块的账本，每个区块都包含前一个区块的哈希，因此历史无法被悄悄修改。许多计算机共同保存和验证同一账本，无需中心化中介。',
    },
  },
  {
    q: { vi: 'Đào Bitcoin (Proof of Work) thực chất là làm gì?', en: 'What does Bitcoin mining (Proof of Work) actually do?', zh: '比特币挖矿（工作量证明）到底在做什么？' },
    a: {
      vi: 'Thợ đào thử liên tục các giá trị nonce cho tới khi hash của khối nhỏ hơn mục tiêu (bắt đầu bằng đủ số 0). Không có cách tắt, nên tìm được nonce là bằng chứng đã bỏ ra công sức tính toán. Bài 2 cho bạn tự đào và đo tốc độ.',
      en: 'Miners keep trying nonce values until the block hash falls below the target (starts with enough zeros). There is no shortcut, so a valid nonce proves that computing work was spent. Lesson 2 lets you mine and measure your own speed.',
      zh: '矿工不断尝试 nonce，直到区块哈希低于目标值（以足够多的 0 开头）。没有捷径，所以找到有效 nonce 就证明付出了计算工作。第 2 课可以亲手挖矿并测量速度。',
    },
  },
  {
    q: { vi: 'Vì sao giao dịch Bitcoin cần chờ 6 xác nhận?', en: 'Why do Bitcoin payments wait for 6 confirmations?', zh: '为什么比特币交易要等待 6 个确认？' },
    a: {
      vi: 'Mỗi khối mới chồng lên làm kẻ gian khó viết lại lịch sử hơn theo cấp số nhân. Theo công thức trong sách trắng, kẻ nắm 10% sức đào chỉ còn khoảng 0,02% cơ hội đảo ngược giao dịch đã có 6 xác nhận. Bài 10 tính con số này.',
      en: 'Each new block on top makes rewriting history exponentially harder. By the whitepaper formula, an attacker with 10% of the hash power has only about a 0.02% chance of reversing a payment with 6 confirmations. Lesson 10 computes it.',
      zh: '每增加一个区块，攻击者改写历史的难度都呈指数级上升。按白皮书公式，拥有 10% 算力的攻击者推翻已有 6 个确认的交易的概率只有约 0.02%。第 10 课会计算这一数值。',
    },
  },
  {
    q: { vi: 'Vì sao Bitcoin chỉ có tối đa 21 triệu đồng?', en: 'Why is Bitcoin capped at 21 million coins?', zh: '为什么比特币上限是 2100 万枚？' },
    a: {
      vi: 'Phần thưởng khối bắt đầu ở 50 BTC và giảm một nửa sau mỗi 210.000 khối (khoảng 4 năm). Cộng dồn dãy giảm dần này được gần 21 triệu BTC (chính xác 20.999.999,9769). Từ tháng 4/2024 phần thưởng là 3,125 BTC.',
      en: 'The block reward started at 50 BTC and halves every 210,000 blocks (about four years). The sum of that shrinking series is just under 21 million BTC (exactly 20,999,999.9769). Since April 2024 the reward has been 3.125 BTC.',
      zh: '区块奖励从 50 BTC 开始，每 210,000 个区块（约四年）减半一次。这个递减数列的总和略低于 2100 万 BTC（精确为 20,999,999.9769）。自 2024 年 4 月起奖励为 3.125 BTC。',
    },
  },
  {
    q: { vi: 'Proof of Stake khác Proof of Work thế nào?', en: 'How does Proof of Stake differ from Proof of Work?', zh: '权益证明与工作量证明有何不同？' },
    a: {
      vi: 'PoW chọn người tạo khối bằng sức tính toán, tốn điện. PoS chọn theo số coin đặt cọc; gian lận bị cắt cọc (slashing). Ethereum chuyển sang PoS ngày 15/9/2022 (The Merge), giảm điện năng tiêu thụ khoảng 99,95%. Cardano cũng dùng PoS.',
      en: 'PoW picks block producers by computing power, which uses a lot of electricity. PoS picks them by staked coins, and cheaters lose part of their stake (slashing). Ethereum moved to PoS on 15 September 2022 (The Merge), cutting its energy use by about 99.95%. Cardano also uses PoS.',
      zh: 'PoW 按算力选择出块者，耗电量大。PoS 按质押币量选择，作恶者会被罚没部分质押。以太坊于 2022 年 9 月 15 日（The Merge）转向 PoS，能耗降低约 99.95%。Cardano 同样采用 PoS。',
    },
  },
  {
    q: { vi: 'Mô phỏng này khác Bitcoin thật ở đâu?', en: 'How is this simulator different from real Bitcoin?', zh: '本模拟器与真实比特币有何不同？' },
    a: {
      vi: 'Để dễ quan sát, độ khó tính bằng số chữ số 0 hex, hash là SHA-256 một lần trên chuỗi văn bản, giao dịch theo kiểu số dư tài khoản. Bitcoin thật dùng SHA-256 kép trên tiêu đề khối nhị phân, mục tiêu 256-bit và mô hình UTXO. Bảng "Bitcoin đang chạy" lấy dữ liệu thật từ mempool.space để bạn so sánh.',
      en: 'For clarity, difficulty is counted in leading hex zeros, the hash is a single SHA-256 over text, and transactions use account balances. Real Bitcoin uses double SHA-256 over a binary block header, a 256-bit target and the UTXO model. The live Bitcoin panel pulls real data from mempool.space for comparison.',
      zh: '为便于观察，难度以开头十六进制 0 的个数表示，哈希是对文本做一次 SHA-256，交易采用账户余额模型。真实比特币对二进制区块头做双重 SHA-256，使用 256 位目标值和 UTXO 模型。"比特币实时"面板从 mempool.space 获取真实数据供对比。',
    },
  },
];
