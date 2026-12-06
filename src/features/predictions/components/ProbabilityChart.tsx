import React from 'react';
import { tx } from '../../../core/i18n/i18nService.ts';
import type { PredictionMarket } from '../predictionMarketService.ts';

export type ChartTimeframe = '1H' | '6H' | '1D' | '1W' | '1M' | 'ALL';

export const SemiGauge: React.FC<{ pct: number; isEn: boolean }> = ({ pct, isEn: _isEn }) => {
  const clamped = Math.max(1, Math.min(99, pct));
  const radius = 24;
  const circumference = Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;
  const stroke = clamped >= 60 ? '#10B981' : clamped <= 35 ? '#EF4444' : '#146EBE';

  return (
    <div className="flex flex-col items-center shrink-0">
      <svg width="60" height="36" viewBox="0 0 60 36" className="overflow-visible">
        <path
          d="M 6 32 A 24 24 0 0 1 54 32"
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
          className="text-paper-300 dark:text-ink-700"
        />
        <path
          d="M 6 32 A 24 24 0 0 1 54 32"
          fill="none"
          stroke={stroke}
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
        <text
          x="30"
          y="29"
          textAnchor="middle"
          className="fill-ink-950 dark:fill-paper-50 text-[12px] font-bold"
        >
          {clamped}%
        </text>
      </svg>
      <span className="text-[10px] font-medium text-ink-500 -mt-1">
        {tx({ vi: 'xác suất', en: 'chance', zh: '概率' })}
      </span>
    </div>
  );
};

export const ProbabilityHistoryChart: React.FC<{
  market: PredictionMarket;
  timeframe: ChartTimeframe;
  onTimeframeChange: (tf: ChartTimeframe) => void;
  isEn: boolean;
}> = ({ market, timeframe, onTimeframeChange, isEn }) => {
  const tfSliceMap: Record<ChartTimeframe, number> = {
    '1H': 4,
    '6H': 6,
    '1D': 8,
    '1W': 10,
    '1M': 11,
    ALL: 12,
  };
  const take = tfSliceMap[timeframe];
  const width = 640;
  const height = 210;
  const padX = 28;
  const padY = 20;

  return (
    <div className="rounded-xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-3">
          {market.outcomes.map((o) => (
            <div key={o.id} className="inline-flex items-center gap-1.5 text-xs font-semibold">
              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: o.color }} />
              <span className="text-ink-700 dark:text-paper-200">{isEn ? o.labelEn : o.labelVi}</span>
              <span className="font-bold text-ink-950 dark:text-paper-50">{o.yesPct}%</span>
            </div>
          ))}
        </div>

        <div className="inline-flex items-center rounded-lg bg-paper-100 dark:bg-ink-800 p-0.5 text-[11px] font-bold">
          {(['1H', '6H', '1D', '1W', '1M', 'ALL'] as ChartTimeframe[]).map((tf) => (
            <button
              key={tf}
              type="button"
              onClick={() => onTimeframeChange(tf)}
              className={`px-2 py-1 rounded-md transition-colors ${
                timeframe === tf
                  ? 'bg-paper-50 dark:bg-ink-700 text-[#146EBE] dark:text-sky-300 shadow-xs'
                  : 'text-ink-500 hover:text-ink-900 dark:hover:text-paper-100'
              }`}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      <div className="w-full overflow-hidden">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-48">
          {[0, 25, 50, 75, 100].map((pct) => {
            const y = padY + ((100 - pct) / 100) * (height - padY * 2);
            return (
              <g key={pct}>
                <line
                  x1={padX}
                  x2={width - 10}
                  y1={y}
                  y2={y}
                  stroke="currentColor"
                  strokeDasharray="3 3"
                  className="text-paper-300 dark:text-ink-800"
                />
                <text x={4} y={y + 4} className="fill-ink-400 text-[10px] font-medium">
                  {pct}%
                </text>
              </g>
            );
          })}

          {market.outcomes.map((o) => {
            const pts = o.history.slice(-take);
            const stepX = (width - padX - 16) / Math.max(1, pts.length - 1);
            const pathD = pts
              .map((val, idx) => {
                const x = padX + idx * stepX;
                const y = padY + ((100 - val) / 100) * (height - padY * 2);
                return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
              })
              .join(' ');
            const lastX = padX + (pts.length - 1) * stepX;
            const lastY = padY + ((100 - pts[pts.length - 1]) / 100) * (height - padY * 2);
            return (
              <g key={o.id}>
                <path d={pathD} fill="none" stroke={o.color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx={lastX} cy={lastY} r="4" fill={o.color} />
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex items-center justify-between text-[11px] text-ink-500 pt-1 border-t border-paper-200 dark:border-ink-800">
        <span>
          {tx({ vi: 'Nguồn đối chiếu', en: 'Source', zh: '来源' })}: <strong>{market.resolutionSourceLabel}</strong>
        </span>
        <span>
          {tx({ vi: 'Thanh khoản AMM Testnet', en: 'AMM Testnet Pool Liquidity', zh: 'AMM 测试网池流动性' })}:{' '}
          <strong>{market.liquidityVne.toLocaleString()} VNE</strong>
        </span>
      </div>
    </div>
  );
};
