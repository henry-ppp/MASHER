import { pgTable, uuid, integer, time } from "drizzle-orm/pg-core";

import { taApplications } from "./taFlow";

export const availabilityBlocks = pgTable("availability_blocks", {
  id: uuid("id").defaultRandom().primaryKey(),
  // Reference to the TA application this availability block belongs to
  applicationId: uuid("application_id").notNull().references(() => taApplications.id, { onDelete: "cascade" }),
  dayOfWeek: integer("day_of_week").notNull(), // 0 = Sun … 6 = Sat
  startTime: time("start_time").notNull(),
  endTime: time("end_time").notNull(),
});

// Relations moved to relations.ts to avoid circular imports
