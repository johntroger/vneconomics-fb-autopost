/** Tổng quan trang Luyện tập: việc nên làm tiếp, nhiệm vụ ngày, các mục, cơ sở khoa học, FAQ. */
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BarChart3, Calculator, ClipboardList, ExternalLink, Layers, Play, RotateCcw, Sun, Timer } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { getLexiconEntries } from '../../glossary/glossaryEnrichment.ts';
import { BTN, CARD } from '../../game/hub/hubUi.tsx';
import { ANSWER_POINTS_CAP, EVIDENCE, POINTS_PER_CORRECT, PRACTICE_FAQ, PRACTICE_SECTIONS, sectionPath, type PracticeSectionId } from '../practiceContent.ts';
import { dueMistakes, getPracticeHistory, getSrsMap, isSrsDue } from '../practiceEngine.ts';
import { vnDayKey } from '../../game/hubModels.ts';
import { answerPointsToday, Quests, type SectionProps } from './practiceUi.tsx';

const ICONS: Record<PracticeSectionId, React.ComponentType<{ className?: string }>> = { today: Sun, quiz: ClipboardList, problems: Calculator, cards: Layers, mistakes: RotateCcw, exam: Timer, analytics: BarChart3 };

export const OverviewSection: React.FC<SectionProps> = (p) => {
  const map = getSrsMap();
  const dueCards = getLexiconEntries(p.lang).filter((e) => isSrsDue(map[e.slug])).length;
  const due = dueMistakes().length;
  const didToday = getPracticeHistory().some((h) => vnDayKey(Date.parse(h.completedAt) || 0) === vnDayKey());
  const next: { id: PracticeSectionId; title: string; body: string; cta: string } = !didToday
    ? {
        id: 'today',
        title: tx({ vi: 'Bắt đầu bằng mười câu cho hôm nay', en: "Start with today's ten questions", zh: '从今日十题开始' }),
        body: tx({ vi: 'Trang chọn sẵn câu sai đến hạn, bài tính toán và câu mới cho bạn. Khoảng 10 phút.', en: 'Mistakes that are due, calculation problems and new questions are picked for you. About 10 minutes.', zh: '系统已为你选好到期错题、计算题与新题，约 10 分钟。' }),
        cta: tx({ vi: 'Làm phiên hôm nay', en: "Start today's session", zh: '开始今日练习' }),
      }
    : dueCards
      ? { id: 'cards', title: tx({ vi: `${dueCards} thẻ đến hạn ôn`, en: `${dueCards} card${dueCards > 1 ? 's' : ''} due for review`, zh: `${dueCards} 张卡片到期` }), body: tx({ vi: 'Ôn lúc sắp quên giúp nhớ lâu hơn ôn dồn.', en: 'Reviewing just before you forget beats cramming.', zh: '在即将遗忘时复习，比集中突击记得更久。' }), cta: tx({ vi: 'Ôn thẻ', en: 'Review cards', zh: '复习卡片' }) }
      : due
        ? { id: 'mistakes', title: tx({ vi: `${due} câu sai chờ làm lại`, en: `${due} mistake${due > 1 ? 's' : ''} to redo`, zh: `${due} 道错题待重做` }), body: tx({ vi: 'Làm đúng hai lần cách nhau 3 ngày để gỡ khỏi kho.', en: 'Two correct tries 3 days apart clear them.', zh: '间隔 3 天答对两次即可清除。' }), cta: tx({ vi: 'Làm lại câu sai', en: 'Redo mistakes', zh: '重做错题' }) }
        : { id: 'exam', title: tx({ vi: 'Xong việc hôm nay, thử một đề thi', en: "Today's work is done, try an exam", zh: '今日任务已完成，试试模拟考试' }), body: tx({ vi: 'Có tính giờ, trộn trắc nghiệm và tính toán, nộp bài mới có điểm.', en: 'Timed, mixing quiz and calculation, marked only after you submit.', zh: '限时作答，混合选择题与计算题，交卷后评分。' }), cta: tx({ vi: 'Thi thử', en: 'Take a mock exam', zh: '参加模拟考试' }) };

  return (
    <div className="space-y-8">
      <div className="grid lg:grid-cols-[1.4fr_1fr] gap-5 items-stretch">
        <section className={`${CARD} flex flex-col gap-4 justify-center`}>
          <h2 className="font-serif text-2xl font-bold">{next.title}</h2>
          <p>{next.body}</p>
          <Link to={sectionPath(next.id)} className={`${BTN} self-start`}>
            <Play className="w-4 h-4" /> {next.cta}
          </Link>
        </section>
        <section className={`${CARD} space-y-4`}>
          <h2 className="font-serif text-lg font-bold">{tx({ vi: 'Nhiệm vụ hôm nay', en: "Today's quests", zh: '今日任务' })}</h2>
          <Quests {...p} />
          <p className="text-xs text-ink-600 dark:text-ink-400">
            {tx({
              vi: `Mỗi câu đúng +${POINTS_PER_CORRECT} VNE, hôm nay đã nhận ${answerPointsToday()}/${ANSWER_POINTS_CAP}.`,
              en: `+${POINTS_PER_CORRECT} VNE per correct answer, ${answerPointsToday()}/${ANSWER_POINTS_CAP} received today.`,
              zh: `每答对一题 +${POINTS_PER_CORRECT} VNE，今日已得 ${answerPointsToday()}/${ANSWER_POINTS_CAP}。`,
            })}
          </p>
        </section>
      </div>

      <section className="space-y-4">
        <h2 className="font-serif text-xl font-bold">{tx({ vi: 'Bảy cách luyện tập', en: 'Seven ways to practise', zh: '七种练习方式' })}</h2>
        <ul className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {PRACTICE_SECTIONS.map((s) => {
            const Icon = ICONS[s.id];
            return (
              <li key={s.id} className="sm:last:col-span-2 xl:last:col-span-3">
                <Link to={sectionPath(s.id)} className={`${CARD} group h-full flex gap-4 hover:border-[#146EBE] transition-colors`}>
                  <Icon className="w-6 h-6 shrink-0 mt-0.5 text-[#146EBE] dark:text-sky-300" />
                  <span className="space-y-1">
                    <span className="block font-bold group-hover:text-[#146EBE] dark:group-hover:text-sky-300">{tx(s.title)}</span>
                    <span className="block text-sm text-ink-700 dark:text-ink-300">{tx(s.summary)}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="space-y-4">
        <h2 className="font-serif text-xl font-bold">{tx({ vi: 'Vì sao luyện theo cách này', en: 'Why practise this way', zh: '为什么这样练习' })}</h2>
        <div className="grid lg:grid-cols-3 gap-x-8 gap-y-6">
          {EVIDENCE.map((e) => (
            <div key={e.url} className="space-y-2 border-t-2 border-[#146EBE] pt-3">
              <h3 className="font-bold">{tx(e.title)}</h3>
              <p className="text-sm leading-relaxed">{tx(e.body)}</p>
              <a href={e.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-start gap-1.5 text-xs font-semibold text-[#146EBE] dark:text-sky-300 hover:underline">
                {e.source} <ExternalLink className="w-3.5 h-3.5 shrink-0 mt-px" />
              </a>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3 max-w-3xl">
        <h2 className="font-serif text-xl font-bold">{tx({ vi: 'Câu hỏi thường gặp', en: 'Frequently asked questions', zh: '常见问题' })}</h2>
        <div className="divide-y divide-paper-300 dark:divide-ink-800 border-y border-paper-300 dark:border-ink-800">
          {PRACTICE_FAQ.map((f) => (
            <details key={f.q.en} className="group py-3">
              <summary className="cursor-pointer font-semibold flex items-center justify-between gap-3 list-none">
                {tx(f.q)} <ArrowRight className="w-4 h-4 shrink-0 transition-transform group-open:rotate-90" />
              </summary>
              <p className="pt-2 text-sm leading-relaxed">{tx(f.a)}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
};
