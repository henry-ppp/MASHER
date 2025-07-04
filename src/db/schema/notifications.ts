import {
  pgTable,
  uuid,
  boolean,
  varchar,
  text,
  timestamp,
  primaryKey,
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
