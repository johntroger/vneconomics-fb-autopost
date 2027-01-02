/**
 * Phòng Định lượng & Danh mục Vĩ mô (/mo-phong/san-vi-mo/).
 * - /mo-phong/san-vi-mo/            : tổng quan, danh mục của bạn, hồ sơ rủi ro, lộ trình 7 bài, FAQ
 * - /mo-phong/san-vi-mo/<slug-bài>/ : từng bài (dữ liệu thật, Markowitz, Risk Parity & Kelly, VaR, Monte Carlo,
 *                                     cú sốc vĩ mô, kiểm định lại & tái cân bằng)
 * Dữ liệu: giá cuối tháng thật (feed=macro_lab), dự phòng bảng cuối năm. Danh mục, khung thời gian và tiến độ
 * lưu trên trình duyệt; danh mục dùng chung cho cả 7 bài. Mỗi bài có Cố vấn AI dùng khóa cá nhân (BYOK).
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Bot,
  CheckCircle2,
  ChevronDown,
  Coins,
  Database,
  Dices,
  Flame,
  History,
  Loader2,
  RotateCcw,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Target,
  X,
} from 'lucide-react';
import { useTranslation } from '../../core/i18n/index.ts';
import { tx } from '../../core/i18n/i18nService.ts';
import { useSEO } from '../../core/seo/useSEO.ts';
import { callUserAI } from '../ai/userAIService.ts';
import { LabReport, type LabAdvice } from './report/LabReport.tsx';
import { getPointsState, placePaperTrade, POINTS_UPDATED_EVENT, recordLearningActivity } from '../game/vneGameService.ts';
import { loadPaperPrices } from '../game/paperPrices.ts';
import { fetchMarketBundle, getCachedMarketBundle, subscribeBinanceRealtime, type MarketBundle } from '../market/marketFeedService.ts';
import { termStats } from '../market/rates/ratesModel.ts';
import { ASSET_KEYS, ASSET_META, DEFAULT_WEIGHTS, DEPOSIT_RATE_LATEST, weightsToVec, type Weights } from './macro/macroData.ts';
import { analyse, windowOptions } from './macro/macroAnalysis.ts';
import { backtestPortfolio, portfolioReturns, portfolioStats, shockReturn, valueAtRisk } from './macro/macroModels.ts';
import { HISTORICAL_EPISODES, MACRO_DISCLAIMER, MACRO_FAQ, MACRO_MODULES, moduleBySlug, moduleIndex, type MacroModuleId, type MacroModuleMeta } from './macro/macroContent.ts';
import { useMacroHistory, type MacroHistory } from './macro/useMacroHistory.ts';
import { DataLesson, FrontierLesson, RiskParityLesson, type LessonProps } from './macro/lessonsBasics.tsx';
import { MonteCarloLesson, VarLesson } from './macro/lessonsRisk.tsx';
import { BacktestLesson, episodeImpacts, StressLesson } from './macro/lessonsScenario.tsx';
import { fmtNum, fmtVndShort, LiveBadge, pct, periodLabel, PortfolioPanel, Stat, toneOf, WindowPicker } from './macro/macroUi.tsx';

const BASE = '/mo-phong/san-vi-mo/';
const PROGRESS_KEY = 'vne_macro_lab_progress_v1';
const PORTFOLIO_KEY = 'vne_macro_portfolio_v1';

const MODULE_ICONS: Record<MacroModuleId, React.ComponentType<{ className?: string }>> = {
  data: Activity,
  frontier: Target,
  riskparity: Scale,
  var: ShieldAlert,
  montecarlo: Dices,
  stress: Flame,
  backtest: History,
};

const MODULE_COMPONENTS: Record<MacroModuleId, React.FC<LessonProps>> = {
  data: DataLesson,
  frontier: FrontierLesson,
  riskparity: RiskParityLesson,
  var: VarLesson,
  montecarlo: MonteCarloLesson,
  stress: StressLesson,
  backtest: BacktestLesson,
};

/* ─────────────── Trạng thái lưu trên trình duyệt ─────────────── */

function useProgress() {
  const [done, setDone] = useState<Set<MacroModuleId>>(() => {
    try {
      const arr = JSON.parse(localStorage.getItem(PROGRESS_KEY) || '[]') as string[];
      return new Set(arr.filter((id): id is MacroModuleId => MACRO_MODULES.some((m) => m.id === id)));
    } catch {
      return new Set();
    }
  });
  const save = (next: Set<MacroModuleId>) => {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify([...next]));
    } catch {
      // bỏ qua lỗi bộ nhớ
    }
  };
  const mark = useCallback((id: MacroModuleId) => {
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

interface SavedPortfolio {
  weights: Weights;
  capital: number;
  windowYears: number;
}

function readPortfolio(): SavedPortfolio {
  const fallback: SavedPortfolio = { weights: { ...DEFAULT_WEIGHTS }, capital: 500_000_000, windowYears: 10 };
  try {
    const raw = JSON.parse(localStorage.getItem(PORTFOLIO_KEY) || 'null') as Partial<SavedPortfolio> | null;
    if (!raw || typeof raw !== 'object') return fallback;
    const weights = { ...fallback.weights };
    ASSET_KEYS.forEach((k) => {
      const v = Number(raw.weights?.[k]);
      if (Number.isFinite(v) && v >= 0 && v <= 100) weights[k] = Math.round(v);
    });
    if (ASSET_KEYS.every((k) => weights[k] === 0)) Object.assign(weights, fallback.weights);
    const capital = Number(raw.capital);
    const windowYears = Number(raw.windowYears);
    return {
      weights,
      capital: Number.isFinite(capital) && capital >= 1e6 ? capital : fallback.capital,
      windowYears: Number.isFinite(windowYears) && windowYears >= 0 ? windowYears : fallback.windowYears,
    };
  } catch {
    return fallback;
  }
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

function useLiveBundle(): { bundle: MarketBundle; wsLive: boolean } {
  const [bundle, setBundle] = useState<MarketBundle>(() => getCachedMarketBundle());
  const [wsLive, setWsLive] = useState(false);
  useEffect(() => {
    let alive = true;
    const load = (force: boolean) => {
      void fetchMarketBundle(force).then((next) => {
        if (!alive) return;
        setBundle(next);
        void loadPaperPrices();
      });
    };
    load(false);
    const poll = window.setInterval(() => {
      if (document.visibilityState === 'visible') load(true);
    }, 60_000);
    const unsub = subscribeBinanceRealtime(['BTCUSDT', 'PAXGUSDT'], (sym, price, pct24) => {
      if (!alive) return;
      setWsLive(true);
      setBundle((prev) => ({
        ...prev,
        crypto: {
          ...prev.crypto,
          tickers: {
            ...prev.crypto.tickers,
            [sym]: { ...(prev.crypto.tickers[sym] || { symbol: sym, high24h: price, low24h: price, quoteVolume: 0 }), symbol: sym, price, changePercent24h: pct24 },
          },
        },
        gold: sym === 'PAXGUSDT' ? { ...prev.gold, xauUsd: price, xauChange24h: pct24 } : prev.gold,
      }));
    });
    return () => {
      alive = false;
      window.clearInterval(poll);
      unsub();
    };
  }, []);
  return { bundle, wsLive };
}

/* ─────────────── Thành phần chung ─────────────── */

const ProgressBar: React.FC<{ done: number; total: number }> = ({ done, total }) => (
  <div className="space-y-1">
    <div className="flex justify-between text-[11px] font-semibold text-emerald-50">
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

const LiveStrip: React.FC<{ bundle: MarketBundle; wsLive: boolean; hist: MacroHistory; depRate: number }> = ({ bundle, wsLive, hist, depRate }) => {
  const btc = bundle.crypto.tickers.BTCUSDT;
  const gdpLatest = bundle.macro.indicators.gdpGrowth?.latest;
  const cpiLatest = bundle.macro.indicators.cpiInflation?.latest;
  const chg = (v?: number) => (v === undefined || !Number.isFinite(v) ? null : <span className={v >= 0 ? 'text-emerald-300' : 'text-rose-300'}>{`${v >= 0 ? '+' : ''}${fmtNum(v, 2)}%`}</span>);
  const lastLabel = hist.levels.labels[hist.levels.labels.length - 1];
  const lastVn = hist.levels.levels.vn[hist.levels.levels.vn.length - 1];
  return (
    <div className="rounded-xl bg-ink-950 text-paper-50 px-4 py-2.5 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs tabular-nums">
      <span className="inline-flex items-center gap-1.5 font-bold">
        <span className={`w-2 h-2 rounded-full ${wsLive ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
        {tx({ vi: 'THỊ TRƯỜNG THẬT', en: 'LIVE MARKET', zh: '实时市场' })}
      </span>
      {lastVn ? (
        <span>
          VN-Index <strong>{fmtNum(lastVn, 2)}</strong>
        </span>
      ) : null}
      {btc?.price ? (
        <span>
          BTC <strong>${Math.round(btc.price).toLocaleString('en-US')}</strong> {chg(btc.changePercent24h)}
        </span>
      ) : null}
      {bundle.gold.xauUsd ? (
        <span>
          XAU <strong>${fmtNum(bundle.gold.xauUsd, 0)}</strong> {chg(bundle.gold.xauChange24h)}
        </span>
      ) : null}
      {bundle.forex.usdVnd ? (
        <span>
          USD/VND <strong>{Math.round(bundle.forex.usdVnd).toLocaleString('en-US')}</strong>
        </span>
      ) : null}
      <span>
        {tx({ vi: 'Tiết kiệm 12T', en: '12M Deposit', zh: '12个月存款' })} <strong className="text-emerald-300">{fmtNum(depRate, 2)}%</strong>
      </span>
      {gdpLatest?.value !== undefined && (
        <span>
          {tx({ vi: `GDP VN (${gdpLatest.year})`, en: `VN GDP (${gdpLatest.year})`, zh: `越南 GDP (${gdpLatest.year})` })} <strong className="text-emerald-300">{fmtNum(gdpLatest.value, 2)}%</strong>
        </span>
      )}
      {cpiLatest?.value !== undefined && (
        <span>
          {`CPI VN (${cpiLatest.year})`} <strong className="text-amber-300">{fmtNum(cpiLatest.value, 2)}%</strong>
        </span>
      )}
      <span className="inline-flex items-center gap-1 text-ink-300">
        <Database className="w-3.5 h-3.5" />
        {hist.live
          ? tx({ vi: `Dữ liệu tháng đến ${periodLabel(lastLabel)}`, en: `Monthly data to ${periodLabel(lastLabel)}`, zh: `月度数据截至 ${periodLabel(lastLabel)}` })
          : hist.loading
            ? tx({ vi: 'Đang tải dữ liệu tháng…', en: 'Loading monthly data…', zh: '正在加载月度数据…' })
            : tx({ vi: `Dữ liệu năm đến ${lastLabel}`, en: `Annual data to ${lastLabel}`, zh: `年度数据截至 ${lastLabel}` })}
      </span>
      <Link to="/thi-truong/vi-mo-hang-hoa/" className="ml-auto text-sky-300 hover:underline font-semibold">
        {tx({ vi: 'Bảng Vĩ mô & Hàng hóa →', en: 'Macro & commodities board →', zh: '宏观与大宗商品看板 →' })}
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
      const prompt = `You are a CFA charterholder and macro portfolio strategist teaching Vietnamese university students. Reply in ${lang}, under 220 words, plain text with short numbered points.
Lesson: ${moduleTitle}.
The student's current analysis (numbers from the VNEconomics Quantitative Macro Portfolio Lab, all assets in Vietnamese dong):
${summary || '(no data yet)'}
1) Explain in one or two sentences what these numbers say about the portfolio.
2) Name the single biggest risk or modelling caveat here.
3) Give 3 concrete rebalancing or risk-management ideas, with reasons.
Do not recommend specific stocks or coins; remind them past returns do not guarantee the future.`;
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
            <Bot className="w-5 h-5 text-violet-600" /> {tx({ vi: 'Cố vấn danh mục AI cho bài này', en: 'AI portfolio advisor for this lesson', zh: '本课 AI 组合顾问' })}
          </h2>
          <p className="text-xs text-ink-600 dark:text-ink-400">
            {tx({ vi: 'Gửi đúng các con số bạn đang xem cho AI phân tích, bằng khóa AI cá nhân của bạn (BYOK).', en: 'Sends the exact numbers on screen to an AI for analysis, using your own AI key (BYOK).', zh: '用你自己的 AI 密钥（BYOK），把屏幕上的数字发送给 AI 分析。' })}
          </p>
        </div>
        <button type="button" onClick={ask} disabled={busy} className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 hover:bg-violet-700 disabled:opacity-60 text-white text-xs font-bold px-4 py-2.5">
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          {tx({ vi: 'Phân tích danh mục của tôi', en: 'Analyse my portfolio', zh: '分析我的组合' })}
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
    <section className="space-y-2" aria-labelledby="macro-faq">
      <h2 id="macro-faq" className="font-bold text-lg">
        {tx({ vi: 'Câu hỏi thường gặp', en: 'Frequently asked questions', zh: '常见问题' })}
      </h2>
      {MACRO_FAQ.map((f, i) => (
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

const Sources: React.FC<{ hist: MacroHistory }> = ({ hist }) => (
  <p className="text-[11px] text-ink-500 border-t border-paper-200 dark:border-ink-800 pt-3 leading-relaxed">
    {tx(MACRO_DISCLAIMER)}{' '}
    {hist.live
      ? tx({ vi: 'Dữ liệu: VN-Index từ VPS; S&P 500, vàng (GC=F), BTC-USD, USD/VND từ Yahoo Finance; giá cuối tháng, cập nhật 12 giờ một lần.', en: 'Data: VN-Index from VPS; S&P 500, gold (GC=F), BTC-USD and USD/VND from Yahoo Finance; month-end prices refreshed every 12 hours.', zh: '数据：VN 指数来自 VPS；标普 500、黄金（GC=F）、BTC-USD 与美元/越南盾来自 Yahoo Finance；月末价格，每 12 小时更新。' })
      : tx({ vi: 'Dữ liệu: giá đóng cửa cuối năm 2013–2026 (HOSE, S&P, LBMA/COMEX, Bitcoin, Vietcombank), làm tròn.', en: 'Data: rounded year-end closes 2013–2026 (HOSE, S&P, LBMA/COMEX, Bitcoin, Vietcombank).', zh: '数据：2013–2026 年年末收盘价（HOSE、标普、LBMA/COMEX、比特币、越南外贸银行），已取整。' })}{' '}
    {tx({ vi: 'Lãi tiết kiệm 12 tháng và CPI theo năm: NHNN, GSO.', en: '12-month deposit rates and CPI by year: State Bank of Vietnam, GSO.', zh: '12 个月定存利率与年度 CPI：越南国家银行、统计总局。' })}{' '}
    <Link to="/lai-suat-ngan-hang/" className="underline">
      {tx({ vi: 'Lãi suất hôm nay', en: "Today's deposit rates", zh: '今日存款利率' })}
    </Link>
    {' · '}
    <Link to="/gia-vang/" className="underline">
      {tx({ vi: 'Giá vàng SJC', en: 'SJC gold price', zh: 'SJC 金价' })}
    </Link>
  </p>
);

const ModuleCard: React.FC<{ m: MacroModuleMeta; index: number; done: boolean }> = ({ m, index, done }) => {
  const Icon = MODULE_ICONS[m.id];
  return (
    <Link
      to={`${BASE}${m.slug}/`}
      className={`group rounded-xl border p-3.5 flex gap-3 items-start transition-colors hover:border-[#146EBE] ${done ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/20' : 'border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950'}`}
    >
      <span className={`shrink-0 w-10 h-10 rounded-lg flex items-center justify-center ${done ? 'bg-emerald-500 text-white' : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'}`}>
        {done ? <CheckCircle2 className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
      </span>
      <span className="min-w-0 space-y-0.5">
        <span className="block text-[10px] font-semibold text-ink-500">
          {tx({ vi: 'Bài', en: 'Lesson', zh: '第' })} {index + 1}
          {tx({ vi: '', en: '', zh: ' 课' })} · {m.minutes} {tx({ vi: 'phút', en: 'min', zh: '分钟' })}
        </span>
        <span className="block text-sm font-bold group-hover:text-[#146EBE]">{tx(m.title)}</span>
        <span className="block text-xs text-ink-600 dark:text-ink-400">{tx(m.summary)}</span>
      </span>
    </Link>
  );
};

const HERO = 'rounded-2xl bg-gradient-to-r from-[#052e2b] via-[#065F46] to-[#146EBE] text-white';

/* ─────────────── Hồ sơ rủi ro danh mục (trang tổng quan) ─────────────── */

const ProfileCard: React.FC<{ ctx: Omit<LessonProps, 'done' | 'onPass' | 'onSummary'> }> = ({ ctx }) => {
  const { a, w, capital, full } = ctx;
  const s = portfolioStats(w, a.mu, a.cov, a.ppy, a.rfAnn);
  const bt = backtestPortfolio(a.R, w, a.ppy, a.ppy === 12 ? 'quarterly' : 'annual', a.rfAnn);
  const v = valueAtRisk(portfolioReturns(a.R, w), 0.95);
  const worst = HISTORICAL_EPISODES.map((ep) => ({ ep, r: shockReturn(w, episodeImpacts(ep, full).impacts) })).reduce((m, x) => (x.r < m.r ? x : m));
  const period = a.ppy === 12 ? tx({ vi: '1 tháng', en: '1 month', zh: '1 个月' }) : tx({ vi: '1 năm', en: '1 year', zh: '1 年' });
  return (
    <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950 p-4 sm:p-5 space-y-3" aria-labelledby="macro-profile">
      <div className="flex flex-wrap items-center gap-2">
        <h2 id="macro-profile" className="font-bold text-lg">
          {tx({ vi: 'Hồ sơ rủi ro danh mục của bạn', en: "Your portfolio's risk profile", zh: '你的组合风险画像' })}
        </h2>
        <span className="text-[11px] text-ink-500">
          {periodLabel(a.labels[0])} – {periodLabel(a.labels[a.labels.length - 1])}
        </span>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-2">
        <Stat label={tx({ vi: 'Lợi suất kép/năm', en: 'CAGR', zh: '年复合收益' })} value={pct(bt.cagr)} tone={toneOf(bt.cagr)} hint={tx({ vi: 'tái cân bằng định kỳ', en: 'periodically rebalanced', zh: '定期再平衡' })} />
        <Stat label={tx({ vi: 'Độ biến động', en: 'Volatility', zh: '波动率' })} value={pct(s.vol)} />
        <Stat label="Sharpe" value={fmtNum(s.sharpe, 2)} tone={toneOf(s.sharpe)} hint={tx({ vi: `so với tiết kiệm ${pct(a.rfAnn)}`, en: `vs deposits ${pct(a.rfAnn)}`, zh: `对比存款 ${pct(a.rfAnn)}` })} />
        <Stat label={tx({ vi: 'Sụt giảm lớn nhất', en: 'Max drawdown', zh: '最大回撤' })} value={pct(bt.maxDd, 0)} tone="bad" />
        <Stat label={`VaR 95% · ${period}`} value={`−${fmtVndShort(v.varHist * capital)}`} hint={`−${pct(v.varHist)}`} tone="bad" />
        <Stat label={tx({ vi: 'Giai đoạn tệ nhất', en: 'Worst period', zh: '最差时期' })} value={pct(worst.r, 1, true)} hint={tx(worst.ep.title)} tone={toneOf(worst.r)} />
      </div>
      <p className="text-[11px] text-ink-500">
        {tx({ vi: 'Mỗi con số được giải thích kỹ trong một bài bên dưới. Đổi tỷ trọng ở khung "Danh mục của bạn" để thấy hồ sơ thay đổi tức thì.', en: 'Each figure is explained in one of the lessons below. Change the weights in "Your portfolio" to see the profile update instantly.', zh: '每个数字都会在下方某一课中详细讲解。在"你的组合"中调整权重，画像会即时更新。' })}
      </p>
    </section>
  );
};

/* ─────────────── Đặt lệnh giấy ─────────────── */

const PaperTrades: React.FC<{ notify: (ok: boolean, msg: string) => void }> = ({ notify }) => (
  <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-4 space-y-2">
    <h2 className="font-bold text-sm">{tx({ vi: 'Thử với tiền ảo: đặt lệnh giấy 10 triệu theo giá thật (+5 VNE cho lệnh đầu tiên trong ngày)', en: 'Try with play money: a 10M paper trade at live prices (+5 VNE for the first trade of the day)', zh: '用虚拟资金试试：按实时价格下 1,000 万纸面单（当日首单 +5 VNE）' })}</h2>
    <div className="flex flex-wrap gap-2">
      {ASSET_KEYS.filter((k) => ASSET_META[k].paper).map((k) => (
        <button
          key={k}
          type="button"
          onClick={async () => {
            await loadPaperPrices();
            const res = placePaperTrade(ASSET_META[k].paper as 'VNINDEX' | 'SJC' | 'BTC', 10_000_000);
            notify(res.ok, res.message);
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 hover:border-[#146EBE] px-3 py-2 text-xs font-bold"
        >
          <span className="w-2.5 h-2.5 rounded-sm" style={{ background: ASSET_META[k].color }} />
          {tx({ vi: 'Mua', en: 'Buy', zh: '买入' })} {k === 'gold' ? tx({ vi: 'vàng SJC', en: 'SJC gold', zh: 'SJC 黄金' }) : tx(ASSET_META[k].short)}
        </button>
      ))}
      <Link to="/learn-and-earn/" className="inline-flex items-center gap-1 text-xs font-bold text-[#146EBE] px-2 py-2">
        {tx({ vi: 'Xem danh mục giấy →', en: 'View paper portfolio →', zh: '查看纸面组合 →' })}
      </Link>
    </div>
  </section>
);

/* ─────────────── Trang chính ─────────────── */

export const MacroLabPage: React.FC = () => {
  useTranslation();
  const params = useParams();
  const navigate = useNavigate();
  const slug = (params['*'] || '').split('/').filter(Boolean)[0];
  const mod = moduleBySlug(slug);
  const { done, mark, reset } = useProgress();
  const points = useVnePoints();
  const { bundle, wsLive } = useLiveBundle();
  const liveDepRate = useMemo(() => {
    const s = termStats(bundle.rates.banks, 'm12', 'counter');
    return s.count >= 15 && s.avg > 0.5 && s.avg < 20 ? Math.round(s.avg * 100) / 100 : DEPOSIT_RATE_LATEST;
  }, [bundle.rates.banks]);
  const hist = useMacroHistory(liveDepRate);
  const [saved, setSaved] = useState<SavedPortfolio>(() => readPortfolio());
  const [notice, setNotice] = useState<{ ok: boolean; msg: string } | null>(null);
  const [summary, setSummary] = useState('');
  const [advice, setAdvice] = useState<LabAdvice | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(PORTFOLIO_KEY, JSON.stringify(saved));
    } catch {
      // bỏ qua lỗi bộ nhớ
    }
  }, [saved]);

  useEffect(() => {
    if (!notice) return;
    const t = window.setTimeout(() => setNotice(null), 6000);
    return () => window.clearTimeout(t);
  }, [notice]);

  const winOpts = windowOptions(hist.levels);
  const windowYears = winOpts.includes(saved.windowYears) ? saved.windowYears : winOpts.includes(10) ? 10 : 0;
  const maxYears = (hist.levels.labels.length - 1) / hist.levels.ppy;
  const a = useMemo(() => analyse(hist.levels, windowYears), [hist.levels, windowYears]);
  const w = useMemo(() => weightsToVec(saved.weights), [saved.weights]);
  const setWeights = useCallback((weights: Weights) => setSaved((s) => ({ ...s, weights })), []);
  const setCapital = useCallback((capital: number) => setSaved((s) => ({ ...s, capital })), []);
  const setWindow = useCallback((windowYears: number) => setSaved((s) => ({ ...s, windowYears })), []);
  const notify = useCallback((ok: boolean, msg: string) => setNotice({ ok, msg }), []);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    setSummary('');
    setAdvice(null);
  }, [mod?.id]);

  const seoTitle = mod
    ? `${tx(mod.title)}: ${tx({ vi: 'bài', en: 'lesson', zh: '第' })} ${moduleIndex(mod.id) + 1}${tx({ vi: '', en: '', zh: ' 课' })} ${tx({ vi: 'Phòng Định lượng & Danh mục Vĩ mô | VNEconomics', en: 'Quantitative Macro Portfolio Lab | VNEconomics', zh: '量化宏观投资组合实验室 | VNEconomics' })}`
    : tx({
        vi: 'Phòng Định lượng & Danh mục Vĩ mô: Markowitz, Risk Parity, VaR, Monte Carlo với dữ liệu thật | VNEconomics',
        en: 'Quantitative Macro Portfolio Lab: Markowitz, risk parity, VaR and Monte Carlo on real data | VNEconomics',
        zh: '量化宏观投资组合实验室：用真实数据学马科维茨、风险平价、VaR 与蒙特卡洛 | VNEconomics',
      });
  const seoDesc = mod
    ? `${tx(mod.summary)} ${tx({ vi: 'Mô phỏng tương tác với dữ liệu thật của VN-Index, vàng, Bitcoin, USD, tiết kiệm, miễn phí.', en: 'Interactive simulation on real VN-Index, gold, Bitcoin, USD and deposit data, free.', zh: '基于 VN 指数、黄金、比特币、美元与存款真实数据的互动模拟，免费。' })}`
    : tx({
        vi: '7 bài thực hành quản lý danh mục trên dữ liệu thật của VN-Index, S&P 500, vàng, Bitcoin, USD và tiết kiệm quy về VND: biên hiệu quả Markowitz, Sharpe, ngang bằng rủi ro, Kelly, VaR và kiểm định Kupiec, Monte Carlo tích sản, phát lại COVID-19 và năm 2022, kiểm định lại và tái cân bằng.',
        en: '7 hands-on portfolio lessons on real VN-Index, S&P 500, gold, Bitcoin, USD and deposit data in VND: the Markowitz frontier, Sharpe, risk parity, Kelly, VaR with the Kupiec test, Monte Carlo saving plans, COVID-19 and 2022 replays, backtesting and rebalancing.',
        zh: '7 个基于真实数据的投资组合实验（VN 指数、标普 500、黄金、比特币、美元与存款，折合越南盾）：马科维茨有效前沿、夏普比率、风险平价、凯利公式、VaR 与 Kupiec 检验、蒙特卡洛储蓄计划、新冠与 2022 年重放、回测与再平衡。',
      });
  const canonical = mod ? `${BASE}${mod.slug}/` : BASE;
  const jsonLd = useMemo(() => {
    const url = `https://vneconomics.com${BASE}`;
    const courseName = tx({ vi: 'Phòng Định lượng & Danh mục Vĩ mô', en: 'Quantitative Macro Portfolio Lab', zh: '量化宏观投资组合实验室' });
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
          isPartOf: { '@type': 'Course', name: courseName, url },
        },
      ];
    }
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'Course',
        name: courseName,
        description: seoDesc,
        url,
        isAccessibleForFree: true,
        inLanguage,
        provider: { '@type': 'Organization', name: 'VNEconomics', url: 'https://vneconomics.com/' },
        hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'online', courseWorkload: `PT${MACRO_MODULES.reduce((s, m) => s + m.minutes, 0)}M` },
        syllabusSections: MACRO_MODULES.map((m) => ({ '@type': 'Syllabus', name: tx(m.title), description: tx(m.summary), url: `${url}${m.slug}/` })),
      },
      { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: MACRO_FAQ.map((f) => ({ '@type': 'Question', name: tx(f.q), acceptedAnswer: { '@type': 'Answer', text: tx(f.a) } })) },
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mod?.id, seoDesc]);
  useSEO({ title: seoTitle, description: seoDesc, canonicalPath: canonical, jsonLd });

  if (slug && !mod) return <Navigate to={BASE} replace />;

  const ctx = { a, full: hist.levels, w, weights: saved.weights, setWeights, capital: saved.capital, live: hist.live, notify };
  const portfolioPanel = (open: boolean) => (
    <PortfolioPanel
      weights={saved.weights}
      setWeights={setWeights}
      capital={saved.capital}
      setCapital={setCapital}
      defaultOpen={open}
      extra={null}
    />
  );
  const windowBar = (
    <div className="flex flex-wrap items-center gap-2 text-xs">
      <span className="font-semibold text-ink-600 dark:text-ink-300">{tx({ vi: 'Khung dữ liệu:', en: 'Data window:', zh: '数据区间：' })}</span>
      <WindowPicker value={windowYears} onChange={setWindow} options={winOpts} maxYears={maxYears} />
      <LiveBadge live={hist.live} label={hist.live ? tx({ vi: 'Dữ liệu tháng thật', en: 'Real monthly data', zh: '真实月度数据' }) : tx({ vi: 'Dữ liệu năm dự phòng', en: 'Fallback annual data', zh: '备用年度数据' })} />
    </div>
  );
  const toast = notice && (
    <div role="status" className={`fixed bottom-4 right-4 z-50 max-w-sm rounded-xl shadow-lg border px-4 py-3 text-sm flex gap-2 items-start ${notice.ok ? 'bg-emerald-50 border-emerald-300 text-emerald-900 dark:bg-emerald-950 dark:border-emerald-800 dark:text-emerald-200' : 'bg-red-50 border-red-300 text-red-900 dark:bg-red-950 dark:border-red-800 dark:text-red-200'}`}>
      <span className="flex-1">{notice.msg}</span>
      <button type="button" onClick={() => setNotice(null)} aria-label={tx({ vi: 'Đóng', en: 'Close', zh: '关闭' })}>
        <X className="w-4 h-4" />
      </button>
    </div>
  );

  if (mod) {
    const idx = moduleIndex(mod.id);
    const prev = MACRO_MODULES[idx - 1];
    const next = MACRO_MODULES[idx + 1];
    const Body = MODULE_COMPONENTS[mod.id];
    return (
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-4">
        <div className={`${HERO} p-4 sm:p-5 space-y-3`}>
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <Link to={BASE} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 font-bold">
              <ArrowLeft className="w-3.5 h-3.5" /> {tx({ vi: 'Phòng Định lượng & Danh mục Vĩ mô', en: 'Quant Macro Portfolio Lab', zh: '量化宏观投资组合实验室' })}
            </Link>
            <span className="text-emerald-50/80">
              {tx({ vi: 'Bài', en: 'Lesson', zh: '第' })} {idx + 1}/{MACRO_MODULES.length}
              {tx({ vi: '', en: '', zh: ' 课' })} · {mod.minutes} {tx({ vi: 'phút', en: 'min', zh: '分钟' })}
            </span>
            <span className="ml-auto inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/10 font-bold text-amber-300 tabular-nums">
              <Coins className="w-3.5 h-3.5" /> {points} VNE
            </span>
          </div>
          <h1 className="font-serif text-xl sm:text-3xl font-bold leading-tight">{tx(mod.title)}</h1>
          <p className="text-sm text-emerald-50/90 max-w-3xl">{tx(mod.summary)}</p>
          <ProgressBar done={done.size} total={MACRO_MODULES.length} />
          <nav aria-label={tx({ vi: 'Danh sách bài', en: 'Lesson list', zh: '课程列表' })} className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
            {MACRO_MODULES.map((x, i) => {
              const Icon = MODULE_ICONS[x.id];
              const active = x.id === mod.id;
              return (
                <Link
                  key={x.id}
                  to={`${BASE}${x.slug}/`}
                  title={tx(x.title)}
                  aria-current={active ? 'page' : undefined}
                  className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors ${active ? 'bg-white text-[#065F46] border-white' : done.has(x.id) ? 'bg-emerald-400/25 border-emerald-200/40 text-white' : 'bg-white/10 border-white/20 hover:bg-white/20'}`}
                >
                  {done.has(x.id) && !active ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Icon className="w-3.5 h-3.5" />}
                  <span className={active ? '' : 'hidden xl:inline'}>
                    {i + 1}. {tx(x.title)}
                  </span>
                  {!active && <span className="xl:hidden">{i + 1}</span>}
                </Link>
              );
            })}
          </nav>
        </div>
        <LiveStrip bundle={bundle} wsLive={wsLive} hist={hist} depRate={liveDepRate} />
        <LabReport path={`${BASE}${mod.slug}`.replace('/mo-phong/', '')} labName={tx({ vi: 'Phòng Định lượng & Danh mục Vĩ mô', en: 'Quantitative Macro Portfolio Lab', zh: '量化宏观投资组合实验室' })} lessonTitle={tx(mod.title)} passed={done.has(mod.id)} summary={summary} advice={advice}>
          {portfolioPanel(false)}
          {mod.id !== 'stress' && windowBar}
          <Body {...ctx} done={done.has(mod.id)} onPass={() => mark(mod.id)} onSummary={setSummary} />
        </LabReport>
        <AiAdvisor summary={summary} moduleTitle={tx(mod.title)} onAdvice={setAdvice} />
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {prev ? (
            <button type="button" onClick={() => navigate(`${BASE}${prev.slug}/`)} className="inline-flex items-center gap-1.5 rounded-xl border border-paper-300 dark:border-ink-700 hover:border-[#146EBE] px-4 py-2.5 text-sm font-semibold">
              <ArrowLeft className="w-4 h-4" /> <span className="hidden sm:inline">{tx({ vi: 'Bài trước:', en: 'Previous:', zh: '上一课：' })}</span> {tx(prev.title)}
            </button>
          ) : (
            <span />
          )}
          {next ? (
            <button type="button" onClick={() => navigate(`${BASE}${next.slug}/`)} className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-[#146EBE] hover:bg-[#0f5a9c] text-white px-4 py-2.5 text-sm font-bold">
              <span className="hidden sm:inline">{tx({ vi: 'Bài tiếp:', en: 'Next:', zh: '下一课：' })}</span> {tx(next.title)} <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <Link to={BASE} className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 text-sm font-bold">
              <Award className="w-4 h-4" /> {tx({ vi: 'Xem tổng kết', en: 'See your summary', zh: '查看总结' })}
            </Link>
          )}
        </div>
        <Sources hist={hist} />
        {toast}
      </div>
    );
  }

  const nextMod = MACRO_MODULES.find((m) => !done.has(m.id)) ?? MACRO_MODULES[0];
  const totalMin = MACRO_MODULES.reduce((s, m) => s + m.minutes, 0);
  const all = done.size >= MACRO_MODULES.length;
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <section className={`${HERO} p-5 sm:p-7 space-y-4`}>
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/learn-and-earn/" className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[11px] font-bold">
            <ArrowLeft className="w-3.5 h-3.5" /> {tx({ vi: 'Trung tâm Mô phỏng', en: 'Sim Hub', zh: '模拟中心' })}
          </Link>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-400/20 border border-emerald-200/30 text-[10px] font-bold text-emerald-100">
            <ShieldCheck className="w-3 h-3" /> {tx({ vi: 'Không dùng tiền thật · dữ liệu thị trường thật', en: 'No real money · real market data', zh: '不用真钱 · 真实市场数据' })}
          </span>
          <span className="ml-auto inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 text-[11px] font-bold text-amber-300 tabular-nums">
            <Coins className="w-3.5 h-3.5" /> {points} VNE
          </span>
        </div>
        <h1 className="font-serif text-2xl sm:text-4xl font-bold leading-tight">
          {tx({ vi: 'Phòng Định lượng & Danh mục Vĩ mô: quản lý danh mục như quỹ đầu tư, trên dữ liệu thật', en: 'Quantitative Macro Portfolio Lab: manage a portfolio like a fund, on real data', zh: '量化宏观投资组合实验室：像基金一样管理组合，基于真实数据' })}
        </h1>
        <p className="text-sm sm:text-base text-emerald-50/90 max-w-3xl">
          {tx({
            vi: `7 bài thực hành, khoảng ${totalMin} phút, trên giá thật của VN-Index, S&P 500, vàng, Bitcoin, USD và tiết kiệm, tất cả quy về đồng Việt Nam. Từ lợi suất và tương quan, biên hiệu quả Markowitz, ngang bằng rủi ro và Kelly, VaR theo chuẩn Basel, Monte Carlo cho kế hoạch tích sản, đến phát lại COVID-19 và năm 2022 lên chính danh mục của bạn.`,
            en: `7 hands-on lessons, about ${totalMin} minutes, on real prices of the VN-Index, S&P 500, gold, Bitcoin, USD and deposits, all in Vietnamese dong. From returns and correlation, the Markowitz frontier, risk parity and Kelly, Basel-style VaR and Monte Carlo saving plans to replaying COVID-19 and 2022 on your own portfolio.`,
            zh: `7 个动手实验，约 ${totalMin} 分钟，基于 VN 指数、标普 500、黄金、比特币、美元与存款的真实价格，全部折合越南盾。从收益与相关性、马科维茨有效前沿、风险平价与凯利公式、巴塞尔式 VaR、蒙特卡洛储蓄计划，到把新冠疫情和 2022 年重放到你的组合上。`,
          })}
        </p>
        <div className="grid sm:grid-cols-[1fr_auto] gap-4 items-end max-w-3xl">
          <ProgressBar done={done.size} total={MACRO_MODULES.length} />
          <Link to={`${BASE}${nextMod.slug}/`} className="inline-flex items-center justify-center gap-2 rounded-xl bg-white text-[#065F46] hover:bg-emerald-50 font-bold text-sm px-5 py-2.5">
            {done.size === 0
              ? tx({ vi: 'Bắt đầu học', en: 'Start learning', zh: '开始学习' })
              : all
                ? tx({ vi: 'Ôn lại từ đầu', en: 'Review from the start', zh: '从头复习' })
                : tx({ vi: `Học tiếp bài ${moduleIndex(nextMod.id) + 1}`, en: `Continue with lesson ${moduleIndex(nextMod.id) + 1}`, zh: `继续第 ${moduleIndex(nextMod.id) + 1} 课` })}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <LiveStrip bundle={bundle} wsLive={wsLive} hist={hist} depRate={liveDepRate} />

      {all && (
        <div className="rounded-2xl border-2 border-amber-300 bg-amber-50 dark:bg-amber-950/30 p-4 flex flex-wrap items-center gap-3">
          <Award className="w-8 h-8 text-amber-500" />
          <div className="flex-1 min-w-[12rem]">
            <p className="font-bold">{tx({ vi: 'Chúc mừng! Bạn đã hoàn thành cả 7 bài quản lý danh mục.', en: 'Congratulations! You have finished all 7 portfolio lessons.', zh: '恭喜！你已完成全部 7 节投资组合课程。' })}</p>
            <p className="text-xs text-ink-600 dark:text-ink-400">{tx({ vi: 'Áp dụng vào các sàn mô phỏng với dữ liệu thật.', en: 'Put it to work on the simulated exchanges with real data.', zh: '到使用真实数据的模拟交易所实践吧。' })}</p>
          </div>
          <Link to="/mo-phong/san-chung-khoan/" className="text-xs font-bold text-[#146EBE]">
            {tx({ vi: 'Sàn Chứng khoán mô phỏng', en: 'Stock exchange sim', zh: '股票模拟交易所' })} →
          </Link>
          <Link to="/mo-phong/san-ngoai-hoi/" className="text-xs font-bold text-[#146EBE]">
            {tx({ vi: 'Sàn Ngoại hối mô phỏng', en: 'Forex exchange sim', zh: '外汇模拟交易所' })} →
          </Link>
        </div>
      )}

      <div className="space-y-3">
        {portfolioPanel(true)}
        {windowBar}
        <ProfileCard ctx={ctx} />
      </div>

      <section className="space-y-3" aria-labelledby="macro-path">
        <div className="flex flex-wrap items-center gap-2">
          <h2 id="macro-path" className="font-bold text-lg inline-flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#146EBE]" /> {tx({ vi: 'Lộ trình 7 bài', en: 'The 7-lesson path', zh: '7 课学习路线' })}
          </h2>
          {done.size > 0 && (
            <button type="button" onClick={reset} className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold text-ink-500 hover:text-red-600">
              <RotateCcw className="w-3.5 h-3.5" /> {tx({ vi: 'Xóa tiến độ', en: 'Clear progress', zh: '清除进度' })}
            </button>
          )}
        </div>
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-2.5">
          {MACRO_MODULES.map((m, i) => (
            <ModuleCard key={m.id} m={m} index={i} done={done.has(m.id)} />
          ))}
        </div>
      </section>

      <PaperTrades notify={notify} />
      <Faq />
      <Sources hist={hist} />
      {toast}
    </div>
  );
};

export default MacroLabPage;
