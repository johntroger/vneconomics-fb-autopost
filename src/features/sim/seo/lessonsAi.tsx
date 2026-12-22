/** Bài 4–6: robots.txt và bot AI · AI Overviews và chẩn đoán mất click · được AI trích dẫn. */
import React, { useEffect, useMemo, useState } from 'react';
import { Bot, CheckCircle2, FileCode2, MousePointerClick, Quote, Stethoscope } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { SE_QUIZZES } from './seContent.ts';
import { CITED_FROM, CONDUCTOR, GEO_BLOCKS, GEO_METHODS, GEO_QUESTION, GEO_RIVALS, GEO_SUBS, geoAuthority, geoPassages, GSC_CASES, PEW, T, type Cause, type Tri } from './seData.ts';
import { aioClicks, aioDrop, ctrAt, decomposeClicks, generateAnswer, positionAdjustedShare, surfaceAccess, type Access, type RobotsMeta, type SurfaceId } from './seModels.ts';
import { btnGhost, CompareTable, Explain, fmtNum, GREEN, GREY, HBars, INDIGO, inputCls, int, lang, type LessonProps, LineChart, ORANGE, p100, Panel, Pill, RED, SectionCard, Seg, signed, Slider, Stat, Toggle, TriQuiz, TryIt, Verdict, type Tone } from './seUi.tsx';

/* ─────────────── Bài 4 ─────────────── */

const SURFACES: { id: SurfaceId; name: string; what: Tri }[] = [
  { id: 'google', name: 'Google', what: T('Kết quả tìm kiếm thường', 'Regular search results', '常规搜索结果') },
  { id: 'aio', name: 'AI Overviews, AI Mode', what: T('Câu trả lời AI của Google Tìm kiếm', 'AI answers in Google Search', 'Google 搜索中的 AI 回答') },
  { id: 'gemini', name: 'Google-Extended', what: T('Huấn luyện và một số sản phẩm AI khác của Google', 'Training and certain other Google AI products', '训练及 Google 其他部分 AI 产品') },
  { id: 'gptSearch', name: 'OAI-SearchBot', what: T('ChatGPT tìm kiếm, có trích dẫn', 'ChatGPT search, with citations', 'ChatGPT 搜索（带引用）') },
  { id: 'gptTrain', name: 'GPTBot', what: T('Huấn luyện mô hình OpenAI', 'Training OpenAI models', '训练 OpenAI 模型') },
  { id: 'gptUser', name: 'ChatGPT-User', what: T('Mở trang khi người dùng yêu cầu', 'Opens a page at a user’s request', '应用户要求打开页面') },
  { id: 'claudeSearch', name: 'Claude-SearchBot', what: T('Claude tìm kiếm', 'Claude search', 'Claude 搜索') },
  { id: 'claudeTrain', name: 'ClaudeBot', what: T('Huấn luyện mô hình Claude', 'Training Claude models', '训练 Claude 模型') },
  { id: 'claudeUser', name: 'Claude-User', what: T('Mở trang khi người dùng yêu cầu', 'Opens a page at a user’s request', '应用户要求打开页面') },
  { id: 'pplxSearch', name: 'PerplexityBot', what: T('Perplexity tìm kiếm', 'Perplexity search', 'Perplexity 搜索') },
  { id: 'pplxUser', name: 'Perplexity-User', what: T('Mở trang khi người dùng yêu cầu', 'Opens a page at a user’s request', '应用户要求打开页面') },
];
const ACCESS: Record<Access, { tone: Tone; name: Tri }> = {
  yes: { tone: 'good', name: T('Có', 'Yes', '可以') },
  limited: { tone: 'warn', name: T('Hạn chế', 'Limited', '受限') },
  no: { tone: 'bad', name: T('Không', 'No', '不可以') },
  unknown: { tone: 'info', name: T('Có thể vẫn đọc', 'May still read', '可能仍会读取') },
};

interface Mission {
  id: string;
  name: Tri;
  brief: Tri;
  path: string;
  start: string;
  want: Partial<Record<SurfaceId, Access>>;
  hint: Tri;
}
const MISSIONS: Mission[] = [
  {
    id: 'news',
    name: T('Tòa soạn', 'Newsroom', '新闻编辑部'),
    brief: T('Bài báo phải hiện trên Google, AI Overviews và được ChatGPT, Claude, Perplexity trích dẫn. Nhưng không cho OpenAI, Anthropic và Google-Extended dùng để huấn luyện.', 'Articles must appear in Google and AI Overviews and be citable by ChatGPT, Claude and Perplexity. OpenAI, Anthropic and Google-Extended may not use them for training.', '文章须出现在 Google 与 AI 概览中，并可被 ChatGPT、Claude、Perplexity 引用；但不允许 OpenAI、Anthropic 与 Google-Extended 用于训练。'),
    path: '/tin/gia-vang-hom-nay/',
    start: 'User-agent: *\nDisallow: /admin/\n',
    want: { google: 'yes', aio: 'yes', gptSearch: 'yes', claudeSearch: 'yes', pplxSearch: 'yes', gptTrain: 'no', claudeTrain: 'no', gemini: 'no' },
    hint: T('Thêm một nhóm cho GPTBot, ClaudeBot, Google-Extended với "Disallow: /". Nhiều dòng User-agent có thể đứng liền nhau trên cùng một nhóm quy tắc.', 'Add a group for GPTBot, ClaudeBot and Google-Extended with "Disallow: /". Several User-agent lines can share one set of rules.', '为 GPTBot、ClaudeBot、Google-Extended 添加一组“Disallow: /”。多行 User-agent 可共用同一组规则。'),
  },
  {
    id: 'remove',
    name: T('Gỡ trang rác', 'Remove junk pages', '移除垃圾页面'),
    brief: T('Trang kết quả tìm kiếm nội bộ đang lọt vào Google dù đã chặn trong robots.txt. Hãy làm nó biến mất hẳn khỏi Google.', 'Internal search pages show up in Google even though robots.txt blocks them. Make them disappear from Google completely.', '站内搜索结果页虽在 robots.txt 中被屏蔽，却仍出现在 Google。请让它们彻底从 Google 消失。'),
    path: '/tim-kiem/?q=may-pha',
    start: 'User-agent: *\nDisallow: /tim-kiem/\nDisallow: /admin/\n',
    want: { google: 'no' },
    hint: T('Google phải đọc được trang mới thấy noindex. Bỏ dòng chặn /tim-kiem/, rồi chọn noindex.', 'Google has to read the page to see noindex. Remove the /tim-kiem/ rule, then choose noindex.', 'Google 必须能读取页面才能看到 noindex。删除 /tim-kiem/ 规则，再选择 noindex。'),
  },
  {
    id: 'optout',
    name: T('Báo cáo độc quyền', 'Exclusive report', '独家报告'),
    brief: T('Giữ nguyên kết quả Google có đoạn trích đầy đủ, nhưng không cho AI Overviews và AI Mode dùng nội dung.', 'Keep the regular Google result with its full snippet, but stop AI Overviews and AI Mode from using the content.', '保留带完整摘要的常规 Google 结果，但不允许 AI 概览与 AI 模式使用内容。'),
    path: '/bao-cao/thi-truong-ca-phe/',
    start: 'User-agent: *\nDisallow: /admin/\n',
    want: { google: 'yes', aio: 'no' },
    hint: T('nosnippet cũng chặn được AI Overviews nhưng làm mất luôn đoạn trích thường. Nút trong Search Console tách riêng hai việc này. Google-Extended không có tác dụng ở đây.', 'nosnippet also blocks AI Overviews but removes the regular snippet too. The Search Console control separates the two. Google-Extended does nothing here.', 'nosnippet 也能阻止 AI 概览，但会同时失去常规摘要。Search Console 开关可将二者分开。Google-Extended 在此无效。'),
  },
  {
    id: 'override',
    name: T('Bẫy nhóm riêng', 'The own-group trap', '独立分组陷阱'),
    brief: T('Khu vực /tai-khoan/ đã chặn cho mọi bot, vậy mà OAI-SearchBot vẫn vào được. Sửa để cả OAI-SearchBot, GPTBot và Claude-SearchBot đều không đọc được khu vực này.', '/tai-khoan/ is blocked for all bots, yet OAI-SearchBot still gets in. Fix it so OAI-SearchBot, GPTBot and Claude-SearchBot are all kept out.', '/tai-khoan/ 已对所有爬虫屏蔽，但 OAI-SearchBot 仍能进入。请修改，使 OAI-SearchBot、GPTBot 与 Claude-SearchBot 都无法读取。'),
    path: '/tai-khoan/don-hang/',
    start: 'User-agent: *\nDisallow: /tai-khoan/\n\nUser-agent: OAI-SearchBot\nAllow: /\n',
    want: { gptSearch: 'no', gptTrain: 'no', claudeSearch: 'no' },
    hint: T('Bot có nhóm riêng chỉ đọc nhóm của nó và bỏ qua nhóm *. Lặp lại dòng Disallow trong nhóm OAI-SearchBot. Khu vực riêng tư thật thì phải có đăng nhập, robots.txt không phải ổ khóa.', 'A bot with its own group reads only that group and ignores *. Repeat the Disallow line inside the OAI-SearchBot group. Truly private areas need a login; robots.txt is not a lock.', '拥有独立分组的爬虫只读取自己的分组并忽略 *。请在 OAI-SearchBot 分组中重复 Disallow。真正的私密区域需要登录，robots.txt 不是锁。'),
  },
];
const META_TAG: Record<RobotsMeta, string> = { none: '', noindex: '<meta name="robots" content="noindex">', nosnippet: '<meta name="robots" content="nosnippet">', max50: '<meta name="robots" content="max-snippet:50">' };

export const AccessLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [mid, setMid] = useState(MISSIONS[0].id);
  const m = MISSIONS.find((x) => x.id === mid) ?? MISSIONS[0];
  const [robots, setRobots] = useState(m.start);
  const [path, setPath] = useState(m.path);
  const [meta, setMeta] = useState<RobotsMeta>('none');
  const [genAi, setGenAi] = useState(true);
  const [hint, setHint] = useState(false);
  const [solved, setSolved] = useState<string[]>([]);
  const access = useMemo(() => surfaceAccess({ robots, path, meta, searchGenAi: genAi }), [robots, path, meta, genAi]);
  const checks = (Object.keys(m.want) as SurfaceId[]).map((id) => ({ id, ok: access[id] === m.want[id] }));
  const pass = path === m.path && checks.every((c) => c.ok);
  const load = (id: string) => {
    const n = MISSIONS.find((x) => x.id === id) ?? MISSIONS[0];
    setMid(id);
    setRobots(n.start);
    setPath(n.path);
    setMeta('none');
    setGenAi(true);
    setHint(false);
  };
  useEffect(() => {
    if (pass) setSolved((s) => (s.includes(mid) ? s : [...s, mid]));
  }, [pass, mid]);
  useEffect(() => {
    onSummary(`robots.txt exercise, mission "${m.brief.en}" Path ${path}. robots.txt: ${JSON.stringify(robots.slice(0, 700))}. Meta robots: ${meta}. Search Console generative AI control: ${genAi ? 'on' : 'off'}. Results: ${SURFACES.map((s) => `${s.name}=${access[s.id]}`).join(', ')}. Mission ${pass ? 'met' : `not met, failing: ${checks.filter((c) => !c.ok).map((c) => c.id).join(', ')}`}.`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [robots, path, meta, genAi, mid, pass, onSummary]);
  const blockedNoindex = access.google === 'limited' && meta === 'noindex';
  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Ba công cụ, ba việc khác nhau', en: 'Three tools, three different jobs', zh: '三种工具，三种用途' })}>
        <p>
          {tx({
            vi: 'robots.txt quyết định bot có được tải trang không. Thẻ meta robots quyết định Google làm gì sau khi đã đọc trang. Nút AI tạo sinh trong Search Console quyết định trang có vào AI Overviews và AI Mode không. Các hãng AI còn tách bot huấn luyện và bot tìm kiếm, nên bạn có thể cho một bên và chặn bên kia.',
            en: 'robots.txt decides whether a bot may download the page. The robots meta tag decides what Google does after reading it. The generative AI control in Search Console decides whether the page can feed AI Overviews and AI Mode. AI companies also separate training bots from search bots, so you can allow one and block the other.',
            zh: 'robots.txt 决定爬虫能否下载页面；robots meta 标签决定 Google 读取后如何处理；Search Console 的生成式 AI 开关决定页面能否进入 AI 概览与 AI 模式。AI 公司还将训练爬虫与搜索爬虫分开，因此可以允许其一、屏蔽其二。',
          })}
        </p>
      </Explain>
      <SectionCard title={tx({ vi: '4 yêu cầu từ khách hàng', en: '4 client briefs', zh: '4 项客户要求' })} icon={<FileCode2 className="w-5 h-5 text-[#4338CA]" />} right={<Pill tone={solved.length === MISSIONS.length ? 'good' : 'info'}>{solved.length}/{MISSIONS.length} {tx({ vi: 'đã đạt', en: 'met', zh: '已完成' })}</Pill>}>
        <Seg options={MISSIONS.map((x) => ({ id: x.id, label: <span className="inline-flex items-center gap-1">{solved.includes(x.id) && <CheckCircle2 className="w-3.5 h-3.5" />}{tx(x.name)}</span> }))} value={mid} onChange={load} />
        <p className="text-sm font-semibold">{tx(m.brief)}</p>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2.5">
            <label className="block space-y-1 text-xs font-semibold">
              robots.txt
              <textarea className={`${inputCls} min-h-[13rem] font-mono text-xs`} spellCheck={false} value={robots} maxLength={3000} onChange={(e) => setRobots(e.target.value)} />
            </label>
            <label className="block space-y-1 text-xs font-semibold">
              {tx({ vi: 'Đường dẫn cần kiểm tra', en: 'Path to test', zh: '待检测路径' })}
              <input className={`${inputCls} font-mono text-xs`} value={path} maxLength={200} onChange={(e) => setPath(e.target.value)} />
            </label>
            <div className="space-y-1">
              <p className="text-xs font-semibold">{tx({ vi: 'Thẻ meta robots trên trang', en: 'Robots meta tag on the page', zh: '页面上的 robots meta 标签' })}</p>
              <Seg size="xs" options={[{ id: 'none' as RobotsMeta, label: tx({ vi: 'Không có', en: 'None', zh: '无' }) }, { id: 'noindex' as RobotsMeta, label: 'noindex' }, { id: 'nosnippet' as RobotsMeta, label: 'nosnippet' }, { id: 'max50' as RobotsMeta, label: 'max-snippet:50' }]} value={meta} onChange={setMeta} />
              {meta !== 'none' && <code className="block text-[11px] text-ink-600 dark:text-ink-400 break-all">{META_TAG[meta]}</code>}
            </div>
            <Toggle checked={genAi} onChange={setGenAi} label={tx({ vi: 'Cho phép tính năng AI tạo sinh của Google Tìm kiếm', en: 'Allow Google Search generative AI features', zh: '允许 Google 搜索的生成式 AI 功能' })} hint={tx({ vi: 'Nút trong Search Console, không ảnh hưởng thứ hạng thường.', en: 'A Search Console control; it does not affect regular ranking.', zh: 'Search Console 中的开关，不影响常规排名。' })} />
          </div>
          <div className="space-y-2.5">
            {pass ? (
              <Verdict tone="good">{tx({ vi: 'Đạt yêu cầu.', en: 'Brief met.', zh: '已满足要求。' })}</Verdict>
            ) : path !== m.path ? (
              <Verdict tone="warn">{tx({ vi: `Bạn đang thử đường dẫn khác. Yêu cầu chấm trên ${m.path}`, en: `You are testing another path. The brief is graded on ${m.path}`, zh: `你正在测试其他路径。本要求按 ${m.path} 评分` })}</Verdict>
            ) : (
              <Verdict tone="warn">{tx({ vi: `Còn ${checks.filter((c) => !c.ok).length} mục chưa đúng, đánh dấu ◄ bên dưới.`, en: `${checks.filter((c) => !c.ok).length} item(s) still wrong, marked ◄ below.`, zh: `还有 ${checks.filter((c) => !c.ok).length} 项不正确，下方以 ◄ 标出。` })}</Verdict>
            )}
            {blockedNoindex && <Verdict tone="bad">{tx({ vi: 'Googlebot bị chặn nên không đọc được noindex. URL vẫn có thể hiện trên Google, không kèm mô tả.', en: 'Googlebot is blocked, so it cannot read the noindex. The URL can still show in Google without a description.', zh: 'Googlebot 被屏蔽，读不到 noindex。该网址仍可能在 Google 中出现，只是没有描述。' })}</Verdict>}
            <ul className="divide-y divide-paper-200 dark:divide-ink-800">
              {SURFACES.map((s) => {
                const c = checks.find((x) => x.id === s.id);
                return (
                  <li key={s.id} className="py-1.5 flex items-center gap-2 text-sm">
                    <span className="min-w-0 flex-1">
                      <span className={`block text-xs ${c ? 'font-bold' : 'font-semibold'}`}>
                        {s.name} {c && !c.ok && <span className="text-red-600">◄</span>}
                      </span>
                      <span className="block text-[11px] text-ink-500">{tx(s.what)}</span>
                    </span>
                    <Pill tone={ACCESS[access[s.id]].tone}>{tx(ACCESS[access[s.id]].name)}</Pill>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
        <button type="button" className={btnGhost} onClick={() => setHint((h) => !h)} aria-expanded={hint}>
          {hint ? tx({ vi: 'Ẩn gợi ý', en: 'Hide hint', zh: '隐藏提示' }) : tx({ vi: 'Xem gợi ý', en: 'Show hint', zh: '查看提示' })}
        </button>
        {hint && <p className="text-sm rounded-lg bg-paper-100 dark:bg-ink-900 px-3 py-2.5">{tx(m.hint)}</p>}
        <p className="text-[11px] text-ink-600 dark:text-ink-400">
          {tx({
            vi: 'Bộ đọc robots.txt theo chuẩn RFC 9309: quy tắc dài nhất thắng, bằng nhau thì Allow thắng. OpenAI nói robots.txt có thể không áp dụng cho ChatGPT-User; Perplexity nói Perplexity-User thường bỏ qua robots.txt. Trang bị OAI-SearchBot bỏ qua vẫn có thể hiện dạng liên kết điều hướng.',
            en: 'The parser follows RFC 9309: the longest rule wins, and Allow wins ties. OpenAI says robots.txt may not apply to ChatGPT-User; Perplexity says Perplexity-User generally ignores it. Sites that opt out of OAI-SearchBot can still appear as navigational links.',
            zh: '解析器遵循 RFC 9309：最长规则优先，长度相同时 Allow 优先。OpenAI 表示 robots.txt 可能不适用于 ChatGPT-User；Perplexity 表示 Perplexity-User 通常忽略它。屏蔽 OAI-SearchBot 的网站仍可能以导航链接形式出现。',
          })}
        </p>
      </SectionCard>
      <TriQuiz items={SE_QUIZZES.access} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 5 ─────────────── */

const CAUSES: { id: Cause; name: Tri }[] = [
  { id: 'aio', name: T('Kết quả có AI Overview', 'AI Overviews on the page', '结果页出现 AI 概览') },
  { id: 'position', name: T('Tụt hạng', 'Rankings fell', '排名下降') },
  { id: 'season', name: T('Hết mùa', 'Off season', '淡季') },
  { id: 'index', name: T('Rớt khỏi chỉ mục', 'Pages dropped from the index', '页面掉出索引') },
];

export const TrafficLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [imp, setImp] = useState(200000);
  const [pos, setPos] = useState(2);
  const [share, setShare] = useState(50);
  const [cited, setCited] = useState(25);
  const r = aioClicks({ impressions: imp, position: pos, share: share / 100, cited: cited / 100 });
  const [cid, setCid] = useState(GSC_CASES[0].id);
  const [answers, setAnswers] = useState<Record<string, Cause>>({});
  const c = GSC_CASES.find((x) => x.id === cid) ?? GSC_CASES[0];
  const d = decomposeClicks(c.before, c.after);
  const picked = answers[cid];
  const right = GSC_CASES.filter((x) => answers[x.id] === x.cause).length;
  const ctr = (x: { clicks: number; impressions: number }) => p100(x.clicks / x.impressions, 2);
  const positions = Array.from({ length: 37 }, (_, i) => 1 + i / 4);
  useEffect(() => {
    onSummary(`AI Overviews traffic model: ${imp} impressions, average position ${pos}, AI Overview on ${share}% of impressions, cited in ${cited}% of those. Clicks without AI Overviews ${Math.round(r.base)}; Ahrefs-based estimate ${Math.round(r.ahrefs)}; Seer-based estimate ${Math.round(r.seer)}. Diagnosis case "${c.name.en}": before ${JSON.stringify(c.before)}, after ${JSON.stringify(c.after)}, decomposition of click change: demand ${Math.round(d.demand)}, position ${Math.round(d.position)}, CTR at the same position ${Math.round(d.ctr)}. Learner answered: ${picked ?? 'nothing yet'}. Correct so far ${right}/${GSC_CASES.length}.`);
  }, [imp, pos, share, cited, r.base, r.ahrefs, r.seer, c, d.demand, d.position, d.ctr, picked, right, onSummary]);
  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Cùng thứ hạng, ít click hơn', en: 'Same ranking, fewer clicks', zh: '排名相同，点击更少' })}>
        <p>
          {tx({
            vi: `Pew theo dõi 900 người Mỹ: khi kết quả có tóm tắt AI, họ bấm liên kết thường trong ${p100(PEW.withAi)} lượt, so với ${p100(PEW.without)} khi không có. Liên kết trong tóm tắt chỉ được bấm ở ${p100(PEW.insideAi)} lượt. Nhưng đừng đổ mọi thứ cho AI: tụt hạng, hết mùa và lỗi lập chỉ mục cũng làm mất click.`,
            en: `Pew tracked 900 Americans: with an AI summary they clicked a regular link on ${p100(PEW.withAi)} of visits, versus ${p100(PEW.without)} without one. Links inside the summary were clicked on ${p100(PEW.insideAi)} of visits. But do not blame AI for everything: lost rankings, seasonality and indexing errors cost clicks too.`,
            zh: `Pew 追踪了 900 名美国人：出现 AI 摘要时，点击常规链接的访问占 ${p100(PEW.withAi)}，没有时为 ${p100(PEW.without)}；摘要内链接仅在 ${p100(PEW.insideAi)} 的访问中被点击。但别把一切都归咎于 AI：排名下降、淡季与索引错误同样会损失点击。`,
          })}
        </p>
      </Explain>
      <SectionCard title={tx({ vi: 'Ước tính số click còn lại', en: 'Estimate the clicks you keep', zh: '估算剩余点击' })} icon={<MousePointerClick className="w-5 h-5 text-[#4338CA]" />}>
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-2">
          <Slider label={tx({ vi: 'Lượt hiển thị mỗi tháng', en: 'Impressions per month', zh: '每月展示' })} value={imp} min={10000} max={1000000} step={10000} onChange={setImp} display={int(imp)} />
          <Slider label={tx({ vi: 'Vị trí trung bình', en: 'Average position', zh: '平均排名' })} value={pos} min={1} max={10} step={0.5} onChange={setPos} display={fmtNum(pos, 1)} />
          <Slider label={tx({ vi: 'Lượt có AI Overview', en: 'With an AI Overview', zh: '出现 AI 概览的比例' })} value={share} min={0} max={100} step={5} onChange={setShare} display={`${share}%`} />
          <Slider label={tx({ vi: 'Trong đó bạn được trích', en: 'Of those, you are cited', zh: '其中你被引用' })} value={cited} min={0} max={100} step={5} onChange={setCited} display={`${cited}%`} hint={tx({ vi: 'chỉ tác động tới cách tính Seer', en: 'only affects the Seer estimate', zh: '仅影响 Seer 估算' })} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <Stat label={tx({ vi: 'Nếu không có AI Overview', en: 'Without AI Overviews', zh: '若无 AI 概览' })} value={`${int(r.base)} click`} />
          <Stat label={tx({ vi: 'Theo Ahrefs (vị trí)', en: 'Ahrefs view (position)', zh: 'Ahrefs 视角（排名）' })} value={`${int(r.ahrefs)} click`} hint={signed(r.ahrefs - r.base)} tone={r.ahrefs < r.base ? 'bad' : 'default'} />
          <Stat label={tx({ vi: 'Theo Seer (được trích)', en: 'Seer view (citations)', zh: 'Seer 视角（引用）' })} value={`${int(r.seer)} click`} hint={signed(r.seer - r.base)} tone={r.seer < r.base ? 'bad' : 'default'} />
        </div>
        <Panel title={tx({ vi: 'CTR theo vị trí', en: 'CTR by position', zh: '各排名点击率' })}>
          <LineChart
            series={[
              { points: positions.map((x) => [x, ctrAt(x) * 100]), color: INDIGO, label: tx({ vi: 'Không có AI Overview', en: 'No AI Overview', zh: '无 AI 概览' }) },
              { points: positions.map((x) => [x, ctrAt(x) * (1 - aioDrop(x)) * 100]), color: ORANGE, label: tx({ vi: 'Có AI Overview', en: 'With an AI Overview', zh: '有 AI 概览' }) },
            ]}
            xFmt={(v) => fmtNum(v, 1)}
            yFmt={(v) => `${fmtNum(v, 1)}%`}
            yMin={0}
            height={200}
            ariaLabel={tx({ vi: 'CTR theo vị trí, có và không có AI Overview', en: 'CTR by position with and without an AI Overview', zh: '有无 AI 概览的点击率' })}
          />
          <p className="text-[11px] text-ink-600 dark:text-ink-400">
            {tx({
              vi: 'CTR vị trí 1 đến 3 là trung vị của SE Ranking đầu 2025, từ vị trí 4 là ngoại suy. Mức giảm theo vị trí của Ahrefs là so với dự báo, không phải thí nghiệm có đối chứng. Seer đo 53 thương hiệu ở truy vấn thông tin. Hai cách cho hai con số vì mẫu khác nhau: hãy báo cáo một khoảng, đừng báo một số.',
              en: 'CTR for positions 1 to 3 is SE Ranking’s median for early 2025; from position 4 it is extrapolated. Ahrefs’ drop by position is measured against a forecast, not a controlled test. Seer covers 53 brands on informational queries. The two views differ because the samples differ: report a range, not a single number.',
              zh: '第 1 至 3 位点击率为 SE Ranking 2025 年初中位数，第 4 位起为外推。Ahrefs 的降幅是与预测值相比，并非对照实验。Seer 覆盖 53 个品牌的资讯类查询。两种结果因样本不同而不同：请报告区间，而非单一数字。',
            })}
          </p>
        </Panel>
      </SectionCard>
      <SectionCard title={tx({ vi: 'Phòng khám: vì sao mất click?', en: 'The clinic: why did clicks fall?', zh: '诊室：点击为何下降？' })} icon={<Stethoscope className="w-5 h-5 text-[#4338CA]" />} right={<Pill tone={right === GSC_CASES.length ? 'good' : 'info'}>{right}/{GSC_CASES.length} {tx({ vi: 'đúng', en: 'correct', zh: '正确' })}</Pill>}>
        <Seg options={GSC_CASES.map((x) => ({ id: x.id, label: tx(x.name) }))} value={cid} onChange={setCid} />
        <p className="text-sm">{tx(c.clue)}</p>
        <CompareTable
          head={['Search Console', tx({ vi: 'Hiển thị', en: 'Impressions', zh: '展示' }), 'Click', 'CTR', tx({ vi: 'Vị trí', en: 'Position', zh: '排名' })]}
          rows={[
            [tx({ vi: 'Kỳ trước', en: 'Before', zh: '之前' }), int(c.before.impressions), int(c.before.clicks), ctr(c.before), fmtNum(c.before.position, 1)],
            [tx({ vi: 'Kỳ này', en: 'After', zh: '之后' }), int(c.after.impressions), int(c.after.clicks), ctr(c.after), fmtNum(c.after.position, 1)],
          ]}
        />
        <div className="space-y-1.5">
          <p className="text-xs font-semibold">{tx({ vi: 'Chẩn đoán của bạn', en: 'Your diagnosis', zh: '你的诊断' })}</p>
          <div className="flex flex-wrap gap-2">
            {CAUSES.map((x) => (
              <button key={x.id} type="button" aria-pressed={picked === x.id} className={`${btnGhost} ${picked === x.id ? (x.id === c.cause ? '!border-emerald-500 !bg-emerald-50 dark:!bg-emerald-950/40' : '!border-red-500 !bg-red-50 dark:!bg-red-950/40') : ''}`} onClick={() => setAnswers((a) => ({ ...a, [cid]: x.id }))}>
                {tx(x.name)}
              </button>
            ))}
          </div>
        </div>
        {picked && picked !== c.cause && <Verdict tone="bad">{tx({ vi: 'Chưa đúng. Nhìn xem số nào đổi mạnh nhất: hiển thị, vị trí hay CTR, rồi đọc lại manh mối.', en: 'Not quite. Which number moved most: impressions, position or CTR? Then reread the clue.', zh: '不太对。看看哪个数字变化最大：展示、排名还是点击率？再读一遍线索。' })}</Verdict>}
        {picked === c.cause && (
          <>
            <Verdict tone="good">{tx(c.why)}</Verdict>
            <Panel title={tx({ vi: `Tách ${signed(d.total)} click thành ba phần`, en: `Splitting ${signed(d.total)} clicks into three parts`, zh: `把 ${signed(d.total)} 次点击拆成三部分` })}>
              <HBars
                rows={[
                  { label: tx({ vi: 'Số lượt hiển thị', en: 'Impressions', zh: '展示量' }), value: d.demand, color: d.demand < 0 ? RED : GREEN },
                  { label: tx({ vi: 'Vị trí', en: 'Position', zh: '排名' }), value: d.position, color: d.position < 0 ? RED : GREEN },
                  { label: tx({ vi: 'CTR ở cùng vị trí', en: 'CTR at the same position', zh: '同一排名下的点击率' }), value: d.ctr, color: d.ctr < 0 ? RED : GREEN },
                ]}
                fmt={signed}
                ariaLabel={tx({ vi: 'Phân rã thay đổi click', en: 'Click change split', zh: '点击变化分解' })}
              />
              <p className="text-[11px] text-ink-600 dark:text-ink-400">{tx({ vi: 'Phân rã LMDI: ba phần cộng lại đúng bằng tổng thay đổi. Bạn có thể làm tương tự với số Search Console của mình.', en: 'LMDI decomposition: the three parts add up exactly to the total change. You can do the same with your own Search Console data.', zh: 'LMDI 分解：三部分之和恰好等于总变化。你可以用自己的 Search Console 数据做同样的分析。' })}</p>
            </Panel>
          </>
        )}
        <TryIt>{tx({ vi: 'Hai website có số liệu gần như cùng một kiểu nhưng nguyên nhân khác hẳn. Tìm ra cặp đó và nói xem báo cáo nào trong Search Console phân biệt được chúng.', en: 'Two of these sites show almost the same pattern for completely different reasons. Find the pair and name the Search Console report that tells them apart.', zh: '其中两个网站的数据形态几乎相同，原因却完全不同。找出这一对，并说出 Search Console 中哪份报告能区分它们。' })}</TryIt>
      </SectionCard>
      <TriQuiz items={SE_QUIZZES.traffic} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 6 ─────────────── */

export const GeoLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const l = lang();
  const [blocks, setBlocks] = useState<string[]>(['intro', 'stuff']);
  const [eligible, setEligible] = useState(true);
  const [authority, setAuthority] = useState(40);
  const answer = useMemo(() => generateAnswer(geoPassages(l, blocks, eligible), GEO_SUBS.map((s) => s[l]), geoAuthority(authority / 100)), [l, blocks, eligible, authority]);
  const cites = answer.filter((a) => a.passage?.source === 'you').length;
  const vis = positionAdjustedShare(answer, 'you');
  const gaps = answer.filter((a) => !a.passage).length;
  const you = tx({ vi: 'Trang của bạn', en: 'Your page', zh: '你的页面' });
  const src = (id: string) => (id === 'you' ? you : tx(GEO_RIVALS.find((r) => r.id === id)?.name ?? T(id, id, id)));
  const order = [...new Set(answer.flatMap((a) => (a.passage ? [a.passage.source] : [])))];
  const [rank, setRank] = useState(5);
  const toggle = (id: string) => setBlocks((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  useEffect(() => {
    onSummary(`Mini AI answer engine for "${GEO_QUESTION.en}" with 5 sub-questions. Learner page: indexed and snippet-eligible ${eligible}, site authority ${authority}/100, content blocks: ${blocks.map((b) => GEO_BLOCKS.find((x) => x.id === b)?.name.en).join('; ') || 'none'}. Cited in ${cites} of 5 sub-answers, position-adjusted visibility ${(vis * 100).toFixed(0)}%, ${gaps} sub-questions unanswered. Citations: ${answer.map((a) => `${GEO_SUBS[a.sub].en} -> ${a.passage?.source ?? 'nobody'}`).join('; ')}.`);
  }, [blocks, eligible, authority, answer, cites, vis, gaps, onSummary]);
  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'AI trích đoạn văn, không trích cả trang', en: 'AI cites passages, not whole pages', zh: 'AI 引用的是段落，不是整页' })}>
        <p>
          {tx({
            vi: `Google mô tả hai bước: tách câu hỏi thành nhiều truy vấn liên quan (query fan-out), rồi lấy trang từ chỉ mục Tìm kiếm để làm căn cứ trả lời. Vì vậy trang ngoài top 10 vẫn có cơ hội. Ahrefs xem 4 triệu URL được trích: ${p100(CITED_FROM.top10, 1)} nằm trong top 10 của chính truy vấn đó, ${p100(CITED_FROM.to100, 1)} ở hạng 11 đến 100, ${p100(CITED_FROM.beyond, 1)} ngoài top 100.`,
            en: `Google describes two steps: splitting the question into related queries (query fan-out), then grounding the answer in pages from the Search index. So pages outside the top 10 have a chance. Ahrefs looked at 4 million cited URLs: ${p100(CITED_FROM.top10, 1)} were in the top 10 for that same query, ${p100(CITED_FROM.to100, 1)} ranked 11 to 100 and ${p100(CITED_FROM.beyond, 1)} were beyond the top 100.`,
            zh: `Google 描述了两步：把问题拆成多个相关查询（query fan-out），再从搜索索引中取网页作为回答依据。因此前 10 名之外的页面也有机会。Ahrefs 分析了 400 万个被引用网址：${p100(CITED_FROM.top10, 1)} 位于该查询前 10，${p100(CITED_FROM.to100, 1)} 位于第 11 至 100，${p100(CITED_FROM.beyond, 1)} 在百名之外。`,
          })}
        </p>
      </Explain>
      <SectionCard title={tx(GEO_QUESTION)} icon={<Bot className="w-5 h-5 text-[#4338CA]" />}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2.5">
            <p className="text-sm font-bold">{tx({ vi: 'Trang của bạn có gì?', en: 'What is on your page?', zh: '你的页面有什么？' })}</p>
            <div className="space-y-1.5">
              {GEO_BLOCKS.map((b) => (
                <Toggle
                  key={b.id}
                  checked={blocks.includes(b.id)}
                  onChange={() => toggle(b.id)}
                  label={tx(b.name)}
                  hint={blocks.includes(b.id) ? (
                    <>
                      {b.text && <span className="block text-ink-700 dark:text-ink-300">“{tx(b.text)}”</span>}
                      <em>{tx(b.why)}</em>
                    </>
                  ) : undefined}
                />
              ))}
            </div>
            <Slider label={tx({ vi: 'Uy tín website', en: 'Site authority', zh: '网站权威度' })} value={authority} min={0} max={100} step={5} onChange={setAuthority} display={`${authority}/100`} />
            <Toggle checked={eligible} onChange={setEligible} label={tx({ vi: 'Đã lập chỉ mục và được phép hiện đoạn trích', en: 'Indexed and eligible for a snippet', zh: '已编入索引且可显示摘要' })} hint={tx({ vi: 'Điều kiện bắt buộc của Google để vào tính năng AI.', en: 'Google’s requirement for its AI features.', zh: 'Google AI 功能的必要条件。' })} />
          </div>
          <div className="space-y-2.5">
            <div className="grid grid-cols-3 gap-2">
              <Stat label={tx({ vi: 'Được trích', en: 'Cited', zh: '被引用' })} value={`${cites}/5`} tone={cites >= 3 ? 'good' : cites ? 'default' : 'bad'} />
              <Stat label={tx({ vi: 'Độ hiển thị', en: 'Visibility', zh: '可见度' })} value={p100(vis)} />
              <Stat label={tx({ vi: 'Câu bỏ trống', en: 'Unanswered', zh: '无人回答' })} value={gaps} />
            </div>
            <Panel title={tx({ vi: 'Câu trả lời của AI', en: 'The AI answer', zh: 'AI 的回答' })}>
              <ol className="space-y-2.5">
                {answer.map((a) => (
                  <li key={a.sub} className="space-y-0.5">
                    <p className="text-[11px] font-semibold text-ink-500">
                      {tx({ vi: 'Câu hỏi con', en: 'Sub-question', zh: '子问题' })} {a.sub + 1}: {tx(GEO_SUBS[a.sub])}
                    </p>
                    {a.passage ? (
                      <p className={`text-sm leading-relaxed rounded-md px-2 py-1 ${a.passage.source === 'you' ? 'bg-emerald-50 dark:bg-emerald-950/40' : ''}`}>
                        {a.passage.text} <sup className="font-bold text-[#4338CA] dark:text-indigo-300">[{order.indexOf(a.passage.source) + 1}]</sup>
                      </p>
                    ) : (
                      <p className="text-sm italic text-amber-700 dark:text-amber-300 px-2">{tx({ vi: 'Không nguồn nào trả lời được. Đây là cơ hội của bạn.', en: 'No source answers this. That is your opening.', zh: '没有来源能回答。这是你的机会。' })}</p>
                    )}
                  </li>
                ))}
              </ol>
              <p className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] border-t border-paper-200 dark:border-ink-800 pt-2">
                {order.map((s, i) => (
                  <span key={s} className={s === 'you' ? 'font-bold text-emerald-700 dark:text-emerald-400' : 'text-ink-600 dark:text-ink-400'}>
                    [{i + 1}] {src(s)}
                  </span>
                ))}
              </p>
            </Panel>
            {!eligible ? (
              <Verdict tone="bad">{tx({ vi: 'Nội dung hay đến đâu cũng không được trích khi trang chưa vào chỉ mục hoặc đặt nosnippet.', en: 'However good the content, it cannot be cited while the page is not indexed or uses nosnippet.', zh: '页面未编入索引或使用 nosnippet 时，内容再好也不会被引用。' })}</Verdict>
            ) : cites >= 4 ? (
              <Verdict tone="good">{tx({ vi: 'Bạn là nguồn chính của câu trả lời, nhờ số liệu và kinh nghiệm riêng.', en: 'You are the main source of the answer, thanks to original data and experience.', zh: '凭借独家数据与经验，你成为回答的主要来源。' })}</Verdict>
            ) : (
              <Verdict tone="warn">{tx({ vi: `Bạn được trích ở ${cites}/5 câu hỏi con. ${gaps ? 'Bắt đầu từ câu chưa ai trả lời.' : 'Các câu còn lại đang có nguồn trả lời sơ sài, hãy viết cụ thể hơn họ.'}`, en: `You are cited in ${cites} of 5 sub-questions. ${gaps ? 'Start with the ones nobody answers.' : 'The rest have only thin answers from others, so be more specific than they are.'}`, zh: `你在 ${cites}/5 个子问题中被引用。${gaps ? '先从无人回答的入手。' : '其余问题的现有回答较为单薄，请写得比他们更具体。'}` })}</Verdict>
            )}
          </div>
        </div>
        <p className="text-[11px] text-ink-600 dark:text-ink-400">
          {tx({
            vi: 'Máy này xếp đoạn bằng BM25 nhân với uy tín, rồi bỏ đoạn không thực sự trả lời câu hỏi (bước này dùng nhãn viết sẵn thay cho mô hình ngôn ngữ). Tình huống và nội dung là hư cấu. Độ hiển thị tính theo công thức 3 của bài báo GEO: số từ được trích, câu đứng trước nặng điểm hơn.',
            en: 'This engine ranks passages by BM25 times authority, then drops passages that do not really answer the question (hand-written labels stand in for a language model here). The scenario is fictional. Visibility follows equation 3 of the GEO paper: cited words, with earlier sentences weighted more.',
            zh: '该引擎按 BM25 乘以权威度对段落排序，再剔除并未真正回答问题的段落（此步以人工标签代替语言模型）。情景为虚构。可见度采用 GEO 论文公式 3：被引用的词数，越靠前权重越高。',
          })}
        </p>
        <TryIt>{tx({ vi: 'Bật llms.txt và schema "dành riêng cho AI": có gì đổi không? Rồi chỉ thêm một đoạn duy nhất sao cho độ hiển thị cao nhất. Đoạn đó là gì, và vì sao vị trí trong câu trả lời lại quan trọng?', en: 'Turn on llms.txt and the special "AI schema": does anything change? Then add just one block that lifts visibility the most. Which is it, and why does its place in the answer matter?', zh: '打开 llms.txt 与“AI 专用”结构化数据：有变化吗？然后只添加一个段落，使可见度提升最多。是哪一段？为什么它在回答中的位置很重要？' })}</TryIt>
      </SectionCard>
      <SectionCard title={tx({ vi: 'Nghiên cứu GEO đo được gì?', en: 'What did the GEO study measure?', zh: 'GEO 研究测得了什么？' })} icon={<Quote className="w-5 h-5 text-[#4338CA]" />}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Panel title={tx({ vi: 'Độ hiển thị sau khi sửa một nguồn', en: 'Visibility after editing one source', zh: '修改一个来源后的可见度' })}>
            <HBars rows={GEO_METHODS.map((m) => ({ label: tx(m.name), value: m.pawc, color: m.id === 'none' ? GREY : m.pawc < 19.3 ? RED : INDIGO }))} fmt={(v) => fmtNum(v, 1)} ariaLabel={tx({ vi: 'Độ hiển thị theo cách sửa', en: 'Visibility by method', zh: '各方法的可见度' })} />
          </Panel>
          <Panel title={tx({ vi: 'Ai được lợi? Chọn thứ hạng ban đầu', en: 'Who gains? Pick the starting rank', zh: '谁受益？选择初始排名' })}>
            <Seg size="xs" options={[1, 2, 3, 4, 5].map((x) => ({ id: x, label: tx({ vi: `Hạng ${x}`, en: `Rank ${x}`, zh: `第 ${x} 名` }) }))} value={rank} onChange={setRank} />
            <HBars rows={GEO_METHODS.filter((m) => m.byRank).map((m) => ({ label: tx(m.name), value: m.byRank?.[rank - 1] ?? 0 }))} fmt={(v) => `${v > 0 ? '+' : ''}${fmtNum(v, 1)}%`} ariaLabel={tx({ vi: 'Thay đổi hiển thị theo thứ hạng', en: 'Visibility change by rank', zh: '按排名的可见度变化' })} />
          </Panel>
        </div>
        <p className="text-xs text-ink-700 dark:text-ink-300">
          {tx({
            vi: 'Aggarwal và cộng sự (KDD 2024) thử trên 10.000 truy vấn, mỗi truy vấn 5 nguồn từ Google, dùng GPT-3.5. Kết quả là gợi ý, không phải công thức: mô hình đã cũ, chỉ có 5 nguồn, và chỉ một nguồn được sửa mỗi lần. Khi mọi người cùng làm, lợi thế sẽ nhỏ lại.',
            en: 'Aggarwal and colleagues (KDD 2024) used 10,000 queries with 5 Google sources each and GPT-3.5. Treat the results as hints, not a recipe: the model is old, there were only 5 sources, and one source was edited at a time. Once everyone does it, the edge shrinks.',
            zh: 'Aggarwal 等人（KDD 2024）使用 1 万个查询、每个查询 5 个 Google 来源与 GPT-3.5。结果仅供参考而非配方：模型较旧、仅 5 个来源，且每次只修改一个来源。人人都这么做时，优势就会缩小。',
          })}
        </p>
        <Panel title={tx({ vi: 'Hạng cao vẫn giúp được trích', en: 'High rankings still help', zh: '高排名仍有助于被引用' })}>
          <HBars rows={CONDUCTOR.map((x) => ({ label: tx({ vi: `Vị trí ${x.position}`, en: `Position ${x.position}`, zh: `第 ${x.position} 位` }), value: x.rate * 100, color: INDIGO }))} fmt={(v) => `${fmtNum(v, 1)}%`} ariaLabel={tx({ vi: 'Tỷ lệ được trích theo vị trí', en: 'Citation rate by position', zh: '各排名被引用率' })} />
          <p className="text-[11px] text-ink-600 dark:text-ink-400">{tx({ vi: 'Tỷ lệ trang ở mỗi vị trí được AI Overview của cùng lượt tìm trích dẫn. Conductor, Mỹ, 15/6 đến 15/8/2026. Bài gốc chỉ nêu số của 4 vị trí này.', en: 'Share of pages at each position cited by the AI Overview on the same search. Conductor, US, 15 June to 15 August 2026. The article gives figures for these 4 positions only.', zh: '各排名页面被同一次搜索的 AI 概览引用的比例。Conductor，美国，2026 年 6 月 15 日至 8 月 15 日。原文仅给出这 4 个位置的数据。' })}</p>
        </Panel>
      </SectionCard>
      <TriQuiz items={SE_QUIZZES.geo} onPass={onPass} done={done} />
    </div>
  );
};
