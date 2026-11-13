
import { and, eq } from 'drizzle-orm';
import { db } from '../db/index.js';
import type { DbOrTx } from '../db/index.js';
import {
  follows,
  type Follow,
  type FollowStatus,
} from '../db/schema.js';

// پیدا کردن رابطه Follow بین دو کاربر
export async function findFollow(
  followerId: number,
  followingId: number,
  executor: DbOrTx = db,
): Promise<Follow | undefined> {
  const [follow] = await executor
    .select()
    .from(follows)
    .where(
      and(
        eq(follows.followerId, followerId),
        eq(follows.followingId, followingId),
      ),
    )
    .limit(1);

  return follow;
}

// ایجاد رابطه Follow
export async function createFollow(
  followerId: number,
  followingId: number,
  status: FollowStatus,
  executor: DbOrTx = db,
): Promise<Follow | undefined> {
  const [follow] = await executor
    .insert(follows)
    .values({ followerId, followingId, status })
    .onConflictDoNothing()
    .returning();

  return follow;
}

// حذف رابطه Follow
export async function deleteFollow(
  followerId: number,
  followingId: number,
  executor: DbOrTx = db,
): Promise<boolean> {
  const deleted = await executor
    .delete(follows)
    .where(
      and(
        eq(follows.followerId, followerId),
        eq(follows.followingId, followingId),
      ),
    )
    .returning();

  return deleted.length > 0;
}

// تغییر وضعیت درخواست Follow
export async function updateFollowStatus(
  followerId: number,
  followingId: number,
  status: FollowStatus,
): Promise<Follow | undefined> {
  const [follow] = await db
    .update(follows)
    .set({ status })
    .where(
      and(
        eq(follows.followerId, followerId),
        eq(follows.followingId, followingId),
      ),
    )
    .returning();

  return follow;
}
