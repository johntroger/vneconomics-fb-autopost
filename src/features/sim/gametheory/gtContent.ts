/**
 * Nội dung tĩnh của Phòng Lý thuyết trò chơi & Đấu giá (/mo-phong/ly-thuyet-tro-choi-dau-gia/): 8 bài, câu đố, FAQ.
 * Bản cho bot (api/core/game_theory_ssr.php) sinh từ file này: sửa chữ xong chạy `npm run sync:game-theory-ssr`
 * (tests/game_theory_lab.test.mjs bắt lệch).
 */
import { T, type Tri } from './gtData.ts';

export type GtModuleId = 'matrix' | 'repeated' | 'pricewar' | 'guess' | 'bargain' | 'sealed' | 'clock' | 'curse';

export interface GtModuleMeta {
  id: GtModuleId;
  slug: string;
  minutes: number;
  /** Cách chơi nhiều người: hai người chung máy, hoặc cả lớp nhập số. */
  group: ('pair' | 'class')[];
  title: Tri;
  summary: Tri;
}

export const GT_BASE = '/mo-phong/ly-thuyet-tro-choi-dau-gia/';

export const GT_NAME = T('Phòng Lý thuyết trò chơi & Đấu giá', 'Game Theory & Auctions Lab', '博弈论与拍卖实验室');

export const GT_SEO_TITLE = T(
  'Mô phỏng Lý thuyết trò chơi và đấu giá: tù nhân, chiến tranh giá, đấu giá kín | VNEconomics',
  'Game Theory and Auction Simulator: prisoner’s dilemma, price wars, sealed bids | VNEconomics',
  '博弈论与拍卖模拟：囚徒困境、价格战、密封拍卖 | VNEconomics',
);

export const GT_SEO_DESC = T(
  '8 bài mô phỏng miễn phí, chơi một mình, theo cặp trên một máy hoặc cả lớp: thế lưỡng nan của tù nhân, giải đấu chiến lược, chiến tranh giá, đoán 2/3 trung bình, tối hậu thư, đấu giá kín, đấu giá đồng hồ và lời nguyền người thắng cuộc với chuyện bỏ cọc đất.',
  '8 free simulations to play alone, in pairs on one device or as a class: prisoner’s dilemma, strategy tournament, price war, guess 2/3 of the average, ultimatum, sealed-bid and clock auctions, and the winner’s curse with land-deposit walkaways.',
  '8 个免费模拟，可单人、同一设备双人或全班参与：囚徒困境、策略锦标赛、价格战、猜平均数的 2/3、最后通牒、密封拍卖、时钟拍卖，以及赢家诅咒与土地拍卖弃保证金。',
);

export const GT_DISCLAIMER = T(
  'Cửa hàng, mức giá và giá trị món hàng trong các bài là ví dụ. Kết quả thí nghiệm và các vụ đấu giá thật có ghi nguồn. Phần pháp luật là tóm tắt để học, không phải tư vấn pháp lý.',
  'Shops, prices and item values in these lessons are examples. Experimental results and real auctions are sourced. Legal notes are study summaries, not legal advice.',
  '课程中的店铺、价格与物品价值均为示例。实验结果与真实拍卖均注明来源。法律内容为学习摘要，不构成法律意见。',
);

export const GT_MODULES: GtModuleMeta[] = [
  {
    id: 'matrix', slug: 'the-luong-nan-tu-nhan', minutes: 8, group: ['pair'],
    title: T('Thế lưỡng nan của tù nhân: vì sao người khôn lại cùng thua?', 'The prisoner’s dilemma: why do smart people both lose?', '囚徒困境：为什么聪明人会双输？'),
    summary: T(
      'Hai người chọn bí mật rồi cùng lật bài. Sáu tình huống từ hai tù nhân đến sút phạt đền, sửa được từng ô điểm. Máy chỉ ra cân bằng Nash, chiến lược trội và ô mà cả hai cùng khá hơn.',
      'Two players choose in secret, then reveal. Six situations from two prisoners to penalty kicks, with editable payoffs. The lab marks the Nash equilibrium, dominant strategies and the cells where both do better.',
      '两人秘密选择后同时揭晓。从囚徒到点球共六种情景，收益可自行修改。系统标出纳什均衡、占优策略，以及双方都更好的格子。',
    ),
  },
  {
    id: 'repeated', slug: 'choi-lap-lai-hop-tac', minutes: 10, group: ['pair'],
    title: T('Gặp lại nhau nhiều lần: khi nào nên hợp tác?', 'Meeting again and again: when does cooperation pay?', '反复相遇：何时合作才划算？'),
    summary: T(
      'Chơi thế lưỡng nan nhiều vòng với một đối thủ giấu mặt hoặc với bạn cùng bàn. Sau đó tự thiết kế chiến lược, cho đấu vòng tròn với 8 chiến lược kinh điển và xem ai sống sót khi có hiểu lầm.',
      'Play many rounds against a hidden opponent or a classmate. Then design your own strategy, enter it in a round robin with 8 classics and see who survives once misunderstandings creep in.',
      '与隐藏身份的对手或同桌进行多轮博弈。然后设计自己的策略，与 8 种经典策略循环对战，看看出现误会时谁能生存。',
    ),
  },
  {
    id: 'pricewar', slug: 'chien-tranh-gia', minutes: 9, group: ['pair'],
    title: T('Chiến tranh giá: giảm giá trước có lợi không?', 'Price war: does cutting first pay off?', '价格战：先降价有利吗？'),
    summary: T(
      'Điều hành một quán trà sữa cạnh tranh với quán đối diện trong 10 tuần, đấu với 4 kiểu đối thủ hoặc với bạn. So lợi nhuận của bạn với mức cân bằng và mức cao nhất cả hai có thể đạt.',
      'Run a bubble-tea shop against the one across the street for 10 weeks, facing 4 kinds of rival or a friend. Compare your profit with the equilibrium and with the most both could earn.',
      '经营一家奶茶店，与对面的店竞争 10 周，对手有 4 种类型，也可与朋友对战。把你的利润与均衡水平及双方可达的最高水平比较。',
    ),
  },
  {
    id: 'guess', slug: 'doan-hai-phan-ba-trung-binh', minutes: 7, group: ['class'],
    title: T('Đoán 2/3 trung bình: bạn nghĩ trước người khác mấy bước?', 'Guess 2/3 of the average: how many steps ahead do you think?', '猜平均数的 2/3：你比别人多想几步？'),
    summary: T(
      'Chọn một số từ 0 đến 100, ai gần 2/3 số trung bình nhất thì thắng. Chơi 5 vòng với 40 người máy, hoặc dán số của cả lớp để tìm người thắng và so với các thí nghiệm đã công bố.',
      'Pick a number from 0 to 100; the one closest to 2/3 of the average wins. Play 5 rounds with 40 bots, or paste your class’s numbers to find the winner and compare with published experiments.',
      '从 0 到 100 选一个数，最接近平均数 2/3 者获胜。与 40 个机器人玩 5 轮，或粘贴全班的数字找出赢家，并与已发表的实验比较。',
    ),
  },
  {
    id: 'bargain', slug: 'toi-hau-thu-mac-ca', minutes: 8, group: ['pair'],
    title: T('Chia 1 triệu đồng: nên đưa người kia bao nhiêu?', 'Splitting 1 million dong: how much should you offer?', '分一百万越南盾：该给对方多少？'),
    summary: T(
      'Đưa ra một lời chia, người kia từ chối thì cả hai trắng tay. Rồi thử mặc cả nhiều vòng khi chiếc bánh nhỏ dần, để thấy lý thuyết và người thật khác nhau ở đâu.',
      'Make one offer; if it is refused, both get nothing. Then haggle over several rounds while the pie shrinks, and see where theory and real people part ways.',
      '提出一个分配方案，对方拒绝则两人都一无所获。再尝试蛋糕逐轮缩小的多轮讨价还价，看理论与真人在哪里分道扬镳。',
    ),
  },
  {
    id: 'sealed', slug: 'dau-gia-kin', minutes: 10, group: ['class'],
    title: T('Đấu giá kín: nên bỏ phiếu bao nhiêu?', 'Sealed-bid auctions: how much should you write?', '密封拍卖：该写多少？'),
    summary: T(
      'So hai luật: trả đúng giá mình ghi, và trả theo giá cao thứ nhì. Chơi 5 phiên với đối thủ máy, tìm mức hạ giá tốt nhất, hoặc tổ chức phiên thật cho cả lớp chỉ bằng một mã.',
      'Compare two rules: pay your own bid, or pay the second-highest. Play 5 auctions against bots, find the best discount, or run a real auction for the whole class with a single code.',
      '比较两种规则：付自己写的价，或付第二高价。与机器人进行 5 场拍卖，找出最佳压价幅度，或仅用一个代码为全班举办真实拍卖。',
    ),
  },
  {
    id: 'clock', slug: 'dau-gia-dong-ho', minutes: 7, group: ['pair'],
    title: T('Đấu giá đồng hồ: giá lên hay giá xuống?', 'Clock auctions: price going up or coming down?', '时钟拍卖：价格上升还是下降？'),
    summary: T(
      'Giá chạy theo thời gian thực. Kiểu Anh giá tăng dần, ai rút sau cùng thì thắng; kiểu Hà Lan giá giảm dần, ai bấm trước thì mua. Hai người chơi chung một máy, mỗi người một nút.',
      'Prices move in real time. English: the price climbs and the last one in wins. Dutch: it falls and the first to press buys. Two people can play on one device, one button each.',
      '价格实时变动。英式拍卖价格上升，最后退出者胜；荷式拍卖价格下降，先按者得。两人可共用一台设备，各用一个按钮。',
    ),
  },
  {
    id: 'curse', slug: 'loi-nguyen-nguoi-thang-cuoc', minutes: 10, group: ['class'],
    title: T('Lời nguyền người thắng cuộc: vì sao trúng đấu giá đất rồi bỏ cọc?', 'The winner’s curse: why win a land auction and walk away?', '赢家诅咒：为什么拍到土地又弃保证金？'),
    summary: T(
      'Mỗi người chỉ ước tính được giá trị lô đất, và người ước tính cao nhất thường trả hớ. Tìm mức cần trừ bớt, rồi xem tiền đặt cọc thấp khuyến khích trả giá trên trời như thế nào.',
      'Everyone only has an estimate of what the land is worth, and the highest estimate usually overpays. Find how much to shave off, then see how a small deposit encourages sky-high bids.',
      '每个人对地块价值只有估计，而估计最高者往往出价过高。找出应扣减多少，再看低保证金如何助长天价出价。',
    ),
  },
];

export const moduleBySlug = (slug?: string): GtModuleMeta | undefined => GT_MODULES.find((m) => m.slug === slug);
export const moduleIndex = (id: GtModuleId): number => GT_MODULES.findIndex((m) => m.id === id);

export interface GtQuizItem { q: Tri; options: Tri[]; correct: number; why: Tri }

export const GT_QUIZZES: Record<GtModuleId, GtQuizItem[]> = {
  matrix: [
    {
      q: T('Cân bằng Nash là gì?', 'What is a Nash equilibrium?', '什么是纳什均衡？'),
      options: [T('Kết quả tốt nhất cho cả hai', 'The best outcome for both', '对双方最好的结果'), T('Kết quả mà không ai muốn đổi ý một mình', 'An outcome where nobody wants to switch alone', '没有人愿意单方面改变的结果'), T('Kết quả hai bên đã thỏa thuận', 'An outcome both sides agreed on', '双方约定的结果')],
      correct: 1,
      why: T('Nash chỉ nói về việc đổi ý một mình. Trong thế lưỡng nan của tù nhân, cân bằng là cả hai cùng khai, dù cùng im lặng thì tốt hơn cho cả hai.', 'Nash is only about switching alone. In the prisoner’s dilemma the equilibrium is that both confess, although both staying silent is better for both.', '纳什均衡只涉及单方改变。囚徒困境的均衡是双方都坦白，尽管都沉默对双方更好。'),
    },
    {
      q: T('Hai quán đều quảng cáo và đều lời ít hơn trước. Vì sao không ai dừng lại?', 'Two coffee shops both advertise and both earn less than before. Why does neither stop?', '两家店都打广告且利润都下降。为什么谁都不停？'),
      options: [T('Vì họ tính sai', 'Because they miscalculated', '因为算错了'), T('Vì quảng cáo luôn có lời', 'Because ads always pay', '因为广告总是划算'), T('Vì ai dừng một mình sẽ mất khách cho bên kia', 'Because whoever stops alone loses customers to the other', '因为单方停止会把客人让给对方')],
      correct: 2,
      why: T('Quảng cáo là chiến lược trội: bên kia làm gì thì mình quảng cáo vẫn hơn. Muốn thoát phải đổi luật chơi, không phải đổi quyết tâm.', 'Advertising is dominant: it is better whatever the other does. Escaping takes a change of rules, not more willpower.', '打广告是占优策略：无论对方怎么做都更好。要摆脱需改变规则，而不是靠决心。'),
    },
    {
      q: T('Vì sao cầu thủ sút phạt đền không nên luôn sút bên mạnh?', 'Why should a penalty taker not always shoot to the strong side?', '点球手为什么不应总踢自己擅长的一侧？'),
      options: [T('Vì thủ môn sẽ đoán được', 'Because the keeper will learn it', '因为门将会摸清规律'), T('Vì luật cấm', 'Because the rules forbid it', '因为规则禁止'), T('Vì bên yếu luôn tốt hơn', 'Because the weak side is always better', '因为弱侧总是更好')],
      correct: 0,
      why: T('Trò này không có cân bằng nào mà mỗi người chọn cố định một bên. Cân bằng là trộn ngẫu nhiên để đối thủ không khai thác được.', 'There is no equilibrium with fixed choices. The equilibrium is to mix at random so the opponent has nothing to exploit.', '此博弈没有固定选择的均衡。均衡是随机混合，使对手无从利用。'),
    },
  ],
  repeated: [
    {
      q: T('Cả hai biết chắc trò chơi có đúng 10 vòng. Lý thuyết dự đoán gì?', 'Both know there are exactly 10 rounds. What does theory predict?', '双方都确知只有 10 轮。理论预测什么？'),
      options: [T('Hợp tác đến cuối', 'Cooperation to the end', '合作到底'), T('Phản bội ngay từ vòng 1', 'Defection from round 1', '从第 1 轮就背叛'), T('Hợp tác đúng một nửa', 'Cooperation half the time', '一半时间合作')],
      correct: 1,
      why: T('Vòng 10 không còn tương lai nên cả hai phản bội. Biết vậy thì vòng 9 cũng không có gì để giữ, cứ thế lùi về vòng 1. Người thật thường vẫn hợp tác một thời gian.', 'Round 10 has no future, so both defect. Knowing that, round 9 has nothing to protect, and so on back to round 1. Real people often still cooperate for a while.', '第 10 轮没有未来，双方都会背叛。由此第 9 轮也无需维护，一直倒推到第 1 轮。真人往往仍会合作一段时间。'),
    },
    {
      q: T('Với điểm 5, 3, 1, 0, xác suất còn vòng sau phải ít nhất bao nhiêu để đe dọa trừng phạt mãi mãi giữ được hợp tác?', 'With payoffs 5, 3, 1, 0, how likely must another round be for the threat of permanent punishment to sustain cooperation?', '收益为 5、3、1、0 时，继续下一轮的概率至少多大，永久惩罚的威胁才能维持合作？'),
      options: [T('25%', '25%', '25%'), T('50%', '50%', '50%'), T('90%', '90%', '90%')],
      correct: 1,
      why: T('Ngưỡng là (5 − 3) / (5 − 1) = 50%. Tương lai càng chắc thì cái lợi phản bội một lần càng không đáng.', 'The threshold is (5 − 3) / (5 − 1) = 50%. The surer the future, the less a one-off betrayal is worth.', '门槛为 (5 − 3) / (5 − 1) = 50%。未来越确定，一次性背叛越不值得。'),
    },
    {
      q: T('Khi đôi lúc có hiểu lầm, vì sao Ăn miếng trả miếng gặp chính nó lại kém đi?', 'When misunderstandings happen, why does tit for tat do worse against itself?', '当偶有误会时，为什么“以牙还牙”与自身对局会变差？'),
      options: [T('Vì nó quên lịch sử', 'Because it forgets history', '因为它忘记历史'), T('Vì nó luôn phản bội trước', 'Because it always defects first', '因为它总是先背叛'), T('Vì một lần nhầm kéo theo chuỗi trả đũa qua lại', 'Because one mistake sets off a chain of retaliation', '因为一次误会引发来回报复')],
      correct: 2,
      why: T('Một nước đi nhầm bị trả đũa, rồi lại bị trả đũa. Chiến lược biết tha thứ đôi lần, như Rộng lượng, cắt được vòng lặp này.', 'A mistaken move is punished, then that punishment is punished. Strategies that sometimes forgive, such as Generous, break the loop.', '一次失误遭到报复，报复又引来报复。偶尔宽恕的策略（如“宽容”）能打破循环。'),
    },
  ],
  pricewar: [
    {
      q: T('Vì sao hai quán khó giữ mức giá cao dù cả hai đều lời hơn?', 'Why is a high price hard to hold even though both earn more?', '为什么高价对双方都更赚钱却难以维持？'),
      options: [T('Vì mỗi quán đều lời thêm nếu lén hạ giá một chút', 'Because each gains by quietly undercutting', '因为每家偷偷降一点价都能多赚'), T('Vì khách không mua giá cao', 'Because customers refuse high prices', '因为顾客不接受高价'), T('Vì chi phí tăng theo giá', 'Because costs rise with price', '因为成本随价格上升')],
      correct: 0,
      why: T('Đây là thế lưỡng nan của tù nhân với giá: giữ giá là hợp tác, hạ giá là phản bội.', 'It is the prisoner’s dilemma in prices: holding is cooperating, undercutting is defecting.', '这是价格版的囚徒困境：维持高价是合作，降价是背叛。'),
    },
    {
      q: T('Hai quán hẹn nhau cùng giữ giá 47.000 đồng. Theo Luật Cạnh tranh 2018 thì sao?', 'The two shops agree to hold the price at 47,000 dong. What does Vietnam’s 2018 Competition Law say?', '两家店约定把价格维持在 47,000 越南盾。越南 2018 年《竞争法》怎么说？'),
      options: [T('Hợp pháp vì đều tự nguyện', 'Legal, because both agreed freely', '合法，因为双方自愿'), T('Bị cấm: thỏa thuận ấn định giá giữa đối thủ', 'Banned: a price-fixing agreement between rivals', '被禁止：竞争者之间的固定价格协议'), T('Chỉ cấm với công ty lớn', 'Banned only for large companies', '仅禁止大公司')],
      correct: 1,
      why: T('Khoản 1 Điều 11 nêu thỏa thuận ấn định giá trực tiếp hoặc gián tiếp, khoản 1 Điều 12 cấm thỏa thuận này giữa các doanh nghiệp trên cùng thị trường liên quan.', 'Article 11(1) covers direct or indirect price fixing, and Article 12(1) bans it between businesses in the same relevant market.', '第 11 条第 1 款列明直接或间接固定价格，第 12 条第 1 款禁止同一相关市场的企业之间达成此类协议。'),
    },
    {
      q: T('Hai quán bán món càng giống nhau thì điều gì xảy ra?', 'What happens as the two shops’ products become more alike?', '两家店的产品越相似，会怎样？'),
      options: [T('Khách nhạy với chênh lệch giá hơn, giá cân bằng bị kéo gần chi phí', 'Customers react more to price gaps and the equilibrium moves toward cost', '顾客对价差更敏感，均衡价向成本靠拢'), T('Cả hai tăng giá được', 'Both can raise prices', '双方都能涨价'), T('Không ảnh hưởng', 'Nothing changes', '没有影响')],
      correct: 0,
      why: T('Khác biệt hóa là lối thoát hợp pháp khỏi chiến tranh giá: món riêng, vị trí, dịch vụ, thương hiệu.', 'Differentiation is the legal way out of a price war: a unique drink, location, service or brand.', '差异化是摆脱价格战的合法途径：独特产品、位置、服务或品牌。'),
    },
  ],
  guess: [
    {
      q: T('Nếu ai cũng suy luận đến cùng, số thắng là bao nhiêu?', 'If everyone reasons all the way, what number wins?', '如果每个人都推理到底，获胜数字是多少？'),
      options: [T('33', '33', '33'), T('22', '22', '22'), T('0', '0', '0')],
      correct: 2,
      why: T('Chỉ có 0 bằng 2/3 của chính nó. Mọi số khác đều khiến ai đó muốn đoán thấp hơn.', 'Only 0 equals 2/3 of itself. Any other number makes someone want to go lower.', '只有 0 等于自身的 2/3。其他任何数字都会让人想猜得更低。'),
    },
    {
      q: T('Bạn biết đáp án lý thuyết là 0. Chơi lần đầu với cả lớp, có nên đoán 0?', 'You know the theoretical answer is 0. Should you guess 0 the first time with a class?', '你知道理论答案是 0。第一次和全班玩时应该猜 0 吗？'),
      options: [T('Có, lý thuyết luôn đúng', 'Yes, theory is always right', '应该，理论总是对的'), T('Không, vì phần lớn người khác chưa nghĩ tới đó', 'No, because most others have not reasoned that far', '不应该，因为多数人没有推理到那一步')],
      correct: 1,
      why: T('Trong thí nghiệm của Nagel, trung bình vòng đầu là 36,73, nên số thắng quanh 24. Phải đoán người khác nghĩ gì, không chỉ đoán lý thuyết.', 'In Nagel’s experiment the first-round mean was 36.73, so the target was about 24. You must predict people, not just the theory.', '在 Nagel 的实验中，首轮平均为 36.73，获胜数字约为 24。需要预测的是人，而不只是理论。'),
    },
    {
      q: T('Trò này giống việc gì nhất?', 'What is this game most like?', '这个游戏最像什么？'),
      options: [T('Mua cổ phiếu vì nghĩ người khác sẽ mua giá cao hơn', 'Buying a stock because you think others will pay more', '因为认为别人会出更高价而买股票'), T('Gửi tiết kiệm lãi cố định', 'A fixed-rate deposit', '定期存款'), T('Mua vé số', 'Buying a lottery ticket', '买彩票')],
      correct: 0,
      why: T('Keynes ví thị trường chứng khoán như cuộc thi mà người chơi đoán xem số đông sẽ chọn ai, không phải ai đẹp nhất.', 'Keynes compared the stock market to a contest in which you guess whom the crowd will pick, not who is prettiest.', '凯恩斯把股市比作选美：要猜大众会选谁，而不是谁最美。'),
    },
  ],
  bargain: [
    {
      q: T('Theo lý thuyết thuần túy, người chia nên đưa bao nhiêu trong tối hậu thư?', 'In pure theory, how much should the proposer offer in an ultimatum?', '按纯理论，最后通牒中提议者应给多少？'),
      options: [T('Một nửa', 'Half', '一半'), T('Gần bằng 0, vì có còn hơn không', 'Close to zero, since something beats nothing', '接近零，因为有总比没有好'), T('Toàn bộ', 'Everything', '全部')],
      correct: 1,
      why: T('Nếu người nhận chỉ quan tâm đến tiền thì đồng nào cũng nhận. Người thật thì không: họ chịu mất tiền để từ chối lời chia bất công.', 'A responder who cares only about money accepts any amount. Real people do not: they give up money to refuse an unfair split.', '若接受者只在乎钱，再少也会接受。真人不会：他们宁愿损失钱也要拒绝不公平的分配。'),
    },
    {
      q: T('Trong thí nghiệm thật, lời chia bình quân là bao nhiêu?', 'In real experiments, what is the average offer?', '在真实实验中，平均出价是多少？'),
      options: [T('Khoảng 5%', 'About 5%', '约 5%'), T('Khoảng 40%', 'About 40%', '约 40%'), T('Khoảng 70%', 'About 70%', '约 70%')],
      correct: 1,
      why: T('Phân tích gộp 37 bài báo của Oosterbeek và cộng sự (2004): bình quân 40%, và 16% lời chia bị từ chối.', 'The meta-analysis of 37 papers by Oosterbeek et al. (2004): 40% on average, with 16% of offers rejected.', 'Oosterbeek 等（2004）对 37 篇论文的元分析：平均 40%，16% 的出价被拒绝。'),
    },
    {
      q: T('Khi mặc cả nhiều vòng, vì sao bên nôn nóng hơn thường được ít hơn?', 'In multi-round bargaining, why does the more impatient side usually get less?', '多轮讨价还价中，为什么更急的一方通常得到更少？'),
      options: [T('Vì chờ thêm khiến họ mất nhiều hơn, nên phải chấp nhận sớm', 'Because waiting costs them more, so they settle early', '因为等待对其代价更大，只能早早接受'), T('Vì họ nói ít hơn', 'Because they talk less', '因为他们说得少'), T('Vì luật thiên vị', 'Because the rules are biased', '因为规则偏袒')],
      correct: 0,
      why: T('Sức mạnh khi mặc cả đến từ việc bạn chờ được bao lâu và có phương án khác hay không.', 'Bargaining power comes from how long you can wait and what alternatives you have.', '谈判力量来自你能等多久以及有没有其他选择。'),
    },
  ],
  sealed: [
    {
      q: T('Luật trả giá cao thứ nhì. Bạn thấy món hàng đáng 80. Nên ghi bao nhiêu?', 'Second-price rule. The item is worth 80 to you. What should you write?', '第二价格规则。物品对你值 80。应写多少？'),
      options: [T('60 để mua rẻ', '60, to get it cheaply', '60，以便买得便宜'), T('80, đúng giá trị của mình', '80, your true value', '80，即真实价值'), T('100 cho chắc thắng', '100, to be sure of winning', '100，确保获胜')],
      correct: 1,
      why: T('Số bạn ghi chỉ quyết định thắng hay thua, không quyết định giá phải trả. Ghi thấp thì mất những lần đáng mua, ghi cao thì có lúc mua lỗ.', 'Your bid decides whether you win, not what you pay. Too low and you miss good deals; too high and you sometimes overpay.', '你的出价只决定输赢，不决定付款额。写低会错过划算的机会，写高有时会亏本。'),
    },
    {
      q: T('Luật trả đúng giá mình ghi, 4 người dự, giá trị rải đều từ 0 đến 100. Bạn thấy đáng 80 thì nên ghi khoảng bao nhiêu?', 'You pay your own bid, 4 bidders, values spread evenly from 0 to 100. If it is worth 80 to you, what should you bid?', '付自己写的价，4 人参与，价值在 0 到 100 均匀分布。若对你值 80，应出多少？'),
      options: [T('40', '40', '40'), T('60', '60', '60'), T('80', '80', '80')],
      correct: 1,
      why: T('Cân bằng là giá trị nhân (n − 1)/n, tức 80 × 3/4 = 60. Càng đông người thì càng phải ghi sát giá trị.', 'The equilibrium is value times (n − 1)/n: 80 × 3/4 = 60. More bidders push bids closer to value.', '均衡为价值乘以 (n − 1)/n：80 × 3/4 = 60。人越多，出价越接近价值。'),
    },
    {
      q: T('Người bán thu được nhiều tiền hơn với luật nào, khi người mua trung lập với rủi ro?', 'Which rule earns the seller more when bidders are risk neutral?', '当买家风险中性时，哪种规则卖方收入更高？'),
      options: [T('Trả giá cao nhất', 'First price', '第一价格'), T('Trả giá cao thứ nhì', 'Second price', '第二价格'), T('Bình quân như nhau', 'The same on average', '平均相同')],
      correct: 2,
      why: T('Đây là định lý tương đương doanh thu. Ở luật thứ nhất người ta tự ghi thấp xuống, vừa đúng bằng khoản giảm mà luật thứ nhì cho sẵn.', 'This is revenue equivalence. Under first price people shade their bids by exactly the discount second price gives them.', '这就是收入等价定理。第一价格下人们自行压价，幅度恰好等于第二价格规则给予的折让。'),
    },
  ],
  clock: [
    {
      q: T('Trong đấu giá giá lên, món hàng đáng 70 với bạn. Nên rút khi nào?', 'In a rising-price auction the item is worth 70 to you. When should you drop out?', '在升价拍卖中，物品对你值 70。何时退出？'),
      options: [T('Khi giá chạm 70', 'When the price reaches 70', '价格到 70 时'), T('Khi giá chạm 50', 'When the price reaches 50', '价格到 50 时'), T('Không bao giờ', 'Never', '永不退出')],
      correct: 0,
      why: T('Còn dưới 70 thì ở lại vẫn có cơ hội lời, quá 70 thì thắng là lỗ. Vì vậy kiểu này cho kết quả như luật giá cao thứ nhì.', 'Below 70, staying keeps a chance of profit; above 70, winning loses money. So this works like the second-price rule.', '低于 70 时留下仍可能获利，超过 70 则赢了也亏。因此效果与第二价格规则相同。'),
    },
    {
      q: T('Đấu giá giá xuống kiểu Hà Lan tương đương với kiểu nào?', 'A Dutch falling-price auction is equivalent to which format?', '荷式降价拍卖等价于哪种形式？'),
      options: [T('Đấu giá kín, trả đúng giá mình ghi', 'Sealed bid, pay your own bid', '密封拍卖，付自己的出价'), T('Đấu giá kín, trả giá cao thứ nhì', 'Sealed bid, pay the second price', '密封拍卖，付第二高价'), T('Bốc thăm', 'A lottery', '抽签')],
      correct: 0,
      why: T('Trước khi có người bấm, bạn không biết gì thêm về người khác. Bạn chỉ chọn một mức giá để bấm, y như ghi phiếu kín.', 'Until someone presses you learn nothing about the others. You just choose a price to press at, exactly like a sealed bid.', '在有人按下之前，你对他人一无所知。你只是选定一个按下的价格，与密封出价完全一样。'),
    },
    {
      q: T('Vì sao chợ hoa và cá tươi hay dùng kiểu giá xuống?', 'Why do flower and fresh-fish markets often use falling prices?', '为什么花卉和鲜鱼市场常用降价拍卖？'),
      options: [T('Vì người bán luôn thu nhiều hơn', 'Because sellers always earn more', '因为卖方总能多收'), T('Vì mỗi lô chỉ cần một lần bấm là xong, rất nhanh', 'Because each lot ends with a single press, so it is fast', '因为每批只需按一次即成交，速度快'), T('Vì không cần người mua', 'Because no buyers are needed', '因为不需要买家')],
      correct: 1,
      why: T('Hàng mau hỏng cần bán hàng nghìn lô mỗi buổi. Người bấm đầu tiên là phiên kết thúc.', 'Perishables mean thousands of lots each session. The first press ends the auction.', '易腐商品每场要卖数千批。第一个人按下，拍卖即结束。'),
    },
  ],
  curse: [
    {
      q: T('Ai cũng ước tính không thiên lệch, vì sao người thắng vẫn hay lỗ?', 'Everyone’s estimate is unbiased, so why does the winner tend to lose?', '每个人的估计都无偏，为什么赢家仍常亏损？'),
      options: [T('Vì người thắng là người ước tính cao nhất, thường là cao quá', 'Because the winner has the highest estimate, usually too high', '因为赢家是估计最高的人，通常估高了'), T('Vì người bán gian lận', 'Because the seller cheats', '因为卖方作弊'), T('Vì thuế', 'Because of tax', '因为税')],
      correct: 0,
      why: T('Bình quân của mọi ước tính thì đúng, nhưng ước tính cao nhất thì không. Thắng là một tin xấu về ước tính của bạn.', 'The average estimate is right, but the highest one is not. Winning is bad news about your own estimate.', '所有估计的平均是准的，但最高的那个不是。获胜本身就是对你估计的坏消息。'),
    },
    {
      q: T('Có thêm nhiều người cùng đấu, bạn nên làm gì?', 'More bidders join. What should you do?', '更多竞拍者加入时，你该怎么做？'),
      options: [T('Trả cao hơn để giành', 'Bid higher to win', '出更高价争取'), T('Trừ bớt nhiều hơn khỏi ước tính', 'Shave more off your estimate', '从估计中扣减更多'), T('Giữ nguyên', 'Change nothing', '保持不变')],
      correct: 1,
      why: T('Càng đông thì ước tính cao nhất càng xa sự thật. Với sai số ±100 triệu, 3 người thì trừ 50, 9 người thì phải trừ 80.', 'The more bidders, the further the highest estimate is from the truth. With a ±100 million error, 3 bidders call for 50 off and 9 for 80.', '人越多，最高估计离真相越远。误差为 ±1 亿时，3 人需扣 5000 万，9 人需扣 8000 万。'),
    },
    {
      q: T('Vì sao tiền đặt cọc thấp khiến giá trúng dễ bị đẩy cao?', 'Why does a small deposit push winning bids up?', '为什么保证金低会推高成交价？'),
      options: [T('Vì ít người tham gia', 'Because fewer people take part', '因为参与者少'), T('Vì giá khởi điểm cao', 'Because the starting price is high', '因为起拍价高'), T('Vì cọc giống tiền mua quyền chọn: giá lên thì nhận, giá xuống thì bỏ', 'Because the deposit works like an option: keep the land if prices rise, walk away if they fall', '因为保证金像期权费：涨则接手，跌则放弃')],
      correct: 2,
      why: T('Mức lỗ tối đa chỉ là tiền cọc, còn mức lời thì không giới hạn. Cọc càng thấp, người lướt sóng càng trả được cao.', 'The most they can lose is the deposit, while the upside is open. The smaller the deposit, the more a flipper can bid.', '最大损失仅为保证金，而收益不设上限。保证金越低，炒作者越敢出高价。'),
    },
  ],
};

export const GT_FAQ: { q: Tri; a: Tri }[] = [
  {
    q: T('Chơi theo cặp trên lớp như thế nào?', 'How do pairs play in class?', '课堂上如何双人对战？'),
    a: T(
      'Mỗi cặp dùng chung một điện thoại hoặc máy tính. Chọn "Hai người chung máy": người thứ nhất chọn, màn hình che lại, đưa máy cho người thứ hai, rồi cùng xem kết quả. Bài 1, 2, 3, 5 và 7 có chế độ này. Không cần tài khoản.',
      'Each pair shares one phone or laptop. Choose “Two players, one device”: the first player chooses, the screen hides it, the device is passed over, and both see the result. Lessons 1, 2, 3, 5 and 7 have this mode. No account needed.',
      '每对同学共用一部手机或电脑。选择“双人同机”：第一人选择后屏幕遮住，把设备交给第二人，再一起看结果。第 1、2、3、5、7 课支持此模式，无需账号。',
    ),
  },
  {
    q: T('Giảng viên tổ chức cho cả lớp thế nào?', 'How can a lecturer run it for a whole class?', '教师如何组织全班参与？'),
    a: T(
      'Bài 4: thu số của sinh viên rồi dán vào, máy tìm người thắng. Bài 6: đặt một mã lớp, mỗi sinh viên nhập mã và số thứ tự để xem giá trị bí mật của mình, ghi phiếu, rồi giảng viên dán các phiếu để máy công bố kết quả theo cả hai luật.',
      'Lesson 4: collect students’ numbers and paste them in; the lab finds the winner. Lesson 6: set a class code; each student enters the code and a seat number to see a secret value and writes a bid; the lecturer pastes the bids and the lab announces the result under both rules.',
      '第 4 课：收集学生的数字并粘贴，系统找出赢家。第 6 课：设定班级代码，学生输入代码与座号查看自己的秘密价值并写下出价，教师粘贴所有出价后，系统按两种规则公布结果。',
    ),
  },
  {
    q: T('Số của sinh viên có bị gửi đi đâu không?', 'Are students’ entries sent anywhere?', '学生输入的数据会被发送出去吗？'),
    a: T(
      'Không. Mọi phép tính chạy trên trình duyệt và tên trong danh sách không rời khỏi máy. Nếu bấm hỏi Cố vấn AI thì chỉ các con số tổng hợp được gửi đi.',
      'No. Everything runs in the browser and names in the list never leave the device. If you ask the AI coach, only summary figures are sent.',
      '不会。所有计算都在浏览器中进行，名单中的姓名不会离开设备。若询问 AI 教练，仅发送汇总数字。',
    ),
  },
  {
    q: T('Phòng này khác bài đấu giá quảng cáo ở Phòng Marketing ra sao?', 'How does this differ from the ad-auction lesson in the Marketing Lab?', '与营销实验室的广告拍卖课有何不同？'),
    a: T(
      'Phòng Marketing dạy đấu giá quảng cáo nhiều vị trí của Google và Facebook. Phòng này dạy đấu giá một món hàng, từ phiếu kín, đồng hồ giá đến đấu giá đất, cùng nền tảng lý thuyết trò chơi phía sau.',
      'The Marketing Lab covers multi-slot ad auctions on Google and Facebook. This lab covers single-item auctions, from sealed bids and price clocks to land, and the game theory behind them.',
      '营销实验室讲解 Google 与 Facebook 的多广告位拍卖。本实验室讲单件物品拍卖，从密封出价、时钟拍卖到土地拍卖，以及背后的博弈论。',
    ),
  },
  {
    q: T('Bỏ cọc đấu giá đất thì bị gì?', 'What happens to someone who abandons a land-auction deposit?', '土地拍卖弃保证金会有什么后果？'),
    a: T(
      'Mất tiền đặt trước. Theo báo chí ngày 20/11/2026, Luật Đấu giá tài sản (sửa đổi) mới được Quốc hội thông qua, hiệu lực chung từ 1/7/2027, nâng mức đặt trước khi giao đất ở cho cá nhân lên 20–50% giá khởi điểm và cấm tham gia đấu giá loại tài sản đó từ 6 tháng đến 5 năm. Hãy đọc văn bản chính thức trước khi áp dụng.',
      'They lose the deposit. According to press reports of 20 November 2026, the newly passed amended Law on Property Auction, generally in force from 1 July 2027, sets deposits for residential land granted to individuals at 20–50% of the starting price and bans offenders from auctions of that asset type for 6 months to 5 years. Check the official text before relying on this.',
      '保证金不予退还。据 2026 年 11 月 20 日媒体报道，国会新通过的《财产拍卖法（修订）》总体自 2027 年 7 月 1 日起生效，将向个人出让住宅用地的保证金提高到起拍价的 20–50%，并禁止违约者在 6 个月至 5 年内参与该类资产拍卖。适用前请查阅正式文本。',
    ),
  },
  {
    q: T('Có cần biết toán trước không?', 'Do I need maths first?', '需要先懂数学吗？'),
    a: T(
      'Không. Cứ chơi trước, công thức nằm ở phần cuối mỗi bài cho ai cần. Phép tính khó nhất là nhân và chia phần trăm.',
      'No. Play first; formulas sit at the end of each lesson for those who want them. The hardest arithmetic is percentages.',
      '不需要。先玩再说，公式放在每课末尾供需要的人查看。最难的计算只是百分比。',
    ),
  },
];
