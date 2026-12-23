import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { AI_NEWS_PILLAR, DIGITAL_ASSET_NEWS_PILLAR, getLocalizedPillar, TOPIC_PILLARS, VN_ECONOMIC_NEWS_PILLAR } from '../../core/config/pillars.ts';
import type { CatalogPost } from '../../core/data/catalogTypes.ts';
import { coverImageProps, handleCoverImageError, resolveMediaUrl } from '../../core/data/media.ts';
import { tx } from '../../core/i18n/i18nService.ts';
import { useTranslation } from '../../core/i18n/index.ts';
import { FOCUS, LINK, SectionHead, WRAP } from './HomeSection.tsx';

const DESKS = [VN_ECONOMIC_NEWS_PILLAR, DIGITAL_ASSET_NEWS_PILLAR, AI_NEWS_PILLAR];
const TITLE = 'font-serif font-bold text-ink-950 dark:text-paper-50 group-hover:text-editorial-teal dark:group-hover:text-emerald-400 transition-colors';
const META = 'text-[13px] text-ink-700 dark:text-paper-300';
const newestFirst = (a: CatalogPost, b: CatalogPost) => b.published_at.localeCompare(a.published_at);

/** yyyy-mm-dd thành 23/12 (vi), 12/23 (en, zh) */
const shortDate = (iso: string): string => {
  const [, m, d] = iso.slice(0, 10).split('-');
  return tx({ vi: `${d}/${m}`, en: `${m}/${d}`, zh: `${m}/${d}` });
};

export const HomeNews: React.FC<{ posts: CatalogPost[] }> = ({ posts }) => {
  const { lang } = useTranslation();
  const byPillar = useMemo(() => {
    const map: Record<string, CatalogPost[]> = {};
    for (const p of [...posts].sort(newestFirst)) (map[p.pillar_slug] ??= []).push(p);
    return map;
  }, [posts]);
  const [lead, ...rest] = useMemo(() => TOPIC_PILLARS.flatMap((p) => byPillar[p.slug] ?? []).sort(newestFirst).slice(0, 5), [byPillar]);
  const pillarName = (slug: string) => {
    const p = TOPIC_PILLARS.find((x) => x.slug === slug);
    return p ? getLocalizedPillar(p, lang).name : '';
  };
  const meta = (p: CatalogPost) => `${pillarName(p.pillar_slug)}, ${tx({ vi: `${p.reading_minutes} phút đọc`, en: `${p.reading_minutes} min read`, zh: `阅读 ${p.reading_minutes} 分钟` })}`;
  const cadences = [
    { slug: 'theo-ngay', label: tx({ vi: 'Ngày', en: 'Daily', zh: '日' }) },
    { slug: 'theo-tuan', label: tx({ vi: 'Tuần', en: 'Weekly', zh: '周' }) },
    { slug: 'theo-thang', label: tx({ vi: 'Tháng', en: 'Monthly', zh: '月' }) },
    { slug: 'theo-nam', label: tx({ vi: 'Năm', en: 'Annual', zh: '年' }) },
  ];

  return (
    <section aria-labelledby="home-news" className={`${WRAP} space-y-6 sm:space-y-8`}>
      <SectionHead
        id="home-news"
        title={tx({ vi: 'Bài mới và bản tin hôm nay', en: 'New analysis and today’s briefings', zh: '最新分析与今日快讯' })}
      />

      {lead && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10">
          <Link to={`/${lead.slug}/`} className={`group lg:col-span-7 block rounded-2xl ${FOCUS}`}>
            {resolveMediaUrl(lead.featured_image) && (
              <div className="aspect-[16/9] rounded-2xl overflow-hidden bg-paper-200 dark:bg-ink-800">
                <img {...coverImageProps(resolveMediaUrl(lead.featured_image), '(min-width: 1024px) 760px, 94vw')} alt="" onError={handleCoverImageError} className="w-full h-full object-cover" />
              </div>
            )}
            <h3 className={`${TITLE} mt-4 text-2xl sm:text-[2rem] leading-[1.2] [text-wrap:balance]`}>{lead.title}</h3>
            <p className="mt-2 text-[15px] sm:text-base leading-relaxed text-ink-700 dark:text-paper-300 line-clamp-3 max-w-[68ch]">{lead.tldr_summary || lead.excerpt}</p>
            <p className={`mt-2 ${META}`}>{meta(lead)}</p>
          </Link>

          <ul className="lg:col-span-5 flex flex-col divide-y divide-paper-300 dark:divide-ink-800">
            {rest.map((p) => {
              const img = resolveMediaUrl(p.featured_image);
              return (
                <li key={p.slug} className="flex-1 py-4 first:pt-0 last:pb-0">
                  <Link to={`/${p.slug}/`} className={`group flex items-start gap-4 rounded-lg ${FOCUS}`}>
                    <div className="min-w-0 flex-1">
                      <h3 className={`${TITLE} text-[17px] sm:text-xl leading-snug line-clamp-3`}>{p.title}</h3>
                      <p className={`mt-1.5 ${META}`}>{meta(p)}</p>
                    </div>
                    {img && (
                      <div className="w-24 sm:w-32 shrink-0 aspect-[4/3] rounded-lg overflow-hidden bg-paper-200 dark:bg-ink-800">
                        <img {...coverImageProps(img, '128px')} alt="" onError={handleCoverImageError} className="w-full h-full object-cover" />
                      </div>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-x-10 gap-y-8 border-t border-paper-300 dark:border-ink-800 pt-6 sm:pt-8">
        {DESKS.map((raw) => {
          const desk = getLocalizedPillar(raw, lang);
          return (
            <div key={desk.slug} className="flex flex-col">
              <h3 className="text-base font-bold text-ink-950 dark:text-paper-50">
                <Link to={`/${desk.slug}/`} className={`hover:underline underline-offset-4 rounded ${FOCUS}`}>{desk.name}</Link>
              </h3>
              <ul className="mt-3 space-y-3 flex-1">
                {(byPillar[desk.slug] ?? []).slice(0, 3).map((p) => (
                  <li key={p.slug}>
                    <Link to={`/${p.slug}/`} className={`group flex gap-3 rounded ${FOCUS}`}>
                      <span className={`${META} tabular-nums w-12 shrink-0 pt-px`}>{shortDate(p.published_at)}</span>
                      <span className="text-[15px] leading-snug font-medium text-ink-900 dark:text-paper-100 group-hover:text-editorial-teal dark:group-hover:text-emerald-400 line-clamp-3">{p.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="mt-3 flex gap-4 text-sm">
                {cadences.map((c) => (
                  <Link key={c.slug} to={`/${desk.slug}/${c.slug}/`} className={`${LINK} ${FOCUS} py-1`}>{c.label}</Link>
                ))}
              </p>
            </div>
          );
        })}
        <div>
          <h3 className="text-base font-bold text-ink-950 dark:text-paper-50">{tx({ vi: 'Đọc theo chủ đề', en: 'Browse by topic', zh: '按主题阅读' })}</h3>
          <ul className="mt-2 text-[15px]">
            {TOPIC_PILLARS.map((raw) => {
              const p = getLocalizedPillar(raw, lang);
              return (
                <li key={p.slug}>
                  <Link to={`/${p.slug}/`} className={`group flex items-baseline justify-between gap-3 py-1.5 rounded ${FOCUS}`}>
                    <span className="font-medium text-ink-900 dark:text-paper-100 group-hover:text-editorial-teal dark:group-hover:text-emerald-400">{p.name}</span>
                    <span className={`${META} tabular-nums`}>{byPillar[p.slug]?.length ?? 0}</span>
                  </Link>
                </li>
              );
            })}
            <li>
              <Link to="/tin-quoc-te/" className={`block py-1.5 font-medium text-ink-900 dark:text-paper-100 hover:text-editorial-teal dark:hover:text-emerald-400 rounded ${FOCUS}`}>
                {tx({ vi: 'Tin quốc tế từ PR Newswire', en: 'International wire from PR Newswire', zh: 'PR Newswire 国际新闻' })}
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
};
