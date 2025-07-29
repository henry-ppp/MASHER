import { pgTable, uuid, timestamp, text, integer, boolean, primaryKey, uniqueIndex } from "drizzle-orm/pg-core";
import { users } from "./users";
import { terms } from "./academic";
import { taApplications, taAllocations, taRequests } from "./taFlow";
import { courseOfferings } from "./academic";

// TA's unavailability declarations for final exam periods
export const finalExamUnavailability = pgTable("final_exam_unavailability", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  termId: uuid("term_id").references(() => terms.id, { onDelete: "cascade" }).notNull(),
  // Validation: user must have TA application and allocation for this term
  taApplicationId: uuid("ta_application_id").references(() => taApplications.id, { onDelete: "cascade" }).notNull(),
  taAllocationId: uuid("ta_allocation_id").references(() => taAllocations.id, { onDelete: "cascade" }).notNull(),
  // Unavailability details - using proper timestamps like events schema
  start: timestamp("start", { withTimezone: true }).notNull(),
  end: timestamp("end", { withTimezone: true }).notNull(),
  reason: text("reason"), // Optional reason for unavailability
  isConfirmed: boolean("is_confirmed").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (t) => ({
  // Add unique constraint directly to prevent duplicate unavailability entries
  uniqueUserTermTime: uniqueIndex("unique_user_term_time").on(t.userId, t.termId, t.start, t.end),
}));

// Final exam schedules (set by scheduler)
export const finalExamSchedules = pgTable("final_exam_schedules", {
  id: uuid("id").primaryKey().defaultRandom(),
  termId: uuid("term_id").references(() => terms.id, { onDelete: "cascade" }).notNull(),
  offeringId: uuid("offering_id").references(() => courseOfferings.id, { onDelete: "cascade" }).notNull(),
  // Using proper timestamps like events schema
  start: timestamp("start", { withTimezone: true }).notNull(),
  end: timestamp("end", { withTimezone: true }).notNull(),
  location: text("location"),
  notes: text("notes"),
  createdBy: uuid("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// TA assignments to final exam invigilation
export const finalExamAssignments = pgTable("final_exam_assignments", {
  id: uuid("id").primaryKey().defaultRandom(),
  scheduleId: uuid("schedule_id").references(() => finalExamSchedules.id, { onDelete: "cascade" }).notNull(),
  taId: uuid("ta_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  taAllocationId: uuid("ta_allocation_id").references(() => taAllocations.id, { onDelete: "cascade" }).notNull(),
  status: text("status").default("assigned"), // "assigned", "confirmed", "completed"
  assignedBy: uuid("assigned_by").references(() => users.id),
  assignedAt: timestamp("assigned_at").defaultNow(),
  confirmedAt: timestamp("confirmed_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}); 