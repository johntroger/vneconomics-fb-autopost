/**
 * Phòng Lý thuyết trò chơi & Đấu giá (/mo-phong/ly-thuyet-tro-choi-dau-gia/).
 * - /mo-phong/ly-thuyet-tro-choi-dau-gia/            : tổng quan, lộ trình 8 bài, kế hoạch buổi học, FAQ
 * - /mo-phong/ly-thuyet-tro-choi-dau-gia/<slug-bài>/ : từng bài
 * Toán ở gametheory/gtModels.ts; số liệu thật trong gtData.ts (GT_UPDATED); chữ dùng chung với bản cho bot ở gtContent.ts.
 * Đấu giá quảng cáo thuộc Phòng Marketing. Chơi theo cặp trên một máy và cả lớp theo mã, không cần máy chủ.
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, Award, BookOpen, Bot, CheckCircle2, ChevronDown, Coins, ExternalLink, Gavel, Grid2x2, HandCoins, Landmark, Loader2, Repeat, RotateCcw, ShieldCheck, Sparkles, Store, Target, Timer, Users,
} from 'lucide-react';
import { useTranslation } from '../../core/i18n/index.ts';
import { tx } from '../../core/i18n/i18nService.ts';
import { useSEO } from '../../core/seo/useSEO.ts';
import { callUserAI } from '../ai/userAIService.ts';
import { LabReport, type LabAdvice } from './report/LabReport.tsx';
import { getPointsState, POINTS_UPDATED_EVENT, recordLearningActivity } from '../game/vneGameService.ts';
import { GT_BASE, GT_DISCLAIMER, GT_FAQ, GT_MODULES, GT_NAME, GT_SEO_DESC, GT_SEO_TITLE, moduleBySlug, moduleIndex, type GtModuleId, type GtModuleMeta } from './gametheory/gtContent.ts';
import { GT_SOURCES, GT_UPDATED } from './gametheory/gtData.ts';
import type { LessonProps } from './gametheory/gtUi.tsx';
import { MatrixLesson, RepeatedLesson } from './gametheory/lessonsGames.tsx';
import { BargainLesson, GuessLesson, PriceWarLesson } from './gametheory/lessonsMarket.tsx';
import { ClockLesson, CurseLesson, SealedLesson } from './gametheory/lessonsAuction.tsx';

const BASE = GT_BASE;
const PROGRESS_KEY = 'vne_game_theory_progress_v1';

const MODULE_ICONS: Record<GtModuleId, React.ComponentType<{ className?: string }>> = {
  matrix: Grid2x2,
  repeated: Repeat,
  pricewar: Store,
  guess: Target,
  bargain: HandCoins,
  sealed: Gavel,
  clock: Timer,
  curse: Landmark,
};

const MODULE_COMPONENTS: Record<GtModuleId, React.FC<LessonProps>> = {
  matrix: MatrixLesson,
  repeated: RepeatedLesson,
  pricewar: PriceWarLesson,
  guess: GuessLesson,
  bargain: BargainLesson,
  sealed: SealedLesson,
  clock: ClockLesson,
  curse: CurseLesson,
};

function useProgress() {
  const [done, setDone] = useState<Set<GtModuleId>>(() => {
    try {
      const arr = JSON.parse(localStorage.getItem(PROGRESS_KEY) || '[]') as string[];
      return new Set(arr.filter((id): id is GtModuleId => GT_MODULES.some((m) => m.id === id)));
    } catch {
      return new Set();
    }
  });
  const save = (next: Set<GtModuleId>) => {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify([...next]));
    } catch {
      // bỏ qua lỗi bộ nhớ
    }
  };
  const mark = useCallback((id: GtModuleId) => {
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

const HERO = 'rounded-2xl bg-gradient-to-r from-[#4C0519] via-[#881337] to-[#BE123C] text-white';

const ProgressBar: React.FC<{ done: number; total: number }> = ({ done, total }) => (
  <div className="space-y-1">
    <div className="flex justify-between text-[11px] font-semibold text-rose-50">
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
      const prompt = `You are a game theory and auction design lecturer coaching Vietnamese students and business owners in a hands-on lab. Reply in ${lang}, under 220 words, plain text with short numbered points.
Lesson: ${moduleTitle}.
The student's current experiment (numbers computed live in the browser from the student's inputs and stated assumptions; units are stated):
${summary || '(no data yet)'}
1) Interpret these numbers in one or two sentences, in plain terms.
2) Name the main trade-off or risk the student is overlooking.
3) Suggest 3 concrete next steps to try next in the simulation, with reasons.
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
            <Bot className="w-5 h-5 text-violet-600" /> {tx({ vi: 'Cố vấn AI cho bài này', en: 'AI strategy coach for this lesson', zh: '本课 AI 策略教练' })}
          </h2>
          <p className="text-xs text-ink-600 dark:text-ink-400">
            {tx({ vi: 'Gửi đúng các con số mô phỏng bạn đang xem cho AI nhận xét, bằng khóa AI cá nhân của bạn (BYOK).', en: 'Sends the exact experiment numbers on screen to an AI for feedback, using your own AI key (BYOK).', zh: '用你自己的 AI 密钥（BYOK），把屏幕上的实验数字发送给 AI 点评。' })}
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
    <section className="space-y-2" aria-labelledby="gt-faq">
      <h2 id="gt-faq" className="font-bold text-lg">
        {tx({ vi: 'Câu hỏi thường gặp', en: 'Frequently asked questions', zh: '常见问题' })}
      </h2>
      {GT_FAQ.map((f, i) => (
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
    <p>{tx(GT_DISCLAIMER)}</p>
    <p className="flex flex-wrap gap-x-3 gap-y-1">
      <span className="font-semibold">{tx({ vi: `Nguồn, kiểm tra ngày ${GT_UPDATED}:`, en: `Sources, checked ${GT_UPDATED}:`, zh: `来源，核对日期 ${GT_UPDATED}：` })}</span>
      {GT_SOURCES.map((s) => (
        <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-0.5 underline hover:text-[#BE123C]">
          {tx(s.name)} <ExternalLink className="w-3 h-3" />
        </a>
      ))}
    </p>
  </div>
);

const ModuleCard: React.FC<{ m: GtModuleMeta; index: number; done: boolean }> = ({ m, index, done }) => {
  const Icon = MODULE_ICONS[m.id];
  return (
    <Link
      to={`${BASE}${m.slug}/`}
      className={`group rounded-xl border p-3.5 flex gap-3 items-start transition-colors hover:border-[#BE123C] ${done ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/20' : 'border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950'}`}
    >
      <span className={`shrink-0 w-10 h-10 rounded-lg flex items-center justify-center ${done ? 'bg-emerald-500 text-white' : 'bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300'}`}>
        {done ? <CheckCircle2 className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
      </span>
      <span className="min-w-0 space-y-0.5">
        <span className="block text-[10px] font-semibold text-ink-500">
          {tx({ vi: 'Bài', en: 'Lesson', zh: '第' })} {index + 1}
          {tx({ vi: '', en: '', zh: ' 课' })} · {m.minutes} {tx({ vi: 'phút', en: 'min', zh: '分钟' })}
        </span>
        <span className="block text-sm font-bold group-hover:text-[#BE123C]">{tx(m.title)}</span>
        <span className="block text-xs text-ink-600 dark:text-ink-400">{tx(m.summary)}</span>
        <span className="flex flex-wrap gap-1 pt-1">
          {m.group.map((g) => (
            <span key={g} className="inline-flex items-center gap-1 rounded-full bg-rose-100 dark:bg-rose-950 text-rose-900 dark:text-rose-200 px-2 py-0.5 text-[11px] font-semibold">
              <Users className="w-3 h-3" /> {tx(GROUP_LABEL[g])}
            </span>
          ))}
        </span>
      </span>
    </Link>
  );
};

const RELATED: { to: string; t: { vi: string; en: string; zh: string } }[] = [
  { to: '/mo-phong/marketing-sim/dau-gia-quang-cao-gsp/', t: { vi: 'Đấu giá quảng cáo (Phòng Marketing)', en: 'Ad auctions (Marketing Lab)', zh: '广告拍卖（营销实验室）' } },
  { to: '/mo-phong/kinh-te-nen-tang/', t: { vi: 'Cạnh tranh giữa các nền tảng', en: 'Competition between platforms', zh: '平台之间的竞争' } },
  { to: '/mo-phong/dao-drep/', t: { vi: 'Luật bỏ phiếu và quản trị DAO', en: 'Voting rules and DAO governance', zh: '投票规则与 DAO 治理' } },
  { to: '/du-bao/', t: { vi: 'Thị trường dự báo', en: 'Prediction market', zh: '预测市场' } },
  { to: '/tu-dien/', t: { vi: 'Từ điển kinh tế', en: 'Economics glossary', zh: '经济词典' } },
];

const GROUP_LABEL = {
  pair: { vi: 'Chơi theo cặp', en: 'Play in pairs', zh: '双人对战' },
  class: { vi: 'Cả lớp cùng chơi', en: 'Whole class', zh: '全班参与' },
};

const LESSON_PLAN: { min: number; slug: string; t: { vi: string; en: string; zh: string } }[] = [
  { min: 10, slug: 'the-luong-nan-tu-nhan', t: { vi: 'Khởi động: từng cặp chơi thế lưỡng nan 5 lượt, giơ tay xem bao nhiêu cặp cùng im lặng.', en: 'Warm-up: pairs play the prisoner’s dilemma 5 times; show hands for pairs that both stayed silent.', zh: '热身：每对进行 5 轮囚徒困境，举手统计双方都沉默的组数。' } },
  { min: 10, slug: 'doan-hai-phan-ba-trung-binh', t: { vi: 'Cả lớp gửi một số, giảng viên dán vào và công bố người thắng. Chơi lại lần hai để thấy lớp học nhanh ra sao.', en: 'Everyone sends a number; paste them in and announce the winner. Repeat to see how fast the class learns.', zh: '全班提交数字，粘贴后公布赢家。再玩一次，看班级学得多快。' } },
  { min: 15, slug: 'dau-gia-kin', t: { vi: 'Đặt một mã lớp và đấu giá kín hai phiên, mỗi phiên một luật. So giá thu được và ai ghi thấp hơn giá trị.', en: 'Set a class code and run two sealed-bid auctions, one per rule. Compare prices and see who bid below value.', zh: '设定班级代码，进行两场密封拍卖，每场一种规则。比较成交价以及谁的出价低于价值。' } },
  { min: 10, slug: 'loi-nguyen-nguoi-thang-cuoc', t: { vi: 'Kết: vì sao 55/68 lô đất Thanh Oai bị bỏ cọc, và nên sửa luật chơi ở đâu.', en: 'Close: why 55 of 68 Thanh Oai plots were abandoned, and which rule to change.', zh: '总结：青威 68 块地中为何有 55 块被弃标，该修改哪条规则。' } },
];

const ClassPlan: React.FC = () => (
  <section className="rounded-2xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 p-4 sm:p-5 space-y-3" aria-labelledby="gt-plan">
    <h2 id="gt-plan" className="font-bold text-lg inline-flex items-center gap-2">
      <Users className="w-5 h-5 text-[#BE123C]" /> {tx({ vi: 'Gợi ý một buổi học 45 phút', en: 'A 45-minute class plan', zh: '45 分钟课堂方案' })}
    </h2>
    <ol className="grid sm:grid-cols-2 xl:grid-cols-4 gap-3">
      {LESSON_PLAN.map((p) => (
        <li key={p.slug} className="rounded-xl bg-paper-50 dark:bg-ink-900 border border-paper-200 dark:border-ink-800 p-3 text-sm space-y-1">
          <span className="font-bold text-[#BE123C] dark:text-rose-300">
            {p.min} {tx({ vi: 'phút', en: 'min', zh: '分钟' })}
          </span>
          <p>{tx(p.t)}</p>
          <Link to={`${BASE}${p.slug}/`} className="inline-flex items-center gap-1 font-semibold underline">
            {tx({ vi: 'Mở bài', en: 'Open lesson', zh: '打开课程' })} {moduleIndex(moduleBySlug(p.slug)!.id) + 1}
          </Link>
        </li>
      ))}
    </ol>
  </section>
);

/** Các phòng và trang liên quan. */
const RelatedPages: React.FC = () => (
  <section className="space-y-3" aria-labelledby="gt-related">
    <h2 id="gt-related" className="font-bold text-lg inline-flex items-center gap-2">
      <BookOpen className="w-5 h-5 text-[#BE123C]" /> {tx({ vi: 'Học tiếp', en: 'Where to go next', zh: '继续学习' })}
    </h2>
    <div className="flex flex-wrap gap-2">
      {RELATED.map((r) => (
        <Link key={r.to} to={r.to} className="inline-flex items-center gap-1.5 rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 hover:border-[#BE123C] px-3 py-2 text-sm font-semibold">
          {tx(r.t)} <ArrowRight className="w-3.5 h-3.5 text-[#BE123C] dark:text-rose-400" />
        </Link>
      ))}
    </div>
  </section>
);

/* ─────────────── Trang chính ─────────────── */

export const GameTheoryPage: React.FC = () => {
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

  const labName = tx(GT_NAME);
  const seoTitle = mod
    ? `${tx(mod.title)}: ${tx({ vi: 'bài', en: 'lesson', zh: '第' })} ${moduleIndex(mod.id) + 1}${tx({ vi: '', en: '', zh: ' 课' })} ${labName} | VNEconomics`
    : tx(GT_SEO_TITLE);
  const seoDesc = mod
    ? `${tx(mod.summary)} ${tx({ vi: 'Tính thật trên trình duyệt, miễn phí.', en: 'Computed in your browser, free.', zh: '在浏览器中真实计算，免费。' })}`
    : tx(GT_SEO_DESC);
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
        hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'online', courseWorkload: `PT${GT_MODULES.reduce((s, m) => s + m.minutes, 0)}M` },
        syllabusSections: GT_MODULES.map((m) => ({ '@type': 'Syllabus', name: tx(m.title), description: tx(m.summary), url: `${url}${m.slug}/` })),
      },
      { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: GT_FAQ.map((f) => ({ '@type': 'Question', name: tx(f.q), acceptedAnswer: { '@type': 'Answer', text: tx(f.a) } })) },
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mod?.id, seoDesc]);
  useSEO({ title: seoTitle, description: seoDesc, canonicalPath: canonical, jsonLd });

  if (slug && !mod) return <Navigate to={BASE} replace />;

  if (mod) {
    const idx = moduleIndex(mod.id);
    const prev = GT_MODULES[idx - 1];
    const next = GT_MODULES[idx + 1];
    const Body = MODULE_COMPONENTS[mod.id];
    return (
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-4">
        <div className={`${HERO} p-4 sm:p-5 space-y-3`}>
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <Link to={BASE} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 font-bold">
              <ArrowLeft className="w-3.5 h-3.5" /> {labName}
            </Link>
            <span className="text-rose-50/80">
              {tx({ vi: 'Bài', en: 'Lesson', zh: '第' })} {idx + 1}/{GT_MODULES.length}
              {tx({ vi: '', en: '', zh: ' 课' })} · {mod.minutes} {tx({ vi: 'phút', en: 'min', zh: '分钟' })}
            </span>
            <span className="ml-auto inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/10 font-bold text-amber-300 tabular-nums">
              <Coins className="w-3.5 h-3.5" /> {points} VNE
            </span>
          </div>
          <h1 className="font-serif text-xl sm:text-3xl font-bold leading-tight">{tx(mod.title)}</h1>
          <p className="text-sm text-rose-50/90 max-w-3xl">{tx(mod.summary)}</p>
          <ProgressBar done={done.size} total={GT_MODULES.length} />
          <nav aria-label={tx({ vi: 'Danh sách bài', en: 'Lesson list', zh: '课程列表' })} className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
            {GT_MODULES.map((x, i) => {
              const Icon = MODULE_ICONS[x.id];
              const active = x.id === mod.id;
              return (
                <Link
                  key={x.id}
                  to={`${BASE}${x.slug}/`}
                  title={tx(x.title)}
                  aria-current={active ? 'page' : undefined}
                  className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors ${active ? 'bg-white text-[#881337] border-white' : done.has(x.id) ? 'bg-emerald-400/25 border-emerald-200/40 text-white' : 'bg-white/10 border-white/20 hover:bg-white/20'}`}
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
            <button type="button" onClick={() => navigate(`${BASE}${prev.slug}/`)} className="inline-flex items-center gap-1.5 rounded-xl border border-paper-300 dark:border-ink-700 hover:border-[#BE123C] px-4 py-2.5 text-sm font-semibold max-w-full">
              <ArrowLeft className="w-4 h-4 shrink-0" /> <span className="hidden sm:inline">{tx({ vi: 'Bài trước:', en: 'Previous:', zh: '上一课：' })}</span> <span className="truncate">{tx(prev.title)}</span>
            </button>
          ) : (
            <span />
          )}
          {next ? (
            <button type="button" onClick={() => navigate(`${BASE}${next.slug}/`)} className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-[#BE123C] hover:bg-[#881337] text-white px-4 py-2.5 text-sm font-bold max-w-full">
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

  const nextMod = GT_MODULES.find((m) => !done.has(m.id)) ?? GT_MODULES[0];
  const totalMin = GT_MODULES.reduce((s, m) => s + m.minutes, 0);
  const all = done.size >= GT_MODULES.length;
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <section className={`${HERO} p-5 sm:p-7 space-y-4`}>
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/learn-and-earn/" className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[11px] font-bold">
            <ArrowLeft className="w-3.5 h-3.5" /> {tx({ vi: 'Trung tâm Mô phỏng', en: 'Sim Hub', zh: '模拟中心' })}
          </Link>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-400/20 border border-emerald-200/30 text-[10px] font-bold text-emerald-100">
            <ShieldCheck className="w-3 h-3" /> {tx({ vi: 'Chơi một mình, theo cặp hoặc cả lớp · không cần tài khoản', en: 'Solo, in pairs or as a class · no account needed', zh: '单人、双人或全班 · 无需账号' })}
          </span>
          <span className="ml-auto inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 text-[11px] font-bold text-amber-300 tabular-nums">
            <Coins className="w-3.5 h-3.5" /> {points} VNE
          </span>
        </div>
        <h1 className="font-serif text-2xl sm:text-4xl font-bold leading-tight">
          {tx({ vi: 'Nước đi hay nhất của bạn còn tùy người khác nghĩ gì', en: 'Your best move depends on what others are thinking', zh: '你的最佳一步，取决于别人怎么想' })}
        </h1>
        <p className="text-sm sm:text-base text-rose-50/90 max-w-3xl">
          {tx({
            vi: `Giảm giá trước hay chờ đối thủ? Hợp tác hay phản bội? Ghi phiếu đấu giá bao nhiêu? 8 bài ngắn để chơi trước rồi mới học công thức, khoảng ${totalMin} phút. Rủ bạn cùng bàn chơi chung một máy, hoặc tổ chức cho cả lớp bằng một mã.`,
            en: `Cut prices first or wait? Cooperate or betray? How much to bid? Eight short lessons where you play first and meet the formula later, about ${totalMin} minutes in all. Share one device with a classmate, or run it for the whole class with a code.`,
            zh: `先降价还是等对手？合作还是背叛？拍卖该出多少？8 节短课，先玩后学公式，总计约 ${totalMin} 分钟。可与同桌共用一台设备，也可用一个代码组织全班参与。`,
          })}
        </p>
        <div className="grid sm:grid-cols-[1fr_auto] gap-4 items-end max-w-3xl">
          <ProgressBar done={done.size} total={GT_MODULES.length} />
          <Link to={`${BASE}${nextMod.slug}/`} className="inline-flex items-center justify-center gap-2 rounded-xl bg-white text-[#881337] hover:bg-rose-50 font-bold text-sm px-5 py-2.5">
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
            <p className="font-bold">{tx({ vi: 'Chúc mừng! Bạn đã hoàn thành cả 8 bài.', en: 'Congratulations! You have finished all 8 lessons.', zh: '恭喜！你已完成全部 8 课。' })}</p>
            <p className="text-xs text-ink-600 dark:text-ink-400">{tx({ vi: 'Xem đấu giá nhiều vị trí của Google và Facebook ở Phòng Marketing, hoặc điều hành cả một sàn ở Phòng Kinh tế nền tảng.', en: 'See how Google and Facebook auction many slots in the Marketing Lab, or run a whole marketplace in the Platform Economics Lab.', zh: '前往营销实验室了解 Google 与 Facebook 的多广告位拍卖，或在平台经济实验室经营整个平台。' })}</p>
          </div>
          <Link to="/mo-phong/marketing-sim/" className="text-xs font-bold text-[#BE123C]">
            {tx({ vi: 'Phòng Marketing', en: 'Marketing Lab', zh: '营销实验室' })} →
          </Link>
          <Link to="/mo-phong/kinh-te-nen-tang/" className="text-xs font-bold text-[#BE123C]">
            {tx({ vi: 'Kinh tế nền tảng', en: 'Platform Economics', zh: '平台经济' })} →
          </Link>
        </div>
      )}

      <section className="space-y-3" aria-labelledby="gt-path">
        <div className="flex flex-wrap items-center gap-2">
          <h2 id="gt-path" className="font-bold text-lg inline-flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#BE123C]" /> {tx({ vi: 'Lộ trình 8 bài', en: 'The 8-lesson path', zh: '8 课学习路线' })}
          </h2>
          {done.size > 0 && (
            <button type="button" onClick={reset} className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold text-ink-500 hover:text-red-600">
              <RotateCcw className="w-3.5 h-3.5" /> {tx({ vi: 'Xóa tiến độ', en: 'Clear progress', zh: '清除进度' })}
            </button>
          )}
        </div>
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-2.5">
          {GT_MODULES.map((m, i) => (
            <ModuleCard key={m.id} m={m} index={i} done={done.has(m.id)} />
          ))}
        </div>
      </section>

      <ClassPlan />
      <RelatedPages />

      <Faq />
      <Sources />
    </div>
  );
};

export default GameTheoryPage;
