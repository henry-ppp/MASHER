import {
  pgTable,
  serial,
  uuid,
  varchar,
  jsonb,
  timestamp,
} from "drizzle-orm/pg-core";
import { users } from "./users";

export const auditLogs = pgTable("audit_logs", {
  id: serial("id").primaryKey(),
  actorId: uuid("actor_id").references(() => users.id),
  tableName: varchar("table_name", { length: 128 }).notNull(),
  rowPk: uuid("row_pk"),
  operation: varchar("operation", { length: 16 }).notNull(),
  beforeState: jsonb("before_state"),
  afterState: jsonb("after_state"),
  occurredAt: timestamp("occurred_at").defaultNow(),
});
