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
  
  // Actor information
  actorId: uuid("actor_id").references(() => users.id), // Database reference
  actor: varchar("actor", { length: 255 }), // UI display (email/name)
  
  // Operation information
  action: varchar("action", { length: 50 }).notNull(), // UI-friendly action name
  
  // Target information
  tableName: varchar("table_name", { length: 128 }).notNull(), // Database table
  target: varchar("target", { length: 255 }), // UI-friendly target (e.g., "course:123")
  rowPk: uuid("row_pk"), // Row primary key
  
  // State tracking (legacy)
  beforeState: jsonb("before_state"),
  afterState: jsonb("after_state"),
  
  // UI-friendly fields
  role: varchar("role", { length: 50 }), // User role
  
  // Timestamp
  timestamp: timestamp("timestamp").defaultNow(), // UI-friendly timestamp
}, (table) => {
  return {
    timestampIdx: index("idx_audit_logs_timestamp").on(table.timestamp),
    actorIdx: index("idx_audit_logs_actor").on(table.actor),
    roleIdx: index("idx_audit_logs_role").on(table.role),
    actionIdx: index("idx_audit_logs_action").on(table.action),
  };
});
