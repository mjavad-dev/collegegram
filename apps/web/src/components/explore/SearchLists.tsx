import { Link } from 'react-router';
import { Hash } from 'lucide-react';
import Avatar from '../ui/Avatar';
import type { SearchUser } from '../../lib/explore';

export function PeopleList({ users, onPick }: { users: SearchUser[]; onPick?: (user: SearchUser) => void }) {
  return (
    <ul>
      {users.map((user) => {
        const name = user.displayName || user.username;

        return (
          <li key={user.id}>
            <Link
              to={`/users/${encodeURIComponent(user.username)}`}
              onClick={() => onPick?.(user)}
              className="flex items-center gap-[12px] rounded-[12px] py-[8px] hover:bg-surface-low"
            >
              <Avatar src={user.avatarUrl} name={name} size={44} />
              <span className="flex min-w-0 flex-col">
                <b className="truncate text-input text-ink">{name}</b>
                <span dir="ltr" className="truncate text-right text-label text-muted">
                  @{user.username}
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function TagList({ tags, onPick }: { tags: string[]; onPick?: (name: string) => void }) {
  return (
    <ul>
      {tags.map((name) => (
        <li key={name}>
          <Link
            to={`/explore/tag/${encodeURIComponent(name)}`}
            onClick={() => onPick?.(name)}
            className="flex items-center gap-[12px] rounded-[12px] py-[8px] hover:bg-surface-low"
          >
            <span className="flex size-[44px] shrink-0 items-center justify-center rounded-full bg-active text-primary">
              <Hash size={20} strokeWidth={1.75} />
            </span>
            <b className="truncate text-input text-ink">#{name}</b>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function ListSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div aria-busy="true" aria-label="در حال بارگذاری" className="flex flex-col gap-[16px] py-[8px]">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center gap-[12px]">
          <div className="size-[44px] shrink-0 animate-pulse rounded-full bg-subtle" />
          <div className="h-[12px] w-[160px] animate-pulse rounded-md bg-subtle" />
        </div>
      ))}
    </div>
  );
}
