import { api } from './apiClient';
import type { FollowStatus, Relationship, UserSummary } from '../types/social';


export type UserProfile = {
  id: number;
  username: string;
  displayName: string | null;
  avatarUrl: string | null;
  bio: string | null;
  website: string | null;
  isPrivate: boolean;
  postsCount: number;
  followersCount: number;
  followingCount: number;
};

export type ProfileResponse = {
  user: UserProfile;
  relationship: Relationship | null;
};

export type PostTileData = {
  id: number;
  coverUrl: string | null;
  mediaCount: number;
};

export type PostsPage = {
  posts: PostTileData[];
  hasMore: boolean;
};

export type FollowListKind = 'followers' | 'following';

export type FollowListUser = UserSummary & {
  following: FollowStatus | 'SELF';
};

export type FollowListPage = {
  users: FollowListUser[];
  hasMore: boolean;
};

export function fetchUserProfile(username: string) {
  return api<ProfileResponse>(`/users/${encodeURIComponent(username)}`);
}

export function fetchUserPosts(username: string, offset: number, limit = 12) {
  return api<PostsPage>(`/users/${encodeURIComponent(username)}/posts?limit=${limit}&offset=${offset}`);
}

export function fetchFollowList(username: string, kind: FollowListKind, offset: number, limit = 20) {
  return api<FollowListPage>(`/users/${encodeURIComponent(username)}/${kind}?limit=${limit}&offset=${offset}`);
}
//new functions,for connecting to API

// پاسخ عملیات Follow از بک‌اند
export type FollowMutationResponse = {
  message: string;
  follow: {
    status: 'PENDING' | 'ACCEPTED';
  };
};

// درخواست دنبال کردن
export function requestFollow(userId: number) {
  return api<FollowMutationResponse>(`/follows/${userId}`, {
    method: 'POST',
  });
}

// لغو دنبال کردن
export function unfollowUser(userId: number) {
  return api<{ message: string; deleted: boolean }>(
    `/follows/${userId}`,
    { method: 'DELETE' },
  );
}

// مسدود کردن
export function blockUser(userId: number) {
  return api<{ message: string }>(`/blocks/${userId}`, {
    method: 'POST',
  });
}

// رفع مسدودی
export function unblockUser(userId: number) {
  return api<{ message: string; deleted: boolean }>(
    `/blocks/${userId}`,
    { method: 'DELETE' },
  );
}

// افزودن به دوستان صمیمی
export function addCloseFriend(userId: number) {
  return api<{ ok: boolean }>(`/close-friends/${userId}`, {
    method: 'PUT',
  });
}

// حذف از دوستان صمیمی
export function removeCloseFriend(userId: number) {
  return api<{ ok: boolean }>(`/close-friends/${userId}`, {
    method: 'DELETE',
  });
}