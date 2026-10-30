import type { ButtonHTMLAttributes } from 'react';

const variants = {
  primary: 'bg-primary text-on-primary text-button font-bold',
  outline: 'bg-surface border-[1.5px] border-outline text-ink text-input font-semibold',
};

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof variants;
  loading?: boolean;
};

export default function Button({
  variant = 'primary',
  loading = false,
  disabled,
  type = 'button',
  className = '',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`flex h-[48px] w-full cursor-pointer items-center justify-center rounded-full transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${className}`}
      {...props}
    >
      {loading ? 'لطفاً صبر کنید…' : children}
    </button>
  );
}
