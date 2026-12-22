/**
 * Trang Luyện tập.
 * - /luyen-tap/          : tổng quan (việc nên làm tiếp, nhiệm vụ ngày, cơ sở khoa học, FAQ)
 * - /luyen-tap/<mục>/    : phiên hôm nay, trắc nghiệm, bài tính toán, thẻ ghi nhớ, câu sai, thi thử, phân tích
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, LogIn, X } from 'lucide-react';
import { useTranslation } from '../../core/i18n/index.ts';
import { tx } from '../../core/i18n/i18nService.ts';
import { useSEO } from '../../core/seo/useSEO.ts';
import { AuthModal } from '../account/AuthModal.tsx';
import { hasRegisteredAccount } from '../game/vneGameService.ts';
import { getLexiconEntries } from '../glossary/glossaryEnrichment.ts';
import { PRACTICE_BASE, PRACTICE_FAQ, PRACTICE_SECTIONS, practiceSectionBySlug, sectionPath, type PracticeSectionId } from './practiceContent.ts';
import { dueMistakes, fetchArticlePracticeQuestions, getAttempts, getLocalizedPracticeQuestions, getSrsMap, isSrsDue, type PracticeQuestion } from './practiceEngine.ts';
import { AnalyticsSection } from './sections/AnalyticsSection.tsx';
import { CardsSection } from './sections/CardsSection.tsx';
import { ExamSection } from './sections/ExamSection.tsx';
import { MistakesSection } from './sections/MistakesSection.tsx';
import { OverviewSection } from './sections/OverviewSection.tsx';
import { ProblemsSection } from './sections/ProblemsSection.tsx';
import { QuizSection } from './sections/QuizSection.tsx';
import { TodaySection } from './sections/TodaySection.tsx';
import type { SectionProps } from './sections/practiceUi.tsx';

const SECTION_COMPONENTS: Record<PracticeSectionId, React.FC<SectionProps>> = {
  today: TodaySection,
  quiz: QuizSection,
  problems: ProblemsSection,
  cards: CardsSection,
  mistakes: MistakesSection,
  exam: ExamSection,
  analytics: AnalyticsSection,
};

export const PracticeArenaPage: React.FC = () => {
  const { lang, t } = useTranslation();
  const slug = (useParams()['*'] || '').split('/').filter(Boolean)[0];
  const section = practiceSectionBySlug(slug);
  const [articles, setArticles] = useState<PracticeQuestion[]>([]);
  const [version, setVersion] = useState(0);
  const [notice, setNotice] = useState<{ ok: boolean; msg: string } | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const refresh = useCallback(() => setVersion((v) => v + 1), []);
  const notify = useCallback((ok: boolean, msg: string) => setNotice({ ok, msg }), []);
  const bank = useMemo(() => getLocalizedPracticeQuestions(lang), [lang]);

  useEffect(() => {
    let on = true;
    void fetchArticlePracticeQuestions(lang).then((items) => on && setArticles(items));
    return () => {
      on = false;
    };
  }, [lang]);
  useEffect(() => {
    if (!notice) return;
    const id = window.setTimeout(() => setNotice(null), 6000);
    return () => window.clearTimeout(id);
  }, [notice]);

  const name = tx({ vi: 'Luyện tập', en: 'Practice', zh: '练习' });
  const title = section
    ? `${tx(section.title)} | ${name} VNEconomics`
    : tx({
        vi: 'Luyện tập Kinh tế số, Blockchain, AI, Marketing: trắc nghiệm, bài tính, thi thử | VNEconomics',
        en: 'Practise the digital economy, blockchain, AI and marketing: quizzes, problems, mock exams | VNEconomics',
        zh: '数字经济、区块链、AI 与营销练习：测验、计算题、模拟考试 | VNEconomics',
      });
  const desc = section ? tx(section.summary) : t('practice.desc');
  const path = section ? sectionPath(section.id) : PRACTICE_BASE;
  const jsonLd = useMemo(() => {
    const page = { '@context': 'https://schema.org', '@type': ['WebPage', 'LearningResource'], name: title, description: desc, url: `https://vneconomics.com${path}`, learningResourceType: 'Practice problem', isAccessibleForFree: true };
    if (section) return [page];
    return [page, { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: PRACTICE_FAQ.map((f) => ({ '@type': 'Question', name: tx(f.q), acceptedAnswer: { '@type': 'Answer', text: tx(f.a) } })) }];
  }, [section, title, desc, path]);
  useSEO({ title, description: desc, canonicalPath: path, jsonLd });

  const stats = useMemo(() => {
    const map = getSrsMap();
    const attempts = getAttempts();
    return {
      answers: attempts.length,
      rate: attempts.length ? Math.round((attempts.filter((a) => a.ok).length / attempts.length) * 100) : null,
      cards: getLexiconEntries(lang).filter((e) => isSrsDue(map[e.slug])).length,
      mistakes: dueMistakes().length,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version, lang, slug]);

  if (slug && !section) return <Navigate to={PRACTICE_BASE} replace />;

  const Body = section ? SECTION_COMPONENTS[section.id] : OverviewSection;
  const badge: Partial<Record<PracticeSectionId, number>> = { cards: stats.cards, mistakes: stats.mistakes };
  const tabs = [{ id: undefined, to: PRACTICE_BASE, tab: tx({ vi: 'Tổng quan', en: 'Overview', zh: '概览' }) }, ...PRACTICE_SECTIONS.map((s) => ({ id: s.id, to: sectionPath(s.id), tab: tx(s.tab) }))];
  const figures: [string, React.ReactNode][] = [
    [tx({ vi: 'Câu đã làm', en: 'Answered', zh: '已作答' }), stats.answers],
    [tx({ vi: 'Tỷ lệ đúng', en: 'Accuracy', zh: '正确率' }), stats.rate === null ? '—' : `${stats.rate}%`],
    [tx({ vi: 'Thẻ đến hạn', en: 'Cards due', zh: '到期卡片' }), stats.cards],
    [tx({ vi: 'Câu sai đến hạn', en: 'Mistakes due', zh: '到期错题' }), stats.mistakes],
  ];

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-5">
      <header className="rounded-2xl bg-[#0B1F3F] text-white p-5 sm:p-7 grid lg:grid-cols-[1fr_auto] gap-6 items-center">
        <div className="space-y-2 max-w-3xl">
          <h1 className={`font-serif font-bold leading-tight ${section ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-4xl'}`}>{section ? tx(section.title) : t('practice.title')}</h1>
          <p className="text-sm sm:text-base text-sky-100/90">{desc}</p>
        </div>
        <dl className={`rounded-xl bg-white/10 p-4 grid-cols-2 gap-x-8 gap-y-3 lg:w-80 ${section ? 'hidden lg:grid' : 'grid'}`}>
          {figures.map(([label, value]) => (
            <div key={label} className="flex flex-col-reverse">
              <dt className="text-xs text-sky-100">{label}</dt>
              <dd className="text-2xl font-bold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </header>

      <nav aria-label={name} className="flex gap-1 overflow-x-auto border-b border-paper-300 dark:border-ink-800 -mx-4 px-4 sm:mx-0 sm:px-0">
        {tabs.map((x) => {
          const on = x.id === section?.id;
          const n = x.id ? badge[x.id] : 0;
          return (
            <Link
              key={x.to}
              to={x.to}
              aria-current={on ? 'page' : undefined}
              ref={on ? (el) => el?.parentElement?.scrollTo?.({ left: Math.max(0, el.offsetLeft - 80) }) : undefined}
              className={`shrink-0 px-3 py-2.5 text-sm font-semibold border-b-2 -mb-px inline-flex items-center gap-1.5 ${on ? 'border-[#146EBE] text-[#146EBE] dark:text-sky-300' : 'border-transparent text-ink-700 dark:text-ink-400 hover:text-[#146EBE]'}`}
            >
              {x.tab}
              {!!n && <span className="rounded-full bg-amber-400 text-[#0B1F3F] text-[11px] font-bold px-1.5 min-w-[18px] text-center tabular-nums">{n}</span>}
            </Link>
          );
        })}
      </nav>

      {!section && !hasRegisteredAccount() && (
        <div className="flex flex-wrap items-center gap-3 text-sm rounded-xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-900 px-4 py-3">
          <span className="flex-1 min-w-[14rem]">{tx({ vi: 'Luyện tập không cần tài khoản. Đăng nhập miễn phí nếu muốn nhận VNE Points.', en: 'No account is needed to practise. Sign in for free to collect VNE Points.', zh: '练习无需账户。免费登录即可领取 VNE 积分。' })}</span>
          <button type="button" onClick={() => setAuthOpen(true)} className="inline-flex items-center gap-1.5 font-bold text-[#146EBE] dark:text-sky-300 hover:underline">
            <LogIn className="w-4 h-4" /> {tx({ vi: 'Đăng nhập', en: 'Sign in', zh: '登录' })}
          </button>
        </div>
      )}

      <Body key={`${lang}-${section?.id ?? 'home'}`} lang={lang} bank={bank} articles={articles} version={version} refresh={refresh} notify={notify} />

      <div aria-live="polite" className="fixed inset-x-4 bottom-20 lg:bottom-6 z-40 flex justify-center pointer-events-none">
        {notice && (
          <div className={`pointer-events-auto flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-lg ${notice.ok ? 'bg-emerald-700' : 'bg-amber-700'}`}>
            {notice.ok ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <AlertCircle className="w-5 h-5 shrink-0" />}
            {notice.msg}
            <button type="button" onClick={() => setNotice(null)} aria-label={tx({ vi: 'Đóng', en: 'Close', zh: '关闭' })}>
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} onSuccess={() => { setAuthOpen(false); refresh(); }} />
    </div>
  );
};
