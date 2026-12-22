/** Bài tập tính toán: mỗi mẫu sinh số mới ở mỗi lần làm, kèm công thức gợi ý và lời giải từng bước. */
import type { SupportedLanguage } from '../../core/i18n/i18nService.ts';
import type { CoreDomain } from './practiceContent.ts';
import { rngFrom } from './practiceModels.ts';

export interface BuiltProblem {
  prompt: string;
  /** Đáp án đã làm tròn theo số chữ số yêu cầu. */
  answer: number;
  decimals: number;
  unit: string;
  hint: string;
  steps: string[];
  /** Sai lầm hay gặp. */
  trap: string;
}

type Say = (vi: string, en: string, zh: string) => string;
interface Kit {
  say: Say;
  /** Định dạng số theo ngôn ngữ. */
  f: (v: number, d?: number) => string;
  /** Số nguyên ngẫu nhiên trong [a, b], theo bước. */
  int: (a: number, b: number, step?: number) => number;
  pick: <T>(list: readonly T[]) => T;
}

type Draft = Omit<BuiltProblem, 'answer'> & { value: number };

export interface ProblemTemplate {
  id: string;
  d: CoreDomain;
  lv: 1 | 2 | 3;
  title: Record<SupportedLanguage, string>;
  lab?: string;
  build: (k: Kit) => Draft;
}

const LOCALE: Record<SupportedLanguage, string> = { vi: 'vi-VN', en: 'en-US', zh: 'zh-CN' };
const round = (v: number, d: number) => Math.round((v + Number.EPSILON) * 10 ** d) / 10 ** d;

const E: CoreDomain = 'kinh-te-so';
const B: CoreDomain = 'blockchain-tai-san-so';
const A: CoreDomain = 'ai-cong-nghe';
const M: CoreDomain = 'digital-marketing';
const R: CoreDomain = 'nghien-cuu-khoa-hoc';

export const PROBLEM_TEMPLATES: ProblemTemplate[] = [
  {
    id: 'take-rate', d: E, lv: 1, title: { vi: 'Doanh thu của sàn từ GMV', en: 'Marketplace revenue from GMV', zh: '由 GMV 计算平台收入' }, lab: '/mo-phong/marketing-sim/kinh-te-don-vi-roas-poas/',
    build: ({ say, f, int }) => {
      const gmv = int(200, 900, 10), fee = int(6, 15), ads = int(1, 4), refund = int(5, 15, 5);
      const net = gmv * (1 - refund / 100), v = (net * (fee + ads)) / 100;
      return {
        prompt: say(`Một sàn thương mại có GMV ${f(gmv)} tỷ đồng mỗi quý, ${refund}% đơn bị hoàn (không thu phí). Sàn thu hoa hồng ${fee}% và doanh thu quảng cáo bằng ${ads}% trên GMV sau hoàn. Doanh thu của sàn là bao nhiêu?`, `A marketplace has quarterly GMV of ${f(gmv)} billion dong; ${refund}% of it is refunded (no fee). It earns a ${fee}% commission plus ad revenue equal to ${ads}% of GMV after refunds. What is its revenue?`, `某电商平台季度 GMV 为 ${f(gmv)} 十亿越南盾，其中 ${refund}% 被退款（不收费）。平台按退款后 GMV 收取 ${fee}% 佣金，另有相当于其 ${ads}% 的广告收入。平台收入是多少？`),
        value: v, decimals: 1, unit: say('tỷ đồng', 'billion dong', '十亿越南盾'),
        hint: say('Doanh thu = GMV × (1 − tỷ lệ hoàn) × (hoa hồng + quảng cáo)', 'Revenue = GMV × (1 − refund rate) × (commission + ads)', '收入 = GMV ×（1 − 退款率）×（佣金 + 广告）'),
        steps: [say(`GMV sau hoàn: ${f(gmv)} × ${f(1 - refund / 100, 2)} = ${f(net, 1)}`, `GMV after refunds: ${f(gmv)} × ${f(1 - refund / 100, 2)} = ${f(net, 1)}`, `退款后 GMV：${f(gmv)} × ${f(1 - refund / 100, 2)} = ${f(net, 1)}`), say(`Tỷ lệ thu: ${fee}% + ${ads}% = ${fee + ads}%`, `Take rate: ${fee}% + ${ads}% = ${fee + ads}%`, `综合费率：${fee}% + ${ads}% = ${fee + ads}%`), `${f(net, 1)} × ${fee + ads}% = ${f(v, 1)}`],
        trap: say('Nhầm GMV với doanh thu: phần lớn GMV thuộc về người bán.', 'Mistaking GMV for revenue: most of GMV belongs to the sellers.', '把 GMV 当作收入：大部分 GMV 属于卖家。'),
      };
    },
  },
  {
    id: 'elasticity', d: E, lv: 2, title: { vi: 'Độ co giãn của cầu theo giá', en: 'Price elasticity of demand', zh: '需求价格弹性' },
    build: ({ say, f, int }) => {
      const p1 = int(80, 160, 10), p2 = p1 + int(10, 40, 10), q1 = int(500, 900, 50), q2 = q1 - int(50, 250, 25);
      const dq = (q2 - q1) / ((q1 + q2) / 2), dp = (p2 - p1) / ((p1 + p2) / 2), v = dq / dp;
      return {
        prompt: say(`Giá một gói học tăng từ ${p1} lên ${p2} nghìn đồng, lượng bán giảm từ ${q1} xuống ${q2} gói. Tính độ co giãn của cầu theo giá bằng phương pháp trung điểm (giữ dấu âm).`, `The price of a course pack rises from ${p1} to ${p2} thousand dong and sales fall from ${q1} to ${q2}. Find the price elasticity of demand with the midpoint method (keep the minus sign).`, `某课程包价格从 ${p1} 千越南盾涨到 ${p2} 千越南盾，销量从 ${q1} 降到 ${q2}。用中点法计算需求价格弹性（保留负号）。`),
        value: v, decimals: 2, unit: '',
        hint: 'E = [ΔQ / ((Q₁+Q₂)/2)] ÷ [ΔP / ((P₁+P₂)/2)]',
        steps: [`ΔQ: ${f(q2 - q1)} / ${f((q1 + q2) / 2, 1)} = ${f(dq, 4)}`, `ΔP: ${f(p2 - p1)} / ${f((p1 + p2) / 2, 1)} = ${f(dp, 4)}`, `${f(dq, 4)} / ${f(dp, 4)} = ${f(v, 2)}`, Math.abs(v) > 1 ? say('|E| > 1: cầu co giãn, tăng giá làm doanh thu giảm.', '|E| > 1: demand is elastic, so raising the price lowers revenue.', '|E| > 1：需求富有弹性，提价会降低收入。') : say('|E| < 1: cầu ít co giãn, tăng giá làm doanh thu tăng.', '|E| < 1: demand is inelastic, so raising the price lifts revenue.', '|E| < 1：需求缺乏弹性，提价会增加收入。')],
        trap: say('Đảo tử và mẫu: lượng ở trên, giá ở dưới.', 'Flipping the fraction: quantity goes on top, price below.', '分子分母颠倒：数量在上，价格在下。'),
      };
    },
  },
  {
    id: 'break-even', d: E, lv: 1, title: { vi: 'Điểm hòa vốn', en: 'Break-even point', zh: '盈亏平衡点' },
    build: ({ say, f, int }) => {
      const fixed = int(120, 480, 20), price = int(150, 300, 10), vc = int(40, 110, 5), cm = price - vc, v = Math.ceil((fixed * 1000) / cm);
      return {
        prompt: say(`Ứng dụng có chi phí cố định ${fixed} triệu đồng mỗi tháng, thu ${price} nghìn đồng một thuê bao, chi phí biến đổi ${vc} nghìn đồng một thuê bao. Cần ít nhất bao nhiêu thuê bao để hòa vốn?`, `An app has fixed costs of ${fixed} million dong a month, charges ${price} thousand dong per subscriber and has variable costs of ${vc} thousand dong each. How many subscribers are needed at least to break even?`, `某应用每月固定成本 ${fixed} 百万越南盾，每个订阅收费 ${price} 千越南盾，变动成本 ${vc} 千越南盾。至少需要多少订阅用户才能盈亏平衡？`),
        value: v, decimals: 0, unit: say('thuê bao', 'subscribers', '个订阅'),
        hint: say('Số lượng = Chi phí cố định / (Giá − Chi phí biến đổi)', 'Units = Fixed cost / (Price − Variable cost)', '数量 = 固定成本 /（价格 − 变动成本）'),
        steps: [say(`Lãi góp mỗi thuê bao: ${price} − ${vc} = ${cm} nghìn đồng`, `Contribution per subscriber: ${price} − ${vc} = ${cm} thousand dong`, `每个订阅的边际贡献：${price} − ${vc} = ${cm} 千越南盾`), `${f(fixed * 1000)} / ${cm} = ${f((fixed * 1000) / cm, 2)}`, say(`Làm tròn lên: ${f(v)}`, `Round up: ${f(v)}`, `向上取整：${f(v)}`)],
        trap: say('Quên đổi triệu sang nghìn đồng, hoặc chia cho giá thay vì lãi góp.', 'Forgetting to convert millions to thousands, or dividing by price instead of contribution.', '忘记把百万换算为千，或用价格而非边际贡献作除数。'),
      };
    },
  },
  {
    id: 'real-rate', d: E, lv: 1, title: { vi: 'Lãi suất thực (Fisher)', en: 'Real interest rate (Fisher)', zh: '实际利率（费雪）' },
    build: ({ say, f, int }) => {
      const i = int(50, 90) / 10, pi = int(20, 48) / 10, v = ((1 + i / 100) / (1 + pi / 100) - 1) * 100;
      return {
        prompt: say(`Gửi tiết kiệm lãi ${f(i, 1)}%/năm, lạm phát ${f(pi, 1)}%/năm. Lãi suất thực theo công thức Fisher chính xác là bao nhiêu phần trăm?`, `A deposit pays ${f(i, 1)}% a year while inflation is ${f(pi, 1)}%. What is the exact real rate by the Fisher equation, in per cent?`, `存款年利率 ${f(i, 1)}%，通货膨胀率 ${f(pi, 1)}%。按费雪公式精确计算的实际利率是百分之多少？`),
        value: v, decimals: 2, unit: '%', hint: '1 + r = (1 + i) / (1 + π)',
        steps: [`${f(1 + i / 100, 3)} / ${f(1 + pi / 100, 3)} = ${f((1 + i / 100) / (1 + pi / 100), 5)}`, say(`Trừ 1: ${f(v, 2)}%`, `Subtract 1: ${f(v, 2)}%`, `减去 1：${f(v, 2)}%`), say(`Cách nhẩm nhanh: ${f(i, 1)} − ${f(pi, 1)} = ${f(i - pi, 1)}%`, `Quick estimate: ${f(i, 1)} − ${f(pi, 1)} = ${f(i - pi, 1)}%`, `快速估算：${f(i, 1)} − ${f(pi, 1)} = ${f(i - pi, 1)}%`)],
        trap: say('Lấy hiệu hai tỷ lệ chỉ là gần đúng, lệch nhiều khi lạm phát cao.', 'Subtracting the rates is only an approximation and drifts when inflation is high.', '两个比率相减只是近似，通胀高时偏差很大。'),
      };
    },
  },
  {
    id: 'hhi', d: E, lv: 2, title: { vi: 'Mức tập trung thị trường HHI', en: 'HHI market concentration', zh: 'HHI 市场集中度' },
    build: ({ say, f, int }) => {
      const a = int(35, 50), b = int(20, 30), c = int(8, 14), n = 100 - a - b - c, half = n / 2, v = a * a + b * b + c * c + 2 * half * half;
      return {
        prompt: say(`Thị trường gọi xe có 5 hãng với thị phần ${a}%, ${b}%, ${c}%, ${f(half, 1)}% và ${f(half, 1)}%. Chỉ số HHI (thang 0–10.000) là bao nhiêu?`, `A ride-hailing market has 5 firms with shares of ${a}%, ${b}%, ${c}%, ${f(half, 1)}% and ${f(half, 1)}%. What is the HHI (0–10,000 scale)?`, `某网约车市场有 5 家公司，份额分别为 ${a}%、${b}%、${c}%、${f(half, 1)}% 和 ${f(half, 1)}%。HHI 指数（0–10,000）是多少？`),
        value: v, decimals: 0, unit: say('điểm', 'points', '点'), hint: 'HHI = Σ sᵢ²',
        steps: [`${a}² + ${b}² + ${c}² + 2 × ${f(half, 1)}²`, `${f(a * a)} + ${f(b * b)} + ${f(c * c)} + ${f(2 * half * half, 1)} = ${f(v, 0)}`, say('Theo hướng dẫn sáp nhập 2023 của Mỹ, trên 1.800 là tập trung cao.', 'Under the 2023 US Merger Guidelines, above 1,800 is highly concentrated.', '按美国 2023 年并购指南，高于 1,800 属高度集中。')],
        trap: say('Cộng thị phần rồi mới bình phương (luôn ra 10.000).', 'Adding the shares before squaring (always gives 10,000).', '先求和再平方（结果永远是 10,000）。'),
      };
    },
  },
  {
    id: 'amm-out', d: B, lv: 2, title: { vi: 'Đổi token trên AMM x·y = k', en: 'Swap on an x·y = k AMM', zh: '在 x·y = k AMM 上兑换' }, lab: '/mo-phong/defi-lab/amm-hoan-doi/',
    build: ({ say, f, int }) => {
      const x = int(50, 200, 10), price = int(2000, 4000, 100), y = x * price, dx = int(2, 12), eff = dx * 0.997, v = (y * eff) / (x + eff);
      return {
        prompt: say(`Bể thanh khoản có ${x} ETH và ${f(y)} USDC, phí 0,3% trừ vào lượng đưa vào. Bạn bán ${dx} ETH thì nhận được bao nhiêu USDC?`, `A pool holds ${x} ETH and ${f(y)} USDC with a 0.3% fee taken from the input. You sell ${dx} ETH. How much USDC do you receive?`, `流动性池有 ${x} ETH 和 ${f(y)} USDC，手续费 0.3% 从输入中扣除。你卖出 ${dx} ETH，可得到多少 USDC？`),
        value: v, decimals: 0, unit: 'USDC', hint: 'Δy = y · Δx′ / (x + Δx′), Δx′ = Δx × 0.997'.replace('0.997', f(0.997, 3)),
        steps: [`Δx′ = ${dx} × ${f(0.997, 3)} = ${f(eff, 3)}`, `${f(y)} × ${f(eff, 3)} / (${x} + ${f(eff, 3)}) = ${f(v, 0)}`, say(`Giá trung bình ${f(v / dx, 0)} USDC so với giá niêm yết ${f(price)}: trượt giá và phí ${f((1 - v / dx / price) * 100, 1)}%`, `Average price ${f(v / dx, 0)} USDC against a quoted ${f(price)}: slippage and fee ${f((1 - v / dx / price) * 100, 1)}%`, `平均价 ${f(v / dx, 0)} USDC，报价 ${f(price)}：滑点与手续费共 ${f((1 - v / dx / price) * 100, 1)}%`)],
        trap: say('Nhân lượng bán với giá niêm yết, bỏ qua trượt giá.', 'Multiplying the amount by the quoted price and ignoring slippage.', '直接用数量乘以报价，忽略滑点。'),
      };
    },
  },
  {
    id: 'imp-loss', d: B, lv: 3, title: { vi: 'Tổn thất tạm thời khi cấp thanh khoản', en: 'Impermanent loss for liquidity providers', zh: '流动性提供者的无常损失' }, lab: '/mo-phong/defi-lab/thanh-khoan-lp/',
    build: ({ say, f, pick }) => {
      const r = pick([1.5, 2, 2.5, 3, 4, 5]), v = (1 - (2 * Math.sqrt(r)) / (1 + r)) * 100;
      return {
        prompt: say(`Bạn góp ETH và USDC vào bể 50/50. Giá ETH tăng gấp ${f(r, 1)} lần. So với giữ nguyên hai tài sản, bạn thiệt bao nhiêu phần trăm (chưa tính phí thu được, ghi số dương)?`, `You add ETH and USDC to a 50/50 pool. ETH rises to ${f(r, 1)} times its price. Compared with simply holding both, how many per cent do you lose (before fees, as a positive number)?`, `你向 50/50 池子提供 ETH 与 USDC。ETH 价格涨至原来的 ${f(r, 1)} 倍。与单纯持有相比，你损失百分之多少（不计手续费收入，填正数）？`),
        value: v, decimals: 2, unit: '%', hint: 'IL = 1 − 2√r / (1 + r)',
        steps: [`√${f(r, 1)} = ${f(Math.sqrt(r), 4)}`, `2 × ${f(Math.sqrt(r), 4)} / ${f(1 + r, 1)} = ${f((2 * Math.sqrt(r)) / (1 + r), 4)}`, `1 − ${f((2 * Math.sqrt(r)) / (1 + r), 4)} = ${f(v, 2)}%`],
        trap: say('Nghĩ rằng chỉ mất khi giá giảm: giá tăng cũng gây tổn thất tạm thời.', 'Thinking it happens only when the price falls: a rise causes it too.', '以为只有下跌才会发生：上涨同样会造成无常损失。'),
      };
    },
  },
  {
    id: 'gas-fee', d: B, lv: 1, title: { vi: 'Phí gas theo EIP-1559', en: 'Gas fee under EIP-1559', zh: 'EIP-1559 下的 gas 费' }, lab: '/mo-phong/testnet-swap/',
    build: ({ say, f, int, pick }) => {
      const gas = pick([21000, 65000, 120000, 180000]), base = int(8, 40), tip = int(1, 4), eth = int(2000, 4500, 100), feeEth = (gas * (base + tip)) / 1e9, v = feeEth * eth;
      return {
        prompt: say(`Giao dịch dùng ${f(gas)} gas, phí cơ bản ${base} gwei, tiền boa ${tip} gwei, giá ETH ${f(eth)} USD. Phí giao dịch là bao nhiêu USD?`, `A transaction uses ${f(gas)} gas with a base fee of ${base} gwei, a tip of ${tip} gwei and ETH at ${f(eth)} USD. What is the fee in USD?`, `一笔交易消耗 ${f(gas)} gas，基础费 ${base} gwei，小费 ${tip} gwei，ETH 价格 ${f(eth)} 美元。手续费是多少美元？`),
        value: v, decimals: 2, unit: 'USD', hint: say('Phí = gas × (phí cơ bản + tiền boa); 1 ETH = 10⁹ gwei', 'Fee = gas × (base fee + tip); 1 ETH = 10⁹ gwei', '费用 = gas ×（基础费 + 小费）；1 ETH = 10⁹ gwei'),
        steps: [`${f(gas)} × (${base} + ${tip}) = ${f(gas * (base + tip))} gwei`, `/ 10⁹ = ${f(feeEth, 6)} ETH`, `× ${f(eth)} = ${f(v, 2)} USD`],
        trap: say('Đổi gwei sai bậc: 1 gwei là một phần tỷ ETH.', 'Wrong power of ten: 1 gwei is one billionth of an ETH.', '数量级换算错误：1 gwei 是 ETH 的十亿分之一。'),
      };
    },
  },
  {
    id: 'apr-apy', d: B, lv: 2, title: { vi: 'Từ APR sang APY', en: 'From APR to APY', zh: '从 APR 到 APY' }, lab: '/mo-phong/defi-lab/staking-lai-kep/',
    build: ({ say, f, int, pick }) => {
      const apr = int(6, 24), [n, vi, en, zh] = pick([[12, 'hằng tháng', 'monthly', '每月'], [52, 'hằng tuần', 'weekly', '每周'], [365, 'hằng ngày', 'daily', '每天']] as const), v = ((1 + apr / 100 / n) ** n - 1) * 100;
      return {
        prompt: say(`Gói staking trả APR ${apr}%, lãi được nhập gốc ${vi}. APY là bao nhiêu phần trăm?`, `A staking product pays an APR of ${apr}%, compounded ${en}. What is the APY in per cent?`, `某质押产品 APR 为 ${apr}%，${zh}复利一次。APY 是百分之多少？`),
        value: v, decimals: 2, unit: '%', hint: `APY = (1 + APR / n)ⁿ − 1, n = ${n}`,
        steps: [`APR / n = ${f(apr, 0)}% / ${n} = ${f(apr / n, 4)}%`, `(1 + ${f(apr / 100 / n, 6)})^${n} = ${f((1 + apr / 100 / n) ** n, 5)}`, `APY = ${f(v, 2)}%`],
        trap: say('So sánh APR của nơi này với APY của nơi khác.', 'Comparing one product’s APR with another product’s APY.', '拿一家产品的 APR 与另一家的 APY 比较。'),
      };
    },
  },
  {
    id: 'liquidation', d: B, lv: 3, title: { vi: 'Giá thanh lý khoản vay DeFi', en: 'DeFi loan liquidation price', zh: 'DeFi 贷款清算价格' }, lab: '/mo-phong/defi-lab/cho-vay-thanh-ly/',
    build: ({ say, f, int, pick }) => {
      const eth = int(4, 20), p = int(2500, 4000, 100), lt = pick([75, 80, 83]), debt = Math.round((eth * p * int(45, 62)) / 100 / 100) * 100, v = debt / ((eth * lt) / 100);
      return {
        prompt: say(`Bạn thế chấp ${eth} ETH (giá ${f(p)} USD) và vay ${f(debt)} USDC. Ngưỡng thanh lý ${lt}%. Giá ETH giảm tới mức nào thì khoản vay bắt đầu bị thanh lý?`, `You post ${eth} ETH (priced at ${f(p)} USD) and borrow ${f(debt)} USDC. The liquidation threshold is ${lt}%. At what ETH price does liquidation begin?`, `你抵押 ${eth} ETH（价格 ${f(p)} 美元）并借入 ${f(debt)} USDC，清算阈值为 ${lt}%。ETH 跌到什么价格时开始被清算？`),
        value: v, decimals: 0, unit: 'USD', hint: say('Thanh lý khi: số ETH × giá × ngưỡng = nợ', 'Liquidation when: ETH amount × price × threshold = debt', '清算条件：ETH 数量 × 价格 × 阈值 = 债务'),
        steps: [`${eth} × P × ${f(lt / 100, 2)} = ${f(debt)}`, `P = ${f(debt)} / ${f((eth * lt) / 100, 2)} = ${f(v, 0)}`, say(`Tức là ETH giảm ${f((1 - v / p) * 100, 1)}% so với hiện tại.`, `That is a ${f((1 - v / p) * 100, 1)}% fall from today’s price.`, `即 ETH 较当前价格下跌 ${f((1 - v / p) * 100, 1)}%。`)],
        trap: say('Lấy nợ chia số ETH mà quên ngưỡng thanh lý, ra mức giá thấp hơn thực tế.', 'Dividing debt by ETH and forgetting the threshold, which gives a price that is too low.', '用债务除以 ETH 数量而忘记阈值，得到的价格偏低。'),
      };
    },
  },
  {
    id: 'f1', d: A, lv: 2, title: { vi: 'F1 từ ma trận nhầm lẫn', en: 'F1 from a confusion matrix', zh: '由混淆矩阵计算 F1' }, lab: '/mo-phong/ai-data-lab/cham-diem-tin-dung-roc/',
    build: ({ say, f, int }) => {
      const tp = int(40, 90), fp = int(10, 50), fn = int(10, 60), tn = int(600, 900, 10), p = tp / (tp + fp), r = tp / (tp + fn), v = (2 * tp) / (2 * tp + fp + fn);
      return {
        prompt: say(`Mô hình phát hiện gian lận: ${tp} bắt đúng (TP), ${fp} báo nhầm (FP), ${fn} bỏ sót (FN), ${tn} bỏ qua đúng (TN). Điểm F1 là bao nhiêu?`, `A fraud detector gives ${tp} true positives, ${fp} false positives, ${fn} false negatives and ${tn} true negatives. What is the F1 score?`, `某欺诈检测模型：真阳性 ${tp}，假阳性 ${fp}，假阴性 ${fn}，真阴性 ${tn}。F1 分数是多少？`),
        value: v, decimals: 3, unit: '', hint: 'F1 = 2TP / (2TP + FP + FN)',
        steps: [`Precision = ${tp} / ${tp + fp} = ${f(p, 3)}`, `Recall = ${tp} / ${tp + fn} = ${f(r, 3)}`, `F1 = 2 × ${f(p, 3)} × ${f(r, 3)} / (${f(p, 3)} + ${f(r, 3)}) = ${f(v, 3)}`],
        trap: say('Đưa TN vào công thức: F1 cố ý bỏ qua TN.', 'Putting TN into the formula: F1 deliberately ignores it.', '把 TN 放入公式：F1 有意忽略 TN。'),
      };
    },
  },
  {
    id: 'base-rate', d: A, lv: 3, title: { vi: 'Báo động đúng hay nhầm (Bayes)', en: 'True or false alarm (Bayes)', zh: '真警报还是误报（贝叶斯）' },
    build: ({ say, f, int, pick }) => {
      const prev = pick([0.5, 1, 2, 3]), sens = int(85, 98), fpr = int(2, 8), a = (prev / 100) * (sens / 100), b = (1 - prev / 100) * (fpr / 100), v = (a / (a + b)) * 100;
      return {
        prompt: say(`${f(prev, 1)}% giao dịch là gian lận. Hệ thống bắt được ${sens}% giao dịch gian lận nhưng cũng báo nhầm ${fpr}% giao dịch bình thường. Khi hệ thống báo động, xác suất đó thật sự là gian lận là bao nhiêu phần trăm?`, `${f(prev, 1)}% of transactions are fraud. A system catches ${sens}% of frauds but also flags ${fpr}% of normal ones. When it raises an alarm, what is the probability in per cent that it is really fraud?`, `${f(prev, 1)}% 的交易是欺诈。系统能识别 ${sens}% 的欺诈，但也会误报 ${fpr}% 的正常交易。当系统报警时，真正是欺诈的概率是百分之多少？`),
        value: v, decimals: 1, unit: '%', hint: 'P(F|+) = P(+|F)·P(F) / [P(+|F)·P(F) + P(+|N)·P(N)]',
        steps: [say(`Gian lận và báo động: ${f(prev, 1)}% × ${sens}% = ${f(a * 100, 3)}%`, `Fraud and flagged: ${f(prev, 1)}% × ${sens}% = ${f(a * 100, 3)}%`, `欺诈且报警：${f(prev, 1)}% × ${sens}% = ${f(a * 100, 3)}%`), say(`Bình thường và báo động: ${f(100 - prev, 1)}% × ${fpr}% = ${f(b * 100, 3)}%`, `Normal and flagged: ${f(100 - prev, 1)}% × ${fpr}% = ${f(b * 100, 3)}%`, `正常但报警：${f(100 - prev, 1)}% × ${fpr}% = ${f(b * 100, 3)}%`), `${f(a * 100, 3)} / (${f(a * 100, 3)} + ${f(b * 100, 3)}) = ${f(v, 1)}%`],
        trap: say('Lấy luôn độ nhạy làm đáp án, bỏ quên tỷ lệ nền rất thấp.', 'Answering with the sensitivity and forgetting the very low base rate.', '直接用灵敏度作答，忽略了极低的基础比率。'),
      };
    },
  },
  {
    id: 'token-cost', d: A, lv: 1, title: { vi: 'Chi phí token của trợ lý AI', en: 'Token cost of an AI assistant', zh: 'AI 助手的 token 成本' }, lab: '/mo-phong/ai-data-lab/rag-truy-hoi-chi-phi-token/',
    build: ({ say, f, int }) => {
      const q = int(500, 5000, 500), inp = int(2000, 8000, 500), out = int(200, 800, 100), pi = int(1, 5), po = pi * 5, day = (q * (inp * pi + out * po)) / 1e6, v = day * 30;
      return {
        prompt: say(`Trợ lý AI nhận ${f(q)} câu hỏi mỗi ngày, mỗi câu ${f(inp)} token vào và ${f(out)} token ra. Giá giả định: ${pi} USD một triệu token vào, ${po} USD một triệu token ra. Chi phí 30 ngày là bao nhiêu USD?`, `An assistant gets ${f(q)} questions a day, each with ${f(inp)} input and ${f(out)} output tokens. Assumed prices: ${pi} USD per million input and ${po} USD per million output tokens. What is the 30-day cost in USD?`, `AI 助手每天收到 ${f(q)} 个问题，每个问题输入 ${f(inp)}、输出 ${f(out)} token。假定价格：每百万输入 ${pi} 美元、每百万输出 ${po} 美元。30 天的成本是多少美元？`),
        value: v, decimals: 0, unit: 'USD', hint: say('Chi phí = số câu × (vào × giá vào + ra × giá ra) / 10⁶ × 30', 'Cost = questions × (input × price + output × price) / 10⁶ × 30', '成本 = 问题数 ×（输入 × 单价 + 输出 × 单价）/ 10⁶ × 30'),
        steps: [say(`Mỗi câu: (${f(inp)} × ${pi} + ${f(out)} × ${po}) / 10⁶ = ${f((inp * pi + out * po) / 1e6, 4)} USD`, `Per question: (${f(inp)} × ${pi} + ${f(out)} × ${po}) / 10⁶ = ${f((inp * pi + out * po) / 1e6, 4)} USD`, `每个问题：(${f(inp)} × ${pi} + ${f(out)} × ${po}) / 10⁶ = ${f((inp * pi + out * po) / 1e6, 4)} 美元`), say(`Mỗi ngày: × ${f(q)} = ${f(day, 2)} USD`, `Per day: × ${f(q)} = ${f(day, 2)} USD`, `每天：× ${f(q)} = ${f(day, 2)} 美元`), `× 30 = ${f(v, 0)} USD`],
        trap: say('Chỉ tính token ra: với RAG, token vào thường chiếm phần lớn chi phí.', 'Counting only output tokens: in RAG, input usually dominates the bill.', '只计算输出 token：在 RAG 中，输入往往占大部分费用。'),
      };
    },
  },
  {
    id: 'cosine', d: A, lv: 2, title: { vi: 'Độ tương tự cosine của hai vector', en: 'Cosine similarity of two vectors', zh: '两个向量的余弦相似度' }, lab: '/mo-phong/ai-data-lab/rag-truy-hoi-chi-phi-token/',
    build: ({ say, f, int }) => {
      const a = [int(1, 5), int(0, 5), int(1, 5)], b = [int(1, 5), int(1, 5), int(0, 5)], dot = a.reduce((s, x, i) => s + x * b[i], 0), na = Math.hypot(...a), nb = Math.hypot(...b), v = dot / (na * nb);
      return {
        prompt: say(`Câu hỏi có vector (${a.join('; ')}), đoạn tài liệu có vector (${b.join('; ')}). Độ tương tự cosine giữa chúng là bao nhiêu?`, `A question has the vector (${a.join('; ')}) and a passage has (${b.join('; ')}). What is their cosine similarity?`, `问题向量为 (${a.join('; ')})，文档段落向量为 (${b.join('; ')})。二者的余弦相似度是多少？`),
        value: v, decimals: 3, unit: '', hint: 'cos θ = (a · b) / (‖a‖ × ‖b‖)',
        steps: [`a · b = ${a.map((x, i) => `${x}×${b[i]}`).join(' + ')} = ${dot}`, `‖a‖ = ${f(na, 4)}, ‖b‖ = ${f(nb, 4)}`, `${dot} / ${f(na * nb, 4)} = ${f(v, 3)}`],
        trap: say('Quên chia cho độ dài: tích vô hướng lớn có thể chỉ vì vector dài.', 'Skipping the lengths: a large dot product may only mean long vectors.', '忘记除以长度：点积大可能只是因为向量长。'),
      };
    },
  },
  {
    id: 'cost-threshold', d: A, lv: 3, title: { vi: 'Ngưỡng duyệt vay theo chi phí', en: 'Cost-based approval threshold', zh: '基于成本的审批阈值' }, lab: '/mo-phong/ai-data-lab/cham-diem-tin-dung-roc/',
    build: ({ say, f, int }) => {
      const loss = int(20, 60, 5), gain = int(3, 10), v = (gain / (gain + loss)) * 100;
      return {
        prompt: say(`Cho vay người vỡ nợ lỗ ${loss} triệu đồng, cho vay người trả tốt lãi ${gain} triệu đồng. Từ chối thì không lãi không lỗ. Xác suất vỡ nợ tối đa để vẫn nên duyệt là bao nhiêu phần trăm?`, `Lending to a defaulter loses ${loss} million dong; lending to a good payer earns ${gain} million dong. Rejecting earns nothing. What is the highest default probability, in per cent, at which approval still makes sense?`, `贷给违约者亏损 ${loss} 百万越南盾，贷给守约者赚 ${gain} 百万越南盾，拒绝则不赚不亏。仍值得批准的最高违约概率是百分之多少？`),
        value: v, decimals: 1, unit: '%', hint: say('Hòa vốn khi (1 − p) × lãi = p × lỗ', 'Break-even when (1 − p) × gain = p × loss', '平衡条件：（1 − p）× 收益 = p × 损失'),
        steps: [`(1 − p) × ${gain} = p × ${loss}`, `p = ${gain} / (${gain} + ${loss})`, `p = ${f(v, 1)}%`],
        trap: say('Dùng ngưỡng 50% mặc định: chỉ đúng khi hai loại sai có chi phí bằng nhau.', 'Using the default 50% cut-off: right only when both errors cost the same.', '使用默认 50% 阈值：仅当两类错误成本相同时才正确。'),
      };
    },
  },
  {
    id: 'be-roas', d: M, lv: 1, title: { vi: 'ROAS hòa vốn', en: 'Break-even ROAS', zh: '盈亏平衡 ROAS' }, lab: '/mo-phong/marketing-sim/kinh-te-don-vi-roas-poas/',
    build: ({ say, f, int }) => {
      const price = int(200, 600, 20), cogs = Math.round(price * int(35, 50)) / 100, ship = int(15, 30, 5), fee = int(8, 14), m = price - cogs - ship - (price * fee) / 100, v = price / m;
      return {
        prompt: say(`Sản phẩm bán ${price} nghìn đồng: giá vốn ${f(cogs, 1)}, vận chuyển ${ship} (nghìn đồng), phí sàn ${fee}% giá bán. ROAS hòa vốn là bao nhiêu?`, `A product sells for ${price} thousand dong with cost of goods ${f(cogs, 1)}, shipping ${ship} (thousand dong) and a platform fee of ${fee}% of the price. What is the break-even ROAS?`, `某商品售价 ${price} 千越南盾，成本 ${f(cogs, 1)}、运费 ${ship}（千越南盾），平台费为售价的 ${fee}%。盈亏平衡 ROAS 是多少？`),
        value: v, decimals: 2, unit: '', hint: say('ROAS hòa vốn = Giá bán / Lãi góp trước quảng cáo', 'Break-even ROAS = Price / Contribution before ads', '盈亏平衡 ROAS = 售价 / 广告前边际贡献'),
        steps: [say(`Phí sàn: ${price} × ${fee}% = ${f((price * fee) / 100, 1)}`, `Platform fee: ${price} × ${fee}% = ${f((price * fee) / 100, 1)}`, `平台费：${price} × ${fee}% = ${f((price * fee) / 100, 1)}`), say(`Lãi góp: ${price} − ${f(cogs, 1)} − ${ship} − ${f((price * fee) / 100, 1)} = ${f(m, 1)}`, `Contribution: ${price} − ${f(cogs, 1)} − ${ship} − ${f((price * fee) / 100, 1)} = ${f(m, 1)}`, `边际贡献：${price} − ${f(cogs, 1)} − ${ship} − ${f((price * fee) / 100, 1)} = ${f(m, 1)}`), `${price} / ${f(m, 1)} = ${f(v, 2)}`],
        trap: say('Nghĩ ROAS trên 1 là có lãi.', 'Believing any ROAS above 1 is profitable.', '以为 ROAS 大于 1 就盈利。'),
      };
    },
  },
  {
    id: 'cpa', d: M, lv: 1, title: { vi: 'CPA từ CPM, CTR và tỷ lệ chuyển đổi', en: 'CPA from CPM, CTR and conversion rate', zh: '由 CPM、CTR 与转化率计算 CPA' },
    build: ({ say, f, int }) => {
      const cpm = int(40, 120, 5), ctr = int(8, 30) / 10, cr = int(10, 45) / 10, clicks = (1000 * ctr) / 100, orders = (clicks * cr) / 100, v = cpm / orders;
      return {
        prompt: say(`CPM ${cpm} nghìn đồng, CTR ${f(ctr, 1)}%, tỷ lệ chuyển đổi trên trang ${f(cr, 1)}%. Chi phí cho mỗi đơn hàng (CPA) là bao nhiêu nghìn đồng?`, `CPM is ${cpm} thousand dong, CTR ${f(ctr, 1)}% and the landing-page conversion rate ${f(cr, 1)}%. What is the cost per order (CPA) in thousand dong?`, `CPM 为 ${cpm} 千越南盾，CTR 为 ${f(ctr, 1)}%，落地页转化率 ${f(cr, 1)}%。每单成本（CPA）是多少千越南盾？`),
        value: v, decimals: 0, unit: say('nghìn đồng', 'thousand dong', '千越南盾'), hint: 'CPA = CPM / (1000 × CTR × CR)',
        steps: [say(`1.000 lượt hiển thị cho ${f(clicks, 1)} lượt nhấp`, `1,000 impressions give ${f(clicks, 1)} clicks`, `1,000 次展示带来 ${f(clicks, 1)} 次点击`), say(`${f(clicks, 1)} × ${f(cr, 1)}% = ${f(orders, 3)} đơn`, `${f(clicks, 1)} × ${f(cr, 1)}% = ${f(orders, 3)} orders`, `${f(clicks, 1)} × ${f(cr, 1)}% = ${f(orders, 3)} 单`), `${cpm} / ${f(orders, 3)} = ${f(v, 0)}`],
        trap: say('Quên rằng CPM là giá của 1.000 lượt hiển thị, không phải một lượt.', 'Forgetting that CPM prices 1,000 impressions, not one.', '忘记 CPM 是 1,000 次展示的价格，而非一次。'),
      };
    },
  },
  {
    id: 'ltv-cac', d: M, lv: 2, title: { vi: 'Tỷ số LTV:CAC', en: 'LTV:CAC ratio', zh: 'LTV:CAC 比率' }, lab: '/mo-phong/marketing-sim/cohort-ltv-rfm/',
    build: ({ say, f, int }) => {
      const arpu = int(120, 400, 20), gm = int(55, 85, 5), churn = int(3, 9), cac = int(600, 2000, 100), ltv = (arpu * gm) / 100 / (churn / 100), v = ltv / cac;
      return {
        prompt: say(`Thuê bao trả ${arpu} nghìn đồng mỗi tháng, biên gộp ${gm}%, tỷ lệ rời bỏ ${churn}% mỗi tháng, CAC ${f(cac)} nghìn đồng. Tỷ số LTV:CAC là bao nhiêu?`, `Subscribers pay ${arpu} thousand dong a month at a ${gm}% gross margin, monthly churn is ${churn}% and CAC is ${f(cac)} thousand dong. What is the LTV:CAC ratio?`, `订阅用户每月支付 ${arpu} 千越南盾，毛利率 ${gm}%，月流失率 ${churn}%，CAC 为 ${f(cac)} 千越南盾。LTV:CAC 是多少？`),
        value: v, decimals: 2, unit: '', hint: say('LTV = doanh thu tháng × biên gộp / tỷ lệ rời bỏ', 'LTV = monthly revenue × gross margin / churn', 'LTV = 月收入 × 毛利率 / 流失率'),
        steps: [say(`Lãi gộp mỗi tháng: ${arpu} × ${gm}% = ${f((arpu * gm) / 100, 1)}`, `Monthly gross profit: ${arpu} × ${gm}% = ${f((arpu * gm) / 100, 1)}`, `每月毛利：${arpu} × ${gm}% = ${f((arpu * gm) / 100, 1)}`), `LTV = ${f((arpu * gm) / 100, 1)} / ${f(churn / 100, 2)} = ${f(ltv, 0)}`, `${f(ltv, 0)} / ${f(cac)} = ${f(v, 2)}`],
        trap: say('Dùng doanh thu thay vì lãi gộp, làm LTV cao giả tạo.', 'Using revenue instead of gross profit, which inflates LTV.', '用收入代替毛利，虚增 LTV。'),
      };
    },
  },
  {
    id: 'ab-z', d: M, lv: 3, title: { vi: 'Trị số z của A/B test', en: 'z-score of an A/B test', zh: 'A/B 测试的 z 值' }, lab: '/mo-phong/marketing-sim/thu-nghiem-ab-email/',
    build: ({ say, f, int }) => {
      const n = int(2000, 8000, 500), ca = Math.round((n * int(30, 60)) / 1000), cb = ca + Math.round((n * int(5, 15)) / 1000), pa = ca / n, pb = cb / n, p = (ca + cb) / (2 * n), se = Math.sqrt(p * (1 - p) * (2 / n)), v = (pb - pa) / se;
      return {
        prompt: say(`Mỗi nhóm ${f(n)} người. Nhóm A có ${ca} đơn, nhóm B có ${cb} đơn. Trị số z của phép so sánh hai tỷ lệ (phương sai gộp) là bao nhiêu?`, `Each group has ${f(n)} people. Group A places ${ca} orders and group B ${cb}. What is the z-score for the difference in proportions (pooled variance)?`, `每组 ${f(n)} 人。A 组 ${ca} 单，B 组 ${cb} 单。两比例之差（合并方差）的 z 值是多少？`),
        value: v, decimals: 2, unit: '', hint: 'z = (p_B − p_A) / √[p(1 − p)(1/n + 1/n)]',
        steps: [`p_A = ${f(pa * 100, 2)}%, p_B = ${f(pb * 100, 2)}%, p = ${f(p * 100, 3)}%`, `SE = ${f(se, 5)}`, `z = ${f(pb - pa, 5)} / ${f(se, 5)} = ${f(v, 2)}`, v > 1.96 ? say('z > 1,96: có ý nghĩa ở mức 5% (hai phía).', 'z > 1.96: significant at the 5% level (two-sided).', 'z > 1.96：在 5% 水平上显著（双侧）。') : say('z < 1,96: chưa đủ bằng chứng ở mức 5% (hai phía).', 'z < 1.96: not enough evidence at the 5% level (two-sided).', 'z < 1.96：在 5% 水平上证据不足（双侧）。')],
        trap: say('Chỉ nhìn mức tăng phần trăm mà không xét sai số chuẩn.', 'Looking only at the percentage lift and ignoring the standard error.', '只看提升百分比，不考虑标准误。'),
      };
    },
  },
  {
    id: 'payback', d: M, lv: 2, title: { vi: 'Thời gian hoàn vốn CAC', en: 'CAC payback period', zh: 'CAC 回收期' },
    build: ({ say, f, int }) => {
      const spend = int(60, 300, 20), cust = int(80, 300, 10), arpu = int(150, 450, 25), gm = int(60, 80, 5), cac = (spend * 1000) / cust, v = cac / ((arpu * gm) / 100);
      return {
        prompt: say(`Chi ${spend} triệu đồng marketing thu về ${cust} khách mới. Mỗi khách trả ${arpu} nghìn đồng một tháng, biên gộp ${gm}%. Sau bao nhiêu tháng thì hoàn vốn CAC?`, `Marketing spend of ${spend} million dong brings ${cust} new customers. Each pays ${arpu} thousand dong a month at a ${gm}% gross margin. How many months does it take to recover CAC?`, `营销支出 ${spend} 百万越南盾带来 ${cust} 名新客户，每人每月支付 ${arpu} 千越南盾，毛利率 ${gm}%。多少个月可收回 CAC？`),
        value: v, decimals: 1, unit: say('tháng', 'months', '个月'), hint: say('Hoàn vốn = CAC / (doanh thu tháng × biên gộp)', 'Payback = CAC / (monthly revenue × gross margin)', '回收期 = CAC /（月收入 × 毛利率）'),
        steps: [`CAC = ${f(spend * 1000)} / ${cust} = ${f(cac, 1)}`, say(`Lãi gộp mỗi tháng: ${arpu} × ${gm}% = ${f((arpu * gm) / 100, 1)}`, `Monthly gross profit: ${arpu} × ${gm}% = ${f((arpu * gm) / 100, 1)}`, `每月毛利：${arpu} × ${gm}% = ${f((arpu * gm) / 100, 1)}`), `${f(cac, 1)} / ${f((arpu * gm) / 100, 1)} = ${f(v, 1)}`],
        trap: say('Không nhân biên gộp nên thấy hoàn vốn nhanh hơn thực tế.', 'Skipping the margin, which makes payback look faster than it is.', '没有乘以毛利率，使回收期显得更短。'),
      };
    },
  },
  {
    id: 'sample-size', d: R, lv: 2, title: { vi: 'Cỡ mẫu khảo sát (Cochran)', en: 'Survey sample size (Cochran)', zh: '调查样本量（Cochran）' }, lab: '/mo-phong/hoi-dong-khoa-hoc/co-mau-luc-thong-ke/',
    build: ({ say, f, int, pick }) => {
      const N = int(800, 6000, 100), e = pick([3, 4, 5]), n0 = (1.96 ** 2 * 0.25) / (e / 100) ** 2, v = Math.ceil(n0 / (1 + (n0 - 1) / N));
      return {
        prompt: say(`Khoa có ${f(N)} sinh viên. Cần chọn ngẫu nhiên ít nhất bao nhiêu người để ước lượng một tỷ lệ với sai số ±${e}%, độ tin cậy 95% (p = 0,5, có hiệu chỉnh tổng thể hữu hạn)?`, `A faculty has ${f(N)} students. At least how many must be sampled at random to estimate a proportion within ±${e}% at 95% confidence (p = 0.5, with finite population correction)?`, `某学院有 ${f(N)} 名学生。若以 95% 置信度、±${e}% 误差估计一个比例（p = 0.5，含有限总体校正），至少需随机抽取多少人？`),
        value: v, decimals: 0, unit: say('người', 'people', '人'), hint: 'n₀ = z²p(1 − p)/e²;  n = n₀ / [1 + (n₀ − 1)/N]',
        steps: [`n₀ = ${f(1.96, 2)}² × ${f(0.25, 2)} / ${f(e / 100, 2)}² = ${f(n0, 1)}`, `n = ${f(n0, 1)} / (1 + ${f(n0 - 1, 1)} / ${f(N)}) = ${f(n0 / (1 + (n0 - 1) / N), 1)}`, say(`Làm tròn lên: ${f(v)}`, `Round up: ${f(v)}`, `向上取整：${f(v)}`)],
        trap: say('Công thức này chỉ đúng với mẫu ngẫu nhiên, không áp cho mẫu thuận tiện.', 'The formula holds only for random samples, not for convenience samples.', '该公式仅适用于随机样本，不适用于便利样本。'),
      };
    },
  },
  {
    id: 'cr', d: R, lv: 3, title: { vi: 'Độ tin cậy tổng hợp CR', en: 'Composite reliability (CR)', zh: '组合信度 CR' }, lab: '/mo-phong/hoi-dong-khoa-hoc/thang-do-cr-ave-htmt/',
    build: ({ say, f, int }) => {
      const l = [int(62, 90), int(62, 90), int(62, 90), int(62, 90)].map((x) => x / 100), s = l.reduce((a, x) => a + x, 0), er = l.reduce((a, x) => a + 1 - x * x, 0), v = (s * s) / (s * s + er);
      return {
        prompt: say(`Thang đo có 4 biến quan sát với hệ số tải chuẩn hóa ${l.map((x) => f(x, 2)).join('; ')}. Độ tin cậy tổng hợp (CR) là bao nhiêu?`, `A scale has 4 items with standardised loadings ${l.map((x) => f(x, 2)).join('; ')}. What is its composite reliability (CR)?`, `某量表有 4 个题项，标准化载荷为 ${l.map((x) => f(x, 2)).join('; ')}。组合信度（CR）是多少？`),
        value: v, decimals: 3, unit: '', hint: 'CR = (Σλ)² / [(Σλ)² + Σ(1 − λ²)]',
        steps: [`Σλ = ${f(s, 2)}; (Σλ)² = ${f(s * s, 4)}`, `Σ(1 − λ²) = ${f(er, 4)}`, `CR = ${f(s * s, 4)} / ${f(s * s + er, 4)} = ${f(v, 3)}`],
        trap: say('Cộng bình phương hệ số tải thay vì bình phương của tổng.', 'Summing squared loadings instead of squaring the sum.', '把载荷平方后求和，而不是先求和再平方。'),
      };
    },
  },
  {
    id: 'ave', d: R, lv: 2, title: { vi: 'Phương sai trích trung bình AVE', en: 'Average variance extracted (AVE)', zh: '平均方差提取量 AVE' }, lab: '/mo-phong/hoi-dong-khoa-hoc/thang-do-cr-ave-htmt/',
    build: ({ say, f, int }) => {
      const l = [int(55, 90), int(60, 90), int(60, 90)].map((x) => x / 100), ss = l.reduce((a, x) => a + x * x, 0), v = ss / 3;
      return {
        prompt: say(`Khái niệm có 3 biến quan sát với hệ số tải ${l.map((x) => f(x, 2)).join('; ')}. AVE là bao nhiêu?`, `A construct has 3 items with loadings ${l.map((x) => f(x, 2)).join('; ')}. What is its AVE?`, `某构念有 3 个题项，载荷为 ${l.map((x) => f(x, 2)).join('; ')}。AVE 是多少？`),
        value: v, decimals: 3, unit: '', hint: 'AVE = Σλ² / k',
        steps: [`Σλ² = ${l.map((x) => f(x * x, 4)).join(' + ')} = ${f(ss, 4)}`, `/ 3 = ${f(v, 3)}`, v >= 0.5 ? say('Từ 0,5 trở lên: đạt giá trị hội tụ theo ngưỡng thường dùng.', '0.5 or more: convergent validity by the usual cut-off.', '达到 0.5 及以上：按常用阈值具有聚合效度。') : say('Dưới 0,5: chưa đạt giá trị hội tụ theo ngưỡng thường dùng.', 'Below 0.5: convergent validity not reached by the usual cut-off.', '低于 0.5：按常用阈值未达到聚合效度。')],
        trap: say('Lấy trung bình hệ số tải mà quên bình phương.', 'Averaging the loadings without squaring them.', '直接对载荷求平均而忘记平方。'),
      };
    },
  },
  {
    id: 'cohen-d', d: R, lv: 1, title: { vi: 'Quy mô tác động Cohen’s d', en: 'Cohen’s d effect size', zh: 'Cohen’s d 效应量' }, lab: '/mo-phong/hoi-dong-khoa-hoc/co-mau-luc-thong-ke/',
    build: ({ say, f, int }) => {
      const m1 = int(60, 72) / 10, m2 = m1 + int(3, 14) / 10, s1 = int(12, 20) / 10, s2 = int(12, 20) / 10, sp = Math.sqrt((s1 * s1 + s2 * s2) / 2), v = (m2 - m1) / sp;
      return {
        prompt: say(`Hai nhóm cùng cỡ mẫu. Nhóm đối chứng: điểm trung bình ${f(m1, 1)}, độ lệch chuẩn ${f(s1, 1)}. Nhóm thử nghiệm: ${f(m2, 1)} và ${f(s2, 1)}. Cohen’s d là bao nhiêu?`, `Two groups of equal size. Control: mean ${f(m1, 1)}, standard deviation ${f(s1, 1)}. Treatment: ${f(m2, 1)} and ${f(s2, 1)}. What is Cohen’s d?`, `两组样本量相同。对照组均值 ${f(m1, 1)}、标准差 ${f(s1, 1)}；实验组均值 ${f(m2, 1)}、标准差 ${f(s2, 1)}。Cohen’s d 是多少？`),
        value: v, decimals: 2, unit: '', hint: 'd = (M₂ − M₁) / √[(s₁² + s₂²)/2]',
        steps: [`s = √[(${f(s1 * s1, 2)} + ${f(s2 * s2, 2)}) / 2] = ${f(sp, 3)}`, `d = ${f(m2 - m1, 1)} / ${f(sp, 3)} = ${f(v, 2)}`, say('Mốc tham khảo của Cohen: 0,2 nhỏ; 0,5 vừa; 0,8 lớn.', 'Cohen’s rough guide: 0.2 small, 0.5 medium, 0.8 large.', 'Cohen 的参考标准：0.2 小、0.5 中、0.8 大。')],
        trap: say('Chia cho sai số chuẩn: đó là trị số t, không phải quy mô tác động.', 'Dividing by the standard error: that gives t, not an effect size.', '除以标准误：得到的是 t 值而非效应量。'),
      };
    },
  },
  {
    id: 'vif', d: R, lv: 1, title: { vi: 'Đa cộng tuyến qua VIF', en: 'Multicollinearity through VIF', zh: '用 VIF 判断多重共线性' },
    build: ({ say, f, int }) => {
      const r2 = int(40, 90) / 100, v = 1 / (1 - r2);
      return {
        prompt: say(`Hồi quy biến "niềm tin" theo các biến độc lập còn lại được R² = ${f(r2, 2)}. VIF của biến này là bao nhiêu?`, `Regressing "trust" on the other predictors gives R² = ${f(r2, 2)}. What is the VIF of this variable?`, `将"信任"对其余自变量回归得到 R² = ${f(r2, 2)}。该变量的 VIF 是多少？`),
        value: v, decimals: 2, unit: '', hint: 'VIF = 1 / (1 − R²)',
        steps: [`1 − ${f(r2, 2)} = ${f(1 - r2, 2)}`, `1 / ${f(1 - r2, 2)} = ${f(v, 2)}`, say(`Sai số chuẩn của hệ số bị phóng to ${f(Math.sqrt(v), 2)} lần.`, `The coefficient’s standard error is inflated ${f(Math.sqrt(v), 2)} times.`, `该系数的标准误被放大 ${f(Math.sqrt(v), 2)} 倍。`)],
        trap: say('Dùng R² của mô hình chính (Y theo X) thay vì của X theo các X khác.', 'Using the main model’s R² (Y on X) instead of X on the other X’s.', '误用主模型（Y 对 X）的 R²，而不是该 X 对其他 X 的 R²。'),
      };
    },
  },
];

export const templateById = (id: string): ProblemTemplate | undefined => PROBLEM_TEMPLATES.find((t) => t.id === id);

export function buildProblem(t: ProblemTemplate, seed: number, lang: SupportedLanguage): BuiltProblem {
  const rand = rngFrom(seed);
  const { value, ...rest } = t.build({
    say: (vi, en, zh) => ({ vi, en, zh })[lang],
    f: (v, d = 0) => v.toLocaleString(LOCALE[lang], { maximumFractionDigits: d }),
    int: (a, b, step = 1) => a + step * Math.floor(rand() * (Math.floor((b - a) / step) + 1)),
    pick: (list) => list[Math.floor(rand() * list.length)],
  });
  return { ...rest, answer: round(value, rest.decimals) };
}
