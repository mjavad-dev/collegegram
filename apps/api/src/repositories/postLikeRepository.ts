import { and, eq, count } from "drizzle-orm";
import { db } from "../db/index.js";
import { postLikes, type PostLike } from "../db/schema.js";

function assertPositiveId(id: number, fieldName: string): void {
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new RangeError(`${fieldName} must be a positive safe integer`);
  }
}
export async function createPostLike(
  postId: number,
  userId: number,
): Promise<PostLike | undefined> {
  assertPositiveId(postId, "postId");
  assertPositiveId(userId, "userId");

  const [like] = await db
    .insert(postLikes)
    .values({
      postId,
      userId,
    })
    .onConflictDoNothing()
    .returning();

  return like;
}
export async function deletePostLike(
  postId: number,
  userId: number,
): Promise<boolean> {
  assertPositiveId(postId, "postId");
  assertPositiveId(userId, "userId");

  const deleted = await db
    .delete(postLikes)
    .where(
      and(
        eq(postLikes.postId, postId),
        eq(postLikes.userId, userId),
      ),
    )
    .returning({ postId: postLikes.postId });

  return deleted.length > 0;
}
export async function findPostLike(
  postId: number,
  userId: number,
): Promise<PostLike | undefined> {
  assertPositiveId(postId, "postId");
  assertPositiveId(userId, "userId");

  const [like] = await db
    .select()
    .from(postLikes)
    .where(
      and(
        eq(postLikes.postId, postId),
        eq(postLikes.userId, userId),
      ),
    )
    .limit(1);

  return like;
}
export async function countPostLikes(
  postId: number,
): Promise<number> {
  assertPositiveId(postId, "postId");

  const [result] = await db
    .select({
      total: count(),
    })
    .from(postLikes)
    .where(eq(postLikes.postId, postId));

  return result?.total ?? 0;
}