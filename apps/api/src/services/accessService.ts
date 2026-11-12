import { getViewerRelation, type ViewerRelation } from '../repositories/relationRepository.js';

export type PostAccess = {
  canViewProfile: boolean;
  canViewCloseFriendsPosts: boolean;
};

const NO_ACCESS: PostAccess = { canViewProfile: false, canViewCloseFriendsPosts: false };

export function computePostAccess(relation: ViewerRelation): PostAccess {
  if (relation.isBlocked) return NO_ACCESS;
  if (relation.ownerIsPrivate && !relation.isAcceptedFollower) return NO_ACCESS;
  return { canViewProfile: true, canViewCloseFriendsPosts: relation.isCloseFriend };
}

export async function getPostAccess(viewerId: number, ownerId: number): Promise<PostAccess> {
  if (viewerId === ownerId) {
    return { canViewProfile: true, canViewCloseFriendsPosts: true };
  }
  const relation = await getViewerRelation(viewerId, ownerId);
  return relation ? computePostAccess(relation) : NO_ACCESS;
}

export function canViewPost(postAccess: PostAccess, post: { closeFriendsOnly: boolean }): boolean {
  return postAccess.canViewProfile && (!post.closeFriendsOnly || postAccess.canViewCloseFriendsPosts);
}

