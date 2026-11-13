import { desc, eq, and } from "drizzle-orm";
import { db, type DbOrTx } from "../db/index.js";
import { closeFriends, users } from "../db/schema.js";

export type CloseFriendUser = {
  id: number;
  username: string;
  displayName: string | null;
  avatarUrl: string | null;
};

export async function addCloseFriend(
  userId: number,
  friendId: number,
  executor: DbOrTx = db,
): Promise<void> {
  await executor
    .insert(closeFriends)
    .values({ userId, friendId })
    .onConflictDoNothing();
}

export async function listCloseFriends(
  userId: number,
  executor: DbOrTx = db,
): Promise<CloseFriendUser[]> {
  return executor
    .select({
      id: users.id,
      username: users.username,
      displayName: users.displayName,
      avatarUrl: users.avatarUrl,
    })
    .from(closeFriends)
    .innerJoin(users, eq(users.id, closeFriends.friendId))
    .where(eq(closeFriends.userId, userId))
    .orderBy(desc(closeFriends.createdAt));
}

export async function removeCloseFriend(
  userId: number,
  friendId: number,
  executor: DbOrTx = db,
): Promise<void> {
  await executor
    .delete(closeFriends)
    .where(
      and(eq(closeFriends.userId, userId), eq(closeFriends.friendId, friendId)),
    );
}
