/**
 * Nội dung tĩnh của Phòng Thí nghiệm SEO & Tìm kiếm AI (/mo-phong/seo-tim-kiem-ai/): 7 bài, câu đố, FAQ.
 * Nguồn sự thật cho slug. Sửa chữ xong chạy `node scripts/sync-seo-lab-ssr.mjs`; tests/seo_lab.test.mjs bắt lệch.
 */
import { T, type Tri } from './seData.ts';

export type SeModuleId = 'rank' | 'keywords' | 'links' | 'access' | 'traffic' | 'geo' | 'arena';
export interface SeModuleMeta {
  id: SeModuleId;
  slug: string;
  minutes: number;
  title: Tri;
  summary: Tri;
}
export interface QuizQ {
  q: Tri;
  options: Tri[];
  correct: number;
  why: Tri;
}

export const SE_NAME = T('Phòng Thí nghiệm SEO & Tìm kiếm AI', 'SEO & AI Search Lab', 'SEO 与 AI 搜索实验室');
export const SE_SEO_TITLE = T('Mô phỏng SEO và tìm kiếm AI: xếp hạng, liên kết nội bộ, được AI trích dẫn', 'SEO and AI search simulator: ranking, internal links, getting cited by AI', 'SEO 与 AI 搜索模拟：排名、内部链接、被 AI 引用');
export const SE_SEO_DESC = T(
  '7 bài thực hành miễn phí: chấm điểm trang bằng BM25, chọn từ khóa theo lợi nhuận, chia PageRank nội bộ, viết robots.txt cho Googlebot và bot AI, tìm nguyên nhân mất click vì AI Overviews, tối ưu để AI trích dẫn và 12 tháng làm trưởng phòng SEO.',
  '7 free hands-on lessons: score pages with BM25, pick keywords by profit, route internal PageRank, write robots.txt for Googlebot and AI bots, diagnose clicks lost to AI Overviews, earn AI citations and run an SEO team for 12 months.',
  '7 节免费实践课：用 BM25 给网页评分，按利润选关键词，分配站内 PageRank，为 Googlebot 与 AI 爬虫编写 robots.txt，诊断 AI 概览造成的点击流失，争取 AI 引用，并担任 12 个月的 SEO 主管。',
);

export const SE_MODULES: SeModuleMeta[] = [
  {
    id: 'rank',
    slug: 'bm25-xep-hang-tu-khoa',
    minutes: 10,
    title: T('Máy tìm kiếm chấm điểm một trang thế nào?', 'How does a search engine score a page?', '搜索引擎如何给网页打分？'),
    summary: T(
      'Tự viết tiêu đề và nội dung, rồi xem BM25 cộng điểm từng từ và xếp bạn với 5 trang khác. Thử nhồi từ khóa để thấy điểm bão hòa ra sao.',
      'Write a title and body, watch BM25 add up points word by word and rank you against 5 other pages. Try keyword stuffing and see the score saturate.',
      '自己写标题和正文，观察 BM25 逐词加分并与另外 5 个网页排名。试试堆砌关键词，看分数如何饱和。',
    ),
  },
  {
    id: 'keywords',
    slug: 'chon-tu-khoa-theo-loi-nhuan',
    minutes: 10,
    title: T('60 giờ viết bài: chọn từ khóa nào?', '60 hours of writing: which keywords?', '60 小时写作：选哪些关键词？'),
    summary: T(
      'Chọn trong 10 từ khóa của một cửa hàng máy pha cà phê. Lượt tìm, độ khó, AI Overview và ý định mua cùng quyết định lợi nhuận.',
      'Pick from 10 keywords for a coffee-machine shop. Volume, difficulty, AI Overviews and buying intent together decide the profit.',
      '为一家咖啡机商店从 10 个关键词中选择。搜索量、难度、AI 概览与购买意图共同决定利润。',
    ),
  },
  {
    id: 'links',
    slug: 'lien-ket-noi-bo-pagerank',
    minutes: 10,
    title: T('Liên kết nội bộ đưa sức mạnh về đâu?', 'Where do internal links send authority?', '内部链接把权重送往何处？'),
    summary: T(
      'Nối hoặc cắt liên kết giữa 10 trang, PageRank và số lần click từ trang chủ được tính lại ngay. Nhiệm vụ: cứu trang bán hàng bị chôn sâu với tối đa 4 liên kết.',
      'Add or cut links between 10 pages while PageRank and click depth recalculate at once. Your task: rescue a buried sales page with at most 4 new links.',
      '在 10 个页面之间增删链接，PageRank 与点击深度即时重算。任务：最多新增 4 个链接，救出被埋没的销售页。',
    ),
  },
  {
    id: 'access',
    slug: 'robots-noindex-bot-ai',
    minutes: 12,
    title: T('Google và AI có được đọc trang này không?', 'May Google and AI read this page?', 'Google 与 AI 能读取这个页面吗？'),
    summary: T(
      'Sửa robots.txt và thẻ meta thật để đạt 4 yêu cầu: chặn huấn luyện mà vẫn được trích dẫn, gỡ trang khỏi Google đúng cách, tắt riêng phần AI của Google.',
      'Edit a real robots.txt and meta tag to meet 4 briefs: block training but stay citable, remove a page from Google properly, opt out of Google’s AI features only.',
      '编辑真实的 robots.txt 与 meta 标签完成 4 项要求：禁止训练但仍可被引用，正确地从 Google 移除页面，仅退出 Google 的 AI 功能。',
    ),
  },
  {
    id: 'traffic',
    slug: 'ai-overviews-mat-click-chan-doan',
    minutes: 11,
    title: T('Mất click: do AI Overviews hay do mình?', 'Lost clicks: AI Overviews or your own site?', '点击流失：是 AI 概览还是自身问题？'),
    summary: T(
      'Ước tính số click mất vì AI Overviews theo số liệu Ahrefs và Seer, rồi chẩn đoán 4 website qua số Search Console được tách thành nhu cầu, vị trí và CTR.',
      'Estimate clicks lost to AI Overviews with Ahrefs and Seer data, then diagnose 4 sites whose Search Console numbers are split into demand, position and CTR.',
      '用 Ahrefs 与 Seer 数据估算 AI 概览造成的点击损失，再把 Search Console 数据拆成需求、排名与点击率，诊断 4 个网站。',
    ),
  },
  {
    id: 'geo',
    slug: 'duoc-ai-trich-dan-geo',
    minutes: 12,
    title: T('Viết gì để AI trích dẫn?', 'What should you write to be cited by AI?', '写什么才会被 AI 引用？'),
    summary: T(
      'Một máy trả lời AI thu nhỏ tách câu hỏi thành 5 câu con, tìm đoạn văn và trích nguồn. Chọn nội dung cho trang của bạn rồi xem đoạn nào được trích.',
      'A miniature AI answer engine splits a question into 5 sub-questions, retrieves passages and cites sources. Choose your page’s content and see which passages get cited.',
      '一个微型 AI 回答引擎把问题拆成 5 个子问题，检索段落并标注来源。为你的页面挑选内容，看哪些段落被引用。',
    ),
  },
  {
    id: 'arena',
    slug: 'dau-truong-truong-phong-seo',
    minutes: 15,
    title: T('Đấu trường: 12 tháng làm trưởng phòng SEO', 'Arena: 12 months as head of SEO', '竞技场：担任 12 个月 SEO 主管'),
    summary: T(
      'Mỗi tháng chia 160 giờ cho kỹ thuật, bài mới, nâng cấp nội dung và uy tín. Vượt qua core update, chuyển website và làn sóng AI Overviews.',
      'Split 160 hours a month between technical work, new pages, content upgrades and authority. Survive core updates, a site migration and the AI Overviews wave.',
      '每月把 160 小时分配给技术、新内容、内容升级与权威建设。挺过核心更新、网站迁移与 AI 概览浪潮。',
    ),
  },
];

export const moduleBySlug = (slug?: string): SeModuleMeta | undefined => SE_MODULES.find((m) => m.slug === slug);
export const moduleIndex = (id: SeModuleId): number => SE_MODULES.findIndex((m) => m.id === id);

const Q = (q: Tri, options: Tri[], correct: number, why: Tri): QuizQ => ({ q, options, correct, why });

export const SE_QUIZZES: Record<SeModuleId, QuizQ[]> = {
  rank: [
    Q(
      T('Vì sao lặp từ khóa 20 lần không đem lại điểm gấp 20 trong BM25?', 'Why does repeating a keyword 20 times not give 20 times the score in BM25?', '为什么在 BM25 中把关键词重复 20 次不会得到 20 倍分数？'),
      [T('Điểm của mỗi từ bị bão hòa, càng lặp càng cộng ít', 'Each term’s score saturates, so every repeat adds less', '每个词的得分会饱和，重复越多增量越小'), T('BM25 chỉ đếm từ ở tiêu đề', 'BM25 only counts title words', 'BM25 只计算标题中的词')],
      0,
      T('Tham số k1 giới hạn đóng góp của một từ ở mức k1 + 1 lần IDF. Thêm vào đó, trang dài hơn trung bình bị trừ điểm qua tham số b.', 'The k1 parameter caps a term at k1 + 1 times its IDF. On top of that, pages longer than average are discounted through b.', '参数 k1 把单个词的贡献限制在 IDF 的 k1 + 1 倍以内；此外，比平均更长的页面会因参数 b 被扣分。'),
    ),
    Q(
      T('Từ nào thường có IDF cao nhất trong một kho bài về cà phê?', 'Which word usually has the highest IDF in a collection about coffee?', '在一批关于咖啡的文章中，哪个词的 IDF 通常最高？'),
      [T('"cà phê", vì xuất hiện ở mọi bài', '"coffee", because it is in every article', '“咖啡”，因为每篇都有'), T('Từ chỉ xuất hiện ở một vài bài', 'A word found in only a few articles', '只在少数文章中出现的词')],
      1,
      T('IDF đo độ hiếm. Từ có mặt ở mọi bài không giúp phân biệt bài nào phù hợp hơn.', 'IDF measures rarity. A word present everywhere does not help tell relevant pages apart.', 'IDF 衡量稀有程度。处处出现的词无法区分哪篇更相关。'),
    ),
    Q(
      T('Google có xác nhận xếp hạng bằng đúng công thức BM25 không?', 'Has Google confirmed that it ranks with the BM25 formula?', 'Google 是否确认用 BM25 公式排名？'),
      [T('Có, công bố cả trọng số', 'Yes, with the weights published', '是，并公布了权重'), T('Không. Google công bố nhiều hệ thống như BERT, neural matching, PageRank mà không nêu trọng số', 'No. Google lists many systems such as BERT, neural matching and PageRank, without weights', '没有。Google 列出 BERT、神经匹配、PageRank 等多个系统，但未给出权重')],
      1,
      T('BM25 là nền của nhiều công cụ tìm kiếm và giúp hiểu khớp từ khóa. Xếp hạng thật còn dùng nhiều tín hiệu khác.', 'BM25 underlies many search tools and explains keyword matching. Real ranking uses many more signals.', 'BM25 是许多搜索工具的基础，有助于理解关键词匹配。真实排名还使用许多其他信号。'),
    ),
  ],
  keywords: [
    Q(
      T('Từ khóa 40.000 lượt tìm có thể lãi ít hơn từ khóa 900 lượt vì sao?', 'Why can a 40,000-search keyword earn less than a 900-search one?', '为什么 4 万搜索量的关键词可能不如 900 搜索量的赚钱？'),
      [T('Người tìm chưa muốn mua, cạnh tranh cao và AI Overview trả lời luôn', 'Searchers are not buying, competition is high and an AI Overview answers it', '搜索者尚无购买意图、竞争激烈且 AI 概览直接给出答案'), T('Google ẩn từ khóa có lượt tìm lớn', 'Google hides high-volume keywords', 'Google 会隐藏高搜索量关键词')],
      0,
      T('Lợi nhuận = lượt tìm × CTR ở vị trí đạt được × tỷ lệ mua × lãi mỗi đơn. Một thừa số gần 0 kéo cả tích về gần 0.', 'Profit = searches × CTR at the position you can reach × conversion × margin per order. One factor near zero drags the whole product down.', '利润 = 搜索量 × 可达排名的点击率 × 转化率 × 单笔利润。任一因子接近 0，整个乘积就接近 0。'),
    ),
    Q(
      T('Website mới, sức mạnh thấp nên bắt đầu từ đâu?', 'Where should a new, weak site start?', '权重较低的新网站应从哪里入手？'),
      [T('Từ khóa ngắn, lượt tìm cao nhất', 'The shortest, highest-volume keywords', '最短、搜索量最高的关键词'), T('Từ khóa cụ thể, ít cạnh tranh, sát nhu cầu mua', 'Specific, low-competition keywords close to a purchase', '具体、竞争低、接近购买的关键词')],
      1,
      T('Đứng vị trí 3 cho từ khóa nhỏ vẫn có click. Đứng vị trí 25 cho từ khóa lớn gần như không có.', 'Position 3 on a small keyword still gets clicks. Position 25 on a big one gets almost none.', '小词排第 3 仍有点击，大词排第 25 几乎没有。'),
    ),
    Q(
      T('Điểm "độ khó từ khóa" trong các công cụ là gì?', 'What is the "keyword difficulty" score in SEO tools?', 'SEO 工具中的“关键词难度”是什么？'),
      [T('Ước tính riêng của từng công cụ', 'Each tool’s own estimate', '各工具自己的估算'), T('Số do Google cung cấp', 'A number supplied by Google', '由 Google 提供的数字')],
      0,
      T('Mỗi công cụ tính một kiểu, nhiều công cụ dựa vào liên kết của top 10. Nên xem thêm trang kết quả thật.', 'Tools compute it differently, many from the links of the top 10. Always look at the live results page too.', '各工具算法不同，许多依据前 10 名的外链。还应查看真实结果页。'),
    ),
  ],
  links: [
    Q(
      T('Một trang trỏ liên kết tới 5 trang. Thêm liên kết thứ 6 thì 5 trang cũ ra sao?', 'A page links to 5 pages. What happens to them when you add a sixth link?', '某页链接到 5 个页面。新增第 6 个链接后，原来 5 个页面会怎样？'),
      [T('Mỗi trang nhận ít hơn, vì sức mạnh chia đều cho 6', 'Each receives less, as the authority is split six ways', '各自得到的更少，因为权重分成 6 份'), T('Không đổi', 'Nothing changes', '不变')],
      0,
      T('Trong PageRank gốc, phần truyền đi chia đều cho mọi liên kết ra. Vì vậy liên kết tới mọi nơi là không ưu tiên nơi nào.', 'In the original PageRank, what is passed on is split evenly across outgoing links. Linking everywhere therefore prioritises nothing.', '在原始 PageRank 中，传递的权重平均分给所有出链。因此处处都链等于没有重点。'),
    ),
    Q(
      T('Trang "mồ côi" là gì?', 'What is an orphan page?', '什么是“孤儿页面”？'),
      [T('Trang không có liên kết nội bộ nào trỏ tới', 'A page with no internal links pointing to it', '没有任何内部链接指向的页面'), T('Trang không có hình ảnh', 'A page without images', '没有图片的页面')],
      0,
      T('Người dùng không đi tới được từ website, và bot chỉ còn tìm ra qua sitemap hoặc liên kết ngoài.', 'Visitors cannot reach it by browsing, and bots can find it only through a sitemap or external links.', '访客无法通过浏览到达，爬虫也只能通过站点地图或外部链接发现。'),
    ),
    Q(
      T('Bài viết nào nên đặt liên kết về trang bán hàng trước tiên?', 'Which article should link to the sales page first?', '哪篇文章应最先链接到销售页？'),
      [T('Bài có nhiều website khác liên kết tới và cùng chủ đề', 'The one with many external links and a related topic', '有许多外部链接且主题相关的文章'), T('Bài mới đăng nhất', 'The newest one', '最新发布的文章')],
      0,
      T('Bài được nhiều nơi liên kết có nhiều sức mạnh để truyền. Cùng chủ đề thì người đọc cũng dễ bấm sang.', 'A widely linked article has more authority to pass on, and a related topic means readers will actually click through.', '被广泛链接的文章有更多权重可传递；主题相关，读者也更愿意点击。'),
    ),
  ],
  access: [
    Q(
      T('Muốn gỡ một trang khỏi Google, cách nào đúng?', 'Which is the right way to remove a page from Google?', '要把页面从 Google 移除，哪种做法正确？'),
      [T('Chặn trong robots.txt và đặt noindex cùng lúc', 'Block it in robots.txt and set noindex together', '同时在 robots.txt 屏蔽并设置 noindex'), T('Cho Googlebot đọc trang, đặt noindex', 'Let Googlebot read the page and set noindex', '允许 Googlebot 读取页面，并设置 noindex')],
      1,
      T('Bị chặn thu thập thì Google không nhìn thấy noindex. URL vẫn có thể hiện nếu nơi khác liên kết tới.', 'If crawling is blocked, Google never sees the noindex. The URL can still appear when other pages link to it.', '若禁止抓取，Google 看不到 noindex。只要有其他页面链接，该网址仍可能出现。'),
    ),
    Q(
      T('Chặn GPTBot thì ChatGPT còn trích dẫn trang của bạn không?', 'If you block GPTBot, can ChatGPT still cite your page?', '屏蔽 GPTBot 后，ChatGPT 还能引用你的页面吗？'),
      [T('Còn, nếu OAI-SearchBot vẫn được phép', 'Yes, if OAI-SearchBot is still allowed', '可以，只要仍允许 OAI-SearchBot'), T('Không, mọi thứ bị chặn', 'No, everything is blocked', '不能，全部被屏蔽')],
      0,
      T('OpenAI tách bot huấn luyện (GPTBot) và bot tìm kiếm (OAI-SearchBot). Hai thiết lập độc lập.', 'OpenAI separates its training bot (GPTBot) from its search bot (OAI-SearchBot). The settings are independent.', 'OpenAI 将训练爬虫（GPTBot）与搜索爬虫（OAI-SearchBot）分开，两项设置相互独立。'),
    ),
    Q(
      T('Chặn Google-Extended có làm trang biến mất khỏi AI Overviews không?', 'Does blocking Google-Extended remove a page from AI Overviews?', '屏蔽 Google-Extended 会让页面从 AI 概览中消失吗？'),
      [T('Có', 'Yes', '会'), T('Không, AI Overviews thuộc Google Tìm kiếm', 'No, AI Overviews belong to Google Search', '不会，AI 概览属于 Google 搜索')],
      1,
      T('Google-Extended chỉ áp dụng cho một số sản phẩm AI khác của Google. Với AI Overviews, dùng nút trong Search Console, nosnippet hoặc max-snippet.', 'Google-Extended covers certain other Google AI products. For AI Overviews use the Search Console control, nosnippet or max-snippet.', 'Google-Extended 仅适用于 Google 的其他部分 AI 产品。针对 AI 概览，请使用 Search Console 开关、nosnippet 或 max-snippet。'),
    ),
  ],
  traffic: [
    Q(
      T('Hiển thị và vị trí giữ nguyên, click giảm 40%. Nghi phạm đầu tiên?', 'Impressions and position hold, clicks fall 40%. What is the first suspect?', '展示与排名不变，点击下降 40%。首要嫌疑是什么？'),
      [T('Trang kết quả thay đổi, chẳng hạn có AI Overview', 'The results page changed, for example an AI Overview appeared', '结果页发生变化，例如出现 AI 概览'), T('Website bị phạt', 'The site was penalised', '网站被处罚')],
      0,
      T('Bị phạt thì vị trí hoặc hiển thị giảm. Chỉ CTR giảm nghĩa là người tìm thấy bạn nhưng không bấm.', 'A penalty would lower position or impressions. When only CTR falls, people see you but do not click.', '若被处罚，排名或展示会下降。只有点击率下降，说明用户看到了却没有点击。'),
    ),
    Q(
      T('Seer thấy trang được AI Overview trích có CTR gấp đôi trang không được trích. Kết luận nào an toàn?', 'Seer found cited pages have about twice the CTR of uncited ones. Which conclusion is safe?', 'Seer 发现被引用页面的点击率约为未被引用的两倍。哪个结论更稳妥？'),
      [T('Được trích chắc chắn làm CTR tăng gấp đôi', 'Being cited definitely doubles CTR', '被引用必然使点击率翻倍'), T('Có tương quan, vì thương hiệu mạnh vừa dễ được trích vừa dễ được bấm', 'It is a correlation, since strong brands are both cited and clicked more', '这是相关性，因为强势品牌既更易被引用也更易被点击')],
      1,
      T('Chính Seer nói họ không khẳng định quan hệ nhân quả.', 'Seer itself says it cannot claim causation.', 'Seer 自己也表示无法断言因果关系。'),
    ),
    Q(
      T('Hiển thị giảm mạnh, vị trí ổn định. Cần xem gì trước khi kết luận là mùa vụ?', 'Impressions drop sharply, position is stable. What should you check before blaming seasonality?', '展示骤降、排名稳定。在归因于季节性之前应检查什么？'),
      [T('Báo cáo Lập chỉ mục trang trong Search Console', 'The Page indexing report in Search Console', 'Search Console 的网页索引报告'), T('Số người theo dõi Facebook', 'The Facebook follower count', 'Facebook 粉丝数')],
      0,
      T('Trang rơi khỏi chỉ mục không còn hiển thị, nên vị trí trung bình của phần còn lại vẫn đẹp.', 'Pages that drop out of the index stop showing, so the average position of what is left still looks fine.', '掉出索引的页面不再展示，剩余页面的平均排名看起来仍然正常。'),
    ),
  ],
  geo: [
    Q(
      T('"Query fan-out" là gì?', 'What is "query fan-out"?', '什么是“查询扇出”？'),
      [T('AI tách câu hỏi thành nhiều truy vấn liên quan rồi tìm song song', 'AI turns a question into several related searches run in parallel', 'AI 把问题拆成多个相关查询并行搜索'), T('Quảng cáo hiện trên nhiều từ khóa', 'Ads shown on many keywords', '广告在多个关键词上展示')],
      0,
      T('Vì vậy trang không đứng top 10 cho câu hỏi gốc vẫn có thể được trích nhờ trả lời tốt một câu hỏi con.', 'So a page outside the top 10 for the original question can still be cited for answering one sub-question well.', '因此，在原问题上未进前 10 的页面，也可能因很好地回答某个子问题而被引用。'),
    ),
    Q(
      T('Theo hướng dẫn của Google, việc nào KHÔNG cần cho AI Overviews?', 'According to Google, which is NOT needed for AI Overviews?', '根据 Google 指南，哪项对 AI 概览并非必需？'),
      [T('Trang được lập chỉ mục', 'The page being indexed', '页面已编入索引'), T('Trang đủ điều kiện hiện đoạn trích', 'The page being eligible for a snippet', '页面有资格显示摘要'), T('Tệp llms.txt và chia nhỏ nội dung cho AI', 'An llms.txt file and chunking content for AI', 'llms.txt 文件与为 AI 切碎内容')],
      2,
      T('Google nói Tìm kiếm bỏ qua llms.txt và không yêu cầu cắt nhỏ nội dung. Hệ thống khác có thể dùng tệp này theo cách riêng.', 'Google says Search ignores llms.txt and does not require chunking. Other systems may use the file in their own way.', 'Google 表示搜索会忽略 llms.txt，也不要求切碎内容。其他系统可能以自己的方式使用该文件。'),
    ),
    Q(
      T('Trong thí nghiệm GEO, thêm nguồn dẫn giúp ai nhiều nhất?', 'In the GEO experiment, who gained most from citing sources?', '在 GEO 实验中，标注来源对谁帮助最大？'),
      [T('Trang đang đứng hạng 1', 'The page ranked first', '排名第 1 的页面'), T('Trang đang đứng hạng 5', 'The page ranked fifth', '排名第 5 的页面')],
      1,
      T('Hạng 5 tăng 115,1%, còn hạng 1 giảm 30,3%. Phần hiển thị trong một câu trả lời có hạn, người này thêm thì người kia bớt.', 'Rank 5 rose 115.1% while rank 1 fell 30.3%. Visibility inside one answer is limited, so one page’s gain is another’s loss.', '第 5 名上升 115.1%，第 1 名下降 30.3%。单个回答中的可见度有限，此消彼长。'),
    ),
  ],
  arena: [
    Q(
      T('Vì sao kết quả SEO thường đến sau vài tháng?', 'Why do SEO results usually arrive months later?', '为什么 SEO 效果通常要几个月后才显现？'),
      [T('Google phải thu thập, đánh giá lại, và uy tín tích lũy dần', 'Google has to recrawl and reassess, and authority builds gradually', 'Google 需重新抓取与评估，权威也需逐步积累'), T('Google thu phí theo quý', 'Google bills quarterly', 'Google 按季度收费')],
      0,
      T('Trong đấu trường, sức xếp hạng mỗi tháng chỉ đuổi kịp 35% khoảng cách tới nền tảng bạn đã xây.', 'In the arena, ranking power closes only 35% of the gap to your real foundations each month.', '在竞技场中，排名能力每月只追上与真实基础差距的 35%。'),
    ),
    Q(
      T('Đăng hàng loạt bài AI không biên tập có rủi ro gì?', 'What is the risk of mass-publishing unedited AI articles?', '批量发布未经编辑的 AI 文章有何风险？'),
      [T('Không có, miễn là đúng ngữ pháp', 'None, if the grammar is right', '只要语法正确就没有'), T('Vi phạm chính sách lạm dụng nội dung quy mô lớn, có thể mất hạng cả website', 'It can breach the scaled content abuse policy and cost the whole site its rankings', '可能违反“规模化内容滥用”政策，导致全站排名下滑')],
      1,
      T('Chính sách nhắm vào việc tạo nhiều trang ít giá trị để thao túng thứ hạng, dù do AI hay do người viết.', 'The policy targets producing many low-value pages to manipulate rankings, whether AI or people wrote them.', '该政策针对为操纵排名而大量制作低价值页面，无论由 AI 还是人工撰写。'),
    ),
    Q(
      T('Tháng chuyển website sang giao diện mới, ưu tiên gì?', 'What comes first in the month of a site migration?', '网站迁移的那个月应优先做什么？'),
      [T('Kỹ thuật: chuyển hướng 301, noindex, sitemap, canonical', 'Technical work: 301 redirects, noindex, sitemap, canonicals', '技术工作：301 重定向、noindex、站点地图、规范标签'), T('Đăng thêm thật nhiều bài', 'Publishing as many posts as possible', '尽量多发文章')],
      0,
      T('Mất chuyển hướng hoặc sót noindex có thể xóa công sức nhiều năm trong vài tuần.', 'Missing redirects or a leftover noindex can undo years of work within weeks.', '缺失重定向或遗留 noindex 可能在几周内毁掉多年积累。'),
    ),
  ],
};

export const SE_FAQ: { q: Tri; a: Tri }[] = [
  {
    q: T('Mô phỏng này có giống thuật toán thật của Google không?', 'Is this the real Google algorithm?', '这是 Google 的真实算法吗？'),
    a: T(
      'Không. Google không công bố công thức xếp hạng. Phòng này dùng các thuật toán đã công bố như BM25 và PageRank gốc, để bạn hiểu cơ chế. Đấu trường 12 tháng và hàm độ khó từ khóa là mô hình minh họa do VNEconomics dựng.',
      'No. Google does not publish its ranking formula. This lab uses published algorithms such as BM25 and the original PageRank so you can understand the mechanisms. The 12-month arena and the difficulty curve are illustrative models built by VNEconomics.',
      '不是。Google 未公开排名公式。本实验室使用 BM25、原始 PageRank 等已公开的算法帮助理解机制。12 个月竞技场与关键词难度函数是 VNEconomics 构建的示意模型。',
    ),
  },
  {
    q: T('SEO còn cần thiết khi đã có AI Overviews và ChatGPT không?', 'Is SEO still needed with AI Overviews and ChatGPT?', '有了 AI 概览和 ChatGPT，还需要 SEO 吗？'),
    a: T(
      'Còn. Google cho biết các tính năng AI dựa trên hệ thống xếp hạng cốt lõi, và trang phải được lập chỉ mục, đủ điều kiện hiện đoạn trích mới có thể xuất hiện. Điều thay đổi là click ít hơn với truy vấn hỏi đáp, nên cần đo thêm lượt trích dẫn và đơn hàng.',
      'Yes. Google says its AI features rely on core ranking systems, and a page must be indexed and eligible for a snippet to appear. What changes is that question-type searches bring fewer clicks, so citations and orders need measuring too.',
      '需要。Google 表示其 AI 功能依赖核心排名系统，页面必须已编入索引且有资格显示摘要才可能出现。变化在于问答类搜索带来的点击减少，因此还需衡量引用次数与订单。',
    ),
  },
  {
    q: T('GEO và AEO khác SEO ở đâu?', 'How do GEO and AEO differ from SEO?', 'GEO、AEO 与 SEO 有何不同？'),
    a: T(
      'GEO và AEO là tên gọi việc tối ưu để xuất hiện trong câu trả lời của AI. Theo Google, với Tìm kiếm thì đó vẫn là SEO. Phần mới đáng học là câu hỏi con, đoạn văn tự trả lời trọn một ý và cách đo lượt trích dẫn.',
      'GEO and AEO are names for optimising to appear in AI answers. Google says that, for Search, this is still SEO. What is worth learning is sub-questions, passages that fully answer one point and how to measure citations.',
      'GEO 与 AEO 指为出现在 AI 回答中而做的优化。Google 表示就搜索而言这仍是 SEO。值得学习的新内容是子问题、能完整回答一个要点的段落，以及如何衡量引用。',
    ),
  },
  {
    q: T('Số liệu CTR và trích dẫn lấy từ đâu?', 'Where do the CTR and citation figures come from?', '点击率与引用数据来自哪里？'),
    a: T(
      'Từ SE Ranking, Ahrefs, Seer Interactive, Conductor, Pew Research và bài báo GEO tại KDD 2024, đường dẫn ở cuối trang. Phần lớn là số ở Mỹ và châu Âu, chưa có số riêng cho Việt Nam, nên hãy thay bằng số Search Console của bạn khi làm thật.',
      'From SE Ranking, Ahrefs, Seer Interactive, Conductor, Pew Research and the GEO paper at KDD 2024, linked at the bottom. Most cover the US and Europe, with none specific to Vietnam, so use your own Search Console data in practice.',
      '来自 SE Ranking、Ahrefs、Seer Interactive、Conductor、Pew Research 以及 KDD 2024 的 GEO 论文，链接见页底。数据多为美国与欧洲，没有越南专项数据，实际工作请换用你自己的 Search Console 数据。',
    ),
  },
  {
    q: T('Giảng viên dùng trên lớp như thế nào?', 'How can lecturers use it in class?', '教师如何在课堂上使用？'),
    a: T(
      'Mỗi bài 10 đến 15 phút, có đường dẫn riêng và câu hỏi cuối bài. Bài robots.txt có 4 yêu cầu tự chấm. Đấu trường luôn chạy cùng chuỗi sự kiện trong một kịch bản, nên cả lớp có thể so điểm.',
      'Each lesson takes 10 to 15 minutes and has its own link and closing questions. The robots.txt lesson grades 4 briefs by itself. The arena plays the same events within a scenario, so a class can compare scores.',
      '每课 10 至 15 分钟，有独立链接与课后问题。robots.txt 课自动批改 4 项要求。竞技场在同一情景中事件顺序固定，全班可比较分数。',
    ),
  },
];

export const SE_DISCLAIMER = T(
  'Công cụ học tập. Các mô hình đơn giản hóa thực tế, không dự báo thứ hạng hay lưu lượng của website nào.',
  'A learning tool. The models simplify reality and do not forecast the rankings or traffic of any site.',
  '学习工具。模型对现实作了简化，不预测任何网站的排名或流量。',
);
