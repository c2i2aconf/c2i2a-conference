import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_sponsors_partner_type" ADD VALUE 'research-unit' BEFORE 'journal';
  ALTER TYPE "public"."enum_sponsors_partner_type" ADD VALUE 'laboratory' BEFORE 'journal';
  CREATE TABLE "editions_objectives" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "editions_objectives_locales" (
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "_editions_v_version_objectives" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_editions_v_version_objectives_locales" (
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "thematic_axes_topics" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "thematic_axes_topics_locales" (
  	"label" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  ALTER TABLE "editions" ADD COLUMN "show_registration_fees" boolean DEFAULT true;
  ALTER TABLE "editions_locales" ADD COLUMN "external_submission_url" varchar;
  ALTER TABLE "editions_locales" ADD COLUMN "submission_instructions" varchar;
  ALTER TABLE "editions_locales" ADD COLUMN "external_registration_url" varchar;
  ALTER TABLE "editions_locales" ADD COLUMN "registration_instructions" varchar;
  ALTER TABLE "editions_locales" ADD COLUMN "central_question" varchar;
  ALTER TABLE "_editions_v" ADD COLUMN "version_show_registration_fees" boolean DEFAULT true;
  ALTER TABLE "_editions_v_locales" ADD COLUMN "version_external_submission_url" varchar;
  ALTER TABLE "_editions_v_locales" ADD COLUMN "version_submission_instructions" varchar;
  ALTER TABLE "_editions_v_locales" ADD COLUMN "version_external_registration_url" varchar;
  ALTER TABLE "_editions_v_locales" ADD COLUMN "version_registration_instructions" varchar;
  ALTER TABLE "_editions_v_locales" ADD COLUMN "version_central_question" varchar;
  ALTER TABLE "conference_details" ADD COLUMN "partner_journal_selection" boolean DEFAULT false;
  ALTER TABLE "editions_objectives" ADD CONSTRAINT "editions_objectives_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."editions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "editions_objectives_locales" ADD CONSTRAINT "editions_objectives_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."editions_objectives"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_editions_v_version_objectives" ADD CONSTRAINT "_editions_v_version_objectives_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_editions_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_editions_v_version_objectives_locales" ADD CONSTRAINT "_editions_v_version_objectives_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_editions_v_version_objectives"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "thematic_axes_topics" ADD CONSTRAINT "thematic_axes_topics_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."thematic_axes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "thematic_axes_topics_locales" ADD CONSTRAINT "thematic_axes_topics_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."thematic_axes_topics"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "editions_objectives_order_idx" ON "editions_objectives" USING btree ("_order");
  CREATE INDEX "editions_objectives_parent_id_idx" ON "editions_objectives" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "editions_objectives_locales_locale_parent_id_unique" ON "editions_objectives_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_editions_v_version_objectives_order_idx" ON "_editions_v_version_objectives" USING btree ("_order");
  CREATE INDEX "_editions_v_version_objectives_parent_id_idx" ON "_editions_v_version_objectives" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_editions_v_version_objectives_locales_locale_parent_id_uniq" ON "_editions_v_version_objectives_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "thematic_axes_topics_order_idx" ON "thematic_axes_topics" USING btree ("_order");
  CREATE INDEX "thematic_axes_topics_parent_id_idx" ON "thematic_axes_topics" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "thematic_axes_topics_locales_locale_parent_id_unique" ON "thematic_axes_topics_locales" USING btree ("_locale","_parent_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "editions_objectives" CASCADE;
  DROP TABLE "editions_objectives_locales" CASCADE;
  DROP TABLE "_editions_v_version_objectives" CASCADE;
  DROP TABLE "_editions_v_version_objectives_locales" CASCADE;
  DROP TABLE "thematic_axes_topics" CASCADE;
  DROP TABLE "thematic_axes_topics_locales" CASCADE;
  ALTER TABLE "sponsors" ALTER COLUMN "partner_type" SET DATA TYPE text;
  ALTER TABLE "sponsors" ALTER COLUMN "partner_type" SET DEFAULT 'organization'::text;
  DROP TYPE "public"."enum_sponsors_partner_type";
  CREATE TYPE "public"."enum_sponsors_partner_type" AS ENUM('organization', 'journal');
  ALTER TABLE "sponsors" ALTER COLUMN "partner_type" SET DEFAULT 'organization'::"public"."enum_sponsors_partner_type";
  ALTER TABLE "sponsors" ALTER COLUMN "partner_type" SET DATA TYPE "public"."enum_sponsors_partner_type" USING "partner_type"::"public"."enum_sponsors_partner_type";
  ALTER TABLE "editions" DROP COLUMN "show_registration_fees";
  ALTER TABLE "editions_locales" DROP COLUMN "external_submission_url";
  ALTER TABLE "editions_locales" DROP COLUMN "submission_instructions";
  ALTER TABLE "editions_locales" DROP COLUMN "external_registration_url";
  ALTER TABLE "editions_locales" DROP COLUMN "registration_instructions";
  ALTER TABLE "editions_locales" DROP COLUMN "central_question";
  ALTER TABLE "_editions_v" DROP COLUMN "version_show_registration_fees";
  ALTER TABLE "_editions_v_locales" DROP COLUMN "version_external_submission_url";
  ALTER TABLE "_editions_v_locales" DROP COLUMN "version_submission_instructions";
  ALTER TABLE "_editions_v_locales" DROP COLUMN "version_external_registration_url";
  ALTER TABLE "_editions_v_locales" DROP COLUMN "version_registration_instructions";
  ALTER TABLE "_editions_v_locales" DROP COLUMN "version_central_question";
  ALTER TABLE "conference_details" DROP COLUMN "partner_journal_selection";`)
}
