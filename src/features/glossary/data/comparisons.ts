/** Các cặp thuật ngữ hay bị nhầm. Mỗi hàng: [tiêu chí, bên A, bên B]. */
import type { Tri3 } from './types.ts';

export interface ComparisonSource {
  /** /tu-dien/so-sanh/<slug>/ */
  slug: string;
  a: string;
  b: string;
  /** Tên ngắn dùng trong tiêu đề. */
  na: Tri3;
  nb: Tri3;
  /** Câu trả lời ngắn cho "A khác B ở đâu?". */
  sum: Tri3;
  rows: readonly (readonly [Tri3, Tri3, Tri3])[];
}

export const COMPARISONS: ComparisonSource[] = [
  {
    slug: 'cpi-vs-core-inflation', a: 'cpi', b: 'core-inflation',
    na: ['CPI', 'CPI', 'CPI'], nb: ['Lạm phát cơ bản', 'Core inflation', '核心通胀'],
    sum: ['CPI đo giá cả giỏ hàng tiêu dùng. Lạm phát cơ bản bỏ nhóm giá biến động mạnh như thực phẩm, năng lượng để thấy xu hướng dài hơn.', 'CPI covers the whole consumer basket. Core inflation leaves out volatile items such as food and energy to show the underlying trend.', 'CPI 涵盖整个消费篮子，核心通胀剔除食品、能源等波动项以显示长期趋势。'],
    rows: [
      [['Bao gồm', 'Covers', '涵盖'], ['Toàn bộ hàng hóa, dịch vụ trong giỏ', 'Every item in the basket', '篮子中全部商品和服务'], ['Loại lương thực, thực phẩm tươi sống, năng lượng và hàng Nhà nước quản lý giá', 'Excludes fresh food, energy and state-priced items', '剔除生鲜食品、能源和国家定价项目']],
      [['Dùng khi', 'Use it for', '适用'], ['Xem chi phí sinh hoạt', 'Cost of living', '观察生活成本'], ['Đánh giá áp lực giá để điều hành lãi suất', 'Judging price pressure for interest rate policy', '判断价格压力以制定利率政策']],
      [['Độ biến động', 'Volatility', '波动'], ['Cao', 'High', '高'], ['Thấp', 'Low', '低']],
    ],
  },
  {
    slug: 'gdp-vs-gni', a: 'gdp', b: 'gni',
    na: ['GDP', 'GDP', 'GDP'], nb: ['GNI', 'GNI', 'GNI'],
    sum: ['GDP tính giá trị tạo ra trong lãnh thổ, bất kể ai làm. GNI tính thu nhập của người và doanh nghiệp trong nước, kể cả phần kiếm ở nước ngoài.', 'GDP counts value made inside the country by anyone. GNI counts income earned by its residents, including abroad.', 'GDP 计算境内创造的价值，不论由谁创造；GNI 计算本国居民的收入，包括海外所得。'],
    rows: [
      [['Căn cứ', 'Basis', '依据'], ['Lãnh thổ', 'Territory', '地域'], ['Nơi cư trú', 'Residency', '居民身份']],
      [['Lợi nhuận Samsung tại Việt Nam', 'Samsung’s profit in Vietnam', '三星在越南的利润'], ['Tính vào GDP Việt Nam', 'In Vietnam’s GDP', '计入越南 GDP'], ['Trừ khỏi GNI khi chuyển về Hàn Quốc', 'Deducted from GNI once owed abroad', '汇回韩国时从 GNI 中扣除']],
      [['Với Việt Nam', 'For Vietnam', '就越南而言'], ['Lớn hơn GNI', 'Larger than GNI', '大于 GNI'], ['Nhỏ hơn GDP vì khối FDI lớn', 'Smaller than GDP because FDI is large', '因外资占比大而小于 GDP']],
    ],
  },
  {
    slug: 'monetary-policy-vs-fiscal-policy', a: 'monetary-policy', b: 'fiscal-policy',
    na: ['Chính sách tiền tệ', 'Monetary policy', '货币政策'], nb: ['Chính sách tài khóa', 'Fiscal policy', '财政政策'],
    sum: ['Chính sách tiền tệ dùng lãi suất và lượng tiền, do ngân hàng trung ương điều hành. Chính sách tài khóa dùng thuế và chi tiêu, do Chính phủ và Quốc hội quyết định.', 'Monetary policy uses interest rates and money supply and is run by the central bank. Fiscal policy uses taxes and spending and is set by government and parliament.', '货币政策由央行通过利率和货币量调控；财政政策由政府和国会通过税收和支出决定。'],
    rows: [
      [['Ai quyết định', 'Who decides', '决策者'], ['Ngân hàng Nhà nước', 'The State Bank of Vietnam', '越南国家银行'], ['Quốc hội, Chính phủ, Bộ Tài chính', 'National Assembly, government, Ministry of Finance', '国会、政府、财政部']],
      [['Công cụ', 'Tools', '工具'], ['Lãi suất điều hành, thị trường mở, dự trữ bắt buộc, hạn mức tín dụng', 'Policy rates, open market operations, reserves, credit limits', '政策利率、公开市场、准备金、信贷额度'], ['Thuế, đầu tư công, trợ cấp', 'Taxes, public investment, subsidies', '税收、公共投资、补贴']],
      [['Tốc độ', 'Speed', '速度'], ['Ban hành nhanh, ngấm chậm', 'Quick to decide, slow to work through', '决策快、传导慢'], ['Ban hành chậm, tác động trực tiếp', 'Slow to decide, direct effect', '决策慢、作用直接']],
    ],
  },
  {
    slug: 'stock-vs-bond', a: 'stock', b: 'bond',
    na: ['Cổ phiếu', 'Stock', '股票'], nb: ['Trái phiếu', 'Bond', '债券'],
    sum: ['Mua cổ phiếu là góp vốn làm chủ một phần công ty. Mua trái phiếu là cho công ty hoặc nhà nước vay tiền.', 'Buying a stock makes you a part owner. Buying a bond makes you a lender.', '买股票是成为公司的部分所有者，买债券则是把钱借给公司或政府。'],
    rows: [
      [['Vai trò của bạn', 'Your role', '你的身份'], ['Cổ đông', 'Shareholder', '股东'], ['Chủ nợ', 'Creditor', '债权人']],
      [['Thu nhập', 'Income', '收益'], ['Cổ tức không chắc chắn, chênh lệch giá', 'Uncertain dividends and price gains', '不确定的股息和价差'], ['Lãi định kỳ đã thỏa thuận', 'Agreed interest', '约定利息']],
      [['Khi phá sản', 'In bankruptcy', '破产时'], ['Nhận sau cùng', 'Paid last', '最后受偿'], ['Nhận trước cổ đông', 'Paid before shareholders', '先于股东受偿']],
      [['Rủi ro chính', 'Main risk', '主要风险'], ['Giá biến động mạnh', 'Large price swings', '价格波动大'], ['Vỡ nợ, lãi suất tăng làm giá giảm', 'Default, and prices fall when rates rise', '违约，利率上升导致价格下跌']],
    ],
  },
  {
    slug: 'futures-vs-options', a: 'futures', b: 'options',
    na: ['Hợp đồng tương lai', 'Futures', '期货'], nb: ['Quyền chọn', 'Options', '期权'],
    sum: ['Hợp đồng tương lai bắt buộc cả hai bên thực hiện. Quyền chọn cho người mua quyền thực hiện nhưng không bắt buộc, đổi lại phải trả phí.', 'Futures oblige both sides. Options give the buyer a right, not a duty, in exchange for a premium.', '期货对双方均有义务；期权赋予买方权利而非义务，代价是支付权利金。'],
    rows: [
      [['Nghĩa vụ', 'Obligation', '义务'], ['Cả hai bên', 'Both sides', '双方'], ['Chỉ bên bán', 'Seller only', '仅卖方']],
      [['Trả trước', 'Paid up front', '前期支付'], ['Ký quỹ, hoàn lại được', 'Margin, refundable', '保证金，可退还'], ['Phí quyền chọn, mất luôn', 'Premium, not refundable', '权利金，不可退还']],
      [['Lỗ tối đa của người mua', 'Buyer’s maximum loss', '买方最大亏损'], ['Có thể lớn hơn tiền ký quỹ', 'Can exceed the margin', '可能超过保证金'], ['Bằng phí đã trả', 'The premium paid', '已付权利金']],
    ],
  },
  {
    slug: 'technical-analysis-vs-fundamental-analysis', a: 'technical-analysis', b: 'fundamental-analysis',
    na: ['Phân tích kỹ thuật', 'Technical analysis', '技术分析'], nb: ['Phân tích cơ bản', 'Fundamental analysis', '基本面分析'],
    sum: ['Phân tích kỹ thuật đọc giá và khối lượng để đoán xu hướng. Phân tích cơ bản đọc báo cáo tài chính và ngành để ước tính giá trị doanh nghiệp.', 'Technical analysis reads price and volume to judge trends. Fundamental analysis reads accounts and industry to estimate a company’s value.', '技术分析通过价格和成交量判断趋势；基本面分析通过财报和行业估算企业价值。'],
    rows: [
      [['Câu hỏi', 'Question', '问题'], ['Khi nào mua bán?', 'When to trade?', '何时买卖？'], ['Mua cái gì, giá bao nhiêu là hợp lý?', 'What to buy and at what price?', '买什么、什么价格合理？']],
      [['Dữ liệu', 'Data', '数据'], ['Biểu đồ giá, khối lượng', 'Price and volume charts', '价格与成交量图表'], ['Báo cáo tài chính, ngành, vĩ mô', 'Accounts, industry, macro', '财报、行业、宏观']],
      [['Thời hạn', 'Horizon', '期限'], ['Ngày tới tháng', 'Days to months', '数日至数月'], ['Nhiều năm', 'Years', '数年']],
    ],
  },
  {
    slug: 'adverse-selection-vs-moral-hazard', a: 'adverse-selection', b: 'moral-hazard',
    na: ['Lựa chọn bất lợi', 'Adverse selection', '逆向选择'], nb: ['Rủi ro đạo đức', 'Moral hazard', '道德风险'],
    sum: ['Lựa chọn bất lợi xảy ra trước khi ký, vì một bên giấu đặc điểm của mình. Rủi ro đạo đức xảy ra sau khi ký, vì một bên thay đổi hành vi.', 'Adverse selection happens before the deal, when one side hides what it is. Moral hazard happens after, when one side changes how it acts.', '逆向选择发生在签约前，一方隐瞒自身特征；道德风险发生在签约后，一方改变行为。'],
    rows: [
      [['Thời điểm', 'Timing', '时间'], ['Trước giao dịch', 'Before the deal', '交易前'], ['Sau giao dịch', 'After the deal', '交易后']],
      [['Thông tin bị giấu', 'What is hidden', '隐藏内容'], ['Đặc điểm', 'Characteristics', '特征'], ['Hành động', 'Actions', '行为']],
      [['Ví dụ bảo hiểm', 'Insurance example', '保险示例'], ['Người bệnh tích cực mua bảo hiểm hơn', 'Sicker people buy more insurance', '患病者更积极投保'], ['Có bảo hiểm rồi thì bớt giữ gìn', 'Once insured, people take less care', '投保后变得不谨慎']],
      [['Cách giảm', 'Remedy', '对策'], ['Sàng lọc, phát tín hiệu', 'Screening, signalling', '筛选、发送信号'], ['Giám sát, đồng chi trả', 'Monitoring, co-payment', '监督、共同支付']],
    ],
  },
  {
    slug: 'proof-of-work-vs-proof-of-stake', a: 'pow-proof-of-work', b: 'pos-proof-of-stake',
    na: ['PoW', 'PoW', 'PoW'], nb: ['PoS', 'PoS', 'PoS'],
    sum: ['PoW bảo vệ mạng bằng điện và máy tính. PoS bảo vệ mạng bằng tiền đặt cọc, nên tốn rất ít điện.', 'PoW secures a network with electricity and hardware. PoS secures it with staked coins, so it uses little energy.', 'PoW 以电力和硬件保障网络，PoS 以质押代币保障网络，因此能耗很低。'],
    rows: [
      [['Chọn người tạo khối', 'Who makes the block', '出块者'], ['Ai giải bài toán băm trước', 'First to solve the hash puzzle', '先解出哈希难题者'], ['Ngẫu nhiên theo lượng đặt cọc', 'Random, weighted by stake', '按质押量随机选择']],
      [['Muốn tấn công', 'To attack', '攻击成本'], ['Hơn 50% sức tính toán', 'Over 50% of computing power', '超过 50% 算力'], ['Từ một phần ba tới hơn một nửa lượng đặt cọc, tùy giao thức', 'A third to over half of the stake, depending on the protocol', '三分之一至一半以上质押量，视协议而定']],
      [['Năng lượng', 'Energy', '能耗'], ['Rất cao', 'Very high', '很高'], ['Rất thấp', 'Very low', '很低']],
      [['Ví dụ', 'Examples', '示例'], ['Bitcoin', 'Bitcoin', '比特币'], ['Ethereum, Cardano, Solana', 'Ethereum, Cardano, Solana', '以太坊、Cardano、Solana']],
    ],
  },
  {
    slug: 'utxo-vs-account-model', a: 'utxo-unspent-transaction-output', b: 'account-based-model',
    na: ['UTXO', 'UTXO', 'UTXO'], nb: ['Mô hình tài khoản', 'Account model', '账户模型'],
    sum: ['UTXO giống tiền mặt: tiêu trọn tờ rồi nhận tiền thối. Mô hình tài khoản giống ngân hàng: cộng trừ số dư.', 'UTXO works like cash: spend a whole note and get change. The account model works like a bank: add and subtract a balance.', 'UTXO 像现金：花掉整张并找零；账户模型像银行：直接加减余额。'],
    rows: [
      [['Số dư', 'Balance', '余额'], ['Tổng các khoản chưa tiêu', 'Sum of unspent outputs', '未花费输出之和'], ['Một con số trên sổ cái', 'One number on the ledger', '账本上的一个数字']],
      [['Xử lý song song', 'Parallel processing', '并行处理'], ['Dễ', 'Easy', '容易'], ['Khó hơn vì dùng chung trạng thái', 'Harder because state is shared', '因共享状态而较难']],
      [['Viết hợp đồng', 'Writing contracts', '编写合约'], ['Cần thiết kế khác quen thuộc', 'Needs a different design', '需要不同设计思路'], ['Quen thuộc với lập trình viên', 'Familiar to developers', '开发者更熟悉']],
      [['Mạng dùng', 'Used by', '采用者'], ['Bitcoin, Cardano (EUTXO)', 'Bitcoin, Cardano (EUTXO)', '比特币、Cardano（EUTXO）'], ['Ethereum, BNB Chain', 'Ethereum, BNB Chain', '以太坊、BNB Chain']],
    ],
  },
  {
    slug: 'hot-wallet-vs-cold-wallet', a: 'hot-wallet', b: 'cold-wallet',
    na: ['Ví nóng', 'Hot wallet', '热钱包'], nb: ['Ví lạnh', 'Cold wallet', '冷钱包'],
    sum: ['Ví nóng kết nối internet, tiện dùng hằng ngày. Ví lạnh giữ khóa ngoại tuyến, hợp với số tiền lớn.', 'A hot wallet is online and handy for daily use. A cold wallet keeps keys offline and suits larger sums.', '热钱包联网，便于日常使用；冷钱包离线保管密钥，适合大额资金。'],
    rows: [
      [['Rủi ro chính', 'Main risk', '主要风险'], ['Mã độc, trang giả', 'Malware, fake sites', '恶意软件、钓鱼网站'], ['Mất thiết bị và cụm từ khôi phục', 'Losing the device and the phrase', '设备和助记词丢失']],
      [['Tốc độ dùng', 'Convenience', '便利性'], ['Nhanh', 'Fast', '快'], ['Chậm hơn một bước', 'One more step', '多一步操作']],
      [['Nên giữ', 'Keep there', '适合存放'], ['Số tiền dùng trong tuần', 'What you use this week', '近期使用的金额'], ['Khoản tích lũy dài hạn', 'Long-term savings', '长期积累']],
    ],
  },
  {
    slug: 'cbdc-vs-stablecoin', a: 'cbdc-central-bank-digital-currency', b: 'stablecoin',
    na: ['CBDC', 'CBDC', 'CBDC'], nb: ['Stablecoin', 'Stablecoin', '稳定币'],
    sum: ['CBDC là tiền số do ngân hàng trung ương phát hành và bảo đảm. Stablecoin do công ty hoặc giao thức phát hành, giá trị phụ thuộc vào tài sản bảo chứng.', 'A CBDC is digital money issued and backed by a central bank. A stablecoin comes from a company or protocol and depends on its reserves.', 'CBDC 由央行发行和担保；稳定币由公司或协议发行，价值取决于储备资产。'],
    rows: [
      [['Bên phát hành', 'Issuer', '发行方'], ['Ngân hàng trung ương', 'Central bank', '中央银行'], ['Công ty, giao thức', 'Company or protocol', '公司或协议']],
      [['Là nghĩa vụ nợ của', 'A claim on', '债务方'], ['Nhà nước', 'The state', '国家'], ['Tổ chức phát hành', 'The issuer', '发行机构']],
      [['Rủi ro mất neo', 'Risk of losing the peg', '脱锚风险'], ['Không', 'None', '无'], ['Có', 'Yes', '有']],
    ],
  },
  {
    slug: 'apr-vs-apy', a: 'apr-annual-percentage-rate', b: 'compound-interest',
    na: ['APR', 'APR', 'APR'], nb: ['APY (lãi kép)', 'APY (compounded)', 'APY（复利）'],
    sum: ['APR chưa tính lãi nhập gốc, APY đã tính. Cùng một khoản, APY luôn bằng hoặc cao hơn APR.', 'APR leaves out compounding and APY includes it. For the same product APY is always equal or higher.', 'APR 不计复利，APY 计入复利，同一产品的 APY 总是等于或高于 APR。'],
    rows: [
      [['Lãi nhập gốc', 'Compounding', '复利'], ['Không tính', 'Not included', '不计'], ['Có tính', 'Included', '计入']],
      [['12% nhập gốc hằng tháng', '12% compounded monthly', '12% 按月复利'], ['12%', '12%', '12%'], ['12,68%', '12.68%', '12.68%']],
      [['Ai hay dùng', 'Often quoted by', '常用方'], ['Bên cho vay, vì trông thấp', 'Lenders, because it looks lower', '贷方，因其显得较低'], ['Bên huy động tiền, vì trông cao', 'Deposit takers, because it looks higher', '吸储方，因其显得较高']],
    ],
  },
  {
    slug: 'rag-vs-fine-tuning', a: 'rag-retrieval-augmented-generation', b: 'fine-tuning',
    na: ['RAG', 'RAG', 'RAG'], nb: ['Tinh chỉnh', 'Fine-tuning', '微调'],
    sum: ['RAG đưa tài liệu cho mô hình đọc lúc trả lời, hợp khi cần thông tin mới có nguồn. Tinh chỉnh dạy lại mô hình, hợp khi cần đúng định dạng và giọng văn.', 'RAG hands documents to the model at answer time and suits fresh, cited facts. Fine-tuning retrains it and suits format and tone.', 'RAG 在回答时向模型提供文档，适合需要最新且有出处的信息；微调重新训练模型，适合固定格式和语气。'],
    rows: [
      [['Thay đổi mô hình', 'Changes the model', '改变模型'], ['Không', 'No', '否'], ['Có', 'Yes', '是']],
      [['Cập nhật kiến thức', 'Updating knowledge', '更新知识'], ['Thay tài liệu là xong', 'Swap the documents', '更换文档即可'], ['Phải huấn luyện lại', 'Retrain', '需重新训练']],
      [['Trích nguồn', 'Citing sources', '引用来源'], ['Được', 'Possible', '可以'], ['Khó', 'Difficult', '困难']],
      [['Nên thử trước', 'Try first', '优先尝试'], ['Có, với phần lớn doanh nghiệp', 'Yes, for most businesses', '多数企业应先尝试'], ['Khi câu lệnh và RAG chưa đủ', 'When prompts and RAG fall short', '当提示词和 RAG 不足时']],
    ],
  },
  {
    slug: 'seo-vs-geo', a: 'seo', b: 'geo-generative-engine-optimization',
    na: ['SEO', 'SEO', 'SEO'], nb: ['GEO', 'GEO', 'GEO'],
    sum: ['SEO giúp trang lên hạng trong danh sách kết quả. GEO giúp nội dung được AI trích dẫn trong câu trả lời.', 'SEO helps a page rank in a list of results. GEO helps content get cited inside an AI answer.', 'SEO 让页面在结果列表中排名靠前，GEO 让内容被 AI 答案引用。'],
    rows: [
      [['Đích đến', 'Goal', '目标'], ['Thứ hạng, lượt nhấp', 'Rankings and clicks', '排名与点击'], ['Được nhắc tên, dẫn nguồn', 'Mentions and citations', '被提及与引用']],
      [['Đơn vị tối ưu', 'Unit', '优化单位'], ['Cả trang', 'The page', '整个页面'], ['Từng đoạn trả lời', 'Each passage', '每个段落']],
      [['Cách đo', 'Measured by', '衡量'], ['Search Console, vị trí từ khóa', 'Search Console, keyword positions', 'Search Console、关键词排名'], ['Tần suất được trích trong bộ câu hỏi mẫu', 'How often you are cited across test questions', '在样本问题中被引用的频率']],
      [['Nền chung', 'Shared base', '共同基础'], ['Nội dung đúng, nhanh, có cấu trúc', 'Accurate, fast, structured content', '准确、快速、结构清晰'], ['Như SEO, thêm số liệu và nguồn dẫn', 'Same, plus figures and sources', '同 SEO，另加数据和来源']],
    ],
  },
  {
    slug: 'roas-vs-roi', a: 'roas', b: 'roi',
    na: ['ROAS', 'ROAS', 'ROAS'], nb: ['ROI', 'ROI', 'ROI'],
    sum: ['ROAS lấy doanh thu chia tiền quảng cáo. ROI lấy lợi nhuận chia toàn bộ chi phí. ROAS bằng 4 vẫn có thể lỗ.', 'ROAS is revenue over ad spend. ROI is profit over all costs. A ROAS of 4 can still lose money.', 'ROAS 是收入除以广告费，ROI 是利润除以全部成本。ROAS 为 4 仍可能亏损。'],
    rows: [
      [['Tử số', 'Top', '分子'], ['Doanh thu', 'Revenue', '收入'], ['Lợi nhuận', 'Profit', '利润']],
      [['Mẫu số', 'Bottom', '分母'], ['Chi phí quảng cáo', 'Ad spend', '广告支出'], ['Mọi chi phí', 'All costs', '全部成本']],
      [['Mức hòa vốn', 'Break-even', '盈亏平衡'], ['1 chia biên lợi nhuận gộp', '1 divided by gross margin', '1 除以毛利率'], ['0%', '0%', '0%']],
      [['Dùng để', 'Use it to', '用途'], ['So sánh chiến dịch', 'Compare campaigns', '比较广告活动'], ['Quyết định có làm tiếp không', 'Decide whether to continue', '决定是否继续']],
    ],
  },
  {
    slug: 'mediator-vs-moderator', a: 'mediating-variable', b: 'moderating-variable',
    na: ['Biến trung gian', 'Mediator', '中介变量'], nb: ['Biến điều tiết', 'Moderator', '调节变量'],
    sum: ['Biến trung gian giải thích vì sao X tác động đến Y. Biến điều tiết cho biết tác động đó mạnh hay yếu trong trường hợp nào.', 'A mediator explains why X affects Y. A moderator shows when or for whom the effect is stronger or weaker.', '中介变量解释 X 为何影响 Y，调节变量说明影响在何种情况下更强或更弱。'],
    rows: [
      [['Trả lời', 'Answers', '回答'], ['Vì sao, bằng cách nào', 'Why, how', '为什么、如何'], ['Khi nào, với ai', 'When, for whom', '何时、对谁']],
      [['Vị trí', 'Position', '位置'], ['Nằm giữa X và Y', 'Between X and Y', '位于 X 与 Y 之间'], ['Tác động lên mũi tên X tới Y', 'Acts on the X to Y arrow', '作用于 X 到 Y 的路径']],
      [['Kiểm định', 'Test', '检验'], ['Tác động gián tiếp, bootstrap', 'Indirect effect, bootstrapping', '间接效应、自助法'], ['Biến tương tác X × M', 'Interaction term X × M', '交互项 X × M']],
    ],
  },
  {
    slug: 'cronbach-alpha-vs-composite-reliability', a: 'cronbach-alpha', b: 'composite-reliability',
    na: ['Cronbach’s Alpha', 'Cronbach’s alpha', '克隆巴赫系数'], nb: ['Độ tin cậy tổng hợp', 'Composite reliability', '组合信度'],
    sum: ['Cả hai đo độ tin cậy thang đo. Alpha giả định mọi câu hỏi đóng góp như nhau, CR dùng hệ số tải thực tế nên hợp hơn với SEM.', 'Both measure scale reliability. Alpha assumes every item counts equally; CR uses actual loadings, which suits SEM better.', '两者均衡量量表信度。α 假设各题项贡献相同，CR 使用实际载荷，更适合 SEM。'],
    rows: [
      [['Giả định', 'Assumption', '假设'], ['Hệ số tải bằng nhau', 'Equal loadings', '载荷相等'], ['Hệ số tải khác nhau', 'Loadings may differ', '载荷可不同']],
      [['Trong PLS-SEM', 'In PLS-SEM', '在 PLS-SEM 中'], ['Cận dưới', 'Lower bound', '下限'], ['Cận trên', 'Upper bound', '上限']],
      [['Ngưỡng thường dùng', 'Usual threshold', '常用阈值'], ['Từ 0,7', '0.7 or more', '0.7 以上'], ['0,7 đến 0,95', '0.7 to 0.95', '0.7 至 0.95']],
    ],
  },
  {
    slug: 'p-value-vs-effect-size', a: 'p-value', b: 'effect-size',
    na: ['Giá trị p', 'p-value', 'p 值'], nb: ['Quy mô tác động', 'Effect size', '效应量'],
    sum: ['Giá trị p cho biết dữ liệu có bất ngờ hay không nếu không có tác động. Quy mô tác động cho biết tác động lớn cỡ nào. Bài báo tốt nêu cả hai.', 'The p-value shows how surprising the data are if there were no effect. The effect size shows how big the effect is. Good papers report both.', 'p 值说明若无效应数据有多出人意料，效应量说明效应有多大，好的论文两者都报告。'],
    rows: [
      [['Phụ thuộc cỡ mẫu', 'Depends on sample size', '受样本量影响'], ['Rất nhiều', 'Heavily', '很大'], ['Gần như không', 'Hardly', '几乎不']],
      [['Mẫu 100.000 người', 'With 100,000 people', '样本 10 万人'], ['Khác biệt nhỏ xíu cũng có p < 0,05', 'Even tiny differences give p < 0.05', '极小差异也会 p < 0.05'], ['Vẫn cho thấy khác biệt là nhỏ', 'Still shows the difference is small', '仍显示差异很小']],
      [['Ví dụ', 'Examples', '示例'], ['p = 0,03', 'p = 0.03', 'p = 0.03'], ['Cohen’s d = 0,5; f²; R²', 'Cohen’s d = 0.5; f²; R²', 'Cohen’s d = 0.5；f²；R²']],
    ],
  },
];
