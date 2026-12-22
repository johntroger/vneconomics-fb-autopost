/** Kho câu sai: phải làm đúng hai lần, cách nhau ít nhất 3 ngày. */
import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { RotateCcw } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { BTN, CARD } from '../../game/hub/hubUi.tsx';
import { MISTAKE_GAP_DAYS, newSeed, rngFrom } from '../practiceModels.ts';
import { sectionPath } from '../practiceContent.ts';
import { coreDomainOf, dueMistakes, getMistakeVault, mistakeQuestion, openMistakes, shuffleOptions, type PracticeQuestion } from '../practiceEngine.ts';
import { templateById } from '../problems.ts';
import { SessionRunner } from './SessionRunner.tsx';
import { domainName, Stat, type SectionProps } from './practiceUi.tsx';

const dayMs = 86_400_000;

export const MistakesSection: React.FC<SectionProps> = (p) => {
  const [run, setRun] = useState<{ n: number; list: PracticeQuestion[] } | null>(null);
  const byId = useMemo(() => new Map([...p.bank, ...p.articles].map((q) => [q.id, q])), [p.bank, p.articles]);
  const due = dueMistakes();
  const open = openMistakes();
  const cleared = getMistakeVault().length - open.length;
  const start = () => {
    const seed = newSeed();
    const rand = rngFrom(seed);
    const list = dueMistakes()
      .slice(-10)
      .map((m, i) => mistakeQuestion(m, byId, p.lang, seed + i))
      .filter((q): q is PracticeQuestion => !!q)
      .map((q) => shuffleOptions(q, rand));
    if (list.length) setRun({ n: (run?.n ?? 0) + 1, list });
  };
  if (run) {
    return <SessionRunner key={run.n} {...p} questions={run.list} domain="all" reason="Practice: mistakes" again={due.length ? { label: tx({ vi: 'Làm tiếp câu còn lại', en: 'Continue with the rest', zh: '继续做剩余题目' }), run: start } : null} onExit={() => setRun(null)} />;
  }
  if (!open.length) {
    return (
      <section className={`${CARD} space-y-3`}>
        <h2 className="font-serif text-xl font-bold">{tx({ vi: 'Kho đang trống', en: 'Nothing here yet', zh: '暂无错题' })}</h2>
        <p className="text-sm">
          {cleared ? tx({ vi: `Bạn đã gỡ hết ${cleared} câu từng sai.`, en: `You have cleared all ${cleared} past mistakes.`, zh: `你已清除全部 ${cleared} 道错题。` }) : tx({ vi: 'Câu trả lời sai ở mọi mục sẽ tự vào đây.', en: 'Wrong answers from every section are collected here.', zh: '各栏目中答错的题会自动收录到这里。' })}
        </p>
        <Link to={sectionPath('today')} className={BTN}>
          {tx({ vi: 'Làm phiên hôm nay', en: "Start today's session", zh: '开始今日练习' })}
        </Link>
      </section>
    );
  }
  return (
    <div className="space-y-5">
      <section className={`${CARD} flex flex-wrap items-center gap-x-10 gap-y-4`}>
        <Stat label={tx({ vi: 'Đến hạn làm lại', en: 'Due now', zh: '已到期' })} value={due.length} />
        <Stat label={tx({ vi: `Đang chờ đủ ${MISTAKE_GAP_DAYS} ngày`, en: `Waiting ${MISTAKE_GAP_DAYS} days`, zh: `等待满 ${MISTAKE_GAP_DAYS} 天` })} value={open.length - due.length} />
        <Stat label={tx({ vi: 'Đã gỡ', en: 'Cleared', zh: '已清除' })} value={cleared} />
        <button type="button" disabled={!due.length} onClick={start} className={`${BTN} sm:ml-auto`}>
          <RotateCcw className="w-4 h-4" /> {tx({ vi: `Làm lại ${Math.min(10, due.length)} câu`, en: `Redo ${Math.min(10, due.length)}`, zh: `重做 ${Math.min(10, due.length)} 题` })}
        </button>
      </section>
      <section className={`${CARD} !p-0`}>
        <ul className="divide-y divide-paper-200 dark:divide-ink-800">
          {open.map((m) => {
            const q = byId.get(m.id) ?? m.question;
            const wait = Math.ceil(((m.dueAt ?? 0) - Date.now()) / dayMs);
            return (
              <li key={m.id} className="px-4 sm:px-5 py-3 space-y-0.5">
                <p className="text-sm font-semibold line-clamp-2">{m.id.startsWith('prob:') ? templateById(m.id.slice(5))?.title[p.lang] : q.prompt}</p>
                <p className="text-xs text-ink-600 dark:text-ink-400">
                  {domainName(coreDomainOf(q.domain))} · {tx({ vi: `sai ${m.mistakeCount} lần`, en: `missed ${m.mistakeCount}×`, zh: `答错 ${m.mistakeCount} 次` })} · {tx({ vi: `đúng lại ${m.stage ?? 0}/2`, en: `${m.stage ?? 0}/2 correct retries`, zh: `重做正确 ${m.stage ?? 0}/2` })}
                  {' · '}
                  {wait > 0 ? tx({ vi: `làm lại sau ${wait} ngày`, en: `retry in ${wait} day${wait > 1 ? 's' : ''}`, zh: `${wait} 天后重做` }) : tx({ vi: 'đến hạn', en: 'due', zh: '已到期' })}
                </p>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
};
