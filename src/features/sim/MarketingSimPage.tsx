/**
 * Phòng Thí nghiệm Marketing (/mo-phong/marketing-sim/).
 * - /mo-phong/marketing-sim/            : tổng quan, dữ liệu thật, lộ trình 8 bài, FAQ
 * - /mo-phong/marketing-sim/<slug-bài>/ : từng bài (kinh tế đơn vị trên sàn, đấu giá GSP, A/B, uplift, MMM,
 *                                         tối ưu ngân sách & Đấu trường CMO, phân bổ đa điểm chạm, cohort/LTV/RFM)
 * Mô hình chạy thật trên trình duyệt (src/features/sim/marketing/mkModels.ts). Dữ liệu thật: thí nghiệm email Hillstrom
 * qua feed=marketing_lab; biểu phí sàn 2026 viết tay trong mkData.ts. Tiến độ lưu trên trình duyệt.
 * Mỗi bài có Cố vấn AI dùng khóa cá nhân (BYOK).
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Bot,
  CheckCircle2,
  ChevronDown,
  Coins,
  Database,
  Gavel,
  GitMerge,
  Layers,
  LineChart as LineIcon,
  Loader2,
  Mail,
  Megaphone,
  Receipt,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  UsersRound,
  Zap,
} from 'lucide-react';
import { useTranslation } from '../../core/i18n/index.ts';
import { tx } from '../../core/i18n/i18nService.ts';
import { useSEO } from '../../core/seo/useSEO.ts';
import { callUserAI } from '../ai/userAIService.ts';
import { LabReport, type LabAdvice } from './report/LabReport.tsx';
import { getPointsState, POINTS_UPDATED_EVENT, recordLearningActivity } from '../game/vneGameService.ts';
import { fetchMarketBundle, getCachedMarketBundle } from '../market/marketFeedService.ts';
import { MK_DISCLAIMER, MK_FAQ, MK_MODULES, moduleBySlug, moduleIndex, type MkModuleId, type MkModuleMeta } from './marketing/mkContent.ts';
import { ARM_NAMES, FEE_UPDATED, PLATFORM_PRESETS } from './marketing/mkData.ts';
import { aggregateArm, twoPropTest, unitEconomics } from './marketing/mkModels.ts';
import { useMarketingLab, type MarketingLabState } from './marketing/useMarketingLab.ts';
import { AuctionLesson, UnitLesson, type LessonProps } from './marketing/lessonsBusiness.tsx';
import { AbLesson, UpliftLesson } from './marketing/lessonsExperiments.tsx';
import { BudgetLesson, MmmLesson } from './marketing/lessonsModels.tsx';
import { AttributionLesson, CohortLesson } from './marketing/lessonsCustomer.tsx';
import { fmtNum, LiveBadge, num, pct, Stat, usd } from './marketing/mkUi.tsx';

const BASE = '/mo-phong/marketing-sim/';
const PROGRESS_KEY = 'vne_marketing_lab_progress_v1';

const MODULE_ICONS: Record<MkModuleId, React.ComponentType<{ className?: string }>> = {
  unit: Receipt,
  auction: Gavel,
  ab: Mail,
  uplift: Layers,
  mmm: LineIcon,
  budget: Zap,
  attribution: GitMerge,
  cohort: UsersRound,
};

const MODULE_COMPONENTS: Record<MkModuleId, React.FC<LessonProps>> = {
  unit: UnitLesson,
  auction: AuctionLesson,
  ab: AbLesson,
  uplift: UpliftLesson,
  mmm: MmmLesson,
  budget: BudgetLesson,
  attribution: AttributionLesson,
  cohort: CohortLesson,
};

function useProgress() {
  const [done, setDone] = useState<Set<MkModuleId>>(() => {
    try {
      const arr = JSON.parse(localStorage.getItem(PROGRESS_KEY) || '[]') as string[];
      return new Set(arr.filter((id): id is MkModuleId => MK_MODULES.some((m) => m.id === id)));
    } catch {
      return new Set();
    }
  });
  const save = (next: Set<MkModuleId>) => {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify([...next]));
    } catch {
      // bỏ qua lỗi bộ nhớ
    }
  };
  const mark = useCallback((id: MkModuleId) => {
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

const HERO = 'rounded-2xl bg-gradient-to-r from-[#1e1b4b] via-[#4c1d95] to-[#be185d] text-white';

const ProgressBar: React.FC<{ done: number; total: number }> = ({ done, total }) => (
  <div className="space-y-1">
    <div className="flex justify-between text-[11px] font-semibold text-pink-50">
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

const DataStrip: React.FC<{ lab: MarketingLabState }> = ({ lab }) => {
  const { hill } = lab;
  const [usdVnd, setUsdVnd] = useState<number>(() => getCachedMarketBundle().forex.usdVnd || 0);
  useEffect(() => {
    let alive = true;
    void fetchMarketBundle(false).then((b) => {
      if (alive && b.forex.usdVnd > 10000) setUsdVnd(Math.round(b.forex.usdVnd));
    });
    return () => {
      alive = false;
    };
  }, []);
  return (
    <div className="rounded-xl bg-ink-950 text-paper-50 px-4 py-2.5 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs tabular-nums">
      <span className="inline-flex items-center gap-1.5 font-bold">
        <span className={`w-2 h-2 rounded-full ${lab.loading ? 'bg-amber-400 animate-pulse' : hill.real ? 'bg-emerald-400' : 'bg-amber-400'}`} />
        {tx({ vi: 'DỮ LIỆU', en: 'DATA', zh: '数据' })}
      </span>
      <span>
        <Database className="inline w-3.5 h-3.5 mr-1 -mt-0.5" />
        {hill.real
          ? tx({ vi: `Thí nghiệm email Hillstrom: ${fmtNum(hill.rows, 0)} khách thật`, en: `Hillstrom e-mail experiment: ${fmtNum(hill.rows, 0)} real customers`, zh: `Hillstrom 邮件实验：${fmtNum(hill.rows, 0)} 名真实客户` })
          : lab.loading
            ? tx({ vi: 'Đang tải thí nghiệm Hillstrom…', en: 'Loading the Hillstrom experiment…', zh: '正在加载 Hillstrom 实验…' })
            : tx({ vi: 'Thí nghiệm email: bản mô phỏng (chưa tải được bản thật)', en: 'E-mail experiment: simulated copy (real data not loaded)', zh: '邮件实验：模拟副本（未能加载真实数据）' })}
      </span>
      <span>
        {tx({ vi: 'Phí Shopee · TikTok Shop · Lazada', en: 'Shopee · TikTok Shop · Lazada fees', zh: 'Shopee · TikTok Shop · Lazada 费率' })} <strong>{FEE_UPDATED}</strong>
      </span>
      {usdVnd > 10000 && (
        <span>
          USD/VND <strong>{fmtNum(usdVnd, 0)}</strong>
        </span>
      )}
      <span className="text-amber-300">{tx({ vi: 'MMM, đa điểm chạm, cohort: mô phỏng có đáp án', en: 'MMM, attribution, cohorts: simulated with known answers', zh: 'MMM、归因、同期群：已知答案的模拟' })}</span>
      <Link to="/digital-marketing/" className="ml-auto text-sky-300 hover:underline font-semibold">
        {tx({ vi: 'Chuyên mục Digital Marketing →', en: 'Digital Marketing section →', zh: '数字营销专栏 →' })}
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
      const prompt = `You are a senior marketing-science lead (CMO advisor) and econometrics lecturer coaching Vietnamese university students in a hands-on marketing lab. Reply in ${lang}, under 220 words, plain text with short numbered points.
Lesson: ${moduleTitle}.
The student's current experiment (numbers computed live by the VNEconomics Marketing Lab):
${summary || '(no data yet)'}
1) Interpret these numbers in one or two sentences, in business terms.
2) Name the single biggest methodological pitfall or caveat in this set-up.
3) Suggest 3 concrete next experiments or decisions for a Vietnamese brand, with reasons.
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
            <Bot className="w-5 h-5 text-violet-600" /> {tx({ vi: 'Cố vấn CMO AI cho bài này', en: 'AI CMO coach for this lesson', zh: '本课 AI CMO 教练' })}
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
    <section className="space-y-2" aria-labelledby="mk-faq">
      <h2 id="mk-faq" className="font-bold text-lg">
        {tx({ vi: 'Câu hỏi thường gặp', en: 'Frequently asked questions', zh: '常见问题' })}
      </h2>
      {MK_FAQ.map((f, i) => (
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

const Sources: React.FC<{ lab: MarketingLabState }> = ({ lab }) => (
  <p className="text-[11px] text-ink-500 border-t border-paper-200 dark:border-ink-800 pt-3 leading-relaxed">
    {tx(MK_DISCLAIMER)}{' '}
    {tx({
      vi: 'Dữ liệu: Hillstrom, K. (2008), MineThatData E-Mail Analytics and Data Mining Challenge (64.000 khách); biểu phí người bán Shopee, TikTok Shop, Lazada 2026. Tài liệu: Edelman, Ostrovsky & Schwarz (2007) và Varian (2007) về đấu giá quảng cáo; Radcliffe (2007) về đường Qini; Jin và cộng sự (2017, Google) về adstock và bão hòa trong MMM; Anderl và cộng sự (2016) về phân bổ Markov; Shao & Li (2011) về Shapley; Fader & Hardie (2007) về mô hình sBG.',
      en: 'Data: Hillstrom, K. (2008), MineThatData E-Mail Analytics and Data Mining Challenge (64,000 customers); Shopee, TikTok Shop and Lazada 2026 seller fee schedules. References: Edelman, Ostrovsky and Schwarz (2007) and Varian (2007) on ad auctions; Radcliffe (2007) on Qini curves; Jin et al. (2017, Google) on adstock and saturation in MMM; Anderl et al. (2016) on Markov attribution; Shao and Li (2011) on Shapley attribution; Fader and Hardie (2007) on the sBG model.',
      zh: '数据：Hillstrom, K.（2008），MineThatData 邮件分析与数据挖掘挑战赛（64,000 名客户）；Shopee、TikTok Shop、Lazada 2026 年卖家费率。文献：Edelman、Ostrovsky 与 Schwarz（2007）及 Varian（2007）论广告竞价；Radcliffe（2007）论 Qini 曲线；Jin 等（2017，Google）论 MMM 中的广告存量与饱和；Anderl 等（2016）论马尔可夫归因；Shao 与 Li（2011）论 Shapley 归因；Fader 与 Hardie（2007）论 sBG 模型。',
    })}{' '}
    {!lab.hill.real && !lab.loading ? tx({ vi: 'Thí nghiệm email đang dùng bản mô phỏng có cấu trúc giống dữ liệu thật và được ghi rõ.', en: 'The e-mail experiment is using a clearly labelled simulated copy with the same structure.', zh: '邮件实验正在使用结构相同、已明确标注的模拟副本。' }) : null}
  </p>
);

const ModuleCard: React.FC<{ m: MkModuleMeta; index: number; done: boolean }> = ({ m, index, done }) => {
  const Icon = MODULE_ICONS[m.id];
  return (
    <Link
      to={`${BASE}${m.slug}/`}
      className={`group rounded-xl border p-3.5 flex gap-3 items-start transition-colors hover:border-[#be185d] ${done ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/20' : 'border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950'}`}
    >
      <span className={`shrink-0 w-10 h-10 rounded-lg flex items-center justify-center ${done ? 'bg-emerald-500 text-white' : 'bg-pink-100 dark:bg-pink-950 text-pink-700 dark:text-pink-300'}`}>
        {done ? <CheckCircle2 className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
      </span>
      <span className="min-w-0 space-y-0.5">
        <span className="block text-[10px] font-semibold text-ink-500">
          {tx({ vi: 'Bài', en: 'Lesson', zh: '第' })} {index + 1}
          {tx({ vi: '', en: '', zh: ' 课' })} · {m.minutes} {tx({ vi: 'phút', en: 'min', zh: '分钟' })}
        </span>
        <span className="block text-sm font-bold group-hover:text-[#be185d]">{tx(m.title)}</span>
        <span className="block text-xs text-ink-600 dark:text-ink-400">{tx(m.summary)}</span>
      </span>
    </Link>
  );
};

/** Số liệu nhanh ở trang tổng quan, tính trực tiếp từ dữ liệu đang có. */
const Snapshot: React.FC<{ lab: MarketingLabState }> = ({ lab }) => {
  const s = useMemo(() => {
    const ctl = aggregateArm(lab.hill.cells, 0);
    const men = aggregateArm(lab.hill.cells, 1);
    const visit = twoPropTest({ n: ctl.n, x: ctl.visit }, { n: men.n, x: men.visit });
    const spendLift = men.n && ctl.n ? men.spend / men.n - ctl.spend / ctl.n : 0;
    const shopee = PLATFORM_PRESETS[0];
    const u = unitEconomics({ priceVnd: 299_000, discountPct: 10, cogsVnd: 110_000, packagingVnd: 6_000, returnRatePct: 6, fees: { fixedPct: shopee.fixedPct, transactionPct: shopee.transactionPct, serviceXtraPct: shopee.serviceXtraPct, affiliatePct: shopee.affiliatePct, perOrderVnd: shopee.perOrderVnd } });
    return { visit, spendLift, u };
  }, [lab.hill]);
  return (
    <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950 p-4 sm:p-5 space-y-3" aria-labelledby="mk-snap">
      <div className="flex flex-wrap items-center gap-2">
        <h2 id="mk-snap" className="font-bold text-lg inline-flex items-center gap-2">
          <Megaphone className="w-5 h-5 text-[#be185d]" /> {tx({ vi: 'Phòng thí nghiệm đang tính gì', en: 'What the lab is computing now', zh: '实验室正在计算什么' })}
        </h2>
        <LiveBadge live={lab.hill.real} label={lab.hill.real ? tx({ vi: 'Dữ liệu thật', en: 'Real data', zh: '真实数据' }) : tx({ vi: 'Dữ liệu mô phỏng', en: 'Simulated data', zh: '模拟数据' })} />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        <Stat label={tx({ vi: 'Khách trong thí nghiệm email', en: 'Customers in the e-mail test', zh: '邮件实验客户数' })} value={fmtNum(lab.hill.rows, 0)} hint={tx({ vi: '3 nhóm chia ngẫu nhiên', en: '3 random groups', zh: '3 个随机组' })} />
        <Stat label={`${tx(ARM_NAMES[1])}: ${tx({ vi: 'tăng ghé web', en: 'visit lift', zh: '访问提升' })}`} value={`+${num(s.visit.diff * 100, 2)} ${tx({ vi: 'điểm %', en: 'pp', zh: '个百分点' })}`} tone="good" hint={`${pct(s.visit.pA, 1)} → ${pct(s.visit.pB, 1)}`} />
        <Stat label={tx({ vi: 'Doanh thu tăng thêm / khách nhận email', en: 'Extra revenue / e-mailed customer', zh: '每位收件客户增量收入' })} value={usd(s.spendLift, 3)} hint={tx({ vi: 'trong 2 tuần', en: 'within 2 weeks', zh: '两周内' })} />
        <Stat label={tx({ vi: 'ROAS hòa vốn trên Shopee (đơn 299.000 ₫)', en: 'Break-even ROAS on Shopee (299,000 VND order)', zh: 'Shopee 保本 ROAS（299,000 越南盾订单）' })} value={num(s.u.breakEvenRoas, 2)} tone="bad" hint={`${tx({ vi: 'phí sàn', en: 'fees', zh: '平台费' })} ${pct(s.u.feePctOfNet, 0)}`} />
      </div>
    </section>
  );
};

/* ─────────────── Trang chính ─────────────── */

export const MarketingSimPage: React.FC = () => {
  useTranslation();
  const params = useParams();
  const navigate = useNavigate();
  const slug = (params['*'] || '').split('/').filter(Boolean)[0];
  const mod = moduleBySlug(slug);
  const { done, mark, reset } = useProgress();
  const points = useVnePoints();
  const lab = useMarketingLab();
  const [summary, setSummary] = useState('');
  const [advice, setAdvice] = useState<LabAdvice | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    setSummary('');
    setAdvice(null);
  }, [mod?.id]);

  const labName = tx({ vi: 'Phòng Thí nghiệm Marketing', en: 'Marketing Lab', zh: '营销实验室' });
  const seoTitle = mod
    ? `${tx(mod.title)}: ${tx({ vi: 'bài', en: 'lesson', zh: '第' })} ${moduleIndex(mod.id) + 1}${tx({ vi: '', en: '', zh: ' 课' })} ${labName} | VNEconomics`
    : tx({
        vi: 'Phòng Thí nghiệm Marketing: ROAS/POAS, đấu giá quảng cáo, A/B, uplift, MMM, phân bổ đa điểm chạm, LTV | VNEconomics',
        en: 'Marketing Lab: ROAS/POAS, ad auctions, A/B tests, uplift, MMM, attribution and LTV | VNEconomics',
        zh: '营销实验室：ROAS/POAS、广告竞价、A/B 测试、uplift、MMM、多触点归因与 LTV | VNEconomics',
      });
  const seoDesc = mod
    ? `${tx(mod.summary)} ${tx({ vi: 'Mô hình chạy thật trên trình duyệt, miễn phí.', en: 'Real models running in your browser, free.', zh: '真实模型在浏览器中运行，免费。' })}`
    : tx({
        vi: '8 bài thực hành khoa học marketing với mô hình chạy thật trên trình duyệt: phí Shopee, TikTok Shop, Lazada 2026 và ROAS hòa vốn, đấu giá quảng cáo GSP, thử nghiệm A/B và uplift trên 64.000 khách thật của thí nghiệm email Hillstrom, Marketing Mix Modeling với adstock và bão hòa, tối ưu ngân sách và Đấu trường CMO, phân bổ đa điểm chạm Markov và Shapley, cohort, LTV và RFM.',
        en: '8 hands-on marketing-science lessons with real models running in your browser: 2026 Shopee, TikTok Shop and Lazada fees and break-even ROAS, GSP ad auctions, A/B testing and uplift on 64,000 real customers from the Hillstrom e-mail experiment, marketing mix modelling with adstock and saturation, budget optimisation and the CMO Arena, Markov and Shapley attribution, cohorts, LTV and RFM.',
        zh: '8 个在浏览器中运行真实模型的营销科学实验：Shopee、TikTok Shop、Lazada 2026 年费率与保本 ROAS，GSP 广告竞价，基于 Hillstrom 邮件实验 64,000 名真实客户的 A/B 测试与 uplift，带广告存量与饱和的营销组合模型，预算优化与 CMO 竞技场，马尔可夫与 Shapley 归因，同期群、LTV 与 RFM。',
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
        hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'online', courseWorkload: `PT${MK_MODULES.reduce((s, m) => s + m.minutes, 0)}M` },
        syllabusSections: MK_MODULES.map((m) => ({ '@type': 'Syllabus', name: tx(m.title), description: tx(m.summary), url: `${url}${m.slug}/` })),
      },
      { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: MK_FAQ.map((f) => ({ '@type': 'Question', name: tx(f.q), acceptedAnswer: { '@type': 'Answer', text: tx(f.a) } })) },
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mod?.id, seoDesc]);
  useSEO({ title: seoTitle, description: seoDesc, canonicalPath: canonical, jsonLd });

  if (slug && !mod) return <Navigate to={BASE} replace />;

  if (mod) {
    const idx = moduleIndex(mod.id);
    const prev = MK_MODULES[idx - 1];
    const next = MK_MODULES[idx + 1];
    const Body = MODULE_COMPONENTS[mod.id];
    return (
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-4">
        <div className={`${HERO} p-4 sm:p-5 space-y-3`}>
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <Link to={BASE} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 font-bold">
              <ArrowLeft className="w-3.5 h-3.5" /> {labName}
            </Link>
            <span className="text-pink-50/80">
              {tx({ vi: 'Bài', en: 'Lesson', zh: '第' })} {idx + 1}/{MK_MODULES.length}
              {tx({ vi: '', en: '', zh: ' 课' })} · {mod.minutes} {tx({ vi: 'phút', en: 'min', zh: '分钟' })}
            </span>
            <span className="ml-auto inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/10 font-bold text-amber-300 tabular-nums">
              <Coins className="w-3.5 h-3.5" /> {points} VNE
            </span>
          </div>
          <h1 className="font-serif text-xl sm:text-3xl font-bold leading-tight">{tx(mod.title)}</h1>
          <p className="text-sm text-pink-50/90 max-w-3xl">{tx(mod.summary)}</p>
          <ProgressBar done={done.size} total={MK_MODULES.length} />
          <nav aria-label={tx({ vi: 'Danh sách bài', en: 'Lesson list', zh: '课程列表' })} className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
            {MK_MODULES.map((x, i) => {
              const Icon = MODULE_ICONS[x.id];
              const active = x.id === mod.id;
              return (
                <Link
                  key={x.id}
                  to={`${BASE}${x.slug}/`}
                  title={tx(x.title)}
                  aria-current={active ? 'page' : undefined}
                  className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors ${active ? 'bg-white text-[#4c1d95] border-white' : done.has(x.id) ? 'bg-emerald-400/25 border-emerald-200/40 text-white' : 'bg-white/10 border-white/20 hover:bg-white/20'}`}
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
        <DataStrip lab={lab} />
        <LabReport path={`${BASE}${mod.slug}`.replace('/mo-phong/', '')} labName={labName} lessonTitle={tx(mod.title)} passed={done.has(mod.id)} summary={summary} advice={advice}>
          <Body lab={lab} done={done.has(mod.id)} onPass={() => mark(mod.id)} onSummary={setSummary} />
        </LabReport>
        <AiAdvisor summary={summary} moduleTitle={tx(mod.title)} onAdvice={setAdvice} />
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {prev ? (
            <button type="button" onClick={() => navigate(`${BASE}${prev.slug}/`)} className="inline-flex items-center gap-1.5 rounded-xl border border-paper-300 dark:border-ink-700 hover:border-[#be185d] px-4 py-2.5 text-sm font-semibold max-w-full">
              <ArrowLeft className="w-4 h-4 shrink-0" /> <span className="hidden sm:inline">{tx({ vi: 'Bài trước:', en: 'Previous:', zh: '上一课：' })}</span> <span className="truncate">{tx(prev.title)}</span>
            </button>
          ) : (
            <span />
          )}
          {next ? (
            <button type="button" onClick={() => navigate(`${BASE}${next.slug}/`)} className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-[#be185d] hover:bg-[#9d174d] text-white px-4 py-2.5 text-sm font-bold max-w-full">
              <span className="hidden sm:inline">{tx({ vi: 'Bài tiếp:', en: 'Next:', zh: '下一课：' })}</span> <span className="truncate">{tx(next.title)}</span> <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          ) : (
            <Link to={BASE} className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 text-sm font-bold">
              <Award className="w-4 h-4" /> {tx({ vi: 'Xem tổng kết', en: 'See your summary', zh: '查看总结' })}
            </Link>
          )}
        </div>
        <Sources lab={lab} />
      </div>
    );
  }

  const nextMod = MK_MODULES.find((m) => !done.has(m.id)) ?? MK_MODULES[0];
  const totalMin = MK_MODULES.reduce((s, m) => s + m.minutes, 0);
  const all = done.size >= MK_MODULES.length;
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <section className={`${HERO} p-5 sm:p-7 space-y-4`}>
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/learn-and-earn/" className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[11px] font-bold">
            <ArrowLeft className="w-3.5 h-3.5" /> {tx({ vi: 'Trung tâm Mô phỏng', en: 'Sim Hub', zh: '模拟中心' })}
          </Link>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-400/20 border border-emerald-200/30 text-[10px] font-bold text-emerald-100">
            <ShieldCheck className="w-3 h-3" /> {tx({ vi: 'Mô hình chạy thật · dữ liệu thật · CSV của bạn không rời máy', en: 'Real models · real data · your CSV stays on your device', zh: '真实模型 · 真实数据 · 你的 CSV 不离开设备' })}
          </span>
          <span className="ml-auto inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 text-[11px] font-bold text-amber-300 tabular-nums">
            <Coins className="w-3.5 h-3.5" /> {points} VNE
          </span>
        </div>
        <h1 className="font-serif text-2xl sm:text-4xl font-bold leading-tight">
          {tx({ vi: 'Phòng Thí nghiệm Marketing: đo đúng, chi đúng, bằng mô hình của người làm khoa học marketing', en: 'Marketing Lab: measure right and spend right with the tools of marketing science', zh: '营销实验室：用营销科学的工具正确衡量、正确投放' })}
        </h1>
        <p className="text-sm sm:text-base text-pink-50/90 max-w-3xl">
          {tx({
            vi: `8 bài thực hành, khoảng ${totalMin} phút. Tính lợi nhuận một đơn trên Shopee, TikTok Shop, Lazada theo biểu phí 2026; vào phiên đấu giá quảng cáo; phân tích thí nghiệm A/B và uplift trên 64.000 khách thật; ước lượng MMM và tự kiểm tra với đáp án; tối ưu ngân sách và thi Đấu trường CMO; chấm điểm các mô hình phân bổ; dự báo LTV bằng mô hình sBG và phân khúc RFM ngay trên dữ liệu của bạn.`,
            en: `8 hands-on lessons, about ${totalMin} minutes. Price one order on Shopee, TikTok Shop and Lazada with 2026 fees; enter an ad auction; analyse A/B and uplift on 64,000 real customers; fit an MMM and check it against the answer; optimise budgets in the CMO Arena; grade attribution models; forecast LTV with the sBG model and build RFM segments on your own data.`,
            zh: `8 个动手实验，约 ${totalMin} 分钟。按 2026 年费率计算 Shopee、TikTok Shop、Lazada 的单笔订单利润；参加广告竞价；在 64,000 名真实客户上分析 A/B 与 uplift；估计 MMM 并对照答案自检；在 CMO 竞技场优化预算；为归因模型打分；用 sBG 模型预测 LTV，并在你自己的数据上做 RFM 分群。`,
          })}
        </p>
        <div className="grid sm:grid-cols-[1fr_auto] gap-4 items-end max-w-3xl">
          <ProgressBar done={done.size} total={MK_MODULES.length} />
          <Link to={`${BASE}${nextMod.slug}/`} className="inline-flex items-center justify-center gap-2 rounded-xl bg-white text-[#4c1d95] hover:bg-pink-50 font-bold text-sm px-5 py-2.5">
            {done.size === 0
              ? tx({ vi: 'Bắt đầu học', en: 'Start learning', zh: '开始学习' })
              : all
                ? tx({ vi: 'Ôn lại từ đầu', en: 'Review from the start', zh: '从头复习' })
                : tx({ vi: `Học tiếp bài ${moduleIndex(nextMod.id) + 1}`, en: `Continue with lesson ${moduleIndex(nextMod.id) + 1}`, zh: `继续第 ${moduleIndex(nextMod.id) + 1} 课` })}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <DataStrip lab={lab} />

      {all && (
        <div className="rounded-2xl border-2 border-amber-300 bg-amber-50 dark:bg-amber-950/30 p-4 flex flex-wrap items-center gap-3">
          <Award className="w-8 h-8 text-amber-500" />
          <div className="flex-1 min-w-[12rem]">
            <p className="font-bold">{tx({ vi: 'Chúc mừng! Bạn đã hoàn thành cả 8 bài khoa học marketing.', en: 'Congratulations! You have finished all 8 marketing-science lessons.', zh: '恭喜！你已完成全部 8 节营销科学课程。' })}</p>
            <p className="text-xs text-ink-600 dark:text-ink-400">{tx({ vi: 'Áp dụng tiếp với các công cụ AI cho marketing và Phòng Thí nghiệm AI & Dữ liệu.', en: 'Keep going with AI marketing tools and the AI & Data Lab.', zh: '继续使用营销 AI 工具与 AI 与数据实验室实践吧。' })}</p>
          </div>
          <Link to="/mo-phong/ai-data-lab/" className="text-xs font-bold text-[#be185d]">
            {tx({ vi: 'AI & Dữ liệu', en: 'AI & Data Lab', zh: 'AI 与数据实验室' })} →
          </Link>
          <Link to="/ai-skills/" className="text-xs font-bold text-[#be185d]">
            AI Skills →
          </Link>
        </div>
      )}

      <Snapshot lab={lab} />

      <section className="space-y-3" aria-labelledby="mk-path">
        <div className="flex flex-wrap items-center gap-2">
          <h2 id="mk-path" className="font-bold text-lg inline-flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#be185d]" /> {tx({ vi: 'Lộ trình 8 bài', en: 'The 8-lesson path', zh: '8 课学习路线' })}
          </h2>
          {done.size > 0 && (
            <button type="button" onClick={reset} className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold text-ink-500 hover:text-red-600">
              <RotateCcw className="w-3.5 h-3.5" /> {tx({ vi: 'Xóa tiến độ', en: 'Clear progress', zh: '清除进度' })}
            </button>
          )}
        </div>
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-2.5">
          {MK_MODULES.map((m, i) => (
            <ModuleCard key={m.id} m={m} index={i} done={done.has(m.id)} />
          ))}
        </div>
      </section>

      <Faq />
      <Sources lab={lab} />
    </div>
  );
};

export default MarketingSimPage;
