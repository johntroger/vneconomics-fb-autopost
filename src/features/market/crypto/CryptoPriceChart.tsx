import React, { useEffect, useMemo, useRef, useState } from 'react';
import { tx } from '../../../core/i18n/i18nService.ts';
import {
  type CryptoLang,
  type CryptoRange,
  type HistoryPoint,
  formatChartTime,
  formatCompactUsd,
  formatUsdPrice,
  formatVndPrice,
  nearestPoint,
  priceTicks,
} from './cryptoModel.ts';

interface Props {
  points: HistoryPoint[];
  range: CryptoRange;
  lang: CryptoLang;
  usdVnd: number;
  symbol: string;
}

const UP = '#059669';
const DOWN = '#E11D48';

function axisPrice(v: number): string {
  if (v >= 1000) return `$${Math.round(v).toLocaleString('en-US')}`;
  if (v >= 1) return `$${v.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
  return `$${Number(v.toPrecision(3))}`;
}

/** Area chart of closing prices with a volume strip and a hover/touch crosshair. */
export const CryptoPriceChart: React.FC<Props> = ({ points, range, lang, usdVnd, symbol }) => {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [width, setWidth] = useState(720);
  const [hoverT, setHoverT] = useState<number | null>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => setWidth(Math.max(280, Math.round(el.getBoundingClientRect().width)));
    update();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const narrow = width < 520;
  const height = narrow ? 260 : 320;
  const volH = narrow ? 34 : 44;
  const m = { top: 12, right: narrow ? 8 : 12, bottom: 24, left: narrow ? 52 : 70 };
  const innerW = width - m.left - m.right;
  const priceH = height - m.top - m.bottom - volH - 6;

  const domain = useMemo(() => {
    if (points.length < 2) return null;
    const cs = points.map((p) => p.c);
    const lo = Math.min(...cs);
    const hi = Math.max(...cs);
    const pad = Math.max((hi - lo) * 0.08, hi * 0.002);
    const maxV = Math.max(...points.map((p) => p.v || 0), 1);
    return { minT: points[0].t, maxT: points[points.length - 1].t, lo: lo - pad, hi: hi + pad, maxV };
  }, [points]);

  if (!domain) return null;
  const up = points[points.length - 1].c >= points[0].c;
  const color = up ? UP : DOWN;
  const gradId = `cg-${symbol}-${range}-${up ? 'u' : 'd'}`;

  const x = (t: number) => m.left + ((t - domain.minT) / Math.max(1, domain.maxT - domain.minT)) * innerW;
  const y = (v: number) => m.top + (1 - (v - domain.lo) / (domain.hi - domain.lo)) * priceH;
  const volTop = m.top + priceH + 6;

  const line = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(p.t).toFixed(1)},${y(p.c).toFixed(1)}`).join('');
  const area = `${line}L${x(domain.maxT).toFixed(1)},${(m.top + priceH).toFixed(1)}L${x(domain.minT).toFixed(1)},${(m.top + priceH).toFixed(1)}Z`;
  const barW = Math.max(1, innerW / points.length - 1);

  const yTicks = priceTicks(domain.lo, domain.hi, narrow ? 4 : 5);
  const xCount = narrow ? 4 : 6;
  const xTicks = Array.from({ length: xCount }, (_, i) => domain.minT + ((domain.maxT - domain.minT) * i) / (xCount - 1));

  const handleMove = (clientX: number) => {
    const el = wrapRef.current;
    if (!el) return;
    const px = clientX - el.getBoundingClientRect().left;
    if (px < m.left || px > width - m.right) {
      setHoverT(null);
      return;
    }
    setHoverT(domain.minT + ((px - m.left) / innerW) * (domain.maxT - domain.minT));
  };

  const hover = hoverT !== null ? nearestPoint(points, hoverT) : null;
  const hx = hover ? x(hover.t) : 0;
  const tipLeft = hover ? Math.min(Math.max(hx + 10, m.left), width - 196) : 0;
  const hoverChange = hover ? ((hover.c - points[0].c) / points[0].c) * 100 : 0;

  return (
    <div
      ref={wrapRef}
      className="relative w-full select-none touch-pan-y"
      onMouseMove={(e) => handleMove(e.clientX)}
      onMouseLeave={() => setHoverT(null)}
      onTouchStart={(e) => handleMove(e.touches[0].clientX)}
      onTouchMove={(e) => handleMove(e.touches[0].clientX)}
      onTouchEnd={() => setHoverT(null)}
    >
      <svg width={width} height={height} role="img" aria-label={tx({ vi: `Biểu đồ giá ${symbol}`, en: `${symbol} price chart`, zh: `${symbol} 价格走势图` })}>
        <defs>
          <linearGradient id={gradId} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.22} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        {yTicks.map((v) => (
          <g key={`y${v}`}>
            <line x1={m.left} x2={width - m.right} y1={y(v)} y2={y(v)} stroke="currentColor" className="text-paper-200 dark:text-ink-800" strokeWidth={1} />
            <text x={m.left - 6} y={y(v) + 3.5} textAnchor="end" className="fill-ink-500 dark:fill-ink-400" fontSize={10.5}>
              {axisPrice(v)}
            </text>
          </g>
        ))}
        {xTicks.map((t, i) => (
          <text
            key={`x${i}`}
            x={x(t)}
            y={height - 6}
            textAnchor={i === 0 ? 'start' : i === xTicks.length - 1 ? 'end' : 'middle'}
            className="fill-ink-500 dark:fill-ink-400"
            fontSize={10.5}
          >
            {formatChartTime(t, range)}
          </text>
        ))}
        <line x1={m.left} x2={width - m.right} y1={y(points[0].c)} y2={y(points[0].c)} stroke="currentColor" className="text-ink-300 dark:text-ink-700" strokeDasharray="2 4" />
        <path d={area} fill={`url(#${gradId})`} />
        <path d={line} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" />
        {points.map((p, i) => {
          const prev = points[i - 1];
          const h = ((p.v || 0) / domain.maxV) * volH;
          return (
            <rect
              key={p.t}
              x={x(p.t) - barW / 2}
              y={volTop + volH - h}
              width={barW}
              height={h}
              fill={!prev || p.c >= prev.c ? UP : DOWN}
              opacity={hover && hover.t === p.t ? 0.9 : 0.35}
            />
          );
        })}
        {hover && (
          <g>
            <line x1={hx} x2={hx} y1={m.top} y2={volTop + volH} stroke="currentColor" className="text-ink-400" strokeDasharray="3 3" />
            <circle cx={hx} cy={y(hover.c)} r={4} fill={color} stroke="#fff" strokeWidth={1.5} />
          </g>
        )}
      </svg>

      {hover && (
        <div
          className="pointer-events-none absolute top-2 w-[186px] rounded-lg border border-paper-300 dark:border-ink-700 bg-white/95 dark:bg-ink-950/95 shadow-md px-3 py-2 text-[11px] tabular-nums space-y-0.5"
          style={{ left: tipLeft }}
        >
          <div className="font-semibold text-ink-700 dark:text-paper-200">{formatChartTime(hover.t, range, true)}</div>
          <div className="flex justify-between gap-2">
            <span className="text-ink-500">{tx({ vi: 'Giá', en: 'Price', zh: '价格' })}</span>
            <strong>{formatUsdPrice(hover.c)}</strong>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-ink-500">VND</span>
            <span>{formatVndPrice(hover.c * usdVnd, lang)}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-ink-500">{tx({ vi: 'So đầu kỳ', en: 'Vs start', zh: '较期初' })}</span>
            <strong className={hoverChange >= 0 ? 'text-emerald-600' : 'text-rose-600'}>
              {hoverChange >= 0 ? '+' : ''}
              {hoverChange.toFixed(2)}%
            </strong>
          </div>
          {hover.v > 0 && (
            <div className="flex justify-between gap-2">
              <span className="text-ink-500">{tx({ vi: 'Khối lượng', en: 'Volume', zh: '成交额' })}</span>
              <span>{formatCompactUsd(hover.v, lang)}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
