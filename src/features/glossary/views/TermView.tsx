/** /tu-dien/<slug>/ */
import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bookmark, BookmarkCheck, Check, Link2, Quote, Volume2 } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { getPosts } from '../../../core/data/posts.ts';
import { BTN_GHOST, CARD, Heading } from '../../game/hub/hubUi.tsx';
import type { LexiconEntry } from '../glossaryEnrichment.ts';
import { calculatorFor } from '../glossaryCalculators.ts';
import { apaCitation, fetchDomainTerms, fold, pushRecent, shortName, speak } from '../glossaryData.ts';
import { comparePath, domainMeta, GLOSSARY_BASE, termPath, type TermDetail } from '../glossaryMeta.ts';
import { CalculatorCard, DomainPill, LINK, LinkedText, LoadFailed, tri, useComparisons, type ViewProps } from './glossaryUi.tsx';
import { VietnamSeries } from './VietnamSeries.tsx';
import { useInternalLinks } from '../../../core/seo/internalLinkClient.ts';
import { RelatedCrossSiloPanel } from '../../../core/ui/RelatedCrossSiloPanel.tsx';

export const TermView: React.FC<ViewProps & { entry: LexiconEntry }> = ({ entry, lang, entries, saved, onToggleSave }) => {
  const [state, setState] = useState<{ d: TermDetail | null; failed: boolean }>({ d: null, failed: false });
  const [copied, setCopied] = useState<'link' | 'apa' | null>(null);
  const meta = domainMeta(entry.domain)!;
  const { list: pairs } = useComparisons(lang);
  const internalLinks = useInternalLinks(termPath(entry.slug), lang);

  useEffect(() => {
    let on = true;
    pushRecent(entry.slug);
    fetchDomainTerms(entry.domain, lang)
      .then((m) => on && setState({ d: m[entry.slug] ?? null, failed: !m[entry.slug] }))
      .catch(() => on && setState({ d: null, failed: true }));
    return () => {
      on = false;
    };
  }, [entry.slug, entry.domain, lang]);
  useEffect(() => {
    if (!copied) return;
    const id = window.setTimeout(() => setCopied(null), 2500);
    return () => window.clearTimeout(id);
  }, [copied]);

  const d = state.d;
  const name = shortName(entry.name);
  const url = `https://vneconomics.com${lang === 'vi' ? '' : `/${lang}`}${termPath(entry.slug)}`;
  const isSaved = saved.includes(entry.slug);

  const articles = useMemo(() => {
    const keys = [...new Set([shortName(entry.name), shortName(entry.term)].map(fold))].filter((k) => k.length >= 4 || /[\u4e00-\u9fff]{2,}/.test(k));
    if (!keys.length) return [];
    return getPosts(undefined, lang)
      .filter((p) => {
        const t = ` ${fold(p.title).replace(/[^\p{L}\p{N}]+/gu, ' ')} `;
        return keys.some((k) => (/[\u4e00-\u9fff]/.test(k) ? t.includes(k) : t.includes(` ${k} `)));
      })
      .slice(0, 4);
  }, [entry, lang]);

  const siblings = useMemo(() => {
    const same = entries.filter((e) => e.domain === entry.domain);
    const i = same.findIndex((e) => e.slug === entry.slug);
    return { prev: same[i - 1], next: same[i + 1] };
  }, [entries, entry]);

  const copy = (what: 'link' | 'apa') => {
    const text = what === 'link' ? url : apaCitation(name, url, lang);
    navigator.clipboard?.writeText(text).then(
      () => setCopied(what),
      () => {},
    );
  };

  const links: [string, string][] = useMemo(() => {
    const base: [string, string][] = d ? [...d.rel, ...d.back] : [];
    const seen = new Set(base.map(([s]) => s));
    for (const item of internalLinks.related) {
      const s = item.path.replace(/^\/tu-dien\/|\/$/g, '');
      if (s && s !== entry.slug && !seen.has(s)) {
        seen.add(s);
        base.push([s, item.title]);
      }
    }
    return base;
  }, [d, internalLinks.related, entry.slug]);
  const used = new Set<string>([entry.slug]);
  const others = d ? ([d.n[lang === 'vi' ? 1 : 0], d.n[lang === 'zh' ? 1 : 2]] as const).filter((x) => x && x !== entry.name) : entry.term !== entry.name ? [entry.term] : [];
  const cmp = (pairs ?? []).filter((c) => c.a === entry.slug || c.b === entry.slug);

  return (
    <article className="space-y-5">
      <nav aria-label="Breadcrumb" className="text-sm flex flex-wrap items-center gap-x-2 gap-y-1">
        <Link to={GLOSSARY_BASE} className={LINK}>
          {tx({ vi: 'Từ điển', en: 'Glossary', zh: '词典' })}
        </Link>
        <span aria-hidden>/</span>
        <DomainPill id={entry.domain} link />
      </nav>

      <header className="space-y-3 border-l-4 pl-4 sm:pl-5" style={{ borderColor: meta.color }}>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold leading-tight text-ink-950 dark:text-paper-50">{entry.name}</h1>
        {others.length > 0 && <p className="text-ink-500 dark:text-ink-400">{[...new Set(others)].join(' · ')}</p>}
        <p className="text-lg sm:text-xl leading-relaxed max-w-3xl text-ink-950 dark:text-paper-50">{entry.coreDefinition}</p>
        <div className="flex flex-wrap gap-2 pt-1">
          <button type="button" onClick={() => onToggleSave(entry.slug)} aria-pressed={isSaved} className={BTN_GHOST}>
            {isSaved ? <BookmarkCheck className="w-4 h-4 text-[#146EBE]" /> : <Bookmark className="w-4 h-4" />}
            {isSaved ? tx({ vi: 'Đã lưu', en: 'Saved', zh: '已收藏' }) : tx({ vi: 'Lưu vào sổ tay', en: 'Save to notebook', zh: '收藏到笔记' })}
          </button>
          <button type="button" onClick={() => speak(entry.term)} className={BTN_GHOST}>
            <Volume2 className="w-4 h-4" /> {tx({ vi: 'Nghe tiếng Anh', en: 'Listen', zh: '听英文' })}
          </button>
          <button type="button" onClick={() => copy('link')} className={BTN_GHOST}>
            {copied === 'link' ? <Check className="w-4 h-4" /> : <Link2 className="w-4 h-4" />}
            {copied === 'link' ? tx({ vi: 'Đã chép', en: 'Copied', zh: '已复制' }) : tx({ vi: 'Chép liên kết', en: 'Copy link', zh: '复制链接' })}
          </button>
        </div>
      </header>

      {state.failed && <LoadFailed />}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px] items-start">
        <div className="space-y-5 min-w-0">
          {!d && !state.failed && <div aria-hidden className="h-40 rounded-2xl bg-paper-200 dark:bg-ink-900 animate-pulse" />}
          {d && (d.more || d.ex || d.mix) && (
            <section className={`${CARD} space-y-5`}>
              {d.more && (
                <Block title={tx({ vi: 'Cách hoạt động', en: 'How it works', zh: '运作方式' })}>
                  <LinkedText text={d.more} links={links} used={used} />
                </Block>
              )}
              {d.ex && (
                <Block title={tx({ vi: 'Ví dụ', en: 'Example', zh: '示例' })}>
                  <LinkedText text={d.ex} links={links} used={used} />
                </Block>
              )}
              {d.mix && (
                <Block title={tx({ vi: 'Dễ nhầm ở đâu', en: 'Where people go wrong', zh: '易混之处' })}>
                  <LinkedText text={d.mix} links={links} used={used} />
                </Block>
              )}
            </section>
          )}
          {d && (d.f || calculatorFor(entry.slug)) && (
            <section className={`${CARD} space-y-4`}>
              <Heading>{calculatorFor(entry.slug) ? tx({ vi: 'Công thức và tính thử', en: 'Formula and calculator', zh: '公式与计算' }) : tx({ vi: 'Công thức', en: 'Formula', zh: '公式' })}</Heading>
              {d.f && <p className="font-serif text-lg sm:text-xl overflow-x-auto">{d.f}</p>}
              <CalculatorCard key={entry.slug} slug={entry.slug} />
            </section>
          )}
          <VietnamSeries key={entry.slug} slug={entry.slug} color={meta.color} />
          {cmp.map((c) => (
            <section key={c.slug} className={`${CARD} space-y-2`}>
              <Heading>{tx({ vi: `${c.na} khác ${c.nb} ở đâu?`, en: `${c.na} vs ${c.nb}`, zh: `${c.na} 与 ${c.nb} 有何不同？` })}</Heading>
              <p className="leading-relaxed">{c.sum}</p>
              <Link to={comparePath(c.slug)} className={`${LINK} inline-flex items-center gap-1 text-sm`}>
                {tx({ vi: 'Xem bảng so sánh', en: 'See the comparison table', zh: '查看对比表' })} <ArrowRight className="w-4 h-4" />
              </Link>
            </section>
          ))}
          {d && (
            <section className={`${CARD} space-y-3`}>
              <Heading>{tx({ vi: 'Nguồn và trích dẫn', en: 'Sources and citation', zh: '来源与引用' })}</Heading>
              {d.src.length > 0 && (
                <ul className="space-y-1.5 text-sm list-disc pl-5">
                  {d.src.map(([label, href]) => (
                    <li key={label}>
                      <a href={href} target="_blank" rel="noopener noreferrer" className={LINK}>
                        {label}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
              <p className="text-sm break-words">{apaCitation(name, url, lang)}</p>
              <button type="button" onClick={() => copy('apa')} className={BTN_GHOST}>
                {copied === 'apa' ? <Check className="w-4 h-4" /> : <Quote className="w-4 h-4" />}
                {copied === 'apa' ? tx({ vi: 'Đã chép', en: 'Copied', zh: '已复制' }) : tx({ vi: 'Chép trích dẫn APA', en: 'Copy APA citation', zh: '复制 APA 引用' })}
              </button>
            </section>
          )}
        </div>

        <aside className="space-y-5">
          {links.length > 0 && (
            <section className={`${CARD} space-y-2`}>
              <Heading>{tx({ vi: 'Thuật ngữ liên quan', en: 'Related terms', zh: '相关术语' })}</Heading>
              <ul className="space-y-1">
                {links.map(([s, n]) => (
                  <li key={s}>
                    <Link to={termPath(s)} className={`${LINK} block py-1 text-sm`}>
                      {n}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <section className={`${CARD} space-y-2`}>
            <Heading>{tx({ vi: 'Thực hành', en: 'Practise', zh: '动手实践' })}</Heading>
            <ul className="space-y-1">
              {[...meta.links, ['/luyen-tap/the-ghi-nho/', ['Ôn bằng thẻ ghi nhớ', 'Review with flashcards', '用记忆卡复习']] as const].map(([to, label]) => (
                <li key={to}>
                  <Link to={to} className={`${LINK} inline-flex items-center gap-1 py-1 text-sm`}>
                    {tri(label)} <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
          {articles.length > 0 && (
            <section className={`${CARD} space-y-2`}>
              <Heading>{tx({ vi: 'Bài viết trên VNEconomics', en: 'Articles on VNEconomics', zh: 'VNEconomics 文章' })}</Heading>
              <ul className="space-y-2">
                {articles.map((p) => (
                  <li key={p.slug}>
                    <Link to={`/${p.slug}/`} className={`${LINK} text-sm leading-snug`}>
                      {p.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <RelatedCrossSiloPanel items={internalLinks.crossSilo} compact />
        </aside>
      </div>

      <nav aria-label={tx({ vi: 'Mục trước, mục sau', en: 'Previous and next', zh: '上一条、下一条' })} className="flex justify-between gap-4 border-t border-paper-300 dark:border-ink-800 pt-4 text-sm">
        {siblings.prev ? <Link to={termPath(siblings.prev.slug)} className={LINK}>← {siblings.prev.name}</Link> : <span />}
        {siblings.next ? <Link to={termPath(siblings.next.slug)} className={`${LINK} text-right`}>{siblings.next.name} →</Link> : <span />}
      </nav>
    </article>
  );
};

const Block: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="space-y-1.5 leading-relaxed">
    <h2 className="font-serif text-lg font-bold text-ink-950 dark:text-paper-50">{title}</h2>
    {children}
  </div>
);
