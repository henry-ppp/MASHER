import { pgEnum } from "drizzle-orm/pg-core";

export const roleEnum = pgEnum("role", [
  "super_admin",
  "admin",
  "ta_scheduler",
  "instructor",
  "student",
  "ta",
  "grad_student",
]);
export const appStatusEnum = pgEnum("app_status", [
  "pending",
  "interview",
  "offered",
  "rejected",
  "withdrawn",
]);
export const allocStatusEnum = pgEnum("alloc_status", [
  "pending",
  "accepted",
  "declined",
]);
export const requestStatusEnum = pgEnum("request_status", [
  "draft",
  "submitted",
  "partially_filled",
  "filled",
  "cancelled",
]);
export const feedbackScaleEnum = pgEnum("feedback_scale", [
  "poor",
  "fair",
  "good",
  "very_good",
  "excellent",
]);
export const notifChannelEnum = pgEnum("notif_channel", [
  "in_app",
  "email",
  "sms",
  "push",
]);
export const offeringStatusEnum = pgEnum("offering_status", [
  "draft",
  "open",
  "closed",
  "archived",
]);
