import { and, desc, eq, isNull, sql } from 'drizzle-orm';
import { db, type DbOrTx } from '../db/index.js';
import { oneTimeCodes, type CodePurpose, type OneTimeCode } from '../db/schema.js';

export async function findLatest(userId: number, purpose: CodePurpose): Promise<OneTimeCode | undefined> {
  const [row] = await db
    .select()
    .from(oneTimeCodes)
    .where(and(eq(oneTimeCodes.userId, userId), eq(oneTimeCodes.purpose, purpose)))
    .orderBy(desc(oneTimeCodes.createdAt), desc(oneTimeCodes.id))
    .limit(1);
  return row;
}

export async function findLatestActive(userId: number, purpose: CodePurpose): Promise<OneTimeCode | undefined> {
  const [row] = await db
    .select()
    .from(oneTimeCodes)
    .where(
      and(eq(oneTimeCodes.userId, userId), eq(oneTimeCodes.purpose, purpose), isNull(oneTimeCodes.consumedAt)),
    )
    .orderBy(desc(oneTimeCodes.createdAt), desc(oneTimeCodes.id))
    .limit(1);
  return row;
}

export async function invalidateActive(
  userId: number,
  purpose: CodePurpose,
  at: Date,
  exec: DbOrTx = db,
): Promise<void> {
  await exec
    .update(oneTimeCodes)
    .set({ consumedAt: at })
    .where(
      and(eq(oneTimeCodes.userId, userId), eq(oneTimeCodes.purpose, purpose), isNull(oneTimeCodes.consumedAt)),
    );
}

export async function insertCode(
  data: { userId: number; purpose: CodePurpose; codeHash: string; expiresAt: Date },
  exec: DbOrTx = db,
): Promise<void> {
  await exec.insert(oneTimeCodes).values(data);
}

export async function incrementAttempts(id: number): Promise<void> {
  await db
    .update(oneTimeCodes)
    .set({ attempts: sql`${oneTimeCodes.attempts} + 1` })
    .where(eq(oneTimeCodes.id, id));
}

export async function consume(id: number): Promise<boolean> {
  const result = await db
    .update(oneTimeCodes)
    .set({ consumedAt: new Date() })
    .where(and(eq(oneTimeCodes.id, id), isNull(oneTimeCodes.consumedAt)));
  return result.rowCount === 1;
}