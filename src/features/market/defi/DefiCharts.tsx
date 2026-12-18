import React, { useEffect, useRef, useState } from 'react';
import { type DefiLang, type SeriesPoint, axisUsd, formatDate, formatUsdCompact, niceTicks } from './defiModel.ts';

function useWidth(initial = 720): [React.RefObject<HTMLDivElement>, number] {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(initial);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setWidth(Math.max(260, Math.round(el.getBoundingClientRect().width)));
    update();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width];
}

function nearestIndex(points: SeriesPoint[], t: number): number {
  let lo = 0;
  let hi = points.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (points[mid][0] < t) lo = mid;
    else hi = mid;
  }
  return Math.abs(points[lo][0] - t) <= Math.abs(points[hi][0] - t) ? lo : hi;
}

function axisDate(t: number, spanDays: number, lang: DefiLang): string {
  const d = new Date(t * 1000);
  const mon = d.getUTCMonth() + 1;
  const yr = d.getUTCFullYear();
  if (spanDays > 3 * 365) return lang === 'zh' ? `${yr}年` : String(yr);
  if (spanDays > 120) return lang === 'zh' ? `${yr % 100}年${mon}月` : `${String(mon).padStart(2, '0')}/${String(yr % 100).padStart(2, '0')}`;
  return lang === 'zh' ? `${mon}月${d.getUTCDate()}日` : `${String(d.getUTCDate()).padStart(2, '0')}/${String(mon).padStart(2, '0')}`;
}

interface AreaProps {
  points: SeriesPoint[];
  lang: DefiLang;
  color: string;
  label: string;
  /** Start the y axis at zero (good for supply), else fit the data (good for short ranges). */
  zeroBased?: boolean;
}

/** USD time series with a filled area and a hover read-out. */
export const UsdAreaChart: React.FC<AreaProps> = ({ points, lang, color, label, zeroBased = false }) => {
  const [wrapRef, width] = useWidth();
  const [hover, setHover] = useState<number | null>(null);
  if (points.length < 2) return <div ref={wrapRef} className="h-[230px] sm:h-[290px] rounded-xl bg-paper-100 dark:bg-ink-950 animate-pulse" />;
  const narrow = width < 520;
  const height = narrow ? 230 : 290;
  const m = { top: 12, right: narrow ? 8 : 14, bottom: 24, left: narrow ? 44 : 54 };
  const iw = width - m.left - m.right;
  const ih = height - m.top - m.bottom;
  const minT = points[0][0];
  const maxT = points[points.length - 1][0];
  const vals = points.map((p) => p[1]);
  let lo = zeroBased ? 0 : Math.min(...vals);
  let hi = Math.max(...vals);
  const pad = (hi - lo) * 0.08 || hi * 0.05 || 1;
  hi += pad;
  if (!zeroBased) lo = Math.max(0, lo - pad);
  const x = (t: number) => m.left + ((t - minT) / Math.max(1, maxT - minT)) * iw;
  const y = (v: number) => m.top + (1 - (v - lo) / (hi - lo)) * ih;
  const line = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(p[0]).toFixed(1)},${y(p[1]).toFixed(1)}`).join('');
  const area = `${line}L${x(maxT).toFixed(1)},${(m.top + ih).toFixed(1)}L${x(minT).toFixed(1)},${(m.top + ih).toFixed(1)}Z`;
  const yTicks = niceTicks(lo, hi, narrow ? 4 : 5);
  const xCount = narrow ? 4 : 6;
  const spanDays = (maxT - minT) / 86400;
  const xTicks = Array.from({ length: xCount }, (_, i) => minT + ((maxT - minT) * i) / (xCount - 1));
  const hp = hover !== null ? points[hover] : null;
  const gid = `df-grad-${color.replace('#', '')}`;

  const onMove = (clientX: number) => {
    const el = wrapRef.current;
    if (!el) return;
    const px = clientX - el.getBoundingClientRect().left;
    if (px < m.left || px > width - m.right) return setHover(null);
    setHover(nearestIndex(points, minT + ((px - m.left) / iw) * (maxT - minT)));
  };

  return (
    <div
      ref={wrapRef}
      className="relative w-full select-none touch-pan-y"
      onMouseMove={(e) => onMove(e.clientX)}
      onMouseLeave={() => setHover(null)}
      onTouchMove={(e) => onMove(e.touches[0].clientX)}
      onTouchEnd={() => setHover(null)}
    >
      <svg width={width} height={height} role="img" aria-label={label}>
        <defs>
          <linearGradient id={gid} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.25} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        {yTicks.map((v) => (
          <g key={v}>
            <line x1={m.left} x2={width - m.right} y1={y(v)} y2={y(v)} stroke="currentColor" className="text-paper-300 dark:text-ink-800" strokeDasharray="3 3" />
            <text x={m.left - 6} y={y(v) + 3} textAnchor="end" fontSize={10} className="fill-ink-500">
              {axisUsd(v)}
            </text>
          </g>
        ))}
        {xTicks.map((t, i) => (
          <text key={i} x={x(t)} y={height - 6} fontSize={10} textAnchor={i === 0 ? 'start' : i === xCount - 1 ? 'end' : 'middle'} className="fill-ink-500">
            {axisDate(t, spanDays, lang)}
          </text>
        ))}
        <path d={area} fill={`url(#${gid})`} />
        <path d={line} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" />
        {hp && (
          <g>
            <line x1={x(hp[0])} x2={x(hp[0])} y1={m.top} y2={m.top + ih} stroke={color} strokeOpacity={0.4} />
            <circle cx={x(hp[0])} cy={y(hp[1])} r={4} fill={color} stroke="white" strokeWidth={1.5} />
          </g>
        )}
      </svg>
      {hp && (
        <div
          className="pointer-events-none absolute top-1 px-2.5 py-1.5 rounded-lg bg-ink-950/90 text-white text-[11px] leading-tight shadow-lg tabular-nums"
          style={{ left: Math.min(Math.max(x(hp[0]) - 70, 0), width - 160) }}
        >
          <div className="opacity-75">{formatDate(hp[0], lang)}</div>
          <div className="font-bold">{formatUsdCompact(hp[1], lang)}</div>
        </div>
      )}
    </div>
  );
};

interface BarProps {
  points: SeriesPoint[];
  average?: SeriesPoint[];
  lang: DefiLang;
  color: string;
  label: string;
  averageLabel: string;
}

/** Daily bars with an optional moving-average line. */
export const UsdBarChart: React.FC<BarProps> = ({ points, average = [], lang, color, label, averageLabel }) => {
  const [wrapRef, width] = useWidth();
  const [hover, setHover] = useState<number | null>(null);
  if (points.length < 2) return <div ref={wrapRef} className="h-[220px] rounded-xl bg-paper-100 dark:bg-ink-950 animate-pulse" />;
  const narrow = width < 520;
  const height = narrow ? 210 : 250;
  const m = { top: 12, right: narrow ? 6 : 12, bottom: 24, left: narrow ? 44 : 54 };
  const iw = width - m.left - m.right;
  const ih = height - m.top - m.bottom;
  const hi = Math.max(...points.map((p) => p[1])) * 1.08 || 1;
  const y = (v: number) => m.top + (1 - v / hi) * ih;
  const slot = iw / points.length;
  const bw = Math.max(1, slot * 0.72);
  const xc = (i: number) => m.left + slot * i + slot / 2;
  const yTicks = niceTicks(0, hi, narrow ? 4 : 5);
  const avgIdx = new Map(points.map((p, i) => [p[0], i]));
  const avgPath = average
    .filter((p) => avgIdx.has(p[0]))
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${xc(avgIdx.get(p[0])!).toFixed(1)},${y(p[1]).toFixed(1)}`)
    .join('');
  const labelEvery = Math.ceil(points.length / (narrow ? 4 : 6));
  const spanDays = (points[points.length - 1][0] - points[0][0]) / 86400;
  const hp = hover !== null ? points[hover] : null;
  const ha = hp ? average.find((a) => a[0] === hp[0]) : null;

  const onMove = (clientX: number) => {
    const el = wrapRef.current;
    if (!el) return;
    const px = clientX - el.getBoundingClientRect().left - m.left;
    if (px < 0 || px > iw) return setHover(null);
    setHover(Math.min(points.length - 1, Math.max(0, Math.floor(px / slot))));
  };

  return (
    <div
      ref={wrapRef}
      className="relative w-full select-none touch-pan-y"
      onMouseMove={(e) => onMove(e.clientX)}
      onMouseLeave={() => setHover(null)}
      onTouchMove={(e) => onMove(e.touches[0].clientX)}
      onTouchEnd={() => setHover(null)}
    >
      <svg width={width} height={height} role="img" aria-label={label}>
        {yTicks.map((v) => (
          <g key={v}>
            <line x1={m.left} x2={width - m.right} y1={y(v)} y2={y(v)} stroke="currentColor" className="text-paper-300 dark:text-ink-800" strokeDasharray="3 3" />
            <text x={m.left - 6} y={y(v) + 3} textAnchor="end" fontSize={10} className="fill-ink-500">
              {axisUsd(v)}
            </text>
          </g>
        ))}
        {points.map((p, i) => (
          <rect key={p[0]} x={xc(i) - bw / 2} y={y(p[1])} width={bw} height={Math.max(0, m.top + ih - y(p[1]))} fill={color} opacity={hover === i ? 1 : 0.55} rx={bw > 4 ? 1.5 : 0} />
        ))}
        {avgPath && <path d={avgPath} fill="none" stroke="#0F172A" className="dark:stroke-white" strokeWidth={1.6} strokeOpacity={0.8} />}
        {points.map((p, i) =>
          i % labelEvery === 0 ? (
            <text key={`l${p[0]}`} x={xc(i)} y={height - 6} fontSize={10} textAnchor="middle" className="fill-ink-500">
              {axisDate(p[0], spanDays, lang)}
            </text>
          ) : null,
        )}
      </svg>
      {hp && (
        <div
          className="pointer-events-none absolute top-1 px-2.5 py-1.5 rounded-lg bg-ink-950/90 text-white text-[11px] leading-tight shadow-lg tabular-nums"
          style={{ left: Math.min(Math.max(xc(hover!) - 70, 0), width - 170) }}
        >
          <div className="opacity-75">{formatDate(hp[0], lang)}</div>
          <div className="font-bold">{formatUsdCompact(hp[1], lang)}</div>
          {ha && (
            <div className="opacity-80">
              {averageLabel}: {formatUsdCompact(ha[1], lang)}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export const SHARE_COLORS = ['#0284C7', '#7C3AED', '#059669', '#D97706', '#DB2777', '#0891B2', '#65A30D', '#DC2626', '#4F46E5', '#94A3B8'];

/** One horizontal stacked bar of shares with a legend underneath. */
export const ShareBar: React.FC<{ rows: { name: string; share: number; value: number }[]; lang: DefiLang; othersLabel: string }> = ({ rows, lang, othersLabel }) => (
  <div className="space-y-2.5">
    <div className="flex h-4 w-full rounded-full overflow-hidden bg-paper-200 dark:bg-ink-800" role="img" aria-label={rows.map((r) => `${r.name} ${r.share.toFixed(1)}%`).join(', ')}>
      {rows.map((r, i) => (
        <div key={r.name} style={{ width: `${Math.max(0, r.share)}%`, backgroundColor: SHARE_COLORS[i % SHARE_COLORS.length] }} title={`${r.name}: ${r.share.toFixed(1)}%`} />
      ))}
    </div>
    <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-[11px]">
      {rows.map((r, i) => (
        <span key={r.name} className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: SHARE_COLORS[i % SHARE_COLORS.length] }} />
          <span className="font-semibold">{r.name === 'others' ? othersLabel : r.name}</span>
          <span className="text-ink-500 tabular-nums">
            {r.share.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US', { maximumFractionDigits: 1 })}% · {formatUsdCompact(r.value, lang, 1)}
          </span>
        </span>
      ))}
    </div>
  </div>
);
