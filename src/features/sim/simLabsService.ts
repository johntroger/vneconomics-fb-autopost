import { getLanguage } from '../../core/i18n/i18nService.ts';
import { getFirebaseIdToken } from '../account/accountService.ts';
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

export const DAILY_SWAP_CAP_VNE = 500;

const KEY_SWAP_HISTORY = 'vne_testnet_swaps_v1';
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
    descVi: 'Chuyển Testnet ETH / tADA vào ví VNEconomics nhận điểm',
    descEn: 'Send Testnet ETH / tADA to VNEconomics treasury for points',
    descZh: '将测试网 ETH / tADA 转入 VNEconomics 金库获取积分',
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
    to: '/cardano-hub/',
    titleVi: 'Xưởng Đúc & Ví Web3 Testnet',
    titleEn: 'NFT Mint Studio & Testnet Wallet',
    titleZh: 'NFT 铸造工坊与测试网钱包',
    descVi: 'Kết nối EVM/Cardano Preprod & đúc Hộ chiếu/Chứng chỉ 0đ',
    descEn: 'Connect EVM/Cardano Preprod & mint $0 Passport/Cert NFTs',
    descZh: '连接 EVM / Cardano Preprod 钱包并免费铸造通行证与学术证书 NFT',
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
    slugs: ['blockchain', 'defi-lab', 'dao-drep'],
  },
  {
    id: 'academic',
    titleVi: 'Học thuật & Phân tích',
    titleEn: 'Research & Analytics',
    titleZh: '学术与分析',
    slugs: ['san-vi-mo', 'ai-data-lab', 'marketing-sim', 'hoi-dong-khoa-hoc'],
  },
  {
    id: 'hub',
    titleVi: 'Trung tâm, Ví & NFT',
    titleEn: 'Hub, Wallet & NFT',
    titleZh: '中心、钱包与 NFT',
    slugs: ['overview', 'testnet-swap', 'nft-hub'],
  },
];

export function getSimMenuGroups(): Array<SimMenuGroup & { items: SimMenuEntry[] }> {
  return SIM_MENU_GROUPS.map((g) => ({
    ...g,
    items: g.slugs
      .map((slug) => SIM_MENU_ITEMS.find((m) => m.slug === slug))
      .filter((m): m is SimMenuEntry => Boolean(m)),
  }));
}

export interface TestnetSwapPackage {
  id: string;
  chainFamily: 'evm' | 'cardano';
  amountLabel: string;
  amountWeiHex?: string;
  vneReward: number;
  titleVi: string;
  titleEn: string;
}

export const TESTNET_SWAP_PACKAGES: TestnetSwapPackage[] = [
  {
    id: 'evm_starter',
    chainFamily: 'evm',
    amountLabel: '0.001 Testnet ETH',
    amountWeiHex: '0x38d7ea4c68000', // 0.001 ETH = 10^15 wei
    vneReward: 50,
    titleVi: 'Gói EVM Khởi đầu (0.001 Testnet ETH → +50 VNE)',
    titleEn: 'EVM Starter Pack (0.001 Testnet ETH → +50 VNE)',
  },
  {
    id: 'evm_pro',
    chainFamily: 'evm',
    amountLabel: '0.005 Testnet ETH',
    amountWeiHex: '0x11c37937e08000', // 0.005 ETH = 5 * 10^15 wei
    vneReward: 250,
    titleVi: 'Gói EVM Nâng cao (0.005 Testnet ETH → +250 VNE)',
    titleEn: 'EVM Pro Pack (0.005 Testnet ETH → +250 VNE)',
  },
  {
    id: 'cardano_starter',
    chainFamily: 'cardano',
    amountLabel: '5 tADA (Preprod)',
    vneReward: 50,
    titleVi: 'Gói Cardano Preprod (5 tADA → +50 VNE)',
    titleEn: 'Cardano Preprod Pack (5 tADA → +50 VNE)',
  },
  {
    id: 'cardano_pro',
    chainFamily: 'cardano',
    amountLabel: '20 tADA (Preprod)',
    vneReward: 200,
    titleVi: 'Gói Cardano Nâng cao (20 tADA → +200 VNE)',
    titleEn: 'Cardano Pro Pack (20 tADA → +200 VNE)',
  },
];

export interface TestnetSwapRecord {
  id: string;
  packageId: string;
  chainFamily: 'evm' | 'cardano';
  network: string;
  fromAddress: string;
  treasuryAddress: string;
  txHash: string;
  amountLabel: string;
  vneCredited: number;
  createdAt: string;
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

export function getSwapHistory(): TestnetSwapRecord[] {
  return safeRead<TestnetSwapRecord[]>(KEY_SWAP_HISTORY, []);
}

export function getTodaySwappedVne(): number {
  const today = new Date().toLocaleDateString('en-CA');
  return getSwapHistory()
    .filter((s) => s.createdAt.slice(0, 10) === today)
    .reduce((sum, s) => sum + s.vneCredited, 0);
}

export function executeTestnetSwap(params: {
  pkg: TestnetSwapPackage;
  network: string;
  fromAddress: string;
  txHash: string;
}): { ok: boolean; message: string; record?: TestnetSwapRecord } {
  const isEn = getLanguage() !== 'vi';
  if (!hasRegisteredAccount()) {
    return {
      ok: false,
      message: tx({ vi: "Vui lòng đăng ký tài khoản VNEconomics trước khi quy đổi Token Testnet lấy VNE Points vào ví.", en: "Please register a VNEconomics account before swapping Testnet tokens into VNE Points.", zh: "将测试网代币兑换为 VNE 积分前，请先注册 VNEconomics 账户。" }),
    };
  }

  const cleanTx = params.txHash.trim();
  if (cleanTx.length < 16) {
    return {
      ok: false,
      message: tx({ vi: "Mã giao dịch (txHash) không hợp lệ.", en: "Invalid transaction hash (txHash).", zh: "无效的交易哈希 (txHash)。" }),
    };
  }

  const history = getSwapHistory();
  if (history.some((h) => h.txHash.toLowerCase() === cleanTx.toLowerCase())) {
    return {
      ok: false,
      message: tx({ vi: "Mã giao dịch (txHash) này đã được sử dụng để quy đổi VNE Points trước đó.", en: "This transaction hash has already been redeemed for VNE Points.", zh: "该交易哈希已被用于兑换 VNE 积分。" }),
    };
  }

  const todayTotal = getTodaySwappedVne();
  if (todayTotal + params.pkg.vneReward > DAILY_SWAP_CAP_VNE) {
    return {
      ok: false,
      message: isEn
        ? `Daily Testnet Swap limit (${DAILY_SWAP_CAP_VNE} VNE/day) reached. Remaining today: ${Math.max(0, DAILY_SWAP_CAP_VNE - todayTotal)} VNE.`
        : `Đã đạt hạn mức quy đổi Testnet trong ngày (${DAILY_SWAP_CAP_VNE} VNE/ngày). Hạn mức còn lại hôm nay: ${Math.max(0, DAILY_SWAP_CAP_VNE - todayTotal)} VNE.`,
    };
  }

  const treasuryAddress =
    params.pkg.chainFamily === 'evm' ? VNE_EVM_TREASURY_ADDRESS : VNE_CARDANO_TESTNET_TREASURY;

  const rewardRes = claimPracticePoints(
    params.pkg.vneReward,
    isEn
      ? `Testnet Swap (${params.pkg.amountLabel}) • ${cleanTx.slice(0, 12)}...`
      : `Quy đổi Testnet (${params.pkg.amountLabel}) • ${cleanTx.slice(0, 12)}...`,
  );

  if (!rewardRes.ok) {
    return { ok: false, message: rewardRes.message };
  }

  const record: TestnetSwapRecord = {
    id: `swap_${Date.now()}`,
    packageId: params.pkg.id,
    chainFamily: params.pkg.chainFamily,
    network: params.network,
    fromAddress: params.fromAddress,
    treasuryAddress,
    txHash: cleanTx,
    amountLabel: params.pkg.amountLabel,
    vneCredited: params.pkg.vneReward,
    createdAt: new Date().toISOString(),
  };
  safeWrite(KEY_SWAP_HISTORY, [record, ...history].slice(0, 50));

  // Sync to backend game.php if Firebase JWT is active
  void getFirebaseIdToken().then((token) => {
    if (!token) return;
    return fetch('/api/game.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        action: 'testnet_swap',
        tx_hash: cleanTx,
        points: params.pkg.vneReward,
        network: params.network,
        amount_label: params.pkg.amountLabel,
      }),
    });
  }).catch(() => {});

  return {
    ok: true,
    record,
    message: isEn
      ? `Verified txHash! +${params.pkg.vneReward} VNE Points credited to your wallet.`
      : `Đã xác nhận giao dịch Testnet! Cộng +${params.pkg.vneReward} VNE Points vào ví của bạn.`,
  };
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
