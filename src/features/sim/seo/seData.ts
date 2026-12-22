/**
 * Số liệu và tình huống của Phòng Thí nghiệm SEO & Tìm kiếm AI.
 * Nhóm SỐ CÔNG BỐ là số viết tay kèm nguồn, cần rà lại vài tháng một lần (SE_UPDATED). Nhóm TÌNH HUỐNG là số minh họa.
 */
import type { GscPeriod, Keyword, LinkPair, Passage, SeoDoc, SitePage } from './seModels.ts';

export interface Tri {
  vi: string;
  en: string;
  zh: string;
}
export const T = (vi: string, en: string, zh: string): Tri => ({ vi, en, zh });
export type Lang = keyof Tri;

export const SE_UPDATED = '12/2026';

/* ═══════════ SỐ CÔNG BỐ ═══════════ */

/** SE Ranking 30/11/2026: CTR trung vị vị trí 1–3, 33.553 website ở 5 nước, từ khóa không thương hiệu. 2025 = T1–T4, 2026 = T5–T8. */
export const CTR_TOP3: Record<'2025' | '2026', [number, number, number]> = { '2025': [0.159, 0.056, 0.046], '2026': [0.09, 0.04, 0.03] };

/** Ahrefs 4/2/2026: mức giảm CTR vị trí 1–10 khi có AI Overview, 300.000 từ khóa, máy tính, 12/2023 so với 12/2025. */
export const AIO_DROP = [0.58, 0.508, 0.464, 0.388, 0.326, 0.305, 0.297, 0.288, 0.297, 0.194];

/** Seer 24/4/2026: click trên 1 triệu lượt hiển thị, truy vấn thông tin, 53 thương hiệu. */
export const SEER_CTR = { noAio: 0.0335, cited: 0.020743, notCited: 0.009445 };

/** Pew 22/7/2025: 900 người Mỹ, 68.879 lượt tìm trong tháng 3/2025. */
export const PEW = { withAi: 0.08, without: 0.15, insideAi: 0.01 };

/** Conductor, 15/6–15/8/2026, Mỹ: trang ở vị trí này được AI Overview trích bao nhiêu phần. Vị trí 4–9 không có số trong bài. */
export const CONDUCTOR = [
  { position: 1, rate: 0.249 },
  { position: 2, rate: 0.211 },
  { position: 3, rate: 0.179 },
  { position: 10, rate: 0.102 },
];

/** Ahrefs 2/3/2026: 4 triệu URL được AI Overview trích, chia theo thứ hạng của chính truy vấn đó. */
export const CITED_FROM = { top10: 0.379, to100: 0.312, beyond: 0.31 };

/** Aggarwal và cộng sự, KDD 2024, Bảng 1 và 2: chỉ số hiển thị có tính vị trí; thay đổi % theo thứ hạng 1 → 5. */
export const GEO_METHODS: { id: string; name: Tri; pawc: number; byRank?: number[] }[] = [
  { id: 'quote', name: T('Thêm trích lời chuyên gia', 'Add quotations', '加入引语'), pawc: 27.2, byRank: [-22.9, -7.0, 3.5, 25.1, 99.7] },
  { id: 'stats', name: T('Thêm số liệu', 'Add statistics', '加入统计数据'), pawc: 25.2, byRank: [-20.6, -3.9, 8.1, 10.0, 97.9] },
  { id: 'fluency', name: T('Viết trôi chảy hơn', 'Improve fluency', '提升流畅度'), pawc: 24.7, byRank: [-2.0, 5.2, 3.6, -4.4, 2.2] },
  { id: 'cite', name: T('Dẫn nguồn', 'Cite sources', '标注来源'), pawc: 24.6, byRank: [-30.3, 2.5, 20.4, 15.5, 115.1] },
  { id: 'terms', name: T('Dùng thuật ngữ chuyên môn', 'Use technical terms', '使用专业术语'), pawc: 22.7 },
  { id: 'easy', name: T('Viết dễ hiểu hơn', 'Simplify the language', '简化语言'), pawc: 22.0 },
  { id: 'authority', name: T('Giọng văn khẳng định', 'Sound authoritative', '权威语气'), pawc: 21.3, byRank: [-6.0, 4.1, -0.6, 12.6, 6.1] },
  { id: 'unique', name: T('Dùng từ lạ', 'Use unusual words', '使用独特词汇'), pawc: 20.5 },
  { id: 'none', name: T('Không sửa gì', 'No change', '不做修改'), pawc: 19.3 },
  { id: 'stuffing', name: T('Nhồi từ khóa', 'Keyword stuffing', '堆砌关键词'), pawc: 17.7 },
];

export const SE_SOURCES: { name: string; url: string }[] = [
  { name: 'Google: AI optimization guide (12/2026)', url: 'https://developers.google.com/search/docs/fundamentals/ai-optimization-guide' },
  { name: 'Google: ranking systems guide', url: 'https://developers.google.com/search/docs/appearance/ranking-systems-guide' },
  { name: 'Google: robots meta tag', url: 'https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag' },
  { name: 'OpenAI: crawlers', url: 'https://developers.openai.com/api/docs/bots' },
  { name: 'Perplexity: crawlers', url: 'https://docs.perplexity.ai/docs/resources/perplexity-crawlers' },
  { name: 'Search Engine Land: Claude bots', url: 'https://searchengineland.com/anthropic-claude-bots-470171' },
  { name: 'Aggarwal et al. (KDD 2024), GEO', url: 'https://arxiv.org/abs/2311.09735' },
  { name: 'Ahrefs: AI Overviews & CTR (2/2026)', url: 'https://ahrefs.com/blog/ai-overviews-reduce-clicks-update/' },
  { name: 'Ahrefs: AI Overview citations (3/2026)', url: 'https://ahrefs.com/blog/ai-overview-citations-top-10/' },
  { name: 'Seer Interactive (4/2026)', url: 'https://www.seerinteractive.com/insights/aio-impact-on-google-ctr-2026-update' },
  { name: 'SE Ranking: CTR (11/2026)', url: 'https://seranking.com/blog/google-organic-ctr-benchmarks/' },
  { name: 'Conductor (9/2026)', url: 'https://www.conductor.com/academy/aio-vs-organic-rankings/' },
  { name: 'Pew Research (7/2025)', url: 'https://www.pewresearch.org/short-reads/2025/07/22/google-users-are-less-likely-to-click-on-links-when-an-ai-summary-appears-in-the-results/' },
];

/* ═══════════ TÌNH HUỐNG ═══════════ */

/* Bài 1: năm trang đối thủ và trang của người học, theo ngôn ngữ giao diện. */
export const RANK_QUERY: Tri = T('cách pha cà phê trứng', 'how to make egg coffee', '鸡蛋咖啡做法');
export const RANK_DOCS: Record<Lang, SeoDoc[]> = {
  vi: [
    { id: 'recipe', title: 'Cách pha cà phê trứng Hà Nội tại nhà', body: 'Cách pha cà phê trứng cần hai lòng đỏ trứng, sữa đặc và cà phê phin. Đánh lòng đỏ với sữa đặc cho bông, rót lên cà phê nóng.' },
    { id: 'history', title: 'Lịch sử cà phê trứng', body: 'Cà phê trứng ra đời ở Hà Nội năm 1946 khi sữa tươi khan hiếm. Món này nay có mặt ở nhiều quán trong phố cổ.' },
    { id: 'phin', title: 'Cách pha cà phê phin ngon', body: 'Cách pha cà phê phin: tráng phin bằng nước sôi, cho cà phê vào, ủ ba mươi giây rồi rót thêm nước. Pha chậm thì cà phê đậm.' },
    { id: 'omelette', title: 'Cách làm trứng chiên', body: 'Đánh trứng với chút muối, làm nóng chảo rồi đổ trứng vào. Cách này cho trứng mềm và thơm.' },
    { id: 'cafes', title: 'Mười quán nên thử ở phố cổ', body: 'Danh sách quán có không gian đẹp, giá hợp lý và phục vụ nhanh. Nhiều quán bán cà phê, trà và bánh.' },
  ],
  en: [
    { id: 'recipe', title: 'How to make Hanoi egg coffee at home', body: 'To make egg coffee you need two egg yolks, condensed milk and phin coffee. Whip the yolks with the milk until fluffy, then pour over hot coffee.' },
    { id: 'history', title: 'The history of egg coffee', body: 'Egg coffee was created in Hanoi in 1946 when fresh milk was scarce. Many cafes in the Old Quarter now serve it.' },
    { id: 'phin', title: 'How to make phin coffee', body: 'How to make phin coffee: rinse the filter with boiling water, add coffee, bloom for thirty seconds, then add water. A slow drip makes stronger coffee.' },
    { id: 'omelette', title: 'How to make an omelette', body: 'Beat each egg with a little salt, heat the pan and pour in the egg. This is how to make it soft.' },
    { id: 'cafes', title: 'Ten places to try in the Old Quarter', body: 'A list of places with nice rooms, fair prices and quick service. Most of them sell coffee, tea and cake.' },
  ],
  zh: [
    { id: 'recipe', title: '在家制作河内鸡蛋咖啡的做法', body: '鸡蛋咖啡做法需要两个蛋黄、炼乳和滴滤咖啡。把蛋黄与炼乳打发，倒在热咖啡上。' },
    { id: 'history', title: '鸡蛋咖啡的历史', body: '鸡蛋咖啡于 1946 年诞生在河内，当时鲜奶短缺。如今老城区许多店都有供应。' },
    { id: 'phin', title: '滴滤咖啡做法', body: '滴滤咖啡做法：用开水冲洗滤杯，加入咖啡粉，焖蒸三十秒后继续注水。慢滴的咖啡更浓。' },
    { id: 'omelette', title: '煎鸡蛋的做法', body: '鸡蛋加少许盐打散，锅烧热后倒入。这个做法让鸡蛋更嫩。' },
    { id: 'cafes', title: '老城区值得一去的十家店', body: '这些店环境好、价格合理、服务快。多数店出售咖啡、茶和蛋糕。' },
  ],
};
export const RANK_DRAFTS: { id: 'thin' | 'useful' | 'stuffed'; name: Tri; title: Tri; body: Tri }[] = [
  {
    id: 'thin',
    name: T('Bản nháp mơ hồ', 'Vague draft', '含糊的草稿'),
    title: T('Thức uống tuyệt vời cho buổi sáng', 'A wonderful morning drink', '早晨的绝佳饮品'),
    body: T('Hôm nay mình chia sẻ một món rất ngon mà ai cũng thích. Hãy đọc hết bài để biết bí quyết nhé.', 'Today I am sharing a delicious treat that everyone loves. Read to the end to learn the secret.', '今天分享一款人人都爱的美味。请读到最后了解秘诀。'),
  },
  {
    id: 'useful',
    name: T('Bản rõ chủ đề', 'Clear, on topic', '主题清晰'),
    title: T('Cách pha cà phê trứng béo mịn, không tanh', 'How to make egg coffee that is smooth, not eggy', '不腥又绵密的鸡蛋咖啡做法'),
    body: T('Cách pha cà phê trứng không tanh: dùng lòng đỏ trứng gà mới, thêm vài giọt vani, đánh ba phút với sữa đặc. Pha cà phê đậm rồi rót kem trứng lên.', 'How to make egg coffee without the eggy smell: use a fresh yolk, add vanilla and whip for three minutes with condensed milk. Brew strong coffee, then spoon the cream on top.', '不腥的鸡蛋咖啡做法：选用新鲜蛋黄，加几滴香草精，与炼乳打发三分钟。咖啡要冲得浓，再铺上蛋奶霜。'),
  },
  {
    id: 'stuffed',
    name: T('Bản nhồi từ khóa', 'Keyword-stuffed', '堆砌关键词'),
    title: T('Cách pha cà phê trứng, cách pha cà phê trứng ngon', 'How to make egg coffee, how to make egg coffee best', '鸡蛋咖啡做法，鸡蛋咖啡做法大全'),
    body: T(Array(8).fill('Cách pha cà phê trứng.').join(' '), Array(8).fill('How to make egg coffee.').join(' '), Array(8).fill('鸡蛋咖啡做法。').join('')),
  },
];

/* Bài 2: cửa hàng máy pha cà phê. Lượt tìm, độ khó, tỷ lệ mua đều là số minh họa. */
export type Intent = 'info' | 'compare' | 'buy' | 'local';
export const KEYWORDS: (Keyword & { name: Tri; intent: Intent })[] = [
  { id: 'what', name: T('cà phê là gì', 'what is coffee', '咖啡是什么'), intent: 'info', volume: 40000, difficulty: 62, aio: 0.85, cr: 0.0002, hours: 20 },
  { id: 'egg', name: T('cách pha cà phê trứng', 'how to make egg coffee', '鸡蛋咖啡做法'), intent: 'info', volume: 18000, difficulty: 38, aio: 0.7, cr: 0.0006, hours: 14 },
  { id: 'phin', name: T('cách pha cà phê phin ngon', 'how to brew phin coffee', '滴滤咖啡怎么冲'), intent: 'info', volume: 9000, difficulty: 32, aio: 0.65, cr: 0.002, hours: 12 },
  { id: 'machine', name: T('máy pha cà phê', 'coffee machine', '咖啡机'), intent: 'buy', volume: 22000, difficulty: 74, aio: 0.15, cr: 0.012, hours: 50 },
  { id: 'home', name: T('máy pha cà phê gia đình dưới 5 triệu', 'home coffee machine under 5m VND', '500万盾以下家用咖啡机'), intent: 'buy', volume: 2400, difficulty: 34, aio: 0.2, cr: 0.022, hours: 16 },
  { id: 'cafe', name: T('máy pha cà phê cho quán nhỏ', 'coffee machine for a small cafe', '小型咖啡馆用咖啡机'), intent: 'buy', volume: 1300, difficulty: 30, aio: 0.25, cr: 0.03, hours: 18 },
  { id: 'versus', name: T('so sánh máy bán tự động và tự động', 'semi-automatic vs automatic machines', '半自动与全自动咖啡机对比'), intent: 'compare', volume: 1900, difficulty: 28, aio: 0.6, cr: 0.014, hours: 14 },
  { id: 'fix', name: T('máy pha cà phê không ra nước', 'coffee machine not dispensing water', '咖啡机不出水'), intent: 'info', volume: 2100, difficulty: 18, aio: 0.75, cr: 0.003, hours: 8 },
  { id: 'hcm', name: T('mua máy pha cà phê tphcm', 'buy coffee machine in HCMC', '胡志明市购买咖啡机'), intent: 'local', volume: 900, difficulty: 26, aio: 0.05, cr: 0.04, hours: 10 },
  { id: 'rent', name: T('thuê máy pha cà phê', 'rent a coffee machine', '租赁咖啡机'), intent: 'buy', volume: 700, difficulty: 22, aio: 0.1, cr: 0.028, hours: 10 },
];

/* Bài 3: website 10 trang. x, y là tọa độ vẽ trong khung 100 × 70. */
export const SITE_PAGES: (SitePage & { name: Tri; x: number; y: number })[] = [
  { id: 'home', name: T('Trang chủ', 'Home', '首页'), external: 60, x: 50, y: 9 },
  { id: 'shop', name: T('Danh mục máy', 'Machine category', '咖啡机分类'), external: 6, x: 22, y: 24 },
  { id: 'blog', name: T('Blog', 'Blog', '博客'), external: 6, x: 78, y: 24 },
  { id: 'money', name: T('Máy cho quán nhỏ', 'Machines for small cafes', '小型咖啡馆机型'), external: 1, x: 12, y: 46 },
  { id: 'homeuse', name: T('Máy gia đình', 'Home machines', '家用机型'), external: 1, x: 34, y: 46 },
  { id: 'viral', name: T('Bài: cà phê trứng', 'Post: egg coffee', '文章：鸡蛋咖啡'), external: 22, x: 88, y: 46 },
  { id: 'compare', name: T('Bài: so sánh máy', 'Post: machine comparison', '文章：机型对比'), external: 2, x: 66, y: 46 },
  { id: 'fix', name: T('Bài: sửa lỗi máy', 'Post: troubleshooting', '文章：故障排查'), external: 1, x: 50, y: 61 },
  { id: 'about', name: T('Giới thiệu', 'About', '关于我们'), external: 1, x: 50, y: 32 },
  { id: 'policy', name: T('Chính sách', 'Policies', '政策'), external: 0, x: 78, y: 63 },
];
export const MONEY_PAGE = 'money';
export const LINK_PRESETS: { id: 'broken' | 'cluster' | 'all'; name: Tri; links: LinkPair[] }[] = [
  {
    id: 'broken',
    name: T('Hiện trạng', 'As found', '现状'),
    links: [['home', 'shop'], ['home', 'blog'], ['home', 'about'], ['home', 'policy'], ['about', 'home'], ['policy', 'home'], ['shop', 'home'], ['shop', 'homeuse'], ['homeuse', 'shop'], ['homeuse', 'fix'], ['fix', 'money'], ['blog', 'home'], ['blog', 'viral'], ['blog', 'compare'], ['viral', 'blog'], ['viral', 'policy'], ['compare', 'blog']],
  },
  {
    id: 'cluster',
    name: T('Cụm chủ đề', 'Topic cluster', '主题集群'),
    links: [['home', 'shop'], ['home', 'blog'], ['home', 'about'], ['home', 'policy'], ['about', 'home'], ['policy', 'home'], ['shop', 'home'], ['shop', 'homeuse'], ['shop', 'money'], ['homeuse', 'shop'], ['money', 'shop'], ['money', 'compare'], ['fix', 'money'], ['fix', 'homeuse'], ['blog', 'home'], ['blog', 'viral'], ['blog', 'compare'], ['blog', 'fix'], ['viral', 'blog'], ['viral', 'money'], ['compare', 'money'], ['compare', 'homeuse']],
  },
  {
    id: 'all',
    name: T('Trang nào cũng link tới mọi trang', 'Every page links to every page', '每页链接到所有页'),
    links: ['home', 'shop', 'blog', 'money', 'homeuse', 'viral', 'compare', 'fix', 'about', 'policy'].flatMap((a, _i, all) => all.filter((b) => b !== a).map((b): LinkPair => [a, b])),
  },
];

/* Bài 5: bốn website mất click, mỗi nơi một nguyên nhân. */
export type Cause = 'aio' | 'position' | 'season' | 'index';
export const GSC_CASES: { id: string; name: Tri; clue: Tri; before: GscPeriod; after: GscPeriod; cause: Cause; why: Tri }[] = [
  {
    id: 'a',
    name: T('Blog công thức nấu ăn', 'Recipe blog', '食谱博客'),
    clue: T('Số trang được lập chỉ mục không đổi. Hầu hết từ khóa bắt đầu bằng "cách làm".', 'The number of indexed pages is unchanged. Most queries start with "how to".', '已编入索引的页面数不变。多数查询以“怎么做”开头。'),
    before: { impressions: 820000, clicks: 27800, position: 3.1 },
    after: { impressions: 861000, clicks: 16900, position: 3.0 },
    cause: 'aio',
    why: T('Hiển thị tăng, vị trí giữ nguyên, chỉ CTR sụt. Với truy vấn "cách làm", AI Overview là nghi phạm số một. Bước kiểm tra tiếp: mở kết quả thật của 20 từ khóa mất click nhiều nhất.', 'Impressions rose and position held; only CTR fell. For "how to" queries, AI Overviews are the prime suspect. Next check: open the live results for the 20 queries that lost the most clicks.', '展示增加、排名不变，只有点击率下降。对“怎么做”类查询，AI 概览是首要嫌疑。下一步：打开流失点击最多的 20 个查询的真实结果页。'),
  },
  {
    id: 'b',
    name: T('Cửa hàng điều hòa', 'Air-conditioner shop', '空调商店'),
    clue: T('So tháng 11 với tháng 6. Số trang được lập chỉ mục không đổi.', 'November compared with June. Indexed pages are unchanged.', '11 月对比 6 月。已编入索引的页面数不变。'),
    before: { impressions: 640000, clicks: 19500, position: 3.6 },
    after: { impressions: 291000, clicks: 8950, position: 3.6 },
    cause: 'season',
    why: T('Vị trí và CTR giữ nguyên, chỉ số lượt tìm giảm. Hãy so cùng kỳ năm trước và xem Google Trends trước khi sửa website.', 'Position and CTR held; only search demand fell. Compare with the same month last year and check Google Trends before touching the site.', '排名与点击率不变，只是搜索需求减少。改动网站前，先与去年同期比较并查看 Google Trends。'),
  },
  {
    id: 'c',
    name: T('Trang đánh giá thẻ tín dụng', 'Credit card review site', '信用卡测评网站'),
    clue: T('Giảm trong hai tuần sau một đợt core update. Số trang được lập chỉ mục không đổi.', 'The fall came within two weeks of a core update. Indexed pages are unchanged.', '在一次核心更新后两周内下降。已编入索引的页面数不变。'),
    before: { impressions: 410000, clicks: 16800, position: 3.2 },
    after: { impressions: 372000, clicks: 6900, position: 6.6 },
    cause: 'position',
    why: T('Phần lớn click mất do tụt từ khoảng vị trí 3 xuống gần 7. Đây là chuyện chất lượng và mức liên quan so với đối thủ, không phải AI Overview.', 'Most lost clicks come from slipping from about position 3 to nearly 7. That is about quality and relevance against competitors, not AI Overviews.', '流失的点击主要来自排名从约第 3 位跌到近第 7 位。这与相对竞争对手的质量和相关性有关，而非 AI 概览。'),
  },
  {
    id: 'd',
    name: T('Sàn việc làm vừa đổi giao diện', 'Job board after a redesign', '刚改版的招聘网站'),
    clue: T('Số trang được lập chỉ mục giảm từ 48.000 còn 11.000 sau ngày ra giao diện mới.', 'Indexed pages fell from 48,000 to 11,000 after the new design went live.', '新版上线后，已编入索引的页面从 48,000 降至 11,000。'),
    before: { impressions: 980000, clicks: 31200, position: 4.1 },
    after: { impressions: 266000, clicks: 9100, position: 3.9 },
    cause: 'index',
    why: T('Con số trông giống mùa vụ: hiển thị giảm, vị trí ổn. Manh mối nằm ở báo cáo Lập chỉ mục. Hãy kiểm tra noindex sót lại từ bản thử, chuyển hướng 301 và canonical.', 'The numbers look seasonal: impressions down, position fine. The clue is in the Page indexing report. Check for a leftover noindex from staging, 301 redirects and canonicals.', '数据看似季节性：展示下降、排名正常。线索在“网页索引”报告中。请检查测试环境遗留的 noindex、301 重定向与规范标签。'),
  },
];

/* Bài 6: câu hỏi, câu hỏi con, nguồn sẵn có và các đoạn người học có thể thêm. */
export const GEO_QUESTION: Tri = T('Quán cà phê nhỏ nên chọn máy pha thế nào?', 'How should a small cafe choose an espresso machine?', '小型咖啡馆应如何选购咖啡机？');
export const GEO_SUBS: Tri[] = [
  T('giá máy pha cà phê cho quán nhỏ', 'price of an espresso machine for a small cafe', '小型咖啡馆咖啡机价格'),
  T('quán bán 100 ly mỗi ngày cần máy mấy group', 'how many groups for 100 cups a day', '每天一百杯需要几个冲煮头'),
  T('điện một pha có chạy được máy hai group không', 'can single phase power run a two group machine', '单相电能否带动双头机'),
  T('chi phí bảo trì máy mỗi năm', 'yearly maintenance cost of the machine', '每年保养费用'),
  T('nên mua máy cũ hay máy mới', 'buy a used or a new machine', '买二手机还是新机'),
];
export const GEO_RIVALS: { id: string; name: Tri; authority: number; passages: { text: Tri; answers: number[] }[] }[] = [
  {
    id: 'brand',
    name: T('Hãng máy pha', 'Machine maker', '咖啡机厂商'),
    authority: 0.7,
    passages: [
      { answers: [], text: T('Máy pha cà phê hai group của chúng tôi có nồi hơi bằng thép, phù hợp mọi quán.', 'Our two group espresso machine has a steel boiler and suits every cafe.', '我们的双头咖啡机采用钢制锅炉，适合各类咖啡馆。') },
      { answers: [], text: T('Giá máy tùy cấu hình, vui lòng liên hệ để nhận báo giá.', 'The price depends on the configuration, please contact us for a quote.', '价格视配置而定，请联系我们获取报价。') },
    ],
  },
  {
    id: 'news',
    name: T('Báo kinh doanh', 'Business news site', '商业新闻网站'),
    authority: 0.85,
    passages: [
      { answers: [], text: T('Mở quán nhỏ cần vốn khoảng 200 triệu đồng, trong đó máy móc chiếm phần lớn.', 'Opening a small cafe takes about 200 million VND, and equipment is the largest part.', '开一家小型咖啡馆约需 2 亿越南盾，设备占大部分。') },
      { answers: [4], text: T('Nhiều chủ quán mua máy cũ để tiết kiệm vốn ban đầu.', 'Many owners buy a used machine to save on start-up capital.', '许多店主购买二手机以节省启动资金。') },
    ],
  },
  {
    id: 'forum',
    name: T('Diễn đàn barista', 'Barista forum', '咖啡师论坛'),
    authority: 0.5,
    passages: [
      { answers: [1], text: T('Quán mình bán 100 ly mỗi ngày dùng máy một group là hơi đuối giờ sáng.', 'My cafe sells 100 cups a day and one group struggles in the morning rush.', '我店每天卖一百杯，一个冲煮头在早高峰有点吃力。') },
      { answers: [3], text: T('Bảo trì thì cứ vệ sinh hằng ngày là được.', 'For maintenance just clean it every day.', '保养的话每天清洁就行。') },
    ],
  },
];
export interface GeoBlock {
  id: string;
  name: Tri;
  text: Tri | null;
  /** Đoạn có thông tin riêng của người viết. */
  own: boolean;
  answers: number[];
  why: Tri;
}
/** text = null: việc kỹ thuật không sinh đoạn văn nào để truy hồi. */
export const GEO_BLOCKS: GeoBlock[] = [
  { id: 'intro', own: false, answers: [], name: T('Mở bài chung chung', 'A generic introduction', '泛泛的开头'), text: T('Trong thời đại ngày nay, cà phê đã trở thành thức uống không thể thiếu và ai cũng muốn thành công.', 'In today’s world coffee has become essential and everyone dreams of success.', '在当今时代，咖啡已不可或缺，人人都渴望成功。'), why: T('Không trả lời câu hỏi con nào.', 'Answers none of the sub-questions.', '没有回答任何子问题。') },
  { id: 'price', own: true, answers: [0], name: T('Bảng giá từ 12 đơn hàng thật', 'Prices from 12 real orders', '来自 12 笔真实订单的价格'), text: T('Giá máy pha cà phê cho quán nhỏ trong 12 đơn chúng tôi giao năm 2026: máy một group 35 đến 60 triệu, máy hai group 75 đến 140 triệu.', 'Price of an espresso machine for a small cafe across the 12 orders we delivered in 2026: 35 to 60 million VND for one group, 75 to 140 million for two.', '我们 2026 年交付的 12 笔订单中，小型咖啡馆咖啡机价格：单头 3500 万至 6000 万越南盾，双头 7500 万至 1.4 亿。'), why: T('Số liệu riêng, trả lời thẳng câu hỏi giá.', 'Original figures that answer the price question directly.', '独家数据，直接回答价格问题。') },
  { id: 'group', own: true, answers: [1], name: T('Cách tính số group theo số ly', 'How to size groups by cups', '按杯数计算冲煮头'), text: T('Quán bán 100 ly mỗi ngày cần máy mấy group tùy giờ cao điểm: nếu 40 ly dồn vào một giờ, chọn hai group; nếu rải đều, một group là đủ.', 'How many groups for 100 cups a day depends on the peak: if 40 cups land in one hour choose two groups, if they are spread out one group is enough.', '每天一百杯需要几个冲煮头取决于高峰：若一小时内集中 40 杯，选两个冲煮头；若分布均匀，一个冲煮头足够。'), why: T('Đưa ra quy tắc để người đọc tự quyết.', 'Gives the reader a rule to decide with.', '给出可供读者判断的规则。') },
  { id: 'power', own: true, answers: [2], name: T('Kiểm tra điện một pha', 'Checking single-phase power', '单相电检查'), text: T('Điện một pha chạy được máy hai group nếu máy dưới 4,5 kW và có đường dây riêng; chúng tôi đo công suất tại quán trước khi lắp.', 'Single phase power can run a two group machine if it draws under 4.5 kW on its own circuit; we measure the load on site before installing.', '单相电可以带动双头机，前提是功率低于 4.5 千瓦并使用独立线路；我们安装前会在店内测量负载。'), why: T('Câu hỏi con chưa ai trả lời.', 'A sub-question nobody else answers.', '尚无人回答的子问题。') },
  { id: 'care', own: true, answers: [3], name: T('Nhật ký chi phí bảo trì 3 năm', 'Three-year maintenance log', '三年保养费用记录'), text: T('Chi phí bảo trì máy mỗi năm theo nhật ký 3 năm của xưởng: khoảng 3 triệu cho gioăng và lọc nước, 6 triệu nếu phải tẩy cặn nồi hơi.', 'Yearly maintenance cost of the machine from our three-year workshop log: about 3 million VND for gaskets and filters, 6 million if the boiler needs descaling.', '根据车间三年记录，每年保养费用：密封圈与滤芯约 300 万越南盾，若需锅炉除垢则为 600 万。'), why: T('Kinh nghiệm thật, có con số.', 'First-hand experience with numbers.', '有数字支撑的一手经验。') },
  { id: 'used', own: true, answers: [4], name: T('Bảng kiểm khi mua máy cũ', 'Used-machine checklist', '二手机检查清单'), text: T('Nên mua máy cũ hay máy mới: máy cũ dưới 5 năm, nồi hơi không rò và còn phụ tùng thì đáng mua; nếu không, máy mới rẻ hơn sau 2 năm.', 'Buy a used or a new machine: a used one is worth it if it is under 5 years old, the boiler does not leak and parts exist; otherwise a new machine is cheaper after 2 years.', '买二手机还是新机：使用不足 5 年、锅炉不漏且有配件的二手机值得买；否则两年后新机更划算。'), why: T('Có tiêu chí rõ thay vì "tùy nhu cầu".', 'Clear criteria instead of "it depends".', '给出明确标准，而非“看需求”。') },
  { id: 'stuff', own: false, answers: [], name: T('Nhồi từ khóa cuối bài', 'Keyword stuffing at the end', '文末堆砌关键词'), text: T('Máy pha cà phê, máy pha cà phê quán nhỏ, mua máy pha cà phê, máy pha cà phê tốt, máy pha cà phê rẻ.', 'Espresso machine, small cafe espresso machine, buy espresso machine, best espresso machine, cheap espresso machine.', '咖啡机，小型咖啡馆咖啡机，买咖啡机，好咖啡机，便宜咖啡机。'), why: T('Có từ khóa nhưng không có câu trả lời.', 'Has the keywords but no answer.', '有关键词，却没有答案。') },
  { id: 'llms', own: false, answers: [], name: T('Tệp llms.txt', 'An llms.txt file', 'llms.txt 文件'), text: null, why: T('Google cho biết Tìm kiếm không dùng tệp này.', 'Google says Search ignores this file.', '谷歌表示搜索不使用此文件。') },
  { id: 'schema', own: false, answers: [], name: T('Schema "dành riêng cho AI"', 'Special "AI schema"', '“AI 专用”结构化数据'), text: null, why: T('Google nói không có schema riêng cho AI. Schema chuẩn vẫn có ích cho kết quả nhiều định dạng.', 'Google says no special AI markup exists. Standard schema still helps with rich results.', '谷歌称不存在 AI 专用标记。标准结构化数据仍有助于富媒体结果。') },
];

/** Dựng danh sách đoạn cho máy trả lời theo ngôn ngữ. */
export function geoPassages(lang: Lang, blocks: string[], eligible: boolean): Passage[] {
  const rivals = GEO_RIVALS.flatMap((r) => r.passages.map((p, i) => ({ id: `${r.id}${i}`, source: r.id, text: p.text[lang], answers: p.answers })));
  const mine = eligible ? GEO_BLOCKS.filter((b) => b.text && blocks.includes(b.id)).map((b) => ({ id: b.id, source: 'you', text: (b.text as Tri)[lang], answers: b.answers })) : [];
  return [...rivals, ...mine];
}
export const geoAuthority = (you: number): Record<string, number> => ({ you, ...Object.fromEntries(GEO_RIVALS.map((r) => [r.id, r.authority])) });
