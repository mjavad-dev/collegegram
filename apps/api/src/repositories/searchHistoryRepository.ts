import { and, desc, eq, ne, or, sql, not } from "drizzle-orm";
import { db } from "../db/index.js";
import { searchHistory, users } from "../db/schema.js";
import { blockedBetweenCondition } from "./relationRepository.js";

export const MAX_HISTORY = 10;

export type HistoryKind = "QUERY" | "USER" | "TAG";

export type HistoryWrite = {
  kind: HistoryKind;
  key: string;
  value: string | null;
  targetUserId: number | null;
};

export type HistoryRow = {
  id: number;
  kind: HistoryKind;
  value: string | null;
  user: {
    id: number;
    username: string;
    displayName: string | null;
    avatarUrl: string | null;
  } | null;
};
export async function upsertEntry(
  userId: number,
  entry: HistoryWrite,
): Promise<void> {
  await db.transaction(async (tx) => {
    await tx
      .insert(searchHistory)
      .values({
        userId,
        kind: entry.kind,
        key: entry.key,
        value: entry.value,
        targetUserId: entry.targetUserId,
      })
      .onConflictDoUpdate({
        target: [searchHistory.userId, searchHistory.key],
        set: { usedAt: sql`now()` },
      });

    await tx.execute(sql`
      delete from search_history h
      where h.user_id = ${userId}
        and h.id not in (
          select s.id from search_history s
          where s.user_id = ${userId}
          order by s.used_at desc, s.id desc
          limit ${MAX_HISTORY}
        )
    `);
  });
}

export async function listEntries(viewerId: number): Promise<HistoryRow[]> {
  const rows = await db
    .select({
      id: searchHistory.id,
      kind: searchHistory.kind,
      value: searchHistory.value,
      userId: users.id,
      username: users.username,
      displayName: users.displayName,
      avatarUrl: users.avatarUrl,
    })
    .from(searchHistory)
    .leftJoin(users, eq(users.id, searchHistory.targetUserId))
    .where(
      and(
        eq(searchHistory.userId, viewerId),
        or(
          ne(searchHistory.kind, "USER"),
          and(
            eq(users.status, "ACTIVE"),
            not(blockedBetweenCondition(users.id, viewerId)),
          ),
        ),
      ),
    )
    .orderBy(desc(searchHistory.usedAt), desc(searchHistory.id))
    .limit(MAX_HISTORY);

  return rows.map((r) => ({
    id: r.id,
    kind: r.kind,
    value: r.value,
    user:
      r.userId !== null && r.username !== null
        ? {
            id: r.userId,
            username: r.username,
            displayName: r.displayName,
            avatarUrl: r.avatarUrl,
          }
        : null,
  }));
}

export async function deleteEntry(viewerId: number, id: number): Promise<void> {
  await db
    .delete(searchHistory)
    .where(and(eq(searchHistory.id, id), eq(searchHistory.userId, viewerId)));
}

export async function clearEntries(viewerId: number): Promise<void> {
  await db.delete(searchHistory).where(eq(searchHistory.userId, viewerId));
}
