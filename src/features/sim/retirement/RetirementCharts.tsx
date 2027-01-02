/**
 * Hai biểu đồ SVG trực quan cho Phòng Mô phỏng Quyết định Nghỉ hưu Tối ưu:
 * 1. OptimizationCurveChart: Đường cong tối ưu hóa theo tuổi dừng làm việc (E[NPV] / Hữu dụng).
 * 2. LongevityBreakEvenChart: Biểu đồ lũy kế dòng tiền theo tuổi thọ (50–95 tuổi) & Điểm hòa vốn.
 */
import React from 'react';
import { tx } from '../../../core/i18n/i18nService.ts';
import type { AgeCurvePoint, OptimizeObjective, StrategyEval } from './retirementEngine.ts';

const SERIES_COLORS = ['#0284C7', '#059669', '#D97706', '#DC2626'];

export function fmtAgeMonths(months: number): string {
  const y = Math.floor(months / 12);
  const m = Math.round(months % 12);
  if (m === 0) return tx({ vi: `${y} tuổi`, en: `Age ${y}`, zh: `${y} 岁` });
  return tx({ vi: `${y}t ${m}th`, en: `${y}y ${m}m`, zh: `${y}岁${m}月` });
}

export function fmtVndShort(v: number): string {
  const abs = Math.abs(v);
  const sign = v < 0 ? '−' : '';
  if (abs >= 1e9) {
    return `${sign}${(abs / 1e9).toFixed(2)} ${tx({ vi: 'tỷ', en: 'B', zh: '十亿' })}`;
  }
  if (abs >= 1e6) {
    return `${sign}${(abs / 1e6).toFixed(1)} ${tx({ vi: 'tr', en: 'M', zh: '百万' })}`;
  }
  return `${sign}${Math.round(abs / 1e3)}k`;
}

export const OptimizationCurveChart: React.FC<{
  points: AgeCurvePoint[];
  objective: OptimizeObjective;
  statutoryAgeYears: number;
  optimalAgeYears: number;
}> = ({ points, objective, statutoryAgeYears, optimalAgeYears }) => {
  if (points.length < 2) return null;

  const W = 640;
  const H = 250;
  const pad = { top: 24, right: 20, bottom: 34, left: 66 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const getVal = (p: AgeCurvePoint) =>
    objective === 'npv_ss' ? p.npvSocialSecurity : objective === 'npv_total' ? p.npvTotal : p.utilityScore;

  const xs = points.map((p) => p.ageYears);
  const ys = points.map(getVal);
  const xMin = Math.min(...xs);
  const xMax = Math.max(...xs);
  const yMinRaw = Math.min(...ys);
  const yMaxRaw = Math.max(...ys);
  const ySpan = Math.max(1e6, yMaxRaw - yMinRaw);
  const yMin = yMinRaw - ySpan * 0.1;
  const yMax = yMaxRaw + ySpan * 0.12;

  const sx = (x: number) => pad.left + ((x - xMin) / Math.max(0.5, xMax - xMin)) * plotW;
  const sy = (y: number) => pad.top + (1 - (y - yMin) / Math.max(1, yMax - yMin)) * plotH;

  const pathD = points
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${sx(p.ageYears).toFixed(1)} ${sy(getVal(p)).toFixed(1)}`)
    .join(' ');
  const areaD = `${pathD} L ${sx(xs[xs.length - 1]).toFixed(1)} ${(pad.top + plotH).toFixed(1)} L ${sx(xs[0]).toFixed(1)} ${(pad.top + plotH).toFixed(1)} Z`;

  const optPoint = points.reduce((best, p) => (getVal(p) > getVal(best) ? p : best), points[0]);
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => yMin + t * (yMax - yMin));
  const xTicks: number[] = [];
  const stepX = xMax - xMin > 16 ? 4 : 2;
  for (let x = Math.ceil(xMin); x <= Math.floor(xMax); x += stepX) {
    xTicks.push(x);
  }

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-auto min-w-[420px] select-none"
        role="img"
        aria-label={tx({
          vi: 'Đường cong tối ưu hóa tuổi nghỉ hưu',
          en: 'Retirement age optimization curve',
          zh: '退休年龄优化曲线',
        })}
      >
        <defs>
          <linearGradient id="retireOptArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0284C7" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#0284C7" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Gridlines & Y labels */}
        {yTicks.map((yv, i) => {
          const py = sy(yv);
          return (
            <g key={i}>
              <line x1={pad.left} x2={W - pad.right} y1={py} y2={py} stroke="#E2E8F0" strokeDasharray="3 3" />
              <text x={pad.left - 8} y={py + 4} textAnchor="end" fontSize="10.5" fill="#64748B">
                {fmtVndShort(yv)}
              </text>
            </g>
          );
        })}

        {/* X ticks */}
        {xTicks.map((xv) => (
          <text key={xv} x={sx(xv)} y={H - 10} textAnchor="middle" fontSize="10.5" fill="#64748B">
            {xv}
          </text>
        ))}

        {/* Statutory retirement marker */}
        {statutoryAgeYears >= xMin && statutoryAgeYears <= xMax && (
          <g>
            <line
              x1={sx(statutoryAgeYears)}
              x2={sx(statutoryAgeYears)}
              y1={pad.top}
              y2={pad.top + plotH}
              stroke="#64748B"
              strokeWidth="1.2"
              strokeDasharray="4 4"
            />
            <text
              x={sx(statutoryAgeYears)}
              y={pad.top - 7}
              textAnchor="middle"
              fontSize="10"
              fontWeight="600"
              fill="#475569"
            >
              {tx({ vi: 'Tuổi luật định', en: 'Statutory age', zh: '法定年龄' })} ({statutoryAgeYears.toFixed(1)})
            </text>
          </g>
        )}

        {/* Area & Line */}
        <path d={areaD} fill="url(#retireOptArea)" />
        <path d={pathD} fill="none" stroke="#0284C7" strokeWidth="2.5" strokeLinejoin="round" />

        {/* Optimal Peak Marker */}
        <g>
          <line
            x1={sx(optimalAgeYears)}
            x2={sx(optimalAgeYears)}
            y1={sy(getVal(optPoint))}
            y2={pad.top + plotH}
            stroke="#059669"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />
          <circle cx={sx(optimalAgeYears)} cy={sy(getVal(optPoint))} r="5.5" fill="#059669" stroke="#FFFFFF" strokeWidth="2" />
          <text
            x={Math.min(W - 75, Math.max(pad.left + 55, sx(optimalAgeYears)))}
            y={Math.max(pad.top + 14, sy(getVal(optPoint)) - 10)}
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fill="#047857"
          >
            ★ {tx({ vi: 'Tối ưu', en: 'Optimal', zh: '最优' })}: {optimalAgeYears.toFixed(1)}
          </text>
        </g>
      </svg>
    </div>
  );
};

export const LongevityBreakEvenChart: React.FC<{
  strategies: StrategyEval[];
  breakEvenAge: number | null;
  lifeExpectancy: number;
}> = ({ strategies, breakEvenAge, lifeExpectancy }) => {
  if (strategies.length === 0) return null;

  const W = 640;
  const H = 250;
  const pad = { top: 24, right: 20, bottom: 34, left: 66 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const xMin = 50;
  const xMax = 95;
  const allVals = strategies.flatMap((s) => s.cumulativeByAge.map((p) => p.cumulative));
  const yMin = Math.min(0, ...allVals);
  const yMax = Math.max(1e6, ...allVals) * 1.08;

  const sx = (age: number) => pad.left + ((age - xMin) / (xMax - xMin)) * plotW;
  const sy = (val: number) => pad.top + (1 - (val - yMin) / Math.max(1, yMax - yMin)) * plotH;

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => yMin + t * (yMax - yMin));
  const xTicks = [50, 55, 60, 65, 70, 75, 80, 85, 90, 95];

  return (
    <div className="space-y-2.5">
      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto min-w-[420px] select-none"
          role="img"
          aria-label={tx({
            vi: 'Biểu đồ lũy kế dòng tiền theo tuổi thọ và điểm hòa vốn',
            en: 'Cumulative cash flow by longevity and break-even age',
            zh: '按寿命累计现金流与盈亏平衡年龄图',
          })}
        >
          {yTicks.map((yv, i) => {
            const py = sy(yv);
            return (
              <g key={i}>
                <line x1={pad.left} x2={W - pad.right} y1={py} y2={py} stroke="#E2E8F0" strokeDasharray="3 3" />
                <text x={pad.left - 8} y={py + 4} textAnchor="end" fontSize="10.5" fill="#64748B">
                  {fmtVndShort(yv)}
                </text>
              </g>
            );
          })}

          {xTicks.map((age) => (
            <text key={age} x={sx(age)} y={H - 10} textAnchor="middle" fontSize="10.5" fill="#64748B">
              {age}
            </text>
          ))}

          {/* Expected life expectancy marker */}
          {lifeExpectancy >= xMin && lifeExpectancy <= xMax && (
            <g>
              <line
                x1={sx(lifeExpectancy)}
                x2={sx(lifeExpectancy)}
                y1={pad.top}
                y2={pad.top + plotH}
                stroke="#94A3B8"
                strokeDasharray="3 3"
              />
              <text x={sx(lifeExpectancy)} y={pad.top - 7} textAnchor="middle" fontSize="10" fill="#64748B">
                {tx({ vi: 'Kỳ vọng thọ', en: 'Life exp.', zh: '预期寿命' })} ({lifeExpectancy})
              </text>
            </g>
          )}

          {/* Break-even crossover marker */}
          {breakEvenAge !== null && breakEvenAge >= xMin && breakEvenAge <= xMax && (
            <g>
              <line
                x1={sx(breakEvenAge)}
                x2={sx(breakEvenAge)}
                y1={pad.top}
                y2={pad.top + plotH}
                stroke="#D97706"
                strokeWidth="1.6"
                strokeDasharray="5 3"
              />
              <text
                x={sx(breakEvenAge)}
                y={pad.top + 13}
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="700"
                fill="#B45309"
              >
                {tx({ vi: 'Hòa vốn', en: 'Break-even', zh: '盈亏平衡' })}: {breakEvenAge}
              </text>
            </g>
          )}

          {/* Strategy cumulative curves */}
          {strategies.map((strat, idx) => {
            const color = SERIES_COLORS[idx % SERIES_COLORS.length];
            const d = strat.cumulativeByAge
              .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${sx(pt.age).toFixed(1)} ${sy(pt.cumulative).toFixed(1)}`)
              .join(' ');
            return (
              <path
                key={strat.strategyId}
                d={d}
                fill="none"
                stroke={color}
                strokeWidth={idx === 0 ? '2.8' : '2'}
                strokeDasharray={idx >= 2 ? '5 3' : undefined}
              />
            );
          })}
        </svg>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs">
        {strategies.map((strat, idx) => (
          <div key={strat.strategyId} className="inline-flex items-center gap-1.5 text-ink-700">
            <span
              className="w-3 h-1.5 rounded-full inline-block shrink-0"
              style={{ backgroundColor: SERIES_COLORS[idx % SERIES_COLORS.length] }}
            />
            <span className={idx === 0 ? 'font-semibold text-ink-950' : ''}>
              {tx(strat.label)} ({fmtAgeMonths(strat.stopAgeMonths)})
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
