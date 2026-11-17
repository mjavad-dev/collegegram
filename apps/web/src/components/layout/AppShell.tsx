import type { ReactNode } from "react";
import { Link, useLocation } from "react-router";
import {
  Bell,
  Compass,
  House,
  LogOut,
  MessageCircle,
  Plus,
  Search,
  User,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { useAuth } from "../../context/auth";
import { safeImageSrc } from "../../lib/posts";
import logo from "../../assets/logo.png";
import { useCreatePost } from "../../context/createPost";

import { useState } from "react";
import { FollowRequestsDialog } from "../notifications/FollowRequestsDialog";

type NavItem = { label: string; icon: LucideIcon; to?: string };

const navItems: NavItem[] = [
  { label: "خانه", icon: House, to: "/home" },
  { label: "جست‌وجو", icon: Search },
  { label: "کاوش", icon: Compass, to: "/explore" },
  { label: "پیام‌ها", icon: MessageCircle },
  { label: "اعلان‌ها", icon: Bell },
  { label: "پروفایل", icon: User, to: "/profile" },
];

const glass = "border border-white/70 bg-white/60 backdrop-blur-[32px]";

function useIsActive() {
  const { pathname } = useLocation();
  return (to?: string) =>
    Boolean(to) && (pathname === to || pathname.startsWith(`${to}/`));
}

function UserAvatar({
  size,
  className = "",
}: {
  size: number;
  className?: string;
}) {
  const { user } = useAuth();
  const src = safeImageSrc(user?.avatarUrl ?? null);

  return src ? (
    <img
      src={src}
      alt=""
      style={{ width: size, height: size }}
      className={`shrink-0 rounded-full object-cover ${className}`}
    />
  ) : (
    <span
      style={{ width: size, height: size }}
      className={`flex shrink-0 items-center justify-center rounded-full bg-subtle text-muted ${className}`}
    >
      <UserRound size={Math.round(size * 0.55)} strokeWidth={1.75} />
    </span>
  );
}

function NavRail() {
  const [requestsOpen, setRequestsOpen] = useState(false);
  const { user, logout } = useAuth();
  const { openCreate } = useCreatePost();
  const isActive = useIsActive();

  return (
    <aside
      className={`fixed top-1/2 right-[24px] z-30 hidden h-[730px] max-h-[calc(100vh-48px)] w-[244px] -translate-y-1/2 flex-col rounded-[32px] p-[12px] shadow-[0_18px_56px_rgba(45,28,18,0.16)] lg:flex ${glass}`}
    >
      <div className="flex h-[52px] items-center gap-[10px] px-[16px]">
        <img src={logo} alt="" className="h-[22px] w-[36px] object-cover" />
        <span className="text-brand font-extrabold text-ink">کالج‌گرام</span>
      </div>
      <hr className="my-[4px] border-outline-variant" />

      <nav aria-label="منوی اصلی" className="mt-[12px] flex flex-col gap-[4px]">
        {navItems.map(({ label, icon: Icon, to }) => {
          const active = isActive(to);
          const classes = `flex h-[52px] items-center gap-[14px] rounded-full px-[16px] text-[14px] leading-[20px] font-semibold transition-colors ${
            active
              ? "bg-active text-on-active"
              : "text-muted hover:bg-surface-container/60 hover:text-ink"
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
              onClick={() => {
                if (label === "اعلان‌ها") {
                  setRequestsOpen(true);
                }
              }}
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
        <UserAvatar size={36} className="border-2 border-outline" />
        <Link
          to="/profile"
          aria-label="رفتن به پروفایل"
          className="flex min-w-0 flex-1 flex-col gap-[2px]"
        >
          <span className="truncate text-[13px] leading-[17px] font-semibold text-ink">
            {user?.displayName || user?.username}
          </span>
          <span
            dir="ltr"
            className="truncate text-right text-[11px] leading-[15px] text-muted"
          >
            @{user?.username}
          </span>
        </Link>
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
        onClick={openCreate}
        className="mt-[4px] flex h-[46px] cursor-pointer items-center justify-center gap-[8px] rounded-full bg-primary text-[14px] leading-[20px] font-bold text-on-primary transition-opacity hover:opacity-90"
      >
        <Plus size={18} strokeWidth={2} />
        ساخت
      </button>
      <FollowRequestsDialog
        open={requestsOpen}
        onOpenChange={setRequestsOpen}
      />
    </aside>
  );
}

function MobileTopBar() {
  const [requestsOpen, setRequestsOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 flex h-[56px] items-center justify-between border-b border-outline-variant bg-surface/95 px-[16px] backdrop-blur-[12px] lg:hidden">
      <Link to="/profile" className="flex items-center gap-[8px]">
        <img src={logo} alt="" className="h-[22px] w-[36px] object-cover" />
        <span className="text-brand font-extrabold text-ink">کالج‌گرام</span>
      </Link>
      <button
        type="button"
        aria-label="اعلان‌ها"
        className="flex size-[40px] cursor-pointer items-center justify-center rounded-full text-ink hover:bg-surface-container/60"
        onClick={() => setRequestsOpen(true)}
      >
        <Bell size={22} strokeWidth={1.75} />
      </button>
      <FollowRequestsDialog
        open={requestsOpen}
        onOpenChange={setRequestsOpen}
      />
    </header>
  );
}

function MobileDock() {
  const { openCreate } = useCreatePost();
  const isActive = useIsActive();

  const tab = (active: boolean) =>
    `flex h-[48px] flex-1 cursor-pointer items-center justify-center rounded-full transition-colors ${
      active ? "bg-active text-primary" : "text-muted hover:text-ink"
    }`;

  return (
    <nav
      aria-label="منوی اصلی"
      className={`fixed right-[12px] bottom-[12px] left-[12px] z-30 flex h-[56px] items-center gap-[4px] rounded-full px-[4px] shadow-[0_18px_48px_rgba(45,28,18,0.16)] lg:hidden ${glass}`}
    >
      <Link
        to="/home"
        aria-label="خانه"
        aria-current={isActive("/home") ? "page" : undefined}
        className={tab(isActive("/home"))}
      >
        <House size={23} strokeWidth={1.75} />
      </Link>
      <Link
        to="/explore"
        aria-label="کاوش"
        aria-current={isActive("/explore") ? "page" : undefined}
        className={tab(isActive("/explore"))}
      >
        <Compass size={23} strokeWidth={1.75} />
      </Link>
      <span className="flex flex-1 justify-center">
        <button
          type="button"
          aria-label="ساخت"
          onClick={openCreate}
          className="flex size-[44px] cursor-pointer items-center justify-center rounded-full bg-primary text-on-primary shadow-[0_8px_20px_rgba(185,68,24,0.32)]"
        >
          <Plus size={22} strokeWidth={2} />
        </button>
      </span>
      <button type="button" aria-label="پیام‌ها" className={tab(false)}>
        <MessageCircle size={23} strokeWidth={1.75} />
      </button>
      <Link
        to="/profile"
        aria-label="پروفایل"
        aria-current={isActive("/profile") ? "page" : undefined}
        className={tab(isActive("/profile"))}
      >
        <User size={23} strokeWidth={1.75} />
      </Link>
    </nav>
  );
}

export default function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-surface">
      <MobileTopBar />
      <NavRail />
      <main className="px-[16px] pt-[16px] pb-[96px] lg:pt-[56px] lg:pr-[292px] lg:pb-[40px] xl:pr-[16px]">
        <div className="mx-auto w-full max-w-[696px]">{children}</div>
      </main>
      <MobileDock />
    </div>
  );
}
