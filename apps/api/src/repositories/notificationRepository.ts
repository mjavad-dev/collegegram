import { and, eq } from 'drizzle-orm';
import { db, type DbOrTx } from '../db/index.js';
import { follows, notifications } from '../db/schema.js';

export async function acceptAllPendingFollows(
  userId: number,
  executor: DbOrTx = db,
): Promise<number> {
  const accepted = await executor
    .update(follows)
    .set({ status: 'ACCEPTED' })
    .where(and(eq(follows.followingId, userId), eq(follows.status, 'PENDING')))
    .returning({ followerId: follows.followerId });

  if (accepted.length === 0) return 0;

  await executor
    .delete(notifications)
    .where(
      and(
        eq(notifications.recipientId, userId),
        eq(notifications.type, 'FOLLOW_REQUEST'),
      ),
    );

  await executor.insert(notifications).values(
    accepted.map((row) => ({
      recipientId: row.followerId,
      actorId: userId,
      type: 'FOLLOW_ACCEPTED' as const,
    })),
  );

  return accepted.length;
}