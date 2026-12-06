import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowLeft,
  Award,
  BarChart3,
  BookOpen,
  Bot,
  CheckCircle2,
  Coins,
  Flame,
  FlaskConical,
  History,
  Layers,
  Loader2,
  Megaphone,
  PieChart,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { useTranslation } from '../../core/i18n/index.ts';
import { useSEO } from '../../core/seo/useSEO.ts';
import { callUserAI } from '../ai/userAIService.ts';
import {
  claimPracticePoints,
  getPointsState,
  POINTS_UPDATED_EVENT,
  spendVnePoints,
} from '../game/vneGameService.ts';
import {
  computeAbTestStatistics,
  computeMultiTouchAttribution,
  computeUnitEconomicsCohort,
  generateChannelSaturationCurve,
  INDUSTRY_PRESETS,
  MARKETING_CHANNELS,
  MARKETING_CRISIS_SCENARIOS,
  optimizeBudgetMarginalRoas,
  runFourWeekCampaignSprint,
  simulateMmmPortfolio,
  type CampaignSprintResult,
  type IndustryPresetId,
  type MarketingChannelId,
  type MarketingCrisisId,
} from './marketingModelsService.ts';
import { SIM_MENU_ITEMS } from './simLabsService.ts';
import { tx } from '../../core/i18n/i18nService.ts';

type MarketingTabId = 'mmm' | 'unit' | 'ab_mta' | 'stress';

interface SprintHistoryEntry {
  id: string;
  industryName: string;
  crisisName: string;
  totalSpendM: number;
  totalRevenueM: number;
  totalProfitM: number;
  avgPoas: number;
  ltvCac: number;
  passed: boolean;
  rewardVne: number;
  createdAt: string;
}

const KEY_SPRINT_HISTORY = 'vne_marketing_sprint_history_v1';
const SPRINT_ENTRY_COST_VNE = 15;
const SPRINT_WIN_REWARD_VNE = 25;
const DAILY_SPRINT_REWARD_CAP = 3;

function readSprintHistory(): SprintHistoryEntry[] {
  try {
    const raw = localStorage.getItem(KEY_SPRINT_HISTORY);
    return raw ? (JSON.parse(raw) as SprintHistoryEntry[]) : [];
  } catch {
    return [];
  }
}

export const MarketingSimPage: React.FC = () => {
  const { isEn } = useTranslation();
  const meta = SIM_MENU_ITEMS.find((m) => m.slug === 'marketing-sim') || SIM_MENU_ITEMS[10];

  useSEO({
    title: tx({ vi: "Phòng Thí nghiệm Kinh tế lượng Digital Marketing & Đấu trường CMO | VNEconomics", en: "Digital Marketing Econometrics & CMO Arena (MMM, LTV:CAC, A/B, Shapley) | VNEconomics", zh: "数字营销计量经济学与 CMO 竞技场 (MMM, LTV:CAC, A/B, Shapley) | VNEconomics" }),
    description: isEn ? meta.descEn : meta.descVi,
    canonicalPath: '/mo-phong/marketing-sim/',
  });

  const [activeTab, setActiveTab] = useState<MarketingTabId>('mmm');
  const [points, setPoints] = useState(() => getPointsState().totalPoints);
  const [notice, setNotice] = useState<{ ok: boolean; msg: string } | null>(null);

  // Industry & Budget State
  const [industryId, setIndustryId] = useState<IndustryPresetId>('d2c_beauty');
  const activeIndustry = useMemo(
    () => INDUSTRY_PRESETS.find((p) => p.id === industryId) || INDUSTRY_PRESETS[0],
    [industryId],
  );

  const [totalBudgetM, setTotalBudgetM] = useState(120); // Million VND / month
  const [weights, setWeights] = useState<Record<MarketingChannelId, number>>(
    INDUSTRY_PRESETS[0].recommendedWeights,
  );
  const [selectedCurveChannel, setSelectedCurveChannel] = useState<MarketingChannelId>('paid_social');

  // Unit Economics & Pricing State
  const [cogsPct, setCogsPct] = useState(INDUSTRY_PRESETS[0].cogsPct);
  const [voucherPct, setVoucherPct] = useState(10);
  const [monthlyRetentionPct, setMonthlyRetentionPct] = useState(INDUSTRY_PRESETS[0].defaultRetentionPct);

  // Crisis Scenario State
  const [crisisId, setCrisisId] = useState<MarketingCrisisId>('baseline');
  const activeCrisis = useMemo(
    () => MARKETING_CRISIS_SCENARIOS.find((c) => c.id === crisisId) || MARKETING_CRISIS_SCENARIOS[0],
    [crisisId],
  );

  // A/B Testing State
  const [visitorsA, setVisitorsA] = useState(4000);
  const [visitorsB, setVisitorsB] = useState(4000);
  const [baseCvrPct, setBaseCvrPct] = useState(2.4);
  const [liftRelativePct, setLiftRelativePct] = useState(18);

  // 4-Week Campaign Sprint State
  const [sprintResult, setSprintResult] = useState<CampaignSprintResult | null>(null);
  const [sprintHistory, setSprintHistory] = useState<SprintHistoryEntry[]>(() => readSprintHistory());

  // AI Marketing Strategist (Personal AI Key)
  const [aiAdvice, setAiAdvice] = useState('');
  const [aiBusy, setAiBusy] = useState(false);

  useEffect(() => {
    const syncPts = () => setPoints(getPointsState().totalPoints);
    window.addEventListener(POINTS_UPDATED_EVENT, syncPts);
    return () => window.removeEventListener(POINTS_UPDATED_EVENT, syncPts);
  }, []);

  const refreshPoints = (ok: boolean, msg: string) => {
    setPoints(getPointsState().totalPoints);
    setNotice({ ok, msg });
  };

  const handleSelectIndustry = (preset: (typeof INDUSTRY_PRESETS)[number]) => {
    setIndustryId(preset.id);
    setWeights({ ...preset.recommendedWeights });
    setCogsPct(preset.cogsPct);
    setMonthlyRetentionPct(preset.defaultRetentionPct);
  };

  // Core Quantitative Computations
  const mmmSim = useMemo(
    () =>
      simulateMmmPortfolio({
        totalBudgetM,
        weights,
        industry: activeIndustry,
        crisis: activeCrisis,
        cogsPct,
        voucherPct,
      }),
    [totalBudgetM, weights, activeIndustry, activeCrisis, cogsPct, voucherPct],
  );

  const saturationCurvePts = useMemo(
    () =>
      generateChannelSaturationCurve({
        channelId: selectedCurveChannel,
        maxSpendM: Math.max(80, totalBudgetM * 0.8),
        industry: activeIndustry,
        crisis: activeCrisis,
      }),
    [selectedCurveChannel, totalBudgetM, activeIndustry, activeCrisis],
  );

  const unitEconomics = useMemo(
    () =>
      computeUnitEconomicsCohort({
        aovVnd: activeIndustry.aovVnd * activeCrisis.aovMultiplier,
        cogsPct,
        voucherPct,
        monthlyRetentionPct,
        cacVnd: mmmSim.blendedCacVnd,
        blendedRoas: mmmSim.blendedRoas,
        blendedPoas: mmmSim.blendedPoas,
      }),
    [activeIndustry, activeCrisis, cogsPct, voucherPct, monthlyRetentionPct, mmmSim],
  );

  const abStats = useMemo(
    () =>
      computeAbTestStatistics({
        visitorsA,
        visitorsB,
        baseCvrPct,
        liftRelativePct,
      }),
    [visitorsA, visitorsB, baseCvrPct, liftRelativePct],
  );

  const mtaRows = useMemo(() => computeMultiTouchAttribution(mmmSim), [mmmSim]);

  // SVG 1: Hill Saturation Curve
  const saturationSvg = useMemo(() => {
    const w = 380;
    const h = 185;
    const pad = 26;
    const maxX = Math.max(10, saturationCurvePts[saturationCurvePts.length - 1]?.spendM || 100);
    const maxY = Math.max(10, ...saturationCurvePts.map((p) => p.revenueM));

    const toSvg = (x: number, y: number) => ({
      cx: pad + (x / maxX) * (w - pad * 2),
      cy: h - pad - (y / maxY) * (h - pad * 2),
    });

    const pathD = saturationCurvePts
      .map((p, idx) => {
        const pt = toSvg(p.spendM, p.revenueM);
        return `${idx === 0 ? 'M' : 'L'}${pt.cx.toFixed(1)},${pt.cy.toFixed(1)}`;
      })
      .join(' ');

    const activeCh = mmmSim.channels.find((c) => c.id === selectedCurveChannel);
    const curPt = toSvg(
      Math.min(maxX, activeCh?.spendM || 0),
      Math.min(maxY, activeCh?.revenueM || 0),
    );
    const chSpec = MARKETING_CHANNELS.find((c) => c.id === selectedCurveChannel)!;
    const halfSatPt = toSvg(Math.min(maxX, chSpec.halfSaturationM), maxY * 0.5);

    return { w, h, pad, pathD, curPt, halfSatPt, activeCh, chSpec };
  }, [saturationCurvePts, mmmSim.channels, selectedCurveChannel]);

  // SVG 2: Cohort Cashflow J-Curve
  const cohortSvg = useMemo(() => {
    const w = 380;
    const h = 185;
    const pad = 28;
    const vals = unitEconomics.cashflowSeries.map((p) => p.cumulativeNetVnd);
    const minY = Math.min(-100_000, ...vals);
    const maxY = Math.max(100_000, ...vals);

    const toSvg = (month: number, val: number) => ({
      cx: pad + (month / 12) * (w - pad * 2),
      cy: h - pad - ((val - minY) / Math.max(1, maxY - minY)) * (h - pad * 2),
    });

    const zeroY = toSvg(0, 0).cy;
    const pathD = unitEconomics.cashflowSeries
      .map((p, idx) => {
        const pt = toSvg(p.month, p.cumulativeNetVnd);
        return `${idx === 0 ? 'M' : 'L'}${pt.cx.toFixed(1)},${pt.cy.toFixed(1)}`;
      })
      .join(' ');

    return { w, h, pad, zeroY, pathD, toSvg };
  }, [unitEconomics.cashflowSeries]);

  const handleAutoOptimizeMroas = () => {
    const opt = optimizeBudgetMarginalRoas({
      totalBudgetM,
      industry: activeIndustry,
      crisis: activeCrisis,
      cogsPct,
      voucherPct,
    });
    setWeights(opt.optimalWeights);
    setNotice({
      ok: true,
      msg: isEn
        ? `Marginal ROAS Equalizer applied! Projected ROAS optimized to ${opt.optimizedRoas}x.`
        : `Đã tối ưu phân bổ theo Lợi suất Cận biên (Equalize mROAS)! ROAS dự kiến đạt ${opt.optimizedRoas}x.`,
    });
  };

  const handleRunCampaignSprint = () => {
    const spend = spendVnePoints(SPRINT_ENTRY_COST_VNE, 'CMO 4-Week Campaign Sprint');
    if (!spend.ok) {
      refreshPoints(false, spend.message);
      return;
    }

    const res = runFourWeekCampaignSprint({
      weeklyBudgetM: Math.round(totalBudgetM / 4),
      weights,
      industry: activeIndustry,
      crisis: activeCrisis,
      cogsPct,
      voucherPct,
      monthlyRetentionPct,
    });
    setSprintResult(res);

    let rewardVne = 0;
    const todayKey = new Date().toLocaleDateString('en-CA');
    const todayWins = sprintHistory.filter(
      (h) => h.createdAt.slice(0, 10) === todayKey && h.rewardVne > 0,
    ).length;

    if (res.passedBenchmark && todayWins < DAILY_SPRINT_REWARD_CAP) {
      const claim = claimPracticePoints(
        SPRINT_WIN_REWARD_VNE,
        isEn
          ? `CMO Campaign Sprint Win (POAS ${res.avgPoas}x, LTV:CAC ${res.ltvCacRatio}x)`
          : `Thưởng Chiến dịch CMO Xuất sắc (POAS ${res.avgPoas}x, LTV:CAC ${res.ltvCacRatio}x)`,
      );
      if (claim.ok) rewardVne = SPRINT_WIN_REWARD_VNE;
    }

    const entry: SprintHistoryEntry = {
      id: `sprint_${Date.now()}`,
      industryName: isEn ? activeIndustry.titleEn : activeIndustry.titleVi,
      crisisName: isEn ? activeCrisis.titleEn : activeCrisis.titleVi,
      totalSpendM: res.totalSpendM,
      totalRevenueM: res.totalRevenueM,
      totalProfitM: res.totalGrossProfitM,
      avgPoas: res.avgPoas,
      ltvCac: res.ltvCacRatio,
      passed: res.passedBenchmark,
      rewardVne,
      createdAt: new Date().toISOString(),
    };

    const nextHistory = [entry, ...sprintHistory].slice(0, 10);
    setSprintHistory(nextHistory);
    try {
      localStorage.setItem(KEY_SPRINT_HISTORY, JSON.stringify(nextHistory));
    } catch {
      // Ignore storage quota errors
    }

    if (res.passedBenchmark) {
      refreshPoints(
        true,
        rewardVne > 0
          ? isEn
            ? `Campaign Sprint PASSED (POAS ${res.avgPoas}x, LTV:CAC ${res.ltvCacRatio}x)! Earned +${rewardVne} VNE Points.`
            : `Chiến dịch 4 tuần ĐẠT CHUẨN (POAS ${res.avgPoas}x, LTV:CAC ${res.ltvCacRatio}x)! Nhận thưởng +${rewardVne} VNE Points.`
          : isEn
            ? `Campaign Sprint PASSED (POAS ${res.avgPoas}x)! Daily reward cap (${DAILY_SPRINT_REWARD_CAP}/day) reached.`
            : `Chiến dịch ĐẠT CHUẨN (POAS ${res.avgPoas}x)! Đã đạt giới hạn nhận thưởng hôm nay (${DAILY_SPRINT_REWARD_CAP} lượt/ngày).`,
      );
    } else {
      refreshPoints(
        false,
        isEn
          ? `Sprint finished: POAS ${res.avgPoas}x, LTV:CAC ${res.ltvCacRatio}x. Target POAS > 1.15x & LTV:CAC ≥ 2.5x to win +${SPRINT_WIN_REWARD_VNE} VNE.`
          : `Chiến dịch hoàn tất: POAS ${res.avgPoas}x, LTV:CAC ${res.ltvCacRatio}x. Cần đạt POAS > 1.15x & LTV:CAC ≥ 2.5x để nhận +${SPRINT_WIN_REWARD_VNE} VNE.`,
      );
    }
  };

  const handleAskAiStrategist = async () => {
    setAiBusy(true);
    setAiAdvice('');
    try {
      const channelSummary = mmmSim.channels
        .map((c) => `${c.id.toUpperCase()}: ${c.weightPct}% (mROAS ${c.marginalRoas}x, Sat ${c.saturationPct}%)`)
        .join('; ');
      const prompt = isEn
        ? `Act as a senior Chief Marketing Officer (CMO) & Marketing Econometrician. Audit this setup:
1) Vertical: ${activeIndustry.titleEn}, Budget: ${totalBudgetM}M VND/month, Regime: ${activeCrisis.titleEn}.
2) Channel Mix: ${channelSummary}.
3) Unit Economics: Blended ROAS ${mmmSim.blendedRoas}x, POAS ${mmmSim.blendedPoas}x, Voucher ${voucherPct}%, COGS ${cogsPct}%, LTV:CAC ${unitEconomics.ltvCacRatio}x, Payback ${unitEconomics.paybackMonths ?? 'N/A'} months.
Give 3 concise, high-impact recommendations to eliminate channel saturation and maximize net contribution profit.`
        : `Đóng vai Giám đốc Marketing (CMO) & Chuyên gia Kinh tế lượng Marketing. Thẩm định cấu hình chiến dịch sau:
1) Ngành hàng: ${activeIndustry.titleVi}, Ngân sách: ${totalBudgetM} triệu VNĐ/tháng, Bối cảnh: ${activeCrisis.titleVi}.
2) Phân bổ 6 kênh: ${channelSummary}.
3) Kinh tế học đơn vị: ROAS ${mmmSim.blendedRoas}x, POAS ${mmmSim.blendedPoas}x, Voucher ${voucherPct}%, COGS ${cogsPct}%, LTV:CAC ${unitEconomics.ltvCacRatio}x, Hoàn vốn CAC ${unitEconomics.paybackMonths ?? 'Chưa hoàn vốn'} tháng.
Đưa ra 3 khuyến nghị sắc bén, cụ thể để cắt giảm kênh bão hòa và tối đa hóa lợi nhuận đóng góp ròng.`;

      const reply = await callUserAI({ prompt });
      setAiAdvice(reply);
    } catch (err) {
      refreshPoints(
        false,
        err instanceof Error
          ? err.message
          : tx({ vi: "Hãy kết nối API Key AI cá nhân tại Trợ lý AI để dùng Cố vấn Chiến lược CMO.", en: "Configure your personal AI key in Personal AI Assistant to use CMO AI Advisor.", zh: "请在个人 AI 助手配置您的个人 AI 密钥以使用 CMO AI 顾问。" }),
      );
    } finally {
      setAiBusy(false);
    }
  };

  const fmtVnd = (n: number) => `${Math.round(n).toLocaleString(tx({ vi: "vi-VN", en: "en-US", zh: "zh-CN" }))} ${tx({ vi: "₫", en: "VND", zh: "CNY" })}`;

  const tabs: { id: MarketingTabId; vi: string; en: string; icon: React.ReactNode }[] = [
    { id: 'mmm', vi: '1. Kinh tế lượng MMM & Ngân sách', en: '1. MMM & Channel Budget', icon: <PieChart className="w-4 h-4" /> },
    { id: 'unit', vi: '2. Unit Economics & LTV:CAC', en: '2. Unit Economics & LTV:CAC', icon: <TrendingUp className="w-4 h-4" /> },
    { id: 'ab_mta', vi: '3. Kiểm định A/B & Shapley MTA', en: '3. Statistical A/B & Shapley', icon: <FlaskConical className="w-4 h-4" /> },
    { id: 'stress', vi: '4. Stress-Test & Đấu trường CMO', en: '4. Stress-Test & CMO Arena', icon: <Zap className="w-4 h-4" /> },
  ];

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-5">
      {/* Header Banner */}
      <section className="rounded-2xl bg-gradient-to-r from-[#0F172A] via-[#78350F] to-[#D97706] text-white p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-2 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/learn-and-earn/"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[11px] font-bold"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> {tx({ vi: "Trung tâm Mô phỏng", en: "Sim Hub", zh: "模拟中心" })}
            </Link>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-300/30 text-[10px] font-bold text-emerald-200">
              <ShieldCheck className="w-3 h-3" /> {tx({ vi: "Sandbox 0đ + Đấu trường CMO", en: "$0 Sandbox + CMO Arena", zh: "零成本（¥0）沙盒 + CMO 竞技场" })}
            </span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold flex items-center gap-2.5">
            <Megaphone className="w-7 h-7 text-amber-300 shrink-0" />
            <span>
              {tx({ vi: "Phòng Thí nghiệm Kinh tế lượng Digital Marketing & Đấu trường CMO", en: "Digital Marketing Econometrics & CMO Arena", zh: "数字营销计量经济学与 CMO 竞技场" })}
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-amber-50/90">
            {tx({ vi: "Mô phỏng đường cong bão hòa Hill & Adstock trên 6 kênh, bẫy lợi nhuận ROAS vs. POAS, Cohort LTV:CAC, Kiểm định A/B thống kê, Phân bổ Shapley và 6 cú sốc thị trường Việt Nam.", en: "Simulate Hill Ad Saturation & Adstock MMM across 6 channels, Cohort LTV:CAC vs. POAS profit traps, Statistical A/B Testing, Shapley Multi-Touch Attribution, and 6 market crisis stress-tests.", zh: "模拟 6 大渠道的希尔广告饱和度与几何广告衰减模型 (Adstock MMM)、同类群组 LTV:CAC 与 POAS 利润陷阱、统计学 A/B 测试、夏普利值多点归因以及 6 项市场危机压力测试。" })}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="px-4 py-3 rounded-xl bg-white/10 border border-white/15">
            <div className="text-[11px] text-amber-100/80">{tx({ vi: "Số dư Ví VNE", en: "Wallet Balance", zh: "VNE 钱包余额" })}</div>
            <div className="text-2xl font-extrabold tabular-nums text-amber-300 inline-flex items-center gap-1.5">
              <Coins className="w-5 h-5" /> {points} VNE
            </div>
          </div>
          <Link
            to="/mo-phong/testnet-swap/"
            className="px-4 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-ink-950 text-xs font-bold"
          >
            {tx({ vi: "Đổi Testnet → VNE", en: "Swap Testnet → VNE", zh: "兑换测试网 → VNE" })}
          </Link>
        </div>
      </section>

      {/* Live Marketing Telemetry Strip */}
      <div className="rounded-xl border border-paper-300 dark:border-ink-800 bg-ink-950 text-paper-50 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs tabular-nums">
        <div className="flex items-center gap-2 font-bold">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>{tx({ vi: "CHỈ SỐ CHIẾN DỊCH", en: "CMO TELEMETRY", zh: "CMO 遥测看板" })}</span>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <span>
            {tx({ vi: "Ngành hàng:", en: "Vertical:", zh: "垂直行业：" })}{' '}
            <strong className="text-amber-300">{isEn ? activeIndustry.titleEn : activeIndustry.titleVi}</strong>
          </span>
          <span>
            {tx({ vi: "ROAS tổng:", en: "Blended ROAS:", zh: "综合 ROAS：" })}{' '}
            <strong className="text-sky-300">{mmmSim.blendedRoas}x</strong>
          </span>
          <span>
            {tx({ vi: "POAS (Lợi nhuận):", en: "Net POAS:", zh: "净 POAS：" })}{' '}
            <strong className={mmmSim.blendedPoas >= 1.15 ? 'text-emerald-300' : 'text-rose-400'}>
              {mmmSim.blendedPoas}x
            </strong>
          </span>
          <span>
            LTV:CAC:{' '}
            <strong className={unitEconomics.ltvCacRatio >= 3 ? 'text-emerald-300' : unitEconomics.ltvCacRatio >= 1.5 ? 'text-amber-300' : 'text-rose-400'}>
              {unitEconomics.ltvCacRatio}x
            </strong>
          </span>
          <span>
            CAC: <strong>{fmtVnd(mmmSim.blendedCacVnd)}</strong>
          </span>
        </div>
        <Link to="/digital-marketing/" className="text-sky-300 hover:underline font-semibold">
          {tx({ vi: "Chuyên mục Digital Marketing →", en: "Digital Marketing Pillar →", zh: "数字营销支柱 →" })}
        </Link>
      </div>

      {notice && (
        <div
          className={`p-3.5 rounded-xl border text-xs font-semibold flex flex-wrap items-center justify-between gap-2 ${
            notice.ok
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
              : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300'
          }`}
        >
          <span>{notice.msg}</span>
          {!notice.ok && (
            <Link to="/mo-phong/testnet-swap/" className="underline font-bold text-[#146EBE]">
              {tx({ vi: "Nạp VNE bằng Token Testnet →", en: "Get VNE via Testnet Swap →", zh: "通过测试网兑换获取 VNE →" })}
            </Link>
          )}
        </div>
      )}

      {/* Industry Vertical Selector */}
      <section className="p-4 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-bold text-ink-600 dark:text-ink-300">
            {tx({ vi: "Bộ thông số Ngành hàng:", en: "Industry Preset:", zh: "行业预设：" })}
          </span>
          {INDUSTRY_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleSelectIndustry(preset)}
              className={`px-3 py-1.5 rounded-xl font-bold border transition-colors ${
                industryId === preset.id
                  ? 'bg-[#146EBE] text-white border-[#146EBE]'
                  : 'border-paper-300 dark:border-ink-700 hover:border-[#146EBE]'
              }`}
            >
              {isEn ? preset.titleEn : preset.titleVi}
            </button>
          ))}
        </div>
        <div className="text-xs font-semibold text-ink-500 tabular-nums">
          {tx({ vi: "Bối cảnh:", en: "Regime:", zh: "市场环境：" })}{' '}
          <span className="text-[#146EBE] dark:text-sky-400 font-bold">
            {isEn ? activeCrisis.titleEn : activeCrisis.titleVi}
          </span>
        </div>
      </section>

      {/* Module Navigation Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5">
        {tabs.map((t) => {
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-4 py-3 rounded-xl border text-left text-xs font-bold flex items-center gap-2 transition-all ${
                active
                  ? 'bg-[#146EBE] text-white border-[#146EBE] shadow-sm'
                  : 'bg-paper-50 dark:bg-ink-900 border-paper-300 dark:border-ink-800 text-ink-700 dark:text-ink-300 hover:border-[#146EBE]'
              }`}
            >
              {t.icon}
              <span className="truncate">{isEn ? t.en : t.vi}</span>
            </button>
          );
        })}
      </div>

      {/* ================================================================== */}
      {/* TAB 1: MARKETING MIX MODELING (HILL SATURATION & ADSTOCK)          */}
      {/* ================================================================== */}
      {activeTab === 'mmm' && (
        <div className="space-y-5">
          {/* Academic Formula Strip */}
          <div className="p-4 rounded-xl bg-ink-950 text-paper-50 space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span className="font-bold text-sky-300">
                {tx({ vi: "Mô hình Kinh tế lượng Hỗn hợp (MMM) — Bão hòa Hill & Độ trễ Adstock", en: "Marketing Mix Modeling (MMM) — Hill Ad Saturation & Geometric Adstock", zh: "营销组合建模 (MMM) — 希尔广告饱和度与几何广告衰减" })}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-white/10 text-amber-300 font-semibold">
                Jin et al., Google Research (2017) • Broadbent (1979)
              </span>
            </div>
            <div className="font-mono text-xs text-emerald-300 py-1 overflow-x-auto">
              R_i(x_i) = α_i · x_i^γ / (K_i^γ + x_i^γ)   |   A_t = x_t + λ_i · A_(t−1)   |   mROAS_i = dR_i / dx_i
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            {/* LEFT: 6-Channel Budget Allocator */}
            <section className="xl:col-span-5 p-5 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-serif text-lg font-bold flex items-center gap-2">
                  <PieChart className="w-5 h-5 text-[#146EBE]" />
                  {tx({ vi: "Phân bổ Ngân sách 6 Kênh", en: "6-Channel Budget Allocation", zh: "六渠道预算分配" })}
                </h2>
                <button
                  type="button"
                  onClick={handleAutoOptimizeMroas}
                  className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold inline-flex items-center gap-1"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {tx({ vi: "Tối ưu Cận biên (mROAS)", en: "Equalize mROAS", zh: "边际收益平摊 (mROAS)" })}
                </button>
              </div>

              {/* Monthly Budget Slider */}
              <div className="p-3.5 rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800 space-y-1.5 text-xs">
                <div className="flex justify-between font-bold">
                  <span>{tx({ vi: "Tổng Ngân sách Tháng:", en: "Monthly Marketing Budget:", zh: "每月营销预算：" })}</span>
                  <span className="text-[#146EBE] tabular-nums">{totalBudgetM} {tx({ vi: "Triệu ₫", en: "M VND", zh: "百万越南盾" })}</span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={400}
                  step={10}
                  value={totalBudgetM}
                  onChange={(e) => setTotalBudgetM(Number(e.target.value))}
                  className="w-full accent-[#146EBE]"
                />
              </div>

              {/* Stacked Color Bar */}
              <div className="h-3.5 w-full rounded-full overflow-hidden flex bg-paper-200 dark:bg-ink-800">
                {mmmSim.channels.map((ch) => {
                  const spec = MARKETING_CHANNELS.find((m) => m.id === ch.id)!;
                  return (
                    <div
                      key={ch.id}
                      style={{ width: `${ch.weightPct}%`, backgroundColor: spec.color }}
                      title={`${isEn ? spec.nameEn : spec.nameVi}: ${ch.weightPct}%`}
                    />
                  );
                })}
              </div>

              {/* 6 Sliders */}
              <div className="space-y-3 text-xs">
                {MARKETING_CHANNELS.map((spec) => {
                  const res = mmmSim.channels.find((c) => c.id === spec.id)!;
                  return (
                    <div key={spec.id} className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedCurveChannel(spec.id)}
                          className="font-bold flex items-center gap-1.5 hover:underline text-left"
                        >
                          <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: spec.color }} />
                          <span>{isEn ? spec.shortEn : spec.shortVi}</span>
                          {selectedCurveChannel === spec.id && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#146EBE]/15 text-[#146EBE]">
                              {tx({ vi: "Đồ thị", en: "Curve", zh: "曲线" })}
                            </span>
                          )}
                        </button>
                        <div className="tabular-nums text-[11px] flex items-center gap-2">
                          <span>
                            <strong>{res.weightPct}%</strong> ({res.spendM}M)
                          </span>
                          <span
                            className={`px-1.5 py-0.5 rounded font-bold ${
                              res.status === 'saturated'
                                ? 'bg-rose-500/15 text-rose-600'
                                : res.status === 'underfunded'
                                  ? 'bg-amber-500/15 text-amber-600'
                                  : 'bg-emerald-500/15 text-emerald-600'
                            }`}
                          >
                            mROAS {res.marginalRoas}x
                          </span>
                        </div>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={70}
                        value={weights[spec.id]}
                        onChange={(e) => setWeights((prev) => ({ ...prev, [spec.id]: Number(e.target.value) }))}
                        className="w-full accent-[#146EBE]"
                      />
                    </div>
                  );
                })}
              </div>
            </section>

            {/* RIGHT: Saturation SVG Curve + KPIs + Full-Funnel + Channel Table */}
            <div className="xl:col-span-7 space-y-5">
              {/* Top 4 KPIs */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
                <div className="p-3.5 rounded-xl bg-paper-50 dark:bg-ink-900 border border-paper-300 dark:border-ink-800">
                  <div className="text-[11px] text-ink-500">{tx({ vi: "Doanh thu Dự phóng", en: "Projected Revenue", zh: "预计收入" })}</div>
                  <div className="text-xl font-extrabold text-emerald-600">{mmmSim.totalRevenueM}M ₫</div>
                  <div className="text-[11px] text-ink-500">{mmmSim.totalOrders.toLocaleString('en-US')} {tx({ vi: "đơn hàng", en: "orders", zh: "订单数" })}</div>
                </div>
                <div className="p-3.5 rounded-xl bg-paper-50 dark:bg-ink-900 border border-paper-300 dark:border-ink-800">
                  <div className="text-[11px] text-ink-500">Blended ROAS</div>
                  <div className="text-xl font-extrabold text-[#146EBE]">{mmmSim.blendedRoas}x</div>
                  <div className="text-[11px] text-ink-500">{tx({ vi: "Doanh thu / Ngân sách", en: "Gross Media Return", zh: "媒体总回报" })}</div>
                </div>
                <div className="p-3.5 rounded-xl bg-paper-50 dark:bg-ink-900 border border-paper-300 dark:border-ink-800">
                  <div className="text-[11px] text-ink-500">POAS ({tx({ vi: "Lợi nhuận", en: "Profit", zh: "利润" })})</div>
                  <div className={`text-xl font-extrabold ${mmmSim.blendedPoas >= 1.15 ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {mmmSim.blendedPoas}x
                  </div>
                  <div className="text-[11px] text-ink-500">
                    {mmmSim.totalGrossProfitM >= 0 ? '+' : ''}{mmmSim.totalGrossProfitM}M ₫ {tx({ vi: "ròng", en: "net", zh: "净额" })}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-paper-50 dark:bg-ink-900 border border-paper-300 dark:border-ink-800">
                  <div className="text-[11px] text-ink-500">Blended CAC</div>
                  <div className="text-lg font-extrabold text-ink-900 dark:text-paper-50">{fmtVnd(mmmSim.blendedCacVnd)}</div>
                  <div className="text-[11px] text-ink-500">{tx({ vi: "Chi phí / Khách hàng", en: "Cost / Customer", zh: "获客成本" })}</div>
                </div>
              </div>

              {/* SVG Hill Saturation Curve */}
              <section className="p-5 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-serif text-base font-bold flex items-center gap-2">
                    <Activity className="w-4 h-4 text-[#146EBE]" />
                    {isEn
                      ? `Hill Saturation Curve: ${saturationSvg.chSpec.nameEn}`
                      : `Đường cong Bão hòa Hill: ${saturationSvg.chSpec.nameVi}`}
                  </h3>
                  <div className="flex flex-wrap gap-1">
                    {MARKETING_CHANNELS.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setSelectedCurveChannel(c.id)}
                        className={`px-2 py-1 rounded-lg text-[10px] font-bold border ${
                          selectedCurveChannel === c.id
                            ? 'bg-[#146EBE] text-white border-[#146EBE]'
                            : 'border-paper-300 dark:border-ink-700'
                        }`}
                      >
                        {isEn ? c.shortEn : c.shortVi}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-ink-950 text-paper-100 border border-ink-800">
                  <div className="flex flex-wrap items-center justify-between text-[11px] text-sky-300 mb-1">
                    <span>
                      {tx({ vi: "Chi tiêu vs. Doanh thu (Adstock λ =", en: "Spend vs. Incremental Revenue (Adstock λ =", zh: "花费 vs. 增量收入 (Adstock λ =" })}{' '}
                      {saturationSvg.chSpec.adstockDecay})
                    </span>
                    <span className="font-mono">
                      K = {saturationSvg.chSpec.halfSaturationM}M • Sat = {saturationSvg.activeCh?.saturationPct}%
                    </span>
                  </div>
                  <svg viewBox={`0 0 ${saturationSvg.w} ${saturationSvg.h}`} className="w-full h-44 overflow-visible">
                    <line
                      x1={saturationSvg.pad}
                      y1={saturationSvg.h - saturationSvg.pad}
                      x2={saturationSvg.w - saturationSvg.pad}
                      y2={saturationSvg.h - saturationSvg.pad}
                      stroke="#334155"
                      strokeWidth="1"
                    />
                    <line
                      x1={saturationSvg.pad}
                      y1={saturationSvg.pad}
                      x2={saturationSvg.pad}
                      y2={saturationSvg.h - saturationSvg.pad}
                      stroke="#334155"
                      strokeWidth="1"
                    />
                    <path d={saturationSvg.pathD} fill="none" stroke="#38BDF8" strokeWidth="2.5" />
                    <circle cx={saturationSvg.halfSatPt.cx} cy={saturationSvg.halfSatPt.cy} r="4" fill="#A855F7" />
                    <text
                      x={saturationSvg.halfSatPt.cx + 6}
                      y={saturationSvg.halfSatPt.cy + 4}
                      fill="#D8B4FE"
                      fontSize="9"
                    >
                      Half-Sat (K)
                    </text>
                    <circle cx={saturationSvg.curPt.cx} cy={saturationSvg.curPt.cy} r="5.5" fill="#F59E0B" />
                    <text
                      x={saturationSvg.curPt.cx + 7}
                      y={saturationSvg.curPt.cy - 6}
                      fill="#FCD34D"
                      fontSize="10"
                      fontWeight="bold"
                    >
                      {saturationSvg.activeCh?.spendM}M → {saturationSvg.activeCh?.revenueM}M
                    </text>
                  </svg>
                </div>

                {/* 5-Stage Full-Funnel Waterfall */}
                <div className="grid grid-cols-5 gap-2 text-center text-[11px] tabular-nums pt-1">
                  {[
                    { label: 'Impressions', val: mmmSim.totalImpressions.toLocaleString('en-US') },
                    { label: 'Clicks', val: mmmSim.totalClicks.toLocaleString('en-US') },
                    { label: 'Leads / ATC', val: mmmSim.totalLeads.toLocaleString('en-US') },
                    { label: tx({ vi: "Đơn hàng", en: "Orders", zh: "订单" }), val: mmmSim.totalOrders.toLocaleString('en-US') },
                    {
                      label: tx({ vi: "Lợi nhuận", en: "Net Profit", zh: "净利润" }),
                      val: `${mmmSim.totalGrossProfitM >= 0 ? '+' : ''}${mmmSim.totalGrossProfitM}M`,
                    },
                  ].map((step) => (
                    <div key={step.label} className="p-2 rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800">
                      <div className="text-ink-500 text-[10px] truncate">{step.label}</div>
                      <div className="font-extrabold text-xs mt-0.5 truncate">{step.val}</div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Per-Channel Econometrics Table */}
              <section className="p-5 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-paper-200 dark:border-ink-800 text-ink-500">
                      <th className="py-2">{tx({ vi: "Kênh", en: "Channel", zh: "渠道" })}</th>
                      <th className="py-2 text-right">{tx({ vi: "Chi tiêu", en: "Spend", zh: "花费" })}</th>
                      <th className="py-2 text-right">{tx({ vi: "Doanh thu", en: "Revenue", zh: "收入" })}</th>
                      <th className="py-2 text-right">ROAS</th>
                      <th className="py-2 text-right">mROAS</th>
                      <th className="py-2 text-right">{tx({ vi: "Bão hòa", en: "Saturation", zh: "饱和度" })}</th>
                      <th className="py-2 text-right">POAS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-paper-200 dark:divide-ink-800 tabular-nums">
                    {mmmSim.channels.map((ch) => {
                      const spec = MARKETING_CHANNELS.find((m) => m.id === ch.id)!;
                      return (
                        <tr key={ch.id}>
                          <td className="py-2 font-bold flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: spec.color }} />
                            {isEn ? spec.shortEn : spec.shortVi}
                          </td>
                          <td className="py-2 text-right">{ch.spendM}M</td>
                          <td className="py-2 text-right font-semibold">{ch.revenueM}M</td>
                          <td className="py-2 text-right">{ch.roas}x</td>
                          <td className="py-2 text-right font-bold text-[#146EBE]">{ch.marginalRoas}x</td>
                          <td className="py-2 text-right">
                            <span
                              className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                ch.status === 'saturated'
                                  ? 'bg-rose-500/15 text-rose-600'
                                  : ch.status === 'underfunded'
                                    ? 'bg-amber-500/15 text-amber-600'
                                    : 'bg-emerald-500/15 text-emerald-600'
                              }`}
                            >
                              {ch.saturationPct}%
                            </span>
                          </td>
                          <td className={`py-2 text-right font-bold ${ch.poas >= 1.15 ? 'text-emerald-600' : 'text-rose-600'}`}>
                            {ch.poas}x
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </section>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================== */}
      {/* TAB 2: UNIT ECONOMICS, COHORT LTV:CAC & PRICE ELASTICITY           */}
      {/* ================================================================== */}
      {activeTab === 'unit' && (
        <div className="space-y-5">
          <div className="p-4 rounded-xl bg-ink-950 text-paper-50 space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span className="font-bold text-sky-300">
                {tx({ vi: "Kinh tế học Đơn vị: CLV Chiết khấu, Độ co giãn Giá & Bẫy Biên Lợi nhuận POAS", en: "Cohort Unit Economics: Discounted CLV, Price Elasticity & POAS Margin Trap", zh: "同类群组单位经济学：折现 CLV、价格弹性与 POAS 利润率陷阱" })}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-white/10 text-amber-300 font-semibold">
                Fader & Hardie (Customer-Base Valuation)
              </span>
            </div>
            <div className="font-mono text-xs text-emerald-300 py-1 overflow-x-auto">
              LTV = Σ [AOV·(1 − Voucher) − COGS] · r^t / (1 + d)^t   |   POAS = Gross Contribution / Ad Spend
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            {/* Sliders */}
            <section className="xl:col-span-5 p-5 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-4 text-xs">
              <h2 className="font-serif text-lg font-bold flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-[#146EBE]" />
                {tx({ vi: "Tham số Giá bán, Giá vốn & Giữ chân", en: "Pricing, Margin & Retention Controls", zh: "定价、利润率与留存控制" })}
              </h2>

              <div className="space-y-3">
                <div className="p-3.5 rounded-xl bg-paper-100 dark:bg-ink-950 space-y-1.5">
                  <div className="flex justify-between font-bold">
                    <span>{tx({ vi: "Tỷ lệ Giá vốn (COGS %):", en: "COGS (Cost of Goods Sold %):", zh: "销售成本 (COGS %)：" })}</span>
                    <span className="tabular-nums">{cogsPct}%</span>
                  </div>
                  <input type="range" min={5} max={70} value={cogsPct} onChange={(e) => setCogsPct(Number(e.target.value))} className="w-full" />
                </div>

                <div className="p-3.5 rounded-xl bg-paper-100 dark:bg-ink-950 space-y-1.5">
                  <div className="flex justify-between font-bold">
                    <span>{tx({ vi: "Mức tung Voucher Giảm giá %:", en: "Promo Voucher / Discount %:", zh: "促销代金券 / 折扣 %：" })}</span>
                    <span className="tabular-nums text-amber-600">{voucherPct}%</span>
                  </div>
                  <input type="range" min={0} max={45} value={voucherPct} onChange={(e) => setVoucherPct(Number(e.target.value))} className="w-full" />
                  <p className="text-[11px] text-ink-500">
                    {tx({ vi: "Voucher cao giúp tăng lượng đơn hàng (Co giãn cầu theo giá), nhưng bào mòn lợi nhuận ròng POAS.", en: "Higher vouchers boost conversion volume (Price Elasticity) but compress unit contribution margin & POAS.", zh: "高额代金券可提升转化量（价格需求弹性），但会压缩单位边际贡献与 POAS。" })}
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-paper-100 dark:bg-ink-950 space-y-1.5">
                  <div className="flex justify-between font-bold">
                    <span>{tx({ vi: "Tỷ lệ Giữ chân Hàng tháng (r):", en: "Monthly Repeat Retention (r):", zh: "月度留存率 (r)：" })}</span>
                    <span className="tabular-nums text-emerald-600">{monthlyRetentionPct}%</span>
                  </div>
                  <input type="range" min={5} max={90} value={monthlyRetentionPct} onChange={(e) => setMonthlyRetentionPct(Number(e.target.value))} className="w-full" />
                </div>
              </div>

              {/* ROAS vs POAS Warning Box */}
              <div
                className={`p-4 rounded-xl border space-y-1 ${
                  unitEconomics.healthTier === 'healthy'
                    ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800'
                    : unitEconomics.healthTier === 'caution'
                      ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800'
                      : 'bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800'
                }`}
              >
                <div className="font-bold flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4" />
                  {unitEconomics.healthTier === 'healthy'
                    ? tx({ vi: "Kinh tế học Đơn vị Bền vững", en: "Sustainable Unit Economics", zh: "可持续的单位经济模型" })
                    : unitEconomics.healthTier === 'caution'
                      ? tx({ vi: "Cảnh báo Thời gian Hoàn vốn", en: "Watch Payback & Margin", zh: "关注回本期与利润率" })
                      : tx({ vi: "Bẫy Lỗ Vốn Lưu động (POAS < 1 hoặc LTV:CAC < 1.5)", en: "Profit Trap Detected (POAS < 1 or LTV:CAC < 1.5)", zh: "检测到利润陷阱 (POAS < 1 或 LTV:CAC < 1.5)" })}
                </div>
                <p className="text-[11px]">
                  {isEn
                    ? `ROAS is ${unitEconomics.roas}x, while actual POAS (Gross Profit / Ad Spend) is ${unitEconomics.poas}x.`
                    : `Dù ROAS đạt ${unitEconomics.roas}x, nhưng POAS thực tế (Lợi nhuận gộp / Chi phí Ads) chỉ là ${unitEconomics.poas}x.`}
                </p>
              </div>
            </section>

            {/* Right: Cohort KPIs + J-Curve SVG */}
            <section className="xl:col-span-7 p-5 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
                <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800">
                  <div className="text-[11px] text-ink-500">{tx({ vi: "LTV (12 tháng)", en: "12M Cohort LTV", zh: "12 个月同类群组 LTV" })}</div>
                  <div className="text-base font-extrabold text-emerald-600">{fmtVnd(unitEconomics.ltvVnd)}</div>
                </div>
                <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800">
                  <div className="text-[11px] text-ink-500">Blended CAC</div>
                  <div className="text-base font-extrabold">{fmtVnd(unitEconomics.cacVnd)}</div>
                </div>
                <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800">
                  <div className="text-[11px] text-ink-500">LTV : CAC</div>
                  <div className={`text-xl font-extrabold ${unitEconomics.ltvCacRatio >= 3 ? 'text-emerald-600' : 'text-amber-600'}`}>
                    {unitEconomics.ltvCacRatio}x
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800">
                  <div className="text-[11px] text-ink-500">{tx({ vi: "Hoàn vốn CAC", en: "CAC Payback", zh: "CAC 回本期" })}</div>
                  <div className="text-xl font-extrabold text-[#146EBE]">
                    {unitEconomics.paybackMonths !== null ? `${unitEconomics.paybackMonths}m` : '> 12m'}
                  </div>
                </div>
              </div>

              {/* SVG J-Curve */}
              <div className="p-3 rounded-xl bg-ink-950 text-paper-100 border border-ink-800">
                <div className="flex items-center justify-between text-[11px] text-sky-300 mb-1">
                  <span>{tx({ vi: "Dòng tiền Tích lũy ròng / Khách hàng (Tháng 0 → 12)", en: "Cohort Cumulative Net Cashflow per Customer (Month 0 → 12)", zh: "同类群组每客户累计净现金流（第 0 → 12 个月）" })}</span>
                  <span className="font-mono">Gross Margin: {unitEconomics.grossMarginPct}%</span>
                </div>
                <svg viewBox={`0 0 ${cohortSvg.w} ${cohortSvg.h}`} className="w-full h-48 overflow-visible">
                  <line
                    x1={cohortSvg.pad}
                    y1={cohortSvg.zeroY}
                    x2={cohortSvg.w - cohortSvg.pad}
                    y2={cohortSvg.zeroY}
                    stroke="#64748B"
                    strokeDasharray="4 3"
                    strokeWidth="1.2"
                  />
                  <text x={cohortSvg.pad} y={cohortSvg.zeroY - 5} fill="#94A3B8" fontSize="9">
                    Breakeven (0₫)
                  </text>
                  <path d={cohortSvg.pathD} fill="none" stroke="#10B981" strokeWidth="2.5" />
                  {unitEconomics.cashflowSeries.filter((p) => p.month % 3 === 0).map((p) => {
                    const pt = cohortSvg.toSvg(p.month, p.cumulativeNetVnd);
                    return (
                      <g key={p.month}>
                        <circle cx={pt.cx} cy={pt.cy} r="3.5" fill={p.cumulativeNetVnd >= 0 ? '#10B981' : '#F43F5E'} />
                        <text x={pt.cx - 8} y={cohortSvg.h - 8} fill="#94A3B8" fontSize="9">
                          M{p.month}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </section>
          </div>
        </div>
      )}

      {/* ================================================================== */}
      {/* TAB 3: STATISTICAL A/B TESTING & SHAPLEY ATTRIBUTION               */}
      {/* ================================================================== */}
      {activeTab === 'ab_mta' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* Left: Frequentist & Bayesian A/B Test Lab */}
          <section className="xl:col-span-6 p-5 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-4">
            <h2 className="font-serif text-lg font-bold flex items-center gap-2">
              <FlaskConical className="w-5 h-5 text-[#146EBE]" />
              {tx({ vi: "Kiểm định Giả thuyết A/B (Z-Test & Bayes)", en: "Statistical A/B Testing (Z-Test & Bayesian)", zh: "统计学 A/B 测试（Z检验与贝叶斯）" })}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950 space-y-1">
                <div className="flex justify-between font-bold">
                  <span>{tx({ vi: "Mẫu mỗi nhánh (n):", en: "Visitors / Variant:", zh: "每组样本量 (n)：" })}</span>
                  <span>{visitorsA.toLocaleString('en-US')}</span>
                </div>
                <input
                  type="range"
                  min={500}
                  max={25000}
                  step={500}
                  value={visitorsA}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setVisitorsA(v);
                    setVisitorsB(v);
                  }}
                  className="w-full"
                />
              </div>
              <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950 space-y-1">
                <div className="flex justify-between font-bold">
                  <span>{tx({ vi: "CVR Gốc (pA):", en: "Control CVR (pA):", zh: "对照组 CVR (pA)：" })}</span>
                  <span>{baseCvrPct}%</span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={8.0}
                  step={0.1}
                  value={baseCvrPct}
                  onChange={(e) => setBaseCvrPct(Number(e.target.value))}
                  className="w-full"
                />
              </div>
              <div className="sm:col-span-2 p-3 rounded-xl bg-paper-100 dark:bg-ink-950 space-y-1">
                <div className="flex justify-between font-bold">
                  <span>{tx({ vi: "Mức tăng trưởng Kỳ vọng (Variant B):", en: "Variant B Relative Lift:", zh: "实验组 B 相对提升：" })}</span>
                  <span className="text-emerald-600">+{liftRelativePct}% (CVR {abStats.cvrBPct}%)</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={50}
                  step={1}
                  value={liftRelativePct}
                  onChange={(e) => setLiftRelativePct(Number(e.target.value))}
                  className="w-full"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs tabular-nums">
              <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950">
                <div className="text-ink-500 text-[11px]">p-value (2-sided)</div>
                <div className={`text-lg font-extrabold ${abStats.isSignificant ? 'text-emerald-600' : 'text-amber-600'}`}>
                  {abStats.pValue}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950">
                <div className="text-ink-500 text-[11px]">{tx({ vi: "Xác suất Thắng (Bayes)", en: "Bayes Win Prob", zh: "贝叶斯胜出概率" })}</div>
                <div className="text-lg font-extrabold text-[#146EBE]">{abStats.bayesianWinProbPct}%</div>
              </div>
              <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950">
                <div className="text-ink-500 text-[11px]">{tx({ vi: "Độ mạnh (Power)", en: "Power (1−β)", zh: "统计功效 (1−β)" })}</div>
                <div className="text-lg font-extrabold">{abStats.statisticalPowerPct}%</div>
              </div>
            </div>

            <div
              className={`p-3.5 rounded-xl border text-xs ${
                abStats.isSignificant
                  ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                  : 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200'
              }`}
            >
              <strong>{abStats.isSignificant ? 'STATISTICALLY SIGNIFICANT (p < 0.05)' : 'UNDERPOWERED / NOT SIGNIFICANT'}</strong>
              <div className="mt-1">
                Z = {abStats.zScore} • 95% CI: [{abStats.ci95LowerPct}%, +{abStats.ci95UpperPct}%] •{' '}
                {tx({ vi: "Cỡ mẫu tối thiểu/nhánh (Power 80%):", en: "Required sample/variant (80% power):", zh: "所需每组样本量（80% 功效）：" })}{' '}
                <strong>{abStats.requiredSamplePerVariant.toLocaleString('en-US')}</strong>
              </div>
            </div>
          </section>

          {/* Right: Shapley Multi-Touch Attribution */}
          <section className="xl:col-span-6 p-5 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-4">
            <div className="space-y-1">
              <h2 className="font-serif text-lg font-bold flex items-center gap-2">
                <Layers className="w-5 h-5 text-violet-600" />
                {tx({ vi: "Phân bổ Đa điểm chạm: Giá trị Shapley vs. Last-Click", en: "Multi-Touch Attribution: Shapley Value vs. Last-Click", zh: "多触点归因：沙普利值与末次点击" })}
              </h2>
              <p className="text-xs text-ink-500">
                {tx({ vi: "Mô hình Trò chơi Hợp tác Shapley (Nobel Kinh tế 2012) đo lường công trạng công bằng giữa kênh mở phễu (SEO, KOL) và kênh chốt đơn (SEM, Sàn).", en: "Lloyd Shapley (1953, Nobel Economics 2012) fairly credits upper-funnel awareness channels (SEO, KOL) alongside bottom-funnel converters.", zh: "劳埃德·沙普利 (1953, 2012年诺贝尔经济学奖) 公平评估了上游漏斗认知渠道（SEO、KOL）与下游转化渠道的贡献。" })}
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-paper-200 dark:border-ink-800 text-ink-500">
                    <th className="py-2">{tx({ vi: "Kênh", en: "Channel", zh: "渠道" })}</th>
                    <th className="py-2 text-right">Last-Click</th>
                    <th className="py-2 text-right">First-Click</th>
                    <th className="py-2 text-right">Linear</th>
                    <th className="py-2 text-right text-[#146EBE] font-bold">Shapley %</th>
                    <th className="py-2 text-right">{tx({ vi: "DT Shapley", en: "Shapley Rev", zh: "沙普利收入" })}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-paper-200 dark:divide-ink-800 tabular-nums">
                  {mtaRows.map((r) => {
                    const spec = MARKETING_CHANNELS.find((m) => m.id === r.id)!;
                    return (
                      <tr key={r.id}>
                        <td className="py-2 font-bold flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: spec.color }} />
                          {isEn ? spec.shortEn : spec.shortVi}
                        </td>
                        <td className="py-2 text-right">{r.lastClickPct}%</td>
                        <td className="py-2 text-right">{r.firstClickPct}%</td>
                        <td className="py-2 text-right">{r.linearPct}%</td>
                        <td className="py-2 text-right font-extrabold text-[#146EBE]">{r.shapleyPct}%</td>
                        <td className="py-2 text-right font-semibold">{r.shapleyRevenueM}M</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* ================================================================== */}
      {/* TAB 4: 6 CRISIS SCENARIOS & 4-WEEK CMO CAMPAIGN SPRINT             */}
      {/* ================================================================== */}
      {activeTab === 'stress' && (
        <div className="space-y-6">
          <section className="p-5 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-serif text-lg font-bold flex items-center gap-2">
                <Flame className="w-5 h-5 text-rose-500" />
                {tx({ vi: "Chọn Bối cảnh & 6 Cú sốc Thị trường Việt Nam", en: "Market Regime & 6 Crisis Stress-Tests", zh: "市场机制与 6 大危机压力测试" })}
              </h2>
              <button
                type="button"
                onClick={() => setCrisisId('baseline')}
                className="text-xs font-semibold text-[#146EBE] hover:underline inline-flex items-center gap-1"
              >
                <RefreshCw className="w-3.5 h-3.5" /> {tx({ vi: "Về Trạng thái Chuẩn", en: "Reset Baseline", zh: "重置基准" })}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {MARKETING_CRISIS_SCENARIOS.map((sc) => {
                const active = sc.id === crisisId;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => setCrisisId(sc.id)}
                    className={`p-3.5 rounded-xl border text-left transition-colors space-y-1 ${
                      active
                        ? 'border-[#146EBE] bg-[#146EBE]/10 dark:bg-sky-950/40'
                        : 'border-paper-300 dark:border-ink-800 bg-paper-100/70 dark:bg-ink-950 hover:border-[#146EBE]'
                    }`}
                  >
                    <div className="text-xs font-bold leading-snug">{isEn ? sc.titleEn : sc.titleVi}</div>
                    <div className="text-[11px] text-ink-500 dark:text-ink-400">{isEn ? sc.descEn : sc.descVi}</div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 4-Week CMO Campaign Sprint */}
          <section className="p-5 rounded-2xl border border-amber-400/50 bg-amber-50/50 dark:bg-amber-950/20 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <h2 className="font-serif text-lg font-bold flex items-center gap-2">
                  <Award className="w-5 h-5 text-amber-500" />
                  {tx({ vi: "Đấu trường Chiến dịch CMO 4 Tuần (Thưởng VNE Points)", en: "4-Week CMO Campaign Sprint (VNE Points Arena)", zh: "4 周 CMO 营销战役冲刺（奖励 VNE 积分）" })}
                </h2>
                <p className="text-xs text-ink-600 dark:text-ink-300">
                  {isEn
                    ? `Entry: ${SPRINT_ENTRY_COST_VNE} VNE. Simulates 4 consecutive weeks with Adstock carryover. Achieve POAS > 1.15x & LTV:CAC ≥ 2.5x to win +${SPRINT_WIN_REWARD_VNE} VNE (max ${DAILY_SPRINT_REWARD_CAP} wins/day).`
                    : `Phí khởi chạy: ${SPRINT_ENTRY_COST_VNE} VNE. Mô phỏng 4 tuần liên tiếp có tích lũy Adstock. Đạt POAS > 1.15x & LTV:CAC ≥ 2.5x để nhận thưởng +${SPRINT_WIN_REWARD_VNE} VNE (tối đa ${DAILY_SPRINT_REWARD_CAP} lần/ngày).`}
                </p>
              </div>
              <button
                type="button"
                onClick={handleRunCampaignSprint}
                className="px-5 py-2.5 rounded-xl bg-[#146EBE] hover:bg-[#0f5ba0] text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0"
              >
                <CheckCircle2 className="w-4 h-4" />
                {isEn ? `Launch 4-Week Sprint (${SPRINT_ENTRY_COST_VNE} VNE)` : `Chạy Chiến dịch 4 Tuần (${SPRINT_ENTRY_COST_VNE} VNE)`}
              </button>
            </div>

            {sprintResult && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 tabular-nums text-xs">
                {sprintResult.weeks.map((wk) => (
                  <div key={wk.week} className="p-3.5 rounded-xl bg-paper-50 dark:bg-ink-900 border border-paper-300 dark:border-ink-800 space-y-1">
                    <div className="font-bold text-ink-500">{isEn ? `Week ${wk.week}` : `Tuần ${wk.week}`}</div>
                    <div className="text-base font-extrabold text-[#146EBE]">{wk.revenueM}M ₫</div>
                    <div className="flex justify-between">
                      <span>ROAS: <strong>{wk.roas}x</strong></span>
                      <span className={wk.poas >= 1.15 ? 'text-emerald-600 font-bold' : 'text-rose-600 font-bold'}>
                        POAS: {wk.poas}x
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {sprintHistory.length > 0 && (
              <div className="pt-2 space-y-2">
                <div className="text-xs font-bold flex items-center gap-1.5 text-ink-600 dark:text-ink-300">
                  <History className="w-3.5 h-3.5" /> {tx({ vi: "Lịch sử Chiến dịch CMO gần đây", en: "Recent CMO Campaign Logs", zh: "近期 CMO 战役日志" })}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs tabular-nums">
                  {sprintHistory.slice(0, 4).map((h) => (
                    <div key={h.id} className="p-3 rounded-xl bg-paper-50 dark:bg-ink-900 border border-paper-200 dark:border-ink-800 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-bold truncate">{h.industryName}</div>
                        <div className="text-[11px] text-ink-500 truncate">{h.crisisName}</div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className={`font-extrabold ${h.passed ? 'text-emerald-600' : 'text-rose-600'}`}>
                          POAS {h.avgPoas}x • {h.ltvCac}x
                        </div>
                        <div className="text-[10px] text-ink-500">
                          {h.rewardVne > 0 ? `+${h.rewardVne} VNE` : h.passed ? 'Passed' : 'Below Target'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>
      )}

      {/* ================================================================== */}
      {/* PERSONAL AI CMO STRATEGIST                                         */}
      {/* ================================================================== */}
      <section className="p-5 sm:p-6 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <h2 className="font-serif text-base font-bold flex items-center gap-2">
              <Bot className="w-5 h-5 text-amber-500" />
              {tx({ vi: "Cố vấn Chiến lược CMO AI Cá nhân", en: "Personal AI CMO Strategist", zh: "个人 AI CMO 策略师" })}
            </h2>
            <p className="text-xs text-ink-500">
              {tx({ vi: "Thẩm định độ bão hòa 6 kênh, biên lợi nhuận POAS, LTV:CAC và kịch bản thị trường bằng khóa AI cá nhân.", en: "Audit your 6-channel saturation, POAS profit margin, LTV:CAC and market regime with your personal AI key.", zh: "使用您的个人 AI 密钥审计 6 渠道饱和度、POAS 利润率、LTV:CAC 及市场机制。" })}
            </p>
          </div>
          <button
            type="button"
            disabled={aiBusy}
            onClick={handleAskAiStrategist}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-60 text-ink-950 text-xs font-bold inline-flex items-center gap-1.5"
          >
            {aiBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            {tx({ vi: "Thẩm định Chiến dịch AI", en: "Audit Marketing Mix", zh: "审计营销组合" })}
          </button>
        </div>
        {aiAdvice && (
          <div className="p-4 rounded-xl bg-paper-100 dark:bg-ink-950 border border-paper-200 dark:border-ink-800 text-xs leading-relaxed whitespace-pre-wrap">
            {aiAdvice}
          </div>
        )}
      </section>

      {/* Ecosystem Cross-Links */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        <Link
          to="/digital-marketing/"
          className="p-4 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 hover:border-[#146EBE] transition-colors flex items-start gap-3"
        >
          <BookOpen className="w-5 h-5 text-[#146EBE] shrink-0 mt-0.5" />
          <div>
            <div className="font-bold">{tx({ vi: "Chuyên mục Digital Marketing", en: "Digital Marketing Research Pillar", zh: "数字营销研究支柱" })}</div>
            <div className="text-ink-500 mt-0.5">{tx({ vi: "Đọc bài nghiên cứu & chiến lược thực chiến.", en: "Read empirical studies & strategy articles.", zh: "阅读实证研究与策略文章。" })}</div>
          </div>
        </Link>
        <Link
          to="/course/khoa-hoc-digital-marketing-2023/"
          className="p-4 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 hover:border-[#146EBE] transition-colors flex items-start gap-3"
        >
          <TrendingDown className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold">{tx({ vi: "Khóa học Digital Marketing Miễn phí", en: "Free Digital Marketing Video Course", zh: "免费数字营销视频课程" })}</div>
            <div className="text-ink-500 mt-0.5">{tx({ vi: "8 buổi học bài bản từ SEO, Content đến Quảng cáo.", en: "8 structured sessions from SEO to Media Buying.", zh: "8 节从 SEO 到媒介购买的系统课程。" })}</div>
          </div>
        </Link>
        <Link
          to="/luyen-tap/"
          className="p-4 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 hover:border-[#146EBE] transition-colors flex items-start gap-3"
        >
          <Award className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold">{tx({ vi: "Đấu trường Trắc nghiệm Marketing", en: "Digital Marketing Practice Arena", zh: "数字营销实战竞技场" })}</div>
            <div className="text-ink-500 mt-0.5">{tx({ vi: "Luyện thi kiến thức & tích thêm VNE Points.", en: "Test knowledge & earn more VNE Points.", zh: "测试知识并赚取更多 VNE 积分。" })}</div>
          </div>
        </Link>
      </section>
    </div>
  );
};
