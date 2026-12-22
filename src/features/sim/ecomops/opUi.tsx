/** Giao diện dùng chung của Phòng Vận hành Thương mại điện tử. Thành phần cơ bản dùng lại từ các phòng thí nghiệm khác. */
import type React from 'react';
import { getLanguage, tx } from '../../../core/i18n/i18nService.ts';
import { fmtNum } from '../defi/defiLabUi.tsx';
import { fmtVndShort } from '../macro/macroUi.tsx';

export { Explain, Formula, Panel, SectionCard, Seg, Slider, TriQuiz, TryIt, fmtNum } from '../defi/defiLabUi.tsx';
export { btnGhost, btnPrimary } from '../aidata/aiUi.tsx';
export { C, Note, SplitBar, Stat, t3 } from '../finance/pfUi.tsx';
export { LineChart } from '../monetary/mpUi.tsx';
export { CompareTable } from '../platform/pfUi.tsx';

export interface LessonProps {
  done: boolean;
  onPass: () => void;
  onSummary: (s: string) => void;
}

/** Tiền Việt gọn. Bản tiếng Trung giữ đủ chữ số dưới 1 triệu, vì làm tròn tới vạn sẽ biến 38.000 thành 4 vạn. */
export const money = (v: number): string => (getLanguage() === 'zh' && Math.abs(v) < 1e6 ? `${v < 0 ? '−' : ''}${fmtNum(Math.abs(v), 0)}越南盾` : fmtVndShort(v));
/** 0,125 → "12,5%". */
export const p100 = (v: number, d = 1): string => (Number.isFinite(v) ? `${fmtNum(v * 100, d)}%` : '—');
/** Số tiền gọn cho nhãn trục, đơn vị triệu đồng. */
export const axisM = (v: number): string => `${fmtNum(v / 1e6, 1)}${{ vi: ' tr', en: 'M', zh: '百万' }[getLanguage()] ?? ''}`;
export const units = (v: number, d = 0): string => `${fmtNum(v, d)} ${tx({ vi: 'món', en: 'units', zh: '件' })}`;

export const textareaCls = 'w-full h-36 rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 font-mono text-xs p-2.5';

export const Assumption: React.FC<{ children: React.ReactNode }> = ({ children }) => <p className="text-xs text-ink-500 leading-relaxed">{children}</p>;
