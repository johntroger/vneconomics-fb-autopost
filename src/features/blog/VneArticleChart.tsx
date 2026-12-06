import React, { useMemo, useState } from 'react';
import { BarChart3, Table2 } from 'lucide-react';
import type { LocalizedArticleChartSpec } from '../../core/types/index.ts';
import { useTranslation } from '../../core/i18n/index.ts';
import { tx } from '../../core/i18n/i18nService.ts';

const PALETTE = ['#146EBE', '#0F766E', '#D97706', '#DC2626', '#7C3AED', '#0284C7'];

function formatChartNumber(val: number | null | undefined, lang: string): string {
  if (val === null || val === undefined || !Number.isFinite(val)) return '—';
  const locale = lang === 'vi' ? 'vi-VN' : lang === 'zh' ? 'zh-CN' : 'en-US';
  const abs = Math.abs(val);
  const maxFrac = abs >= 100 ? 1 : 2;
  return new Intl.NumberFormat(locale, { maximumFractionDigits: maxFrac }).format(val);
}

function niceDomain(values: Array<number | null>, includeZero: boolean): [number, number] {
  const nums = values.filter((v): v is number => typeof v === 'number' && Number.isFinite(v));
  if (nums.length === 0) return [0, 10];
  let min = Math.min(...nums);
  let max = Math.max(...nums);
  if (includeZero) {
    min = Math.min(0, min);
    max = Math.max(0, max);
  }
  if (min === max) {
    return min === 0 ? [0, 10] : [min * 0.9, max * 1.1];
  }
  const pad = (max - min) * 0.12;
  return [includeZero && min >= 0 ? 0 : min - pad, max + pad];
}

export const VneArticleChart: React.FC<{ chart: LocalizedArticleChartSpec }> = ({ chart }) => {
  const { lang } = useTranslation();
  const [viewMode, setViewMode] = useState<'chart' | 'table'>('chart');
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const labels = chart.x_labels || [];
  const series = chart.series || [];
  const n = labels.length;

  const hasRightAxis = useMemo(
    () => series.some((s) => s.axis === 'right') && series.some((s) => s.axis !== 'right'),
    [series],
  );

  const leftValues = useMemo(() => {
    const vals: Array<number | null> = [];
    for (const s of series) {
      if (!hasRightAxis || s.axis !== 'right') {
        vals.push(...s.values);
      }
    }
    if (chart.reference_line) vals.push(chart.reference_line.value);
    return vals;
  }, [series, hasRightAxis, chart.reference_line]);

  const rightValues = useMemo(() => {
    if (!hasRightAxis) return [];
    const vals: Array<number | null> = [];
    for (const s of series) {
      if (s.axis === 'right') vals.push(...s.values);
    }
    return vals;
  }, [series, hasRightAxis]);

  const isStacked = chart.type === 'stacked_bar';
  const stackedTotals = useMemo(() => {
    if (!isStacked) return [];
    return labels.map((_, idx) =>
      series.reduce((sum, s) => sum + (typeof s.values[idx] === 'number' ? Number(s.values[idx]) : 0), 0),
    );
  }, [isStacked, labels, series]);

  const includeZero = chart.type !== 'line' && chart.type !== 'area';
  const [leftMin, leftMax] = useMemo(
    () => niceDomain(isStacked ? stackedTotals : leftValues, includeZero),
    [isStacked, stackedTotals, leftValues, includeZero],
  );
  const [rightMin, rightMax] = useMemo(
    () => niceDomain(rightValues, false),
    [rightValues],
  );

  const renderSvgChart = () => {
    if (n === 0 || series.length === 0) return null;

    if (chart.type === 'donut') {
      const s = series[0];
      const items = labels.map((lbl, idx) => ({
        label: lbl,
        value: Math.max(0, Number(s.values[idx] ?? 0)),
        color: PALETTE[idx % PALETTE.length],
      }));
      const total = items.reduce((acc, it) => acc + it.value, 0) || 1;
      const cx = 120;
      const cy = 110;
      const r = 74;
      const ir = 44;
      let startAngle = -Math.PI / 2;

      return (
        <div className="flex flex-col sm:flex-row items-center justify-center gap-6 py-2">
          <svg viewBox="0 0 240 220" className="w-56 h-52 shrink-0" role="img" aria-label={chart.title}>
            {items.map((it, idx) => {
              const angle = (it.value / total) * Math.PI * 2;
              const endAngle = startAngle + angle;
              const largeArc = angle > Math.PI ? 1 : 0;
              const x1 = cx + r * Math.cos(startAngle);
              const y1 = cy + r * Math.sin(startAngle);
              const x2 = cx + r * Math.cos(endAngle);
              const y2 = cy + r * Math.sin(endAngle);
              const ix1 = cx + ir * Math.cos(endAngle);
              const iy1 = cy + ir * Math.sin(endAngle);
              const ix2 = cx + ir * Math.cos(startAngle);
              const iy2 = cy + ir * Math.sin(startAngle);
              const d = [
                `M ${x1} ${y1}`,
                `A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2}`,
                `L ${ix1} ${iy1}`,
                `A ${ir} ${ir} 0 ${largeArc} 0 ${ix2} ${iy2}`,
                'Z',
              ].join(' ');
              startAngle = endAngle;
              return (
                <path
                  key={it.label}
                  d={d}
                  fill={it.color}
                  opacity={hoverIdx === null || hoverIdx === idx ? 0.92 : 0.45}
                  onMouseEnter={() => setHoverIdx(idx)}
                  onMouseLeave={() => setHoverIdx(null)}
                  className="transition-opacity cursor-pointer"
                />
              );
            })}
            <text x={cx} y={cy - 4} textAnchor="middle" className="fill-ink-950 dark:fill-paper-50 text-xs font-bold">
              {hoverIdx !== null ? formatChartNumber(items[hoverIdx]?.value, lang) : formatChartNumber(total, lang)}
            </text>
            <text x={cx} y={cy + 13} textAnchor="middle" className="fill-ink-500 text-[10px]">
              {hoverIdx !== null ? items[hoverIdx]?.label : chart.unit}
            </text>
          </svg>
          <div className="grid grid-cols-1 gap-2 text-xs min-w-[190px]">
            {items.map((it, idx) => (
              <div
                key={it.label}
                onMouseEnter={() => setHoverIdx(idx)}
                onMouseLeave={() => setHoverIdx(null)}
                className="flex items-center justify-between gap-4 px-2 py-1 rounded-md hover:bg-paper-200/70 dark:hover:bg-ink-800/70 cursor-pointer"
              >
                <span className="inline-flex items-center gap-2 text-ink-800 dark:text-paper-200">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: it.color }} />
                  {it.label}
                </span>
                <span className="font-mono font-semibold tabular-nums text-ink-950 dark:text-paper-50">
                  {formatChartNumber(it.value, lang)} ({((it.value / total) * 100).toFixed(1)}%)
                </span>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (chart.type === 'horizontal_bar') {
      const s = series[0];
      const maxVal = Math.max(1, ...s.values.map((v) => Math.abs(Number(v ?? 0))));
      return (
        <div className="space-y-2.5 py-2">
          {labels.map((lbl, idx) => {
            const raw = Number(s.values[idx] ?? 0);
            const pct = Math.min(100, Math.max(2, (Math.abs(raw) / maxVal) * 100));
            return (
              <div key={lbl} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-ink-800 dark:text-paper-200 truncate pr-3">{lbl}</span>
                  <span className="font-mono font-bold tabular-nums text-ink-950 dark:text-paper-50 shrink-0">
                    {formatChartNumber(raw, lang)} {chart.unit}
                  </span>
                </div>
                <div className="h-3 rounded-full bg-paper-200 dark:bg-ink-800 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${pct}%`, backgroundColor: PALETTE[idx % PALETTE.length] }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      );
    }

    // Standard Cartesian SVG (line, area, bar, grouped_bar, stacked_bar, combo)
    const W = 680;
    const H = 290;
    const padL = 52;
    const padR = hasRightAxis ? 52 : 20;
    const padT = 22;
    const padB = 40;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const yLeft = (v: number) => padT + ((leftMax - v) / (leftMax - leftMin)) * plotH;
    const yRight = (v: number) => padT + ((rightMax - v) / (rightMax - rightMin)) * plotH;
    const xCenter = (i: number) =>
      n === 1 ? padL + plotW / 2 : padL + ((i + 0.5) / n) * plotW;
    const slotW = plotW / Math.max(1, n);

    const barSeries = series.filter((s) =>
      chart.type === 'bar' || chart.type === 'grouped_bar' || chart.type === 'stacked_bar'
        ? s.style !== 'line'
        : chart.type === 'combo' && (s.style === 'bar' || (!s.style && series.indexOf(s) === 0)),
    );
    const lineSeries = series.filter((s) => !barSeries.includes(s));

    const ticks = [0, 0.25, 0.5, 0.75, 1];

    return (
      <div className="relative">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto overflow-visible" role="img" aria-label={chart.title}>
          {/* Horizontal grid lines + Left Y labels */}
          {ticks.map((t) => {
            const val = leftMin + (leftMax - leftMin) * (1 - t);
            const y = padT + plotH * t;
            return (
              <g key={t}>
                <line
                  x1={padL}
                  y1={y}
                  x2={W - padR}
                  y2={y}
                  stroke="currentColor"
                  className="text-paper-300 dark:text-ink-800"
                  strokeDasharray="3 3"
                />
                <text
                  x={padL - 8}
                  y={y + 3}
                  textAnchor="end"
                  className="fill-ink-500 text-[10px] font-mono tabular-nums"
                >
                  {formatChartNumber(val, lang)}
                </text>
                {hasRightAxis && (
                  <text
                    x={W - padR + 8}
                    y={y + 3}
                    textAnchor="start"
                    className="fill-ink-500 text-[10px] font-mono tabular-nums"
                  >
                    {formatChartNumber(rightMin + (rightMax - rightMin) * (1 - t), lang)}
                  </text>
                )}
              </g>
            );
          })}

          {/* Reference Line */}
          {chart.reference_line && (
            <g>
              <line
                x1={padL}
                y1={yLeft(chart.reference_line.value)}
                x2={W - padR}
                y2={yLeft(chart.reference_line.value)}
                stroke="#DC2626"
                strokeWidth="1.5"
                strokeDasharray="5 4"
              />
              <text
                x={W - padR - 4}
                y={yLeft(chart.reference_line.value) - 5}
                textAnchor="end"
                className="fill-red-600 dark:fill-red-400 text-[10px] font-bold"
              >
                {chart.reference_line.label}
              </text>
            </g>
          )}

          {/* Bars */}
          {barSeries.length > 0 &&
            labels.map((_, i) => {
              if (isStacked) {
                let accY = yLeft(0);
                return barSeries.map((s) => {
                  const sIdx = series.indexOf(s);
                  const val = s.values[i];
                  if (val === null || val === undefined) return null;
                  const topY = yLeft(val);
                  const barH = Math.max(1, yLeft(0) - topY);
                  accY -= barH;
                  const bw = Math.min(36, slotW * 0.56);
                  return (
                    <rect
                      key={`${sIdx}-${i}`}
                      x={xCenter(i) - bw / 2}
                      y={accY}
                      width={bw}
                      height={barH}
                      rx={2}
                      fill={PALETTE[sIdx % PALETTE.length]}
                      opacity={hoverIdx === null || hoverIdx === i ? 0.88 : 0.45}
                    />
                  );
                });
              }

              const groupW = Math.min(48, slotW * 0.68);
              const bw = Math.max(6, groupW / barSeries.length - 2);
              const startX = xCenter(i) - groupW / 2;
              return barSeries.map((s, bi) => {
                const sIdx = series.indexOf(s);
                const val = s.values[i];
                if (val === null || val === undefined) return null;
                const yFn = s.axis === 'right' && hasRightAxis ? yRight : yLeft;
                const zeroY = yFn(0);
                const valY = yFn(val);
                const y = Math.min(zeroY, valY);
                const h = Math.max(2, Math.abs(zeroY - valY));
                return (
                  <rect
                    key={`${sIdx}-${i}`}
                    x={startX + bi * (bw + 2)}
                    y={y}
                    width={bw}
                    height={h}
                    rx={2}
                    fill={PALETTE[sIdx % PALETTE.length]}
                    opacity={hoverIdx === null || hoverIdx === i ? 0.88 : 0.45}
                  />
                );
              });
            })}

          {/* Lines & Area */}
          {lineSeries.map((s) => {
            const sIdx = series.indexOf(s);
            const color = PALETTE[sIdx % PALETTE.length];
            const yFn = s.axis === 'right' && hasRightAxis ? yRight : yLeft;
            const pts: Array<{ x: number; y: number; val: number; i: number }> = [];
            s.values.forEach((v, i) => {
              if (typeof v === 'number' && Number.isFinite(v)) {
                pts.push({ x: xCenter(i), y: yFn(v), val: v, i });
              }
            });
            if (pts.length === 0) return null;
            const pathD = pts.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
            const areaD =
              chart.type === 'area' && pts.length > 1
                ? `${pathD} L ${pts[pts.length - 1].x} ${padT + plotH} L ${pts[0].x} ${padT + plotH} Z`
                : '';

            return (
              <g key={sIdx}>
                {areaD && <path d={areaD} fill={color} opacity={0.14} />}
                <path d={pathD} fill="none" stroke={color} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
                {pts.map((p) => (
                  <circle
                    key={p.i}
                    cx={p.x}
                    cy={p.y}
                    r={hoverIdx === p.i ? 5 : 3.5}
                    fill={color}
                    stroke="#ffffff"
                    strokeWidth={1.5}
                  />
                ))}
              </g>
            );
          })}

          {/* X Axis Labels + Interactive Hover Columns */}
          {labels.map((lbl, i) => (
            <g key={lbl}>
              <text
                x={xCenter(i)}
                y={H - 12}
                textAnchor="middle"
                className={`text-[10px] font-medium ${hoverIdx === i ? 'fill-[#146EBE] font-bold' : 'fill-ink-500'}`}
              >
                {lbl}
              </text>
              <rect
                x={padL + i * slotW}
                y={padT}
                width={slotW}
                height={plotH}
                fill="transparent"
                onMouseEnter={() => setHoverIdx(i)}
                onMouseLeave={() => setHoverIdx(null)}
                className="cursor-crosshair"
              />
            </g>
          ))}
        </svg>

        {hoverIdx !== null && labels[hoverIdx] !== undefined && (
          <div className="mt-2 px-3 py-2 rounded-lg bg-paper-100 dark:bg-ink-950 border border-paper-300 dark:border-ink-800 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
            <span className="font-bold text-ink-950 dark:text-paper-50">{labels[hoverIdx]}:</span>
            {series.map((s, sIdx) => (
              <span key={s.name} className="inline-flex items-center gap-1.5 text-ink-700 dark:text-ink-300">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: PALETTE[sIdx % PALETTE.length] }} />
                <span>{s.name}:</span>
                <strong className="font-mono tabular-nums text-ink-950 dark:text-paper-50">
                  {formatChartNumber(s.values[hoverIdx], lang)}
                </strong>
              </span>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <figure className="my-6 rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-950/70 p-4 sm:p-5 space-y-3 not-prose">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-0.5 max-w-2xl">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#146EBE] dark:text-sky-400">
            {chart.unit}
          </div>
          <h3 className="font-serif text-base sm:text-lg font-bold text-ink-950 dark:text-paper-50 leading-snug">
            {chart.title}
          </h3>
          {chart.subtitle && (
            <p className="text-xs text-ink-600 dark:text-ink-400">{chart.subtitle}</p>
          )}
        </div>

        <div className="inline-flex rounded-lg border border-paper-300 dark:border-ink-700 bg-paper-100 dark:bg-ink-900 p-0.5 text-[11px] font-semibold shrink-0">
          <button
            type="button"
            onClick={() => setViewMode('chart')}
            className={`px-2.5 py-1 rounded-md inline-flex items-center gap-1 transition-colors ${
              viewMode === 'chart' ? 'bg-[#146EBE] text-white' : 'text-ink-600 dark:text-ink-400'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            {tx({ vi: 'Biểu đồ', en: 'Chart', zh: '图表' })}
          </button>
          <button
            type="button"
            onClick={() => setViewMode('table')}
            className={`px-2.5 py-1 rounded-md inline-flex items-center gap-1 transition-colors ${
              viewMode === 'table' ? 'bg-[#146EBE] text-white' : 'text-ink-600 dark:text-ink-400'
            }`}
          >
            <Table2 className="w-3.5 h-3.5" />
            {tx({ vi: 'Bảng số liệu', en: 'Data Table', zh: '数据表' })}
          </button>
        </div>
      </div>

      {viewMode === 'chart' ? (
        <>
          {chart.type !== 'donut' && chart.type !== 'horizontal_bar' && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
              {series.map((s, sIdx) => (
                <span key={s.name} className="inline-flex items-center gap-1.5 text-ink-700 dark:text-ink-300">
                  <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: PALETTE[sIdx % PALETTE.length] }} />
                  <span>{s.name}</span>
                </span>
              ))}
            </div>
          )}
          {renderSvgChart()}
        </>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-paper-300 dark:border-ink-800 text-ink-500">
                <th className="py-2 pr-3 font-semibold">{chart.unit}</th>
                {labels.map((lbl) => (
                  <th key={lbl} className="py-2 px-2 font-semibold text-right tabular-nums">{lbl}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-paper-200 dark:divide-ink-800/70">
              {series.map((s) => (
                <tr key={s.name}>
                  <th scope="row" className="py-2 pr-3 font-semibold text-ink-900 dark:text-paper-100 whitespace-nowrap">
                    {s.name}
                  </th>
                  {s.values.map((v, idx) => (
                    <td key={idx} className="py-2 px-2 text-right font-mono tabular-nums text-ink-700 dark:text-ink-300">
                      {formatChartNumber(v, lang)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <figcaption className="pt-2 border-t border-paper-200 dark:border-ink-800/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-500">
        <span>
          {tx({ vi: 'Nguồn:', en: 'Source:', zh: '来源：' })} {chart.source}
        </span>
        <span className="font-mono tabular-nums">
          {tx({ vi: 'Chốt số liệu:', en: 'As of:', zh: '数据截止：' })} {chart.as_of}
        </span>
      </figcaption>
    </figure>
  );
};
