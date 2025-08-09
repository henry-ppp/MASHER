import {
  pgTable,
  uuid,
  varchar,
  text,
  decimal,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

import { taApplications } from "./taFlow";
import { terms } from "./academic";
import { courses } from "./academic";

export const applicationData = pgTable("application_data", {
  id: uuid("id").defaultRandom().primaryKey(),
  taApplicationId: uuid("ta_application_id").references(() => taApplications.id, {
    onDelete: "cascade",
  }).notNull(),
  termId: uuid("term_id").references(() => terms.id).notNull(),
  
  // Basic Information (only what's not in users table)
  studentNumber: varchar("student_number", { length: 16 }).notNull(),
  
  // Academic Profile
  programLevel: varchar("program_level", { length: 32 }).notNull(), // 'undergraduate', 'graduate'
  yearStanding: varchar("year_standing", { length: 32 }).notNull(), // '1st year', '2nd year', etc.
  major: varchar("major", { length: 128 }).notNull(), // e.g., "Computer Science"
  gpa: decimal("gpa", { precision: 3, scale: 2 }),
  percentage: decimal("percentage", { precision: 5, scale: 2 }), // GPA as percentage (e.g., 85.50)
  department: varchar("department", { length: 128 }),
  
  // Domain & Course Preferences
  preferredDomains: text("preferred_domains").array(), // e.g., ['computer-science', 'mathematics']
  preferredTerms: text("preferred_terms").array(), // e.g., ['2024W1', '2024W2']
  preferredCourses: uuid("preferred_courses").array(), // Course IDs in priority order (no FK constraint on arrays)
  coursePriorities: text("course_priorities").array(), // Priority numbers [1, 2, 3] corresponding to preferred_courses
  courseDisplayNames: text("course_display_names").array(), // Display names in priority order for easy querying
  
  // Previous Experience
  taSummary: text("ta_summary").notNull(), // Summary of experience string
  skills: text("skills").array(), // Skills tags
  qualifications: text("qualifications").array(), // Qualifications tags
  relevantCourses: text("relevant_courses").array(), // Courses where they have experience
  teachingExperience: text("teaching_experience"),
  
  // Metadata
  status: varchar("status", { length: 32 }).default("draft"), // 'draft', 'submitted', 'reviewed'
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  submittedAt: timestamp("submitted_at"),
}, (table) => ({
  // Constraints
  uniqueUserTermApplication: uniqueIndex("unique_user_term_application").on(table.taApplicationId, table.termId),
}));

// Relations moved to relations.ts to avoid circular imports 