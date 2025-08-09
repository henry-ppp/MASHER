CREATE TABLE "final_exam_assignments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"schedule_id" uuid NOT NULL,
	"ta_id" uuid NOT NULL,
	"ta_allocation_id" uuid NOT NULL,
	"status" text DEFAULT 'assigned',
	"assigned_by" uuid,
	"assigned_at" timestamp DEFAULT now(),
	"confirmed_at" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "final_exam_schedules" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"term_id" uuid NOT NULL,
	"offering_id" uuid NOT NULL,
	"start" timestamp with time zone NOT NULL,
	"end" timestamp with time zone NOT NULL,
	"location" text,
	"notes" text,
	"created_by" uuid,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "final_exam_unavailability" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"term_id" uuid NOT NULL,
	"ta_application_id" uuid NOT NULL,
	"ta_allocation_id" uuid NOT NULL,
	"start" timestamp with time zone NOT NULL,
	"end" timestamp with time zone NOT NULL,
	"reason" text,
	"is_confirmed" boolean DEFAULT false,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
ALTER TABLE "terms" ALTER COLUMN "code" SET DATA TYPE varchar(15);--> statement-breakpoint
ALTER TABLE "terms" ADD COLUMN "application_deadline" timestamp;--> statement-breakpoint
ALTER TABLE "final_exam_assignments" ADD CONSTRAINT "final_exam_assignments_schedule_id_final_exam_schedules_id_fk" FOREIGN KEY ("schedule_id") REFERENCES "public"."final_exam_schedules"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "final_exam_assignments" ADD CONSTRAINT "final_exam_assignments_ta_id_users_id_fk" FOREIGN KEY ("ta_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "final_exam_assignments" ADD CONSTRAINT "final_exam_assignments_ta_allocation_id_ta_allocations_id_fk" FOREIGN KEY ("ta_allocation_id") REFERENCES "public"."ta_allocations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "final_exam_assignments" ADD CONSTRAINT "final_exam_assignments_assigned_by_users_id_fk" FOREIGN KEY ("assigned_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "final_exam_schedules" ADD CONSTRAINT "final_exam_schedules_term_id_terms_id_fk" FOREIGN KEY ("term_id") REFERENCES "public"."terms"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "final_exam_schedules" ADD CONSTRAINT "final_exam_schedules_offering_id_course_offerings_id_fk" FOREIGN KEY ("offering_id") REFERENCES "public"."course_offerings"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "final_exam_schedules" ADD CONSTRAINT "final_exam_schedules_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "final_exam_unavailability" ADD CONSTRAINT "final_exam_unavailability_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "final_exam_unavailability" ADD CONSTRAINT "final_exam_unavailability_term_id_terms_id_fk" FOREIGN KEY ("term_id") REFERENCES "public"."terms"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "final_exam_unavailability" ADD CONSTRAINT "final_exam_unavailability_ta_application_id_ta_applications_id_fk" FOREIGN KEY ("ta_application_id") REFERENCES "public"."ta_applications"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "final_exam_unavailability" ADD CONSTRAINT "final_exam_unavailability_ta_allocation_id_ta_allocations_id_fk" FOREIGN KEY ("ta_allocation_id") REFERENCES "public"."ta_allocations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "unique_user_term_time" ON "final_exam_unavailability" USING btree ("user_id","term_id","start","end");