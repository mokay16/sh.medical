import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "departments_conditions_programs" ADD COLUMN "image_id" integer;
  ALTER TABLE "departments_conditions_programs" ADD COLUMN "image_position" varchar DEFAULT 'center';
  ALTER TABLE "departments_conditions_programs" ADD CONSTRAINT "departments_conditions_programs_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "departments_conditions_programs_image_idx" ON "departments_conditions_programs" USING btree ("image_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "departments_conditions_programs" DROP CONSTRAINT "departments_conditions_programs_image_id_media_id_fk";
  
  DROP INDEX "departments_conditions_programs_image_idx";
  ALTER TABLE "departments_conditions_programs" DROP COLUMN "image_id";
  ALTER TABLE "departments_conditions_programs" DROP COLUMN "image_position";`)
}
