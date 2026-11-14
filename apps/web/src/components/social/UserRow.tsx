import Avatar from '../ui/Avatar';
import FollowButton from './FollowButton';
import type { FollowListUser } from '../../lib/users';

type Props = {
  user: FollowListUser;
  onOpen: (username: string) => void;
  onFollowClick: () => void;
  busy: boolean;
};

export default function UserRow({ user, onOpen, onFollowClick, busy }: Props) {
  const name = user.displayName || user.username;

  return (
    <li className="flex items-center gap-[12px] py-[8px]">
      <button
        type="button"
        onClick={() => onOpen(user.username)}
        className="flex min-w-0 flex-1 cursor-pointer items-center gap-[12px] text-right"
      >
        <Avatar src={user.avatarUrl} name={name} size={44} />
        <span className="flex min-w-0 flex-col">
          <b className="truncate text-input text-ink">{name}</b>
          <span dir="ltr" className="truncate text-right text-label text-muted">@{user.username}</span>
          {user.bio && <span className="truncate text-label text-muted">{user.bio}</span>}
        </span>
      </button>
      {user.following !== 'SELF' && (
        <div className="w-[120px] shrink-0">
          <FollowButton status={user.following} onClick={onFollowClick} disabled={busy} />
        </div>
      )}
    </li>
  );
}
