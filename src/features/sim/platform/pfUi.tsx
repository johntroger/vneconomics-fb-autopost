/** Giao diện dùng chung của Phòng Thí nghiệm Kinh tế nền tảng, dựa trên bộ thành phần của Phòng Thí nghiệm DeFi. */
import React from 'react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { fmtNum } from '../defi/defiLabUi.tsx';

export { Explain, Formula, LineChart, Panel, SectionCard, Seg, Slider, Stat, TriQuiz, TryIt, fmtNum } from '../defi/defiLabUi.tsx';
export { HBars, btnGhost, btnPrimary, pct } from '../aidata/aiUi.tsx';

export interface LessonProps {
  done: boolean;
  onPass: () => void;
  onSummary: (s: string) => void;
}

export const BLUE = '#146EBE';
export const ORANGE = '#EA580C';
export const GREEN = '#059669';
export const RED = '#DC2626';
export const GREY = '#64748B';

/** Nghìn đồng. */
export const k = (v: number, d = 0): string => `${fmtNum(v, d)}${tx({ vi: ' nghìn ₫', en: 'k VND', zh: ' 千越南盾' })}`;
/** Tỷ đồng. */
export const ty = (v: number, d = 0): string => `${fmtNum(v, d)}${tx({ vi: ' tỷ ₫', en: 'bn VND', zh: ' 十亿越南盾' })}`;
export const p100 = (v: number, d = 0): string => `${fmtNum(v * 100, d)}%`;

/** Lưới con số so sánh giữa nhiều phương án; cột đầu là tên chỉ tiêu. */
export const CompareTable: React.FC<{ head: string[]; rows: (string | React.ReactNode)[][]; strongCol?: number }> = ({ head, rows, strongCol }) => (
  <div className="overflow-x-auto">
    <table className="w-full text-xs tabular-nums">
      <thead className="text-left text-ink-500">
        <tr>
          {head.map((h, i) => (
            <th key={i} className="py-1.5 pr-3 font-semibold whitespace-nowrap">
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-paper-200 dark:divide-ink-800">
        {rows.map((r, i) => (
          <tr key={i}>
            {r.map((c, j) => (
              <td key={j} className={`py-1.5 pr-3 whitespace-nowrap ${j === 0 ? 'text-ink-600 dark:text-ink-400' : j === strongCol ? 'font-bold' : ''}`}>
                {c}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export const Verdict: React.FC<{ tone: 'good' | 'bad' | 'warn'; children: React.ReactNode }> = ({ tone, children }) => (
  <p
    role="status"
    data-rp="note"
    data-tone={tone}
    className={`text-sm font-semibold rounded-lg px-3 py-2 border ${
      tone === 'good'
        ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900 text-emerald-900 dark:text-emerald-200'
        : tone === 'bad'
          ? 'bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-900 text-red-900 dark:text-red-200'
          : 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900 text-amber-900 dark:text-amber-200'
    }`}
  >
    {children}
  </p>
);
