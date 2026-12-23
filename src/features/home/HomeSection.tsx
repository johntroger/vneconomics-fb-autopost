import React from 'react';
import { Link } from 'react-router-dom';

export const WRAP = 'max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8';
export const LINK = 'font-semibold text-editorial-teal dark:text-emerald-400 hover:underline underline-offset-4';
export const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-editorial-teal';

/** Tiêu đề của một khối, kèm một câu giải thích và một đường dẫn đi tiếp. */
export const SectionHead: React.FC<{ id: string; title: string; sub?: string; to?: string; more?: string }> = ({ id, title, sub, to, more }) => (
  <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
    <div className="space-y-1.5 max-w-[68ch]">
      <h2 id={id} className="font-serif text-[1.65rem] sm:text-4xl font-bold tracking-tight leading-tight text-ink-950 dark:text-paper-50 [text-wrap:balance]">{title}</h2>
      {sub && <p className="text-sm sm:text-base text-ink-700 dark:text-paper-300 leading-relaxed">{sub}</p>}
    </div>
    {to && more && <Link to={to} className={`${LINK} ${FOCUS} text-sm shrink-0`}>{more}</Link>}
  </div>
);
