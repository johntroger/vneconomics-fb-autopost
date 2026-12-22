import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, CheckCircle2, Circle, Flame, Gift, ShieldCheck, Target } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { addDays, FREEZE_EVERY, weekStart } from '../hubModels.ts';
import {
  claimDailySet,
  claimWeeklyGoal,
  DAILY_SET_NEED,
  DAILY_SET_REWARD,
  dailySetState,
  getHubQuests,
  learningDays,
  setWeeklyGoal,
  WEEKLY_GOALS,
  weeklyState,
} from '../hubService.ts';
import { claimDailyCheckin, getCheckinDates } from '../vneGameService.ts';
import { Bar, BTN, BTN_GHOST, CARD, fmtDay, Heading, type SectionProps } from './hubUi.tsx';

const WEEKS = 12;

const Calendar: React.FC<{ today: string; days: Record<string, number>; checkins: Set<string>; frozen: Set<string> }> = ({ today, days, checkins, frozen }) => {
  const start = addDays(weekStart(today), -7 * (WEEKS - 1));
  const dow = tx({ vi: ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'], en: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'], zh: ['一', '二', '三', '四', '五', '六', '日'] });
  const tone = (d: string): string => {
    const n = days[d] ?? 0;
    if (n >= 4) return 'bg-[#0f5ba0]';
    if (n >= 2) return 'bg-[#4a94d4]';
    if (n === 1) return 'bg-[#a9cdec] dark:bg-[#2b5f8c]';
    if (frozen.has(d)) return 'bg-amber-200 dark:bg-amber-900';
    if (checkins.has(d)) return 'bg-paper-300 dark:bg-ink-700';
    return 'bg-paper-200 dark:bg-ink-800';
  };
  const total = Object.keys(days).filter((d) => d >= start && d <= today).length;
  return (
    <div className="space-y-3">
      <div className="flex gap-1.5" role="img" aria-label={tx({ vi: `${total} ngày học trong ${WEEKS} tuần gần nhất`, en: `${total} study days in the last ${WEEKS} weeks`, zh: `最近 ${WEEKS} 周学习 ${total} 天` })}>
        <div className="grid grid-rows-7 gap-1 text-[10px] text-ink-500 pr-1">
          {dow.map((d) => (
            <span key={d} className="h-5 leading-5">{d}</span>
          ))}
        </div>
        <div className="grid grid-flow-col grid-rows-7 gap-1 flex-1 max-w-md">
          {Array.from({ length: WEEKS * 7 }, (_, i) => addDays(start, i)).map((d) => (
            <span key={d} title={`${fmtDay(d)}: ${days[d] ?? 0}`} className={`h-5 rounded ${d > today ? 'opacity-0' : tone(d)} ${d === today ? 'ring-2 ring-[#146EBE]' : ''}`} />
          ))}
        </div>
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-600 dark:text-ink-400">
        {[
          ['bg-[#4a94d4]', tx({ vi: 'Có học (đậm là học nhiều)', en: 'Studied (darker is more)', zh: '有学习（越深越多）' })],
          ['bg-paper-300 dark:bg-ink-700', tx({ vi: 'Chỉ điểm danh', en: 'Check-in only', zh: '仅签到' })],
          ['bg-amber-200 dark:bg-amber-900', tx({ vi: 'Dùng thẻ giữ chuỗi', en: 'Freeze card used', zh: '使用保护卡' })],
        ].map(([c, l]) => (
          <span key={l} className="inline-flex items-center gap-1.5">
            <span className={`w-3 h-3 rounded ${c}`} />
            {l}
          </span>
        ))}
      </div>
    </div>
  );
};

export const QuestsSection: React.FC<SectionProps> = ({ hub, notify }) => {
  const [, tick] = useState(0);
  const quests = getHubQuests(hub.streak, hub.today);
  const set = dailySetState(quests, hub.today);
  const days = learningDays();
  const week = weeklyState(days, hub.today);
  const toFreeze = FREEZE_EVERY - (hub.streak.current % FREEZE_EVERY);

  const checkin = () => {
    const r = claimDailyCheckin();
    notify(r.ok, r.message);
  };

  return (
    <div className="space-y-4">
      <section aria-labelledby="q-today" className={`${CARD} space-y-4`}>
        <Heading id="q-today" icon={<Gift className="w-5 h-5 text-[#146EBE]" />}>
          {tx({ vi: 'Năm việc nhỏ hôm nay', en: 'Five small things today', zh: '今天的五件小事' })}
        </Heading>
        <ul className="divide-y divide-paper-200 dark:divide-ink-800">
          {quests.map((q) => {
            const ok = q.current >= q.target;
            return (
              <li key={q.id} className="flex items-center gap-3 py-3 first:pt-0">
                {ok ? <CheckCircle2 className="w-6 h-6 shrink-0 text-emerald-600" /> : <Circle className="w-6 h-6 shrink-0 text-ink-400" />}
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-sm text-ink-950 dark:text-paper-50">
                    {q.title}
                    {q.target > 1 && <span className="ml-2 text-xs font-normal tabular-nums text-ink-600 dark:text-ink-400">{q.current}/{q.target}</span>}
                  </p>
                  <p className="text-xs text-ink-600 dark:text-ink-400">{q.hint}</p>
                </div>
                {!ok &&
                  (q.id === 'checkin' ? (
                    <button type="button" onClick={checkin} className={BTN}>
                      {tx({ vi: 'Điểm danh', en: 'Check in', zh: '签到' })}
                    </button>
                  ) : (
                    <Link to={q.to} className={BTN_GHOST}>
                      {tx({ vi: 'Bắt đầu', en: 'Go', zh: '前往' })}
                    </Link>
                  ))}
              </li>
            );
          })}
        </ul>
        <div className="rounded-xl bg-paper-100 dark:bg-ink-950 p-4 flex flex-wrap items-center gap-3">
          <div className="flex-1 min-w-[12rem] space-y-2">
            <p className="text-sm font-semibold">
              {tx({ vi: `Xong ${DAILY_SET_NEED} việc bất kỳ, nhận +${DAILY_SET_REWARD} VNE`, en: `Finish any ${DAILY_SET_NEED} for +${DAILY_SET_REWARD} VNE`, zh: `任意完成 ${DAILY_SET_NEED} 项，得 +${DAILY_SET_REWARD} VNE` })}
            </p>
            <Bar value={set.done} max={DAILY_SET_NEED} color="#047857" label={tx({ vi: 'Tiến độ bộ nhiệm vụ', en: 'Quest set progress', zh: '任务组合进度' })} />
          </div>
          <button
            type="button"
            disabled={!set.ready}
            onClick={() => {
              if (claimDailySet()) notify(true, `+${DAILY_SET_REWARD} VNE Points`);
            }}
            className={BTN}
          >
            {set.claimed ? tx({ vi: 'Đã nhận hôm nay', en: 'Claimed today', zh: '今日已领取' }) : tx({ vi: 'Nhận thưởng', en: 'Claim', zh: '领取' })}
          </button>
        </div>
      </section>

      <div className="grid lg:grid-cols-2 gap-4">
        <section aria-labelledby="q-streak" className={`${CARD} space-y-4`}>
          <Heading id="q-streak" icon={<Flame className="w-5 h-5 text-orange-600" />}>
            {tx({ vi: 'Chuỗi điểm danh', en: 'Check-in streak', zh: '签到连胜' })}
          </Heading>
          <div className="grid grid-cols-3 gap-2 text-center">
            {[
              [hub.streak.current, tx({ vi: 'ngày liên tiếp', en: 'days in a row', zh: '连续天数' })],
              [hub.streak.longest, tx({ vi: 'dài nhất', en: 'longest', zh: '最长' })],
              [hub.streak.freezes, tx({ vi: 'thẻ giữ chuỗi', en: 'freeze cards', zh: '保护卡' })],
            ].map(([n, l]) => (
              <div key={String(l)}>
                <div className="text-2xl font-bold tabular-nums">{n}</div>
                <div className="text-xs text-ink-600 dark:text-ink-400">{l}</div>
              </div>
            ))}
          </div>
          <p className="text-sm text-ink-700 dark:text-ink-400 flex gap-2">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700" />
            {tx({
              vi: `Còn ${toFreeze} ngày nữa là có thêm một thẻ. Lỡ một ngày thì thẻ tự dùng, chuỗi không mất. Giữ tối đa hai thẻ.`,
              en: `${toFreeze} more days earns another card. A missed day uses one automatically and your streak survives. You can hold two.`,
              zh: `再坚持 ${toFreeze} 天可再得一张保护卡。错过一天会自动使用，连胜不断。最多持有两张。`,
            })}
          </p>
        </section>

        <section aria-labelledby="q-week" className={`${CARD} space-y-4`}>
          <Heading id="q-week" icon={<Target className="w-5 h-5 text-[#146EBE]" />}>
            {tx({ vi: 'Mục tiêu tuần này', en: "This week's goal", zh: '本周目标' })}
          </Heading>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-labelledby="q-week">
            {WEEKLY_GOALS.map((g) => (
              <button
                key={g.days}
                type="button"
                role="radio"
                aria-checked={week.goal === g.days}
                disabled={week.claimed}
                onClick={() => {
                  setWeeklyGoal(g.days);
                  tick((n) => n + 1);
                }}
                className={`flex-1 rounded-xl border px-3 py-2 text-sm font-bold disabled:cursor-not-allowed ${week.goal === g.days ? 'border-[#146EBE] bg-[#146EBE]/10 text-[#0f5ba0] dark:text-sky-300' : 'border-paper-300 dark:border-ink-700'}`}
              >
                {g.days} {tx({ vi: 'ngày', en: 'days', zh: '天' })}
                <span className="block text-xs font-normal">+{g.reward} VNE</span>
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <Bar className="flex-1" value={week.active} max={week.goal} label={tx({ vi: 'Số ngày học trong tuần', en: 'Study days this week', zh: '本周学习天数' })} />
            <span className="text-sm font-bold tabular-nums">{week.active}/{week.goal}</span>
            <button
              type="button"
              disabled={!week.ready}
              onClick={() => {
                if (claimWeeklyGoal()) notify(true, `+${week.reward} VNE Points`);
              }}
              className={BTN}
            >
              {week.claimed ? tx({ vi: 'Đã nhận', en: 'Claimed', zh: '已领取' }) : tx({ vi: 'Nhận', en: 'Claim', zh: '领取' })}
            </button>
          </div>
          <p className="text-xs text-ink-600 dark:text-ink-400">
            {tx({ vi: 'Ngày học là ngày có làm bài thực hành, đọc hiểu, trắc nghiệm hoặc ôn thẻ. Chỉ điểm danh thì chưa tính.', en: 'A study day includes a lesson, an article, a quiz or flashcards. A check-in alone does not count.', zh: '学习日需完成课程、阅读、测验或闪卡中的任一项，仅签到不计入。' })}
          </p>
        </section>
      </div>

      <section aria-labelledby="q-cal" className={`${CARD} space-y-4`}>
        <Heading id="q-cal" icon={<CalendarDays className="w-5 h-5 text-[#146EBE]" />}>
          {tx({ vi: '12 tuần gần nhất', en: 'The last 12 weeks', zh: '最近 12 周' })}
        </Heading>
        <Calendar today={hub.today} days={days} checkins={new Set(getCheckinDates())} frozen={new Set(hub.streak.frozenDays)} />
      </section>
    </div>
  );
};
