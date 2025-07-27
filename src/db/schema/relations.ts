import { relations } from "drizzle-orm";
import { taApplications } from "./taFlow";
import { applicationData } from "./applicationData";
import { availabilityBlocks } from "./availability";

// Relations for taApplications
export const taApplicationsRelations = relations(taApplications, ({ one, many }) => ({
  applicationData: one(applicationData, {
    fields: [taApplications.id],
    references: [applicationData.taApplicationId],
  }),
  availabilityBlocks: many(availabilityBlocks),
}));

// Relations for applicationData
export const applicationDataRelations = relations(applicationData, ({ one }) => ({
  taApplication: one(taApplications, {
    fields: [applicationData.taApplicationId],
    references: [taApplications.id],
  }),
}));

// Relations for availabilityBlocks
export const availabilityBlocksRelations = relations(availabilityBlocks, ({ one }) => ({
  taApplication: one(taApplications, {
    fields: [availabilityBlocks.applicationId],
    references: [taApplications.id],
  }),
})); 