/**
 * Phòng Thí nghiệm Phản biện Khoa học (/mo-phong/hoi-dong-khoa-hoc/).
 * - /mo-phong/hoi-dong-khoa-hoc/            : tổng quan, lộ trình 9 bài, FAQ
 * - /mo-phong/hoi-dong-khoa-hoc/<slug-bài>/ : từng bài (khoảng trống, cỡ mẫu, thang đo, nhân quả, p-hacking,
 *                                             thanh tra số liệu, trích dẫn, liêm chính và AI, đấu trường phản biện)
 * Thống kê tính thật trên trình duyệt (council/acModels.ts). Bài 1 và 7 gọi thẳng api.crossref.org.
 * Tiến độ lưu trên trình duyệt. Mỗi bài có Cố vấn AI dùng khóa cá nhân (BYOK).
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookCheck,
  BookOpen,
  Bot,
  CheckCircle2,
  ChevronDown,
  Coins,
  Dices,
  GitBranch,
  GraduationCap,
  Gavel,
  Loader2,
  RotateCcw,
  Ruler,
  Scale,
  Search,
  SearchCheck,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { useTranslation } from '../../core/i18n/index.ts';
import { tx } from '../../core/i18n/i18nService.ts';
import { useSEO } from '../../core/seo/useSEO.ts';
import { callUserAI } from '../ai/userAIService.ts';
import { LabReport, type LabAdvice } from './report/LabReport.tsx';
import { getPointsState, POINTS_UPDATED_EVENT } from '../game/vneGameService.ts';
import { AC_DISCLAIMER, AC_FAQ, AC_MODULES, moduleBySlug, moduleIndex, type AcModuleId, type AcModuleMeta } from './council/acContent.ts';
import type { LessonProps } from './council/acUi.tsx';
import { GapLesson, PowerLesson } from './council/lessonsDesign.tsx';
import { CausalLesson, ScaleLesson } from './council/lessonsMeasure.tsx';
import { ForensicsLesson, PhackLesson } from './council/lessonsIntegrity.tsx';
import { CitationLesson, EthicsLesson } from './council/lessonsCitation.tsx';
import { ArenaLesson } from './council/lessonArena.tsx';

const BASE = '/mo-phong/hoi-dong-khoa-hoc/';
const PROGRESS_KEY = 'vne_council_lab_progress_v1';

const MODULE_ICONS: Record<AcModuleId, React.ComponentType<{ className?: string }>> = {
  gap: Search,
  power: Users,
  scale: Ruler,
  causal: GitBranch,
  phack: Dices,
  forensics: SearchCheck,
  citation: BookCheck,
  ethics: Scale,
  arena: Gavel,
};

const MODULE_COMPONENTS: Record<AcModuleId, React.FC<LessonProps>> = {
  gap: GapLesson,
  power: PowerLesson,
  scale: ScaleLesson,
  causal: CausalLesson,
  phack: PhackLesson,
  forensics: ForensicsLesson,
  citation: CitationLesson,
  ethics: EthicsLesson,
  arena: ArenaLesson,
};

function useProgress() {
  const [done, setDone] = useState<Set<AcModuleId>>(() => {
    try {
      const arr = JSON.parse(localStorage.getItem(PROGRESS_KEY) || '[]') as string[];
      return new Set(arr.filter((id): id is AcModuleId => AC_MODULES.some((m) => m.id === id)));
    } catch {
      return new Set();
    }
  });
  const save = (next: Set<AcModuleId>) => {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify([...next]));
    } catch {
      // bỏ qua lỗi bộ nhớ
    }
  };
  const mark = useCallback((id: AcModuleId) => {
    setDone((s) => {
      if (s.has(id)) return s;
      const next = new Set(s);
      next.add(id);
      save(next);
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

const HERO = 'rounded-2xl bg-gradient-to-r from-[#042f2e] via-[#115e59] to-[#0F766E] text-white';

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
      const prompt = `You are a senior journal editor and research-methods professor coaching Vietnamese students and early-career researchers in a hands-on peer-review lab. Reply in ${lang}, under 220 words, plain text with short numbered points.
Lesson: ${moduleTitle}.
The student's current experiment (numbers computed live by the VNEconomics Peer Review Lab):
${summary || '(no data yet)'}
1) Interpret these numbers in one or two sentences, in plain terms.
2) Name the single biggest methodological pitfall or caveat in this set-up.
3) Suggest 3 concrete next steps for the student's thesis or paper, with reasons.
Be precise and do not invent numbers or references that are not given.`;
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
            <Bot className="w-5 h-5 text-violet-600" /> {tx({ vi: 'Cố vấn phương pháp AI cho bài này', en: 'AI methods coach for this lesson', zh: '本课 AI 方法教练' })}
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
    <section className="space-y-2" aria-labelledby="ac-faq">
      <h2 id="ac-faq" className="font-bold text-lg">
        {tx({ vi: 'Câu hỏi thường gặp', en: 'Frequently asked questions', zh: '常见问题' })}
      </h2>
      {AC_FAQ.map((f, i) => (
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
    {tx(AC_DISCLAIMER)}{' '}
    {tx({ vi: 'Tài liệu:', en: 'References:', zh: '文献：' })} Hair et al. (2022), Ringle et al. (2023, Data in Brief), Kock &amp; Hadaya (2018), Henseler et al. (2015), Podsakoff et al. (2003), Angrist &amp; Pischke (2009), Simmons et al. (2011), Ioannidis (2005), Brown &amp; Heathers (2017), Nuijten et al. (2016), APA (2020), CRediT. {tx({ vi: 'Dữ liệu bài báo:', en: 'Paper metadata:', zh: '论文元数据：' })} Crossref REST API, Retraction Watch.
  </p>
);

const ModuleCard: React.FC<{ m: AcModuleMeta; index: number; done: boolean }> = ({ m, index, done }) => {
  const Icon = MODULE_ICONS[m.id];
  return (
    <Link
      to={`${BASE}${m.slug}/`}
      className={`group rounded-xl border p-3.5 flex gap-3 items-start transition-colors hover:border-[#0F766E] ${done ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/20' : 'border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950'}`}
    >
      <span className={`shrink-0 w-10 h-10 rounded-lg flex items-center justify-center ${done ? 'bg-emerald-500 text-white' : 'bg-teal-100 dark:bg-teal-950 text-teal-800 dark:text-teal-300'}`}>
        {done ? <CheckCircle2 className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
      </span>
      <span className="min-w-0 space-y-0.5">
        <span className="block text-[10px] font-semibold text-ink-500">
          {tx({ vi: 'Bài', en: 'Lesson', zh: '第' })} {index + 1}
          {tx({ vi: '', en: '', zh: ' 课' })} · {m.minutes} {tx({ vi: 'phút', en: 'min', zh: '分钟' })}
        </span>
        <span className="block text-sm font-bold group-hover:text-[#0F766E]">{tx(m.title)}</span>
        <span className="block text-xs text-ink-600 dark:text-ink-400">{tx(m.summary)}</span>
      </span>
    </Link>
  );
};

const SKILLS: { slug: string; t: { vi: string; en: string; zh: string } }[] = [
  { slug: 'research-gap-finder', t: { vi: 'Tìm khoảng trống nghiên cứu', en: 'Research gap finder', zh: '寻找研究空白' } },
  { slug: 'q1-doctoral-dissertation', t: { vi: 'Phản biện luận án, bài Q1', en: 'Dissertation and Q1 critique', zh: '博士论文与 Q1 评审' } },
  { slug: 'find-citation-support', t: { vi: 'Tìm nguồn cho luận điểm', en: 'Find sources for a claim', zh: '为论点寻找文献' } },
  { slug: 'citation-integrity-check', t: { vi: 'Kiểm trích dẫn chống nguồn bịa', en: 'Citation integrity check', zh: '引文真实性核查' } },
  { slug: 'ra-soat-trich-dan-apa', t: { vi: 'Rà soát trích dẫn APA 7', en: 'APA 7 citation review', zh: 'APA 7 引文检查' } },
  { slug: 'academic-english-check', t: { vi: 'Sửa tiếng Anh học thuật', en: 'Academic English polish', zh: '学术英语润色' } },
  { slug: 'nhan-xet-khoa-luan-nghien-cuu', t: { vi: 'Nhận xét khóa luận nghiên cứu', en: 'Research thesis feedback', zh: '研究型论文点评' } },
  { slug: 'nhan-xet-khoa-luan-ung-dung', t: { vi: 'Nhận xét khóa luận ứng dụng', en: 'Applied thesis feedback', zh: '应用型论文点评' } },
  { slug: 'phan-bien-de-tai-nckh', t: { vi: 'Phản biện đề tài NCKH', en: 'Institutional project review', zh: '校级课题评审' } },
];

/** Bộ kỹ năng AI học thuật liên quan trên trang. */
const RelatedSkills: React.FC = () => (
  <section className="space-y-3" aria-labelledby="ac-skills">
    <h2 id="ac-skills" className="font-bold text-lg inline-flex items-center gap-2">
      <GraduationCap className="w-5 h-5 text-[#0F766E]" /> {tx({ vi: 'Làm tiếp trên bài của bạn với AI Skills', en: 'Continue on your own paper with AI Skills', zh: '用 AI Skills 继续完善你的论文' })}
    </h2>
    <div className="flex flex-wrap gap-2">
      {SKILLS.map((s) => (
        <Link key={s.slug} to={`/ai-skills/${s.slug}/`} className="inline-flex items-center gap-1.5 rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 hover:border-[#0F766E] px-3 py-2 text-sm font-semibold">
          <Sparkles className="w-3.5 h-3.5 text-[#0F766E] dark:text-teal-400" /> {tx(s.t)}
        </Link>
      ))}
    </div>
  </section>
);

/* ─────────────── Trang chính ─────────────── */

export const AcademicCouncilPage: React.FC = () => {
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

  const labName = tx({ vi: 'Phòng Thí nghiệm Phản biện Khoa học', en: 'Peer Review Lab', zh: '同行评审实验室' });
  const seoTitle = mod
    ? `${tx(mod.title)}: ${tx({ vi: 'bài', en: 'lesson', zh: '第' })} ${moduleIndex(mod.id) + 1}${tx({ vi: '', en: '', zh: ' 课' })} ${labName} | VNEconomics`
    : tx({
        vi: 'Hội đồng Khoa học mô phỏng: khoảng trống, cỡ mẫu, HTMT, nhân quả, p-hacking, kiểm trích dẫn, phản biện | VNEconomics',
        en: 'Academic Council simulator: research gaps, sample size, HTMT, causality, p-hacking, citation checks, peer review | VNEconomics',
        zh: '学术评审模拟：研究空白、样本量、HTMT、因果、p 值操纵、引文核查与同行评审 | VNEconomics',
      });
  const seoDesc = mod
    ? `${tx(mod.summary)} ${tx({ vi: 'Tính thật trên trình duyệt, miễn phí.', en: 'Computed in your browser, free.', zh: '在浏览器中真实计算，免费。' })}`
    : tx({
        vi: '9 bài thực hành cho sinh viên, học viên cao học và nhà nghiên cứu trẻ: quét khoảng trống trên Crossref, tính cỡ mẫu và lực thống kê, kiểm thang đo bằng CR, AVE, HTMT trên dữ liệu của bạn, nội sinh với biến công cụ và khác biệt trong khác biệt, p-hacking, thanh tra số liệu GRIM và statcheck, kiểm trích dẫn và bài bị rút, khai báo dùng AI, đấu trường phản biện.',
        en: '9 hands-on lessons for students and early-career researchers: scan research gaps on Crossref, compute sample size and power, test scales with CR, AVE and HTMT on your own data, handle endogeneity with instrumental variables and difference-in-differences, see p-hacking, audit numbers with GRIM and statcheck, check citations and retractions, declare AI use, and review manuscripts in the arena.',
        zh: '面向学生与青年研究者的 9 个动手实验：在 Crossref 扫描研究空白，计算样本量与功效，用你的数据检验 CR、AVE、HTMT，用工具变量与双重差分处理内生性，了解 p 值操纵，用 GRIM 与 statcheck 核查数字，核对引文与撤稿，披露 AI 使用，并在竞技场评审稿件。',
      });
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
        hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'online', courseWorkload: `PT${AC_MODULES.reduce((s, m) => s + m.minutes, 0)}M` },
        syllabusSections: AC_MODULES.map((m) => ({ '@type': 'Syllabus', name: tx(m.title), description: tx(m.summary), url: `${url}${m.slug}/` })),
      },
      { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: AC_FAQ.map((f) => ({ '@type': 'Question', name: tx(f.q), acceptedAnswer: { '@type': 'Answer', text: tx(f.a) } })) },
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mod?.id, seoDesc]);
  useSEO({ title: seoTitle, description: seoDesc, canonicalPath: canonical, jsonLd });

  if (slug && !mod) return <Navigate to={BASE} replace />;

  if (mod) {
    const idx = moduleIndex(mod.id);
    const prev = AC_MODULES[idx - 1];
    const next = AC_MODULES[idx + 1];
    const Body = MODULE_COMPONENTS[mod.id];
    return (
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-4">
        <div className={`${HERO} p-4 sm:p-5 space-y-3`}>
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <Link to={BASE} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 font-bold">
              <ArrowLeft className="w-3.5 h-3.5" /> {labName}
            </Link>
            <span className="text-teal-50/80">
              {tx({ vi: 'Bài', en: 'Lesson', zh: '第' })} {idx + 1}/{AC_MODULES.length}
              {tx({ vi: '', en: '', zh: ' 课' })} · {mod.minutes} {tx({ vi: 'phút', en: 'min', zh: '分钟' })}
            </span>
            <span className="ml-auto inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/10 font-bold text-amber-300 tabular-nums">
              <Coins className="w-3.5 h-3.5" /> {points} VNE
            </span>
          </div>
          <h1 className="font-serif text-xl sm:text-3xl font-bold leading-tight">{tx(mod.title)}</h1>
          <p className="text-sm text-teal-50/90 max-w-3xl">{tx(mod.summary)}</p>
          <ProgressBar done={done.size} total={AC_MODULES.length} />
          <nav aria-label={tx({ vi: 'Danh sách bài', en: 'Lesson list', zh: '课程列表' })} className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
            {AC_MODULES.map((x, i) => {
              const Icon = MODULE_ICONS[x.id];
              const active = x.id === mod.id;
              return (
                <Link
                  key={x.id}
                  to={`${BASE}${x.slug}/`}
                  title={tx(x.title)}
                  aria-current={active ? 'page' : undefined}
                  className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors ${active ? 'bg-white text-[#115e59] border-white' : done.has(x.id) ? 'bg-emerald-400/25 border-emerald-200/40 text-white' : 'bg-white/10 border-white/20 hover:bg-white/20'}`}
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
            <button type="button" onClick={() => navigate(`${BASE}${prev.slug}/`)} className="inline-flex items-center gap-1.5 rounded-xl border border-paper-300 dark:border-ink-700 hover:border-[#0F766E] px-4 py-2.5 text-sm font-semibold max-w-full">
              <ArrowLeft className="w-4 h-4 shrink-0" /> <span className="hidden sm:inline">{tx({ vi: 'Bài trước:', en: 'Previous:', zh: '上一课：' })}</span> <span className="truncate">{tx(prev.title)}</span>
            </button>
          ) : (
            <span />
          )}
          {next ? (
            <button type="button" onClick={() => navigate(`${BASE}${next.slug}/`)} className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-[#0F766E] hover:bg-[#115e59] text-white px-4 py-2.5 text-sm font-bold max-w-full">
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

  const nextMod = AC_MODULES.find((m) => !done.has(m.id)) ?? AC_MODULES[0];
  const totalMin = AC_MODULES.reduce((s, m) => s + m.minutes, 0);
  const all = done.size >= AC_MODULES.length;
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <section className={`${HERO} p-5 sm:p-7 space-y-4`}>
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/learn-and-earn/" className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[11px] font-bold">
            <ArrowLeft className="w-3.5 h-3.5" /> {tx({ vi: 'Trung tâm Mô phỏng', en: 'Sim Hub', zh: '模拟中心' })}
          </Link>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-400/20 border border-emerald-200/30 text-[10px] font-bold text-emerald-100">
            <ShieldCheck className="w-3 h-3" /> {tx({ vi: 'Tính thật · tra Crossref trực tiếp · dữ liệu của bạn không rời máy', en: 'Real computations · live Crossref · your data stays on your device', zh: '真实计算 · 实时 Crossref · 你的数据不离开设备' })}
          </span>
          <span className="ml-auto inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 text-[11px] font-bold text-amber-300 tabular-nums">
            <Coins className="w-3.5 h-3.5" /> {points} VNE
          </span>
        </div>
        <h1 className="font-serif text-2xl sm:text-4xl font-bold leading-tight">
          {tx({ vi: 'Hội đồng Khoa học: thử lửa đề tài của bạn trước khi hội đồng thật lên tiếng', en: 'Academic Council: stress-test your study before the real council does', zh: '学术评审会：在真正的评审开口之前，先检验你的研究' })}
        </h1>
        <p className="text-sm sm:text-base text-teal-50/90 max-w-3xl">
          {tx({
            vi: `9 bài thực hành, khoảng ${totalMin} phút, cho khóa luận, luận văn, đề tài cấp trường và bài báo quốc tế. Quét bài báo thật để xét khoảng trống, tính cỡ mẫu, kiểm thang đo trên tệp khảo sát của bạn, bắt số liệu bất khả thi, tìm tài liệu giả và bài đã bị rút, rồi ngồi ghế phản biện với 6 hồ sơ có lỗi cài sẵn.`,
            en: `9 hands-on lessons, about ${totalMin} minutes, for theses, institutional projects and journal papers. Scan real papers to test your gap, compute sample size, check scales on your own survey file, catch impossible numbers, find fake references and retracted papers, then sit in the reviewer’s chair with six flawed manuscripts.`,
            zh: `9 个动手实验，约 ${totalMin} 分钟，适用于毕业论文、校级课题与期刊论文。扫描真实论文检验研究空白，计算样本量，用你的问卷文件检验量表，识别不可能的数字，找出虚假文献与撤稿论文，再坐上审稿人的椅子评审 6 份带有缺陷的稿件。`,
          })}
        </p>
        <div className="grid sm:grid-cols-[1fr_auto] gap-4 items-end max-w-3xl">
          <ProgressBar done={done.size} total={AC_MODULES.length} />
          <Link to={`${BASE}${nextMod.slug}/`} className="inline-flex items-center justify-center gap-2 rounded-xl bg-white text-[#115e59] hover:bg-teal-50 font-bold text-sm px-5 py-2.5">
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
            <p className="font-bold">{tx({ vi: 'Chúc mừng! Bạn đã hoàn thành cả 9 bài.', en: 'Congratulations! You have finished all 9 lessons.', zh: '恭喜！你已完成全部 9 课。' })}</p>
            <p className="text-xs text-ink-600 dark:text-ink-400">{tx({ vi: 'Áp dụng vào bài của bạn với AI Skills học thuật, hoặc sang Phòng Thí nghiệm AI & Dữ liệu.', en: 'Apply it to your own paper with academic AI Skills, or move on to the AI & Data Lab.', zh: '用学术 AI Skills 应用到你的论文，或前往 AI 与数据实验室。' })}</p>
          </div>
          <Link to="/mo-phong/ai-data-lab/" className="text-xs font-bold text-[#0F766E]">
            {tx({ vi: 'AI & Dữ liệu', en: 'AI & Data Lab', zh: 'AI 与数据实验室' })} →
          </Link>
          <Link to="/ai-skills/" className="text-xs font-bold text-[#0F766E]">
            AI Skills →
          </Link>
        </div>
      )}

            <section className="space-y-3" aria-labelledby="ac-path">
        <div className="flex flex-wrap items-center gap-2">
          <h2 id="ac-path" className="font-bold text-lg inline-flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#0F766E]" /> {tx({ vi: 'Lộ trình 9 bài', en: 'The 9-lesson path', zh: '9 课学习路线' })}
          </h2>
          {done.size > 0 && (
            <button type="button" onClick={reset} className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold text-ink-500 hover:text-red-600">
              <RotateCcw className="w-3.5 h-3.5" /> {tx({ vi: 'Xóa tiến độ', en: 'Clear progress', zh: '清除进度' })}
            </button>
          )}
        </div>
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-2.5">
          {AC_MODULES.map((m, i) => (
            <ModuleCard key={m.id} m={m} index={i} done={done.has(m.id)} />
          ))}
        </div>
      </section>

      <RelatedSkills />

      <Faq />
      <Sources />
    </div>
  );
};

export default AcademicCouncilPage;
