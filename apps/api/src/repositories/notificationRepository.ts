import { and, eq, desc, count, isNull } from "drizzle-orm";
import { db, type DbOrTx } from "../db/index.js";
import { follows, notifications, users, type NotificationType, } from "../db/schema.js";

const MAX_PENDING_LIST = 100;

export type FollowRequestUser = {
  id: number;
  username: string;
  displayName: string | null;
  avatarUrl: string | null;
  bio: string | null;
  requestedAt: Date;
};

export async function listPendingRequests(
  userId: number,
  exec: DbOrTx = db,
): Promise<FollowRequestUser[]> {
  return exec
    .select({
      id: users.id,
      username: users.username,
      displayName: users.displayName,
      avatarUrl: users.avatarUrl,
      bio: users.bio,
      requestedAt: follows.createdAt,
    })
    .from(follows)
    .innerJoin(users, eq(users.id, follows.followerId))
    .where(and(eq(follows.followingId, userId), eq(follows.status, "PENDING")))
    .orderBy(desc(follows.createdAt))
    .limit(MAX_PENDING_LIST);
}

export async function acceptFollowRequest(
  ownerId: number,
  followerId: number,
): Promise<boolean> {
  return db.transaction(async (tx) => {
    const [row] = await tx
      .update(follows)
      .set({ status: "ACCEPTED" })
      .where(
        and(
          eq(follows.followerId, followerId),
          eq(follows.followingId, ownerId),
          eq(follows.status, "PENDING"),
        ),
      )
      .returning({ followerId: follows.followerId });

    if (!row) return false;

    await tx
      .delete(notifications)
      .where(
        and(
          eq(notifications.recipientId, ownerId),
          eq(notifications.actorId, followerId),
          eq(notifications.type, "FOLLOW_REQUEST"),
        ),
      );

    await tx.insert(notifications).values({
      recipientId: followerId,
      actorId: ownerId,
      type: "FOLLOW_ACCEPTED",
    });

    return true;
  });
}

export async function rejectFollowRequest(
  ownerId: number,
  followerId: number,
): Promise<boolean> {
  return db.transaction(async (tx) => {
    const [row] = await tx
      .delete(follows)
      .where(
        and(
          eq(follows.followerId, followerId),
          eq(follows.followingId, ownerId),
          eq(follows.status, "PENDING"),
        ),
      )
      .returning({ followerId: follows.followerId });

    if (!row) return false;

    await tx
      .delete(notifications)
      .where(
        and(
          eq(notifications.recipientId, ownerId),
          eq(notifications.actorId, followerId),
          eq(notifications.type, "FOLLOW_REQUEST"),
        ),
      );

    return true;
  });
}

///وقتی پیج پرایوت پابلیک میشه///
export async function acceptAllPendingFollows(
  userId: number,
  executor: DbOrTx = db,
): Promise<number> {
  const accepted = await executor
    .update(follows)
    .set({ status: "ACCEPTED" })
    .where(and(eq(follows.followingId, userId), eq(follows.status, "PENDING")))
    .returning({ followerId: follows.followerId });

  if (accepted.length === 0) return 0;

  await executor
    .delete(notifications)
    .where(
      and(
        eq(notifications.recipientId, userId),
        eq(notifications.type, "FOLLOW_REQUEST"),
      ),
    );

  await executor.insert(notifications).values(
    accepted.map((row) => ({
      recipientId: row.followerId,
      actorId: userId,
      type: "FOLLOW_ACCEPTED" as const,
    })),
  );

  return accepted.length;
}

export async function countUnreadNotifications(
  userId: number,
  exec: DbOrTx = db,
): Promise<number> {
  const [result] = await exec
    .select({ count: count() })
    .from(notifications)
    .where(
      and(
        eq(notifications.recipientId, userId),
        isNull(notifications.readAt),
      ),
    );

  return result?.count ?? 0;
}

export async function createNotification(
  data: {
    recipientId: number;
    actorId: number;
    type: NotificationType;
  },
  executor: DbOrTx = db,
) {
  const [notification] = await executor
    .insert(notifications)
    .values(data)
    .returning();

  return notification;
}
export async function deleteFollowRequestNotification(
  recipientId: number,
  actorId: number,
  executor: DbOrTx = db,
): Promise<void> {
  await executor
    .delete(notifications)
    .where(
      and(
        eq(notifications.recipientId, recipientId),
        eq(notifications.actorId, actorId),
        eq(notifications.type, "FOLLOW_REQUEST"),
      ),
    );
}