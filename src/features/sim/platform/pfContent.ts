/**
 * Nội dung tĩnh của Phòng Thí nghiệm Kinh tế nền tảng (/mo-phong/kinh-te-nen-tang/): 7 bài, câu đố, FAQ.
 * Khối SSR trong api/ssr_render.php sinh từ tệp này: node scripts/sync-platform-lab-ssr.mjs
 */
import { T, type Tri } from './pfData.ts';

export type PfModuleId = 'network' | 'pricing' | 'launch' | 'surge' | 'race' | 'take' | 'arena';

export interface PfModuleMeta {
  id: PfModuleId;
  slug: string;
  minutes: number;
  title: Tri;
  summary: Tri;
}

export const PF_NAME = T('Phòng Thí nghiệm Kinh tế nền tảng', 'Platform Economics Lab', '平台经济实验室');
export const PF_SEO_TITLE = T(
  'Mô phỏng Kinh tế nền tảng: hiệu ứng mạng lưới, định giá hai phía, trợ giá, chiết khấu',
  'Platform economics simulator: network effects, two-sided pricing, subsidies, take rates',
  '平台经济模拟：网络效应、双边定价、补贴与抽成',
);
export const PF_SEO_DESC = T(
  'Điều hành một sàn kiểu Shopee hoặc Grab trên trình duyệt. 7 bài: khối lượng tới hạn, định giá hai phía, khởi động từ số 0, giá động gọi xe, cuộc đua thắng hết, chiết khấu và giao dịch ngoài sàn, rồi 12 quý làm CEO.',
  'Run a Shopee- or Grab-style platform in your browser. 7 lessons: critical mass, two-sided pricing, starting from zero, surge pricing, winner-take-all races, take rates and off-platform deals, then 12 quarters as CEO.',
  '在浏览器中经营一个类似 Shopee 或 Grab 的平台。7 课：临界规模、双边定价、冷启动、动态定价、赢家通吃、抽成与场外交易，最后担任 12 个季度的 CEO。',
);

export const PF_MODULES: PfModuleMeta[] = [
  {
    id: 'network',
    slug: 'hieu-ung-mang-luoi',
    minutes: 7,
    title: T('Hiệu ứng mạng lưới và khối lượng tới hạn', 'Network effects and critical mass', '网络效应与临界规模'),
    summary: T(
      'Cùng một ứng dụng, cùng một mức giá, có thể bùng nổ hoặc chết yểu tùy vào số người dùng ban đầu. Tìm ngưỡng phải vượt qua và mức giá cao nhất mà mạng lưới còn đứng được.',
      'The same app at the same price can take off or die depending on how many people start with it. Find the threshold it must pass and the highest price the network can bear.',
      '同一款应用、同样的价格，可能爆发也可能夭折，取决于初始用户数。找出必须越过的门槛，以及网络能承受的最高价格。',
    ),
  },
  {
    id: 'pricing',
    slug: 'dinh-gia-hai-phia',
    minutes: 9,
    title: T('Định giá hai phía: ai trả tiền, ai được trợ giá', 'Two-sided pricing: who pays and who is subsidised', '双边定价：谁付费，谁被补贴'),
    summary: T(
      'Tự đặt giá cho người mua và người bán, rồi so với mức giá tối ưu của mô hình Armstrong. Thấy vì sao một phía được dùng dưới giá vốn mà nền tảng vẫn lãi hơn.',
      'Set prices for buyers and sellers yourself, then compare with the optimum of the Armstrong model. See why serving one side below cost can raise platform profit.',
      '自己为买家和卖家定价，再与 Armstrong 模型的最优价格比较。看清为何让一方低于成本使用，平台反而赚得更多。',
    ),
  },
  {
    id: 'launch',
    slug: 'con-ga-qua-trung',
    minutes: 8,
    title: T('Con gà và quả trứng: khởi động từ số 0', 'Chicken and egg: starting from zero', '先有鸡还是先有蛋：从零启动'),
    summary: T(
      'Có một khoản vốn và 12 quận trống. Rải đều cả thành phố hay dồn vào vài quận, trợ giá người mua hay người bán, có nên tặng công cụ bán hàng miễn phí?',
      'You have a budget and 12 empty districts. Spread across the city or focus on a few, subsidise buyers or sellers, give sellers a free tool?',
      '你有一笔资金和 12 个空白城区。全城铺开还是集中几个区？补贴买家还是卖家？要不要送卖家免费工具？',
    ),
  },
  {
    id: 'surge',
    slug: 'gia-dong-goi-xe',
    minutes: 9,
    title: T('Gọi xe trời mưa: giá động và thời gian chờ', 'Ride-hailing in the rain: surge pricing and waiting time', '雨天叫车：动态定价与等待时间'),
    summary: T(
      'Khi khách quá đông, tài xế phải chạy xa để đón nên số chuyến lại giảm. Chỉnh hệ số giá để kéo thị trường ra khỏi vòng luẩn quẩn, và xem khách, tài xế, nền tảng được mất gì.',
      'When demand is too high, drivers travel far for each pick-up and completed trips fall. Adjust the surge multiplier to break the spiral and see what riders, drivers and the platform gain or lose.',
      '需求过高时，司机要跑很远接客，完成的行程反而减少。调整加价倍数打破恶性循环，看乘客、司机与平台各自得失。',
    ),
  },
  {
    id: 'race',
    slug: 'canh-tranh-thang-het',
    minutes: 9,
    title: T('Cuộc đua hai nền tảng: khi nào một bên thắng hết', 'Two-platform race: when does the winner take all', '双平台竞赛：何时赢家通吃'),
    summary: T(
      'Dùng nhiều ứng dụng cùng lúc, chi phí chuyển đổi và sức hút mạng lưới quyết định thị trường chia đôi hay nghiêng hẳn. Đối chiếu với thị phần Shopee, TikTok Shop, Xanh SM, Grab năm 2026 và chỉ số tập trung HHI.',
      'Using several apps at once, switching costs and network pull decide whether a market splits or tips. Compare with 2026 shares of Shopee, TikTok Shop, Xanh SM and Grab and the HHI concentration index.',
      '多平台并用、转换成本与网络吸引力决定市场是平分还是倾斜。对照 2026 年 Shopee、TikTok Shop、Xanh SM、Grab 的份额与 HHI 集中度指数。',
    ),
  },
  {
    id: 'take',
    slug: 'chiet-khau-giao-dich-ngoai-san',
    minutes: 8,
    title: T('Chiết khấu bao nhiêu là vừa: chuyển phí và giao dịch ngoài sàn', 'How high should the take rate be: pass-through and off-platform deals', '抽成多少才合适：费用转嫁与场外交易'),
    summary: T(
      'Tăng phí thì người bán tăng giá, đơn giảm, và khách quen hẹn nhau giao dịch riêng. Tìm mức chiết khấu có lãi nhất cho bán hàng, gọi xe, gia sư và đặt phòng.',
      'Raise the fee and sellers raise prices, orders fall and regulars deal privately. Find the most profitable take rate for retail, rides, tutoring and room booking.',
      '提高费用后卖家涨价、订单减少，熟客转为私下交易。为零售、网约车、家教与订房找出最赚钱的抽成。',
    ),
  },
  {
    id: 'arena',
    slug: 'dau-truong-dieu-hanh-san',
    minutes: 15,
    title: T('Đấu trường điều hành sàn: 12 quý làm CEO', 'Platform CEO arena: 12 quarters in charge', '平台 CEO 竞技场：执掌 12 个季度'),
    summary: T(
      'Cầm 2.000 tỷ đồng, đấu với một đối thủ lớn hơn. Mỗi quý chọn mức trợ giá, chiết khấu, quảng bá và đầu tư tin cậy, ứng phó chiến tranh giá, hàng giả, luật mới. Cuối 3 năm so với ba chiến lược mẫu.',
      'Start with 2 trillion VND against a larger rival. Each quarter set subsidies, take rate, marketing and trust spending while handling price wars, counterfeits and new rules. After 3 years, compare with three sample strategies.',
      '以 2 万亿越南盾起步，对抗更大的对手。每季度决定补贴、抽成、营销与信任投入，应对价格战、假货与新法规。三年后与三种示例策略比较。',
    ),
  },
];

export const moduleBySlug = (slug?: string): PfModuleMeta | undefined => PF_MODULES.find((m) => m.slug === slug);
export const moduleIndex = (id: PfModuleId): number => PF_MODULES.findIndex((m) => m.id === id);

export interface TriQuizItem {
  q: Tri;
  options: Tri[];
  correct: number;
  why: Tri;
}

const Q = (q: Tri, options: Tri[], correct: number, why: Tri): TriQuizItem => ({ q, options, correct, why });

export const PF_QUIZZES: Record<PfModuleId, TriQuizItem[]> = {
  network: [
    Q(
      T('Số người dùng ban đầu thấp hơn khối lượng tới hạn thì điều gì xảy ra?', 'What happens if the starting user base is below critical mass?', '初始用户低于临界规模会怎样？'),
      [T('Mạng lưới vẫn lớn dần, chỉ chậm hơn', 'It still grows, only more slowly', '仍会增长，只是更慢'), T('Người dùng rời đi dần cho tới khi về 0', 'Users drift away until it reaches zero', '用户逐渐流失直至归零'), T('Đứng yên ở mức ban đầu', 'It stays where it started', '停留在初始水平')],
      1,
      T('Dưới ngưỡng, giá trị nhận được thấp hơn giá phải trả với phần lớn người dùng, nên mỗi người rời đi lại khiến người khác muốn rời theo.', 'Below the threshold most users get less value than they pay, and each departure makes the next one more likely.', '低于门槛时，多数用户得到的价值低于价格，每个人离开又会促使其他人离开。'),
    ),
    Q(
      T('Giá trị mạng lưới tối đa 200 nghìn, giá trị dùng một mình bằng 0. Mức giá cao nhất mà mạng lưới còn đứng được là bao nhiêu?', 'Maximum network value is 200 thousand VND and standalone value is zero. What is the highest price the network can sustain?', '最大网络价值为 20 万越南盾，单独使用价值为 0。网络能维持的最高价格是多少？'),
      [T('200 nghìn', '200 thousand', '20 万'), T('100 nghìn', '100 thousand', '10 万'), T('50 nghìn', '50 thousand', '5 万')],
      2,
      T('Trong mô hình này giá cao nhất = giá trị dùng một mình + giá trị mạng lưới / 4 = 0 + 200/4 = 50 nghìn.', 'In this model the maximum price = standalone value + network value / 4 = 0 + 200/4 = 50 thousand.', '在本模型中，最高价格 = 单独使用价值 + 网络价值 / 4 = 0 + 200/4 = 5 万。'),
    ),
    Q(
      T('Cách nào làm khối lượng tới hạn biến mất hoàn toàn?', 'What removes the critical-mass problem altogether?', '哪种做法能让临界规模问题完全消失？'),
      [T('Giá không cao hơn giá trị khi dùng một mình', 'A price no higher than the standalone value', '价格不高于单独使用的价值'), T('Quảng cáo rầm rộ trong một tuần', 'A one-week advertising blitz', '一周的广告轰炸'), T('Tăng giá để tạo cảm giác cao cấp', 'A higher price to look premium', '提价以显得高端')],
      0,
      T('Khi sản phẩm đáng tiền ngay cả lúc chưa có ai khác dùng, người đầu tiên vẫn ở lại và mạng lưới tự lớn.', 'If the product is worth its price even when nobody else uses it, the first users stay and the network grows on its own.', '当产品在无人使用时也物有所值，首批用户就会留下，网络自行增长。'),
    ),
  ],
  pricing: [
    Q(
      T('Phía nào thường được trợ giá?', 'Which side is usually subsidised?', '通常哪一方会得到补贴？'),
      [T('Phía nhạy giá và đem lại nhiều lợi ích cho phía kia', 'The price-sensitive side that benefits the other side most', '对价格敏感且给另一方带来更多好处的一方'), T('Phía đông người hơn', 'The side with more people', '人数更多的一方'), T('Phía tốn chi phí phục vụ cao hơn', 'The side that costs more to serve', '服务成本更高的一方')],
      0,
      T('Công thức Armstrong trừ khỏi giá phần lợi ích mà người đó tạo cho phía bên kia. Lợi ích đó càng lớn và phía này càng nhạy giá thì giá càng thấp.', 'The Armstrong formula subtracts from the price the benefit a member creates for the other side. The larger it is, and the more price-sensitive the side, the lower the price.', 'Armstrong 公式从价格中减去该用户给另一方带来的好处。好处越大、该方越敏感，价格就越低。'),
    ),
    Q(
      T('Chi phí phục vụ người mua là 10, mỗi người mua đem lại lợi ích 62 cho phía người bán, phần cộng thêm do sức mạnh thị trường là 53. Giá tối ưu cho người mua?', 'Serving a buyer costs 10, each buyer creates 62 of benefit for sellers, and the market-power mark-up is 53. What is the optimal buyer price?', '服务一名买家成本为 10，每名买家给卖家带来 62 的好处，市场势力加价为 53。买家的最优价格是多少？'),
      [T('125', '125', '125'), T('1', '1', '1'), T('63', '63', '63')],
      1,
      T('Giá = chi phí − lợi ích cho phía kia + phần cộng thêm = 10 − 62 + 53 = 1.', 'Price = cost − benefit to the other side + mark-up = 10 − 62 + 53 = 1.', '价格 = 成本 − 对另一方的好处 + 加价 = 10 − 62 + 53 = 1。'),
    ),
    Q(
      T('Một phía được dùng dưới giá vốn. Có đủ để kết luận nền tảng bán phá giá không?', 'One side is served below cost. Is that enough to conclude predatory pricing?', '一方以低于成本的价格使用服务，是否足以认定掠夺性定价？'),
      [T('Có, giá dưới vốn luôn là phá giá', 'Yes, below-cost pricing is always predatory', '是，低于成本总是掠夺性定价'), T('Không, phải xét cả hai phía cùng lúc', 'No, both sides must be considered together', '否，必须同时考察两方')],
      1,
      T('Ở thị trường hai phía, giá dưới vốn ở một phía có thể là cách định giá bình thường, kể cả khi nền tảng độc quyền. Phải nhìn tổng doanh thu và chi phí hai phía.', 'In a two-sided market a below-cost price on one side can be ordinary pricing, even for a monopolist. Total revenue and cost across both sides must be examined.', '在双边市场中，一方低于成本可能是正常定价，即使平台是垄断者。必须看两方的总收入与总成本。'),
    ),
  ],
  launch: [
    Q(
      T('Vốn ít, vì sao nên dồn vào vài quận thay vì rải cả thành phố?', 'With little money, why focus on a few districts rather than the whole city?', '资金有限时，为何应集中几个城区而非全城铺开？'),
      [T('Vì chi phí mỗi người dùng ở một quận luôn rẻ hơn', 'Because each user is always cheaper in one district', '因为单区获客总是更便宜'), T('Vì người mua chỉ hưởng lợi từ người bán ở gần mình, nên phải đủ dày ở từng nơi', 'Because buyers only benefit from nearby sellers, so each place needs enough density', '因为买家只受益于附近的卖家，每个地方都需要足够密度')],
      1,
      T('Hiệu ứng mạng lưới của giao đồ ăn, gọi xe là hiệu ứng địa phương. Rải mỏng khiến không nơi nào vượt ngưỡng.', 'Network effects in food delivery and ride-hailing are local. Spreading thin leaves every place below its threshold.', '外卖、网约车的网络效应是本地性的。摊得太薄，任何地方都越不过门槛。'),
    ),
    Q(
      T('Tặng phần mềm quản lý cửa hàng miễn phí cho người bán giúp gì?', 'How does giving sellers free shop-management software help?', '向卖家免费提供店铺管理软件有何作用？'),
      [T('Người bán có lý do ở lại kể cả khi chưa có khách', 'Sellers have a reason to stay even before buyers arrive', '即使还没有买家，卖家也有理由留下'), T('Người mua thấy giá rẻ hơn', 'Buyers see lower prices', '买家看到更低的价格')],
      0,
      T('Công cụ tạo giá trị dùng một mình cho một phía, nhờ đó phá vòng luẩn quẩn chờ nhau.', 'The tool gives one side standalone value, which breaks the deadlock of each side waiting for the other.', '工具为一方创造单独使用价值，从而打破双方互相等待的僵局。'),
    ),
    Q(
      T('Hết trợ giá, người dùng rời đi gần hết. Kết luận nào hợp lý nhất?', 'Subsidies end and almost all users leave. What is the most sensible conclusion?', '补贴结束后用户几乎全部流失，最合理的结论是什么？'),
      [T('Cần trợ giá mãi mãi', 'Subsidise forever', '需要永远补贴'), T('Thị trường chưa vượt ngưỡng tự chạy: xem lại mật độ và giá trị cốt lõi', 'The market never became self-sustaining: revisit density and core value', '市场尚未越过自我维持门槛：应重新审视密度与核心价值')],
      1,
      T('Trợ giá chỉ có ích khi đưa được thị trường qua ngưỡng. Nếu không, tiền mua số người dùng tạm thời.', 'A subsidy is useful only if it carries the market past the threshold. Otherwise it rents temporary users.', '补贴只有在推动市场越过门槛时才有用，否则只是买来临时用户。'),
    ),
  ],
  surge: [
    Q(
      T('Vì sao khách quá đông có thể làm tổng số chuyến giảm?', 'Why can too many ride requests reduce completed trips?', '为什么叫车需求过多反而会减少完成的行程？'),
      [T('Tài xế tắt app hết', 'All drivers log off', '司机全部下线'), T('Xe rảnh còn ít nên phải chạy xa để đón, mỗi chuyến tốn nhiều giờ xe hơn', 'Few cars are idle, so pick-ups are far away and each trip uses more driver time', '空闲车辆太少，接客距离变远，每单耗费更多车时')],
      1,
      T('Thời gian chạy đi đón không sinh ra chuyến nào. Khi phần lớn đội xe đang đi đón khách ở xa, số chuyến hoàn thành giảm.', 'Time spent driving to a pick-up produces no trips. When most of the fleet is heading to distant riders, completed trips fall.', '去接客的时间不产生行程。当大部分车队都在赶往远处的乘客时，完成的行程就减少。'),
    ),
    Q(
      T('Giá động tác động lên phía nào của thị trường?', 'Which side of the market does surge pricing affect?', '动态定价影响市场的哪一方？'),
      [T('Chỉ khách', 'Riders only', '仅乘客'), T('Chỉ tài xế', 'Drivers only', '仅司机'), T('Cả hai: bớt nhu cầu và kéo thêm tài xế', 'Both: it trims demand and attracts drivers', '双方：抑制需求并吸引司机')],
      2,
      T('Giá cao làm một số khách hoãn chuyến và thu hút thêm tài xế. Nhờ đó còn đủ xe rảnh ở gần.', 'A higher price makes some riders wait and draws in drivers, which keeps enough idle cars nearby.', '较高价格让部分乘客推迟出行并吸引更多司机，从而保持附近有足够的空车。'),
    ),
    Q(
      T('Giờ vắng khách, tăng hệ số giá lên 2 lần thì sao?', 'In a quiet hour, what does a 2x multiplier do?', '在平峰时段把倍数提高到 2 会怎样？'),
      [T('Số chuyến giảm mà thời gian chờ hầu như không cải thiện', 'Trips fall while waiting time barely improves', '行程减少，等待时间几乎没有改善'), T('Số chuyến tăng', 'Trips increase', '行程增加')],
      0,
      T('Khi xe rảnh vốn đã đủ, giá cao chỉ đuổi khách. Giá động chỉ có lợi khi thị trường quá tải.', 'When enough cars are already idle, a high price only drives riders away. Surge helps when the market is overloaded.', '空车本就充足时，高价只会赶走乘客。动态定价只在市场过载时有益。'),
    ),
  ],
  race: [
    Q(
      T('Yếu tố nào giúp hai nền tảng cùng tồn tại?', 'What helps two platforms coexist?', '什么因素有助于两个平台共存？'),
      [T('Người bán bán trên cả hai sàn', 'Sellers list on both platforms', '卖家同时在两个平台销售'), T('Hiệu ứng mạng lưới mạnh hơn', 'Stronger network effects', '更强的网络效应'), T('Chi phí chuyển đổi bằng 0', 'Zero switching costs', '零转换成本')],
      0,
      T('Khi người bán có mặt ở cả hai nơi, sàn lớn không còn lợi thế về nguồn hàng, nên lực kéo về một phía yếu đi.', 'If sellers are present on both, the larger platform loses its supply advantage and the pull to one side weakens.', '卖家两边都在时，大平台失去货源优势，向一方倾斜的力量减弱。'),
    ),
    Q(
      T('Thị phần ba hãng là 50%, 30%, 20%. HHI bằng bao nhiêu?', 'Three firms have shares of 50%, 30% and 20%. What is the HHI?', '三家企业份额为 50%、30%、20%。HHI 是多少？'),
      [T('100', '100', '100'), T('3.800', '3,800', '3,800'), T('10.000', '10,000', '10,000')],
      1,
      T('HHI = 50² + 30² + 20² = 2.500 + 900 + 400 = 3.800.', 'HHI = 50² + 30² + 20² = 2,500 + 900 + 400 = 3,800.', 'HHI = 50² + 30² + 20² = 2,500 + 900 + 400 = 3,800。'),
    ),
    Q(
      T('Chi phí chuyển đổi cao có tác dụng gì trong mô hình này?', 'What do high switching costs do in this model?', '在本模型中，高转换成本有什么作用？'),
      [T('Làm thị trường nghiêng chậm hơn, nhưng không đổi được kết cục dài hạn', 'They slow the tipping but do not change the long-run outcome', '减缓倾斜，但不改变长期结局'), T('Luôn khiến hai bên chia đôi', 'They always produce an even split', '总是使双方平分')],
      0,
      T('Chỉ số nghiêng phụ thuộc sức hút mạng lưới và việc dùng nhiều nền tảng. Chi phí chuyển đổi chỉ quyết định tốc độ.', 'The tipping index depends on network pull and multi-homing. Switching costs set only the speed.', '倾斜指数取决于网络吸引力和多平台并用。转换成本只决定速度。'),
    ),
  ],
  take: [
    Q(
      T('Sàn tăng phí người bán. Ai thực sự gánh phần tăng?', 'The platform raises seller fees. Who actually bears the increase?', '平台提高卖家费用，实际由谁承担？'),
      [T('Chỉ người bán', 'Sellers only', '只有卖家'), T('Chỉ người mua', 'Buyers only', '只有买家'), T('Chia nhau, bên ít có lựa chọn khác gánh nhiều hơn', 'It is shared, and the side with fewer alternatives bears more', '双方分担，选择更少的一方承担更多')],
      2,
      T('Giống thuế: độ co giãn quyết định phần gánh, không phải tên người bị thu.', 'As with a tax, elasticities decide who bears it, not who is billed.', '与税收一样，由弹性决定承担比例，而非由向谁收取决定。'),
    ),
    Q(
      T('Vì sao nền tảng gia sư, giúp việc khó thu phí cao?', 'Why is it hard for tutoring or cleaning platforms to charge high fees?', '为什么家教、家政平台难以收取高费用？'),
      [T('Khách gặp một người rồi lặp lại nhiều lần, dễ hẹn nhau ngoài sàn', 'Clients rebook the same person and can easily deal off-platform', '客户反复找同一个人，容易转为场外交易'), T('Người làm dịch vụ không dùng điện thoại', 'Service workers do not use phones', '服务人员不使用手机')],
      0,
      T('Giao dịch càng lặp lại giữa cùng một cặp thì lợi ích của sàn sau lần đầu càng nhỏ, phí cao đẩy họ ra ngoài.', 'The more often the same pair repeats, the less the platform adds after the first match, so high fees push them out.', '同一对买卖双方重复越多，平台在首次撮合后的价值越小，高费用会把他们推出平台。'),
    ),
    Q(
      T('Cách bền vững nhất để giữ giao dịch trên sàn?', 'What is the most durable way to keep deals on the platform?', '让交易留在平台上最可持续的方法是什么？'),
      [T('Cấm trao đổi số điện thoại', 'Ban sharing phone numbers', '禁止交换电话号码'), T('Tăng giá trị mỗi giao dịch: bảo vệ thanh toán, đánh giá, bảo hiểm, giao hàng', 'Add value to each deal: payment protection, reviews, insurance, delivery', '提升每笔交易的价值：支付保障、评价、保险、配送')],
      1,
      T('Khi giá trị sàn đem lại cao hơn phí, hai bên tự nguyện ở lại. Chỉ cấm đoán thì họ tìm cách lách.', 'When the platform is worth more than its fee, both sides choose to stay. Bans alone invite workarounds.', '当平台价值高于费用时，双方自愿留下。单靠禁止只会催生规避。'),
    ),
  ],
  arena: [
    Q(
      T('Trợ giá 20% giá trị đơn và chỉ thu chiết khấu 6% thì mỗi đơn sàn lãi hay lỗ (chưa tính chi phí khác)?', 'With a 20% order subsidy and a 6% take rate, does each order make or lose money (before other costs)?', '补贴订单金额的 20%，只抽成 6%，每单赚还是亏（未计其他成本）？'),
      [T('Lãi 14%', 'Gains 14%', '赚 14%'), T('Lỗ 14%', 'Loses 14%', '亏 14%'), T('Hòa vốn', 'Breaks even', '持平')],
      1,
      T('6% − 20% = −14%. Bán càng nhiều càng lỗ, nên chỉ hợp lý trong thời gian ngắn để vượt ngưỡng.', '6% − 20% = −14%. More volume means bigger losses, so it makes sense only briefly, to pass the threshold.', '6% − 20% = −14%。卖得越多亏得越多，只适合短期用于越过门槛。'),
    ),
    Q(
      T('Thời điểm nào hợp lý để tăng chiết khấu?', 'When does raising the take rate make sense?', '何时提高抽成比较合理？'),
      [T('Ngay quý đầu để có doanh thu', 'In the first quarter, to get revenue', '第一季度就提高，以获得收入'), T('Khi hai phía đã đông và người bán được hưởng dịch vụ đáng tiền', 'Once both sides are large and sellers get services worth the fee', '当两方规模已大且卖家获得物有所值的服务时')],
      1,
      T('Thu phí sớm làm người bán không vào, kéo theo người mua không tới. Khi mạng lưới đã dày, người bán chịu phí vì lượng khách.', 'Charging early keeps sellers out, and then buyers do not come. Once the network is dense, sellers accept fees for the traffic.', '过早收费会让卖家不来，买家也就不来。网络变密后，卖家为了客流愿意付费。'),
    ),
    Q(
      T('Chỉ tối đa hóa thị phần có phải chiến lược tốt không?', 'Is maximising market share alone a good strategy?', '只追求市场份额最大化是好策略吗？'),
      [T('Có, thị phần luôn quyết định', 'Yes, share always decides', '是，份额总是决定一切'), T('Không, hết tiền trước khi có lãi thì thị phần cũng mất', 'No, running out of cash before turning a profit loses the share too', '否，若在盈利前耗尽资金，份额也会失去')],
      1,
      T('Chiến lược đốt tiền trong bài dẫn đầu thị phần rồi cạn vốn sau 3 đến 4 quý.', 'The cash-burning strategy in this lesson leads on share and then runs out of money within 3 to 4 quarters.', '本课中的烧钱策略份额领先，但在 3 到 4 个季度内耗尽资金。'),
    ),
  ],
};

export const PF_FAQ: { q: Tri; a: Tri }[] = [
  {
    q: T('Phòng thí nghiệm này dành cho ai?', 'Who is this lab for?', '这个实验室适合谁？'),
    a: T(
      'Sinh viên kinh tế số, thương mại điện tử, quản trị kinh doanh và người đang làm sản phẩm nền tảng. Không cần biết lập trình; chỉ cần kéo thanh trượt và đọc kết quả.',
      'Students of the digital economy, e-commerce and business, and people building platform products. No coding needed: move the sliders and read the results.',
      '适合数字经济、电子商务、工商管理专业的学生以及平台产品从业者。无需编程，只需拖动滑块并阅读结果。',
    ),
  },
  {
    q: T('Số liệu trong bài là thật hay giả lập?', 'Are the numbers real or simulated?', '课程中的数据是真实的还是模拟的？'),
    a: T(
      'Thị phần Shopee, TikTok Shop, Xanh SM, Grab, be và tỷ lệ chia tiền của be là số công bố năm 2026, có ghi nguồn. Còn tham số của các mô hình là minh họa để học cơ chế, không ước lượng từ doanh nghiệp nào.',
      'Shares for Shopee, TikTok Shop, Xanh SM, Grab and be, and the be revenue split, are published 2026 figures with sources. Model parameters are illustrative, chosen to teach the mechanism, and are not estimated from any company.',
      'Shopee、TikTok Shop、Xanh SM、Grab、be 的份额以及 be 的分成比例为 2026 年公开数据并注明来源。模型参数仅作教学示意，并非根据任何企业估计。',
    ),
  },
  {
    q: T('Các mô hình dựa trên lý thuyết nào?', 'Which theories are the models based on?', '模型基于哪些理论？'),
    a: T(
      'Khối lượng tới hạn theo Rohlfs (1974) và Katz, Shapiro (1985); định giá hai phía theo Rochet, Tirole (2003) và Armstrong (2006); giá động gọi xe theo Castillo, Knoepfle, Weyl (2017). Bài khởi động, chiết khấu và đấu trường là mô hình do VNEconomics dựng từ các ý đó.',
      'Critical mass follows Rohlfs (1974) and Katz and Shapiro (1985); two-sided pricing follows Rochet and Tirole (2003) and Armstrong (2006); surge pricing follows Castillo, Knoepfle and Weyl (2017). The launch, take-rate and arena lessons are VNEconomics models built on those ideas.',
      '临界规模依据 Rohlfs（1974）及 Katz 与 Shapiro（1985）；双边定价依据 Rochet 与 Tirole（2003）及 Armstrong（2006）；动态定价依据 Castillo、Knoepfle 与 Weyl（2017）。启动、抽成与竞技场课程为 VNEconomics 基于这些思想构建的模型。',
    ),
  },
  {
    q: T('Giảng viên dùng trên lớp như thế nào?', 'How can lecturers use it in class?', '教师如何在课堂上使用？'),
    a: T(
      'Mỗi bài khoảng 7 đến 15 phút, có đường dẫn riêng và câu hỏi cuối bài. Đấu trường luôn chạy cùng một chuỗi sự kiện trong mỗi kịch bản, nên cả lớp có thể thi với nhau trên cùng điều kiện và so điểm.',
      'Each lesson takes about 7 to 15 minutes and has its own link and closing questions. The arena always plays the same events within a scenario, so a class can compete under identical conditions and compare scores.',
      '每课约 7 至 15 分钟，有独立链接和课后问题。竞技场在每个情景中事件顺序固定，全班可在相同条件下比赛并比较分数。',
    ),
  },
  {
    q: T('Luật Việt Nam có quy định gì với nền tảng?', 'What does Vietnamese law require of platforms?', '越南法律对平台有哪些要求？'),
    a: T(
      'Luật Thương mại điện tử 2025 (số 122/2025/QH15) có hiệu lực từ 1/7/2026. Điều 15 yêu cầu nền tảng công khai tiêu chí chính khi dùng thuật toán để hạn chế hoặc ưu tiên hiển thị hàng hóa, dịch vụ. Hãy đọc văn bản gốc trước khi áp dụng vào việc thật.',
      'The 2025 E-commerce Law (No. 122/2025/QH15) took effect on 1 July 2026. Article 15 requires platforms to publish the main criteria when algorithms restrict or prioritise how goods and services are shown. Read the original text before relying on it.',
      '2025 年《电子商务法》（第 122/2025/QH15 号）自 2026 年 7 月 1 日起生效。第 15 条要求平台在使用算法限制或优先展示商品、服务时公开主要标准。实际应用前请阅读法律原文。',
    ),
  },
];

export const PF_DISCLAIMER = T(
  'Công cụ học tập. Tham số mô hình là minh họa, không phải dự báo hay tư vấn cho doanh nghiệp nào.',
  'A learning tool. Model parameters are illustrative, not forecasts or advice for any company.',
  '学习工具。模型参数仅作示意，不构成对任何企业的预测或建议。',
);
