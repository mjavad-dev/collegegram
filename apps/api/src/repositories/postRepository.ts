
import { and, asc, desc, eq, inArray } from 'drizzle-orm';
import { db } from '../db/index.js';
import { postMedia, postTags, posts, tags, type Post, type PostMedia,
} from '../db/schema.js';
import { ensureTagsExist } from './tagRepository.js';

const MAX_POSTS_PER_PAGE = 100;

export type NewPostInput = {
  userId: number;
  caption: string | null;
  closeFriendsOnly: boolean;
  commentsDisabled: boolean;
  mediaUrls: string[];
  tags: string[];
};

export type PostWithMedia = Post & {
  media: PostMedia[];
};

export type PostWithDetails = PostWithMedia & {
  tags: string[];
};

function assertPositiveId(id: number, fieldName: string): void {
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new RangeError(`${fieldName} must be a positive safe integer`);
  }
}

function validatePagination(limit: number, offset: number): void {
  if (
    !Number.isSafeInteger(limit) ||
    limit < 1 ||
    limit > MAX_POSTS_PER_PAGE
  ) {
    throw new RangeError(
      `limit must be an integer between 1 and ${MAX_POSTS_PER_PAGE}`,
    );
  }

  if (!Number.isSafeInteger(offset) || offset < 0) {
    throw new RangeError('offset must be a non-negative safe integer');
  }
}

export async function createPost(input: NewPostInput): Promise<PostWithDetails> {
  assertPositiveId(input.userId, 'userId');

  if (
    !Array.isArray(input.mediaUrls) ||
    input.mediaUrls.length === 0
  ) {
    throw new Error('A post needs at least one media item');
  }

  if (
    input.mediaUrls.some(
      (url) => typeof url !== 'string' || url.trim().length === 0,
    )
  ) {
    throw new Error('Media URLs must be non-empty strings');
  }

  const postId = await db.transaction(async (tx) => {
    const [post] = await tx
      .insert(posts)
      .values({
        userId: input.userId,
        caption: input.caption,
        closeFriendsOnly: input.closeFriendsOnly,
        commentsDisabled: input.commentsDisabled,
      })
      .returning({ id: posts.id });

    if (!post) {
      throw new Error('Failed to insert post');
    }

    await tx
      .insert(postMedia)
      .values(
        input.mediaUrls.map((url, position) => ({
          postId: post.id,
          position,
          url,
        })),
      );

    const tagRows = await ensureTagsExist(input.tags, tx);

    if (tagRows.length > 0) {
      await tx
        .insert(postTags)
        .values(
          tagRows.map((tag) => ({
            postId: post.id,
            tagId: tag.id,
          })),
        );
    }

    return post.id;
  });

  const created = await findPostById(postId);

  if (!created) {
    throw new Error('Post not found after insert');
  }

  return created;
}

export async function findPostById(id: number): Promise<PostWithDetails | undefined> {
  assertPositiveId(id, 'id');

  const [post] = await db
    .select()
    .from(posts)
    .where(eq(posts.id, id))
    .limit(1);

  if (!post) {
    return undefined;
  }

  const media = await db
    .select()
    .from(postMedia)
    .where(eq(postMedia.postId, id))
    .orderBy(asc(postMedia.position));

  const tagRows = await db
    .select({ name: tags.name })
    .from(postTags)
    .innerJoin(tags, eq(tags.id, postTags.tagId))
    .where(eq(postTags.postId, id))
    .orderBy(asc(tags.name));

  return {
    ...post,
    media,
    tags: tagRows.map((row) => row.name),
  };
}

export async function findPostsByUser(
  userId: number,
  {
    limit,
    offset,
    includeCloseFriends = true,
  }: {
    limit: number;
    offset: number;
    includeCloseFriends?: boolean;
  },
): Promise<PostWithMedia[]> {
  assertPositiveId(userId, 'userId');
  validatePagination(limit, offset);

  const rows = await db
    .select()
    .from(posts)
    .where(
      and(
        eq(posts.userId, userId),
        includeCloseFriends ? undefined : eq(posts.closeFriendsOnly, false),
      ),
    )
    .orderBy(desc(posts.createdAt), desc(posts.id))
    .limit(limit)
    .offset(offset);

  if (rows.length === 0) {
    return [];
  }

  const mediaRows = await db
    .select()
    .from(postMedia)
    .where(
      inArray(
        postMedia.postId,
        rows.map((post) => post.id),
      ),
    )
    .orderBy(asc(postMedia.position));

  const mediaByPost = new Map<number, PostMedia[]>();

  for (const item of mediaRows) {
    const existing = mediaByPost.get(item.postId);

    if (existing) {
      existing.push(item);
    } else {
      mediaByPost.set(item.postId, [item]);
    }
  }

  return rows.map((post) => ({
    ...post,
    media: mediaByPost.get(post.id) ?? [],
  }));
}
