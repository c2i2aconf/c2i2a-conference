import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "submissions_authors" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"email" varchar,
  	"affiliation" varchar,
  	"country" varchar,
  	"corresponding" boolean DEFAULT false,
  	"presenter" boolean DEFAULT false
  );
  
  ALTER TABLE "submissions_authors" ADD CONSTRAINT "submissions_authors_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."submissions"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "submissions_authors_order_idx" ON "submissions_authors" USING btree ("_order");
  CREATE INDEX "submissions_authors_parent_id_idx" ON "submissions_authors" USING btree ("_parent_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "submissions_authors" CASCADE;`)
}
