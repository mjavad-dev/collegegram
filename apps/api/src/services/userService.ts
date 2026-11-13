import { AppError } from '../middleware/errors.js';
import { findByUsername } from '../repositories/userRepository.js';
import { findPostsByUser } from '../repositories/postRepository.js';
import {
  countFollowers,
  countFollowing,
  countPosts,
  getFollowStatus,
  isBlocked,
  isCloseFriend,
} from '../repositories/socialRepository.js';
import type { User } from '../db/schema.js';

export async function loadVisibleUser(viewerId: number, username: string): Promise<User> {
  const user = await findByUsername(username);

  if (!user) {
    throw new AppError(404, 'USER_NOT_FOUND', 'کاربر پیدا نشد.');
  }

  if (user.id !== viewerId && (await isBlocked(user.id, viewerId))) {
    throw new AppError(404, 'USER_NOT_FOUND', 'کاربر پیدا نشد.');
  }

  return user;
}

export async function assertCanViewContent(viewerId: number, user: User): Promise<void> {
  if (user.id === viewerId) return;

  if (await isBlocked(viewerId, user.id)) {
    throw new AppError(403, 'BLOCKED', 'این حساب را مسدود کرده‌ای.');
  }

  if (user.isPrivate) {
    const status = await getFollowStatus(viewerId, user.id);
    if (status !== 'FOLLOWING') {
      throw new AppError(403, 'PRIVATE_ACCOUNT', 'این حساب خصوصی است.');
    }
  }
}

export async function getUserProfile(viewerId: number, username: string) {
  const user = await loadVisibleUser(viewerId, username);
  const isSelf = user.id === viewerId;

  const includeCloseFriends = isSelf || (await isCloseFriend(user.id, viewerId));
  const postsCount = await countPosts(user.id, includeCloseFriends);
  const followersCount = await countFollowers(user.id);
  const followingCount = await countFollowing(user.id);

  let relationship = null;
  if (!isSelf) {
    relationship = {
      following: await getFollowStatus(viewerId, user.id),
      followsMe: (await getFollowStatus(user.id, viewerId)) === 'FOLLOWING',
      isCloseFriend: await isCloseFriend(viewerId, user.id),
      blockedByMe: await isBlocked(viewerId, user.id),
    };
  }

  return {
    user: {
      id: user.id,
      username: user.username,
      displayName: user.displayName,
      avatarUrl: user.avatarUrl,
      bio: user.bio,
      website: user.website,
      isPrivate: user.isPrivate,
      postsCount,
      followersCount,
      followingCount,
    },
    relationship,
  };
}

export async function listUserPosts(
  viewerId: number,
  username: string,
  { limit, offset }: { limit: number; offset: number },
) {
  const user = await loadVisibleUser(viewerId, username);
  await assertCanViewContent(viewerId, user);

  const includeCloseFriends = user.id === viewerId || (await isCloseFriend(user.id, viewerId));

  const rows = await findPostsByUser(user.id, {
    limit: limit + 1,
    offset,
    includeCloseFriends,
  });

  const hasMore = rows.length > limit;

  const posts = rows.slice(0, limit).map((post) => ({
    id: post.id,
    coverUrl: post.media[0]?.url ?? null,
    mediaCount: post.media.length,
  }));

  return { posts, hasMore };
}
