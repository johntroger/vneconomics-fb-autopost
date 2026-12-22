import React, { useEffect, useRef, useState } from 'react';
import { niceTicks } from '../stock/stockModel.ts';
import { type FundsLang, formatDay, formatGrowth, formatNum, growthTone } from './fundsModel.ts';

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

export interface TimeSeries {
  name: string;
  color: string;
  values: (number | null)[];
  dashed?: boolean;
}

interface TimeChartProps {
  dates: string[];
  series: TimeSeries[];
  lang: FundsLang;
  ariaLabel: string;
  /** growth: signed % with a zero line; yield: plain % per year */
  mode: 'growth' | 'yield';
  height?: number;
}

/** Lines over real dates (uneven spacing kept), crosshair tooltip, name and last value at the line ends in the legend. */
export const FundsTimeChart: React.FC<TimeChartProps> = ({ dates, series, lang, ariaLabel, mode, height }) => {
  const { ref, width } = useWidth();
  const [hover, setHover] = useState<number | null>(null);
  const vals = series.flatMap((s) => s.values.filter((v): v is number => typeof v === 'number'));
  if (dates.length < 2 || !vals.length) return <div ref={ref} />;

  const narrow = width < 520;
  const h = height ?? (narrow ? 230 : 290);
  const m = { top: 12, right: narrow ? 8 : 12, bottom: 24, left: narrow ? 42 : 50 };
  const innerW = width - m.left - m.right;
  const innerH = h - m.top - m.bottom;
  if (mode === 'growth') vals.push(0);
  let lo = Math.min(...vals);
  let hi = Math.max(...vals);
  const pad = Math.max((hi - lo) * 0.07, 0.1);
  hi += pad;
  lo = mode === 'yield' ? Math.max(0, lo - pad) : lo - pad;
  const ts = dates.map((d) => Date.parse(d));
  const t0 = ts[0];
  const t1 = ts[ts.length - 1];
  const x = (i: number) => m.left + ((ts[i] - t0) / Math.max(1, t1 - t0)) * innerW;
  const y = (v: number) => m.top + (1 - (v - lo) / (hi - lo)) * innerH;
  const ticks = niceTicks(lo, hi, narrow ? 4 : 5);
  const span = (t1 - t0) / 86_400_000;
  const xCount = narrow ? 4 : 6;
  const xTicks = Array.from({ length: xCount }, (_, k) => t0 + ((t1 - t0) * k) / (xCount - 1));
  const xText = (t: number) => {
    const iso = new Date(t).toISOString().slice(0, 10);
    if (span > 1500) return iso.slice(0, 4);
    return span > 300 ? (lang === 'zh' ? iso.slice(0, 7) : `${iso.slice(5, 7)}/${iso.slice(0, 4)}`) : formatDay(iso, lang, false);
  };
  const fmt = (v: number) => (mode === 'growth' ? formatGrowth(v, lang) : `${formatNum(v, lang, 2)}%`);
  const tickDigits = ticks.length > 1 && Math.abs(ticks[1] - ticks[0]) < 1 ? 1 : 0;

  const path = (values: (number | null)[]) => {
    let d = '';
    let pen = false;
    values.forEach((v, i) => {
      if (v === null) {
        pen = false;
        return;
      }
      d += `${pen ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`;
      pen = true;
    });
    return d;
  };
  const move = (clientX: number) => {
    const el = ref.current;
    if (!el) return;
    const t = t0 + ((clientX - el.getBoundingClientRect().left - m.left) / innerW) * (t1 - t0);
    let best = 0;
    for (let i = 1; i < ts.length; i++) if (Math.abs(ts[i] - t) < Math.abs(ts[best] - t)) best = i;
    setHover(best);
  };
  const lastOf = (values: (number | null)[]) => {
    for (let i = values.length - 1; i >= 0; i--) if (values[i] !== null) return values[i] as number;
    return null;
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-ink-700 dark:text-paper-300">
        {series.map((s) => {
          const last = lastOf(s.values);
          return (
            <span key={s.name} className="inline-flex items-center gap-1.5">
              <svg width="18" height="6" aria-hidden="true">
                <line x1="0" x2="18" y1="3" y2="3" stroke={s.color} strokeWidth="2.5" strokeDasharray={s.dashed ? '5 3' : undefined} />
              </svg>
              {s.name}
              {last !== null && <strong className="tabular-nums text-ink-900 dark:text-paper-100">{fmt(last)}</strong>}
            </span>
          );
        })}
      </div>
      <div
        ref={ref}
        className="relative w-full select-none touch-pan-y"
        onMouseMove={(e) => move(e.clientX)}
        onMouseLeave={() => setHover(null)}
        onTouchStart={(e) => move(e.touches[0].clientX)}
        onTouchMove={(e) => move(e.touches[0].clientX)}
        onTouchEnd={() => setHover(null)}
      >
        <svg width={width} height={h} role="img" aria-label={ariaLabel} className="block">
          {ticks.map((v) => (
            <g key={v}>
              <line x1={m.left} x2={width - m.right} y1={y(v)} y2={y(v)} className={mode === 'growth' && v === 0 ? 'stroke-ink-400 dark:stroke-ink-500' : 'stroke-paper-200 dark:stroke-ink-800'} />
              <text x={m.left - 6} y={y(v) + 3.5} textAnchor="end" fontSize={10.5} className="fill-ink-500 dark:fill-ink-400 tabular-nums">
                {formatNum(v, lang, tickDigits)}%
              </text>
            </g>
          ))}
          {xTicks.map((t, k) => (
            <text key={t} x={m.left + (innerW * k) / (xCount - 1)} y={h - 6} textAnchor={k === 0 ? 'start' : k === xCount - 1 ? 'end' : 'middle'} fontSize={10.5} className="fill-ink-500 dark:fill-ink-400">
              {xText(t)}
            </text>
          ))}
          {series.map((s) => (
            <path key={s.name} d={path(s.values)} fill="none" stroke={s.color} strokeWidth={s.dashed ? 1.8 : 2} strokeDasharray={s.dashed ? '5 4' : undefined} strokeLinejoin="round" strokeLinecap="round" />
          ))}
          {hover !== null && (
            <g>
              <line x1={x(hover)} x2={x(hover)} y1={m.top} y2={m.top + innerH} className="stroke-ink-400" strokeDasharray="3 3" />
              {series.map((s) => {
                const v = s.values[hover];
                return v === null ? null : <circle key={s.name} cx={x(hover)} cy={y(v)} r={4} fill={s.color} stroke="#fff" strokeWidth={1.5} />;
              })}
            </g>
          )}
        </svg>
        {hover !== null && (
          <div
            className="pointer-events-none absolute top-1 z-10 -translate-x-1/2 rounded-lg border border-paper-300 dark:border-ink-700 bg-white/95 dark:bg-ink-950/95 px-2.5 py-1.5 text-[11px] shadow-sm"
            style={{ left: Math.min(Math.max(x(hover), 105), width - 105) }}
          >
            <div className="font-bold text-ink-900 dark:text-paper-100 mb-0.5">{formatDay(dates[hover], lang)}</div>
            {series.map((s) => {
              const v = s.values[hover];
              return (
                <div key={s.name} className="flex items-center gap-1.5 whitespace-nowrap tabular-nums">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: s.color }} />
                  <span className="text-ink-500 dark:text-ink-400">{s.name}</span>
                  <strong className="ml-auto pl-2">{v === null ? '—' : fmt(v)}</strong>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export interface DivergingRow {
  id: string;
  label: string;
  note?: string;
  value: number;
}
/** Horizontal bars around zero: gains to the right, losses to the left. */
export const DivergingBars: React.FC<{ rows: DivergingRow[]; lang: FundsLang }> = ({ rows, lang }) => {
  if (!rows.length) return null;
  const hi = Math.max(0, ...rows.map((r) => r.value));
  const lo = Math.min(0, ...rows.map((r) => r.value));
  const span = hi - lo || 1;
  const zero = (-lo / span) * 100;
  return (
    <ul className="space-y-2">
      {rows.map((r) => {
        const w = (Math.abs(r.value) / span) * 100;
        const up = r.value >= 0;
        return (
          <li key={r.id} className="grid grid-cols-[minmax(0,8.5rem)_1fr_3.9rem] sm:grid-cols-[13rem_1fr_4.5rem] items-center gap-2 sm:gap-3">
            <span className="min-w-0">
              <span className="block text-xs font-semibold leading-snug text-ink-900 dark:text-paper-100">{r.label}</span>
              {r.note ? <span className="block text-[10px] text-ink-500 dark:text-ink-400">{r.note}</span> : null}
            </span>
            <span className="relative h-5" title={`${r.label}: ${formatGrowth(r.value, lang)}`}>
              <span className="absolute inset-y-0 w-px bg-ink-400/60" style={{ left: `${zero}%` }} />
              <span
                className={`absolute inset-y-0.5 ${up ? 'rounded-r bg-emerald-600 dark:bg-emerald-500' : 'rounded-l bg-rose-500'}`}
                style={up ? { left: `${zero}%`, width: `${Math.max(w, 0.5)}%` } : { right: `${100 - zero}%`, width: `${Math.max(w, 0.5)}%` }}
              />
            </span>
            <span className={`text-right text-xs font-bold tabular-nums ${growthTone(r.value)}`}>{formatGrowth(r.value, lang)}</span>
          </li>
        );
      })}
    </ul>
  );
};

export interface RangeRow {
  id: string;
  label: string;
  note?: string;
  lo: number;
  hi: number;
}
/** Low-to-high bands on one shared % axis, with optional reference line. */
export const RangeBands: React.FC<{ rows: RangeRow[]; lang: FundsLang; refLine?: { value: number; label: string } }> = ({ rows, lang, refLine }) => {
  if (!rows.length) return null;
  const min = Math.floor(Math.min(refLine?.value ?? Infinity, ...rows.map((r) => r.lo)) - 0.5);
  const max = Math.ceil(Math.max(refLine?.value ?? 0, ...rows.map((r) => r.hi)));
  const pos = (v: number) => ((v - min) / (max - min)) * 100;
  return (
    <div className="space-y-2">
      <ul className="space-y-2">
        {rows.map((r) => (
          <li key={r.id} className="grid grid-cols-[4.2rem_1fr_6.2rem] sm:grid-cols-[8rem_1fr_7rem] items-center gap-2 sm:gap-3">
            <span>
              <span className="block text-xs font-semibold text-ink-900 dark:text-paper-100">{r.label}</span>
              {r.note ? <span className="block text-[10px] text-ink-500 dark:text-ink-400">{r.note}</span> : null}
            </span>
            <span className="relative h-5 rounded bg-paper-100 dark:bg-ink-950" title={`${r.label}: ${formatNum(r.lo, lang, 1)}–${formatNum(r.hi, lang, 1)}%`}>
              <span className="absolute inset-y-1 rounded bg-[#146EBE]" style={{ left: `${pos(r.lo)}%`, width: `${Math.max(1.5, pos(r.hi) - pos(r.lo))}%` }} />
              {refLine ? <span className="absolute inset-y-0 w-0.5 bg-[#D97706]" style={{ left: `${pos(refLine.value)}%` }} /> : null}
            </span>
            <span className="text-right text-xs font-bold tabular-nums text-ink-900 dark:text-paper-100">
              {formatNum(r.lo, lang, 1) === formatNum(r.hi, lang, 1) ? '' : `${formatNum(r.lo, lang, 1)}–`}
              {formatNum(r.hi, lang, 1)}%
            </span>
          </li>
        ))}
      </ul>
      {refLine ? (
        <p className="flex items-center gap-1.5 text-[11px] text-ink-500 dark:text-ink-400">
          <span className="inline-block h-3 w-0.5 bg-[#D97706]" />
          {refLine.label}
        </p>
      ) : null}
    </div>
  );
};

export const Sparkline: React.FC<{ values: number[] }> = ({ values }) => {
  if (values.length < 2) return <span className="text-ink-400">—</span>;
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const d = values.map((v, i) => `${i ? 'L' : 'M'}${((i / (values.length - 1)) * 70 + 1).toFixed(1)},${(21 - ((v - lo) / (hi - lo || 1)) * 18).toFixed(1)}`).join('');
  return (
    <svg width="72" height="24" aria-hidden="true" className="inline-block">
      <path d={d} fill="none" strokeWidth="1.6" strokeLinejoin="round" className={values[values.length - 1] >= values[0] ? 'stroke-emerald-600 dark:stroke-emerald-400' : 'stroke-rose-500'} />
    </svg>
  );
};
