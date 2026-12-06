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
  Cpu,
  Database,
  Flame,
  FlaskConical,
  History,
  Layers,
  Loader2,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Upload,
  Zap,
} from 'lucide-react';
import { searchCatalogContext, type RagContextItem } from '../../core/data/catalogService.ts';
import { useTranslation } from '../../core/i18n/index.ts';
import { useSEO } from '../../core/seo/useSEO.ts';
import { callUserAI } from '../ai/userAIService.ts';
import {
  claimPracticePoints,
  getPointsState,
  POINTS_UPDATED_EVENT,
  spendVnePoints,
} from '../game/vneGameService.ts';
import { AI_SKILLS_CATALOG } from '../skills/aiSkillsData.ts';
import {
  AI_DATASET_PRESETS,
  analyzeCsvText,
  evaluateAgenticRag,
  evaluateDataPipeline,
  evaluateMlEconometrics,
  evaluateMlopsStress,
  MLOPS_CRISIS_SCENARIOS,
  runFourEpochAiSprint,
  type AgentModelTier,
  type AiDatasetId,
  type AiSprintResult,
  type CsvProfileSummary,
  type ImbalanceMethod,
  type ImputationMethod,
  type MlModelArch,
  type MlopsCrisisId,
  type SplitStrategy,
} from './aiDataModelsService.ts';
import { SIM_MENU_ITEMS } from './simLabsService.ts';
import { tx } from '../../core/i18n/i18nService.ts';

type AiLabTabId = 'pipeline' | 'econometrics' | 'agent_rag' | 'mlops';

interface AiSprintHistoryEntry {
  id: string;
  datasetName: string;
  crisisName: string;
  avgF1Pct: number;
  avgHallucinationPct: number;
  avgNetRoiPct: number;
  passed: boolean;
  rewardVne: number;
  createdAt: string;
}

const KEY_AI_SPRINT_HISTORY = 'vne_ai_data_sprint_history_v1';
const SPRINT_ENTRY_COST_VNE = 15;
const SPRINT_WIN_REWARD_VNE = 25;
const DAILY_SPRINT_REWARD_CAP = 3;

const FEATURED_SKILL_SLUGS = [
  'citation-integrity-check',
  'research-gap-finder',
  'nhan-xet-khoa-luan-nghien-cuu',
  'academic-english-check',
  'find-citation-support',
  'q1-doctoral-dissertation',
];

function readSprintHistory(): AiSprintHistoryEntry[] {
  try {
    const raw = localStorage.getItem(KEY_AI_SPRINT_HISTORY);
    return raw ? (JSON.parse(raw) as AiSprintHistoryEntry[]) : [];
  } catch {
    return [];
  }
}

export const AIDataLabPage: React.FC = () => {
  const { lang, isEn } = useTranslation();
  const meta = SIM_MENU_ITEMS.find((m) => m.slug === 'ai-data-lab') || SIM_MENU_ITEMS[11];

  useSEO({
    title: tx({ vi: "Phòng Thí nghiệm AI, Học máy Kinh tế & Pipeline Dữ liệu lớn | VNEconomics", en: "AI, Econometric ML & Agentic Data Pipeline Lab | VNEconomics", zh: "AI、计量经济学机器学习与智能数据管道实验室 | VNEconomics" }),
    description: isEn ? meta.descEn : meta.descVi,
    canonicalPath: '/mo-phong/ai-data-lab/',
  });

  const [activeTab, setActiveTab] = useState<AiLabTabId>('pipeline');
  const [points, setPoints] = useState(() => getPointsState().totalPoints);
  const [notice, setNotice] = useState<{ ok: boolean; msg: string } | null>(null);

  // Dataset Selection
  const [datasetId, setDatasetId] = useState<AiDatasetId>('sme_credit');
  const activeDataset = useMemo(
    () => AI_DATASET_PRESETS.find((d) => d.id === datasetId) || AI_DATASET_PRESETS[0],
    [datasetId],
  );

  // Tab 1: Data-Centric Pipeline & Scaling Laws
  const [sampleSize, setSampleSize] = useState(40000);
  const [imputation, setImputation] = useState<ImputationMethod>('knn_mice');
  const [winsorizePct, setWinsorizePct] = useState(2);
  const [labelDenoisingPct, setLabelDenoisingPct] = useState(65);
  const [imbalance, setImbalance] = useState<ImbalanceMethod>('class_weights');
  const [vifPruning, setVifPruning] = useState(true);
  const [splitStrategy, setSplitStrategy] = useState<SplitStrategy>('chronological');

  // Optional local CSV Profiler
  const [csvInput, setCsvInput] = useState('');
  const [csvSummary, setCsvSummary] = useState<CsvProfileSummary | null>(null);

  // Tab 2: Econometric ML, ROC/AUC & Cost Matrix
  const [arch, setArch] = useState<MlModelArch>('xgboost');
  const [threshold, setThreshold] = useState(0.45);
  const [regLambda, setRegLambda] = useState(2.0);
  const [tpValueM, setTpValueM] = useState(activeDataset.defaultCostMatrix.tpValueM);
  const [fpCostM, setFpCostM] = useState(activeDataset.defaultCostMatrix.fpCostM);
  const [fnCostM, setFnCostM] = useState(activeDataset.defaultCostMatrix.fnCostM);

  // Tab 3: Agentic RAG, SKILL.md & Tokenomics
  const [attachedSkills, setAttachedSkills] = useState<string[]>([
    'citation-integrity-check',
    'research-gap-finder',
  ]);
  const [chunkSize, setChunkSize] = useState(512);
  const [topK, setTopK] = useState(5);
  const [hybridSearch, setHybridSearch] = useState(true);
  const [promptCaching, setPromptCaching] = useState(true);
  const [temperature, setTemperature] = useState(0.2);
  const [modelTier, setModelTier] = useState<AgentModelTier>('flash');
  const [ragQuery, setRagQuery] = useState('');
  const [ragResults, setRagResults] = useState<RagContextItem[]>([]);

  // Tab 4: MLOps Drift & 4-Epoch Arena
  const [crisisId, setCrisisId] = useState<MlopsCrisisId>('baseline');
  const activeCrisis = useMemo(
    () => MLOPS_CRISIS_SCENARIOS.find((c) => c.id === crisisId) || MLOPS_CRISIS_SCENARIOS[0],
    [crisisId],
  );
  const [retrainingWindow, setRetrainingWindow] = useState<'static' | 'sliding_30d'>('sliding_30d');
  const [guardrailEnabled, setGuardrailEnabled] = useState(true);
  const [sprintResult, setSprintResult] = useState<AiSprintResult | null>(null);
  const [sprintHistory, setSprintHistory] = useState<AiSprintHistoryEntry[]>(() => readSprintHistory());

  // Personal AI Chief Data Scientist (BYOK)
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

  const handleSelectDataset = (preset: (typeof AI_DATASET_PRESETS)[number]) => {
    setDatasetId(preset.id);
    setTpValueM(preset.defaultCostMatrix.tpValueM);
    setFpCostM(preset.defaultCostMatrix.fpCostM);
    setFnCostM(preset.defaultCostMatrix.fnCostM);
  };

  const featuredSkills = useMemo(
    () => AI_SKILLS_CATALOG.filter((s) => FEATURED_SKILL_SLUGS.includes(s.slug)),
    [],
  );

  // Quantitative Calculations
  const pipelineEval = useMemo(
    () =>
      evaluateDataPipeline({
        dataset: activeDataset,
        sampleSize,
        imputation,
        winsorizePct,
        labelDenoisingPct,
        imbalance,
        vifPruning,
        splitStrategy,
      }),
    [activeDataset, sampleSize, imputation, winsorizePct, labelDenoisingPct, imbalance, vifPruning, splitStrategy],
  );

  const mlEval = useMemo(
    () =>
      evaluateMlEconometrics({
        dataset: activeDataset,
        pipeline: pipelineEval,
        arch,
        threshold,
        regLambda,
        imbalance,
        tpValueM,
        fpCostM,
        fnCostM,
      }),
    [activeDataset, pipelineEval, arch, threshold, regLambda, imbalance, tpValueM, fpCostM, fnCostM],
  );

  const ragEval = useMemo(
    () =>
      evaluateAgenticRag({
        attachedSkillCount: attachedSkills.length,
        chunkSize,
        topK,
        hybridSearch,
        promptCaching,
        temperature,
        modelTier,
      }),
    [attachedSkills.length, chunkSize, topK, hybridSearch, promptCaching, temperature, modelTier],
  );

  const mlopsStress = useMemo(
    () =>
      evaluateMlopsStress({
        mlEval,
        ragEval,
        crisis: activeCrisis,
        retrainingWindow,
        guardrailEnabled,
      }),
    [mlEval, ragEval, activeCrisis, retrainingWindow, guardrailEnabled],
  );

  // SVG 1: Learning Curve
  const learningSvg = useMemo(() => {
    const w = 380;
    const h = 185;
    const pad = 28;
    const pts = pipelineEval.learningCurve;
    const minY = 45;
    const maxY = 100;

    const toSvg = (idx: number, score: number) => ({
      cx: pad + (idx / Math.max(1, pts.length - 1)) * (w - pad * 2),
      cy: h - pad - ((score - minY) / (maxY - minY)) * (h - pad * 2),
    });

    const inPath = pts
      .map((p, idx) => {
        const pt = toSvg(idx, p.inSampleScore);
        return `${idx === 0 ? 'M' : 'L'}${pt.cx.toFixed(1)},${pt.cy.toFixed(1)}`;
      })
      .join(' ');

    const oosPath = pts
      .map((p, idx) => {
        const pt = toSvg(idx, p.outOfSampleScore);
        return `${idx === 0 ? 'M' : 'L'}${pt.cx.toFixed(1)},${pt.cy.toFixed(1)}`;
      })
      .join(' ');

    return { w, h, pad, pts, inPath, oosPath, toSvg };
  }, [pipelineEval.learningCurve]);

  // SVG 2: ROC Curve
  const rocSvg = useMemo(() => {
    const w = 320;
    const h = 210;
    const pad = 28;
    const toSvg = (fpr: number, tpr: number) => ({
      cx: pad + fpr * (w - pad * 2),
      cy: h - pad - tpr * (h - pad * 2),
    });

    const pathD = [
      toSvg(0, 0),
      ...mlEval.rocCurve.map((p) => toSvg(p.fpr, p.tpr)),
      toSvg(1, 1),
    ]
      .map((pt, idx) => `${idx === 0 ? 'M' : 'L'}${pt.cx.toFixed(1)},${pt.cy.toFixed(1)}`)
      .join(' ');

    const curPt = toSvg(mlEval.currentPoint.fpr, mlEval.currentPoint.tpr);
    const diagStart = toSvg(0, 0);
    const diagEnd = toSvg(1, 1);

    return { w, h, pad, pathD, curPt, diagStart, diagEnd };
  }, [mlEval.rocCurve, mlEval.currentPoint]);

  // SVG 3: Pareto Cost vs Factuality
  const paretoSvg = useMemo(() => {
    const w = 360;
    const h = 180;
    const pad = 28;
    const maxCost = Math.max(0.5, ...ragEval.tierBenchmarks.map((b) => b.costPer1kUsd)) * 1.15;
    const minFact = 50;
    const maxFact = 100;

    const toSvg = (cost: number, fact: number) => ({
      cx: pad + (cost / maxCost) * (w - pad * 2),
      cy: h - pad - ((fact - minFact) / (maxFact - minFact)) * (h - pad * 2),
    });

    return { w, h, pad, toSvg };
  }, [ragEval.tierBenchmarks]);

  const handleToggleSkill = (slug: string) => {
    setAttachedSkills((prev) => {
      if (prev.includes(slug)) return prev.filter((s) => s !== slug);
      if (prev.length >= 3) {
        setNotice({
          ok: false,
          msg: tx({ vi: "Chỉ nên gắn tối đa 3 gói SKILL.md cùng lúc để tránh phình System Prompt & loãng chú ý.", en: "Maximum 3 SKILL.md modules can be mounted simultaneously to avoid context bloat.", zh: "最多可同时加载 3 个 AI 技能模块，以避免上下文过载。" }),
        });
        return prev;
      }
      return [...prev, slug];
    });
  };

  const handleTestRag = (e: React.FormEvent) => {
    e.preventDefault();
    const q = ragQuery.trim() || (tx({ vi: "Kinh tế số Việt Nam", en: "Digital Economy Vietnam", zh: "数字经济越南" }));
    const matched = searchCatalogContext(q, Math.min(8, topK), lang);
    setRagResults(matched);
  };

  const handleCsvAnalyze = () => {
    const summary = analyzeCsvText(csvInput);
    if (!summary) {
      setNotice({
        ok: false,
        msg: tx({ vi: "Định dạng CSV chưa hợp lệ. Hãy dán ít nhất 1 dòng tiêu đề và 1 dòng dữ liệu phân cách bằng dấu phẩy.", en: "Invalid CSV format. Paste a header row plus at least 1 data row separated by commas.", zh: "无效的 CSV 格式。请粘贴一行表头和至少一行用逗号分隔的数据行。" }),
      });
      return;
    }
    setCsvSummary(summary);
    setNotice({
      ok: true,
      msg: isEn
        ? `Analyzed ${summary.rowCount} rows × ${summary.colCount} columns locally in browser (${summary.missingRatePct}% missing).`
        : `Đã kiểm toán cục bộ ${summary.rowCount} dòng × ${summary.colCount} cột (${summary.missingRatePct}% dữ liệu khuyết).`,
    });
  };

  const handleCsvFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      setCsvInput(text.slice(0, 40_000));
      const summary = analyzeCsvText(text.slice(0, 40_000));
      if (summary) setCsvSummary(summary);
    };
    reader.readAsText(file);
  };

  const handleRunSprint = () => {
    const spend = spendVnePoints(SPRINT_ENTRY_COST_VNE, 'AI & MLOps 4-Epoch Sprint');
    if (!spend.ok) {
      refreshPoints(false, spend.message);
      return;
    }

    const res = runFourEpochAiSprint({
      mlEval,
      ragEval,
      crisis: activeCrisis,
      retrainingWindow,
      guardrailEnabled,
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
          ? `AI & MLOps Sprint Win (F1 ${res.avgF1Pct}%, Hallucination ${res.avgHallucinationPct}%)`
          : `Thưởng Đấu trường AI Pipeline (F1 ${res.avgF1Pct}%, Ảo giác ${res.avgHallucinationPct}%)`,
      );
      if (claim.ok) rewardVne = SPRINT_WIN_REWARD_VNE;
    }

    const entry: AiSprintHistoryEntry = {
      id: `aisprint_${Date.now()}`,
      datasetName: isEn ? activeDataset.titleEn : activeDataset.titleVi,
      crisisName: isEn ? activeCrisis.titleEn : activeCrisis.titleVi,
      avgF1Pct: res.avgF1Pct,
      avgHallucinationPct: res.avgHallucinationPct,
      avgNetRoiPct: res.avgNetRoiPct,
      passed: res.passedBenchmark,
      rewardVne,
      createdAt: new Date().toISOString(),
    };

    const nextHistory = [entry, ...sprintHistory].slice(0, 10);
    setSprintHistory(nextHistory);
    try {
      localStorage.setItem(KEY_AI_SPRINT_HISTORY, JSON.stringify(nextHistory));
    } catch {
      // Ignore storage quota errors
    }

    if (res.passedBenchmark) {
      refreshPoints(
        true,
        rewardVne > 0
          ? isEn
            ? `4-Epoch Production Sprint PASSED (F1 ${res.avgF1Pct}%, Hallucination ${res.avgHallucinationPct}%)! Earned +${rewardVne} VNE.`
            : `Đấu trường AI 4-Epoch ĐẠT CHUẨN (F1 ${res.avgF1Pct}%, Ảo giác ${res.avgHallucinationPct}%)! Nhận thưởng +${rewardVne} VNE.`
          : isEn
            ? `Sprint PASSED (F1 ${res.avgF1Pct}%)! Daily reward cap (${DAILY_SPRINT_REWARD_CAP}/day) reached.`
            : `Sprint ĐẠT CHUẨN (F1 ${res.avgF1Pct}%)! Đã đạt giới hạn nhận thưởng hôm nay (${DAILY_SPRINT_REWARD_CAP} lượt/ngày).`,
      );
    } else {
      refreshPoints(
        false,
        isEn
          ? `Sprint finished: F1 ${res.avgF1Pct}%, Hallucination ${res.avgHallucinationPct}%, ROI ${res.avgNetRoiPct}%. Target: F1 ≥ 82%, Hallucination < 8%, ROI > 0%.`
          : `Hoàn tất 4-Epoch: F1 ${res.avgF1Pct}%, Ảo giác ${res.avgHallucinationPct}%, ROI ${res.avgNetRoiPct}%. Cần đạt F1 ≥ 82%, Ảo giác < 8%, ROI > 0%.`,
      );
    }
  };

  const handleAskAiScientist = async () => {
    setAiBusy(true);
    setAiAdvice('');
    try {
      const prompt = isEn
        ? `Act as a Chief Data Scientist & MLOps Architect. Audit this setup:
1) Dataset: ${activeDataset.titleEn}, Clean Rows: ${pipelineEval.effectiveCleanRows}, Split: ${splitStrategy}, Diagnosis: ${pipelineEval.diagnosis}.
2) ML Model: ${arch}, AUC ${mlEval.auc}, F1 ${mlEval.f1Pct}%, Threshold ${threshold} (Optimal ${mlEval.optimalThreshold}), Profit ${mlEval.expectedProfitM}M VND.
3) Agentic RAG: ${attachedSkills.length} SKILL.md mounted, Chunk ${chunkSize}, Top-K ${topK}, Hybrid ${hybridSearch}, Hallucination ${ragEval.hallucinationRatePct}%, Cost $${ragEval.costPer1kQueriesUsd}/1k queries.
4) Drift Scenario: ${activeCrisis.titleEn}, PSI ${mlopsStress.psi}, Stressed F1 ${mlopsStress.stressedF1Pct}%, Net ROI ${mlopsStress.netAiRoiPct}%.
Give 3 concise, high-impact technical & economic recommendations.`
        : `Đóng vai Trưởng phòng Khoa học Dữ liệu & Kiến trúc sư MLOps. Thẩm định cấu hình sau:
1) Tập dữ liệu: ${activeDataset.titleVi}, Dòng sạch: ${pipelineEval.effectiveCleanRows}, Chia tập: ${splitStrategy}, Chẩn đoán: ${pipelineEval.diagnosis}.
2) Mô hình ML: ${arch}, AUC ${mlEval.auc}, F1 ${mlEval.f1Pct}%, Ngưỡng τ=${threshold} (Tối ưu τ*=${mlEval.optimalThreshold}), Lợi nhuận kỳ vọng ${mlEval.expectedProfitM} triệu VNĐ.
3) Agentic RAG: Gắn ${attachedSkills.length} SKILL.md, Chunk ${chunkSize}, Top-K ${topK}, Hybrid Search: ${hybridSearch ? 'Có' : 'Không'}, Ảo giác ${ragEval.hallucinationRatePct}%, Chi phí $${ragEval.costPer1kQueriesUsd}/1k truy vấn.
4) Kịch bản Drift: ${activeCrisis.titleVi}, PSI ${mlopsStress.psi}, F1 sau sốc ${mlopsStress.stressedF1Pct}%, ROI ròng ${mlopsStress.netAiRoiPct}%.
Đưa ra 3 khuyến nghị kỹ thuật & kinh tế học sắc bén để loại bỏ rò rỉ dữ liệu, giảm ảo giác và tối ưu ROI.`;

      const reply = await callUserAI({ prompt });
      setAiAdvice(reply);
    } catch (err) {
      refreshPoints(
        false,
        err instanceof Error
          ? err.message
          : tx({ vi: "Hãy kết nối API Key AI cá nhân tại Trợ lý AI để dùng Cố vấn Khoa học Dữ liệu.", en: "Configure your personal AI Key in AI Lab to use the Chief Data Scientist Advisor.", zh: "在 AI 实验室中配置您的个人 AI 密钥以使用首席数据科学家顾问。" }),
      );
    } finally {
      setAiBusy(false);
    }
  };

  const tabs: { id: AiLabTabId; vi: string; en: string; icon: React.ReactNode }[] = [
    { id: 'pipeline', vi: '1. Làm sạch Dữ liệu & Scaling Laws', en: '1. Data Cleaning & Scaling Laws', icon: <Database className="w-4 h-4" /> },
    { id: 'econometrics', vi: '2. Học máy Kinh tế, ROC & Chi phí', en: '2. Econometric ML, ROC & Profit', icon: <TrendingUp className="w-4 h-4" /> },
    { id: 'agent_rag', vi: '3. Ghép SKILL.md, RAG & Tokenomics', en: '3. SKILL.md, RAG & Tokenomics', icon: <Layers className="w-4 h-4" /> },
    { id: 'mlops', vi: '4. Stress-Test Drift & Đấu trường AI', en: '4. MLOps Drift & AI Arena', icon: <Zap className="w-4 h-4" /> },
  ];

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-5">
      {/* Header Banner */}
      <section className="rounded-2xl bg-gradient-to-r from-[#0F172A] via-[#0F4C81] to-[#0D9488] text-white p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-2 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/learn-and-earn/"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[11px] font-bold"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> {tx({ vi: "Trung tâm Mô phỏng", en: "Sim Hub", zh: "模拟中心" })}
            </Link>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-300/30 text-[10px] font-bold text-emerald-200">
              <ShieldCheck className="w-3 h-3" /> {tx({ vi: "Sandbox 0đ + Đấu trường AI", en: "$0 Sandbox + MLOps Arena", zh: "¥0 沙盒 + MLOps 竞技场" })}
            </span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold flex items-center gap-2.5">
            <Cpu className="w-7 h-7 text-teal-300 shrink-0" />
            <span>
              {tx({ vi: "Phòng Thí nghiệm AI, Học máy Kinh tế & Pipeline Dữ liệu lớn", en: "AI, Econometric ML & Agentic Data Pipeline Lab", zh: "AI、计量经济学机器学习与智能数据管道实验室" })}
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-sky-100/90">
            {tx({ vi: "Thử nghiệm Quy luật Mở rộng dữ liệu sạch, bẫy rò rỉ tương lai (Data Leakage), tối ưu ngưỡng lợi nhuận ROC/AUC, ghép SKILL.md + RAG Tokenomics và kiểm định trôi dạt PSI.", en: "Experiment with Data-Centric Scaling Laws, Look-ahead Leakage traps, ROC/AUC Cost-Matrix optimization, SKILL.md + RAG Tokenomics, and PSI Drift stress-tests.", zh: "体验以数据为中心的扩展定律、前视泄漏陷阱、ROC/AUC 成本矩阵优化、SKILL.md + RAG 代币经济学以及 PSI 漂移压力测试。" })}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="px-4 py-3 rounded-xl bg-white/10 border border-white/15">
            <div className="text-[11px] text-sky-100/80">{tx({ vi: "Số dư Ví VNE", en: "Wallet Balance", zh: "VNE 钱包余额" })}</div>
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

      {/* Live AI/ML Telemetry Strip */}
      <div className="rounded-xl border border-paper-300 dark:border-ink-800 bg-ink-950 text-paper-50 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs tabular-nums">
        <div className="flex items-center gap-2 font-bold">
          <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse" />
          <span>{tx({ vi: "CHỈ SỐ PIPELINE AI", en: "PIPELINE TELEMETRY", zh: "管道遥测指标" })}</span>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <span>
            {tx({ vi: "Độ chính xác thực:", en: "OOS Score:", zh: "样本外得分：" })}{' '}
            <strong className="text-teal-300">{pipelineEval.outOfSampleScore}%</strong>
          </span>
          <span>
            AUC-ROC: <strong className="text-sky-300">{mlEval.auc}</strong>
          </span>
          <span>
            F1-Score: <strong className="text-emerald-300">{mlEval.f1Pct}%</strong>
          </span>
          <span>
            {tx({ vi: "Ảo giác RAG:", en: "Hallucination:", zh: "幻觉率：" })}{' '}
            <strong className={ragEval.hallucinationRatePct < 8 ? 'text-emerald-300' : 'text-rose-400'}>
              {ragEval.hallucinationRatePct}%
            </strong>
          </span>
          <span>
            PSI Drift:{' '}
            <strong className={mlopsStress.psi < 0.15 ? 'text-emerald-300' : mlopsStress.psi < 0.25 ? 'text-amber-300' : 'text-rose-400'}>
              {mlopsStress.psi}
            </strong>
          </span>
        </div>
        <Link to="/ai-skills/" className="text-teal-300 hover:underline font-semibold">
          {tx({ vi: "Kho AI Skills (SKILL.md) →", en: "AI Skills Hub →", zh: "AI 技能中心 →" })}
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

      {/* Dataset Selector */}
      <section className="p-4 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-bold text-ink-600 dark:text-ink-300">
            {tx({ vi: "Tập Dữ liệu Bài toán:", en: "Economic Dataset:", zh: "经济数据集：" })}
          </span>
          {AI_DATASET_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleSelectDataset(preset)}
              className={`px-3 py-1.5 rounded-xl font-bold border transition-colors ${
                datasetId === preset.id
                  ? 'bg-[#0F4C81] text-white border-[#0F4C81]'
                  : 'border-paper-300 dark:border-ink-700 hover:border-[#0F4C81]'
              }`}
            >
              {isEn ? preset.titleEn : preset.titleVi}
            </button>
          ))}
        </div>
        <div className="text-[11px] text-ink-500 dark:text-ink-400">
          {isEn ? activeDataset.descEn : activeDataset.descVi}
        </div>
      </section>

      {/* Module Tabs */}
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
                  ? 'bg-[#0F4C81] text-white border-[#0F4C81] shadow-sm'
                  : 'bg-paper-50 dark:bg-ink-900 border-paper-300 dark:border-ink-800 text-ink-700 dark:text-ink-300 hover:border-[#0F4C81]'
              }`}
            >
              {t.icon}
              <span className="truncate">{isEn ? t.en : t.vi}</span>
            </button>
          );
        })}
      </div>

      {/* ================================================================== */}
      {/* TAB 1: DATA-CENTRIC PIPELINE & SCALING LAWS                        */}
      {/* ================================================================== */}
      {activeTab === 'pipeline' && (
        <div className="space-y-5">
          <div className="p-4 rounded-xl bg-ink-950 text-paper-50 space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span className="font-bold text-teal-300">
                {tx({ vi: "AI Hướng Dữ liệu (Data-Centric) & Quy luật Mở rộng Chinchilla", en: "Data-Centric AI & Chinchilla Scaling Laws — Quality vs. Quantity", zh: "以数据为中心的 AI 与钦奇拉扩展定律 — 质量与数量" })}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-white/10 text-amber-300 font-semibold">
                Hoffmann et al. (2022) • Andrew Ng (2021)
              </span>
            </div>
            <div className="font-mono text-xs text-emerald-300 py-1 overflow-x-auto">
              L(D, q) = E_irreducible(q) + B / (D · q)^β + Δ_leakage   |   D_clean = {pipelineEval.effectiveCleanRows.toLocaleString('en-US')}
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            {/* Controls */}
            <section className="xl:col-span-5 p-5 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-4 text-xs">
              <h2 className="font-serif text-lg font-bold flex items-center gap-2">
                <Database className="w-5 h-5 text-[#0F4C81]" />
                {tx({ vi: "Thiết kế Pipeline Làm sạch Dữ liệu", en: "Data Ingestion & Cleaning Pipeline", zh: "数据摄取与清洗管道" })}
              </h2>

              <div className="p-3.5 rounded-xl bg-paper-100 dark:bg-ink-950 space-y-1.5">
                <div className="flex justify-between font-bold">
                  <span>{tx({ vi: "Quy mô Mẫu thô (D):", en: "Raw Sample Size (D):", zh: "原始样本量 (D)：" })}</span>
                  <span className="font-mono tabular-nums text-[#0F4C81]">{sampleSize.toLocaleString('en-US')} rows</span>
                </div>
                <input
                  type="range"
                  min={2000}
                  max={500000}
                  step={2000}
                  value={sampleSize}
                  onChange={(e) => setSampleSize(Number(e.target.value))}
                  className="w-full accent-[#0F4C81]"
                />
              </div>

              <div className="space-y-1.5">
                <div className="font-bold">{tx({ vi: "1. Xử lý Dữ liệu Khuyết (Missing)", en: "1. Missing Value Imputation", zh: "1. 缺失值插补" })}</div>
                <div className="grid grid-cols-3 gap-2">
                  {([
                    { id: 'drop', vi: 'Bỏ dòng (Drop)', en: 'Drop Rows' },
                    { id: 'median', vi: 'Trung vị (Median)', en: 'Median' },
                    { id: 'knn_mice', vi: 'KNN / MICE', en: 'KNN / MICE' },
                  ] as const).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setImputation(m.id)}
                      className={`py-2 px-2 rounded-lg font-semibold border ${
                        imputation === m.id
                          ? 'bg-[#0F4C81] text-white border-[#0F4C81]'
                          : 'border-paper-300 dark:border-ink-700'
                      }`}
                    >
                      {isEn ? m.en : m.vi}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-paper-100 dark:bg-ink-950 space-y-1.5">
                <div className="flex justify-between font-bold">
                  <span>{tx({ vi: "Mức độ Làm sạch Nhãn nhiễu:", en: "Label Denoising Effort:", zh: "标签去噪工作量：" })}</span>
                  <span className="font-mono tabular-nums text-emerald-600">{labelDenoisingPct}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={labelDenoisingPct}
                  onChange={(e) => setLabelDenoisingPct(Number(e.target.value))}
                  className="w-full accent-[#0D9488]"
                />
              </div>

              <div className="p-3.5 rounded-xl bg-paper-100 dark:bg-ink-950 space-y-1.5">
                <div className="flex justify-between font-bold">
                  <span>{tx({ vi: "Cắt ngưỡng Ngoại lai (Winsorize):", en: "Outlier Winsorization:", zh: "异常值缩尾处理：" })}</span>
                  <span className="font-mono tabular-nums">{winsorizePct}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={5}
                  step={1}
                  value={winsorizePct}
                  onChange={(e) => setWinsorizePct(Number(e.target.value))}
                  className="w-full accent-[#0F4C81]"
                />
              </div>

              <div className="space-y-1.5">
                <div className="font-bold">{tx({ vi: "2. Chiến lược Chia tập Kiểm định", en: "2. Validation Split Strategy", zh: "2. 验证拆分策略" })}</div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSplitStrategy('chronological')}
                    className={`py-2 px-3 rounded-lg font-semibold border ${
                      splitStrategy === 'chronological'
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'border-paper-300 dark:border-ink-700'
                    }`}
                  >
                    {tx({ vi: "Theo Trình tự Thời gian", en: "Chronological (Time-Safe)", zh: "按时间顺序（时间安全）" })}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSplitStrategy('random')}
                    className={`py-2 px-3 rounded-lg font-semibold border ${
                      splitStrategy === 'random'
                        ? 'bg-rose-600 text-white border-rose-600'
                        : 'border-paper-300 dark:border-ink-700'
                    }`}
                  >
                    {tx({ vi: "Trộn ngẫu nhiên (Dễ Rò rỉ)", en: "Random Shuffle (Leakage Risk)", zh: "随机洗牌（存在泄漏风险）" })}
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <label className="inline-flex items-center gap-2 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={vifPruning}
                    onChange={(e) => setVifPruning(e.target.checked)}
                    className="rounded border-paper-300 text-[#0F4C81]"
                  />
                  <span>{tx({ vi: "Lọc Đa cộng tuyến VIF (< 5)", en: "VIF Multicollinearity Pruning (< 5)", zh: "VIF 多重共线性剔除 (< 5)" })}</span>
                </label>
                <select
                  value={imbalance}
                  onChange={(e) => setImbalance(e.target.value as ImbalanceMethod)}
                  className="px-2.5 py-1.5 rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 font-semibold"
                >
                  <option value="none">{tx({ vi: "Không cân bằng lớp", en: "No Rebalancing", zh: "无重新平衡" })}</option>
                  <option value="class_weights">{tx({ vi: "Trọng số lớp (Weights)", en: "Class Weights", zh: "类别权重" })}</option>
                  <option value="smote">SMOTE Oversampling</option>
                </select>
              </div>
            </section>

            {/* Right: Learning Curve + Diagnostics + Optional Local CSV Profiler */}
            <div className="xl:col-span-7 space-y-5">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
                <div className="p-3.5 rounded-xl bg-paper-50 dark:bg-ink-900 border border-paper-300 dark:border-ink-800">
                  <div className="text-[11px] text-ink-500">{tx({ vi: "Chất lượng Dữ liệu", en: "Data Quality (q)", zh: "数据质量 (q)" })}</div>
                  <div className="text-xl font-extrabold text-teal-600">{pipelineEval.dataQualityScore}/100</div>
                </div>
                <div className="p-3.5 rounded-xl bg-paper-50 dark:bg-ink-900 border border-paper-300 dark:border-ink-800">
                  <div className="text-[11px] text-ink-500">{tx({ vi: "Điểm trên tập Train", en: "In-Sample Score", zh: "样本内分数" })}</div>
                  <div className="text-xl font-extrabold text-sky-600">{pipelineEval.inSampleScore}%</div>
                </div>
                <div className="p-3.5 rounded-xl bg-paper-50 dark:bg-ink-900 border border-paper-300 dark:border-ink-800">
                  <div className="text-[11px] text-ink-500">{tx({ vi: "Thực chiến (OOS)", en: "Out-of-Sample", zh: "样本外实盘" })}</div>
                  <div className="text-xl font-extrabold text-emerald-600">{pipelineEval.outOfSampleScore}%</div>
                </div>
                <div className="p-3.5 rounded-xl bg-paper-50 dark:bg-ink-900 border border-paper-300 dark:border-ink-800">
                  <div className="text-[11px] text-ink-500">{tx({ vi: "Rủi ro Rò rỉ", en: "Leakage Risk", zh: "数据泄露风险" })}</div>
                  <div className={`text-xl font-extrabold ${pipelineEval.leakageRiskPct > 10 ? 'text-rose-600' : 'text-emerald-600'}`}>
                    {pipelineEval.leakageRiskPct}%
                  </div>
                </div>
              </div>

              {/* SVG Learning Curve */}
              <section className="p-5 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-serif text-base font-bold flex items-center gap-2">
                    <Activity className="w-4 h-4 text-[#0F4C81]" />
                    {tx({ vi: "Đường cong Học tập (In-Sample vs. Out-of-Sample)", en: "Scaling Law Learning Curve (In-Sample vs. Out-of-Sample)", zh: "缩放定律学习曲线（样本内 vs 样本外）" })}
                  </h3>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      pipelineEval.diagnosis === 'optimal'
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : pipelineEval.diagnosis === 'leakage_trap'
                          ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                          : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                    }`}
                  >
                    {pipelineEval.diagnosis.replace('_', ' ')}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-ink-950 text-paper-100 border border-ink-800">
                  <svg viewBox={`0 0 ${learningSvg.w} ${learningSvg.h}`} className="w-full h-48 overflow-visible">
                    <line x1={learningSvg.pad} y1={learningSvg.h - learningSvg.pad} x2={learningSvg.w - learningSvg.pad} y2={learningSvg.h - learningSvg.pad} stroke="#334155" strokeWidth="1" />
                    <line x1={learningSvg.pad} y1={learningSvg.pad} x2={learningSvg.pad} y2={learningSvg.h - learningSvg.pad} stroke="#334155" strokeWidth="1" />
                    <path d={learningSvg.inPath} fill="none" stroke="#38BDF8" strokeWidth="2" strokeDasharray="4 3" />
                    <path d={learningSvg.oosPath} fill="none" stroke="#10B981" strokeWidth="2.5" />
                    {learningSvg.pts.map((p, idx) => {
                      const pt = learningSvg.toSvg(idx, p.outOfSampleScore);
                      return (
                        <g key={p.sampleSize}>
                          <circle cx={pt.cx} cy={pt.cy} r="3" fill="#10B981" />
                          <text x={pt.cx - 10} y={learningSvg.h - 10} fill="#94A3B8" fontSize="8">
                            {p.sampleSize >= 1000 ? `${p.sampleSize / 1000}k` : p.sampleSize}
                          </text>
                        </g>
                      );
                    })}
                    <text x={learningSvg.pad + 8} y={learningSvg.pad + 10} fill="#38BDF8" fontSize="9">
                      -- In-Sample (Train)
                    </text>
                    <text x={learningSvg.pad + 110} y={learningSvg.pad + 10} fill="#10B981" fontSize="9">
                      — Out-of-Sample (Real)
                    </text>
                  </svg>
                </div>

                {pipelineEval.diagnosis === 'leakage_trap' && (
                  <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300 flex items-start gap-2">
                    <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      {tx({ vi: "Phát hiện Bẫy Rò rỉ Tương lai (Data Leakage)! Việc trộn ngẫu nhiên chuỗi thời gian khiến mô hình nhìn trộm dữ liệu tương lai lúc Train, nhưng sập nặng khi dự báo thật.", en: "Look-ahead Data Leakage detected! Random shuffling on time-series leaks future information into training, creating fake high Train scores while failing in production.", zh: "检测到前瞻性数据泄露！对时间序列进行随机混洗会将未来信息泄露到训练集中，导致训练分数虚高但在生产环境中失效。" })}
                    </span>
                  </div>
                )}
              </section>

              {/* Local Client-Side CSV Quick Profiler */}
              <section className="p-5 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-serif text-base font-bold flex items-center gap-2">
                    <Upload className="w-4 h-4 text-[#0F4C81]" />
                    {tx({ vi: "Kiểm toán Nhanh File CSV Cá nhân (100% Tại Trình duyệt)", en: "Local CSV Quick Audit (100% In-Browser)", zh: "本地 CSV 快速审计（100% 浏览器端）" })}
                  </h3>
                  <label className="px-3 py-1.5 rounded-lg border border-paper-300 dark:border-ink-700 cursor-pointer font-semibold hover:border-[#0F4C81]">
                    <input type="file" accept=".csv,text/csv" onChange={handleCsvFileUpload} className="hidden" />
                    {tx({ vi: "Chọn file .CSV", en: "Choose .CSV File", zh: "选择 .CSV 文件" })}
                  </label>
                </div>
                <textarea
                  rows={2}
                  value={csvInput}
                  onChange={(e) => setCsvInput(e.target.value)}
                  placeholder={tx({ vi: "Hoặc dán nhanh vài dòng CSV vào đây (VD: firm,dscr,debt_ratio,default)...", en: "Or paste sample CSV rows here (e.g. firm,dscr,debt_ratio,default)...", zh: "或在此处粘贴示例 CSV 行（例如 firm,dscr,debt_ratio,default）..." })}
                  className="w-full p-2.5 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 font-mono text-[11px]"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={handleCsvAnalyze}
                    className="px-3.5 py-1.5 rounded-lg bg-[#0F4C81] text-white font-bold"
                  >
                    {tx({ vi: "Kiểm toán CSV", en: "Audit CSV Locally", zh: "本地审计 CSV" })}
                  </button>
                  {csvSummary && (
                    <span className="font-mono text-emerald-700 dark:text-emerald-300">
                      {csvSummary.rowCount} rows × {csvSummary.colCount} cols • Missing: {csvSummary.missingRatePct}%
                    </span>
                  )}
                </div>
              </section>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================== */}
      {/* TAB 2: ECONOMETRIC ML, ROC/AUC & COST-MATRIX OPTIMIZER             */}
      {/* ================================================================== */}
      {activeTab === 'econometrics' && (
        <div className="space-y-5">
          <div className="p-4 rounded-xl bg-ink-950 text-paper-50 space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span className="font-bold text-teal-300">
                {tx({ vi: "Phân loại Kinh tế lượng, Đường cong ROC/AUC & Tối ưu Ngưỡng Lợi nhuận (τ*)", en: "Econometric Classification, ROC/AUC & Profit-Maximizing Threshold (τ*)", zh: "计量经济学分类、ROC/AUC 与利润最大化阈值 (τ*) " })}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-white/10 text-amber-300 font-semibold">
                Matthews MCC • Cost-Sensitive Bayes Decision
              </span>
            </div>
            <div className="font-mono text-xs text-emerald-300 py-1 overflow-x-auto">
              E[Π(τ)] = TP·V_TP − FP·C_FP − FN·C_FN   |   Optimal τ* = {mlEval.optimalThreshold} (Max Π = {mlEval.optimalProfitM}M ₫)
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            {/* Left Controls */}
            <section className="xl:col-span-5 p-5 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-serif text-lg font-bold flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-[#0F4C81]" />
                  {tx({ vi: "Kiến trúc Mô hình & Ngưỡng Quyết định", en: "Model & Decision Threshold", zh: "模型与决策阈值" })}
                </h2>
                <button
                  type="button"
                  onClick={() => setThreshold(mlEval.optimalThreshold)}
                  className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold inline-flex items-center gap-1"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {isEn ? `Set Optimal τ* (${mlEval.optimalThreshold})` : `Đặt Ngưỡng Tối ưu τ* (${mlEval.optimalThreshold})`}
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {([
                  { id: 'logit', label: 'Logit (OLS)' },
                  { id: 'xgboost', label: 'XGBoost' },
                  { id: 'transformer', label: 'Transformer' },
                ] as const).map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => setArch(a.id)}
                    className={`py-2 px-2 rounded-lg font-bold border ${
                      arch === a.id ? 'bg-[#0F4C81] text-white border-[#0F4C81]' : 'border-paper-300 dark:border-ink-700'
                    }`}
                  >
                    {a.label}
                  </button>
                ))}
              </div>

              <div className="p-3.5 rounded-xl bg-paper-100 dark:bg-ink-950 space-y-1.5">
                <div className="flex justify-between font-bold">
                  <span>{tx({ vi: "Ngưỡng Quyết định Phân loại (τ):", en: "Classification Threshold (τ):", zh: "分类阈值 (τ)：" })}</span>
                  <span className="font-mono text-[#0F4C81]">{threshold.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={0.05}
                  max={0.95}
                  step={0.01}
                  value={threshold}
                  onChange={(e) => setThreshold(Number(e.target.value))}
                  className="w-full accent-[#0F4C81]"
                />
              </div>

              <div className="p-3.5 rounded-xl bg-paper-100 dark:bg-ink-950 space-y-1.5">
                <div className="flex justify-between font-bold">
                  <span>{tx({ vi: "Hệ số Điều chuẩn L1/L2 (λ):", en: "L1/L2 Regularization (λ):", zh: "L1/L2 正则化 (λ)：" })}</span>
                  <span className="font-mono">{regLambda.toFixed(1)}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={10}
                  step={0.5}
                  value={regLambda}
                  onChange={(e) => setRegLambda(Number(e.target.value))}
                  className="w-full"
                />
              </div>

              {/* Economic Cost Matrix */}
              <div className="space-y-2 pt-2 border-t border-paper-200 dark:border-ink-800">
                <div className="font-bold">{tx({ vi: "Ma trận Chi phí – Lợi ích Kinh tế (Triệu ₫ / Ca)", en: "Economic Cost Matrix (Million VND / Case)", zh: "经济成本矩阵（百万越南盾/案例）" })}</div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="text-[11px] text-ink-500">TP Value</label>
                    <input
                      type="number"
                      min={1}
                      value={tpValueM}
                      onChange={(e) => setTpValueM(Math.max(1, Number(e.target.value)))}
                      className="w-full mt-1 px-2.5 py-1.5 rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-ink-500">FP Cost</label>
                    <input
                      type="number"
                      min={0}
                      value={fpCostM}
                      onChange={(e) => setFpCostM(Math.max(0, Number(e.target.value)))}
                      className="w-full mt-1 px-2.5 py-1.5 rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-ink-500">FN Cost</label>
                    <input
                      type="number"
                      min={0}
                      value={fnCostM}
                      onChange={(e) => setFnCostM(Math.max(0, Number(e.target.value)))}
                      className="w-full mt-1 px-2.5 py-1.5 rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 font-mono"
                    />
                  </div>
                </div>
              </div>

              {mlEval.accuracyParadoxWarning && (
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 flex items-start gap-2">
                  <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    {isEn
                      ? `Accuracy Paradox! Accuracy is ${mlEval.accuracyPct}%, yet Recall is only ${mlEval.recallPct}% — missing critical minority cases.`
                      : `Bẫy Độ chính xác (Accuracy Paradox)! Accuracy đạt ${mlEval.accuracyPct}% nhưng Recall chỉ ${mlEval.recallPct}%, bỏ sót nghiêm trọng nhóm rủi ro!`}
                  </span>
                </div>
              )}
            </section>

            {/* Right: ROC Curve + Confusion Matrix + SHAP */}
            <div className="xl:col-span-7 space-y-5">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
                <div className="p-3.5 rounded-xl bg-paper-50 dark:bg-ink-900 border border-paper-300 dark:border-ink-800">
                  <div className="text-[11px] text-ink-500">AUC-ROC / MCC</div>
                  <div className="text-lg font-extrabold text-[#0F4C81]">{mlEval.auc} / {mlEval.mcc}</div>
                </div>
                <div className="p-3.5 rounded-xl bg-paper-50 dark:bg-ink-900 border border-paper-300 dark:border-ink-800">
                  <div className="text-[11px] text-ink-500">Precision / Recall</div>
                  <div className="text-lg font-extrabold">{mlEval.precisionPct}% / {mlEval.recallPct}%</div>
                </div>
                <div className="p-3.5 rounded-xl bg-paper-50 dark:bg-ink-900 border border-paper-300 dark:border-ink-800">
                  <div className="text-[11px] text-ink-500">F1-Score</div>
                  <div className="text-xl font-extrabold text-emerald-600">{mlEval.f1Pct}%</div>
                </div>
                <div className="p-3.5 rounded-xl bg-paper-50 dark:bg-ink-900 border border-paper-300 dark:border-ink-800">
                  <div className="text-[11px] text-ink-500">{tx({ vi: "Lợi nhuận Kỳ vọng", en: "Net Economic Profit", zh: "净经济利润" })}</div>
                  <div className={`text-lg font-extrabold ${mlEval.expectedProfitM >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {mlEval.expectedProfitM >= 0 ? '+' : ''}{mlEval.expectedProfitM}M ₫
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* ROC Curve SVG */}
                <section className="p-4 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-2">
                  <div className="text-xs font-bold">{tx({ vi: "Đường cong ROC (TPR vs. FPR)", en: "ROC Curve (TPR vs. FPR)", zh: "ROC 曲线（TPR vs. FPR）" })}</div>
                  <div className="p-2.5 rounded-xl bg-ink-950 border border-ink-800">
                    <svg viewBox={`0 0 ${rocSvg.w} ${rocSvg.h}`} className="w-full h-44 overflow-visible">
                      <line x1={rocSvg.diagStart.cx} y1={rocSvg.diagStart.cy} x2={rocSvg.diagEnd.cx} y2={rocSvg.diagEnd.cy} stroke="#475569" strokeDasharray="4 3" strokeWidth="1" />
                      <path d={rocSvg.pathD} fill="none" stroke="#14B8A6" strokeWidth="2.5" />
                      <circle cx={rocSvg.curPt.cx} cy={rocSvg.curPt.cy} r="5" fill="#F59E0B" />
                      <text x={rocSvg.curPt.cx + 7} y={rocSvg.curPt.cy + 4} fill="#FCD34D" fontSize="9" fontWeight="bold">
                        τ={threshold.toFixed(2)}
                      </text>
                    </svg>
                  </div>
                </section>

                {/* Confusion Matrix + SHAP */}
                <section className="p-4 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-3 text-xs tabular-nums">
                  <div className="font-bold">{tx({ vi: "Ma trận Nhầm lẫn (N = 1.000 mẫu)", en: "Confusion Matrix (N = 1,000)", zh: "混淆矩阵 (N = 1,000)" })}</div>
                  <div className="grid grid-cols-2 gap-2 text-center">
                    <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30">
                      <div className="text-[10px] text-ink-500">True Positive (TP)</div>
                      <div className="text-base font-extrabold text-emerald-600">{mlEval.tp}</div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/30">
                      <div className="text-[10px] text-ink-500">False Positive (FP)</div>
                      <div className="text-base font-extrabold text-amber-600">{mlEval.fp}</div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/30">
                      <div className="text-[10px] text-ink-500">False Negative (FN)</div>
                      <div className="text-base font-extrabold text-rose-600">{mlEval.fn}</div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-sky-500/15 border border-sky-500/30">
                      <div className="text-[10px] text-ink-500">True Negative (TN)</div>
                      <div className="text-base font-extrabold text-sky-600">{mlEval.tn}</div>
                    </div>
                  </div>
                </section>
              </div>

              {/* SHAP Feature Importance */}
              <section className="p-5 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-2.5 text-xs">
                <div className="font-bold">{tx({ vi: "Giải thích Mô hình: Tầm quan trọng Biến (SHAP)", en: "SHAP Global Feature Importance", zh: "SHAP 全局特征重要性" })}</div>
                {mlEval.shapFeatures.map((f) => (
                  <div key={f.nameEn} className="space-y-1">
                    <div className="flex justify-between">
                      <span className="font-medium">{isEn ? f.nameEn : f.nameVi}</span>
                      <span className="font-mono font-bold tabular-nums">{f.weightPct}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-paper-200 dark:bg-ink-800 overflow-hidden">
                      <div className="h-full bg-[#0F4C81] rounded-full" style={{ width: `${Math.min(100, f.weightPct * 2.2)}%` }} />
                    </div>
                  </div>
                ))}
              </section>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================== */}
      {/* TAB 3: AGENTIC RAG, SKILL.MD MOUNTING & TOKENOMICS                 */}
      {/* ================================================================== */}
      {activeTab === 'agent_rag' && (
        <div className="space-y-5">
          <div className="p-4 rounded-xl bg-ink-950 text-paper-50 space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span className="font-bold text-teal-300">
                {tx({ vi: "Kiến trúc AI Agent RAG, Ghép SKILL.md & Kinh tế học Token", en: "Agentic RAG Architecture, SKILL.md Mounting & Lost-in-the-Middle Tokenomics", zh: "Agent RAG 架构、SKILL.md 挂载与迷失在中间的 Token 经济学" })}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-white/10 text-amber-300 font-semibold">
                Liu et al. (2023) • Prompt Caching & Hybrid Reranking
              </span>
            </div>
            <div className="font-mono text-xs text-emerald-300 py-1 overflow-x-auto">
              Input Tokens = {ragEval.totalInputTokens.toLocaleString('en-US')}   |   Cost/1K Queries = ${ragEval.costPer1kQueriesUsd}   |   Lost-in-Middle Penalty = -{ragEval.lostInMiddlePenaltyPct}%
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            {/* Left: SKILL.md & RAG Config */}
            <section className="xl:col-span-5 p-5 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-4 text-xs">
              <h2 className="font-serif text-lg font-bold flex items-center gap-2">
                <Layers className="w-5 h-5 text-[#0F4C81]" />
                {tx({ vi: "1. Ghép Gói SKILL.md Chuẩn Hóa (Tối đa 3)", en: "1. Mount VNEconomics SKILL.md (Max 3)", zh: "1. 挂载数字经济 SKILL.md（最多 3 个）" })}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {featuredSkills.map((sk) => {
                  const mounted = attachedSkills.includes(sk.slug);
                  return (
                    <button
                      key={sk.slug}
                      type="button"
                      onClick={() => handleToggleSkill(sk.slug)}
                      className={`p-2.5 rounded-xl border text-left transition-colors ${
                        mounted
                          ? 'bg-teal-500/15 border-teal-500 text-teal-800 dark:text-teal-200 font-bold'
                          : 'border-paper-300 dark:border-ink-700 hover:border-[#0F4C81]'
                      }`}
                    >
                      <div className="truncate">{sk.title}</div>
                      <div className="text-[10px] opacity-75 mt-0.5">{sk.primaryTag}</div>
                    </button>
                  );
                })}
              </div>

              <div className="space-y-3 pt-2 border-t border-paper-200 dark:border-ink-800">
                <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950 space-y-1">
                  <div className="flex justify-between font-bold">
                    <span>Top-K Retrieved Chunks:</span>
                    <span className="font-mono text-[#0F4C81]">K = {topK}</span>
                  </div>
                  <input type="range" min={1} max={20} value={topK} onChange={(e) => setTopK(Number(e.target.value))} className="w-full" />
                </div>

                <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950 space-y-1">
                  <div className="flex justify-between font-bold">
                    <span>Chunk Size (Tokens):</span>
                    <span className="font-mono">{chunkSize}</span>
                  </div>
                  <input type="range" min={128} max={2048} step={128} value={chunkSize} onChange={(e) => setChunkSize(Number(e.target.value))} className="w-full" />
                </div>

                <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950 space-y-1">
                  <div className="flex justify-between font-bold">
                    <span>LLM Temperature:</span>
                    <span className="font-mono">{temperature.toFixed(1)}</span>
                  </div>
                  <input type="range" min={0} max={1.4} step={0.1} value={temperature} onChange={(e) => setTemperature(Number(e.target.value))} className="w-full" />
                </div>

                <div className="flex flex-wrap gap-3">
                  <label className="inline-flex items-center gap-2 font-semibold cursor-pointer">
                    <input type="checkbox" checked={hybridSearch} onChange={(e) => setHybridSearch(e.target.checked)} />
                    <span>Hybrid Search (BM25 + Rerank)</span>
                  </label>
                  <label className="inline-flex items-center gap-2 font-semibold cursor-pointer">
                    <input type="checkbox" checked={promptCaching} onChange={(e) => setPromptCaching(e.target.checked)} />
                    <span>Prompt Caching (-75% System Cost)</span>
                  </label>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-1">
                  {(['flash', 'open_weight', 'frontier'] as AgentModelTier[]).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setModelTier(t)}
                      className={`py-2 px-2 rounded-lg font-bold border ${
                        modelTier === t ? 'bg-[#0F4C81] text-white border-[#0F4C81]' : 'border-paper-300 dark:border-ink-700'
                      }`}
                    >
                      {t === 'flash' ? 'Flash' : t === 'open_weight' ? 'Open-Weight' : 'Frontier'}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* Right: Pareto SVG + Live VNE RAG Retrieval Tester */}
            <div className="xl:col-span-7 space-y-5">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
                <div className="p-3.5 rounded-xl bg-paper-50 dark:bg-ink-900 border border-paper-300 dark:border-ink-800">
                  <div className="text-[11px] text-ink-500">{tx({ vi: "Độ chính xác Neo nguồn", en: "Grounded Factuality", zh: "基础事实准确度" })}</div>
                  <div className="text-xl font-extrabold text-emerald-600">{ragEval.groundedFactualityPct}%</div>
                </div>
                <div className="p-3.5 rounded-xl bg-paper-50 dark:bg-ink-900 border border-paper-300 dark:border-ink-800">
                  <div className="text-[11px] text-ink-500">{tx({ vi: "Tỷ lệ Ảo giác", en: "Hallucination Rate", zh: "幻觉率" })}</div>
                  <div className={`text-xl font-extrabold ${ragEval.hallucinationRatePct < 8 ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {ragEval.hallucinationRatePct}%
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-paper-50 dark:bg-ink-900 border border-paper-300 dark:border-ink-800">
                  <div className="text-[11px] text-ink-500">{tx({ vi: "Chi phí / 1K Lượt", en: "Cost / 1K Queries", zh: "成本 / 千次查询" })}</div>
                  <div className="text-xl font-extrabold text-[#0F4C81]">${ragEval.costPer1kQueriesUsd}</div>
                </div>
                <div className="p-3.5 rounded-xl bg-paper-50 dark:bg-ink-900 border border-paper-300 dark:border-ink-800">
                  <div className="text-[11px] text-ink-500">{tx({ vi: "Độ trễ Phản hồi", en: "Latency SLA", zh: "延迟 SLA" })}</div>
                  <div className="text-xl font-extrabold">{ragEval.latencyMs} ms</div>
                </div>
              </div>

              {/* SVG Pareto Frontier */}
              <section className="p-5 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-3">
                <div className="text-xs font-bold">{tx({ vi: "Đường biên Hiệu quả Pareto: Độ chính xác (%) vs. Chi phí ($ / 1K Lượt)", en: "Pareto Frontier: Grounded Factuality (%) vs. Cost ($ / 1K Queries)", zh: "帕累托前沿：基础事实准确度 (%) vs. 成本 ($ / 千次查询)" })}</div>
                <div className="p-3 rounded-xl bg-ink-950 border border-ink-800">
                  <svg viewBox={`0 0 ${paretoSvg.w} ${paretoSvg.h}`} className="w-full h-44 overflow-visible">
                    <line x1={paretoSvg.pad} y1={paretoSvg.h - paretoSvg.pad} x2={paretoSvg.w - paretoSvg.pad} y2={paretoSvg.h - paretoSvg.pad} stroke="#334155" strokeWidth="1" />
                    <line x1={paretoSvg.pad} y1={paretoSvg.pad} x2={paretoSvg.pad} y2={paretoSvg.h - paretoSvg.pad} stroke="#334155" strokeWidth="1" />
                    {ragEval.tierBenchmarks.map((b) => {
                      const pt = paretoSvg.toSvg(b.costPer1kUsd, b.factualityPct);
                      const isCur = b.tier === modelTier;
                      return (
                        <g key={b.tier}>
                          <circle cx={pt.cx} cy={pt.cy} r={isCur ? 6.5 : 4.5} fill={isCur ? '#F59E0B' : '#14B8A6'} />
                          <text x={pt.cx + 8} y={pt.cy + 4} fill={isCur ? '#FCD34D' : '#99F6E4'} fontSize="9" fontWeight={isCur ? 'bold' : 'normal'}>
                            {b.tier} (${b.costPer1kUsd}, {b.factualityPct}%)
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>
              </section>

              {/* Live VNE Knowledge Index RAG Tester */}
              <section className="p-5 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-3 text-xs">
                <div className="font-serif text-base font-bold flex items-center gap-2">
                  <Search className="w-4 h-4 text-[#0F4C81]" />
                  {isEn ? `Test Live VNEconomics RAG Index (Top-K = ${Math.min(8, topK)})` : `Thử nghiệm Truy xuất RAG Thật trên Kho VNE (Top-K = ${Math.min(8, topK)})`}
                </div>
                <form onSubmit={handleTestRag} className="flex gap-2">
                  <input
                    value={ragQuery}
                    onChange={(e) => setRagQuery(e.target.value)}
                    placeholder={tx({ vi: "Nhập từ khóa VD: Kinh tế số, Cardano dRep, Tín chỉ Carbon...", en: "Query e.g. Cardano dRep, Digital Economy, CBDC...", zh: "查询示例：Cardano dRep、数字经济、CBDC..." })}
                    className="flex-1 px-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950"
                  />
                  <button type="submit" className="px-4 py-2 rounded-xl bg-[#0F4C81] text-white font-bold">
                    {tx({ vi: "Truy xuất", en: "Retrieve", zh: "检索" })}
                  </button>
                </form>
                {ragResults.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {ragResults.map((item) => (
                      <Link
                        key={item.url}
                        to={item.url}
                        className="p-2.5 rounded-xl border border-paper-200 dark:border-ink-800 bg-paper-100 dark:bg-ink-950 hover:border-[#0F4C81]"
                      >
                        <div className="font-bold line-clamp-1">{item.title}</div>
                        <div className="text-[10px] font-mono text-teal-600 mt-0.5">{item.url}</div>
                      </Link>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================== */}
      {/* TAB 4: MLOPS DRIFT STRESS-TEST & 4-EPOCH SPRINT ARENA              */}
      {/* ================================================================== */}
      {activeTab === 'mlops' && (
        <div className="space-y-6">
          <section className="p-5 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-serif text-lg font-bold flex items-center gap-2">
                <Flame className="w-5 h-5 text-rose-500" />
                {tx({ vi: "6 Kịch bản Trôi dạt Dữ liệu & Tấn công Ngoài đời thực", en: "6 Production Drift & Adversarial Regimes", zh: "6 种生产环境漂移与对抗机制" })}
              </h2>
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <select
                  value={retrainingWindow}
                  onChange={(e) => setRetrainingWindow(e.target.value as 'static' | 'sliding_30d')}
                  className="px-3 py-1.5 rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 font-semibold"
                >
                  <option value="static">{tx({ vi: "Mô hình Tĩnh (Không Retrain)", en: "Static Model (No Retrain)", zh: "静态模型（不重新训练）" })}</option>
                  <option value="sliding_30d">{tx({ vi: "Tái huấn luyện Cửa sổ Trượt (30 ngày)", en: "Sliding-Window Retrain (30d)", zh: "滑动窗口重训 (30d)" })}</option>
                </select>
                <label className="inline-flex items-center gap-1.5 font-semibold cursor-pointer">
                  <input type="checkbox" checked={guardrailEnabled} onChange={(e) => setGuardrailEnabled(e.target.checked)} />
                  <span>{tx({ vi: "Lá chắn Guardrail", en: "Prompt Guardrail Filter", zh: "提示词安全卫士过滤" })}</span>
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {MLOPS_CRISIS_SCENARIOS.map((sc) => {
                const active = sc.id === crisisId;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => setCrisisId(sc.id)}
                    className={`p-3.5 rounded-xl border text-left transition-colors space-y-1 ${
                      active
                        ? 'border-[#0F4C81] bg-[#0F4C81]/10 dark:bg-sky-950/40'
                        : 'border-paper-300 dark:border-ink-800 bg-paper-100/70 dark:bg-ink-950 hover:border-[#0F4C81]'
                    }`}
                  >
                    <div className="text-xs font-bold leading-snug">{isEn ? sc.titleEn : sc.titleVi}</div>
                    <div className="text-[11px] text-ink-500 dark:text-ink-400">{isEn ? sc.descEn : sc.descVi}</div>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums text-xs pt-1">
              <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950">
                <div className="text-ink-500">PSI Drift Index</div>
                <div className={`text-lg font-extrabold ${mlopsStress.psi < 0.15 ? 'text-emerald-600' : 'text-rose-600'}`}>{mlopsStress.psi}</div>
              </div>
              <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950">
                <div className="text-ink-500">{tx({ vi: "F1 Sau Sốc", en: "Stressed F1", zh: "压力测试 F1" })}</div>
                <div className="text-lg font-extrabold">{mlopsStress.stressedF1Pct}%</div>
              </div>
              <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950">
                <div className="text-ink-500">{tx({ vi: "Ảo giác Sau Sốc", en: "Stressed Hallucination", zh: "压力测试幻觉率" })}</div>
                <div className="text-lg font-extrabold">{mlopsStress.stressedHallucinationPct}%</div>
              </div>
              <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950">
                <div className="text-ink-500">Net AI ROI</div>
                <div className={`text-lg font-extrabold ${mlopsStress.netAiRoiPct > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {mlopsStress.netAiRoiPct > 0 ? '+' : ''}{mlopsStress.netAiRoiPct}%
                </div>
              </div>
            </div>
          </section>

          {/* 4-Epoch Production Sprint Arena */}
          <section className="p-5 rounded-2xl border border-amber-400/50 bg-amber-50/50 dark:bg-amber-950/20 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <h2 className="font-serif text-lg font-bold flex items-center gap-2">
                  <Award className="w-5 h-5 text-amber-500" />
                  {tx({ vi: "Đấu trường Triển khai AI 4-Epoch (Thưởng VNE Points)", en: "4-Epoch Production AI Sprint (VNE Points Arena)", zh: "4-Epoch 生产 AI 冲刺（VNE 积分竞技场）" })}
                </h2>
                <p className="text-xs text-ink-600 dark:text-ink-300">
                  {isEn
                    ? `Entry: ${SPRINT_ENTRY_COST_VNE} VNE. Target across 4 epochs: Avg F1 ≥ 82%, Hallucination < 8%, Net ROI > 0% to win +${SPRINT_WIN_REWARD_VNE} VNE (max ${DAILY_SPRINT_REWARD_CAP}/day).`
                    : `Phí chạy: ${SPRINT_ENTRY_COST_VNE} VNE. Đạt chuẩn 4 Epoch (F1 TB ≥ 82%, Ảo giác < 8%, ROI > 0%) để nhận +${SPRINT_WIN_REWARD_VNE} VNE (tối đa ${DAILY_SPRINT_REWARD_CAP} lần/ngày).`}
                </p>
              </div>
              <button
                type="button"
                onClick={handleRunSprint}
                className="px-5 py-2.5 rounded-xl bg-[#0F4C81] hover:bg-[#0c3d68] text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0"
              >
                <CheckCircle2 className="w-4 h-4" />
                {isEn ? `Launch 4-Epoch Sprint (${SPRINT_ENTRY_COST_VNE} VNE)` : `Chạy Đấu trường 4-Epoch (${SPRINT_ENTRY_COST_VNE} VNE)`}
              </button>
            </div>

            {sprintResult && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 tabular-nums text-xs">
                {sprintResult.epochs.map((ep) => (
                  <div key={ep.epoch} className="p-3.5 rounded-xl bg-paper-50 dark:bg-ink-900 border border-paper-300 dark:border-ink-800 space-y-1">
                    <div className="font-bold text-ink-500">Epoch {ep.epoch}</div>
                    <div className="text-base font-extrabold text-[#0F4C81]">F1: {ep.f1Pct}%</div>
                    <div className="flex justify-between">
                      <span>PSI: <strong>{ep.psi}</strong></span>
                      <span className={ep.netRoiPct > 0 ? 'text-emerald-600 font-bold' : 'text-rose-600 font-bold'}>
                        ROI: {ep.netRoiPct}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {sprintHistory.length > 0 && (
              <div className="pt-2 space-y-2">
                <div className="text-xs font-bold flex items-center gap-1.5 text-ink-600 dark:text-ink-300">
                  <History className="w-3.5 h-3.5" /> {tx({ vi: "Lịch sử Đấu trường AI gần đây", en: "Recent AI Pipeline Sprint Logs", zh: "近期 AI 管道冲刺日志" })}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs tabular-nums">
                  {sprintHistory.slice(0, 4).map((h) => (
                    <div key={h.id} className="p-3 rounded-xl bg-paper-50 dark:bg-ink-900 border border-paper-200 dark:border-ink-800 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-bold truncate">{h.datasetName}</div>
                        <div className="text-[11px] text-ink-500 truncate">{h.crisisName}</div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className={`font-extrabold ${h.passed ? 'text-emerald-600' : 'text-rose-600'}`}>
                          F1 {h.avgF1Pct}% • ROI {h.avgNetRoiPct}%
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
      {/* PERSONAL AI CHIEF DATA SCIENTIST (BYOK)                            */}
      {/* ================================================================== */}
      <section className="p-5 sm:p-6 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <h2 className="font-serif text-base font-bold flex items-center gap-2">
              <Bot className="w-5 h-5 text-teal-600" />
              {tx({ vi: "Cố vấn Trưởng phòng Khoa học Dữ liệu AI", en: "Personal AI Chief Data Scientist Advisor", zh: "个人 AI 首席数据科学家顾问" })}
            </h2>
            <p className="text-xs text-ink-500">
              {tx({ vi: "Thẩm định rò rỉ dữ liệu, ngưỡng lợi nhuận ROC, ghép SKILL.md và trôi dạt MLOps bằng khóa AI cá nhân.", en: "Audit data leakage, ROC threshold profit, SKILL.md grounding and MLOps drift using your personal AI key.", zh: "使用您的个人 AI 密钥审计数据泄露、ROC 利润阈值、SKILL.md 准确度及 MLOps 漂移。" })}
            </p>
          </div>
          <button
            type="button"
            disabled={aiBusy}
            onClick={handleAskAiScientist}
            className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1.5"
          >
            {aiBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            {tx({ vi: "Thẩm định Pipeline AI", en: "Audit AI Pipeline", zh: "审计 AI 管道" })}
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
          to="/ai-cong-nghe/"
          className="p-4 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 hover:border-[#0F4C81] transition-colors flex items-start gap-3"
        >
          <BookOpen className="w-5 h-5 text-[#0F4C81] shrink-0 mt-0.5" />
          <div>
            <div className="font-bold">{tx({ vi: "Chuyên mục AI & Công nghệ", en: "AI & Technology Research Pillar", zh: "AI 与技术研究支柱" })}</div>
            <div className="text-ink-500 mt-0.5">{tx({ vi: "Đọc bài nghiên cứu AI & phân tích dữ liệu.", en: "Read AI architecture & econometric papers.", zh: "阅读 AI 架构与计量经济学论文。" })}</div>
          </div>
        </Link>
        <Link
          to="/ai-skills/"
          className="p-4 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 hover:border-[#0F4C81] transition-colors flex items-start gap-3"
        >
          <FlaskConical className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold">{tx({ vi: "Sàn AI Agent Skills (SKILL.md)", en: "VNEconomics AI Skills Marketplace", zh: "VNEconomics AI 技能市场" })}</div>
            <div className="text-ink-500 mt-0.5">{tx({ vi: "Tải các gói SKILL.md chuẩn học thuật & tài chính.", en: "Download SKILL.md packs for Claude & Gemini.", zh: "下载适用于 Claude 与 Gemini 的 SKILL.md 包。" })}</div>
          </div>
        </Link>
        <Link
          to="/ai-lab/"
          className="p-4 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 hover:border-[#0F4C81] transition-colors flex items-start gap-3"
        >
          <Bot className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold">{tx({ vi: "Trợ lý AI Cá nhân (BYOK)", en: "Personal AI BYOK Workspace", zh: "个人 AI 助手 (BYOK)" })}</div>
            <div className="text-ink-500 mt-0.5">{tx({ vi: "Cài đặt khóa Gemini/OpenAI để dùng Cố vấn AI.", en: "Configure Gemini/OpenAI key for AI Advisor.", zh: "为 AI 顾问配置 Gemini/OpenAI 密钥。" })}</div>
          </div>
        </Link>
      </section>
    </div>
  );
};
