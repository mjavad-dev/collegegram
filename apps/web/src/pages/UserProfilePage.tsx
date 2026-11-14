import { useEffect, useState } from "react";
import { Navigate, useParams } from "react-router";
import { Share2 } from "lucide-react";
import AppShell from "../components/layout/AppShell";
import FollowButton from "../components/social/FollowButton";
import UserHeader from "../components/profile/UserHeader";
import LockedState from "../components/profile/LockedState";
import UserPosts from "../components/profile/UserPosts";
import FollowListModal from "../components/social/FollowListModal";
import FollowMenuDialog from "../components/social/FollowMenuDialog";
import { useAuth } from "../context/auth";
import { ApiError } from "../lib/apiClient";
import {
  fetchUserProfile,
  requestFollow,
  unfollowUser,
  addCloseFriend,
  removeCloseFriend,
  blockUser,
  unblockUser,
  type FollowListKind,
  type ProfileResponse,
} from "../lib/users";
export default function UserProfilePage() {
  const { username = "" } = useParams();
  const { user: me } = useAuth();

  const [data, setData] = useState<ProfileResponse | null>(null);
  const [status, setStatus] = useState<
    "loading" | "ready" | "notFound" | "error"
  >("loading");
  const [reloadKey, setReloadKey] = useState(0);
  const [listKind, setListKind] = useState<FollowListKind | null>(null);
  const [isFollowMenuOpen, setIsFollowMenuOpen] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);
  const [followError, setFollowError] = useState("");
  const handleFollow = async () => {
    if (!profile || followLoading) return;

    setFollowLoading(true);
    setFollowError("");

    try {
      const result = await requestFollow(profile.user.id);

      setData((current) => {
        if (!current) return current;

        return {
          ...current,
          relationship: current.relationship
            ? {
                ...current.relationship,
                following:
                  result.follow.status === "PENDING"
                    ? "REQUESTED"
                    : "FOLLOWING",
              }
            : null,
        };
      });
    } catch (error) {
      setFollowError(
        error instanceof Error ? error.message : "خطا در ارسال درخواست",
      );
    } finally {
      setFollowLoading(false);
    }
  };

  const handleUnfollow = async () => {
    if (!profile || followLoading) return;

    setFollowLoading(true);
    setFollowError("");

    try {
      await unfollowUser(profile.user.id);

      setIsFollowMenuOpen(false);
      reload();
    } catch (error) {
      setFollowError(
        error instanceof Error ? error.message : "خطا در لغو دنبال‌کردن",
      );
    } finally {
      setFollowLoading(false);
    }
  };

  const handleUnblock = async () => {
    if (!profile || followLoading) return;

    setFollowLoading(true);
    setFollowError("");

    try {
      await unblockUser(profile.user.id);

      reload();
    } catch (error) {
      setFollowError(
        error instanceof Error ? error.message : "خطا در رفع مسدودی کاربر",
      );
    } finally {
      setFollowLoading(false);
    }
  };
  useEffect(() => {
    let cancelled = false;

    async function load() {
      setStatus("loading");

      try {
        const result = await fetchUserProfile(username);
        if (cancelled) return;
        setData(result);
        setStatus("ready");
      } catch (err) {
        if (cancelled) return;
        setData(null);
        setStatus(
          err instanceof ApiError && err.status === 404 ? "notFound" : "error",
        );
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [username, reloadKey]);

  const reload = () => setReloadKey((key) => key + 1);
  const profile = data && data.user.username === username ? data : null;

  const handleToggleCloseFriend = async () => {
    if (!profile || followLoading) return;

    setFollowLoading(true);
    setFollowError("");

    try {
      if (profile.relationship?.isCloseFriend) {
        await removeCloseFriend(profile.user.id);
      } else {
        await addCloseFriend(profile.user.id);
      }

      setIsFollowMenuOpen(false);
      reload();
    } catch (error) {
      setFollowError(
        error instanceof Error
          ? error.message
          : "خطا در تغییر وضعیت دوستان صمیمی",
      );
    } finally {
      setFollowLoading(false);
    }
  };

  const handleBlock = async () => {
    if (!profile || followLoading) return;

    setFollowLoading(true);
    setFollowError("");

    try {
      await blockUser(profile.user.id);

      setIsFollowMenuOpen(false);
      reload();
    } catch (error) {
      setFollowError(
        error instanceof Error ? error.message : "خطا در مسدود کردن کاربر",
      );
    } finally {
      setFollowLoading(false);
    }
  };
  if (me?.username === username) {
    return <Navigate to="/profile" replace />;
  }

  let body;

  if (status === "notFound") {
    body = (
      <p className="py-[64px] text-center text-sub text-muted">
        این کاربر پیدا نشد.
      </p>
    );
  } else if (status === "error") {
    body = (
      <div
        role="alert"
        className="flex flex-col items-center gap-[12px] py-[64px] text-center"
      >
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
    body = (
      <p className="py-[64px] text-center text-sub text-muted">
        در حال بارگذاری…
      </p>
    );
  } else {
    const { user, relationship } = profile;

    const locked = relationship.blockedByMe
      ? "blocked"
      : user.isPrivate && relationship.following !== "FOLLOWING"
        ? "private"
        : null;

    body = (
      <>
        <UserHeader
          user={user}
          isCloseFriend={relationship.isCloseFriend}
          onOpenList={setListKind}
        >
          <div className="flex items-center gap-[8px]">
            <div className="flex-1" />

            <div className="w-full max-w-[648px]">
              {relationship.blockedByMe ? (
                <button
                  type="button"
                  disabled={followLoading}
                  onClick={handleUnblock}
                  className="w-full h-9 rounded-full border border-[#E6E2DC] bg-white text-[#1C1917] font-vazirmatn font-bold text-[13px]"
                >
                  رفع مسدودی
                </button>
              ) : (
                <FollowButton
                  status={
                    relationship.following === "FOLLOWING"
                      ? "FOLLOWING"
                      : relationship.following === "REQUESTED"
                        ? "REQUESTED"
                        : "NONE"
                  }
                  disabled={followLoading}
                  onClick={() => {
                    if (followLoading) return;

                    if (relationship.following === "FOLLOWING") {
                      setIsFollowMenuOpen(true);
                    } else if (relationship.following === "NONE") {
                      handleFollow();
                    }
                  }}
                />
              )}
            </div>

            {followError && (
              <p className="mt-2 text-sm text-red-600">{followError}</p>
            )}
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
          {locked ? (
            <LockedState kind={locked} />
          ) : (
            <UserPosts username={user.username} />
          )}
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
          isCloseFriend={relationship.isCloseFriend}
          onToggleCloseFriend={handleToggleCloseFriend}
          onUnfollow={handleUnfollow}
          onBlock={handleBlock}
        />
      </>
    );
  }

  return <AppShell>{body}</AppShell>;
}
