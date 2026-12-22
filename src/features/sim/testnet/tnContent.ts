/**
 * Nội dung tĩnh của trang Testnet Swap (/mo-phong/testnet-swap/): 6 bài, câu đố, vòi nước, tình huống ký ví, FAQ.
 * Đây là nguồn sự thật cho slug: api/ssr_render.php (khối 4d-tn) và api/sitemap.php phải khớp (tests/testnet_lab.test.mjs kiểm).
 */
import type { ChainId } from './tnModels.ts';

export interface Tri {
  vi: string;
  en: string;
  zh: string;
}

export type TnModuleId = 'wallet' | 'network' | 'tx' | 'gas' | 'sign' | 'htlc';

export interface TnModuleMeta {
  id: TnModuleId;
  slug: string;
  minutes: number;
  title: Tri;
  summary: Tri;
}

export const TN_MODULES: TnModuleMeta[] = [
  {
    id: 'wallet',
    slug: 'vi-khoa-dia-chi',
    minutes: 8,
    title: { vi: 'Ví, khóa và địa chỉ: vì sao sai một ký tự là mất tiền', en: 'Wallets, keys and addresses: why one wrong character costs you', zh: '钱包、密钥与地址：为什么错一个字符就会丢钱' },
    summary: {
      vi: 'Tạo khóa thử ngay trên trình duyệt, xem khóa công khai băm ra địa chỉ, để mã kiểm EIP-55 bắt lỗi gõ và thử nhận ra địa chỉ giả trong lịch sử ví.',
      en: 'Create a throwaway key in your browser, watch the public key hash into an address, let the EIP-55 checksum catch typos and try to spot a fake address in a wallet history.',
      zh: '在浏览器中生成一次性密钥，观察公钥如何哈希成地址，用 EIP-55 校验捕捉输入错误，并尝试识别钱包历史中的假地址。',
    },
  },
  {
    id: 'network',
    slug: 'mang-thu-va-faucet',
    minutes: 7,
    title: { vi: 'Mạng thử, chain ID và vòi nước: nhận token miễn phí đúng chỗ', en: 'Testnets, chain IDs and faucets: get free tokens the right way', zh: '测试网、链 ID 与水龙头：正确领取免费代币' },
    summary: {
      vi: 'So sánh 6 mạng thử đang chạy bằng số liệu trực tiếp, chọn vòi nước hợp điều kiện của bạn, và luyện phản xạ phân biệt mạng thử với mạng tiền thật.',
      en: 'Compare 6 running testnets with live figures, pick a faucet that fits your situation, and train yourself to tell testnets from real-money networks.',
      zh: '用实时数据比较 6 个运行中的测试网，挑选符合你条件的水龙头，并练习区分测试网与真钱网络。',
    },
  },
  {
    id: 'tx',
    slug: 'giai-phau-giao-dich',
    minutes: 10,
    title: { vi: 'Giải phẫu một giao dịch thật và chữ ký của nó', en: 'Anatomy of a real transaction and its signature', zh: '解剖一笔真实交易及其签名' },
    summary: {
      vi: 'Dán txHash bất kỳ hoặc lấy giao dịch vừa xảy ra để soi từng trường. Sau đó tự ký một giao dịch, sửa một con số và xem chữ ký tố cáo ra sao.',
      en: 'Paste any txHash or grab one that just happened and inspect every field. Then sign a transaction yourself, change one number and see how the signature gives it away.',
      zh: '粘贴任意 txHash 或抓取刚发生的交易，逐个字段查看。然后亲自签署一笔交易，改动一个数字，看签名如何揭穿它。',
    },
  },
  {
    id: 'gas',
    slug: 'phi-gas-eip-1559',
    minutes: 8,
    title: { vi: 'Phí gas và EIP-1559: đặt phí sao cho không kẹt, không phí', en: 'Gas and EIP-1559: set a fee that neither sticks nor overpays', zh: 'Gas 与 EIP-1559：费用如何设置才不卡单也不浪费' },
    summary: {
      vi: 'Kéo độ đầy của khối để thấy phí cơ sở leo thang, đặt phí tối đa và tiền boa rồi xem giao dịch được nhận hay bị kẹt, phần nào bị đốt, phần nào hoàn lại.',
      en: 'Drag block fullness to see the base fee climb, set a max fee and tip, then see whether the transaction lands or sticks, what is burned and what comes back.',
      zh: '拖动区块占用率，观察基础费上升；设置最高费用与小费，看交易是被打包还是卡住，多少被销毁、多少退回。',
    },
  },
  {
    id: 'sign',
    slug: 'chu-ky-phe-duyet-lua-dao',
    minutes: 10,
    title: { vi: 'Ký hay từ chối: phê duyệt vô hạn và 8 yêu cầu ký', en: 'Sign or reject: unlimited approvals and 8 wallet requests', zh: '签还是拒：无限授权与8 个钱包请求' },
    summary: {
      vi: 'Giải mã dữ liệu giao dịch để đọc được approve, permit, setApprovalForAll đang xin gì. Sau đó bước vào đấu trường 8 cửa sổ ví và quyết định ký hay từ chối.',
      en: 'Decode transaction data to read what approve, permit and setApprovalForAll really ask for. Then enter an arena of 8 wallet pop-ups and decide whether to sign.',
      zh: '解码交易数据，读懂 approve、permit、setApprovalForAll 究竟在索要什么。然后进入 8 个钱包弹窗的竞技场，决定签还是拒。',
    },
  },
  {
    id: 'htlc',
    slug: 'hoan-doi-xuyen-chuoi-htlc',
    minutes: 9,
    title: { vi: 'Hoán đổi xuyên chuỗi: HTLC và cầu nối', en: 'Cross-chain swaps: HTLCs and bridges', zh: '跨链兑换：HTLC 与跨链桥' },
    summary: {
      vi: 'Hai người không tin nhau đổi ETH lấy ADA thế nào mà không cần trung gian? Chỉnh thời hạn khóa, cho một bên bỏ chạy và tìm ra cấu hình khiến một người mất trắng.',
      en: 'How can two strangers swap ETH for ADA without a middleman? Tune the timelocks, let one side walk away and find the setting that leaves someone with nothing.',
      zh: '两个互不信任的人如何在没有中介的情况下用 ETH 换 ADA？调整时间锁，让一方逃跑，找出会让某人血本无归的设置。',
    },
  },
];
export const moduleBySlug = (slug?: string): TnModuleMeta | undefined => TN_MODULES.find((m) => m.slug === slug);
export const moduleIndex = (id: TnModuleId): number => TN_MODULES.findIndex((m) => m.id === id);

/* ─────────────── Câu đố ─────────────── */

export interface TnQuizItem {
  q: Tri;
  options: Tri[];
  correct: number;
  why: Tri;
}

export const TN_QUIZZES: Record<TnModuleId, TnQuizItem[]> = {
  wallet: [
    {
      q: { vi: 'Ai biết được khóa riêng của ví tự quản thì làm được gì?', en: 'What can someone who knows your self-custody private key do?', zh: '知道你自托管钱包私钥的人能做什么？' },
      options: [
        { vi: 'Chỉ xem được số dư', en: 'Only view the balance', zh: '只能查看余额' },
        { vi: 'Chuyển hết tài sản, không ai đảo lại được', en: 'Move everything, and nobody can reverse it', zh: '转走全部资产，且无人能撤销' },
        { vi: 'Phải nhập thêm mật khẩu của bạn', en: 'They would still need your password', zh: '还需要你的密码' },
      ],
      correct: 1,
      why: { vi: 'Mật khẩu ví chỉ khóa ứng dụng trên máy bạn. Blockchain chỉ kiểm chữ ký, ai có khóa thì ký được.', en: 'The wallet password only locks the app on your device. The chain checks signatures, and whoever has the key can sign.', zh: '钱包密码只锁住你设备上的应用。区块链只验证签名，谁有密钥谁就能签。' },
    },
    {
      q: { vi: 'Cách nào chống địa chỉ giả tốt nhất?', en: 'What is the best defence against lookalike addresses?', zh: '防范相似地址的最好办法是什么？' },
      options: [
        { vi: 'So 4 ký tự đầu và 4 ký tự cuối', en: 'Compare the first 4 and last 4 characters', zh: '比对前 4 位和后 4 位' },
        { vi: 'Chép lại từ giao dịch gần nhất', en: 'Copy it from the latest transaction', zh: '从最近一笔交易复制' },
        { vi: 'Lấy từ danh bạ đã lưu hoặc nguồn gốc, rồi so cả địa chỉ', en: 'Take it from a saved contact or the original source, then compare all of it', zh: '从已保存的联系人或原始来源获取，再比对整个地址' },
      ],
      correct: 2,
      why: { vi: 'Kẻ gian tạo được địa chỉ trùng đầu và đuôi rồi gửi vào lịch sử của bạn, nên hai cách kia đều dính bẫy.', en: 'Scammers can generate an address matching both ends and plant it in your history, so the other two habits fall into the trap.', zh: '骗子可以生成首尾相同的地址并塞进你的历史记录，所以另外两种习惯都会中招。' },
    },
  ],
  network: [
    {
      q: { vi: 'Địa chỉ ví của bạn trên Base Sepolia và trên Ethereum mạng chính…', en: 'Your wallet address on Base Sepolia and on Ethereum mainnet is…', zh: '你在 Base Sepolia 与以太坊主网上的钱包地址……' },
      options: [
        { vi: 'Giống hệt nhau, chỉ khác chain ID', en: 'Identical; only the chain ID differs', zh: '完全相同，只是链 ID 不同' },
        { vi: 'Khác nhau nên không thể gửi nhầm', en: 'Different, so you cannot send by mistake', zh: '不同，因此不可能发错' },
      ],
      correct: 0,
      why: { vi: 'Cùng khóa thì cùng địa chỉ trên mọi chuỗi EVM. Vì vậy luôn nhìn tên mạng và chain ID trước khi bấm gửi.', en: 'The same key gives the same address on every EVM chain. Always read the network name and chain ID before you press send.', zh: '同一密钥在所有 EVM 链上的地址相同。所以发送前务必看清网络名称与链 ID。' },
    },
    {
      q: { vi: 'Một trang bán "ETH Sepolia giá rẻ". Bạn nên làm gì?', en: 'A site sells "cheap Sepolia ETH". What should you do?', zh: '有网站出售"低价 Sepolia ETH"，你应该？' },
      options: [
        { vi: 'Mua vì vòi nước hay hết', en: 'Buy, faucets often run dry', zh: '购买，因为水龙头经常枯竭' },
        { vi: 'Bỏ qua, token thử được phát miễn phí và không có giá trị', en: 'Ignore it: test tokens are free and have no value', zh: '不理会，测试代币免费发放且没有价值' },
      ],
      correct: 1,
      why: { vi: 'Token thử không đổi ra tiền được. Hết ở vòi này thì sang vòi khác hoặc sang mạng khác.', en: 'Test tokens cannot be cashed out. If one faucet is dry, use another faucet or another network.', zh: '测试代币无法兑现。一个水龙头没水，就换另一个或换一个网络。' },
    },
  ],
  tx: [
    {
      q: { vi: 'Sửa số tiền trong một giao dịch đã ký thì sao?', en: 'What happens if you change the amount in a signed transaction?', zh: '修改已签名交易中的金额会怎样？' },
      options: [
        { vi: 'Mạng trừ theo số mới', en: 'The network charges the new amount', zh: '网络按新金额扣款' },
        { vi: 'Chữ ký khôi phục ra một địa chỉ khác, nên giao dịch vô dụng', en: 'The signature recovers to a different address, so the transaction is useless', zh: '签名会恢复出另一个地址，交易因此作废' },
      ],
      correct: 1,
      why: { vi: 'Chữ ký phủ lên toàn bộ nội dung. Đổi một ký tự là người gửi được khôi phục thành địa chỉ lạ, thường không có đồng nào.', en: 'The signature covers the whole content. Change one character and the recovered sender becomes a random address, usually with nothing in it.', zh: '签名覆盖全部内容。改动一个字符，恢复出的发送者就变成随机地址，通常分文没有。' },
    },
    {
      q: { vi: 'Trang này biết giao dịch là của bạn bằng cách nào?', en: 'How does this page know a transaction is yours?', zh: '本页如何知道一笔交易是你的？' },
      options: [
        { vi: 'Đọc blockchain và so 6 chữ số lẻ trong số tiền với mã của bạn', en: 'It reads the chain and matches the 6 odd digits in the amount with your code', zh: '读取区块链，并将金额中的 6 位零头与你的代码比对' },
        { vi: 'Chỉ cần bạn dán đúng một txHash bất kỳ', en: 'Any valid txHash you paste will do', zh: '粘贴任意有效 txHash 即可' },
      ],
      correct: 0,
      why: { vi: 'txHash ai cũng xem được. Số tiền kèm mã riêng thì chỉ người gửi thật mới tạo ra.', en: 'Everyone can see a txHash. Only the real sender creates a transfer with that personal amount.', zh: 'txHash 人人可见，而带有个人代码的金额只有真正的发送者才会发出。' },
    },
  ],
  gas: [
    {
      q: { vi: 'Phí cơ sở 20 gwei, bạn đặt phí tối đa 30 và boa 2. Bạn trả bao nhiêu mỗi gas?', en: 'Base fee is 20 gwei, you set max fee 30 and tip 2. What do you pay per gas?', zh: '基础费 20 gwei，你设最高费用 30、小费 2，每单位 gas 付多少？' },
      options: [
        { vi: '30 gwei', en: '30 gwei', zh: '30 gwei' },
        { vi: '22 gwei', en: '22 gwei', zh: '22 gwei' },
        { vi: '32 gwei', en: '32 gwei', zh: '32 gwei' },
      ],
      correct: 1,
      why: { vi: 'Trả phí cơ sở cộng boa, tức 22. Phần còn lại tới trần 30 không bị thu.', en: 'You pay the base fee plus the tip, so 22. The gap up to your cap of 30 is never charged.', zh: '支付基础费加小费，即 22。到上限 30 的差额不会收取。' },
    },
    {
      q: { vi: 'Giao dịch thất bại (reverted) có mất phí không?', en: 'Does a reverted transaction still cost gas?', zh: '失败（reverted）的交易还收 gas 吗？' },
      options: [
        { vi: 'Có, vì mạng đã chạy mã của bạn', en: 'Yes, the network already ran your code', zh: '收，因为网络已经执行了你的代码' },
        { vi: 'Không, được hoàn đủ', en: 'No, it is fully refunded', zh: '不收，全额退还' },
      ],
      correct: 0,
      why: { vi: 'Trên EVM, phí trả cho công tính toán, không phải cho kết quả. Đó là lý do nên thử trên mạng thử trước.', en: 'On the EVM you pay for computation, not for success. That is one reason to rehearse on a testnet.', zh: '在 EVM 上，费用支付的是计算而不是结果。这正是先在测试网演练的理由之一。' },
    },
  ],
  sign: [
    {
      q: { vi: 'Chữ ký permit "không tốn gas" có nguy hiểm không?', en: 'Can a "gasless" permit signature be dangerous?', zh: '"免 gas"的 permit 签名有危险吗？' },
      options: [
        { vi: 'Không, vì không có giao dịch nào', en: 'No, because there is no transaction', zh: '没有，因为没有交易' },
        { vi: 'Có, người cầm chữ ký có thể rút token của bạn', en: 'Yes, whoever holds it can pull your tokens', zh: '有，持有签名的人可以转走你的代币' },
      ],
      correct: 1,
      why: { vi: 'Permit là giấy ủy quyền ký ngoài chuỗi. Kẻ gian tự gửi nó lên chuỗi và trả gas thay bạn.', en: 'A permit is an off-chain power of attorney. The scammer submits it and pays the gas for you.', zh: 'Permit 是链下签署的授权书，骗子会自己提交上链并替你付 gas。' },
    },
    {
      q: { vi: 'Đã lỡ ký phê duyệt vô hạn cho trang lạ, việc cần làm ngay là gì?', en: 'You signed an unlimited approval for a shady site. What now?', zh: '不小心给可疑网站签了无限授权，应立即？' },
      options: [
        { vi: 'Ngắt kết nối ví khỏi trang đó', en: 'Disconnect the wallet from the site', zh: '断开钱包与该网站的连接' },
        { vi: 'Gửi approve về 0 (thu hồi) hoặc chuyển token sang ví khác', en: 'Send approve 0 (revoke) or move the tokens to another wallet', zh: '发送 approve 0（撤销）或把代币转到另一个钱包' },
      ],
      correct: 1,
      why: { vi: 'Ngắt kết nối chỉ giấu địa chỉ khỏi trang web. Quyền rút nằm trong hợp đồng token cho tới khi bạn đặt về 0.', en: 'Disconnecting only hides your address from the site. The allowance lives in the token contract until you set it to 0.', zh: '断开连接只是让网站看不到你的地址，授权额度仍在代币合约里，直到你设为 0。' },
    },
  ],
  htlc: [
    {
      q: { vi: 'Vì sao khóa của An (người biết bí mật) phải hết hạn muộn hơn khóa của Bình?', en: 'Why must the lock of An, who knows the secret, expire later than Binh’s?', zh: '为什么知道秘密的安，其锁定必须晚于平的到期？' },
      options: [
        { vi: 'Để Bình còn thời gian dùng bí mật vừa lộ mà nhận ETH', en: 'So Binh still has time to use the revealed secret and claim the ETH', zh: '让平有时间用刚公开的秘密领取 ETH' },
        { vi: 'Để An tiết kiệm phí', en: 'So An saves on fees', zh: '让安节省手续费' },
      ],
      correct: 0,
      why: { vi: 'Nếu hai khóa hết hạn sát nhau, An lấy ADA ở phút chót rồi rút lại luôn ETH của mình.', en: 'If both locks expire close together, An can take the ADA at the last minute and also reclaim the ETH.', zh: '如果两把锁几乎同时到期，安可以在最后一刻取走 ADA，再收回自己的 ETH。' },
    },
    {
      q: { vi: 'Quầy đổi VNE của trang này có phải hoán đổi nguyên tử không?', en: 'Is this page’s VNE desk an atomic swap?', zh: '本页的 VNE 兑换台是原子兑换吗？' },
      options: [
        { vi: 'Phải, vì có blockchain', en: 'Yes, because a blockchain is involved', zh: '是，因为用了区块链' },
        { vi: 'Không, bạn gửi trước rồi tin máy chủ cộng điểm', en: 'No, you send first and trust the server to credit you', zh: '不是，你先发送，再信任服务器给你记分' },
      ],
      correct: 1,
      why: { vi: 'VNE Points nằm trong cơ sở dữ liệu của trang, không nằm trên chuỗi. Đây là mô hình có trung gian, giống nạp tiền vào sàn tập trung.', en: 'VNE Points live in this site’s database, not on a chain. This is a custodial model, like depositing to a centralised exchange.', zh: 'VNE 积分存于本站数据库，不在链上。这是有中介的模式，类似向中心化交易所充值。' },
    },
  ],
};

/* ─────────────── Vòi nước (kiểm lại tháng 12/2026) ─────────────── */

export interface Faucet {
  name: string;
  url: string;
  chains: ChainId[];
  amount: Tri;
  need: Tri;
  /** Không đòi số dư trên mạng chính. */
  easy: boolean;
}
const SEE: Tri = { vi: 'xem trên trang', en: 'see the page', zh: '见网页' };
export const FAUCETS: Faucet[] = [
  { name: 'pk910 PoW', url: 'https://sepolia-faucet.pk910.de/', chains: ['sepolia'], easy: true, amount: { vi: '0,05 đến 2,5 ETH mỗi lượt', en: '0.05 to 2.5 ETH a session', zh: '每次 0.05 至 2.5 ETH' }, need: { vi: 'Để trình duyệt đào một lúc', en: 'Let your browser mine for a while', zh: '让浏览器挖一会儿' } },
  { name: 'Google Cloud Web3', url: 'https://cloud.google.com/application/web3/faucet/ethereum/sepolia', chains: ['sepolia'], easy: true, amount: { vi: 'lượng nhỏ mỗi ngày', en: 'a small daily amount', zh: '每日少量' }, need: { vi: 'Tài khoản Google, có thể xét số dư mạng chính', en: 'Google account, may check mainnet balance', zh: 'Google 账户，可能检查主网余额' } },
  { name: 'thirdweb', url: 'https://thirdweb.com/sepolia', chains: ['sepolia'], easy: true, amount: { vi: '0,01 ETH mỗi ngày', en: '0.01 ETH a day', zh: '每日 0.01 ETH' }, need: SEE },
  { name: 'Spectrum Nodes', url: 'https://spectrumnodes.com/faucet', chains: ['base', 'sepolia', 'arbitrum'], easy: true, amount: { vi: '0,1 ETH mỗi 24 giờ (Base)', en: '0.1 ETH every 24 h (Base)', zh: '每 24 小时 0.1 ETH（Base）' }, need: { vi: 'Đăng một bài trên X', en: 'Publish a post on X', zh: '在 X 上发一条帖子' } },
  { name: 'Alchemy', url: 'https://www.alchemy.com/faucets', chains: ['base', 'sepolia', 'arbitrum'], easy: false, amount: { vi: '0,1 ETH mỗi 24 giờ', en: '0.1 ETH every 24 h', zh: '每 24 小时 0.1 ETH' }, need: { vi: 'Ví có ít nhất 0,001 ETH thật', en: 'Wallet holding at least 0.001 real ETH', zh: '钱包至少有 0.001 个真实 ETH' } },
  { name: 'Chainlink', url: 'https://faucets.chain.link/', chains: ['base', 'sepolia', 'arbitrum'], easy: true, amount: { vi: 'tới 0,5 ETH, kèm 25 LINK thử', en: 'up to 0.5 ETH plus 25 test LINK', zh: '最多 0.5 ETH，另送 25 测试 LINK' }, need: { vi: 'Kết nối ví', en: 'Connect a wallet', zh: '连接钱包' } },
  { name: 'Polygon Faucet', url: 'https://faucet.polygon.technology/', chains: ['amoy'], easy: true, amount: SEE, need: SEE },
  { name: 'BNB Chain Faucet', url: 'https://www.bnbchain.org/en/testnet-faucet', chains: ['bnb'], easy: false, amount: SEE, need: SEE },
  { name: 'Cardano Faucet', url: 'https://docs.cardano.org/cardano-testnets/tools/faucet', chains: ['preprod'], easy: true, amount: { vi: '10.000 tADA mỗi 24 giờ', en: '10,000 tADA every 24 h', zh: '每 24 小时 10,000 tADA' }, need: { vi: 'Chọn đúng mạng Preprod', en: 'Choose the Preprod network', zh: '选择 Preprod 网络' } },
];

/* ─────────────── Bài 2: phân loại mạng ─────────────── */

export const NETWORK_DRILL: { line: string; test: boolean; why: Tri }[] = [
  { line: 'Base · Chain ID 8453', test: false, why: { vi: 'Đây là Base mạng chính. Bản thử tên là Base Sepolia, chain ID 84532.', en: 'This is Base mainnet. The test version is Base Sepolia, chain ID 84532.', zh: '这是 Base 主网。测试版是 Base Sepolia，链 ID 84532。' } },
  { line: 'Base Sepolia · Chain ID 84532', test: true, why: { vi: 'Có chữ Sepolia và đúng chain ID thử.', en: 'It says Sepolia and has the test chain ID.', zh: '带有 Sepolia 字样，且是测试链 ID。' } },
  { line: 'Ethereum Sepolia (rpc-new) · Chain ID 1', test: false, why: { vi: 'Tên mạng do người thêm tự đặt. Chain ID 1 là Ethereum mạng chính, tiền thật.', en: 'Anyone can name a custom network. Chain ID 1 is Ethereum mainnet, real money.', zh: '网络名称可由添加者随意填写。链 ID 1 是以太坊主网，真钱。' } },
  { line: 'addr_test1qz8f…9k2v', test: true, why: { vi: 'Địa chỉ Cardano mạng thử luôn mở đầu bằng addr_test1.', en: 'Cardano testnet addresses always start with addr_test1.', zh: 'Cardano 测试网地址总以 addr_test1 开头。' } },
  { line: 'addr1q9m4…t7xc', test: false, why: { vi: 'addr1 là Cardano mạng chính.', en: 'addr1 is Cardano mainnet.', zh: 'addr1 是 Cardano 主网。' } },
  { line: 'Polygon · Chain ID 137', test: false, why: { vi: '137 là Polygon mạng chính. Mạng thử Amoy là 80002.', en: '137 is Polygon mainnet. The Amoy testnet is 80002.', zh: '137 是 Polygon 主网，Amoy 测试网是 80002。' } },
];

/* ─────────────── Bài 5: đấu trường ký ví ─────────────── */

export interface SignCase {
  id: string;
  origin: string;
  context: Tri;
  lines: Tri[];
  sign: boolean;
  why: Tri;
}
const same = (s: string): Tri => ({ vi: s, en: s, zh: s });
export const SIGN_CASES: SignCase[] = [
  {
    id: 'login',
    origin: 'app.san-hoc.example',
    context: { vi: 'Bạn bấm "Đăng nhập bằng ví" trên ứng dụng đang dùng hằng ngày.', en: 'You press "Sign in with wallet" on an app you use every day.', zh: '你在每天使用的应用上点击"用钱包登录"。' },
    lines: [same('personal_sign'), same('app.san-hoc.example wants you to sign in with your Ethereum account'), same('Nonce: 8f3a21 · Chain ID: 84532')],
    sign: true,
    why: { vi: 'Tin nhắn đăng nhập ghi đúng tên miền bạn đang mở, có nonce và không cấp quyền gì với token.', en: 'The sign-in message names the domain you are on, has a nonce and grants no token rights.', zh: '登录消息写明了你正在访问的域名，带有 nonce，且不授予任何代币权限。' },
  },
  {
    id: 'airdrop',
    origin: 'claim-airdrop.example',
    context: { vi: 'Trang quảng cáo trên mạng xã hội báo bạn được tặng 500 token, bấm "Nhận".', en: 'A social-media ad says you won 500 tokens. You press "Claim".', zh: '社交媒体广告称你获赠 500 枚代币，你点击"领取"。' },
    lines: [same('setApprovalForAll'), { vi: 'operator: 0x5c1e…77a0 (chưa từng gặp)', en: 'operator: 0x5c1e…77a0 (never seen before)', zh: 'operator: 0x5c1e…77a0（从未见过）' }, same('approved: true')],
    sign: false,
    why: { vi: 'Nhận quà không cần trao quyền lấy toàn bộ NFT của bộ sưu tập. Đây là kiểu vét ví kinh điển.', en: 'Claiming a gift never requires handing over every NFT in a collection. This is a classic drainer.', zh: '领取礼物绝不需要交出整个系列的 NFT。这是典型的盗币手法。' },
  },
  {
    id: 'exact',
    origin: 'dex-quen-thuoc.example',
    context: { vi: 'Bạn muốn đổi 50 USDC lấy ETH trên sàn đã lưu dấu trang.', en: 'You want to swap 50 USDC for ETH on a DEX you bookmarked.', zh: '你想在已收藏的 DEX 上用 50 USDC 换 ETH。' },
    lines: [same('approve · USDC'), { vi: 'spender: Router của sàn (đã xác minh mã nguồn)', en: 'spender: the DEX router (verified source)', zh: 'spender：该 DEX 的路由合约（源码已验证）' }, { vi: 'số lượng: 50 USDC', en: 'amount: 50 USDC', zh: '数量：50 USDC' }],
    sign: true,
    why: { vi: 'Phê duyệt đúng số cần dùng cho hợp đồng quen. Rủi ro tối đa chỉ là 50 USDC.', en: 'An exact approval for a known contract. The most at risk is 50 USDC.', zh: '对熟悉的合约按需授权，最大风险仅 50 USDC。' },
  },
  {
    id: 'unlimited',
    origin: 'dex-quen-thuoc.example.co',
    context: { vi: 'Bạn tìm tên sàn trên mạng, bấm kết quả quảng cáo đầu tiên và đổi 50 USDC.', en: 'You search for the DEX, click the first sponsored result and swap 50 USDC.', zh: '你搜索该 DEX，点击第一条赞助结果，兑换 50 USDC。' },
    lines: [same('approve · USDC'), same('spender: 0x91b2…0e4d'), { vi: 'số lượng: không giới hạn', en: 'amount: unlimited', zh: '数量：无限' }],
    sign: false,
    why: { vi: 'Tên miền có thêm đuôi .co, hợp đồng lạ và xin số lượng vô hạn. Ba dấu hiệu cùng lúc.', en: 'The domain has an extra .co, the contract is unknown and it wants an unlimited amount. Three signs at once.', zh: '域名多了 .co，合约陌生，还要求无限额度。三个警讯同时出现。' },
  },
  {
    id: 'permit',
    origin: 'kiem-tra-vi.example',
    context: { vi: 'Trang "kiểm tra ví an toàn" mời bạn ký miễn phí, không tốn gas.', en: 'A "wallet safety check" site invites you to sign for free, with no gas.', zh: '"钱包安全检测"网站邀请你免费签名，无需 gas。' },
    lines: [same('eth_signTypedData_v4 · Permit'), same('spender: 0x3d70…b19c · value: 115792089237316195…'), same('deadline: 2099-12-31')],
    sign: false,
    why: { vi: 'Permit vô hạn với hạn dùng tới năm 2099 là giấy ủy quyền rút sạch token. Không tốn gas không có nghĩa là vô hại.', en: 'An unlimited permit valid until 2099 is a licence to drain the token. No gas does not mean harmless.', zh: '有效期到 2099 年的无限 permit 等于授权清空代币。免 gas 不代表无害。' },
  },
  {
    id: 'revoke',
    origin: 'explorer-chinh-thuc.example',
    context: { vi: 'Bạn mở trình duyệt khối từ dấu trang để dọn các quyền đã cấp cũ.', en: 'You open the block explorer from your bookmarks to clean up old approvals.', zh: '你从书签打开区块浏览器，清理旧授权。' },
    lines: [same('approve · USDT'), { vi: 'spender: hợp đồng cũ không còn dùng', en: 'spender: an old contract you no longer use', zh: 'spender：不再使用的旧合约' }, { vi: 'số lượng: 0', en: 'amount: 0', zh: '数量：0' }],
    sign: true,
    why: { vi: 'approve về 0 chính là thu hồi quyền. Bạn chỉ tốn một ít gas.', en: 'approve 0 is a revoke. It only costs a little gas.', zh: 'approve 0 就是撤销授权，只花少量 gas。' },
  },
  {
    id: 'support',
    origin: 'ho-tro-khach-hang.example',
    context: { vi: '"Nhân viên hỗ trợ" nhắn riêng, bảo bạn đồng bộ lại ví.', en: 'A "support agent" messages you privately and says your wallet must be resynced.', zh: '"客服"私信你，说钱包需要重新同步。' },
    lines: [{ vi: 'Nhập 12 từ khôi phục để đồng bộ', en: 'Enter your 12 recovery words to sync', zh: '输入 12 个助记词以同步' }],
    sign: false,
    why: { vi: 'Không dịch vụ nào cần 12 từ khôi phục. Nhập vào là trao luôn cả ví.', en: 'No service ever needs your 12 recovery words. Typing them hands over the whole wallet.', zh: '任何服务都不需要你的 12 个助记词，输入就等于交出整个钱包。' },
  },
  {
    id: 'mainnet',
    origin: 'vneconomics.com',
    context: { vi: 'Bạn định gửi token thử vào quầy đổi điểm. Ví hiện cửa sổ này.', en: 'You are about to send test tokens to the points desk. The wallet shows this.', zh: '你准备向积分兑换台发送测试代币，钱包弹出此窗口。' },
    lines: [{ vi: 'Gửi 0.001000482913 ETH', en: 'Send 0.001000482913 ETH', zh: '发送 0.001000482913 ETH' }, same('Network: Ethereum Mainnet · Chain ID 1')],
    sign: false,
    why: { vi: 'Đúng trang nhưng sai mạng: đây là ETH thật. Từ chối, chuyển sang mạng thử rồi gửi lại.', en: 'Right site, wrong network: this is real ETH. Reject, switch to a testnet and send again.', zh: '网站没错，网络错了：这是真 ETH。拒绝，切换到测试网后再发送。' },
  },
];

/* ─────────────── FAQ ─────────────── */

export const TN_FAQ: { q: Tri; a: Tri }[] = [
  {
    q: { vi: 'Đổi token testnet lấy VNE Points có mất tiền không?', en: 'Does swapping testnet tokens for VNE Points cost money?', zh: '用测试网代币兑换 VNE 积分要花钱吗？' },
    a: {
      vi: 'Không. Token thử được phát miễn phí ở vòi nước và không có giá trị. VNE Points là điểm học tập, không đổi ra tiền. Chỉ gửi trên mạng thử, tuyệt đối không gửi ETH, POL, BNB hay ADA thật vào địa chỉ nhận.',
      en: 'No. Test tokens are free from faucets and have no value. VNE Points are learning points and cannot be cashed out. Send on testnets only, never real ETH, POL, BNB or ADA.',
      zh: '不用。测试代币由水龙头免费发放，没有价值。VNE 积分是学习积分，不能兑现。只在测试网发送，切勿发送真实的 ETH、POL、BNB 或 ADA。',
    },
  },
  {
    q: { vi: 'Vì sao số tiền phải gửi lại lẻ như 0.001000482913?', en: 'Why is the amount so odd, like 0.001000482913?', zh: '为什么金额这么零碎，例如 0.001000482913？' },
    a: {
      vi: 'Sáu chữ số cuối là mã riêng của tài khoản bạn. Ai cũng xem được giao dịch trên blockchain, nên mã này giúp máy chủ biết chính bạn đã gửi. Gửi số tròn thì giao dịch vẫn thành công trên mạng nhưng trang không cộng điểm được.',
      en: 'The last six digits are your account’s personal code. Anyone can see transactions on a blockchain, so the code tells the server that you were the sender. A round amount still goes through on-chain, but the page cannot credit it.',
      zh: '最后六位数字是你账户的专属代码。区块链上的交易人人可见，代码让服务器知道确实是你发送的。发送整数金额在链上仍会成功，但本页无法记分。',
    },
  },
  {
    q: { vi: 'Phải chờ bao lâu mới được cộng điểm?', en: 'How long until the points arrive?', zh: '多久才能到账？' },
    a: {
      vi: 'Trang chờ 3 đến 10 xác nhận tùy mạng, thường dưới một phút trên Base, Arbitrum, Polygon, BNB và khoảng một phút trên Sepolia. Cardano Preprod có thể mất vài phút. Bạn đóng trang rồi quay lại vẫn được, tiến trình được giữ trên trình duyệt.',
      en: 'The page waits for 3 to 10 confirmations depending on the network: usually under a minute on Base, Arbitrum, Polygon and BNB, about a minute on Sepolia, and a few minutes on Cardano Preprod. You can close the page and return; progress is kept in your browser.',
      zh: '本页按网络等待 3 至 10 次确认：Base、Arbitrum、Polygon、BNB 通常不到一分钟，Sepolia 约一分钟，Cardano Preprod 可能需要几分钟。可以关闭页面稍后回来，进度保存在浏览器中。',
    },
  },
  {
    q: { vi: 'Mạng Sepolia có sắp ngừng không?', en: 'Is Sepolia about to shut down?', zh: 'Sepolia 快要停用了吗？' },
    a: {
      vi: 'Kế hoạch ban đầu là ngừng vào 30/9/2026, nhưng tới tháng 12/2026 mạng vẫn chạy vì mạng thay thế chưa ra mắt. Đề xuất mới nhất là duy trì tới giữa hoặc cuối năm 2027. Khi có mạng mới, trang sẽ bổ sung.',
      en: 'The original plan was to retire it on 30 September 2026, but it is still running in December 2026 because its replacement has not launched. The latest proposal keeps it until mid to late 2027. New networks will be added here when they arrive.',
      zh: '原计划于 2026 年 9 月 30 日停用，但由于替代网络尚未上线，2026 年 12 月仍在运行。最新提案是维持到 2027 年中后期。新网络上线后本页会补充。',
    },
  },
  {
    q: { vi: 'Không có ví thì học được không?', en: 'Can I learn without a wallet?', zh: '没有钱包也能学吗？' },
    a: {
      vi: 'Được. Cả 6 bài chạy ngay trên trình duyệt, khóa thử được tạo tại chỗ và không gửi đi đâu. Bài 3 cho bạn soi giao dịch thật đang diễn ra mà không cần ví.',
      en: 'Yes. All 6 lessons run in the browser, and practice keys are created locally and never sent anywhere. Lesson 3 lets you inspect real transactions as they happen, no wallet needed.',
      zh: '可以。6 课都在浏览器中运行，练习密钥在本地生成，不会发送到任何地方。第 3 课无需钱包即可查看正在发生的真实交易。',
    },
  },
];
