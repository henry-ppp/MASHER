// src/db/schema/academic.ts
import {
  pgTable,
  uuid,
  varchar,
  text,
  date,
  integer,
  boolean,
  timestamp,
  uniqueIndex,
  primaryKey,
  time,
} from "drizzle-orm/pg-core";
import { offeringStatusEnum } from "./enums";
import { users } from "./users";

export const terms = pgTable("terms", {
  id: uuid("id").defaultRandom().primaryKey(),
  code: varchar("code", { length: 15 }).unique().notNull(), // 2024-25-W1
  name: varchar("name", { length: 64 }).notNull(),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  applicationDeadline: timestamp("application_deadline"),
});

export const courses = pgTable(
  "courses",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    subject: varchar("subject", { length: 10 }).notNull(), // COSC
    number: varchar("number", { length: 8 }).notNull(), // 322
    title: varchar("title", { length: 128 }).notNull(),
    description: text("description"),
  },
  (t) => ({
    uq: uniqueIndex("uq_course_subject_number").on(t.subject, t.number),
  }),
);

export const courseOfferings = pgTable(
  "course_offerings",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    courseId: uuid("course_id")
      .references(() => courses.id, { onDelete: "cascade" })
      .notNull(),
    termId: uuid("term_id")
      .references(() => terms.id, { onDelete: "cascade" })
      .notNull(),
    section: varchar("section", { length: 4 }).notNull(),
    seats: integer("seats").default(0).notNull(),
    status: offeringStatusEnum("status").default("draft"),
    startDate: date("start_date"),
    endDate: date("end_date"),
    syllabusUrl: text("syllabus_url"),
    isDeleted: boolean("is_deleted").default(false),
    deletedAt: timestamp("deleted_at"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (t) => ({
    uq: uniqueIndex("uq_offering_course_term_sec").on(
      t.courseId,
      t.termId,
      t.section,
    ),
  }),
);

export const courseMeetings = pgTable("course_meetings", {
  id: uuid("id").defaultRandom().primaryKey(),
  offeringId: uuid("offering_id").references(() => courseOfferings.id, {
    onDelete: "cascade",
  }),
  dayOfWeek: integer("day_of_week").notNull(),
  startTime: time("start_time").notNull(),
  endTime: time("end_time").notNull(),
});

export const termSchedulers = pgTable(
  "term_schedulers",
  {
    termId: uuid("term_id").references(() => terms.id, { onDelete: "cascade" }).notNull(),
    userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  },
  (t) => ({ pk: primaryKey(t.termId, t.userId) }),
);

export const instructors = pgTable("instructors", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").references(() => users.id).notNull(),
  courseOfferingId: uuid("course_offering_id").references(() => courseOfferings.id, { onDelete: "cascade" }).notNull(),
  name: varchar("name", { length: 128 }).notNull(),
});
