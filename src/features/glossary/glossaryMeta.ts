/** Lĩnh vực, đường dẫn và chuyển hướng của Từ điển. Không nạp nội dung thuật ngữ. */
import type { TermDomain, Tri3 } from './data/types.ts';

export const GLOSSARY_BASE = '/tu-dien/';

export interface DomainMeta {
  id: TermDomain;
  name: Tri3;
  desc: Tri3;
  color: string;
  /** Pillar để gắn với chuyên mục bài viết. */
  pillar: string;
  /** Phòng thực hành và trang dữ liệu gần nhất: [đường dẫn, nhãn]. */
  links: readonly (readonly [string, Tri3])[];
}

export const DOMAINS: readonly DomainMeta[] = [
  {
    id: 'vi-mo', color: '#B45309', pillar: 'kinh-te-so',
    name: ['Kinh tế vĩ mô', 'Macroeconomics', '宏观经济'],
    desc: ['Lạm phát, tăng trưởng, lãi suất, tỷ giá, nợ công: những con số quyết định chính sách và túi tiền.', 'Inflation, growth, interest rates, exchange rates and public debt: the numbers behind policy and your wallet.', '通胀、增长、利率、汇率、公债：影响政策与钱包的数字。'],
    links: [['/thi-truong/vi-mo-hang-hoa/', ['Số liệu vĩ mô Việt Nam', 'Vietnam macro data', '越南宏观数据']], ['/lai-suat-ngan-hang/', ['Lãi suất ngân hàng', 'Bank interest rates', '银行利率']], ['/ty-gia-ngoai-te/', ['Tỷ giá ngoại tệ', 'Exchange rates', '外汇牌价']]],
  },
  {
    id: 'kinh-te-hoc', color: '#7C3AED', pillar: 'kinh-te-so',
    name: ['Kinh tế học & hành vi', 'Economics & behaviour', '经济学与行为'],
    desc: ['Cung cầu, cạnh tranh, thông tin bất cân xứng và cách con người thật sự ra quyết định.', 'Supply and demand, competition, unequal information and how people really decide.', '供需、竞争、信息不对称，以及人们真实的决策方式。'],
    links: [['/du-bao/', ['Thị trường dự báo', 'Prediction markets', '预测市场']], ['/luyen-tap/bai-tap-tinh-toan/', ['Bài tập tính toán', 'Calculation problems', '计算题']]],
  },
  {
    id: 'tai-chinh', color: '#047857', pillar: 'kinh-te-so',
    name: ['Tài chính & đầu tư', 'Finance & investing', '金融与投资'],
    desc: ['Cổ phiếu, trái phiếu, định giá, rủi ro và cách đọc báo cáo tài chính.', 'Stocks, bonds, valuation, risk and how to read financial statements.', '股票、债券、估值、风险与财务报表阅读。'],
    links: [['/gia-chung-khoan/', ['Bảng giá chứng khoán', 'Stock prices', '股票行情']], ['/mo-phong/san-chung-khoan/', ['Sàn chứng khoán mô phỏng', 'Paper stock exchange', '模拟股票交易所']], ['/mo-phong/san-vi-mo/', ['Phòng thí nghiệm danh mục', 'Portfolio lab', '投资组合实验室']]],
  },
  {
    id: 'kinh-te-so', color: '#146EBE', pillar: 'kinh-te-so',
    name: ['Kinh tế số', 'Digital economy', '数字经济'],
    desc: ['Nền tảng, thương mại điện tử, fintech, thanh toán số và kinh tế xanh.', 'Platforms, e-commerce, fintech, digital payments and the green economy.', '平台、电商、金融科技、数字支付与绿色经济。'],
    links: [['/kinh-te-so/', ['Bài viết Kinh tế số', 'Digital economy articles', '数字经济文章']], ['/mo-phong/kinh-te-nen-tang/', ['Phòng thí nghiệm Kinh tế nền tảng', 'Platform economics lab', '平台经济实验室']], ['/mo-phong/san-tin-chi-carbon/', ['Sàn tín chỉ carbon', 'Carbon credit exchange', '碳信用交易所']]],
  },
  {
    id: 'blockchain', color: '#0E7490', pillar: 'blockchain-tai-san-so',
    name: ['Blockchain & tài sản số', 'Blockchain & digital assets', '区块链与数字资产'],
    desc: ['Từ hàm băm, đồng thuận tới DeFi, stablecoin và tài sản thực được token hóa.', 'From hashing and consensus to DeFi, stablecoins and tokenized real-world assets.', '从哈希、共识到 DeFi、稳定币和现实资产代币化。'],
    links: [['/mo-phong/blockchain/', ['Mô phỏng blockchain', 'Blockchain simulator', '区块链模拟']], ['/mo-phong/defi-lab/', ['DeFi Lab', 'DeFi Lab', 'DeFi 实验室']], ['/gia-crypto/', ['Giá tài sản mã hóa', 'Crypto prices', '加密资产价格']]],
  },
  {
    id: 'cardano', color: '#1D4ED8', pillar: 'blockchain-tai-san-so',
    name: ['Hệ sinh thái Cardano', 'Cardano ecosystem', 'Cardano 生态'],
    desc: ['ADA, Ouroboros, EUTXO, bể đặt cọc và quản trị trên chuỗi.', 'ADA, Ouroboros, EUTXO, stake pools and on-chain governance.', 'ADA、Ouroboros、EUTXO、权益池与链上治理。'],
    links: [['/mo-phong/dao-drep/', ['Phòng thí nghiệm DAO & DRep', 'DAO & DRep lab', 'DAO 与 DRep 实验室']], ['/web3-hub/', ['Web3 Hub', 'Web3 Hub', 'Web3 Hub']]],
  },
  {
    id: 'ai', color: '#BE185D', pillar: 'ai-cong-nghe',
    name: ['AI & dữ liệu', 'AI & data', 'AI 与数据'],
    desc: ['Học máy, mô hình ngôn ngữ, RAG, tác tử và cách đánh giá mô hình.', 'Machine learning, language models, RAG, agents and model evaluation.', '机器学习、语言模型、RAG、智能体与模型评估。'],
    links: [['/mo-phong/ai-data-lab/', ['Phòng thí nghiệm AI & Dữ liệu', 'AI & Data lab', 'AI 与数据实验室']], ['/ai-skills/', ['Sàn AI Skills', 'AI Skills', 'AI Skills']]],
  },
  {
    id: 'marketing', color: '#C2410C', pillar: 'digital-marketing',
    name: ['Digital marketing', 'Digital marketing', '数字营销'],
    desc: ['SEO, GEO, quảng cáo trả phí, chuyển đổi, giá trị vòng đời khách hàng.', 'SEO, GEO, paid ads, conversion and customer lifetime value.', 'SEO、GEO、付费广告、转化与客户终身价值。'],
    links: [['/mo-phong/marketing-sim/', ['Phòng thí nghiệm Marketing', 'Marketing lab', '营销实验室']], ['/digital-marketing/', ['Bài viết Marketing', 'Marketing articles', '营销文章']]],
  },
  {
    id: 'nghien-cuu', color: '#4D7C0F', pillar: 'nghien-cuu-khoa-hoc',
    name: ['Nghiên cứu khoa học', 'Research methods', '科研方法'],
    desc: ['Giả thuyết, thang đo, PLS-SEM, giá trị p và cách tránh tạp chí săn mồi.', 'Hypotheses, scales, PLS-SEM, p-values and how to avoid predatory journals.', '假设、量表、PLS-SEM、p 值及如何避开掠夺性期刊。'],
    links: [['/mo-phong/hoi-dong-khoa-hoc/', ['Hội đồng khoa học', 'Academic review council', '学术评审会']], ['/nghien-cuu-khoa-hoc/', ['Bài viết Nghiên cứu', 'Research articles', '科研文章']]],
  },
];

export const domainMeta = (id: string): DomainMeta | undefined => DOMAINS.find((d) => d.id === id);

/** Đường dẫn cũ trùng nghĩa, chuyển về một trang duy nhất. */
export const TERM_ALIASES: Readonly<Record<string, string>> = {
  'smart-contract': 'smart-contracts',
  'eutxo-extended-utxo': 'eutxo-extended-unspent-transaction-output',
  'zero-knowledge-proof': 'zero-knowledge-proofs-zkp',
};
export const canonicalTermSlug = (slug: string): string => TERM_ALIASES[slug] ?? slug;

/** Đoạn đầu dành cho các mục, không được dùng làm thuật ngữ. */
export const RESERVED = { domain: 'linh-vuc', compare: 'so-sanh', formulas: 'cong-thuc', notebook: 'so-tay' } as const;

export const termPath = (slug: string): string => `${GLOSSARY_BASE}${slug}/`;
export const domainPath = (id: string): string => `${GLOSSARY_BASE}${RESERVED.domain}/${id}/`;
export const comparePath = (slug = ''): string => `${GLOSSARY_BASE}${RESERVED.compare}/${slug ? `${slug}/` : ''}`;
export const formulasPath = `${GLOSSARY_BASE}${RESERVED.formulas}/`;
export const notebookPath = `${GLOSSARY_BASE}${RESERVED.notebook}/`;

/** Tệp nội dung sinh bởi scripts/sync-glossary.mjs. */
export interface TermDetail {
  s: string;
  n: Tri3;
  d: TermDomain;
  star?: 1;
  def: string;
  more?: string;
  ex?: string;
  mix?: string;
  f?: string;
  /** Liên quan do biên tập chọn, rồi tới các mục trỏ ngược về đây. */
  rel: [slug: string, name: string][];
  back: [slug: string, name: string][];
  src: [label: string, url: string][];
  cmp: string[];
}
export interface ComparisonDetail {
  slug: string;
  a: string;
  b: string;
  na: string;
  nb: string;
  defA: string;
  defB: string;
  sum: string;
  rows: [string, string, string][];
}
