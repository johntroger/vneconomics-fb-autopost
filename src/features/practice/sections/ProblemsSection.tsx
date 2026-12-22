/** Bài tập tính toán: chọn dạng bài, số mới mỗi lần. */
import React, { useState } from 'react';
import { ArrowRight, Check, Shuffle } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { BTN, CARD } from '../../game/hub/hubUi.tsx';
import { CORE_DOMAINS, type CoreDomain } from '../practiceContent.ts';
import { getAttempts, lastSeenMap, makeProblemQuestion, type PracticeQuestion } from '../practiceEngine.ts';
import { newSeed, pickInterleaved, rngFrom } from '../practiceModels.ts';
import { PROBLEM_TEMPLATES } from '../problems.ts';
import { SessionRunner } from './SessionRunner.tsx';
import { Choice, domainOptions, levelName, type SectionProps } from './practiceUi.tsx';

export const ProblemsSection: React.FC<SectionProps> = (p) => {
  const [domain, setDomain] = useState<'all' | CoreDomain>('all');
  const [run, setRun] = useState<{ n: number; ids: string[]; list: PracticeQuestion[] } | null>(null);
  const go = (ids: string[]) => {
    setRun({ n: (run?.n ?? 0) + 1, ids, list: ids.map((id) => makeProblemQuestion(id, newSeed(), p.lang)).filter((q): q is PracticeQuestion => !!q) });
    window.scrollTo({ top: 0 });
  };
  const mix = () =>
    go(pickInterleaved(PROBLEM_TEMPLATES.filter((t) => domain === 'all' || t.d === domain).map((t) => ({ id: `prob:${t.id}`, domain: t.d, tpl: t.id })), lastSeenMap(), 5, rngFrom(newSeed())).map((x) => x.tpl));

  if (run) {
    const one = run.ids.length === 1;
    return (
      <SessionRunner
        key={run.n}
        {...p}
        questions={run.list}
        domain={domain}
        reason="Practice: problems"
        again={{ label: one ? tx({ vi: 'Làm lại với số khác', en: 'Again with new numbers', zh: '换数字再做' }) : tx({ vi: 'Năm bài khác', en: 'Five more', zh: '再来五题' }), run: () => (one ? go(run.ids) : mix()) }}
        onExit={() => setRun(null)}
      />
    );
  }
  const stats = new Map<string, { n: number; ok: number }>();
  for (const a of getAttempts()) {
    if (a.k !== 'numeric') continue;
    const s = stats.get(a.q) ?? { n: 0, ok: 0 };
    stats.set(a.q, { n: s.n + 1, ok: s.ok + Number(a.ok) });
  }
  return (
    <div className="space-y-5">
      <section className={`${CARD} flex flex-wrap items-end gap-4 justify-between`}>
        <Choice label={tx({ vi: 'Lĩnh vực', en: 'Field', zh: '领域' })} value={domain} options={domainOptions()} onChange={setDomain} />
        <button type="button" onClick={mix} className={BTN}>
          <Shuffle className="w-4 h-4" /> {tx({ vi: 'Trộn 5 bài', en: 'Mix of 5', zh: '混合 5 题' })}
        </button>
      </section>
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5 items-start">
        {CORE_DOMAINS.filter((c) => domain === 'all' || c.id === domain).map((c) => (
          <section key={c.id} className={`${CARD} !p-0 overflow-hidden`}>
            <h2 className="font-serif font-bold px-4 sm:px-5 pt-4 pb-2">{tx(c.label)}</h2>
            <ul>
              {PROBLEM_TEMPLATES.filter((t) => t.d === c.id).map((t) => {
                const s = stats.get(`prob:${t.id}`);
                return (
                  <li key={t.id} className="border-t border-paper-200 dark:border-ink-800">
                    <button type="button" onClick={() => go([t.id])} className="group w-full text-left flex items-center gap-3 px-4 sm:px-5 py-3 hover:bg-paper-100 dark:hover:bg-ink-800/60">
                      <span className="flex-1 min-w-0">
                        <span className="block text-sm font-semibold group-hover:text-[#146EBE] dark:group-hover:text-sky-300">{t.title[p.lang]}</span>
                        <span className="block text-xs text-ink-600 dark:text-ink-400">
                          {levelName(t.lv)}
                          {s ? ` · ${tx({ vi: `đúng ${s.ok}/${s.n}`, en: `${s.ok}/${s.n} correct`, zh: `正确 ${s.ok}/${s.n}` })}` : ''}
                        </span>
                      </span>
                      {s?.ok ? <Check className="w-4 h-4 text-emerald-700 dark:text-emerald-400" aria-label={tx({ vi: 'Đã từng làm đúng', en: 'Solved before', zh: '曾经答对' })} /> : <ArrowRight className="w-4 h-4 text-ink-400" aria-hidden />}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
};
