import { findPostById } from '../repositories/postRepository.js';

import {
  createPostLike,
  deletePostLike,
  findPostLike,
  countPostLikes,
} from '../repositories/postLikeRepository.js';

import { getPostAccess, canViewPost } from './accessService.js';

import { AppError } from '../middleware/errors.js';
export async function likePost(
  userId: number,
  postId: number,
) {
  const post = await findPostById(postId);

  if (!post) {
    throw new AppError(
      404,
      'POST_NOT_FOUND',
      'پست موردنظر پیدا نشد.',
    );
  }

  const postAccess = await getPostAccess(userId, post.userId);

  if (!canViewPost(postAccess, post)) {
    throw new AppError(
      404,
      'POST_NOT_FOUND',
      'پست موردنظر پیدا نشد.',
    );
  }

  const like = await createPostLike(postId, userId);

  return {
    liked: true,
    alreadyLiked: !like,
  };
}
export async function unlikePost(
  userId: number,
  postId: number,
) {
  const post = await findPostById(postId);

  if (!post) {
    throw new AppError(
      404,
      'POST_NOT_FOUND',
      'پست موردنظر پیدا نشد.',
    );
  }

  const deleted = await deletePostLike(postId, userId);

  return {
    liked: false,
    deleted,
  };
}
export async function checkPostLike(
  userId: number,
  postId: number,
) {
  const post = await findPostById(postId);

  if (!post) {
    throw new AppError(
      404,
      'POST_NOT_FOUND',
      'پست موردنظر پیدا نشد.',
    );
  }

  const postAccess = await getPostAccess(userId, post.userId);

  if (!canViewPost(postAccess, post)) {
    throw new AppError(
      404,
      'POST_NOT_FOUND',
      'پست موردنظر پیدا نشد.',
    );
  }

  const like = await findPostLike(postId, userId);

  return {
    liked: Boolean(like),
  };
}

export async function getPostLikeCount(
  userId: number,
  postId: number,
) {
  const post = await findPostById(postId);

  if (!post) {
    throw new AppError(
      404,
      'POST_NOT_FOUND',
      'پست موردنظر پیدا نشد.',
    );
  }

  const postAccess = await getPostAccess(userId, post.userId);

  if (!canViewPost(postAccess, post)) {
    throw new AppError(
      404,
      'POST_NOT_FOUND',
      'پست موردنظر پیدا نشد.',
    );
  }

  const total = await countPostLikes(postId);

  return {
    total,
  };
}