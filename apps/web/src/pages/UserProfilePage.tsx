// import { useEffect, useState } from 'react';
// import { Navigate, useParams } from 'react-router';
// import { Share2 } from 'lucide-react';
// import AppShell from '../components/layout/AppShell';
// import UserHeader from '../components/profile/UserHeader';
// import LockedState from '../components/profile/LockedState';
// import UserPosts from '../components/profile/UserPosts';
// import FollowListModal from '../components/social/FollowListModal';
// import { useAuth } from '../context/auth';
// import { ApiError } from '../lib/apiClient';
// import { fetchUserProfile, type FollowListKind, type ProfileResponse } from '../lib/users';

// export default function UserProfilePage() {
//   const { username = '' } = useParams();
//   const { user: me } = useAuth();
//   const [data, setData] = useState<ProfileResponse | null>(null);
//   const [status, setStatus] = useState<'loading' | 'ready' | 'notFound' | 'error'>('loading');
//   const [reloadKey, setReloadKey] = useState(0);
//   const [listKind, setListKind] = useState<FollowListKind | null>(null);

//   useEffect(() => {
//     let cancelled = false;

//     async function load() {
//       setStatus('loading');

//       try {
//         const result = await fetchUserProfile(username);
//         if (cancelled) return;
//         setData(result);
//         setStatus('ready');
//       } catch (err) {
//         if (cancelled) return;
//         setData(null);
//         setStatus(err instanceof ApiError && err.status === 404 ? 'notFound' : 'error');
//       }
//     }

//     load();

//     return () => {
//       cancelled = true;
//     };
//   }, [username, reloadKey]);

//   const reload = () => setReloadKey((key) => key + 1);
//   const profile = data && data.user.username === username ? data : null;

//   if (me?.username === username) {
//     return <Navigate to="/profile" replace />;
//   }

//   let body;

//   if (status === 'notFound') {
//     body = <p className="py-[64px] text-center text-sub text-muted">این کاربر پیدا نشد.</p>;
//   } else if (status === 'error') {
//     body = (
//       <div role="alert" className="flex flex-col items-center gap-[12px] py-[64px] text-center">
//         <p className="text-sub text-muted">پروفایل بارگذاری نشد.</p>
//         <button type="button" onClick={reload} className="h-[36px] cursor-pointer rounded-full border border-outline bg-surface px-[20px] text-label font-bold text-ink">
//           تلاش دوباره
//         </button>
//       </div>
//     );
//   } else if (!profile || !profile.relationship) {
//     body = <p className="py-[64px] text-center text-sub text-muted">در حال بارگذاری…</p>;
//   } else {
//     const { user, relationship } = profile;
//     const locked = relationship.blockedByMe
//       ? 'blocked'
//       : user.isPrivate && relationship.following !== 'FOLLOWING'
//         ? 'private'
//         : null;

//     body = (
//       <>
//         <UserHeader user={user} isCloseFriend={relationship.isCloseFriend} onOpenList={setListKind}>
//           <div className="flex items-center gap-[8px]">
//             <div className="flex-1" />
//             <button type="button" aria-label="اشتراک‌گذاری" className="flex size-[36px] shrink-0 cursor-pointer items-center justify-center rounded-full bg-subtle text-ink">
//               <Share2 size={18} />
//             </button>
//           </div>
//         </UserHeader>

//         <div className="mt-[24px] border-t border-outline-variant pt-[16px]">
//           {locked ? <LockedState kind={locked} /> : <UserPosts username={user.username} />}
//         </div>

//         {listKind && (
//           <FollowListModal
//             open
//             onClose={() => setListKind(null)}
//             username={user.username}
//             kind={listKind}
//           />
//         )}
//       </>
//     );
//   }

//   return <AppShell>{body}</AppShell>;
// }





//تست


import { useEffect, useState } from 'react';
import { Navigate, useParams } from 'react-router';
import { Share2 } from 'lucide-react';
import AppShell from '../components/layout/AppShell';
import UserHeader from '../components/profile/UserHeader';
import LockedState from '../components/profile/LockedState';
import UserPosts from '../components/profile/UserPosts';
import FollowListModal from '../components/social/FollowListModal';
import FollowMenuDialog from '../components/social/FollowMenuDialog';
import { useAuth } from '../context/auth';
import { ApiError } from '../lib/apiClient';
import { fetchUserProfile, type FollowListKind, type ProfileResponse } from '../lib/users';

export default function UserProfilePage() {
  const { username = '' } = useParams();
  const { user: me } = useAuth();

  const [data, setData] = useState<ProfileResponse | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'notFound' | 'error'>('loading');
  const [reloadKey, setReloadKey] = useState(0);
  const [listKind, setListKind] = useState<FollowListKind | null>(null);
  const [isFollowMenuOpen, setIsFollowMenuOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setStatus('loading');

      try {
        const result = await fetchUserProfile(username);
        if (cancelled) return;
        setData(result);
        setStatus('ready');
      } catch (err) {
        if (cancelled) return;
        setData(null);
        setStatus(err instanceof ApiError && err.status === 404 ? 'notFound' : 'error');
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [username, reloadKey]);

  const reload = () => setReloadKey((key) => key + 1);
  const profile = data && data.user.username === username ? data : null;

  if (me?.username === username) {
    return <Navigate to="/profile" replace />;
  }

  let body;

  if (status === 'notFound') {
    body = <p className="py-[64px] text-center text-sub text-muted">این کاربر پیدا نشد.</p>;
  } else if (status === 'error') {
    body = (
      <div role="alert" className="flex flex-col items-center gap-[12px] py-[64px] text-center">
        <p className="text-sub text-muted">پروفایل بارگذاری نشد.</p>
        <button
          type="button"
          onClick={reload}
          className="h-[36px] cursor-pointer rounded-full border border-outline bg-surface px-[20px] text-label font-bold text-ink"
        >
          تلاش دوباره
        </button>
      </div>
    );
  } else if (!profile || !profile.relationship) {
    body = <p className="py-[64px] text-center text-sub text-muted">در حال بارگذاری…</p>;
  } else {
    const { user, relationship } = profile;

    const locked = relationship.blockedByMe
      ? 'blocked'
      : user.isPrivate && relationship.following !== 'FOLLOWING'
        ? 'private'
        : null;

    body = (
      <>
        <UserHeader user={user} isCloseFriend={relationship.isCloseFriend} onOpenList={setListKind}>
          <div className="flex items-center gap-[8px]">
            <div className="flex-1" />

            <button
              type="button"
              onClick={() => setIsFollowMenuOpen(true)}
              className="h-[36px] cursor-pointer rounded-full border border-outline bg-surface px-4 text-sm font-bold text-ink"
            >
              پیش‌نمایش منوی دنبال‌کردن
            </button>

            <button
              type="button"
              aria-label="اشتراک‌گذاری"
              className="flex size-[36px] shrink-0 cursor-pointer items-center justify-center rounded-full bg-subtle text-ink"
            >
              <Share2 size={18} />
            </button>
          </div>
        </UserHeader>

        <div className="mt-[24px] border-t border-outline-variant pt-[16px]">
          {locked ? <LockedState kind={locked} /> : <UserPosts username={user.username} />}
        </div>

        {listKind && (
          <FollowListModal
            open
            onClose={() => setListKind(null)}
            username={user.username}
            kind={listKind}
          />
        )}

        <FollowMenuDialog
          open={isFollowMenuOpen}
          onOpenChange={setIsFollowMenuOpen}
          username={user.username}
          onAddCloseFriend={() => console.log('Add close friend')}
          onUnfollow={() => console.log('Unfollow')}
          onBlock={() => console.log('Block')}
        />
      </>
    );
  }

  return <AppShell>{body}</AppShell>;
}
