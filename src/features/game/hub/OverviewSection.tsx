import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, CheckCircle2, ChevronDown, Compass, ExternalLink, FlaskConical, LineChart, Lightbulb, ListChecks, Coins } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { SIM_MENU_GROUPS, SIM_MENU_ITEMS } from '../../sim/simLabsService.ts';
import { DESIGN_NOTES, EARN_RULES, HUB_BASE, HUB_FAQ, LABS, TOTAL_LESSONS } from '../hubContent.ts';
import { currentPath, DAILY_SET_NEED, dailySetState, getHubQuests, lessonsDone, pathDone } from '../hubService.ts';
import { Bar, BTN, CARD, Heading, lessonRef, useLessonCatalog, type SectionProps } from './hubUi.tsx';

export const OverviewSection: React.FC<SectionProps> = ({ hub }) => {
  const cat = useLessonCatalog();
  const quests = getHubQuests(hub.streak, hub.today);
  const set = dailySetState(quests, hub.today);
  const path = currentPath(hub.labs);
  const next = path.steps.find((s) => !hub.labs[s.lab].has(s.lesson)) ?? path.steps[0];
  const nextRef = lessonRef(cat, next.lab, next.lesson);
  const done = lessonsDone(hub.labs);
  const exchanges = SIM_MENU_GROUPS[0].slugs.map((s) => SIM_MENU_ITEMS.find((m) => m.slug === s)).filter((m) => m !== undefined);

  return (
    <div className="space-y-8">
      <div className="grid lg:grid-cols-5 gap-4">
        <section aria-labelledby="hub-next" className={`${CARD} lg:col-span-3 flex flex-col gap-4`}>
          <Heading id="hub-next" icon={<Compass className="w-5 h-5 text-[#146EBE]" />}>
            {done === 0 ? tx({ vi: 'Bắt đầu từ đây', en: 'Start here', zh: '从这里开始' }) : tx({ vi: 'Học tiếp', en: 'Keep learning', zh: '继续学习' })}
          </Heading>
          <div className="flex-1 space-y-1">
            <p className="text-xs font-semibold" style={{ color: path.color }}>
              {tx(path.title)} · {pathDone(path, hub.labs)}/{path.steps.length} {tx({ vi: 'bài', en: 'lessons', zh: '课' })}
            </p>
            <p className="text-xl font-bold text-ink-950 dark:text-paper-50">{nextRef.title}</p>
            <p className="text-sm text-ink-700 dark:text-ink-400">{tx(path.goal)}</p>
          </div>
          <Bar value={pathDone(path, hub.labs)} max={path.steps.length} color={path.color} label={tx(path.title)} />
          <div className="flex flex-wrap items-center gap-3">
            <Link to={nextRef.to} className={BTN}>
              {tx({ vi: 'Vào bài học', en: 'Open the lesson', zh: '进入课程' })}
              {nextRef.minutes ? ` (${nextRef.minutes} ${tx({ vi: 'phút', en: 'min', zh: '分钟' })})` : ''}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to={`${HUB_BASE}lo-trinh/`} className="text-sm font-semibold text-[#146EBE] dark:text-sky-300 hover:underline">
              {tx({ vi: 'Chọn lộ trình khác', en: 'Choose another path', zh: '选择其他路线' })}
            </Link>
          </div>
        </section>

        <section aria-labelledby="hub-today" className={`${CARD} lg:col-span-2 space-y-3`}>
          <Heading id="hub-today" icon={<ListChecks className="w-5 h-5 text-[#146EBE]" />} right={<span className="text-sm font-bold tabular-nums">{set.done}/{quests.length}</span>}>
            {tx({ vi: 'Hôm nay', en: 'Today', zh: '今天' })}
          </Heading>
          <ul className="space-y-1.5">
            {quests.map((q) => {
              const ok = q.current >= q.target;
              return (
                <li key={q.id} className="flex items-center gap-2 text-sm">
                  <CheckCircle2 className={`w-4 h-4 shrink-0 ${ok ? 'text-emerald-600' : 'text-paper-300 dark:text-ink-700'}`} />
                  <span className={ok ? 'text-ink-500 line-through' : 'text-ink-900 dark:text-paper-100'}>{q.title}</span>
                  {q.target > 1 && <span className="ml-auto text-xs tabular-nums text-ink-500">{q.current}/{q.target}</span>}
                </li>
              );
            })}
          </ul>
          <Link to={`${HUB_BASE}nhiem-vu/`} className="inline-flex items-center gap-1 text-sm font-semibold text-[#146EBE] dark:text-sky-300 hover:underline">
            {set.claimed
              ? tx({ vi: 'Đã nhận thưởng bộ nhiệm vụ', en: 'Quest set bonus claimed', zh: '已领取任务组合奖励' })
              : set.ready
                ? tx({ vi: 'Nhận +15 VNE của hôm nay', en: "Claim today's +15 VNE", zh: '领取今日 +15 VNE' })
                : tx({ vi: `Xong ${DAILY_SET_NEED} việc để nhận +15 VNE`, en: `Finish ${DAILY_SET_NEED} for +15 VNE`, zh: `完成 ${DAILY_SET_NEED} 项得 +15 VNE` })}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </section>
      </div>

      <section aria-labelledby="hub-labs" className="space-y-3">
        <Heading
          id="hub-labs"
          icon={<FlaskConical className="w-5 h-5 text-[#146EBE]" />}
          right={<span className="text-sm text-ink-600 dark:text-ink-400 tabular-nums">{done}/{TOTAL_LESSONS} {tx({ vi: 'bài đã xong', en: 'lessons done', zh: '课已完成' })}</span>}
        >
          {tx({ vi: '11 phòng thí nghiệm', en: '11 labs', zh: '11 个实验室' })}
        </Heading>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {LABS.map((l) => {
            const n = hub.labs[l.id].size;
            return (
              <Link key={l.id} to={l.path} className={`${CARD} group space-y-2.5 hover:border-[#146EBE] transition-colors`}>
                <span className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: l.color }} />
                  <span className="font-bold text-sm text-ink-950 dark:text-paper-50 group-hover:text-[#146EBE]">{tx(l.name)}</span>
                  <span className="ml-auto text-xs tabular-nums text-ink-600 dark:text-ink-400">{n}/{l.lessons}</span>
                </span>
                <Bar value={n} max={l.lessons} color={l.color} label={tx(l.name)} />
              </Link>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="hub-ex" className="space-y-3">
        <Heading id="hub-ex" icon={<LineChart className="w-5 h-5 text-[#146EBE]" />}>
          {tx({ vi: 'Sàn mô phỏng dùng giá thật', en: 'Simulated exchanges on real prices', zh: '采用真实价格的模拟交易所' })}
        </Heading>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5">
          {exchanges.map((m) => (
            <Link key={m.slug} to={m.to} className="rounded-xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-900 px-3 py-3 text-sm font-semibold hover:border-[#146EBE] flex items-center gap-2">
              <span className="w-1 self-stretch rounded-full" style={{ background: m.accentColor }} />
              {tx({ vi: m.titleVi, en: m.titleEn, zh: m.titleZh })}
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="hub-earn" className="space-y-3">
        <Heading id="hub-earn" icon={<Coins className="w-5 h-5 text-amber-600" />}>
          {tx({ vi: 'Kiếm VNE Points bằng cách nào', en: 'How to earn VNE Points', zh: '如何获得 VNE 积分' })}
        </Heading>
        <div className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-900 divide-y divide-paper-200 dark:divide-ink-800">
          {EARN_RULES.map((r, i) => (
            <Link key={i} to={r.to} className="grid grid-cols-[1fr_auto] sm:grid-cols-[1fr_8rem_18rem] gap-x-4 px-4 py-2.5 text-sm hover:bg-paper-100 dark:hover:bg-ink-950">
              <span className="font-semibold text-ink-900 dark:text-paper-100">{tx(r.what)}</span>
              <span className="font-bold text-emerald-700 dark:text-emerald-400 text-right sm:text-left">{tx(r.reward)}</span>
              <span className="col-span-2 sm:col-span-1 text-xs sm:text-sm text-ink-600 dark:text-ink-400">{tx(r.limit)}</span>
            </Link>
          ))}
        </div>
        <p className="text-xs text-ink-600 dark:text-ink-400">
          {tx({
            vi: 'Đầu mỗi ngày, số dư dưới 100 được nạp lên 100. Tiêu điểm không làm tụt cấp vì cấp tính theo tổng điểm đã kiếm.',
            en: 'At the start of each day a balance below 100 is topped up to 100. Spending never lowers your tier, which follows lifetime points earned.',
            zh: '每天开始时，低于 100 的余额会补足到 100。消费积分不会降级，等级按累计获得积分计算。',
          })}
        </p>
      </section>

      <section aria-labelledby="hub-why" className="space-y-3">
        <Heading id="hub-why" icon={<Lightbulb className="w-5 h-5 text-amber-600" />}>
          {tx({ vi: 'Vì sao thiết kế như vậy', en: 'Why it works this way', zh: '为什么这样设计' })}
        </Heading>
        <div className="grid md:grid-cols-3 gap-3">
          {DESIGN_NOTES.map((n) => (
            <article key={n.url} className={`${CARD} space-y-2`}>
              <h3 className="font-bold text-sm">{tx(n.title)}</h3>
              <p className="text-sm text-ink-700 dark:text-ink-400">{tx(n.body)}</p>
              <a href={n.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-[#146EBE] dark:text-sky-300 hover:underline">
                {n.source} <ExternalLink className="w-3 h-3" />
              </a>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="hub-faq" className="space-y-3">
        <Heading id="hub-faq" icon={<BookOpen className="w-5 h-5 text-[#146EBE]" />}>
          {tx({ vi: 'Câu hỏi thường gặp', en: 'Frequently asked questions', zh: '常见问题' })}
        </Heading>
        <div className="space-y-2">
          {HUB_FAQ.map((f, i) => (
            <details key={i} className="group rounded-xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-900 px-4 py-3">
              <summary className="flex items-center gap-2 cursor-pointer list-none font-semibold text-sm">
                {tx(f.q)}
                <ChevronDown className="ml-auto w-4 h-4 shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <p className="pt-2 text-sm text-ink-700 dark:text-ink-400">{tx(f.a)}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
};
