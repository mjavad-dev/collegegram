import { and, desc, eq, isNull, count } from "drizzle-orm";
import { db } from "../db/index.js";
import { comments, users } from "../db/schema.js";

const MAX_COMMENTS_PER_PAGE = 100;

function assertPositiveId(id: number, fieldName: string): void {
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new RangeError(`${fieldName} must be a positive safe integer`);
  }
}

function validatePagination(limit: number, offset: number): void {
  if (
    !Number.isSafeInteger(limit) ||
    limit < 1 ||
    limit > MAX_COMMENTS_PER_PAGE
  ) {
    throw new RangeError(
      `limit must be an integer between 1 and ${MAX_COMMENTS_PER_PAGE}`,
    );
  }

  if (!Number.isSafeInteger(offset) || offset < 0) {
    throw new RangeError("offset must be a non-negative safe integer");
  }
}

export type CommentWithUser = {
  id: number;
  postId: number;
  userId: number;
  parentCommentId: number | null;
  content: string;
  createdAt: Date;
  user: {
    id: number;
    username: string;
    displayName: string | null;
    avatarUrl: string | null;
  };
};

export async function findCommentsByPost(
  postId: number,
  {
    limit,
    offset,
  }: {
    limit: number;
    offset: number;
  },
) {
  assertPositiveId(postId, "postId");
  validatePagination(limit, offset);
  const rows = await db
    .select({
      id: comments.id,
      postId: comments.postId,
      userId: comments.userId,
      parentCommentId: comments.parentCommentId,
      content: comments.content,
      createdAt: comments.createdAt,
      user: {
        id: users.id,
        username: users.username,
        displayName: users.displayName,
        avatarUrl: users.avatarUrl,
      },
    })
    .from(comments)
    .innerJoin(users, eq(comments.userId, users.id))
    .where(and(eq(comments.postId, postId), isNull(comments.parentCommentId)))
    .orderBy(desc(comments.createdAt), desc(comments.id))
    .limit(limit)
    .offset(offset);

  return rows;
}


export async function countCommentsByPost(
  postId: number,
): Promise<number> {
  assertPositiveId(postId, 'postId');

  const [result] = await db
    .select({
      total: count(),
    })
    .from(comments)
    .where(
      and(
        eq(comments.postId, postId),
        isNull(comments.parentCommentId),
      ),
    );

   return result?.total ?? 0;
}

