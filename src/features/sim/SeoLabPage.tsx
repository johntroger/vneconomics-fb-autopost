/**
 * Phòng Thí nghiệm SEO & Tìm kiếm AI (/mo-phong/seo-tim-kiem-ai/).
 * - /mo-phong/seo-tim-kiem-ai/            : tổng quan, số liệu 2026, lộ trình 7 bài, FAQ
 * - /mo-phong/seo-tim-kiem-ai/<slug-bài>/ : từng bài
 * Toán ở src/features/sim/seo/seModels.ts, số công bố viết tay kèm nguồn ở seData.ts (SE_UPDATED).
 * Tiến độ và ván đấu trường lưu trên trình duyệt. Cố vấn AI dùng khóa cá nhân (BYOK).
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Award, BookOpen, Bot, CheckCircle2, ChevronDown, Coins, ExternalLink, FileCode2, ListChecks, Loader2, MousePointerClick, Network, Quote, RotateCcw, Search, ShieldCheck, Sparkles, TrendingDown, Trophy } from 'lucide-react';
import { useTranslation } from '../../core/i18n/index.ts';
import { tx } from '../../core/i18n/i18nService.ts';
import { useSEO } from '../../core/seo/useSEO.ts';
import { callUserAI } from '../ai/userAIService.ts';
import { LabReport, type LabAdvice } from './report/LabReport.tsx';
import { getPointsState, POINTS_UPDATED_EVENT, recordLearningActivity } from '../game/vneGameService.ts';
import { SE_DISCLAIMER, SE_FAQ, SE_MODULES, SE_NAME, SE_SEO_DESC, SE_SEO_TITLE, moduleBySlug, moduleIndex, type SeModuleId, type SeModuleMeta } from './seo/seContent.ts';
import { AIO_DROP, CITED_FROM, PEW, SE_SOURCES, SE_UPDATED } from './seo/seData.ts';
import { ArenaLesson } from './seo/lessonArena.tsx';
import { AccessLesson, GeoLesson, TrafficLesson } from './seo/lessonsAi.tsx';
import { KeywordLesson, LinkLesson, RankLesson } from './seo/lessonsSearch.tsx';
import { type LessonProps, p100 } from './seo/seUi.tsx';

const BASE = '/mo-phong/seo-tim-kiem-ai/';
const PROGRESS_KEY = 'vne_seo_lab_progress_v1';

const MODULE_ICONS: Record<SeModuleId, React.ComponentType<{ className?: string }>> = { rank: Search, keywords: ListChecks, links: Network, access: FileCode2, traffic: MousePointerClick, geo: Quote, arena: Trophy };
const MODULE_COMPONENTS: Record<SeModuleId, React.FC<LessonProps>> = { rank: RankLesson, keywords: KeywordLesson, links: LinkLesson, access: AccessLesson, traffic: TrafficLesson, geo: GeoLesson, arena: ArenaLesson };

function useProgress() {
  const [done, setDone] = useState<Set<SeModuleId>>(() => {
    try {
      const arr = JSON.parse(localStorage.getItem(PROGRESS_KEY) || '[]') as string[];
      return new Set(arr.filter((id): id is SeModuleId => SE_MODULES.some((m) => m.id === id)));
    } catch {
      return new Set();
    }
  });
  const save = (next: Set<SeModuleId>) => {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify([...next]));
    } catch {
      // bỏ qua lỗi bộ nhớ
    }
  };
  const mark = useCallback((id: SeModuleId) => {
    setDone((s) => {
      if (s.has(id)) return s;
      const next = new Set(s);
      next.add(id);
      save(next);
      recordLearningActivity('lab');
      return next;
    });
  }, []);
  const reset = useCallback(() => {
    setDone(new Set());
    save(new Set());
  }, []);
  return { done, mark, reset };
}

function useVnePoints() {
  const [points, setPoints] = useState(() => getPointsState().totalPoints);
  useEffect(() => {
    const sync = () => setPoints(getPointsState().totalPoints);
    window.addEventListener(POINTS_UPDATED_EVENT, sync);
    return () => window.removeEventListener(POINTS_UPDATED_EVENT, sync);
  }, []);
  return points;
}

/* ─────────────── Thành phần chung ─────────────── */

const HERO = 'rounded-2xl bg-gradient-to-r from-[#0f172a] via-[#312e81] to-[#4338ca] text-white';

const ProgressBar: React.FC<{ done: number; total: number }> = ({ done, total }) => (
  <div className="space-y-1">
    <div className="flex justify-between text-[11px] font-semibold text-indigo-50">
      <span>{tx({ vi: 'Tiến độ của bạn', en: 'Your progress', zh: '你的进度' })}</span>
      <span className="tabular-nums">
        {done}/{total} {tx({ vi: 'bài', en: 'lessons', zh: '课' })}
      </span>
    </div>
    <div className="h-2 rounded-full overflow-hidden bg-white/20">
      <div className="h-full rounded-full bg-amber-300 transition-all" style={{ width: `${(done / total) * 100}%` }} />
    </div>
  </div>
);

const AiAdvisor: React.FC<{ summary: string; moduleTitle: string; onAdvice: (a: LabAdvice) => void }> = ({ summary, moduleTitle, onAdvice }) => {
  const [advice, setAdvice] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  useEffect(() => {
    setAdvice('');
    setErr('');
  }, [moduleTitle]);
  const ask = async () => {
    setBusy(true);
    setAdvice('');
    setErr('');
    try {
      const lang = tx({ vi: 'tiếng Việt', en: 'English', zh: '简体中文' });
      const prompt = `You are a senior SEO practitioner and digital marketing lecturer coaching Vietnamese university students in a hands-on SEO and AI search lab. Reply in ${lang}, under 220 words, plain text with short numbered points.
Lesson: ${moduleTitle}.
The student's current experiment (numbers computed live by the VNEconomics SEO & AI Search Lab):
${summary || '(no data yet)'}
1) Interpret these numbers in one or two sentences, in practical SEO terms.
2) Name the single biggest methodological pitfall or caveat in this set-up.
3) Suggest 3 concrete next experiments or actions for a Vietnamese website, with reasons.
Be precise and do not invent numbers or claim to know Google's private ranking weights.`;
      const text = await callUserAI({ prompt });
      setAdvice(text);
      onAdvice({ text, summary });
    } catch (e) {
      setErr(e instanceof Error ? e.message : tx({ vi: 'Hãy kết nối khóa AI cá nhân tại Trợ lý AI để dùng Cố vấn.', en: 'Connect your personal AI key in the AI Lab to use the Advisor.', zh: '请在 AI 实验室连接个人 AI 密钥以使用顾问。' }));
    } finally {
      setBusy(false);
    }
  };
  return (
    <section className="rounded-2xl border border-violet-200 dark:border-violet-900 bg-violet-50/60 dark:bg-violet-950/20 p-4 sm:p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-base font-bold inline-flex items-center gap-2">
            <Bot className="w-5 h-5 text-violet-600" /> {tx({ vi: 'Cố vấn AI cho bài này', en: 'AI coach for this lesson', zh: '本课 AI 教练' })}
          </h2>
          <p className="text-xs text-ink-600 dark:text-ink-400">
            {tx({ vi: 'Gửi đúng các con số thí nghiệm bạn đang xem cho AI nhận xét, bằng khóa AI cá nhân của bạn (BYOK).', en: 'Sends the exact experiment numbers on screen to an AI for feedback, using your own AI key (BYOK).', zh: '用你自己的 AI 密钥（BYOK），把屏幕上的实验数字发送给 AI 点评。' })}
          </p>
        </div>
        <button type="button" onClick={ask} disabled={busy} className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 hover:bg-violet-700 disabled:opacity-60 text-white text-xs font-bold px-4 py-2.5">
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          {tx({ vi: 'Nhận xét thí nghiệm của tôi', en: 'Review my experiment', zh: '点评我的实验' })}
        </button>
      </div>
      {err && (
        <p className="text-xs text-amber-800 dark:text-amber-300">
          {err}{' '}
          <Link to="/ai-lab/" className="underline font-bold">
            {tx({ vi: 'Mở Trợ lý AI', en: 'Open AI Lab', zh: '打开 AI 实验室' })}
          </Link>
        </p>
      )}
      {advice && <div className="rounded-xl bg-white dark:bg-ink-950 border border-violet-200 dark:border-violet-900 p-3 text-sm whitespace-pre-wrap leading-relaxed">{advice}</div>}
    </section>
  );
};

const Faq: React.FC = () => {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="space-y-2" aria-labelledby="se-faq">
      <h2 id="se-faq" className="font-bold text-lg">
        {tx({ vi: 'Câu hỏi thường gặp', en: 'Frequently asked questions', zh: '常见问题' })}
      </h2>
      {SE_FAQ.map((f, i) => (
        <div key={i} className="rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950">
          <button type="button" onClick={() => setOpen(open === i ? null : i)} className="w-full flex items-center justify-between gap-2 px-4 py-3 text-left text-sm font-semibold" aria-expanded={open === i}>
            {tx(f.q)}
            <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${open === i ? 'rotate-180' : ''}`} />
          </button>
          {open === i && <p className="px-4 pb-3 text-sm text-ink-700 dark:text-ink-300 leading-relaxed">{tx(f.a)}</p>}
        </div>
      ))}
    </section>
  );
};

const Sources: React.FC = () => (
  <div className="text-[11px] text-ink-500 border-t border-paper-200 dark:border-ink-800 pt-3 leading-relaxed space-y-1.5">
    <p>
      {tx(SE_DISCLAIMER)} {tx({ vi: 'Số liệu rà soát', en: 'Figures reviewed', zh: '数据核对于' })} {SE_UPDATED}. BM25: Robertson &amp; Zaragoza (2009). PageRank: Brin &amp; Page (1998). robots.txt: RFC 9309 (2022).
    </p>
    <p className="flex flex-wrap gap-x-3 gap-y-1">
      <span className="font-semibold">{tx({ vi: 'Nguồn:', en: 'Sources:', zh: '来源：' })}</span>
      {SE_SOURCES.map((s) => (
        <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline text-[#146EBE] dark:text-sky-300">
          {s.name} <ExternalLink className="w-3 h-3" />
        </a>
      ))}
    </p>
  </div>
);

const ModuleCard: React.FC<{ m: SeModuleMeta; index: number; done: boolean }> = ({ m, index, done }) => {
  const Icon = MODULE_ICONS[m.id];
  return (
    <Link
      to={`${BASE}${m.slug}/`}
      className={`group rounded-xl border p-3.5 flex gap-3 items-start transition-colors hover:border-[#4338ca] ${done ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/20' : 'border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950'}`}
    >
      <span className={`shrink-0 w-10 h-10 rounded-lg flex items-center justify-center ${done ? 'bg-emerald-500 text-white' : 'bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300'}`}>
        {done ? <CheckCircle2 className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
      </span>
      <span className="min-w-0 space-y-0.5">
        <span className="block text-[10px] font-semibold text-ink-500">
          {tx({ vi: 'Bài', en: 'Lesson', zh: '第' })} {index + 1}
          {tx({ vi: '', en: '', zh: ' 课' })} · {m.minutes} {tx({ vi: 'phút', en: 'min', zh: '分钟' })}
        </span>
        <span className="block text-sm font-bold group-hover:text-[#4338ca]">{tx(m.title)}</span>
        <span className="block text-xs text-ink-600 dark:text-ink-400">{tx(m.summary)}</span>
      </span>
    </Link>
  );
};

/** Bốn con số công bố cho thấy tìm kiếm đang đổi thế nào. */
const Snapshot: React.FC = () => {
  const cards = [
    { v: `−${p100(AIO_DROP[0])}`, t: tx({ vi: 'CTR của vị trí 1 khi có AI Overview, so với dự báo', en: 'CTR at position 1 with an AI Overview, against forecast', zh: '出现 AI 概览时第 1 位点击率相对预测的变化' }), s: 'Ahrefs, 2/2026' },
    { v: `${p100(PEW.withAi)} / ${p100(PEW.without)}`, t: tx({ vi: 'Lượt có bấm liên kết thường: có và không có tóm tắt AI', en: 'Visits with a regular click: with and without an AI summary', zh: '点击常规链接的访问：有与无 AI 摘要' }), s: tx({ vi: 'Pew, Mỹ, 3/2025', en: 'Pew, US, 3/2025', zh: 'Pew，美国，2025 年 3 月' }) },
    { v: p100(CITED_FROM.top10, 1), t: tx({ vi: 'URL được AI Overview trích nằm trong top 10', en: 'URLs cited by AI Overviews that rank in the top 10', zh: 'AI 概览引用的网址中位于前 10 的比例' }), s: 'Ahrefs, 3/2026' },
    { v: p100(CITED_FROM.beyond, 1), t: tx({ vi: 'URL được trích nằm ngoài top 100', en: 'Cited URLs ranking beyond the top 100', zh: '被引用网址中位于百名之外的比例' }), s: 'Ahrefs, 3/2026' },
  ];
  return (
    <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950 p-4 sm:p-5 space-y-3" aria-labelledby="se-snap">
      <h2 id="se-snap" className="font-bold text-lg inline-flex items-center gap-2">
        <TrendingDown className="w-5 h-5 text-[#4338ca]" /> {tx({ vi: 'Tìm kiếm đang đổi thế nào?', en: 'How is search changing?', zh: '搜索正在如何变化？' })}
      </h2>
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-2.5">
        {cards.map((c) => (
          <div key={c.t} className="rounded-xl border border-paper-200 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-3 space-y-1">
            <p className="text-xl font-bold tabular-nums">{c.v}</p>
            <p className="text-xs text-ink-700 dark:text-ink-300">{c.t}</p>
            <p className="text-[11px] text-ink-500">{c.s}</p>
          </div>
        ))}
      </div>
      <p className="text-sm text-ink-700 dark:text-ink-300">
        {tx({ vi: 'Hạng cao không còn bảo đảm có click, còn trang hạng thấp vẫn có thể được AI trích. Bài 5 và bài 6 cho bạn thử cả hai chiều.', en: 'A high ranking no longer guarantees clicks, while a low-ranked page can still be cited by AI. Lessons 5 and 6 let you test both sides.', zh: '高排名不再保证点击，而低排名页面仍可能被 AI 引用。第 5 课与第 6 课让你体验两面。' })}{' '}
        <Link to={`${BASE}${SE_MODULES[5].slug}/`} className="font-bold text-[#4338ca] dark:text-indigo-300 underline">
          {tx({ vi: 'Mở bài 6', en: 'Open lesson 6', zh: '打开第 6 课' })}
        </Link>
      </p>
    </section>
  );
};

export const SeoLabPage: React.FC = () => {
  useTranslation();
  const params = useParams();
  const navigate = useNavigate();
  const slug = (params['*'] || '').split('/').filter(Boolean)[0];
  const mod = moduleBySlug(slug);
  const { done, mark, reset } = useProgress();
  const points = useVnePoints();
  const [summary, setSummary] = useState('');
  const [advice, setAdvice] = useState<LabAdvice | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    setSummary('');
    setAdvice(null);
  }, [mod?.id]);

  const labName = tx(SE_NAME);
  const seoTitle = mod
    ? `${tx(mod.title)}: ${tx({ vi: 'bài', en: 'lesson', zh: '第' })} ${moduleIndex(mod.id) + 1}${tx({ vi: '', en: '', zh: ' 课' })} ${labName} | VNEconomics`
    : `${tx(SE_SEO_TITLE)} | VNEconomics`;
  const seoDesc = mod
    ? `${tx(mod.summary)} ${tx({ vi: 'Mô hình chạy thật trên trình duyệt, miễn phí.', en: 'Real models running in your browser, free.', zh: '真实模型在浏览器中运行，免费。' })}`
    : tx(SE_SEO_DESC);
  const canonical = mod ? `${BASE}${mod.slug}/` : BASE;
  const jsonLd = useMemo(() => {
    const url = `https://vneconomics.com${BASE}`;
    const inLanguage = tx({ vi: 'vi', en: 'en', zh: 'zh' });
    if (mod) {
      return [
        {
          '@context': 'https://schema.org',
          '@type': 'LearningResource',
          name: tx(mod.title),
          description: tx(mod.summary),
          url: `${url}${mod.slug}/`,
          learningResourceType: 'Interactive simulation',
          educationalLevel: 'Intermediate',
          timeRequired: `PT${mod.minutes}M`,
          isAccessibleForFree: true,
          inLanguage,
          isPartOf: { '@type': 'Course', name: labName, url },
        },
      ];
    }
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'Course',
        name: labName,
        description: seoDesc,
        url,
        isAccessibleForFree: true,
        inLanguage,
        provider: { '@type': 'Organization', name: 'VNEconomics', url: 'https://vneconomics.com/' },
        hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'online', courseWorkload: `PT${SE_MODULES.reduce((s, m) => s + m.minutes, 0)}M` },
        syllabusSections: SE_MODULES.map((m) => ({ '@type': 'Syllabus', name: tx(m.title), description: tx(m.summary), url: `${url}${m.slug}/` })),
      },
      { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: SE_FAQ.map((f) => ({ '@type': 'Question', name: tx(f.q), acceptedAnswer: { '@type': 'Answer', text: tx(f.a) } })) },
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mod?.id, seoDesc]);
  useSEO({ title: seoTitle, description: seoDesc, canonicalPath: canonical, jsonLd });

  if (slug && !mod) return <Navigate to={BASE} replace />;

  if (mod) {
    const idx = moduleIndex(mod.id);
    const prev = SE_MODULES[idx - 1];
    const next = SE_MODULES[idx + 1];
    const Body = MODULE_COMPONENTS[mod.id];
    return (
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-4">
        <div className={`${HERO} p-4 sm:p-5 space-y-3`}>
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <Link to={BASE} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 font-bold">
              <ArrowLeft className="w-3.5 h-3.5" /> {labName}
            </Link>
            <span className="text-indigo-50/80">
              {tx({ vi: 'Bài', en: 'Lesson', zh: '第' })} {idx + 1}/{SE_MODULES.length}
              {tx({ vi: '', en: '', zh: ' 课' })} · {mod.minutes} {tx({ vi: 'phút', en: 'min', zh: '分钟' })}
            </span>
            <span className="ml-auto inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/10 font-bold text-amber-300 tabular-nums">
              <Coins className="w-3.5 h-3.5" /> {points} VNE
            </span>
          </div>
          <h1 className="font-serif text-xl sm:text-3xl font-bold leading-tight">{tx(mod.title)}</h1>
          <p className="text-sm text-indigo-50/90 max-w-3xl">{tx(mod.summary)}</p>
          <ProgressBar done={done.size} total={SE_MODULES.length} />
          <nav aria-label={tx({ vi: 'Danh sách bài', en: 'Lesson list', zh: '课程列表' })} className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
            {SE_MODULES.map((x, i) => {
              const Icon = MODULE_ICONS[x.id];
              const active = x.id === mod.id;
              return (
                <Link
                  key={x.id}
                  to={`${BASE}${x.slug}/`}
                  title={tx(x.title)}
                  aria-current={active ? 'page' : undefined}
                  className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors ${active ? 'bg-white text-[#312e81] border-white' : done.has(x.id) ? 'bg-emerald-400/25 border-emerald-200/40 text-white' : 'bg-white/10 border-white/20 hover:bg-white/20'}`}
                >
                  {done.has(x.id) && !active ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Icon className="w-3.5 h-3.5" />}
                  <span className={active ? 'max-w-[16rem] truncate' : 'hidden 2xl:inline max-w-[10rem] truncate'}>
                    {i + 1}. {tx(x.title)}
                  </span>
                  {!active && <span className="2xl:hidden">{i + 1}</span>}
                </Link>
              );
            })}
          </nav>
        </div>
        <LabReport path={`${BASE}${mod.slug}`.replace('/mo-phong/', '')} labName={labName} lessonTitle={tx(mod.title)} passed={done.has(mod.id)} summary={summary} advice={advice}>
          <Body done={done.has(mod.id)} onPass={() => mark(mod.id)} onSummary={setSummary} />
        </LabReport>
        <AiAdvisor summary={summary} moduleTitle={tx(mod.title)} onAdvice={setAdvice} />
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {prev ? (
            <button type="button" onClick={() => navigate(`${BASE}${prev.slug}/`)} className="inline-flex items-center gap-1.5 rounded-xl border border-paper-300 dark:border-ink-700 hover:border-[#4338ca] px-4 py-2.5 text-sm font-semibold max-w-full">
              <ArrowLeft className="w-4 h-4 shrink-0" /> <span className="hidden sm:inline">{tx({ vi: 'Bài trước:', en: 'Previous:', zh: '上一课：' })}</span> <span className="truncate">{tx(prev.title)}</span>
            </button>
          ) : (
            <span />
          )}
          {next ? (
            <button type="button" onClick={() => navigate(`${BASE}${next.slug}/`)} className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-[#4338ca] hover:bg-[#3730a3] text-white px-4 py-2.5 text-sm font-bold max-w-full">
              <span className="hidden sm:inline">{tx({ vi: 'Bài tiếp:', en: 'Next:', zh: '下一课：' })}</span> <span className="truncate">{tx(next.title)}</span> <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          ) : (
            <Link to={BASE} className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 text-sm font-bold">
              <Award className="w-4 h-4" /> {tx({ vi: 'Xem tổng kết', en: 'See your summary', zh: '查看总结' })}
            </Link>
          )}
        </div>
        <Sources />
      </div>
    );
  }

  const nextMod = SE_MODULES.find((m) => !done.has(m.id)) ?? SE_MODULES[0];
  const totalMin = SE_MODULES.reduce((s, m) => s + m.minutes, 0);
  const all = done.size >= SE_MODULES.length;
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <section className={`${HERO} p-5 sm:p-7 space-y-4`}>
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/learn-and-earn/" className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[11px] font-bold">
            <ArrowLeft className="w-3.5 h-3.5" /> {tx({ vi: 'Trung tâm Mô phỏng', en: 'Sim Hub', zh: '模拟中心' })}
          </Link>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-400/20 border border-emerald-200/30 text-[10px] font-bold text-emerald-100">
            <ShieldCheck className="w-3 h-3" /> {tx({ vi: 'Miễn phí · mô hình chạy ngay trên trình duyệt', en: 'Free · models run in your browser', zh: '免费 · 模型在浏览器中运行' })}
          </span>
          <span className="ml-auto inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 text-[11px] font-bold text-amber-300 tabular-nums">
            <Coins className="w-3.5 h-3.5" /> {points} VNE
          </span>
        </div>
        <h1 className="font-serif text-2xl sm:text-4xl font-bold leading-tight">
          {tx({ vi: 'SEO và tìm kiếm AI: hiểu cách một trang được xếp hạng và được trích dẫn', en: 'SEO and AI search: how a page gets ranked and cited', zh: 'SEO 与 AI 搜索：网页如何获得排名与引用' })}
        </h1>
        <p className="text-sm sm:text-base text-indigo-50/90 max-w-3xl">
          {tx({
            vi: `7 bài, khoảng ${totalMin} phút. Chấm điểm trang bằng BM25, chọn từ khóa theo lợi nhuận, chia sức mạnh qua liên kết nội bộ, viết robots.txt cho bot AI, tìm nguyên nhân mất click và viết đoạn văn để AI trích dẫn. Bài cuối giao cho bạn 12 tháng làm trưởng phòng SEO.`,
            en: `7 lessons, about ${totalMin} minutes. Score pages with BM25, pick keywords by profit, route authority through internal links, write robots.txt for AI bots, diagnose lost clicks and write passages AI will cite. The last lesson makes you head of SEO for 12 months.`,
            zh: `7 课，约 ${totalMin} 分钟。用 BM25 给网页评分，按利润选关键词，通过内部链接分配权重，为 AI 爬虫编写 robots.txt，诊断点击流失，写出会被 AI 引用的段落。最后一课让你担任 12 个月的 SEO 主管。`,
          })}
        </p>
        <div className="grid sm:grid-cols-[1fr_auto] gap-4 items-end max-w-3xl">
          <ProgressBar done={done.size} total={SE_MODULES.length} />
          <Link to={`${BASE}${nextMod.slug}/`} className="inline-flex items-center justify-center gap-2 rounded-xl bg-white text-[#312e81] hover:bg-indigo-50 font-bold text-sm px-5 py-2.5">
            {done.size === 0
              ? tx({ vi: 'Bắt đầu học', en: 'Start learning', zh: '开始学习' })
              : all
                ? tx({ vi: 'Ôn lại từ đầu', en: 'Review from the start', zh: '从头复习' })
                : tx({ vi: `Học tiếp bài ${moduleIndex(nextMod.id) + 1}`, en: `Continue with lesson ${moduleIndex(nextMod.id) + 1}`, zh: `继续第 ${moduleIndex(nextMod.id) + 1} 课` })}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {all && (
        <div className="rounded-2xl border-2 border-amber-300 bg-amber-50 dark:bg-amber-950/30 p-4 flex flex-wrap items-center gap-3">
          <Award className="w-8 h-8 text-amber-500" />
          <div className="flex-1 min-w-[12rem]">
            <p className="font-bold">{tx({ vi: 'Chúc mừng! Bạn đã hoàn thành cả 7 bài SEO và tìm kiếm AI.', en: 'Congratulations! You have finished all 7 SEO and AI search lessons.', zh: '恭喜！你已完成全部 7 节 SEO 与 AI 搜索课程。' })}</p>
            <p className="text-xs text-ink-600 dark:text-ink-400">{tx({ vi: 'Học tiếp cách đo quảng cáo trả tiền, hoặc xem AI truy hồi văn bản hoạt động ra sao.', en: 'Next, learn how to measure paid ads, or see how AI text retrieval works.', zh: '接下来学习如何衡量付费广告，或了解 AI 文本检索的原理。' })}</p>
          </div>
          <Link to="/mo-phong/marketing-sim/" className="text-xs font-bold text-[#4338ca]">
            {tx({ vi: 'Phòng Marketing', en: 'Marketing Lab', zh: '营销实验室' })} →
          </Link>
          <Link to="/mo-phong/ai-data-lab/" className="text-xs font-bold text-[#4338ca]">
            {tx({ vi: 'Phòng AI & Dữ liệu', en: 'AI & Data Lab', zh: 'AI 与数据实验室' })} →
          </Link>
        </div>
      )}

      <Snapshot />

      <section className="space-y-3" aria-labelledby="se-path">
        <div className="flex flex-wrap items-center gap-2">
          <h2 id="se-path" className="font-bold text-lg inline-flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#4338ca]" /> {tx({ vi: 'Lộ trình 7 bài', en: 'The 7-lesson path', zh: '7 课学习路线' })}
          </h2>
          {done.size > 0 && (
            <button type="button" onClick={reset} className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold text-ink-500 hover:text-red-600">
              <RotateCcw className="w-3.5 h-3.5" /> {tx({ vi: 'Xóa tiến độ', en: 'Clear progress', zh: '清除进度' })}
            </button>
          )}
        </div>
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-2.5">
          {SE_MODULES.map((m, i) => (
            <ModuleCard key={m.id} m={m} index={i} done={done.has(m.id)} />
          ))}
        </div>
      </section>

      <Faq />
      <Sources />
    </div>
  );
};

export default SeoLabPage;
