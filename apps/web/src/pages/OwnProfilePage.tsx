import AppShell from '../components/layout/AppShell';
import OwnProfile from '../components/ui/OwnProfile';
import { useAuth } from '../context/auth';

export default function OwnProfilePage() {
  const { user } = useAuth();

  return (
    <AppShell>
      <OwnProfile
        username={user?.username}
      />
    </AppShell>
  );
}