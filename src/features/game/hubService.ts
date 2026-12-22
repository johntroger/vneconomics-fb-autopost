/** Đọc trạng thái học trên trình duyệt để dựng nhiệm vụ, tiến độ, huy hiệu và gợi ý bước tiếp theo. */
import { tx } from '../../core/i18n/i18nService.ts';
import { getMistakeVault, getPracticeHistory, getSrsMap } from '../practice/practiceEngine.ts';
import { LABS, PATHS, TOTAL_LESSONS, type LabId, type PathMeta, type Tri } from './hubContent.ts';
import { addDays, PAPER_START_CASH, valuePortfolio, vnDayKey, weekStart, type StreakState } from './hubModels.ts';
import {
  allPaperQuotes,
  claimHubBonus,
  getActivityLog,
  getEconomySimState,
  getPointEvents,
  getStreakState,
  getUnlockedItemKeys,
  type ActivityLog,
  type EconomySimState,
} from './vneGameService.ts';

const KEY_WEEKLY_GOAL = 'vne_weekly_goal_v1';
const KEY_HUB_CLAIMS = 'vne_hub_claims_v1';

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // bỏ qua lỗi bộ nhớ
  }
}

/* ─────────────── Tiến độ phòng thí nghiệm ─────────────── */

export type LabProgress = Record<LabId, Set<string>>;

export function getLabProgress(): LabProgress {
  return Object.fromEntries(
    LABS.map((l) => {
      const arr = readJson<unknown>(l.progressKey, []);
      return [l.id, new Set(Array.isArray(arr) ? arr.filter((x): x is string => typeof x === 'string').slice(0, l.lessons) : [])];
    }),
  ) as LabProgress;
}

export const lessonsDone = (p: LabProgress): number => LABS.reduce((s, l) => s + p[l.id].size, 0);
export const pathDone = (path: PathMeta, p: LabProgress): number => path.steps.filter((s) => p[s.lab].has(s.lesson)).length;

/** Lộ trình đang học dở nhiều nhất; chưa bắt đầu gì thì trả về lộ trình đầu tiên. */
export function currentPath(p: LabProgress): PathMeta {
  const open = PATHS.map((x) => ({ x, r: pathDone(x, p) / x.steps.length })).filter((o) => o.r < 1);
  if (!open.length) return PATHS[0];
  return open.reduce((a, b) => (b.r > a.r ? b : a)).x;
}

/* ─────────────── Ngày học ─────────────── */

/** Gộp nhật ký trung tâm với lịch sử luyện tập và flashcard. Chỉ điểm danh hay thu hoạch thì chưa tính là học. */
export function learningDays(log: ActivityLog = getActivityLog()): Record<string, number> {
  const out: Record<string, number> = {};
  const add = (d: string, n: number) => {
    out[d] = (out[d] ?? 0) + n;
  };
  for (const [d, a] of Object.entries(log)) {
    const n = (a.lab ?? 0) + (a.read ?? 0);
    if (n > 0) add(d, n);
  }
  for (const h of getPracticeHistory()) {
    const t = Date.parse(h.completedAt);
    if (t) add(vnDayKey(t), 1);
  }
  const srsDays = new Set(Object.values(getSrsMap()).map((r) => vnDayKey(Date.parse(r.lastReviewedAt) || 0)));
  srsDays.forEach((d) => add(d, 1));
  return out;
}

/* ─────────────── Nhiệm vụ ngày ─────────────── */

export const DAILY_SET_NEED = 3;
export const DAILY_SET_REWARD = 15;

export interface HubQuest {
  id: 'checkin' | 'lab' | 'read' | 'practice' | 'srs';
  title: string;
  hint: string;
  to: string;
  current: number;
  target: number;
}

export function getHubQuests(streak: StreakState = getStreakState(), today = vnDayKey()): HubQuest[] {
  const a = getActivityLog()[today] ?? {};
  const practice = getPracticeHistory().filter((h) => vnDayKey(Date.parse(h.completedAt) || 0) === today).length;
  const srs = Object.values(getSrsMap()).filter((r) => vnDayKey(Date.parse(r.lastReviewedAt) || 0) === today).length;
  const q = (id: HubQuest['id'], title: Tri, hint: Tri, to: string, current: number, target: number): HubQuest => ({
    id,
    title: tx(title),
    hint: tx(hint),
    to,
    current: Math.min(target, current),
    target,
  });
  return [
    q('checkin', { vi: 'Điểm danh', en: 'Check in', zh: '签到' }, { vi: '+20 VNE, giữ chuỗi học', en: '+20 VNE, keeps your streak', zh: '+20 VNE，保持连胜' }, '', streak.checkedToday ? 1 : 0, 1),
    q('lab', { vi: 'Học xong 1 bài thực hành', en: 'Finish 1 hands-on lesson', zh: '完成 1 节实践课' }, { vi: 'Trả lời đúng câu hỏi cuối bài', en: 'Pass the quiz at the end', zh: '通过课末小测' }, '/learn-and-earn/lo-trinh/', a.lab ?? 0, 1),
    q('read', { vi: 'Đọc hiểu 1 bài viết', en: 'Read 1 article', zh: '阅读 1 篇文章' }, { vi: '+10 VNE mỗi bài mới', en: '+10 VNE per new article', zh: '每篇新文章 +10 VNE' }, '/tin-kinh-te-viet-nam/', a.read ?? 0, 1),
    q('practice', { vi: 'Làm 1 lượt trắc nghiệm', en: 'Complete 1 quiz round', zh: '完成 1 轮测验' }, { vi: 'Mười câu trang chọn sẵn cho bạn', en: 'Ten questions picked for you', zh: '为你挑选的十道题' }, '/luyen-tap/phien-hom-nay/', practice, 1),
    q('srs', { vi: 'Ôn 5 thẻ ghi nhớ', en: 'Review 5 flashcards', zh: '复习 5 张闪卡' }, { vi: 'Lặp lại ngắt quãng để nhớ lâu', en: 'Spaced repetition for lasting memory', zh: '间隔重复，记得更久' }, '/luyen-tap/the-ghi-nho/', srs, 5),
  ];
}

type Claims = { daily?: string; weekly?: string };

export function dailySetState(quests: HubQuest[], today = vnDayKey()): { done: number; ready: boolean; claimed: boolean } {
  const done = quests.filter((q) => q.current >= q.target).length;
  const claimed = readJson<Claims>(KEY_HUB_CLAIMS, {}).daily === today;
  return { done, ready: done >= DAILY_SET_NEED && !claimed, claimed };
}

export function claimDailySet(): boolean {
  if (!dailySetState(getHubQuests()).ready) return false;
  writeJson(KEY_HUB_CLAIMS, { ...readJson<Claims>(KEY_HUB_CLAIMS, {}), daily: vnDayKey() });
  claimHubBonus('daily_set', DAILY_SET_REWARD, tx({ vi: 'Hoàn thành bộ nhiệm vụ ngày', en: 'Daily quest set completed', zh: '完成每日任务组合' }));
  return true;
}

/* ─────────────── Mục tiêu tuần ─────────────── */

export const WEEKLY_GOALS = [
  { days: 3, reward: 20 },
  { days: 5, reward: 30 },
  { days: 7, reward: 40 },
] as const;

export function getWeeklyGoal(): number {
  const n = readJson<number>(KEY_WEEKLY_GOAL, 3);
  return WEEKLY_GOALS.some((g) => g.days === n) ? n : 3;
}
export const setWeeklyGoal = (days: number): void => writeJson(KEY_WEEKLY_GOAL, days);

export function weeklyState(days = learningDays(), today = vnDayKey()) {
  const start = weekStart(today);
  const week = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  const active = week.filter((d) => days[d]).length;
  const goal = getWeeklyGoal();
  const reward = WEEKLY_GOALS.find((g) => g.days === goal)?.reward ?? 20;
  const claimed = readJson<Claims>(KEY_HUB_CLAIMS, {}).weekly === start;
  return { week, active, goal, reward, claimed, ready: active >= goal && !claimed };
}

export function claimWeeklyGoal(): boolean {
  const w = weeklyState();
  if (!w.ready) return false;
  writeJson(KEY_HUB_CLAIMS, { ...readJson<Claims>(KEY_HUB_CLAIMS, {}), weekly: w.week[0] });
  claimHubBonus('weekly_goal', w.reward, tx({ vi: `Đạt mục tiêu ${w.goal} ngày học trong tuần`, en: `Reached the ${w.goal}-day weekly goal`, zh: `达成每周 ${w.goal} 天学习目标` }));
  return true;
}

/* ─────────────── Huy hiệu ─────────────── */

export interface HubBadge {
  id: string;
  group: 'learn' | 'habit' | 'practice' | 'invest';
  name: Tri;
  how: Tri;
  current: number;
  target: number;
}

export function getHubBadges(p: LabProgress = getLabProgress(), sim: EconomySimState = getEconomySimState(), streak = getStreakState()): HubBadge[] {
  const history = getPracticeHistory();
  const resolved = getMistakeVault().filter((m) => m.resolved).length;
  const srs = Object.keys(getSrsMap()).length;
  const read = readJson<string[]>('vne_read_post_slugs', []).filter((s) => !s.startsWith('course_')).length;
  const view = valuePortfolio(sim.simCashVnd, sim.positions, allPaperQuotes());
  const balanced = view.rows.length >= 3 && Math.max(...view.rows.map((r) => r.weight)) <= 0.5 ? 1 : 0;
  const navDays = (sim.navHistory ?? []).length;
  const b = (id: string, group: HubBadge['group'], name: Tri, how: Tri, current: number, target: number): HubBadge => ({ id, group, name, how, current: Math.min(target, current), target });
  return [
    b('first', 'learn', { vi: 'Bước đầu tiên', en: 'First step', zh: '第一步' }, { vi: 'Học xong 1 bài thực hành', en: 'Finish 1 hands-on lesson', zh: '完成 1 节实践课' }, lessonsDone(p), 1),
    ...LABS.map((l) =>
      b(`lab-${l.id}`, 'learn', l.name, { vi: `Hoàn thành cả ${l.lessons} bài`, en: `Finish all ${l.lessons} lessons`, zh: `完成全部 ${l.lessons} 课` }, p[l.id].size, l.lessons),
    ),
    b('all', 'learn', { vi: 'Người đi hết phòng thí nghiệm', en: 'Lab master', zh: '实验室大师' }, { vi: `Hoàn thành cả ${TOTAL_LESSONS} bài`, en: `Finish all ${TOTAL_LESSONS} lessons`, zh: `完成全部 ${TOTAL_LESSONS} 课` }, lessonsDone(p), TOTAL_LESSONS),
    b('streak7', 'habit', { vi: 'Một tuần bền bỉ', en: 'One steady week', zh: '坚持一周' }, { vi: 'Chuỗi 7 ngày', en: '7-day streak', zh: '连续 7 天' }, streak.longest, 7),
    b('streak30', 'habit', { vi: 'Thói quen thật sự', en: 'A real habit', zh: '真正的习惯' }, { vi: 'Chuỗi 30 ngày', en: '30-day streak', zh: '连续 30 天' }, streak.longest, 30),
    b('read20', 'habit', { vi: 'Bạn đọc chăm chỉ', en: 'Keen reader', zh: '勤奋读者' }, { vi: 'Đọc hiểu 20 bài viết', en: 'Read 20 articles', zh: '阅读 20 篇文章' }, read, 20),
    b('quiz10', 'practice', { vi: 'Đấu sĩ tri thức', en: 'Quiz regular', zh: '答题常客' }, { vi: 'Làm 10 lượt trắc nghiệm', en: 'Complete 10 quiz rounds', zh: '完成 10 轮测验' }, history.length, 10),
    b('perfect', 'practice', { vi: 'Không sai câu nào', en: 'Perfect round', zh: '满分一轮' }, { vi: 'Đúng trọn một lượt từ 5 câu', en: 'A flawless round of 5+ questions', zh: '一轮 5 题以上全部答对' }, history.some((h) => h.total >= 5 && h.score === h.total) ? 1 : 0, 1),
    b('fix10', 'practice', { vi: 'Biết sửa sai', en: 'Mistake fixer', zh: '知错能改' }, { vi: 'Làm đúng lại 10 câu từng sai', en: 'Correct 10 past mistakes', zh: '改正 10 道错题' }, resolved, 10),
    b('srs30', 'practice', { vi: 'Trí nhớ dài hạn', en: 'Long-term memory', zh: '长期记忆' }, { vi: 'Ôn 30 thuật ngữ bằng thẻ', en: 'Review 30 terms with flashcards', zh: '用闪卡复习 30 个术语' }, srs, 30),
    b('balanced', 'invest', { vi: 'Không bỏ trứng một giỏ', en: 'Many baskets', zh: '不把鸡蛋放一个篮子' }, { vi: 'Giữ từ 3 tài sản, không cái nào quá 50%', en: 'Hold 3+ assets, none above 50%', zh: '持有 3 种以上资产，单一占比不超过 50%' }, balanced, 1),
    b('patient', 'invest', { vi: 'Nhà đầu tư kiên nhẫn', en: 'Patient investor', zh: '耐心的投资者' }, { vi: 'Theo dõi danh mục qua 30 ngày khác nhau', en: 'Follow your portfolio on 30 different days', zh: '在 30 个不同日期跟踪组合' }, navDays, 30),
    b('collector', 'invest', { vi: 'Tủ tri thức', en: 'Knowledge shelf', zh: '知识书架' }, { vi: 'Mở khóa 5 tài nguyên', en: 'Unlock 5 resources', zh: '解锁 5 项资源' }, getUnlockedItemKeys().length, 5),
  ];
}

export { PAPER_START_CASH };

/* ─────────────── Nhật ký điểm ─────────────── */

const VI_RE = /[à-ỹđĐ]/i;
const HAN_RE = /[\u4e00-\u9fff]/;

const KIND_LABEL: Record<string, Tri> = {
  reset: { vi: 'Nạp đủ 100 VNE đầu ngày', en: 'Daily top-up to 100 VNE', zh: '每日补足至 100 VNE' },
  checkin: { vi: 'Điểm danh', en: 'Check-in', zh: '签到' },
  read: { vi: 'Đọc hiểu bài viết', en: 'Article read', zh: '阅读文章' },
  practice: { vi: 'Luyện tập', en: 'Practice', zh: '练习' },
  unlock: { vi: 'Mở khóa tài nguyên', en: 'Resource unlocked', zh: '解锁资源' },
  harvest: { vi: 'Thu hoạch tài sản số', en: 'Asset harvest', zh: '收获数字资产' },
  asset_buy: { vi: 'Triển khai tài sản số', en: 'Asset deployed', zh: '部署数字资产' },
  asset_upgrade: { vi: 'Nâng cấp tài sản số', en: 'Asset upgraded', zh: '升级数字资产' },
  paper: { vi: 'Lệnh giả lập đầu tiên trong ngày', en: 'First paper trade of the day', zh: '当日首笔模拟交易' },
  daily_set: { vi: 'Bộ nhiệm vụ ngày', en: 'Daily quest set', zh: '每日任务组合' },
  weekly_goal: { vi: 'Mục tiêu tuần', en: 'Weekly goal', zh: '每周目标' },
};

/** Lý do được lưu bằng ngôn ngữ lúc phát sinh; đổi sang ngôn ngữ khác thì hiện nhãn chung thay vì lẫn tiếng. */
export function eventLabel(e: { reason: string; kind?: string; delta: number }): string {
  const fits = tx({ vi: !HAN_RE.test(e.reason), en: !VI_RE.test(e.reason) && !HAN_RE.test(e.reason), zh: !VI_RE.test(e.reason) });
  if (fits && !(e.kind && tx({ vi: !VI_RE.test(e.reason), en: false, zh: !HAN_RE.test(e.reason) }))) return e.reason;
  if (e.kind && KIND_LABEL[e.kind]) return tx(KIND_LABEL[e.kind]);
  return e.delta >= 0 ? tx({ vi: 'Nhận điểm', en: 'Points earned', zh: '获得积分' }) : tx({ vi: 'Dùng điểm', en: 'Points spent', zh: '使用积分' });
}

export const getLedger = () => getPointEvents();
