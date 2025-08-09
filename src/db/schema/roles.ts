import { pgTable, uuid, timestamp, primaryKey } from "drizzle-orm/pg-core";
import { roleEnum } from "./enums";
import { users } from "./users";

export const roles = pgTable(
  "roles",
  {
    userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
    role: roleEnum("role").notNull(),
    assignedBy: uuid("assigned_by").references(() => users.id),
    assignedAt: timestamp("assigned_at").defaultNow(),
  },
  (t) => ({ pk: primaryKey(t.userId, t.role) }),
);
