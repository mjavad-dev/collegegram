import { pgTable, pgEnum, integer, text, timestamp, index, boolean, primaryKey, unique, check } from 'drizzle-orm/pg-core';
import { sql } from "drizzle-orm";

export const userStatus = pgEnum('user_status', ['PENDING', 'ACTIVE']);

export const codePurpose = pgEnum('code_purpose', ['REGISTER_VERIFY', 'LOGIN_OTP', 'PASSWORD_RESET']);

export const users = pgTable('users', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  email: text('email').notNull().unique(),
  username: text('username').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  status: userStatus('status').notNull().default('PENDING'),
  tokenVersion: integer('token_version').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  displayName: text('display_name'),
  avatarUrl: text('avatar_url'),
  bio: text('bio'),
  website: text('website'),
});

export const oneTimeCodes = pgTable(
  'one_time_codes',
  {
    id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    purpose: codePurpose('purpose').notNull(),
    codeHash: text('code_hash').notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    attempts: integer('attempts').notNull().default(0),
    consumedAt: timestamp('consumed_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('one_time_codes_user_purpose_idx').on(t.userId, t.purpose)],
);

export const posts = pgTable('posts', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  userId: integer('user_id').notNull().references(() => users.id, {onDelete: 'cascade'}),
  caption: text('caption'),
  closeFriendsOnly: boolean('close_friends_only').notNull().default(false),
  commentsDisabled: boolean('comments_disabled').notNull().default(false),
  createdAt: timestamp('created_at', {withTimezone: true}).notNull().defaultNow(),
}, (t) => [index('posts_user_created_idx').on(t.userId, t.createdAt)]);

export const postMedia = pgTable('post_media', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  postId: integer('post_id').notNull().references(() => posts.id, {onDelete: 'cascade'}),
  position: integer('position').notNull(),
  url:text('url').notNull(),
}, (t) =>
    [unique('post_media_post_position_unique').on(t.postId, t.position),
    check('post_media_position_non_negative', sql`${t.position} >= 0`)
]);

export const tags = pgTable('tags', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  name: text('name').notNull().unique(),
});

export const postTags = pgTable('post_tags', {
  postId: integer('post_id').notNull().references(() => posts.id, {onDelete: 'cascade'}),
  tagId: integer('tag_id').notNull().references(() => tags.id, {onDelete: 'cascade'}),
}, (t) => [primaryKey({columns: [t.postId, t.tagId]}), index('post_tags_tag_idx').on(t.tagId)]);

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type OneTimeCode = typeof oneTimeCodes.$inferSelect;
export type CodePurpose = (typeof codePurpose.enumValues)[number];
export type Post = typeof posts.$inferSelect;
export type NewPost = typeof posts.$inferInsert;
export type PostMedia = typeof postMedia.$inferSelect;
export type NewPostMedia = typeof postMedia.$inferInsert;
export type Tag = typeof tags.$inferSelect;