/** Kho câu hỏi, tiến độ và nhiệm vụ của trang Luyện tập. Mọi tiến độ lưu trên trình duyệt. */
import type { SupportedLanguage } from '../../core/i18n/i18nService.ts';
import type { PillarSlug } from '../../core/types/index.ts';
import type { GlossaryDomain } from '../glossary/glossaryEnrichment.ts';
import { vnDayKey } from '../game/hubModels.ts';
import { CORE_DOMAINS, type CoreDomain } from './practiceContent.ts';
import {
  daysBetween,
  fromSm2,
  fsrsNext,
  intervalFor,
  lengthCue,
  mistakeNext,
  pickInterleaved,
  retrievability,
  rngFrom,
  shuffled,
  type Attempt,
  type FsrsGrade,
  type FsrsState,
} from './practiceModels.ts';
import { buildProblem, PROBLEM_TEMPLATES, templateById, type BuiltProblem } from './problems.ts';
import { QUESTION_BANK } from './questionBank.ts';

const KEY_SRS = 'vne_srs_progress_v1';
const KEY_MISTAKES = 'vne_mistake_vault_v1';
const KEY_HISTORY = 'vne_practice_history_v1';
const KEY_QUESTS = 'vne_daily_quests_v1';
const KEY_ATTEMPTS = 'vne_practice_attempts_v1';
const KEY_EXAMS = 'vne_practice_exams_v1';
const KEY_CARD_SETTINGS = 'vne_card_settings_v1';

export type PracticeDomain = PillarSlug;
export type PracticeSourceType = 'glossary' | 'article' | 'problem';

export type DiagnosticTag =
  | 'nham-lan-khai-niem'
  | 'bay-ky-thuat'
  | 'ngu-canh-vi-mo'
  | 'ao-giac-ai';

export interface PracticeQuestion {
  id: string;
  domain: GlossaryDomain | PracticeDomain;
  domainLabel: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  /** Mọi phương án đúng; có từ hai trở lên là câu chọn nhiều ý. */
  correctIndexes?: number[];
  explanation: string;
  diagnosticTag: DiagnosticTag;
  level?: 1 | 2 | 3;
  relatedSlug?: string;
  labPath?: string;
  sourceType?: PracticeSourceType;
  articleSlug?: string;
  articleTitle?: string;
  /** Bài tính toán: mẫu đề, hạt giống số và lời giải. */
  problem?: BuiltProblem & { templateId: string; seed: number; title: string };
}

export const correctSet = (q: PracticeQuestion): number[] => q.correctIndexes ?? [q.correctIndex];
export const questionKind = (q: PracticeQuestion): Attempt['k'] => (q.problem ? 'numeric' : correctSet(q).length > 1 ? 'multi' : 'single');

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? ((JSON.parse(raw) as T) ?? fallback) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Trình duyệt chặn lưu trữ: phiên vẫn chạy, chỉ không nhớ được tiến độ
  }
}

/** Chín lĩnh vực của Từ điển gom về năm lĩnh vực luyện tập. */
const GLOSSARY_TO_PILLAR: Record<GlossaryDomain, PracticeDomain> = {
  'vi-mo': 'kinh-te-so',
  'kinh-te-hoc': 'kinh-te-so',
  'tai-chinh': 'kinh-te-so',
  'kinh-te-so': 'kinh-te-so',
  ai: 'ai-cong-nghe',
  marketing: 'digital-marketing',
  'nghien-cuu': 'nghien-cuu-khoa-hoc',
  blockchain: 'blockchain-tai-san-so',
  cardano: 'blockchain-tai-san-so',
};

export function normalizePracticeDomain(domain: GlossaryDomain | PracticeDomain): PracticeDomain {
  return GLOSSARY_TO_PILLAR[domain as GlossaryDomain] ?? (domain as PracticeDomain);
}

/** Gom ba chuyên mục tin tức về lĩnh vực gốc để thống kê. */
export function coreDomainOf(domain: GlossaryDomain | PracticeDomain): CoreDomain {
  const d = normalizePracticeDomain(domain);
  if (d === 'tin-kinh-te-viet-nam') return 'kinh-te-so';
  if (d === 'tin-tai-san-so') return 'blockchain-tai-san-so';
  if (d === 'tin-tri-tue-nhan-tao') return 'ai-cong-nghe';
  return CORE_DOMAINS.some((c) => c.id === d) ? (d as CoreDomain) : 'kinh-te-so';
}

export function getPracticeDomainLabel(domain: PracticeDomain, lang: SupportedLanguage): string {
  return CORE_DOMAINS.find((c) => c.id === coreDomainOf(domain))?.label[lang] ?? domain;
}

export interface SrsRecord {
  slug: string;
  repetition: number;
  intervalDays: number;
  easeFactor: number;
  lastReviewedAt: string;
  nextReviewDate: string;
  /** FSRS: số ngày để khả năng nhớ xuống 90%, và độ khó 1–10. Bản ghi SM-2 cũ chưa có. */
  stability?: number;
  difficulty?: number;
  lapses?: number;
  firstReviewedAt?: string;
}

export interface MistakeEntry {
  id: string;
  question: PracticeQuestion;
  mistakeCount: number;
  resolved: boolean;
  lastMissedAt: string;
  /** Số lần đã làm đúng lại (cần 2) và thời điểm được làm lại. */
  stage?: number;
  dueAt?: number;
}

export interface PracticeSessionLog {
  id: string;
  domain: 'all' | GlossaryDomain | PracticeDomain;
  score: number;
  total: number;
  pointsEarned: number;
  completedAt: string;
}

export interface DailyQuestItem {
  id: 'arena_sprint' | 'srs_review' | 'revenge_mistake';
  title: string;
  desc: string;
  target: number;
  current: number;
  rewardVne: number;
  completed: boolean;
  claimed: boolean;
}

export interface DailyQuestState {
  date: string;
  quests: DailyQuestItem[];
}

/* ─────────────── Kho câu hỏi ─────────────── */

export function getLocalizedPracticeQuestions(lang: SupportedLanguage): PracticeQuestion[] {
  return QUESTION_BANK.map((q) => ({
    id: q.id,
    domain: q.d,
    domainLabel: getPracticeDomainLabel(q.d, lang),
    prompt: q[lang].p,
    options: q[lang].o,
    correctIndex: 0,
    ...(q.n > 1 ? { correctIndexes: Array.from({ length: q.n }, (_, i) => i) } : {}),
    explanation: q[lang].e,
    diagnosticTag: q.tag,
    level: q.lv,
    relatedSlug: q.slug,
    labPath: q.lab,
    sourceType: 'glossary' as const,
  }));
}

/** Trộn thứ tự phương án. Bắt buộc trước khi hiển thị: trong dữ liệu gốc, đáp án đúng gần như luôn nằm cùng một vị trí. */
export function shuffleOptions(q: PracticeQuestion, rand: () => number): PracticeQuestion {
  if (q.problem) return q;
  const order = shuffled(q.options.map((_, i) => i), rand);
  const right = correctSet(q).map((c) => order.indexOf(c)).sort((a, b) => a - b);
  return { ...q, options: order.map((i) => q.options[i]), correctIndex: right[0], ...(q.correctIndexes ? { correctIndexes: right } : {}) };
}

export function makeProblemQuestion(templateId: string, seed: number, lang: SupportedLanguage): PracticeQuestion | null {
  const t = templateById(templateId);
  if (!t) return null;
  const built = buildProblem(t, seed, lang);
  return {
    id: `prob:${t.id}`,
    domain: t.d,
    domainLabel: getPracticeDomainLabel(t.d, lang),
    prompt: built.prompt,
    options: [],
    correctIndex: -1,
    explanation: built.trap,
    diagnosticTag: 'bay-ky-thuat',
    level: t.lv,
    labPath: t.lab,
    sourceType: 'problem',
    problem: { ...built, templateId: t.id, seed, title: t.title[lang] },
  };
}

interface RawArticleQuizLocale {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  diagnosticTag?: DiagnosticTag;
}

interface RawArticleQuizItem {
  slug: string;
  pillar_slug: PracticeDomain;
  title: { vi?: string; en?: string; zh?: string } | string;
  quiz?: {
    vi?: RawArticleQuizLocale;
    en?: RawArticleQuizLocale;
    zh?: RawArticleQuizLocale;
  };
}

const VALID_DIAGNOSTIC_TAGS: DiagnosticTag[] = [
  'nham-lan-khai-niem',
  'bay-ky-thuat',
  'ngu-canh-vi-mo',
  'ao-giac-ai',
];

export function mapArticleQuizItemsToQuestions(
  items: RawArticleQuizItem[],
  lang: SupportedLanguage,
): PracticeQuestion[] {
  const out: PracticeQuestion[] = [];
  for (const item of items) {
    if (!item?.slug || !item?.quiz) continue;
    const localized =
      lang === 'zh'
        ? item.quiz.zh || item.quiz.en
        : lang === 'en'
          ? item.quiz.en
          : item.quiz.vi || item.quiz.en;
    if (
      !localized ||
      !localized.prompt ||
      !Array.isArray(localized.options) ||
      localized.options.length !== 4 ||
      typeof localized.correctIndex !== 'number'
    ) {
      continue;
    }
    const domain = item.pillar_slug || 'kinh-te-so';
    const rawTag = localized.diagnosticTag;
    const diagnosticTag: DiagnosticTag =
      rawTag && VALID_DIAGNOSTIC_TAGS.includes(rawTag) ? rawTag : 'nham-lan-khai-niem';
    const title =
      typeof item.title === 'string'
        ? item.title
        : (lang === 'zh'
            ? item.title?.zh || item.title?.en
            : lang === 'en'
              ? item.title?.en
              : item.title?.vi) || item.title?.en || item.slug;

    out.push({
      id: `art_${item.slug}`,
      domain,
      domainLabel: getPracticeDomainLabel(domain, lang),
      prompt: localized.prompt,
      options: localized.options,
      correctIndex: localized.correctIndex,
      explanation: localized.explanation,
      diagnosticTag,
      sourceType: 'article',
      articleSlug: item.slug,
      articleTitle: title,
    });
  }
  return out;
}

let cachedArticleQuizItems: RawArticleQuizItem[] | null = null;

export async function fetchArticlePracticeQuestions(lang: SupportedLanguage): Promise<PracticeQuestion[]> {
  if (!cachedArticleQuizItems) {
    try {
      const res = await fetch('/posts-content/article-quizzes.json');
      if (res.ok) {
        const json = (await res.json()) as { items?: RawArticleQuizItem[] };
        cachedArticleQuizItems = Array.isArray(json.items) ? json.items : [];
      } else {
        cachedArticleQuizItems = [];
      }
    } catch {
      cachedArticleQuizItems = [];
    }
  }
  return mapArticleQuizItemsToQuestions(cachedArticleQuizItems, lang);
}

/** Câu rút từ bài viết mà đáp án đúng dài hơn hẳn thì đoán được không cần học: vẫn luyện được nhưng không đưa vào đề thi. */
export const examWorthy = (q: PracticeQuestion): boolean => q.sourceType !== 'article' || lengthCue(q.options, correctSet(q)) <= 1.3;

export interface QuizFilter {
  domain: 'all' | CoreDomain;
  source: 'all' | 'glossary' | 'article';
  level: 0 | 1 | 2 | 3;
}

/** Khi lấy cả hai nguồn, câu biên soạn chiếm khoảng hai phần ba để kho 200 câu từ bài viết không lấn át. */
export function buildQuizSession(bank: PracticeQuestion[], filter: QuizFilter, limit: number, seed: number, lastSeen: Map<string, number>): PracticeQuestion[] {
  const rand = rngFrom(seed);
  const pool = bank
    .filter((q) => (filter.domain === 'all' || coreDomainOf(q.domain) === filter.domain) && (filter.source === 'all' || (q.sourceType ?? 'glossary') === filter.source) && (!filter.level || q.level === filter.level))
    .map((q) => ({ ...q, domain: coreDomainOf(q.domain) }));
  const articles = pool.filter((q) => q.sourceType === 'article');
  const curated = pool.filter((q) => q.sourceType !== 'article');
  const nArticles = Math.min(articles.length, Math.max(Math.round(limit / 3), limit - curated.length));
  const picked = [...pickInterleaved(curated, lastSeen, limit - nArticles, rand), ...pickInterleaved(articles, lastSeen, nArticles, rand)];
  return pickInterleaved(picked, new Map(), limit, rand).map((q) => shuffleOptions(q, rand));
}

/** Phiên hôm nay: tối đa 4 câu sai đến hạn, 3 bài tính, còn lại là câu mới, ưu tiên hai lĩnh vực yếu nhất. */
export function buildTodaySession(bank: PracticeQuestion[], lang: SupportedLanguage, seed: number, now = Date.now()): PracticeQuestion[] {
  const rand = rngFrom(seed);
  const byId = new Map(bank.map((q) => [q.id, q]));
  const seen = lastSeenMap();
  const due = dueMistakes(now)
    .slice(0, 4)
    .map((m) => mistakeQuestion(m, byId, lang, seed))
    .filter((q): q is PracticeQuestion => !!q);
  const used = new Set(due.map((q) => q.id));
  const problems = pickInterleaved(
    PROBLEM_TEMPLATES.filter((t) => !used.has(`prob:${t.id}`)).map((t) => ({ id: `prob:${t.id}`, domain: t.d, tpl: t.id })),
    seen,
    3,
    rand,
  ).map((t) => makeProblemQuestion(t.tpl, Math.floor(rand() * 1e9), lang) as PracticeQuestion);
  const weak = weakDomains(getAttempts()).slice(0, 2);
  const fresh = bank.filter((q) => q.sourceType !== 'article' && !used.has(q.id)).map((q) => ({ ...q, domain: coreDomainOf(q.domain) }));
  const room = 10 - due.length - problems.length;
  const focus = pickInterleaved(fresh.filter((q) => weak.includes(q.domain)), seen, weak.length ? Math.ceil(room / 2) : 0, rand);
  const rest = pickInterleaved(fresh.filter((q) => !focus.some((f) => f.id === q.id)), seen, room - focus.length, rand);
  const all = [...due, ...problems, ...focus, ...rest].map((q) => ({ ...q, domain: coreDomainOf(q.domain) }));
  return pickInterleaved(all, new Map(), all.length, rand).map((q) => shuffleOptions(q, rand));
}

/** Đề thi: 7 phần trắc nghiệm, 3 phần tính toán, chia đều lĩnh vực. */
export function buildExam(bank: PracticeQuestion[], domain: 'all' | CoreDomain, count: number, seed: number, lang: SupportedLanguage): PracticeQuestion[] {
  const rand = rngFrom(seed);
  const pool = bank.filter((q) => examWorthy(q) && (domain === 'all' || coreDomainOf(q.domain) === domain));
  const templates = PROBLEM_TEMPLATES.filter((t) => domain === 'all' || t.d === domain).map((t) => ({ id: t.id, domain: t.d }));
  const nProblems = Math.min(Math.round(count * 0.3), templates.length);
  const problems = pickInterleaved(templates, new Map(), nProblems, rand).map((t) => makeProblemQuestion(t.id, Math.floor(rand() * 1e9), lang) as PracticeQuestion);
  const quiz = buildQuizSession(pool, { domain, source: 'all', level: 0 }, count - problems.length, Math.floor(rand() * 1e9), new Map());
  return shuffled([...quiz, ...problems], rand);
}

/* ─────────────── Nhật ký từng câu ─────────────── */

export const getAttempts = (): Attempt[] => {
  const list = readJson<Attempt[]>(KEY_ATTEMPTS, []);
  return Array.isArray(list) ? list : [];
};

export function recordAttempt(q: PracticeQuestion, ok: boolean, extra: { c?: Attempt['c']; s?: number } = {}): void {
  const entry: Attempt = { q: q.id, d: coreDomainOf(q.domain), k: questionKind(q), ok, t: Date.now(), ...(extra.c ? { c: extra.c } : {}), ...(extra.s ? { s: Math.min(600, Math.round(extra.s)) } : {}) };
  writeJson(KEY_ATTEMPTS, [...getAttempts(), entry].slice(-3000));
}

export function lastSeenMap(): Map<string, number> {
  const m = new Map<string, number>();
  for (const a of getAttempts()) m.set(a.q, Math.max(m.get(a.q) ?? 0, a.t));
  return m;
}

/** Lĩnh vực có tỷ lệ đúng thấp nhất trong 60 câu gần nhất của nó; cần ít nhất 5 câu mới xét. */
export function weakDomains(attempts: Attempt[]): CoreDomain[] {
  return CORE_DOMAINS.map(({ id }) => {
    const list = attempts.filter((a) => a.d === id).slice(-60);
    return { id, n: list.length, rate: list.filter((a) => a.ok).length / Math.max(1, list.length) };
  })
    .filter((x) => x.n >= 5 && x.rate < 0.85)
    .sort((a, b) => a.rate - b.rate)
    .map((x) => x.id);
}

export const DIAGNOSTIC_TAG_LABELS: Record<DiagnosticTag, string> = {
  'nham-lan-khai-niem': 'Nhầm lẫn khái niệm',
  'bay-ky-thuat': 'Bẫy kỹ thuật',
  'ngu-canh-vi-mo': 'Bối cảnh vĩ mô',
  'ao-giac-ai': 'Ảo giác và kiểm chứng AI',
};

export const DIAGNOSTIC_TAG_LABELS_EN: Record<DiagnosticTag, string> = {
  'nham-lan-khai-niem': 'Concept confusion',
  'bay-ky-thuat': 'Technical trap',
  'ngu-canh-vi-mo': 'Macro context',
  'ao-giac-ai': 'AI hallucination and checking',
};

const DIAGNOSTIC_TAG_LABELS_ZH: Record<DiagnosticTag, string> = {
  'nham-lan-khai-niem': '概念混淆',
  'bay-ky-thuat': '技术陷阱',
  'ngu-canh-vi-mo': '宏观经济背景',
  'ao-giac-ai': 'AI 幻觉与核实',
};

export function getDiagnosticTagLabel(tag: DiagnosticTag, lang: SupportedLanguage): string {
  return (lang === 'zh' ? DIAGNOSTIC_TAG_LABELS_ZH : lang === 'en' ? DIAGNOSTIC_TAG_LABELS_EN : DIAGNOSTIC_TAG_LABELS)[tag];
}

/* ─────────────── Thẻ ghi nhớ (FSRS-6) ─────────────── */

export interface CardSettings {
  /** Khả năng nhớ mong muốn khi tới hạn ôn. */
  target: 0.85 | 0.9 | 0.95;
  newPerDay: 5 | 10 | 20;
}
export const getCardSettings = (): CardSettings => {
  const s = readJson<Partial<CardSettings>>(KEY_CARD_SETTINGS, {});
  return { target: s.target === 0.85 || s.target === 0.95 ? s.target : 0.9, newPerDay: s.newPerDay === 5 || s.newPerDay === 20 ? s.newPerDay : 10 };
};
export const saveCardSettings = (s: CardSettings): void => writeJson(KEY_CARD_SETTINGS, s);

export function getSrsMap(): Record<string, SrsRecord> {
  const m = readJson<Record<string, SrsRecord>>(KEY_SRS, {});
  return m && typeof m === 'object' && !Array.isArray(m) ? m : {};
}

const cardState = (r: SrsRecord | undefined): FsrsState | null =>
  !r ? null : r.stability && r.difficulty ? { stability: r.stability, difficulty: r.difficulty } : fromSm2(r.intervalDays, r.easeFactor);

/** Khả năng còn nhớ thẻ ở thời điểm `now` theo mô hình. */
export function recallNow(r: SrsRecord, now = Date.now()): number {
  return retrievability(daysBetween(r.lastReviewedAt, now), (cardState(r) as FsrsState).stability);
}

export function nextCardInterval(record: SrsRecord | undefined, grade: FsrsGrade, target = getCardSettings().target, now = Date.now()): number {
  if (grade === 1) return 1;
  return intervalFor(fsrsNext(cardState(record), grade, record ? daysBetween(record.lastReviewedAt, now) : 0).stability, target);
}

export function submitCardReview(slug: string, grade: FsrsGrade, now = Date.now()): SrsRecord {
  const map = getSrsMap();
  const prev = map[slug];
  const next = fsrsNext(cardState(prev), grade, prev ? daysBetween(prev.lastReviewedAt, now) : 0);
  const intervalDays = nextCardInterval(prev, grade, getCardSettings().target, now);
  const rec: SrsRecord = {
    slug,
    repetition: grade === 1 ? 0 : (prev?.repetition ?? 0) + 1,
    intervalDays,
    easeFactor: prev?.easeFactor ?? 2.5,
    lastReviewedAt: new Date(now).toISOString(),
    nextReviewDate: new Date(now + intervalDays * 86_400_000).toISOString(),
    stability: Math.round(next.stability * 1000) / 1000,
    difficulty: Math.round(next.difficulty * 1000) / 1000,
    lapses: (prev?.lapses ?? 0) + (grade === 1 && prev ? 1 : 0),
    firstReviewedAt: prev ? prev.firstReviewedAt : new Date(now).toISOString(),
  };
  writeJson(KEY_SRS, { ...map, [slug]: rec });
  recordQuestProgress('srs_review', 1);
  return rec;
}

/** Thẻ đã học đến hạn trong ngày hôm nay (giờ Việt Nam). Thẻ mới không tính là đến hạn. */
export const isSrsDue = (r: SrsRecord | undefined, now = Date.now()): boolean => !!r && vnDayKey(Date.parse(r.nextReviewDate) || 0) <= vnDayKey(now);

export const newCardsToday = (map: Record<string, SrsRecord>, now = Date.now()): number =>
  Object.values(map).filter((r) => r.firstReviewedAt && vnDayKey(Date.parse(r.firstReviewedAt)) === vnDayKey(now)).length;

/* ─────────────── Kho câu sai ─────────────── */

export function getMistakeVault(): MistakeEntry[] {
  const list = readJson<MistakeEntry[]>(KEY_MISTAKES, []);
  return Array.isArray(list) ? list : [];
}

export const openMistakes = (): MistakeEntry[] => getMistakeVault().filter((m) => !m.resolved);
export const dueMistakes = (now = Date.now()): MistakeEntry[] => openMistakes().filter((m) => (m.dueAt ?? 0) <= now);

/** Dựng lại câu sai theo ngôn ngữ hiện tại; bài tính toán được ra số mới. */
export function mistakeQuestion(m: MistakeEntry, byId: Map<string, PracticeQuestion>, lang: SupportedLanguage, seed: number): PracticeQuestion | null {
  if (m.id.startsWith('prob:')) return makeProblemQuestion(m.id.slice(5), seed, lang);
  return byId.get(m.id) ?? m.question ?? null;
}

function saveVault(entry: MistakeEntry): MistakeEntry[] {
  const all = [entry, ...getMistakeVault().filter((m) => m.id !== entry.id)];
  // Giữ câu chưa gỡ trước khi giữ câu đã gỡ
  const list = [...all.filter((m) => !m.resolved).slice(0, 100), ...all.filter((m) => m.resolved).slice(0, 100)];
  writeJson(KEY_MISTAKES, list);
  return list;
}

export function recordPracticeMistake(question: PracticeQuestion): MistakeEntry[] {
  const existing = getMistakeVault().find((m) => m.id === question.id);
  return saveVault({
    id: question.id,
    question,
    mistakeCount: (existing?.mistakeCount || 0) + 1,
    resolved: false,
    lastMissedAt: new Date().toISOString(),
    stage: 0,
    dueAt: Date.now(),
  });
}

/** Làm đúng một câu đang nằm trong kho và đã đến hạn. Trả về câu đó, hoặc null nếu không áp dụng. */
export function advanceMistake(questionId: string, now = Date.now()): MistakeEntry | null {
  const m = dueMistakes(now).find((x) => x.id === questionId);
  if (!m) return null;
  const next = { ...m, ...mistakeNext(m.stage ?? 0, true, now) };
  saveVault(next);
  recordQuestProgress('revenge_mistake', 1);
  return next;
}

/** Ghi kết quả một câu ở mọi chế độ: nhật ký, kho câu sai và nhiệm vụ ngày. */
export function settleAnswer(q: PracticeQuestion, ok: boolean, extra: { c?: Attempt['c']; s?: number } = {}): MistakeEntry | null {
  recordAttempt(q, ok, extra);
  if (!ok) {
    recordPracticeMistake(q);
    return null;
  }
  const moved = advanceMistake(q.id);
  if (!moved && q.problem) recordQuestProgress('revenge_mistake', 1);
  return moved;
}

/* ─────────────── Lịch sử ─────────────── */

export function getPracticeHistory(): PracticeSessionLog[] {
  const list = readJson<PracticeSessionLog[]>(KEY_HISTORY, []);
  return Array.isArray(list) ? list : [];
}

export function savePracticeSession(domain: PracticeSessionLog['domain'], score: number, total: number, pointsEarned: number): PracticeSessionLog[] {
  const next = [{ id: `prac_${Date.now()}`, domain, score, total, pointsEarned, completedAt: new Date().toISOString() }, ...getPracticeHistory()].slice(0, 60);
  writeJson(KEY_HISTORY, next);
  // Phiên quá ngắn không tính là xong nhiệm vụ
  if (total >= 5) recordQuestProgress('arena_sprint', 1);
  return next;
}

export interface ExamLog {
  at: number;
  domain: 'all' | CoreDomain;
  score: number;
  total: number;
  seconds: number;
}
export const getExamLogs = (): ExamLog[] => {
  const list = readJson<ExamLog[]>(KEY_EXAMS, []);
  return Array.isArray(list) ? list : [];
};
export const saveExamLog = (log: ExamLog): void => writeJson(KEY_EXAMS, [...getExamLogs(), log].slice(-50));

/* ─────────────── Nhiệm vụ ngày ─────────────── */

const QUESTS: Record<DailyQuestItem['id'], { target: number; reward: number; title: Record<SupportedLanguage, string>; desc: Record<SupportedLanguage, string> }> = {
  arena_sprint: {
    target: 1,
    reward: 30,
    title: { vi: 'Làm một phiên câu hỏi', en: 'Finish one question session', zh: '完成一组题目' },
    desc: { vi: 'Từ 5 câu: phiên hôm nay, trắc nghiệm hoặc thi thử', en: "5 or more questions: today's session, a quiz or an exam", zh: '至少 5 题：今日练习、测验或模拟考试' },
  },
  srs_review: {
    target: 5,
    reward: 25,
    title: { vi: 'Ôn 5 thẻ ghi nhớ', en: 'Review 5 flashcards', zh: '复习 5 张记忆卡' },
    desc: { vi: 'Tự nhớ lại trước khi lật thẻ', en: 'Recall before you flip the card', zh: '翻面之前先回忆' },
  },
  revenge_mistake: {
    target: 2,
    reward: 35,
    title: { vi: 'Sửa 2 câu sai hoặc giải 2 bài tính', en: 'Fix 2 mistakes or solve 2 problems', zh: '改正 2 道错题或解出 2 道计算题' },
    desc: { vi: 'Làm đúng câu từng sai, hoặc giải đúng bài tính toán', en: 'Correct a past mistake, or solve a calculation problem', zh: '答对曾经做错的题，或解出计算题' },
  },
};
const QUEST_IDS = Object.keys(QUESTS) as DailyQuestItem['id'][];

export function getDailyQuests(lang: SupportedLanguage = 'vi'): DailyQuestState {
  const date = vnDayKey();
  const saved = readJson<DailyQuestState | null>(KEY_QUESTS, null);
  const old = saved?.date === date && Array.isArray(saved.quests) ? saved.quests : [];
  return {
    date,
    quests: QUEST_IDS.map((id) => {
      const { target, reward, title, desc } = QUESTS[id];
      const q = old.find((x) => x.id === id);
      const current = Math.min(target, q?.current ?? 0);
      return { id, title: title[lang], desc: desc[lang], target, current, rewardVne: reward, completed: current >= target, claimed: !!q?.claimed };
    }),
  };
}

function updateQuest(id: DailyQuestItem['id'], change: (q: DailyQuestItem) => DailyQuestItem): DailyQuestState {
  const state = getDailyQuests('vi');
  state.quests = state.quests.map((q) => (q.id === id ? change(q) : q));
  writeJson(KEY_QUESTS, state);
  return state;
}

export const recordQuestProgress = (id: DailyQuestItem['id'], delta: number): DailyQuestState =>
  updateQuest(id, (q) => {
    const current = Math.min(q.target, q.current + delta);
    return { ...q, current, completed: current >= q.target };
  });

export const markQuestClaimed = (id: DailyQuestItem['id']): DailyQuestState => updateQuest(id, (q) => ({ ...q, claimed: true }));

/* ─────────────── Sao lưu ─────────────── */

const BACKUP_KEYS = [KEY_SRS, KEY_MISTAKES, KEY_HISTORY, KEY_ATTEMPTS, KEY_EXAMS, KEY_CARD_SETTINGS];
const LIST_KEYS = [KEY_MISTAKES, KEY_HISTORY, KEY_ATTEMPTS, KEY_EXAMS];

export function exportBackup(): string {
  return JSON.stringify({ app: 'vneconomics-practice', version: 1, at: new Date().toISOString(), data: Object.fromEntries(BACKUP_KEYS.map((k) => [k, readJson<unknown>(k, null)])) });
}

/** Nạp tệp sao lưu, thay thế tiến độ hiện có. Tệp sai định dạng thì không đổi gì. */
export function importBackup(text: string): boolean {
  try {
    const file = JSON.parse(text) as { app?: string; data?: Record<string, unknown> };
    if (file.app !== 'vneconomics-practice' || !file.data) return false;
    const entries = BACKUP_KEYS.filter((k) => file.data?.[k] != null).map((k) => [k, file.data?.[k]] as const);
    if (!entries.length || entries.some(([k, v]) => typeof v !== 'object' || Array.isArray(v) !== LIST_KEYS.includes(k))) return false;
    entries.forEach(([k, v]) => writeJson(k, v));
    return true;
  } catch {
    return false;
  }
}
