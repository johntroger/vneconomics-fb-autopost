/**
 * Phòng Thí nghiệm Kinh tế nền tảng (/mo-phong/kinh-te-nen-tang/).
 * - /mo-phong/kinh-te-nen-tang/            : tổng quan, thị phần thật 2026, lộ trình 7 bài, FAQ
 * - /mo-phong/kinh-te-nen-tang/<slug-bài>/ : từng bài
 * Mô hình ở src/features/sim/platform/pfModels.ts, số liệu thị trường viết tay kèm nguồn ở pfData.ts.
 * Tiến độ và ván đấu trường lưu trên trình duyệt. Cố vấn AI dùng khóa cá nhân (BYOK).
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Award, BookOpen, Bot, CheckCircle2, ChevronDown, CloudRain, Coins, Loader2, MapPin, Network, Percent, RotateCcw, Scale, ShieldCheck, Sparkles, Store, Swords, Trophy } from 'lucide-react';
import { useTranslation } from '../../core/i18n/index.ts';
import { tx } from '../../core/i18n/i18nService.ts';
import { useSEO } from '../../core/seo/useSEO.ts';
import { callUserAI } from '../ai/userAIService.ts';
import { LabReport, type LabAdvice } from './report/LabReport.tsx';
import { getPointsState, POINTS_UPDATED_EVENT, recordLearningActivity } from '../game/vneGameService.ts';
import { PF_DISCLAIMER, PF_FAQ, PF_MODULES, PF_NAME, PF_SEO_DESC, PF_SEO_TITLE, moduleBySlug, moduleIndex, type PfModuleId, type PfModuleMeta } from './platform/pfContent.ts';
import { DATA_UPDATED, MARKETS } from './platform/pfData.ts';
import { hhi } from './platform/pfModels.ts';
import { ArenaLesson } from './platform/lessonArena.tsx';
import { LaunchLesson, NetworkLesson, PricingLesson } from './platform/lessonsGrowth.tsx';
import { RaceLesson, SurgeLesson, TakeLesson } from './platform/lessonsMarket.tsx';
import { fmtNum, HBars, type LessonProps } from './platform/pfUi.tsx';

const BASE = '/mo-phong/kinh-te-nen-tang/';
const PROGRESS_KEY = 'vne_platform_lab_progress_v1';

const MODULE_ICONS: Record<PfModuleId, React.ComponentType<{ className?: string }>> = { network: Network, pricing: Scale, launch: MapPin, surge: CloudRain, race: Swords, take: Percent, arena: Trophy };
const MODULE_COMPONENTS: Record<PfModuleId, React.FC<LessonProps>> = { network: NetworkLesson, pricing: PricingLesson, launch: LaunchLesson, surge: SurgeLesson, race: RaceLesson, take: TakeLesson, arena: ArenaLesson };

function useProgress() {
  const [done, setDone] = useState<Set<PfModuleId>>(() => {
    try {
      const arr = JSON.parse(localStorage.getItem(PROGRESS_KEY) || '[]') as string[];
      return new Set(arr.filter((id): id is PfModuleId => PF_MODULES.some((m) => m.id === id)));
    } catch {
      return new Set();
    }
  });
  const save = (next: Set<PfModuleId>) => {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify([...next]));
    } catch {
      // bỏ qua lỗi bộ nhớ
    }
  };
  const mark = useCallback((id: PfModuleId) => {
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

const HERO = 'rounded-2xl bg-gradient-to-r from-[#0f172a] via-[#134e4a] to-[#0f766e] text-white';

const ProgressBar: React.FC<{ done: number; total: number }> = ({ done, total }) => (
  <div className="space-y-1">
    <div className="flex justify-between text-[11px] font-semibold text-teal-50">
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
      const prompt = `You are a senior platform-strategy adviser and industrial-organisation lecturer coaching Vietnamese university students in a hands-on platform economics lab. Reply in ${lang}, under 220 words, plain text with short numbered points.
Lesson: ${moduleTitle}.
The student's current experiment (numbers computed live by the VNEconomics Platform Economics Lab):
${summary || '(no data yet)'}
1) Interpret these numbers in one or two sentences, in business terms.
2) Name the single biggest methodological pitfall or caveat in this set-up.
3) Suggest 3 concrete next experiments or decisions for a Vietnamese platform, with reasons.
Be precise and do not invent numbers that are not given.`;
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
    <section className="space-y-2" aria-labelledby="pf-faq">
      <h2 id="pf-faq" className="font-bold text-lg">
        {tx({ vi: 'Câu hỏi thường gặp', en: 'Frequently asked questions', zh: '常见问题' })}
      </h2>
      {PF_FAQ.map((f, i) => (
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
  <p className="text-[11px] text-ink-500 border-t border-paper-200 dark:border-ink-800 pt-3 leading-relaxed">
    {tx(PF_DISCLAIMER)}{' '}
    {tx({ vi: 'Tài liệu:', en: 'References:', zh: '文献：' })} Rohlfs (1974); Katz &amp; Shapiro (1985); Rochet &amp; Tirole (2003); Armstrong (2006),{' '}
    <a href="https://discovery-pp.ucl.ac.uk/4324/1/competitionintwosidedmarkets.pdf" target="_blank" rel="noopener noreferrer" className="underline">
      Competition in two-sided markets
    </a>
    , RAND Journal of Economics 37(3); Castillo, Knoepfle &amp; Weyl (2017), Surge pricing solves the wild goose chase. {tx({ vi: 'Số liệu thị trường cập nhật', en: 'Market figures updated', zh: '市场数据更新于' })} {DATA_UPDATED}.
  </p>
);

const ModuleCard: React.FC<{ m: PfModuleMeta; index: number; done: boolean }> = ({ m, index, done }) => {
  const Icon = MODULE_ICONS[m.id];
  return (
    <Link
      to={`${BASE}${m.slug}/`}
      className={`group rounded-xl border p-3.5 flex gap-3 items-start transition-colors hover:border-[#0f766e] ${done ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/20' : 'border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950'}`}
    >
      <span className={`shrink-0 w-10 h-10 rounded-lg flex items-center justify-center ${done ? 'bg-emerald-500 text-white' : 'bg-teal-100 dark:bg-teal-950 text-teal-700 dark:text-teal-300'}`}>
        {done ? <CheckCircle2 className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
      </span>
      <span className="min-w-0 space-y-0.5">
        <span className="block text-[10px] font-semibold text-ink-500">
          {tx({ vi: 'Bài', en: 'Lesson', zh: '第' })} {index + 1}
          {tx({ vi: '', en: '', zh: ' 课' })} · {m.minutes} {tx({ vi: 'phút', en: 'min', zh: '分钟' })}
        </span>
        <span className="block text-sm font-bold group-hover:text-[#0f766e]">{tx(m.title)}</span>
        <span className="block text-xs text-ink-600 dark:text-ink-400">{tx(m.summary)}</span>
      </span>
    </Link>
  );
};

/** Thị phần thật ở trang tổng quan. */
const Snapshot: React.FC = () => (
  <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950 p-4 sm:p-5 space-y-3" aria-labelledby="pf-snap">
    <h2 id="pf-snap" className="font-bold text-lg inline-flex items-center gap-2">
      <Store className="w-5 h-5 text-[#0f766e]" /> {tx({ vi: 'Hai cuộc đua nền tảng ở Việt Nam', en: 'Two platform races in Vietnam', zh: '越南的两场平台竞赛' })}
    </h2>
    <div className="grid md:grid-cols-2 gap-5">
      {MARKETS.filter((m) => m.id !== 'ecom2025').map((m) => (
        <div key={m.id} className="space-y-2">
          <p className="text-sm font-bold">
            {tx(m.name)} · {m.period}
          </p>
          <HBars rows={m.rows.map((r) => ({ label: r.name, value: r.share }))} fmt={(v) => `${fmtNum(v, 1)}%`} ariaLabel={`${tx(m.name)} ${m.period}`} />
          <p className="text-[11px] text-ink-600 dark:text-ink-400">
            HHI ≈ {fmtNum(hhi(m.rows.map((r) => r.share)), 0)}. {tx(m.note)}{' '}
            <a href={m.url} target="_blank" rel="noopener noreferrer" className="underline text-[#146EBE] dark:text-sky-300">
              {m.source}
            </a>
          </p>
        </div>
      ))}
    </div>
    <p className="text-sm text-ink-700 dark:text-ink-300">
      {tx({ vi: 'Vì sao hai thị trường này dồn về hai tên lớn? Bài 5 cho bạn thử từng nguyên nhân.', en: 'Why did both markets concentrate around two big names? Lesson 5 lets you test each cause.', zh: '为什么这两个市场都集中到两大平台？第 5 课让你逐一验证原因。' })}{' '}
      <Link to={`${BASE}${PF_MODULES[4].slug}/`} className="font-bold text-[#0f766e] dark:text-teal-300 underline">
        {tx({ vi: 'Mở bài 5', en: 'Open lesson 5', zh: '打开第 5 课' })}
      </Link>
    </p>
  </section>
);

export const PlatformLabPage: React.FC = () => {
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

  const labName = tx(PF_NAME);
  const seoTitle = mod
    ? `${tx(mod.title)}: ${tx({ vi: 'bài', en: 'lesson', zh: '第' })} ${moduleIndex(mod.id) + 1}${tx({ vi: '', en: '', zh: ' 课' })} ${labName} | VNEconomics`
    : `${tx(PF_SEO_TITLE)} | VNEconomics`;
  const seoDesc = mod
    ? `${tx(mod.summary)} ${tx({ vi: 'Mô hình chạy thật trên trình duyệt, miễn phí.', en: 'Real models running in your browser, free.', zh: '真实模型在浏览器中运行，免费。' })}`
    : tx(PF_SEO_DESC);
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
        hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'online', courseWorkload: `PT${PF_MODULES.reduce((s, m) => s + m.minutes, 0)}M` },
        syllabusSections: PF_MODULES.map((m) => ({ '@type': 'Syllabus', name: tx(m.title), description: tx(m.summary), url: `${url}${m.slug}/` })),
      },
      { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: PF_FAQ.map((f) => ({ '@type': 'Question', name: tx(f.q), acceptedAnswer: { '@type': 'Answer', text: tx(f.a) } })) },
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mod?.id, seoDesc]);
  useSEO({ title: seoTitle, description: seoDesc, canonicalPath: canonical, jsonLd });

  if (slug && !mod) return <Navigate to={BASE} replace />;

  if (mod) {
    const idx = moduleIndex(mod.id);
    const prev = PF_MODULES[idx - 1];
    const next = PF_MODULES[idx + 1];
    const Body = MODULE_COMPONENTS[mod.id];
    return (
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-4">
        <div className={`${HERO} p-4 sm:p-5 space-y-3`}>
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <Link to={BASE} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 font-bold">
              <ArrowLeft className="w-3.5 h-3.5" /> {labName}
            </Link>
            <span className="text-teal-50/80">
              {tx({ vi: 'Bài', en: 'Lesson', zh: '第' })} {idx + 1}/{PF_MODULES.length}
              {tx({ vi: '', en: '', zh: ' 课' })} · {mod.minutes} {tx({ vi: 'phút', en: 'min', zh: '分钟' })}
            </span>
            <span className="ml-auto inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/10 font-bold text-amber-300 tabular-nums">
              <Coins className="w-3.5 h-3.5" /> {points} VNE
            </span>
          </div>
          <h1 className="font-serif text-xl sm:text-3xl font-bold leading-tight">{tx(mod.title)}</h1>
          <p className="text-sm text-teal-50/90 max-w-3xl">{tx(mod.summary)}</p>
          <ProgressBar done={done.size} total={PF_MODULES.length} />
          <nav aria-label={tx({ vi: 'Danh sách bài', en: 'Lesson list', zh: '课程列表' })} className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
            {PF_MODULES.map((x, i) => {
              const Icon = MODULE_ICONS[x.id];
              const active = x.id === mod.id;
              return (
                <Link
                  key={x.id}
                  to={`${BASE}${x.slug}/`}
                  title={tx(x.title)}
                  aria-current={active ? 'page' : undefined}
                  className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors ${active ? 'bg-white text-[#134e4a] border-white' : done.has(x.id) ? 'bg-emerald-400/25 border-emerald-200/40 text-white' : 'bg-white/10 border-white/20 hover:bg-white/20'}`}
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
            <button type="button" onClick={() => navigate(`${BASE}${prev.slug}/`)} className="inline-flex items-center gap-1.5 rounded-xl border border-paper-300 dark:border-ink-700 hover:border-[#0f766e] px-4 py-2.5 text-sm font-semibold max-w-full">
              <ArrowLeft className="w-4 h-4 shrink-0" /> <span className="hidden sm:inline">{tx({ vi: 'Bài trước:', en: 'Previous:', zh: '上一课：' })}</span> <span className="truncate">{tx(prev.title)}</span>
            </button>
          ) : (
            <span />
          )}
          {next ? (
            <button type="button" onClick={() => navigate(`${BASE}${next.slug}/`)} className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-[#0f766e] hover:bg-[#115e59] text-white px-4 py-2.5 text-sm font-bold max-w-full">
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

  const nextMod = PF_MODULES.find((m) => !done.has(m.id)) ?? PF_MODULES[0];
  const totalMin = PF_MODULES.reduce((s, m) => s + m.minutes, 0);
  const all = done.size >= PF_MODULES.length;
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
          {tx({ vi: 'Kinh tế nền tảng: tự tay điều hành một sàn kiểu Shopee hay Grab', en: 'Platform economics: run your own Shopee- or Grab-style platform', zh: '平台经济：亲手经营一个 Shopee 或 Grab 式平台' })}
        </h1>
        <p className="text-sm sm:text-base text-teal-50/90 max-w-3xl">
          {tx({
            vi: `7 bài, khoảng ${totalMin} phút. Tìm khối lượng tới hạn, quyết định phía nào được trợ giá, khởi động từ con số 0, đặt giá động lúc trời mưa, xem khi nào một sàn thắng hết và chiết khấu bao nhiêu là vừa. Bài cuối giao cho bạn 2.000 tỷ đồng và 12 quý làm CEO.`,
            en: `7 lessons, about ${totalMin} minutes. Find critical mass, decide which side to subsidise, launch from zero, set surge prices in the rain, see when one platform takes all and how high a take rate can go. The last lesson hands you 2 trillion VND and 12 quarters as CEO.`,
            zh: `7 课，约 ${totalMin} 分钟。寻找临界规模，决定补贴哪一方，从零启动，在雨天设定动态价格，观察何时一家通吃以及抽成多高合适。最后一课给你 2 万亿越南盾和 12 个季度的 CEO 任期。`,
          })}
        </p>
        <div className="grid sm:grid-cols-[1fr_auto] gap-4 items-end max-w-3xl">
          <ProgressBar done={done.size} total={PF_MODULES.length} />
          <Link to={`${BASE}${nextMod.slug}/`} className="inline-flex items-center justify-center gap-2 rounded-xl bg-white text-[#134e4a] hover:bg-teal-50 font-bold text-sm px-5 py-2.5">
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
            <p className="font-bold">{tx({ vi: 'Chúc mừng! Bạn đã hoàn thành cả 7 bài kinh tế nền tảng.', en: 'Congratulations! You have finished all 7 platform economics lessons.', zh: '恭喜！你已完成全部 7 节平台经济课程。' })}</p>
            <p className="text-xs text-ink-600 dark:text-ink-400">{tx({ vi: 'Học tiếp cách người bán tính lãi trên sàn, hoặc tra từ điển kinh tế số.', en: 'Next, see how sellers work out profit on a marketplace, or browse the digital economy glossary.', zh: '接下来学习卖家如何核算平台利润，或查阅数字经济词典。' })}</p>
          </div>
          <Link to="/mo-phong/marketing-sim/kinh-te-don-vi-roas-poas/" className="text-xs font-bold text-[#0f766e]">
            {tx({ vi: 'Lãi lỗ của người bán', en: 'Seller unit economics', zh: '卖家单位经济' })} →
          </Link>
          <Link to="/tu-dien/" className="text-xs font-bold text-[#0f766e]">
            {tx({ vi: 'Từ điển', en: 'Glossary', zh: '词典' })} →
          </Link>
        </div>
      )}

      <Snapshot />

      <section className="space-y-3" aria-labelledby="pf-path">
        <div className="flex flex-wrap items-center gap-2">
          <h2 id="pf-path" className="font-bold text-lg inline-flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#0f766e]" /> {tx({ vi: 'Lộ trình 7 bài', en: 'The 7-lesson path', zh: '7 课学习路线' })}
          </h2>
          {done.size > 0 && (
            <button type="button" onClick={reset} className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold text-ink-500 hover:text-red-600">
              <RotateCcw className="w-3.5 h-3.5" /> {tx({ vi: 'Xóa tiến độ', en: 'Clear progress', zh: '清除进度' })}
            </button>
          )}
        </div>
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-2.5">
          {PF_MODULES.map((m, i) => (
            <ModuleCard key={m.id} m={m} index={i} done={done.has(m.id)} />
          ))}
        </div>
      </section>

      <Faq />
      <Sources />
    </div>
  );
};

export default PlatformLabPage;
