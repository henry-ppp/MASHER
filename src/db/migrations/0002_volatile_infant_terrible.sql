ALTER TABLE "term_schedulers" ALTER COLUMN "term_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "term_schedulers" ALTER COLUMN "user_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "roles" ALTER COLUMN "user_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "notification_preferences" ALTER COLUMN "user_id" SET NOT NULL;