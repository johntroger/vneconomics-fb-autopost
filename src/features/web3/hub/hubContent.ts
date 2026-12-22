/**
 * Nội dung tĩnh của Web3 Hub (/web3-hub/): 7 bài, câu đố, FAQ, dữ kiện pháp lý và dữ kiện chuỗi.
 * Nguồn sự thật cho slug: api/ssr_render.php (khối 4w3) và api/sitemap.php phải khớp (tests/web3_hub.test.mjs kiểm).
 */
import type { TriQuizItem } from '../../sim/defi/defiLabContent.ts';
import type { LegalClass, LegalFacts } from './hubModels.ts';

export interface Tri {
  vi: string;
  en: string;
  zh: string;
}
export type HubModuleId = 'standards' | 'storage' | 'inspect' | 'diploma' | 'credential' | 'chain' | 'law';
export interface HubModuleMeta {
  id: HubModuleId;
  slug: string;
  minutes: number;
  title: Tri;
  summary: Tri;
}

/** Ngày rà lại các dữ kiện viết tay (luật, tốc độ chuỗi). */
export const FACTS_CHECKED = '2026-12-22';

export const HUB_MODULES: HubModuleMeta[] = [
  {
    id: 'standards',
    slug: 'chuan-nft-da-chuoi',
    minutes: 8,
    title: { vi: 'Một NFT, năm chuẩn: ERC-721, ERC-1155, CIP-25, CIP-68 và Solana Core', en: 'One NFT, five standards: ERC-721, ERC-1155, CIP-25, CIP-68 and Solana Core', zh: '一个 NFT，五种标准：ERC-721、ERC-1155、CIP-25、CIP-68 与 Solana Core' },
    summary: {
      vi: 'Soạn một NFT rồi xem metadata của nó đổi hình dạng ra sao trên Ethereum, Cardano và Solana, chuẩn nào sửa được sau khi đúc và lỗi nào hay gặp.',
      en: 'Write one NFT and watch its metadata change shape across Ethereum, Cardano and Solana, see which standards stay editable after minting and which mistakes are common.',
      zh: '编写一个 NFT，观察其元数据在 Ethereum、Cardano 与 Solana 上的不同形态，了解哪些标准铸造后仍可修改以及常见错误。',
    },
  },
  {
    id: 'storage',
    slug: 'luu-tru-metadata-ipfs',
    minutes: 7,
    title: { vi: 'Ảnh NFT nằm ở đâu: IPFS, Arweave, máy chủ hay trên chuỗi', en: 'Where the NFT image lives: IPFS, Arweave, a server or on-chain', zh: 'NFT 图片存在哪里：IPFS、Arweave、服务器还是链上' },
    summary: {
      vi: 'Tính mã CID thật của một tệp ngay trên trình duyệt, sửa một ký tự để thấy địa chỉ đổi hẳn, rồi cho công ty phá sản và xem NFT nào còn ảnh.',
      en: 'Compute the real CID of a file in your browser, change one character and watch the address change completely, then bankrupt the company and see which NFTs keep their image.',
      zh: '在浏览器中计算文件的真实 CID，改动一个字符看地址彻底变化，再让公司破产，看哪些 NFT 还留得住图片。',
    },
  },
  {
    id: 'inspect',
    slug: 'soi-nft-that',
    minutes: 8,
    title: { vi: 'Soi một NFT thật: ai sở hữu, ảnh ở đâu, bản quyền bao nhiêu', en: 'Inspect a real NFT: who owns it, where the image is, what royalty it asks', zh: '检视真实 NFT：谁拥有、图片在哪、版税多少' },
    summary: {
      vi: 'Đọc trực tiếp hợp đồng của BAYC, Azuki, Nouns, Loot hoặc địa chỉ bạn dán vào, để thấy chủ sở hữu, đường dẫn metadata, tiền bản quyền và những gì hợp đồng không hứa.',
      en: 'Read the live contracts of BAYC, Azuki, Nouns, Loot or any address you paste to see the owner, the metadata link, the royalty and what the contract does not promise.',
      zh: '直接读取 BAYC、Azuki、Nouns、Loot 或你粘贴的合约，查看所有者、元数据链接、版税，以及合约没有承诺的内容。',
    },
  },
  {
    id: 'diploma',
    slug: 'cap-van-bang-merkle',
    minutes: 10,
    title: { vi: 'Cấp văn bằng cho cả khóa bằng một dấu vân tay', en: 'Issue diplomas for a whole class with one fingerprint', zh: '用一个指纹为整届学生颁发证书' },
    summary: {
      vi: 'Gom cả danh sách tốt nghiệp vào một gốc Merkle, xác minh từng bằng, thử sửa điểm, và đóng vai kẻ tò mò dò ra điểm của bạn học khi trường quên thêm muối.',
      en: 'Fold a graduation list into one Merkle root, verify each diploma, try to change a grade, then play the snoop who recovers a classmate’s GPA because the school forgot to add salt.',
      zh: '把毕业名单汇成一个 Merkle 根，逐张验证证书，尝试改成绩，再扮演窥探者：学校忘了加盐时如何猜出同学的绩点。',
    },
  },
  {
    id: 'credential',
    slug: 'chung-chi-xac-minh-did',
    minutes: 10,
    title: { vi: 'Chứng chỉ xác minh được: chứng minh mà không khai hết', en: 'Verifiable credentials: prove it without telling everything', zh: '可验证凭证：证明而不全盘托出' },
    summary: {
      vi: 'Tự ký một chứng chỉ số, chọn chỉ tiết lộ điều nhà tuyển dụng cần, rồi thử giả mạo, thu hồi và so với NFT gắn chặt vào ví (ERC-5192).',
      en: 'Sign a digital credential yourself, reveal only what an employer needs, then try forging and revoking it and compare it with wallet-bound NFTs (ERC-5192).',
      zh: '亲手签发一张数字凭证，只披露雇主需要的内容，再尝试伪造与撤销，并与绑定钱包的 NFT（ERC-5192）比较。',
    },
  },
  {
    id: 'chain',
    slug: 'chon-blockchain',
    minutes: 8,
    title: { vi: 'Chọn blockchain nào cho dự án: phí, tốc độ, bảo mật, hệ sinh thái', en: 'Which blockchain for your project: fees, speed, security, ecosystem', zh: '项目该选哪条区块链：费用、速度、安全、生态' },
    summary: {
      vi: 'Phí đúc một NFT tính từ giá gas đang chạy trên 6 mạng, thêm Solana và Cardano. Kéo trọng số theo dự án của bạn để xem bảng xếp hạng đổi ngôi.',
      en: 'The cost of minting one NFT from live gas prices on 6 networks, plus Solana and Cardano. Set weights for your own project and watch the ranking change.',
      zh: '根据 6 个网络的实时 Gas 价格计算铸造一个 NFT 的费用，并加入 Solana 与 Cardano。按你的项目调整权重，看排名如何变化。',
    },
  },
  {
    id: 'law',
    slug: 'phap-ly-tai-san-so-viet-nam',
    minutes: 8,
    title: { vi: 'Pháp lý tài sản số ở Việt Nam: token của bạn thuộc loại nào', en: 'Digital asset law in Vietnam: which category is your token', zh: '越南数字资产法律：你的代币属于哪一类' },
    summary: {
      vi: 'Phân loại 6 tình huống theo Luật Công nghiệp công nghệ số, xem mốc thí điểm sàn tài sản mã hóa, mức phạt và thuế, kèm chỗ nào các nguồn còn nói khác nhau.',
      en: 'Classify 6 cases under the Law on Digital Technology Industry, follow the crypto-exchange pilot, fines and tax, and see where sources still disagree.',
      zh: '依据《数字技术产业法》为 6 个案例分类，了解加密资产交易所试点、罚款与税收，以及各来源仍有分歧之处。',
    },
  },
];
export const hubModuleBySlug = (slug: string | undefined): HubModuleMeta | undefined => HUB_MODULES.find((m) => m.slug === slug);

export const HUB_TITLE: Tri = {
  vi: 'Web3 Hub: đúc NFT thật trên mạng thử, ví đa chuỗi và 7 bài thực hành | VNEconomics',
  en: 'Web3 Hub: mint real testnet NFTs, multi-chain wallets and 7 hands-on lessons | VNEconomics',
  zh: 'Web3 Hub：在测试网铸造真实 NFT、多链钱包与 7 个动手实验 | VNEconomics',
};
export const HUB_DESC: Tri = {
  vi: 'Đúc hộ chiếu số, chứng nhận tự học hoặc bằng chứng tài liệu thành NFT thật trên Ethereum Sepolia và Cardano Preprod, miễn phí và ai cũng kiểm được. Kèm 7 bài về chuẩn NFT, IPFS, văn bằng số, chứng chỉ xác minh được, chọn blockchain và pháp lý tài sản số Việt Nam.',
  en: 'Mint a digital passport, a self-study certificate or a document proof as a real NFT on Ethereum Sepolia or Cardano Preprod, free and checkable by anyone. Includes 7 lessons on NFT standards, IPFS, digital diplomas, verifiable credentials, choosing a blockchain and Vietnamese digital asset law.',
  zh: '在 Ethereum Sepolia 与 Cardano Preprod 上把数字通行证、自学证书或文件证明铸造成真实 NFT，免费且人人可验证。附 7 个实验：NFT 标准、IPFS、数字证书、可验证凭证、区块链选型与越南数字资产法律。',
};

export const HUB_FAQ: { q: Tri; a: Tri }[] = [
  {
    q: { vi: 'Đúc NFT ở đây có mất tiền không?', en: 'Does minting here cost money?', zh: '在这里铸造 NFT 要花钱吗？' },
    a: {
      vi: 'Không. Trang chỉ dùng mạng thử, phí gas trả bằng token thử xin miễn phí ở vòi nước. NFT đúc ra cũng không có giá trị mua bán. Nếu ví đang ở mạng chính, nút đúc sẽ yêu cầu chuyển mạng trước.',
      en: 'No. The page uses testnets only, and gas is paid with test tokens that faucets give away. The NFTs have no resale value either. If your wallet is on a mainnet, the mint button asks you to switch first.',
      zh: '不用。本页只使用测试网，Gas 用水龙头免费领取的测试代币支付，铸造出的 NFT 也没有买卖价值。如果钱包处于主网，铸造按钮会要求先切换网络。',
    },
  },
  {
    q: { vi: 'NFT chứng nhận này có phải bằng cấp do VNEconomics cấp không?', en: 'Is the certificate NFT a qualification issued by VNEconomics?', zh: '这个证书 NFT 是 VNEconomics 颁发的资质吗？' },
    a: {
      vi: 'Không. Đây là NFT bạn tự đúc và tự đặt tên để thực hành. Blockchain chứng minh ví nào đã đúc, vào lúc nào, nội dung gì. Nó không chứng minh nội dung đó đúng. Bài 4 và bài 5 giải thích vì sao văn bằng thật cần chữ ký của nơi cấp.',
      en: 'No. You mint and name it yourself as practice. The blockchain proves which wallet minted it, when, and with what content. It does not prove the content is true. Lessons 4 and 5 explain why a real diploma needs the issuer’s signature.',
      zh: '不是。这是你自己铸造、自己命名的练习 NFT。区块链能证明哪个钱包、何时、以什么内容铸造，但不能证明内容属实。第 4、5 课解释为什么真正的证书需要颁发方签名。',
    },
  },
  {
    q: { vi: 'Tôi có NFT đúc ở trang Cardano Hub cũ, sao giờ báo chưa có trên blockchain?', en: 'I minted on the old Cardano Hub page. Why does it now say the NFT is not on a blockchain?', zh: '我在旧版 Cardano Hub 铸造过 NFT，为什么现在显示不在区块链上？' },
    a: {
      vi: 'Bản cũ chỉ lưu bản ghi trong trình duyệt ở phần lớn trường hợp, chưa gửi giao dịch lên mạng. Bản mới chỉ báo thành công khi đọc được NFT trên chuỗi. Bạn có thể đúc lại, vẫn miễn phí.',
      en: 'In most cases the old version only saved a record in your browser and never sent a transaction. The new version reports success only after it reads the NFT from the chain. You can mint again, still free.',
      zh: '旧版在大多数情况下只在浏览器中保存记录，并未向网络发送交易。新版只有从链上读到 NFT 后才显示成功。你可以重新铸造，依然免费。',
    },
  },
  {
    q: { vi: 'Đúc loại bằng chứng tài liệu thì tệp của tôi có bị gửi đi không?', en: 'If I mint a document proof, is my file uploaded?', zh: '铸造文件证明时，我的文件会被上传吗？' },
    a: {
      vi: 'Không. Trình duyệt tính mã SHA-256 của tệp ngay trên máy bạn và chỉ ghi mã đó lên chuỗi. Sau này ai có đúng tệp gốc thì tính lại được cùng mã, còn từ mã không suy ngược ra nội dung. Tên bạn đặt cho NFT thì công khai, nên đừng ghi thông tin riêng tư.',
      en: 'No. Your browser computes the file’s SHA-256 locally and only that code goes on-chain. Anyone holding the original file can recompute the same code, but nobody can work back from the code to the content. The title you type is public, so keep private details out of it.',
      zh: '不会。浏览器在你的设备上计算文件的 SHA-256，只把该代码写入链上。日后持有原文件的人能算出同样的代码，但无法由代码反推内容。你填写的标题是公开的，请勿写入隐私信息。',
    },
  },
  {
    q: { vi: 'Không có ví thì dùng trang này được không?', en: 'Can I use this page without a wallet?', zh: '没有钱包能使用本页吗？' },
    a: {
      vi: 'Được. Cả 7 bài chạy trên trình duyệt và không cần ví. Ví chỉ cần khi bạn muốn đúc NFT. Bài Ví, khóa và địa chỉ ở trang Testnet Swap hướng dẫn từ đầu.',
      en: 'Yes. All 7 lessons run in the browser with no wallet. You only need one to mint. The wallets, keys and addresses lesson on the Testnet Swap page starts from zero.',
      zh: '可以。7 课都在浏览器中运行，无需钱包，只有铸造 NFT 时才需要。测试网兑换页的「钱包、密钥与地址」一课从零讲起。',
    },
  },
];

const q = (qq: Tri, options: Tri[], correct: number, why: Tri): TriQuizItem => ({ q: qq, options, correct, why }) as TriQuizItem;

export const HUB_QUIZZES: Record<HubModuleId, TriQuizItem[]> = {
  standards: [
    q({ vi: 'Trường muốn phát 500 vé sự kiện giống hệt nhau trên Ethereum. Chuẩn nào hợp nhất?', en: 'A school wants 500 identical event tickets on Ethereum. Which standard fits best?', zh: '学校要在 Ethereum 上发 500 张完全相同的活动门票，哪个标准最合适？' },
      [{ vi: 'ERC-721, mỗi vé một token', en: 'ERC-721, one token per ticket', zh: 'ERC-721，每张票一个代币' }, { vi: 'ERC-1155, một mã có 500 bản', en: 'ERC-1155, one ID with 500 copies', zh: 'ERC-1155，一个 ID 发 500 份' }, { vi: 'CIP-25', en: 'CIP-25', zh: 'CIP-25' }], 1,
      { vi: 'ERC-1155 cho một mã token có nhiều bản, nên đỡ phải ghi 500 lần cùng một metadata. CIP-25 là chuẩn của Cardano.', en: 'ERC-1155 lets one token ID have many copies, so the same metadata is not written 500 times. CIP-25 is a Cardano standard.', zh: 'ERC-1155 允许一个代币 ID 有多份，不必把同样的元数据写 500 次。CIP-25 是 Cardano 的标准。' }),
    q({ vi: 'CIP-68 khác CIP-25 ở điểm nào?', en: 'How does CIP-68 differ from CIP-25?', zh: 'CIP-68 与 CIP-25 有何不同？' },
      [{ vi: 'Metadata nằm trong datum nên hợp đồng đọc được và có thể cập nhật', en: 'Metadata sits in a datum, so contracts can read it and it can be updated', zh: '元数据存于 datum，合约可读取且可更新' }, { vi: 'Không cần phí', en: 'It has no fees', zh: '不需要费用' }, { vi: 'Chỉ dùng cho token ERC-20', en: 'It only works for ERC-20 tokens', zh: '仅用于 ERC-20 代币' }], 0,
      { vi: 'CIP-25 ghi metadata vào giao dịch đúc. CIP-68 tách ra một token tham chiếu (100) giữ datum, còn người dùng giữ token (222).', en: 'CIP-25 writes metadata into the mint transaction. CIP-68 keeps it in the datum of a reference token (100) while the user holds the (222) token.', zh: 'CIP-25 把元数据写入铸造交易；CIP-68 用参考代币（100）的 datum 保存，用户持有（222）代币。' }),
  ],
  storage: [
    q({ vi: 'Vì sao liên kết ipfs:// không bị sửa ảnh âm thầm được?', en: 'Why can’t an ipfs:// image be swapped silently?', zh: '为什么 ipfs:// 图片无法被悄悄替换？' },
      [{ vi: 'Vì IPFS cấm sửa tệp', en: 'Because IPFS forbids editing', zh: '因为 IPFS 禁止修改' }, { vi: 'Vì địa chỉ được tính từ chính nội dung', en: 'Because the address is computed from the content itself', zh: '因为地址由内容本身计算得出' }, { vi: 'Vì tệp nằm trong khối Ethereum', en: 'Because the file sits in an Ethereum block', zh: '因为文件存在 Ethereum 区块中' }], 1,
      { vi: 'Đổi một byte thì CID đổi, nên liên kết cũ không thể trỏ tới ảnh mới.', en: 'Change one byte and the CID changes, so the old link can never point to the new image.', zh: '改动一个字节，CID 就变了，旧链接不可能指向新图片。' }),
    q({ vi: 'Dùng IPFS thì ảnh chắc chắn còn mãi?', en: 'Does using IPFS guarantee the image lasts forever?', zh: '用了 IPFS，图片就一定永久存在吗？' },
      [{ vi: 'Đúng, IPFS lưu vĩnh viễn', en: 'Yes, IPFS stores forever', zh: '是，IPFS 永久存储' }, { vi: 'Không, phải có ít nhất một nút còn giữ (ghim) tệp', en: 'No, at least one node must keep the file pinned', zh: '不，必须至少有一个节点继续固定该文件' }], 1,
      { vi: 'CID chỉ bảo đảm tệp đúng, không bảo đảm có người còn giữ tệp.', en: 'A CID guarantees the file is the right one, not that somebody still has it.', zh: 'CID 只保证文件正确，不保证还有人保存它。' }),
  ],
  inspect: [
    q({ vi: 'Hợp đồng trả tokenURI là https://congty.com/1.json. Rủi ro chính là gì?', en: 'A contract returns tokenURI https://company.com/1.json. What is the main risk?', zh: '合约返回 tokenURI 为 https://company.com/1.json，主要风险是什么？' },
      [{ vi: 'Chủ máy chủ đổi hoặc xóa ảnh lúc nào cũng được', en: 'The server owner can change or delete the image at any time', zh: '服务器所有者可随时更改或删除图片' }, { vi: 'Token tự chuyển đi', en: 'The token moves by itself', zh: '代币会自行转走' }], 0,
      { vi: 'Blockchain chỉ giữ đường dẫn. Nội dung phía sau thuộc quyền của chủ tên miền.', en: 'The blockchain only keeps the link. What sits behind it belongs to whoever owns the domain.', zh: '区块链只保存链接，背后的内容由域名所有者掌控。' }),
    q({ vi: 'royaltyInfo trả về 5%. Người bán lại có luôn bị trừ 5% không?', en: 'royaltyInfo returns 5%. Is 5% always deducted on resale?', zh: 'royaltyInfo 返回 5%，转售时一定会扣 5% 吗？' },
      [{ vi: 'Có, hợp đồng tự thu', en: 'Yes, the contract collects it', zh: '会，合约自动收取' }, { vi: 'Không, ERC-2981 chỉ thông báo, sàn tự quyết có trả hay không', en: 'No, ERC-2981 only reports it and each marketplace decides whether to pay', zh: '不会，ERC-2981 只是告知，是否支付由市场决定' }], 1,
      { vi: 'Đặc tả ERC-2981 nói rõ nếu sàn không hỗ trợ thì không có khoản nào được trả.', en: 'The ERC-2981 text says that if a marketplace does not implement it, no funds are paid.', zh: 'ERC-2981 规范明确：若市场不支持，则不会支付任何款项。' }),
  ],
  diploma: [
    q({ vi: 'Trường chỉ ghi gốc Merkle lên chuỗi. Sửa điểm của một sinh viên thì sao?', en: 'A school puts only the Merkle root on-chain. What happens if one grade is changed?', zh: '学校只把 Merkle 根上链。若改动一名学生的成绩会怎样？' },
      [{ vi: 'Không ai biết', en: 'Nobody notices', zh: '无人察觉' }, { vi: 'Bằng đó tính ra gốc khác nên xác minh thất bại', en: 'That diploma leads to a different root, so verification fails', zh: '该证书算出不同的根，验证失败' }], 1,
      { vi: 'Lá đổi kéo theo mọi nút phía trên đổi, không còn khớp gốc đã công bố.', en: 'A changed leaf changes every node above it, so it no longer matches the published root.', zh: '叶子改变会使上方所有节点改变，与已公布的根不再匹配。' }),
    q({ vi: 'Vì sao mỗi văn bằng cần một chuỗi muối ngẫu nhiên?', en: 'Why does each diploma need a random salt?', zh: '为什么每张证书需要随机盐值？' },
      [{ vi: 'Để băm nhanh hơn', en: 'To hash faster', zh: '为了更快哈希' }, { vi: 'Để không ai đoán thử điểm rồi so mã băm', en: 'So nobody can guess grades and compare hashes', zh: '防止有人猜测成绩并比对哈希' }], 1,
      { vi: 'Điểm chỉ có vài trăm giá trị khả dĩ. Không có muối thì dò hết trong chớp mắt.', en: 'A GPA has only a few hundred possible values. Without salt they can all be tried instantly.', zh: '绩点只有几百种可能取值，不加盐可瞬间全部试完。' }),
  ],
  credential: [
    q({ vi: 'Chữ ký hợp lệ nhưng khóa ký không thuộc danh sách nơi cấp được tin. Kết luận?', en: 'The signature is valid but the signing key is not on the trusted issuer list. Verdict?', zh: '签名有效，但签名密钥不在可信颁发方名单中，结论是？' },
      [{ vi: 'Chấp nhận, vì chữ ký đúng', en: 'Accept, the signature is right', zh: '接受，签名正确' }, { vi: 'Từ chối, vì ai cũng tự tạo khóa và ký được', en: 'Reject, because anyone can make a key and sign', zh: '拒绝，因为任何人都能生成密钥并签名' }], 1,
      { vi: 'Chữ ký chỉ nói khóa nào đã ký. Phải biết khóa đó là của trường nào.', en: 'A signature only says which key signed. You still need to know whose key it is.', zh: '签名只说明是哪把密钥签的，仍需知道密钥属于谁。' }),
    q({ vi: 'Vì sao không nên đúc bảng điểm thành NFT công khai?', en: 'Why not mint transcripts as public NFTs?', zh: '为什么不应把成绩单铸造成公开 NFT？' },
      [{ vi: 'Vì dữ liệu cá nhân lên chuỗi thì không xóa được', en: 'Personal data on-chain cannot be erased', zh: '个人数据上链后无法删除' }, { vi: 'Vì NFT không chứa được chữ', en: 'NFTs cannot hold text', zh: 'NFT 无法存放文字' }], 0,
      { vi: 'Chỉ nên đưa mã băm có muối hoặc trạng thái thu hồi lên chuỗi, còn nội dung do người học giữ.', en: 'Put only salted hashes or revocation status on-chain and let the learner hold the content.', zh: '链上只应存放加盐哈希或撤销状态，内容由学习者自己保管。' }),
  ],
  chain: [
    q({ vi: 'Chuỗi rẻ nhất có luôn là lựa chọn đúng?', en: 'Is the cheapest chain always right?', zh: '最便宜的链一定是正确选择吗？' },
      [{ vi: 'Đúng', en: 'Yes', zh: '是' }, { vi: 'Không, còn tùy giá trị cần bảo vệ và người dùng đang ở đâu', en: 'No, it depends on the value at stake and where your users are', zh: '不，取决于需要保护的价值以及用户在哪里' }], 1,
      { vi: 'Vé sự kiện cần rẻ và nhanh. Tài sản hàng triệu đô cần bảo mật cao hơn cả.', en: 'Event tickets need cheap and fast. Assets worth millions need security first.', zh: '活动门票需要便宜快捷；价值数百万的资产首先需要安全。' }),
    q({ vi: 'Tính cuối cùng (finality) nghĩa là gì?', en: 'What does finality mean?', zh: '最终性是什么意思？' },
      [{ vi: 'Thời điểm giao dịch coi như không đảo ngược được nữa', en: 'The point after which a transaction is considered irreversible', zh: '交易被视为不可逆转的时间点' }, { vi: 'Thời gian tạo một khối', en: 'The time to make one block', zh: '生成一个区块的时间' }], 0,
      { vi: 'Khối ra nhanh chưa chắc đã chốt nhanh. Ethereum có khối mỗi 12 giây nhưng chốt sau khoảng 13 phút.', en: 'Fast blocks do not mean fast finality. Ethereum makes a block every 12 seconds but finalises after about 13 minutes.', zh: '出块快不等于最终确认快。Ethereum 每 12 秒出块，但约 13 分钟后才最终确定。' }),
  ],
  law: [
    q({ vi: 'Theo Luật 71/2025/QH15, cổ phiếu được token hóa có phải tài sản mã hóa không?', en: 'Under Law 71/2025/QH15, is a tokenised share a crypto asset?', zh: '根据第 71/2025/QH15 号法律，代币化股票属于加密资产吗？' },
      [{ vi: 'Có, vì dùng blockchain', en: 'Yes, because it uses a blockchain', zh: '是，因为使用区块链' }, { vi: 'Không, chứng khoán bị loại trừ và theo luật chứng khoán', en: 'No, securities are excluded and follow securities law', zh: '不是，证券被排除，适用证券法' }], 1,
      { vi: 'Luật xét bản chất tài sản. Chứng khoán, dạng số của tiền pháp định và tài sản tài chính khác nằm ngoài định nghĩa.', en: 'The law looks at what the asset is. Securities, digital fiat and other financial assets sit outside the definition.', zh: '法律看资产本质。证券、法定货币的数字形式及其他金融资产不在定义之内。' }),
    q({ vi: 'Tới 17/12/2026, Việt Nam đã cấp phép sàn tài sản mã hóa nào chưa?', en: 'By 17 December 2026, had Vietnam licensed any crypto exchange?', zh: '截至 2026 年 12 月 17 日，越南是否已批准任何加密资产交易所？' },
      [{ vi: 'Chưa có thông báo cấp phép nào', en: 'No licence had been announced', zh: '尚无任何许可公告' }, { vi: 'Đã cấp 5 sàn', en: 'Five were licensed', zh: '已批准 5 家' }], 0,
      { vi: 'Năm doanh nghiệp được chấp thuận về nguyên tắc nhưng chưa có giấy phép. Ai mời gọi "sàn đã được cấp phép" thì cần kiểm tra lại.', en: 'Five firms had approval in principle, not a licence. Double-check anyone advertising a "licensed exchange".', zh: '五家企业获原则性同意，但尚未获得许可证。对宣称「持牌交易所」者务必核实。' }),
  ],
};

/* ─────────────── Bài 3: hợp đồng gợi ý ─────────────── */

export const NFT_PRESETS: { name: string; chain: 'ethereum' | 'sepolia'; contract: string; id: string }[] = [
  { name: 'Bored Ape Yacht Club', chain: 'ethereum', contract: '0xBC4CA0EdA7647A8aB7C2061c2E118A18a936f13D', id: '1' },
  { name: 'Azuki', chain: 'ethereum', contract: '0xED5AF388653567Af2F388E6224dC7C4b3241C544', id: '1' },
  { name: 'Nouns', chain: 'ethereum', contract: '0x9C8fF314C9Bc7F6e59A9d9225Fb22946427eDC03', id: '1' },
  { name: 'Loot', chain: 'ethereum', contract: '0xFF9C1b15B16263C61d017ee9F65C50e4AE0113D7', id: '1' },
];

/* ─────────────── Bài 6: dữ kiện chuỗi ─────────────── */

export type HubChainId = 'ethereum' | 'base' | 'arbitrum' | 'polygon' | 'bnb' | 'avalanche' | 'solana' | 'cardano';
export interface HubChain {
  id: HubChainId;
  name: string;
  color: string;
  /** Tên trong dữ liệu DefiLlama. */
  llama: string;
  /** Nhịp khối tham khảo khi chưa đo được. */
  blockSec: number;
  finalitySec: number;
  /** Điểm bảo mật và phi tập trung do trang tự đánh giá, 0..100. */
  security: number;
  note: Tri;
}
export const HUB_CHAINS: HubChain[] = [
  { id: 'ethereum', name: 'Ethereum', color: '#627EEA', llama: 'Ethereum', blockSec: 12, finalitySec: 780, security: 95, note: { vi: 'Nhiều validator và vốn đặt cọc nhất, chốt sau khoảng 13 phút.', en: 'Most validators and stake, final after about 13 minutes.', zh: '验证者与质押最多，约 13 分钟最终确定。' } },
  { id: 'base', name: 'Base', color: '#0052FF', llama: 'Base', blockSec: 2, finalitySec: 780, security: 70, note: { vi: 'Lớp 2 của Ethereum do Coinbase vận hành bộ sắp xếp. Chốt cuối theo Ethereum.', en: 'Ethereum layer 2 with a Coinbase-run sequencer. Final when Ethereum is.', zh: 'Ethereum 二层，由 Coinbase 运行排序器，最终性依赖 Ethereum。' } },
  { id: 'arbitrum', name: 'Arbitrum One', color: '#12AAFF', llama: 'Arbitrum', blockSec: 0.25, finalitySec: 780, security: 74, note: { vi: 'Lớp 2 của Ethereum, khối rất nhanh, chốt cuối theo Ethereum.', en: 'Ethereum layer 2 with very fast blocks, final when Ethereum is.', zh: 'Ethereum 二层，出块极快，最终性依赖 Ethereum。' } },
  { id: 'polygon', name: 'Polygon PoS', color: '#8247E5', llama: 'Polygon', blockSec: 2, finalitySec: 5, security: 62, note: { vi: 'Phí thấp, bộ validator riêng khoảng 100 nút.', en: 'Low fees with its own set of about 100 validators.', zh: '费用低，自有约 100 个验证者。' } },
  { id: 'bnb', name: 'BNB Smart Chain', color: '#B7860B', llama: 'BSC', blockSec: 0.45, finalitySec: 2, security: 52, note: { vi: 'Nhanh và rẻ, số validator ít nên tập trung hơn.', en: 'Fast and cheap, with few validators and so more centralised.', zh: '快速便宜，验证者较少，更为集中。' } },
  { id: 'avalanche', name: 'Avalanche C-Chain', color: '#E84142', llama: 'Avalanche', blockSec: 1.5, finalitySec: 2, security: 68, note: { vi: 'Chốt trong một đến hai giây, hợp với chuỗi riêng cho doanh nghiệp.', en: 'Final in one to two seconds, popular for company-specific chains.', zh: '一至两秒最终确定，适合企业专用链。' } },
  { id: 'solana', name: 'Solana', color: '#9945FF', llama: 'Solana', blockSec: 0.4, finalitySec: 0.4, security: 66, note: { vi: 'Nâng cấp Alpenglow lên mạng chính tháng 10/2026, mục tiêu chốt khoảng 150 mili giây thay cho 12,8 giây.', en: 'The Alpenglow upgrade reached mainnet in October 2026, targeting about 150 ms finality instead of 12.8 s.', zh: 'Alpenglow 升级于 2026 年 10 月上线主网，目标最终性约 150 毫秒（此前 12.8 秒）。' } },
  { id: 'cardano', name: 'Cardano', color: '#0033AD', llama: 'Cardano', blockSec: 20, finalitySec: 600, security: 80, note: { vi: 'Token là tài sản gốc của sổ cái, không cần hợp đồng. Chốt theo xác suất, thực tế chờ khoảng 10 phút.', en: 'Tokens are native to the ledger with no contract needed. Finality is probabilistic; about 10 minutes in practice.', zh: '代币是账本原生资产，无需合约。最终性为概率性，实践中约等 10 分钟。' } },
];
/** Gas ước lượng để đúc một NFT ERC-721 thông thường. */
export const MINT_GAS = 150_000;
/** Lamport gửi giữ chỗ cho một tài sản Metaplex Core cộng phí, và phí + phần ADA kèm theo của một NFT Cardano. */
export const SOL_MINT = 0.0045;
export const ADA_MINT_FEE = 0.2;

export const CHAIN_PROFILES: { id: string; label: Tri; w: { cost: number; speed: number; security: number; ecosystem: number } }[] = [
  { id: 'ticket', label: { vi: 'Vé sự kiện', en: 'Event tickets', zh: '活动门票' }, w: { cost: 9, speed: 8, security: 3, ecosystem: 4 } },
  { id: 'diploma', label: { vi: 'Văn bằng', en: 'Diplomas', zh: '证书' }, w: { cost: 5, speed: 2, security: 10, ecosystem: 3 } },
  { id: 'art', label: { vi: 'Tranh số giá trị cao', en: 'High-value digital art', zh: '高价值数字艺术' }, w: { cost: 1, speed: 2, security: 10, ecosystem: 9 } },
  { id: 'game', label: { vi: 'Vật phẩm game', en: 'Game items', zh: '游戏道具' }, w: { cost: 10, speed: 10, security: 3, ecosystem: 5 } },
];

/* ─────────────── Bài 7: pháp lý ─────────────── */

export interface LegalCase {
  title: Tri;
  facts: LegalFacts;
  answer: LegalClass;
  why: Tri;
}
export const LEGAL_CASES: LegalCase[] = [
  { title: { vi: 'Bitcoin trong ví của bạn', en: 'Bitcoin in your wallet', zh: '你钱包里的比特币' }, facts: { digital: true, financial: false, crypto: true, exchange: true }, answer: 'crypto', why: { vi: 'Dùng công nghệ mã hóa để xác thực khi tạo lập, lưu trữ và chuyển giao.', en: 'It uses cryptography to authenticate creation, storage and transfer.', zh: '在创建、存储与转移中使用加密技术验证。' } },
  { title: { vi: 'Cổ phiếu niêm yết được phát hành dạng token', en: 'A listed share issued as a token', zh: '以代币形式发行的上市股票' }, facts: { digital: true, financial: true, crypto: true, exchange: true }, answer: 'excluded', why: { vi: 'Vẫn là chứng khoán, nên theo luật chứng khoán chứ không theo nhóm tài sản mã hóa.', en: 'It is still a security, so securities law applies rather than the crypto category.', zh: '本质仍是证券，适用证券法，不属于加密资产类别。' } },
  { title: { vi: 'Tiền đồng dạng số nếu Ngân hàng Nhà nước phát hành', en: 'A digital dong, if the State Bank issued one', zh: '若国家银行发行的数字越南盾' }, facts: { digital: true, financial: true, crypto: true, exchange: true }, answer: 'excluded', why: { vi: 'Dạng số của tiền pháp định bị loại khỏi cả tài sản ảo và tài sản mã hóa.', en: 'Digital forms of legal tender are excluded from both virtual and crypto assets.', zh: '法定货币的数字形式被排除在虚拟资产与加密资产之外。' } },
  { title: { vi: 'Điểm thưởng trên máy chủ của một sàn thương mại, đổi được với người khác', en: 'Tradable reward points kept on a retailer’s server', zh: '存于电商服务器、可与他人交换的积分' }, facts: { digital: true, financial: false, crypto: false, exchange: true }, answer: 'virtual', why: { vi: 'Dùng để trao đổi nhưng không dựa vào công nghệ mã hóa để xác thực.', en: 'It is used for exchange but does not rely on cryptography for authentication.', zh: '用于交换，但不依赖加密技术验证。' } },
  { title: { vi: 'Tranh số đúc thành NFT để bán', en: 'Digital art minted as an NFT for sale', zh: '铸造成 NFT 出售的数字艺术' }, facts: { digital: true, financial: false, crypto: true, exchange: true }, answer: 'crypto', why: { vi: 'Luật không gọi tên NFT, nhưng NFT dùng công nghệ mã hóa nên khớp mô tả tài sản mã hóa. Quyền tác giả với bức tranh là chuyện khác, theo luật sở hữu trí tuệ.', en: 'The law does not name NFTs, but they use cryptography and so match the crypto asset description. Copyright in the picture is separate and follows IP law.', zh: '法律未点名 NFT，但 NFT 使用加密技术，符合加密资产的描述。画作版权另依知识产权法。' } },
  { title: { vi: 'Bộ ảnh số bạn chụp, lưu trên ổ đĩa đám mây', en: 'Digital photos you took, stored in the cloud', zh: '你拍摄并存于云端的数码照片' }, facts: { digital: true, financial: false, crypto: false, exchange: false }, answer: 'other', why: { vi: 'Có thể là tài sản số khác nếu là quyền tài sản theo Bộ luật Dân sự.', en: 'It may be another digital asset if it is property under the Civil Code.', zh: '若属民法典下的财产，可归为其他数字资产。' } },
];

export interface LegalStep {
  date: string;
  text: Tri;
}
export const LEGAL_TIMELINE: LegalStep[] = [
  { date: '09/09/2025', text: { vi: 'Nghị quyết 05/2025/NQ-CP: thí điểm thị trường tài sản mã hóa trong 5 năm, vốn điều lệ tối thiểu 10.000 tỷ đồng, giao dịch bằng đồng Việt Nam.', en: 'Resolution 05/2025/NQ-CP: a 5-year crypto asset market pilot, minimum charter capital of VND 10,000 billion, trading in dong only.', zh: '第 05/2025/NQ-CP 号决议：加密资产市场试点 5 年，最低注册资本 10 万亿越南盾，仅以越南盾交易。' } },
  { date: '01/01/2026', text: { vi: 'Luật Công nghiệp công nghệ số 71/2025/QH15 có hiệu lực, lần đầu định nghĩa tài sản số, tài sản ảo và tài sản mã hóa.', en: 'Law 71/2025/QH15 on Digital Technology Industry takes effect, defining digital, virtual and crypto assets for the first time.', zh: '第 71/2025/QH15 号《数字技术产业法》生效，首次定义数字资产、虚拟资产与加密资产。' } },
  { date: '01/09/2026', text: { vi: 'Nghị định 284/2026/NĐ-CP có hiệu lực: phạt tối đa 200 triệu đồng với tổ chức và 100 triệu đồng với cá nhân.', en: 'Decree 284/2026/ND-CP takes effect: fines up to VND 200 million for organisations and VND 100 million for individuals.', zh: '第 284/2026/ND-CP 号法令生效：组织最高罚 2 亿越南盾，个人最高罚 1 亿越南盾。' } },
  { date: '17/12/2026', text: { vi: 'Chưa có sàn nào được thông báo cấp phép. Năm doanh nghiệp được chấp thuận về nguyên tắc.', en: 'No exchange licence has been announced. Five firms have approval in principle.', zh: '尚无交易所获许可的公告。五家企业获原则性同意。' } },
];
export const LEGAL_UNSURE: Tri[] = [
  { vi: 'Phạt cá nhân giao dịch ngoài sàn được cấp phép: báo Diễn đàn Doanh nghiệp nêu 30 đến 50 triệu đồng. Bài phân tích của VnEn cho rằng đó là mức cho tổ chức, cá nhân chịu một nửa.', en: 'Fines for individuals trading outside licensed venues: Dien dan Doanh nghiep reports VND 30 to 50 million. An analysis by VnEn says that is the rate for organisations and individuals pay half.', zh: '个人在持牌平台之外交易的罚款：《企业论坛报》称 3000 万至 5000 万越南盾；VnEn 的分析认为这是对组织的标准，个人减半。' },
  { vi: 'Thời điểm bắt đầu phạt: quy định chuyển tiếp là 6 tháng sau khi sàn đầu tiên được cấp phép. Vì chưa có sàn nào, mốc này chưa bắt đầu tính.', en: 'When fines start: the transition rule is 6 months after the first licensed exchange. With no licence yet, that clock has not started.', zh: '何时开始处罚：过渡规定为首家持牌交易所获批 6 个月后。由于尚无牌照，该期限尚未起算。' },
  { vi: 'Thuế: các nguồn nêu 0,1% trên giá trị mỗi lần chuyển nhượng, do sàn được cấp phép khấu trừ (Thông tư 32 và 41/2026). Cần đọc văn bản gốc trước khi áp dụng.', en: 'Tax: sources cite 0.1% of each transfer’s value, withheld by the licensed exchange (Circulars 32 and 41/2026). Read the original texts before relying on this.', zh: '税收：资料称按每次转让金额的 0.1% 征收，由持牌交易所代扣（第 32 与 41/2026 号通知）。适用前请查阅原文。' },
];
export const LEGAL_SOURCES: { label: string; url: string }[] = [
  { label: 'Luật 71/2025/QH15', url: 'https://thuvienphapluat.vn/van-ban/Cong-nghe-thong-tin/Luat-Cong-nghiep-cong-nghe-so-2025-so-71-2025-QH15-621341.aspx' },
  { label: 'LuatVietnam', url: 'https://luatvietnam.vn/tin-van-ban-moi/quy-dinh-chinh-thuc-ve-tai-san-so-tai-san-ma-hoa-tu-01-01-2026-186-103070-article.html' },
  { label: 'VnEn', url: 'https://vnen.vn/bai-viet/tai-san-ma-hoa-nghi-dinh-284-2026-muc-phat' },
  { label: 'Diễn đàn Doanh nghiệp', url: 'https://diendandoanhnghiep.vn/giao-dich-tai-san-ma-hoa-buoc-vao-khuon-kho-moi-10184227.html' },
  { label: 'FireAnt', url: 'https://fireant.vn/bai-viet/cuoc-dua-san-tai-san-ma-hoa-10000-ty-dong-buoc-sang-giai-doan-moi/43199627' },
  { label: 'SGGP', url: 'https://www.sggp.org.vn/tao-gia-tri-tu-san-giao-dich-tien-ma-hoa-post881299.html' },
];
