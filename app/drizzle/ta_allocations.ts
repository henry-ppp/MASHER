// ta_allocations.ts  (Coordinator → final schedule)
export const allocationStatus = pgEnum("alloc_status", [
  "pending",
  "accepted",
  "declined",
]);

export const taAllocations = pgTable("ta_allocations", {
  id: uuid("id").defaultRandom().primaryKey(),
  applicationId: uuid("application_id")
    .references(() => taApplications.id, { onDelete: "cascade" })
    .notNull(),
  assignedHours: integer("assigned_hours").notNull(),
  status: allocationStatus("status").default("pending"),
  assignedBy: uuid("assigned_by").references(() => users.id),
  assignedAt: timestamptz("assigned_at").defaultNow(),
});
