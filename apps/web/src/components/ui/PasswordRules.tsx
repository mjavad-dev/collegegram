import { Check, Circle } from 'lucide-react';
import { passwordRules } from '../../lib/passwordRules';

export default function PasswordRules({ value }: { value: string }) {
  return (
    <ul className="-mt-[12px] flex flex-col gap-[4px] text-[12px] leading-[18px]">
      {passwordRules.map((rule) => {
        const ok = rule.test(value);
        return (
          <li key={rule.id} className={`flex items-center gap-[6px] ${ok ? 'text-ink' : 'text-muted'}`}>
            {ok ? (
              <Check size={14} strokeWidth={2} className="text-primary" />
            ) : (
              <Circle size={14} strokeWidth={1.75} />
            )}
            {rule.label}
          </li>
        );
      })}
    </ul>
  );
}