/** Bài 7: Đấu trường 12 tháng làm trưởng phòng SEO. Ván đang chơi lưu trên trình duyệt. */
import React, { useEffect, useMemo, useState } from 'react';
import { Newspaper, RotateCcw, Trophy } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { SE_QUIZZES } from './seContent.ts';
import { T, type Tri } from './seData.ts';
import { ARENA_HOURS, ARENA_MONTHS, ARENA_SCENARIOS, arenaPosition, arenaScore, arenaStart, arenaStep, POLICIES, runPolicy, type ArenaDecision, type ArenaEvent, type ArenaScenario, type ArenaState, type PolicyId } from './seModels.ts';
import { btnGhost, btnPrimary, CompareTable, Explain, fmtNum, INDIGO, int, type LessonProps, LineChart, p100, Panel, SectionCard, Seg, Slider, Stat, Toggle, TriQuiz, TryIt, Verdict } from './seUi.tsx';

const KEY = 'vne_seo_arena_v1';

const SCENARIO_NAMES: Record<ArenaScenario, Tri> = {
  shop: T('Cửa hàng trực tuyến', 'Online shop', '网店'),
  aiwave: T('Làn sóng AI', 'AI wave', 'AI 浪潮'),
};
const EVENTS: Record<ArenaEvent, { title: Tri; body: Tri }> = {
  calm: { title: T('Tháng yên ả', 'A calm month', '平静的一月'), body: T('Không có biến động. Thời điểm tốt để xây nền.', 'Nothing unusual. A good time to build foundations.', '没有异常，适合打基础。') },
  core: { title: T('Google ra core update', 'Google releases a core update', 'Google 发布核心更新'), body: T('Chất lượng từ 60 trở lên được cộng hạng, dưới 45 bị trừ.', 'Quality of 60 or more gains rankings; below 45 loses them.', '质量达到 60 及以上排名上升，低于 45 则下降。') },
  aio: { title: T('AI Overviews phủ thêm từ khóa', 'AI Overviews cover more queries', 'AI 概览覆盖更多查询'), body: T('Thêm 15% lượt tìm có AI Overview. Nội dung chất lượng dễ được trích nên mất ít click hơn.', 'Another 15% of searches show an AI Overview. High-quality content is cited more and loses fewer clicks.', '新增 15% 的搜索出现 AI 概览。高质量内容更易被引用，点击损失更小。') },
  migration: { title: T('Công ty đổi giao diện website', 'The company relaunches the site', '公司网站改版'), body: T('Dành ít nhất 40 giờ kỹ thuật cho chuyển hướng và kiểm tra, nếu không nền tảng kỹ thuật mất 25 điểm.', 'Spend at least 40 technical hours on redirects and checks, or technical health drops 25 points.', '至少投入 40 小时技术工作处理重定向与检查，否则技术健康度下降 25 分。') },
  rival: { title: T('Đối thủ đầu tư mạnh', 'A rival invests heavily', '竞争对手加大投入'), body: T('Thứ hạng của bạn bị đẩy xuống một chút.', 'Your rankings are pushed down slightly.', '你的排名略有下滑。') },
  season: { title: T('Mùa mua sắm', 'Shopping season', '购物季'), body: T('Lượt tìm tăng 35%. Lúc này hưởng thành quả, bài mới viết chưa kịp lên hạng.', 'Searches rise 35%. This is harvest time; posts written now will not rank in time.', '搜索量上升 35%。现在是收获期，刚写的文章来不及获得排名。') },
  spam: { title: T('Google cập nhật chống spam', 'Google spam update', 'Google 反垃圾更新'), body: T('Website từng đăng hàng loạt bài AI không biên tập từ 2 tháng trở lên sẽ bị phạt.', 'Sites that mass-published unedited AI posts for 2 or more months are penalised.', '曾批量发布未编辑 AI 文章达 2 个月以上的网站将受处罚。') },
};
const POLICY_NAMES: Record<PolicyId, Tri> = {
  mass: T('Bài AI hàng loạt', 'Mass AI posts', '批量 AI 文章'),
  links: T('Chỉ lo liên kết', 'Links only', '只做外链'),
  balanced: T('Sửa nền rồi mở rộng', 'Fix foundations, then grow', '先打基础再扩张'),
};
const FIRST: ArenaDecision = { tech: 40, content: 40, quality: 40, pr: 40, mass: false };

interface Saved {
  scenario: ArenaScenario;
  decisions: ArenaDecision[];
}
const hours = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) ? Math.min(ARENA_HOURS, Math.max(0, v)) : 0);
const used = (d: ArenaDecision) => d.tech + d.content + d.quality + d.pr;

function load(): Saved {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null') as Saved | null;
    if (s && s.scenario in ARENA_SCENARIOS && Array.isArray(s.decisions)) {
      const decisions = s.decisions.slice(0, ARENA_MONTHS).map((d) => ({ tech: hours(d?.tech), content: hours(d?.content), quality: hours(d?.quality), pr: hours(d?.pr), mass: d?.mass === true }));
      if (decisions.every((d) => used(d) <= ARENA_HOURS)) return { scenario: s.scenario, decisions };
    }
  } catch {
    // dữ liệu hỏng thì chơi ván mới
  }
  return { scenario: 'shop', decisions: [] };
}
const replay = (s: Saved): ArenaState => s.decisions.reduce((st, d, m) => arenaStep(st, d, ARENA_SCENARIOS[s.scenario][m]), arenaStart());

export const ArenaLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [game, setGame] = useState<Saved>(load);
  const [d, setD] = useState<ArenaDecision>(() => game.decisions[game.decisions.length - 1] ?? FIRST);
  const st = useMemo(() => replay(game), [game]);
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(game));
    } catch {
      // bỏ qua lỗi bộ nhớ
    }
  }, [game]);
  const over = st.month >= ARENA_MONTHS;
  const event = ARENA_SCENARIOS[game.scenario][Math.min(st.month, ARENA_MONTHS - 1)];
  const score = arenaScore(st, game.scenario);
  const last = st.log[st.log.length - 1];
  const refs = useMemo(() => (Object.keys(POLICIES) as PolicyId[]).map((id) => ({ id, s: runPolicy(game.scenario, POLICIES[id]) })), [game.scenario]);
  const total = used(d);
  const restart = (scenario: ArenaScenario) => {
    setGame({ scenario, decisions: [] });
    setD(FIRST);
  };
  const run = () => setGame((g) => (g.decisions.length >= ARENA_MONTHS || total > ARENA_HOURS ? g : { ...g, decisions: [...g.decisions, d] }));
  useEffect(() => {
    onSummary(
      `SEO manager arena, scenario ${game.scenario}, month ${st.month}/${ARENA_MONTHS}. Technical ${(st.tech * 100).toFixed(0)}, topic coverage ${(st.coverage * 100).toFixed(0)}%, quality ${(st.quality * 100).toFixed(0)}, authority ${(st.authority * 100).toFixed(0)}, average position ${arenaPosition(st.rank).toFixed(1)}, AI Overview share ${(st.aioShare * 100).toFixed(0)}%, spam penalty ${(st.penalty * 100).toFixed(0)}%. ${over ? `Final score ${score.score.toFixed(0)}/100.` : ''} Decisions: ${st.log.map((r) => `M${r.month} [${r.event}] tech ${r.d.tech}h, new ${r.d.content}h${r.d.mass ? ' mass AI' : ''}, quality ${r.d.quality}h, authority ${r.d.pr}h -> ${Math.round(r.clicks)} clicks`).join('; ') || 'none'}.`,
    );
  }, [st, game.scenario, over, score.score, onSummary]);
  const line = (s: ArenaState): [number, number][] => s.log.map((r) => [r.month, r.clicks]);
  const FIELDS: { id: 'tech' | 'content' | 'quality' | 'pr'; label: string; hint: string }[] = [
    { id: 'tech', label: tx({ vi: 'Kỹ thuật', en: 'Technical', zh: '技术' }), hint: tx({ vi: 'lập chỉ mục, tốc độ, liên kết nội bộ', en: 'indexing, speed, internal links', zh: '索引、速度、内部链接' }) },
    { id: 'content', label: tx({ vi: 'Bài mới', en: 'New pages', zh: '新内容' }), hint: tx({ vi: 'phủ thêm chủ đề, kéo chất lượng xuống nếu đang dưới 65', en: 'cover more topics; lowers quality while it is below 65', zh: '覆盖更多主题；质量低于 65 时会拉低质量' }) },
    { id: 'quality', label: tx({ vi: 'Nâng cấp nội dung', en: 'Content upgrades', zh: '内容升级' }), hint: tx({ vi: 'số liệu riêng, chuyên gia, cập nhật', en: 'original data, experts, refreshes', zh: '独家数据、专家、更新' }) },
    { id: 'pr', label: tx({ vi: 'Uy tín', en: 'Authority', zh: '权威' }), hint: tx({ vi: 'báo chí, đối tác, được nhắc tên thật', en: 'press, partners, genuine mentions', zh: '媒体、合作、真实提及' }) },
  ];
  return (
    <div className="space-y-4">
      <Explain title={tx({ vi: '160 giờ mỗi tháng, chia thế nào?', en: '160 hours a month: how do you split them?', zh: '每月 160 小时，如何分配？' })}>
        <p>
          {tx({
            vi: 'Kỹ thuật, chất lượng và uy tín nhân với nhau, nên một mặt quá yếu sẽ kéo cả website xuống. Thứ hạng chỉ đuổi theo nền tảng dần dần, việc làm hôm nay vài tháng sau mới thấy. Điểm cuối năm gồm click ba tháng cuối (60), tổng click cả năm (25) và chất lượng nội dung còn lại (15).',
            en: 'Technical health, quality and authority multiply, so one weak side drags the whole site down. Rankings catch up gradually: today’s work shows months later. The final score combines clicks in the last three months (60), total clicks (25) and remaining content quality (15).',
            zh: '技术、质量与权威相乘，任何一项过弱都会拖累全站。排名逐步追赶基础，今天的工作几个月后才见效。最终得分包括最后三个月点击（60）、全年点击（25）与剩余内容质量（15）。',
          })}
        </p>
      </Explain>
      <SectionCard
        title={tx({ vi: 'Bàn điều hành SEO', en: 'SEO control desk', zh: 'SEO 控制台' })}
        icon={<Trophy className="w-5 h-5 text-[#4338CA]" />}
        right={
          <button type="button" className={btnGhost} onClick={() => restart(game.scenario)}>
            <RotateCcw className="w-3.5 h-3.5" /> {tx({ vi: 'Chơi lại', en: 'Restart', zh: '重新开始' })}
          </button>
        }
      >
        <div className="flex flex-wrap items-center gap-2">
          <Seg options={(Object.keys(ARENA_SCENARIOS) as ArenaScenario[]).map((id) => ({ id, label: tx(SCENARIO_NAMES[id]) }))} value={game.scenario} onChange={restart} />
          <span className="text-[11px] text-ink-500">{tx({ vi: 'Đổi kịch bản sẽ bắt đầu ván mới.', en: 'Changing the scenario starts a new game.', zh: '切换情景将开始新的一局。' })}</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-2">
          <Stat label={tx({ vi: 'Tháng', en: 'Month', zh: '月份' })} value={`${Math.min(st.month + (over ? 0 : 1), ARENA_MONTHS)}/${ARENA_MONTHS}`} />
          <Stat label={tx({ vi: 'Click tháng trước', en: 'Last month’s clicks', zh: '上月点击' })} value={last ? int(last.clicks) : '—'} />
          <Stat label={tx({ vi: 'Vị trí', en: 'Position', zh: '排名' })} value={fmtNum(arenaPosition(st.rank), 1)} />
          <Stat label={tx({ vi: 'Kỹ thuật', en: 'Technical', zh: '技术' })} value={`${fmtNum(st.tech * 100, 0)}/100`} />
          <Stat label={tx({ vi: 'Phủ chủ đề', en: 'Coverage', zh: '主题覆盖' })} value={p100(st.coverage)} />
          <Stat label={tx({ vi: 'Chất lượng', en: 'Quality', zh: '质量' })} value={`${fmtNum(st.quality * 100, 0)}/100`} tone={st.quality < 0.45 ? 'bad' : st.quality >= 0.6 ? 'good' : 'default'} />
          <Stat label={tx({ vi: 'Uy tín', en: 'Authority', zh: '权威' })} value={`${fmtNum(st.authority * 100, 0)}/100`} />
          <Stat label="AI Overviews" value={p100(st.aioShare)} hint={st.penalty > 0.01 ? tx({ vi: `phạt spam −${p100(st.penalty)}`, en: `spam penalty −${p100(st.penalty)}`, zh: `垃圾处罚 −${p100(st.penalty)}` }) : undefined} />
        </div>
        {!over ? (
          <>
            <div className="rounded-xl border border-indigo-200 dark:border-indigo-900 bg-indigo-50 dark:bg-indigo-950/40 p-3 flex gap-2.5">
              <Newspaper className="w-5 h-5 shrink-0 text-[#4338CA] dark:text-indigo-300" />
              <div className="text-sm">
                <p className="font-bold">
                  {tx({ vi: `Tháng ${st.month + 1}:`, en: `Month ${st.month + 1}:`, zh: `第 ${st.month + 1} 月：` })} {tx(EVENTS[event].title)}
                </p>
                <p className="text-ink-700 dark:text-ink-300">{tx(EVENTS[event].body)}</p>
              </div>
            </div>
            <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-2">
              {FIELDS.map((f) => (
                <Slider key={f.id} label={f.label} hint={f.hint} value={d[f.id]} min={0} max={ARENA_HOURS} step={5} onChange={(v) => setD({ ...d, [f.id]: v })} display={`${d[f.id]} ${tx({ vi: 'giờ', en: 'h', zh: '小时' })}`} />
              ))}
            </div>
            <Toggle checked={d.mass} onChange={(v) => setD({ ...d, mass: v })} label={tx({ vi: 'Đăng hàng loạt bài AI không biên tập', en: 'Mass-publish unedited AI posts', zh: '批量发布未编辑的 AI 文章' })} hint={tx({ vi: 'Phủ chủ đề nhanh gấp 2,5 lần, chất lượng giảm theo số giờ viết bài mới.', en: 'Covers topics 2.5 times faster; quality falls with every hour of new pages.', zh: '主题覆盖速度提高到 2.5 倍，但质量随新内容工时下降。' })} />
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" className={btnPrimary} onClick={run} disabled={total > ARENA_HOURS}>
                {tx({ vi: `Chạy tháng ${st.month + 1}`, en: `Run month ${st.month + 1}`, zh: `运行第 ${st.month + 1} 月` })}
              </button>
              <span className={`text-xs font-semibold tabular-nums ${total > ARENA_HOURS ? 'text-red-600' : 'text-ink-600 dark:text-ink-400'}`}>
                {total > ARENA_HOURS
                  ? tx({ vi: `Vượt ${total - ARENA_HOURS} giờ, hãy bớt lại`, en: `${total - ARENA_HOURS} hours over, trim somewhere`, zh: `超出 ${total - ARENA_HOURS} 小时，请减少` })
                  : tx({ vi: `Đã chia ${total}/${ARENA_HOURS} giờ`, en: `${total}/${ARENA_HOURS} hours assigned`, zh: `已分配 ${total}/${ARENA_HOURS} 小时` })}
              </span>
            </div>
          </>
        ) : (
          <Verdict tone={score.score >= 75 ? 'good' : 'warn'}>{tx({ vi: `Hết 12 tháng: ${fmtNum(score.score, 0)}/100 điểm. Ba tháng cuối trung bình ${int(score.late)} click, cả năm ${int(score.total)} click.`, en: `12 months done: ${fmtNum(score.score, 0)}/100 points. The last three months averaged ${int(score.late)} clicks; ${int(score.total)} for the year.`, zh: `12 个月结束：${fmtNum(score.score, 0)}/100 分。最后三个月平均 ${int(score.late)} 次点击，全年 ${int(score.total)} 次。` })}</Verdict>
        )}
        {over && (
          <Panel title={tx({ vi: 'So với ba chiến lược mẫu, cùng kịch bản', en: 'Versus three sample strategies, same scenario', zh: '与同情景的三种示例策略比较' })}>
            <CompareTable
              strongCol={1}
              head={[tx({ vi: 'Chiến lược', en: 'Strategy', zh: '策略' }), tx({ vi: 'Điểm', en: 'Score', zh: '得分' }), tx({ vi: 'Click/tháng cuối năm', en: 'Clicks/month at year-end', zh: '年末月点击' }), tx({ vi: 'Cả năm', en: 'Full year', zh: '全年' }), tx({ vi: 'Vị trí', en: 'Position', zh: '排名' })]}
              rows={[{ name: tx({ vi: 'Của bạn', en: 'You', zh: '你' }), s: st }, ...refs.map((x) => ({ name: tx(POLICY_NAMES[x.id]), s: x.s }))].map(({ name, s }) => {
                const c = arenaScore(s, game.scenario);
                return [name, fmtNum(c.score, 0), int(c.late), int(c.total), fmtNum(arenaPosition(s.rank), 1)];
              })}
            />
          </Panel>
        )}
        {st.log.length > 1 && (
          <Panel title={tx({ vi: 'Click mỗi tháng', en: 'Clicks per month', zh: '每月点击' })}>
            <LineChart
              series={[
                { points: line(st), color: INDIGO, label: tx({ vi: 'Của bạn', en: 'You', zh: '你' }) },
                ...(over ? [{ points: line(refs[2].s), color: '#94A3B8', dashed: true, label: tx(POLICY_NAMES.balanced) }, { points: line(refs[0].s), color: '#DC2626', dashed: true, label: tx(POLICY_NAMES.mass) }] : []),
              ]}
              yMin={0}
              xFmt={(v) => fmtNum(v, 0)}
              yFmt={(v) => int(v)}
              height={200}
              ariaLabel={tx({ vi: 'Click theo tháng', en: 'Clicks by month', zh: '各月点击' })}
            />
          </Panel>
        )}
        {st.log.length > 0 && (
          <CompareTable
            head={[tx({ vi: 'Tháng', en: 'Month', zh: '月份' }), tx({ vi: 'Sự kiện', en: 'Event', zh: '事件' }), ...FIELDS.map((f) => f.label), 'Click', tx({ vi: 'Vị trí', en: 'Position', zh: '排名' })]}
            rows={st.log.map((r) => [r.month, tx(EVENTS[r.event].title), r.d.tech, `${r.d.content}${r.d.mass ? ' (AI)' : ''}`, r.d.quality, r.d.pr, int(r.clicks), fmtNum(r.position, 1)])}
          />
        )}
        <TryIt>{tx({ vi: 'Chơi thử kiểu đăng bài AI hàng loạt: hai tháng đầu click tăng nhanh nhất, rồi core update và đợt chống spam kéo xuống. Chia đều 40 giờ mỗi việc cả năm chỉ được khoảng 66 đến 70 điểm. Tìm cách vượt 75: tháng nào nên xây nền, tháng nào nên dồn vào bài mới?', en: 'Try mass AI posting: clicks grow fastest in the first two months, then the core and spam updates pull them down. An even 40-hour split all year scores only about 66 to 70. Aim above 75: which months are for foundations, and when should you pour hours into new pages?', zh: '试试批量 AI 发文：前两个月点击增长最快，随后核心更新与反垃圾更新将其拉低。全年平均每项 40 小时只能得约 66 至 70 分。争取超过 75 分：哪些月份打基础，哪些月份集中写新内容？' })}</TryIt>
      </SectionCard>
      <TriQuiz items={SE_QUIZZES.arena} onPass={onPass} done={done} />
    </div>
  );
};
