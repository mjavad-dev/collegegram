import AppShell from '../components/layout/AppShell';
import { useAuth } from '../context/auth';

export default function HomePage() {
  const { user, logout } = useAuth();

  return (
    <AppShell>
      <div className="flex flex-col gap-[4px]">
        <h1 className="text-title font-extrabold text-ink">سلام {user?.username}</h1>
        <p className="text-sub text-muted">به کالج‌گرام خوش آمدید.</p>
        <button
          type="button"
          onClick={logout}
          className="mt-[12px] w-fit cursor-pointer text-sub font-bold text-primary lg:hidden"
        >
          خروج
        </button>
      </div>
    </AppShell>
  );
}
