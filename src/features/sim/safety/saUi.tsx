/** Giao diện dùng chung của Phòng An toàn số & Chống lừa đảo. Thành phần cơ bản dùng lại từ các phòng khác. */
import type React from 'react';
import { fmtNum } from '../defi/defiLabUi.tsx';

export { Explain, Formula, SectionCard, Seg, Slider, TriQuiz, TryIt, fmtNum } from '../defi/defiLabUi.tsx';
export { btnGhost, btnPrimary, HBars } from '../aidata/aiUi.tsx';
export { C, LineChart, Note, SplitBar, Stat, t3 } from '../finance/pfUi.tsx';
export { CopyButton, inputCls, Pill, type LessonProps, type Tone } from '../council/acUi.tsx';
export { Assumption, money } from '../ecomops/opUi.tsx';
export { CompareTable } from '../platform/pfUi.tsx';

export const p100 = (v: number, d = 0): string => (Number.isFinite(v) ? `${fmtNum(v * 100, d)}%` : '—');
export const ICON = 'w-5 h-5 text-[#9F1239] dark:text-rose-400';

/** Nút lựa chọn to, chạm được bằng ngón tay. */
export const Choice: React.FC<{ onClick: () => void; children: React.ReactNode; disabled?: boolean; active?: boolean }> = ({ onClick, children, disabled, active }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    aria-pressed={active}
    className={`w-full text-left rounded-xl border px-3.5 py-2.5 text-sm font-semibold transition-colors disabled:opacity-60 ${active ? 'border-[#9F1239] bg-rose-50 dark:bg-rose-950/30' : 'border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 hover:border-[#9F1239]'}`}
  >
    {children}
  </button>
);
