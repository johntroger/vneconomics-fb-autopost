/**
 * Phòng Thí nghiệm Tokenomics (/mo-phong/tokenomics/): kinh tế học của chính đồng token.
 * - /mo-phong/tokenomics/            : tổng quan, lộ trình 8 bài, FAQ
 * - /mo-phong/tokenomics/<slug-bài>/ : từng bài
 * Toán ở tokenomics/tkModels.ts; số liệu token thật viết tay trong tkData.ts (TK_UPDATED); chữ dùng chung với bản cho bot
 * ở tkContent.ts. Giao thức DeFi thuộc DeFi Lab, biểu quyết và ngân khố thuộc Phòng DAO. Tiến độ và bản thiết kế lưu trên trình duyệt.
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, Award, BookOpen, Bot, CalendarClock, CheckCircle2, ChevronDown, Coins, ExternalLink, Flame, Gamepad2, Loader2, Percent, PieChart, RotateCcw, Scale, ShieldCheck, Sparkles, TrendingDown, Trophy,
} from 'lucide-react';
import { useTranslation } from '../../core/i18n/index.ts';
import { tx } from '../../core/i18n/i18nService.ts';
import { useSEO } from '../../core/seo/useSEO.ts';
import { callUserAI } from '../ai/userAIService.ts';
import { LabReport, type LabAdvice } from './report/LabReport.tsx';
import { getPointsState, POINTS_UPDATED_EVENT, recordLearningActivity } from '../game/vneGameService.ts';
import { moduleBySlug, moduleIndex, TK_BASE, TK_DISCLAIMER, TK_FAQ, TK_MODULES, TK_NAME, TK_SEO_DESC, TK_SEO_TITLE, type TkModuleId, type TkModuleMeta } from './tokenomics/tkContent.ts';
import { ARB_CLIFF, HYPE, TK_SOURCES, TK_UPDATED } from './tokenomics/tkData.ts';
import type { LessonProps } from './tokenomics/tkUi.tsx';
import { fmtNum, price, usd, useDesign } from './tokenomics/tkUi.tsx';
import { useTokenomicsLive, type TokenomicsLiveState } from './tokenomics/useTokenomicsLive.ts';
import { AllocationLesson, EmissionLesson, FdvLesson, VestingLesson } from './tokenomics/lessonsSupply.tsx';
import { FaucetLesson, PressureLesson, ValueLesson } from './tokenomics/lessonsMarket.tsx';
import { GameLesson } from './tokenomics/lessonGame.tsx';

const BASE = TK_BASE;
const PROGRESS_KEY = 'vne_tokenomics_progress_v1';

const MODULE_ICONS: Record<TkModuleId, React.ComponentType<{ className?: string }>> = {
  allocation: PieChart,
  vesting: CalendarClock,
  fdv: Scale,
  emission: Percent,
  pressure: TrendingDown,
  value: Flame,
  faucet: Gamepad2,
  game: Trophy,
};

const MODULE_COMPONENTS: Record<TkModuleId, React.FC<LessonProps>> = {
  allocation: AllocationLesson,
  vesting: VestingLesson,
  fdv: FdvLesson,
  emission: EmissionLesson,
  pressure: PressureLesson,
  value: ValueLesson,
  faucet: FaucetLesson,
  game: GameLesson,
};

function useProgress() {
  const [done, setDone] = useState<Set<TkModuleId>>(() => {
    try {
      const arr = JSON.parse(localStorage.getItem(PROGRESS_KEY) || '[]') as string[];
      return new Set(arr.filter((id): id is TkModuleId => TK_MODULES.some((m) => m.id === id)));
    } catch {
      return new Set();
    }
  });
  const save = (next: Set<TkModuleId>) => {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify([...next]));
    } catch {
      // bỏ qua lỗi bộ nhớ
    }
  };
  const mark = useCallback((id: TkModuleId) => {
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

const HERO = 'rounded-2xl bg-gradient-to-r from-[#422006] via-[#713F12] to-[#A16207] text-white';

const ProgressBar: React.FC<{ done: number; total: number }> = ({ done, total }) => (
  <div className="space-y-1">
    <div className="flex justify-between text-[11px] font-semibold text-amber-50">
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

const TokenomicsLiveStrip: React.FC<{ market: TokenomicsLiveState }> = ({ market }) => {
  const arb = market.tokens.ARB;
  const hype = market.tokens.HYPE;
  const uni = market.tokens.UNI;
  if (!arb && !hype && !uni) return null;
  const chg = (v: number | null) =>
    v === null ? null : <span className={v >= 0 ? 'text-emerald-300' : 'text-rose-300'}>{`${v >= 0 ? '+' : ''}${fmtNum(v, 1)}%`}</span>;
  const floatPct = (mcap: number, fdv: number) => (fdv > 0 ? `${fmtNum((mcap / fdv) * 100, 0)}%` : '—');
  return (
    <div className="rounded-xl bg-ink-950 text-paper-50 px-4 py-2.5 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs tabular-nums">
      <span className="inline-flex items-center gap-1.5 font-bold">
        <span className={`w-2 h-2 rounded-full ${market.live ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
        {tx({ vi: 'TOKEN MẪU TRÊN SÀN', en: 'LIVE BENCHMARK TOKENS', zh: '样本代币实时行情' })}
      </span>
      {arb && (
        <span>
          ARB <strong>{price(arb.price)}</strong> {chg(arb.ch24h)}{' '}
          <span className="text-ink-300">
            ({tx({ vi: 'lưu hành', en: 'float', zh: '流通' })} {floatPct(arb.marketCap, arb.fdv)} · {tx({ vi: 'mở tháng', en: 'monthly unlock', zh: '月解锁' })} {usd(ARB_CLIFF.monthly * arb.price, 1)})
          </span>
        </span>
      )}
      {hype && (
        <span>
          HYPE <strong>{price(hype.price)}</strong> {chg(hype.ch24h)}{' '}
          <span className="text-ink-300">
            ({tx({ vi: 'lưu hành', en: 'float', zh: '流通' })} {floatPct(hype.marketCap, hype.fdv)} · {tx({ vi: 'mở tháng', en: 'monthly unlock', zh: '月解锁' })} {usd(HYPE.monthlyUnlock * hype.price, 1)})
          </span>
        </span>
      )}
      {uni && (
        <span>
          UNI <strong>{price(uni.price)}</strong> {chg(uni.ch24h)}{' '}
          <span className="text-ink-300">
            (FDV {usd(uni.fdv, 1)})
          </span>
        </span>
      )}
      <Link to="/gia-crypto/" className="ml-auto text-amber-300 hover:underline font-semibold">
        {tx({ vi: 'Bảng giá Crypto →', en: 'Live Crypto board →', zh: '加密货币行情 →' })}
      </Link>
    </div>
  );
};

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
      const prompt = `You are a token-economics analyst and university lecturer coaching Vietnamese students in a hands-on tokenomics lab. This is education, never investment advice. Reply in ${lang}, under 220 words, plain text with short numbered points.
Lesson: ${moduleTitle}.
The student's current experiment (numbers computed live in the browser from the student's inputs and stated assumptions; amounts are in USD):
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
            <Bot className="w-5 h-5 text-violet-600" /> {tx({ vi: 'Cố vấn AI cho bài này', en: 'AI tokenomics coach for this lesson', zh: '本课 AI 代币经济教练' })}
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
    <section className="space-y-2" aria-labelledby="tk-faq">
      <h2 id="tk-faq" className="font-bold text-lg">
        {tx({ vi: 'Câu hỏi thường gặp', en: 'Frequently asked questions', zh: '常见问题' })}
      </h2>
      {TK_FAQ.map((f, i) => (
        <div key={i} className="rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950">
          <button type="button" onClick={() => setOpen(open === i ? null : i)} className="w-full flex items-center justify-between gap-2 px-4 py-3 text-left text-sm font-semibold" aria-expanded={open === i}>
            {tx(f.q)}
            <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${open === i ? 'rotate-180' : ''}`} />
          </button>
          {open === i && <p className="px-4 pb-3 text-sm text-ink-700 dark:text-ink-400 leading-relaxed">{tx(f.a)}</p>}
        </div>
      ))}
    </section>
  );
};

const Sources: React.FC = () => (
  <div className="text-[11px] text-ink-500 border-t border-paper-200 dark:border-ink-800 pt-3 leading-relaxed space-y-1.5">
    <p>{tx(TK_DISCLAIMER)}</p>
    <p className="flex flex-wrap gap-x-3 gap-y-1">
      <span className="font-semibold">{tx({ vi: `Nguồn, kiểm tra ngày ${TK_UPDATED}:`, en: `Sources, checked ${TK_UPDATED}:`, zh: `来源，核对日期 ${TK_UPDATED}：` })}</span>
      {TK_SOURCES.map((s) => (
        <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-0.5 underline hover:text-[#854D0E] dark:text-amber-400">
          {tx(s.name)} <ExternalLink className="w-3 h-3" />
        </a>
      ))}
    </p>
  </div>
);

const ModuleCard: React.FC<{ m: TkModuleMeta; index: number; done: boolean }> = ({ m, index, done }) => {
  const Icon = MODULE_ICONS[m.id];
  return (
    <Link
      to={`${BASE}${m.slug}/`}
      className={`group rounded-xl border p-3.5 flex gap-3 items-start transition-colors hover:border-[#854D0E] ${done ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/20' : 'border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950'}`}
    >
      <span className={`shrink-0 w-10 h-10 rounded-lg flex items-center justify-center ${done ? 'bg-emerald-500 text-white' : 'bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-300'}`}>
        {done ? <CheckCircle2 className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
      </span>
      <span className="min-w-0 space-y-0.5">
        <span className="block text-[10px] font-semibold text-ink-500">
          {tx({ vi: 'Bài', en: 'Lesson', zh: '第' })} {index + 1}
          {tx({ vi: '', en: '', zh: ' 课' })} · {m.minutes} {tx({ vi: 'phút', en: 'min', zh: '分钟' })}
        </span>
        <span className="block text-sm font-bold group-hover:text-[#854D0E] dark:text-amber-400">{tx(m.title)}</span>
        <span className="block text-xs text-ink-600 dark:text-ink-400">{tx(m.summary)}</span>
      </span>
    </Link>
  );
};

const RELATED: { to: string; t: { vi: string; en: string; zh: string } }[] = [
  { to: '/mo-phong/defi-lab/', t: { vi: 'Dùng giao thức: hoán đổi, cho vay, thanh lý (DeFi Lab)', en: 'Use the protocols: swaps, lending, liquidation (DeFi Lab)', zh: '使用协议：兑换、借贷、清算（DeFi 实验室）' } },
  { to: '/mo-phong/dao-drep/', t: { vi: 'Ai quyết định chi ngân khố? (DAO & DRep)', en: 'Who decides treasury spending? (DAO & DRep)', zh: '谁决定国库支出？（DAO 与 DRep）' } },
  { to: '/mo-phong/khoi-nghiep-goi-von/', t: { vi: 'Pha loãng cổ phần, họ hàng của pha loãng token', en: 'Equity dilution, the cousin of token dilution', zh: '股权稀释：代币稀释的近亲' } },
  { to: '/gia-crypto/', t: { vi: 'Giá crypto trực tiếp', en: 'Live crypto prices', zh: '实时加密货币价格' } },
  { to: '/tu-dien/', t: { vi: 'Từ điển kinh tế', en: 'Economics glossary', zh: '经济词典' } },
];

/** Các phòng và trang nối tiếp. */
const RelatedPages: React.FC = () => (
  <section className="space-y-3" aria-labelledby="tk-related">
    <h2 id="tk-related" className="font-bold text-lg inline-flex items-center gap-2">
      <BookOpen className="w-5 h-5 text-[#854D0E] dark:text-amber-400" /> {tx({ vi: 'Học tiếp', en: 'Where to go next', zh: '继续学习' })}
    </h2>
    <div className="flex flex-wrap gap-2">
      {RELATED.map((r) => (
        <Link key={r.to} to={r.to} className="inline-flex items-center gap-1.5 rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 hover:border-[#854D0E] px-3 py-2 text-sm font-semibold">
          {tx(r.t)} <ArrowRight className="w-3.5 h-3.5 text-[#854D0E] dark:text-amber-400" />
        </Link>
      ))}
    </div>
  </section>
);

/* ─────────────── Trang chính ─────────────── */

export const TokenomicsPage: React.FC = () => {
  useTranslation();
  const params = useParams();
  const navigate = useNavigate();
  const slug = (params['*'] || '').split('/').filter(Boolean)[0];
  const mod = moduleBySlug(slug);
  const { done, mark, reset } = useProgress();
  const points = useVnePoints();
  const [design, setDesign] = useDesign();
  const liveMarket = useTokenomicsLive();
  const [summary, setSummary] = useState('');
  const [advice, setAdvice] = useState<LabAdvice | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    setSummary('');
    setAdvice(null);
  }, [mod?.id]);

  const labName = tx(TK_NAME);
  const seoTitle = mod
    ? `${tx(mod.title)}: ${tx({ vi: 'bài', en: 'lesson', zh: '第' })} ${moduleIndex(mod.id) + 1}${tx({ vi: '', en: '', zh: ' 课' })} ${labName} | VNEconomics`
    : tx(TK_SEO_TITLE);
  const seoDesc = mod
    ? `${tx(mod.summary)} ${tx({ vi: 'Tính thật trên trình duyệt, miễn phí.', en: 'Computed in your browser, free.', zh: '在浏览器中真实计算，免费。' })}`
    : tx(TK_SEO_DESC);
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
        hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'online', courseWorkload: `PT${TK_MODULES.reduce((s, m) => s + m.minutes, 0)}M` },
        syllabusSections: TK_MODULES.map((m) => ({ '@type': 'Syllabus', name: tx(m.title), description: tx(m.summary), url: `${url}${m.slug}/` })),
      },
      { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: TK_FAQ.map((f) => ({ '@type': 'Question', name: tx(f.q), acceptedAnswer: { '@type': 'Answer', text: tx(f.a) } })) },
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mod?.id, seoDesc]);
  useSEO({ title: seoTitle, description: seoDesc, canonicalPath: canonical, jsonLd });

  if (slug && !mod) return <Navigate to={BASE} replace />;

  if (mod) {
    const idx = moduleIndex(mod.id);
    const prev = TK_MODULES[idx - 1];
    const next = TK_MODULES[idx + 1];
    const Body = MODULE_COMPONENTS[mod.id];
    return (
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-4">
        <div className={`${HERO} p-4 sm:p-5 space-y-3`}>
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <Link to={BASE} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 font-bold">
              <ArrowLeft className="w-3.5 h-3.5" /> {labName}
            </Link>
            <span className="text-amber-50/80">
              {tx({ vi: 'Bài', en: 'Lesson', zh: '第' })} {idx + 1}/{TK_MODULES.length}
              {tx({ vi: '', en: '', zh: ' 课' })} · {mod.minutes} {tx({ vi: 'phút', en: 'min', zh: '分钟' })}
            </span>
            <span className="ml-auto inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/10 font-bold text-amber-300 tabular-nums">
              <Coins className="w-3.5 h-3.5" /> {points} VNE
            </span>
          </div>
          <h1 className="font-serif text-xl sm:text-3xl font-bold leading-tight">{tx(mod.title)}</h1>
          <p className="text-sm text-amber-50/90 max-w-3xl">{tx(mod.summary)}</p>
          <ProgressBar done={done.size} total={TK_MODULES.length} />
          <nav aria-label={tx({ vi: 'Danh sách bài', en: 'Lesson list', zh: '课程列表' })} className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
            {TK_MODULES.map((x, i) => {
              const Icon = MODULE_ICONS[x.id];
              const active = x.id === mod.id;
              return (
                <Link
                  key={x.id}
                  to={`${BASE}${x.slug}/`}
                  title={tx(x.title)}
                  aria-current={active ? 'page' : undefined}
                  className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors ${active ? 'bg-white text-[#713F12] border-white' : done.has(x.id) ? 'bg-emerald-400/25 border-emerald-200/40 text-white' : 'bg-white/10 border-white/20 hover:bg-white/20'}`}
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
        <TokenomicsLiveStrip market={liveMarket} />
        <LabReport path={`${BASE}${mod.slug}`.replace('/mo-phong/', '')} labName={labName} lessonTitle={tx(mod.title)} passed={done.has(mod.id)} summary={summary} advice={advice}>
          <Body design={design} setDesign={setDesign} liveTokens={liveMarket.tokens} done={done.has(mod.id)} onPass={() => mark(mod.id)} onSummary={setSummary} />
        </LabReport>
        <AiAdvisor summary={summary} moduleTitle={tx(mod.title)} onAdvice={setAdvice} />
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {prev ? (
            <button type="button" onClick={() => navigate(`${BASE}${prev.slug}/`)} className="inline-flex items-center gap-1.5 rounded-xl border border-paper-300 dark:border-ink-700 hover:border-[#854D0E] px-4 py-2.5 text-sm font-semibold max-w-full">
              <ArrowLeft className="w-4 h-4 shrink-0" /> <span className="hidden sm:inline">{tx({ vi: 'Bài trước:', en: 'Previous:', zh: '上一课：' })}</span> <span className="truncate">{tx(prev.title)}</span>
            </button>
          ) : (
            <span />
          )}
          {next ? (
            <button type="button" onClick={() => navigate(`${BASE}${next.slug}/`)} className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-[#854D0E] hover:bg-[#713F12] text-white px-4 py-2.5 text-sm font-bold max-w-full">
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

  const nextMod = TK_MODULES.find((m) => !done.has(m.id)) ?? TK_MODULES[0];
  const totalMin = TK_MODULES.reduce((s, m) => s + m.minutes, 0);
  const all = done.size >= TK_MODULES.length;
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <section className={`${HERO} p-5 sm:p-7 space-y-4`}>
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/learn-and-earn/" className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[11px] font-bold">
            <ArrowLeft className="w-3.5 h-3.5" /> {tx({ vi: 'Trung tâm Mô phỏng', en: 'Sim Hub', zh: '模拟中心' })}
          </Link>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-400/20 border border-emerald-200/30 text-[10px] font-bold text-emerald-100">
            <ShieldCheck className="w-3 h-3" /> {tx({ vi: 'Lịch mở khóa thật của ARB · tính trên trình duyệt', en: 'Real ARB unlock schedule · computed in your browser', zh: '真实 ARB 解锁时间表 · 在浏览器中计算' })}
          </span>
          <span className="ml-auto inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 text-[11px] font-bold text-amber-300 tabular-nums">
            <Coins className="w-3.5 h-3.5" /> {points} VNE
          </span>
        </div>
        <h1 className="font-serif text-2xl sm:text-4xl font-bold leading-tight">
          {tx({ vi: 'Token sẽ ra thị trường bao nhiêu, khi nào, và ai đang chờ bán?', en: 'How many tokens are coming, when, and who is waiting to sell?', zh: '会有多少代币进入市场、何时进入、谁在等着卖？' })}
        </h1>
        <p className="text-sm sm:text-base text-amber-50/90 max-w-3xl">
          {tx({ vi: `Thiết kế một token của riêng bạn rồi thử nó: chia cho ai, khóa bao lâu, lãi stake từ đâu ra, mua lại có đủ bù không. 7 bài ngắn dùng chung một bản thiết kế, bài cuối đưa nó ra thị trường 3 năm. Tổng cộng khoảng ${totalMin} phút.`, en: `Design your own token and test it: who gets it, how long it is locked, where staking yield comes from, whether buybacks keep up. Seven short lessons lead to a final one that takes your design to market for three years. About ${totalMin} minutes in all.`, zh: `设计你自己的代币并检验它：分给谁、锁多久、质押收益从何而来、回购能否跟上。7 节短课之后，最后一课让你的设计在市场中运行三年。总计约 ${totalMin} 分钟。` })}
        </p>
        <div className="grid sm:grid-cols-[1fr_auto] gap-4 items-end max-w-3xl">
          <ProgressBar done={done.size} total={TK_MODULES.length} />
          <Link to={`${BASE}${nextMod.slug}/`} className="inline-flex items-center justify-center gap-2 rounded-xl bg-white text-[#713F12] hover:bg-amber-50 font-bold text-sm px-5 py-2.5">
            {done.size === 0
              ? tx({ vi: 'Bắt đầu học', en: 'Start learning', zh: '开始学习' })
              : all
                ? tx({ vi: 'Ôn lại từ đầu', en: 'Review from the start', zh: '从头复习' })
                : tx({ vi: `Học tiếp bài ${moduleIndex(nextMod.id) + 1}`, en: `Continue with lesson ${moduleIndex(nextMod.id) + 1}`, zh: `继续第 ${moduleIndex(nextMod.id) + 1} 课` })}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <TokenomicsLiveStrip market={liveMarket} />

      {all && (
        <div className="rounded-2xl border-2 border-amber-300 bg-amber-50 dark:bg-amber-950/30 p-4 flex flex-wrap items-center gap-3">
          <Award className="w-8 h-8 text-amber-500" />
          <div className="flex-1 min-w-[12rem]">
            <p className="font-bold">{tx({ vi: 'Chúc mừng! Bạn đã hoàn thành cả 8 bài.', en: 'Congratulations! You have finished all 8 lessons.', zh: '恭喜！你已完成全部 8 课。' })}</p>
            <p className="text-xs text-ink-600 dark:text-ink-400">{tx({ vi: 'Sang DeFi Lab để dùng giao thức, hoặc xem DAO quyết định chi ngân khố ra sao.', en: 'Use the protocols in the DeFi Lab, or see how a DAO decides on treasury spending.', zh: '前往 DeFi 实验室使用协议，或了解 DAO 如何决定国库支出。' })}</p>
          </div>
          <Link to="/mo-phong/defi-lab/" className="text-xs font-bold text-[#854D0E] dark:text-amber-400">
            DeFi Lab →
          </Link>
          <Link to="/mo-phong/dao-drep/" className="text-xs font-bold text-[#854D0E] dark:text-amber-400">
            DAO & DRep →
          </Link>
        </div>
      )}

      <section className="space-y-3" aria-labelledby="tk-path">
        <div className="flex flex-wrap items-center gap-2">
          <h2 id="tk-path" className="font-bold text-lg inline-flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#854D0E] dark:text-amber-400" /> {tx({ vi: 'Lộ trình 8 bài', en: 'The 8-lesson path', zh: '8 课学习路线' })}
          </h2>
          {done.size > 0 && (
            <button type="button" onClick={reset} className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold text-ink-500 hover:text-red-600">
              <RotateCcw className="w-3.5 h-3.5" /> {tx({ vi: 'Xóa tiến độ', en: 'Clear progress', zh: '清除进度' })}
            </button>
          )}
        </div>
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-2.5">
          {TK_MODULES.map((m, i) => (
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

export default TokenomicsPage;
