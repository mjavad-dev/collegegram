import {
  findFollowers,
  findFollowing,
  findFollowStatuses,
} from '../repositories/socialRepository.js';
import { assertCanViewContent, loadVisibleUser } from './userService.js';

export type FollowListKind = 'followers' | 'following';

export async function listFollows(
  viewerId: number,
  username: string,
  kind: FollowListKind,
  { limit, offset }: { limit: number; offset: number },
) {
  const user = await loadVisibleUser(viewerId, username);
  await assertCanViewContent(viewerId, user);

  const find = kind === 'followers' ? findFollowers : findFollowing;
  const rows = await find(user.id, { limit: limit + 1, offset });

  const hasMore = rows.length > limit;
  const page = rows.slice(0, limit);

  const statuses = await findFollowStatuses(
    viewerId,
    page.map((row) => row.id),
  );

  const users = page.map((row) => ({
    ...row,
    following: row.id === viewerId ? 'SELF' : (statuses.get(row.id) ?? 'NONE'),
  }));

  return { users, hasMore };
}
