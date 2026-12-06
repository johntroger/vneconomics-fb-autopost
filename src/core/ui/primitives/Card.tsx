import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: 'none' | 'sm' | 'md' | 'lg';
  interactive?: boolean;
}

const PADDING_MAP = {
  none: '',
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
};

export const Card: React.FC<CardProps> = ({
  padding = 'md',
  interactive = false,
  className = '',
  children,
  ...rest
}) => (
  <div
    className={`rounded-2xl border border-paper-300 dark:border-ink-800 bg-paper-50 dark:bg-ink-900 ${
      interactive ? 'hover:border-editorial-teal/60 hover:shadow-md transition-all' : 'shadow-xs'
    } ${PADDING_MAP[padding]} ${className}`}
    {...rest}
  >
    {children}
  </div>
);
