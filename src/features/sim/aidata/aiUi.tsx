/**
 * Giao diện dùng chung của Phòng Thí nghiệm AI & Dữ liệu: biểu đồ cột, histogram, ma trận nhầm lẫn, cây quyết định.
 * Các thành phần cơ bản (thanh trượt, biểu đồ đường, câu đố) dùng lại từ Phòng Thí nghiệm DeFi.
 */
import React from 'react';
import { tx } from '../../../core/i18n/i18nService.ts';
import type { Confusion, TreeNode } from './aiModels.ts';
import { CREDIT_FEATURES } from './aiData.ts';

export { Explain, Formula, LineChart, LiveBadge, Panel, SectionCard, Seg, Slider, Stat, TriQuiz, TryIt, fmtNum, fmtPct } from '../defi/defiLabUi.tsx';

export const pct = (v: number, digits = 1): string =>
  Number.isFinite(v) ? `${(v * 100).toLocaleString(tx({ vi: 'vi-VN', en: 'en-US', zh: 'zh-CN' }), { maximumFractionDigits: digits })}%` : '—';

export const num = (v: number, digits = 3): string =>
  Number.isFinite(v) ? v.toLocaleString(tx({ vi: 'vi-VN', en: 'en-US', zh: 'zh-CN' }), { maximumFractionDigits: digits, minimumFractionDigits: 0 }) : '—';

export const featureName = (j: number): string => {
  const f = CREDIT_FEATURES[j];
  if (f) return tx(f.name);
  const k = j - CREDIT_FEATURES.length;
  return k === 0 ? tx({ vi: 'Cờ: thiếu số tiền', en: 'Flag: amount missing', zh: '标记：金额缺失' }) : tx({ vi: 'Cờ: thiếu tuổi', en: 'Flag: age missing', zh: '标记：年龄缺失' });
};

/** Biểu đồ cột ngang có giá trị âm/dương. */
export const HBars: React.FC<{ rows: { label: string; value: number; color?: string; note?: string }[]; fmt?: (v: number) => string; ariaLabel: string }> = ({ rows, fmt = (v) => num(v), ariaLabel }) => {
  const max = Math.max(1e-12, ...rows.map((r) => Math.abs(r.value)));
  const hasNeg = rows.some((r) => r.value < 0);
  return (
    <div data-rp="bars" className="space-y-1.5" role="img" aria-label={ariaLabel}>
      {rows.map((r, i) => {
        const w = (Math.abs(r.value) / max) * (hasNeg ? 50 : 100);
        const color = r.color ?? (r.value >= 0 ? '#146EBE' : '#DC2626');
        return (
          <div key={i} className="grid grid-cols-[minmax(0,11rem)_1fr_auto] sm:grid-cols-[minmax(0,15rem)_1fr_auto] items-center gap-2 text-[11px]">
            <span className="truncate text-ink-700 dark:text-ink-300" title={r.label}>
              {r.label}
            </span>
            <span className="relative h-3 rounded bg-paper-100 dark:bg-ink-900 overflow-hidden">
              {hasNeg && <span className="absolute left-1/2 top-0 bottom-0 w-px bg-ink-300 dark:bg-ink-700" />}
              <span
                className="absolute top-0 bottom-0 rounded"
                style={{ background: color, width: `${w}%`, left: hasNeg ? (r.value >= 0 ? '50%' : `${50 - w}%`) : 0 }}
              />
            </span>
            <span className="tabular-nums font-semibold w-16 text-right">
              {fmt(r.value)}
              {r.note ? <span className="block text-[9px] font-normal text-ink-500">{r.note}</span> : null}
            </span>
          </div>
        );
      })}
    </div>
  );
};

/** Histogram SVG cho một hoặc hai phân phối chồng lên nhau. */
export const Histo: React.FC<{ a: number[]; b?: number[]; aLabel: string; bLabel?: string; labels?: string[]; height?: number; ariaLabel: string }> = ({ a, b, aLabel, bLabel, labels, height = 140, ariaLabel }) => {
  const W = 640;
  const H = height;
  const n = a.length;
  const max = Math.max(1e-12, ...a, ...(b ?? []));
  const bw = (W - 20) / n;
  return (
    <figure className="space-y-1">
      <svg viewBox={`0 0 ${W} ${H + 18}`} className="w-full h-auto" role="img" aria-label={ariaLabel}>
        {a.map((v, i) => (
          <rect key={`a${i}`} x={10 + i * bw + 1} y={H - (v / max) * H} width={b ? bw / 2 - 1 : bw - 2} height={(v / max) * H} fill="#146EBE" opacity={0.85} />
        ))}
        {b?.map((v, i) => (
          <rect key={`b${i}`} x={10 + i * bw + bw / 2} y={H - (v / max) * H} width={bw / 2 - 1} height={(v / max) * H} fill="#F59E0B" opacity={0.9} />
        ))}
        {labels?.map((l, i) =>
          i % Math.ceil(n / 8) === 0 ? (
            <text key={`l${i}`} x={10 + i * bw + bw / 2} y={H + 13} textAnchor="middle" className="fill-ink-500 text-[10px]">
              {l}
            </text>
          ) : null,
        )}
      </svg>
      <figcaption className="flex gap-4 text-[11px] text-ink-600 dark:text-ink-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-[#146EBE]" /> {aLabel}
        </span>
        {b && bLabel && (
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-[#F59E0B]" /> {bLabel}
          </span>
        )}
      </figcaption>
    </figure>
  );
};

/** Ma trận nhầm lẫn 2×2 cho bài chấm điểm tín dụng (1 = nợ xấu). */
export const ConfusionGrid: React.FC<{ c: Confusion; costFn?: number; costFp?: number }> = ({ c, costFn, costFp }) => {
  const cell = (label: string, v: number, tone: string, hint?: string) => (
    <div className={`rounded-lg p-2.5 text-center ${tone}`}>
      <div className="text-[10px] font-semibold opacity-80">{label}</div>
      <div className="text-xl font-bold tabular-nums">{v}</div>
      {hint && <div className="text-[10px] opacity-80">{hint}</div>}
    </div>
  );
  return (
    <div className="grid grid-cols-[auto_1fr_1fr] gap-1.5 text-xs items-center">
      <span />
      <span className="text-center text-[10px] font-semibold text-ink-500">{tx({ vi: 'Dự báo: xấu (từ chối)', en: 'Predicted: bad (reject)', zh: '预测：坏（拒绝）' })}</span>
      <span className="text-center text-[10px] font-semibold text-ink-500">{tx({ vi: 'Dự báo: tốt (duyệt)', en: 'Predicted: good (approve)', zh: '预测：好（批准）' })}</span>
      <span className="text-[10px] font-semibold text-ink-500 [writing-mode:vertical-rl] rotate-180">{tx({ vi: 'Thật: xấu', en: 'Actual: bad', zh: '实际：坏' })}</span>
      {cell(tx({ vi: 'Bắt đúng (TP)', en: 'Caught (TP)', zh: '正确识别（TP）' }), c.tp, 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200')}
      {cell(tx({ vi: 'Bỏ sót (FN)', en: 'Missed (FN)', zh: '漏判（FN）' }), c.fn, 'bg-red-100 text-red-900 dark:bg-red-950 dark:text-red-200', costFn !== undefined ? `× ${costFn} = ${c.fn * costFn}` : undefined)}
      <span className="text-[10px] font-semibold text-ink-500 [writing-mode:vertical-rl] rotate-180">{tx({ vi: 'Thật: tốt', en: 'Actual: good', zh: '实际：好' })}</span>
      {cell(tx({ vi: 'Từ chối nhầm (FP)', en: 'Wrongly rejected (FP)', zh: '误拒（FP）' }), c.fp, 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200', costFp !== undefined ? `× ${costFp} = ${c.fp * costFp}` : undefined)}
      {cell(tx({ vi: 'Duyệt đúng (TN)', en: 'Correctly approved (TN)', zh: '正确批准（TN）' }), c.tn, 'bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-200')}
    </div>
  );
};

/** Hiển thị cây quyết định dạng quy tắc lồng nhau (giới hạn độ sâu hiển thị). */
export const TreeView: React.FC<{ node: TreeNode; maxShow?: number; depth?: number; names?: (j: number) => string }> = ({ node, maxShow = 3, depth = 0, names = featureName }) => {
  const risk = node.p;
  const badge = (
    <span className={`inline-block rounded px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${risk >= 0.5 ? 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300' : risk >= 0.3 ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300' : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'}`}>
      {pct(risk, 0)} {tx({ vi: 'xấu', en: 'bad', zh: '坏' })} · n={node.n}
    </span>
  );
  if (!node.left || !node.right || node.feature === undefined) return <div className="text-[11px]">🍃 {badge}</div>;
  if (depth >= maxShow) return <div className="text-[11px] text-ink-500">… {badge}</div>;
  const f = node.feature;
  const binary = Boolean(CREDIT_FEATURES[f]?.binary) || f >= CREDIT_FEATURES.length;
  const thr = node.threshold as number;
  const condL = binary ? `${names(f)}: ${tx({ vi: 'không', en: 'no', zh: '否' })}` : `${names(f)} ≤ ${num(thr, 1)}`;
  const condR = binary ? `${names(f)}: ${tx({ vi: 'có', en: 'yes', zh: '是' })}` : `${names(f)} > ${num(thr, 1)}`;
  return (
    <div className="space-y-1">
      {depth === 0 && <div className="text-[11px]">{badge}</div>}
      <div className="pl-3 border-l-2 border-paper-300 dark:border-ink-700 space-y-1">
        <div className="text-[11px]">
          <span className="font-semibold text-[#146EBE]">{condL}</span> → <TreeView node={node.left} maxShow={maxShow} depth={depth + 1} names={names} />
        </div>
        <div className="text-[11px]">
          <span className="font-semibold text-[#146EBE]">{condR}</span> → <TreeView node={node.right} maxShow={maxShow} depth={depth + 1} names={names} />
        </div>
      </div>
    </div>
  );
};

export const btnPrimary = 'inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#146EBE] hover:bg-[#0f5a9c] disabled:opacity-60 text-white text-xs font-bold px-3 py-2';
export const btnGhost = 'inline-flex items-center justify-center gap-1.5 rounded-lg border border-paper-300 dark:border-ink-700 hover:border-[#146EBE] disabled:opacity-50 text-xs font-semibold px-3 py-2';
