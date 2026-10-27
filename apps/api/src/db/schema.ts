import { pgTable, pgEnum, integer, text, timestamp, index } from 'drizzle-orm/pg-core';

export const userStatus = pgEnum('user_status', ['PENDING', 'ACTIVE']);

export const codePurpose = pgEnum('code_purpose', ['REGISTER_VERIFY', 'LOGIN_OTP', 'PASSWORD_RESET']);

export const users = pgTable('users', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  email: text('email').notNull().unique(),
  username: text('username').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  status: userStatus('status').notNull().default('PENDING'),
  tokenVersion: integer('token_version').notNull().default(0),
  createdAt: timestamp('created_at').notNull().defaultNow(),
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
    expiresAt: timestamp('expires_at').notNull(),
    attempts: integer('attempts').notNull().default(0),
    consumedAt: timestamp('consumed_at'),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (t) => [index('one_time_codes_user_purpose_idx').on(t.userId, t.purpose)],
);

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type OneTimeCode = typeof oneTimeCodes.$inferSelect;
export type CodePurpose = (typeof codePurpose.enumValues)[number];