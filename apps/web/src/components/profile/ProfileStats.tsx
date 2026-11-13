import type { FollowListKind } from '../../lib/users';

type Props = {
  postsCount: number;
  followersCount: number;
  followingCount: number;
  onOpenList?: (kind: FollowListKind) => void;
};

const faNumber = new Intl.NumberFormat('fa-IR');

export default function ProfileStats({ postsCount, followersCount, followingCount, onOpenList }: Props) {
  return (
    <ul className="flex items-center gap-[20px] text-sub">
      <li className="flex items-center gap-[4px]">
        <b className="font-bold text-ink">{faNumber.format(postsCount)}</b>
        <span className="text-muted">پست</span>
      </li>
      <li>
        <button type="button" onClick={() => onOpenList?.('followers')} className="flex cursor-pointer items-center gap-[4px]">
          <b className="font-bold text-ink">{faNumber.format(followersCount)}</b>
          <span className="text-muted">دنبال‌کننده</span>
        </button>
      </li>
      <li>
        <button type="button" onClick={() => onOpenList?.('following')} className="flex cursor-pointer items-center gap-[4px]">
          <b className="font-bold text-ink">{faNumber.format(followingCount)}</b>
          <span className="text-muted">دنبال‌شده</span>
        </button>
      </li>
    </ul>
  );
}
