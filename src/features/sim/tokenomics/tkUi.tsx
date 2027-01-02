/** Giao diện dùng chung của Phòng Thí nghiệm Tokenomics: bản thiết kế dùng chung cho các bài, định dạng, biểu đồ vùng chồng và cột. */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { getLanguage, tx } from '../../../core/i18n/i18nService.ts';
import { fmtNum, t3 } from '../finance/pfUi.tsx';
import { niceRange } from '../monetary/mpUi.tsx';
import { T, type Tri } from './tkData.ts';
import { clamp, DEFAULT_DESIGN, GROUP_IDS, type Design, type GroupId } from './tkModels.ts';
import type { TokenomicsLiveMap } from './useTokenomicsLive.ts';

export { btnGhost, btnPrimary, C, Explain, fmtNum, Note, Panel, pc, SectionCard, Seg, Slider, Stat, t3, TriQuiz, TryIt } from '../finance/pfUi.tsx';
export { LineChart, wholeTick } from '../monetary/mpUi.tsx';
export { CompareTable } from '../platform/pfUi.tsx';
export { CsvButton } from '../startup/suUi.tsx';

/** Công thức xuống dòng trên màn hình hẹp thay vì bị cắt. */
export const Formula: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <code className="block rounded-lg bg-ink-950 text-sky-200 font-mono text-[11px] sm:text-xs px-3 py-2 whitespace-pre-wrap break-words">{children}</code>
);

/** Bảng hai cột toàn chữ: cột phải được xuống dòng. */
export const FactTable: React.FC<{ head: [string, string]; rows: [string, string][] }> = ({ head, rows }) => (
  <table className="w-full text-xs">
    <thead className="text-left text-ink-500">
      <tr>{head.map((h) => <th key={h} className="py-1.5 pr-3 font-semibold">{h}</th>)}</tr>
    </thead>
    <tbody className="divide-y divide-paper-200 dark:divide-ink-800">
      {rows.map((r) => (
        <tr key={r[0]} className="align-top">
          <td className="py-1.5 pr-3 w-2/5 sm:w-1/3 text-ink-600 dark:text-ink-400">{r[0]}</td>
          <td className="py-1.5">{r[1]}</td>
        </tr>
      ))}
    </tbody>
  </table>
);

export interface LessonProps {
  design: Design;
  setDesign: (d: Design) => void;
  liveTokens?: TokenomicsLiveMap;
  done: boolean;
  onPass: () => void;
  onSummary: (s: string) => void;
}

export const GROUP: Record<GroupId, { name: Tri; color: string }> = {
  team: { name: T('Đội ngũ', 'Team', '团队'), color: '#257de0' },
  seed: { name: T('Vòng hạt giống', 'Seed round', '种子轮'), color: '#f47230' },
  priv: { name: T('Vòng riêng', 'Private round', '私募轮'), color: '#00b894' },
  public: { name: T('Bán đại chúng', 'Public sale', '公开发售'), color: '#f2a600' },
  community: { name: T('Cộng đồng, thưởng', 'Community and rewards', '社区与奖励'), color: '#ee7fac' },
  treasury: { name: T('Ngân khố', 'Treasury', '国库'), color: '#008a17' },
};
export const groupName = (g: GroupId): string => tx(GROUP[g].name);

/* ─────────────── Bản thiết kế ─────────────── */

const KEY = 'vne_tk_design_v1';
function loadDesign(): Design {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null') as Partial<Design> | null;
    if (!raw?.pct || !raw.vesting) return DEFAULT_DESIGN;
    const num = (x: unknown, lo: number, hi: number, d: number) => (typeof x === 'number' && Number.isFinite(x) ? clamp(x, lo, hi) : d);
    const price = num(raw.price, 0.01, 10, DEFAULT_DESIGN.price);
    const pct = {} as Design['pct'];
    const vesting = {} as Design['vesting'];
    for (const g of GROUP_IDS) {
      pct[g] = num(raw.pct[g], 0, 100, DEFAULT_DESIGN.pct[g]);
      const y = raw.vesting[g];
      const d = DEFAULT_DESIGN.vesting[g];
      vesting[g] = { tge: num(y?.tge, 0, 100, d.tge), cliff: num(y?.cliff, 0, 36, d.cliff), vest: num(y?.vest, 0, 60, d.vest), accrue: typeof y?.accrue === 'boolean' ? y.accrue : d.accrue };
    }
    const sum = GROUP_IDS.reduce((s, g) => s + pct[g], 0);
    if (Math.abs(sum - 100) > 0.5) return DEFAULT_DESIGN;
    return { supply: DEFAULT_DESIGN.supply, price, seedPrice: num(raw.seedPrice, 0.001, price, price / 10), privPrice: num(raw.privPrice, 0.001, price, price / 2.5), pct, vesting };
  } catch {
    return DEFAULT_DESIGN;
  }
}
export function useDesign(): [Design, (d: Design) => void] {
  const [design, set] = useState<Design>(loadDesign);
  const save = useCallback((d: Design) => {
    set(d);
    try {
      localStorage.setItem(KEY, JSON.stringify(d));
    } catch {
      // bỏ qua lỗi bộ nhớ
    }
  }, []);
  return [design, save];
}

/* ─────────────── Định dạng ─────────────── */

/** 1.110.000.000 → "1,11 tỷ" · "1.11B" · "11.1 亿". */
export function big(v: number, d = 1): string {
  if (!Number.isFinite(v)) return '—';
  const a = Math.abs(v);
  const s = v < 0 ? '−' : '';
  const lang = getLanguage();
  if (lang === 'zh') return a >= 1e8 ? `${s}${fmtNum(a / 1e8, d)} 亿` : a >= 1e4 ? `${s}${fmtNum(a / 1e4, d)} 万` : `${s}${fmtNum(a, 0)}`;
  if (a >= 1e9) return `${s}${fmtNum(a / 1e9, Math.max(d, 2))}${lang === 'en' ? 'B' : ' tỷ'}`;
  if (a >= 1e6) return `${s}${fmtNum(a / 1e6, d)}${lang === 'en' ? 'M' : ' triệu'}`;
  if (a >= 1e4 && lang === 'en') return `${s}${fmtNum(a / 1e3, d)}K`;
  return `${s}${fmtNum(a, 0)}`;
}
export const usd = (v: number, d = 1): string => (getLanguage() === 'en' ? `${v < 0 ? '−' : ''}$${big(Math.abs(v), d)}` : `${big(v, d)}${t3(' USD', '', '美元')}`);
export const price = (v: number): string => {
  const n = fmtNum(v, v >= 1 ? 2 : v >= 0.01 ? 3 : 5);
  return t3(`${n} USD`, `$${n}`, `${n} 美元`);
};
/** 0,125 → "12,5%". */
export const p100 = (v: number, d = 1): string => (Number.isFinite(v) ? `${fmtNum(v * 100, d)}%` : '—');
export const times = (v: number, d = 1): string => (Number.isFinite(v) ? t3(`${fmtNum(v, d)} lần`, `${fmtNum(v, d)}×`, `${fmtNum(v, d)} 倍`) : '—');
export const month = (n: number): string => t3(`tháng ${n}`, `month ${n}`, `第 ${n} 个月`);
/** Nhãn trục: chỉ hiện tháng nguyên. */
export const mTick = (v: number): string => fmtNum(Math.round(v), 0);

export const Assumption: React.FC<{ children: React.ReactNode }> = ({ children }) => <p className="text-xs text-ink-500 leading-relaxed">{children}</p>;

/* ─────────────── Thanh phân bổ ─────────────── */

export interface Slice { label: string; value: number; color: string }
export const StackRow: React.FC<{ title: React.ReactNode; right?: React.ReactNode; slices: Slice[] }> = ({ title, right, slices }) => {
  const total = slices.reduce((s, x) => s + Math.max(0, x.value), 0) || 1;
  return (
    <div className="space-y-1">
      <div className="flex justify-between gap-2 text-xs">
        <span className="font-semibold">{title}</span>
        <span className="tabular-nums text-ink-600 dark:text-ink-400 text-right">{right}</span>
      </div>
      <div className="flex h-7 rounded-lg overflow-hidden gap-0.5" role="img" aria-label={slices.map((x) => `${x.label} ${fmtNum((x.value / total) * 100, 1)}%`).join(', ')}>
        {slices.map((x) => {
          const w = (Math.max(0, x.value) / total) * 100;
          return w > 0.05 ? (
            <span key={x.label} style={{ width: `${w}%`, background: x.color }} title={`${x.label}: ${fmtNum(w, 1)}%`} className="flex items-center justify-center text-[11px] font-bold text-[#111] overflow-hidden">
              {w >= 9 ? `${fmtNum(w, 0)}%` : ''}
            </span>
          ) : null;
        })}
      </div>
    </div>
  );
};
export const Legend: React.FC<{ items: { label: string; color: string }[] }> = ({ items }) => (
  <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-ink-600 dark:text-ink-400">
    {items.map((x) => (
      <li key={x.label} className="inline-flex items-center gap-1.5">
        <span className="w-2.5 h-2.5 rounded-sm" style={{ background: x.color }} /> {x.label}
      </li>
    ))}
  </ul>
);
export const GroupLegend: React.FC<{ only?: (g: GroupId) => boolean }> = ({ only = () => true }) => <Legend items={GROUP_IDS.filter(only).map((g) => ({ label: groupName(g), color: GROUP[g].color }))} />;

/* ─────────────── Biểu đồ vùng chồng, biểu đồ cột ─────────────── */

function useWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(600);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(260, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return { ref, w };
}
const PAD = { l: 62, r: 10, t: 10, b: 24 };

interface PlotProps {
  n: number;
  max: number;
  height?: number;
  yFmt: (v: number) => string;
  xFmt?: (i: number) => string;
  /** Dòng chữ hiện khi trỏ hoặc chạm vào tháng i. */
  tip: (i: number) => string;
  ariaLabel: string;
  draw: (g: { x: (i: number) => number; y: (v: number) => number; band: number; hover: number | null }) => React.ReactNode;
}
/** Khung trục chung. Trỏ, chạm hoặc dùng phím mũi tên để đọc số từng tháng. */
const Plot: React.FC<PlotProps> = ({ n, max, height = 230, yFmt, xFmt = mTick, tip, ariaLabel, draw }) => {
  const { ref, w } = useWidth();
  const [hover, setHover] = useState<number | null>(null);
  const [, y1] = niceRange(0, Math.max(max, 1e-9));
  const band = (w - PAD.l - PAD.r) / Math.max(1, n);
  const x = (i: number) => PAD.l + i * band;
  const y = (v: number) => PAD.t + (1 - v / y1) * (height - PAD.t - PAD.b);
  const move = (e: React.PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    setHover(clamp(Math.floor((e.clientX - box.left - PAD.l) / band), 0, n - 1));
  };
  const step = Math.max(1, Math.ceil(n / (w < 420 ? 5 : 10) / 6) * 6);
  const at = hover ?? null;
  return (
    <div ref={ref} className="min-w-0">
      <p className="text-xs font-semibold tabular-nums min-h-[2.2em] leading-snug text-ink-700 dark:text-ink-400" aria-live="polite">
        {at === null ? t3('Trỏ hoặc chạm vào biểu đồ để xem từng mốc.', 'Point at or tap the chart to read each step.', '指向或点按图表查看各时点。') : tip(at)}
      </p>
      <svg
        viewBox={`0 0 ${w} ${height}`}
        className="w-full h-auto touch-pan-y outline-none focus-visible:ring-2 ring-[#146EBE] rounded"
        role="img"
        aria-label={ariaLabel}
        tabIndex={0}
        onPointerMove={move}
        onPointerDown={move}
        onPointerLeave={(e) => e.pointerType === 'mouse' && setHover(null)}
        onKeyDown={(e) => {
          if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
          e.preventDefault();
          setHover((h) => clamp((h ?? -1) + (e.key === 'ArrowRight' ? 1 : -1), 0, n - 1));
        }}
      >
        {[0, 1, 2, 3, 4].map((k) => (
          <g key={k}>
            <line x1={PAD.l} x2={w - PAD.r} y1={y((y1 * k) / 4)} y2={y((y1 * k) / 4)} className="stroke-paper-200 dark:stroke-ink-800" />
            <text x={PAD.l - 6} y={y((y1 * k) / 4) + 3.5} textAnchor="end" className="fill-ink-500 text-[11px]">
              {yFmt((y1 * k) / 4)}
            </text>
          </g>
        ))}
        {draw({ x, y, band, hover: at })}
        {Array.from({ length: n }, (_, i) => i).filter((i) => i % step === 0).map((i) => (
          <text key={i} x={x(i) + band / 2} y={height - 7} textAnchor="middle" className="fill-ink-500 text-[11px]">
            {xFmt(i)}
          </text>
        ))}
      </svg>
    </div>
  );
};

export const StackArea: React.FC<{ rows: { t: number; by: Record<GroupId, number>; circ: number }[]; ariaLabel: string; tip: (i: number) => string }> = ({ rows, ariaLabel, tip }) => (
  <Plot
    n={rows.length}
    max={Math.max(...rows.map((r) => r.circ))}
    yFmt={(v) => big(v)}
    ariaLabel={ariaLabel}
    tip={tip}
    draw={({ x, y, band, hover }) => {
      const base = rows.map(() => 0);
      return (
        <>
          {GROUP_IDS.map((g) => {
            const lo = [...base];
            rows.forEach((r, i) => (base[i] += r.by[g]));
            const mid = (i: number) => x(i) + band / 2;
            const top = base.map((v, i) => `${i ? 'L' : 'M'}${mid(i).toFixed(1)},${y(v).toFixed(1)}`).join('');
            const bottom = lo.map((v, i) => `L${mid(i).toFixed(1)},${y(v).toFixed(1)}`).reverse().join('');
            return <path key={g} d={`${top}${bottom}Z`} fill={GROUP[g].color} className="stroke-white dark:stroke-ink-950" strokeWidth={1.2} />;
          })}
          {hover !== null && <line x1={x(hover) + band / 2} x2={x(hover) + band / 2} y1={PAD.t} y2={y(0)} className="stroke-ink-900 dark:stroke-paper-50" strokeWidth={1.5} />}
        </>
      );
    }}
  />
);

export const Bars: React.FC<{ values: number[]; yFmt: (v: number) => string; xFmt?: (i: number) => string; tip: (i: number) => string; ariaLabel: string; hot?: (i: number) => boolean; height?: number }> = ({ values, yFmt, xFmt, tip, ariaLabel, hot, height = 180 }) => (
  <Plot
    n={values.length}
    max={Math.max(...values)}
    height={height}
    yFmt={yFmt}
    xFmt={xFmt}
    tip={tip}
    ariaLabel={ariaLabel}
    draw={({ x, y, band, hover }) => values.map((v, i) => {
      const h = Math.max(0, y(0) - y(v));
      const bw = Math.min(24, Math.max(1.5, band - 2));
      return h > 0 ? <rect key={i} x={x(i) + (band - bw) / 2} y={y(v)} width={bw} height={h} rx={Math.min(3, bw / 3)} fill={hot?.(i) ? '#DC2626' : '#257de0'} opacity={hover === null || hover === i ? 1 : 0.55} /> : null;
    })}
  />
);
