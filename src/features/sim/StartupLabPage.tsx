/**
 * Phòng Thí nghiệm Khởi nghiệp & Gọi vốn (/mo-phong/khoi-nghiep-goi-von/).
 * - /mo-phong/khoi-nghiep-goi-von/            : tổng quan, khám nhanh dự án, lộ trình 8 bài, FAQ
 * - /mo-phong/khoi-nghiep-goi-von/<slug-bài>/ : từng bài
 * Toán ở src/features/sim/startup/suModels.ts; số liệu viết tay ở suData.ts (SU_UPDATED).
 * Số liệu dự án và tiến độ chỉ lưu trên trình duyệt.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, Award, BookOpen, Bot, CheckCircle2, ChevronDown, Coins, Dices, ExternalLink, FileSignature, HandCoins, Hourglass, Layers, Loader2, Rocket, RotateCcw, Scale, ShieldCheck, Sparkles, Users, Wallet,
} from 'lucide-react';
import { useTranslation } from '../../core/i18n/index.ts';
import { tx } from '../../core/i18n/i18nService.ts';
import { useSEO } from '../../core/seo/useSEO.ts';
import { callUserAI } from '../ai/userAIService.ts';
import { LabReport, type LabAdvice } from './report/LabReport.tsx';
import { getPointsState, POINTS_UPDATED_EVENT, recordLearningActivity } from '../game/vneGameService.ts';
import { moduleBySlug, moduleIndex, SU_BASE, SU_DISCLAIMER, SU_FAQ, SU_MODULES, SU_NAME, SU_SEO_DESC, SU_SEO_TITLE, type SuModuleId, type SuModuleMeta } from './startup/suContent.ts';
import { SU_SOURCES, SU_UPDATED, VN_VC } from './startup/suData.ts';
import { cashflow } from './startup/suModels.ts';
import { AmountInput, bn, fmtNum, type LessonProps, money, Stat, t3, useProject } from './startup/suUi.tsx';
import { RunwayLesson, SplitLesson, ValuationLesson } from './startup/lessonsStart.tsx';
import { DilutionLesson, ExitLesson, SafeLesson } from './startup/lessonsDeal.tsx';
import { CeoLesson, FundLesson } from './startup/lessonsPlay.tsx';

const BASE = SU_BASE;
const PROGRESS_KEY = 'vne_startup_lab_progress_v1';

const MODULE_ICONS: Record<SuModuleId, React.ComponentType<{ className?: string }>> = {
  runway: Hourglass,
  split: Users,
  valuation: Scale,
  safe: FileSignature,
  dilution: Layers,
  exit: HandCoins,
  fund: Dices,
  ceo: Rocket,
};

const MODULE_COMPONENTS: Record<SuModuleId, React.FC<LessonProps>> = {
  runway: RunwayLesson,
  split: SplitLesson,
  valuation: ValuationLesson,
  safe: SafeLesson,
  dilution: DilutionLesson,
  exit: ExitLesson,
  fund: FundLesson,
  ceo: CeoLesson,
};

function useProgress() {
  const [done, setDone] = useState<Set<SuModuleId>>(() => {
    try {
      const arr = JSON.parse(localStorage.getItem(PROGRESS_KEY) || '[]') as string[];
      return new Set(arr.filter((id): id is SuModuleId => SU_MODULES.some((m) => m.id === id)));
    } catch {
      return new Set();
    }
  });
  const save = (next: Set<SuModuleId>) => {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify([...next]));
    } catch {
      // bỏ qua lỗi bộ nhớ
    }
  };
  const mark = useCallback((id: SuModuleId) => {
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
    <div className="flex justify-between text-[11px] font-semibold text-sky-50">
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

const DataStrip: React.FC = () => (
  <div className="rounded-xl bg-ink-950 text-paper-50 px-4 py-2.5 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs tabular-nums">
    <span className="font-bold">{t3(`VỐN MẠO HIỂM VIỆT NAM ${VN_VC.year}`, `VIETNAM VENTURE CAPITAL ${VN_VC.year}`, `越南风险投资 ${VN_VC.year}`)}</span>
    <span>
      <strong>{t3(`${VN_VC.totalUsdM} triệu USD`, `$${VN_VC.totalUsdM}M`, `${fmtNum(VN_VC.totalUsdM / 100)} 亿美元`)}</strong> <span className="text-emerald-300">+{VN_VC.growthPct}%</span>
    </span>
    <span>
      <strong>{VN_VC.deals}</strong> {t3(`thương vụ (năm trước ${VN_VC.dealsPrev})`, `deals (${VN_VC.dealsPrev} the year before)`, `笔交易（上年 ${VN_VC.dealsPrev}）`)}
    </span>
    <span>
      {t3('Vòng Series A:', 'Series A rounds:', 'A 轮：')} <strong>{VN_VC.seriesA}</strong>
    </span>
    <span className="text-amber-300">{t3('Theo NIC, VPCA, BCG. Cập nhật', 'Source: NIC, VPCA, BCG. Updated', '来源：NIC、VPCA、BCG。更新于')} {SU_UPDATED}</span>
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
      const prompt = `You are a careful entrepreneurship lecturer coaching students and first-time founders in Vietnam in a hands-on simulation. Reply in ${lang}, under 220 words, plain text with short numbered points.
Lesson: ${moduleTitle}.
The student's current experiment (numbers computed live by the VNEconomics Startup & Fundraising Lab; amounts in VND unless stated):
${summary || '(no data yet)'}
1) Explain what these numbers mean for this founder in one or two plain sentences.
2) Name the assumption or risk that matters most here.
3) Suggest 3 concrete next steps or settings to try, with reasons.
Do not recommend specific investors or products, and do not invent numbers that are not given.`;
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
            <Bot className="w-5 h-5 text-violet-600" /> {tx({ vi: 'Hỏi AI về kết quả của bạn', en: 'Ask AI about your result', zh: '向 AI 询问你的结果' })}
          </h2>
          <p className="text-xs text-ink-600 dark:text-ink-400">
            {tx({ vi: 'Khi bạn bấm, các con số trên màn hình được gửi tới AI bằng khóa cá nhân của bạn. Không bấm thì không có gì rời khỏi máy.', en: 'When you press the button, the numbers on screen go to an AI with your own key. Otherwise nothing leaves your device.', zh: '点击后，屏幕上的数字会用你自己的密钥发送给 AI；不点击则不会离开你的设备。' })}
          </p>
        </div>
        <button type="button" onClick={ask} disabled={busy} className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 hover:bg-violet-700 disabled:opacity-60 text-white text-xs font-bold px-4 py-2.5">
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          {tx({ vi: 'Nhận xét kết quả của tôi', en: 'Review my result', zh: '点评我的结果' })}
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
    <section className="space-y-2" aria-labelledby="su-faq">
      <h2 id="su-faq" className="font-bold text-lg">
        {tx({ vi: 'Câu hỏi thường gặp', en: 'Frequently asked questions', zh: '常见问题' })}
      </h2>
      {SU_FAQ.map((f, i) => (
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
    <p>{tx(SU_DISCLAIMER)}</p>
    <p className="flex flex-wrap gap-x-3 gap-y-1">
      <span className="font-semibold">{tx({ vi: 'Nguồn:', en: 'Sources:', zh: '来源：' })}</span>
      {SU_SOURCES.map((s) => (
        <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline text-[#146EBE] dark:text-sky-300">
          {s.name} <ExternalLink className="w-3 h-3" />
        </a>
      ))}
    </p>
  </div>
);

const ModuleCard: React.FC<{ m: SuModuleMeta; index: number; done: boolean }> = ({ m, index, done }) => {
  const Icon = MODULE_ICONS[m.id];
  return (
    <Link
      to={`${BASE}${m.slug}/`}
      className={`group rounded-xl border p-3.5 flex gap-3 items-start transition-colors hover:border-[#0f766e] ${done ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/20' : 'border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950'}`}
    >
      <span className={`shrink-0 w-10 h-10 rounded-lg flex items-center justify-center ${done ? 'bg-emerald-500 text-white' : 'bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300'}`}>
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

/** Bốn con số của dự án, nhập một lần dùng cho nhiều bài. */
const Snapshot: React.FC<Pick<LessonProps, 'project' | 'patch'>> = ({ project, patch }) => {
  const r = cashflow(project);
  const annual = project.revenue * 12;
  const be = project.fixed / (project.margin / 100);
  const go = (id: SuModuleId) => (
    <Link to={`${BASE}${SU_MODULES[moduleIndex(id)].slug}/`} className="font-semibold text-[#146EBE] dark:text-sky-300 hover:underline">
      {t3(`Xem bài ${moduleIndex(id) + 1}`, `Open lesson ${moduleIndex(id) + 1}`, `打开第 ${moduleIndex(id) + 1} 课`)} →
    </Link>
  );
  return (
    <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950 p-4 sm:p-5 space-y-3" aria-labelledby="su-snap">
      <h2 id="su-snap" className="font-bold text-lg inline-flex items-center gap-2">
        <Wallet className="w-5 h-5 text-[#0f766e]" /> {t3('Khám nhanh dự án của bạn', 'A quick check of your project', '快速体检你的项目')}
      </h2>
      <div className="grid sm:grid-cols-3 gap-2">
        <AmountInput label={t3('Tiền mặt hiện có', 'Cash on hand', '现有现金')} value={project.cash} max={20e9} step={1e8} onChange={(v) => patch({ cash: v })} />
        <AmountInput unit="M" label={t3('Doanh thu mỗi tháng', 'Monthly revenue', '每月收入')} value={project.revenue} max={2e9} step={1e7} onChange={(v) => patch({ revenue: v })} />
        <AmountInput unit="M" label={t3('Chi phí cố định mỗi tháng', 'Fixed costs per month', '每月固定成本')} value={project.fixed} max={2e9} step={1e7} onChange={(v) => patch({ fixed: Math.max(1e6, v) })} />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        <Stat label={t3('Tiền cạn vào', 'Cash runs out in', '资金耗尽于')} value={r.outMonth ? t3(`tháng ${r.outMonth}`, `month ${r.outMonth}`, `第 ${r.outMonth} 个月`) : t3('không cạn trong 3 năm', 'not within 3 years', '3 年内不会')} tone={r.outMonth ? 'bad' : 'good'} hint={go('runway')} />
        <Stat label={t3('Cần gọi thêm ít nhất', 'Minimum to raise', '至少需融资')} value={money(r.gap)} hint={go('safe')} />
        <Stat label={t3('Doanh thu tháng để hòa vốn', 'Monthly revenue to break even', '盈亏平衡月收入')} value={money(be)} hint={t3(`gấp ${fmtNum(project.revenue > 0 ? be / project.revenue : Infinity, 1)} lần hiện nay`, `${fmtNum(project.revenue > 0 ? be / project.revenue : Infinity, 1)} times today`, `为目前的 ${fmtNum(project.revenue > 0 ? be / project.revenue : Infinity, 1)} 倍`)} />
        <Stat label={t3('Giá trị nếu bán 3–8 lần doanh thu năm', 'Value at 3–8 times annual revenue', '按年收入 3–8 倍估值')} value={`${bn(annual * 3)}–${bn(annual * 8)} ${t3('tỷ', 'B VND', '十亿越南盾')}`} hint={go('valuation')} />
      </div>
      <p className="text-[11px] text-ink-500">
        {t3(`Tính với tăng trưởng ${fmtNum(project.growth)}% mỗi tháng và biên lãi gộp ${fmtNum(project.margin)}%, sửa được ở bài 1. Số bạn nhập chỉ lưu trên trình duyệt này.`, `Assumes ${fmtNum(project.growth)}% monthly growth and a ${fmtNum(project.margin)}% gross margin, both editable in lesson 1. Your numbers stay in this browser.`, `按每月增长 ${fmtNum(project.growth)}%、毛利率 ${fmtNum(project.margin)}% 计算，可在第 1 课修改。你输入的数字仅保存在此浏览器中。`)}
      </p>
    </section>
  );
};

/* ─────────────── Trang chính ─────────────── */

export const StartupLabPage: React.FC = () => {
  useTranslation();
  const params = useParams();
  const navigate = useNavigate();
  const slug = (params['*'] || '').split('/').filter(Boolean)[0];
  const mod = moduleBySlug(slug);
  const { done, mark, reset } = useProgress();
  const points = useVnePoints();
  const { project, patch } = useProject();
  const [summary, setSummary] = useState('');
  const [advice, setAdvice] = useState<LabAdvice | null>(null);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    setSummary('');
    setAdvice(null);
    // Trên điện thoại thanh bài học cuộn ngang: đưa bài đang mở vào tầm nhìn
    const nav = navRef.current;
    const cur = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (nav && cur) nav.scrollLeft = cur.offsetLeft - nav.offsetLeft - 8;
  }, [mod?.id]);

  const labName = tx(SU_NAME);
  const seoTitle = mod
    ? `${tx(mod.title)} | ${tx({ vi: 'bài', en: 'lesson', zh: '第' })} ${moduleIndex(mod.id) + 1}${tx({ vi: '', en: '', zh: ' 课' })} ${labName} | VNEconomics`
    : tx(SU_SEO_TITLE);
  const seoDesc = mod ? tx(mod.summary) : tx(SU_SEO_DESC);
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
        hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'online', courseWorkload: `PT${SU_MODULES.reduce((s, m) => s + m.minutes, 0)}M` },
        syllabusSections: SU_MODULES.map((m) => ({ '@type': 'Syllabus', name: tx(m.title), description: tx(m.summary), url: `${url}${m.slug}/` })),
      },
      { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: SU_FAQ.map((f) => ({ '@type': 'Question', name: tx(f.q), acceptedAnswer: { '@type': 'Answer', text: tx(f.a) } })) },
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mod?.id, seoDesc]);
  useSEO({ title: seoTitle, description: seoDesc, canonicalPath: canonical, jsonLd });

  if (slug && !mod) return <Navigate to={BASE} replace />;

  if (mod) {
    const idx = moduleIndex(mod.id);
    const prev = SU_MODULES[idx - 1];
    const next = SU_MODULES[idx + 1];
    const Body = MODULE_COMPONENTS[mod.id];
    return (
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-4">
        <div className={`${HERO} p-4 sm:p-5 space-y-3`}>
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <Link to={BASE} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 font-bold">
              <ArrowLeft className="w-3.5 h-3.5" /> {labName}
            </Link>
            <span className="text-sky-50/80">
              {tx({ vi: 'Bài', en: 'Lesson', zh: '第' })} {idx + 1}/{SU_MODULES.length}
              {tx({ vi: '', en: '', zh: ' 课' })} · {mod.minutes} {tx({ vi: 'phút', en: 'min', zh: '分钟' })}
            </span>
            <span className="ml-auto inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/10 font-bold text-amber-300 tabular-nums">
              <Coins className="w-3.5 h-3.5" /> {points} VNE
            </span>
          </div>
          <h1 className="font-serif text-xl sm:text-3xl font-bold leading-tight">{tx(mod.title)}</h1>
          <p className="text-sm text-sky-50/90 max-w-3xl">{tx(mod.summary)}</p>
          <ProgressBar done={done.size} total={SU_MODULES.length} />
          <nav ref={navRef} aria-label={tx({ vi: 'Danh sách bài', en: 'Lesson list', zh: '课程列表' })} className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
            {SU_MODULES.map((x, i) => {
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
        <DataStrip />
        <LabReport path={`${BASE}${mod.slug}`.replace('/mo-phong/', '')} labName={labName} lessonTitle={tx(mod.title)} passed={done.has(mod.id)} summary={summary} advice={advice}>
          <Body project={project} patch={patch} done={done.has(mod.id)} onPass={() => mark(mod.id)} onSummary={setSummary} />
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

  const nextMod = SU_MODULES.find((m) => !done.has(m.id)) ?? SU_MODULES[0];
  const totalMin = SU_MODULES.reduce((s, m) => s + m.minutes, 0);
  const all = done.size >= SU_MODULES.length;
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <section className={`${HERO} p-5 sm:p-7 space-y-4`}>
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/learn-and-earn/" className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[11px] font-bold">
            <ArrowLeft className="w-3.5 h-3.5" /> {tx({ vi: 'Trung tâm Mô phỏng', en: 'Sim Hub', zh: '模拟中心' })}
          </Link>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-400/20 border border-emerald-200/30 text-[10px] font-bold text-emerald-100">
            <ShieldCheck className="w-3 h-3" /> {tx({ vi: 'Số liệu nhập vào không rời máy của bạn', en: 'What you type stays on your device', zh: '你输入的数字不会离开设备' })}
          </span>
          <span className="ml-auto inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 text-[11px] font-bold text-amber-300 tabular-nums">
            <Coins className="w-3.5 h-3.5" /> {points} VNE
          </span>
        </div>
        <h1 className="font-serif text-2xl sm:text-4xl font-bold leading-tight">
          {t3('Khởi nghiệp và gọi vốn: thử sai bằng tiền ảo trước', 'Startups and fundraising: fail with virtual money first', '创业与融资：先用虚拟资金试错')}
        </h1>
        <p className="text-sm sm:text-base text-sky-50/90 max-w-3xl">
          {t3(
            `8 bài mô phỏng, khoảng ${totalMin} phút, cho môn khởi nghiệp và đồ án. Nhập số của dự án rồi xem: tiền còn đủ mấy tháng, công ty đáng giá bao nhiêu, sau ba vòng gọi vốn bạn còn bao nhiêu phần trăm và bán công ty thì thật sự nhận được bao nhiêu.`,
            `8 simulations, about ${totalMin} minutes, for entrepreneurship courses and projects. Enter your project numbers and see how many months of cash remain, what the company is worth, how much you still own after three rounds and what you really receive when it is sold.`,
            `8 个模拟，约 ${totalMin} 分钟，适合创业课程与课题。输入项目数据，查看现金还能支撑几个月、公司价值多少、三轮融资后你还剩多少股份，以及出售时真正能拿到多少。`,
          )}
        </p>
        <div className="grid sm:grid-cols-[1fr_auto] gap-4 items-end max-w-3xl">
          <ProgressBar done={done.size} total={SU_MODULES.length} />
          <Link to={`${BASE}${nextMod.slug}/`} className="inline-flex items-center justify-center gap-2 rounded-xl bg-white text-[#134e4a] hover:bg-sky-50 font-bold text-sm px-5 py-2.5">
            {done.size === 0
              ? tx({ vi: 'Bắt đầu học', en: 'Start learning', zh: '开始学习' })
              : all
                ? tx({ vi: 'Ôn lại từ đầu', en: 'Review from the start', zh: '从头复习' })
                : tx({ vi: `Học tiếp bài ${moduleIndex(nextMod.id) + 1}`, en: `Continue with lesson ${moduleIndex(nextMod.id) + 1}`, zh: `继续第 ${moduleIndex(nextMod.id) + 1} 课` })}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <DataStrip />

      {all && (
        <div className="rounded-2xl border-2 border-amber-300 bg-amber-50 dark:bg-amber-950/30 p-4 flex flex-wrap items-center gap-3">
          <Award className="w-8 h-8 text-amber-500" />
          <div className="flex-1 min-w-[12rem]">
            <p className="font-bold">{t3('Bạn đã học xong cả 8 bài khởi nghiệp và gọi vốn.', 'You have finished all 8 startup and fundraising lessons.', '你已完成全部 8 节创业与融资课程。')}</p>
            <p className="text-xs text-ink-600 dark:text-ink-400">{t3('Bước tiếp theo: tính lãi lỗ trên từng khách hàng và cạnh tranh giữa các nền tảng.', 'Next: profit per customer and competition between platforms.', '下一步：单客盈亏与平台竞争。')}</p>
          </div>
          <Link to="/mo-phong/marketing-sim/" className="text-xs font-bold text-[#0f766e]">
            {t3('Phòng Thí nghiệm Marketing', 'Marketing Lab', '营销实验室')} →
          </Link>
          <Link to="/mo-phong/kinh-te-nen-tang/" className="text-xs font-bold text-[#0f766e]">
            {t3('Kinh tế nền tảng', 'Platform Economics Lab', '平台经济实验室')} →
          </Link>
        </div>
      )}

      <Snapshot project={project} patch={patch} />

      <section className="space-y-3" aria-labelledby="su-path">
        <div className="flex flex-wrap items-center gap-2">
          <h2 id="su-path" className="font-bold text-lg inline-flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#0f766e]" /> {tx({ vi: 'Lộ trình 8 bài', en: 'The 8-lesson path', zh: '8 课学习路线' })}
          </h2>
          {done.size > 0 && (
            <button type="button" onClick={reset} className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold text-ink-500 hover:text-red-600">
              <RotateCcw className="w-3.5 h-3.5" /> {tx({ vi: 'Xóa tiến độ', en: 'Clear progress', zh: '清除进度' })}
            </button>
          )}
        </div>
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-2.5">
          {SU_MODULES.map((m, i) => (
            <ModuleCard key={m.id} m={m} index={i} done={done.has(m.id)} />
          ))}
        </div>
      </section>

      <Faq />
      <Sources />
    </div>
  );
};

export default StartupLabPage;
