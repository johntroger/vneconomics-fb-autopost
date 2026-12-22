/**
 * Nội dung tĩnh của Phòng Vận hành Thương mại điện tử (/mo-phong/van-hanh-thuong-mai-dien-tu/): 8 bài, câu đố, FAQ.
 * Bản cho bot (api/core/ecom_ops_ssr.php) sinh từ file này: sửa chữ xong chạy `npm run sync:ecom-ops-ssr`
 * (tests/ecom_ops_lab.test.mjs bắt lệch).
 */
import { T, type Tri } from './opData.ts';

export type OpModuleId = 'forecast' | 'stock' | 'sale' | 'abc' | 'fulfil' | 'ship' | 'returns' | 'season';

export interface OpModuleMeta {
  id: OpModuleId;
  slug: string;
  minutes: number;
  title: Tri;
  summary: Tri;
}

export const OP_BASE = '/mo-phong/van-hanh-thuong-mai-dien-tu/';

export const OP_NAME = T('Phòng Vận hành Thương mại điện tử', 'E-commerce Operations Lab', '电商运营实验室');

export const OP_SEO_TITLE = T(
  'Mô phỏng Vận hành thương mại điện tử: tồn kho, ngày sale, giao hàng, đơn hoàn | VNEconomics',
  'E-commerce Operations Simulator: inventory, sale days, delivery, returns | VNEconomics',
  '电商运营模拟：库存、大促、配送与退货 | VNEconomics',
);

export const OP_SEO_DESC = T(
  '8 bài mô phỏng miễn phí cho người bán hàng online và sinh viên: dự báo nhu cầu, tồn kho an toàn, nhập hàng ngày sale, phân loại ABC–XYZ, đóng gói giờ cao điểm, cước giao hàng theo bảng giá GHTK tháng 12/2026, đơn hoàn COD và trò chơi 12 tuần mùa sale.',
  '8 free simulations for online sellers and students: demand forecasting, safety stock, buying for sale days, ABC–XYZ analysis, peak-hour packing, delivery fees on GHTK’s December 2026 price list, refused COD orders and a 12-week sales-season game.',
  '面向网店卖家与学生的 8 个免费模拟：需求预测、安全库存、大促备货、ABC–XYZ 分类、高峰打包、按 GHTK 2026 年 12 月价目表计算运费、货到付款拒收，以及 12 周大促季游戏。',
);

export const OP_DISCLAIMER = T(
  'Cửa hàng, sức bán và thông số kho trong các bài là ví dụ. Cước giao hàng lấy từ bảng giá GHTK áp dụng từ 18/12/2026; giá thật của bạn tùy hợp đồng với hãng vận chuyển hoặc sàn.',
  'The shops, sales and warehouse settings in these lessons are examples. Delivery fees come from the GHTK price list effective 18 December 2026; your own rate depends on your carrier or marketplace contract.',
  '课程中的店铺、销量与仓库参数均为示例。运费取自 GHTK 自 2026-12-18 起执行的价目表；你的实际价格取决于与承运商或平台的合同。',
);

export const OP_MODULES: OpModuleMeta[] = [
  {
    id: 'forecast',
    slug: 'du-bao-nhu-cau',
    minutes: 9,
    title: T('Dự báo nhu cầu: tuần tới bán được bao nhiêu?', 'Demand forecasting: how much will sell next week?', '需求预测：下周能卖多少？'),
    summary: T(
      'So 6 cách dự báo trên 26 tuần bán hàng có các ngày đôi, từ lấy số hôm qua đến Holt–Winters có lịch sale. Chấm điểm trên 8 tuần mà mô hình chưa thấy, hoặc dán số bán của chính bạn.',
      'Compare 6 methods on 26 weeks of sales with double-day events, from copying yesterday to Holt–Winters with a sale calendar. Score them on 8 unseen weeks, or paste your own sales.',
      '在含“双日”大促的 26 周销量上比较 6 种方法，从照搬昨天到带促销日历的 Holt–Winters。用模型未见过的 8 周评分，也可粘贴你自己的销量。',
    ),
  },
  {
    id: 'stock',
    slug: 'ton-kho-diem-dat-hang',
    minutes: 9,
    title: T('Tồn kho an toàn: khi nào đặt hàng, đặt bao nhiêu?', 'Safety stock: when to reorder and how much?', '安全库存：何时补货、补多少？'),
    summary: T(
      'Tính lô đặt kinh tế và điểm đặt hàng, rồi cho kho chạy cả năm với khách và nhà cung cấp thất thường. Thấy cái giá của việc hết hàng và cái giá của việc ôm hàng.',
      'Work out the economic order quantity and the reorder point, then run the warehouse for a year with erratic customers and suppliers. See what stockouts cost and what excess stock costs.',
      '计算经济订货量与再订货点，再让仓库在顾客与供应商都不稳定的情况下运行一年，看清缺货与积压各自的代价。',
    ),
  },
  {
    id: 'sale',
    slug: 'nhap-hang-ngay-sale',
    minutes: 8,
    title: T('Nhập bao nhiêu hàng cho ngày 11.11?', 'How much stock should you buy for 11.11?', '11.11 该备多少货？'),
    summary: T(
      'Chỉ được nhập một lần trước đợt sale. Tìm số lượng cho lợi nhuận kỳ vọng cao nhất, xem khi nào nên nhập ít hơn mức bán bình quân, và chia làm hai đợt thì lợi thêm bao nhiêu.',
      'You can only buy once before the sale. Find the quantity with the highest expected profit, see when to buy less than average demand, and how much a second top-up order is worth.',
      '大促前只能进一次货。求出期望利润最高的数量，看何时应低于平均需求备货，以及分两批下单能多赚多少。',
    ),
  },
  {
    id: 'abc',
    slug: 'phan-loai-abc-xyz',
    minutes: 8,
    title: T('ABC–XYZ: tiền của bạn đang nằm ở món nào?', 'ABC–XYZ: which products hold your cash?', 'ABC–XYZ：你的钱压在哪些商品上？'),
    summary: T(
      'Xếp 16 mặt hàng theo lãi và độ ổn định, tìm hàng nằm kho cả năm chưa hết. Đặt số ngày tồn mục tiêu để biết rút được bao nhiêu vốn. Dán bảng hàng của bạn để phân tích ngay trên máy.',
      'Rank 16 products by profit and stability, and find those that will sit for a year. Set target days of stock to see how much cash you can free. Paste your own product list to analyse it on your device.',
      '按利润与稳定性给 16 种商品分类，找出一年都卖不完的库存。设定目标库存天数，看能释放多少资金。也可粘贴你的商品表，在本机分析。',
    ),
  },
  {
    id: 'fulfil',
    slug: 'dong-goi-gio-cao-diem',
    minutes: 8,
    title: T('Đóng gói ngày sale: cần bao nhiêu người?', 'Packing on sale day: how many people do you need?', '大促日打包：需要多少人手？'),
    summary: T(
      'Đơn dồn về lúc 0 giờ và buổi tối, còn kho chỉ làm theo ca. Theo dõi đơn ứ từng giờ, đổi cách nhặt hàng và tìm số người ít nhất để 95% đơn kịp bàn giao.',
      'Orders pile in at midnight and in the evening while the warehouse works in shifts. Track the backlog hour by hour, change the picking method and find the smallest team that hands over 95% of orders on time.',
      '订单集中在零点和晚间涌入，而仓库按班次工作。逐小时跟踪积压，切换拣货方式，找出让 95% 订单按时交接的最少人数。',
    ),
  },
  {
    id: 'ship',
    slug: 'giao-hang-mot-hay-hai-kho',
    minutes: 9,
    title: T('Giao hàng: một kho hay hai kho?', 'Delivery: one warehouse or two?', '配送：一个仓还是两个仓？'),
    summary: T(
      'Tính cước theo bảng giá GHTK tháng 12/2026 cho kho TP.HCM, kho Hà Nội hoặc cả hai. Xem thùng quá to làm bạn trả tiền cho không khí ra sao và từ bao nhiêu đơn thì mở kho thứ hai có lợi.',
      'Price deliveries on GHTK’s December 2026 list from HCMC, Hanoi or both. See how an oversized box makes you pay for air, and the order volume at which a second warehouse pays off.',
      '按 GHTK 2026 年 12 月价目表计算从胡志明市仓、河内仓或两仓发货的运费。看过大的箱子如何让你为空气付费，以及多少订单量时开第二个仓才划算。',
    ),
  },
  {
    id: 'returns',
    slug: 'don-hoan-cod',
    minutes: 9,
    title: T('Đơn hoàn COD: chặn thế nào mà không mất khách tốt?', 'Refused COD orders: how to stop them without losing good customers?', '货到付款拒收：如何拦截又不流失好顾客？'),
    summary: T(
      'Tính một đơn bị từ chối lấy mất lãi của mấy đơn giao thành công. Thử gọi xác nhận, giảm giá khi trả trước và chỉ yêu cầu trả trước với đơn rủi ro cao, rồi tìm ngưỡng có lợi nhất.',
      'Work out how many good orders one refused order wipes out. Try confirmation calls, prepayment discounts and prepayment only for risky orders, then find the most profitable cut-off.',
      '计算一笔拒收订单会吃掉几笔成功订单的利润。尝试电话确认、预付折扣，以及仅对高风险订单要求预付，再找出最有利的阈值。',
    ),
  },
  {
    id: 'season',
    slug: 'tro-choi-mua-sale-12-tuan',
    minutes: 12,
    title: T('Trò chơi 12 tuần: sống sót qua mùa sale cuối năm', 'The 12-week game: survive the year-end sales season', '12 周游戏：撑过年末大促季'),
    summary: T(
      'Cầm 400 triệu đồng từ cuối tháng 10 đến trước Tết 2027. Mỗi tuần quyết định nhập hàng, số người, giảm giá và cách nhận COD, qua 11.11, 12.12 và những sự cố bất ngờ. So kết quả với ba chủ shop khác.',
      'Run a shop with 400 million dong from late October to just before Tet 2027. Each week choose stock, staff, discounts and COD policy through 11.11, 12.12 and surprise events. Compare with three other shop owners.',
      '带着 4 亿越南盾，从 10 月下旬经营到 2027 年春节前。每周决定进货、人手、折扣与货到付款政策，经历 11.11、12.12 和突发事件，并与另外三位店主比较。',
    ),
  },
];

export const moduleBySlug = (slug?: string): OpModuleMeta | undefined => OP_MODULES.find((m) => m.slug === slug);
export const moduleIndex = (id: OpModuleId): number => OP_MODULES.findIndex((m) => m.id === id);

export interface TriQuizItem {
  q: Tri;
  options: Tri[];
  correct: number;
  why: Tri;
}

export const OP_QUIZZES: Record<OpModuleId, TriQuizItem[]> = {
  forecast: [
    {
      q: T('Vì sao phải chấm dự báo trên những tuần mô hình chưa thấy?', 'Why score a forecast on weeks the model has not seen?', '为什么要用模型没见过的周来评分？'),
      options: [T('Để tính nhanh hơn', 'It is faster', '计算更快'), T('Vì khớp tốt quá khứ chưa chắc đoán đúng tương lai', 'Fitting the past does not guarantee predicting the future', '拟合过去好不代表能预测未来'), T('Vì dữ liệu cũ đã sai', 'Old data is wrong', '旧数据是错的')],
      correct: 1,
      why: T('Mô hình nhiều tham số có thể học thuộc quá khứ. Chỉ sai số trên dữ liệu chưa thấy mới cho biết nó dùng được khi nhập hàng.', 'A flexible model can memorise the past. Only the error on unseen data tells you whether it is useful for buying stock.', '参数多的模型可能只是记住了过去。只有在未见数据上的误差才能说明它对进货是否有用。'),
    },
    {
      q: T('Độ lệch −12% nghĩa là gì?', 'What does a bias of −12% mean?', '偏差 −12% 表示什么？'),
      options: [T('Dự báo thấp hơn thực bán 12%, dễ hết hàng', 'Forecasts run 12% below actual sales, so stockouts are likely', '预测比实际低 12%，容易缺货'), T('Doanh số giảm 12%', 'Sales fell 12%', '销量下降 12%'), T('Sai số bình quân 12%', 'The average error is 12%', '平均误差 12%')],
      correct: 0,
      why: T('WAPE cho biết sai nhiều hay ít, còn độ lệch cho biết sai về phía nào. Lệch âm kéo dài thì kho liên tục thiếu.', 'WAPE says how large the error is; bias says which way. A persistent negative bias keeps the warehouse short.', 'WAPE 说明误差大小，偏差说明方向。持续的负偏差会让仓库长期缺货。'),
    },
    {
      q: T('MASE bằng 1,1 cho biết điều gì?', 'What does a MASE of 1.1 tell you?', 'MASE 为 1.1 说明什么？'),
      options: [T('Dự báo rất tốt', 'The forecast is excellent', '预测非常好'), T('Sai số 1,1 sản phẩm', 'The error is 1.1 units', '误差为 1.1 件'), T('Cách này kém hơn mốc so sánh: lấy số cùng thứ tuần trước', 'It is worse than the benchmark of copying the same weekday last week', '它不如“照搬上周同日”这一基准')],
      correct: 2,
      why: T('MASE chia sai số cho sai số của cách đơn giản nhất. Lớn hơn 1 nghĩa là phần phức tạp thêm vào chưa đáng công.', 'MASE divides the error by that of a very simple rule. Above 1, the added complexity is not earning its keep.', 'MASE 用简单规则的误差作分母。大于 1 说明增加的复杂度并不值得。'),
    },
  ],
  stock: [
    {
      q: T('Sức bán tăng gấp 4 thì lô đặt kinh tế thay đổi thế nào?', 'Demand quadruples. What happens to the economic order quantity?', '需求变为 4 倍时，经济订货量如何变化？'),
      options: [T('Tăng gấp 4', 'It quadruples', '变为 4 倍'), T('Tăng gấp 2', 'It doubles', '变为 2 倍'), T('Không đổi', 'No change', '不变')],
      correct: 1,
      why: T('Lô đặt kinh tế tỷ lệ với căn bậc hai của nhu cầu. Shop lớn hơn nên đặt lô lớn hơn, nhưng số ngày tồn lại giảm.', 'The EOQ grows with the square root of demand. Bigger shops order larger lots yet hold fewer days of stock.', '经济订货量与需求的平方根成正比。店越大批量越大，但库存天数反而更少。'),
    },
    {
      q: T('Nhà cung cấp hay giao trễ thất thường. Nên tăng phần nào?', 'Your supplier’s delivery time is erratic. What should you raise?', '供应商交货时间不稳定，应提高什么？'),
      options: [T('Giá bán', 'The selling price', '售价'), T('Tồn kho an toàn', 'Safety stock', '安全库存'), T('Số lần đặt hàng', 'The number of orders', '订货次数')],
      correct: 1,
      why: T('Độ lệch của thời gian giao nhân với sức bán đi thẳng vào công thức tồn an toàn, thường lớn hơn cả phần do khách thất thường.', 'Lead-time variation multiplied by daily sales goes straight into the safety stock formula, often outweighing customer variability.', '交货期波动乘以日销量直接进入安全库存公式，其影响往往超过顾客需求的波动。'),
    },
    {
      q: T('Nâng mức phục vụ từ 95% lên 99,5% tốn thêm bao nhiêu tồn an toàn?', 'Raising the service level from 95% to 99.5% needs how much more safety stock?', '把服务水平从 95% 提到 99.5% 需要多多少安全库存？'),
      options: [T('Khoảng 5%', 'About 5%', '约 5%'), T('Khoảng 57%', 'About 57%', '约 57%'), T('Gấp 10 lần', 'Ten times', '10 倍')],
      correct: 1,
      why: T('Hệ số z tăng từ 1,64 lên 2,58, tức hơn 57%. Những phần trăm cuối cùng luôn đắt nhất, nên chỉ dành cho hàng lãi cao.', 'The z factor climbs from 1.64 to 2.58, about 57% more. The last few points cost the most, so reserve them for high-margin items.', 'z 系数从 1.64 升至 2.58，约增加 57%。最后几个百分点最贵，应只用于高利润商品。'),
    },
  ],
  sale: [
    {
      q: T('Lãi 60 nghìn mỗi món bán được, lỗ 40 nghìn mỗi món ế. Nên nhập để xác suất đủ hàng là bao nhiêu?', 'You make 60k on each unit sold and lose 40k on each unsold. What chance of having enough stock should you aim for?', '每售出一件赚 6 万，滞销一件亏 4 万。备货应使“够卖”的概率为多少？'),
      options: [T('40%', '40%', '40%'), T('60%', '60%', '60%'), T('100%', '100%', '100%')],
      correct: 1,
      why: T('Tỷ lệ tới hạn = 60 / (60 + 40) = 60%. Nhập thêm một món vẫn có lợi cho tới khi xác suất bán được nó xuống dưới 40%.', 'The critical ratio is 60 / (60 + 40) = 60%. One more unit is worth buying until its chance of selling falls below 40%.', '临界比率 = 60 / (60 + 40) = 60%。只要多备的那件卖出概率不低于 40%，就值得备。'),
    },
    {
      q: T('Khi nào nên nhập ít hơn mức bán bình quân?', 'When should you buy less than average demand?', '何时应低于平均需求备货？'),
      options: [T('Khi lỗ do ế lớn hơn lãi do bán', 'When an unsold unit loses more than a sold unit earns', '滞销损失大于售出利润时'), T('Khi nhu cầu khó đoán', 'Whenever demand is uncertain', '需求不确定时'), T('Không bao giờ', 'Never', '从不')],
      correct: 0,
      why: T('Khi tỷ lệ tới hạn dưới 50%, số lượng tối ưu nằm dưới mức bình quân. Nhu cầu càng khó đoán thì càng phải nhập ít hơn.', 'With a critical ratio below 50% the best quantity sits below the mean, and the more uncertain demand is, the further below.', '临界比率低于 50% 时，最优数量低于均值；需求越不确定，低得越多。'),
    },
    {
      q: T('Đợt nhập thứ hai đắt hơn 8% vẫn có thể lợi, vì sao?', 'Why can a second order that costs 8% more still pay?', '第二批贵 8% 为何仍可能划算？'),
      options: [T('Vì mua nhiều hơn', 'You buy more in total', '总量更多'), T('Vì lúc đó bạn đã biết rõ hơn khách muốn mua bao nhiêu', 'By then you know much more about demand', '那时你更清楚需求有多大'), T('Vì phí sàn giảm', 'Marketplace fees fall', '平台费下降')],
      correct: 1,
      why: T('Lượt thêm vào giỏ và đơn đặt trước thu hẹp độ bất định. Bạn trả thêm một ít để tránh cả hết hàng lẫn hàng ế.', 'Cart adds and pre-orders narrow the uncertainty. You pay a little extra to avoid both stockouts and leftovers.', '加购与预售缩小了不确定性。多付一点钱，就能同时避免缺货和积压。'),
    },
  ],
  abc: [
    {
      q: T('Nhóm CZ gồm những món nào?', 'Which products fall into CZ?', 'CZ 类包含哪些商品？'),
      options: [T('Lãi cao, bán đều', 'High profit, steady sales', '利润高、销量稳定'), T('Lãi ít, bán thất thường', 'Low profit, erratic sales', '利润低、销量不稳定'), T('Hàng mới về', 'New arrivals', '新品')],
      correct: 1,
      why: T('C là phần đóng góp lãi nhỏ nhất, Z là sức bán khó đoán. Đây là nhóm nên giữ ít nhất, hoặc chỉ nhập khi có đơn.', 'C contributes least profit and Z is hard to predict. Hold the least of these, or buy only against orders.', 'C 贡献利润最少，Z 难以预测。这类应持有最少，或按单采购。'),
    },
    {
      q: T('GMROI bằng 0,7 nghĩa là gì?', 'What does a GMROI of 0.7 mean?', 'GMROI 为 0.7 表示什么？'),
      options: [T('Mỗi đồng vốn nằm trong hàng tạo ra 0,7 đồng lãi gộp một năm', 'Each dong tied up in stock earns 0.7 dong of gross profit a year', '每 1 盾库存资金一年产生 0.7 盾毛利'), T('Biên lãi 70%', 'A 70% margin', '毛利率 70%'), T('Bán hết 70% kho', '70% of stock was sold', '卖出 70% 的库存')],
      correct: 0,
      why: T('GMROI gộp cả biên lãi lẫn tốc độ bán. Món lãi dày mà nằm kho cả năm vẫn thua món lãi mỏng quay vòng nhanh.', 'GMROI combines margin and speed. A fat margin that sits for a year loses to a thin one that turns quickly.', 'GMROI 同时反映毛利与周转。利润厚但压仓一年的商品，不如利润薄但周转快的商品。'),
    },
    {
      q: T('Quạt mini cuối năm: vì sao tính theo 6 tháng lại sai?', 'Mini fans in December: why does a 6-month average mislead?', '年末的迷你风扇：为何用 6 个月均值会误导？'),
      options: [T('Vì giá vốn đổi', 'The unit cost changed', '成本变了'), T('Vì 6 tháng quá ngắn', 'Six months is too short', '6 个月太短'), T('Vì mùa nóng đã qua, sức bán hiện tại thấp hơn nhiều', 'Summer is over and current sales are far lower', '夏季已过，当前销量低得多')],
      correct: 2,
      why: T('Bình quân 6 tháng còn gồm các tháng nóng. Hàng theo mùa phải tính bằng sức bán gần đây hoặc dự báo mùa vụ.', 'The average still includes the hot months. Seasonal goods need recent sales or a seasonal forecast.', '均值仍包含炎热月份。季节性商品应使用近期销量或季节性预测。'),
    },
  ],
  fulfil: [
    {
      q: T('Kho xử lý 500 đơn/ngày, đơn về 900/ngày. Sau 2 ngày còn ứ bao nhiêu?', 'A warehouse ships 500 orders a day and receives 900. What is the backlog after 2 days?', '仓库每天处理 500 单，每天进 900 单。2 天后积压多少？'),
      options: [T('400', '400', '400'), T('800', '800', '800'), T('1.800', '1,800', '1,800')],
      correct: 1,
      why: T('Mỗi ngày ứ thêm 400 đơn. Đơn ứ chỉ giảm khi số đơn về thấp hơn công suất, nên phải chuẩn bị người trước ngày sale.', 'It grows by 400 a day. The backlog only shrinks once arrivals fall below capacity, so staff up before the sale.', '每天增加 400 单。只有当进单量低于产能时积压才会减少，因此要在大促前备足人手。'),
    },
    {
      q: T('Gom nhiều đơn khi nhặt hàng tiết kiệm phần nào nhất?', 'What does batch picking save most?', '批量拣货主要节省什么？'),
      options: [T('Thời gian đi lại trong kho', 'Walking time', '仓内行走时间'), T('Thời gian đóng gói', 'Packing time', '打包时间'), T('Tiền thùng carton', 'Carton cost', '纸箱费用')],
      correct: 0,
      why: T('Một vòng đi phục vụ nhiều đơn. Đổi lại phải chia hàng về từng đơn nên tỷ lệ nhầm tăng.', 'One trip serves many orders. In exchange, items must be sorted back, which raises the error rate.', '一趟可服务多单。代价是需要再分拣，出错率上升。'),
    },
    {
      q: T('Theo định luật Little, 300 đơn/giờ và mỗi đơn chờ 4 giờ thì trong kho có bao nhiêu đơn?', 'By Little’s law, with 300 orders an hour waiting 4 hours each, how many are in the building?', '按利特尔法则，每小时 300 单、每单等待 4 小时，仓内有多少单？'),
      options: [T('75', '75', '75'), T('304', '304', '304'), T('1.200', '1,200', '1,200')],
      correct: 2,
      why: T('Số đơn đang chờ = tốc độ đơn về × thời gian chờ = 300 × 4. Đếm đơn trên kệ là biết khách đang phải chờ bao lâu.', 'Orders waiting = arrival rate × waiting time = 300 × 4. Count the shelf and you know how long customers wait.', '在制订单 = 到达率 × 等待时间 = 300 × 4。数一数货架上的单，就知道顾客要等多久。'),
    },
  ],
  ship: [
    {
      q: T('Thùng 40×30×30 cm nặng 2 kg, hệ số 6000. Tính cước theo mấy kg?', 'A 40×30×30 cm box weighs 2 kg, divisor 6000. What weight is billed?', '40×30×30 厘米的箱子重 2 公斤，系数 6000。按几公斤计费？'),
      options: [T('2 kg', '2 kg', '2 公斤'), T('6 kg', '6 kg', '6 公斤'), T('8 kg', '8 kg', '8 公斤')],
      correct: 1,
      why: T('36.000 / 6000 = 6 kg, lớn hơn cân thật nên hãng tính 6 kg. Bốn kg còn lại là tiền trả cho không khí.', '36,000 / 6000 = 6 kg, more than the actual weight, so 6 kg is billed. The other 4 kg is air.', '36,000 / 6000 = 6 公斤，大于实重，因此按 6 公斤计费。多出的 4 公斤是在为空气付费。'),
    },
    {
      q: T('Tách một kho thành hai, tồn kho an toàn thay đổi ra sao?', 'You split one warehouse into two. What happens to safety stock?', '把一个仓拆成两个，安全库存如何变化？'),
      options: [T('Tăng, vì hai miền không còn bù trừ cho nhau', 'It rises: the regions no longer offset each other', '增加，因为两地需求不再相互抵消'), T('Giảm một nửa', 'It halves', '减半'), T('Không đổi', 'No change', '不变')],
      correct: 0,
      why: T('Gom chung thì hôm miền Bắc bán chậm có thể bù cho miền Nam. Chia đều hai kho làm tồn an toàn tăng khoảng 41%.', 'Pooled stock lets a slow day in the North cover the South. An even split raises safety stock by about 41%.', '集中库存时，北部淡日可弥补南部需求。均分两仓会使安全库存增加约 41%。'),
    },
    {
      q: T('Khi nào mở kho thứ hai có lợi?', 'When does a second warehouse pay off?', '何时开第二个仓才划算？'),
      options: [T('Ngay khi có khách ở miền khác', 'As soon as you have customers elsewhere', '一有外地顾客就开'), T('Khi cước tiết kiệm được lớn hơn tiền thuê và vốn tồn thêm', 'When freight savings exceed the extra rent and stock', '节省的运费超过新增租金与库存成本时'), T('Khi hàng nặng', 'When goods are heavy', '货物较重时')],
      correct: 1,
      why: T('Tiết kiệm cước tăng theo số đơn, còn tiền thuê kho thì cố định. Vì vậy có một mức đơn hòa vốn.', 'Freight savings grow with volume while rent is fixed, so there is a break-even number of orders.', '节省的运费随订单增长，而租金固定，因此存在一个盈亏平衡的订单量。'),
    },
  ],
  returns: [
    {
      q: T('Một đơn thành công lãi 42 nghìn, một đơn hoàn lỗ 78 nghìn. Tỷ lệ hoàn bao nhiêu thì hết lãi?', 'A delivered order earns 42k and a refused one loses 78k. At what refusal rate is profit zero?', '成功一单赚 4.2 万，拒收一单亏 7.8 万。拒收率多少时利润为零？'),
      options: [T('35%', '35%', '35%'), T('54%', '54%', '54%'), T('50%', '50%', '50%')],
      correct: 0,
      why: T('Hòa vốn khi (1 − r) × 42 = r × 78, suy ra r = 42 / 120 = 35%. Biên lãi càng mỏng, ngưỡng này càng thấp.', 'Break-even is (1 − r) × 42 = r × 78, so r = 42 / 120 = 35%. The thinner the margin, the lower this limit.', '(1 − r) × 42 = r × 78，得 r = 42 / 120 = 35%。利润越薄，该界限越低。'),
    },
    {
      q: T('Vì sao không nên bắt mọi khách trả trước?', 'Why not require prepayment from everyone?', '为什么不应要求所有顾客预付？'),
      options: [T('Vì luật cấm', 'It is illegal', '法律禁止'), T('Vì mất cả nhiều khách tốt đang quen trả khi nhận', 'You also lose many good customers used to paying on delivery', '会流失许多习惯货到付款的好顾客'), T('Vì phí hoàn tăng', 'Return fees rise', '退货费上涨')],
      correct: 1,
      why: T('Lãi mất từ khách tốt bỏ đi có thể lớn hơn tiền tiết kiệm từ đơn xấu. Chỉ nên yêu cầu với nhóm rủi ro cao.', 'Profit lost from good customers can exceed what you save on bad orders. Ask only the high-risk group.', '好顾客流失的利润可能超过坏单省下的钱。只应对高风险群体提出要求。'),
    },
    {
      q: T('Giảm 3% cho khách trả trước có thể lỗ vì lý do nào?', 'Why might a 3% prepayment discount lose money?', '预付减 3% 为什么可能亏钱？'),
      options: [T('Vì phải giảm cho cả những người vốn đã trả trước', 'You also give it to people who prepaid anyway', '原本就预付的人也享受了折扣'), T('Vì khách ghét giảm giá', 'Customers dislike discounts', '顾客讨厌折扣'), T('Vì phí giao tăng', 'Shipping costs rise', '运费上涨')],
      correct: 0,
      why: T('Chi phí thật của ưu đãi gồm cả phần cho người không cần nó. Hãy so tổng tiền giảm với số đơn hoàn tránh được.', 'The true cost includes discounts to people who did not need one. Compare the total given away with the refusals avoided.', '优惠的真实成本包括给了不需要它的人。应将总折扣与避免的拒收作比较。'),
    },
  ],
  season: [
    {
      q: T('Hàng thường mất 2 tuần mới về. Muốn có hàng cho tuần 11.11 (tuần 3), đặt muộn nhất tuần nào?', 'Standard orders take 2 weeks. To have stock for the 11.11 week (week 3), order by which week?', '普通订货需 2 周到货。要赶上 11.11 当周（第 3 周），最晚哪周下单？'),
      options: [T('Tuần 1', 'Week 1', '第 1 周'), T('Tuần 2', 'Week 2', '第 2 周'), T('Tuần 3', 'Week 3', '第 3 周')],
      correct: 0,
      why: T('Đặt tuần 1 thì hàng về đầu tuần 3. Đặt tuần 2 chỉ kịp nếu trả thêm 15% cho hàng gấp.', 'An order in week 1 arrives at the start of week 3. In week 2 it only makes it with the 15% express surcharge.', '第 1 周下单，第 3 周初到货。第 2 周下单只有加价 15% 走加急才赶得上。'),
    },
    {
      q: T('Vì sao shop bán rất chạy vẫn có thể cạn tiền?', 'Why can a shop with booming sales run out of cash?', '为什么销量火爆的店仍可能现金断流？'),
      options: [T('Vì khách không trả tiền', 'Customers do not pay', '顾客不付款'), T('Vì tiền trả cho hàng nhập đi trước tiền bán về', 'Cash goes out for stock before sales money comes in', '进货的钱先付出，销售款后到账'), T('Vì thuế', 'Because of tax', '因为税')],
      correct: 1,
      why: T('Lợi nhuận và tiền mặt là hai chuyện khác nhau. Hàng đang trên đường và hàng nằm kho đều là tiền đã chi.', 'Profit and cash are different things. Goods in transit and on the shelf are money already spent.', '利润与现金是两回事。在途货物和库存都是已经花掉的钱。'),
    },
    {
      q: T('Hai tuần cuối trước khi kết thúc mùa, nên làm gì với việc nhập hàng?', 'What should you do about buying in the last two weeks of the season?', '季末最后两周，进货该怎么办？'),
      options: [T('Nhập mạnh để không thiếu', 'Buy heavily to avoid shortages', '大量进货避免缺货'), T('Ngừng nhập, bán bớt hàng đang có', 'Stop buying and sell down what you hold', '停止进货，消化现有库存'), T('Giữ như mọi tuần', 'Keep the same amount', '与往常一样')],
      correct: 1,
      why: T('Hàng về sau mùa chỉ thanh lý được 60% giá vốn. Tồn kho phải giảm dần trước khi nhu cầu giảm.', 'Stock that arrives after the season sells for only 60% of cost. Inventory must fall before demand does.', '季后到货只能按成本的 60% 清仓。库存必须先于需求下降。'),
    },
  ],
};

export const OP_FAQ: { q: Tri; a: Tri }[] = [
  {
    q: T('Phòng này khác Phòng Marketing và Phòng Kinh tế nền tảng ở đâu?', 'How is this different from the Marketing and Platform Economics labs?', '本实验室与营销、平台经济实验室有何不同？'),
    a: T(
      'Phòng Marketing lo kéo khách và phí sàn, Phòng Kinh tế nền tảng đóng vai chủ sàn. Phòng này đứng ở kho của người bán: nhập hàng, giữ hàng, đóng gói, giao và xử lý đơn hoàn.',
      'The Marketing lab covers acquiring customers and marketplace fees; the Platform Economics lab puts you in charge of a marketplace. This one stands in the seller’s warehouse: buying, holding, packing, shipping and handling returns.',
      '营销实验室关注获客与平台费用，平台经济实验室让你经营平台。本实验室站在卖家的仓库里：进货、存货、打包、发货与处理退货。',
    ),
  },
  {
    q: T('Tôi dùng số liệu cửa hàng của mình được không?', 'Can I use my own shop’s data?', '可以使用我自己店铺的数据吗？'),
    a: T(
      'Được. Bài 1 nhận số bán theo ngày, bài 4 nhận bảng hàng gồm giá vốn, giá bán, tồn và số bán từng tháng. Dữ liệu được tính ngay trên trình duyệt. Nó chỉ rời máy khi bạn bấm hỏi Cố vấn AI, và khi đó chỉ gửi các con số tổng hợp.',
      'Yes. Lesson 1 takes daily sales; lesson 4 takes a product table with cost, price, stock and monthly sales. Everything is computed in your browser. Data leaves your device only if you ask the AI coach, and then only as summary figures.',
      '可以。第 1 课接受每日销量，第 4 课接受包含成本、售价、库存与月销量的商品表。所有计算都在浏览器中完成。只有当你点击询问 AI 教练时，才会发送汇总数字。',
    ),
  },
  {
    q: T('Cước giao hàng trong bài 6 có đúng không?', 'Are the delivery fees in lesson 6 accurate?', '第 6 课的运费准确吗？'),
    a: T(
      'Cước lấy từ bảng giá GHTK áp dụng từ 18/12/2026 cho hàng gửi từ Hà Nội và TP.HCM, cộng phụ phí nhiên liệu 5%. Trang gốc không ghi tên vùng trên từng cột nên cách ghép cột là suy luận của chúng tôi. Đơn bán qua sàn dùng mức cước riêng của sàn.',
      'They come from GHTK’s price list effective 18 December 2026 for parcels sent from Hanoi and Ho Chi Minh City, plus a 5% fuel surcharge. The source page does not label every column by zone, so the matching is our inference. Marketplace orders use the marketplace’s own rates.',
      '取自 GHTK 自 2026-12-18 起对河内与胡志明市发货的价目表，另加 5% 燃油附加费。原页面未逐列标注区域，列与区域的对应为我们的推断。平台订单使用平台自己的运费。',
    ),
  },
  {
    q: T('Tỷ lệ hoàn hàng ở Việt Nam là bao nhiêu?', 'What is the return rate in Vietnam?', '越南的退货率是多少？'),
    a: T(
      'Không có con số chính thức thống nhất. Báo Thương Trường tháng 2/2026 dẫn các báo cáo ngành ở mức 20–30%, trong khi một người bán phát biểu trên VnEconomy ngày 16/12/2026 xem dưới 10% là an toàn. Bạn nên nhập tỷ lệ của chính mình.',
      'There is no single official figure. In February 2026 Thuong Truong cited industry reports of 20–30%, while a seller quoted by VnEconomy on 16 December 2026 called below 10% safe. Use your own rate.',
      '没有统一的官方数字。《Thuong Truong》2026 年 2 月引用行业报告称为 20–30%，而 VnEconomy 2026 年 12 月 16 日引述的一位卖家认为低于 10% 才安全。建议填入你自己的数据。',
    ),
  },
  {
    q: T('Khách mua online có quyền trả hàng trong 30 ngày không?', 'Can online buyers return goods within 30 days?', '网购顾客可以在 30 天内退货吗？'),
    a: T(
      'Theo Điều 38 Luật Bảo vệ quyền lợi người tiêu dùng 2023, với giao dịch từ xa, người mua được đơn phương chấm dứt hợp đồng trong 30 ngày khi người bán cung cấp thông tin sai hoặc thiếu. Đây không phải quyền đổi ý vô điều kiện; ngoài trường hợp đó thì theo chính sách của shop hoặc sàn. Đọc văn bản luật hiện hành trước khi áp dụng.',
      'Under Article 38 of the 2023 Consumer Protection Law, a buyer in a distance sale may terminate within 30 days when the seller gave wrong or incomplete information. It is not an unconditional change-of-mind right; otherwise the shop’s or marketplace’s policy applies. Check the current text of the law before relying on this.',
      '根据 2023 年《消费者权益保护法》第 38 条，在远程交易中，若卖家提供的信息错误或不完整，买家可在 30 天内单方终止合同。这并非无条件反悔权；其他情况按店铺或平台政策处理。适用前请查阅现行法律文本。',
    ),
  },
  {
    q: T('Giảng viên dùng phòng này trên lớp thế nào?', 'How can lecturers use this lab in class?', '教师如何在课堂上使用本实验室？'),
    a: T(
      'Mỗi bài 8 đến 12 phút, mở bằng đường dẫn riêng. Trò chơi 12 tuần cho mọi nhóm gặp đúng cùng nhu cầu và sự cố trong một kịch bản, nên điểm giữa các nhóm so sánh được.',
      'Each lesson takes 8 to 12 minutes and has its own link. In the 12-week game every team faces the same demand and events within a scenario, so scores are comparable.',
      '每课 8 至 12 分钟，有独立链接。在 12 周游戏中，同一情景下所有小组面对相同的需求与事件，因此得分可以比较。',
    ),
  },
];
