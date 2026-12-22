/** Bài 8: trò chơi 4 tuần bảo vệ gia đình. Ván đang chơi lưu trên trình duyệt. */
import React, { useEffect, useMemo, useState } from 'react';
import { Home, Phone, RotateCcw } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { SA_QUIZZES } from './saContent.ts';
import { ATTACK_TEXT, CALL_TEXT, MEASURE_TEXT, MEMBER_NAMES, SCENARIO_TEXT } from './saData.ts';
import { type BotId, type CallChoice, CALLS, GAME_WEEKS, type GameState, gameScore, type Hours, KEEP, MEASURES, newGame, PASS_SCORE, playBot, playWeek, type ScenarioId, undefended, WEEK_HOURS } from './saModels.ts';
import { Assumption, btnGhost, btnPrimary, Choice, CompareTable, Explain, fmtNum, HBars, ICON, type LessonProps, money, Note, p100, SectionCard, Seg, Stat, t3, TriQuiz, TryIt } from './saUi.tsx';

const KEY = 'vne_safety_family_v1';
interface Saved {
  id: ScenarioId;
  plays: { hours: Hours; call: CallChoice }[];
}
const load = (): Saved => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || 'null') as Saved | null;
    if (v && (v.id === 'autumn' || v.id === 'tet') && Array.isArray(v.plays)) {
      const plays = v.plays.slice(0, GAME_WEEKS).map((p) => ({
        hours: Object.fromEntries(MEASURES.map((m) => [m, Math.min(WEEK_HOURS, Math.max(0, Number(p?.hours?.[m]) || 0))])) as Hours,
        call: (['pay', 'verify', 'refuse'] as const).find((c) => c === p?.call) ?? 'verify',
      }));
      return { id: v.id, plays };
    }
  } catch {
    // dữ liệu hỏng thì chơi ván mới
  }
  return { id: 'autumn', plays: [] };
};
const replay = (g: Saved): GameState => g.plays.reduce((s, p) => playWeek(s, p.hours, p.call), newGame(g.id));

export const FamilyLesson: React.FC<LessonProps> = ({ done, onPass, onSummary }) => {
  const [g, setG] = useState<Saved>(load);
  const [hours, setHours] = useState<Hours>({});
  const [call, setCall] = useState<CallChoice | null>(null);
  const s = useMemo(() => replay(g), [g]);
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(g));
    } catch {
      // bỏ qua lỗi bộ nhớ
    }
  }, [g]);
  const over = s.week > GAME_WEEKS;
  const used = MEASURES.reduce((t, m) => t + (hours[m] ?? 0), 0);
  const left = WEEK_HOURS - used;
  const score = gameScore(s);
  const bots = useMemo(() => (over ? (['none', 'even', 'planner'] as BotId[]).map((id) => ({ id, s: playBot(id, g.id) })) : []), [over, g.id]);
  const now = CALLS.find((c) => c.week === s.week);
  const last = s.log[s.log.length - 1];
  const lastCall = last && CALLS.find((c) => c.week === last.week);
  const names: Record<BotId, string> = { none: t3('Không chuẩn bị, ai xin cũng chuyển', 'No preparation, pays everyone', '毫无准备，谁要都给'), even: t3('Chia đều giờ, từ chối tất cả', 'Splits time evenly, refuses everyone', '平均分配时间，一律拒绝'), planner: t3('Tính trước từng tuần, luôn kiểm tra', 'Plans each week, always verifies', '逐周规划，总是核实') };
  const restart = (id: ScenarioId) => {
    setG({ id, plays: [] });
    setHours({});
    setCall(null);
  };
  const add = (m: (typeof MEASURES)[number], d: number) => setHours((h) => ({ ...h, [m]: Math.max(0, (h[m] ?? 0) + d) }));
  const run = () => {
    if (!call) return;
    setG((x) => (x.plays.length >= GAME_WEEKS ? x : { ...x, plays: [...x.plays, { hours, call }] }));
    setHours({});
    setCall(null);
  };

  useEffect(() => {
    onSummary(`Family defence game, scenario ${g.id}, week ${Math.min(s.week, GAME_WEEKS)}/${GAME_WEEKS}, expected loss so far ${(s.loss / 1e6).toFixed(1)}M VND of ${(undefended(g.id) / 1e6).toFixed(0)}M if undefended. ${over ? `Final score ${score}/100 (pass ${PASS_SCORE}).` : ''} Weeks: ${g.plays.map((p, i) => `W${i + 1} ${MEASURES.filter((m) => p.hours[m]).map((m) => `${m} ${p.hours[m]}h`).join(', ') || 'no training'}; call: ${p.call}`).join(' | ') || 'none'}.`);
  }, [s, g, over, score, onSummary]);

  return (
    <div className="space-y-4">
      <Explain title={t3('Sáu giờ mỗi tuần cho cả nhà', 'Six hours a week for the whole family', '每周六小时，守护全家')}>
        <p>{t3(`Thói quen cần được nhắc: qua mỗi tuần chỉ còn ${p100(KEEP)}. Giờ đầu cho một việc đáng giá hơn giờ thứ ba. Nghĩ xem ai trong nhà đang bị nhắm tới, và khoản nào lớn nhất. Đạt từ ${PASS_SCORE} điểm.`, `Habits need reminders: each week only ${p100(KEEP)} carries over. The first hour on something is worth more than the third. Think about who is being targeted and which loss is largest. Pass mark: ${PASS_SCORE}.`, `习惯需要提醒：每周只保留 ${p100(KEEP)}。同一件事的第一小时比第三小时更有价值。想想家中谁会被盯上、哪笔损失最大。${PASS_SCORE} 分及格。`)}</p>
      </Explain>
      <SectionCard title={over ? t3('Kết quả bốn tuần', 'Four weeks later', '四周结果') : t3(`Tuần ${s.week}/${GAME_WEEKS}`, `Week ${s.week} of ${GAME_WEEKS}`, `第 ${s.week}/${GAME_WEEKS} 周`)} icon={<Home className={ICON} />} right={<button type="button" className={btnGhost} onClick={() => restart(g.id)}><RotateCcw className="w-3.5 h-3.5" /> {t3('Chơi lại', 'Restart', '重玩')}</button>}>
        <div className="flex flex-wrap items-center gap-2">
          <Seg<ScenarioId> value={g.id} onChange={restart} options={(['autumn', 'tet'] as const).map((id) => ({ id, label: tx(SCENARIO_TEXT[id]) }))} />
          <span className="text-[11px] text-ink-500">{t3('Đổi kịch bản sẽ bắt đầu ván mới.', 'Changing the scenario starts a new game.', '切换情景将开始新的一局。')}</span>
        </div>
        {last && lastCall && (
          <div className="rounded-xl border border-paper-300 dark:border-ink-700 p-3.5 space-y-2 text-sm">
            <p className="font-bold">{t3(`Tuần ${last.week} đã xảy ra gì?`, `What happened in week ${last.week}?`, `第 ${last.week} 周发生了什么？`)}</p>
            <ul className="space-y-1">
              {last.hits.map((h) => (
                <li key={h.id + h.who}>
                  <b>{tx(MEMBER_NAMES[h.who])}</b>: {tx(ATTACK_TEXT[h.id])}. {t3(`Khả năng mắc bẫy ${p100(h.risk)}, thiệt hại bình quân ${money(Math.round(h.loss / 1e5) * 1e5)}.`, `Chance of falling for it ${p100(h.risk)}, average loss ${money(Math.round(h.loss / 1e5) * 1e5)}.`, `上当概率 ${p100(h.risk)}，平均损失 ${money(Math.round(h.loss / 1e5) * 1e5)}。`)}
                </li>
              ))}
              <li><b>{t3('Lời xin tiền', 'The money request', '要钱的请求')}</b>: {tx(CALL_TEXT[lastCall.id].truth)} {last.callLoss > 0 ? t3(`Bạn mất ${money(last.callLoss)}.`, `It cost you ${money(last.callLoss)}.`, `你损失了 ${money(last.callLoss)}。`) : t3('Bạn xử lý đúng.', 'You handled it well.', '你处理得当。')}</li>
            </ul>
          </div>
        )}
        {!over && now ? (
          <>
            <div className="flex items-center gap-2 text-sm font-bold">
              {t3('Chia giờ tuần này', 'Spend this week’s hours', '分配本周时间')}
              <span className={`ml-auto tabular-nums ${left === 0 ? 'text-emerald-700 dark:text-emerald-400' : ''}`}>{t3(`còn ${left} giờ`, `${left} h left`, `剩 ${left} 小时`)}</span>
            </div>
            <ul className="grid lg:grid-cols-2 gap-2">
              {MEASURES.map((m) => (
                <li key={m} className="flex items-center gap-2 rounded-xl border border-paper-300 dark:border-ink-700 px-3 py-2.5">
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold">{tx(MEASURE_TEXT[m].name)}</span>
                    <span className="block text-xs text-ink-500">{tx(MEASURE_TEXT[m].how)}</span>
                    <span className="block text-xs text-ink-600 dark:text-ink-400">{t3('Mức sẵn sàng', 'Readiness', '准备程度')} {p100(s.level[m] * (s.week > 1 ? KEEP : 1))}</span>
                  </span>
                  <button type="button" className={`${btnGhost} w-9 h-9 !p-0`} disabled={!hours[m]} onClick={() => add(m, -1)} aria-label={t3(`Bớt giờ: ${tx(MEASURE_TEXT[m].name)}`, `Less time: ${tx(MEASURE_TEXT[m].name)}`, `减少时间：${tx(MEASURE_TEXT[m].name)}`)}>−</button>
                  <span className="w-5 text-center font-bold tabular-nums">{hours[m] ?? 0}</span>
                  <button type="button" className={`${btnGhost} w-9 h-9 !p-0`} disabled={left <= 0} onClick={() => add(m, 1)} aria-label={t3(`Thêm giờ: ${tx(MEASURE_TEXT[m].name)}`, `More time: ${tx(MEASURE_TEXT[m].name)}`, `增加时间：${tx(MEASURE_TEXT[m].name)}`)}>+</button>
                </li>
              ))}
            </ul>
            <div className="rounded-xl bg-paper-100 dark:bg-ink-900 p-3.5 space-y-3">
              <p className="text-sm flex gap-2"><Phone className="w-4 h-4 shrink-0 mt-0.5" /> <span><b>{t3('Giữa tuần:', 'Midweek:', '周中：')}</b> {tx(CALL_TEXT[now.id].ask)}</span></p>
              <div className="grid sm:grid-cols-3 gap-2">
                <Choice active={call === 'pay'} onClick={() => setCall('pay')}>{t3('Chuyển ngay', 'Pay at once', '立即转账')}</Choice>
                <Choice active={call === 'verify'} onClick={() => setCall('verify')}>{t3('Tự gọi lại số đã lưu để hỏi', 'Call back on a saved number', '拨打已保存的号码核实')}</Choice>
                <Choice active={call === 'refuse'} onClick={() => setCall('refuse')}>{t3('Từ chối, chặn luôn', 'Refuse and block', '拒绝并拉黑')}</Choice>
              </div>
            </div>
            <button type="button" className={btnPrimary} disabled={!call} onClick={run}>{call ? t3(`Sống qua tuần ${s.week}`, `Live through week ${s.week}`, `度过第 ${s.week} 周`) : t3('Chọn cách trả lời trước đã', 'Choose a reply first', '请先选择回应')}</button>
          </>
        ) : (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-2">
              <Stat label={t3('Điểm', 'Score', '得分')} value={`${score}/100`} tone={score >= PASS_SCORE ? 'good' : 'bad'} />
              <Stat label={t3('Thiệt hại dự kiến', 'Expected loss', '预期损失')} value={money(s.loss)} />
              <Stat label={t3('Nếu không chuẩn bị gì', 'With no preparation', '若毫无准备')} value={money(undefended(g.id))} />
            </div>
            <Note tone={score >= PASS_SCORE ? 'good' : 'info'}>{score >= PASS_SCORE ? t3('Đạt. Gia đình này khó bị lừa hơn nhiều so với bốn tuần trước.', 'Passed. This family is far harder to scam than four weeks ago.', '通过。这个家庭比四周前难骗得多。') : t3('Chưa đạt. Xem khoản nào mất nhiều nhất, rồi dồn giờ cho việc chặn được khoản đó từ trước tuần nó xảy ra.', 'Not yet. Find the largest loss and put hours into what blocks it before that week arrives.', '未通过。找出最大的损失，并在它发生之前把时间投入能阻止它的措施。')}</Note>
            <HBars rows={s.log.flatMap((l) => l.hits.map((h) => ({ label: `${t3('T', 'W', '周')}${l.week} · ${tx(ATTACK_TEXT[h.id])}`, value: h.loss / 1e6, color: '#DC2626' }))).sort((a, b) => b.value - a.value)} fmt={(v) => fmtNum(v, 1)} ariaLabel={t3('Thiệt hại theo từng vụ, triệu đồng', 'Loss by attack, million VND', '各次攻击损失，百万盾')} />
            <p className="text-[11px] text-ink-500">{t3('Đơn vị: triệu đồng.', 'Unit: million VND.', '单位：百万盾。')}</p>
            <CompareTable head={[t3('Cách chơi', 'Player', '玩家'), t3('Điểm', 'Score', '得分'), t3('Thiệt hại', 'Loss', '损失')]} rows={[[t3('Bạn', 'You', '你'), fmtNum(score, 0), money(s.loss)], ...bots.map((b) => [names[b.id], fmtNum(gameScore(b.s), 0), money(b.s.loss)])]} strongCol={1} />
          </>
        )}
        <Assumption>{t3('Mức hiệu quả của từng việc và khả năng mắc bẫy là giả định để so sánh lựa chọn. Thiệt hại tính theo giá trị kỳ vọng nên không có may rủi: cùng lựa chọn luôn ra cùng điểm.', 'The effect of each measure and the chance of falling for a scam are assumptions for comparing choices. Losses are expected values, so there is no luck: the same choices always give the same score.', '各措施的效果与上当概率为便于比较的假设。损失按期望值计算，没有运气成分：相同选择总得相同分数。')}</Assumption>
        <TryIt>{t3('Chơi một ván từ chối tất cả lời xin tiền, rồi một ván luôn gọi lại để kiểm tra. Khác nhau bao nhiêu điểm?', 'Play once refusing every request, then once always calling back to check. How many points apart?', '先玩一局全部拒绝，再玩一局总是回拨核实。相差多少分？')}</TryIt>
      </SectionCard>
      <TriQuiz items={SA_QUIZZES.family} onPass={onPass} done={done} />
    </div>
  );
};
