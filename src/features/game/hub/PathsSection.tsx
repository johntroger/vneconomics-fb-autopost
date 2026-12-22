import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { labById, PATHS } from '../hubContent.ts';
import { currentPath, pathDone } from '../hubService.ts';
import { Bar, BTN, CARD, lessonRef, useLessonCatalog, type SectionProps } from './hubUi.tsx';

export const PathsSection: React.FC<SectionProps> = ({ hub }) => {
  const cat = useLessonCatalog();
  const [open, setOpen] = useState(() => currentPath(hub.labs).id);
  const path = PATHS.find((p) => p.id === open) ?? PATHS[0];
  const done = pathDone(path, hub.labs);
  const nextIdx = path.steps.findIndex((s) => !hub.labs[s.lab].has(s.lesson));
  const minutes = cat ? path.steps.reduce((sum, st) => sum + (lessonRef(cat, st.lab, st.lesson).minutes ?? 0), 0) : 0;

  return (
    <div className="grid lg:grid-cols-[20rem_1fr] gap-4 items-start">
      <div role="tablist" aria-label={tx({ vi: 'Lộ trình', en: 'Paths', zh: '路线' })} className="flex lg:flex-col gap-2 overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0">
        {PATHS.map((p) => {
          const n = pathDone(p, hub.labs);
          const on = p.id === path.id;
          return (
            <button
              key={p.id}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => setOpen(p.id)}
              className={`shrink-0 w-56 lg:w-full text-left rounded-xl border p-3 space-y-2 transition-colors ${on ? 'border-[#146EBE] bg-[#146EBE]/5 dark:bg-[#146EBE]/15' : 'border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-900 hover:border-[#146EBE]'}`}
            >
              <span className="flex items-center justify-between gap-2 text-sm font-bold">
                {tx(p.title)}
                <span className="text-xs font-normal tabular-nums text-ink-600 dark:text-ink-400">{n}/{p.steps.length}</span>
              </span>
              <Bar value={n} max={p.steps.length} color={p.color} label={tx(p.title)} />
            </button>
          );
        })}
      </div>

      <section role="tabpanel" className={`${CARD} space-y-4`}>
        <div className="space-y-1">
          <h2 className="font-serif text-xl font-bold">{tx(path.title)}</h2>
          <p className="text-sm text-ink-700 dark:text-ink-400">{tx(path.goal)}</p>
          <p className="text-xs text-ink-600 dark:text-ink-400 tabular-nums">
            {done}/{path.steps.length} {tx({ vi: 'bài', en: 'lessons', zh: '课' })}
            {minutes > 0 && ` · ${tx({ vi: `khoảng ${minutes} phút`, en: `about ${minutes} min`, zh: `约 ${minutes} 分钟` })}`}
          </p>
        </div>
        <ol className="space-y-1">
          {path.steps.map((s, i) => {
            const ok = hub.labs[s.lab].has(s.lesson);
            const ref = lessonRef(cat, s.lab, s.lesson);
            const isNext = i === nextIdx;
            return (
              <li key={`${s.lab}-${s.lesson}`}>
                <Link to={ref.to} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-paper-100 dark:hover:bg-ink-950 ${isNext ? 'bg-paper-100 dark:bg-ink-950' : ''}`}>
                  <span
                    className={`shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold tabular-nums ${ok ? 'bg-emerald-600 text-white' : isNext ? 'text-white' : 'bg-paper-200 dark:bg-ink-800 text-ink-700 dark:text-ink-400'}`}
                    style={!ok && isNext ? { background: path.color } : undefined}
                  >
                    {ok ? <CheckCircle2 className="w-4 h-4" /> : i + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-ink-950 dark:text-paper-50">{ref.title}</span>
                    <span className="block text-xs text-ink-600 dark:text-ink-400">
                      {tx(labById(s.lab).name)}
                      {ref.minutes ? ` · ${ref.minutes} ${tx({ vi: 'phút', en: 'min', zh: '分钟' })}` : ''}
                    </span>
                  </span>
                  {isNext && <ArrowRight className="w-4 h-4 shrink-0 text-[#146EBE]" />}
                </Link>
              </li>
            );
          })}
        </ol>
        <div className="rounded-xl border border-dashed border-paper-300 dark:border-ink-700 p-4 flex flex-wrap items-center gap-3">
          <p className="flex-1 min-w-[12rem] text-sm">
            {done === path.steps.length
              ? tx({ vi: 'Bạn đã học hết lộ trình. Giờ hãy áp dụng.', en: 'You have finished this path. Now put it to use.', zh: '你已完成本路线，现在学以致用吧。' })
              : tx({ vi: 'Học xong thì áp dụng ngay tại đây.', en: 'When you finish, apply it here.', zh: '学完后在这里应用。' })}
          </p>
          <Link to={path.practice.to} className={BTN}>
            {tx(path.practice.label)} <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
};
