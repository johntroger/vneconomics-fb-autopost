import React, { useEffect, useMemo, useRef, useState } from 'react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { type FxHistory, type FxLang, formatFxDate, formatRate, nearestFxPoint, rateTicks } from './fxModel.ts';

interface Props {
  history: FxHistory;
  lang: FxLang;
  showBuy: boolean;
  showMarket: boolean;
}

export const FX_CHART_COLORS = { sell: '#0D9488', buy: '#146EBE', market: '#F59E0B' };

/** Vietcombank sell (and optional buy-by-transfer) lines with the world rate overlay and a hover crosshair. */
export const FxHistoryChart: React.FC<Props> = ({ history, lang, showBuy, showMarket }) => {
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

  const points = history.points;
  const minT = points[0]?.t ?? 0;
  const maxT = points[points.length - 1]?.t ?? 1;
  const market = useMemo(
    () => (showMarket ? history.market.filter((m) => m.t >= minT - 43200 && m.t <= maxT + 86400).map((m) => ({ t: Math.min(Math.max(m.t, minT), maxT), v: m.v })) : []),
    [history.market, showMarket, minT, maxT],
  );

  const domain = useMemo(() => {
    if (points.length < 2) return null;
    const vals: number[] = points.map((p) => p.sell);
    if (showBuy) vals.push(...points.map((p) => p.buyTransfer || p.buyCash).filter((v) => v > 0));
    vals.push(...market.map((m) => m.v));
    const lo = Math.min(...vals);
    const hi = Math.max(...vals);
    const pad = Math.max((hi - lo) * 0.1, hi * 0.001);
    return { lo: lo - pad, hi: hi + pad };
  }, [points, showBuy, market]);

  if (!domain) return null;
  const code = history.code;
  const narrow = width < 520;
  const height = narrow ? 240 : 300;
  const m = { top: 12, right: narrow ? 8 : 14, bottom: 24, left: narrow ? 54 : 68 };
  const innerW = width - m.left - m.right;
  const innerH = height - m.top - m.bottom;
  const x = (t: number) => m.left + ((t - minT) / Math.max(1, maxT - minT)) * innerW;
  const y = (v: number) => m.top + (1 - (v - domain.lo) / (domain.hi - domain.lo)) * innerH;
  const path = (pts: { t: number; v: number }[]) =>
    pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(p.t).toFixed(1)},${y(p.v).toFixed(1)}`).join('');

  const sellLine = path(points.map((p) => ({ t: p.t, v: p.sell })));
  const buyPts = points.filter((p) => (p.buyTransfer || p.buyCash) > 0).map((p) => ({ t: p.t, v: p.buyTransfer || p.buyCash }));
  const buyLine = showBuy ? path(buyPts) : '';
  const marketLine = market.length >= 2 ? path(market) : '';
  const area = `${sellLine}L${x(maxT).toFixed(1)},${(m.top + innerH).toFixed(1)}L${x(minT).toFixed(1)},${(m.top + innerH).toFixed(1)}Z`;

  const yTicks = rateTicks(domain.lo, domain.hi, narrow ? 4 : 5);
  const xCount = narrow ? 4 : 6;
  const xTicks = Array.from({ length: xCount }, (_, i) => minT + ((maxT - minT) * i) / (xCount - 1));

  const handleMove = (clientX: number) => {
    const el = wrapRef.current;
    if (!el) return;
    const px = clientX - el.getBoundingClientRect().left;
    if (px < m.left || px > width - m.right) {
      setHoverT(null);
      return;
    }
    setHoverT(minT + ((px - m.left) / innerW) * (maxT - minT));
  };

  const hover = hoverT !== null ? nearestFxPoint(points, hoverT) : null;
  const hoverMarket = hover && market.length ? nearestFxPoint(market, hover.t) : null;
  const hx = hover ? x(hover.t) : 0;
  const tipLeft = hover ? Math.min(Math.max(hx + 10, m.left), width - 206) : 0;
  const axis = (v: number) => (v >= 1000 ? Math.round(v).toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US') : v.toLocaleString('en-US', { maximumFractionDigits: 2 }));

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
      <svg width={width} height={height} role="img" aria-label={tx({ vi: `Biểu đồ tỷ giá ${code}/VND`, en: `${code}/VND exchange rate chart`, zh: `${code}/越南盾汇率走势图` })}>
        <defs>
          <linearGradient id={`fxg-${code}`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={FX_CHART_COLORS.sell} stopOpacity={0.2} />
            <stop offset="100%" stopColor={FX_CHART_COLORS.sell} stopOpacity={0} />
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
        {xTicks.map((t, i) => (
          <text
            key={`x${i}`}
            x={x(t)}
            y={height - 6}
            textAnchor={i === 0 ? 'start' : i === xTicks.length - 1 ? 'end' : 'middle'}
            className="fill-ink-500 dark:fill-ink-400"
            fontSize={10.5}
          >
            {formatFxDate(t, history.days)}
          </text>
        ))}
        <path d={area} fill={`url(#fxg-${code})`} />
        {marketLine && <path d={marketLine} fill="none" stroke={FX_CHART_COLORS.market} strokeWidth={1.6} strokeDasharray="4 3" />}
        {buyLine && <path d={buyLine} fill="none" stroke={FX_CHART_COLORS.buy} strokeWidth={1.8} strokeLinejoin="round" />}
        <path d={sellLine} fill="none" stroke={FX_CHART_COLORS.sell} strokeWidth={2.2} strokeLinejoin="round" />
        {hover && (
          <g>
            <line x1={hx} x2={hx} y1={m.top} y2={m.top + innerH} stroke="currentColor" className="text-ink-400" strokeDasharray="3 3" />
            <circle cx={hx} cy={y(hover.sell)} r={4} fill={FX_CHART_COLORS.sell} stroke="#fff" strokeWidth={1.5} />
            {showBuy && (hover.buyTransfer || hover.buyCash) > 0 && (
              <circle cx={hx} cy={y(hover.buyTransfer || hover.buyCash)} r={3.5} fill={FX_CHART_COLORS.buy} stroke="#fff" strokeWidth={1.5} />
            )}
          </g>
        )}
      </svg>

      {hover && (
        <div
          className="pointer-events-none absolute top-2 w-[196px] rounded-lg border border-paper-300 dark:border-ink-700 bg-white/95 dark:bg-ink-950/95 shadow-md px-3 py-2 text-[11px] tabular-nums space-y-0.5"
          style={{ left: tipLeft }}
        >
          <div className="font-semibold text-ink-700 dark:text-paper-200">{formatFxDate(hover.t, history.days, true)}</div>
          <div className="flex justify-between gap-2">
            <span style={{ color: FX_CHART_COLORS.sell }}>{tx({ vi: 'VCB bán', en: 'VCB sell', zh: 'VCB 卖出' })}</span>
            <strong>{formatRate(hover.sell, lang, code)}</strong>
          </div>
          <div className="flex justify-between gap-2">
            <span style={{ color: FX_CHART_COLORS.buy }}>{tx({ vi: 'VCB mua CK', en: 'VCB buy (transfer)', zh: 'VCB 现汇买入' })}</span>
            <span>{formatRate(hover.buyTransfer, lang, code)}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-ink-500">{tx({ vi: 'VCB mua TM', en: 'VCB buy (cash)', zh: 'VCB 现钞买入' })}</span>
            <span>{formatRate(hover.buyCash, lang, code)}</span>
          </div>
          {hoverMarket && Math.abs(hoverMarket.t - hover.t) < 4 * 86400 && (
            <div className="flex justify-between gap-2">
              <span style={{ color: FX_CHART_COLORS.market }}>{tx({ vi: 'Quốc tế', en: 'World', zh: '国际' })}</span>
              <span>{formatRate(hoverMarket.v, lang, code)}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
