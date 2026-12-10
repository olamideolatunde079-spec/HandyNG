import { ButtonHTMLAttributes, ReactNode } from 'react';
import { Spinner } from './LoadingState';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'danger'
  | 'destructive';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  children: ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-brand text-white border border-transparent hover:bg-brand-hover active:bg-brand-active focus-visible:ring-brand/30 disabled:bg-brand/45',
  secondary:
    'bg-brand-light text-brand border border-brand-border hover:bg-brand-subtle active:bg-brand-light focus-visible:ring-brand/25 disabled:opacity-55',
  outline:
    'bg-surface text-ink border border-line-strong hover:bg-canvas hover:border-ink-muted active:bg-line/40 focus-visible:ring-brand/25 disabled:opacity-55',
  ghost:
    'bg-transparent text-ink-secondary border border-transparent hover:bg-canvas hover:text-ink active:bg-line/60 focus-visible:ring-brand/20 disabled:opacity-50',
  danger:
    'bg-status-error text-white border border-transparent hover:bg-red-700 active:bg-red-800 focus-visible:ring-status-error/30 disabled:bg-status-error/45',
  destructive:
    'bg-status-error text-white border border-transparent hover:bg-red-700 active:bg-red-800 focus-visible:ring-status-error/30 disabled:bg-status-error/45',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'min-h-[36px] px-3.5 py-2 text-xs rounded-lg',
  md: 'min-h-[44px] px-5 py-2.5 text-sm rounded-xl',
  lg: 'min-h-[48px] px-7 py-3 text-sm rounded-xl',
};

export default function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  fullWidth = false,
  leftIcon,
  rightIcon,
  disabled,
  children,
  className = '',
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={disabled || loading}
      aria-busy={loading}
      className={`inline-flex items-center justify-center gap-2 font-semibold whitespace-nowrap
        transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2
        disabled:cursor-not-allowed select-none
        ${variantClasses[variant]} ${sizeClasses[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {loading ? (
        <Spinner
          size="xs"
          tone={variant === 'primary' || variant === 'danger' || variant === 'destructive' ? 'light' : 'brand'}
          label="Loading"
        />
      ) : (
        leftIcon && <span className="shrink-0 flex items-center">{leftIcon}</span>
      )}
      <span>{children}</span>
      {!loading && rightIcon && <span className="shrink-0 flex items-center">{rightIcon}</span>}
    </button>
  );
}
