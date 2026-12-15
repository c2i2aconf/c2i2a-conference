import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'

import { importICAIA2027 } from '../seed/icaia2027'

/**
 * Data migration: imports the official ICAIA'27 content (Sciencesconf mirror:
 * dates, tracks, committees, partners, links) into the live database. It runs
 * the same idempotent import as `npm run seed:icaia2027`, inside the migration
 * transaction, so production gets the content on the next deploy.
 */
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const result = await importICAIA2027(payload, req)
  payload.logger.info(
    `[migrate] ICAIA 2027 content imported (${result.editionCreated ? 'edition created' : 'edition updated'})`,
  )
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Content import only; nothing to undo automatically. Edit the content in /admin.
}
