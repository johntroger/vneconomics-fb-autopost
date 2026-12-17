import React, { useEffect, useMemo, useRef, useState } from 'react';
import { tx } from '../../../core/i18n/i18nService.ts';
import {
  axisTicks,
  formatAxisDate,
  formatSignedThousands,
  formatThousands,
  type GoldHistory,
  type GoldLang,
  valueAt,
} from './goldModel.ts';

interface Props {
  history: GoldHistory;
  lang: GoldLang;
  showBuy: boolean;
  showRing: boolean;
}

const COLORS = {
  sell: '#B45309',
  buy: '#F59E0B',
  ring: '#7C3AED',
  world: '#146EBE',
};

type Pt = { t: number; v: number };

function stepPath(points: Pt[], x: (t: number) => number, y: (v: number) => number, endT: number): string {
  if (points.length === 0) return '';
  let d = `M${x(points[0].t).toFixed(1)},${y(points[0].v).toFixed(1)}`;
  for (let i = 1; i < points.length; i += 1) {
    d += `H${x(points[i].t).toFixed(1)}V${y(points[i].v).toFixed(1)}`;
  }
  d += `H${x(endT).toFixed(1)}`;
  return d;
}

function linePath(points: Pt[], x: (t: number) => number, y: (v: number) => number): string {
  return points.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(p.t).toFixed(1)},${y(p.v).toFixed(1)}`).join('');
}

export const GoldHistoryChart: React.FC<Props> = ({ history, lang, showBuy, showRing }) => {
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

  const height = width < 520 ? 240 : 300;
  const m = { top: 14, right: 12, bottom: 26, left: width < 520 ? 40 : 52 };
  const innerW = width - m.left - m.right;
  const innerH = height - m.top - m.bottom;
  const withHour = history.days <= 7;

  const series = useMemo(() => {
    const sell: Pt[] = history.sjcBar.map((p) => ({ t: p.t, v: p.sell }));
    const buy: Pt[] = history.sjcBar.map((p) => ({ t: p.t, v: p.buy }));
    const ring: Pt[] = history.sjcRing.map((p) => ({ t: p.t, v: p.sell }));
    const world: Pt[] = history.world.map((p) => ({ t: p.t, v: p.vnd }));
    return { sell, buy, ring, world };
  }, [history]);

  const domain = useMemo(() => {
    const active = [series.sell, series.world, showBuy ? series.buy : [], showRing ? series.ring : []].flat();
    if (active.length === 0) return null;
    const ts = active.map((p) => p.t);
    const vs = active.map((p) => p.v).filter((v) => v > 0);
    const minT = Math.max(Math.min(...ts), Math.floor(Date.now() / 1000) - history.days * 86400);
    const maxT = Math.max(...ts);
    const lo = Math.min(...vs);
    const hi = Math.max(...vs);
    const pad = Math.max((hi - lo) * 0.08, hi * 0.005);
    return { minT, maxT: Math.max(maxT, minT + 3600), lo: lo - pad, hi: hi + pad };
  }, [series, showBuy, showRing, history.days]);

  if (!domain) return null;

  const x = (t: number) => m.left + ((t - domain.minT) / (domain.maxT - domain.minT)) * innerW;
  const y = (v: number) => m.top + (1 - (v - domain.lo) / (domain.hi - domain.lo)) * innerH;
  const clip = (pts: Pt[]) => {
    const inRange = pts.filter((p) => p.t >= domain.minT);
    const beforeList = pts.filter((p) => p.t < domain.minT);
    const before = beforeList[beforeList.length - 1];
    return before ? [{ t: domain.minT, v: before.v }, ...inRange] : inRange;
  };
  const sell = clip(series.sell);
  const buy = clip(series.buy);
  const ring = clip(series.ring);
  const world = clip(series.world);

  // Premium band between world-converted and SJC sell (sampled on world timestamps)
  const band = world.length > 1 && sell.length > 0
    ? (() => {
        const top = world.map((w) => {
          const s = valueAt(sell, w.t);
          return { t: w.t, v: s ? s.v : w.v };
        });
        const forward = top.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(p.t).toFixed(1)},${y(p.v).toFixed(1)}`).join('');
        const back = [...world].reverse().map((p) => `L${x(p.t).toFixed(1)},${y(p.v).toFixed(1)}`).join('');
        return `${forward}${back}Z`;
      })()
    : '';

  const yTicks = axisTicks(domain.lo, domain.hi, width < 520 ? 4 : 5);
  const xTickCount = width < 520 ? 4 : 6;
  const xTicks = Array.from({ length: xTickCount }, (_, i) => domain.minT + ((domain.maxT - domain.minT) * i) / (xTickCount - 1));

  const yLabel = (v: number) => {
    const millions = v / 1e6;
    if (lang === 'zh') return `${(v / 1e4).toLocaleString('zh-CN', { maximumFractionDigits: 0 })}万`;
    const txt = millions.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US', { maximumFractionDigits: millions >= 100 ? 0 : 1 });
    return lang === 'vi' ? `${txt} tr` : `${txt}M`;
  };

  const handleMove = (clientX: number) => {
    const el = wrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = clientX - rect.left;
    if (px < m.left || px > width - m.right) {
      setHoverT(null);
      return;
    }
    setHoverT(domain.minT + ((px - m.left) / innerW) * (domain.maxT - domain.minT));
  };

  const hover = hoverT !== null
    ? {
        t: hoverT,
        sell: valueAt(sell, hoverT),
        buy: valueAt(buy, hoverT),
        ring: valueAt(ring, hoverT),
        world: valueAt(world, hoverT),
      }
    : null;
  const hoverX = hover ? x(hover.t) : 0;
  const tooltipLeft = hover ? Math.min(Math.max(hoverX + 10, m.left), width - 190) : 0;
  const unit = tx({ vi: 'nghìn đ/lượng', en: 'k VND/tael', zh: '千越南盾/两' });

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
      <svg width={width} height={height} role="img" aria-label={tx({ vi: 'Biểu đồ giá vàng SJC so với vàng thế giới quy đổi', en: 'SJC gold price chart versus converted world gold', zh: 'SJC 金价与国际金价换算走势图' })}>
        {yTicks.map((v) => (
          <g key={`y${v}`}>
            <line x1={m.left} x2={width - m.right} y1={y(v)} y2={y(v)} stroke="currentColor" className="text-paper-200 dark:text-ink-800" strokeWidth={1} />
            <text x={m.left - 6} y={y(v) + 3.5} textAnchor="end" className="fill-ink-500 dark:fill-ink-400" fontSize={10.5}>
              {yLabel(v)}
            </text>
          </g>
        ))}
        {xTicks.map((t, i) => (
          <text
            key={`x${i}`}
            x={x(t)}
            y={height - 8}
            textAnchor={i === 0 ? 'start' : i === xTicks.length - 1 ? 'end' : 'middle'}
            className="fill-ink-500 dark:fill-ink-400"
            fontSize={10.5}
          >
            {formatAxisDate(t, withHour)}
          </text>
        ))}

        {band && <path d={band} fill={COLORS.sell} opacity={0.09} />}
        {world.length > 1 && <path d={linePath(world, x, y)} fill="none" stroke={COLORS.world} strokeWidth={2} strokeLinejoin="round" />}
        {showRing && ring.length > 0 && (
          <path d={stepPath(ring, x, y, domain.maxT)} fill="none" stroke={COLORS.ring} strokeWidth={1.6} strokeLinejoin="round" />
        )}
        {showBuy && buy.length > 0 && (
          <path d={stepPath(buy, x, y, domain.maxT)} fill="none" stroke={COLORS.buy} strokeWidth={1.6} strokeDasharray="5 4" />
        )}
        {sell.length > 0 && <path d={stepPath(sell, x, y, domain.maxT)} fill="none" stroke={COLORS.sell} strokeWidth={2.4} strokeLinejoin="round" />}

        {hover && (
          <g>
            <line x1={hoverX} x2={hoverX} y1={m.top} y2={height - m.bottom} stroke="currentColor" className="text-ink-400" strokeDasharray="3 3" />
            {hover.sell && <circle cx={hoverX} cy={y(hover.sell.v)} r={4} fill={COLORS.sell} stroke="#fff" strokeWidth={1.5} />}
            {hover.world && <circle cx={hoverX} cy={y(hover.world.v)} r={4} fill={COLORS.world} stroke="#fff" strokeWidth={1.5} />}
          </g>
        )}
      </svg>

      {hover && (
        <div
          className="pointer-events-none absolute top-2 w-[180px] rounded-lg border border-paper-300 dark:border-ink-700 bg-white/95 dark:bg-ink-950/95 shadow-md px-3 py-2 text-[11px] tabular-nums space-y-0.5"
          style={{ left: tooltipLeft }}
        >
          <div className="font-semibold text-ink-700 dark:text-paper-200">{formatAxisDate(hover.t, withHour)}</div>
          {hover.sell && (
            <div className="flex justify-between gap-2"><span style={{ color: COLORS.sell }}>{tx({ vi: 'SJC bán', en: 'SJC sell', zh: 'SJC 卖出' })}</span><strong>{formatThousands(hover.sell.v, lang)}</strong></div>
          )}
          {showBuy && hover.buy && (
            <div className="flex justify-between gap-2"><span style={{ color: COLORS.buy }}>{tx({ vi: 'SJC mua', en: 'SJC buy', zh: 'SJC 买入' })}</span><strong>{formatThousands(hover.buy.v, lang)}</strong></div>
          )}
          {showRing && hover.ring && (
            <div className="flex justify-between gap-2"><span style={{ color: COLORS.ring }}>{tx({ vi: 'Nhẫn bán', en: 'Ring sell', zh: '戒指卖出' })}</span><strong>{formatThousands(hover.ring.v, lang)}</strong></div>
          )}
          {hover.world && (
            <div className="flex justify-between gap-2"><span style={{ color: COLORS.world }}>{tx({ vi: 'Thế giới', en: 'World', zh: '国际' })}</span><strong>{formatThousands(hover.world.v, lang)}</strong></div>
          )}
          {hover.sell && hover.world && (
            <div className="flex justify-between gap-2 pt-0.5 border-t border-paper-200 dark:border-ink-800">
              <span className="text-ink-500">{tx({ vi: 'Chênh lệch', en: 'Premium', zh: '溢价' })}</span>
              <strong className="text-rose-600">{formatSignedThousands(hover.sell.v - hover.world.v, lang)}</strong>
            </div>
          )}
          <div className="text-[10px] text-ink-400">{unit}</div>
        </div>
      )}
    </div>
  );
};

export const GOLD_CHART_COLORS = COLORS;
