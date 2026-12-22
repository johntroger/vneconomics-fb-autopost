/** /tu-dien/cong-thuc/ : mọi máy tính gom theo lĩnh vực, mỗi lần mở một cái. */
import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { Heading } from '../../game/hub/hubUi.tsx';
import { CALCULATORS } from '../glossaryCalculators.ts';
import { fetchDomainTerms } from '../glossaryData.ts';
import { DOMAINS, termPath } from '../glossaryMeta.ts';
import { CalculatorCard, LINK, LoadFailed, tri, type ViewProps } from './glossaryUi.tsx';

export const FormulasView: React.FC<ViewProps> = ({ lang, bySlug }) => {
  const groups = useMemo(() => DOMAINS.map((d) => ({ d, items: CALCULATORS.map((c) => bySlug.get(c.slug)).filter((e) => e?.domain === d.id).map((e) => e!) })).filter((g) => g.items.length), [bySlug]);
  const [formulas, setFormulas] = useState<Record<string, string>>({});
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState<string | null>(CALCULATORS[1].slug);
  useEffect(() => {
    let on = true;
    Promise.all(groups.map((g) => fetchDomainTerms(g.d.id, lang)))
      .then((all) => on && setFormulas(Object.fromEntries(all.flatMap((m) => Object.values(m).flatMap((t) => (t.f ? [[t.s, t.f]] : []))))))
      .catch(() => on && setFailed(true));
    return () => {
      on = false;
    };
  }, [groups, lang]);
  return (
    <div className="space-y-7">
      {failed && <LoadFailed />}
      {groups.map(({ d, items }) => (
        <section key={d.id} className="space-y-3">
          <Heading>{tri(d.name)}</Heading>
          <ul className="grid gap-3 lg:grid-cols-2 items-start">
            {items.map((e) => {
              const on = open === e.slug;
              return (
                <li key={e.slug} className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-900">
                  <button type="button" aria-expanded={on} onClick={() => setOpen(on ? null : e.slug)} className="w-full text-left px-4 py-3 flex items-start gap-3">
                    <span className="flex-1 min-w-0">
                      <span className="block font-bold">{e.name}</span>
                      <span className="block text-sm font-serif text-ink-700 dark:text-ink-400 break-words">{formulas[e.slug] ?? '\u00a0'}</span>
                    </span>
                    <ChevronDown aria-hidden className={`w-5 h-5 mt-0.5 shrink-0 transition-transform ${on ? 'rotate-180' : ''}`} />
                  </button>
                  {on && (
                    <div className="px-4 pb-4 space-y-3">
                      <CalculatorCard slug={e.slug} />
                      <Link to={termPath(e.slug)} className={`${LINK} text-sm`}>
                        {tx({ vi: 'Đọc giải thích và ví dụ', en: 'Read the explanation and example', zh: '阅读解释与示例' })}
                      </Link>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
};
