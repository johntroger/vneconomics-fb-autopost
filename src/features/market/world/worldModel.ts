import data from '../../../../api/core/world_indices.json' with { type: 'json' };
import { scheduleStatus, zonedParts, type Schedule, type SessionStatus } from '../../sim/commodity/commoditySimModel.ts';
import type { CommodityQuote, HistoryRange } from '../macro/macroModel.ts';
import type { Tri } from '../shared/text.ts';

export type WorldGroup = 'us' | 'asia' | 'europe' | 'americas' | 'vnus' | 'futures';
export type SessionId = keyof typeof data.sessions;

export interface WorldSpec {
  symbol: string;
  group: WorldGroup;
  session?: SessionId;
  color: string;
  name: string;
  place: Tri;
}

export type WorldQuote = CommodityQuote & { corrVn: number | null };

/** ?feed=world_indices (api/core/world_indices.php) */
export interface WorldBoard {
  items: WorldQuote[];
  live: boolean;
  updatedAt: string;
}

export const WORLD_SPECS = data.indices as WorldSpec[];
export const WORLD_GROUPS = data.groups as Array<Tri & { id: WorldGroup }>;
export const WORLD_RANGES: HistoryRange[] = ['1mo', '3mo', '6mo', '1y', '5y'];
export const specOf = (symbol: string): WorldSpec => WORLD_SPECS.find((s) => s.symbol === symbol) ?? WORLD_SPECS[0];

const minutes = (hm: string): number => Number(hm.slice(0, 2)) * 60 + Number(hm.slice(3));

export const SESSIONS = Object.fromEntries(
  Object.entries(data.sessions).map(([id, s]) => [id, { tz: s.tz, windows: s.w.map(([a, b]) => ({ days: [1, 2, 3, 4, 5], start: minutes(a), end: minutes(b) })) }]),
) as Record<SessionId, Schedule>;

/** Giá quá 2 giờ trong phiên nghĩa là sàn nghỉ lễ (hoặc nguồn trễ): không ghi là đang mở. */
export const MAX_OPEN_AGE_SEC = 2 * 3600;

export type MarketState = 'open' | 'break' | 'closed';

export function marketState(spec: WorldSpec, quote: Pick<WorldQuote, 'time'> | undefined, now: Date): { state: MarketState; status: SessionStatus | null } {
  if (!spec.session) return { state: 'closed', status: null };
  const schedule = SESSIONS[spec.session];
  const status = scheduleStatus(schedule, now);
  if (status.open) {
    const { minute } = zonedParts(now, schedule.tz);
    const justOpened = schedule.windows.some((w) => minute >= w.start && minute - w.start < 30);
    // Vừa mở cửa thì giá của nguồn chưa kịp tới, chưa kết luận là nghỉ lễ
    const fresh = quote ? now.getTime() / 1000 - quote.time <= MAX_OPEN_AGE_SEC : false;
    return { state: fresh || justOpened ? 'open' : 'closed', status };
  }
  const { minute, weekday } = zonedParts(now, schedule.tz);
  const isBreak = weekday >= 1 && weekday <= 5 && schedule.windows.length > 1 && minute >= schedule.windows[0].end && minute < schedule.windows[1].start;
  return { state: isBreak ? 'break' : 'closed', status };
}

const hhmm = (min: number): string => `${String(Math.floor(min / 60) % 24).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;

export interface SessionBar {
  id: SessionId;
  /** các đoạn trong ngày theo phút giờ Việt Nam, đoạn qua nửa đêm được cắt đôi */
  bars: Array<[number, number]>;
  label: string;
}

/** Giờ giao dịch đổi sang giờ Việt Nam, đúng cả khi nơi đó đổi giờ mùa hè. */
export function sessionBarVn(id: SessionId, now: Date): SessionBar {
  const s = SESSIONS[id];
  const shift = 420 - zonedParts(now, s.tz).offset;
  const bars: Array<[number, number]> = [];
  for (const w of s.windows) {
    const a = (w.start + shift + 2880) % 1440;
    const b = a + (w.end - w.start);
    if (b <= 1440) bars.push([a, b]);
    else bars.push([a, 1440], [0, b - 1440]);
  }
  const open = (s.windows[0].start + shift + 2880) % 1440;
  const last = s.windows[s.windows.length - 1];
  return { id, bars, label: `${hhmm(open)} – ${hhmm((last.end + shift + 2880) % 1440)}` };
}

/** Đưa hai chuỗi về cùng mốc 100 tại ngày đầu tiên cả hai cùng có, để so mức tăng giảm. */
export function rebase(a: Array<{ t: number; v: number }>, b: Array<{ t: number; v: number }>): [Array<{ t: number; v: number }>, Array<{ t: number; v: number }>] {
  if (a.length < 2) return [[], []];
  const from = b.length > 1 ? Math.max(a[0].t, b[0].t) - 86400 : a[0].t;
  const cut = (pts: Array<{ t: number; v: number }>) => {
    const p = pts.filter((x) => x.t >= from);
    return p.length > 1 && p[0].v > 0 ? p.map((x) => ({ t: x.t, v: (x.v / p[0].v) * 100 })) : [];
  };
  return [cut(a), cut(b)];
}

/** Các chỉ số đi cùng nhịp với VN-Index, mạnh nhất trước. Bỏ quỹ và cổ phiếu Việt Nam niêm yết ở Mỹ. */
export function corrRanking(items: WorldQuote[]): WorldQuote[] {
  return items
    .filter((i) => i.corrVn !== null && i.corrVn !== undefined && !['vnus', 'futures'].includes(specOf(i.symbol).group))
    .sort((x, y) => (y.corrVn as number) - (x.corrVn as number));
}

export function advancers(items: WorldQuote[]): { up: number; down: number; total: number } {
  const main = items.filter((i) => !['vnus', 'futures'].includes(specOf(i.symbol).group) && i.ch1d !== null);
  return { up: main.filter((i) => (i.ch1d as number) > 0).length, down: main.filter((i) => (i.ch1d as number) < 0).length, total: main.length };
}
