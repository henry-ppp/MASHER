ALTER TABLE "audit_logs" RENAME COLUMN "operation" TO "action";--> statement-breakpoint
ALTER TABLE "audit_logs" RENAME COLUMN "occurred_at" TO "timestamp";--> statement-breakpoint
ALTER TABLE "roles" ALTER COLUMN "role" SET DATA TYPE text;--> statement-breakpoint
DROP TYPE "public"."role";--> statement-breakpoint
CREATE TYPE "public"."role" AS ENUM('super_admin', 'admin', 'ta_scheduler', 'instructor', 'student', 'grad_student');--> statement-breakpoint
ALTER TABLE "roles" ALTER COLUMN "role" SET DATA TYPE "public"."role" USING "role"::"public"."role";--> statement-breakpoint
ALTER TABLE "audit_logs" ADD COLUMN "actor" varchar(255);--> statement-breakpoint
ALTER TABLE "audit_logs" ADD COLUMN "target" varchar(255);--> statement-breakpoint
ALTER TABLE "audit_logs" ADD COLUMN "role" varchar(50);--> statement-breakpoint
CREATE INDEX "idx_audit_logs_timestamp" ON "audit_logs" USING btree ("timestamp");--> statement-breakpoint
CREATE INDEX "idx_audit_logs_actor" ON "audit_logs" USING btree ("actor");--> statement-breakpoint
CREATE INDEX "idx_audit_logs_role" ON "audit_logs" USING btree ("role");--> statement-breakpoint
CREATE INDEX "idx_audit_logs_action" ON "audit_logs" USING btree ("action");