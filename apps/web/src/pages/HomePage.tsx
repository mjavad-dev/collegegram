import AppShell from '../components/layout/AppShell';
import { useAuth } from '../context/auth';
import HomeFeed from '../components/feed/HomeFeed';

export default function HomePage() {
  const { logout } = useAuth();

  return (
    <AppShell>
      <HomeFeed />
      <div className="flex justify-center pt-[8px] lg:hidden">
        <button type="button" onClick={logout} className="cursor-pointer text-sub font-bold text-primary">
          خروج
        </button>
      </div>
    </AppShell>
  );
}
