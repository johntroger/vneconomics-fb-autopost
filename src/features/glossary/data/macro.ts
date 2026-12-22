/** Kinh tế vĩ mô. */
import type { TermSource } from './types.ts';

export const MACRO_TERMS: TermSource[] = [
  {
    s: 'inflation', en: 'Inflation', vi: 'Lạm phát', zh: '通货膨胀', star: true,
    def: [
      'Lạm phát là sự tăng lên kéo dài của mặt bằng giá chung, khiến cùng một số tiền mua được ít hàng hóa hơn trước.',
      'Inflation is a sustained rise in the general price level, so the same amount of money buys fewer goods than before.',
      '通货膨胀是指总体物价水平持续上升，同样数量的货币能买到的商品比以前少。',
    ],
    more: [
      'Có ba nguồn chính. Cầu kéo: chi tiêu tăng nhanh hơn khả năng sản xuất. Chi phí đẩy: giá xăng, điện, nguyên liệu tăng làm giá bán tăng theo. Kỳ vọng: khi mọi người tin giá sẽ tăng, họ đòi tăng lương, tăng giá trước và khiến lạm phát xảy ra thật.',
      'There are three main sources. Demand-pull: spending grows faster than output. Cost-push: dearer fuel, power or materials feed into selling prices. Expectations: when people believe prices will rise, they raise wages and prices early, which makes inflation happen.',
      '主要来源有三类。需求拉动：支出增长快于产出。成本推动：燃料、电力、原材料涨价传导到售价。预期：人们相信物价会涨，便提前要求加薪、提价，从而使通胀成真。',
    ],
    ex: [
      'Lạm phát 4%/năm nghĩa là giỏ hàng 10 triệu đồng năm nay cần 10,4 triệu đồng vào năm sau. Tiền để trong két mất khoảng 3,8% sức mua.',
      'At 4% inflation a basket that costs VND 10 million today costs VND 10.4 million next year. Cash in a drawer loses about 3.8% of its purchasing power.',
      '若年通胀率为 4%，今年价值 1,000 万越南盾的一篮子商品明年需要 1,040 万。放在抽屉里的现金约损失 3.8% 的购买力。',
    ],
    mix: [
      'Lạm phát giảm không có nghĩa là giá giảm. Từ 6% xuống 3% là giá vẫn tăng, chỉ tăng chậm hơn. Giá giảm thật sự gọi là giảm phát.',
      'Lower inflation does not mean lower prices. Going from 6% to 3% means prices still rise, only more slowly. Falling prices are called deflation.',
      '通胀率下降不等于物价下降。从 6% 降到 3%，物价仍在上涨，只是涨得更慢。物价真正下跌叫通货紧缩。',
    ],
    f: 'π = (CPI₁ − CPI₀) / CPI₀ × 100%',
    rel: ['cpi', 'core-inflation', 'deflation', 'real-interest-rate', 'monetary-policy'], src: ['mankiw', 'imf-inflation', 'nso'],
  },
  {
    s: 'cpi', en: 'CPI (Consumer Price Index)', vi: 'Chỉ số giá tiêu dùng (CPI)', zh: '消费者价格指数（CPI）', star: true,
    def: [
      'CPI là chỉ số đo mức thay đổi giá của một giỏ hàng hóa, dịch vụ mà hộ gia đình thường mua, và là thước đo lạm phát phổ biến nhất.',
      'The CPI measures how the price of a typical household basket of goods and services changes over time. It is the most widely used gauge of inflation.',
      'CPI 衡量居民家庭日常购买的一篮子商品和服务的价格变化，是最常用的通胀指标。',
    ],
    more: [
      'Cơ quan thống kê chọn giỏ hàng, gán trọng số theo tỷ trọng chi tiêu, thu thập giá hằng tháng rồi so với kỳ gốc (bằng 100). Nhóm có trọng số lớn như lương thực, thực phẩm và nhà ở kéo chỉ số mạnh hơn các nhóm khác.',
      'The statistics office picks a basket, weights each item by its share of spending, collects prices every month and compares them with a base period set to 100. Heavily weighted groups such as food and housing move the index most.',
      '统计机构选定商品篮子，按支出占比赋予权重，每月采集价格，并与设为 100 的基期比较。食品、居住等权重大的类别对指数影响最大。',
    ],
    mix: [
      'Khi đọc tin, xem kỹ CPI so với tháng trước, so với cùng kỳ hay bình quân từ đầu năm. Ba con số này khác nhau nhiều và đều được gọi tắt là "CPI tăng".',
      'When reading the news, check whether CPI is month on month, year on year or a year-to-date average. The three can differ a lot, yet headlines just say “CPI rose”.',
      '阅读新闻时要看清 CPI 是环比、同比还是年初至今平均值。三者差别可能很大，但标题往往都只写“CPI 上涨”。',
    ],
    f: ['CPI = (Chi phí giỏ hàng kỳ này) / (Chi phí giỏ hàng kỳ gốc) × 100', 'CPI = (Basket cost this period) / (Basket cost in base period) × 100', 'CPI = (本期篮子成本) / (基期篮子成本) × 100'],
    rel: ['inflation', 'core-inflation', 'ppp'], src: ['nso', 'mankiw'],
  },
  {
    s: 'core-inflation', en: 'Core inflation', vi: 'Lạm phát cơ bản', zh: '核心通胀',
    def: [
      'Lạm phát cơ bản là tốc độ tăng giá sau khi loại các nhóm biến động mạnh như lương thực, năng lượng và giá do Nhà nước quản lý, để thấy xu hướng lạm phát lâu dài.',
      'Core inflation is the rate of price increase after removing volatile items such as food, energy and administered prices, so that the lasting trend shows through.',
      '核心通胀是剔除食品、能源及政府管理价格等波动较大项目后的物价涨幅，用以反映长期趋势。',
    ],
    ex: [
      'Giá xăng tăng đột ngột làm CPI nhảy vọt trong một tháng, trong khi lạm phát cơ bản gần như đứng yên. Ngân hàng trung ương thường không vội tăng lãi suất trong trường hợp này.',
      'A fuel price jump can push CPI up sharply for a month while core inflation barely moves. Central banks usually do not rush to raise rates in that case.',
      '油价骤升可使当月 CPI 大涨，而核心通胀几乎不动。这种情况下央行通常不会急于加息。',
    ],
    rel: ['inflation', 'cpi', 'monetary-policy'], src: ['nso'],
  },
  {
    s: 'deflation', en: 'Deflation', vi: 'Giảm phát', zh: '通货紧缩',
    def: [
      'Giảm phát là sự giảm kéo dài của mặt bằng giá chung, tức là lạm phát âm.',
      'Deflation is a sustained fall in the general price level, meaning inflation is negative.',
      '通货紧缩是总体物价水平持续下降，即通胀率为负。',
    ],
    more: [
      'Giá giảm nghe có vẻ tốt nhưng dễ tạo vòng xoáy: người mua chờ rẻ hơn, doanh nghiệp bán chậm, cắt lương và việc làm, thu nhập giảm lại làm cầu yếu thêm. Gánh nặng nợ thực cũng tăng vì khoản nợ giữ nguyên trong khi thu nhập co lại.',
      'Falling prices sound good but can feed a spiral: buyers wait, sales slow, firms cut pay and jobs, and weaker income cuts demand again. Real debt burdens also grow because debts stay fixed while incomes shrink.',
      '物价下跌听起来不错，却容易形成恶性循环：买家观望、销售放缓、企业减薪裁员、收入下降又进一步削弱需求。由于债务金额不变而收入缩水，实际债务负担也会加重。',
    ],
    mix: [
      'Khác với thiểu phát (disinflation), khi giá vẫn tăng nhưng tốc độ tăng chậm lại.',
      'It differs from disinflation, where prices still rise but at a slower pace.',
      '不同于反通胀（disinflation）：后者物价仍在上涨，只是涨速放缓。',
    ],
    rel: ['inflation', 'recession', 'quantitative-easing'], src: ['mankiw'],
  },
  {
    s: 'stagflation', en: 'Stagflation', vi: 'Lạm phát đình trệ', zh: '滞胀',
    def: [
      'Lạm phát đình trệ là tình trạng lạm phát cao xảy ra cùng lúc với tăng trưởng thấp và thất nghiệp cao.',
      'Stagflation is high inflation combined with weak growth and high unemployment.',
      '滞胀是指高通胀与低增长、高失业同时出现的状态。',
    ],
    ex: [
      'Cú sốc giá dầu thập niên 1970 là ví dụ kinh điển. Ngân hàng trung ương rơi vào thế khó: tăng lãi suất thì suy thoái nặng hơn, giảm lãi suất thì lạm phát tăng thêm.',
      'The oil shocks of the 1970s are the classic case. Central banks face a dilemma: raising rates deepens the slump, while cutting them fuels inflation.',
      '20 世纪 70 年代的石油冲击是经典案例。央行进退两难：加息会加深衰退，降息则会推高通胀。',
    ],
    rel: ['inflation', 'recession', 'phillips-curve'], src: ['mankiw'],
  },
  {
    s: 'gdp', en: 'GDP (Gross Domestic Product)', vi: 'Tổng sản phẩm quốc nội (GDP)', zh: '国内生产总值（GDP）', star: true,
    def: [
      'GDP là tổng giá trị thị trường của mọi hàng hóa, dịch vụ cuối cùng được sản xuất trong lãnh thổ một nước trong một thời kỳ, thường là quý hoặc năm.',
      'GDP is the market value of all final goods and services produced within a country in a given period, usually a quarter or a year.',
      'GDP 是一国境内在一定时期（通常为一季度或一年）内生产的全部最终商品和服务的市场价值。',
    ],
    more: [
      'Có ba cách tính cho cùng một kết quả: cộng chi tiêu, cộng thu nhập, hoặc cộng giá trị tăng thêm của từng ngành. Chỉ tính hàng cuối cùng để tránh đếm trùng: giá trị bột mì đã nằm trong giá ổ bánh.',
      'Three methods give the same total: adding up spending, incomes, or the value added by each industry. Only final goods count, to avoid double counting: the flour is already in the price of the bread.',
      '三种算法结果一致：支出法、收入法、生产法（各行业增加值之和）。只计最终产品以避免重复计算：面粉的价值已包含在面包价格中。',
    ],
    ex: [
      'Điện thoại lắp ráp tại nhà máy vốn nước ngoài ở Bắc Ninh được tính vào GDP Việt Nam, vì sản xuất diễn ra trên lãnh thổ Việt Nam.',
      'Phones assembled in a foreign-owned factory in Bac Ninh count toward Vietnam’s GDP because production takes place on Vietnamese soil.',
      '外资工厂在越南北宁组装的手机计入越南 GDP，因为生产发生在越南境内。',
    ],
    mix: [
      'GDP không đo mức sống hay hạnh phúc. Nó bỏ qua việc nhà, kinh tế ngầm, bất bình đẳng và thiệt hại môi trường.',
      'GDP does not measure living standards or wellbeing. It leaves out housework, the shadow economy, inequality and environmental damage.',
      'GDP 并不衡量生活水平或幸福感，它不包括家务劳动、地下经济、不平等和环境损害。',
    ],
    f: 'GDP = C + I + G + (X − M)',
    rel: ['gni', 'gdp-per-capita', 'economic-growth', 'recession', 'fiscal-multiplier'], src: ['mankiw', 'imf-gdp', 'nso'],
  },
  {
    s: 'gni', en: 'GNI (Gross National Income)', vi: 'Tổng thu nhập quốc gia (GNI)', zh: '国民总收入（GNI）',
    def: [
      'GNI là tổng thu nhập mà cư dân và doanh nghiệp của một nước kiếm được, dù ở trong hay ngoài lãnh thổ. GNI bằng GDP cộng thu nhập nhận từ nước ngoài trừ thu nhập trả ra nước ngoài.',
      'GNI is the total income earned by a country’s residents and firms, at home or abroad. It equals GDP plus income received from abroad minus income paid abroad.',
      'GNI 是一国居民和企业在国内外获得的全部收入，等于 GDP 加上来自国外的收入，再减去支付给国外的收入。',
    ],
    ex: [
      'GNI của Việt Nam thấp hơn GDP, vì một phần lợi nhuận của doanh nghiệp vốn nước ngoài được chuyển về nước họ.',
      'Vietnam’s GNI is lower than its GDP because foreign-owned firms send part of their profits home.',
      '越南的 GNI 低于 GDP，因为外资企业会把部分利润汇回本国。',
    ],
    f: ['GNI = GDP + Thu nhập ròng từ nước ngoài', 'GNI = GDP + Net income from abroad', 'GNI = GDP + 来自国外的净收入'],
    rel: ['gdp', 'fdi', 'gdp-per-capita'], src: ['worldbank'],
  },
  {
    s: 'gdp-per-capita', en: 'GDP per capita', vi: 'GDP bình quân đầu người', zh: '人均 GDP',
    def: [
      'GDP bình quân đầu người là GDP chia cho dân số, dùng để so sánh mức sản xuất trung bình trên mỗi người giữa các nước.',
      'GDP per capita is GDP divided by population. It compares average output per person across countries.',
      '人均 GDP 等于 GDP 除以人口，用于比较各国人均产出水平。',
    ],
    mix: [
      'Đây không phải thu nhập của mỗi người. Phần lớn GDP nằm ở lợi nhuận doanh nghiệp, khấu hao và ngân sách, và con số trung bình che mất chênh lệch giàu nghèo.',
      'It is not what each person takes home. Much of GDP goes to profits, depreciation and government revenue, and an average hides inequality.',
      '它不是每个人拿到手的收入。GDP 中很大一部分是企业利润、折旧和财政收入，而且平均数会掩盖贫富差距。',
    ],
    f: ['GDP đầu người = GDP / Dân số', 'GDP per capita = GDP / Population', '人均 GDP = GDP / 人口'],
    rel: ['gdp', 'ppp', 'gini-coefficient'], src: ['worldbank', 'imf-gdp'],
  },
  {
    s: 'economic-growth', en: 'Economic growth', vi: 'Tăng trưởng kinh tế', zh: '经济增长',
    def: [
      'Tăng trưởng kinh tế là mức tăng của GDP thực (đã loại lạm phát) so với kỳ trước, thường tính theo phần trăm mỗi năm.',
      'Economic growth is the increase in real GDP, after removing inflation, over the previous period, usually stated as a yearly percentage.',
      '经济增长是剔除通胀后的实际 GDP 相对上期的增幅，通常以年百分比表示。',
    ],
    more: [
      'Về dài hạn, tăng trưởng đến từ ba nguồn: thêm lao động, thêm vốn, và năng suất nhân tố tổng hợp (TFP), tức là làm ra nhiều hơn từ cùng nguồn lực nhờ công nghệ và quản lý.',
      'In the long run growth has three sources: more labour, more capital, and total factor productivity (TFP), which means producing more from the same inputs through technology and better management.',
      '长期增长有三个来源：更多劳动力、更多资本，以及全要素生产率（TFP），即依靠技术和管理用同样投入产出更多。',
    ],
    ex: [
      'Quy tắc 70: tăng 7%/năm thì quy mô nền kinh tế gấp đôi sau khoảng 70 / 7 = 10 năm.',
      'Rule of 70: at 7% a year an economy doubles in about 70 / 7 = 10 years.',
      '70 法则：若年增长 7%，经济规模约 70 / 7 = 10 年翻一番。',
    ],
    f: 'g = (GDP₁ − GDP₀) / GDP₀ × 100%',
    rel: ['gdp', 'recession', 'business-cycle', 'compound-interest'], src: ['mankiw'],
  },
  {
    s: 'business-cycle', en: 'Business cycle', vi: 'Chu kỳ kinh tế', zh: '经济周期',
    def: [
      'Chu kỳ kinh tế là các giai đoạn mở rộng và thu hẹp nối tiếp nhau của hoạt động kinh tế quanh xu hướng tăng trưởng dài hạn.',
      'The business cycle is the alternation of expansion and contraction in economic activity around its long-run trend.',
      '经济周期是经济活动围绕长期增长趋势交替出现的扩张与收缩阶段。',
    ],
    more: [
      'Bốn giai đoạn thường gặp là phục hồi, bùng nổ (đỉnh), suy thoái và đáy. Độ dài mỗi chu kỳ không cố định, nên khó dự đoán điểm đảo chiều.',
      'The usual four phases are recovery, peak, recession and trough. Cycles vary in length, which makes turning points hard to predict.',
      '常见四个阶段为复苏、顶峰、衰退和谷底。每个周期长短不一，因此转折点很难预测。',
    ],
    rel: ['recession', 'economic-growth', 'monetary-policy', 'fiscal-policy'], src: ['mankiw'],
  },
  {
    s: 'recession', en: 'Recession', vi: 'Suy thoái kinh tế', zh: '经济衰退',
    def: [
      'Suy thoái là giai đoạn hoạt động kinh tế giảm rõ rệt trên diện rộng và kéo dài nhiều tháng, thể hiện qua sản lượng, việc làm và thu nhập.',
      'A recession is a significant, broad-based decline in economic activity lasting more than a few months, visible in output, jobs and income.',
      '经济衰退是经济活动广泛而显著的下降，持续数月以上，体现在产出、就业和收入上。',
    ],
    mix: [
      '"Hai quý liên tiếp GDP giảm" chỉ là quy tắc nhớ nhanh. Ở Mỹ, NBER xét nhiều chỉ báo chứ không chỉ GDP. Khủng hoảng (depression) là suy thoái rất sâu và rất dài.',
      '“Two consecutive quarters of falling GDP” is only a rule of thumb. In the US the NBER looks at many indicators. A depression is a very deep and long recession.',
      '“连续两个季度 GDP 下降”只是经验法则。美国 NBER 会综合多项指标判断。萧条（depression）则是极深且极长的衰退。',
    ],
    rel: ['business-cycle', 'gdp', 'unemployment-rate', 'stagflation'], src: ['nber'],
  },
  {
    s: 'unemployment-rate', en: 'Unemployment rate', vi: 'Tỷ lệ thất nghiệp', zh: '失业率',
    def: [
      'Tỷ lệ thất nghiệp là phần trăm lực lượng lao động không có việc làm, đang tìm việc và sẵn sàng làm việc.',
      'The unemployment rate is the share of the labour force that has no job, is looking for one and is available to work.',
      '失业率是劳动力中没有工作、正在找工作且可随时上岗的人所占的百分比。',
    ],
    ex: [
      'Tỷ lệ thất nghiệp ở Việt Nam thường chỉ quanh 2%, nhưng điều đó không có nghĩa là thị trường lao động khỏe mạnh: nhiều người mất việc chuyển sang bán hàng rong, chạy xe và vẫn được tính là có việc.',
      'Vietnam’s rate is usually only around 2%, but that does not prove a healthy labour market: many people who lose jobs turn to street vending or ride-hailing and still count as employed.',
      '越南失业率通常仅约 2%，但这不代表劳动力市场健康：许多失业者转做小贩或网约车司机，仍被统计为就业。',
    ],
    mix: [
      'Người đã thôi tìm việc không được tính là thất nghiệp vì họ rời khỏi lực lượng lao động. Nên đọc kèm tỷ lệ thiếu việc làm và lao động phi chính thức.',
      'People who have given up looking are not counted because they left the labour force. Read it alongside underemployment and informal work.',
      '放弃找工作的人已退出劳动力，不计入失业。应结合就业不足率和非正规就业一起看。',
    ],
    f: ['u = (Số người thất nghiệp) / (Lực lượng lao động) × 100%', 'u = (Unemployed) / (Labour force) × 100%', 'u = (失业人数) / (劳动力人数) × 100%'],
    rel: ['recession', 'phillips-curve', 'gig-economy'], src: ['nso', 'mankiw'],
  },
  {
    s: 'monetary-policy', en: 'Monetary policy', vi: 'Chính sách tiền tệ', zh: '货币政策', star: true,
    def: [
      'Chính sách tiền tệ là cách ngân hàng trung ương điều chỉnh lãi suất, cung tiền và tín dụng để ổn định giá cả và hỗ trợ tăng trưởng.',
      'Monetary policy is how a central bank steers interest rates, money supply and credit to keep prices stable and support growth.',
      '货币政策是中央银行通过调节利率、货币供应量和信贷来稳定物价、支持增长的手段。',
    ],
    more: [
      'Nới lỏng (giảm lãi suất, bơm tiền) kích thích vay và chi tiêu. Thắt chặt (tăng lãi suất, hút tiền) làm nguội nhu cầu để kìm lạm phát. Tác động thường trễ nhiều tháng, nên ngân hàng trung ương phải hành động trước khi thấy hết hậu quả.',
      'Easing (lower rates, more liquidity) encourages borrowing and spending. Tightening (higher rates, less liquidity) cools demand to curb inflation. Effects lag by many months, so central banks must act before the full picture is visible.',
      '宽松（降息、投放流动性）刺激借贷和支出；紧缩（加息、回收流动性）抑制需求以压低通胀。效果往往滞后数月，因此央行必须在看清全部后果之前行动。',
    ],
    ex: [
      'Ở Việt Nam, Ngân hàng Nhà nước dùng lãi suất điều hành, nghiệp vụ thị trường mở, tỷ lệ dự trữ bắt buộc, tỷ giá trung tâm và định hướng tăng trưởng tín dụng.',
      'In Vietnam the State Bank uses policy rates, open market operations, reserve requirements, the central exchange rate and credit growth guidance.',
      '在越南，国家银行使用政策利率、公开市场操作、存款准备金率、中心汇率以及信贷增长指引。',
    ],
    rel: ['policy-interest-rate', 'open-market-operations', 'reserve-requirement', 'fiscal-policy', 'money-supply'], src: ['mishkin', 'sbv'],
  },
  {
    s: 'fiscal-policy', en: 'Fiscal policy', vi: 'Chính sách tài khóa', zh: '财政政策', star: true,
    def: [
      'Chính sách tài khóa là việc chính phủ dùng thuế và chi tiêu công để tác động tới tổng cầu, việc làm và phân phối thu nhập.',
      'Fiscal policy is the government’s use of taxes and public spending to influence demand, jobs and the distribution of income.',
      '财政政策是政府运用税收和公共支出来影响总需求、就业和收入分配。',
    ],
    ex: [
      'Giảm thuế giá trị gia tăng và đẩy mạnh giải ngân đầu tư công là hai công cụ tài khóa mở rộng Việt Nam dùng nhiều lần trong những năm gần đây.',
      'Cutting value-added tax and speeding up public investment are two expansionary fiscal tools Vietnam has used repeatedly in recent years.',
      '下调增值税和加快公共投资拨付是越南近年来多次使用的两项扩张性财政工具。',
    ],
    mix: [
      'Tài khóa do Chính phủ và Quốc hội quyết định (thuế, ngân sách). Tiền tệ do ngân hàng trung ương điều hành (lãi suất, cung tiền).',
      'Fiscal policy is set by government and parliament (taxes, budget). Monetary policy is run by the central bank (rates, money supply).',
      '财政政策由政府和国会决定（税收、预算），货币政策由中央银行执行（利率、货币供应）。',
    ],
    rel: ['monetary-policy', 'budget-deficit', 'public-debt', 'fiscal-multiplier'], src: ['mankiw'],
  },
  {
    s: 'policy-interest-rate', en: 'Policy interest rate', vi: 'Lãi suất điều hành', zh: '政策利率',
    def: [
      'Lãi suất điều hành là lãi suất do ngân hàng trung ương quy định để định hướng mặt bằng lãi suất của cả nền kinh tế.',
      'The policy rate is the interest rate a central bank sets to guide borrowing costs across the economy.',
      '政策利率是中央银行设定、用以引导整个经济利率水平的利率。',
    ],
    ex: [
      'Ngân hàng Nhà nước Việt Nam công bố lãi suất tái cấp vốn và lãi suất tái chiết khấu. Ở Mỹ, công cụ tương đương là biên độ lãi suất quỹ liên bang của Fed.',
      'The State Bank of Vietnam announces a refinancing rate and a rediscount rate. In the US the counterpart is the Fed’s target range for the federal funds rate.',
      '越南国家银行公布再融资利率和再贴现利率。美国对应的是美联储的联邦基金利率目标区间。',
    ],
    mix: [
      'Lãi suất điều hành giảm không làm lãi vay của bạn giảm ngay. Ngân hàng còn tính chi phí huy động cũ, rủi ro và biên lợi nhuận.',
      'A cut does not lower your loan rate at once. Banks still price in older funding costs, risk and margin.',
      '政策利率下调不会立刻降低你的贷款利率，银行还要考虑既有资金成本、风险和利差。',
    ],
    rel: ['monetary-policy', 'interbank-rate', 'net-interest-margin'], src: ['sbv'],
  },
  {
    s: 'interbank-rate', en: 'Interbank rate', vi: 'Lãi suất liên ngân hàng', zh: '银行间利率',
    def: [
      'Lãi suất liên ngân hàng là lãi suất các ngân hàng cho nhau vay ngắn hạn, thường từ qua đêm đến vài tháng, để bù đắp thanh khoản.',
      'The interbank rate is what banks charge each other for short loans, from overnight to a few months, to cover liquidity needs.',
      '银行间利率是银行之间短期拆借（隔夜至数月）以弥补流动性的利率。',
    ],
    ex: [
      'Lãi suất qua đêm tăng vọt là dấu hiệu hệ thống thiếu tiền đồng tạm thời, hay gặp trước Tết hoặc cuối quý.',
      'A spike in the overnight rate signals a temporary shortage of dong in the system, common before Tet or at quarter end.',
      '隔夜利率飙升表明系统内越南盾暂时紧张，常见于春节前或季末。',
    ],
    rel: ['policy-interest-rate', 'open-market-operations', 'liquidity'], src: ['sbv'],
  },
  {
    s: 'real-interest-rate', en: 'Real interest rate', vi: 'Lãi suất thực', zh: '实际利率', star: true,
    def: [
      'Lãi suất thực là lãi suất sau khi trừ lạm phát, cho biết sức mua của tiền gửi thật sự tăng bao nhiêu.',
      'The real interest rate is the interest rate after inflation. It shows how much the purchasing power of savings really grows.',
      '实际利率是扣除通胀后的利率，反映存款购买力真正增长了多少。',
    ],
    ex: [
      'Gửi tiết kiệm 6%/năm khi lạm phát 4%: lãi suất thực là 1,06 / 1,04 − 1 ≈ 1,92%, không phải 6%.',
      'A 6% deposit with 4% inflation earns a real 1.06 / 1.04 − 1 ≈ 1.92%, not 6%.',
      '存款利率 6%、通胀 4% 时，实际利率为 1.06 / 1.04 − 1 ≈ 1.92%，而不是 6%。',
    ],
    f: 'r = (1 + i) / (1 + π) − 1',
    rel: ['inflation', 'compound-interest', 'time-value-of-money'], src: ['mishkin'],
  },
  {
    s: 'money-supply', en: 'Money supply (M2)', vi: 'Cung tiền (M2)', zh: '货币供应量（M2）',
    def: [
      'Cung tiền là tổng lượng tiền trong nền kinh tế. M1 gồm tiền mặt và tiền gửi không kỳ hạn, M2 cộng thêm tiền gửi có kỳ hạn.',
      'The money supply is the total stock of money in the economy. M1 is cash plus demand deposits; M2 adds time deposits.',
      '货币供应量是经济中的货币总量。M1 包括现金和活期存款，M2 再加上定期存款。',
    ],
    more: [
      'Phần lớn tiền do ngân hàng thương mại tạo ra khi cho vay: khoản vay mới đồng thời ghi thành tiền gửi mới. Ngân hàng trung ương kiểm soát gián tiếp qua lãi suất, dự trữ bắt buộc và tín dụng.',
      'Most money is created by commercial banks when they lend: a new loan also appears as a new deposit. The central bank steers this indirectly through rates, reserves and credit rules.',
      '大部分货币由商业银行在放贷时创造：新贷款同时形成新存款。央行通过利率、准备金和信贷政策间接调控。',
    ],
    f: 'M × V = P × Y',
    rel: ['monetary-policy', 'inflation', 'reserve-requirement', 'credit-growth'], src: ['mishkin'],
  },
  {
    s: 'open-market-operations', en: 'Open market operations (OMO)', vi: 'Nghiệp vụ thị trường mở (OMO)', zh: '公开市场操作（OMO）',
    def: [
      'Nghiệp vụ thị trường mở là việc ngân hàng trung ương mua bán giấy tờ có giá với các ngân hàng để bơm hoặc hút tiền khỏi hệ thống.',
      'Open market operations are a central bank’s purchases and sales of securities with banks to add or drain liquidity.',
      '公开市场操作是中央银行与银行买卖有价证券，以投放或回收流动性。',
    ],
    ex: [
      'Khi hệ thống thiếu tiền, Ngân hàng Nhà nước mua kỳ hạn giấy tờ có giá (bơm tiền 7, 14, 28 ngày). Khi thừa tiền, phát hành tín phiếu để hút về.',
      'When liquidity is short, the State Bank of Vietnam buys securities under repo for 7, 14 or 28 days. When it is ample, it issues bills to drain cash.',
      '流动性紧张时，越南国家银行通过 7、14、28 天回购投放资金；流动性过剩时，则发行票据回笼。',
    ],
    rel: ['monetary-policy', 'interbank-rate', 'quantitative-easing'], src: ['sbv', 'mishkin'],
  },
  {
    s: 'reserve-requirement', en: 'Reserve requirement', vi: 'Dự trữ bắt buộc', zh: '法定存款准备金',
    def: [
      'Dự trữ bắt buộc là tỷ lệ tiền gửi mà ngân hàng phải giữ tại ngân hàng trung ương, không được đem cho vay.',
      'The reserve requirement is the share of deposits that banks must keep at the central bank and may not lend.',
      '法定存款准备金率是银行必须存放在中央银行、不得用于放贷的存款比例。',
    ],
    more: [
      'Tỷ lệ càng cao thì ngân hàng cho vay được càng ít từ mỗi đồng tiền gửi. Trên lý thuyết, số nhân tiền tối đa bằng 1 chia cho tỷ lệ dự trữ.',
      'The higher the ratio, the less a bank can lend from each deposit. In theory the maximum money multiplier is 1 divided by the reserve ratio.',
      '比例越高，银行能从每笔存款中放贷的金额越少。理论上，最大货币乘数等于 1 除以准备金率。',
    ],
    f: 'm = 1 / rr',
    rel: ['money-supply', 'monetary-policy'], src: ['mishkin'],
  },
  {
    s: 'quantitative-easing', en: 'Quantitative easing (QE)', vi: 'Nới lỏng định lượng (QE)', zh: '量化宽松（QE）',
    def: [
      'Nới lỏng định lượng là việc ngân hàng trung ương mua lượng lớn trái phiếu dài hạn để bơm tiền và kéo lãi suất dài hạn xuống khi lãi suất ngắn hạn đã gần 0.',
      'Quantitative easing is large-scale buying of long-term bonds by a central bank to add money and push down long-term rates once short-term rates are near zero.',
      '量化宽松是指短期利率接近零时，央行大规模购买长期债券以投放资金、压低长期利率。',
    ],
    ex: [
      'Fed dùng QE sau khủng hoảng 2008 và trong đại dịch 2020. Quá trình ngược lại, thu nhỏ bảng cân đối, gọi là thắt chặt định lượng (QT).',
      'The Fed used QE after the 2008 crisis and in the 2020 pandemic. The reverse, shrinking the balance sheet, is quantitative tightening (QT).',
      '美联储在 2008 年危机后和 2020 年疫情期间使用了 QE。反向操作即缩减资产负债表，称为量化紧缩（QT）。',
    ],
    rel: ['open-market-operations', 'monetary-policy', 'bond-yield'], src: ['mishkin'],
  },
  {
    s: 'exchange-rate', en: 'Exchange rate', vi: 'Tỷ giá hối đoái', zh: '汇率', star: true,
    def: [
      'Tỷ giá hối đoái là giá của một đồng tiền tính bằng đồng tiền khác, ví dụ số đồng Việt Nam cần để mua 1 đô la Mỹ.',
      'An exchange rate is the price of one currency in terms of another, for example how many dong it takes to buy one US dollar.',
      '汇率是一种货币以另一种货币表示的价格，例如购买 1 美元需要多少越南盾。',
    ],
    more: [
      'Tỷ giá chịu tác động của chênh lệch lãi suất, lạm phát, cán cân thương mại, dòng vốn và kỳ vọng. Việt Nam dùng cơ chế thả nổi có quản lý: Ngân hàng Nhà nước công bố tỷ giá trung tâm hằng ngày, ngân hàng giao dịch trong một biên độ quanh đó.',
      'Rates respond to interest differentials, inflation, trade, capital flows and expectations. Vietnam runs a managed float: the State Bank publishes a daily central rate and banks trade within a band around it.',
      '汇率受利差、通胀、贸易收支、资本流动和预期影响。越南实行有管理的浮动：国家银行每日公布中心汇率，银行在其上下浮动区间内交易。',
    ],
    mix: [
      'USD/VND tăng nghĩa là tiền đồng mất giá. Người nhập khẩu và người có nợ USD thiệt, người xuất khẩu và người nhận kiều hối lợi.',
      'A rising USD/VND means the dong is weaker. Importers and dollar borrowers lose; exporters and people receiving remittances gain.',
      'USD/VND 上升表示越南盾贬值：进口商和美元借款人受损，出口商和收侨汇者受益。',
    ],
    rel: ['foreign-exchange-reserves', 'balance-of-payments', 'ppp', 'impossible-trinity'], src: ['sbv', 'mishkin'],
  },
  {
    s: 'ppp', en: 'PPP (Purchasing Power Parity)', vi: 'Ngang giá sức mua (PPP)', zh: '购买力平价（PPP）',
    def: [
      'Ngang giá sức mua là tỷ giá giả định khiến cùng một giỏ hàng có giá bằng nhau ở hai nước, dùng để so sánh mức sống công bằng hơn tỷ giá thị trường.',
      'Purchasing power parity is the notional exchange rate at which the same basket costs the same in two countries. It compares living standards more fairly than market rates.',
      '购买力平价是使同一篮子商品在两国价格相等的假想汇率，比市场汇率更能公平地比较生活水平。',
    ],
    ex: [
      'Chỉ số Big Mac của The Economist minh họa ý này: nếu bánh ở Việt Nam rẻ hơn ở Mỹ khi quy đổi, đồng Việt Nam đang được định giá thấp so với PPP.',
      'The Economist’s Big Mac index illustrates it: if the burger is cheaper in Vietnam after conversion, the dong is undervalued relative to PPP.',
      '《经济学人》的巨无霸指数说明了这一点：换算后若越南的汉堡更便宜，则越南盾相对 PPP 被低估。',
    ],
    f: ['PPP = (Giá giỏ hàng trong nước) / (Giá giỏ hàng nước ngoài)', 'PPP = (Domestic basket price) / (Foreign basket price)', 'PPP = (本国篮子价格) / (外国篮子价格)'],
    rel: ['exchange-rate', 'gdp-per-capita', 'cpi'], src: ['worldbank'],
  },
  {
    s: 'balance-of-payments', en: 'Balance of payments', vi: 'Cán cân thanh toán quốc tế', zh: '国际收支',
    def: [
      'Cán cân thanh toán ghi lại mọi giao dịch kinh tế giữa người cư trú của một nước và phần còn lại của thế giới trong một kỳ.',
      'The balance of payments records every economic transaction between a country’s residents and the rest of the world over a period.',
      '国际收支记录一国居民与世界其他地区在一定时期内的全部经济交易。',
    ],
    more: [
      'Gồm cán cân vãng lai (hàng hóa, dịch vụ, thu nhập, kiều hối), cán cân vốn và cán cân tài chính (FDI, đầu tư gián tiếp, vay nợ). Phần chênh còn lại phản ánh ở thay đổi dự trữ ngoại hối.',
      'It has a current account (goods, services, income, remittances), a capital account and a financial account (FDI, portfolio flows, loans). What remains shows up as a change in foreign reserves.',
      '包括经常账户（商品、服务、收入、侨汇）、资本账户和金融账户（FDI、证券投资、借贷）。余额体现为外汇储备的变化。',
    ],
    rel: ['current-account', 'fdi', 'foreign-exchange-reserves', 'exchange-rate'], src: ['imf-bop'],
  },
  {
    s: 'current-account', en: 'Current account', vi: 'Cán cân vãng lai', zh: '经常账户',
    def: [
      'Cán cân vãng lai là phần của cán cân thanh toán ghi xuất nhập khẩu hàng hóa, dịch vụ, thu nhập đầu tư và chuyển tiền một chiều như kiều hối.',
      'The current account is the part of the balance of payments covering trade in goods and services, investment income and transfers such as remittances.',
      '经常账户是国际收支的一部分，涵盖商品和服务贸易、投资收益以及侨汇等单向转移。',
    ],
    mix: [
      'Khác với cán cân thương mại, vốn chỉ tính xuất khẩu trừ nhập khẩu hàng hóa.',
      'It is broader than the trade balance, which only covers exports minus imports of goods.',
      '它比贸易差额范围更广，后者只计商品出口减进口。',
    ],
    rel: ['balance-of-payments', 'trade-balance'], src: ['imf-bop'],
  },
  {
    s: 'trade-balance', en: 'Trade balance', vi: 'Cán cân thương mại', zh: '贸易差额',
    def: [
      'Cán cân thương mại là giá trị xuất khẩu trừ nhập khẩu. Dương là xuất siêu, âm là nhập siêu.',
      'The trade balance is exports minus imports. Positive is a surplus, negative a deficit.',
      '贸易差额等于出口减进口。为正称顺差，为负称逆差。',
    ],
    mix: [
      'Nhập siêu không tự động là xấu. Nhập máy móc để mở rộng nhà máy có thể tạo ra xuất khẩu lớn hơn về sau.',
      'A deficit is not automatically bad. Importing machinery to expand factories can create larger exports later.',
      '逆差不一定是坏事。进口机器扩建工厂，日后可能带来更大的出口。',
    ],
    f: ['NX = Xuất khẩu − Nhập khẩu', 'NX = Exports − Imports', 'NX = 出口 − 进口'],
    rel: ['current-account', 'exchange-rate', 'gdp', 'comparative-advantage'], src: ['nso'],
  },
  {
    s: 'fdi', en: 'FDI (Foreign Direct Investment)', vi: 'Đầu tư trực tiếp nước ngoài (FDI)', zh: '外商直接投资（FDI）', star: true,
    def: [
      'FDI là việc nhà đầu tư nước ngoài bỏ vốn dài hạn và trực tiếp tham gia quản lý doanh nghiệp ở nước khác, như xây nhà máy hoặc mua phần lớn cổ phần.',
      'FDI is long-term investment in which a foreign investor takes a direct role in running a business abroad, such as building a plant or buying a controlling stake.',
      'FDI 是外国投资者进行长期投资并直接参与另一国企业经营，例如建厂或收购控股权。',
    ],
    mix: [
      'Vốn đăng ký khác vốn thực hiện. Vốn đăng ký là cam kết, vốn thực hiện mới là tiền đã giải ngân. FDI cũng khác đầu tư gián tiếp (FII), vốn chỉ mua chứng khoán và dễ rút nhanh.',
      'Registered capital is a pledge; disbursed capital is money actually spent. FDI also differs from portfolio investment (FII), which only buys securities and can leave quickly.',
      '注册资本是承诺，到位资本才是实际投入。FDI 也不同于证券投资（FII），后者只买卖证券，撤离很快。',
    ],
    rel: ['balance-of-payments', 'gni', 'gdp'], src: ['unctad', 'nso'],
  },
  {
    s: 'foreign-exchange-reserves', en: 'Foreign exchange reserves', vi: 'Dự trữ ngoại hối', zh: '外汇储备',
    def: [
      'Dự trữ ngoại hối là tài sản ngoại tệ và vàng do ngân hàng trung ương nắm giữ để can thiệp tỷ giá và bảo đảm thanh toán quốc tế.',
      'Foreign exchange reserves are foreign currency and gold held by a central bank to intervene in the currency market and cover external payments.',
      '外汇储备是中央银行持有的外币资产和黄金，用于干预汇率和保障对外支付。',
    ],
    ex: [
      'Ngưỡng tham khảo quen thuộc là đủ chi cho ít nhất 3 tháng nhập khẩu.',
      'A common rule of thumb is enough to cover at least three months of imports.',
      '常用参考标准是至少覆盖三个月的进口。',
    ],
    f: ['Số tháng nhập khẩu = Dự trữ / (Nhập khẩu bình quân tháng)', 'Import cover = Reserves / (Average monthly imports)', '进口覆盖月数 = 储备 / (月均进口额)'],
    rel: ['exchange-rate', 'balance-of-payments', 'impossible-trinity'], src: ['imf-bop'],
  },
  {
    s: 'public-debt', en: 'Public debt', vi: 'Nợ công', zh: '公共债务',
    def: [
      'Nợ công là tổng số tiền mà khu vực nhà nước còn nợ. Ở Việt Nam gồm nợ Chính phủ, nợ được Chính phủ bảo lãnh và nợ chính quyền địa phương.',
      'Public debt is what the public sector owes. In Vietnam it covers government debt, government-guaranteed debt and local government debt.',
      '公共债务是公共部门所欠的总额。在越南包括政府债务、政府担保债务和地方政府债务。',
    ],
    mix: [
      'Nợ công là số tích lũy qua nhiều năm. Thâm hụt ngân sách là phần thiếu của riêng một năm, và là thứ làm nợ tăng thêm.',
      'Debt is the stock built up over many years. The deficit is one year’s shortfall, which adds to that stock.',
      '债务是多年累积的存量；赤字是当年的缺口，会增加债务存量。',
    ],
    f: ['Tỷ lệ nợ = Nợ công / GDP × 100%', 'Debt ratio = Public debt / GDP × 100%', '负债率 = 公共债务 / GDP × 100%'],
    rel: ['budget-deficit', 'fiscal-policy', 'bond'], src: ['imf-weo'],
  },
  {
    s: 'budget-deficit', en: 'Budget deficit', vi: 'Thâm hụt ngân sách', zh: '财政赤字',
    def: [
      'Thâm hụt ngân sách là phần chi của nhà nước vượt quá thu trong một năm, phải bù bằng vay nợ hoặc dùng dự trữ.',
      'A budget deficit is the amount by which government spending exceeds revenue in a year, financed by borrowing or reserves.',
      '财政赤字是一年内政府支出超过收入的部分，需通过借债或动用储备弥补。',
    ],
    rel: ['public-debt', 'fiscal-policy', 'crowding-out'], src: ['imf-weo'],
  },
  {
    s: 'fiscal-multiplier', en: 'Fiscal multiplier', vi: 'Số nhân tài khóa', zh: '财政乘数',
    def: [
      'Số nhân tài khóa cho biết GDP tăng bao nhiêu đồng khi chính phủ chi thêm 1 đồng.',
      'The fiscal multiplier tells how much GDP rises when the government spends one more unit of currency.',
      '财政乘数表示政府每多支出 1 单位货币，GDP 增加多少。',
    ],
    more: [
      'Người nhận tiền chi tiêu một phần, tạo thu nhập cho người khác, rồi người đó lại chi tiếp. Xu hướng tiêu dùng cận biên (MPC) càng cao thì vòng lan truyền càng mạnh. Thực tế, thuế, nhập khẩu và lãi suất tăng làm số nhân nhỏ hơn công thức đơn giản.',
      'Recipients spend part of the money, which becomes income for others, who spend again. The higher the marginal propensity to consume (MPC), the stronger the ripple. In practice taxes, imports and rising rates make it smaller than the simple formula.',
      '收到钱的人花掉一部分，成为他人的收入，后者再次消费。边际消费倾向（MPC）越高，扩散越强。现实中，税收、进口和利率上升使乘数小于简单公式。',
    ],
    f: 'k = 1 / (1 − MPC)',
    rel: ['fiscal-policy', 'gdp', 'crowding-out'], src: ['mankiw'],
  },
  {
    s: 'crowding-out', en: 'Crowding-out effect', vi: 'Hiệu ứng lấn át', zh: '挤出效应',
    def: [
      'Hiệu ứng lấn át xảy ra khi chính phủ vay nhiều làm lãi suất tăng, khiến doanh nghiệp tư nhân vay và đầu tư ít đi.',
      'Crowding out happens when heavy government borrowing pushes up interest rates, so private firms borrow and invest less.',
      '挤出效应是指政府大量借贷推高利率，使私营企业减少借贷和投资。',
    ],
    rel: ['fiscal-policy', 'budget-deficit', 'fiscal-multiplier'], src: ['mankiw'],
  },
  {
    s: 'phillips-curve', en: 'Phillips curve', vi: 'Đường cong Phillips', zh: '菲利普斯曲线',
    def: [
      'Đường cong Phillips mô tả quan hệ ngược chiều trong ngắn hạn giữa lạm phát và thất nghiệp: thất nghiệp thấp thường đi kèm lạm phát cao hơn.',
      'The Phillips curve describes a short-run trade-off between inflation and unemployment: low unemployment tends to come with higher inflation.',
      '菲利普斯曲线描述通胀与失业在短期内的反向关系：低失业往往伴随较高通胀。',
    ],
    mix: [
      'Quan hệ này không bền trong dài hạn. Khi người dân điều chỉnh kỳ vọng, thất nghiệp trở về mức tự nhiên còn lạm phát vẫn cao.',
      'The trade-off does not last. Once people adjust expectations, unemployment returns to its natural rate while inflation stays high.',
      '这种关系长期并不成立。人们调整预期后，失业率回到自然水平，而通胀依然偏高。',
    ],
    rel: ['inflation', 'unemployment-rate', 'stagflation'], src: ['phillips1958'],
  },
  {
    s: 'credit-growth', en: 'Credit growth', vi: 'Tăng trưởng tín dụng', zh: '信贷增长',
    def: [
      'Tăng trưởng tín dụng là mức tăng tổng dư nợ cho vay của hệ thống ngân hàng so với kỳ trước.',
      'Credit growth is the increase in total outstanding bank lending compared with an earlier period.',
      '信贷增长是银行体系贷款余额相对上一时期的增幅。',
    ],
    ex: [
      'Đây là chỉ tiêu được theo dõi sát ở Việt Nam vì doanh nghiệp dựa nhiều vào vốn vay ngân hàng. Ngân hàng Nhà nước đặt định hướng tăng trưởng tín dụng cho cả năm.',
      'Vietnam watches it closely because firms rely heavily on bank loans. The State Bank sets a yearly credit growth orientation.',
      '越南企业高度依赖银行贷款，因此格外关注该指标。国家银行每年设定信贷增长指引。',
    ],
    rel: ['money-supply', 'non-performing-loan', 'monetary-policy'], src: ['sbv'],
  },
  {
    s: 'impossible-trinity', en: 'Impossible trinity', vi: 'Bộ ba bất khả thi', zh: '不可能三角',
    def: [
      'Bộ ba bất khả thi là nguyên lý cho rằng một nước không thể cùng lúc có tỷ giá cố định, tự do dòng vốn và chính sách tiền tệ độc lập. Chỉ chọn được hai trong ba.',
      'The impossible trinity says a country cannot have a fixed exchange rate, free capital flows and an independent monetary policy all at once. It can pick only two.',
      '不可能三角指一国无法同时拥有固定汇率、资本自由流动和独立的货币政策，只能三选二。',
    ],
    ex: [
      'Hồng Kông chọn tỷ giá cố định và tự do vốn nên lãi suất phải đi theo Mỹ. Việt Nam chọn giải pháp ở giữa: tỷ giá có quản lý, kiểm soát một phần dòng vốn.',
      'Hong Kong chose a fixed rate and open capital, so its interest rates follow the US. Vietnam sits in between, with a managed rate and partial capital controls.',
      '香港选择固定汇率和资本自由流动，因此利率须跟随美国。越南居中：有管理的汇率加部分资本管制。',
    ],
    rel: ['exchange-rate', 'monetary-policy', 'foreign-exchange-reserves'], src: ['mundell1963'],
  },
];
