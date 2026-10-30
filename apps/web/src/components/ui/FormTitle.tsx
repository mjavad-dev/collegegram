import type { ReactNode } from 'react';

type FormTitleProps = {
  title: ReactNode;
  subtitle?: ReactNode;
  align?: 'center' | 'start';
  className?: string;
};

export default function FormTitle({ title, subtitle, align = 'center', className = '' }: FormTitleProps) {
  return (
    <div
      className={`flex flex-col gap-[6px] ${align === 'center' ? 'items-center text-center' : 'items-start text-start'} ${className}`}
    >
      <h1 className="text-title font-extrabold text-ink">{title}</h1>
      {subtitle && <p className="text-sub text-muted">{subtitle}</p>}
    </div>
  );
}
