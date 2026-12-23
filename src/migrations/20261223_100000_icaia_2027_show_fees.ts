import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'

/**
 * Shows the ICAIA'27 fee grid on the public registration page (organizer decision,
 * 15 Dec 2026: keep the fees from the first call document until they are discussed).
 * Only this switch changes; fee amounts stay as edited in /admin.
 */
async function setShowFees({ payload, req }: MigrateUpArgs, value: boolean): Promise<void> {
  const options = { req, overrideAccess: true, depth: 0 } as const
  const found = await payload.find({
    ...options,
    collection: 'editions',
    where: { year: { equals: 2027 } },
    limit: 1,
    pagination: false,
  })
  const edition = found.docs[0]
  if (!edition) return
  await payload.update({
    ...options,
    collection: 'editions',
    id: edition.id,
    draft: false,
    data: { showRegistrationFees: value },
  })
}

export async function up(args: MigrateUpArgs): Promise<void> {
  await setShowFees(args, true)
}

export async function down(args: MigrateDownArgs): Promise<void> {
  await setShowFees(args as MigrateUpArgs, false)
}
