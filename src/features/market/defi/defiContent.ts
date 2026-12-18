import { type DefiLang, type Tri, formatDate, formatNum, formatPct, formatUsdCompact, formatVndCompact, pick } from './defiModel.ts';

export interface DefiFaqItem {
  q: string;
  a: string;
}

export interface DefiFaqInput {
  updatedLabel: string;
  totalTvl: number;
  ch1d: number | null;
  ch30d: number | null;
  peakTvl: number;
  peakT: number;
  drawdown: number | null;
  topChains: { name: string; share: number }[];
  topProtocol: { name: string; tvl: number; category: string } | null;
  protocolCount: number;
  stableTotal: number;
  stableCh30d: number | null;
  usdtShare: number;
  dexVol24h: number;
  fees24h: number;
  stableAvgApy: number | null;
  bankRate12: number;
  ethGwei: number;
  ethTransferUsd: number;
  btcSatVb: number;
  btcTxUsd: number;
  usdVnd: number;
}

export const DISCLAIMER: Tri = {
  vi: 'Số liệu chỉ để tham khảo và học tập, không phải khuyến nghị đầu tư. DeFi có rủi ro lỗi hợp đồng thông minh, bị tấn công, mất neo stablecoin và mất toàn bộ vốn.',
  en: 'Figures are for reference and learning only, not investment advice. DeFi carries smart-contract, hack, stablecoin de-peg and total-loss risks.',
  zh: '数据仅供参考与学习，不构成投资建议。DeFi 存在智能合约漏洞、黑客攻击、稳定币脱锚及本金全损等风险。',
};

export const VIETNAM_CONTEXT: { id: string; title: Tri; body: Tri }[] = [
  {
    id: 'pilot',
    title: { vi: 'Khung pháp lý thí điểm', en: 'The pilot legal framework', zh: '试点法律框架' },
    body: {
      vi: 'Nghị quyết 05/2025/NQ-CP cho thí điểm thị trường tài sản mã hóa tại Việt Nam từ 9/9/2025 trong 5 năm. Việc chào bán, giao dịch chỉ được làm qua tổ chức được Bộ Tài chính cấp phép; tài sản mã hóa không phải tiền và không dùng để thanh toán. Các ứng dụng DeFi nước ngoài không thuộc nhóm được cấp phép.',
      en: 'Government Resolution 05/2025/NQ-CP opened a five-year pilot crypto-asset market in Vietnam from 9 September 2025. Offering and trading must go through providers licensed by the Ministry of Finance; crypto assets are not money and cannot be used for payment. Foreign DeFi apps are not among the licensed providers.',
      zh: '越南政府第 05/2025/NQ-CP 号决议自 2025 年 9 月 9 日起试点加密资产市场，为期五年。发行与交易只能通过财政部许可的服务机构进行；加密资产不是货币，不得用于支付。境外 DeFi 应用不在许可范围内。',
    },
  },
  {
    id: 'adoption',
    title: { vi: 'Người Việt dùng crypto rất nhiều', en: 'Vietnamese users are among the most active', zh: '越南用户十分活跃' },
    body: {
      vi: 'Chỉ số chấp nhận crypto toàn cầu 2025 của Chainalysis xếp Việt Nam thứ 4 thế giới. Phần lớn giao dịch là stablecoin USDT trên mạng Tron và BNB Chain, nên số liệu stablecoin và phí mạng trên trang này sát với trải nghiệm thật của người dùng trong nước.',
      en: "Chainalysis' 2025 Global Crypto Adoption Index ranks Vietnam fourth in the world. Much of the activity is USDT on Tron and BNB Chain, so the stablecoin and network-fee figures on this page track what local users actually pay.",
      zh: 'Chainalysis 2025 年全球加密货币采用指数将越南排在全球第四。大量交易是 Tron 与 BNB Chain 上的 USDT，因此本页的稳定币与网络费用数据贴近当地用户的真实体验。',
    },
  },
  {
    id: 'fx',
    title: { vi: 'Rủi ro tỷ giá và thuế', en: 'Exchange-rate and tax risk', zh: '汇率与税务风险' },
    body: {
      vi: 'Lợi suất DeFi tính bằng USD. Khi quy ra tiền đồng, kết quả còn phụ thuộc tỷ giá USD/VND và chênh lệch mua bán USDT trên thị trường P2P. Quy định thuế với thu nhập từ tài sản mã hóa đang được hoàn thiện, nên cần lưu giữ chứng từ giao dịch.',
      en: 'DeFi yields are in dollars. Converted to dong, the result also depends on the USD/VND rate and the USDT buy-sell spread on P2P markets. Tax rules for crypto income are still being finalised, so keep records of every trade.',
      zh: 'DeFi 收益以美元计价。换算成越南盾时，还取决于美元兑越南盾汇率和 P2P 市场 USDT 的买卖价差。加密资产收入的税务规定仍在完善中，应保留交易记录。',
    },
  },
  {
    id: 'scam',
    title: { vi: 'Cẩn trọng lừa đảo "lãi cao"', en: 'Beware of "high yield" scams', zh: '警惕"高收益"骗局' },
    body: {
      vi: 'Lợi suất bền vững của stablecoin trên các giao thức lớn thường chỉ vài phần trăm mỗi năm (xem bảng bên trên). Lời mời "lãi 1% mỗi ngày", nhóm Telegram hứa cam kết lợi nhuận hay ứng dụng yêu cầu nhập cụm từ khôi phục ví gần như chắc chắn là lừa đảo.',
      en: 'Sustainable stablecoin yields on large protocols are usually a few per cent a year (see the table above). Offers of "1% a day", Telegram groups promising guaranteed returns or apps that ask for your recovery phrase are almost certainly scams.',
      zh: '大型协议上的稳定币可持续收益通常每年只有几个百分点（见上表）。"日息 1%"、承诺保本收益的 Telegram 群或要求输入助记词的应用几乎都是骗局。',
    },
  },
];

export const GLOSSARY: { term: string; body: Tri }[] = [
  {
    term: 'TVL',
    body: {
      vi: 'Total Value Locked: tổng giá trị tài sản người dùng gửi vào hợp đồng thông minh của một giao thức hoặc một chuỗi, tính theo giá thị trường. TVL tăng khi có thêm tiền gửi hoặc khi giá token tăng.',
      en: 'Total Value Locked: the market value of assets users have deposited in a protocol or chain\'s smart contracts. It rises with new deposits or when token prices rise.',
      zh: '总锁仓价值：用户存入某协议或某条链智能合约中的资产按市价计算的总值。新增存款或代币价格上涨都会推高 TVL。',
    },
  },
  {
    term: 'DEX',
    body: {
      vi: 'Sàn giao dịch phi tập trung: người dùng hoán đổi token trực tiếp từ ví qua bể thanh khoản, không cần tài khoản hay bên giữ tiền trung gian.',
      en: 'Decentralised exchange: users swap tokens straight from their wallet through liquidity pools, with no account or custodian.',
      zh: '去中心化交易所：用户直接从钱包通过流动性池兑换代币，无需开户或托管方。',
    },
  },
  {
    term: 'Stablecoin',
    body: {
      vi: 'Token giữ giá ổn định quanh 1 USD, được bảo chứng bằng tiền gửi và trái phiếu (USDT, USDC) hoặc bằng tài sản mã hóa thế chấp vượt mức (DAI, USDS). Rủi ro chính là mất neo khi tài sản bảo chứng có vấn đề.',
      en: 'A token held near $1, backed by cash and Treasuries (USDT, USDC) or over-collateralised crypto (DAI, USDS). The main risk is a de-peg when the backing fails.',
      zh: '价格稳定在 1 美元附近的代币，由现金与国债（USDT、USDC）或超额抵押的加密资产（DAI、USDS）支撑。主要风险是支撑资产出问题导致脱锚。',
    },
  },
  {
    term: 'APY',
    body: {
      vi: 'Lợi suất năm có tính lãi kép. Trên DeFi, APY gồm phần gốc từ phí và lãi vay (base) và phần thưởng bằng token (reward); phần thưởng thường giảm nhanh.',
      en: 'Annual percentage yield with compounding. In DeFi it combines a base part from fees and interest with token rewards, which usually fade quickly.',
      zh: '计入复利的年化收益率。DeFi 中由手续费与利息构成的基础收益和代币奖励组成，奖励部分通常下降很快。',
    },
  },
  {
    term: 'Liquid staking',
    body: {
      vi: 'Gửi ETH, SOL… để tham gia bảo mật mạng và nhận token đại diện (như stETH) vẫn dùng được trong DeFi. Đây là nhóm có TVL lớn nhất cùng với cho vay.',
      en: 'Staking ETH, SOL and others to secure the network while receiving a tradable receipt token (such as stETH). It is one of the two largest DeFi categories with lending.',
      zh: '质押 ETH、SOL 等以保护网络，同时获得可在 DeFi 中使用的凭证代币（如 stETH）。与借贷并列为 TVL 最大的类别。',
    },
  },
  {
    term: 'Gas',
    body: {
      vi: 'Phí trả cho mạng để xử lý giao dịch. Trên Ethereum, phí = lượng gas × giá gas (gwei); 1 gwei = 0,000000001 ETH. Chuyển ETH tốn 21.000 gas, hoán đổi trên DEX khoảng 150.000 gas.',
      en: 'The fee paid to the network to process a transaction. On Ethereum, fee = gas used × gas price (gwei); 1 gwei = 0.000000001 ETH. An ETH transfer uses 21,000 gas, a DEX swap about 150,000.',
      zh: '为网络处理交易支付的费用。以太坊上费用 = 消耗 gas × gas 价格 (gwei)；1 gwei = 0.000000001 ETH。转账 ETH 消耗 21,000 gas，DEX 兑换约 150,000 gas。',
    },
  },
  {
    term: 'Impermanent loss',
    body: {
      vi: 'Tổn thất tạm thời của người cung cấp thanh khoản khi giá hai token trong bể lệch nhau so với lúc gửi. Giá lệch 2 lần làm mất khoảng 5,7% so với giữ nguyên token.',
      en: 'The shortfall a liquidity provider suffers when the two pooled tokens move apart in price. A 2x move costs about 5.7% against simply holding.',
      zh: '流动性提供者在池中两种代币价格相对变化时遭受的损失。价格变动 2 倍约损失 5.7%（相较于单纯持有）。',
    },
  },
  {
    term: 'RWA',
    body: {
      vi: 'Tài sản thực được mã hóa trên blockchain như trái phiếu chính phủ Mỹ, quỹ tiền tệ, vàng. Đây là nhóm DeFi tăng nhanh và là nguồn lợi suất của nhiều stablecoin.',
      en: 'Real-world assets tokenised on-chain, such as US Treasuries, money-market funds and gold. A fast-growing DeFi category and the yield source behind many stablecoins.',
      zh: '在链上代币化的现实世界资产，如美国国债、货币基金与黄金。增长迅速，也是许多稳定币的收益来源。',
    },
  },
];

export function buildDefiFaq(lang: DefiLang, d: DefiFaqInput): DefiFaqItem[] {
  const usd = (v: number, dec = 2) => formatUsdCompact(v, lang, dec);
  const vnd = (v: number) => formatVndCompact(v, d.usdVnd, lang);
  const pct = (v: number | null, dec = 1) => formatPct(v, lang, dec);
  const num = (v: number, dec = 1) => formatNum(v, lang, dec);
  const when = d.updatedLabel;
  const chainsTxt = d.topChains
    .slice(0, 4)
    .map((c) => `${c.name} (${num(c.share, 1)}%)`)
    .join(', ');
  const peakTxt = d.peakTvl > 0 && d.peakT ? formatDate(d.peakT, lang) : '';
  const tp = d.topProtocol;
  const cost = (v: number) => (v > 0 ? (v < 0.01 ? '< $0.01' : `$${num(v, 2)}`) : '—');
  const spread = d.stableAvgApy !== null && d.bankRate12 > 0 ? d.stableAvgApy - d.bankRate12 : null;

  if (lang === 'zh') {
    return [
      {
        q: `今天 DeFi 总锁仓量 (TVL) 是多少？`,
        a: `据 DefiLlama 数据（${when}），DeFi 总锁仓量为 ${usd(d.totalTvl)}，约合 ${vnd(d.totalTvl)}；24 小时 ${pct(d.ch1d)}，30 天 ${pct(d.ch30d)}。${peakTxt ? `历史峰值为 ${peakTxt} 的 ${usd(d.peakTvl)}，目前距峰值 ${pct(d.drawdown)}。` : ''}`,
      },
      {
        q: '哪条区块链的 DeFi 资金最多？',
        a: chainsTxt ? `按 TVL 份额排名：${chainsTxt}。份额会随代币价格和资金流动每天变化，可在下方图表中按链查看历史走势。` : '数据暂未加载。',
      },
      {
        q: '最大的 DeFi 协议是哪个？',
        a: tp ? `目前 TVL 最高的协议是 ${tp.name}（${tp.category}），锁仓 ${usd(tp.tvl)}。本页排行剔除了中心化交易所 (CEX) 储备，共统计 ${formatNum(d.protocolCount, lang, 0)} 个有锁仓的协议。` : '数据暂未加载。',
      },
      {
        q: '稳定币总供应量是多少？USDT 占多少？',
        a: d.stableTotal > 0 ? `美元稳定币总供应量为 ${usd(d.stableTotal)}（30 天 ${pct(d.stableCh30d)}），其中 USDT 约占 ${num(d.usdtShare, 1)}%。稳定币供应增加通常意味着有新资金进入加密市场。` : '数据暂未加载。',
      },
      {
        q: '在 DeFi 存稳定币的收益和越南银行存款比哪个高？',
        a: d.stableAvgApy !== null ? `锁仓 1000 万美元以上的稳定币池按 TVL 加权平均年化约 ${num(d.stableAvgApy, 2)}%，越南银行 12 个月存款平均约 ${num(d.bankRate12, 2)}%${spread !== null ? `，相差 ${num(spread, 2)} 个百分点` : ''}。但 DeFi 收益以美元计价，且承担智能合约、脱锚、汇率与法律风险，银行存款受存款保险保护，两者不能直接比较。` : '数据暂未加载。',
      },
      {
        q: '现在以太坊 gas 费是多少？',
        a: d.ethGwei > 0 ? `以太坊当前标准 gas 价格约 ${num(d.ethGwei, d.ethGwei < 1 ? 3 : 1)} gwei，转账 ETH 约 ${cost(d.ethTransferUsd)}。DEX 兑换约消耗 150,000 gas，成本约为转账的 7 倍。` : '数据暂未加载。',
      },
      {
        q: '比特币转账手续费是多少？',
        a: d.btcSatVb > 0 ? `mempool.space 建议 30 分钟内确认的费率为 ${num(d.btcSatVb, 1)} sat/vB，一笔普通 SegWit 转账（约 141 vB）约 ${cost(d.btcTxUsd)}。` : '数据暂未加载。',
      },
      {
        q: '越南人使用 DeFi 合法吗？',
        a: '越南自 2025 年 9 月起根据第 05/2025/NQ-CP 号决议试点加密资产市场，交易须通过财政部许可的机构进行，加密资产不得用于支付。境外 DeFi 应用不在许可范围内，使用者需自行承担法律与资金风险，并关注新出台的规定。',
      },
    ];
  }

  if (lang === 'en') {
    return [
      {
        q: 'What is total DeFi TVL today?',
        a: `According to DefiLlama (${when}), total value locked in DeFi is ${usd(d.totalTvl)}, about ${vnd(d.totalTvl)}: ${pct(d.ch1d)} over 24 hours and ${pct(d.ch30d)} over 30 days.${peakTxt ? ` The all-time high was ${usd(d.peakTvl)} on ${peakTxt}; TVL now sits ${pct(d.drawdown)} from that peak.` : ''}`,
      },
      {
        q: 'Which blockchain holds the most DeFi money?',
        a: chainsTxt ? `By share of TVL: ${chainsTxt}. Shares move daily with token prices and flows; the chart below shows each chain's history.` : 'Data not loaded yet.',
      },
      {
        q: 'What is the largest DeFi protocol?',
        a: tp ? `${tp.name} (${tp.category}) leads with ${usd(tp.tvl)} locked. The ranking here excludes centralised-exchange (CEX) reserves and covers ${formatNum(d.protocolCount, lang, 0)} protocols with TVL.` : 'Data not loaded yet.',
      },
      {
        q: 'How big is the stablecoin supply and how much is USDT?',
        a: d.stableTotal > 0 ? `Dollar stablecoins in circulation total ${usd(d.stableTotal)} (${pct(d.stableCh30d)} over 30 days); USDT is about ${num(d.usdtShare, 1)}% of it. Growing supply usually signals new money entering crypto.` : 'Data not loaded yet.',
      },
      {
        q: 'Do stablecoin yields beat Vietnamese bank deposits?',
        a: d.stableAvgApy !== null ? `Stablecoin pools above $10M pay a TVL-weighted average of about ${num(d.stableAvgApy, 2)}% a year, against about ${num(d.bankRate12, 2)}% for a 12-month deposit at Vietnamese banks${spread !== null ? ` (a gap of ${num(spread, 2)} points)` : ''}. DeFi yields are in dollars and carry smart-contract, de-peg, currency and legal risks, while deposits are insured, so the two are not like for like.` : 'Data not loaded yet.',
      },
      {
        q: 'What is the Ethereum gas fee right now?',
        a: d.ethGwei > 0 ? `Standard Ethereum gas is about ${num(d.ethGwei, d.ethGwei < 1 ? 3 : 1)} gwei, so an ETH transfer costs about ${cost(d.ethTransferUsd)}. A DEX swap uses about 150,000 gas, roughly seven times a transfer.` : 'Data not loaded yet.',
      },
      {
        q: 'How much does a Bitcoin transfer cost?',
        a: d.btcSatVb > 0 ? `mempool.space suggests ${num(d.btcSatVb, 1)} sat/vB to confirm within 30 minutes, about ${cost(d.btcTxUsd)} for a standard SegWit payment of roughly 141 vB.` : 'Data not loaded yet.',
      },
      {
        q: 'Is using DeFi legal in Vietnam?',
        a: 'Since September 2025 Vietnam has run a pilot crypto-asset market under Resolution 05/2025/NQ-CP: trading must go through providers licensed by the Ministry of Finance and crypto cannot be used for payment. Foreign DeFi apps are outside that licence, so users carry the legal and financial risk and should follow new rules as they appear.',
      },
    ];
  }

  return [
    {
      q: 'Tổng giá trị khóa (TVL) DeFi hôm nay là bao nhiêu?',
      a: `Theo DefiLlama (${when}), tổng giá trị khóa trong DeFi là ${usd(d.totalTvl)}, khoảng ${vnd(d.totalTvl)}; thay đổi ${pct(d.ch1d)} trong 24 giờ và ${pct(d.ch30d)} trong 30 ngày.${peakTxt ? ` Đỉnh lịch sử là ${usd(d.peakTvl)} ngày ${peakTxt}, hiện thấp hơn đỉnh ${pct(d.drawdown)}.` : ''}`,
    },
    {
      q: 'Blockchain nào có nhiều tiền DeFi nhất?',
      a: chainsTxt ? `Xếp theo thị phần TVL: ${chainsTxt}. Thị phần thay đổi hằng ngày theo giá token và dòng tiền; biểu đồ phía trên cho xem lịch sử TVL của từng chuỗi.` : 'Dữ liệu đang tải.',
    },
    {
      q: 'Giao thức DeFi lớn nhất hiện nay là gì?',
      a: tp ? `${tp.name} (${tp.category}) dẫn đầu với ${usd(tp.tvl)} đang khóa. Bảng xếp hạng trên trang này đã loại dự trữ của sàn tập trung (CEX), tính ${formatNum(d.protocolCount, lang, 0)} giao thức có TVL.` : 'Dữ liệu đang tải.',
    },
    {
      q: 'Tổng cung stablecoin là bao nhiêu, USDT chiếm bao nhiêu?',
      a: d.stableTotal > 0 ? `Tổng cung stablecoin neo USD là ${usd(d.stableTotal)} (${pct(d.stableCh30d)} trong 30 ngày), trong đó USDT chiếm khoảng ${num(d.usdtShare, 1)}%. Cung stablecoin tăng thường cho thấy có tiền mới vào thị trường tài sản mã hóa.` : 'Dữ liệu đang tải.',
    },
    {
      q: 'Gửi stablecoin trên DeFi lãi bao nhiêu, có cao hơn gửi tiết kiệm ngân hàng?',
      a: d.stableAvgApy !== null ? `Các bể stablecoin trên 10 triệu USD trả bình quân (theo TVL) khoảng ${num(d.stableAvgApy, 2)}%/năm, trong khi lãi tiết kiệm 12 tháng bình quân tại ngân hàng Việt Nam khoảng ${num(d.bankRate12, 2)}%/năm${spread !== null ? ` (chênh ${num(spread, 2)} điểm phần trăm)` : ''}. Lợi suất DeFi tính bằng USD và kèm rủi ro hợp đồng thông minh, mất neo, tỷ giá và pháp lý, còn tiền gửi ngân hàng được bảo hiểm, nên không thể so ngang hai con số.` : 'Dữ liệu đang tải.',
    },
    {
      q: 'Phí gas Ethereum hôm nay là bao nhiêu?',
      a: d.ethGwei > 0 ? `Giá gas Ethereum mức tiêu chuẩn khoảng ${num(d.ethGwei, d.ethGwei < 1 ? 3 : 1)} gwei, chuyển ETH tốn khoảng ${cost(d.ethTransferUsd)}. Hoán đổi trên DEX dùng khoảng 150.000 gas, đắt gấp chừng 7 lần một lệnh chuyển.` : 'Dữ liệu đang tải.',
    },
    {
      q: 'Phí chuyển Bitcoin hiện là bao nhiêu?',
      a: d.btcSatVb > 0 ? `mempool.space gợi ý ${num(d.btcSatVb, 1)} sat/vB để được xác nhận trong khoảng 30 phút, tức khoảng ${cost(d.btcTxUsd)} cho một giao dịch SegWit thông thường (khoảng 141 vB).` : 'Dữ liệu đang tải.',
    },
    {
      q: 'Người Việt Nam dùng DeFi có hợp pháp không?',
      a: 'Từ 9/2025 Việt Nam thí điểm thị trường tài sản mã hóa theo Nghị quyết 05/2025/NQ-CP: giao dịch phải qua tổ chức được Bộ Tài chính cấp phép và tài sản mã hóa không được dùng để thanh toán. Ứng dụng DeFi nước ngoài nằm ngoài phạm vi cấp phép, người dùng tự chịu rủi ro pháp lý và tài chính, và nên theo dõi các văn bản hướng dẫn mới.',
    },
  ];
}

export { pick };
