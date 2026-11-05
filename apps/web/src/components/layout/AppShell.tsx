import type { ReactNode } from "react";
import { Link } from "react-router";
import {
  Bell,
  Compass,
  House,
  LogOut,
  MessageCircle,
  Plus,
  Search,
  User,
  type LucideIcon,
} from "lucide-react";
import { useAuth } from "../../context/auth";
import logo from "../../assets/logo.png";
import avatar from "../../assets/avatar.png";

type NavItem = { label: string; icon: LucideIcon; to?: string };

const navItems: NavItem[] = [
  { label: "خانه", icon: House, to: "/home" },
  { label: "جست‌وجو", icon: Search },
  { label: "کاوش", icon: Compass },
  { label: "پیام‌ها", icon: MessageCircle },
  { label: "اعلان‌ها", icon: Bell },
  { label: "پروفایل", icon: User, to: "/profile" },
];

const glass = "border border-white/70 bg-white/60 backdrop-blur-[32px]";

function NavRail() {
  const { user, logout } = useAuth();

  return (
    <aside
      className={`fixed top-1/2 right-[24px] hidden h-[730px] max-h-[calc(100vh-48px)] w-[244px] -translate-y-1/2 flex-col rounded-[32px] p-[12px] shadow-[0_18px_56px_rgba(45,28,18,0.16)] lg:flex ${glass}`}
    >
      <div className="flex h-[52px] items-center gap-[10px] px-[16px]">
        <img src={logo} alt="" className="h-[22px] w-[36px] object-cover" />
        <span className="text-brand font-extrabold text-ink">کالج‌گرام</span>
      </div>
      <hr className="my-[4px] border-outline-variant" />

      <nav className="mt-[12px] flex flex-col gap-[4px]">
        {navItems.map(({ label, icon: Icon, to }) => {
          const active = to === "/home";
          const classes = `flex h-[52px] items-center gap-[14px] rounded-full px-[16px] text-[14px] leading-[20px] font-semibold ${
            active
              ? "bg-active text-on-active"
              : "text-muted hover:bg-surface-container/60"
          }`;
          const content = (
            <>
              <Icon
                size={22}
                strokeWidth={1.75}
                className={active ? "text-primary" : ""}
              />
              {label}
            </>
          );
          return to ? (
            <Link
              key={label}
              to={to}
              aria-current={active ? "page" : undefined}
              className={classes}
            >
              {content}
            </Link>
          ) : (
            <button
              key={label}
              type="button"
              className={`${classes} cursor-pointer`}
            >
              {content}
            </button>
          );
        })}
      </nav>

      <div className="flex-1" />
      <hr className="my-[4px] border-outline-variant" />

      <div className="flex h-[48px] items-center gap-[12px] px-[16px]">
        <img
          src={avatar}
          alt=""
          className="size-[36px] shrink-0 rounded-full border-2 border-outline object-cover"
        />
        <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
          <span className="truncate text-[13px] leading-[17px] font-semibold text-ink">
            {user?.username}
          </span>
          <span
            dir="ltr"
            className="truncate text-right text-[11px] leading-[15px] text-muted"
          >
            {user?.email}
          </span>
        </div>
        <button
          type="button"
          onClick={logout}
          aria-label="خروج"
          title="خروج"
          className="shrink-0 cursor-pointer text-muted hover:text-primary"
        >
          <LogOut size={18} strokeWidth={1.75} />
        </button>
      </div>

      <button
        type="button"
        className="mt-[4px] flex h-[46px] cursor-pointer items-center justify-center gap-[8px] rounded-full bg-primary text-[14px] leading-[20px] font-bold text-on-primary"
      >
        <Plus size={18} strokeWidth={2} />
        ساخت
      </button>
    </aside>
  );
}

function MobileTabBar() {
  return (
    <nav
      className={`fixed right-[12px] bottom-[12px] left-[12px] flex h-[64px] items-center gap-[8px] rounded-full p-[8px] shadow-[0_18px_48px_rgba(45,28,18,0.16)] lg:hidden ${glass}`}
    >
      <Link
        to="/home"
        aria-label="خانه"
        aria-current="page"
        className="flex h-[48px] flex-1 items-center justify-center rounded-full bg-active text-primary"
      >
        <House size={23} strokeWidth={1.75} />
      </Link>
      <button
        type="button"
        aria-label="کاوش"
        className="flex h-[48px] flex-1 cursor-pointer items-center justify-center text-muted"
      >
        <Compass size={23} strokeWidth={1.75} />
      </button>
      <span className="flex flex-1 justify-center">
        <button
          type="button"
          aria-label="ساخت"
          className="flex size-[48px] cursor-pointer items-center justify-center rounded-full bg-primary text-on-primary shadow-[0_8px_20px_rgba(185,68,24,0.32)]"
        >
          <Plus size={22} strokeWidth={2} />
        </button>
      </span>
      <button
        type="button"
        aria-label="اعلان‌ها"
        className="relative flex h-[48px] flex-1 cursor-pointer items-center justify-center text-muted"
      >
        <Bell size={23} strokeWidth={1.75} />
        <span className="absolute top-[9px] right-[calc(50%-14px)] size-[8px] rounded-full bg-error" />
      </button>
      <Link
        to="/profile"
        aria-label="پروفایل"
        className="flex h-[48px] flex-1 cursor-pointer items-center justify-center"
      >
        <img
          src={avatar}
          alt=""
          className="size-[28px] rounded-full border-2 border-white/70 object-cover"
        />
      </Link>
    </nav>
  );
}

export default function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-page">
      <NavRail />
      <main className="px-[16px] pt-[24px] pb-[100px] lg:pr-[292px] lg:pb-[24px]">
        {children}
      </main>
      <MobileTabBar />
    </div>
  );
}
