import { pgTable, uuid, varchar, text, timestamp, jsonb } from "drizzle-orm/pg-core";
import { users } from "./users";
import { courses } from "./academic";

export const events = pgTable("events", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  start: timestamp("start", { withTimezone: true }).notNull(),
  end: timestamp("end", { withTimezone: true }).notNull(),
  description: text("description"),
  type: varchar("type", { length: 50 }),
  location: varchar("location", { length: 255 }),
  assignedTAs: jsonb("assigned_tas"), // array of TA IDs or names
  status: varchar("status", { length: 50 }),
  instructor: varchar("instructor", { length: 255 }),
  createdBy: uuid("created_by").references(() => users.id),
  notes: text("notes"),
  courseId: uuid("course_id").notNull().references(() => courses.id, { onDelete: "cascade" }),
}); 