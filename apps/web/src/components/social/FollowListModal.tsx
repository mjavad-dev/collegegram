import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import * as Dialog from '@radix-ui/react-dialog';
import { Lock, X } from 'lucide-react';
import { ApiError } from '../../lib/apiClient';
import {
  fetchFollowList,
  requestFollow,
  unfollowUser,
  type FollowListKind,
  type FollowListUser,
} from '../../lib/users';
import { useToast } from '../ui/Toast';
import type { FollowStatus } from '../../types/social';
import UserRow from './UserRow';

type Props = {
  open: boolean;
  onClose: () => void;
  username: string;
  kind: FollowListKind;
  onChanged?: () => void;
};

const TITLES: Record<FollowListKind, string> = {
  followers: 'دنبال‌کننده‌ها',
  following: 'دنبال‌شده‌ها',
};

export default function FollowListModal({ open, onClose, username, kind, onChanged }: Props) {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [users, setUsers] = useState<FollowListUser[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [status, setStatus] = useState<'loading' | 'ready' | 'locked' | 'error'>('loading');
  const [loadingMore, setLoadingMore] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);

  useEffect(() => {
    if (!open) return;

    let cancelled = false;

    async function load() {
      setStatus('loading');
      setUsers([]);

      try {
        const page = await fetchFollowList(username, kind, 0);
        if (cancelled) return;
        setUsers(page.users);
        setHasMore(page.hasMore);
        setStatus('ready');
      } catch (err) {
        if (cancelled) return;
        const locked = err instanceof ApiError && err.code === 'PRIVATE_ACCOUNT';
        setStatus(locked ? 'locked' : 'error');
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [open, username, kind]);

  async function loadMore() {
    setLoadingMore(true);
    try {
      const page = await fetchFollowList(username, kind, users.length);
      setUsers((current) => [...current, ...page.users]);
      setHasMore(page.hasMore);
    } finally {
      setLoadingMore(false);
    }
  }

  function openUser(target: string) {
    onClose();
    navigate(`/users/${target}`);
  }

  function setRowStatus(id: number, next: FollowStatus) {
    setUsers((current) => current.map((user) => (user.id === id ? { ...user, following: next } : user)));
  }

  async function toggleFollow(user: FollowListUser) {
    if (user.following === 'SELF' || busyId !== null) return;
    setBusyId(user.id);
    try {
      if (user.following === 'NONE') {
        const result = await requestFollow(user.id);
        setRowStatus(user.id, result.follow.status === 'ACCEPTED' ? 'FOLLOWING' : 'REQUESTED');
      } else {
        await unfollowUser(user.id);
        setRowStatus(user.id, 'NONE');
      }
      onChanged?.();
    } catch {
      showToast('انجام نشد؛ دوباره تلاش کن.');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={(next) => { if (!next) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/50" />
        <Dialog.Content className="fixed inset-x-0 bottom-0 z-50 flex max-h-[80dvh] w-full flex-col overflow-hidden rounded-t-[24px] bg-surface md:inset-x-auto md:bottom-auto md:top-1/2 md:left-1/2 md:w-[calc(100%-2rem)] md:max-w-[420px] md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-[24px]">
          <div className="flex shrink-0 items-center justify-between border-b border-outline-variant px-[20px] py-[16px]">
            <div className="flex flex-col">
              <Dialog.Title className="text-input font-bold text-ink">{TITLES[kind]}</Dialog.Title>
              <span dir="ltr" className="text-right text-label text-muted">@{username}</span>
            </div>
            <Dialog.Close asChild>
              <button type="button" aria-label="بستن" className="flex size-[36px] cursor-pointer items-center justify-center rounded-full bg-subtle text-ink">
                <X size={18} />
              </button>
            </Dialog.Close>
          </div>

          <div className="min-h-[160px] overflow-y-auto px-[20px] py-[8px]">
            {status === 'loading' && <p className="py-[40px] text-center text-sub text-muted">در حال بارگذاری…</p>}

            {status === 'error' && <p role="alert" className="py-[40px] text-center text-sub text-muted">فهرست بارگذاری نشد.</p>}

            {status === 'locked' && (
              <div className="flex flex-col items-center gap-[10px] py-[32px] text-center">
                <span className="flex size-[44px] items-center justify-center rounded-full bg-subtle text-muted">
                  <Lock size={20} />
                </span>
                <b className="text-input text-ink">این فهرست پنهان است</b>
                <p className="text-sub text-muted">این حساب خصوصی است؛ برای دیدن فهرست باید دنبالش کنی و درخواستت پذیرفته شود.</p>
              </div>
            )}

            {status === 'ready' && users.length === 0 && (
              <p className="py-[40px] text-center text-sub text-muted">هنوز کسی این‌جا نیست.</p>
            )}

            {status === 'ready' && users.length > 0 && (
              <ul className="flex flex-col">
                {users.map((user) => (
                  <UserRow
                    key={user.id}
                    user={user}
                    onOpen={openUser}
                    onFollowClick={() => toggleFollow(user)}
                    busy={busyId === user.id}
                  />
                ))}
              </ul>
            )}

            {status === 'ready' && hasMore && (
              <div className="flex justify-center py-[12px]">
                <button
                  type="button"
                  onClick={loadMore}
                  disabled={loadingMore}
                  className="h-[32px] cursor-pointer rounded-full border border-outline bg-surface px-[16px] text-label font-bold text-ink disabled:opacity-60"
                >
                  {loadingMore ? 'در حال بارگذاری…' : 'نمایش بیشتر'}
                </button>
              </div>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
