/**
 * Giao diện dùng chung của Phòng Định lượng & Danh mục Vĩ mô: định dạng VND, khung danh mục dùng chung
 * cho 7 bài, bản đồ nhiệt tương quan, biểu đồ biên hiệu quả, biểu đồ quạt Monte Carlo, thanh so sánh.
 */
import React, { useMemo, useState } from 'react';
import { ChevronDown, PieChart, SlidersHorizontal } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { fmtNum, fmtPct, Seg } from '../defi/defiLabUi.tsx';
import { ASSET_KEYS, ASSET_META, normalizeWeights, PRESETS, type MacroAssetKey, type Weights } from './macroData.ts';

export { Explain, Formula, LineChart, Panel, SectionCard, Seg, Slider, Stat, TriQuiz, TryIt, LiveBadge, fmtNum, fmtPct } from '../defi/defiLabUi.tsx';

const locale = () => tx({ vi: 'vi-VN', en: 'en-US', zh: 'zh-CN' });

export function fmtVnd(v: number): string {
  if (!Number.isFinite(v)) return '—';
  return `${Math.round(v).toLocaleString(locale())} ${tx({ vi: '₫', en: 'VND', zh: '越南盾' })}`;
}

/** 1,2 tỷ / 350 triệu (VI), 1.2B / 350M (EN), 12亿 / 3.5亿 (ZH). */
export function fmtVndShort(v: number): string {
  if (!Number.isFinite(v)) return '—';
  const sign = v < 0 ? '−' : '';
  const a = Math.abs(v);
  const lang = tx({ vi: 'vi', en: 'en', zh: 'zh' });
  if (lang === 'zh') {
    if (a >= 1e8) return `${sign}${fmtNum(a / 1e8, 2)}亿越南盾`;
    if (a >= 1e4) return `${sign}${fmtNum(a / 1e4, 0)}万越南盾`;
    return `${sign}${fmtNum(a, 0)}越南盾`;
  }
  if (lang === 'en') {
    if (a >= 1e9) return `${sign}${fmtNum(a / 1e9, 2)}B VND`;
    if (a >= 1e6) return `${sign}${fmtNum(a / 1e6, 1)}M VND`;
    return `${sign}${fmtNum(a, 0)} VND`;
  }
  if (a >= 1e9) return `${sign}${fmtNum(a / 1e9, 2)} tỷ`;
  if (a >= 1e6) return `${sign}${fmtNum(a / 1e6, 1)} triệu`;
  return `${sign}${fmtNum(a, 0)} ₫`;
}

/** Phần (0,123) → "12,3%". */
export const pct = (v: number, digits = 1, signed = false): string => fmtPct(v * 100, digits, signed);

export const toneOf = (v: number): 'good' | 'bad' | 'default' => (v > 0 ? 'good' : v < 0 ? 'bad' : 'default');

export const assetName = (k: MacroAssetKey, short = true): string => tx(short ? ASSET_META[k].short : ASSET_META[k].name);

/** Nhãn kỳ: '2024-05' → '05/2024'. */
export function periodLabel(label: string): string {
  return /^\d{4}-\d{2}$/.test(label) ? `${label.slice(5)}/${label.slice(0, 4)}` : label;
}

/* ─────────────── Thanh tỷ trọng ─────────────── */

export const WeightBar: React.FC<{ weights: Weights; height?: string }> = ({ weights, height = 'h-3' }) => {
  const n = normalizeWeights(weights);
  return (
    <div className={`flex w-full overflow-hidden rounded-full bg-paper-200 dark:bg-ink-800 ${height}`} role="img" aria-label={ASSET_KEYS.map((k) => `${assetName(k)} ${fmtNum(n[k], 0)}%`).join(', ')}>
      {ASSET_KEYS.map((k) => (n[k] > 0 ? <span key={k} style={{ width: `${n[k]}%`, background: ASSET_META[k].color }} title={`${assetName(k)} ${fmtNum(n[k], 1)}%`} /> : null))}
    </div>
  );
};

export const WeightLegend: React.FC<{ weights: Weights }> = ({ weights }) => {
  const n = normalizeWeights(weights);
  return (
    <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-ink-600 dark:text-ink-300 tabular-nums">
      {ASSET_KEYS.map((k) => (
        <span key={k} className="inline-flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-sm" style={{ background: ASSET_META[k].color }} />
          {assetName(k)} <strong>{fmtNum(n[k], 0)}%</strong>
        </span>
      ))}
    </div>
  );
};

/* ─────────────── Khung danh mục dùng chung ─────────────── */

export const PortfolioPanel: React.FC<{
  weights: Weights;
  setWeights: (w: Weights) => void;
  capital: number;
  setCapital: (v: number) => void;
  defaultOpen?: boolean;
  extra?: React.ReactNode;
}> = ({ weights, setWeights, capital, setCapital, defaultOpen = false, extra }) => {
  const [open, setOpen] = useState(defaultOpen);
  const total = ASSET_KEYS.reduce((s, k) => s + weights[k], 0);
  const presetId = PRESETS.find((p) => ASSET_KEYS.every((k) => p.weights[k] === weights[k]))?.id;
  return (
    <section className="rounded-2xl border border-paper-300 dark:border-ink-800 bg-white dark:bg-ink-950 p-4 space-y-3" aria-label={tx({ vi: 'Danh mục của bạn', en: 'Your portfolio', zh: '你的组合' })}>
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="font-bold text-sm inline-flex items-center gap-1.5">
          <PieChart className="w-4 h-4 text-[#146EBE]" /> {tx({ vi: 'Danh mục của bạn', en: 'Your portfolio', zh: '你的组合' })}
        </h2>
        <span className="text-xs font-semibold tabular-nums text-ink-600 dark:text-ink-300">{fmtVndShort(capital)}</span>
        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="ml-auto inline-flex items-center gap-1 rounded-lg border border-paper-300 dark:border-ink-700 hover:border-[#146EBE] px-2.5 py-1.5 text-[11px] font-bold">
          <SlidersHorizontal className="w-3.5 h-3.5" /> {open ? tx({ vi: 'Thu gọn', en: 'Collapse', zh: '收起' }) : tx({ vi: 'Chỉnh tỷ trọng', en: 'Edit weights', zh: '调整权重' })}
          <ChevronDown className={`w-3.5 h-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
      </div>
      <WeightBar weights={weights} />
      <WeightLegend weights={weights} />
      {open && (
        <div className="space-y-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold text-ink-500">{tx({ vi: 'Mẫu có sẵn:', en: 'Presets:', zh: '预设：' })}</span>
            {PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setWeights({ ...p.weights })}
                aria-pressed={presetId === p.id}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold border ${presetId === p.id ? 'bg-[#146EBE] text-white border-[#146EBE]' : 'border-paper-300 dark:border-ink-700 hover:border-[#146EBE]'}`}
              >
                {tx(p.name)}
              </button>
            ))}
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {ASSET_KEYS.map((k) => (
              <label key={k} className="block rounded-lg bg-paper-100 dark:bg-ink-900 border border-paper-200 dark:border-ink-800 px-3 py-2 space-y-1">
                <span className="flex justify-between gap-2 text-xs font-semibold">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm" style={{ background: ASSET_META[k].color }} />
                    {assetName(k, false)}
                  </span>
                  <span className="tabular-nums">{weights[k]}%</span>
                </span>
                <input type="range" min={0} max={100} step={1} value={weights[k]} onChange={(e) => setWeights({ ...weights, [k]: Number(e.target.value) })} className="w-full" style={{ accentColor: ASSET_META[k].color }} aria-label={assetName(k, false)} />
              </label>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className={`font-semibold tabular-nums ${total === 100 ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-300'}`}>
              {tx({ vi: 'Tổng', en: 'Total', zh: '合计' })}: {total}%
              {total !== 100 && ` · ${tx({ vi: 'trang tự chia lại theo tỷ lệ cho đủ 100%', en: 'scaled to 100% automatically', zh: '将自动按比例调整为 100%' })}`}
            </span>
            {total !== 100 && total > 0 && (
              <button
                type="button"
                onClick={() => {
                  const n = normalizeWeights(weights);
                  const r = ASSET_KEYS.map((k) => Math.round(n[k]));
                  const diff = 100 - r.reduce((s, x) => s + x, 0);
                  const iMax = r.indexOf(Math.max(...r));
                  r[iMax] += diff;
                  setWeights(Object.fromEntries(ASSET_KEYS.map((k, i) => [k, r[i]])) as Weights);
                }}
                className="rounded-md border border-paper-300 dark:border-ink-700 px-2 py-1 font-bold hover:border-[#146EBE]"
              >
                {tx({ vi: 'Làm tròn về 100%', en: 'Round to 100%', zh: '调整为 100%' })}
              </button>
            )}
            <label className="ml-auto inline-flex items-center gap-2 font-semibold">
              {tx({ vi: 'Vốn', en: 'Capital', zh: '本金' })}
              <select value={capital} onChange={(e) => setCapital(Number(e.target.value))} className="rounded-md border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 px-2 py-1 text-xs">
                {[50e6, 100e6, 300e6, 500e6, 1e9, 2e9, 5e9].map((v) => (
                  <option key={v} value={v}>
                    {fmtVndShort(v)}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {extra}
        </div>
      )}
    </section>
  );
};

/* ─────────────── Chọn khung thời gian ─────────────── */

export const WindowPicker: React.FC<{ value: number; onChange: (v: number) => void; options: number[]; maxYears: number }> = ({ value, onChange, options, maxYears }) => (
  <Seg
    size="xs"
    value={value}
    onChange={onChange}
    options={options.map((y) => ({ id: y, label: y === 0 ? tx({ vi: `Tất cả (${fmtNum(maxYears, 0)} năm)`, en: `All (${fmtNum(maxYears, 0)}y)`, zh: `全部（${fmtNum(maxYears, 0)} 年）` }) : tx({ vi: `${y} năm`, en: `${y}y`, zh: `${y} 年` }) }))}
  />
);

/* ─────────────── Bản đồ nhiệt tương quan ─────────────── */

function corrColor(c: number): string {
  // Đỏ = cùng chiều mạnh, xanh = ngược chiều.
  const a = Math.min(1, Math.abs(c));
  return c >= 0 ? `rgba(220, 38, 38, ${0.12 + a * 0.75})` : `rgba(37, 99, 235, ${0.12 + a * 0.75})`;
}

export const CorrHeatmap: React.FC<{ corr: number[][] }> = ({ corr }) => (
  <div className="overflow-x-auto">
    <table className="text-[11px] tabular-nums border-separate" style={{ borderSpacing: 3 }}>
      <thead>
        <tr>
          <th />
          {ASSET_KEYS.map((k) => (
            <th key={k} className="px-1 font-semibold text-ink-500 whitespace-nowrap">
              {assetName(k)}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {ASSET_KEYS.map((ki, i) => (
          <tr key={ki}>
            <th className="pr-2 text-right font-semibold text-ink-500 whitespace-nowrap">{assetName(ki)}</th>
            {ASSET_KEYS.map((kj, j) => (
              <td key={kj} className="w-14 h-9 text-center rounded-md font-bold" style={{ background: i === j ? 'rgba(100,116,139,0.18)' : corrColor(corr[i]?.[j] ?? 0), color: Math.abs(corr[i]?.[j] ?? 0) > 0.55 && i !== j ? 'white' : undefined }}>
                {fmtNum(corr[i]?.[j] ?? 0, 2)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
    <p className="text-[10px] text-ink-500 mt-1">
      {tx({ vi: 'Đỏ đậm: hay tăng giảm cùng nhau. Xanh: hay đi ngược nhau (tốt cho đa dạng hóa).', en: 'Dark red: tend to move together. Blue: tend to move apart (good for diversification).', zh: '深红：常同涨同跌。蓝色：常反向变动（利于分散）。' })}
    </p>
  </div>
);

/* ─────────────── Biểu đồ phân tán rủi ro – lợi suất ─────────────── */

export interface ScatterDot {
  x: number;
  y: number;
  color: string;
  label?: string;
  r?: number;
  ring?: boolean;
}

export const RiskReturnChart: React.FC<{
  cloud?: { vol: number; ret: number }[];
  frontier?: { vol: number; ret: number }[];
  cml?: { rf: number; slope: number } | null;
  dots: ScatterDot[];
  ariaLabel: string;
  height?: number;
}> = ({ cloud = [], frontier = [], cml, dots, ariaLabel, height = 300 }) => {
  const W = 640;
  const H = height;
  const padL = 48;
  const padR = 14;
  const padT = 14;
  const padB = 34;
  const geo = useMemo(() => {
    const xs = [...cloud.map((p) => p.vol), ...frontier.map((p) => p.vol), ...dots.map((d) => d.x), 0];
    const ys = [...cloud.map((p) => p.ret), ...frontier.map((p) => p.ret), ...dots.map((d) => d.y), 0];
    const x1 = Math.max(...xs) * 1.08 || 0.1;
    let y0 = Math.min(...ys);
    let y1 = Math.max(...ys);
    const pad = (y1 - y0) * 0.08 || 0.02;
    y0 -= pad;
    y1 += pad;
    const sx = (v: number) => padL + (v / x1) * (W - padL - padR);
    const sy = (v: number) => padT + (1 - (v - y0) / (y1 - y0)) * (H - padT - padB);
    return { x1, y0, y1, sx, sy };
  }, [cloud, frontier, dots, H]);
  const ticksX = Array.from({ length: 5 }, (_, i) => (geo.x1 * i) / 4);
  const ticksY = Array.from({ length: 5 }, (_, i) => geo.y0 + ((geo.y1 - geo.y0) * i) / 4);
  const line = frontier.map((p, i) => `${i ? 'L' : 'M'}${geo.sx(p.vol).toFixed(1)},${geo.sy(p.ret).toFixed(1)}`).join(' ');
  return (
    <figure className="space-y-1">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={ariaLabel}>
        {ticksY.map((t, i) => (
          <g key={`y${i}`}>
            <line x1={padL} x2={W - padR} y1={geo.sy(t)} y2={geo.sy(t)} className="stroke-paper-200 dark:stroke-ink-800" />
            <text x={padL - 5} y={geo.sy(t) + 3} textAnchor="end" className="fill-ink-500 text-[10px]">
              {fmtPct(t * 100, 0)}
            </text>
          </g>
        ))}
        {ticksX.map((t, i) => (
          <text key={`x${i}`} x={geo.sx(t)} y={H - 18} textAnchor="middle" className="fill-ink-500 text-[10px]">
            {fmtPct(t * 100, 0)}
          </text>
        ))}
        <text x={(W + padL) / 2} y={H - 3} textAnchor="middle" className="fill-ink-500 text-[10px] font-semibold">
          {tx({ vi: 'Độ biến động năm (rủi ro) →', en: 'Annual volatility (risk) →', zh: '年化波动率（风险）→' })}
        </text>
        {geo.y0 < 0 && <line x1={padL} x2={W - padR} y1={geo.sy(0)} y2={geo.sy(0)} stroke="#94A3B8" strokeDasharray="2 3" />}
        {cloud.map((p, i) => (
          <circle key={i} cx={geo.sx(p.vol)} cy={geo.sy(p.ret)} r={1.6} className="fill-slate-400/40 dark:fill-slate-500/40" />
        ))}
        {cml && (
          <line
            x1={geo.sx(0)}
            y1={geo.sy(cml.rf)}
            x2={geo.sx(geo.x1)}
            y2={geo.sy(cml.rf + cml.slope * geo.x1)}
            stroke="#F59E0B"
            strokeDasharray="6 4"
            strokeWidth={1.5}
          />
        )}
        {frontier.length > 1 && <path d={line} fill="none" stroke="#146EBE" strokeWidth={2.6} strokeLinejoin="round" />}
        {dots.map((d, i) => (
          <circle key={i} cx={geo.sx(d.x)} cy={geo.sy(d.y)} r={d.r ?? 5.5} fill={d.ring ? 'white' : d.color} stroke={d.color} strokeWidth={d.ring ? 3 : 1.5} />
        ))}
        {placeLabels(dots, geo.sx, geo.sy, W - 4).map((l, i) => (
          <text key={`l${i}`} x={l.x} y={l.y} textAnchor={l.anchor} fill={l.color} className="text-[10px] font-bold" paintOrder="stroke" stroke="white" strokeWidth={3} strokeLinejoin="round">
            {l.text}
          </text>
        ))}
      </svg>
    </figure>
  );
};

/* ─────────────── Biểu đồ quạt Monte Carlo ─────────────── */

export const FanChart: React.FC<{
  bands: { year: number; p5: number; p25: number; p50: number; p75: number; p95: number; invested: number }[];
  goal?: number | null;
  ariaLabel: string;
}> = ({ bands, goal, ariaLabel }) => {
  const W = 640;
  const H = 260;
  const padL = 64;
  const padR = 14;
  const padT = 12;
  const padB = 26;
  if (bands.length < 2) return null;
  const maxY = Math.max(...bands.map((b) => b.p95), goal ?? 0) * 1.05;
  const maxX = bands[bands.length - 1].year;
  const sx = (v: number) => padL + (v / maxX) * (W - padL - padR);
  const sy = (v: number) => padT + (1 - v / maxY) * (H - padT - padB);
  const area = (lo: keyof (typeof bands)[number], hi: keyof (typeof bands)[number]) =>
    `${bands.map((b, i) => `${i ? 'L' : 'M'}${sx(b.year).toFixed(1)},${sy(b[hi] as number).toFixed(1)}`).join(' ')} ${[...bands]
      .reverse()
      .map((b) => `L${sx(b.year).toFixed(1)},${sy(b[lo] as number).toFixed(1)}`)
      .join(' ')} Z`;
  const path = (k: keyof (typeof bands)[number]) => bands.map((b, i) => `${i ? 'L' : 'M'}${sx(b.year).toFixed(1)},${sy(b[k] as number).toFixed(1)}`).join(' ');
  const ticks = Array.from({ length: 5 }, (_, i) => (maxY * i) / 4);
  const xt = Array.from(new Set([0, Math.round(maxX / 4), Math.round(maxX / 2), Math.round((3 * maxX) / 4), maxX]));
  return (
    <figure className="space-y-1.5">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={ariaLabel}>
        {ticks.map((t, i) => (
          <g key={i}>
            <line x1={padL} x2={W - padR} y1={sy(t)} y2={sy(t)} className="stroke-paper-200 dark:stroke-ink-800" />
            <text x={padL - 5} y={sy(t) + 3} textAnchor="end" className="fill-ink-500 text-[10px]">
              {fmtVndShort(t)}
            </text>
          </g>
        ))}
        {xt.map((t) => (
          <text key={t} x={sx(t)} y={H - 8} textAnchor="middle" className="fill-ink-500 text-[10px]">
            {tx({ vi: `năm ${t}`, en: `yr ${t}`, zh: `第 ${t} 年` })}
          </text>
        ))}
        <path d={area('p5', 'p95')} fill="#146EBE" opacity={0.14} />
        <path d={area('p25', 'p75')} fill="#146EBE" opacity={0.28} />
        <path d={path('p50')} fill="none" stroke="#146EBE" strokeWidth={2.6} />
        <path d={path('invested')} fill="none" stroke="#64748B" strokeWidth={1.6} strokeDasharray="5 4" />
        {goal ? (
          <g>
            <line x1={padL} x2={W - padR} y1={sy(goal)} y2={sy(goal)} stroke="#059669" strokeDasharray="6 4" strokeWidth={1.5} />
            <text x={W - padR - 4} y={sy(goal) - 4} textAnchor="end" fill="#059669" className="text-[10px] font-bold">
              {tx({ vi: 'Mục tiêu', en: 'Goal', zh: '目标' })} {fmtVndShort(goal)}
            </text>
          </g>
        ) : null}
      </svg>
      <figcaption className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-ink-600 dark:text-ink-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block w-4 h-2.5 rounded-sm bg-[#146EBE]/30" /> P25–P75
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block w-4 h-2.5 rounded-sm bg-[#146EBE]/15" /> P5–P95
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block w-4 h-0.5 bg-[#146EBE]" /> {tx({ vi: 'Trung vị (P50)', en: 'Median (P50)', zh: '中位数（P50）' })}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block w-4 border-t-2 border-dashed border-slate-500" /> {tx({ vi: 'Tổng tiền đã góp', en: 'Total contributed', zh: '累计投入' })}
        </span>
      </figcaption>
    </figure>
  );
};

/* ─────────────── Thanh đôi: tỷ trọng tiền và tỷ trọng rủi ro ─────────────── */

export const DualBars: React.FC<{ a: number[]; b: number[]; aLabel: string; bLabel: string }> = ({ a, b, aLabel, bLabel }) => {
  const max = Math.max(100, ...a, ...b.map((x) => Math.abs(x)));
  return (
    <div className="space-y-2">
      <div className="flex gap-4 text-[11px] text-ink-600 dark:text-ink-300">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-2 rounded-sm bg-slate-400" /> {aLabel}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-2 rounded-sm bg-rose-500" /> {bLabel}
        </span>
      </div>
      {ASSET_KEYS.map((k, i) => (
        <div key={k} className="grid grid-cols-[6.5rem_1fr] items-center gap-2 text-[11px]">
          <span className="font-semibold truncate inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-sm" style={{ background: ASSET_META[k].color }} />
            {assetName(k)}
          </span>
          <div className="space-y-0.5">
            <div className="flex items-center gap-1.5">
              <div className="h-2 rounded-sm bg-slate-400" style={{ width: `${(Math.max(0, a[i]) / max) * 100}%` }} />
              <span className="tabular-nums text-ink-500">{fmtNum(a[i], 1)}%</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className={`h-2 rounded-sm ${b[i] < 0 ? 'bg-sky-500' : 'bg-rose-500'}`} style={{ width: `${(Math.abs(b[i]) / max) * 100}%` }} />
              <span className="tabular-nums font-bold">{fmtNum(b[i], 1)}%</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

/** Greedy label placement: try right/left, above/below; avoid boxes already used. */
function placeLabels(
  dots: { x: number; y: number; color: string; label?: string }[],
  sx: (v: number) => number,
  sy: (v: number) => number,
  maxX: number,
): { x: number; y: number; text: string; color: string; anchor: 'start' | 'end' }[] {
  const boxes: { x0: number; x1: number; y0: number; y1: number }[] = [];
  const out: { x: number; y: number; text: string; color: string; anchor: 'start' | 'end' }[] = [];
  for (const d of dots) {
    if (!d.label) continue;
    const cx = sx(d.x);
    const cy = sy(d.y);
    const w = d.label.length * 5.6 + 4;
    const tries: [number, number, 'start' | 'end'][] = [
      [cx + 8, cy - 6, 'start'], [cx + 8, cy + 13, 'start'], [cx - 8, cy - 6, 'end'], [cx - 8, cy + 13, 'end'],
      [cx + 8, cy - 18, 'start'], [cx + 8, cy + 25, 'start'], [cx - 8, cy - 18, 'end'], [cx - 8, cy + 25, 'end'],
    ];
    let pick = tries[0];
    for (const t of tries) {
      const x0 = t[2] === 'start' ? t[0] : t[0] - w;
      const b = { x0, x1: x0 + w, y0: t[1] - 10, y1: t[1] + 2 };
      if (b.x1 > maxX || b.x0 < 0) continue;
      if (!boxes.some((o) => b.x0 < o.x1 && b.x1 > o.x0 && b.y0 < o.y1 && b.y1 > o.y0)) { pick = t; break; }
    }
    const x0 = pick[2] === 'start' ? pick[0] : pick[0] - w;
    boxes.push({ x0, x1: x0 + w, y0: pick[1] - 10, y1: pick[1] + 2 });
    out.push({ x: pick[0], y: pick[1], text: d.label, color: d.color, anchor: pick[2] });
  }
  return out;
}
