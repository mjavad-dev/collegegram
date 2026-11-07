import { createPost as insertPost, findPostsByUser } from '../repositories/postRepository.js';
import { AppError } from '../middleware/errors.js';
import { deleteFile, saveImage, type IncomingFile } from './storageService.js';
import type { CreatePostInput } from '../validators/post.js';

export type PostTile = {
  id: number;
  coverUrl: string | null;
  mediaCount: number;
};

export type ListMyPostsResult = {
  posts: PostTile[];
  hasMore: boolean;
};

export async function listMyPosts(
  userId: number,
  {
    limit,
    offset,
  }: {
    limit: number;
    offset: number;
  },
): Promise<ListMyPostsResult> {
  const rows = await findPostsByUser(userId, {
    limit: limit + 1,
    offset,
  });

  const hasMore = rows.length > limit;

  const posts: PostTile[] = rows
    .slice(0, limit)
    .map((post) => ({
      id: post.id,
      coverUrl: post.media[0]?.url ?? null,
      mediaCount: post.media.length,
    }));

  return {
    posts,
    hasMore,
  };
}

export type CreatedPost = {
  id: number;
  caption: string | null;
  closeFriendsOnly: boolean;
  commentsDisabled: boolean;
  createdAt: Date;
  media: { position: number; url: string }[];
  tags: string[];
};

export async function createPost(
  userId: number,
  input: CreatePostInput,
  files: IncomingFile[],
): Promise<CreatedPost> {
  if (files.length === 0) {
    throw new AppError(400, 'NO_MEDIA', 'حداقل یک عکس انتخاب کن.');
  }

  const mediaUrls: string[] = [];

  try {
    for (const file of files) {
      mediaUrls.push(await saveImage(file, 'posts'));
    }

    const post = await insertPost({
      userId,
      caption: input.caption,
      closeFriendsOnly: input.closeFriendsOnly,
      commentsDisabled: input.commentsDisabled,
      mediaUrls,
      tags: input.tags,
    });

    return {
      id: post.id,
      caption: post.caption,
      closeFriendsOnly: post.closeFriendsOnly,
      commentsDisabled: post.commentsDisabled,
      createdAt: post.createdAt,
      media: post.media.map(({ position, url }) => ({ position, url })),
      tags: post.tags,
    };
  } catch (err) {
    await Promise.all(mediaUrls.map((url) => deleteFile(url)));
    throw err;
  }
}
