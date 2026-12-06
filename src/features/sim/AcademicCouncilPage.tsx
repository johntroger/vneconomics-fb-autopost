import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  BarChart3,
  BookCheck,
  BookOpen,
  Bot,
  CheckCircle2,
  Coins,
  Copy,
  FileSearch,
  FlaskConical,
  GraduationCap,
  History,
  Layers,
  Loader2,
  Scale,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Target,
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
import { AI_SKILLS_CATALOG } from '../skills/aiSkillsData.ts';
import {
  auditAcademicManuscript,
  buildAcademicDatabaseQueries,
  COUNCIL_TIERS,
  evaluatePsychometrics,
  evaluateResearchGap,
  RESEARCH_TOPIC_PRESETS,
  REVIEWER_PERSONAS,
  runFourRoundPeerReview,
  SAMPLE_MANUSCRIPTS,
  verifyDoiViaCrossref,
  type CausalIdStrategy,
  type CouncilTierId,
  type CrossrefVerificationEntry,
  type DataDesignStrategy,
  type PeerReviewArenaResult,
  type ResearchGapType,
  type ResearchTopicId,
  type ReviewerPersonaId,
  type RevisionStrategyId,
  type VietnameseAuthorStyle,
} from './academicCouncilService.ts';
import { SIM_MENU_ITEMS } from './simLabsService.ts';
import { tx } from '../../core/i18n/i18nService.ts';

type CouncilTabId = 'gap_theory' | 'psychometrics' | 'citation_audit' | 'peer_review_arena';

interface CouncilArenaHistoryEntry {
  id: string;
  tierTitle: string;
  topicTitle: string;
  personaTitle: string;
  overallScore: number;
  verdict: PeerReviewArenaResult['verdict'];
  passed: boolean;
  rewardVne: number;
  createdAt: string;
}

const KEY_COUNCIL_HISTORY = 'vne_academic_council_history_v1';
const ARENA_ENTRY_COST_VNE = 15;
const ARENA_WIN_REWARD_VNE = 25;
const DAILY_ARENA_REWARD_CAP = 3;

const ACADEMIC_SKILL_SLUGS = [
  'q1-doctoral-dissertation',
  'research-gap-finder',
  'citation-integrity-check',
  'ra-soat-trich-dan-apa',
  'academic-english-check',
  'nhan-xet-khoa-luan-nghien-cuu',
  'nhan-xet-khoa-luan-ung-dung',
  'phan-bien-de-tai-nckh',
  'find-citation-support',
];

function readArenaHistory(): CouncilArenaHistoryEntry[] {
  try {
    const raw = localStorage.getItem(KEY_COUNCIL_HISTORY);
    return raw ? (JSON.parse(raw) as CouncilArenaHistoryEntry[]) : [];
  } catch {
    return [];
  }
}

export const AcademicCouncilPage: React.FC = () => {
  const { isEn } = useTranslation();
  const meta = SIM_MENU_ITEMS.find((m) => m.slug === 'hoi-dong-khoa-hoc') || SIM_MENU_ITEMS[12];

  useSEO({
    title: tx({ vi: "Hội đồng Phản biện Khoa học, Tâm trắc học & Kiểm toán Trích dẫn Q1 | VNEconomics", en: "Academic Peer-Review Council, Psychometrics & APA 7 Citation Lab | VNEconomics", zh: "学术同行评审委员会、心理测计量学与 APA 7 引文实验室 | VNEconomics" }),
    description: isEn ? meta.descEn : meta.descVi,
    canonicalPath: '/mo-phong/hoi-dong-khoa-hoc/',
  });

  const [activeTab, setActiveTab] = useState<CouncilTabId>('gap_theory');
  const [points, setPoints] = useState(() => getPointsState().totalPoints);
  const [notice, setNotice] = useState<{ ok: boolean; msg: string } | null>(null);

  // Global Calibration: Council Tier + Topic Preset
  const [tierId, setTierId] = useState<CouncilTierId>('q1_journal');
  const activeTier = useMemo(
    () => COUNCIL_TIERS.find((t) => t.id === tierId) || COUNCIL_TIERS[2],
    [tierId],
  );

  const [topicId, setTopicId] = useState<ResearchTopicId>('ai_banking_trust');
  const activeTopic = useMemo(
    () => RESEARCH_TOPIC_PRESETS.find((p) => p.id === topicId) || RESEARCH_TOPIC_PRESETS[0],
    [topicId],
  );

  // Tab 1: Research Gap & Desk-Reject Gatekeeper
  const [gapType, setGapType] = useState<ResearchGapType>('theoretical');
  const [soWhatScore, setSoWhatScore] = useState(8);
  const [jargonOverlapPct, setJargonOverlapPct] = useState(18);
  const [hasMediatorOrModerator, setHasMediatorOrModerator] = useState(true);
  const [hasAlignmentChain, setHasAlignmentChain] = useState(true);
  const [verifiedPrimarySourcesCount, setVerifiedPrimarySourcesCount] = useState(8);
  const [queryKeywords, setQueryKeywords] = useState(
    RESEARCH_TOPIC_PRESETS[0].keywordsEn.join(', '),
  );
  const [queryYearFrom, setQueryYearFrom] = useState(2022);

  // Tab 2: Psychometrics, Power & Endogeneity
  const [sampleN, setSampleN] = useState(340);
  const [arrowsK, setArrowsK] = useState(RESEARCH_TOPIC_PRESETS[0].defaultArrowsK);
  const [effectSizeF2, setEffectSizeF2] = useState(RESEARCH_TOPIC_PRESETS[0].defaultEffectF2);
  const [avgFactorLoading, setAvgFactorLoading] = useState(RESEARCH_TOPIC_PRESETS[0].defaultLoading);
  const [itemsPerConstruct, setItemsPerConstruct] = useState(4);
  const [interConstructCorr, setInterConstructCorr] = useState(
    RESEARCH_TOPIC_PRESETS[0].defaultInterCorr,
  );
  const [maxVif, setMaxVif] = useState(2.1);
  const [dataDesign, setDataDesign] = useState<DataDesignStrategy>('multi_wave_lagged');
  const [causalStrategy, setCausalStrategy] = useState<CausalIdStrategy>('iv_2sls_gmm');
  const [claimsCausality, setClaimsCausality] = useState(false);

  // Tab 3: Citation Integrity, APA 7, Crossref DOI & De-AI
  const [vnAuthorStyle, setVnAuthorStyle] = useState<VietnameseAuthorStyle>('full_name_vn');
  const [bodyText, setBodyText] = useState(SAMPLE_MANUSCRIPTS[0].bodyText);
  const [referenceList, setReferenceList] = useState(SAMPLE_MANUSCRIPTS[0].referenceList);
  const [doiChecking, setDoiChecking] = useState(false);
  const [doiResults, setDoiResults] = useState<CrossrefVerificationEntry[]>([]);

  // Tab 4: 6 Reviewer Personas & 4-Round Arena
  const [personaId, setPersonaId] = useState<ReviewerPersonaId>('endogeneity_hawk');
  const activePersona = useMemo(
    () => REVIEWER_PERSONAS.find((r) => r.id === personaId) || REVIEWER_PERSONAS[0],
    [personaId],
  );
  const [revisionStrategy, setRevisionStrategy] = useState<RevisionStrategyId>(
    'robustness_point_by_point',
  );
  const [arenaResult, setArenaResult] = useState<PeerReviewArenaResult | null>(null);
  const [arenaHistory, setArenaHistory] = useState<CouncilArenaHistoryEntry[]>(() =>
    readArenaHistory(),
  );

  // Personal AI Editorial Advisor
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

  const handleSelectTopic = (preset: (typeof RESEARCH_TOPIC_PRESETS)[number]) => {
    setTopicId(preset.id);
    setQueryKeywords(preset.keywordsEn.join(', '));
    setArrowsK(preset.defaultArrowsK);
    setEffectSizeF2(preset.defaultEffectF2);
    setAvgFactorLoading(preset.defaultLoading);
    setInterConstructCorr(preset.defaultInterCorr);
  };

  // Core Computations
  const gapEval = useMemo(
    () =>
      evaluateResearchGap({
        tier: activeTier,
        gapType,
        soWhatScore,
        jargonOverlapPct,
        hasMediatorOrModerator,
        hasAlignmentChain,
        verifiedPrimarySourcesCount,
      }),
    [
      activeTier,
      gapType,
      soWhatScore,
      jargonOverlapPct,
      hasMediatorOrModerator,
      hasAlignmentChain,
      verifiedPrimarySourcesCount,
    ],
  );

  const dbQueries = useMemo(
    () => buildAcademicDatabaseQueries(queryKeywords, queryYearFrom),
    [queryKeywords, queryYearFrom],
  );

  const psychEval = useMemo(
    () =>
      evaluatePsychometrics({
        tier: activeTier,
        sampleN,
        arrowsK,
        effectSizeF2,
        avgFactorLoading,
        itemsPerConstruct,
        interConstructCorr,
        maxVif,
        dataDesign,
        causalStrategy,
        claimsCausality,
      }),
    [
      activeTier,
      sampleN,
      arrowsK,
      effectSizeF2,
      avgFactorLoading,
      itemsPerConstruct,
      interConstructCorr,
      maxVif,
      dataDesign,
      causalStrategy,
      claimsCausality,
    ],
  );

  const auditEval = useMemo(
    () =>
      auditAcademicManuscript({
        bodyText,
        referenceList,
        vnAuthorStyle,
      }),
    [bodyText, referenceList, vnAuthorStyle],
  );

  const academicSkills = useMemo(
    () => AI_SKILLS_CATALOG.filter((s) => ACADEMIC_SKILL_SLUGS.includes(s.slug)),
    [],
  );

  // SVG 1: 5-Axis Editorial Readiness Radar
  const radarSvg = useMemo(() => {
    const cx = 135;
    const cy = 115;
    const maxR = 78;
    const axes = [
      { label: tx({ vi: "Tính mới", en: "Novelty", zh: "创新性" }), val: gapEval.noveltyScore },
      { label: tx({ vi: "Lý thuyết", en: "Theory", zh: "理论" }), val: gapEval.theoreticalFitScore },
      { label: tx({ vi: "Tâm trắc", en: "Methods", zh: "方法" }), val: psychEval.psychometricScore },
      { label: tx({ vi: "Nội sinh", en: "Rigor", zh: "严谨性" }), val: psychEval.rigorScore },
      { label: tx({ vi: "Trích dẫn", en: "Citations", zh: "引用" }), val: auditEval.integrityScore },
    ];
    const toPt = (idx: number, pct: number) => {
      const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / axes.length;
      const r = (Math.max(10, Math.min(100, pct)) / 100) * maxR;
      return {
        x: cx + r * Math.cos(angle),
        y: cy + r * Math.sin(angle),
        lx: cx + (maxR + 22) * Math.cos(angle),
        ly: cy + (maxR + 18) * Math.sin(angle),
      };
    };

    const userPoly = axes
      .map((a, i) => {
        const pt = toPt(i, a.val);
        return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
      })
      .join(' ');

    const thresholdPoly = axes
      .map((_, i) => {
        const pt = toPt(i, activeTier.passingScore);
        return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
      })
      .join(' ');

    return { cx, cy, maxR, axes, toPt, userPoly, thresholdPoly };
  }, [gapEval, psychEval, auditEval.integrityScore, activeTier.passingScore, isEn]);

  // SVG 2: Statistical Power (1 - Beta) vs Sample Size N
  const powerSvg = useMemo(() => {
    const w = 380;
    const h = 185;
    const pad = 28;
    const pts = psychEval.powerCurve;
    const minN = pts[0]?.n || 80;
    const maxN = pts[pts.length - 1]?.n || 900;

    const toSvg = (n: number, pwr: number) => ({
      cx: pad + ((n - minN) / Math.max(1, maxN - minN)) * (w - pad * 2),
      cy: h - pad - (pwr / 100) * (h - pad * 2),
    });

    const curveD = pts
      .map((pt, i) => {
        const p = toSvg(pt.n, pt.powerPct);
        return `${i === 0 ? 'M' : 'L'}${p.cx.toFixed(1)},${p.cy.toFixed(1)}`;
      })
      .join(' ');

    const curPt = toSvg(Math.min(maxN, Math.max(minN, sampleN)), psychEval.statisticalPowerPct);
    const y80 = toSvg(minN, 80).cy;
    return { w, h, pad, curveD, curPt, y80, pts, toSvg };
  }, [psychEval.powerCurve, psychEval.statisticalPowerPct, sampleN]);

  const handleCopyText = async (txt: string, label: string) => {
    try {
      await navigator.clipboard.writeText(txt);
      setNotice({
        ok: true,
        msg: isEn ? `Copied ${label} to clipboard!` : `Đã sao chép ${label} vào bộ nhớ tạm!`,
      });
    } catch {
      setNotice({
        ok: false,
        msg: tx({ vi: "Trình duyệt không cho phép sao chép tự động.", en: "Clipboard access denied.", zh: "剪贴板访问被拒绝。" }),
      });
    }
  };

  const handleVerifyDois = async () => {
    if (auditEval.detectedDois.length === 0) {
      setNotice({
        ok: false,
        msg: tx({ vi: "Không tìm thấy mã DOI (10.xxxx/...) trong Danh mục Tài liệu tham khảo.", en: "No DOI (10.xxxx/...) found in the Reference List.", zh: "参考文献列表中未找到 DOI（10.xxxx/...）。" }),
      });
      return;
    }
    setDoiChecking(true);
    try {
      const targets = auditEval.detectedDois.slice(0, 6);
      const res = await Promise.all(targets.map((d) => verifyDoiViaCrossref(d)));
      setDoiResults(res);
      const verifiedCount = res.filter((r) => r.exists).length;
      setNotice({
        ok: verifiedCount === res.length,
        msg: isEn
          ? `Crossref verified ${verifiedCount}/${res.length} DOIs.`
          : `Crossref đã xác thực ${verifiedCount}/${res.length} mã DOI thật.`,
      });
    } finally {
      setDoiChecking(false);
    }
  };

  const handleRunArena = () => {
    const spend = spendVnePoints(ARENA_ENTRY_COST_VNE, 'Academic Council 4-Round Peer Review');
    if (!spend.ok) {
      refreshPoints(false, spend.message);
      return;
    }

    const res = runFourRoundPeerReview({
      tier: activeTier,
      gapEval,
      psychEval,
      auditEval,
      persona: activePersona,
      revisionStrategy,
    });
    setArenaResult(res);

    let rewardVne = 0;
    const todayKey = new Date().toLocaleDateString('en-CA');
    const todayWins = arenaHistory.filter(
      (h) => h.createdAt.slice(0, 10) === todayKey && h.rewardVne > 0,
    ).length;

    if (res.passedBenchmark && todayWins < DAILY_ARENA_REWARD_CAP) {
      const claim = claimPracticePoints(
        ARENA_WIN_REWARD_VNE,
        isEn
          ? `Peer-Review Council Accepted (${res.overallScore}/100 • ${activeTier.badgeEn})`
          : `Hội đồng Khoa học Chấp thuận (${res.overallScore}/100 • ${activeTier.badgeVi})`,
      );
      if (claim.ok) rewardVne = ARENA_WIN_REWARD_VNE;
    }

    const entry: CouncilArenaHistoryEntry = {
      id: `council_${Date.now()}`,
      tierTitle: isEn ? activeTier.titleEn : activeTier.titleVi,
      topicTitle: isEn ? activeTopic.titleEn : activeTopic.titleVi,
      personaTitle: isEn ? activePersona.titleEn : activePersona.titleVi,
      overallScore: res.overallScore,
      verdict: res.verdict,
      passed: res.passedBenchmark,
      rewardVne,
      createdAt: new Date().toISOString(),
    };

    const nextHistory = [entry, ...arenaHistory].slice(0, 10);
    setArenaHistory(nextHistory);
    try {
      localStorage.setItem(KEY_COUNCIL_HISTORY, JSON.stringify(nextHistory));
    } catch {
      // Ignore storage quota errors
    }

    if (res.passedBenchmark) {
      refreshPoints(
        true,
        rewardVne > 0
          ? isEn
            ? `Manuscript ACCEPTED (${res.overallScore}/100)! Earned +${rewardVne} VNE.`
            : `Bản thảo ĐƯỢC CHẤP THUẬN (${res.overallScore}/100)! Thưởng +${rewardVne} VNE.`
          : isEn
            ? `Manuscript ACCEPTED (${res.overallScore}/100)! Daily reward cap (${DAILY_ARENA_REWARD_CAP}/day) reached.`
            : `Bản thảo ĐƯỢC CHẤP THUẬN (${res.overallScore}/100)! Đã đạt giới hạn thưởng hôm nay (${DAILY_ARENA_REWARD_CAP} lượt/ngày).`,
      );
    } else {
      refreshPoints(
        false,
        isEn
          ? `Council Verdict: ${res.verdict.toUpperCase()} (${res.overallScore}/100, target ≥ ${activeTier.passingScore}). Weakest: ${res.weakestPillarEn}.`
          : `Phán quyết Hội đồng: ${res.verdict.toUpperCase()} (${res.overallScore}/100, chuẩn ≥ ${activeTier.passingScore}). Điểm yếu nhất: ${res.weakestPillarVi}.`,
      );
    }
  };

  const handleAskAiCouncil = async () => {
    setAiBusy(true);
    setAiAdvice('');
    try {
      const prompt = isEn
        ? `Act as a Senior Associate Editor & Dissertation Defense Chair. Review this research profile:
1) Target Standard: ${activeTier.titleEn} (Passing >= ${activeTier.passingScore}/100)
2) Topic: ${activeTopic.titleEn} (${activeTopic.theoryEn}), Gap Type: ${gapType}, Desk-Reject Risk: ${gapEval.deskRejectRiskPct}%
3) Psychometrics & Econometrics: N=${sampleN}, Power=${psychEval.statisticalPowerPct}%, CR=${psychEval.compositeReliability}, AVE=${psychEval.ave}, HTMT=${psychEval.htmtRatio}, Design=${dataDesign}, Causal=${causalStrategy}, Endogeneity Risk=${psychEval.endogeneityRiskPct}%
4) Citation Audit: Integrity=${auditEval.integrityScore}%, Orphans=${auditEval.orphanInText.length}, AI-slop flags=${auditEval.aiClichesFound.length}
Provide: (a) 2 sharpest reviewer critiques, (b) 2 concrete fixes, and (c) 2 likely defense/reviewer questions.`
        : `Đóng vai Tổng Biên tập Tạp chí Q1 & Chủ tịch Hội đồng Bảo vệ. Thẩm định hồ sơ nghiên cứu sau:
1) Cấp Hội đồng: ${activeTier.titleVi} (Chuẩn đạt >= ${activeTier.passingScore}/100)
2) Đề tài: ${activeTopic.titleVi} (${activeTopic.theoryVi}), Loại Gap: ${gapType}, Nguy cơ Desk-Reject: ${gapEval.deskRejectRiskPct}%
3) Tâm trắc & Kinh tế lượng: N=${sampleN}, Power=${psychEval.statisticalPowerPct}%, CR=${psychEval.compositeReliability}, AVE=${psychEval.ave}, HTMT=${psychEval.htmtRatio}, Thiết kế=${dataDesign}, Định danh=${causalStrategy}, Rủi ro nội sinh=${psychEval.endogeneityRiskPct}%
4) Kiểm toán trích dẫn: Liêm chính=${auditEval.integrityScore}%, Trích dẫn mồ côi=${auditEval.orphanInText.length}, Từ sáo rỗng AI=${auditEval.aiClichesFound.length}
Hãy đưa ra: (a) 2 điểm phản biện sắc bén nhất, (b) 2 hướng sửa trực diện, và (c) 2 câu hỏi hội đồng hóc búa nhất kèm gợi ý trả lời.`;

      const reply = await callUserAI({ prompt });
      setAiAdvice(reply);
    } catch (err) {
      refreshPoints(
        false,
        err instanceof Error
          ? err.message
          : tx({ vi: "Hãy cài đặt khóa AI cá nhân tại Trợ lý AI để nhận tư vấn từ Chủ tịch Hội đồng.", en: "Configure your personal AI key in AI Lab to consult the Council Chair.", zh: "请在个人 AI 助手配置您的 AI 密钥以咨询委员会主席。" }),
      );
    } finally {
      setAiBusy(false);
    }
  };

  const tabs: { id: CouncilTabId; vi: string; en: string; icon: React.ReactNode }[] = [
    {
      id: 'gap_theory',
      vi: '1. Research Gap & Desk-Reject',
      en: '1. Research Gap & Desk-Reject',
      icon: <Target className="w-4 h-4" />,
    },
    {
      id: 'psychometrics',
      vi: '2. Tâm trắc, Cỡ mẫu & Nội sinh',
      en: '2. Psychometrics & Endogeneity',
      icon: <BarChart3 className="w-4 h-4" />,
    },
    {
      id: 'citation_audit',
      vi: '3. Kiểm toán APA 7, DOI & De-AI',
      en: '3. APA 7, Crossref DOI & De-AI',
      icon: <FileSearch className="w-4 h-4" />,
    },
    {
      id: 'peer_review_arena',
      vi: '4. Hội đồng Bình duyệt 4 Vòng',
      en: '4. 4-Round Peer Review Arena',
      icon: <Award className="w-4 h-4" />,
    },
  ];

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-5">
      {/* Header Banner */}
      <section className="rounded-2xl bg-gradient-to-r from-[#0F172A] via-[#115E59] to-[#0F4C81] text-white p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-2 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/learn-and-earn/"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[11px] font-bold"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> {tx({ vi: "Trung tâm Mô phỏng", en: "Sim Hub", zh: "模拟中心" })}
            </Link>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-300/30 text-[10px] font-bold text-emerald-200">
              <ShieldCheck className="w-3 h-3" />{' '}
              {tx({ vi: "Phòng Thí nghiệm Phản biện Q1 & APA 7", en: "Q1 Peer-Review & APA 7 Lab", zh: "Q1 同行评审与 APA 7 实验室" })}
            </span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold flex items-center gap-2.5">
            <GraduationCap className="w-7 h-7 text-teal-300 shrink-0" />
            <span>
              {tx({ vi: "Hội đồng Phản biện Khoa học, Tâm trắc học & Liêm chính Q1", en: "Academic Peer-Review Council & Research Integrity Lab", zh: "学术同行评审委员会与研究诚信实验室" })}
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-teal-100/90">
            {tx({ vi: "Thẩm định Khoảng trống nghiên cứu trước bẫy Desk-Reject, mô phỏng Lực thống kê (1-β), CR/AVE/HTMT, kiểm toán APA 7 + DOI thật trên Crossref và đấu trường Reviewer #2.", en: "Stress-test Research Gaps against Desk-Reject traps, model Statistical Power (1-β) & HTMT/AVE, audit APA 7 + live Crossref DOIs, and survive Reviewer #2.", zh: "压力测试研究空白以防范初审拒稿陷阱，模拟统计功效 (1-β) 与 HTMT/AVE，审计 APA 7 + 实时 Crossref DOI，并通过审稿人 #2 的严苛考验。" })}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="px-4 py-3 rounded-xl bg-white/10 border border-white/15">
            <div className="text-[11px] text-teal-100/80">{tx({ vi: "Số dư Ví VNE", en: "Wallet Balance", zh: "VNE 钱包余额" })}</div>
            <div className="text-2xl font-extrabold tabular-nums text-amber-300 inline-flex items-center gap-1.5">
              <Coins className="w-5 h-5" /> {points} VNE
            </div>
          </div>
          <Link
            to="/ai-skills/"
            className="px-4 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-ink-950 text-xs font-bold"
          >
            {tx({ vi: "Kho SKILL.md NCKH", en: "Academic AI Skills", zh: "学术 AI 技能" })}
          </Link>
        </div>
      </section>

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

      {/* Calibration Bar: 3 Council Tiers + 5 Research Topics */}
      <section className="p-4 sm:p-5 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-5 space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-ink-500 flex items-center gap-1.5">
              <Scale className="w-3.5 h-3.5 text-teal-600" />
              {tx({ vi: "1. Chọn Cấp độ Hội đồng Thẩm định", en: "1. Select Evaluation Standard", zh: "1. 选择评估标准" })}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {COUNCIL_TIERS.map((tier) => {
                const active = tier.id === tierId;
                return (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => setTierId(tier.id)}
                    className={`p-2.5 rounded-xl border text-left transition-colors space-y-0.5 ${
                      active
                        ? 'bg-teal-600 text-white border-teal-600'
                        : 'border-paper-300 dark:border-ink-800 bg-paper-100/70 dark:bg-ink-950 hover:border-teal-600'
                    }`}
                  >
                    <div className="text-xs font-bold leading-snug">
                      {isEn ? tier.titleEn : tier.titleVi}
                    </div>
                    <div className={`text-[10px] ${active ? 'text-teal-100' : 'text-ink-500'}`}>
                      {isEn ? tier.badgeEn : tier.badgeVi} • ≥ {tier.passingScore}đ
                    </div>
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-ink-600 dark:text-ink-400">
              {isEn ? activeTier.descEn : activeTier.descVi}
            </p>
          </div>

          <div className="lg:col-span-7 space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-ink-500 flex items-center gap-1.5">
              <BookCheck className="w-3.5 h-3.5 text-[#0F4C81]" />
              {tx({ vi: "2. Chọn Đề tài Kinh tế – Số hóa Mẫu", en: "2. Select Research Domain Preset", zh: "2. 选择研究领域预设" })}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2">
              {RESEARCH_TOPIC_PRESETS.map((preset) => {
                const active = preset.id === topicId;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectTopic(preset)}
                    className={`p-2.5 rounded-xl border text-left transition-colors space-y-0.5 ${
                      active
                        ? 'bg-[#0F4C81]/10 border-[#0F4C81] text-[#0F4C81] dark:text-sky-300'
                        : 'border-paper-300 dark:border-ink-800 bg-paper-100/70 dark:bg-ink-950 hover:border-[#0F4C81]'
                    }`}
                  >
                    <div className="text-xs font-bold line-clamp-1">
                      {isEn ? preset.titleEn : preset.titleVi}
                    </div>
                    <div className="text-[10px] text-ink-500 truncate">
                      {isEn ? preset.theoryEn : preset.theoryVi}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 4 Main Tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((tb) => {
          const active = tb.id === activeTab;
          return (
            <button
              key={tb.id}
              type="button"
              onClick={() => setActiveTab(tb.id)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 border transition-colors ${
                active
                  ? 'bg-[#0F4C81] text-white border-[#0F4C81]'
                  : 'bg-paper-50 dark:bg-ink-900 border-paper-300 dark:border-ink-800 hover:border-[#0F4C81]'
              }`}
            >
              {tb.icon}
              <span>{isEn ? tb.en : tb.vi}</span>
            </button>
          );
        })}
      </div>

      {/* ================================================================== */}
      {/* TAB 1: RESEARCH GAP, DESK-REJECT & SCOPUS/WOS QUERY BUILDER        */}
      {/* ================================================================== */}
      {activeTab === 'gap_theory' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <section className="xl:col-span-6 p-5 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-4 text-xs">
            <h2 className="font-serif text-lg font-bold flex items-center gap-2">
              <Target className="w-5 h-5 text-teal-600" />
              {tx({ vi: "Kiểm định Khoảng trống & Cửa ải Desk-Reject", en: "Research Gap & Desk-Reject Stress-Test", zh: "研究空白与初审拒稿压力测试" })}
            </h2>

            <div className="space-y-1.5">
              <label className="font-bold block">
                {tx({ vi: "Phân loại Khoảng trống Nghiên cứu:", en: "Gap Classification (Miles, 2017):", zh: "研究空白分类（Miles, 2017）：" })}
              </label>
              <select
                value={gapType}
                onChange={(e) => setGapType(e.target.value as ResearchGapType)}
                className="w-full px-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 font-semibold"
              >
                <option value="theoretical">
                  {tx({ vi: "1. Theoretical Gap (Mở rộng lý thuyết / cơ chế)", en: "1. Theoretical Gap (Theory extension / mechanism)", zh: "1. 理论空白（理论扩展/机制）" })}
                </option>
                <option value="empirical_conflicting">
                  {tx({ vi: "2. Empirical Conflicting Gap (Hóa giải kết quả trái chiều)", en: "2. Empirical Conflicting Gap (+ vs - results)", zh: "2. 实证冲突空白（正面与负面结果）" })}
                </option>
                <option value="contextual_rigorous">
                  {tx({ vi: "3. Contextual Gap chuẩn Q1 (Có cơ chế điều tiết thể chế)", en: "3. Rigorous Contextual Gap (Institutional moderator)", zh: "3. 严谨的情境空白（制度调节变量）" })}
                </option>
                <option value="methodological">
                  {tx({ vi: "4. Methodological Gap (Đa thời điểm / Thực nghiệm)", en: "4. Methodological Gap (Multi-wave / Experiment / Panel)", zh: "4. 方法论空白（多波段/实验/面板）" })}
                </option>
                <option value="context_only_amateur">
                  {tx({ vi: "5. Bẫy Nghiệp dư: Chỉ nêu \"Chưa ai làm tại Việt Nam\"", en: "5. Amateur Trap: \"Never studied in Vietnam\" only", zh: "5. 业余陷阱：仅写“从未在本地研究过”" })}
                </option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950 space-y-1">
                <div className="flex justify-between font-bold">
                  <span>{tx({ vi: "Độ sâu \"So What?\":", en: "\"So What?\" Value:", zh: "“那又怎样？”价值：" })}</span>
                  <span className="font-mono text-teal-600">{soWhatScore}/10</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={soWhatScore}
                  onChange={(e) => setSoWhatScore(Number(e.target.value))}
                  className="w-full"
                />
              </div>

              <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950 space-y-1">
                <div className="flex justify-between font-bold">
                  <span>{tx({ vi: "Trùng lặp Khái niệm:", en: "Jargon Overlap:", zh: "术语重叠：" })}</span>
                  <span className={`font-mono ${jargonOverlapPct >= 35 ? 'text-rose-600' : 'text-emerald-600'}`}>
                    {jargonOverlapPct}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={75}
                  step={5}
                  value={jargonOverlapPct}
                  onChange={(e) => setJargonOverlapPct(Number(e.target.value))}
                  className="w-full"
                />
              </div>
            </div>

            <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950 space-y-1">
              <div className="flex justify-between font-bold">
                <span>{tx({ vi: "Số bài báo Q1 Gốc đã Đối chiếu:", en: "Verified Q1 Anchor Papers:", zh: "已验证的 Q1 锚定论文：" })}</span>
                <span className="font-mono">{verifiedPrimarySourcesCount}</span>
              </div>
              <input
                type="range"
                min={0}
                max={15}
                value={verifiedPrimarySourcesCount}
                onChange={(e) => setVerifiedPrimarySourcesCount(Number(e.target.value))}
                className="w-full"
              />
            </div>

            <div className="flex flex-wrap gap-4 pt-1">
              <label className="inline-flex items-center gap-2 font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasMediatorOrModerator}
                  onChange={(e) => setHasMediatorOrModerator(e.target.checked)}
                />
                <span>{tx({ vi: "Có Biến Trung gian / Điều tiết", en: "Includes Mediator / Moderator", zh: "包含中介/调节变量" })}</span>
              </label>
              <label className="inline-flex items-center gap-2 font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasAlignmentChain}
                  onChange={(e) => setHasAlignmentChain(e.target.checked)}
                />
                <span>{tx({ vi: "Khớp chuỗi Problem → RQ → Theory → Method", en: "Problem → RQ → Theory → Method Aligned", zh: "问题 → 研究问题 → 理论 → 方法对齐" })}</span>
              </label>
            </div>

            {gapEval.warningsVi.length > 0 && (
              <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 space-y-1.5 text-rose-800 dark:text-rose-200">
                {(isEn ? gapEval.warningsEn : gapEval.warningsVi).map((w, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{w}</span>
                  </div>
                ))}
              </div>
            )}
          </section>

          <div className="xl:col-span-6 space-y-5">
            <div className="grid grid-cols-3 gap-3 tabular-nums">
              <div className="p-3.5 rounded-xl bg-paper-50 dark:bg-ink-900 border border-paper-300 dark:border-ink-800">
                <div className="text-[11px] text-ink-500">{tx({ vi: "Điểm Tính mới", en: "Novelty Score", zh: "创新性评分" })}</div>
                <div className="text-xl font-extrabold text-teal-600">{gapEval.noveltyScore}/100</div>
              </div>
              <div className="p-3.5 rounded-xl bg-paper-50 dark:bg-ink-900 border border-paper-300 dark:border-ink-800">
                <div className="text-[11px] text-ink-500">{tx({ vi: "Nguy cơ Desk-Reject", en: "Desk-Reject Risk", zh: "初审拒稿风险" })}</div>
                <div className={`text-xl font-extrabold ${gapEval.deskRejectRiskPct >= 50 ? 'text-rose-600' : 'text-emerald-600'}`}>
                  {gapEval.deskRejectRiskPct}%
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-paper-50 dark:bg-ink-900 border border-paper-300 dark:border-ink-800">
                <div className="text-[11px] text-ink-500">{tx({ vi: "Sàng lọc", en: "Verdict", zh: "裁决" })}</div>
                <div className="text-sm font-extrabold uppercase mt-1 text-[#0F4C81]">
                  {gapEval.verdict === 'strong_pass'
                    ? tx({ vi: "Qua Vòng gửi xe", en: "Strong Pass", zh: "直接通过" })
                    : gapEval.verdict === 'major_revision'
                      ? tx({ vi: "Cần Sửa lớn", en: "Major Revision", zh: "重大修改" })
                      : 'Desk-Reject'}
                </div>
              </div>
            </div>

            {/* SVG 1: 5-Axis Editorial Readiness Radar */}
            <section className="p-5 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-2">
              <div className="text-xs font-bold flex items-center justify-between">
                <span>
                  {tx({ vi: "Đa giác 5 Trục Sẵn sàng Học thuật vs. Chuẩn Hội đồng", en: "5-Axis Academic Readiness Radar vs. Council Threshold", zh: "5轴学术就绪度雷达 vs. 委员会标准" })}
                </span>
                <span className="text-[11px] text-ink-500">
                  {isEn ? `Target ≥ ${activeTier.passingScore}` : `Ngưỡng ≥ ${activeTier.passingScore}`}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-ink-950 border border-ink-800 flex justify-center">
                <svg viewBox="0 0 270 230" className="w-full max-w-xs h-52 overflow-visible">
                  {[40, 70, 100].map((ring) => {
                    const poly = radarSvg.axes
                      .map((_, i) => {
                        const pt = radarSvg.toPt(i, ring);
                        return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
                      })
                      .join(' ');
                    return (
                      <polygon
                        key={ring}
                        points={poly}
                        fill="none"
                        stroke="#334155"
                        strokeWidth="0.8"
                      />
                    );
                  })}
                  <polygon
                    points={radarSvg.thresholdPoly}
                    fill="rgba(245, 158, 11, 0.08)"
                    stroke="#F59E0B"
                    strokeDasharray="4 3"
                    strokeWidth="1.5"
                  />
                  <polygon
                    points={radarSvg.userPoly}
                    fill="rgba(20, 184, 166, 0.28)"
                    stroke="#14B8A6"
                    strokeWidth="2"
                  />
                  {radarSvg.axes.map((ax, i) => {
                    const pt = radarSvg.toPt(i, 100);
                    return (
                      <g key={ax.label}>
                        <line
                          x1={radarSvg.cx}
                          y1={radarSvg.cy}
                          x2={pt.x}
                          y2={pt.y}
                          stroke="#334155"
                          strokeWidth="0.8"
                        />
                        <text
                          x={pt.lx}
                          y={pt.ly}
                          textAnchor="middle"
                          fill="#CBD5E1"
                          fontSize="9"
                          fontWeight="bold"
                        >
                          {ax.label} ({ax.val})
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </section>

            {/* Scopus & Web of Science Boolean Query Builder */}
            <section className="p-5 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-3 text-xs">
              <div className="font-serif text-base font-bold flex items-center gap-2">
                <Search className="w-4 h-4 text-[#0F4C81]" />
                {tx({ vi: "Trình Sinh Truy vấn Scopus & Web of Science", en: "Scopus & Web of Science Boolean Query Builder", zh: "Scopus & Web of Science 布尔检索式生成器" })}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                <input
                  value={queryKeywords}
                  onChange={(e) => setQueryKeywords(e.target.value)}
                  placeholder="keyword1, keyword2, keyword3"
                  className="sm:col-span-3 px-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950"
                />
                <input
                  type="number"
                  min={2015}
                  max={2026}
                  value={queryYearFrom}
                  onChange={(e) => setQueryYearFrom(Number(e.target.value) || 2022)}
                  className="px-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 font-mono"
                />
              </div>
              <div className="space-y-2">
                <div className="p-2.5 rounded-xl bg-ink-950 text-emerald-300 font-mono text-[11px] flex items-start justify-between gap-2">
                  <span className="break-all">Scopus: {dbQueries.scopusQuery}</span>
                  <button
                    type="button"
                    onClick={() => void handleCopyText(dbQueries.scopusQuery, 'Scopus Query')}
                    className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 shrink-0 text-white"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="p-2.5 rounded-xl bg-ink-950 text-sky-300 font-mono text-[11px] flex items-start justify-between gap-2">
                  <span className="break-all">WoS: {dbQueries.wosQuery}</span>
                  <button
                    type="button"
                    onClick={() => void handleCopyText(dbQueries.wosQuery, 'WoS Query')}
                    className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 shrink-0 text-white"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </section>
          </div>
        </div>
      )}

      {/* ================================================================== */}
      {/* TAB 2: PSYCHOMETRICS, STATISTICAL POWER & ENDOGENEITY              */}
      {/* ================================================================== */}
      {activeTab === 'psychometrics' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <section className="xl:col-span-5 p-5 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-3.5 text-xs">
            <h2 className="font-serif text-lg font-bold flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-[#0F4C81]" />
              {tx({ vi: "Cỡ mẫu, Thang đo & Chiến lược Định danh", en: "Sample Size, Measurement & Identification", zh: "样本量、测量与识别策略" })}
            </h2>

            <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950 space-y-1">
              <div className="flex justify-between font-bold">
                <span>{tx({ vi: "Cỡ mẫu khảo sát (N):", en: "Sample Size (N):", zh: "样本量 (N)：" })}</span>
                <span className="font-mono text-[#0F4C81]">N = {sampleN}</span>
              </div>
              <input type="range" min={60} max={1200} step={10} value={sampleN} onChange={(e) => setSampleN(Number(e.target.value))} className="w-full" />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950 space-y-1">
                <div className="flex justify-between font-bold">
                  <span>{tx({ vi: "Kích thước f²:", en: "Effect Size f²:", zh: "效应量 f²：" })}</span>
                  <span className="font-mono">{effectSizeF2.toFixed(2)}</span>
                </div>
                <input type="range" min={0.02} max={0.35} step={0.01} value={effectSizeF2} onChange={(e) => setEffectSizeF2(Number(e.target.value))} className="w-full" />
              </div>
              <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950 space-y-1">
                <div className="flex justify-between font-bold">
                  <span>{tx({ vi: "Số đường dẫn (k):", en: "Predictors (k):", zh: "预测变量 (k)：" })}</span>
                  <span className="font-mono">{arrowsK}</span>
                </div>
                <input type="range" min={2} max={10} value={arrowsK} onChange={(e) => setArrowsK(Number(e.target.value))} className="w-full" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950 space-y-1">
                <div className="flex justify-between font-bold">
                  <span>{tx({ vi: "Hệ số tải TB (λ):", en: "Avg Loading λ:", zh: "平均载荷 λ：" })}</span>
                  <span className="font-mono">{avgFactorLoading.toFixed(2)}</span>
                </div>
                <input type="range" min={0.48} max={0.92} step={0.01} value={avgFactorLoading} onChange={(e) => setAvgFactorLoading(Number(e.target.value))} className="w-full" />
              </div>
              <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950 space-y-1">
                <div className="flex justify-between font-bold">
                  <span>{tx({ vi: "Số item / Biến:", en: "Items / Factor:", zh: "测项 / 因子：" })}</span>
                  <span className="font-mono">{itemsPerConstruct}</span>
                </div>
                <input type="range" min={2} max={7} value={itemsPerConstruct} onChange={(e) => setItemsPerConstruct(Number(e.target.value))} className="w-full" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950 space-y-1">
                <div className="flex justify-between font-bold">
                  <span>{tx({ vi: "Tương quan r:", en: "Inter-Corr r:", zh: "内部相关 r：" })}</span>
                  <span className="font-mono">{interConstructCorr.toFixed(2)}</span>
                </div>
                <input type="range" min={0.2} max={0.88} step={0.02} value={interConstructCorr} onChange={(e) => setInterConstructCorr(Number(e.target.value))} className="w-full" />
              </div>
              <div className="p-3 rounded-xl bg-paper-100 dark:bg-ink-950 space-y-1">
                <div className="flex justify-between font-bold">
                  <span>Max VIF:</span>
                  <span className={`font-mono ${maxVif >= 5 ? 'text-rose-600' : ''}`}>{maxVif.toFixed(1)}</span>
                </div>
                <input type="range" min={1.1} max={7.0} step={0.1} value={maxVif} onChange={(e) => setMaxVif(Number(e.target.value))} className="w-full" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <select
                value={dataDesign}
                onChange={(e) => setDataDesign(e.target.value as DataDesignStrategy)}
                className="px-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 font-semibold"
              >
                <option value="cross_sectional_single">{tx({ vi: "Cắt ngang (1 nguồn khảo sát)", en: "Cross-Sectional (1 Source)", zh: "横截面（单源）" })}</option>
                <option value="multi_wave_lagged">{tx({ vi: "Đa thời điểm (Time-lagged)", en: "Multi-Wave Time-Lagged", zh: "多时点滞后" })}</option>
                <option value="dyadic_multisource">{tx({ vi: "Đa nguồn (Cặp đôi Dyadic)", en: "Dyadic Multi-Source", zh: "双元多源" })}</option>
                <option value="panel_longitudinal">{tx({ vi: "Dữ liệu bảng (Panel Data)", en: "Panel Longitudinal", zh: "面板纵向" })}</option>
                <option value="randomized_experiment">{tx({ vi: "Thực nghiệm Ngẫu nhiên (RCT)", en: "Randomized Experiment", zh: "随机对照实验 (RCT)" })}</option>
              </select>

              <select
                value={causalStrategy}
                onChange={(e) => setCausalStrategy(e.target.value as CausalIdStrategy)}
                className="px-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 font-semibold"
              >
                <option value="ols_pls_basic">{tx({ vi: "Chỉ dùng OLS / PLS-SEM cơ bản", en: "OLS / PLS-SEM Only", zh: "仅 OLS / PLS-SEM" })}</option>
                <option value="controls_fe">{tx({ vi: "Biến kiểm soát + Fixed Effects", en: "Controls + Fixed Effects", zh: "控制变量 + 固定效应" })}</option>
                <option value="iv_2sls_gmm">{tx({ vi: "Biến công cụ IV / 2SLS / GMM", en: "IV / 2SLS / System GMM", zh: "工具变量 IV / 2SLS / 系统 GMM" })}</option>
                <option value="did_psm">{tx({ vi: "DiD / Propensity Score Matching", en: "DiD / Propensity Matching", zh: "双重差分 (DiD) / 倾向得分匹配" })}</option>
              </select>
            </div>

            <label className="inline-flex items-center gap-2 font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={claimsCausality}
                onChange={(e) => setClaimsCausality(e.target.checked)}
              />
              <span>{tx({ vi: "Bản thảo viết khẳng định \"X quyết định / gây ra Y\"", en: "Manuscript claims \"X causes / determines Y\"", zh: "手稿声明“X 导致 / 决定了 Y”" })}</span>
            </label>
          </section>

          <div className="xl:col-span-7 space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
              <div className="p-3.5 rounded-xl bg-paper-50 dark:bg-ink-900 border border-paper-300 dark:border-ink-800">
                <div className="text-[11px] text-ink-500">{tx({ vi: "Lực Thống kê (1-β)", en: "Power (1-β)", zh: "统计功效 (1-β)" })}</div>
                <div className={`text-xl font-extrabold ${psychEval.statisticalPowerPct >= activeTier.minPower * 100 ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {psychEval.statisticalPowerPct}%
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-paper-50 dark:bg-ink-900 border border-paper-300 dark:border-ink-800">
                <div className="text-[11px] text-ink-500">CR / AVE</div>
                <div className={`text-xl font-extrabold ${psychEval.ave >= activeTier.minAve ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {psychEval.compositeReliability} / {psychEval.ave}
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-paper-50 dark:bg-ink-900 border border-paper-300 dark:border-ink-800">
                <div className="text-[11px] text-ink-500">HTMT Ratio</div>
                <div className={`text-xl font-extrabold ${psychEval.htmtRatio <= activeTier.maxHtmt ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {psychEval.htmtRatio}
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-paper-50 dark:bg-ink-900 border border-paper-300 dark:border-ink-800">
                <div className="text-[11px] text-ink-500">{tx({ vi: "Rủi ro Nội sinh", en: "Endogeneity Risk", zh: "内生性风险" })}</div>
                <div className={`text-xl font-extrabold ${psychEval.endogeneityRiskPct <= 45 ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {psychEval.endogeneityRiskPct}%
                </div>
              </div>
            </div>

            {/* SVG 2: Statistical Power Curve */}
            <section className="p-5 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-3">
              <div className="text-xs font-bold flex flex-wrap justify-between gap-2">
                <span>{tx({ vi: "Đường cong Lực Thống kê (1 - β) theo Cỡ mẫu N", en: "Statistical Power (1 - β) vs. Sample Size N", zh: "统计功效 (1 - β) 与样本量 N" })}</span>
                <span className="font-mono text-ink-500">
                  10x Rule = {psychEval.tenTimesMinN} | Inverse-Sqrt = {psychEval.inverseSqrtMinN}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-ink-950 border border-ink-800">
                <svg viewBox={`0 0 ${powerSvg.w} ${powerSvg.h}`} className="w-full h-44 overflow-visible">
                  <line x1={powerSvg.pad} y1={powerSvg.h - powerSvg.pad} x2={powerSvg.w - powerSvg.pad} y2={powerSvg.h - powerSvg.pad} stroke="#334155" strokeWidth="1" />
                  <line x1={powerSvg.pad} y1={powerSvg.pad} x2={powerSvg.pad} y2={powerSvg.h - powerSvg.pad} stroke="#334155" strokeWidth="1" />
                  <line x1={powerSvg.pad} y1={powerSvg.y80} x2={powerSvg.w - powerSvg.pad} y2={powerSvg.y80} stroke="#10B981" strokeDasharray="4 3" strokeWidth="1" />
                  <text x={powerSvg.pad + 4} y={powerSvg.y80 - 4} fill="#6EE7B7" fontSize="9">80% Power</text>
                  <path d={powerSvg.curveD} fill="none" stroke="#38BDF8" strokeWidth="2.5" />
                  <circle cx={powerSvg.curPt.cx} cy={powerSvg.curPt.cy} r={5.5} fill="#F59E0B" />
                  <text x={powerSvg.curPt.cx + 8} y={powerSvg.curPt.cy - 4} fill="#FCD34D" fontSize="9" fontWeight="bold">
                    N={sampleN} ({psychEval.statisticalPowerPct}%)
                  </text>
                </svg>
              </div>
            </section>

            {psychEval.diagnosticsVi.length > 0 && (
              <section className="p-4 rounded-2xl border border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 space-y-1.5 text-xs text-amber-900 dark:text-amber-200">
                {(isEn ? psychEval.diagnosticsEn : psychEval.diagnosticsVi).map((d, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                    <span>{d}</span>
                  </div>
                ))}
              </section>
            )}
          </div>
        </div>
      )}

      {/* ================================================================== */}
      {/* TAB 3: APA 7 CITATION AUDITOR, CROSSREF DOI & DE-AI SCANNER        */}
      {/* ================================================================== */}
      {activeTab === 'citation_audit' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            <section className="xl:col-span-6 p-5 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-3.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-serif text-lg font-bold flex items-center gap-2">
                  <FileSearch className="w-5 h-5 text-teal-600" />
                  {tx({ vi: "Kiểm toán Bản thảo & Danh mục APA 7", en: "Live Manuscript & Reference Auditor", zh: "实时手稿与参考文献审核器" })}
                </h2>
                <select
                  value={vnAuthorStyle}
                  onChange={(e) => setVnAuthorStyle(e.target.value as VietnameseAuthorStyle)}
                  className="px-2.5 py-1.5 rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 font-semibold"
                >
                  <option value="full_name_vn">{tx({ vi: "Chuẩn ĐH VN (Giữ nguyên tên Việt)", en: "VN Style (Full Name)", zh: "越南标准（全名）" })}</option>
                  <option value="surname_initial_intl">{tx({ vi: "Chuẩn Quốc tế (Nguyen, V. A.)", en: "International APA (Nguyen, V. A.)", zh: "国际 APA (Nguyen, V. A.)" })}</option>
                </select>
              </div>

              <div className="flex flex-wrap gap-2">
                {SAMPLE_MANUSCRIPTS.map((sm) => (
                  <button
                    key={sm.id}
                    type="button"
                    onClick={() => {
                      setBodyText(sm.bodyText);
                      setReferenceList(sm.referenceList);
                      setDoiResults([]);
                    }}
                    className="px-2.5 py-1.5 rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 hover:border-[#0F4C81] font-semibold"
                  >
                    {isEn ? sm.labelEn : sm.labelVi}
                  </button>
                ))}
              </div>

              <div className="space-y-1">
                <label className="font-bold block">
                  {tx({ vi: "Đoạn văn Bản thảo (Trích dẫn trong bài):", en: "Body Text Excerpt (In-text Citations & Prose):", zh: "正文摘录（文内引证与散文）：" })}
                </label>
                <textarea
                  rows={4}
                  value={bodyText}
                  onChange={(e) => setBodyText(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 leading-relaxed"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold block">
                  {tx({ vi: "Danh mục Tài liệu tham khảo (Mỗi dòng 1 nguồn):", en: "Reference List (One entry per line):", zh: "参考文献列表（每行一条）：" })}
                </label>
                <textarea
                  rows={5}
                  value={referenceList}
                  onChange={(e) => setReferenceList(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 font-mono text-[11px] leading-relaxed"
                />
              </div>

              <button
                type="button"
                disabled={doiChecking}
                onClick={handleVerifyDois}
                className="px-4 py-2 rounded-xl bg-[#0F4C81] hover:bg-[#0c3d68] disabled:opacity-60 text-white font-bold inline-flex items-center gap-1.5"
              >
                {doiChecking ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
                {isEn
                  ? `Verify ${auditEval.detectedDois.length} DOIs Live via Crossref`
                  : `Kiểm chứng ${auditEval.detectedDois.length} mã DOI thật qua Crossref`}
              </button>
            </section>

            <div className="xl:col-span-6 space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
                <div className="p-3.5 rounded-xl bg-paper-50 dark:bg-ink-900 border border-paper-300 dark:border-ink-800">
                  <div className="text-[11px] text-ink-500">{tx({ vi: "Liêm chính Nguồn", en: "Citation Integrity", zh: "引用完整性" })}</div>
                  <div className={`text-xl font-extrabold ${auditEval.integrityScore >= 80 ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {auditEval.integrityScore}%
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-paper-50 dark:bg-ink-900 border border-paper-300 dark:border-ink-800">
                  <div className="text-[11px] text-ink-500">{tx({ vi: "Văn phong Q1", en: "Academic Tone", zh: "学术语调" })}</div>
                  <div className={`text-xl font-extrabold ${auditEval.academicToneScore >= 80 ? 'text-emerald-600' : 'text-amber-600'}`}>
                    {auditEval.academicToneScore}%
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-paper-50 dark:bg-ink-900 border border-paper-300 dark:border-ink-800">
                  <div className="text-[11px] text-ink-500">{tx({ vi: "Trích dẫn Mồ côi", en: "Orphan Citations", zh: "孤立引用" })}</div>
                  <div className={`text-xl font-extrabold ${auditEval.orphanInText.length === 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {auditEval.orphanInText.length}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-paper-50 dark:bg-ink-900 border border-paper-300 dark:border-ink-800">
                  <div className="text-[11px] text-ink-500">{tx({ vi: "Lỗi Định dạng APA", en: "APA 7 Errors", zh: "APA 7 错误" })}</div>
                  <div className="text-xl font-extrabold">{auditEval.apaViolationsCount}</div>
                </div>
              </div>

              {/* Findings List */}
              <section className="p-5 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-2.5 text-xs max-h-80 overflow-y-auto">
                <div className="font-bold">
                  {isEn ? `Audit Findings (${auditEval.findings.length})` : `Bảng Phát hiện Lỗi (${auditEval.findings.length})`}
                </div>
                {auditEval.findings.length === 0 ? (
                  <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 font-semibold">
                    {tx({ vi: "Xuất sắc! Trích dẫn khớp 100%, chuẩn APA 7 và không phát hiện văn phong AI sáo rỗng.", en: "Clean! 100% matched citations, valid APA 7 format, and zero AI-slop detected.", zh: "完美！100% 匹配引用，符合 APA 7 格式，未检测到 AI 套话。" })}
                  </div>
                ) : (
                  auditEval.findings.map((f) => (
                    <div
                      key={f.id}
                      className={`p-3 rounded-xl border space-y-0.5 ${
                        f.severity === 'critical'
                          ? 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800'
                          : f.severity === 'major'
                            ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800'
                            : 'bg-paper-100 dark:bg-ink-950 border-paper-200 dark:border-ink-800'
                      }`}
                    >
                      <div className="font-bold">
                        [{f.severity.toUpperCase()}] {isEn ? f.titleEn : f.titleVi}
                      </div>
                      <div className="text-ink-600 dark:text-ink-400">
                        {isEn ? f.detailEn : f.detailVi}
                      </div>
                    </div>
                  ))
                )}
              </section>

              {doiResults.length > 0 && (
                <section className="p-4 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-2 text-xs">
                  <div className="font-bold">{tx({ vi: "Kết quả Đối chiếu Crossref DOI Thật", en: "Crossref Live DOI Registry Results", zh: "Crossref 实时 DOI 注册表结果" })}</div>
                  {doiResults.map((d) => (
                    <div key={d.doi} className="p-2.5 rounded-xl bg-paper-100 dark:bg-ink-950 flex flex-col gap-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-bold">{d.doi}</span>
                        <span className={`font-bold ${d.exists ? 'text-emerald-600' : 'text-rose-600'}`}>
                          {d.exists ? 'VERIFIED ✓' : 'NOT FOUND ✕'}
                        </span>
                      </div>
                      {d.exists ? (
                        <div className="text-[11px] text-ink-600 dark:text-ink-400">
                          {d.title} — <em>{d.journal}</em> ({d.year})
                        </div>
                      ) : (
                        <div className="text-[11px] text-rose-600">{d.error}</div>
                      )}
                    </div>
                  ))}
                </section>
              )}
            </div>
          </div>

          {/* 9 Academic Make-in-VNE SKILL.md Packs */}
          <section className="p-5 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-serif text-base font-bold flex items-center gap-2">
                <Layers className="w-5 h-5 text-teal-600" />
                {tx({ vi: "Bộ 9 Gói SKILL.md Học thuật Độc quyền từ VNEconomics", en: "9 Exclusive Make-in-VNE Academic SKILL.md Packs", zh: "9 个 VNE 独家学术 SKILL.md 软件包" })}
              </div>
              <Link to="/ai-skills/" className="text-xs font-bold text-[#0F4C81] hover:underline">
                {tx({ vi: "Mở Sàn AI Skills →", en: "Browse All AI Skills →", zh: "浏览 AI 技能市场 →" })}
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              {academicSkills.map((sk) => (
                <Link
                  key={sk.slug}
                  to={`/ai-skills/${sk.slug}/`}
                  className="p-3.5 rounded-xl border border-paper-200 dark:border-ink-800 bg-paper-100/70 dark:bg-ink-950 hover:border-teal-600 transition-colors space-y-1"
                >
                  <div className="font-bold line-clamp-1">{sk.title}</div>
                  <div className="text-[11px] text-ink-500 line-clamp-2">{sk.shortDesc}</div>
                  <div className="text-[10px] font-bold text-teal-600 pt-0.5">
                    {sk.primaryTag} • {sk.pointsCost} VNE Points
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ================================================================== */}
      {/* TAB 4: 6 REVIEWER PERSONAS & 4-ROUND PEER REVIEW ARENA             */}
      {/* ================================================================== */}
      {activeTab === 'peer_review_arena' && (
        <div className="space-y-6">
          <section className="p-5 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-serif text-lg font-bold">
                {tx({ vi: "6 Chân dung Phản biện & Hội đồng Thẩm định", en: "6 Reviewer #2 & Committee Personas", zh: "6 位审稿人 #2 与委员会角色" })}
              </h2>
              <select
                value={revisionStrategy}
                onChange={(e) => setRevisionStrategy(e.target.value as RevisionStrategyId)}
                className="px-3 py-1.5 rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-950 text-xs font-semibold"
              >
                <option value="robustness_point_by_point">
                  {tx({ vi: "Chiến lược: Chạy Robustness + Giải trình từng điểm", en: "Strategy: Robustness Checks + Point-by-Point", zh: "策略：稳健性检验 + 逐点答复" })}
                </option>
                <option value="narrow_claims_limitations">
                  {tx({ vi: "Chiến lược: Thu hẹp Khẳng định + Bổ sung Hạn chế", en: "Strategy: Soften Claims + Expand Limitations", zh: "策略：软化主张 + 扩展局限性" })}
                </option>
                <option value="defensive_pushback">
                  {tx({ vi: "Chiến lược: Bảo thủ Bác bỏ Phản biện", en: "Strategy: Defensive Pushback (No New Evidence)", zh: "策略：防御性反驳（无新证据）" })}
                </option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {REVIEWER_PERSONAS.map((p) => {
                const active = p.id === personaId;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPersonaId(p.id)}
                    className={`p-3.5 rounded-xl border text-left transition-colors space-y-1 ${
                      active
                        ? 'border-teal-600 bg-teal-500/10'
                        : 'border-paper-300 dark:border-ink-800 bg-paper-100/70 dark:bg-ink-950 hover:border-teal-600'
                    }`}
                  >
                    <div className="text-xs font-bold">{isEn ? p.titleEn : p.titleVi}</div>
                    <div className="text-[11px] text-ink-500 dark:text-ink-400">
                      {isEn ? p.descEn : p.descVi}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="p-5 rounded-2xl border border-amber-400/50 bg-amber-50/50 dark:bg-amber-950/20 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <h2 className="font-serif text-lg font-bold flex items-center gap-2">
                  <Award className="w-5 h-5 text-amber-500" />
                  {tx({ vi: "Đấu trường Bình duyệt & Bảo vệ 4 Vòng", en: "4-Round Peer-Review & Defense Arena", zh: "四轮同行评审与答辩竞技场" })}
                </h2>
                <p className="text-xs text-ink-600 dark:text-ink-300">
                  {isEn
                    ? `Entry: ${ARENA_ENTRY_COST_VNE} VNE. Pass ${activeTier.titleEn} threshold (Score ≥ ${activeTier.passingScore}, Integrity ≥ 75%) to earn +${ARENA_WIN_REWARD_VNE} VNE (max ${DAILY_ARENA_REWARD_CAP}/day).`
                    : `Phí nộp bài: ${ARENA_ENTRY_COST_VNE} VNE. Đạt chuẩn ${activeTier.titleVi} (Điểm ≥ ${activeTier.passingScore}, Liêm chính ≥ 75%) để nhận +${ARENA_WIN_REWARD_VNE} VNE (tối đa ${DAILY_ARENA_REWARD_CAP} lần/ngày).`}
                </p>
              </div>
              <button
                type="button"
                onClick={handleRunArena}
                className="px-5 py-2.5 rounded-xl bg-[#0F4C81] hover:bg-[#0c3d68] text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0"
              >
                <CheckCircle2 className="w-4 h-4" />
                {isEn
                  ? `Submit to Council (${ARENA_ENTRY_COST_VNE} VNE)`
                  : `Nộp Hội đồng Bình duyệt (${ARENA_ENTRY_COST_VNE} VNE)`}
              </button>
            </div>

            {arenaResult && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 tabular-nums text-xs">
                {arenaResult.rounds.map((r) => (
                  <div key={r.round} className="p-3.5 rounded-xl bg-paper-50 dark:bg-ink-900 border border-paper-300 dark:border-ink-800 space-y-1">
                    <div className="font-bold text-ink-500 line-clamp-1">{isEn ? r.nameEn : r.nameVi}</div>
                    <div className="text-xl font-extrabold text-[#0F4C81]">{r.score}/100</div>
                    <div className={`text-[11px] font-bold uppercase ${r.status === 'pass' ? 'text-emerald-600' : r.status === 'reject' ? 'text-rose-600' : 'text-amber-600'}`}>
                      {r.status}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {arenaHistory.length > 0 && (
              <div className="pt-2 space-y-2">
                <div className="text-xs font-bold flex items-center gap-1.5 text-ink-600 dark:text-ink-300">
                  <History className="w-3.5 h-3.5" /> {tx({ vi: "Nhật ký Phán quyết Hội đồng gần đây", en: "Recent Council Decisions", zh: "近期委员会决议" })}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs tabular-nums">
                  {arenaHistory.slice(0, 4).map((h) => (
                    <div key={h.id} className="p-3 rounded-xl bg-paper-50 dark:bg-ink-900 border border-paper-200 dark:border-ink-800 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-bold truncate">{h.topicTitle}</div>
                        <div className="text-[11px] text-ink-500 truncate">{h.tierTitle} • {h.personaTitle}</div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className={`font-extrabold ${h.passed ? 'text-emerald-600' : 'text-rose-600'}`}>
                          {h.overallScore}/100 • {h.verdict.toUpperCase()}
                        </div>
                        <div className="text-[10px] text-ink-500">
                          {h.rewardVne > 0 ? `+${h.rewardVne} VNE` : h.passed ? 'Accepted' : 'Revision Needed'}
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

      {/* Personal AI Council Chair Advisor */}
      <section className="p-5 sm:p-6 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <h2 className="font-serif text-base font-bold flex items-center gap-2">
              <Bot className="w-5 h-5 text-teal-600" />
              {tx({ vi: "Cố vấn Tổng Biên tập Q1 & Chủ tịch Hội đồng AI", en: "Personal AI Associate Editor & Council Chair", zh: "个人 AI 助理总编辑兼委员会主席" })}
            </h2>
            <p className="text-xs text-ink-500">
              {tx({ vi: "Nhận báo cáo phản biện chuyên sâu, hướng sửa lỗi nội sinh và 2 câu hỏi hội đồng hóc búa nhất bằng khóa AI cá nhân.", en: "Generate tailored reviewer critiques, methodological fixes, and likely defense questions using your personal AI key.", zh: "使用您的个人 AI 密钥生成量身定制的审稿人批评、方法论修正以及潜在的答辩问题。" })}
            </p>
          </div>
          <button
            type="button"
            disabled={aiBusy}
            onClick={handleAskAiCouncil}
            className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1.5"
          >
            {aiBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            {tx({ vi: "Xin Ý kiến Hội đồng AI", en: "Consult Council Chair", zh: "咨询委员会主席" })}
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
          to="/nghien-cuu-khoa-hoc/"
          className="p-4 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 hover:border-teal-600 transition-colors flex items-start gap-3"
        >
          <BookOpen className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold">{tx({ vi: "Chuyên mục Nghiên cứu Khoa học", en: "Scientific Research Pillar", zh: "科学研究支柱" })}</div>
            <div className="text-ink-500 mt-0.5">{tx({ vi: "Đọc hướng dẫn viết luận án, SPSS/SmartPLS & Q1.", en: "Read Q1 research methods & SPSS/PLS guides.", zh: "阅读 Q1 研究方法与 SPSS/PLS 指南。" })}</div>
          </div>
        </Link>
        <Link
          to="/ai-skills/"
          className="p-4 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 hover:border-teal-600 transition-colors flex items-start gap-3"
        >
          <FlaskConical className="w-5 h-5 text-[#0F4C81] shrink-0 mt-0.5" />
          <div>
            <div className="font-bold">{tx({ vi: "Sàn AI Agent Skills (SKILL.md)", en: "Academic SKILL.md Marketplace", zh: "学术 AI 技能市场" })}</div>
            <div className="text-ink-500 mt-0.5">{tx({ vi: "Tải 9 gói SKILL.md kiểm tra trích dẫn & phản biện.", en: "Download 9 exclusive academic audit skills.", zh: "下载 9 个独家学术审计技能。" })}</div>
          </div>
        </Link>
        <Link
          to="/ai-lab/"
          className="p-4 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 hover:border-teal-600 transition-colors flex items-start gap-3"
        >
          <Bot className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold">{tx({ vi: "Trợ lý AI Cá nhân", en: "Personal AI Workspace", zh: "个人 AI 工作区" })}</div>
            <div className="text-ink-500 mt-0.5">{tx({ vi: "Cài đặt khóa Gemini/OpenAI để dùng Cố vấn AI.", en: "Configure Gemini/OpenAI key for AI Advisor.", zh: "为 AI 顾问配置 Gemini/OpenAI 密钥。" })}</div>
          </div>
        </Link>
      </section>
    </div>
  );
};
