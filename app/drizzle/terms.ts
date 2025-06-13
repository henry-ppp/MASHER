// terms.ts
export const terms = pgTable("terms", {
  id: uuid("id").defaultRandom().primaryKey(),
  code: varchar("code", { length: 10 }).unique().notNull(), // e.g. 2025W1
  name: varchar("name", { length: 64 }).notNull(),
  startDate: timestamptz("start_date").notNull(),
  endDate: timestamptz("end_date").notNull(),
});
