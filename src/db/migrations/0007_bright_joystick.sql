CREATE TABLE "application_data" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"ta_application_id" uuid,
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
ALTER TABLE "application_data" ADD CONSTRAINT "application_data_ta_application_id_ta_applications_id_fk" FOREIGN KEY ("ta_application_id") REFERENCES "public"."ta_applications"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "application_data" ADD CONSTRAINT "application_data_term_id_terms_id_fk" FOREIGN KEY ("term_id") REFERENCES "public"."terms"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "application_data" ADD CONSTRAINT "application_data_preferred_courses_courses_id_fk" FOREIGN KEY ("preferred_courses") REFERENCES "public"."courses"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "unique_user_term_application" ON "application_data" USING btree ("ta_application_id","term_id");