/** Blockchain, tài sản số, DeFi (kiến thức chung, không riêng mạng nào). */
import type { TermSource, Tri3 } from './types.ts';

const t = (s: string, en: string, vi: string, zh: string, def: Tri3, rel: string[] = [], extra: Partial<TermSource> = {}): TermSource =>
  ({ s, en, vi, zh, def, rel, ...extra });

export const BLOCKCHAIN_TERMS: TermSource[] = [
  t('blockchain', 'Blockchain', 'Chuỗi khối (blockchain)', '区块链', [
    'Blockchain là sổ cái được nhiều máy tính cùng lưu giữ, trong đó dữ liệu gom thành khối và mỗi khối chứa mã băm của khối trước, nên sửa khối cũ sẽ bị phát hiện ngay.',
    'A blockchain is a ledger kept by many computers. Data is grouped into blocks and each block holds the hash of the previous one, so altering an old block is immediately visible.',
    '区块链是由多台计算机共同保存的账本。数据按区块存放，每个区块包含前一区块的哈希值，因此篡改旧区块会立即被发现。',
  ], ['block', 'hash-function', 'consensus', 'decentralization'], {
    star: true, src: ['nakamoto', 'nist-blockchain'],
    ex: ['Một nhóm mười người, ai cũng giữ một cuốn sổ giống nhau. Muốn gian lận, bạn phải sửa cùng lúc hơn một nửa số cuốn sổ.', 'Ten people each keep the same notebook. To cheat, you would have to change more than half of them at once.', '十个人各持一本相同的账本，要作弊就必须同时修改一半以上的账本。'],
    mix: ['Blockchain bảo đảm dữ liệu không bị sửa sau khi ghi. Nó không bảo đảm dữ liệu đúng ngay từ đầu: ghi sai thì sai mãi.', 'A blockchain protects data from later changes. It does not make the data true in the first place.', '区块链保证数据写入后不被篡改，但不保证数据一开始就是真实的。'],
  }),
  t('bitcoin', 'Bitcoin (BTC)', 'Bitcoin (BTC)', '比特币（BTC）', [
    'Bitcoin là đồng tiền mã hóa đầu tiên, do Satoshi Nakamoto công bố năm 2008 và vận hành từ 2009, có nguồn cung tối đa 21 triệu đồng và không cần ngân hàng trung gian.',
    'Bitcoin is the first cryptocurrency, described by Satoshi Nakamoto in 2008 and running since 2009, with a maximum supply of 21 million and no bank in the middle.',
    '比特币是首个加密货币，由中本聪于 2008 年提出、2009 年开始运行，总量上限 2,100 万枚，无需银行中介。',
  ], ['pow-proof-of-work', 'bitcoin-halving', 'utxo-unspent-transaction-output', 'cryptocurrency'], { mix: ['Giao dịch Bitcoin không ẩn danh. Mọi giao dịch công khai trên chuỗi, chỉ là gắn với địa chỉ chứ không gắn với tên, và địa chỉ có thể bị truy ra chủ. Cũng không cần mua cả 1 BTC, vì mỗi đồng chia được thành 100 triệu satoshi.', 'Bitcoin is not anonymous. Every transaction is public; it is tied to an address rather than a name, and addresses can be traced to owners. You also need not buy a whole coin, since one BTC divides into 100 million satoshis.', '比特币并非匿名。所有交易都公开，只是对应地址而非姓名，而地址可能被追溯到所有者。也不必买一整枚，因为 1 BTC 可分为 1 亿聪。'], star: true, src: ['nakamoto'] }),
  t('ethereum', 'Ethereum (ETH)', 'Ethereum (ETH)', '以太坊（ETH）', [
    'Ethereum là blockchain công khai chạy hợp đồng thông minh, vận hành từ năm 2015. Từ tháng 9/2022 mạng chuyển từ bằng chứng công việc sang bằng chứng cổ phần.',
    'Ethereum is a public blockchain that runs smart contracts, live since 2015. In September 2022 it moved from proof of work to proof of stake.',
    '以太坊是运行智能合约的公共区块链，2015 年上线，2022 年 9 月由工作量证明转为权益证明。',
  ], ['smart-contracts', 'evm-ethereum-virtual-machine', 'gas', 'layer-2'], { mix: ['Ethereum là tên mạng lưới, còn ETH (ether) là đồng tiền dùng để trả phí trên mạng đó. Việc chuyển sang bằng chứng cổ phần giảm điện năng tiêu thụ chứ không làm phí giao dịch rẻ đi.', 'Ethereum is the network; ETH (ether) is the currency that pays fees on it. The move to proof of stake cut energy use, not transaction fees.', '以太坊是网络名称，ETH（以太币）是在该网络支付手续费的货币。转向权益证明降低了能耗，但并未降低交易费。'], star: true, src: ['ethereum-org'] }),
  t('cryptocurrency', 'Cryptocurrency', 'Tiền mã hóa', '加密货币', [
    'Tiền mã hóa là tài sản số dùng mật mã và mạng phi tập trung để ghi nhận quyền sở hữu, chuyển nhượng, không do ngân hàng trung ương phát hành.',
    'A cryptocurrency is a digital asset that uses cryptography and a decentralized network to record ownership and transfers, and is not issued by a central bank.',
    '加密货币是利用密码学和去中心化网络记录所有权与转移的数字资产，并非由中央银行发行。',
  ], ['bitcoin', 'crypto-asset', 'stablecoin', 'fiat-currency'], {
    star: true, src: ['bis'],
    mix: ['Tại Việt Nam, tiền mã hóa không phải tiền tệ và không phải phương tiện thanh toán hợp pháp. Luật Công nghiệp công nghệ số xếp tài sản mã hóa vào nhóm tài sản số.', 'In Vietnam cryptocurrency is neither money nor a lawful means of payment. The Digital Technology Industry Law treats crypto assets as a type of digital asset.', '在越南，加密货币不是法定货币，也不是合法支付手段。《数字技术产业法》将加密资产归为数字资产的一类。'],
  }),
  t('crypto-asset', 'Crypto asset', 'Tài sản mã hóa', '加密资产', [
    'Tài sản mã hóa là tài sản số dùng mật mã để xác thực khi tạo lập, phát hành, lưu trữ và chuyển giao. Tiền mã hóa, stablecoin, token chứng khoán và NFT đều thuộc nhóm này.',
    'A crypto asset is a digital asset authenticated by cryptography when it is created, issued, stored and transferred. Cryptocurrencies, stablecoins, security tokens and NFTs all belong here.',
    '加密资产是在创建、发行、存储和转移过程中以密码学验证的数字资产，包括加密货币、稳定币、证券型代币和 NFT。',
  ], ['cryptocurrency', 'token', 'security-token', 'regulatory-sandbox'], {
    ex: ['Việt Nam thí điểm thị trường tài sản mã hóa theo Nghị quyết 05/2025/NQ-CP; Luật Công nghiệp công nghệ số có hiệu lực từ 1/1/2026.', 'Vietnam is piloting a crypto-asset market under Resolution 05/2025/NQ-CP; the Digital Technology Industry Law took effect on 1 January 2026.', '越南依据第 05/2025/NQ-CP 号决议试点加密资产市场，《数字技术产业法》自 2026 年 1 月 1 日起生效。'],
  }),
  t('block', 'Block', 'Khối', '区块', [
    'Khối là gói dữ liệu gồm nhiều giao dịch đã xác nhận, kèm mã băm của khối trước để nối thành chuỗi.',
    'A block is a bundle of confirmed transactions plus the hash of the previous block, which links blocks into a chain.',
    '区块是一组已确认交易的数据包，并包含前一区块的哈希值，从而连成链。',
  ], ['block-header', 'block-height', 'block-size', 'genesis-block'], { src: ['nakamoto'] }),
  t('block-header', 'Block header', 'Đầu khối', '区块头', [
    'Đầu khối là phần tóm tắt của một khối, gồm mã băm khối trước, thời gian và gốc Merkle đại diện cho mọi giao dịch bên trong.',
    'The block header summarizes a block: the previous block’s hash, a timestamp and the Merkle root representing all transactions inside.',
    '区块头是区块的摘要，包括前一区块哈希、时间戳以及代表所有交易的默克尔根。',
  ], ['block', 'merkle-tree', 'light-wallet'], { src: ['nakamoto'] }),
  t('block-height', 'Block height', 'Chiều cao khối', '区块高度', [
    'Chiều cao khối là số thứ tự của một khối, tính từ khối đầu tiên (khối số 0).',
    'Block height is a block’s position in the chain, counted from the first block (block 0).',
    '区块高度是区块在链上的序号，从首个区块（第 0 块）开始计算。',
  ], ['block', 'genesis-block', 'bitcoin-halving']),
  t('block-size', 'Block size', 'Kích thước khối', '区块大小', [
    'Kích thước khối là dung lượng dữ liệu tối đa mỗi khối chứa được. Khối lớn hơn xử lý nhiều giao dịch hơn nhưng khó lan truyền và khó chạy nút hơn.',
    'Block size is the maximum data a block can hold. Bigger blocks fit more transactions but spread more slowly and make nodes harder to run.',
    '区块大小是每个区块可容纳的最大数据量。区块越大，交易越多，但传播更慢、运行节点更难。',
  ], ['block', 'throughput', 'scalability']),
  t('block-time', 'Block time', 'Thời gian tạo khối', '出块时间', [
    'Thời gian tạo khối là khoảng cách trung bình giữa hai khối liên tiếp: Bitcoin khoảng 10 phút, Ethereum 12 giây, Cardano khoảng 20 giây.',
    'Block time is the average gap between two blocks: about 10 minutes on Bitcoin, 12 seconds on Ethereum and about 20 seconds on Cardano.',
    '出块时间是相邻两个区块的平均间隔：比特币约 10 分钟，以太坊 12 秒，Cardano 约 20 秒。',
  ], ['finality', 'throughput', 'block']),
  t('block-reward', 'Block reward', 'Phần thưởng khối', '区块奖励', [
    'Phần thưởng khối là số đồng tiền mới cùng phí giao dịch trả cho người tạo ra khối hợp lệ.',
    'The block reward is the new coins plus transaction fees paid to whoever produces a valid block.',
    '区块奖励是支付给有效区块生产者的新发行代币及交易手续费。',
  ], ['bitcoin-halving', 'pow-proof-of-work', 'incentive']),
  t('block-propagation', 'Block propagation', 'Lan truyền khối', '区块传播', [
    'Lan truyền khối là quá trình một khối mới được gửi tới mọi nút trong mạng để kiểm tra và lưu lại.',
    'Block propagation is how a new block travels to every node so that it can be checked and stored.',
    '区块传播是新区块发送到网络各节点进行验证和保存的过程。',
  ], ['node', 'orphaned-block', 'peer-to-peer-p2p']),
  t('block-explorer', 'Block explorer', 'Trình khám phá khối', '区块浏览器', [
    'Trình khám phá khối là trang web tra cứu công khai mọi giao dịch, địa chỉ và khối trên blockchain, như Etherscan hoặc Cardanoscan.',
    'A block explorer is a website for looking up any transaction, address or block, such as Etherscan or Cardanoscan.',
    '区块浏览器是可公开查询链上交易、地址和区块的网站，如 Etherscan 或 Cardanoscan。',
  ], ['transaction-tx', 'address', 'on-chain'], { mix: ['Trang tra cứu chỉ để xem, không giữ tiền và không hoàn được giao dịch. Trang nào đòi cụm từ khôi phục để “kiểm tra giao dịch” là lừa đảo.', 'An explorer only displays data. It holds no funds and cannot reverse a transaction. A site that asks for your recovery phrase to “check a transaction” is a scam.', '区块浏览器只供查看，不保管资金，也无法撤销交易。凡以“核查交易”为由索要助记词的网站都是诈骗。'], src: ['ethereum-org'], star: true }),
  t('genesis-block', 'Genesis block', 'Khối khởi nguyên', '创世区块', [
    'Khối khởi nguyên là khối đầu tiên của một blockchain, được viết sẵn vì không có khối nào trước nó.',
    'The genesis block is the first block of a blockchain, hard-coded because nothing comes before it.',
    '创世区块是区块链的第一个区块，因前面没有区块而被预先写定。',
  ], ['block', 'bootstrapping', 'block-height']),
  t('orphaned-block', 'Orphaned block', 'Khối mồ côi', '孤块', [
    'Khối mồ côi là khối hợp lệ nhưng bị loại khỏi chuỗi chính vì mạng đã chọn một khối khác cùng thời điểm.',
    'An orphaned block is valid but left out of the main chain because the network settled on a competing block.',
    '孤块是有效但未被主链采用的区块，因为网络选择了同时出现的另一个区块。',
  ], ['height-battles', 'slot-battles', 'finality']),
  t('hash-function', 'Hash function', 'Hàm băm', '哈希函数', [
    'Hàm băm biến dữ liệu bất kỳ thành chuỗi ký tự có độ dài cố định. Đổi một ký tự đầu vào, kết quả đổi hoàn toàn, và không thể suy ngược lại dữ liệu gốc.',
    'A hash function turns any data into a fixed-length string. Change one character and the output changes completely, and you cannot work backwards to the input.',
    '哈希函数将任意数据转换为固定长度的字符串。改动一个字符，结果完全不同，且无法反推原始数据。',
  ], ['blockchain', 'merkle-tree', 'pow-proof-of-work'], {
    star: true, src: ['nist-sha'],
    mix: ['Băm không phải mã hóa. Mã hóa có thể giải ngược bằng khóa, còn băm chỉ đi một chiều.', 'Hashing is not encryption. Encryption can be reversed with a key; hashing is one-way.', '哈希不是加密。加密可用密钥还原，哈希则是单向的。'],
  }),
  t('merkle-tree', 'Merkle tree', 'Cây Merkle', '默克尔树', [
    'Cây Merkle là cấu trúc băm từng cặp dữ liệu nhiều lần cho tới khi còn một mã gốc, giúp kiểm tra nhanh một giao dịch có nằm trong khối hay không.',
    'A Merkle tree hashes data in pairs repeatedly until one root remains, which lets anyone check quickly whether a transaction is in a block.',
    '默克尔树将数据两两哈希直至只剩一个根值，可快速验证某笔交易是否在区块中。',
  ], ['hash-function', 'block-header', 'light-wallet']),
  t('digital-signature', 'Digital signature', 'Chữ ký số', '数字签名', [
    'Chữ ký số là đoạn mã tạo bằng khóa riêng, chứng minh người ký đã đồng ý với nội dung và nội dung chưa bị sửa. Ai có khóa công khai đều kiểm tra được.',
    'A digital signature is created with a private key and proves that the signer approved the content and that it has not changed. Anyone with the public key can check it.',
    '数字签名由私钥生成，证明签名者认可内容且内容未被修改，任何人都可用公钥验证。',
  ], ['asymmetric-cryptography', 'key-pair', 'multisig'], { src: ['nist-dss'] }),
  t('asymmetric-cryptography', 'Asymmetric cryptography', 'Mật mã khóa công khai', '非对称加密', [
    'Mật mã khóa công khai dùng một cặp khóa: khóa công khai chia sẻ cho mọi người, khóa riêng giữ bí mật để ký hoặc giải mã.',
    'Asymmetric cryptography uses a pair of keys: a public key shared with everyone and a private key kept secret for signing or decrypting.',
    '非对称加密使用一对密钥：公钥公开分享，私钥保密，用于签名或解密。',
  ], ['key-pair', 'digital-signature', 'elliptic-curve-cryptography-ecc'], { src: ['nist-dss'] }),
  t('key-pair', 'Key pair', 'Cặp khóa', '密钥对', [
    'Cặp khóa gồm khóa riêng và khóa công khai gắn với nhau về toán học. Ai giữ khóa riêng thì kiểm soát tài sản.',
    'A key pair is a private key and a mathematically linked public key. Whoever holds the private key controls the assets.',
    '密钥对由数学上关联的私钥和公钥组成，持有私钥者即控制资产。',
  ], ['asymmetric-cryptography', 'recovery-phrase', 'wallet']),
  t('elliptic-curve-cryptography-ecc', 'Elliptic curve cryptography (ECC)', 'Mật mã đường cong elliptic (ECC)', '椭圆曲线密码学（ECC）', [
    'ECC là mật mã khóa công khai dựa trên đường cong elliptic, cho mức an toàn tương đương RSA với khóa ngắn hơn nhiều.',
    'ECC is public-key cryptography built on elliptic curves, giving security similar to RSA with much shorter keys.',
    'ECC 是基于椭圆曲线的公钥密码学，以短得多的密钥提供与 RSA 相当的安全性。',
  ], ['secp', 'edwards-curve-digital-signature-algorithm-eddsa', 'quantum-computing'], { src: ['nist-dss'] }),
  t('secp', 'SECP256k1', 'Đường cong SECP256k1', 'SECP256k1 曲线', [
    'SECP256k1 là đường cong elliptic mà Bitcoin và Ethereum dùng để tạo khóa và ký giao dịch.',
    'SECP256k1 is the elliptic curve Bitcoin and Ethereum use for keys and signatures.',
    'SECP256k1 是比特币和以太坊用于生成密钥和签名的椭圆曲线。',
  ], ['elliptic-curve-cryptography-ecc', 'digital-signature']),
  t('edwards-curve-digital-signature-algorithm-eddsa', 'EdDSA', 'Thuật toán chữ ký số EdDSA', 'EdDSA 签名算法', [
    'EdDSA là thuật toán chữ ký số trên đường cong Edwards, nhanh và tránh được lỗi do số ngẫu nhiên kém. Cardano và Solana dùng dạng Ed25519.',
    'EdDSA is a signature algorithm on Edwards curves. It is fast and avoids failures caused by poor randomness. Cardano and Solana use its Ed25519 form.',
    'EdDSA 是基于爱德华兹曲线的签名算法，速度快并避免随机数缺陷。Cardano 和 Solana 使用其 Ed25519 形式。',
  ], ['digital-signature', 'elliptic-curve-cryptography-ecc'], { src: ['nist-dss'] }),
  t('consensus', 'Consensus mechanism', 'Cơ chế đồng thuận', '共识机制', [
    'Cơ chế đồng thuận là bộ quy tắc giúp các máy tính không quen biết nhau thống nhất về cùng một phiên bản sổ cái.',
    'A consensus mechanism is the set of rules by which computers that do not know each other agree on one version of the ledger.',
    '共识机制是让互不相识的计算机就账本同一版本达成一致的规则。',
  ], ['pow-proof-of-work', 'pos-proof-of-stake', 'bft-byzantine-fault-tolerance'], { mix: ['Đồng thuận chỉ bảo đảm mọi máy có cùng một sổ cái, không bảo đảm dữ liệu nhập vào là đúng sự thật. Ghi sai xuất xứ hàng hóa lên chuỗi thì cả mạng vẫn đồng thuận về thông tin sai đó.', 'Consensus guarantees that every node holds the same ledger, not that the data entered is true. If a false product origin is recorded, the whole network agrees on the false record.', '共识只保证所有节点拥有同一账本，不保证录入的数据属实。若把虚假产地写入链上，全网也会对这条虚假记录达成一致。'], star: true, src: ['nist-blockchain'] }),
  t('pow-proof-of-work', 'Proof of work (PoW)', 'Bằng chứng công việc (PoW)', '工作量证明（PoW）', [
    'Bằng chứng công việc yêu cầu máy tính giải bài toán băm tốn điện để giành quyền tạo khối. Muốn tấn công phải có hơn một nửa sức tính toán của mạng.',
    'Proof of work makes computers solve energy-hungry hash puzzles to win the right to add a block. An attacker would need more than half of the network’s computing power.',
    '工作量证明要求计算机解决耗电的哈希难题以获得出块权，攻击者需掌握全网一半以上算力。',
  ], ['pos-proof-of-stake', 'hash-rate', 'bitcoin'], { mix: ['Thợ đào không giải bài toán có ích cho khoa học. Họ thử ngẫu nhiên hàng tỷ con số cho tới khi mã băm đủ nhỏ. Chính chi phí điện đó làm việc sửa lịch sử trở nên quá đắt.', 'Miners are not solving useful scientific problems. They try billions of random numbers until a hash is small enough. That energy cost is what makes rewriting history too expensive.', '矿工并不是在解决有科学价值的问题，而是随机尝试数十亿个数字，直到哈希值足够小。正是这种电力成本使篡改历史代价过高。'], star: true, src: ['nakamoto'] }),
  t('pos-proof-of-stake', 'Proof of stake (PoS)', 'Bằng chứng cổ phần (PoS)', '权益证明（PoS）', [
    'Bằng chứng cổ phần chọn người tạo khối theo số tiền họ đặt cọc trong mạng, thay vì theo sức tính toán, nên tốn rất ít điện.',
    'Proof of stake picks block producers according to the coins they have staked instead of computing power, so it uses very little electricity.',
    '权益证明依据质押代币数量而非算力选择出块者，因此耗电极少。',
  ], ['pow-proof-of-work', 'staking', 'ouroboros', 'slashing'], {
    star: true, src: ['ouroboros-paper', 'ethereum-org'],
    ex: ['Ethereum giảm khoảng 99,95% điện năng sau khi chuyển sang PoS tháng 9/2022.', 'Ethereum cut its energy use by about 99.95% after moving to PoS in September 2022.', '以太坊在 2022 年 9 月转为 PoS 后能耗下降约 99.95%。'],
  }),
  t('bft-byzantine-fault-tolerance', 'Byzantine fault tolerance (BFT)', 'Khả năng chịu lỗi Byzantine (BFT)', '拜占庭容错（BFT）', [
    'BFT là khả năng của hệ thống vẫn thống nhất được dù một phần thành viên gửi tin sai hoặc cố tình gian lận, thường là dưới một phần ba.',
    'BFT is a system’s ability to reach agreement even when some members fail or lie, usually up to just under one third.',
    'BFT 指系统在部分成员出错或作恶（通常不足三分之一）时仍能达成一致的能力。',
  ], ['consensus', 'ouroboros-bft', 'validator'], { src: ['lamport1982'] }),
  t('hash-rate', 'Hash rate', 'Tốc độ băm', '算力', [
    'Tốc độ băm là số phép băm mỗi giây mà máy đào hoặc cả mạng thực hiện, cho biết mức an toàn của mạng PoW.',
    'Hash rate is the number of hashes a miner or network computes each second and indicates how secure a PoW network is.',
    '算力是矿机或全网每秒完成的哈希次数，反映 PoW 网络的安全程度。',
  ], ['pow-proof-of-work', 'bitcoin']),
  t('bitcoin-halving', 'Bitcoin halving', 'Bitcoin halving (giảm nửa phần thưởng)', '比特币减半', [
    'Halving là sự kiện phần thưởng khối Bitcoin giảm một nửa sau mỗi 210.000 khối, khoảng 4 năm một lần. Lần gần nhất vào tháng 4/2024, còn 3,125 BTC mỗi khối.',
    'The halving cuts Bitcoin’s block reward in half every 210,000 blocks, about every four years. The latest, in April 2024, brought it to 3.125 BTC.',
    '减半指比特币区块奖励每 210,000 个区块（约四年）减少一半。最近一次在 2024 年 4 月，降至 3.125 BTC。',
  ], ['block-reward', 'bitcoin', 'supply-and-demand'], { src: ['nakamoto'] }),
  t('double-spending', 'Double spending', 'Chi tiêu hai lần', '双重支付', [
    'Chi tiêu hai lần là dùng cùng một đồng tiền số để trả cho hai nơi. Đây là vấn đề Bitcoin giải quyết mà không cần ngân hàng.',
    'Double spending is using the same digital coin to pay twice. It is the problem Bitcoin solved without a bank.',
    '双重支付是用同一笔数字货币支付两次，比特币在无银行的情况下解决了这一问题。',
  ], ['consensus', 'finality', 'bitcoin'], { src: ['nakamoto'] }),
  t('finality', 'Finality', 'Tính chung cuộc', '最终性', [
    'Tính chung cuộc là thời điểm một giao dịch không thể bị đảo ngược nữa, hoặc khả năng đảo ngược nhỏ tới mức bỏ qua được.',
    'Finality is the point after which a transaction can no longer be reversed, or the chance is negligible.',
    '最终性是交易不可逆转，或逆转概率可忽略不计的时点。',
  ], ['block-time', 'consensus', 'orphaned-block']),
  t('smart-contracts', 'Smart contract', 'Hợp đồng thông minh', '智能合约', [
    'Hợp đồng thông minh là chương trình lưu trên blockchain, tự động thực hiện khi điều kiện đã định được đáp ứng, không cần bên trung gian.',
    'A smart contract is a program stored on a blockchain that runs by itself when preset conditions are met, with no middleman.',
    '智能合约是存储在区块链上的程序，满足预设条件即自动执行，无需中介。',
  ], ['ethereum', 'dapp', 'oracle', 'transaction-cost'], {
    star: true, src: ['szabo1997', 'ethereum-org'],
    ex: ['Hợp đồng ký quỹ giữ tiền của người mua và tự chuyển cho người bán khi hàng được xác nhận đã giao.', 'An escrow contract holds the buyer’s money and pays the seller once delivery is confirmed.', '托管合约保管买家资金，确认交付后自动付给卖家。'],
    mix: ['Tên gọi dễ gây hiểu nhầm: nó không "thông minh" và không đương nhiên là hợp đồng theo luật. Mã có lỗi thì lỗi cũng tự động chạy.', 'The name misleads: it is not “smart” and not automatically a legal contract. If the code has a bug, the bug runs automatically too.', '名称容易误导：它并不“智能”，也不当然构成法律合同；代码有漏洞，漏洞也会自动执行。'],
  }),
  t('evm-ethereum-virtual-machine', 'Ethereum Virtual Machine (EVM)', 'Máy ảo Ethereum (EVM)', '以太坊虚拟机（EVM）', [
    'EVM là môi trường chạy hợp đồng thông minh của Ethereum, giống nhau trên mọi nút. Nhiều mạng khác tương thích EVM để dùng lại cùng mã và công cụ.',
    'The EVM is the environment that runs Ethereum smart contracts identically on every node. Many other networks are EVM-compatible to reuse the same code and tools.',
    'EVM 是以太坊运行智能合约的环境，在各节点上完全一致。许多网络兼容 EVM 以复用代码和工具。',
  ], ['smart-contracts', 'gas', 'evm-sidechain'], { src: ['ethereum-org'] }),
  t('gas', 'Gas', 'Phí gas', 'Gas 费', [
    'Gas là đơn vị đo lượng tính toán của một giao dịch trên Ethereum. Phí phải trả bằng lượng gas đã dùng nhân với giá gas.',
    'Gas measures the computation a transaction uses on Ethereum. The fee is gas used multiplied by the gas price.',
    'Gas 是衡量以太坊交易计算量的单位，费用等于消耗的 Gas 乘以 Gas 价格。',
  ], ['fee', 'fee-market', 'evm-ethereum-virtual-machine'], {
    src: ['ethereum-org'],
    f: ['Phí = (Gas đã dùng) × (Phí cơ bản + Phí ưu tiên)', 'Fee = (Gas used) × (Base fee + Priority fee)', '费用 = (已用 Gas) × (基础费 + 优先费)'],
    mix: ['Giao dịch thất bại vẫn mất phí gas, vì máy tính trong mạng đã phải tính toán.', 'A failed transaction still costs gas because the network already did the work.', '失败的交易仍需支付 Gas，因为网络已经完成了计算。'],
  }),
  t('fee', 'Transaction fee', 'Phí giao dịch', '交易手续费', [
    'Phí giao dịch là khoản trả cho mạng để xử lý giao dịch, vừa thưởng cho người vận hành vừa ngăn gửi rác.',
    'A transaction fee pays the network to process a transaction. It rewards operators and discourages spam.',
    '交易手续费是支付给网络处理交易的费用，既奖励运营者，也防止垃圾交易。',
  ], ['gas', 'fee-market', 'determinism']),
  t('fee-market', 'Fee market', 'Thị trường phí', '手续费市场', [
    'Thị trường phí là cơ chế người dùng cạnh tranh trả phí cao hơn để giao dịch được xử lý trước khi mạng đông.',
    'A fee market is where users bid higher fees to have their transactions processed first when the network is busy.',
    '手续费市场是网络拥堵时用户竞相出更高费用以优先处理交易的机制。',
  ], ['gas', 'mempool', 'supply-and-demand']),
  t('mempool', 'Mempool', 'Vùng chờ giao dịch (mempool)', '内存池', [
    'Mempool là nơi mỗi nút giữ tạm các giao dịch đã gửi nhưng chưa được đưa vào khối.',
    'The mempool is where each node holds transactions that have been sent but not yet put in a block.',
    '内存池是节点暂存已发送但尚未打包进区块的交易的地方。',
  ], ['fee-market', 'mev', 'transaction-tx']),
  t('mev', 'MEV (Maximal Extractable Value)', 'Giá trị khai thác tối đa (MEV)', '最大可提取价值（MEV）', [
    'MEV là lợi nhuận mà người tạo khối hoặc bot thu được nhờ sắp xếp, chèn hoặc loại giao dịch trong khối.',
    'MEV is profit that block producers or bots make by ordering, inserting or leaving out transactions in a block.',
    'MEV 是区块生产者或机器人通过排序、插入或排除交易获得的利润。',
  ], ['mempool', 'slippage', 'amm-automated-market-makers'], {
    src: ['daian2020'],
    ex: ['Tấn công kẹp: bot mua ngay trước lệnh lớn của bạn để đẩy giá, rồi bán ngay sau đó. Đặt mức trượt giá thấp giúp hạn chế.', 'In a sandwich attack a bot buys just before your large order to push the price up, then sells right after. A tight slippage limit helps.', '三明治攻击：机器人在你的大单前买入推高价格，随后立即卖出。设置较低滑点可减少损失。'],
  }),
  t('transaction-tx', 'Transaction (tx)', 'Giao dịch (tx)', '交易（tx）', [
    'Giao dịch là lệnh đã ký gửi lên blockchain để chuyển tài sản hoặc gọi hợp đồng thông minh. Mỗi giao dịch có một mã tra cứu riêng.',
    'A transaction is a signed instruction sent to a blockchain to move assets or call a smart contract. Each has a unique ID.',
    '交易是发送到区块链、用于转移资产或调用智能合约的已签名指令，每笔都有唯一编号。',
  ], ['block-explorer', 'fee', 'digital-signature']),
  t('utxo-unspent-transaction-output', 'UTXO (unspent transaction output)', 'Đầu ra giao dịch chưa chi (UTXO)', '未花费交易输出（UTXO）', [
    'UTXO là các "tờ tiền" chưa tiêu nằm ở một địa chỉ. Khi trả tiền, bạn dùng trọn tờ tiền và nhận tiền thối thành một UTXO mới. Bitcoin dùng mô hình này.',
    'UTXOs are unspent “banknotes” at an address. When you pay, a whole note is used and your change comes back as a new UTXO. Bitcoin works this way.',
    'UTXO 是地址中尚未花费的“纸币”。支付时整张用掉，找零成为新的 UTXO。比特币采用此模型。',
  ], ['account-based-model', 'eutxo-extended-unspent-transaction-output', 'bitcoin'], { src: ['nakamoto'] }),
  t('account-based-model', 'Account-based model', 'Mô hình tài khoản', '账户模型', [
    'Mô hình tài khoản lưu số dư của từng địa chỉ như tài khoản ngân hàng và cộng trừ sau mỗi giao dịch. Ethereum dùng mô hình này.',
    'The account-based model stores a balance per address, like a bank account, and adds or subtracts with each transaction. Ethereum uses it.',
    '账户模型像银行账户一样记录每个地址的余额，每笔交易后加减。以太坊采用此模型。',
  ], ['utxo-unspent-transaction-output', 'ethereum', 'global-state'], { src: ['ethereum-org'] }),
  t('global-state', 'Global state', 'Trạng thái toàn cục', '全局状态', [
    'Trạng thái toàn cục là bộ dữ liệu chung của cả mạng mà mọi giao dịch cùng đọc và sửa, nên hai giao dịch có thể ảnh hưởng nhau.',
    'Global state is the network-wide data that every transaction reads and changes, so two transactions can affect each other.',
    '全局状态是全网共享、所有交易都会读写的数据，因此两笔交易可能相互影响。',
  ], ['local-state', 'account-based-model', 'concurrency']),
  t('ledger', 'Ledger', 'Sổ cái', '账本', [
    'Sổ cái là bản ghi toàn bộ giao dịch và số dư. Trên blockchain, sổ cái được sao chép ở nhiều nút thay vì nằm ở một nơi.',
    'A ledger is the full record of transactions and balances. On a blockchain it is copied across many nodes instead of kept in one place.',
    '账本是全部交易和余额的记录。在区块链上，它被复制到许多节点，而非存于一处。',
  ], ['blockchain', 'node', 'hardware-wallet'], { mix: ['Đừng nhầm với Ledger, tên một hãng ví cứng của Pháp.', 'Not to be confused with Ledger, a French maker of hardware wallets.', '请勿与法国硬件钱包品牌 Ledger 混淆。'] }),
  t('node', 'Node', 'Nút mạng', '节点', [
    'Nút là máy tính chạy phần mềm của mạng blockchain, lưu sổ cái, kiểm tra và chuyển tiếp giao dịch.',
    'A node is a computer running a blockchain’s software: it stores the ledger and checks and relays transactions.',
    '节点是运行区块链软件的计算机，负责保存账本、验证并转发交易。',
  ], ['peer-to-peer-p2p', 'validator', 'relay-node']),
  t('peer-to-peer-p2p', 'Peer-to-peer (P2P)', 'Mạng ngang hàng (P2P)', '点对点（P2P）', [
    'Ngang hàng là cách các máy hoặc người dùng trao đổi trực tiếp với nhau, không qua máy chủ hay tổ chức trung gian.',
    'Peer-to-peer means computers or people deal with each other directly, with no central server or intermediary.',
    '点对点指计算机或用户彼此直接交换，无需中心服务器或中介。',
  ], ['node', 'p2p-lending', 'decentralization']),
  t('validator', 'Validator', 'Trình xác thực', '验证者', [
    'Trình xác thực là người đặt cọc tài sản để được kiểm tra giao dịch và đề xuất khối trong mạng bằng chứng cổ phần.',
    'A validator stakes assets to check transactions and propose blocks in a proof-of-stake network.',
    '验证者是在权益证明网络中质押资产、验证交易并提议区块的参与者。',
  ], ['pos-proof-of-stake', 'slashing', 'staking']),
  t('staking', 'Staking', 'Đặt cọc (staking)', '质押', [
    'Staking là khóa hoặc ủy quyền tài sản để góp phần bảo vệ mạng bằng chứng cổ phần và nhận thưởng.',
    'Staking is locking or delegating assets to help secure a proof-of-stake network in return for rewards.',
    '质押是锁定或委托资产以维护权益证明网络安全并获得奖励。',
  ], ['pos-proof-of-stake', 'delegation', 'liquid-staking', 'apr-annual-percentage-rate'], {
    star: true, src: ['ethereum-org'],
    mix: ['Staking không giống gửi tiết kiệm: không có bảo hiểm tiền gửi, giá tài sản có thể giảm nhiều hơn phần thưởng, và một số mạng khóa tiền hoặc phạt vi phạm.', 'Staking is not a savings account: there is no deposit insurance, the price can fall by more than the reward, and some networks lock funds or impose penalties.', '质押不同于存款：没有存款保险，价格跌幅可能超过奖励，有些网络还会锁定资金或罚没。'],
  }),
  t('stake', 'Stake', 'Phần đặt cọc', '权益', [
    'Phần đặt cọc là lượng tài sản tham gia bảo vệ mạng bằng chứng cổ phần, quyết định cơ hội tạo khối.',
    'Stake is the amount of an asset taking part in securing a proof-of-stake network. It sets the chance of producing blocks.',
    '权益是参与维护权益证明网络的资产数量，决定出块机会。',
  ], ['staking', 'active-stake', 'pos-proof-of-stake']),
  t('slashing', 'Slashing', 'Phạt cắt cọc (slashing)', '罚没', [
    'Slashing là hình phạt tịch thu một phần tiền cọc khi trình xác thực gian lận hoặc vi phạm quy tắc. Ethereum có cơ chế này, Cardano thì không.',
    'Slashing confiscates part of a validator’s stake for cheating or breaking the rules. Ethereum has it; Cardano does not.',
    '罚没是验证者作弊或违规时没收部分质押资产的惩罚。以太坊有此机制，Cardano 没有。',
  ], ['validator', 'staking', 'moral-hazard']),
  t('liquid-staking', 'Liquid staking', 'Đặt cọc thanh khoản', '流动性质押', [
    'Đặt cọc thanh khoản trả lại cho bạn một token đại diện cho phần đã đặt cọc, để vừa nhận thưởng vừa dùng được trong DeFi.',
    'Liquid staking gives you a token representing what you staked, so you earn rewards while still using it in DeFi.',
    '流动性质押会给你一个代表质押资产的代币，既可获得奖励，又能用于 DeFi。',
  ], ['staking', 'defi-decentralized-finance', 'liquidity'], { mix: ['Token đại diện có thể mất giá so với tài sản gốc khi nhiều người rút cùng lúc.', 'The token can trade below the underlying asset when many people exit at once.', '当大量用户同时退出时，该代币可能低于标的资产价格。'] }),
  t('incentive', 'Incentive', 'Động lực kinh tế', '激励', [
    'Động lực là phần thưởng hoặc hình phạt khiến người tham gia hành động có lợi cho hệ thống. Blockchain dùng động lực thay cho niềm tin vào một tổ chức.',
    'An incentive is a reward or penalty that leads people to act in the system’s interest. Blockchains rely on incentives instead of trust in one institution.',
    '激励是促使参与者按系统利益行事的奖惩。区块链以激励取代对单一机构的信任。',
  ], ['game-theory', 'nudge', 'tokenomics']),
  t('game-theory', 'Game theory', 'Lý thuyết trò chơi', '博弈论', [
    'Lý thuyết trò chơi nghiên cứu cách các bên ra quyết định khi kết quả của mỗi bên phụ thuộc vào lựa chọn của bên khác.',
    'Game theory studies how people decide when each one’s outcome depends on what others choose.',
    '博弈论研究当各方结果取决于他人选择时，人们如何决策。',
  ], ['nash-equilibrium', 'incentive', 'oligopoly'], { mix: ['Điểm cân bằng không phải là kết quả tốt nhất cho tất cả. Trong thế lưỡng nan của người tù, hai bên đều chọn hợp lý cho riêng mình nhưng cùng nhận kết quả tệ hơn so với hợp tác.', 'An equilibrium is not the best result for everyone. In the prisoner’s dilemma both sides choose sensibly for themselves yet end up worse off than if they had cooperated.', '均衡不等于对所有人最好的结果。在囚徒困境中，双方都做出对自己合理的选择，结局却都不如合作。'], star: true, src: ['nash1950'] }),
  t('tokenomics', 'Tokenomics', 'Kinh tế học token', '代币经济学', [
    'Tokenomics là thiết kế kinh tế của một token: tổng cung, phân bổ, lịch mở khóa, công dụng và cơ chế đốt hoặc phát hành thêm.',
    'Tokenomics is a token’s economic design: supply, allocation, unlock schedule, uses and any burning or new issuance.',
    '代币经济学是代币的经济设计，包括总量、分配、解锁计划、用途以及销毁或增发机制。',
  ], ['token-burning', 'allocation', 'market-capitalization'], { ex: ['Token mở khóa 20% tổng cung cho đội ngũ vào tháng sau là áp lực bán lớn, dù dự án đang có tin tốt.', 'If 20% of supply unlocks for the team next month, selling pressure can be heavy even with good news.', '若下月有 20% 的供应解锁给团队，即使有利好消息，抛压仍可能很大。'] }),
  t('token', 'Token', 'Token (mã thông báo)', '代币', [
    'Token là đơn vị tài sản số phát hành trên một blockchain có sẵn, đại diện cho tiền, quyền sử dụng, cổ phần hoặc vật sưu tầm.',
    'A token is a unit of digital asset issued on an existing blockchain. It can stand for money, access, shares or collectibles.',
    '代币是在现有区块链上发行的数字资产单位，可代表货币、使用权、股份或收藏品。',
  ], ['fungible-token', 'nft-non-fungible-token', 'token-ai', 'cryptocurrency'], { src: ['ethereum-org'], star: true, mix: ['Coin là tài sản gốc của một mạng riêng (BTC, ETH, ADA). Token chạy nhờ trên mạng khác (USDT trên Ethereum).', 'A coin is native to its own network (BTC, ETH, ADA). A token runs on another network (USDT on Ethereum).', '币是自有网络的原生资产（BTC、ETH、ADA），代币则运行在其他网络上（如以太坊上的 USDT）。'] }),
  t('fungible-token', 'Fungible token', 'Token có thể thay thế', '同质化代币', [
    'Token có thể thay thế là loại mà mọi đơn vị giống hệt nhau và đổi ngang được, như tờ 100.000 đồng.',
    'A fungible token is one where every unit is identical and interchangeable, like banknotes of the same value.',
    '同质化代币的每个单位完全相同、可互换，如同面额的钞票。',
  ], ['nft-non-fungible-token', 'token']),
  t('nft-non-fungible-token', 'NFT (non-fungible token)', 'NFT (token không thể thay thế)', '非同质化代币（NFT）', [
    'NFT là token có mã riêng duy nhất trên blockchain, dùng để ghi nhận quyền sở hữu một món cụ thể như tranh số, vé, chứng chỉ.',
    'An NFT is a token with a unique ID on a blockchain, used to record ownership of a specific item such as digital art, a ticket or a certificate.',
    'NFT 是链上具有唯一编号的代币，用于记录特定物品（数字艺术、门票、证书）的所有权。',
  ], ['fungible-token', 'token-minting', 'ipfs'], {
    star: true, src: ['erc721'],
    mix: ['Mua NFT thường không có nghĩa là mua bản quyền tác phẩm. Hình ảnh cũng hay nằm ngoài chuỗi và có thể biến mất.', 'Buying an NFT usually does not give you the copyright. The image is often stored off-chain and can disappear.', '购买 NFT 通常不等于获得版权，图片往往存储在链下，可能丢失。'],
  }),
  t('utility-token', 'Utility token', 'Token tiện ích', '实用型代币', [
    'Token tiện ích cho người giữ quyền dùng sản phẩm hoặc dịch vụ, như trả phí hay mở tính năng.',
    'A utility token gives its holder access to a product or service, such as paying fees or unlocking features.',
    '实用型代币赋予持有者使用产品或服务的权利，如支付费用或解锁功能。',
  ], ['security-token', 'token', 'governance']),
  t('security-token', 'Security token', 'Token chứng khoán', '证券型代币', [
    'Token chứng khoán đại diện cho quyền tài chính như cổ phần, trái phiếu hay chia lợi nhuận, nên thường phải tuân thủ luật chứng khoán.',
    'A security token represents financial rights such as shares, bonds or profit sharing, so it usually falls under securities law.',
    '证券型代币代表股份、债券或利润分配等金融权利，通常受证券法约束。',
  ], ['utility-token', 'tokenization', 'rwa-real-world-assets'], { src: ['fsb'] }),
  t('stablecoin', 'Stablecoin', 'Stablecoin (đồng ổn định)', '稳定币', [
    'Stablecoin là tài sản mã hóa được thiết kế giữ giá ổn định theo một tài sản khác, phổ biến nhất là 1 USD.',
    'A stablecoin is a crypto asset designed to hold a steady value against something else, most often 1 US dollar.',
    '稳定币是旨在与其他资产（最常见为 1 美元）保持价值稳定的加密资产。',
  ], ['fiat-currency', 'cbdc-central-bank-digital-currency', 'liquidity-pool'], { mix: ['“Ổn định” là mục tiêu, không phải bảo đảm. Tháng 3/2023, USDC từng rơi xuống dưới 0,9 USD trong thời gian ngắn vì một phần dự trữ kẹt ở ngân hàng Silicon Valley Bank.', '“Stable” is a goal, not a guarantee. In March 2023 USDC briefly fell below USD 0.90 because part of its reserves was stuck at Silicon Valley Bank.', '“稳定”是目标而非保证。2023 年 3 月，因部分储备滞留在硅谷银行，USDC 曾短暂跌破 0.90 美元。'],
    star: true, src: ['fsb', 'bis'],
    more: ['Ba loại: bảo chứng bằng tiền pháp định (USDT, USDC), bảo chứng dư bằng tài sản mã hóa (DAI) và thuật toán. Loại thuật toán rủi ro nhất: UST sụp đổ tháng 5/2022.', 'Three types: backed by fiat (USDT, USDC), over-collateralized with crypto (DAI) and algorithmic. The last is the riskiest: UST collapsed in May 2022.', '三类：法币抵押（USDT、USDC）、加密资产超额抵押（DAI）和算法型。算法型风险最高，UST 于 2022 年 5 月崩盘。'],
  }),
  t('fiat-currency', 'Fiat currency', 'Tiền pháp định', '法定货币', [
    'Tiền pháp định là tiền do nhà nước phát hành và công nhận, như VND hay USD, có giá trị nhờ niềm tin và pháp luật chứ không nhờ vàng.',
    'Fiat currency is money issued and recognised by a state, such as VND or USD. Its value rests on trust and law, not gold.',
    '法定货币是由国家发行和认可的货币，如越南盾或美元，其价值基于信任和法律而非黄金。',
  ], ['money-supply', 'stablecoin', 'cbdc-central-bank-digital-currency'], { src: ['mishkin'] }),
  t('defi-decentralized-finance', 'DeFi (decentralized finance)', 'Tài chính phi tập trung (DeFi)', '去中心化金融（DeFi）', [
    'DeFi là các dịch vụ tài chính như đổi tiền, vay, cho vay chạy bằng hợp đồng thông minh, không cần ngân hàng hay công ty chứng khoán.',
    'DeFi is financial services such as swapping, lending and borrowing that run on smart contracts, with no bank or broker.',
    'DeFi 是通过智能合约运行的兑换、借贷等金融服务，无需银行或券商。',
  ], ['dex', 'liquidity-pool', 'flash-loan', 'tvl-total-value-locked'], { mix: ['Không có trung gian không có nghĩa là không có rủi ro. Lỗi hợp đồng, giá oracle sai hay bị thanh lý đều có thể làm mất tiền, và không có bảo hiểm tiền gửi hay tổng đài để khiếu nại.', 'No middleman does not mean no risk. Contract bugs, wrong oracle prices or liquidation can all lose money, and there is no deposit insurance or helpdesk.', '没有中介不等于没有风险。合约漏洞、预言机价格错误或清算都可能造成损失，而且没有存款保险，也没有客服可申诉。'], star: true, src: ['schar2021'] }),
  t('dex', 'DEX (decentralized exchange)', 'Sàn phi tập trung (DEX)', '去中心化交易所（DEX）', [
    'DEX là sàn cho phép đổi tài sản trực tiếp từ ví qua hợp đồng thông minh, sàn không giữ tiền của bạn.',
    'A DEX lets you swap assets straight from your wallet through smart contracts. The exchange never holds your money.',
    'DEX 让用户通过智能合约直接从钱包兑换资产，交易所不保管你的资金。',
  ], ['amm-automated-market-makers', 'order-book', 'slippage'], { mix: ['DEX không giữ tiền của bạn nhưng cũng không kiểm duyệt token. Ai cũng tạo được token trùng tên với dự án nổi tiếng, vì vậy phải so địa chỉ hợp đồng trước khi đổi.', 'A DEX does not hold your money, but it does not vet tokens either. Anyone can create a token with a famous project’s name, so compare the contract address before swapping.', 'DEX 不保管你的资金，但也不审核代币。任何人都能创建与知名项目同名的代币，因此兑换前要核对合约地址。'], star: true, src: ['adams2021'] }),
  t('amm-automated-market-makers', 'AMM (automated market maker)', 'Nhà tạo lập thị trường tự động (AMM)', '自动做市商（AMM）', [
    'AMM là cơ chế định giá bằng công thức toán trên một bể thanh khoản, thay cho việc khớp lệnh mua bán.',
    'An AMM sets prices with a mathematical formula over a pool of assets instead of matching buy and sell orders.',
    'AMM 依据资金池的数学公式定价，而非撮合买卖订单。',
  ], ['liquidity-pool', 'impermanent-loss', 'slippage', 'dex'], {
    src: ['adams2021'], f: 'x × y = k',
    ex: ['Bể có 10 ETH và 30.000 USDC (k = 300.000). Mua 1 ETH phải trả 300.000 / 9 − 30.000 ≈ 3.333 USDC, cao hơn giá niêm yết 3.000.', 'A pool holds 10 ETH and 30,000 USDC (k = 300,000). Buying 1 ETH costs 300,000 / 9 − 30,000 ≈ 3,333 USDC, more than the quoted 3,000.', '池中有 10 ETH 和 30,000 USDC（k = 300,000）。买 1 ETH 需 300,000 / 9 − 30,000 ≈ 3,333 USDC，高于标价 3,000。'],
  }),
  t('liquidity-pool', 'Liquidity pool', 'Bể thanh khoản', '流动性池', [
    'Bể thanh khoản là lượng tài sản nhiều người gửi vào hợp đồng thông minh để người khác đổi tiền; người gửi nhận một phần phí.',
    'A liquidity pool is assets deposited in a smart contract for others to trade against. Depositors earn part of the fees.',
    '流动性池是用户存入智能合约供他人兑换的资产，存入者获得部分手续费。',
  ], ['amm-automated-market-makers', 'impermanent-loss', 'liquidity-mining'], { src: ['adams2021'] }),
  t('impermanent-loss', 'Impermanent loss', 'Tổn thất tạm thời', '无常损失', [
    'Tổn thất tạm thời là phần giá trị người góp thanh khoản bị thiếu so với việc chỉ giữ nguyên hai tài sản, khi tỷ giá giữa chúng thay đổi.',
    'Impermanent loss is how much less a liquidity provider has, compared with simply holding both assets, when their relative price changes.',
    '无常损失是当两种资产相对价格变动时，流动性提供者相比单纯持有所少得的价值。',
  ], ['liquidity-pool', 'amm-automated-market-makers'], {
    src: ['adams2021'], f: 'IL = 2√r / (1 + r) − 1',
    ex: ['Giá một tài sản tăng gấp đôi: tổn thất khoảng 5,7%. Tăng gấp bốn: 20%.', 'If one asset doubles, the loss is about 5.7%. If it rises fourfold, 20%.', '一种资产价格翻倍，损失约 5.7%；涨至四倍，损失 20%。'],
  }),
  t('slippage', 'Slippage', 'Trượt giá', '滑点', [
    'Trượt giá là chênh lệch giữa giá bạn thấy khi đặt lệnh và giá thực khớp, lớn hơn khi lệnh to hoặc thị trường ít thanh khoản.',
    'Slippage is the gap between the price you saw and the price you got. It grows with large orders and thin markets.',
    '滑点是下单时看到的价格与实际成交价之差，订单大或流动性低时更明显。',
  ], ['liquidity', 'amm-automated-market-makers', 'mev']),
  t('order-book', 'Order book', 'Sổ lệnh', '订单簿', [
    'Sổ lệnh là danh sách lệnh mua và bán đang chờ, xếp theo giá. Giá mua cao nhất và giá bán thấp nhất tạo thành chênh lệch mua bán.',
    'An order book lists waiting buy and sell orders by price. The gap between the best bid and best ask is the spread.',
    '订单簿按价格列出待成交的买卖订单，最高买价与最低卖价之间即为价差。',
  ], ['liquidity', 'amm-automated-market-makers', 'dex'], { src: ['bodie'] }),
  t('liquidity-mining', 'Liquidity mining and yield farming', 'Khai thác thanh khoản và canh tác lợi suất', '流动性挖矿与收益耕作', [
    'Khai thác thanh khoản là góp tài sản vào bể để nhận thêm token thưởng ngoài phí. Canh tác lợi suất là chuyển tiền giữa các giao thức để tìm lợi suất cao.',
    'Liquidity mining pays extra tokens to people who supply a pool. Yield farming means moving funds between protocols in search of higher yields.',
    '流动性挖矿是向资金池提供资产以获得额外代币奖励；收益耕作是在不同协议间转移资金以追求更高收益。',
  ], ['liquidity-pool', 'apr-annual-percentage-rate', 'impermanent-loss'], { mix: ['Lợi suất vài trăm phần trăm thường trả bằng token mới in. Khi giá token giảm, lợi suất thật có thể âm.', 'Yields of several hundred percent are usually paid in newly printed tokens. If the token falls, the real yield can be negative.', '数百个百分点的收益率通常以新增发代币支付，代币下跌时实际收益可能为负。'] }),
  t('tvl-total-value-locked', 'TVL (total value locked)', 'Tổng giá trị khóa (TVL)', '总锁仓价值（TVL）', [
    'TVL là tổng giá trị tài sản đang gửi trong các hợp đồng của một giao thức hoặc một mạng DeFi.',
    'TVL is the total value of assets deposited in the contracts of a DeFi protocol or network.',
    'TVL 是存入某 DeFi 协议或网络合约中的资产总价值。',
  ], ['defi-decentralized-finance', 'liquidity-pool'], { mix: ['TVL tăng có thể chỉ vì giá tài sản tăng, không phải vì có thêm người dùng.', 'TVL can rise only because prices rose, not because more people joined.', 'TVL 上升可能只是因为资产价格上涨，而非用户增加。'] }),
  t('flash-loan', 'Flash loan', 'Vay chớp nhoáng', '闪电贷', [
    'Vay chớp nhoáng là khoản vay không cần thế chấp nhưng phải trả trong cùng một giao dịch. Nếu không trả đủ, mọi thứ bị hủy như chưa từng xảy ra.',
    'A flash loan needs no collateral but must be repaid within the same transaction. If it is not, everything is undone as if it never happened.',
    '闪电贷无需抵押，但必须在同一笔交易内偿还，否则整笔交易撤销，如同从未发生。',
  ], ['defi-decentralized-finance', 'smart-contracts', 'oracle']),
  t('oracle', 'Oracle', 'Oracle (cầu nối dữ liệu)', '预言机', [
    'Oracle là dịch vụ đưa dữ liệu bên ngoài, như giá vàng hay thời tiết, vào blockchain cho hợp đồng thông minh sử dụng.',
    'An oracle brings outside data, such as gold prices or weather, onto a blockchain for smart contracts to use.',
    '预言机将金价、天气等外部数据引入区块链，供智能合约使用。',
  ], ['smart-contracts', 'off-chain'], { mix: ['Hợp đồng đúng mà oracle sai thì kết quả vẫn sai. Nhiều vụ tấn công DeFi nhắm vào việc thao túng giá từ oracle.', 'A correct contract with a wrong oracle still fails. Many DeFi attacks manipulate the oracle price.', '合约正确但预言机错误，结果依然错误。许多 DeFi 攻击就是操纵预言机价格。'] }),
  t('atomic-swap', 'Atomic swap', 'Hoán đổi nguyên tử', '原子交换', [
    'Hoán đổi nguyên tử là đổi trực tiếp tài sản giữa hai blockchain sao cho hoặc cả hai bên cùng nhận, hoặc không bên nào mất gì.',
    'An atomic swap exchanges assets between two blockchains directly so that either both sides receive or neither loses anything.',
    '原子交换在两条区块链之间直接交换资产，要么双方都收到，要么都不损失。',
  ], ['cross-chain', 'blockchain-bridge']),
  t('cross-chain', 'Cross-chain', 'Xuyên chuỗi', '跨链', [
    'Xuyên chuỗi là việc chuyển tài sản hoặc dữ liệu giữa hai blockchain khác nhau.',
    'Cross-chain means moving assets or data between two different blockchains.',
    '跨链是在两条不同区块链之间转移资产或数据。',
  ], ['blockchain-bridge', 'interoperability', 'atomic-swap']),
  t('blockchain-bridge', 'Blockchain bridge', 'Cầu nối blockchain', '跨链桥', [
    'Cầu nối blockchain khóa tài sản ở mạng này và phát hành bản đại diện ở mạng kia để dùng được ở cả hai nơi.',
    'A blockchain bridge locks assets on one network and issues a stand-in on another so they can be used in both.',
    '跨链桥在一条链上锁定资产，并在另一条链上发行对应凭证，使其两边可用。',
  ], ['cross-chain', 'interoperability'], { mix: ['Cầu nối giữ lượng tài sản lớn tập trung một chỗ nên là mục tiêu của nhiều vụ trộm lớn nhất, như Ronin năm 2022.', 'Bridges hold large sums in one place, which makes them the target of some of the biggest thefts, such as Ronin in 2022.', '跨链桥集中存放大量资产，因此成为重大盗窃的目标，如 2022 年的 Ronin 事件。'] }),
  t('interoperability', 'Interoperability', 'Khả năng tương tác', '互操作性', [
    'Khả năng tương tác là việc các blockchain hoặc hệ thống khác nhau trao đổi được dữ liệu và tài sản.',
    'Interoperability is the ability of different blockchains or systems to exchange data and assets.',
    '互操作性是不同区块链或系统之间交换数据和资产的能力。',
  ], ['cross-chain', 'sidechain', 'open-banking']),
  t('layer-1', 'Layer 1', 'Lớp 1 (Layer 1)', '第一层（Layer 1）', [
    'Lớp 1 là blockchain nền tự bảo đảm an toàn và ghi nhận giao dịch cuối cùng, như Bitcoin, Ethereum, Cardano.',
    'Layer 1 is a base blockchain that secures itself and records final transactions, such as Bitcoin, Ethereum or Cardano.',
    '第一层是自行保障安全并记录最终交易的基础区块链，如比特币、以太坊、Cardano。',
  ], ['layer-2', 'scalability']),
  t('layer-2', 'Layer 2', 'Lớp 2 (Layer 2)', '第二层（Layer 2）', [
    'Lớp 2 là hệ thống xử lý giao dịch bên ngoài chuỗi chính rồi gửi kết quả về lớp 1, nhằm tăng tốc và giảm phí mà vẫn dựa vào an toàn của lớp 1.',
    'Layer 2 processes transactions off the main chain and posts results back to layer 1, giving speed and low fees while relying on layer 1 security.',
    '第二层在主链之外处理交易并将结果提交回第一层，在依赖其安全性的同时提速降费。',
  ], ['layer-1', 'zk-rollups-zero-knowledge-rollups', 'sidechain', 'hydra'], { mix: ['Không phải mạng phí rẻ nào cũng là lớp 2. Chuỗi bên (sidechain) có bộ xác thực riêng nên không thừa hưởng an toàn của lớp 1.', 'Not every low-fee network is a layer 2. A sidechain has its own validators, so it does not inherit layer 1 security.', '并非所有低费网络都是二层。侧链有自己的验证者，因此不继承一层的安全性。'], star: true, src: ['ethereum-org'] }),
  t('sidechain', 'Sidechain', 'Chuỗi phụ', '侧链', [
    'Chuỗi phụ là blockchain riêng nối với chuỗi chính để chuyển tài sản qua lại, có quy tắc đồng thuận và mức an toàn riêng.',
    'A sidechain is a separate blockchain linked to a main chain for moving assets, with its own consensus and its own security.',
    '侧链是与主链相连、可来回转移资产的独立区块链，拥有自己的共识和安全性。',
  ], ['layer-2', 'blockchain-bridge', 'evm-sidechain'], { mix: ['Khác rollup: chuỗi phụ tự lo an toàn, còn rollup dựa vào an toàn của lớp 1.', 'Unlike a rollup, a sidechain must secure itself; a rollup relies on layer 1.', '与 Rollup 不同，侧链须自行保障安全，Rollup 则依赖第一层。'] }),
  t('zk-rollups-zero-knowledge-rollups', 'ZK rollup', 'ZK rollup', 'ZK Rollup', [
    'ZK rollup gom hàng nghìn giao dịch ngoài chuỗi, rồi gửi về lớp 1 một bằng chứng toán học ngắn cho thấy tất cả đều hợp lệ.',
    'A ZK rollup bundles thousands of off-chain transactions and posts one short mathematical proof to layer 1 that all of them are valid.',
    'ZK Rollup 将数千笔链下交易打包，并向第一层提交一个简短的数学证明，表明全部有效。',
  ], ['zero-knowledge-proofs-zkp', 'layer-2', 'zk-snark'], { src: ['ethereum-org'] }),
  t('zero-knowledge-proofs-zkp', 'Zero-knowledge proof (ZKP)', 'Bằng chứng không tiết lộ thông tin (ZKP)', '零知识证明（ZKP）', [
    'Bằng chứng không tiết lộ thông tin cho phép chứng minh một điều là đúng mà không để lộ dữ liệu phía sau.',
    'A zero-knowledge proof lets you prove that something is true without revealing the data behind it.',
    '零知识证明让你在不透露底层数据的情况下证明某事为真。',
  ], ['zk-snark', 'zk-rollups-zero-knowledge-rollups', 'decentralized-identity'], {
    star: true, src: ['gmr1989'],
    ex: ['Chứng minh bạn trên 18 tuổi mà không đưa ngày sinh, hoặc đủ thu nhập để vay mà không gửi sao kê.', 'Prove you are over 18 without giving your birth date, or that you earn enough for a loan without sending statements.', '在不透露生日的情况下证明已满 18 岁，或不提供流水即可证明收入达标。'],
  }),
  t('zk-snark', 'zk-SNARK', 'zk-SNARK', 'zk-SNARK', [
    'zk-SNARK là loại bằng chứng không tiết lộ thông tin rất ngắn và kiểm tra nhanh, không cần hai bên trao đổi qua lại.',
    'A zk-SNARK is a very short zero-knowledge proof that is quick to check and needs no back-and-forth between the parties.',
    'zk-SNARK 是一种非常简短、验证快速且无需双方交互的零知识证明。',
  ], ['zero-knowledge-proofs-zkp', 'bulletproof']),
  t('bulletproof', 'Bulletproofs', 'Bulletproofs', 'Bulletproofs', [
    'Bulletproofs là dạng bằng chứng không tiết lộ thông tin ngắn, không cần bước thiết lập tin cậy, hay dùng để giấu số tiền giao dịch.',
    'Bulletproofs are short zero-knowledge proofs with no trusted setup, often used to hide transaction amounts.',
    'Bulletproofs 是无需可信设置的简短零知识证明，常用于隐藏交易金额。',
  ], ['zero-knowledge-proofs-zkp', 'zk-snark'], { src: ['bunz2018'] }),
  t('scalability', 'Scalability', 'Khả năng mở rộng', '可扩展性', [
    'Khả năng mở rộng là việc mạng xử lý được nhiều giao dịch hơn khi số người dùng tăng mà không chậm hoặc đắt lên.',
    'Scalability is a network’s ability to handle more transactions as users grow without becoming slow or expensive.',
    '可扩展性是网络在用户增长时处理更多交易而不变慢、变贵的能力。',
  ], ['blockchain-trilemma', 'layer-2', 'throughput']),
  t('blockchain-trilemma', 'Blockchain trilemma', 'Bộ ba bất khả thi của blockchain', '区块链不可能三角', [
    'Bộ ba bất khả thi cho rằng một blockchain khó đạt tối đa cùng lúc cả ba: phi tập trung, an toàn và khả năng mở rộng.',
    'The trilemma says a blockchain can hardly maximise decentralization, security and scalability all at once.',
    '区块链不可能三角认为，区块链难以同时最大化去中心化、安全性和可扩展性。',
  ], ['scalability', 'decentralization', 'impossible-trinity'], { src: ['ethereum-org'] }),
  t('throughput', 'Throughput', 'Thông lượng', '吞吐量', [
    'Thông lượng là khối lượng công việc hệ thống xử lý được trong một khoảng thời gian, với blockchain thường đo bằng giao dịch mỗi giây.',
    'Throughput is how much work a system completes in a period. For blockchains it is usually measured in transactions per second.',
    '吞吐量是系统在单位时间内处理的工作量，区块链通常以每秒交易数衡量。',
  ], ['tps-transactions-per-second', 'scalability', 'block-size']),
  t('tps-transactions-per-second', 'TPS (transactions per second)', 'Số giao dịch mỗi giây (TPS)', '每秒交易数（TPS）', [
    'TPS là số giao dịch mạng xử lý được trong một giây.',
    'TPS is the number of transactions a network processes per second.',
    'TPS 是网络每秒处理的交易数量。',
  ], ['throughput', 'scalability'], { mix: ['TPS quảng cáo thường đo trong phòng thử với giao dịch đơn giản. Hãy xem TPS thực tế trên trình khám phá khối.', 'Advertised TPS is often measured in a lab with simple transactions. Check real figures on a block explorer.', '宣传的 TPS 往往是实验室中以简单交易测得，应在区块浏览器查看实际数值。'] }),
  t('decentralization', 'Decentralization', 'Phi tập trung', '去中心化', [
    'Phi tập trung là phân tán quyền kiểm soát và dữ liệu cho nhiều bên, để không ai một mình thay đổi hoặc tắt được hệ thống.',
    'Decentralization spreads control and data among many parties so that no one alone can change or switch off the system.',
    '去中心化是将控制权和数据分散给多方，使任何一方都无法单独更改或关闭系统。',
  ], ['blockchain', 'dao', 'blockchain-trilemma'], { mix: ['Đây là mức độ, không phải có hoặc không. Nhiều dự án gọi là phi tập trung nhưng vài ví giữ phần lớn quyền biểu quyết.', 'It is a matter of degree. Many “decentralized” projects have a few wallets holding most of the votes.', '这是程度问题，而非有无。许多所谓去中心化项目的多数投票权掌握在少数钱包手中。'] }),
  t('dao', 'DAO (decentralized autonomous organization)', 'Tổ chức tự trị phi tập trung (DAO)', '去中心化自治组织（DAO）', [
    'DAO là tổ chức vận hành theo quy tắc viết trong hợp đồng thông minh, thành viên quyết định bằng cách biểu quyết, thường theo số token.',
    'A DAO is an organization run by rules in smart contracts, where members decide by voting, usually in proportion to tokens held.',
    'DAO 是依据智能合约规则运行的组织，成员通常按持有代币数量投票决策。',
  ], ['governance', 'smart-contracts', 'liquid-democracy'], { mix: ['“Phi tập trung” không tự đến khi lập DAO. Nếu biểu quyết theo số token thì vài ví lớn có thể quyết định thay cả cộng đồng, nhất là khi ít người đi bỏ phiếu.', 'Setting up a DAO does not make it decentralized. When votes follow token holdings, a few large wallets can decide for everyone, especially when turnout is low.', '成立 DAO 并不会自动实现去中心化。若按代币数量投票，少数大户就可能替整个社区做决定，投票率低时尤其如此。'], star: true, src: ['ethereum-org'] }),
  t('governance', 'Governance', 'Quản trị', '治理', [
    'Quản trị là cách một mạng hoặc tổ chức ra quyết định: ai được đề xuất, ai được biểu quyết và kết quả được thực thi ra sao.',
    'Governance is how a network or organization makes decisions: who proposes, who votes and how results are carried out.',
    '治理是网络或组织的决策方式：谁提案、谁投票、结果如何执行。',
  ], ['dao', 'voltaire', 'liquid-democracy']),
  t('liquid-democracy', 'Liquid democracy', 'Dân chủ linh hoạt', '流动民主', [
    'Dân chủ linh hoạt cho phép mỗi người tự biểu quyết hoặc ủy quyền phiếu cho người khác, và rút lại bất kỳ lúc nào.',
    'Liquid democracy lets each person vote directly or delegate their vote to someone else, and take it back at any time.',
    '流动民主允许每个人直接投票或将票权委托他人，并可随时收回。',
  ], ['governance', 'dao', 'delegation']),
  t('hard-fork', 'Hard fork', 'Phân nhánh cứng', '硬分叉', [
    'Phân nhánh cứng là nâng cấp không tương thích với phiên bản cũ. Nút không nâng cấp sẽ bị tách khỏi mạng, đôi khi sinh ra hai chuỗi.',
    'A hard fork is an upgrade that old software cannot follow. Nodes that do not upgrade are left behind, and sometimes two chains result.',
    '硬分叉是与旧版本不兼容的升级，未升级的节点会脱离网络，有时会产生两条链。',
  ], ['soft-fork', 'consensus']),
  t('soft-fork', 'Soft fork', 'Phân nhánh mềm', '软分叉', [
    'Phân nhánh mềm là nâng cấp siết chặt quy tắc nhưng vẫn tương thích, nút cũ vẫn chấp nhận khối mới.',
    'A soft fork tightens the rules but stays compatible, so old nodes still accept new blocks.',
    '软分叉是收紧规则但仍兼容的升级，旧节点仍接受新区块。',
  ], ['hard-fork', 'consensus']),
  t('wallet', 'Wallet', 'Ví tiền mã hóa', '加密钱包', [
    'Ví tiền mã hóa là phần mềm hoặc thiết bị giữ khóa riêng và ký giao dịch. Tài sản nằm trên blockchain, ví chỉ giữ chìa khóa.',
    'A crypto wallet is software or a device that keeps private keys and signs transactions. The assets are on the blockchain; the wallet holds the keys.',
    '加密钱包是保管私钥并签署交易的软件或设备。资产在区块链上，钱包只保管钥匙。',
  ], ['hot-wallet', 'cold-wallet', 'recovery-phrase'], { mix: ['Xóa ứng dụng ví không làm mất tài sản, mất cụm từ khôi phục mới mất. Ngược lại, tài khoản trên sàn không phải ví của bạn: sàn giữ khóa và bạn chỉ có số dư trên sổ của sàn.', 'Deleting the wallet app does not lose your assets; losing the recovery phrase does. An exchange account, by contrast, is not your wallet: the exchange holds the keys and you hold a balance on its books.', '删除钱包应用不会丢失资产，丢失助记词才会。相反，交易所账户并不是你的钱包：密钥由交易所掌握，你只拥有其账面余额。'], src: ['ethereum-org'], star: true }),
  t('hot-wallet', 'Hot wallet', 'Ví nóng', '热钱包', [
    'Ví nóng là ví kết nối internet, như MetaMask hay ví trên điện thoại. Tiện dùng hằng ngày nhưng dễ bị tấn công hơn.',
    'A hot wallet is connected to the internet, like MetaMask or a phone wallet. It is handy for daily use but easier to attack.',
    '热钱包是联网的钱包，如 MetaMask 或手机钱包，日常使用方便但更易受攻击。',
  ], ['cold-wallet', 'wallet']),
  t('cold-wallet', 'Cold wallet', 'Ví lạnh', '冷钱包', [
    'Ví lạnh giữ khóa riêng hoàn toàn ngoại tuyến, hợp để cất số tiền lớn trong thời gian dài.',
    'A cold wallet keeps private keys fully offline and suits larger sums held for a long time.',
    '冷钱包将私钥完全离线保存，适合长期存放较大金额。',
  ], ['hot-wallet', 'hardware-wallet', 'recovery-phrase']),
  t('hardware-wallet', 'Hardware wallet', 'Ví cứng', '硬件钱包', [
    'Ví cứng là thiết bị nhỏ giữ khóa riêng bên trong và ký giao dịch ngay trên máy, khóa không bao giờ đưa ra máy tính.',
    'A hardware wallet is a small device that keeps the private key inside and signs on the device itself, so the key never reaches your computer.',
    '硬件钱包是将私钥保存在内部并在设备上签名的小型设备，私钥不会传到电脑。',
  ], ['cold-wallet', 'wallet', 'recovery-phrase'], { mix: ['Chỉ mua từ hãng hoặc đại lý chính thức. Thiết bị có sẵn cụm từ khôi phục trong hộp là lừa đảo.', 'Buy only from the maker or an official dealer. A device that arrives with a recovery phrase already written down is a scam.', '只从厂商或官方经销商购买。若盒内已附带写好的助记词，即为骗局。'] }),
  t('light-wallet', 'Light wallet', 'Ví nhẹ', '轻钱包', [
    'Ví nhẹ không tải toàn bộ blockchain mà hỏi dữ liệu từ máy chủ hoặc nút khác, nên chạy nhanh trên điện thoại, trình duyệt.',
    'A light wallet does not download the whole blockchain. It asks servers or other nodes for data, so it runs quickly on phones and browsers.',
    '轻钱包不下载整条区块链，而是向服务器或其他节点查询数据，因此在手机和浏览器上运行快速。',
  ], ['wallet', 'yoroi', 'daedalus']),
  t('recovery-phrase', 'Recovery phrase', 'Cụm từ khôi phục', '助记词', [
    'Cụm từ khôi phục là 12 đến 24 từ tiếng Anh cho phép mở lại ví trên thiết bị khác. Ai có cụm từ này là có toàn bộ tài sản.',
    'A recovery phrase is 12 to 24 English words that restore a wallet on another device. Whoever has it has all the assets.',
    '助记词是 12 至 24 个英文单词，可在其他设备上恢复钱包。谁掌握它，谁就掌握全部资产。',
  ], ['wallet', 'key-pair', 'cold-wallet'], { star: true, src: ['bip39'], mix: ['Không nhân viên hỗ trợ nào cần cụm từ này. Đừng chụp ảnh, đừng lưu trên đám mây, đừng nhập vào trang web lạ.', 'No support agent ever needs it. Do not photograph it, store it in the cloud or type it into unfamiliar sites.', '任何客服都不需要助记词。不要拍照、不要存云端、不要输入陌生网站。'] }),
  t('address', 'Address', 'Địa chỉ ví', '地址', [
    'Địa chỉ ví là chuỗi ký tự tạo từ khóa công khai, dùng để nhận tài sản. Chia sẻ địa chỉ là an toàn, chia sẻ khóa riêng thì không.',
    'An address is a string made from a public key and used to receive assets. Sharing it is safe; sharing the private key is not.',
    '地址是由公钥生成、用于接收资产的字符串。分享地址是安全的，分享私钥则不然。',
  ], ['key-pair', 'wallet', 'block-explorer']),
  t('multisig', 'Multisig', 'Đa chữ ký', '多重签名', [
    'Đa chữ ký yêu cầu nhiều người cùng ký mới chuyển được tiền, ví dụ 2 trong 3 khóa.',
    'Multisig requires several people to sign before funds can move, for example 2 of 3 keys.',
    '多重签名要求多人签署才能转移资金，例如 3 把密钥中的 2 把。',
  ], ['digital-signature', 'wallet', 'dao']),
  t('on-chain', 'On-chain', 'Trên chuỗi (on-chain)', '链上', [
    'Trên chuỗi là những gì được ghi và kiểm tra ngay trên blockchain, ai cũng tra cứu được.',
    'On-chain means recorded and verified on the blockchain itself, where anyone can look it up.',
    '链上指直接记录并验证于区块链、任何人都可查询的内容。',
  ], ['off-chain', 'block-explorer']),
  t('off-chain', 'Off-chain', 'Ngoài chuỗi (off-chain)', '链下', [
    'Ngoài chuỗi là dữ liệu hoặc xử lý diễn ra bên ngoài blockchain, nhanh và rẻ hơn nhưng phải tin vào bên cung cấp.',
    'Off-chain means data or processing outside the blockchain. It is faster and cheaper but requires trusting the provider.',
    '链下指在区块链之外进行的数据存储或处理，更快更便宜，但需要信任提供方。',
  ], ['on-chain', 'oracle', 'layer-2']),
  t('dapp', 'DApp (decentralized application)', 'Ứng dụng phi tập trung (DApp)', '去中心化应用（DApp）', [
    'DApp là ứng dụng có phần xử lý chính chạy bằng hợp đồng thông minh, người dùng tương tác bằng ví thay vì tài khoản và mật khẩu.',
    'A DApp is an application whose core logic runs on smart contracts. People use it with a wallet instead of a username and password.',
    'DApp 是核心逻辑由智能合约运行的应用，用户通过钱包而非账号密码使用。',
  ], ['smart-contracts', 'wallet', 'dapp-store']),
  t('ipfs', 'IPFS', 'Hệ thống tệp phân tán IPFS', '星际文件系统（IPFS）', [
    'IPFS là mạng lưu tệp ngang hàng, mỗi tệp được tìm bằng mã băm nội dung chứ không bằng địa chỉ máy chủ. NFT hay lưu ảnh tại đây.',
    'IPFS is a peer-to-peer file network where files are found by the hash of their content, not by server address. NFT images are often kept there.',
    'IPFS 是点对点文件网络，通过内容哈希而非服务器地址查找文件，NFT 图片常存于此。',
  ], ['hash-function', 'nft-non-fungible-token'], { mix: ['IPFS không tự lưu vĩnh viễn. Không ai ghim tệp thì tệp có thể biến mất.', 'IPFS does not store files for ever by itself. If nobody pins a file, it can vanish.', 'IPFS 并不自动永久保存，若无人固定文件，它可能消失。'] }),
  t('testnet', 'Testnet', 'Mạng thử nghiệm', '测试网', [
    'Mạng thử nghiệm là bản sao của blockchain dùng tiền không có giá trị, để lập trình viên thử trước khi chạy thật.',
    'A testnet is a copy of a blockchain that uses worthless coins so developers can try things before going live.',
    '测试网是使用无价值代币的区块链副本，供开发者在正式上线前测试。',
  ], ['mainnet', 'faucet']),
  t('mainnet', 'Mainnet', 'Mạng chính', '主网', [
    'Mạng chính là blockchain vận hành thật, nơi giao dịch có giá trị thật.',
    'The mainnet is the live blockchain where transactions carry real value.',
    '主网是正式运行的区块链，其交易具有真实价值。',
  ], ['testnet', 'layer-1']),
  t('faucet', 'Faucet', 'Vòi phát token thử nghiệm', '水龙头', [
    'Vòi là trang phát miễn phí token thử nghiệm để người học và lập trình viên dùng trên testnet.',
    'A faucet is a site that gives out free test tokens for learners and developers on a testnet.',
    '水龙头是向学习者和开发者免费发放测试代币的网站。',
  ], ['testnet', 'token']),
  t('token-minting', 'Token minting', 'Đúc token', '铸造代币', [
    'Đúc token là tạo ra token mới trên blockchain theo quy tắc phát hành đã định.',
    'Minting is creating new tokens on a blockchain under set issuance rules.',
    '铸造是按照既定发行规则在区块链上创建新代币。',
  ], ['token-burning', 'nft-non-fungible-token', 'policy-id']),
  t('token-burning', 'Token burning', 'Đốt token', '销毁代币', [
    'Đốt token là loại bỏ vĩnh viễn một lượng token khỏi lưu thông, thường để giảm nguồn cung.',
    'Burning permanently removes tokens from circulation, usually to reduce supply.',
    '销毁是将一定数量的代币永久移出流通，通常用于减少供应。',
  ], ['token-minting', 'tokenomics', 'supply-and-demand']),
  t('tokenization', 'Tokenization', 'Mã hóa tài sản thành token', '代币化', [
    'Token hóa là biểu diễn quyền sở hữu một tài sản thật hoặc số bằng token trên blockchain, để dễ chia nhỏ và chuyển nhượng.',
    'Tokenization represents ownership of a real or digital asset with blockchain tokens so it is easier to split and transfer.',
    '代币化是用区块链代币表示实物或数字资产的所有权，便于拆分和转让。',
  ], ['rwa-real-world-assets', 'security-token', 'token'], { src: ['bis'] }),
  t('rwa-real-world-assets', 'RWA (real-world assets)', 'Tài sản thực được token hóa (RWA)', '现实世界资产（RWA）', [
    'RWA là tài sản ngoài đời như trái phiếu, bất động sản, vàng, hàng hóa được đại diện bằng token trên blockchain.',
    'RWAs are assets from the physical or traditional financial world, such as bonds, property, gold or goods, represented by tokens on a blockchain.',
    'RWA 是以区块链代币代表的现实资产，如债券、房地产、黄金和商品。',
  ], ['tokenization', 'security-token', 'oracle'], {
    star: true, src: ['bis'],
    more: ['Ba lớp cần đúng cùng lúc: pháp lý (token có quyền đòi tài sản không), lưu ký (ai giữ tài sản) và công nghệ (hợp đồng, oracle).', 'Three layers must all hold: legal (does the token give a claim on the asset), custody (who holds it) and technology (contract and oracle).', '三个层面须同时成立：法律（代币是否赋予资产请求权）、托管（由谁保管）和技术（合约与预言机）。'],
    mix: ['Token không tự tạo ra quyền sở hữu. Nếu luật và hợp đồng pháp lý không công nhận, bạn chỉ giữ một dòng dữ liệu.', 'A token does not create ownership by itself. Without legal recognition you only hold a line of data.', '代币本身不产生所有权。若法律与合同不予承认，你持有的只是一行数据。'],
  }),
  t('depin-decentralized-physical-infrastructure', 'DePIN (decentralized physical infrastructure)', 'Hạ tầng vật lý phi tập trung (DePIN)', '去中心化物理基础设施（DePIN）', [
    'DePIN là mô hình thưởng token cho người góp thiết bị thật như trạm phát sóng, ổ lưu trữ, cảm biến hay card đồ họa để xây hạ tầng chung.',
    'DePIN rewards people with tokens for contributing real equipment, such as hotspots, storage, sensors or graphics cards, to a shared network.',
    'DePIN 以代币奖励提供热点、存储、传感器或显卡等真实设备的参与者，共建基础设施。',
  ], ['incentive', 'network-effects', 'tokenomics'], { ex: ['Helium trả thưởng cho trạm phát sóng, Filecoin cho dung lượng lưu trữ. Câu hỏi then chốt: có người dùng thật trả tiền không, hay chỉ có token mới phát ra?', 'Helium rewards wireless hotspots and Filecoin rewards storage. The key question: do real customers pay, or is it only new tokens?', 'Helium 奖励无线热点，Filecoin 奖励存储空间。关键问题：是否有真实客户付费，还是仅靠新发代币？'] }),
  t('ico', 'ICO (initial coin offering)', 'Phát hành coin lần đầu (ICO)', '首次代币发行（ICO）', [
    'ICO là hình thức dự án bán token trực tiếp cho công chúng để gọi vốn, thường chỉ có bản giới thiệu và ít ràng buộc pháp lý.',
    'An ICO sells tokens directly to the public to raise money, often with little more than a white paper and few legal safeguards.',
    'ICO 是项目直接向公众出售代币融资，通常只有白皮书且法律约束较少。',
  ], ['ieo', 'ipo', 'security-token', 'rug-pull']),
  t('ieo', 'IEO (initial exchange offering)', 'Phát hành qua sàn lần đầu (IEO)', '首次交易所发行（IEO）', [
    'IEO là bán token lần đầu thông qua một sàn giao dịch, sàn thẩm định dự án và quản lý việc bán.',
    'An IEO is a first token sale run through an exchange, which screens the project and handles the sale.',
    'IEO 是通过交易所进行的首次代币销售，由交易所审核项目并组织发售。',
  ], ['ico', 'ipo']),
  t('airdrop', 'Airdrop', 'Phát token miễn phí (airdrop)', '空投', [
    'Airdrop là việc dự án phát token miễn phí cho người dùng để quảng bá hoặc chia quyền biểu quyết.',
    'An airdrop is a project giving out free tokens to users to promote itself or spread voting power.',
    '空投是项目向用户免费发放代币，以推广项目或分散投票权。',
  ], ['token', 'rug-pull', 'governance'], { mix: ['Nhiều airdrop giả yêu cầu ký một quyền cho phép rút sạch ví. Không bao giờ cần nhập cụm từ khôi phục để nhận token.', 'Many fake airdrops ask you to sign a permission that drains your wallet. You never need your recovery phrase to receive tokens.', '许多假空投会诱导签署授权以清空钱包。领取代币绝不需要助记词。'] }),
  t('rug-pull', 'Rug pull', 'Lừa đảo rút thảm (rug pull)', '跑路骗局', [
    'Rug pull là chiêu lừa trong đó đội ngũ quảng bá token, thu hút tiền rồi rút hết thanh khoản và biến mất.',
    'A rug pull is a scam in which a team promotes a token, attracts money, then withdraws the liquidity and disappears.',
    '跑路骗局是团队炒作代币、吸引资金后抽走流动性并消失。',
  ], ['ico', 'liquidity-pool', 'fomo'], { ex: ['Dấu hiệu: đội ngũ ẩn danh, thanh khoản không khóa, mã không kiểm toán, hứa lợi nhuận chắc chắn.', 'Warning signs: anonymous team, unlocked liquidity, unaudited code, guaranteed returns.', '警示信号：团队匿名、流动性未锁定、代码未审计、承诺保本高收益。'] }),
  t('gamefi', 'GameFi', 'Trò chơi tài chính (GameFi)', '游戏金融（GameFi）', [
    'GameFi là trò chơi trên blockchain nơi vật phẩm là token hoặc NFT có thể mua bán lấy tiền.',
    'GameFi is blockchain gaming where items are tokens or NFTs that can be traded for money.',
    'GameFi 是区块链游戏，其道具为可交易变现的代币或 NFT。',
  ], ['nft-non-fungible-token', 'tokenomics'], { ex: ['Axie Infinity, do studio Việt Nam Sky Mavis phát triển, là ví dụ nổi tiếng nhất và cũng cho thấy rủi ro khi phần thưởng dựa vào người chơi mới.', 'Axie Infinity, built by the Vietnamese studio Sky Mavis, is the best-known case and shows the risk when rewards depend on new players.', '由越南工作室 Sky Mavis 开发的 Axie Infinity 最为知名，也显示出奖励依赖新玩家的风险。'] }),
  t('fomo', 'FOMO (fear of missing out)', 'Sợ bỏ lỡ (FOMO)', '错失恐惧（FOMO）', [
    'FOMO là tâm lý sợ bỏ lỡ cơ hội khiến người ta mua theo đám đông khi giá đã tăng nhiều.',
    'FOMO is the fear of missing an opportunity, which pushes people to buy with the crowd after prices have already risen.',
    'FOMO 是害怕错过机会的心理，使人在价格大涨后跟风买入。',
  ], ['fud', 'loss-aversion', 'anchoring-bias']),
  t('fud', 'FUD (fear, uncertainty, doubt)', 'Tin gây hoang mang (FUD)', '恐慌情绪（FUD）', [
    'FUD là thông tin tiêu cực, thường thiếu căn cứ, được lan truyền để gây sợ hãi và bán tháo.',
    'FUD is negative, often unfounded information spread to create fear and panic selling.',
    'FUD 是为制造恐慌和抛售而传播的负面、往往缺乏依据的信息。',
  ], ['fomo', 'volatility'], { mix: ['Không phải mọi tin xấu đều là FUD. Gọi lời cảnh báo có bằng chứng là FUD là cách né tránh thường gặp.', 'Not all bad news is FUD. Labelling an evidence-based warning as FUD is a common way to dodge it.', '并非所有坏消息都是 FUD。把有证据的警告称为 FUD，是常见的回避手法。'] }),
  t('market-capitalization', 'Market capitalization', 'Vốn hóa thị trường', '市值', [
    'Vốn hóa thị trường bằng giá hiện tại nhân với số lượng cổ phiếu hoặc token đang lưu hành.',
    'Market capitalization is the current price multiplied by the number of shares or tokens in circulation.',
    '市值等于当前价格乘以流通中的股票或代币数量。',
  ], ['stock', 'tokenomics', 'vn-index'], {
    star: true, src: ['bodie'],
    f: ['Vốn hóa = (Giá) × (Số lượng lưu hành)', 'Market cap = (Price) × (Circulating supply)', '市值 = (价格) × (流通量)'],
    mix: ['Giá thấp không có nghĩa là rẻ. Token giá 1 đồng với một nghìn tỷ đơn vị có vốn hóa 1.000 tỷ đồng.', 'A low price does not mean cheap. A token at VND 1 with a trillion units has a market cap of VND 1 trillion.', '价格低不等于便宜。单价 1 越南盾、发行一万亿枚的代币，市值为一万亿越南盾。'],
  }),
  t('cfd-contract-for-difference', 'CFD (contract for difference)', 'Hợp đồng chênh lệch (CFD)', '差价合约（CFD）', [
    'CFD là hợp đồng thanh toán chênh lệch giá của một tài sản giữa lúc mở và đóng lệnh mà không sở hữu tài sản đó, thường dùng đòn bẩy cao.',
    'A CFD pays the difference in an asset’s price between opening and closing a trade, without owning the asset, usually with high leverage.',
    'CFD 是按开仓与平仓之间的价差结算、不持有标的资产的合约，通常杠杆较高。',
  ], ['derivatives', 'margin-trading', 'financial-leverage'], { src: ['hull'], mix: ['Phần lớn nhà đầu tư cá nhân thua lỗ với CFD theo số liệu cơ quan quản lý châu Âu yêu cầu công bố. Tại Việt Nam, các sàn CFD ngoại hối cho cá nhân không được cấp phép.', 'Most retail investors lose money on CFDs, according to disclosures European regulators require. In Vietnam, retail forex CFD platforms are not licensed.', '根据欧洲监管机构要求的披露，多数散户在 CFD 上亏损。越南未向面向个人的外汇 CFD 平台发放牌照。'] }),
  t('apr-annual-percentage-rate', 'APR and APY', 'Lãi suất năm APR và APY', 'APR 与 APY', [
    'APR là lãi suất năm không tính lãi nhập gốc. APY là lãi suất năm đã tính lãi nhập gốc, nên luôn bằng hoặc cao hơn APR.',
    'APR is the yearly rate without compounding. APY includes compounding, so it is always equal to or higher than APR.',
    'APR 是不计复利的年利率，APY 已计入复利，因此总是等于或高于 APR。',
  ], ['compound-interest', 'staking', 'time-value-of-money'], {
    star: true, src: ['brealey'], f: 'APY = (1 + APR / n)ⁿ − 1',
    ex: ['APR 12% nhập gốc hằng tháng tương đương APY (1 + 0,01)¹² − 1 ≈ 12,68%.', 'An APR of 12% compounded monthly equals an APY of (1 + 0.01)¹² − 1 ≈ 12.68%.', 'APR 12%、按月复利，相当于 APY (1 + 0.01)¹² − 1 ≈ 12.68%。'],
  }),
  t('aml-anti-money-laundering', 'AML (anti-money laundering)', 'Phòng, chống rửa tiền (AML)', '反洗钱（AML）', [
    'AML là hệ thống luật và quy trình buộc tổ chức tài chính nhận biết khách hàng, theo dõi giao dịch và báo cáo dấu hiệu rửa tiền.',
    'AML is the body of law and procedure that makes financial firms identify customers, monitor transactions and report signs of money laundering.',
    'AML 是要求金融机构识别客户、监控交易并报告洗钱迹象的法律与程序体系。',
  ], ['ekyc', 'crypto-asset'], { src: ['fatf'], ex: ['Việt Nam có Luật Phòng, chống rửa tiền 2022. Sàn tài sản mã hóa được cấp phép thí điểm cũng phải tuân thủ.', 'Vietnam has a 2022 Anti-Money Laundering Law. Licensed pilot crypto exchanges must follow it too.', '越南有 2022 年《反洗钱法》，获试点许可的加密资产交易所也须遵守。'] }),
  t('decentralized-identity', 'Decentralized identity', 'Danh tính phi tập trung', '去中心化身份', [
    'Danh tính phi tập trung để người dùng tự giữ giấy tờ, chứng chỉ số và chọn chia sẻ phần nào, thay vì phụ thuộc một công ty lưu giữ.',
    'Decentralized identity lets people hold their own digital credentials and choose what to share instead of relying on one company to store them.',
    '去中心化身份让用户自行保管数字凭证并选择分享内容，而非依赖某家公司存储。',
  ], ['decentralized-identifier-did', 'zero-knowledge-proofs-zkp', 'ekyc'], { src: ['w3c-did'] }),
  t('decentralized-identifier-did', 'DID (decentralized identifier)', 'Mã định danh phi tập trung (DID)', '去中心化标识符（DID）', [
    'DID là mã định danh theo chuẩn W3C mà chủ sở hữu tự tạo và kiểm soát, không cần tổ chức cấp phát.',
    'A DID is a W3C-standard identifier that its owner creates and controls without an issuing authority.',
    'DID 是由所有者自行创建和控制、无需发行机构的 W3C 标准标识符。',
  ], ['decentralized-identity', 'key-pair'], { src: ['w3c-did'] }),
  t('open-source', 'Open source', 'Mã nguồn mở', '开源', [
    'Mã nguồn mở là phần mềm công khai mã, ai cũng được xem, dùng, sửa và chia sẻ theo giấy phép.',
    'Open source is software whose code is public so anyone can read, use, change and share it under a licence.',
    '开源是公开源代码、允许任何人按许可证查看、使用、修改和分享的软件。',
  ], ['formal-verification', 'decentralization']),
  t('formal-verification', 'Formal verification', 'Kiểm chứng hình thức', '形式化验证', [
    'Kiểm chứng hình thức dùng toán học để chứng minh chương trình luôn hoạt động đúng như đặc tả, chặt hơn kiểm thử thông thường.',
    'Formal verification uses mathematics to prove that a program always meets its specification, which is stronger than ordinary testing.',
    '形式化验证用数学证明程序始终符合规范，比普通测试更严格。',
  ], ['smart-contracts', 'certification', 'haskell']),
  t('cli-command-line-interface', 'CLI (command-line interface)', 'Giao diện dòng lệnh (CLI)', '命令行界面（CLI）', [
    'CLI là cách điều khiển máy tính bằng cách gõ lệnh, thay vì bấm nút trên màn hình.',
    'A CLI controls a computer by typed commands instead of on-screen buttons.',
    'CLI 是通过输入命令而非点击按钮来操作计算机的方式。',
  ], ['node']),
  t('allocation', 'Token allocation', 'Phân bổ token', '代币分配', [
    'Phân bổ token cho biết tổng cung được chia thế nào giữa đội ngũ, nhà đầu tư, cộng đồng và quỹ dự trữ.',
    'Token allocation shows how supply is divided among the team, investors, community and reserves.',
    '代币分配说明总量如何在团队、投资者、社区和储备之间划分。',
  ], ['tokenomics', 'ico']),
  t('bootstrapping', 'Bootstrapping', 'Khởi động mạng', '引导启动', [
    'Khởi động mạng là giai đoạn dựng một mạng hoặc một nút mới cho tới khi tự vận hành được, gồm tạo khối đầu tiên và kết nối các nút.',
    'Bootstrapping brings a new network or node to the point where it runs by itself, including the first block and connecting peers.',
    '引导启动是让新网络或节点达到自主运行的阶段，包括创建首个区块和连接节点。',
  ], ['genesis-block', 'node', 'mithril'], { mix: ['Trong khởi nghiệp, bootstrapping lại có nghĩa là tự bỏ vốn, không gọi đầu tư.', 'In start-ups the same word means growing on your own money without outside investors.', '在创业领域，该词指自筹资金、不引入外部投资。'] }),
  t('third-generation-blockchain', 'Third-generation blockchain', 'Blockchain thế hệ thứ ba', '第三代区块链', [
    'Đây là cách gọi các mạng ra đời sau Bitcoin (tiền) và Ethereum (hợp đồng thông minh), hướng tới giải quyết mở rộng, tương tác và bền vững. Đây là cách nói tiếp thị, không phải phân loại chính thức.',
    'The label covers networks that followed Bitcoin (money) and Ethereum (smart contracts) and aim at scale, interoperability and sustainability. It is a marketing term, not a formal class.',
    '指继比特币（货币）和以太坊（智能合约）之后、致力于解决扩展、互操作和可持续问题的网络。这是营销说法，并非正式分类。',
  ], ['layer-1', 'cardano', 'scalability']),
];
