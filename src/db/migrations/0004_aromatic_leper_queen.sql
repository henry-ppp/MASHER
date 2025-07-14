ALTER TABLE "ta_applications" DROP CONSTRAINT "ta_applications_request_id_ta_requests_id_fk";
--> statement-breakpoint
DROP INDEX "uq_applicant_request";--> statement-breakpoint
ALTER TABLE "events" ADD COLUMN "course_id" uuid NOT NULL;--> statement-breakpoint
ALTER TABLE "ta_allocations" ADD COLUMN "request_id" uuid;--> statement-breakpoint
ALTER TABLE "events" ADD CONSTRAINT "events_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ta_allocations" ADD CONSTRAINT "ta_allocations_request_id_ta_requests_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."ta_requests"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ta_applications" DROP COLUMN "request_id";