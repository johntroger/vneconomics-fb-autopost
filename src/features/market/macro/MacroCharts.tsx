import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  type HistoryRange,
  type MacroLang,
  type YearPoint,
  formatAxisDate,
  formatFullDate,
  formatNum,
  nearestPoint,
  niceTicks,
} from './macroModel.ts';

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

/** Tiny inline trend line for table rows. */
export const Sparkline: React.FC<{ values: number[]; width?: number; height?: number }> = ({ values, width = 84, height = 26 }) => {
  if (!values || values.length < 2) return <span className="inline-block" style={{ width, height }} />;
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const span = hi - lo || 1;
  const d = values
    .map((v, i) => `${i === 0 ? 'M' : 'L'}${((i / (values.length - 1)) * (width - 2) + 1).toFixed(1)},${(height - 2 - ((v - lo) / span) * (height - 4)).toFixed(1)}`)
    .join('');
  const up = values[values.length - 1] >= values[0];
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true" className="inline-block align-middle">
      <path d={d} fill="none" stroke={up ? '#059669' : '#E11D48'} strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
};

interface PriceChartProps {
  points: { t: number; v: number }[];
  range: HistoryRange;
  lang: MacroLang;
  color: string;
  decimals: number;
  unitLabel: string;
  /** Optional second line, already in the same unit (e.g. WTI against Brent). */
  compare?: { points: { t: number; v: number }[]; color: string; label: string } | null;
}

/** Price history with a filled area, optional comparison line and a hover crosshair. */
export const PriceLineChart: React.FC<PriceChartProps> = ({ points, range, lang, color, decimals, unitLabel, compare }) => {
  const [wrapRef, width] = useWidth();
  const [hoverT, setHoverT] = useState<number | null>(null);
  const minT = points[0]?.t ?? 0;
  const maxT = points[points.length - 1]?.t ?? 1;
  const cmp = useMemo(() => (compare ? compare.points.filter((p) => p.t >= minT && p.t <= maxT) : []), [compare, minT, maxT]);
  const domain = useMemo(() => {
    if (points.length < 2) return null;
    const vals = [...points.map((p) => p.v), ...cmp.map((p) => p.v)];
    const lo = Math.min(...vals);
    const hi = Math.max(...vals);
    const pad = Math.max((hi - lo) * 0.08, Math.abs(hi) * 0.002);
    return { lo: lo - pad, hi: hi + pad };
  }, [points, cmp]);
  if (!domain) return null;

  const narrow = width < 520;
  const height = narrow ? 230 : 300;
  const m = { top: 12, right: narrow ? 8 : 14, bottom: 24, left: narrow ? 48 : 60 };
  const iw = width - m.left - m.right;
  const ih = height - m.top - m.bottom;
  const x = (t: number) => m.left + ((t - minT) / Math.max(1, maxT - minT)) * iw;
  const y = (v: number) => m.top + (1 - (v - domain.lo) / (domain.hi - domain.lo)) * ih;
  const path = (pts: { t: number; v: number }[]) => pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(p.t).toFixed(1)},${y(p.v).toFixed(1)}`).join('');
  const line = path(points);
  const area = `${line}L${x(maxT).toFixed(1)},${(m.top + ih).toFixed(1)}L${x(minT).toFixed(1)},${(m.top + ih).toFixed(1)}Z`;
  const yTicks = niceTicks(domain.lo, domain.hi, narrow ? 4 : 5);
  const xCount = narrow ? 4 : 6;
  const xTicks = Array.from({ length: xCount }, (_, i) => minT + ((maxT - minT) * i) / (xCount - 1));
  const hover = hoverT !== null ? nearestPoint(points, hoverT) : null;
  const hoverCmp = hoverT !== null && cmp.length ? nearestPoint(cmp, hoverT) : null;
  const gid = `mc-grad-${color.replace('#', '')}`;

  const onMove = (clientX: number) => {
    const el = wrapRef.current;
    if (!el) return;
    const px = clientX - el.getBoundingClientRect().left;
    if (px < m.left || px > width - m.right) return setHoverT(null);
    setHoverT(minT + ((px - m.left) / iw) * (maxT - minT));
  };

  return (
    <div
      ref={wrapRef}
      className="relative w-full select-none touch-pan-y"
      onMouseMove={(e) => onMove(e.clientX)}
      onMouseLeave={() => setHoverT(null)}
      onTouchMove={(e) => onMove(e.touches[0].clientX)}
      onTouchEnd={() => setHoverT(null)}
    >
      <svg width={width} height={height} role="img" aria-label={unitLabel}>
        <defs>
          <linearGradient id={gid} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.22} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        {yTicks.map((v) => (
          <g key={v}>
            <line x1={m.left} x2={width - m.right} y1={y(v)} y2={y(v)} stroke="currentColor" className="text-paper-300 dark:text-ink-800" strokeDasharray="3 3" />
            <text x={m.left - 6} y={y(v) + 3} textAnchor="end" fontSize={10} className="fill-ink-500">
              {formatNum(v, lang, Math.abs(v) >= 1000 ? 0 : decimals > 2 ? 2 : decimals)}
            </text>
          </g>
        ))}
        {xTicks.map((t, i) => (
          <text key={i} x={x(t)} y={height - 6} fontSize={10} textAnchor={i === 0 ? 'start' : i === xCount - 1 ? 'end' : 'middle'} className="fill-ink-500">
            {formatAxisDate(t, range, lang)}
          </text>
        ))}
        <path d={area} fill={`url(#${gid})`} />
        {cmp.length >= 2 && <path d={path(cmp)} fill="none" stroke={compare!.color} strokeWidth={1.5} strokeDasharray="4 3" />}
        <path d={line} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" />
        {hover && (
          <g>
            <line x1={x(hover.t)} x2={x(hover.t)} y1={m.top} y2={m.top + ih} stroke={color} strokeOpacity={0.4} />
            <circle cx={x(hover.t)} cy={y(hover.v)} r={4} fill={color} stroke="white" strokeWidth={1.5} />
            {hoverCmp && <circle cx={x(hoverCmp.t)} cy={y(hoverCmp.v)} r={3.5} fill={compare!.color} stroke="white" strokeWidth={1.5} />}
          </g>
        )}
      </svg>
      {hover && (
        <div
          className="pointer-events-none absolute top-1 px-2.5 py-1.5 rounded-lg bg-ink-950/90 text-white text-[11px] leading-tight shadow-lg tabular-nums"
          style={{ left: Math.min(Math.max(x(hover.t) - 70, 0), width - 150) }}
        >
          <div className="opacity-75">{formatFullDate(hover.t, lang)}</div>
          <div className="font-bold">
            {formatNum(hover.v, lang, decimals)} <span className="font-normal opacity-75">{unitLabel}</span>
          </div>
          {hoverCmp && (
            <div style={{ color: compare!.color }} className="font-semibold">
              {compare!.label}: {formatNum(hoverCmp.v, lang, decimals)}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

interface YearBarProps {
  series: YearPoint[];
  lang: MacroLang;
  color: string;
  decimals: number;
  unit: string;
  /** Second series drawn as a line (e.g. a peer country). */
  overlay?: { series: YearPoint[]; color: string; label: string } | null;
  forecastLabel: string;
}

/** Annual bars with projections hatched, negative values below a zero line, hover read-out. */
export const YearBarChart: React.FC<YearBarProps> = ({ series, lang, color, decimals, unit, overlay, forecastLabel }) => {
  const [wrapRef, width] = useWidth();
  const [hoverYear, setHoverYear] = useState<number | null>(null);
  if (series.length < 2) return null;
  const narrow = width < 520;
  const height = narrow ? 230 : 280;
  const m = { top: 16, right: narrow ? 6 : 12, bottom: 24, left: narrow ? 44 : 54 };
  const iw = width - m.left - m.right;
  const ih = height - m.top - m.bottom;
  const ov = overlay?.series.filter((p) => p.year >= series[0].year && p.year <= series[series.length - 1].year) || [];
  const vals = [...series.map((p) => p.value), ...ov.map((p) => p.value), 0];
  let lo = Math.min(...vals);
  let hi = Math.max(...vals);
  const pad = (hi - lo) * 0.08 || 1;
  hi += pad;
  if (lo < 0) lo -= pad;
  const y = (v: number) => m.top + (1 - (v - lo) / (hi - lo)) * ih;
  const slot = iw / series.length;
  const bw = Math.max(2, slot * 0.68);
  const xc = (i: number) => m.left + slot * i + slot / 2;
  const yTicks = niceTicks(lo, hi, narrow ? 4 : 5);
  const labelEvery = Math.ceil(series.length / (narrow ? 6 : 12));
  const firstForecast = series.findIndex((p) => p.forecast);
  const hp = hoverYear !== null ? series.find((p) => p.year === hoverYear) : null;
  const hov = hoverYear !== null ? ov.find((p) => p.year === hoverYear) : null;
  const hi_ = hp ? series.indexOf(hp) : -1;
  const pid = `hatch-${color.replace('#', '')}`;

  const onMove = (clientX: number) => {
    const el = wrapRef.current;
    if (!el) return;
    const px = clientX - el.getBoundingClientRect().left - m.left;
    const i = Math.floor(px / slot);
    setHoverYear(i >= 0 && i < series.length ? series[i].year : null);
  };

  return (
    <div
      ref={wrapRef}
      className="relative w-full select-none touch-pan-y"
      onMouseMove={(e) => onMove(e.clientX)}
      onMouseLeave={() => setHoverYear(null)}
      onTouchMove={(e) => onMove(e.touches[0].clientX)}
      onTouchEnd={() => setHoverYear(null)}
    >
      <svg width={width} height={height} role="img" aria-label={unit}>
        <defs>
          <pattern id={pid} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="5" height="5" fill={color} fillOpacity={0.25} />
            <line x1="0" y1="0" x2="0" y2="5" stroke={color} strokeWidth={2.2} />
          </pattern>
        </defs>
        {firstForecast > 0 && (
          <g>
            <rect x={m.left + slot * firstForecast} y={m.top} width={slot * (series.length - firstForecast)} height={ih} fill={color} fillOpacity={0.05} />
            <text x={m.left + slot * firstForecast + 4} y={m.top + 10} fontSize={10} className="fill-ink-500">
              {forecastLabel}
            </text>
          </g>
        )}
        {yTicks.map((v) => (
          <g key={v}>
            <line x1={m.left} x2={width - m.right} y1={y(v)} y2={y(v)} stroke="currentColor" className="text-paper-300 dark:text-ink-800" strokeDasharray={v === 0 ? undefined : '3 3'} />
            <text x={m.left - 6} y={y(v) + 3} textAnchor="end" fontSize={10} className="fill-ink-500">
              {formatNum(v, lang, Math.abs(v) >= 100 ? 0 : 1)}
            </text>
          </g>
        ))}
        {series.map((p, i) => {
          const top = y(Math.max(0, p.value));
          const h = Math.max(1, Math.abs(y(p.value) - y(0)));
          return (
            <rect
              key={p.year}
              x={xc(i) - bw / 2}
              y={top}
              width={bw}
              height={h}
              rx={Math.min(3, bw / 3)}
              fill={p.forecast ? `url(#${pid})` : p.value < 0 ? '#E11D48' : color}
              opacity={hi_ === -1 || hi_ === i ? 1 : 0.55}
            />
          );
        })}
        {ov.length >= 2 && (
          <path
            d={ov
              .map((p, i) => {
                const idx = series.findIndex((s) => s.year === p.year);
                return idx < 0 ? '' : `${i === 0 ? 'M' : 'L'}${xc(idx).toFixed(1)},${y(p.value).toFixed(1)}`;
              })
              .join('')}
            fill="none"
            stroke={overlay!.color}
            strokeWidth={2}
          />
        )}
        {series.map((p, i) =>
          i % labelEvery === 0 || (i === series.length - 1 && (series.length - 1) % labelEvery >= labelEvery / 2) ? (
            <text key={p.year} x={xc(i)} y={height - 6} fontSize={10} textAnchor="middle" className="fill-ink-500">
              {p.year}
            </text>
          ) : null,
        )}
      </svg>
      {hp && (
        <div
          className="pointer-events-none absolute top-1 px-2.5 py-1.5 rounded-lg bg-ink-950/90 text-white text-[11px] leading-tight shadow-lg tabular-nums"
          style={{ left: Math.min(Math.max(xc(hi_) - 60, 0), width - 140) }}
        >
          <div className="opacity-75">
            {hp.year}
            {hp.forecast ? ` · ${forecastLabel}` : ''}
          </div>
          <div className="font-bold">
            {formatNum(hp.value, lang, decimals)} <span className="font-normal opacity-75">{unit}</span>
          </div>
          {hov && (
            <div style={{ color: overlay!.color }} className="font-semibold">
              {overlay!.label}: {formatNum(hov.value, lang, decimals)}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
