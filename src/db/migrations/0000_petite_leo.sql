CREATE TYPE "public"."alloc_status" AS ENUM('pending', 'accepted', 'declined');--> statement-breakpoint
CREATE TYPE "public"."app_status" AS ENUM('pending', 'interview', 'offered', 'rejected', 'withdrawn');--> statement-breakpoint
CREATE TYPE "public"."feedback_scale" AS ENUM('poor', 'fair', 'good', 'very_good', 'excellent');--> statement-breakpoint
CREATE TYPE "public"."notif_channel" AS ENUM('in_app', 'email', 'sms', 'push');--> statement-breakpoint
CREATE TYPE "public"."offering_status" AS ENUM('draft', 'open', 'closed', 'archived');--> statement-breakpoint
CREATE TYPE "public"."request_status" AS ENUM('draft', 'submitted', 'partially_filled', 'filled', 'cancelled');--> statement-breakpoint
CREATE TYPE "public"."role" AS ENUM('super_admin', 'admin', 'ta_scheduler', 'instructor', 'student', 'ta', 'grad_student');--> statement-breakpoint
CREATE TABLE "course_meetings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"offering_id" uuid,
	"day_of_week" integer NOT NULL,
	"start_time" time NOT NULL,
	"end_time" time NOT NULL
);
--> statement-breakpoint
CREATE TABLE "course_offerings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"course_id" uuid NOT NULL,
	"term_id" uuid NOT NULL,
	"section" varchar(4) NOT NULL,
	"seats" integer DEFAULT 0 NOT NULL,
	"status" "offering_status" DEFAULT 'draft',
	"start_date" date,
	"end_date" date,
	"syllabus_url" text,
	"is_deleted" boolean DEFAULT false,
	"deleted_at" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "courses" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"subject" varchar(10) NOT NULL,
	"number" varchar(8) NOT NULL,
	"title" varchar(128) NOT NULL,
	"description" text
);
--> statement-breakpoint
CREATE TABLE "instructors" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"course_offering_id" uuid NOT NULL,
	"name" varchar(128) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "term_schedulers" (
	"term_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	CONSTRAINT "term_schedulers_term_id_user_id_pk" PRIMARY KEY("term_id","user_id")
);
--> statement-breakpoint
CREATE TABLE "terms" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" varchar(10) NOT NULL,
	"name" varchar(64) NOT NULL,
	"start_date" timestamp NOT NULL,
	"end_date" timestamp NOT NULL,
	CONSTRAINT "terms_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "application_data" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"ta_application_id" uuid NOT NULL,
	"term_id" uuid NOT NULL,
	"student_number" varchar(16) NOT NULL,
	"program_level" varchar(32) NOT NULL,
	"year_standing" varchar(32) NOT NULL,
	"major" varchar(128) NOT NULL,
	"gpa" numeric(3, 2),
	"percentage" numeric(5, 2),
	"department" varchar(128),
	"preferred_domains" text[],
	"preferred_terms" text[],
	"preferred_courses" uuid[],
	"course_priorities" text[],
	"course_display_names" text[],
	"ta_summary" text NOT NULL,
	"skills" text[],
	"qualifications" text[],
	"relevant_courses" text[],
	"teaching_experience" text,
	"status" varchar(32) DEFAULT 'draft',
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	"submitted_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "audit_logs" (
	"id" serial PRIMARY KEY NOT NULL,
	"actor_id" uuid,
	"actor" varchar(255),
	"action" varchar(50) NOT NULL,
	"table_name" varchar(128) NOT NULL,
	"target" varchar(255),
	"row_pk" uuid,
	"before_state" jsonb,
	"after_state" jsonb,
	"role" varchar(50),
	"timestamp" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "availability_blocks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"application_id" uuid NOT NULL,
	"day_of_week" integer NOT NULL,
	"start_time" time NOT NULL,
	"end_time" time NOT NULL
);
--> statement-breakpoint
CREATE TABLE "documents" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"uploaded_by" uuid,
	"related_entity" varchar(64) NOT NULL,
	"entity_id" uuid NOT NULL,
	"file_name" text NOT NULL,
	"mime_type" text NOT NULL,
	"file_size_bytes" integer NOT NULL,
	"storage_url" text NOT NULL,
	"version" integer DEFAULT 1,
	"is_current" boolean DEFAULT true,
	"uploaded_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" varchar(255) NOT NULL,
	"start" timestamp with time zone NOT NULL,
	"end" timestamp with time zone NOT NULL,
	"description" text,
	"type" varchar(50),
	"location" varchar(255),
	"assigned_tas" jsonb,
	"status" varchar(50),
	"instructor" varchar(255),
	"created_by" uuid,
	"notes" text,
	"course_id" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "feedback" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"allocation_id" uuid,
	"filled_by" uuid,
	"rating" "feedback_scale",
	"comments" text,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"ubc_email" varchar(320) NOT NULL,
	"username" varchar(64) NOT NULL,
	"legal_first_name" varchar(64) NOT NULL,
	"legal_last_name" varchar(64) NOT NULL,
	"preferred_name" varchar(64),
	"password_hash" text NOT NULL,
	"phone_number" varchar(20),
	"avatar_url" text,
	"is_verified" boolean DEFAULT false,
	"is_deleted" boolean DEFAULT false,
	"deleted_at" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "users_ubc_email_unique" UNIQUE("ubc_email"),
	CONSTRAINT "users_username_unique" UNIQUE("username")
);
--> statement-breakpoint
CREATE TABLE "roles" (
	"user_id" uuid NOT NULL,
	"role" "role" NOT NULL,
	"assigned_by" uuid,
	"assigned_at" timestamp DEFAULT now(),
	CONSTRAINT "roles_user_id_role_pk" PRIMARY KEY("user_id","role")
);
--> statement-breakpoint
CREATE TABLE "notification_preferences" (
	"user_id" uuid NOT NULL,
	"channel" "notif_channel" NOT NULL,
	"is_enabled" boolean DEFAULT true,
	CONSTRAINT "notification_preferences_user_id_channel_pk" PRIMARY KEY("user_id","channel")
);
--> statement-breakpoint
CREATE TABLE "notifications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"recipient_id" uuid,
	"channel" "notif_channel" NOT NULL,
	"title" varchar(256) NOT NULL,
	"body" text NOT NULL,
	"is_read" boolean DEFAULT false,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "ta_allocations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"application_id" uuid,
	"request_id" uuid,
	"duty_name" text,
	"assigned_hours" integer NOT NULL,
	"status" "alloc_status" DEFAULT 'pending',
	"assigned_by" uuid,
	"use_course_meeting_time" boolean DEFAULT true,
	"conflict_checked" boolean DEFAULT true,
	"assigned_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "ta_applications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"applicant_id" uuid,
	"cv_url" text,
	"cover_letter" text,
	"status" "app_status" DEFAULT 'pending',
	"reviewed_by" uuid,
	"reviewed_at" timestamp,
	"applied_at" timestamp DEFAULT now(),
	"total_assigned_hours" integer DEFAULT 0
);
--> statement-breakpoint
CREATE TABLE "ta_requests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"offering_id" uuid,
	"requested_by" uuid,
	"status" "request_status" DEFAULT 'draft',
	"number_of_tas" integer NOT NULL,
	"total_hours" integer NOT NULL,
	"required_skills" text[],
	"requested_at" timestamp DEFAULT now(),
	"is_deleted" boolean DEFAULT false,
	"deleted_at" timestamp,
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
ALTER TABLE "course_meetings" ADD CONSTRAINT "course_meetings_offering_id_course_offerings_id_fk" FOREIGN KEY ("offering_id") REFERENCES "public"."course_offerings"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "course_offerings" ADD CONSTRAINT "course_offerings_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "course_offerings" ADD CONSTRAINT "course_offerings_term_id_terms_id_fk" FOREIGN KEY ("term_id") REFERENCES "public"."terms"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "instructors" ADD CONSTRAINT "instructors_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "instructors" ADD CONSTRAINT "instructors_course_offering_id_course_offerings_id_fk" FOREIGN KEY ("course_offering_id") REFERENCES "public"."course_offerings"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "term_schedulers" ADD CONSTRAINT "term_schedulers_term_id_terms_id_fk" FOREIGN KEY ("term_id") REFERENCES "public"."terms"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "term_schedulers" ADD CONSTRAINT "term_schedulers_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "application_data" ADD CONSTRAINT "application_data_ta_application_id_ta_applications_id_fk" FOREIGN KEY ("ta_application_id") REFERENCES "public"."ta_applications"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "application_data" ADD CONSTRAINT "application_data_term_id_terms_id_fk" FOREIGN KEY ("term_id") REFERENCES "public"."terms"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_actor_id_users_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "availability_blocks" ADD CONSTRAINT "availability_blocks_application_id_ta_applications_id_fk" FOREIGN KEY ("application_id") REFERENCES "public"."ta_applications"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "documents" ADD CONSTRAINT "documents_uploaded_by_users_id_fk" FOREIGN KEY ("uploaded_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "events" ADD CONSTRAINT "events_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "events" ADD CONSTRAINT "events_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "feedback" ADD CONSTRAINT "feedback_allocation_id_ta_allocations_id_fk" FOREIGN KEY ("allocation_id") REFERENCES "public"."ta_allocations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "feedback" ADD CONSTRAINT "feedback_filled_by_users_id_fk" FOREIGN KEY ("filled_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "roles" ADD CONSTRAINT "roles_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "roles" ADD CONSTRAINT "roles_assigned_by_users_id_fk" FOREIGN KEY ("assigned_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notification_preferences" ADD CONSTRAINT "notification_preferences_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_recipient_id_users_id_fk" FOREIGN KEY ("recipient_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ta_allocations" ADD CONSTRAINT "ta_allocations_application_id_ta_applications_id_fk" FOREIGN KEY ("application_id") REFERENCES "public"."ta_applications"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ta_allocations" ADD CONSTRAINT "ta_allocations_request_id_ta_requests_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."ta_requests"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ta_allocations" ADD CONSTRAINT "ta_allocations_assigned_by_users_id_fk" FOREIGN KEY ("assigned_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ta_applications" ADD CONSTRAINT "ta_applications_applicant_id_users_id_fk" FOREIGN KEY ("applicant_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ta_applications" ADD CONSTRAINT "ta_applications_reviewed_by_users_id_fk" FOREIGN KEY ("reviewed_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ta_requests" ADD CONSTRAINT "ta_requests_offering_id_course_offerings_id_fk" FOREIGN KEY ("offering_id") REFERENCES "public"."course_offerings"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ta_requests" ADD CONSTRAINT "ta_requests_requested_by_users_id_fk" FOREIGN KEY ("requested_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "uq_offering_course_term_sec" ON "course_offerings" USING btree ("course_id","term_id","section");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_course_subject_number" ON "courses" USING btree ("subject","number");--> statement-breakpoint
CREATE UNIQUE INDEX "unique_user_term_application" ON "application_data" USING btree ("ta_application_id","term_id");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_current_doc" ON "documents" USING btree ("related_entity","entity_id","file_name");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_allocation_feedback" ON "feedback" USING btree ("allocation_id");--> statement-breakpoint
CREATE INDEX "idx_audit_logs_timestamp" ON "audit_logs" ("timestamp");--> statement-breakpoint
CREATE INDEX "idx_audit_logs_actor" ON "audit_logs" ("actor");--> statement-breakpoint
CREATE INDEX "idx_audit_logs_role" ON "audit_logs" ("role");--> statement-breakpoint
CREATE INDEX "idx_audit_logs_action" ON "audit_logs" ("action");