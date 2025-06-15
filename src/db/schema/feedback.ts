import {
  pgTable,
  uuid,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { feedbackScaleEnum } from "./enums";
import { taAllocations } from "./taFlow";
import { users } from "./users";

export const feedback = pgTable(
  "feedback",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    allocationId: uuid("allocation_id").references(() => taAllocations.id, {
      onDelete: "cascade",
    }),
    filledBy: uuid("filled_by").references(() => users.id),
    rating: feedbackScaleEnum("rating"),
    comments: text("comments"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (t) => ({
    uq: uniqueIndex("uq_allocation_feedback").on(t.allocationId),
  }),
);
