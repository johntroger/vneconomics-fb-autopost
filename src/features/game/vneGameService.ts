import type { SimAssetKind, VnePointsState } from '../../core/types/index.ts';
import { tx } from '../../core/i18n/i18nService.ts';
import { getFirebaseIdToken } from '../account/accountService.ts';
import {
  accruedYield,
  computeStreak,
  decayOf,
  efficiencyAfter,
  addDays,
  HARVEST_DAILY_CAP,
  MAX_ASSET_LEVEL,
  PAPER_START_CASH,
  quoteBuy,
  quoteSell,
  UPGRADE_COST_PER_LEVEL,
  valuePortfolio,
  vnDayKey,
  type PaperQuote,
  type StreakState,
} from './hubModels.ts';

export const POINTS_UPDATED_EVENT = 'vne:points-updated';
export const DEFAULT_INITIAL_POINTS = 10;
export const DAILY_RESET_POINTS = 100;
export const DEFAULT_RESOURCE_UNLOCK_COST = 10;

const KEY_POINTS = 'vne_points_total';
const KEY_EVENTS = 'vne_point_events';
const KEY_LAST_CHECKIN = 'vne_last_checkin';
const KEY_LAST_DAILY_RESET = 'vne_last_daily_reset';
const KEY_STREAK = 'vne_daily_streak';
const KEY_READ_POSTS = 'vne_read_post_slugs';
const KEY_UNLOCKED_ITEMS = 'vne_unlocked_items';
const KEY_SIM_STATE = 'vne_economy_sim_state';
const KEY_CHECKIN_DATES = 'vne_checkin_dates_v1';
const KEY_LIFETIME = 'vne_points_lifetime_v1';
const KEY_ACTIVITY = 'vne_learning_activity_v1';
const KEY_LOCAL_PROFILE = 'vne_local_user_profile_v1';

function getLocalDateKey(): string {
  try {
    return new Date().toLocaleDateString('en-CA');
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

export function hasRegisteredAccount(): boolean {
  try {
    const raw = localStorage.getItem(KEY_LOCAL_PROFILE);
    return Boolean(raw && raw.trim().length > 2);
  } catch {
    return false;
  }
}

export function getResourcePointCost(pointsCost?: number | null): number {
  return pointsCost && pointsCost > 0 ? pointsCost : DEFAULT_RESOURCE_UNLOCK_COST;
}

export interface PointEventLog {
  id: string;
  delta: number;
  reason: string;
  createdAt: string;
  /** Loại biến động, để nhật ký hiển thị đúng ngôn ngữ đang xem. */
  kind?: PointEventKind;
}

export type PointEventKind =
  | 'reset'
  | 'checkin'
  | 'read'
  | 'practice'
  | 'unlock'
  | 'harvest'
  | 'asset_buy'
  | 'asset_upgrade'
  | 'paper'
  | 'daily_set'
  | 'weekly_goal';

export interface SimAsset {
  id: string;
  kind: SimAssetKind;
  name: string;
  level: number;
  efficiency: number; // 0 - 100
  /** Tên trường giữ từ bản cũ; ý nghĩa là sản lượng VNE mỗi NGÀY ở hiệu suất 100%, cấp 1. */
  baseYieldPerHour: number;
  lastEvaluatedAt: string;
  /** VNE đã sinh ra nhưng chưa thu hoạch; kho chứa tối đa một ngày sản lượng. */
  pendingVne?: number;
}

export interface PaperPosition {
  symbol: 'SJC' | 'BTC' | 'ADA' | 'VNINDEX';
  label: string;
  units: number;
  entryPriceVnd: number;
}

export interface EconomySimState {
  simCashVnd: number;
  reputationExp: number;
  totalHarvests: number;
  assets: SimAsset[];
  positions: PaperPosition[];
  lastEvaluatedAt: string;
  startedAt?: string;
  realizedPnlVnd?: number;
  feesPaidVnd?: number;
  trades?: PaperTradeLog[];
  /** Giá trị danh mục cuối mỗi ngày có ghé thăm (tối đa 400 ngày). */
  navHistory?: { d: string; v: number }[];
  /** Vị thế ETF cũ mua theo giá cố định 25.400 ₫ đã được quy về giá thật. */
  etfRebased?: boolean;
  harvestDay?: { d: string; vne: number };
  /** Ngày gần nhất đã nhận thưởng lệnh giả lập đầu tiên. */
  paperBonusDay?: string;
}

export interface PaperTradeLog {
  id: string;
  at: string;
  side: 'buy' | 'sell';
  symbol: PaperPosition['symbol'];
  units: number;
  priceVnd: number;
  feeVnd: number;
  pnlVnd?: number;
}

export const SIM_ASSET_CATALOG: Record<
  'validator_node' | 'ai_gpu_cluster' | 'digital_store' | 'green_bond',
  { name: string; costPoints: number; baseYieldPerHour: number; desc: string }
> = {
  validator_node: {
    name: 'Cardano / EVM Validator Node',
    costPoints: 30,
    baseYieldPerHour: 12,
    desc: 'Vận hành node xác thực giao dịch Testnet, sinh VNE Points ổn định mỗi ngày.',
  },
  ai_gpu_cluster: {
    name: 'Cụm GPU AI Phân tích Dữ liệu',
    costPoints: 50,
    baseYieldPerHour: 22,
    desc: 'Xử lý mô hình dự báo kinh tế & dữ liệu thị trường, lợi suất cao nhưng hao mòn nhanh.',
  },
  digital_store: {
    name: 'Gian hàng Tri thức & E-Commerce',
    costPoints: 40,
    baseYieldPerHour: 16,
    desc: 'Phân phối tài liệu số và khóa học tự động.',
  },
  green_bond: {
    name: 'Trái phiếu Kinh tế Xanh',
    costPoints: 25,
    baseYieldPerHour: 9,
    desc: 'Tài sản bền vững ít hao mòn hiệu suất.',
  },
};

export const REFERENCE_MARKET_PRICES: Record<
  PaperPosition['symbol'],
  { label: string; priceVnd: number; bidVnd?: number; live?: boolean }
> = {
  SJC: { label: 'Vàng SJC (lượng)', priceVnd: 84500000 },
  BTC: { label: 'Bitcoin (BTC)', priceVnd: 2350000000 },
  ADA: { label: 'Cardano (ADA)', priceVnd: 24500 },
  VNINDEX: { label: 'Quỹ chỉ số VN30 (chứng chỉ)', priceVnd: 25000 },
};

export function paperQuote(symbol: PaperPosition['symbol']): PaperQuote {
  const ref = REFERENCE_MARKET_PRICES[symbol];
  return { ask: ref.priceVnd, bid: ref.bidVnd && ref.bidVnd <= ref.priceVnd ? ref.bidVnd : ref.priceVnd };
}

export function allPaperQuotes(): Record<PaperPosition['symbol'], PaperQuote> {
  return { SJC: paperQuote('SJC'), BTC: paperQuote('BTC'), ADA: paperQuote('ADA'), VNINDEX: paperQuote('VNINDEX') };
}

export function updateLiveMarketPrices(prices: Partial<Record<PaperPosition['symbol'], number>>): void {
  (Object.keys(prices) as PaperPosition['symbol'][]).forEach((sym) => {
    const next = prices[sym];
    if (typeof next === 'number' && Number.isFinite(next) && next > 0 && REFERENCE_MARKET_PRICES[sym]) {
      REFERENCE_MARKET_PRICES[sym].priceVnd = Math.round(next);
    }
  });
}

export const TIER_THRESHOLDS = [0, 90, 200, 400] as const;

export function calculateTier(points: number): { tierLevel: 1 | 2 | 3 | 4; tierTitle: string } {
  if (points >= TIER_THRESHOLDS[3]) return { tierLevel: 4, tierTitle: tx({ vi: 'Kiến trúc sư Kinh tế số', en: 'Digital Economy Architect', zh: '数字经济架构师' }) };
  if (points >= TIER_THRESHOLDS[2]) return { tierLevel: 3, tierTitle: tx({ vi: 'Chuyên gia Tài sản số', en: 'Digital Asset Strategist', zh: '数字资产策略师' }) };
  if (points >= TIER_THRESHOLDS[1]) return { tierLevel: 2, tierTitle: tx({ vi: 'Nhà Phân tích Trẻ', en: 'Junior Macro Analyst', zh: '初级宏观分析师' }) };
  return { tierLevel: 1, tierTitle: tx({ vi: 'Tân binh Kinh tế số', en: 'Digital Economy Learner', zh: '数字经济新手' }) };
}

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key: string, val: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // Ignore storage quota errors
  }
}

function ensureDailyPointsReset(): number {
  let total = DEFAULT_INITIAL_POINTS;
  const today = getLocalDateKey();
  try {
    const saved = localStorage.getItem(KEY_POINTS);
    const lastReset = localStorage.getItem(KEY_LAST_DAILY_RESET);

    if (saved === null || Number.isNaN(Number(saved))) {
      total = DEFAULT_INITIAL_POINTS;
      localStorage.setItem(KEY_POINTS, String(total));
      localStorage.setItem(KEY_LAST_DAILY_RESET, today);
    } else {
      total = Math.max(0, Number(saved));
      if (lastReset !== today) {
        const nextTotal = Math.max(total, DAILY_RESET_POINTS);
        localStorage.setItem(KEY_LAST_DAILY_RESET, today);
        if (nextTotal !== total) {
          localStorage.setItem(KEY_POINTS, String(nextTotal));
          const events = getPointEvents();
          events.unshift({
            id: `pts_reset_${Date.now()}`,
            delta: nextTotal - total,
            reason: tx({
              vi: `Tự động nạp đủ ${DAILY_RESET_POINTS} VNE Points mỗi ngày`,
              en: `Daily top-up to ${DAILY_RESET_POINTS} VNE Points`,
              zh: `每日自动补足至 ${DAILY_RESET_POINTS} VNE 积分`,
            }),
            createdAt: new Date().toISOString(),
            kind: 'reset',
          });
          safeWriteJson(KEY_EVENTS, events.slice(0, 40));
          window.dispatchEvent(new CustomEvent(POINTS_UPDATED_EVENT));
          total = nextTotal;
        }
      }
    }
  } catch {
    // Fallback defaults in non-browser tests
  }
  return total;
}

/** Tổng điểm đã tự kiếm (không tính phần nạp tự động), chỉ tăng nên tiêu điểm không làm tụt cấp. */
export function getLifetimeEarned(): number {
  try {
    const raw = Number(localStorage.getItem(KEY_LIFETIME));
    if (Number.isFinite(raw) && raw > 0) return raw;
  } catch {
    // Ignore
  }
  return getPointEvents().reduce((s, e) => (e.delta > 0 && !isResetEvent(e) ? s + e.delta : s), 0);
}

function isResetEvent(e: PointEventLog): boolean {
  return e.kind === 'reset' || e.id.startsWith('pts_reset_');
}

function addLifetime(delta: number): void {
  if (delta <= 0) return;
  try {
    localStorage.setItem(KEY_LIFETIME, String(getLifetimeEarned() + delta));
  } catch {
    // Ignore
  }
}

/** Ngày đã điểm danh (giờ Việt Nam). Lần đầu chạy bản mới thì suy ra từ chuỗi đã lưu của bản cũ. */
export function getCheckinDates(): string[] {
  const saved = safeReadJson<string[] | null>(KEY_CHECKIN_DATES, null);
  if (Array.isArray(saved)) return saved;
  try {
    const last = localStorage.getItem(KEY_LAST_CHECKIN);
    const streak = Math.min(400, Math.max(0, Number(localStorage.getItem(KEY_STREAK) || '0')));
    if (last && streak > 0) return Array.from({ length: streak }, (_, i) => addDays(last, i - streak + 1));
  } catch {
    // Ignore
  }
  return [];
}

function saveCheckinDates(dates: string[]): StreakState {
  const list = [...new Set(dates)].sort().slice(-400);
  safeWriteJson(KEY_CHECKIN_DATES, list);
  const st = computeStreak(list, vnDayKey());
  try {
    localStorage.setItem(KEY_STREAK, String(st.current));
    if (list.length) localStorage.setItem(KEY_LAST_CHECKIN, list[list.length - 1]);
  } catch {
    // Ignore
  }
  return st;
}

export function getStreakState(): StreakState {
  return computeStreak(getCheckinDates(), vnDayKey());
}

export function getPointsState(): VnePointsState {
  const total = ensureDailyPointsReset();
  const lifetimeEarned = getLifetimeEarned();
  const { tierLevel, tierTitle } = calculateTier(Math.max(total, lifetimeEarned));
  return { totalPoints: total, tierLevel, tierTitle, dailyStreak: getStreakState().current, lifetimeEarned };
}

/* ─────────────── Nhật ký ngày học ─────────────── */

export type ActivityKind = 'lab' | 'read' | 'practice' | 'operate';
export type ActivityLog = Record<string, Partial<Record<ActivityKind, number>>>;

export function getActivityLog(): ActivityLog {
  return safeReadJson<ActivityLog>(KEY_ACTIVITY, {});
}

/** Các phòng thí nghiệm gọi hàm này khi người học xong một bài mới. */
export function recordLearningActivity(kind: ActivityKind): void {
  const log = getActivityLog();
  const day = vnDayKey();
  log[day] = { ...log[day], [kind]: (log[day]?.[kind] ?? 0) + 1 };
  const keep = Object.keys(log).sort().slice(-400);
  safeWriteJson(KEY_ACTIVITY, Object.fromEntries(keep.map((d) => [d, log[d]])));
}

export function getPointEvents(): PointEventLog[] {
  return safeReadJson<PointEventLog[]>(KEY_EVENTS, []);
}

function mutatePoints(delta: number, reason: string, kind?: PointEventKind): VnePointsState {
  const current = getPointsState();
  const nextTotal = Math.max(0, current.totalPoints + delta);
  try {
    // Cộng tổng tích lũy trước khi ghi sự kiện, vì lần đầu tổng này được suy ra từ chính danh sách sự kiện
    addLifetime(delta);
    localStorage.setItem(KEY_POINTS, String(nextTotal));
    const events = getPointEvents();
    events.unshift({
      id: `pts_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      delta,
      reason,
      createdAt: new Date().toISOString(),
      ...(kind ? { kind } : {}),
    });
    safeWriteJson(KEY_EVENTS, events.slice(0, 40));
    window.dispatchEvent(new CustomEvent(POINTS_UPDATED_EVENT));
  } catch {
    // Ignore in non-browser tests
  }
  const lifetimeEarned = Math.max(current.lifetimeEarned, current.lifetimeEarned + delta);
  const { tierLevel, tierTitle } = calculateTier(Math.max(nextTotal, lifetimeEarned));
  return { totalPoints: nextTotal, tierLevel, tierTitle, dailyStreak: current.dailyStreak, lifetimeEarned };
}

/** Ghi biến động của trung tâm lên máy chủ khi đã đăng nhập; máy chủ tự áp trần và chống cộng trùng. */
function postGame(body: Record<string, unknown>): void {
  void getFirebaseIdToken()
    .then((token) => {
      if (!token) return;
      return fetch('/api/game.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(body),
      });
    })
    .catch(() => {});
}

const eventKey = (): string => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

export function claimDailyCheckin(): { ok: boolean; message: string; state: VnePointsState } {
  const today = vnDayKey();
  const dates = getCheckinDates();
  if (dates.includes(today)) {
    return {
      ok: false,
      message: tx({ vi: 'Hôm nay bạn đã điểm danh rồi. Hãy quay lại vào ngày mai!', en: 'You have already checked in today. Come back tomorrow!', zh: '你今天已经签到，明天再来吧！' }),
      state: getPointsState(),
    };
  }
  const streak = saveCheckinDates([...dates, today]);
  const state = mutatePoints(20, tx({ vi: 'Điểm danh học tập hằng ngày', en: 'Daily learning check-in', zh: '每日学习签到' }), 'checkin');
  postGame({ action: 'checkin' });
  return {
    ok: true,
    message: tx({
      vi: `+20 VNE Points điểm danh thành công! Chuỗi ${streak.current} ngày.`,
      en: `+20 VNE Points daily check-in bonus! Streak: ${streak.current}.`,
      zh: `签到成功，+20 VNE 积分！连续 ${streak.current} 天。`,
    }),
    state,
  };
}

/** Thưởng của trung tâm; mỗi khóa kỳ (ngày hoặc tuần) chỉ nhận một lần, máy chủ kiểm lại. */
export function claimHubBonus(kind: 'daily_set' | 'weekly_goal', points: number, reason: string): VnePointsState {
  const state = mutatePoints(points, reason, kind);
  postGame({ action: 'hub_reward', kind, points });
  return state;
}

export function hasClaimedArticleRead(slug: string): boolean {
  const readList = safeReadJson<string[]>(KEY_READ_POSTS, []);
  return readList.includes(slug);
}

export function claimArticleReadReward(slug: string, title: string): { ok: boolean; message: string; state: VnePointsState } {
  const readList = safeReadJson<string[]>(KEY_READ_POSTS, []);
  if (readList.includes(slug)) {
    return {
      ok: false,
      message: tx({ vi: 'Bạn đã nhận điểm cho bài viết này rồi.', en: 'You have already claimed points for this entry.', zh: '你已领取过该内容的积分。' }),
      state: getPointsState(),
    };
  }
  readList.push(slug);
  safeWriteJson(KEY_READ_POSTS, readList.slice(-500));
  recordLearningActivity('read');
  const state = mutatePoints(10, tx({ vi: `Hoàn thành đọc bài: ${title.slice(0, 50)}`, en: `Completed reading: ${title.slice(0, 50)}`, zh: `完成阅读：${title.slice(0, 50)}` }), 'read');
  void getFirebaseIdToken().then((token) => {
    if (!token) return;
    return fetch('/api/game.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ action: 'read_post_reward', slug, title }),
    });
  }).catch(() => {});
  return {
    ok: true,
    message: tx({ vi: '+10 VNE Points đã được cộng vào tài khoản!', en: '+10 VNE Points credited to your balance!', zh: '已到账 +10 VNE 积分！' }),
    state,
  };
}

export function getUnlockedItemKeys(): string[] {
  return safeReadJson<string[]>(KEY_UNLOCKED_ITEMS, []);
}

export function isItemUnlocked(itemKey: string): boolean {
  return getUnlockedItemKeys().includes(itemKey);
}

export function unlockItemWithPoints(itemKey: string, cost: number, label: string): { ok: boolean; message: string; state: VnePointsState } {
  if (isItemUnlocked(itemKey)) {
    return { ok: true, message: tx({ vi: 'Tài nguyên đã được mở khóa từ trước.', en: 'Resource was already unlocked.', zh: '该资源此前已解锁。' }), state: getPointsState() };
  }
  const state = getPointsState();
  if (state.totalPoints < cost) {
    return {
      ok: false,
      message: tx({
        vi: `Cần ${cost} VNE Points (bạn đang có ${state.totalPoints} VNE). Hãy đọc bài, điểm danh hoặc làm nhiệm vụ ở Learn & Earn để tích thêm điểm.`,
        en: `Requires ${cost} VNE Points (you currently have ${state.totalPoints} VNE). Read articles, check in, or finish quests in Learn & Earn to get more.`,
        zh: `需要 ${cost} VNE 积分（当前 ${state.totalPoints} VNE）。可通过阅读文章、签到或完成 Learn & Earn 任务获得更多积分。`,
      }),
      state,
    };
  }
  const unlocked = getUnlockedItemKeys();
  unlocked.push(itemKey);
  safeWriteJson(KEY_UNLOCKED_ITEMS, unlocked);
  const next = mutatePoints(-cost, tx({ vi: `Mở khóa tài nguyên: ${label.slice(0, 50)}`, en: `Unlocked resource: ${label.slice(0, 50)}`, zh: `解锁资源：${label.slice(0, 50)}` }), 'unlock');
  void getFirebaseIdToken().then((token) => {
    if (!token) return;
    return fetch('/api/game.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ action: 'unlock_item', item_key: itemKey, cost, label }),
    });
  }).catch(() => {});
  return {
    ok: true,
    message: tx({ vi: `Đã mở khóa "${label}" bằng ${cost} VNE Points!`, en: `Unlocked "${label}" using ${cost} VNE Points!`, zh: `已使用 ${cost} VNE 积分解锁“${label}”！` }),
    state: next,
  };
}

export function awardPracticePoints(points: number, reason: string): VnePointsState {
  if (points <= 0) return getPointsState();
  return mutatePoints(points, reason);
}

export function spendVnePoints(cost: number, reason: string): { ok: boolean; message: string; state: VnePointsState } {
  const state = getPointsState();
  if (cost <= 0) return { ok: true, message: '', state };
  if (state.totalPoints < cost) {
    return {
      ok: false,
      message: tx({
        vi: `Cần ${cost} VNE Points (bạn đang có ${state.totalPoints} VNE). Hãy đổi Token Testnet, luyện tập hoặc chờ reset 100 VNE mỗi ngày.`,
        en: `Requires ${cost} VNE Points (you currently have ${state.totalPoints} VNE). Swap Testnet tokens, practice, or wait for daily 100 VNE reset.`,
        zh: `需要 ${cost} VNE 积分（当前 ${state.totalPoints} VNE）。可兑换测试网代币、参与练习，或等待每日 100 VNE 重置。`,
      }),
      state,
    };
  }
  const next = mutatePoints(-cost, reason);
  return { ok: true, message: tx({ vi: `Đã sử dụng ${cost} VNE Points.`, en: `Spent ${cost} VNE Points.`, zh: `已使用 ${cost} VNE 积分。` }), state: next };
}

/**
 * `arena` là phần thưởng của trang Luyện tập: máy chủ tự áp mức thưởng nhiệm vụ và trần mỗi ngày.
 * Các trang mô phỏng gọi hàm này để trả vốn và lãi nên không mang trần đó.
 */
export function claimPracticePoints(points: number, reason: string, arena?: { kind: 'answers' | 'arena_sprint' | 'srs_review' | 'revenge_mistake'; key: string }): {
  ok: boolean;
  requiresAccount: boolean;
  message: string;
  state: VnePointsState;
} {
  if (!hasRegisteredAccount()) {
    return {
      ok: false,
      requiresAccount: true,
      message: tx({
        vi: 'Hãy đăng ký tài khoản miễn phí để nhận VNE Points từ luyện tập vào ví của bạn.',
        en: 'Register a free account to earn VNE Points from practice into your wallet.',
        zh: '免费注册账户，即可将练习获得的 VNE 积分存入钱包。',
      }),
      state: getPointsState(),
    };
  }
  if (points <= 0) {
    return { ok: true, requiresAccount: false, message: '', state: getPointsState() };
  }
  recordLearningActivity('practice');
  const state = mutatePoints(points, reason, 'practice');
  void getFirebaseIdToken().then((token) => {
    if (!token) return;
    return fetch('/api/game.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ action: 'practice_reward', points, reason, ...(arena ? { source: 'arena', ...arena } : {}) }),
    });
  }).catch(() => {});
  return {
    ok: true,
    requiresAccount: false,
    message: tx({ vi: `+${points} VNE Points đã được cộng vào ví của bạn!`, en: `+${points} VNE Points credited to your wallet!`, zh: `+${points} VNE 积分已存入你的钱包！` }),
    state,
  };
}

/** Cộng điểm đã được máy chủ xác minh và ghi nhận riêng (đổi testnet): chỉ cập nhật ví trên trình duyệt. */
export function creditVerifiedPoints(points: number, reason: string): VnePointsState {
  recordLearningActivity('practice');
  return mutatePoints(points, reason, 'practice');
}

export async function syncPointsAndUnlocksFromServer(): Promise<void> {
  try {
    const token = await getFirebaseIdToken();
    if (!token) return;
    const res = await fetch('/api/game.php', {
      headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return;
    const json = await res.json();
    const data = json?.data;
    if (!data) return;
    if (typeof data.total_points === 'number') {
      localStorage.setItem(KEY_POINTS, String(Math.max(0, data.total_points)));
      localStorage.setItem(KEY_LAST_DAILY_RESET, getLocalDateKey());
    }
    if (typeof data.lifetime_earned === 'number' && data.lifetime_earned > getLifetimeEarned()) {
      localStorage.setItem(KEY_LIFETIME, String(data.lifetime_earned));
    }
    if (Array.isArray(data.checkin_dates)) {
      saveCheckinDates([...getCheckinDates(), ...data.checkin_dates.filter((d: unknown): d is string => typeof d === 'string')]);
    }
    if (Array.isArray(data.unlocked_items)) {
      const merged = Array.from(new Set([...getUnlockedItemKeys(), ...data.unlocked_items]));
      safeWriteJson(KEY_UNLOCKED_ITEMS, merged);
    }
    window.dispatchEvent(new CustomEvent(POINTS_UPDATED_EVENT));
  } catch {
    // Offline/localhost fallback
  }
}

/**
 * Lazy State Evaluation cho Game VNE Economy Sim (kế thừa logic từ yeutrongcay):
 * khi mở trang, tính bù độ suy giảm hiệu suất và sản lượng sinh ra trong thời gian vắng mặt.
 */
export function evaluateSimState(state: EconomySimState, nowMs = Date.now()): EconomySimState {
  const updatedAssets = state.assets.map((asset) => {
    const prevMs = Date.parse(asset.lastEvaluatedAt) || nowMs;
    const hours = Math.max(0, (nowMs - prevMs) / 3600000);
    if (hours < 0.005) return asset;
    const decay = decayOf(asset.kind);
    const daily = asset.baseYieldPerHour * asset.level;
    return {
      ...asset,
      efficiency: Number(efficiencyAfter(asset.efficiency, decay, hours).toFixed(3)),
      pendingVne: Math.min(daily, (asset.pendingVne ?? 0) + accruedYield(daily, asset.efficiency, decay, hours)),
      lastEvaluatedAt: new Date(nowMs).toISOString(),
    };
  });
  return { ...state, assets: updatedAssets, lastEvaluatedAt: new Date(nowMs).toISOString() };
}

export function getEconomySimState(): EconomySimState {
  const nowIso = new Date().toISOString();
  const defaultState: EconomySimState = {
    simCashVnd: PAPER_START_CASH,
    reputationExp: 20,
    totalHarvests: 0,
    assets: [
      {
        id: 'asset_starter_node',
        kind: 'validator_node',
        name: SIM_ASSET_CATALOG.validator_node.name,
        level: 1,
        efficiency: 92,
        baseYieldPerHour: SIM_ASSET_CATALOG.validator_node.baseYieldPerHour,
        lastEvaluatedAt: nowIso,
        pendingVne: 5,
      },
    ],
    positions: [],
    lastEvaluatedAt: nowIso,
    etfRebased: true,
  };

  const saved = safeReadJson<EconomySimState | null>(KEY_SIM_STATE, null);
  const evaluated = evaluateSimState(saved || defaultState);
  if (!evaluated.startedAt) evaluated.startedAt = nowIso;
  safeWriteJson(KEY_SIM_STATE, evaluated);
  return evaluated;
}

const spendEcho = (points: number, label: string): void => postGame({ action: 'hub_spend', points, label, key: eventKey() });

const needPoints = (cost: number): string =>
  tx({ vi: `Cần ${cost} VNE Points cho bước này.`, en: `This step needs ${cost} VNE Points.`, zh: `此操作需要 ${cost} VNE 积分。` });

const assetMissing = (): string => tx({ vi: 'Không tìm thấy tài sản.', en: 'Asset not found.', zh: '未找到该资产。' });

export function assetName(kind: string): string {
  const names: Record<string, { vi: string; en: string; zh: string }> = {
    validator_node: { vi: 'Node xác thực Cardano / EVM', en: 'Cardano / EVM validator node', zh: 'Cardano / EVM 验证节点' },
    ai_gpu_cluster: { vi: 'Cụm GPU phân tích dữ liệu', en: 'AI analytics GPU cluster', zh: 'AI 数据分析 GPU 集群' },
    digital_store: { vi: 'Gian hàng tri thức số', en: 'Digital knowledge store', zh: '数字知识商店' },
    green_bond: { vi: 'Trái phiếu kinh tế xanh', en: 'Green economy bond', zh: '绿色经济债券' },
  };
  return names[kind] ? tx(names[kind]) : kind;
}

export function buySimAsset(kind: keyof typeof SIM_ASSET_CATALOG): { ok: boolean; message: string; sim: EconomySimState } {
  const spec = SIM_ASSET_CATALOG[kind];
  if (getPointsState().totalPoints < spec.costPoints) {
    return { ok: false, message: needPoints(spec.costPoints), sim: getEconomySimState() };
  }
  const sim = getEconomySimState();
  const label = tx({ vi: `Triển khai: ${assetName(kind)}`, en: `Deployed: ${assetName(kind)}`, zh: `部署：${assetName(kind)}` });
  sim.assets.push({
    id: `asset_${eventKey()}`,
    kind,
    name: spec.name,
    level: 1,
    efficiency: 100,
    baseYieldPerHour: spec.baseYieldPerHour,
    lastEvaluatedAt: new Date().toISOString(),
    pendingVne: 0,
  });
  sim.reputationExp += 25;
  safeWriteJson(KEY_SIM_STATE, sim);
  mutatePoints(-spec.costPoints, label, 'asset_buy');
  spendEcho(spec.costPoints, label);
  return { ok: true, message: label, sim };
}

export function harvestRoomToday(sim: EconomySimState): number {
  return Math.max(0, HARVEST_DAILY_CAP - (sim.harvestDay?.d === vnDayKey() ? sim.harvestDay.vne : 0));
}

/** Thu phần VNE đã tích lũy và đưa hiệu suất về 100%. Phần lẻ dưới 1 VNE được giữ lại trong kho. */
export function maintainAndHarvestAsset(assetId: string): { ok: boolean; message: string; sim: EconomySimState } {
  const sim = getEconomySimState();
  const asset = sim.assets.find((a) => a.id === assetId);
  if (!asset) return { ok: false, message: assetMissing(), sim };

  const ready = Math.floor(asset.pendingVne ?? 0);
  const room = harvestRoomToday(sim);
  if (ready < 1) {
    return {
      ok: false,
      message: tx({
        vi: 'Chưa đủ 1 VNE để thu. Tài sản sinh lợi dần theo thời gian, hãy quay lại sau.',
        en: 'Less than 1 VNE has built up. Assets earn over time, so check back later.',
        zh: '累计不足 1 VNE。资产随时间产生收益，请稍后再来。',
      }),
      sim,
    };
  }
  if (room < 1) {
    return {
      ok: false,
      message: tx({
        vi: `Hôm nay bạn đã thu đủ trần ${HARVEST_DAILY_CAP} VNE. Mai thu tiếp nhé.`,
        en: `You have reached today's ${HARVEST_DAILY_CAP} VNE harvest cap. Come back tomorrow.`,
        zh: `今日收获已达 ${HARVEST_DAILY_CAP} VNE 上限，请明天再来。`,
      }),
      sim,
    };
  }
  const got = Math.min(ready, room);
  asset.pendingVne = (asset.pendingVne ?? 0) - got;
  asset.efficiency = 100;
  asset.lastEvaluatedAt = new Date().toISOString();
  sim.harvestDay = { d: vnDayKey(), vne: HARVEST_DAILY_CAP - room + got };
  sim.totalHarvests += 1;
  sim.reputationExp += 15;
  safeWriteJson(KEY_SIM_STATE, sim);
  recordLearningActivity('operate');
  const name = assetName(asset.kind);
  mutatePoints(got, tx({ vi: `Thu hoạch ${name}`, en: `Harvested ${name}`, zh: `收获 ${name}` }), 'harvest');
  postGame({ action: 'hub_reward', kind: 'harvest', points: got, key: eventKey() });
  return {
    ok: true,
    message: tx({
      vi: `+${got} VNE Points, hiệu suất trở lại 100%.`,
      en: `+${got} VNE Points, efficiency back to 100%.`,
      zh: `+${got} VNE 积分，效率恢复至 100%。`,
    }),
    sim,
  };
}

export function upgradeSimAsset(assetId: string): { ok: boolean; message: string; sim: EconomySimState } {
  const sim = getEconomySimState();
  const asset = sim.assets.find((a) => a.id === assetId);
  if (!asset) return { ok: false, message: assetMissing(), sim };
  if (asset.level >= MAX_ASSET_LEVEL) {
    return { ok: false, message: tx({ vi: 'Tài sản đã đạt cấp cao nhất.', en: 'This asset is already at the top level.', zh: '该资产已达最高等级。' }), sim };
  }
  const cost = asset.level * UPGRADE_COST_PER_LEVEL;
  if (getPointsState().totalPoints < cost) return { ok: false, message: needPoints(cost), sim };
  asset.level += 1;
  asset.efficiency = 100;
  sim.reputationExp += 30;
  safeWriteJson(KEY_SIM_STATE, sim);
  const name = assetName(asset.kind);
  const label = tx({ vi: `Nâng ${name} lên cấp ${asset.level}`, en: `Upgraded ${name} to level ${asset.level}`, zh: `${name} 升至 ${asset.level} 级` });
  mutatePoints(-cost, label, 'asset_upgrade');
  spendEcho(cost, label);
  return { ok: true, message: label, sim };
}

/* ─────────────── Danh mục đầu tư giả lập ─────────────── */

/** Bản cũ bán chứng chỉ quỹ VN30 theo giá cố định 25.400 ₫: quy số lượng về giá thật, giữ nguyên số vốn. */
export function rebaseLegacyEtf(sim: EconomySimState, livePriceVnd: number): EconomySimState {
  if (sim.etfRebased || !(livePriceVnd > 0)) return sim;
  return {
    ...sim,
    etfRebased: true,
    positions: sim.positions.map((p) =>
      p.symbol === 'VNINDEX' ? { ...p, units: Number(((p.units * p.entryPriceVnd) / livePriceVnd).toFixed(8)), entryPriceVnd: livePriceVnd } : p,
    ),
  };
}

/** Gọi sau khi có giá thật: quy đổi vị thế ETF cũ và ghi giá trị danh mục của hôm nay. */
export function snapshotPortfolio(): EconomySimState {
  let sim = getEconomySimState();
  if (REFERENCE_MARKET_PRICES.VNINDEX.live) sim = rebaseLegacyEtf(sim, REFERENCE_MARKET_PRICES.VNINDEX.priceVnd);
  if (sim.positions.every((p) => REFERENCE_MARKET_PRICES[p.symbol].live)) {
    const d = vnDayKey();
    const v = Math.round(valuePortfolio(sim.simCashVnd, sim.positions, allPaperQuotes()).totalVnd);
    sim.navHistory = [...(sim.navHistory ?? []).filter((x) => x.d !== d), { d, v }].slice(-400);
  }
  safeWriteJson(KEY_SIM_STATE, sim);
  return sim;
}

const PAPER_DAILY_BONUS = 5;

const noLivePrice = (): string =>
  tx({ vi: 'Chưa lấy được giá thật của tài sản này nên tạm khóa đặt lệnh. Hãy thử lại sau ít phút.', en: 'No real price is available for this asset right now, so trading is paused. Try again in a few minutes.', zh: '暂时无法获取该资产的真实价格，交易已暂停，请几分钟后再试。' });

function logTrade(sim: EconomySimState, t: Omit<PaperTradeLog, 'id' | 'at'>): boolean {
  const today = vnDayKey();
  // Lưu ngày thưởng riêng, vì "Làm lại từ đầu" xóa nhật ký lệnh
  const first = sim.paperBonusDay !== today;
  sim.paperBonusDay = today;
  sim.trades = [{ id: eventKey(), at: new Date().toISOString(), ...t }, ...(sim.trades ?? [])].slice(0, 100);
  sim.feesPaidVnd = (sim.feesPaidVnd ?? 0) + t.feeVnd;
  sim.reputationExp += 10;
  return first;
}

/** Chỉ lệnh đầu tiên mỗi ngày được thưởng, để không khuyến khích giao dịch nhiều cho có điểm. */
function finishTrade(sim: EconomySimState, first: boolean, message: string): { ok: boolean; message: string; sim: EconomySimState } {
  safeWriteJson(KEY_SIM_STATE, sim);
  recordLearningActivity('operate');
  if (first) {
    mutatePoints(PAPER_DAILY_BONUS, tx({ vi: 'Lệnh giả lập đầu tiên trong ngày', en: 'First paper trade of the day', zh: '当日首笔模拟交易' }), 'paper');
    postGame({ action: 'hub_reward', kind: 'paper_trade', points: PAPER_DAILY_BONUS });
  }
  return { ok: true, message: first ? `${message} (+${PAPER_DAILY_BONUS} VNE)` : message, sim };
}

const fmtUnits = (u: number): string => u.toLocaleString(tx({ vi: 'vi-VN', en: 'en-US', zh: 'zh-CN' }), { maximumFractionDigits: 6 });

export function placePaperTrade(symbol: PaperPosition['symbol'], amountVnd: number): { ok: boolean; message: string; sim: EconomySimState } {
  let sim = getEconomySimState();
  if (!Number.isFinite(amountVnd) || amountVnd <= 0 || amountVnd > sim.simCashVnd) {
    return {
      ok: false,
      message: tx({
        vi: 'Số tiền đầu tư ảo không hợp lệ hoặc vượt quá số dư.',
        en: 'Invalid virtual trade amount or exceeds available cash balance.',
        zh: '虚拟投资金额无效或超出可用余额。',
      }),
      sim,
    };
  }
  const ref = REFERENCE_MARKET_PRICES[symbol];
  if (!ref.live) return { ok: false, message: noLivePrice(), sim };
  if (symbol === 'VNINDEX') sim = rebaseLegacyEtf(sim, ref.priceVnd);
  const { units, feeVnd } = quoteBuy(symbol, amountVnd, paperQuote(symbol));
  sim.simCashVnd -= amountVnd;
  const existing = sim.positions.find((p) => p.symbol === symbol);
  if (existing) {
    // Giá vốn gồm cả phí mua, nên lãi/lỗ hiển thị là số thực nhận
    const totalCost = existing.units * existing.entryPriceVnd + amountVnd;
    existing.units = Number((existing.units + units).toFixed(8));
    existing.entryPriceVnd = totalCost / existing.units;
  } else {
    sim.positions.push({ symbol, label: ref.label, units, entryPriceVnd: amountVnd / units });
  }
  const first = logTrade(sim, { side: 'buy', symbol, units, priceVnd: ref.priceVnd, feeVnd });
  return finishTrade(sim, first, tx({ vi: `Đã mua ${fmtUnits(units)} ${symbol === 'VNINDEX' ? 'E1VFVN30' : symbol}`, en: `Bought ${fmtUnits(units)} ${symbol === 'VNINDEX' ? 'E1VFVN30' : symbol}`, zh: `已买入 ${fmtUnits(units)} ${symbol === 'VNINDEX' ? 'E1VFVN30' : symbol}` }));
}

/** Bán một phần (0–1) vị thế đang giữ. */
export function sellPaperPosition(symbol: PaperPosition['symbol'], fraction: number): { ok: boolean; message: string; sim: EconomySimState } {
  let sim = getEconomySimState();
  if (!REFERENCE_MARKET_PRICES[symbol].live) return { ok: false, message: noLivePrice(), sim };
  if (symbol === 'VNINDEX') sim = rebaseLegacyEtf(sim, REFERENCE_MARKET_PRICES.VNINDEX.priceVnd);
  const pos = sim.positions.find((p) => p.symbol === symbol);
  if (!pos || !(fraction > 0)) {
    return { ok: false, message: tx({ vi: 'Bạn chưa giữ tài sản này.', en: 'You do not hold this asset.', zh: '你尚未持有该资产。' }), sim };
  }
  const all = fraction >= 1;
  const units = all ? pos.units : Number((pos.units * fraction).toFixed(8));
  const q = paperQuote(symbol);
  const { proceedsVnd, feeVnd } = quoteSell(symbol, units, q);
  const pnlVnd = Math.round(proceedsVnd - units * pos.entryPriceVnd);
  sim.simCashVnd += proceedsVnd;
  sim.realizedPnlVnd = (sim.realizedPnlVnd ?? 0) + pnlVnd;
  if (all) sim.positions = sim.positions.filter((p) => p.symbol !== symbol);
  else pos.units = Number((pos.units - units).toFixed(8));
  const first = logTrade(sim, { side: 'sell', symbol, units, priceVnd: q.bid, feeVnd, pnlVnd });
  const pnl = `${pnlVnd >= 0 ? '+' : '−'}${Math.abs(pnlVnd).toLocaleString(tx({ vi: 'vi-VN', en: 'en-US', zh: 'zh-CN' }))}`;
  return finishTrade(sim, first, tx({ vi: `Đã bán, lãi/lỗ ${pnl} ₫`, en: `Sold, P&L ${pnl} VND`, zh: `已卖出，盈亏 ${pnl} 越南盾` }));
}

/** Bắt đầu lại danh mục với 100 triệu ₫ ảo; tài sản số không đổi. */
export function resetPaperPortfolio(): EconomySimState {
  const sim: EconomySimState = {
    ...getEconomySimState(),
    simCashVnd: PAPER_START_CASH,
    positions: [],
    trades: [],
    navHistory: [],
    realizedPnlVnd: 0,
    feesPaidVnd: 0,
    etfRebased: true,
    startedAt: new Date().toISOString(),
  };
  safeWriteJson(KEY_SIM_STATE, sim);
  return sim;
}
