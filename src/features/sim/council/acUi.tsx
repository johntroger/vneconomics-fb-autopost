/** Giao diện dùng chung của Phòng Thí nghiệm Phản biện Khoa học. Thành phần cơ bản dùng lại từ các phòng thí nghiệm khác. */
import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { tx } from '../../../core/i18n/i18nService.ts';
import { btnGhost } from '../aidata/aiUi.tsx';

export { Explain, Formula, LineChart, LiveBadge, Panel, SectionCard, Seg, Slider, Stat, TriQuiz, TryIt, fmtNum } from '../defi/defiLabUi.tsx';
export { HBars, Histo, btnGhost, btnPrimary, num, pct } from '../aidata/aiUi.tsx';

export interface LessonProps {
  done: boolean;
  onPass: () => void;
  onSummary: (s: string) => void;
}

export const inputCls = 'w-full rounded-lg border border-paper-300 dark:border-ink-700 bg-white dark:bg-ink-950 text-sm px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#0F766E]/40';

export const CopyButton: React.FC<{ text: string; label?: string }> = ({ text, label }) => {
  const [state, setState] = useState<'idle' | 'ok' | 'err'>('idle');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState('ok');
    } catch {
      setState('err');
    }
    window.setTimeout(() => setState('idle'), 1800);
  };
  return (
    <button type="button" onClick={copy} className={btnGhost}>
      {state === 'ok' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
      {state === 'ok'
        ? tx({ vi: 'Đã chép', en: 'Copied', zh: '已复制' })
        : state === 'err'
          ? tx({ vi: 'Trình duyệt chặn sao chép', en: 'Copy blocked by browser', zh: '浏览器阻止复制' })
          : (label ?? tx({ vi: 'Sao chép', en: 'Copy', zh: '复制' }))}
    </button>
  );
};

export const Toggle: React.FC<{ checked: boolean; onChange: (v: boolean) => void; label: React.ReactNode; hint?: React.ReactNode }> = ({ checked, onChange, label, hint }) => (
  <label className={`flex items-start gap-2.5 rounded-lg border px-3 py-2.5 cursor-pointer text-sm ${checked ? 'border-[#0F766E] bg-teal-50 dark:bg-teal-950/30' : 'border-paper-300 dark:border-ink-700'}`}>
    <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 w-4 h-4 accent-[#0F766E]" />
    <span>
      <span className="font-semibold">{label}</span>
      {hint && <span className="block text-xs text-ink-500">{hint}</span>}
    </span>
  </label>
);

export type Tone = 'good' | 'warn' | 'bad' | 'info';
const TONES: Record<Tone, string> = {
  good: 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200',
  warn: 'border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200',
  bad: 'border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/30 text-red-900 dark:text-red-200',
  info: 'border-sky-300 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/30 text-sky-900 dark:text-sky-200',
};
export const Note: React.FC<{ tone: Tone; children: React.ReactNode }> = ({ tone, children }) => <div data-rp="note" data-tone={tone} className={`rounded-lg border px-3 py-2.5 text-sm leading-relaxed ${TONES[tone]}`}>{children}</div>;

export const Pill: React.FC<{ tone: Tone; children: React.ReactNode }> = ({ tone, children }) => <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-bold whitespace-nowrap ${TONES[tone]}`}>{children}</span>;
