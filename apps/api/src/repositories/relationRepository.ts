import { eq, sql, exists, or, and } from "drizzle-orm";
import { db, type DbOrTx } from "../db/index.js";
import { blocks, closeFriends, follows, users } from "../db/schema.js";

export type ViewerRelation = {
  ownerIsPrivate: boolean;
  isBlocked: boolean;
  isAcceptedFollower: boolean;
  isCloseFriend: boolean;
};

export async function getViewerRelation(
  viewerId: number,
  ownerId: number,
  executor: DbOrTx = db,
): Promise<ViewerRelation | undefined> {
  const [viewerRelation] = await executor
    .select({
      ownerIsPrivate: users.isPrivate,

      isBlocked: sql<boolean>`${exists(
        executor
          .select()
          .from(blocks)
          .where(
            or(
              and(
                eq(blocks.blockerId, ownerId),
                eq(blocks.blockedId, viewerId),
              ),
              and(
                eq(blocks.blockerId, viewerId),
                eq(blocks.blockedId, ownerId),
              ),
            ),
          ),
      )}`,

      isAcceptedFollower: sql<boolean>`${exists(
        executor
          .select()
          .from(follows)
          .where(
            and(
              eq(follows.followerId, viewerId),
              eq(follows.followingId, ownerId),
              eq(follows.status, "ACCEPTED"),
            ),
          ),
      )}`,

      isCloseFriend: sql<boolean>`${exists(
        executor
          .select()
          .from(closeFriends)
          .where(
            and(
              eq(closeFriends.userId, ownerId),
              eq(closeFriends.friendId, viewerId),
            ),
          ),
      )}`,
    })
    .from(users)
    .where(eq(users.id, ownerId))
    .limit(1);

  return viewerRelation;
}

export async function isBlockedBetween(
  userId1: number,
  userId2: number,
  exec: DbOrTx = db,
): Promise<boolean> {
  return (await getViewerRelation(userId1, userId2, exec))?.isBlocked ?? false;
}
