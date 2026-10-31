import { NavLink } from 'react-router';
import { Check } from 'lucide-react';

const tabs = [
  { to: '/login', label: 'ورود' },
  { to: '/register', label: 'ثبت‌نام' },
];

export default function AuthTabs() {
  return (
    <nav
      aria-label="ورود و ثبت‌نام"
      className="flex items-center gap-[2px] rounded-full border border-outline bg-surface-container p-[3px]"
    >
      {tabs.map(({ to, label }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            `flex h-[32px] items-center justify-center gap-[6px] rounded-full px-[20px] text-[13.5px] leading-[18px] font-semibold transition-colors ${
              isActive ? 'bg-surface text-ink' : 'text-muted hover:text-ink'
            }`
          }
        >
          {({ isActive }) => (
            <>
              {isActive && <Check size={15} strokeWidth={2} />}
              {label}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
