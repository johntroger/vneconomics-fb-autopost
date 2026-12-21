/**
 * Giao diện dùng chung của Phòng Thí nghiệm Marketing. Thành phần cơ bản dùng lại từ Phòng Thí nghiệm DeFi và AI.
 */
import React from 'react';
import { tx } from '../../../core/i18n/i18nService.ts';

export { Explain, Formula, LineChart, LiveBadge, Panel, SectionCard, Seg, Slider, Stat, TriQuiz, TryIt, fmtNum } from '../defi/defiLabUi.tsx';
export { HBars, btnGhost, btnPrimary, num, pct } from '../aidata/aiUi.tsx';

const locale = () => tx({ vi: 'vi-VN', en: 'en-US', zh: 'zh-CN' });

/** Tiền VND: 1.250.000 ₫ hoặc dạng gọn 1,25 tr ₫. */
export function vnd(v: number, compact = false): string {
  if (!Number.isFinite(v)) return '—';
  if (compact && Math.abs(v) >= 1e6) {
    const m = v / 1e6;
    return `${m.toLocaleString(locale(), { maximumFractionDigits: Math.abs(m) >= 100 ? 0 : 1 })} ${tx({ vi: 'tr ₫', en: 'M VND', zh: '百万越南盾' })}`;
  }
  return `${Math.round(v).toLocaleString(locale())} ₫`;
}

/** Triệu VND (đơn vị của MMM và ngân sách). */
export const trVnd = (v: number, digits = 0): string =>
  Number.isFinite(v) ? `${v.toLocaleString(locale(), { maximumFractionDigits: digits })} ${tx({ vi: 'tr ₫', en: 'M VND', zh: '百万越南盾' })}` : '—';

export const usd = (v: number, digits = 2): string => (Number.isFinite(v) ? `$${v.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits })}` : '—');

export const pp = (v: number, digits = 2): string =>
  Number.isFinite(v) ? `${v >= 0 ? '+' : ''}${(v * 100).toLocaleString(locale(), { maximumFractionDigits: digits })} ${tx({ vi: 'điểm %', en: 'pp', zh: '个百分点' })}` : '—';

/** Bảng nhiệt đơn giản (ví dụ ma trận cohort). Giá trị 0–1. */
export const Heatmap: React.FC<{ rows: string[]; cols: string[]; values: (number | null)[][]; fmt?: (v: number) => string; ariaLabel: string }> = ({ rows, cols, values, fmt = (v) => `${Math.round(v * 100)}%`, ariaLabel }) => (
  <div className="overflow-x-auto" role="img" aria-label={ariaLabel}>
    <table className="text-[10px] tabular-nums border-separate border-spacing-0.5">
      <thead>
        <tr>
          <th />
          {cols.map((c) => (
            <th key={c} className="px-1 font-semibold text-ink-500">
              {c}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={r}>
            <th className="pr-2 text-left font-semibold text-ink-600 dark:text-ink-400 whitespace-nowrap">{r}</th>
            {cols.map((_, j) => {
              const v = values[i]?.[j];
              if (v === null || v === undefined) return <td key={j} />;
              const a = Math.max(0.06, Math.min(1, v));
              return (
                <td key={j} className="w-9 h-6 text-center rounded" style={{ background: `rgba(13,148,136,${a})`, color: a > 0.55 ? 'white' : undefined }}>
                  {fmt(v)}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

/** Cột chồng ngang (thác chi phí của một đơn hàng). */
export const StackBar: React.FC<{ parts: { label: string; value: number; color: string }[]; total: number; ariaLabel: string }> = ({ parts, total, ariaLabel }) => (
  <div className="space-y-1.5">
    <div className="flex h-6 rounded-lg overflow-hidden bg-paper-100 dark:bg-ink-900" role="img" aria-label={ariaLabel}>
      {parts.map((p, i) =>
        p.value > 0 ? <span key={i} title={`${p.label}: ${Math.round((p.value / total) * 100)}%`} style={{ width: `${Math.min(100, (p.value / total) * 100)}%`, background: p.color }} /> : null,
      )}
    </div>
    <div className="flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-ink-600 dark:text-ink-400">
      {parts.map((p, i) => (
        <span key={i} className="inline-flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-sm" style={{ background: p.color }} />
          {p.label}
        </span>
      ))}
    </div>
  </div>
);
