// feedback.ts
export const feedback = pgTable("feedback", {
  id: uuid("id").defaultRandom().primaryKey(),
  fromUser: uuid("from_user")
    .references(() => users.id)
    .notNull(),
  toUser: uuid("to_user")
    .references(() => users.id)
    .notNull(),
  offeringId: uuid("offering_id").references(() => courseOfferings.id),
  rating: integer("rating").check(sql`rating BETWEEN 1 AND 5`),
  comments: text("comments"),
  createdAt: timestamptz("created_at").defaultNow(),
});
