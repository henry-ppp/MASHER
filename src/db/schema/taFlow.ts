// src/db/schema/taFlow.ts
import {
  pgTable,
  uuid,
  integer,
  text,
  boolean,
  timestamp,
  uniqueIndex,
  primaryKey,
} from "drizzle-orm/pg-core";
import { requestStatusEnum, appStatusEnum, allocStatusEnum } from "./enums";
import { courseOfferings } from "./academic";
import { users } from "./users";

export const taRequests = pgTable("ta_requests", {
  id: uuid("id").defaultRandom().primaryKey(),
  offeringId: uuid("offering_id").references(() => courseOfferings.id, {
    onDelete: "cascade",
  }),
  requestedBy: uuid("requested_by").references(() => users.id),
  status: requestStatusEnum("status").default("draft"),
  numberOfTAs: integer("number_of_tas").notNull(),
  totalHours: integer("total_hours").notNull(),
  requiredSkills: text("required_skills").array(),
  requestedAt: timestamp("requested_at").defaultNow(),
  isDeleted: boolean("is_deleted").default(false),
  deletedAt: timestamp("deleted_at"),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const taApplications = pgTable(
  "ta_applications",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    applicantId: uuid("applicant_id").references(() => users.id, {
      onDelete: "cascade",
    }),
    cvUrl: text("cv_url"),
    coverLetter: text("cover_letter"),
    status: appStatusEnum("status").default("pending"),
    reviewedBy: uuid("reviewed_by").references(() => users.id),
    reviewedAt: timestamp("reviewed_at"),
    appliedAt: timestamp("applied_at").defaultNow(),
    totalAssignedHours: integer("total_assigned_hours").default(0),
  },
);

export const taAllocations = pgTable(
  "ta_allocations",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    applicationId: uuid("application_id").references(() => taApplications.id, {
      onDelete: "cascade",
    }),
    requestId: uuid("request_id").references(() => taRequests.id, {
      onDelete: "cascade",
    }),
    // Name of the duty assigned to the TA (e.g., "Lab Supervision", "Marking")
    dutyName: text("duty_name"),
    assignedHours: integer("assigned_hours").notNull(),
    status: allocStatusEnum("status").default("pending"),
    assignedBy: uuid("assigned_by").references(() => users.id),
    // If true, use the meeting time from the connected course offering. If false, the meeting time is flexible (not tied to a specific course meeting).
    useCourseMeetingTime: boolean("use_course_meeting_time").default(true),
    conflictChecked: boolean("conflict_checked").default(true),
    assignedAt: timestamp("assigned_at").defaultNow(),
  }
);

// Trigger function to update totalAssignedHours
export const updateTotalAssignedHoursFunction = `
CREATE OR REPLACE FUNCTION update_total_assigned_hours()
RETURNS TRIGGER AS $$
BEGIN
  -- Handle INSERT
  IF TG_OP = 'INSERT' THEN
    UPDATE ta_applications 
    SET total_assigned_hours = total_assigned_hours + NEW.assigned_hours
    WHERE id = NEW.application_id;
    RETURN NEW;
  END IF;
  
  -- Handle UPDATE
  IF TG_OP = 'UPDATE' THEN
    -- Subtract old hours and add new hours
    UPDATE ta_applications 
    SET total_assigned_hours = total_assigned_hours - OLD.assigned_hours + NEW.assigned_hours
    WHERE id = NEW.application_id;
    RETURN NEW;
  END IF;
  
  -- Handle DELETE
  IF TG_OP = 'DELETE' THEN
    UPDATE ta_applications 
    SET total_assigned_hours = total_assigned_hours - OLD.assigned_hours
    WHERE id = OLD.application_id;
    RETURN OLD;
  END IF;
  
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;
`;

// Trigger to call the function on taAllocations changes
export const taAllocationsTrigger = `
CREATE TRIGGER ta_allocations_total_hours_trigger
  AFTER INSERT OR UPDATE OR DELETE ON ta_allocations
  FOR EACH ROW
  EXECUTE FUNCTION update_total_assigned_hours();
`;
