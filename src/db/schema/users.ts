import {
  pgTable,
  uuid,
  varchar,
  text,
  boolean,
  timestamp,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  ubcEmail: varchar("ubc_email", { length: 320 }).unique().notNull(),
  username: varchar("username", { length: 64 }).unique().notNull(),
  legalFirst: varchar("legal_first_name", { length: 64 }).notNull(),
  legalLast: varchar("legal_last_name", { length: 64 }).notNull(),
  preferredName: varchar("preferred_name", { length: 64 }),
  passwordHash: text("password_hash").notNull(),
  phone: varchar("phone_number", { length: 20 }),
  avatarUrl: text("avatar_url"),
  isVerified: boolean("is_verified").default(false),
  isDeleted: boolean("is_deleted").default(false),
  deletedAt: timestamp("deleted_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});
