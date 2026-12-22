/** Hệ sinh thái Cardano. Viết theo kiến thức ổn định; mục nào thuộc giai đoạn cũ thì ghi rõ là lịch sử. */
import type { TermSource, Tri3 } from './types.ts';

const t = (s: string, en: string, vi: string, zh: string, def: Tri3, rel: string[] = [], extra: Partial<TermSource> = {}): TermSource =>
  ({ s, en, vi, zh, def, rel, src: ['cardano-docs'], ...extra });

export const CARDANO_TERMS: TermSource[] = [
  t('cardano', 'Cardano', 'Cardano', 'Cardano', [
    'Cardano là blockchain lớp 1 dùng bằng chứng cổ phần, ra mắt năm 2017, nổi bật nhờ thiết kế dựa trên nghiên cứu được bình duyệt. Đồng tiền của mạng là ADA.',
    'Cardano is a proof-of-stake layer 1 blockchain launched in 2017 and known for a design built on peer-reviewed research. Its coin is ADA.',
    'Cardano 是 2017 年推出的权益证明第一层区块链，以基于同行评审研究的设计著称，其代币为 ADA。',
  ], ['ada', 'ouroboros', 'eutxo-extended-unspent-transaction-output', 'plutus'], { mix: ['Cardano là tên mạng, ADA là đồng tiền. Mô hình eUTXO của Cardano khác mô hình tài khoản của Ethereum, nên hợp đồng viết cho Ethereum không chạy thẳng trên Cardano.', 'Cardano is the network, ADA is the currency. Its eUTXO model differs from Ethereum’s account model, so contracts written for Ethereum do not run directly on Cardano.', 'Cardano 是网络，ADA 是货币。其 eUTXO 模型不同于以太坊的账户模型，因此为以太坊编写的合约不能直接在 Cardano 上运行。'], src: ['cardano-docs'], star: true }),
  t('ada', 'ADA', 'ADA', 'ADA', [
    'ADA là đồng tiền gốc của Cardano, dùng để trả phí, đặt cọc và biểu quyết quản trị. Tổng cung tối đa 45 tỷ, tên đặt theo nhà toán học Ada Lovelace.',
    'ADA is Cardano’s native coin, used for fees, staking and governance votes. Maximum supply is 45 billion. It is named after the mathematician Ada Lovelace.',
    'ADA 是 Cardano 的原生代币，用于支付费用、质押和治理投票，总量上限 450 亿，以数学家 Ada Lovelace 命名。',
  ], ['lovelace', 'cardano', 'staking'], { mix: ['Đơn vị nhỏ nhất của ADA là lovelace, 1 ADA bằng 1.000.000 lovelace. Nhầm hai đơn vị này khi đọc dữ liệu thô sẽ sai lệch một triệu lần.', 'The smallest unit of ADA is the lovelace: 1 ADA equals 1,000,000 lovelace. Mixing up the two when reading raw data makes you wrong by a factor of a million.', 'ADA 的最小单位是 lovelace，1 ADA 等于 1,000,000 lovelace。读取原始数据时混淆两者，会相差一百万倍。'], src: ['cardano-docs'], star: true }),
  t('lovelace', 'Lovelace', 'Lovelace', 'Lovelace', [
    'Lovelace là đơn vị nhỏ nhất của ADA: 1 ADA = 1.000.000 lovelace.',
    'A lovelace is the smallest unit of ADA: 1 ADA = 1,000,000 lovelace.',
    'Lovelace 是 ADA 的最小单位：1 ADA = 1,000,000 lovelace。',
  ], ['ada', 'fee']),
  t('cardano-roadmap', 'Cardano roadmap', 'Lộ trình Cardano', 'Cardano 路线图', [
    'Lộ trình ban đầu của Cardano gồm năm giai đoạn: Byron (nền móng), Shelley (phi tập trung), Goguen (hợp đồng thông minh), Basho (mở rộng) và Voltaire (quản trị).',
    'Cardano’s original roadmap has five eras: Byron (foundation), Shelley (decentralization), Goguen (smart contracts), Basho (scaling) and Voltaire (governance).',
    'Cardano 最初的路线图分五个阶段：Byron（基础）、Shelley（去中心化）、Goguen（智能合约）、Basho（扩展）和 Voltaire（治理）。',
  ], ['byron', 'shelley', 'goguen', 'basho', 'voltaire']),
  t('byron', 'Byron', 'Giai đoạn Byron', 'Byron 阶段', [
    'Byron là giai đoạn đầu của Cardano, từ tháng 9/2017, cho phép mua bán ADA trên một mạng còn do các đơn vị sáng lập vận hành.',
    'Byron was Cardano’s first era, starting in September 2017. ADA could be traded on a network still run by the founding entities.',
    'Byron 是 Cardano 的首个阶段，始于 2017 年 9 月，ADA 可交易，但网络仍由创始机构运行。',
  ], ['cardano-roadmap', 'shelley']),
  t('shelley', 'Shelley', 'Giai đoạn Shelley', 'Shelley 阶段', [
    'Shelley là giai đoạn từ tháng 7/2020 đưa Cardano sang vận hành phi tập trung bằng bể đặt cọc và ủy quyền.',
    'Shelley, from July 2020, moved Cardano to decentralized operation through stake pools and delegation.',
    'Shelley 阶段始于 2020 年 7 月，通过权益池和委托使 Cardano 转为去中心化运行。',
  ], ['stake-pool', 'delegation', 'cardano-roadmap']),
  t('goguen', 'Goguen', 'Giai đoạn Goguen', 'Goguen 阶段', [
    'Goguen là giai đoạn thêm token gốc và hợp đồng thông minh Plutus cho Cardano trong năm 2021.',
    'Goguen added native tokens and Plutus smart contracts to Cardano during 2021.',
    'Goguen 阶段于 2021 年为 Cardano 增加了原生代币和 Plutus 智能合约。',
  ], ['plutus', 'native-tokens', 'cardano-roadmap']),
  t('basho', 'Basho', 'Giai đoạn Basho', 'Basho 阶段', [
    'Basho là giai đoạn tập trung vào tốc độ và khả năng mở rộng của Cardano, với các hướng như Hydra, Mithril và chuỗi phụ.',
    'Basho is the era focused on Cardano’s speed and scalability, through work such as Hydra, Mithril and sidechains.',
    'Basho 是专注于 Cardano 速度与可扩展性的阶段，包括 Hydra、Mithril 和侧链等方向。',
  ], ['hydra', 'mithril', 'scalability', 'cardano-roadmap']),
  t('voltaire', 'Voltaire', 'Giai đoạn Voltaire', 'Voltaire 阶段', [
    'Voltaire là giai đoạn trao quyền quản trị Cardano cho cộng đồng: người giữ ADA biểu quyết qua đại diện (DRep), bể đặt cọc và Ủy ban Hiến pháp theo CIP-1694.',
    'Voltaire hands Cardano’s governance to its community: ADA holders vote through delegated representatives (DReps), alongside stake pools and a Constitutional Committee, under CIP-1694.',
    'Voltaire 阶段将 Cardano 的治理权交给社区：ADA 持有者依据 CIP-1694，通过委托代表（DRep）、权益池和宪法委员会投票。',
  ], ['drep', 'governance', 'treasury', 'cip-cardano-improvement-proposal'], { mix: ['Ủy quyền cho DRep và ủy quyền cho bể đặt cọc là hai việc riêng. DRep thay bạn biểu quyết quản trị, còn bể đặt cọc tạo khối và mang lại phần thưởng.', 'Delegating to a DRep and delegating to a stake pool are separate actions. A DRep votes on governance for you; a stake pool produces blocks and earns rewards.', '委托给 DRep 与委托给权益池是两件事。DRep 代你进行治理投票，权益池负责出块并带来奖励。'], src: ['cardano-docs'], star: true }),
  t('drep', 'DRep (delegated representative)', 'Đại diện ủy quyền (DRep)', '委托代表（DRep）', [
    'DRep là người hoặc tổ chức nhận quyền biểu quyết do người giữ ADA ủy quyền để bỏ phiếu cho các đề xuất quản trị của Cardano.',
    'A DRep is a person or group to whom ADA holders delegate their voting power on Cardano governance proposals.',
    'DRep 是接受 ADA 持有者委托投票权、对 Cardano 治理提案进行表决的个人或组织。',
  ], ['voltaire', 'liquid-democracy', 'governance'], { mix: ['Ủy quyền cho DRep chỉ trao phiếu bầu, không chuyển ADA. Bạn vẫn giữ tiền và đổi DRep lúc nào cũng được.', 'Delegating to a DRep hands over your vote, not your ADA. You keep your coins and can switch at any time.', '委托给 DRep 只转移投票权，不转移 ADA。资金仍在你手中，可随时更换。'] }),
  t('vasil', 'Vasil', 'Bản nâng cấp Vasil', 'Vasil 升级', [
    'Vasil là bản nâng cấp Cardano tháng 9/2022, giúp hợp đồng Plutus nhẹ và rẻ hơn, khối lan truyền nhanh hơn.',
    'Vasil was Cardano’s September 2022 upgrade, making Plutus contracts smaller and cheaper and block propagation faster.',
    'Vasil 是 Cardano 2022 年 9 月的升级，使 Plutus 合约更轻、更便宜，并加快区块传播。',
  ], ['plutus', 'pipelining', 'hard-fork']),
  t('ouroboros', 'Ouroboros', 'Ouroboros', 'Ouroboros', [
    'Ouroboros là họ giao thức đồng thuận bằng chứng cổ phần của Cardano, là giao thức PoS đầu tiên có chứng minh an toàn được bình duyệt (CRYPTO 2017).',
    'Ouroboros is Cardano’s family of proof-of-stake consensus protocols, the first PoS protocol with a peer-reviewed security proof (CRYPTO 2017).',
    'Ouroboros 是 Cardano 的权益证明共识协议家族，是首个具有同行评审安全证明的 PoS 协议（CRYPTO 2017）。',
  ], ['pos-proof-of-stake', 'epoch', 'slot-leader', 'ouroboros-praos'], { mix: ['Ouroboros không phải một phiên bản duy nhất. Classic, Praos, Genesis là các bước phát triển nối tiếp, nên bài báo năm 2017 không mô tả đúng hoàn toàn giao thức đang chạy hôm nay.', 'Ouroboros is not one single version. Classic, Praos and Genesis are successive steps, so the 2017 paper does not fully describe the protocol running today.', 'Ouroboros 并非单一版本。Classic、Praos、Genesis 是相继的发展阶段，因此 2017 年的论文并不能完整描述如今运行的协议。'], star: true, src: ['ouroboros-paper'] }),
  t('ouroboros-classic', 'Ouroboros Classic', 'Ouroboros Classic', 'Ouroboros Classic', [
    'Ouroboros Classic là phiên bản đầu tiên, công bố năm 2017, đặt nền móng cho cách chia thời gian thành epoch và slot.',
    'Ouroboros Classic is the first version, published in 2017, which introduced dividing time into epochs and slots.',
    'Ouroboros Classic 是 2017 年发表的首个版本，奠定了以纪元和时隙划分时间的基础。',
  ], ['ouroboros', 'epoch', 'slot'], { src: ['ouroboros-paper'] }),
  t('ouroboros-bft', 'Ouroboros BFT', 'Ouroboros BFT', 'Ouroboros BFT', [
    'Ouroboros BFT là phiên bản đơn giản dùng trong giai đoạn chuyển tiếp từ Byron sang Shelley, khi các máy chủ còn do đơn vị sáng lập vận hành.',
    'Ouroboros BFT is a simple version used in the transition from Byron to Shelley, while servers were still run by founding entities.',
    'Ouroboros BFT 是从 Byron 过渡到 Shelley 时使用的简化版本，当时服务器仍由创始机构运行。',
  ], ['ouroboros', 'bft-byzantine-fault-tolerance']),
  t('ouroboros-praos', 'Ouroboros Praos', 'Ouroboros Praos', 'Ouroboros Praos', [
    'Ouroboros Praos là phiên bản dùng từ giai đoạn Shelley, chọn người tạo khối một cách bí mật bằng VRF để kẻ tấn công không biết trước.',
    'Ouroboros Praos, used since Shelley, picks slot leaders in secret with a VRF so attackers cannot know them in advance.',
    'Ouroboros Praos 自 Shelley 阶段起使用，通过 VRF 秘密选出出块者，使攻击者无法预知。',
  ], ['vrf', 'slot-leader', 'ouroboros']),
  t('ouroboros-genesis', 'Ouroboros Genesis', 'Ouroboros Genesis', 'Ouroboros Genesis', [
    'Ouroboros Genesis cho phép nút mới tự tìm ra chuỗi đúng chỉ từ khối khởi nguyên, không cần tin vào máy chủ nào.',
    'Ouroboros Genesis lets a new node find the correct chain from the genesis block alone, without trusting any server.',
    'Ouroboros Genesis 使新节点仅凭创世区块即可找到正确的链，无需信任任何服务器。',
  ], ['ouroboros', 'genesis-block', 'bootstrapping']),
  t('ouroboros-chronos', 'Ouroboros Chronos', 'Ouroboros Chronos', 'Ouroboros Chronos', [
    'Ouroboros Chronos là phiên bản nghiên cứu giúp các nút tự đồng bộ đồng hồ, không phụ thuộc máy chủ thời gian bên ngoài.',
    'Ouroboros Chronos is a research version in which nodes synchronize their own clocks without outside time servers.',
    'Ouroboros Chronos 是研究版本，使节点自行同步时钟，无需外部时间服务器。',
  ], ['ouroboros', 'slot']),
  t('ouroboros-crypsinous', 'Ouroboros Crypsinous', 'Ouroboros Crypsinous', 'Ouroboros Crypsinous', [
    'Ouroboros Crypsinous là phiên bản nghiên cứu bổ sung tính riêng tư bằng bằng chứng không tiết lộ thông tin, không có kế hoạch triển khai trên Cardano.',
    'Ouroboros Crypsinous is a research version that adds privacy with zero-knowledge proofs. It is not planned for Cardano itself.',
    'Ouroboros Crypsinous 是以零知识证明增加隐私性的研究版本，未计划在 Cardano 上部署。',
  ], ['ouroboros', 'zk-snark']),
  t('ouroboros-leios', 'Ouroboros Leios', 'Ouroboros Leios', 'Ouroboros Leios', [
    'Ouroboros Leios là thiết kế nâng cấp nhằm tăng mạnh thông lượng của Cardano bằng cách để nhiều khối giao dịch được xử lý song song.',
    'Ouroboros Leios is an upgrade design meant to raise Cardano’s throughput sharply by processing several transaction blocks in parallel.',
    'Ouroboros Leios 是通过并行处理多个交易区块、大幅提升 Cardano 吞吐量的升级设计。',
  ], ['ouroboros', 'throughput', 'parallelism']),
  t('epoch', 'Epoch', 'Kỷ nguyên (epoch)', '纪元（Epoch）', [
    'Epoch là một chu kỳ thời gian của mạng. Trên Cardano, một epoch dài 5 ngày, gồm 432.000 slot, và phần thưởng đặt cọc được tính theo epoch.',
    'An epoch is a network time period. On Cardano it lasts 5 days, or 432,000 slots, and staking rewards are calculated per epoch.',
    '纪元是网络的时间周期。在 Cardano 上为 5 天，共 432,000 个时隙，质押奖励按纪元计算。',
  ], ['slot', 'staking', 'ouroboros']),
  t('slot', 'Slot', 'Khe thời gian (slot)', '时隙（Slot）', [
    'Slot là đơn vị thời gian nhỏ nhất của Ouroboros, dài 1 giây trên Cardano. Trung bình khoảng 20 slot mới có một khối.',
    'A slot is Ouroboros’s smallest time unit, one second on Cardano. On average about one slot in 20 contains a block.',
    '时隙是 Ouroboros 的最小时间单位，在 Cardano 上为 1 秒，平均约 20 个时隙产生一个区块。',
  ], ['epoch', 'slot-leader', 'block-time']),
  t('slot-leader', 'Slot leader', 'Người dẫn slot', '时隙领导者', [
    'Người dẫn slot là bể đặt cọc được chọn ngẫu nhiên để tạo khối trong một slot; đặt cọc càng nhiều, cơ hội càng cao.',
    'A slot leader is the stake pool randomly chosen to produce a block in a slot. More stake means a higher chance.',
    '时隙领导者是被随机选中在某时隙出块的权益池，质押越多机会越大。',
  ], ['vrf', 'stake-pool', 'slot']),
  t('slot-battles', 'Slot battles', 'Tranh chấp slot', '时隙之争', [
    'Tranh chấp slot xảy ra khi hai bể cùng được chọn tạo khối trong một slot; mạng chỉ giữ một khối.',
    'A slot battle happens when two pools are chosen for the same slot. The network keeps only one block.',
    '时隙之争是两个权益池在同一时隙被选中出块，网络只保留其中一个。',
  ], ['height-battles', 'slot-leader', 'orphaned-block']),
  t('height-battles', 'Height battles', 'Tranh chấp chiều cao', '高度之争', [
    'Tranh chấp chiều cao xảy ra khi hai khối ở hai slot gần nhau có cùng chiều cao vì khối trước chưa kịp lan truyền; một khối sẽ bị bỏ.',
    'A height battle happens when two blocks in nearby slots have the same height because the first had not spread in time. One is dropped.',
    '高度之争是相近时隙的两个区块因前者未及时传播而处于同一高度，其中一个会被舍弃。',
  ], ['slot-battles', 'block-propagation', 'orphaned-block']),
  t('vrf', 'VRF (verifiable random function)', 'Hàm ngẫu nhiên kiểm chứng được (VRF)', '可验证随机函数（VRF）', [
    'VRF tạo số ngẫu nhiên kèm bằng chứng để ai cũng kiểm tra được rằng số đó không bị gian lận. Cardano dùng VRF để chọn người tạo khối.',
    'A VRF creates a random number with proof that it was not rigged. Cardano uses it to choose block producers.',
    'VRF 生成随机数并附带证明，任何人都可验证其未被操纵。Cardano 用它选择出块者。',
  ], ['ouroboros-praos', 'slot-leader']),
  t('stake-pool', 'Stake pool', 'Bể đặt cọc', '权益池', [
    'Bể đặt cọc là máy chủ luôn trực tuyến, gom phần đặt cọc của nhiều người để tạo khối và chia thưởng.',
    'A stake pool is an always-on server that combines many people’s stake to produce blocks and share the rewards.',
    '权益池是始终在线的服务器，汇集多人的质押以生产区块并分配奖励。',
  ], ['delegation', 'saturation', 'stake-pool-operator'], { mix: ['Bể càng lớn không có nghĩa là thưởng càng cao. Khi vượt ngưỡng bão hòa, phần thưởng chia cho mỗi ADA giảm xuống để khuyến khích chuyển sang bể nhỏ hơn.', 'A bigger pool does not mean bigger rewards. Past the saturation point, the reward per ADA falls, which nudges people toward smaller pools.', '权益池越大不代表奖励越高。超过饱和点后，每个 ADA 分得的奖励会下降，以鼓励转向较小的池。'], src: ['cardano-docs'], star: true }),
  t('stake-pool-operator', 'Stake pool operator (SPO)', 'Người vận hành bể đặt cọc (SPO)', '权益池运营者（SPO）', [
    'SPO là người quản lý máy chủ của bể đặt cọc, giữ cho bể hoạt động ổn định và nhận phí vận hành.',
    'An SPO runs a stake pool’s servers, keeps them reliable and earns a fee.',
    'SPO 负责运行权益池服务器、保持稳定并收取费用。',
  ], ['stake-pool', 'relay-node', 'cost-per-epoch']),
  t('delegation', 'Delegation', 'Ủy quyền đặt cọc', '委托', [
    'Ủy quyền là gán phần đặt cọc của bạn cho một bể để nhận thưởng. Trên Cardano, ADA vẫn nằm trong ví, không bị khóa và chi tiêu được bất cứ lúc nào.',
    'Delegation assigns your stake to a pool to earn rewards. On Cardano your ADA stays in your wallet, is not locked and can be spent at any time.',
    '委托是将你的权益分配给某个池以获得奖励。在 Cardano 上，ADA 仍在你的钱包中，不会锁定，可随时使用。',
  ], ['stake-pool', 'delegator', 'staking'], { mix: ['Ủy quyền không phải là gửi tiền. Trên Cardano bạn không bao giờ phải chuyển ADA tới địa chỉ của bể. Ai yêu cầu bạn chuyển ADA để “đặt cọc hộ” là lừa đảo.', 'Delegating is not sending money. On Cardano you never transfer ADA to a pool’s address. Anyone who asks you to send ADA so they can “stake it for you” is running a scam.', '委托不是转账。在 Cardano 上你永远不需要把 ADA 转到权益池的地址。任何要求你转 ADA 以便“代为质押”的人都是骗子。'], src: ['cardano-docs'], star: true }),
  t('delegator', 'Delegator', 'Người ủy quyền', '委托人', [
    'Người ủy quyền là người giữ ADA chọn một bể đặt cọc để nhận thưởng mà không phải tự chạy máy chủ.',
    'A delegator is an ADA holder who chooses a stake pool to earn rewards without running a server.',
    '委托人是选择权益池获取奖励、无需自行运行服务器的 ADA 持有者。',
  ], ['delegation', 'stake-pool']),
  t('multi-delegation', 'Multi-delegation', 'Ủy quyền nhiều bể', '多重委托', [
    'Ủy quyền nhiều bể là chia ADA cho nhiều bể đặt cọc cùng lúc, thường bằng cách tạo nhiều tài khoản trong một ví.',
    'Multi-delegation splits ADA across several pools at once, usually by using several accounts in one wallet.',
    '多重委托是将 ADA 同时分配给多个权益池，通常通过在一个钱包中创建多个账户实现。',
  ], ['delegation', 'multi-account', 'diversification']),
  t('multi-account', 'Multi-account wallet', 'Ví nhiều tài khoản', '多账户钱包', [
    'Một cụm từ khôi phục có thể tạo ra nhiều tài khoản riêng trong cùng một ví, giúp tách tiền theo mục đích.',
    'One recovery phrase can create many separate accounts in a wallet, which helps keep money for different purposes apart.',
    '一组助记词可在同一钱包中生成多个独立账户，便于按用途分开资金。',
  ], ['wallet', 'recovery-phrase', 'multi-delegation']),
  t('saturation', 'Saturation', 'Độ bão hòa', '饱和度', [
    'Độ bão hòa cho biết bể đặt cọc đã đầy tới mức nào. Vượt 100%, phần thưởng của mỗi người giảm, nhằm khuyến khích chuyển sang bể nhỏ hơn.',
    'Saturation shows how full a stake pool is. Above 100% each person’s rewards fall, which nudges people towards smaller pools.',
    '饱和度表示权益池的充满程度。超过 100% 后每人奖励下降，以鼓励转向较小的池。',
  ], ['stake-pool', 'delegation', 'nudge']),
  t('active-stake', 'Active stake', 'Phần đặt cọc đang hoạt động', '活跃权益', [
    'Phần đặt cọc đang hoạt động là lượng ADA đã được tính vào epoch hiện tại để xét cơ hội tạo khối.',
    'Active stake is the ADA counted in the current epoch when block-producing chances are worked out.',
    '活跃权益是计入当前纪元、用于计算出块机会的 ADA 数量。',
  ], ['stake', 'epoch', 'controlled-stake']),
  t('controlled-stake', 'Controlled stake', 'Phần đặt cọc do bể kiểm soát', '受控权益', [
    'Phần đặt cọc do bể kiểm soát gồm ADA của người vận hành cộng với ADA mọi người ủy quyền cho bể.',
    'Controlled stake is the operator’s own ADA plus all ADA delegated to the pool.',
    '受控权益是运营者自有 ADA 加上所有委托给该池的 ADA。',
  ], ['stake-pool', 'saturation', 'active-stake']),
  t('cost-per-epoch', 'Cost per epoch', 'Phí cố định mỗi epoch', '每纪元固定费用', [
    'Đây là khoản ADA cố định người vận hành trừ từ phần thưởng của bể mỗi epoch để bù chi phí, trước khi chia cho người ủy quyền.',
    'This is the fixed ADA amount an operator takes from the pool’s rewards each epoch to cover costs before sharing the rest.',
    '指运营者每个纪元从池奖励中扣除的固定 ADA，用于覆盖成本，其余再分给委托人。',
  ], ['stake-pool-operator', 'epoch']),
  t('performance', 'Pool performance', 'Hiệu suất bể đặt cọc', '权益池表现', [
    'Hiệu suất là tỷ lệ số khối bể thực tạo so với số khối được phân công. Dưới 100% kéo dài là dấu hiệu máy chủ kém ổn định.',
    'Performance is blocks produced as a share of blocks assigned. Staying below 100% suggests an unreliable server.',
    '表现是实际出块数与分配出块数之比，长期低于 100% 说明服务器不稳定。',
  ], ['stake-pool', 'slot-leader']),
  t('relay-node', 'Relay node', 'Nút chuyển tiếp', '中继节点', [
    'Nút chuyển tiếp kết nối nút tạo khối với phần còn lại của mạng, giúp che chắn nút tạo khối khỏi bị tấn công trực tiếp.',
    'A relay node connects a block-producing node to the rest of the network and shields it from direct attack.',
    '中继节点连接出块节点与网络其余部分，使其免受直接攻击。',
  ], ['node', 'stake-pool-operator']),
  t('smash', 'SMASH', 'SMASH', 'SMASH', [
    'SMASH là máy chủ tổng hợp thông tin mô tả bể đặt cọc (tên, mã, trang web) để ví hiển thị danh sách bể đáng tin hơn.',
    'SMASH is a server that collects stake pool details (name, ticker, website) so wallets can show a more reliable list.',
    'SMASH 是汇总权益池信息（名称、代码、网站）的服务器，使钱包显示更可靠的列表。',
  ], ['stake-pool', 'metadata']),
  t('stake-address', 'Stake address', 'Địa chỉ đặt cọc', '质押地址', [
    'Địa chỉ đặt cọc trên Cardano bắt đầu bằng "stake1", dùng để theo dõi ủy quyền và nhận thưởng, không dùng để nhận chuyển khoản thường.',
    'A Cardano stake address starts with “stake1”. It tracks delegation and rewards and is not for ordinary payments.',
    'Cardano 质押地址以 “stake1” 开头，用于追踪委托和奖励，不用于普通收款。',
  ], ['payment-address', 'stake-key', 'delegation']),
  t('stake-key', 'Stake key', 'Khóa đặt cọc', '质押密钥', [
    'Khóa đặt cọc là cặp khóa kiểm soát việc ủy quyền và rút thưởng, tách riêng với khóa chi tiêu.',
    'The stake key controls delegation and reward withdrawal and is separate from the spending key.',
    '质押密钥控制委托和奖励提取，与支付密钥分开。',
  ], ['stake-address', 'key-pair']),
  t('payment-address', 'Payment address', 'Địa chỉ thanh toán', '支付地址', [
    'Địa chỉ thanh toán trên Cardano bắt đầu bằng "addr1", dùng để nhận ADA và token.',
    'A Cardano payment address starts with “addr1” and receives ADA and tokens.',
    'Cardano 支付地址以 “addr1” 开头，用于接收 ADA 和代币。',
  ], ['stake-address', 'address']),
  t('external-address', 'External address', 'Địa chỉ nhận bên ngoài', '外部地址', [
    'Địa chỉ nhận bên ngoài là địa chỉ ví đưa cho người khác để nhận tiền, phân biệt với địa chỉ nội bộ mà ví dùng để nhận tiền thối.',
    'An external address is one you give others to be paid at, as opposed to internal addresses the wallet uses for change.',
    '外部地址是提供给他人用于收款的地址，区别于钱包内部用于接收找零的地址。',
  ], ['payment-address', 'utxo-unspent-transaction-output']),
  t('franken-address', 'Franken address', 'Địa chỉ ghép (Franken)', '拼接地址（Franken）', [
    'Địa chỉ ghép có phần thanh toán của ví này và phần đặt cọc của ví khác, nên tiền thuộc một người nhưng quyền đặt cọc tính cho người kia.',
    'A Franken address joins one wallet’s payment part with another’s staking part, so one person owns the funds while the stake counts for the other.',
    '拼接地址由一个钱包的支付部分与另一钱包的质押部分组成，资金归一人，质押权益归另一人。',
  ], ['payment-address', 'stake-address']),
  t('eutxo-extended-unspent-transaction-output', 'EUTXO (extended UTXO)', 'UTXO mở rộng (EUTXO)', '扩展 UTXO（EUTXO）', [
    'EUTXO là mô hình sổ cái của Cardano, mở rộng UTXO của Bitcoin bằng cách gắn thêm dữ liệu và điều kiện chi tiêu, nhờ đó chạy được hợp đồng thông minh.',
    'EUTXO is Cardano’s ledger model. It extends Bitcoin’s UTXO with attached data and spending conditions so it can run smart contracts.',
    'EUTXO 是 Cardano 的账本模型，在比特币 UTXO 基础上附加数据和支出条件，从而支持智能合约。',
  ], ['utxo-unspent-transaction-output', 'datum', 'redeemer', 'determinism', 'account-based-model'], {
    star: true, src: ['eutxo-paper'],
    mix: ['Điểm mạnh là biết trước kết quả và phí. Điểm khó là nhiều người không thể cùng dùng một UTXO trong một khối, nên DApp phải thiết kế khác Ethereum.', 'Its strength is knowing results and fees in advance. The difficulty is that many users cannot spend one UTXO in the same block, so DApps must be designed differently from Ethereum.', '优势是可预知结果和费用；难点是同一区块内多人无法同时使用同一 UTXO，DApp 设计须有别于以太坊。'],
  }),
  t('datum', 'Datum', 'Datum (dữ liệu đính kèm)', 'Datum（附加数据）', [
    'Datum là dữ liệu gắn với một EUTXO, lưu trạng thái của hợp đồng, ví dụ hạn chót hay người thụ hưởng.',
    'A datum is data attached to an EUTXO that stores contract state, such as a deadline or beneficiary.',
    'Datum 是附加在 EUTXO 上的数据，用于保存合约状态，如截止时间或受益人。',
  ], ['redeemer', 'eutxo-extended-unspent-transaction-output', 'script']),
  t('redeemer', 'Redeemer', 'Redeemer (dữ liệu mở khóa)', 'Redeemer（解锁数据）', [
    'Redeemer là dữ liệu người dùng gửi khi muốn chi tiêu một EUTXO, để hợp đồng xét có cho phép hay không.',
    'A redeemer is data a user supplies when spending an EUTXO, which the contract checks before allowing it.',
    'Redeemer 是用户花费 EUTXO 时提交的数据，由合约据此判断是否允许。',
  ], ['datum', 'script', 'eutxo-extended-unspent-transaction-output']),
  t('script', 'Script (validator script)', 'Kịch bản xác thực (script)', '验证脚本', [
    'Script là đoạn mã trên chuỗi trả lời đúng hoặc sai cho câu hỏi: khoản tiền này có được chi tiêu trong giao dịch này không.',
    'A script is on-chain code that answers true or false to one question: may these funds be spent in this transaction?',
    '脚本是链上代码，用真或假回答：这笔资金能否在该交易中支出。',
  ], ['datum', 'redeemer', 'plutus']),
  t('determinism', 'Determinism', 'Tính tất định', '确定性', [
    'Tính tất định nghĩa là kết quả và phí của giao dịch biết trước khi gửi. Trên Cardano, giao dịch không hợp lệ thường bị loại trước khi mất phí.',
    'Determinism means a transaction’s result and fee are known before it is sent. On Cardano an invalid transaction is normally rejected before costing a fee.',
    '确定性指交易发送前即可知道结果和费用。在 Cardano 上，无效交易通常在收费前就被拒绝。',
  ], ['fee', 'eutxo-extended-unspent-transaction-output', 'gas']),
  t('local-state', 'Local state', 'Trạng thái cục bộ', '局部状态', [
    'Trạng thái cục bộ nghĩa là giao dịch chỉ phụ thuộc vào các đầu vào của chính nó, không phụ thuộc dữ liệu chung của toàn mạng.',
    'Local state means a transaction depends only on its own inputs, not on network-wide data.',
    '局部状态指交易仅取决于自身输入，而非全网共享数据。',
  ], ['global-state', 'eutxo-extended-unspent-transaction-output', 'determinism']),
  t('concurrency', 'Concurrency', 'Tính đồng thời', '并发', [
    'Tính đồng thời là khả năng nhiều người cùng thao tác mà không cản trở nhau. Với EUTXO, ứng dụng chia trạng thái ra nhiều UTXO để đạt điều này.',
    'Concurrency lets many people act without blocking each other. With EUTXO, applications split state across several UTXOs to achieve it.',
    '并发是多人同时操作而互不阻塞的能力。在 EUTXO 中，应用将状态拆分到多个 UTXO 来实现。',
  ], ['parallelism', 'batching', 'eutxo-extended-unspent-transaction-output']),
  t('parallelism', 'Parallelism', 'Xử lý song song', '并行', [
    'Xử lý song song là thực hiện nhiều việc thật sự cùng lúc, ví dụ kiểm tra nhiều giao dịch không liên quan trên nhiều lõi máy tính.',
    'Parallelism is doing several things at exactly the same time, such as checking unrelated transactions on different processor cores.',
    '并行是真正同时执行多项任务，如在多个处理器核心上验证互不相关的交易。',
  ], ['concurrency', 'throughput']),
  t('batching', 'Batching', 'Gom lô', '批处理', [
    'Gom lô là gộp nhiều khoản thanh toán hoặc lệnh vào một giao dịch để tiết kiệm phí và chỗ trong khối.',
    'Batching combines many payments or orders into one transaction to save fees and block space.',
    '批处理是将多笔支付或订单合并为一笔交易，以节省费用和区块空间。',
  ], ['fee', 'concurrency', 'layer-2']),
  t('pipelining', 'Pipelining', 'Truyền khối gối đầu', '流水线传播', [
    'Truyền khối gối đầu là gửi khối mới đi tiếp trước khi kiểm tra xong toàn bộ, giảm thời gian chết giữa các khối.',
    'Pipelining passes a new block on before it has been fully checked, cutting dead time between blocks.',
    '流水线传播是在完成全部验证前就转发新区块，减少区块之间的空闲时间。',
  ], ['block-propagation', 'vasil']),
  t('plutus', 'Plutus', 'Plutus', 'Plutus', [
    'Plutus là nền tảng hợp đồng thông minh của Cardano, dựa trên ngôn ngữ Haskell, chạy từ tháng 9/2021. Nhiều nhà phát triển nay viết bằng Aiken rồi biên dịch sang Plutus.',
    'Plutus is Cardano’s smart contract platform, based on Haskell and live since September 2021. Many developers now write in Aiken, which compiles to Plutus.',
    'Plutus 是 Cardano 基于 Haskell 的智能合约平台，2021 年 9 月上线。如今许多开发者使用 Aiken 编写并编译为 Plutus。',
  ], ['smart-contracts', 'haskell', 'marlowe', 'script']),
  t('plutus-pioneer-program', 'Plutus Pioneer Program', 'Chương trình Plutus Pioneer', 'Plutus 先锋计划', [
    'Plutus Pioneer là khóa học trực tuyến miễn phí do IOG tổ chức từ năm 2021 để đào tạo lập trình viên viết hợp đồng Plutus.',
    'The Plutus Pioneer Program was a free online course run by IOG from 2021 to train developers in Plutus contracts.',
    'Plutus 先锋计划是 IOG 自 2021 年起举办的免费在线课程，培训开发者编写 Plutus 合约。',
  ], ['plutus', 'iog']),
  t('haskell', 'Haskell', 'Ngôn ngữ Haskell', 'Haskell 语言', [
    'Haskell là ngôn ngữ lập trình hàm có kiểu dữ liệu chặt chẽ, được chọn để xây Cardano vì dễ kiểm chứng tính đúng đắn.',
    'Haskell is a functional programming language with strict types, chosen to build Cardano because correctness is easier to verify.',
    'Haskell 是类型严格的函数式编程语言，因易于验证正确性而被用于构建 Cardano。',
  ], ['formal-verification', 'plutus']),
  t('marlowe', 'Marlowe', 'Marlowe', 'Marlowe', [
    'Marlowe là ngôn ngữ chuyên cho hợp đồng tài chính trên Cardano, thiết kế để người không lập trình cũng ghép được bằng khối lệnh.',
    'Marlowe is a language for financial contracts on Cardano, designed so that non-programmers can build them from blocks.',
    'Marlowe 是用于 Cardano 金融合约的专用语言，非程序员也可通过积木拼搭。',
  ], ['marlowe-playground', 'actus', 'plutus']),
  t('marlowe-playground', 'Marlowe Playground', 'Marlowe Playground', 'Marlowe Playground', [
    'Marlowe Playground là công cụ chạy trên trình duyệt để viết, mô phỏng và kiểm tra hợp đồng Marlowe trước khi triển khai.',
    'The Marlowe Playground is a browser tool for writing, simulating and checking Marlowe contracts before deployment.',
    'Marlowe Playground 是在浏览器中编写、模拟和检验 Marlowe 合约的工具。',
  ], ['marlowe', 'testnet']),
  t('actus', 'ACTUS', 'Chuẩn ACTUS', 'ACTUS 标准', [
    'ACTUS là chuẩn mô tả hợp đồng tài chính như khoản vay, trái phiếu bằng thuật toán thống nhất để máy tính tính đúng dòng tiền.',
    'ACTUS is a standard that describes financial contracts such as loans and bonds as uniform algorithms so computers calculate the cash flows consistently.',
    'ACTUS 是以统一算法描述贷款、债券等金融合约的标准，使计算机一致地计算现金流。',
  ], ['marlowe', 'bond', 'smart-contracts'], { src: ['actus-org'] }),
  t('asset', 'Asset (on Cardano)', 'Tài sản trên Cardano', 'Cardano 资产', [
    'Trên Cardano, tài sản là ADA hoặc bất kỳ token nào ghi trên sổ cái, xác định bằng mã chính sách và tên tài sản.',
    'On Cardano an asset is ADA or any token on the ledger, identified by its policy ID and asset name.',
    '在 Cardano 上，资产指 ADA 或账本上的任何代币，由策略 ID 和资产名称标识。',
  ], ['policy-id', 'asset-name', 'native-tokens']),
  t('asset-name', 'Asset name', 'Tên tài sản', '资产名称', [
    'Tên tài sản phân biệt các token cùng một mã chính sách, ví dụ từng NFT trong một bộ sưu tập.',
    'The asset name tells apart tokens that share a policy ID, such as each NFT in a collection.',
    '资产名称用于区分同一策略 ID 下的代币，如同一系列中的各个 NFT。',
  ], ['policy-id', 'asset']),
  t('policy-id', 'Policy ID', 'Mã chính sách', '策略 ID', [
    'Mã chính sách là mã băm của quy tắc đúc token trên Cardano, cho biết ai được đúc hoặc đốt và tới khi nào.',
    'A policy ID is the hash of the minting rules of a Cardano token: who may mint or burn it and until when.',
    '策略 ID 是 Cardano 代币铸造规则的哈希值，规定谁可铸造或销毁以及截止时间。',
  ], ['token-minting', 'asset-name', 'native-tokens'], { ex: ['Muốn biết một NFT có thật thuộc bộ sưu tập không, hãy so mã chính sách với mã do tác giả công bố.', 'To check that an NFT belongs to a collection, compare its policy ID with the one the creator published.', '要确认 NFT 是否属于某系列，可将其策略 ID 与创作者公布的对照。'] }),
  t('native-tokens', 'Native tokens', 'Token gốc', '原生代币', [
    'Token gốc trên Cardano được sổ cái hỗ trợ trực tiếp như ADA, nên tạo và chuyển mà không cần hợp đồng thông minh.',
    'Native tokens on Cardano are handled by the ledger itself, like ADA, so they can be created and sent without a smart contract.',
    'Cardano 的原生代币由账本直接支持，与 ADA 相同，创建和转账无需智能合约。',
  ], ['multi-asset', 'policy-id', 'token'], { mix: ['Trên Ethereum, token ERC-20 là một hợp đồng. Trên Cardano, token là một mục trên sổ cái, nên ít mã phải kiểm toán hơn.', 'On Ethereum an ERC-20 token is a contract. On Cardano it is a ledger entry, so there is less code to audit.', '以太坊上的 ERC-20 代币是合约，而 Cardano 代币是账本条目，需审计的代码更少。'] }),
  t('multi-asset', 'Multi-asset ledger', 'Sổ cái đa tài sản', '多资产账本', [
    'Sổ cái đa tài sản ghi nhận nhiều loại tài sản cùng lúc, nên một giao dịch Cardano có thể chuyển ADA và nhiều token khác nhau.',
    'A multi-asset ledger records many kinds of asset at once, so one Cardano transaction can move ADA and several tokens.',
    '多资产账本可同时记录多种资产，因此一笔 Cardano 交易可转移 ADA 和多种代币。',
  ], ['native-tokens', 'asset']),
  t('metadata', 'Metadata', 'Siêu dữ liệu', '元数据', [
    'Siêu dữ liệu là thông tin mô tả gắn thêm vào giao dịch hoặc token, như tên, hình ảnh, chứng từ.',
    'Metadata is descriptive information attached to a transaction or token, such as a name, image or document reference.',
    '元数据是附加在交易或代币上的描述信息，如名称、图片或凭证。',
  ], ['on-chain-message', 'nft-non-fungible-token', 'smash']),
  t('on-chain-message', 'On-chain message', 'Tin nhắn trên chuỗi', '链上消息', [
    'Tin nhắn trên chuỗi là văn bản gửi kèm giao dịch qua siêu dữ liệu. Nội dung công khai và không xóa được.',
    'An on-chain message is text sent with a transaction as metadata. It is public and cannot be deleted.',
    '链上消息是通过元数据随交易发送的文本，内容公开且无法删除。',
  ], ['metadata', 'on-chain']),
  t('hydra', 'Hydra', 'Hydra', 'Hydra', [
    'Hydra là họ giải pháp lớp 2 của Cardano, cho một nhóm người giao dịch nhanh ngoài chuỗi rồi chốt kết quả lên chuỗi chính.',
    'Hydra is Cardano’s family of layer 2 solutions that let a group transact quickly off-chain and settle the result on the main chain.',
    'Hydra 是 Cardano 的第二层方案家族，让一组参与者在链下快速交易，再将结果结算到主链。',
  ], ['hydra-head', 'layer-2', 'scalability']),
  t('hydra-head', 'Hydra Head', 'Hydra Head', 'Hydra Head', [
    'Hydra Head là một "sổ cái nhỏ" giữa một nhóm người tham gia, giao dịch gần như tức thì và phí rất thấp cho tới khi đóng lại.',
    'A Hydra Head is a mini-ledger among a group of participants, with near-instant, very cheap transactions until it is closed.',
    'Hydra Head 是一组参与者之间的“小账本”，在关闭前交易近乎即时且费用极低。',
  ], ['hydra', 'layer-2']),
  t('mithril', 'Mithril', 'Mithril', 'Mithril', [
    'Mithril dùng chữ ký của nhiều bể đặt cọc để xác nhận bản chụp sổ cái, giúp nút mới đồng bộ nhanh thay vì tải cả lịch sử.',
    'Mithril uses signatures from many stake pools to certify a ledger snapshot, so a new node syncs quickly instead of replaying history.',
    'Mithril 利用众多权益池的签名认证账本快照，使新节点快速同步，无需重放历史。',
  ], ['bootstrapping', 'node', 'multisig']),
  t('midnight', 'Midnight', 'Midnight', 'Midnight', [
    'Midnight là blockchain hướng tới bảo vệ dữ liệu, liên kết với hệ sinh thái Cardano, dùng bằng chứng không tiết lộ thông tin để chọn điều gì công khai, điều gì giữ kín.',
    'Midnight is a data-protection blockchain linked to the Cardano ecosystem. It uses zero-knowledge proofs to choose what is public and what stays private.',
    'Midnight 是与 Cardano 生态相连、注重数据保护的区块链，利用零知识证明决定哪些公开、哪些保密。',
  ], ['zero-knowledge-proofs-zkp', 'sidechain', 'cardano']),
  t('treasury', 'Treasury', 'Ngân quỹ', '国库', [
    'Ngân quỹ Cardano tích lũy một phần phí và lượng ADA phát hành mới, dùng để tài trợ phát triển theo biểu quyết của cộng đồng.',
    'Cardano’s treasury collects a share of fees and new ADA and funds development approved by community vote.',
    'Cardano 国库积累部分费用和新发行的 ADA，经社区投票用于资助开发。',
  ], ['voltaire', 'project-catalyst', 'governance']),
  t('project-catalyst', 'Project Catalyst', 'Project Catalyst', 'Project Catalyst', [
    'Project Catalyst là quỹ đổi mới của Cardano, bắt đầu từ năm 2020, nơi cộng đồng đề xuất dự án và người giữ ADA biểu quyết cấp vốn.',
    'Project Catalyst is Cardano’s innovation fund, begun in 2020, where the community proposes projects and ADA holders vote on funding.',
    'Project Catalyst 是始于 2020 年的 Cardano 创新基金，由社区提出项目，ADA 持有者投票决定资助。',
  ], ['treasury', 'governance']),
  t('cip-cardano-improvement-proposal', 'CIP (Cardano Improvement Proposal)', 'Đề xuất cải tiến Cardano (CIP)', 'Cardano 改进提案（CIP）', [
    'CIP là văn bản đề xuất thay đổi kỹ thuật hoặc quy trình của Cardano, công khai để cộng đồng thảo luận. CIP-1694 đặt nền cho quản trị phi tập trung.',
    'A CIP is a public document proposing a technical or process change to Cardano. CIP-1694 laid the basis for decentralized governance.',
    'CIP 是公开讨论的 Cardano 技术或流程变更提案。CIP-1694 奠定了去中心化治理的基础。',
  ], ['voltaire', 'governance'], { src: ['cips'] }),
  t('cardano-foundation', 'Cardano Foundation', 'Quỹ Cardano (Cardano Foundation)', 'Cardano 基金会', [
    'Cardano Foundation là tổ chức phi lợi nhuận tại Thụy Sĩ thúc đẩy ứng dụng, tiêu chuẩn và cộng đồng Cardano.',
    'The Cardano Foundation is a Swiss non-profit that promotes Cardano adoption, standards and community.',
    'Cardano 基金会是位于瑞士的非营利组织，推动 Cardano 的应用、标准和社区。',
  ], ['iog', 'emurgo', 'cardano']),
  t('iog', 'IOG (Input Output Global)', 'IOG (Input Output Global)', 'IOG（Input Output Global）', [
    'IOG là công ty nghiên cứu và kỹ thuật blockchain do Charles Hoskinson và Jeremy Wood lập năm 2015, đơn vị xây dựng Cardano.',
    'IOG is the blockchain research and engineering firm founded in 2015 by Charles Hoskinson and Jeremy Wood that built Cardano.',
    'IOG 是由 Charles Hoskinson 和 Jeremy Wood 于 2015 年创立的区块链研究与工程公司，负责构建 Cardano。',
  ], ['iohk', 'cardano']),
  t('iohk', 'IOHK', 'IOHK', 'IOHK', [
    'IOHK (Input Output Hong Kong) là tên cũ của IOG.',
    'IOHK (Input Output Hong Kong) is the former name of IOG.',
    'IOHK（Input Output Hong Kong）是 IOG 的旧称。',
  ], ['iog']),
  t('emurgo', 'EMURGO', 'EMURGO', 'EMURGO', [
    'EMURGO là một trong ba đơn vị sáng lập Cardano, phụ trách mảng thương mại, đầu tư và phát triển ví Yoroi.',
    'EMURGO is one of Cardano’s three founding entities. It handles commercial adoption and investment and develops the Yoroi wallet.',
    'EMURGO 是 Cardano 三大创始机构之一，负责商业推广和投资，并开发 Yoroi 钱包。',
  ], ['yoroi', 'cardano-foundation', 'iog']),
  t('research', 'Peer-reviewed research at Cardano', 'Nghiên cứu nền tảng của Cardano', 'Cardano 的研究基础', [
    'Cardano được xây dựa trên các bài báo mật mã học gửi tới hội nghị có bình duyệt, với Đại học Edinburgh là đối tác chính.',
    'Cardano is built on cryptography papers submitted to peer-reviewed conferences, with the University of Edinburgh as a main partner.',
    'Cardano 基于提交至同行评审会议的密码学论文构建，爱丁堡大学是主要合作方。',
  ], ['ouroboros', 'peer-review', 'iog']),
  t('daedalus', 'Daedalus', 'Ví Daedalus', 'Daedalus 钱包', [
    'Daedalus là ví máy tính của Cardano chạy một nút đầy đủ, tự kiểm tra toàn bộ blockchain nên an toàn nhưng tốn dung lượng.',
    'Daedalus is a Cardano desktop wallet that runs a full node. It checks the whole chain itself, which is secure but uses a lot of disk space.',
    'Daedalus 是运行全节点的 Cardano 桌面钱包，自行验证整条链，安全但占用空间大。',
  ], ['light-wallet', 'node', 'yoroi']),
  t('yoroi', 'Yoroi', 'Ví Yoroi', 'Yoroi 钱包', [
    'Yoroi là ví nhẹ của Cardano do EMURGO phát triển, chạy trên trình duyệt và điện thoại.',
    'Yoroi is a light Cardano wallet by EMURGO for browsers and phones.',
    'Yoroi 是 EMURGO 开发的 Cardano 轻钱包，可在浏览器和手机上使用。',
  ], ['light-wallet', 'emurgo', 'daedalus']),
  t('djed', 'Djed', 'Djed', 'Djed', [
    'Djed là stablecoin trên Cardano neo theo USD, bảo chứng vượt mức bằng ADA và dùng đồng dự trữ SHEN để hấp thụ biến động.',
    'Djed is a US dollar stablecoin on Cardano, over-collateralized with ADA and using a reserve coin, SHEN, to absorb price swings.',
    'Djed 是 Cardano 上锚定美元的稳定币，以 ADA 超额抵押，并用储备币 SHEN 吸收波动。',
  ], ['stablecoin', 'ada', 'usda']),
  t('usda', 'USDA', 'USDA', 'USDA', [
    'USDA là stablecoin neo theo USD trên Cardano, bảo chứng bằng tiền pháp định, phát triển qua nền tảng Anzens của EMURGO.',
    'USDA is a fiat-backed US dollar stablecoin on Cardano, developed through EMURGO’s Anzens platform.',
    'USDA 是 Cardano 上由法币支持、锚定美元的稳定币，通过 EMURGO 的 Anzens 平台开发。',
  ], ['stablecoin', 'anzens', 'djed']),
  t('anzens', 'Anzens', 'Anzens', 'Anzens', [
    'Anzens là nền tảng tài chính do EMURGO khởi xướng trên Cardano, gắn với stablecoin USDA.',
    'Anzens is a finance platform started by EMURGO on Cardano, linked to the USDA stablecoin.',
    'Anzens 是 EMURGO 在 Cardano 上发起的金融平台，与稳定币 USDA 相关。',
  ], ['usda', 'emurgo']),
  t('realfi', 'RealFi', 'Tài chính thực (RealFi)', '现实金融（RealFi）', [
    'RealFi là cách gọi việc dùng blockchain để cung cấp tín dụng, định danh cho người khó tiếp cận ngân hàng, thay vì chỉ đầu cơ.',
    'RealFi describes using blockchain to give credit and identity to people with little access to banks instead of only speculation.',
    'RealFi 指利用区块链为难以获得银行服务的人提供信贷和身份，而非仅用于投机。',
  ], ['defi-decentralized-finance', 'decentralized-identity', 'digital-divide']),
  t('ispo-initial-stake-pool-offering', 'ISPO (initial stake pool offering)', 'Gọi vốn qua đặt cọc (ISPO)', '首次权益池发行（ISPO）', [
    'ISPO là cách gọi vốn trên Cardano: người ủng hộ ủy quyền ADA cho bể của dự án, nhường phần thưởng và nhận token dự án.',
    'An ISPO raises funds on Cardano: supporters delegate ADA to the project’s pool, give up the rewards and receive project tokens.',
    'ISPO 是 Cardano 上的融资方式：支持者将 ADA 委托给项目权益池，放弃奖励以换取项目代币。',
  ], ['ico', 'delegation', 'stake-pool'], { mix: ['ADA gốc vẫn thuộc về bạn, nhưng bạn mất phần thưởng đã nhường và token nhận về có thể không có giá trị.', 'Your ADA stays yours, but you give up rewards and the tokens received may turn out worthless.', '本金 ADA 仍属于你，但你放弃了奖励，所得代币也可能毫无价值。'] }),
  t('babel-fees', 'Babel fees', 'Phí Babel', 'Babel 费用', [
    'Phí Babel là cơ chế cho người dùng trả phí giao dịch bằng token khác thay vì ADA, nhờ một bên khác nhận token và trả ADA hộ.',
    'Babel fees let people pay transaction fees in tokens other than ADA. Someone else takes the tokens and pays the ADA.',
    'Babel 费用机制允许用户以 ADA 以外的代币支付手续费，由他人接收代币并代付 ADA。',
  ], ['fee', 'native-tokens', 'ada']),
  t('tiered-pricing', 'Tiered pricing', 'Phí phân tầng', '分级定价', [
    'Phí phân tầng là ý tưởng chia không gian khối thành các mức phí khác nhau theo độ gấp của giao dịch. Đây là đề xuất, IOG đã thông báo ngừng triển khai trong năm 2026.',
    'Tiered pricing was a proposal to divide block space into fee levels by urgency. IOG announced in 2026 that it had been cancelled.',
    '分级定价是按交易紧急程度将区块空间划分为不同费率的提案，IOG 于 2026 年宣布取消。',
  ], ['fee-market', 'price-discrimination'], { src: ['cardano-forum'] }),
  t('sidechain-toolkit', 'Sidechain toolkit', 'Bộ công cụ chuỗi phụ', '侧链工具包', [
    'Bộ công cụ chuỗi phụ do IOG giới thiệu năm 2023, giúp dựng chuỗi riêng dựa trên mức an toàn của Cardano. Hướng này sau phát triển thành mô hình chuỗi đối tác.',
    'IOG’s sidechain toolkit, introduced in 2023, helped teams build chains drawing on Cardano’s security. The work later evolved into the partner chains model.',
    'IOG 于 2023 年推出的侧链工具包，帮助构建依托 Cardano 安全性的链，后来发展为伙伴链模式。',
  ], ['sidechain', 'evm-sidechain', 'midnight']),
  t('sidechain-certificate-creator', 'Sidechain certificate creator', 'Bộ tạo chứng nhận chuỗi phụ', '侧链证书生成器', [
    'Đây là thành phần của chuỗi phụ gom chữ ký để chứng nhận với chuỗi chính những khoản tiền được chuyển về.',
    'This sidechain component gathers signatures to certify to the main chain which funds are moving back.',
    '这是侧链组件，汇集签名以向主链证明哪些资金正在转回。',
  ], ['sidechain-toolkit', 'chain-follower']),
  t('chain-follower', 'Chain follower', 'Bộ theo dõi chuỗi', '链跟随器', [
    'Bộ theo dõi chuỗi là phần mềm đọc và lập chỉ mục các sự kiện trên blockchain để ứng dụng hoặc chuỗi phụ sử dụng.',
    'A chain follower is software that reads and indexes blockchain events for applications or sidechains.',
    '链跟随器是读取并索引链上事件、供应用或侧链使用的软件。',
  ], ['node', 'sidechain-toolkit']),
  t('evm-sidechain', 'EVM sidechain', 'Chuỗi phụ EVM', 'EVM 侧链', [
    'Chuỗi phụ EVM là chuỗi phụ thử nghiệm của IOG cho phép chạy hợp đồng Solidity bên cạnh Cardano.',
    'The EVM sidechain was an IOG proof of concept that ran Solidity contracts alongside Cardano.',
    'EVM 侧链是 IOG 的概念验证侧链，可在 Cardano 旁运行 Solidity 合约。',
  ], ['evm-ethereum-virtual-machine', 'sidechain', 'kevm']),
  t('kevm', 'KEVM', 'KEVM', 'KEVM', [
    'KEVM là bản mô tả chính xác máy ảo Ethereum bằng khung K, dùng để kiểm chứng hợp đồng thông minh bằng toán học.',
    'KEVM is a precise model of the Ethereum Virtual Machine in the K framework, used to verify smart contracts mathematically.',
    'KEVM 是用 K 框架对以太坊虚拟机的精确描述，用于以数学方式验证智能合约。',
  ], ['evm-ethereum-virtual-machine', 'formal-verification']),
  t('erc20-converter', 'ERC20 converter', 'Bộ chuyển đổi ERC20', 'ERC20 转换器', [
    'Bộ chuyển đổi ERC20 là công cụ đưa token từ Ethereum sang Cardano, được thử nghiệm với AGIX của SingularityNET.',
    'The ERC20 converter moved tokens from Ethereum to Cardano and was tried first with SingularityNET’s AGIX.',
    'ERC20 转换器用于将以太坊代币转移到 Cardano，首先以 SingularityNET 的 AGIX 试用。',
  ], ['blockchain-bridge', 'native-tokens']),
  t('certification', 'DApp certification', 'Chứng nhận DApp', 'DApp 认证', [
    'Chứng nhận DApp là quy trình kiểm tra ứng dụng theo nhiều mức, từ kiểm thử tự động tới kiểm chứng hình thức, để người dùng biết mức đáng tin.',
    'DApp certification checks applications at several levels, from automated tests to formal verification, so people know how far to trust them.',
    'DApp 认证按多个级别检验应用，从自动测试到形式化验证，使用户了解其可信程度。',
  ], ['formal-verification', 'dapp-store', 'dapp']),
  t('dapp-store', 'DApp store', 'Cửa hàng DApp', 'DApp 商店', [
    'Cửa hàng DApp là nơi tìm các ứng dụng phi tập trung, có thể kèm thông tin chứng nhận. Trên Cardano, tính năng này nằm trong ví Lace.',
    'A DApp store is a place to find decentralized applications, sometimes with certification details. On Cardano it is part of the Lace wallet.',
    'DApp 商店是查找去中心化应用的地方，可附带认证信息。在 Cardano 上，它集成于 Lace 钱包。',
  ], ['dapp', 'certification']),
  t('adrestia', 'Adrestia', 'Adrestia', 'Adrestia', [
    'Adrestia là bộ thư viện và giao diện lập trình của IOG giúp sàn giao dịch và ứng dụng kết nối với Cardano.',
    'Adrestia was IOG’s set of libraries and APIs for connecting exchanges and applications to Cardano.',
    'Adrestia 是 IOG 提供的库和接口集合，帮助交易所和应用接入 Cardano。',
  ], ['node', 'iog']),
  t('jormungandr', 'Jormungandr', 'Jormungandr', 'Jormungandr', [
    'Jormungandr là phần mềm nút viết bằng Rust, dùng trong mạng thử nghiệm có thưởng trước giai đoạn Shelley, nay không còn là nút chính.',
    'Jormungandr is node software in Rust, used in the incentivized testnet before Shelley and no longer the main node.',
    'Jormungandr 是用 Rust 编写的节点软件，曾用于 Shelley 前的激励测试网，现已不是主要节点。',
  ], ['node', 'testnet', 'shelley']),
  t('networking', 'Networking', 'Tầng mạng', '网络层', [
    'Tầng mạng là phần kết nối các nút Cardano để trao đổi khối và giao dịch theo cách ngang hàng.',
    'The networking layer connects Cardano nodes so they exchange blocks and transactions peer to peer.',
    '网络层连接 Cardano 节点，以点对点方式交换区块和交易。',
  ], ['peer-to-peer-p2p', 'relay-node', 'block-propagation']),
  t('sustainability', 'Blockchain sustainability', 'Tính bền vững của blockchain', '区块链可持续性', [
    'Tính bền vững gồm hai mặt: mạng tiêu thụ ít năng lượng, và có nguồn quỹ lâu dài để tự phát triển.',
    'Sustainability has two sides: low energy use and a long-term source of funds for development.',
    '可持续性包含两方面：低能耗，以及支持长期发展的资金来源。',
  ], ['pos-proof-of-stake', 'treasury', 'esg']),
  t('utxo-alliance', 'UTXO Alliance', 'Liên minh UTXO', 'UTXO 联盟', [
    'Liên minh UTXO là nhóm các dự án như IOG, Ergo, Nervos hợp tác nghiên cứu mô hình UTXO.',
    'The UTXO Alliance is a group of projects including IOG, Ergo and Nervos that work together on the UTXO model.',
    'UTXO 联盟由 IOG、Ergo、Nervos 等项目组成，合作研究 UTXO 模型。',
  ], ['utxo-unspent-transaction-output', 'interoperability']),
  t('cfund', 'cFund', 'Quỹ cFund', 'cFund 基金', [
    'cFund là quỹ đầu tư giai đoạn sớm do Wave Financial quản lý với sự tham gia của IOG, rót vốn cho công ty xây trên Cardano.',
    'cFund is an early-stage fund managed by Wave Financial with IOG’s backing that invests in companies building on Cardano.',
    'cFund 是由 Wave Financial 管理、IOG 参与的早期投资基金，投资基于 Cardano 的公司。',
  ], ['iog', 'project-catalyst']),
  t('blockademia', 'Blockademia', 'Blockademia', 'Blockademia', [
    'Blockademia là dự án trên Cardano lưu mã băm của tài liệu lên chuỗi để kiểm tra bản gốc.',
    'Blockademia is a Cardano project that stores document hashes on-chain so originals can be verified.',
    'Blockademia 是将文件哈希存储于链上以验证原件的 Cardano 项目。',
  ], ['hash-function', 'metadata']),
  t('blocktree', 'BlockTree', 'BlockTree', 'BlockTree', [
    'BlockTree là dự án dùng NFT trên Cardano để theo dõi cây trồng rừng giữa nhà tài trợ và người trồng tại châu Á.',
    'BlockTree is a project that uses Cardano NFTs to track reforestation between sponsors and planters in Asia.',
    'BlockTree 是利用 Cardano NFT 追踪亚洲植树项目中赞助者与种植者的项目。',
  ], ['nft-non-fungible-token', 'carbon-credit', 'esg']),
  t('cardano-cube', 'Cardano Cube', 'Cardano Cube', 'Cardano Cube', [
    'Cardano Cube là trang tra cứu các dự án và ứng dụng trong hệ sinh thái Cardano dưới dạng bản đồ.',
    'Cardano Cube is a site that maps projects and applications in the Cardano ecosystem.',
    'Cardano Cube 是以地图形式展示 Cardano 生态项目和应用的网站。',
  ], ['dapp', 'block-explorer']),
  t('dcone-crypto', 'DCOne Crypto', 'DCOne Crypto', 'DCOne Crypto', [
    'DCOne Crypto là trang web liệt kê các dự án trong hệ sinh thái Cardano.',
    'DCOne Crypto is a website listing projects in the Cardano ecosystem.',
    'DCOne Crypto 是列出 Cardano 生态项目的网站。',
  ], ['cardano-cube', 'dapp']),
  t('nft-calendar', 'NFT calendar', 'Lịch phát hành NFT', 'NFT 发行日历', [
    'Lịch phát hành NFT là trang tổng hợp các đợt mở bán NFT sắp tới để người sưu tầm theo dõi.',
    'An NFT calendar lists upcoming NFT sales for collectors to follow.',
    'NFT 发行日历汇总即将发售的 NFT，供收藏者关注。',
  ], ['nft-non-fungible-token', 'fomo']),
  t('cardano-stack-exchange', 'Cardano Stack Exchange', 'Cardano Stack Exchange', 'Cardano Stack Exchange', [
    'Cardano Stack Exchange là trang hỏi đáp do cộng đồng vận hành cho người dùng và lập trình viên Cardano.',
    'Cardano Stack Exchange is a community question-and-answer site for Cardano users and developers.',
    'Cardano Stack Exchange 是面向 Cardano 用户和开发者的社区问答网站。',
  ], ['cardano', 'open-source']),
];
