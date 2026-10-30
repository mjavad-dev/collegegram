import { useId, type ComponentProps, type ComponentType, type ReactNode } from 'react';

export type TextFieldProps = ComponentProps<'input'> & {
  label: string;
  icon?: ComponentType<{ size?: number; strokeWidth?: number; className?: string }>;
  end?: ReactNode;
  error?: string | null;
  labelEnd?: ReactNode;
};

export default function TextField({
  label,
  icon: Icon,
  end,
  error,
  labelEnd,
  className = '',
  ref,
  ...inputProps
}: TextFieldProps) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className={`flex w-full flex-col gap-[6px] ${className}`}>
      <div className="flex items-center justify-between">
        <label htmlFor={id} className="text-label font-semibold text-muted">
          {label}
        </label>
        {labelEnd}
      </div>
      <div
        className={`flex h-[48px] items-center gap-[8px] rounded-field border-[1.5px] bg-surface-low px-[14px] transition-colors ${
          error ? 'border-error' : 'border-outline focus-within:border-primary'
        }`}
      >
        {Icon && <Icon size={20} strokeWidth={1.75} className="shrink-0 text-muted" />}
        <input
          ref={ref}
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className="h-full min-w-0 flex-1 bg-transparent text-input text-ink outline-none placeholder:text-muted"
          {...inputProps}
        />
        {end}
      </div>
      {error && (
        <p id={errorId} role="alert" className="text-[11px] leading-[20px] text-error">
          {error}
        </p>
      )}
    </div>
  );
}
