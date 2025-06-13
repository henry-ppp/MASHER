// ta_applications.ts  (Student → Offering)
export const appStatus = pgEnum("app_status", [
  "pending",
  "interview",
  "offered",
  "rejected",
  "withdrawn",
]);

export const taApplications = pgTable(
  "ta_applications",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    applicantId: uuid("applicant_id")
      .references(() => users.id)
      .notNull(),
    offeringId: uuid("offering_id")
      .references(() => courseOfferings.id)
      .notNull(),
    cvUrl: text("cv_url"),
    coverLetter: text("cover_letter"),
    status: appStatus("status").default("pending"),
    reviewedBy: uuid("reviewed_by").references(() => users.id),
    reviewedAt: timestamptz("reviewed_at"),
    createdAt: timestamptz("created_at").defaultNow(),
  },
  (t) => ({
    uniq: uniqueIndex("uq_applicant_offering").on(t.applicantId, t.offeringId),
  }),
);
