/**
 * Phòng Điều hành Chính sách Tiền tệ (/mo-phong/chinh-sach-tien-te/).
 * - /mo-phong/chinh-sach-tien-te/            : tổng quan, lộ trình 7 bài, FAQ
 * - /mo-phong/chinh-sach-tien-te/<slug-bài>/ : từng bài (truyền dẫn lãi suất, quy tắc Taylor, bộ ba bất khả thi,
 *                                              tạo tiền & tín dụng, cú sốc cung cầu, kỳ vọng, ghế Thống đốc)
 * Mô hình dự báo theo quý chạy trên trình duyệt (monetary/mpModels.ts). Khác Phòng Danh mục Vĩ mô (/mo-phong/san-vi-mo/)
 * vốn dành cho nhà đầu tư. Tiến độ và ván chơi lưu trên trình duyệt. Mỗi bài có Cố vấn AI dùng khóa cá nhân (BYOK).
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Banknote,
  BookOpen,
  Bot,
  CheckCircle2,
  ChevronDown,
  Coins,
  Landmark,
  Loader2,
  Megaphone,
  RotateCcw,
  Ruler,
  ShieldCheck,
  Sparkles,
  Triangle,
  Waypoints,
  Zap,
} from 'lucide-react';
import { useTranslation } from '../../core/i18n/index.ts';
import { tx } from '../../core/i18n/i18nService.ts';
import { useSEO } from '../../core/seo/useSEO.ts';
import { callUserAI } from '../ai/userAIService.ts';
import { LabReport, type LabAdvice } from './report/LabReport.tsx';
import { getPointsState, POINTS_UPDATED_EVENT, recordLearningActivity } from '../game/vneGameService.ts';
import { MP_DISCLAIMER, MP_FAQ, MP_MODULES, moduleBySlug, moduleIndex, type MpModuleId, type MpModuleMeta } from './monetary/mpContent.ts';
import { pc, vnd, type LessonProps } from './monetary/mpUi.tsx';
import { useMonetaryLive, type MonetaryLiveState } from './monetary/useMonetaryLive.ts';
import { TaylorLesson, TransmissionLesson } from './monetary/lessonsRates.tsx';
import { CreditLesson, TrilemmaLesson } from './monetary/lessonsMoney.tsx';
import { ExpectationsLesson, ShockLesson } from './monetary/lessonsShocks.tsx';
import { GovernorLesson } from './monetary/lessonGovernor.tsx';

const BASE = '/mo-phong/chinh-sach-tien-te/';
const PROGRESS_KEY = 'vne_monetary_lab_progress_v1';

const MODULE_ICONS: Record<MpModuleId, React.ComponentType<{ className?: string }>> = {
  transmission: Waypoints,
  taylor: Ruler,
  trilemma: Triangle,
  credit: Banknote,
  shocks: Zap,
  expectations: Megaphone,
  governor: Landmark,
};

const MODULE_COMPONENTS: Record<MpModuleId, React.FC<LessonProps>> = {
  transmission: TransmissionLesson,
  taylor: TaylorLesson,
  trilemma: TrilemmaLesson,
  credit: CreditLesson,
  shocks: ShockLesson,
  expectations: ExpectationsLesson,
  governor: GovernorLesson,
};

function useProgress() {
  const [done, setDone] = useState<Set<MpModuleId>>(() => {
    try {
      const arr = JSON.parse(localStorage.getItem(PROGRESS_KEY) || '[]') as string[];
      return new Set(arr.filter((id): id is MpModuleId => MP_MODULES.some((m) => m.id === id)));
    } catch {
      return new Set();
    }
  });
  const save = (next: Set<MpModuleId>) => {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify([...next]));
    } catch {
      // bỏ qua lỗi bộ nhớ
    }
  };
  const mark = useCallback((id: MpModuleId) => {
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

const HERO = 'rounded-2xl bg-gradient-to-r from-[#0b1b3f] via-[#1e3a8a] to-[#1D4ED8] text-white';

const ProgressBar: React.FC<{ done: number; total: number }> = ({ done, total }) => (
  <div className="space-y-1">
    <div className="flex justify-between text-[11px] font-semibold text-blue-50">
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

const MonetaryLiveStrip: React.FC<{ live: MonetaryLiveState }> = ({ live }) => (
  <div className="rounded-xl bg-ink-950 text-paper-50 px-4 py-2.5 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs tabular-nums">
    <span className="inline-flex items-center gap-1.5 font-bold">
      <span className={`w-2 h-2 rounded-full ${live.live ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
      {tx({ vi: 'THỊ TRƯỜNG TIỀN TỆ THẬT', en: 'LIVE MONEY MARKET', zh: '实时货币市场' })}
    </span>
    <span>
      {tx({ vi: 'Tái cấp vốn NHNN', en: 'SBV Refinancing', zh: '央行再融资' })} <strong className="text-sky-300">{pc(live.refinancingRate, 2)}</strong>
    </span>
    {live.interbankOn !== null && (
      <span>
        {tx({ vi: 'Liên ngân hàng qua đêm', en: 'Interbank O/N', zh: '同业隔夜' })} <strong className="text-emerald-300">{pc(live.interbankOn, 2)}</strong>
      </span>
    )}
    {live.interbankW1 !== null && (
      <span>
        {tx({ vi: 'Liên ngân hàng 1 tuần', en: 'Interbank 1W', zh: '同业1周' })} <strong className="text-amber-300">{pc(live.interbankW1, 2)}</strong>
      </span>
    )}
    <span>
      {tx({ vi: 'USD bán VCB', en: 'VCB USD Sell', zh: '外贸银行美元卖出' })} <strong>{vnd(live.usdVndSell)}</strong>
    </span>
    {live.deposit12mAvg !== null && (
      <span>
        {tx({ vi: 'Tiết kiệm 12T', en: '12M Deposit', zh: '12个月存款' })} <strong>{pc(live.deposit12mAvg, 2)}</strong>
      </span>
    )}
    {live.interbankDate && (
      <span className="text-ink-300">
        {tx({ vi: 'Kỳ công bố NHNN:', en: 'SBV session:', zh: '央行公布期：' })} {live.interbankDate}
      </span>
    )}
    <Link to="/lai-suat-ngan-hang/" className="ml-auto text-sky-300 hover:underline font-semibold">
      {tx({ vi: 'Bảng lãi suất & NHNN →', en: 'Bank & SBV rates →', zh: '银行与央行利率 →' })}
    </Link>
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
      const prompt = `You are a central-bank economist and macroeconomics professor coaching Vietnamese university students in a hands-on monetary policy lab. Reply in ${lang}, under 220 words, plain text with short numbered points.
Lesson: ${moduleTitle}.
The student's current experiment (numbers computed live by a simplified quarterly model; it is a teaching tool, not a forecast):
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
            <Bot className="w-5 h-5 text-violet-600" /> {tx({ vi: 'Cố vấn AI cho bài này', en: 'AI policy coach for this lesson', zh: '本课 AI 政策教练' })}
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
    <section className="space-y-2" aria-labelledby="mp-faq">
      <h2 id="mp-faq" className="font-bold text-lg">
        {tx({ vi: 'Câu hỏi thường gặp', en: 'Frequently asked questions', zh: '常见问题' })}
      </h2>
      {MP_FAQ.map((f, i) => (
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
    {tx(MP_DISCLAIMER)}{' '}
    {tx({ vi: 'Tài liệu:', en: 'References:', zh: '文献：' })} IMF WP/22/125 (2022), Taylor (1993), Mundell (1963), Fleming (1962), Clarida, Galí &amp; Gertler (1999), Blanchard &amp; Galí (2007), Ball (1994). {tx({ vi: 'Số liệu: Cục Thống kê, Ngân hàng Nhà nước, Thời báo Ngân hàng, MBS, TCBS Research.', en: 'Data: National Statistics Office, State Bank of Vietnam, Thoi bao Ngan hang, MBS, TCBS Research.', zh: '数据：越南统计局、越南国家银行、《银行时报》、MBS、TCBS Research。' })}
  </p>
);

const ModuleCard: React.FC<{ m: MpModuleMeta; index: number; done: boolean }> = ({ m, index, done }) => {
  const Icon = MODULE_ICONS[m.id];
  return (
    <Link
      to={`${BASE}${m.slug}/`}
      className={`group ${m.id === 'governor' ? 'sm:col-span-2 xl:col-span-3' : ''} rounded-xl border p-3.5 flex gap-3 items-start transition-colors hover:border-[#1D4ED8] ${done ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/20' : 'border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950'}`}
    >
      <span className={`shrink-0 w-10 h-10 rounded-lg flex items-center justify-center ${done ? 'bg-emerald-500 text-white' : 'bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300'}`}>
        {done ? <CheckCircle2 className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
      </span>
      <span className="min-w-0 space-y-0.5">
        <span className="block text-[10px] font-semibold text-ink-500">
          {tx({ vi: 'Bài', en: 'Lesson', zh: '第' })} {index + 1}
          {tx({ vi: '', en: '', zh: ' 课' })} · {m.minutes} {tx({ vi: 'phút', en: 'min', zh: '分钟' })}
        </span>
        <span className="block text-sm font-bold group-hover:text-[#1D4ED8]">{tx(m.title)}</span>
        <span className="block text-xs text-ink-600 dark:text-ink-400">{tx(m.summary)}</span>
      </span>
    </Link>
  );
};

const RELATED: { to: string; t: { vi: string; en: string; zh: string } }[] = [
  { to: '/lai-suat-ngan-hang/', t: { vi: 'Lãi suất ngân hàng thật', en: 'Actual bank rates', zh: '真实银行利率' } },
  { to: '/ty-gia-ngoai-te/', t: { vi: 'Tỷ giá hôm nay', en: 'Exchange rates today', zh: '今日汇率' } },
  { to: '/thi-truong/vi-mo-hang-hoa/', t: { vi: 'Số liệu vĩ mô Việt Nam', en: 'Vietnam macro data', zh: '越南宏观数据' } },
  { to: '/mo-phong/san-ngoai-hoi/', t: { vi: 'Sàn Ngoại hối mô phỏng', en: 'Paper forex exchange', zh: '模拟外汇交易所' } },
  { to: '/mo-phong/san-vi-mo/', t: { vi: 'Danh mục đầu tư khi lãi suất đổi', en: 'Portfolios when rates move', zh: '利率变化下的投资组合' } },
  { to: '/tu-dien/', t: { vi: 'Từ điển kinh tế', en: 'Economics glossary', zh: '经济词典' } },
];

/** Trang có số liệu thật để đối chiếu với mô hình. */
const RelatedPages: React.FC = () => (
  <section className="space-y-3" aria-labelledby="mp-related">
    <h2 id="mp-related" className="font-bold text-lg inline-flex items-center gap-2">
      <Landmark className="w-5 h-5 text-[#1D4ED8]" /> {tx({ vi: 'Đối chiếu với số liệu thật', en: 'Compare with real data', zh: '与真实数据对照' })}
    </h2>
    <div className="flex flex-wrap gap-2">
      {RELATED.map((r) => (
        <Link key={r.to} to={r.to} className="inline-flex items-center gap-1.5 rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 hover:border-[#1D4ED8] px-3 py-2 text-sm font-semibold">
          {tx(r.t)} <ArrowRight className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-sky-400" />
        </Link>
      ))}
    </div>
  </section>
);

/* ─────────────── Trang chính ─────────────── */

export const MonetaryPolicyPage: React.FC = () => {
  useTranslation();
  const params = useParams();
  const navigate = useNavigate();
  const slug = (params['*'] || '').split('/').filter(Boolean)[0];
  const mod = moduleBySlug(slug);
  const { done, mark, reset } = useProgress();
  const points = useVnePoints();
  const liveMarket = useMonetaryLive();
  const [summary, setSummary] = useState('');
  const [advice, setAdvice] = useState<LabAdvice | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    setSummary('');
    setAdvice(null);
  }, [mod?.id]);

  const labName = tx({ vi: 'Phòng Điều hành Chính sách Tiền tệ', en: 'Monetary Policy Lab', zh: '货币政策实验室' });
  const seoTitle = mod
    ? `${tx(mod.title)}: ${tx({ vi: 'bài', en: 'lesson', zh: '第' })} ${moduleIndex(mod.id) + 1}${tx({ vi: '', en: '', zh: ' 课' })} ${labName} | VNEconomics`
    : tx({
        vi: 'Mô phỏng Điều hành chính sách tiền tệ: đóng vai Thống đốc Ngân hàng Nhà nước | VNEconomics',
        en: 'Monetary policy simulator: play the Governor of the State Bank of Vietnam | VNEconomics',
        zh: '货币政策模拟：扮演越南国家银行行长 | VNEconomics',
      });
  const seoDesc = mod
    ? `${tx(mod.summary)} ${tx({ vi: 'Tính thật trên trình duyệt, miễn phí.', en: 'Computed in your browser, free.', zh: '在浏览器中真实计算，免费。' })}`
    : tx({
        vi: '7 bài thực hành cho sinh viên kinh tế: truyền dẫn lãi suất, quy tắc Taylor trên số liệu Việt Nam 2011–2025, bộ ba bất khả thi và biên độ tỷ giá, tạo tiền và room tín dụng, cú sốc cung cầu, kỳ vọng lạm phát, rồi 12 quý ngồi ghế Thống đốc với 5 kịch bản.',
        en: '7 hands-on lessons for economics students: interest rate transmission, a Taylor rule on Vietnamese data for 2011–2025, the impossible trinity and the exchange rate band, money creation and credit ceilings, demand and supply shocks, inflation expectations, then 12 quarters in the Governor’s chair across 5 scenarios.',
        zh: '面向经济类学生的 7 个动手实验：利率传导、基于越南 2011–2025 年数据的泰勒规则、不可能三角与汇率波幅、货币创造与信贷额度、供需冲击、通胀预期，以及在 5 个情景中执掌行长之位 12 个季度。',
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
        hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'online', courseWorkload: `PT${MP_MODULES.reduce((s, m) => s + m.minutes, 0)}M` },
        syllabusSections: MP_MODULES.map((m) => ({ '@type': 'Syllabus', name: tx(m.title), description: tx(m.summary), url: `${url}${m.slug}/` })),
      },
      { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: MP_FAQ.map((f) => ({ '@type': 'Question', name: tx(f.q), acceptedAnswer: { '@type': 'Answer', text: tx(f.a) } })) },
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mod?.id, seoDesc]);
  useSEO({ title: seoTitle, description: seoDesc, canonicalPath: canonical, jsonLd });

  if (slug && !mod) return <Navigate to={BASE} replace />;

  if (mod) {
    const idx = moduleIndex(mod.id);
    const prev = MP_MODULES[idx - 1];
    const next = MP_MODULES[idx + 1];
    const Body = MODULE_COMPONENTS[mod.id];
    return (
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-4">
        <div className={`${HERO} p-4 sm:p-5 space-y-3`}>
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <Link to={BASE} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 font-bold">
              <ArrowLeft className="w-3.5 h-3.5" /> {labName}
            </Link>
            <span className="text-blue-50/80">
              {tx({ vi: 'Bài', en: 'Lesson', zh: '第' })} {idx + 1}/{MP_MODULES.length}
              {tx({ vi: '', en: '', zh: ' 课' })} · {mod.minutes} {tx({ vi: 'phút', en: 'min', zh: '分钟' })}
            </span>
            <span className="ml-auto inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/10 font-bold text-amber-300 tabular-nums">
              <Coins className="w-3.5 h-3.5" /> {points} VNE
            </span>
          </div>
          <h1 className="font-serif text-xl sm:text-3xl font-bold leading-tight">{tx(mod.title)}</h1>
          <p className="text-sm text-blue-50/90 max-w-3xl">{tx(mod.summary)}</p>
          <ProgressBar done={done.size} total={MP_MODULES.length} />
          <nav aria-label={tx({ vi: 'Danh sách bài', en: 'Lesson list', zh: '课程列表' })} className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
            {MP_MODULES.map((x, i) => {
              const Icon = MODULE_ICONS[x.id];
              const active = x.id === mod.id;
              return (
                <Link
                  key={x.id}
                  to={`${BASE}${x.slug}/`}
                  title={tx(x.title)}
                  aria-current={active ? 'page' : undefined}
                  className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors ${active ? 'bg-white text-[#1e3a8a] border-white' : done.has(x.id) ? 'bg-emerald-400/25 border-emerald-200/40 text-white' : 'bg-white/10 border-white/20 hover:bg-white/20'}`}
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
        <MonetaryLiveStrip live={liveMarket} />
        <LabReport path={`${BASE}${mod.slug}`.replace('/mo-phong/', '')} labName={labName} lessonTitle={tx(mod.title)} passed={done.has(mod.id)} summary={summary} advice={advice}>
          <Body done={done.has(mod.id)} onPass={() => mark(mod.id)} onSummary={setSummary} />
        </LabReport>
        <AiAdvisor summary={summary} moduleTitle={tx(mod.title)} onAdvice={setAdvice} />
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {prev ? (
            <button type="button" onClick={() => navigate(`${BASE}${prev.slug}/`)} className="inline-flex items-center gap-1.5 rounded-xl border border-paper-300 dark:border-ink-700 hover:border-[#1D4ED8] px-4 py-2.5 text-sm font-semibold max-w-full">
              <ArrowLeft className="w-4 h-4 shrink-0" /> <span className="hidden sm:inline">{tx({ vi: 'Bài trước:', en: 'Previous:', zh: '上一课：' })}</span> <span className="truncate">{tx(prev.title)}</span>
            </button>
          ) : (
            <span />
          )}
          {next ? (
            <button type="button" onClick={() => navigate(`${BASE}${next.slug}/`)} className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1e3a8a] text-white px-4 py-2.5 text-sm font-bold max-w-full">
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

  const nextMod = MP_MODULES.find((m) => !done.has(m.id)) ?? MP_MODULES[0];
  const totalMin = MP_MODULES.reduce((s, m) => s + m.minutes, 0);
  const all = done.size >= MP_MODULES.length;
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <section className={`${HERO} p-5 sm:p-7 space-y-4`}>
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/learn-and-earn/" className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[11px] font-bold">
            <ArrowLeft className="w-3.5 h-3.5" /> {tx({ vi: 'Trung tâm Mô phỏng', en: 'Sim Hub', zh: '模拟中心' })}
          </Link>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-400/20 border border-emerald-200/30 text-[10px] font-bold text-emerald-100">
            <ShieldCheck className="w-3 h-3" /> {tx({ vi: 'Số liệu Việt Nam đến 22/12/2026 · mô hình rút gọn từ IMF', en: 'Vietnamese data to 22 Dec 2026 · model simplified from the IMF', zh: '越南数据截至 2026-12-22 · 模型简化自 IMF' })}
          </span>
          <span className="ml-auto inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 text-[11px] font-bold text-amber-300 tabular-nums">
            <Coins className="w-3.5 h-3.5" /> {points} VNE
          </span>
        </div>
        <h1 className="font-serif text-2xl sm:text-4xl font-bold leading-tight">
          {tx({ vi: 'Nếu bạn là Thống đốc Ngân hàng Nhà nước', en: 'If you were Governor of the State Bank of Vietnam', zh: '如果你是越南国家银行行长' })}
        </h1>
        <p className="text-sm sm:text-base text-blue-50/90 max-w-3xl">
          {tx({
            vi: `Chỉnh lãi suất, tỷ giá và tín dụng, rồi xem lạm phát và GDP phản ứng. 6 bài ngắn dạy từng cơ chế, bài cuối giao cho bạn một nhiệm kỳ 3 năm bắt đầu từ số liệu cuối 2026. Tổng cộng khoảng ${totalMin} phút.`,
            en: `Set interest rates, the exchange rate and credit, then watch inflation and GDP respond. Six short lessons teach each mechanism; the last hands you a 3-year term starting from end-2026 data. About ${totalMin} minutes in all.`,
            zh: `调整利率、汇率与信贷，观察通胀与 GDP 的反应。6 节短课讲解各个机制，最后一课交给你一个以 2026 年末数据为起点的 3 年任期。总计约 ${totalMin} 分钟。`,
          })}
        </p>
        <div className="grid sm:grid-cols-[1fr_auto] gap-4 items-end max-w-3xl">
          <ProgressBar done={done.size} total={MP_MODULES.length} />
          <Link to={`${BASE}${nextMod.slug}/`} className="inline-flex items-center justify-center gap-2 rounded-xl bg-white text-[#1e3a8a] hover:bg-blue-50 font-bold text-sm px-5 py-2.5">
            {done.size === 0
              ? tx({ vi: 'Bắt đầu học', en: 'Start learning', zh: '开始学习' })
              : all
                ? tx({ vi: 'Ôn lại từ đầu', en: 'Review from the start', zh: '从头复习' })
                : tx({ vi: `Học tiếp bài ${moduleIndex(nextMod.id) + 1}`, en: `Continue with lesson ${moduleIndex(nextMod.id) + 1}`, zh: `继续第 ${moduleIndex(nextMod.id) + 1} 课` })}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <MonetaryLiveStrip live={liveMarket} />

      {all && (
        <div className="rounded-2xl border-2 border-amber-300 bg-amber-50 dark:bg-amber-950/30 p-4 flex flex-wrap items-center gap-3">
          <Award className="w-8 h-8 text-amber-500" />
          <div className="flex-1 min-w-[12rem]">
            <p className="font-bold">{tx({ vi: 'Chúc mừng! Bạn đã hoàn thành cả 7 bài.', en: 'Congratulations! You have finished all 7 lessons.', zh: '恭喜！你已完成全部 7 课。' })}</p>
            <p className="text-xs text-ink-600 dark:text-ink-400">{tx({ vi: 'Sang phía nhà đầu tư ở Phòng Danh mục Vĩ mô, hoặc giao dịch theo lãi suất trên Sàn Ngoại hối.', en: 'See the investor’s side in the Macro Portfolio Lab, or trade rate moves on the Forex Exchange.', zh: '前往宏观组合实验室体验投资者视角，或在外汇交易所按利率交易。' })}</p>
          </div>
          <Link to="/mo-phong/san-vi-mo/" className="text-xs font-bold text-[#1D4ED8]">
            {tx({ vi: 'Danh mục Vĩ mô', en: 'Macro Portfolio Lab', zh: '宏观组合实验室' })} →
          </Link>
          <Link to="/mo-phong/san-ngoai-hoi/" className="text-xs font-bold text-[#1D4ED8]">
            {tx({ vi: 'Sàn Ngoại hối', en: 'Forex Exchange', zh: '外汇交易所' })} →
          </Link>
        </div>
      )}

      <section className="space-y-3" aria-labelledby="mp-path">
        <div className="flex flex-wrap items-center gap-2">
          <h2 id="mp-path" className="font-bold text-lg inline-flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#1D4ED8]" /> {tx({ vi: 'Lộ trình 7 bài', en: 'The 7-lesson path', zh: '7 课学习路线' })}
          </h2>
          {done.size > 0 && (
            <button type="button" onClick={reset} className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold text-ink-500 hover:text-red-600">
              <RotateCcw className="w-3.5 h-3.5" /> {tx({ vi: 'Xóa tiến độ', en: 'Clear progress', zh: '清除进度' })}
            </button>
          )}
        </div>
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-2.5">
          {MP_MODULES.map((m, i) => (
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

export default MonetaryPolicyPage;
