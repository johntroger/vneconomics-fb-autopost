/**
 * Nội dung tĩnh của Phòng Kinh tế học hành vi (/mo-phong/kinh-te-hoc-hanh-vi/): 9 bài, câu đố, FAQ.
 * Bản cho bot (api/core/behavior_lab_ssr.php) sinh từ file này: sửa chữ xong chạy `npm run sync:behavior-ssr`
 * (tests/behavior_lab.test.mjs bắt lệch).
 */
import { T, type Tri } from './bhData.ts';
import type { TestId } from './bhModels.ts';

export type BhModuleId = TestId | 'profile';

export interface BhModuleMeta {
  id: BhModuleId;
  slug: string;
  minutes: number;
  title: Tri;
  summary: Tri;
}

export const BH_BASE = '/mo-phong/kinh-te-hoc-hanh-vi/';
export const BH_NAME = T('Phòng Kinh tế học hành vi', 'Behavioral Economics Lab', '行为经济学实验室');
export const BH_SEO_TITLE = T(
  'Mô phỏng Kinh tế học hành vi: tự đo thiên kiến khi đầu tư và mua sắm | VNEconomics',
  'Behavioral Economics Lab: measure your own investing and shopping biases | VNEconomics',
  '行为经济学模拟：测出你投资与购物时的偏差 | VNEconomics',
);
export const BH_SEO_DESC = T(
  '8 thí nghiệm miễn phí bạn tự làm rồi xem kết quả của chính mình: neo giá, sợ mất mát, cách diễn đạt, tự tin quá mức, bán lời giữ lỗ, bẫy mua sắm, thiên lệch hiện tại, chi phí chìm. Có hồ sơ cá nhân và bảng tổng hợp cho cả lớp.',
  '8 free experiments you take yourself and then see your own results: anchoring, loss aversion, framing, overconfidence, the disposition effect, shopping traps, present bias and sunk costs. With a personal profile and a class summary.',
  '8 个免费实验，亲自参与后查看自己的结果：锚定、损失厌恶、框架效应、过度自信、处置效应、购物陷阱、现时偏好与沉没成本。附个人档案与班级汇总。',
);
export const BH_DISCLAIMER = T(
  'Các bài đo ngắn để học, không phải trắc nghiệm tâm lý và không phải lời khuyên đầu tư. Kết quả của một người dao động nhiều giữa các lần làm. Câu trả lời chỉ lưu trên trình duyệt của bạn.',
  'These are short teaching measures, not psychological tests or investment advice. One person’s result varies a lot from one attempt to the next. Your answers stay in your browser.',
  '这些是用于教学的简短测量，并非心理测试，也不构成投资建议。同一个人每次的结果会有较大波动。你的答案只保存在浏览器中。',
);

export const BH_MODULES: BhModuleMeta[] = [
  {
    id: 'anchor', slug: 'neo-gia-uoc-luong', minutes: 7,
    title: T('Neo giá: con số cho sẵn kéo bạn đi bao xa?', 'Anchoring: how far does a given number pull you?', '锚定效应：给定的数字能把你拉多远？'),
    summary: T('Ước lượng 8 con số, mỗi câu kèm một mốc chọn ngẫu nhiên. Trang tính chỉ số neo của riêng bạn và khả năng kết quả đó chỉ là may rủi.', 'Estimate 8 quantities, each shown with a randomly chosen reference number. The page computes your own anchoring index and how likely it is to be luck.', '估计 8 个数值，每题附带一个随机参考数。页面会算出你的锚定指数，以及该结果纯属偶然的可能性。'),
  },
  {
    id: 'loss', slug: 'so-mat-mat', minutes: 8,
    title: T('Sợ mất mát: mất 1 đồng đau bằng được mấy đồng?', 'Loss aversion: how many dong won make up for one lost?', '损失厌恶：赢多少才能抵消输一块钱的痛？'),
    summary: T('Nhận hay từ chối 15 lần tung đồng xu ở ba mức tiền để tìm hệ số sợ mất mát của bạn, rồi xem nên bao lâu mới mở bảng giá một lần.', 'Accept or refuse 15 coin flips at three stakes to find your loss-aversion coefficient, then see how rarely you should check your portfolio.', '在三档金额下接受或拒绝 15 次抛硬币，找出你的损失厌恶系数，再看看多久才该查看一次行情。'),
  },
  {
    id: 'frame', slug: 'cach-dien-dat-va-may-rui', minutes: 7,
    title: T('Chắc chắn hay may rủi: cách hỏi có đổi được ý bạn?', 'Sure thing or gamble: can wording change your mind?', '确定还是冒险：换个问法你会改主意吗？'),
    summary: T('8 lựa chọn kinh điển của Kahneman và Tversky, trộn thứ tự. Sau đó so từng câu của bạn với kết quả gốc và tính vì sao vé số lẫn bảo hiểm đều bán chạy.', 'Eight classic Kahneman and Tversky choices in random order. Then compare yours with the original results and work out why both lottery tickets and insurance sell.', 'Kahneman 与 Tversky 的 8 个经典选择，随机排序。随后与原始结果对照，并计算为何彩票和保险都卖得好。'),
  },
  {
    id: 'over', slug: 'tu-tin-qua-muc', minutes: 8,
    title: T('Tự tin quá mức: chắc 90% thì đúng được mấy câu?', 'Overconfidence: when you are 90% sure, how often are you right?', '过度自信：你有九成把握时，实际对几题？'),
    summary: T('Đưa ra khoảng chắc 90% cho 10 câu hỏi rồi đếm số câu trúng. Phần sau tính phí giao dịch ăn mất bao nhiêu khi mua bán liên tục.', 'Give a 90% range for 10 questions and count the hits. Then see how much trading costs eat when you buy and sell all the time.', '为 10 道题给出九成把握的区间，看命中几题。随后计算频繁买卖时交易成本会吃掉多少收益。'),
  },
  {
    id: 'disposition', slug: 'ban-loi-giu-lo', minutes: 12,
    title: T('Bán lời giữ lỗ: 12 vòng giao dịch với 6 cổ phiếu', 'Selling winners, keeping losers: 12 rounds with 6 stocks', '卖盈持亏：6 只股票的 12 轮交易'),
    summary: T('Quản lý 80 triệu đồng giả lập. Trang đếm bạn chốt lời và cắt lỗ thường xuyên đến đâu, so với 10.000 tài khoản thật và ba nhà đầu tư tự động trên đúng chuỗi giá đó.', 'Manage 80 million simulated dong. The page counts how readily you take gains and cut losses, against 10,000 real accounts and three automatic investors on the same prices.', '管理 8000 万越南盾模拟资金。页面统计你止盈与止损的频率，并与 1 万个真实账户及同一行情下的三位自动投资者比较。'),
  },
  {
    id: 'shopping', slug: 'bay-mua-sam', minutes: 7,
    title: T('Bẫy mua sắm: cách bày hàng đổi lựa chọn của bạn mấy lần?', 'Shopping traps: how often does the display change your choice?', '购物陷阱：陈列方式改变了你几次选择？'),
    summary: T('12 màn mua hàng, mỗi tình huống xuất hiện hai lần theo hai cách bày. Tìm xem gói mồi, giá 0 đồng, miễn phí giao, giá gạch và ô tích sẵn tác động thế nào tới bạn.', 'Twelve shopping screens, each situation shown twice in two layouts. See how decoys, zero prices, free shipping, crossed-out prices and pre-ticked boxes affect you.', '12 个购物画面，每种情形以两种陈列各出现一次。看看诱饵套餐、零元价、包邮、划线价与默认勾选如何影响你。'),
  },
  {
    id: 'present', slug: 'thien-lech-hien-tai', minutes: 8,
    title: T('Thiên lệch hiện tại: vì sao "tháng sau tiết kiệm" cứ lặp lại?', 'Present bias: why does “I’ll save next month” keep coming back?', '现时偏好：为何总说“下个月再存钱”？'),
    summary: T('12 lần chọn tiền sớm hay tiền muộn để đo β và δ của bạn, rồi so ba kế hoạch tiết kiệm: làm ngay, trì hoãn, và tự tăng theo lương.', 'Twelve choices between sooner and later money measure your β and δ. Then compare three savings plans: start now, delay, or step up with each raise.', '通过 12 次早拿与晚拿的选择测出你的 β 与 δ，再比较三种储蓄计划：立即开始、拖延、随加薪递增。'),
  },
  {
    id: 'sunk', slug: 'chi-phi-chim', minutes: 6,
    title: T('Chi phí chìm: đã lỡ bỏ tiền thì có nên đi tiếp?', 'Sunk costs: you have already paid, so should you go on?', '沉没成本：钱已经花了，还要继续吗？'),
    summary: T('Chấm khả năng đi tiếp trong 8 tình huống, trong đó từng cặp chỉ khác số tiền đã bỏ ra. Sau đó dùng máy tính quyết định cho việc bạn đang phân vân.', 'Rate how likely you are to carry on in 8 situations, where each pair differs only in money already spent. Then use the decision calculator on a choice of your own.', '为 8 个情境中继续下去的可能性打分，每对情境只差已花的钱。然后用决策计算器处理你自己的难题。'),
  },
  {
    id: 'profile', slug: 'ho-so-thien-kien-va-lop-hoc', minutes: 6,
    title: T('Hồ sơ thiên kiến của bạn và bảng tổng hợp cả lớp', 'Your bias profile and the class summary', '你的偏差档案与班级汇总'),
    summary: T('Gom kết quả 8 thí nghiệm, chọn quy tắc tự bảo vệ và lấy mã một dòng. Giảng viên dán mã của sinh viên để xem phân bố của cả lớp ngay trên máy.', 'Gather the 8 results, choose rules to protect yourself and get a one-line code. Lecturers paste student codes to see the class distribution on their own device.', '汇总 8 项结果，选择自我保护规则并获取一行代码。教师粘贴学生代码，即可在本机查看全班分布。'),
  },
];

export const moduleBySlug = (slug?: string): BhModuleMeta | undefined => BH_MODULES.find((m) => m.slug === slug);
export const moduleIndex = (id: BhModuleId): number => BH_MODULES.findIndex((m) => m.id === id);

export interface TriQuizItem {
  q: Tri;
  options: Tri[];
  correct: number;
  why: Tri;
}

export const BH_QUIZZES: Record<BhModuleId, TriQuizItem[]> = {
  anchor: [
    {
      q: T('Vì sao trang chọn mốc cao hay thấp một cách ngẫu nhiên?', 'Why does the page pick the high or low number at random?', '为什么页面要随机选择高或低的参考数？'),
      options: [T('Để mốc không mang thông tin về đáp án', 'So the number carries no information about the answer', '使参考数不含答案信息'), T('Để câu hỏi khó hơn', 'To make the question harder', '让题目更难'), T('Để ai cũng thấy cùng một số', 'So everyone sees the same number', '让所有人看到同一个数字')],
      correct: 0,
      why: T('Khi mốc là ngẫu nhiên, chênh lệch giữa hai nhóm câu chỉ có thể do bị kéo hoặc do may rủi, không phải do mốc gợi ý đúng.', 'With random numbers, a gap between the two sets of questions can only come from the pull or from luck, not from a helpful hint.', '参考数随机时，两组题的差距只可能来自牵引或运气，而不是有用的提示。'),
    },
    {
      q: T('Người bán nhà ra giá đầu tiên rất cao. Cách đối phó hợp lý nhất?', 'A home seller opens with a very high price. What is the best response?', '卖房者开出很高的首个报价，最合理的应对是？'),
      options: [T('Lấy giá đó trừ đi 10%', 'Take that price less 10%', '在该价格上减 10%'), T('Dùng con số mình đã tính từ giá giao dịch quanh đó', 'Use the figure you worked out from nearby sales', '用自己依据周边成交价算出的数字'), T('Trả lời thật nhanh', 'Answer very quickly', '尽快回应')],
      correct: 1,
      why: T('Trừ 10% vẫn là đi từ mốc của người bán. Tự định giá trước khi nghe giá thì mốc là của bạn.', 'Taking 10% off still starts from the seller’s number. Valuing it before you hear the price makes the anchor yours.', '减 10% 仍以卖方数字为起点。在听到报价前自行估值，锚就是你自己的。'),
    },
    {
      q: T('Chỉ số neo của bạn là 0,3 và khả năng do may rủi là 25%. Kết luận nào đúng?', 'Your index is 0.3 and the chance of luck is 25%. Which conclusion is right?', '你的指数为 0.3，偶然可能性为 25%。哪个结论正确？'),
      options: [T('Bạn chắc chắn bị neo', 'You are certainly anchored', '你一定受锚定影响'), T('Bạn miễn nhiễm với neo', 'You are immune', '你完全不受影响'), T('Có dấu hiệu bị kéo, nhưng 8 câu chưa đủ để chắc', 'There is a sign of a pull, but 8 questions are not enough to be sure', '有受牵引的迹象，但 8 题还不足以确定')],
      correct: 2,
      why: T('Đo một người bằng 8 câu rất nhiễu. Gộp chỉ số của cả lớp mới cho kết luận chắc, vì vậy bài cuối có bảng tổng hợp lớp.', 'Measuring one person with 8 questions is noisy. Pooling a whole class gives a firm conclusion, which is why the last lesson has a class table.', '用 8 道题测一个人噪声很大。汇总全班才能得出可靠结论，因此最后一课提供班级汇总。'),
    },
  ],
  loss: [
    {
      q: T('Hệ số sợ mất mát λ = 2 nghĩa là gì?', 'What does a loss-aversion coefficient of 2 mean?', '损失厌恶系数 λ = 2 表示什么？'),
      options: [T('Bạn thua gấp đôi người khác', 'You lose twice as much as others', '你的亏损是别人的两倍'), T('Mất 1 triệu nặng như được 2 triệu', 'Losing 1 million weighs as much as gaining 2 million', '损失 100 万的分量等于获得 200 万'), T('Bạn chỉ chấp nhận rủi ro 2%', 'You accept only 2% risk', '你只接受 2% 的风险')],
      correct: 1,
      why: T('λ là tỷ số giữa mức lời tối thiểu và mức lỗ để bạn chịu tung đồng xu. Tổng hợp 607 ước lượng cho bình quân khoảng 1,8 đến 2,1.', 'λ is the smallest gain you need divided by the loss at stake in a fair coin flip. A review of 607 estimates puts the average at about 1.8 to 2.1.', 'λ 是你接受抛硬币所需的最低收益与损失之比。对 607 个估计值的汇总显示平均约为 1.8 至 2.1。'),
    },
    {
      q: T('Vì sao xem giá mỗi ngày làm cổ phiếu có vẻ tệ hơn?', 'Why does checking prices daily make stocks look worse?', '为什么每天看盘会让股票显得更糟？'),
      options: [T('Vì ngày nào cũng gần nửa khả năng thấy lỗ, mà lỗ nặng hơn lời', 'Almost half of all days show a loss, and losses weigh more', '几乎一半的日子会看到亏损，而亏损感受更重'), T('Vì giá giảm nhiều hơn khi có người xem', 'Prices fall more when watched', '有人看时价格跌得更多'), T('Vì phí tăng theo số lần xem', 'Fees rise with each look', '查看次数越多费用越高')],
      correct: 0,
      why: T('Khoảng xem càng dài thì khả năng thấy lỗ càng nhỏ. Cùng một khoản đầu tư, người xem thưa thấy dễ chịu hơn người xem dày.', 'The longer the interval, the smaller the chance of seeing a loss. The same investment feels better to someone who looks rarely.', '间隔越长，看到亏损的概率越小。同一笔投资，少看的人感觉更好。'),
    },
    {
      q: T('Vì sao bài này hỏi ở ba mức tiền khác nhau?', 'Why does this lesson ask at three stakes?', '本课为何设三档金额？'),
      options: [T('Vì mức sợ có thể tăng khi số tiền lớn lên', 'Because the fear may grow with the stake', '因为金额越大恐惧可能越强'), T('Để câu hỏi dài hơn', 'To make it longer', '为了延长测试'), T('Vì λ là hằng số vật lý', 'Because λ is a physical constant', '因为 λ 是物理常数')],
      correct: 0,
      why: T('Mất 200 nghìn và mất 20 triệu tác động rất khác tới đời sống. Một người có thể thoải mái ở mức nhỏ mà rất thận trọng ở mức lớn, và điều đó không hẳn là thiên kiến.', 'Losing 200 thousand and losing 20 million affect your life very differently. Being relaxed at small stakes and careful at large ones is not necessarily a bias.', '损失 20 万与 2000 万越南盾对生活的影响截然不同。小额时放松、大额时谨慎，未必是偏差。'),
    },
  ],
  frame: [
    {
      q: T('"Giữ được 200 trong 600 triệu" và "mất 400 trong 600 triệu" khác nhau ở đâu?', 'How do “keep 200 of 600 million” and “lose 400 of 600 million” differ?', '“600 中保住 200”与“600 中损失 400”有何不同？'),
      options: [T('Số tiền cuối cùng', 'The final amount', '最终金额'), T('Chỉ ở cách diễn đạt', 'Only in the wording', '只有表述方式'), T('Xác suất', 'The probability', '概率')],
      correct: 1,
      why: T('Cả hai đều để lại 200 triệu. Đổi ý giữa hai cách nói nghĩa là mốc so sánh đã đổi, còn thực tế thì không.', 'Both leave you with 200 million. Changing your mind means the reference point moved while the facts did not.', '两者都剩下 2 亿越南盾。若改变选择，说明参照点变了，而事实没有变。'),
    },
    {
      q: T('Vì sao một người có thể vừa mua vé số vừa mua bảo hiểm?', 'Why might one person buy both lottery tickets and insurance?', '为什么同一个人会既买彩票又买保险？'),
      options: [T('Vì cả hai đều có lời về kỳ vọng', 'Both have a positive expected value', '两者期望值都为正'), T('Vì người đó không biết đếm', 'They cannot count', '因为不会计算'), T('Vì xác suất rất nhỏ được cảm nhận lớn hơn thực tế', 'Because very small probabilities feel larger than they are', '因为极小概率被感觉得比实际更大')],
      correct: 2,
      why: T('Phóng đại xác suất nhỏ làm vừa thích giải độc đắc vừa sợ tai họa hiếm. Bảo hiểm vẫn có thể hợp lý khi tổn thất quá sức chịu đựng.', 'Overweighting small chances makes jackpots attractive and rare disasters scary. Insurance can still make sense when a loss would be unbearable.', '高估小概率使人既向往头奖又惧怕罕见灾难。当损失无法承受时，保险仍可能合理。'),
    },
    {
      q: T('Chọn chắc chắn ở câu 100% và 80%, rồi chọn mạo hiểm ở câu 25% và 20%. Điều này cho thấy gì?', 'You choose the sure 100% over 80%, then the risky 20% over 25%. What does this show?', '在 100% 对 80% 时选确定，在 25% 对 20% 时选冒险，说明什么？'),
      options: [T('Sự chắc chắn được trả giá cao hơn phần xác suất nó thêm vào', 'Certainty is valued beyond the probability it adds', '确定性的价值超出其增加的概率'), T('Bạn tính đúng kỳ vọng', 'You computed expected value correctly', '你正确计算了期望值'), T('Bạn luôn thích rủi ro', 'You always like risk', '你总是喜欢冒险')],
      correct: 0,
      why: T('Câu sau chỉ là câu trước nhân cả hai xác suất với một phần tư. Theo lý thuyết lợi ích kỳ vọng, lựa chọn phải giữ nguyên.', 'The second question is the first with both probabilities cut to a quarter. Expected utility theory says the choice should not change.', '后一题只是把前一题的两个概率都乘以四分之一。按期望效用理论，选择不应改变。'),
    },
  ],
  over: [
    {
      q: T('Người đánh giá đúng sự chắc chắn của mình sẽ trúng mấy trong 10 khoảng 90%?', 'How many of ten 90% ranges should a well-calibrated person hit?', '校准良好的人，10 个九成区间应命中几个？'),
      options: [T('Khoảng 5', 'About 5', '约 5 个'), T('Khoảng 9', 'About 9', '约 9 个'), T('Đủ 10', 'All 10', '全部 10 个')],
      correct: 1,
      why: T('Trúng cả 10 liên tục cũng là lệch, vì khoảng đã quá rộng để có ích. Mục tiêu là khoảng 9 trên 10.', 'Always hitting all 10 is off too: the ranges are too wide to be useful. The target is about 9 in 10.', '总是全中也不对，说明区间宽得没有用处。目标是约十中其九。'),
    },
    {
      q: T('Cách nào giúp khoảng ước lượng bớt hẹp?', 'What helps stop ranges being too narrow?', '怎样避免区间过窄？'),
      options: [T('Trả lời theo linh cảm đầu tiên', 'Go with the first hunch', '凭第一直觉'), T('Đoán một số rồi cộng trừ 5%', 'Guess one number, then add and subtract 5%', '先猜一个数再加减 5%'), T('Hỏi riêng mức thấp và mức cao: vì sao đáp án có thể vượt ra ngoài?', 'Ask about the low and high ends separately: why might the truth lie beyond?', '分别思考下限与上限：真值为何可能超出？')],
      correct: 2,
      why: T('Trong thí nghiệm của Soll và Klayman, tách thành hai câu hỏi giúp tỷ lệ trúng của khoảng 80% tăng từ 39% lên 57%.', 'In Soll and Klayman’s experiment, asking for the two ends separately raised the hit rate of 80% ranges from 39% to 57%.', '在 Soll 与 Klayman 的实验中，分开询问上下限使八成区间的命中率从 39% 升至 57%。'),
    },
    {
      q: T('Vì sao mua bán liên tục thường làm giảm lợi nhuận?', 'Why does constant trading usually lower returns?', '为什么频繁买卖通常会降低收益？'),
      options: [T('Mỗi vòng mua bán đều mất phí và thuế, còn dự đoán không đủ tốt để bù', 'Each round trip costs fees and tax that forecasts are not good enough to cover', '每次买卖都有费用和税，而预测不足以弥补'), T('Sàn cấm giao dịch nhiều', 'Exchanges forbid it', '交易所禁止频繁交易'), T('Cổ phiếu giảm khi đổi chủ', 'Shares fall when they change hands', '股票换手就会下跌')],
      correct: 0,
      why: T('Nhóm giao dịch nhiều nhất trong hơn 60.000 hộ ở Mỹ lãi 10,0% mỗi năm, còn thị trường lãi 17,1% trong cùng giai đoạn 1991–1996.', 'Among over 60,000 US households, the most active traders earned 10.0% a year while the market returned 17.1% over the same 1991–1996 period.', '在 6 万多个美国家庭中，交易最频繁的一组年收益为 10.0%，而同期（1991–1996）市场收益为 17.1%。'),
    },
  ],
  disposition: [
    {
      q: T('PGR 40% và PLR 10% nghĩa là gì?', 'What do a PGR of 40% and a PLR of 10% mean?', 'PGR 40%、PLR 10% 表示什么？'),
      options: [T('Lời 40%, lỗ 10%', 'A 40% gain and a 10% loss', '盈利 40%，亏损 10%'), T('Bạn sẵn sàng bán mã đang lời hơn hẳn mã đang lỗ', 'You are far readier to sell winners than losers', '你更愿意卖出盈利股而非亏损股'), T('Bạn cắt lỗ rất nhanh', 'You cut losses quickly', '你止损很快')],
      correct: 1,
      why: T('PGR là phần khoản lời được chốt trên mọi khoản lời đang có, PLR là phần khoản lỗ được cắt. PGR lớn hơn PLR chính là hiệu ứng bán lời giữ lỗ.', 'PGR is the share of available gains you realise; PLR is the share of losses. PGR above PLR is the disposition effect.', 'PGR 是已兑现盈利占全部盈利机会的比例，PLR 是已兑现亏损的比例。PGR 高于 PLR 就是处置效应。'),
    },
    {
      q: T('Trong trò chơi này, vì sao giữ mã đang lỗ thường là sai?', 'In this game, why is keeping a loser usually wrong?', '在这个游戏里，为什么持有亏损股通常是错的？'),
      options: [T('Vì mã giảm nhiều thì nhiều khả năng thuộc loại dễ giảm', 'A stock that keeps falling is probably one of the weak ones', '下跌多的股票很可能属于易跌类型'), T('Vì giá không bao giờ hồi', 'Prices never recover', '价格永不回升'), T('Vì lỗ phải nộp thêm phí', 'Losses carry a fee', '亏损要交费')],
      correct: 0,
      why: T('Khả năng tăng của mỗi mã cố định suốt trò chơi, nên quá khứ có thông tin. Trên thị trường thật mối liên hệ này yếu hơn nhiều.', 'Each stock’s chance of rising is fixed throughout, so the past is informative. In real markets that link is much weaker.', '游戏中每只股票的上涨概率固定，因此历史有信息价值。真实市场中这种联系弱得多。'),
    },
    {
      q: T('Câu nào giúp tránh bẫy giá mua?', 'Which question helps you ignore the purchase price?', '哪个问题有助于摆脱买入价的束缚？'),
      options: [T('Bao giờ về bờ thì bán?', 'When will I break even?', '什么时候回本再卖？'), T('Mình đã lỗ bao nhiêu rồi?', 'How much have I lost?', '我已经亏了多少？'), T('Nếu đang cầm tiền mặt, hôm nay mình có mua mã này không?', 'If I held cash, would I buy this stock today?', '如果手里是现金，今天我会买它吗？')],
      correct: 2,
      why: T('Thị trường không biết bạn mua giá nào. Câu hỏi này xóa giá mua khỏi quyết định và chỉ để lại triển vọng phía trước.', 'The market does not know what you paid. This question removes the purchase price and leaves only the outlook.', '市场不知道你的买入价。这个问题把买入价剔除，只留下未来前景。'),
    },
  ],
  shopping: [
    {
      q: T('Vì sao thêm một gói kém hẳn lại có thể giúp bán gói đắt?', 'Why can adding a clearly worse plan help sell the expensive one?', '为什么加入明显更差的套餐能帮助卖出贵的套餐？'),
      options: [T('Gói kém làm gói đắt trông hời khi đặt cạnh nhau', 'It makes the expensive plan look like a bargain beside it', '它衬托出贵套餐更划算'), T('Vì khách thích trả nhiều tiền', 'Customers like paying more', '顾客喜欢多花钱'), T('Vì gói kém bán rất chạy', 'The worse plan sells well', '差套餐卖得很好')],
      correct: 0,
      why: T('Đó là hiệu ứng mồi nhử. Nó hiện rõ khi so các con số trên giấy, nhưng nhiều nghiên cứu không thấy khi khách nhìn hoặc dùng thử món hàng thật.', 'That is the decoy effect. It shows up when people compare numbers on paper, but many studies fail to find it when they see or try the real product.', '这就是诱饵效应。在比较纸面数字时较明显，但许多研究发现，当人们看到或试用实物时并不出现。'),
    },
    {
      q: T('Tiết kiệm 100 nghìn khi mua tai nghe 200 nghìn và khi mua laptop 20 triệu khác gì nhau?', 'How does saving 100 thousand on 200-thousand earphones differ from saving it on a 20-million laptop?', '买 20 万的耳机省 10 万，与买 2000 万的笔记本省 10 万，有何区别？'),
      options: [T('Lần đầu đáng đi hơn', 'The first is worth more', '前者更值'), T('Lần sau đáng đi hơn', 'The second is worth more', '后者更值'), T('Không khác: vẫn là 100 nghìn cho 15 phút', 'No difference: 100 thousand for 15 minutes', '没有区别：都是 15 分钟省 10 万')],
      correct: 2,
      why: T('Tỷ lệ phần trăm làm khoản đầu trông lớn, nhưng ví bạn chỉ thấy số tiền tuyệt đối.', 'The percentage makes the first look big, but your wallet only sees the absolute amount.', '百分比让前者显得更大，但钱包只认绝对金额。'),
    },
    {
      q: T('Nghiên cứu nói gì về tác dụng của các "cú hích"?', 'What does research say about how well “nudges” work?', '研究如何评价“助推”的效果？'),
      options: [T('Luôn hiệu quả ở mọi nơi', 'They always work everywhere', '处处有效'), T('Bình quân khá, nhưng giảm gần về 0 khi hiệu chỉnh thiên lệch công bố', 'A decent average that shrinks to near zero after correcting for publication bias', '平均效果尚可，但校正发表偏倚后接近零'), T('Đã bị chứng minh là vô dụng hoàn toàn', 'They are proven useless', '已被证明完全无用')],
      correct: 1,
      why: T('Tổng hợp năm 2022 cho d = 0,45; nhóm khác hiệu chỉnh còn 0,04, khoảng tin cậy tới 0,14. Tác dụng khác nhau tùy bối cảnh nên phải tự thử nghiệm trên khách của mình.', 'A 2022 review found d = 0.45; another team’s correction cut it to 0.04, with an interval up to 0.14. Effects depend on context, so test on your own customers.', '2022 年的综述得出 d = 0.45；另一团队校正后降为 0.04，区间上限 0.14。效果因情境而异，应在自己的顾客中测试。'),
    },
  ],
  present: [
    {
      q: T('β nhỏ hơn 1 cho biết điều gì?', 'What does a β below 1 tell you?', 'β 小于 1 说明什么？'),
      options: [T('Bạn ghét tiền', 'You dislike money', '你讨厌钱'), T('Hôm nay được cộng thêm sức nặng so với mọi thời điểm sau', 'Today gets extra weight over every later date', '“今天”比以后任何时点都更重'), T('Lãi suất đang giảm', 'Interest rates are falling', '利率在下降')],
      correct: 1,
      why: T('δ đo sự thiếu kiên nhẫn đều đặn. β đo phần thiên vị riêng cho hiện tại, thứ làm bạn đổi ý khi ngày đó tới.', 'δ captures steady impatience. β captures the extra pull of the present, which makes you change your mind when the day comes.', 'δ 衡量稳定的不耐心，β 衡量对当下的额外偏爱，它会让你到时改变主意。'),
    },
    {
      q: T('Vì sao tăng tiết kiệm vào đúng lúc tăng lương dễ giữ hơn?', 'Why is raising savings at the time of a pay rise easier to keep up?', '为什么在加薪时提高储蓄更容易坚持？'),
      options: [T('Vì lãi suất cao hơn', 'Interest is higher', '利率更高'), T('Vì không cần tính toán', 'No arithmetic is needed', '不需要计算'), T('Vì tiền mang về không giảm, nên không có cảm giác mất', 'Take-home pay does not fall, so nothing feels lost', '到手工资没有减少，不会有损失感')],
      correct: 2,
      why: T('Cam kết trước dùng chính sự trì hoãn và nỗi sợ mất để giúp bạn: phần tăng thêm được cất đi trước khi bạn quen tiêu nó.', 'Committing in advance turns delay and loss aversion to your favour: the extra is put away before you get used to spending it.', '提前承诺把拖延和损失厌恶变成助力：增加的部分在你习惯花掉之前就存起来了。'),
    },
    {
      q: T('Bạn đòi 15% thêm cho 3 tháng chờ. Mức đó tương đương bao nhiêu mỗi năm?', 'You ask 15% extra to wait 3 months. What is that per year?', '你要求等 3 个月多得 15%，折合年率约为多少？'),
      options: [T('15%', '15%', '15%'), T('Khoảng 75%', 'About 75%', '约 75%'), T('30%', '30%', '30%')],
      correct: 1,
      why: T('1,15 mũ 4 bằng 1,75, tức 75% mỗi năm. Nếu tiết kiệm chỉ trả vài phần trăm thì theo mức này bạn sẽ không bao giờ thấy nó đáng.', '1.15 to the power 4 is 1.75, or 75% a year. Measured that way, a deposit paying a few percent will never look worthwhile.', '1.15 的 4 次方为 1.75，即年率 75%。按此标准，只付几个百分点的存款永远显得不值。'),
    },
  ],
  sunk: [
    {
      q: T('Khoản nào là chi phí chìm khi quyết định có làm tiếp dự án?', 'Which is a sunk cost when deciding whether to continue a project?', '决定是否继续项目时，哪一项是沉没成本？'),
      options: [T('Tiền còn phải chi để hoàn thành', 'Money still needed to finish', '完工还需的支出'), T('Tiền đã chi và không lấy lại được', 'Money spent that cannot be recovered', '已花且无法收回的钱'), T('Doanh thu dự kiến', 'Expected revenue', '预期收入')],
      correct: 1,
      why: T('Khoản đã mất không đổi dù bạn chọn gì. Phần bán lại hoặc đòi lại được thì chưa chìm, phải tính vào.', 'Money already gone is the same whatever you choose. Anything you can resell or reclaim is not sunk and should count.', '已失去的钱不因选择而改变。能转售或收回的部分并未沉没，应计入考虑。'),
    },
    {
      q: T('Khi nào đi tiếp với một việc đã tốn nhiều tiền là đúng?', 'When is it right to continue something that has cost a lot?', '什么时候继续一件已花很多钱的事是对的？'),
      options: [T('Khi giá trị phía trước lớn hơn chi phí còn lại và lựa chọn thay thế', 'When the value ahead beats the remaining cost and the alternative', '当未来价值大于剩余成本与替代选择'), T('Khi đã chi hơn một nửa', 'When more than half is spent', '当已花过半'), T('Không bao giờ', 'Never', '永远不对')],
      correct: 0,
      why: T('Bỏ qua chi phí chìm không có nghĩa là luôn bỏ cuộc. Chỉ cần so phần phía trước, đôi khi kết quả là nên làm tiếp.', 'Ignoring sunk costs does not mean always quitting. Compare only what lies ahead; sometimes the answer is to go on.', '忽略沉没成本不等于总要放弃。只比较未来部分，有时答案就是继续。'),
    },
    {
      q: T('Cách nào giảm sức kéo của chi phí chìm trong nhóm làm việc?', 'What weakens the pull of sunk costs in a team?', '如何在团队中减弱沉没成本的影响？'),
      options: [T('Để người khởi xướng tự quyết có dừng không', 'Let the initiator decide alone', '由发起人独自决定'), T('Giữ kín số tiền đã chi', 'Hide the money spent', '隐瞒已花金额'), T('Đặt điều kiện dừng từ đầu và nhờ người ngoài xét lại', 'Set stopping rules at the start and ask an outsider to review', '一开始就设定停止条件，并请外部人员复核')],
      correct: 2,
      why: T('Điều kiện dừng viết khi chưa bỏ tiền không bị khoản đã chi chi phối. Người ngoài cũng không phải bảo vệ quyết định cũ.', 'Stopping rules written before money is spent are not swayed by it. An outsider has no old decision to defend.', '在花钱之前写下的停止条件不受已花金额影响，外部人员也无须为旧决定辩护。'),
    },
  ],
  profile: [
    {
      q: T('Vì sao kết quả gộp của cả lớp đáng tin hơn của một người?', 'Why is a class result more reliable than one person’s?', '为什么全班结果比个人结果更可靠？'),
      options: [T('Vì may rủi của từng người bù trừ nhau', 'Individual luck averages out', '个人的偶然性相互抵消'), T('Vì sinh viên giỏi hơn', 'Students are smarter', '学生更聪明'), T('Vì lớp học luôn có thiên kiến', 'Classes are always biased', '班级总有偏差')],
      correct: 0,
      why: T('Sai số của trung bình giảm theo căn bậc hai của số người. Lớp 36 người cho trung bình chính xác gấp 6 lần một người.', 'The error of a mean falls with the square root of the group size. A class of 36 gives an average 6 times as precise as one person.', '均值误差随人数的平方根下降。36 人的班级均值精度是单人的 6 倍。'),
    },
    {
      q: T('Quy tắc nào dễ giữ nhất khi thị trường đang rơi?', 'Which rule is easiest to keep when the market is falling?', '市场下跌时哪种规则最容易坚持？'),
      options: [T('"Mình sẽ bình tĩnh hơn"', '“I will stay calmer”', '“我会更冷静”'), T('"Nếu mã giảm 15% so với giá mua, mình xem lại lý do mua ngay hôm đó"', '“If a stock falls 15% below cost, I review my reason for buying that day”', '“若股价跌破成本 15%，我当天复核买入理由”'), T('"Mình sẽ cố gắng"', '“I will try harder”', '“我会努力”')],
      correct: 1,
      why: T('Quy tắc dạng "nếu... thì..." nói rõ lúc nào làm và làm gì, nên không cần quyết định lại giữa lúc căng thẳng.', 'An “if… then…” rule states when and what, so there is nothing to decide again under stress.', '“如果……就……”式规则写明了时机与行动，紧张时无须重新决定。'),
    },
    {
      q: T('Biết mình có thiên kiến có đủ để tránh nó không?', 'Is knowing about a bias enough to avoid it?', '知道自己有偏差就足以避免吗？'),
      options: [T('Đủ, chỉ cần đọc một lần', 'Yes, one reading is enough', '足够，读一遍即可'), T('Thiên kiến không tồn tại', 'Biases do not exist', '偏差并不存在'), T('Chưa đủ, nên đổi cả cách ra quyết định', 'No, so change how you decide as well', '不够，还应改变决策方式')],
      correct: 2,
      why: T('Danh sách kiểm, tự động chuyển tiền và điều kiện viết sẵn vẫn hoạt động cả khi bạn mệt hoặc vội.', 'Checklists, automatic transfers and pre-written conditions still work when you are tired or rushed.', '清单、自动转账和预先写好的条件，在你疲惫或匆忙时仍然有效。'),
    },
  ],
};

/** Quy tắc tự bảo vệ cho từng thiên kiến, người học chọn đưa vào danh sách của mình. */
export const BH_RULES: Record<TestId, Tri> = {
  anchor: T('Trước khi xem giá người bán đưa ra, tôi viết giá mình ước tính và lý do.', 'Before seeing a seller’s price, I write down my own estimate and why.', '看到卖方报价前，我先写下自己的估价和理由。'),
  loss: T('Tôi chỉ xem danh mục dài hạn vào ngày cố định mỗi tháng hoặc mỗi quý.', 'I check my long-term portfolio only on a fixed day each month or quarter.', '长期组合我只在每月或每季的固定日期查看。'),
  frame: T('Với quyết định lớn, tôi viết lại câu hỏi theo cả "được" lẫn "mất" rồi mới chọn.', 'For big decisions, I rewrite the question as a gain and as a loss before choosing.', '重大决定前，我把问题分别改写成“得到”和“失去”，然后再选。'),
  over: T('Tôi ghi mức chắc chắn kèm mỗi dự đoán và mỗi quý đếm lại số lần đúng.', 'I note a confidence level with each forecast and count my hits every quarter.', '每次预测我都记下把握程度，每季度统计命中次数。'),
  disposition: T('Mỗi lần xem lại, tôi hỏi: nếu đang cầm tiền mặt, hôm nay tôi có mua mã này không?', 'At each review I ask: if I held cash, would I buy this stock today?', '每次复盘我都问：如果手里是现金，今天我会买它吗？'),
  shopping: T('Tôi so tổng tiền phải trả, bỏ qua giá gạch, và gỡ mọi ô tích sẵn trước khi bấm đặt.', 'I compare the total to pay, ignore crossed-out prices and clear every pre-ticked box before ordering.', '我只比较应付总额，忽略划线价，下单前取消所有默认勾选。'),
  present: T('Tôi đặt lệnh chuyển tiền tiết kiệm tự động ngay ngày nhận lương và tăng theo mỗi lần tăng lương.', 'I set an automatic savings transfer on payday and raise it with every pay rise.', '我在发薪日设置自动储蓄转账，并在每次加薪时提高金额。'),
  sunk: T('Khi bắt đầu một dự án, tôi viết sẵn điều kiện dừng và nhờ một người ngoài xét lại.', 'When I start a project, I write the stopping conditions and ask an outsider to review.', '启动项目时，我先写好停止条件，并请外部人员复核。'),
};

export const BH_FAQ: { q: Tri; a: Tri }[] = [
  {
    q: T('Kinh tế học hành vi là gì?', 'What is behavioral economics?', '什么是行为经济学？'),
    a: T('Là ngành nghiên cứu cách con người thật ra quyết định về tiền, kết hợp kinh tế học với tâm lý học. Nó chỉ ra những chỗ lựa chọn của ta lệch một cách có quy luật so với mô hình người hoàn toàn duy lý.', 'It studies how real people decide about money, combining economics with psychology. It identifies where our choices depart in regular ways from the model of a fully rational person.', '它结合经济学与心理学，研究现实中的人如何做金钱决策，指出我们的选择在哪些方面有规律地偏离完全理性模型。'),
  },
  {
    q: T('Vì sao phải làm thí nghiệm trước khi đọc giải thích?', 'Why take the experiment before reading the explanation?', '为什么要先做实验再看解释？'),
    a: T('Biết trước mục đích sẽ làm bạn trả lời khác đi. Vì vậy mỗi bài cho bạn chọn trước, sau đó mới hiện kết quả, nghiên cứu gốc và cách phòng tránh.', 'Knowing the purpose changes how you answer. So each lesson lets you choose first, then shows your result, the original research and how to protect yourself.', '事先知道目的会改变你的回答。因此每课先让你选择，再显示结果、原始研究与防范方法。'),
  },
  {
    q: T('Kết quả của tôi có được gửi đi đâu không?', 'Are my results sent anywhere?', '我的结果会被发送出去吗？'),
    a: T('Câu trả lời và kết quả lưu trên trình duyệt của bạn. Chúng chỉ rời máy khi bạn tự chép mã kết quả cho người khác, hoặc bấm nút nhận xét bằng AI; khi đó phần tóm tắt được gửi tới nhà cung cấp AI bạn đã kết nối.', 'Answers and results are kept in your browser. They leave your device only if you copy your result code to someone or press the AI feedback button, which sends a summary to the AI provider you connected.', '答案与结果保存在你的浏览器中。只有当你把结果代码复制给他人，或点击 AI 点评（会把摘要发送给你连接的 AI 服务商）时，才会离开设备。'),
  },
  {
    q: T('Giảng viên dùng trang này trên lớp thế nào?', 'How can a lecturer use this in class?', '教师如何在课堂上使用？'),
    a: T('Cho sinh viên làm một hoặc vài thí nghiệm, mỗi bạn chép mã một dòng ở bài cuối rồi gửi vào nhóm lớp. Giảng viên dán tất cả mã vào bảng tổng hợp để thấy trung bình, trung vị và phân bố, và tải về dạng CSV cho bài tập phân tích dữ liệu.', 'Have students take one or more experiments, copy the one-line code in the last lesson and post it to the class group. Paste all the codes into the class table to see the mean, median and distribution, and download a CSV for a data-analysis assignment.', '让学生完成一个或多个实验，在最后一课复制一行代码并发到班级群。教师把所有代码粘贴到汇总表，即可查看均值、中位数与分布，并下载 CSV 用于数据分析作业。'),
  },
  {
    q: T('Các hiệu ứng này có chắc chắn đúng không?', 'Are these effects firmly established?', '这些效应是否确凿？'),
    a: T('Mức độ khác nhau. Neo số và lý thuyết triển vọng lặp lại tốt ở nhiều nước. Chi phí chìm có tác động nhỏ. Mồi nhử thường không thấy với hàng thật, còn tác dụng bình quân của cú hích gần bằng 0 sau khi hiệu chỉnh thiên lệch công bố. Mỗi bài đều ghi rõ điều này.', 'To different degrees. Anchoring and prospect theory replicate well across countries. Sunk-cost effects are small. Decoys often vanish with real products, and the average nudge effect is near zero after correcting for publication bias. Each lesson says so.', '程度不一。锚定与前景理论在多国得到良好重复。沉没成本效应较小。诱饵效应在真实商品上常常消失，助推的平均效果在校正发表偏倚后接近零。每课都会说明。'),
  },
];
