import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "submissions" ADD COLUMN "track_id" integer;
  ALTER TABLE "submissions" ADD COLUMN "contribution_type" varchar;
  ALTER TABLE "submissions" ADD CONSTRAINT "submissions_track_id_thematic_axes_id_fk" FOREIGN KEY ("track_id") REFERENCES "public"."thematic_axes"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "submissions_track_idx" ON "submissions" USING btree ("track_id");
  CREATE INDEX "submissions_contribution_type_idx" ON "submissions" USING btree ("contribution_type");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "submissions" DROP CONSTRAINT "submissions_track_id_thematic_axes_id_fk";
  
  DROP INDEX "submissions_track_idx";
  DROP INDEX "submissions_contribution_type_idx";
  ALTER TABLE "submissions" DROP COLUMN "track_id";
  ALTER TABLE "submissions" DROP COLUMN "contribution_type";`)
}
