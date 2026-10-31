import { useState } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';

import TextField from './TextField';
import type { TextFieldProps } from './TextField';

type PasswordFieldProps = Omit<TextFieldProps, 'icon' | 'type' | 'end'>;

export default function PasswordField(props: PasswordFieldProps) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <TextField
      {...props}
      icon={Lock}
      type={showPassword ? 'text' : 'password'}
      end={
        <button
          type="button"
          onClick={() => setShowPassword((value) => !value)}
          aria-label={
            showPassword ? 'مخفی کردن گذرواژه' : 'نمایش گذرواژه'
          }
          className="shrink-0 cursor-pointer text-muted"
        >
          {showPassword ? (
            <EyeOff size={18} strokeWidth={1.75} />
          ) : (
            <Eye size={18} strokeWidth={1.75} />
          )}
        </button>
      }
    />
  );
}