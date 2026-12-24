/** Biểu đồ SVG dạng chuỗi, dùng chung cho màn hình và báo cáo tải về. Nền trắng để in được. */
import type { Pt } from './stats.ts';

const FONT = 'font-family="Arial, Helvetica, sans-serif"';
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** Màu theo thứ tự cố định, đã kiểm bằng bộ kiểm mù màu trên nền trắng. */
export const SERIES = ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac'];
const INK = '#475569';
const GRID = '#E2E8F0';
const UP = '#257de0';
const DOWN = '#f47230';

export interface Svg {
  svg: string;
  width: number;
  height: number;
}

function ticks(lo: number, hi: number, n = 4): number[] {
  const raw = (hi - lo) / n;
  if (!(raw > 0)) return [lo];
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = ([1, 2, 2.5, 5, 10].find((k) => k * mag >= raw) as number) * mag;
  const out: number[] = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi + step * 1e-6; v += step) out.push(Math.abs(v) < step * 1e-6 ? 0 : v);
  return out;
}

const wrap = (W: number, H: number, body: string): Svg => ({ svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#fff"/>${body}</svg>`, width: W, height: H });
const text = (x: number, y: number, s: string, anchor = 'middle', color = INK, size = 11) => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anchor}" font-size="${size}" fill="${color}" ${FONT}>${esc(s)}</text>`;

export interface LineSpec {
  points: Pt[];
  color: string;
  width?: number;
  dash?: boolean;
}
interface LineOpts {
  width: number;
  height?: number;
  lines: LineSpec[];
  /** vùng mờ, ví dụ khoảng dao động phía trước */
  band?: { t: number; lo: number; hi: number }[];
  fmt: (v: number) => string;
  date: (t: number) => string;
  zero?: boolean;
  /** tô phần giữa đường đầu tiên và mốc 0 */
  fill?: boolean;
}

export function lineChart(o: LineOpts): Svg {
  const W = o.width;
  const H = o.height ?? 250;
  const pts = o.lines.flatMap((l) => l.points);
  const ys = [...pts.map((p) => p.v), ...(o.band ?? []).flatMap((b) => [b.lo, b.hi]), ...(o.zero ? [0] : [])];
  const xs = [...pts.map((p) => p.t), ...(o.band ?? []).map((b) => b.t)];
  let lo = ys.reduce((a, b) => Math.min(a, b), Infinity);
  let hi = ys.reduce((a, b) => Math.max(a, b), -Infinity);
  if (!(hi - lo > 1e-12)) {
    lo -= Math.abs(lo) * 0.01 || 1;
    hi += Math.abs(hi) * 0.01 || 1;
  }
  const pad = (hi - lo) * 0.04;
  if (!(o.fill && hi === 0)) hi += pad;
  lo -= pad;
  const x0 = xs.reduce((a, b) => Math.min(a, b), Infinity);
  const x1 = Math.max(x0 + 1, xs.reduce((a, b) => Math.max(a, b), -Infinity));
  const yt = ticks(lo, hi);
  const L = 14 + Math.max(...yt.map((v) => o.fmt(v).length)) * 6.2;
  const [R, T, B] = [14, 12, 26];
  const sx = (t: number) => L + ((t - x0) / (x1 - x0)) * (W - L - R);
  const sy = (v: number) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
  const path = (p: Pt[]) => p.map((q, i) => `${i ? 'L' : 'M'}${sx(q.t).toFixed(1)},${sy(q.v).toFixed(1)}`).join('');
  const grid = yt.map((v) => `<line x1="${L}" x2="${W - R}" y1="${sy(v).toFixed(1)}" y2="${sy(v).toFixed(1)}" stroke="${v === 0 && o.zero ? '#94A3B8' : GRID}"/>${text(L - 6, sy(v) + 4, o.fmt(v), 'end')}`).join('');
  const nx = W < 480 ? 3 : 5;
  const xl = Array.from({ length: nx }, (_, i) => x0 + ((x1 - x0) * i) / (nx - 1)).map((t, i) => text(sx(t), H - 8, o.date(t), i === 0 ? 'start' : i === nx - 1 ? 'end' : 'middle')).join('');
  const b = o.band?.length ? `<path d="${path(o.band.map((p) => ({ t: p.t, v: p.hi })))}${[...o.band].reverse().map((p) => `L${sx(p.t).toFixed(1)},${sy(p.lo).toFixed(1)}`).join('')}Z" fill="${SERIES[0]}" fill-opacity="0.16"/>` : '';
  const first = o.lines[0]?.points ?? [];
  const area = o.fill && first.length ? `<path d="${path(first)}L${sx(first[first.length - 1].t).toFixed(1)},${sy(0).toFixed(1)}L${sx(first[0].t).toFixed(1)},${sy(0).toFixed(1)}Z" fill="${o.lines[0].color}" fill-opacity="0.18"/>` : '';
  const ls = [...o.lines].reverse().map((l) => (l.points.length ? `<path d="${path(l.points)}" fill="none" stroke="${l.color}" stroke-width="${l.width ?? 2}" stroke-linejoin="round"${l.dash ? ' stroke-dasharray="5 4"' : ''}/>` : '')).join('');
  return wrap(W, H, grid + xl + b + area + ls);
}

/** Cột tăng giảm quanh mốc 0; số ghi ở đầu cột khi đủ chỗ. */
export function barChart(rows: { label: string; v: number; text: string }[], W: number, H = 210): Svg {
  const [T, B] = [20, 38];
  const hi = Math.max(0, ...rows.map((r) => r.v));
  const lo = Math.min(0, ...rows.map((r) => r.v));
  const span = hi - lo || 1;
  const sy = (v: number) => T + ((hi - v) / span) * (H - T - B);
  const step = (W - 16) / rows.length;
  const w = Math.min(40, step - 3);
  const small = step < 38;
  const every = step < 30 ? Math.ceil(30 / step) : 1;
  const body = rows
    .map((r, i) => {
      const x = 8 + i * step + (step - w) / 2;
      const [a, b] = [sy(Math.max(0, r.v)), sy(Math.min(0, r.v))];
      const lab = small ? '' : text(x + w / 2, r.v >= 0 ? a - 5 : b + 12, r.text, 'middle', '#0F172A', 10);
      return `<rect x="${x.toFixed(1)}" y="${a.toFixed(1)}" width="${w.toFixed(1)}" height="${Math.max(1, b - a).toFixed(1)}" rx="2" fill="${r.v >= 0 ? UP : DOWN}"/>${lab}${(rows.length - 1 - i) % every ? '' : text(x + w / 2, H - 8, r.label, 'middle', INK, 10)}`;
    })
    .join('');
  return wrap(W, H, `${body}<line x1="8" x2="${W - 8}" y1="${sy(0).toFixed(1)}" y2="${sy(0).toFixed(1)}" stroke="#94A3B8"/>`);
}
