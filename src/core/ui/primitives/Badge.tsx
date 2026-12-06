import React from 'react';

export type BadgeTone = 'neutral' | 'teal' | 'amber' | 'emerald' | 'navy' | 'danger';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral:
    'bg-paper-200/80 dark:bg-ink-800 text-ink-700 dark:text-ink-300 border-paper-300 dark:border-ink-700',
  teal:
    'bg-editorial-teal/10 text-editorial-teal border-editorial-teal/25',
  amber:
    'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800',
  emerald:
    'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
  navy:
    'bg-sky-50 dark:bg-sky-950/40 text-sky-800 dark:text-sky-300 border-sky-200 dark:border-sky-800',
  danger:
    'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800',
};

export const Badge: React.FC<BadgeProps> = ({
  tone = 'neutral',
  className = '',
  children,
  ...rest
}) => (
  <span
    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[11px] font-semibold leading-tight ${TONE_CLASSES[tone]} ${className}`}
    {...rest}
  >
    {children}
  </span>
);
