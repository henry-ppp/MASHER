import {
  pgTable,
  uuid,
  boolean,
  varchar,
  text,
  timestamp,
  primaryKey,
  integer,
} from "drizzle-orm/pg-core";
import { notifChannelEnum } from "./enums";
import { users } from "./users";

export const notificationPreferences = pgTable(
  "notification_preferences",
  {
    userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
    channel: notifChannelEnum("channel").notNull(),
    isEnabled: boolean("is_enabled").default(true),
  },
  (t) => ({ pk: primaryKey(t.userId, t.channel) }),
);

export const notifications = pgTable("notifications", {
  id: uuid("id").defaultRandom().primaryKey(),
  recipientId: uuid("recipient_id").references(() => users.id, {
    onDelete: "cascade",
  }),
  channel: notifChannelEnum("channel").notNull(),
  title: varchar("title", { length: 256 }).notNull(),
  body: text("body").notNull(),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// New table to track term reminder notifications sent to users
export const termReminderHistory = pgTable("term_reminder_history", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  termId: uuid("term_id").notNull(), // Reference to terms table
  termCode: varchar("term_code", { length: 15 }).notNull(), // e.g., "2025-26-W1"
  daysUntilTerm: integer("days_until_term").notNull(), // Days remaining when notification was sent
  reminderType: varchar("reminder_type", { length: 20 }).notNull(), // "30_day", "14_day", "7_day", "2_day", "1_day"
  sentAt: timestamp("sent_at").defaultNow(),
  notificationId: uuid("notification_id").references(() => notifications.id, { onDelete: "cascade" }),
});
