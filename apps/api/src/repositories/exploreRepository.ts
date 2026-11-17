import { and, asc, desc, eq, inArray, lt, ne, sql } from 'drizzle-orm';
import { db } from '../db/index.js';
import { blocks, postMedia, postTags, posts, tags, users } from '../db/schema.js';
import { escapeLike } from '../services/searchText.js';
import { visiblePostsFilter } from './visibilityFilter.js';

export type ExploreTileRow = {
  id: number;
  coverUrl: string | null;
  mediaCount: number;
};

export type SearchUserRow = {
  id: number;
  username: string;
  displayName: string | null;
  avatarUrl: string | null;
  bio: string | null;
};

/**
 * پست‌های قابل‌دیدن برای viewer، جدیدترین اول.
 * ترتیب با id (identity) است و cursor هم id آخرین پست: پایدار و بدون نیاز به migration.
 * `limit` دقیقاً همان تعداد ردیف برگشتی است (سرویس limit+1 می‌دهد).
 */
export async function findVisiblePosts(
  viewerId: number,
  {
    limit,
    cursor,
    tagName,
  }: { limit: number; cursor?: number | undefined; tagName?: string | undefined },
): Promise<ExploreTileRow[]> {
  const rows = await db
    .select({ id: posts.id })
    .from(posts)
    .innerJoin(users, eq(users.id, posts.userId))
    .where(
      and(
        visiblePostsFilter(viewerId),
        cursor === undefined ? undefined : lt(posts.id, cursor),
        tagName === undefined
          ? undefined
          : sql`exists (
              select 1 from ${postTags}
              inner join ${tags} on ${tags.id} = ${postTags.tagId}
              where ${postTags.postId} = ${posts.id} and ${tags.name} = ${tagName}
            )`,
      ),
    )
    .orderBy(desc(posts.id))
    .limit(limit);

  if (rows.length === 0) return [];

  const media = await db
    .select({ postId: postMedia.postId, url: postMedia.url })
    .from(postMedia)
    .where(inArray(postMedia.postId, rows.map((r) => r.id)))
    .orderBy(asc(postMedia.position));

  // چون بر اساس position مرتب شده، اولین ردیف هر پست همان کاور است.
  const info = new Map<number, { coverUrl: string; mediaCount: number }>();
  for (const m of media) {
    const current = info.get(m.postId);
    if (current) current.mediaCount += 1;
    else info.set(m.postId, { coverUrl: m.url, mediaCount: 1 });
  }

  return rows.map((r) => ({
    id: r.id,
    coverUrl: info.get(r.id)?.coverUrl ?? null,
    mediaCount: info.get(r.id)?.mediaCount ?? 0,
  }));
}

/**
 * جست‌وجوی افراد: پیشوند username، پیشوند displayName یا پیشوند هر کلمه‌ی displayName.
 * کاربران بلاک‌شده (دوطرفه) و غیرفعال حذف می‌شوند.
 * `q` باید قبلاً با normalizeSearchText نرمال شده باشد.
 */
export async function searchPeople(
  viewerId: number,
  q: string,
  limit: number,
): Promise<SearchUserRow[]> {
  const prefix = `${escapeLike(q)}%`;
  const word = `% ${escapeLike(q)}%`;
  // یکسان‌سازی ي/ك سمت دیتابیس (ایندکس ندارد؛ با مقیاس فعلی مشکلی نیست)
  const name = sql`lower(replace(replace(coalesce(${users.displayName}, ''), 'ي', 'ی'), 'ك', 'ک'))`;

  return db
    .select({
      id: users.id,
      username: users.username,
      displayName: users.displayName,
      avatarUrl: users.avatarUrl,
      bio: users.bio,
    })
    .from(users)
    .where(
      and(
        ne(users.id, viewerId),
        eq(users.status, 'ACTIVE'),
        sql`not exists (
          select 1 from ${blocks}
          where (${blocks.blockerId} = ${users.id} and ${blocks.blockedId} = ${viewerId})
             or (${blocks.blockerId} = ${viewerId} and ${blocks.blockedId} = ${users.id})
        )`,
        sql`(${users.username} like ${prefix} or ${name} like ${prefix} or ${name} like ${word})`,
      ),
    )
    .orderBy(asc(users.username))
    .limit(limit);
}

/**
 * پیشنهاد هشتگ با پیشوند q؛ فقط هشتگ‌هایی که حداقل یک پست قابل‌دیدن برای viewer دارند
 * (تا هشتگِ پست‌های خصوصی لو نرود).
 */
export async function searchTags(viewerId: number, q: string, limit: number): Promise<string[]> {
  const prefix = `${escapeLike(q)}%`;
  const normalized = sql`replace(replace(${tags.name}, 'ي', 'ی'), 'ك', 'ک')`;

  const rows = await db
    .select({ name: tags.name })
    .from(tags)
    .where(
      and(
        sql`${normalized} like ${prefix}`,
        sql`exists (
          select 1 from ${postTags}
          inner join ${posts} on ${posts.id} = ${postTags.postId}
          inner join ${users} on ${users.id} = ${posts.userId}
          where ${postTags.tagId} = ${tags.id} and ${visiblePostsFilter(viewerId)}
        )`,
      ),
    )
    .orderBy(asc(tags.name))
    .limit(limit);

  return rows.map((r) => r.name);
}

/**
 * هشتگ‌های پرطرفدار (بدون متن جست‌وجو): بر اساس تعداد پست‌های قابل‌دیدن برای viewer.
 * تعداد فقط برای مرتب‌سازی استفاده می‌شود و به کلاینت نمی‌رود.
 */
export async function findPopularTags(viewerId: number, limit: number): Promise<string[]> {
  const total = sql<number>`count(*)`;

  const rows = await db
    .select({ name: tags.name })
    .from(tags)
    .innerJoin(postTags, eq(postTags.tagId, tags.id))
    .innerJoin(posts, eq(posts.id, postTags.postId))
    .innerJoin(users, eq(users.id, posts.userId))
    .where(visiblePostsFilter(viewerId))
    .groupBy(tags.id, tags.name)
    .orderBy(desc(total), asc(tags.name))
    .limit(limit);

  return rows.map((r) => r.name);
}
