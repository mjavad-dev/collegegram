import Button from '../components/ui/Button';
import { useAuth } from '../context/auth';

export default function HomePage() {
  const { user, logout } = useAuth();

  return (
    <main className="flex min-h-screen items-center justify-center bg-page p-4">
      <div className="flex w-full max-w-[390px] flex-col items-center gap-[16px] rounded-shell bg-surface p-[32px] text-center">
        <h1 className="text-title font-extrabold text-ink">سلام {user?.username}</h1>
        <p className="text-sub text-muted">{user?.email}</p>
        <Button variant="outline" onClick={logout}>
          خروج
        </Button>
      </div>
    </main>
  );
}
