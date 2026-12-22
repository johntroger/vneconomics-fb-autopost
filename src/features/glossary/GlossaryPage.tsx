/**
 * Từ điển.
 * - /tu-dien/                     : tìm kiếm, lĩnh vực, A–Z
 * - /tu-dien/<thuật ngữ>/          : một thuật ngữ
 * - /tu-dien/linh-vuc/<lĩnh vực>/  : danh sách theo lĩnh vực
 * - /tu-dien/so-sanh/[<a-vs-b>/]   : cặp dễ nhầm
 * - /tu-dien/cong-thuc/            : công thức kèm máy tính
 * - /tu-dien/so-tay/               : mục đã lưu
 * Nội dung sửa ở data/*.ts rồi chạy npm run sync:glossary.
 */
import React, { useCallback, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { useTranslation } from '../../core/i18n/index.ts';
import { tx } from '../../core/i18n/i18nService.ts';
import { useSEO } from '../../core/seo/useSEO.ts';
import { getLexiconEntries } from './glossaryEnrichment.ts';
import { fill, glossaryHeads, type Head } from './glossaryHeads.ts';
import { CALCULATORS } from './glossaryCalculators.ts';
import { getSaved, searchEntries, toggleSaved } from './glossaryData.ts';
import { comparePath, domainMeta, domainPath, formulasPath, GLOSSARY_BASE, notebookPath, RESERVED, TERM_ALIASES, termPath } from './glossaryMeta.ts';
import { CompareList, CompareView } from './views/CompareView.tsx';
import { DomainView } from './views/DomainView.tsx';
import { FormulasView } from './views/FormulasView.tsx';
import { HomeView } from './views/HomeView.tsx';
import { NotebookView } from './views/NotebookView.tsx';
import { TermView } from './views/TermView.tsx';
import { LoadFailed, TermRow, tri, useComparisons, type ViewProps } from './views/glossaryUi.tsx';

const ORIGIN = 'https://vneconomics.com';

export const GlossaryPage: React.FC = () => {
  const { lang } = useTranslation();
  const [first = '', second = ''] = (useParams()['*'] || '').split('/').filter(Boolean);
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const [saved, setSaved] = useState<string[]>(getSaved);
  const entries = useMemo(() => getLexiconEntries(lang), [lang]);
  const bySlug = useMemo(() => new Map(entries.map((e) => [e.slug, e])), [entries]);
  const { list: pairs, failed: pairsFailed } = useComparisons(lang);
  const onToggleSave = useCallback((slug: string) => setSaved(toggleSaved(slug)), []);
  const query = first ? '' : (params.get('q') ?? '');
  const [draft, setDraft] = useState(query);

  const kind = !first ? 'home' : first === RESERVED.domain ? 'domain' : first === RESERVED.compare ? 'compare' : first === RESERVED.formulas ? 'formulas' : first === RESERVED.notebook ? 'notebook' : 'term';
  const domain = kind === 'domain' ? domainMeta(second) : undefined;
  const entry = kind === 'term' ? bySlug.get(first) : undefined;
  const pair = kind === 'compare' && second ? pairs?.find((c) => c.slug === second) : undefined;

  const heads = useMemo(() => glossaryHeads(lang, entries.length, CALCULATORS.length), [lang, entries.length]);
  const site = heads.site;
  const head = ((): Head & { path: string } => {
    if (entry) return { h1: entry.name, title: fill(heads.termTitle, { n: entry.name }), desc: entry.coreDefinition, path: termPath(entry.slug) };
    if (domain) return { h1: tri(domain.name), title: fill(heads.domainTitle, { n: tri(domain.name) }), desc: tri(domain.desc), path: domainPath(domain.id) };
    if (pair) {
      const h1 = fill(heads.pairH1, { a: pair.na, b: pair.nb });
      return { h1, title: `${h1} | ${site}`, desc: pair.sum, path: comparePath(pair.slug) };
    }
    if (kind === 'compare') return { ...heads.compare, path: comparePath(second || undefined) };
    if (kind === 'formulas') return { ...heads.formulas, path: formulasPath };
    if (kind === 'notebook') return { ...heads.notebook, path: notebookPath };
    if (kind === 'term') {
      const h1 = tx({ vi: 'Từ điển chưa có mục này', en: 'This entry does not exist yet', zh: '词典中暂无此条目' });
      return { h1, title: `${h1} | ${site}`, desc: heads.home.desc, path: GLOSSARY_BASE };
    }
    return { ...heads.home, path: GLOSSARY_BASE };
  })();

  const jsonLd = useMemo(() => {
    const prefix = lang === 'vi' ? '' : `/${lang}`;
    const url = ORIGIN + prefix + head.path;
    const set = { '@type': 'DefinedTermSet', '@id': `${ORIGIN}${prefix}${GLOSSARY_BASE}`, name: site, url: `${ORIGIN}${prefix}${GLOSSARY_BASE}` };
    const crumbs = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [{ '@type': 'ListItem', position: 1, name: site, item: set.url }, ...(head.path === GLOSSARY_BASE ? [] : [{ '@type': 'ListItem', position: 2, name: head.h1, item: url }])],
    };
    if (entry) return [{ '@context': 'https://schema.org', '@type': 'DefinedTerm', name: entry.name, alternateName: entry.term, termCode: entry.slug, description: entry.coreDefinition, url, inDefinedTermSet: set }, crumbs];
    if (kind === 'home') return [{ '@context': 'https://schema.org', ...set, description: head.desc, inLanguage: lang === 'zh' ? 'zh-Hans' : lang }, crumbs];
    return [{ '@context': 'https://schema.org', '@type': 'WebPage', name: head.h1, description: head.desc, url }, crumbs];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang, head.path, head.h1, head.desc, entry, kind]);
  useSEO({ title: head.title, description: head.desc, canonicalPath: head.path, jsonLd });

  if (TERM_ALIASES[first]) return <Navigate to={termPath(TERM_ALIASES[first])} replace />;
  if (kind === 'domain' && !domain) return <Navigate to={GLOSSARY_BASE} replace />;

  const view: ViewProps = { lang, entries, bySlug, saved, onToggleSave };
  const tabs = [
    { to: GLOSSARY_BASE, label: tx({ vi: 'Tra cứu', en: 'Look up', zh: '查询' }), on: ['home', 'domain', 'term'].includes(kind) },
    { to: comparePath(), label: tx({ vi: 'So sánh', en: 'Compare', zh: '对比' }), on: kind === 'compare' },
    { to: formulasPath, label: tx({ vi: 'Công thức', en: 'Formulas', zh: '公式' }), on: kind === 'formulas' },
    { to: notebookPath, label: `${tx({ vi: 'Sổ tay', en: 'Notebook', zh: '笔记' })}${saved.length ? ` (${saved.length})` : ''}`, on: kind === 'notebook' },
  ];
  const setQuery = (v: string) => {
    setDraft(v);
    if (kind === 'home') setParams(v.trim() ? { q: v } : {}, { replace: true });
  };
  const suggestions = draft.trim() && kind !== 'home' ? searchEntries(entries, draft, 6) : [];

  const searchBox = (
    <form
      role="search"
      className="relative w-full max-w-2xl print:hidden"
      onSubmit={(e) => {
        e.preventDefault();
        const q = draft.trim();
        if (!q) return;
        const top = searchEntries(entries, q, 1)[0];
        setDraft(kind === 'home' && !top ? q : '');
        navigate(top ? termPath(top.slug) : `${GLOSSARY_BASE}?q=${encodeURIComponent(q)}`);
      }}
    >
      <Search aria-hidden style={{ color: '#475569' }} className="absolute left-4 top-1/2 -translate-y-1/2 z-10 w-5 h-5" />
      <input
        value={draft}
        onChange={(e) => setQuery(e.target.value)}
        autoComplete="off"
        aria-label={tx({ vi: 'Tìm thuật ngữ', en: 'Search terms', zh: '搜索术语' })}
        placeholder={tx({ vi: 'Gõ lam phat, CPI, ROAS, p-value…', en: 'Type inflation, CPI, ROAS, p-value…', zh: '输入通胀、CPI、ROAS、p 值…' })}
        className="w-full rounded-xl border border-paper-300 bg-white text-ink-950 pl-12 pr-11 py-3 focus:outline-none focus:ring-2 focus:ring-amber-400"
      />
      {draft && (
        <button type="button" onClick={() => setQuery('')} aria-label={tx({ vi: 'Xóa ô tìm', en: 'Clear', zh: '清除' })} className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-ink-500">
          <X style={{ color: '#475569' }} className="w-4 h-4" />
        </button>
      )}
      {suggestions.length > 0 && (
        <ul className="absolute z-20 inset-x-0 top-full mt-1 rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-900 text-ink-950 dark:text-paper-50 shadow-lg overflow-hidden">
          {suggestions.map((e) => (
            <li key={e.slug}>
              <Link to={termPath(e.slug)} onClick={() => setDraft('')} className="block px-4 py-2.5 hover:bg-sky-50 dark:hover:bg-ink-800">
                <span className="font-semibold">{e.name}</span>
                {e.term !== e.name && <span className="ml-2 text-sm text-ink-500 dark:text-ink-400">{e.term}</span>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </form>
  );

  const missing = kind === 'term' && !entry;
  const near = missing ? searchEntries(entries, first.split('-').slice(0, 3).join(' '), 6) : [];

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-5">
      {kind === 'term' ? (
        <div className="rounded-2xl bg-[#0B1F3F] p-3 sm:p-4 print:hidden">{searchBox}</div>
      ) : (
        <header className="rounded-2xl bg-[#0B1F3F] text-white p-5 sm:p-7 space-y-4">
          <div className="space-y-2 max-w-3xl">
            <h1 className={`font-serif font-bold leading-tight ${kind === 'home' ? 'text-3xl sm:text-4xl' : 'text-2xl sm:text-3xl'}`}>{head.h1}</h1>
            <p className="text-sm sm:text-base text-sky-100/90">{head.desc}</p>
          </div>
          {searchBox}
        </header>
      )}

      <nav aria-label={site} className="flex gap-1 overflow-x-auto border-b border-paper-300 dark:border-ink-800 -mx-4 px-4 sm:mx-0 sm:px-0 print:hidden">
        {tabs.map((x) => (
          <Link key={x.to} to={x.to} aria-current={x.on ? 'page' : undefined} className={`shrink-0 px-3 py-2.5 text-sm font-semibold border-b-2 -mb-px ${x.on ? 'border-[#146EBE] text-[#146EBE] dark:text-sky-300' : 'border-transparent text-ink-700 dark:text-ink-400 hover:text-[#146EBE]'}`}>
            {x.label}
          </Link>
        ))}
      </nav>

      {kind === 'home' && <HomeView {...view} query={query} />}
      {domain && <DomainView key={domain.id} {...view} domain={domain} />}
      {entry && <TermView key={`${lang}-${entry.slug}`} {...view} entry={entry} />}
      {kind === 'compare' && (pairsFailed ? <LoadFailed /> : pair ? <CompareView c={pair} list={pairs!} /> : pairs && <CompareList list={pairs} />)}
      {kind === 'formulas' && <FormulasView {...view} />}
      {kind === 'notebook' && <NotebookView {...view} />}
      {missing && (
        <section className="space-y-3">
          <h1 className="font-serif text-2xl font-bold">{head.h1}</h1>
          <p>{near.length ? tx({ vi: 'Có thể bạn đang tìm:', en: 'You may be looking for:', zh: '你可能在找：' }) : tx({ vi: 'Hãy thử ô tìm kiếm phía trên.', en: 'Try the search box above.', zh: '请使用上方搜索框。' })}</p>
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {near.map((e) => (
              <TermRow key={e.slug} e={e} showDomain />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
};
