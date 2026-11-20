import { and, eq, desc, count, isNull, inArray } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { db, type DbOrTx } from "../db/index.js";
import {
  follows,
  notifications,
  users,
  posts,
  comments,
  type NotificationType,
} from "../db/schema.js";

const replyComments = alias(comments, "reply_comments");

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
    isNull(notifications.dismissedAt),
  ),
);
  return result?.count ?? 0;
}

export async function createNotification(
  data: {
    recipientId: number;
    actorId: number;
    type: NotificationType;
    postId?: number;
    commentId?: number;
    replyCommentId?: number;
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

export type NotificationFilter =
  | "all"
  | "following"
  | "likes"
  | "comments";

const notificationTypes: Record<
  Exclude<NotificationFilter, "all">,
  NotificationType[]
> = {
  following: ["FOLLOW_REQUEST", "FOLLOW_ACCEPTED", "NEW_FOLLOWER"],
  likes: ["POST_LIKE", "COMMENT_LIKE"],
  comments: ["NEW_COMMENT", "COMMENT_REPLY"],
};

export async function listNotifications(
  userId: number,
  limit: number,
  offset: number,
  filter: NotificationFilter,
) {
  const conditions = [
  eq(notifications.recipientId, userId),
  isNull(notifications.dismissedAt),
];

if (filter !== "all") {
  conditions.push(
    inArray(notifications.type, notificationTypes[filter]),
  );
}

  const whereCondition = and(...conditions);

  const items = await db
    .select({
      id: notifications.id,
      type: notifications.type,
      readAt: notifications.readAt,
      createdAt: notifications.createdAt,

      actor: {
        id: users.id,
        username: users.username,
        displayName: users.displayName,
        avatarUrl: users.avatarUrl,
      },

      post: {
        id: posts.id,
        caption: posts.caption,
      },

      comment: {
        id: comments.id,
        content: comments.content,
      },

      reply: {
        id: replyComments.id,
        content: replyComments.content,
      },
    })
    .from(notifications)
    .innerJoin(users, eq(users.id, notifications.actorId))
    .leftJoin(posts, eq(posts.id, notifications.postId))
    .leftJoin(comments, eq(comments.id, notifications.commentId))
    .leftJoin(replyComments, eq(replyComments.id, notifications.replyCommentId))
    .where(whereCondition)
    .orderBy(desc(notifications.createdAt))
    .limit(limit)
    .offset(offset);

  const [countResult] = await db
    .select({ total: count() })
    .from(notifications)
    .where(whereCondition);

  return {
    items,
    total: countResult?.total ?? 0,
    hasMore: offset + items.length < (countResult?.total ?? 0),
  };
}

export async function markNotificationAsRead(
  notificationId: number,
  userId: number,
): Promise<boolean> {
  const [notification] = await db
    .update(notifications)
    .set({ readAt: new Date() })
    .where(
      and(
        eq(notifications.id, notificationId),
        eq(notifications.recipientId, userId),
      ),
    )
    .returning({ id: notifications.id });

  return Boolean(notification);
}
export async function markAllNotificationsAsRead(
  userId: number,
): Promise<number> {
  const now = new Date();

  const updated = await db
    .update(notifications)
    .set({
      readAt: now,
      dismissedAt: now,
    })
    .where(
      and(
        eq(notifications.recipientId, userId),
        isNull(notifications.dismissedAt),
      ),
    )
    .returning({ id: notifications.id });

  return updated.length;
}