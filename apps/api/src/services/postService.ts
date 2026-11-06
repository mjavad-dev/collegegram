import { findPostsByUser } from '../repositories/postRepository.js';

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
