import React, { useEffect, useMemo, useRef, useState } from 'react';
import { tx } from '../../../core/i18n/i18nService.ts';
import {
  type StockHistory,
  type StockLang,
  formatBarTime,
  formatPoints,
  formatPrice,
  formatVolume,
  nearestBar,
  niceTicks,
} from './stockModel.ts';

interface Props {
  history: StockHistory;
  lang: StockLang;
  /** Previous close, drawn as a dashed reference line on the 1-day chart */
  refLine?: number;
  /** Fixed price decimals (e.g. 5 for EUR/USD); default: stock/index formatting */
  decimals?: number;
}

const UP = '#059669';
const DOWN = '#E11D48';

/** Price area with volume bars underneath and a hover crosshair showing OHLC and volume. */
export const StockHistoryChart: React.FC<Props> = ({ history, lang, refLine, decimals }) => {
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

  const bars = history.bars;
  const fmt =
    decimals !== undefined
      ? (v: number, l: StockLang) => v.toLocaleString(l === 'vi' ? 'vi-VN' : 'en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
      : history.isIndex
        ? formatPoints
        : formatPrice;
  const base = refLine && history.range === '1d' ? refLine : bars[0]?.o || bars[0]?.c || 0;
  const last = bars[bars.length - 1]?.c ?? 0;
  const color = last >= base ? UP : DOWN;

  const domain = useMemo(() => {
    if (bars.length < 2) return null;
    const vals = bars.map((b) => b.c);
    if (refLine && history.range === '1d') vals.push(refLine);
    const lo = Math.min(...vals);
    const hi = Math.max(...vals);
    const pad = Math.max((hi - lo) * 0.08, hi * 0.002);
    const maxV = Math.max(...bars.map((b) => b.v), 1);
    return { lo: lo - pad, hi: hi + pad, maxV };
  }, [bars, refLine, history.range]);

  if (!domain) return null;
  const narrow = width < 520;
  const height = narrow ? 260 : 320;
  const m = { top: 12, right: narrow ? 8 : 14, bottom: 24, left: narrow ? 50 : 62 };
  const innerW = width - m.left - m.right;
  const volH = Math.round((height - m.top - m.bottom) * 0.2);
  const priceH = height - m.top - m.bottom - volH - 6;
  // Even spacing by index skips nights, weekends and the lunch break
  const n = bars.length;
  const x = (i: number) => m.left + (n <= 1 ? 0 : (i / (n - 1)) * innerW);
  const y = (v: number) => m.top + (1 - (v - domain.lo) / (domain.hi - domain.lo)) * priceH;
  const volTop = m.top + priceH + 6;
  const vy = (v: number) => volTop + volH - (v / domain.maxV) * volH;

  const line = bars.map((b, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(b.c).toFixed(1)}`).join('');
  const area = `${line}L${x(n - 1).toFixed(1)},${(m.top + priceH).toFixed(1)}L${x(0).toFixed(1)},${(m.top + priceH).toFixed(1)}Z`;
  const barW = Math.max(1, Math.min(8, innerW / n - 1));

  const yTicks = niceTicks(domain.lo, domain.hi, narrow ? 4 : 5);
  const xCount = Math.min(narrow ? 4 : 6, n);
  const xIdx = Array.from({ length: xCount }, (_, i) => Math.round(((n - 1) * i) / Math.max(1, xCount - 1)));

  const handleMove = (clientX: number) => {
    const el = wrapRef.current;
    if (!el) return;
    const px = clientX - el.getBoundingClientRect().left;
    if (px < m.left || px > width - m.right) {
      setHoverT(null);
      return;
    }
    const i = Math.round(((px - m.left) / innerW) * (n - 1));
    setHoverT(bars[Math.min(Math.max(i, 0), n - 1)].t);
  };

  const hover = hoverT !== null ? nearestBar(bars, hoverT) : null;
  const hi = hover ? bars.indexOf(hover) : -1;
  const hx = hi >= 0 ? x(hi) : 0;
  const tipLeft = hover ? Math.min(Math.max(hx + 10, m.left), width - 186) : 0;
  const axis = (v: number) => v.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US', { maximumFractionDigits: decimals ?? (history.isIndex ? 0 : 2) });
  const gid = `stg-${history.symbol}-${history.range}`;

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
      <svg
        width={width}
        height={height}
        role="img"
        aria-label={tx({ vi: `Biểu đồ giá ${history.symbol}`, en: `${history.symbol} price chart`, zh: `${history.symbol} 价格走势图` })}
      >
        <defs>
          <linearGradient id={gid} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.22} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        {yTicks.map((v) => (
          <g key={`y${v}`}>
            <line x1={m.left} x2={width - m.right} y1={y(v)} y2={y(v)} stroke="currentColor" className="text-paper-200 dark:text-ink-800" strokeWidth={1} />
            <text x={m.left - 6} y={y(v) + 3.5} textAnchor="end" className="fill-ink-500 dark:fill-ink-400" fontSize={10.5}>
              {axis(v)}
            </text>
          </g>
        ))}
        {xIdx.map((i, k) => (
          <text
            key={`x${k}`}
            x={x(i)}
            y={height - 6}
            textAnchor={k === 0 ? 'start' : k === xIdx.length - 1 ? 'end' : 'middle'}
            className="fill-ink-500 dark:fill-ink-400"
            fontSize={10.5}
          >
            {formatBarTime(bars[i].t, history.range)}
          </text>
        ))}
        {bars.map((b, i) => (
          <rect
            key={`v${b.t}`}
            x={x(i) - barW / 2}
            y={vy(b.v)}
            width={barW}
            height={Math.max(0, volTop + volH - vy(b.v))}
            fill={b.c >= (i > 0 ? bars[i - 1].c : b.o) ? UP : DOWN}
            opacity={0.35}
          />
        ))}
        {refLine && history.range === '1d' && (
          <line x1={m.left} x2={width - m.right} y1={y(refLine)} y2={y(refLine)} stroke="#D4A017" strokeDasharray="4 3" strokeWidth={1.2} />
        )}
        <path d={area} fill={`url(#${gid})`} />
        <path d={line} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" />
        {hover && (
          <g>
            <line x1={hx} x2={hx} y1={m.top} y2={volTop + volH} stroke="currentColor" className="text-ink-400" strokeDasharray="3 3" />
            <circle cx={hx} cy={y(hover.c)} r={4} fill={color} stroke="#fff" strokeWidth={1.5} />
          </g>
        )}
      </svg>

      {hover && (
        <div
          className="pointer-events-none absolute top-2 w-[176px] rounded-lg border border-paper-300 dark:border-ink-700 bg-white/95 dark:bg-ink-950/95 shadow-md px-3 py-2 text-[11px] tabular-nums space-y-0.5"
          style={{ left: tipLeft }}
        >
          <div className="font-semibold text-ink-700 dark:text-paper-200">{formatBarTime(hover.t, history.range, true)}</div>
          {(
            [
              [tx({ vi: 'Mở', en: 'Open', zh: '开盘' }), hover.o],
              [tx({ vi: 'Cao', en: 'High', zh: '最高' }), hover.h],
              [tx({ vi: 'Thấp', en: 'Low', zh: '最低' }), hover.l],
              [tx({ vi: 'Đóng', en: 'Close', zh: '收盘' }), hover.c],
            ] as [string, number][]
          ).map(([label, v]) => (
            <div key={label} className="flex justify-between gap-2">
              <span className="text-ink-500">{label}</span>
              <strong>{fmt(v, lang)}</strong>
            </div>
          ))}
          <div className="flex justify-between gap-2">
            <span className="text-ink-500">{tx({ vi: 'Khối lượng', en: 'Volume', zh: '成交量' })}</span>
            <span>{formatVolume(hover.v, lang)}</span>
          </div>
        </div>
      )}
    </div>
  );
};
