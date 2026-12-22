/** /tu-dien/linh-vuc/<id>/ */
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { Heading } from '../../game/hub/hubUi.tsx';
import type { DomainMeta } from '../glossaryMeta.ts';
import { fold } from '../glossaryData.ts';
import { LINK, TermRow, tri, type ViewProps } from './glossaryUi.tsx';

export const DomainView: React.FC<ViewProps & { domain: DomainMeta }> = ({ entries, domain, lang }) => {
  const [filter, setFilter] = useState('');
  const mine = entries.filter((e) => e.domain === domain.id);
  const f = filter.trim();
  const first = mine.filter((e) => e.isFlagship);
  const rest = mine.filter((e) => !e.isFlagship).sort((a, b) => a.name.localeCompare(b.name, lang));
  const shown = f ? mine.filter((e) => foldIncludes(e.name, f) || foldIncludes(e.term, f)) : [];
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <input
          type="search"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          aria-label={tx({ vi: 'Lọc trong lĩnh vực này', en: 'Filter this field', zh: '在本领域内筛选' })}
          placeholder={tx({ vi: `Lọc ${mine.length} thuật ngữ`, en: `Filter ${mine.length} terms`, zh: `筛选 ${mine.length} 个术语` })}
          className="w-full sm:w-80 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-900 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#146EBE]"
        />
        <ul className="flex flex-wrap gap-x-5 gap-y-1.5 text-sm">
          {domain.links.map(([to, label]) => (
            <li key={to}>
              <Link to={to} className={`${LINK} inline-flex items-center gap-1`}>
                {tri(label)} <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
      {f ? (
        <List items={shown} title={tx({ vi: `${shown.length} mục khớp`, en: `${shown.length} matches`, zh: `${shown.length} 条匹配` })} />
      ) : (
        <>
          <List items={first} title={tx({ vi: 'Nên học trước', en: 'Learn these first', zh: '建议先学' })} />
          <List items={rest} title={tx({ vi: 'Các thuật ngữ khác', en: 'More terms', zh: '其他术语' })} />
        </>
      )}
    </div>
  );
};

const foldIncludes = (a: string, b: string) => fold(a).includes(fold(b));

const List: React.FC<{ items: ViewProps['entries']; title: string }> = ({ items, title }) =>
  items.length ? (
    <section className="space-y-3">
      <Heading>{title}</Heading>
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((e) => (
          <TermRow key={e.slug} e={e} />
        ))}
      </ul>
    </section>
  ) : (
    <p className="text-sm">{title}</p>
  );
