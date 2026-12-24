/**
 * Phòng Thí nghiệm DeFi (/mo-phong/defi-lab/).
 * - /mo-phong/defi-lab/            : tổng quan, lộ trình 6 bài, dữ liệu thị trường thật, FAQ
 * - /mo-phong/defi-lab/<slug-bài>/ : từng bài thực hành (AMM, LP, cho vay, staking, khủng hoảng, MEV)
 * Tiến độ học lưu trên trình duyệt (localStorage). Mỗi bài có Cố vấn rủi ro AI dùng khóa AI cá nhân (BYOK).
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  Award,
  BookOpen,
  Bot,
  CheckCircle2,
  ChevronDown,
  Coins,
  Droplets,
  Flame,
  Landmark,
  Layers,
  Loader2,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import { useTranslation } from '../../core/i18n/index.ts';
import { tx } from '../../core/i18n/i18nService.ts';
import { useSEO } from '../../core/seo/useSEO.ts';
import { callUserAI } from '../ai/userAIService.ts';
import { LabReport, type LabAdvice } from './report/LabReport.tsx';
import { getPointsState, POINTS_UPDATED_EVENT, recordLearningActivity } from '../game/vneGameService.ts';
import { DEFI_DISCLAIMER, DEFI_FAQ, DEFI_MODULES, moduleBySlug, moduleIndex, type DefiModuleId, type DefiModuleMeta } from './defi/defiLabContent.ts';
import { fmtNum, fmtPct, fmtUsd, fmtUsdCompact, LiveBadge } from './defi/defiLabUi.tsx';
import { AmmModule, LpModule, type ModuleProps } from './defi/modulesAmm.tsx';
import { LendingModule } from './defi/moduleLending.tsx';
import { StakingModule } from './defi/moduleStaking.tsx';
import { CrisisModule, MevModule } from './defi/modulesRisk.tsx';
import { pickLendingPools, pickLpPools, projectLabel, useDefiLive, type DefiLive } from './defi/useDefiLive.ts';

const BASE = '/mo-phong/defi-lab/';
const PROGRESS_KEY = 'vne_defi_lab_progress_v1';

const MODULE_ICONS: Record<DefiModuleId, React.ComponentType<{ className?: string }>> = {
  amm: ArrowLeftRight,
  lp: Droplets,
  lending: Landmark,
  staking: Layers,
  crisis: Flame,
  mev: Zap,
};

const MODULE_COMPONENTS: Record<DefiModuleId, React.FC<ModuleProps>> = {
  amm: AmmModule,
  lp: LpModule,
  lending: LendingModule,
  staking: StakingModule,
  crisis: CrisisModule,
  mev: MevModule,
};

function useProgress() {
  const [done, setDone] = useState<Set<DefiModuleId>>(() => {
    try {
      const raw = localStorage.getItem(PROGRESS_KEY);
      const arr = raw ? (JSON.parse(raw) as string[]) : [];
      return new Set(arr.filter((id): id is DefiModuleId => DEFI_MODULES.some((m) => m.id === id)));
    } catch {
      return new Set();
    }
  });
  const save = (next: Set<DefiModuleId>) => {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify([...next]));
    } catch {
      // bỏ qua lỗi bộ nhớ
    }
  };
  const mark = useCallback((id: DefiModuleId) => {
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

const ProgressBar: React.FC<{ done: number; total: number }> = ({ done, total }) => (
  <div className="space-y-1">
    <div className="flex justify-between text-[11px] font-semibold text-sky-100">
      <span>{tx({ vi: 'Tiến độ của bạn', en: 'Your progress', zh: '你的进度' })}</span>
      <span className="tabular-nums">
        {done}/{total} {tx({ vi: 'bài', en: 'lessons', zh: '课' })}
      </span>
    </div>
    <div className="h-2 rounded-full overflow-hidden bg-white/20">
      <div className="h-full rounded-full bg-emerald-400 transition-all" style={{ width: `${(done / total) * 100}%` }} />
    </div>
  </div>
);

const LiveStrip: React.FC<{ live: DefiLive }> = ({ live }) => {
  const chg = (v: number | null) => (v === null ? null : <span className={v >= 0 ? 'text-emerald-300' : 'text-rose-300'}>{fmtPct(v, 2, true)}</span>);
  return (
    <div className="rounded-xl bg-ink-950 text-paper-50 px-4 py-2.5 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs tabular-nums">
      <span className="inline-flex items-center gap-1.5 font-bold">
        <span className={`w-2 h-2 rounded-full ${live.wsLive ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
        {tx({ vi: 'THỊ TRƯỜNG THẬT', en: 'LIVE MARKET', zh: '实时市场' })}
      </span>
      <span>
        BTC <strong>{fmtUsd(live.prices.BTC, 0)}</strong> {chg(live.changes.BTC)}
      </span>
      <span>
        ETH <strong>{fmtUsd(live.prices.ETH, 0)}</strong> {chg(live.changes.ETH)}
      </span>
      <span>
        ADA <strong>{fmtUsd(live.prices.ADA, 4)}</strong> {chg(live.changes.ADA)}
      </span>
      {live.totalTvlUsd > 0 && (
        <span>
          {tx({ vi: 'TVL DeFi', en: 'DeFi TVL', zh: 'DeFi 总锁仓' })} <strong className="text-emerald-300">{fmtUsdCompact(live.totalTvlUsd)}</strong>
        </span>
      )}
      <span>
        Gas <strong>{fmtNum(live.gwei, 2)} gwei</strong>
        {!live.gasLive && <span className="text-ink-400"> ({tx({ vi: 'mặc định', en: 'default', zh: '默认' })})</span>}
      </span>
      <Link to="/thi-truong/defi-onchain/" className="ml-auto text-sky-300 hover:underline font-semibold">
        {tx({ vi: 'Bảng DeFi & On-chain →', en: 'DeFi & On-chain board →', zh: 'DeFi 与链上看板 →' })}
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
      const prompt = `You are a senior DeFi risk strategist teaching university students. Reply in ${lang}, under 220 words, plain text with short numbered points.
Lesson: ${moduleTitle}.
The student's current simulation (numbers from the VNEconomics DeFi Lab):
${summary || '(no data yet)'}
1) Explain in one or two sentences what these numbers mean.
2) Name the single biggest risk in this setup.
3) Give 3 concrete, practical actions to reduce that risk.
Do not give investment advice about specific tokens.`;
      const text = await callUserAI({ prompt });
      setAdvice(text);
      onAdvice({ text, summary });
    } catch (e) {
      setErr(e instanceof Error ? e.message : tx({ vi: 'Hãy kết nối khóa AI cá nhân tại Trợ lý AI để dùng Cố vấn rủi ro.', en: 'Connect your personal AI key in the AI Lab to use the Risk Advisor.', zh: '请在 AI 实验室连接个人 AI 密钥以使用风险顾问。' }));
    } finally {
      setBusy(false);
    }
  };
  return (
    <section className="rounded-2xl border border-violet-200 dark:border-violet-900 bg-violet-50/60 dark:bg-violet-950/20 p-4 sm:p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-base font-bold inline-flex items-center gap-2">
            <Bot className="w-5 h-5 text-violet-600" /> {tx({ vi: 'Cố vấn rủi ro AI cho bài này', en: 'AI risk advisor for this lesson', zh: '本课 AI 风险顾问' })}
          </h2>
          <p className="text-xs text-ink-600 dark:text-ink-400">
            {tx({ vi: 'Gửi đúng các con số bạn đang thử cho AI phân tích, bằng khóa AI cá nhân của bạn (BYOK).', en: 'Sends the exact numbers you are trying to an AI for analysis, using your own AI key (BYOK).', zh: '用你自己的 AI 密钥（BYOK），把你正在尝试的数字发送给 AI 分析。' })}
          </p>
        </div>
        <button type="button" onClick={ask} disabled={busy} className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 hover:bg-violet-700 disabled:opacity-60 text-white text-xs font-bold px-4 py-2.5">
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          {tx({ vi: 'Phân tích cấu hình của tôi', en: 'Analyse my setup', zh: '分析我的配置' })}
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
    <section className="space-y-2" aria-labelledby="defi-faq">
      <h2 id="defi-faq" className="font-bold text-lg">
        {tx({ vi: 'Câu hỏi thường gặp', en: 'Frequently asked questions', zh: '常见问题' })}
      </h2>
      {DEFI_FAQ.map((f, i) => (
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
    {tx(DEFI_DISCLAIMER)} {tx({ vi: 'Công thức:', en: 'Formulas:', zh: '公式：' })}{' '}
    <a href="https://docs.uniswap.org/contracts/v2/concepts/protocol-overview/how-uniswap-works" target="_blank" rel="noopener noreferrer" className="underline">
      Uniswap v2
    </a>
    {', '}
    <a href="https://app.uniswap.org/whitepaper-v3.pdf" target="_blank" rel="noopener noreferrer" className="underline">
      Uniswap v3 whitepaper
    </a>
    {', '}
    <a href="https://docs.curve.finance/references/whitepapers/stableswap/" target="_blank" rel="noopener noreferrer" className="underline">
      Curve StableSwap
    </a>
    {', '}
    <a href="https://aave.com/docs" target="_blank" rel="noopener noreferrer" className="underline">
      Aave v3
    </a>
    . {tx({ vi: 'Dữ liệu: Binance, DefiLlama, Ethereum RPC.', en: 'Data: Binance, DefiLlama, Ethereum RPC.', zh: '数据：Binance、DefiLlama、以太坊 RPC。' })}
  </p>
);

const ModuleCard: React.FC<{ m: DefiModuleMeta; index: number; done: boolean }> = ({ m, index, done }) => {
  const Icon = MODULE_ICONS[m.id];
  return (
    <Link
      to={`${BASE}${m.slug}/`}
      className={`group rounded-xl border p-3.5 flex gap-3 items-start transition-colors hover:border-[#146EBE] ${done ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/20' : 'border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950'}`}
    >
      <span className={`shrink-0 w-10 h-10 rounded-lg flex items-center justify-center ${done ? 'bg-emerald-500 text-white' : 'bg-violet-100 dark:bg-violet-950 text-violet-700 dark:text-violet-300'}`}>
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

/* ─────────────── Tổng quan ─────────────── */

const MarketSnapshot: React.FC<{ live: DefiLive }> = ({ live }) => {
  const lp = [...pickLpPools(live.yields, 'ETH'), ...pickLpPools(live.yields, 'BTC')].sort((a, b) => b.tvl - a.tvl).slice(0, 5);
  const lend = pickLendingPools(live.yields, 5);
  const top = live.topProtocols.slice(0, 5);
  if (!lp.length && !lend.length && !top.length) return null;
  const Table: React.FC<{ title: string; rows: { k: string; a: string; b: string }[]; hb: string }> = ({ title, rows, hb }) => (
    <div className="rounded-xl border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 p-3 space-y-2">
      <h3 className="text-sm font-bold">{title}</h3>
      <table className="w-full text-xs tabular-nums">
        <thead>
          <tr className="text-ink-500 text-left">
            <th className="py-1 font-semibold" />
            <th className="py-1 text-right font-semibold">TVL</th>
            <th className="py-1 text-right font-semibold">{hb}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-t border-paper-100 dark:border-ink-900">
              <td className="py-1.5 pr-2 truncate max-w-[12rem]">{r.k}</td>
              <td className="py-1.5 text-right">{r.a}</td>
              <td className="py-1.5 text-right font-bold">{r.b}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
  return (
    <section className="space-y-3" aria-labelledby="defi-market">
      <div className="flex flex-wrap items-center gap-2">
        <h2 id="defi-market" className="font-bold text-lg">
          {tx({ vi: 'Thị trường DeFi hôm nay', en: 'DeFi market today', zh: '今日 DeFi 市场' })}
        </h2>
        <LiveBadge live={Boolean(live.yields || top.length)} />
      </div>
      <div className="grid md:grid-cols-3 gap-3">
        {top.length > 0 && <Table title={tx({ vi: 'Giao thức lớn nhất', en: 'Largest protocols', zh: '最大协议' })} hb={tx({ vi: '7 ngày', en: '7d', zh: '7 天' })} rows={top.map((p) => ({ k: `${p.name} · ${p.category}`, a: fmtUsdCompact(p.tvl), b: fmtPct(p.change7d, 1, true) }))} />}
        {lp.length > 0 && <Table title={tx({ vi: 'Bể LP lớn (bài 2)', en: 'Big LP pools (lesson 2)', zh: '大型流动性池（第 2 课）' })} hb={tx({ vi: 'APY phí', en: 'Fee APY', zh: '手续费 APY' })} rows={lp.map((p) => ({ k: `${projectLabel(p.project)} ${p.symbol} ${p.meta}`, a: fmtUsdCompact(p.tvl), b: fmtPct(p.apyBase ?? 0, 1) }))} />}
        {lend.length > 0 && <Table title={tx({ vi: 'Lãi gửi stablecoin (bài 3)', en: 'Stablecoin supply rates (lesson 3)', zh: '稳定币存款利率（第 3 课）' })} hb="APY" rows={lend.map((p) => ({ k: `${projectLabel(p.project)} ${p.symbol} · ${p.chain}`, a: fmtUsdCompact(p.tvl), b: fmtPct(p.apy ?? 0, 2) }))} />}
      </div>
      <p className="text-[10px] text-ink-500">DefiLlama · {live.yields?.updatedAt ? new Date(live.yields.updatedAt).toLocaleString(tx({ vi: 'vi-VN', en: 'en-US', zh: 'zh-CN' })) : ''}</p>
    </section>
  );
};

const Overview: React.FC<{ done: Set<DefiModuleId>; onReset: () => void; live: DefiLive; points: number }> = ({ done, onReset, live, points }) => {
  const next = DEFI_MODULES.find((m) => !done.has(m.id)) ?? DEFI_MODULES[0];
  const totalMin = DEFI_MODULES.reduce((s, m) => s + m.minutes, 0);
  const all = done.size >= DEFI_MODULES.length;
  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-gradient-to-r from-[#0F172A] via-[#31105E] to-[#146EBE] text-white p-5 sm:p-7 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/learn-and-earn/" className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[11px] font-bold">
            <ArrowLeft className="w-3.5 h-3.5" /> {tx({ vi: 'Trung tâm Mô phỏng', en: 'Sim Hub', zh: '模拟中心' })}
          </Link>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-300/30 text-[10px] font-bold text-emerald-200">
            <ShieldCheck className="w-3 h-3" /> {tx({ vi: 'Không dùng tiền thật · dữ liệu thị trường thật', en: 'No real money · real market data', zh: '不用真钱 · 真实市场数据' })}
          </span>
          <span className="ml-auto inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 text-[11px] font-bold text-amber-300 tabular-nums">
            <Coins className="w-3.5 h-3.5" /> {points} VNE
          </span>
        </div>
        <h1 className="font-serif text-2xl sm:text-4xl font-bold leading-tight">
          {tx({ vi: 'Phòng Thí nghiệm DeFi: hiểu tài chính phi tập trung bằng cách tự tay thử', en: 'DeFi Lab: learn decentralized finance by doing', zh: 'DeFi 实验室：亲手体验去中心化金融' })}
        </h1>
        <p className="text-sm sm:text-base text-sky-100/90 max-w-3xl">
          {tx({
            vi: `6 bài thực hành, khoảng ${totalMin} phút: sàn AMM và Curve, cung cấp thanh khoản Uniswap v3, vay thế chấp và thanh lý kiểu Aave, staking và lãi kép, phát lại 5 cuộc khủng hoảng có thật, MEV và flash loan. Công thức theo tài liệu gốc của giao thức, số liệu lấy từ Binance và DefiLlama.`,
            en: `6 hands-on lessons, about ${totalMin} minutes: AMMs and Curve, Uniswap v3 liquidity, Aave-style borrowing and liquidation, staking and compounding, a replay of five real crises, MEV and flash loans. Formulas follow the protocols' own documentation, with data from Binance and DefiLlama.`,
            zh: `6 个动手实验，约 ${totalMin} 分钟：AMM 与 Curve、Uniswap v3 流动性、Aave 式抵押借款与清算、质押与复利、5 次真实危机重放、MEV 与闪电贷。公式依据各协议原始文档，数据来自 Binance 和 DefiLlama。`,
          })}
        </p>
        <div className="grid sm:grid-cols-[1fr_auto] gap-4 items-end max-w-3xl">
          <ProgressBar done={done.size} total={DEFI_MODULES.length} />
          <Link to={`${BASE}${next.slug}/`} className="inline-flex items-center justify-center gap-2 rounded-xl bg-white text-[#31105E] hover:bg-sky-50 font-bold text-sm px-5 py-2.5">
            {done.size === 0
              ? tx({ vi: 'Bắt đầu học', en: 'Start learning', zh: '开始学习' })
              : all
                ? tx({ vi: 'Ôn lại từ đầu', en: 'Review from the start', zh: '从头复习' })
                : tx({ vi: `Học tiếp bài ${moduleIndex(next.id) + 1}`, en: `Continue with lesson ${moduleIndex(next.id) + 1}`, zh: `继续第 ${moduleIndex(next.id) + 1} 课` })}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <LiveStrip live={live} />

      {all && (
        <div className="rounded-2xl border-2 border-amber-300 bg-amber-50 dark:bg-amber-950/30 p-4 flex flex-wrap items-center gap-3">
          <Award className="w-8 h-8 text-amber-500" />
          <div className="flex-1 min-w-[12rem]">
            <p className="font-bold">{tx({ vi: 'Chúc mừng! Bạn đã hoàn thành cả 6 bài DeFi.', en: 'Congratulations! You have finished all 6 DeFi lessons.', zh: '恭喜！你已完成全部 6 节 DeFi 课程。' })}</p>
            <p className="text-xs text-ink-600 dark:text-ink-400">{tx({ vi: 'Thử giao dịch trên các sàn mô phỏng với dữ liệu thật.', en: 'Try trading on the simulated exchanges with real data.', zh: '去模拟交易所用真实数据试试交易。' })}</p>
          </div>
          <Link to="/mo-phong/san-crypto/" className="text-xs font-bold text-[#146EBE]">
            {tx({ vi: 'Sàn Crypto mô phỏng', en: 'Crypto exchange sim', zh: '加密货币模拟交易所' })} →
          </Link>
          <Link to="/mo-phong/blockchain/" className="text-xs font-bold text-[#146EBE]">
            {tx({ vi: 'Mô phỏng Blockchain', en: 'Blockchain Simulator', zh: '区块链模拟器' })} →
          </Link>
        </div>
      )}

      <section className="space-y-3" aria-labelledby="defi-path">
        <div className="flex flex-wrap items-center gap-2">
          <h2 id="defi-path" className="font-bold text-lg inline-flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#146EBE]" /> {tx({ vi: 'Lộ trình 6 bài', en: 'The 6-lesson path', zh: '6 课学习路线' })}
          </h2>
          {done.size > 0 && (
            <button type="button" onClick={onReset} className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold text-ink-500 hover:text-red-600">
              <RotateCcw className="w-3.5 h-3.5" /> {tx({ vi: 'Xóa tiến độ', en: 'Clear progress', zh: '清除进度' })}
            </button>
          )}
        </div>
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-2.5">
          {DEFI_MODULES.map((m, i) => (
            <ModuleCard key={m.id} m={m} index={i} done={done.has(m.id)} />
          ))}
        </div>
      </section>

      <MarketSnapshot live={live} />
      <Faq />
      <Sources />
    </div>
  );
};

/* ─────────────── Trang một bài ─────────────── */

const ModuleView: React.FC<{ m: DefiModuleMeta; done: Set<DefiModuleId>; mark: (id: DefiModuleId) => void; live: DefiLive; points: number }> = ({ m, done, mark, live, points }) => {
  const navigate = useNavigate();
  const idx = moduleIndex(m.id);
  const prev = DEFI_MODULES[idx - 1];
  const next = DEFI_MODULES[idx + 1];
  const Body = MODULE_COMPONENTS[m.id];
  const [summary, setSummary] = useState('');
  const [advice, setAdvice] = useState<LabAdvice | null>(null);
  const onPass = useCallback(() => mark(m.id), [mark, m.id]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    setSummary('');
    setAdvice(null);
  }, [m.id]);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-gradient-to-r from-[#0F172A] via-[#31105E] to-[#146EBE] text-white p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <Link to={BASE} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 font-bold">
            <ArrowLeft className="w-3.5 h-3.5" /> {tx({ vi: 'Phòng Thí nghiệm DeFi', en: 'DeFi Lab', zh: 'DeFi 实验室' })}
          </Link>
          <span className="text-sky-100/80">
            {tx({ vi: 'Bài', en: 'Lesson', zh: '第' })} {idx + 1}/{DEFI_MODULES.length}
            {tx({ vi: '', en: '', zh: ' 课' })} · {m.minutes} {tx({ vi: 'phút', en: 'min', zh: '分钟' })}
          </span>
          <span className="ml-auto inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/10 font-bold text-amber-300 tabular-nums">
            <Coins className="w-3.5 h-3.5" /> {points} VNE
          </span>
        </div>
        <h1 className="font-serif text-xl sm:text-3xl font-bold leading-tight">{tx(m.title)}</h1>
        <p className="text-sm text-sky-100/90 max-w-3xl">{tx(m.summary)}</p>
        <ProgressBar done={done.size} total={DEFI_MODULES.length} />
        <nav aria-label={tx({ vi: 'Danh sách bài', en: 'Lesson list', zh: '课程列表' })} className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
          {DEFI_MODULES.map((x, i) => {
            const Icon = MODULE_ICONS[x.id];
            const active = x.id === m.id;
            return (
              <Link
                key={x.id}
                to={`${BASE}${x.slug}/`}
                title={tx(x.title)}
                aria-current={active ? 'page' : undefined}
                className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors ${active ? 'bg-white text-[#31105E] border-white' : done.has(x.id) ? 'bg-emerald-500/25 border-emerald-300/40 text-white' : 'bg-white/10 border-white/20 hover:bg-white/20'}`}
              >
                {done.has(x.id) && !active ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Icon className="w-3.5 h-3.5" />}
                <span className={active ? '' : 'hidden lg:inline'}>
                  {i + 1}. {tx(x.title)}
                </span>
                {!active && <span className="lg:hidden">{i + 1}</span>}
              </Link>
            );
          })}
        </nav>
      </div>

      <LiveStrip live={live} />

      <LabReport path={`${BASE}${m.slug}`.replace('/mo-phong/', '')} labName={tx({ vi: 'Phòng Thí nghiệm DeFi', en: 'DeFi Lab', zh: 'DeFi 实验室' })} lessonTitle={tx(m.title)} passed={done.has(m.id)} summary={summary} advice={advice}>
        <Body live={live} done={done.has(m.id)} onPass={onPass} onSummary={setSummary} />
      </LabReport>
      <AiAdvisor summary={summary} moduleTitle={tx(m.title)} onAdvice={setAdvice} />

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
      <Sources />
    </div>
  );
};

/* ─────────────── Trang chính ─────────────── */

export const DefiLabPage: React.FC = () => {
  useTranslation();
  const params = useParams();
  const slug = (params['*'] || '').split('/').filter(Boolean)[0];
  const mod = moduleBySlug(slug);
  const { done, mark, reset } = useProgress();
  const live = useDefiLive();
  const points = useVnePoints();
  const { refreshNetwork } = live;

  // Cập nhật phí gas mỗi phút, dừng khi tab bị ẩn.
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'hidden') return;
      refreshNetwork();
    }, 60_000);
    return () => window.clearInterval(timer);
  }, [refreshNetwork]);

  const seoTitle = mod
    ? `${tx(mod.title)}: ${tx({ vi: 'bài', en: 'lesson', zh: '第' })} ${moduleIndex(mod.id) + 1}${tx({ vi: '', en: '', zh: ' 课' })} ${tx({ vi: 'Phòng Thí nghiệm DeFi | VNEconomics', en: 'DeFi Lab | VNEconomics', zh: 'DeFi 实验室 | VNEconomics' })}`
    : tx({ vi: 'Phòng Thí nghiệm DeFi: AMM, Uniswap v3, cho vay Aave, thanh lý, khủng hoảng, MEV | VNEconomics', en: 'DeFi Lab: AMMs, Uniswap v3, Aave lending, liquidation, crises and MEV | VNEconomics', zh: 'DeFi 实验室：AMM、Uniswap v3、Aave 借贷、清算、危机与 MEV | VNEconomics' });
  const seoDesc = mod
    ? `${tx(mod.summary)} ${tx({ vi: 'Mô phỏng tương tác với dữ liệu thật, có câu hỏi kiểm tra, miễn phí.', en: 'Interactive simulation with real data and a quick check, free.', zh: '使用真实数据的互动模拟，附测验，免费。' })}`
    : tx({
        vi: '6 bài thực hành DeFi trên trình duyệt: AMM x·y=k và Curve StableSwap, tổn thất tạm thời và Uniswap v3, lãi suất gấp khúc và thanh lý Aave, staking và lãi kép, phát lại Black Thursday, Terra, Celsius, FTX, USDC, MEV sandwich và flash loan. Dữ liệu Binance và DefiLlama.',
        en: '6 hands-on DeFi lessons in your browser: x·y=k AMMs and Curve StableSwap, impermanent loss and Uniswap v3, kinked rates and Aave liquidation, staking and compounding, replays of Black Thursday, Terra, Celsius, FTX and USDC, MEV sandwiches and flash loans. Binance and DefiLlama data.',
        zh: '6 个浏览器内 DeFi 实验：x·y=k AMM 与 Curve StableSwap、无常损失与 Uniswap v3、拐点利率与 Aave 清算、质押与复利、重放黑色星期四、Terra、Celsius、FTX 与 USDC 事件、MEV 三明治与闪电贷。数据来自 Binance 和 DefiLlama。',
      });
  const canonical = mod ? `${BASE}${mod.slug}/` : BASE;

  const jsonLd = useMemo(() => {
    const url = `https://vneconomics.com${BASE}`;
    const courseName = tx({ vi: 'Phòng Thí nghiệm DeFi', en: 'DeFi Lab', zh: 'DeFi 实验室' });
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
          inLanguage: tx({ vi: 'vi', en: 'en', zh: 'zh' }),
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
        inLanguage: tx({ vi: 'vi', en: 'en', zh: 'zh' }),
        provider: { '@type': 'Organization', name: 'VNEconomics', url: 'https://vneconomics.com/' },
        hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'online', courseWorkload: `PT${DEFI_MODULES.reduce((s, m) => s + m.minutes, 0)}M` },
        syllabusSections: DEFI_MODULES.map((m) => ({ '@type': 'Syllabus', name: tx(m.title), description: tx(m.summary), url: `${url}${m.slug}/` })),
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: DEFI_FAQ.map((f) => ({ '@type': 'Question', name: tx(f.q), acceptedAnswer: { '@type': 'Answer', text: tx(f.a) } })),
      },
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mod?.id, seoDesc]);

  useSEO({ title: seoTitle, description: seoDesc, canonicalPath: canonical, jsonLd });

  if (slug && !mod) return <Navigate to={BASE} replace />;

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
      {mod ? <ModuleView m={mod} done={done} mark={mark} live={live} points={points} /> : <Overview done={done} onReset={reset} live={live} points={points} />}
    </div>
  );
};

export default DefiLabPage;
