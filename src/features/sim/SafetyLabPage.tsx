/**
 * Phòng An toàn số & Chống lừa đảo (/mo-phong/an-toan-so/).
 * - /mo-phong/an-toan-so/            : tổng quan, số liệu, lộ trình 8 bài, FAQ
 * - /mo-phong/an-toan-so/<slug-bài>/ : từng bài
 * Toán ở safety/saModels.ts; số công bố và tình huống viết tay ở safety/saData.ts (SA_UPDATED); chữ dùng chung với bản
 * cho bot ở safety/saContent.ts. Không có ô nào hỏi mật khẩu, OTP hay thông tin cá nhân. Tiến độ lưu trên trình duyệt.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Award, BookOpen, Bot, CheckCircle2, ChevronDown, Coins, ExternalLink, Home, Inbox, KeyRound, Landmark, Link2, Loader2, PhoneCall, RotateCcw, ShieldCheck, Sparkles, Timer, TrendingUp, TriangleAlert } from 'lucide-react';
import { useTranslation } from '../../core/i18n/index.ts';
import { tx } from '../../core/i18n/i18nService.ts';
import { useSEO } from '../../core/seo/useSEO.ts';
import { callUserAI } from '../ai/userAIService.ts';
import { LabReport, type LabAdvice } from './report/LabReport.tsx';
import { getPointsState, POINTS_UPDATED_EVENT, recordLearningActivity } from '../game/vneGameService.ts';
import { moduleBySlug, moduleIndex, SA_BASE as BASE, SA_DISCLAIMER, SA_FAQ, SA_MODULES, SA_NAME, SA_SEO_DESC, SA_SEO_TITLE, type SaModuleId, type SaModuleMeta } from './safety/saContent.ts';
import { CASES_2026, LOSS_2025, NCA, SA_SOURCES, SA_UPDATED, SIMO_H1 } from './safety/saData.ts';
import { FamilyLesson } from './safety/lessonFamily.tsx';
import { AccountLesson, HourLesson, TalkLesson } from './safety/lessonsDefend.tsx';
import { BrokerLesson, PonziLesson } from './safety/lessonsMoney.tsx';
import { InboxLesson, LinkLesson } from './safety/lessonsSpot.tsx';
import { fmtNum, type LessonProps, p100 } from './safety/saUi.tsx';

const PROGRESS_KEY = 'vne_safety_lab_progress_v1';

const MODULE_ICONS: Record<SaModuleId, React.ComponentType<{ className?: string }>> = { link: Link2, inbox: Inbox, ponzi: TrendingUp, broker: Landmark, talk: PhoneCall, account: KeyRound, hour: Timer, family: Home };
const MODULE_COMPONENTS: Record<SaModuleId, React.FC<LessonProps>> = { link: LinkLesson, inbox: InboxLesson, ponzi: PonziLesson, broker: BrokerLesson, talk: TalkLesson, account: AccountLesson, hour: HourLesson, family: FamilyLesson };

function useProgress() {
  const [done, setDone] = useState<Set<SaModuleId>>(() => {
    try {
      const arr = JSON.parse(localStorage.getItem(PROGRESS_KEY) || '[]') as string[];
      return new Set(arr.filter((id): id is SaModuleId => SA_MODULES.some((m) => m.id === id)));
    } catch {
      return new Set();
    }
  });
  const save = (next: Set<SaModuleId>) => {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify([...next]));
    } catch {
      // bỏ qua lỗi bộ nhớ
    }
  };
  const mark = useCallback((id: SaModuleId) => {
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

const HERO = 'rounded-2xl bg-gradient-to-r from-[#1c1917] via-[#701a35] to-[#9F1239] text-white';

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
      const prompt = `You are a calm fraud-prevention educator coaching Vietnamese university students and families in a scam-awareness lab. All brands and cases are fictional. Reply in ${lang}, under 220 words, plain text with short numbered points.
Lesson: ${moduleTitle}.
The student's current results (computed live by the VNEconomics Digital Safety Lab):
${summary || '(no data yet)'}
1) Interpret these results in one or two sentences, without blaming the student.
2) Name the single habit that would protect this student most.
3) Suggest 3 concrete things to do this week for themselves or an older relative.
Do not invent statistics, phone numbers or laws, do not explain how to run a scam, and never ask for personal data.`;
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
    <section className="space-y-2" aria-labelledby="sa-faq">
      <h2 id="sa-faq" className="font-bold text-lg">
        {tx({ vi: 'Câu hỏi thường gặp', en: 'Frequently asked questions', zh: '常见问题' })}
      </h2>
      {SA_FAQ.map((f, i) => (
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
      {tx(SA_DISCLAIMER)} {tx({ vi: 'Số liệu rà soát', en: 'Figures reviewed', zh: '数据核对于' })} {SA_UPDATED}.
    </p>
    <p className="flex flex-wrap gap-x-3 gap-y-1">
      <span className="font-semibold">{tx({ vi: 'Nguồn:', en: 'Sources:', zh: '来源：' })}</span>
      {SA_SOURCES.map((s) => (
        <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline text-[#146EBE] dark:text-sky-300">
          {s.name} <ExternalLink className="w-3 h-3" />
        </a>
      ))}
    </p>
  </div>
);

const ModuleCard: React.FC<{ m: SaModuleMeta; index: number; done: boolean }> = ({ m, index, done }) => {
  const Icon = MODULE_ICONS[m.id];
  return (
    <Link
      to={`${BASE}${m.slug}/`}
      className={`group rounded-xl border p-3.5 flex gap-3 items-start transition-colors hover:border-[#9F1239] ${done ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/20' : 'border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950'}`}
    >
      <span className={`shrink-0 w-10 h-10 rounded-lg flex items-center justify-center ${done ? 'bg-emerald-500 text-white' : 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300'}`}>
        {done ? <CheckCircle2 className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
      </span>
      <span className="min-w-0 space-y-0.5">
        <span className="block text-[10px] font-semibold text-ink-500">
          {tx({ vi: 'Bài', en: 'Lesson', zh: '第' })} {index + 1}
          {tx({ vi: '', en: '', zh: ' 课' })} · {m.minutes} {tx({ vi: 'phút', en: 'min', zh: '分钟' })}
        </span>
        <span className="block text-sm font-bold group-hover:text-[#9F1239]">{tx(m.title)}</span>
        <span className="block text-xs text-ink-600 dark:text-ink-400">{tx(m.summary)}</span>
      </span>
    </Link>
  );
};

/** Số công bố về lừa đảo trực tuyến, kèm nguồn. */
const Snapshot: React.FC = () => {
  const cards = [
    { v: `1/${NCA.oneIn}`, t: tx({ vi: `Người được khảo sát là nạn nhân trong năm 2025 (năm 2024: 1/${NCA.oneInBefore})`, en: `Survey respondents scammed in 2025 (2024: 1 in ${NCA.oneInBefore})`, zh: `受访者中 2025 年的受害比例（2024 年为 1/${NCA.oneInBefore}）` }), s: tx({ vi: 'NCA, 60.300 người dùng', en: 'NCA, 60,300 users', zh: 'NCA，60,300 名用户' }) },
    { v: tx({ vi: `${fmtNum(LOSS_2025 / 1e9, 0)} tỷ ₫`, en: `${fmtNum(LOSS_2025 / 1e12, 0)}T VND`, zh: `${fmtNum(LOSS_2025 / 1e12, 0)} 万亿盾` }), t: tx({ vi: 'Thiệt hại vượt mức này trong 11 tháng đầu 2025', en: 'Losses exceeded this in the first 11 months of 2025', zh: '2025 年前 11 个月损失超过此数' }), s: tx({ vi: 'Bộ Công an', en: 'Ministry of Public Security', zh: '越南公安部' }) },
    { v: `−${p100(-CASES_2026.change)}`, t: tx({ vi: `Số vụ 9 tháng 2026 so với cùng kỳ, còn hơn ${fmtNum(CASES_2026.cases, 0)} vụ`, en: `Cases in 9 months of 2026 against a year earlier, still over ${fmtNum(CASES_2026.cases, 0)}`, zh: `2026 年前 9 个月案件同比，仍超过 ${fmtNum(CASES_2026.cases, 0)} 起` }), s: tx({ vi: 'Cục An ninh mạng, 11/2026', en: 'Cybersecurity Department, 11/2026', zh: '网络安全局，2026 年 11 月' }) },
    { v: p100(NCA.reported), t: tx({ vi: 'Nạn nhân có trình báo cơ quan chức năng', en: 'Victims who reported to the authorities', zh: '向主管部门报案的受害者' }), s: 'NCA, 12/2025' },
  ];
  return (
    <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950 p-4 sm:p-5 space-y-3" aria-labelledby="sa-snap">
      <h2 id="sa-snap" className="font-bold text-lg inline-flex items-center gap-2">
        <TriangleAlert className="w-5 h-5 text-[#9F1239]" /> {tx({ vi: 'Lừa đảo trực tuyến ở Việt Nam', en: 'Online scams in Vietnam', zh: '越南的网络诈骗' })}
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
        {tx({ vi: `Cảnh báo đúng lúc có tác dụng: nửa đầu 2026, khách hàng tự dừng hoặc hủy hơn ${fmtNum(SIMO_H1.stopped / 1e9, 0)} tỷ đồng chuyển khoản sau khi ngân hàng cảnh báo.`, en: `Timely warnings work: in the first half of 2026 customers stopped or cancelled over ${fmtNum(SIMO_H1.stopped / 1e12, 1)} trillion VND in transfers after a bank alert.`, zh: `及时预警有效：2026 年上半年，客户在银行预警后自行暂停或取消了超过 ${fmtNum(SIMO_H1.stopped / 1e12, 1)} 万亿盾的转账。` })}{' '}
        <Link to={`${BASE}${SA_MODULES[6].slug}/`} className="font-bold text-[#9F1239] dark:text-rosa-300 underline">
          {tx({ vi: 'Lỡ chuyển tiền rồi thì làm gì?', en: 'Already sent money? What to do', zh: '钱已转出？该怎么办' })}
        </Link>
      </p>
    </section>
  );
};

export const SafetyLabPage: React.FC = () => {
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

  const labName = tx(SA_NAME);
  const seoTitle = mod
    ? `${tx(mod.title)}: ${tx({ vi: 'bài', en: 'lesson', zh: '第' })} ${moduleIndex(mod.id) + 1}${tx({ vi: '', en: '', zh: ' 课' })} ${labName} | VNEconomics`
    : tx(SA_SEO_TITLE);
  const seoDesc = mod
    ? `${tx(mod.summary)} ${tx({ vi: 'Thực hành ngay trên trình duyệt, miễn phí.', en: 'Practise in your browser, free.', zh: '在浏览器中练习，免费。' })}`
    : tx(SA_SEO_DESC);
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
          educationalLevel: 'Beginner',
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
        hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'online', courseWorkload: `PT${SA_MODULES.reduce((s, m) => s + m.minutes, 0)}M` },
        syllabusSections: SA_MODULES.map((m) => ({ '@type': 'Syllabus', name: tx(m.title), description: tx(m.summary), url: `${url}${m.slug}/` })),
      },
      { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: SA_FAQ.map((f) => ({ '@type': 'Question', name: tx(f.q), acceptedAnswer: { '@type': 'Answer', text: tx(f.a) } })) },
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mod?.id, seoDesc]);
  useSEO({ title: seoTitle, description: seoDesc, canonicalPath: canonical, jsonLd });

  // Trên điện thoại, kéo thanh bài để bài đang học luôn nằm trong khung.
  const stepsRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const nav = stepsRef.current;
    const active = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (nav && active) nav.scrollLeft = active.offsetLeft - 8;
  }, [mod?.id]);

  if (slug && !mod) return <Navigate to={BASE} replace />;

  if (mod) {
    const idx = moduleIndex(mod.id);
    const prev = SA_MODULES[idx - 1];
    const next = SA_MODULES[idx + 1];
    const Body = MODULE_COMPONENTS[mod.id];
    return (
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-4">
        <div className={`${HERO} p-4 sm:p-5 space-y-3`}>
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <Link to={BASE} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 font-bold">
              <ArrowLeft className="w-3.5 h-3.5" /> {labName}
            </Link>
            <span className="text-rose-50/80">
              {tx({ vi: 'Bài', en: 'Lesson', zh: '第' })} {idx + 1}/{SA_MODULES.length}
              {tx({ vi: '', en: '', zh: ' 课' })} · {mod.minutes} {tx({ vi: 'phút', en: 'min', zh: '分钟' })}
            </span>
            <span className="ml-auto inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/10 font-bold text-amber-300 tabular-nums">
              <Coins className="w-3.5 h-3.5" /> {points} VNE
            </span>
          </div>
          <h1 className="font-serif text-xl sm:text-3xl font-bold leading-tight">{tx(mod.title)}</h1>
          <p className="text-sm text-rose-50/90 max-w-3xl">{tx(mod.summary)}</p>
          <ProgressBar done={done.size} total={SA_MODULES.length} />
          <nav aria-label={tx({ vi: 'Danh sách bài', en: 'Lesson list', zh: '课程列表' })} ref={stepsRef} className="relative flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
            {SA_MODULES.map((x, i) => {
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
            <button type="button" onClick={() => navigate(`${BASE}${prev.slug}/`)} className="inline-flex items-center gap-1.5 rounded-xl border border-paper-300 dark:border-ink-700 hover:border-[#9F1239] px-4 py-2.5 text-sm font-semibold max-w-full">
              <ArrowLeft className="w-4 h-4 shrink-0" /> <span className="hidden sm:inline">{tx({ vi: 'Bài trước:', en: 'Previous:', zh: '上一课：' })}</span> <span className="truncate">{tx(prev.title)}</span>
            </button>
          ) : (
            <span />
          )}
          {next ? (
            <button type="button" onClick={() => navigate(`${BASE}${next.slug}/`)} className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-[#9F1239] hover:bg-[#881337] text-white px-4 py-2.5 text-sm font-bold max-w-full">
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

  const nextMod = SA_MODULES.find((m) => !done.has(m.id)) ?? SA_MODULES[0];
  const totalMin = SA_MODULES.reduce((s, m) => s + m.minutes, 0);
  const all = done.size >= SA_MODULES.length;
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <section className={`${HERO} p-5 sm:p-7 space-y-4`}>
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/learn-and-earn/" className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[11px] font-bold">
            <ArrowLeft className="w-3.5 h-3.5" /> {tx({ vi: 'Trung tâm Mô phỏng', en: 'Sim Hub', zh: '模拟中心' })}
          </Link>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-400/20 border border-emerald-200/30 text-[10px] font-bold text-emerald-100">
            <ShieldCheck className="w-3 h-3" /> {tx({ vi: 'Miễn phí · không hỏi thông tin cá nhân', en: 'Free · never asks for personal data', zh: '免费 · 绝不索取个人信息' })}
          </span>
          <span className="ml-auto inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 text-[11px] font-bold text-amber-300 tabular-nums">
            <Coins className="w-3.5 h-3.5" /> {points} VNE
          </span>
        </div>
        <h1 className="font-serif text-2xl sm:text-4xl font-bold leading-tight">
          {tx({ vi: 'An toàn số: tập nhận ra lừa đảo trước khi mất tiền', en: 'Digital safety: learn to spot a scam before it costs you', zh: '数字安全：在损失之前学会识破骗局' })}
        </h1>
        <p className="text-sm sm:text-base text-rose-50/90 max-w-3xl">
          {tx({
            vi: `8 bài, khoảng ${totalMin} phút. Đọc đường link, lọc hộp thư giả, xem quỹ Ponzi sụp đổ, nhìn hậu trường một sàn đầu tư giả, tập cúp máy đúng lúc và biết làm gì trong giờ đầu nếu lỡ chuyển tiền. Bài cuối giao cho bạn 4 tuần bảo vệ cả nhà.`,
            en: `8 lessons, about ${totalMin} minutes. Read links, sort a phishing inbox, watch a Ponzi fund collapse, go backstage at a fake investment platform, practise hanging up in time and learn what to do in the first hour after a bad transfer. The last lesson gives you 4 weeks to protect a family.`,
            zh: `8 课，约 ${totalMin} 分钟。读懂链接、筛查钓鱼信息、观看庞氏基金崩盘、走进假投资平台的幕后、练习及时挂断，并学会误转账后第一小时该做什么。最后一课给你四周时间守护一家人。`,
          })}
        </p>
        <div className="grid sm:grid-cols-[1fr_auto] gap-4 items-end max-w-3xl">
          <ProgressBar done={done.size} total={SA_MODULES.length} />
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
            <p className="font-bold">{tx({ vi: 'Chúc mừng! Bạn đã hoàn thành cả 8 bài An toàn số.', en: 'Congratulations! You have finished all 8 digital safety lessons.', zh: '恭喜！你已完成全部 8 节数字安全课程。' })}</p>
            <p className="text-xs text-ink-600 dark:text-ink-400">{tx({ vi: 'Gửi bài 5 cho một người thân lớn tuổi, rồi học tiếp cách quản lý tiền và đo rủi ro đầu tư.', en: 'Share lesson 5 with an older relative, then learn to manage money and measure investment risk.', zh: '把第 5 课分享给年长的亲人，再学习理财与衡量投资风险。' })}</p>
          </div>
          <Link to="/mo-phong/tai-chinh-ca-nhan/" className="text-xs font-bold text-[#9F1239]">
            {tx({ vi: 'Tài chính cá nhân', en: 'Personal Finance Lab', zh: '个人理财实验室' })} →
          </Link>
          <Link to="/mo-phong/san-vi-mo/" className="text-xs font-bold text-[#9F1239]">
            {tx({ vi: 'Phòng Rủi ro danh mục', en: 'Portfolio Risk Lab', zh: '投资组合风险实验室' })} →
          </Link>
        </div>
      )}

      <Snapshot />

      <section className="space-y-3" aria-labelledby="sa-path">
        <div className="flex flex-wrap items-center gap-2">
          <h2 id="sa-path" className="font-bold text-lg inline-flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#9F1239]" /> {tx({ vi: 'Lộ trình 8 bài', en: 'The 8-lesson path', zh: '8 课学习路线' })}
          </h2>
          {done.size > 0 && (
            <button type="button" onClick={reset} className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold text-ink-500 hover:text-red-600">
              <RotateCcw className="w-3.5 h-3.5" /> {tx({ vi: 'Xóa tiến độ', en: 'Clear progress', zh: '清除进度' })}
            </button>
          )}
        </div>
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-2.5">
          {SA_MODULES.map((m, i) => (
            <ModuleCard key={m.id} m={m} index={i} done={done.has(m.id)} />
          ))}
        </div>
      </section>

      <Faq />
      <Sources />
    </div>
  );
};

export default SafetyLabPage;
