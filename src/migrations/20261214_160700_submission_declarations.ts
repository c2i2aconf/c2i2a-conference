import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_submissions_declarations_ai_use" AS ENUM('none', 'language-editing', 'substantive');
  ALTER TABLE "submissions" ADD COLUMN "declarations_original_work" boolean DEFAULT false;
  ALTER TABLE "submissions" ADD COLUMN "declarations_ai_use" "enum_submissions_declarations_ai_use";
  ALTER TABLE "submissions" ADD COLUMN "declarations_ai_use_details" varchar;
  ALTER TABLE "submissions" ADD COLUMN "declarations_declared_at" timestamp(3) with time zone;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "submissions" DROP COLUMN "declarations_original_work";
  ALTER TABLE "submissions" DROP COLUMN "declarations_ai_use";
  ALTER TABLE "submissions" DROP COLUMN "declarations_ai_use_details";
  ALTER TABLE "submissions" DROP COLUMN "declarations_declared_at";
  DROP TYPE "public"."enum_submissions_declarations_ai_use";`)
}
