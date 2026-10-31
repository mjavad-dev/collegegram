
import { NavLink } from 'react-router';
import { Check } from 'lucide-react';

export default function AuthTabs() {
  return (
    <nav
      aria-label="ورود و ثبت‌نام"
      dir="rtl"
      className="flex items-center gap-[2px] rounded-full border border-[#DCD0C7] bg-[#F1E7DF] p-[2px]"
    >
      <NavLink
        to="/login"
        className={({ isActive }) =>
          `flex h-[32px] items-center justify-center gap-[6px] rounded-full px-[12px] text-[12px] font-semibold transition-colors ${
            isActive
              ? 'bg-white text-[#1F1A17]'
              : 'text-[#70655E] hover:text-[#1F1A17]'
          }`
        }
      >
        {({ isActive }) => (
          <>
            {isActive && <Check size={20} strokeWidth={1.5} />}
            <span>ورود</span>
          </>
        )}
      </NavLink>

      <NavLink
        to="/register"
        className={({ isActive }) =>
          `flex h-[32px] items-center justify-center gap-[6px] rounded-full px-[12px] text-[12px] font-semibold transition-colors ${
            isActive
              ? 'bg-white text-[#1F1A17]'
              : 'text-[#70655E] hover:text-[#1F1A17]'
          }`
        }
      >
        {({ isActive }) => (
          <>
            {isActive && <Check size={20} strokeWidth={1.5} />}
            <span>ثبت‌نام</span>
          </>
        )}
      </NavLink>
    </nav>
  );
}
