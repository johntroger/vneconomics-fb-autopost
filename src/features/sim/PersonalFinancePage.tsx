/**
 * Phòng Thí nghiệm Tài chính cá nhân (/mo-phong/tai-chinh-ca-nhan/).
 * - /mo-phong/tai-chinh-ca-nhan/            : tổng quan, số liệu của bạn, lộ trình 8 bài, FAQ
 * - /mo-phong/tai-chinh-ca-nhan/<slug-bài>/ : từng bài
 * Toán ở src/features/sim/finance/pfModels.ts; luật, thuế, lãi vay viết tay trong pfData.ts (PF_UPDATED);
 * lãi tiết kiệm lấy từ bảng lãi suất thật của trang. Hồ sơ và tiến độ chỉ lưu trên trình duyệt.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, Award, BookOpen, Bot, CheckCircle2, ChevronDown, Coins, CreditCard, Dices, ExternalLink, Home, KeyRound, Landmark, Loader2, Receipt, RotateCcw, ShieldCheck, Sparkles, TrendingDown, Umbrella, Wallet,
} from 'lucide-react';
import { useTranslation } from '../../core/i18n/index.ts';
import { tx } from '../../core/i18n/i18nService.ts';
import { useSEO } from '../../core/seo/useSEO.ts';
import { callUserAI } from '../ai/userAIService.ts';
import { LabReport, type LabAdvice } from './report/LabReport.tsx';
import { getPointsState, POINTS_UPDATED_EVENT, recordLearningActivity } from '../game/vneGameService.ts';
import { moduleBySlug, moduleIndex, PF_BASE, PF_DISCLAIMER, PF_FAQ, PF_MODULES, PF_NAME, PF_SEO_DESC, PF_SEO_TITLE, type PfModuleId, type PfModuleMeta } from './finance/pfContent.ts';
import { CPI_YEARS, FLOAT_ASSUMPTION, HOME_LOAN_OFFERS, PF_SOURCES, PF_UPDATED, REGION1_MIN_WAGE } from './finance/pfData.ts';
import { maxLoan, netSalary, realRate } from './finance/pfModels.ts';
import { fmtNum, type LessonProps, money, MoneyInput, pc, Stat, useDepositRate, useProfile } from './finance/pfUi.tsx';
import { EmergencyLesson, InflationLesson, SalaryLesson } from './finance/lessonsMoney.tsx';
import { CreditLesson, MortgageLesson, RentBuyLesson } from './finance/lessonsLoans.tsx';
import { LifeLesson, RetireLesson } from './finance/lessonsLife.tsx';

const BASE = PF_BASE;
const PROGRESS_KEY = 'vne_personal_finance_progress_v1';

const MODULE_ICONS: Record<PfModuleId, React.ComponentType<{ className?: string }>> = {
  salary: Receipt,
  emergency: Umbrella,
  inflation: TrendingDown,
  credit: CreditCard,
  mortgage: Home,
  rentbuy: KeyRound,
  retire: Landmark,
  life: Dices,
};

const MODULE_COMPONENTS: Record<PfModuleId, React.FC<LessonProps>> = {
  salary: SalaryLesson,
  emergency: EmergencyLesson,
  inflation: InflationLesson,
  credit: CreditLesson,
  mortgage: MortgageLesson,
  rentbuy: RentBuyLesson,
  retire: RetireLesson,
  life: LifeLesson,
};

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

const HERO = 'rounded-2xl bg-gradient-to-r from-[#0f172a] via-[#1e3a8a] to-[#0e7490] text-white';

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

const DataStrip: React.FC<{ deposit: { rate: number; live: boolean } }> = ({ deposit }) => {
  const cpi = CPI_YEARS[CPI_YEARS.length - 1];
  const promo = HOME_LOAN_OFFERS.map((o) => o.promoRate);
  return (
    <div className="rounded-xl bg-ink-950 text-paper-50 px-4 py-2.5 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs tabular-nums">
      <span className="inline-flex items-center gap-1.5 font-bold">
        <span className={`w-2 h-2 rounded-full ${deposit.live ? 'bg-emerald-400' : 'bg-amber-400'}`} />
        {tx({ vi: 'SỐ LIỆU', en: 'DATA', zh: '数据' })}
      </span>
      <span>
        {tx({ vi: 'Tiết kiệm 12 tháng', en: '12-month deposit', zh: '12 个月存款' })} <strong>{pc(deposit.rate, 2)}</strong>{' '}
        <span className="text-paper-300">{deposit.live ? tx({ vi: 'bình quân các ngân hàng', en: 'bank average', zh: '各银行平均' }) : tx({ vi: 'số tham khảo', en: 'reference', zh: '参考值' })}</span>
      </span>
      <span>
        CPI {cpi.year}
        {cpi.partial ? tx({ vi: ' (11 tháng)', en: ' (11 months)', zh: '（前 11 个月）' }) : ''} <strong>{pc(cpi.cpi, 2)}</strong>
      </span>
      <span>
        {tx({ vi: 'Vay mua nhà ưu đãi', en: 'Home-loan teaser', zh: '房贷优惠利率' })}{' '}
        <strong>
          {fmtNum(Math.min(...promo), 1)}–{pc(Math.max(...promo), 1)}
        </strong>
      </span>
      <span className="text-amber-300">
        {tx({ vi: 'Luật thuế và bảo hiểm cập nhật', en: 'Tax and insurance rules as of', zh: '税法与社保更新于' })} {PF_UPDATED}
      </span>
      <Link to="/lai-suat-ngan-hang/" className="ml-auto text-sky-300 hover:underline font-semibold">
        {tx({ vi: 'Bảng lãi suất ngân hàng →', en: 'Bank rate table →', zh: '银行利率表 →' })}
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
      const prompt = `You are a careful personal-finance educator coaching students and working adults in Vietnam in a hands-on simulation. Reply in ${lang}, under 220 words, plain text with short numbered points.
Lesson: ${moduleTitle}.
The student's current experiment (numbers computed live by the VNEconomics Personal Finance Lab; amounts in VND):
${summary || '(no data yet)'}
1) Explain what these numbers mean for this person in one or two plain sentences.
2) Name the assumption or risk that matters most here.
3) Suggest 3 concrete next steps or settings to try, with reasons.
Do not recommend specific banks, stocks or products, and do not invent numbers that are not given.`;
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
  <div className="text-[11px] text-ink-500 border-t border-paper-200 dark:border-ink-800 pt-3 leading-relaxed space-y-1.5">
    <p>{tx(PF_DISCLAIMER)}</p>
    <p className="flex flex-wrap gap-x-3 gap-y-1">
      <span className="font-semibold">{tx({ vi: 'Nguồn:', en: 'Sources:', zh: '来源：' })}</span>
      {PF_SOURCES.map((s) => (
        <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline text-[#146EBE] dark:text-sky-300">
          {s.name} <ExternalLink className="w-3 h-3" />
        </a>
      ))}
    </p>
  </div>
);

const ModuleCard: React.FC<{ m: PfModuleMeta; index: number; done: boolean }> = ({ m, index, done }) => {
  const Icon = MODULE_ICONS[m.id];
  return (
    <Link
      to={`${BASE}${m.slug}/`}
      className={`group rounded-xl border p-3.5 flex gap-3 items-start transition-colors hover:border-[#0e7490] ${done ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/20' : 'border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950'}`}
    >
      <span className={`shrink-0 w-10 h-10 rounded-lg flex items-center justify-center ${done ? 'bg-emerald-500 text-white' : 'bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300'}`}>
        {done ? <CheckCircle2 className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
      </span>
      <span className="min-w-0 space-y-0.5">
        <span className="block text-[10px] font-semibold text-ink-500">
          {tx({ vi: 'Bài', en: 'Lesson', zh: '第' })} {index + 1}
          {tx({ vi: '', en: '', zh: ' 课' })} · {m.minutes} {tx({ vi: 'phút', en: 'min', zh: '分钟' })}
        </span>
        <span className="block text-sm font-bold group-hover:text-[#0e7490]">{tx(m.title)}</span>
        <span className="block text-xs text-ink-600 dark:text-ink-400">{tx(m.summary)}</span>
      </span>
    </Link>
  );
};

/** Bốn con số của chính người học, nhập lương một lần dùng cho mọi bài. */
const Snapshot: React.FC<Pick<LessonProps, 'profile' | 'patch' | 'deposit'>> = ({ profile, patch, deposit }) => {
  const net = netSalary(profile.gross, profile.dependants, profile.ruleYear).net;
  const cpi = CPI_YEARS[CPI_YEARS.length - 1].cpi;
  const real = realRate(deposit.rate, cpi);
  const months = profile.expenses > 0 ? profile.savings / profile.expenses : 0;
  const loan = maxLoan(net, 0.4, FLOAT_ASSUMPTION, 300);
  const link = (id: PfModuleId) => `${BASE}${PF_MODULES[moduleIndex(id)].slug}/`;
  const go = (id: PfModuleId) => (
    <Link to={link(id)} className="font-semibold text-[#146EBE] dark:text-sky-300 hover:underline">
      {tx({ vi: 'Xem bài', en: 'Open lesson', zh: '打开课程' })} {moduleIndex(id) + 1} →
    </Link>
  );
  return (
    <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950 p-4 sm:p-5 space-y-3" aria-labelledby="pf-snap">
      <h2 id="pf-snap" className="font-bold text-lg inline-flex items-center gap-2">
        <Wallet className="w-5 h-5 text-[#0e7490]" /> {tx({ vi: 'Bốn con số của bạn', en: 'Your four numbers', zh: '你的四个数字' })}
      </h2>
      <div className="grid sm:grid-cols-3 gap-2">
        <MoneyInput label={tx({ vi: 'Lương hợp đồng mỗi tháng', en: 'Monthly contract salary', zh: '每月合同工资' })} value={profile.gross} min={REGION1_MIN_WAGE[profile.ruleYear]} max={150e6} step={5e5} onChange={(v) => patch({ gross: v })} />
        <MoneyInput label={tx({ vi: 'Chi tiêu mỗi tháng', en: 'Monthly spending', zh: '每月支出' })} value={profile.expenses} min={1e6} max={100e6} step={5e5} onChange={(v) => patch({ expenses: v })} />
        <MoneyInput label={tx({ vi: 'Tiền để dành hiện có', en: 'Current savings', zh: '现有储蓄' })} value={profile.savings} min={0} max={2e9} step={5e6} onChange={(v) => patch({ savings: v })} />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        <Stat label={tx({ vi: 'Lương thực nhận', en: 'Take-home pay', zh: '到手工资' })} value={money(net)} hint={go('salary')} />
        <Stat label={tx({ vi: 'Tiền để dành sống được', en: 'Savings would last', zh: '储蓄可维持' })} value={`${fmtNum(months, 1)} ${tx({ vi: 'tháng', en: 'months', zh: '个月' })}`} tone={months >= 3 ? 'good' : 'bad'} hint={go('emergency')} />
        <Stat label={tx({ vi: 'Lãi tiết kiệm sau lạm phát', en: 'Deposit rate after inflation', zh: '扣除通胀的存款利率' })} value={pc(real, 2)} tone={real >= 0 ? 'good' : 'bad'} hint={go('inflation')} />
        <Stat label={tx({ vi: 'Vay nhà tối đa nên chịu', en: 'Sensible home-loan limit', zh: '合理的房贷上限' })} value={money(loan)} hint={go('mortgage')} />
      </div>
      <p className="text-[11px] text-ink-500">
        {tx({ vi: `Mức vay tính cho 25 năm, lãi thả nổi ${FLOAT_ASSUMPTION}%, trả nợ tối đa 40% lương thực nhận. Số bạn nhập chỉ lưu trên trình duyệt này.`, en: `The loan limit assumes 25 years, a ${FLOAT_ASSUMPTION}% floating rate and payments of at most 40% of take-home pay. Your numbers are stored only in this browser.`, zh: `贷款上限按 25 年、浮动利率 ${FLOAT_ASSUMPTION}%、月供不超过到手工资 40% 计算。你输入的数字仅保存在此浏览器中。` })}
      </p>
    </section>
  );
};

/* ─────────────── Trang chính ─────────────── */

export const PersonalFinancePage: React.FC = () => {
  useTranslation();
  const params = useParams();
  const navigate = useNavigate();
  const slug = (params['*'] || '').split('/').filter(Boolean)[0];
  const mod = moduleBySlug(slug);
  const { done, mark, reset } = useProgress();
  const points = useVnePoints();
  const { profile, patch } = useProfile();
  const deposit = useDepositRate();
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

  const labName = tx(PF_NAME);
  const seoTitle = mod
    ? `${tx(mod.title)} | ${tx({ vi: 'bài', en: 'lesson', zh: '第' })} ${moduleIndex(mod.id) + 1}${tx({ vi: '', en: '', zh: ' 课' })} ${labName} | VNEconomics`
    : tx(PF_SEO_TITLE);
  const seoDesc = mod ? tx(mod.summary) : tx(PF_SEO_DESC);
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
            <span className="text-sky-50/80">
              {tx({ vi: 'Bài', en: 'Lesson', zh: '第' })} {idx + 1}/{PF_MODULES.length}
              {tx({ vi: '', en: '', zh: ' 课' })} · {mod.minutes} {tx({ vi: 'phút', en: 'min', zh: '分钟' })}
            </span>
            <span className="ml-auto inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/10 font-bold text-amber-300 tabular-nums">
              <Coins className="w-3.5 h-3.5" /> {points} VNE
            </span>
          </div>
          <h1 className="font-serif text-xl sm:text-3xl font-bold leading-tight">{tx(mod.title)}</h1>
          <p className="text-sm text-sky-50/90 max-w-3xl">{tx(mod.summary)}</p>
          <ProgressBar done={done.size} total={PF_MODULES.length} />
          <nav ref={navRef} aria-label={tx({ vi: 'Danh sách bài', en: 'Lesson list', zh: '课程列表' })} className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
            {PF_MODULES.map((x, i) => {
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
        <DataStrip deposit={deposit} />
        <LabReport path={`${BASE}${mod.slug}`.replace('/mo-phong/', '')} labName={labName} lessonTitle={tx(mod.title)} passed={done.has(mod.id)} summary={summary} advice={advice}>
          <Body profile={profile} patch={patch} deposit={deposit} done={done.has(mod.id)} onPass={() => mark(mod.id)} onSummary={setSummary} />
        </LabReport>
        <AiAdvisor summary={summary} moduleTitle={tx(mod.title)} onAdvice={setAdvice} />
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {prev ? (
            <button type="button" onClick={() => navigate(`${BASE}${prev.slug}/`)} className="inline-flex items-center gap-1.5 rounded-xl border border-paper-300 dark:border-ink-700 hover:border-[#0e7490] px-4 py-2.5 text-sm font-semibold max-w-full">
              <ArrowLeft className="w-4 h-4 shrink-0" /> <span className="hidden sm:inline">{tx({ vi: 'Bài trước:', en: 'Previous:', zh: '上一课：' })}</span> <span className="truncate">{tx(prev.title)}</span>
            </button>
          ) : (
            <span />
          )}
          {next ? (
            <button type="button" onClick={() => navigate(`${BASE}${next.slug}/`)} className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-[#0e7490] hover:bg-[#155e75] text-white px-4 py-2.5 text-sm font-bold max-w-full">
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
            <ShieldCheck className="w-3 h-3" /> {tx({ vi: 'Số liệu nhập vào không rời máy của bạn', en: 'What you type stays on your device', zh: '你输入的数字不会离开设备' })}
          </span>
          <span className="ml-auto inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 text-[11px] font-bold text-amber-300 tabular-nums">
            <Coins className="w-3.5 h-3.5" /> {points} VNE
          </span>
        </div>
        <h1 className="font-serif text-2xl sm:text-4xl font-bold leading-tight">
          {tx({ vi: 'Tài chính cá nhân: thử trước trên màn hình, đỡ trả giá ngoài đời', en: 'Personal finance: make the mistakes on screen, not in real life', zh: '个人理财：先在屏幕上试错，不必在现实中付出代价' })}
        </h1>
        <p className="text-sm sm:text-base text-sky-50/90 max-w-3xl">
          {tx({
            vi: `8 bài mô phỏng, khoảng ${totalMin} phút, dùng luật và số liệu Việt Nam. Nhập lương của bạn một lần rồi xem: thực nhận bao nhiêu, cần để dành mấy tháng, trả góp 0% có thật là 0%, khoản vay nhà tăng ra sao khi hết ưu đãi và lương hưu có đủ sống.`,
            en: `8 simulations, about ${totalMin} minutes, built on Vietnamese rules and data. Enter your salary once and see your take-home pay, how many months to keep in reserve, whether 0% installments are truly 0%, how a home loan jumps after the teaser rate and whether your pension will be enough.`,
            zh: `8 个模拟，约 ${totalMin} 分钟，基于越南法规与数据。只需输入一次工资，即可查看到手收入、应留几个月储备、“0% 分期”是否真的为 0%、优惠期结束后房贷如何上涨，以及养老金是否够用。`,
          })}
        </p>
        <div className="grid sm:grid-cols-[1fr_auto] gap-4 items-end max-w-3xl">
          <ProgressBar done={done.size} total={PF_MODULES.length} />
          <Link to={`${BASE}${nextMod.slug}/`} className="inline-flex items-center justify-center gap-2 rounded-xl bg-white text-[#1e3a8a] hover:bg-sky-50 font-bold text-sm px-5 py-2.5">
            {done.size === 0
              ? tx({ vi: 'Bắt đầu học', en: 'Start learning', zh: '开始学习' })
              : all
                ? tx({ vi: 'Ôn lại từ đầu', en: 'Review from the start', zh: '从头复习' })
                : tx({ vi: `Học tiếp bài ${moduleIndex(nextMod.id) + 1}`, en: `Continue with lesson ${moduleIndex(nextMod.id) + 1}`, zh: `继续第 ${moduleIndex(nextMod.id) + 1} 课` })}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <DataStrip deposit={deposit} />

      {all && (
        <div className="rounded-2xl border-2 border-amber-300 bg-amber-50 dark:bg-amber-950/30 p-4 flex flex-wrap items-center gap-3">
          <Award className="w-8 h-8 text-amber-500" />
          <div className="flex-1 min-w-[12rem]">
            <p className="font-bold">{tx({ vi: 'Bạn đã học xong cả 8 bài tài chính cá nhân.', en: 'You have finished all 8 personal finance lessons.', zh: '你已完成全部 8 节个人理财课程。' })}</p>
            <p className="text-xs text-ink-600 dark:text-ink-400">{tx({ vi: 'Bước tiếp theo: học cách chia tiền đầu tư và đo rủi ro.', en: 'Next: learn to split investments and measure risk.', zh: '下一步：学习如何分配投资与衡量风险。' })}</p>
          </div>
          <Link to="/mo-phong/san-vi-mo/" className="text-xs font-bold text-[#0e7490]">
            {tx({ vi: 'Danh mục Vĩ mô', en: 'Macro Portfolio Lab', zh: '宏观组合实验室' })} →
          </Link>
          <Link to="/lai-suat-ngan-hang/" className="text-xs font-bold text-[#0e7490]">
            {tx({ vi: 'Lãi suất ngân hàng', en: 'Bank deposit rates', zh: '银行存款利率' })} →
          </Link>
        </div>
      )}

      <Snapshot profile={profile} patch={patch} deposit={deposit} />

      <section className="space-y-3" aria-labelledby="pf-path">
        <div className="flex flex-wrap items-center gap-2">
          <h2 id="pf-path" className="font-bold text-lg inline-flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#0e7490]" /> {tx({ vi: 'Lộ trình 8 bài', en: 'The 8-lesson path', zh: '8 课学习路线' })}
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

export default PersonalFinancePage;
