import {
  pgTable,
  serial,
  uuid,
  varchar,
  jsonb,
  timestamp,
  text,
  index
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
  
  // New columns for the UI
  actor: varchar("actor", { length: 255 }),
  role: varchar("role", { length: 50 }),
  action: varchar("action", { length: 50 }),
  target: varchar("target", { length: 255 }),
  details: text("details"),
  timestamp: timestamp("timestamp").defaultNow(),
}, (table) => {
  return {
    timestampIdx: index("idx_audit_logs_timestamp").on(table.timestamp),
    actorIdx: index("idx_audit_logs_actor").on(table.actor),
    roleIdx: index("idx_audit_logs_role").on(table.role),
  };
});
