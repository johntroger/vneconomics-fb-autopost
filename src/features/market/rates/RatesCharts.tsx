import React, { useEffect, useRef, useState } from 'react';
import { type RatesLang, formatRatePct } from './ratesModel.ts';

export interface LineSeries {
  name: string;
  color: string;
  values: (number | null)[];
  dashed?: boolean;
  /** Draw a dot on every point (useful for the short yield curve). */
  dots?: boolean;
}

interface LineChartProps {
  labels: string[];
  series: LineSeries[];
  lang: RatesLang;
  height?: number;
  /** Horizontal reference lines (e.g. the SBV ceiling). */
  refs?: { value: number; label: string; color: string }[];
  ariaLabel: string;
}

function useWidth(fallback = 640) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [width, setWidth] = useState(fallback);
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
  return { ref, width };
}

function niceTicks(lo: number, hi: number, count = 5): number[] {
  const span = hi - lo || 1;
  const raw = span / count;
  const pow = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * pow).find((s) => span / s <= count) || raw;
  const start = Math.ceil(lo / step) * step;
  const out: number[] = [];
  for (let v = start; v <= hi + 1e-9; v += step) out.push(Math.round(v * 1000) / 1000);
  return out;
}

/** Categorical-x line chart with a hover crosshair; used for the yield curve and the daily history. */
export const RatesLineChart: React.FC<LineChartProps> = ({ labels, series, lang, height, refs = [], ariaLabel }) => {
  const { ref, width } = useWidth();
  const [hover, setHover] = useState<number | null>(null);
  const vals = series.flatMap((s) => s.values.filter((v): v is number => typeof v === 'number' && v > 0));
  refs.forEach((r) => vals.push(r.value));
  if (labels.length === 0 || vals.length === 0) return <div ref={ref} />;

  const narrow = width < 520;
  const h = height ?? (narrow ? 220 : 260);
  const m = { top: 14, right: narrow ? 10 : 16, bottom: 26, left: narrow ? 40 : 48 };
  const innerW = width - m.left - m.right;
  const innerH = h - m.top - m.bottom;
  let lo = Math.min(...vals);
  let hi = Math.max(...vals);
  const pad = Math.max((hi - lo) * 0.12, 0.15);
  lo = Math.max(0, lo - pad);
  hi += pad;
  const n = labels.length;
  const x = (i: number) => m.left + (n === 1 ? innerW / 2 : (i / (n - 1)) * innerW);
  const y = (v: number) => m.top + (1 - (v - lo) / (hi - lo)) * innerH;
  const ticks = niceTicks(lo, hi, narrow ? 4 : 5);
  const labelEvery = n <= 8 ? 1 : Math.max(1, Math.ceil(n / (narrow ? 5 : 9)));

  const pathOf = (values: (number | null)[]) => {
    let d = '';
    let pen = false;
    values.forEach((v, i) => {
      if (typeof v !== 'number' || !(v > 0)) {
        pen = false;
        return;
      }
      d += `${pen ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`;
      pen = true;
    });
    return d;
  };

  const onMove = (e: React.PointerEvent<SVGRectElement>) => {
    const rect = (e.currentTarget.ownerSVGElement as SVGSVGElement).getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * width;
    const i = n === 1 ? 0 : Math.round(((px - m.left) / innerW) * (n - 1));
    setHover(Math.max(0, Math.min(n - 1, i)));
  };

  const tipLeft = hover !== null ? Math.min(Math.max(x(hover) / width, 0.12), 0.88) : 0;

  return (
    <div ref={ref} className="relative select-none">
      <svg width={width} height={h} viewBox={`0 0 ${width} ${h}`} role="img" aria-label={ariaLabel} className="block">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={m.left} x2={width - m.right} y1={y(t)} y2={y(t)} className="stroke-paper-200 dark:stroke-ink-800" strokeWidth={1} />
            <text x={m.left - 6} y={y(t) + 3.5} textAnchor="end" className="fill-ink-500 text-[10px] tabular-nums">
              {t.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US', { maximumFractionDigits: 2 })}%
            </text>
          </g>
        ))}
        {refs.map((r) => (
          <g key={r.label}>
            <line x1={m.left} x2={width - m.right} y1={y(r.value)} y2={y(r.value)} stroke={r.color} strokeDasharray="4 4" strokeWidth={1} />
            <text x={width - m.right} y={y(r.value) - 4} textAnchor="end" fill={r.color} className="text-[10px] font-semibold">
              {r.label}
            </text>
          </g>
        ))}
        {labels.map((l, i) =>
          (i % labelEvery === 0 && n - 1 - i >= labelEvery / 2) || i === n - 1 ? (
            <text key={`${l}-${i}`} x={x(i)} y={h - 8} textAnchor={i === 0 && n > 1 ? 'start' : i === n - 1 && n > 1 ? 'end' : 'middle'} className="fill-ink-500 text-[10px]">
              {l}
            </text>
          ) : null,
        )}
        {series.map((s) => (
          <g key={s.name}>
            <path d={pathOf(s.values)} fill="none" stroke={s.color} strokeWidth={s.dashed ? 1.6 : 2.2} strokeDasharray={s.dashed ? '5 4' : undefined} strokeLinejoin="round" strokeLinecap="round" />
            {(s.dots || n <= 2) &&
              s.values.map((v, i) => (typeof v === 'number' && v > 0 ? <circle key={i} cx={x(i)} cy={y(v)} r={3} fill={s.color} /> : null))}
          </g>
        ))}
        {hover !== null && (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={m.top} y2={m.top + innerH} className="stroke-ink-400" strokeDasharray="3 3" />
            {series.map((s) => {
              const v = s.values[hover];
              return typeof v === 'number' && v > 0 ? <circle key={s.name} cx={x(hover)} cy={y(v)} r={4} fill={s.color} stroke="white" strokeWidth={1.5} /> : null;
            })}
          </g>
        )}
        <rect x={m.left} y={m.top} width={innerW} height={innerH} fill="transparent" onPointerMove={onMove} onPointerLeave={() => setHover(null)} />
      </svg>
      {hover !== null && (
        <div
          className="pointer-events-none absolute top-1 -translate-x-1/2 rounded-lg border border-paper-300 dark:border-ink-700 bg-white/95 dark:bg-ink-950/95 px-2.5 py-1.5 text-[11px] shadow-sm"
          style={{ left: `${tipLeft * 100}%` }}
        >
          <div className="font-bold text-ink-900 dark:text-paper-100 mb-0.5">{labels[hover]}</div>
          {series.map((s) => {
            const v = s.values[hover];
            return (
              <div key={s.name} className="flex items-center gap-1.5 whitespace-nowrap tabular-nums">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: s.color }} />
                <span className="text-ink-500">{s.name}</span>
                <strong className="ml-auto pl-2">{typeof v === 'number' && v > 0 ? formatRatePct(v, lang) : '—'}</strong>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export interface BarRow {
  id: string;
  label: string;
  sub?: string;
  value: number;
  highlight?: boolean;
  badge?: string;
}

/** Horizontal ranking bars, with an optional marker line (e.g. Big4 average). */
export const RatesRankBars: React.FC<{
  rows: BarRow[];
  lang: RatesLang;
  marker?: { value: number; label: string };
  onSelect?: (id: string) => void;
  selectedId?: string;
}> = ({ rows, lang, marker, onSelect, selectedId }) => {
  if (!rows.length) return null;
  const max = Math.max(...rows.map((r) => r.value), marker?.value || 0);
  const min = Math.min(...rows.map((r) => r.value), marker?.value || Infinity);
  // Start the axis below the smallest bar so differences of a few tenths stay visible
  const floor = Math.max(0, Math.floor((min - 0.6) * 2) / 2);
  const pct = (v: number) => ((v - floor) / Math.max(0.01, max - floor)) * 100;
  return (
    <ol className="space-y-1.5">
      {rows.map((r, i) => (
        <li key={r.id}>
          <button
            type="button"
            onClick={() => onSelect?.(r.id)}
            className={`w-full grid grid-cols-[1.5rem_minmax(0,7.5rem)_1fr_3.6rem] sm:grid-cols-[1.75rem_9.5rem_1fr_4rem] items-center gap-2 rounded-lg px-1.5 py-1 text-left transition-colors ${
              selectedId === r.id ? 'bg-emerald-50 dark:bg-emerald-950/30' : 'hover:bg-paper-100 dark:hover:bg-ink-800/60'
            }`}
          >
            <span className={`text-[11px] font-bold tabular-nums text-center ${i < 3 ? 'text-emerald-700 dark:text-emerald-400' : 'text-ink-400'}`}>{i + 1}</span>
            <span className="min-w-0">
              <span className="block truncate text-xs font-bold text-ink-900 dark:text-paper-100">{r.label}</span>
              {r.sub ? <span className="block truncate text-[10px] text-ink-500">{r.sub}</span> : null}
            </span>
            <span className="relative h-5 rounded bg-paper-100 dark:bg-ink-950 overflow-hidden">
              <span
                className={`absolute inset-y-0 left-0 rounded ${r.highlight ? 'bg-emerald-500' : 'bg-emerald-400/70 dark:bg-emerald-600/70'}`}
                style={{ width: `${Math.max(3, pct(r.value))}%` }}
              />
              {r.badge ? <span className="absolute right-1 top-1/2 -translate-y-1/2 text-[9px] font-bold text-ink-600 dark:text-paper-200">{r.badge}</span> : null}
              {marker && marker.value > floor ? (
                <span className="absolute inset-y-0 w-px bg-[#146EBE]" style={{ left: `${pct(marker.value)}%` }} title={marker.label} />
              ) : null}
            </span>
            <span className="text-right text-xs font-bold tabular-nums text-emerald-700 dark:text-emerald-400">{formatRatePct(r.value, lang)}</span>
          </button>
        </li>
      ))}
    </ol>
  );
};
