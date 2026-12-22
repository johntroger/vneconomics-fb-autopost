/** Máy tính nhỏ gắn với thuật ngữ. Hàm thuần, kiểm bằng tests/glossary_page.test.mjs. */
import type { Tri3 } from './data/types.ts';

export type CalcUnit = 'num' | 'pct' | 'vnd' | 'x';
export interface CalcInput {
  k: string;
  label: Tri3;
  v: number;
  unit: CalcUnit;
  min?: number;
}
export interface CalcOutput {
  label: Tri3;
  v: number;
  unit: CalcUnit;
  digits?: number;
}
export interface Calculator {
  slug: string;
  inputs: readonly CalcInput[];
  run: (x: Record<string, number>) => CalcOutput[];
}

const i = (k: string, vi: string, en: string, zh: string, v: number, unit: CalcUnit = 'num', min = 0): CalcInput => ({ k, label: [vi, en, zh], v, unit, min });
const o = (vi: string, en: string, zh: string, v: number, unit: CalcUnit = 'num', digits = 2): CalcOutput => ({ label: [vi, en, zh], v, unit, digits });

export const CALCULATORS: readonly Calculator[] = [
  {
    slug: 'real-interest-rate',
    inputs: [i('n', 'Lãi suất danh nghĩa', 'Nominal rate', '名义利率', 6, 'pct', -100), i('p', 'Lạm phát', 'Inflation', '通胀率', 3.5, 'pct', -99)],
    run: ({ n, p }) => [o('Lãi suất thực', 'Real rate', '实际利率', ((1 + n / 100) / (1 + p / 100) - 1) * 100, 'pct')],
  },
  {
    slug: 'compound-interest',
    inputs: [i('p', 'Số tiền ban đầu', 'Starting amount', '本金', 100_000_000, 'vnd'), i('r', 'Lãi suất năm', 'Annual rate', '年利率', 7, 'pct', -99), i('t', 'Số năm', 'Years', '年数', 10), i('m', 'Góp thêm mỗi tháng', 'Added each month', '每月追加', 1_000_000, 'vnd')],
    run: ({ p, r, t, m }) => {
      const g = r / 100 / 12;
      const n = Math.min(1200, Math.max(0, Math.round(t * 12)));
      const f = (1 + g) ** n;
      const end = p * f + (g === 0 ? m * n : (m * (f - 1)) / g);
      return [o('Số tiền cuối kỳ (nhập gốc hằng tháng)', 'Final amount (compounded monthly)', '期末金额（按月复利）', end, 'vnd', 0), o('Trong đó tiền lãi', 'Of which interest', '其中利息', end - p - m * n, 'vnd', 0)];
    },
  },
  {
    slug: 'apr-annual-percentage-rate',
    inputs: [i('a', 'APR', 'APR', 'APR', 12, 'pct', -99), i('n', 'Số lần nhập gốc mỗi năm', 'Compounding periods a year', '每年复利次数', 12, 'num', 1)],
    run: ({ a, n }) => [o('APY', 'APY', 'APY', ((1 + a / 100 / n) ** n - 1) * 100, 'pct', 3)],
  },
  {
    slug: 'npv',
    inputs: [i('c0', 'Vốn đầu tư ban đầu', 'Initial investment', '初始投资', 500_000_000, 'vnd'), i('c', 'Dòng tiền ròng mỗi năm', 'Net cash flow a year', '每年净现金流', 150_000_000, 'vnd', -1e15), i('t', 'Số năm', 'Years', '年数', 5), i('r', 'Suất chiết khấu', 'Discount rate', '折现率', 12, 'pct', -99)],
    run: ({ c0, c, t, r }) => {
      let v = -c0;
      for (let y = 1; y <= Math.min(200, Math.round(t)); y++) v += c / (1 + r / 100) ** y;
      return [o('NPV', 'NPV', 'NPV', v, 'vnd', 0)];
    },
  },
  {
    slug: 'cagr',
    inputs: [i('a', 'Giá trị đầu', 'Start value', '期初值', 100, 'num'), i('b', 'Giá trị cuối', 'End value', '期末值', 180, 'num'), i('t', 'Số năm', 'Years', '年数', 5, 'num')],
    run: ({ a, b, t }) => [o('CAGR', 'CAGR', 'CAGR', ((b / a) ** (1 / t) - 1) * 100, 'pct')],
  },
  {
    slug: 'pe-ratio',
    inputs: [i('p', 'Giá cổ phiếu', 'Share price', '股价', 60_000, 'vnd'), i('e', 'EPS', 'EPS', 'EPS', 4_000, 'vnd', -1e12)],
    run: ({ p, e }) => [o('P/E', 'P/E', '市盈率', p / e, 'x', 1), o('Lợi suất thu nhập (E/P)', 'Earnings yield (E/P)', '盈利收益率（E/P）', (e / p) * 100, 'pct')],
  },
  {
    slug: 'sharpe-ratio',
    inputs: [i('r', 'Lợi suất danh mục', 'Portfolio return', '组合收益率', 15, 'pct', -100), i('f', 'Lãi suất phi rủi ro', 'Risk-free rate', '无风险利率', 4, 'pct', -100), i('s', 'Độ lệch chuẩn', 'Standard deviation', '标准差', 20, 'pct')],
    run: ({ r, f, s }) => [o('Tỷ số Sharpe', 'Sharpe ratio', '夏普比率', (r - f) / s)],
  },
  {
    slug: 'capm',
    inputs: [i('f', 'Lãi suất phi rủi ro', 'Risk-free rate', '无风险利率', 4, 'pct', -100), i('b', 'Beta', 'Beta', 'Beta', 1.2, 'num', -10), i('m', 'Lợi suất thị trường kỳ vọng', 'Expected market return', '预期市场收益率', 12, 'pct', -100)],
    run: ({ f, b, m }) => [o('Lợi suất yêu cầu', 'Required return', '要求回报率', f + b * (m - f), 'pct')],
  },
  {
    slug: 'break-even-point',
    inputs: [i('f', 'Chi phí cố định', 'Fixed cost', '固定成本', 60_000_000, 'vnd'), i('p', 'Giá bán', 'Price', '单价', 35_000, 'vnd'), i('v', 'Biến phí mỗi đơn vị', 'Variable cost per unit', '单位变动成本', 15_000, 'vnd')],
    run: ({ f, p, v }) => [o('Số lượng hòa vốn', 'Units to break even', '盈亏平衡销量', p > v ? Math.ceil(f / (p - v) - 1e-9) : NaN, 'num', 0)],
  },
  {
    slug: 'price-elasticity-of-demand',
    inputs: [i('q1', 'Lượng cầu trước', 'Quantity before', '原需求量', 1000), i('q2', 'Lượng cầu sau', 'Quantity after', '新需求量', 850), i('p1', 'Giá trước', 'Price before', '原价格', 50_000, 'vnd'), i('p2', 'Giá sau', 'Price after', '新价格', 55_000, 'vnd')],
    run: ({ q1, q2, p1, p2 }) => [o('Độ co giãn (công thức trung điểm)', 'Elasticity (midpoint formula)', '弹性（中点公式）', (q2 - q1) / ((q1 + q2) / 2) / ((p2 - p1) / ((p1 + p2) / 2)))],
  },
  {
    slug: 'take-rate',
    inputs: [i('r', 'Doanh thu của sàn', 'Platform revenue', '平台收入', 12_000_000_000, 'vnd'), i('g', 'GMV', 'GMV', 'GMV', 100_000_000_000, 'vnd')],
    run: ({ r, g }) => [o('Tỷ lệ thu', 'Take rate', '抽成率', (r / g) * 100, 'pct')],
  },
  {
    slug: 'impermanent-loss',
    inputs: [i('r', 'Giá mới bằng mấy lần giá cũ', 'New price as a multiple of the old', '新价格为原价的倍数', 2, 'x')],
    run: ({ r }) => [o('Tổn thất tạm thời', 'Impermanent loss', '无常损失', ((2 * Math.sqrt(r)) / (1 + r) - 1) * 100, 'pct')],
  },
  {
    slug: 'amm-automated-market-makers',
    inputs: [i('x', 'ETH trong bể', 'ETH in the pool', '池中 ETH', 10), i('y', 'USDC trong bể', 'USDC in the pool', '池中 USDC', 30_000), i('d', 'Số ETH muốn mua', 'ETH to buy', '购买 ETH 数量', 1)],
    run: ({ x, y, d }) => {
      const pay = d < x ? (x * y) / (x - d) - y : NaN;
      return [o('USDC phải trả (chưa tính phí)', 'USDC to pay (before fees)', '应付 USDC（未含费用）', pay), o('Trượt giá so với giá niêm yết', 'Price impact against the quoted price', '相对标价的价格影响', (pay / d / (y / x) - 1) * 100, 'pct')];
    },
  },
  {
    slug: 'market-capitalization',
    inputs: [i('p', 'Giá', 'Price', '价格', 25_000, 'vnd'), i('s', 'Số lượng lưu hành', 'Circulating supply', '流通量', 1_000_000_000)],
    run: ({ p, s }) => [o('Vốn hóa', 'Market cap', '市值', p * s, 'vnd', 0)],
  },
  {
    slug: 'f1-score',
    inputs: [i('tp', 'Dương tính thật', 'True positives', '真阳性', 80), i('fp', 'Dương tính giả', 'False positives', '假阳性', 20), i('fn', 'Âm tính giả', 'False negatives', '假阴性', 40)],
    run: ({ tp, fp, fn }) => [o('Precision', 'Precision', '精确率', tp / (tp + fp), 'num', 3), o('Recall', 'Recall', '召回率', tp / (tp + fn), 'num', 3), o('F1', 'F1', 'F1', (2 * tp) / (2 * tp + fp + fn), 'num', 3)],
  },
  {
    slug: 'cpa',
    inputs: [i('m', 'CPM', 'CPM', 'CPM', 60_000, 'vnd'), i('c', 'CTR', 'CTR', 'CTR', 2, 'pct'), i('v', 'Tỷ lệ chuyển đổi', 'Conversion rate', '转化率', 3, 'pct')],
    run: ({ m, c, v }) => [o('CPC', 'CPC', 'CPC', m / 1000 / (c / 100), 'vnd', 0), o('CPA', 'CPA', 'CPA', m / 1000 / (c / 100) / (v / 100), 'vnd', 0)],
  },
  {
    slug: 'roas',
    inputs: [i('r', 'Doanh thu từ quảng cáo', 'Revenue from ads', '广告收入', 40_000_000, 'vnd'), i('c', 'Chi phí quảng cáo', 'Ad spend', '广告支出', 10_000_000, 'vnd'), i('g', 'Biên lợi nhuận gộp', 'Gross margin', '毛利率', 20, 'pct')],
    run: ({ r, c, g }) => [o('ROAS', 'ROAS', 'ROAS', r / c, 'x'), o('ROAS hòa vốn', 'Break-even ROAS', '盈亏平衡 ROAS', 100 / g, 'x'), o('Lãi gộp trừ quảng cáo', 'Gross profit after ads', '扣除广告后的毛利', (r * g) / 100 - c, 'vnd', 0)],
  },
  {
    slug: 'roi',
    inputs: [i('r', 'Doanh thu', 'Revenue', '收入', 130_000_000, 'vnd'), i('c', 'Tổng chi phí', 'Total cost', '总成本', 100_000_000, 'vnd')],
    run: ({ r, c }) => [o('ROI', 'ROI', 'ROI', ((r - c) / c) * 100, 'pct')],
  },
  {
    slug: 'customer-lifetime-value',
    inputs: [i('a', 'Doanh thu mỗi khách mỗi tháng', 'Monthly revenue per customer', '每客户月收入', 200_000, 'vnd'), i('g', 'Biên lợi nhuận gộp', 'Gross margin', '毛利率', 70, 'pct'), i('c', 'Tỷ lệ rời bỏ mỗi tháng', 'Monthly churn', '月流失率', 5, 'pct'), i('k', 'CAC', 'CAC', 'CAC', 700_000, 'vnd')],
    run: ({ a, g, c, k }) => {
      const ltv = (a * (g / 100)) / (c / 100);
      return [o('LTV', 'LTV', 'LTV', ltv, 'vnd', 0), o('LTV:CAC', 'LTV:CAC', 'LTV:CAC', ltv / k, 'x', 1), o('Số tháng hoàn vốn', 'Months to pay back', '回本月数', k / (a * (g / 100)), 'num', 1)];
    },
  },
  {
    slug: 'sample-size',
    inputs: [i('e', 'Sai số chấp nhận', 'Margin of error', '允许误差', 5, 'pct'), i('p', 'Tỷ lệ ước tính', 'Expected proportion', '预计比例', 50, 'pct'), i('n', 'Tổng thể (0 nếu rất lớn)', 'Population (0 if very large)', '总体（很大则填 0）', 0)],
    run: ({ e, p, n }) => {
      const n0 = (1.96 ** 2 * (p / 100) * (1 - p / 100)) / (e / 100) ** 2;
      return [o('Cỡ mẫu tối thiểu (tin cậy 95%)', 'Minimum sample (95% confidence)', '最小样本量（95% 置信）', Math.ceil(n > 0 ? n0 / (1 + (n0 - 1) / n) : n0), 'num', 0)];
    },
  },
  {
    slug: 'cronbach-alpha',
    inputs: [i('k', 'Số câu hỏi', 'Number of items', '题项数', 5, 'num', 2), i('s', 'Tổng phương sai từng câu', 'Sum of item variances', '各题方差之和', 4), i('t', 'Phương sai tổng điểm', 'Variance of total score', '总分方差', 11)],
    run: ({ k, s, t }) => [o('Cronbach’s Alpha', 'Cronbach’s alpha', '克隆巴赫系数', (k / (k - 1)) * (1 - s / t), 'num', 3)],
  },
  {
    slug: 'difference-in-differences',
    inputs: [i('t0', 'Nhóm tác động, trước', 'Treated, before', '处理组，前', 50, 'num', -1e12), i('t1', 'Nhóm tác động, sau', 'Treated, after', '处理组，后', 62, 'num', -1e12), i('c0', 'Nhóm đối chứng, trước', 'Control, before', '对照组，前', 48, 'num', -1e12), i('c1', 'Nhóm đối chứng, sau', 'Control, after', '对照组，后', 53, 'num', -1e12)],
    run: ({ t0, t1, c0, c1 }) => [o('Tác động ước tính', 'Estimated effect', '估计效应', t1 - t0 - (c1 - c0))],
  },
];

export const calculatorFor = (slug: string): Calculator | undefined => CALCULATORS.find((c) => c.slug === slug);
