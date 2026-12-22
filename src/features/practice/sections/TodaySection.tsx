/** Phiên hôm nay: trang tự chọn 10 câu. */
import React, { useState } from 'react';
import { Play } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { BTN, CARD } from '../../game/hub/hubUi.tsx';
import { buildTodaySession, dueMistakes, getAttempts, weakDomains, type PracticeQuestion } from '../practiceEngine.ts';
import { newSeed } from '../practiceModels.ts';
import { SessionRunner } from './SessionRunner.tsx';
import { domainName, Quests, type SectionProps } from './practiceUi.tsx';

export const TodaySection: React.FC<SectionProps> = (p) => {
  const [run, setRun] = useState<{ n: number; list: PracticeQuestion[] } | null>(null);
  const start = () => setRun({ n: (run?.n ?? 0) + 1, list: buildTodaySession([...p.bank, ...p.articles], p.lang, newSeed()) });
  if (run) {
    return <SessionRunner key={run.n} {...p} questions={run.list} domain="all" reason="Practice: today's session" again={{ label: tx({ vi: 'Làm phiên nữa', en: 'Another session', zh: '再来一组' }), run: start }} onExit={() => setRun(null)} />;
  }
  const due = Math.min(4, dueMistakes().length);
  const weak = weakDomains(getAttempts()).slice(0, 2);
  const mix = [
    { n: due, what: tx({ vi: 'câu sai đến hạn làm lại', en: 'mistakes due for another try', zh: '道到期错题' }) },
    { n: 3, what: tx({ vi: 'bài tính toán với số mới', en: 'calculation problems with new numbers', zh: '道新数字计算题' }) },
    {
      n: 7 - due,
      what: weak.length
        ? `${tx({ vi: 'câu lý thuyết, ưu tiên', en: 'concept questions, favouring', zh: '道概念题，侧重' })} ${weak.map(domainName).join(', ')}`
        : tx({ vi: 'câu lý thuyết chưa gặp, trải đều 5 lĩnh vực', en: 'concept questions you have not seen, spread over 5 fields', zh: '道未做过的概念题，覆盖 5 个领域' }),
    },
  ].filter((x) => x.n > 0);
  return (
    <div className="grid lg:grid-cols-[1.4fr_1fr] gap-5 items-start">
      <section className={`${CARD} space-y-5`}>
        <h2 className="font-serif text-xl font-bold">{tx({ vi: 'Mười câu cho hôm nay', en: 'Ten questions for today', zh: '今日十题' })}</h2>
        <ul className="space-y-3">
          {mix.map((m) => (
            <li key={m.what} className="flex items-baseline gap-3">
              <span className="text-2xl font-bold tabular-nums w-7 text-right text-[#146EBE] dark:text-sky-300">{m.n}</span>
              <span className="text-sm sm:text-base">{m.what}</span>
            </li>
          ))}
        </ul>
        <button type="button" onClick={start} className={BTN}>
          <Play className="w-4 h-4" /> {tx({ vi: 'Bắt đầu, khoảng 10 phút', en: 'Start, about 10 minutes', zh: '开始，约 10 分钟' })}
        </button>
        <p className="hidden lg:block text-xs text-ink-600 dark:text-ink-400">{tx({ vi: 'Phím tắt: 1–5 chọn phương án; Q, W, E trả lời theo mức tự tin; Enter sang câu tiếp.', en: 'Shortcuts: 1–5 pick an option; Q, W, E answer by confidence; Enter for the next question.', zh: '快捷键：1–5 选择选项；Q、W、E 按自信度作答；Enter 进入下一题。' })}</p>
      </section>
      <section className={`${CARD} space-y-4`}>
        <h2 className="font-serif text-lg font-bold">{tx({ vi: 'Nhiệm vụ hôm nay', en: "Today's quests", zh: '今日任务' })}</h2>
        <Quests {...p} />
      </section>
    </div>
  );
};
