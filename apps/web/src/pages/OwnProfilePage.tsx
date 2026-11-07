import AppShell from '../components/layout/AppShell';
import OwnProfile from '../components/ui/OwnProfile';
import { useAuth } from '../context/auth';
import PostGrid from '../components/ui/PostGrid';

export default function OwnProfilePage() {
  const { user } = useAuth();

  return (
    <AppShell>
      <OwnProfile
        username={user?.username}
        postsPanel={<PostGrid />}
      />
    </AppShell>
  );
}