import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "editions_locales" ADD COLUMN "contact_phone" varchar;
  ALTER TABLE "editions_locales" ADD COLUMN "registration_contact_email" varchar;
  ALTER TABLE "_editions_v_locales" ADD COLUMN "version_contact_phone" varchar;
  ALTER TABLE "_editions_v_locales" ADD COLUMN "version_registration_contact_email" varchar;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "editions_locales" DROP COLUMN "contact_phone";
  ALTER TABLE "editions_locales" DROP COLUMN "registration_contact_email";
  ALTER TABLE "_editions_v_locales" DROP COLUMN "version_contact_phone";
  ALTER TABLE "_editions_v_locales" DROP COLUMN "version_registration_contact_email";`)
}
