import {
  findCommentsByPost,
  countCommentsByPost,
} from '../repositories/commentRepository.js';
type GetCommentsInput = {
  limit: number;
  offset: number;
};

type GetCommentsResult = {
  comments: Awaited<ReturnType<typeof findCommentsByPost>>;
  total: number;
  limit: number;
  offset: number;
  hasMore: boolean;
};
export async function getCommentsByPost(
  postId: number,
  input: GetCommentsInput,
): Promise<GetCommentsResult> {

  const { limit, offset } = input;

  const [comments, total] = await Promise.all([
    findCommentsByPost(postId, { limit, offset }),
    countCommentsByPost(postId),
  ]);

  const hasMore = offset + comments.length < total;

  return {
    comments,
    total,
    limit,
    offset,
    hasMore,
  };
}