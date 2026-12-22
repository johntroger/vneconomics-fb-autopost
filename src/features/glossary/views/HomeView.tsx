/** /tu-dien/ : tìm kiếm, lĩnh vực, thuật ngữ của ngày, cặp dễ nhầm, danh sách A–Z. */
import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { CARD, fmt, Heading } from '../../game/hub/hubUi.tsx';
import { vnDayKey } from '../../game/hubModels.ts';
import { comparePath, DOMAINS, domainPath, formulasPath, termPath } from '../glossaryMeta.ts';
import { getRecent, letterOf, searchEntries, termOfTheDay } from '../glossaryData.ts';
import { DomainPill, LINK, TermRow, tri, useComparisons, type ViewProps } from './glossaryUi.tsx';

export const HomeView: React.FC<ViewProps & { query: string }> = ({ lang, entries, bySlug, query }) => {
  const [letter, setLetter] = useState('A');
  const [limit, setLimit] = useState(24);
  const hits = useMemo(() => searchEntries(entries, query), [entries, query]);
  const { list: pairs } = useComparisons(lang);
  const today = useMemo(() => termOfTheDay(entries, vnDayKey()), [entries]);
  const recent = useMemo(() => getRecent().map((s) => bySlug.get(s)).filter((e) => !!e).slice(0, 6), [bySlug]);
  const letters = useMemo(() => {
    const m = new Map<string, typeof entries>();
    for (const e of entries) {
      const k = letterOf(e, lang);
      m.set(k, [...(m.get(k) ?? []), e]);
    }
    const key = lang === 'zh' ? 'term' : 'name';
    for (const v of m.values()) v.sort((a, b) => a[key].localeCompare(b[key], lang === 'zh' ? 'en' : lang));
    return new Map([...m].sort(([a], [b]) => a.localeCompare(b)));
  }, [entries, lang]);

  if (query.trim()) {
    return (
      <section aria-live="polite" className="space-y-3">
        <Heading>
          {hits.length
            ? tx({ vi: `${hits.length} kết quả cho “${query.trim()}”`, en: `${hits.length} results for “${query.trim()}”`, zh: `“${query.trim()}” 共 ${hits.length} 条结果` })
            : tx({ vi: `Chưa có mục nào khớp “${query.trim()}”`, en: `Nothing matches “${query.trim()}”`, zh: `没有与“${query.trim()}”匹配的条目` })}
        </Heading>
        {hits.length ? (
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {hits.map((e) => (
              <TermRow key={e.slug} e={e} showDomain />
            ))}
          </ul>
        ) : (
          <p className="text-sm">{tx({ vi: 'Thử từ ngắn hơn, tên tiếng Anh hoặc chữ viết tắt, hoặc chọn một lĩnh vực trong trang Tra cứu.', en: 'Try a shorter word, the English name or an acronym, or clear the search and pick a field.', zh: '请尝试更短的词、英文名或缩写，或清空搜索后选择领域。' })}</p>
        )}
      </section>
    );
  }

  const list = letters.get(letter) ?? [];
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <Heading>{tx({ vi: 'Chọn lĩnh vực', en: 'Pick a field', zh: '选择领域' })}</Heading>
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {DOMAINS.map((d) => (
            <li key={d.id}>
              <Link to={domainPath(d.id)} className="group flex h-full gap-3 rounded-2xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-900 p-4 hover:border-[#146EBE]">
                <span aria-hidden className="w-1.5 rounded-full shrink-0" style={{ background: d.color }} />
                <span className="flex-1 min-w-0">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className="font-bold group-hover:text-[#146EBE] dark:group-hover:text-sky-300">{tri(d.name)}</span>
                    <span className="text-sm tabular-nums text-ink-500 dark:text-ink-400">{entries.filter((e) => e.domain === d.id).length}</span>
                  </span>
                  <span className="mt-0.5 block text-sm text-ink-700 dark:text-ink-400">{tri(d.desc)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="grid gap-5 lg:grid-cols-2 items-start">
        {today && (
          <section className={`${CARD} space-y-2`}>
            <Heading right={<DomainPill id={today.domain} />}>{tx({ vi: 'Thuật ngữ hôm nay', en: 'Term of the day', zh: '今日术语' })}</Heading>
            <p className="text-xl font-bold font-serif">{today.name}</p>
            {today.term !== today.name && <p className="text-sm text-ink-500 dark:text-ink-400">{today.term}</p>}
            <p className="leading-relaxed">{today.coreDefinition}</p>
            {today.pitfalls && (
              <p className="leading-relaxed">
                <strong>{tx({ vi: 'Dễ nhầm:', en: 'Common mistake:', zh: '易混之处：' })}</strong> {today.pitfalls}
              </p>
            )}
            <Link to={termPath(today.slug)} className={`${LINK} inline-flex items-center gap-1 text-sm`}>
              {tx({ vi: 'Mở mục đầy đủ', en: 'Open the full entry', zh: '查看完整词条' })} <ArrowRight className="w-4 h-4" />
            </Link>
            {recent.length > 0 && (
              <div className="pt-3 border-t border-paper-300 dark:border-ink-800">
                <p className="text-sm font-semibold mb-1.5">{tx({ vi: 'Bạn vừa xem', en: 'Recently viewed', zh: '最近浏览' })}</p>
                <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm">
                  {recent.map((e) => (
                    <li key={e.slug}>
                      <Link to={termPath(e.slug)} className={LINK}>
                        {e.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}
        <section className={`${CARD} space-y-2`}>
          <Heading right={<Link to={comparePath()} className={`${LINK} text-sm`}>{tx({ vi: 'Xem tất cả', en: 'See all', zh: '查看全部' })}</Link>}>{tx({ vi: 'Cặp hay bị nhầm', en: 'Often confused', zh: '常见混淆' })}</Heading>
          <ul className="divide-y divide-paper-300 dark:divide-ink-800">
            {['monetary-policy-vs-fiscal-policy', 'roas-vs-roi', 'p-value-vs-effect-size', 'rag-vs-fine-tuning', 'proof-of-work-vs-proof-of-stake', 'stock-vs-bond'].map((s) => {
              const c = pairs?.find((x) => x.slug === s);
              return (
                <li key={s} className="min-h-[44px] flex items-center">
                  {c && (
                    <Link to={comparePath(c.slug)} className="group flex w-full items-center justify-between gap-3 py-2.5 font-semibold hover:text-[#146EBE] dark:hover:text-sky-300">
                      <span>
                        {c.na} <span className="font-normal text-ink-500 dark:text-ink-400">{tx({ vi: 'và', en: 'vs', zh: '与' })}</span> {c.nb}
                      </span>
                      <ChevronRight className="w-4 h-4 shrink-0" />
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
          <Link to={formulasPath} className={`${LINK} inline-flex items-center gap-1 text-sm pt-1`}>
            {tx({ vi: 'Công thức kèm máy tính', en: 'Formulas with calculators', zh: '公式与计算器' })} <ArrowRight className="w-4 h-4" />
          </Link>
        </section>
      </div>

      <section className="space-y-3">
        <Heading>{tx({ vi: `Danh sách A–Z (${fmt(entries.length)} mục)`, en: `A–Z list (${fmt(entries.length)} entries)`, zh: `A–Z 列表（${fmt(entries.length)} 条，按英文名排序）` })}</Heading>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="A–Z">
          {[...letters.keys()].map((l) => (
            <button
              key={l}
              type="button"
              aria-pressed={l === letter}
              onClick={() => {
                setLetter(l);
                setLimit(24);
              }}
              className={`min-w-[40px] h-10 rounded-lg border text-sm font-bold ${l === letter ? 'bg-[#146EBE] border-[#146EBE] text-white' : 'border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-900 hover:border-[#146EBE]'}`}
            >
              {l}
            </button>
          ))}
        </div>
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {list.slice(0, limit).map((e) => (
            <TermRow key={e.slug} e={e} />
          ))}
        </ul>
        {list.length > limit && (
          <button type="button" onClick={() => setLimit(list.length)} className={`${LINK} text-sm`}>
            {tx({ vi: `Xem thêm ${list.length - limit} mục vần ${letter}`, en: `Show ${list.length - limit} more under ${letter}`, zh: `再显示 ${letter} 下的 ${list.length - limit} 条` })}
          </button>
        )}
      </section>
    </div>
  );
};
