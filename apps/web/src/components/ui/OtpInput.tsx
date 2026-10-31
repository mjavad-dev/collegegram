
import { useId, useState } from 'react';
import type { ChangeEvent } from 'react';
import { CircleCheck } from 'lucide-react';

export type OtpInputProps = {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  error?: string | null;
};

const OTP_LENGTH = 6;

function normalizeDigits(value: string): string {
  return value
    .replace(/[۰-۹]/g, (digit) =>
      String(digit.charCodeAt(0) - 1776),
    )
    .replace(/[٠-٩]/g, (digit) =>
      String(digit.charCodeAt(0) - 1632),
    )
    .replace(/\D/g, '')
    .slice(0, OTP_LENGTH);
}

export default function OtpInput({
  value,
  onChange,
  disabled = false,
  error,
}: OtpInputProps) {
  const id = useId();
  const [isFocused, setIsFocused] = useState(false);

  const errorId = `${id}-error`;
  const normalizedValue = normalizeDigits(value);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const nextValue = normalizeDigits(event.target.value);
    onChange(nextValue);
  }

  return (
    <div className="flex w-full flex-col gap-[6px]">
      <div
        className={`
          relative flex h-[48px] w-full items-center
          gap-[8px] rounded-field border-[1.5px]
          bg-surface-low px-[14px] transition-colors
          ${
            error
              ? 'border-error'
              : isFocused
                ? 'border-primary'
                : 'border-outline'
          }
          ${disabled ? 'cursor-not-allowed opacity-60' : ''}
        `}
      >
        <CircleCheck
          size={13}
          strokeWidth={1.7}
          className="shrink-0 text-muted"
        />

        <div
          dir="ltr"
          className="pointer-events-none flex flex-1 items-center justify-center gap-[10px]"
        >
          {Array.from({ length: OTP_LENGTH }, (_, index) => (
            <span
              key={index}
              className={`
                w-[12px] text-center text-input font-medium
                ${
                  normalizedValue[index]
                    ? 'text-ink'
                    : 'text-muted'
                }
              `}
            >
              {normalizedValue[index] || '–'}
            </span>
          ))}
        </div>

        <input
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={OTP_LENGTH}
          value={normalizedValue}
          onChange={handleChange}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          disabled={disabled}
          aria-label="کد تأیید شش رقمی"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className="absolute inset-0 h-full w-full cursor-text opacity-0"
        />
      </div>

      {error && (
        <p
          id={errorId}
          role="alert"
          className="text-[11px] leading-[20px] text-error"
        >
          {error}
        </p>
      )}
    </div>
  );
}
