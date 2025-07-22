ALTER TABLE "availability_blocks" RENAME COLUMN "user_id" TO "application_id";--> statement-breakpoint
ALTER TABLE "availability_blocks" DROP CONSTRAINT "availability_blocks_user_id_users_id_fk";
--> statement-breakpoint
DROP INDEX "uq_application_alloc";--> statement-breakpoint
ALTER TABLE "ta_allocations" ADD COLUMN "duty_name" text;--> statement-breakpoint
ALTER TABLE "ta_allocations" ADD COLUMN "use_course_meeting_time" boolean DEFAULT true;--> statement-breakpoint
ALTER TABLE "availability_blocks" ADD CONSTRAINT "availability_blocks_application_id_ta_applications_id_fk" FOREIGN KEY ("application_id") REFERENCES "public"."ta_applications"("id") ON DELETE cascade ON UPDATE no action;