/**
 * Động cơ tính điểm, định bậc 1–8 theo Thông tư 02/2025/TT-BGDĐT,
 * phân tích khoảng trống năng lực (Gap Analysis) và sinh lộ trình 30–60–90 ngày.
 * Xử lý 100% trong bộ nhớ phiên trình duyệt (Zero Server / Zero LocalStorage).
 */
import {
  COMPETENCE_DOMAINS,
  LEARNER_PROFILES,
  PROFICIENCY_LEVELS,
  PROFICIENCY_TIERS,
  SUB_COMPETENCIES,
  type AssessmentMode,
  type CompetenceDomainId,
  type CompetenceDomainMeta,
  type L3,
  type LearnerProfileId,
  type LearnerProfileMeta,
  type ProficiencyLevelMeta,
  type ProficiencyLevelNumber,
  type ProficiencyTierId,
  type RecommendedResource,
  type SubCompetencyMeta,
} from './digitalCompetenceFramework.ts';
import { DIGITAL_COMPETENCE_QUESTIONS } from './questionsPart2.ts';
import type { CompetencyQuestion, ScenarioOption } from './questionsPart1.ts';

export interface SessionQuestion {
  id: string;
  competencyCode: string;
  domainId: CompetenceDomainId;
  slot: 'core' | 'deep';
  scenario: L3;
  /** Các phương án đã được xáo trộn tất định theo seed phiên làm bài */
  options: ScenarioOption[];
  rationale: L3;
}

export interface SubCompetencyEvaluation {
  meta: SubCompetencyMeta;
  scenarioAvgWeight: number; // 1.0 .. 4.0
  scenarioLevel: number; // 1.4 .. 7.7
  autonomyLevel: ProficiencyLevelNumber | null;
  rawLevel: number; // 1.0 .. 8.0
  achievedLevel: ProficiencyLevelNumber; // 1 .. 8
  tier: ProficiencyTierId;
  score100: number; // 0 .. 100
  targetLevel: ProficiencyLevelNumber;
  gap: number; // dương nghĩa là còn thiếu so với mục tiêu
  calibrationNote: 'aligned' | 'overestimated' | 'underestimated' | null;
  currentDescriptor: L3;
  nextTargetLevel: ProficiencyLevelNumber;
  nextTargetDescriptor: L3;
}

export interface DomainEvaluation {
  meta: CompetenceDomainMeta;
  rawLevel: number;
  achievedLevel: ProficiencyLevelNumber;
  tier: ProficiencyTierId;
  score100: number;
  targetLevel: ProficiencyLevelNumber;
  gap: number;
  competencies: SubCompetencyEvaluation[];
}

export interface RoadmapPhaseItem {
  competencyCode: string;
  competencyName: L3;
  domainShortName: L3;
  fromLevel: ProficiencyLevelNumber;
  toLevel: ProficiencyLevelNumber;
  targetOutcome: L3;
  actionStep: L3;
}

export interface RoadmapPhase {
  phaseNumber: 1 | 2 | 3;
  horizonLabel: L3;
  title: L3;
  goalSummary: L3;
  items: RoadmapPhaseItem[];
}

export interface DigitalCompetenceEvaluation {
  mode: AssessmentMode;
  profile: LearnerProfileMeta;
  assessedAtIso: string;
  overallRawLevel: number;
  overallLevel: ProficiencyLevelNumber;
  overallLevelMeta: ProficiencyLevelMeta;
  overallTier: ProficiencyTierId;
  overallScore100: number;
  balanceScore100: number;
  meetsOverallTarget: boolean;
  domains: DomainEvaluation[];
  competencies: SubCompetencyEvaluation[];
  strengths: SubCompetencyEvaluation[];
  priorityGaps: SubCompetencyEvaluation[];
  calibrationSummary: {
    overestimatedCount: number;
    underestimatedCount: number;
  };
  roadmap: RoadmapPhase[];
  recommendedResources: Array<RecommendedResource & { domainId: CompetenceDomainId; domainShortName: L3; domainGap: number }>;
}

function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleWithSeed<T>(items: readonly T[], seed: number): T[] {
  const arr = [...items];
  const rand = mulberry32(seed);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function levelToTier(level: ProficiencyLevelNumber): ProficiencyTierId {
  if (level <= 2) return 'foundation';
  if (level <= 4) return 'intermediate';
  if (level <= 6) return 'advanced';
  return 'specialized';
}

export function clampLevel(raw: number): ProficiencyLevelNumber {
  const rounded = Math.round(Math.min(8, Math.max(1, raw)));
  return rounded as ProficiencyLevelNumber;
}

function weightToScenarioLevel(avgWeight: number): number {
  // Ánh xạ mượt toàn dải 1.0..4.0 sang thang 1.4..7.7 để bao phủ trọn Bậc 1 đến Bậc 8
  if (avgWeight <= 1) return 1.4;
  if (avgWeight <= 2) return 1.4 + (avgWeight - 1) * 2.2; // 1->1.4, 1.5->2.5, 2->3.6
  if (avgWeight <= 3) return 3.6 + (avgWeight - 2) * 2.0; // 2.5->4.6, 3->5.6
  return 5.6 + (avgWeight - 3) * 2.1; // 3.5->6.65, 4->7.7
}

function rawLevelToScore100(rawLevel: number): number {
  const clamped = Math.min(8, Math.max(1, rawLevel));
  return Math.round(((clamped - 1) / 7) * 88 + 12);
}

/**
 * Xây dựng danh sách câu hỏi cho phiên đánh giá (24 câu ở chế độ Nhanh, 48 câu ở chế độ Chuyên sâu),
 * giữ thứ tự theo 6 Miền năng lực (I -> VI) nhưng xáo trộn vị trí 4 đáp án A/B/C/D theo seed.
 */
export function buildAssessmentQuestions(mode: AssessmentMode, sessionSeed: number): SessionQuestion[] {
  const source: CompetencyQuestion[] =
    mode === 'quick'
      ? DIGITAL_COMPETENCE_QUESTIONS.filter((q) => q.slot === 'core')
      : DIGITAL_COMPETENCE_QUESTIONS;

  const domainOrder: Record<CompetenceDomainId, number> = { D1: 1, D2: 2, D3: 3, D4: 4, D5: 5, D6: 6 };
  const sorted = [...source].sort((a, b) => {
    if (domainOrder[a.domainId] !== domainOrder[b.domainId]) {
      return domainOrder[a.domainId] - domainOrder[b.domainId];
    }
    if (a.competencyCode !== b.competencyCode) {
      return a.competencyCode.localeCompare(b.competencyCode, 'en', { numeric: true });
    }
    return a.slot === 'core' ? -1 : 1;
  });

  return sorted.map((q) => ({
    id: q.id,
    competencyCode: q.competencyCode,
    domainId: q.domainId,
    slot: q.slot,
    scenario: q.scenario,
    options: shuffleWithSeed(q.options, sessionSeed ^ hashString(q.id)),
    rationale: q.rationale,
  }));
}

/**
 * Chấm điểm toàn diện 24 năng lực thành phần, 6 miền năng lực và tạo lộ trình 30–60–90 ngày.
 * @param answers Bản đồ questionId -> chỉ số phương án đã chọn (0..3 trong SessionQuestion.options)
 * @param autonomyRatings Bản đồ competencyCode -> mức tự chủ tự đánh giá (1..8, dùng trong chế độ Chuyên sâu)
 */
export function evaluateDigitalCompetence(params: {
  mode: AssessmentMode;
  profileId: LearnerProfileId;
  questions: SessionQuestion[];
  answers: Record<string, number>;
  autonomyRatings?: Record<string, ProficiencyLevelNumber>;
  nowIso?: string;
}): DigitalCompetenceEvaluation {
  const { mode, profileId, questions, answers, autonomyRatings = {}, nowIso } = params;
  const profile = LEARNER_PROFILES.find((p) => p.id === profileId) ?? LEARNER_PROFILES[1];

  const questionsByComp = new Map<string, SessionQuestion[]>();
  for (const q of questions) {
    const list = questionsByComp.get(q.competencyCode) ?? [];
    list.push(q);
    questionsByComp.set(q.competencyCode, list);
  }

  let overestimatedCount = 0;
  let underestimatedCount = 0;

  const competencyEvals: SubCompetencyEvaluation[] = SUB_COMPETENCIES.map((sub) => {
    const qList = questionsByComp.get(sub.code) ?? [];
    const weights: number[] = qList.map((q) => {
      const pickedIdx = answers[q.id];
      const opt = typeof pickedIdx === 'number' ? q.options[pickedIdx] : undefined;
      return opt ? opt.tierWeight : 1;
    });
    const avgWeight = weights.length > 0 ? weights.reduce((s, w) => s + w, 0) / weights.length : 1;
    const scenarioLevel = weightToScenarioLevel(avgWeight);

    const rawAutonomy = mode === 'deep' ? (autonomyRatings[sub.code] ?? null) : null;
    let rawLevel = scenarioLevel;
    let calibrationNote: SubCompetencyEvaluation['calibrationNote'] = null;

    if (rawAutonomy !== null) {
      const diff = rawAutonomy - scenarioLevel;
      if (diff >= 1.8) {
        calibrationNote = 'overestimated';
        overestimatedCount += 1;
      } else if (diff <= -1.8) {
        calibrationNote = 'underestimated';
        underestimatedCount += 1;
      } else {
        calibrationNote = 'aligned';
      }
      // Trần kiểm chứng khách quan: tự đánh giá không thể kéo bậc vượt quá điểm tình huống + 1.5 bậc
      const guardedAutonomy = Math.min(rawAutonomy, scenarioLevel + 1.5);
      rawLevel = Math.min(8, Math.max(1, 0.72 * scenarioLevel + 0.28 * guardedAutonomy));
    }

    const achievedLevel = clampLevel(rawLevel);
    const tier = levelToTier(achievedLevel);
    const score100 = rawLevelToScore100(rawLevel);
    const targetLevel = profile.domainTargets[sub.domainId];
    const gap = targetLevel - achievedLevel;

    const nextTargetLevel = (achievedLevel < targetLevel
      ? Math.min(8, Math.max(achievedLevel + 1, targetLevel))
      : Math.min(8, achievedLevel + 1)) as ProficiencyLevelNumber;
    const nextTier = levelToTier(nextTargetLevel);

    return {
      meta: sub,
      scenarioAvgWeight: Number(avgWeight.toFixed(2)),
      scenarioLevel: Number(scenarioLevel.toFixed(2)),
      autonomyLevel: rawAutonomy,
      rawLevel: Number(rawLevel.toFixed(2)),
      achievedLevel,
      tier,
      score100,
      targetLevel,
      gap,
      calibrationNote,
      currentDescriptor: sub.tierDescriptors[tier],
      nextTargetLevel,
      nextTargetDescriptor: sub.tierDescriptors[nextTier],
    };
  });

  const domainEvals: DomainEvaluation[] = COMPETENCE_DOMAINS.map((dom) => {
    const subs = competencyEvals.filter((c) => c.meta.domainId === dom.id);
    const avgRaw = subs.reduce((s, c) => s + c.rawLevel, 0) / Math.max(1, subs.length);
    const achievedLevel = clampLevel(avgRaw);
    const tier = levelToTier(achievedLevel);
    const avgScore = Math.round(subs.reduce((s, c) => s + c.score100, 0) / Math.max(1, subs.length));
    const targetLevel = profile.domainTargets[dom.id];
    return {
      meta: dom,
      rawLevel: Number(avgRaw.toFixed(2)),
      achievedLevel,
      tier,
      score100: avgScore,
      targetLevel,
      gap: targetLevel - achievedLevel,
      competencies: subs,
    };
  });

  // Điểm tổng thể tính trung bình có trọng số đều giữa 6 miền năng lực theo cấu trúc Thông tư 02/2025
  const overallRawLevel = Number(
    (domainEvals.reduce((s, d) => s + d.rawLevel, 0) / domainEvals.length).toFixed(2),
  );
  const overallLevel = clampLevel(overallRawLevel);
  const overallLevelMeta =
    PROFICIENCY_LEVELS.find((l) => l.level === overallLevel) ?? PROFICIENCY_LEVELS[0];
  const overallTier = PROFICIENCY_TIERS[overallLevelMeta.tier].id;
  const overallScore100 = Math.round(
    domainEvals.reduce((s, d) => s + d.score100, 0) / domainEvals.length,
  );

  // Chỉ số cân bằng 6 miền (100 = 6 miền đồng đều tuyệt đối; thấp hơn khi bị lệch miền)
  const meanDomScore = overallScore100;
  const variance =
    domainEvals.reduce((s, d) => s + (d.score100 - meanDomScore) ** 2, 0) / domainEvals.length;
  const stdDev = Math.sqrt(variance);
  const balanceScore100 = Math.max(35, Math.min(100, Math.round(100 - stdDev * 1.35)));

  // Xếp hạng điểm mạnh nổi bật (Top 4) & lỗ hổng ưu tiên cần bồi dưỡng
  const strengths = [...competencyEvals]
    .sort((a, b) => b.rawLevel - a.rawLevel || a.meta.code.localeCompare(b.meta.code))
    .slice(0, 4);

  // Trọng số ưu tiên an toàn, dữ liệu & đạo đức AI khi hai năng lực có cùng độ thiếu hụt
  const foundationalPriority = (code: string): number => {
    if (code === '4.1' || code === '4.2' || code === '1.2' || code === '6.2') return 3;
    if (code.startsWith('4.') || code.startsWith('1.') || code.startsWith('6.')) return 2;
    return 1;
  };

  const rankedByUrgency = [...competencyEvals].sort((a, b) => {
    if (b.gap !== a.gap) return b.gap - a.gap;
    if (a.rawLevel !== b.rawLevel) return a.rawLevel - b.rawLevel;
    return foundationalPriority(b.meta.code) - foundationalPriority(a.meta.code);
  });

  const priorityGaps = rankedByUrgency.slice(0, 6);

  const domainMap = new Map(COMPETENCE_DOMAINS.map((d) => [d.id, d]));
  const toPhaseItem = (c: SubCompetencyEvaluation): RoadmapPhaseItem => ({
    competencyCode: c.meta.code,
    competencyName: c.meta.name,
    domainShortName: domainMap.get(c.meta.domainId)!.shortName,
    fromLevel: c.achievedLevel,
    toLevel: c.nextTargetLevel,
    targetOutcome: c.nextTargetDescriptor,
    actionStep: c.meta.upgradeAction,
  });

  const phase1Items = rankedByUrgency.slice(0, 3).map(toPhaseItem);
  const phase2Items = rankedByUrgency.slice(3, 6).map(toPhaseItem);
  const phase3Candidates = rankedByUrgency.slice(6, 9);
  const phase3Items = (phase3Candidates.length ? phase3Candidates : strengths.slice(0, 3)).map(toPhaseItem);

  const roadmap: RoadmapPhase[] = [
    {
      phaseNumber: 1,
      horizonLabel: {
        vi: 'Chặng 1 • Ngày 1–30',
        en: 'Phase 1 • Days 1–30',
        zh: '第一阶段 • 第 1–30 天',
      },
      title: {
        vi: 'Lấp lỗ hổng ưu tiên & Củng cố chốt chặn An toàn – Dữ liệu',
        en: 'Close Priority Gaps & Harden Core Safety and Data Habits',
        zh: '弥补核心优先短板并筑牢数据与数字安全基线',
      },
      goalSummary: {
        vi: 'Tập trung cải thiện ngay 3 năng lực đang có khoảng cách lớn nhất so với chuẩn mục tiêu của bạn bằng các thói quen thực hành hằng tuần.',
        en: 'Focus immediately on the 3 sub-competencies with the widest gap against your target benchmark through weekly hands-on routines.',
        zh: '聚焦当前与目标标准差距最大的 3 项子能力，通过每周可落地的实战习惯快速补齐短板。',
      },
      items: phase1Items,
    },
    {
      phaseNumber: 2,
      horizonLabel: {
        vi: 'Chặng 2 • Ngày 31–60',
        en: 'Phase 2 • Days 31–60',
        zh: '第二阶段 • 第 31–60 天',
      },
      title: {
        vi: 'Nâng bậc tự chủ, Cộng tác số & Ứng dụng AI có kiểm chứng',
        en: 'Elevate Autonomy, Cloud Collaboration & Verified AI Workflows',
        zh: '提升独立自主度、深化云端协作与可核验 AI 工作流',
      },
      goalSummary: {
        vi: 'Chuyển từ thao tác đơn lẻ sang kết hợp liên công cụ để tự động hóa, cộng tác có kiểm soát phiên bản và ứng dụng AI minh bạch.',
        en: 'Transition from isolated tool usage to cross-tool workflows, versioned collaboration and transparent human-verified AI.',
        zh: '从单一工具操作迈向跨工具编排、受控版本协作与带人类核验的负责任 AI 应用。',
      },
      items: phase2Items,
    },
    {
      phaseNumber: 3,
      horizonLabel: {
        vi: 'Chặng 3 • Ngày 61–90',
        en: 'Phase 3 • Days 61–90',
        zh: '第三阶段 • 第 61–90 天',
      },
      title: {
        vi: 'Tích hợp liên miền, Sáng tạo sản phẩm số & Chia sẻ cộng đồng',
        en: 'Cross-Domain Synthesis, Digital Artifact Creation & Peer Mentoring',
        zh: '跨能力域整合创新、产出数字代表作与赋能同伴',
      },
      goalSummary: {
        vi: 'Hoàn thiện dự án/sản phẩm số thực tế kết hợp cả 6 miền năng lực, hướng dẫn lại người khác và thực hiện đánh giá lại để đo mức tăng trưởng.',
        en: 'Deliver a real-world digital artifact combining all 6 domains, coach peers and re-assess to verify level progression.',
        zh: '完成融合六大能力域的实战数字作品，指导同伴共同进步，并通过复测检验等级跃升。',
      },
      items: phase3Items,
    },
  ];

  const sortedDomainsByGap = [...domainEvals].sort((a, b) => b.gap - a.gap || a.score100 - b.score100);
  const recommendedResources = sortedDomainsByGap.flatMap((d) =>
    d.meta.resources.map((r) => ({
      ...r,
      domainId: d.meta.id,
      domainShortName: d.meta.shortName,
      domainGap: d.gap,
    })),
  );

  return {
    mode,
    profile,
    assessedAtIso: nowIso ?? new Date().toISOString(),
    overallRawLevel,
    overallLevel,
    overallLevelMeta,
    overallTier,
    overallScore100,
    balanceScore100,
    meetsOverallTarget: overallLevel >= profile.overallTargetLevel,
    domains: domainEvals,
    competencies: competencyEvals,
    strengths,
    priorityGaps,
    calibrationSummary: {
      overestimatedCount,
      underestimatedCount,
    },
    roadmap,
    recommendedResources,
  };
}
