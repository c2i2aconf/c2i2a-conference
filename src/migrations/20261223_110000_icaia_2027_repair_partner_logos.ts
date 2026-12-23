import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'

import { repairPartnerLogos } from '../seed/icaia2027-partner-logos'

/**
 * On Blob storage, 20261223_100000 stored the first logo's bytes under every partner's
 * file name. This uploads each partner's own logo again. Databases where the logos were
 * imported correctly, or replaced in /admin, have nothing to repair.
 */
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const repaired = await repairPartnerLogos(payload, req)
  payload.logger.info(`[migrate] ${repaired} partner logos repaired.`)
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Files only; nothing to undo.
}
