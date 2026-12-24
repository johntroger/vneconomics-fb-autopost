/**
 * Thành phần giao diện dùng chung của Phòng Thí nghiệm DeFi: thanh trượt, nút chọn, biểu đồ đường SVG,
 * định dạng số, câu đố 3 ngôn ngữ.
 */
import React, { useMemo } from 'react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { Quiz, type QuizItem } from '../blockchain/blockchainUi.tsx';
import type { TriQuizItem } from './defiLabContent.ts';

export { Explain, Panel, Stat, TryIt } from '../blockchain/blockchainUi.tsx';

/* ─────────────── Định dạng ─────────────── */

const locale = () => tx({ vi: 'vi-VN', en: 'en-US', zh: 'zh-CN' });

export function fmtUsd(v: number, digits?: number): string {
  if (!Number.isFinite(v)) return '—';
  const abs = Math.abs(v);
  const d = digits ?? (abs >= 1000 ? 0 : abs >= 1 ? 2 : 4);
  return `${v < 0 ? '−' : ''}$${abs.toLocaleString(locale(), { maximumFractionDigits: d, minimumFractionDigits: 0 })}`;
}

export function fmtUsdCompact(v: number): string {
  if (!Number.isFinite(v)) return '—';
  return `${v < 0 ? '−' : ''}$${new Intl.NumberFormat(locale(), { notation: 'compact', maximumFractionDigits: 2 }).format(Math.abs(v))}`;
}

export function fmtNum(v: number, digits = 2): string {
  if (!Number.isFinite(v)) return '—';
  return v.toLocaleString(locale(), { maximumFractionDigits: digits, minimumFractionDigits: 0 });
}

export function fmtPct(v: number, digits = 2, signed = false): string {
  if (!Number.isFinite(v)) return '—';
  const s = v.toLocaleString(locale(), { maximumFractionDigits: digits, minimumFractionDigits: 0 });
  return `${signed && v > 0 ? '+' : ''}${s}%`;
}

export const toneOf = (v: number): 'good' | 'bad' | 'default' => (v > 0 ? 'good' : v < 0 ? 'bad' : 'default');

/* ─────────────── Điều khiển ─────────────── */

export const Slider: React.FC<{
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  display?: string;
  hint?: string;
  /** Đổi thanh này sẽ xóa ván chơi hoặc kết quả đang có: bộ phân tích báo cáo không tự kéo. */
  resets?: boolean;
}> = ({ label, value, min, max, step = 1, onChange, display, hint, resets }) => (
  <label data-rp-nosweep={resets ? '' : undefined} className="block rounded-lg bg-paper-100 dark:bg-ink-900 border border-paper-200 dark:border-ink-800 px-3 py-2 space-y-1">
    <span className="flex justify-between gap-2 text-xs font-semibold">
      <span className="text-ink-600 dark:text-ink-300">{label}</span>
      <span data-rp-val className="tabular-nums text-ink-900 dark:text-paper-50">{display ?? fmtNum(value)}</span>
    </span>
    <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-[#146EBE]" aria-label={label} />
    {hint && <span className="block text-[10px] text-ink-500">{hint}</span>}
  </label>
);

export function Seg<T extends string | number>({ options, value, onChange, size = 'sm' }: { options: { id: T; label: React.ReactNode }[]; value: T; onChange: (v: T) => void; size?: 'sm' | 'xs' }) {
  return (
    <div className="inline-flex flex-wrap gap-1 rounded-lg bg-paper-100 dark:bg-ink-900 p-1 border border-paper-200 dark:border-ink-800">
      {options.map((o) => (
        <button
          key={String(o.id)}
          type="button"
          onClick={() => onChange(o.id)}
          aria-pressed={value === o.id}
          className={`rounded-md font-bold ${size === 'xs' ? 'text-[11px] px-2 py-1' : 'text-xs px-2.5 py-1.5'} ${value === o.id ? 'bg-[#146EBE] text-white shadow-sm' : 'text-ink-600 dark:text-ink-300 hover:bg-white dark:hover:bg-ink-800'}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export const Formula: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <code className="block rounded-lg bg-ink-950 text-sky-200 font-mono text-[11px] sm:text-xs px-3 py-2 overflow-x-auto whitespace-pre">{children}</code>
);

export const SectionCard: React.FC<{ title: React.ReactNode; icon?: React.ReactNode; right?: React.ReactNode; children: React.ReactNode; className?: string }> = ({ title, icon, right, children, className = '' }) => (
  <section className={`rounded-2xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950 p-4 sm:p-5 space-y-4 ${className}`}>
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="font-serif text-base sm:text-lg font-bold inline-flex items-center gap-2">
        {icon}
        {title}
      </h2>
      {right}
    </div>
    {children}
  </section>
);

export const LiveBadge: React.FC<{ live: boolean; label?: string }> = ({ live, label }) => (
  <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${live ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-paper-200 text-ink-600 dark:bg-ink-800 dark:text-ink-300'}`}>
    <span className={`w-1.5 h-1.5 rounded-full ${live ? 'bg-emerald-500 animate-pulse' : 'bg-ink-400'}`} />
    {label ?? (live ? tx({ vi: 'Dữ liệu thật', en: 'Live data', zh: '实时数据' }) : tx({ vi: 'Số mẫu', en: 'Sample', zh: '示例数据' }))}
  </span>
);

/* ─────────────── Câu đố 3 ngôn ngữ ─────────────── */

export const TriQuiz: React.FC<{ items: TriQuizItem[]; onPass?: () => void; done?: boolean }> = ({ items, onPass, done }) => {
  const converted: QuizItem[] = items.map((it) => ({ q: tx(it.q), options: it.options.map((o) => tx(o)), correct: it.correct, why: tx(it.why) }));
  return <Quiz items={converted} onPass={onPass} done={done} />;
};

/* ─────────────── Biểu đồ đường SVG ─────────────── */

export interface ChartSeries {
  points: [number, number][];
  color: string;
  label: string;
  dashed?: boolean;
  width?: number;
}

export interface ChartMarker {
  x: number;
  label?: string;
  color?: string;
}

export interface ChartDot {
  x: number;
  y: number;
  color: string;
  label?: string;
}

export const LineChart: React.FC<{
  series: ChartSeries[];
  height?: number;
  xFmt?: (v: number) => string;
  yFmt?: (v: number) => string;
  vMarkers?: ChartMarker[];
  hLines?: { y: number; label?: string; color?: string }[];
  dots?: ChartDot[];
  yMin?: number;
  yMax?: number;
  logX?: boolean;
  /** Bề rộng hệ tọa độ SVG: nhỏ hơn cho biểu đồ nửa cột để chữ không bị thu quá bé. */
  width?: number;
  ariaLabel: string;
}> = ({ series, width = 640, height = 220, xFmt = (v) => fmtNum(v), yFmt = (v) => fmtNum(v), vMarkers = [], hLines = [], dots = [], yMin, yMax, logX, ariaLabel }) => {
  const W = width;
  const H = height;
  const padL = 56;
  const padR = 12;
  const padT = 12;
  const padB = 28;
  const geo = useMemo(() => {
    const xs = series.flatMap((s) => s.points.map((p) => p[0]));
    const ys = series.flatMap((s) => s.points.map((p) => p[1])).concat(hLines.map((h) => h.y), dots.map((d) => d.y));
    const fx = (v: number) => (logX ? Math.log(Math.max(1e-12, v)) : v);
    const x0 = fx(Math.min(...xs));
    const x1 = fx(Math.max(...xs));
    let y0 = yMin ?? Math.min(...ys);
    let y1 = yMax ?? Math.max(...ys);
    if (y1 - y0 < 1e-9) {
      y0 -= 1;
      y1 += 1;
    }
    const padY = (y1 - y0) * 0.06;
    if (yMin === undefined) y0 -= padY;
    if (yMax === undefined) y1 += padY;
    const sx = (v: number) => padL + ((fx(v) - x0) / Math.max(1e-12, x1 - x0)) * (W - padL - padR);
    const sy = (v: number) => padT + (1 - (Math.min(y1, Math.max(y0, v)) - y0) / (y1 - y0)) * (H - padT - padB);
    const yTicks = Array.from({ length: 5 }, (_, i) => y0 + ((y1 - y0) * i) / 4);
    const xTicks = Array.from({ length: 5 }, (_, i) => {
      const t = x0 + ((x1 - x0) * i) / 4;
      return logX ? Math.exp(t) : t;
    });
    return { sx, sy, yTicks, xTicks };
  }, [series, hLines, dots, yMin, yMax, logX, H, W]);

  if (!series.length || !series[0].points.length) return null;
  const path = (pts: [number, number][]) => pts.map((p, i) => `${i ? 'L' : 'M'}${geo.sx(p[0]).toFixed(1)},${geo.sy(p[1]).toFixed(1)}`).join(' ');

  // Nhãn sát mép phải thì viết ngược về bên trái để không bị cắt
  const nearRight = (x: number) => geo.sx(x) > W - padR - 50;

  return (
    <figure className="space-y-1.5">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={ariaLabel}>
        {geo.yTicks.map((t, i) => (
          <g key={`y${i}`}>
            <line x1={padL} x2={W - padR} y1={geo.sy(t)} y2={geo.sy(t)} className="stroke-paper-200 dark:stroke-ink-800" strokeWidth={1} />
            <text x={padL - 6} y={geo.sy(t) + 3} textAnchor="end" className="fill-ink-500 text-[10px]">
              {yFmt(t)}
            </text>
          </g>
        ))}
        {geo.xTicks.map((t, i) => (
          <text key={`x${i}`} x={geo.sx(t)} y={H - 8} textAnchor={i === 0 ? 'start' : i === 4 ? 'end' : 'middle'} className="fill-ink-500 text-[10px]">
            {xFmt(t)}
          </text>
        ))}
        {hLines.map((h, i) => (
          <g key={`h${i}`}>
            <line x1={padL} x2={W - padR} y1={geo.sy(h.y)} y2={geo.sy(h.y)} stroke={h.color ?? '#EF4444'} strokeDasharray="5 4" strokeWidth={1.5} />
            {h.label && (
              <text x={W - padR - 4} y={geo.sy(h.y) - 4} textAnchor="end" fill={h.color ?? '#EF4444'} className="text-[10px] font-bold">
                {h.label}
              </text>
            )}
          </g>
        ))}
        {vMarkers.map((m, i) => (
          <g key={`v${i}`}>
            <line x1={geo.sx(m.x)} x2={geo.sx(m.x)} y1={padT} y2={H - padB} stroke={m.color ?? '#94A3B8'} strokeDasharray="3 3" strokeWidth={1.2} />
            {m.label && (
              <text x={geo.sx(m.x) + (nearRight(m.x) ? -4 : 4)} textAnchor={nearRight(m.x) ? 'end' : 'start'} y={padT + 10 + (i % 3) * 12} fill={m.color ?? '#64748B'} className="text-[10px] font-bold">
                {m.label}
              </text>
            )}
          </g>
        ))}
        {series.map((s, i) => (
          <path key={i} d={path(s.points)} fill="none" stroke={s.color} strokeWidth={s.width ?? 2.2} strokeDasharray={s.dashed ? '6 4' : undefined} strokeLinejoin="round" />
        ))}
        {dots.map((d, i) => (
          <g key={`d${i}`}>
            <circle cx={geo.sx(d.x)} cy={geo.sy(d.y)} r={5} fill={d.color} stroke="white" strokeWidth={1.5} />
            {d.label && (
              <text x={geo.sx(d.x) + (nearRight(d.x) ? -7 : 7)} textAnchor={nearRight(d.x) ? 'end' : 'start'} y={geo.sy(d.y) - 7} fill={d.color} className="text-[10px] font-bold">
                {d.label}
              </text>
            )}
          </g>
        ))}
      </svg>
      <figcaption className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-ink-600 dark:text-ink-400">
        {series.map((s, i) => (
          <span key={i} className="inline-flex items-center gap-1.5">
            <span className="inline-block w-4 h-0.5" style={{ background: s.color, borderTop: s.dashed ? `2px dashed ${s.color}` : undefined }} />
            {s.label}
          </span>
        ))}
      </figcaption>
    </figure>
  );
};
