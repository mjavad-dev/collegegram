import type { ReactNode } from 'react';
import { Link2, Star } from 'lucide-react';
import Avatar from '../ui/Avatar';
import ProfileStats from './ProfileStats';
import type { FollowListKind, UserProfile } from '../../lib/users';

type Props = {
  user: UserProfile;
  isCloseFriend: boolean;
  onOpenList: (kind: FollowListKind) => void;
  children?: ReactNode;
};

export default function UserHeader({ user, isCloseFriend, onOpenList, children }: Props) {
  const name = user.displayName || user.username;
  const link = user.website && (/^https?:\/\//.test(user.website) ? user.website : `https://${user.website}`);

  return (
    <section className="flex flex-col gap-[16px]">
      <div className="flex items-start gap-[16px] md:gap-[32px]">
        <Avatar src={user.avatarUrl} name={name} size={88} />
        <div className="flex min-w-0 flex-1 flex-col gap-[6px]">
          <p dir="ltr" className="text-right text-label text-muted">@{user.username}</p>
          <h1 className="text-[20px] leading-[30px] font-bold text-ink">{name}</h1>
          {isCloseFriend && (
            <span className="inline-flex w-fit items-center gap-[4px] rounded-full bg-[#e6f4ea] px-[10px] py-[2px] text-label font-bold text-[#1e7a46]">
              <Star size={12} />
              جمع صمیمی
            </span>
          )}
          <ProfileStats
            postsCount={user.postsCount}
            followersCount={user.followersCount}
            followingCount={user.followingCount}
            onOpenList={onOpenList}
          />
        </div>
      </div>
      {user.bio && <p className="text-sub whitespace-pre-line text-ink">{user.bio}</p>}
      {link && (
        <a href={link} target="_blank" rel="noopener noreferrer" className="inline-flex w-fit items-center gap-[4px] text-label font-bold text-primary">
          <Link2 size={14} />
          <span dir="ltr">{user.website}</span>
        </a>
      )}
      {children}
    </section>
  );
}
