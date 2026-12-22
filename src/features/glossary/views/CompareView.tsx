/** /tu-dien/so-sanh/ và /tu-dien/so-sanh/<a-vs-b>/ */
import React from 'react';
import { Link } from 'react-router-dom';
import { tx } from '../../../core/i18n/i18nService.ts';
import { CARD, Heading } from '../../game/hub/hubUi.tsx';
import { comparePath, termPath, type ComparisonDetail } from '../glossaryMeta.ts';
import { LINK } from './glossaryUi.tsx';

export const CompareList: React.FC<{ list: ComparisonDetail[] }> = ({ list }) => (
  <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
    {list.map((c) => (
      <li key={c.slug}>
        <Link to={comparePath(c.slug)} className="group block h-full rounded-2xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-900 p-4 hover:border-[#146EBE]">
          <span className="block font-bold group-hover:text-[#146EBE] dark:group-hover:text-sky-300">
            {c.na} <span className="font-normal text-ink-500 dark:text-ink-400">{tx({ vi: 'và', en: 'vs', zh: '与' })}</span> {c.nb}
          </span>
          <span className="mt-1 text-sm text-ink-700 dark:text-ink-400 line-clamp-3">{c.sum}</span>
        </Link>
      </li>
    ))}
  </ul>
);

export const CompareView: React.FC<{ c: ComparisonDetail; list: ComparisonDetail[] }> = ({ c, list }) => (
  <div className="space-y-6">
    <section className={`${CARD} space-y-4`}>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm sm:text-base border-collapse">
          <thead>
            <tr className="border-b-2 border-[#0B1F3F] dark:border-sky-300">
              <th className="py-2 pr-3 w-[24%]">
                <span className="sr-only">{tx({ vi: 'Tiêu chí', en: 'Criterion', zh: '维度' })}</span>
              </th>
              <th scope="col" className="py-2 pr-3 w-[38%]">
                <Link to={termPath(c.a)} className={LINK}>{c.na}</Link>
              </th>
              <th scope="col" className="py-2 w-[38%]">
                <Link to={termPath(c.b)} className={LINK}>{c.nb}</Link>
              </th>
            </tr>
          </thead>
          <tbody>
            {c.rows.map((r) => (
              <tr key={r[0]} className="border-b border-paper-300 dark:border-ink-800 align-top">
                <th scope="row" className="py-2.5 pr-3 font-semibold">{r[0]}</th>
                <td className="py-2.5 pr-3">{r[1]}</td>
                <td className="py-2.5">{r[2]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
    <div className="grid gap-5 md:grid-cols-2">
      {([[c.a, c.na, c.defA], [c.b, c.nb, c.defB]] as const).map(([slug, name, def]) => (
        <section key={slug} className={`${CARD} space-y-2`}>
          <Heading>{tx({ vi: `${name} là gì?`, en: `What is ${name}?`, zh: `什么是${name}？` })}</Heading>
          <p className="leading-relaxed">{def}</p>
          <Link to={termPath(slug)} className={`${LINK} text-sm`}>{tx({ vi: 'Mở mục từ', en: 'Open the entry', zh: '打开词条' })}</Link>
        </section>
      ))}
    </div>
    <section className="space-y-3">
      <Heading>{tx({ vi: 'Cặp khác', en: 'Other pairs', zh: '其他对比' })}</Heading>
      <CompareList list={list.filter((x) => x.slug !== c.slug)} />
    </section>
  </div>
);
