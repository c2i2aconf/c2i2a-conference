import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_submissions_stage" AS ENUM('abstract', 'full-paper');
  CREATE TYPE "public"."enum_submissions_abstract_decision" AS ENUM('pending', 'accepted', 'rejected');
  CREATE TYPE "public"."enum_editions_submission_mode" AS ENUM('single', 'two-stage');
  CREATE TYPE "public"."enum__editions_v_version_submission_mode" AS ENUM('single', 'two-stage');
  ALTER TYPE "public"."enum_submission_files_kind" ADD VALUE 'full-paper' BEFORE 'revision';
  ALTER TYPE "public"."enum_email_outbox_event_type" ADD VALUE 'abstract-accepted';
  ALTER TABLE "submissions" ADD COLUMN "stage" "enum_submissions_stage" DEFAULT 'full-paper';
  ALTER TABLE "submissions" ADD COLUMN "abstract_decision" "enum_submissions_abstract_decision";
  ALTER TABLE "submissions" ADD COLUMN "abstract_file_id" integer;
  ALTER TABLE "submissions" ADD COLUMN "full_paper_submitted_at" timestamp(3) with time zone;
  ALTER TABLE "editions" ADD COLUMN "submission_mode" "enum_editions_submission_mode" DEFAULT 'single';
  ALTER TABLE "editions" ADD COLUMN "full_paper_deadline" timestamp(3) with time zone;
  ALTER TABLE "_editions_v" ADD COLUMN "version_submission_mode" "enum__editions_v_version_submission_mode" DEFAULT 'single';
  ALTER TABLE "_editions_v" ADD COLUMN "version_full_paper_deadline" timestamp(3) with time zone;
  ALTER TABLE "submissions" ADD CONSTRAINT "submissions_abstract_file_id_submission_files_id_fk" FOREIGN KEY ("abstract_file_id") REFERENCES "public"."submission_files"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "submissions_stage_idx" ON "submissions" USING btree ("stage");
  CREATE INDEX "submissions_abstract_file_idx" ON "submissions" USING btree ("abstract_file_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   -- Rolling back fails while full-paper files exist; remove or re-kind them first.
  ALTER TABLE "submissions" DROP CONSTRAINT "submissions_abstract_file_id_submission_files_id_fk";
  ALTER TABLE "submission_files" ALTER COLUMN "kind" SET DATA TYPE text;
  ALTER TABLE "submission_files" ALTER COLUMN "kind" SET DEFAULT 'original-review'::text;
  DROP TYPE "public"."enum_submission_files_kind";
  CREATE TYPE "public"."enum_submission_files_kind" AS ENUM('original-review', 'revision', 'camera-ready');
  ALTER TABLE "submission_files" ALTER COLUMN "kind" SET DEFAULT 'original-review'::"public"."enum_submission_files_kind";
  ALTER TABLE "submission_files" ALTER COLUMN "kind" SET DATA TYPE "public"."enum_submission_files_kind" USING "kind"::"public"."enum_submission_files_kind";
  DELETE FROM "email_outbox" WHERE "event_type" = 'abstract-accepted';
  ALTER TABLE "email_outbox" ALTER COLUMN "event_type" SET DATA TYPE text;
  DROP TYPE "public"."enum_email_outbox_event_type";
  CREATE TYPE "public"."enum_email_outbox_event_type" AS ENUM('registration-confirmation', 'submission-receipt', 'magic-link', 'submission-decision', 'revision-request');
  ALTER TABLE "email_outbox" ALTER COLUMN "event_type" SET DATA TYPE "public"."enum_email_outbox_event_type" USING "event_type"::"public"."enum_email_outbox_event_type";
  DROP INDEX "submissions_stage_idx";
  DROP INDEX "submissions_abstract_file_idx";
  ALTER TABLE "submissions" DROP COLUMN "stage";
  ALTER TABLE "submissions" DROP COLUMN "abstract_decision";
  ALTER TABLE "submissions" DROP COLUMN "abstract_file_id";
  ALTER TABLE "submissions" DROP COLUMN "full_paper_submitted_at";
  ALTER TABLE "editions" DROP COLUMN "submission_mode";
  ALTER TABLE "editions" DROP COLUMN "full_paper_deadline";
  ALTER TABLE "_editions_v" DROP COLUMN "version_submission_mode";
  ALTER TABLE "_editions_v" DROP COLUMN "version_full_paper_deadline";
  DROP TYPE "public"."enum_submissions_stage";
  DROP TYPE "public"."enum_submissions_abstract_decision";
  DROP TYPE "public"."enum_editions_submission_mode";
  DROP TYPE "public"."enum__editions_v_version_submission_mode";`)
}
