import data from '../../../../api/core/econ_calendar.json' with { type: 'json' };
import { zonedParts } from '../../sim/commodity/commoditySimModel.ts';
import type { MarketLang, Tri } from '../shared/text.ts';

export type Country = 'VN' | 'US' | 'EU' | 'JP' | 'GB';

export interface EventKind {
  id: string;
  country: Country;
  impact: 1 | 2 | 3;
  tz: string;
  /** giờ địa phương HH:mm, null khi nguồn không nêu giờ */
  time: string | null;
  holiday?: boolean;
  name: Tri;
  why: Tri;
  source: string;
  url: string;
  dates: string[];
  ends?: Record<string, string>;
  notes?: Record<string, Tri>;
}

export interface CalendarEvent {
  id: string;
  kind: EventKind;
  /** ngày theo giờ Việt Nam, yyyy-mm-dd */
  day: string;
  end: string;
  /** thời điểm chính xác (ms), null khi chỉ biết ngày */
  at: number | null;
  note: Tri | null;
}

/** ?feed=econ_calendar (api/core/econ_calendar.php) */
export interface WeekItem {
  title: string;
  currency: string;
  t: number;
  /** 3 cao, 2 vừa, 0 ngày nghỉ */
  impact: 0 | 2 | 3;
  forecast: string;
  previous: string;
}

export const KINDS = data.kinds as unknown as EventKind[];

export const COUNTRIES: Array<{ id: Country; label: Tri }> = [
  { id: 'VN', label: { vi: 'Việt Nam', en: 'Vietnam', zh: '越南' } },
  { id: 'US', label: { vi: 'Mỹ', en: 'United States', zh: '美国' } },
  { id: 'EU', label: { vi: 'Khu vực euro', en: 'Euro area', zh: '欧元区' } },
  { id: 'JP', label: { vi: 'Nhật Bản', en: 'Japan', zh: '日本' } },
  { id: 'GB', label: { vi: 'Anh', en: 'United Kingdom', zh: '英国' } },
];

/** Giờ địa phương → thời điểm tuyệt đối, đúng cả quanh ngày đổi giờ mùa hè. */
export function localToUtc(day: string, time: string, tz: string): number {
  const naive = Date.parse(`${day}T${time}:00Z`);
  const first = naive - zonedParts(new Date(naive), tz).offset * 60_000;
  return naive - zonedParts(new Date(first), tz).offset * 60_000;
}

export const vnDay = (ms: number): string => new Date(ms + 7 * 3600_000).toISOString().slice(0, 10);
export const vnTime = (ms: number): string => new Date(ms + 7 * 3600_000).toISOString().slice(11, 16);

export function allEvents(kinds: EventKind[] = KINDS): CalendarEvent[] {
  return kinds
    .flatMap((kind) =>
      kind.dates.map((d) => {
        const at = kind.time ? localToUtc(d, kind.time, kind.tz) : null;
        const day = at === null ? d : vnDay(at);
        return { id: `${kind.id}-${d}`, kind, day, end: kind.ends?.[d] ?? day, at, note: kind.notes?.[d] ?? null };
      }),
    )
    .sort((a, b) => a.day.localeCompare(b.day) || (a.at ?? 0) - (b.at ?? 0));
}

/** Sự kiện chưa qua: có giờ thì tính tới giờ đó, chỉ có ngày thì tính hết ngày. */
export function upcoming(events: CalendarEvent[], now: number): CalendarEvent[] {
  const today = vnDay(now);
  return events.filter((e) => (e.at !== null ? e.at > now : e.end >= today));
}

/** Sự kiện quan trọng gần nhất để đếm ngược. Sự kiện chỉ có ngày mà đã tới ngày thì vẫn tính. */
export const nextMajor = (events: CalendarEvent[], now: number): CalendarEvent | null => upcoming(events, now).find((e) => e.kind.impact === 3) ?? null;

export function countdown(e: CalendarEvent, now: number): { days: number; hours: number; minutes: number } | null {
  const target = e.at ?? Date.parse(`${e.day}T00:00:00+07:00`);
  const left = target - now;
  if (left <= 0) return null;
  return { days: Math.floor(left / 86_400_000), hours: Math.floor(left / 3_600_000) % 24, minutes: Math.floor(left / 60_000) % 60 };
}

export function groupByMonth(events: CalendarEvent[]): Array<{ month: string; events: CalendarEvent[] }> {
  const out: Array<{ month: string; events: CalendarEvent[] }> = [];
  for (const e of events) {
    const month = e.day.slice(0, 7);
    if (out[out.length - 1]?.month !== month) out.push({ month, events: [] });
    out[out.length - 1].events.push(e);
  }
  return out;
}

export function formatDay(day: string, lang: MarketLang): string {
  const [y, m, d] = day.split('-');
  return lang === 'en' ? day : lang === 'zh' ? `${y}年${Number(m)}月${Number(d)}日` : `${d}/${m}/${y}`;
}

const WEEKDAYS: Record<MarketLang, string[]> = {
  vi: ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'],
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  zh: ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'],
};
export const weekday = (day: string, lang: MarketLang): string => WEEKDAYS[lang][new Date(`${day}T00:00:00Z`).getUTCDay()];

const icsText = (s: string): string => s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');
const icsStamp = (ms: number): string => new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g, '');
const icsDate = (day: string, plus = 0): string => new Date(Date.parse(`${day}T00:00:00Z`) + plus * 86_400_000).toISOString().slice(0, 10).replace(/-/g, '');

/** RFC 5545: dòng dài hơn 75 byte phải gập, không cắt giữa ký tự nhiều byte. */
function foldLine(line: string): string {
  const enc = new TextEncoder();
  let out = '';
  let size = 0;
  for (const ch of line) {
    const n = enc.encode(ch).length;
    if (size + n > 74) {
      out += '\r\n ';
      size = 1;
    }
    out += ch;
    size += n;
  }
  return out;
}

/** Tệp .ics để thêm vào Google Calendar, Apple Calendar, Outlook. Nhắc trước 30 phút với sự kiện có giờ. */
export function toIcs(events: CalendarEvent[], lang: MarketLang, now: number): string {
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//VNEconomics//Economic calendar//EN', 'CALSCALE:GREGORIAN', `X-WR-CALNAME:VNEconomics`];
  for (const e of events) {
    const title = `${e.kind.name[lang]}${e.note ? ` (${e.note[lang]})` : ''}`;
    lines.push('BEGIN:VEVENT', `UID:${e.id}@vneconomics.com`, `DTSTAMP:${icsStamp(now)}`);
    if (e.at !== null) lines.push(`DTSTART:${icsStamp(e.at)}`, `DTEND:${icsStamp(e.at + 30 * 60_000)}`);
    else lines.push(`DTSTART;VALUE=DATE:${icsDate(e.day)}`, `DTEND;VALUE=DATE:${icsDate(e.end, 1)}`);
    lines.push(`SUMMARY:${icsText(title)}`, `DESCRIPTION:${icsText(`${e.kind.why[lang]} ${e.kind.url}`)}`);
    if (e.at !== null) lines.push('BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${icsText(title)}`, 'TRIGGER:-PT30M', 'END:VALARM');
    lines.push('END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  return `${lines.map(foldLine).join('\r\n')}\r\n`;
}
