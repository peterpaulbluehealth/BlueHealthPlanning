import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Spinner } from './Spinner';

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  children: ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-brand-teal text-white hover:bg-teal-700 focus-visible:ring-brand-teal disabled:bg-brand-teal/50',
  secondary:
    'bg-brand-muted text-brand-fg border border-brand-border hover:bg-brand-sage/30 focus-visible:ring-brand-teal',
  danger:
    'bg-brand-destructive text-white hover:bg-red-700 focus-visible:ring-red-500 disabled:bg-brand-destructive/50',
  ghost:
    'bg-transparent text-brand-fg hover:bg-brand-muted focus-visible:ring-brand-teal',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-sm rounded-lg gap-1.5',
  md: 'px-4 py-2 text-sm rounded-xl gap-2',
  lg: 'px-6 py-3 text-base rounded-xl gap-2',
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  children,
  className = '',
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={disabled || loading}
      className={`
        inline-flex items-center justify-center font-medium transition-colors
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1
        disabled:pointer-events-none disabled:opacity-60
        ${variantClasses[variant]} ${sizeClasses[size]} ${className}
      `.trim()}
      {...props}
    >
      {loading && <Spinner size="sm" />}
      {children}
    </button>
  );
}
