
import { and, eq } from 'drizzle-orm';
import { db } from '../db/index.js';
import type { DbOrTx } from '../db/index.js';
import {
  blocks,
  type Block,
} from '../db/schema.js';

// پیدا کردن رابطه Block بین دو کاربر
export async function findBlock(
  blockerId: number,
  blockedId: number,
  executor: DbOrTx = db,
): Promise<Block | undefined> {
  const [block] = await executor
    .select()
    .from(blocks)
    .where(
      and(
        eq(blocks.blockerId, blockerId),
        eq(blocks.blockedId, blockedId),
      ),
    )
    .limit(1);

  return block;
}

// ثبت رابطه Block
export async function createBlock(
  blockerId: number,
  blockedId: number,
  executor: DbOrTx = db,
): Promise<Block | undefined> {
  const [block] = await executor
    .insert(blocks)
    .values({
      blockerId,
      blockedId,
    })
    .onConflictDoNothing()
    .returning();

  return block;
}

// حذف رابطه Block
export async function deleteBlock(
  blockerId: number,
  blockedId: number,
  executor: DbOrTx = db,
): Promise<boolean> {
  const deleted = await executor
    .delete(blocks)
    .where(
      and(
        eq(blocks.blockerId, blockerId),
        eq(blocks.blockedId, blockedId),
      ),
    )
    .returning();

  return deleted.length > 0;
}
