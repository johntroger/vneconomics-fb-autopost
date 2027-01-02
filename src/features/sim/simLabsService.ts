import { getLanguage } from '../../core/i18n/i18nService.ts';
import {
  claimPracticePoints,
  getPointsState,
  hasRegisteredAccount,
  spendVnePoints,
} from '../game/vneGameService.ts';
import { tx } from '../../core/i18n/i18nService.ts';

export const VNE_EVM_TREASURY_ADDRESS = '0x1A81221CF769d8C3398b168Dc974D945ef9F0C26';
export const VNE_CARDANO_TESTNET_TREASURY =
  'addr_test1qqseqvzja43nym3lgx5axlan8vx6s4eefrz49d4j5058up88qycgf9g0klaaf4v02hg2neq4njqp8u670hg27nel52eql9d023';

const KEY_DEFI_STAKES = 'vne_sim_defi_stakes_v1';
const KEY_DAO_PROPOSALS = 'vne_sim_dao_proposals_v1';

export interface SimMenuEntry {
  slug: string;
  to: string;
  titleVi: string;
  titleEn: string;
  titleZh: string;
  descVi: string;
  descEn: string;
  descZh: string;
  accentColor: string;
}

export const SIM_MENU_ITEMS: SimMenuEntry[] = [
  {
    slug: 'overview',
    to: '/learn-and-earn/',
    titleVi: 'Trung tâm VNE Mô phỏng (Tổng quan)',
    titleEn: 'VNE Economy Sim Hub (Overview)',
    titleZh: 'VNE 经济模拟中心（概览）',
    descVi: 'Lộ trình học, nhiệm vụ ngày, danh mục giả lập & VNE Points',
    descEn: 'Learning paths, daily quests, paper portfolio & VNE Points',
    descZh: '学习路线、每日任务、模拟组合与 VNE 积分',
    accentColor: '#146EBE',
  },
  {
    slug: 'du-bao',
    to: '/du-bao/',
    titleVi: 'Thị trường Dự báo (Testnet)',
    titleEn: 'Prediction Market (Testnet)',
    titleZh: '预测市场 (Testnet)',
    descVi: 'Dự báo xác suất sự kiện kinh tế, vĩ mô & công nghệ bằng Testnet',
    descEn: 'Forecast economic, macro & tech probabilities on Testnet',
    descZh: '在测试网上预测经济、宏观与科技事件概率',
    accentColor: '#7C3AED',
  },
  {
    slug: 'testnet-swap',
    to: '/mo-phong/testnet-swap/',
    titleVi: 'Đổi Token Testnet → VNE Points',
    titleEn: 'Swap Testnet Tokens → VNE Points',
    titleZh: '测试网代币兑换 → VNE 积分',
    descVi: '6 mạng thử, xác minh thật trên blockchain, 6 bài về ví, gas, chống lừa ký',
    descEn: '6 testnets, real on-chain checks, 6 lessons on wallets, gas and signing scams',
    descZh: '6 个测试网、真实链上验证，6 课讲钱包、Gas 与签名骗局',
    accentColor: '#0EA5E9',
  },
  {
    slug: 'san-crypto',
    to: '/mo-phong/san-crypto/',
    titleVi: 'Sàn Giao dịch Crypto (*/VNE)',
    titleEn: 'Crypto Exchange (*/VNE)',
    titleZh: '加密货币模拟交易所 (*/VNE)',
    descVi: '14 cặp, sổ lệnh Binance thật, TP/SL, đòn bẩy • 1 VNE = 1.000 VNĐ',
    descEn: '14 pairs, real Binance order book, TP/SL, leverage • 1 VNE = 1,000 VND',
    descZh: '14 个交易对、Binance 真实订单簿、止盈止损、杠杆 • 1 VNE = 1,000 VND',
    accentColor: '#F59E0B',
  },
  {
    slug: 'san-chung-khoan',
    to: '/mo-phong/san-chung-khoan/',
    titleVi: 'Sàn Chứng khoán Mô phỏng (*/VNE)',
    titleEn: 'Stock Exchange Simulator (*/VNE)',
    titleZh: '股票模拟交易所 (*/VNE)',
    descVi: 'Giá & sổ lệnh HOSE, HNX thật, LO/MP/ATO/ATC, T+2 • 1 VNE = 1.000 VNĐ',
    descEn: 'Real HOSE & HNX prices and order book, LO/MP/ATO/ATC, T+2 • 1 VNE = 1,000 VND',
    descZh: 'HOSE、HNX 真实行情与盘口，LO/MP/ATO/ATC，T+2 • 1 VNE = 1,000 VND',
    accentColor: '#059669',
  },
  {
    slug: 'san-hang-hoa',
    to: '/mo-phong/san-hang-hoa/',
    titleVi: 'Sàn Giao dịch Hàng hóa (*/VNE)',
    titleEn: 'Commodities Exchange (*/VNE)',
    titleZh: '大宗商品交易所 (*/VNE)',
    descVi: 'Vàng, Bạc, Dầu Brent/WTI, Cà phê & Lúa mì • Market Maker 1x–5x',
    descEn: 'Gold, Silver, Brent/WTI Oil, Coffee & Wheat • Market Maker 1x–5x',
    descZh: '黄金、白银、布伦特原油、咖啡与小麦 • 1x–5x 做市商杠杆',
    accentColor: '#D97706',
  },
  {
    slug: 'san-ngoai-hoi',
    to: '/mo-phong/san-ngoai-hoi/',
    titleVi: 'Sàn Giao dịch Ngoại hối (*/VNE)',
    titleEn: 'Forex Exchange (*/VNE)',
    titleZh: '外汇模拟交易所 (*/VNE)',
    descVi: 'USD/VNE, EUR/VNE, GBP/VNE, JPY/VNE • Spread FX 0.05% & Market Maker',
    descEn: 'USD/VNE, EUR/VNE, GBP/VNE, JPY/VNE • 0.05% FX fee & Market Maker',
    descZh: 'USD/VNE、EUR/VNE、GBP/VNE、JPY/VNE • 0.05% 点差与做市商',
    accentColor: '#0D9488',
  },
  {
    slug: 'san-tin-chi-carbon',
    to: '/mo-phong/san-tin-chi-carbon/',
    titleVi: 'Sàn Tín chỉ Carbon (Yêu Trồng Cây)',
    titleEn: 'Carbon Credit Exchange (Tree Project)',
    titleZh: '碳信用交易所 (YeuTrongCay 植树)',
    descVi: 'VNE-TREE/VNE, Verra VCS, EU-ETS • Khử Carbon trồng cây',
    descEn: 'VNE-TREE/VNE, Verra VCS, EU-ETS • Retire tCO2e for trees',
    descZh: '交易 VNE-TREE/VNE、Verra VCS、EU-ETS • 注销碳信用助力植树',
    accentColor: '#16A34A',
  },
  {
    slug: 'tai-chinh-ca-nhan',
    to: '/mo-phong/tai-chinh-ca-nhan/',
    titleVi: 'Phòng Thí nghiệm Tài chính cá nhân',
    titleEn: 'Personal Finance Lab',
    titleZh: '个人理财实验室',
    descVi: '8 bài: lương thực nhận, quỹ khẩn cấp, lạm phát, trả góp & thẻ, vay mua nhà, thuê hay mua, hưu trí, trò chơi 30 năm',
    descEn: '8 lessons: take-home pay, emergency fund, inflation, installments & cards, home loans, rent or buy, retirement, 30-year game',
    descZh: '8 课：到手工资、应急基金、通胀、分期与信用卡、房贷、租房还是买房、退休、30 年人生游戏',
    accentColor: '#0E7490',
  },
  {
    slug: 'tinh-huong-dau-tu',
    to: '/mo-phong/tinh-huong-dau-tu/',
    titleVi: 'La bàn Tình huống Đầu tư Cá nhân',
    titleEn: 'Personal Investment Scenario Compass',
    titleZh: '个人投资情景罗盘',
    descVi: '12+2 kênh đầu tư VN: chọn lãi suất, vàng, lạm phát, tỷ giá tăng/giảm (đơn lẻ & tổ hợp), cá nhân hóa theo nợ vay & quỹ khẩn cấp',
    descEn: '12+2 Vietnam channels: test rising/falling rates, gold, inflation & FX (single or combined), personalized by debt & emergency fund',
    descZh: '越南 12+2 投资渠道：利率、黄金、通胀与汇率单选或组合模拟，结合债务与应急基金个性化调整',
    accentColor: '#0F766E',
  },
  {
    slug: 'quyet-dinh-nghi-huu',
    to: '/mo-phong/quyet-dinh-nghi-huu/',
    titleVi: 'Phòng Mô phỏng Quyết định Nghỉ hưu Tối ưu',
    titleEn: 'Optimal Retirement Decision Lab',
    titleZh: '最优退休决策模拟实验室',
    descVi: '8 tình huống & 10 thông số theo Luật BHXH 41/2024 & Luật Việc làm 74/2025: Cầu nối BHTN 12 tháng, Bẫy pha loãng M_bq, điểm hòa vốn & 8 văn bản gốc',
    descEn: '8 scenarios & 10 levers under Vietnam SI Law 41/2024 & Employment Law 74/2025: 12m UI bridge, M_bq dilution trap, break-even & 8 full legal texts',
    descZh: '基于 2024 社保法与 2025 就业法的 8 情景与 10 参数优化：12 月失业险衔接、均薪稀释陷阱、盈亏平衡点及 8 份官方原文',
    accentColor: '#0284C7',
  },
  {
    slug: 'khoi-nghiep-goi-von',
    to: '/mo-phong/khoi-nghiep-goi-von/',
    titleVi: 'Phòng Thí nghiệm Khởi nghiệp & Gọi vốn',
    titleEn: 'Startup & Fundraising Lab',
    titleZh: '创业与融资实验室',
    descVi: '8 bài: dòng tiền, chia cổ phần, định giá, SAFE, pha loãng, bán công ty, góc nhìn quỹ đầu tư, trò chơi 12 quý làm CEO',
    descEn: '8 lessons: cash flow, founder splits, valuation, SAFEs, dilution, exits, how funds think, 12-quarter CEO game',
    descZh: '8 课：现金流、股权分配、估值、SAFE、稀释、退出、基金视角、12 季度 CEO 游戏',
    accentColor: '#0F766E',
  },
  {
    slug: 'san-vi-mo',
    to: '/mo-phong/san-vi-mo/',
    titleVi: 'Phòng Định lượng & Danh mục Vĩ mô',
    titleEn: 'Quantitative Macro Portfolio Lab',
    titleZh: '量化宏观投资组合实验室',
    descVi: '7 bài trên dữ liệu thật VN-Index, vàng, BTC, USD, tiết kiệm: Markowitz, Risk Parity, Kelly, VaR, Monte Carlo, cú sốc, tái cân bằng',
    descEn: '7 lessons on real VN-Index, gold, BTC, USD and deposit data: Markowitz, risk parity, Kelly, VaR, Monte Carlo, shocks, rebalancing',
    descZh: '7 课，基于 VN 指数、黄金、比特币、美元与存款真实数据：马科维茨、风险平价、凯利、VaR、蒙特卡洛、冲击、再平衡',
    accentColor: '#10B981',
  },
  {
    slug: 'chinh-sach-tien-te',
    to: '/mo-phong/chinh-sach-tien-te/',
    titleVi: 'Phòng Điều hành Chính sách Tiền tệ',
    titleEn: 'Monetary Policy Lab',
    titleZh: '货币政策实验室',
    descVi: '7 bài: truyền dẫn lãi suất, quy tắc Taylor, bộ ba bất khả thi, tạo tiền, cú sốc, kỳ vọng lạm phát và 12 quý ngồi ghế Thống đốc',
    descEn: '7 lessons: rate transmission, the Taylor rule, the impossible trinity, money creation, shocks, inflation expectations and 12 quarters as Governor',
    descZh: '7 课：利率传导、泰勒规则、不可能三角、货币创造、冲击、通胀预期，以及执掌行长之位 12 个季度',
    accentColor: '#1D4ED8',
  },
  {
    slug: 'defi-lab',
    to: '/mo-phong/defi-lab/',
    titleVi: 'Phòng Thí nghiệm DeFi',
    titleEn: 'DeFi Lab',
    titleZh: 'DeFi 实验室',
    descVi: '6 bài: AMM & Curve, Uniswap v3, cho vay & thanh lý Aave, staking, 5 khủng hoảng thật, MEV & flash loan',
    descEn: '6 lessons: AMMs & Curve, Uniswap v3, Aave lending & liquidation, staking, 5 real crises, MEV & flash loans',
    descZh: '6 课：AMM 与 Curve、Uniswap v3、Aave 借贷与清算、质押、5 次真实危机、MEV 与闪电贷',
    accentColor: '#8B5CF6',
  },
  {
    slug: 'dao-drep',
    to: '/mo-phong/dao-drep/',
    titleVi: 'Phòng Thí nghiệm DAO & DRep',
    titleEn: 'DAO & DRep Lab',
    titleZh: 'DAO 与 DRep 实验室',
    descVi: '7 bài: luật biểu quyết, ủy quyền DRep, ngưỡng CIP-1694, vòng đời đề xuất, ngân khố, tấn công quản trị, nghị trường',
    descEn: '7 lessons: voting rules, DRep delegation, CIP-1694 thresholds, proposal lifecycle, treasury, governance attacks, parliament',
    descZh: '7 课：投票规则、DRep 委托、CIP-1694 门槛、提案生命周期、国库、治理攻击、议会',
    accentColor: '#2563EB',
  },
  {
    slug: 'tokenomics',
    to: '/mo-phong/tokenomics/',
    titleVi: 'Phòng Thí nghiệm Tokenomics',
    titleEn: 'Tokenomics Lab',
    titleZh: '代币经济学实验室',
    descVi: '8 bài: phân bổ, lịch mở khóa ARB thật, FDV, lạm phát, áp lực bán, trò chơi 12 quý',
    descEn: '8 lessons: allocation, the real ARB unlock, FDV, inflation, sell pressure, 12-quarter game',
    descZh: '8 课：分配、真实 ARB 解锁、FDV、通胀、抛压、12 季度游戏',
    accentColor: '#854D0E',
  },
  {
    slug: 'an-toan-so',
    to: '/mo-phong/an-toan-so/',
    titleVi: 'Phòng An toàn số & Chống lừa đảo',
    titleEn: 'Digital Safety & Scam Lab',
    titleZh: '数字安全与反诈实验室',
    descVi: '8 bài: đọc đường link, hộp thư giả, Ponzi, sàn đầu tư giả, cuộc gọi lừa đảo, mật khẩu, giờ đầu sau khi bị lừa',
    descEn: '8 lessons: reading links, phishing inbox, Ponzi schemes, fake brokers, scam calls, passwords, the first hour',
    descZh: '8 课：读懂链接、钓鱼信息、庞氏骗局、假投资平台、诈骗电话、密码、被骗后第一小时',
    accentColor: '#9F1239',
  },
  {
    slug: 'kinh-te-hoc-hanh-vi',
    to: '/mo-phong/kinh-te-hoc-hanh-vi/',
    titleVi: 'Phòng Kinh tế học hành vi',
    titleEn: 'Behavioral Economics Lab',
    titleZh: '行为经济学实验室',
    descVi: '9 bài: tự làm thí nghiệm neo giá, sợ mất mát, bán lời giữ lỗ, bẫy mua sắm, chi phí chìm rồi xem hồ sơ của mình',
    descEn: '9 lessons: take experiments on anchoring, loss aversion, selling winners, shopping traps and sunk costs, then see your profile',
    descZh: '9 课：亲自参与锚定、损失厌恶、卖盈持亏、购物陷阱、沉没成本实验，再查看你的档案',
    accentColor: '#86198F',
  },
  {
    slug: 'van-hanh-thuong-mai-dien-tu',
    to: '/mo-phong/van-hanh-thuong-mai-dien-tu/',
    titleVi: 'Phòng Vận hành Thương mại điện tử',
    titleEn: 'E-commerce Operations Lab',
    titleZh: '电商运营实验室',
    descVi: '8 bài: dự báo nhu cầu, tồn kho, hàng ngày sale, ABC–XYZ, đóng gói, cước giao hàng, đơn hoàn COD, trò chơi 12 tuần',
    descEn: '8 lessons: forecasting, safety stock, sale-day buying, ABC–XYZ, packing, delivery fees, COD returns, 12-week game',
    descZh: '8 课：需求预测、安全库存、大促备货、ABC–XYZ、打包、运费、货到付款拒收、12 周游戏',
    accentColor: '#C2410C',
  },
  {
    slug: 'ly-thuyet-tro-choi-dau-gia',
    to: '/mo-phong/ly-thuyet-tro-choi-dau-gia/',
    titleVi: 'Phòng Lý thuyết trò chơi & Đấu giá',
    titleEn: 'Game Theory & Auctions Lab',
    titleZh: '博弈论与拍卖实验室',
    descVi: '8 bài chơi theo cặp hoặc cả lớp: tù nhân, giải đấu chiến lược, chiến tranh giá, đoán 2/3, mặc cả, đấu giá kín, đồng hồ giá, bỏ cọc đất',
    descEn: '8 lessons for pairs or a class: prisoner’s dilemma, strategy tournament, price war, guess 2/3, bargaining, sealed bids, price clocks, land deposits',
    descZh: '8 课，可双人或全班：囚徒困境、策略锦标赛、价格战、猜 2/3、讨价还价、密封拍卖、时钟拍卖、土地弃标',
    accentColor: '#BE123C',
  },
  {
    slug: 'kinh-te-nen-tang',
    to: '/mo-phong/kinh-te-nen-tang/',
    titleVi: 'Phòng Thí nghiệm Kinh tế nền tảng',
    titleEn: 'Platform Economics Lab',
    titleZh: '平台经济实验室',
    descVi: '7 bài: hiệu ứng mạng lưới, định giá hai phía, trợ giá, giá động gọi xe, cuộc đua hai sàn, chiết khấu, 12 quý làm CEO',
    descEn: '7 lessons: network effects, two-sided pricing, subsidies, surge pricing, platform races, take rates, 12 quarters as CEO',
    descZh: '7 课：网络效应、双边定价、补贴、动态定价、平台竞赛、抽成、12 个季度 CEO',
    accentColor: '#0F766E',
  },
  {
    slug: 'marketing-sim',
    to: '/mo-phong/marketing-sim/',
    titleVi: 'Phòng Thí nghiệm Marketing & Đấu trường CMO',
    titleEn: 'Marketing Lab & CMO Arena',
    titleZh: '营销实验室与 CMO 竞技场',
    descVi: '8 bài: phí sàn & ROAS hòa vốn, đấu giá GSP, A/B và uplift trên 64.000 khách thật, MMM, tối ưu ngân sách, đa điểm chạm, LTV/RFM',
    descEn: '8 lessons: marketplace fees & break-even ROAS, GSP auctions, A/B and uplift on 64,000 real customers, MMM, budgets, attribution, LTV/RFM',
    descZh: '8 课：平台费与保本 ROAS、GSP 竞价、基于 64,000 名真实客户的 A/B 与 uplift、MMM、预算优化、多触点归因、LTV/RFM',
    accentColor: '#F59E0B',
  },
  {
    slug: 'seo-tim-kiem-ai',
    to: '/mo-phong/seo-tim-kiem-ai/',
    titleVi: 'Phòng Thí nghiệm SEO & Tìm kiếm AI',
    titleEn: 'SEO & AI Search Lab',
    titleZh: 'SEO 与 AI 搜索实验室',
    descVi: '7 bài: BM25, chọn từ khóa theo lợi nhuận, liên kết nội bộ, robots.txt và bot AI, AI Overviews, được AI trích dẫn, đấu trường 12 tháng',
    descEn: '7 lessons: BM25, keywords by profit, internal links, robots.txt and AI bots, AI Overviews, getting cited by AI, a 12-month arena',
    descZh: '7 课：BM25、按利润选关键词、内部链接、robots.txt 与 AI 爬虫、AI 概览、被 AI 引用、12 个月竞技场',
    accentColor: '#4338CA',
  },
  {
    slug: 'ai-data-lab',
    to: '/mo-phong/ai-data-lab/',
    titleVi: 'Phòng Thí nghiệm AI & Dữ liệu',
    titleEn: 'AI & Data Lab',
    titleZh: 'AI 与数据实验室',
    descVi: '7 bài: làm sạch dữ liệu, quá khớp, logistic & ROC/AUC, cây & rừng ngẫu nhiên, rò rỉ chuỗi thời gian, RAG & chi phí token, PSI',
    descEn: '7 lessons: data cleaning, overfitting, logistic & ROC/AUC, trees & forests, time-series leakage, RAG & token cost, PSI',
    descZh: '7 课：数据清洗、过拟合、逻辑回归与 ROC/AUC、决策树与随机森林、时间序列泄漏、RAG 与 token 成本、PSI',
    accentColor: '#0D9488',
  },
  {
    slug: 'hoi-dong-khoa-hoc',
    to: '/mo-phong/hoi-dong-khoa-hoc/',
    titleVi: 'Hội đồng Khoa học: Phòng Thí nghiệm Phản biện',
    titleEn: 'Academic Council: Peer Review Lab',
    titleZh: '学术评审会：同行评审实验室',
    descVi: '9 bài: khoảng trống nghiên cứu trên Crossref, cỡ mẫu, CR/AVE/HTMT, nhân quả, p-hacking, GRIM, bài bị rút, khai báo AI, đấu trường phản biện',
    descEn: '9 lessons: research gaps on Crossref, sample size, CR/AVE/HTMT, causality, p-hacking, GRIM, retractions, AI disclosure, reviewer arena',
    descZh: '9 课：Crossref 研究空白、样本量、CR/AVE/HTMT、因果、p 值操纵、GRIM、撤稿、AI 披露、评审竞技场',
    accentColor: '#14B8A6',
  },
  {
    slug: 'blockchain',
    to: '/mo-phong/blockchain/',
    titleVi: 'Mô phỏng Blockchain cho Sinh viên',
    titleEn: 'Blockchain Simulator for Students',
    titleZh: '学生区块链模拟器',
    descVi: '12 bài thực hành: Hash, Đào PoW, Chuỗi chống sửa, Chữ ký số, Merkle, Phí, Tấn công 51%, Halving, Proof of Stake + Bitcoin thật',
    descEn: '12 hands-on lessons: hashing, PoW mining, tamper-evident chain, signatures, Merkle, fees, 51% attacks, halving, Proof of Stake + live Bitcoin',
    descZh: '12 个动手实验：哈希、PoW 挖矿、防篡改链、数字签名、Merkle、手续费、51% 攻击、减半、权益证明 + 实时比特币',
    accentColor: '#2563EB',
  },
  {
    slug: 'nft-hub',
    to: '/web3-hub/',
    titleVi: 'Web3 Hub: Đúc NFT & Chứng chỉ số',
    titleEn: 'Web3 Hub: NFTs & Digital Credentials',
    titleZh: 'Web3 Hub：NFT 与数字凭证',
    descVi: 'Đúc NFT thật trên Sepolia và Cardano Preprod, kèm 7 bài: chuẩn NFT, IPFS, văn bằng Merkle, chứng chỉ số, chọn chuỗi, pháp lý',
    descEn: 'Mint real NFTs on Sepolia and Cardano Preprod, plus 7 lessons: NFT standards, IPFS, Merkle diplomas, credentials, choosing a chain, law',
    descZh: '在 Sepolia 与 Cardano Preprod 真实铸造 NFT，附 7 课：NFT 标准、IPFS、Merkle 证书、数字凭证、选链、法律',
    accentColor: '#6366F1',
  },
];

export interface SimMenuGroup {
  id: string;
  titleVi: string;
  titleEn: string;
  titleZh: string;
  slugs: string[];
}

/**
 * Nhóm hiển thị cho menu "Mô phỏng & NFT" (mega menu trên Header, drawer mobile, sidebar).
 * Mỗi slug trong SIM_MENU_ITEMS phải thuộc đúng một nhóm.
 */
export const SIM_MENU_GROUPS: SimMenuGroup[] = [
  {
    id: 'exchanges',
    titleVi: 'Sàn giao dịch mô phỏng',
    titleEn: 'Simulated Exchanges',
    titleZh: '模拟交易所',
    slugs: ['san-crypto', 'san-chung-khoan', 'san-hang-hoa', 'san-ngoai-hoi', 'san-tin-chi-carbon', 'du-bao'],
  },
  {
    id: 'onchain',
    titleVi: 'Phòng thí nghiệm On-chain & Web3',
    titleEn: 'On-chain & Web3 Labs',
    titleZh: '链上与 Web3 实验室',
    slugs: ['blockchain', 'defi-lab', 'dao-drep', 'tokenomics'],
  },
  {
    id: 'economy',
    titleVi: 'Kinh tế & Tài chính',
    titleEn: 'Economics & Finance',
    titleZh: '经济与金融',
    slugs: ['tai-chinh-ca-nhan', 'tinh-huong-dau-tu', 'quyet-dinh-nghi-huu', 'kinh-te-hoc-hanh-vi', 'an-toan-so', 'san-vi-mo', 'chinh-sach-tien-te', 'kinh-te-nen-tang', 'ly-thuyet-tro-choi-dau-gia', 'khoi-nghiep-goi-von'],
  },
  {
    id: 'academic',
    titleVi: 'Học thuật & Phân tích',
    titleEn: 'Research & Analytics',
    titleZh: '学术与分析',
    slugs: ['ai-data-lab', 'marketing-sim', 'seo-tim-kiem-ai', 'van-hanh-thuong-mai-dien-tu', 'hoi-dong-khoa-hoc'],
  },
  {
    id: 'hub',
    titleVi: 'Trung tâm, Ví & NFT',
    titleEn: 'Hub, Wallet & NFT',
    titleZh: '中心、钱包与 NFT',
    slugs: ['overview', 'testnet-swap', 'nft-hub'],
  },
];

/** Cột của mega menu trên máy tính: nhóm ngắn xếp chồng trong một cột để không cột nào quá dài. */
const SIM_MENU_COLUMNS: string[][] = [['exchanges'], ['economy'], ['onchain', 'hub'], ['academic']];

export function getSimMenuGroups(): Array<SimMenuGroup & { items: SimMenuEntry[] }> {
  return SIM_MENU_GROUPS.map((g) => ({
    ...g,
    items: g.slugs
      .map((slug) => SIM_MENU_ITEMS.find((m) => m.slug === slug))
      .filter((m): m is SimMenuEntry => Boolean(m)),
  }));
}

export function getSimMenuColumns() {
  const groups = getSimMenuGroups();
  return SIM_MENU_COLUMNS.map((ids) => groups.filter((g) => ids.includes(g.id)));
}

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function safeWrite(key: string, val: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // Ignore storage errors
  }
}

// ============================================================================
// DEFI STAKING & DAO GOVERNANCE — ON-CHAIN TESTNET + BONUS VNE POINTS
// ============================================================================

export const DEFI_STAKE_BONUS_VNE = 15;
export const DEFI_HARVEST_BONUS_VNE = 20;
export const DAO_VOTE_BONUS_VNE = 10;
export const DAO_PROPOSE_BONUS_VNE = 25;

export interface DefiPoolSpec {
  id: string;
  name: string;
  protocol: string;
  chainArch: 'cardano' | 'evm';
  aprPct: number;
  apyPct: number;
  lockDays: number;
  slashingRisk: boolean;
  weiHex: string;
  onChainLabel: string;
  descVi: string;
  descEn: string;
  descZh?: string;
}

export const DEFI_POOL_CATALOG: DefiPoolSpec[] = [
  {
    id: 'cardano_spo',
    name: 'Cardano Liquid SPO Pool',
    protocol: 'Cardano Native (Ouroboros)',
    chainArch: 'cardano',
    aprPct: 4.5,
    apyPct: 4.6,
    lockDays: 0,
    slashingRisk: false,
    weiHex: '0x5af3107a4000',
    onChainLabel: '0.0001 Testnet ETH / Preprod Proof',
    descVi: 'Ủy quyền thanh khoản tự do (0 khóa gốc, 0 Slashing), nhận thưởng mỗi Epoch.',
    descEn: 'Liquid native delegation (0 lockup, 0 slashing), rewards distributed per Epoch.',
    descZh: '原生流动委托（无锁定、无罚没），每个周期发放奖励。',
  },
  {
    id: 'evm_lst',
    name: 'ETH Liquid Staking (stETH)',
    protocol: 'Lido / EVM PoS',
    chainArch: 'evm',
    aprPct: 3.8,
    apyPct: 3.87,
    lockDays: 7,
    slashingRisk: true,
    weiHex: '0x5af3107a4000',
    onChainLabel: '0.0001 Testnet ETH / Preprod Proof',
    descVi: 'Nhận token đại diện stETH có thể đem thế chấp Lending; chịu rủi ro Slashing & hàng đợi rút.',
    descEn: 'Receive liquid stETH usable as Lending collateral; carries validator slashing & unbonding queue risk.',
    descZh: '获得可作为借贷抵押品的流动性 stETH；存在验证者罚没与赎回排队风险。',
  },
  {
    id: 'stable_vault',
    name: 'USDC Lending Auto-Vault',
    protocol: 'Aave v3 / Liqwid',
    chainArch: 'evm',
    aprPct: 11.4,
    apyPct: 12.08,
    lockDays: 0,
    slashingRisk: false,
    weiHex: '0x1c6bf52634000',
    onChainLabel: '0.0005 Testnet ETH / Preprod Proof',
    descVi: 'Lãi suất biến động theo Utilization Rate; tự động gộp lãi hàng ngày.',
    descEn: 'Variable yield driven by pool Utilization Rate; daily auto-compounding.',
    descZh: '收益随资金池利用率浮动；每日自动复利。',
  },
  {
    id: 'lp_autovault',
    name: 'ADA/USDC LP Auto-Compound',
    protocol: 'Minswap / Uniswap v3',
    chainArch: 'cardano',
    aprPct: 18.2,
    apyPct: 19.95,
    lockDays: 0,
    slashingRisk: false,
    weiHex: '0x1c6bf52634000',
    onChainLabel: '0.0005 Testnet ETH / Preprod Proof',
    descVi: 'Lợi suất cao từ phí giao dịch AMM + Farming, nhưng chịu rủi ro Impermanent Loss.',
    descEn: 'High yield from AMM swap fees + farming incentives, exposed to Impermanent Loss.',
    descZh: '来自 AMM 交易手续费与流动性挖矿的高收益，但面临无常损失风险。',
  },
];

export interface DefiStakePosition {
  id: string;
  poolName: string;
  apyPct: number;
  stakedLabel: string;
  mode: 'onchain' | 'sandbox';
  principalVne: number;
  autoCompound: boolean;
  chainFamily: 'evm' | 'cardano';
  network: string;
  txHash: string;
  explorerUrl: string;
  bonusVneAwarded: number;
  stakedAt: string;
}

export function getDefiStakes(): DefiStakePosition[] {
  const raw = safeRead<Partial<DefiStakePosition>[]>(KEY_DEFI_STAKES, []);
  return raw
    .filter((s): s is Partial<DefiStakePosition> & { id: string; poolName: string } => Boolean(s?.id && s?.poolName))
    .map((s) => ({
      id: s.id,
      poolName: s.poolName,
      apyPct: Number(s.apyPct) || 12,
      stakedLabel: s.stakedLabel || 'Testnet Pool',
      mode: s.mode === 'sandbox' ? 'sandbox' : 'onchain',
      principalVne: Number(s.principalVne) || 0,
      autoCompound: Boolean(s.autoCompound),
      chainFamily: s.chainFamily === 'cardano' ? 'cardano' : 'evm',
      network: s.network || 'Base Sepolia Testnet',
      txHash: s.txHash || '',
      explorerUrl: s.explorerUrl || '#',
      bonusVneAwarded: Number(s.bonusVneAwarded) || 0,
      stakedAt: s.stakedAt || new Date().toISOString(),
    }));
}

/**
 * Computes live accrued VNE reward for a Sandbox stake (1 real minute = 1 simulated epoch/day).
 */
export function computeSandboxAccruedRewardVne(stake: DefiStakePosition, nowMs = Date.now()): number {
  if (stake.mode !== 'sandbox' || stake.principalVne <= 0) return 0;
  const elapsedMinutes = Math.max(0, (nowMs - new Date(stake.stakedAt).getTime()) / 60_000);
  const simDays = Math.min(90, elapsedMinutes); // 1 min = 1 simulated day, cap 90 sim-days
  const r = Math.max(0, stake.apyPct) / 100;
  const yieldFactor = stake.autoCompound
    ? Math.pow(1 + r / 365, simDays) - 1
    : (r / 365) * simDays;
  return Math.min(50, Math.max(0, Math.round(stake.principalVne * yieldFactor * 100) / 100));
}

export function stakeSandboxDefiPool(params: {
  poolName: string;
  apyPct: number;
  amountVne: number;
  autoCompound?: boolean;
}): {
  ok: boolean;
  message: string;
  stakes: DefiStakePosition[];
} {
  const isEn = getLanguage() !== 'vi';
  const amount = Math.round(params.amountVne);
  const current = getDefiStakes();
  if (amount < 10 || amount > 500) {
    return {
      ok: false,
      stakes: current,
      message: tx({ vi: "Số VNE stake mô phỏng phải từ 10 đến 500 VNE.", en: "Sandbox stake must be between 10 and 500 VNE.", zh: "沙盒质押数量必须在 10 到 500 VNE 之间。" }),
    };
  }

  const spendRes = spendVnePoints(
    amount,
    isEn ? `DeFi Sandbox Stake (${params.poolName})` : `Stake DeFi Sandbox (${params.poolName})`,
  );
  if (!spendRes.ok) {
    return { ok: false, stakes: current, message: spendRes.message };
  }

  const pos: DefiStakePosition = {
    id: `sbx_${Date.now()}`,
    poolName: params.poolName,
    apyPct: params.apyPct,
    stakedLabel: `${amount} VNE Sandbox`,
    mode: 'sandbox',
    principalVne: amount,
    autoCompound: Boolean(params.autoCompound),
    chainFamily: 'evm',
    network: 'VNE Sandbox',
    txHash: '',
    explorerUrl: '#',
    bonusVneAwarded: 0,
    stakedAt: new Date().toISOString(),
  };
  const next = [pos, ...current];
  safeWrite(KEY_DEFI_STAKES, next);
  return {
    ok: true,
    stakes: next,
    message: isEn
      ? `Staked ${amount} VNE into ${params.poolName} (${params.apyPct}% APY)!`
      : `Đã nạp ${amount} VNE vào ${params.poolName} (${params.apyPct}% APY)!`,
  };
}

export function harvestSandboxDefiStake(stakeId: string): {
  ok: boolean;
  message: string;
  stakes: DefiStakePosition[];
} {
  const isEn = getLanguage() !== 'vi';
  const stakes = getDefiStakes();
  const target = stakes.find((s) => s.id === stakeId && s.mode === 'sandbox');
  if (!target) {
    return { ok: false, message: tx({ vi: "Không tìm thấy vị thế Sandbox.", en: "Sandbox stake not found.", zh: "未找到沙盒质押仓位。" }), stakes };
  }

  const yieldVne = Math.floor(computeSandboxAccruedRewardVne(target));
  const totalReturn = target.principalVne + Math.max(1, yieldVne);
  const claimRes = claimPracticePoints(
    totalReturn,
    isEn
      ? `DeFi Sandbox Harvest (${target.poolName}: ${target.principalVne} + ${Math.max(1, yieldVne)} yield)`
      : `Thu hoạch DeFi Sandbox (${target.poolName}: ${target.principalVne} gốc + ${Math.max(1, yieldVne)} lãi)`,
  );
  if (!claimRes.ok) {
    return { ok: false, message: claimRes.message, stakes };
  }

  const next = stakes.filter((s) => s.id !== stakeId);
  safeWrite(KEY_DEFI_STAKES, next);
  return {
    ok: true,
    stakes: next,
    message: isEn
      ? `Harvested ${target.poolName}: +${totalReturn} VNE (${target.principalVne} principal + ${Math.max(1, yieldVne)} yield)!`
      : `Đã tất toán ${target.poolName}: nhận +${totalReturn} VNE (${target.principalVne} gốc + ${Math.max(1, yieldVne)} lãi)!`,
  };
}

export function recordOnChainDefiStake(params: {
  poolName: string;
  apyPct: number;
  stakedLabel: string;
  chainFamily: 'evm' | 'cardano';
  network: string;
  txHash: string;
  explorerUrl: string;
}): {
  ok: boolean;
  message: string;
  stakes: DefiStakePosition[];
} {
  const isEn = getLanguage() !== 'vi';
  const cleanTx = params.txHash.trim();
  const current = getDefiStakes();
  if (cleanTx.length < 16) {
    return {
      ok: false,
      stakes: current,
      message: tx({ vi: "Mã giao dịch Testnet (txHash) không hợp lệ.", en: "Invalid Testnet transaction hash.", zh: "无效的测试网交易哈希。" }),
    };
  }
  if (current.some((s) => s.txHash.toLowerCase() === cleanTx.toLowerCase())) {
    return {
      ok: false,
      stakes: current,
      message: tx({ vi: "Giao dịch Testnet (txHash) này đã được ghi nhận.", en: "This Testnet txHash is already recorded.", zh: "该测试网 txHash 已被记录。" }),
    };
  }

  let bonusAwarded = 0;
  if (hasRegisteredAccount()) {
    const bonusRes = claimPracticePoints(
      DEFI_STAKE_BONUS_VNE,
      isEn ? `On-chain DeFi Stake Bonus (${params.poolName})` : `Thưởng Bonus Staking On-chain (${params.poolName})`,
    );
    if (bonusRes.ok) bonusAwarded = DEFI_STAKE_BONUS_VNE;
  }

  const pos: DefiStakePosition = {
    id: `stake_${Date.now()}`,
    poolName: params.poolName,
    apyPct: params.apyPct,
    stakedLabel: params.stakedLabel,
    mode: 'onchain',
    principalVne: 0,
    autoCompound: true,
    chainFamily: params.chainFamily,
    network: params.network,
    txHash: cleanTx,
    explorerUrl: params.explorerUrl,
    bonusVneAwarded: bonusAwarded,
    stakedAt: new Date().toISOString(),
  };
  const next = [pos, ...current];
  safeWrite(KEY_DEFI_STAKES, next);
  return {
    ok: true,
    stakes: next,
    message: isEn
      ? `On-chain stake confirmed on ${params.network}!${bonusAwarded > 0 ? ` Bonus +${bonusAwarded} VNE Points.` : ''}`
      : `Đã xác nhận Staking On-chain trên ${params.network}!${bonusAwarded > 0 ? ` Thưởng thêm +${bonusAwarded} VNE Points.` : ''}`,
  };
}

export function harvestOnChainDefiStake(params: {
  stakeId: string;
  txHash: string;
}): {
  ok: boolean;
  message: string;
  stakes: DefiStakePosition[];
} {
  const isEn = getLanguage() !== 'vi';
  const stakes = getDefiStakes();
  const target = stakes.find((s) => s.id === params.stakeId);
  if (!target) return { ok: false, message: 'Stake not found.', stakes };
  if (params.txHash.trim().length < 16) {
    return { ok: false, message: tx({ vi: "Mã giao dịch Harvest không hợp lệ.", en: "Invalid harvest txHash.", zh: "无效的收割交易哈希 (txHash)。" }), stakes };
  }

  let bonusAwarded = 0;
  if (hasRegisteredAccount()) {
    const rewardRes = claimPracticePoints(
      DEFI_HARVEST_BONUS_VNE,
      isEn ? `On-chain DeFi Harvest Bonus (${target.poolName})` : `Thưởng Bonus Harvest On-chain (${target.poolName})`,
    );
    if (rewardRes.ok) bonusAwarded = DEFI_HARVEST_BONUS_VNE;
  }

  const next = stakes.filter((s) => s.id !== params.stakeId);
  safeWrite(KEY_DEFI_STAKES, next);
  return {
    ok: true,
    stakes: next,
    message: isEn
      ? `Harvested ${target.poolName} on-chain!${bonusAwarded > 0 ? ` Bonus +${bonusAwarded} VNE Points.` : ''}`
      : `Đã thu hoạch vị thế ${target.poolName} On-chain!${bonusAwarded > 0 ? ` Thưởng thêm +${bonusAwarded} VNE Points.` : ''}`,
  };
}

export type GovActionType =
  | 'economy'
  | 'blockchain'
  | 'society'
  | 'environment'
  | 'governance';

const LEGACY_TYPE_MAP: Record<string, GovActionType> = {
  treasury_withdrawal: 'economy',
  parameter_change: 'blockchain',
  hard_fork: 'blockchain',
  info_action: 'society',
  constitution: 'governance',
  economy: 'economy',
  blockchain: 'blockchain',
  society: 'society',
  environment: 'environment',
  governance: 'governance',
};

export interface DaoProposalItem {
  id: string;
  govActionId: string;
  actionType: GovActionType;
  status: 'active' | 'ratified' | 'expired';
  expiresEpoch: number;
  titleVi: string;
  titleEn: string;
  descVi: string;
  descEn: string;
  yesVotes: number;
  abstainVotes: number;
  noVotes: number;
  drepYesPct: number;
  spoYesPct: number;
  ccApproved: string;
  userVotesCount: number;
  lastVoteChoice?: 'yes' | 'abstain' | 'no';
  lastRationale?: string;
  lastTxHash?: string;
  lastExplorerUrl?: string;
  lastNetwork?: string;
}

const DEFAULT_DAO_PROPOSALS: DaoProposalItem[] = [
  {
    id: 'prop-1',
    govActionId: 'gov_action1qq8vne2027economy9x4k8m2p7z',
    actionType: 'economy',
    status: 'active',
    expiresEpoch: 529,
    titleVi: 'Kinh tế & Tài chính: Xuất bản Báo cáo Kinh tế số & Thị trường Tài chính ASEAN 2027',
    titleEn: 'Economy & Finance: ASEAN Digital Economy & Financial Markets Report 2027',
    descVi: 'Phân bổ ngân sách nghiên cứu mở cho dữ liệu vĩ mô Việt Nam, tỷ giá, lãi suất và mô hình định lượng danh mục.',
    descEn: 'Allocate open research funding for Vietnam macro datasets, FX, interest rates and quantitative portfolio models.',
    yesVotes: 48,
    abstainVotes: 6,
    noVotes: 4,
    drepYesPct: 72,
    spoYesPct: 64,
    ccApproved: '5/7',
    userVotesCount: 0,
  },
  {
    id: 'prop-2',
    govActionId: 'gov_action1qr5green2027yeutrongcay88',
    actionType: 'environment',
    status: 'active',
    expiresEpoch: 531,
    titleVi: 'Môi trường & ESG: Chương trình Tín chỉ Carbon & Dự án Yêu Trồng Cây (10.000 Cây xanh)',
    titleEn: 'Environment & ESG: Carbon Credit & Yeu Trong Cay Reforestation Initiative (10,000 Trees)',
    descVi: 'Kết nối Sàn Tín chỉ Carbon VNEconomics với dự án trồng rừng thực tế, minh bạch hóa dữ liệu khử phát thải CO2.',
    descEn: 'Bridge VNEconomics Carbon Credit Exchange with real-world tree planting and transparent CO2 offset tracking.',
    yesVotes: 62,
    abstainVotes: 9,
    noVotes: 7,
    drepYesPct: 78,
    spoYesPct: 69,
    ccApproved: '6/7',
    userVotesCount: 0,
  },
  {
    id: 'prop-3',
    govActionId: 'gov_action1qp3web3gov10multichain2027',
    actionType: 'blockchain',
    status: 'ratified',
    expiresEpoch: 525,
    titleVi: 'Blockchain & Web3: Chuẩn hóa Xác thực Chứng chỉ Học thuật & Bỏ phiếu Đa chuỗi Testnet',
    titleEn: 'Blockchain & Web3: Multi-chain Academic Credential & On-chain Voting Standard',
    descVi: 'Cho phép người học và nhà nghiên cứu xác thực bằng chứng hoàn thành khóa học và bỏ phiếu DAO trên cả EVM & Cardano Testnet.',
    descEn: 'Enable learners and researchers to verify academic proofs and cast DAO votes across EVM & Cardano Testnets.',
    yesVotes: 94,
    abstainVotes: 4,
    noVotes: 2,
    drepYesPct: 89,
    spoYesPct: 82,
    ccApproved: '7/7',
    userVotesCount: 0,
  },
  {
    id: 'prop-4',
    govActionId: 'gov_action1qm9edu2027studentgrantsvn55',
    actionType: 'society',
    status: 'active',
    expiresEpoch: 534,
    titleVi: 'Xã hội & Giáo dục: Quỹ Học bổng Tài nguyên Mở & Dữ liệu Nghiên cứu Sinh viên',
    titleEn: 'Society & Education: Open Educational Resources & Student Research Grant Fund',
    descVi: 'Miễn phí bộ công cụ AI Skills phản biện Q1, kho sách chuyên khảo và dữ liệu World Bank cho sinh viên đại học.',
    descEn: 'Provide free Q1 peer-review AI Skills, monograph library access, and World Bank datasets for university students.',
    yesVotes: 37,
    abstainVotes: 11,
    noVotes: 3,
    drepYesPct: 65,
    spoYesPct: 58,
    ccApproved: '5/7',
    userVotesCount: 0,
  },
];

export function getDaoProposals(): DaoProposalItem[] {
  const raw = safeRead<Partial<DaoProposalItem>[]>(KEY_DAO_PROPOSALS, DEFAULT_DAO_PROPOSALS);
  const byId = new Map<string, Partial<DaoProposalItem>>();
  for (const p of raw) {
    if (p?.id) byId.set(p.id, p);
  }
  for (const def of DEFAULT_DAO_PROPOSALS) {
    if (!byId.has(def.id)) {
      byId.set(def.id, def);
    }
  }
  return Array.from(byId.values()).map((p, idx) => {
    const def = DEFAULT_DAO_PROPOSALS.find((d) => d.id === p.id) || DEFAULT_DAO_PROPOSALS[idx % DEFAULT_DAO_PROPOSALS.length];
    const normalizedType = (p.actionType && LEGACY_TYPE_MAP[p.actionType]) || def.actionType;
    return {
      id: p.id || def.id,
      govActionId: p.govActionId || def.govActionId,
      actionType: normalizedType,
      status: p.status || def.status,
      expiresEpoch: p.expiresEpoch || def.expiresEpoch,
      titleVi: p.titleVi || def.titleVi,
      titleEn: p.titleEn || def.titleEn,
      descVi: p.descVi || def.descVi,
      descEn: p.descEn || def.descEn,
      yesVotes: p.yesVotes ?? def.yesVotes,
      abstainVotes: p.abstainVotes ?? def.abstainVotes,
      noVotes: p.noVotes ?? def.noVotes,
      drepYesPct: p.drepYesPct ?? def.drepYesPct,
      spoYesPct: p.spoYesPct ?? def.spoYesPct,
      ccApproved: p.ccApproved || def.ccApproved,
      userVotesCount: p.userVotesCount ?? 0,
      lastVoteChoice: p.lastVoteChoice,
      lastRationale: p.lastRationale,
      lastTxHash: p.lastTxHash,
      lastExplorerUrl: p.lastExplorerUrl,
      lastNetwork: p.lastNetwork,
    };
  });
}

export function recordOnChainDaoVote(params: {
  proposalId: string;
  support: boolean;
  voteChoice?: 'yes' | 'abstain' | 'no';
  rationale?: string;
  network: string;
  txHash: string;
  explorerUrl: string;
}): {
  ok: boolean;
  message: string;
  proposals: DaoProposalItem[];
} {
  const isEn = getLanguage() !== 'vi';
  const proposals = getDaoProposals();
  const target = proposals.find((p) => p.id === params.proposalId);
  if (!target) return { ok: false, message: 'Proposal not found.', proposals };

  const cleanTx = params.txHash.trim();
  if (cleanTx.length < 16) {
    return { ok: false, message: tx({ vi: "Mã giao dịch Testnet không hợp lệ.", en: "Invalid Testnet txHash.", zh: "无效的测试网 txHash。" }), proposals };
  }

  const choice: 'yes' | 'abstain' | 'no' = params.voteChoice || (params.support ? 'yes' : 'no');
  let bonusAwarded = 0;
  if (hasRegisteredAccount()) {
    const bonusRes = claimPracticePoints(
      DAO_VOTE_BONUS_VNE,
      isEn ? `On-chain CIP-1694 Vote (${choice.toUpperCase()})` : `Thưởng Bonus Biểu quyết CIP-1694 (${choice.toUpperCase()})`,
    );
    if (bonusRes.ok) bonusAwarded = DAO_VOTE_BONUS_VNE;
  }

  const next = proposals.map((p) => {
    if (p.id !== params.proposalId) return p;
    const yes = choice === 'yes' ? p.yesVotes + 1 : p.yesVotes;
    const abstain = choice === 'abstain' ? p.abstainVotes + 1 : p.abstainVotes;
    const no = choice === 'no' ? p.noVotes + 1 : p.noVotes;
    const totalActive = Math.max(1, yes + no);
    return {
      ...p,
      yesVotes: yes,
      abstainVotes: abstain,
      noVotes: no,
      drepYesPct: Math.min(99, Math.round((yes / totalActive) * 100)),
      userVotesCount: p.userVotesCount + 1,
      lastVoteChoice: choice,
      lastRationale: params.rationale?.trim() || undefined,
      lastTxHash: cleanTx,
      lastExplorerUrl: params.explorerUrl,
      lastNetwork: params.network,
    };
  });
  safeWrite(KEY_DAO_PROPOSALS, next);
  return {
    ok: true,
    proposals: next,
    message: isEn
      ? `On-chain ${choice.toUpperCase()} vote recorded on ${params.network}!${bonusAwarded > 0 ? ` Bonus +${bonusAwarded} VNE Points.` : ''}`
      : `Đã ghi nhận phiếu ${choice.toUpperCase()} On-chain trên ${params.network}!${bonusAwarded > 0 ? ` Thưởng thêm +${bonusAwarded} VNE Points.` : ''}`,
  };
}

export function recordOnChainDaoProposal(params: {
  title: string;
  desc: string;
  actionType?: GovActionType;
  network: string;
  txHash: string;
  explorerUrl: string;
}): {
  ok: boolean;
  message: string;
  proposals: DaoProposalItem[];
} {
  const isEn = getLanguage() !== 'vi';
  const cleanTx = params.txHash.trim();
  if (cleanTx.length < 16) {
    return {
      ok: false,
      message: tx({ vi: "Mã giao dịch Testnet không hợp lệ.", en: "Invalid Testnet txHash.", zh: "无效的测试网 txHash。" }),
      proposals: getDaoProposals(),
    };
  }

  let bonusAwarded = 0;
  if (hasRegisteredAccount()) {
    const bonusRes = claimPracticePoints(
      DAO_PROPOSE_BONUS_VNE,
      tx({ vi: "Thưởng Bonus Đệ trình Đề xuất On-chain", en: "On-chain DAO Proposal Bonus", zh: "链上 DAO 提案奖励" }),
    );
    if (bonusRes.ok) bonusAwarded = DAO_PROPOSE_BONUS_VNE;
  }

  const idSlug = Date.now().toString(36);
  const item: DaoProposalItem = {
    id: `prop-${Date.now()}`,
    govActionId: `gov_action1vne${idSlug}preprod`,
    actionType: params.actionType || 'governance',
    status: 'active',
    expiresEpoch: 535,
    titleVi: params.title.trim(),
    titleEn: params.title.trim(),
    descVi: params.desc.trim() || 'Đề xuất quản trị CIP-1694 On-chain VNEconomics DAO.',
    descEn: params.desc.trim() || 'VNEconomics DAO CIP-1694 on-chain governance action.',
    yesVotes: 1,
    abstainVotes: 0,
    noVotes: 0,
    drepYesPct: 100,
    spoYesPct: 50,
    ccApproved: 'Pending',
    userVotesCount: 1,
    lastVoteChoice: 'yes',
    lastTxHash: cleanTx,
    lastExplorerUrl: params.explorerUrl,
    lastNetwork: params.network,
  };
  const next = [item, ...getDaoProposals()];
  safeWrite(KEY_DAO_PROPOSALS, next);
  return {
    ok: true,
    proposals: next,
    message: isEn
      ? `On-chain Governance Action submitted on ${params.network}!${bonusAwarded > 0 ? ` Bonus +${bonusAwarded} VNE Points.` : ''}`
      : `Đã đệ trình Governance Action On-chain trên ${params.network}!${bonusAwarded > 0 ? ` Thưởng thêm +${bonusAwarded} VNE Points.` : ''}`,
  };
}

export function getSimPointsBalance(): number {
  return getPointsState().totalPoints;
}
