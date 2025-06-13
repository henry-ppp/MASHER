// offerings.ts  (specific term)
export const offeringStatus = pgEnum("offering_status", [
  "draft",
  "open",
  "closed",
  "archived",
]);

export const courseOfferings = pgTable(
  "course_offerings",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    courseId: uuid("course_id")
      .references(() => courses.id)
      .notNull(),
    termId: uuid("term_id")
      .references(() => terms.id)
      .notNull(),
    section: varchar("section", { length: 4 }).notNull(), // 001
    seats: integer("total_positions").notNull().default(0),
    status: offeringStatus("status").default("draft"),
    createdAt: timestamptz("created_at").defaultNow(),
  },
  (t) => ({
    uniq: uniqueIndex("uq_offering_course_term_sec").on(
      t.courseId,
      t.termId,
      t.section,
    ),
  }),
);
