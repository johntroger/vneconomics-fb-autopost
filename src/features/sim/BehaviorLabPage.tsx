/**
 * Phòng Kinh tế học hành vi (/mo-phong/kinh-te-hoc-hanh-vi/): người học tự làm thí nghiệm rồi xem kết quả của mình.
 * - /mo-phong/kinh-te-hoc-hanh-vi/            : tổng quan, lộ trình 9 bài, FAQ
 * - /mo-phong/kinh-te-hoc-hanh-vi/<slug-bài>/ : từng bài
 * Toán ở behavior/bhModels.ts; câu hỏi và số liệu nghiên cứu ở bhData.ts; chữ dùng chung với bản cho bot ở bhContent.ts.
 * Câu trả lời, kết quả và tiến độ chỉ lưu trên trình duyệt.
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import {
  Anchor, ArrowLeft, ArrowRight, Award, BookOpen, Bot, CheckCircle2, ChevronDown, Coins, ExternalLink, Gauge, HeartCrack, Hourglass, Loader2, MessageSquareQuote, RotateCcw, ShieldCheck, ShoppingBag, Sparkles, TrendingDown, UserRound, Weight,
} from 'lucide-react';
import { useTranslation } from '../../core/i18n/index.ts';
import { tx } from '../../core/i18n/i18nService.ts';
import { useSEO } from '../../core/seo/useSEO.ts';
import { callUserAI } from '../ai/userAIService.ts';
import { LabReport, type LabAdvice } from './report/LabReport.tsx';
import { getPointsState, POINTS_UPDATED_EVENT, recordLearningActivity } from '../game/vneGameService.ts';
import { BH_BASE, BH_DISCLAIMER, BH_FAQ, BH_MODULES, BH_NAME, BH_SEO_DESC, BH_SEO_TITLE, moduleBySlug, moduleIndex, type BhModuleId, type BhModuleMeta } from './behavior/bhContent.ts';
import { BH_SOURCES, BH_UPDATED } from './behavior/bhData.ts';
import type { LessonProps } from './behavior/bhUi.tsx';
import { AnchorLesson, FrameLesson, LossLesson, OverLesson } from './behavior/lessonsMind.tsx';
import { DispositionLesson, ShoppingLesson } from './behavior/lessonsMarket.tsx';
import { PresentLesson, SunkLesson } from './behavior/lessonsTime.tsx';
import { ProfileLesson } from './behavior/lessonProfile.tsx';

const BASE = BH_BASE;
const PROGRESS_KEY = 'vne_behavior_lab_progress_v1';

const MODULE_ICONS: Record<BhModuleId, React.ComponentType<{ className?: string }>> = {
  anchor: Anchor,
  loss: HeartCrack,
  frame: MessageSquareQuote,
  over: Gauge,
  disposition: TrendingDown,
  shopping: ShoppingBag,
  present: Hourglass,
  sunk: Weight,
  profile: UserRound,
};

const MODULE_COMPONENTS: Record<BhModuleId, React.FC<LessonProps>> = {
  anchor: AnchorLesson,
  loss: LossLesson,
  frame: FrameLesson,
  over: OverLesson,
  disposition: DispositionLesson,
  shopping: ShoppingLesson,
  present: PresentLesson,
  sunk: SunkLesson,
  profile: ProfileLesson,
};

function useProgress() {
  const [done, setDone] = useState<Set<BhModuleId>>(() => {
    try {
      const arr = JSON.parse(localStorage.getItem(PROGRESS_KEY) || '[]') as string[];
      return new Set(arr.filter((id): id is BhModuleId => BH_MODULES.some((m) => m.id === id)));
    } catch {
      return new Set();
    }
  });
  const save = (next: Set<BhModuleId>) => {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify([...next]));
    } catch {
      // bỏ qua lỗi bộ nhớ
    }
  };
  const mark = useCallback((id: BhModuleId) => {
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

const HERO = 'rounded-2xl bg-gradient-to-r from-[#4A044E] via-[#701A75] to-[#86198F] text-white';

const ProgressBar: React.FC<{ done: number; total: number }> = ({ done, total }) => (
  <div className="space-y-1">
    <div className="flex justify-between text-[11px] font-semibold text-fuchsia-50">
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
      const prompt = `You are a behavioral economics lecturer coaching Vietnamese students and investors in a hands-on lab where they take experiments themselves. Reply in ${lang}, under 220 words, plain text with short numbered points.
Lesson: ${moduleTitle}.
The student's current experiment (their own results, measured in the browser with short, noisy tests; amounts are in VND):
${summary || '(no data yet)'}
1) Interpret these numbers in one or two sentences, in plain terms.
2) Name the main trade-off or risk the student is overlooking.
3) Suggest 3 concrete habits or decision rules that fit these results, with reasons. Do not diagnose the student or give investment advice.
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
            <Bot className="w-5 h-5 text-violet-600" /> {tx({ vi: 'Cố vấn AI cho bài này', en: 'AI behavior coach for this lesson', zh: '本课 AI 行为教练' })}
          </h2>
          <p className="text-xs text-ink-600 dark:text-ink-400">
            {tx({ vi: 'Gửi tóm tắt kết quả đang hiện cho AI nhận xét, bằng khóa AI cá nhân của bạn (BYOK).', en: 'Sends a summary of the results on screen to an AI for feedback, using your own AI key (BYOK).', zh: '用你自己的 AI 密钥（BYOK），把屏幕上的结果摘要发送给 AI 点评。' })}
          </p>
        </div>
        <button type="button" onClick={ask} disabled={busy} className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 hover:bg-violet-700 disabled:opacity-60 text-white text-xs font-bold px-4 py-2.5">
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          {tx({ vi: 'Nhận xét kết quả của tôi', en: 'Review my experiment', zh: '点评我的实验' })}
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
    <section className="space-y-2" aria-labelledby="bh-faq">
      <h2 id="bh-faq" className="font-bold text-lg">
        {tx({ vi: 'Câu hỏi thường gặp', en: 'Frequently asked questions', zh: '常见问题' })}
      </h2>
      {BH_FAQ.map((f, i) => (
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
    <p>{tx(BH_DISCLAIMER)}</p>
    <p className="flex flex-wrap gap-x-3 gap-y-1">
      <span className="font-semibold">{tx({ vi: `Nguồn, kiểm tra ngày ${BH_UPDATED}:`, en: `Sources, checked ${BH_UPDATED}:`, zh: `来源，核对日期 ${BH_UPDATED}：` })}</span>
      {BH_SOURCES.map((s) => (
        <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-0.5 underline hover:text-[#86198F]">
          {tx(s.name)} <ExternalLink className="w-3 h-3" />
        </a>
      ))}
    </p>
  </div>
);

const ModuleCard: React.FC<{ m: BhModuleMeta; index: number; done: boolean }> = ({ m, index, done }) => {
  const Icon = MODULE_ICONS[m.id];
  return (
    <Link
      to={`${BASE}${m.slug}/`}
      className={`group rounded-xl border p-3.5 flex gap-3 items-start transition-colors hover:border-[#86198F] ${done ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/20' : 'border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950'}`}
    >
      <span className={`shrink-0 w-10 h-10 rounded-lg flex items-center justify-center ${done ? 'bg-emerald-500 text-white' : 'bg-fuchsia-100 dark:bg-fuchsia-950 text-fuchsia-800 dark:text-fuchsia-300'}`}>
        {done ? <CheckCircle2 className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
      </span>
      <span className="min-w-0 space-y-0.5">
        <span className="block text-[10px] font-semibold text-ink-500">
          {tx({ vi: 'Bài', en: 'Lesson', zh: '第' })} {index + 1}
          {tx({ vi: '', en: '', zh: ' 课' })} · {m.minutes} {tx({ vi: 'phút', en: 'min', zh: '分钟' })}
        </span>
        <span className="block text-sm font-bold group-hover:text-[#86198F]">{tx(m.title)}</span>
        <span className="block text-xs text-ink-600 dark:text-ink-400">{tx(m.summary)}</span>
      </span>
    </Link>
  );
};

const RELATED: { to: string; t: { vi: string; en: string; zh: string } }[] = [
  { to: '/learn-and-earn/danh-muc-gia-lap/', t: { vi: 'Danh mục đầu tư giả lập theo giá thật', en: 'Paper portfolio at real prices', zh: '按真实价格的模拟组合' } },
  { to: '/mo-phong/tai-chinh-ca-nhan/', t: { vi: 'Tài chính cá nhân: ngân sách, vay, hưu trí', en: 'Personal finance: budget, loans, pension', zh: '个人理财：预算、贷款与养老' } },
  { to: '/mo-phong/marketing-sim/', t: { vi: 'Thử nghiệm A/B ở Phòng Marketing', en: 'A/B testing in the Marketing Lab', zh: '营销实验室的 A/B 测试' } },
  { to: '/mo-phong/hoi-dong-khoa-hoc/', t: { vi: 'Phản biện nghiên cứu ở Hội đồng Khoa học', en: 'Review studies at the Academic Council', zh: '在学术委员会评审研究' } },
  { to: '/tu-dien/', t: { vi: 'Từ điển kinh tế', en: 'Economics glossary', zh: '经济词典' } },
];

/** Nơi áp dụng sau khi biết thiên kiến của mình. */
const RelatedPages: React.FC = () => (
  <section className="space-y-3" aria-labelledby="bh-related">
    <h2 id="bh-related" className="font-bold text-lg inline-flex items-center gap-2">
      <BookOpen className="w-5 h-5 text-[#86198F]" /> {tx({ vi: 'Học tiếp', en: 'Where to go next', zh: '继续学习' })}
    </h2>
    <div className="flex flex-wrap gap-2">
      {RELATED.map((r) => (
        <Link key={r.to} to={r.to} className="inline-flex items-center gap-1.5 rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 hover:border-[#86198F] px-3 py-2 text-sm font-semibold">
          {tx(r.t)} <ArrowRight className="w-3.5 h-3.5 text-[#86198F] dark:text-fuchsia-400" />
        </Link>
      ))}
    </div>
  </section>
);

/* ─────────────── Trang chính ─────────────── */

export const BehaviorLabPage: React.FC = () => {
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

  const labName = tx(BH_NAME);
  const seoTitle = mod
    ? `${tx(mod.title)}: ${tx({ vi: 'bài', en: 'lesson', zh: '第' })} ${moduleIndex(mod.id) + 1}${tx({ vi: '', en: '', zh: ' 课' })} ${labName} | VNEconomics`
    : tx(BH_SEO_TITLE);
  const seoDesc = mod
    ? `${tx(mod.summary)} ${tx({ vi: 'Miễn phí, kết quả chỉ lưu trên máy bạn.', en: 'Free, with results kept on your device.', zh: '免费，结果只保存在你的设备上。' })}`
    : tx(BH_SEO_DESC);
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
        hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'online', courseWorkload: `PT${BH_MODULES.reduce((s, m) => s + m.minutes, 0)}M` },
        syllabusSections: BH_MODULES.map((m) => ({ '@type': 'Syllabus', name: tx(m.title), description: tx(m.summary), url: `${url}${m.slug}/` })),
      },
      { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: BH_FAQ.map((f) => ({ '@type': 'Question', name: tx(f.q), acceptedAnswer: { '@type': 'Answer', text: tx(f.a) } })) },
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mod?.id, seoDesc]);
  useSEO({ title: seoTitle, description: seoDesc, canonicalPath: canonical, jsonLd });

  if (slug && !mod) return <Navigate to={BASE} replace />;

  if (mod) {
    const idx = moduleIndex(mod.id);
    const prev = BH_MODULES[idx - 1];
    const next = BH_MODULES[idx + 1];
    const Body = MODULE_COMPONENTS[mod.id];
    return (
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-4">
        <div className={`${HERO} p-4 sm:p-5 space-y-3`}>
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <Link to={BASE} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 font-bold">
              <ArrowLeft className="w-3.5 h-3.5" /> {labName}
            </Link>
            <span className="text-fuchsia-50/80">
              {tx({ vi: 'Bài', en: 'Lesson', zh: '第' })} {idx + 1}/{BH_MODULES.length}
              {tx({ vi: '', en: '', zh: ' 课' })} · {mod.minutes} {tx({ vi: 'phút', en: 'min', zh: '分钟' })}
            </span>
            <span className="ml-auto inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/10 font-bold text-amber-300 tabular-nums">
              <Coins className="w-3.5 h-3.5" /> {points} VNE
            </span>
          </div>
          <h1 className="font-serif text-xl sm:text-3xl font-bold leading-tight">{tx(mod.title)}</h1>
          <p className="text-sm text-fuchsia-50/90 max-w-3xl">{tx(mod.summary)}</p>
          <ProgressBar done={done.size} total={BH_MODULES.length} />
          <nav aria-label={tx({ vi: 'Danh sách bài', en: 'Lesson list', zh: '课程列表' })} className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
            {BH_MODULES.map((x, i) => {
              const Icon = MODULE_ICONS[x.id];
              const active = x.id === mod.id;
              return (
                <Link
                  key={x.id}
                  to={`${BASE}${x.slug}/`}
                  title={tx(x.title)}
                  aria-current={active ? 'page' : undefined}
                  className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors ${active ? 'bg-white text-[#701A75] border-white' : done.has(x.id) ? 'bg-emerald-400/25 border-emerald-200/40 text-white' : 'bg-white/10 border-white/20 hover:bg-white/20'}`}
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
            <button type="button" onClick={() => navigate(`${BASE}${prev.slug}/`)} className="inline-flex items-center gap-1.5 rounded-xl border border-paper-300 dark:border-ink-700 hover:border-[#86198F] px-4 py-2.5 text-sm font-semibold max-w-full">
              <ArrowLeft className="w-4 h-4 shrink-0" /> <span className="hidden sm:inline">{tx({ vi: 'Bài trước:', en: 'Previous:', zh: '上一课：' })}</span> <span className="truncate">{tx(prev.title)}</span>
            </button>
          ) : (
            <span />
          )}
          {next ? (
            <button type="button" onClick={() => navigate(`${BASE}${next.slug}/`)} className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-[#86198F] hover:bg-[#701A75] text-white px-4 py-2.5 text-sm font-bold max-w-full">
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

  const nextMod = BH_MODULES.find((m) => !done.has(m.id)) ?? BH_MODULES[0];
  const totalMin = BH_MODULES.reduce((s, m) => s + m.minutes, 0);
  const all = done.size >= BH_MODULES.length;
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <section className={`${HERO} p-5 sm:p-7 space-y-4`}>
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/learn-and-earn/" className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[11px] font-bold">
            <ArrowLeft className="w-3.5 h-3.5" /> {tx({ vi: 'Trung tâm Mô phỏng', en: 'Sim Hub', zh: '模拟中心' })}
          </Link>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-400/20 border border-emerald-200/30 text-[10px] font-bold text-emerald-100">
            <ShieldCheck className="w-3 h-3" /> {tx({ vi: 'Kết quả chỉ lưu trên máy bạn', en: 'Results stay on your device', zh: '结果只保存在你的设备上' })}
          </span>
          <span className="ml-auto inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 text-[11px] font-bold text-amber-300 tabular-nums">
            <Coins className="w-3.5 h-3.5" /> {points} VNE
          </span>
        </div>
        <h1 className="font-serif text-2xl sm:text-4xl font-bold leading-tight">
          {tx({ vi: 'Bạn quyết định về tiền có lý trí như bạn nghĩ không?', en: 'Are your money decisions as rational as you think?', zh: '你的金钱决策有你想的那么理性吗？' })}
        </h1>
        <p className="text-sm sm:text-base text-fuchsia-50/90 max-w-3xl">
          {tx({
            vi: `8 thí nghiệm ngắn lấy từ các nghiên cứu nổi tiếng, chuyển sang bối cảnh đầu tư và mua sắm ở Việt Nam. Bạn tự chọn trước, sau đó mới thấy mình bị kéo về đâu và nghiên cứu gốc nói gì. Bài cuối gom thành hồ sơ của bạn, kèm bảng tổng hợp cho cả lớp. Tổng cộng khoảng ${totalMin} phút.`,
            en: `Eight short experiments drawn from famous studies, set in everyday investing and shopping in Vietnam. You choose first, then see which way you were pulled and what the original research found. The last lesson turns it into your profile, with a summary board for a whole class. About ${totalMin} minutes in all.`,
            zh: `8 个取自著名研究的简短实验，改编为越南的投资与购物情境。你先做选择，再看自己被牵向何处以及原始研究的发现。最后一课汇成你的档案，并提供全班汇总表。总计约 ${totalMin} 分钟。`,
          })}
        </p>
        <div className="grid sm:grid-cols-[1fr_auto] gap-4 items-end max-w-3xl">
          <ProgressBar done={done.size} total={BH_MODULES.length} />
          <Link to={`${BASE}${nextMod.slug}/`} className="inline-flex items-center justify-center gap-2 rounded-xl bg-white text-[#701A75] hover:bg-fuchsia-50 font-bold text-sm px-5 py-2.5">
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
            <p className="text-xs text-ink-600 dark:text-ink-400">{tx({ vi: 'Đem quy tắc của bạn sang danh mục giả lập, hoặc xem người bán hàng thử nghiệm giá và quảng cáo ra sao.', en: 'Take your rules to the paper portfolio, or see how sellers test prices and ads.', zh: '把你的规则带到模拟组合中，或看看卖家如何测试价格与广告。' })}</p>
          </div>
          <Link to="/learn-and-earn/danh-muc-gia-lap/" className="text-xs font-bold text-[#86198F]">
            {tx({ vi: 'Danh mục giả lập', en: 'Paper portfolio', zh: '模拟组合' })} →
          </Link>
          <Link to="/mo-phong/marketing-sim/" className="text-xs font-bold text-[#86198F]">
            {tx({ vi: 'Phòng Marketing', en: 'Marketing Lab', zh: '营销实验室' })} →
          </Link>
        </div>
      )}

      <section className="space-y-3" aria-labelledby="bh-path">
        <div className="flex flex-wrap items-center gap-2">
          <h2 id="bh-path" className="font-bold text-lg inline-flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#86198F]" /> {tx({ vi: 'Lộ trình 9 bài', en: 'The 9-lesson path', zh: '9 课学习路线' })}
          </h2>
          {done.size > 0 && (
            <button type="button" onClick={reset} className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold text-ink-500 hover:text-red-600">
              <RotateCcw className="w-3.5 h-3.5" /> {tx({ vi: 'Xóa tiến độ', en: 'Clear progress', zh: '清除进度' })}
            </button>
          )}
        </div>
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-2.5">
          {BH_MODULES.map((m, i) => (
            <ModuleCard key={m.id} m={m} index={i} done={done.has(m.id)} />
          ))}
        </div>
      </section>

      <RelatedPages />

      <Faq />
      <Sources />
    </div>
  );
};

export default BehaviorLabPage;
