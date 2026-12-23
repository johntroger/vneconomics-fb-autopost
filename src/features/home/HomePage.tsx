import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, FileText, GraduationCap, Layers, Search, X } from 'lucide-react';
import { getCatalogStats } from '../../core/data/catalogStats.ts';
import { getCourses } from '../../core/data/courses.ts';
import { getPosts } from '../../core/data/posts.ts';
import { getProducts } from '../../core/data/products.ts';
import { tx } from '../../core/i18n/i18nService.ts';
import { useTranslation } from '../../core/i18n/index.ts';
import { useSEO } from '../../core/seo/useSEO.ts';
import { HomeLabs } from './HomeLabs.tsx';
import { HomeLearn, HomeVideosAndSites } from './HomeLearn.tsx';
import { HomeLiveMarketBar, useHomeLiveMarket } from './HomeMarketBar.tsx';
import { HomeMarkets } from './HomeMarkets.tsx';
import { HomeNews } from './HomeNews.tsx';
import { HomeYearChallenge } from './HomeYearChallenge.tsx';
import { LINK, WRAP } from './HomeSection.tsx';

const QUICK_SEARCH_TOPICS_VI = ['Cardano', 'Lãi suất', 'AI Agent', 'Kinh tế lượng', 'DeFi'];
const QUICK_SEARCH_TOPICS_EN = ['Cardano', 'Interest Rates', 'AI Agent', 'Econometrics', 'DeFi'];
const QUICK_SEARCH_TOPICS_ZH = ['Cardano', '银行利率', 'AI 智能体', '计量经济学', 'DeFi'];

export const HomePage: React.FC = () => {
  const { lang, isEn, isZh, t } = useTranslation();
  const [globalQuery, setGlobalQuery] = useState('');
  const { bundle, wsConnected } = useHomeLiveMarket();
  const stats = getCatalogStats(lang);
  const allPosts = getPosts(undefined, lang);
  const allProducts = getProducts(lang);
  const allCourses = getCourses(lang);
  // Bảng lãi suất dự phòng cài sẵn không phải số hôm nay, nên không dùng để tính
  const bestRate = bundle.rates.live ? Math.max(0, ...bundle.rates.banks.map((b) => Math.max(b.m12 || 0, b.online?.m12 || 0))) || null : null;

  // Từ điển nặng hơn 40 KB nén mà trang chủ chỉ cần khi có người gõ vào ô tìm kiếm
  const [glossary, setGlossary] = useState<typeof import('../../core/data/glossary.ts') | null>(null);
  const wantsGlossary = globalQuery.trim() !== '';
  useEffect(() => {
    if (!wantsGlossary) return;
    let alive = true;
    void import('../../core/data/glossary.ts').then((m) => alive && setGlossary(m)).catch(() => {});
    return () => {
      alive = false;
    };
  }, [wantsGlossary]);
  const allGlossary = useMemo(() => glossary?.getGlossaryTerms(lang) ?? [], [glossary, lang]);

  const unifiedSearch = useMemo(() => {
    const q = globalQuery.trim().toLowerCase();
    if (q.length < 2) return null;

    const posts = allPosts
      .filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          (p.tldr_summary || p.excerpt).toLowerCase().includes(q),
      )
      .slice(0, 4);

    const courses = allCourses.filter((c) => c.title.toLowerCase().includes(q)).slice(0, 3);
    const products = allProducts
      .filter(
        (pr) =>
          pr.title.toLowerCase().includes(q) ||
          pr.short_description.toLowerCase().includes(q),
      )
      .slice(0, 3);
    const glossary = allGlossary
      .filter(
        (g) =>
          (g.name ?? '').toLowerCase().includes(q) ||
          g.term.toLowerCase().includes(q) ||
          g.short_definition.toLowerCase().includes(q),
      )
      .slice(0, 3);

    const total = posts.length + courses.length + products.length + glossary.length;
    return { posts, courses, products, glossary, total };
  }, [globalQuery, allPosts, allCourses, allProducts, allGlossary]);

  const quickSearchTopics = isZh
    ? QUICK_SEARCH_TOPICS_ZH
    : isEn
      ? QUICK_SEARCH_TOPICS_EN
      : QUICK_SEARCH_TOPICS_VI;

  useSEO({
    title: tx({ vi: "VNEconomics · Tri thức Kinh tế số, Blockchain, AI & Dữ liệu lớn", en: "VNEconomics · Digital Economy, Blockchain, AI & Big Data Research", zh: "VNEconomics · 数字经济、区块链、AI 与大数据研究" }),
    description: tx({ vi: "Chuyên trang Kinh tế số, Tài sản số, Trí tuệ nhân tạo, Digital Marketing & Nghiên cứu khoa học tại Việt Nam. Chuẩn SEO, GEO, AEO.", en: "Digital Economy, Digital Assets, AI, Digital Marketing & Scientific Research knowledge platform. SEO, GEO & AEO optimized.", zh: "数字经济、数字资产、AI、数字营销与科学研究知识平台。已针对 SEO、GEO 和 AEO 进行优化。" }),
    canonicalPath: '/',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'VNEconomics',
      url: 'https://vneconomics.com/',
      inLanguage: tx({ vi: "vi-VN", en: "en-US", zh: "zh-CN" }),
    },
  });

  return (
    <div className="space-y-12 sm:space-y-20 pb-16">
      <HomeLiveMarketBar bundle={bundle} wsConnected={wsConnected} isEn={isEn} label={t('home.marketTickerLabel')} />

      {/* Phần từ thanh giá tới dòng số liệu trên tiêu đề giữ nguyên theo yêu cầu của thầy (17/12/2026) */}
      <section className={`${WRAP} pt-2 sm:pt-4 space-y-6`}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-7 space-y-4 sm:space-y-6">
            <div className="inline-flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] sm:text-xs font-mono font-medium text-editorial-teal dark:text-emerald-400">
              <span>
                {stats.posts} {tx({ vi: "bài phân tích", en: "research articles", zh: "研究文章" })}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {stats.courses} {tx({ vi: "khóa học mở", en: "free courses", zh: "免费课程" })}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {stats.products} {tx({ vi: "ấn phẩm & skills", en: "books & skills", zh: "书籍与技能" })}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {stats.glossary_terms} {tx({ vi: "thuật ngữ", en: "glossary terms", zh: "术语" })}
              </span>
            </div>

            <h1 className="font-serif text-[1.75rem] sm:text-5xl lg:text-[3.35rem] font-bold tracking-tight text-ink-950 dark:text-paper-50 leading-[1.12] [text-wrap:balance]">
              {t('home.heroTitle')}
            </h1>

            <p className="text-[15px] sm:text-lg text-ink-700 dark:text-paper-300 leading-relaxed max-w-[60ch]">
              {t('home.heroDesc')}
            </p>

            {/* Integrated Instant Knowledge Search */}
            <div className="space-y-2.5 max-w-2xl">
              <div className="relative">
                <Search className="w-4 h-4 text-editorial-teal dark:text-emerald-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  aria-label={t('home.searchHeading')}
                  value={globalQuery}
                  onChange={(e) => setGlobalQuery(e.target.value)}
                  placeholder={
                    tx({ vi: "Tìm bài phân tích, khóa học, sách, kinh tế lượng, Cardano...", en: "Search articles, courses, books, Stata/PLS-SEM, Cardano...", zh: "搜索文章、课程、书籍、计量经济学、Cardano..." })
                  }
                  className="w-full pl-11 pr-10 py-3.5 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-900 text-sm text-ink-950 dark:text-paper-50 placeholder:text-ink-500 dark:placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-editorial-teal/30 focus:border-editorial-teal shadow-sm transition-all"
                />
                {globalQuery && (
                  <button
                    type="button"
                    onClick={() => setGlobalQuery('')}
                    aria-label={tx({ vi: "Xóa tìm kiếm", en: "Clear search", zh: "清除搜索" })}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md text-ink-500 hover:text-ink-900 dark:hover:text-paper-100"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1.5 text-xs overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap">
                <span className="text-ink-500 dark:text-ink-400 mr-1 shrink-0 whitespace-nowrap">
                  {tx({ vi: "Tra cứu nhanh:", en: "Quick lookup:", zh: "快速查找：" })}
                </span>
                {quickSearchTopics.map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => setGlobalQuery(topic)}
                    className="shrink-0 whitespace-nowrap px-2.5 py-1 rounded-lg bg-paper-200/80 dark:bg-ink-800 hover:bg-editorial-teal/15 hover:text-editorial-teal text-ink-700 dark:text-paper-300 font-medium transition-colors"
                  >
                    {topic}
                  </button>
                ))}
              </div>
            </div>

        {/* Live Instant Search Drawer when typing >= 2 chars */}
        {unifiedSearch && (
          <div className="rounded-2xl border border-editorial-teal/40 bg-paper-50 dark:bg-ink-900 p-5 sm:p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-paper-200 dark:border-ink-800 pb-3">
              <span className="text-xs font-semibold text-ink-700 dark:text-paper-300">
                {tx({
                  vi: `Tìm thấy ${unifiedSearch.total} kết quả cho “${globalQuery}”`,
                  en: `Found ${unifiedSearch.total} results for "${globalQuery}"`,
                  zh: `找到 ${unifiedSearch.total} 条与 “${globalQuery}” 相关的结果`,
                })}
              </span>
              <button
                type="button"
                onClick={() => setGlobalQuery('')}
                className="text-xs font-semibold text-editorial-teal hover:underline"
              >
                {tx({ vi: "Đóng kết quả", en: "Close", zh: "关闭" })}
              </button>
            </div>

            {unifiedSearch.total === 0 ? (
              <p className="text-xs text-ink-600 dark:text-ink-400">
                {tx({
                  vi: `Chưa có tài liệu khớp chính xác với “${globalQuery}”. Bạn có thể đặt câu hỏi trực tiếp tại `,
                  en: `No exact match for "${globalQuery}". Ask directly in `,
                  zh: `未找到与 “${globalQuery}” 精确匹配的资料。您可以直接前往询问 `,
                })}
                <Link to="/ai-lab/" className="text-editorial-teal font-semibold hover:underline">
                  {tx({ vi: "Trợ lý AI cá nhân", en: "Personal AI Assistant", zh: "个人 AI 助手" })}
                </Link>
                .
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {unifiedSearch.posts.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-bold text-editorial-teal flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5" />{' '}
                      {tx({ vi: "Bài phân tích", en: "Articles", zh: "文章" })} ({unifiedSearch.posts.length})
                    </h3>
                    <div className="space-y-1.5">
                      {unifiedSearch.posts.map((p) => (
                        <Link
                          key={p.slug}
                          to={`/${p.slug}/`}
                          className="block p-2.5 rounded-lg bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800 hover:border-editorial-teal text-xs font-medium text-ink-900 dark:text-paper-100 line-clamp-2"
                        >
                          {p.title}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {unifiedSearch.courses.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-bold text-editorial-navy dark:text-sky-400 flex items-center gap-1.5">
                      <GraduationCap className="w-3.5 h-3.5" />{' '}
                      {tx({ vi: "Khóa học", en: "Courses", zh: "课程" })} ({unifiedSearch.courses.length})
                    </h3>
                    <div className="space-y-1.5">
                      {unifiedSearch.courses.map((c) => (
                        <Link
                          key={c.slug}
                          to={`/course/${c.slug}/`}
                          className="block p-2.5 rounded-lg bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800 hover:border-editorial-teal text-xs font-medium text-ink-900 dark:text-paper-100 line-clamp-2"
                        >
                          {c.title}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {unifiedSearch.products.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-bold text-editorial-amber dark:text-amber-400 flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5" />{' '}
                      {tx({ vi: "Sách & AI Skills", en: "Books & Skills", zh: "书籍与 AI 技能" })} ({unifiedSearch.products.length})
                    </h3>
                    <div className="space-y-1.5">
                      {unifiedSearch.products.map((pr) => (
                        <Link
                          key={pr.slug}
                          to={`/product/${pr.slug}/`}
                          className="block p-2.5 rounded-lg bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800 hover:border-editorial-teal text-xs font-medium text-ink-900 dark:text-paper-100 line-clamp-2"
                        >
                          {pr.title}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {unifiedSearch.glossary.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-bold text-ink-700 dark:text-paper-300 flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5" />{' '}
                      {tx({ vi: "Thuật ngữ", en: "Glossary", zh: "词典" })} ({unifiedSearch.glossary.length})
                    </h3>
                    <div className="space-y-1.5">
                      {unifiedSearch.glossary.map((g) => (
                        <Link
                          key={g.slug}
                          to={`/tu-dien/${g.slug}/`}
                          className="block p-2.5 rounded-lg bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800 hover:border-editorial-teal text-xs font-medium text-ink-900 dark:text-paper-100 line-clamp-2"
                        >
                          {g.name ?? g.term}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

            {/* Clean Primary + Secondary Action Hierarchy */}
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 pt-1">
              <Link
                to="/hoc-vien/"
                className="inline-flex items-center justify-center text-center gap-2 px-3 leading-tight sm:px-5 py-3 rounded-xl bg-editorial-teal hover:bg-[#0d655e] text-white text-sm font-semibold transition-all active:scale-[0.98]"
              >
                <GraduationCap className="w-4 h-4 shrink-0" />
                <span>{t('home.ctaAcademy', { count: stats.courses })}</span>
              </Link>
              <Link
                to="/thu-vien-sach/"
                className="inline-flex items-center justify-center text-center gap-2 px-3 leading-tight sm:px-5 py-3 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-50 dark:bg-ink-900 text-ink-900 dark:text-paper-100 text-sm font-semibold hover:border-editorial-teal transition-all active:scale-[0.98]"
              >
                <BookOpen className="w-4 h-4 shrink-0 text-editorial-teal dark:text-emerald-400" />
                <span>{t('home.ctaLibrary', { count: stats.products })}</span>
              </Link>
            </div>

          </div>

          <div className="lg:col-span-5">
            <HomeYearChallenge depositRate={bestRate} />
          </div>
        </div>
      </section>

      <HomeNews posts={allPosts} />
      <HomeMarkets bundle={bundle} bestRate={bestRate} />
      <HomeLabs />
      <HomeLearn courses={allCourses} products={allProducts} terms={stats.glossary_terms} />
      <HomeVideosAndSites />

      <section aria-labelledby="home-about" className={WRAP}>
        <div className="border-t border-paper-300 dark:border-ink-800 pt-8 sm:pt-10 grid grid-cols-1 lg:grid-cols-12 gap-x-12 gap-y-4">
          <h2 id="home-about" className="lg:col-span-4 font-serif text-2xl sm:text-3xl font-bold tracking-tight text-ink-950 dark:text-paper-50">{t('home.aboutTitle')}</h2>
          <div className="lg:col-span-8 space-y-4">
            <p className="text-base text-ink-700 dark:text-paper-300 leading-relaxed max-w-[68ch]">{t('home.aboutDesc')}</p>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              <Link to="/ve-chung-toi/" className={LINK}>{tx({ vi: 'Sứ mệnh và ban biên tập', en: 'Mission and editorial team', zh: '使命与编辑团队' })}</Link>
              <Link to="/hop-tac-dang-bai/" className={LINK}>{tx({ vi: 'Gửi bài nghiên cứu', en: 'Submit an article', zh: '投稿' })}</Link>
              <Link to="/contact/" className={LINK}>{tx({ vi: 'Liên hệ', en: 'Contact', zh: '联系我们' })}</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
