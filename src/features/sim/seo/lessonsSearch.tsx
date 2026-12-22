/** Bài 1–3: BM25 · chọn từ khóa theo lợi nhuận · PageRank nội bộ. */
import React, { useEffect, useMemo, useState } from 'react';
import { ListChecks, Network, Plus, Search, X } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { SE_QUIZZES } from './seContent.ts';
import { KEYWORDS, LINK_PRESETS, MONEY_PAGE, RANK_DOCS, RANK_DRAFTS, RANK_QUERY, SITE_PAGES, T, type Intent, type Tri } from './seData.ts';
import { bestPlan, bm25Rank, evaluateKeyword, pageRank, planTotals, tfSaturation, volumePlan, type LinkPair } from './seModels.ts';
import { BLUE, btnGhost, btnPrimary, CompareTable, Explain, fmtNum, Formula, GREEN, HBars, INDIGO, inputCls, int, lang, type LessonProps, LineChart, mil, ORANGE, p100, Panel, Pill, SectionCard, Seg, Slider, Stat, Toggle, TriQuiz, TryIt, Verdict } from './seUi.tsx';

/* ─────────────── Bài 1 ─────────────── */

type DraftId = 'thin' | 'useful' | 'stuffed';

export const RankLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const l = lang();
  const draft = (id: DraftId) => RANK_DRAFTS.find((d) => d.id === id) ?? RANK_DRAFTS[0];
  const [picked, setPicked] = useState<DraftId | 'own'>('thin');
  const [query, setQuery] = useState(RANK_QUERY[l]);
  const [title, setTitle] = useState(draft('thin').title[l]);
  const [body, setBody] = useState(draft('thin').body[l]);
  const [k1, setK1] = useState(1.2);
  const [b, setB] = useState(0.75);
  const [titleWeight, setTitleWeight] = useState(3);
  const [phrases, setPhrases] = useState(true);
  const load = (id: DraftId | 'own') => {
    setPicked(id);
    if (id === 'own') return;
    setTitle(draft(id).title[l]);
    setBody(draft(id).body[l]);
  };
  const you = tx({ vi: 'Trang của bạn', en: 'Your page', zh: '你的页面' });
  const ranked = useMemo(() => bm25Rank([...RANK_DOCS[l], { id: 'you', title, body }], query, { k1, b, titleWeight, phrases }), [l, title, body, query, k1, b, titleWeight, phrases]);
  const place = ranked.findIndex((r) => r.id === 'you') + 1;
  const mine = ranked[place - 1];
  const name = (id: string) => (id === 'you' ? `${you}: ${title || '…'}` : (RANK_DOCS[l].find((d) => d.id === id)?.title ?? id));
  const curve = (ratio: number): [number, number][] => Array.from({ length: 41 }, (_, i) => [i / 2, tfSaturation(i / 2, ratio, k1, b)]);
  useEffect(() => {
    onSummary(`BM25 ranking. Query "${query}". Learner title "${title.slice(0, 120)}", body length ${mine.length} tokens. Rank ${place} of ${ranked.length}, score ${mine.score.toFixed(2)}, best score ${ranked[0].score.toFixed(2)}. k1 ${k1}, b ${b}, title weight ${titleWeight}, two-word phrases ${phrases ? 'on' : 'off'}. Term contributions: ${mine.terms.map((t) => `${t.term} tf ${t.tf} idf ${t.idf.toFixed(2)} = ${t.score.toFixed(2)}`).join('; ')}.`);
  }, [query, title, mine, place, ranked, k1, b, titleWeight, phrases, onSummary]);
  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Khớp từ khóa là vòng đầu tiên', en: 'Keyword matching is the first round', zh: '关键词匹配是第一轮' })}>
        <p>
          {tx({
            vi: 'BM25 là công thức khớp từ khóa có trong nhiều công cụ tìm kiếm. Từ hiếm được nhiều điểm hơn từ phổ biến, lặp lại nhiều lần thì điểm tăng chậm dần, trang dài bị trừ bớt. Google còn dùng BERT, neural matching, PageRank và nhiều hệ thống khác, nên BM25 giúp bạn hiểu cơ chế chứ không đoán được thứ hạng thật.',
            en: 'BM25 is the keyword-matching formula inside many search tools. Rare words earn more than common ones, repeats earn less and less, and long pages are discounted. Google also uses BERT, neural matching, PageRank and more, so BM25 explains a mechanism rather than predicting real rankings.',
            zh: 'BM25 是许多搜索工具采用的关键词匹配公式。稀有词得分高于常见词，重复越多增量越小，长页面会被扣分。Google 还使用 BERT、神经匹配、PageRank 等系统，因此 BM25 用于理解机制，不能预测真实排名。',
          })}
        </p>
      </Explain>
      <SectionCard title={tx({ vi: 'Viết trang của bạn', en: 'Write your page', zh: '撰写你的页面' })} icon={<Search className="w-5 h-5 text-[#4338CA]" />}>
        <Seg options={[...RANK_DRAFTS.map((d) => ({ id: d.id as DraftId | 'own', label: tx(d.name) })), { id: 'own' as const, label: tx({ vi: 'Tự viết', en: 'My own', zh: '自己写' }) }]} value={picked} onChange={load} />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2.5">
            <label className="block space-y-1 text-xs font-semibold">
              {tx({ vi: 'Người dùng tìm', en: 'The user searches for', zh: '用户搜索' })}
              <input className={inputCls} value={query} maxLength={80} onChange={(e) => setQuery(e.target.value)} />
            </label>
            <label className="block space-y-1 text-xs font-semibold">
              {tx({ vi: 'Tiêu đề trang', en: 'Page title', zh: '页面标题' })}
              <input className={inputCls} value={title} maxLength={140} onChange={(e) => { setPicked('own'); setTitle(e.target.value); }} />
            </label>
            <label className="block space-y-1 text-xs font-semibold">
              {tx({ vi: 'Nội dung', en: 'Body', zh: '正文' })}
              <textarea className={`${inputCls} min-h-[8rem] font-normal`} value={body} maxLength={3000} onChange={(e) => { setPicked('own'); setBody(e.target.value); }} />
            </label>
          </div>
          <div className="space-y-2.5">
            <Verdict tone={place === 1 ? 'good' : place <= 3 ? 'warn' : 'bad'}>
              {tx({ vi: `Bạn đứng hạng ${place}/${ranked.length} với ${fmtNum(mine.score, 2)} điểm.`, en: `You rank ${place} of ${ranked.length} with ${fmtNum(mine.score, 2)} points.`, zh: `你排在第 ${place}/${ranked.length} 位，得分 ${fmtNum(mine.score, 2)}。` })}
            </Verdict>
            <ol className="space-y-1.5">
              {ranked.map((r, i) => (
                <li key={r.id} className={`rounded-lg border px-3 py-2 flex items-center gap-2.5 text-sm ${r.id === 'you' ? 'border-[#4338CA] bg-indigo-50 dark:bg-indigo-950/40 font-bold' : 'border-paper-200 dark:border-ink-800'}`}>
                  <span className="w-5 shrink-0 text-ink-500 tabular-nums">{i + 1}</span>
                  <span className="min-w-0 flex-1 truncate">{name(r.id)}</span>
                  <span className="tabular-nums">{fmtNum(r.score, 2)}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
        <Panel title={tx({ vi: 'Điểm của bạn đến từ những từ nào?', en: 'Which terms earn your score?', zh: '你的分数来自哪些词？' })}>
          <CompareTable
            strongCol={4}
            head={[tx({ vi: 'Từ hoặc cụm', en: 'Term', zh: '词或短语' }), tx({ vi: 'Số lần (tiêu đề nhân trọng số)', en: 'Count (title weighted)', zh: '次数（标题加权）' }), tx({ vi: 'Độ hiếm IDF', en: 'Rarity (IDF)', zh: '稀有度 IDF' }), tx({ vi: 'Trần điểm', en: 'Ceiling', zh: '得分上限' }), tx({ vi: 'Điểm', en: 'Points', zh: '得分' })]}
            rows={mine.terms.map((t) => [t.term, fmtNum(t.tf, 0), fmtNum(t.idf, 2), fmtNum(t.idf * (k1 + 1), 2), fmtNum(t.score, 2)])}
          />
        </Panel>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Slider label={tx({ vi: 'k1: lặp từ còn được thưởng bao lâu', en: 'k1: how long repeats keep paying', zh: 'k1：重复词的奖励持续多久' })} value={k1} min={0} max={3} step={0.1} onChange={setK1} display={fmtNum(k1, 1)} />
            <Slider label={tx({ vi: 'b: phạt trang dài', en: 'b: penalty for long pages', zh: 'b：长页面惩罚' })} value={b} min={0} max={1} step={0.05} onChange={setB} display={fmtNum(b, 2)} />
            <Slider label={tx({ vi: 'Trọng số tiêu đề', en: 'Title weight', zh: '标题权重' })} value={titleWeight} min={1} max={8} onChange={setTitleWeight} display={`×${titleWeight}`} />
            <Toggle checked={phrases} onChange={setPhrases} label={tx({ vi: 'Tính cả cụm hai âm tiết', en: 'Also match two-word phrases', zh: '同时匹配双字短语' })} hint={tx({ vi: '"cà phê" là một từ nhưng viết thành hai âm tiết. Tắt đi, máy chỉ thấy "cà" và "phê" rời nhau.', en: 'Off, the engine sees "egg" and "coffee" separately. It matters even more in Vietnamese and Chinese, where spaces do not mark words.', zh: '中文不以空格分词。关闭后，引擎只看到单个汉字，“咖啡”会变成“咖”和“啡”。' })} />
          </div>
          <Panel title={tx({ vi: 'Lặp từ được thưởng ngày càng ít', en: 'Repeats pay less and less', zh: '重复的回报递减' })}>
            <LineChart
              series={[
                { points: curve(1), color: INDIGO, label: tx({ vi: 'Trang dài trung bình', en: 'Average-length page', zh: '平均长度页面' }) },
                { points: curve(3), color: ORANGE, label: tx({ vi: 'Trang dài gấp 3', en: 'Page three times longer', zh: '三倍长页面' }) },
              ]}
              yMin={0}
              hLines={[{ y: k1 + 1, label: tx({ vi: 'trần k1 + 1', en: 'ceiling k1 + 1', zh: '上限 k1 + 1' }), color: '#94A3B8' }]}
              xFmt={(v) => fmtNum(v, 0)}
              yFmt={(v) => fmtNum(v, 1)}
              ariaLabel={tx({ vi: 'Điểm theo số lần lặp từ', en: 'Score by number of repeats', zh: '得分随重复次数变化' })}
            />
          </Panel>
        </div>
        <Formula>{'BM25 = Σ IDF(t) × tf × (k1 + 1) / (tf + k1 × (1 − b + b × len / avgLen))'}</Formula>
        <TryIt>
          {tx({
            vi: 'So "Bản rõ chủ đề" với "Bản nhồi từ khóa". Bản nhồi lặp cụm từ 10 lần mà chỉ hơn khoảng 17% điểm, trong khi người đọc không nhận được gì. Trên Google, nhồi từ khóa còn vi phạm chính sách spam. Sau đó đặt k1 = 0: chỉ còn tính có hay không có từ.',
            en: 'Compare "Clear, on topic" with "Keyword-stuffed". Stuffing repeats the phrase 10 times for only about 20% more points, and readers get nothing. On Google, stuffing also breaks the spam policies. Then set k1 = 0: only presence or absence counts.',
            zh: '比较“主题清晰”与“堆砌关键词”。后者把短语重复 10 次，分数只多约 20%，读者却一无所获。在 Google 上，堆砌关键词还违反垃圾内容政策。再把 k1 设为 0：只看词是否出现。',
          })}
        </TryIt>
      </SectionCard>
      <TriQuiz items={SE_QUIZZES.rank} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 2 ─────────────── */

const INTENTS: Record<Intent, { name: Tri; tone: 'info' | 'warn' | 'good' }> = {
  info: { name: T('Tìm hiểu', 'Learn', '了解'), tone: 'info' },
  compare: { name: T('So sánh', 'Compare', '比较'), tone: 'warn' },
  buy: { name: T('Mua', 'Buy', '购买'), tone: 'good' },
  local: { name: T('Mua gần đây', 'Buy nearby', '本地购买'), tone: 'good' },
};
const HOURS = 60;

export const KeywordLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [strength, setStrength] = useState(35);
  const [margin, setMargin] = useState(0.9);
  const [picked, setPicked] = useState<string[]>([]);
  const [reveal, setReveal] = useState(false);
  const rows = useMemo(() => KEYWORDS.map((k) => ({ ...evaluateKeyword(k, strength, margin * 1e6), name: k.name, intent: k.intent })), [strength, margin]);
  const mine = planTotals(rows, picked);
  const best = useMemo(() => bestPlan(rows, HOURS), [rows]);
  const vol = useMemo(() => volumePlan(rows, HOURS), [rows]);
  const bestT = planTotals(rows, best);
  const volT = planTotals(rows, vol);
  const names = (ids: string[]) => ids.map((id) => tx(rows.find((r) => r.id === id)?.name ?? T('', '', ''))).join(', ');
  const toggle = (id: string) => setPicked((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const ratio = bestT.profit > 0 ? mine.profit / bestT.profit : 0;
  useEffect(() => {
    onSummary(`Keyword selection for a coffee-machine shop. Site strength ${strength}/100, margin per order ${margin}M VND, budget ${HOURS} hours. Learner picked ${picked.join(', ') || 'nothing'}: ${mine.hours}h, ${Math.round(mine.clicks)} clicks, ${mine.orders.toFixed(1)} orders, ${(mine.profit / 1e6).toFixed(1)}M VND a month. Profit-maximising plan earns ${(bestT.profit / 1e6).toFixed(1)}M; highest-volume plan earns ${(volT.profit / 1e6).toFixed(1)}M. Keyword figures are illustrative.`);
  }, [strength, margin, picked, mine.hours, mine.clicks, mine.orders, mine.profit, bestT.profit, volT.profit, onSummary]);
  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Lượt tìm lớn chưa chắc ra đơn', en: 'High volume does not mean orders', zh: '搜索量大不等于有订单' })}>
        <p>
          {tx({
            vi: 'Bạn làm SEO cho cửa hàng máy pha cà phê và có 60 giờ viết bài. Mỗi từ khóa đi qua bốn cửa: bao nhiêu người tìm, trang của bạn đứng được hạng mấy, AI Overview lấy mất bao nhiêu click, và người bấm vào có mua không.',
            en: 'You run SEO for a coffee-machine shop with 60 hours of writing time. Every keyword passes four gates: how many people search, where your page can rank, how many clicks an AI Overview takes, and whether visitors buy.',
            zh: '你为一家咖啡机商店做 SEO，有 60 小时写作时间。每个关键词要过四关：多少人搜索、页面能排第几、AI 概览拿走多少点击、点进来的人是否购买。',
          })}
        </p>
      </Explain>
      <SectionCard title={tx({ vi: 'Chọn từ khóa trong 60 giờ', en: 'Pick keywords within 60 hours', zh: '在 60 小时内挑选关键词' })} icon={<ListChecks className="w-5 h-5 text-[#4338CA]" />}>
        <div className="grid sm:grid-cols-2 gap-2">
          <Slider label={tx({ vi: 'Sức mạnh website', en: 'Site strength', zh: '网站权重' })} value={strength} min={10} max={80} step={5} onChange={setStrength} display={`${strength}/100`} hint={tx({ vi: '15: mới lập · 35: vài năm tuổi · 60: có tiếng trong ngành', en: '15: brand new · 35: a few years old · 60: known in its field', zh: '15：新站 · 35：运营数年 · 60：业内知名' })} />
          <Slider label={tx({ vi: 'Lãi mỗi đơn', en: 'Margin per order', zh: '单笔利润' })} value={margin} min={0.2} max={3} step={0.1} onChange={setMargin} display={mil(margin * 1e6)} />
        </div>
        <div className="grid md:grid-cols-2 gap-2">
          {rows.map((r) => {
            const on = picked.includes(r.id);
            return (
              <button key={r.id} type="button" onClick={() => toggle(r.id)} aria-pressed={on} className={`text-left rounded-xl border px-3 py-2.5 space-y-1.5 ${on ? 'border-[#4338CA] bg-indigo-50 dark:bg-indigo-950/40' : 'border-paper-300 dark:border-ink-700 hover:border-[#4338CA]'}`}>
                <span className="flex items-start justify-between gap-2">
                  <span className="text-sm font-bold">{tx(r.name)}</span>
                  <Pill tone={INTENTS[r.intent].tone}>{tx(INTENTS[r.intent].name)}</Pill>
                </span>
                <span className="flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-ink-600 dark:text-ink-400 tabular-nums">
                  <span>{int(r.volume)} {tx({ vi: 'lượt/tháng', en: 'searches/mo', zh: '次/月' })}</span>
                  <span>{tx({ vi: 'khó', en: 'difficulty', zh: '难度' })} {r.difficulty}</span>
                  <span>AI Overview {p100(r.aio)}</span>
                  <span>{r.hours} {tx({ vi: 'giờ', en: 'h', zh: '小时' })}</span>
                </span>
                {reveal && (
                  <span className="block text-[11px] font-semibold tabular-nums text-[#4338CA] dark:text-indigo-300">
                    {tx({ vi: 'hạng', en: 'position', zh: '排名' })} {fmtNum(r.position, 1)} · {int(r.clicks)} click · {mil(r.profit, 2)}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          <Stat label={tx({ vi: 'Giờ đã dùng', en: 'Hours used', zh: '已用小时' })} value={`${mine.hours}/${HOURS}`} tone={mine.hours > HOURS ? 'bad' : 'default'} />
          <Stat label={tx({ vi: 'Tổng lượt tìm', en: 'Total searches', zh: '总搜索量' })} value={int(mine.volume)} />
          <Stat label={tx({ vi: 'Click mỗi tháng', en: 'Clicks per month', zh: '每月点击' })} value={reveal ? int(mine.clicks) : '?'} />
          <Stat label={tx({ vi: 'Lãi mỗi tháng', en: 'Profit per month', zh: '每月利润' })} value={reveal ? mil(mine.profit) : '?'} />
        </div>
        {!reveal ? (
          <button type="button" className={btnPrimary} disabled={!picked.length || mine.hours > HOURS} onClick={() => setReveal(true)}>
            {tx({ vi: 'Chốt kế hoạch và xem kết quả', en: 'Lock in the plan and see results', zh: '确定计划并查看结果' })}
          </button>
        ) : mine.hours > HOURS ? (
          <Verdict tone="bad">{tx({ vi: `Vượt ngân sách ${mine.hours - HOURS} giờ. Bỏ bớt một từ khóa.`, en: `${mine.hours - HOURS} hours over budget. Drop a keyword.`, zh: `超出预算 ${mine.hours - HOURS} 小时。请去掉一个关键词。` })}</Verdict>
        ) : (
          <Verdict tone={ratio >= 0.9 ? 'good' : ratio >= 0.5 ? 'warn' : 'bad'}>{tx({ vi: `Kế hoạch của bạn đạt ${p100(ratio)} mức lãi tốt nhất có thể.`, en: `Your plan reaches ${p100(ratio)} of the best possible profit.`, zh: `你的计划达到最佳利润的 ${p100(ratio)}。` })}</Verdict>
        )}
        {reveal && (
          <Panel title={tx({ vi: 'Ba cách chọn, cùng 60 giờ', en: 'Three ways to choose, same 60 hours', zh: '同样 60 小时的三种选法' })}>
            <CompareTable
              strongCol={3}
              head={[tx({ vi: 'Cách chọn', en: 'Approach', zh: '选法' }), tx({ vi: 'Lượt tìm', en: 'Searches', zh: '搜索量' }), 'Click', tx({ vi: 'Lãi', en: 'Profit', zh: '利润' })]}
              rows={[
                [tx({ vi: 'Của bạn', en: 'Yours', zh: '你的' }), int(mine.volume), int(mine.clicks), mil(mine.profit)],
                [tx({ vi: 'Lượt tìm cao nhất trước', en: 'Highest volume first', zh: '搜索量优先' }), int(volT.volume), int(volT.clicks), mil(volT.profit)],
                [tx({ vi: 'Lãi cao nhất', en: 'Highest profit', zh: '利润最高' }), int(bestT.volume), int(bestT.clicks), mil(bestT.profit)],
              ]}
            />
            <p className="text-xs text-ink-600 dark:text-ink-400">
              <strong>{tx({ vi: 'Danh sách lãi nhất:', en: 'Highest-profit list:', zh: '利润最高的组合：' })}</strong> {names(best)}.
            </p>
          </Panel>
        )}
        <p className="text-[11px] text-ink-600 dark:text-ink-400">
          {tx({
            vi: 'Lượt tìm, độ khó, tỷ lệ mua là số minh họa. CTR hạng 1 đến 3 lấy từ SE Ranking đầu 2025, hạng thấp hơn là ngoại suy; phần mất vì AI Overview lấy từ Ahrefs 2/2026.',
            en: 'Volume, difficulty and conversion are illustrative. CTR for positions 1 to 3 comes from SE Ranking, early 2025, with lower positions extrapolated; the AI Overview loss comes from Ahrefs, February 2026.',
            zh: '搜索量、难度与转化率为示意数据。第 1 至 3 位点击率来自 SE Ranking 2025 年初数据，更低排名为外推；AI 概览损失来自 Ahrefs 2026 年 2 月研究。',
          })}
        </p>
        <TryIt>{tx({ vi: 'Kéo sức mạnh website từ 15 lên 80. Danh sách tốt nhất thay đổi thế nào? Ở mức 80, "máy pha cà phê" đã lên khoảng hạng 3 mà vẫn không được chọn: vì sao? Lưu ý: bài hỏi đáp vẫn có thể đáng viết để kéo liên kết và uy tín, điều mô hình này chưa tính.', en: 'Drag site strength from 15 to 80. How does the best list change? At 80, "coffee machine" reaches about position 3 yet still is not picked: why? Note: informational posts can still pay off through links and trust, which this model leaves out.', zh: '把网站权重从 15 拖到 80。最佳组合如何变化？在 80 时，“咖啡机”已升至约第 3 位却仍未入选：为什么？注意：资讯类文章仍可能带来外链与信任，本模型未计入。' })}</TryIt>
      </SectionCard>
      <TriQuiz items={SE_QUIZZES.keywords} onPass={onPass} done={done} />
    </div>
  );
};

/* ─────────────── Bài 3 ─────────────── */

const START = LINK_PRESETS[0].links;
const key = (p: LinkPair) => `${p[0]}>${p[1]}`;
const TARGET = 0.08;

export const LinkLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [links, setLinks] = useState<LinkPair[]>(START);
  const [from, setFrom] = useState('home');
  const [to, setTo] = useState(MONEY_PAGE);
  const rows = useMemo(() => pageRank(SITE_PAGES, links, 'home'), [links]);
  const before = useMemo(() => pageRank(SITE_PAGES, START, 'home'), []);
  const name = (id: string) => tx(SITE_PAGES.find((p) => p.id === id)?.name ?? T(id, id, id));
  const money = rows.find((r) => r.id === MONEY_PAGE) ?? rows[0];
  const startKeys = new Set(START.map(key));
  const added = links.filter((x) => !startKeys.has(key(x))).length;
  const has = links.some((x) => x[0] === from && x[1] === to);
  const flip = () => setLinks((s) => (has ? s.filter((x) => !(x[0] === from && x[1] === to)) : [...s, [from, to]]));
  const lost = rows.filter((r) => r.depth === null);
  const won = money.rank >= TARGET && money.depth !== null && money.depth <= 2 && added <= 4 && !lost.length;
  const max = Math.max(...rows.map((r) => r.rank));
  useEffect(() => {
    onSummary(`Internal linking on a 10-page site (PageRank, damping 0.85, external links favour the home page and one viral post). ${links.length} links, ${added} added versus the start. Money page: PageRank ${(money.rank * 100).toFixed(1)}%, click depth ${money.depth ?? 'unreachable'}, ${money.inlinks} inlinks. All pages: ${rows.map((r) => `${r.id} ${(r.rank * 100).toFixed(1)}% depth ${r.depth ?? 'none'}`).join(', ')}. Task ${won ? 'met' : 'not met yet'} (at least 8%, depth 2 or less, at most 4 new links, no unreachable page).`);
  }, [links.length, added, money, rows, won, onSummary]);
  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: 'Mỗi liên kết là một phiếu bầu có trọng số', en: 'Each link is a weighted vote', zh: '每个链接都是加权投票' })}>
        <p>
          {tx({
            vi: 'PageRank hình dung một người lướt web bấm ngẫu nhiên. Trang được nhiều trang mạnh trỏ tới sẽ được ghé nhiều hơn. Google cho biết PageRank vẫn nằm trong hệ thống xếp hạng cốt lõi, dù đã thay đổi nhiều. Ở website này, bài "cà phê trứng" được nhiều nơi liên kết, nhưng trang bán máy cho quán nhỏ thì bị chôn sâu 4 lần click.',
            en: 'PageRank imagines a surfer clicking at random. Pages linked from strong pages get visited more. Google says PageRank is still part of its core ranking systems, though it has evolved a lot. On this site the "egg coffee" post has many external links, while the page selling machines to small cafes sits 4 clicks deep.',
            zh: 'PageRank 设想一个随机点击的访客，被强页面链接的页面会被更多访问。Google 表示 PageRank 仍属核心排名系统，只是已大幅演变。本站的“鸡蛋咖啡”文章有大量外链，而面向小型咖啡馆的销售页却埋在 4 次点击之后。',
          })}
        </p>
      </Explain>
      <SectionCard title={tx({ vi: 'Nối lại website', en: 'Rewire the site', zh: '重新连接网站' })} icon={<Network className="w-5 h-5 text-[#4338CA]" />}>
        <Seg options={LINK_PRESETS.map((p) => ({ id: p.id, label: tx(p.name) }))} value={LINK_PRESETS.find((p) => p.links.length === links.length && p.links.every((x) => links.some((y) => key(x) === key(y))))?.id ?? ('' as 'broken')} onChange={(id) => setLinks(LINK_PRESETS.find((p) => p.id === id)?.links ?? START)} />
        <Verdict tone={won ? 'good' : 'warn'}>
          {won
            ? tx({ vi: `Đạt: trang bán hàng có ${p100(money.rank, 1)} PageRank, cách trang chủ ${money.depth} lần click, chỉ thêm ${added} liên kết.`, en: `Done: the sales page holds ${p100(money.rank, 1)} of PageRank, ${money.depth} clicks from home, with only ${added} new links.`, zh: `完成：销售页获得 ${p100(money.rank, 1)} 的 PageRank，距首页 ${money.depth} 次点击，仅新增 ${added} 个链接。` })
            : tx({ vi: `Nhiệm vụ: đưa trang "${name(MONEY_PAGE)}" lên ít nhất 8% PageRank, cách trang chủ tối đa 2 lần click, thêm không quá 4 liên kết. Hiện: ${p100(money.rank, 1)}, ${money.depth ?? '∞'} lần click, đã thêm ${added}.`, en: `Task: bring "${name(MONEY_PAGE)}" to at least 8% of PageRank, within 2 clicks of home, adding at most 4 links. Now: ${p100(money.rank, 1)}, ${money.depth ?? '∞'} clicks, ${added} added.`, zh: `任务：让“${name(MONEY_PAGE)}”获得至少 8% 的 PageRank，距首页不超过 2 次点击，最多新增 4 个链接。当前：${p100(money.rank, 1)}，${money.depth ?? '∞'} 次点击，已新增 ${added} 个。` })}
        </Verdict>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2.5">
            <svg viewBox="0 0 100 74" className="w-full h-auto rounded-xl border border-paper-200 dark:border-ink-800 bg-paper-50 dark:bg-ink-900" role="img" aria-label={tx({ vi: 'Sơ đồ liên kết 10 trang', en: 'Link map of 10 pages', zh: '10 个页面的链接图' })}>
              <defs>
                <marker id="se-arrow" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="2" markerHeight="2" markerUnits="userSpaceOnUse" orient="auto-start-reverse">
                  <path d="M0,0 L6,3 L0,6 z" fill="#94A3B8" />
                </marker>
              </defs>
              {links.map((x) => {
                const a = SITE_PAGES.find((p) => p.id === x[0]);
                const c = SITE_PAGES.find((p) => p.id === x[1]);
                if (!a || !c) return null;
                const d = Math.hypot(c.x - a.x, c.y - a.y);
                const r = 1.8 + 4.5 * Math.sqrt((rows.find((q) => q.id === x[1])?.rank ?? 0) / max);
                const fresh = !startKeys.has(key(x));
                return <line key={key(x)} x1={a.x} y1={a.y} x2={c.x - ((c.x - a.x) * (r + 0.6)) / d} y2={c.y - ((c.y - a.y) * (r + 0.6)) / d} stroke={fresh ? ORANGE : '#94A3B8'} strokeWidth={fresh ? 0.6 : 0.3} opacity={links.length > 60 ? 0.35 : 0.85} markerEnd="url(#se-arrow)" />;
              })}
              {SITE_PAGES.map((p) => {
                const r = rows.find((q) => q.id === p.id);
                const size = 1.8 + 4.5 * Math.sqrt((r?.rank ?? 0) / max);
                return (
                  <g key={p.id}>
                    <circle cx={p.x} cy={p.y} r={size} fill={p.id === MONEY_PAGE ? GREEN : r?.depth === null ? '#DC2626' : INDIGO} stroke="white" strokeWidth={0.4} />
                    <text x={p.x} y={p.y + size + 2.6} textAnchor="middle" className="fill-ink-800 dark:fill-paper-100" style={{ fontSize: 2.5, fontWeight: 600 }}>
                      {tx(p.name)}
                    </text>
                  </g>
                );
              })}
            </svg>
            <p className="text-[11px] text-ink-500">{tx({ vi: 'Vòng tròn càng lớn, PageRank càng cao. Xanh lá là trang bán hàng, đường cam là liên kết bạn thêm.', en: 'Bigger circles have more PageRank. Green is the sales page; orange lines are links you added.', zh: '圆越大，PageRank 越高。绿色为销售页，橙色线为你新增的链接。' })}</p>
            <div className="grid grid-cols-[1fr_1fr_auto] gap-2 items-end">
              {([[from, setFrom, tx({ vi: 'Từ trang', en: 'From', zh: '从' })], [to, setTo, tx({ vi: 'Tới trang', en: 'To', zh: '到' })]] as const).map(([v, set, label]) => (
                <label key={label} className="block space-y-1 text-xs font-semibold min-w-0">
                  {label}
                  <select className={inputCls} value={v} onChange={(e) => set(e.target.value)}>
                    {SITE_PAGES.map((p) => (
                      <option key={p.id} value={p.id}>
                        {tx(p.name)}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
              <button type="button" className={has ? btnGhost : btnPrimary} disabled={from === to} onClick={flip}>
                {has ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                {has ? tx({ vi: 'Cắt', en: 'Cut', zh: '删除' }) : tx({ vi: 'Nối', en: 'Add', zh: '添加' })}
              </button>
            </div>
          </div>
          <Panel title={tx({ vi: 'PageRank từng trang', en: 'PageRank by page', zh: '各页面 PageRank' })}>
            <HBars
              rows={[...rows].sort((a, c) => c.rank - a.rank).map((r) => ({ label: `${name(r.id)} · ${r.depth === null ? tx({ vi: 'không tới được', en: 'unreachable', zh: '无法到达' }) : `${r.depth} click`}`, value: r.rank * 100, color: r.id === MONEY_PAGE ? GREEN : BLUE, note: `${tx({ vi: 'trước', en: 'was', zh: '原' })} ${fmtNum((before.find((q) => q.id === r.id)?.rank ?? 0) * 100, 1)}%` }))}
              fmt={(v) => `${fmtNum(v, 1)}%`}
              ariaLabel={tx({ vi: 'PageRank từng trang', en: 'PageRank by page', zh: '各页面 PageRank' })}
            />
          </Panel>
        </div>
        <TryIt>{tx({ vi: 'Chọn "Trang nào cũng link tới mọi trang". Trang bán hàng vẫn trên 8%, nhưng trang Chính sách cũng mạnh gần bằng: website không còn nói trang nào quan trọng. Rồi quay lại Hiện trạng và chỉ nối từ bài được nhiều nơi liên kết nhất. Một liên kết đó đáng giá bao nhiêu?', en: 'Choose "Every page links to every page". The sales page is still above 8%, but the Policies page is almost as strong: the site no longer says what matters. Then go back to As found and link only from the most-linked post. What is that single link worth?', zh: '选择“每页链接到所有页”。销售页仍高于 8%，但政策页几乎同样强：网站不再表明哪个页面重要。再回到“现状”，只从外链最多的文章添加一个链接。这一个链接价值多少？' })}</TryIt>
      </SectionCard>
      <TriQuiz items={SE_QUIZZES.links} onPass={onPass} done={done} />
    </div>
  );
};
