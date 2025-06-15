import { pgTable, uuid, integer, time } from "drizzle-orm/pg-core";
import { users } from "./users";

export const availabilityBlocks = pgTable("availability_blocks", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }),
  dayOfWeek: integer("day_of_week").notNull(), // 0 = Sun … 6 = Sat
  startTime: time("start_time").notNull(),
  endTime: time("end_time").notNull(),
});
