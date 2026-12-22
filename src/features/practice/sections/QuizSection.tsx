/** Trắc nghiệm tự chọn: lĩnh vực, độ khó, nguồn câu, hoặc lượt tốc độ 60 giây. */
import React, { useMemo, useState } from 'react';
import { Play, Timer } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { BTN, BTN_GHOST, CARD, fmt } from '../../game/hub/hubUi.tsx';
import type { CoreDomain } from '../practiceContent.ts';
import { buildQuizSession, coreDomainOf, correctSet, lastSeenMap, type PracticeQuestion, type QuizFilter } from '../practiceEngine.ts';
import { newSeed } from '../practiceModels.ts';
import { SessionRunner } from './SessionRunner.tsx';
import { Choice, domainOptions, levelName, type SectionProps } from './practiceUi.tsx';

export const QuizSection: React.FC<SectionProps> = (p) => {
  const [domain, setDomain] = useState<'all' | CoreDomain>('all');
  const [level, setLevel] = useState<QuizFilter['level']>(0);
  const [source, setSource] = useState<QuizFilter['source']>(p.lang === 'zh' ? 'glossary' : 'all');
  const [run, setRun] = useState<{ n: number; blitz: boolean; list: PracticeQuestion[] } | null>(null);

  const all = useMemo(() => [...p.bank, ...p.articles], [p.bank, p.articles]);
  const filter: QuizFilter = { domain, source, level: source === 'article' ? 0 : level };
  const pool = all.filter((q) => (domain === 'all' || coreDomainOf(q.domain) === domain) && (source === 'all' || q.sourceType === source) && (!filter.level || q.level === filter.level));
  const single = pool.filter((q) => correctSet(q).length === 1);

  const start = (blitz: boolean) => setRun({ n: (run?.n ?? 0) + 1, blitz, list: buildQuizSession(blitz ? single : pool, filter, blitz ? 40 : 10, newSeed(), lastSeenMap()) });
  if (run) {
    return (
      <SessionRunner
        key={run.n}
        {...p}
        questions={run.list}
        blitz={run.blitz}
        domain={domain}
        reason={run.blitz ? 'Practice: 60s sprint' : 'Practice: quiz'}
        again={{ label: tx({ vi: 'Làm lượt mới', en: 'New round', zh: '再来一轮' }), run: () => start(run.blitz) }}
        onExit={() => setRun(null)}
      />
    );
  }
  return (
    <section className={`${CARD} space-y-5`}>
      <Choice label={tx({ vi: 'Lĩnh vực', en: 'Field', zh: '领域' })} value={domain} options={domainOptions()} onChange={setDomain} />
      <Choice
        label={tx({ vi: 'Nguồn câu hỏi', en: 'Source', zh: '题目来源' })}
        value={source}
        options={[
          { v: 'all', label: tx({ vi: 'Cả hai', en: 'Both', zh: '全部' }) },
          { v: 'glossary', label: tx({ vi: 'Biên soạn', en: 'Written for this page', zh: '专门编写' }) },
          { v: 'article', label: tx({ vi: 'Từ bài viết', en: 'From articles', zh: '来自文章' }) },
        ]}
        onChange={setSource}
      />
      {source !== 'article' && (
        <Choice
          label={tx({ vi: 'Độ khó', en: 'Level', zh: '难度' })}
          value={level}
          options={([0, 1, 2, 3] as const).map((v) => ({ v, label: v ? levelName(v) : tx({ vi: 'Mọi mức', en: 'Any', zh: '不限' }) }))}
          onChange={setLevel}
        />
      )}
      {p.lang === 'zh' && source !== 'glossary' && <p className="text-sm text-amber-800 dark:text-amber-300">文章题目目前只有英文版（English）。</p>}
      <p className="text-sm">
        {pool.length
          ? tx({ vi: `${fmt(pool.length)} câu phù hợp. Câu chưa gặp được đưa ra trước.`, en: `${fmt(pool.length)} questions match. Ones you have not seen come first.`, zh: `共有 ${fmt(pool.length)} 题符合条件，未做过的优先。` })
          : tx({ vi: 'Chưa có câu nào khớp. Hãy nới độ khó hoặc đổi nguồn.', en: 'No questions match. Try another level or source.', zh: '没有符合条件的题目，请调整难度或来源。' })}
      </p>
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={!pool.length} onClick={() => start(false)} className={BTN}>
          <Play className="w-4 h-4" /> {tx({ vi: `Làm ${Math.min(10, pool.length)} câu`, en: `Start ${Math.min(10, pool.length)} questions`, zh: `开始 ${Math.min(10, pool.length)} 题` })}
        </button>
        <button type="button" disabled={!single.length} onClick={() => start(true)} className={BTN_GHOST}>
          <Timer className="w-4 h-4" /> {tx({ vi: 'Tốc độ 60 giây', en: '60-second sprint', zh: '60 秒速答' })}
        </button>
      </div>
      <p className="text-xs text-ink-600 dark:text-ink-400">{tx({ vi: 'Ở lượt tốc độ, bấm phương án là trả lời ngay, không hỏi mức tự tin và chỉ gồm câu một đáp án.', en: 'In the sprint, tapping an option answers at once, with no confidence rating and single-answer questions only.', zh: '速答模式点击选项即作答，不询问自信度，且仅含单选题。' })}</p>
    </section>
  );
};
