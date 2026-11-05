
import { count, eq } from 'drizzle-orm';
import { db } from '../db/index.js';
import { posts, users } from '../db/schema.js';

export type Profile = {
  id: number;
  username: string;
  displayName: string | null;
  avatarUrl: string | null;
  bio: string | null;
  website: string | null;
  postsCount: number;
};

export type ProfilePatch = {
  displayName?: string | null;
  avatarUrl?: string | null;
  bio?: string | null;
  website?: string | null;
};

export async function getProfileById(
  userId: number,
): Promise<Profile | undefined> {
  if (!Number.isSafeInteger(userId) || userId <= 0) {
    throw new RangeError('userId must be a positive safe integer');
  }

  const [profile] = await db
    .select({
      id: users.id,
      username: users.username,
      displayName: users.displayName,
      avatarUrl: users.avatarUrl,
      bio: users.bio,
      website: users.website,
      postsCount: count(posts.id),
    })
    .from(users)
    .leftJoin(posts, eq(posts.userId, users.id))
    .where(eq(users.id, userId))
    .groupBy(
      users.id,
      users.username,
      users.displayName,
      users.avatarUrl,
      users.bio,
      users.website,
    )
    .limit(1);

  return profile;
}

export async function updateProfile(
  userId: number,
  patch: ProfilePatch,
): Promise<Profile | undefined> {
  if (!Number.isSafeInteger(userId) || userId <= 0) {
    throw new RangeError('userId must be a positive safe integer');
  }

  const cleanPatch: ProfilePatch = {};

  if (patch.displayName !== undefined) {
    cleanPatch.displayName = patch.displayName;
  }

  if (patch.avatarUrl !== undefined) {
    cleanPatch.avatarUrl = patch.avatarUrl;
  }

  if (patch.bio !== undefined) {
    cleanPatch.bio = patch.bio;
  }

  if (patch.website !== undefined) {
    cleanPatch.website = patch.website;
  }

  if (Object.keys(cleanPatch).length === 0) {
    return getProfileById(userId);
  }

  const [updatedUser] = await db
    .update(users)
    .set(cleanPatch)
    .where(eq(users.id, userId))
    .returning({ id: users.id });

  if (!updatedUser) {
    return undefined;
  }

  return getProfileById(userId);
}
