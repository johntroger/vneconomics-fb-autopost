import React from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-editorial-teal text-white hover:opacity-90 border border-transparent shadow-xs',
  secondary:
    'bg-ink-900 dark:bg-paper-100 text-white dark:text-ink-950 hover:opacity-90 border border-transparent',
  outline:
    'bg-paper-50 dark:bg-ink-900 text-ink-800 dark:text-paper-100 border border-paper-300 dark:border-ink-700 hover:border-editorial-teal',
  ghost:
    'bg-transparent text-ink-700 dark:text-ink-300 hover:bg-paper-200/70 dark:hover:bg-ink-800 border border-transparent',
  danger:
    'bg-rose-600 text-white hover:bg-rose-700 border border-transparent',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-xs min-h-[34px] rounded-lg',
  md: 'px-4 py-2 text-xs sm:text-sm min-h-[40px] rounded-xl',
  lg: 'px-5 py-2.5 text-sm min-h-[44px] rounded-xl',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', type = 'button', className = '', children, ...rest }, ref) => (
    <button
      ref={ref}
      type={type}
      className={`inline-flex items-center justify-center gap-1.5 font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-editorial-teal/60 disabled:opacity-50 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  ),
);

Button.displayName = 'Button';
